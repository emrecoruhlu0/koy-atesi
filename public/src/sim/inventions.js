// Mucitler ve icatlar: her oyunda başka parçalar geçinir, her mucit yaşadığından esinlenir. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, WATER, INVENT, ACTS, POWERS, FORMS, QUIRKS, PROBLEMS, HEALTH, NIGHT, CRAFT } from './data.js';
import { gene } from './genes.js';
import { genitive } from './ideas.js';
import { rectDist } from './path.js';

const no = (reason) => ({ ok: false, reason });
const keys = Object.keys;
/** İki parçanın bu tohumdaki yakınlığı için sabit sayı: 0–1. */
const mix = (seed, s) => { let h = (seed ^ 0x9e3779b9) >>> 0; for (const c of s) { h = Math.imul(h ^ c.charCodeAt(0), 0x01000193); h ^= h >>> 15; } h = Math.imul(h ^ (h >>> 13), 0x5bd1e995); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };
/** İcadın anahtarı "iş+iş.güç.biçim": maliyeti, görünüşü ve adı buradan çıkar. */
export const partsOf = (key) => { const [a, power, form] = key.split('.'); return { acts: a.split('+'), power, form }; };
export const keyOf = (acts, power, form) => `${[...new Set(acts)].join('+')}.${power}.${form}`;
export function deviceCost(key) {
  if (!key) return { ...INVENT.cost };
  const { acts, power, form } = partsOf(key), c = { ...INVENT.cost };
  for (const o of [POWERS[power].cost, FORMS[form].cost, ...(acts.length > 1 ? [INVENT.merged] : [])]) for (const [k, n] of Object.entries(o)) c[k] = (c[k] ?? 0) + n;
  return c;
}
export function inventName(key) {
  const { acts, power, form } = partsOf(key), last = ACTS[acts.at(-1)].poss;
  return `${FORMS[form].name} ${POWERS[power].name} ${acts.length > 1 ? `${ACTS[acts[0]].name}-` : ''}${last}`;
}

export const Inventions = {
  irand() { return this.roll('irng'); },
  freshInvent() { this.irng = (this.seed ^ 0x6a09e667) >>> 0; this.inv = { list: [], work: null, ask: null, known: {}, rest: 0, made: 0, failed: 0, diary: [] }; },
  oneOf(list, weight = () => 1) { let r = this.irand() * list.reduce((s, x) => s + weight(x), 0); for (const x of list) { r -= weight(x); if (r <= 0) return x; } return list.at(-1); },

  // ---------- bu oyunun doğası ----------
  /** İki parça bu oyunda ne kadar geçinir: -1 kavgalı, 0 kayıtsız, 1 uyumlu, 2 sevdalı. */
  bondOf(a, b) { const r = mix(this.seed, [a, b].sort().join('|')); return r < 0.3 ? -1 : r < 0.68 ? 0 : r < 0.9 ? 1 : 2; },
  pairsOf(key) { const { acts, power, form } = partsOf(key); return [[power, form], ...acts.map((a) => [a, power])]; },
  harmony(key) { const p = this.pairsOf(key); return p.reduce((s, [a, b]) => s + this.bondOf(a, b), 0) * 2 / p.length; },
  learnPairs(key) { for (const [a, b] of this.pairsOf(key)) this.inv.known[[a, b].sort().join('|')] = this.bondOf(a, b); },

  // ---------- mucitler ----------
  get inventors() { return this.villagers.filter((v) => v.inventor); },
  /** Ne kadar meraklı? Zekâ, ustalık ve yaptığı işlerin çeşidi. */
  curiosity(v) { return 1 + gene(v, 'wit') + keys(v.skill).reduce((s, k) => s + this.rank(v, k), 0) * 0.4 + (this.acts(v, 'merry') ? 0.5 : 0) - (this.isElder(v) ? 0.3 : 0); },
  callInventor(v) {
    v.inventor = { made: 0, since: this.day };
    this.remember(v, 'Mucit oldu');
    this.chronicle(`${this.tag(v)} mucit oldu.`, 'lore');
    this.say(`${this.tag(v)} elinden parçaları düşürmüyor, artık köyün mucidi. ${this.has('workshop') ? 'Atölyesine yerleşti.' : 'Mucit Atölyesi kurarsan çalışmaya başlar.'}`, 'good', v.x, v.y);
    this.emit({ type: 'idea', x: v.x, y: v.y });
  },
  /** Mucidin yaşadıkları hangi parçalara yöneltir: { ağırlıklar, neden }. */
  bent(v) {
    const w = {}, why = [], add = (text, o) => { why.push(text); for (const [k, n] of Object.entries(o)) w[k] = (w[k] ?? 1) * n; };
    const mem = (v.mem ?? []).map((m) => m.text).join(' ');
    if (/yangın/.test(mem)) add('söndürdüğü yangını unutamıyor', { water: 2.5, fire: 2 });
    if (/kaybetti/.test(mem) || this.mourns(v)) add('kaybettiklerini düşünüyor', { heal: 3, throw: 2, ring: 1.5 });
    if (/keşfine/.test(mem)) add('gittiği keşfi hatırlıyor', { light: 2, haul: 2, mast: 1.6 });
    if ((v.nights ?? 0) > 2) add('nöbette geçen gecelerini düşünüyor', { throw: 2.4, push: 2, ring: 1.8, light: 1.5 });
    if (this.happening('drought') || this.inv.dry) add('kuraklığı aklından çıkaramıyor', { water: 2.6, wind: 1.5 });
    if (this.horseOf(v)) add('atını izleyip duruyor', { beast: 3, wheel: 1.8 });
    if (this.day - v.born < 8) add('çocukluk oyuncaklarını hatırlıyor', { play: 2, drum: 1.6 });
    const t = this.bestSkill(v)?.kind, by = { build: { mend: 2.4, arm: 1.6 }, food: { water: 2.2, sun: 1.5 }, gardener: { water: 2.4, dome: 1.5 }, fisher: { water: 2.4, wheel: 1.4 }, wood: { haul: 2, mast: 1.6, fire: 1.4 }, stone: { dig: 2.6, statue: 1.8 }, mana: { mana: 2.8, light: 1.8 }, lore: { sun: 1.7, mana: 1.5, dome: 1.4 }, craft: { spin: 2.4, spring: 1.8 }, heal: { heal: 3 }, herder: { beast: 3 }, hunter: { throw: 2, spring: 1.8 }, guard: { throw: 2.4, push: 1.8 } }[t];
    if (by) add('mesleğinden esinleniyor', by);
    const like = { timid: { ring: 2.2, push: 1.8 }, bold: { throw: 2, fire: 1.8 }, merry: { play: 2.4, drum: 1.5 }, stingy: { spring: 1.6, dig: 1.6 }, diligent: { spin: 1.6 }, generous: { heal: 1.6, haul: 1.4 } }[v.trait];
    if (like) add('huyu elinden belli oluyor', like);
    return { w, why: why[0] ?? 'aklına eseni yapıyor' };
  },

  // ---------- tasarım ----------
  /** Yeni bir icat tasarlar. ask: oyuncunun verdiği dert, yoksa mucit kendi seçer. */
  design(v, ask) {
    const { w, why } = this.bent(v), k = this.inv.known, taken = new Set(this.inv.list.map((i) => i.key));
    const odd = !!ask && this.irand() < INVENT.odd, pool = ask && !odd ? PROBLEMS[ask].acts : keys(ACTS).filter((a) => !ask || !PROBLEMS[ask].acts.includes(a));
    const fit = (a, b) => { const s = k[[a, b].sort().join('|')]; return s === undefined ? 1 : s < 0 ? 0.2 : 1 + s * 0.6; }; // öğrendiği kavgalı parçalardan kaçar
    for (let t = 0; t < 40; t++) {
      const act = this.oneOf(pool, (a) => (w[a] ?? 1) / (1 + this.inv.list.filter((i) => i.key.includes(a)).length)), can = keys(POWERS).filter((p) => !(POWERS[p].never ?? []).includes(act) && !(p === 'water' && !this.hasFresh()));
      const power = this.oneOf(can, (p) => (w[p] ?? 1) * fit(p, act)), form = this.oneOf(keys(FORMS), (f) => (w[f] ?? 1) * fit(f, power)), key = keyOf([act], power, form);
      if (!taken.has(key) && !this.inv.failedKey?.includes(key)) return { key, why, odd };
    }
    return null;
  },
  hasFresh() { return this.terrain.includes(WATER); },
  get workshop() { return this.buildings.find((b) => b.type === 'workshop' && b.built); },
  /** Atölyede sıradaki işi başlatır. */
  beginWork(kind, o = {}) {
    const v = this.inventors[0]; if (!v) return no('Köyde mucit yok');
    let work;
    if (kind === 'new') { const d = this.design(v, o.ask); if (!d) return no('Mucidin aklına yeni bir şey gelmiyor'); work = { kind, ...d, ask: o.ask ?? null, need: INVENT.work, cost: { ...INVENT.proto } }; }
    if (kind === 'improve') work = { kind, id: o.id, need: INVENT.improve, cost: { ...INVENT.proto } };
    if (kind === 'merge') work = { kind, id: o.id, other: o.other, need: INVENT.merge, cost: { ...INVENT.protoMerge } };
    this.inv.work = { ...work, t: 0, paid: false, by: v.id };
    return { ok: true, work: this.inv.work };
  },
  /** Oyuncu mucide bir dert anlatır. */
  canAsk() {
    if (this.over) return no('Oyun bitti'); if (!this.inventors.length) return no('Köyde mucit yok'); if (!this.workshop) return no('Önce Mucit Atölyesi kur');
    if (this.inv.work?.paid) return no('Mucit elindeki işi bitirsin');
    if (this.inv.rest === this.day) return no('Mucit bugünkü denemesini yaptı, yarın yine çalışır');
    return { ok: true };
  },
  askInventor(problem) { const c = this.canAsk(); if (!c.ok) return c; const r = this.beginWork('new', { ask: problem }); if (r.ok) this.say(`${this.tag(this.inventors[0])} derdini dinledi: "${PROBLEMS[problem].text}" Atölyesine kapandı.`, 'info', ...this.placeOf('workshop')); return r; },
  canImprove(i) { const c = this.canAsk(); return !c.ok ? c : i.lv >= INVENT.max && !this.badQuirk(i) ? no('Daha iyisi yapılamaz') : c; },
  refine(i) { const c = this.canImprove(i); return c.ok ? this.beginWork('improve', { id: i.id }) : c; },
  canMerge(a, b) {
    const c = this.canAsk(); if (!c.ok) return c;
    if (a === b || partsOf(a.key).acts.length > 1 || partsOf(b.key).acts.length > 1) return no('Yalnız iki sade icat birleşir');
    if (partsOf(a.key).acts[0] === partsOf(b.key).acts[0]) return no('İkisi de aynı işi yapıyor');
    return this.inv.list.length >= INVENT.most ? no('Atölyede yer kalmadı, birini hurdaya ayır') : c;
  },
  merge(a, b) { const c = this.canMerge(a, b); return c.ok ? this.beginWork('merge', { id: a.id, other: b.id }) : c; },
  scrap(i) { this.inv.list = this.inv.list.filter((o) => o !== i); if (this.inv.work && [this.inv.work.id, this.inv.work.other].includes(i.id)) this.inv.work = null; for (const b of this.buildings.filter((q) => q.type === 'device' && q.mat === i.key)) this.demolish(b.x, b.y); this.plans = this.plans.filter((p) => p.mat !== i.key); this.markPlans(); },
  /** Mucit işe yatkın mı: iş arayan köylüye atölyeyi verir. */
  tinker(v) {
    const b = v.inventor && this.workshop, w = this.inv.work;
    if (!b || !w || this.buildingCorrupted(b) || !this.canReach(v, b) || (this.unreachable.get('b' + b.id) ?? -1) > this.now || this.villagers.some((o) => o !== v && o.job?.kind === 'invent') || (this.phase === 'night' && !this.nightSpot({ kind: 'invent', id: b.id }))) return false;
    if (!w.paid) { if (keys(w.cost).some((k) => this.res[k] < w.cost[k])) return false; for (const k of keys(w.cost)) this.res[k] -= w.cost[k]; w.paid = true; }
    v.job = { kind: 'invent', id: b.id, t: 0 }; v.trade = 'craft'; v.path = null; v.goal = null; return true;
  },
  updateInvent(v, b, work) {
    const w = this.inv.work; if (!w) return this.dropJob(v);
    const beat = Math.floor(w.t / 1.2); w.t += work * (1 + 0.08 * gene(v, 'wit')) * (this.walks('sage') ? 1.2 : 1);
    if (Math.floor(w.t / 1.2) !== beat) this.emit({ type: 'craft', x: b.x + 1, y: b.y + 1, shop: 'mason' });
    if (w.t < w.need) return;
    this.inv.work = null; this.dropJob(v); this.trial(w, v, b);
  },

  // ---------- deneme ----------
  pickQuirk(good) { return this.oneOf(keys(QUIRKS).filter((q) => !!QUIRKS[q].good === good)); },
  badQuirk(i) { return i.quirks.find((q) => !QUIRKS[q].good); },
  note(text) { this.inv.diary.push({ day: this.day, text }); if (this.inv.diary.length > 24) this.inv.diary.shift(); },
  skillOf(v) { return Math.min(0.2, 0.03 * v.inventor.made) + 0.03 * gene(v, 'wit') + Math.min(0.12, keys(this.inv.known).length * 0.008); },
  /** İşin sonunda herkesin önünde denenir. */
  trial(w, v, b) {
    const x = b.x + 1, y = b.y + b.h + 0.5; this.inv.rest = this.day;
    if (w.kind === 'improve') return this.tryImprove(w, v, b);
    let key = w.key, parents = null;
    if (w.kind === 'merge') {
      const p = this.inv.list.find((i) => i.id === w.id), q = this.inv.list.find((i) => i.id === w.other); if (!p || !q) return;
      const A = partsOf(p.key), B = partsOf(q.key), acts = [A.acts[0], B.acts[0]], ways = [[A.power, B.form], [B.power, A.form], [A.power, A.form], [B.power, B.form]].filter(([pw]) => !acts.some((a) => (POWERS[pw].never ?? []).includes(a)));
      const [pw, fm] = this.oneOf(ways.length ? ways : [[A.power, B.form]]); key = keyOf(acts, pw, fm); parents = [p.name, q.name];
    }
    const h = this.harmony(key), chance = Math.max(0.12, Math.min(0.95, INVENT.base + INVENT.harmony * h + this.skillOf(v))), r = this.irand();
    this.learnPairs(key);
    if (r < chance) return this.born(v, b, key, { ...w, parents }, r < chance * INVENT.bright ? 'bright' : 'works');
    const kind = this.irand();
    if (kind < 0.36) return this.blast(v, b, key);
    if (kind < 0.7 || w.kind === 'merge') return this.born(v, b, key, { ...w, parents }, 'flawed');
    // beklenmedik: aynı düzenek bambaşka bir işe yarar
    const { power, form } = partsOf(key), act = this.oneOf(keys(ACTS).filter((a) => !key.includes(a) && !(POWERS[power].never ?? []).includes(a) && !this.inv.list.some((i) => i.key === keyOf([a], power, form))));
    return this.born(v, b, keyOf([act], power, form), { ...w, meant: partsOf(key).acts[0] }, 'odd', x, y);
  },
  born(v, b, key, w, how) {
    if (this.inv.list.length >= INVENT.most) { const worst = [...this.inv.list].sort((p, q) => p.grade - q.grade).find((i) => !this.copiesOf(i)); if (worst) this.scrap(worst); }
    const twin = this.inv.list.find((i) => i.key === key); if (twin) { twin.grade += 0.1; return twin; }
    const grade = Math.max(0.6, 1 + 0.11 * this.harmony(key) + (this.irand() - 0.5) * 0.24 + (how === 'bright' ? 0.3 : 0) - (how === 'flawed' ? 0.12 : 0) + (w.parents ? -0.1 : 0));
    const quirks = []; if (how === 'flawed') quirks.push(this.pickQuirk(false)); else if (how === 'odd' || how === 'bright') quirks.push(this.pickQuirk(true)); else if (this.irand() < INVENT.quirk) quirks.push(this.pickQuirk(this.irand() < 0.55));
    const i = { id: this.nextId++, key, name: inventName(key), by: { id: v.id, n: v.name }, day: this.day, lv: 1, grade, quirks, how, parents: w.parents ?? null, ask: w.ask ?? null, kills: 0, wise: 0 };
    this.inv.list.push(i); this.inv.made++; v.inventor.made++; this.train(v, 'craft', 12); this.remember(v, `${i.name} icadını yaptı`);
    const x = b.x + 1, y = b.y + 1, who = this.tag(v), own = `${who}${genitive(v.name)}`, does = ACTS[partsOf(key).acts[0]].does;
    const text = how === 'odd' ? `Deneme beklenmedik bitti: ${who} ${ACTS[w.meant].obj} yapacaktı, ama makine ${does}. Adı ${i.name} oldu.`
      : how === 'flawed' ? `${own} ${i.name} icadı çalıştı ama kusurlu: ${QUIRKS[quirks[0]].text}` : how === 'bright' ? `Deneme alkışla bitti! ${own} ${i.name} icadı umulandan da iyi: ${does}.` : `${own} yeni icadı çalıştı: ${i.name}, ${does}.`;
    this.say(`${text}${w.odd && how !== 'odd' ? ' Senin derdini değil, kendi aklına geleni yapmış.' : ''} Bilgi sekmesinden kurabilirsin.`, how === 'flawed' ? 'warning' : 'good', x, y);
    this.chronicle(`${own} icadı: ${i.name}.`, 'lore'); this.note(`${i.name}: ${how === 'odd' ? 'bambaşka bir şey çıktı' : how === 'flawed' ? 'kusurlu' : how === 'bright' ? 'umulandan iyi' : 'çalıştı'}.`);
    this.mood(how === 'flawed' ? 1 : 3); this.emit({ type: 'treasure', x, y }); return i;
  },
  /** Deneme patladı: kimse ölmez, atölye yıpranır, ama iki parçanın geçinmediği öğrenilir. */
  blast(v, b, key) {
    const { power, form } = partsOf(key); this.inv.failed++; (this.inv.failedKey ??= []).push(key); if (this.inv.failedKey.length > 20) this.inv.failedKey.shift();
    b.hp = Math.max(b.maxHp * 0.3, b.hp - b.maxHp * 0.35); v.hp = Math.max(8, v.hp - 14); this.mood(-1);
    const bad = this.pairsOf(key).filter(([p, q]) => this.bondOf(p, q) < 0).map(([p, q]) => `${this.partName(p)} ile ${this.partName(q)}`);
    this.say(`Deneme patladı! ${this.tag(v)} is içinde kaldı.${bad.length ? ` Bir şey öğrenildi: ${bad.join(', ')} geçinmiyor.` : ' Neyi yanlış yaptığını bilmiyor.'}`, 'warning', b.x + 1, b.y + 1);
    this.note(`${FORMS[form].name} ${POWERS[power].name} denemesi patladı.`); this.remember(v, 'Atölyede bir deneme patlattı'); this.emit({ type: 'blast', x: b.x + 1, y: b.y + 1, radius: 3 }); return null;
  },
  partName(k) { return (POWERS[k]?.name ?? FORMS[k]?.noun ?? ACTS[k]?.name ?? k).toLocaleLowerCase('tr'); },
  tryImprove(w, v, b) {
    const i = this.inv.list.find((o) => o.id === w.id); if (!i) return null;
    const x = b.x + 1, y = b.y + 1, bad = this.badQuirk(i);
    if (this.irand() > 0.78 + this.skillOf(v)) { const q = this.pickQuirk(false); if (!i.quirks.includes(q)) i.quirks.push(q); this.say(`${i.name} üstünde çalışırken yeni bir huy çıktı: ${QUIRKS[q].text}`, 'warning', x, y); return i; }
    if (bad) { i.quirks = i.quirks.filter((q) => q !== bad); this.say(`${this.tag(v)} ${i.name} icadının kusurunu giderdi.`, 'good', x, y); } else { i.lv++; this.say(`${i.name} geliştirildi, artık daha güçlü ve bir tane daha kurulabilir.`, 'good', x, y); }
    i.grade += 0.06; v.inventor.made++; this.emit({ type: 'upgrade', x, y }); this.note(`${i.name} geliştirildi.`); return i;
  },

  // ---------- sabah ----------
  dawnInvent() {
    this.inv.dry = this.happening('drought') || (this.inv.dry && this.irand() < 0.8);
    const most = 1 + Math.floor(this.villagers.length / INVENT.per), have = this.inventors.length;
    if (this.day >= INVENT.from && have < most && (this.irand() < INVENT.chance || (!have && this.workshop))) {
      const pool = this.adults.filter((v) => !v.guard && !v.inventor && !v.mage); if (pool.length) this.callInventor(this.oneOf(pool, (v) => Math.max(0.1, this.curiosity(v)) ** 2));
    }
    if (this.workshop && this.inventors.length && !this.inv.work && this.day - this.inv.rest >= INVENT.rest) {
      const weak = this.inv.list.find((i) => this.badQuirk(i)); // kendi başına da çalışır
      if (weak && this.irand() < 0.4) this.beginWork('improve', { id: weak.id }); else if (this.inv.list.length < INVENT.most) this.beginWork('new');
    }
    let joy = 0;
    for (const b of this.devices()) {
      const i = this.inventOf(b), { acts, power } = partsOf(b.mat); if (!i) continue;
      this.feedDevice(b, power);
      if (acts.includes('play') && b.run > 0) joy += b.run; if (i.quirks.includes('hum')) joy += 0.5; if (i.quirks.includes('noisy')) joy -= 0.7;
      if (i.quirks.includes('growing')) b.grown = Math.min(8, (b.grown ?? 0) + 1);
    }
    if (joy) this.mood(Math.max(-3, Math.min(INVENT.joy, Math.round(joy * 2))));
  },
  // ---------- kurulu icatlar ----------
  devices() { return this.buildings.filter((b) => b.type === 'device' && b.built); },
  inventOf(b) { return this.inv.list.find((i) => i.key === b.mat); },
  copiesOf(i) { return this.buildings.filter((b) => b.type === 'device' && b.mat === i.key).length + this.plans.filter((p) => p.type === 'device' && p.mat === i.key).length; },
  copyMax(i) { return INVENT.copies + i.lv - 1; },
  deviceIssue(key, planned) { const i = this.inv.list.find((o) => o.key === key); return !i ? 'Önce bir icat yapılmalı' : this.copiesOf(i) - (planned ? 1 : 0) >= this.copyMax(i) ? `Bu icattan en çok ${this.copyMax(i)} tane kurulur, geliştirirsen artar` : null; },
  reachOfDevice(key) { return FORMS[partsOf(key).form].reach; },
  /** Hayvan, mana ve ateş her sabah ve akşam yakıt ister. */
  feedDevice(b, power = partsOf(b.mat).power) {
    const e = POWERS[power].eats; if (!e) return;
    b.fed = (this.res[e[0]] ?? 0) >= e[1]; if (b.fed) this.res[e[0]] -= e[1];
    if (power === 'fire' && b.fed && this.irand() < 0.05) { const n = this.buildings.find((o) => o !== b && rectDist(b.x, b.y, o) <= 3 && this.burns(o)); if (n) this.ignite(n); }
  },
  duskDevices() { for (const b of this.devices()) this.feedDevice(b); },
  /** Şu anki gücü: 0 çalışmıyor, 1 olağan. */
  runOf(b) {
    const i = this.inventOf(b); if (!i || this.buildingCorrupted(b)) return 0;
    const { acts, power } = partsOf(b.mat), night = this.phase === 'night', s = this.season.id;
    let k = i.grade * (1 + INVENT.lv * (i.lv - 1)) * FORMS[partsOf(b.mat).form].k * (acts.length > 1 ? INVENT.both : 1);
    if (POWERS[power].eats && b.fed === false) return 0;
    if (power === 'water') k *= this.nearWater({ w: 2, h: 2 }, b.x, b.y) ? 1.1 : 0.4;
    if (power === 'wind') k *= 0.6 + 0.9 * mix(this.seed, `yel${this.day}`) + (this.hill[b.y * N + b.x] === 1 ? 0.3 : 0);
    if (power === 'sun') k *= (night ? 0.7 : 1.4) * ({ summer: 1.25, winter: 0.7 }[s] ?? 1);
    if (power === 'beast') k *= night ? 0.9 : 1.2; if (power === 'mana') k *= 1.35; if (power === 'fire') k *= s === 'winter' ? 1.4 : 1.15; if (power === 'spring') k *= 0.9;
    for (const q of i.quirks) k *= QUIRKS[q].fx?.(this, b, i) ?? 1;
    k *= (this.deviceGridBoost?.(b) ?? 1) * (this.deviceOverclockFx?.(b) ?? 1);
    return Math.max(0, k);
  },
  nearFolk(b, r, fn) { for (const v of this.villagers) if (Math.hypot(v.x - b.x - 1, v.y - b.y - 1) <= r) fn(v); },
  updateDevice(b, dt) {
    b.beat = (b.beat ?? 0) + dt; const i = this.inventOf(b);
    if (b.beat >= 1) { b.beat -= 1; b.run = this.runOf(b); this.deviceTick(b, i); }
    if (!i || !(b.run > 0)) return;
    const { acts, power } = partsOf(b.mat), R = this.reachOfDevice(b.mat), cx = b.x + 1, cy = b.y + 1;
    b.cool -= dt; if (b.cool > 0 || !(acts.includes('throw') || acts.includes('push'))) return;
    const near = this.enemies.filter((e) => e.hp > 0 && Math.hypot(e.x - cx, e.y - cy) <= R && this.visible(e));
    if (!near.length) { b.cool = 0.25; return; }
    const dulled = i.wise >= i.lv ? INVENT.dulled : 1; // Karanlığın Efendisi'nin tanıdığı makine
    if (acts.includes('throw')) {
      const f = this.getField(), at = (e) => f[Math.floor(e.y) * N + Math.floor(e.x)], t = near.reduce((a, e) => (at(e) < at(a) ? e : a)), k0 = b.kills ?? 0;
      for (const e of near) if (Math.hypot(e.x - t.x, e.y - t.y) <= 1.2) { this.strike(b, e, INVENT.hit * b.run * dulled); if (i.quirks.includes('sticky')) e.slow = Math.max(e.slow ?? 0, 1.2); }
      i.kills += (b.kills ?? 0) - k0; this.emit({ type: 'gizmo', power, x: cx, y: cy - 1.2, tx: t.x, ty: t.y });
    }
    if (acts.includes('push')) {
      const list = near.filter((e) => e.type !== 'warden').slice(0, 3); for (const e of list) { this.strike(b, e, 5 * b.run * dulled); e.slow = Math.max(e.slow ?? 0, 1.4); if (this.irand() < 0.6 * b.run * dulled) this.washBack(e); }
      this.emit({ type: 'gust', power, x: cx, y: cy, radius: R });
    }
    b.cool = acts.includes('throw') ? INVENT.cool : INVENT.cool * 2.4;
  },
  /** Saniyede bir: savaş dışındaki işler. */
  deviceTick(b, i) {
    if (!i || !(b.run > 0)) return;
    const { acts } = partsOf(b.mat), R = this.reachOfDevice(b.mat), k = b.run, cx = b.x + 1, cy = b.y + 1, near = (o) => rectDist(b.x, b.y, o) <= R;
    for (const a of [...acts, ...i.quirks]) {
      if (a === 'heal') this.nearFolk(b, R, (v) => { v.hp = Math.min(this.maxHp(v), v.hp + 0.9 * k); if (v.sick) { v.cure = (v.cure ?? 0) + 0.25 * k; if (v.cure >= HEALTH.cure) this.recover(v); } });
      if (a === 'haul') this.nearFolk(b, R + 2, (v) => { v.lift = this.now + 1.5; v.liftK = 1 + 0.22 * Math.min(1.5, k); });
      if (a === 'mend') for (const o of this.buildings) if (o !== b && o.built && o.hp < o.maxHp && near(o)) o.hp = Math.min(o.maxHp, o.hp + 1.3 * k);
      if (a === 'ring') for (const o of this.buildings) if (o.built && this.isTower(o.type) && near(o)) { o.rung = this.now + 1.5; o.rungK = 1 + 0.18 * Math.min(1.6, k); }
      if (a === 'water') for (const o of this.buildings) if (near(o)) { if (o.fire > 0) o.fire -= 2 * k; if (o.type === 'farm' || o.type === 'garden') { o.wet = this.now + 1.5; o.wetK = 0.24 * Math.min(1.6, k); } }
      if (a === 'spin') for (const o of this.buildings) if (CRAFT[o.type] && near(o)) { o.spun = this.now + 1.5; o.spunK = 0.3 * Math.min(1.6, k); }
      if (a === 'dig' && this.phase !== 'night') { b.dug = (b.dug ?? 0) + k; if (b.dug >= INVENT.dig) { b.dug -= INVENT.dig; const r = this.irand(), what = r < 0.05 ? 'gold' : r < 0.3 ? 'clay' : 'stone'; this.gain(what, what === 'gold' ? 2 : 1); this.emit({ type: 'pick', x: cx, y: cy }); } }
      if (a === 'light' && (b.sweep = (b.sweep ?? 0) + k) >= INVENT.sweep) {
        b.sweep = 0; let best = -1, bd = R; this.eachTile(cx, cy, R, (t, x, y) => { const d = Math.hypot(x - cx, y - cy); if (this.corrupt[t] && d < bd) { bd = d; best = t; } });
        if (best >= 0) { this.corrupt[best] = 0; this.emit({ type: 'cleanse', x: (best % N) + 0.5, y: ((best / N) | 0) + 0.5 }); }
      }
    }
  },
  /** Işık veren icatlar toprağı ve gece işini aydınlatır. refreshLight çağırır. */
  lightDevices() {
    for (const b of this.devices()) { const i = this.inventOf(b); if (i && (b.mat.split('.')[0].includes('light') || i.quirks.includes('glowing'))) this.eachTile(b.x + 0.5, b.y + 0.5, b.mat.split('.')[0].includes('light') ? this.reachOfDevice(b.mat) - 1 : 3.5, (t) => { this.lit[t] = 1; }); }
  },
  glowDevices() { for (const b of this.devices()) { const i = this.inventOf(b), lamp = b.mat.split('.')[0].includes('light'); if (i) this.eachTile(b.x + 0.5, b.y + 0.5, lamp ? this.reachOfDevice(b.mat) : i.quirks.includes('glowing') ? 4 : NIGHT.door, (t) => { this.glow[t] = 1; }); } },
};
