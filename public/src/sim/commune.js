// Komün düzeni: günün ortak hedefi, nöbet sırası (saka, aşçı, çocuk bakıcısı), işe ve dosta yakın ev değişimi, köyün birliği. Yöntemler World sınıfına eklenir (world.js sonu).
// this.commune = { plan: { k, need, got, by, day, done }, streak, best, tally: { iş: bugünkü miktar }, last: { iş: dünkü }, rota: { water, cook, care }, turns: { kişi: kaç kez }, cooked: aşın piştiği gün, unity: 0–100, parts, moved }.
// v.spot = { x, y, n }: gün boyu çalıştığı yerin ortalaması; ev değişimi buna bakar. Çocukta v.cared: kaç gün bakıcıyla geçirdiği.
import { BUILDINGS, COMMUNE, FOODS, TIME, WITS } from './data.js';
import { rectDist } from './path.js';
import { TIES } from './socialdata.js';

const clamp = (n, a, b) => Math.max(a, Math.min(b, n)), KINDS = Object.keys(COMMUNE.goals);
export const freshCommune = () => ({ plan: null, streak: 0, best: 0, tally: {}, last: {}, rota: {}, turns: {}, cooked: 0, unity: 50, parts: {}, moved: null });

export const Communes = {
  // ---------- günün hedefi ----------
  /** Yapılan iş hedefe sayılır: k odun, taş, yemek ya da biten bina. */
  tallyDeed(k, n) {
    const c = this.commune, kind = k in FOODS ? 'food' : k; if (!c || !KINDS.includes(kind)) return; c.tally[kind] = (c.tally[kind] ?? 0) + n; const p = c.plan;
    if (p && !p.done && p.day === this.day && p.k === kind && (p.got += n) >= p.need) this.planDone(p);
  },
  planDone(p) {
    const c = this.commune; p.done = 1; c.streak++; c.best = Math.max(c.best, c.streak); this.mood(COMMUNE.mood); for (const v of this.adults) { const m = this.mindOf(v); m.joy = clamp(m.joy + COMMUNE.joy, 0, 100); }
    const t = COMMUNE.goals[p.k].name; this.say(c.streak > 1 ? `Köy günün hedefini tutturdu: ${t}. Üst üste ${c.streak}. gün.` : `Köy günün hedefini tutturdu: ${t}.`, 'good', ...this.placeOf());
  },
  /** Ne kadar lazım? Büyük sayı önce gelir. */
  goalNeed(k) {
    const r = this.res, cap = this.cap, days = this.meals / Math.max(1, this.dinner), sites = this.siteLoad();
    return k === 'food' ? (days < 1.5 ? 3 : days < 3 ? 1.6 : days < 6 ? 0.9 : 0.3) : k === 'build' ? (sites ? 0.8 + Math.min(1.2, sites * 0.25) : 0) : 1.4 - (r[k] / cap) * 2;
  },
  /** Hedef: dünkünün biraz üstü, en az kişi başına bir pay. */
  goalSize(k) { const g = COMMUNE.goals[k], n = this.adults.length, was = this.commune.last[k] ?? 0; return k === 'build' ? Math.max(1, Math.min(Math.ceil(this.siteLoad()), Math.round(n / g.per))) : Math.round(clamp(was * COMMUNE.stretch, n * g.per, n * g.per * 4)); },
  choosePlan() {
    const c = this.commune; if (this.adults.length < COMMUNE.from || this.day < 2) return (c.plan = null); const same = c.plan?.k, k = KINDS.filter((q) => this.priority[q] > 0).sort((p, q) => this.goalNeed(q) * (q === same ? 0.85 : 1) - this.goalNeed(p) * (p === same ? 0.85 : 1) || (p < q ? -1 : 1))[0]; if (!k) return (c.plan = null);
    c.plan = { k, need: this.goalSize(k), got: 0, by: this.circle?.speaker ?? 0, day: this.day };
  },
  /** Oyuncu sabah hedefi değiştirebilir; yapılan iş sayılır. */
  setPlan(k) {
    const c = this.commune, no = (reason) => ({ ok: false, reason }); if (!COMMUNE.goals[k]) return no('Böyle bir hedef yok'); if (this.adults.length < COMMUNE.from) return no(`En az ${COMMUNE.from} yetişkin gerekir`); if (c.plan?.done) return no('Bugünün hedefi tutturuldu'); if (this.phase !== 'day' || this.clock > COMMUNE.late) return no('Hedef yalnız sabah değişir'); if (!this.priority[k]) return no('Bu işin önceliği kapalı');
    c.plan = { k, need: this.goalSize(k), got: 0, by: 0, day: this.day }; this.tallyDeed(k, 0); const had = c.tally[k] ?? 0; c.plan.got = had; if (had >= c.plan.need) this.planDone(c.plan); return { ok: true };
  },
  /** Ortak hedefte çalışan hızlanır; birlik güçlüyse herkes biraz. */
  communeFx(j) { const c = this.commune, p = c.plan; return (1 + clamp((c.unity - 50) / 50, 0, 1) * COMMUNE.unity) * (p && !p.done && p.day === this.day && j.kind === p.k ? COMMUNE.pace : 1); },
  /** İş seçerken ortak hedef biraz öne geçer. */
  planPull(k) { const p = this.commune?.plan; return p && !p.done && p.day === this.day && p.k === k ? COMMUNE.pull : 1; },

  /** Duvar, yol gibi sürükleyerek kurulanlar hedefe küçük sayılır. */
  siteWeight(b) { return BUILDINGS[b.type].drag ? 0.1 : 1; },
  siteLoad() { return this.buildings.reduce((s, b) => s + (!b.built || b.up !== undefined ? this.siteWeight(b) : 0), 0); },

  // ---------- nöbet ----------
  /** Nöbet vakti gelince elindeki işi bırakır, nöbetine gider. */
  dutyCall() {
    const r = this.commune.rota; if (this.phase !== 'day') return; for (const k of ['water', 'cook', 'care']) {
      const v = r[k] && this.person(r[k]); if (!v || v.carry || v.inside || v.under || v.ride || v.board || v.tun || v.rest || v.away || v.sip || v.scare > this.now || ['jug', 'cook', 'care', 'rig'].includes(v.job?.act) || v.job?.drop || v.job?.kind === 'scout' || v.job?.tub) continue;
      const j = k === 'water' ? this.jugJob(v, (q) => !((this.unreachable.get(q) ?? -1) > this.now)) : this.choreJob(v); if (!j) continue; if (v.job) { this.dropJob(v); if (v.carry) continue; } j.t = 0; v.job = j; v.path = null; v.goal = null;
    }
  },
  /** Her sabah en az nöbet tutan seçilir; aş ve çocuk işi önce yaşlılara verilir. */
  drawRota() {
    const c = this.commune, rota = (c.rota = {}); for (const id in c.turns) if (!this.person(+id)) delete c.turns[id]; if (this.adults.length < COMMUNE.from) return; const free = this.adults.filter((v) => !v.guard && !v.sick && !v.away && !v.mage && !v.inventor), kids = this.villagers.filter((v) => this.isChild(v)).length;
    const take = (k, old) => { const v = free.filter((o) => !Object.values(rota).includes(o.id)).sort((p, q) => (old ? this.isElder(q) - this.isElder(p) : 0) || (c.turns[p.id] ?? 0) - (c.turns[q.id] ?? 0) || p.id - q.id)[0]; if (v) { rota[k] = v.id; c.turns[v.id] = (c.turns[v.id] ?? 0) + 1; } };
    take('water'); take('cook', true); if (kids >= COMMUNE.kids) take('care', true);
  },
  dutyOf(v) { const r = this.commune?.rota; for (const k in r) if (r[k] === v.id) return k; return null; },
  /** Saka işi önce nöbetçinindir; o meşgulse ya da gecikirse başkası da alır. */
  jugTurn(v) { const id = this.commune?.rota?.water, o = id && this.person(id); return !o || o === v || o.guard || o.sick || o.rest || o.away || this.jug < 2; },
  /** Nöbetçinin vakti gelen işi; yoksa null. */
  choreJob(v) {
    const k = this.dutyOf(v), c = this.center; if (!k || !c || this.phase !== 'day' || k === 'water' || this.raiders.some((e) => Math.hypot(e.x - c.x, e.y - c.y) < WITS.avoid * 2)) return null;
    if (k === 'cook' && this.clock > TIME.day - COMMUNE.cook && this.commune.cooked !== this.day && this.meals > this.dinner * 0.3) return { kind: 'food', id: c.id, act: 'cook' };
    if (k === 'care' && this.clock > COMMUNE.care && this.clock < COMMUNE.care + 90 && this.commune.minded !== this.day) return { kind: 'food', id: c.id, act: 'care' }; return null;
  },
  choreWork(v, j, dt) {
    const c = this.center, r = c ? this.goTo(v, c, dt) : 'blocked'; if (r === 'blocked') { this.unreachable.set('b' + (c?.id ?? 0), this.now + 15); return this.dropJob(v); } if (r !== 'there') return; if (this.phase !== 'day') return this.dropJob(v);
    v.working = true; v.face = c.x + 1.5 < v.x ? -1 : 1; const beat = Math.floor(j.t / 2); j.t += dt; if (Math.floor(j.t / 2) !== beat && j.act === 'cook') this.emit({ type: 'craft', x: v.x, y: v.y, shop: 'kitchen' }); if (j.t < COMMUNE.time) return; const q = this.commune;
    if (j.act === 'cook') { q.cooked = this.day; this.deed('food', 1, v); }
    else { q.minded = this.day; for (const o of this.villagers) if (this.isChild(o)) { o.cared = (o.cared ?? 0) + 1; o.nurse = v.last ?? 'food'; for (const id of this.tree[o.id]?.p ?? []) { const p = this.person(id); if (p?.mind) { p.mind.joy = clamp(p.mind.joy + 1, 0, 100); this.lean(p, v, 2); } } } }
    this.dropJob(v);
  },
  /** Ortak kazanda pişen aş artmaz, dökülmez. */
  get potFx() { return this.commune?.cooked === this.day ? COMMUNE.pot : 1; },
  /** Bakıcıyla büyüyen çocuk, onun işini biraz bilerek yetişir. */
  nursed(v) { if (v.cared) this.train(v, v.nurse, Math.min(5, v.cared) * COMMUNE.nurse); delete v.cared; delete v.nurse; },

  // ---------- ev değişimi ----------
  spotTick() { if (this.phase === 'day') for (const v of this.villagers) if (v.working && !v.guard && !this.isChild(v)) { const s = (v.spot ??= { x: v.x, y: v.y, n: 0 }); s.n = Math.min(200, s.n + 1); s.x += (v.x - s.x) / s.n; s.y += (v.y - s.y) / s.n; } },
  /** Bu evde oturmak bu hane için ne kadar yol? Dostun evi yakınlık sayılır. */
  homeCost(house, folk) { let n = 0; for (const v of folk) { if (v.spot?.n > 20) n += Math.hypot(v.spot.x - house.x - house.w / 2, v.spot.y - house.y - house.h / 2); const r = this.ringOf(v); if (r && r.ids.some((id) => id !== v.id && this.person(id)?.home === house.id)) n -= COMMUNE.friend; } return n; },
  household(v) { const m = v.mate && this.person(v.mate), out = [v, ...(m && m.home === v.home ? [m] : [])]; for (const o of this.villagers) if (this.isChild(o) && o.home === v.home && (this.tree[o.id]?.p ?? []).some((id) => out.some((q) => q.id === id))) out.push(o); return out; },
  /** Her sabah en çok bir değişim: iki hane yer değiştirir ya da boş eve geçilir. */
  swapHomes() {
    const homes = this.buildings.filter((b) => b.built && BUILDINGS[b.type].housing && b.type !== 'center' && !(b.fire > 0)); if (homes.length < 2) return; const free = new Map(homes.map((b) => [b.id, this.perk(b, 'housing') - this.residents(b).length])); let best = null, top = COMMUNE.gain;
    const heads = this.adults.filter((v) => v.spot?.n > 20 && !v.guard && !(v.mate && v.mate < v.id && this.person(v.mate)?.home === v.home) && free.has(v.home)), sets = heads.map((v) => ({ v, l: this.household(v), h: this.byId.get(v.home) })).map((q) => ({ ...q, n: this.homeCost(q.h, q.l) }));
    for (const a of sets) for (const h of homes) if (h !== a.h && free.get(h.id) >= a.l.length) { const g = a.n - this.homeCost(h, a.l); if (g > top) { top = g; best = [a, null, h]; } }
    for (let i = 0; i < sets.length; i++) for (let j = i + 1; j < sets.length; j++) { const a = sets[i], b = sets[j]; if (a.h === b.h || a.l.length - b.l.length > free.get(b.h.id) || b.l.length - a.l.length > free.get(a.h.id)) continue; const g = a.n + b.n - this.homeCost(b.h, a.l) - this.homeCost(a.h, b.l); if (g > top) { top = g; best = [a, b, b.h]; } }
    if (!best) return; const [a, b, h] = best; for (const v of a.l) v.home = h.id; if (b) { for (const v of b.l) v.home = a.h.id; this.lean(a.v, b.v, 4); this.lean(b.v, a.v, 4); }
    this.commune.moved = { day: this.day, a: a.v.id, b: b?.v.id ?? 0, gain: Math.round(top) }; this.remember(a.v, b ? `${this.tag(b.v)} ile evlerini değişti, işine yaklaştı` : 'İşine yakın bir eve taşındı');
  },

  /** Kişi kartı satırı: bugünkü nöbeti. */
  dutyLine(v) { const k = this.dutyOf(v); return k ? { water: 'Bugün saka: su küpü ona emanet.', cook: 'Bugün aşçı: akşamın aşını o pişirir.', care: 'Bugün çocuklara o bakıyor.' }[k] : null; },

  // ---------- birlik ----------
  /** Köyün birliği: gönüller, dostluklar, halkalar, tutturulan hedefler; küslük düşürür. */
  reckonUnity() {
    const all = this.adults.filter((v) => !v.away), n = Math.max(1, all.length), joy = all.reduce((s, v) => s + (v.mind?.joy ?? 60), 0) / n, map = this.socialMap(), bad = map.ties.filter((t) => t.n <= TIES.cold.at).length, ring = this.rings.reduce((s, r) => s + r.ids.length, 0), c = this.commune;
    const p = (c.parts = { joy: Math.round(clamp((joy - 30) / 50, 0, 1) * 30), pals: Math.round((1 - map.lonely.length / n) * 25), rings: Math.round(Math.min(1, ring / n / 0.6) * 20), goals: Math.round(Math.min(1, c.streak / 4) * 25), feuds: -Math.min(20, Math.round((bad / n) * 60)) });
    const want = clamp(Object.values(p).reduce((s, q) => s + q, 0), 0, 100); c.unity = Math.round(c.unity + (want - c.unity) * 0.4);
  },
  unityWord() { const n = this.commune.unity; return n >= 80 ? 'Tek yürek' : n >= 62 ? 'Kenetlenmiş' : n >= 42 ? 'Geçimli' : n >= 25 ? 'Dağınık' : 'Kopuk'; },
  /** Gün bitti: tutmayan hedef seriyi keser. Yeni hedef, nöbet ve ev değişimi. */
  communeDawn() {
    const c = this.commune; if (c.plan && !c.plan.done) c.streak = 0; c.last = c.tally; c.tally = {}; for (const k in c.last) c.last[k] = Math.round(c.last[k]);
    this.reckonUnity(); if (c.unity >= COMMUNE.proud) this.mood(1); this.choosePlan(); this.drawRota(); if (this.circle?.mode !== 0) this.swapHomes(); if (this.day % 10 === 0) for (const v of this.adults) if (v.spot) v.spot.n = Math.min(v.spot.n, 40);
  },
};
