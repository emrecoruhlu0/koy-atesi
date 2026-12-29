import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { SIEGE } from '../public/src/sim/siege.js';
import { GRASS } from '../public/src/sim/data.js';

test('İşaret Kulesi ve Hücum Borusu: gece başında çalar, kuleleri/bekçileri güçlendirir, gölgeleri açar ve kayıtta kalır', () => {
  const w = new World(101, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0); w.age = 1;
  const cx = w.center.x, cy = w.center.y;
  const b = w.addBuilding('beacon', cx + 4, cy, true);

  // Menzil içindeki karanlık gölgeyi açar
  const shade = { id: 701, type: 'shade', x: b.x + 5, y: b.y, hp: 40, maxHp: 40, attacking: false };
  assert.equal(w.visible(shade), true, 'İşaret Kulesi menzilindeki gölge görünür olmalı');

  // Gece başında hücum borusu çalar
  w.forecast = { from: [w.cores[0].id], list: ['crawler', 'shade'] };
  w.startNight();
  assert.equal(w.hornRateFx(), SIEGE.towerRate);
  assert.equal(w.hornGuardFx(), SIEGE.guardDmg);

  // Kayıt-yükleme uyumluluğu
  const w2 = World.load(w.save());
  assert.equal(w2.hornUntil, w.hornUntil);
  assert.equal(w2.hornRateFx(), SIEGE.towerRate);

  // Süre bitince mana ile manuel tekrar çalınabilir
  w2.hornUntil = 0;
  w2.res.mana = 30;
  assert.equal(w2.soundHorn().ok, true);
  assert.equal(w2.res.mana, 30 - SIEGE.hornMana);
  assert.equal(w2.hornRateFx(), SIEGE.towerRate);
});
