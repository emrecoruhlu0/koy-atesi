import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS, SIGHTSEE, BUILDINGS, TOUR, TIME } from '../public/src/sim/data.js';

function town(seed = 5, hotel = true) {
  const w = new World(seed); w.terrain.fill(GRASS); w.fog.fill(0); w.corrupt.fill(0); w.hill.fill(0); w.reed.fill(0); w.stream?.fill?.(0); w.enemies = []; w.wild = []; for (const k of Object.keys(w.res)) w.res[k] = 100; w.age = 5; const c = w.center;
  w.addBuilding('townhall', c.x + 6, c.y - 7, true); if (hotel) w.addBuilding('hotel', c.x - 6, c.y - 6, true); for (const [t, x, y] of [['park', 6, 5], ['theatre', -8, 5], ['bath', 0, 7], ['monument', 0, -7], ['market', 10, 1], ['tavern', -10, 0]]) w.addBuilding(t, c.x + x, c.y + y, true); w.reindex(); w.field = null; w.regions = null; return w;
}
test('otelsiz turist gelmez, otelle gelir ve gezip altın bırakır', () => {
  const a = town(5, false); a.tourDawn(); assert.equal(a.tourists.length, 0);
  const w = town(); w.tourDawn(); assert.ok(w.tourists.length > 0 && w.tourists.length <= w.beds()); const gold = w.res.gold; w.res.gold = 0; for (let i = 0; i < 2400 && w.phase === 'day'; i++) { w.quota = null; w.updateTourists(0.05); w.now; w.clock += 0.05; if (w.clock > TIME.day - TOUR.home - 5) break; }
  assert.ok(w.res.gold > 0, 'altın geldi'); assert.equal(w.city.earn, w.res.gold); assert.ok(w.tourists.some((t) => t.seen.length)); assert.ok(gold >= 0);
});
test('akşam otele çekilir, sabah ünü değiştirip gider', () => {
  const w = town(6); w.tourDawn(); for (const t of w.tourists) t.wait = 0.01; w.clock = TIME.day - 5; for (let i = 0; i < 1500; i++) w.updateTourists(0.05); assert.ok(w.tourists.every((t) => t.bed && t.hide)); for (const t of w.tourists) t.seen = [1, 2, 3, 4, 5]; const f = w.fame; w.lastLosses = 0; w.tourDawn(); assert.ok(w.fame > f); for (const t of w.tourists) t.seen = []; const g = w.fame; w.tourDawn(); assert.ok(w.fame < g);
});
test('havaalanı daha çok turist getirir; turistler kayda girer', () => { const w = town(7), n = w.tourWish(); w.addBuilding('airport', w.center.x + 12, w.center.y + 8, true); w.reindex(); assert.equal(w.tourWish(), n + TOUR.air); w.tourDawn(); const q = World.load(w.save()); assert.equal(q.tourists.length, w.tourists.length); });
test('gezilecek yer adları gerçek binalar', () => { for (const t of Object.keys(SIGHTSEE)) assert.ok(BUILDINGS[t], t); });
test('postane yurt takasını, havaalanı pazar satışını artırır', async () => {
  const { ROUTE, ALLIES } = await import('../public/src/sim/data.js'); const w = town(8), id = w.allies[0].id, l = { kind: 'cart', load: {} }, run = () => { l.load = {}; l.traded = -1; w.allies[0].bond = 50; w.res[ALLIES[id].likes] = 500; w.canBarter = () => true; w.barterStop(l, { id, x: 5, y: 5 }); return l.load[ALLIES[id].gives]; };
  const a = run(); w.addBuilding('post', w.center.x + 14, w.center.y + 6, true); w.reindex(); assert.equal(run(), Math.round(a * ROUTE.post));
  const p = w.price('gem').sell; w.addBuilding('airport', w.center.x - 16, w.center.y + 8, true); w.reindex(); assert.ok(w.price('gem').sell >= p); assert.ok(w.price('gem').sell > p || p < 10);
});
