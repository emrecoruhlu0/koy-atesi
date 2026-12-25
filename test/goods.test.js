import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, EXTRA, STONE, WONDER, PRICES, USES, LODES, BUILDINGS, CRAFT } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x, C = N / 2;
const flat = () => { const w = new World(3); w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.lodes = []; w.age = 3; for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; } w.mapWater(); w.reindex(); return w; };
const add = (w, t, x, y) => { const b = w.addBuilding(t, x, y, true); w.reindex(); return b; };
const run = (w, s) => { for (let t = 0; t < s; t += 0.05) w.step(); };
const lode = (w, type, x, y, left = 50) => { const q = { type, x, y, left, name: LODES[type].name }; w.lodes.push(q); return q; };

test('yataklar: her haritada köyün yakınında cevher, kömür ve tuz var, tohumla aynı, kayda girer', () => {
  for (const map of ['valley', 'coast', 'islands', 'highland']) for (const seed of [1, 2, 3, 4]) { const w = new World(seed, 'normal', map);
    for (const k of ['ore', 'coal', 'salt', 'gem']) assert.ok(w.lodes.some((q) => q.type === k), `${map} ${seed} ${k}`);
    assert.deepEqual(new World(seed, 'normal', map).lodes, w.lodes); assert.deepEqual(World.load(w.save()).lodes, w.lodes); }
  const o = JSON.parse(new World(5).save()); delete o.lodes; for (const k of EXTRA) delete o.res[k]; const w = World.load(JSON.stringify(o)); assert.ok(w.lodes.length > 4); assert.equal(w.res.iron, 0);
  for (const k of EXTRA) assert.ok(PRICES[k] && USES.text[k] && Object.values(BUILDINGS).some((d) => d.gives?.includes(k)), k);
});
test('maden: yatağın yanına kurulur, malı depoya gelir, yatak tükenir', () => {
  const w = flat(); assert.match(w.canPlace('mine', C + 4, C + 4).reason, /yatağına/); const q = lode(w, 'gem', C + 6, C + 4, 2); assert.ok(w.canPlace('mine', C + 4, C + 4).ok);
  const b = add(w, 'mine', C + 4, C + 4); w.res.gem = 0; w.setPush(b, true); assert.equal(w.cropOf(b), 'gem'); run(w, 100);
  assert.equal(q.left, 0); assert.equal(w.res.gem, 2); assert.equal(w.lodeOf(b), null); assert.equal(w.pushJob(w.villagers[0]), null);
  const o = flat(), m = add(o, 'mine', C + 4, C + 4); lode(o, 'salt', C + 3, C + 4, 200); o.res.salt = 0; run(o, 100); assert.ok(o.res.salt > 0, 'azalan malı kendiliğinden kazarlar'); assert.equal(o.cropOf(m), 'salt');
});
test('dökümhane, ocak ve dokuma üretir', () => {
  for (const [t, k] of [['smelter', 'iron'], ['charcoal', 'coal'], ['weaver', 'cloth']]) { const w = flat(); const b = add(w, t, C + 4, C + 4); w.res[k] = 0; w.setPush(b, true); run(w, 60); assert.ok(w.res[k] > 0, t); assert.ok(w.res[CRAFT[t].use[0]] < 200); }
});
test('otacı: ormana kurulur, ağaç azaldıkça yavaşlar; arılık çiçekle zenginleşir', () => {
  const w = flat(); assert.match(w.canPlace('herbalist', C + 5, C).reason, /ağaç/); for (let y = C - 3; y < C + 3; y++) for (let x = C + 8; x < C + 11; x++) { w.terrain[at(x, y)] = FOREST; w.amount[at(x, y)] = 25; } w.reindex();
  assert.ok(w.canPlace('herbalist', C + 5, C).ok); const b = add(w, 'herbalist', C + 5, C), fast = w.goodsWork('herbalist', b).workTime; w.res.herb = 0; run(w, 60); assert.ok(w.res.herb > 0); w.terrain.fill(GRASS); assert.ok(w.goodsWork('herbalist', b).workTime > fast);
  const a = add(w, 'apiary', C - 6, C), few = w.honeyOf(a); for (let i = 0; i < 12; i++) w.bloom[at(C - 9 + i % 4, C + 3 + (i >> 2))] = 1; assert.ok(w.honeyOf(a) > few); w.day = 13; if (w.season.id === 'winter') assert.equal(w.honeyOf(a), 0);
});
test('malların işi: demir donatır, tuz yemeği korur, kömür ısıtır, ot hastaya, kumaş herkese', () => {
  const w = flat(), t = add(w, 'archer', C + 4, C + 4), v = w.villagers[0]; v.guard = 1; w.res.iron = 0.5; w.goodsDusk(); assert.equal(w.res.iron, 0); assert.equal(w.armedFx(t), USES.arms); assert.equal(w.armedFx(v), USES.arms); w.day++; assert.equal(w.armedFx(t), 1);
  const rot = (salt) => { const q = flat(); q.res.salt = salt; q.spoil(); return q.res.fish; }; assert.ok(rot(100) > rot(0));
  const c = flat(); c.res.coal = 2; assert.equal(c.coalHeat(10), 10 - 2 * USES.warm); assert.equal(c.res.coal, 0);
  const s = flat(), p = s.villagers[0]; p.sick = 3; const hp = p.hp; s.outbreak(); assert.equal(p.hp, hp); assert.equal(s.res.herb, 100 - USES.herb); s.res.herb = 0; p.dosed = 0; p.sick = 3; s.outbreak(); assert.ok(p.hp < hp);
  const k = flat(); for (; k.season.id !== 'winter'; k.day++); k.goodsDawn(); assert.ok(k.villagers.every((q) => k.clad(q)));
  const g = flat(), l = add(g, 'light', C + 4, C + 4); g.res.gem = 3; assert.ok(g.setGem(l).ok); assert.equal(g.res.gem, 0); assert.equal(g.setGem(l).ok, false);
  const h = flat(), m = flat(); h.res.honey = 0; for (const q of [h, m]) { q.morale = 40; q.dine(); } assert.equal(m.morale - h.morale, USES.sweet);
});

test('büyük eser: köylüler malı taşır, köyün payı kalır, aşama güç verir, yarım yük depoya döner', () => {
  const w = flat(), b = add(w, 'citadel', C + 5, C + 4); for (let i = 0; i < 4; i++) w.addBuilding('storage', C - 8 + i * 3, C - 6, true); w.reindex(); w.priority = { ...w.priority, food: 0, wood: 0, stone: 0, mana: 0 };
  assert.match(w.canPlace('citadel', C - 10, C + 4).reason, /zaten/); w.res.wood = w.res.stone = w.cap; let seen = 0; for (let t = 0; t < 80; t++) { run(w, 1); seen ||= w.villagers.some((v) => v.job?.haul); } assert.ok(seen);
  assert.ok(Object.values(b.given).reduce((s, n) => s + n, 0) > 50); assert.ok(w.wonderShare(b) > 0); const v = w.villagers.find((q) => q.job?.haul && q.carry); if (v) { const k = v.carry.res, n = w.res[k]; b.off = true; run(w, 15); assert.ok(w.res[k] >= n, 'yük geri döndü'); b.off = false; }
  const c = World.load(w.save()); assert.deepEqual(c.byId.get(b.id).given, b.given);
  w.res.wood = w.res.stone = w.cap * 0.3; for (const q of w.villagers) { q.job = null; q.carry = null; } w.res.iron = 0; assert.equal(w.haulJob(w.villagers[0]), null, 'köyün payına dokunmaz');
  assert.equal(w.wonderFx('citadel'), 1); w.raiseWonder(b); assert.equal(w.wonderFx('citadel'), 1.06); w.raiseWonder(b); w.raiseWonder(b); assert.equal(b.stage, 3); w.raiseWonder(b); assert.ok(w.wonderFx('citadel') > 1.2 && w.wonderFx('citadel') < 1.22); b.stage = WONDER.max; w.res.wood = w.res.stone = w.cap; assert.equal(w.haulJob(w.villagers[0]), null);
  const s = flat(), t = add(s, 'sunspire', C + 5, C + 4); t.stage = 3; s.wonderMap = null; s.corrupt.fill(1, 0, 200); s.wonderDawn(); assert.equal(s.corruptCount, 130); s.removeBuilding(t); assert.equal(s.wonderFx('sunspire'), 0);
});
test('bakım ve bolluk: yalnız fazlalık harcanır, bina onarılır, dolan malın işi geriye düşer', () => {
  const w = flat(), b = add(w, 'house', C + 5, C + 4); w.report = {}; b.lv = 3; b.hp = b.maxHp * 0.5; w.res.wood = w.res.stone = w.cap * 0.4; w.upkeep(); assert.equal(w.report.upkeep, undefined); w.res.wood = w.cap; w.upkeep(); assert.equal(w.res.wood, w.cap - 4); assert.ok(b.hp > b.maxHp * 0.6);
  assert.ok(w.glut('wood') > 1); w.res.wood = 0; assert.equal(w.glut('wood'), 1); assert.equal(w.glut('build'), 1);
});

test('yoldaki köylü sığınağından vazgeçmez; tüccar eserin eksik malını alır; ocak kömürü yığmaz', () => {
  const w = flat(), v = w.villagers[0], a = { x: 10, y: 10, w: 2, h: 2 }, b = { x: 20, y: 10, w: 2, h: 2 }; v.x = 19; v.y = 11; v.path = [1]; v.goal = '10,10'; assert.equal(w.headed(v, [a, b]), a); assert.equal(w.headed(v, [b]), b); v.path = null; assert.equal(w.headed(v, [a, b]), b);
  const t = add(w, 'citadel', C + 5, C + 4); add(w, 'market', C - 6, C + 4); w.res.iron = 0; w.res.gold = 500; assert.equal(w.wonderBuy(), false, 'önce bol mallar'); const n = w.wonderNeed(t); t.given = { stone: n.stone, wood: n.wood }; assert.ok(w.wonderBuy()); assert.ok(w.res.iron > 0 && w.res.gold < 500); w.res.gold = 10; w.res.iron = 0; assert.equal(w.wonderBuy(), false);
  const c = add(w, 'charcoal', C - 6, C - 6); w.res.wood = w.cap; w.res.coal = USES.stock * 2; assert.equal(w.craftBlock(c), 'ample'); c.push = true; assert.equal(w.craftBlock(c), null);
});

test('açık arazi: köyün çevresinde yer, koru ve ocak var', () => {
  for (const map of ['valley', 'coast', 'islands', 'highland']) for (const seed of [1, 2, 3, 4, 5]) { const w = new World(seed, 'normal', map), near = (t) => { let n = 0; for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (w.terrain[at(x, y)] === t && Math.hypot(x - C, y - C) < 14) n += t === GRASS ? 1 : w.amount[at(x, y)]; return n; };
    assert.ok(near(GRASS) > 270, `${map} ${seed} çayır ${near(GRASS)}`); assert.ok(near(FOREST) > 250, `${map} ${seed} odun ${near(FOREST)}`); assert.ok(near(STONE) > 250, `${map} ${seed} taş ${near(STONE)}`); }
});
