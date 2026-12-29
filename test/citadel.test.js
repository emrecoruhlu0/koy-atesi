import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { CITADEL } from '../public/src/sim/citadel.js';
import { N, GRASS, ENEMIES } from '../public/src/sim/data.js';

test('yeni düşman arketipleri: Kanatlı Gölge uçar ve tepeden ağır yer, Sancaktar aura verir, Lağımcı sura patlar', () => {
  const w = new World(81, 'normal', 'valley');
  assert.ok(ENEMIES.wing && ENEMIES.sapper && ENEMIES.herald);
  assert.ok(ENEMIES.wing.from >= 11 && ENEMIES.sapper.from >= 12 && ENEMIES.herald.from >= 13);

  // Sancaktar aurası
  const c1 = { id: 901, type: 'crawler', x: 30, y: 30, hp: 30, maxHp: 30 };
  const h1 = { id: 902, type: 'herald', x: 31, y: 30, hp: 95, maxHp: 95 };
  w.enemies.push(c1, h1);
  assert.equal(w.heraldAura(c1), CITADEL.heraldBoost);
  assert.equal(w.heraldAura(h1), 1);

  // Kanatlı Gölge tepedeki kuleden %50 fazla hasar alır
  const wing = { id: 903, type: 'wing', x: 32, y: 30, hp: 42, maxHp: 42 };
  const bal = w.addBuilding('balloon', w.center.x + 5, w.center.y, true);
  assert.equal(w.foeHitScale(bal, wing), CITADEL.wingHighBonus);

  // Lağımcı ölünce bitişik duvarı sarsar
  const wall = w.addBuilding('wall', w.center.x + 4, w.center.y, true);
  const hp0 = wall.hp;
  const sap = { id: 904, type: 'sapper', x: wall.x + 0.5, y: wall.y + 1.2, hp: 0, maxHp: 58 };
  w.enemies.push(sap);
  w.reapEnemies();
  assert.ok(wall.hp < hp0, 'Lağımcı yıkılırken bitişik duvarı patlatmalı');
});

test('Perde II Karanlık Hisar: kalkanları kırılır, yıkılınca büyük ödül verir ve yarıkları ebediyen kapatır', () => {
  const w = new World(82, 'normal', 'valley');
  const cb = w.awakenCitadel();
  assert.ok(cb && cb.shields === CITADEL.shields);
  const hp0 = cb.hp;
  w.hurtCitadel(100);
  assert.equal(cb.hp, hp0 - 100 * CITADEL.shieldMult, 'Kalkan varken hasar %35 işlemeli');

  // Arındır büyüsü kalkan kırar
  w.res.mana = 100;
  w.cast('purify', cb.x + 0.5, cb.y + 0.5);
  assert.equal(cb.shields, CITADEL.shields - 1, 'Arındır büyüsü Hisar kalkanı kırmalı');

  // Kayıt-yükleme uyumluluğu
  const w2 = World.load(w.save());
  assert.ok(w2.citadelBoss && w2.citadelBoss.shields === cb.shields);

  // Hisarı yık
  const gold0 = w2.res.gold;
  w2.citadelBoss.shields = 0;
  w2.hurtCitadel(CITADEL.hp + 50, w2.adults[0]);
  assert.equal(w2.citadelBoss, null);
  assert.equal(w2.res.gold, gold0 + CITADEL.rewardGold);
  assert.equal(w2.rootless, true, 'Hisar yıkılınca yarıklar kalıcı kapanmalı');
});

test('eski köyden mektuplar: göç etmiş köyde belirli günlerde mektup gelir ve ödül verir', () => {
  const w = new World(83, 'normal', 'valley');
  w.journey = 1;
  w.day = 3;
  w.res.wood = 50;
  w.legacyDawn();
  const ask = w.asks.find((a) => a.kind === 'OldLetter');
  assert.ok(ask, 'Göçmüş köyde 3. günde eski köyden mektup gelmeli');
  const gold0 = w.res.gold, food0 = w.res.food;
  const r = w.answerAsk(ask.id, 0);
  assert.equal(r.ok, true);
  assert.ok(w.res.gold > gold0 || w.res.food > food0);
});
