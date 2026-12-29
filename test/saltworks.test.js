import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SALTWORKS } from '../public/src/sim/saltworks.js';

test('Tuzla: yaz/kış/deniz verimiyle tuz buharlaştırır, bozulmayı %25 azaltır ve erzak kürler', () => {
  const w = new World(81, 'normal', 'coast');
  w.age = 1;
  w.res.salt = 0; w.res.fish = 20; w.res.smoked = 0;
  const sw = { id: w.nextId++, type: 'saltworks', x: 24, y: 24, w: 2, h: 2, built: true, hp: 150, maxHp: 150, lv: 1 };
  w.buildings.push(sw);
  w.reindex();

  assert.equal(w.saltworksSpoilFx(), SALTWORKS.spoilFx);
  w.day = 5; // summer
  const madeSummer = w.saltworksDawn();
  assert.equal(madeSummer, SALTWORKS.summerSalt + SALTWORKS.seaBonus, 'yaz + deniz kıyısı en yüksek tuzu vermeli');
  assert.equal(w.res.salt, madeSummer);

  const cur = w.cureProvisions();
  assert.equal(cur.ok, true);
  assert.equal(cur.out, 'smoked');
  assert.equal(w.res.smoked, SALTWORKS.cureOut);
  assert.equal(w.res.fish, 20 - SALTWORKS.cureRaw);

  w.res.salt = 25;
  const g0 = w.res.gold;
  assert.equal(w.sellSaltCrate().ok, true);
  assert.equal(w.res.gold, g0 + SALTWORKS.crateGold);
  assert.equal(w.res.salt, 5);
});
