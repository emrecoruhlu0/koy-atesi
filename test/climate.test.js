import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, LAYERS } from '../public/src/sim/data.js';
import { CLIMATE } from '../public/src/sim/climate.js';

const at = (x, y) => y * N + x;
const flat = (seed = 31) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.reindex();
  return w;
};

test('Tepe, orman ve sur rüzgâr yönüne göre Rüzgâr Gölgesi oluşturur', () => {
  const w = flat();
  const wv = w.windVec;
  const hx = 20, hy = 20;
  assert.equal(w.windSheltered(hx, hy), false, 'açık ovada rüzgâr gölgesi yok');

  const ux = Math.round(hx - wv.dx * 2), uy = Math.round(hy - wv.dy * 2);
  w.terrain[at(ux, uy)] = FOREST;
  assert.equal(w.windSheltered(hx, hy), true, 'rüzgâr üstündeki orman rüzgâr gölgesi verir');

  w.terrain[at(ux, uy)] = GRASS;
  w.hill[at(ux, uy)] = 1;
  assert.equal(w.windSheltered(hx, hy), true, 'rüzgâr üstündeki tepe rüzgâr gölgesi verir');

  w.hill[at(ux, uy)] = 0;
  w.addBuilding('rampart', ux, uy, true);
  assert.equal(w.windSheltered(hx, hy), true, 'rüzgâr üstündeki sur rüzgâr gölgesi verir');
});

test('Mekânsal ısı haritası (LAYERS.heat) ve ocak/jeotermal ısısı kış yakıt tasarrufu sağlar', () => {
  const w = flat();
  assert.ok(LAYERS.heat, 'LAYERS.heat tanımlı');
  const farHome = w.addBuilding('house', 8, 8, true);
  for (const v of w.villagers.slice(0, 4)) v.home = farHome.id;
  const coldSave = w.climateWarmth();
  assert.equal(coldSave, 0, 'açık ayazdaki ev mikro-iklim tasarrufu almaz');

  // Yanına Demirci + Jeotermal Maden kurunca ısı fırlar
  w.addBuilding('smithy', 11, 8, true);
  const mine = w.addBuilding('mine', 11, 11, true);
  mine.geothermal = 100;
  assert.ok(w.heatAt(9, 9) > 0.8, 'ocak ve jeotermal güçlü ısı yayar');
  assert.ok(w.climateWarmth() >= 2, 'sıcak ev kış yakıtından tasarruf eder');

  const map = w.layer('heat');
  assert.equal(map.length, N * N);
  assert.ok(map[at(9, 9)] > map[at(55, 55)], 'ısı katmanı sıcak bölgeyi açık ayazdan ayırır');

  // Kışın rüzgâr gölgesindeki tarla hızlanır
  w.day = 14;
  const farm = w.addBuilding('farm', 20, 20, true);
  const wv = w.windVec;
  const ux = Math.round(21 - wv.dx * 2), uy = Math.round(21 - wv.dy * 2);
  w.hill[at(ux, uy)] = 1;
  assert.equal(w.shelterCropFx(farm), CLIMATE.winterCropBonus);
});
