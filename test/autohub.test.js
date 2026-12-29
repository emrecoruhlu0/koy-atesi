import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { AUTOHUB } from '../public/src/sim/autohub.js';

function placeAutohub(w, pw = 1) {
  w.age = 4;
  w.res.block = 200; w.res.iron = 150; w.res.gold = 300;
  let b = null;
  for (let y = 18; y < 46 && !b; y++) for (let x = 18; x < 46 && !b; x++) {
    const r = w.place('autohub', x, y);
    if (r.ok) b = r.building;
  }
  assert.ok(b, 'Otomasyon Merkezi kurulabilmeli');
  w.finish(b);
  b.pw = pw;
  return b;
}

test('Otomasyon Merkezi: Acil Müdahale yangın söndürür, bina onarır ve hastaları iyileştirir', () => {
  const w = new World(82, 'normal', 'valley');
  const hub = placeAutohub(w, 0);
  assert.equal(w.hasAutohub(), false);

  hub.pw = 1;
  assert.equal(w.hasAutohub(), true);
  w.center.fire = 2;
  w.center.hp = w.center.maxHp - 50;
  w.autohubTick();
  assert.equal(w.center.fire, 0, 'yangın söndürülmeli');
  w.autohubTick();
  assert.ok(w.center.hp > w.center.maxHp - 50, 'hasarlı bina onarılmalı');

  w.villagers[0].sick = 3;
  w.autohubDawn();
  assert.equal(w.villagers[0].sick, 0, 'sabah hastalar iyileşmeli');
});

test('Otomasyon Merkezi: Sıfır Atık geri dönüştürür, Akıllı Şebeke aşırı yük yangınını engeller', () => {
  const w = new World(83, 'normal', 'valley');
  placeAutohub(w, 1);

  assert.equal(w.setAutohubMode('recycle').ok, true);
  w.res.wood = 20; w.res.stone = 20; w.res.iron = 10; w.compost = 0;
  w.autohubDawn();
  assert.equal(w.res.wood, 20 + AUTOHUB.recycleWood);
  assert.equal(w.res.iron, 10 + AUTOHUB.recycleIron);
  assert.equal(w.compost, AUTOHUB.recycleCompost);

  assert.equal(w.setAutohubMode('grid').ok, true);
  assert.equal(w.autohubWorkFx(), AUTOHUB.gridWorkFx);
  assert.equal(w.autohubGuardsGrid(), true);

  const w2 = World.load(w.save());
  assert.equal(w2.autohubMode(), 'grid');
});
