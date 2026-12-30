import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { WONDER2 } from '../public/src/sim/wonder2.js';

test('Büyük Eser Ahengi 2+ eserde bonus açar ve 5 aktif mucize çalışır, kayıt uyumludur', () => {
  const w = new World(63);
  const s1 = { id: w.nextId++, type: 'sunspire', x: 22, y: 22, w: 3, h: 3, hp: 400, maxHp: 400, built: true, lv: 1, stage: 1 };
  const s2 = { id: w.nextId++, type: 'forum', x: 28, y: 22, w: 3, h: 3, hp: 400, maxHp: 400, built: true, lv: 1, stage: 1 };
  const s3 = { id: w.nextId++, type: 'citadel', x: 22, y: 28, w: 3, h: 3, hp: 400, maxHp: 400, built: true, lv: 1, stage: 1 };
  const s4 = { id: w.nextId++, type: 'lifetree', x: 28, y: 28, w: 3, h: 3, hp: 400, maxHp: 400, built: true, lv: 1, stage: 1 };
  const s5 = { id: w.nextId++, type: 'greatwheel', x: 34, y: 22, w: 3, h: 3, hp: 400, maxHp: 400, built: true, lv: 1, stage: 1 };
  w.buildings.push(s1, s2, s3, s4, s5);
  for (const s of [s1, s2, s3, s4, s5]) w.byId.set(s.id, s);
  w.wonderMap = null;

  assert.equal(w.completedWonders(), 5);
  assert.ok(w.wonderResonanceLoreFx() > 1.19, '5 eser +%20 araştırma ahengi vermeli');

  // 1) Sunspire -> core damage
  const core = w.cores.find((c) => c.hp > 0);
  const chp0 = core ? core.hp : 0;
  assert.equal(w.invokeWonder(s1).ok, true);
  if (core) assert.ok(core.hp < chp0);
  assert.equal(w.canInvokeWonder(s1).ok, false, '5 gün bekleme süresi');

  // 2) Forum -> gold + bond
  const g0 = w.res.gold;
  assert.equal(w.invokeWonder(s2).ok, true);
  assert.equal(w.res.gold, g0 + 40);

  // 3) Citadel -> guard DPS boost
  assert.equal(w.invokeWonder(s3).ok, true);
  assert.equal(w.wonderMiracleGuardFx(), WONDER2.citadelGuardFx);

  // 4) Lifetree -> cures sick + herbs
  w.villagers[0].sick = 4;
  const h0 = w.res.herb;
  assert.equal(w.invokeWonder(s4).ok, true);
  assert.ok(!w.villagers[0].sick);
  assert.equal(w.res.herb, h0 + 15);

  // 5) Greatwheel -> work speed surge
  assert.equal(w.invokeWonder(s5).ok, true);
  assert.ok(w.wonderResonanceWorkFx() > 1.4);

  // Kayıt / yükleme döngüsü
  const w2 = World.load(w.save());
  assert.equal(w2.wonder2.invocations, 5);
  assert.equal(w2.wonderMiracleGuardFx(), WONDER2.citadelGuardFx);
});
