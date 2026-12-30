import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { LORD_OPS } from '../public/src/sim/lordops.js';

test('Efendi Karşı-İstihbaratı planı açar, öfkeyi azaltır ve kule hasarını +%15 yükseltir', () => {
  const w = new World(54);
  w.res.gold = 100; w.res.mana = 50;
  assert.equal(w.canCounterLordIntel().ok, false, 'gözlemevi/gözcü/arşiv yokken kapalı');
  const lo = { id: w.nextId++, type: 'lookout', x: 25, y: 25, w: 1, h: 1, hp: 180, maxHp: 180, built: true, lv: 1 };
  w.buildings.push(lo); w.byId.set(lo.id, lo);
  w.lord.anger = 3;
  w.lord.plan = { kind: 'arson', known: false, off: false, ambush: false, was: ['crawler'], from: [1] };

  assert.equal(w.canCounterLordIntel().ok, true);
  const res = w.counterLordIntel();
  assert.equal(res.ok, true);
  assert.equal(res.revealed, true);
  assert.equal(w.lord.plan.known, true);
  assert.equal(w.lord.anger, 1);
  assert.equal(w.lordOpsTowerFx(), LORD_OPS.intelTowerFx);
  assert.equal(w.canCounterLordIntel().ok, false, 'bekleme süresinde tekrarlanmaz');
});

test('Efendiye Meydan Okuma dalgayı büyütür ve bina kayıpsız şafakta dev ödül verir, kayıt korunur', () => {
  const w = new World(55);
  w.day = 8;
  w.forecast = { list: ['crawler', 'crawler', 'runner', 'brute'], from: [1] };
  assert.equal(w.canDefyLord().ok, true);
  const r = w.defyLord();
  assert.equal(r.ok, true);
  assert.ok(w.forecast.list.length >= 6, 'akın +%25 büyümeli');

  // Ertesi şafak: sıfır bina kaybı
  const g0 = w.res.gold, m0 = w.res.mana, gem0 = w.res.gem;
  w.day++;
  w.report = { day: w.day - 1, killed: 6, lost: [], destroyed: [] };
  w.lordOpsDawn();
  assert.equal(w.lordOps.defiesWon, 1);
  assert.equal(w.res.gold, g0 + LORD_OPS.defyGold);
  assert.equal(w.res.mana, m0 + LORD_OPS.defyMana);
  assert.equal(w.res.gem, gem0 + LORD_OPS.defyGems);

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.lordOps.defiesWon, 1);
  assert.equal(w2.lordOps.defyDay, 8);
});
