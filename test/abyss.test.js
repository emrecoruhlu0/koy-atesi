import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ABYSS } from '../public/src/sim/abyss.js';
import { N, GRASS } from '../public/src/sim/data.js';

test('jeotermal buhar çatlağı: yakın Buhar Makinesi ve Kömür Kazanı yakıt yakmadan ve duman çıkarmadan çalışır', () => {
  const w = new World(61, 'normal', 'valley');
  const cx = w.center.x + 5, cy = w.center.y;
  for (let dy = -2; dy <= 5; dy++) for (let dx = -2; dx <= 6; dx++) { w.terrain[(cy + dy) * N + cx + dx] = GRASS; w.hill[(cy + dy) * N + cx + dx] = 0; }
  w.lodes.push({ type: 'ore', x: cx, y: cy, left: 200, name: 'Test yatağı' });
  const mine = w.addBuilding('mine', cx, cy, true);
  const f = w.floorOf(mine);
  assert.ok(f);
  const kind = w.abyssCheck(mine, f, f.cut[0], 'geo');
  assert.equal(kind, 'geo');
  assert.equal(mine.geothermal, f.cut[0]);

  const eng = w.addBuilding('engine', cx + 3, cy, true);
  const boil = w.addBuilding('boiler', cx + 3, cy + 3, true);
  w.res.coal = 0; w.res.wood = 0;
  assert.equal(w.geoSteam(eng), true);
  w.loreDawn();
  assert.equal(eng.hot, w.day, 'Buhar Makinesi jeotermal çatlakla odun/kömür olmadan yanmalı');
  assert.equal(w.fuelOf(boil), 'geo', 'Kazan jeotermal buharla beslenmeli');
  w.burnFuel(boil, 10, 60);
  assert.equal(boil.smoked, undefined, 'Jeotermal kazan duman çıkarmamalı');
});

test('kristal mağara ve galeri demir kapısı: günlük mana verir, kapı malzemeyi harcar ve kayıtla korunur', () => {
  const w = new World(62, 'normal', 'valley');
  const cx = w.center.x + 5, cy = w.center.y;
  for (let dy = -1; dy <= 3; dy++) for (let dx = -1; dx <= 3; dx++) { w.terrain[(cy + dy) * N + cx + dx] = GRASS; w.hill[(cy + dy) * N + cx + dx] = 0; }
  w.lodes.push({ type: 'coal', x: cx, y: cy, left: 200, name: 'Kömür yatağı' });
  const mine = w.addBuilding('mine', cx, cy, true);
  const f = w.floorOf(mine);
  w.res.mana = 10; w.res.gem = 0; w.res.wood = 40; w.res.iron = 10;

  assert.equal(w.abyssCheck(mine, f, f.cut[1], 'grotto'), 'grotto');
  assert.equal(w.res.mana, 20);
  assert.equal(w.res.gem, 1);

  const mana0 = w.res.mana;
  w.abyssDawn();
  assert.equal(w.res.mana, mana0 + ABYSS.grottoMana, 'Kristal mağara her sabah mana vermeli');

  const g = w.fitGate(mine);
  assert.equal(g.ok, true);
  assert.equal(mine.mineGate, true);
  assert.equal(w.res.iron, 10 - ABYSS.gateCost.iron);

  const w2 = World.load(w.save());
  const m2 = w2.byId.get(mine.id);
  assert.equal(m2.grotto, f.cut[1]);
  assert.equal(m2.mineGate, true);
});
