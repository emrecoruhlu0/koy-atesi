import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { MEMORIAL } from '../public/src/sim/memorial.js';

test('Anma Günü yası siler, Ata İlhamı verir, köylü unvanı üretir ve kayıt uyumludur', () => {
  const w = new World(52);
  w.res.mana = 40;
  const mon = { id: w.nextId++, type: 'monument', x: 26, y: 26, w: 1, h: 1, hp: 300, maxHp: 300, built: true, lv: 1 };
  w.buildings.push(mon);
  w.byId.set(mon.id, mon);
  w.graves.push({ id: 99, name: 'Demir Ali', day: 2, x: 20, y: 20 });

  const v = w.adults[0];
  v.grief = w.day + 3;
  v.nights = 8;
  v.guard = 1;
  const ep = w.villagerEpitaph(v);
  assert.ok(ep && ep.title === 'Kıdemli Nöbetçi');

  assert.equal(w.canHoldMemorial().ok, true);
  const r = w.holdMemorial();
  assert.equal(r.ok, true);
  assert.equal(r.calmed, 1);
  assert.equal(v.grief, 0, 'anma töreni yası silmeli');
  assert.equal(w.ancestralVigilOn(), true);
  assert.equal(w.memorialWorkFx(), MEMORIAL.workFx);
  assert.equal(w.memorialGuardFx(), MEMORIAL.guardFx);
  assert.equal(w.canHoldMemorial().ok, false, 'aynı mevsimde ikinci kez yapılmaz');

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.ancestralVigilOn(), true);
  assert.equal(w2.memorial.held, 1);
});
