// Soy ıslahının ikinci katmanı: nişanlar, elle eşleştirme, ırklar, köpek genleri, taşıma, satış, panayır. Yöntemler World sınıfına eklenir (world.js sonu).
// Hayvanda: m = { nişan: kopya sayısı }, br = ırk numarası, vig = melez, told = taşıdığı kanıtlanan nişanlar, paid = ödenen altın. Ağıl ve ahırda b.mate = [ana, baba].
import { STOCK_GENES, HORSE_GENES, DOG_GENES, MARKS, PAIR, STUDBOOK, SALE, SHOW, STUD, ANIMALS } from './data.js';
import { sumOf } from './breeding.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), low = (s) => s.toLocaleLowerCase('tr');
export const shows = (a, type, id) => (a.m?.[id] ?? 0) >= (MARKS[type][id].lead ? 1 : 2);
const KIND = { hen: 'tavuk', sheep: 'koyun', cow: 'inek', horse: 'at', dog: 'köpek' };

export const Bloodlines = {
  kindOf(b) { return b.type === 'stable' ? 'horse' : b.animal; },
  genesFor(type) { return type === 'horse' ? HORSE_GENES : type === 'dog' ? DOG_GENES : STOCK_GENES; },
  /** Ağıldaki ya da ahırdaki hayvanlar. */
  beastsOf(b) { return b.type === 'stable' ? this.horsesOf(b) : this.flockOf(b); },
  // ---------- nişanlar ----------
  /** Yabandan gelen hayvanın nişanları numarasından bellidir, eski kayıtlarda da aynı çıkar. */
  marksOf(a, type) {
    if (a.m) return a.m; a.m = {}; let i = 240;
    for (const [id, d] of Object.entries(MARKS[type] ?? {})) { const n = (dice(this.seed, a.id, i++) < d.p) + (dice(this.seed, a.id, i++) < d.p); if (n) a.m[id] = n; }
    return a.m;
  },
  shown(a, type) { this.marksOf(a, type); return Object.keys(MARKS[type] ?? {}).filter((id) => shows(a, type, id)); },
  /** Görünmeyen çekinik nişan ancak yavrusunda çıkınca ya da Soy Defteri ile bilinir. */
  carried(a, type) { this.marksOf(a, type); return Object.keys(a.m).filter((id) => a.m[id] && !shows(a, type, id) && (this.knows('pedigree') || a.told?.includes(id))); },
  markOne(a, type, k) { let n = 1; for (const id of this.shown(a, type)) n *= MARKS[type][id].fx[k] ?? 1; return n; },
  markSum(a, type, k) { return this.shown(a, type).reduce((s, id) => s + (MARKS[type][id].fx[k] ?? 0), 0); },
  /** Sürünün nişanlardan gelen ortalama çarpanı. */
  markFx(b, k) { const l = this.flockOf(b); return l.length ? l.reduce((s, a) => s + this.markOne(a, b.animal, k), 0) / l.length : 1; },
  crossMarks(a, b, type) {
    const m = {}; this.marksOf(a, type); this.marksOf(b, type);
    for (const id in MARKS[type] ?? {}) { const n = [a, b].reduce((s, q) => s + (this.geneRoll() < (q.m[id] ?? 0) / 2), 0); if (n) m[id] = n; }
    for (const id in m) if (shows({ m }, type, id)) for (const q of [a, b]) if (!shows(q, type, id) && !q.told?.includes(id)) (q.told ??= []).push(id);
    return m;
  },
  /** Köyde ilk kez görülen nişan haber olur. */
  noteMarks(a, type, x, y) {
    for (const id of this.shown(a, type)) {
      const key = `${type}.${id}`; if ((this.markSeen ??= []).includes(key)) continue; this.markSeen.push(key); const d = MARKS[type][id];
      this.mood(2); this.say(`Köyde ilk kez görüldü: ${d.name} nişanlı ${KIND[type]}. ${d.text[0].toLocaleUpperCase('tr') + d.text.slice(1)}. ${d.lead ? 'Baskın, tek yandan geçer.' : 'Çekinik, yavruya iki yandan da geçmeli.'}`, 'good', x, y);
    }
  },
  // ---------- eşleştirme ----------
  /** Seçilen iki hayvan her gece ek yemle eşleşir. İkinci kez seçilen ayrılır, üçüncü seçilen ilkinin yerine geçer. */
  setMate(b, a) {
    const type = this.kindOf(b); if (!b.built || !this.beastsOf(b).includes(a)) return no('Hayvan burada değil'); if (type === 'horse' && this.isFoal(a)) return no('Tay henüz büyümedi');
    const l = (b.mate ?? []).filter((id) => this.beastsOf(b).some((o) => o.id === id)); b.mate = l.includes(a.id) ? l.filter((id) => id !== a.id) : [...l.slice(-1), a.id]; return { ok: true };
  },
  matesOf(b) { return (b.mate ?? []).map((id) => this.beastsOf(b).find((a) => a.id === id)).filter(Boolean); },
  /** Bu çiftten ne beklenir: her genin en düşük, ortalama ve en yüksek değeri, bilinen nişanların olasılığı. */
  kidOdds(a, b, type) {
    const g = {}, marks = [], know = (q, id) => shows(q, type, id) || this.carried(q, type).includes(id);
    for (const k in this.genesFor(type)) { const p = a.g[k], q = b.g[k]; g[k] = { lo: Math.min(...p) + Math.min(...q), hi: Math.max(...p) + Math.max(...q), mean: (sumOf(a.g, k) + sumOf(b.g, k)) / 2 }; }
    this.marksOf(a, type); this.marksOf(b, type);
    for (const [id, d] of Object.entries(MARKS[type] ?? {})) { const [p, q] = [a, b].map((o) => (know(o, id) ? (o.m[id] ?? 0) / 2 : 0)), odds = d.lead ? 1 - (1 - p) * (1 - q) : p * q; if (odds) marks.push({ id, odds }); }
    return { g, marks, kin: this.bloodKin(a, b), mix: !!(a.br && b.br && a.br !== b.br), pure: !!(a.br && a.br === b.br) };
  },
  /** Gece eşleşmesinin yavrusu; ek yem yoksa ya da ağıl açsa olmaz. */
  planned(b) {
    if (!b.mate) return 0; const pair = this.matesOf(b);
    if (pair.length < b.mate.length) { b.mate = pair.length ? pair.map((a) => a.id) : undefined; this.say('Eşleştirdiğin hayvanlardan biri artık yok, Soy sayfasından yeni eş seç.', 'info', b.x + 1, b.y + 1); }
    const cost = PAIR.feed[b.animal]; if (pair.length < 2 || (b.fed ?? 1) < 0.5 || this.res.food < cost) return 0;
    this.res.food -= cost; this.deed('herd', 1, this.villagers.find((v) => v.trade === 'herder')); return this.calve(b, pair);
  },
  // ---------- ırklar ----------
  breedOf(a) { return a?.br ? (this.breeds ?? []).find((q) => q.id === a.br) : undefined; },
  /** Sürünün öne çıkan özelliği ve ortalaması. */
  strongest(b) { const l = this.beastsOf(b), keys = Object.keys(this.genesFor(this.kindOf(b))); return keys.map((k) => [k, l.reduce((s, a) => s + sumOf(a.g, k), 0) / Math.max(1, l.length)]).sort((p, q) => q[1] - p[1])[0]; },
  canRegister(b) {
    const type = this.kindOf(b), l = this.beastsOf(b), S = STUDBOOK; if (this.over || !b.built) return no('Henüz hazır değil');
    if ((this.breeds ?? []).filter((q) => q.type === type).length >= S.max) return no(`Bu türden en çok ${S.max} ırk yazılır`);
    if (l.length < S.least[type]) return no(`En az ${S.least[type]} hayvan gerek`);
    if (l.filter((a) => a.br).length > l.length / 2) return no('Sürünün çoğu zaten bir ırktan');
    const kin = l.reduce((s, a) => s + (a.n ?? 0), 0) / l.length; if (kin < S.kin) return no(`Ortalama kuşak ${S.kin} olmalı, şimdi ${(Math.floor(kin * 10) / 10).toLocaleString('tr')}`);
    const [k, n] = this.strongest(b); if (n < S.mean) return no(`Bir özelliğin ortalaması +${S.mean} olmalı, en iyisi ${low(this.genesFor(type)[k].name)} ${(Math.floor(n * 10) / 10).toLocaleString('tr')}`);
    return { ok: true, gene: k };
  },
  breedName(b, k) { const type = this.kindOf(b), l = STUDBOOK.words[k], used = (this.breeds ?? []).map((q) => q.name); return l.map((w) => `${w} ${STUDBOOK.of[type]}`).find((n) => !used.includes(n)) ?? `${this.day}. gün ${STUDBOOK.of[type]}`; },
  /** Irkı deftere yazar. En iyi hayvanın genleri örnek olarak saklanır, sürü telef olsa da ırk pazardan geri alınabilir. */
  registerBreed(b, name) {
    const c = this.canRegister(b); if (!c.ok) return c; const type = this.kindOf(b), l = this.beastsOf(b), top = l.reduce((p, q) => (sumOf(q.g, c.gene) > sumOf(p.g, c.gene) ? q : p));
    const q = { id: this.nextId++, type, gene: c.gene, name: String(name ?? '').trim().slice(0, 24) || this.breedName(b, c.gene), g: structuredClone(top.g), m: { ...this.marksOf(top, type) }, day: this.day };
    (this.breeds ??= []).push(q); for (const a of l) if (!a.br) { a.br = q.id; delete a.vig; }
    this.mood(STUDBOOK.mood); this.say(`Yeni ırk deftere yazıldı: ${q.name}.`, 'good', b.x + 1, b.y + 1); return { ok: true, breed: q };
  },
  // ---------- taşıma ve satış ----------
  /** Kan değiş tokuşu: hayvanı aynı türün en boş ağılına geçirir. */
  movePlace(b) { return this.buildings.filter((o) => o !== b && o.built && o.type === b.type && (b.type === 'stable' ? this.stableRoom(o) > 0 : o.animal === b.animal && o.herd < this.roomOf(o))).sort((p, q) => this.beastsOf(p).length - this.beastsOf(q).length)[0]; },
  moveBeast(b, a) {
    const to = this.movePlace(b); if (!to) return no(b.type === 'stable' ? 'Yeri olan başka ahır yok' : 'Aynı türde, yeri olan başka ağıl yok'); if (!this.beastsOf(b).includes(a)) return no('Hayvan burada değil');
    if (b.type === 'stable') { this.dismount(a); a.home = to.id; a.in = false; return { ok: true, to }; }
    b.flock = b.flock.filter((o) => o !== a); b.herd = b.flock.length; this.flockOf(to).push(a); to.herd = to.flock.length; return { ok: true, to };
  },
  beastPrice(a, type) {
    const base = (STUD[type] ?? SALE.dog) * SALE.share, p = base * Math.max(0.4, 1 + SALE.gene * Object.keys(a.g ?? {}).reduce((s, k) => s + sumOf(a.g, k), 0) + SALE.mark * this.shown(a, type).length) * (a.br ? SALE.breed : 1);
    return Math.max(1, Math.round(a.paid ? Math.min(p, a.paid * SALE.again) : p));
  },
  canSellBeast(a, type) {
    if (this.over) return no('Oyun bitti'); if (!this.has('market')) return no('Satmak için Pazar gerek'); if (this.beastDay === this.day) return no('Bugün bir hayvan satıldı, alıcı yarın yine gelir');
    if (type === 'horse' && this.isFoal(a)) return no('Tay henüz büyümedi'); return { ok: true, price: this.beastPrice(a, type) };
  },
  sellBeast(a, type, b) {
    const c = this.canSellBeast(a, type); if (!c.ok) return c;
    if (type === 'dog') { if (!this.dogs.includes(a)) return no('Köpek köyde değil'); this.dogs = this.dogs.filter((o) => o !== a); }
    else if (!b || !this.beastsOf(b).includes(a)) return no('Hayvan burada değil');
    else if (type === 'horse') { this.unassign(a); this.horses = this.horses.filter((h) => h !== a); } else { b.flock = b.flock.filter((o) => o !== a); b.herd = b.flock.length; }
    this.beastDay = this.day; this.gain('gold', c.price); return c;
  },
  // ---------- köpekler ----------
  dogGenes(o) { if (!o.g) { let i = 260; o.g = this.freshGenes(DOG_GENES, () => dice(this.seed, o.id, i++)); } return o.g; },
  dogFx(o, k) { return (1 + DOG_GENES[k].step * sumOf(this.dogGenes(o), k)) * this.markOne(o, 'dog', k); },
  // ---------- panayır ----------
  entrants(type) { return type === 'dog' ? this.dogs.map((a) => ({ a })) : this.buildings.filter((b) => b.built && (type === 'horse' ? b.type === 'stable' : b.type === 'pen' && b.animal === type)).flatMap((b) => this.beastsOf(b).filter((a) => type !== 'horse' || !this.isFoal(a)).map((a) => ({ a, b }))); },
  showScore(a, type, gene) { const g = type === 'dog' ? this.dogGenes(a) : type === 'horse' ? this.horseGenes(a) : a.g; return Object.keys(g).reduce((s, k) => s + sumOf(g, k) * (k === gene ? 2 : 0.3), 0) + this.shown(a, type).length + (a.br ? 1 : 0); },
  bestFor(type, gene) { return this.entrants(type).map((q) => ({ ...q, score: this.showScore(q.a, type, gene) })).sort((p, q) => q.score - p.score)[0]; },
  enterShow(id) { const s = this.show; if (!s) return no('Panayır duyurulmadı'); if (!this.entrants(s.type).some((q) => q.a.id === id)) return no('Bu hayvan katılamaz'); s.entry = s.entry === id ? 0 : id; return { ok: true }; },
  showDawn() {
    const s = this.show;
    if (s && this.day >= s.day) {
      this.show = null; this.showLast = this.day; const q = s.entry && this.entrants(s.type).find((o) => o.a.id === s.entry); if (!q) { if (s.entry) this.say('Panayıra yazdığın hayvan artık yok, yarışma kaçtı.', 'info'); return; }
      const mine = this.showScore(q.a, s.type, s.gene), level = Math.min(SHOW.top, SHOW.base + SHOW.rise * this.day), list = SHOW.rivals.map((name) => [name, level + (this.geneRoll() - 0.5) * SHOW.spread]).sort((a, b) => b[1] - a[1]), rank = list.filter((r) => r[1] > mine).length, gold = SHOW.gold[rank];
      (this.trophies ??= []).push({ day: this.day, type: s.type, gene: s.gene, rank: rank + 1 }); if (this.trophies.length > 12) this.trophies.shift();
      if (gold) { this.gain('gold', gold); this.mood(SHOW.mood[rank]); this.say(`Hayvan panayırı: ${KIND[s.type]} yarışında ${rank + 1}. oldunuz, ${gold} altın geldi.${rank ? ` Birinci: ${list[0][0]}.` : ''}`, 'good', q.b?.x ?? q.a.x, q.b?.y ?? q.a.y); if (!rank) q.a.won = (q.a.won ?? 0) + 1; }
      else this.say(`Hayvan panayırı: ${KIND[s.type]} yarışında sonuncu oldunuz. Birinci: ${list[0][0]}.`, 'info'); return;
    }
    if (s || !this.has('market') || this.day < SHOW.from - SHOW.ahead || this.day - (this.showLast ?? -SHOW.every) < SHOW.every - SHOW.ahead) return;
    const kinds = ['hen', 'sheep', 'cow', 'horse', 'dog'].filter((k) => this.entrants(k).length); if (!kinds.length) return;
    const type = kinds[Math.floor(this.geneRoll() * kinds.length)], keys = Object.keys(this.genesFor(type)), gene = keys[Math.floor(this.geneRoll() * keys.length)];
    this.show = { day: this.day + SHOW.ahead, type, gene, entry: 0 }; const at = this.bestFor(type, gene);
    this.say(`${SHOW.ahead} gün sonra hayvan panayırı var: ${KIND[type]}, ${low(this.genesFor(type)[gene].name)} yarışı. Soy sayfasından hayvan yaz.`, 'info', at?.b?.x ?? at?.a.x, at?.b?.y ?? at?.a.y);
  },
  /** Sabah: nişanların getirdiği altın ve ot, panayır. Küsurat ertesi güne kalır. */
  bloodDawn() {
    const got = { gold: 0, herb: 0 };
    for (const b of this.pens) if (!this.buildingCorrupted(b)) for (const a of this.flockOf(b)) for (const k in got) got[k] += this.markSum(a, b.animal, k) * (b.fed ?? 1);
    for (const o of this.dogs) if (!o.hungry) got.gold += this.markSum(o, 'dog', 'gold');
    const left = (this.markBits ??= {}); for (const k in got) { const n = (left[k] ?? 0) + got[k], whole = Math.floor(n + 1e-9); left[k] = n - whole; if (whole) this.gain(k, whole); }
    this.showDawn();
  },
};
