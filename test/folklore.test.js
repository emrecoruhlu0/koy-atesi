import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { FOLKLORE, DISHES } from '../public/src/sim/folklore.js';
import { Sound, FX } from '../public/src/audio.js';
import { GRASS } from '../public/src/sim/data.js';

test('Gezgin ozan ve Söylenti Panosu: 5. günde destan yazar, söylenti satın alınır ve kayıtta kalır', () => {
  const w = new World(96, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0);
  w.addBuilding('tavern', w.center.x + 5, w.center.y, true);
  w.day = FOLKLORE.bardEvery;
  const gold0 = w.res.gold;
  w.bardDawn();
  assert.equal(w.bardsongs.length, 1);
  assert.equal(w.res.gold, gold0 + FOLKLORE.bardGold);

  // Söylenti satın al
  w.res.gold = 30;
  const r = w.buyRumor();
  assert.equal(r.ok, true);
  assert.equal(w.canBuyRumor().ok, false, 'Bekleme süresi bitmeden tekrar söylenti alınmaz');

  const w2 = World.load(w.save());
  assert.equal(w2.bardsongs.length, 1);
  assert.equal(w2.rumorDay, w.day);
});

test('Aşevi ve Fırın özel tarifleri: Şifalı Çorba, Tütsü Yahni ve Ballı Çörek çalışır', () => {
  const w = new World(97, 'normal', 'valley');
  w.terrain.fill(GRASS); w.corrupt.fill(0);
  w.addBuilding('kitchen', w.center.x + 5, w.center.y, true);
  w.addBuilding('bakery', w.center.x + 5, w.center.y + 3, true);

  // 1. Şifalı Çorba
  w.adults[0].sick = 2; w.res.herb = 5; w.res.veg = 8;
  assert.equal(w.feastDusk(), 'herbsoup');
  assert.ok(!w.adults[0].sick, 'Şifalı Çorba hastayı iyileştirmeli');

  // 2. Tütsü Yahni (kışın)
  w.day = 13; // kış
  w.res.smoked = 5; w.res.salt = 3;
  assert.equal(w.feastDusk(), 'smokestew');
  assert.equal(w.feastGuardFx(), DISHES.smokestew.guard);
  assert.equal(w.feastWarmth(), DISHES.smokestew.warmth);

  // 3. Ballı Çörek
  w.day = 2; // ilkbahar
  w.res.smoked = 0; w.res.meat = 0; w.res.honey = 4; w.res.food = 10;
  assert.equal(w.feastDusk(), 'honeycake');
  assert.equal(w.feastWorkFx(), DISHES.honeycake.work);
});

test('Dinamik müzik motoru: tüm mevsim, şenlik, tipi ve tutulma sahnelerinde hatasız çalışır', () => {
  const param = () => ({ value: 0, setValueAtTime() {}, linearRampToValueAtTime() {}, exponentialRampToValueAtTime() {}, setTargetAtTime() {} });
  const node = () => ({ connect(x) { return x; }, start() {}, stop() {}, gain: param(), frequency: param(), Q: param(), pan: param(), threshold: param(), knee: param(), ratio: param(), attack: param(), release: param(), type: '' });
  const fakeCtx = {
    state: 'running', sampleRate: 8000, currentTime: 0, destination: {},
    createGain: node, createOscillator: node, createBiquadFilter: node, createBufferSource: node,
    createStereoPanner: node, createDynamicsCompressor: node, createConvolver: node,
    createBuffer: (ch, len) => ({ getChannelData: () => new Float32Array(len) }),
  };
  const s = new Sound();
  s.init(fakeCtx);
  assert.ok(FX.bard && FX.horn2);
  for (const [phase, danger, scene] of [
    ['day', 0, { season: 'spring', sky: null, fest: false, boss: false }],
    ['day', 0, { season: 'summer', sky: null, fest: true, boss: false }],
    ['day', 0, { season: 'autumn', sky: null, fest: false, boss: false }],
    ['day', 0, { season: 'winter', sky: 'blizzard', fest: false, boss: false }],
    ['night', 6, { season: 'winter', sky: 'eclipse', fest: false, boss: true }],
  ]) {
    s.mood(phase, danger, scene);
    for (let n = 0; n < 16; n++) s.beat(n * 0.3, n);
  }
  assert.equal(s.play('bard'), true);
  assert.equal(s.play('horn2'), true);
});
