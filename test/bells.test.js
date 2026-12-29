import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BELLS } from '../public/src/sim/bells.js';
import { FX } from '../public/src/audio.js';

function bellWorld(seed = 171) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 1;
  const bt = { id: w.nextId++, type: 'belltower', x: 24, y: 24, w: 1, h: 1, built: true, hp: 210, maxHp: 210, lv: 1 };
  w.buildings.push(bt);
  w.reindex();
  return { w, bt };
}

test('Çan Kulesi: Şafak Çanı gündüz hızı, Tehlike Çanı gece bekçi gücü ve Akşam İlahisi moral+huzur verir', () => {
  const { w } = bellWorld(172);
  assert.equal(w.bellMode(), 'dawn');
  assert.equal(w.bellWorkFx(), BELLS.dawnWork);

  // Tehlike çanı + gece bina kırılması otomatik alarmı çalar
  w.setBellMode('alarm');
  w.phase = 'night';
  const wall = { id: w.nextId++, type: 'wall', x: 20, y: 20, w: 1, h: 1, built: true, hp: 10, maxHp: 100, lv: 1 };
  w.buildings.push(wall);
  w.reindex();
  assert.equal(w.bellGuardFx(), 1);
  w.hurtBuilding(wall, 50);
  assert.equal(w.bellGuardFx(), BELLS.alarmGuard, 'gece bina yıkılınca tehlike çanı bekçileri güçlendirmeli');

  // Akşam ilahisi sabah moral verir ve simya huzursuzluğunu düşürür
  w.setBellMode('vesper');
  w.alchemy.dread = 3;
  const m0 = w.morale;
  w.bellDawn();
  assert.equal(w.morale, m0 + BELLS.vesperMood);
  assert.equal(w.alchemy.dread, 2);
});

test('Çanı elle çal günde bir kez çalışır, kayıt/yükleme korunur ve yeni Web Audio efektleri tanımlıdır', () => {
  const { w } = bellWorld(173);
  const r = w.tollBell();
  assert.equal(r.ok, true);
  assert.equal(w.canTollBell().ok, false);

  const w2 = World.load(w.save());
  assert.equal(w2.bells.lastToll, w.day);
  for (const fx of ['bell', 'coin', 'flare', 'sizzle']) assert.equal(typeof FX[fx], 'function', `FX.${fx} tanımlı olmalı`);
});
