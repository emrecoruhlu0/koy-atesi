import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { LAYERS } from '../public/src/sim/data.js';

test('Savaş Tarihi ısı haritası (LAYERS.battle) ölüm ve gedik sektörlerini kaydeder ve analiz eder', () => {
  assert.ok(LAYERS.battle, 'LAYERS.battle tanımlı olmalı');
  const w = new World(56);
  w.recordBattleKill(10, 10);
  w.recordBattleKill(11, 11);
  w.recordBattleKill(10, 11);
  w.recordBattleBreach({ x: 48, y: 48, w: 1, h: 1 });
  w.recordBattleBreach({ x: 49, y: 48, w: 1, h: 1 });

  const sum = w.battleSummary();
  assert.equal(sum.killZone.count, 3);
  assert.equal(sum.weakSpot.count, 2);

  const map = w.layer('battle');
  assert.equal(map.length, w.size * w.size);
  assert.ok(map[10 * w.size + 10] > 0.5, 'ölüm bölgesi pozitif olmalı');
  assert.ok(map[48 * w.size + 48] < -0.5, 'gedik bölgesi negatif olmalı');

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.battleSummary().killZone.count, 3);
  assert.equal(w2.battleSummary().weakSpot.count, 2);
});
