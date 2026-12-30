import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SEASON_FESTS } from '../public/src/sim/festivals.js';

test('Mevsim Festivalleri II: 4 mevsimin kendine özgü şenlik etkileri ve gökyüzü fener rengi çalışır', () => {
  // İlkbahar
  const w1 = new World(86, 'normal', 'valley');
  w1.day = 1; w1.res.food = 100; w1.res.gold = 50;
  const f = w1.addBuilding('farm', 22, 22, true); f.fert = 70;
  w1.addBuilding('house', 26, 22, true);
  const pop0 = w1.villagers.length;
  assert.equal(w1.holdSeasonFest().ok, true);
  assert.equal(f.fert, 82);
  assert.equal(w1.villagers.length, pop0 + 1);
  assert.equal(w1.festLanternColor(), SEASON_FESTS.spring.color);

  // Yaz
  const w2 = new World(87, 'normal', 'valley');
  w2.day = 5; w2.res.food = 100; w2.res.gold = 50; w2.res.mana = 20;
  assert.equal(w2.holdSeasonFest().ok, true);
  assert.equal(w2.res.mana, 40);
  assert.equal(w2.festNightFx(), 1.15);

  // Sonbahar
  const w3 = new World(88, 'normal', 'valley');
  w3.day = 9; w3.res.food = 100; w3.res.gold = 50;
  assert.equal(w3.holdSeasonFest().ok, true);
  assert.equal(w3.festWorkFx('food'), 1.2);
  assert.equal(w3.festWorkFx('craft'), 1.2);
  assert.equal(w3.res.gold, 50 - 10 + 25);

  // Kış
  const w4 = new World(89, 'normal', 'valley');
  w4.day = 13; w4.res.food = 100; w4.res.gold = 50;
  w4.villagers[0].sick = 3; w4.alchemy.dread = 10;
  assert.equal(w4.holdSeasonFest().ok, true);
  assert.equal(w4.villagers[0].sick, 0);
  assert.equal(w4.alchemy.dread, 4);
  assert.ok(w4.festWarmth() >= Math.ceil(w4.villagers.length * 0.5));
});
