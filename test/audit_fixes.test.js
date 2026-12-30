import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { ENEMIES, LORE, TAINT } from '../public/src/sim/data.js';

function flatWorld(seed = 42) {
  const w = new World(seed, 'normal', 'valley');
  w.res.wood = 400; w.res.stone = 400; w.res.food = 400; w.res.gold = 400; w.res.iron = 200; w.res.mana = 200;
  return w;
}

test('boz kurt ağıl saldırısı sürüyü flock dizisiyle tutarlı azaltır ve damızlığı korur', () => {
  const w = flatWorld(101);
  const pen = { id: w.nextId++, type: 'pen', x: 30, y: 30, w: 3, h: 3, built: true, hp: 100, maxHp: 100, lv: 1, animal: 'sheep', herd: 3 };
  w.buildings.push(pen);
  w.reindex();
  const flock = w.flockOf(pen);
  assert.equal(flock.length, 3);
  flock[0].keep = true; // damızlık
  const keepId = flock[0].id;
  w.dogs = [];
  w.villagers.forEach((v) => { v.guard = false; });
  w.wolves = [{ id: w.nextId++, x: pen.x + 1.5, y: pen.y + 1.5, hp: 60, maxHp: 60, flee: false }];
  w.updateWolves(0.1);
  assert.equal(pen.herd, 2);
  assert.equal(pen.flock.length, 2, 'herd ve flock.length eşit kalmalı');
  assert.ok(pen.flock.some((a) => a.id === keepId), 'damızlık hayvan öncelikli korunmalı');
  assert.equal(w.wolves[0].flee, true);
});

test('onOldLetter doğumu <= 0 olan göçmen emektarı Türkçe metne bağlı kalmadan seçer', () => {
  const w = flatWorld(102);
  w.journey = 1;
  const v = w.adults[0];
  v.born = -4;
  v.mem = [{ day: 1, text: 'Migrated from old village' }];
  w.onOldLetter({ askAid: false }, 0);
  assert.ok(v.mem.some((m) => m.text === 'Eski köyden mektup aldı'));
});

test('hayalet gemi boğulmuşları dimstar buluşundan etkilenir ve voyageDawn limansız/merkezsiz çökmez', () => {
  const w = flatWorld(103);
  w.day = 12;
  w.phase = 'night';
  w.tech.done.push('dimstar');
  const cx = w.center.x, cy = w.center.y;
  w.ghosts = [{ id: w.nextId++, x: cx + 4.5, y: cy + 4.5, hp: 200, maxHp: 200, cool: 10, board: 0.05 }];
  w.seaTick(0.1);
  const drowned = w.enemies.find((e) => e.type === 'drowned');
  assert.ok(drowned, 'hayalet gemi boğulmuş çıkarmalı');
  const expected = Math.round(ENEMIES.drowned.hp * (1 + Math.max(0, w.warDay - 5) * 0.06) * LORE.dim);
  assert.equal(drowned.maxHp, expected);

  // voyageDawn: harbor ve center yokken çökmemeli
  w.voyage = { kind: 'wreck', harborId: 99999, ends: 20, asked: false };
  w.buildings = w.buildings.filter((b) => b.type !== 'center' && b.type !== 'harbor');
  w.reindex();
  assert.doesNotThrow(() => w.voyageDawn());
});

test('karanlık çıban ve ordugâh yıkımı Gölge Özü verir', () => {
  const w = flatWorld(104);
  const c = { id: w.nextId++, x: 10, y: 10, hp: 10, maxHp: TAINT.cystHp, born: 1 };
  w.cysts.push(c);
  w.popCyst(c);
  assert.equal(w.alchemy.essence, 2);

  w.warcamp = { id: w.nextId++, x: 12, y: 12, hp: 10, maxHp: 200 };
  w.smashWarcamp();
  assert.equal(w.alchemy.essence, 4);
});

test('gain(gold) ambar kapasitesi (cap) sınırına takılıp altını yutmaz', () => {
  const w = flatWorld(105);
  w.res.gold = w.cap + 120;
  w.gain('gold', 55);
  assert.equal(w.res.gold, w.cap + 175, 'altın ambar sınırından bağımsız artmalı');
});

test('WinterRefugees olayı karma (merhamet) değerini gerçekten swayKarma ile günceller', () => {
  const w = flatWorld(106);
  const k0 = w.karma ?? 0;
  w.onWinterRefugees({}, 0);
  assert.equal(w.karma, k0 + 8, 'kabul etmek +8 merhamet vermeli');
  w.onWinterRefugees({}, 2);
  assert.equal(w.karma, k0 + 3, 'geri çevirmek -5 merhamet düşürmeli');
});

test('Meyhane söylentisi Efendi planını gerçek plan.known ve karar kutusuyla açar', () => {
  const w = flatWorld(107);
  const tav = { id: w.nextId++, type: 'tavern', x: 25, y: 25, w: 2, h: 2, hp: 170, maxHp: 170, built: true, lv: 1 };
  w.buildings.push(tav);
  w.byId.set(tav.id, tav);
  w.res.gold = 50;
  w.lord.plan = { kind: 'arson', known: false, off: false, ambush: false, was: ['crawler'], from: [1] };
  // deterministik roll < 0.45 olan bir gün seç
  for (let d = 1; d < 40; d++) {
    w.day = d; w.rumorDay = 0; w.lord.plan.known = false; w.asks = [];
    const r = w.buyRumor();
    if (r.kind === 'intel') {
      assert.equal(w.lord.plan.known, true, 'lord.plan.known açılmalı');
      assert.ok(w.asks.some((a) => a.kind === 'Plan'), 'Plan karar kutusu açılmalı');
      return;
    }
  }
  assert.fail('40 gün içinde intel söylentisi tetiklenmedi');
});
