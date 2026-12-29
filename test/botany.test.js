import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BOTANY } from '../public/src/sim/botany.js';

function botWorld(seed = 191) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 2;
  const bt = { id: w.nextId++, type: 'botanical', x: 24, y: 24, w: 2, h: 2, built: true, hp: 210, maxHp: 210, lv: 1 };
  w.buildings.push(bt);
  w.reindex();
  return { w, bt };
}

test('Botanik Bahçesi: Altın Yonca toprak ve balı, Şifa Kökü otu ve bağışıklığı, Ayaz Buğdayı kış tarımını güçlendirir', () => {
  const { w } = botWorld(192);
  const farm = { id: w.nextId++, type: 'farm', x: 20, y: 20, w: 2, h: 2, built: true, hp: 100, maxHp: 100, lv: 1, fert: 70 };
  const api = { id: w.nextId++, type: 'apiary', x: 20, y: 24, w: 1, h: 1, built: true, hp: 80, maxHp: 80, lv: 1 };
  w.buildings.push(farm, api);
  w.reindex();

  const h0 = w.res.honey;
  w.botanyDawn();
  assert.equal(farm.fert, 70 + BOTANY.cloverFert);
  assert.equal(w.res.honey, h0 + BOTANY.cloverHoney);

  // Şifa Kökü
  w.setBotanyMode('panacea');
  const hb0 = w.res.herb;
  w.botanyDawn();
  assert.equal(w.res.herb, hb0 + BOTANY.panaceaHerb);
  assert.equal(w.botanyRiskFx(), BOTANY.panaceaRisk);

  // Ayaz Buğdayı (kış gününde: 13. gün kış)
  w.setBotanyMode('frostwheat');
  w.day = 13;
  assert.equal(w.season.id, 'winter');
  assert.equal(w.botanyFarmFx(), BOTANY.frostBonus);

  // Kayıt/yükleme korunur
  const w2 = World.load(w.save());
  assert.equal(w2.botanyMode(), 'frostwheat');
});
