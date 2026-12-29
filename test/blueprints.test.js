import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { EXAMPLES, pattern, capture, selection, stamp, preview, transform, unqueue } from '../public/src/sim/blueprints.js';
import { BUILDINGS, GRASS, PLAN, STONE } from '../public/src/sim/data.js';

const home = EXAMPLES[0].plan, start = { x: 21, y: 24 };
const yard = () => {
  const w = new World(73);
  w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.corrupt.fill(0);
  w.sights = []; w.ruins = []; w.amount.fill(0); w.mapWater(); w.reindex();
  w.res.wood = w.res.stone = 200;
  return w;
};

test('üç hazır şablon sıraya girer, normal inşaat gerçek kaynakları harcar', () => {
  for (const {plan} of EXAMPLES) {
    const w = yard(), before = w.save(), stock = {...w.res};
    const show = preview(w,plan,start);
    assert.ok(show.ok);
    assert.equal(show.count,plan.parts.length);
    assert.deepEqual(show.cost,plan.cost);
    assert.equal(w.save(),before);
    const placed = stamp(w,plan,start);
    assert.equal(placed.length,plan.parts.length);
    assert.deepEqual(w.res,stock);
    const after = World.load(w.save());
    assert.deepEqual(after.plans,w.plans);
    after.runPlans();
    assert.equal(after.plans.length,0);
    for (const [k,n] of Object.entries(plan.cost)) assert.equal(stock[k]-after.res[k],n);
    for (const p of placed) {
      if (p.type === 'road') assert.equal(after.road[p.y*after.size+p.x],1);
      else {
        const b = after.buildingAt(p.x,p.y);
        assert.equal(b.type,p.type);
        assert.equal(b.built,false);
        assert.equal(b.lv,1);
      }
    }
  }
});

test('seçim yönü fark etmez, yarım yapılar ve Köy Ateşi alınmaz, planlar ve malzeme korunur', () => {
  const w = yard();
  const a = w.addBuilding('house',21,24,true,'clay');
  a.lv = 3; a.hp = 12;
  w.addBuilding('garden',25,24,true);
  w.plan('wall',23,25,'wood');
  w.road[24*w.size+23] = 1;
  const box = selection({x:25,y:26},{x:20,y:23});
  const before = w.save(), {plan} = capture(w,box);
  assert.deepEqual(box,{x:20,y:23,w:6,h:4});
  assert.equal(w.save(),before);
  assert.deepEqual(plan.parts.map(p=>p.type),['wall','house','road']);
  assert.deepEqual(plan.parts.find(p=>p.type==='house'),{type:'house',mat:'clay',x:0,y:0,w:2,h:2});
  assert.equal(capture(w,w.center).plan,null);
  const added = stamp(w,plan,{x:16,y:21});
  assert.equal(added.length,3);
  assert.ok(added.every(p => !p.lv && !p.kept && !p.hp));
  assert.equal(added[1].mat,'clay');
});

test('süs, su kanalı ve caddenin türü korunur, kilitli bir parça diğerlerini de durdurur', () => {
  const w = yard(), i = start.y*w.size+start.x;
  w.bloom[i] = BUILDINGS.tulip.bloom; w.ditch[i+1] = BUILDINGS.channel.ditch; w.road[i+2] = 2;
  const { plan } = capture(w,{...start,w:3,h:1});
  assert.deepEqual(plan.parts.map(b=>b.type),['tulip','channel','avenue']);
  const at = { x: 14,y: 17 };
  const before = w.save();
  assert.ok(preview(w,plan,at).blocked);
  assert.deepEqual(stamp(w,plan,at),[]);
  assert.equal(w.save(),before);
});

test('çakışan yollar tek kez ücretlendirilir, ikinci damga aynı planı çoğaltmaz', () => {
  const w = yard();
  w.road[start.y*w.size+start.x+2] = 2;
  w.plan('house',start.x,start.y,'wood');
  const c = preview(w,home,start);
  assert.equal(c.same,2);
  assert.deepEqual(c.cost,{wood:40,stone:1});
  assert.equal(stamp(w,home,start).length,2);
  const before = w.save();
  assert.deepEqual(stamp(w,home,start),[]);
  assert.equal(w.save(),before);
});

test('önizlemeden sonra gelen engel, harita sınırı veya dolu sıra kısmi plan bırakmaz', () => {
  for (const reason of ['new','edge','full','road','wall']) {
    const w = yard(), at = {...start};
    assert.equal(preview(w,home,at).ok,true);
    if (reason==='new') w.plan('wall',25,25);
    if (reason==='edge') at.x = w.size-4;
    if (reason==='road') w.road[25*w.size+25] = 1;
    if (reason==='wall') w.addBuilding('wall',25,25,true);
    if (reason==='full') while (w.plans.length<PLAN.max-2) w.plans.push({type:'wall',x:1,y:1,w:1,h:1});
    const before = w.save();
    assert.ok(preview(w,home,at).blocked,reason);
    assert.deepEqual(stamp(w,home,at),[]);
    assert.equal(w.save(),before);
  }
});

test('tekil araçla değiştirilebilen duvar veya küçük yapıyı şablon yıkmaz', () => {
  const w = yard();
  w.addBuilding('wall',start.x,start.y,true,'wood');
  const wall = pattern([{ type:'wall',x:0,y:0,mat:'stone' }]);
  assert.ok(w.canPlan('wall',start.x,start.y,'stone').ok);
  assert.equal(preview(w,wall,start).blocked,1);
  assert.deepEqual(stamp(w,wall,start),[]);
  assert.equal(w.buildingAt(start.x,start.y).mat,'wood');
});

test('yalnızca sırada kalan parçalar geri alınır, başlamış iş ve başka planlar korunur', () => {
  const w = yard();
  w.res.wood = 40;
  const first = stamp(w,home,start);
  const extra = w.plan('farm',16,16).plan;
  w.runPlans();
  assert.equal(w.res.wood,0);
  assert.equal(w.buildingAt(start.x,start.y).type,'house');
  assert.equal(unqueue(w,first),3);
  assert.deepEqual(w.plans,[extra]);
  assert.equal(w.planTiles.size,9);
  assert.equal(unqueue(w,first),0);
  assert.equal(w.res.wood,0);
  assert.ok(w.buildingAt(start.x,start.y));
});

test('sıraya ekleme reddedilirse plan kareleriyle birlikte kimlikler de geri döner', () => {
  const w = yard(), old = w.plan.bind(w);
  const another = old('farm',15,10).plan, before = w.save();
  w.plan = (...args) => w.plans.length === 3 ? {ok:false} : old(...args);
  assert.deepEqual(stamp(w,home,start),[]);
  assert.equal(w.save(),before);
  assert.equal(w.planTiles.size,9);
  assert.equal(w.plans[0],another);
});

test('kayalıklı önizleme uyarır, imar kuralları ve masraflar geçerlidir', () => {
  const w = yard(), i = start.y*w.size+start.x;
  w.terrain[i] = STONE; w.amount[i] = 15;
  assert.equal(preview(w,home,start).clear,1);
  stamp(w,home,start);
  w.runPlans();
  assert.equal(w.planAt(start.x,start.y).type,'house');
  assert.ok(!w.buildingAt(start.x,start.y));
  assert.equal(w.res.wood,160);
});

test('dönüş ve ayna geometriyi korur, uzun yapılar sadece yarım tur döner', () => {
  const stable = pattern([{ type:'stable',x:3,y:2 },{type:'well',x:1,y:3}]);
  const garden = EXAMPLES[1].plan;
  assert.equal(stable.quarter,false);
  assert.deepEqual(transform(transform(stable)),stable);
  assert.deepEqual(transform(transform(transform(transform(garden)))),garden);
  for (const p of [stable,garden,home]) assert.deepEqual(transform(transform(p,true),true),p);
  assert.equal(transform(home).w,2);
  assert.equal(transform(home).h,5);
});

test('yerel şablondaki bilinmeyen tür, malzeme, örtüşme ve sahte maliyet oyuna geçmez', () => {
  const h = {type:'house',x:0,y:0};
  for (const type of ['device','center','constructor','toString','__proto__','x',1]) assert.equal(pattern([{...h,type}]),null);
  for (const p of [null,[],[null],[h,h],[{...h,mat:'stone+'}],[{...h,mat:'__proto__'}],
    [{...h,x:-1}],[{...h,y:1.1}], [h,{...h,x:1}],Array(PLAN.max+1).fill(h)]) assert.equal(pattern(p),null);
  assert.deepEqual(pattern([{...h,w:1,h:1,cost:{},lv:9}]).cost,{wood:40});
});
