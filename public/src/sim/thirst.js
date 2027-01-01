// Köylünün susuzluğu: v.water 1 (kanmış) – 0 (dili damağı kurumuş). Çeşmeden, fıçıdan, tatlı su kıyısından ya da ateşin başındaki küpten içer.
// this.jug: küpteki içim sayısı; işi olan biri (saka) sabah doldurur. Bir birim çeşme suyu DRINK.per kişiyi doyurur. Yöntemler World sınıfına eklenir (world.js sonu).
import { DRINK, WITS } from './data.js';
import { FLOW } from './water.js';
import { rectDist } from './path.js';

const DRY = new Set(['scout', 'barter', 'heal']); // bu işler su molası için bölünmez; heybesinde suyu vardır

export const Thirst = {
  get jugCap() { return Math.round(DRINK.jug + this.adults.length * DRINK.head); },
  /** Susayan mı? Bekçinin matarası, çocuğun evde suyu vardır. */
  drinks(v) { return !!v.skill && !v.guard && !v.away && !this.isChild(v); },
  waterOf(v) { return v.water ?? 1; },
  parched(v) { return v.water !== undefined && v.water <= 0; },
  /** Kanmış köylü biraz canlı, susuz kalan yavaş çalışır. */
  waterFx(v) { const n = this.waterOf(v); return n <= 0 ? DRINK.weak : n > DRINK.fresh ? DRINK.lively : 1; },
  /** İçinde su olan çeşme ya da fıçı. */
  wet(b) { return !!b.built && !!FLOW.hold[b.type] && (b.water ?? this.holdOf(b)) >= 1 / DRINK.per; },
  get taps() { return this.buildings.filter((b) => this.wet(b)); },
  drawFrom(b, n = 1) { if (FLOW.hold[b?.type]) b.water = Math.max(0, (b.water ?? this.holdOf(b)) - n / DRINK.per); },

  // ---------- susamak ----------
  thirstTick() {
    const c = this.center; if (c && this.jug < this.jugCap) { const q = this.taps.find((b) => rectDist(b.x, b.y, c) <= 2); if (q) { this.drawFrom(q); this.jug = Math.min(this.jugCap, this.jug + 1); } } // çeşme ateşin dibindeyse küp boş kalmaz
    const hot = this.season.id === 'summer' ? DRINK.hot : this.season.id === 'winter' ? DRINK.cool : 1, dry = this.happening('drought') ? DRINK.drought : 1;
    for (const v of this.villagers) {
      if (!this.drinks(v)) { if (v.water !== undefined) { delete v.water; v.sip = null; } continue; }
      if (v.inside && !v.job) continue; const was = this.waterOf(v); v.water = Math.max(v.under ? DRINK.flask : 0, was - (hot * dry * (v.working ? DRINK.toil : 1)) / DRINK.last);
      if (was > 0 && v.water <= 0) { this.suffer(v, 'thirst', DRINK.woe); v.sour = (v.sour ?? 0) + 1; }
    }
  },
  /** Köylüye en yakın su: küp, çeşme, fıçı ya da kıyı. */
  waterFor(v) {
    const x = Math.floor(v.x), y = Math.floor(v.y), c = this.center, safe = (q) => !this.raiders.some((e) => Math.hypot(e.x - q.x, e.y - q.y) < WITS.avoid); let best = null, top = DRINK.far;
    const see = (q, d) => { if (d < top && safe(q) && this.canReach(v, q)) { top = d; best = q; } };
    if (c && this.jug >= 1) see(c, rectDist(x, y, c)); for (const b of this.taps) see(b, rectDist(x, y, b));
    if (top > 3) { const s = this.shoreBy(x, y); if (s) see(s, s.d); } return best && { x: best.x, y: best.y, w: best.w, h: best.h, id: best.id ?? 0 };
  },
  /** Su molası: true dönerse köylü bu adımda suya gidiyor ya da içiyor. İşi bekler, bırakılmaz. */
  thirstStep(v, dt) {
    if (!v.sip) {
      if (this.waterOf(v) > DRINK.want || v.carry || this.phase === 'night' || !this.drinks(v) || DRY.has(v.job?.kind) || (v.nosip ?? 0) > this.now) return false;
      if (!(v.sip = this.waterFor(v))) { v.nosip = this.now + DRINK.retry; return false; } v.path = null; v.sipT = 0;
    }
    const q = v.sip, b = q.id && this.byId.get(q.id); if (q.id && !(b?.type === 'center' ? this.jug >= 1 : b && this.wet(b))) { v.sip = null; v.path = null; return false; }
    const r = this.goTo(v, q, dt); if (r === 'blocked') { v.sip = null; v.path = null; v.nosip = this.now + DRINK.retry; return false; } if (r !== 'there') return true;
    v.face = q.x + q.w / 2 < v.x ? -1 : 1; v.sipT += dt; if (v.sipT < DRINK.time) return true;
    this.quench(v, b); v.sip = null; v.path = null; return true;
  },
  quench(v, b) {
    if (b?.type === 'center') this.jug--; else if (b) this.drawFrom(b); v.water = 1; this.emit({ type: 'sip', x: v.x, y: v.y });
    const o = this.villagers.find((q) => q !== v && this.drinks(q) && !q.inside && Math.hypot(q.x - v.x, q.y - v.y) < DRINK.ear); if (o) this.moment(v, o, 'tap'); // çeşme başı
  },
  /** Yükünü bıraktığı yerde su varsa ayaküstü içer; bunun için ayrıca yürümez. */
  sipBy(v, depot) {
    if (this.waterOf(v) > DRINK.pass || !this.drinks(v)) return; if (depot.type === 'center' && this.jug >= 1) return this.quench(v, depot);
    const b = this.taps.find((q) => rectDist(q.x, q.y, depot) <= DRINK.by); if (b) this.quench(v, b);
  },

  // ---------- küp ve saka ----------
  jugJob(v, ok) {
    const c = this.center; if (!c || this.phase !== 'day' || this.adults.length < DRINK.from || this.jug > this.jugCap * DRINK.low || !ok('jug') || !this.jugTurn(v) || this.villagers.some((o) => o !== v && o.job?.act === 'jug')) return null;
    const from = this.waterNear(c); if (!from || !this.canReach(v, from) || rectDist(from.x, from.y, c) <= 2) return null; return { kind: 'food', id: c.id, act: 'jug', from: { x: from.x, y: from.y, w: 1, h: 1, id: from.id ?? 0 } };
  },
  jugWork(v, j, dt) {
    const c = this.center, q = j.from.id ? this.byId.get(j.from.id) : null; if (!c || (!j.full && j.from.id && !(q && this.wet(q)))) return this.dropJob(v);
    const r = this.goTo(v, j.full ? c : j.from, dt); if (r === 'blocked') { this.unreachable.set('jug', this.now + 30); return this.dropJob(v); } if (r !== 'there') return;
    v.working = true; j.t += dt; if (j.t < (j.full ? 1 : DRINK.fill)) return; j.t = 0; v.path = null; v.goal = null; const load = DRINK.load * (this.knows('water') ? 2 : 1);
    if (!j.full) { j.full = q ? Math.min(load, Math.floor((q.water ?? this.holdOf(q)) * DRINK.per)) : load; if (q) this.drawFrom(q, j.full); v.water = 1; return this.emit({ type: 'fish', x: j.from.x + 0.5, y: j.from.y + 0.5 }); }
    this.jug = Math.min(this.jugCap, this.jug + j.full); this.deed('food', 1, v); this.emit({ type: 'fish', x: v.x, y: v.y }); j.full = 0; if (this.jug > this.jugCap - 2) this.dropJob(v);
  },
  /** Sabah: evinde su olan herkes güne kanmış başlar. Çok kişi susuz kaldıysa köyün keyfi kaçar. */
  thirstDawn() {
    const all = this.villagers.filter((v) => this.drinks(v)), sour = all.filter((v) => v.sour).length, c = this.center, near = this.jug >= 1 || this.taps.length || (c && this.shoreBy(c.x, c.y));
    for (const v of all) { v.water = near ? 1 : Math.max(this.waterOf(v), 0.4); delete v.sour; v.sip = null; }
    if (sour >= Math.max(3, all.length * DRINK.many)) { this.mood(-DRINK.mood); this.say(`Dün ${sour} köylü çalışırken susuz kaldı. İş yerlerinin yakınına Çeşme ya da Yağmur Fıçısı kur.`, 'warning', ...this.placeOf()); }
  },
  /** Köylü panelinin satırı; susuz değilse null. */
  thirstLine(v) { if (!this.drinks(v)) return null; const n = this.waterOf(v); return v.sip ? 'Su içmeye gidiyor.' : n <= 0 ? 'Susuz kaldı: yavaş çalışıyor. Yakınında su yok.' : n < DRINK.want ? 'Susadı, elindekini bırakınca su içecek.' : null; },
  /** Suyu yakın çalışanların payı, 0–1. */
  get quenched() { const all = this.villagers.filter((v) => this.drinks(v)); return all.length ? all.filter((v) => this.waterOf(v) > 0).length / all.length : 1; },
  jugLines(b) { return b.type === 'center' ? [`Su küpü: ${Math.floor(this.jug)}/${this.jugCap} içim.${this.jug < 1 ? ' Boş, biri dolduracak.' : ''}`] : FLOW.hold[b.type] && b.built ? [`İçinde ${Math.floor((b.water ?? this.holdOf(b)) * DRINK.per)} içim su var.`] : []; },
};
