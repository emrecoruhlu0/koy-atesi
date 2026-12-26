// Gece vardiyası: fener ışığında çalışma, kurutma, evler ve akşam sohbeti.
import { USES, N, PUSH, NIGHT, CRAFT, BUILDINGS, FAMILY, TRADES, SKILL, SCHOOL, TAVERN, WELL } from './data.js';
import { rectDist } from './path.js';

const at = (x, y) => y * N + x;

export const Night = {
  /** Gece çalışılabilen aydınlık yerler. refreshLight çağırır. */
  refreshGlow() {
    this.glow = new Uint8Array(N * N);
    const put = (b, r) => this.eachTile(b.x + b.w / 2 - 0.5, b.y + b.h / 2 - 0.5, r, (i) => { this.glow[i] = 1; });
    for (const b of this.buildings) if (b.built) {
      const d = BUILDINGS[b.type];
      if (b.type === 'center') put(b, NIGHT.fire + b.lv - 1); else if (b.type === 'light') put(b, this.rangeOf('light', b.lv));
      else if (d.glow) put(b, d.glow); else if (d.housing || d.slots || d.depot) put(b, NIGHT.door);
    }
  },
  /** İşin yeri gece aydınlık mı? */
  nightSpot(j) {
    if (!j || j.wild || j.kind === 'barter' || j.kind === 'scout' || j.kind === 'herd') return false;
    const b = j.id && this.byId.get(j.id);
    return this.glow[b ? at(b.x + (b.w >> 1), b.y + (b.h >> 1)) : j.tile] === 1;
  },
  /** Bu köylü bu gece vardiyada mı? Uyku payı kalınca herkes yatar. */
  onVigil(v) {
    if (this.phase === 'day' || !this.vigil || v.guard || v.rest || v.sick || this.isChild(v) || this.isGreat() || v.nap > this.now) return false;
    if (NIGHT.modes[this.vigil].half && (v.id + this.day) % 2) return false;
    if (this.phase === 'dusk') return this.nightSpot(v.job); // aydınlıktaki işini bırakmadan geceye bağlar
    return this.phaseLeft > NIGHT.sleep;
  },
  get awake() { return this.phase === 'night' ? this.villagers.filter((v) => !v.guard && !v.inside && v.job).length : 0; },
  setVigil(i) { this.vigil = Math.max(0, Math.min(NIGHT.modes.length - 1, i)); },
  /** Atölyenin şimdi işleyeceği tarif. Sergi eti, et yoksa sebzeyi kurutur. */
  shopRecipe(b) {
    const c = CRAFT[b.type];
    if (!c.alt || (c.alt.tech && !this.knows(c.alt.tech))) return c;
    return [c, c.alt].find((q) => !this.recipeBlock(b, q)) ?? c;
  },
  recipeBlock(b, c) {
    if ((this.res[c.make[0]] ?? 0) >= this.cap) return 'full';
    if (c.most && !b.push && !b.first && this.res[c.make[0]] >= c.most) return 'ample'; // keten yalnız ihtiyaca yeter
    if (c.make[0] === 'coal' && !b.push && !b.first && this.res.coal >= USES.stock * 2) return 'ample'; // odunu boşuna yakmasın
    return [c.use, c.also].some((u) => u && this.res[u[0]] < u[1] + Math.max(this.keepOf(b), (c.keep ?? 0) * (c.tech ? this.cap : 0))) ? 'poor' : null;
  },
  nightPace(kind, b) { return this.phase === 'night' ? (b && NIGHT.shop[b.type]) || NIGHT.pace : 1; },

  // ---------- evler ----------
  residents(b) { return this.villagers.filter((v) => v.home === b.id); },
  /** Köylünün evi. Yoksa eşinin, ailesinin ya da en yakındaki boş yerin yanına yerleşir. */
  homeOf(v) {
    const ok = (b) => b?.built && BUILDINGS[b.type].housing, now = this.byId.get(v.home);
    if (ok(now)) return now;
    const homes = this.buildings.filter(ok), left = new Map(homes.map((b) => [b.id, this.perk(b, 'housing')]));
    for (const o of this.villagers) if (o !== v && left.has(o.home)) left.set(o.home, left.get(o.home) - 1);
    const kin = [v.mate, ...(this.tree[v.id]?.p ?? [])].map((id) => id && this.person(id)?.home);
    const free = homes.filter((b) => left.get(b.id) > 0);
    const b = kin.map((id) => free.find((q) => q.id === id)).find(Boolean) ?? this.nearest(v, free.filter((q) => q.type !== 'center')) ?? this.center;
    v.home = b?.id ?? 0;
    return b;
  },
  /** Akşam dönülecek ev; yolu kapalıysa ya da çok uzaksa en yakın sığınak seçilir. */
  ownHome(v) { const b = this.homeOf(v); return b && rectDist(Math.floor(v.x), Math.floor(v.y), b) < 40 && this.canReach(v, b) ? b : null; },
  /** Her sabah: ayrı düşen eşler ve çocuklar bir araya taşınır, köy ateşinde kalanlar boşalan evlere geçer. */
  settleHomes() {
    const room = (b) => this.perk(b, 'housing') - this.residents(b).length, move = (v, b) => { v.home = b.id; };
    for (const b of this.buildings) if (b.built && BUILDINGS[b.type].housing && b.type !== 'center') { const over = -room(b); if (over > 0) for (const v of this.residents(b).slice(-over)) v.home = 0; }
    for (const v of this.villagers) this.homeOf(v);
    for (const v of this.villagers) {
      const m = v.mate > v.id && this.person(v.mate);
      if (m && m.home !== v.home) { const a = this.byId.get(v.home), b = this.byId.get(m.home), nice = (q) => q && q.type !== 'center' && room(q) > 0; if (nice(a)) move(m, a); else if (nice(b)) move(v, b);
        else for (const [h, x] of [[a, m], [b, v]]) { const s = h && h.type !== 'center' && this.residents(h).find((o) => !o.mate && !this.isChild(o)); if (s) { s.home = x.home; x.home = h.id; break; } } } // bekâr komşu yer değiştirir
    }
    for (const v of this.villagers) if (this.isChild(v)) { const p = (this.tree[v.id]?.p ?? []).map((id) => this.person(id)).find((q) => q?.home && q.home !== v.home), h = p && this.byId.get(p.home); if (h && room(h) > 0) move(v, h); }
    for (const v of this.residents(this.center)) { const b = this.nearest(v, this.buildings.filter((q) => q.built && q.type !== 'center' && BUILDINGS[q.type].housing && room(q) > 0)); if (b) move(v, b); }
  },
  /** Evin yakınında çeşme varsa hastalık azalır. */
  hasWell(v) { const h = this.byId.get(v.home); return !!h && this.buildings.some((b) => b.type === 'well' && b.built && rectDist(h.x, h.y, b) <= WELL.reach); },

  // ---------- sabah hesabı ----------
  nightDawn() {
    const mode = NIGHT.modes[this.vigil], did = this.report.night = Object.fromEntries(Object.entries(this.stats.night ?? {}).map(([k, n]) => [k, Math.round(n)]).filter(([, n]) => n > 0));
    for (const v of this.villagers) { v.tired = !!mode.tired && (v.late ?? 0) > NIGHT.limit || (v.strain ?? 0) > PUSH.limit; v.late = 0; v.strain = 0; }
    if (mode.mood) this.mood(mode.mood);
    this.settleHomes(); this.evenings(); this.lessons();
    const joy = this.bloomJoy(); if (joy) this.mood(joy);
    if (Object.keys(did).length && !this.toldNight) { this.toldNight = 1; this.say('Gece vardiyası ilk işini bitirdi. İş önceliği kutusundan vardiyayı değiştirebilirsin.', 'good', ...this.placeOf('dryer', 'smokehouse', 'sawmill')); }
  },
  /** Köy Odası: uyumadan önce toplananlar ustaları dinler. */
  evenings() {
    const sat = this.hallDawn(); // gerçekten oturanlar; oda yeni kurulduysa tahmin
    const seats = this.buildings.reduce((s, b) => s + (b.type === 'tavern' && b.built ? this.perk(b, 'seats') : 0), 0);
    if (!seats) return;
    const guests = this.adults.filter((v) => !v.guard && !v.sick).sort((a, b) => a.id - b.id).slice(0, sat || seats), masters = {};
    for (const v of this.adults) for (const k in v.skill) masters[k] = Math.max(masters[k] ?? 0, this.rank(v, k));
    for (const v of guests) if (v.trade && masters[v.trade] > this.rank(v, v.trade)) this.train(v, v.trade, TAVERN.xp);
    this.mood(Math.min(TAVERN.most, 1 + Math.floor(guests.length / TAVERN.per)));
  },
  /** Okul: sırası olan çocuk her gün ders alır, büyüyünce işe hazır başlar. */
  lessons() {
    let desks = this.buildings.reduce((s, b) => s + (b.type === 'school' && b.built ? this.perk(b, 'desks') : 0), 0);
    for (const v of this.villagers) if (desks > 0 && this.isChild(v)) { desks--; v.lessons = (v.lessons ?? 0) + (this.skilled('teacher') ? 2 : 1); }
  },
  graduate(v) {
    if (!v.lessons) return;
    const best = Object.entries(v.skill).sort((a, b) => b[1] - a[1])[0]?.[0] ?? Object.keys(TRADES)[v.id % 5];
    v.skill[best] = Math.min(SKILL.xp[2], (v.skill[best] ?? 0) + v.lessons * SCHOOL.xp); delete v.lessons;
  },
};
