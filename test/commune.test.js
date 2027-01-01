// Komün düzeni: günün hedefi, nöbet sırası, ortak aş, çocuk bakımı, ev değişimi, birlik.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { COMMUNE, GRASS, N, TIME } from '../public/src/sim/data.js';

const C = N / 2;
const flat = (n = 9) => {
  const w = new World(1); while (w.adults.length < n) w.addVillager(); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'amount']) w[k].fill(0); w.mapWater(); w.ruins = []; w.enemies = []; w.wild = []; w.sights = []; w.cores = []; w.markLairs(); for (const k in w.priority) w.priority[k] = 0; w.reindex(); for (const v of w.adults) { w.mindOf(v); v.mate = 0; } return w;
};
const add = (w, type, x, y) => { const b = w.addBuilding(type, x, y, true); w.reindex(); return b; };
const until = (w, sec, ok) => { for (let t = 0; t < sec && !ok(); t += DT) { w.step(); w.enemies = []; } return ok(); };

test('günün hedefi köyün eksiğine göre seçilir; tutunca moral artar, tutmayınca seri biter', () => {
  const w = flat(); for (const k of ['food', 'wood', 'stone', 'build']) w.priority[k] = 2; w.day = 3; w.res.food = 0; w.res.fish = 0; w.choosePlan(); const p = w.commune.plan; assert.equal(p.k, 'food'); assert.ok(p.need >= 9 * COMMUNE.goals.food.per); const m = w.morale;
  w.deed('veg', p.need - 1); assert.ok(!p.done); assert.equal(w.communeFx({ kind: 'food' }) > w.communeFx({ kind: 'wood' }), true); w.deed('food', 1); assert.ok(p.done); assert.equal(w.morale, m + COMMUNE.mood); assert.equal(w.commune.streak, 1); assert.equal(w.planPull('food'), 1);
  w.day++; w.communeDawn(); assert.equal(w.commune.streak, 1); assert.ok(w.commune.plan.need > COMMUNE.goals.food.per * 9 - 1); w.day++; w.communeDawn(); assert.equal(w.commune.streak, 0);
});
test('oyuncu hedefi sabah değiştirir, öğleden sonra değiştiremez', () => {
  const w = flat(); w.priority.wood = 2; w.day = 3; w.choosePlan(); w.deed('wood', 5); w.priority.stone = 2; assert.ok(w.setPlan('stone').ok); assert.equal(w.commune.plan.k, 'stone'); assert.ok(w.setPlan('wood').ok); assert.equal(w.commune.plan.got, 5, 'yapılan sayılır'); assert.equal(w.setPlan('food').ok, false); w.clock = COMMUNE.late + 1; assert.equal(w.setPlan('stone').ok, false);
});
test('nöbet sırayla döner; aşçı akşamüstü pişirir, sofra tasarruflu olur', () => {
  const w = flat(), seen = new Set(); for (let i = 0; i < 9; i++) { w.drawRota(); seen.add(w.commune.rota.water); } assert.ok(seen.size >= 4, 'hep aynı kişi değil'); const full = w.dinner; w.drawRota(); w.clock = TIME.day - COMMUNE.cook + 1; w.res.food = 200; assert.ok(until(w, COMMUNE.cook - 4, () => w.commune.cooked === w.day)); assert.ok(Math.abs(w.dinner - full * COMMUNE.pot) < 0.01);
  const e = World.load(w.save()); assert.deepEqual(e.commune, w.commune); const q = JSON.parse(w.save()); assert.ok(q);
});
test('bakıcıyla büyüyen çocuk onun işini biraz bilir', () => {
  const w = flat(), v = w.adults[0]; v.cared = 9; v.nurse = 'stone'; const was = v.skill.stone ?? 0; w.nursed(v); assert.ok(v.skill.stone >= was + 5 * COMMUNE.nurse * 0.5); assert.equal(v.cared, undefined);
});
test('işine uzak oturan iki kişi evlerini değişir; kazanç azsa kimse taşınmaz', () => {
  const w = flat(8), h = add(w, 'house', C - 14, C), k = add(w, 'house', C + 14, C), [a, b] = w.adults; w.adults.forEach((v, i) => { v.home = i % 2 ? k.id : h.id; v.spot = undefined; }); a.spot = { x: C + 15, y: C + 2, n: 50 }; b.spot = { x: C - 14, y: C + 2, n: 50 }; w.perk = ((f) => (q, n) => (n === 'housing' && q.type === 'house' ? 4 : f.call(w, q, n)))(w.perk);
  w.swapHomes(); assert.equal(a.home, k.id); assert.equal(b.home, h.id); assert.ok(w.trustOf(a, b) > 0); const m = w.commune.moved; assert.ok(m.gain >= COMMUNE.gain); w.commune.moved = null; w.swapHomes(); assert.equal(w.commune.moved, null);
});
test('birlik dostlukla artar, küslükle düşer', () => {
  const w = flat(), l = w.adults, tie = (a, b, n) => { a.mind.trust[b.id] = n; b.mind.trust[a.id] = n; }; w.commune.unity = 50; for (const v of l) v.mind.joy = 75; for (let i = 0; i + 2 < l.length; i += 3) { tie(l[i], l[i + 1], 60); tie(l[i], l[i + 2], 60); tie(l[i + 1], l[i + 2], 60); } for (let i = 0; i < 3; i++) w.gatherRings(); w.commune.streak = 4; for (let i = 0; i < 8; i++) w.reckonUnity(); const up = w.commune.unity; assert.ok(up > 75, String(up));
  for (let i = 0; i < l.length; i++) tie(l[i], l[(i + 1) % l.length], -60); for (let i = 0; i < 8; i++) w.reckonUnity(); assert.ok(w.commune.unity < up - 15); assert.ok(w.unityWord());
});
