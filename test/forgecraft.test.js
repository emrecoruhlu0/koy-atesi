import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { FORGECRAFT } from '../public/src/sim/forgecraft.js';

test('Kule Çelik Su Verme ve 3 seviyeli Ağır Bekçi Zırhı çalışır, kayıt korunur', () => {
  const w = new World(57);
  w.res.iron = 120; w.res.coal = 80; w.res.gold = 300;
  const tow = { id: w.nextId++, type: 'archer', x: 25, y: 25, w: 1, h: 1, hp: 200, maxHp: 200, built: true, lv: 1 };
  w.buildings.push(tow); w.byId.set(tow.id, tow);

  // Demirci yokken kilitli
  assert.equal(w.canTemperTower(tow).ok, false);
  assert.equal(w.canForgePlateArmor().ok, false);

  const sm = { id: w.nextId++, type: 'smithy', x: 28, y: 25, w: 2, h: 2, hp: 200, maxHp: 200, built: true, lv: 1 };
  w.buildings.push(sm); w.byId.set(sm.id, sm);

  // Kule Su Verme
  const r0 = w.reachOf(tow);
  assert.equal(w.temperTower(tow).ok, true);
  assert.equal(tow.tempered, true);
  assert.equal(w.temperDmgFx(tow), FORGECRAFT.temperDmgFx);
  assert.equal(w.reachOf(tow), r0 + FORGECRAFT.temperRange);
  assert.equal(w.canTemperTower(tow).ok, false, 'aynı kule iki kez su verilmez');

  // Ağır Bekçi Zırhı Sv.1 -> Sv.2
  const g = w.adults[0]; g.guard = 1;
  const hp0 = w.guardHp;
  assert.equal(w.forgePlateArmor().ok, true);
  assert.equal(w.forgecraft.plateLv, 1);
  assert.ok(w.guardHp > hp0 * 1.09);
  assert.equal(w.plateArmorFx(g), 1 - FORGECRAFT.plateArmorPer);

  assert.equal(w.forgePlateArmor().ok, true);
  assert.equal(w.forgecraft.plateLv, 2);

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.forgecraft.plateLv, 2);
  assert.equal(w2.byId.get(tow.id).tempered, true);
});
