import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, BUILDINGS } from '../public/src/sim/data.js';
import { FURN, VISIT, VISITS } from '../public/src/sim/rooms.js';

const C = N / 2;
const flat = () => { const w = new World(3); w.terrain.fill(GRASS); w.amount.fill(0); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.lodes = []; w.cores.length = 1; w.cores[0].x = 2; w.cores[0].y = 2; w.river = null; w.age = 1; w.day = 5; w.clock = 20; for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; w.mindOf(v); } w.traceRiver(); w.reindex(); return w; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('işi olmayan köylü içeri girer, en çok üç kişi; iş çıkınca ya da akşam çıkar', () => {
  const w = flat(), b = w.addBuilding('bath', C + 5, C + 4, true); w.reindex(); for (const k in w.priority) w.priority[k] = 0; for (const k of Object.keys(VISITS)) assert.ok(BUILDINGS[k], k);
  assert.ok(run(w, 30, () => w.villagers.filter((v) => v.inside === b.id).length === VISIT.most)); for (let k = 0; k < 200; k++) { w.step(); assert.ok(w.villagers.filter((v) => v.inside === b.id).length <= VISIT.most); } const o = World.load(w.save()); for (let k = 0; k < 100; k++) { o.step(); w.step(); } assert.equal(o.save(), w.save());
  assert.ok(run(w, 40, () => w.villagers.some((v) => v.inside === b.id))); w.priority.build = 3; for (const o of w.villagers) if (!o.inside) { o.visit = null; o.wait = 99; } assert.ok(w.place('house', C - 6, C + 4).ok); assert.ok(run(w, 6, () => w.villagers.some((v) => !v.inside && v.job?.kind === 'build')), 'iş çıkınca çıkar'); assert.ok(run(w, 400, () => w.phase === 'night')); run(w, 1); assert.ok(!w.villagers.some((q) => q.visit), w.phase);
});
test('eşya: bedeli ödenir, değişince malzeme geri gelir, yanlış odaya konmaz, etkisi olur', () => {
  const w = flat(), h = w.addBuilding('house', C + 5, C + 4, true), s = w.addBuilding('sawmill', C - 8, C + 4, true); w.reindex(); w.cap; const wood = (w.res.wood = 60); assert.ok(w.furnish(h, 'table').ok); assert.equal(w.res.wood, wood - FURN.table.cost.wood); assert.ok(w.furnish(h, 'rug').ok); assert.equal(w.res.wood, wood); assert.equal(w.furnish(h, 'bench').ok, false); assert.equal(w.furnish(s, 'rug').ok, false); assert.ok(w.furnish(s, 'bench').ok); assert.equal(w.furnPace(s), 1.08);
  const [a, b] = w.villagers; a.home = b.home = h.id; w.furnish(h, 'table'); w.lean(a, b, -40); const t = a.mind.trust[b.id]; w.roomDawn(); assert.ok(a.mind.trust[b.id] > t); w.furnish(h, 'stove'); assert.ok(w.furnRisk(a) < 1); const o = World.load(w.save()); assert.equal(o.byId.get(h.id).furn, 'stove'); w.res.stone = 0; w.unfurnish(h); assert.equal(w.res.stone, FURN.stove.cost.stone);
});
test('köy kendi karar veriyorsa ev halkı eşyasını kendi seçer; sorulsun modunda beklenir', () => {
  const w = flat(), h = w.addBuilding('house', C + 5, C + 4, true); w.reindex(); for (const v of w.villagers) v.home = h.id; w.day = 6; w.setMode(0); w.roomDawn(); assert.ok(!h.furn); w.setMode(2); w.roomDawn(); assert.ok(FURN[h.furn]); assert.ok(w.villagers[0].mem.some((m) => /koydu/.test(m.text)));
});
