// Komşularla siyaset: haritada yürüyen kervanlar, küslük, yardım, ittifak, akın ve icat ticareti. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, ALLIES, POLITICS, ACTS, POWERS, FORMS, TIME } from './data.js';
import { keyOf, inventName } from './inventions.js';

const no = (reason) => ({ ok: false, reason }), low = { wood: 'odun', stone: 'taş', food: 'tahıl', mana: 'mana', gold: 'altın', plank: 'kereste', clay: 'kil', wool: 'yün', meat: 'et', fish: 'balık', veg: 'sebze', brick: 'tuğla' };

export const Politics = {
  drand() { return this.roll('drng'); },
  freshPolitics() { this.drng = (this.seed ^ 0x5be0cd19) >>> 0; this.pol = { caravans: [], last: 0, asked: 0, raid: null }; },
  /** İki komşu birbirini sevmez; hangileri olduğu tohumdan gelir. Üçüncü köy tarafsızdır. */
  rivalOf(id) { if (this.pol?.calm) return null; const k = (this.seed >>> 5) % this.allies.length, i = this.allies.findIndex((a) => a.id === id), p = (k + 1) % this.allies.length; return i === k ? this.allies[p].id : i === p ? this.allies[k].id : null; },
  allyOf(id) { return this.allies.find((a) => a.id === id); },
  shiftBond(a, n) { const was = a.bond; a.bond = Math.max(-100, Math.min(100, a.bond + n)); if (a.pact && a.bond < POLITICS.pact - 20) { a.pact = false; this.folkFeel(a.id, -15, 'ittifakı bozdular'); this.say(`${ALLIES[a.id].name} ittifaktan çıktı.`, 'critical', ...this.placeOf()); } if (was > POLITICS.sour && a.bond <= POLITICS.sour) { this.folkFeel(a.id, -8, 'bize küstüler'); this.say(`${ALLIES[a.id].name} size küstü, artık takas yapmıyor. Bir hediye gönlünü alabilir.`, 'warning', ...this.placeOf()); } },
  /** Birine yakınlaşmak rakibini kıskandırır. */
  jealous(a, n) { const r = this.rivalOf(a.id), o = r && this.allyOf(r); if (o && a.bond > POLITICS.envy) this.shiftBond(o, -n); },
  bondName(a) { const b = a.bond; return a.pact ? 'Müttefik' : b >= 80 ? 'Kardeş köy' : b >= 40 ? 'Dost' : b > POLITICS.sour ? 'Tanıdık' : b > POLITICS.war ? 'Küs' : 'Düşman'; },
  /** Yurdun yeri; küçük haritada köyün uzağında bir geçit. */
  roadHome(id) { const q = this.campOf(id); if (q) return { x: Math.floor(q.x), y: Math.floor(q.y) }; const a = this.allies.findIndex((o) => o.id === id) * 2.094 + (this.seed % 7), d = this.size / 2 - 9; return { x: Math.round(N / 2 + Math.cos(a) * d), y: Math.round(N / 2 + Math.sin(a) * d) }; },

  // ---------- kervanlar ----------
  sendCaravan(a) {
    const h = this.roadHome(a.id), i = this.nearestOpen(h.x, h.y); if (i < 0) return null; const d = ALLIES[a.id];
    const c = { id: this.nextId++, ally: a.id, x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5, home: i, res: d.gives, n: Math.round(POLITICS.cargo * (1 + Math.max(0, a.bond) / 100) * (this.shares(a, 'road') ? 1.4 : 1)), way: 'come', face: 1 }; this.pol.caravans.push(c); return c;
  },
  updateCaravans(dt) {
    for (const c of [...this.pol.caravans]) {
      const home = { x: c.home % N, y: (c.home / N) | 0, w: 1, h: 1 }, r = this.walk(c, c.way === 'come' ? this.center : home, POLITICS.pace * (this.shares(this.allyOf(c.ally), 'road') ? 1.5 : 1), dt); if (r === 'going') continue;
      if (c.way === 'come' && r === 'there') { this.gain(c.res, c.n); const a = this.allyOf(c.ally); this.shiftBond(a, 2); this.folkFeel(a.id, 3, 'kervanları yük getirir'); this.say(`${ALLIES[c.ally].name} kervanı geldi: ${c.n} ${low[c.res] ?? c.res}.`, 'good', c.x, c.y); this.emit({ type: 'deal' }); c.way = 'home'; c.n = 0; c.path = null; } else this.pol.caravans = this.pol.caravans.filter((o) => o !== c);
    }
  },
  canRob(c) { return !this.pol.caravans.includes(c) || c.way !== 'come' ? no('Kervan boş dönüyor') : !this.hasSpareGuard() ? no('Boşta bekçi yok') : { ok: true }; },
  rob(c) { const q = this.canRob(c); if (!q.ok) return q; const a = this.allyOf(c.ally); this.gain(c.res, c.n * 2); this.gain('gold', 12); c.way = 'home'; c.n = 0; c.path = null; this.shiftBond(a, -POLITICS.rob); this.swayKarma(-12); this.mood(-2); const r = this.rivalOf(a.id); if (r) this.shiftBond(this.allyOf(r), 6); this.chronicle(`${ALLIES[a.id].name} kervanını soyduk.`, 'dark'); this.say(`Kervan soyuldu. ${ALLIES[a.id].name} bunu unutmayacak.`, 'warning', c.x, c.y); return q; },
  onRoad(d, i) {
    const c = this.pol.caravans.find((o) => o.id === d.id), a = this.allyOf(d.ally); if (!a) return;
    if (i === 0) { this.shiftBond(a, 7); return this.say('Bekçileriniz yolu temizledi, haydutlar kaçtı.', 'good', ...this.placeOf()); }
    if (this.drand() < 0.6) { if (c) { c.way = 'home'; c.n = 0; c.path = null; } this.shiftBond(a, -5); this.say(`${ALLIES[a.id].name} kervanı yolda soyuldu. Neden uyarmadığınızı soruyorlar.`, 'warning', ...this.placeOf()); } else this.say('Kervan haydutlara görünmeden geçti.', 'info', ...this.placeOf());
  },

  // ---------- yardım, ittifak ve barış ----------
  spareGuards() { return this.villagers.filter((v) => v.guard && !v.away && !v.rest && this.nomads?.watch !== v.id); },
  twoGuards() { return this.spareGuards().length >= 2; },
  askHelp(a) {
    const d = ALLIES[a.id], hungry = this.drand() < 0.5, food = POLITICS.food; this.pol.asked = this.day;
    this.askPlayer({ kind: 'Help', title: `${d.name} yardım istiyor`, text: hungry ? 'Ambarımız boşaldı, çocuklar aç. Bize el uzatır mısınız?' : `${this.lord.name} bu gece bizim kapımızda. Yanımızda durur musunuz?`, data: { ally: a.id, hungry }, x: this.center.x, y: this.center.y,
      opts: [hungry ? { label: 'Tahıl yolla', cost: { food }, note: 'Dostluk çok artar' } : { label: 'İki bekçi yolla', need: 'twoGuards', why: 'Boşta iki bekçi yok', note: 'Bu gece köyde olmazlar, yarın dönerler' }, { label: 'Özür dile', note: 'Dostluk biraz azalır' }] });
  },
  onHelp(d, i) {
    const a = this.allyOf(d.ally); if (!a) return; const name = ALLIES[a.id].name; if (i !== 0) { this.shiftBond(a, i < 0 ? -10 : -6); return this.say(`${name} yalnız kaldı.`, 'warning', ...this.placeOf()); }
    if (!d.hungry) for (const v of this.spareGuards().slice(0, 2)) { this.dropJob(v); v.away = this.day + 1; v.inside = this.center.id; v.path = null; }
    this.shiftBond(a, POLITICS.helped); this.owe(a); this.folkFeel(a.id, 5, 'zor günlerinde yanlarındaydık'); this.jealous(a, 4); this.swayKarma(4); this.say(`${name} bu iyiliği unutmayacak.`, 'good', ...this.placeOf());
  },
  comeBack(v) { if (v.errand) { v.away = this.day + 1; return; } if (v.trek) return this.trekBack(v); if (v.seek) return this.seekBack(v); if (v.sail) return this.sailorBack(v); if (v.spy) return this.spyBack(v); const sent = !!v.envoy; v.away = 0; v.inside = 0; if (!sent) v.hp = Math.max(8, v.hp * 0.7); const c = this.center, i = this.nearestOpen(c.x, c.y + 3); if (i >= 0) { v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; } if (sent) return this.envoyBack(v); this.train(v, 'guard', 25); this.remember(v, 'Komşu köyü savunmaya gitti'); this.say(`${this.tag(v)} komşu köyden döndü.`, 'good', v.x, v.y); },
  canPact(a) { return this.over ? no('Oyun bitti') : a.pact ? no('Zaten müttefiksiniz') : a.bond < POLITICS.pact ? no(`Dostluk ${POLITICS.pact} olunca`) : this.allies.some((o) => o.pact && this.rivalOf(o.id) === a.id) ? no('Rakibiyle müttefiksin') : { ok: true }; },
  makePact(a) { const c = this.canPact(a); if (!c.ok) return c; a.pact = true; const r = this.rivalOf(a.id); if (r) this.shiftBond(this.allyOf(r), -20); this.chronicle(`${ALLIES[a.id].name} ile ittifak kurduk.`, 'pop'); this.say(`${ALLIES[a.id].name} artık müttefikiniz. Büyük gecelerde savaşçı yollayacaklar.`, 'good', ...this.placeOf()); this.emit({ type: 'deal' }); return c; },
  canPeace(a) { return this.over ? no('Oyun bitti') : a.bond > POLITICS.sour ? no('Aranız zaten iyi') : this.res.gold < POLITICS.peace ? no('Altın yetmiyor') : { ok: true }; },
  makePeace(a) { const c = this.canPeace(a); if (!c.ok) return c; this.res.gold -= POLITICS.peace; a.bond = 0; if (this.pol.raid === a.id) this.pol.raid = null; this.say(`${ALLIES[a.id].name} ile barıştınız.`, 'good', ...this.placeOf()); return c; },
  /** Büyük gecede müttefikler köy ateşinin çevresinde durur. */
  alliesArrive() {
    for (const a of this.allies) {
      const n = this.troopOf(a); if (!n) continue;
      const h = this.roadHome(a.id), g = Math.atan2(h.y - this.hy, h.x - this.hx); for (let k = 0; k < n; k++) { const i = this.nearestOpen(Math.round(this.hx + Math.cos(g + (k - 1) * 0.4) * 7), Math.round(this.hy + Math.sin(g + (k - 1) * 0.4) * 7)); if (i >= 0) this.golems.push({ id: this.nextId++, ally: a.id, x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5, hx: i % N, hy: (i / N) | 0, hp: 130, maxHp: 130, until: this.day + 1, face: 1 }); }
      if (n > 1) { this.folkFeel(a.id, 9, 'gece yanımızda dövüştüler'); this.say(`${ALLIES[a.id].name} savaşçıları geldi, bu gece yanınızdalar.`, 'good', ...this.placeOf()); }
    }
  },

  // ---------- akın ----------
  raidNight() {
    const a = this.pol.raid && this.allyOf(this.pol.raid); if (!a) return; const h = this.roadHome(a.id), g = Math.atan2(h.y - this.hy, h.x - this.hx), i = this.nearestOpen(Math.round(this.hx + Math.cos(g) * 20), Math.round(this.hy + Math.sin(g) * 20)); if (i < 0) return;
    const n = Math.min(7, 2 + Math.floor(this.day / 5)); for (let k = 0; k < n; k++) this.spawnQueue.push({ at: TIME.day + TIME.dusk + 5 + k, type: 'raider', spot: { x: i % N, y: (i / N) | 0 } }); this.spawnQueue.sort((p, q) => p.at - q.at); this.folkFeel(a.id, -26, 'köyümüze akın ettiler');
    this.say(`${ALLIES[a.id].name} akıncıları köye yürüyor!`, 'critical', i % N, (i / N) | 0);
  },
  raidDawn() {
    const left = this.enemies.filter((e) => e.type === 'raider' && e.hp > 0); if (this.pol.raid) { const a = this.allyOf(this.pol.raid); if (a) a.bond = Math.min(0, a.bond + 12); this.pol.raid = null; } // hırsı biraz diner
    if (!left.length) return; this.enemies = this.enemies.filter((e) => e.type !== 'raider'); const f = Math.floor(Math.min(this.res.food, left.length * 9) * this.exposed()), w = Math.floor(Math.min(this.res.wood, left.length * 7) * this.exposed()); this.res.food -= f; this.res.wood -= w; this.say(`Akıncılar ${f} tahıl ve ${w} odunla kaçtı.`, 'critical', ...this.placeOf('storage'));
  },

  // ---------- icat ticareti ----------
  priceOf(i) { return Math.round((18 + 12 * i.lv) * i.grade * (i.key.includes('+') ? 1.5 : 1)); },
  canSell(a, i) { return this.over ? no('Oyun bitti') : a.bond <= POLITICS.sour ? no('Sizinle konuşmuyorlar') : a.bought?.includes(i.key) ? no('Bu sırrı zaten aldılar') : a.last === this.day ? no('Bugün ulak yolda, yarın yine gidebilir') : { ok: true }; },
  sellInvent(a, i) { const c = this.canSell(a, i); if (!c.ok) return c; const g = this.priceOf(i); a.last = this.day; (a.bought ??= []).push(i.key); this.gain('gold', g); this.shiftBond(a, 8); this.jealous(a, 8); this.say(`${ALLIES[a.id].name}, ${i.name} icadının sırrını ${g} altına aldı.`, 'good', ...this.placeOf('workshop')); return c; },
  /** Komşunun kendi icadı: her oyunda başka. */
  craftOf(a) { if (this.day < POLITICS.craft || a.taken) return null; const pick = (o, k) => { const l = Object.keys(o); return l[(Math.imul(this.seed ^ (a.id.length * 7919 + a.id.charCodeAt(0) * 131), k) >>> 9) % l.length]; }; const act = pick(ACTS, 2654435761), form = pick(FORMS, 1597334677); let power = pick(POWERS, 3812015801); if ((POWERS[power].never ?? []).includes(act)) power = 'spring'; const key = keyOf([act], power, form); return this.inv.list.some((i) => i.key === key) ? null : { key, name: inventName(key), price: POLITICS.price }; },
  gainCraft(a, c) { a.taken = true; this.inv.list.push({ id: this.nextId++, key: c.key, name: c.name, by: { id: 0, n: ALLIES[a.id].name }, day: this.day, lv: 1, grade: 1.1, quirks: [], how: 'trade', parents: null, ask: null, kills: 0, wise: 0 }); this.learnPairs(c.key); },
  canBuyCraft(a) { const c = this.craftOf(a); return !c ? no('Satacak icatları yok') : a.bond < POLITICS.envy ? no(`Dostluk ${POLITICS.envy} olunca`) : this.res.gold < c.price ? no('Altın yetmiyor') : { ok: true, c }; },
  buyCraft(a) { const q = this.canBuyCraft(a); if (!q.ok) return q; this.res.gold -= q.c.price; this.gainCraft(a, q.c); this.shiftBond(a, 5); this.say(`${ALLIES[a.id].name} size ${q.c.name} icadını öğretti.`, 'good', ...this.placeOf()); return q; },
  canSteal(a) { const c = this.craftOf(a); return !c ? no('Çalınacak icatları yok') : a.last === this.day ? no('Bugün ulak yolda, yarın yine gidebilir') : { ok: true, c }; },
  stealCraft(a) {
    const q = this.canSteal(a); if (!q.ok) return q; a.last = this.day; const won = this.drand() < POLITICS.steal, seen = !won || this.drand() < 0.3; if (won) this.gainCraft(a, q.c); if (seen) { this.shiftBond(a, -30); this.swayKarma(-5); }
    this.say(won ? `Casusun ${q.c.name} icadının çizimini getirdi.${seen ? ' Ama onu gördüler!' : ' Kimse fark etmedi.'}` : `Casusun ${ALLIES[a.id].name} köyünde yakalandı, eli boş döndü.`, won ? 'good' : 'critical', ...this.placeOf()); return { ok: true, won, seen };
  },

  // ---------- sabah ----------
  politicsDawn() {
    this.raidDawn(); if (this.over || this.day < POLITICS.from) return;
    for (const a of this.allies) if (a.bond > 0 && a.bond < 80 && !a.pact && this.day - Math.max(a.last, POLITICS.from) >= POLITICS.forget && this.day % 2 === 0) a.bond--; else if (a.bond < 0 && this.day % 2 === 0) a.bond++;
    const fine = this.allies.filter((a) => a.bond >= 0 && !this.campOf(a.id)?.lost), one = (l) => l[Math.floor(this.drand() * l.length)];
    if (fine.length && this.day - this.pol.last >= POLITICS.gap && this.drand() < 0.6) {
      const a = one(fine), c = this.sendCaravan(a); if (c) { this.pol.last = this.day; if (this.drand() < POLITICS.bandits) this.askPlayer({ kind: 'Road', title: `${ALLIES[a.id].name} kervanının yolunda haydut var`, text: 'Kervan köye doğru yürüyor. Bekçilerin yetişirse yük sağlam gelir.', data: { id: c.id, ally: a.id }, x: c.x, y: c.y, till: 22, opts: [{ label: 'Bekçi yolla', need: 'hasSpareGuard', why: 'Boşta bekçi yok', note: 'Yol temizlenir, dostluk artar' }, { label: 'Karışma', note: 'Büyük olasılıkla soyulurlar' }] }); else this.say(`${ALLIES[a.id].name} köyünden bir kervan yola çıktı.`, 'info', c.x, c.y); }
    } else if (fine.length && this.day - this.pol.asked >= POLITICS.help && this.drand() < 0.4) this.askHelp(one(fine));
    const foe = this.allies.filter((a) => a.bond <= POLITICS.war && !this.campOf(a.id)?.lost); if (foe.length && !this.isGreat() && this.drand() < 0.5) { this.pol.raid = one(foe).id; this.say(`${ALLIES[this.pol.raid].name} savaşçı topluyor, bu gece akın var. Altınla barışabilirsin.`, 'critical', ...this.placeOf()); }
  },
};
