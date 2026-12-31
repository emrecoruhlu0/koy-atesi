// Ambarcı: depoların içi, düzeni, taşınması, sayımı, faresi. Yöntemler World sınıfına eklenir (world.js sonu).
// Köyün malı yine tek hesaptır (world.res); b.shelf o malın hangi depoda durduğunu söyler. tally ikisini saniyede bir eşitler: artan ateşin başına yığılır, harcanan her depodan payınca düşer.
// b.tidy: düzen 0–1. b.sort: oyuncunun verdiği görev, yoksa b.auto (ambarcının kararı). b.rats: fare, b.cat: depo kedisi. v.carry.shift: depodan depoya giden yükün varacağı depo.
// this.store = { count: son sayım, trend: { mal: günlük değişim }, told: { mal: gün }, moved: taşınan mal }.
import { BUILDINGS, CRAFT, CROP, FOODS, STORE, SUPPLY, WITS } from './data.js';
import { rectDist } from './path.js';

const sum = (o) => Object.values(o ?? {}).reduce((s, n) => s + n, 0);
const FREE = new Set(SUPPLY.free), FOOD = new Set([...Object.keys(FOODS), 'honey', 'herb']), BUILD = new Set(['wood', 'stone', 'clay', 'plank', 'block']);
/** Malın türü: food, build ya da ware. */
export const sortOfGood = (k) => (FOOD.has(k) ? 'food' : BUILD.has(k) ? 'build' : 'ware');
export const freshStore = () => ({ count: null, trend: {}, told: {}, moved: 0 });
/** Bu türün malının çıktığı ya da işlendiği yer mi? */
const serves = (b, sort) => (sort === 'food' ? !!CROP[b.type] || FOOD.has(CRAFT[b.type]?.make[0]) : sort === 'ware' ? !!CRAFT[b.type] && sortOfGood(CRAFT[b.type].make[0]) === 'ware' : ['sawmill', 'mason', 'claypit', 'quarry'].includes(b.type));

export const Stores = {
  srand() { return this.roll('strng'); },
  /** Ambarcının baktığı depo: raflı, içinde oturulmayan. */
  isStore(b) { const d = BUILDINGS[b.type]; return !!b.built && STORE.of.includes(b.type) && !!d.depot; },
  sortOf(b) { return this.isStore(b) ? (b.sort === 'any' ? null : b.sort ?? b.auto ?? null) : null; },
  /** Düzenli depo: fazla mal alır, el arabası verir, yemeği korur, fare barındırmaz. */
  neat(b) { return this.isStore(b) && (b.tidy ?? 0) >= STORE.neat; },
  storeCap(b) { return this.neat(b) ? Math.round(this.perk(b, 'cap') * STORE.room) : 0; },
  /** Düzenli depoya bırakılan mal dökülüp saçılmaz: fazlası birikir, tam sayı olunca köye kalır. */
  thriftOf(b, n) { if (!this.neat(b)) return 0; b.spare = (b.spare ?? 0) + n * STORE.thrift; const got = Math.floor(b.spare); b.spare -= got; return got; },
  /** Bu depodan şantiyeye mal götürenin el arabası: yürüyüş çarpanı. Yükü büyütmek köyü yavaşlatır: tek kişi çok yeri üstlenir, ötekiler bekler. */
  cartFx(b) { return !this.neat(b) ? 1 : this.sortOf(b) === 'build' ? STORE.cartBuild : STORE.cartSite; },
  /** Düzenli maden ve zanaat deposunun yanındaki atölye hızlanır. */
  storeCraftFx(b) { return this.buildings.some((o) => this.sortOf(o) === 'ware' && this.neat(o) && rectDist(b.x + (b.w >> 1), b.y + (b.h >> 1), o) <= STORE.near) ? STORE.craft : 0; },
  /** Bu yemeğin bozulma payı: düzenli depoda duran kısmı daha geç bozulur. */
  storeSpoilFx(k) {
    let all = 0, kept = 0; for (const b of this.racks) { const n = b.shelf?.[k] ?? 0; all += n; if (n && this.neat(b)) kept += n * (this.sortOf(b) === 'food' ? STORE.cool : STORE.fresh); }
    return all > 0 ? 1 - kept / all : 1;
  },

  // ---------- raflar ----------
  /** Raf tutan yerler: köy ateşi ve gerçek depolar. Sundurma ve iskele gibi bırakma yerlerinin malı köy ateşine geçer. */
  get racks() { return this.memo ? (this.memo.racks ??= this.listRacks()) : this.listRacks(); },
  listRacks() { return this.buildings.filter((b) => b.type === 'center' || this.isStore(b) || this.isBay(b)); },
  shelve(b, k, n) { if (n > 0 && !FREE.has(k) && (b.type === 'center' || this.isStore(b))) { const s = (b.shelf ??= {}); s[k] = (s[k] ?? 0) + n; this.ruffle(b); } },
  /** Raftan alır; alınabilen miktarı söyler. */
  unshelve(b, k, n) { const got = Math.min(n, b.shelf?.[k] ?? 0); if (got > 0) { b.shelf[k] -= got; if (b.shelf[k] < 0.01) delete b.shelf[k]; this.ruffle(b); } return got; },
  /** Her girip çıkan yük düzeni biraz bozar. */
  ruffle(b) { if (b.tidy > 0) b.tidy = Math.max(0, b.tidy - STORE.wear); },
  /** Rafları köyün hesabıyla eşitler. Şantiyeye ayrılmış ama yola çıkmamış mal da raftadır. */
  tally() {
    const list = this.racks, due = {}; if (!list.length) return;
    for (const k in this.res) if (!FREE.has(k) && this.res[k] > 0) due[k] = this.res[k];
    for (const b of this.buildings) for (const k in b.lack) due[k] = (due[k] ?? 0) + b.lack[k];
    for (const v of this.villagers) if (v.carry?.drop || v.carry?.shift) due[v.carry.res] = (due[v.carry.res] ?? 0) - v.carry.n;
    for (const l of this.lines) for (const k in l.out) due[k] = (due[k] ?? 0) - l.out[k]; // araçla dışarı giden
    for (const b of this.buildings) if (b.shelf && !list.includes(b)) delete b.shelf; // depo olmaktan çıktı
    const have = {}; for (const b of list) for (const k in (b.shelf ??= {})) have[k] = (have[k] ?? 0) + b.shelf[k];
    const heap = this.center && list.includes(this.center) ? this.center : list[0];
    for (const k of new Set([...Object.keys(due), ...Object.keys(have)])) {
      const want = Math.max(0, due[k] ?? 0), n = have[k] ?? 0, d = want - n; if (Math.abs(d) < 0.01) continue;
      if (d > 0) heap.shelf[k] = (heap.shelf[k] ?? 0) + d;
      else for (const b of list) if (b.shelf[k]) { b.shelf[k] *= want / n; if (b.shelf[k] < 0.01) delete b.shelf[k]; }
    }
  },
  /** Şantiyenin malını alacağı depo: yakın ve malı yeten. Raf boşsa null. */
  sourceFor(x, y, k, n, ok = () => true) {
    let best = null, top = Infinity; for (const d of this.racks) { const have = d.shelf?.[k] ?? 0; if (have < 0.5 || !ok(d)) continue; const s = rectDist(x, y, d) + STORE.short * (1 - Math.min(1, have / n)); if (s < top) { top = s; best = d; } }
    return best;
  },

  // ---------- ambarcının işi ----------
  get stores() { return this.buildings.filter((b) => this.isStore(b)); },
  /** Aynı anda kaç ambarcı çalışır? Küçük köyde kimse bu işe ayrılmaz. */
  get keeperRoom() { const n = this.adults.length; return n < STORE.from ? 0 : Math.min(this.stores.length, 1 + Math.floor(n / STORE.per)); },
  storeJob(v, ok) {
    if (this.phase === 'night') return null; const list = this.stores; if (!list.length) return null;
    const busy = this.villagers.filter((o) => o !== v && o.job?.kind === 'store').map((o) => o.job); if (busy.length >= this.keeperRoom) return null;
    const foes = this.raiders, can = (b) => ok('b' + b.id) && !foes.some((e) => Math.hypot(e.x - b.x, e.y - b.y) < WITS.avoid) && this.canReach(v, b), free = (act, b) => !busy.some((j) => j.act === act && j.id === b.id), near = (l) => this.nearest(v, l.filter(can));
    const go = (act, b, more) => b && { kind: 'store', act, id: b.id, ...more };
    const rat = near(list.filter((b) => b.rats && free('rats', b))); if (rat) return go('rats', rat);
    if (this.store.count?.day !== this.day && !busy.some((j) => j.act === 'count')) { const b = near(list); if (b) return go('count', b); }
    const pre = this.bayJob(can, busy) ?? this.stageJob(can, busy); if (pre) return pre;
    const mess = near(list.filter((b) => (b.tidy ?? 0) < STORE.start && b.up === undefined && free('tidy', b))); if (mess) return go('tidy', mess);
    return this.sortJob(can, busy);
  },
  /** Uzak şantiyenin malını ona en yakın depoya indirir. */
  stageJob(can, busy) {
    for (const s of this.buildings) if (s.lack) {
      const to = this.racks.filter((d) => can(d) && (!this.isBay(d) || this.isFar(d))).sort((p, q) => rectDist(s.x, s.y, p) - rectDist(s.x, s.y, q) || p.id - q.id)[0]; if (!to || !this.isStore(to)) continue;
      for (const k in s.lack) {
        const need = this.unclaimed(s, k) - (to.shelf?.[k] ?? 0); if (need < STORE.least || busy.some((j) => j.res === k && j.to === to.id)) continue;
        const from = this.sourceFor(to.x, to.y, k, need, (d) => d !== to && can(d) && (d.shelf?.[k] ?? 0) >= STORE.least); if (!from || rectDist(s.x, s.y, from) - rectDist(s.x, s.y, to) < STORE.gain) continue;
        return { kind: 'store', act: 'move', why: 'site', id: from.id, to: to.id, res: k, most: Math.min(need, STORE.load) };
      }
    }
    return null;
  },
  /** Dağınık duran malı, ona ayrılmış depoya götürür. */
  sortJob(can, busy) {
    const wanted = new Set(this.buildings.flatMap((b) => Object.keys(b.lack ?? {}))); // şantiyenin beklediği mal yerinde kalır
    let best = null, top = 0; for (const to of this.stores) {
      const sort = this.sortOf(to); if (!sort || !can(to)) continue; const room = this.perk(to, 'cap') * STORE.deep;
      for (const from of this.racks) if (from !== to && !this.isBay(from) && this.sortOf(from) !== sort) for (const k in from.shelf) {
        if (sortOfGood(k) !== sort || wanted.has(k)) continue; const n = Math.min(STORE.load, from.shelf[k], room - (to.shelf?.[k] ?? 0)); if (n < STORE.least || busy.some((j) => j.res === k && j.id === from.id)) continue;
        const s = n / (12 + rectDist(from.x, from.y, to)); if (s > top && can(from)) { top = s; best = { kind: 'store', act: 'move', why: 'sort', id: from.id, to: to.id, res: k, most: n }; }
      }
    }
    return best;
  },
  updateStore(v, dt) {
    const j = v.job, b = this.byId.get(v.carry ? j.to : j.id); if (!b?.built) return this.dropJob(v);
    const r = this.goTo(v, b, dt); if (r === 'blocked') { this.unreachable.set('b' + b.id, this.now + 15); return this.dropJob(v); } if (r !== 'there') return;
    if (j.act === 'move') {
      v.path = null;
      if (!v.carry) { const n = this.unshelve(b, j.res, Math.min(j.most, STORE.load) * (1 + STORE.cart * this.rank(v, 'store'))); if (n < 1) { if (n) this.shelve(b, j.res, n); return this.dropJob(v); } v.carry = { res: j.res, n, shift: j.to, cart: this.neat(b) ? STORE.cartSite : 1 }; return; }
      if (b.type === 'stop') this.stack(b, v.carry.res, v.carry.n); else this.shelve(b, v.carry.res, v.carry.n); this.store.moved += v.carry.n; v.carry = null; this.train(v, 'store', STORE.skill); this.emit({ type: 'hammer', x: v.x, y: v.y }); return this.dropJob(v);
    }
    v.working = true; v.face = b.x + b.w / 2 < v.x ? -1 : 1; v.toil = (v.toil ?? 0) + dt; const work = this.workOf(v, j, b, dt), beat = Math.floor(j.t / 1.2); j.t += work; this.train(v, 'store', dt);
    if (Math.floor(j.t / 1.2) !== beat) this.emit({ type: 'hammer', x: v.x, y: v.y });
    if (j.act === 'tidy') { b.tidy = Math.min(1, (b.tidy ?? 0) + work / STORE.time); if (b.tidy >= 1) this.dropJob(v); }
    else if (j.act === 'rats') { if (j.t >= STORE.chase * (b.rats ?? 0)) { this.ratsGone(v, b); this.dropJob(v); } }
    else if (j.t >= STORE.count) { this.countStock(v); this.dropJob(v); }
  },
  /** Yarıda kalan taşımada yük alındığı depoya sayılır. */
  putBack(v) { const c = v.carry, b = this.byId.get(v.job?.id) ?? this.center; v.carry = null; if (b) this.shelve(b, c.res, c.n); },

  // ---------- sayım ----------
  /** Günde bir sayım: malların günlük gidişi, biteceklerin haberi, boş depolara görev. */
  countStock(v) {
    const s = this.store, was = s.count, time = this.now, res = {}; for (const k in this.res) if (!FREE.has(k)) res[k] = this.res[k];
    s.trend = {}; if (was) { const days = Math.max(0.5, (time - was.at) / STORE.day); for (const k in res) { const n = (res[k] - (was.res[k] ?? 0)) / days; if (Math.abs(n) >= 1) s.trend[k] = Math.round(n); } }
    s.count = { day: this.day, at: time, res, by: v.name }; this.allotStores(v);
    const low = STORE.warn.filter((k) => this.daysLeft(k) < STORE.soon && this.day - (s.told[k] ?? -9) >= STORE.quiet).sort((p, q) => this.daysLeft(p) - this.daysLeft(q))[0];
    if (low) { s.told[low] = this.day; const word = { wood: 'odun', stone: 'taş', food: 'tahıl' }[low]; this.say(`Ambarcı ${this.tag(v)} depoyu saydı: ${word} bu gidişle ${Math.max(1, Math.round(this.daysLeft(low)))} güne biter.`, 'warning', v.x, v.y); }
  },
  daysLeft(k) { const n = this.store.trend[k] ?? 0; return n < 0 ? (this.res[k] ?? 0) / -n : Infinity; },
  /** İki ve daha çok depo varsa ambarcı, oyuncunun görev vermediği depolara yakınındaki işe göre görev verir. */
  allotStores(v) {
    const list = this.stores.filter((b) => b.type !== 'coldstore'); if (list.length < 2) return;
    const reach = (b, sort) => this.buildings.reduce((s, o) => s + (o.built && serves(o, sort) ? 1 / (4 + rectDist(b.x, b.y, o)) : 0), 0);
    for (const sort of STORE.auto) {
      if (this.stores.some((b) => this.sortOf(b) === sort) || (sort === 'ware' && !this.buildings.some((o) => o.built && serves(o, 'ware')))) continue;
      const b = list.filter((o) => !o.sort && !o.auto).sort((p, q) => reach(q, sort) - reach(p, sort) || p.id - q.id)[0]; if (!b) return;
      b.auto = sort; this.say(`Ambarcı ${this.tag(v)} bir depoyu ayırdı: ${STORE.names[sort]}.`, 'good', b.x + 1, b.y + 1);
    }
  },
  /** Oyuncunun depoya verdiği görev; null: karar ambarcının. */
  setShelf(b, sort) { if (!this.isStore(b) || (sort != null && sort !== 'any' && !STORE.sorts.includes(sort))) return { ok: false, reason: 'Bu depoya görev verilemez' }; if (sort == null) delete b.sort; else b.sort = sort; return { ok: true }; },

  // ---------- fare ve kedi ----------
  ratsGone(v, b) {
    delete b.rats; b.caught = (b.caught ?? 0) + 1; this.train(v, 'store', STORE.skill * 2); this.say(`${this.tag(v)} depodaki fareleri kovaladı.`, 'good', b.x + 1, b.y + 1);
    if (b.caught >= STORE.cat.after && !b.cat) this.adoptCat(b);
  },
  adoptCat(b) { b.cat = 1; delete b.rats; this.mood(STORE.cat.mood); this.say('Depoya bir kedi yerleşti. Bu depoya artık fare giremez.', 'good', b.x + 1, b.y + 1); },
  storeDawn() {
    this.tally(); let cats = 0;
    for (const b of this.stores) {
      if (b.tidy) b.tidy = Math.max(0, b.tidy - STORE.fade); if (b.type !== 'storage') continue;
      const food = Object.keys(FOODS).reduce((s, k) => s + (b.shelf?.[k] ?? 0), 0);
      if (b.rats) {
        const loss = Math.min(STORE.rats.most, food * STORE.rats.eat * b.rats); let left = loss;
        for (const k of Object.keys(FOODS).filter((k) => b.shelf?.[k] > 0).sort((p, q) => b.shelf[q] - b.shelf[p])) { const n = Math.min(left, b.shelf[k], this.res[k]); b.shelf[k] -= n; this.res[k] -= n; left -= n; if (left <= 0) break; }
        if (loss >= 1) this.say(`Fareler depodan ${Math.round(loss)} yiyecek yedi. Ambarcı kovalamazsa çoğalırlar.`, 'warning', b.x + 1, b.y + 1); b.rats = Math.min(STORE.rats.max, b.rats + 1);
      } else if (!b.cat && this.day >= STORE.rats.from && food >= STORE.rats.food) {
        if (this.neat(b)) { if (!this.stores.some((o) => o.cat) && this.srand() < STORE.cat.chance) this.adoptCat(b); }
        else if (this.srand() < STORE.rats.chance) { b.rats = 1; this.say('Dağınık depoya fare girdi. Her sabah yiyecek yerler.', 'warning', b.x + 1, b.y + 1); }
      }
      if (b.cat) cats++;
    }
    if (cats) this.mood(1); this.tally();
  },

  // ---------- panel ----------
  /** Depoda duran mallar, çoktan aza: [[mal, miktar], ...]. */
  shelfOf(b) { return Object.entries(b.shelf ?? {}).filter(([, n]) => n >= 1).map(([k, n]) => [k, Math.floor(n)]).sort((p, q) => q[1] - p[1]); },
  /** Ambarcı neden çalışmıyor? Çalışabiliyorsa null. */
  keeperBlock() { return !this.stores.length ? 'Ambarcı için bir Depo gerekir.' : !this.priority.store ? 'Depo önceliği kapalı, ambarcı çalışmıyor.' : this.adults.length < STORE.from ? `Ambarcı için en az ${STORE.from} yetişkin gerekir.` : null; },
  storeLines(b) {
    if (!this.isStore(b)) return []; const out = [], t = Math.round((b.tidy ?? 0) * 100), sort = this.sortOf(b), who = this.villagers.find((v) => v.job?.kind === 'store' && (v.job.id === b.id || v.job.to === b.id)), no = this.keeperBlock();
    out.push(this.neat(b) ? `Düzen: %${t}. Düzenli: ${this.storeCap(b)} fazla mal alır, bırakılan mal %${Math.round(STORE.thrift * 100)} artar, yemek geç bozulur, şantiyeye el arabasıyla gidilir.` : `Düzen: %${t}. %${STORE.neat * 100} olunca daha çok mal alır ve yemeği korur.`);
    if (sort) out.push(`Ayrıldığı mal: ${STORE.names[sort]}${b.sort ? '' : ' (ambarcının kararı)'}. ${STORE.text[sort]}`);
    if (b.rats) out.push('Depoda fare var. Her sabah yiyecek yiyorlar.'); if (b.cat) out.push('Bir kedisi var, fare giremez. Her sabah moral +1.');
    if (who) out.push(`Ambarcı: ${who.name}.`); else if (no) out.push(no);
    const c = this.store.count, l = Object.entries(this.store.trend).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 4);
    if (c && l.length) out.push(`Son sayım ${c.day}. gün, ${c.by} yaptı.`);
    return out;
  },
  /** Son sayımda en çok değişen mallar: [[mal, günlük fark, kaç güne biter], ...]. */
  trendOf() { return Object.entries(this.store.trend).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1])).slice(0, 4).map(([k, n]) => [k, n, this.daysLeft(k)]); },
};
