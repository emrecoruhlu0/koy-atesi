import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';

test('Kurucu Yadigârı seçilir, etkileri çalışır, göç kafilesiyle yeni köye taşınır ve kayıt korunur', () => {
  const w = new World(51);
  assert.equal(w.canChooseLegacy('ember').ok, true);
  const wood0 = w.res.wood;
  assert.equal(w.chooseLegacy('ember').ok, true);
  assert.equal(w.hasHeirloom('ember'), true);
  assert.equal(w.res.wood, wood0 + 25);
  assert.equal(w.legacyWorkFx('build'), 1.1);
  // Aynı köyde ikinci yadigâr seçilemez
  assert.equal(w.canChooseLegacy('codex').ok, false);

  // Göç kafilesi yadigârı taşır
  const ids = w.villagers.slice(0, 4).map((v) => v.id);
  const party = w.caravan(ids);
  assert.deepEqual(party.heirlooms, ['ember']);

  // Yeni köy eski yadigârı koruyup üstüne yenisini seçer
  const wNext = new World(52, 'normal', 'valley', party);
  assert.equal(wNext.hasHeirloom('ember'), true);
  assert.equal(wNext.canChooseLegacy('ember').ok, false, 'zaten taşınan yadigâr tekrar seçilmez');
  assert.equal(wNext.canChooseLegacy('oathblade').ok, true);
  assert.equal(wNext.chooseLegacy('oathblade').ok, true);
  assert.equal(wNext.legacyGuardHpFx(), 1.12);
  assert.equal(wNext.legacyGuardDpsFx(), 1.08);

  // Kayıt / yükleme döngüsü
  const loaded = World.load(wNext.save());
  assert.equal(loaded.hasHeirloom('ember'), true);
  assert.equal(loaded.hasHeirloom('oathblade'), true);
  assert.equal(loaded.legacy.chosenHere, true);
});
