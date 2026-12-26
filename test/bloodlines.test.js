import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS, STOCK_GENES, HORSE_GENES, DOG_GENES, MARKS, PAIR, STUDBOOK, SHOW, SALE, STUD, MURRAIN, DOGS } from '../public/src/sim/data.js';
import { sumOf } from '../public/src/sim/breeding.js';
import { shows } from '../public/src/sim/bloodlines.js';
const flat = (seed = 3) => { const w = new World(seed); w.terrain.fill(GRASS); w.hill?.fill(0); w.corrupt.fill(0); w.fog.fill(0); w.enemies = []; w.lodes = []; w.dogs = []; w.res.food = w.res.gold = 100; return w; };
const zero = (keys) => Object.fromEntries(Object.keys(keys).map((k) => [k, [0, 0]]));
const pen = (w, animal = 'sheep', n = 6, x = 26) => { const b = w.addBuilding('pen', x, 26, true); w.bringHerd(b, animal, n); for (const a of b.flock) { a.g = zero(STOCK_GENES); a.m = {}; } return b; };
const seller = (w) => w.addBuilding('market', 40, 40, true);

test('nişan kalıtımı: çekinik iki yandan, baskın tek yandan geçer', () => {
  const w = flat(), kids = (p, q) => { let n = 0; for (let i = 0; i < 400; i++) { const m = w.crossMarks({ id: 1, m: p }, { id: 2, m: q }, 'sheep'); n += +(shows({ m }, 'sheep', 'black') || shows({ m }, 'sheep', 'twin')); } return n / 400; };
  assert.equal(kids({ black: 2 }, {}), 0); assert.equal(kids({ black: 2 }, { black: 2 }), 1); assert.ok(Math.abs(kids({ black: 1 }, { black: 1 }) - 0.25) < 0.08); assert.ok(Math.abs(kids({ twin: 1 }, {}) - 0.5) < 0.09);
});
test('taşıyıcı gizlidir: Soy Defteri ya da nişanlı yavru ortaya çıkarır', () => {
  const w = flat(), b = pen(w), [p, q] = b.flock; p.m = { black: 1 }; q.m = { black: 1 }; assert.deepEqual(w.carried(p, 'sheep'), []); assert.deepEqual(w.kidOdds(p, q, 'sheep').marks, []);
  for (let i = 0; i < 40 && !p.told; i++) w.crossMarks(p, q, 'sheep'); assert.deepEqual(w.carried(p, 'sheep'), ['black']); assert.equal(w.kidOdds(p, q, 'sheep').marks[0].odds, 0.25); const r = b.flock[2]; r.m = { iron: 1 }; w.tech.done.push('pedigree'); assert.deepEqual(w.carried(r, 'sheep'), ['iron']);
});
test('nişanlar sayılara işler: yün, süt, yem, et, altın, salgın', () => {
  const w = flat(), b = pen(w, 'cow', 3); const rate = w.herdRate(b), meat = w.meatOf(b, b.flock[0]); for (const a of b.flock) a.m = { brawn: 2 }; assert.ok(Math.abs(w.herdRate(b) / rate - 0.8) < 1e-9); assert.equal(w.meatOf(b, b.flock[0]), Math.round(meat * 1.6));
  const h = pen(w, 'hen', 10, 32), eat = w.fodderOf(h); for (const a of h.flock) a.m = { dwarf: 1, gold: 2 }; assert.ok(Math.abs(w.fodderOf(h) / eat - 0.6) < 1e-9); const gold = w.res.gold; h.fed = 1; w.bloodDawn(); assert.equal(w.res.gold, gold + 3);
  const s = pen(w, 'sheep', 6, 38); s.fed = 1; b.herd = 0; b.flock = []; h.herd = 0; h.flock = []; const wool = (m) => { for (const a of s.flock) a.m = { ...m }; s.grow = -9; w.res.wool = 0; w.tendHerds(); return w.res.wool; }, one = wool({}); assert.ok(Math.abs(wool({ black: 2 }) / one - 2) < 1e-9);
  for (const a of s.flock) { a.m = { iron: 2 }; a.g.hardy = [-2, -2]; } w.day = MURRAIN.from; const real = w.geneRoll; w.geneRoll = () => 0; w.murrain(); w.geneRoll = real; assert.equal(s.herd, 6);
});
test('eşleştirme: her gece kesin yavru, ek yem ister, eşler kesilmez, giden eş haber verilir', () => {
  const w = flat(), b = pen(w, 'sheep', 6), [p, q, r] = b.flock; assert.ok(w.setMate(b, p).ok); w.setMate(b, q); assert.deepEqual(b.mate, [p.id, q.id]); w.setMate(b, r); assert.deepEqual(b.mate, [q.id, r.id]); w.setMate(b, r); w.setMate(b, p); assert.deepEqual(b.mate, [q.id, p.id]);
  b.fed = 1; for (let i = 0; i < 5; i++) { b.grow = -9; const food = w.res.food; w.tendHerds(); assert.equal(w.res.food, food - PAIR.feed.sheep); assert.deepEqual([...b.flock.at(-1).p].sort(), [p.id, q.id].sort()); assert.ok(b.flock.includes(p) && b.flock.includes(q)); assert.ok(b.herd <= w.roomOf(b)); }
  w.res.food = 0; const n = b.flock.at(-1).id; b.grow = -9; w.tendHerds(); assert.equal(b.flock.at(-1).id, n); w.butcher(b, p); w.res.food = 99; b.grow = -9; w.tendHerds(); assert.deepEqual(b.mate, [q.id]);
});
test('tahmin: yavru değişim yoksa söylenen aralıkta kalır, ortalaması tutar', () => {
  const w = flat(), b = pen(w), [p, q] = b.flock; p.g.give = [2, -1]; q.g.give = [1, 0]; const f = w.kidOdds(p, q, 'sheep').g.give; assert.deepEqual([f.lo, f.hi, f.mean], [-1, 3, 1]); let s = 0; const N = 600;
  for (let i = 0; i < N; i++) { const n = sumOf(w.bear(p, q, null, ['hardy', 'fert'], 'sheep').g, 'give'); assert.ok(n >= f.lo - 2 && n <= f.hi + 2); s += n / N; } assert.ok(Math.abs(s - f.mean) < 0.2, `${s}`);
});
test('ırk: koşullar, tescil, saf yavru, melez gücü, defterden damızlık, kayıt', () => {
  const w = flat(), b = pen(w, 'sheep', 6), c = pen(w, 'sheep', 6, 32); seller(w); assert.match(w.canRegister(b).reason, /kuşak/); for (const a of b.flock) a.n = 3; assert.match(w.canRegister(b).reason, /ortalaması/); for (const a of b.flock) a.g.give = [1, 1]; const r = w.registerBreed(b, '  Deneme <b>  '); assert.ok(r.ok); assert.equal(r.breed.name, 'Deneme <b>'); assert.equal(r.breed.gene, 'give'); assert.match(w.canRegister(b).reason, /zaten/);
  const kid = w.bear(b.flock[0], b.flock[1], null, ['fert'], 'sheep'); assert.equal(kid.br, r.breed.id); assert.ok(!kid.vig); for (const a of c.flock) { a.n = 3; a.g.meat = [1, 1]; } const r2 = w.registerBreed(c); assert.ok(r2.ok && r2.breed.name.endsWith(STUDBOOK.of.sheep)); const mix = w.bear(b.flock[0], c.flock[0], null, ['fert'], 'sheep'); assert.ok(mix.vig && !mix.br); assert.ok(w.kidOdds(b.flock[0], c.flock[0], 'sheep').mix);
  const was = w.flockMean(b, 'thrift'); for (const a of b.flock) a.vig = 1; assert.equal(w.flockMean(b, 'thrift') - was, STUDBOOK.vigor); while (b.herd) w.slaughter(b); const gold = w.res.gold; assert.ok(w.buyStud(b, r.breed).ok); assert.equal(w.res.gold, gold - Math.round(STUD.sheep * STUDBOOK.dear)); assert.equal(b.flock[0].br, r.breed.id); assert.deepEqual(b.flock[0].g, r.breed.g); assert.notEqual(b.flock[0].g, r.breed.g);
  const q = World.load(w.save()); assert.deepEqual(q.breeds, w.breeds); assert.deepEqual(q.byId.get(b.id).flock, b.flock);
});
test('taşıma ve satış: sayı tutar, günde bir satış, alınan hayvan kârla geri satılmaz', () => {
  const w = flat(), b = pen(w, 'sheep', 6); assert.match(w.moveBeast(b, b.flock[0]).reason, /ağıl yok/); const c = pen(w, 'sheep', 2, 32), a = b.flock[0]; assert.ok(w.moveBeast(b, a).ok); assert.deepEqual([b.herd, b.flock.length, c.herd, c.flock.length], [5, 5, 3, 3]); assert.ok(c.flock.includes(a));
  assert.match(w.sellBeast(a, 'sheep', c).reason, /Pazar/); seller(w); a.g.give = [2, 2]; assert.ok(w.beastPrice(a, 'sheep') > w.beastPrice(b.flock[0], 'sheep')); const gold = w.res.gold, s = w.sellBeast(a, 'sheep', c); assert.equal(w.res.gold, gold + s.price); assert.equal(c.herd, 2); assert.match(w.sellBeast(b.flock[0], 'sheep', b).reason, /Bugün/);
  w.buyStud(b); const x = b.flock.at(-1); for (const k in x.g) x.g[k] = [4, 4]; assert.ok(w.beastPrice(x, 'sheep') < STUD.sheep);
});
test('atlar: çift tayı hızlandırır, satılan at binicisini bırakır, nişan hıza işler, salınan at nişanını korur', () => {
  const w = flat(), b = w.addBuilding('stable', 26, 26, true), h = w.addHorse(b), q = w.addHorse(b); for (const o of [h, q]) { o.g = zero(HORSE_GENES); o.m = {}; } w.setMate(b, h); w.setMate(b, q); w.foalDawn(); assert.ok(b.grow > PAIR.foal); h.m = { blaze: 1 }; assert.ok(Math.abs(w.horseFx(h, 'swift') - 1.06) < 1e-9);
  const v = w.villagers[0]; v.mount = h.id; h.rider = v.id; h.up = true; seller(w); assert.ok(w.sellBeast(h, 'horse', b).ok); assert.equal(v.mount, 0); assert.equal(w.horses.length, 1); q.m = { mane: 2 }; w.freeHorse(q, true); assert.deepEqual(w.wild.at(-1).m, { mane: 2 });
});
test('köpek genleri: ısırığa, cana ve hıza işler, yavruya geçer, yeni köye taşınır', () => {
  const w = flat(), a = w.addDog('kangal', 30, 30, 'A', { g: { ...zero(DOG_GENES), tough: [2, 2] }, m: {} }), b = w.addDog('kangal', 31, 30, 'B', { g: { ...zero(DOG_GENES), tough: [2, 2] }, m: { fang: 1 } }); assert.equal(a.maxHp, Math.round(DOGS.kangal.hp * 1.32)); assert.ok(Math.abs(w.dogFx(b, 'bite') - 1.2) < 1e-9);
  w.day = 20; w.prand = () => 0; const kid = w.litter(); assert.ok(kid && sumOf(kid.g, 'tough') >= 1); assert.deepEqual([...kid.p].sort(), [a.id, b.id].sort()); seller(w); assert.ok(w.sellBeast(a, 'dog').ok); assert.ok(!w.dogs.includes(a)); const q = World.load(w.save()); assert.deepEqual(q.dogs.map((o) => o.g), w.dogs.map((o) => o.g));
});
test('panayır: duyurulur, yazılan iyi hayvan kazanır, yazılmayan yarışmaz', () => {
  const w = flat(), b = pen(w); w.day = SHOW.every * 2 - SHOW.ahead; w.showDawn(); assert.ok(!w.show); seller(w); w.showDawn(); assert.equal(w.show.day, w.day + SHOW.ahead); assert.equal(w.show.type, 'sheep'); const top = b.flock[2]; for (const k in top.g) top.g[k] = [4, 4]; assert.equal(w.bestFor('sheep', w.show.gene).a, top); assert.ok(w.enterShow(top.id).ok); assert.equal(w.enterShow(-5).ok, false);
  w.day = w.show.day; const gold = w.res.gold; w.showDawn(); assert.equal(w.res.gold, gold + SHOW.gold[0]); assert.equal(top.won, 1); assert.equal(w.trophies.at(-1).rank, 1); assert.equal(w.show, null); w.day += SHOW.every - SHOW.ahead; w.showDawn(); assert.ok(w.show); w.day = w.show.day; const g2 = w.res.gold; w.showDawn(); assert.equal(w.res.gold, g2); assert.equal(w.trophies.length, 1);
});
test('nişan tabloları tutarlı, eski kayıtta hayvanın nişanı hep aynı çıkar', () => {
  for (const [type, l] of Object.entries(MARKS)) for (const [id, d] of Object.entries(l)) { assert.ok(d.name && d.text && d.p > 0 && Object.keys(d.fx).length, `${type}.${id}`); assert.ok(d.tint || d.size); } assert.ok(SALE.again < 1);
  const w = flat(), b = w.addBuilding('pen', 26, 26, true); w.bringHerd(b, 'hen', 12); const q = World.load(w.save()), p = q.byId.get(b.id); assert.deepEqual(p.flock.map((a) => q.marksOf(a, 'hen')), b.flock.map((a) => w.marksOf(a, 'hen')));
});
