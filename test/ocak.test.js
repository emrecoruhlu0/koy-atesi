import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { BUILD_ART } from '../public/src/art.js';
import { TRIALS, CALENDAR, weekly, sharedTrial, progress, finished, canSend, sendParcel, shipment, dockSite } from '../public/src/trials.js';
import { trialStore } from '../public/src/trial_store.js';

const [roof, nets, ridge] = TRIALS;

test('ortak rota Pazartesi UTC değişir, takvim döner, eski bağlantı hep aynı haritayı açar', () => {
  const epoch = Date.UTC(2026, 11, 28), week = 7 * 86400000;
  assert.equal(weekly(epoch - 1), CALENDAR.at(-1));
  assert.equal(weekly(epoch + week - 1), CALENDAR[0]);
  assert.equal(weekly(epoch + week), CALENDAR[1]);
  assert.equal(weekly(epoch + week * CALENDAR.length), CALENDAR[0]);
  const all = [...TRIALS, ...CALENDAR];
  assert.equal(new Set(all.map(t => t.id)).size, all.length);
  for (const t of all) {
    assert.equal(sharedTrial(`#ocak=${t.id}`), t);
    assert.ok(BUILD_ART[t.building]);
    assert.equal(shipment(t).need, shipment(t).batch * 3);
  }
  for (const hash of ['#dev', '#ocak=', '#ocak=w99999', '#ocak=roof&x=1', '#ocak=__proto__']) assert.equal(sharedTrial(hash), undefined);
});
const fresh = trial => ({ trial, sent: 0 });
const start = t => new World(t.seed, t.level, t.map, null, t.size);
function shelf() {
  const data = new Map([['koyatesi.save', 'ilk köy'], ['koyatesi.goc', 'ilk göç']]);
  const slots = trialStore(() => ({ getItem: k => data.get(k) ?? null, setItem: (k,v) => data.set(k,v) }));
  return { slots, data };
}

test('Ocak Yolları tekrarlanabilir, başlangıç ve kayıt sonrası aynı harita ile aynı hedefler', () => {
  assert.equal(new Set(TRIALS.map(t => t.id)).size, TRIALS.length);
  for (const t of TRIALS) {
    assert.ok(BUILD_ART[t.building], t.name);
    const w = start(t), run = fresh(t), before = w.save();
    assert.equal(progress(run, w).goals.length, 3);
    assert.equal(progress(run, w).goals[0].met, false);
    assert.equal(w.save(), before);
    assert.deepEqual(start(t).terrain, w.terrain);
    assert.deepEqual(progress(run, World.load(before)), progress(run, w));
  }
});

test('son şafakta ana hedef zorunlu, iki ek hedef yıldız verir, kayıp önceliklidir', () => {
  const run = fresh(roof), w = { housing: 11, day: 1, villagers: Array(9) };
  run.sent = 60;
  assert.equal(progress(run,w).stars, 0);
  w.day = 2;
  assert.equal(progress(run,w).stars, 3);
  w.housing = 7;
  assert.equal(progress(run,w).stars, 0);
  w.housing = 11;
  w.villagers = Array(7);
  assert.equal(progress(run,w).stars, 2);
  run.sent = 0;
  assert.equal(progress(run,w).stars, 1);
  w.over = { won: false };
  assert.equal(progress(run,w).stars, 0);
  w.day = 1;
  assert.ok(finished(run,w));
});

test('kıyı hedefi yürünebilir ve görünen bir iskele yeri bulur, sonra kurulan iskeleyi gösterir', () => {
  const w = start(nets), site = dockSite(w);
  assert.ok(site && Math.hypot(site.x - w.size / 2, site.y - w.size / 2) < 24);
  const fog = w.fog.slice();
  w.fog.fill(1);
  assert.equal(dockSite(w), null);
  w.fog.set(fog);
  assert.ok(w.place('dock',site.x - 1,site.y - 1).ok);
  assert.deepEqual(dockSite(w), { ...site, built: true });
});

test('taş geçidi yıkık kuleleri, temelleri ve başka kule tiplerini saymaz', () => {
  const run = fresh(ridge), w = { day: 4, buildings: [], tech: { done: [] } };
  const archer = { type: 'archer', built: true, hp: 1 };
  w.buildings.push(archer, archer, archer, { ...archer, hp: 0 }, { ...archer, built: false }, { ...archer, type: 'ballista' });
  assert.equal(progress(run,w).goals[0].now, 3);
  w.buildings.push(archer);
  assert.equal(progress(run,w).stars, 1);
});

test('her teslimat tam mal bedeli ister, üçüncü yükten ve süre dolduktan sonra kesinti olmaz', () => {
  for (const t of TRIALS) {
    const run = fresh(t), { key, batch, need } = shipment(t), w = { day: 1, res: { [key]: batch - 0.1 } };
    assert.equal(sendParcel(run,w), false);
    assert.equal(w.res[key], batch - 0.1);
    w.res[key] = need + batch;
    for (let i = 1; i <= 3; i++) {
      assert.ok(canSend(run,w) && sendParcel(run,w));
      assert.equal(run.sent, i * batch);
      assert.equal(w.res[key] + run.sent, need + batch);
    }
    assert.equal(sendParcel(run,w), false);
    w.day = t.nights + 1;
    assert.equal(sendParcel(fresh(t),w), false);
    assert.equal(w.res[key], batch);
  }
});

test('her yol kendi yükünü ve en yüksek yıldızını saklar, ana kayda ve göçe dokunmaz', () => {
  const { slots, data } = shelf(), run = fresh(roof), w = start(roof);
  assert.ok(sendParcel(run,w));
  assert.ok(slots.save(run,w));
  assert.ok(slots.save(fresh(nets),start(nets)));
  const back = slots.resume(roof,World.load);
  assert.equal(back.run.sent, 20);
  assert.equal(back.w.res.wood,w.res.wood);
  assert.deepEqual(slots.finish(roof,3), { best: 3, saved: true });
  assert.equal(slots.resume(roof,World.load),null);
  assert.ok(slots.save(fresh(roof),start(roof)));
  assert.equal(slots.finish(roof,1).best,3);
  assert.equal(slots.read(roof).best,3);
  assert.equal(slots.resume(nets,World.load).w.seed,nets.seed);
  assert.equal(data.get('koyatesi.save'),'ilk köy');
  assert.equal(data.get('koyatesi.goc'),'ilk göç');
});

test('bozuk kayıt, yanlış tohum, taşan yük ve kapalı depolama hataya yol açmaz', () => {
  const { slots, data } = shelf(), run = fresh(roof), w = start(roof);
  slots.save(run,w);
  const key = [...data.keys()].find(k => k.endsWith('.roof'));
  const slot = slots.read(roof);
  for (const raw of ['{', 'null', JSON.stringify({ ...slot, sent: 99 }), JSON.stringify({ ...slot, game: 'x' })]) {
    data.set(key,raw);
    assert.equal(slots.resume(roof,World.load),null);
    assert.equal(data.get(key),raw);
  }
  data.set(key,JSON.stringify(slot));
  assert.equal(slots.resume({ ...roof,seed: 999 },World.load),null);
  const blocked = trialStore(() => { throw new Error('kapalı'); });
  assert.ok(blocked.read(roof).error);
  assert.equal(blocked.save(run,w),false);
  assert.equal(blocked.finish(roof,2).saved,false);
  assert.equal(data.get('koyatesi.save'),'ilk köy');
});
