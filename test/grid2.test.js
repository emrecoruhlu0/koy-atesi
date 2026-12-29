import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRID2 } from '../public/src/sim/grid2.js';

function geoWorld(seed = 181) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 2;
  const g = { id: w.nextId++, type: 'geothermal', x: 24, y: 24, w: 2, h: 2, built: true, hp: 280, maxHp: 280, lv: 1 };
  w.buildings.push(g);
  w.reindex();
  return { w, g };
}

test('Jeotermal Santral yakıtsız temiz enerji üretir, kaplıca yakınında 34 güce çıkar ve çevreyi ısıtır', () => {
  const { w, g } = geoWorld(182);
  w.sights = [];
  assert.equal(w.geothermalPower(g), GRID2.geoBase);
  assert.ok(w.outputOf(g) >= GRID2.geoBase);
  assert.ok(w.heatAt(26, 25) > 0.5, 'jeotermal santral çevresini ısıtmalı');

  // Kaplıca yakınına gelince güç artar
  w.sights.push({ type: 'spring', x: 26, y: 26, w: 2, h: 2, found: true });
  assert.equal(w.geoBoosted(g), true);
  assert.equal(w.geothermalPower(g), GRID2.geoHot);
});

test('Şebeke Aşırı Yükü çıkışı %35 artırır, sabaha açık bırakılırsa santral yıpranır ve kayıt korunur', () => {
  const { w, g } = geoWorld(183);
  const out0 = w.outputOf(g);
  const r = w.toggleOverdrive(g);
  assert.equal(r.ok, true);
  assert.ok(w.outputOf(g) > out0 * 1.3);

  const hp0 = g.hp;
  w.grid2Dawn();
  assert.ok(g.hp < hp0, 'aşırı yük sabah yıpranma vermeli');
  assert.equal(g.odDays, 1);

  const w2 = World.load(w.save());
  assert.equal(w2.byId.get(g.id).overdrive, true);
});
