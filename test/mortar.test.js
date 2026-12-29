import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BUILDINGS, GRASS, N } from '../public/src/sim/data.js';

function flatMortar() {
  const w = new World(77, 'normal', 'valley');
  w.age = 2;
  w.terrain.fill(GRASS); w.hill.fill(0); w.corrupt.fill(0); w.fog.fill(0);
  w.enemies = [];
  w.res.block = 200; w.res.iron = 100; w.res.coal = 50; w.res.mana = 60;
  const r = w.place('mortar', 28, 28);
  assert.ok(r.ok, 'Ağır Havan kurulabilmeli');
  w.finish(r.building);
  return { w, b: r.building };
}

test('Ağır Havan: 3,5 kare kör noktayı dikkate alır, uzaktaki hedefe vurur', () => {
  const { w, b } = flatMortar();
  const near = { id: w.nextId++, type: 'brute', x: 30, y: 29, hp: 300, maxHp: 300, next: -1, t: 0, face: 1, slow: 0 };
  w.enemies.push(near);
  b.cool = 0;
  w.updateTower(b, BUILDINGS.mortar, 0.05);
  assert.equal(near.hp, 300, 'kör noktadaki düşmana ateş etmemeli');

  const far = { id: w.nextId++, type: 'brute', x: 37, y: 29, hp: 300, maxHp: 300, next: -1, t: 0, face: 1, slow: 0 };
  w.enemies.push(far);
  b.cool = 0;
  w.updateTower(b, BUILDINGS.mortar, 0.05);
  assert.ok(far.hp < 300, 'menzildeki düşmana hasar vermeli');
});

test('Ağır Havan: Işık Mermisi fişek bırakır, Kükürt Mermisi yakar ve kalkan kırar', () => {
  const { w, b } = flatMortar();
  assert.equal(w.setMortarShell(b, 'star').ok, true);
  const foe1 = { id: w.nextId++, type: 'shade', x: 37, y: 29, hp: 200, maxHp: 200, attacking: true, next: -1, t: 0, face: 1, slow: 0 };
  w.enemies.push(foe1);
  const mana0 = w.res.mana;
  b.cool = 0;
  w.updateTower(b, BUILDINGS.mortar, 0.05);
  assert.equal(w.res.mana, mana0 - 2);
  assert.ok(w.flares.length >= 1, 'Işık Mermisi aydınlatma fişeği bırakmalı');
  assert.ok(foe1.slow > 0);

  assert.equal(w.setMortarShell(b, 'brimstone').ok, true);
  const foe2 = { id: w.nextId++, type: 'brute', x: 38, y: 29, hp: 400, maxHp: 400, next: -1, t: 0, face: 1, slow: 0 };
  w.enemies = [foe2];
  const coal0 = w.res.coal;
  b.cool = 0;
  w.updateTower(b, BUILDINGS.mortar, 0.05);
  assert.equal(w.res.coal, coal0 - 1);
  assert.ok(foe2.burn > 0, 'Kükürt Mermisi düşmanı yakmalı');
  assert.equal(foe2.flanked, true, 'Kükürt Mermisi kemik siperini kırmalı');
  assert.equal(foe2.cracked, true, 'Kükürt Mermisi kül kabuğunu çatlatmalı');

  const w2 = World.load(w.save());
  assert.equal(w2.mortarShellOf(w2.byId.get(b.id)), 'brimstone');
});
