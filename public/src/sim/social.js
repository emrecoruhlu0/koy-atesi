// Köylüler arası bağlar: ortak hatıralar, dostluk basamakları, laf taşıma, ateş başı ve konukluk, hasta ziyareti, ekmek bölüşme, arabuluculuk, dost halkaları. Yöntemler World sınıfına eklenir (world.js sonu).
// v.mind.trust: kime ne kadar güvendiği (mind.js). v.mind.past: { kişi: { k: hatıra, day } }. v.eve: bu akşam ateş başındaki yeri { x, y, t }. v.guest: bu gece konuk olduğu ev.
// this.rings: [{ id, kind, ids, since }] dost halkaları.
import { BUILDINGS, TIME, VILLAGER } from './data.js';
import { SOCIAL, TIES, MOMENTS, RINGS, TALES } from './socialdata.js';
import { rectDist } from './path.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), GOOD = ['sworn', 'close', 'pal', 'known'];

export const Social = {
  urand() { return this.roll('sorng'); },
  // ---------- bağ ve hatıra ----------
  /** İki kişi arasındaki bağ: karşılıklı güven. */
  warmth(a, b) { return Math.min(this.trustOf(a, b), this.trustOf(b, a)); },
  tieOf(a, b) { const n = this.warmth(a, b); if (n <= TIES.feud.at) return 'feud'; if (n <= TIES.cold.at) return 'cold'; return GOOD.find((k) => n >= TIES[k].at) ?? null; },
  /** Birlikte yaşanan bir şey: güveni değiştirir, ağır basanı akılda kalır. */
  moment(a, b, k) {
    if (!a || !b || a === b || this.isChild(a) || this.isChild(b)) return; const d = MOMENTS[k];
    for (const [p, q] of [[a, b], [b, a]]) { this.lean(p, q, d.n); const past = (this.mindOf(p).past ??= {}), old = past[q.id]; if (!old || Math.abs(d.n) >= Math.abs(MOMENTS[old.k].n) * (this.day - old.day > 8 ? 0.4 : 1)) past[q.id] = { k, day: this.day }; }
    if (d.n > 0) { const m = this.mindOf(a), o = this.mindOf(b); m.met = o.met = this.day; }
  },
  /** Kişinin bağları, en güçlüden zayıfa: [{ o, tie, n, past }]. Eşi ve çocukları sayılmaz. */
  tiesOf(v) {
    const out = []; for (const id in v.mind?.trust ?? {}) { const o = this.person(+id); if (!o || o === v || o.id === v.mate || this.isChild(o)) continue; const tie = this.tieOf(v, o); if (tie && tie !== 'known') out.push({ o, tie, n: this.warmth(v, o), past: v.mind.past?.[id] }); }
    return out.sort((p, q) => Math.abs(q.n) - Math.abs(p.n) || p.o.id - q.o.id);
  },
  friends(v, least = TIES.pal.at) { return this.tiesOf(v).filter((q) => q.n >= least).map((q) => q.o); },
  /** Yan yana duran iki dost üçüncüsünden söz eder: dinleyen de ona yaklaşır ya da soğur. */
  gossip(a, b) {
    if (this.urand() >= SOCIAL.gossip) return null; const list = Object.entries(a.mind.trust).filter(([id, n]) => Math.abs(n) >= 25 && +id !== b.id).sort((p, q) => Math.abs(q[1]) - Math.abs(p[1]) || p[0] - q[0]).slice(0, 4); if (!list.length) return null;
    const [id, n] = list[Math.floor(this.urand() * list.length)], o = this.person(+id); if (!o || this.isChild(o)) return null; this.lean(b, o, n * SOCIAL.hear); const say = TALES[n > 0 ? 'praise' : 'blame']; return say[Math.floor(this.urand() * say.length)].replace('{o}', o.name);
  },

  // ---------- akşam ----------
  /** Akşamüstü: evi yakın olanlar ateş başına oturur, birkaç kişi dostuna konuk gider. Yalnızlar önce çağrılır. */
  socialDusk() {
    for (const v of this.villagers) { delete v.eve; v.guest = 0; } const c = this.center; if (!c || this.raiders.some((e) => Math.hypot(e.x - c.x, e.y - c.y) < SOCIAL.calm) || this.sky === 'blizzard') return;
    const free = this.adults.filter((v) => !v.guard && !v.sick && !v.rest && !v.away && !v.under && v.hallDay !== this.day && v.job?.kind !== 'scout' && !(v.scare > this.now)), homeOf = (v) => this.ownHome(v) ?? c;
    const lonely = (v) => (this.friends(v).length ? 1 : 0), near = free.filter((v) => rectDist(c.x + 1, c.y + 1, homeOf(v)) <= SOCIAL.home && Math.hypot(v.x - c.x - 1.5, v.y - c.y - 1.5) <= SOCIAL.home * 1.6).sort((p, q) => lonely(p) - lonely(q) || ((p.id * 7 + this.day * 13) % 31) - ((q.id * 7 + this.day * 13) % 31) || p.id - q.id);
    const seats = []; for (let i = 0; i < SOCIAL.seats + 3; i++) { const a = (i / (SOCIAL.seats + 3)) * Math.PI * 2 + 0.4, x = Math.floor(c.x + c.w / 2 + Math.cos(a) * SOCIAL.ring), y = Math.floor(c.y + c.h / 2 + Math.sin(a) * SOCIAL.ring), i2 = y * this.size + x; if (this.walkCost(i2) < Infinity && !this.bmap[i2] && !seats.some((s) => s.x === x && s.y === y)) seats.push({ x, y }); }
    const call = []; for (const v of near) { if (call.length >= Math.min(SOCIAL.seats, seats.length, Math.ceil(this.adults.length / 3))) break; if (call.includes(v)) continue; call.push(v); const r = this.ringOf(v), pal = (r ? r.ids.map((id) => this.person(id)) : this.friends(v)).find((o) => o && near.includes(o) && !call.includes(o)); if (pal && call.length < seats.length) call.push(pal); } // dostlar yan yana
    if (call.length >= 2) call.forEach((v, i) => { v.eve = { x: seats[i].x, y: seats[i].y, t: 0 }; v.off = this.day; });
    const room = Math.floor(free.length * SOCIAL.guest); let n = 0; for (const v of free) {
      if (n >= room) break; if (v.eve || (v.id + this.day) % 3) continue; const home = this.ownHome(v); if (!home) continue;
      const o = this.friends(v).find((q) => !q.guard && !q.guest && q.home && q.home !== v.home && this.byId.get(q.home)?.built && BUILDINGS[this.byId.get(q.home).type].housing && rectDist(home.x, home.y, this.byId.get(q.home)) <= SOCIAL.road); if (o) { v.guest = o.home; n++; }
    }
  },
  /** Bu gece yatacağı konuk evi; yoksa null. */
  guestHome(v) { const b = v.guest && this.phase !== 'day' && !v.rest && !v.sick ? this.byId.get(v.guest) : null; return b?.built && !(b.fire > 0) && this.canReach(v, b) ? b : null; },
  /** Ateş başında oturan köylünün bir adımı; kalkma vakti gelince false. */
  sitByFire(v, dt) {
    const q = v.eve; if (!q || this.phase !== 'dusk' || v.rest || v.carry || v.scare > this.now) { if (q) this.leaveFire(v); return false; }
    const home = this.ownHome(v) ?? this.center, way = rectDist(Math.floor(v.x), Math.floor(v.y), home) / (VILLAGER.speed * this.paceOf(v)); if (this.phaseLeft < way * 1.25 + 2) { this.leaveFire(v); return false; }
    if (v.job) this.dropJob(v); const r = this.goTo(v, { x: q.x, y: q.y, w: 1, h: 1 }, dt); if (r === 'blocked') { delete v.eve; return false; } if (r === 'there') { q.t += dt; q.on = 1; v.face = q.x + 0.5 < this.center.x + 1.5 ? 1 : -1; } return true;
  },
  leaveFire(v) {
    const q = v.eve; delete v.eve; v.path = null; if (!(q.t >= SOCIAL.stay)) return; const m = this.mindOf(v); m.joy = clamp(m.joy + SOCIAL.joy, 0, 100); m.met = this.day;
    const by = this.adults.filter((o) => o !== v && o.eve?.on).sort((a, b) => Math.hypot(a.x - v.x, a.y - v.y) - Math.hypot(b.x - v.x, b.y - v.y) || a.id - b.id).slice(0, 2); for (const o of by) this.moment(v, o, 'hearth');
  },
  get sitters() { return this.adults.filter((v) => v.eve?.on); },

  // ---------- gün içinde ----------
  socialTick() {
    if (this.phase === 'dusk' && this.now >= (this.taleT ?? 0)) { const s = this.sitters; if (s.length > 1) { this.taleT = this.now + 3.5; const v = s[Math.floor(this.urand() * s.length)], t = TALES.hearth; v.words = { t: t[Math.floor(this.urand() * t.length)], until: this.now + 3 }; this.emit({ type: 'chat', x: v.x, y: v.y }); } }
    for (const r of this.rings) { const on = r.ids.map((id) => this.person(id)).filter((v) => v?.working); for (const v of on) if (on.some((o) => o !== v && Math.hypot(o.x - v.x, o.y - v.y) <= SOCIAL.near)) v.team = this.now + 1.5; }
  },
  /** Halkasından biriyle yan yana çalışan hızlanır. */
  teamFx(v) { return v.team > this.now ? SOCIAL.team : 1; },
  /** Hasta yatan dostu. */
  palInBed(v) { if (!v.mind) return null; let best = null, top = TIES.pal.at; for (const o of this.villagers) { if (!o.sick || o === v || this.byId.get(o.inside)?.type !== 'infirmary') continue; const n = o.id === v.mate ? 100 : this.warmth(v, o); if (n >= top && (v.mind.past?.[o.id]?.k !== 'bed' || v.mind.past[o.id].day < this.day)) { top = n; best = o; } } return best; },
  /** Ziyaret bitti: hastanın yüzü güler, daha çabuk iyileşir. */
  visitDone(v, b) { if (b?.type !== 'infirmary') return; const o = this.palInBed(v); if (!o || o.inside !== b.id) return; o.cure = (o.cure ?? 0) + SOCIAL.heal; this.moment(v, o, 'bed'); this.remember(o, `${this.tag(v)} hasta yatağında onu ziyaret etti`); },
  /** Yangını birlikte söndürenler. */
  firemates(b) { const on = this.adults.filter((v) => v.job?.id === b.id); for (let i = 1; i < on.length && i < 4; i++) this.moment(on[0], on[i], 'fire'); },
  /** İkinci gece de aç kalan için bir dostu kendi payından verir. */
  shareBread() {
    for (const v of this.villagers) if (v.hungry > 1 && !this.isChild(v)) { const o = this.friends(v, this.custom('pot') ? TIES.known.at : TIES.pal.at).find((q) => !q.hungry && !q.guard); if (!o) continue; v.hungry = 1; o.hungry = 1; this.moment(v, o, 'bread'); this.remember(v, `${this.tag(o)} aç kaldığı gece ekmeğini onunla bölüştü`); }
  },
  /** Ölenin dostları yas tutar, birbirine yaklaşır. */
  friendsMourn(dead) {
    const sad = this.adults.filter((o) => o !== dead && o.hp > 0 && o.id !== dead.mate && this.trustOf(o, dead) >= TIES.close.at); for (const o of sad) o.grief = Math.max(o.grief ?? 0, this.day + 1); for (let i = 1; i < sad.length && i < 4; i++) this.moment(sad[0], sad[i], 'mourn');
    for (const r of this.rings) r.ids = r.ids.filter((id) => id !== dead.id);
  },

  // ---------- sabah ----------
  socialDawn() {
    for (const v of this.adults) { const h = v.guest && this.byId.get(v.guest); if (h && v.inside === h.id) { for (const o of this.residents(h).filter((q) => !this.isChild(q)).slice(0, 2)) this.moment(v, o, 'guest'); const m = this.mindOf(v); m.joy = clamp(m.joy + SOCIAL.joy, 0, 100); } v.guest = 0; delete v.eve; }
    for (const v of this.adults) { const past = v.mind?.past; if (past) for (const id in past) if (!this.person(+id)) delete past[id]; }
    this.mediate(); this.tieNews(); if (this.day % SOCIAL.every === 0) this.gatherRings();
  },
  /** İki küsün ortak dostu araya girer. */
  mediate() {
    for (const a of this.adults) for (const id in a.mind?.trust ?? {}) {
      if (a.mind.trust[id] > TIES.cold.at || +id === a.mate) continue; const b = this.person(+id); if (!b || this.isChild(b)) continue; const o = this.friends(a).find((q) => q !== b && this.warmth(q, b) >= TIES.pal.at); if (!o || this.urand() >= SOCIAL.peace) continue;
      this.moment(a, b, 'peace'); o.mind.stand = Math.min(6, (o.mind.stand ?? 0) + 0.5); this.remember(a, `${this.tag(o)} araya girdi, ${this.tag(b)} ile barıştı`); this.say(`${this.tag(o)} araya girdi: ${this.tag(a)} ile ${this.tag(b)} barıştı.`, 'good', o.x, o.y); return;
    }
  },
  /** Can dostu ya da hasım olanlar bir kez haber olur. */
  tieNews() {
    for (const v of this.adults) for (const { o, tie } of this.tiesOf(v)) {
      if (v.id > o.id || (tie !== 'sworn' && tie !== 'feud')) continue; const m = this.mindOf(v), key = `${o.id}`; if ((m.news ??= {})[key] === tie) continue; m.news[key] = tie;
      this.remember(v, tie === 'sworn' ? `${this.tag(o)} ile can dostu oldu` : `${this.tag(o)} ile hasım oldu`); this.remember(o, tie === 'sworn' ? `${this.tag(v)} ile can dostu oldu` : `${this.tag(v)} ile hasım oldu`);
    }
  },
  ringOf(v) { return this.rings.find((r) => r.ids.includes(v.id)) ?? null; },
  /** Halkalar: soğuyan ayrılır, birbirine güvenen üç kişi yeni halka kurar, halkaya yakın olan katılır. */
  gatherRings() {
    const warm = (v, ids, least) => { const l = ids.filter((id) => id !== v.id).map((id) => this.person(id)).filter(Boolean); return l.length > 0 && l.reduce((s, o) => s + this.warmth(v, o), 0) / l.length >= least; };
    for (const r of this.rings) r.ids = r.ids.filter((id) => { const v = this.person(id); return v && !v.away && warm(v, r.ids, SOCIAL.keep); }); this.rings = this.rings.filter((r) => r.ids.length >= 3);
    for (const v of this.adults) if (!this.ringOf(v)) for (const r of this.rings) if (r.ids.length < SOCIAL.size && warm(v, r.ids, SOCIAL.form)) { r.ids.push(v.id); this.remember(v, `${RINGS[r.kind].name} halkasına katıldı`); break; }
    for (const v of this.adults) {
      if (this.ringOf(v)) continue; const ids = [v.id]; for (const o of this.friends(v)) if (ids.length < SOCIAL.size && !this.ringOf(o) && ids.every((id) => this.warmth(this.person(id), o) >= SOCIAL.keep) && warm(o, ids, SOCIAL.form)) ids.push(o.id); if (ids.length < 3) continue;
      const r = { id: this.nextId++, kind: this.ringKind(ids), ids, since: this.day }; this.rings.push(r); for (const id of ids) this.remember(this.person(id), `${RINGS[r.kind].name} halkasını kurdu`);
      this.say(`${ids.slice(0, 3).map((id) => this.tag(this.person(id))).join(', ')}${ids.length > 3 ? ` ve ${ids.length - 3} kişi` : ''} dost halkası kurdu: ${RINGS[r.kind].name}.`, 'good', v.x, v.y); if (this.rings.length === 1) this.chronicle(`Köyün ilk dost halkası kuruldu: ${RINGS[r.kind].name}.`, 'mood'); return;
    }
  },
  ringKind(ids) {
    const all = ids.map((id) => this.person(id)), used = new Set(this.rings.map((r) => r.kind)), count = (f) => { const n = {}; for (const v of all) { const k = f(v); if (k && RINGS[k] && !used.has(k)) n[k] = (n[k] ?? 0) + 1; } return Object.entries(n).sort((p, q) => q[1] - p[1] || (p[0] < q[0] ? -1 : 1))[0]; };
    const job = count((v) => v.last), trait = count((v) => v.trait); return job && job[1] * 2 > all.length ? job[0] : trait && trait[1] > 1 ? trait[0] : job ? job[0] : 'hearth';
  },
  /** Halkanın sözü en çok dinleneni. */
  ringHead(r) { return r.ids.map((id) => this.person(id)).filter(Boolean).sort((p, q) => (q.mind?.stand ?? 0) - (p.mind?.stand ?? 0) || p.born - q.born || p.id - q.id)[0]; },
  /** Evlenirken gönül de sayılır: adaylar içinde en çok güvendiği. */
  sweetheart(a, fit) { const best = fit.filter((b) => this.warmth(a, b) >= TIES.known.at).sort((p, q) => this.warmth(a, q) - this.warmth(a, p) || p.id - q.id)[0]; return best && this.urand() < SOCIAL.wed ? best : null; },

  /** Kişi kartı satırları. */
  socialLines(v) {
    if (!v.mind || this.isChild(v)) return []; const r = this.ringOf(v), list = this.tiesOf(v), out = [];
    for (const { o, tie, past } of [...list.filter((q) => q.n > 0).slice(0, 2), ...list.filter((q) => q.n < 0).slice(0, 1)]) out.push(`${TIES[tie].name}: ${o.name}.${past ? ` ${MOMENTS[past.k].text}` : ''}`); if (r) out.push(`${RINGS[r.kind].name} halkasından. ${RINGS[r.kind].text}`); return out;
  },
  /** Akşam ne yapıyor? Söylenecek bir şey yoksa null. */
  eveWord(v) { const h = this.guestHome(v); return v.eve ? (v.eve.on ? 'Ateş başında oturuyor' : 'Ateş başına gidiyor') : h ? (v.inside === h.id ? 'Dostunun evinde konuk' : 'Dostuna konuk gidiyor') : null; },

  /** Köyün bağ haritası: { folk, ties: [{ a, b, n, tie }], rings, lonely }. */
  socialMap() {
    const folk = this.adults.filter((v) => !v.away), ties = []; for (const v of folk) for (const { o, tie, n } of this.tiesOf(v)) if (v.id < o.id) ties.push({ a: v.id, b: o.id, n, tie }); for (const v of folk) if (v.mate > v.id && this.person(v.mate)) ties.push({ a: v.id, b: v.mate, n: 100, tie: 'mate' });
    const has = new Set(ties.filter((t) => t.n > 0).flatMap((t) => [t.a, t.b])); return { folk, ties, rings: this.rings, lonely: folk.filter((v) => !has.has(v.id)) };
  },
};
