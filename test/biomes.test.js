import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';

test('Mercan Atolü: 4 günlük gelgit döngüsü ve çekilmede İnci Dalgıçlığı çalışır', () => {
  const w = new World(151, 'normal', 'atoll');
  w.res.food = 100;
  const dock = { id: w.nextId++, type: 'dock', x: 24, y: 24, w: 2, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 };
  w.buildings.push(dock);
  w.reindex();

  w.day = 1; // low tide
  assert.equal(w.tideState(), 'low');
  const gem0 = w.res.gem, salt0 = w.res.salt;
  const r = w.diveReef();
  assert.equal(r.ok, true);
  assert.equal(r.pearl, 2);
  assert.equal(w.res.gem, gem0 + 2);
  assert.equal(w.res.salt, salt0 + 12);

  w.day = 3; // high tide
  assert.equal(w.tideState(), 'high');
  assert.equal(w.biomeWorkFx('fisher'), 1.25);
  assert.equal(w.canDiveReef().ok, false, 'kabarma sırasında dalgıçlık kapalı olmalı');
});

test('Kızıl Kanyon: sur dayanıklılığı ve Kızıl Kum Fırtınası taş/menzil takası çalışır', () => {
  const w = new World(152, 'normal', 'canyon');
  const wall = { id: w.nextId++, type: 'wall', x: 20, y: 20, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 };
  const tower = { id: w.nextId++, type: 'archer', x: 22, y: 22, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1 };
  w.hill[22 * w.size + 22] = 0;
  w.buildings.push(wall, tower);
  w.reindex();
  assert.equal(w.biomeArmorFx(wall), 0.9);

  w.biome.dustDay = w.day;
  assert.equal(w.isDustStorm(), true);
  assert.equal(w.biomeWorkFx('stone'), 1.25);
  assert.equal(w.biomeRangeFx(tower), 0.88);
});

test('Dağlık, Adalar, Kıyı ve Vadi biyom ruhları doğru çalışır ve kayıt korunur', () => {
  const hi = new World(153, 'normal', 'highland');
  assert.equal(hi.biomeRiskFx(), 0.78);

  const isl = new World(154, 'normal', 'islands');
  isl.buildings.push(
    { id: isl.nextId++, type: 'dock', x: 18, y: 18, w: 2, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 },
    { id: isl.nextId++, type: 'lighthouse', x: 24, y: 18, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1 },
  );
  isl.reindex();
  const g0 = isl.res.gold;
  isl.biomeDawn();
  assert.equal(isl.res.gold, g0 + 16);

  const cst = new World(155, 'normal', 'coast');
  assert.equal(cst.biomeTradeBonus(), 1.15);

  const val = new World(156, 'normal', 'valley');
  const farm = { id: val.nextId++, type: 'farm', x: 22, y: 22, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1, fert: 80 };
  val.buildings.push(farm);
  val.biomeDawn();
  assert.equal(farm.fert, 83);

  const loaded = World.load(val.save());
  assert.equal(loaded.biomeId(), 'valley');
});
