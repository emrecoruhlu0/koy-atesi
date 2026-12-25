import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ENEMIES, LORD, PLANS, NOMADS, RELICS, TIME } from '../public/src/sim/data.js';

const make = (seed = 3, day = 8) => { const w = new World(seed, 'normal', 'valley', null, 96); for (const k of Object.keys(w.res)) w.res[k] = 200; w.day = day; w.makeForecast(); return w; };
const power = (list) => list.reduce((s, t) => s + ENEMIES[t].budget, 0);
const planned = (kind, seed) => { const w = make(seed); w.lord.plan = { kind, known: false, off: false, ambush: false, was: [...w.forecast.list], from: [...w.forecast.from] }; w.shapeRaid(kind); return w; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('her oyunun Efendisi başka, aynı tohumda aynı', () => {
  const who = (s) => { const l = new World(s).lord; return `${l.name} ${l.temper}`; };
  assert.equal(who(7), who(7)); assert.ok(new Set(Array.from({ length: 40 }, (_, s) => who(s * 977 + 1))).size > 8);
});
test('plan saldırıyı büyütmeden biçimini değiştirir', () => {
  for (const kind of Object.keys(PLANS)) { const w = planned(kind), was = power(w.lord.plan.was); assert.ok(power(w.forecast.list) <= was * 1.03 + 0.5, `${kind} ${power(w.forecast.list)} / ${was}`); assert.ok(w.forecast.list.length > 0); if (PLANS[kind].types) assert.ok(w.forecast.list.filter((t) => PLANS[kind].types.includes(t)).length > 0, kind); }
  assert.equal(new Set(planned('siege').forecast.from).size, 1);
});
test('savunmana göre plan seçer: kule çoksa tünel öne çıkar', () => {
  const s = { towers: 0, walls: 0, gates: 0, lights: 0, wood: 0, devices: 0, guards: 0, food: 0 }; assert.ok(PLANS.tunnel.weigh({ ...s, towers: 8 }) > PLANS.tunnel.weigh(s) * 3); assert.equal(PLANS.sabotage.weigh(s), 0); assert.ok(PLANS.sabotage.weigh({ ...s, devices: 2 }) > 0);
});
test('iz sürülür, plan öğrenilir ve bozulur', () => {
  const w = planned('swarm'); w.enemies = []; w.wild = []; w.leaveTrace(); assert.ok(w.lord.trace); assert.ok(w.track().ok); assert.equal(w.canTrack().ok, false);
  assert.ok(run(w, 110, () => w.lord.plan.known), 'gözcü izin sonuna varamadı'); const a = w.asks.find((q) => q.kind === 'Plan'), n = power(w.lord.plan.was); assert.ok(w.answerAsk(a.id, 0).ok); assert.ok(power(w.forecast.list) < n * 0.85); assert.equal(w.asks.length, 0);
});
test('pusu kurulunca düşman yaralı gelir', () => {
  const w = planned('swarm'); w.knowPlan(); w.answerAsk(w.asks[0].id, 1); w.clock = TIME.day + TIME.dusk - 0.1; w.phase = 'dusk'; assert.ok(run(w, 20, () => w.raiders.length)); const e = w.raiders[0]; assert.ok(e.hp <= e.maxHp * (LORD.ambush + 0.01));
});
test('söz geceleri boş geçirir, çekirdeğe dokununca bozulur', () => {
  const w = make(3, 9); w.onPact({ want: 'mana' }, 0); assert.ok(w.lord.pact); if (!w.isGreat()) assert.equal(w.forecast.list.length, 0); w.breakPact(); assert.equal(w.lord.pact, null); assert.ok(w.forecast.list.length > 0); assert.ok(w.lord.anger >= 2);
});
test('yanıtlanmayan karar kendiliğinden düşer, parası olmayan seçemez', () => {
  const w = make(); w.nomads = { kind: 'story', n: 3, x: 40, y: 40, state: 'wait' }; const a = w.askPlayer({ kind: 'Nomads', title: 'x', text: 'y', opts: [{ label: 'a', cost: { food: 999 } }] }); assert.equal(w.answerAsk(a.id, 0).ok, false); w.clock = TIME.day + TIME.dusk + 1; w.expireAsks(); assert.equal(w.asks.length, 0); assert.equal(w.nomads.state, 'out');
});
test('her göçebe türü her karşılamada sorunsuz biter', () => {
  for (const kind of Object.keys(NOMADS)) for (const state of ['in', 'watched', 'out']) for (let s = 1; s < 5; s++) { const w = make(s); w.nomads = { kind, n: 3, x: 40, y: 40, state }; w.nomadDawn(); assert.equal(w.nomads, null); assert.ok(w.res.food >= 0 && w.res.mana >= 0); w.step(); }
  const a = make(), b = make(); for (const [w, state] of [[a, 'in'], [b, 'watched']]) { w.nomads = { kind: 'spy', n: 3, x: 1, y: 1, state }; w.nomadDawn(); } assert.ok(a.res.food < 200); assert.equal(b.res.food, 200); assert.equal(b.lord.caught, b.day);
});
test('yadigârlar bir kez gelir ve her sabah etki eder', () => {
  const w = make(); for (const k in RELICS) { void k; assert.ok(w.giveRelic('')); } assert.equal(new Set(w.relics).size, Object.keys(RELICS).length); assert.equal(w.giveRelic(''), null); w.res.food = 10; w.relicDawn(); assert.equal(w.res.food, 15);
});
test('günler akar, kayıt aynen sürer, eski kayıt açılır', () => {
  const w = new World(11, 'normal', 'valley', null, 96); run(w, 245 * 5, () => w.over); const u = World.load(w.save()); run(w, 100); run(u, 100); assert.equal(u.save(), w.save());
  const o = JSON.parse(new World(4).save()); for (const k of ['lord', 'lrng', 'asks', 'relics', 'nomads', 'lastNomad']) delete o[k]; const old = World.load(JSON.stringify(o)); run(old, 5); assert.ok(old.lord.name); assert.deepEqual(old.asks, []);
});
