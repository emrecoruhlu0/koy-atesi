import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, WATER, STONE, LODES } from '../public/src/sim/data.js';

const flat = () => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.lodes = []; w.age = 3; for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; } w.mapWater(); w.reindex(); return w; };
const at = (x, y) => y * N + x, C = N / 2, add = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; };
const lode = (w, type, x, y, left = 50) => { const q = { type, x, y, left, name: LODES[type].name }; w.lodes.push(q); return q; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };

test('ocak tek yatağa bağlanır: bitince o gün durur, ertesi gün yandakine geçer ve söyler', () => {
  const w = flat(), salt = lode(w, 'salt', C + 3, C + 4, 3); lode(w, 'coal', C + 7, C + 4, 90); const b = add(w, 'mine', C + 4, C + 4); assert.equal(w.lodeOf(b).type, 'salt');
  w.log = []; assert.equal(w.digLode({}, b, 3), 3); assert.equal(salt.left, 0); assert.match(w.log.at(-1).text, /tükendi.*Yarın.*Kömür/); assert.equal(w.lodeOf(b), null); assert.equal(w.pitState(b).act, 'vein');
  w.day++; assert.equal(w.lodeOf(b).type, 'coal'); w.log = []; w.digLode({}, b, 3); assert.match(w.log.at(-1).text, /artık başka yerden/); w.log = []; w.digLode({}, b, 3); assert.equal(w.log.length, 0);
});
test('oyuncu yatağı seçer, daha yakını açılsa da ocak dönmez, kayıt korur', () => {
  const w = flat(); lode(w, 'salt', C + 3, C + 4); const coal = lode(w, 'coal', C + 7, C + 4), b = add(w, 'mine', C + 4, C + 4); assert.ok(w.setVein(b, coal)); assert.equal(w.lodeOf(b).type, 'coal');
  const s = World.load(w.save()); assert.equal(s.lodeOf(s.byId.get(b.id)).type, 'coal'); assert.equal(w.setVein(b, lode(w, 'gem', C + 20, C)), false); assert.equal(w.sourcesOf(b).filter((q) => q.on).length, 1);
});
test('eski kayıtta ocak en yakın yatakla sürer', () => { const w = flat(); lode(w, 'salt', C + 3, C + 4); lode(w, 'coal', C + 7, C + 4); const b = add(w, 'mine', C + 4, C + 4); assert.equal(b.vein, undefined); w.digLode({}, b, 1); assert.match(b.vein, /salt/); });
test('durma nedeni yazar, yine de kaz işe yarar', () => {
  const w = flat(); lode(w, 'coal', C + 7, C + 4, 200); const b = add(w, 'mine', C + 4, C + 4); w.res.stone = 0; assert.match(w.pitState(b).text, /yeterince kömür/); assert.equal(w.pitState(b).act, 'dig'); b.first = true; assert.notEqual(w.pitState(b).act, 'dig');
  w.res.coal = w.cap; assert.match(w.pitState(b).text, /yer yok/); w.res.coal = 0; w.priority.stone = 0; assert.match(w.pitState(b).text, /önceliği kapalı/);
});
test('madenci, kilci ve otacı kaynağın başında çalışır; gece binanın yanında', () => {
  for (const [type, kind, res, set] of [['mine', 'stone', 'coal', (w) => lode(w, 'coal', C + 7, C + 5, 200)], ['claypit', 'stone', 'clay', (w) => { w.terrain[at(C + 8, C + 5)] = WATER; }], ['herbalist', 'food', 'herb', (w) => { for (let k = 0; k < 8; k++) { w.terrain[at(C + 9, C + 1 + k)] = FOREST; w.amount[at(C + 9, C + 1 + k)] = 25; } }]]) {
    const w = flat(); set(w); const b = add(w, type, C + 4, C + 4), v = w.villagers[0]; w.villagers = [v]; w.reindex(); w.res[res] = 0; v.x = C + 2.5; v.y = C + 5.5; v.job = { kind, id: b.id, t: 0 };
    assert.ok(run(w, 20, () => v.working), type); const s = v.job.spot; assert.ok(s >= 0, type); assert.ok(Math.hypot((s % N) + 0.5 - v.x, ((s / N) | 0) + 0.5 - v.y) < 2, `${type} kaynağın başında`); assert.ok(run(w, 60, () => w.res[res] > 0), `${type} mal gelir`);
    w.phase = 'night'; assert.equal(w.workRect(v, { spot: s }, b), b);
  }
});
test('kaynağa ulaşılamazsa binanın yanında çalışır', () => {
  const w = flat(), q = lode(w, 'coal', C + 7, C + 5, 200), b = add(w, 'mine', C + 4, C + 4), v = w.villagers[0]; w.villagers = [v]; for (let y = -2; y < 3; y++) for (let x = -2; x < 3; x++) if (Math.max(Math.abs(x), Math.abs(y)) === 2 && !w.buildingAt(q.x + x, q.y + y)) w.terrain[at(q.x + x, q.y + y)] = WATER; w.mapWater(); w.reindex();
  w.res.coal = 0; v.x = C + 2.5; v.y = C + 5.5; v.job = { kind: 'stone', id: b.id, t: 0 }; assert.ok(run(w, 80, () => w.res.coal > 0));
});
test('cümleler: kaynak, mal, miktar; uzaktaysa yönü; kaya cevher vermez', () => {
  const w = flat(), b = { type: 'mine', x: C, y: C, w: 2, h: 2 }; lode(w, 'coal', C - 10, C, 260); assert.equal(w.farSource(b), 'Burada kaynak yok. Kömür yatağı 10 kare batıda.'); lode(w, 'salt', C + 3, C, 80); assert.equal(w.sourceLine(b), 'Tuz yatağı → Tuz. 80 birim kaldı.');
  w.terrain[at(5, 5)] = STONE; w.amount[at(5, 5)] = 60; assert.match(w.groundLine(5, 5), /60 taş.*cevher çıkmaz/); assert.equal(w.groundLine(6, 6), null);
});
