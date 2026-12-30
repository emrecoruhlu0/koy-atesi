// Hayvan ve bitki genleri: kalıtım, damızlık ve tohumluk seçimi, akrabalık, salgın. Yöntemler World sınıfına eklenir (world.js sonu).
// Hayvan: b.flock = [{ id, g: { gen: [kopya, kopya] }, p: [ana, baba], n: kuşak, keep: damızlık }]. Tarla: b.strain = { g, n }, b.pick seçilen özellik. Ağılda seçim b.aim.
import { STOCK_GENES, HORSE_GENES, SEED_GENES, BREED, MURRAIN, SEED, BLIGHT, STUD, GRAINS, ANIMALS, GRAIN, HERD, RIDE, STUDBOOK, PAIR } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), mean = (a) => a.reduce((s, n) => s + n, 0) / Math.max(1, a.length);
export const sumOf = (g, k) => (g?.[k] ? g[k][0] + g[k][1] : 0);
const stud = (a) => (a.coat === undefined ? !!a.keep : !!a.keepBlood); // atta keep, oyuncunun verdiği binici demektir
const worth = (g, aim) => (!aim ? 0 : aim === 'all' ? Object.keys(g).reduce((s, k) => s + sumOf(g, k), 0) : sumOf(g, aim));
const FIELDS = ['farm', 'garden', 'greenhouse'];

export const Breeding = {
  /** Kalıtımın kendi zarı: öteki olayların sırasını bozmaz. */
  geneRoll() { this.geneNo = (this.geneNo ?? 0) + 1; return dice(this.seed, this.geneNo, 211); },
  freshGenes(list, roll = () => this.geneRoll()) { const copy = () => { const r = roll(); return r < BREED.spread ? -1 : r > 1 - BREED.spread ? 1 : 0; }; return Object.fromEntries(Object.keys(list).map((k) => [k, [copy(), copy()]])); },
  geneCap(plant) { return BREED.cap + this.knows(plant ? 'seedlore' : 'breeding') + this.knows('heredity'); },
  /** Yavru her genin birer kopyasını iki yandan alır. Seçilen özellik daha çok yükselir, bakılmayan iyi özellik geriler. */
  crossGenes(a, b, aim, cap, pure) {
    const g = {}, up = (n, k) => (aim === k || aim === 'all' ? BREED.up[0] : aim && n > 0 ? BREED.up[1] : BREED.up[2]);
    for (const k in a) g[k] = [a, b].map((q) => { const n = q[k][this.geneRoll() < 0.5 ? 0 : 1]; if (this.geneRoll() >= BREED.mutate) return n; return this.geneRoll() < up(n, k) ? Math.max(n, Math.min(cap, n + 1)) : pure && this.geneRoll() < STUDBOOK.keep ? n : Math.max(BREED.low, n - 1); });
    return g;
  },

  // ---------- sürü ----------
  /** Ağıldaki hayvanlar. Sayı başka yerde değiştiyse listeyi ona uydurur; eski kayıtlardaki soy puanı verime döner. */
  flockOf(b) {
    if (b?.type !== 'pen') return [];
    const l = (b.flock ??= []), n = b.herd ?? 0;
    while (l.length > n) l.pop();
    while (l.length < n) { const g = this.freshGenes(STOCK_GENES); for (let i = 0; i < (b.line ?? 0); i++) g.give[i % 2]++; l.push({ id: this.nextId++, g, n: 0 }); }
    b.line = 0; return l;
  },
  joinFlock(b, g, more = {}) { const l = this.flockOf(b), a = { id: this.nextId++, g, n: 0, ...more }; l.push(a); b.herd = l.length; this.noteMarks(a, b.animal, b.x + 1, b.y + 1); return a; },
  /** Yaban hayvanının genleri yakalanmadan bellidir, böylece hangisini evcilleştireceğini seçebilirsin. */
  wildGenes(a) { let i = 220; return a.type === 'dog' ? null : (a.g ??= this.freshGenes(a.type === 'horse' ? HORSE_GENES : STOCK_GENES, () => dice(this.seed, a.id, i++))); },
  flockMean(b, k) { return mean(this.flockOf(b).map((a) => sumOf(a.g, k) + (a.vig ? STUDBOOK.vigor : 0))); },
  flockFx(b, k) { return Math.max(0.2, 1 + STOCK_GENES[k].step * this.flockMean(b, k)) * this.markFx(b, k); },
  flockEat(b) { return Math.max(0.3, 1 - STOCK_GENES.thrift.step * this.flockMean(b, 'thrift') + STOCK_GENES.meat.eat * this.flockMean(b, 'meat')) * this.markFx(b, 'eat'); },
  meatOf(b, a) { return Math.max(1, Math.round(ANIMALS[b.animal].meat * (1 + STOCK_GENES.meat.step * sumOf(a?.g, 'meat')) * (a ? this.markOne(a, b.animal, 'meat') : 1))); },
  bloodKin(a, b) { return !!(a.p?.includes(b.id) || b.p?.includes(a.id) || a.p?.some((i) => b.p?.includes(i))); },
  /** Ana ve baba: önce damızlıklar, sonra seçilen özellikte üst yarı. */
  pickPair(list, aim) {
    const rank = [...list].sort((p, q) => stud(q) - stud(p) || worth(q.g, aim) - worth(p.g, aim)), kept = rank.filter(stud).length;
    const pool = kept > 1 ? rank.slice(0, kept) : aim || kept ? rank.slice(0, Math.max(2, Math.ceil(rank.length * BREED.top))) : rank;
    const take = (l) => l[Math.min(l.length - 1, Math.floor(this.geneRoll() * l.length))], a = kept === 1 ? rank[0] : take(pool), rest = pool.filter((o) => o !== a);
    const far = this.knows('pedigree') ? rest.filter((o) => !this.bloodKin(a, o)) : [], out = this.knows('pedigree') && !far.length ? list.filter((o) => o !== a && !this.bloodKin(a, o)) : far;
    return [a, take(out.length ? out : rest)];
  },
  /** Yavrunun genleri; yakın akrabaların yavrusu zayıf doğabilir. */
  bear(a, b, aim, weak, type) {
    const pure = !!a.br && a.br === b.br, g = this.crossGenes(a.g, b.g, aim, this.geneCap(), pure), kin = this.bloodKin(a, b);
    if (kin && this.geneRoll() < (this.knows('pedigree') ? BREED.book : BREED.inbred)) { const k = weak[Math.floor(this.geneRoll() * weak.length)]; g[k][0] = Math.max(BREED.low, g[k][0] - 1); }
    return { g, p: [a.id, b.id], n: Math.max(a.n ?? 0, b.n ?? 0) + 1, ...(type ? { m: this.crossMarks(a, b, type) } : {}), ...(pure ? { br: a.br } : {}), ...(a.br && b.br && !pure ? { vig: 1 } : {}) };
  },
  /** Bir doğum. Yer yoksa sürüden biri kesilir: seçim varsa en zayıfı, yoksa en yaşlısı. Çıkan eti döndürür. */
  calve(b, pair) {
    const l = this.flockOf(b); if (l.length < 2) return 0;
    const [p, q] = pair ?? this.pickPair(l, b.aim), room = this.roomOf(b), young = () => this.bear(p, q, b.aim, ['hardy', 'fert'], b.animal), join = () => { let k = young(); if (pair && b.aim) for (let i = 1; i < PAIR.tries; i++) { const o = young(); if (worth(o.g, b.aim) > worth(k.g, b.aim)) k = o; } const { g, ...more } = k; this.joinFlock(b, g, more); };
    const twin = 1 - (1 - this.feat(b, 'brood')) * (1 - this.markSum(p, b.animal, 'twin')) * (1 - this.markSum(q, b.animal, 'twin')); join(); if (twin && this.geneRoll() < twin) join();
    if (b.aim) { const m = Math.floor(b.aim === 'all' ? mean(l.map((a) => worth(a.g, 'all'))) : this.flockMean(b, b.aim)); if (m > (b.best ?? 0)) { b.best = m; this.say(`Seçim işe yarıyor: ${ANIMALS[b.animal].name.toLocaleLowerCase('tr')} sürüsünde ${b.aim === 'all' ? 'gen toplamı' : STOCK_GENES[b.aim].name.toLocaleLowerCase('tr')} ortalaması +${m} oldu.`, 'good', b.x + 1, b.y + 1); } }
    let n = 0; while (b.herd > room) n += this.slaughter(b); return n;
  },
  weakest(b) { const l = this.flockOf(b), free = l.filter((a) => !a.keep && !b.mate?.includes(a.id)), pool = free.length ? free : l.slice(-1); return b.aim ? pool.reduce((m, a) => (worth(a.g, b.aim) < worth(m.g, b.aim) ? a : m)) : pool[0]; },
  slaughter(b, a = this.weakest(b)) { const n = this.meatOf(b, a); b.flock = this.flockOf(b).filter((o) => o !== a); b.herd = b.flock.length; this.gain('meat', n); return n; },
  /** Kalabalık ağılda salgın: dayanıksızlar ölür, kalanların soyu daha dayanıklıdır. */
  murrain() {
    if (this.day < MURRAIN.from) return;
    for (const b of this.pens) {
      const l = this.flockOf(b); if (l.length <= MURRAIN.least || this.feat(b, 'vet') || this.flockVaccinated?.(b) || this.geneRoll() >= MURRAIN.risk * Math.min(1, l.length / this.roomOf(b))) continue;
      const vet = this.has('infirmary') ? MURRAIN.vet : 1, dead = l.filter((a) => !this.markSum(a, b.animal, 'immune') && this.geneRoll() < vet * Math.max(MURRAIN.low, MURRAIN.die - STOCK_GENES.hardy.step * sumOf(a.g, 'hardy'))).slice(0, l.length - MURRAIN.least);
      if (!dead.length) { this.say('Ağılda hastalık görüldü, dayanıklı sürü kayıp vermeden atlattı.', 'good', b.x + 1, b.y + 1); continue; }
      b.flock = l.filter((a) => !dead.includes(a)); b.herd = b.flock.length;
      this.say(`Ağıl salgını: ${dead.length} ${ANIMALS[b.animal].name.toLocaleLowerCase('tr')} öldü. Dayanıklılığı seçersen kayıp azalır.`, 'warning', b.x + 1, b.y + 1);
    }
  },
  /** Pazardan damızlık: günde bir hayvan, taze ve iyi kan. */
  canStud(b, br) {
    const cost = Math.round(STUD[this.kindOf(b)] * (br ? STUDBOOK.dear : 1));
    if (this.over || !b.built) return no('Henüz hazır değil');
    if (!this.has('market')) return no('Damızlık almak için Pazar gerek');
    if (this.studDay === this.day) return no('Bugün damızlık alındı, yarın yenisi gelir');
    if (this.res.gold < cost) return no(`${cost} altın gerek`);
    if (b.type === 'stable' && this.stableRoom(b) <= 0) return no('Ahırda yer yok');
    if (b.type === 'pen' && b.herd >= this.roomOf(b) && this.flockOf(b).every((a) => a.keep)) return no('Bütün hayvanlar damızlık ayrılmış');
    return { ok: true, cost };
  },
  buyStud(b, br) {
    const c = this.canStud(b, br); if (!c.ok) return c; if (br && br.type !== this.kindOf(b)) return no('Bu ırk başka türden');
    this.res.gold -= c.cost; this.studDay = this.day; const g = br ? structuredClone(br.g) : this.freshGenes(b.type === 'stable' ? HORSE_GENES : STOCK_GENES), keys = Object.keys(g), k = keys.includes(b.aim) ? b.aim : keys[Math.floor(this.geneRoll() * keys.length)];
    if (!br) { for (const q of keys) g[q] = g[q].map((n) => Math.max(0, n)); g[k] = [2, this.geneRoll() < 0.5 ? 2 : 1]; } const more = { paid: c.cost, ...(br ? { br: br.id, m: { ...br.m } } : {}) };
    if (b.type === 'stable') { const h = Object.assign(this.addHorse(b), more, { g }); this.noteMarks(h, 'horse', b.x + 1, b.y + 1); return { ok: true }; }
    if (b.herd >= this.roomOf(b)) this.slaughter(b); this.joinFlock(b, g, { keep: true, ...more }); return { ok: true };
  },

  // ---------- atlar ----------
  horseGenes(h) { return (h.g ??= this.freshGenes(HORSE_GENES)); },
  horseFx(h, k) { return h ? (1 + HORSE_GENES[k].step * (sumOf(this.horseGenes(h), k) + (h.vig ? STUDBOOK.vigor : 0))) * this.markOne(h, 'horse', k) : 1; },
  mountFx(v, k) { return v.mount ? this.horseFx(this.horses.find((h) => h.id === v.mount), k) : 1; },
  horseEat(h) { return RIDE.eat * HERD.graze[this.season.id] * (2 - this.horseFx(h, 'thrift')); },
  foalGenes(b) { const l = this.horsesOf(b).filter((h) => this.canRide(h)); for (const h of l) this.horseGenes(h); const pair = this.matesOf(b).filter((h) => l.includes(h)), [p, q] = pair.length === 2 ? pair : this.pickPair(l, b.aim); return this.bear(p, q, b.aim, Object.keys(HORSE_GENES), 'horse'); },

  // ---------- tohum ----------
  isField(b) { return FIELDS.includes(b?.type); },
  seedKind(b) { return b.type === 'farm' ? b.grain ?? 'wheat' : 'veg'; },
  seedName(k) { return k === 'veg' ? 'Sebze' : GRAINS[k].name; },
  /** Tarlanın tohumu. Yeni tarla ambardaki tohumla başlar. */
  strainOf(b) { if (!this.isField(b)) return null; if (!b.strain) { const s = this.seedbank?.[this.seedKind(b)]; b.strain = s ? structuredClone(s) : { g: this.freshGenes(SEED_GENES), n: 0 }; } return b.strain; },
  seedFx(b, k) { return b?.strain ? SEED_GENES[k].step * sumOf(b.strain.g, k) : 0; },
  /** Mevsimin ve kuraklığın kestiği ürünün dayanıklı tohumla kurtulan kısmı. */
  spared(k, loss) { return loss < 1 ? Math.min(1, Math.max(loss * 0.6, loss + (1 - loss) * k)) : loss; },
  /** Hasat: bolluk geninin küsuratı bir sonraki yüke devreder. */
  reap(b, n) { if (!this.isField(b)) return n; this.strainOf(b); b.reaped = (b.reaped ?? 0) + 1; const t = n * (1 + this.seedFx(b, 'crop')) + (b.crumb ?? 0), out = Math.max(1, Math.floor(t + 1e-9)); b.crumb = Math.max(-1, t - out); return out; },
  seedTries(b) { return b.pick ? SEED.pick + (this.knows('seedlore') ? SEED.lore : 0) + (this.knows('heredity') ? SEED.science : 0) : 1; },
  /** Sabah: yeterince hasat veren tarlada tohum yenilenir, komşu tarlanın poleni karışabilir. */
  seedDawn() {
    const all = this.buildings.filter((b) => b.built && this.isField(b));
    for (const b of all) {
      this.strainOf(b); if ((b.reaped ?? 0) < SEED.every || this.buildingCorrupted(b)) continue;
      b.reaped = 0; const near = all.filter((o) => o !== b && this.seedKind(o) === this.seedKind(b) && Math.hypot(o.x - b.x, o.y - b.y) <= SEED.wind), aim = b.pick && this.res.food >= SEED.cost ? b.pick : null;
      if (aim) this.res.food -= SEED.cost;
      const mate = near.length && this.geneRoll() < SEED.cross ? near[Math.floor(this.geneRoll() * near.length)] : b; let best = null;
      for (let i = aim ? this.seedTries(b) : 1; i > 0; i--) { const g = this.crossGenes(b.strain.g, this.strainOf(mate).g, aim, this.geneCap(true)); if (!best || worth(g, aim) > worth(best, aim)) best = g; }
      b.strain = { g: best, n: b.strain.n + 1 };
    }
    this.blight(all);
  },
  /** Pas hastalığı: tek çeşide yüklenen köyde sık görülür, dayanıklı tohum kurtulur. */
  blight(all) {
    if (this.day < BLIGHT.from || this.season.id === 'winter') return; const by = {};
    for (const b of all) if (b.type !== 'greenhouse') (by[this.seedKind(b)] ??= []).push(b);
    const total = Object.values(by).reduce((s, l) => s + l.length, 0);
    for (const [k, l] of Object.entries(by)) {
      if (l.length < 2 || this.geneRoll() >= BLIGHT.base + (BLIGHT.share * l.length) / total) continue;
      const hit = l.filter((b) => !this.feat(b, 'clean') && this.geneRoll() < Math.max(BLIGHT.low, BLIGHT.hit - this.seedFx(b, 'pest'))); for (const b of hit) b.blight = this.day + BLIGHT.days;
      const b = hit[0] ?? l[0]; this.say(hit.length ? `Pas hastalığı: ${l.length} ${this.seedName(k).toLocaleLowerCase('tr')} tarlasının ${hit.length} tanesi iki gün yavaşlayacak.` : `Pas hastalığı geldi, dayanıklı ${this.seedName(k).toLocaleLowerCase('tr')} tohumu hiç etkilenmedi.`, hit.length ? 'warning' : 'good', b.x + 1, b.y + 1);
    }
  },
  /** Tarlanın tohumunu ambara kaldırır; yeni tarlalar bununla başlar. */
  bankSeed(b) { if (!this.isField(b) || !b.built) return no('Tarla hazır değil'); (this.seedbank ??= {})[this.seedKind(b)] = structuredClone(this.strainOf(b)); return { ok: true }; },
  /** Ambardaki tohumu bu tarlaya ya da aynı ürünü veren bütün tarlalara eker. */
  resow(b, all = false) {
    const k = this.seedKind(b), s = this.seedbank?.[k]; if (!s) return no('Ambarda bu ürünün tohumu yok');
    const same = JSON.stringify(s.g), list = (all ? this.buildings.filter((o) => o.built && this.isField(o) && this.seedKind(o) === k) : [b]).filter((o) => JSON.stringify(this.strainOf(o).g) !== same), cost = list.length * GRAIN.seed;
    if (!list.length) return no('Bu tohum zaten ekili'); if (this.res.food < cost) return no(`Tohumluk ${cost} tahıl gerek`);
    this.res.food -= cost; for (const o of list) { o.strain = structuredClone(s); o.crumb = 0; } return { ok: true, n: list.length };
  },
  /** Seçilecek özellik. all: aynı ürünü veren bütün tarlalara ya da aynı türün ağıllarına. */
  setAim(b, k, all = false) {
    const field = this.isField(b), keys = field ? SEED_GENES : b.type === 'stable' ? HORSE_GENES : STOCK_GENES; if (k && k !== 'all' && !keys[k]) return no('Böyle bir özellik yok');
    const list = !all ? [b] : this.buildings.filter((o) => (field ? this.isField(o) && this.seedKind(o) === this.seedKind(b) : o.type === b.type && o.animal === b.animal));
    for (const o of list) { if (field) o.pick = k; else { o.aim = k; o.best = undefined; } } return { ok: true, n: list.length };
  },
};
