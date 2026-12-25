// Gece vardiyası, kurutma, evler, köy ateşi, tahıl ve çiçekler.
import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, TIME, NIGHT, HEARTH, GRAINS, GRAIN, BLOOM, FOODS, SCHOOL, FAMILY, SIZES, setSize } from '../public/src/sim/data.js';

const flat = () => {
  const w = new World(3); for (const k in w.res) w.res[k] = 150;
  w.river = null; w.terrain.fill(GRASS); w.amount.fill(0); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.horses = [];
  w.corrupt.fill(0); w.mapWater(); w.markLairs(); w.reindex(); w.forecast.list = []; return w;
};
const instant = (w, type, x, y) => { const r = w.place(type, x, y); assert.ok(r.ok, `${type}: ${r.reason}`); if (r.building) { r.building.hp = r.building.maxHp; w.finish(r.building); } return r.building; };
const run = (w, s) => { for (let t = 0; t < s; t += DT) { w.forecast.list = []; w.step(); } };
const only = (w, k) => { for (const j in w.priority) w.priority[j] = j === k ? 3 : 0; };
const toNight = (w) => { w.phase = 'dusk'; w.clock = TIME.day + TIME.dusk - 0.1; run(w, 1); assert.equal(w.phase, 'night'); };

test('gece vardiyası: yarısı aydınlıkta çalışır, sabaha karşı herkes yatar', () => {
  const w = flat(), b = instant(w, 'dryer', 28, 27); w.res.meat = 90; w.res.jerky = 0; w.res.veg = 0; only(w, 'craft');
  toNight(w); let worked = 0;
  while (w.phaseLeft > NIGHT.sleep) { run(w, 1); worked += w.villagers.filter((v) => v.working).length; assert.ok(w.villagers.filter((v) => v.working).every((v) => !w.isChild(v) && !v.guard)); }
  assert.ok(worked > 10 && w.res.jerky > 0, `${worked} ${w.res.jerky}`);
  run(w, NIGHT.sleep - 3);
  assert.ok(w.villagers.every((v) => v.inside || v.guard), 'herkes yattı');
  run(w, 5); assert.equal(w.phase, 'day'); assert.ok(w.report.night.jerky > 0); assert.ok(b.built);
});
test('uyku düzeninde kimse çıkmaz; büyük gecede vardiya yoktur', () => {
  const w = flat(); instant(w, 'dryer', 28, 27); only(w, 'craft'); w.setVigil(0); toNight(w); run(w, 20);
  assert.equal(w.res.jerky, 150); assert.ok(w.villagers.every((v) => !v.working));
  const g = flat(); g.isGreat = () => true; g.setVigil(2); g.phase = 'night'; assert.ok(g.villagers.every((v) => !g.onVigil(v)));
});
test('karanlıktaki iş gece yapılmaz, fener dikilince yapılır', () => {
  const w = flat(), b = instant(w, 'sawmill', 48, 48); w.setVigil(2); only(w, 'wood');
  w.terrain[at(40, 32)] = FOREST; w.amount[at(40, 32)] = 25; w.reindex(); w.phase = 'night'; w.clock = TIME.day + TIME.dusk + 5; w.res.wood = 0;
  const v = w.villagers[0]; assert.ok(w.nightSpot({ kind: 'craft', id: b.id }), 'atölyenin kapısında fener var');
  w.terrain[at(46, 20)] = FOREST; assert.ok(!w.nightSpot({ kind: 'wood', tile: at(46, 20) })); w.terrain[at(46, 20)] = GRASS;
  w.res.wood = 50; instant(w, 'lantern', 46, 22); assert.ok(w.nightSpot({ kind: 'wood', tile: at(46, 20) })); assert.ok(v);
});
const at = (x, y) => y * N + x;
test('herkes çalışınca moral düşer ve yorgunluk kalır', () => {
  const w = flat(); w.setVigil(2); w.stats.night = {}; for (const v of w.villagers) v.late = NIGHT.limit + 1; w.report = {}; const m = (w.morale = 50); w.nightDawn();
  assert.ok(w.morale < m); assert.ok(w.villagers.every((v) => v.tired)); w.setVigil(1); w.nightDawn(); assert.ok(w.villagers.every((v) => !v.tired));
});
test('sergi et yoksa sebze kurutur; kurutulan bozulmaz ve doyurur', () => {
  const w = flat(), b = instant(w, 'dryer', 28, 27); w.res.meat = 0; assert.equal(w.shopRecipe(b).make[0], 'dried'); w.res.meat = 9; assert.equal(w.shopRecipe(b).make[0], 'jerky');
  for (const k of ['jerky', 'dried']) { assert.equal(FOODS[k].spoil, 0); assert.equal(w.mealsOf(k), 150); }
  for (const k in FOODS) w.res[k] = 0; w.res.jerky = 100; w.dine(); assert.ok(w.res.jerky < 100); assert.ok(!w.table.hungry);
});
test('köy ateşi beş seviyeye çıkar, çağ ister ve köyü büyütür', () => {
  const w = flat(), c = w.center, h = w.housing, cap = w.cap, hp = c.maxHp, r = w.reachOf(c); for (const k in w.res) w.res[k] = 900;
  assert.ok(w.upgrade(c).ok); only(w, 'build'); run(w, 60); assert.equal(c.lv, 2);
  assert.ok(w.housing > h && w.cap > cap && c.maxHp > hp && w.reachOf(c) > r && w.damageOf('center', 2) > w.damageOf('center'));
  assert.equal(w.canUpgrade(c).ok, false, 'çağ ister'); w.age = 3; for (let i = 3; i <= HEARTH.max; i++) { for (const k in w.res) w.res[k] = 900; assert.ok(w.canUpgrade(c).ok); w.levelUp(c); }
  assert.equal(w.canUpgrade(c).ok, false); assert.equal(c.lv, HEARTH.max);
  const o = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(o.center.lv, HEARTH.max); assert.equal(o.cap, w.cap);
});
test('evde yaşayanlar: eşler bir evde, kapasite aşılmaz, yıkılan evin halkı taşınır', () => {
  const w = flat(), a = instant(w, 'house', 28, 26), b = instant(w, 'house', 38, 26); for (let i = 0; i < 6; i++) w.addVillager();
  const [p, q] = w.villagers; p.mate = q.id; q.mate = p.id; p.home = a.id; q.home = b.id; w.settleHomes();
  assert.equal(p.home, q.home); for (const h of [a, b]) assert.ok(w.residents(h).length <= w.perk(h, 'housing')); assert.equal(w.villagers.filter((v) => v.home).length, w.villagers.length);
  w.removeBuilding(a); w.settleHomes(); assert.ok(w.villagers.every((v) => w.byId.get(v.home)));
});
test('tahıl: her tarlaya bir tür, mevsim ve su etkiler, değiştirmek tohum ister', () => {
  const w = flat(), fs = [0, 1, 2, 3].map((i) => instant(w, 'farm', 20 + i * 4, 24)); assert.equal(new Set(fs.map((f) => f.grain)).size, 4);
  const f = fs[0]; f.grain = 'wheat'; const food = w.res.food; assert.ok(w.sow(f, 'barley').ok); assert.equal(w.res.food, food - GRAIN.seed); assert.equal(w.sow(f, 'barley').ok, false);
  assert.ok(GRAINS.barley.pace.winter > GRAINS.corn.pace.winter); assert.ok(w.gatherOf('food', 'farm', f).workTime > 0);
});
test('çiçek: her yere ekilir, üstünden yürünür, bina ve yol kaldırır, moral verir, kaydedilir', () => {
  const w = flat(); for (let i = 0; i < BLOOM.steps[1]; i++) assert.ok(w.place(i % 2 ? 'rose' : 'daisy', 28 + (i % 8), 34 + (i >> 3)).ok);
  assert.equal(w.bloomJoy(), 2); assert.ok(Number.isFinite(w.walkCost(at(28, 35)))); assert.equal(w.place('daisy', 28, 35).ok, false); assert.ok(w.place('tulip', 28, 35).ok);
  const o = World.load(JSON.parse(JSON.stringify(w.save()))); assert.equal(o.bloom[at(28, 35)], 2);
  assert.ok(w.place('road', 28, 35).ok); assert.equal(w.bloom[at(28, 35)], 0); assert.ok(w.demolish(29, 35)); assert.equal(w.bloom[at(29, 35)], 0);
  w.day = 1 + 4 * 3; if (w.season.id === 'winter') assert.equal(w.bloomJoy(), 0);
});
test('okul çocukları işe hazırlar, köy odası moral verir, çeşme hastalığı azaltır', () => {
  const w = flat(); w.age = 1; instant(w, 'school', 28, 36); const v = w.villagers[0]; v.born = w.day; assert.ok(w.isChild(v)); w.lessons(); w.lessons(); assert.equal(v.lessons, 2);
  v.skill = { wood: 5 }; w.graduate(v); assert.equal(v.skill.wood, 5 + 2 * SCHOOL.xp); assert.ok(FAMILY.adult > 0);
  instant(w, 'tavern', 32, 36); w.morale = 40; w.evenings(); assert.ok(w.morale > 40);
  const h = instant(w, 'house', 36, 26), u = w.villagers[1]; u.home = h.id; u.hungry = 1; w.day = 30; const r = w.riskOf(u); instant(w, 'well', 39, 26); assert.ok(w.riskOf(u) < r);
});
test('eski kayıt yeni alanlarla açılır', () => {
  const w = flat(); instant(w, 'farm', 26, 26); const raw = w.save(), o = typeof raw === 'string' ? JSON.parse(raw) : JSON.parse(JSON.stringify(raw)); delete o.vigil; delete o.bloom; delete o.res.jerky; for (const b of o.buildings) delete b.grain;
  const q = World.load(typeof raw === 'string' ? JSON.stringify(o) : o); assert.equal(q.vigil, 1); assert.equal(q.bloom.length, N * N); assert.equal(q.res.jerky, 0); assert.ok(q.buildings.find((b) => b.type === 'farm').grain); run(q, 5);
});
test('dev haritalar kurulur ve bir gün sorunsuz döner', () => {
  try { for (const s of [SIZES.vast, SIZES.epic]) { const w = new World(9, 'normal', 'valley', null, s.n); assert.equal(w.cores.length, s.cores); for (let t = 0; t < TIME.day + TIME.dusk + 30; t += DT) w.step(); assert.ok(!w.over); } } finally { setSize(64); }
});
