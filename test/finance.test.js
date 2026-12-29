import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { FINANCE } from '../public/src/sim/finance.js';

function marketWorld(seed = 61) {
  const w = new World(seed, 'normal', 'valley');
  w.res.gold = 50; w.res.wood = 200; w.res.stone = 200; w.res.food = 200; w.res.iron = 100;
  const m = { id: w.nextId++, type: 'market', x: 24, y: 24, w: 3, h: 3, built: true, hp: 120, maxHp: 120, lv: 1 };
  w.buildings.push(m);
  w.reindex();
  return w;
}

test('Lonca tahvili: kredi çekme, faiz işleme, erken ödeme ve itibar artışı', () => {
  const w = marketWorld(62);
  const g0 = w.res.gold;
  const r = w.takeLoan();
  assert.equal(r.ok, true);
  assert.equal(r.amount, FINANCE.loanAmount);
  assert.equal(w.res.gold, g0 + FINANCE.loanAmount);
  assert.equal(w.totalDebt(), FINANCE.loanAmount);

  // Bir gün geçince faiz işler
  w.day++;
  w.financeDawn();
  assert.ok(w.totalDebt() > FINANCE.loanAmount, 'günlük faiz borcu artırmalı');

  // Erken ödeme borcu kapatır ve itibarı artırır
  w.res.gold = 200;
  const rep = w.repayLoan();
  assert.equal(rep.ok, true);
  assert.equal(w.totalDebt(), 0);
  assert.equal(w.finance.credit, 1);
});

test('Temerrüt: vadesi geçen borç ödenemezse moral düşer ve 3 gün kredi kilitlenir', () => {
  const w = marketWorld(63);
  w.res.gold = 0;
  w.takeLoan();
  w.res.gold = 0;
  const m0 = w.morale;
  w.day += FINANCE.loanDays;
  w.financeDawn();
  assert.ok(w.morale < m0, 'temerrüt morali düşürmeli');
  assert.ok(w.finance.penaltyUntil > w.day, 'kredi kilitlenmeli');
  assert.equal(w.canTakeLoan().ok, false);
});

test('Ambar sigortası: yıkılan üretim binasından malzeme ve altın tazminatı döner', () => {
  const w = marketWorld(64);
  const tog = w.toggleInsurance();
  assert.equal(tog.ok, true);
  assert.equal(w.finance.insured, true);

  const sm = { id: w.nextId++, type: 'smithy', x: 20, y: 20, w: 2, h: 2, built: true, hp: 10, maxHp: 100, lv: 1 };
  w.buildings.push(sm);
  w.reindex();
  w.res.wood = 10; w.res.stone = 10; w.res.gold = 10;
  w.hurtBuilding(sm, 500);
  assert.ok(w.res.wood > 10 || w.res.stone > 10, 'sigorta yıkılan bina malzemesinin bir kısmını geri vermeli');
  assert.equal(w.res.gold, 10 + FINANCE.insureStipend);
  assert.equal(w.finance.paidClaims, 1);
});

test('Emtia vadeli kontratı: vadesinde mal varsa primli altın verir, yoksa ceza keser ve kayıt/yükleme korunur', () => {
  const w = marketWorld(65);
  const s = w.signContract('wood');
  assert.equal(s.ok, true);
  const qty = s.contract.qty, payout = s.contract.payout;

  // Kayıt/yükleme kontrolü
  const w2 = World.load(w.save());
  assert.equal(w2.finance.contracts.length, 1);

  // Başarılı teslim
  w2.res.wood = qty + 10;
  const g0 = w2.res.gold;
  w2.day += FINANCE.contractDays;
  w2.financeDawn();
  assert.equal(w2.res.gold, g0 + payout);
  assert.equal(w2.res.wood, 10);
  assert.equal(w2.finance.contracts.length, 0);

  // Başarısız teslim -> ceza
  w2.signContract('iron');
  w2.res.iron = 0;
  const m0 = w2.morale;
  w2.day += FINANCE.contractDays;
  w2.financeDawn();
  assert.ok(w2.morale < m0);
});
