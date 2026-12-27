import test from 'node:test';
import assert from 'node:assert/strict';
import { World, DT } from '../public/src/sim/world.js';
import { STEPS, TIPS } from '../public/src/guide.js';
import { EXTRA, BOONS, RIDE, MOAT, LOOKOUT, ORDER, ORDERS, ALLIES, ALLY, CHRON, TEMPERS, AGE, AGES, PATHS, N, IDEA, DEEDS, SIZES, RECIPES, EVOLVING, BLOODS, GENES, DOG, DOGS, TRAITS, GOODS, BAZAAR, setSize, TIME, BUILDINGS, ANIMALS, HERD, WILD, ENEMIES, FOREST, GRASS, STONE, WATER, VILLAGER, TECHS, DIFFICULTY, RUINS, EVENTS, EVENT, SKILL, LEVELS, TRAP, WARDEN, CORE, LAYERS, CRAFT, BREAD_MOOD, MAPS, SEASONS, SEASON_DAYS, LOT, PRICES, SHIP, MARKET, TAX, SERVICE, TABLE, RATIONS, FOODS, FAMILY, HEALTH } from '../public/src/sim/data.js';
import { findPath, rectDist, flowField } from '../public/src/sim/path.js';
import { untag, genitive } from '../public/src/sim/ideas.js';
import { plain, inherit, gene, shows, newGenes, appetite, blood } from '../public/src/sim/genes.js';
import { play, placeNear, botTurn } from './bot.js';

const C = N / 2;
const run = (w, sec) => { for (let t = 0; t < sec; t += DT) w.step(); };
const rich = (seed = 1) => { const w = new World(seed); w.res = { wood: 200, stone: 200, food: 200, mana: 200 }; return w; };
/** Yalnızca çayır olan, karanlıksız dünya. */
const flat = () => { const w = rich(); for (const k of EXTRA) w.res[k] = 0; w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.mapWater(); w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; for (const v of w.villagers) { v.skill = {}; v.genes = plain(); v.trait = null; v.hp = VILLAGER.hp; v.mate = 0; } w.reindex(); return w; };
const instant = (w, type, x, y) => { const r = w.place(type, x, y); assert.ok(r.ok, r.reason); if (r.building) { r.building.hp = r.building.maxHp; w.finish(r.building); } return r.building; };

test('yol bulma duvarı dolanır, kapalı alana yol yok der', () => {
  const wall = new Set();
  for (let y = 0; y < 20; y++) wall.add(y * N + 10);
  const cost = (i) => (wall.has(i) ? Infinity : 1);
  const p = findPath(5, 5, { x: 15, y: 5, w: 1, h: 1 }, cost);
  assert.ok(p.length > 20);
  assert.ok(p.every((i) => !wall.has(i)));
  for (let y = 20; y < N; y++) wall.add(y * N + 10);
  assert.equal(findPath(5, 5, { x: 15, y: 5, w: 1, h: 1 }, cost), null);
});

test('akış alanı hedefe doğru azalır', () => {
  const f = flowField([0], () => 1);
  assert.equal(f[0], 0);
  assert.equal(f[5], 5);
  assert.equal(f[3 * N + 2], 5);
});

test('her harita oynanabilir: odun, taş ve çekirdek yolu var', () => {
  for (let s = 1; s <= 40; s++) {
    const w = new World(s);
    const near = (t, r) => { for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (w.terrain[y * N + x] === t && Math.hypot(x - C, y - C) < r) return true; return false; };
    assert.ok(near(FOREST, 13) && near(STONE, 14), `tohum ${s}`);
    for (const c of w.cores) assert.ok(w.getField()[c.y * N + c.x] < Infinity);
  }
});

test('aynı tohum aynı oyunu verir', () => {
  const a = play(7, 3).w, b = play(7, 3).w;
  assert.equal(a.save(), b.save());
});

test('yerleştirme kuralları ve maliyet', () => {
  const w = flat();
  const before = w.res.wood;
  assert.ok(w.place('house', 20, 20).ok);
  assert.equal(w.res.wood, before - BUILDINGS.house.cost.wood);
  assert.equal(w.place('house', 21, 21).ok, false, 'çakışma');
  assert.equal(w.place('house', N - 1, 5).ok, false, 'harita dışı');
  w.corrupt[10 * N + 10] = 1;
  assert.equal(w.place('wall', 10, 10).ok, false, 'bozuk toprak');
  w.terrain[12 * N + 12] = WATER;
  assert.equal(w.place('wall', 12, 12).ok, false, 'su');
  w.res.stone = 0;
  assert.equal(w.place('wall', 14, 14).poor, true);
});

test('şantiyeyi yıkmak tam iade, köy ateşi yıkılamaz', () => {
  const w = flat(), wood = w.res.wood;
  w.place('house', 20, 20);
  assert.ok(w.demolish(21, 21));
  assert.equal(w.res.wood, wood);
  assert.equal(w.demolish(C, C), false);
  assert.ok(w.center);
});

test('köylüler evi inşa eder, odun ve taş toplar', () => {
  const w = new World(3), s = { ...w.res };
  placeNear(w, 'house', C, C, 14, 4);
  run(w, 60);
  assert.ok(w.buildings.find((b) => b.type === 'house').built);
  assert.ok(w.res.wood > s.wood - BUILDINGS.house.cost.wood);
  assert.ok(w.res.stone > s.stone);
});

test('kapalı önceliğe kimse atanmaz', () => {
  const w = new World(3);
  Object.assign(w.priority, { build: 0, food: 0, wood: 0, stone: 3, mana: 0, herd: 0 });
  run(w, 5);
  assert.ok(w.villagers.some((v) => v.job));
  assert.ok(w.villagers.every((v) => !v.job || v.job.kind === 'stone'));
});

test('duvar köylüyü durdurur, kapı geçirir', () => {
  const w = flat();
  const wall = instant(w, 'wall', 20, 20), gate = instant(w, 'gate', 21, 20);
  assert.equal(w.walkCost(wall.y * N + wall.x), Infinity);
  assert.ok(w.walkCost(gate.y * N + gate.x) < Infinity);
});

test('biten binanın içinde kalan köylü dışarı çıkar', () => {
  const w = flat(), v = w.villagers[0];
  const b = w.place('house', 20, 20).building;
  v.x = 20.5; v.y = 20.5;
  w.finish(b);
  assert.equal(rectDist(Math.floor(v.x), Math.floor(v.y), b), 1);
});

test('gece herkes sığınır, sabah dışarı çıkar', () => {
  const w = flat();
  w.forecast.list = [];
  run(w, TIME.day + TIME.dusk + 10);
  assert.equal(w.phase, 'night');
  assert.ok(w.villagers.every((v) => v.inside));
  run(w, TIME.night);
  assert.equal(w.phase, 'day');
  assert.ok(w.villagers.every((v) => !v.inside));
  assert.ok(w.report);
});

test('aç kalan köylü zarar görür, morali düşer', () => {
  const w = flat();
  w.res.food = 0;
  const m = w.morale;
  w.startDusk();
  assert.ok(w.morale < m);
  assert.ok(w.villagers.every((v) => v.hp === VILLAGER.hp && w.vigor(v) < 1), 'ilk gece yalnızca güçsüz kalır');
  w.startDusk();
  assert.ok(w.villagers.every((v) => v.hp < VILLAGER.hp));
});

test('okçu kulesi düşmanı öldürür', () => {
  const w = flat();
  instant(w, 'archer', 20, 20);
  w.phase = 'night'; w.clock = TIME.day + TIME.dusk + 1;
  w.enemies.push({ id: 999, type: 'crawler', x: 18.5, y: 20.5, hp: 30, maxHp: 30, next: -1, t: 0 });
  run(w, 5);
  assert.equal(w.enemies.length, 0);
  assert.equal(w.stats.killed, 1);
});

test('düşman tam çevrili köyde duvarı kırıp içeri girer', () => {
  const w = flat();
  w.res.stone = 5000;
  for (let k = C - 5; k <= C + 5; k++) for (const [x, y] of [[k, C - 5], [k, C + 5], [C - 5, k], [C + 5, k]]) if (!w.buildingAt(x, y)) instant(w, 'wall', x, y);
  const walls = w.buildings.length;
  w.phase = 'night'; w.clock = TIME.day + TIME.dusk + 1;
  w.enemies.push({ id: 999, type: 'brute', x: C + 9.5, y: C + 0.5, hp: 1e6, maxHp: 1e6, next: -1, t: 0 });
  run(w, 45);
  assert.ok(w.buildings.length < walls);
  assert.ok(w.center.hp < w.center.maxHp);
});

const night = (w) => { w.phase = 'night'; w.clock = TIME.day + TIME.dusk + 1; };
const foe = (type, x, y, hp) => ({ id: 999, type, x, y, hp, maxHp: hp, next: -1, t: 0 });

test('kışla köylüyü bekçi yapar, köyün yarısından fazlasını almaz', () => {
  const w = flat(), a = instant(w, 'barracks', 20, 20);
  w.musterGuards();
  assert.equal(w.guardsOf(a).length, 3);
  instant(w, 'barracks', 24, 20);
  w.musterGuards();
  assert.equal(w.villagers.filter((v) => v.guard).length, 3, '7 köylüden en çok 3');
  a.want = 1;
  w.musterGuards();
  assert.equal(w.guardsOf(a).length, 1);
});

test('bekçi gündüz çalışır, gece nöbet yerine gider, siviller sığınır', () => {
  const w = flat(), b = instant(w, 'barracks', 20, 20);
  w.forecast.list = []; w.vigil = 0; // vardiya kapalı
  instant(w, 'farm', 26, 26);
  w.res.food = 60;
  run(w, 5);
  assert.ok(w.guardsOf(b).some((v) => v.job || v.carry));
  assert.ok(w.setPost(b, 24.2, 30.7));
  run(w, TIME.day + TIME.dusk + 15);
  assert.equal(w.phase, 'night');
  for (const v of w.villagers) {
    if (v.guard) assert.ok(!v.inside && Math.hypot(v.x - 24.5, v.y - 30.5) < 4);
    else assert.ok(v.inside);
  }
});

test('bekçiler düşmanı öldürür ama nöbet yerinden uzağa kovalamaz', () => {
  const w = flat(), b = instant(w, 'barracks', 14, 14);
  w.musterGuards(); w.setPost(b, 14, 18); night(w);
  for (const v of w.guardsOf(b)) { v.x = 14.5; v.y = 18.5; }
  w.enemies.push(foe('crawler', 11.5, 18.5, 30));
  run(w, 8);
  assert.equal(w.enemies.length, 0);
  assert.equal(w.guardsOf(b).length, 3);
  w.enemies.push(foe('brute', 50.5, 50.5, 1e6));
  run(w, 5);
  for (const v of w.guardsOf(b)) assert.ok(Math.hypot(v.x - 14.5, v.y - 18.5) < 4);
});

test('ağır yaralı bekçi sığınağa çekilir, iyileşince döner', () => {
  const w = flat(), b = instant(w, 'barracks', 24, 30);
  w.musterGuards(); night(w);
  const v = w.guardsOf(b)[0];
  v.hp = 20;
  run(w, 12);
  assert.ok(v.inside && v.rest);
  v.hp = 90;
  run(w, 1);
  assert.ok(!v.inside && w.onDuty(v));
});

test('kışla yıkılınca bekçi köylü olur, can oranı korunur', () => {
  const w = flat(), b = instant(w, 'barracks', 20, 20);
  w.musterGuards();
  const v = w.guardsOf(b)[0], k = v.hp / w.maxHp(v);
  w.demolish(20, 20);
  assert.equal(v.guard, 0);
  assert.ok(Math.abs(v.hp / VILLAGER.hp - k) < 1e-9);
});

test('binalar arasında kapalı kalan köylü kurtarılır, ulaşılamaz kaynağa gidilmez', () => {
  const w = flat(), v = w.villagers[0];
  for (let k = 9; k <= 13; k++) for (const [x, y] of [[k, 9], [k, 13], [9, k], [13, k]]) if (!w.buildingAt(x, y)) instant(w, 'wall', x, y);
  v.x = 11.5; v.y = 11.5; v.path = null;
  w.terrain[11 * N + 11] = FOREST; w.amount[11 * N + 11] = 25;
  w.res.wood = 0; w.reindex();
  assert.equal(w.canReach(w.villagers[1], { x: 11, y: 11, w: 1, h: 1 }), false);
  assert.equal(w.findJob('wood', w.villagers[1]), null);
  w.terrain[11 * N + 11] = GRASS; w.reindex();
  run(w, 5);
  assert.ok(w.canReach(v, w.center));
});

test('nöbet yeri geçilmez kareye konamaz', () => {
  const w = flat(), b = instant(w, 'barracks', 20, 20);
  w.terrain[10 * N + 10] = WATER;
  assert.equal(w.setPost(b, 10, 10), false);
  assert.equal(w.setPost(b, -1, 5), false);
  assert.equal(b.post, null);
});

test('teknoloji ağacı tutarlı: önkoşullar var, aynı dalda ve döngüsüz', () => {
  for (const [id, t] of Object.entries(TECHS)) {
    const seen = new Set([id]);
    for (let n = t.needs; n; n = TECHS[n].needs) { assert.ok(TECHS[n] && !seen.has(n), id); assert.equal(TECHS[n].branch, t.branch); seen.add(n); }
  }
});

test('araştırma: Bilge Evi, önkoşul ve malzeme ister; bilgeler bitirir', () => {
  const w = flat();
  assert.equal(w.research('arrows').ok, false, 'Bilge Evi yok');
  instant(w, 'library', 26, 26);
  assert.equal(w.research('bows').ok, false, 'önkoşul yok');
  const wood = w.res.wood;
  assert.ok(w.research('arrows').ok);
  assert.equal(w.res.wood, wood - TECHS.arrows.cost.wood);
  assert.equal(w.research('masonry').ok, false, 'aynı anda tek araştırma');
  run(w, 60);
  assert.ok(w.knows('arrows'));
  assert.equal(w.tech.active, null);
  assert.ok(w.canResearch('bows').ok || w.canResearch('bows').reason === 'Kaynak yetersiz');
});

test('araştırma iptalinde malzeme geri gelir', () => {
  const w = flat();
  instant(w, 'library', 26, 26);
  const before = { ...w.res };
  w.research('tools'); w.cancelResearch();
  assert.deepEqual(w.res, before);
  assert.equal(w.tech.active, null);
});

test('her teknoloji gerçekten bir şeyi değiştirir', () => {
  const snap = (w) => JSON.stringify([['wall', 'archer', 'ballista', 'light'].map((t) => [w.hpOf(t), w.damageOf(t), w.rangeOf(t)]), w.guardHp, w.guardDps, w.meal, w.cap,
    ['wood', 'stone', 'food', 'mana'].map((k) => w.gatherOf(k)), ['lightning', 'mend', 'purify'].map((s) => w.spellOf(s)),
    w.gatherOf('food', 'dock'), w.maxHp(w.villagers[0]), w.herdRate({}), w.canZone(), Object.entries(BUILDINGS).filter(([, d]) => d.tech).map(([, d]) => w.techGate(d)), w.hpOf('house', 1, 'clay'), w.bloodWork(w.villagers[0], 'craft'), sick(w), taught(w), child(w)]);
  const sick = (w) => { const v = w.villagers[0]; v.hungry = 1; w.day = 9; const r = w.riskOf(v); v.hungry = 0; w.day = 1; return r; };
  const taught = (w) => { const v = w.villagers[0]; v.skill = {}; v.genes = plain(); w.train(v, 'wood', 10); const x = v.skill.wood; v.skill = {}; return x; };
  const child = (w) => { const [p, c] = w.villagers; p.skill = { wood: 100 }; c.skill = {}; w.tree[c.id].p = [p.id]; const g = w.grand; w.grand = () => 0.5; w.comeOfAge(c); w.grand = g; const x = c.skill.wood; p.skill = {}; c.skill = {}; return x; };
  for (const id of Object.keys(TECHS).filter((id) => TECHS[id].tier < 3)) { // ileri kademeler lore.test.js içinde
    const w = flat(), a = snap(w);
    if (id === 'dawnfire') { // etkisi ışık kulesinin çekirdeği yakma hızında
      const burn = (learn) => { const x = flat(), c = x.cores[0]; if (learn) x.learn(id); instant(x, 'light', c.x + 3, c.y); run(x, 16); return c.maxHp - c.hp; };
      assert.ok(burn(true) > burn(false) * 1.8);
      continue;
    }
    w.learn(id);
    assert.notEqual(snap(w), a, id);
  }
});

test('Taş Ustalığı duran binaları ve sonradan kurulanları güçlendirir', () => {
  const w = flat(), a = instant(w, 'wall', 20, 20);
  a.hp = a.maxHp / 2;
  w.learn('masonry');
  assert.equal(a.maxHp, BUILDINGS.wall.hp * 1.5);
  assert.equal(a.hp, a.maxHp / 2);
  assert.equal(instant(w, 'wall', 22, 20).maxHp, a.maxHp);
});

test('teknoloji öncesi kayıt yüklenir', () => {
  const o = JSON.parse(new World(2).save());
  delete o.map; delete o.market; delete o.tax; delete o.hired; delete o.res.gold; delete o.seen; delete o.plans; delete o.res.plank; delete o.res.block; delete o.res.bread; delete o.priority.craft; for (const b of o.buildings) delete b.lv;
  delete o.tech; delete o.difficulty; delete o.ruins; delete o.event; delete o.lastEvent; o.enemies = []; for (const v of o.villagers) delete v.skill; delete o.priority.lore;
  const w = World.load(JSON.stringify(o));
  assert.deepEqual(w.tech.done, []);
  assert.equal(w.priority.lore, 1);
  assert.equal(w.level, DIFFICULTY.normal);
  assert.ok(w.ruins.length > 0);
  run(w, 3);
});

test('zorluk arttıkça saldırı ve karanlık büyür, başlangıç kaynağı azalır', () => {
  const levels = Object.keys(DIFFICULTY).map((k) => {
    const w = new World(4, k);
    const wood = w.res.wood;
    w.day = 12; w.makeForecast();
    const threat = w.forecast.list.reduce((s, t) => s + ENEMIES[t].budget, 0), before = w.corruptCount;
    w.forecast.list = [];
    run(w, 90);
    return { wood, threat, spread: w.corruptCount - before };
  });
  for (let i = 1; i < levels.length; i++) {
    assert.ok(levels[i].wood < levels[i - 1].wood);
    assert.ok(levels[i].threat > levels[i - 1].threat);
    assert.ok(levels[i].spread > levels[i - 1].spread);
  }
});

test('Kâbusta karanlık en savunmasız yönü seçer', () => {
  const w = new World(4, 'nightmare');
  w.terrain.fill(GRASS); w.corrupt.fill(0); w.res = { wood: 900, stone: 900, food: 100, mana: 100 };
  for (const c of w.cores.slice(1)) {
    const a = Math.atan2(c.y - C, c.x - C);
    instant(w, 'archer', Math.round(C + Math.cos(a) * 7), Math.round(C + Math.sin(a) * 7));
  }
  w.day = 3;
  for (let k = 0; k < 5; k++) { w.makeForecast(); assert.deepEqual(w.forecast.from, [w.cores[0].id]); }
});

test('zorluk kayıtla birlikte saklanır', () => {
  assert.equal(World.load(new World(2, 'hard').save()).difficulty, 'hard');
});

test('köylü iş yaptıkça ustalaşır, usta daha hızlı çalışır', () => {
  const w = flat();
  instant(w, 'farm', 26, 26);
  w.res.food = 0;
  run(w, 40);
  assert.ok(w.villagers.some((v) => v.skill.food > 10));
  const time = (xp) => {
    const x = flat();
    x.priority = { build: 3, food: 0, wood: 0, stone: 0, mana: 0, lore: 0 };
    x.villagers = [x.villagers[0]];
    x.villagers[0].skill = { build: xp };
    const b = x.place('barracks', 28, 26).building;
    let t = 0;
    while (!b.built && t < 2000) { x.step(); t++; }
    return t;
  };
  assert.ok(time(SKILL.xp[3]) < time(0) * 0.85);
});

test('köylü bildiği işi seçmeye yatkındır', () => {
  const w = flat();
  instant(w, 'farm', 26, 26);
  w.terrain[20 * N + 30] = FOREST; w.amount[20 * N + 30] = 25;
  w.res.food = 0; w.res.wood = 0;
  const v = w.villagers[0];
  w.villagers = [v];
  v.skill = { food: 600 }; w.pickJob(v); assert.equal(v.job.kind, 'food');
  v.skill = { wood: 600 }; v.job = null; w.pickJob(v); assert.equal(v.job.kind, 'wood');
});

test('her olay başlar; seçimli olaylar bedelini alır ve akşam biter', () => {
  for (const id of Object.keys(EVENTS)) { const w = flat(); w.startEvent(id); assert.ok(w.happening(id)); assert.equal(w.eventChoices().length > 0, !!EVENTS[id].choice, id); }
  const w = flat();
  w.startEvent('caravan');
  const pop = w.villagers.length, food = w.res.food;
  assert.ok(w.chooseEvent(0));
  assert.equal(w.villagers.length, pop + EVENT.guests);
  assert.equal(w.res.food, food - EVENT.guestFood);
  assert.equal(w.chooseEvent(0), false, 'ikinci kez seçilemez');
  const t = flat();
  t.startEvent('trader');
  t.res = { wood: 0, stone: 0, food: 0, mana: 0 };
  assert.equal(t.chooseEvent(0), false, 'malzeme yok');
  t.phase = 'dusk';
  assert.equal(t.eventChoices().length, 0);
});

test('kuraklık, mana taşması ve karanlık ay yalnızca süreleri içinde etkiler', () => {
  const w = flat(), food = w.gatherOf('food').yield, mana = w.gatherOf('mana').yield, range = w.rangeOf('archer');
  w.startEvent('drought'); assert.ok(w.gatherOf('food').yield < food);
  w.startEvent('surge'); assert.equal(w.gatherOf('mana').yield, mana * 2);
  w.startEvent('darkmoon'); assert.equal(w.rangeOf('archer'), range - EVENT.darkRange);
  w.day += 1;
  assert.equal(w.rangeOf('archer'), range);
});

test('kalıntılar köyden ulaşılabilir ve üstüne bina kurulamaz', () => {
  let total = 0;
  for (let s = 1; s <= 25; s++) {
    const w = new World(s);
    total += w.ruins.length;
    for (const r of w.ruins) {
      assert.ok(w.canReach(w.villagers[0], r), `tohum ${s}`);
      assert.equal(w.canPlace('wall', r.x, r.y).ok, false);
      assert.equal(w.ruinFoes(r).length, RUINS[r.type].foes.length);
    }
  }
  assert.ok(total >= 25 * 3);
});

test('keşif ekibi bekçileri yener ve ödülü alır; akşam yola çıkılmaz', () => {
  const w = flat(), b = instant(w, 'barracks', 28, 26);
  w.musterGuards();
  w.placeRuins();
  const r = w.ruins.find((k) => k.type === 'mine'), stone = w.res.stone;
  w.clock = TIME.day - 15;
  assert.equal(w.explore(r).ok, false);
  w.clock = 0;
  w.priority = { build: 0, food: 0, wood: 0, stone: 0, mana: 0, lore: 0 };
  assert.ok(w.explore(r).ok);
  assert.ok(w.guardsOf(b).every((v) => v.job.kind === 'scout'), 'önce bekçiler gider');
  assert.equal(w.explore(r).ok, false, 'aynı yere ikinci ekip gitmez');
  run(w, 60);
  assert.ok(!w.ruins.includes(r));
  assert.equal(w.res.stone, stone + RUINS.mine.reward.stone);
});

test('kütüphane süren araştırmayı bozmadan teknoloji öğretir', () => {
  const w = flat();
  instant(w, 'library', 26, 26);
  w.placeRuins();
  w.research('tools'); w.tech.progress = 12;
  w.claimRuin(w.ruins.find((k) => k.type === 'archive'));
  assert.equal(w.tech.done.length, 1);
  assert.equal(w.tech.active, 'tools');
  assert.equal(w.tech.progress, 12);
});

test('kalıntı yaratıkları yuvasında kalır, gün ışığında ölmez', () => {
  const w = new World(6), n = w.enemies.length;
  w.forecast.list = [];
  run(w, 90);
  assert.equal(w.enemies.length, n);
  for (const e of w.enemies) assert.ok(Math.hypot(e.x - e.home.x, e.y - e.home.y) < 6);
});

test('bina yükseltme malzeme ve emek ister, her türün gücünü artırır', () => {
  const w = flat();
  w.res = { wood: 900, stone: 900, food: 200, mana: 200 };
  const b = instant(w, 'archer', 28, 28), hp = b.maxHp, wood = w.res.wood, cost = w.upgradeCost(b).wood;
  assert.ok(w.upgrade(b).ok);
  assert.equal(w.res.wood, wood - cost);
  assert.equal(w.upgrade(b).ok, false, 'zaten yükseltiliyor');
  run(w, 40);
  assert.equal(b.lv, 2);
  assert.ok(b.maxHp > hp && w.damageOf('archer', 2) > w.damageOf('archer') && w.rangeOf('archer', 2) > w.rangeOf('archer'));
  w.levelUp(b);
  assert.equal(w.canUpgrade(b).ok, false, 'üst sınır');
  assert.equal(LEVELS.max, 3);
  const [h, c] = [w.housing, w.cap];
  w.levelUp(instant(w, 'house', 20, 20)); assert.equal(w.housing, h + 7);
  w.levelUp(instant(w, 'storage', 24, 20)); assert.equal(w.cap, c + 250);
  const f = instant(w, 'farm', 20, 24); w.levelUp(f); assert.equal(w.perk(f, 'slots'), 3);
  const k = instant(w, 'barracks', 20, 30); w.levelUp(k); assert.equal(k.want, 4);
  w.res.wood = 900; w.res.stone = 900; assert.ok(w.canUpgrade(w.center).ok, 'köy ateşi de yükselir');
});

test('yükseltilen binayı yıkınca harcananın yarısı, süren yükseltmenin tamamı gelir', () => {
  const w = flat();
  w.res = { wood: 100, stone: 100, food: 0, mana: 0 };
  const b = instant(w, 'house', 20, 20); // 60 kaldı
  w.levelUp(b); w.res.wood = 80;
  w.res.plank = 35;
  assert.deepEqual(w.upgradeCost(b), { plank: 35 }, '3. seviye tahta ister');
  assert.ok(w.upgrade(b).ok); assert.equal(w.res.plank, 0);
  w.demolish(20, 20);
  assert.equal(w.res.wood, 80 + Math.floor(40 * 2.25 * 0.5));
  assert.equal(w.res.plank, 35);
});

test('tuzak yaralar, yavaşlatır, beş kez kapanır; köylü ve düşman üstünden geçer', () => {
  const w = flat(), b = instant(w, 'trap', 20, 32);
  w.villagers = [w.villagers[0]]; w.villagers[0].inside = w.center.id; w.phase = 'night'; w.clock = 115;
  assert.ok(w.walkCost(32 * N + 20) < Infinity);
  let closed = 0;
  for (let i = 0; i < 400; i++) {
    if (!w.enemies.length) { const e = w.spawnEnemy('brute', w.cores[0]); e.x = 20.5; e.y = 32.5; e.hp = e.maxHp = 1e4; }
    w.enemies[0].x = 20.5; w.enemies[0].y = 32.5;
    w.step();
    closed += w.fx.splice(0).filter((f) => f.type === 'trap').length;
  }
  assert.equal(closed, Math.floor((1 - TRAP.wear) / TRAP.wear) + 1);
  assert.ok(w.buildings.includes(b), 'yıkılmaz');
  assert.ok(w.enemies[0].slow > 0 || w.enemies[0].hp <= 1e4 - closed * TRAP.damage);
});

test('kazıcı duvar halkasının altından geçer, sürüngen duvara vurur', () => {
  const hits = (type) => {
    const w = flat();
    w.res.stone = 9999;
    for (let x = 24; x <= 40; x++) for (let y = 24; y <= 40; y++) if (x === 24 || x === 40 || y === 24 || y === 40) instant(w, 'wall', x, y);
    w.phase = 'night'; w.clock = 111;
    for (const v of w.villagers) v.inside = w.center.id;
    const e = w.spawnEnemy(type, w.cores[0]); e.x = 20.5; e.y = 32.5; e.hp = e.maxHp = 1e6; e.next = -1;
    run(w, 12);
    return { hurt: w.buildings.some((b) => b.type === 'wall' && b.hp < b.maxHp), in: e.x > 24.9 };
  };
  assert.deepEqual(hits('burrower'), { hurt: false, in: true });
  assert.deepEqual(hits('crawler'), { hurt: true, in: false });
});

test('kule gölgeyi yalnızca ışıkta görür', () => {
  const shot = (light) => {
    const w = flat(), b = instant(w, 'archer', 14, 14);
    if (light) instant(w, 'light', 14, 12);
    w.phase = 'night'; w.clock = 111;
    const e = w.spawnEnemy('shade', w.cores[0]); e.x = 17.5; e.y = 14.5; e.hp = e.maxHp = 1e4; e.attacking = false;
    b.cool = 0; w.updateTower(b, BUILDINGS.archer, DT);
    return e.hp < 1e4;
  };
  assert.equal(shot(false), false);
  assert.equal(shot(true), true);
});

test('çekirdek bekçisi uyanır, yaşarken çekirdeği korur, bir kez gelir', () => {
  const w = flat(), c = w.cores[0], mana = (w.res.mana = 10); w.temperOf = () => ({});
  w.hurtCore(c, CORE.hp * 0.6);
  assert.equal(c.hp, CORE.hp * WARDEN.wakeAt);
  const e = w.wardenOf(c);
  assert.ok(e);
  w.hurtCore(c, 100); assert.equal(c.hp, CORE.hp * WARDEN.wakeAt);
  const v = World.load(w.save()); assert.ok(v.wardenOf(v.cores[0]), 'kayıttan sonra da korur');
  e.hp = 0; w.reapEnemies();
  assert.ok(w.res.mana >= mana + WARDEN.mana);
  w.hurtCore(c, 100); assert.equal(c.hp, CORE.hp * WARDEN.wakeAt - 100);
  assert.ok(!w.wardenOf(c));
  w.hurtCore(c, 9999); assert.equal(c.hp, 0);
});

test('çekirdek bekçisi çevresindeki her binaya birden vurur', () => {
  const w = flat(), a = instant(w, 'house', 10, 10), b = instant(w, 'archer', 13, 10);
  const e = w.spawnEnemy('warden', w.cores[0]); e.guard = true; e.x = 12.5; e.y = 11.5;
  w.priority = { build: 0, food: 0, wood: 0, stone: 0, mana: 0, lore: 0 };
  run(w, 4);
  assert.ok(a.hp < a.maxHp && b.hp < b.maxHp);
});

test('plan malzeme almaz; malzeme gelince sırayla kurulur', () => {
  const w = flat();
  w.priority = { build: 0, food: 0, wood: 0, stone: 0, mana: 0, lore: 0 };
  w.res = { wood: 0, stone: 0, food: 200, mana: 0 };
  assert.ok(w.plan('house', 20, 20).ok);
  assert.ok(w.plan('farm', 24, 20).ok);
  assert.equal(w.plan('farm', 25, 21).ok, false, 'planlar çakışmaz');
  run(w, 2);
  assert.equal(w.plans.length, 2);
  w.res.wood = 30; run(w, 2);
  assert.equal(w.plans.length, 2, 'ucuz olan öne geçmez');
  w.res.wood = 45; run(w, 2);
  assert.deepEqual(w.plans.map((p) => p.type), ['farm']);
  assert.ok(w.buildings.some((b) => b.type === 'house'));
  w.plan('house', 30, 20); w.hastenPlan(w.plans[1]);
  assert.equal(w.plans[0].type, 'house');
  assert.equal(World.load(w.save()).plans.length, 2);
  assert.ok(w.demolish(24, 20), 'yıkma aracı planı siler');
  assert.equal(w.plans.length, 1);
});

test('ağaç ve kayadaki plan yeri önce temizlenir, depo dolu olsa bile', () => {
  const w = flat();
  for (const [x, y, t] of [[28, 26, FOREST], [29, 26, STONE], [31, 26, FOREST]]) { w.terrain[y * N + x] = t; w.amount[y * N + x] = 6; }
  w.reindex();
  w.res = { wood: w.cap, stone: w.cap, food: w.cap, mana: 0 };
  assert.equal(w.canPlace('road', 28, 26).ok, false, 'yol hemen döşenir, ağaç kesilmeden olmaz');
  assert.ok(w.plan('wall', 28, 26).ok && w.plan('wall', 29, 26).ok);
  run(w, 60);
  assert.equal(w.plans.length, 0);
  assert.equal(w.buildings.filter((b) => b.type === 'wall').length, 2);
  assert.equal(w.terrain[26 * N + 31], FOREST, 'depo doluyken plansız ağaç kesilmez');
});

test('gece plan kurulmaz; elle kurulan bina altındaki planı siler', () => {
  const w = flat();
  w.phase = 'night'; w.clock = 115;
  w.plan('house', 20, 20); run(w, 2);
  assert.equal(w.plans.length, 1);
  w.place('farm', 21, 21);
  assert.equal(w.plans.length, 0);
});

test('yıkılan binalar sabah yeniden planlanabilir', () => {
  const w = flat(), b = instant(w, 'house', 20, 20);
  w.res.wood = 0; w.startDusk(); w.hurtBuilding(b, 1e5); w.startNight(); w.startDay();
  assert.equal(w.planRuined(), 1);
  assert.equal(w.planRuined(), 0, 'ikinci kez eklenmez');
  assert.equal(w.plans[0].type, 'house');
});

test('katmanlar geçerli değer verir ve oyunun gidişini değiştirmez', () => {
  const w = flat(), i = 24 * N + 24, before = w.layer('threat').reduce((s, v) => s + (v < 0), 0);
  assert.equal(w.layer('defence')[i], 0);
  instant(w, 'archer', 24, 24); instant(w, 'light', 14, 14);
  assert.ok(w.layer('defence')[i] > 0);
  assert.ok(w.layer('light')[14 * N + 14] > 0);
  assert.ok(before > 10, 'saldırı yolu görünür');
  w.corrupt[5] = 1; assert.equal(w.layer('light')[5], -1);
  const save = w.save();
  for (const id of Object.keys(LAYERS)) for (const v of w.layer(id)) assert.ok(v >= -1 && v <= 1, id);
  assert.equal(w.save(), save);
});

test('atölyeler ham malzemeyi işler, yedeği korur, durdurulabilir', () => {
  for (const [type, c] of Object.entries(CRAFT)) {
    const w = flat(); w.age = Math.max(w.age, BUILDINGS[type].age ?? 0); if (BUILDINGS[type].tech) { w.tech.done.push(BUILDINGS[type].tech); w.res.iron = w.res.block = 200; } const b = instant(w, type, 28, 26), [raw, n] = c.use, [out, m] = c.make;
    w.priority = { build: 0, food: 0, wood: 0, stone: 0, mana: 0, lore: 0, craft: 1 };
    if (c.alt) w.res[c.alt.use[0]] = 0; if (c.also) w.res[c.also[0]] = 200;
    w.res[raw] = w.keepOf(b) + n * 2 + 1;
    run(w, 60);
    assert.equal(w.res[raw], w.keepOf(b) + 1, type);
    assert.equal(w.res[out], m * 2);
    assert.equal(w.craftBlock(b), 'poor');
    w.res[raw] = 200; b.off = true; run(w, 10);
    assert.equal(w.res[raw], 200, 'durduruldu');
    b.off = false; b.keep = 0.6; w.res[raw] = Math.round(w.cap * 0.6);
    assert.equal(w.craftBlock(b), 'poor', 'yedek oranı değişebilir');
    w.res[out] = w.cap;
    assert.equal(w.craftBlock(b), 'full');
  }
});

test('her harita türü oynanabilir ve kendine benzer', () => {
  const count = { valley: 0, coast: 0, islands: 0, highland: 0 }, rock = { ...count };
  for (const map of Object.keys(MAPS)) for (let s = 1; s <= 15; s++) {
    const w = new World(s, 'normal', map), f = w.getField();
    for (const c of w.cores) assert.ok(f[c.y * N + c.x] < Infinity, `${map} ${s}`);
    for (let i = 0; i < N * N; i++) { if (w.terrain[i] === WATER) count[map]++; if (w.terrain[i] === STONE) rock[map]++; }
    if (MAPS[map].sea) {
      let docks = 0;
      for (let y = 0; y < N; y++) for (let x = 0; x < N; x++) if (Math.hypot(x - C, y - C) < 22 && w.canPlan('dock', x, y).ok) docks++;
      assert.ok(docks > 3, `${map} ${s}: iskele yeri ${docks}`);
      assert.ok(w.landingSpot() >= 0);
    }
  }
  assert.ok(count.islands > count.coast && count.coast > count.valley);
  assert.ok(rock.highland > rock.valley * 1.4);
  assert.equal(World.load(new World(3, 'normal', 'coast').save()).map, 'coast');
});

/** Doğu yarısı deniz olan düz dünya. */
const shore = () => { const w = flat(); w.map = 'coast'; for (let y = 0; y < N; y++) for (let x = 44; x < N; x++) w.terrain[y * N + x] = WATER; w.mapWater(); w.reindex(); return w; };

test('iskele yalnızca geniş suyun kıyısına kurulur ve balık getirir', () => {
  const w = shore();
  assert.equal(w.canPlace('dock', 30, 20).ok, false, 'karaya kurulmaz');
  assert.equal(w.canPlace('dock', 50, 20).ok, false, 'açıkta kurulmaz');
  assert.equal(w.canPlace('house', 44, 20).ok, false);
  const pond = flat(); for (const [x, y] of [[20, 20], [21, 20], [20, 21], [21, 21]]) pond.terrain[y * N + x] = WATER;
  pond.mapWater(); pond.reindex(); assert.equal(pond.canPlace('dock', 20, 20).ok, false, 'küçük gölete kurulmaz');
  instant(w, 'dock', 44, 32);
  w.priority = { build: 0, food: 3, wood: 0, stone: 0, mana: 0, lore: 0, craft: 0 };
  w.res.fish = 0; run(w, 60);
  assert.ok(w.res.fish > 10, `balık ${w.res.fish}`);
});

test('mevsimler dörder gün sürer; kış ürünü azaltır, odun yakar, düşmanı yavaşlatır', () => {
  const w = flat(), at = (d) => { w.day = d; return w.season.id; };
  assert.deepEqual([1, 4, 5, 9, 13, 16, 17].map(at), ['spring', 'spring', 'summer', 'autumn', 'winter', 'winter', 'spring']);
  const y = [1, 5, 9, 13].map((d) => { w.day = d; return w.gatherOf('food').yield; });
  assert.ok(y[1] > y[0] && y[2] > y[1] && y[3] < y[0]);
  w.day = 13; const fish = w.gatherOf('food', 'dock').yield; assert.ok(fish > y[3], 'balık kışın daha iyi');
  const pop = w.villagers.length; w.res.wood = 50; w.startDusk(); assert.equal(w.res.wood, 50 - pop);
  w.res.wood = 0; w.res.food = 200; w.morale = 50; w.startDusk(); assert.ok(w.morale < 50);
});

test('ilkbaharda orman büyür, binaların üstüne çıkmaz', () => {
  const w = new World(5), trees = () => w.terrain.reduce((s, t) => s + (t === FOREST), 0), a = trees();
  for (let k = 0; k < 20; k++) w.regrow();
  assert.ok(trees() > a);
  for (const b of w.buildings) assert.notEqual(w.terrain[b.y * N + b.x], FOREST);
});

test('pazar: al-sat döngüsü kâr bırakmaz, fiyat alışverişle kayar', () => {
  for (const sea of [false, true]) {
    const w = shore(); instant(w, 'market', 20, 20);
    if (sea) { instant(w, 'dock', 44, 32); w.day = SHIP.every; }
    assert.equal(w.ship, sea);
    for (const b of [0, 1, 2]) w.buildings.push({ ...w.buildings.find((x) => x.type === 'center'), id: 900 + b, type: 'storage', x: 0, y: 0 });
    const res = { ...w.res, plank: 0, block: 0, bread: 0, gold: 1e5 }, market = { ...w.market };
    for (const k of Object.keys(PRICES)) for (const r of [0.5, 0.83, 1, 1.4, 2]) for (const n of [1, 2, 5, 12]) {
    w.res = { ...res, [k]: 0 }; w.market = { ...market, [k]: r };
    let bought = 0;
    for (let i = 0; i < n; i++) if (w.trade(k, true).ok) bought++;
    for (let i = 0; i < bought; i++) assert.ok(w.trade(k, false).ok);
    assert.ok(w.res.gold <= 1e5, `${k} ${r} ${n}`);
  } }
  const w = flat(); assert.equal(w.trade('wood', false).ok, false, 'pazarsız olmaz');
  instant(w, 'market', 20, 20); w.res.gold = 0; w.res.wood = LOT;
  const p = w.price('wood').sell; assert.ok(w.trade('wood', false).ok);
  assert.equal(w.res.gold, p); assert.ok(w.price('wood').sell <= p); assert.equal(w.trade('wood', false).ok, false);
});

test('vergi, göçmen ve onarım altınla çalışır', () => {
  const w = flat(); assert.equal(w.collectTax(), 0);
  instant(w, 'market', 20, 20); w.res.gold = 0; w.morale = 60;
  w.tax = 2; const n = w.collectTax(); assert.ok(n > 0); assert.equal(w.res.gold, n); assert.equal(w.morale, 60 + TAX[2].mood);
  w.res.gold = 200; w.phase = 'day';
  assert.equal(w.hire().reason, 'Evler dolu');
  const h = instant(w, 'house', 24, 20), pop = w.villagers.length;
  assert.ok(w.hire().ok && w.hire().ok); assert.equal(w.hire().ok, false); assert.equal(w.villagers.length, pop + 2);
  assert.equal(w.repairAll().ok, false); h.hp = 10; assert.ok(w.repairAll().ok); assert.equal(h.hp, h.maxHp);
  assert.equal(w.res.gold, 200 - 2 * SERVICE.settler - (SERVICE.repairBase + Math.ceil((h.maxHp - 10) / SERVICE.repairHp)));
});

test('gemi yalnızca denizde, iskeleyle ve gününde gelir', () => {
  const w = shore(); w.day = SHIP.every; assert.equal(w.ship, false);
  instant(w, 'dock', 44, 32); assert.equal(w.ship, true); assert.ok(w.shipSpot);
  assert.ok(w.trade('food', false).ok, 'pazarsız da ticaret olur');
  w.day++; assert.equal(w.ship, false);
  w.day = SHIP.every; w.map = 'valley'; assert.equal(w.ship, false);
});

test('boğulmuşlar kıyıdan çıkar ve yalnızca deniz haritasında gelir', () => {
  const w = shore(); w.day = 12;
  for (let k = 0; k < 30 && !(w.forecast.landing >= 0); k++) w.makeForecast();
  const i = w.forecast.landing; assert.ok(i >= 0);
  const e = w.spawnEnemy('drowned', w.cores[0]);
  assert.ok(Math.hypot(e.x - (i % N), e.y - Math.floor(i / N)) < 4);
  assert.ok(w.layer('threat')[i] !== 0);
  const v = flat(); v.day = 12;
  for (let k = 0; k < 30; k++) { v.makeForecast(); assert.ok(!v.forecast.list.includes('drowned')); }
});

test('köylüler bekçili kalıntının çevresinden dolaşır, temizlenince geçer', () => {
  const w = new World(1, 'normal', 'coast'), r = w.ruins[0], i = (r.y + 3) * N + r.x;
  assert.ok(w.lair[i]);
  if (w.terrain[i] < STONE) assert.ok(w.walkCost(i) > 5);
  for (const e of w.enemies) if (e.ruin === r.id) e.hp = 0;
  w.reapEnemies(); assert.equal(w.lair[i], 0);
  const p = play(1, 3, botTurn, 'normal', 'coast').w; // bu tohumda köylüler tek tek kalıntıya yürüyüp ölüyordu
  assert.ok(!p.over && p.villagers.length >= 6, `${p.villagers.length} köylü`);
});

test('kesme taş bekleyen plan ötekileri kilitlemez', () => {
  const w = flat();
  w.res = { wood: 100, stone: 100, food: 200, mana: 0, plank: 0, block: 0, bread: 0 };
  w.plan('rampart', 20, 20); w.plan('mason', 24, 20); w.plan('rampart', 21, 20);
  w.runPlans();
  assert.deepEqual(w.plans.map((p) => p.type), ['rampart', 'rampart']);
  assert.ok(w.buildings.some((b) => b.type === 'mason'));
});

test('ekmek önce yenir, yemeği korur ve morali artırır', () => {
  const w = flat(), pop = w.villagers.length;
  w.res = { wood: 0, stone: 0, food: 100, mana: 0, plank: 0, block: 0, bread: pop + 3 };
  w.morale = 50; w.startDusk();
  assert.equal(w.res.bread, 3); assert.equal(w.res.food, 100);
  assert.equal(w.morale, 54 + BREAD_MOOD);
  const m = w.meals;
  w.startDusk();
  assert.equal(w.res.bread, 0); assert.equal(w.res.food, 100 - (pop - 3) * w.meal);
  assert.equal(m, 3 + 100 / w.meal);
});

test('sur duvarın yerini alır ve daha sağlamdır; dolu kareye kurulmaz', () => {
  const w = flat(); w.res.block = 9;
  const wall = instant(w, 'wall', 20, 20), stone = w.res.stone;
  assert.equal(w.canPlace('wall', 20, 20).ok, false);
  const s = instant(w, 'rampart', 20, 20);
  assert.ok(!w.buildings.includes(wall) && w.buildings.includes(s));
  assert.ok(s.maxHp > wall.maxHp * 2);
  assert.ok(w.res.stone >= stone, 'duvarın taşının yarısı gelir');
  instant(w, 'house', 24, 24);
  assert.equal(w.canPlace('rampart', 24, 24).ok, false);
  instant(w, 'wall', 22, 20); assert.ok(w.plan('rampart', 22, 20).ok);
});

test('mancınık kalabalığın hepsine vurur, uzaktakine vurmaz', () => {
  const w = flat(); w.res.plank = 50; w.res.block = 50;
  const b = instant(w, 'catapult', 14, 14);
  const put = (x, y) => { const e = w.spawnEnemy('brute', w.cores[0]); e.x = x; e.y = y; e.hp = e.maxHp = 1000; return e; };
  const near = [put(18, 15), put(18.8, 15), put(18, 15.9)], far = put(12, 20);
  b.cool = 0; w.updateTower(b, BUILDINGS.catapult, DT);
  for (const e of near) assert.equal(e.hp, 1000 - BUILDINGS.catapult.damage);
  assert.equal(far.hp, 1000);
});

// ---------- yeni savunma binaları ----------
const rival = (w, x, y, type = 'brute', hp = 1000) => { const e = w.spawnEnemy(type, w.cores[0]); e.x = x; e.y = y; e.hp = e.maxHp = hp; return e; };
const fire = (w, b) => { b.cool = 0; w.updateTower(b, BUILDINGS[b.type], DT); };

test('kazan dibindeki herkese vurur, buz kulesi yavaşlatır, sayaç devirdiğini yazar', () => {
  const w = flat(); w.age = 3;
  const k = instant(w, 'cauldron', 14, 14), a = rival(w, 15.5, 14.5), b = rival(w, 13, 15, 'crawler', 5), far = rival(w, 19, 14.5);
  fire(w, k); assert.equal(a.hp, 1000 - BUILDINGS.cauldron.damage); assert.ok(b.hp <= 0); assert.equal(far.hp, 1000); assert.equal(k.kills, 1);
  const f = instant(w, 'frost', 20, 14); fire(w, f); fire(w, f); assert.ok(far.slow > 0 && a.slow > 0); assert.ok(w.fx.some((e) => e.type === 'frost'));
});

test('fırtına kulesi sıçrar, gölgeyi karanlıkta vurur, manasız susar', () => {
  const w = flat(); w.age = 3; w.res.block = 50;
  const s = instant(w, 'spark', 14, 14), row = [0, 1, 2, 3, 4].map((i) => rival(w, 18 + i, 15, 'shade'));
  w.lit.fill(0); w.res.mana = 10; s.aim = 'strong'; row[0].hp = 1500; const was = row.map((e) => e.hp); fire(w, s);
  assert.deepEqual(row.map((e, i) => e.hp < was[i]), [true, true, true, true, false]); assert.equal(w.res.mana, 9.5);
  const hp = row[0].hp; w.res.mana = 0; fire(w, s); assert.equal(row[0].hp, hp);
});

test('gözcü kuleleri hızlandırır ve gölgeyi gösterir, yıkılınca etkisi biter', () => {
  const w = flat(); w.age = 1;
  const a = instant(w, 'archer', 14, 14), e = rival(w, 17, 14.5, 'shade'); w.lit.fill(0);
  fire(w, a); assert.equal(e.hp, 1000);
  const o = instant(w, 'lookout', 15, 15); assert.ok(a.eye); w.lit.fill(0); fire(w, a); assert.ok(e.hp < 1000);
  a.cool = 1; w.updateTower(a, BUILDINGS.archer, 0.5); assert.ok(Math.abs(a.cool - (1 - 0.5 * LOOKOUT.haste)) < 1e-9);
  w.removeBuilding(o); assert.ok(!a.eye);
});

test('hendek yavaşlatır, düşman saldırmaz, köylü geçer', () => {
  const w = flat(); w.phase = 'night'; w.clock = 115;
  const m = instant(w, 'moat', 20, 32), dist = (x) => { const e = rival(w, x, 32.5); e.next = -1; const at0 = e.x; w.updateEnemy(e, DT); return Math.hypot(e.x - at0, e.y - 32.5); };
  const slow = dist(20.5), free = dist(15.5);
  assert.ok(Math.abs(slow / free - MOAT.pace) < 0.02, `${slow} ${free}`); assert.equal(m.hp, m.maxHp); assert.ok(w.walkCost(32 * N + 20) < Infinity);
});

test('sancak yalnız yakındaki bekçiye yarar, hedef seçimi işler, ileri kuleler çağ ister', () => {
  const w = flat(), v = w.villagers[0]; instant(w, 'banner', 20, 20);
  v.x = 21; v.y = 21; v.guard = 0; assert.equal(w.rallied(v), false); v.guard = 99; assert.equal(w.rallied(v), true); v.x = 40; assert.equal(w.rallied(v), false);
  const a = instant(w, 'archer', 14, 14), weak = rival(w, 12, 14.5, 'crawler', 50), strong = rival(w, 16, 14.5, 'crawler', 500);
  a.aim = 'weak'; fire(w, a); assert.ok(weak.hp < 50); a.aim = 'strong'; fire(w, a); assert.ok(strong.hp < 500);
  w.res.stone = w.res.mana = 200; assert.equal(w.canPlace('frost', 25, 25).ok, false); assert.match(w.canPlan('frost', 25, 25).reason, /Zanaat/); w.age = 1; assert.ok(w.canPlace('frost', 25, 25).ok);
});

test('ışık karanlığı durdurur, mana harcayıp arındırır', () => {
  const w = flat();
  instant(w, 'light', 20, 20);
  for (let i = 0; i < N * N; i++) if (!w.lit[i]) w.corrupt[i] = 1;
  for (let k = 0; k < 50; k++) w.spreadStep();
  for (let i = 0; i < N * N; i++) if (w.lit[i]) assert.equal(w.corrupt[i], 0);
  w.corrupt[20 * N + 22] = 1;
  const mana = w.res.mana;
  run(w, 3);
  assert.equal(w.corrupt[20 * N + 22], 0);
  assert.ok(w.res.mana < mana);
});

test('tüm çekirdekler sönünce kazanılır, köy ateşi sönünce kaybedilir', () => {
  const w = new World(1);
  for (const c of w.cores) { c.woke = true; w.hurtCore(c, 1e6); };
  assert.equal(w.over.won, true);
  const l = new World(1);
  l.hurtBuilding(l.center, 1e6);
  assert.equal(l.over.won, false);
});

test('büyüler mana harcar, mana yoksa çalışmaz', () => {
  const w = flat();
  w.enemies.push({ id: 999, type: 'crawler', x: 20, y: 20, hp: 30, maxHp: 30, next: -1, t: 0 });
  assert.ok(w.cast('lightning', 20, 20));
  assert.equal(w.enemies.length, 0);
  w.corrupt[20 * N + 20] = 1;
  assert.ok(w.cast('purify', 20.5, 20.5));
  assert.equal(w.corrupt[20 * N + 20], 0);
  w.res.mana = 0;
  assert.equal(w.cast('mend', 20, 20), false);
});

test('kayıt gece ortasında yüklenince oyun birebir devam eder', () => {
  const w = new World(5);
  for (let t = 0; t < (TIME.day + TIME.dusk + 25) / DT; t++) { w.step(); if (t % 20 === 0) botTurn(w); }
  assert.ok(w.enemies.some((e) => !e.home));
  const copy = World.load(w.save());
  assert.equal(copy.save(), w.save());
  run(w, 100); run(copy, 100);
  assert.equal(copy.save(), w.save());
});

test('bilinmeyen kayıt sürümü reddedilir', () => {
  assert.throws(() => World.load('{"saveVersion":99}'));
});

const longGame = (seed) => {
  {
    const w = new World(seed);
    for (let t = 0; t < 20 * (TIME.day + TIME.dusk + TIME.night) * 8 && !w.over; t++) {
      w.step();
      if (t % 20 === 0) botTurn(w);
      if (t % 200) continue;
      for (const [k, n] of Object.entries(w.res)) assert.ok(n >= 0 && Number.isFinite(n), k);
      for (const u of [...w.villagers, ...w.enemies]) {
        assert.ok(u.x >= 0 && u.y >= 0 && u.x < N && u.y < N);
        const i = Math.floor(u.y) * N + Math.floor(u.x);
        assert.ok(u.tun || w.terrain[i] < STONE || w.ford[i] || w.isSpan(w.buildingAt(Math.floor(u.x), Math.floor(u.y))?.type), 'birim kaya/su üstünde');
      }
      for (const e of w.enemies) assert.ok(ENEMIES[e.type]);
    }
  }
};
test('uzun oyunda değişmezler korunur, tohum 2', () => longGame(2));
test('uzun oyunda değişmezler korunur, tohum 4', () => longGame(4));

const larder = (w, o) => { w.res = { wood: 200, stone: 200, food: 0, fish: 0, veg: 0, mana: 0, plank: 0, block: 0, bread: 0, stew: 0, smoked: 0, gold: 0, ...o }; };
test('çeşitli sofra moral ve güç verir, grupları eşit tüketir', () => {
  const w = flat(), pop = w.villagers.length;
  larder(w, { food: 90, fish: 90, veg: 90 }); w.morale = 50; w.startDusk();
  assert.equal(w.table.kinds, 3); assert.equal(w.morale, 54 + TABLE.mood[3]);
  for (const k of ['food', 'fish', 'veg']) assert.ok(Math.abs(w.res[k] - (90 - pop * w.meal / 3)) < 1e-6);
  assert.ok(w.vigor(w.villagers[0]) > 1);
  larder(w, { food: 90 }); w.morale = 50; w.startDusk(); assert.equal(w.table.kinds, 1); assert.equal(w.morale, 54);
  larder(w, { stew: 40 }); w.startDusk(); assert.equal(w.table.kinds, 2, 'yahni iki grup sayılır');
  larder(w, { food: 90, fish: 3 }); w.startDusk(); assert.equal(w.res.fish, 0); assert.equal(w.table.hungry, 0, 'biten grubun payını kalan üstlenir');
});
test('taze yemek bozulur, hazır yemek bozulmaz, kışın yavaşlar', () => {
  const w = flat(); larder(w, { food: 100, fish: 100, veg: 100, smoked: 100, stew: 100, bread: 100 });
  w.spoil();
  assert.ok(w.res.fish < w.res.veg && w.res.veg < w.res.food && w.res.food < 100);
  assert.deepEqual([w.res.smoked, w.res.stew, w.res.bread], [100, 100, 100]);
  const lost = 100 - w.res.fish; w.res.fish = 100; w.day = 13; w.spoil(); assert.ok(100 - w.res.fish < lost);
});
test('tayın yemeği ve morali değiştirir', () => {
  const eat = (r) => { const w = flat(); larder(w, { food: 200 }); w.ration = r; w.morale = 50; w.startDusk(); return [200 - w.res.food, w.morale, w.vigor(w.villagers[0]), w.table.hungry]; };
  const [half, one, feast] = [0, 1, 2].map(eat);
  assert.ok(Math.abs(half[0] - one[0] / 2) < 1e-6 && feast[0] > one[0]);
  assert.ok(half[1] < one[1] && feast[1] > one[1] && half[2] < one[2]);
  assert.ok([half, one, feast].every((r) => r[3] === 0), 'yarım tayında kimse aç sayılmaz');
});
test('Aşevi ve Tütsühane iki malzemeyi de kullanır', () => {
  const w = flat(); larder(w, { food: 100, veg: 100, fish: 100 });
  w.priority = { build: 0, food: 0, wood: 0, stone: 0, mana: 0, lore: 0, craft: 3 };
  instant(w, 'kitchen', 26, 26); instant(w, 'smokehouse', 36, 26); run(w, 40);
  assert.ok(w.res.stew >= 3 && w.res.smoked >= 2 && w.res.food < 100 && w.res.veg < 100 && w.res.fish < 100);
  const k = w.buildings.find((b) => b.type === 'kitchen'); w.res.veg = 0; assert.equal(w.craftBlock(k), 'poor');
});

const lone = (n = 2) => { const w = flat(); w.villagers.length = n; return w; };
test('gen aktarımı: kopyalar yarı yarıya geçer, orta ana babadan güçlü çocuk çıkar', () => {
  const w = new World(5), a = { genes: plain() }, b = { genes: plain() }, n = 8000, sum = {};
  a.genes.might = [1, 0]; b.genes.might = [1, 0]; a.genes.wit = [-1, -1]; a.genes.glow = [1, 0]; b.genes.glow = [1, 0];
  let glow = 0, wit = 0;
  for (let i = 0; i < n; i++) { const c = { genes: inherit(a, b, w.grand) }; const s = gene(c, 'might'); sum[s] = (sum[s] ?? 0) + 1; glow += shows(c, 'glow'); wit += gene(c, 'wit'); }
  assert.ok(Math.abs(sum[2] / n - 0.25) < 0.04, `+2 oranı ${sum[2] / n}`);
  assert.ok(Math.abs(sum[1] / n - 0.5) < 0.05, `+1 oranı ${sum[1] / n}`);
  assert.ok(Math.abs(glow / n - 0.25) < 0.03, 'gizli özellik çift kopyada görünür');
  assert.ok(Math.abs(wit / n + 1) < 0.08);
  let dark = 0; for (let i = 0; i < n; i++) dark += inherit(a, b, w.grand, true).gloom[0]; assert.ok(dark / n > 0.2, 'karanlık yanında gölge kanı');
});
test('genler hıza, cana, işe ve iştaha işler', () => {
  const w = flat(), [a, b] = w.villagers;
  for (const k of ['might', 'swift', 'wit', 'tough', 'brave']) a.genes[k] = [1, 1];
  assert.ok(w.maxHp(a) > w.maxHp(b) && w.paceOf(a) > w.paceOf(b) && w.vigor(a, 'wood') > w.vigor(b, 'wood') && w.furyOf(a) > w.furyOf(b));
  assert.ok(appetite(a) > 1.4 && appetite(b) === 1); b.genes.might = [-1, -1]; assert.equal(appetite(b), 1);
  w.train(a, 'wood', 10); w.train(b, 'wood', 10); assert.ok(a.skill.wood > b.skill.wood);
});
test('aile: akrabalar evlenmez, çocuk doğar, büyür ve mesleği devralır', () => {
  const w = lone(), [a, b] = w.villagers; instant(w, 'house', 22, 22);
  w.morale = 80; assert.ok(w.matchmake(a, b).ok); assert.equal(w.matchmake(a, b).ok, false, 'günde bir kez');
  for (let i = 0; i < 40 && !a.mate; i++) { w.wish = { a: a.id, b: b.id, day: 1 }; w.families(); }
  assert.equal(a.mate, b.id); assert.equal(b.mate, a.id);
  let kid; for (let i = 0; i < 60 && !kid; i++) { a.baby = b.baby = -9; [kid] = w.families(); }
  assert.ok(kid && w.isChild(kid) && w.portionOf(kid) < 1 && w.maxHp(kid) < w.maxHp(a));
  assert.ok(w.related(a, kid)); assert.deepEqual(w.kinOf(a).kids, [kid.id]);
  a.skill = { wood: 600 }; w.day = kid.born + 3; const rebel = FAMILY.rebel; FAMILY.rebel = 0; w.comeOfAge(kid); FAMILY.rebel = rebel;
  assert.ok(!w.isChild(kid) && kid.skill.wood > 100);
  a.hp = 0; w.reapVillagers('saldırı');
  assert.ok(w.mourns(kid) && w.mourns(b) && !b.mate && kid.mem.length); assert.ok(w.tree[a.id].d);
});
test('çocuk çalışmaz ve bekçi olmaz; yer, yemek ya da moral yoksa doğum olmaz', () => {
  const w = flat(); for (const v of w.villagers) v.born = w.day; w.priority.wood = 3; run(w, 8);
  assert.ok(w.villagers.every((v) => !v.job)); instant(w, 'barracks', 26, 26); w.musterGuards(); assert.ok(w.villagers.every((v) => !v.guard));
  const u = lone(), [a, b] = u.villagers; u.wed(a, b); u.morale = 20; for (let i = 0; i < 30; i++) assert.equal(u.families().length, 0);
  u.morale = 80; u.res.food = 0; for (let i = 0; i < 30; i++) assert.equal(u.families().length, 0);
});
test('ışık kanı toprağı arındırır, gölge kanı ölünce bulaştırır', () => {
  const w = flat(), [a, b] = w.villagers, i = 20 * N + 20;
  a.genes.glow = [1, 1]; a.x = a.y = 20.5; w.corrupt[i] = 1; w.kinTick(); assert.equal(w.corrupt[i], 0);
  b.genes.gloom = [1, 1]; b.x = b.y = 20.5; b.hp = 0; w.reapVillagers('saldırı'); assert.equal(w.corrupt[i], 1);
});
test('gün boyu botla oyunda aileler oluşur ve kayıt aynı aileyi sürdürür', () => {
  const { w } = play(4, 9), l = World.load(w.save());
  assert.ok(Object.values(w.tree).some((t) => t.p.length), 'en az bir çocuk doğdu');
  w.unreachable.clear(); // geçici yol önbelleği kaydedilmez
  for (let i = 0; i < 6000; i++) { w.step(); l.step(); }
  assert.ok(l.save() === w.save(), 'yüklenen oyun ayrıştı');
});

test('hasta şifahaneye gider, şifacı iyileştirir ve bağışık kalır', () => {
  const w = flat(), [a, b] = w.villagers; w.priority = { build: 0, food: 0, wood: 0, stone: 0, mana: 0, lore: 0, craft: 0, heal: 3 };
  a.sick = 3; a.hp = 15; b.sick = 3; assert.equal(w.vigor(a), HEALTH.work);
  const h = instant(w, 'infirmary', 27, 27); run(w, 6);
  assert.equal(a.inside, h.id); run(w, 30);
  assert.ok(!a.sick && !b.sick && a.hp > 35 && a.immune > w.day);
  w.day = 6; w.table = { kinds: 1 }; assert.equal(w.riskOf(a), 0);
});
test('hastalık riski: açlık ve soğuk artırır, çeşitli sofra ve dayanıklılık azaltır', () => {
  const w = flat(), v = w.villagers[0]; w.day = 6; w.table = { kinds: 1 }; const base = w.riskOf(v);
  v.hungry = 1; w.cold = true; assert.ok(w.riskOf(v) > base * 3); v.genes.tough = [1, 1]; const strong = w.riskOf(v); v.genes.tough = [0, 0]; assert.ok(strong < w.riskOf(v));
  v.hungry = 0; w.cold = false; w.table.kinds = 3; assert.ok(w.riskOf(v) < base); w.day = 2; assert.equal(w.riskOf(v), 0);
});
test('mezarlık acıyı azaltır ve kaybedilenleri saklar', () => {
  const loss = (yard) => { const w = flat(); if (yard) instant(w, 'graveyard', 20, 20); w.morale = 80; w.villagers[0].hp = 0; w.reapVillagers('saldırı'); return [80 - w.morale, w.graves.length]; };
  assert.deepEqual([loss(false), loss(true)], [[8, 1], [4, 1]]);
});
test('köylü düşmandan kaçar, tehlike geçince işine döner', () => {
  const w = flat(); w.villagers.length = 1; const v = w.villagers[0]; w.forecast = null; v.x = v.y = 24.5; w.priority.wood = 0;
  w.enemies.push({ id: 9999, type: 'crawler', x: 21.5, y: 24.5, hp: 1e6, maxHp: 1e6, next: -1, t: 0, guard: true });
  run(w, 5); assert.ok(v.inside || Math.hypot(v.x - w.enemies[0].x, v.y - w.enemies[0].y) > 4, 'uzaklaştı'); assert.ok(v.hp === VILLAGER.hp);
  w.enemies = []; run(w, 6); assert.ok(!v.inside);
});
test('depo uzaksa köylü daha çok yük toplar, yarım yük kaybolmaz', () => {
  const w = flat(), v = w.villagers[0]; v.x = v.y = 32.5; assert.equal(w.loadsFor(v), 1); v.x = 5.5; assert.ok(w.loadsFor(v) > 1);
  v.job = { kind: 'wood', tile: 5, t: 0, res: 'wood', n: 4 }; w.dropJob(v); assert.deepEqual(v.carry, { res: 'wood', n: 4 });
});

test('göç: seçilen köylüler genleri, meslekleri ve soylarıyla yeni köye gider', () => {
  const { w } = play(3, 8), kid = Object.keys(w.tree).map(Number).find((id) => w.tree[id].p.length && w.person(id)), v = w.person(kid), [ma, pa] = w.tree[kid].p;
  const ids = [kid, ma, pa, ...w.villagers.map((o) => o.id).filter((id) => ![kid, ma, pa].includes(id))].slice(0, 5);
  const n = new World(77, 'normal', 'coast', w.caravan(ids)), k = n.villagers[0];
  assert.equal(n.villagers.length, 7); assert.equal(n.journey, 1);
  assert.equal(k.name, v.name); assert.deepEqual(k.genes, v.genes); assert.equal(n.ageOf(k), w.ageOf(v));
  assert.equal(n.villagers[1].mate, n.villagers[2].id); assert.equal(new World(77, 'normal', 'coast', w.caravan([kid])).villagers[0].mate, 0, 'yalnız gelen kendiliğinden evlenmez'); assert.ok(n.related(k, n.villagers[1]), 'soy korunur');
  assert.equal(new Set([...n.villagers, ...n.buildings, ...n.ruins, ...n.enemies].map((o) => o.id)).size, n.villagers.length + n.buildings.length + n.ruins.length + n.enemies.length, 'kimlikler çakışmaz');
  const plainOne = new World(77, 'normal', 'coast'); for (const x of [n, plainOne]) { x.day = 12; } const total = (x) => { let s = 0; for (let i = 0; i < 20; i++) { x.makeForecast(); s += x.forecast.list.reduce((a, t) => a + ENEMIES[t].budget, 0); } return s; };
  assert.ok(total(n) > total(plainOne) * 1.05, 'göç ilerledikçe saldırı büyür');
  assert.ok(World.load(n.save()).tree[k.id]); run(n, 5);
});
test('aile öncesi kayıt yüklenir: herkes gen, soyadı ve yetişkin yaşı alır', () => {
  const o = JSON.parse(new World(2).save());
  for (const k of ['tree', 'grng', 'wish', 'graves', 'journey', 'table', 'ration', 'haul', 'bedless', 'cold']) delete o[k];
  for (const k of ['fish', 'veg', 'stew', 'smoked']) delete o.res[k];
  delete o.priority.heal; for (const v of o.villagers) for (const k of ['genes', 'born', 'clan', 'mate', 'mem']) delete v[k];
  const w = World.load(JSON.stringify(o));
  assert.ok(w.villagers.every((v) => v.genes && v.clan && !w.isChild(v) && w.tree[v.id])); assert.equal(w.priority.heal, 2); assert.equal(w.res.fish, 0);
  run(w, 200); assert.ok(Number.isFinite(w.meals) && Number.isFinite(w.morale));
});

test('duvar ağacın üstüne konur: köylü ağacı oduna çevirir, sonra kurar; iptal ağacı geri bırakır', () => {
  const w = flat(), i = 26 * N + 28, j = 26 * N + 33;
  for (const k of [i, j]) { w.terrain[k] = FOREST; w.amount[k] = 25; }
  w.reindex(); w.res = { wood: 0, stone: 40, food: 100, mana: 0 };
  for (const k in w.priority) w.priority[k] = k === 'build' ? 3 : 0;
  assert.ok(w.place('wall', 33, 26).ok); w.demolish(33, 26);
  assert.equal(w.terrain[j], FOREST); assert.equal(w.amount[j], 25); assert.equal(w.res.wood, 0);
  const b = w.place('wall', 28, 26).building; assert.equal(w.res.stone, 36);
  run(w, 60);
  assert.ok(b.built); assert.equal(w.terrain[i], GRASS); assert.ok(Math.abs(w.res.wood - 12.5) < 0.01, String(w.res.wood));
});

test('köylüler akşam da çalışır, gece başlamadan eve döner', () => {
  const w = flat(), work = { dusk: 0, night: 0 };
  for (let x = 24; x < 40; x++) { w.terrain[24 * N + x] = FOREST; w.amount[24 * N + x] = 25; }
  w.reindex(); w.res.wood = 0; w.vigil = 0; w.clock = TIME.day - 12;
  while (w.phase !== 'night') { w.step(); if (w.phase === 'dusk') work.dusk += w.villagers.filter((v) => v.working).length; }
  assert.ok(work.dusk > 100, `akşam çalışma ${work.dusk}`);
  assert.ok(w.villagers.filter((v) => !v.guard && !v.inside).length <= 1, 'gece dışarıda kalan yok');
  run(w, 5); assert.ok(w.villagers.every((v) => v.guard || !v.working));
});

const penAt = (w, x, y, animal, herd) => { const b = w.addBuilding('pen', x, y, true); w.bringHerd(b, animal, herd ?? 4); for (const a of b.flock) { for (const k in a.g) a.g[k] = [0, 0]; a.m = {}; } return b; }; // genler sıfır: sayılar kurala uysun
test('ağıl: sürü ürer, yer dolunca fazlası et olur, süt bir köylünün işidir', () => {
  const w = flat(), b = penAt(w, 26, 26, 'sheep', 4); w.geneRoll = () => 0.5; w.res.food = 500; w.res.meat = 0; w.res.milk = 0; w.res.wool = 0; // gen değişmesin
  w.tendHerds(); assert.ok(Math.abs(b.ready - 5.6) < 1e-9); assert.ok(Math.abs(w.res.wool - 1.6) < 1e-9);
  for (let i = 0; i < 12; i++) w.tendHerds();
  assert.equal(b.herd, 8); assert.ok(w.res.meat > 0); assert.ok(b.ready <= 8 * 1.4 * HERD.store * w.lineOf(b) + 1e-9);
  for (const k in w.priority) w.priority[k] = k === 'herd' ? 3 : 0;
  const ready = b.ready; run(w, 60);
  assert.ok(w.res.milk > 0 && Math.abs(w.res.milk + b.ready + w.villagers.reduce((s, v) => s + (v.carry?.n ?? v.job?.n ?? 0), 0) - ready) < 1e-6, 'süt yoktan var olmaz');
});
test('ağıl: yem yetmezse sürü küçülür ve et bırakır; kışın çok, yazın az yer', () => {
  const w = flat(), b = penAt(w, 26, 26, 'cow', 4); w.res.meat = 0;
  const spring = w.fodderOf(b); w.day = 13; assert.equal(w.season.id, 'winter'); assert.ok(w.fodderOf(b) > spring * 2);
  w.res.food = 0; w.feedHerds(); assert.equal(b.herd, 2); assert.equal(w.res.meat, 2 * ANIMALS.cow.meat); assert.equal(b.fed, 0);
  const r = b.ready; w.tendHerds(); assert.equal(b.ready, r, 'aç hayvan süt vermez');
});
test('ağıl: tür değişince eski sürü kesilir; kayıtta kalır', () => {
  const w = flat(), b = penAt(w, 26, 26, 'hen'); w.res.food = 100; w.res.meat = 0;
  assert.equal(w.stock(b, 'hen').ok, false); assert.ok(w.stock(b, 'cow').ok);
  assert.equal(b.herd, 0); assert.equal(w.res.meat, 4 * ANIMALS.hen.meat); w.stock(b, 'sheep'); b.herd = 2;
  const l = World.load(w.save()), p = l.pens[0]; assert.equal(p.animal, 'sheep'); assert.equal(p.herd, 2);
  assert.ok(w.butcher(b) && w.butcher(b)); assert.equal(w.butcher(b), false); assert.equal(w.pens.length, 0);
});
test('gübre yakındaki tarlayı besler, yün kışın odun yerine geçer, hayvansal besin dördüncü gruptur', () => {
  const w = flat(), near = w.addBuilding('farm', 30, 26, true), far = w.addBuilding('farm', 45, 45, true); penAt(w, 25, 26, 'hen');
  assert.ok(w.manured(near) && !w.manured(far)); assert.ok(w.gatherOf('food', 'farm', near).yield > w.gatherOf('food', 'farm', far).yield);
  Object.assign(w.res, { food: 200, fish: 200, veg: 200, egg: 200, bread: 0, stew: 0, smoked: 0 }); w.dine(); assert.equal(w.table.kinds, 4);
  w.day = 13; w.res.wood = 100; w.res.wool = 1; const n = w.villagers.length; w.startDusk(); assert.equal(w.res.wool, 0); assert.equal(w.res.wood, 100 - (n - HERD.warm));
});

const beast = (w, type, x, y, more = {}) => { const a = { id: w.nextId++, type, x: x + 0.5, y: y + 0.5, home: { x, y }, wait: 0, face: 1, ...more }; w.wild.push(a); return a; };
const only = (w, k) => { for (const q in w.priority) w.priority[q] = q === k ? 3 : 0; };
test('yaban: yeni haritada hayvanlar köyden ulaşılan temiz çayırdadır, harita değişmez', () => {
  for (const map of Object.keys(MAPS)) {
    const w = new World(5, 'normal', map), n = (t) => w.wild.filter((a) => a.type === t).length;
    assert.ok(n('hen') >= 3 && n('sheep') >= 2 && n('cow') >= 1 && n('deer') >= 3 && n('dog') === 2, `${map} ${w.wild.map((a) => a.type)}`);
    for (const a of w.wild) assert.ok(w.canReach(a, w.center) && !w.corrupt[Math.floor(a.y) * N + Math.floor(a.x)]);
  }
});
test('yaban: hayvanlar yuvalarının çevresinde dolaşır, suya ve binaya girmez', () => {
  const w = new World(9); only(w, 'none');
  for (let i = 0; i < 1500; i++) { for (const a of w.wild) w.updateWild(a, 0.05); w.clock += 0.05; }
  for (const a of w.wild) { assert.ok(Math.hypot(a.x - a.home.x, a.y - a.home.y) < 8); assert.ok(w.wildCanStand(Math.floor(a.x), Math.floor(a.y))); }
});
test('evcilleştirme: çoban yem verir, hayvanı ağıla getirir, mesleği çoban olur', () => {
  const w = flat(), b = w.addBuilding('pen', 26, 26, true); w.bringHerd(b, 'sheep'); only(w, 'herd'); w.res.food = 100; w.res.meat = 0;
  beast(w, 'sheep', 40, 32); beast(w, 'sheep', 41, 33); beast(w, 'cow', 40, 36);
  run(w, 60);
  assert.equal(b.herd, 2); assert.deepEqual(w.wild.map((a) => a.type), ['cow'], 'ağıl koyuna ayrılmış, sığıra dokunulmaz');
  assert.equal(w.res.food, 100 - 2 * WILD.sheep.bait); assert.ok(w.villagers.some((v) => v.skill.herder > 0));
});
test('evcilleştirme: işaret boş ağılı o türe ayırır; ağıl, yem ya da yer yoksa nedenini söyler', () => {
  const w = flat(), a = beast(w, 'cow', 38, 32); assert.equal(w.markWild(a, 'tame').ok, false);
  const b = w.addBuilding('pen', 26, 26, true); w.bringHerd(b, 'hen'); w.res.food = 5; assert.match(w.markWild(a, 'tame').reason, /tahıl/);
  w.res.food = 60; assert.ok(w.markWild(a, 'tame').ok); only(w, 'herd'); run(w, 50);
  assert.equal(b.animal, 'cow'); assert.equal(b.herd, 1); assert.equal(w.markWild(beast(w, 'deer', 40, 40), 'tame').ok, false);
});
test('av: geyik ete dönüşür, son çifte kendiliğinden dokunulmaz; tazı eti artırır', () => {
  const meat = (dog) => { const w = flat(); w.res.meat = 0; only(w, 'herd'); for (let i = 0; i < 3; i++) beast(w, 'deer', 38 + i, 34); if (dog) w.addDog('hound', 34, 34); run(w, 60); assert.equal(w.wild.length, 2); assert.ok(w.villagers.some((v) => v.skill.hunter > 0)); return w.res.meat; };
  const plainMeat = meat(false); assert.equal(plainMeat, WILD.deer.meat); assert.equal(meat(true), WILD.deer.meat * DOG.hunt);
});
test('köpek: sahiplenilir, kangal saldırır, çoban köpeği ağılı verimli kılar, aç kalan gider', () => {
  const w = flat(); only(w, 'herd'); w.res.food = 60; const a = beast(w, 'dog', 38, 33, { breed: 'kangal' });
  run(w, 20); assert.equal(w.dogs.length, 0, 'işaretsiz köpeğe gidilmez');
  assert.ok(w.markWild(a, 'tame').ok); run(w, 30); assert.equal(w.dogs.length, 1); assert.equal(w.wild.length, 0);
  const k = w.dogs[0]; k.x = 36; k.y = 36; w.enemies.push({ id: 9001, type: 'crawler', x: 38, y: 36, hp: 20, maxHp: 20, next: -1, t: 0, guard: true });
  run(w, 8); assert.equal(w.enemies.length, 0);
  const b = penAt(w, 26, 26, 'sheep', 4); w.tendHerds(); const without = b.ready; b.ready = 0; b.grow = 0; b.herd = 4; w.addDog('collie', 30, 30); w.tendHerds(); assert.ok(Math.abs(b.ready - without * DOG.herd) < 1e-9);
  const l = World.load(w.save()); assert.equal(l.dogs.length, 2); assert.equal(l.dogs[0].name, k.name);
  for (const r of ['meat', 'milk', 'food']) w.res[r] = 0; w.feedDogs(); assert.equal(w.dogs.length, 2); w.feedDogs(); assert.equal(w.dogs.length, 0);
});
test('meslek: iskelede balıkçı, bahçede bahçıvan yetişir; balıkçı uzak da olsa iskeleyi seçer', () => {
  const w = flat(), g = w.addBuilding('garden', 36, 30, true), d = w.addBuilding('dock', 40, 30, true), v = w.villagers[0];
  assert.equal(w.tradeOf({ kind: 'food', id: g.id }), 'gardener'); assert.equal(w.tradeOf({ kind: 'food', id: d.id }), 'fisher');
  w.res.fish = w.res.veg = 0; v.x = 34.5; v.y = 30.5; assert.equal(w.findJob('food', v).id, g.id);
  v.skill.fisher = 600; assert.equal(w.findJob('food', v).id, d.id); assert.match(w.title(v), /balıkçı/);
});
test('eski kayıtta yaban hayatı yoksa yüklenince gelir', () => {
  const o = JSON.parse(new World(4).save()); delete o.wild; delete o.dogs; delete o.nrng; delete o.priority.herd;
  const w = World.load(JSON.stringify(o)); assert.ok(w.wild.length > 8); assert.deepEqual(w.dogs, []); assert.equal(w.priority.herd, 1); run(w, 10);
});
test('yeni ağıl köyde olmayan ve çevrede en çok bulunan türü seçer', () => {
  const w = flat(); for (let i = 0; i < 3; i++) beast(w, 'hen', 40 + i, 40); beast(w, 'sheep', 40, 44); beast(w, 'sheep', 41, 44); beast(w, 'cow', 20, 44);
  const a = instant(w, 'pen', 26, 26), b = instant(w, 'pen', 36, 26); assert.equal(a.animal, 'hen'); assert.equal(a.herd, 0); assert.equal(b.animal, 'sheep');
});

test('büyük haritalar: boyut, çekirdek sayısı, kayıt ve aynı anda iki dünya', () => {
  try {
    for (const s of [SIZES.large, SIZES.huge]) for (const map of Object.keys(MAPS)) {
      const w = new World(5, 'normal', map, null, s.n);
      assert.equal(w.terrain.length, s.n * s.n); assert.equal(w.cores.length, s.cores, `${map} ${s.n}`);
      assert.ok(w.cores.every((c) => c.x >= 0 && c.y >= 0 && c.x < s.n && c.y < s.n && w.canReach(w.villagers[0], { ...c, w: 1, h: 1 })), `${map} ${s.n}: çekirdeğe yol yok`);
      assert.ok(w.ruins.length > 0);
    }
    const big = new World(5, 'normal', 'valley', null, 96), small = new World(5);
    big.step(); assert.equal(N, 96); small.step(); assert.equal(N, 64);
    const back = World.load(big.save()); assert.equal(back.size, 96); run(back, 5); run(big, 5); assert.equal(back.save(), big.save());
  } finally { setSize(64); }
});

test('büyük haritada düşman köye geceden sabaha kalmadan varır', () => {
  try {
    const w = new World(5, 'normal', 'valley', null, 128); w.startDusk(); w.startNight(); w.clock = TIME.day + TIME.dusk; w.spawnQueue = [];
    const e = w.spawnEnemy('crawler', w.cores[0]); let near = Infinity;
    for (let t = 0; t < TIME.night * 0.8 && !w.over && e.hp > 0; t += DT) { w.step(); near = Math.min(near, Math.hypot(e.x - 64, e.y - 64)); }
    assert.ok(near < 20, `en yakın ${near}`);
  } finally { setSize(64); }
});

test('huylar: her yetişkinde var, etkileri işler, çocuk büyüyünce alır', () => {
  const w = flat(), [a] = w.villagers;
  assert.ok(new World(3).adults.every((v) => TRAITS[v.trait]));
  const base = [w.vigor(a), w.portionOf(a), w.furyOf(a)];
  a.trait = 'diligent'; assert.ok(w.vigor(a) > base[0]);
  a.trait = 'glutton'; assert.equal(w.portionOf(a), base[1] * 1.5);
  a.trait = 'bold'; assert.ok(w.furyOf(a) > base[2]);
  const kid = w.villagers[1]; kid.trait = null; w.tree[kid.id].p = [a.id]; w.comeOfAge(kid); assert.ok(TRAITS[kid.trait]);
});

test('alışveriş: para el değiştirir, aile ve yoksul bedava alır, eşya eskir', () => {
  const w = flat(), [s, b, c] = w.villagers, reset = (g) => { s.ware = g; b.buy = g; b.own = {}; };
  for (const v of w.villagers) { v.coin = 20; v.own = {}; v.ware = null; v.trait = 'bold'; }
  reset('tool'); w.handOver(s, b);
  assert.equal(b.coin + s.coin, 40); assert.equal(b.coin, 20 - GOODS.tool.price); assert.equal(b.own.tool, GOODS.tool.days); assert.equal(s.ware, null);
  s.trait = 'stingy'; s.ware = 'tool'; assert.ok(w.askPrice(s, b) > GOODS.tool.price);
  s.trait = 'generous'; b.coin = 0; assert.equal(w.askPrice(s, b), 0);
  s.trait = 'stingy'; c.mate = s.id; s.mate = c.id; assert.equal(w.askPrice(s, c), 0);
  s.trait = 'bold'; reset('tool'); b.coin = 1; w.handOver(s, b); assert.equal(b.coin, 1, 'parası yetmeyen alamaz'); assert.ok(s.ware);
  b.own = { tool: 1 }; w.openBazaar(); assert.ok(!w.owns(b, 'tool'));
});

test('alışveriş: köylü satıcıya yürüyüp alır, satıcı kaybolursa vazgeçer, kese hiç eksiye düşmez', () => {
  const w = flat(), [s, b] = w.villagers; w.priority = Object.fromEntries(Object.keys(w.priority).map((k) => [k, 0]));
  for (const v of w.villagers) { v.ware = null; v.buy = null; v.coin = 20; v.own = {}; v.job = null; }
  s.ware = 'tool'; b.buy = 'tool'; b.shopAt = 0; run(w, 20);
  assert.ok(w.owns(b, 'tool')); assert.equal(w.fair.total, 1);
  s.ware = 'charm'; b.buy = 'charm'; assert.ok(w.goShopping(b)); s.ware = null; run(w, 1); assert.notEqual(b.job?.kind, 'barter');
  const { w: g } = play(4, 9); assert.ok(g.fair.total > 3); assert.ok(g.adults.every((v) => v.coin >= 0 && v.coin <= BAZAAR.purse && Number.isInteger(v.coin)));
});

test('huy öncesi kayıt açılır; huy ve kese kayıtta kalır', () => {
  const w = new World(8), o = JSON.parse(w.save()); delete o.prng; delete o.fair; for (const v of o.villagers) { delete v.trait; delete v.coin; delete v.own; }
  const old = World.load(JSON.stringify(o)); assert.ok(old.adults.every((v) => TRAITS[v.trait])); run(old, 3);
  const same = World.load(w.save()); run(same, 30); run(w, 30); assert.equal(same.save(), w.save());
});

test('dört yanı kapalı köylü ağaç aramaz, yol açılınca bulur', () => {
  const w = flat(), v = w.villagers[0]; w.res.wood = 0; v.x = v.y = 10.5; w.terrain[30 * N + 30] = FOREST; w.amount[30 * N + 30] = 20;
  for (let y = 8; y <= 12; y++) for (let x = 8; x <= 12; x++) if (x === 8 || y === 8 || x === 12 || y === 12) w.terrain[y * N + x] = WATER;
  w.reindex(); w.regions = null; assert.equal(w.findJob('wood', v), null);
  w.terrain[10 * N + 12] = GRASS; w.regions = null; assert.equal(w.findJob('wood', v).tile, 30 * N + 30);
});

test('malzeme: maliyet, can, menzil ve depo sınırı seçime göre değişir, varsayılan eskisi gibidir', () => {
  const w = flat(); for (const k of ['wood', 'stone', 'clay']) w.res[k] = 200;
  assert.deepEqual([w.hpOf('house'), w.rangeOf('archer'), w.hpOf('wall')], [BUILDINGS.house.hp, BUILDINGS.archer.range, BUILDINGS.wall.hp]);
  for (const [t, all] of Object.entries(RECIPES)) assert.deepEqual(Object.values(all)[0].cost, BUILDINGS[t].cost, t);
  const before = { ...w.res }, r = w.place('house', C + 6, C, 'clay'); assert.ok(r.ok, r.reason);
  for (const [k, n] of Object.entries(RECIPES.house.clay.cost)) assert.equal(w.res[k], before[k] - n);
  assert.equal(r.building.mat, 'clay'); assert.ok(w.hpOf('archer', 1, 'stone') > w.hpOf('archer')); assert.ok(w.rangeOf('archer', 1, 'stone') > w.rangeOf('archer'));
  const cap = w.cap; const s = w.addBuilding('storage', C - 8, C, true, 'stone'); assert.equal(w.cap, cap + BUILDINGS.storage.cap + RECIPES.storage.stone.cap);
  const back = World.load(w.save()); assert.equal(back.byId.get(s.id).mat, 'stone');
});

test('malzeme çevirme: bedel ödenir, işçi bitirir, yıkınca bedel geri gelir; kazanç döngüsü yok', () => {
  const w = flat(); for (const k of ['wood', 'stone', 'clay']) w.res[k] = 150;
  const b = instant(w, 'house', C + 6, C); w.res.wood = w.res.stone = w.res.clay = 150;
  assert.ok(w.convert(b, 'stone').ok); assert.equal(w.res.stone, 110); assert.ok(!w.convert(b, 'clay').ok);
  run(w, 45); assert.equal(b.mat, 'stone'); assert.equal(b.lv, 1); assert.equal(b.to, undefined); assert.equal(b.maxHp, w.hpOf('house', 1, 'stone'));
  for (const [t, all] of Object.entries(RECIPES)) for (const a of Object.keys(all)) for (const m of Object.keys(all)) if (a !== m) { // çevirip yıkmak malzeme üretmez
    const cost = w.convertCost({ type: t, mat: a, lv: 1 }, m); for (const [k, n] of Object.entries(all[m].cost)) assert.ok(n / 2 <= (cost[k] ?? 0) + (all[a].cost[k] ?? 0) / 2 + 0.5, `${t} ${a}>${m} ${k}`);
  }
});

test('kil ocağı suya yakın kurulur, taşçı kil çıkarır, duvarın üstüne başka malzeme çizilir', () => {
  const w = flat(); w.priority = { ...w.priority, food: 0, wood: 0, mana: 0, herd: 0, stone: 3 };
  assert.ok(!w.canPlace('claypit', C + 6, C).ok);
  for (let y = C; y < C + 3; y++) w.terrain[y * N + C + 10] = WATER; w.mapWater(); w.reindex();
  instant(w, 'claypit', C + 6, C); w.res.clay = 0; run(w, 40); assert.ok(w.res.clay > 0);
  w.res = { ...w.res, wood: 100, stone: 100, clay: 100 };
  instant(w, 'wall', C - 6, C); assert.ok(!w.canPlace('wall', C - 6, C).ok); assert.ok(!w.canPlace('wall', C - 6, C, 'stone').ok);
  assert.ok(w.place('wall', C - 6, C, 'clay').ok); assert.equal(w.buildingAt(C - 6, C).mat, 'clay');
});

test('sıcak ev kışın odun, serin depo yemek kurtarır', () => {
  const burn = (mat) => { const w = flat(); w.day = SEASON_DAYS * 3 + 1; w.res.wood = 200; for (let i = 0; i < 3; i++) w.addBuilding('house', C + 6 + i * 3, C, true, mat); const a = w.res.wood; w.startDusk(); return a - w.res.wood; };
  assert.ok(burn('clay') < burn('stone')); assert.ok(burn('stone') < burn('wood'));
  const w = flat(), k = w.cool(); w.addBuilding('storage', C + 6, C, true, 'clay'); assert.ok(w.cool() < k);
});

test('yangın hafiftir: bina yıkılmaz, en çok bir komşuya atlar, taş yanmaz, söndüren moral getirir', () => {
  const w = flat(); w.villagers = [];
  const row = [0, 1, 2, 3].map((i) => w.addBuilding('house', C + 6 + i * 2, C, true)), stone = w.addBuilding('house', C + 6, C + 2, true, 'stone'); w.prand = () => 0;
  assert.ok(!w.ignite(stone)); assert.ok(w.ignite(row[0]));
  let most = 0; for (let t = 0; t < 60; t += DT) { for (const b of row) w.updateFire(b, DT); most = Math.max(most, row.filter((b) => b.hp < b.maxHp).length); }
  assert.equal(most, 2); assert.ok(row.every((b) => b.hp >= b.maxHp * 0.5 && !b.fire)); assert.equal(stone.hp, stone.maxHp);
  const g = flat(), h = g.addBuilding('house', C + 5, C, true); g.morale = 50; run(g, 1); assert.ok(g.ignite(h)); const m = g.morale; run(g, 15);
  assert.ok(!h.fire); assert.ok(h.hp > h.maxHp * 0.8); assert.ok(g.morale > m);
});

test('huyların evrimi: güçlenir, iki huy birleşir, evrilmiş huy göçmende çıkmaz', () => {
  const w = flat(), [a, b, k] = w.villagers, make = (x, y, r) => { a.trait = x; b.trait = y; a.gift = b.gift = 1; w.tree[k.id].p = [a.id, b.id]; let i = 0; w.prand = () => r[Math.min(i++, r.length - 1)]; w.giveTrait(k); };
  make('bold', 'bold', [0]); assert.equal(k.trait, 'bold'); assert.equal(k.gift, 2);
  k.gift = 1; const f1 = w.trait(k, 'fight', 1); k.gift = 3; assert.ok(w.trait(k, 'fight', 1) > f1); assert.equal(w.trait(k, 'retreat', 1), TRAITS.bold.retreat);
  make('diligent', 'merry', [0]); assert.equal(k.trait, 'sunny'); assert.ok(w.acts(k, 'merry')); assert.match(w.roots(k), /birleşti/);
  for (let s = 1; s < 20; s++) for (const v of new World(s).adults) assert.ok(!TRAITS[v.trait].from);
  const u = flat(), [p, q, c] = u.villagers; p.trait = 'diligent'; q.trait = 'glutton'; p.gift = q.gift = 1; p.nights = 30; p.coin = 50; q.coin = 0; u.tree[c.id].p = [p.id, q.id]; let n = 0, m = 0;
  for (let i = 0; i < 400; i++) { u.giveTrait(c); n += c.trait === 'diligent'; m += c.trait === 'glutton'; } assert.ok(n > m * 1.5, `${n} ${m}`);
});

test('evrim: çalışan gen güçlenir, sınırı aşmaz, acemi ana babada değişmez', () => {
  const w = flat(), [a, b] = w.villagers; for (const v of [a, b]) { v.skill = {}; v.genes = plain(); }
  w.prand = () => 0; let c = w.birth(a, b); assert.equal(c.rose, undefined); for (const k in BLOODS) assert.equal(blood(c, k), 0);
  a.skill = { wood: 600 }; b.skill = { wood: 600 }; const child = { genes: plain() }; w.evolve(child, [a, b]); assert.equal(gene(child, 'might'), 2); assert.equal(gene(child, 'wit'), 0); assert.deepEqual(child.rose, ['might']);
  for (let i = 0; i < 9; i++) w.evolve(child, [a, b]); assert.equal(gene(child, 'might'), 2 * EVOLVING.copy);
  const e = { genes: { ...plain(), might: [1, 1] } }; assert.equal(appetite(e), appetite(child)); // fazlası iştah açmaz
});
test('evrim: ustalık soy özelliğine dönüşür, işi hızlandırır, hasarı azaltır; meslek kuşakla birikir', () => {
  const w = flat(), [a, b, c, d] = w.villagers; for (const v of [a, b, c, d]) { v.skill = {}; v.genes = plain(); v.trait = 'glutton'; }
  a.skill.food = b.skill.food = 300; w.prand = () => 0; w.evolve(c, [a, b]); assert.equal(blood(c, 'green'), 2); assert.ok(Math.abs(w.bloodWork(c, 'food') - 1.2) < 1e-9); assert.equal(w.bloodWork(c, 'wood'), 1);
  c.genes.hide = [1, 0]; assert.ok(w.armorOf(c) < 1); assert.equal(w.armorOf(d), 1);
  w.grand = () => 0.5; w.tree[c.id].p = [a.id, b.id]; a.knack = { k: 'food', lv: 1 }; w.comeOfAge(c); assert.deepEqual(c.knack, { k: 'food', lv: 2 });
  c.genes = plain(); const s0 = c.skill.food; w.train(c, 'food', 10); w.train(d, 'food', 10); assert.ok(c.skill.food - s0 > d.skill.food * 1.3);
  const back = World.load(w.save()).person(c.id); assert.deepEqual(back.knack, c.knack);
});
test('evrim: ağıl soyu doğumla gelişir, köpekler yavrular ve kırma iki ırkın işini yapar', () => {
  const w = flat(), b = penAt(w, 26, 26, 'sheep', 6); w.prand = () => 0; for (let i = 0; i < 12; i++) w.tendHerds(); assert.ok(b.flock.length === b.herd && b.flock.some((a) => a.n > 1));
  w.stock(b, 'hen'); assert.equal(b.flock.length, 0);
  w.dogs = []; w.day = 9; w.geneRoll = () => 0.99; const plain = () => ({ g: { bite: [0, 0], tough: [0, 0], pace: [0, 0] }, m: {} }); w.addDog('kangal', 30, 30, 'A', plain()); w.addDog('spitz', 31, 30, 'B', plain()); w.day = 13; w.res.food = 900; const o = w.litter(); assert.ok(o.mix && o.mix !== o.breed); assert.equal(o.line, 1); assert.equal(o.hp, Math.round(DOGS.kangal.hp * 1.1));
  w.dogs = [o]; assert.ok(w.dogHelps('kangal') && w.dogHelps('spitz')); assert.equal(w.litter(), undefined);
  while (w.dogs.length < DOG.max) w.addDog('hound', 30, 30); w.day = 20; assert.equal(w.litter(), undefined);
});
test('evrim: çoban köpeği kırması ağıla bakar; göçte gen, soy, meslek ve köpek soyu taşınır', () => {
  const w = flat(), b = penAt(w, 26, 26, 'sheep', 4); w.dogs = []; w.tendHerds(); const plainReady = b.ready;
  b.ready = 0; b.herd = 4; b.line = 0; w.prand = () => 1; const o = w.addDog('kangal', 30, 30, 'Duman', { mix: 'collie', line: 2 }); assert.equal(w.collieOf(b), o);
  w.tendHerds(); assert.ok(Math.abs(b.ready - plainReady * DOG.herd) < 1e-9);
  const v = w.villagers[0]; v.genes.green = [1, 0]; v.genes.might = [2, 1]; v.knack = { k: 'wood', lv: 2 }; v.rose = ['might']; v.trait = 'heroic'; v.gift = 2;
  const n = new World(9, 'normal', 'valley', w.caravan([v.id])), k = n.villagers.find((x) => x.name === v.name), d = n.dogs[0];
  assert.deepEqual([k.genes, k.knack, k.rose, k.trait, k.gift], [v.genes, v.knack, v.rose, v.trait, v.gift]); assert.deepEqual([d.breed, d.mix, d.line, d.maxHp], ['kangal', 'collie', 2, o.maxHp]);
});

test('yaparak keşif: iş birikince fikir doğar, araştırma ilerlemiş başlar, buluş bulanın adını taşır', () => {
  const w = flat(), v = w.villagers[2]; assert.deepEqual(Object.keys(DEEDS).sort(), Object.keys(TECHS).filter((id) => !TECHS[id].lost && !TECHS[id].deep).sort());
  w.deed('fish', DEEDS.nets[1] - 1, v); assert.equal(w.tech.ideas.nets, undefined); w.deed('fish', 1, v); assert.equal(w.tech.ideas.nets.p, IDEA.deed);
  w.deed('fish', 500, w.villagers[0]); assert.equal(w.tech.ideas.nets.p, IDEA.deed, 'aynı iş bir kez fikir verir'); assert.equal(w.tech.ideas.nets.id, v.id);
  instant(w, 'library', 26, 26); for (const k of ['wood', 'food', 'stone', 'mana']) w.res[k] = 150; assert.ok(w.research('nets').ok); assert.equal(w.tech.progress, IDEA.deed * TECHS.nets.work);
  w.cancelResearch(); assert.ok(w.research('nets').ok); assert.equal(w.tech.progress, IDEA.deed * TECHS.nets.work, 'vazgeçince fikir kaybolmaz');
  w.learn('nets', w.villagers[0]); assert.deepEqual(w.tech.by.nets, { id: v.id, n: v.name });
  const back = World.load(w.save()); assert.deepEqual(back.tech, w.tech);
  const o = JSON.parse(w.save()); o.tech = { done: ['tools'], active: null, progress: 0 }; const old = World.load(JSON.stringify(o)); old.deed('wood', 9999, old.villagers[0]); assert.ok(old.tech.ideas.carts && !old.tech.ideas.tools, 'eski kayıt');
});
test('Bilge Evi: araştırma yokken bir bilge fikir üretir, sınırda durur, araştırma başlayınca ona döner', () => {
  const w = flat(); for (const k in w.priority) w.priority[k] = k === 'lore' ? 3 : 0; w.res.food = 900; instant(w, 'library', 26, 26);
  run(w, 4); assert.equal(w.villagers.filter((v) => v.job?.kind === 'lore').length, 1, 'yalnız bir bilge düşünür');
  run(w, 50); const got = Object.values(w.tech.ideas); assert.ok(got.length >= 1); assert.ok(got.every((i) => i.p <= IDEA.sage + 1e-9));
  for (const id of w.openIdeas()) w.tech.ideas[id] = { p: IDEA.sage, id: 1, n: 'x' }; assert.equal(w.openIdeas().length, 0);
  run(w, 2); assert.equal(w.villagers.filter((v) => v.job?.kind === 'lore').length, 0);
});
test('çağlar: hedeflerin çoğu yeter, yol kalıcıdır, hediye ve yer gelir, kayıtta kalır', () => {
  const w = flat();
  assert.equal(w.advance('toil').ok, false);
  w.res.wood = w.res.stone = 400;
  instant(w, 'farm', 20, 20); instant(w, 'garden', 24, 20); instant(w, 'archer', 20, 24); instant(w, 'archer', 22, 24); instant(w, 'house', 24, 24); instant(w, 'house', 27, 24); instant(w, 'shrine', 20, 27);
  assert.equal(w.canAdvance().ok, false); assert.equal(w.canAdvance().done, 4);
  w.res.wood = w.res.stone = 100; instant(w, 'library', 24, 28);
  w.watchAge(); w.watchAge();
  assert.equal(w.log.filter((m) => m.text.includes('hazırsınız')).length, 1); // bir kez söyler
  assert.equal(w.advance('fort').ok, false); // sonraki çağın yolu seçilemez
  const room = w.housing, hp = w.center.maxHp, wood = w.res.wood;
  assert.ok(w.advance('toil').ok);
  assert.equal(w.housing, room + AGE.room); assert.equal(w.center.maxHp, hp + AGE.hp); assert.ok(w.res.wood > wood);
  const u = World.load(w.save());
  assert.equal(u.age, 1); assert.ok(u.walks('toil'));
  const o = JSON.parse(w.save()); delete o.age; delete o.paths; delete o.told; delete o.tech.queue;
  const old = World.load(JSON.stringify(o)); run(old, 2); assert.equal(old.age, 0); // çağ öncesi kayıt
});

test('çağlar: hedefler geçerli, her çağın üç yolu var ve her yol bir şeyi değiştirir', () => {
  for (const [i, a] of AGES.entries()) if (a.goals) { assert.ok(a.enough < a.goals.length); assert.equal(Object.values(PATHS).filter((p) => p.age === i + 1).length, 3); }
  for (const a of AGES) for (const g of a.goals ?? []) for (const t of g.kind === 'has' ? g.of.split('|') : []) assert.ok(BUILDINGS[t], t);
  const lamp = (p) => { const w = flat(), c = w.cores[0]; w.res.mana = 200; if (p) w.paths.push(p); instant(w, 'light', c.x + 3, c.y); run(w, 16); return c.maxHp - c.hp; };
  const lore = (p) => { const w = flat(); if (p) w.paths.push(p); instant(w, 'library', 24, 24); only(w, 'lore'); w.research('tools'); let t = 0; while (!w.knows('tools') && t < 90) { w.step(); t += DT; } return 1 / t; };
  const snap = (p) => { const w = flat(), v = w.villagers[0]; if (p) w.paths.push(p); v.genes = plain(); v.skill = {}; w.train(v, 'wood', 10); return JSON.stringify([w.gatherOf('food'), w.vigor(v, 'wood'), w.damageOf('archer'), v.skill.wood, w.hpOf('wall')]); };
  const base = snap();
  for (const p of ['harvest', 'toil', 'watch', 'guild', 'fort']) assert.notEqual(snap(p), base, p);
  assert.ok(lamp('dawn') > lamp() * 1.2); assert.ok(lore('sage') > lore() * 1.2);
  const cleared = (p) => { const w = flat(); w.res.mana = 200; if (p) w.paths.push(p); instant(w, 'light', 24, 24); for (let i = 0; i < w.corrupt.length; i++) if (w.lit[i] && !w.bmap[i]) w.corrupt[i] = 1; const n = w.corruptCount; run(w, 20); return n - w.corruptCount; };
  assert.ok(cleared('lantern') > cleared());
  const rises = (p) => { const w = flat(); if (p) w.paths.push(p); const [a, b] = w.villagers; for (const v of [a, b]) v.skill = { wood: 9999, guard: 9999, lore: 9999, herder: 9999, fisher: 9999 }; let n = 0; for (let i = 0; i < 400; i++) { const c = { ...w.villagers[2], id: 900, genes: plain(), rose: undefined }; w.evolve(c, [a, b]); n += c.rose?.length ?? 0; } return n; };
  assert.ok(rises('lineage') > rises() * 1.4);
});

test('araştırma sırası: önkoşulu da ekler, sırayla başlar, bilineni atlar, çıkarınca bağlısı da çıkar', () => {
  const w = flat(); instant(w, 'library', 24, 24); w.res = { ...w.res, wood: 200, stone: 200 };
  w.queueTech('carts'); assert.deepEqual(w.tech.queue, ['tools', 'carts']);
  w.queueTech('tools'); assert.deepEqual(w.tech.queue, []);
  w.queueTech('carts'); w.queueTech('water');
  w.runQueue(); assert.equal(w.tech.active, 'tools'); assert.deepEqual(w.tech.queue, ['carts', 'water']);
  w.res.wood = 70; w.learn('tools'); w.runQueue(); // el arabasına odun yetmiyor, sulama öne geçer
  assert.equal(w.tech.active, 'water'); assert.deepEqual(w.tech.queue, ['carts']);
  w.res.wood = w.res.stone = 200; w.tech.done.push('carts'); w.learn('water'); w.runQueue();
  assert.equal(w.tech.active, null); assert.deepEqual(w.tech.queue, []);
});

test('istekler: köylü ister, verilince ödül gelir, süresi geçince cezasız kalkar', () => {
  const w = flat(); w.dawnOrders(); assert.equal(w.orders.length, 0); // ilk gün istek yok
  w.day = 3; w.dawnOrders(); w.dawnOrders(); w.dawnOrders(); assert.equal(w.orders.length, ORDER.max);
  const v = w.villagers[0], o = { id: 1, who: v.id, kind: 'give', k: 'wood', n: 35, gift: { stone: 30 }, base: 0, ends: 9 };
  w.orders = [o]; w.res.wood = 10; w.res.stone = 0; assert.equal(w.fulfil(o).ok, false);
  w.res.wood = 50; w.morale = 50; assert.ok(w.fulfil(o).ok); assert.equal(w.res.wood, 15); assert.equal(w.res.stone, 30); assert.equal(w.morale, 50 + ORDER.mood); assert.equal(w.orders.length, 0);
  w.orders = [{ ...o, kind: 'deed', k: 'wood', n: 5, base: 0 }]; w.checkOrders(); assert.equal(w.orders.length, 1); w.deed('wood', 5, v); w.checkOrders(); assert.equal(w.orders.length, 0); // kendiliğinden tamamlanır
  w.orders = [{ ...o, ends: 2 }]; const mood = w.morale; w.day = 1; w.orders[0].ends = 0; w.dawnOrders(); assert.equal(w.orders.length, 0); assert.equal(w.morale, mood);
  for (const t of ORDERS) { if (t.kind === 'build') assert.ok(BUILDINGS[t.k]); assert.ok(t.gift || t.idea); }
});

test('komşular: hediye dostluk ve karşılık getirir, günde bir iş, bilgin ve evlilik dostlukla açılır', () => {
  const w = flat(), a = w.allies[0], d = ALLIES[a.id]; assert.equal(new Set(w.allies.map((x) => x.id)).size, ALLY.count);
  w.res[d.likes] = 100; w.res[d.gives] = 0;
  assert.equal(w.canDeal(a, 'sage').ok, false);
  assert.ok(w.dealWith(a, 'gift').ok); assert.equal(a.bond, ALLY.warm.gift); assert.equal(w.canDeal(a, 'trade').ok, false);
  w.dawnAllies(); assert.equal(w.res[d.gives], ALLY.reply); w.day++;
  assert.ok(w.dealWith(a, 'trade').ok); assert.ok(w.res[d.gives] > ALLY.reply + 20); w.day++;
  a.bond = 60; assert.ok(w.dealWith(a, 'sage').ok); assert.equal(Object.keys(w.tech.ideas).length, 1); w.day++;
  assert.equal(w.canDeal(a, 'sage').ok, false);
  instant(w, 'house', 20, 20); const n = w.villagers.length; for (const v of w.villagers) v.mate = 0;
  assert.ok(w.dealWith(a, 'wed').ok); assert.equal(w.villagers.length, n + 1); assert.ok(w.person(w.villagers.at(-1).mate));
  a.bond = 90; w.res[d.gives] = 0; w.dawnAllies(); assert.equal(w.res[d.gives], ALLY.daily);
  const u = World.load(w.save()); assert.deepEqual(u.allies, w.allies); assert.deepEqual(u.chron, w.chron);
  const o = JSON.parse(w.save()); for (const k of ['orders', 'allies', 'chron', 'granted', 'lastOrder']) delete o[k]; const old = World.load(JSON.stringify(o)); run(old, 2); assert.equal(old.allies.length, ALLY.count);
});

test('kronik ve anıt: büyük olaylar yazılır, isimler bağlanır, anıt moral verir', () => {
  const w = flat(), n = w.chron.length; assert.ok(n >= 1);
  w.learn('tools', w.villagers[0]); assert.ok(w.chron.at(-1).text.includes('Keskin Aletler')); assert.equal(w.chron.at(-1).who[0][2], w.villagers[0].id);
  assert.equal(w.pride(), 0); instant(w, 'monument', 20, 20); assert.ok(w.pride() >= 1);
  const first = w.chron[0]; for (let i = 0; i < 200; i++) w.chronicle('x'); assert.equal(w.chron.length, CHRON.max); assert.equal(w.chron[0], first); assert.equal(w.pride(), CHRON.mood);
});

test('çekirdek huyları: aynı tohumda sabit, etkileri işler', () => {
  const w = flat(), c = w.cores[0], as = (t) => { w.temperOf = () => TEMPERS[t]; };
  assert.equal(w.temperOf(c), w.temperOf(c));
  const hurt = (t) => { as(t); c.hp = CORE.hp; c.woke = true; w.hurtCore(c, 10); return CORE.hp - c.hp; };
  assert.ok(hurt('greedy') > hurt('sleepy'));
  const creep = (t) => { as(t); w.corrupt.fill(0); w.corrupt[20 * N + 20] = 1; for (const k of w.cores) k.creep = 0; for (let i = 0; i < 20; i++) w.spreadStep(); return w.corruptCount; };
  assert.ok(creep('greedy') > creep('timid')); assert.ok(creep('timid') > creep('sleepy'));
  as('veined'); w.res.mana = 0; c.hp = 1; w.hurtCore(c, 10); assert.equal(w.res.mana, 120);
});

test('rehber: adımlar ve ipuçları her köyde çalışır, metinler dolu', () => {
  const picked = [], ctx = { world: flat(), view: {}, cam: { x: 0, y: 0, zoom: 1 }, speed: 0, screen: false, pick: (id) => picked.push(id), tab() {}, start() {}, look() {}, food() {} };
  for (const s of STEPS) { const from = s.take?.(ctx), t = typeof s.text === 'function' ? s.text(ctx) : s.text; assert.ok(t.length > 20); assert.ok(s.ok || s.done); assert.ok(!s.done?.(ctx, from), s.title); s.act?.[1](ctx); }
  assert.equal(new Set(TIPS.map((t) => t.id)).size, TIPS.length);
  for (const w of [ctx.world, new World(3, 'easy', 'coast')]) for (const t of TIPS) { assert.equal(typeof t.when(w), 'boolean', t.id); t.act?.[1]({ ...ctx, world: w }); }
  for (const id of picked) assert.ok(BUILDINGS[id], id);
});

test('isim bağları: mesaj kişiye bağlanır, ölen mezarında bulunur, usta kitap bırakır', () => {
  const w = flat(), v = w.villagers[1]; w.log.length = 0; w.say(`Merhaba ${w.tag(v)}, hoş geldin ${w.tag(w.villagers[0], true)}.`);
  const m = w.log[0]; assert.equal(m.text, `Merhaba ${v.name}, hoş geldin ${w.fullName(w.villagers[0])}.`); const [i, n, id] = m.who[0]; assert.equal(m.text.slice(i, i + n), v.name); assert.equal(id, v.id); assert.equal(untag('düz').who, undefined);
  assert.equal(w.graveOf(v.id), null); w.learn('script'); v.skill = { wood: 400 }; v.x = 20.5; v.y = 21.5; v.hp = 0; w.reapVillagers('saldırı');
  assert.deepEqual([w.graveOf(v.id).x, w.graveOf(v.id).y], [20.5, 21.5]); assert.equal(w.tech.books.wood.id, v.id); assert.equal(w.graves.at(-1).id, v.id); assert.deepEqual(w.stats.gone, [v.id]);
  const y = instant(w, 'graveyard', 26, 26); assert.equal(w.graveOf(v.id).yard, y.id);
  assert.deepEqual(['Defne', 'Toprak', 'Umut', 'Gökçe', 'Ömür', 'Ayla'].map(genitive), ["'nin", "'ın", "'un", "'nin", "'ün", "'nın"]);
});

// ---------- atlar ----------
const herdOf = (w, n = 1) => { const b = w.addBuilding('stable', 26, 36, true); for (let i = 0; i < n; i++) w.addHorse(b).g = { swift: [0, 0], might: [0, 0], thrift: [0, 0] }; return b; };

test('çoban yaban atını ahıra getirir, ahırsız getiremez', () => {
  const w = flat(), a = beast(w, 'horse', 38, 32); assert.match(w.canTame(a).reason, /Ahır/);
  const b = w.addBuilding('stable', 26, 36, true); w.res.food = 200; assert.ok(w.markWild(a, 'tame').ok);
  for (let i = 0; i < 3000 && !w.horses.length; i++) w.step();
  assert.equal(w.horses.length, 1); assert.equal(w.horses[0].home, b.id); assert.ok(!w.wild.includes(a));
});

test('atlı köylü hızlanır, eve girince at ahıra döner', () => {
  const w = flat(), b = herdOf(w), h = w.horses[0], v = w.villagers[0]; b.use = 'work';
  const slow = w.paceOf(v); assert.ok(w.giveHorse(v).ok); assert.equal(h.rider, v.id);
  for (let i = 0; i < 600 && !v.mount; i++) { v.job = null; w.saddleUp(v, DT); }
  assert.equal(v.mount, h.id); assert.ok(Math.abs(w.paceOf(v) / slow - RIDE.pace) < 1e-9);
  w.updateHorse(h, DT); assert.equal(h.x, v.x);
  h.held = 0; v.inside = w.center.id; for (let i = 0; i < 600 && !h.in; i++) w.updateHorse(h, DT);
  assert.ok(h.in && !h.up); assert.equal(v.mount, 0); assert.equal(h.rider, v.id, 'atı onun kalır');
});

test('atlı bekçi koşarak gelince hücum eder, yaya etmez', () => {
  const hit = (mount) => {
    const w = flat(), v = w.villagers[0]; v.guard = 99; v.x = 20.5; v.y = 44.5; v.mount = mount ? 1 : 0; w.res.food = 100;
    const e = rival(w, 27.5, 44.5); for (let i = 0; i < 400 && !w.fx.some((f) => f.type === 'clash' || f.type === 'charge'); i++) w.fight(v, { x: 24, y: 44 }, 20, DT);
    return w.fx.some((f) => f.type === 'charge') && e.hp < 1000 - RIDE.charge * 0.5;
  };
  assert.equal(hit(true), true); assert.equal(hit(false), false);
});

test('ahır görevi biniciyi seçer; at aç kalınca binilmez, tay büyüyünce binilir', () => {
  const w = flat(), b = herdOf(w, 2), bar = instant(w, 'barracks', 38, 38); bar.want = 2; w.musterGuards();
  b.use = 'guard'; w.assignHorses(); assert.ok(w.horses.every((h) => w.person(h.rider)?.guard));
  b.use = 'work'; w.assignHorses(); assert.ok(w.horses.every((h) => w.person(h.rider) && !w.person(h.rider).guard));
  w.res.food = 0; w.feedHorses(); assert.ok(w.horses.every((h) => !w.canRide(h))); assert.equal(w.horses.length, 2, 'aç at ölmez');
  w.res.food = 99; w.feedHorses(); b.grow = 0.99; w.foalDawn(); const t = w.horses[2]; assert.ok(w.isFoal(t)); w.day += RIDE.adult; assert.ok(w.canRide(t));
});

test('ahır yıkılınca atlar kırlara döner; kayıt atları korur, eski kayıt açılır', () => {
  const w = flat(), b = herdOf(w, 2), v = w.villagers[0]; w.giveHorse(v);
  const k = World.load(w.save()); assert.deepEqual(k.horses.map((h) => h.name), w.horses.map((h) => h.name)); assert.equal(k.horseOf(k.villagers[0]).rider, v.id);
  const o = JSON.parse(w.save()); delete o.horses; assert.deepEqual(World.load(JSON.stringify(o)).horses, []);
  w.removeBuilding(b); w.step(); assert.equal(w.horses.length, 0); assert.equal(w.wild.filter((a) => a.type === 'horse').length, 2); assert.ok(!v.mount);
});

// ---------- yeniden kurma, duvar seviyesi, toplu yükseltme ----------
const richer = (w) => { for (const k of ['wood', 'stone', 'plank', 'block']) w.res[k] = 300; return w; };

test('yıkılan duvar sabah aynı yere, aynı seviyede kurulur; ayar kapalıysa kurulmaz', () => {
  for (const mode of ['walls', 'off']) {
    const w = richer(flat()); w.rebuild = mode;
    const b = instant(w, 'wall', 24, 24), a = instant(w, 'archer', 26, 24); b.lv = 3; b.maxHp = w.hpOf('wall', 3);
    w.hurtBuilding(b, 1e5); w.hurtBuilding(a, 1e5); w.phase = 'night'; w.startDay();
    assert.equal(w.report.ruined.length, mode === 'walls' ? 1 : 2, 'kule raporda bekler');
    w.runPlans(); const n = w.buildingAt(24, 24);
    if (mode === 'off') { assert.ok(!n); continue; }
    assert.equal(n.lv, 3); assert.equal(n.built, false); assert.equal(n.maxHp, w.hpOf('wall', 3));
    w.res.stone = 50; w.res.block = 50; const stone = 50, block = 50; w.demolish(24, 24); assert.equal(w.res.stone, stone + 4, 'bedava seviyenin bedeli geri ödenmez'); assert.equal(w.res.block, block);
  }
});

test('duvar yükselince sağlamlaşır; bitişik duvarlar birlikte yükselir', () => {
  const w = richer(flat()), row = [20, 21, 22].map((x) => instant(w, 'wall', x, 20)), g = instant(w, 'gate', 23, 20), far = instant(w, 'wall', 30, 20), hp = far.maxHp;
  assert.deepEqual(new Set(w.kinsOf(row[0])), new Set([...row, g]));
  assert.deepEqual(w.raiseMany(w.kinsOf(row[0])), { started: 4, queued: 0 }); for (const b of [...row, g]) w.levelUp(b);
  assert.ok(row.every((b) => b.lv === 2 && b.maxHp > hp * 1.5)); assert.equal(far.lv, 1);
});

test('toplu yükseltmede malzemesi yetmeyen sıraya girer, malzeme gelince başlar', () => {
  const w = flat(), list = [20, 23, 26].map((x) => { w.res.wood = 100; return instant(w, 'house', x, 20); }), one = w.upgradeCost(list[0]).wood;
  w.res.wood = one; assert.deepEqual(w.raiseMany(list), { started: 1, queued: 2 }); assert.equal(w.res.wood, 0);
  w.runLifts(); assert.equal(w.lifts.length, 2); assert.deepEqual(World.load(w.save()).lifts, w.lifts);
  w.res.wood = one * 2; w.runLifts(); assert.equal(w.lifts.length, 0); assert.ok(list.every((b) => b.up === 0));
});

// ---------- büyük gece ve nimetler ----------
test('mevsimin son gecesi kalabalık, ertesi gece sakin olur', () => {
  const w = flat(), size = (d) => { w.day = d; w.lastLosses = 0; w.makeForecast(); return w.forecast.list.reduce((s, t) => s + ENEMIES[t].budget, 0); };
  assert.ok(w.greatPower() === 1); w.day = 12; assert.ok(w.isGreat());
  const [before, great, after] = [size(11), size(12), size(13)]; assert.ok(great > before * 1.15, `${before} ${great}`); assert.ok(after < before, `${before} ${after}`);
});

test('büyük geceyi atlatan köy üç nimetten birini seçer; seçim kayıtta kalır', () => {
  const w = flat(); w.day = 3; w.phase = 'night'; w.startDay(); assert.equal(w.offer, null);
  w.phase = 'night'; w.startDay(); assert.equal(w.day, 5); assert.equal(w.offer.length, 3); assert.equal(new Set(w.offer).size, 3);
  const k = World.load(w.save()); assert.deepEqual(k.offer, w.offer);
  assert.ok(!w.chooseBoon('yok').ok); const id = w.offer[1]; assert.ok(w.chooseBoon(id).ok); assert.deepEqual(w.boons, [id]); assert.equal(w.offer, null);
  w.boonDue = 2; w.offerBoons(); assert.ok(!w.offer.includes(id)); w.chooseBoon(w.offer[0]); assert.ok(w.offer, 'bekleyen ikinci nimet açılır');
  const o = JSON.parse(w.save()); delete o.boons; delete o.boonDue; delete o.offer; const e = World.load(JSON.stringify(o)); assert.deepEqual(e.boons, []); assert.equal(e.boon('volley'), 1);
});

test('nimetlerin etkisi vardır', () => {
  const w = flat(), t = instant(w, 'archer', 24, 24), v = w.villagers[0], was = { cap: w.cap, r: w.rangeOf('light'), m: w.spellOf('lightning').mana, b: w.vigor(v, 'build'), f: w.vigor(v, 'wood') };
  w.boons = Object.keys(BOONS);
  assert.equal(w.cap, was.cap + BOONS.loft.fx); assert.equal(w.rangeOf('light'), was.r + 1); assert.ok(w.vigor(v, 'build') > was.b * 1.3); assert.equal(w.vigor(v, 'wood'), was.f);
  assert.ok(w.spellOf('lightning').mana < was.m);
  const e = rival(w, 25, 25); e.maxHp = e.hp; const hp = e.hp; w.strike(t, e, 10); assert.equal(e.hp, hp - 20); w.strike(t, e, 10); assert.equal(e.hp, hp - 30);
  t.hp = 1; v.hp = 1; w.res.mana = 0; w.morale = 50; w.boonDawn(); assert.ok(t.hp >= t.maxHp * 0.4); assert.equal(v.hp, w.maxHp(v)); assert.equal(w.res.mana, 20); assert.equal(w.morale, 53);
});

test('kalabalıkta iş ve yol aramaları adımlara yayılır, herkes yine iş bulur', () => {
  const w = new World(5); while (w.villagers.length < 60) { const v = w.addVillager(); v.born = -9; }
  let most = 0, seeks = 0; const f = w.seekJob; w.seekJob = function (v) { seeks++; return f.call(this, v); };
  w.step(); assert.ok(seeks > 0 && seeks <= 8); for (let i = 0; i < 60; i++) { seeks = 0; w.step(); most = Math.max(most, seeks); } assert.ok(most <= 8);
  assert.ok(w.villagers.filter((v) => v.job).length > 30); assert.equal(w.quota, null);
});
