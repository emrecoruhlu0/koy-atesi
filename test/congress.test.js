import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { PRICES } from '../public/src/sim/data.js';
import { CONGRESS } from '../public/src/sim/congress.js';

test('Bölge Diplomatik Kongresi Ortak Ticaret Paktı kurar, rekabeti dindirir ve pazarda arbitraj doğurmaz', () => {
  const w = new World(41, 'normal', 'valley');
  w.res.gold = 120; w.res.food = 120;
  assert.equal(w.canHostCongress().ok, false, 'belediye/postane olmadan toplanamaz');

  w.addBuilding('townhall', 25, 25, true);
  w.addBuilding('market', 22, 25, true);
  assert.equal(w.canHostCongress().ok, false, 'dostluk 40 altında toplanamaz');

  // Tüm komşuları 50+ dost yap -> rekabet kalıcı dinmeli
  for (const a of w.allies) a.bond = 52;
  const sellBefore = w.price('iron').sell;
  const res = w.hostCongress();
  assert.equal(res.ok, true);
  assert.equal(res.calmed, true);
  assert.equal(w.pol.calm, true);
  assert.equal(w.rivalOf(w.allies[0].id), null, 'rekabet kalıcı dinmeli');
  assert.ok(w.congressPactActive());
  assert.ok(w.price('iron').sell >= sellBefore, 'satış fiyatı düşmemeli');

  // Sıfır arbitraj güvencesi (pakt + havalimanı + sayılar varken bile al-sat kâr bırakmamalı)
  w.tech.done.push('numbers');
  w.addBuilding('airport', 16, 16, true);
  for (const b of [0, 1, 2]) w.buildings.push({ ...w.center, id: 900 + b, type: 'storage', x: 0, y: 0 });
  for (const k of Object.keys(PRICES)) {
    for (const r of [0.5, 1, 1.5, 2]) {
      w.res.gold = 1e5; w.res[k] = 0; w.market[k] = r;
      let bought = 0;
      for (let i = 0; i < 6; i++) if (w.trade(k, true).ok) bought++;
      for (let i = 0; i < bought; i++) assert.ok(w.trade(k, false).ok);
      assert.ok(w.res.gold <= 1e5, `arbitraj tespit edildi: ${k} @ ${r}`);
    }
  }

  // Sabah pakt temettüsü ve dostluk
  const g0 = w.res.gold, b0 = w.allies[0].bond;
  w.congressDawn();
  assert.equal(w.res.gold, g0 + CONGRESS.dailyGold);
  assert.equal(w.allies[0].bond, Math.min(100, b0 + CONGRESS.dailyBond));

  // Kayıt-yükleme uyumu
  const loaded = World.load(w.save());
  assert.equal(loaded.congress.hosted, 1);
  assert.equal(loaded.pol.calm, true);
  assert.equal(loaded.congressPactActive(), true);
});
