// Kardeş yurt: göçte geride kalanların ya da yeni yurda yollanan bir grubun köyü. Kendi üretir, yer, büyür, geceyi karşılar; asıl köyle haberciler, yardım kervanları ve misafirlerle bağlı kalır. Yöntemler World sınıfına eklenir (world.js sonu).
// oldHomes satırına eklenen alanlar: bond (gönül bağı 0-100), pact (paylaşma düzeni), aim (neye ağırlık verdiği), news: [{ day, text, who, fresh }], heard (son haber günü), way: [kare] (köyden oraya yol), raid: { day, n } (bu gece bekledikleri saldırı), lost (art arda yenildikleri gece), hungry (art arda aç gün), site: { type, x, y, k } (kurdukları yapı).
// errands: yoldakiler { id, home, us: bizden mi çıktı, dir: 1 oraya / -1 köye, d: yoldaki yeri, kind, load: {mal}, who: [yürüyen köylü], crew: taşıyanın kimliği, want }. who içindekiler ne köyde ne kardeş yurtta sayılır; crew geri döneceği için kendi köyünün listesinde kalır.
// v.lent = { home, until, kind }: öbür köyde misafir ya da yardımda. v.errand: taşıyıcı olduğu yolculuk.
import { BUILDINGS, FOODS, FOREST, GRASS, N, STONE } from './data.js';
import { costOf } from './build.js';
import { findPath } from './path.js';
import { LANDS } from './lands.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), sum = (o) => Object.values(o).reduce((s, n) => s + n, 0);
/** pace: yoldakilerin hızı (kare/sn), pack/horse: taşıyıcının yükü, food/wood/stone: bir kişinin günlük işi, keep: kaç günlük yiyecek biriktirmeye çalıştığı, hosts: köyde kalması gereken en az yetişkin, few: kardeş yurtta kalması gereken en az yetişkin, fall: kaç yenilgide yurdu bırakırlar, calm: karanlığın yeni kardeş yurdu bulamadığı gün. */
export const SISTER = { pace: 4.4, pack: 60, horse: 110, food: 24, wood: 12, stone: 8, keep: 5, hosts: 4, few: 2, fall: 3, risk: 0.14, quiet: 3, max: 16, calm: 4, start: { food: 140, wood: 60, stone: 30 } };
/** Köylerin paylaşma düzeni. keep: kendine ayırdığı gün, part: fazlasının ne kadarını yollar, bond: günlük bağ değişimi. */
export const PACTS = {
  share: { name: 'Omuz omuza', text: 'Fazlası olan olmayana yollar, iki taraf da darda kalanı gözetir.', keep: 3, wood: 30, stone: 20, part: 0.5, bond: 0.5 },
  take: { name: 'Fazlası bize', text: 'Kendilerine az bırakıp kalanını bize yollarlar. Yavaş büyürler, zamanla gönülleri soğur.', keep: 2, wood: 12, stone: 8, part: 1, bond: -1.5 },
  own: { name: 'Kendine yetsin', text: 'Mal yollamazlar, hepsini yurtlarını büyütmeye harcarlar. Haberleşme ve yardım sürer.', keep: 0, wood: 0, stone: 0, part: 0, bond: 0 },
};
export const AIMS = { even: 'Dengeli', food: 'Yiyecek', wood: 'Odun', stone: 'Taş', guard: 'Savunma' };
const BONDS = [[80, 'Kardeş gibi'], [55, 'Yakın'], [30, 'Uzak'], [10, 'Soğuk'], [-1, 'Kopuk']];
const TOWERS = { archer: 4, ballista: 6, spark: 6, frost: 5, light: 2, lookout: 1.5, barracks: 4 };
/** Mektuplar. {n}: köydeki yakını. */
const LETTERS = {
  kin: ['Eski evin eşiğini her sabah süpürüyorum, {n}. Kapı sana açık.', 'Ekmeği hâlâ senin sevdiğin gibi pişiriyoruz, {n}.', 'Kendine iyi bak {n}, geceleri üstünü ört.'],
  pal: ['Ateş başında yerin boş duruyor, {n}.', 'Sen gideli şakalarıma kimse gülmüyor, {n}.', 'İlk fırsatta gel {n}, sana göstereceklerim var.'],
  hard: ['Zor günler geçiriyoruz {n}, ama dayanıyoruz.', 'Geceler uzun {n}. Sizin ateşinizi düşünüp ısınıyoruz.'],
};
const MEAL_KEYS = Object.keys(FOODS);

export const Sisters = {
  // ---------- okuma ----------
  get sisters() { return this.oldHomes.filter((q) => q.folk.length && !q.dark); },
  yurtHome(id) { return this.oldHomes.find((q) => q.id === id) ?? null; },
  /** Köyde olmayan ama yaşayan herkes: kardeş yurttakiler ve yoldakiler. */
  get farFolk() { return [...this.oldHomes.flatMap((q) => q.folk), ...(this.errands ?? []).flatMap((e) => e.who)]; },
  farPerson(id) { return this.oldHomes.length ? this.farFolk.find((v) => v.id === id) : undefined; },
  bondWord(q) { return BONDS.find(([n]) => q.bond >= n)[1]; },
  /** İşe yarar yetişkinler: yolda olmayanlar. */
  sisterHands(q) { return q.folk.filter((v) => !this.isChild(v) && !v.errand); },
  sisterNeed(q) { return q.folk.reduce((s, v) => s + this.portionOf(v), 0) * this.meal; },
  /** Bir ambardaki yiyecek, çiğ tahıl biriminden. */
  foodIn(stock) { return MEAL_KEYS.reduce((s, k) => s + (stock[k] ?? 0) * (FOODS[k].ready ? this.meal : 1), 0); },
  sisterDays(q) { return this.foodIn(q.stock) / Math.max(1, this.sisterNeed(q)); },
  sisterRoom(q) { return 4 + q.b.reduce((s, b) => s + (b.built ? this.perk(b, 'housing') : 0), 0); },
  sisterCap(q) { return 260 + q.b.reduce((s, b) => s + (b.built ? this.perk(b, 'cap') : 0), 0); },
  /** Bugün kim ne yapıyor: [[köylü, iş]]. Önce karın doyar, sonra ağırlık verilen işe bakılır. */
  sisterRoles(q) {
    const hands = this.sisterHands(q), n = hands.length, one = this.sisterYield(q, 'food'), days = this.sisterDays(q), eat = this.sisterNeed(q) * (days < SISTER.keep ? 1.5 : days > 9 ? 0.5 : 1); let left = n; const take = (k) => { k = clamp(Math.round(k), 0, left); left -= k; return k; };
    const food = take(Math.ceil(eat / one) + (q.aim === 'food' ? Math.ceil(n / 4) : 0)), guard = take(q.aim === 'guard' ? Math.ceil(n / 3) : q.raid && n > 4 ? 1 : 0), build = take(q.site ? 1 : 0), wood = take(left * ({ wood: 0.85, stone: 0.15 }[q.aim] ?? 0.6)), count = { food, guard, build, wood, stone: left }, out = [], pool = [...hands];
    for (const k of ['guard', 'food', 'build', 'wood', 'stone']) for (let i = 0; i < count[k]; i++) { let best = 0; for (let j = 1; j < pool.length; j++) if (this.rank(pool[j], k) > this.rank(pool[best], k)) best = j; out.push([pool.splice(best, 1)[0], k]); } return out;
  },
  sisterYield(q, k) { return SISTER[k] * (LANDS[q.land].work[k] ?? 1) * (k === 'food' && this.season.id === 'winter' ? 0.65 : 1); },
  /** Geceyi karşılama gücü: kuleler, duvarlar, nöbetçiler ve yardıma gelenler. */
  sisterMight(q) { const roles = new Map(this.sisterRoles(q)); return this.sisterHands(q).reduce((s, v) => s + (v.lent?.kind === 'guard' ? 3.5 : roles.get(v) === 'guard' ? 2.5 : 1) * (1 + 0.25 * this.rank(v, 'guard')), 0) + q.b.reduce((s, b) => s + (b.built ? (TOWERS[b.type] ?? 0) * (1 + (b.lv - 1) * 0.4) : 0), 0) + Math.min(6, q.b.filter((b) => b.built && this.isWall(b.type)).length * 0.25); },
  /** İki yanda da gözetleme kulesi varsa haber dumanla anında gider. */
  hasSmoke(q) { return this.has('lookout') && q.b.some((b) => b.type === 'lookout' && b.built); },
  errandPace(e) { return SISTER.pace * (e.fast ? 1.35 : 1) * (this.season.slow ?? 1); },
  errandTime(q) { return (q.way?.length ?? Math.hypot(q.x - this.hx, q.y - this.hy) * 1.2) / (SISTER.pace * (this.season.slow ?? 1)); },
  /** Yoldakinin yeri: { x, y, face, steep }. */
  errandPoint(e, back = 0) { const p = this.yurtHome(e.home)?.way; if (!p?.length) return null; const d = clamp(e.d - e.dir * back, 0, p.length - 1), k = Math.floor(d), i = p[k], j = p[Math.min(p.length - 1, k + 1)], f = d - k, dx = (j % N) - (i % N), dy = ((j / N) | 0) - ((i / N) | 0); return { x: (i % N) + 0.5 + dx * f, y: ((i / N) | 0) + 0.5 + dy * f, face: dx * e.dir < 0 ? -1 : 1, steep: !dx && !!dy }; },
  errandCrew(e) { return e.crew ? (e.us ? this.person(e.crew) : this.yurtHome(e.home)?.folk.find((v) => v.id === e.crew)) : null; },
  camping(e) { return this.phase === 'night' && e.kind !== 'guard' && e.kind !== 'flee'; },
  /** Seçilenlerle birlikte gidecekler: eşler ve çocuklar ayrılmaz. */
  kinGroup(ids, pool = this.villagers) {
    const all = new Set(pool.filter((v) => ids.includes(v.id))), by = new Map(pool.map((v) => [v.id, v])), par = (v) => (this.tree[v.id]?.p ?? []).filter((id) => by.has(id));
    for (const v of all) { if (by.has(v.mate)) all.add(by.get(v.mate)); if (this.isChild(v)) for (const id of par(v)) all.add(by.get(id)); else for (const o of pool) if (this.isChild(o) && (par(o).includes(v.id) || (!par(o).length && v.home && o.home === v.home))) all.add(o); } return [...all]; // ana babası olmayan çocuk, evini paylaştığı yetişkinle gider
  },
  /** Köyden uzağa yollanabilir mi? */
  canRoam(v) { return !v.away && !v.trek && !v.ride && !v.board && !v.tun && !v.under && !v.errand && !v.lent && !v.sail && !v.spy; },

  // ---------- kuruluş ----------
  freshSister(q) { q.bond ??= 60; q.pact ??= 'share'; q.aim ??= 'even'; q.news ??= []; q.heard ??= this.day; q.way ??= null; q.raid ??= null; q.lost ??= 0; q.hungry ??= 0; q.site ??= null; return q; },
  /** Köyden oraya yol; kalıntı bekçilerinin ve çekirdeklerin uzağından dolanır. Yol yoksa null. */
  trailTo(q) {
    const c = this.center, risky = new Set(); for (const [l, r] of [[this.ruins, 13], [this.cores.filter((k) => k.hp > 0), 17], [this.warcamp ? [this.warcamp] : [], 13]]) for (const k of l) this.eachTile(k.x, k.y, r, (i) => risky.add(i));
    const start = this.nearestOpen(c.x + 1, c.y + 4), way = start < 0 ? null : findPath(start % N, (start / N) | 0, { x: q.x - 1, y: q.y - 1, w: 3, h: 3 }, (i) => this.walkCost(i) * (risky.has(i) ? 9 : this.corrupt[i] ? 4 : 1)); return way?.reverse() ?? null;
  },
  /** Ateş yer değiştirince bütün kardeş yurtların yolu yeniden bulunur. from: az önce bırakılan yurt, yolu kervanın geldiği yoldur. */
  newTrails(from, path) { for (const q of this.oldHomes) { this.freshSister(q); q.way = q === from && path ? [...path].reverse() : q.folk.length && !q.dark ? this.trailTo(q) : null; } },
  clearYard(q, r) { this.eachTile(q.x, q.y, r, (i) => { if ((this.terrain[i] === FOREST || this.terrain[i] === STONE) && !this.hill[i]) { this.terrain[i] = GRASS; this.amount[i] = 0; } }); },
  yurtNote(q, text, v) { q.news.push({ day: this.day, text: v ? text.replace('{0}', v.name) : text, fresh: 1 }); if (q.news.length > 10) q.news.shift(); },

  // ---------- oyuncunun istekleri ----------
  canReachSister(q) { if (this.over || !q || q.dark) return no('Orada kimse yok'); if (this.move) return no('Köy yolda'); if (!q.way?.length) return no('Oraya açık yol yok'); return { ok: true }; },
  runner() { const l = this.adults.filter((v) => this.canRoam(v) && !v.guard && !v.sick && !v.rest && !this.isElder(v)); return l.find((v) => this.horseOf(v)) ?? l[0]; },
  canSendAid(id, load) {
    const q = this.yurtHome(id), c = this.canReachSister(q); if (!c.ok) return c; if (!q.folk.length) return no('Orada kimse yok'); if (this.phase === 'night') return no('Gece yola çıkılmaz'); if (this.adults.length < 5 || !this.runner()) return no('Gönderecek sağlıklı köylü yok');
    if (load) { if (!(sum(load) > 0)) return no('Yollanacak mal seçilmedi'); for (const k in load) if (load[k] < 0 || (k === 'meal' ? this.foodIn(this.res) : this.res[k] ?? 0) < load[k]) return no('Ambarda o kadar yok'); } return { ok: true };
  },
  /** load: { meal: çiğ yiyecek birimi, wood, stone }. Bir köylü arabayla götürür, haberle döner. */
  sendAid(id, load) {
    const c = this.canSendAid(id, load); if (!c.ok) return c; const q = this.yurtHome(id), cargo = { ...this.drawFood(this.res, load.meal ?? 0) }; for (const k of ['wood', 'stone']) if (load[k]) { cargo[k] = load[k]; this.res[k] -= load[k]; }
    const e = this.dispatch(q, 'aid', { us: true, load: cargo }); this.say(`${this.tag(this.errandCrew(e))} ${q.name} yurduna yardım götürüyor.`, 'info', ...this.placeOf()); return { ok: true };
  },
  /** want: meal, wood, stone ya da guard. Duman işareti varsa haber anında gider. */
  canAskSister(id, want) {
    const q = this.yurtHome(id), c = q && this.hasSmoke(q) ? this.canReachSister(q) : this.canSendAid(id); if (!c.ok) return c; if (!q.folk.length) return no('Orada kimse yok'); if (q.bond < 15) return no('Gönülleri kırık, önce yardım yolla');
    if (this.errands.some((e) => e.home === id && e.want === want)) return no('Bu istek zaten yolda'); return want === 'guard' && this.sisterHands(q).length <= SISTER.few ? no('Orada yollanacak kimse yok') : { ok: true };
  },
  askSister(id, want) {
    const c = this.canAskSister(id, want); if (!c.ok) return c; const q = this.yurtHome(id); if (this.hasSmoke(q)) { this.say(`Dumanla haber verildi: ${q.name} yurdundan yardım istendi.`, 'info', ...this.placeOf('lookout')); this.grant(q, want); return { ok: true }; }
    const e = this.dispatch(q, 'ask', { us: true, want }); this.say(`${this.tag(this.errandCrew(e))} ${q.name} yurduna haber götürüyor.`, 'info', ...this.placeOf()); return { ok: true };
  },
  setPact(id, pact) { const q = this.yurtHome(id); if (!q || !PACTS[pact]) return no('Orada kimse yok'); q.pact = pact; return { ok: true }; },
  setSisterAim(id, aim) { const q = this.yurtHome(id); if (!q || !AIMS[aim]) return no('Orada kimse yok'); q.aim = aim; return { ok: true }; },
  /** Köyden bir grubu oraya yerleşmeye ya da iki gece yardıma yollar. Boş eski yurt ve bilinen yeni yurt da olur. */
  canSendFolk(id, ids, kind = 'settle') {
    const yurt = typeof id !== 'string' && this.yurtOf(id), q = yurt || this.yurtHome(id); if (!q || (yurt && !yurt.known)) return no('Önce oraya bir gözcü yolla'); if (this.over) return no('Oyun bitti'); if (this.move) return no('Köy yolda'); if (this.phase !== 'day') return no('Yola gündüz çıkılır'); if (q.dark || this.corrupt[at(q.x, q.y)]) return no('Orayı karanlık kaplamış'); if (this.raiders.length) return no('Düşman yakında');
    const who = kind === 'guard' ? this.villagers.filter((v) => ids.includes(v.id)) : this.kinGroup(ids), grown = who.filter((v) => !this.isChild(v)).length; if (!grown) return no('Kimse seçilmedi'); if (who.some((v) => !this.canRoam(v))) return no('Seçilenlerden biri şu an köyde değil'); if (this.adults.filter((v) => !v.away).length - grown < SISTER.hosts) return no(`Köyde en az ${SISTER.hosts} yetişkin kalmalı`);
    if (!q.folk?.length && grown < SISTER.few) return no(`Yeni yurda en az ${SISTER.few} yetişkin gitmeli`); return { ok: true, who };
  },
  sendFolk(id, ids, kind = 'settle') {
    const c = this.canSendFolk(id, ids, kind); if (!c.ok) return c; let q = this.yurtHome(id); const fresh = !q?.folk.length;
    if (!q) { const y = this.yurtOf(id), way = this.trailTo(y); if (!way) return no('Oraya yol yok'); q = this.freshSister({ id: `h${this.nextId++}`, name: y.name, land: y.land, x: y.x, y: y.y, day: this.day, b: [], stock: {}, folk: [], lv: 1, dark: 0, way }); this.oldHomes.push(q); this.clearYard(q, 7); this.reindex(); this.chronicle(`${q.name} yurdunu kurmak için ${c.who.length} kişi yola çıktı.`, 'event'); }
    this.freshSister(q); if (!q.way?.length) q.way = this.trailTo(q); if (!q.way?.length) return no('Oraya yol yok'); const load = {}; if (fresh) { Object.assign(load, this.drawFood(this.res, Math.min(SISTER.start.food, this.foodIn(this.res) * 0.35))); for (const k of ['wood', 'stone']) { const n = Math.floor(Math.min(SISTER.start[k], this.res[k] * 0.4)); if (n > 0) { load[k] = n; this.res[k] -= n; } } }
    for (const v of c.who) { this.leaveMain(v); if (kind === 'guard') v.lent = { home: q.id, until: this.day + 2, kind }; } this.dispatch(q, kind, { us: true, load, who: c.who }); q.bond = clamp(q.bond + 4, 0, 100);
    this.say(kind === 'guard' ? `${c.who.length} kişi ${q.name} yurduna yardıma koştu.` : `${c.who.length} kişi ${q.name} yurduna yerleşmeye gidiyor.`, 'good', ...this.placeOf()); this.emit({ type: 'horn', x: this.hx, y: this.hy }); return { ok: true };
  },
  /** Yardıma gidecekler: önce boştaki bekçiler, yoksa dövüşü iyi bilenler. */
  helpers(n = 2) { const l = this.adults.filter((v) => this.canRoam(v) && !v.sick && !v.rest && !this.isElder(v)); return l.sort((a, b) => !!b.guard - !!a.guard || this.rank(b, 'guard') - this.rank(a, 'guard') || a.id - b.id).slice(0, n).map((v) => v.id); },
  get helpHands() { return this.adults.length >= SISTER.hosts + 2; },
  hasHelpers() { return this.helpHands && this.helpers().length === 2; },
  /** Kardeş yurttan bir aileyi ya da herkesi köye çağırır. */
  canCallFolk(id, all = false) { const q = this.yurtHome(id), c = this.canReachSister(q); if (!c.ok) return c; if (this.phase === 'night') return no('Gece yola çıkılmaz'); if (!q.folk.length) return no('Orada kimse yok'); return all || this.sisterFamily(q) ? { ok: true } : no('Gelirlerse orada çok az kişi kalır'); },
  sisterFamily(q) { const grown = this.sisterHands(q).length, seen = new Set(); for (const v of q.folk) { if (seen.has(v.id) || v.errand || v.lent) continue; const g = this.kinGroup([v.id], q.folk); for (const o of g) seen.add(o.id); if (g.some((o) => o.errand || o.lent)) continue; const n = g.filter((o) => !this.isChild(o)).length; if (n && grown - n >= SISTER.few) return g; } return null; },
  callFolk(id, all = false) {
    const c = this.canCallFolk(id, all); if (!c.ok) return c; const q = this.yurtHome(id), who = all ? [...q.folk] : this.sisterFamily(q); if (all) this.abandon(q, 'Çağrınızı aldılar.'); else { this.walkOff(q, who, 'settle'); this.say(`${q.name} yurdundan ${who.length} kişi köye taşınıyor.`, 'good', q.x, q.y); } return { ok: true };
  },

  // ---------- yola çıkma ve varma ----------
  /** İstenen yiyeceği ambardan alır: önce çiğ, sonra hazır yemek. */
  drawFood(stock, units) { const out = {}; let left = units; for (const ready of [false, true]) for (const k of MEAL_KEYS) { if (!!FOODS[k].ready !== ready || left <= 0) continue; const w = ready ? this.meal : 1, n = Math.min(Math.floor(stock[k] ?? 0), Math.ceil(left / w)); if (n > 0) { out[k] = n; stock[k] -= n; left -= n * w; } } return out; },
  dispatch(q, kind, { us = false, load = {}, who = [], want = null }) {
    const e = { id: this.nextId++, home: q.id, us, dir: us ? 1 : -1, d: us ? 0 : q.way.length - 1, kind, load, who, crew: 0, want, day: this.day };
    if (!who.length) { const v = us ? this.runner() : this.sisterHands(q).filter((o) => !o.lent).sort((a, b) => this.isElder(a) - this.isElder(b) || a.id - b.id)[0]; if (!v) return null; e.crew = v.id; v.errand = e.id; if (us) { e.fast = this.horseOf(v) ? 1 : 0; this.dropJob(v); if (v.carry) { this.gain(v.carry.res, v.carry.n); v.carry = null; } v.rest = false; v.away = this.day + 1; v.inside = this.center.id; v.path = null; } }
    this.errands.push(e); return e;
  },
  leaveMain(v) { if (v.guard) this.setGuard(v, 0); this.dropJob(v); if (v.carry) { this.gain(v.carry.res, v.carry.n); v.carry = null; } for (const h of this.horses) if (h.rider === v.id) this.dismount(h); v.inside = 0; v.home = 0; v.path = v.goal = null; v.rest = false; delete v.eve; delete v.sip; this.villagers = this.villagers.filter((o) => o !== v); },
  joinMain(v) { v.inside = 0; v.home = 0; v.path = v.goal = v.job = null; v.away = 0; delete v.errand; v.hp = Math.max(v.hp, this.maxHp(v) * 0.5); this.villagers.push(v); this.moveOut(v, this.center); },
  /** Kardeş yurttan yürüyenler. */
  walkOff(q, who, kind, load = {}) { q.folk = q.folk.filter((v) => !who.includes(v)); for (const v of who) delete v.errand; return this.dispatch(q, kind, { who, load }); },
  /** Yurt bırakılır: herkes taşıyabildiğini alıp köye yürür. */
  abandon(q, why) {
    const who = [...q.folk], load = {}; for (const e of this.errands.filter((o) => o.home === q.id && !o.us && o.crew)) { const v = q.folk.find((o) => o.id === e.crew); for (const k in e.load) q.stock[k] = (q.stock[k] ?? 0) + e.load[k]; if (v) delete v.errand; this.errands = this.errands.filter((o) => o !== e); } q.raid = null; q.site = null;
    const room = who.filter((v) => !this.isChild(v)).length * 24, all = sum(q.stock); for (const k in q.stock) { const n = Math.floor(q.stock[k] * Math.min(1, room / Math.max(1, all))); if (n > 0) { load[k] = n; q.stock[k] -= n; } }
    if (this.move || !q.way?.length) { q.folk = []; for (const v of who) { delete v.lent; this.joinMain(v); delete v.row; } for (const k in load) this.gain(k, load[k]); } else { this.walkOff(q, who, 'flee', load); for (const v of who) delete v.lent; } this.say(`${why} ${q.name} yurdundaki ${who.length} kişi yanınıza geliyor.`, 'critical', q.x, q.y); this.chronicle(`${q.name} yurdu boşaldı, halkı köye döndü.`, 'event');
  },
  /** Köy yola çıkarken yoldakiler toplanır: taşıyıcılar evine, yürüyenler kardeş yurda döner. */
  settleErrands() {
    for (const e of this.errands) { const q = this.yurtHome(e.home), v = this.errandCrew(e), store = e.us && e.crew ? null : q?.stock; for (const k in e.load) if (store) store[k] = (store[k] ?? 0) + e.load[k]; else this.gain(k, e.load[k]); if (v) { delete v.errand; if (e.us) { v.away = 0; v.inside = 0; } } for (const o of e.who) if (q && !q.dark && e.kind !== 'flee' && (e.us || e.kind !== 'return')) { if (!e.us || e.kind === 'return') delete o.lent; q.folk.push(o); } else { delete o.lent; this.joinMain(o); } } this.errands = [];
  },
  errandTick(dt) {
    for (const e of [...this.errands]) {
      const q = this.yurtHome(e.home); if (!q?.way?.length) { this.errands = this.errands.filter((o) => o !== e); for (const o of e.who) { delete o.lent; this.joinMain(o); } const v = this.errandCrew(e); if (v) { delete v.errand; if (e.us) { v.away = 0; v.inside = 0; } } for (const k in e.load) this.gain(k, e.load[k]); continue; }
      if (this.camping(e)) { if (e.camp !== this.day) { e.camp = this.day; this.roadNight(e); } continue; }
      const was = Math.floor(e.d / 4); e.d += e.dir * this.errandPace(e) * dt; if (this.fogLeft && Math.floor(e.d / 4) !== was) { const p = this.errandPoint(e); this.reveal(p.x, p.y, 7); } if (e.dir > 0 ? e.d >= q.way.length - 1 : e.d <= 0) (e.dir > 0 ? this.atSister(e, q) : this.atMain(e, q));
    }
  },
  /** Yolda geçen gece: gölgeler bazen yükün bir kısmını düşürtür. */
  roadNight(e) { if (!sum(e.load) || dice(this.seed, e.id * 7 + this.day, 1761) > SISTER.risk) return; for (const k in e.load) e.load[k] = Math.floor(e.load[k] / 2); const p = this.errandPoint(e); this.emit({ type: 'roar', x: p.x, y: p.y }); this.say('Gölgeler yoldaki kervanı kovaladı, yükün yarısı yolda kaldı.', 'warning', p.x, p.y); },
  drop(e) { this.errands = this.errands.filter((o) => o !== e); },
  atSister(e, q) {
    if (q.dark || (!q.folk.length && e.kind !== 'settle')) { e.dir = -1; e.d = q.way.length - 1; e.want = null; e.turned = 1; if (e.who.length) e.kind = 'return'; return; } const got = sum(e.load), fresh = !q.folk.length; for (const k in e.load) q.stock[k] = (q.stock[k] ?? 0) + e.load[k]; e.load = {};
    for (const v of e.who) { v.x = q.x + 0.5; v.y = q.y + 2.5; delete v.errand; if (e.kind === 'return') delete v.lent; if (e.kind === 'guard') v.lent.until = this.day + 2; q.folk.push(v); }
    if (!e.us) { const v = this.errandCrew(e); if (v) delete v.errand; this.drop(e); return; } q.heard = this.day;
    if (e.who.length) { if (fresh) { this.reveal(q.x, q.y, 22); q.bond = Math.max(q.bond, 60); this.say(`${q.name} yurdunda ilk ateş yandı. Artık iki ocağınız var.`, 'good', q.x, q.y); this.chronicle(`${q.name} yurdunda ateş yandı, köyün kardeş yurdu oldu.`, 'event'); this.emit({ type: 'age', x: q.x, y: q.y }); } else if (e.kind === 'visit') { q.bond = clamp(q.bond + 3, 0, 100); } else if (e.kind === 'guard') this.say(`Yardıma gidenler ${q.name} yurduna ulaştı.`, 'good', q.x, q.y); this.drop(e); return; }
    if (e.kind === 'aid' && got) { q.bond = clamp(q.bond + Math.min(14, 4 + got / 10), 0, 100); this.say(`${q.name} yurduna yardım ulaştı, çok sevindiler.`, 'good', q.x, q.y); }
    if (e.want) { const r = this.giveLoad(q, e.want); if (e.want === 'guard') this.grant(q, 'guard'); else { e.load = r; e.empty = !sum(r); } } e.want = null; e.dir = -1; e.d = q.way.length - 1;
  },
  atMain(e, q) {
    const got = sum(e.load); for (const k in e.load) this.gain(k, e.load[k]); const list = { ...e.load }; e.load = {}; for (const v of e.who) { if (e.kind === 'return') delete v.lent; this.joinMain(v); if (e.kind === 'guard') { v.lent.until = Math.max(v.lent.until, this.day + 1); this.setGuard(v, this.center.id); } } this.hear(q);
    if (e.turned) this.say(`${q.name} yurdunda kimse kalmamış, gidenler geri döndü.`, 'warning', ...this.placeOf()); else if (got && e.kind !== 'flee') { q.sent = list; q.sentDay = this.day; this.say(`${q.name} yurdundan ${got} birim mal geldi.`, 'good', ...this.placeOf('storage')); } else if (e.empty) this.say(`${q.name} yurdunun verecek fazlası yokmuş.`, 'info', ...this.placeOf());
    if (e.who.length) { if (e.turned) return this.drop(e); const w = e.kind === 'guard' ? `${q.name} yurdundan ${e.who.length} gönüllü geldi. Bu gece ateşin başında nöbet tutacaklar.` : e.kind === 'visit' ? `${this.tag(e.who[0])} ${q.name} yurdundan misafirliğe geldi.` : e.kind === 'return' ? `${q.name} yurduna gidenler döndü.` : `${q.name} yurdundan ${e.who.length} kişi köye yerleşti.`; if (e.kind === 'visit') { this.mood(2); q.bond = clamp(q.bond + 3, 0, 100); } this.say(w, 'good', ...this.placeOf()); this.emit({ type: 'deal' }); this.drop(e); return; }
    if (e.us) { const v = this.person(e.crew); if (v) { delete v.errand; v.away = 0; v.inside = 0; this.moveOut(v, this.center); this.remember(v, `${q.name} yurduna gidip geldi`); } this.drop(e); return; }
    if (e.want) this.sisterAsk(q, e.want); e.want = null; e.dir = 1; e.d = 0;
  },
  /** Haberler ve bir mektup köye ulaşır. */
  hear(q) { q.heard = this.day; const fresh = q.news.filter((n) => n.fresh); for (const n of fresh) delete n.fresh; for (const n of fresh.slice(-2)) this.say(`${q.name} yurdundan haber: ${n.text}`, 'info', q.x, q.y); if (q.letter !== this.day) { q.letter = this.day; this.readLetter(q); } },
  /** İki yakadaki yakınlar: [{ v: köydeki, f: oradaki, kin }]. */
  farPairs(q) {
    const out = [], par = (v) => this.tree[v.id]?.p ?? []; for (const v of this.villagers) if (!this.isChild(v) && !v.lent) for (const f of q.folk) if (!this.isChild(f) && !f.lent && !f.errand) { const a = par(v), b = par(f), kin = a.includes(f.id) || b.includes(v.id) || a.some((i) => b.includes(i)); if (kin || this.trustOf(v, f) >= 25) out.push({ v, f, kin }); } return out;
  },
  readLetter(q) {
    const l = this.farPairs(q); if (!l.length) return; const p = l[Math.floor(dice(this.seed, this.day * 3 + q.x, 1762) * l.length)], deck = LETTERS[q.hungry || q.lost ? 'hard' : p.kin ? 'kin' : 'pal'], text = deck[Math.floor(dice(this.seed, this.day * 5 + q.y, 1763) * deck.length)].replace('{n}', p.v.name);
    this.mood(1); q.bond = clamp(q.bond + 1, 0, 100); const m = this.mindOf(p.v); m.joy = clamp(m.joy + 6, 0, 100); this.lean(p.v, p.f, 3); this.lean(p.f, p.v, 3); this.remember(p.v, `${p.f.name} uzaktan haber yolladı`); this.say(`${this.tag(p.f)} haber yollamış: "${text}"`, 'good', p.v.x, p.v.y);
  },

  // ---------- kardeş yurdun yanıtı ve isteği ----------
  /** İstenen maldan verebildiği kadar: kendine iki günlük yiyecek bırakır, bağ güçlüyse daha cömerttir. */
  giveLoad(q, want) { const k = 0.4 + q.bond / 160, out = {}; if (want === 'guard') return out; if (want === 'meal') return this.drawFood(q.stock, Math.min(SISTER.pack, Math.max(0, (this.foodIn(q.stock) - this.sisterNeed(q) * 2) * k))); const n = Math.floor(Math.min(SISTER.pack, Math.max(0, ((q.stock[want] ?? 0) - 10) * k))); if (n > 0) { out[want] = n; q.stock[want] -= n; } return out; },
  /** Dumanla gelen isteğe hemen yola çıkarak karşılık verir. */
  grant(q, want) {
    if (want === 'guard') { const l = this.sisterHands(q).filter((v) => !v.lent && !this.isElder(v)).sort((a, b) => this.rank(b, 'guard') - this.rank(a, 'guard') || a.id - b.id), n = Math.min(l.length, this.sisterHands(q).length - SISTER.few, Math.max(1, Math.round(l.length * q.bond / 220))); if (n > 0) { const who = l.slice(0, n); for (const v of who) v.lent = { home: q.id, until: this.day + 1, kind: 'guard' }; this.walkOff(q, who, 'guard'); this.say(`${q.name} yurdundan ${n} gönüllü yola çıktı.`, 'good', q.x, q.y); } else this.say(`${q.name} yurdunun yollayacak gönüllüsü yokmuş.`, 'info', ...this.placeOf()); return; }
    const load = this.giveLoad(q, want); if (sum(load)) this.dispatch(q, 'aid', { load }); else this.say(`${q.name} yurdunun verecek fazlası yokmuş.`, 'info', ...this.placeOf());
  },
  sisterAsk(q, want) {
    if (this.asks.some((a) => a.kind === 'Sister' && a.data.id === q.id)) return; const food = want === 'meal', call = { label: 'Yanımıza gelsinler', note: 'Yurt boşalır, hepsi köye taşınır' };
    this.askPlayer({ kind: 'Sister', title: `${q.name} yurdu yardım istiyor`, text: food ? `Haberci: "Ambarımız boşalıyor, ${q.folk.length} kişiyiz. Elinizde ne varsa..."` : 'Haberci: "Gölgeler çevremizde toplanıyor. Bu gece tek başımıza dayanamayız."', x: q.x, y: q.y, data: { id: q.id, want }, opts: food ? [{ label: 'Yiyecek yolla', need: 'hasSpareFood', why: 'Bizim de yiyeceğimiz az', note: 'Bir köylü arabayla götürür' }, call, { label: 'Yollayamayız', note: 'Gönülleri kırılır' }] : [{ label: 'İki kişi yardıma gitsin', need: 'hasHelpers', why: 'Gönderecek kimse yok', note: 'İki gece orada kalıp dönerler' }, call, { label: 'Kendi başlarına dayansınlar', note: 'Gönülleri kırılır' }] });
  },
  hasSpareFood() { return this.meals > this.dinner * 1.5; },
  onSister(d, i) {
    const q = this.yurtHome(d.id); if (!q?.folk.length || this.move) return; if (i === 1) { const r = this.callFolk(q.id, true); if (!r.ok) this.say(`Çağrı gidemedi: ${r.reason}.`, 'warning', ...this.placeOf()); return; }
    if (i === 0) { const r = d.want === 'meal' ? this.sendAid(q.id, { meal: Math.floor(Math.min(SISTER.horse, this.foodIn(this.res) * 0.3)) }) : this.sendFolk(q.id, this.helpers(), 'guard'); if (!r.ok) this.say(`Yardım yola çıkamadı: ${r.reason}.`, 'warning', ...this.placeOf()); return; }
    q.bond = clamp(q.bond - (i < 0 ? 6 : 10), 0, 100); this.say(`${q.name} yurdu yalnız bırakıldığını düşünüyor.`, 'warning', q.x, q.y);
  },

  // ---------- her sabah ----------
  sisterDawn(q) {
    this.freshSister(q); this.nightFate(q); if (!q.folk.length) return; const need = this.sisterNeed(q), cap = this.sisterCap(q);
    for (const [v, k] of this.sisterRoles(q)) { const r = this.rank(v, k); v.skill[k] = (v.skill[k] ?? 0) + 6; if (k === 'build') q.site.k += 0.4 * (1 + 0.15 * r); else if (k !== 'guard') q.stock[k] = Math.min(Math.max(cap, q.stock[k] ?? 0), (q.stock[k] ?? 0) + Math.round(this.sisterYield(q, k) * (1 + 0.1 * r))); }
    const ate = this.drawFood(q.stock, need), fed = this.foodIn(ate); q.hungry = fed >= need * 0.85 ? 0 : q.hungry + 1; for (const v of q.folk) { v.hp = clamp(v.hp + this.maxHp(v) * (q.hungry ? -0.1 : 0.3), this.maxHp(v) * 0.3, this.maxHp(v)); v.sick = Math.max(0, (v.sick ?? 0) - 1); v.water = 1; v.hungry = false; if (this.day - v.born === 3) this.comeOfAge(v); }
    this.eachTile(q.x, q.y, 6, (i) => { if (this.corrupt[i]) this.corrupt[i] = 0; }); this.field = null; this.sisterKin(q); this.sisterBuild(q);
    const gap = this.day - q.heard; q.bond = clamp(q.bond + (q.bond > 80 && PACTS[q.pact].bond > 0 ? 0 : PACTS[q.pact].bond) - (gap > SISTER.quiet ? 2 : 0), 0, 100); if (q.hungry >= 4) return this.abandon(q, 'Açlığa dayanamadılar.');
    const age = this.day - q.day, foe = (0.6 + age * 0.26 + age * age * 0.004 + this.day * 0.04 + q.folk.length * 0.2) * (LANDS[q.land].foe ?? 1) * (this.isGreat() ? 1.5 : 1) * (0.65 + 0.7 * dice(this.seed, this.day * 11 + q.x, 1764)); q.raid = age > SISTER.calm && this.cores.some((c) => c.hp > 0) && dice(this.seed, this.day * 13 + q.y, 1765) < (this.isGreat() ? 0.65 : 0.22) ? { day: this.day, n: foe } : null;
    if (!this.move && !this.over) this.sisterCourier(q);
  },
  /** Dün geceki saldırının sonu. Kimse ölmez; art arda yenilen yurt bırakılır. */
  nightFate(q) {
    const r = q.raid; q.raid = null; if (!r || !q.folk.length) return; const ours = q.folk.filter((v) => v.lent?.kind === 'guard'), m = this.sisterMight(q);
    if (m >= r.n) { q.lost = 0; for (const v of this.sisterHands(q)) v.skill.guard = (v.skill.guard ?? 0) + 10; if (ours.length) { q.bond = clamp(q.bond + 12, 0, 100); this.yurtNote(q, 'Sizinkiler omuz verdi, gölgeleri birlikte püskürttük.'); } else this.yurtNote(q, 'Gece gölgeler geldi, püskürttük.'); return; }
    q.lost++; for (const k in q.stock) q.stock[k] = Math.floor(q.stock[k] * 0.7); for (const v of q.folk) v.hp = Math.max(this.maxHp(v) * 0.35, v.hp * 0.6); const hit = [...q.b].sort((a, b) => a.hp / a.maxHp - b.hp / b.maxHp || a.id - b.id).slice(0, 3); for (const b of hit) b.hp -= b.maxHp * 0.35; q.b = q.b.filter((b) => b.hp > 0); this.yurtNote(q, 'Gece gölgeler yurdu bastı. Ölen yok ama yaralımız ve yıkığımız var.'); this.emit({ type: 'roar', x: q.x, y: q.y }); if (q.lost >= SISTER.fall) this.abandon(q, 'Art arda gelen gecelere dayanamadılar.');
  },
  /** Evlenenler ve doğanlar. */
  sisterKin(q) {
    const l = q.folk.filter((v) => !v.lent && !v.errand); if (q.hungry) return; const free = l.filter((v) => !this.isChild(v) && !this.isElder(v) && !v.mate), a = free[Math.floor(dice(this.seed, this.day + q.x, 1766) * free.length)], b = a && free.find((o) => this.canWed(a, o).ok);
    if (b && dice(this.seed, this.day + q.y, 1767) < 0.35) { a.mate = b.id; b.mate = a.id; this.remember(a, `${b.name} ile evlendi`); this.remember(b, `${a.name} ile evlendi`); this.yurtNote(q, `${a.name} ile ${b.name} evlendi.`); }
    if (q.folk.length >= this.sisterRoom(q) || this.sisterDays(q) < 2) return;
    if (dice(this.seed, this.day * 7 + q.x, 1772) < 0.16) { const v = this.addVillager(); this.villagers.pop(); v.x = q.x + 0.5; v.y = q.y + 2.5; q.folk.push(v); this.yurtNote(q, `${v.name} yoldan gelip bize katıldı.`); return; }
    const ma = l.find((v) => v.mate > v.id && !this.isElder(v) && !(this.day - v.baby < 4) && l.some((o) => o.id === v.mate)); if (!ma || dice(this.seed, this.day * 3 + q.y, 1768) >= 0.4) return;
    const pa = l.find((o) => o.id === ma.mate), kid = this.birth(ma, pa); this.villagers = this.villagers.filter((v) => v !== kid); this.log = this.log.filter((m) => !m.who?.some(([, , id]) => id === kid.id)); kid.x = q.x + 0.5; kid.y = q.y + 2.5; kid.path = null; q.folk.push(kid); this.yurtNote(q, `${ma.name} ile ${pa.name} ailesine ${kid.name} doğdu.`);
  },
  /** Yurt kendi kendine büyür: ev, tarla, kule, depo. */
  sisterBuild(q) {
    for (const b of q.b) b.hp = Math.min(b.maxHp, b.hp + b.maxHp * 0.12);
    if (q.site) { if (q.site.k < 1) return; const s = q.site; q.site = null; if (!this.yardFree(q, s.type, s.x, s.y)) return; const b = this.addBuilding(s.type, s.x, s.y, true); this.removeBuilding(b); q.b.push(b); this.yurtNote(q, `${BUILDINGS[s.type].name} kurduk.`); this.emit({ type: 'built', x: b.x + b.w / 2, y: b.y + b.h / 2 }); return; }
    if (q.b.filter((b) => !this.isWall(b.type)).length >= SISTER.max || this.sisterHands(q).length < 2) return; const n = (t) => q.b.filter((b) => b.type === t).length, want = this.sisterRoom(q) <= q.folk.length ? 'house' : n('farm') < Math.ceil(q.folk.length / 6) ? 'farm' : this.day > 4 && n('archer') < 1 + Math.floor(this.day / 14) ? 'archer' : !n('storage') ? 'storage' : this.has('lookout') && !n('lookout') ? 'lookout' : !n('well') ? 'well' : n('house') < Math.ceil(q.folk.length / 4) ? 'house' : null;
    if (!want) return; const cost = costOf(want); if (Object.keys(cost).some((k) => (q.stock[k] ?? 0) < cost[k])) return; const p = this.yardSpot(q, want); if (!p) return; for (const k in cost) q.stock[k] -= cost[k]; q.site = { type: want, ...p, k: 0 };
  },
  yardFree(q, type, x, y) {
    const { w, h } = BUILDINGS[type]; for (let b = y; b < y + h; b++) for (let a = x; a < x + w; a++) { const i = at(a, b); if (!inside(a, b) || this.terrain[i] !== GRASS || this.hill[i] || this.bmap[i] || this.corrupt[i] || this.ditch[i]) return false; }
    return !(x < q.x + 3 && x + w > q.x - 2 && y < q.y + 4 && y + h > q.y - 2) && !q.b.some((o) => x < o.x + o.w + 1 && x + w + 1 > o.x && y < o.y + o.h + 1 && y + h + 1 > o.y) && !this.ruins.some((r) => x < r.x + r.w && x + w > r.x && y < r.y + r.h && y + h > r.y);
  },
  yardSpot(q, type) { const { w, h } = BUILDINGS[type]; let best = null, bd = 99; for (let y = q.y - 10; y <= q.y + 10; y++) for (let x = q.x - 11; x <= q.x + 11; x++) { const d = Math.hypot(x + w / 2 - q.x - 0.5, (y + h / 2 - q.y - 0.5) * 1.15); if (d < bd && this.yardFree(q, type, x, y)) { bd = d; best = { x, y }; } } return best; },

  /** Bugün kim yola çıkar? Önce dertler, sonra yardım, sonra paylaşma, sonra misafirlik. Günde en çok bir kervan. */
  sisterCourier(q) {
    if (!q.way?.length) q.way = this.trailTo(q); if (!q.way?.length || this.errands.some((e) => e.home === q.id && !e.us && e.crew)) return; const hands = this.sisterHands(q), days = this.sisterDays(q), smoke = this.hasSmoke(q), need = (want) => { if (smoke) { this.hear(q); this.sisterAsk(q, want); } else this.dispatch(q, 'ask', { want }); };
    if (!hands.some((v) => !v.lent)) return; if (q.raid && this.sisterMight(q) < q.raid.n * 1.05) return need('guard'); if (days < 1.2 && q.hungry) return need('meal');
    if (this.isGreat() && q.bond >= 50 && hands.length >= 5 && !q.raid && !this.hidden) return this.grant(q, 'guard'); const poor = this.meals < this.dinner * 1.2, P = PACTS[poor && q.bond >= 25 ? 'take' : q.pact];
    if (q.pact === 'share' && days < 1.5 && this.meals > this.dinner * 4 && this.canSendAid(q.id).ok) { this.sendAid(q.id, { meal: Math.floor(Math.min(SISTER.pack, this.foodIn(this.res) * 0.2)) }); return; }
    if (P.part && q.bond >= 20) { let room = SISTER.pack; const load = {}, over = Math.min(room, (this.foodIn(q.stock) - this.sisterNeed(q) * P.keep) * P.part); if (over >= 1) { Object.assign(load, this.drawFood(q.stock, over)); room -= over; } for (const k of ['wood', 'stone']) { const n = Math.floor(Math.min(room, ((q.stock[k] ?? 0) - P[k]) * P.part)); if (n > 0 && this.res[k] < this.cap * 0.9) { load[k] = n; q.stock[k] -= n; room -= n; } } if (sum(load) >= 10) { this.dispatch(q, 'aid', { load }); return; } for (const k in load) q.stock[k] = (q.stock[k] ?? 0) + load[k]; }
    if ((this.day + q.x) % 5 === 0 && this.sisterVisit(q)) return; if (this.day - q.heard >= SISTER.quiet || q.news.some((n) => n.fresh && n.day === this.day)) this.dispatch(q, 'news', {});
  },
  /** Yakınını özleyen bir geceliğine ziyarete gider; özlemi büyükse ailesiyle taşınır. */
  sisterVisit(q) {
    const l = this.farPairs(q); if (!l.length) return false; const p = l[Math.floor(dice(this.seed, this.day + q.x * 3, 1769) * l.length)], ours = dice(this.seed, this.day + q.y * 3, 1770) < 0.5 && this.canRoam(p.v) && !p.v.guard && !p.v.sick && this.adults.length >= 8;
    const stay = this.trustOf(p.v, p.f) >= 55 && dice(this.seed, this.day + q.x * 5, 1771) < 0.3, kind = stay ? 'settle' : 'visit';
    if (ours) { const who = stay ? this.kinGroup([p.v.id]) : [p.v]; if (stay && !this.canSendFolk(q.id, [p.v.id]).ok) return false; for (const v of who) this.leaveMain(v); if (!stay) p.v.lent = { home: q.id, until: this.day + 1, kind }; this.dispatch(q, kind, { us: true, who }); this.say(stay ? `${this.tag(p.v)} ${p.f.name} olmadan yapamadı, ${q.name} yurduna taşınıyor.` : `${this.tag(p.v)} ${q.name} yurduna, ${p.f.name} ile hasret gidermeye gidiyor.`, 'info', ...this.placeOf()); return true; }
    const who = stay ? this.kinGroup([p.f.id], q.folk) : [p.f]; if (who.some((v) => v.errand || v.lent) || this.sisterHands(q).length - who.filter((v) => !this.isChild(v)).length < SISTER.few) return false; if (!stay) p.f.lent = { home: q.id, until: this.day + 1, kind }; this.walkOff(q, who, kind); return true;
  },
  /** Misafirler ve yardımcılar evine döner. Gönlünü kaptıran kalır. */
  lentDawn() {
    for (const q of this.sisters) { const who = q.folk.filter((v) => v.lent && v.lent.until <= this.day); if (who.length && q.way?.length) { const stay = who.filter((v) => q.folk.some((o) => o.id === v.mate)); for (const v of stay) delete v.lent; const go = who.filter((v) => !stay.includes(v)); if (go.length) this.walkOff(q, go, 'return'); } }
    const back = this.villagers.filter((v) => v.lent && v.lent.until <= this.day); for (const id of new Set(back.map((v) => v.lent.home))) { const q = this.yurtHome(id), go = []; for (const v of back) if (v.lent.home === id) { if (v.guard) this.setGuard(v, 0); if (!q?.folk.length || q.dark || !q.way?.length || this.person(v.mate)) { delete v.lent; this.say(`${this.tag(v)} köyde kalmaya karar verdi.`, 'good', v.x, v.y); } else if (!v.ride && !v.board && !v.tun && !v.under && !v.away) go.push(v); } if (go.length) { for (const v of go) this.leaveMain(v); this.dispatch(q, 'return', { us: true, who: go }); } }
  },

  // ---------- son sığınak ----------
  /** Köy ateşi sönerse sığınılacak kardeş yurt. */
  get refuge() { return this.move ? null : this.sisters.filter((q) => this.sisterHands(q).length >= SISTER.few).sort((a, b) => b.folk.length - a.folk.length || (a.id < b.id ? -1 : 1))[0] ?? null; },
  /** hurtBuilding ve reapVillagers çağırır: oyun biteceğine ateş kardeş yurda geçer. Asıl iş sonraki adımda yapılır. */
  callRefuge() { if (this.fallen) return true; const q = this.refuge; if (!q) return false; this.fallen = q.id; const c = this.center; if (c) c.hp = Math.max(1, c.hp); return true; },
  fleeTo() {
    const q = this.yurtHome(this.fallen); this.fallen = null; if (!q?.folk.length) return this.end(false, 'Köy ateşi söndü.'); this.settleErrands(); this.spawnQueue = []; const name = this.yurtName, lone = !this.villagers.length, path = q.way?.length ? q.way : this.trailTo(q) ?? [at(this.hx, this.hy), at(q.x, q.y)], plan = this.movePlan(); plan.b = [];
    this.setOut(q, q, plan, path, `${name} yurdunda ateş söndü. Sağ kalanlar ${q.name} yurduna sığınıyor.`); this.move.camp = this.phase === 'day' ? 0 : 1; this.mood(-15); this.chronicle(`${name} düştü, köy ${q.name} yurduna sığındı.`, 'event'); if (lone) this.moveIn();
  },
};
