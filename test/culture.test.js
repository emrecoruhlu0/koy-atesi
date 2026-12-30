import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { CULTURE } from '../public/src/sim/culture.js';

test('Kültür Mertebesi kademeleri ve Kültür Galası kâr/moral üretir, kayıt uyumludur', () => {
  const w = new World(58);
  w.res.gold = 100;
  assert.equal(w.cultureTier().id, 'humble');
  assert.equal(w.canHostGala().ok, false, 'kültür binası yokken gala kapalı');

  // Kültür yapıları ekleyip Sanat Kenti / Efsanevi Başkent kademesine çıkar
  for (const type of ['monument', 'theatre', 'cinema', 'museum', 'park', 'park', 'archive', 'starport', 'forum']) {
    const b = { id: w.nextId++, type, x: 20, y: 20, w: 2, h: 2, hp: 200, maxHp: 200, built: true, lv: 1 };
    w.buildings.push(b); w.byId.set(b.id, b);
  }
  const tier = w.cultureTier();
  assert.equal(tier.id, 'capital', '90+ puan Efsanevi Başkent olmalı');
  assert.equal(w.cultureWorkFx(), 1.1);
  assert.equal(w.cultureTaxFx(), 1.12);

  // Kültür Galası kârlı bilet geliri üretir
  const g0 = w.res.gold;
  const r = w.hostGala();
  assert.equal(r.ok, true);
  assert.ok(r.net > 20, 'yüksek kültürde gala net altın kârı getirmeli');
  assert.equal(w.res.gold, g0 + r.net);
  assert.equal(w.canHostGala().ok, false, 'bekleme süresinde tekrar açılmaz');

  // Şafakta peakTier güncellenir ve kayıt korunur
  w.cultureDawn();
  assert.equal(w.culture.peakTier, 3);
  const w2 = World.load(w.save());
  assert.equal(w2.culture.galas, 1);
  assert.equal(w2.culture.peakTier, 3);
});
