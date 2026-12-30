import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { INVENT2 } from '../public/src/sim/invent2.js';

test('Mucit hibesi deneyi ilerletip parça uyumu açar, İcat Aşırı Yükleme +%35 güç verir ve kayıt korunur', () => {
  const w = new World(62);
  w.res.gold = 120; w.res.iron = 30; w.res.mana = 50;
  const ws = { id: w.nextId++, type: 'workshop', x: 25, y: 25, w: 2, h: 2, hp: 210, maxHp: 210, built: true, lv: 1 };
  w.buildings.push(ws); w.byId.set(ws.id, ws);
  w.inv.work = { kind: 'new', key: 'throw.spring.mast', need: 100, t: 10, paid: true };

  const known0 = Object.keys(w.inv.known).length;
  assert.equal(w.canFundInvention().ok, true);
  const fr = w.fundInvention();
  assert.equal(fr.ok, true);
  assert.equal(w.inv.work.t, 55, 'deney +%45 ilerlemeli');
  assert.equal(Object.keys(w.inv.known).length, known0 + INVENT2.grantReveals);
  assert.equal(w.canFundInvention().ok, false, 'bekleme süresinde tekrar hibe verilmez');

  // İcat aşırı yükleme
  const dev = { id: w.nextId++, type: 'device', mat: 'throw.spring.mast', x: 28, y: 25, w: 2, h: 2, hp: 230, maxHp: 230, built: true, lv: 1 };
  w.buildings.push(dev); w.byId.set(dev.id, dev);
  assert.equal(w.deviceOverclockFx(dev), 1);
  assert.equal(w.overclockDevice(dev).ok, true);
  assert.equal(w.deviceOverclockFx(dev), INVENT2.overclockFx);
  assert.equal(w.canOverclockDevice(dev).ok, false, 'aynı gün iki kez aşırı yüklenmez');

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.invent2.grantsGiven, 1);
  assert.equal(w2.invent2.overclocks, 1);
  assert.equal(w2.deviceOverclockFx(w2.byId.get(dev.id)), INVENT2.overclockFx);
});
