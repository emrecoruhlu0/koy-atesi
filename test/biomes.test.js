import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { MAPS, N, WATER, STONE, setSize } from '../public/src/sim/data.js';

test('yeni harita biyomları (Kızıl Kanyon ve Mercan Atolü): çekirdekler ulaşılır, kıyıda iskele kurulur ve kayıt korunur', () => {
  try {
    assert.ok(MAPS.canyon && MAPS.atoll);
    let canyonRock = 0, atollWater = 0;
    for (let s = 1; s <= 6; s++) {
      const wc = new World(s, 'normal', 'canyon');
      const fc = wc.getField();
      for (const c of wc.cores) assert.ok(fc[c.y * N + c.x] < Infinity, `canyon tohum ${s}`);
      for (let i = 0; i < N * N; i++) if (wc.terrain[i] === STONE) canyonRock++;

      const wa = new World(s, 'normal', 'atoll');
      const fa = wa.getField();
      for (const c of wa.cores) assert.ok(fa[c.y * N + c.x] < Infinity, `atoll tohum ${s}`);
      for (let i = 0; i < N * N; i++) if (wa.terrain[i] === WATER) atollWater++;
      assert.equal(wa.atSea, true);
      assert.ok(wa.landingSpot() >= 0, `atoll tohum ${s} çıkarma yeri olmalı`);
    }
    assert.ok(canyonRock > 500, 'Kızıl Kanyon bol kayalık içermeli');
    assert.ok(atollWater > 1500, 'Mercan Atolü geniş deniz içermeli');

    const w2 = World.load(new World(3, 'normal', 'atoll').save());
    assert.equal(w2.map, 'atoll');
  } finally {
    setSize(64);
  }
});
