import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BUILDINGS, TECHS, MODERN_TECHS, MODERN_BUILDINGS, MODERN, PATHS, AGES, CRAFT, CARE, GRASS, N, BRANCHES } from '../public/src/sim/data.js';

const flat = () => { const w = new World(3); w.age = 5; w.river = null; w.terrain.fill(GRASS); for (const k of ['hill', 'reed', 'fog', 'corrupt']) w[k].fill(0); w.fogLeft = 0; w.lodes = []; w.sights = []; w.ruins = []; w.enemies = []; w.mapWater(); for (const k of Object.keys(w.res)) w.res[k] = 200; w.reindex(); return w; };
const put = (w, t, x, y) => { const b = w.addBuilding(t, w.center.x + x, w.center.y + y, true); w.reindex(); return b; };
const run = (w, s) => { for (let t = 0; t < s; t += 0.05) w.step(); };
const know = (w, ...ids) => { for (const id of ids) if (!w.tech.done.includes(id)) w.tech.done.push(id); };
/** Santralle beslenen bir hat: direk makineye 5 kare yakın. */
const powered = (w, t, x, y) => { const b = put(w, t, x, y); put(w, 'powerplant', x - 7, y); put(w, 'pole', x - 2, y); w.gridTick(); return b; };

test('yeni çağlar: hedefler ulaşılabilir, her dalda iki yeni kademe var', () => {
  assert.equal(AGES.length, 6); assert.ok(AGES[3].goals && AGES[4].goals && !AGES[5].goals);
  for (const br of Object.keys(BRANCHES).filter((k) => k !== 'lost')) for (const tier of [6, 7]) assert.ok(Object.values(TECHS).some((t) => t.branch === br && t.tier === tier && !t.deep), `${br} ${tier}`);
  const w = flat(); w.age = 3; assert.match(w.techBlock('dynamo'), /Sanayi/); w.age = 4; know(w, 'steam', 'electric'); assert.equal(w.techBlock('dynamo'), null); assert.match(w.techBlock('metro'), /Modern/);
  w.age = 3; w.city.rank = 2; know(w, ...Object.keys(TECHS).slice(0, 30)); for (let i = 0; i < 50; i++) w.addVillager(); put(w, 'powerplant', 8, -6); put(w, 'smelter', 8, 6); w.cores.slice(0, 2).forEach((c) => { c.hp = 0; });
  assert.ok(w.canAdvance().ok); const plank = (w.res.plank = 0); assert.ok(w.advance('current').ok); assert.equal(w.age, 4); assert.ok(w.res.plank > plank);
});
test('her yeni buluş ya bir bina ya bir araç açar ya da ölçülebilir bir şeyi değiştirir', () => {
  const snap = (w) => JSON.stringify([w.damageOf('archer'), w.guardDps, w.damageOf('coil'), w.gatherOf('food'), w.hpOf('wall'), w.lorePace(), w.loreFx('rate'), w.loreFx('purify'), w.loreFx('immune'), w.loreFx('life'), w.loreFx('crop'), Object.values(BUILDINGS).filter((d) => d.tech).map((d) => w.techGate(d)), w.vigor(w.villagers[0], 'wood')]);
  for (const id of Object.keys(MODERN_TECHS)) { const w = flat(), a = snap(w); know(w, id); if (!['motor', 'metro', 'sewer'].includes(id)) assert.notEqual(snap(w), a, id); }
  for (const [id, d] of Object.entries(MODERN_BUILDINGS)) assert.equal(MODERN_TECHS[d.tech].opens, id);
});
test('fabrika elektrikle seçilen malı üretir, malzeme yoksa durur', () => {
  const w = flat(), b = powered(w, 'factory', 12, -8); w.setFactory(b, 'mason'); w.res.block = 0; w.res.stone = 190; w.gridTick(); assert.ok(b.pw > 0.9);
  for (let i = 0; i < 80; i++) w.gridTick(); assert.ok(w.res.block > 0, String(w.res.block)); assert.ok(w.res.stone < 190);
  w.res.stone = 0; w.gridTick(); assert.equal(w.needOf(b), 0); w.setFactory(b, null); w.res.plank = 0; assert.ok(CRAFT[w.factoryJob(b)]);
});
test('güneş tarlası yalnız gündüz, santral yakıtla çalışır', () => {
  const w = flat(), s = put(w, 'solar', 9, 6), p = put(w, 'powerplant', 9, -8); w.phase = 'day'; assert.equal(w.outputOf(s), 16); w.phase = 'night'; assert.equal(w.outputOf(s), 0); assert.equal(w.outputOf(p), 45);
  w.paths.push('current'); assert.equal(w.outputOf(p), 45 * 1.25); w.res.coal = w.res.wood = 0; assert.equal(w.outputOf(p), 0);
});
test('güneş kulesi mana harcamadan arındırır', () => {
  const w = flat(), b = powered(w, 'sunlamp', 12, -8); for (let y = b.y + 3; y < b.y + 6; y++) for (let x = b.x; x < b.x + 4; x++) w.corrupt[y * N + x] = 1; const n = w.corruptCount, m = w.res.mana;
  for (let i = 0; i < 40; i++) w.gridTick(); assert.ok(w.corruptCount < n); assert.equal(w.res.mana, m);
});
test('apartman ve gökdelen yer açar; asansör elektrik ister', () => {
  const w = flat(), h0 = w.housing; const a = put(w, 'apartment', 8, 6); assert.equal(w.housing - h0, 14); assert.equal(w.classOf(a), 2);
  const k = put(w, 'skyscraper', 12, -9); assert.equal(w.perk(k, 'housing'), 15); k.pw = 1; assert.equal(w.perk(k, 'housing'), 30); const c = w.perk(a, 'housing'); w.paths.push('metropolis'); assert.equal(w.perk(a, 'housing'), c + 3);
});
test('hastane, üniversite ve gazete sabah işini yapar; altın yetmezse kapalıdır', () => {
  const w = flat(); for (const [t, x, y] of [['hospital', 8, -8], ['university', 8, 6], ['newsroom', -8, 6]]) put(w, t, x, y); const v = w.villagers.slice(0, 5); for (const q of v) q.sick = 3; w.report = { lost: [], destroyed: [], born: ['Ece Demir'], killed: 0, came: 0 };
  assert.equal(w.cityBill().care, CARE.hospital + CARE.university + CARE.newsroom); w.train(w.villagers[6], 'wood', 5); const s = w.villagers[6].skill.wood; w.cityDawn(); assert.equal(v.filter((q) => q.sick).length, 5 - MODERN.cure); assert.ok(w.villagers[6].skill.wood > s); assert.match(w.city.news.text, /Ece/);
  for (const q of v) q.sick = 3; w.res.gold = 1; w.day++; w.cityDawn(); assert.equal(v.filter((q) => q.sick).length, 5);
});
test('soğuk hava deposu yemeği korur', () => { const left = (on) => { const w = flat(); if (on) powered(w, 'coldstore', 12, -8); w.res.fish = 150; w.spoil(); return w.res.fish; }; assert.ok(left(true) > left(false)); });
test('kamyon raysız gece de gider; metro suyun ve evlerin altından geçer, yolu kapatmaz', () => {
  const w = flat(); know(w, 'motor', 'metro'); for (const k in w.res) w.res[k] = 900; const a = put(w, 'stop', -9, 8), b = put(w, 'stop', 12, 8); for (let y = 0; y < N; y++) { const i = y * N + w.center.x + 6; w.terrain[i] = 3; } w.mapWater(); w.reindex();
  assert.equal(w.canLink(a, b.id, 'lorry').ok, false); const m = w.addLine(a, b.id, 'metro'); assert.ok(m.ok); assert.ok(m.path.length <= 24); assert.equal(w.rails.some((n) => n), false); const trees = w.terrain.slice(); run(w, 12); assert.deepEqual(w.terrain, trees); assert.equal(m.line.laid, m.line.path.length);
  put(w, 'powerplant', -9, 12); put(w, 'pole', -7, 10); w.gridTick(); assert.ok(w.running(m.line), w.lineState(m.line)); w.phase = 'night'; assert.ok(w.running(m.line));
  assert.equal(w.canRefit(m.line, 'lorry').ok, false); // yer üstünden yol yok
});
test('yeni yollar bir şeyi değiştirir ve kayıt geri yüklenir', () => {
  for (const id of ['factory', 'science']) { const w = flat(), v = w.villagers[0], f = () => [w.vigor(v, 'craft'), w.lorePace()].join(), a = f(); w.paths.push(id); assert.notEqual(f(), a); } assert.equal(Object.values(PATHS).filter((p) => p.age >= 4).length, 6);
  const w = flat(), b = put(w, 'factory', 9, 6); w.setFactory(b, 'weaver'); const q = World.load(w.save()); assert.equal(q.byId.get(b.id).make, 'weaver'); assert.equal(q.age, 5); run(q, 3);
});
