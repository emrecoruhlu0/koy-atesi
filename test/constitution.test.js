import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { CONSTITUTION } from '../public/src/sim/constitution.js';

test('Köy Anayasası onaylanır, Ocak Tüzüğü sinerjileri ve yasa etkileri çalışır, kayıt korunur', () => {
  const w = new World(31);
  // 5. günden önce ve belediyesiz kilitli
  assert.equal(w.canAdoptCharter('guilds').ok, false);
  w.day = CONSTITUTION.fromDay;
  assert.equal(w.canAdoptCharter('guilds').ok, true);

  // 1) Özgür Lonca Anayasası + Lonca yemini sinerjisi
  const baseTax = w.charterTaxFx();
  assert.equal(baseTax, 1);
  assert.equal(w.adoptCharter('guilds').ok, true);
  assert.equal(w.charterTaxFx(), 1.15);
  assert.equal(w.charterExtraLawSlot(), 1);
  assert.equal(w.charterSynergy(), false);

  w.takeOath('order', 1); // Lonca Çarşısı
  assert.equal(w.charterSynergy(), true);
  const g0 = w.res.gold;
  w.constitutionDawn();
  assert.equal(w.res.gold, g0 + 3, 'Altın Çarşı Ahengi şafakta +3 altın vermeli');

  // Bekleme süresi dolmadan anayasa değişemez
  assert.equal(w.canAdoptCharter('martial').ok, false);

  // 2) Süre dolunca Sıkıyönetim Anayasasına geç + Kapalı Kale sinerjisi
  w.day += CONSTITUTION.amendCooldown;
  w.res.gold = 100;
  assert.equal(w.adoptCharter('martial').ok, true);
  assert.equal(w.constitution.amendments, 1);
  assert.equal(w.charterGuardFx(), 1.15);
  assert.equal(w.charterLawDiscount(), 0.8);
  w.takeOath('stance', -1); // Kapalı Kale
  assert.equal(w.charterSynergy(), true);
  const wall = { type: 'wall', built: true };
  assert.equal(w.charterWallFx(wall), 0.92);

  // 3) Bilge Meclisi + Hendese sinerjisi
  w.day += CONSTITUTION.amendCooldown;
  w.res.gold = 100;
  assert.equal(w.adoptCharter('scholars').ok, true);
  assert.equal(w.charterLoreFx(), 1.15);
  assert.equal(w.charterManaFx(), 1.12);
  w.takeOath('arcane', 1); // Hendese Şehri
  w.tech.active = 'tools';
  w.tech.progress = 5;
  w.day = 20; // çift gün
  w.constitutionDawn();
  assert.equal(w.tech.progress, 17, 'Aydınlanma Çağı çift günde +12 araştırma katmalı');

  // 4) Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.activeCharter(), 'scholars');
  assert.equal(w2.constitution.amendments, 2);
});
