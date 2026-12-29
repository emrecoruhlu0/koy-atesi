import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ACHIEVEMENTS } from '../public/src/sim/achievements.js';

test('Köy Nişanları: 15 benzersiz nişan tanımlı, koşul sağlanınca bir kez açılır ve kayıtta korunur', () => {
  const ids = ACHIEVEMENTS.map((a) => a.id);
  assert.equal(ids.length, 15);
  assert.equal(new Set(ids).size, 15, 'tüm nişan kimlikleri benzersiz olmalı');

  const w = new World(84, 'normal', 'valley');
  assert.deepEqual(w.checkHonors(), []);

  w.cores[0].hp = 0;
  w.day = 17;
  const g0 = w.res.gold;
  const got = w.checkHonors();
  assert.ok(got.includes('first_core'));
  assert.ok(got.includes('winter_survivor'));
  assert.equal(w.res.gold, g0 + 45, 'ödül altınları bir kez verilmeli');
  assert.deepEqual(w.checkHonors(), [], 'aynı nişan ikinci kez açılmaz');

  const w2 = World.load(w.save());
  assert.equal(w2.hasHonor('first_core'), true);
  assert.equal(w2.hasHonor('winter_survivor'), true);
});
