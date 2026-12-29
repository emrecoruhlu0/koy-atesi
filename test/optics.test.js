import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS } from '../public/src/sim/data.js';
import { OPTICS } from '../public/src/sim/optics.js';

const at = (x, y) => y * N + x;
const flat = (seed = 5) => {
  const w = new World(seed);
  w.age = 2;
  for (const k in w.res) w.res[k] = 200;
  w.terrain.fill(GRASS);
  w.hill.fill(0);
  w.corrupt.fill(0);
  w.taint.fill(0);
  w.fog.fill(0);
  w.enemies = [];
  w.cysts = [];
  w.cores.forEach((c) => { c.x = 2; c.y = 2; c.hp = 500; c.maxHp = 500; });
  w.reindex();
  return w;
};

test('Güneş Aynası ışık kaynağından beslenip huzme yansıtır ve zincir kurar', () => {
  const w = flat();
  const c = w.center;
  const m1 = w.addBuilding('sunmirror', c.x + 3, c.y + 1, true);
  w.setMirrorDir(m1, 0); // Doğu
  assert.equal(m1.mirrorLit, true);
  assert.equal(m1.mirrorReach, OPTICS.baseRange);
  assert.equal(w.lit[at(m1.x + 10, m1.y)], 1);

  // 10 kare ötedeki ikinci ayna ilk huzmeyle beslenir ve güneye yansıtır
  const m2 = w.addBuilding('sunmirror', m1.x + 10, m1.y, true);
  w.setMirrorDir(m2, 2); // Güney
  assert.equal(m2.mirrorLit, true);
  assert.equal(w.lit[at(m2.x, m2.y + 8)], 1);

  // Işıktan uzak tek ayna sönük kalır
  const dark = w.addBuilding('sunmirror', 5, 5, true);
  w.refreshLight();
  assert.equal(dark.mirrorLit, false);
  assert.equal(dark.mirrorReach, 0);
});

test('Tepe üstündeki ayna yamacı aşar ve menzil kazanır; tutulma menzili kısar', () => {
  const w = flat();
  const c = w.center;
  const m = w.addBuilding('sunmirror', c.x + 3, c.y + 1, true);
  w.hill[at(m.x + 5, m.y)] = 3; // yamaç
  w.setMirrorDir(m, 0);
  assert.equal(m.mirrorReach, 4, 'alçak ayna yamacı aşamaz');

  w.hill[at(m.x, m.y)] = 1; // tepe üstü
  w.refreshLight();
  assert.equal(m.mirrorReach, OPTICS.baseRange + OPTICS.hillBonus, 'tepedeki ayna yamacı aşar ve +6 menzil alır');

  w.sky = 'eclipse';
  w.refreshLight();
  assert.ok(m.mirrorReach < OPTICS.baseRange, 'Kızıl Tutulma huzmeyi kısar');
});

test('Kesişen iki huzme Yakıcı Odak oluşturur, düşmanı ağır yakar ve toprağı manasız arındırır', () => {
  const w = flat();
  const c = w.center;
  const m1 = w.addBuilding('sunmirror', c.x + 3, c.y + 1, true);
  const m2 = w.addBuilding('sunmirror', c.x + 1, c.y + 3, true);
  w.setMirrorDir(m1, 2); // (c.x+3, c.y+1) -> güney: x = c.x+3
  w.setMirrorDir(m2, 0); // (c.x+1, c.y+3) -> doğu: y = c.y+3
  // Kesişim: (c.x+3, c.y+3)
  assert.equal(w.beamCountAt(c.x + 3.5, c.y + 3.5), 2);
  assert.ok(w.focalPoints.some((p) => p.x === c.x + 3 && p.y === c.y + 3));

  const e1 = { id: w.nextId++, type: 'brute', x: c.x + 3.5, y: c.y + 2.5, hp: 200, maxHp: 200 };
  const e2 = { id: w.nextId++, type: 'brute', x: c.x + 3.5, y: c.y + 3.5, hp: 200, maxHp: 200 };
  w.beamScorch(e1, 1);
  w.beamScorch(e2, 1);
  assert.ok(200 - e2.hp > (200 - e1.hp) * 4, 'Yakıcı Odak zırhlı düşmana tek huzmeden çok daha ağır vurur');

  // Manasız arındırma ve çekirdek yakma
  w.res.mana = 0;
  const corruptIdx = at(c.x + 3, c.y + 4);
  w.corrupt[corruptIdx] = 1;
  w.cores[0].x = c.x + 3; w.cores[0].y = c.y + 3; w.cores[0].hp = 400; w.cores[0].woke = true;
  w.opticsTick(); w.opticsTick();
  assert.equal(w.corrupt[corruptIdx], 0, 'huzme mana harcamadan toprağı arındırır');
  assert.equal(w.res.mana, 0);
  assert.ok(w.cores[0].hp < 400, 'Yakıcı Odak çekirdeği yakar');
});

test('Ön ayna yıkılınca arkadaki zincir kararır ve yön kayıtta korunur', () => {
  const w = flat();
  const c = w.center;
  const m1 = w.addBuilding('sunmirror', c.x + 3, c.y + 1, true);
  w.setMirrorDir(m1, 0);
  const m2 = w.addBuilding('sunmirror', m1.x + 10, m1.y, true);
  w.setMirrorDir(m2, 2);
  assert.equal(m2.mirrorLit, true);

  // Kaydet ve geri yükle
  const loaded = World.load(w.save());
  assert.equal(loaded.byId.get(m1.id).dir, 0);
  assert.equal(loaded.byId.get(m2.id).dir, 2);
  assert.equal(loaded.byId.get(m2.id).mirrorLit, true);

  // Ön aynayı yık
  w.hurtBuilding(m1, 999);
  assert.equal(m2.mirrorLit, false, 'ön ayna kırılınca arkadaki ayna kararır');
  assert.ok(w.log.some((q) => q.text.includes('karanlığa gömüldü')));
});
