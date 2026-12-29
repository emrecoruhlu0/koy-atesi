// Mahalleler, muhtar seçimi ve şehir olayları. Yöntemler World sınıfına eklenir (world.js sonu). Oyunun rastgele dizisini kullanmaz, zarlar tohumdan gelir.
import { N, FOREST, WATER, BUILDINGS, CLASSES, WARD, WARD_NAMES, WARD_KINDS, PLATFORMS, MAYOR, TOWN_EVENTS, CRAFT } from './data.js';
import { dice } from './lore.js';

const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2], far = (b, x, y) => Math.hypot(b.x + b.w / 2 - x, b.y + b.h / 2 - y), clamp = (n) => Math.max(0, Math.min(100, n));
/** Şehir olaylarının seçenekleri: her biri (dünya, mahalle). */
const TOWN = {
  refugees: [(w) => { for (let k = 0; k < 4; k++) w.addVillager(); w.say('Dört yeni komşu evlerine yerleşiyor.', 'good', ...w.placeOf()); }, (w) => w.mood(2), (w) => w.mood(-4)],
  architect: [(w, q) => { const b = w.wardHomes(q).filter((h) => w.classOf(h) < 3).sort((a, c) => w.classOf(a) - w.classOf(c))[0]; if (b) { b.cls = w.classOf(b) + 1; b.rise = 0; w.say(`Mimar bir evi ${CLASSES[b.cls].name.toLocaleLowerCase('tr')} yaptı. Çevresi yetmezse eski haline döner.`, 'good', ...mid(b)); w.emit({ type: 'built', x: mid(b)[0], y: mid(b)[1] }); } }, (w, q) => w.please(q, 12), () => {}],
  investor: [(w, q) => { w.gain('gold', 90); q.perk = (q.perk ?? 0) - 1; w.please(q, -10); }, (w, q) => { w.gain('gold', 40); w.please(q, -6); }, (w, q) => w.please(q, 8)],
  field: [(w, q) => { q.perk = (q.perk ?? 0) + 1.5; w.please(q, 15); }, (w, q) => { q.perk = (q.perk ?? 0) + 0.5; w.please(q, 5); }, (w, q) => w.please(q, -10)],
  fete: [(w, q) => { w.please(q, 25); w.mood(3); }, (w, q) => w.please(q, 12), (w, q) => w.please(q, -10)],
  gift: [(w) => { w.gain('wood', 60); w.gain('stone', 60); }, (w, q) => { q.perk = (q.perk ?? 0) + 1; }, (w) => { for (const b of w.buildings) if (b.built && (w.isTower(b.type) || w.isBarrier(b.type))) b.hp = b.maxHp; }],
};

export const Wards = {
  get hoods() { return this.city?.wards ?? []; },
  wardOf(b) { return b?.ward ? this.hoods.find((q) => q.id === b.ward) : undefined; },
  wardHomes(q) { return this.homes.filter((b) => b.ward === q.id); },
  wardFolk(q) { const ids = new Set(this.wardHomes(q).map((b) => b.id)); return this.villagers.filter((v) => ids.has(v.home)); },
  please(q, n) { if (q) q.joy = clamp(q.joy + n); },

  // ---------- mahalle kurma ----------
  /** Evleri mahallelere dağıtır; üç komşu ev yeni mahalle olur. */
  mapWards() {
    const c = this.city, list = (c.wards ??= []), homes = this.homes, size = (q) => homes.filter((b) => b.ward === q.id).length;
    for (const b of homes) if (b.ward && !list.some((q) => q.id === b.ward)) delete b.ward;
    for (const b of homes) if (!b.ward) { const q = list.filter((k) => far(b, k.x, k.y) <= WARD.join && size(k) < WARD.max).sort((p, r) => far(b, p.x, p.y) - far(b, r.x, r.y))[0]; if (q) b.ward = q.id; }
    for (let n = 0; n < 8; n++) {
      const free = homes.filter((b) => !b.ward), seed = free.find((b) => free.filter((o) => far(o, ...mid(b)) <= WARD.join).length >= WARD.min); if (!seed) break;
      const mine = free.filter((o) => far(o, ...mid(seed)) <= WARD.join).sort((a, b) => far(a, ...mid(seed)) - far(b, ...mid(seed))).slice(0, WARD.max), q = { id: (c.wardId = (c.wardId ?? 0) + 1), x: 0, y: 0, joy: 55, kind: null, perk: 0, strike: 0 };
      for (const b of mine) b.ward = q.id; this.centerWard(q, mine); q.name = this.nameWard(q); list.push(q); this.say(`${q.name} mahallesi kuruldu.`, 'good', q.x, q.y); this.chronicle(`${q.name} mahallesi kuruldu.`, 'pop');
    }
    c.wards = list.filter((q) => { const h = this.wardHomes(q); if (h.length < 2) { for (const b of h) delete b.ward; return false; } this.centerWard(q, h); return true; });
    for (const q of c.wards) q.kind = this.wardKind(q);
  },
  centerWard(q, homes) { q.x = homes.reduce((s, b) => s + mid(b)[0], 0) / homes.length; q.y = homes.reduce((s, b) => s + mid(b)[1], 0) / homes.length; },
  /** Çevresine yakışan, kullanılmamış bir ad. */
  nameWard(q, skip = 0) {
    let sea = 0, wood = 0; this.eachTile(Math.floor(q.x), Math.floor(q.y), 7, (i) => { if (this.terrain[i] === WATER) sea++; else if (this.terrain[i] === FOREST) wood++; });
    const k = this.wardKind(q), used = new Set(this.hoods.map((o) => o.name)), pool = [...(sea > 12 ? WARD_NAMES.water : []), ...(k === 'trade' ? WARD_NAMES.trade : k === 'craft' ? WARD_NAMES.craft : []), ...(wood > 25 ? WARD_NAMES.wood : [])], any = WARD_NAMES.any, r = Math.floor(dice(this.seed, q.id, 601) * any.length);
    const all = [...pool, ...any.slice(r), ...any.slice(0, r)].filter((n) => !used.has(n)); return all.length ? all[skip % all.length] : `${q.id}. Mahalle`;
  },
  /** Oyuncu adı beğenmezse sıradaki ad. */
  renameWard(q) { q.skip = (q.skip ?? 0) + 1; q.name = this.nameWard(q, q.skip); return q.name; },
  /** Karaktere sayılan binalar: { tür: kaç tane }. */
  wardCount(q) { const near = this.buildings.filter((b) => b.built && far(b, q.x, q.y) <= WARD.near), out = {}; for (const [k, d] of Object.entries(WARD_KINDS)) out[k] = near.filter((b) => d.of.includes(b.type)).length; return out; },
  wardKind(q) { const n = this.wardCount(q); let best = null, bs = 0; for (const [k, d] of Object.entries(WARD_KINDS)) { const s = n[k] / d.need + (q.kind === k ? 0.2 : 0); if (n[k] >= d.need && s > bs) { bs = s; best = k; } } return best; },

  // ---------- memnuniyet ----------
  /** Mahalleliyi sevindiren ve küstüren şeyler: [ad, pay]. */
  wardMood(q) {
    const homes = this.wardHomes(q), folk = this.wardFolk(q), out = [], add = (t, n) => { n = Math.round(n); if (n) out.push([t, n]); }, worth = homes.length ? homes.reduce((s, b) => s + this.worthOf(b).v, 0) / homes.length : 0;
    add('Mahalle değeri', Math.max(-20, Math.min(22, worth * 2))); add('Sofra çeşidi', ((this.table?.kinds ?? 1) - 2) * 7); add('Köyün morali', (this.morale - 50) * 0.3); add('Vergi', -8 * Math.max(0, this.tax ?? 0)); if (this.law('levy')) add('Ağır vergi kararı', -10); if (this.law('fete')) add('Şehir şenliği', 6);
    const full = homes.reduce((s, b) => s + this.residents(b).length, 0) / Math.max(1, homes.reduce((s, b) => s + this.perk(b, 'housing'), 0)); if (full > 0.95 && this.villagers.length >= this.housing) add('Kalabalık evler', -8);
    const hungry = folk.filter((v) => v.hungry).length, sick = folk.filter((v) => v.sick).length; if (hungry) add('Aç kalanlar', -25 * hungry / folk.length); if (sick) add('Hastalar', -15 * sick / folk.length);
    const m = this.city.mayor; if (m) { if (m.plat === 'bread') add('Emekçi muhtar', MAYOR.calm); if (q.vote === m.plat) add('Oy verdikleri muhtar', 6); } return out;
  },
  wardAim(q) { return clamp(WARD.base + this.wardMood(q).reduce((s, [, n]) => s + n, 0)); },
  joyWord(q) { return q.strike >= this.day ? 'Grevde' : q.joy >= WARD.feast ? 'Çok mutlu' : q.joy >= 55 ? 'Memnun' : q.joy >= 40 ? 'İdare eder' : q.joy >= WARD.strike ? 'Söyleniyor' : 'Öfkeli'; },

  // ---------- etkiler ----------
  wardWork(v, kind) { const q = this.city?.wards?.length && v.home ? this.wardOf(this.byId.get(v.home)) : null, base = this.ledBy('bread') ? MAYOR.bread : 1; return base * (kind === 'build' && this.ledBy('builder') ? MAYOR.builder : 1) * (!q ? 1 : (q.strike >= this.day ? WARD.slow : 1) * (q.kind === 'craft' && kind === 'craft' ? 1.1 : 1)); },
  wardTax(b) { return this.wardOf(b)?.kind === 'trade' ? 1.25 : 1; },
  wardLore() { return (1 + 0.05 * this.hoods.filter((q) => q.kind === 'learn').length) * (this.ledBy('mind') ? MAYOR.mind : 1); },
  /** Evin değerine mahalleden ve muhtardan gelen paylar. */
  wardWorth(b) { const q = this.wardOf(b); return [[q ? `${q.name} mahallesi` : '', q?.perk ?? 0], ['Yeşilci muhtar', this.ledBy('green') && this.isHome(b) ? MAYOR.green : 0]]; },
  ledBy(plat) { return this.city?.mayor?.plat === plat; },

  // ---------- seçim ----------
  get canVote() { return this.civic && this.city.rank >= 2 && this.adults.length >= 8; },
  /** Üç aday: farklı sözleri olan, köyde tanınan yetişkinler. */
  callVote() {
    const used = new Set(), out = [], fame = (v) => (this.bestSkill(v)?.rank ?? 0) * 3 + (v.nights ?? 0) + dice(this.seed, v.id, 611 + this.day) * 6, list = this.adults.filter((v) => !v.away && !v.sick).sort((a, b) => fame(b) - fame(a)), plats = Object.keys(PLATFORMS);
    for (const v of list) { if (out.length === 3) break; const p = plats.find((k) => !used.has(k) && PLATFORMS[k].trait.includes(v.trait)) ?? plats.filter((k) => !used.has(k))[Math.floor(dice(this.seed, v.id + this.day * 31, 612) * (plats.length - used.size))]; used.add(p); out.push({ id: v.id, plat: p }); }
    if (out.length < 2) return null; this.city.vote = { day: this.day, list: out };
    return this.askPlayer({ kind: 'Vote', title: 'Muhtar seçimi var', text: `${out.length} aday yarışıyor. Birini desteklersen halkın bir kısmı sana uyar, son sözü sandık söyler.`, call: 'Akşama kadar destekleyebilirsin.', x: this.placeOf('townhall')[0], y: this.placeOf('townhall')[1], data: {},
      opts: [...out.map((o) => { const d = PLATFORMS[o.plat]; return { label: `${this.person(o.id).name}, ${d.name}`, note: `${d.text} Sözü: ${d.goal.text}.` }; }), { label: 'Karışma', note: 'Halk kendi seçsin, moral 2 artar' }] });
  },
  /** Bir köylünün adaya verdiği puan. */
  ballot(v, o) { const q = this.wardOf(this.byId.get(v.home)), d = PLATFORMS[o.plat], c = this.person(o.id); return (q && d.likes.includes(q.kind) ? 0.5 : 0) + (d.trait.includes(v.trait) ? 0.4 : 0) + (c && (c.clan === v.clan || c.mate === v.id) ? 0.6 : 0) + (c && this.dynastyOf?.(c.clan) ? 0.35 : 0) + (c?.hero ? 0.4 : 0) + (c?.id === v.id ? 9 : 0) + dice(this.seed, v.id * 7 + this.day, 620 + Object.keys(PLATFORMS).indexOf(o.plat)); },
  onVote(d, i) {
    const vote = this.city.vote; if (!vote) return; this.city.vote = null; const list = vote.list.filter((o) => this.person(o.id)); if (!list.length) return;
    const back = i >= 0 ? vote.list[i] : null, tally = new Map(list.map((o) => [o, 0])), by = {};
    this.adults.forEach((v, n) => { let pick = list.reduce((m, o) => (this.ballot(v, o) > this.ballot(v, m) ? o : m), list[0]); if (back && list.includes(back) && dice(this.seed, v.id + this.day * 13, 630) < WARD.camp) pick = back; tally.set(pick, tally.get(pick) + 1); const q = this.wardOf(this.byId.get(v.home)); if (q) { const m = (by[q.id] ??= {}); m[pick.plat] = (m[pick.plat] ?? 0) + 1; } });
    if (!back && i >= 0) this.mood(2);
    const [win, votes] = [...tally].sort((a, b) => b[1] - a[1] || a[0].id - b[0].id)[0], d2 = PLATFORMS[win.plat], who = this.person(win.id); for (const q of this.hoods) q.vote = Object.entries(by[q.id] ?? {}).sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;
    this.city.mayor = { id: win.id, name: this.fullName(who), plat: win.plat, votes, all: this.adults.length, until: this.day + WARD.term, base: this.pledged(win.plat), kept: false };
    this.say(`${this.tag(who)} ${votes}/${this.adults.length} oyla muhtar oldu. ${d2.text}`, 'good', ...this.placeOf('townhall')); this.chronicle(`${this.tag(who)} muhtar seçildi.`, 'pop'); this.emit({ type: 'age', x: this.placeOf('townhall')[0], y: this.placeOf('townhall')[1] });
  },
  /** Sözün konusu olan binalardan şu an kaç tane var? */
  pledged(plat) { const of = PLATFORMS[plat].goal.of; return this.buildings.filter((b) => b.built && of.includes(b.type)).length; },
  pledge() { const m = this.city?.mayor; if (!m) return null; const g = PLATFORMS[m.plat].goal; return { text: g.text, now: Math.max(0, Math.min(g.n, this.pledged(m.plat) - m.base)), need: g.n }; },
  mayorDawn() {
    const m = this.city.mayor; if (m) {
      const p = this.pledge();
      if (!m.kept && p.now >= p.need) { m.kept = true; this.gain('gold', WARD.prize); this.mood(5); for (const q of this.hoods) this.please(q, 8); this.say(`Muhtar sözünü tuttu: ${p.text}. Halk ${WARD.prize} altın bağış topladı.`, 'good', ...this.placeOf('townhall')); }
      if (!this.person(m.id)) { this.city.mayor = null; this.say('Muhtar artık aramızda değil. Yeni seçim yapılacak.', 'warning', ...this.placeOf('townhall')); }
      else if (this.day >= m.until) { if (!m.kept) { for (const q of this.hoods) this.please(q, -8); this.mood(-2); this.say('Muhtarın dönemi bitti, sözü tutulmadı. Mahalleler söyleniyor.', 'warning', ...this.placeOf('townhall')); } this.city.mayor = null; }
    }
    if (!this.city.mayor && !this.city.vote && this.canVote) this.callVote();
  },

  // ---------- sabah ----------
  /** startDay en sonda çağırır: karar kutusu gece boşalmış olur. */
  wardDawn() {
    if (!this.civic || this.over) return; if (this.city.vote && this.city.vote.day < this.day) this.city.vote = null; this.mapWards();
    for (const q of this.hoods) {
      const aim = this.wardAim(q), d = aim - q.joy; q.joy = clamp(q.joy + Math.sign(d) * Math.min(Math.abs(d), WARD.drift));
      if (q.kind === 'green') this.mood(1);
      if (q.kind === 'guard') for (const b of this.buildings) if (b.built && far(b, q.x, q.y) <= WARD.near) { const m = b.maxHp; if (b.hp < m) b.hp = Math.min(m, b.hp + (m - b.hp) * WARD.mend); }
    }
    this.mayorDawn(); this.townEvent();
  },
  townEvent() {
    if (this.asks.length || this.city.rank < 2) return; const c = this.city, r = (n) => dice(this.seed, this.day * 3 + n, 640), angry = this.hoods.filter((q) => q.joy < WARD.strike && q.strike < this.day && (q.calm ?? 0) < this.day).sort((a, b) => a.joy - b.joy)[0];
    if (angry) return this.callStrike(angry); if (this.day - (c.lastTown ?? 0) < WARD.every || !this.hoods.length) return; c.lastTown = this.day;
    const glad = this.hoods.find((q) => q.joy >= WARD.feast), q = glad ?? this.hoods[Math.floor(r(1) * this.hoods.length)], keys = Object.keys(TOWN_EVENTS).filter((k) => k !== 'gift' && k !== c.wasTown && (k !== 'refugees' || this.housing > this.villagers.length - 2)), id = glad && c.wasTown !== 'gift' ? 'gift' : keys[Math.floor(r(2) * keys.length)], d = TOWN_EVENTS[id]; c.wasTown = id;
    const at = d.ward ? [q.x, q.y] : this.placeOf(); return this.askPlayer({ kind: 'Town', title: d.title.replace('{ward}', q.name), text: d.text, opts: d.opts, data: { id, ward: q.id }, x: at[0], y: at[1] });
  },
  onTown(d, i) { const q = this.hoods.find((k) => k.id === d.ward), list = TOWN[d.id]; if (i < 0) return void this.please(q, -4); if (TOWN_EVENTS[d.id].ward && !q) return; list[i]?.(this, q); },
  callStrike(q) {
    const why = this.wardMood(q).sort((a, b) => a[1] - b[1])[0], fee = 20 + this.wardFolk(q).length * 4;
    return this.askPlayer({ kind: 'Strike', title: `${q.name} mahallesi iş bırakmak üzere`, text: `Belediyenin önünde toplandılar. En büyük dertleri: ${(why?.[0] ?? 'ilgisizlik').toLocaleLowerCase('tr')}.`, x: q.x, y: q.y, data: { ward: q.id },
      opts: [{ label: 'Zam ver', cost: { gold: fee }, note: 'Yatışırlar' }, { label: 'Söz ver', note: 'Üç gün beklerler. Dertleri sürerse öfkeleri büyür' }, { label: 'Kulak asma', note: `${WARD.rest} gün %40 yavaş çalışırlar` }] });
  },
  onStrike(d, i) {
    const q = this.hoods.find((k) => k.id === d.ward); if (!q) return;
    if (i === 0) { this.please(q, 30); q.calm = this.day + 2; return this.say(`${q.name} işinin başına döndü.`, 'good', q.x, q.y); }
    if (i === 1) { this.please(q, 6); q.calm = this.day + 2; return this.say(`${q.name} üç gün bekleyecek. Mahallenin eksiklerine bak.`, 'warning', q.x, q.y); }
    q.strike = this.day + WARD.rest - 1; q.calm = this.day + WARD.rest + 1; this.mood(-3); this.say(`${q.name} iş bıraktı. ${WARD.rest} gün yavaş çalışacaklar.`, 'critical', q.x, q.y);
  },
};
