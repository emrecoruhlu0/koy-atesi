// Gökyüzü Filosu: Balon Direği ve Havaalanı üzerinden hava devriyesi, uç ocağı hava kargosu ve yüksek keşif. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, ENEMIES } from './data.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const AIRSHIP = {
  speed: 4.6,
  airportSpeed: 6.2,
  bombDmg: 32,
  wingMult: 2,         // kanatlı gölgelere 2 kat hasar
  bombEvery: 2.2,
  revealR: 6,          // gölgeleri açma ve sis kaldırma yarıçapı
  fogR: 4,
  repairHp: 35,
  campBomb: 16,
  coalCost: 2,         // acil hava ikmali / elle görev başlatma maliyeti
};

export const AIR_MODES = {
  patrol: {
    name: 'Hava Devriyesi',
    text: 'Gece düşmanların üstünde uçar, gölgeleri açar ve kanatlı gölgeleri bombalar.',
  },
  supply: {
    name: 'Hava Kargosu',
    text: 'Kanyon ve denizleri aşarak Uç Ocaklarından yük taşır, hasarlı ocağı onarır.',
  },
  scout: {
    name: 'Yüksek Keşif',
    text: 'Gündüz sisli bölgeleri açar ve Karanlık Ordugâhı havadan yıpratır.',
  },
};

export const Airships = {
  airGrounded() {
    return this.sky === 'tempest' || (this.sky === 'blizzard' && !this.hasClimateDome?.());
  },

  airModeOf(b) {
    return AIR_MODES[b?.airMode] ? b.airMode : 'patrol';
  },

  setAirMode(b, mode) {
    if (!b || !b.built || (b.type !== 'balloon' && b.type !== 'airport')) return no('Yalnızca Balon Direği veya Havaalanı için geçerli');
    if (!AIR_MODES[mode]) return no('Geçersiz uçuş görevi');
    b.airMode = mode;
    const ship = (this.airships ?? []).find((s) => s.homeId === b.id);
    if (ship) { ship.mode = mode; ship.tx = null; ship.ty = null; }
    return { ok: true, mode };
  },

  /** Aktif hava gemileri karanlıkta saklanan Gölgeleri açığa çıkarır (visible içine bağlanır). */
  airshipReveals(e) {
    if (!e || this.airGrounded() || !this.airships?.length) return false;
    return this.airships.some((s) => Math.hypot(s.x - e.x, s.y - e.y) <= AIRSHIP.revealR);
  },

  /** Her sabah kurulu Balon Direği ve Havaalanı için filoyu senkronlar. */
  airshipDawn() {
    this.airships ??= [];
    const bases = this.buildings.filter((b) => (b.type === 'balloon' || b.type === 'airport') && b.built && !b.off && !this.buildingCorrupted(b));
    const baseIds = new Set(bases.map((b) => b.id));
    this.airships = this.airships.filter((s) => baseIds.has(s.homeId));
    for (const b of bases) {
      if (!this.airships.some((s) => s.homeId === b.id)) {
        this.airships.push({
          id: this.nextId++,
          homeId: b.id,
          heavy: b.type === 'airport',
          mode: this.airModeOf(b),
          x: b.x + b.w / 2,
          y: b.y + b.h / 2,
          tx: null,
          ty: null,
          cool: 0,
          face: 1,
          angle: 0,
        });
      }
    }
    if (this.airships.length && this.airGrounded()) {
      this.say('Şiddetli hava nedeniyle gökyüzü filosu yere indirildi.', 'warning', ...this.placeOf('balloon'));
    }
  },

  /** Uçuş gemisi hedef seçimi. */
  pickAirTarget(s, base) {
    const mode = s.mode;
    if (mode === 'patrol') {
      const foes = this.enemies.filter((e) => e.hp > 0 && !e.home);
      if (foes.length) {
        // Önce kanatlı gölge, yoksa en yakın düşman
        const fly = foes.filter((e) => ENEMIES[e.type]?.flies);
        const pick = (fly.length ? fly : foes).reduce((a, b) => (Math.hypot(a.x - s.x, a.y - s.y) < Math.hypot(b.x - s.x, b.y - s.y) ? a : b));
        return { x: pick.x, y: pick.y, kind: 'foe' };
      }
      // Barışta köy çevresinde devriye çemberi
      s.angle = ((s.angle ?? 0) + 1.1) % (Math.PI * 2);
      const cx = this.center ? this.center.x + 1.5 : this.hx, cy = this.center ? this.center.y + 1.5 : this.hy;
      const r = 11;
      return { x: Math.max(3, Math.min(N - 3, cx + Math.cos(s.angle) * r)), y: Math.max(3, Math.min(N - 3, cy + Math.sin(s.angle) * r)), kind: 'orbit' };
    }
    if (mode === 'supply') {
      const outs = this.buildings.filter((b) => b.type === 'outpost' && b.built);
      if (outs.length) {
        const target = outs.find((o) => this.outpostStockSum?.(o) > 0 || o.hp < o.maxHp) ?? outs[0];
        if (s.loaded) return { x: base.x + base.w / 2, y: base.y + base.h / 2, kind: 'drop', outId: target.id };
        return { x: target.x + target.w / 2, y: target.y + target.h / 2, kind: 'pickup', outId: target.id };
      }
      return { x: base.x + base.w / 2, y: base.y + base.h / 2, kind: 'idle' };
    }
    // scout: önce Karanlık Ordugâh, yoksa sisli kare
    if (this.warcamp && this.warcamp.hp > 0) return { x: this.warcamp.x + 0.5, y: this.warcamp.y + 0.5, kind: 'warcamp' };
    if (this.fogLeft > 0) {
      let best = null, bd = Infinity;
      for (let i = 0; i < N * N; i += 7) {
        if (!this.fog[i]) continue;
        const fx = i % N, fy = (i / N) | 0;
        const d = Math.hypot(fx - s.x, fy - s.y);
        if (d < bd) { bd = d; best = { x: fx + 0.5, y: fy + 0.5, kind: 'fog' }; }
      }
      if (best) return best;
    }
    return { x: base.x + base.w / 2, y: base.y + base.h / 2, kind: 'idle' };
  },

  /** Saniye adımı: tüm aktif hava gemileri uçar, sis açar, kargo taşır ve bombardıman yapar. */
  airshipTick(dt) {
    if (!this.airships?.length) {
      // Kurulu balon/havaalanı varsa ama liste henüz oluşmadıysa anında oluştur
      const hasBase = this.buildings.some((b) => (b.type === 'balloon' || b.type === 'airport') && b.built && !b.off);
      if (hasBase) this.airshipDawn();
      else return;
    }
    if (!this.airships?.length || this.airGrounded()) return;
    const windBonus = this.sky === 'bloomwind' ? 1.3 : 1;
    for (const s of this.airships) {
      const base = this.byId.get(s.homeId);
      if (!base || !base.built || base.off) continue;
      s.mode = this.airModeOf(base);
      const speed = (s.heavy ? AIRSHIP.airportSpeed : AIRSHIP.speed) * windBonus;
      if (s.cool > 0) s.cool -= dt;

      const tgt = this.pickAirTarget(s, base);
      const dx = tgt.x - s.x, dy = tgt.y - s.y, dist = Math.hypot(dx, dy);
      if (dist > 0.4) {
        const step = Math.min(dist, speed * dt);
        s.x += (dx / dist) * step;
        s.y += (dy / dist) * step;
        if (Math.abs(dx) > 0.05) s.face = dx > 0 ? 1 : -1;
      }

      // Gündüz yüksek keşifte sis aç
      if (s.mode === 'scout' && this.fogLeft > 0) {
        this.eachTile(Math.floor(s.x), Math.floor(s.y), AIRSHIP.fogR, (i) => {
          if (this.fog[i]) { this.fog[i] = 0; this.fogLeft--; }
        });
      }

      // Hava devriyesi bombardımanı (özellikle kanatlı gölgelere 2x)
      if (s.mode === 'patrol' && s.cool <= 0) {
        const prey = this.enemies.find((e) => e.hp > 0 && !e.home && Math.hypot(e.x - s.x, e.y - s.y) <= 4.5);
        if (prey) {
          s.cool = AIRSHIP.bombEvery;
          const dmg = AIRSHIP.bombDmg * (ENEMIES[prey.type]?.flies ? AIRSHIP.wingMult : 1) * (s.heavy ? 1.3 : 1);
          prey.hp -= dmg;
          this.emit({ type: 'rock', x: s.x, y: s.y - 1.2, tx: prey.x, ty: prey.y });
        }
      }

      // Ordugâh hava bombardımanı
      if (s.mode === 'scout' && tgt.kind === 'warcamp' && dist < 3.5 && s.cool <= 0 && this.warcamp) {
        s.cool = AIRSHIP.bombEvery * 1.5;
        this.hurtWarcamp?.(AIRSHIP.campBomb);
        this.emit({ type: 'rock', x: s.x, y: s.y - 1.2, tx: this.warcamp.x + 0.5, ty: this.warcamp.y + 0.5 });
      }

      // Uç ocağı hava kargosu ve acil onarım
      if (s.mode === 'supply' && dist < 1.2) {
        if (tgt.kind === 'pickup') {
          const out = this.byId.get(tgt.outId);
          if (out) {
            if (out.hp < out.maxHp) out.hp = Math.min(out.maxHp, out.hp + AIRSHIP.repairHp);
            const cargo = {};
            let total = 0;
            for (const [k, v] of Object.entries(out.stock ?? {})) {
              const take = Math.min(v, s.heavy ? 35 : 20);
              if (take > 0) { cargo[k] = take; out.stock[k] -= take; total += take; }
            }
            if (total > 0) s.loaded = cargo;
          }
        } else if (tgt.kind === 'drop' && s.loaded) {
          for (const [k, v] of Object.entries(s.loaded)) this.gain(k, v);
          s.loaded = null;
          this.emit({ type: 'coin', x: base.x + 1, y: base.y + 1 });
        }
      }
    }
  },

  airshipLines(b) {
    if (!b?.built || (b.type !== 'balloon' && b.type !== 'airport')) return [];
    const mode = this.airModeOf(b);
    const out = [];
    if (this.airGrounded()) out.push('Fırtına / tipi nedeniyle hava aracı yere indi; hava açılınca kalkar.');
    else out.push(`Gökyüzü filosu görevi: ${AIR_MODES[mode].name} — ${AIR_MODES[mode].text}`);
    return out;
  },
};
