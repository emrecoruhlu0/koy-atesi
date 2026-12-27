import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, GROVE, GROVE_KINDS, FRUITS, FOODS, GROUPS, TABLE, SEASONS } from '../public/src/sim/data.js';

const C = N / 2, at = (x, y) => y * N + x;
const flat = () => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.lodes = []; w.age = 3; for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; } w.mapWater(); w.reindex(); return w; };
const add = (w, x = C + 10, y = C) => { const b = w.addBuilding('nursery', x, y, true); w.reindex(); return b; }, only = (w, k) => { for (const j in w.priority) w.priority[j] = j === k ? 3 : 0; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };
const season = (w, id) => { while (w.season.id !== id) w.day++; }, tree = (w, x, y, kind = 0) => { const i = at(x, y); w.terrain[i] = FOREST; w.amount[i] = 25; w.fruit[i] = kind; w.ripe[i] = 0; return i; };

test('Fidanlık diker, fidan ağaç olur, yol kapanmaz', () => {
  const w = flat(), b = add(w); only(w, 'food'); assert.equal(w.groveKind(b), 'wood'); assert.ok(run(w, 60, () => w.saplings.length > 2), 'dikim'); assert.ok(w.saplings.every((s) => s.kind === 'wood' && ((s.i / N) | 0) % 3));
  const s = w.saplings[0].i; for (const v of w.villagers) { v.x = C + 0.5; v.y = C + 2.5; } for (let k = 0; k < 3; k++) w.groveDawn(); assert.equal(w.terrain[s], FOREST); assert.equal(w.amount[s], GROVE.amount); assert.equal(w.fruitAt(s), null);
});
test('meyve mevsiminde olgunlaşır, toplanır; oduncu meyve ağacını kesmez, öncelik verilirse keser', () => {
  const w = flat(), b = add(w); season(w, 'summer'); const i = tree(w, C + 14, C + 2, 1), nut = tree(w, C + 14, C + 4, 3); w.reindex(); w.groveDawn(); assert.equal(w.ripe[i], GROVE.daily); assert.equal(w.ripe[nut], 0); for (let k = 0; k < 9; k++) w.groveDawn(); assert.equal(w.ripe[i], GROVE.full);
  w.res.fruit = 0; only(w, 'food'); assert.ok(run(w, 90, () => w.res.fruit > 0), 'meyve gelir'); assert.ok(w.ripe[i] < GROVE.full);
  w.res.wood = 0; const v = w.villagers[0]; w.villagers = [v]; v.job = null; assert.equal(w.findJob('wood', v), null); w.favor[i] = 1; w.markFavs(); assert.equal(w.findJob('wood', v).tile, i); void b;
});
test('kışın dikilmez ve fidan büyümez; tür değişir; sınır aşılmaz', () => {
  const w = flat(), b = add(w); assert.ok(w.setGrove(b, 'apple')); assert.equal(w.setGrove(b, 'yok'), false); const p = w.plotFor(b); assert.ok(p >= 0 && (p % N) % 2 === 0 && ((p / N) | 0) % 2 === 0);
  w.sowTree(p, 'apple'); season(w, 'winter'); assert.equal(w.plotFor(b), -1); const left = w.saplings[0].left; w.groveDawn(); assert.equal(w.saplings[0].left, left); season(w, 'spring');
  for (let k = 0; k < 40; k++) { const q = w.plotFor(b); if (q < 0) break; w.sowTree(q, 'apple'); } assert.equal(w.saplings.length, GROVE.most.fruit); assert.match(w.groveLines(b).join(' '), /En çok 12/);
});
test('orman azalınca oduncu kestiği yere diker ve bir kez haber verir, orman bolken dikmez', () => {
  const w = flat(), i = at(C + 12, C + 12); w.log = []; assert.ok(w.replant(i, w.villagers[0])); assert.equal(w.saplings[0].self, 1); assert.equal(w.log.length, 2); assert.ok(w.replant(i + 3, w.villagers[0])); assert.equal(w.log.length, 2);
  for (let k = 0; k < GROVE.low; k++) tree(w, C - 16 + (k % 10), C - 16 + ((k / 10) | 0)); assert.equal(w.replant(i + 6, w.villagers[0]), false);
});
test('üstüne bina ya da yol gelen fidan silinir; bozuk toprakta meyve olmaz', () => {
  const w = flat(), i = at(C + 12, C + 12); w.sowTree(i, 'wood'); w.sowTree(i + 3, 'apple'); w.road[i] = 1; w.groveDawn(); assert.equal(w.saplings.length, 1); season(w, 'summer'); const t = tree(w, C + 14, C, 1); w.corrupt[t] = 1; w.ripe[t] = 4; w.groveDawn(); assert.equal(w.ripe[t], 0);
  w.terrain[t] = GRASS; w.groveDawn(); assert.equal(w.fruit[t], 0);
});
test('meyve sofrada ayrı çeşit; kayıt korur, eski kayıt açılır', () => {
  assert.equal(TABLE.mood.length, Object.keys(GROUPS).length + 1); assert.deepEqual(FOODS.fruit.group, ['fruit']); for (const k of FRUITS) assert.ok(GROVE_KINDS[k].when.every((s) => SEASONS.some((q) => q.id === s)));
  const w = flat(); for (const k in FOODS) w.res[k] = 0; w.res.fruit = 300; w.res.food = 300; w.dine(); assert.deepEqual([...w.table.groups].sort(), ['fruit', 'grain']); assert.ok(w.res.fruit < 300);
  const i = tree(w, C + 14, C, 2); w.ripe[i] = 5; w.sowTree(at(C + 12, C + 12), 'walnut'); const raw = w.save(), q = World.load(raw); assert.equal(q.fruitAt(i), 'mulberry'); assert.equal(q.ripe[i], 5); assert.equal(q.saplings.length, 1);
  const o = JSON.parse(raw); for (const k of ['fruit', 'ripe', 'saplings', 'groveTold']) delete o[k]; delete o.res.fruit; const p = World.load(JSON.stringify(o)); assert.equal(p.res.fruit, 0); assert.deepEqual(p.saplings, []); run(p, 5);
});
