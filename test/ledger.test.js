import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { FOODS, SEASON_DAYS, SEASONS } from '../public/src/sim/data.js';
import { scaleOf, seasonOf } from '../public/src/ledger_chart.js';
import { LEDGER_DAYS, balance, freshLedger, recordDawn, restoreLedger, setWatch, timeline, watchReasons } from '../public/src/sim/ledger.js';
import { botTurn } from './bot.js';

test('kuruluş ve her şafak bir kez yazılır, canlı satır belleğe ve kayda eklenmez', () => {
  const w = new World(81);
  const initial = w.save(), rows = w.ledger.rows;
  assert.equal(rows.length, 1);
  assert.equal(rows[0].people, w.villagers.length);
  assert.equal(rows[0].beds, w.housing);
  assert.equal(timeline(w).length, 2);
  assert.equal(w.save(), initial);
  for (let i = 0; i < 15000 && w.day < 3 && !w.over; i++) {
    w.step();
    if (i % 20 === 0) botTurn(w);
  }
  assert.deepEqual(rows.map(r => r.day), [1, 2, 3]);
  const last = rows.at(-1);
  assert.equal(last.kills, w.report.killed);
  assert.equal(last.born, w.report.born.length);
  assert.equal(last.tax, w.report.tax);
  assert.ok(last.eaten > 0 && last.spoiled >= 0);
  recordDawn(w);
  assert.equal(rows.length, 3);
  const actual = w.save();
  assert.equal(World.load(actual).save(), actual);
});

test('kayıttan dönünce sofra, bozulan yemek ve göç doğru güne yazılır', () => {
  const w = new World(77);
  w.res.food = 120; w.res.fish = 90;
  const need = w.dinner;
  w.startDusk(); w.startNight();
  const loaded = World.load(w.save());
  const before = loaded.meals;
  loaded.startDay();
  const [a,b] = loaded.ledger.rows;
  assert.ok(Math.abs(b.eaten - need) < 0.001);
  assert.ok(b.spoiled > 0 && b.spoiled < before);
  const rest = balance(a,b);
  assert.equal(rest.people + b.came + b.born - b.lost, b.people - a.people);
  assert.ok(Math.abs(rest.meals - b.eaten - b.spoiled - (b.meals - a.meals)) < 0.001);
  assert.equal(rest.gold + b.tax + b.sold, b.gold - a.gold);
  assert.equal(balance(b,timeline(loaded).at(-1)), null);
});

test('geçmişi olmayan eski kayıt sadece yüklendiği andan itibaren ölçülür', () => {
  const source = JSON.parse(new World(18).save());
  delete source.ledger;
  source.day = 29; source.clock = 90;
  const w = World.load(JSON.stringify(source));
  assert.equal(w.ledger.rows.length, 1);
  assert.ok(w.ledger.rows[0].partial);
  w.startDusk(); w.startNight(); w.startDay();
  assert.deepEqual(w.ledger.rows.map(r => r.day), [29,30]);
  assert.equal(balance(...w.ledger.rows), null);
  assert.equal(World.load(w.save()).save(), w.save());
});

test('bozuk defterden ana köy kurtulur, tanınmayan alarm ve ölçüler geçmez', () => {
  const w = new World(17), base = freshLedger(w);
  for (const rows of [null, [], ['x'], [{day:2}], [{...base.rows[0],mood:null}], [base.rows[0],base.rows[0]]]) {
    w.ledger = { rows };
    assert.deepEqual(restoreLedger(w),base);
  }
  w.ledger = { rows: [{...base.rows[0],raw:'eski'}], watch:{food:99,homes:'x',unknown:1,loss:1} };
  assert.deepEqual(restoreLedger(w), {rows:base.rows,watch:{loss:1}});
  assert.equal(World.load(w.save()).seed,17);
});

test('uzun oyunun defteri son 60 sabahla sınırlı, harita boyutundan bağımsız', () => {
  const w = new World(19);
  w.startDusk(); w.startNight(); w.startDay();
  for (let i = 0; i < 400; i++) { w.day++; recordDawn(w); }
  const { rows } = w.ledger;
  assert.equal(rows.length, LEDGER_DAYS);
  assert.equal(rows[0].day,w.day - LEDGER_DAYS + 1);
  assert.ok(JSON.stringify(w.ledger).length < 20000);
  assert.deepEqual(restoreLedger(w),w.ledger);
});

test('yemek ve ev uyarıları yalnız eşik geçilince, yeni kayıp her gece bildirilebilir', () => {
  const w = new World(61), book = w.ledger;
  const add = (meals, people, lost = 0) => {
    book.rows.push({ day: ++w.day, meals, need: 7, people, beds: 7, lost });
    return watchReasons(book);
  };
  assert.deepEqual(add(1,7,2),[]);
  for (const key of ['food','homes','loss','other']) setWatch(w,key,true);
  assert.deepEqual(book.watch,{food:2,homes:2,loss:2});
  assert.deepEqual(add(1,7,1),['food','homes','loss']);
  assert.deepEqual(add(6,7,1),['loss']);
  assert.deepEqual(add(7,5),[]);
  assert.deepEqual(add(6,7),['food','homes']);
  setWatch(w,'loss',false);
  assert.deepEqual(add(2,8,1),[]);
});

test('uyarılar köye aittir, açıp kapatmak veya ölçüleri okumak oyunun rastgeleliğini etkilemez', () => {
  const a = new World(55), b = new World(55);
  setWatch(a,'homes',true);
  const loaded = World.load(a.save());
  assert.deepEqual(loaded.ledger.watch,{homes:1});
  assert.deepEqual(b.ledger.watch,{});
  for (let i = 0; i < 100; i++) { a.step(); b.step(); timeline(a); watchReasons(a.ledger); }
  setWatch(a,'homes',false);
  assert.equal(a.save(),b.save());
});

test('yiyecek herkese yetmese de sofradaki gruplar ve tüketim kaybolmaz', () => {
  const w = new World(56);
  for (const k of Object.keys(FOODS)) w.res[k] = 0;
  w.res.bread = w.res.smoked = 1;
  w.startDusk(); w.startNight(); w.startDay();
  const row = w.ledger.rows.at(-1);
  assert.ok(row.hungry > 0);
  assert.equal(row.variety, 2);
  assert.equal(row.eaten, 2);
  assert.equal(row.spoiled, 0);
});

test('grafik aynı eksende ihtiyacı da kapsar, boş ambar ve mevsim dönüşünde okunabilir', () => {
  const rows = [{ meals: 0, need: 10.125, mood: 0 }, { meals: 0, need: 18, mood: 69 }];
  const both = scaleOf(rows, 'meals', 'need');
  assert.equal(both.x(0), 0);
  assert.equal(both.x(1), 100);
  assert.equal(both.y(0), 100);
  assert.ok(both.y(18) >= 0 && both.y(18) < 100);
  assert.equal(scaleOf(rows, 'meals').y(0), 100);
  assert.equal(scaleOf(rows, 'mood').y(69), 31);
  assert.equal(seasonOf(SEASON_DAYS), SEASONS[0]);
  assert.equal(seasonOf(SEASON_DAYS + 1), SEASONS[1]);
  assert.equal(seasonOf(SEASON_DAYS * SEASONS.length + 1), SEASONS[0]);
});
