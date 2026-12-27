import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, WATER, INVENT, ACTS, POWERS, FORMS, QUIRKS, PROBLEMS, TIME } from '../public/src/sim/data.js';
import { partsOf, keyOf, deviceCost, inventName } from '../public/src/sim/inventions.js';

const at = (x, y) => y * N + x;
const flat = (seed = 3) => {
  const w = new World(seed); w.age = 3; for (const k of Object.keys(w.res)) w.res[k] = 200;
  w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.spawnQueue = []; w.cores.forEach((c) => { c.x = 1; c.y = 1; });
  w.mapWater(); w.reindex(); return w;
};
const add = (w, type, x, y, mat) => { const b = w.addBuilding(type, x, y, true, mat); w.reindex(); return b; };
const learn = (w, key, o = {}) => { const i = { id: w.nextId++, key, name: inventName(key), by: { id: 1, n: 'Ayla' }, day: 1, lv: 1, grade: 1, quirks: [], how: 'works', kills: 0, wise: 0, ...o }; w.inv.list.push(i); return i; };
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };
const lab = (seed) => { const w = flat(seed); add(w, 'workshop', 36, 30); w.callInventor(w.adults[0]); return w; };

test('parçalar geçerli: her icadın adı, maliyeti ve menzili var', () => {
  for (const a in ACTS) for (const p in POWERS) for (const f in FORMS) { const k = keyOf([a], p, f); assert.deepEqual(partsOf(k), { acts: [a], power: p, form: f }); assert.ok(Object.values(deviceCost(k)).every((n) => n > 0)); assert.ok(!inventName(k).includes('undefined')); }
  assert.equal(inventName('throw+light.wind.arm'), 'Kollu Yel Fırlatıcı-Feneri');
  for (const q of Object.values(PROBLEMS)) assert.ok(q.acts.every((a) => ACTS[a]));
});
test('her oyunun doğası başka: aynı tohum aynı, farklı tohum farklı', () => {
  const map = (s) => { const w = new World(s); return Object.keys(POWERS).flatMap((p) => Object.keys(FORMS).map((f) => w.bondOf(p, f))).join(); };
  assert.equal(map(1), map(1)); assert.equal(new Set([1, 2, 3, 4, 5].map(map)).size, 5);
});
test('mucit atölyede kendi başına icat yapar ve malzeme öder', () => {
  const w = lab(5), wood = w.res.wood; assert.ok(w.beginWork('new').ok); assert.ok(run(w, 145, () => !w.inv.work)); assert.equal(w.inv.made + w.inv.failed, 1); assert.ok(w.res.wood !== wood || w.res.stone < 200); assert.ok(Object.keys(w.inv.known).length >= 1);
});
test('oyuncunun derdine çoğunlukla uygun, bazen beklenmedik çözüm gelir', () => {
  let fit = 0, odd = 0; for (let s = 1; s <= 60; s++) { const w = lab(s), r = w.askInventor('raid'); assert.ok(r.ok); if (PROBLEMS.raid.acts.includes(partsOf(r.work.key).acts[0])) fit++; else odd++; }
  assert.ok(fit > 35 && odd > 2, `${fit}/${odd}`);
});
test('denemeler çeşitli biter: çalışan, kusurlu, bambaşka ve patlayan', () => {
  const how = {}, names = new Set(); for (let s = 1; s <= 120; s++) { const w = lab(s), v = w.inventors[0], b = w.workshop; for (let n = 0; n < 4; n++) { const d = w.design(v), i = w.trial({ kind: 'new', ...d }, v, b); how[i?.how ?? 'blast'] = (how[i?.how ?? 'blast'] ?? 0) + 1; if (i) names.add(i.name); } }
  for (const k of ['works', 'bright', 'flawed', 'odd', 'blast']) assert.ok(how[k] > 8, JSON.stringify(how)); assert.ok(names.size > 150, `${names.size} ad`); assert.ok(how.works + how.bright > 200);
});
test('mucidin yaşadığı esin verir', () => {
  const w = lab(2), v = w.inventors[0]; v.mem = []; v.skill = { herder: 300 }; v.trait = 'diligent'; const n = { beast: 0 }; for (let k = 0; k < 200; k++) if (w.design(v).key.includes('beast')) n.beast++;
  v.skill = { mana: 300 }; let m = 0; for (let k = 0; k < 200; k++) if (w.design(v).key.includes('beast')) m++; assert.ok(n.beast > m * 1.4, `${n.beast} ${m}`);
});
test('icat kurulur, sayısı sınırlıdır ve sökünce malzeme döner', () => {
  const w = flat(); assert.equal(w.place('device', 40, 30, 'throw.spring.arm').ok, false); const i = learn(w, 'throw.spring.arm');
  const a = w.place('device', 40, 30, i.key); assert.ok(a.ok, a.reason); assert.equal(a.building.mat, i.key); assert.ok(w.place('device', 44, 30, i.key).ok); assert.equal(w.place('device', 48, 30, i.key).ok, false); i.lv = 2; assert.ok(w.place('device', 48, 30, i.key).ok);
  const wood = w.res.wood; w.demolish(40, 30); assert.equal(w.res.wood, Math.min(w.cap, wood + deviceCost(i.key).wood)); w.scrap(i); assert.ok(!w.buildings.some((b) => b.type === 'device'));
});
test('fırlatıcı vurur, püskürtücü geri atar, tanınan makine daha az vurur', () => {
  const hit = (key, o) => { const w = flat(); w.phase = 'night'; w.clock = TIME.day + TIME.dusk + 1; learn(w, key, o); add(w, 'device', 40, 30, key); const e = w.spawnEnemy('brute', { x: 45, y: 31 }); e.x = 44.5; e.y = 31.5; e.hp = e.maxHp = 5000; for (let k = 0; k < 400; k++) { w.clock = TIME.day + TIME.dusk + 1; w.step(); } return 5000 - e.hp; };
  const a = hit('throw.spring.arm'), b = hit('throw.spring.arm', { wise: 1 }); assert.ok(a > 60 && b < a * 0.8, `${a} ${b}`); assert.ok(hit('push.spring.arm') > 10);
});
test('barışçı icatlar işe yarar: ışık arındırır, sulayıcı ve çevirici hızlandırır, taşıyıcı depo olur, onarıcı onarır', () => {
  const w = flat(), put = (key, x, y) => { learn(w, key); return add(w, 'device', x, y, key); };
  put('light.spring.dome', 40, 30); w.corrupt[at(43, 31)] = 1; const farm = add(w, 'farm', 40, 34); put('water.spring.dome', 44, 34); const mill = add(w, 'sawmill', 24, 24); put('spin.spring.wheel', 27, 24); const h = put('haul.spring.arm', 20, 40); const wall = add(w, 'wall', 22, 30); wall.hp = 50; put('mend.spring.arm', 24, 30);
  assert.ok(w.lit[at(42, 31)]); const s0 = w.soilOf(farm), m0 = w.millBoost(mill); w.villagers.forEach((v) => { v.wait = 99; }); w.priority.build = 0; run(w, 12); assert.equal(w.corrupt[at(43, 31)], 0); assert.ok(w.soilOf(farm) > s0 + 0.1); assert.ok(w.millBoost(mill) > m0 + 0.1); assert.ok(w.depots.includes(h)); assert.ok(wall.hp > 60);
});
test('yakıtı biten icat durur, susuz su icadı zayıftır, huylar gücü değiştirir', () => {
  const w = flat(); learn(w, 'mend.fire.arm'); const b = add(w, 'device', 40, 30, 'mend.fire.arm'); w.res.wood = 0; w.feedDevice(b); assert.equal(w.runOf(b), 0); w.res.wood = 10; w.feedDevice(b); assert.ok(w.runOf(b) > 0.9); assert.equal(w.res.wood, 8);
  learn(w, 'mend.water.arm'); const c = add(w, 'device', 50, 30, 'mend.water.arm'), dry = w.runOf(c); w.terrain[at(53, 30)] = WATER; assert.ok(w.runOf(c) > dry * 2);
  const i = learn(w, 'throw.spring.arm', { quirks: ['owl'] }), d = add(w, 'device', 20, 20, i.key), day = w.runOf(d); w.phase = 'night'; assert.ok(w.runOf(d) > day * 1.5);
  for (const q of Object.keys(QUIRKS)) { i.quirks = [q]; assert.ok(w.runOf(d) >= 0); }
});
test('geliştirme kusuru giderir, birleştirme iki işi tek icada toplar', () => {
  const w = lab(4), v = w.inventors[0], b = w.workshop; w.irand = () => 0.01; const i = learn(w, 'throw.spring.arm', { quirks: ['noisy'] }), j = learn(w, 'light.sun.dome');
  assert.ok(w.refine(i).ok); w.trial(w.inv.work, v, b); assert.deepEqual(i.quirks, []); w.inv.work = null; w.inv.rest = 0; w.refine(i); w.trial(w.inv.work, v, b); assert.equal(i.lv, 2); w.inv.work = null; assert.equal(w.canImprove(i).ok, false); w.inv.rest = 0;
  assert.equal(w.canMerge(i, i).ok, false); assert.ok(w.merge(i, j).ok); w.trial(w.inv.work, v, b); const m = w.inv.list.at(-1); assert.equal(partsOf(m.key).acts.length, 2); assert.deepEqual(m.parents, [i.name, j.name]); w.inv.work = null; assert.equal(w.canMerge(m, i).ok, false);
});
test('mucit kendiliğinden çıkar; kayıt aynen sürer, eski kayıt da açılır', () => {
  const w = flat(9); add(w, 'workshop', 36, 30); w.day = INVENT.from; w.dawnInvent(); assert.equal(w.inventors.length, 1); assert.ok(w.inv.work); run(w, 30);
  const u = World.load(w.save()); run(w, 60); run(u, 60); assert.equal(u.save(), w.save());
  const o = JSON.parse(w.save()); delete o.inv; delete o.irng; for (const v of o.villagers) delete v.inventor; const old = World.load(JSON.stringify(o)); run(old, 5); assert.deepEqual(old.inv.list, []);
});
test('sistemlerin yöntem adları çakışmaz', async () => {
  const fs = await import('node:fs'), seen = {}, dir = new URL('../public/src/sim/', import.meta.url);
  for (const f of fs.readdirSync(dir)) { const s = fs.readFileSync(new URL(f, dir), 'utf8').replaceAll('\r', ''), at = s.search(/^export (const [A-Z][a-z]+ = \{|class World)/m); if (at < 0 || f === 'data.js') continue; for (const m of s.slice(at).matchAll(/^  (?:get )?([a-zA-Z]+)\([^)]*\) \{/gm)) { if (['constructor', 'if', 'for'].includes(m[1])) continue; assert.ok(!seen[m[1]] || seen[m[1]] === f, `${m[1]}: ${seen[m[1]]} ve ${f}`); seen[m[1]] = f; } }
  assert.ok(Object.keys(seen).length > 200);
});

test('buluş ekranı: her buluş tek bir ihtiyacın altında, gösterdiği binalar gerçek', async () => {
  const { NEEDS, USED, needOf } = await import('../public/src/needs.js'), { TECHS, BUILDINGS } = await import('../public/src/sim/data.js'), { WOES } = await import('../public/src/sim/minddata.js');
  const all = Object.values(NEEDS).flatMap((q) => q[3].split(' ')); assert.equal(new Set(all).size, all.length); for (const id in TECHS) if (!TECHS[id].deep && !TECHS[id].lost) assert.ok(needOf(id), id); for (const id of all) assert.ok(TECHS[id], id);
  for (const q of Object.values(NEEDS)) { assert.ok(BUILDINGS[q[2]], q[2]); for (const k of q[4]) assert.ok(WOES[k], k); } for (const id in USED) { assert.ok(TECHS[id], id); for (const k of USED[id]) assert.ok(BUILDINGS[k], k); }
});
