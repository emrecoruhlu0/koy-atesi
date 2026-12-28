import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, WATER, BUILDINGS, TIME } from '../public/src/sim/data.js';
import { MIND, WOES, CURES, CUSTOMS, POSTS, RIGS, RIG, VOICE } from '../public/src/sim/minddata.js';

const C = N / 2, at = (x, y) => y * N + x;
const flat = () => {
  const w = new World(3); w.terrain.fill(GRASS); w.amount.fill(0); for (const k of ['hill', 'reed', 'fog', 'corrupt', 'bloom', 'road', 'ditch', 'tread', 'rig']) w[k].fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.ruins = []; w.enemies = []; w.wild = []; w.lodes = []; w.cores.length = 1; w.cores[0].x = 2; w.cores[0].y = 2; w.river = null; w.age = 1; w.day = 5; w.clock = 30;
  for (const k in w.res) w.res[k] = 100; for (const v of w.villagers) { v.born = -5; v.guard = 0; v.trait = 'diligent'; w.mindOf(v); } w.traceRiver(); w.mapWater(); w.reindex(); return w;
};
const run = (w, s, stop) => { for (let t = 0; t < s; t += 0.05) { w.step(); if (stop?.()) return true; } return false; };
const hurt = (w, k, x, y, n = WOES[k].need) => { for (const v of w.adults) w.suffer(v, k, n / 3, x, y); }, hold = (w) => { w.circle.last = 0; w.council(); }, start = (w) => { w.circle.talk = null; w.startWorks(); };

test('her derdin çaresi, her çarenin derdi ve sözü var', () => {
  for (const id in CURES) { const d = CURES[id]; assert.ok(WOES[d.woe], id); assert.ok(d.pitch && d.name && d.fam && d.step, id); if (d.step > 1) assert.ok(Object.values(CURES).some((q) => q.fam === d.fam && q.step === d.step - 1), id); } for (const k in WOES) assert.ok(Object.values(CURES).some((d) => d.woe === k) || Object.values(CUSTOMS).some((d) => d.woes.includes(k)), k); for (const k in CUSTOMS) assert.ok(CUSTOMS[k].woes.every((q) => WOES[q])); for (const k in VOICE) assert.ok(VOICE[k].length);
});
test('dert gerçekten yaşanır: ıslanan, korkan ve yükü uzaktan taşıyan bunu taşır', () => {
  const w = flat(), v = w.villagers[0]; w.ford = new Uint8Array(N * N); w.ford[at(C + 6, C)] = 1; for (let k = 0; k < 40; k++) w.footfall(v, at(C + 6, C)); assert.equal(w.woeOf(v).k, 'wet'); assert.match(w.mindLines(v).join(' '), /Derdi: dereden/); w.rig[at(C + 6, C)] = RIG.stones; const n = w.ache(v, 'wet'); w.footfall(v, at(C + 6, C)); assert.equal(w.ache(v, 'wet'), n);
  w.ageWoes(); assert.ok(w.ache(v, 'wet') < n && w.ache(v, 'wet') > 0); for (let k = 0; k < 8; k++) w.ageWoes(); assert.equal(w.woeOf(v), null);
});
test('meclis: dert konuşulur, oylanır, imece kurar, hüküm verilir ve öğrenilir', () => {
  const w = flat(); hurt(w, 'haul', C + 14, C + 3); hold(w); const q = w.circle.works[0]; assert.equal(q.cure, 'leanto'); assert.ok(q.votes[0] > q.votes[1]); assert.ok(w.circle.log[0].lines.length >= 3); assert.ok(w.person(w.circle.speaker)); for (const k in POSTS) assert.ok(w.person(w.circle.posts[k]));
  const wood = w.res.wood; start(w); assert.equal(q.state, 'build'); assert.equal(w.res.wood, wood - BUILDINGS.leanto.cost.wood); assert.ok(q.crew.length); assert.ok(run(w, 80, () => q.state === 'test'), q.state); const by = w.person(q.by); assert.equal(by.mind.know.store ?? 1, 1);
  for (const v of w.adults) { v.mind.now = {}; v.mind.old = {}; } w.day = q.done + MIND.judge; w.judge(); assert.equal(q.state, 'good'); assert.equal(by.mind.stand, 1); assert.ok(by.mind.tried.at(-1).ok); assert.equal(w.lore1('store'), 1); assert.ok(w.chron.some((c) => /sundurma/.test(c.text)));
});
test('işe yaramayan çare unutulmaz: köy susar, öneren ağırlık kaybeder, aynı kişi yeniden önermez', () => {
  const w = flat(); hurt(w, 'haul', C + 14, C + 3); hold(w); const q = w.circle.works[0]; start(w); run(w, 80, () => q.state === 'test'); hurt(w, 'haul', q.x, q.y, 60); w.day = q.done + 2; w.judge(); assert.equal(q.state, 'bad'); const by = w.person(q.by); assert.equal(by.mind.stand, -1); assert.ok(w.circle.quiet.leanto > w.day); w.circle.quiet = {}; assert.notEqual(w.think({ k: 'haul', x: C - 12, y: C, who: [by] }, by)?.cure, 'leanto');
});
test('ikinci adım ancak birincisini bilen varsa akla gelir', () => {
  const w = flat(), p = { k: 'fear', x: C + 8, y: C + 8, who: [] }, v = w.villagers[0]; assert.equal(w.think(p, v).cure, 'rag'); w.circle.quiet.rag = 99; assert.equal(w.think(p, v), null); w.villagers[1].mind.know.guard = 1; assert.equal(w.think(p, v).cure, 'archer'); w.villagers[1].mind.know = {}; assert.equal(w.think(p, v), null);
});
test('sorulsun denince sorar; istemezsen susar, istersen kurar; son günün işi tam geri alınır', () => {
  const w = flat(); w.setMode(0); hurt(w, 'haul', C + 14, C + 3); hold(w); const q = w.circle.works[0]; assert.equal(q.state, 'ask'); start(w); assert.equal(q.state, 'ask'); w.answerWork(q.id, false); assert.equal(q.state, 'bad'); assert.ok(w.circle.quiet.leanto >= w.day + MIND.hush);
  w.circle.quiet = {}; hurt(w, 'haul', C + 14, C + 3, 40); hold(w); const p = w.circle.works.findLast((q) => q.cure === 'leanto'), wood = w.res.wood; assert.ok(w.answerWork(p.id, true).ok); assert.ok(w.res.wood < wood); assert.ok(w.undoWork(p.id).ok); assert.equal(w.res.wood, wood); assert.equal(w.buildings.filter((b) => b.type === 'leanto').length, 0);
});
test('köy oyuncunun binasına, planına ve dokunulmaz yerine girmez, stoku bitirmez', () => {
  const w = flat(); w.paintZone(4, C + 4, C - 10, C + 24, C + 16); hurt(w, 'haul', C + 14, C + 3); const q = w.draft('leanto', { k: 'haul', x: C + 14, y: C + 3 }); assert.equal(q, null); w.zone.fill(0); w.plan('storage', C + 14, C + 3); const s = w.draft('leanto', { k: 'haul', x: C + 14, y: C + 3 }); assert.ok(!w.planTiles.has(at(s.x, s.y)));
  w.res.wood = 20; assert.equal(w.spare({ cost: { wood: 14 } }, true), false); w.res.wood = 100; assert.equal(w.spare({ cost: { wood: 14 } }, true), true); w.plans = []; w.res.wood = 60; assert.equal(w.spare({ cost: { wood: 40 } }, false), false);
});
test('derme çatma iş: taş dizilir, üstünden hızlı geçilir, üstüne bina kurulunca kalkar', () => {
  const w = flat(); w.setRig(at(C + 6, C + 6), RIG.gravel); assert.equal(w.walkCost(at(C + 6, C + 6)), RIGS[RIG.gravel].pace); assert.ok(w.place('house', C + 6, C + 6).ok); assert.equal(w.rig[at(C + 6, C + 6)], 0); w.setRig(at(C - 6, C + 6), RIG.rag); assert.ok(w.nearRig({ x: C - 4, y: C + 6 }, RIG.rag)); const o = World.load(w.save()); assert.equal(o.rig[at(C - 6, C + 6)], RIG.rag); assert.ok(o.nearRig({ x: C - 4, y: C + 6 }, RIG.rag));
});
test('töre: dert birikince kural konur, köy mutsuz olursa kendisi kaldırır', () => {
  const w = flat(); w.day = 9; hurt(w, 'dark', C + 5, C, 30); w.circle.quiet['~dark'] = 99; w.circle.quiet.lantern = 99; const lines = [], made = []; w.customTalk(lines, made); assert.ok(w.custom('homeward'), made.join()); const v = w.villagers[0]; v.x = C + 20; v.y = C; w.clock = TIME.day - 5; w.phase = 'day'; assert.equal(w.clocksOff(v), true); v.x = C + 3; assert.equal(w.clocksOff(v), false);
  for (const o of w.adults) o.mind.joy = 20; w.circle.customs[0].joy = 60; w.day += MIND.trial; w.customTalk(lines, made); assert.equal(w.custom('homeward'), false);
});
test('dostluk, küslük ve barış; bilgi konuşarak geçer', () => {
  const w = flat(), [, , a, b, c] = w.villagers; w.lean(a, b, -60); assert.equal(w.pals(a).foe, b); w.circle.speaker = c.id; w.lean(a, c, 100); w.lean(b, c, 100); for (let k = 0; k < 8 && w.pals(a).foe; k++) { a.mind.peace = 0; w.reconcile(w.adults, []); } assert.equal(w.pals(a).foe, null); a.mind.know.water = 2; for (const v of w.villagers) { v.x = C; v.y = C + 4; v.inside = 0; } for (let k = 0; k < 400; k++) w.chatter(); assert.ok(w.villagers.filter((v) => v.mind.know.water === 2).length > 2);
});
test('köy işi kendi dağıtır: yemek azalınca tarlaya çağırır, sorulsun modunda karışmaz', () => {
  const w = flat(); for (const k in w.res) w.res[k] = 0; w.circle.posts = { food: w.villagers[0].id }; w.callHands(); assert.ok(w.circle.hands.food > 1.3); assert.ok(w.circle.calls.food); assert.ok(w.yearn(w.villagers[1], 'food') < 1); w.setMode(0); assert.deepEqual(w.circle.hands, {});
});
test('eski kayıt: aklı olmayan köy açılır ve düşünmeye başlar', () => {
  const o = JSON.parse(new World(4).save()); delete o.circle; delete o.crng; delete o.rig; for (const v of o.villagers) delete v.mind; const w = World.load(JSON.stringify(o)); assert.equal(w.circle.mode, 2); run(w, 60); assert.ok(w.villagers[0].mind);
});
test('hayvancılığı seven köylünün kartında işin adı yazar', () => {
  const w = flat(), v = w.villagers[0]; w.mindOf(v).love = 'herd';
  const t = w.mindLines(v).join(' '); assert.match(t, /Gönlü çoban olmakta/); assert.doesNotMatch(t, /undefined/);
});
