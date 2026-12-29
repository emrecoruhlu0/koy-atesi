import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { PLAGUE } from '../public/src/sim/plague.js';

function clinicWorld(seed = 71) {
  const w = new World(seed, 'normal', 'valley');
  w.day = 12;
  w.res.herb = 30; w.res.honey = 20; w.res.salt = 20;
  const inf = { id: w.nextId++, type: 'infirmary', x: 24, y: 24, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1 };
  w.buildings.push(inf);
  w.reindex();
  return { w, inf };
}

test('Mekânsal bulaşma: şifahane dışındaki hastaya yakın köylünün riski artar, şifahanedeki bulaştırmaz', () => {
  const { w, inf } = clinicWorld(72);
  const [a, b] = w.adults;
  a.sick = 3; a.inside = 0; a.x = 30; a.y = 30;
  b.sick = 0; b.immune = 0; b.x = 31; b.y = 30;
  const fxNear = w.plagueRiskFx(b);
  assert.equal(fxNear, PLAGUE.nearSpread);

  // Hasta şifahaneye alınınca bulaştırmaz
  a.inside = inf.id;
  assert.equal(w.contagious(a), false);
  assert.equal(w.plagueRiskFx(b), 1);
});

test('Karantina: bulaşma riskini %70 düşürür ama iş hızını ve sabah moralini kısar', () => {
  const { w } = clinicWorld(73);
  const r = w.toggleQuarantine();
  assert.equal(r.ok, true);
  assert.equal(w.plague.quarantine, true);
  assert.equal(w.plagueWorkFx(), PLAGUE.quarantineWork);
  assert.equal(w.plagueRiskFx(w.adults[0]), PLAGUE.quarantineRisk);

  const m0 = w.morale;
  w.plagueDawn();
  assert.equal(w.morale, m0 + PLAGUE.quarantineMood);
});

test('Bitkisel tiryak: hastaları iyileştirmeye yardım eder, 4 gün koruma verir ve salgın dalgasını kırar', () => {
  const { w } = clinicWorld(74);
  w.adults[0].sick = 3;
  w.adults[1].sick = 3;
  w.plagueDawn();
  assert.ok(w.plague.strain, '2+ hasta varken 9. günden sonra salgın dalgası başlamalı');

  const h0 = w.res.herb, ho0 = w.res.honey, s0 = w.res.salt;
  const r = w.brewTonic();
  assert.equal(r.ok, true);
  assert.equal(r.helped, 2);
  assert.equal(w.res.herb, h0 - PLAGUE.tonicHerb);
  assert.equal(w.res.honey, ho0 - PLAGUE.tonicHoney);
  assert.equal(w.res.salt, s0 - PLAGUE.tonicSalt);
  assert.equal(w.hasTonic(), true);
  assert.ok(w.plagueRiskFx(w.adults[2]) <= PLAGUE.tonicRisk * PLAGUE.waveSpread + 0.01);

  // Hastalar iyileşince salgın dalgası sönüp moral ödülü verir + kayıt/yükleme korunur
  const w2 = World.load(w.save());
  assert.equal(w2.plague.strain, w.plague.strain);
  assert.equal(w2.hasTonic(), true);
  for (const v of w2.villagers) v.sick = 0;
  const m0 = w2.morale;
  w2.plagueDawn();
  assert.equal(w2.plague.strain, null);
  assert.equal(w2.plague.beaten, 1);
  assert.ok(w2.morale > m0);
});
