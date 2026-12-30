import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { UNDERTRADE } from '../public/src/sim/undertrade.js';

function makeDeepMine(w) {
  w.res.iron = 60; w.res.gold = 200; w.res.stone = 80; w.res.ore = 60; w.res.coal = 60; w.res.mana = 50;
  const b = { id: w.nextId++, type: 'mine', x: 20, y: 20, w: 2, h: 2, hp: 200, maxHp: 200, built: true, lv: 1, grotto: 4 };
  w.buildings.push(b);
  w.byId.set(b.id, b);
  return b;
}

test('Derin Geçit açılır, Obsidyen Harcı/Çelik/Emanet/Magma takasları işler ve kayıt uyumludur', () => {
  const w = new World(21);
  const m = makeDeepMine(w);
  assert.equal(w.canOpenDeepGate(m).ok, true);
  assert.equal(w.openDeepGate(m).ok, true);
  assert.equal(w.undertrade.open, true);

  // 1) Obsidyen Harcı: duvar hasar çarpanını düşürür
  const wall = { id: w.nextId++, type: 'wall', x: 25, y: 25, w: 1, h: 1, hp: 50, maxHp: 120, built: true, lv: 1 };
  w.buildings.push(wall);
  w.byId.set(wall.id, wall);
  assert.equal(w.doDeepTrade('obsidian').ok, true);
  assert.equal(w.undertrade.obsidian, 1);
  assert.ok(wall.hp >= 90);
  assert.ok(w.undertradeWallFx(wall) < 1);
  // Aynı gün ikinci takas yapılamaz
  assert.equal(w.canDeepTrade('mithril').ok, false);

  // 2) Ertesi gün Derin Çelik Takası
  w.day++;
  const st0 = w.res.steel, gem0 = w.res.gem;
  assert.equal(w.doDeepTrade('mithril').ok, true);
  assert.equal(w.res.steel, st0 + 10);
  assert.equal(w.res.gem, gem0 + 1);

  // 3) Ertesi gün Magma Borusu + şafak getirisi
  w.day++;
  assert.equal(w.doDeepTrade('conduit').ok, true);
  assert.equal(w.undertrade.conduit, 1);
  const ir0 = w.res.iron, co0 = w.res.coal;
  w.undertradeDawn();
  assert.equal(w.res.iron, ir0 + UNDERTRADE.conduitIron);
  assert.equal(w.res.coal, co0 + UNDERTRADE.conduitCoal);

  // 4) Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.undertrade.open, true);
  assert.equal(w2.undertrade.obsidian, 1);
  assert.equal(w2.undertrade.conduit, 1);
  assert.equal(w2.undertrade.deals, 3);
});
