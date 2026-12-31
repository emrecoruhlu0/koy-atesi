import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { GRASS, N, STORE } from '../public/src/sim/data.js';

const C = N / 2;
/** Yalnız çayır, on iki yetişkin; herkes yalnızca ambarcılık (ve istenirse inşaat) yapar. */
const flat = (build = 0) => {
  const w = new World(1); while (w.adults.length < 12) w.addVillager(); Object.assign(w.res, { wood: 150, stone: 150, food: 150 }); w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.mapWater(); w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.cores = []; w.camps = []; w.markCamps();
  for (const k in w.priority) w.priority[k] = 0; w.priority.store = 3; w.priority.build = build; w.reindex(); return w;
};
const add = (w, x, y, type = 'storage') => { const b = w.addBuilding(type, x, y, true); w.reindex(); return b; };
const until = (w, sec, ok) => { for (let t = 0; t < sec && !ok(); t += DT) w.step(); return ok(); };
const held = (w, k) => w.racks.reduce((s, b) => s + (b.shelf?.[k] ?? 0), 0), acts = (w, act) => w.villagers.some((v) => v.job?.kind === 'store' && v.job.act === act);

test('raflar köyün hesabıyla tutar: bırakılan, ayrılan ve harcanan mal', () => {
  const w = flat(), b = add(w, C + 8, C); w.tally(); assert.equal(held(w, 'wood'), 150); assert.equal(b.shelf.wood, undefined);
  w.deliver(b, 'wood', 20); assert.equal(b.shelf.wood, 20); w.tally(); assert.equal(held(w, 'wood'), 170);
  assert.ok(w.place('house', C - 8, C).ok); w.tally(); assert.ok(Math.abs(held(w, 'wood') - 170) < 0.02, 'ayrılan mal yola çıkana dek raftadır');
  w.res.wood = 0; w.res.food = 0; w.tally(); assert.equal(held(w, 'food'), 0);
});

test('ambarcı düzeni toplar; düzenli depo fazla mal alır, yemeği korur, el arabası verir', () => {
  const w = flat(), b = add(w, C + 6, C), cap = w.cap; w.deliver(b, 'fish', 100); assert.equal(w.storeSpoilFx('fish'), 1); assert.equal(w.cartFx(b), 1);
  assert.ok(until(w, 120, () => b.tidy >= 1)); assert.ok(w.neat(b)); assert.ok(w.cap > cap); assert.ok(w.storeSpoilFx('fish') < 1); for (let i = 0; i < 10; i++) w.deliver(b, 'iron', 2); assert.equal(w.res.iron, 22, 'yüzde on fazlası'); w.setShelf(b, 'build'); assert.equal(w.cartFx(b), STORE.cartBuild);
  assert.ok(w.villagers.some((v) => v.skill.store > 0)); assert.equal(w.store.count.day, w.day, 'günlük sayım');
});

test('mal, ayrıldığı depoya taşınır; yarıda kalan yük kaybolmaz', () => {
  const w = flat(), b = add(w, C + 9, C); w.store.count = { day: 1, at: 0, res: {}, by: '' }; b.tidy = 1; assert.ok(w.setShelf(b, 'food').ok); assert.equal(w.setShelf(w.center, 'food').ok, false); assert.equal(w.setShelf(b, 'x').ok, false);
  let v; assert.ok(until(w, 60, () => (v = w.villagers.find((o) => o.carry?.shift)))); const food = w.res.food; w.dropJob(v); assert.equal(v.carry, null); w.tally(); assert.ok(Math.abs(held(w, 'food') - food) < 0.02); assert.equal(w.res.food, food);
  assert.ok(until(w, 160, () => (b.shelf?.food ?? 0) >= 100)); assert.equal(w.res.food, food); assert.ok(!(b.shelf.wood > 0)); assert.ok(w.store.moved >= 100);
});

test('uzak şantiyenin malı en yakın depoya önden iner, inşaat biter, kayıt taşımayı korur', () => {
  let w = flat(); const b = add(w, C + 16, C); w.store.count = { day: 1, at: 0, res: {}, by: '' }; b.tidy = 1; const s = w.place('house', C + 20, C).building;
  assert.ok(until(w, 60, () => w.villagers.some((v) => v.job?.why === 'site' && v.carry))); w = World.load(w.save()); const d = w.byId.get(b.id); assert.ok(until(w, 90, () => (d.shelf?.wood ?? 0) >= STORE.least));
  w.priority.build = 3; assert.ok(until(w, 150, () => w.byId.get(s.id).built)); assert.ok(w.res.wood >= 0);
});

test('dağınık depoya fare girer, ambarcı kovalar, sonunda kedi yerleşir', () => {
  const w = flat(), b = add(w, C + 6, C); w.priority.store = 0; w.day = STORE.rats.from; w.deliver(b, 'food', 40); w.res.food = 190; b.shelf.food = 100;
  for (let i = 0; i < 40 && !b.rats; i++) w.storeDawn(); assert.equal(b.rats, 1); const food = w.res.food; w.storeDawn(); assert.ok(w.res.food < food && w.res.food >= food - STORE.rats.most); assert.equal(b.rats, 2);
  w.priority.store = 3; assert.ok(until(w, 90, () => !b.rats)); assert.equal(b.caught, 1); b.rats = 1; assert.ok(until(w, 90, () => b.cat)); assert.ok(!b.rats);
});

test('sayım biteni haber verir ve boş depolara görev dağıtır', () => {
  const w = flat(), a = add(w, C + 8, C), b = add(w, C - 9, C); add(w, C + 11, C, 'farm'); w.store.count = { day: 0, at: w.now - STORE.day, res: { wood: 300 }, by: '' }; w.res.wood = 60;
  w.countStock(w.villagers[0]); assert.ok(w.store.trend.wood < 0); assert.ok(w.log.some((m) => m.text.includes('odun bu gidişle'))); assert.equal(a.auto, 'food'); assert.equal(b.auto, undefined, 'yapı malzemesini tek depoya ambarcı toplamaz'); w.setShelf(a, 'any'); assert.equal(w.sortOf(a), null);
});

test('küçük köyde, deposuz köyde ve öncelik kapalıyken kimse ambarcı olmaz', () => {
  let w = flat(); until(w, 5, () => false); assert.ok(!acts(w, 'tidy')); add(w, C + 6, C); w.villagers.length = STORE.from - 1; until(w, 5, () => false); assert.ok(!w.villagers.some((v) => v.job)); assert.match(w.keeperBlock(), /yetişkin/);
  w = flat(); add(w, C + 6, C); w.priority.store = 0; until(w, 5, () => false); assert.ok(!w.villagers.some((v) => v.job)); assert.match(w.keeperBlock(), /kapalı/);
  w = flat(); delete w.store; const o = JSON.parse(w.save()); delete o.store; delete o.strng; delete o.priority.store; const q = World.load(JSON.stringify(o)); assert.equal(q.priority.store, 1); assert.ok(q.store && q.strng !== undefined); q.step();
});
