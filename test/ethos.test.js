import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS } from '../public/src/sim/data.js';
import { ETHOS } from '../public/src/sim/ethos.js';

const flat = (seed = 43) => {
  const w = new World(seed);
  w.age = 3;
  w.day = 5;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.reindex();
  return w;
};

test('Ocak Tüzüğü köydeki yapılara göre organik olarak kayar ve doktrin açar', () => {
  const w = flat();
  assert.equal(w.ethosTitle(), 'Dengeli Ocak');
  // Ağır sanayi kur -> Dumanlı Demir yönüne kayar
  w.addBuilding('smelter', 20, 20, true);
  w.addBuilding('factory', 24, 20, true);
  w.addBuilding('steelworks', 28, 20, true);
  w.addBuilding('boiler', 20, 24, true);
  for (let i = 0; i < 10; i++) w.ethosDawn();
  assert.equal(w.hasEthos('iron'), true, 'sanayi yapıları Dumanlı Demir doktrinini açar');
  assert.ok(w.ethosWorkFx('craft', { type: 'factory' }) > 1.15);
  assert.notEqual(w.ethosTitle(), 'Dengeli Ocak');
});

test('Ocak Yemini ekseni kilitler; karşı yemine dönmek Kültür Sarsıntısı yaratır ve kayıtta korunur', () => {
  const w = flat();
  const baseGuard = w.guardDps;
  const r = w.takeOath('stance', -1); // Kapalı Kale
  assert.equal(r.ok, true);
  assert.equal(r.flip, false);
  assert.equal(w.hasEthos('fortress'), true);
  assert.ok(w.guardDps > baseGuard * 1.1, 'Kapalı Kale bekçileri güçlendirir');
  assert.equal(w.ethosWallArmorFx({ type: 'wall' }), 0.85);

  // Karşı yemine dön -> Kültür Sarsıntısı
  const moodBefore = w.morale;
  const flip = w.takeOath('stance', 1); // Açık Kapı
  assert.equal(flip.ok, true);
  assert.equal(flip.flip, true);
  assert.equal(w.inCultureShock(), true);
  assert.ok(w.morale < moodBefore);
  assert.equal(w.ethosWorkFx('wood', null), ETHOS.shockPace);

  const loaded = World.load(w.save());
  assert.equal(loaded.hasEthos('open'), true);
  assert.equal(loaded.inCultureShock(), true);
});
