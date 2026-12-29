import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { DIPLO2 } from '../public/src/sim/diplomacy2.js';
import { TRIBES } from '../public/src/sim/data.js';

function diploWorld(seed = 121) {
  const w = new World(seed, 'normal', 'valley');
  w.res.food = 200; w.res.wood = 200; w.res.gold = 200;
  return w;
}

test('Ortak savaş seferi: 3 müttefik savaşçı getirir ve canlı karanlık ordugâhı vurur', () => {
  const w = diploWorld(122);
  const a = w.allies[0];
  a.bond = 70;
  w.warcamp = { id: w.nextId++, x: 14, y: 14, hp: 300, maxHp: 300 };
  const g0 = w.golems.length;
  const r = w.callAlliedCrusade(a);
  assert.equal(r.ok, true);
  assert.equal(r.spawned, DIPLO2.crusadeCount);
  assert.equal(r.struck, true);
  assert.equal(w.golems.length, g0 + DIPLO2.crusadeCount);
  assert.equal(w.warcamp.hp, 300 - DIPLO2.crusadeStrike);
  assert.equal(w.canCallCrusade(a).ok, false, 'bekleme süresi işlemeli');
});

test('Sınır Panayırı: altın + moral + dostluk verir ve kalıcı kültür ustalığını açar', () => {
  const w = diploWorld(123);
  const a = w.allies[0];
  const skill = TRIBES[a.id].skill;
  a.bond = 40;
  assert.equal(w.cultureFx(skill), 1);

  const g0 = w.res.gold, m0 = w.morale;
  const r = w.hostBorderFair(a);
  assert.equal(r.ok, true);
  assert.equal(r.firstCulture, true);
  assert.equal(w.res.gold, g0 + DIPLO2.fairGold);
  assert.ok(w.morale > m0);
  assert.equal(w.cultureFx(skill), 1 + DIPLO2.cultureBonus);

  // Kayıt/yükleme kültür armağanını korur
  const w2 = World.load(w.save());
  assert.equal(w2.cultureFx(skill), 1 + DIPLO2.cultureBonus);
});

test('Çırak takası: seçilen komşunun mesleğinde köylüye +55 ustalık kazandırır', () => {
  const w = diploWorld(124);
  const a = w.allies[0];
  const skill = TRIBES[a.id].skill;
  a.bond = 30;
  const r = w.tradeApprentice(a);
  assert.equal(r.ok, true);
  assert.ok((r.pupil.skill[skill] ?? 0) >= DIPLO2.apprenticeXp);
  assert.ok(w.viewOf(r.pupil, a.id).why.includes('ustalarından'));
});
