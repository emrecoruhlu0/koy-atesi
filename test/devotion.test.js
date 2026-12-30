import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { DEVOTION } from '../public/src/sim/devotion.js';

test('Karma doktrinleri (Şefkat Nuru / Korku Saltanatı) ve Dua Töreni çalışır, kayıt korunur', () => {
  const w = new World(61);
  w.res.mana = 50;
  const shr = { id: w.nextId++, type: 'shrine', x: 25, y: 25, w: 2, h: 2, hp: 160, maxHp: 160, built: true, lv: 1 };
  w.buildings.push(shr); w.byId.set(shr.id, shr);

  // Dengeli başlangıç
  assert.equal(w.devotionPath().id, 'balanced');
  assert.equal(w.devotionFightFx(), 1);
  assert.equal(w.devotionHealFx(), 1);

  // Merhamet (+40) -> Şefkat Nuru
  w.karma = 40;
  assert.equal(w.devotionPath().id, 'mercy');
  assert.equal(w.devotionHealFx(), DEVOTION.mercyHealFx);
  assert.equal(w.devotionRiskFx(), DEVOTION.mercyRiskFx);
  const f0 = w.faith;
  w.devotionDawn();
  assert.equal(w.faith, f0 + DEVOTION.mercyFaith);

  // Zulüm (-40) -> Korku Saltanatı
  w.karma = -40;
  assert.equal(w.devotionPath().id, 'dread');
  assert.equal(w.devotionFightFx(), DEVOTION.dreadFightFx);

  // Dua Töreni
  w.strain = 5;
  const fPre = w.faith;
  assert.equal(w.canHoldPrayer().ok, true);
  assert.equal(w.holdPrayer().ok, true);
  assert.equal(w.strain, 0, 'dua töreni büyü gerilimini sıfırlamalı');
  assert.equal(w.faith, fPre + DEVOTION.prayerFaith);
  assert.equal(w.canHoldPrayer().ok, false, 'bekleme süresinde tekrarlanmaz');

  const w2 = World.load(w.save());
  assert.equal(w2.devotion.prayersHeld, 1);
});
