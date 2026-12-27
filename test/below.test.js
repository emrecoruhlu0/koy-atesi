import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { DELVE, ROCK, FLOOR } from '../public/src/sim/below.js';

const C = N / 2;
const flat = (far = 10, left = 260) => {
  const w = new World(3); w.river = null; w.terrain.fill(GRASS); w.amount.fill(0); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.cores.length = 1; w.cores[0].x = 2; w.cores[0].y = 2; w.age = 3;
  for (const k in w.res) w.res[k] = 40; w.res.food = 900; for (const v of w.villagers) { v.born = -5; v.guard = 0; } w.lodes = [{ type: 'ore', x: C + far, y: C, left, name: 'Cevher yatağı' }]; w.mapWater(); w.reindex();
  const b = w.addBuilding('mine', C + far + 1, C, true); w.reindex(); for (const k in w.priority) w.priority[k] = k === 'stone' ? 3 : 0; w.clock = 1; return { w, b };
};
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('kat tohumdan çıkar: üç cep, ağız açık, ilk cevher yakın; kayıt aynı katı verir', () => {
  const { w, b } = flat(), f = w.floorOf(b), { rock, ores } = w.rockOf(b, f); assert.ok(ores >= 24 && ores <= 30, ores); assert.equal(f.cut[0], FLOOR.mouth); assert.ok(rock.some((r) => r === ROCK.spring)); assert.ok(w.treeOf(f).dist[w.nextCut(b, f).stand] <= 5);
  const q = World.load(w.save()), o = q.byId.get(b.id); assert.deepEqual([...q.rockOf(o, q.floorOf(o)).rock], [...rock]);
});
test('madenci iner, kazar, sırtında yükle çıkar ve depoya götürür', () => {
  const { w, b } = flat(); assert.ok(run(w, 60, () => w.villagers.some((v) => v.under))); assert.ok(run(w, 60, () => w.villagers.some((v) => v.under && v.carry?.res === 'ore'))); const c = w.villagers.find((v) => v.carry).carry.n; assert.ok(c >= DELVE.hand - 3 && c <= DELVE.hand + 3, c);
  const was = w.res.ore; assert.ok(run(w, 60, () => w.res.ore > was)); assert.ok(w.lodes[0].left < 260);
});
test('kazdıkça kat açılır ve kazı yeri uzaklaşır, akşam herkes yukarı çıkar', () => {
  const { w, b } = flat(6); w.res.ore = 0; run(w, 120); const f = w.floorOf(b); assert.ok(f.cut.length > 5, f.cut.length); assert.ok(run(w, 400, () => w.phase === 'night' && !w.villagers.some((v) => v.under)));
});
test('ray: bedeli ödenir, döşenir, araba yükü tek seferde taşır, demir ray iki katı alır', () => {
  const { w, b } = flat(12); assert.match(w.layTrack(b).reason, /buluş/); w.tech.done.push('carts', 'tools', 'armor'); const c = w.trackOffer(b); assert.ok(c.ok, c.reason); assert.ok(c.crew < c.hands); const wood = w.res.wood; w.layTrack(b); assert.equal(w.res.wood, wood - c.cost.wood); assert.ok(c.path.every((i) => w.rails[i]));
  assert.equal(w.canPlace('house', c.path[0] % N, (c.path[0] / N) | 0).ok, false); assert.ok(run(w, 150, () => w.trackOf(b)), 'döşenmedi'); w.res.ore = 0; assert.ok(run(w, 150, () => w.villagers.some((v) => v.job?.tub?.n === 12 && v.under?.out)), 'araba çıkmadı'); const was = w.res.ore; assert.ok(run(w, 60, () => w.res.ore >= was + 12));
  assert.match(w.ironTrack(b).reason, /Demirci/); w.addBuilding('smithy', C - 6, C + 4, true); w.reindex(); w.res.iron = 100; assert.ok(w.ironTrack(b).ok); while (b.track.want) w.stripDone(b.id); assert.equal(b.track.kind, 2); assert.ok(w.res.iron < 100);
});
test('araba yarıda kalırsa yük kaybolmaz; depo yıkılırsa ray boşa düşer', () => {
  const { w, b } = flat(12); w.tech.done.push('carts'); w.layTrack(b); b.track.laid = 99; b.heap = { ore: 12 }; assert.ok(run(w, 60, () => w.villagers.some((v) => v.job?.tub && v.under?.out))); const v = w.villagers.find((o) => o.job?.tub); w.dropJob(v); assert.equal(b.heap.ore, 12); assert.ok(!v.under);
  b.track.to = 9999; w.belowDawn(); assert.equal(b.track, undefined); assert.ok(!w.rails.some((r) => r));
});
test('hava: uzak kazı yavaşlar, baca ve körük açar', () => {
  const { w, b } = flat(), f = w.floorOf(b); for (let x = 4; x < 24; x++) f.cut.push(8 * FLOOR.w + x); const deep = 8 * FLOOR.w + 23; assert.ok(w.airAt(b, f, deep) < 0.7); b.bellows = true; const k = w.airAt(b, f, deep); assert.ok(k > 0.7 && k < 1); f.vents.push(deep); assert.equal(w.airAt(b, f, deep), 1);
  f.vents = []; f.aim = deep + 1; assert.ok(w.fit(b, 'vent').ok); assert.ok(run(w, 200, () => f.vents.length === 1));
});
test('oyuncunun işareti önce kazılır', () => { const { w, b } = flat(), f = w.floorOf(b), aim = 3 * FLOOR.w + 3; assert.ok(w.aimCut(b, aim)); for (let n = 0; n < 12 && f.aim !== undefined; n++) w.openCut(b, f, w.nextCut(b, f).tile); w.nextCut(b, f); assert.ok(f.cut.includes(aim)); assert.equal(f.aim, undefined); });
test('eski kayıttaki ocak ilk raya kadar eski usul taşır', () => { const { w } = flat(); const o = JSON.parse(w.save()); delete o.belowOn; const q = World.load(JSON.stringify(o)); assert.equal(q.buildings.find((b) => b.type === 'mine').easy, true); assert.equal(World.load(w.save()).buildings.find((b) => b.type === 'mine').easy, undefined); });
