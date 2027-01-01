// Binaların içi: işi olmayan köylü gündüz hamama, pazara, okumaya girer; evlerin ve atölyelerin bir köşesine eşya konur.
// v.visit = { id, t }: girdiği bina ve kalacağı süre. b.furn = 'table': odadaki eşya. Eşyayı oyuncu ya da ev halkı seçer.
import { BUILDINGS, CRAFT } from './data.js';
import { rectDist } from './path.js';

export const VISIT = { most: 3, stay: 24, look: 2, near: 22, joy: 3 };
/** Gezilecek yerler ve orada ne yaptığı. */
export const VISITS = { bath: 'Yıkanıyor', market: 'Tezgâhlara bakıyor', theatre: 'Provayı izliyor', cinema: 'Film izliyor', library: 'Kitap karıştırıyor', shrine: 'Dua ediyor', smithy: 'Ustayı izliyor', bakery: 'Taze ekmek bekliyor', weaver: 'Dokumaya bakıyor', infirmary: 'Hasta dostunun başında' };
export const FURN = {
  table: { name: 'Uzun sofra', kind: 'home', cost: { wood: 18 }, desc: 'Ev halkı birlikte yer: her sabah birbirlerine biraz daha ısınırlar, küslükler erir.' },
  rug: { name: 'Yün kilim', kind: 'home', cost: { wool: 6 }, desc: 'Yorgun yatan dinlenmiş kalkar, ev halkının gönlü hoş olur.' },
  books: { name: 'Kitap rafı', kind: 'home', cost: { wood: 12, plank: 4 }, desc: 'Ev halkı bildiğini birbirine öğretir. Çözüm bilen artar, meclis daha iyi karar verir.' },
  stove: { name: 'Çini soba', kind: 'home', cost: { stone: 14, clay: 6 }, desc: 'Ev sıcak kalır, burada oturanlar üçte bir daha az hastalanır.' },
  bench: { name: 'Geniş tezgâh', kind: 'shop', cost: { wood: 16, plank: 4 }, desc: 'Burada çalışan %8 daha hızlı iş çıkarır.' },
  lamps: { name: 'Kandiller', kind: 'shop', cost: { stone: 8, cloth: 2 }, desc: 'Akşam ve gece burada çalışan %25 daha hızlı iş çıkarır.' },
  corner: { name: 'Çay köşesi', kind: 'shop', cost: { wood: 14 }, desc: 'Burada çalışanın gönlü hoş olur, arkadaşıyla arası düzelir.' },
};
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

export const Rooms = {
  /** Bu binaya hangi eşyalar konabilir? */
  furnFor(b) { const kind = BUILDINGS[b.type].housing && !['center', 'tavern', 'hotel'].includes(b.type) ? 'home' : CRAFT[b.type] ? 'shop' : null; return kind ? Object.keys(FURN).filter((k) => FURN[k].kind === kind) : []; },
  furnish(b, id, by) {
    const q = FURN[id]; if (!b?.built || !this.furnFor(b).includes(id)) return { ok: false, reason: 'Bu odaya konamaz' }; if (b.furn === id) return { ok: false, reason: 'Zaten burada' };
    for (const [k, n] of Object.entries(q.cost)) if ((this.res[k] ?? 0) < n) return { ok: false, reason: 'Malzeme yetmiyor' };
    this.unfurnish(b); for (const [k, n] of Object.entries(q.cost)) this.res[k] -= n; b.furn = id; b.furnBy = by?.id ?? 0; this.emit({ type: 'place', x: b.x + b.w / 2, y: b.y + b.h / 2 }); return { ok: true };
  },
  /** Eşya kalkar, malzemesi geri gelir. */
  unfurnish(b) { if (!b.furn) return; for (const [k, n] of Object.entries(FURN[b.furn].cost)) this.res[k] = Math.min(this.cap, (this.res[k] ?? 0) + n); b.furn = null; b.furnBy = 0; },

  /** Boşta kalan köylü yakındaki bir kapıdan içeri girer. */
  visitFor(v) {
    if (this.phase !== 'day' || v.guard || v.carry || v.sick || this.isChild(v) || (v.visited ?? -99) > this.now - 6) return null; let best = null, far = VISIT.near; const ill = this.palInBed(v), bed = ill && this.byId.get(ill.inside); if (bed && rectDist(Math.floor(v.x), Math.floor(v.y), bed) < VISIT.near && this.canReach(v, bed)) return { id: bed.id, t: VISIT.stay };
    for (const b of this.buildings) if (b.built && !b.off && VISITS[b.type] && b.type !== 'infirmary' && b.up === undefined && !(b.fire > 0)) { const d = rectDist(Math.floor(v.x), Math.floor(v.y), b); if (d < far && this.villagers.filter((o) => o.visit?.id === b.id).length < VISIT.most && this.canReach(v, b)) { far = d; best = b; } }
    return best && { id: best.id, t: VISIT.stay };
  },
  /** Gezmeye giden köylünün bir adımı. Bitirdiyse false döner ve iş arar. */
  strollIn(v, dt) {
    const b = this.byId.get(v.visit.id); if (!b?.built || b.off || b.fire > 0 || this.phase !== 'day') { v.visit = null; v.path = null; return false; }
    v.visit.t -= dt; if (v.visit.t < -20) { v.visit = null; v.path = null; return false; } const r = this.goTo(v, b, dt); if (r === 'there') { v.inside = b.id; v.path = null; v.visit.t = VISIT.stay; v.visit.look = VISIT.look; } else if (r === 'blocked') { v.visit = null; v.path = null; } return true;
  },
  /** İçerideyken iki saniyede bir iş arar; iş çıkınca ya da vakit dolunca çıkar. */
  visiting(v, dt, day) {
    const q = v.visit; q.t -= dt; q.look -= dt; let out = !day || this.phase !== 'day' || q.t <= 0 || v.guard || v.rest;
    if (!out && q.look <= 0) { q.look = VISIT.look; if (!(v.scare > this.now)) { this.pickJob(v); out = !!v.job; } }
    if (!out) return true; const b = this.byId.get(v.inside), m = this.mindOf(v); if (q.t <= 0) { m.joy = clamp(m.joy + VISIT.joy, 0, 100); if (m.now.idle) m.now.idle.n = Math.max(0, m.now.idle.n - 3); }
    if (q.t <= 0) this.visitDone(v, b); v.visit = null; v.visited = this.now; v.inside = 0; if (b) this.moveOut(v, b); return true;
  },

  furnPace(b) { return !b?.furn ? 1 : b.furn === 'bench' ? 1.08 : b.furn === 'lamps' && this.phase !== 'day' ? 1.25 : 1; },
  furnRisk(v) { return this.byId.get(v.home)?.furn === 'stove' ? 0.67 : 1; },
  /** Sabah: eşyalar işini görür; köy kendi karar veriyorsa bir ev kendine eşya seçer. */
  roomDawn() {
    for (const b of this.buildings) if (b.furn) {
      const at = FURN[b.furn].kind === 'home' ? this.residents(b) : this.adults.filter((v) => v.shop === b.id), grown = at.filter((v) => !this.isChild(v));
      if (b.furn === 'table' || b.furn === 'corner') for (const v of grown) { this.mindOf(v).joy = clamp(v.mind.joy + 2, 0, 100); for (const o of grown) if (o.id > v.id) this.lean(v, o, 5); }
      if (b.furn === 'rug') for (const v of grown) { v.tired = false; this.mindOf(v).joy = clamp(v.mind.joy + 3, 0, 100); }
      if (b.furn === 'books') for (const v of grown) { const o = grown[(grown.indexOf(v) + 1) % grown.length], m = this.mindOf(o).know, mine = this.mindOf(v).know, k = Object.keys(m).find((q) => (mine[q] ?? 0) < m[q]); if (k) mine[k] = (mine[k] ?? 0) + 1; }
    }
    if (this.circle.mode === 0 || this.day < 4 || this.day % 2) return;
    for (const b of this.buildings) if (b.built && !b.furn && this.furnFor(b).length) {
      const home = !!BUILDINGS[b.type].housing, who = home ? this.residents(b).filter((v) => !this.isChild(v)) : this.adults.filter((v) => v.shop === b.id); if (!who.length) continue;
      const foes = who.some((v) => who.some((o) => (v.mind?.trust[o.id] ?? 0) < -20)), ill = who.some((v) => v.sick), worn = who.some((v) => v.tired), want = home ? [ill && 'stove', foes && 'table', worn && 'rug', this.has('school') && 'books', ['table', 'rug', 'books', 'stove'][b.id % 4], 'table'] : [foes && 'corner', ['bench', 'corner', 'lamps'][b.id % 3], 'bench'];
      const id = want.find((k) => k && this.spare(FURN[k], true)); if (!id || !this.furnish(b, id, who[0]).ok) continue;
      for (const v of who) this.remember(v, `${home ? 'Evine' : 'İş yerine'} ${FURN[id].name.toLocaleLowerCase('tr')} koydu`); return;
    }
  },
};
