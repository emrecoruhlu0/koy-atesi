import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { SUBTERR } from '../public/src/sim/subterranean.js';

const flat = (seed = 37) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.lodes = [{ type: 'ore', x: 20, y: 20, left: 300, name: 'Cevher' }, { type: 'coal', x: 32, y: 20, left: 300, name: 'Kömür' }];
  w.reindex();
  return w;
};

test('İki maden yeraltı galeri hattıyla bağlanır, hız ve güvenli sabah yükü sağlar', () => {
  const w = flat();
  const m1 = w.addBuilding('mine', 20, 21, true);
  const m2 = w.addBuilding('mine', 32, 21, true);
  const r = w.linkMines(m1);
  assert.equal(r.ok, true);
  assert.equal(m1.subLink, m2.id);
  assert.equal(m2.subLink, m1.id);
  assert.equal(w.subLinkPace(m1), SUBTERR.linkPace);

  w.res.ore = 50;
  const oreBefore = w.res.ore;
  w.subterrDawn();
  assert.equal(w.res.ore, oreBefore + SUBTERR.linkBonus, 'bağlı maden çifti her sabah güvenli yük verir');
});

test('Galeri gaz tuzağı yeraltı kazıcı baskınını anında yok eder ve mana verir', () => {
  const w = flat();
  const m = w.addBuilding('mine', 20, 21, true);
  assert.equal(w.fitGalleryTrap(m).ok, true);
  assert.equal(m.subTrap, SUBTERR.trapCharges);
  w.res.mana = 50;
  const manaBefore = w.res.mana;
  assert.equal(w.triggerGalleryTrap(m), true);
  assert.equal(m.subTrap, SUBTERR.trapCharges - 1);
  assert.equal(w.res.mana, manaBefore + SUBTERR.trapMana);
});

test('Karşı-lağım Karanlık Hisarın kalkanını aşağıdan kırar ve kayıtta korunur', () => {
  const w = flat();
  const m = w.addBuilding('mine', 20, 21, true);
  w.citadelBoss = { id: 77, x: 42, y: 42, hp: 1400, maxHp: 1400, shields: 3 };
  const launch = w.launchCounterSap(m);
  assert.equal(launch.ok, true);
  assert.equal(w.counterSap.targetKind, 'citadel');
  assert.equal(w.canDetonateSap().ok, false, '2 gün dolmadan patlatılamaz');
  assert.equal(w.subLinkPace(m), 0.5, 'lağım kazan ocak yarı hızda çalışır');

  const loaded = World.load(w.save());
  assert.equal(loaded.counterSap.targetKind, 'citadel');

  w.day += SUBTERR.sapDays;
  const boom = w.detonateCounterSap();
  assert.equal(boom.ok, true);
  assert.equal(w.citadelBoss.shields, 2, 'karşı-lağım 1 Hisar kalkanını parçalar');
  assert.ok(w.citadelBoss.hp < 1400, 'karşı-lağım Hisara ağır hasar verir');
  assert.equal(w.counterSap, null);
});
