import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';

test('Karanlık Mühürler: Kızıl Dolunay, Hızlı Gölge ve Çetin Akın risk-ödül dengesiyle çalışır', () => {
  const w = new World(91, 'normal', 'valley');
  assert.equal(w.sealEnemyHpFx(), 1);

  assert.equal(w.toggleSeal('bloodmoon').on, true);
  assert.equal(w.sealEnemyHpFx(), 1.25);
  w.phase = 'night';
  const g0 = w.res.gold;
  w.endgameOnKill({ type: 'crawler' });
  assert.equal(w.res.gold, g0 + 1, 'Kızıl Dolunay gece öldürmeden +1 altın vermeli');
  assert.equal(w.endgame.totalKills, 1);

  assert.equal(w.toggleSeal('swiftdark').on, true);
  assert.equal(w.sealSpreadFx(), 1.3);
  assert.equal(w.sealCoreBurnFx(), 1.25);

  assert.equal(w.toggleSeal('ironfamine').on, true);
  assert.equal(w.sealBudgetFx(), 1.2);

  w.report = { day: 3, killed: 10, lost: [], destroyed: [] };
  const g1 = w.res.gold;
  w.endgameDawn();
  assert.equal(w.endgame.lastGrade, 'S');
  assert.equal(w.endgame.perfectNights, 1);
  assert.equal(w.res.gold, g1 + 30 + 15, 'Çetin Akın kusursuz gece (+30) + Hızlı Gölge sabah (+15)');

  w.endgameOnTowerKill({ type: 'mortar' });
  w.endgameOnTowerKill({ type: 'mortar' });
  assert.deepEqual(w.topTowerKill(), { type: 'mortar', count: 2 });

  const w2 = World.load(w.save());
  assert.equal(w2.hasSeal('bloodmoon'), true);
  assert.equal(w2.endgame.perfectNights, 1);
  assert.equal(w2.toggleSeal('bloodmoon').on, false);
});
