import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { AIRSHIP } from '../public/src/sim/airships.js';

function skyWorld(seed = 91) {
  const w = new World(seed, 'normal', 'valley');
  const b = { id: w.nextId++, type: 'balloon', x: 24, y: 24, w: 2, h: 2, built: true, hp: 240, maxHp: 240, lv: 1 };
  w.buildings.push(b);
  w.reindex();
  w.airshipDawn();
  return { w, b };
}

test('Hava Devriyesi: gölgeleri açar ve kanatlı gölgelere 2x bomba vurur', () => {
  const { w } = skyWorld(92);
  assert.equal(w.airships.length, 1);
  const sh = w.airships[0];
  const shade = { id: w.nextId++, type: 'shade', x: sh.x + 2, y: sh.y, hp: 100, maxHp: 100, t: 0 };
  assert.equal(w.airshipReveals(shade), true);
  assert.equal(w.visible(shade), true);

  const wing = { id: w.nextId++, type: 'wing', x: sh.x + 1, y: sh.y, hp: 150, maxHp: 150, t: 0 };
  w.enemies.push(wing);
  w.airshipTick(0.2);
  assert.equal(wing.hp, 150 - AIRSHIP.bombDmg * AIRSHIP.wingMult);
});

test('Hava Kargosu: uç ocağından stok alır, ocağı onarır ve ana depoya indirir', () => {
  const { w, b } = skyWorld(93);
  const out = { id: w.nextId++, type: 'outpost', x: 30, y: 24, w: 2, h: 2, built: true, hp: 100, maxHp: 220, lv: 1, stock: { ore: 18 } };
  w.buildings.push(out);
  w.reindex();
  w.setAirMode(b, 'supply');
  const ore0 = w.res.ore;
  for (let i = 0; i < 60; i++) w.airshipTick(0.2);
  assert.ok(out.hp > 100, 'hava kargosu hasarlı uç ocağını onarmalı');
  assert.equal(w.res.ore, ore0 + 18, 'uç ocağındaki yük ana depoya taşınmalı');
});

test('Fırtına ve tipide gökyüzü filosu yere iner; yüksek keşif sis açar ve kayıt/yükleme korunur', () => {
  const { w, b } = skyWorld(94);
  w.setAirMode(b, 'scout');
  const sh = w.airships[0];
  const x0 = sh.x;
  w.sky = 'tempest';
  assert.equal(w.airGrounded(), true);
  w.airshipTick(1.0);
  assert.equal(sh.x, x0, 'fırtınada hava gemisi hareket etmemeli');

  w.sky = null;
  w.fog[24 * w.size + 32] = 1;
  w.fogLeft = w.fog.reduce((s, v) => s + v, 0);
  const beforeFog = w.fogLeft;
  for (let i = 0; i < 30; i++) w.airshipTick(0.2);
  assert.ok(w.fogLeft < beforeFog, 'yüksek keşif sis açmalı');

  const w2 = World.load(w.save());
  assert.equal(w2.airships.length, 1);
  assert.equal(w2.airModeOf(w2.byId.get(b.id)), 'scout');
});
