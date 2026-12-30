import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { WARTIME } from '../public/src/sim/wartime.js';

test('Gece tehdit ölçeri dalga/savunma oranını hesaplar ve topyekûn seferberlik sur-bekçi güçlendirir', () => {
  const w = new World(47, 'normal', 'valley');
  const t0 = w.nightThreatIndex();
  assert.ok(['Güvenli', 'Dengeli', 'Tehlikeli', 'Kritik'].includes(t0.label));
  assert.ok(t0.defense >= 3);

  // Kule ekleyince savunma gücü artmalı
  w.addBuilding('archer', 26, 26, true);
  const t1 = w.nightThreatIndex();
  assert.ok(t1.defense > t0.defense, 'okçu kulesi savunma puanını artırmalı');

  // Küçük normal gecede seferberlik açılamaz
  w.res.food = 100; w.res.mana = 100;
  w.forecast = { list: ['crawler', 'crawler'], from: [w.cores[0].id] };
  assert.equal(w.canDeclareMobilization().ok, false);

  // Kalabalık dalgada (10+ düşman) seferberlik açılır
  w.forecast = { list: Array(12).fill('crawler'), from: [w.cores[0].id] };
  const wall = w.addBuilding('wall', 24, 24, true);
  wall.hp = wall.maxHp - 80;
  const g = w.villagers[0];
  g.guard = 1;
  g.hp = 20;
  const dpsBefore = w.guardDps;

  const res = w.declareMobilization();
  assert.equal(res.ok, true);
  assert.equal(res.healed, 1);
  assert.equal(res.patched, 1);
  assert.ok(g.hp > 20, 'bekçi iyileşmeli');
  assert.equal(wall.hp, wall.maxHp - 80 + WARTIME.wallPatch);
  assert.equal(w.wartimeRateFx(), WARTIME.towerRateFx);
  assert.ok(w.guardDps > dpsBefore * 1.1, 'bekçi hasarı +%12 artmalı');

  // Bekleme süresi çalışır
  assert.equal(w.canDeclareMobilization().ok, false);

  // Kayıt-yükleme uyumu
  const loaded = World.load(w.save());
  assert.equal(loaded.wartime.count, 1);
  assert.equal(loaded.wartimeActive(), true);
});
