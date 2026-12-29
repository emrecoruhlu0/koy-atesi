import test from 'node:test';
import assert from 'node:assert/strict';
import { CROSSROADS_KEY, STAGES, cargo, chapter, choices, crossingStore, scoreOf } from '../public/src/crossroads.js';
import { World } from '../public/src/sim/world.js';
import { TRIALS, findTrial, progress, sendParcel } from '../public/src/trials.js';

const [[home],[port,pass],[last]] = STAGES;

function setup() {
  const mem = new Map([['koyatesi.save','serbest'],['koyatesi.ocak.1.roof','ayrı'],['koyatesi.ocak.1.w44003','hafta']]);
  const io = { getItem:k => mem.get(k) ?? null, setItem:(k,v) => mem.set(k,v) };
  return { mem,io,store:crossingStore(() => io) };
}
function arrive(store,loads = 3) {
  const book = store.read(), {run,w} = store.open(book,home,World);
  for (let i=0; i<loads; i++) assert.ok(sendParcel(run,w));
  w.addBuilding('house',12,11,true);
  w.day = 2;
  assert.ok(store.finish(run,w));
  return store.read();
}

test('yeni bir yolculuk yalnız Kavaklık ile başlar, diğer kayıtları okumaz ve yazmaz', () => {
  const {store,mem} = setup(), initial = new Map(mem), book = store.read();
  assert.deepEqual(choices(book),[home]);
  assert.equal(store.open(book,pass,World),null);
  for (const t of STAGES.flat()) {
    assert.equal(chapter(t.id),t);
    assert.equal(findTrial(t.id),undefined);
    assert.ok(!TRIALS.includes(t));
  }
  assert.deepEqual(mem,initial);
  const {run,w} = store.open(book,home,World);
  assert.equal(cargo(run,w),null);
  assert.ok(!store.finish(run,w));
  assert.ok(store.checkpoint(run,w));
  assert.ok(store.reset(book));
  mem.delete(CROSSROADS_KEY);
  assert.deepEqual(mem,initial);
});

test('gönderilen gerçek yük gelir, yolda tekrar açıp kapatınca ambar çoğalmaz', () => {
  const {store} = setup(), book = arrive(store,2);
  assert.deepEqual(choices(book),[port,pass]);
  const {run,w} = store.open(book,port,World), stock = w.res.wood;
  assert.deepEqual(choices(book),[port]);
  assert.equal(store.open(book,pass,World),null);
  assert.equal(cargo(run,w).left,40);
  assert.ok(store.unload(run,w));
  assert.equal(w.res.wood,stock+20);
  const resumed = store.open(store.read(),port,World);
  assert.equal(resumed.w.res.wood,stock+20);
  assert.equal(resumed.run.taken,20);
  assert.ok(store.unload(resumed.run,resumed.w));
  assert.equal(resumed.w.res.wood,stock+40);
  assert.ok(!store.unload(resumed.run,resumed.w));
  assert.equal(store.read().now.taken,40);
});

test('gönderim kaydedilemezse yük ambarda kalır, kayıtlı yük sayısı geriye dönmez', () => {
  const {store,io} = setup();
  const {run,w} = store.open(store.read(),home,World);
  const before = w.res.wood, write = io.setItem;
  io.setItem = () => { throw new Error('dolu'); };
  assert.equal(store.dispatch(run,w),false);
  assert.equal(run.sent,0);
  assert.equal(w.res.wood,before);
  io.setItem = write;
  assert.ok(store.dispatch(run,w));
  const next = store.open(store.read(),home,World);
  assert.equal(next.w.res.wood,before-20);
  assert.equal(next.run.sent,20);
  next.run.sent = 0;
  assert.equal(store.checkpoint(next.run,next.w),false);
  assert.equal(store.read().now.sent,20);
});

test('şafakta kayıt başarısızsa aynı sonuç tekrar denenebilir ve bir kez geçer', () => {
  const {store,io,mem} = setup();
  const {run,w} = store.open(store.read(),home,World);
  assert.ok(store.dispatch(run,w));
  const backup = mem.get(CROSSROADS_KEY), write = io.setItem;
  w.addBuilding('house',12,11,true);
  w.day = 2;
  io.setItem = () => { throw new Error('dolu'); };
  assert.equal(store.finish(run,w),false);
  assert.equal(run.book.past.length,0);
  assert.equal(mem.get(CROSSROADS_KEY),backup);
  io.setItem = write;
  assert.ok(store.finish(run,w));
  assert.equal(store.finish(run,w),false);
  assert.equal(store.read().past.length,1);
  assert.equal(store.read().past[0].sent,20);
});

test('ambar doluyken yük bekler, kayıt yazılamıyorsa hiçbir mal değişmez', () => {
  const {store,mem,io} = setup(), book = arrive(store);
  const {run,w} = store.open(book,pass,World);
  w.res.wood = w.cap-19;
  assert.ok(!store.unload(run,w));
  w.res.wood = w.cap-20;
  const first = mem.get(CROSSROADS_KEY), write = io.setItem;
  io.setItem = () => { throw new Error('dolu'); };
  assert.ok(!store.unload(run,w));
  assert.equal(w.res.wood,w.cap-20);
  assert.equal(run.taken,0);
  assert.equal(mem.get(CROSSROADS_KEY),first);
  io.setItem = write;
  assert.ok(store.unload(run,w));
  assert.equal(w.res.wood,w.cap);
});

test('iki sekme çakışırsa eski sekme kargoyu ikinci kez alamaz ve yeni kaydı ezemez', () => {
  const {store,mem} = setup();
  const a = store.open(arrive(store),port,World), b = store.open(store.read(),port,World);
  const old = b.w.res.wood;
  assert.ok(store.unload(a.run,a.w));
  const newer = mem.get(CROSSROADS_KEY);
  assert.ok(!store.unload(b.run,b.w));
  assert.equal(b.w.res.wood,old);
  assert.ok(!store.checkpoint(b.run,b.w));
  assert.ok(!store.reset(b.run.book));
  assert.equal(mem.get(CROSSROADS_KEY),newer);
});

test('gönderilecek mal olmasa da ana hedef tutunca ilerlenir, yenilgi önceki durağı silmez', () => {
  const {store} = setup(), book = arrive(store,0);
  const {run,w} = store.open(book,port,World);
  assert.equal(cargo(run,w).left,0);
  assert.ok(!store.unload(run,w));
  w.day = 3;
  assert.equal(progress(run,w).won,false);
  assert.ok(store.finish(run,w));
  assert.ok(!store.finish(run,w));
  assert.equal(store.read().past.length,1);
  assert.deepEqual(choices(store.read()),[port,pass]);
});

test('her yol yalnız bir önceki köyün ürününü taşır, iki kolun rekorları ayrı kalır', () => {
  const {store} = setup();
  for (const branch of [port,pass,port]) {
    const {run,w} = store.open(arrive(store),branch,World);
    const key = branch === port ? 'fish' : 'stone';
    w.res[key] = 90;
    while (sendParcel(run,w)) { /* üç yük */ }
    if (branch === pass) for (let i=1;i<=3;i++) w.addBuilding('archer',i,2,true);
    w.day = 3;
    assert.ok(store.finish(run,w));
    const finish = store.open(store.read(),last,World);
    assert.equal(cargo(finish.run,finish.w).key,key);
    assert.equal(cargo(finish.run,finish.w).left,90);
    for (let i=0;i<4;i++) finish.w.addBuilding('archer',10+i,10,true);
    finish.w.day = 4;
    assert.ok(store.finish(finish.run,finish.w));
    const result = store.read();
    assert.deepEqual(choices(result),[]);
    assert.ok(result.best[branch.id]>=scoreOf(result.past));
    assert.ok(store.reset(result));
  }
  assert.equal(Object.keys(store.read().best).length,2);
});

test('bozuk yol kaydı sıfırlanana kadar korunur, farklı dünyaya ait oyun açılmaz', () => {
  const {store,mem} = setup();
  const p = {id:home.id,stars:2,sent:60};
  for (const malformed of [
    {past:[p,p]}, {past:[{...p,id:pass.id}]}, {past:[{...p,sent:80}]},
    {past:[{...p,sent:0,stars:3}]}, {best:{[port.id]:11}}, {past:[p],now:{id:port.id,game:'x',taken:80,sent:0}},
    {past:[p],now:{id:port.id,game:'x',taken:10,sent:0}}, {past:[p],now:{id:last.id,game:'x',taken:0,sent:0}},
  ]) {
    const raw = JSON.stringify({past:[],best:{},now:null,...malformed});
    mem.set(CROSSROADS_KEY,raw);
    const broken = store.read();
    assert.ok(broken.broken);
    assert.equal(store.open(broken,home,World),null);
    assert.equal(mem.get(CROSSROADS_KEY),raw);
    assert.ok(store.reset(broken));
  }
  const now = {id:home.id,game:new World(18).save(),sent:0,taken:0};
  mem.set(CROSSROADS_KEY,JSON.stringify({past:[],best:{},now}));
  assert.equal(store.open(store.read(),home,World),null);
});
