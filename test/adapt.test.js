import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { ADAPT, MUTATIONS } from '../public/src/sim/adapt.js';

const at = (x, y) => y * N + x;
const flat = (seed = 11) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.reindex();
  return w;
};

test('Karanlık en çok kullanılan kule türüne göre evrilir ve Kül Kabuklu buzla çatlar', () => {
  const w = flat();
  w.day = ADAPT.from;
  w.adapt.kills.fire = 10;
  w.adaptDawn();
  assert.equal(w.adapt.active, 'ash');
  assert.ok(w.log.some((q) => q.text.includes(MUTATIONS.ash.name)));

  const cauld = w.addBuilding('cauldron', 35, 35, true);
  const frost = w.addBuilding('frost', 37, 35, true);
  const e = { id: w.nextId++, type: 'brute', x: 36, y: 35, hp: 500, maxHp: 500 };
  assert.equal(w.adaptHitScale(cauld, e), ADAPT.ashResist, 'Kül Kabuklu ateşe direnir');
  const crack = w.adaptHitScale(frost, e);
  assert.equal(crack, ADAPT.ashCrackBonus, 'Buz Kulesi kül kabuğunu çatlatır');
  assert.equal(e.cracked, true);
  assert.equal(w.adaptHitScale(cauld, e), 1, 'Çatlayan kabuk artık ateşe direnemez');
});

test('Kemik Siperli tek açıdan oka direnir, çapraz ateş siperi yarar', () => {
  const w = flat();
  w.adapt.active = 'shield';
  const a1 = w.addBuilding('archer', 30, 35, true);
  const a2 = w.addBuilding('archer', 35, 30, true);
  const e = { id: w.nextId++, type: 'crawler', x: 35, y: 35, hp: 200, maxHp: 200 };
  assert.equal(w.adaptHitScale(a1, e), ADAPT.shieldResist, 'tek açıdan oka direnç');
  assert.ok(w.adaptHitScale(a2, e) > 1, 'ikinci açıdan çapraz ateş siperi yarar');
  assert.equal(e.flanked, true);
});

test('Sis Dokuyan ölünce rüzgârla sürüklenen sis bırakır, kule menzilini kısar, Hücum Borusu dağıtır', () => {
  const w = flat();
  w.adapt.active = 'mist';
  const tower = w.addBuilding('archer', 35, 35, true);
  const baseReach = w.reachOf(tower);
  const foe = { id: w.nextId++, type: 'brute', x: 35.5, y: 35.5, hp: 0, maxHp: 100, lastHit: 'heavy' };
  w.adaptOnKill(foe);
  assert.equal(w.smokes.length, 1);
  assert.equal(w.adapt.samples, 1, 'elit düşman Karanlık Örneği bırakır');
  assert.ok(w.reachOf(tower) < baseReach, 'sis içindeki kulenin menzili kısalır');

  const sx = w.smokes[0].x, sy = w.smokes[0].y;
  w.adaptTick(1);
  assert.ok(Math.hypot(w.smokes[0].x - sx, w.smokes[0].y - sy) > 0.1, 'sis bulutu rüzgârla sürüklenir');

  w.hornUntil = w.now + 10;
  assert.equal(w.reachOf(tower), baseReach, 'Hücum Borusu sis cezasını kaldırır');
});

test('Otopsi doktrini Bilge Evinde açılır, mutasyonu etkisizleştirir ve kayıtta korunur', () => {
  const w = flat();
  w.addBuilding('library', 35, 35, true);
  w.adapt.active = 'blightblood';
  w.adapt.samples = 2;
  assert.equal(w.canStudySample().ok, false, 'yetersiz örnek');

  w.adapt.samples = 3;
  const goldBefore = w.res.gold;
  const res = w.studySample();
  assert.equal(res.ok, true);
  assert.equal(w.res.gold, goldBefore - ADAPT.studyGold);
  assert.equal(w.hasDoctrine('blightblood'), true);

  // Doktrin açıkken Kök Sürüngen ölünce toprağı bozmaz, +1 mana verir
  w.res.mana = 10;
  const idx = at(45, 45);
  w.lit[idx] = 0; w.corrupt[idx] = 0;
  w.adaptOnKill({ id: 999, type: 'crawler', x: 45.5, y: 45.5, hp: 0 });
  assert.equal(w.corrupt[idx], 0);
  assert.equal(w.res.mana, 11);

  const loaded = World.load(w.save());
  assert.equal(loaded.adapt.active, 'blightblood');
  assert.equal(loaded.hasDoctrine('blightblood'), true);
});
