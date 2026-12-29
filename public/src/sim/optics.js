// Optik ışık ağı: Güneş Aynaları (sunmirror), ışın yansıtma zincirleri, tepe menzili ve kesişen Yakıcı Odaklar. Yöntemler World sınıfına eklenir (world.js sonu).
import { N } from './data.js';

const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const OPTICS = {
  baseRange: 14,
  perLv: 3,
  hillBonus: 6,
  maxHops: 8,
  eclipseScale: 0.55,
  blizzardScale: 0.7,
  bloomScale: 1.15,
  beamDps: 5,
  focalDps: 18,
  armorMult: 2,
  cleanseEvery: 2,
  coreBurn: 5.5,
  focalCoreMult: 2.2,
  spireReach: 4,
};

export const OPTIC_DIRS = [
  { id: 0, dx: 1, dy: 0, name: 'Doğu' },
  { id: 1, dx: 1, dy: 1, name: 'Güneydoğu' },
  { id: 2, dx: 0, dy: 1, name: 'Güney' },
  { id: 3, dx: -1, dy: 1, name: 'Güneybatı' },
  { id: 4, dx: -1, dy: 0, name: 'Batı' },
  { id: 5, dx: -1, dy: -1, name: 'Kuzeybatı' },
  { id: 6, dx: 0, dy: -1, name: 'Kuzey' },
  { id: 7, dx: 1, dy: -1, name: 'Kuzeydoğu' },
];

export const Optics = {
  /** Aynanın yön dizini (0..7); atanmadıysa Köy Ateşinden dışa bakar. */
  mirrorDir(b) {
    if (!b) return 0;
    if (Number.isInteger(b.dir) && b.dir >= 0 && b.dir < 8) return b.dir;
    const c = this.center, dx = c ? b.x - (c.x + 1) : 1, dy = c ? b.y - (c.y + 1) : 0;
    const a = Math.atan2(dy, dx);
    return ((Math.round((a / (Math.PI * 2)) * 8) % 8) + 8) % 8;
  },

  /** Aynanın yansıtma yönünü değiştirir ve ışık ağını tazeler. */
  setMirrorDir(b, dir) {
    if (!b || b.type !== 'sunmirror' || !b.built) return { ok: false, reason: 'Ayna yönü değiştirilemez' };
    b.dir = ((Math.floor(dir) % 8) + 8) % 8;
    this.refreshLight();
    this.emit({ type: 'spellcast', x: b.x + 0.5, y: b.y + 0.5, radius: 1.5 });
    return { ok: true, dir: b.dir };
  },

  /** Hava durumu ve tepe konumuna göre huzmenin erişeceği kare uzunluğu. */
  mirrorRange(b) {
    const lv = b?.lv ?? 1;
    const high = this.hill?.[at(b.x, b.y)] === 1 ? OPTICS.hillBonus : 0;
    const lensBonus = b?.lens ? 5 : 0;
    const sky = b?.lens ? (this.sky === 'bloomwind' ? OPTICS.bloomScale : 1) : (this.sky === 'eclipse' ? OPTICS.eclipseScale : this.sky === 'blizzard' ? OPTICS.blizzardScale : this.sky === 'bloomwind' ? OPTICS.bloomScale : 1);
    return Math.max(4, Math.floor((OPTICS.baseRange + (lv - 1) * OPTICS.perLv + high + lensBonus) * sky));
  },

  /** Bu ayna doğrudan bir ışık kaynağından (Ateş, Işık Kulesi, Güneş Kulesi, Projektör) besleniyor mu? */
  mirrorHasDirectFeed(b) {
    if (this.lit?.[at(b.x, b.y)]) return true;
    return this.buildings.some((q) => q.built && q.type === 'sunspire' && Math.hypot(q.x + q.w / 2 - b.x - 0.5, q.y + q.h / 2 - b.y - 0.5) <= OPTICS.spireReach + (q.stage ?? 1) * 2);
  },

  /** Tüm Güneş Aynalarının optik zincirini ve kesişen Yakıcı Odaklarını hesaplar. */
  refreshOptics() {
    const mirrors = this.buildings.filter((b) => b.type === 'sunmirror' && b.built && !this.buildingCorrupted(b));
    this.beamTiles = new Map();
    this.mirrorSegments = [];
    this.focalPoints = [];
    if (!mirrors.length) {
      for (const b of this.buildings) if (b.type === 'sunmirror') { b.mirrorLit = false; b.mirrorReach = 0; }
      return;
    }
    const byTile = new Map();
    for (const m of mirrors) {
      m.mirrorLit = false;
      m.mirrorReach = 0;
      if (!Number.isInteger(m.dir)) m.dir = this.mirrorDir(m);
      byTile.set(at(m.x, m.y), m);
    }
    const powered = new Map(); // id -> hops
    const queue = [];
    for (const m of mirrors) {
      if (this.mirrorHasDirectFeed(m)) {
        powered.set(m.id, 0);
        queue.push(m);
      }
    }
    for (let q = 0; q < queue.length; q++) {
      const m = queue[q], hops = powered.get(m.id);
      m.mirrorLit = true;
      const d = OPTIC_DIRS[this.mirrorDir(m)];
      const maxDist = this.mirrorRange(m);
      const stepDist = d.dx && d.dy ? Math.SQRT2 : 1;
      const high = this.hill?.[at(m.x, m.y)] === 1;
      const tiles = [];
      let ex = m.x, ey = m.y;
      for (let step = 1; step * stepDist <= maxDist + 0.01; step++) {
        const tx = m.x + d.dx * step, ty = m.y + d.dy * step;
        if (!inside(tx, ty)) break;
        const idx = at(tx, ty);
        if (!high && this.hill?.[idx] === 3) break; // alçak ayna yamacı aşamaz, tepedeki aşar
        ex = tx; ey = ty;
        tiles.push(idx);
        this.lit[idx] = 1;
        this.beamTiles.set(idx, (this.beamTiles.get(idx) ?? 0) + 1);
        const next = byTile.get(idx);
        if (next && next.id !== m.id) {
          if (!powered.has(next.id) && hops < OPTICS.maxHops) {
            powered.set(next.id, hops + 1);
            queue.push(next);
          }
          break; // ışın sonraki aynada tutulup yön değiştirir
        }
      }
      m.mirrorReach = tiles.length;
      if (tiles.length) this.mirrorSegments.push({ id: m.id, x0: m.x + 0.5, y0: m.y + 0.5, x1: ex + 0.5, y1: ey + 0.5, tiles, hops, high });
    }
    for (const [idx, n] of this.beamTiles) {
      if (n >= 2) this.focalPoints.push({ x: idx % N, y: (idx / N) | 0, i: idx, n });
    }
  },

  /** Bir ayna savaşta kırılınca arkasındaki kaç aynanın karanlığa gömüldüğünü bildirir. */
  noteMirrorBreak(broken, beforeIds) {
    if (!broken || broken.type !== 'sunmirror' || !beforeIds?.length) return;
    const before = new Set(beforeIds);
    const lost = this.buildings.filter((b) => b.type === 'sunmirror' && before.has(b.id) && !b.mirrorLit).length;
    if (lost > 0) this.say(`Güneş Aynası kırıldı! Arkasındaki ${lost} ayna karanlığa gömüldü.`, 'warning', broken.x + 0.5, broken.y + 0.5);
  },

  /** (x, y) karesinden geçen aktif ışık huzmesi sayısı. */
  beamCountAt(x, y) {
    const tx = Math.floor(x), ty = Math.floor(y);
    if (!inside(tx, ty)) return 0;
    return this.beamTiles?.get(at(tx, ty)) ?? 0;
  },

  /** Huzmeden geçen düşmana sürekli radyant yanık; Yakıcı Odak zırhlıları eritir. */
  beamScorch(e, dt) {
    if (!e || e.home || e.hp <= 0 || !this.beamTiles?.size) return;
    const n = this.beamCountAt(e.x, e.y);
    if (!n) return;
    const sky = this.sky === 'eclipse' ? 0.7 : 1;
    const heavy = e.type === 'brute' || e.type === 'warden';
    const dps = n >= 2 ? OPTICS.focalDps * (heavy ? OPTICS.armorMult : 1) : OPTICS.beamDps;
    e.hp -= dps * sky * dt;
    if (n >= 2) {
      e.burn = Math.max(e.burn ?? 0, 1.2);
      e.burnK = Math.max(e.burnK ?? 0, 4);
    }
  },

  /** Saniyede bir: huzmeler karanlık toprağı manasız arındırır; çekirdek, çıban ve hisara baskı yapar. */
  opticsTick() {
    if (!this.mirrorSegments?.length) return;
    const sky = this.sky === 'eclipse' ? 0.7 : 1;
    this._optTick = (this._optTick ?? 0) + 1;
    if (this._optTick % OPTICS.cleanseEvery === 0) {
      for (const seg of this.mirrorSegments) {
        for (const idx of seg.tiles) {
          if (this.corrupt[idx]) { this.cleanseAt(idx, false); break; }
        }
      }
    }
    const burn = (tx, ty) => {
      const n = this.beamCountAt(tx, ty);
      return n > 0 ? OPTICS.coreBurn * (n >= 2 ? OPTICS.focalCoreMult : 1) * sky : 0;
    };
    for (const c of this.cores) if (c.hp > 0) { const d = burn(c.x, c.y); if (d) this.hurtCore(c, d); }
    for (const q of [...(this.cysts ?? [])]) if (q.hp > 0) { const d = burn(q.x, q.y); if (d) this.hurtCyst(q, d * 1.4); }
    if (this.warcamp?.hp > 0) { const d = burn(this.warcamp.x, this.warcamp.y); if (d) this.hurtWarcamp(d * 1.2); }
    if (this.citadelBoss?.hp > 0) { const d = burn(this.citadelBoss.x, this.citadelBoss.y); if (d) this.hurtCitadel(d * 1.3); }
  },

  /** Harita katmanı (LAYERS.optics): [-1, 1] güneş aynası huzmeleri, Yakıcı Odaklar, kopuk aynalar ve çıbanlar. */
  opticsLayer() {
    const out = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      if (this.corrupt[i] && (this.taint?.[i] ?? 0) >= 1 && !this.lit[i]) out[i] = -0.65;
    }
    if (this.beamTiles) {
      for (const [idx, cnt] of this.beamTiles.entries()) {
        if (idx >= 0 && idx < N * N) out[idx] = cnt >= 2 ? 1 : 0.6;
      }
    }
    for (const b of this.buildings) {
      if (!b.built) continue;
      if (b.type === 'sunmirror') {
        const idx = at(b.x, b.y);
        out[idx] = b.mirrorLit ? 0.85 : -0.95;
      } else if (b.lens) {
        this.eachTile(b.x + b.w / 2 - 0.5, b.y + b.h / 2 - 0.5, 4, (i) => { if (out[i] >= 0) out[i] = Math.max(out[i], 0.4); });
      }
    }
    for (const q of this.cysts ?? []) {
      if (q.hp > 0) this.eachTile(q.x, q.y, 2, (i) => { out[i] = -1; });
    }
    return out;
  },
};
