import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { LEDGER_DAYS, recordDawn, timeline } from '../public/src/sim/ledger.js';
import { SITE_LIMIT, townFrames } from '../public/src/sim/town_history.js';

const frames = w => townFrames(w,timeline(w));
const names = list => list.map(b=>b.type);
function next(w) {
  if (!w.report) { w.startDusk(); w.startNight(); w.startDay(); }
  else { w.day++; recordDawn(w); }
}

test('sabahları yalnız tamamlanan yapılar ve kaldırılanlar görünür, temel ertelenir', () => {
  const w = new World(8);
  const h = w.addBuilding('house',27,27,false);
  next(w);
  h.built = true;
  next(w);
  w.removeBuilding(h);
  w.addBuilding('farm',27,27,true);
  const raw = w.save(), [a,b,c,d] = frames(w);
  assert.deepEqual(names(a.buildings),['center']);
  assert.equal(a.added.length,0);
  assert.deepEqual(names(b.buildings),['center']);
  assert.deepEqual(names(c.added),['house']);
  assert.deepEqual(names(d.gone),['house']);
  assert.deepEqual(names(d.added),['farm']);
  assert.equal(d.row.live,true);
  assert.equal(w.save(),raw);
  assert.deepEqual(frames(World.load(raw)),frames(w));
});

test('aynı gün yapılan ve kaldırılan bina sabah görüntüsüne girmez, yeniden kurulan ayırt edilir', () => {
  const w = new World(2);
  w.removeBuilding(w.addBuilding('garden',29,28,true));
  const old = w.addBuilding('house',26,26,true);
  next(w);
  w.removeBuilding(old);
  const replacement = w.addBuilding('house',26,26,true);
  next(w);
  const [,a,b] = frames(w);
  assert.deepEqual(names(a.added),['house']);
  assert.deepEqual(b.gone.map(q=>q.id),[old.id]);
  assert.deepEqual(b.added.map(q=>q.id),[replacement.id]);
});

test('sis altındaki bir yapı ve eski kaydın bilinmeyen sabahları gösterilmez', () => {
  const w = new World(21);
  w.addBuilding('house',22,29,true);
  w.fog[23+w.size*30] = 1;
  assert.deepEqual(names(frames(w).at(-1).buildings),['center']);
  w.fog[23+w.size*30] = 0;
  next(w);
  const old = JSON.parse(w.save());
  for (const r of old.ledger.rows) delete r.sites;
  const loaded = World.load(JSON.stringify(old));
  assert.equal(frames(loaded).length,1);
  next(loaded);
  assert.equal(frames(loaded).length,2);
  assert.equal(frames(loaded)[0].added.length,0);
  assert.equal(frames(loaded)[0].row.day,3);
  assert.equal(loaded.ledger.rows.length,3);
});

test('60 sabah geçince en eski görüntü değişmeden kalır, değişmeyen binalar yeniden yazılmaz', () => {
  const w = new World(19);
  w.addBuilding('house',27,27,true);
  for (let i=0; i<LEDGER_DAYS+17; i++) next(w);
  const raw = w.save(), loaded = World.load(raw), f = frames(loaded);
  assert.equal(f.length,LEDGER_DAYS+1);
  assert.deepEqual(names(f[0].buildings),['center','house']);
  assert.deepEqual(names(f.at(-1).buildings),['center','house']);
  assert.equal(f[0].added.length,0);
  assert.ok(loaded.ledger.rows.slice(1).every(r=>r.sites.length===0));
  assert.equal(loaded.save(),raw);
});

test('binlerce değişim sınırı aşınca önceki sayılar korunur ve yeni görüntü doğru kurulur', () => {
  const w = new World(12);
  for (let i=0; i<45; i++) {
    w.buildings = [w.center,...Array.from({length:48},(_,j)=>({
      id:w.nextId++,type:'wall',built:true,hp:1,x:25+j%12,y:25+(j/12|0),
    }))];
    next(w);
  }
  const rows = w.ledger.rows;
  assert.equal(rows.length,46);
  assert.ok(rows.reduce((s,r)=>s+(r.sites?.length ?? 0),0)<=SITE_LIMIT);
  const f = frames(w);
  assert.ok(f.length>=2 && f.length<rows.length);
  assert.deepEqual(f.at(-1).buildings.map(b=>b.id),w.buildings.map(b=>b.id));
  assert.equal(f.at(-1).added.length,0);
  assert.equal(f.at(-1).gone.length,0);
});

test('geçersiz yapı geçmişi sayıları, uyarıları veya köyü bozmaz', () => {
  const w = new World(17);
  next(w);
  w.ledger.watch.food = 1;
  const src = JSON.parse(w.save());
  for (const sites of ['x',[-2],[[2,'house',-1]],[[2,'house',0]],[[2,'constructor',88]],[[2,'house',1e6]],
    [[1,'house',1880]],[[2,'road',1880]],[[2,'house',1880,4]],Array(SITE_LIMIT+1).fill(1)]) {
    src.ledger.rows[1].sites = sites;
    const q = World.load(JSON.stringify(src));
    assert.equal(q.day,2);
    assert.equal(q.ledger.rows.length,2);
    assert.equal(q.ledger.watch.food,1);
    assert.equal(frames(q).length,1);
    assert.ok(q.ledger.rows.every(r=>!r.sites));
  }
});
