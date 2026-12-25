import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, STONE, TRAIL } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x, C = N / 2;
const flat = () => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.lodes = []; for (const k in w.res) w.res[k] = 200; w.mapWater(); w.reindex(); return w; };
const add = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; };

test('geçit: köylü geçer, düşman kırar, küçük binanın yerine kurulur', () => {
  const w = flat(), X = C + 6, Y = C; add(w, 'house', X - 2, Y); add(w, 'house', X + 1, Y); const l = add(w, 'lantern', X, Y); assert.equal(w.walkCost(at(X, Y)), Infinity);
  assert.equal(w.canPlace('house', X, Y).ok, false); const wood = w.res.wood, r = w.place('passage', X, Y); assert.ok(r.ok, r.reason); assert.ok(!w.byId.get(l.id)); assert.ok(w.res.wood < wood + 1);
  assert.ok(w.walkCost(at(X, Y)) < Infinity, 'şantiyeyken de geçilir'); w.finish(r.building); assert.equal(w.walkCost(at(X, Y)), 0.5); assert.ok(w.siegeCost(at(X, Y)) > 3); assert.equal(w.canPlace('passage', X, Y).ok, false); assert.equal(w.canPlace('passage', X + 1, Y).ok, false, 'evin yerine kurulmaz');
  assert.ok(w.passRuns(X, Y)); const p = add(w, 'passage', X, Y + 6); add(w, 'house', X, Y + 7); add(w, 'house', X, Y + 4); assert.ok(!w.passRuns(p.x, p.y));
});
test('patika: yürünen yer iz tutar, hızlanır, yürünmeyince silinir, kayda girer', () => {
  const w = flat(), i = at(C + 8, C + 8); assert.equal(w.walkCost(i), 1); for (let n = 0; n < TRAIL.at[1] / TRAIL.step; n++) w.wear(i); assert.equal(w.trailOf(i), 2); assert.equal(w.walkCost(i), TRAIL.pace[2]);
  assert.equal(World.load(w.save()).tread[i], w.tread[i]); const o = JSON.parse(w.save()); delete o.tread; assert.equal(World.load(JSON.stringify(o)).tread[i], 0);
  w.trailsDawn(); w.trailsDawn(); assert.equal(w.trailOf(i), 1); for (let n = 0; n < 12; n++) w.trailsDawn(); assert.equal(w.trailOf(i), 0); w.road[i] = 1; w.wear(i); assert.equal(w.trailOf(i), 0);
});
test('geçişler katmanı dolambaçlı yeri kırmızı gösterir', () => {
  const w = flat(), X = C + 8; for (let y = C - 14; y < C + 14; y++) if (y !== C) w.terrain[at(X, y)] = STONE; const s = add(w, 'lantern', X, C);
  assert.deepEqual(w.passSpots(), [], 'kimse yürümüyorsa önermez'); w.tread[at(X - 1, C)] = 200; assert.deepEqual(w.passSpots(), [s]); assert.equal(w.layer('paths')[at(X, C)], -1);
  w.terrain[at(X, C + 1)] = GRASS; w.reindex(); assert.deepEqual(w.passSpots(), [], 'yanından geçiliyorsa önermez');
});
