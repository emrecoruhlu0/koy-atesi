import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, STOCK_GENES, SEED_GENES, HORSE_GENES, BREED, SEED, BLIGHT, MURRAIN, STUD, GRAIN, RIDE, TECHS } from '../public/src/sim/data.js';
import { sumOf } from '../public/src/sim/breeding.js';
const flat = (seed = 3) => { const w = new World(seed); w.terrain.fill(GRASS); w.hill?.fill(0); w.corrupt.fill(0); w.fog.fill(0); w.enemies = []; w.lodes = []; w.res.food = w.res.gold = 9999; return w; };
const zero = (keys) => Object.fromEntries(Object.keys(keys).map((k) => [k, [0, 0]]));
const pen = (w, animal = 'sheep', n = 8, x = 26) => { const b = w.addBuilding('pen', x, 26, true); w.bringHerd(b, animal, n); return b; };

test('kalıtım: yavru her genin birer kopyasını iki yandan alır, tavan ve taban aşılmaz', () => {
  const w = flat(), a = zero(STOCK_GENES), b = zero(STOCK_GENES); a.give = [2, 2]; b.give = [-2, -2]; const seen = new Set();
  for (let i = 0; i < 400; i++) { const g = w.crossGenes(a, b, 'give', w.geneCap()); seen.add(g.give[0]); assert.ok(g.give[0] <= BREED.cap && g.give[1] >= BREED.low); assert.ok(g.give[0] >= 1 && g.give[1] <= -1); }
  assert.ok(seen.has(1) && seen.has(2)); const cap = w.geneCap(); w.tech.done.push('breeding', 'heredity'); assert.equal(w.geneCap(), cap + 2); assert.equal(w.geneCap(true), cap + 1);
});
test('seçim: verim seçilen sürü seçilmeyenden öne geçer, seçilmeyen kendi hâline kalır', () => {
  let picked = 0, free = 0; for (let s = 1; s <= 12; s++) for (const aim of ['give', null]) { const w = flat(s), b = pen(w); b.aim = aim; for (let i = 0; i < 40; i++) w.calve(b); assert.equal(b.flock.length, b.herd); assert.ok(b.herd <= w.roomOf(b)); if (aim) picked += w.flockMean(b, 'give') / 12; else free += w.flockMean(b, 'give') / 12; }
  assert.ok(picked > free + 1.2, `${picked} ${free}`); assert.ok(Math.abs(free) < 1, `${free}`);
});
test('damızlık kesilmez, iki damızlık varken yavru onlardan olur; elle kesilen hayvan gider', () => {
  const w = flat(), b = pen(w), [p, q, r] = b.flock; p.keep = q.keep = true; for (let i = 0; i < 6; i++) { w.calve(b); const kid = b.flock.at(-1); assert.deepEqual([...kid.p].sort(), [p.id, q.id].sort()); } assert.ok(b.flock.includes(p) && b.flock.includes(q));
  const n = b.herd, x = b.flock.find((a) => !a.keep); w.butcher(b, x); assert.equal(b.herd, n - 1); assert.ok(!b.flock.includes(x)); assert.ok(r);
});
test('genler sayılara işler: verim ürünü, irilik eti ve yemi, kanaat yemi değiştirir', () => {
  const w = flat(), b = pen(w); for (const a of b.flock) a.g = zero(STOCK_GENES); const rate = w.herdRate(b), eat = w.fodderOf(b), meat = w.meatOf(b, b.flock[0]); for (const a of b.flock) a.g.give = [2, 1]; assert.ok(Math.abs(w.herdRate(b) / rate - 1.24) < 1e-9);
  for (const a of b.flock) a.g.meat = [1, 1]; assert.ok(w.meatOf(b, b.flock[0]) > meat); assert.ok(w.fodderOf(b) > eat); for (const a of b.flock) { a.g.meat = [0, 0]; a.g.thrift = [2, 2]; } assert.ok(Math.abs(w.fodderOf(b) / eat - 0.76) < 1e-9);
});
test('akrabalık: kardeş yavrusu zayıflayabilir, Soy Defteri akrabayı ayırır', () => {
  const w = flat(), b = pen(w, 'sheep', 4), [a, c, d, e] = b.flock; for (const o of b.flock) o.g = zero(STOCK_GENES); a.p = c.p = [900, 901]; assert.ok(w.bloodKin(a, c)); assert.ok(!w.bloodKin(a, d)); let kin = 0, far = 0;
  for (let i = 0; i < 300; i++) { const s = (g) => sumOf(g, 'hardy') + sumOf(g, 'fert'); kin += s(w.bear(a, c, null, ['hardy', 'fert']).g); far += s(w.bear(a, d, null, ['hardy', 'fert']).g); } assert.ok(kin < far - 60, `${kin} ${far}`);
  w.tech.done.push('pedigree'); d.p = e.p = [1, 2]; for (let i = 0; i < 80; i++) { const [p, q] = w.pickPair(b.flock, null); assert.ok(p !== q && !w.bloodKin(p, q)); }
});
test('salgın: dayanıklı sürü az kayıp verir, en az iki hayvan kalır', () => {
  let weak = 0, hard = 0; for (let s = 1; s <= 10; s++) for (const g of [[-2, -2], [2, 2]]) { const w = flat(s), b = pen(w); w.day = MURRAIN.from; for (const a of b.flock) a.g.hardy = [...g]; const real = w.geneRoll; let i = 0; w.geneRoll = function () { return i++ ? real.call(this) : 0; }; w.murrain(); assert.equal(b.flock.length, b.herd); assert.ok(b.herd >= MURRAIN.least); if (g[0] < 0) weak += 8 - b.herd; else hard += 8 - b.herd; } assert.ok(weak > hard + 15, `${weak} ${hard}`);
});
test('pazardan damızlık: altın ister, günde bir, seçilen özellikte güçlü gelir', () => {
  const w = flat(), b = pen(w); assert.match(w.buyStud(b).reason, /Pazar/); w.addBuilding('market', 32, 32, true); w.setAim(b, 'thrift'); const gold = w.res.gold; assert.ok(w.buyStud(b).ok); assert.equal(w.res.gold, gold - STUD.sheep); const a = b.flock.at(-1); assert.ok(a.keep && sumOf(a.g, 'thrift') >= 3); assert.equal(b.herd, 8); assert.match(w.buyStud(b).reason, /Bugün/);
});
test('atlar: genler hızı ve yemi değiştirir, tay ana babasından alır, salınan at genini korur', () => {
  const w = flat(), b = w.addBuilding('stable', 26, 26, true), h = w.addHorse(b), q = w.addHorse(b), v = w.villagers[0]; h.g = zero(HORSE_GENES); v.mount = h.id; const slow = w.paceOf(v); h.g.swift = [2, 2]; assert.ok(Math.abs(w.paceOf(v) / slow - 1.16) < 1e-9); v.mount = 0; h.g.thrift = [2, 0]; assert.ok(w.horseEat(h) < RIDE.eat);
  q.g = zero(HORSE_GENES); b.grow = 0.99; w.foalDawn(); const t = w.horses[2]; assert.deepEqual([...t.p].sort(), [h.id, q.id].sort()); const g = h.g; w.freeHorse(h, true); assert.equal(w.wild.at(-1).g, g);
});
test('tohum: seçilen özellik kuşakla yükselir, ürün artar, seçim tahıl ister', () => {
  let up = 0; for (let s = 1; s <= 10; s++) { const w = flat(s), b = w.addBuilding('farm', 26, 26, true); w.setAim(b, 'crop'); const was = sumOf(w.strainOf(b).g, 'crop'), food = w.res.food; for (let i = 0; i < 25; i++) { b.reaped = SEED.every; w.seedDawn(); } assert.equal(b.strain.n, 25); assert.equal(w.res.food, food - 25 * SEED.cost); up += sumOf(b.strain.g, 'crop') - was; } assert.ok(up / 10 > 1.5, `${up / 10}`);
  const w = flat(), b = w.addBuilding('farm', 26, 26, true); w.strainOf(b).g = zero(SEED_GENES); let n = 0; for (let i = 0; i < 100; i++) n += w.reap(b, 3); assert.equal(n, 300); b.strain.g.crop = [1, 1]; n = 0; for (let i = 0; i < 100; i++) n += w.reap(b, 3); assert.ok(Math.abs(n - 342) <= 2, `${n}`);
});
test('dayanıklı tohum kışı ve kuraklığı yumuşatır, pas hastalığı tarlayı yavaşlatır', () => {
  const w = flat(), b = w.addBuilding('farm', 26, 26, true); w.strainOf(b).g = zero(SEED_GENES); const t = w.gatherOf('food', 'farm', b).workTime; b.strain.g.quick = [2, 2]; assert.ok(Math.abs(t / w.gatherOf('food', 'farm', b).workTime - 1.2) < 1e-9); b.strain.g.quick = [0, 0]; b.blight = w.day + 1; assert.ok(Math.abs(t / w.gatherOf('food', 'farm', b).workTime - BLIGHT.pace) < 1e-9);
  assert.equal(w.spared(0, 0.25), 0.25); assert.ok(w.spared(0.4, 0.25) > 0.5); assert.equal(w.spared(0.4, 1.5), 1.5); assert.ok(w.spared(-0.4, 0.25) > 0);
});
test('ambar: tohum saklanır, yeni tarla onunla başlar, bütün tarlalara ekilir, kayıtla taşınır', () => {
  const w = flat(), a = w.addBuilding('farm', 26, 26, true), b = w.addBuilding('farm', 32, 26, true); a.grain = b.grain = 'wheat'; assert.match(w.resow(b).reason, /tohumu yok/); w.strainOf(a).g.crop = [2, 2]; w.strainOf(b); assert.ok(w.bankSeed(a).ok); const food = w.res.food; assert.deepEqual(w.resow(a, true), { ok: true, n: 1 }); assert.equal(w.res.food, food - GRAIN.seed); assert.equal(sumOf(b.strain.g, 'crop'), 4); b.strain.g.crop[0] = 0; assert.equal(sumOf(w.seedbank.wheat.g, 'crop'), 4, 'kopya ortak değil');
  const c = w.addBuilding('farm', 26, 32, true); c.grain = 'wheat'; assert.equal(sumOf(w.strainOf(c).g, 'crop'), 4); const p = pen(w, 'hen', 5, 36), q = World.load(w.save()); assert.deepEqual(q.seedbank, w.seedbank); assert.deepEqual(q.byId.get(p.id).flock, p.flock); assert.equal(q.geneNo, w.geneNo);
});
test('eski kayıt: soy puanı verime döner, sürü sayısı korunur', () => { const w = flat(), b = pen(w, 'cow', 3); delete b.flock; b.line = 3; let g = 0; for (const a of w.flockOf(b)) g += sumOf(a.g, 'give'); assert.equal(b.flock.length, 3); assert.equal(b.line, 0); assert.ok(g >= 3); for (const k of ['seedlore', 'pedigree', 'heredity']) assert.equal(TECHS[k].branch, 'life'); });
