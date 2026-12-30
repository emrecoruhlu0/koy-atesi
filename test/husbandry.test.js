import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { HUSBANDRY } from '../public/src/sim/husbandry.js';

test('Sürü aşılama salgını önleyip verimi artırır, Damızlık Panayırı soy puanına göre altın verir', () => {
  const w = new World(64);
  w.res.herb = 30; w.res.salt = 20; w.res.food = 80;
  const pen = { id: w.nextId++, type: 'pen', x: 25, y: 25, w: 2, h: 2, hp: 140, maxHp: 140, built: true, lv: 1, animal: 'sheep', herd: 3, flock: [] };
  w.buildings.push(pen); w.byId.set(pen.id, pen);
  const fl = w.flockOf(pen);
  fl[0].g.give = [2, 2]; fl[0].g.hardy = [2, 2];

  // Aşılama
  const rate0 = w.herdRate(pen);
  assert.equal(w.canVaccinateFlock(pen).ok, true);
  assert.equal(w.vaccinateFlock(pen).ok, true);
  assert.equal(w.flockVaccinated(pen), true);
  assert.ok(w.herdRate(pen) > rate0 * 1.14, 'aşı +%15 verim vermeli');
  assert.equal(w.canVaccinateFlock(pen).ok, false, 'aşı sürerken tekrarlanmaz');

  // Damızlık Panayırı
  const g0 = w.res.gold;
  const er = w.holdLivestockExpo();
  assert.equal(er.ok, true);
  assert.ok(er.gold > HUSBANDRY.expoBaseGold, 'iyi genler yüksek panayır ödülü getirmeli');
  assert.equal(w.res.gold, g0 + er.gold);
  assert.equal(w.canHoldLivestockExpo().ok, false, 'aynı mevsim iki kez yapılmaz');

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.husbandry.exposHeld, 1);
  assert.equal(w2.flockVaccinated(w2.byId.get(pen.id)), true);
});
