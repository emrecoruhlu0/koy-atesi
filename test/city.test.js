// Şehirleşme: mahalle değeri, ev sınıfı, su şebekesi, rütbe, kararlar, imar alanları.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, BUILDINGS, CLASSES, CITY, RANKS_CITY, LAWS, ZONE, WORTH } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x;
const flat = () => { const w = new World(3); w.age = 3; w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road', 'amount']) w[k].fill(0); w.fogLeft = 0; for (const k of ['sights', 'places', 'ruins', 'enemies', 'lodes', 'spawnQueue', 'wild']) w[k] = []; for (const k in w.res) w.res[k] = 200; w.cores.forEach((c) => { c.x = 1; c.y = 1; }); w.mapWater(); w.reindex(); return w; };
const add = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; };
const road = (w, x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) w.road[at(x, y)] = 1; w.pipeCache = null; };
const live = (w, b, n = 3) => { w.villagers.slice(0, n).forEach((v) => { v.home = b.id; }); };

test('mahalle değeri: hizmet ve park artırır, kazan düşürür, uzaktaki saymaz', () => {
  const w = flat(), h = add(w, 'house', 10, 10), v0 = w.worthOf(h).v; add(w, 'park', 14, 10); const v1 = w.worthOf(h).v; assert.ok(v1 > v0 + 2); add(w, 'boiler', 6, 10); assert.ok(w.worthOf(h).v < v1 - 2); add(w, 'theatre', 50, 50); assert.ok(!w.worthOf(h).list.some((q) => q[0] === 'Tiyatro'));
  add(w, 'park', 10, 14); add(w, 'park', 5, 14); add(w, 'park', 14, 14); assert.ok(w.worthOf(h).list.find((q) => q[0] === 'Park')[1] <= WORTH.park[0] * CITY.same); assert.equal(w.worthMap().length, N * N); for (const t in WORTH) assert.ok(BUILDINGS[t], t);
});
test('ev sınıfı: belediyesiz yükselmez, istekler tamamlanınca yükselir, eksik kalınca iner', () => {
  const w = flat(), h = add(w, 'house', 10, 10); live(w, h); w.table = { kinds: 3 }; add(w, 'well', 13, 10); add(w, 'market', 14, 14); add(w, 'park', 10, 14); for (let i = 0; i < 3; i++) w.classDawn(); assert.equal(w.classOf(h), 0);
  add(w, 'townhall', 20, 10); const room = w.housing, tax = w.taxHeads(), wood = w.res.wood; for (let i = 0; i < CITY.up; i++) w.classDawn(); assert.equal(w.classOf(h), 1); assert.equal(w.housing, room + CLASSES[1].room); assert.ok(w.taxHeads() > tax); assert.equal(w.res.wood, wood - 20); assert.ok(w.homeFx(w.villagers[0]) > 1);
  w.buildings = w.buildings.filter((b) => b.type !== 'market'); w.reindex(); for (let i = 0; i < CITY.down; i++) w.classDawn(); assert.equal(w.classOf(h), 0); assert.equal(World.load(w.save()).city.rank, w.city.rank);
});
test('su şebekesi yolları izler; elektrikli kule çok eve yeter', () => {
  const w = flat(), t = add(w, 'watertower', 5, 20), near = add(w, 'house', 20, 21), off = add(w, 'house', 20, 40); assert.equal(w.piped(near), false); road(w, 7, 20, 30, 20); assert.equal(w.piped(near), true); assert.equal(w.piped(off), false);
  for (let i = 0; i < 7; i++) add(w, 'house', 9 + i * 3, 17 + (i === 4 ? 0 : 0) + 1); w.pipeCache = null; assert.equal(w.pipes.of.get(t.id).length, CITY.hand); t.pw = 1; w.pipeCache = null; assert.ok(w.pipes.of.get(t.id).length > CITY.hand); assert.ok(w.pipes.byHome.size <= CITY.homes);
});
test('rütbe: hedefler dolunca bir kez yükselir ve düşmez', () => {
  const w = flat(); w.day = 5; assert.equal(w.rankName, 'Oba'); while (w.villagers.length < RANKS_CITY[1].pop) w.addVillager(); w.watchRank(); assert.equal(w.city.rank, 0); add(w, 'library', 10, 10); w.watchRank(); assert.equal(w.rankName, 'Köy'); w.villagers.length = 5; w.watchRank(); assert.equal(w.city.rank, 1); w.city.rank = RANKS_CITY.length - 1; assert.equal(w.rankGoals(), null);
});
test('kararlar: hak sayılı, ücretli, altın yetmezse işlemez', () => {
  const w = flat(); assert.equal(w.setLaw('watch').ok, false); add(w, 'townhall', 20, 10); assert.ok(w.setLaw('study').ok); assert.equal(w.setLaw('watch').ok, false); const p = w.lorePace(); w.city.laws = []; assert.ok(p > w.lorePace()); w.setLaw('study'); w.res.gold = 50; w.cityDawn(); assert.equal(w.res.gold, 50 - LAWS.study.cost); w.res.gold = 2; w.cityDawn(); assert.equal(w.law('study'), false); assert.equal(w.res.gold, 0);
  for (const id in LAWS) { const q = flat(); add(q, 'townhall', 20, 10); assert.ok(q.setLaw(id).ok); assert.equal(q.law(id), true, id); q.cityDawn(); }
});
test('imar: buluş ister; konut alanında ev kurulur, yeşil alanda ağaç kesilmez', () => {
  const w = flat(); assert.match(w.paintZone(1, 5, 5, 15, 15).reason, /İmar/); w.learn('zoning'); const r = w.paintZone(ZONE.home, 5, 5, 16, 16); assert.equal(r.n, 144); while (w.villagers.length < w.housing) w.addVillager(); w.phase = 'day'; const n = w.buildings.length; w.zoneBuild(); assert.equal(w.buildings.length, n + 1); const b = w.buildings.at(-1); assert.equal(b.type, 'house'); assert.equal(w.zoneAt(b), ZONE.home);
  w.finish?.(b); b.built = true; for (let i = 0; i < 4; i++) { while (w.villagers.length < w.housing) w.addVillager(); w.zoneBuild(); w.buildings.at(-1).built = true; } const hs = w.buildings.filter((q) => q.type === 'house'); for (const p of hs) for (const q of hs) if (p !== q) assert.ok(Math.max(Math.abs(p.x - q.x), Math.abs(p.y - q.y)) >= 3, 'arada sokak kalır');
  assert.equal(w.paintZone(ZONE.home, 5, 5, 16, 16).off, true); assert.equal(w.zone.some(Boolean), false); w.paintZone(ZONE.green, 30, 5, 36, 11); for (let d = 0; d < 6; d++) { w.day = d + 1; w.greenDawn(); } assert.ok([...w.zone].filter((z, i) => z && w.terrain[i] === FOREST).length > 5); const q = World.load(w.save()); assert.deepEqual([...q.zone], [...w.zone]);
});
test('tulumbacı yangını söndürür, hamam ve şebeke hastalığı azaltır', () => {
  const w = flat(), h = add(w, 'house', 10, 10); live(w, h); const v = w.villagers[0]; v.hungry = 1; w.day = 9; const r = w.riskOf(v); add(w, 'bath', 14, 10); assert.ok(w.riskOf(v) < r); add(w, 'firehouse', 16, 14); w.ignite(h); assert.ok(h.fire > 0); for (let i = 0; i < 80 && h.fire > 0; i++) w.cityTick(); assert.ok(!(h.fire > 0));
});
test('yatırımlar altını işe çevirir, bedelleri artar', async () => {
  const { FUNDS, FUND, TECHS } = await import('../public/src/sim/data.js'); const w = flat(); w.addBuilding('townhall', w.center.x + 8, w.center.y - 8, true); w.reindex(); w.res.gold = 5000; assert.match(w.canFund('fair').reason, /Şehir/); w.city.rank = 3;
  assert.equal(w.canFund('scholar').ok, false); w.tech.active = 'tools'; w.tech.progress = 0; const gold = w.res.gold; assert.ok(w.fund('scholar').ok); assert.ok(Math.abs(w.tech.progress - TECHS.tools.work * FUND.scholar) < 0.01); assert.equal(w.res.gold, gold - FUNDS.scholar.cost); assert.ok(w.fundCost('scholar') > FUNDS.scholar.cost);
  const d = w.damageOf('archer'); assert.ok(w.fund('arms').ok); assert.ok(w.damageOf('archer') > d); assert.equal(w.canFund('arms').ok, false);
  const g = w.cityGuests(); assert.ok(w.fund('fair').ok); assert.equal(w.cityGuests(), g + FUND.guests); w.res.iron = 0; assert.ok(w.fund('bulk').ok); assert.equal(w.res.iron, 40);
  w.addBuilding('house', w.center.x - 8, w.center.y - 8, true); w.reindex(); const b = w.bloom.reduce((s, n) => s + (n ? 1 : 0), 0); assert.ok(w.fund('plant').ok); assert.ok(w.bloom.reduce((s, n) => s + (n ? 1 : 0), 0) > b);
});
