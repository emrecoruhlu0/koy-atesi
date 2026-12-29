import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { CLOCKWORK } from '../public/src/sim/clockwork.js';

function placeClockmaker(w) {
  w.age = 2;
  w.res.plank = 100; w.res.iron = 60; w.res.gold = 120;
  let b = null;
  for (let y = 20; y < 44 && !b; y++) for (let x = 20; x < 44 && !b; x++) {
    const r = w.place('clockmaker', x, y);
    if (r.ok) b = r.building;
  }
  assert.ok(b, 'Saatçi Atölyesi kurulabilmeli');
  w.finish(b);
  return b;
}

test('Saatçi Atölyesi: Atölye Çarkı, Kule Tetiği, Cep Saati İhracı ve Büyük Zemberek çalışır', () => {
  const w = new World(78, 'normal', 'valley');
  assert.equal(w.canWindSpring().ok, false);
  placeClockmaker(w);

  assert.equal(w.clockCraftFx('craft'), CLOCKWORK.craftFx);
  assert.equal(w.clockTowerFx({ type: 'ballista' }), 1);

  assert.equal(w.setClockMode('volley').ok, true);
  assert.equal(w.clockTowerFx({ type: 'ballista' }), CLOCKWORK.towerFx);
  assert.equal(w.clockTowerFx({ type: 'spark' }), 1, 'büyü kuleleri mekanik tetikten etkilenmez');

  assert.equal(w.windMainspring().ok, true);
  assert.equal(w.springActive(), true);
  assert.ok(w.clockTowerFx({ type: 'ballista' }) > 1.35);
  assert.equal(w.canWindSpring().ok, false, 'günde bir kez kurulur');

  assert.equal(w.setClockMode('luxury').ok, true);
  const g0 = w.res.gold, i0 = w.res.iron;
  w.clockDawn();
  assert.equal(w.res.iron, i0 - CLOCKWORK.watchIron);
  assert.equal(w.res.gold, g0 + CLOCKWORK.watchGold);
  assert.equal(w.clockwork.watches, 1);

  const w2 = World.load(w.save());
  assert.equal(w2.clockMode(), 'luxury');
  assert.equal(w2.clockwork.watches, 1);
});
