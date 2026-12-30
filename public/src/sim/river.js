// Nehir, sığ geçit, köprü, nem, baraj ve su değirmeni. Yöntemler World sınıfına eklenir (world.js sonu).
// river: { path: kaynaktan ağza 2×2'lik damgaların sol üst kareleri, fords: geçitlerin path sırası }. Su derinliği benzetimi yok:
// nehrin tek akış değeri, her barajın tek doluluk değeri (b.level) vardır.
import { N, GRASS, FOREST, STONE, WATER, RIVER, DAM, MILL, CRAFT, BUILDINGS, TIME, WIDE, isWide } from './data.js';
import { findPath, flood, rectDist, DIRS } from './path.js';
import { makeNoise } from './mapgen.js';

const at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const STAMP = [[0, 0], [1, 0], [0, 1], [1, 1]];
const stamp = (i) => STAMP.map(([a, b]) => i + b * N + a);

/** path -> kare başına sıra (1'den başlar) ve geçit işareti. */
function trace(river) {
  const stream = new Uint16Array(N * N), ford = new Uint8Array(N * N);
  river?.path.forEach((i, k) => { for (const j of stamp(i)) if (!stream[j]) stream[j] = k + 1; });
  if (river) for (let i = 0; i < N * N; i++) if (stream[i] && river.fords.some((k) => Math.abs(stream[i] - 1 - k) <= 1)) ford[i] = 1;
  return { stream, ford };
}

/** Araziye nehir oyar. Bütün çekirdekler köye bağlı kalmıyorsa başka bir yatak dener; hiçbiri olmazsa null. */
export function carveRiver(rnd, m, map) {
  if (map === 'islands') return null;
  const c = N / 2, base = m.terrain, wetAt = (x, y) => inside(x, y) && base[at(x, y)] === WATER;
  let sx = 0, sy = 0;
  if (map === 'coast') for (let i = 0; i < N * N; i++) if (base[i] === WATER) { sx += (i % N) - c; sy += ((i / N) | 0) - c; }
  const edge = (a) => { const dx = Math.cos(a), dy = Math.sin(a), k = (c - 3) / Math.max(Math.abs(dx), Math.abs(dy)); return [Math.round(c + dx * k), Math.round(c + dy * k)]; };
  const reach = (terrain, ford) => flood(at(c, c), (i) => terrain[i] < STONE || !!ford?.[i]);
  const count = (f) => f.reduce((s, v) => s + (v < Infinity), 0), before = count(reach(base));
  for (let tries = 0; tries < 40; tries++) {
    const near0 = isWide() ? WIDE.river : RIVER.near, noise = makeNoise(rnd, isWide() ? 6 * WIDE.scale(N) : 6), side = rnd() < 0.5 ? 1 : -1, end = map === 'coast' ? Math.atan2(sy, sx) : rnd() * Math.PI * 2;
    const mid = end + side * (1.3 + rnd() * 0.5), from = mid + side * (1.3 + rnd() * 0.6), far = near0 + rnd() * 2;
    const cost = (i) => {
      const x = i % N, y = (i / N) | 0; if (x < 1 || y < 1 || x > N - 3 || y > N - 3) return x < 0 || y < 0 || x > N - 2 || y > N - 2 ? Infinity : 6;
      return 1 + noise(x, y) * 7 + (base[i] === STONE ? 2 : 0) + (Math.hypot(x - c, y - c) < near0 - 1.5 ? 60 : 0) + (m.cores.some((k) => Math.hypot(k.x - x, k.y - y) < 7) ? 60 : 0);
    };
    const [ax, ay] = edge(from), [bx, by] = edge(end), wx = Math.round(c + Math.cos(mid) * far), wy = Math.round(c + Math.sin(mid) * far), box = (x, y) => ({ x, y, w: 1, h: 1 });
    const one = findPath(ax, ay, box(wx, wy), cost, 1), two = findPath(wx, wy, box(bx, by), cost, 1);
    if (!one || !two) continue;
    let path = [];
    for (const i of [at(ax, ay), ...one.reverse(), at(wx, wy), ...two.reverse()]) { const j = path.indexOf(i); if (j >= 0) path.length = j; path.push(i); } // kendine dönen kıvrım kesilir
    if (map === 'coast') { const k = path.findIndex((i) => { for (let y = -1; y <= 2; y++) for (let x = -1; x <= 2; x++) if (!wetAt((i % N) + x, ((i / N) | 0) + y)) return false; return true; }); if (k > 0) path.length = k; }
    if (path.length < 26 || path.some((i) => m.cores.some((k) => Math.hypot(k.x - (i % N), k.y - ((i / N) | 0)) < 5))) continue;
    // Çekirdeklerden köye inen yolların nehri kestiği yerler geçit olur.
    const { stream } = trace({ path, fords: [] }), fords = [], add = (k) => { k = Math.max(4, Math.min(path.length - 5, k)); if (!fords.some((q) => Math.abs(q - k) < 10)) fords.push(k); };
    for (const k of m.cores) {
      const way = findPath(k.x, k.y, { x: c - 1, y: c - 1, w: 3, h: 3 }, (i) => (stream[i] ? 2 : base[i] >= STONE ? Infinity : 1), 1)?.reverse() ?? [];
      way.forEach((i, n) => { if (stream[i] && !stream[way[n - 1]]) add(stream[i] - 1); });
    }
    const near = path.reduce((b, i, k) => { const d = Math.hypot((i % N) - c, ((i / N) | 0) - c); return d < b[0] ? [d, k] : b; }, [Infinity, 0])[1];
    for (const k of [near, near + 12, near - 12]) if (fords.length < 2) add(k);
    const river = { path, fords }, { ford } = trace(river), terrain = base.slice(), amount = m.amount.slice();
    for (let i = 0; i < N * N; i++) if (stream[i]) { terrain[i] = WATER; amount[i] = 0; }
    for (let i = 0; i < N * N; i++) if (ford[i]) for (const [dx, dy] of DIRS) { const j = i + dy * N + dx; if (terrain[j] === STONE) { terrain[j] = GRASS; amount[j] = 0; } }
    const f = reach(terrain, ford);
    if (!m.cores.every((k) => f[at(k.x, k.y)] < Infinity) || count(f) < before * 0.88) continue;
    Object.assign(m, { terrain, amount });
    return river;
  }
  return null;
}

export const Rivers = {
  traceRiver() { Object.assign(this, trace(this.river)); },
  /** Karenin nehirdeki sırası; nehir değilse -1. */
  streamAt(x, y) { return inside(x, y) ? this.stream[at(x, y)] - 1 : -1; },
  isSpan(type) { return !!(BUILDINGS[type]?.span || BUILDINGS[type]?.deck); },
  /** Nehrin akışı: mevsim ve kuraklık. */
  get flow() { return RIVER.flow[this.season.id] * (this.happening('drought') ? RIVER.drought : 1); },
  /** İmlece en yakın köprü ya da baraj yeri; uzaktaysa null. */
  spanNear(x, y) {
    let best = null, bd = 2.6;
    for (const i of this.river?.path ?? []) { const d = Math.hypot((i % N) + 1 - x, ((i / N) | 0) + 1 - y); if (d < bd) { bd = d; best = { x: i % N, y: (i / N) | 0 }; } }
    return best;
  },
  /** Nehir burada aşağı yukarı mı akıyor? Köprünün yönünü belirler. */
  runsDown(x, y) {
    const p = this.river?.path ?? [], k = p.indexOf(at(x, y)), a = p[Math.max(0, k - 2)], b = p[Math.min(p.length - 1, k + 2)];
    return k >= 0 && Math.abs(((b / N) | 0) - ((a / N) | 0)) >= Math.abs((b % N) - (a % N));
  },
  /** Nehir binalarının yer kuralı; uygunsa null. */
  riverIssue(d, x, y) {
    if (d.span) {
      if (!this.river?.path.includes(at(x, y))) return this.river ? 'Nehrin üstüne kurulur' : 'Bu haritada nehir yok';
      if (stamp(at(x, y)).some((i) => this.ford[i])) return 'Sığ geçide kurulmaz';
      return this.canReach(this.center, { x, y, w: 2, h: 2 }) || this.canReach({ x: this.center.x - 1, y: this.center.y - 1 }, { x, y, w: 2, h: 2 }) ? null : 'Köyden yürünebilen bir kıyısı yok';
    }
    return this.bankOf({ x, y, w: d.w, h: d.h }) >= 0 ? null : this.river ? 'Nehrin kıyısına bitişik kurulur' : 'Bu haritada nehir yok';
  },
  /** Binanın değdiği en yukarıdaki nehir sırası; yoksa -1. */
  bankOf(b) {
    let k = -1;
    for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) if ((x >= b.x && x < b.x + b.w) !== (y >= b.y && y < b.y + b.h)) { const s = this.streamAt(x, y); if (s >= 0 && (k < 0 || s < k)) k = s; }
    return k;
  },
  /** Sudan yayılan nem: 4, 3, 2, 1. Kaya durdurur, deniz tuzludur. */
  wetland() {
    const damp = (this.damp = new Uint8Array(N * N)); let ring = [];
    for (let i = 0; i < N * N; i++) if (this.terrain[i] === WATER && !(this.atSea && this.open[i])) ring.push(i);
    ring.push(...this.fedDitches(ring));
    for (let v = RIVER.reach; v > 0; v--) {
      const next = [];
      for (const i of ring) for (let d = 0; d < 4; d++) { const x = (i % N) + DIRS[d][0], y = ((i / N) | 0) + DIRS[d][1], j = at(x, y); if (inside(x, y) && !damp[j] && this.terrain[j] < STONE && !this.hill[j]) { damp[j] = v; next.push(j); } }
      ring = next;
    }
    this.mapAqueducts?.();
    this.mapMoats?.();
  },
  /** Alanın ortalama nemi (0–4). */
  dampOf(b) { let s = 0; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (inside(x, y)) s += this.damp[at(x, y)]; return s / (b.w * b.h); },
  /** Nemli toprağın hız kazancı. Kuru toprak 1'dir, ceza yoktur. */
  soilOf(b) { return 1 + (RIVER.bonus * this.dampOf(b)) / RIVER.reach + (b.wet > this.now ? b.wetK : 0); },

  // ---------- baraj ----------
  damRow(b) { return this.river ? this.river.path.indexOf(at(b.x, b.y)) : -1; },
  /** Barajın arkasındaki göletin nehir kareleri; geçitte ya da başka barajda biter. */
  poolOf(b) {
    const k = this.damRow(b), stop = Math.max(0, k - DAM.length), out = [], dams = this.buildings.filter((o) => o !== b && o.type === 'dam' && o.built).map((o) => this.damRow(o));
    let low = k;
    while (low > stop && !dams.includes(low - 1) && !stamp(this.river.path[low - 1]).some((i) => this.ford[i])) low--;
    for (let i = 0; i < N * N; i++) { const s = this.stream[i] - 1; if (s >= low && s < k && !this.bmap[i]) out.push(i); }
    return out;
  },
  updateDam(b, dt) {
    b.level = Math.max(0, Math.min(100, (b.level ?? 0) + ((DAM.fill * this.flow - (b.open ? DAM.drain : DAM.leak)) * dt) / (TIME.day + TIME.dusk + TIME.night)));
    if (b.level >= DAM.spill && !b.flood) this.floodBank(b); else if (b.level < DAM.ebb && b.flood) this.drainBank(b);
  },
  /** Dolu gölet kıyıya bir kare taşar. Bina, yol ve plan ıslanmaz; bir yeri köyden koparacaksa taşmaz. */
  floodBank(b) {
    const { label } = this.getRegions(), c = this.center, home = label[at(c.x - 1, c.y - 1)] || label[at(c.x + c.w, c.y + c.h)], size = () => { const g = this.getRegions(); return g.size[g.label[at(c.x - 1, c.y - 1)] || g.label[at(c.x + c.w, c.y + c.h)]] ?? 0; };
    const was = size(), rows = [], ruin = (x, y) => this.ruins.some((r) => x >= r.x - 1 && x <= r.x + r.w && y >= r.y - 1 && y <= r.y + r.h);
    for (const i of this.poolOf(b)) for (let d = 0; d < 4; d++) {
      const x = (i % N) + DIRS[d][0], y = ((i / N) | 0) + DIRS[d][1], j = at(x, y);
      if (inside(x, y) && this.terrain[j] < STONE && !this.hill[j] && !this.bmap[j] && !this.road[j] && !this.corrupt[j] && !this.planTiles.has(j) && !ruin(x, y) && !rows.some((q) => q[0] === j)) rows.push([j, this.terrain[j], this.amount[j]]);
    }
    b.flood = rows;
    for (const [j] of rows) { this.terrain[j] = WATER; this.amount[j] = 0; }
    this.waterMoved();
    if (home && size() < was - rows.length - 6) { this.drainBank(b); b.flood = []; return; }
    this.freeSwimmers(b);
  },
  drainBank(b) {
    for (const [j, t, n] of b.flood ?? []) { this.terrain[j] = t; this.amount[j] = n; }
    delete b.flood; this.waterMoved();
  },
  waterMoved() { this.mapWater(); this.field = null; this.regions = null; this.unreachable = new Map(); },
  freeSwimmers(b) { for (const v of this.villagers) if (!v.inside && this.walkCost(at(Math.floor(v.x), Math.floor(v.y))) === Infinity) this.moveOut(v, b); },
  /** Kapağı birden açar: sel aşağı iner, yolundaki düşmanı yaralar ve geri sürükler. Köylüye dokunmaz. */
  releaseDam(b) {
    if (!b.built || (b.level ?? 0) < DAM.wave) return { ok: false, reason: `Sel için gölet en az %${DAM.wave} dolu olmalı` };
    this.surge(b, b.level); b.level = 0;
    if (b.flood) this.drainBank(b);
    return { ok: true };
  },
  surge(b, level) {
    this.surges.push({ k: this.damRow(b), power: DAM.hit * (level / 100), hit: [] });
    this.emit({ type: 'flood', x: b.x + 1, y: b.y + 1 });
  },
  updateSurge(s, dt) {
    const p = this.river.path, was = Math.floor(s.k); s.k += DAM.speed * dt;
    const last = Math.min(p.length - 1, Math.floor(s.k));
    for (let k = was; k <= last; k++) {
      const x = (p[k] % N) + 1, y = ((p[k] / N) | 0) + 1;
      if (k > was) this.emit({ type: 'surge', x, y });
      for (const e of this.enemies) if (e.hp > 0 && !e.home && !s.hit.includes(e.id) && Math.hypot(e.x - x, e.y - y) <= DAM.width) { s.hit.push(e.id); e.hp -= s.power; e.slow = Math.max(e.slow ?? 0, DAM.slow); this.washBack(e); }
    }
    if (last < p.length - 1) return;
    this.surges = this.surges.filter((q) => q !== s);
    if (s.hit.length) this.say(`Sel ${s.hit.length} düşmanı sürükledi.`, 'good', ...this.placeOf('dam'));
  },
  /** Düşmanı çevresinde köye en uzak yürünür kareye atar. */
  washBack(e) {
    const f = this.getField(), X = Math.floor(e.x), Y = Math.floor(e.y); let best = -1, far = f[at(X, Y)] === Infinity ? -1 : f[at(X, Y)];
    for (let y = Y - 3; y <= Y + 3; y++) for (let x = X - 3; x <= X + 3; x++) if (inside(x, y)) { const v = f[at(x, y)]; if (v < Infinity && v > far && this.terrain[at(x, y)] < STONE && !this.bmap[at(x, y)]) { far = v; best = at(x, y); } }
    if (best >= 0) { e.x = (best % N) + 0.5; e.y = ((best / N) | 0) + 0.5; }
    e.next = -1;
  },

  // ---------- değirmen ----------
  /** Nehrin k. sırasındaki akış; yukarıda kapağı açık ve boş olmayan baraj varsa artar. */
  flowAt(k) { return this.flow + (this.buildings.some((b) => b.type === 'dam' && b.built && b.open && b.level > 5 && k >= this.damRow(b) && k - this.damRow(b) <= DAM.below) ? DAM.boost : 0) + (this.hydroFlowBonus?.(k) ?? 0); },
  millPower(b) { return b.built && !this.buildingCorrupted(b) ? this.flowAt(this.bankOf(b)) : 0; },
  servedBy(m) { return this.buildings.filter((b) => b.built && CRAFT[b.type] && this.nearMill(m, b)); },
  nearMill(m, b) { return rectDist(m.x, m.y, b) <= MILL.reach || rectDist(b.x, b.y, m) <= MILL.reach; },
  /** Atölyenin değirmenlerden aldığı hız payı. Bir değirmen iki atölyeyi tam besler, fazlası gücü bölüşür. */
  millBoost(b) {
    let s = 0;
    for (const m of this.buildings) if (m.type === 'mill' && m.built && this.nearMill(m, b)) s += (MILL.fx * this.millPower(m)) / Math.max(1, this.servedBy(m).length / 2);
    return Math.min(MILL.max, s) + (b.spun > this.now ? b.spunK : 0);
  },
};
