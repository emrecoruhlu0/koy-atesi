import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { NEAR, JOINTS } from '../public/src/sim/neighbours.js';

const make = (seed = 3, size = 96, day = 9) => { const w = new World(seed, 'normal', 'valley', null, size); for (const k of Object.keys(w.res)) w.res[k] = 100; w.day = day; w.makeForecast(); while (w.adults.length < 10) w.addVillager(); return w; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('her köylünün her komşu için kendi fikri var, oradan gelen onları sever', () => {
  const w = make(), id = w.allies[0].id, v = w.adults[0], all = new Set(w.adults.map((o) => w.viewOf(o, id).n)); assert.ok(all.size > 2); w.mindOf(v); v.folk = id; assert.ok(w.viewOf(v, id).n >= NEAR.like); assert.ok(w.viewLines(v).some((t) => t.includes('orada doğdu')));
});
test('akın köyü soğutur, armağan ısındırır, fikirler zamanla durulur', () => {
  const w = make(), a = w.allies[0], v = w.adults[0], was = w.folkView(a.id).avg; w.folkFeel(a.id, -40, 'köyümüze akın ettiler'); const m = w.folkView(a.id); assert.ok(m.avg < was - 20); assert.ok(m.hate.length > 3); assert.equal(m.why[0].t, 'köyümüze akın ettiler'); const n = w.viewOf(v, a.id).n; w.viewsDawn(); assert.ok(w.viewOf(v, a.id).n > n); w.folkFeel(a.id, 60); assert.ok(w.folkView(a.id).avg > m.avg + 30);
});
test('köy soğuduğu müttefiki bırakmak ister, oyuncu karar verir', () => {
  const w = make(), a = w.allies[0]; a.bond = 70; assert.ok(w.makePact(a).ok); w.folkFeel(a.id, -80, 'ittifakı bozdular'); w.folkDemand(); const q = w.asks.find((o) => o.kind === 'Folk'); assert.ok(q); const joy = w.villageJoy(); assert.ok(w.answerAsk(q.id, 0).ok); assert.equal(a.pact, false); assert.ok(w.villageJoy() > joy); w.folkDemand(); assert.ok(!w.asks.some((o) => o.kind === 'Folk'));
});
test('elçi gider, döner, fikri değişir', () => {
  const w = make(), a = w.allies[0], { v } = w.envoys(a)[0]; assert.ok(w.sendEnvoy(a, v.id).ok); assert.equal(w.canEnvoy(a).ok, false); assert.equal(w.envoyOut(a), v); const was = w.viewOf(v, a.id).n; w.day += NEAR.envoy.days; run(w, 1); assert.ok(!v.away && !v.envoy); assert.notEqual(w.viewOf(v, a.id).n, was);
});
test('şölen dostluğu artırır, konuk çağırır, arka arkaya kurulmaz', () => {
  const w = make(), a = w.allies[0], b = a.bond, f = w.res.food; assert.ok(w.holdFeast(a).ok); assert.equal(a.bond, b + NEAR.feast.bond); assert.equal(w.res.food, f - NEAR.feast.food); assert.ok(w.kinfolk.some((p) => p.camp === a.id && p.way === 'visit')); w.res.food = 100; assert.equal(w.canFeast(a).ok, false);
});
test('ortak iş biter, etkisi aranız bozulunca durur', () => {
  const w = make(), a = w.allies[0]; a.bond = 40; assert.ok(w.startJoint(a, 'beacon').ok); assert.equal(w.adults.filter((v) => v.joint).length, 2); assert.equal(w.canJoint(a, 'road').ok, false); for (let i = 0; i < NEAR.joint.days; i++) w.neighboursDawn(); assert.ok(w.shares(a, 'beacon')); assert.equal(a.favor, 1); assert.equal(w.troopOf(a), 1); a.bond = -40; assert.equal(w.troopOf(a), 0); for (const d of Object.values(JOINTS)) assert.ok(d.text);
});
test('yardım borç bırakır, borç mal ya da savaşçı getirir', () => {
  const w = make(), a = w.allies[0]; assert.equal(w.canCall(a, 'goods').ok, false); w.onHelp({ ally: a.id, hungry: true }, 0); assert.equal(a.favor, 1); assert.ok(w.callFavor(a, 'guard').ok); assert.equal(a.favor, 0); w.alliesArrive(); assert.ok(w.golems.filter((g) => g.ally === a.id).length >= 2);
});
test('arabuluculuk rakipleri barıştırır', () => {
  let won = 0; for (let s = 1; s < 25; s++) { const w = make(s, 64), a = w.allies.find((q) => w.rivalOf(q.id)), o = w.allyOf(w.rivalOf(a.id)); assert.equal(w.canCalm(a).ok, false); a.bond = o.bond = 50; const r = w.makeCalm(a); assert.ok(r.ok); if (r.won) { won++; assert.equal(w.rivalOf(a.id), null); } else assert.equal(w.canCalm(a).ok, false); } assert.ok(won > 8 && won < 24, `${won}`);
});
test('kayıt aynen sürer, fikirsiz eski kayıt açılır', () => {
  const w = new World(21, 'normal', 'valley', null, 96); w.day = 6; w.sendEnvoy(w.allies[0], w.envoys(w.allies[0])[0]?.v.id); run(w, 300, () => w.over); const u = World.load(w.save()); run(w, 60); run(u, 60); assert.equal(u.save(), w.save()); const o = JSON.parse(w.save()); for (const v of o.villagers) if (v.mind) delete v.mind.of; for (const a of o.allies) { delete a.favor; delete a.shared; } const x = World.load(JSON.stringify(o)); run(x, 60); assert.ok(x.folkView(x.allies[0].id));
});
test('enerji her yapı için ne olduğunu ve ne yapılacağını söyler', () => {
  const w = make(3, 96, 9), b = w.addBuilding('windmill', 44, 40, true); w.reindex(); const s = w.powerState(b); assert.equal(s.k, 'lone'); assert.ok(s.fix.includes('Güç Direği')); b.off = true; assert.equal(w.powerState(b).k, 'off');
});
