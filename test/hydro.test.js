import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { HYDRO } from '../public/src/sim/hydro.js';

test('Hidroelektrik türbin barajı temiz güç kaynağına çevirir ve vadi sulaması tarlaları besler', () => {
  const w = new World(11, 'normal', 'valley');
  const dam = w.addBuilding('dam', 12, 14, true);
  dam.level = 60;
  // Türbin takılmadan önce baraj enerji düğümü değildir
  assert.equal(w.isNode(dam), false);
  assert.equal(w.outputOf(dam), 0);

  // Yetersiz kaynakla reddedilir
  w.res.iron = 0; w.res.plank = 0; w.res.gold = 0;
  assert.equal(w.canFitHydro(dam).ok, false);

  // Türbin kurulumu
  w.res.iron = 40; w.res.plank = 40; w.res.gold = 60;
  assert.equal(w.fitHydroTurbine(dam).ok, true);
  assert.equal(dam.hydro, true);
  assert.equal(w.isNode(dam), true);
  assert.ok(w.outputOf(dam) > 10, 'türbinli baraj elektrik üretmeli');

  // Aynı baraja ikinci kez türbin takılamaz
  assert.equal(w.fitHydroTurbine(dam).ok, false);

  // Yakındaki tarla için kontrollü vadi sulaması
  const farm = w.addBuilding('farm', 16, 14, true);
  farm.fert = 70;
  const irr = w.irrigateValley(dam);
  assert.equal(irr.ok, true);
  assert.ok(irr.count >= 1);
  assert.ok(farm.wet > w.now, 'tarla sulanmalı');
  assert.equal(farm.fert, 70 + HYDRO.irrigateFert);
  assert.equal(dam.level, 60 - HYDRO.irrigateUse);

  // Bekleme süresi çalışır
  dam.level = 80;
  assert.equal(w.canIrrigateValley(dam).ok, false);

  // Kayıt-yükleme uyumu
  const loaded = World.load(w.save());
  assert.equal(loaded.hydro.turbines, 1);
  assert.equal(loaded.hydro.irrigations, 1);
  const loadedDam = loaded.buildings.find((b) => b.type === 'dam');
  assert.equal(loadedDam.hydro, true);
  assert.ok(loaded.outputOf(loadedDam) > 10);
});
