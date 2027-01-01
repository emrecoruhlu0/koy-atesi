// Fidanlık ve orman: köylü fidan diker, fidan ağaç olur, meyve ağacı mevsiminde meyve verir. Yöntemler World sınıfına eklenir (world.js sonu).
// fruit[i]: karedeki meyve ağacının türü (0 yok), ripe[i]: dalındaki meyve. Meyve ağacı FOREST karesidir ama oduncu dokunmaz.
import { N, GRASS, FOREST, GROVE, GROVE_KINDS, FRUITS, BUILDINGS, isWide } from './data.js';
import { rectDist } from './path.js';

const isFruit = (k) => FRUITS.includes(k);
export const Grove = {
  /** Karedeki meyve ağacının türü ('apple' gibi); yoksa null. */
  fruitAt(i) { return this.terrain[i] === FOREST && this.fruit[i] ? FRUITS[this.fruit[i] - 1] : null; },
  groveKind(b) { return GROVE_KINDS[b.grove] ? b.grove : 'wood'; },
  setGrove(b, k) { if (b.type !== 'nursery' || !GROVE_KINDS[k]) return false; b.grove = k; for (const v of this.villagers) if (v.job?.id === b.id && v.job.act === 'plant') this.dropJob(v); return true; },
  /** Fidanlığın karesi: her yöne GROVE.reach kare. */
  groveTiles(b) { const out = []; for (let y = Math.max(0, b.y - GROVE.reach); y < Math.min(N, b.y + b.h + GROVE.reach); y++) for (let x = Math.max(0, b.x - GROVE.reach); x < Math.min(N, b.x + b.w + GROVE.reach); x++) out.push(y * N + x); return out; },
  /** Çevredeki ağaç, meyve ağacı, fidan ve dalda bekleyen meyve. */
  groveCount(b) {
    const q = { trees: 0, fruit: 0, young: 0, youngFruit: 0, ripe: 0 }, own = new Set(this.groveTiles(b));
    for (const i of own) if (this.terrain[i] === FOREST) { if (this.fruit[i]) { q.fruit++; if (!this.corrupt[i]) q.ripe += this.ripe[i]; } else q.trees++; }
    for (const s of this.saplings) if (own.has(s.i)) { if (isFruit(s.kind)) q.youngFruit++; else q.young++; }
    return q;
  },
  /** Bu kareye fidan dikilir mi? gap: binalardan en az uzaklık. */
  plotFree(i, gap = 2) {
    const x = i % N, y = (i / N) | 0;
    if (this.terrain[i] !== GRASS || this.hill[i] === 2 || this.reed[i] || this.fog[i] || this.bmap[i] || this.road[i] || this.bloom[i] || this.corrupt[i] || this.rails?.[i] || this.planTiles.has(i) || this.lair?.[i]) return false;
    if (Math.hypot(x - this.hx, y - this.hy) < 7 || this.saplings.some((s) => s.i === i) || this.lodes.some((q) => (q.tiles ? q.tiles.includes(i) : q.x === x && q.y === y)) || this.cores.some((c) => c.x === x && c.y === y)) return false;
    return !this.buildings.some((b) => rectDist(x, y, b) < gap) && !this.ruins.some((r) => rectDist(x, y, r) < 2);
  },
  /** Fidanlığın dikeceği kare; yoksa -1. Meyve ağaçları aralıklı, orman iki sıra bir yol dikilir: köylü hep geçebilir. */
  plotFor(b, ok = () => true) {
    if (this.season.id === 'winter') return -1; const kind = this.groveKind(b), n = this.groveCount(b), taken = new Set(this.villagers.map((v) => v.job?.aim));
    if (isFruit(kind) ? n.fruit + n.youngFruit >= GROVE.most.fruit : n.trees + n.young >= GROVE.most.wood) return -1;
    let best = -1, bd = Infinity;
    for (const i of this.groveTiles(b)) { const x = i % N, y = (i / N) | 0; if (isFruit(kind) ? x % 2 || y % 2 : y % 3 === 0) continue; const d = rectDist(x, y, b); if (d < bd && !taken.has(i) && ok('t' + i) && this.plotFree(i)) { bd = d; best = i; } }
    return best;
  },
  /** Meyvesi olgun, kimsenin toplamadığı ağaç; yoksa -1. */
  ripeFor(b, ok = () => true) { const taken = new Set(this.villagers.map((v) => v.job?.aim)); let best = -1; for (const i of this.groveTiles(b)) if (this.fruitAt(i) && this.ripe[i] > 0 && !this.corrupt[i] && !taken.has(i) && ok('t' + i) && (best < 0 || this.ripe[i] > this.ripe[best])) best = i; return best; },
  /** Fidanlık işi: önce olgun meyve, sonra dikim. Sofra tehlikedeyken fidan dikilmez. */
  groveJob(v, ok, safe, load) {
    const fed = this.meals >= this.dinner * 1.5, todo = new Map();
    const b = this.nearest(v, this.buildings.filter((b) => {
      if (b.type !== 'nursery' || !b.built || !safe(b.x, b.y) || !ok('b' + b.id) || this.buildingCorrupted(b) || load(b.id) >= this.perk(b, 'slots') || !this.canReach(v, b)) return false;
      const pick = this.res.fruit < this.cap ? this.ripeFor(b, ok) : -1, aim = pick >= 0 ? pick : fed && this.phase === 'day' ? this.plotFor(b, ok) : -1; if (aim < 0) return false; todo.set(b, { act: pick >= 0 ? 'pick' : 'plant', aim, spot: aim }); return true;
    }), this.pull);
    return b && { kind: 'food', id: b.id, ...todo.get(b) };
  },
  /** Bir dikim ya da toplama bitti. */
  groveWork(v, j, b) {
    if (j.spot < 0) { this.unreachable.set('t' + j.aim, this.now + 60); return this.dropJob(v); } // karenin başına varılamadı
    if (j.act === 'plant') { if (this.plotFree(j.aim)) this.sowTree(j.aim, this.groveKind(b)); this.featDone(b); return this.dropJob(v); }
    const n = this.fruitAt(j.aim) ? Math.min(GROVE.yield, this.ripe[j.aim]) : 0; this.ripe[j.aim] -= n; if (n) { j.res = 'fruit'; j.n = (j.n ?? 0) + this.reap(b, n); this.featDone(b); }
    j.trips = (j.trips ?? 0) + 1; const next = j.trips < GROVE.trips ? this.ripeFor(b, (k) => !((this.unreachable.get(k) ?? -1) > this.now)) : -1; if (next < 0) return this.dropJob(v);
    j.aim = j.spot = next; v.path = null;
  },
  sowTree(i, kind, self = false) { this.saplings.push({ i, kind, left: GROVE_KINDS[kind].days, ...(self && { self: 1 }) }); this.tread[i] = 0; this.emit({ type: 'plant', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 }); },

  // ---------- köyün kendi ormanı ----------
  /** Köyün çevresindeki kesilebilir ağaç kareleri. */
  woodsLeft() { const R = isWide() ? GROVE.wide : GROVE.near, x0 = Math.max(0, this.hx - R), x1 = Math.min(N - 1, this.hx + R), y0 = Math.max(0, this.hy - R), y1 = Math.min(N - 1, this.hy + R); let n = 0; for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * N + x; if (this.terrain[i] === FOREST && !this.fruit[i] && !this.corrupt[i] && Math.hypot(x - this.hx, y - this.hy) <= R) n++; } return n; },
  /** Oduncu bir kareyi bitirdi: orman azaldıysa yerine fidan diker. */
  replant(i, v) {
    const n = this.woodsLeft(); if (n <= GROVE.last && !(this.groveTold & 2)) { this.groveTold |= 2; this.say(`Köyün çevresinde ${n ? `yalnız ${n} ağaçlık kare` : 'kesilecek ağaç'} kal${n ? '' : 'ma'}dı. Fidanlık kurarsan orman geri gelir.`, 'warning', i % N, (i / N) | 0); }
    if ((n + this.saplings.filter((s) => s.kind === 'wood').length >= GROVE.low && !(this.custom('replant') && this.crand() < 0.33)) || this.season.id === 'winter' || !this.plotFree(i)) return false;
    this.sowTree(i, 'wood', true); if (!(this.groveTold & 1)) { this.groveTold |= 1; this.say(`Orman seyreldi. ${this.tag(v, true)} kestiği ağacın yerine fidan dikti, öbür oduncular da öyle yapacak.`, 'good', i % N, (i / N) | 0); }
    return true;
  },
  /** Sabah: fidanlar büyür, meyveler olgunlaşır. */
  groveDawn() {
    const winter = this.season.id === 'winter', quick = this.knows('forestry') ? 2 : 1, at = new Set([...this.villagers, ...this.enemies].filter((u) => !u.inside).map((u) => ((u.y | 0) * N) + (u.x | 0))); let grew = 0;
    for (let i = 0; i < N * N; i++) if (this.fruit[i]) {
      if (this.terrain[i] !== FOREST) { this.fruit[i] = this.ripe[i] = 0; continue; }
      if (this.corrupt[i]) this.ripe[i] = 0; else if (GROVE_KINDS[FRUITS[this.fruit[i] - 1]].when.includes(this.season.id)) this.ripe[i] = Math.min(GROVE.full, this.ripe[i] + GROVE.daily + (this.knows('orchard') ? 1 : 0));
    }
    this.saplings = this.saplings.filter((s) => {
      const i = s.i; if (this.terrain[i] !== GRASS || this.bmap[i] || this.road[i] || this.corrupt[i] || this.rails?.[i] || this.planTiles.has(i)) return false;
      if (!winter) s.left -= quick; if (s.left > 0 || at.has(i)) return true;
      this.terrain[i] = FOREST; this.amount[i] = s.self ? GROVE.wild : GROVE.amount; this.fruit[i] = FRUITS.indexOf(s.kind) + 1; this.ripe[i] = 0; this.bloom[i] = 0; grew++; return false;
    });
    if (grew) { this.field = this.regions = null; this.unreachable.clear(); if (this.woodsLeft() > GROVE.last * 2) this.groveTold &= ~2; }
  },
  /** Fidanlığın durumu, panelde. */
  groveLines(b) {
    const q = this.groveCount(b), d = GROVE_KINDS[this.groveKind(b)], fruit = isFruit(this.groveKind(b)), out = [];
    out.push(`Çevresinde ${q.trees} ağaçlık kare, ${q.fruit} meyve ağacı, ${q.young + q.youngFruit} fidan var.`); if (q.fruit) out.push(q.ripe ? `Dallarda ${q.ripe} meyve bekliyor.` : 'Dallarda olgun meyve yok.'); out.push(d.text);
    out.push(this.season.id === 'winter' ? 'Kışın fidan dikilmez.' : this.plotFor(b) >= 0 ? 'Dikecek yer var.' : fruit && q.fruit + q.youngFruit >= GROVE.most.fruit ? `En çok ${GROVE.most.fruit} meyve ağacına bakar.` : !fruit && q.trees + q.young >= GROVE.most.wood ? 'Çevresi ağaçla dolu.' : 'Dikecek boş çimen yok.'); return out;
  },
};
