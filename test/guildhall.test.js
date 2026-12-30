import { test } from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { CARAVAN_TIERS, GUILDHALL } from '../public/src/sim/guildhall.js';

test('Lonca şaheser siparişi ve ticaret kervanı yatırımı çalışır, kayıt uyumludur', () => {
  const w = new World(47);
  w.res.gold = 300; w.res.plank = 50; w.res.block = 50;
  const tav = { id: w.nextId++, type: 'tavern', x: 25, y: 25, w: 2, h: 2, hp: 170, maxHp: 170, built: true, lv: 1 };
  const mkt = { id: w.nextId++, type: 'market', x: 28, y: 25, w: 2, h: 2, hp: 170, maxHp: 170, built: true, lv: 1 };
  w.buildings.push(tav, mkt);
  w.byId.set(tav.id, tav);
  w.byId.set(mkt.id, mkt);

  // Büyük usta yokken şaheser siparişi kilitli
  assert.equal(w.canCommissionMasterwork(tav).ok, false);
  // Bir lonca veya büyük usta ekleyince açılır
  w.guilds.push({ id: 'smiths', headId: w.adults[0].id, headName: w.adults[0].name, count: 3 });
  assert.equal(w.canCommissionMasterwork(tav).ok, true);
  const goldBefore = w.res.gold;
  const cr = w.commissionMasterwork(tav);
  assert.equal(cr.ok, true);
  assert.ok(tav.masterwork && w.masterworks.length === 1);
  assert.equal(w.res.gold, goldBefore - GUILDHALL.commissionCost.gold);
  assert.equal(w.canCommissionMasterwork(tav).ok, false, 'aynı yapıya ikinci şaheser yapılmaz');

  // Kervan yatırımı
  assert.equal(w.canInvestCaravan('bold').ok, true);
  const inv = w.investCaravan('bold');
  assert.equal(inv.ok, true);
  assert.equal(w.canInvestCaravan('safe').ok, false, 'yolda kervan varken ikincisi yollanmaz');

  // Vade günü gelince ödeme gelir
  const gPre = w.res.gold;
  const gemPre = w.res.gem;
  w.day = inv.venture.dueDay;
  w.guildhallDawn();
  assert.equal(w.guildhall.venture, null);
  assert.equal(w.guildhall.venturesDone, 1);
  assert.ok(w.res.gold >= gPre + CARAVAN_TIERS.bold.minReturn);
  assert.ok(w.res.gem >= gemPre + 1);

  // Piyasa özeti ve kayıt/yükleme
  const out = w.marketOutlook();
  assert.ok(out.cheap && out.high);
  const w2 = World.load(w.save());
  assert.equal(w2.guildhall.venturesDone, 1);
  assert.equal(w2.guildhall.commissions, 1);
});
