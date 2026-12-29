import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SIEGECRAFT } from '../public/src/sim/siegecraft.js';

function siegeWorld(seed = 201) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 2;
  w.res.plank = 120; w.res.iron = 60;
  const sw = { id: w.nextId++, type: 'siegeworks', x: 24, y: 24, w: 2, h: 2, built: true, hp: 250, maxHp: 250, lv: 1 };
  w.buildings.push(sw);
  w.reindex();
  return { w, sw };
}

test('Kuşatma Atölyesi: Demirli Koçbaşı üretir, Hisar kalkanını kırar ve baskın gücünü artırır', () => {
  const { w } = siegeWorld(202);
  assert.equal(w.siegeRaidDpsFx(), 1);
  assert.equal(w.buildRam().ok, true);
  assert.equal(w.siegecraft.rams, 1);
  assert.equal(w.siegeRaidDpsFx(), SIEGECRAFT.ramDpsBonus);

  w.citadelBoss = { id: w.nextId++, x: 14, y: 14, hp: 600, maxHp: 600, shields: 2, maxShields: 2, day: 1 };
  const s = w.ramStrike();
  assert.equal(s.ok, true);
  assert.equal(s.target, 'citadel');
  assert.equal(w.citadelBoss.shields, 1);
  assert.equal(w.siegecraft.rams, 0);
});

test('Saha Kalkanı 2 gün boyunca bekçilerin aldığı hasarı %35 azaltır ve kayıt korunur', () => {
  const { w } = siegeWorld(203);
  const g = w.adults[0];
  g.guard = 1;
  assert.equal(w.siegeArmorFx(g), 1);
  assert.equal(w.deployMantlet().ok, true);
  assert.equal(w.siegeArmorFx(g), SIEGECRAFT.mantletArmor);

  const w2 = World.load(w.save());
  assert.equal(w2.siegecraft.mantletUntil, w.day + SIEGECRAFT.mantletDays);
});
