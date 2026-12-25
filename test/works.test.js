import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, STONE, WATER, BLOCK, BUILD, BUILDINGS } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x;
const flat = () => {
  const w = new World(3); w.age = 3; for (const k of Object.keys(w.res)) w.res[k] = 200;
  w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.spawnQueue = []; w.cores.forEach((c) => { c.x = 1; c.y = 1; });
  w.res.wood = w.res.stone = w.res.food = 100; w.mapWater(); w.reindex(); return w;
};
const put = (w, t, x0, y0, x1 = x0, y1 = y0) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { w.terrain[at(x, y)] = t; w.amount[at(x, y)] = t === WATER ? 0 : 20; } w.mapWater(); w.reindex(); };
const only = (w, k) => { w.res.food = 0; for (const q in w.priority) w.priority[q] = q === k ? 3 : 0; };
const done = (w, r) => { assert.ok(r.ok, r.reason); r.building.hp = r.building.maxHp; w.finish(r.building); return r.building; };

test('işaretli ağaç uzakta da olsa önce kesilir, bitince işaret kalkar', () => {
  const w = flat(), v = w.villagers[0]; put(w, FOREST, 36, 32, 37, 33); put(w, FOREST, 46, 32, 47, 33); v.x = 34.5; v.y = 32.5;
  assert.ok(w.findJob('wood', v).tile % N < 40);
  const r = w.setFavor(46, 32, 47, 33); assert.deepEqual([r.n, r.on, r.wood, r.stone], [4, true, 4, 0]);
  assert.ok(w.findJob('wood', v).tile % N >= 46);
  assert.equal(w.findJob('stone', v), null); // işaret başka kaynağı etkilemez
  only(w, 'wood'); w.res.wood = 0; for (let i = 0; i < 2400 && w.favs.length; i++) w.step();
  assert.equal(w.favs.length, 0); assert.ok(w.favor.every((q) => !q)); assert.equal(w.terrain[at(46, 32)], GRASS);
});
test('işaretli yer ulaşılamıyorsa köylü boş kalmaz', () => {
  const w = flat(), v = w.villagers[0]; put(w, FOREST, 36, 32); put(w, BLOCK, 48, 30, 52, 34); put(w, FOREST, 50, 32); w.setFavor(50, 32, 50, 32); v.x = 34.5; v.y = 32.5;
  assert.equal(w.findJob('wood', v).tile, at(36, 32));
});
test('alan yeniden seçilince öncelik kalkar, sisli kare işaretlenmez, kayda girer', () => {
  const w = flat(); put(w, STONE, 40, 40, 42, 40); w.fog[at(42, 40)] = 1; const farm = done(w, w.place('farm', 40, 42));
  let r = w.setFavor(40, 40, 42, 43); assert.deepEqual([r.stone, r.builds, r.on], [2, 1, true]);
  const l = World.load(w.save()); assert.deepEqual(l.favs, w.favs); assert.equal(l.byId.get(farm.id).first, true);
  r = w.setFavor(40, 40, 42, 43); assert.equal(r.on, false); assert.equal(w.favs.length, 0); assert.equal(farm.first, undefined);
  const old = JSON.parse(w.save()); delete old.favor; const o = World.load(JSON.stringify(old)); assert.deepEqual(o.favs, []); o.step();
});
test('öncelikli tarla ve şantiye yakındakinden önce seçilir', () => {
  const w = flat(), v = w.villagers[0]; v.x = 34.5; v.y = 32.5; done(w, w.place('farm', 36, 32)); const far = done(w, w.place('farm', 50, 32));
  far.first = true; assert.equal(w.findJob('food', v).id, far.id);
  w.res.wood = 100; w.place('house', 36, 28); const h = w.place('house', 50, 28).building; h.first = true; assert.equal(w.findJob('build', v).id, h.id); w.finish(h); assert.equal(h.first, undefined);
});
test('sağlam köprü göle kıyıdan uzanır, karşıya yol açar', () => {
  const w = flat(); put(w, WATER, 40, 0, 45, N - 1); const far = at(50, 32), v = w.villagers[0]; v.x = 34.5; v.y = 32.5;
  assert.equal(w.canPlace('deck', 38, 32).ok, false); assert.equal(w.canPlace('deck', 43, 32).ok, false); assert.equal(w.canPlace('bridge', 40, 32).ok, false);
  assert.equal(w.getField()[far], Infinity); assert.equal(w.canReach(v, { x: 50, y: 32, w: 1, h: 1 }), false);
  for (let x = 40; x <= 45; x++) { w.res.stone = w.res.wood = 200; assert.ok(w.place('deck', x, 32).ok); }
  only(w, 'build'); for (let i = 0; i < 2400 && w.buildings.some((b) => !b.built); i++) w.step();
  assert.ok(w.buildings.every((b) => b.built), 'köylüler kare kare uzatır');
  assert.equal(w.walkCost(at(42, 32)), 0.5); assert.ok(w.getField()[far] < Infinity); assert.ok(w.canReach(v, { x: 50, y: 32, w: 1, h: 1 }));
  assert.equal(w.deckMask(42, 32), 10); assert.equal(w.deckMask(40, 32) & 8, 8);
  v.x = 42.5; v.y = 32.5; assert.ok(w.demolish(42, 32)); assert.ok(w.walkCost(at(Math.floor(v.x), Math.floor(v.y))) < Infinity);
});
test('sağlam köprü kayalıktan geçer, altındaki kaya kazılmaz; planı sırayla kurulur', () => {
  const w = flat(), v = w.villagers[0]; put(w, STONE, 40, 0, 42, N - 1);
  for (let x = 40; x <= 42; x++) assert.ok(w.plan('deck', x, 32).ok); w.runPlans(); assert.equal(w.plans.length, 0);
  for (const b of w.buildings.filter((q) => q.type === 'deck')) w.finish(b);
  assert.equal(w.walkCost(at(41, 32)), 0.5); assert.notEqual(w.nextTile(at(40, 31), STONE), at(40, 32)); v.x = 38.5; v.y = 32.5; assert.notEqual(w.findJob('stone', v).tile, at(40, 32));
});
test('şantiye adım adım ilerler, her binanın adımları tanımlı', () => {
  const w = flat(), b = w.place('house', 40, 40).building, seen = [];
  for (let p = 0; p <= 1; p += 0.02) { b.progress = p; const s = w.stageOf(b); assert.ok(s.u >= 0 && s.u <= 1.0001); if (seen.at(-1) !== s.name) seen.push(s.name); }
  assert.deepEqual(seen, BUILD.steps.house.names);
  w.terrain[at(40, 40)] = FOREST; b.progress = 0; assert.equal(w.stageOf(b).name, 'Ağaçlar kesiliyor'); w.terrain[at(40, 40)] = GRASS; b.cut = 0; assert.equal(w.stageOf(b).step, 1);
  for (const t in BUILD.kinds) assert.ok(BUILDINGS[t] && BUILD.steps[BUILD.kinds[t]], t);
});
test('köylünün yolculuğu gerçek hedefi gösterir', () => {
  const w = flat(), v = w.villagers[0]; w.villagers = [v]; w.reindex(); const farm = done(w, w.place('farm', 50, 32)); only(w, 'food'); v.x = 36.5; v.y = 32.5; assert.equal(w.errand(v), null);
  for (let i = 0; i < 30; i++) w.step();
  const e = w.errand(v); assert.equal(e.b, farm); assert.equal(e.here, false); assert.equal(e.steps, v.path.length); assert.ok(e.time > 0);
  let t = 0; while (!v.working && t < 60) { w.step(); t += 0.05; } assert.ok(Math.abs(t - e.time) < 2, `${t} / ${e.time}`); assert.equal(w.errand(v).here, true);
  v.inside = w.center.id; assert.equal(w.errand(v), null);
});

test('bekçiler aracı: alandaki kışlalar seçilir, sancaklar çakışmadan yan yana dikilir', () => {
  const w = new World(3); w.terrain.fill(GRASS); w.corrupt.fill(0); const put = (x, y) => w.addBuilding('barracks', x, y, true);
  const a = put(24, 24), b = put(28, 24), c = put(40, 40); w.reindex(); for (const q of [a, b, c]) q.want = 3;
  assert.deepEqual(w.squadsIn(22, 22, 30, 27).map((q) => q.id), [a.id, b.id]); assert.equal(w.squadsIn(2, 2, 4, 4).length, 0);
  const v = w.villagers[0]; v.guard = c.id; v.inside = 0; v.x = 10.5; v.y = 10.5; assert.deepEqual(w.squadsIn(9, 9, 12, 12).map((q) => q.id), [c.id], 'bekçiden kışlasına');
  assert.ok(w.sendSquads([a, b, c], 24, 34)); const tiles = [a, b, c].flatMap((q) => [-1, 0, 1].map((i) => `${Math.floor(q.post.x) + i},${q.post.y}`)); assert.equal(new Set(tiles).size, 9);
  for (const q of [a, b, c]) assert.ok(Math.hypot(q.post.x - 24, q.post.y - 34) < 6);
  const old = { ...a.post }; for (let y = 44; y < 64; y++) for (let x = 0; x < 24; x++) w.terrain[y * 64 + x] = WATER; w.regions = null; assert.equal(w.sendSquads([a], 8, 56), false); assert.deepEqual(a.post, old, 'olmazsa yer değişmez');
});
