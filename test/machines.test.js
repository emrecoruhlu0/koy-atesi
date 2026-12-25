import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, STONE, GRID, TIME } from '../public/src/sim/data.js';
const C = N / 2, flat = () => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.sights = []; w.ruins = []; w.enemies = []; w.lodes = []; for (const k in w.res) w.res[k] = 100; w.age = 2; w.reindex(); return w; };
const add = (w, t, x, y) => w.addBuilding(t, x, y, true), run = (w, s) => { for (let t = 0; t < s; t += GRID.tick) w.gridTick(); };
test('enerji: direk hattı kurar, testere köylüsüz odun keser, direk yıkılınca durur', () => {
  const w = flat(), b = add(w, 'boiler', C + 6, C), s = add(w, 'autosaw', C + 15, C); w.terrain[C * N + C + 19] = FOREST; w.amount[C * N + C + 19] = 40;
  run(w, 10); assert.equal(s.pw, 0); const p = add(w, 'pole', C + 11, C); assert.equal(w.grids.length, 1); const coal = w.res.coal, wood = w.res.wood;
  run(w, 100); assert.equal(s.pw, 1); assert.ok(w.res.wood > wood + 20); assert.ok(w.res.coal < coal); assert.ok(b.load > 0);
  const c = World.load(w.save()); assert.equal(c.grids.length, 1); w.removeBuilding(p); run(w, 1); assert.equal(s.pw, 0);
});
test('enerji: az güç paylaşılır, öncelikli makine önce doyar, volan açığı kapatır', () => {
  const w = flat(); w.phase = 'night'; const m = add(w, 'windmill', C + 6, C); add(w, 'pole', C + 9, C); const l = [0, 1, 2, 3, 4, 5, 6].map((i) => add(w, 'floodlight', C + 7 + i, C + 4)); w.outputOf = (b) => (b === m ? 7 : 0);
  run(w, 1); assert.ok(l.every((q) => Math.abs(q.pw - 0.5) < 1e-9)); l[0].vital = true; run(w, 1); assert.equal(l[0].pw, 1); assert.ok(l[1].pw < 0.5);
  const f = add(w, 'flywheel', C + 10, C + 1); f.charge = 500; run(w, 1); assert.ok(l.every((q) => q.pw === 1)); assert.ok(f.charge < 500);
});
test('enerji: reaktör yıkılınca patlar, bobin güçsüz susar', () => {
  const w = flat(), r = add(w, 'reactor', C + 8, C), h = add(w, 'house', C + 11, C), hp = h.hp; w.hurtBuilding(r, 9999); assert.ok(h.hp < hp);
  const k = add(w, 'coil', C - 8, C); w.enemies.push({ id: 9999, type: 'crawler', x: C - 6, y: C, hp: 50, maxHp: 50, next: -1, t: 0 }); w.gridTick(); assert.equal(k.dim, true);
});
test('enerji: yoğunlaştırılan makine hızlanır, daha çok enerji ister', () => {
  const make = (push) => { const w = flat(); add(w, 'boiler', C + 6, C); add(w, 'pole', C + 9, C); const s = add(w, 'autosaw', C + 11, C); for (let k = 0; k < 4; k++) { w.terrain[(C + k) * N + C + 15] = FOREST; w.amount[(C + k) * N + C + 15] = 90; } if (push) assert.ok(w.setPush(s, true)); const wood = w.res.wood; run(w, 60); return [w.res.wood - wood, s.ask, s.hp]; };
  const a = make(false), b = make(true); assert.ok(b[0] > a[0] * 1.35, `${a} ${b}`); assert.ok(Math.abs(b[1] - a[1] * GRID.push.use) < 1e-9); assert.ok(b[2] < a[2]);
});
test('enerji: pompa sular, matkap kazar, otomat atölyeyi çalıştırır, ısı merkezi evi ısıtır', () => {
  const w = flat(); for (let k = 0; k < 3; k++) add(w, 'reactor', C + 6 + k * 3, C + 8); add(w, 'pole', C + 9, C + 5); w.res.mana = 140;
  const p = add(w, 'pump', C + 6, C + 5), f = add(w, 'farm', C + 5, C + 1), d = add(w, 'drill', C + 12, C + 5), a = add(w, 'automat', C + 9, C + 3), m = add(w, 'sawmill', C + 10, C + 1), i = (C + 5) * N + C + 16; w.terrain[i] = STONE; w.amount[i] = 60;
  const soil = w.soilOf(f), stone = w.res.stone, plank = w.res.plank; run(w, 60); assert.ok(w.soilOf(f) > soil, 'pompa'); assert.ok(w.res.stone > stone, 'matkap'); assert.ok(w.res.plank > plank, 'otomat'); assert.equal(w.gridOf(p), w.gridOf(d)); assert.ok(a.pw >= 0 && m.built); // odun yedeğe inince otomat bekler
  const q = flat(); add(q, 'reactor', C + 6, C + 8); add(q, 'pole', C + 9, C + 6); add(q, 'heater', C + 9, C + 4); const h = add(q, 'house', C + 10, C + 1); q.villagers[0].home = h.id; while (!q.season.heat) q.day++; run(q, 1); assert.equal(q.heated(), 1);
});
test('eski kayıtta günün saati yeni uzunluğa taşınır', () => {
  const w = flat(), o = JSON.parse(w.save()); delete o.time; o.clock = 160; o.phase = 'dusk'; const c = World.load(JSON.stringify(o)); assert.equal(c.phase, 'dusk'); assert.equal(c.clock, TIME.day + TIME.dusk / 2);
});
