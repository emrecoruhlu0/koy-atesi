// Uzak diyarlar: harita, yolculuk, yol olayları, kayıplar, konaklar, İlk Ateş.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { GRASS } from '../public/src/sim/data.js';
import { REALM, SPOTS, ROAD } from '../public/src/sim/realmdata.js';
import { freshRealm } from '../public/src/sim/realm.js';
import { MOMENTS } from '../public/src/sim/socialdata.js';

const flat = (n = 12) => { const w = new World(5); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'amount']) w[k].fill(0); w.mapWater(); w.ruins = []; w.enemies = []; w.wild = []; w.sights = []; w.cores = []; w.markLairs(); w.reindex(); while (w.adults.length < n) w.addVillager(); w.realm.auto = false; w.day = 4; w.clock = 5; w.res.food = 200; w.res.wood = 100; w.res.stone = 100; for (const v of w.adults) { w.mindOf(v); v.inside = 0; } return w; };
const ticks = (w, ok, most = 3000) => { let n = 0; for (; n < most && !ok(); n++) { w.realmTick(1); for (const a of [...w.asks]) if (a.kind === 'Trek') w.answerAsk(a.id, 1); } return ok(); }, leave = (w) => { for (const v of w.crewOf()) { v.trek.gone = 1; v.inside = w.center.id; } };
const near = (w) => w.realm.spots.find((q) => q.st === 1);

test('diyar tohuma göre kurulur: her yere yol var, üst üste binen yer yok', () => {
  for (let s = 1; s < 80; s++) { const r = freshRealm(s), seen = new Set([0]), q = [0]; while (q.length) for (const id of r.spots[q.pop()].to) if (!seen.has(id)) { seen.add(id); q.push(id); } assert.equal(seen.size, r.spots.length); assert.equal(r.spots.length, Object.keys(SPOTS).length + 1); assert.equal(r.spots.filter((o) => o.piece).length, REALM.pieces); for (const o of r.spots) { assert.ok(o.x >= 0 && o.x <= REALM.w && o.y >= 0 && o.y <= REALM.h); for (const p of r.spots) if (p !== o) assert.ok(Math.hypot(o.x - p.x, o.y - p.y) > 5, `tohum ${s}: ${o.k} ve ${p.k}`); } }
  assert.deepEqual(freshRealm(9), freshRealm(9)); assert.notDeepEqual(freshRealm(9), freshRealm(10)); for (const d of Object.values(ROAD)) assert.ok(d.ok.t); assert.ok(MOMENTS.road && MOMENTS.found);
});
test('heyet haritada yürüyüp kenardan çıkar, yeni yeri bulur, yükle ve hatırayla döner', () => {
  const w = flat(), q = near(w), food = w.res.food, c = w.sendParty(q.id, 3, { free: false }); assert.ok(c.ok, c.reason); const ids = [...w.realm.party.ids], from = ids.map((id) => w.person(id).x + w.person(id).y); assert.ok(w.res.food < food); assert.equal(w.sendParty(q.id).ok, false);
  for (let t = 0; t < 8; t += DT) w.step(); assert.ok(ids.some((id, i) => Math.abs(w.person(id).x + w.person(id).y - from[i]) > 2), 'yürüyorlar'); assert.ok(ids.every((id) => !w.person(id).job)); for (let t = 0; t < REALM.gather + 3; t += DT) w.step(); assert.ok(ids.every((id) => w.person(id).trek.gone && w.person(id).inside)); assert.equal(w.realm.party.phase, 'go');
  assert.ok(ticks(w, () => !w.realm.party)); assert.equal(q.st, 2); assert.ok(q.by); for (const id of ids) { const v = w.person(id); if (w.realm.lost.some((l) => l.id === id)) continue; assert.equal(v.away, 0); assert.equal(v.trek, undefined); assert.equal(v.inside, 0); assert.equal(v.seen, 1); } assert.ok(q.to.some((id) => w.realm.spots[id].st >= 1)); assert.ok(w.realm.log.length > 2);
});
test('yoldaki köylü köy sofrasından yemez, aç sayılmaz', () => { const w = flat(), full = w.dinner; w.sendParty(near(w).id, 3); assert.ok(w.dinner < full); leave(w); w.res.food = 0; for (const k of ['fish', 'veg', 'bread']) w.res[k] = 0; const v = w.crewOf()[0]; for (const o of w.villagers) o.hungry = 0; w.dine(); assert.equal(v.hungry, 0); assert.ok(w.adults.some((o) => o.hungry), 'köydekiler aç'); });
test('kayıttan yolun ortasında devam eder, aynı yere varır', () => {
  const w = flat(), q = near(w); w.sendParty(q.id, 3); leave(w); for (let i = 0; i < 40; i++) w.realmTick(1); const e = World.load(w.save()); assert.deepEqual(e.realm, JSON.parse(JSON.stringify(w.realm))); const run = (z) => { assert.ok(ticks(z, () => !z.realm.party)); return JSON.stringify([z.realm, z.res]); }; assert.equal(run(e), run(w));
  const old = JSON.parse(w.save()); delete old.realm; old.expedition = { active: { region: 'ruins' }, completed: 1 }; const o = World.load(JSON.stringify(old)); assert.equal(o.res.gold, w.res.gold + 30); assert.equal(o.realm.spots.length, w.realm.spots.length);
});
test('geri çağrılan heyet döner; köyden çıkmadan çağrılırsa erzak geri gelir', () => {
  const w = flat(), food = w.res.food, wood = w.res.wood; w.sendParty(near(w).id, 3, { build: true }); assert.ok(w.recallParty().ok); assert.equal(w.realm.party, null); assert.ok(w.res.food >= food - 1); assert.equal(w.res.wood, wood); assert.ok(w.adults.every((v) => !v.away)); w.sendParty(near(w).id, 3); leave(w); for (let i = 0; i < 45; i++) w.realmTick(1); assert.equal(w.realm.party.phase, 'go'); w.recallParty(); assert.equal(w.recallParty().ok, false); assert.ok(ticks(w, () => !w.realm.party, 200));
});
test('erzak biterse ya da biri ağır yaralanırsa kendileri döner, kimse yolda ölmez', () => { const w = flat(), q = near(w); w.sendParty(q.id, 3); leave(w); for (let i = 0; i < 30; i++) w.realmTick(1); w.realm.party.food = 0; w.realmTick(1); assert.equal(w.realm.party.phase, 'back'); for (let i = 0; i < 900; i++) w.realmTick(1); assert.ok(w.villagers.every((v) => v.hp > 0)); assert.equal(w.realm.party, null); });
test('kaybolanı arayan heyet bulur; bulunmazsa üçüncü gün kendisi döner', () => {
  const lose = () => { const w = flat(14), q = near(w), v = w.adults[0]; q.st = 2; q.by = { id: v.id, n: v.name }; q.day = 1; v.away = 99; v.trek = { gone: 1, out: { x: 30, y: 30, w: 1, h: 1 } }; v.inside = w.center.id; w.realm.lost.push({ id: v.id, at: q.id, day: w.day }); return { w, q, v }; };
  const a = lose(); a.w.sendParty(a.q.id, 2, { free: false }); leave(a.w); const mate = a.w.crewOf()[0], was = a.w.trustOf(a.v, mate); assert.ok(ticks(a.w, () => !a.w.realm.party)); assert.equal(a.w.realm.lost.length, 0); assert.ok(!a.v.away && !a.v.trek); assert.ok(a.w.trustOf(a.v, mate) >= was + 25);
  const b = lose(); b.w.day += REALM.seek; b.w.realmDawn(); assert.equal(b.w.realm.lost.length, 0); assert.equal(b.v.away, 0); assert.ok(b.v.hp <= b.w.maxHp(b.v) * 0.4 + 1);
});
test('konak kurulur, yolu kısaltır, her sabah mal yollar; ateşi sönerse yeniden yakılır', () => {
  const w = flat(), q = near(w), t = w.legTime(w.realm.spots[0], q); assert.ok(w.sendParty(q.id, 3, { build: true, free: false }).ok); leave(w); assert.ok(ticks(w, () => !w.realm.party)); assert.ok(q.camp, 'konak var'); assert.ok(w.legTime(w.realm.spots[0], q) < t); const k = Object.keys(SPOTS[q.k].camp)[0], n = w.res[k] = 0; w.realmRoll = () => 1; w.realmDawn(); assert.ok(w.res[k] > n); w.day++; w.realmRoll = () => 0; w.realmDawn(); assert.ok(q.dark); w.res.wood = w.res.stone = 90; w.res.food = 200; assert.ok(w.canSend(q.id, 3, true).ok);
});
test('üç parça İlk Ateş\'i gösterir, bulununca köy hızlanır', () => {
  const w = flat(16), r = w.realm, f = r.spots.find((q) => q.k === 'flame'), p = { id: 1, ids: [], seen: [], load: {}, food: 9 }, crew = w.adults.slice(0, 3); p.ids = crew.map((v) => v.id); assert.equal(f.st, 0); for (const q of r.spots.filter((o) => o.id && o !== f)) { assert.equal(f.st, r.pieces >= REALM.pieces ? 1 : 0); if (q.st < 2) w.firstSight(p, q, crew); } assert.equal(f.st, 1); assert.equal(w.realmFx(), 1); w.firstSight(p, f, crew); assert.equal(w.realmFx(), REALM.flame); assert.ok(w.realmPath(0, f.id));
});
test('yanıt gelmezse heyetin başı karar verir; aile köye katılır', () => {
  const w = flat(), q = w.realm.spots.find((o) => o.k === 'hamlet'), n = w.villagers.length; w.sendParty(q.id, 3, { free: false }); leave(w); assert.ok((() => { for (let i = 0; i < 900 && !w.asks.some((a) => a.kind === 'Trek'); i++) w.realmTick(1); return w.asks.some((a) => a.kind === 'Trek'); })()); const a = w.asks.find((o) => o.kind === 'Trek'); w.answerAsk(a.id, 0); assert.equal(w.realm.party.guests, 2); assert.ok(ticks(w, () => !w.realm.party)); assert.ok(w.villagers.length >= n + 2); w.onTrek(a.data, -1);
});
test('köy kendi heyetini yollar; kapalıysa yollamaz', () => { const w = flat(14); w.step(); w.clock = 30; w.enemies = []; w.isGreat = () => false; w.realmTick(1); assert.equal(w.realm.party, null); w.setRealmAuto(true); for (const v of w.adults) v.inside = 0; w.res.food = 400; w.realmTick(1); assert.ok(w.realm.party, 'yola çıktılar'); });

// ---------- gezilebilen yerler ----------
import { makeSite } from '../public/src/sim/delve.js';
import { DELVE, SITES } from '../public/src/sim/realmdata.js';
const enter = (k = 'cave', n = 12) => { const w = flat(n), q = w.realm.spots.find((o) => o.k === k); w.realm.spots.forEach((o) => { o.st = 2; o.by ??= { id: 1, n: 'x' }; }); assert.ok(w.sendParty(q.id, 3, { free: false }).ok); leave(w); const p = w.realm.party; Object.assign(p, { at: q.id, phase: 'work', path: [], t: 0, need: 26 }); assert.ok(w.enterSite(p, q, w.crewOf())); return { w, q, p, s: q.site }; };
const reachable = (s, block = 0) => { const i = s.g.indexOf(3), seen = new Set([i]), l = [i]; while (l.length) { const a = l.pop(); for (const d of [1, -1, s.w, -s.w]) if (s.g[a + d] && s.g[a + d] !== block && !seen.has(a + d)) { seen.add(a + d); l.push(a + d); } } return seen; };
test('gezilebilen yer: her şeye ulaşılır, kenar hep duvar, aynı tohum aynı plan', () => {
  for (let seed = 1; seed < 60; seed++) for (const k in SITES) { const s = makeSite(seed, seed % 17 + 1, SITES[k].ring, k), all = reachable(s); assert.equal(s.g.length, DELVE.w * DELVE.h); for (const t of s.things) assert.ok(all.has(t.y * s.w + t.x), `${k} ${seed} ${t.t}`); for (let x = 0; x < s.w; x++) assert.ok(!s.g[x] && !s.g[(s.h - 1) * s.w + x]); for (let y = 0; y < s.h; y++) assert.ok(!s.g[y * s.w] && !s.g[y * s.w + s.w - 1]); assert.equal(s.things.filter((t) => t.t === 'prize').length, 1); assert.equal(new Set(s.things.map((t) => t.y * s.w + t.x)).size, s.things.length); } assert.deepEqual(makeSite(3, 4, 2, 'ruins'), makeSite(3, 4, 2, 'ruins'));
});
test('oyuncu adım adım yürütür: duvara girilmez, meşale azalır, çıkış girişten olur', () => {
  const { w, q, p, s } = enter(); assert.equal(w.delveStep(1, 1).ok, false); assert.ok(w.delveLead(true).ok); assert.ok(!w.asks.some((a) => a.kind === 'Site')); w.delveTick(1); assert.equal(s.turn, 0, 'yönetim oyuncuda, kimse yürümez'); const i = s.g.findIndex((v, n) => v && s.seen[n] && n !== s.y * s.w + s.x), way = w.delvePath(i % s.w, (i / s.w) | 0), light = s.light; w.delveStep(way[0][0] - s.x, way[0][1] - s.y); assert.equal(s.light, light - 1); assert.equal(w.delveExit().ok, false); const [x, y] = s.trail[0]; w.delveStep(x - s.x, y - s.y); assert.ok(w.delveExit().ok); assert.equal(p.delve, undefined); assert.ok(q.site, 'yarım kalan yer saklanır'); assert.equal(w.delveStep(1, 0).ok, false); assert.ok(ticks(w, () => !w.realm.party));
});
test('oyuncu susarsa heyet kendisi sürdürür; en dipteki bulununca yer bitmiş sayılır', () => {
  const { w, s } = enter('ruins'); w.delveLead(true); w.realm.party.delve.until = w.now - 1; w.delveTick(1); assert.ok(s.turn > 0); assert.equal(w.realm.party.delve.lead, false);
  const a = enter('ruins'), z = a.s.things.find((t) => t.t === 'prize'), n = a.w.arch.found.length; a.s.things = [z]; a.s.seen.fill(1); for (let i = 0; i < 400 && a.p.delve; i++) a.w.delveTick(1); assert.ok(a.q.cleared); assert.equal(a.q.site, undefined); assert.ok(a.p.load.gold >= SITES.ruins.prize.gold); assert.equal(a.w.arch.found.length, n + 1); assert.equal(a.w.enterSite(a.p, a.q, a.w.crewOf()), false, 'bir daha girilmez');
});
test('gölge yanına gelince ısırır, vurulunca dağılır; ağır yaralanan heyet kaçar, bulduğunun yarısını bırakır', () => {
  const { w, p, s } = enter('tower'); w.delveLead(true); const d = [[1, 0], [-1, 0], [0, 1], [0, -1]].find(([a, b]) => s.g[(s.y + b) * s.w + s.x + a] === 1); s.things = [{ id: 90, t: 'shade', x: s.x + d[0], y: s.y + d[1], hp: 3, awake: 1 }, { id: 91, t: 'prize', x: 1, y: 1 }]; for (let i = 0; i < 40 && !s.things[0].done && p.delve; i++) w.delveStep(...d); assert.ok(s.things[0].done || !p.delve); if (!p.delve) return; s.took = { gold: 20 }; w.crewOf()[0].hp = 7; w.delveStep(...d); assert.equal(p.delve, undefined); assert.equal(p.load.gold, 10); assert.ok(w.villagers.every((v) => v.hp > 0));
});
test('içerideyken kayıt ve geri çağırma', () => { const { w, p } = enter('oldmine'); w.delveLead(false); for (let i = 0; i < 8; i++) w.delveTick(1); const e = World.load(w.save()); for (let i = 0; i < 300 && w.realm.party; i++) { w.realmTick(1); e.realmTick(1); } assert.deepEqual(JSON.parse(JSON.stringify(e.realm)), JSON.parse(JSON.stringify(w.realm))); const b = enter('shrine'); b.w.recallParty(); assert.equal(b.p.delve, undefined); assert.equal(b.p.phase, 'back'); assert.ok(p); });
