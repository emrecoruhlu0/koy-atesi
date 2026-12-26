import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS, STREET } from '../public/src/sim/data.js';

function town(cls = 3) {
  const w = new World(5); w.terrain.fill(GRASS); w.fog.fill(0); w.corrupt.fill(0); w.hill.fill(0); w.reed.fill(0); w.enemies = []; for (const k of Object.keys(w.res)) w.res[k] = 150; w.age = 5; const c = w.center;
  w.tech.done.push('paving', 'asphalt', 'bicycle', 'automobile'); const h = w.addBuilding('house', c.x - 9, c.y + 6, true); h.cls = cls; w.reindex(); const v = w.villagers.find((o) => !w.isChild(o)); v.home = h.id; v.guard = false; v.x = c.x - 6.5; v.y = c.y + 10.5; return { w, v, h, i: Math.floor(v.y) * w.size + Math.floor(v.x) };
}
test('cadde taş yolun üstüne çekilir, yol caddenin üstüne çekilmez, yıkılır ve kayda girer', () => {
  const { w } = town(), c = w.center, x = c.x - 8, y = c.y + 11, i = y * w.size + x; assert.ok(w.place('road', x, y).ok); assert.equal(w.road[i], 1); const block = w.res.block; assert.ok(w.place('avenue', x, y).ok); assert.equal(w.road[i], 2); assert.equal(w.res.block, block - 1);
  assert.equal(w.canPlace('road', x, y).ok, false); assert.equal(w.canPlace('avenue', x, y).ok, false); assert.equal(w.walkCost(i), STREET.cost); assert.equal(World.load(w.save()).road[i], 2); assert.ok(w.demolish(x, y)); assert.equal(w.road[i], 0);
});
test('konakta oturan caddede otomobil, yolda bisiklet kullanır; köylü evi kullanmaz', () => {
  const { w, v, h, i } = town(); assert.equal(w.wheels(v), null); w.road[i] = 1; assert.equal(w.wheels(v), 'bike'); w.road[i] = 2; assert.equal(w.wheels(v), 'car'); w.streetTick(); assert.ok(w.wheelPace(v) > STREET.bike); h.cls = 1; assert.equal(w.wheels(v), 'bike'); h.cls = 0; assert.equal(w.wheels(v), null);
});
test('trafik yavaşlatır, yakıt bitince otomobil garajda kalır', () => {
  const { w, v, h, i } = town(); w.road[i] = 2; w.streetTick(); const free = w.wheelPace(v), more = w.villagers.filter((o) => o !== v && !w.isChild(o)).slice(0, 3); for (const o of more) { o.home = h.id; o.guard = false; o.x = v.x; o.y = v.y; } w.streetTick(); assert.ok(w.wheelPace(v) < free); w.res.oil = 0;
  const coal = w.res.coal; w.streetDawn(); assert.ok(w.res.coal < coal); w.res.coal = 0; w.streetDawn(); assert.equal(w.ownsWheels(v), 'bike');
});
test('caddeye bakan ev değerlenir', () => { const { w, h } = town(), a = w.worthOf(h).v; w.road[(h.y + h.h) * w.size + h.x] = 2; assert.ok(w.worthOf(h).v >= a + STREET.worth - 0.01); });
