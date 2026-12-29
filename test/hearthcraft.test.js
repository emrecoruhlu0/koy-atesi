import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { HEARTHCRAFT } from '../public/src/sim/hearthcraft.js';
import { N, WATER, GRASS, MOAT, SEASON_DAYS } from '../public/src/sim/data.js';

function flatWorld(seed = 41) {
  const w = new World(seed, 'normal', 'valley');
  w.res.wood = 400; w.res.stone = 400; w.res.mana = 200; w.res.honey = 0; w.res.food = 400;
  return w;
}

test('balmumu mum ışığı: mana bittiğinde bal varsa ışık kulesi sönmez, çürümeyi temizler ama çekirdeği yakmaz', () => {
  const w = flatWorld(42);
  const c = w.center, lx = c.x + 5, ly = c.y;
  w.terrain[ly * N + lx] = GRASS;
  const b = w.addBuilding('light', lx, ly, true);
  w.res.mana = 0; w.res.honey = 0;
  b.cool = 0;
  w.updateLight(b, 0.1);
  assert.equal(b.dim, true, 'Bal ve mana yokken kule sönük olmalı');

  w.res.honey = 2;
  const ti = ly * N + (lx + 1);
  w.corrupt[ti] = 1;
  const core = w.cores[0];
  core.x = lx + 2; core.y = ly;
  const hp0 = core.hp;
  b.cool = 0;
  w.updateLight(b, 0.1);
  assert.equal(b.dim, false, 'Bal varken balmumu mum kuleyi yanık tutmalı');
  assert.ok(w.res.honey < 2, 'Balmumu için bal harcanmalı');
  assert.equal(w.corrupt[ti], 0, 'Mum ışığı çevredeki karanlığı temizlemeli');
  assert.equal(core.hp, hp0, 'Mum ışığı manasızken çekirdeği yakmamalı');
  assert.ok(w.hearthcraftLines(b).some((s) => s.includes('Balmumu')));
});

test('sulak ve donan hendek: suya bağlı hendek zinciri su dolar, kazıcıları saptırıp boğar, kışın donar', () => {
  const w = flatWorld(43);
  const x = w.center.x + 6, y = w.center.y;
  for (let dx = -1; dx <= 3; dx++) { w.terrain[y * N + x + dx] = GRASS; w.hill[y * N + x + dx] = 0; }
  w.terrain[y * N + x - 1] = WATER;
  const m1 = w.addBuilding('moat', x, y, true);
  const m2 = w.addBuilding('moat', x + 1, y, true);
  const dry = w.addBuilding('moat', x + 3, y, true);
  w.mapWater(); w.reindex();
  assert.equal(m1.wetMoat, true, 'Suya bitişik hendek su dolmalı');
  assert.equal(m2.wetMoat, true, 'Sulu hendeğe bitişik hendek de su dolmalı');
  assert.equal(dry.wetMoat, false, 'Ayrık hendek kuru kalmalı');
  assert.equal(w.moatDigCost(y * N + x), HEARTHCRAFT.wetDigCost, 'Kazıcı akış maliyeti yüksek olmalı');

  const foe = { id: 999, type: 'burrower', x: x + 0.5, y: y + 0.5, hp: 50, maxHp: 50 };
  assert.equal(w.moatPace(foe), HEARTHCRAFT.wetMoatPace);
  w.moatTick(foe, 1);
  assert.equal(foe.hp, 50 - HEARTHCRAFT.burrowDrown, 'Kazıcı sulak hendekte boğulma hasarı almalı');

  // Yangın sıçraması koruması
  const hut = w.addBuilding('house', x, y + 1, true, 'wood');
  assert.equal(w.moatFireSafe(hut), true);
  assert.equal(w.ignite(hut, false), false, 'Sulak hendek yakındaki ahşap binaya yangın atlamasını kesmeli');

  // Kışın donma ve buz kırma
  w.day = SEASON_DAYS * 3 + 2; // kışın 2. günü -> frozen === true
  w.iceBreak = false;
  w.mapIce();
  assert.equal(m1.icedMoat, true, 'Kışın buz kırılmadığında sulak hendek donmalı');
  assert.equal(w.moatPace(foe), HEARTHCRAFT.icedMoatPace);
  w.setIceBreak(true);
  assert.equal(m1.wetMoat, true, 'Buz kırma açılınca hendek yeniden su dolmalı');
  assert.equal(m1.icedMoat, false);
});

test('toprak bereketi sinerjisi: gübre + arı/su birleşimi tarlayı hızlandırır', () => {
  const w = flatWorld(44);
  const cx = w.center.x + 5, cy = w.center.y - 5;
  for (let dy = -2; dy <= 6; dy++) for (let dx = -2; dx <= 6; dx++) { w.terrain[(cy + dy) * N + cx + dx] = GRASS; w.hill[(cy + dy) * N + cx + dx] = 0; }
  const farm = w.addBuilding('farm', cx, cy, true);
  const pen = w.addBuilding('pen', cx + 3, cy, true);
  w.bringHerd(pen, 'cow', 2);
  w.damp.fill(0);
  const baseTime = w.gatherOf('food', 'farm', farm).workTime;
  assert.equal(w.fertileSoil(farm), false);

  w.addBuilding('apiary', cx, cy + 3, true);
  assert.equal(w.fertileSoil(farm), true);
  const fastTime = w.gatherOf('food', 'farm', farm).workTime;
  assert.ok(fastTime < baseTime / 1.1, 'Gübre + arı sinerjisi tarla çalışma süresini kısaltmalı');
  assert.ok(w.hearthcraftLines(farm).some((s) => s.includes('Bereketli toprak')));
});
