// Uzak diyarlar: köyün haritasının dışına yürüyen keşif heyeti, yol olayları, konaklar, kaybolanlar ve İlk Ateş. Yöntemler World sınıfına eklenir (world.js sonu).
// this.realm = { spots: [{ id, k, name, x, y, to: [komşular], st: 0 bilinmiyor | 1 söylenti | 2 görüldü, rich: 0–1, piece, camp: kurulduğu gün, dark, mark, day, by }], party, lost: [{ id, at, day }], pieces, flame: İlk Ateş'in bulunduğu gün, auto, last, n, trips, log }.
// party = { id, ids, goal, free, build, path: [kalan duraklar], at: son durak, phase: 'out' | 'go' | 'work' | 'back', t, need, start, met, food, load, seen: bu gezide görülenler, day }. spots[0] köyün kendisidir.
// Yoldaki köylü: v.away dolu ve v.trek = { out: çıkış karesi, till, gone }. Uzaktayken v.inside köy ateşidir, böylece öteki kurallar ona karışmaz.
import { N, TIME, VILLAGER } from './data.js';
import { REALM, SPOTS, ROAD } from './realmdata.js';
import { dice } from './lore.js';
import { untag } from './ideas.js';

const no = (reason) => ({ ok: false, reason }), DAY = TIME.day + TIME.dusk + TIME.night, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), far = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);

/** Diyar tohumdan çizilir: yerler üç halkaya dağılır, her yer içerideki en yakın yere ve yakın komşusuna yolla bağlanır. */
export function freshRealm(seed) {
  let n = 0; const roll = () => dice(seed, ++n, 1471), spots = [{ id: 0, k: 'home', name: '', x: REALM.w / 2, y: REALM.h / 2, to: [], st: 2 }];
  for (const ring of [1, 2, 3, 4]) {
    const kinds = Object.keys(SPOTS).filter((k) => SPOTS[k].ring === ring).map((k) => [roll(), k]).sort((a, b) => a[0] - b[0]).map((q) => q[1]), turn = roll() * Math.PI * 2;
    kinds.forEach((k, i) => {
      const a = turn + ((i + (roll() - 0.5) * 0.45) / kinds.length) * Math.PI * 2, r = [0, 0.33, 0.64, 0.93, 0.97][ring] + (roll() - 0.5) * 0.06, names = SPOTS[k].names;
      const q = { id: spots.length, k, name: names[Math.floor(roll() * names.length)], x: Math.round(REALM.w / 2 + Math.cos(a) * r * (REALM.w / 2 - 4)), y: Math.round(REALM.h / 2 + Math.sin(a) * r * (REALM.h / 2 - 4)), to: [], st: 0, rich: 1 };
      if (ring === 4) { const c = [[6, 6], [94, 6], [6, 56], [94, 56]].map(([x, y]) => ({ x, y })).sort((p, s) => Math.min(...spots.slice(1).map((o) => far(o, s))) - Math.min(...spots.slice(1).map((o) => far(o, p))))[0]; q.x = c.x; q.y = c.y; }
      spots.push(q);
    });
  }
  const ring = (q) => (q.id ? SPOTS[q.k].ring : 0), link = (a, b) => { if (a !== b && !a.to.includes(b.id)) { a.to.push(b.id); b.to.push(a.id); } };
  for (const q of spots.slice(1)) {
    const r = ring(q), near = (l) => l.sort((a, b) => far(a, q) - far(b, q) || a.id - b.id); link(q, near(spots.filter((o) => ring(o) === r - 1))[0]);
    const side = near(spots.filter((o) => o !== q && o.id && ring(o) === r))[0]; if (r < 4 && side && far(side, q) < 24) link(q, side);
  }
  const pick = (r, c) => spots.filter((q) => q.id && ring(q) === r).map((q) => [roll(), q]).sort((a, b) => a[0] - b[0]).slice(0, c).forEach(([, q]) => { q.piece = 1; }); pick(2, 1); pick(3, REALM.pieces - 1);
  for (const id of spots[0].to) spots[id].st = 1; return { spots, party: null, lost: [], pieces: 0, flame: 0, auto: true, last: 0, n: 0, trips: 0, log: [] };
}

export const Realms = {
  // ---------- bakış: hiçbiri dünyayı değiştirmez ----------
  spotDef(q) { return SPOTS[q.k]; },
  get realmSeen() { return this.realm.spots.filter((q) => q.id && q.st === 2).length; },
  /** İki komşu durak arası kaç saniye? Konak ve taş işaret yolu kısaltır. */
  legTime(a, b) { return (far(a, b) * REALM.walk) / ((a.camp && !a.dark) || (b.camp && !b.dark) ? REALM.camp.pace : 1) / (b.mark || a.mark ? 1.1 : 1); },
  /** Bilinen yerlerden geçen en kısa yol: [durak kimlikleri], yoksa null. Görülmemiş bir yer yalnız son durak olur. */
  realmPath(from, to) {
    const s = this.realm.spots, cost = { [from]: 0 }, via = {}, open = new Set([from]);
    while (open.size) {
      const id = [...open].sort((a, b) => cost[a] - cost[b] || a - b)[0]; open.delete(id); if (id === to) break; if (id !== from && s[id].st < 2) continue;
      for (const o of s[id].to) { if (!s[o].st) continue; const c = cost[id] + this.legTime(s[id], s[o]); if (c < (cost[o] ?? Infinity)) { cost[o] = c; via[o] = id; open.add(o); } }
    }
    if (cost[to] === undefined) return null; const out = []; for (let id = to; id !== from; id = via[id]) out.unshift(id); return out;
  },
  pathTime(from, path) { const s = this.realm.spots; let t = 0, at = from; for (const id of path) { t += this.legTime(s[at], s[id]); at = id; } return t; },
  /** Gidiş dönüş kaç gün sürer, ne kadar tahıl ister? */
  tripOf(id, folk = REALM.party, build = false) { const path = this.realmPath(0, id); if (!path) return null; const t = (this.pathTime(0, path) * 2) / (this.tripPace(folk) * 0.87) + REALM.work + (build ? REALM.camp.time : 0) + REALM.gather, days = t / DAY; return { path, days, food: Math.ceil(folk * REALM.food * (days * 1.25 + 0.4)) }; },
  tripPace(folk) { return ((this.horses?.length ?? 0) >= folk ? REALM.horse : 1) * (this.arch?.found?.includes('compass') ? 1.1 : 1); },
  /** Yola çıkabilecekler, en uygunu başta: cesur, bekçi ruhlu, daha önce uzağa gitmiş. */
  trekPool() {
    const worth = (v) => (['bold', 'heroic'].includes(v.trait) ? 2 : v.trait === 'timid' ? -2 : 0) + Math.min(3, v.seen ?? 0) * 0.5 + Math.max(0, ...['guard', 'hunter', 'heal', 'lore', 'build'].map((k) => this.rank(v, k))) * 0.6 - (v.guard ? 1.5 : 0) - (this.dutyOf(v) ? 1 : 0) - (this.isElder(v) ? 3 : 0);
    return this.adults.filter((v) => !v.away && !v.sick && !v.rest && !v.mage && !v.inventor && !v.under && !v.ride && !v.board && !v.tun && !v.inside && v.job?.kind !== 'scout' && v.hp >= this.maxHp(v) * REALM.minHp).sort((a, b) => worth(b) - worth(a) || a.id - b.id);
  },
  /** Heyet: en uygun kişi, yanına en iyi anlaştığı yetenekli dostları. */
  pickParty(n) { const pool = this.trekPool(), out = pool.slice(0, 1); while (out.length < n && out.length < pool.length) out.push(pool.filter((v) => !out.includes(v)).map((v, i) => [out.reduce((s, o) => s + clamp(this.trustOf(v, o), -40, 60), 0) / 20 - i * 0.5, v]).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id)[0][1]); return out; },
  canSend(id, folk = REALM.party, build = false) {
    const q = this.realm.spots[id]; if (this.over) return no('Oyun bitti'); if (!q || !id || !q.st) return no('Orası henüz bilinmiyor'); if (this.realm.party) return no('Yolda zaten bir heyet var'); if (this.phase !== 'day') return no('Yola gündüz çıkılır'); if (this.day < REALM.from) return no(`${REALM.from}. günden sonra`);
    if (folk < REALM.min || folk > REALM.max) return no(`Heyet ${REALM.min} ile ${REALM.max} kişi arasında olur`); if (this.adults.filter((v) => !v.away).length < folk + REALM.stay) return no(`Köyde en az ${REALM.stay} yetişkin kalmalı`); if (this.trekPool().length < folk) return no('Yola çıkabilecek sağlıklı köylü yetersiz');
    const trip = this.tripOf(id, folk, build); if (!trip) return no('Oraya bilinen bir yol yok'); if (this.res.food < trip.food) return no(`Yol için ${trip.food} tahıl gerekir`);
    if (build) { if (q.camp && !q.dark) return no('Orada zaten bir konak var'); if (!q.camp && this.realm.spots.filter((o) => o.camp).length >= REALM.camp.max) return no(`En çok ${REALM.camp.max} konak kurulur`); for (const [k, n] of Object.entries(REALM.camp.cost)) if (this.res[k] < n) return no('Konak için malzeme yetmiyor'); } return { ok: true, trip };
  },
  trekking(v) { return !!v.trek; },
  /** Kişi kartı satırları. */
  trekLines(v) {
    const r = this.realm, lost = r.lost.find((q) => q.id === v.id), p = r.party, out = []; if (lost) out.push(`${r.spots[lost.at].name || 'Köy'} yakınında yolunu yitirdi. Aranıyor.`);
    else if (v.trek) out.push(p?.phase === 'back' ? 'Uzak diyarlardan dönüyor.' : `Keşif heyetiyle yolda: ${r.spots[p?.goal]?.name ?? ''}.`); if (v.seen) out.push(`Köyün dışında ${v.seen} yer gördü.`); return out;
  },

  // ---------- komutlar ----------
  /** ids: seçilen köylüler; boşsa köy kendi seçer. o.free: yolda gördükleri yeni yerlere de uğrarlar. o.build: varınca konak kurarlar. */
  sendParty(id, n = REALM.party, o = {}) {
    const c = this.canSend(id, n, !!o.build); if (!c.ok) return c; const r = this.realm, folk = this.pickParty(n), path = c.trip.path; this.res.food -= c.trip.food; if (o.build) for (const [k, m] of Object.entries(REALM.camp.cost)) this.res[k] -= m;
    const out = this.trekExit(r.spots[path[0]]); for (const v of folk) { this.dropJob(v); v.carry = null; v.away = this.day + 60; v.trek = { out, till: this.now + REALM.gather }; v.rest = false; }
    r.party = { id: this.nextId++, ids: folk.map((v) => v.id), goal: id, free: o.free !== false, build: !!o.build, path: [...path], at: 0, phase: 'out', t: 0, need: REALM.gather, start: this.now, met: 0, food: c.trip.food, load: {}, seen: [], day: this.day }; r.last = this.day; r.trips++;
    this.emit({ type: 'horn', x: this.center.x + 1, y: this.center.y + 1 }); this.say(`${folk.map((v) => this.tag(v)).join(', ')} uzak diyarlara yola çıkıyor: ${r.spots[id].st === 2 ? r.spots[id].name : 'bilinmeyen bir yer'}.`, 'good', ...this.placeOf()); this.realmNote(`${folk.map((v) => this.tag(v)).join(', ')} yola çıktı.`, id); return { ok: true };
  },
  recallParty() { const p = this.realm.party; if (!p) return no('Yolda heyet yok'); if (p.phase === 'back') return no('Zaten dönüyorlar'); this.turnHome(); this.realmNote('Köyden haberci yetişti, geri dönüyorlar.', p.at); return { ok: true }; },
  setRealmAuto(on) { this.realm.auto = !!on; return { ok: true }; },

  // ---------- yürüyüş ----------
  realmRoll() { return dice(this.seed, ++this.realm.n, 1473); },
  realmNote(text, at = 0) { const l = this.realm.log; l.push({ day: this.day, at, ...untag(text) }); if (l.length > REALM.log) l.shift(); },
  /** Haritada o yöne bakan, yürünebilen bir çıkış karesi. */
  trekExit(q) {
    const c = this.center, a = Math.atan2(q.y - REALM.h / 2, q.x - REALM.w / 2), home = { x: c.x + 1, y: c.y + c.h };
    for (let d = Math.min(20, N / 2 - 4); d > 5; d -= 1) for (const t of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8]) {
      const x = Math.floor(c.x + 1 + Math.cos(a + t) * d), y = Math.floor(c.y + 1 + Math.sin(a + t) * d), i = y * N + x; if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || this.corrupt[i] || this.bmap[i] || !(this.walkCost(i) < Infinity)) continue;
      const rect = { x, y, w: 1, h: 1 }; if (this.canReach({ x: home.x + 0.5, y: home.y + 0.5 }, rect)) return rect;
    }
    return { x: home.x, y: home.y, w: 1, h: 1 };
  },
  /** Köyden çıkış: haritada yürür, kenara varınca gözden kaybolur. */
  trekWalk(v, dt) {
    const q = v.trek; v.working = false; if (!this.realm.party?.ids.includes(v.id)) return this.trekBack(v);
    if (this.now < q.till && this.walk(v, q.out, VILLAGER.speed * 1.15, dt) === 'going') return; q.gone = 1; q.out = { x: Math.floor(v.x), y: Math.floor(v.y), w: 1, h: 1 }; v.inside = this.center.id; v.path = null; v.goal = null;
  },
  /** Köye dönüş: çıktığı yerden girer; orası tehlikeliyse köy ateşinin yanından. */
  trekBack(v) {
    const e = v.trek?.out, c = this.center, i = e ? e.y * N + e.x : -1, safe = e && this.phase === 'day' && !this.corrupt[i] && !this.bmap[i] && this.walkCost(i) < Infinity && !this.raiders.some((o) => Math.hypot(o.x - e.x, o.y - e.y) < 12);
    v.away = 0; v.inside = 0; delete v.trek; v.path = null; v.goal = null; if (safe) { v.x = e.x + 0.5; v.y = e.y + 0.5; } else { const s = this.nearestOpen(c.x, c.y + 3); if (s >= 0) { v.x = (s % N) + 0.5; v.y = ((s / N) | 0) + 0.5; } }
  },
  crewOf(p = this.realm.party) { return p ? p.ids.map((id) => this.person(id)).filter((v) => v && v.hp > 0) : []; },
  /** Saniyede bir. */
  realmTick(dt = 1) {
    const r = this.realm, p = r.party; this.realmIdea(); if (!p) return; const crew = this.crewOf(p); p.ids = crew.map((v) => v.id); if (!crew.length) { r.party = null; return; }
    p.food = Math.max(0, p.food - (crew.length * REALM.food * dt) / DAY); if (!p.food) for (const v of crew) v.hp = Math.max(6, v.hp - this.maxHp(v) * 0.002 * dt);
    if (p.phase !== 'back' && p.phase !== 'out' && (!p.food || crew.some((v) => v.hp < this.maxHp(v) * REALM.weak))) { this.realmNote(p.food ? 'Yaralıları daha fazla yormamak için geri dönmeye karar verdiler.' : 'Erzak bitti, geri dönüyorlar.', p.at); return this.turnHome(); }
    p.t += p.phase === 'go' || p.phase === 'back' ? dt * this.tripPace(crew.length) * (this.phase === 'night' ? REALM.night : 1) : dt;
    if (!p.met && (p.phase === 'go' || p.phase === 'back') && p.t > p.need / 2) { p.met = 1; if (this.realmRoll() < (p.phase === 'go' ? 0.75 : 0.35)) this.roadEvent(p, crew); } if (r.party !== p || p.t < p.need) return;
    if (p.phase === 'out') { if (crew.every((v) => v.trek?.gone)) this.nextLeg(p); return; } if (p.phase === 'work') return this.workedSpot(p, crew);
    p.at = p.path.shift(); const q = r.spots[p.at]; if (p.phase === 'back') return p.path.length ? this.nextLeg(p, 'back') : this.partyHome(p, crew); this.meetLost(p, q, crew); if (p.path.length) return this.nextLeg(p); p.phase = 'work'; p.t = 0; p.need = REALM.work + (p.build && p.at === p.goal ? REALM.camp.time : 0); if (q.st < 2) this.firstSight(p, q, crew);
  },
  nextLeg(p, phase = 'go') { const s = this.realm.spots; p.phase = phase; p.t = 0; p.met = 0; p.need = this.legTime(s[p.at], s[p.path[0]]); },
  /** Yolun ortasındaysa önce vardığı son durağa göre döner. */
  turnHome() {
    const p = this.realm.party; if (!p || p.phase === 'back') return; if (p.phase === 'out') { for (const v of this.crewOf(p)) this.trekBack(v); this.res.food = Math.min(Math.max(this.cap, this.res.food), this.res.food + Math.floor(p.food)); if (p.build) for (const [k, n] of Object.entries(REALM.camp.cost)) this.gain(k, n); this.realm.party = null; return; }
    const walked = p.phase === 'go' ? p.t : 0; p.path = p.at ? this.realmPath(p.at, 0) : [0]; if (!p.at) { p.phase = 'back'; p.met = 1; p.need = Math.max(1, walked); p.t = 0; return; } this.nextLeg(p, 'back'); p.need += walked;
  },

  // ---------- yolda olanlar ----------
  bagRoom(p) { return Math.max(0, p.ids.length * REALM.bag * (this.horses?.length >= p.ids.length ? 1.5 : 1) - Object.values(p.load).reduce((s, n) => s + n, 0)); },
  packLoad(p, load, k = 1) { for (const [res, n] of Object.entries(load)) { const m = Math.min(this.bagRoom(p), Math.round(n * k)); if (m > 0) p.load[res] = (p.load[res] ?? 0) + m; } },
  hurtOne(v, share) { v.hp = Math.max(6, v.hp - this.maxHp(v) * share); },
  /** Yol olayı: meslekten anlayan varsa iyi biter, denenen iş öğretir. */
  roadEvent(p, crew) {
    const r = this.realm, keys = Object.keys(ROAD), k = keys[Math.floor(this.realmRoll() * keys.length)], d = ROAD[k], best = d.need ? [...crew].sort((a, b) => this.rank(b, d.need) - this.rank(a, d.need) || a.id - b.id)[0] : crew[Math.floor(this.realmRoll() * crew.length)];
    const ok = !d.need || this.realmRoll() < 0.38 + 0.13 * this.rank(best, d.need) + 0.05 * crew.length, e = ok ? d.ok : d.bad, v = ok ? best : crew[Math.floor(this.realmRoll() * crew.length)]; if (d.need) this.train(best, d.need, ok ? 14 : 8);
    if (e.hurt) this.hurtOne(v, e.hurt * (v.trait === 'timid' ? 0.7 : 1)); if (e.food) p.food = Math.max(0, p.food + (e.food > 0 ? e.food * crew.length * REALM.food : p.food * e.food)); if (e.load) for (const q in p.load) p.load[q] = Math.round(p.load[q] * (1 + e.load)); if (e.time) p.t = Math.max(0, p.t + e.time); if (e.mana) this.packLoad(p, { mana: e.mana });
    const next = r.spots[p.path[0]]; if (e.mark) next.mark = 1; if (e.look) for (const id of next.to) this.hearOf(id); if (e.bond) for (let i = 0; i < crew.length; i++) for (let j = i + 1; j < crew.length; j++) this.moment(crew[i], crew[j], 'road');
    this.realmNote(e.t.replace('{v}', this.tag(v)), p.path[0]); if (e.hurt && v.hp < this.maxHp(v) * 0.5) this.remember(v, 'Uzak yollarda ağır yaralandı');
    if (e.split && crew.length > 2 && this.realmRoll() < REALM.lose) { const o = crew.filter((q) => q !== v)[Math.floor(this.realmRoll() * (crew.length - 1))]; p.ids = p.ids.filter((id) => id !== o.id); r.lost.push({ id: o.id, at: p.path[0] || p.at, day: this.day }); this.realmNote(`${this.tag(o)} karanlıkta yolunu yitirdi. Seslerine cevap veren olmadı.`, p.path[0]); this.say(`${this.tag(o)} uzak diyarlarda kayboldu. Bir heyet izini sürebilir.`, 'critical', ...this.placeOf()); this.remember(o, 'Uzak diyarlarda yolunu yitirdi'); }
  },
  /** Kaybolanın izine rastlarlar. */
  meetLost(p, q, crew) {
    for (const l of this.realm.lost.filter((o) => o.at === q.id)) { const v = this.person(l.id); this.realm.lost = this.realm.lost.filter((o) => o !== l); if (!v) continue; p.ids.push(v.id); for (const o of crew) this.moment(v, o, 'found'); this.realmNote(`${this.tag(v)} bulundu! Küçük bir ateşin başında onları bekliyordu.`, q.id); this.say(`${this.tag(v)} bulundu, heyetle birlikte dönüyor.`, 'good', ...this.placeOf()); this.remember(v, 'Kaybolduğu yerde dostları onu buldu'); this.mood(3); }
  },
  hearOf(id) { const q = this.realm.spots[id]; if (!q || q.st || q.k === 'flame') return false; q.st = 1; return true; },
  /** Bir yere ilk kez varış. */
  firstSight(p, q, crew) {
    const r = this.realm, d = SPOTS[q.k], lead = crew[0]; q.st = 2; q.day = this.day; q.by = { id: lead.id, n: lead.name }; p.seen.push(q.id); for (const id of q.to) this.hearOf(id); for (const v of crew) { v.seen = (v.seen ?? 0) + 1; this.mindOf(v).joy = clamp(this.mindOf(v).joy + 6, 0, 100); this.remember(v, `${q.name} denen yeri gördü`); }
    this.realmNote(`${q.name}. ${d.text}`, q.id); this.say(`Yeni bir yer bulundu: ${q.name}. ${d.text}`, 'good', ...this.placeOf()); this.chronicle(`${this.tag(lead)} ve arkadaşları yeni bir yer buldu: ${q.name}.`, 'event'); this.emit({ type: 'idea', x: this.center.x + 1, y: this.center.y }); this.realmGift(p, q, crew);
    if (q.piece) { r.pieces++; q.piece = 2; this.realmNote(`Bir taşın altından eski bir harita parçası çıktı (${r.pieces}/${REALM.pieces}).`, q.id); if (r.pieces >= REALM.pieces) { const f = r.spots.find((o) => o.k === 'flame'); f.st = Math.max(1, f.st); for (const id of f.to) this.hearOf(id); this.realmNote('Parçalar birleşti. Harita, bütün ateşlerin yakıldığı İlk Ateş\'i gösteriyor.', f.id); this.say('Harita parçaları birleşti: İlk Ateş\'in yeri artık belli.', 'good', ...this.placeOf()); this.emit({ type: 'event' }); } }
  },
  /** Her yerin bir kez verdiği özel şey. */
  realmGift(p, q, crew) {
    const ask = (title, text, opts) => this.askPlayer({ kind: 'Trek', title, text, opts, data: { k: q.k, party: p.id, at: q.id } });
    if (q.k === 'ruins') this.findArtifact(null); if (q.k === 'shrine' || (q.k === 'ruins' && this.realmRoll() < 0.4)) this.findLost(`Uzak diyarlarda, ${q.name} içinde`, ...this.placeOf()); if (q.k === 'pass') for (const id of q.to) for (const o of this.realm.spots[id].to) this.hearOf(o);
    if (q.k === 'meadow') { const a = this.addWild('horse', null); if (a) { this.realmNote('Yılkıdan bir at peşlerine takılıp köyün yolunu tuttu.', q.id); } } if (q.k === 'peak') for (const v of crew) this.train(v, 'guard', 30); if (q.k === 'nest' || q.k === 'oasis') this.mood(4);
    if (q.k === 'tower') { if (this.lord.plan && !this.lord.plan.known) { this.lord.plan.known = true; this.realmNote('Kulenin camından bakınca Efendi\'nin bu geceki planını gördüler.', q.id); } ask('Kara kulenin dibindesiniz', 'Kulenin gözü köyünüze dönük. Heyet onu kırabilir ama içeride gölgeler var.', [{ label: 'Gözü kırın', note: 'Mana ve demir getirir. Yaralanan olur, Efendi öfkelenir' }, { label: 'Sessizce uzaklaşın', note: 'Buldukları yeter' }]); }
    if (q.k === 'hamlet') ask(`${q.name} içinde sağ kalanlar var`, 'Bir aile bodrumda saklanmış. Köyünüze gelmek istiyorlar.', [{ label: 'Bizimle gelin', note: 'İki kişi köye katılır, erzak paylaşılır' }, { label: 'Yiyecek bırakıp ayrılın', note: 'Köyün iyiliği duyulur, moral artar' }]);
    if (q.k === 'market') ask('Kırk çadırın ortasında bir tüccar', 'Az bulunan mallarını gösteriyor: demir, kumaş ve bir kese mücevher.', [{ label: 'Takas yapın', cost: { gold: 20 }, note: '10 demir, 6 kumaş ve 2 mücevher' }, { label: 'Yalnız haber sorun', note: 'Uzak yerlerin söylentisini öğrenirler' }]);
    if (q.k === 'cave') ask('Mağaranın dibinde bir ışık', 'Işık daha derinden geliyor. İnmek riskli, ama orada ne olduğunu kimse bilmiyor.', [{ label: 'Derine inin', note: 'Mücevher ve mana. Biri düşüp yaralanabilir' }, { label: 'Girişte kalın', note: 'Risk almazlar' }]); if (q.k === 'flame') this.foundFlame(q, crew);
  },
  foundFlame(q, crew) { this.realm.flame = this.day; this.mood(20); for (const v of this.adults) this.mindOf(v).joy = clamp(this.mindOf(v).joy + 12, 0, 100); for (const v of crew) this.remember(v, 'İlk Ateş\'ten bir köz taşıdı'); this.chronicle(`${crew.map((v) => this.tag(v)).join(', ')} İlk Ateş'i buldu ve közünü köye taşıdı.`, 'event'); this.say('İlk Ateş bulundu! Köyün ateşi onun közüyle yeniden yandı: herkes artık %4 hızlı çalışır.', 'good', ...this.placeOf()); this.emit({ type: 'great' }); },
  /** Yol kararının yanıtı. Yanıt gelmezse heyetin başındaki kişi huyuna göre karar verir. */
  onTrek(d, i) {
    const p = this.realm.party, q = this.realm.spots[d.at], here = p?.id === d.party, crew = here ? this.crewOf(p) : []; if (!crew.length) return; const lead = crew[0], pick = i >= 0 ? i : ['bold', 'heroic', 'generous'].includes(lead.trait) && d.k !== 'market' ? 0 : 1, one = () => crew[Math.floor(this.realmRoll() * crew.length)]; if (i < 0) this.realmNote(`Haber gelmeyince kararı ${this.tag(lead)} verdi.`, q.id);
    if (d.k === 'hamlet') { if (pick === 0) { p.guests = 2; p.food = Math.max(0, p.food - 3); this.realmNote('Aile eşyasını toplayıp heyete katıldı.', q.id); } else { p.food *= 0.8; this.mood(4); this.swayKarma(5); this.realmNote('Aileye yiyecek bırakıp ayrıldılar.', q.id); } }
    if (d.k === 'market') { if (pick === 0) { this.packLoad(p, { iron: 10, cloth: 6, gem: 2 }); this.realmNote('Tüccarla anlaştılar, torbalar doldu.', q.id); } else { let n = 0; for (const o of this.realm.spots) if (o.id && o.st === 0 && n < 3 && this.hearOf(o.id)) n++; this.realmNote('Çay içip uzak yerlerin hikâyelerini dinlediler.', q.id); } }
    if (d.k === 'tower') { if (pick === 0) { this.packLoad(p, { mana: 18, iron: 8 }); const v = one(); this.hurtOne(v, 0.3); this.lord.anger = Math.min(9, this.lord.anger + 1); for (const o of crew) this.train(o, 'guard', 20); this.realmNote(`Kulenin gözünü kırdılar. ${this.tag(v)} yaralandı, ama artık kimse köyü gözlemiyor.`, q.id); } else this.realmNote('Gölgeler fark etmeden uzaklaştılar.', q.id); }
    if (d.k === 'cave') { if (pick === 0) { this.packLoad(p, { gem: 3, mana: 14 }); if (this.realmRoll() < 0.45) { const v = one(); this.hurtOne(v, 0.3); this.realmNote(`En dipte ışıyan taşları buldular. ${this.tag(v)} çıkarken düşüp yaralandı.`, q.id); } else this.realmNote('En dipte ışıyan taşları buldular ve sağ salim çıktılar.', q.id); } else this.realmNote('Mağaranın ağzından ileri gitmediler.', q.id); }
  },
  /** İş bitti: yük alınır, konak kurulur; heyet devam mı eder, döner mi, kendisi karar verir. */
  workedSpot(p, crew) {
    const r = this.realm, q = r.spots[p.at], d = SPOTS[q.k]; this.packLoad(p, d.load, q.rich); q.rich = Math.min(q.rich, 0.2); for (let i = 0; i < crew.length; i++) for (let j = i + 1; j < crew.length; j++) this.moment(crew[i], crew[j], 'road'); if (p.build && p.at === p.goal) { p.build = false; q.camp = this.day; delete q.dark; this.realmNote('Ateşi yaktılar, duvarları ördüler: konak hazır.', q.id); this.say(`${q.name} artık bir konak. Her sabah köye mal yollar, yolu kısaltır.`, 'good', ...this.placeOf()); this.emit({ type: 'build', x: this.center.x + 1, y: this.center.y }); }
    const next = p.free && this.bagRoom(p) > 8 && this.onward(p, crew); if (next) { p.goal = next; p.path = [next]; this.realmNote(`${this.tag(crew[0])} devam etmek istedi, herkes katıldı.`, q.id); return this.nextLeg(p); } this.turnHome();
  },
  /** Yakında görülmemiş bir yer var mı, erzak ve can yeter mi? */
  onward(p, crew) {
    const s = this.realm.spots, q = s[p.at], eat = (crew.length * REALM.food) / DAY / this.tripPace(crew.length), home = this.pathTime(q.id, this.realmPath(q.id, 0)); if (crew.some((v) => v.hp < this.maxHp(v) * 0.6)) return 0;
    return q.to.filter((id) => s[id].st === 1).sort((a, b) => far(s[a], q) - far(s[b], q)).find((id) => (this.legTime(q, s[id]) * 2 + home + REALM.work) * eat * 1.25 < p.food) ?? 0;
  },
  /** Eve varış: yük depoya, anlatılanlar köye. */
  partyHome(p, crew) {
    const r = this.realm, got = []; r.party = null; r.last = this.day; for (const [k, n] of Object.entries(p.load)) if (n > 0) { this.gain(k, n); got.push(n); } this.gain('food', Math.floor(p.food)); for (const v of crew) this.trekBack(v);
    if (p.guests) for (let i = 0; i < p.guests; i++) { const v = this.addVillager(); this.remember(v, 'Keşif heyetiyle birlikte köye geldi'); } const names = p.seen.map((id) => r.spots[id].name), sum = got.reduce((s, n) => s + n, 0); this.mood(names.length ? REALM.tale * Math.min(3, names.length) : 1);
    this.realmNote(names.length ? `Köye döndüler. Ateş başında ${names.join(', ')} anlatıldı.` : 'Köye döndüler.', 0); this.say(names.length ? `Keşif heyeti döndü: ${names.join(', ')} artık haritada. ${sum} birim mal getirdiler.` : `Keşif heyeti döndü, ${sum} birim mal getirdi.`, 'good', ...this.placeOf()); this.emit({ type: 'treasure', x: crew[0].x, y: crew[0].y }); if (p.guests) this.say(`Uzaktaki köyden gelen ${p.guests} kişi aranıza katıldı.`, 'good', ...this.placeOf());
  },
  realmFx() { return this.realm.flame ? REALM.flame : 1; },

  // ---------- köyün kendi kararı ----------
  /** Ambar doluysa ve ortalık sakinse köy kendi heyetini yollar; kaybolan varsa önce onun izine gider. */
  realmIdea() {
    const r = this.realm; if (!r.auto || r.party || this.over || this.phase !== 'day' || this.clock < 20 || this.clock > REALM.late || r.asked === this.day) return; const lost = r.lost.find((q) => this.realmPath(0, q.at)); if (Math.floor(this.clock) % 5) return;
    if (this.day < REALM.from + 1 || this.isGreat() || this.raiders.length || (!lost && (this.adults.length < REALM.adults || this.day - r.last <= REALM.rest || this.meals < this.dinner * 2.2))) return; r.asked = this.day;
    const s = r.spots, todo = s.filter((q) => q.st === 1).map((q) => [this.tripOf(q.id)?.days ?? 99, q.id]).sort((a, b) => a[0] - b[0] || a[1] - b[1]), rich = s.filter((q) => q.st === 2 && q.id && !q.camp && this.res.wood > this.cap * 0.5 && this.res.stone > this.cap * 0.4).map((q) => [this.tripOf(q.id)?.days ?? 99, q.id]).sort((a, b) => a[0] - b[0])[0];
    if (lost) { if (this.sendParty(lost.at, REALM.min, { free: false }).ok) return; } if (rich && s.filter((q) => q.camp).length * 4 < this.realmSeen && this.sendParty(rich[1], REALM.party, { build: true }).ok) return; if (todo.length) this.sendParty(todo[0][1]);
  },
  /** Sabah: konakların yolladığı mallar, toparlanan yerler, kendi dönen kayıplar. */
  realmDawn() {
    const r = this.realm, sent = {}; for (const q of r.spots) if (q.id) {
      q.rich = Math.min(1, q.rich + REALM.back); if (!q.camp || q.dark) continue; if (this.realmRoll() < REALM.camp.dark && q.camp < this.day) { q.dark = this.day; this.say(`${q.name} konağının ateşi söndü. Yeniden yakmak için heyet yolla.`, 'warning', ...this.placeOf()); this.realmNote('Konağın ateşi söndü.', q.id); continue; }
      for (const [k, n] of Object.entries(SPOTS[q.k].camp)) { q.owe = q.owe ?? {}; const m = (q.owe[k] ?? 0) + n, w = Math.floor(m + 1e-9); q.owe[k] = m - w; if (w) { this.gain(k, w); sent[k] = (sent[k] ?? 0) + w; } }
    } r.sent = sent;
    for (const l of [...r.lost]) { const v = this.person(l.id); if (v && this.day - l.day < REALM.seek) continue; r.lost = r.lost.filter((q) => q !== l); if (!v) continue; v.hp = Math.max(8, Math.min(v.hp, this.maxHp(v) * 0.4)); this.trekBack(v); this.say(`${this.tag(v)} tek başına yolunu bulup köye döndü.`, 'good', v.x, v.y); this.remember(v, 'Kaybolduktan sonra tek başına eve döndü'); this.realmNote(`${this.tag(v)} tek başına yolunu bulup köye döndü.`, 0); this.train(v, 'hunter', 20); }
  },
};
