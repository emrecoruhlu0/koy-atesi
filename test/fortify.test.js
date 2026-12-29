import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { FORTIFY, AMMO_KINDS } from '../public/src/sim/fortify.js';

function flatWorld(seed = 55) {
  const w = new World(seed, 'normal', 'valley');
  w.res.wood = 400; w.res.stone = 400; w.res.coal = 100; w.res.iron = 100; w.res.mana = 150; w.res.gold = 200;
  return w;
}

function addBuilt(w, type, x, y, extra = {}) {
  const b = { id: w.nextId++, type, x, y, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1, cool: 0, ...extra };
  w.buildings.push(b);
  w.reindex();
  return b;
}

test('Sur Bütünlüğü: bağlı surlar tekil surdan daha az hasar alır', () => {
  const w = flatWorld(56);
  const solo = addBuilt(w, 'wall', 20, 20);
  assert.equal(w.wallNeighbors(solo), 0);
  assert.equal(w.wallIntegrityFx(solo), 1);

  const mid = addBuilt(w, 'wall', 25, 20);
  addBuilt(w, 'wall', 24, 20);
  addBuilt(w, 'wall', 26, 20);
  addBuilt(w, 'gate', 25, 21);
  assert.equal(w.wallNeighbors(mid), 3);
  assert.ok(w.wallIntegrityFx(mid) <= 0.76);

  const soloBefore = solo.hp, midBefore = mid.hp;
  w.hurtBuilding(solo, 20);
  w.hurtBuilding(mid, 20);
  assert.ok((midBefore - mid.hp) < (soloBefore - solo.hp), 'bağlı sur daha az hasar almalı');
});

test('Katranlı hendek: kuru hendek zinciri katranlanır, düşman temasıyla tutuşup yayılır ve hasar verir', () => {
  const w = flatWorld(57);
  const m1 = addBuilt(w, 'moat', 22, 22);
  const m2 = addBuilt(w, 'moat', 23, 22);
  m1.wetMoat = false; m1.icedMoat = false;
  m2.wetMoat = false; m2.icedMoat = false;

  const coalBefore = w.res.coal;
  const r = w.coatMoatLine(m1);
  assert.equal(r.ok, true);
  assert.equal(r.count, 2);
  assert.equal(m1.tarred, true);
  assert.equal(m2.tarred, true);
  assert.equal(w.res.coal, coalBefore - FORTIFY.tarCoal * 2);

  // Düşman m1 üstüne basınca tutuşur ve yanar
  const foe = { id: w.nextId++, type: 'crawler', x: 22.5, y: 22.5, hp: 100, maxHp: 100, t: 0 };
  w.enemies.push(foe);
  w.fortifyEnemyTick(foe, 0.5);
  assert.ok(m1.tarLit > 0, 'ilk düşman temasıyla hendek tutuşmalı');
  assert.ok(foe.hp < 100, 'yanan katran hendeği düşmana hasar vermeli');
  assert.ok(foe.burn > 0, 'yanan hendek yanık bırakmalı');

  // Zaman ilerleyince alev bitişik m2 hendeğine sıçrar
  w.fortifyTick(1.0);
  assert.ok(m2.tarLit > 0, 'alev bitişik katranlı hendeğe sıçramalı');

  // Yağmur katran yanışını 2x hızla söndürür
  const litBefore = m1.tarLit;
  w.weather = 'rain';
  w.fortifyTick(2.0);
  assert.ok(Math.abs((litBefore - m1.tarLit) - 4.0) < 0.01);
});

test('Kule özel mühimmatı: Delici Kemik Siperi yarar, Ayaz Kül Kabukluyu çatlatır, Alevli yanık verir ve stok bitince standart atar', () => {
  const w = flatWorld(58);
  const t = addBuilt(w, 'archer', 26, 26, { w: 2, h: 2 });
  assert.equal(w.canAmmoTower(t), true);
  assert.equal(w.ammoOf(t), 'std');

  // Delici demir + Kemik Siperli düşman
  w.adapt.active = 'shield';
  w.setTowerAmmo(t, 'pierce');
  const heavy = { id: w.nextId++, type: 'heavy', x: 28, y: 26, hp: 200, maxHp: 200, t: 0 };
  const iron0 = w.res.iron;
  w.ammoPrepare(t);
  assert.equal(t._ammoUsed, 'pierce');
  assert.ok(w.res.iron < iron0);
  w.strike(t, heavy, 20);
  assert.equal(heavy.flanked, true, 'Delici mühimmat Kemik Siperi yarmalı');
  assert.ok(heavy.hp < 200 - 28, 'Delici mühimmat ağır düşmana yüksek hasar vurmalı');

  // Ayaz + Kül Kabuklu düşman
  w.adapt.active = 'ash';
  w.setTowerAmmo(t, 'frost');
  const crawler = { id: w.nextId++, type: 'crawler', x: 28, y: 26, hp: 100, maxHp: 100, t: 0 };
  w.ammoPrepare(t);
  w.strike(t, crawler, 10);
  assert.equal(crawler.cracked, true, 'Ayaz mühimmat Kül Kabukluyu çatlatmalı');
  assert.ok(crawler.slow >= FORTIFY.frostSlow, 'Ayaz mühimmat düşmanı yavaşlatmalı');

  // Alevli + kuru katranlı hendek tutuşturma
  const m = addBuilt(w, 'moat', 29, 26);
  m.wetMoat = false; m.icedMoat = false; m.tarred = true;
  w.setTowerAmmo(t, 'flame');
  const f2 = { id: w.nextId++, type: 'crawler', x: 29.5, y: 26.5, hp: 100, maxHp: 100, t: 0 };
  w.ammoPrepare(t);
  w.strike(t, f2, 10);
  assert.ok(f2.burn > 0, 'Alevli atış yanık uygulamalı');
  assert.ok(m.tarLit > 0, 'Alevli atış hedefteki katranlı hendeği tutuşturmalı');

  // Stok tükenince takılmadan standart atışa düşer
  w.res.iron = 0;
  w.setTowerAmmo(t, 'pierce');
  const used = w.ammoPrepare(t);
  assert.equal(used, 'std');
  assert.equal(t.ammoDry, true);
  assert.ok(w.fortifyLines(t).some((l) => l.includes('tükendi')));
});

test('Kule mühimmatı ve katranlı hendek kayıt/yüklemeden sağ çıkar', () => {
  const w = flatWorld(59);
  const t = addBuilt(w, 'ballista', 20, 20, { w: 2, h: 2 });
  w.setTowerAmmo(t, 'pierce');
  const m = addBuilt(w, 'moat', 22, 20);
  m.wetMoat = false; m.icedMoat = false;
  w.coatMoat(m);

  const w2 = World.load(w.save());
  const t2 = w2.buildings.find((b) => b.id === t.id);
  const m2 = w2.buildings.find((b) => b.id === m.id);
  assert.equal(w2.ammoOf(t2), 'pierce');
  assert.equal(m2.tarred, true);
  assert.ok(Object.keys(AMMO_KINDS).length === 4);
});
