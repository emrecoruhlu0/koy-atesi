import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { NOMADCAMP } from '../public/src/sim/nomadcamp.js';

test('Göçebe dostluğu yükselir, Gezgin Usta ve Dost Kervan çalışır, kayıt uyumludur', () => {
  const w = new World(55);
  w.res.gold = 120; w.res.food = 60;
  const tav = { id: w.nextId++, type: 'tavern', x: 25, y: 25, w: 2, h: 2, hp: 170, maxHp: 170, built: true, lv: 1 };
  w.buildings.push(tav); w.byId.set(tav.id, tav);

  // İlk günde güven 0 -> kilitli
  assert.equal(w.canInviteNomadMaster().ok, false);
  assert.equal(w.canCallNomadCaravan().ok, false);

  // Göçebeleri ağırlamak güven verir
  w.nomads = { kind: 'story', n: 3, x: 20, y: 20, state: 'wait', look: 1 };
  w.onNomads({}, 0);
  assert.ok(w.nomadCamp.trust >= 15, 'göçebe ağırlamak en az +15 güven vermeli');

  // Gezgin Usta daveti
  assert.equal(w.canInviteNomadMaster().ok, true);
  const mr = w.inviteNomadMaster();
  assert.equal(mr.ok, true);
  assert.equal(w.nomadCamp.mastersHosted, 1);

  // Güven >= 25 olunca Dost Kervan açılır
  w.shiftNomadTrust(10);
  assert.equal(w.canCallNomadCaravan().ok, true);
  const g0 = w.res.gold, wool0 = w.res.wool;
  const cr = w.callNomadCaravan();
  assert.equal(cr.ok, true);
  assert.equal(w.res.gold, g0 + NOMADCAMP.caravanGold);
  assert.equal(w.res.wool, wool0 + 10);

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.nomadCamp.mastersHosted, 1);
  assert.equal(w2.nomadCamp.caravansHosted, 1);
  assert.equal(w2.nomadCamp.trust, w.nomadCamp.trust);
});
