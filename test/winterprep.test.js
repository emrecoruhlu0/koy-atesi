import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { WINTERPREP } from '../public/src/sim/winterprep.js';

test('Kış hazırlığı göstergesi, kış kileri mühürleme bozulma azaltması ve acil kömür yakımı çalışır', () => {
  const w = new World(37, 'normal', 'valley');
  const r0 = w.winterReadiness();
  assert.ok(Number.isFinite(r0.fuelDays) && Number.isFinite(r0.foodDays));
  assert.ok(['Hazır', 'Orta', 'Riskli'].includes(r0.status));

  // Depo yokken yapılamaz
  assert.equal(w.canSealLarder().ok, false);
  assert.equal(w.canEmergencyCharcoal().ok, false);

  w.addBuilding('storage', 25, 25, true);
  w.res.salt = 20; w.res.wood = 40; w.res.fish = 100;
  assert.equal(w.winterSpoilFx(), 1);
  const mood0 = w.morale;
  assert.equal(w.sealLarder().ok, true);
  assert.equal(w.winterSpoilFx(), WINTERPREP.sealSpoilFx);
  assert.ok(w.morale >= mood0 + WINTERPREP.sealMood);
  // Aynı mevsimde ikinci kez mühürlenemez
  assert.equal(w.canSealLarder().ok, false);

  // Bozulma gerçekten daha az olmalı
  const wPlain = new World(37, 'normal', 'valley');
  wPlain.res.fish = 100; wPlain.res.salt = 0; w.res.salt = 0;
  wPlain.spoil();
  w.spoil();
  assert.ok(w.res.fish > wPlain.res.fish, 'mühürlü kiler balığı daha iyi korumalı');

  // Acil kömür yakımı
  w.res.wood = 30; w.res.coal = 0;
  assert.equal(w.emergencyCharcoal().ok, true);
  assert.equal(w.res.wood, 30 - WINTERPREP.charWood);
  assert.equal(w.res.coal, WINTERPREP.charCoal);
  assert.equal(w.canEmergencyCharcoal().ok, false, 'bekleme süresi çalışmalı');

  // Kayıt-yükleme uyumu
  const loaded = World.load(w.save());
  assert.equal(loaded.winterPrep.seals, 1);
  assert.equal(loaded.winterPrep.burns, 1);
  assert.equal(loaded.winterSpoilFx(), WINTERPREP.sealSpoilFx);
});
