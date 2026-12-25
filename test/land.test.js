import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, STONE, WATER, BLOCK, HILL, SIGHTS, FOG } from '../public/src/sim/data.js';
import { flowField } from '../public/src/sim/path.js';

const at = (x, y) => y * N + x;
/** Düz arazi; (40..48, 28..36) tepe, batısında x=40, y=31-32 rampa. */
const land = () => {
  const w = new World(3); w.age = 3; w.river = null; w.terrain.fill(GRASS); w.amount.fill(0); w.corrupt.fill(0); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0;
  w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.spawnQueue = [];
  for (let y = 28; y <= 36; y++) for (let x = 40; x <= 48; x++) { const edge = x === 40 || x === 48 || y === 28 || y === 36, ramp = x === 40 && (y === 31 || y === 32); w.hill[at(x, y)] = ramp ? 2 : edge ? 3 : 1; if (edge && !ramp) w.terrain[at(x, y)] = BLOCK; }
  w.mapWater(); w.reindex(); return w;
};
const build = (w, type, x, y) => { for (const k of Object.keys(w.res)) w.res[k] = 200; const r = w.place(type, x, y); assert.ok(r.ok, r.reason); r.building.hp = r.building.maxHp; w.finish(r.building); return r.building; };
const sight = (w, type, x, y) => { const d = SIGHTS[type], s = { type, name: 'Deneme', x, y, w: d.w, h: d.h, found: true }; if (d.solid) for (let q = 0; q < d.h; q++) for (let p = 0; p < d.w; p++) w.terrain[at(x + p, y + q)] = BLOCK; w.sights.push(s); w.reindex(); return s; };

test('her haritada tepelere çıkılır, çekirdekler bağlı kalır, adlar doludur', () => {
  for (const [map, size] of [['valley', 64], ['coast', 64], ['islands', 64], ['highland', 64], ['valley', 128]]) for (const seed of [1, 8, 21]) {
    const w = new World(seed, 'normal', map, null, size), f = flowField([at(w.center.x, w.center.y)], (i) => (w.terrain[i] >= STONE && !w.ford[i] ? Infinity : 1)), tag = `${map} ${seed}`;
    for (const c of w.cores) assert.ok(f[at(c.x, c.y)] < Infinity, tag);
    for (let i = 0; i < N * N; i++) { if (w.hill[i] === 1 || w.hill[i] === 2) assert.ok(f[i] < Infinity || w.terrain[i] >= STONE, tag); if (w.hill[i] === 3) assert.equal(w.terrain[i], BLOCK); if (w.hill[i]) assert.ok(!w.stream[i] && !w.damp[i]); }
    assert.ok(w.sights.length >= 3 && [...w.places, ...w.sights].every((p) => p.name), tag);
    assert.equal(w.fogLeft, w.fog.reduce((s, v) => s + v, 0));
  }
});
test('tepeler ve yerler kayda girer; eski kayıt onlarsız açılır', () => {
  const w = new World(5), k = World.load(w.save()); for (const a of ['hill', 'reed', 'fog', 'places', 'sights', 'fogLeft']) assert.deepEqual(k[a], w[a]);
  const o = JSON.parse(w.save()); for (const a of ['hill', 'reed', 'fog', 'places', 'sights']) delete o[a];
  const old = World.load(JSON.stringify(o)); assert.equal(old.fogLeft, 0); for (let i = 0; i < 60; i++) old.step();
});
test('yamaçtan geçilmez, rampa ağırdır, yamaca ve rampaya bina kurulmaz', () => {
  const w = land(); assert.equal(w.walkCost(at(40, 30)), Infinity); assert.equal(w.siegeCost(at(48, 32)), Infinity); assert.equal(w.walkCost(at(40, 31)), HILL.ramp);
  for (const k in w.res) w.res[k] = 200;
  assert.equal(w.canPlace('archer', 48, 30).ok, false); assert.equal(w.canPlace('archer', 40, 31).ok, false); assert.equal(w.canPlan('archer', 40, 31).ok, false);
  assert.ok(w.canPlace('wall', 40, 31).ok); assert.ok(w.canReach(w.center, { x: 44, y: 32, w: 1, h: 1 }));
});
test('tepedeki kule daha uzağa atar', () => {
  const w = land(), low = build(w, 'archer', 24, 24), high = build(w, 'archer', 44, 32), b = build(w, 'ballista', 45, 29);
  assert.equal(w.reachOf(low), w.rangeOf('archer')); assert.equal(w.reachOf(high), w.rangeOf('archer') + HILL.range.other); assert.equal(w.reachOf(b), w.rangeOf('ballista') + HILL.range.ballista);
  assert.equal(w.highGround('house', 44, 32), 0);
});
test('demir damarı yanında atölye varken kuleler güçlenir', () => {
  const w = land(), base = w.damageOf('archer'), dps = w.guardDps, s = sight(w, 'iron', 20, 20); assert.equal(w.damageOf('archer'), base);
  build(w, 'mason', 22, 22); assert.ok(Math.abs(w.damageOf('archer') - base * (1 + SIGHTS.iron.fx)) < 1e-9); assert.ok(w.guardDps > dps);
  w.corrupt[at(s.x, s.y)] = 1; assert.equal(w.damageOf('archer'), base); w.corrupt.fill(0); s.found = false; assert.equal(w.damageOf('archer'), base);
});
test('kaplıca iki kat hızlı iyileştirir', () => {
  const heal = (near) => { const w = land(); if (near) sight(w, 'spring', 20, 20); const b = build(w, 'infirmary', 23, 20), v = w.villagers[0]; v.inside = b.id; v.rest = true; v.hp = 1; w.updateVillager(v, 1); return v.hp - 1; };
  assert.ok(Math.abs(heal(true) / heal(false) - 2) < 1e-9);
});
test('yaşlı ağaç moral, sazlık yemek ve odun verir', () => {
  const w = land(); sight(w, 'elder', 22, 22); w.morale = 50; w.landDawn(); assert.equal(w.morale, 50);
  build(w, 'house', 24, 22); build(w, 'house', 24, 25); w.morale = 50; w.landDawn(); assert.equal(w.morale, 51);
  sight(w, 'reeds', 20, 25); w.res.food = 10; w.res.wood = 10; w.landDawn(); assert.deepEqual([w.res.food, w.res.wood], [10 + SIGHTS.reeds.food, 10 + SIGHTS.reeds.wood]);
  const [a, b] = w.adults; w.morale = 50; w.log = []; w.wed(a, b); assert.equal(w.morale, 53); assert.match(w.log.at(-1).text, /altında evlendi/);
});
test('sazlıktaki düşman yavaştır', () => {
  const run = (reed) => { const w = land(); w.phase = 'night'; w.clock = 130; if (reed) w.reed.fill(1); w.spawnEnemy('crawler', w.cores[0]); const e = w.enemies[0]; e.x = 10.5; e.y = 32.5; for (let i = 0; i < 20; i++) w.updateEnemy(e, 0.05); return Math.hypot(e.x - 10.5, e.y - 32.5); };
  assert.ok(run(true) < run(false) * 0.8);
});
test('gözcü sisi açar, bulunan yer haber verilir', () => {
  const w = land(); sight(w, 'elder', 10, 32).found = false; w.eachTile(10, 32, 6, (i) => { w.fog[i] = 1; w.fogLeft++; });
  w.clock = 1; const r = w.survey(10, 32); assert.ok(r.ok, r.reason); assert.equal(w.canSurvey(10, 32).ok, false);
  for (let i = 0; i < 20 * 60 && w.scoutOut(); i++) w.step();
  assert.equal(w.scoutOut(), undefined); assert.ok(w.sights[0].found); assert.equal(w.fogLeft, w.fog.reduce((s, v) => s + v, 0)); assert.ok(w.log.some((l) => /bulundu/.test(l.text)));
});
