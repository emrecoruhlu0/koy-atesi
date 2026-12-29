import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';

test('zanaat loncaları ve şaheserler: ustalar lonca kurar, şaheser mahalle değerini ve turizmi artırır', () => {
  const w = new World(5, 'normal', 'valley', null, 64);
  const tavern = w.addBuilding('tavern', 28, 28, true);
  const house = w.addBuilding('house', 30, 28, true);
  const a = w.adults[0], b = w.adults[1];
  a.skill.build = 900; b.skill.wood = 400;

  const basePace = w.buildPace(house);
  w.guildsDawn();
  assert.ok(w.guildOf('builders'), 'yapıcılar loncası kurulmalı');
  assert.ok(w.buildPace(house) > basePace, 'lonca inşaat hızını artırmalı');

  const baseWorth = w.worthOf(house).v;
  const baseCharm = w.charm();
  const mw = w.tryMasterwork(true);
  assert.ok(mw, 'usta şaheser üretebilmeli');
  assert.equal(tavern.masterwork.id, mw.id);
  assert.ok(w.worthOf(house).v > baseWorth, 'şaheser yakındaki evin mahalle değerini artırmalı');
  assert.ok(w.charm() > baseCharm, 'şaheser turizm çekiciliğini artırmalı');
});

test('lüks çarşı eşyaları ve mevsim şenliği: moral, dostluk ve kayıt uyumu', () => {
  const w = new World(7, 'normal', 'valley', null, 64);
  w.res.food = 60; w.res.gold = 30;
  w.morale = 55;
  const bondBefore = w.allies[0].bond;

  const r = w.holdSeasonFest();
  assert.equal(r.ok, true);
  assert.equal(w.festDay, w.day);
  assert.ok(w.morale > 55);
  assert.ok(w.allies[0].bond > bondBefore);
  assert.equal(w.canSeasonFest().ok, false, 'aynı mevsimde ikinci kez yapılamaz');

  const loaded = World.load(w.save());
  assert.equal(loaded.festDay, w.day);
});
