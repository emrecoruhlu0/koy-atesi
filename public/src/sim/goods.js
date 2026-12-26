// Özel mallar: maden yatakları, Maden, Arılık, Otacı ve bu malların köydeki işleri. Yöntemler World sınıfına eklenir (world.js sonu).
import { ROUTE, N, GRASS, FOREST, LODES, MINE, HERBS, BEES, USES, CORE, BUILDINGS, sizeOf } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';
import { isPit } from './mining.js';

export const Goods = {
  /** Yatakları haritaya serpiştirir. Kendi zarını kullanır, haritanın kalanı değişmez. */
  placeLodes() {
    this.lodes = []; const c = N / 2, scale = N / 64, far = sizeOf(N).ring - 4;
    let k = 0;
    for (const [type, d] of Object.entries(LODES)) for (let n = 0; n < Math.round(d.count * scale); n++) {
      const [lo, hi] = n ? [d.near[1], far] : d.near; // ilki köyün yakınında
      for (let t = 0; t < 160; t++) {
        k++; const a = dice(this.seed, k, 71) * Math.PI * 2, r = lo + dice(this.seed, k, 72) * Math.max(1, hi - lo) + (n ? 0 : t / 20), x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r);
        if (x < 2 || y < 2 || x > N - 3 || y > N - 3 || !this.lodeFits(x, y)) continue;
        const rich = N >= ROUTE.from && Math.hypot(x - c, y - c) > ROUTE.local + 6; this.lodes.push({ type, x, y, left: d.left * (rich ? ROUTE.rich : 1), name: rich ? `Zengin ${d.name.toLocaleLowerCase('tr')}` : d.name }); break;
      }
    }
  },
  lodeFits(x, y) {
    const i = y * N + x; if (this.terrain[i] !== GRASS || this.hill[i] || this.reed[i] || this.bmap[i] || this.road[i] || this.homeland?.has(i)) return false;
    if (this.lodes.some((q) => Math.hypot(q.x - x, q.y - y) < 4) || this.cores.some((q) => Math.hypot(q.x - x, q.y - y) < CORE.startRadius + 3) || this.ruins.some((r) => rectDist(x, y, r) < 3)) return false;
    return this.fromFire({ x, y, w: 1, h: 1 });
  },
  lodeAt(x, y) { return this.lodes.find((q) => q.left > 0 && (q.tiles ? q.tiles.includes(y * N + x) && this.seesLode(q) : q.x === x && q.y === y)); },
  /** Derin Ocak buluşuyla tükenmiş cevher, kömür ve tuz yatağının dibi kazılır: az verir ama bitmez. */
  deepLode(q) { return q.left <= 0 && q.type !== 'gem' && this.knows('deepmine'); },
  /** Madenin kazdığı yatak: menzildeki en yakını. Demir damarı da cevher verir ve tükenmez. */
  lodeOf(b) {
    let best = null, bd = Infinity;
    for (const q of this.lodes) if (this.canDig(q, b)) { const d = this.lodeDist(q, b); if (d <= MINE.reach && d < bd) { best = q; bd = d; } }
    if (best) return best; if (b.type === 'derrick' && !this.lodes.some((q) => q.type === 'oil')) return null;
    const s = b.type !== 'derrick' && this.sights.find((q) => q.type === 'iron' && rectDist(q.x, q.y, b) <= MINE.reach); if (s) return { type: 'ore', name: s.name, endless: true, x: s.x, y: s.y };
    const old = this.lodes.find((q) => (q.type === 'oil') === (b.type === 'derrick') && this.lodeDist(q, b) <= MINE.reach && this.deepLode(q)); return old ? { type: old.type, name: old.name, endless: true, deep: true, x: old.x, y: old.y } : null;
  },
  treesBy(b) { let n = 0; for (let y = b.y - HERBS.reach; y < b.y + b.h + HERBS.reach; y++) for (let x = b.x - HERBS.reach; x < b.x + b.w + HERBS.reach; x++) if (x >= 0 && y >= 0 && x < N && y < N && this.terrain[y * N + x] === FOREST) n++; return n; },
  flowersBy(b) { let n = 0; for (let y = b.y - BEES.reach; y < b.y + b.h + BEES.reach; y++) for (let x = b.x - BEES.reach; x < b.x + b.w + BEES.reach; x++) if (x >= 0 && y >= 0 && x < N && y < N && this.bloom[y * N + x]) n++; return n; },
  /** Özel malların kurulum şartı; uygunsa null. */
  goodsIssue(d, x, y) {
    const r = { x, y, w: d.w, h: d.h, type: Object.keys(BUILDINGS).find((k) => BUILDINGS[k] === d) };
    if (d.lode && !this.lodeOf(r)) { const near = this.lodes.find((q) => q.tiles && this.lodeDist(q, r) <= MINE.reach); return near && !this.knowsLode(near) ? `Bu damarı köy henüz tanımıyor. ${this.lodeHint(near).replace(/\.$/, '')}` : r.type === 'derrick' ? `Petrol sahasına en çok ${MINE.reach} kare uzağa kurulur` : d.basin ? `Büyük bir havzaya en çok ${MINE.reach} kare uzağa kurulur` : `Bir maden yatağına en çok ${MINE.reach} kare uzağa kurulur`; }
    if (d.wonder && this.buildings.some((b) => BUILDINGS[b.type] === d)) return 'Köyde zaten bir tane var';
    if (d.woods && this.treesBy(r) < HERBS.least) return `${HERBS.reach} kare çevresinde en az ${HERBS.least} ağaç olmalı`;
    return null;
  },
  /** Arılığın sabah vereceği bal. Kışın yok, çiçek arttıkça çoğalır. */
  honeyOf(b) { return this.season.id === 'winter' ? 0 : Math.round(Math.min(BEES.most, BEES.base + this.flowersBy(b) * BEES.flower) * (1 + 0.5 * (b.lv - 1)) * (this.season.id === 'autumn' ? 0.5 : 1)); },
  buzz(b) { return this.season.id !== 'winter' && this.buildings.some((q) => q.type === 'apiary' && q.built && rectDist(q.x, q.y, b) <= BEES.reach); },
  goodsWork(type, b) {
    if (isPit(type)) { const k = this.lodeOf(b)?.type ?? 'ore'; return { workTime: MINE.time[k] / (this.knows('tools') ? 1.3 : 1) / this.pitPace(b), yield: MINE.yield[k] }; }
    return { workTime: HERBS.time / Math.max(0.4, Math.min(1.3, this.treesBy(b) / HERBS.full)) * (this.season.id === 'winter' ? 2 : 1), yield: HERBS.yield };
  },
  /** Taşçı madene, bahçıvan otacıya gitsin mi? Az kalan ya da oyuncunun öne aldığı yer seçilir. */
  goodsJob(kind, v, ok, safe, load) {
    const fits = (b) => (kind === 'stone' ? isPit(b.type) && !(b.shut > this.day) : b.type === 'herbalist');
    if (kind === 'food' && this.meals < this.dinner * 1.5) return null; // önce karın doysun
    const b = this.nearest(v, this.buildings.filter((b) => {
      if (!fits(b) || !b.built || !safe(b.x, b.y) || !ok('b' + b.id) || this.buildingCorrupted(b) || load(b.id) >= this.perk(b, 'slots')) return false;
      const k = this.cropOf(b); return !!k && this.res[k] < this.cap && (b.first || b.push || this.res[k] < Math.min(USES.stock, this.cap * 0.4) || (kind === 'stone' && this.res.stone >= this.cap)) && this.canReach(v, b);
    }), this.pull);
    return b && { kind, id: b.id };
  },
  /** Kazılan mal yataktan düşer; yatak bitince haber verir. */
  digLode(j, b, n) {
    const q = this.lodeOf(b); if (!q) return 0;
    j.ore = q.type; if (q.deep) return Math.max(1, Math.round(n * MINE.deep)); if (q.endless) return n; if (q.tiles) return this.digBasin(q, b, n);
    n = Math.min(n, q.left); if (!(b.lv > 2 && this.featRoll() < this.feat(b, 'spare'))) q.left -= n;
    if (q.left <= 0) this.say(`${q.name} tükendi.${this.lodeOf(b)?.deep ? ' Derin Ocak sayesinde az da olsa kazılıyor.' : this.lodeOf(b) ? '' : ' Maden boş kaldı.'}`, 'warning', b.x, b.y);
    return n;
  },
  // ---------- malların işi ----------
  /** Akşam: bekçiler ve okçu, balista gibi kuleler demirle silahlanır. */
  goodsDusk() {
    const eat = USES.iron, first = !this.toldIron; let n = 0;
    for (const v of this.villagers) if (v.guard && this.res.iron >= eat) { this.res.iron -= eat; v.armed = this.day; n++; }
    for (const b of this.buildings) if (USES.towers.includes(b.type) && b.built && this.res.iron >= eat) { this.res.iron -= eat; b.armed = this.day; n++; }
    if (n && first) { this.toldIron = 1; this.say(`Bekçiler ve kuleler demirle donandı: bu gece %${Math.round((USES.arms - 1) * 100)} sert vururlar.`, 'good', ...this.placeOf('smelter', 'barracks')); }
  },
  armedFx(u) { return (u.armed === this.day ? USES.arms : 1) * this.wonderFx('citadel'); },
  /** Kömür odundan önce yanar. Isınacak kişi sayısından kalanı döndürür. */
  coalHeat(cold) { const n = Math.min(Math.floor(this.res.coal ?? 0), Math.ceil(cold / USES.warm)); this.res.coal -= n; return Math.max(0, cold - n * USES.warm); },
  /** Tuz, bozulacak yemeğin çoğunu kurtarır. loss: bu sabah bozulacak miktar. Bozulma çarpanını döndürür. */
  salted(loss) { const need = loss / USES.salt, n = Math.min(this.res.salt ?? 0, need); if (!(need > 0) || !n) return 1; this.res.salt -= n; return 1 - USES.kept * (n / need); },
  /** Sofraya bal konursa moral artar. */
  honeyed() { const n = Math.ceil(this.villagers.length / USES.honey); if (!(this.res.honey >= n)) return 0; this.res.honey -= n; return USES.sweet; },
  /** Hastalıktan önce: ot içen hasta o gün can kaybetmez ve şifahanede çabuk iyileşir. */
  doseSick() { for (const v of this.villagers) if (v.sick && this.res.herb >= USES.herb) { this.res.herb -= USES.herb; v.dosed = this.day + 1; } },
  clad(v) { return (v.clad ?? 0) > this.day; },
  goodsDawn() {
    for (const b of this.buildings) if (b.type === 'apiary' && b.built && !this.buildingCorrupted(b)) { const n = this.honeyOf(b); if (n) this.gain('honey', n); }
    if (this.season.heat || this.season.id === 'autumn') for (const v of this.villagers) if (!this.clad(v) && this.res.cloth >= 1) { this.res.cloth--; v.clad = this.day + USES.wear; }
  },
  /** Işık kulesine kalıcı mücevher. */
  canGem(b) { return b.type !== 'light' || !b.built ? { ok: false, reason: 'Işık Kulesi gerekli' } : b.gem ? { ok: false, reason: 'Zaten takılı' } : this.res.gem < USES.gem ? { ok: false, reason: `${USES.gem} mücevher gerekli` } : { ok: true }; },
  setGem(b) { const c = this.canGem(b); if (c.ok) { this.res.gem -= USES.gem; b.gem = true; } return c; },
  /** Mallar kutusunda görünecekler: elde olan ya da binası kurulu olanlar. */
  goodsShown() { return Object.keys(USES.text).filter((k) => this.res[k] >= 1 || this.buildings.some((b) => BUILDINGS[b.type].gives?.includes(k))); },
};
