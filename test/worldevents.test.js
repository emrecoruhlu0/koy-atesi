import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';

test('Canlı Dünya Olayları II: Kuyrukluyıldız, Kıyı Mühendisi ve Gezgin Simyacı diğer sistemlerle etkileşir', () => {
  const w = new World(75, 'normal', 'valley');
  w.day = 7;
  w.res.gold = 200;
  w.res.mana = 20;

  const comet = w.triggerWorldEvent('Comet');
  assert.ok(comet && comet.kind === 'Comet');
  const manaBefore = w.res.mana, essBefore = w.alchemy.essence;
  assert.equal(w.answerAsk(comet.id, 1).ok, true);
  assert.equal(w.res.mana, manaBefore + 45);
  assert.equal(w.alchemy.essence, essBefore + 2);

  const eng = w.triggerWorldEvent('SeaEngineer');
  assert.ok(eng && eng.kind === 'SeaEngineer');
  const lensBefore = w.artisan.lenses;
  assert.equal(w.answerAsk(eng.id, 0).ok, true);
  assert.equal(w.artisan.lenses, lensBefore + 1);
  assert.ok(w.res.iron >= 10);

  const ped = w.triggerWorldEvent('AlchemistPeddler');
  assert.ok(ped && ped.kind === 'AlchemistPeddler');
  assert.equal(w.answerAsk(ped.id, 0).ok, true);
  assert.equal(w.potionStock('valor'), 1);
  assert.equal(w.potionStock('stonehide'), 1);

  const w2 = World.load(w.save());
  assert.ok(w2.worldEv.seen.includes('Comet'));
  assert.ok(w2.worldEv.seen.includes('AlchemistPeddler'));
});

test('Kış Mültecileri ve Yeraltı Sarsıntısı kararları nüfus, maden ve kaynakları günceller', () => {
  const w = new World(76, 'normal', 'valley');
  w.day = 13; // winter
  w.res.wood = 80;
  const popBefore = w.villagers.length;

  const ref = w.triggerWorldEvent('WinterRefugees');
  assert.equal(w.answerAsk(ref.id, 0).ok, true);
  assert.equal(w.villagers.length, popBefore + 2, '2 usta zanaatkâr köye katılmalı');

  const gemBefore = w.res.gem ?? 0;
  const tr = w.triggerWorldEvent('DeepTremor');
  assert.equal(w.answerAsk(tr.id, 0).ok, true);
  assert.equal(w.res.gem, gemBefore + 1);
  assert.ok(w.res.ore >= 20);
  assert.ok(w.res.coal >= 15);
});
