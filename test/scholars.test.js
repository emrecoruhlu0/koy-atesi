import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS, DEGREES, STUDY, TREATY, GOODS_WORD, PRICES, ALLIES } from '../public/src/sim/data.js';

function town() {
  const w = new World(5), c = w.center; w.terrain.fill(GRASS); w.fog.fill(0); w.corrupt.fill(0); w.hill.fill(0); w.enemies = []; for (const k of Object.keys(w.res)) w.res[k] = 150;
  w.addBuilding('townhall', c.x + 6, c.y - 7, true); w.addBuilding('market', c.x + 6, c.y + 6, true); const b = w.addBuilding('university', c.x - 9, c.y + 5, true); w.reindex(); w.day = 5; for (const v of w.villagers) v.born = -5; return { w, b };
}
test('üniversite bölüm seçilince öğrenci alır, süre dolunca diploma verir', () => {
  const { w, b } = town(); w.studyDawn(); assert.equal(w.studentsOf(b).length, 0); assert.ok(!w.setCourse(b, 'yok').ok); w.setCourse(b, 'economist'); const gold = w.res.gold, tax = w.taxOf(); w.studyDawn(); assert.equal(w.studentsOf(b).length, STUDY.seats); assert.equal(w.res.gold, gold - STUDY.fee * STUDY.seats);
  b.course = null; for (let i = 0; i < STUDY.days; i++) w.studyDawn(); assert.equal(w.skilled('economist'), STUDY.seats); assert.ok(w.degreeFx('economist') > 1 && w.taxOf() >= tax); assert.equal(w.wages(), STUDY.seats * STUDY.wage); assert.equal(w.cityBill().pay, w.wages());
  const q = World.load(w.save()); assert.equal(q.villagers.filter((v) => v.degree === 'economist').length, STUDY.seats);
});
test('altın yoksa öğrenci alınmaz; yıkılan üniversite öğrenciyi bırakır', () => { const { w, b } = town(); w.setCourse(b, 'doctor'); w.res.gold = 0; w.studyDawn(); assert.equal(w.studentsOf(b).length, 0); w.res.gold = 500; w.studyDawn(); w.removeBuilding(b); w.studyDawn(); assert.ok(w.villagers.every((v) => !v.study)); });
test('hekim hastayı iyileştirir, mühendis enerjiyi ve kendi işini hızlandırır', () => {
  const { w } = town(), [a, s] = w.villagers; a.degree = 'doctor'; s.sick = 3; w.studyDawn(); assert.ok(!s.sick); const p = w.degreeFx('engineer'); s.degree = 'engineer'; w.studyDawn(); assert.ok(w.degreeFx('engineer') > p); assert.equal(w.degreeWork(s, 'craft'), STUDY.hand); assert.equal(w.degreeWork(s, 'wood'), 1);
});
test('anlaşma dostluk ister, her sabah mal değiştirir, iki kez yetmezse bozulur', () => {
  const { w } = town(), a = w.allies[0]; a.bond = TREATY.trust - 1; assert.ok(!w.signTreaty(a, 0).ok); a.bond = 40; assert.ok(w.signTreaty(a, 0).ok); const t = w.treatiesOf(a)[0], g = w.res[t.give], h = w.res[t.get]; w.treatyDawn(); assert.equal(w.res[t.give], g - t.a); assert.ok(w.res[t.get] > h);
  const b = w.allies[1]; b.bond = 90; assert.ok(!w.canTreaty(b, 0).ok, 'postanesiz tek anlaşma'); w.addBuilding('post', w.center.x + 12, w.center.y, true); assert.ok(w.canTreaty(b, 0).ok);
  w.res[t.give] = 0; w.treatyDawn(); assert.ok(a.treaty); w.treatyDawn(); assert.equal(a.treaty, null); assert.ok(a.bond < 40);
});
test('bütün teklifler geçerli mal ve makul değer taşır', () => { for (let s = 1; s < 25; s++) { const w = new World(s); for (const id of Object.keys(ALLIES)) for (const t of w.treatiesOf({ id })) { assert.ok(GOODS_WORD[t.give] && GOODS_WORD[t.get] && t.give !== t.get); const k = (t.b * PRICES[t.get]) / (t.a * PRICES[t.give]); assert.ok(k > 0.7 && k < 3.2, `${t.give}->${t.get} ${k}`); } } });
test('diplomalar tanımlı', () => { for (const d of Object.values(DEGREES)) assert.ok(d.name && d.school && d.text && d.most); });
