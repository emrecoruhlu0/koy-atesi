import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { BUILDINGS, GRASS, N, SUPPLY } from '../public/src/sim/data.js';

const C = N / 2, KINDS = ['food', 'wood', 'stone', 'mana', 'lore', 'craft', 'heal', 'herd'];
/** Yalnız çayır; herkes yalnızca inşaat yapar. */
const flat = () => { const w = new World(1); Object.assign(w.res, { wood: 150, stone: 150, food: 150 }); w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.mapWater(); w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.cores = []; w.camps = []; w.markCamps(); w.reindex(); for (const k of KINDS) w.priority[k] = 0; return w; };
const until = (w, sec, ok) => { for (let t = 0; t < sec && !ok(); t += DT) w.step(); return ok(); };

test('bedel ayrılır, malzeme gelmeden inşaat ilerlemez, taşınınca biter', () => {
  const w = flat(), wood = w.res.wood, cost = BUILDINGS.house.cost, b = w.place('house', C + 8, C).building; assert.ok(b);
  assert.equal(w.res.wood, wood - cost.wood); assert.equal(b.lack.wood, cost.wood); assert.equal(w.supplied(b), 0);
  let carried = false;
  assert.ok(until(w, 140, () => { carried ||= w.villagers.some((v) => v.carry?.drop); assert.ok(b.progress <= w.supplied(b) + 1e-9, 'gelen malzemeden hızlı'); return b.built; }), 'ev bitmeli');
  assert.ok(carried); assert.equal(b.lack, undefined); assert.equal(w.res.wood, wood - cost.wood, 'bedel iki kez alınmaz, geri de dönmez');
});

test('yıkılan şantiyenin bedeli tam döner, yoldaki yük depoya ikinci kez girmez', () => {
  const w = flat(), wood = w.res.wood, b = w.place('house', C + 8, C).building;
  assert.ok(until(w, 60, () => w.villagers.some((v) => v.carry?.drop)));
  w.demolish(b.x, b.y); assert.equal(w.res.wood, wood); until(w, 20, () => false);
  assert.equal(w.res.wood, wood); assert.ok(!w.villagers.some((v) => v.carry?.drop));
});

test('bir sırt yükü yan yana duvarlara bölüşülür', () => {
  const w = flat(), walls = [0, 1, 2].map((i) => w.place('wall', C + 7, C + i).building); let most = 0;
  assert.ok(until(w, 140, () => { for (const v of w.villagers) most = Math.max(most, v.job?.drop?.length ?? 0); return walls.every((b) => b.built); }));
  assert.ok(most > 1);
});

test('yükseltme de taşınan malzemeyi bekler; kayıt yarım yükü korur', () => {
  let w = flat(); const b = w.place('house', C + 8, C).building; w.finish(b); b.hp = b.maxHp; assert.ok(w.upgrade(b).ok); assert.ok(b.lack);
  assert.ok(until(w, 60, () => w.villagers.some((v) => v.carry?.drop))); assert.ok(b.up <= w.supplied(b));
  w = World.load(w.save()); assert.ok(until(w, 140, () => w.byId.get(b.id).lv === 2));
});

test('taşıyan ölürse yük başkasına kalır', () => {
  const w = flat(), b = w.place('house', C + 8, C).building; let v; assert.ok(until(w, 60, () => (v = w.villagers.find((o) => o.carry?.drop))));
  v.hp = 0; assert.ok(until(w, 145, () => b.built)); assert.ok(SUPPLY.load > 0);
});

test('deponun dibindeki şantiye takılmaz: köy ateşi kendi deposundan yükselir', () => {
  const w = flat(); w.res.wood = w.res.stone = 900; assert.ok(w.upgrade(w.center).ok); assert.ok(until(w, 60, () => w.center.lv === 2));
});
