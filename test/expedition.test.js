import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { EXPEDITION_CFG } from '../public/src/sim/expedition.js';

test('Sınır ötesi keşif heyetleri 3 gün sonra ganimet, yadigâr ve deneyimle döner', () => {
  const w = new World(29, 'normal', 'valley');
  // Bina yokken başlatılamaz
  w.res.food = 100; w.res.gold = 100;
  assert.equal(w.canLaunchExpedition('ruins').ok, false);

  w.addBuilding('library', 26, 26, true);
  assert.equal(w.canLaunchExpedition('ruins').ok, true);
  const startFood = w.res.food, startGold = w.res.gold;
  assert.equal(w.launchExpedition('ruins').ok, true);
  assert.equal(w.res.food, startFood - EXPEDITION_CFG.cost.food);
  assert.equal(w.res.gold, startGold - EXPEDITION_CFG.cost.gold);
  // İkinci keşif aynı anda çıkamaz
  assert.equal(w.canLaunchExpedition('peak').ok, false);

  // 2 gün sonra hâlâ yolda
  w.day += 2;
  w.expeditionDawn();
  assert.ok(w.expedition.active, '2. günde henüz dönmemeli');

  // 3. günde harabe ganimeti ve yadigâr teslim edilir
  const stone0 = w.res.stone, iron0 = w.res.iron, found0 = w.arch.found.length;
  w.day += 1;
  w.expeditionDawn();
  assert.equal(w.expedition.active, null);
  assert.equal(w.expedition.completed, 1);
  assert.ok(w.res.stone >= stone0 + 45);
  assert.ok(w.res.iron >= iron0 + 14);
  assert.ok(w.arch.found.length >= found0 + 1, 'harabe keşfi yadigâr bulmalı');

  // Zümrüt Bataklığı seferi + kayıt-yükleme uyumu
  w.res.food = 100; w.res.gold = 100;
  assert.equal(w.launchExpedition('marsh').ok, true);
  const loaded = World.load(w.save());
  assert.equal(loaded.expedition.active.region, 'marsh');
  const herb0 = loaded.res.herb;
  loaded.day = loaded.expedition.active.returnDay;
  loaded.expeditionDawn();
  assert.equal(loaded.expedition.completed, 2);
  assert.ok(loaded.res.herb >= herb0 + 22);
});
