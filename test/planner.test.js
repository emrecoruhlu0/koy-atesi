import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';

test('Köy Nabzı yangın, ağır hasar, elektriksiz makine ve yakıt darboğazlarını öncelikli bildirir', () => {
  const w = new World(59);
  // Başlangıçta sorunsuz olmalı
  const clean = w.villagePulse();
  assert.equal(clean.length, 0);
  assert.ok(w.pulseSummaryLine().includes('sorunsuz'));

  // Yangın + ağır hasar + elektriksiz fabrika ekle
  const fac = { id: w.nextId++, type: 'factory', x: 24, y: 24, w: 2, h: 2, hp: 50, maxHp: 240, built: true, lv: 1, pw: 0, fire: 4 };
  w.buildings.push(fac); w.byId.set(fac.id, fac);

  const alerts = w.villagePulse();
  assert.ok(alerts.length >= 3);
  assert.equal(alerts[0].id, 'fire', 'yangın en yüksek öncelikte olmalı');
  assert.equal(alerts[0].x, 24);
  assert.ok(alerts.some((a) => a.id === 'breach'));
  assert.ok(alerts.some((a) => a.id === 'power'));
});
