import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, STONE, TOOLS, FORGE, TECHS, GUARD } from '../public/src/sim/data.js';

const C = N / 2, at = (x, y) => y * N + x;
const flat = (...techs) => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.lodes = []; w.age = 3; for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; v.genes = Object.fromEntries(Object.keys(v.genes).map((k) => [k, [0, 0]])); } w.tech.done.push(...techs); w.mapWater(); w.reindex(); return w; };
const add = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; }, only = (w, k) => { for (const j in w.priority) w.priority[j] = j === k ? 3 : 0; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; }, near = (a, b) => assert.ok(Math.abs(a - b) < 1e-9, `${a} ${b}`);

test('tablo: her basamağın adı, tarifi ve bedeli var; buluşlar gerçek', () => {
  for (const [k, d] of Object.entries(TOOLS)) { const n = d.names.length; for (const l of [d.tech, d.cost, d.fx ?? d.hp, d.dps ?? d.fx]) assert.equal(l.length, n, k); for (let g = 1; g < n; g++) { assert.ok(TECHS[d.tech[g]], d.tech[g]); assert.ok(Object.keys(d.cost[g]).length); assert.ok((d.fx ?? d.dps)[g] > (d.fx ?? d.dps)[g - 1]); } }
});
test('buluş tek başına güç vermez: alet yapılır, yalnız kullanan hızlanır', () => {
  const w = flat(), v = w.villagers[0], o = w.villagers[1], t = (q) => w.gatherOf('wood', undefined, null, q).workTime, base = t(v); w.tech.done.push('tools'); assert.equal(t(v), base); v.used = { axe: w.day }; w.finishPiece('axe', 1); near(t(v), base / 1.3); assert.equal(t(o), base);
  const s = w.toolState('tools').find((q) => q.k === 'axe'); assert.deepEqual([s.known, s.made, s.have, s.users], [true, 1, 1, 1]); o.used = { axe: w.day }; assert.equal(w.toolState('tools')[0].users, 2);
});
test('ateş başında ilk aletler kendiliğinden yapılır, demir olanı Demirci ister', () => {
  const w = flat('tools'); only(w, 'craft'); for (const v of w.villagers.slice(0, 3)) v.used = { axe: 99 }; w.res.iron = 100; assert.ok(run(w, 120, () => w.villagers.filter((v) => v.kit?.axe === 1).length === 3)); assert.ok(w.res.wood < 100 && w.res.iron === 100); assert.equal(w.nextPiece(w.center), null);
  const b = add(w, 'smithy', C + 4, C + 4); assert.equal(w.nextPiece(b).g, 2); assert.ok(run(w, 90, () => w.villagers.some((v) => v.kit?.axe === 2))); assert.ok(w.res.iron < 100); assert.equal(w.forge.rack.axe1, 1);
});
test('sipariş öne geçer, tarifsiz ya da Demircisiz verilmez, iptal edilir', () => {
  const w = flat('tools'); assert.equal(w.orderTool('gear', 1).ok, false); assert.match(w.orderTool('axe', 2).reason, /Demirci/); assert.ok(w.orderTool('pick', 1).ok); assert.ok(w.orderTool('axe', 1).ok); assert.equal(w.nextPiece(w.center).k, 'pick'); w.dropOrder(0); assert.equal(w.nextPiece(w.center).k, 'axe');
  only(w, 'craft'); assert.ok(run(w, 60, () => w.forge.rack.axe1 === 1)); assert.equal(w.forge.queue.length, 0); const v = w.villagers[0]; w.takeTool(v, 'axe'); assert.equal(v.kit.axe, 1); assert.equal(w.forge.rack.axe1, 0);
});
test('bekçi takımı: çelik bütün eski güce denk, ezilen onarılana kadar bir basamak düşer', () => {
  const w = flat('armor', 'steel'), v = w.villagers[0]; v.guard = 1; const bare = w.maxHp(v), hit = w.guardHit(v); near(hit, GUARD.dps); w.handTool(v, 'gear', 3); near(w.maxHp(v) / bare, 1.4 * 1.25); near(w.guardHit(v) / hit, 1.3 * 1.2 * 1.25); v.dent = 1; near(w.maxHp(v) / bare, 1.4);
  add(w, 'smithy', C + 4, C + 4); only(w, 'craft'); w.res.iron = 5; w.res.coal = 0; assert.ok(run(w, 60, () => !v.dent)); assert.equal(w.res.iron, 4); v.guard = 0; w.forgeDawn(); assert.equal(w.forge.rack.gear3, 1); assert.equal(v.kit.gear, 0);
});
test('Devir: ustanın aleti çırağa kalır, acemininki askıya döner', () => {
  const w = flat('tools'), [a, b, c] = w.villagers; a.kit = { axe: 1 }; a.skill = { wood: 9999 }; b.skill = { wood: 200 }; w.passTools(a); assert.equal(b.kit.axe, 1); assert.equal(b.heir.n, a.name); near(w.toolFx(b, 'axe'), 1.3 * FORGE.heir); c.kit = { pick: 1 }; c.skill = {}; w.passTools(c); assert.equal(w.forge.rack.pick1, 1);
});
test('kazmadan kılıca: iki demir kazma bir demir takım olur', () => {
  const w = flat('tools', 'armor'), [g, a, b] = w.villagers; g.guard = 1; assert.equal(w.picksToSpear().ok, false); add(w, 'smithy', C + 4, C + 4); assert.match(w.picksToSpear().reason, /kazma/); a.kit = { pick: 2 }; b.kit = { pick: 2 }; w.forge.rack.pick1 = 1; assert.ok(w.picksToSpear().ok); assert.equal(g.kit.gear, 2); assert.equal((a.kit.pick || 0) + (b.kit.pick || 0), 1);
});
test('eski kayıt: herkes bugünkü gücüne denk aletle başlar, kayıt aletleri korur', () => {
  const w = flat('tools', 'armor', 'plough'); w.villagers[0].guard = 1; const o = JSON.parse(w.save()); delete o.forge; const q = World.load(JSON.stringify(o)), v = q.villagers[1]; assert.deepEqual([v.kit.axe, v.kit.pick, v.kit.share, v.kit.gear], [1, 1, 1, undefined]); assert.equal(q.villagers[0].kit.gear, 2); near(q.gatherOf('wood', undefined, null, v).workTime, w.gatherOf('wood').workTime);
  const s = World.load(q.save()); assert.equal(s.villagers[1].kit.axe, 1); assert.equal(s.forge.made.axe1, q.forge.made.axe1);
});
