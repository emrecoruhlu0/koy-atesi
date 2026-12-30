// Yer altı: her Madenin gerçek bir katı vardır. Madenci iner, yürür, kazar, yükü taşır. Yöntemler World sınıfına eklenir (world.js sonu).
// Kat düzeni tohumdan çıkar, kayda yalnız açılan kareler yazılır (b.floors). v.under: köylünün yer altındaki karesi.
import { N, WATER, STONE, VILLAGER, BUILDINGS, TECHS } from './data.js';
import { findPath, rectDist } from './path.js';
import { dice } from './lore.js';
import { FLOW } from './water.js';
import { ROOT } from './deep.js';

export const FLOOR = { w: 34, h: 17, mouth: 8 * 34 + 1 };
const { w: W, h: H, mouth: MOUTH } = FLOOR;
/** hand: elde taşınan yük, slow: yüklü yürüyüş. tub: tahta ve demir raydaki araba, push/back: arabanın hızı, tip: boşaltma süresi, lay: kare başına döşeme süresi, near: ray ucundan elle taşınan uzaklık.
 *  free: havanın yettiği uzaklık, stale: sonrasında kare başına yavaşlama, foul: en kötü hava. */
export const DELVE = { hand: 6, slow: 0.6, tub: [0, 12, 24], push: 1, back: 1.5, tip: 4, lay: 3, near: 3, heap: 30, store: 90, free: 8, bellows: 7, stale: 0.04, foul: 0.5, vent: 14, props: 8,
  cost: { tub: { wood: 12 }, tile: { wood: 1 }, vent: { wood: 10, stone: 4 }, bellows: { wood: 8, iron: 2 }, store: { wood: 20 }, canary: { gold: 8 }, handpump: { wood: 10, iron: 4 }, steampump: { iron: 20, block: 10 } }, need: { handpump: 'water', steampump: 'steam' }, strip: { iron: 4, tiles: 8, time: 9 } };
export const ROCK = { plain: 0, ore: 1, spring: 2, root: 3 };
const SIDES = [1, -1, W, -W], ok = (i) => i % W > 0 && i % W < W - 1 && i >= W && i < W * (H - 1);
const plans = new Map(), trees = new WeakMap();
export const hasFloor = (type) => type === 'mine' || type === 'shaft';

/** Katın kayası: üç cep cevher, aralarda birkaç su damarı. Hep aynı tohumdan aynı kat çıkar. */
function planOf(seed, big, roots = 0) {
  const id = `${seed}/${big}/${roots}`; let p = plans.get(id); if (p) return p;
  const rock = new Uint8Array(W * H), want = big ? [8, 15, 25] : [6, 10, 14], flip = dice(seed, 1, 301) < 0.5 ? 1 : -1; let k = 0;
  [[5, 0], [13, 3], [23, -3]].forEach(([x, dy], n) => {
    const from = (8 + dy * flip + Math.round(dice(seed, n, 302) * 2 - 1)) * W + x, seen = [from]; rock[from] = ROCK.ore;
    for (let t = 0; seen.length < want[n] && t < 400; t++) { const at = seen[Math.floor(dice(seed, k++, 303) * seen.length)], to = at + SIDES[Math.floor(dice(seed, k, 304) * 4)]; if (!ok(to) || rock[to] || to % W < 4 || Math.abs((to % W) - x) > 5) continue; rock[to] = ROCK.ore; seen.push(to); }
  });
  for (let n = 0, t = 0; n < (big ? 5 : 3) && t < 80; t++) { const i = (2 + Math.floor(dice(seed, t, 305) * (H - 4))) * W + 9 + Math.floor(dice(seed, t, 306) * (W - 12)); if (!rock[i] && ok(i)) { rock[i] = ROCK.spring; n++; } }
  for (let n = 0, t = 0; n < roots && t < 120; t++) { const x = 14 + Math.floor(dice(seed, t, 307) * (W - 17)), i = (2 + Math.floor(dice(seed, t, 308) * (H - 4))) * W + x; if (ok(i) && !rock[i]) { rock[i] = ROCK.root; n++; } } // kökler en sona: eski katların kayası değişmez
  p = { rock, ores: rock.reduce((s, r) => s + (r === ROCK.ore), 0) }; if (plans.size > 200) plans.clear(); plans.set(id, p); return p;
}

export const Below = {
  /** Ocağın şimdiki katı; yatak ya da katman değişince yeni kat açılır. make: yoksa kur. */
  floorOf(b, make = true) {
    if (!b?.built || !hasFloor(b.type)) return null; const q = this.lodeOf(b); if (!q) return b.floors?.[b.at] ?? null;
    const lay = q.tiles ? Math.max(0, this.layerOf(q, b)) : 0, id = `${this.veinKey(q)}/${lay}`; let f = b.floors?.[id];
    if (!f) { if (!make) return null; const plan = this.rockOf(b, { id, lay, big: q.tiles ? 1 : 0 }), n = q.endless ? 260 : q.tiles ? q.lay[lay] : q.left; f = (b.floors ??= {})[id] = { id, lay, big: q.tiles ? 1 : 0, cut: [MOUTH, MOUTH + 1, MOUTH + 2], part: {}, unit: Math.max(3, Math.ceil(n / plan.ores)), rail: 0, vents: [] }; }
    b.at = id; return f;
  },
  rockOf(b, f) { let h = 7; for (const c of f.id) h = (h * 31 + c.charCodeAt(0)) >>> 0; return planOf(((this.seed >>> 0) + b.id * 977 + h) >>> 0, f.big, b.old ? 1 : f.big && f.lay === 2 ? 3 : 0); },
  /** Açık karelerin ağza uzaklığı ve ağza giden yolu. */
  treeOf(f) {
    let t = trees.get(f); if (t && t.n === f.cut.length) return t; const dist = new Int16Array(W * H).fill(-1), up = new Int16Array(W * H).fill(-1), open = new Set(f.cut), list = [MOUTH]; dist[MOUTH] = 0;
    for (let k = 0; k < list.length; k++) for (const s of SIDES) { const i = list[k] + s; if (open.has(i) && dist[i] < 0) { dist[i] = dist[list[k]] + 1; up[i] = list[k]; list.push(i); } }
    t = { n: f.cut.length, dist, up, open, far: list.at(-1) }; trees.set(f, t); return t;
  },
  /** Kazılacak sıradaki kare ve önünde durulacak yer. Oyuncunun işareti (f.aim) önce gelir. */
  nextCut(b, f, taken = new Set()) {
    const { rock } = this.rockOf(b, f), t = this.treeOf(f), from = new Map(), list = [...f.cut].sort((p, q) => t.dist[p] - t.dist[q]); for (const i of list) from.set(i, -1);
    const depth = new Map(list.map((i) => [i, 0])); if (f.aim !== undefined && t.open.has(f.aim)) delete f.aim; let best = -1, bd = Infinity;
    for (let k = 0; k < list.length; k++) { const c = list[k], d = depth.get(c); if (d * 2 > bd && f.aim === undefined) break; for (const s of SIDES) { const i = c + s; if (!ok(i) || from.has(i) || ((rock[i] === ROCK.spring || rock[i] === ROCK.root) && i !== f.aim)) continue; from.set(i, c); depth.set(i, d + 1); list.push(i); let r = c; while (from.get(r) >= 0) r = from.get(r); const score = (d + 1) * 2 + t.dist[r] * 0.5; if (f.aim !== undefined ? i === f.aim : rock[i] === ROCK.ore && !taken.has(i) && score < bd) { best = i; bd = score; } } if (f.aim !== undefined && best >= 0) break; }
    if (best < 0) { if (f.aim !== undefined) { delete f.aim; return this.nextCut(b, f, taken); } if (taken.size) return this.nextCut(b, f); const last = f.cut.at(-1); return { tile: last, stand: t.up[last] >= 0 ? t.up[last] : MOUTH, again: true }; }
    while (from.get(best) >= 0 && !t.open.has(from.get(best))) best = from.get(best); return { tile: best, stand: from.get(best) };
  },
  /** Kazı yüzünün ağza uzaklığı. */
  faceDist(b) { const f = this.floorOf(b, false); return f ? this.treeOf(f).dist[this.nextCut(b, f).stand] : 2; },
  /** Hava: ağızdan ya da bir hava bacasından uzaklaştıkça iş yavaşlar. */
  airAt(b, f, i) {
    let d = this.treeOf(f).dist[i]; for (const q of f.vents) d = Math.min(d, Math.abs((q % W) - (i % W)) + Math.abs(((q / W) | 0) - ((i / W) | 0)));
    return Math.max(DELVE.foul, 1 - DELVE.stale * Math.max(0, d - DELVE.free - (b.bellows ? DELVE.bellows : 0)));
  },
  airOf(b) { const f = this.floorOf(b, false); return f ? this.airAt(b, f, this.nextCut(b, f).stand) : 1; },
  heapCap(b) { return b.store ? DELVE.store : DELVE.heap; },
  heapOf(b) { return b.heap ? Object.values(b.heap).reduce((s, n) => s + n, 0) : 0; },
  below(b) { return this.villagers.filter((v) => v.under?.b === b.id); },

  // ---------- ray ----------
  /** Bitmiş ve kullanılabilir ray; yoksa null. */
  trackOf(b) { const t = b.track; if (!t) return null; const to = this.byId.get(t.to); return to?.built && t.laid >= t.path.length ? t : null; },
  /** Ocaktan en yakın depoya ray: yol, bedel ve kazancı. */
  trackOffer(b) {
    if (!b.built || !hasFloor(b.type)) return { ok: false, reason: 'Maden gerekli' }; if (b.track && this.byId.get(b.track.to)) return { ok: false, reason: 'Ray döşeli' }; if (!this.knows('carts')) return { ok: false, reason: 'El Arabası buluşu gerekli' };
    const to = this.depots.filter((q) => BUILDINGS[q.type]?.depot).sort((p, q) => rectDist(p.x, p.y, b) - rectDist(q.x, q.y, b))[0]; if (!to) return { ok: false, reason: 'Depo gerekli' };
    const cost = (x, y) => { const i = y * N + x; return this.bmap[i] || this.terrain[i] === WATER || this.terrain[i] === STONE || this.hill[i] === 2 || this.fog[i] || this.corrupt[i] ? Infinity : this.road[i] ? 1.4 : this.terrain[i] ? 3 : 1; }; let path = null;
    for (const [x, y] of this.rimOf(b)) if (cost(x, y) < Infinity) { const p = findPath(x, y, to, cost, 1); if (p && (!path || p.length + 1 < path.length)) path = [y * N + x, ...p.reverse()]; }
    if (!path) return { ok: false, reason: `${BUILDINGS[to.type].name} yolu kapalı` };
    const under = this.faceDist(b), wood = DELVE.cost.tub.wood + (path.length + under) * DELVE.cost.tile.wood, dist = path.length + under, bill = { wood };
    return { ok: this.res.wood >= wood, reason: `${wood} odun gerekli`, path, to: to.id, cost: bill, dist, under, hands: this.crewFor(dist, 0), crew: this.crewFor(dist, 1) };
  },
  rimOf(b) { const out = []; for (let x = b.x; x < b.x + b.w; x++) out.push([x, b.y + b.h], [x, b.y - 1]); for (let y = b.y; y < b.y + b.h; y++) out.push([b.x - 1, y], [b.x + b.w, y]); return out.filter(([x, y]) => x > 0 && y > 0 && x < N - 1 && y < N - 1); },
  /** Dakikada 40 birim için gereken kişi: elle ya da rayla. */
  crewFor(dist, kind) { const dig = 5.5 / 3, sp = VILLAGER.speed, walk = kind ? (dist / (sp * DELVE.push) + dist / (sp * DELVE.back) + DELVE.tip) / DELVE.tub[kind] : (dist / (sp * DELVE.slow) + dist / sp) / DELVE.hand; return Math.max(0.5, Math.round((dig + walk) * (40 / 60) * 10) / 10); },
  layTrack(b) {
    const c = this.trackOffer(b); if (!c.ok) return c; this.res.wood -= c.cost.wood; b.track = { path: c.path, to: c.to, laid: 0, kind: 1 }; for (const i of c.path) if (this.terrain[i]) { this.terrain[i] = 0; this.amount[i] = 0; this.unfavor(i); this.field = null; this.regions = null; }
    const f = this.floorOf(b); f.rail = c.under; delete b.easy; this.mapLines(); return c;
  },
  liftTrack(b) { if (!b.track) return; this.gain('wood', Math.floor(b.track.path.length / 2)); delete b.track; for (const v of this.villagers) if (v.job?.tub && v.job.id === b.id) this.leaveTub(v, b); this.mapLines(); },
  /** Demir şerit: Demirci döver, tahta ray demirle kaplanır. */
  canIron(b) { const t = this.trackOf(b); return !t ? { ok: false, reason: 'Önce ray döşe' } : t.kind > 1 ? { ok: false, reason: 'Ray zaten demir' } : t.want ? { ok: false, reason: 'Demirci şerit dövüyor' } : !this.has('smithy') ? { ok: false, reason: 'Demirci gerekli' } : { ok: true, iron: Math.ceil((t.path.length + (this.floorOf(b)?.rail ?? 0)) / DELVE.strip.tiles) * DELVE.strip.iron }; },
  ironTrack(b) { const c = this.canIron(b); if (c.ok) { b.track.want = c.iron / DELVE.strip.iron; } return c; },
  stripJob() { return this.res.iron >= DELVE.strip.iron ? this.buildings.find((b) => b.track?.want > 0 && !this.villagers.some((v) => v.job?.piece?.strip === b.id)) : null; },
  stripDone(id) { const b = this.byId.get(id), t = b?.track; if (!t?.want || this.res.iron < DELVE.strip.iron) return; this.res.iron -= DELVE.strip.iron; if (--t.want > 0) return; delete t.want; t.kind = 2; this.mapLines(); this.say(`Demir ray hazır: bir araba artık ${DELVE.tub[2]} birim taşıyor.`, 'good', b.x, b.y); },

  // ---------- ocağın donanımı ----------
  canFit(b, what) {
    const f = this.floorOf(b), cost = DELVE.cost[what]; if (!f) return { ok: false, reason: 'Ocak boş' };
    if (what === 'vent' ? f.dig !== undefined : b[what]) return { ok: false, reason: what === 'vent' ? 'Baca kazılıyor' : 'Zaten var' }; if (DELVE.need[what] && !this.knows(DELVE.need[what])) return { ok: false, reason: `${TECHS[DELVE.need[what]].name} buluşu gerekli` }; if (what === 'bellows' && !this.has('smithy')) return { ok: false, reason: 'Demirci gerekli' };
    if (what === 'vent' && this.treeOf(f).dist[this.nextCut(b, f).stand] < 5) return { ok: false, reason: 'Kazı daha derinleşmedi' };
    for (const [k, n] of Object.entries(cost)) if (this.res[k] < n) return { ok: false, reason: 'Malzeme yetmiyor' }; return { ok: true, cost };
  },
  fit(b, what) { const c = this.canFit(b, what); if (!c.ok) return c; for (const [k, n] of Object.entries(c.cost)) this.res[k] -= n; if (what === 'vent') this.floorOf(b).dig = 0; else b[what] = true; return c; },
  /** Oyuncu kayaya tebeşirle işaret koyar; aynı kareye basınca siler. */
  aimCut(b, i) { const f = this.floorOf(b); if (!f || !ok(i) || this.treeOf(f).open.has(i)) return false; if (f.aim === i) delete f.aim; else f.aim = i; for (const v of this.below(b)) if (v.job && !v.job.tub) delete v.job.cut; return true; },

  // ---------- madenci ----------
  /** Ocağın ağzına varan işçi: önce ray, sonra yığın, sonra kazı. */
  goBelow(v, b, dt) {
    const j = v.job, t = b.track; if (t && t.laid < t.path.length && !this.villagers.some((o) => o !== v && o.job?.lay === b.id)) { j.lay = b.id; }
    if (j.lay) {
      if (!t || t.laid >= t.path.length) { this.dropJob(v); return; } const was = Math.floor(t.laid); t.laid = Math.min(t.path.length, t.laid + (dt * this.vigor(v, 'build')) / DELVE.lay); v.working = true; const i = t.path[Math.min(t.path.length - 1, Math.floor(t.laid))]; v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; if (Math.floor(t.laid) !== was) this.emit({ type: 'hammer', x: v.x, y: v.y });
      if (t.laid >= t.path.length) { this.mapLines(); this.say(`Ray bitti. Bu ocağa artık ${String(this.crewFor(t.path.length + this.faceDist(b), 0)).replace('.', ',')} yerine ${String(this.crewFor(t.path.length + this.faceDist(b), t.kind)).replace('.', ',')} kişi yetiyor.`, 'good', b.x, b.y); this.dropJob(v); } return;
    }
    v.under = { b: b.id, at: MOUTH, p: 0 }; v.path = null;
  },
  /** Yer altında bir adım: hedefe ağaç üzerinden yürür. Vardıysa true. */
  creep(v, f, to, speed, dt) {
    const u = v.under, t = this.treeOf(f); if (t.dist[u.at] < 0) { u.at = MOUTH; delete u.to; } let left = speed * dt;
    while (left > 0) {
      if (u.to === undefined) { if (u.at === to) return true; let c = to; if (t.dist[to] < 0) return true; while (c >= 0 && t.dist[c] > t.dist[u.at] + 1) c = t.up[c]; u.to = c >= 0 && t.dist[c] === t.dist[u.at] + 1 && t.up[c] === u.at ? c : t.up[u.at]; if (u.to < 0) { delete u.to; return true; } u.p = 0; v.face = (u.to % W) < (u.at % W) ? -1 : (u.to % W) > (u.at % W) ? 1 : v.face; }
      const n = Math.min(left, 1 - u.p); u.p += n; left -= n; if (u.p >= 0.9999) { u.at = u.to; delete u.to; u.p = 0; }
    }
    return u.to === undefined && u.at === to;
  },
  updateBelow(v, dt, stay) {
    const b = this.byId.get(v.under.b), f = b && this.floorOf(b); v.working = false; if (!f) { delete v.under; if (v.job) this.dropJob(v); return; }
    let j = v.job; if (!(stay && j?.id === b.id) || v.carry || this.buildingCorrupted(b) || b.shut > this.day) { if (j?.tub) this.leaveTub(v, b); if (v.job) this.dropJob(v); j = null; }
    if (v.under?.out) { if (!j?.tub) { delete v.under; return; } return this.pushTub(v, b, f, dt); } if (!v.under) return;
    const sp = VILLAGER.speed * this.paceOf(v);
    if (!j) { if (this.creep(v, f, MOUTH, sp * (v.carry && !b.easy ? DELVE.slow : 1), dt)) { delete v.under; this.moveOut(v, b); } return; }
    if (j.tub) return this.pushTub(v, b, f, dt);
    const track = this.trackOf(b), others = this.villagers.filter((o) => o !== v && o.job?.id === b.id);
    if (track && this.heapOf(b) > 0 && !others.some((o) => o.job.tub) && (this.heapOf(b) >= DELVE.tub[track.kind] || !this.lodeOf(b))) { this.loadTub(v, b, track); return; }
    if (!this.lodeOf(b)) return this.dropJob(v);
    const open = this.treeOf(f).open; if (j.cut === undefined || (open.has(j.cut) && !j.again)) { const c = this.nextCut(b, f, new Set(others.map((o) => o.job.cut))); j.cut = c.tile; j.stand = c.stand; j.again = !!c.again; }
    if (!this.creep(v, f, f.drown ? MOUTH + 2 : j.stand, sp, dt)) return;
    if (b.pest && this.chasePest(v, b, f, dt)) return;
    if (track && this.heapOf(b) >= this.heapCap(b)) return; // yığın dolu, arabayı bekler
    v.working = true; v.face = (j.cut % W) < (j.stand % W) ? -1 : 1; v.toil = (v.toil ?? 0) + dt; if (b.push) v.strain = (v.strain ?? 0) + dt;
    const work = this.workOf(v, j, b, dt) * this.airAt(b, f, j.stand) * ((f.wet ?? 0) > 0.25 && !j.bail ? FLOW.slow : 1), beat = Math.floor(j.t / 0.9); this.train(v, 'stone', dt);
    if (this.mustBail(v, b, f)) { this.bailOut(v, b, f, work); if (Math.floor((j.q = (j.q ?? 0) + work)) % 2 === 0 && !(v.hit > this.now)) v.hit = this.now + 1; return; }
    if (f.dig !== undefined) { f.dig += work / DELVE.vent; if (f.dig >= 1) { delete f.dig; f.vents.push(j.stand); this.say('Hava bacası açıldı, ocağın dibine temiz hava iniyor.', 'good', b.x, b.y); } return; }
    if (track && f.rail < this.treeOf(f).dist[j.stand] - DELVE.near + 1 && this.res.wood >= 1) { j.r = (j.r ?? 0) + work; if (j.r >= DELVE.lay) { j.r = 0; this.res.wood--; f.rail++; } return; }
    this.takeTool(v, 'pick'); j.t += work; if (Math.floor(j.t / 0.9) !== beat) { v.hit = this.now; if (this.below(b)[0] === v) this.emit({ type: 'pick', x: b.x + 0.5, y: b.y + 0.5, deep: 1 }); }
    const g = this.gatherOf('stone', b.type, b, v); if (j.t < g.workTime) return; j.t = 0; const { rock } = this.rockOf(b, f);
    if (rock[j.cut] !== ROCK.ore && !j.again) { f.part[j.cut] = (f.part[j.cut] ?? 0) + 1; const root = rock[j.cut] === ROCK.root; if (!root) this.gain('stone', 1); if (f.part[j.cut] >= (root ? ROOT.cuts : 2)) { this.openCut(b, f, j.cut); if (root) this.rootCut(b, v); } return; }
    let n = this.digLode(j, b, g.yield); if (!n) { if (v.job) this.dropJob(v); return; } const kind = j.ore; if (!j.again) { f.part[j.cut] = (f.part[j.cut] ?? 0) + n; if (f.part[j.cut] >= f.unit) this.openCut(b, f, j.cut); }
    n = this.reap(b, n); this.featDone(b); if (j.res && j.res !== kind) { this.dropJob(v); return; }
    if (track) { (b.heap ??= {})[kind] = (b.heap[kind] ?? 0) + n; return; }
    j.res = kind; j.n = (j.n ?? 0) + n; j.trips = (j.trips ?? 0) + 1; if (b.easy ? j.trips >= this.loadsFor(v) : j.n >= DELVE.hand) this.dropJob(v);
  },
  openCut(b, f, i) { f.cut.push(i); delete f.part[i]; this.abyssCheck?.(b, f, i); },
  loadTub(v, b, track) { const j = v.job, k = Object.keys(b.heap).find((q) => b.heap[q] > 0), n = Math.min(DELVE.tub[track.kind], b.heap[k]); b.heap[k] -= n; if (!b.heap[k]) delete b.heap[k]; const f = this.floorOf(b); j.tub = { res: k, n, s: 0, dir: 1, face: f ? this.nextCut(b, f).stand : MOUTH }; delete j.cut; },
  /** İş yarıda kalırsa araba ağızda durur, yük yığına döner. */
  leaveTub(v, b) { const q = v.job?.tub; if (!q) return; if (q.n) (b.heap ??= {})[q.res] = (b.heap[q.res] ?? 0) + q.n; delete v.job.tub; if (v.under?.out) delete v.under; },
  pushTub(v, b, f, dt) {
    const j = v.job, q = j.tub, t = this.trackOf(b), u = v.under; if (!t || (u.out && this.raiders.length && this.threatened(v, 6))) { this.leaveTub(v, b); this.dropJob(v); return; }
    const sp = VILLAGER.speed * this.paceOf(v), face = q.face, tree = this.treeOf(f);
    if (!u.out) {
      if (!q.set) { if (this.creep(v, f, face, sp, dt)) q.set = 1; return; } if (q.dir < 0) { if (this.creep(v, f, face, sp * DELVE.back, dt)) { delete j.tub; } return; }
      if (this.creep(v, f, MOUTH, sp * (tree.dist[u.at] > f.rail + DELVE.near ? DELVE.slow : DELVE.push), dt)) { u.out = 1; q.s = 0; } if (!u.out) return;
    }
    if (q.tip > 0) { q.tip -= dt; if (q.tip <= 0) { const to = this.byId.get(t.to); this.deliver(to, q.res, q.n); this.deed(q.res, q.n, v); q.n = 0; q.dir = -1; } return; }
    q.s += q.dir * sp * (q.dir > 0 ? DELVE.push : DELVE.back) * dt; const k = Math.max(0, Math.min(t.path.length - 1, q.s)), a = t.path[Math.floor(k)], c = t.path[Math.min(t.path.length - 1, Math.floor(k) + 1)], r = k % 1, x = (a % N) + ((c % N) - (a % N)) * r + 0.5, y = ((a / N) | 0) + (((c / N) | 0) - ((a / N) | 0)) * r + 0.5;
    if (Math.abs(x - v.x) > 0.001) v.face = x < v.x ? -1 : 1; v.x = x; v.y = y; if (q.dir > 0 && q.s >= t.path.length - 1) q.tip = DELVE.tip; else if (q.dir < 0 && q.s <= 0) { delete u.out; u.at = MOUTH; delete u.to; }
  },

  // ---------- gün ve yazı ----------
  belowDawn() {
    for (const b of this.buildings) { if (b.track && !this.byId.get(b.track.to)) { delete b.track; this.mapLines(); this.say('Ray boşta kaldı: ucundaki depo yok. Yeniden döşemek gerekir.', 'warning', b.x, b.y); } if (b.store && b.type === 'shaft') { const n = Math.min(DELVE.props - (b.props ?? 0), Math.max(0, Math.floor(this.res.plank) - 10)); if (n > 0) { this.res.plank -= n; b.props = (b.props ?? 0) + n; } } }
  },
  belowLines(b) {
    const f = this.floorOf(b, false); if (!f) return []; const d = this.faceDist(b), t = this.trackOf(b), air = this.airOf(b), out = [], n = this.below(b).filter((v) => !v.under.out).length;
    if (n) out.push(`Aşağıda ${n} kişi var.`); out.push(`Kazı yeri ağızdan ${d} kare içeride. ${t ? `${t.kind > 1 ? 'Demir' : 'Tahta'} rayda araba ${DELVE.tub[t.kind]} birim taşıyor.` : b.track ? `Ray döşeniyor: ${Math.floor(b.track.laid)}/${b.track.path.length} kare.` : b.easy ? 'Yük eski usul taşınıyor.' : 'Cevher sırtta taşınıyor, yüklü madenci yavaş yürür.'}`);
    if (b.pest) out.push(`Galeride ${b.pest.n > 1 ? 'iki kazıcı' : 'bir kazıcı'} var, kazı durdu.`); { const k = this.rootsIn(b, f); if (k) out.push(`${k} kara kök görünüyor. Üstüne tıklarsan kesilir, karanlık zayıflar.`); } if (b.old) out.push(`Bu ocağı ilk ${b.old} kazmış.`);
    if (air < 0.95) out.push(`Hava ağır: iş %${Math.round((1 - air) * 100)} yavaş.`); if (this.heapOf(b)) out.push(`Aşağıda ${this.heapOf(b)}/${this.heapCap(b)} birim yığılı.`); out.push(...this.wetLines(b), ...(this.abyssLines?.(b) ?? []), ...(this.subterrLines?.(b) ?? []), ...(this.undertradeLines?.(b) ?? [])); return out;
  },
};
