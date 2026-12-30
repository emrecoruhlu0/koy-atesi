import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ECOLOGY } from '../public/src/sim/ecology.js';

test('Ekosistem Dengesi puanı yeşil/dumanlı yapılara tepki verir ve Toplu Ağaçlandırma fidan diker', () => {
  const w = new World(53);
  w.res.food = 50; w.res.wood = 50;
  const sBase = w.ecoScore();
  assert.ok(sBase >= 0 && sBase <= 100);

  // Yeşil yapılar puanı yükseltir -> Yeşil Denge
  for (let k = 0; k < 5; k++) {
    const p = { id: w.nextId++, type: 'park', x: 20 + k * 2, y: 20, w: 2, h: 2, hp: 100, maxHp: 100, built: true, lv: 1 };
    w.buildings.push(p); w.byId.set(p.id, p);
  }
  assert.ok(w.ecoScore() >= ECOLOGY.thrivingAt, 'parklar Yeşil Denge açmalı');
  assert.equal(w.ecoFarmFx(), ECOLOGY.thrivingFarmFx);

  // Bahar şafağında Yeşil Denge ot ve meyve getirir
  const h0 = w.res.herb, f0 = w.res.fruit;
  w.ecologyDawn();
  assert.equal(w.res.herb, h0 + 3);
  assert.equal(w.res.fruit, f0 + 3);

  // Fidanlıktan Toplu Ağaçlandırma
  const nur = { id: w.nextId++, type: 'nursery', x: 24, y: 26, w: 2, h: 2, hp: 140, maxHp: 140, built: true, lv: 1 };
  const farm = { id: w.nextId++, type: 'farm', x: 27, y: 26, w: 2, h: 2, hp: 120, maxHp: 120, built: true, lv: 1, soilFert: 80 };
  w.buildings.push(nur, farm); w.byId.set(nur.id, nur); w.byId.set(farm.id, farm);
  assert.equal(w.canReforest(nur).ok, true);
  const res = w.reforestZone(nur);
  assert.equal(res.ok, true);
  assert.ok(res.planted > 0, 'fidan dikilmeli');
  assert.equal(farm.soilFert, 80 + ECOLOGY.reforestSoilBoost);
  assert.equal(w.canReforest(nur).ok, false, 'bekleme süresinde tekrar dikilmez');

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.ecology.reforests, 1);
  assert.equal(w2.ecology.treesPlanted, res.planted);
});
