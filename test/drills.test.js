import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GUARD_STANCES, DRILLS } from '../public/src/sim/drills.js';

test('Kışla askerî düzenleri ve gündüz savaş talimi bekçileri güçlendirir, kayıt korunur', () => {
  const w = new World(46);
  const bar = { id: w.nextId++, type: 'barracks', x: 26, y: 26, w: 2, h: 2, hp: 260, maxHp: 260, built: true, lv: 1, want: 3 };
  w.buildings.push(bar);
  w.byId.set(bar.id, bar);
  const g = w.adults[0];
  g.guard = bar.id;

  // Varsayılan: dengeli
  assert.equal(w.guardStanceOf(bar), 'balanced');
  assert.equal(w.stanceDpsFx(g), 1);
  assert.equal(w.stanceArmorFx(g), 1);

  // Kalkan Duvarı: -%25 alınan hasar
  assert.equal(w.setGuardStance(bar, 'shield').ok, true);
  assert.equal(w.stanceArmorFx(g), GUARD_STANCES.shield.armor);
  assert.equal(w.stanceLeashBonus(g), GUARD_STANCES.shield.leash);

  // Hücum Kolu: +%22 DPS ve kalkan kırma
  assert.equal(w.setGuardStance(bar, 'charge').ok, true);
  assert.equal(w.stanceDpsFx(g), GUARD_STANCES.charge.dps);
  assert.equal(w.stanceBreaksShield(g), true);

  // Avcı Devriyesi: +2.5 takip menzili
  assert.equal(w.setAllGuardStance('hunter').ok, true);
  assert.equal(w.stanceLeashBonus(g), GUARD_STANCES.hunter.leash);

  // Gündüz Savaş Talimi
  w.res.food = 40;
  const xpBefore = g.skill?.guard ?? 0;
  assert.equal(w.canDrillGuards(bar).ok, true);
  assert.equal(w.drillGuards(bar).ok, true);
  assert.ok((g.skill?.guard ?? 0) >= xpBefore + DRILLS.xpGain);
  assert.ok(w.stanceDpsFx(g) > GUARD_STANCES.hunter.dps, 'talim gününde ek +%10 saldırı gücü olmalı');
  assert.equal(w.canDrillGuards(bar).ok, false, 'aynı gün iki kez talim yapılmaz');

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.drills.totalDrills, 1);
  assert.equal(w2.guardStanceOf(w2.byId.get(bar.id)), 'hunter');
});
