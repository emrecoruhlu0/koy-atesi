import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, WATER } from '../public/src/sim/data.js';
import { FLOW } from '../public/src/sim/water.js';
import { FLOOR, ROCK } from '../public/src/sim/below.js';

const C = N / 2, at = (x, y) => y * N + x;
/** Düz ova, köyün 10 kare doğusunda aşağı akan dere. */
const flat = (river = true) => {
  const w = new World(3); w.terrain.fill(GRASS); w.amount.fill(0); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road', 'ditch']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.lodes = []; w.cores.length = 1; w.cores[0].x = 2; w.cores[0].y = 2; w.age = 3; w.clock = 1;
  for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; } w.river = null;
  if (river) { w.river = { path: Array.from({ length: N - 6 }, (_, k) => at(C + 10, 2 + k)), fords: [] }; for (const i of w.river.path) for (const d of [0, 1, N, N + 1]) w.terrain[i + d] = WATER; } w.traceRiver(); w.mapWater(); w.reindex(); return w;
};
const add = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; }, run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };
const flood = (w) => { w.day = 8; w.startEvent('flood'); w.day = 9; w.waterDawn(); };

test('sel: 3 kareye yayılır, tarla o gün ürün vermez, sonra çamuru bereket verir', () => {
  const w = flat(), near = add(w, 'farm', C + 6, C), far = add(w, 'farm', C + 2, C), house = add(w, 'house', C + 7, C + 5); assert.deepEqual(w.floodRisk().map((b) => b.id).sort(), [near.id, house.id].sort()); const t = w.gatherOf('food', 'farm', near).workTime; flood(w);
  assert.equal(near.drowned, 9); assert.equal(far.drowned, undefined); assert.ok(house.hp < house.maxHp); assert.ok(w.soak.length > 50); for (let k = 0; k < 9; k++) { const j = w.findJob('food', w.villagers[0]); assert.notEqual(j?.id, near.id); } w.day = 10; w.waterDawn(); assert.equal(w.soak.length, 0); assert.ok(w.gatherOf('food', 'farm', near).workTime < t);
});
test('set ve arık seli durdurur, baraj hepsini tutar', () => {
  for (const type of ['levee', 'channel']) { const w = flat(), b = add(w, 'farm', C + 6, C); w.tech.done.push('water'); for (let y = 0; y < N; y++) if (w.terrain[at(C + 9, y)] === GRASS && !w.bmap[at(C + 9, y)]) { w.res.stone = w.res.wood = 9; assert.ok(w.place(type, C + 9, y).ok || y < 9, `${type} ${y}`); w.ditch[at(C + 9, y)] ||= 2; } assert.equal(w.floodRisk().length, 0, type); flood(w); assert.equal(b.drowned, undefined); }
  const w = flat(), b = add(w, 'farm', C + 6, C); add(w, 'dam', C + 10, C - 12); flood(w); assert.equal(b.drowned, undefined);
});
test('arık suyu taşır: bağlıysa çevresi nemlenir, kopunca kurur', () => {
  const w = flat(), b = add(w, 'farm', C, C + 6); w.tech.done.push('water'); assert.ok(w.dampOf(b) < 2); for (let x = C + 9; x >= C + 3; x--) assert.ok(w.place('channel', x, C + 6).ok, w.canPlace('channel', x, C + 6).reason); assert.ok(w.dampOf(b) >= 2, w.dampOf(b)); w.demolish(C + 8, C + 6); assert.ok(w.dampOf(b) < 2);
  assert.ok(World.load(w.save()).ditch[at(C + 5, C + 6)] === 1);
});
test('kuraklık: susuz tarlaya kovayla su taşınır, taşınınca tam ürün verir', () => {
  const w = flat(false), b = add(w, 'farm', C + 4, C + 4), q = add(w, 'well', C - 4, C + 4); w.day = 8; w.startEvent('drought'); for (const k in w.priority) w.priority[k] = k === 'food' ? 3 : 0; q.water = 5; assert.ok(w.thirsty(b)); const dry = w.gatherOf('food', 'farm', b).yield; assert.ok(run(w, 60, () => b.pumped > w.now)); assert.ok(q.water <= 4); assert.ok(!w.thirsty(b)); assert.ok(w.gatherOf('food', 'farm', b).yield > dry);
  q.water = 0; b.pumped = 0; assert.equal(w.waterNear(b), null); assert.equal(w.bucketJob(w.villagers[0], () => true, () => true, () => 0), null);
});
test('kuyu ve fıçı: kuraklıkta içilir, susuz köyün morali düşer', () => {
  const w = flat(false), b = add(w, 'barrel', C + 4, C + 4); b.water = 3; w.day = 8; w.startEvent('drought'); w.waterDawn(); assert.ok(b.water < 3); b.water = 0; const m = w.morale; w.waterDawn(); assert.equal(w.morale, m - FLOW.thirst); add(w, 'watertower', C + 6, C + 6); assert.ok(!w.thirsty(add(w, 'farm', C + 9, C + 4)));
});
test('ocağa su dolar, kazı durur, madenciler boşaltır; tulumba hızlı, buharlı pompa kendi çeker', () => {
  const w = flat(false); w.lodes = [{ type: 'ore', x: C + 6, y: C, left: 260, name: 'Yatak' }]; const b = add(w, 'mine', C + 7, C), f = w.floorOf(b), { rock } = w.rockOf(b, f), spring = rock.indexOf(ROCK.spring); let i = spring - 1; f.cut.push(i); while (i % FLOOR.w > 3) f.cut.push(--i); for (let y = Math.min((i / FLOOR.w) | 0, 8); y <= Math.max((i / FLOOR.w) | 0, 8); y++) if (!f.cut.includes(y * FLOOR.w + 3)) f.cut.push(y * FLOOR.w + 3);
  assert.ok(w.springsIn(b, f) >= 1); assert.ok(w.leakOf(b, f) > 0); w.res.ore = 0; for (const k in w.priority) w.priority[k] = k === 'stone' ? 3 : 0; f.wet = 0.95; const left = w.lodes[0].left; assert.ok(run(w, 60, () => w.villagers.some((v) => v.under && v.working))); assert.equal(w.lodes[0].left, left); const s = w.now; assert.ok(run(w, 120, () => f.wet < 0.5), f.wet); const slow = w.now - s; assert.equal(w.villagers.length, 7);
  f.wet = 0.95; assert.match(w.canFit(b, 'handpump').reason, /buluş/); w.tech.done.push('water', 'steam'); assert.ok(w.fit(b, 'handpump').ok); const s2 = w.now; assert.ok(run(w, 60, () => f.wet < 0.5)); assert.ok(w.now - s2 < slow); w.res.block = 50; assert.ok(w.fit(b, 'steampump').ok); w.waterDawn(); f.wet = 0.9; w.villagers = []; for (let k = 0; k < 200; k++) w.waterTick(1); assert.equal(f.wet, 0);
});
