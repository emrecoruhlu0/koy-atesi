import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { FRONTIER } from '../public/src/sim/frontier.js';
import { N, setSize } from '../public/src/sim/data.js';

test('Efendi ordugâhı: plan kurulduğunda haritada belirir, gündüz yıkılınca plan bozulur ve ödül verir', () => {
  const w = new World(51, 'normal', 'valley');
  w.day = FRONTIER.campFrom;
  w.lord.plan = { kind: 'arson', known: false, off: false, ambush: false, was: [...w.forecast.list], from: [...w.forecast.from] };
  w.frontierDawn();
  assert.ok(w.warcamp && w.warcamp.hp === FRONTIER.campHp, 'Ordugâh haritada belirmeli');

  const gold0 = w.res.gold, mana0 = w.res.mana;
  const c = w.raidWarcamp();
  assert.equal(c.ok, true, '3 kişilik baskın gönderilebilmeli');
  assert.equal(w.warcampParty().length, FRONTIER.campParty);

  w.hurtWarcamp(FRONTIER.campHp + 10, w.warcampParty()[0]);
  assert.equal(w.warcamp, null, 'Ordugâh yıkılınca kalkmalı');
  assert.equal(w.lord.plan.off, true, 'Efendi planı bozulmalı');
  assert.equal(w.res.gold, gold0 + FRONTIER.campGold);
  assert.equal(w.res.mana, mana0 + FRONTIER.campMana);
});

test('komşu yurt imdat ateşi: kurtarma birliği yollanınca yurt arınır ve kan kardeşliği artar', () => {
  try {
    const w = new World(7, 'normal', 'valley', null, 128);
    const q = w.camps[0];
    assert.ok(q, '128 haritada komşu yurdu olmalı');
    const a = w.allyOf(q.id);
    const b = w.addBuilding('barracks', w.center.x + 4, w.center.y, true);
    b.want = 2; w.musterGuards();
    const bond0 = a.bond;
    w.corrupt[q.y * N + q.x] = 1;
    w.campSiege = { id: q.id, x: q.x, y: q.y, day: w.day };
    w.onCampRescue({ camp: q.id }, 0);
    assert.equal(w.corrupt[q.y * N + q.x], 0, 'Kurtarılan yurdun karanlığı arınmalı');
    assert.equal(a.bond, Math.min(100, bond0 + FRONTIER.rescueBond), 'Dostluk +25 artmalı');
    assert.equal(w.campSiege, null);
  } finally { setSize(64); }
});

test('fiziksel casusluk: casus gönderilir, 2 gün sonra dönüp bilgi ve altın getirir; kayıt uyumlu', () => {
  const w = new World(53, 'normal', 'valley');
  w.day = FRONTIER.spyFrom;
  w.res.gold = 50;
  const a = w.allies[0];
  const r = w.sendSpy(a);
  assert.equal(r.ok, true);
  assert.equal(w.spies.length, 1);
  assert.equal(r.spy.spy, a.id);

  // Kayıt-yükleme uyumluluğu
  const w2 = World.load(w.save());
  assert.equal(w2.spies.length, 1);
  const spy = w2.villagers.find((v) => v.spy === a.id);
  assert.ok(spy);
  w2.day = spy.away;
  w2.comeBack(spy);
  assert.equal(spy.spy, undefined);
  assert.equal(w2.spies.length, 0);
});
