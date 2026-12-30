import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { WEATHER_OPS } from '../public/src/sim/weatherops.js';

test('Paratoner Ağı fırtınada mana ve şebeke gücü hasat eder', () => {
  const w = new World(41);
  const coil = { id: w.nextId++, type: 'coil', x: 24, y: 24, w: 1, h: 1, hp: 120, maxHp: 120, built: true, lv: 1 };
  const pole = { id: w.nextId++, type: 'pole', x: 26, y: 24, w: 1, h: 1, hp: 80, maxHp: 80, built: true, lv: 1 };
  w.buildings.push(coil, pole);
  w.byId.set(coil.id, coil);
  w.byId.set(pole.id, pole);
  w.sky = 'tempest';
  const m0 = w.res.mana;
  w.weatherOpsDawn();
  assert.equal(w.res.mana, m0 + 2 * WEATHER_OPS.manaPerRod);
  assert.equal(w.stormSurgeOn(), true);
  assert.equal(w.weatherGridFx(), WEATHER_OPS.surgeGridFx);
  assert.equal(w.weatherOps.stormsHarvested, 1);
});

test('Kar Kürüme Seferberliği ve Tutulma Rasadı çalışır, kayıt uyumludur', () => {
  const w = new World(42);
  w.res.wood = 50;
  // Kış/tipi değilse kapalı
  w.sky = null;
  w.day = 1; // ilkbahar
  assert.equal(w.canClearSnow().ok, false);
  // Tipi varken açılır
  w.sky = 'blizzard';
  w.cold = true;
  assert.equal(w.canClearSnow().ok, true);
  assert.equal(w.clearSnow().ok, true);
  assert.equal(w.cold, false);
  assert.equal(w.weatherPaceFx(), WEATHER_OPS.snowPaceFx);
  assert.equal(w.canClearSnow().ok, false, 'aynı gün iki kez kürünmez');

  // Tutulma Rasadı
  const obs = { id: w.nextId++, type: 'observatory', x: 28, y: 28, w: 2, h: 2, hp: 200, maxHp: 200, built: true, lv: 1 };
  w.buildings.push(obs);
  w.byId.set(obs.id, obs);
  w.sky = 'eclipse';
  w.tech.active = 'tools';
  w.tech.progress = 10;
  const g0 = w.res.gold;
  w.weatherOpsDawn();
  assert.equal(w.tech.progress, 10 + WEATHER_OPS.eclipseProgress);
  assert.equal(w.res.gold, g0 + WEATHER_OPS.eclipseGold);
  assert.equal(w.weatherOps.eclipsesLogged, 1);

  // 3 günlük tahmin ve kayıt/yükleme
  const fc = w.weatherForecast(3);
  assert.equal(fc.length, 3);
  const w2 = World.load(w.save());
  assert.equal(w2.weatherOps.eclipsesLogged, 1);
  assert.equal(w2.weatherOps.clearedDay, w.weatherOps.clearedDay);
});
