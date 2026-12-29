import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ARTISAN } from '../public/src/sim/artisan.js';

function glassWorld(seed = 161) {
  const w = new World(seed, 'normal', 'valley');
  w.age = 1;
  w.res.stone = 100; w.res.coal = 100; w.res.quartz = 10; w.res.clay = 50;
  const gw = { id: w.nextId++, type: 'glassworks', x: 24, y: 24, w: 2, h: 2, built: true, hp: 200, maxHp: 200, lv: 1 };
  w.buildings.push(gw);
  w.reindex();
  return { w, gw };
}

test('Cam Atölyesi kuvars veya taştan Kristal Lens üretir, satar ve sabah otomatik döker', () => {
  const { w } = glassWorld(162);
  const r1 = w.craftLens(); // kuvarsla 2 adet
  assert.equal(r1.ok, true);
  assert.equal(w.artisan.lenses, 2);

  const g0 = w.res.gold;
  assert.equal(w.sellLens().ok, true);
  assert.equal(w.artisan.lenses, 1);
  assert.equal(w.res.gold, g0 + ARTISAN.lensSellGold);

  w.artisanDawn();
  assert.equal(w.artisan.lenses, 2);
});

test('Kristal Lens Güneş Aynası menzilini uzatıp tutulmadan korur, Gözlemevi/Sera/Işık Kulesini güçlendirir', () => {
  const { w } = glassWorld(163);
  w.artisan.lenses = 4;
  const mir = { id: w.nextId++, type: 'sunmirror', x: 20, y: 20, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 };
  const obs = { id: w.nextId++, type: 'observatory', x: 22, y: 20, w: 2, h: 2, built: true, hp: 220, maxHp: 220, lv: 1 };
  const gh = { id: w.nextId++, type: 'greenhouse', x: 26, y: 20, w: 2, h: 2, built: true, hp: 130, maxHp: 130, lv: 1 };
  const lt = { id: w.nextId++, type: 'light', x: 20, y: 22, w: 1, h: 1, built: true, hp: 100, maxHp: 100, lv: 1 };
  w.buildings.push(mir, obs, gh, lt);
  w.reindex();

  w.sky = 'eclipse';
  const rBefore = w.mirrorRange(mir);
  assert.equal(w.fitLens(mir).ok, true);
  assert.ok(w.mirrorRange(mir) > rBefore + 6, 'lensli ayna tutulmadan etkilenmemeli ve +5 menzil kazanmalı');

  assert.equal(w.fitLens(obs).ok, true);
  assert.equal(w.lensLoreFx(), 1 + ARTISAN.obsLoreBonus);

  assert.equal(w.fitLens(gh).ok, true);
  assert.equal(w.lensFarmFx(gh), ARTISAN.greenFarmBonus);

  assert.equal(w.fitLens(lt).ok, true);
  assert.equal(w.lensLightBonus(lt), ARTISAN.lightRangeBonus);

  const w2 = World.load(w.save());
  assert.equal(w2.byId.get(mir.id).lens, true);
  assert.equal(w2.artisan.lenses, 0);
});
