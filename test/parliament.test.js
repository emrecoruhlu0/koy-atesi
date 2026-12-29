import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { PARLIAMENT } from '../public/src/sim/parliament.js';
import { N, GRASS, FOREST, LAYERS } from '../public/src/sim/data.js';

test('hava kalitesi katmanı (LAYERS.air): saf, [-1, 1] aralığında, dumanlı kazan düşürür, park ve orman artırır', () => {
  assert.ok(LAYERS.air, 'LAYERS.air tanımlı olmalı');
  const w = new World(71, 'normal', 'valley');
  const cx = w.center.x + 6, cy = w.center.y;
  for (let dy = -3; dy <= 5; dy++) for (let dx = -3; dx <= 5; dx++) { w.terrain[(cy + dy) * N + cx + dx] = GRASS; w.hill[(cy + dy) * N + cx + dx] = 0; }
  const home = w.addBuilding('house', cx, cy, true);
  w.addBuilding('boiler', cx + 2, cy, true);
  const layer = w.layer('air');
  assert.equal(layer.length, N * N);
  for (let i = 0; i < layer.length; i++) assert.ok(layer[i] >= -1 && layer[i] <= 1, 'Katman [-1, 1] sınırında olmalı');
  assert.ok(w.smogAt(home) < 0, 'Kömür kazanı yakınındaki evin havası kirli olmalı');

  w.addBuilding('park', cx - 2, cy, true);
  w.addBuilding('park', cx, cy + 2, true);
  assert.ok(w.smogAt(home) > -0.5, 'Parklar havayı temizlemeli');
});

test('3 kademeli akıllı şebeke: güç yetmediğinde Savunma (coil) Sanayi (autosaw) önünde beslenir', () => {
  const w = new World(72, 'normal', 'valley');
  const cx = w.center.x + 5, cy = w.center.y;
  for (let dy = -2; dy <= 6; dy++) for (let dx = -2; dx <= 8; dx++) { w.terrain[(cy + dy) * N + cx + dx] = GRASS; w.hill[(cy + dy) * N + cx + dx] = 0; }
  w.terrain[(cy - 2) * N + cx + 4] = FOREST; w.amount[(cy - 2) * N + cx + 4] = 30;
  const mill = w.addBuilding('windmill', cx, cy, true);
  const pole = w.addBuilding('pole', cx + 2, cy, true);
  const coil = w.addBuilding('coil', cx + 4, cy, true);
  const saw = w.addBuilding('autosaw', cx + 4, cy + 2, true);
  w.enemies.push({ id: 999, type: 'crawler', x: coil.x + 1, y: coil.y + 1, hp: 30, maxHp: 30 });
  w.netCache = null;
  const g = w.gridOf(coil);
  assert.ok(g && g.nodes.includes(mill) && g.nodes.includes(pole) && g.nodes.includes(saw));
  assert.equal(w.gridTierOf(coil), 1);
  assert.equal(w.gridTierOf(saw), 3);
  // Rüzgâr üretimi kısıtlıyken coil öncelikli doymalı
  w.settleGrid(g, 0);
  assert.ok(coil.pw >= saw.pw, 'Savunma kademesi (coil) sanayi kademesinden (autosaw) az güç almamalı');
});

test('Şehir Parlamentosu ve büyü-sanayi rezonansı: temsilciler yasa hakkı/indirimi verir, şebeke icadı güçlendirir', () => {
  const w = new World(73, 'normal', 'valley');
  const cx = w.center.x + 5, cy = w.center.y;
  for (let dy = -2; dy <= 6; dy++) for (let dx = -2; dx <= 6; dx++) { w.terrain[(cy + dy) * N + cx + dx] = GRASS; w.hill[(cy + dy) * N + cx + dx] = 0; }
  const th = w.addBuilding('townhall', cx, cy, true);
  const baseSlots = w.lawSlots;
  w.guilds = [{ id: 'smiths', head: 1 }, { id: 'builders', head: 2 }];
  w.dynasties = [{ clan: 'Kaya', kind: 'stone' }];
  assert.equal(w.parliamentSeats(), 3);
  assert.equal(w.lawSlots, baseSlots + 1, '3 temsilciyle parlamento +1 karar hakkı vermeli');
  assert.ok(w.parliamentLines(th).some((s) => s.includes('Şehir Parlamentosu')));

  // İcat şebeke rezonansı
  w.addBuilding('windmill', cx + 3, cy, true);
  const dev = w.addBuilding('device', cx + 3, cy + 3, true, 'throw.spring.ring');
  assert.equal(w.deviceGridBoost(dev), PARLIAMENT.resonanceBoost);
});
