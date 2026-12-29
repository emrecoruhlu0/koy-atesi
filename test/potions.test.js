import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { POTIONS } from '../public/src/sim/potions.js';

function placeAlchemist(w) {
  w.age = 1;
  w.res.wood = 200; w.res.stone = 200; w.res.herb = 60; w.res.honey = 40; w.res.mana = 120;
  let al = null;
  for (let y = 20; y < 44 && !al; y++) for (let x = 20; x < 44 && !al; x++) {
    const r = w.place('alchemist', x, y);
    if (r.ok) al = r.building;
  }
  assert.ok(al, 'Simya Mahzeni kurulabilmeli');
  w.finish(al);
  return al;
}

test('Simya Mahzeni: Cesaret ve Taş Derisi iksirlerini kaynatır, içer ve savaş/hasar çarpanını uygular', () => {
  const w = new World(73, 'normal', 'valley');
  assert.equal(w.canBrewPotion('valor').ok, false);
  placeAlchemist(w);

  assert.equal(w.brewPotion('valor').ok, true);
  assert.equal(w.potionStock('valor'), 1);

  const g = w.villagers[0];
  const furyBefore = w.furyOf(g);
  assert.equal(w.drinkPotion('valor').ok, true);
  assert.equal(w.potionStock('valor'), 0);
  assert.ok(w.furyOf(g) > furyBefore * 1.2, 'Cesaret İksiri bekçi savaş gücünü +%25 artırmalı');

  assert.equal(w.brewPotion('stonehide').ok, true);
  assert.equal(w.drinkPotion('stonehide').ok, true);
  assert.equal(w.potionWallFx(), POTIONS.stonehide.mult);

  const hpBefore = w.center.hp;
  w.hurtBuilding(w.center, 100);
  const lost = hpBefore - w.center.hp;
  assert.ok(lost <= 71, `Taş Derisi bina hasarını %30 azaltmalı (kaybedilen: ${lost})`);
});

test('Bereket Damlası tarla verimini artırır, sabah otomatik damıtma çalışır ve kayıt korunur', () => {
  const w = new World(74, 'normal', 'valley');
  placeAlchemist(w);
  let farm = null;
  for (let y = 18; y < 46 && !farm; y++) for (let x = 18; x < 46 && !farm; x++) {
    const r = w.place('farm', x, y);
    if (r.ok) farm = r.building;
  }
  assert.ok(farm);
  w.finish(farm);
  farm.fert = 70;

  assert.equal(w.brewPotion('elixirbloom').ok, true);
  const vigorBefore = w.vigor(w.villagers[0], 'food');
  assert.equal(w.drinkPotion('elixirbloom').ok, true);
  assert.equal(farm.fert, 85, 'Bereket Damlası tarla verimini +15 artırmalı');
  assert.ok(w.vigor(w.villagers[0], 'food') > vigorBefore * 1.1, 'hasat hızı +%15 artmalı');

  w.potionDawn();
  const totalStock = w.potionStock('valor') + w.potionStock('stonehide') + w.potionStock('elixirbloom');
  assert.equal(totalStock, 1, 'otomatik damıtma sabah 1 iksir üretmeli');

  const w2 = World.load(w.save());
  assert.equal(w2.potions.bloomDay, w.day);
  assert.equal(w2.potionStock('valor') + w2.potionStock('stonehide') + w2.potionStock('elixirbloom'), 1);
});
