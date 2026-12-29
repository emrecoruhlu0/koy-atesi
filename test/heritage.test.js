import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { HERITAGE, CRESTS } from '../public/src/sim/heritage.js';

function legacyWorld(seed = 141) {
  const w = new World(seed, 'normal', 'valley');
  w.day = 10;
  w.res.food = 200; w.res.gold = 200;
  const clan = w.adults[0].clan;
  w.dynasties = [{ clan, score: 20, pop: 3, masters: 1, heroes: 0, ethos: 'craft' }];
  return { w, clan };
}

test('Boy Arması: tanınmış boya arma seçilir ve çalışma / dövüş bonusunu uygular', () => {
  const { w, clan } = legacyWorld(142);
  const v = w.adults[0];
  assert.equal(w.heritageWorkFx(v, 'craft'), 1);

  const r = w.setDynastyCrest(clan, 'anvil');
  assert.equal(r.ok, true);
  assert.equal(w.heritageWorkFx(v, 'craft'), CRESTS.anvil.fx);
  assert.equal(w.heritageWorkFx(v, 'food'), 1);

  w.setDynastyCrest(clan, 'shield');
  assert.equal(w.heritageWarFx(v), CRESTS.shield.fx);
});

test('Yıl Sonu Büyük Turnuvası: şampiyon seçer, nişan verir, rekabet/dostluk kurar ve turizm çekiciliği ekler', () => {
  const { w } = legacyWorld(143);
  const charm0 = w.charm();
  const r = w.holdGrandTournament('craft');
  assert.equal(r.ok, true);
  assert.equal(r.champ.tourneyChamp, true);
  assert.ok(w.heritageWorkFx(r.champ, 'food') >= HERITAGE.champFx);
  assert.ok(w.charm() >= charm0 + HERITAGE.charmPerTourney);
  assert.equal(w.canGrandTournament('archery').ok, false, '8 gün bekleme süresi işlemeli');

  if (r.runner) {
    assert.equal(r.champ.bonds?.find((x) => x.id === r.runner.id)?.kind, 'rival', 'turnuva finalistiyle rekabet bağı kurulmalı');
  }

  // Kayıt/yükleme mirası korur
  const w2 = World.load(w.save());
  assert.equal(w2.heritage.tourneys, 1);
  assert.equal(w2.heritage.lastChamp, w.heritage.lastChamp);
});
