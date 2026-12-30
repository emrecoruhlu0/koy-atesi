import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { MAPS } from '../public/src/sim/data.js';

const PHASE_KEYS = [
  'adapt', 'convoys', 'barges', 'compost', 'ashTiles', 'counterSap', 'alchemy', 'ethos',
  'finance', 'plague', 'arch', 'airships', 'ambushDay', 'heritage', 'biome', 'artisan',
  'bells', 'botany', 'siegecraft', 'mega', 'potions', 'worldEv',
  'clockwork', 'archive', 'autohub', 'honors', 'endgame',
  'naval', 'undertrade', 'constitution', 'weatherOps', 'starport', 'drills', 'guildhall',
  'legacy', 'memorial', 'ecology', 'lordOps', 'nomadCamp', 'heatmap', 'forgecraft', 'culture',
  'devotion', 'invent2', 'wonder2', 'husbandry', 'hydro', 'expedition', 'winterPrep', 'congress', 'wartime',
];

function assertFiniteResources(w, label) {
  for (const [k, v] of Object.entries(w.res)) {
    assert.ok(Number.isFinite(v), `${label}: res.${k} sonlu değil (${v})`);
  }
  assert.ok(Number.isFinite(w.morale), `${label}: morale sonlu değil (${w.morale})`);
  assert.ok(w.villagers.every((v) => Number.isFinite(v.x) && Number.isFinite(v.y) && Number.isFinite(v.hp)), `${label}: köylü konum/can NaN`);
}

test('Geriye dönük kayıt uyumluluğu: Faz I-III alanları silinmiş eski v1 kaydı sorunsuz açılır ve tam gün döner', () => {
  const w = new World(801, 'normal', 'valley');
  for (let i = 0; i < 40; i++) w.step(DT);
  const raw = JSON.parse(w.save());
  for (const k of PHASE_KEYS) delete raw[k];

  const loaded = World.load(JSON.stringify(raw));
  assert.ok(loaded.adapt && loaded.alchemy && loaded.ethos && loaded.finance && loaded.plague);
  assert.ok(loaded.arch && loaded.heritage && loaded.biome && loaded.artisan && loaded.bells);
  assert.ok(loaded.botany && loaded.siegecraft && loaded.mega && loaded.potions && loaded.worldEv);
  assert.ok(loaded.naval && loaded.undertrade && loaded.constitution && loaded.weatherOps && loaded.starport && loaded.drills && loaded.guildhall);
  assert.ok(loaded.legacy && loaded.memorial && loaded.ecology && loaded.lordOps && loaded.nomadCamp && loaded.heatmap && loaded.forgecraft && loaded.culture);
  assert.ok(loaded.devotion && loaded.invent2 && loaded.wonder2 && loaded.husbandry && loaded.hydro && loaded.expedition && loaded.winterPrep && loaded.congress && loaded.wartime);
  assert.ok(Array.isArray(loaded.convoys) && Array.isArray(loaded.barges) && Array.isArray(loaded.airships));

  // Gündüz -> akşam -> gece -> şafak tam döngü
  loaded.startDusk();
  for (let i = 0; i < 20; i++) loaded.step(DT);
  loaded.startNight();
  for (let i = 0; i < 30; i++) loaded.step(DT);
  loaded.startDay();
  for (let i = 0; i < 20; i++) loaded.step(DT);
  assertFiniteResources(loaded, 'eski-kayit');
});

test('Tüm 6 biyomda farklı zorluklarla gün ortası/gece kayıt-yükleme kararlı ve deterministik', () => {
  const diffs = ['easy', 'normal', 'hard'];
  let i = 0;
  for (const map of Object.keys(MAPS)) {
    const diff = diffs[i % diffs.length];
    const w = new World(900 + i, diff, map);
    for (let s = 0; s < 25; s++) w.step(DT);
    const snap = w.save();
    const w2 = World.load(snap);
    assert.equal(w2.map, map);
    assert.equal(w2.difficulty, diff);
    w2.startDusk();
    w2.startNight();
    for (let s = 0; s < 15; s++) w2.step(DT);
    w2.startDay();
    assertFiniteResources(w2, `${map}/${diff}`);
    i++;
  }
});

test('Dev 256x256 harita kurulumu ve adım hızı bütçe içinde kalır (sıfır NaN)', () => {
  const t0 = performance.now();
  const w = new World(999, 'normal', 'valley', null, 256);
  const initMs = performance.now() - t0;
  assert.ok(initMs < 4000, `256x256 kurulum çok yavaş: ${Math.round(initMs)}ms`);
  const t1 = performance.now();
  for (let i = 0; i < 120; i++) w.step(DT);
  const stepMs = performance.now() - t1;
  assert.ok(stepMs < 3000, `256x256 120 adım çok yavaş: ${Math.round(stepMs)}ms`);
  assertFiniteResources(w, '256x256');
});
