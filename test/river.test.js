import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { TIME, N, GRASS, STONE, WATER, RIVER, DAM, BUILDINGS, setSize } from '../public/src/sim/data.js';
import { flowField } from '../public/src/sim/path.js';

const at = (x, y) => y * N + x;
/** Düz arazi, x=40'ta aşağı akan nehir, y=20 ve y=50'de geçit. */
const land = () => {
  const w = new World(3); w.age = 3;
  for (const k of Object.keys(w.res)) w.res[k] = 200;
  w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.spawnQueue = [];
  w.river = { path: Array.from({ length: 58 }, (_, k) => at(40, 3 + k)), fords: [17, 47] };
  for (const i of w.river.path) for (const j of [i, i + 1, i + N, i + N + 1]) w.terrain[j] = WATER;
  w.mapWater(); w.reindex(); return w;
};
const build = (w, type, x, y) => { for (const k of Object.keys(w.res)) w.res[k] = 200; const r = w.place(type, x, y); assert.ok(r.ok, r.reason); r.building.hp = r.building.maxHp; w.finish(r.building); return r.building; };

test('her haritada nehir çekirdekleri köyden koparmaz', () => {
  for (const map of ['valley', 'coast', 'highland']) for (const seed of [1, 7, 19, 33]) {
    const w = new World(seed, 'normal', map), f = flowField([at(w.center.x, w.center.y)], (i) => (w.terrain[i] >= STONE && !w.ford[i] ? Infinity : 1));
    assert.ok(w.river && w.river.fords.length >= 2, `${map} ${seed}`);
    for (const c of w.cores) assert.ok(f[at(c.x, c.y)] < Infinity, `${map} ${seed}`);
    for (const v of w.villagers) assert.ok(w.terrain[at(Math.floor(v.x), Math.floor(v.y))] < STONE);
  }
  assert.equal(new World(1, 'normal', 'islands').river, null);
});
test('nehir kayda girer; nehirsiz eski kayıt olduğu gibi açılır', () => {
  const w = land(), d = build(w, 'dam', 40, 30); d.level = 60; w.step();
  const k = World.load(w.save()); assert.deepEqual(k.river, w.river); assert.deepEqual([...k.ford], [...w.ford]); assert.equal(k.byId.get(d.id).level, d.level);
  const old = JSON.parse(w.save()); const s = old.w ?? old; delete s.river; delete s.surges;
  const o = World.load(JSON.stringify(old)); assert.equal(o.river, null); for (let i = 0; i < 40; i++) o.step();
});
test('geçitten ve köprüden yürünür, başka yerden yürünmez', () => {
  const w = land();
  assert.equal(w.walkCost(at(40, 20)), RIVER.ford); assert.equal(w.walkCost(at(40, 35)), Infinity); assert.equal(w.siegeCost(at(40, 35)), Infinity);
  const far = w.getField()[at(46, 35)]; build(w, 'bridge', 40, 34);
  assert.equal(w.walkCost(at(40, 35)), 1); assert.ok(w.getField()[at(46, 35)] < far);
  assert.equal(w.canPlace('bridge', 40, 20).ok, false); assert.equal(w.canPlace('bridge', 30, 40).ok, false); assert.equal(w.canPlace('house', 40, 40).ok, false);
});
test('köprü yıkılınca üstündeki köylü suda kalmaz', () => {
  const w = land(), b = build(w, 'bridge', 40, 34), v = w.villagers[0]; v.x = 41; v.y = 35; w.removeBuilding(b);
  assert.ok(w.walkCost(at(Math.floor(v.x), Math.floor(v.y))) < Infinity);
});
test('nem suya yakın tarlayı hızlandırır, kuru tarla eskisi gibidir', () => {
  const w = land(), near = build(w, 'farm', 42, 28), dry = build(w, 'farm', 20, 28), time = (b) => w.gatherOf('food', 'farm', b).workTime;
  assert.equal(w.soilOf(dry), 1); assert.ok(w.soilOf(near) > 1.1 && w.soilOf(near) <= 1.3); assert.ok(time(near) < time(dry));
  const y = (b) => w.gatherOf('food', 'farm', b).yield, wet = y(near); w.startEvent('drought'); assert.ok(w.happening('drought'));
  assert.equal(y(near), wet); assert.ok(y(dry) < wet);
});
test('baraj dolar, taşar, kapak açılınca boşalır ve arazi geri gelir', () => {
  const w = land(), b = build(w, 'dam', 40, 32), before = w.terrain.slice(), house = build(w, 'house', 42, 27);
  assert.equal(w.poolOf(b).every((i) => w.stream[i]), true); assert.ok(w.poolOf(b).length >= 12);
  const day = () => { for (let i = 0; i < TIME.day + TIME.dusk + TIME.night; i++) w.updateDam(b, 1); };
  for (let i = 0; i < 4 && !b.flood; i++) day();
  assert.ok(b.flood.length > 0); assert.equal(w.terrain[at(house.x, house.y)], GRASS); assert.ok(w.damp[at(35, 28)] > 0);
  for (let i = 0; i < 160; i++) w.updateDam(b, 1);
  b.open = true; for (let i = 0; i < 12; i++) day();
  assert.ok(b.level < DAM.ebb); assert.equal(b.flood, undefined); assert.deepEqual([...w.terrain], [...before]);
});
test('sel geçitteki düşmanı yaralar ve geri atar, köylüye dokunmaz', () => {
  const w = land(), b = build(w, 'dam', 40, 32); b.level = 20; assert.equal(w.releaseDam(b).ok, false); b.level = 100;
  w.spawnEnemy('shade', w.cores[0]); const e = w.enemies.at(-1), v = w.villagers[0]; e.x = 41; e.y = 50.5; e.hp = e.maxHp = 200; v.x = 41; v.y = 51; const hp = v.hp, f = w.getField()[at(41, 50)];
  assert.ok(w.releaseDam(b).ok); assert.equal(b.level, 0);
  while (w.surges.length) w.updateSurge(w.surges[0], 0.05);
  assert.equal(e.hp, 200 - DAM.hit); assert.ok(w.getField()[at(Math.floor(e.x), Math.floor(e.y))] > f); assert.equal(v.hp, hp);
});
test('dolu baraj yıkılırsa sel boşalır', () => {
  const w = land(), b = build(w, 'dam', 40, 32); b.level = 90; w.hurtBuilding(b, 1e6); assert.equal(w.surges.length, 1); assert.equal(w.byId.get(b.id), undefined);
});
test('su değirmeni atölyeyi hızlandırır, açık baraj akışı artırır, güç paylaşılır', () => {
  const w = land(), shop = build(w, 'sawmill', 36, 40); assert.equal(w.millBoost(shop), 0);
  assert.equal(w.canPlace('mill', 20, 40).ok, false);
  const m = build(w, 'mill', 38, 42), base = w.millBoost(shop); assert.ok(base > 0 && base <= 0.5);
  const b = build(w, 'dam', 40, 33); b.level = 80; b.open = true; assert.ok(w.millPower(m) > w.flow); assert.ok(w.millBoost(shop) >= base);
  b.open = false; for (const [x, y] of [[34, 43], [34, 46], [36, 46]]) build(w, 'mason', x, y);
  assert.ok(w.millBoost(shop) < base);
});
test('kapağı bilinen nehir akışı mevsimle değişir', () => { const w = land(), s = {}; for (const d of [1, 5, 9, 13, 17, 21, 25]) { w.day = d; s[w.season.id] = w.flow; } assert.ok(Object.values(s).length >= 2); for (const k in s) assert.equal(s[k], RIVER.flow[k]); });
