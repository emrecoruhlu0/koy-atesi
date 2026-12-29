import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { WILDS2 } from '../public/src/sim/wilds2.js';
import { GRASS } from '../public/src/sim/data.js';

test('Köy At Yarışı Şöleni: şampiyon at seçer, kalıcı hız nişanı ve ödül verir, kayıtta kalır', () => {
  const w = new World(93, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0);
  const st = w.addBuilding('stable', w.center.x + 5, w.center.y, true);
  const h1 = w.addHorse(st), h2 = w.addHorse(st);
  w.res.food = 50;
  const gold0 = w.res.gold;
  const res = w.runHorseRace();
  assert.equal(res.ok, true);
  assert.ok(res.winner === h1 || res.winner === h2);
  assert.equal(res.winner.champ, 1);
  assert.equal(w.res.gold, gold0 + WILDS2.raceGold);
  // Şampiyon ata binen köylü bonus alır
  const v = w.adults[0];
  v.mount = res.winner.id;
  assert.equal(w.horseChampFx(v), WILDS2.champSpeed);
  // Kayıt-yükleme uyumluluğu
  const w2 = World.load(w.save());
  assert.equal(w2.raceDay, w.day);
  assert.equal(w2.canHorseRace().ok, false, 'Bekleme süresi bitmeden tekrar yarış olmaz');
});

test('Boz Kurt sürüsü: Kangal köpeği kurtları kovar ve ödül kazandırır', () => {
  const w = new World(94, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0);
  const pen = w.addBuilding('pen', w.center.x + 5, w.center.y, true);
  w.bringHerd(pen, 'sheep', 4);
  const spawned = w.spawnWolves(1);
  assert.equal(spawned.length, 1);
  const wolf = spawned[0];
  w.addDog('kangal', wolf.x + 0.5, wolf.y);
  const meat0 = w.res.meat;
  for (let i = 0; i < 60 && w.wolves.length; i++) w.updateWolves(0.1);
  assert.equal(w.wolves.length, 0, 'Kangal boz kurdu kovmalı');
  assert.ok(w.res.meat >= meat0 + WILDS2.wolfMeat, 'Kovulan kurt et ve kürk bırakmalı');
});

test('Efsanevi Ak Geyik olayı: koruma altına alınınca orman bereketi ve mana verir', () => {
  const w = new World(95, 'normal', 'valley');
  w.day = 5;
  w.askPlayer({ kind: 'WhiteStag', title: 'Test', text: 'Test', data: {}, opts: [{ label: 'Koru' }, { label: 'Avla' }] });
  const ask = w.asks.find((a) => a.kind === 'WhiteStag');
  const mana0 = w.res.mana;
  assert.equal(w.answerAsk(ask.id, 0).ok, true);
  assert.equal(w.stagWoodFx(), WILDS2.stagBoost);
  assert.equal(w.res.mana, mana0 + 25);
});
