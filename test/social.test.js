// Köylü bağları: hatıra, dost halkası, ateş başı, konukluk, hasta ziyareti, ekmek bölüşme, barış.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { GRASS, N, TIME } from '../public/src/sim/data.js';
import { MOMENTS, SOCIAL, TIES } from '../public/src/sim/socialdata.js';

const C = N / 2;
const flat = (n = 9) => {
  const w = new World(1); while (w.adults.length < n) w.addVillager(); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'amount']) w[k].fill(0); w.mapWater(); w.ruins = []; w.enemies = []; w.wild = []; w.sights = []; w.cores = []; w.markLairs(); for (const k in w.priority) w.priority[k] = 0; w.reindex(); for (const v of w.adults) { w.mindOf(v); v.mate = 0; v.genes ??= {}; } return w;
};
const add = (w, type, x, y) => { const b = w.addBuilding(type, x, y, true); w.reindex(); return b; };
const until = (w, sec, ok) => { for (let t = 0; t < sec && !ok(); t += DT) { w.step(); w.enemies = []; } return ok(); };
const tie = (w, a, b, n) => { w.mindOf(a).trust[b.id] = n; w.mindOf(b).trust[a.id] = n; };

test('ortak hatıra iki tarafı yaklaştırır, ağır basanı akılda kalır; basamaklar güvenden çıkar', () => {
  const w = flat(), [a, b] = w.adults; w.moment(a, b, 'fire'); assert.equal(w.trustOf(a, b), MOMENTS.fire.n); assert.equal(w.trustOf(b, a), MOMENTS.fire.n); w.moment(a, b, 'tap'); assert.equal(a.mind.past[b.id].k, 'fire');
  tie(w, a, b, 80); assert.equal(w.tieOf(a, b), 'sworn'); w.mindOf(b).trust[a.id] = 30; assert.equal(w.tieOf(a, b), 'pal', 'karşılıksız sevgi dostluk sayılmaz'); tie(w, a, b, -70); assert.equal(w.tieOf(a, b), 'feud'); assert.equal(w.tiesOf(a)[0].o, b);
});
test('güvenen üç kişi halka kurar; yan yana çalışan halka hızlanır, soğuyan ayrılır', () => {
  const w = flat(), [a, b, c, d] = w.adults; for (const [p, q] of [[a, b], [a, c], [b, c]]) tie(w, p, q, 50); w.gatherRings(); assert.equal(w.rings.length, 1); assert.deepEqual([...w.rings[0].ids].sort(), [a.id, b.id, c.id].sort()); assert.equal(w.ringOf(d), null);
  a.working = b.working = true; a.x = b.x; a.y = b.y; w.socialTick(); assert.equal(w.teamFx(a), SOCIAL.team); assert.equal(w.teamFx(c), 1); for (const o of [a, b, d]) tie(w, c, o, 0); tie(w, d, a, 50); tie(w, d, b, 50); w.gatherRings(); assert.equal(w.ringOf(c), null); w.gatherRings(); const e = World.load(w.save()); assert.deepEqual(e.rings, w.rings);
});
test('akşam ateş başına oturulur, kalkanlar yaklaşır, kimse geceye dışarıda kalmaz', () => {
  const w = flat(10); add(w, 'house', C + 5, C + 3); add(w, 'house', C - 6, C + 3); w.clock = TIME.day - 1; assert.ok(until(w, 20, () => w.sitters.length >= 2)); const was = w.adults.map((v) => Object.values(v.mind.trust).reduce((s, n) => s + n, 0)).reduce((s, n) => s + n, 0);
  assert.ok(until(w, 40, () => w.phase === 'night')); until(w, 6, () => false); assert.ok(w.adults.every((v) => v.inside || v.guard), 'herkes içeride'); assert.ok(w.adults.map((v) => Object.values(v.mind.trust).reduce((s, n) => s + n, 0)).reduce((s, n) => s + n, 0) > was);
});
test('dostuna konuk giden geceyi onun evinde geçirir', () => {
  const w = flat(12), h = add(w, 'house', C + 6, C + 3), k = add(w, 'house', C + 11, C + 3); w.settleHomes?.(); w.adults.forEach((v, i) => { v.home = i % 2 ? h.id : k.id; v.eve = null; }); const v = w.adults[0], o = w.adults[1]; tie(w, v, o, 60); v.guest = h.id; assert.equal(w.guestHome(v), null, 'gündüz değil'); w.phase = 'dusk'; assert.equal(w.guestHome(v), h); v.inside = h.id; w.phase = 'day'; const t = w.trustOf(v, o); w.socialDawn(); assert.ok(w.trustOf(v, o) > t); assert.equal(v.guest, 0);
});
test('hasta dostunu ziyaret eder; aç kalana ekmeğini bölüşür; ortak dost barıştırır', () => {
  const w = flat(), [a, b, c] = w.adults, s = add(w, 'infirmary', C + 6, C); b.sick = 2; b.inside = s.id; tie(w, a, b, 40); assert.equal(w.palInBed(a), b); w.visitDone(a, s); assert.equal(b.cure, SOCIAL.heal); assert.equal(a.mind.past[b.id].k, 'bed'); assert.equal(w.palInBed(a), null, 'günde bir');
  b.sick = 0; b.hungry = 2; a.hungry = 0; w.shareBread(); assert.equal(b.hungry, 1); assert.equal(a.hungry, 1); assert.equal(a.mind.past[b.id].k, 'bread');
  tie(w, a, c, -40); tie(w, b, c, 40); tie(w, a, b, 40); w.urand = () => 0; w.mediate(); assert.ok(w.warmth(a, c) > TIES.cold.at); assert.equal(a.mind.past[c.id].k, 'peace');
});
test('ölenin yakın dostu yas tutar; evlenirken güvendiği öne geçer', () => {
  const w = flat(), [a, b, c] = w.adults; tie(w, a, b, 60); tie(w, c, b, 60); w.friendsMourn(b); assert.ok(a.grief > w.day - 1); assert.equal(a.mind.past[c.id].k, 'mourn'); w.urand = () => 0; tie(w, a, c, 30); assert.equal(w.sweetheart(a, [b, c].filter((q) => q !== b)), c);
});
test('World sınıfına eklenen dosyalar birbirinin yöntemini ezmez', async () => {
  const { readdirSync } = await import('node:fs'), dir = new URL('../public/src/sim/', import.meta.url), at = {}, twice = [];
  for (const f of readdirSync(dir).filter((n) => n.endsWith('.js') && n !== 'world.js')) for (const [name, o] of Object.entries(await import(new URL(f, dir)))) if (/^[A-Z][a-z]/.test(name) && o && typeof o === 'object' && !Array.isArray(o)) for (const [k, d] of Object.entries(Object.getOwnPropertyDescriptors(o))) if ((typeof d.value === 'function' || d.get) && k in World.prototype) { if (at[k] && at[k] !== f) twice.push(`${k}: ${at[k]}, ${f}`); at[k] = f; }
  assert.deepEqual(twice, []); assert.ok(Object.keys(at).length > 300);
});
