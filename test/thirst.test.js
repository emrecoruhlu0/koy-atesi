// Su ihtiyacı: susayan köylü küpten, çeşmeden, fıçıdan ya da kıyıdan içer; saka küpü doldurur.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { DRINK, GRASS, N } from '../public/src/sim/data.js';

const C = N / 2;
const flat = () => {
  const w = new World(1); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'amount']) w[k].fill(0); w.mapWater(); w.ruins = []; w.enemies = []; w.wild = []; w.sights = []; w.markLairs(); for (const k in w.priority) w.priority[k] = 0; w.reindex(); return w;
};
const add = (w, x, y, type) => { const b = w.addBuilding(type, x, y, true); w.reindex(); return b; };
const until = (w, sec, ok) => { for (let t = 0; t < sec && !ok(); t += DT) w.step(); return ok(); };

test('susayan köylü en yakın suya yürür, içince kanar, işini bırakmaz', () => {
  const w = flat(), v = w.adults[0], b = add(w, C + 12, C, 'well'); v.x = C + 9.5; v.y = C + 0.5; v.water = 0.2; const had = b.water ?? w.holdOf(b); assert.ok(until(w, 20, () => v.water > 0.9)); assert.ok(b.water < had); assert.equal(v.sip, null);
  const o = w.adults[1]; o.x = C + 2.5; o.y = C - 0.5; o.water = 0.2; const jug = w.jug; assert.ok(until(w, 20, () => o.water > 0.9)); assert.ok(w.jug < jug, 'küpten içti');
});
test('su yoksa susuz kalır, yavaşlar, derdini söyler; sabah köy haber alır', () => {
  const w = flat(); w.jug = 0; for (const v of w.adults) v.water = 0.005; w.shoreBy = () => null; assert.ok(until(w, 10, () => w.adults.every((v) => w.parched(v)))); const v = w.adults[0]; assert.equal(w.waterFx(v), DRINK.weak); assert.ok(w.ache(v, 'thirst') > 0); assert.match(w.thirstLine(v), /Susuz/);
  const m = w.morale; w.thirstDawn(); assert.equal(w.morale, m - DRINK.mood); assert.ok(v.water >= 0.4);
});
test('saka küpü doldurur; kayıt küpü ve susuzluğu korur, eski kayıt açılır', () => {
  let w = flat(); while (w.adults.length < DRINK.from) w.addVillager(); add(w, C + 10, C, 'well'); w.jug = 1; w.priority.food = 3; assert.ok(until(w, 40, () => w.villagers.some((v) => v.job?.act === 'jug' && v.job.full))); w = World.load(w.save()); assert.ok(until(w, 60, () => w.jug >= DRINK.load)); assert.ok(w.jug <= w.jugCap);
  const q = JSON.parse(w.save()); delete (q.jug === undefined ? q.w ?? q : q).jug; const old = World.load(JSON.stringify(q)); assert.equal(old.jug, old.jugCap);
});
test('yük bıraktığı yerde su olan ayaküstü içer; bekçi ve çocuk susamaz', () => {
  const w = flat(), v = w.adults[0], d = add(w, C + 10, C, 'storage'); add(w, C + 10, C + 3, 'barrel'); v.water = 0.6; w.sipBy(v, d); assert.equal(v.water, 1); v.guard = 1; v.water = 0.1; assert.equal(w.drinks(v), false); w.thirstTick(); assert.equal(v.water, undefined);
});
