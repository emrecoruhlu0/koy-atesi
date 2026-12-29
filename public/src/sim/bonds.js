// Köylülerin istekleri, komşu köyler, köy kroniği ve çekirdek huyları. Yöntemler World sınıfına eklenir (world.js sonu).
import { POLITICS, ORDERS, ORDER, ALLIES, ALLY, CHRON, TEMPERS, TECHS, GENES, BUILDINGS } from './data.js';
import { untag, genitive } from './ideas.js';

const no = (reason) => ({ ok: false, reason });

export const Bonds = {
  // ---------- kronik ----------
  /** Köyün tarihine bir satır ekler. icon: arayüzdeki sembol. */
  chronicle(text, icon = 'event') { this.chron.push({ day: this.day, icon, ...untag(text) }); if (this.chron.length > CHRON.max) this.chron.splice(1, 1); }, // ilk satır hep kalır
  /** Anıt Taşı: tarih zenginleştikçe her sabah biraz moral. */
  pride() { return this.has('monument') ? Math.min(CHRON.mood + 4, 1 + Math.floor(this.chron.length / CHRON.per) + Math.min(4, this.fallenHeroes?.length ?? 0)) : 0; },

  // ---------- çekirdek huyları ----------
  /** Tohumdan hesaplanır, haritayı ve rastgele dizileri değiştirmez. */
  temperOf(c) { const k = Object.keys(TEMPERS); return TEMPERS[k[((this.seed >>> 3) + c.id) % k.length]]; },

  // ---------- istekler ----------
  orderNow(o) { return o.kind === 'give' ? this.res[o.k] ?? 0 : o.kind === 'deed' ? (this.tech.deeds[o.k] ?? 0) - o.base : o.kind === 'build' ? this.buildings.filter((b) => b.type === o.k && b.built).length - o.base : this.table?.kinds ?? 0; },
  orderState(o) { const now = Math.max(0, Math.min(o.n, Math.floor(this.orderNow(o)))); return { now, need: o.n, done: now >= o.n }; },
  /** Sabah: süresi geçen istek sessizce kalkar, yer varsa bir köylü yeni istekte bulunur. */
  dawnOrders() {
    this.orders = this.orders.filter((o) => o.ends >= this.day && this.person(o.who));
    if (this.day < ORDER.from || this.orders.length >= ORDER.max) return;
    const askers = this.adults.filter((v) => !this.orders.some((o) => o.who === v.id));
    const pool = ORDERS.map((t, i) => ({ ...t, i })).filter((t) => !this.orders.some((o) => o.i === t.i) && t.i !== this.lastOrder && (!t.when || t.when(this)));
    if (!askers.length || !pool.length) return;
    const t = pool[Math.floor(this.prand() * pool.length)], who = askers[Math.floor(this.prand() * askers.length)];
    this.lastOrder = t.i;
    const o = { id: this.nextId++, i: t.i, who: who.id, kind: t.kind, k: t.k, n: t.n, text: t.text, gift: t.gift, idea: t.idea, base: 0, ends: this.day + ORDER.days };
    if (t.kind === 'deed' || t.kind === 'build') o.base = this.orderNow(o);
    this.orders.push(o);
    this.say(`${this.tag(who)} bir istekte bulundu: ${t.text}`, 'info', who.x, who.y);
  },
  /** Malzeme isteyen isteği oyuncu verir; ötekiler kendiliğinden tamamlanır. */
  fulfil(o) {
    if (!this.orders.includes(o)) return no('İstek kalmadı');
    if (!this.orderState(o).done) return no(o.kind === 'give' ? 'Malzeme yetmiyor' : 'Henüz tamamlanmadı');
    const v = this.person(o.who);
    if (o.kind === 'give') this.res[o.k] -= o.n;
    this.orders.splice(this.orders.indexOf(o), 1);
    for (const [k, n] of Object.entries(o.gift ?? {})) this.gain(k, n);
    this.mood(ORDER.mood); this.granted++;
    if (v) {
      this.remember(v, 'Dileği yerine geldi');
      this.say(`${this.tag(v)} çok sevindi, dileği yerine geldi.`, 'good', v.x, v.y);
      this.emit({ type: 'treasure', x: v.x, y: v.y });
      if (o.idea) { const open = this.openIdeas(); if (open.length) this.inspire(open[Math.floor(this.prand() * open.length)], ORDER.idea, v, 'Sevinçle çalışırken'); }
    }
    return { ok: true };
  },
  checkOrders() { for (const o of [...this.orders]) if (o.kind !== 'give' && this.orderState(o).done) this.fulfil(o); },

  // ---------- komşu köyler ----------
  /** Üç komşu tohumdan seçilir. */
  meetAllies() {
    const pool = Object.keys(ALLIES), out = [];
    for (let i = 0, s = this.seed >>> 0; i < ALLY.count; i++) { s = (Math.imul(s, 48271) + 11) >>> 0; out.push(pool.splice((s >>> 8) % pool.length, 1)[0]); }
    this.allies = out.map((id) => ({ id, bond: 0, last: 0, sage: -99, wed: -99, owes: 0 }));
  },
  /** Komşuyla yapılabilecek iş: gift, trade, sage, wed. Komşu başına günde bir iş. */
  canDeal(a, act) {
    const d = ALLIES[a.id], need = ALLY.bond[act] ?? 0;
    if (this.over) return no('Oyun bitti');
    if (this.campOf?.(a.id)?.lost) return no('Yurtları karanlığa düştü, toprağı arındır');
    if (act === 'trade' && a.bond <= POLITICS.sour) return no('Size küsler, önce hediye yolla');
    if (act !== 'gift' && act !== 'trade' && a.bond < need) return no(`Dostluk ${need} olunca`);
    if (a.last === this.day) return no('Bugün ulak yolda, yarın yine gidebilir');
    if (act === 'gift' && this.res[d.likes] < ALLY.gift) return no('Malzeme yetmiyor');
    if (act === 'trade' && this.res[d.likes] < ALLY.trade) return no('Malzeme yetmiyor');
    if (act === 'trade' && (this.res[d.gives] ?? 0) >= this.cap) return no('Depoda yer yok');
    if (act === 'sage') { if (this.day - a.sage < ALLY.rest.sage) return no(`${ALLY.rest.sage - this.day + a.sage} gün sonra`); if (!this.regularTechs().some((id) => this.canThink(id))) return no('Konuşulacak yeni fikir kalmadı'); }
    if (act === 'wed') { if (this.day - a.wed < ALLY.rest.wed) return no(`${ALLY.rest.wed - this.day + a.wed} gün sonra`); if (this.villagers.length >= this.housing) return no('Boş ev gerek'); if (!this.adults.some((v) => !v.mate && !this.isElder(v))) return no('Bekâr köylü yok'); }
    return { ok: true };
  },
  canThink(id) { return !this.knows(id) && (this.tech.ideas[id]?.p ?? 0) < 0.8 - 1e-9; },
  tradeGain(a) { return Math.round(ALLY.trade * (0.9 + a.bond / 200)); },
  dealWith(a, act) {
    const c = this.canDeal(a, act), d = ALLIES[a.id];
    if (!c.ok) return c;
    a.last = this.day;
    const was = a.bond, warm = (n) => { a.bond = Math.min(100, a.bond + n); };
    if (act === 'gift') { this.res[d.likes] -= ALLY.gift; a.owes += ALLY.reply; warm(ALLY.warm.gift); this.say(`${d.name} köyüne hediye yolladınız. Yarın sabah karşılığı gelir.`, 'good', ...this.placeOf('market')); }
    if (act === 'trade') { const n = this.tradeGain(a); this.res[d.likes] -= ALLY.trade; this.gain(d.gives, n); warm(ALLY.warm.trade); this.say(`${d.name} ile takas yapıldı.`, 'good', ...this.placeOf('market', 'storage')); }
    if (act === 'sage') {
      const open = this.regularTechs().filter((id) => this.canThink(id)), v = [...this.adults].sort((p, q) => this.rank(q, 'lore') - this.rank(p, 'lore'))[0];
      a.sage = this.day; this.inspire(open[Math.floor(this.prand() * open.length)], ALLY.idea, v, `${d.name} köyünden gelen bilginle konuşurken`);
    }
    if (act === 'wed') {
      const v = this.addVillager(), mate = this.adults.find((u) => u !== v && !u.mate && !this.isElder(u)), g = Object.keys(GENES)[Math.floor(this.prand() * Object.keys(GENES).length)];
      a.wed = this.day; v.genes[g] = [1, 1]; v.mate = mate.id; mate.mate = v.id; warm(ALLY.warm.wed);
      this.remember(v, `${d.name} köyünden evlenip geldi`); this.remember(mate, `${v.name} ile evlendi`);
      this.chronicle(`${d.name} köyünden ${this.tag(v)} geldi ve ${this.tag(mate)} ile evlendi.`, 'mood');
      this.say(`${this.tag(v)}, ${d.name} köyünden gelip ${this.tag(mate)} ile evlendi. ${GENES[g].name} geni çok güçlü.`, 'good', v.x, v.y);
    }
    if (act === 'wed') this.folkFeel(a.id, 7, 'gelin damat aldık'); if (act !== 'sage') this.jealous(a, 3);
    if (was < ALLY.kin && a.bond >= ALLY.kin) { this.chronicle(`${d.name} ile kardeş köy olduk.`, 'pop'); this.say(`${d.name} artık kardeş köyünüz. Her sabah bir hediye yollayacak.`, 'good', ...this.placeOf()); }
    this.emit({ type: 'deal' });
    return { ok: true };
  },
  /** Sabah: hediyelerin karşılığı ve kardeş köylerin yolladıkları gelir. */
  dawnAllies() {
    for (const a of this.allies) {
      const n = a.owes + (a.bond >= ALLY.kin ? ALLY.daily : 0), d = ALLIES[a.id]; a.owes = 0;
      if (n) { this.folkFeel(a.id, 2, 'armağan yollarlar'); this.gain(d.gives, n); this.say(`${d.name} köyünden bir ulak geldi, armağan getirdi.`, 'good', ...this.placeOf('storage')); }
    }
  },
  /** Buluşun kronik satırı. */
  noteTech(id, by) { this.chronicle(`${TECHS[id].name} bulundu.${by ? ` ${this.tag({ id: by.id, name: by.n })}${genitive(by.n)} buluşu.` : ''}`, 'lore'); },
  noteBuilt(b) { if (CHRON.firsts.includes(b.type) && !this.buildings.some((o) => o !== b && o.built && o.type === b.type)) this.chronicle(`İlk ${BUILDINGS[b.type].name.toLocaleLowerCase('tr')} kuruldu.`, 'haul'); },
};
