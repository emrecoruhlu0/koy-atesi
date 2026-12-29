import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { RUNE_CFG } from '../public/src/sim/runes.js';
import { GRASS, MAGE } from '../public/src/sim/data.js';

test('Rün Dikilitaşı: dört rün seçimi, etki alanları ve kayıt uyumluluğu', () => {
  const w = new World(91, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0); w.age = 1;
  const cx = w.center.x, cy = w.center.y;
  const s = w.addBuilding('runestone', cx + 4, cy, true);
  assert.equal(w.runeOf(s), 'ember');

  const tower = w.addBuilding('archer', cx + 6, cy, true);
  assert.ok(w.runeDmgAt(tower) > 1 + RUNE_CFG.emberDmg - 0.01);

  assert.equal(w.setRune(s, 'bloom').ok, true);
  const farm = w.addBuilding('farm', cx + 5, cy + 2, true);
  assert.ok(w.runeCropAt(farm) > 1 + RUNE_CFG.bloomCrop - 0.01);

  assert.equal(w.setRune(s, 'aegis').ok, true);
  assert.ok(w.runeShieldAt(tower) < 1 - RUNE_CFG.aegisGuard + 0.01);

  assert.equal(w.setRune(s, 'gale').ok, true);
  const v = w.adults[0]; v.x = cx + 4.5; v.y = cy + 0.5;
  assert.ok(w.runePaceAt(v) > 1 + RUNE_CFG.galePace - 0.01);
  assert.ok(w.runeWorkAt(farm) > 1 + RUNE_CFG.galeWork - 0.01);

  const w2 = World.load(w.save());
  assert.equal(w2.runeOf(w2.byId.get(s.id)), 'gale');
});

test('Rün Bağı rezonansı: iki farklı rün taşı bağ kurar, gücü artırır, sabah mana verir ve büyücüyü hızlandırır', () => {
  const w = new World(92, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0); w.age = 1;
  const cx = w.center.x, cy = w.center.y;
  const s1 = w.addBuilding('runestone', cx + 4, cy, true);
  const s2 = w.addBuilding('runestone', cx + 8, cy, true);
  // İkisi de ember iken bağ yok
  assert.equal(w.runeLinks().length, 0);
  // İkinciyi kalkan rünü yap -> bağ kurulur
  w.setRune(s2, 'aegis');
  assert.equal(w.runeLinks().length, 1);
  assert.equal(w.isRuneLinked(s1), true);
  assert.ok(w.runePower(s1) >= 1 + RUNE_CFG.linkBoost - 0.001);

  // Sabah mana üretimi ve büyü taşkını yatıştırma
  const mana0 = w.res.mana;
  w.strain = 4;
  w.runesDawn();
  assert.equal(w.res.mana, mana0 + RUNE_CFG.linkMana);
  assert.equal(w.strain, 2);

  // Büyücü Kulesi yakınsa büyücü dinlenmesi kısalır
  w.addBuilding('magetower', cx + 6, cy + 2, true);
  assert.equal(w.runeMageCool(), RUNE_CFG.mageCool);
  const mage = w.callMage();
  w.res.mana = 100;
  w.doMagic('shield', cx + 5, cy);
  assert.ok(Math.abs((mage.mage.ready - w.now) - MAGE.rest * RUNE_CFG.mageCool) < 0.01);
});
