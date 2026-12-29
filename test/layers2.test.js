import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { LAYERS, GRASS, N } from '../public/src/sim/data.js';

test('Harita katmanları II: soil (Toprak verimi) ve optics (Optik ağ) katmanları doğru [-1, 1] değer üretir', () => {
  assert.ok(LAYERS.soil && LAYERS.optics);
  const w = new World(85, 'normal', 'valley');
  w.terrain.fill(GRASS); w.hill.fill(0); w.corrupt.fill(0); w.fog.fill(0);
  w.age = 1;
  w.res.wood = 200; w.res.stone = 200; w.res.mana = 100;

  const f1 = w.addBuilding('farm', 22, 22, true); f1.fert = 115;
  const f2 = w.addBuilding('farm', 28, 22, true); f2.fert = 45;
  const soil = w.layer('soil');
  assert.ok(soil[22 * N + 22] > 0.7, 'verimli tarla pozitif yeşil olmalı');
  assert.ok(soil[22 * N + 28] < -0.7, 'yorgun tarla negatif kırmızı olmalı');

  const m1 = w.addBuilding('sunmirror', 35, 32, true); m1.dir = 0; // doğuya (köy ateşinin ışığında)
  const m2 = w.addBuilding('sunmirror', 50, 50, true); m2.dir = 0; // karanlıkta kopuk ayna
  w.refreshLight();
  const opt = w.layer('optics');
  assert.ok(opt[32 * N + 35] > 0.5, 'ışığa bağlı ayna pozitif altın olmalı');
  assert.ok(opt[32 * N + 38] > 0.5, 'ayna huzmesi yolu altın görünmeli');
  assert.ok(opt[50 * N + 50] < -0.8, 'kopuk ayna negatif mor görünmeli');
});
