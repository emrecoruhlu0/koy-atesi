import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, STONE, WATER, TUNNEL } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x, C = N / 2;
const flat = () => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.lodes = []; for (const k in w.res) w.res[k] = 200; w.mapWater(); w.reindex(); return w; };
const mouth = (w, x, y) => { const r = w.place('tunnel', x, y); assert.ok(r.ok, r.reason); w.finish(r.building); return r.building; };
const wall = (w, X) => { for (let y = 0; y < N; y++) for (let x = X; x < X + 3; x++) w.terrain[at(x, y)] = STONE; w.reindex(); };
const go = (w, v, rect, s = 60) => { let under = 0; for (let t = 0; t < s; t += 0.05) { if (v.tun) { w.crawl(v, 0.05); under++; } else if (w.goTo(v, rect, 0.05) === 'there') return { t, under }; } return null; };

test('tünel: kayanın iki yanını bağlar, köylü altından geçer', () => {
  const w = flat(), X = C + 6, Y = C + 5; wall(w, X); const v = w.villagers[0], goal = { x: X + 8, y: Y, w: 1, h: 1 }; v.x = X - 4.5; v.y = Y + 0.5; v.path = null; assert.equal(w.canReach(v, goal), false);
  const a = mouth(w, X - 2, Y); assert.equal(w.mateOf(a), null); w.res.stone = w.res.wood = 200; assert.equal(w.canReach(v, goal), false); const b = mouth(w, X + 4, Y); assert.equal(w.mateOf(a), b); assert.equal(w.mateOf(b), a);
  assert.ok(w.canReach(v, goal)); const r = go(w, v, goal); assert.ok(r && r.under > 5, 'yer altından geçti'); assert.equal(v.inside, 0); assert.equal(v.tun, 0); assert.ok(v.x > X + 3);
  const c = World.load(w.save()); assert.ok(c.mateOf(c.byId.get(a.id))); assert.ok(c.canReach(c.villagers[0], { x: X - 5, y: Y, w: 1, h: 1 }));
  w.removeBuilding(b); assert.equal(w.mateOf(a), null); assert.equal(w.canReach(v, { x: X - 6, y: Y, w: 1, h: 1 }), false);
});
test('tünel: kısa yol varken kullanılmaz, uzak ya da su altı bağlanmaz', () => {
  const w = flat(), a = mouth(w, C + 4, C + 6); assert.equal(w.tunnelFor(C + 5, C + 6), null, 'bitişik'); assert.equal(w.tunnelFor(C + 4 + TUNNEL.reach + 1, C + 6), null, 'uzak'); assert.equal(w.tunnelFor(C + 10, C + 6), a);
  for (let y = 0; y < N; y++) w.terrain[at(C + 7, y)] = WATER; assert.equal(w.tunnelFor(C + 10, C + 6), null, 'su'); w.terrain.fill(GRASS); w.reindex(); w.res.stone = w.res.wood = 200; mouth(w, C + 10, C + 6);
  const v = w.villagers[0]; v.x = C + 4.5; v.y = C + 12.5; v.path = null; assert.equal(go(w, v, { x: C + 10, y: C + 13, w: 1, h: 1 }).under, 0);
});
test('tünel: çıkış yıkılınca yer altındaki köylü yüzeye çıkar, düşman yolu değişmez', () => {
  const w = flat(), X = C + 6; wall(w, X); const a = mouth(w, X - 2, C); w.res.stone = w.res.wood = 200; const b = mouth(w, X + 4, C), v = w.villagers[0]; v.x = a.x + 0.5; v.y = a.y + 0.5; v.path = null;
  while (!v.tun) w.goTo(v, { x: X + 8, y: C, w: 1, h: 1 }, 0.05); w.crawl(v, 0.05); w.removeBuilding(b); w.updateVillager(v, 0.05); assert.equal(v.tun, 0); assert.equal(v.inside, 0); assert.ok(w.walkCost(at(Math.floor(v.x), Math.floor(v.y))) < Infinity);
  assert.equal(w.siegeCost(at(X, C)), Infinity); assert.ok(w.siegeCost(at(a.x, a.y)) > 3);
});
test('tünel: at, köpek ve konuk tünele girmez', () => {
  const w = flat(), X = C + 6; wall(w, X); mouth(w, X - 2, C); w.res.stone = w.res.wood = 200; mouth(w, X + 4, C);
  const h = { id: 9999, x: X - 4.5, y: C + 0.5 }, goal = { x: X + 8, y: C, w: 1, h: 1 }; for (let i = 0; i < 100; i++) { assert.equal(w.walk(h, goal, 2, 0.05), 'blocked'); assert.ok(!h.tun); }
  w.removeBuilding(w.buildings.find((b) => b.type === 'tunnel')); h.lost = 0; assert.equal(w.walk(h, { x: X - 4, y: C + 8, w: 1, h: 1 }, 2, 0.05), 'going');
});
test('tünel: kayanın ardındaki düşman için tünele girilmez', () => {
  const w = flat(), X = C + 6, Y = C + 5; wall(w, X); mouth(w, X - 2, Y); w.res.stone = w.res.wood = 200; mouth(w, X + 4, Y);
  const v = w.villagers[0], p = { x: X - 2, y: Y }; v.x = X - 2.5; v.y = Y + 0.5; v.path = null; w.enemies = [{ id: 9998, x: X + 5.5, y: Y + 0.5, hp: 10 }];
  for (let i = 0; i < 40; i++) { w.fight(v, p, 12, 0.05); assert.ok(!v.tun); } assert.ok(v.hold > w.now); assert.ok(w.canReach(v, { x: X + 8, y: Y, w: 1, h: 1 }));
});
test('tünel: binici atıyla birlikte geçer', () => {
  const w = flat(), X = C + 6, Y = C + 5; wall(w, X); mouth(w, X - 2, Y); w.res.stone = w.res.wood = 200; const b = mouth(w, X + 4, Y), s = w.addBuilding('stable', C - 8, C - 8, true); w.reindex();
  const v = w.villagers[0], h = { id: 9997, name: 'Yel', home: s.id, rider: v.id, up: true, in: false, x: 0, y: 0, coat: 0, born: -99, fed: true }; w.horses = [h]; if (!w.canRide(h)) h.tame = 1; v.mount = h.id; v.x = X - 1.5; v.y = Y + 0.5; v.path = null;
  assert.ok(w.canRide(h)); let under = 0; for (let i = 0; i < 400 && v.x < X + 5; i++) { if (v.tun) { w.crawl(v, 0.05); under++; } else w.goTo(v, { x: X + 9, y: Y, w: 1, h: 1 }, 0.05); w.updateHorse(h, 0.05); }
  assert.ok(under > 3); assert.equal(v.mount, h.id); assert.ok(h.up && Math.abs(h.x - v.x) < 0.01 && h.x > b.x);
});
