import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ARCHAEOLOGY, WINGS, ALL_ARTIFACTS } from '../public/src/sim/archaeology.js';

function museumWorld(seed = 81) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 2;
  w.res.gold = 200; w.res.food = 200; w.res.block = 100; w.res.plank = 100; w.res.iron = 50;
  const m = { id: w.nextId++, type: 'museum', x: 24, y: 24, w: 3, h: 2, built: true, hp: 320, maxHp: 320, lv: 1 };
  w.buildings.push(m);
  w.reindex();
  return { w, m };
}

test('Müze binası 2. çağda kurulabilir, turizm çekiciliği ve bilim hızı verir', () => {
  const { w, m } = museumWorld(82);
  assert.equal(w.hasMuseum(), true);
  const c0 = w.charm();
  const r = w.digArtifact();
  assert.equal(r.ok, true);
  assert.equal(w.arch.found.length, 1);
  assert.ok(w.charm() > c0, 'sergilenen yadigâr turizm çekiciliğini artırmalı');
  assert.ok(w.museumLoreFx() > 1, 'sergilenen yadigâr araştırma hızını artırmalı');
  assert.ok(w.archLines(m).length >= 2);
});

test('Arkeoloji salon seti tamamlanınca sabah getirisi, kule gücü ve özel sergi katı çalışır', () => {
  const { w } = museumWorld(83);
  // Şafak salonunu tamamla
  for (const it of WINGS.dawn.items) w.arch.found.push(it.id);
  w.setMuseumWing('dawn');
  assert.equal(w.wingComplete('dawn'), true);
  const loreBefore = w.museumLoreFx();
  assert.ok(loreBefore >= 1 + 3 * ARCHAEOLOGY.lorePerRelic + ARCHAEOLOGY.dawnSetLore * 1.49);

  const mana0 = w.res.mana;
  w.archDawn();
  assert.equal(w.res.mana, mana0 + ARCHAEOLOGY.dawnSetMana * 2);

  // Kahramanlar salonunu tamamla -> kule hasarı artar
  for (const it of WINGS.war.items) w.arch.found.push(it.id);
  w.setMuseumWing('war');
  assert.ok(w.museumWarFx() > 1.1);
});

test('Kalıntı keşfi yadigâr çıkarır ve kayıt/yükleme müze durumunu korur', () => {
  const { w } = museumWorld(84);
  if (w.ruins.length) {
    const r = w.ruins[0];
    w.claimRuin(r);
    assert.ok(w.arch.found.length >= 1, 'kalıntı keşfi yadigâr çıkarmalı');
  }
  const w2 = World.load(w.save());
  assert.deepEqual(w2.arch.found, w.arch.found);
  assert.equal(ALL_ARTIFACTS.length, 9);
});
