import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { SOIL } from '../public/src/sim/soil.js';

const at = (x, y) => y * N + x;
const flat = (seed = 23) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.reindex();
  return w;
};

test('Yoğun tahıl toprağı yorar; otomatik nöbet eşik altında baklagile döner ve ağıl yemini azaltır', () => {
  const w = flat();
  const f = w.addBuilding('farm', 25, 25, true);
  assert.equal(w.soilFert(f), 100);
  assert.equal(w.soilPaceFx(f), 1);

  w.setSoilMode(f, 'grain');
  for (let i = 0; i < 8; i++) w.soilDawn();
  assert.ok(w.soilFert(f) < 60, `toprak yorulmalı (${w.soilFert(f)})`);
  assert.ok(w.soilPaceFx(f) < 0.85, 'yorgun tarla yavaşlar');

  // Otomatik kipe alınca baklagile geçer ve yakındaki ağılın yem giderini %25 azaltır
  w.setSoilMode(f, 'auto');
  w.soilDawn();
  assert.equal(w.soilPhase(f), 'clover', 'otomatik nöbet yorgun toprakta baklagile geçer');

  const pen = w.addBuilding('pen', 30, 25, true);
  w.bringHerd(pen, 'sheep', 6);
  const withClover = w.fodderOf(pen);
  w.setSoilMode(f, 'grain');
  const withoutClover = w.fodderOf(pen);
  assert.ok(withClover < withoutClover * 0.8, 'baklagil yakın ağılın yemini %25 azaltır');
});

test('Nadas koyun ağılı yanında hızla onarır; şehir kompostu ve arındırılmış kara kül toprağı coşturur', () => {
  const w = flat();
  const f = w.addBuilding('farm', 25, 25, true);
  f.fert = 50;
  w.setSoilMode(f, 'fallow');
  assert.equal(w.soilResting(f), true);
  const pen = w.addBuilding('pen', 29, 25, true);
  w.bringHerd(pen, 'sheep', 4);
  w.soilDawn();
  assert.equal(w.soilFert(f), 50 + SOIL.fallowGain + SOIL.grazeBonus, 'koyun ağılı nadas onarımını hızlandırır');

  // Şehir kompostu
  f.fert = 70;
  w.setSoilMode(f, 'grain');
  w.addCompost(20);
  assert.equal(w.compost, 10);
  w.soilDawn();
  assert.ok(w.soilFert(f) > 70, 'kompost yorgun tarlayı besler');

  // Arındırılmış karanlık külü + sel alüvyonu 120 bereket verir
  f.fert = 100;
  w.corrupt[at(25, 25)] = 1;
  w.cleanseAt(at(25, 25), true);
  w.soilDawn();
  assert.ok(w.soilFert(f) > 105, 'arındırılmış karanlık külü bereket verir');

  const loaded = World.load(w.save());
  assert.equal(loaded.byId.get(f.id).fert, f.fert);
  assert.equal(loaded.compost, w.compost);
});
