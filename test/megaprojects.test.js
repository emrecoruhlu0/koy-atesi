import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { MEGAPROJECTS, MEGA_FX } from '../public/src/sim/megaprojects.js';

function placeInstitute(w, powered = true) {
  w.age = 4;
  w.res.block = 300; w.res.iron = 300; w.res.gold = 900; w.res.mana = 500; w.res.gem = 10; w.res.coal = 100;
  let inst = null;
  for (let y = 16; y < 48 && !inst; y++) for (let x = 16; x < 48 && !inst; x++) {
    const r = w.place('institute', x, y);
    if (r.ok) inst = r.building;
  }
  assert.ok(inst, 'Araştırma Enstitüsü kurulabilmeli');
  w.finish(inst);
  inst.pw = powered ? 1 : 0;
  return inst;
}

test('Araştırma Enstitüsü: elektrik gerekir ve 3 Büyük Bilim Projesini kalıcı olarak kurar', () => {
  const w = new World(71, 'normal', 'valley');
  const inst = placeInstitute(w, false);

  assert.equal(w.hasInstitute(), false);
  assert.equal(w.canBuildMega('sunshield').ok, false);

  inst.pw = 1;
  assert.equal(w.hasInstitute(), true);
  assert.ok(Math.abs(w.megaLoreFx() - MEGA_FX.instituteLore) < 1e-6);

  assert.equal(w.buildMega('sunshield').ok, true);
  assert.equal(w.hasMega('sunshield'), true);
  assert.equal(w.megaSpreadFx(), MEGA_FX.spreadScale);
  assert.equal(w.canBuildMega('sunshield').ok, false, 'aynı proje iki kez kurulamaz');

  assert.equal(w.buildMega('stararray').ok, true);
  assert.ok(w.megaLoreFx() > 1.3);
  assert.equal(w.megaWorkFx(), MEGA_FX.starWork);

  w.res.mana = 50;
  const goldBefore = w.res.gold, manaBefore = w.res.mana;
  w.megaDawn();
  assert.equal(w.res.gold, goldBefore + MEGA_FX.starGold);
  assert.equal(w.res.mana, manaBefore + MEGA_FX.starMana);

  const w2 = World.load(w.save());
  assert.equal(w2.hasMega('sunshield'), true);
  assert.equal(w2.hasMega('stararray'), true);
  assert.equal(w2.hasMega('climatedome'), false);
});

test('İklim Kubbesi kış ısınma odununu sıfırlar ve tipide hava gemisi ile yürüme cezasını kaldırır', () => {
  const w = new World(72, 'normal', 'valley');
  placeInstitute(w, true);
  w.day = 13; // winter (SEASONS[3])
  assert.equal(w.season.id, 'winter');
  w.sky = 'blizzard';
  const v = w.villagers[0];
  const paceCold = w.paceOf(v);
  assert.equal(w.airGrounded(), true, 'İklim Kubbesi yokken tipide hava gemileri yerde kalır');

  assert.equal(w.buildMega('climatedome').ok, true);
  assert.equal(w.hasClimateDome(), true);
  assert.equal(w.airGrounded(), false, 'İklim Kubbesi ile tipide hava gemileri uçabilir');
  assert.ok(w.paceOf(v) > paceCold, 'İklim Kubbesi tipide yürüme cezasını kaldırmalı');

  w.res.wood = 50;
  w.res.food = 200;
  w.startDusk();
  assert.equal(w.res.wood, 50, 'İklim Kubbesi kışın akşam ısınma odununu sıfırlamalı');
  assert.equal(w.cold, false);
});
