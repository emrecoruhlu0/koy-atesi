// Büyük havzalar, katmanlar, ocak türleri, kuyu güvenliği, petrol, barut ve çağ bedelleri.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, BASINS, PIT, BUILDINGS, TECHS, VEHICLES, PRICES, MINE_GOODS, EXTRA, FUEL, PIT_COSTS } from '../public/src/sim/data.js';

function field(type = 'ore', lay = [30, 60, 90]) {
  const w = new World(5), c = w.center; w.terrain.fill(GRASS); for (const k of ['fog', 'corrupt', 'hill', 'reed']) w[k].fill(0); w.fogLeft = 0; w.enemies = []; w.ruins = []; w.sights = []; w.age = 5; w.tech.done.push('petroleum'); for (const k of Object.keys(w.res)) w.res[k] = 100;
  const x = c.x + 9, y = c.y; w.lodes = [{ type, x, y, tiles: [0, 1, 2, 3].map((k) => y * w.size + x + k), lay: [...lay], full: [...lay], left: lay.reduce((a, b) => a + b), name: BASINS[type].name }]; w.reindex(); return { w, q: w.lodes[0], x, y };
}
const pit = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; };

test('her tohumda her madenin havzası var, kayıt korur, eski kayda eklenir', () => {
  for (const map of ['valley', 'highland']) for (let s = 1; s < 13; s++) { const w = new World(s, 'normal', map); for (const k of Object.keys(BASINS)) { const q = w.lodes.find((l) => l.tiles && l.type === k); assert.ok(q, `${map} ${s} ${k}`); assert.ok(q.tiles.length >= BASINS[k].size * 0.3); } }
  const w = new World(4), s = w.save(); assert.deepEqual(World.load(s).lodes, w.lodes); const o = JSON.parse(s); o.lodes = o.lodes.filter((q) => !q.tiles); delete o.basins; for (const k of MINE_GOODS) delete o.res[k]; const old = World.load(JSON.stringify(o)); assert.ok(old.lodes.filter((q) => q.tiles).length >= 6); assert.equal(old.res.copper, 0);
});
test('Maden üst katmanda kalır, Kuyu Ocağı iner, en derini Derin Ocak ister', () => {
  const { w, q, x, y } = field(), m = pit(w, 'mine', x, y + 1); assert.equal(w.layerOf(q, m), 0); while (w.digLode({}, m, 5)); assert.deepEqual(q.lay, [0, 60, 90]); assert.equal(w.lodeOf(m), null); assert.match(w.pitLines(m).join(), /Kuyu Ocağı/);
  const k = pit(w, 'shaft', x + 2, y + 1); w.tech.done.push('ventilation'); assert.equal(w.layerOf(q, k), 1); while (w.digLode({}, k, 5)) k.digs = 99; assert.equal(q.lay[1], 0); assert.equal(q.lay[2], 90); w.tech.done.push('deepmine'); assert.equal(w.layerOf(q, k), 2); assert.equal(q.left, 90);
});
test('Açık Ocak ve kuyu yalnız havzaya kurulur, Açık Ocak hızlıdır', () => {
  const { w, x, y } = field(), m = pit(w, 'mine', x, y + 1), o = pit(w, 'openpit', x, y - 4); assert.ok(w.goodsWork('openpit', o).workTime < w.goodsWork('mine', m).workTime / 1.4);
  w.lodes = [{ type: 'ore', x: x + 1, y: y + 9, left: 50, name: 'Küçük' }]; w.tech.done.push('geology', 'openpit'); assert.match(w.goodsIssue(BUILDINGS.openpit, x + 1, y + 10), /havza/); assert.equal(w.goodsIssue(BUILDINGS.mine, x + 1, y + 10), null);
});
test('tanınmayan damar kazılmaz, çağ gelince açılır', () => { const { w, q, x, y } = field('copper'); w.age = 1; assert.ok(!w.knowsLode(q)); assert.equal(w.lodeName(q), 'Bilinmeyen damar'); assert.match(w.goodsIssue(BUILDINGS.mine, x, y + 1), /tanımıyor/); w.age = 2; assert.equal(w.goodsIssue(BUILDINGS.mine, x, y + 1), null); });
test('petrolü yalnız Petrol Kulesi çeker', () => {
  const { w, x, y } = field('oil'), m = pit(w, 'mine', x, y + 1), d = pit(w, 'derrick', x + 2, y + 1); assert.equal(w.lodeOf(m), null); assert.equal(w.lodeOf(d).type, 'oil'); w.res.oil = 0; d.pw = 1; for (let i = 0; i < 40; i++) w.runDerrick(d, 1); assert.ok(w.res.oil >= 12); assert.ok(w.needOf(d) > 0);
  const { w: o, x: a, y: b } = field('ore'); assert.match(o.goodsIssue(BUILDINGS.derrick, a, b + 1), /Petrol/);
});
test('kuyu: destek tahtası azalır, tahta yoksa risk artar, kaza öldürmez ve ocağı kapatır', () => {
  const { w, q, x, y } = field('coal', [0, 60, 90]), b = pit(w, 'shaft', x, y + 1); w.day = 4; b.digDay = 3; w.mineDawn(); assert.equal(w.res.plank, 99); const r = w.shaftRisk(b); w.res.plank = 0; w.mineDawn(); assert.equal(b.bare, true); assert.ok(Math.abs(w.shaftRisk(b) - r * PIT.bare) < 1e-9);
  const v = w.villagers[0]; v.job = { kind: 'stone', id: b.id }; const real = w.shaftRisk; w.shaftRisk = () => 1; for (let i = 0; i < PIT.after; i++) w.digLode({}, b, 3); w.shaftRisk = real; assert.ok(v.hp >= PIT.least); assert.ok(!v.job); assert.ok(b.shut > w.day); w.day = b.shut; w.mineDawn(); assert.equal(b.shut, undefined); assert.ok(q.left > 100);
  w.tech.done.push('ventilation'); b.bare = false; assert.ok(w.shaftRisk(b) < r);
});
test('motorlar önce petrol yakar, kükürt topları doldurur', () => {
  const { w, x, y } = field(); assert.ok(w.motorFuel(4)); assert.equal(w.res.oil, 100 - 4 / FUEL.oil); assert.equal(w.res.coal, 100); w.res.oil = 0; assert.ok(w.motorFuel(4)); assert.equal(w.res.coal, 96); w.res.coal = 0; assert.ok(!w.motorFuel(4));
  const c = pit(w, 'cannon', x, y + 4); w.powderDusk(); assert.equal(w.powderFx(c), FUEL.powder); assert.equal(w.res.sulfur, 100 - FUEL.dose);
});
test('madenciler havzayı kendiliğinden kazar, Çelikhane çelik döker', () => {
  const { w, q, x, y } = field('copper', [300, 0, 0]); pit(w, 'openpit', x, y + 1); w.res.copper = 0; w.phase = 'day'; w.clock = 0; w.res.food = w.res.bread = 150; for (const v of w.villagers) v.born = -9; for (let i = 0; i < 2600 && !w.res.copper; i++) w.step(); assert.ok(w.res.copper > 0); assert.ok(q.left < 300);
  const s = pit(w, 'steelworks', w.center.x - 9, w.center.y); assert.equal(w.craftBlock(s), null);
});
test('çağ bedelleri: her yeni mal gerekli, kaldırılan mal kalmaz, fiyatı var', () => {
  const all = [...Object.values(BUILDINGS), ...Object.values(TECHS), ...Object.values(VEHICLES)]; for (const k of MINE_GOODS) { assert.ok(all.filter((d) => d.cost?.[k]).length >= 3, k); assert.ok(PRICES[k] && EXTRA.includes(k)); }
  assert.equal(TECHS.computing.cost.gem, undefined); for (const [id, c] of Object.entries(PIT_COSTS.techs)) for (const [k, n] of Object.entries(c)) assert.equal(TECHS[id].cost[k] ?? 0, n);
  for (const d of all) for (const k of Object.keys(d.cost ?? {})) assert.ok(k === 'gold' || PRICES[k], k);
});
