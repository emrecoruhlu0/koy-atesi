import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, STONE, GRASS, TAINT } from '../public/src/sim/data.js';

test('yaşayan karanlık: çürüme olgunlaşır, kademeli ya da mücevherle arınır', () => {
  const w = new World(3, 'normal', 'valley', null, 64);
  w.day = 6;
  const cx = 10, cy = 10;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const i = (cy + dy) * N + (cx + dx);
    w.terrain[i] = GRASS; w.corrupt[i] = 1; w.lit[i] = 0;
  }
  for (let k = 0; k < 12; k++) { w.day++; w.taintDawn(); }
  const centerIdx = cy * N + cx;
  assert.ok(w.taint[centerIdx] >= 1, 'iç karanlık karesi olgunlaşmalı');
  w.taint[centerIdx] = 2;
  w.cleanseAt(centerIdx, false);
  assert.equal(w.taint[centerIdx], 1);
  assert.equal(w.corrupt[centerIdx], 1);
  w.cleanseAt(centerIdx, true);
  assert.equal(w.taint[centerIdx], 0);
  assert.equal(w.corrupt[centerIdx], 0);
});

test('karanlık çıban: ışığı kısar, gece yaratık ekler, parçalanınca ödül ve arınma verir', () => {
  const w = new World(5, 'normal', 'valley', null, 64);
  const lx = 24, ly = 24;
  w.terrain[ly * N + lx] = GRASS;
  const light = w.addBuilding('light', lx, ly, true);
  const cx = 29, cy = 24;
  for (let dy = -2; dy <= 2; dy++) for (let dx = -2; dx <= 2; dx++) {
    const i = (cy + dy) * N + (cx + dx);
    w.terrain[i] = GRASS; w.corrupt[i] = 1; w.taint[i] = 2;
  }
  const cyst = { id: w.nextId++, x: cx, y: cy, hp: TAINT.cystHp, maxHp: TAINT.cystHp, born: w.day };
  w.cysts.push(cyst);
  assert.equal(w.lightDimOf(light), TAINT.dim);

  const manaBefore = w.res.mana, gemBefore = w.res.gem;
  const raid = w.raidCyst(cyst);
  assert.equal(raid.ok, true);
  assert.equal(w.cystParty(cyst).length, TAINT.party);

  w.hurtCyst(cyst, TAINT.cystHp + 10);
  assert.equal(w.cysts.length, 0);
  assert.equal(w.corrupt[cy * N + cx], 0);
  assert.equal(w.taint[cy * N + cx], 0);
  assert.ok(w.res.mana >= manaBefore + TAINT.mana);
  assert.equal(w.res.gem, gemBefore + TAINT.gem);
  assert.equal(w.lightDimOf(light), 0);
});

test('gölge damarı ve gecenin izi katmanı: sınırlar [-1, 1] ve kayıt bozulmaz', () => {
  const w = new World(7, 'normal', 'valley', null, 64);
  const sx = 18, sy = 18, si = sy * N + sx, bi = sy * N + sx + 1;
  w.terrain[si] = STONE; w.amount[si] = 20; w.corrupt[si] = 0;
  w.terrain[bi] = GRASS; w.corrupt[bi] = 1; w.taint[bi] = 1; w.lit[bi] = 0;
  assert.equal(w.hasShadowVein(si), true);
  assert.match(w.groundLine(sx, sy), /Gölge damarı/);

  w.markMarch(100);
  w.markSlain(12.5, 12.5);
  w.markBreach(w.center);
  const savedBefore = w.save();
  const layer = w.layer('tracks');
  assert.equal(w.save(), savedBefore);
  for (const v of layer) assert.ok(v >= -1 && v <= 1 && !Number.isNaN(v));
  assert.equal(layer[w.center.y * N + w.center.x], -1);

  const loaded = World.load(savedBefore);
  assert.equal(loaded.taint[bi], 1);
  assert.equal(loaded.scars[100] & 15, 1);
});
