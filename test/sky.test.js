import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRID, SKY } from '../public/src/sim/data.js';

test('yönlü rüzgâr ve takımyıldızlar: gözlemevi yıldız etkisini ikiye katlar', () => {
  const w = new World(8, 'normal', 'valley', null, 64);
  const v = w.windVec;
  assert.ok(Math.abs(Math.hypot(v.dx, v.dy) - 1) < 1e-6);
  assert.ok(w.windDirName.length > 3);

  w.day = 1; // Bereket Başağı -> farm
  assert.equal(w.starFx('farm'), 0);
  w.addBuilding('library', 26, 26, true);
  const one = w.starFx('farm');
  assert.ok(one > 0);
  w.addBuilding('observatory', 22, 22, true);
  assert.equal(w.starFx('farm'), one * 2);
});

test('büyük doğa olayları: fırtına volanı doldurur ve yangını söndürür, tutulma manayı artırıp güneşi kısar', () => {
  const w = new World(12, 'normal', 'valley', null, 64);
  const house = w.addBuilding('house', 26, 26, true);
  house.fire = 10;
  const fw = w.addBuilding('flywheel', 24, 24, true);
  fw.charge = 10;

  let stormDay = 6;
  while (stormDay < 200 && w.skyForDay(stormDay) !== 'tempest') stormDay++;
  assert.equal(w.skyForDay(stormDay), 'tempest');
  w.day = stormDay;
  w.skyDawn();
  assert.equal(w.sky, 'tempest');
  assert.equal(house.fire, undefined, 'fırtına yangını söndürmeli');
  assert.ok(fw.charge >= 10 + SKY.stormCharge, 'volan yıldırım şarjı almalı');

  const solar = w.addBuilding('solar', 20, 20, true);
  w.phase = 'day';
  const sunClear = w.rawOutput(solar);
  const manaClear = w.gatherOf('mana', 'shrine').yield;
  w.sky = 'eclipse';
  assert.ok(w.rawOutput(solar) < sunClear * 0.3, 'kızıl tutulmada güneş enerjisi düşmeli');
  assert.ok(w.gatherOf('mana', 'shrine').yield > manaClear, 'kızıl tutulmada mana coşmalı');

  w.sky = 'blizzard';
  const v = w.villagers[0];
  const i = Math.floor(v.y) * N + Math.floor(v.x);
  w.road[i] = 0;
  const offRoad = w.paceOf(v);
  w.road[i] = 1;
  assert.ok(w.paceOf(v) > offRoad, 'tipide taş yol yürüyüşü korumalı');

  const loaded = World.load(w.save());
  assert.equal(loaded.sky, 'blizzard');
});
