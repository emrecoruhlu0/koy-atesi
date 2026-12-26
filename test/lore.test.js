import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FOREST, STONE, TECHS, DEEDS, BUILDINGS, LOST, LOST_TECHS, DEEP_TECHS, LORE, ENGINE, TRAP, THEMES, TALK, TIME, HALL } from '../public/src/sim/data.js';

const at = (x, y) => y * N + x, C = N / 2;
const flat = (seed = 3) => {
  const w = new World(seed); w.age = 3; for (const k of Object.keys(w.res)) w.res[k] = 200;
  w.river = null; w.terrain.fill(GRASS); w.hill.fill(0); w.reed.fill(0); w.fog.fill(0); w.fogLeft = 0; w.sights = []; w.places = []; w.amount.fill(0); w.corrupt.fill(0); w.ruins = []; w.enemies = []; w.wild = []; w.spawnQueue = []; w.cores.forEach((c) => { c.x = 1; c.y = 1; });
  w.mapWater(); w.reindex(); return w;
};
const add = (w, type, x, y) => { const b = w.addBuilding(type, x, y, true); w.reindex(); return b; };
const foe = (w, x, y, type = 'brute', hp = 5000) => { const e = { id: w.nextId++, type, x, y, hp, maxHp: hp, next: -1, t: 0 }; w.enemies.push(e); return e; };
const run = (w, s) => { for (let t = 0; t < s; t += 0.05) w.step(); };
/** Buluşu bilen ve bilmeyen köyde aynı ölçüm. */
const both = (id, f) => [f(flat()), f(((w) => { w.learn(id); return w; })(flat()))];

test('ağaç: önkoşullar var ve döngüsüz, rakipler karşılıklı, açılan binalar tutarlı', () => {
  for (const [id, t] of Object.entries(TECHS)) {
    const walk = (k, seen) => { assert.ok(TECHS[k], k); assert.ok(!seen.includes(k), `${id} döngü`); for (const n of [TECHS[k].needs, TECHS[k].also]) if (n) walk(n, [...seen, k]); }; walk(id, []);
    if (t.rival) assert.equal(TECHS[t.rival].rival, id); if (t.opens) assert.equal(BUILDINGS[t.opens].tech, id);
    for (const n of [t.needs, t.also]) if (n) assert.ok(TECHS[n].tier <= t.tier && !TECHS[n].rival, `${id} <- ${n}`); // seçim bir yolu kapatmasın
    assert.ok(t.name && t.desc && t.work > 0 && Object.values(t.cost).every((n) => n > 0));
  }
  assert.ok(Object.keys(TECHS).length >= 65); assert.equal(new Set(Object.values(TECHS).map((t) => t.name)).size, Object.keys(TECHS).length);
});
test('çağ ve rakip kapıları: ileri buluş çağ ister, rakibini seçen ötekini alamaz', () => {
  const w = flat(); add(w, 'library', 40, 40); w.learn('arrows'); w.learn('bows'); w.age = 0; assert.match(w.canResearch('flame').reason, /Zanaat/); w.age = 1; assert.equal(w.canResearch('flame').ok, true);
  w.learn('gears'); assert.match(w.canResearch('flame').reason, /Makaralı/); assert.ok(!w.openTechs().includes('flame')); assert.equal(w.queueTech('flame'), false);
});
test('sıraya eklenen buluş bütün önkoşullarını getirir', () => {
  const w = flat(); w.queueTech('steel'); const q = w.tech.queue; for (const id of q) for (const n of [TECHS[id].needs, TECHS[id].also]) if (n) assert.ok(q.indexOf(n) >= 0 && q.indexOf(n) < q.indexOf(id), `${n} < ${id}`); assert.equal(new Set(q).size, q.length); assert.equal(q.at(-1), 'steel');
});
test('kadim bilgiler: oyuna göre değişir, bulunmadan araştırılmaz', () => {
  assert.ok(new Set([1, 2, 3, 4, 5, 6].map((s) => new World(s).lostHere().join())).size > 3); const w = flat(); add(w, 'library', 40, 40); const id = w.lostHere()[0]; assert.equal(w.canResearch(id).ok, false);
  assert.equal(w.findLost('Burada', 5, 5), id); assert.equal(w.canResearch(id).ok, true); for (let i = 0; i < 9; i++) w.findLost('Burada', 5, 5); assert.equal(w.tech.found.length, LOST.per);
  const v = flat(); v.cores[0].woke = true; v.cores[0].hp = 1; v.enemies = []; v.hurtCore(v.cores[0], 50); assert.equal(v.tech.found.length, 1, 'sönen çekirdek yazıt bırakır');
});
test('sonsuz araştırma: her seviye pahalanır, etkisi birikir, kayda girer', () => {
  const w = flat(); add(w, 'library', 40, 40); const c = w.techCost('deepwar').plank, d = w.damageOf('archer'); assert.ok(w.research('deepwar').ok); w.learn('deepwar'); w.learn('deepwar'); assert.equal(w.deepOf('deepwar'), 2); assert.ok(w.techCost('deepwar').plank > c); assert.ok(Math.abs(w.damageOf('archer') / d - 1.1) < 1e-9); assert.ok(w.canResearch('deepwar').ok); assert.ok(!w.knows('deepwar'));
  const u = World.load(w.save()); assert.equal(u.damageOf('archer'), w.damageOf('archer')); const o = JSON.parse(w.save()); delete o.tech.found; delete o.tech.deep; delete o.tech.deepSum; const old = World.load(JSON.stringify(o)); assert.deepEqual(old.tech.found, []); run(old, 1);
});
test('sayıya işleyen buluşlar', () => {
  const v0 = (w) => w.villagers[0], cases = {
    drill: (w) => w.perk({ type: 'barracks', lv: 1 }, 'guards'), assembly: (w) => w.perk({ type: 'sawmill', lv: 1 }, 'slots'), steel: (w) => w.damageOf('archer') + w.guardHp, ember: (w) => w.damageOf('center') + w.rangeOf('center'),
    orchard: (w) => w.gatherOf('food', 'garden').yield, ritual: (w) => w.spellOf('purify').radius, longlife: (w) => w.maxHp(v0(w)) * w.elderFx, rootpath: (w) => w.paceOf(v0(w)), numbers: (w) => w.taxOf(2) + w.price('wood').sell * 100 - w.price('wood').buy, press: (w) => w.lorePace(), deepland: (w) => w.vigor(v0(w), 'wood'), crane: (w) => w.buildPace({ x: 0, y: 0, w: 1, h: 1 }),
    apprentice: (w) => { v0(w).skill = {}; w.train(v0(w), 'wood', 10); return v0(w).skill.wood; }, saddlery: (w) => { v0(w).mount = 1; return w.paceOf(v0(w)); }, clean: (w) => { v0(w).hungry = 1; w.day = 9; return 1 - w.riskOf(v0(w)); }, plough: (w) => 1 / w.gatherOf('food', 'farm').workTime, deeplight: (w) => 1 + w.loreFx('purify'), deeplife: (w) => w.maxHp(v0(w)), deepmind: (w) => w.lorePace() };
  for (const [id, f] of Object.entries(cases)) { const [a, b] = both(id, f); assert.ok(b > a, `${id}: ${a} -> ${b}`); }
  const w = flat(); w.day = 14; w.learn('rotation'); assert.equal(w.season.id, 'winter'); const x = w.gatherOf('food', 'farm').yield; assert.ok(x > flatWinter().gatherOf('food', 'farm').yield);
});
const flatWinter = () => { const w = flat(); w.day = 10; if (w.season.id !== 'winter') for (let d = 1; d < 30 && w.season.id !== 'winter'; d++) w.day = d; return w; };
test('savaş buluşları: ateşli ok yakar, kilit atış üçe katlar, gölge kapanı görür, makara hızlandırır', () => {
  const shoot = (w, s = 60, type = 'archer') => { const b = add(w, type, 20, 20), e = foe(w, 23, 20.5); e.home = { x: 23, y: 20 }; w.phase = 'night'; for (let t = 0; t < s; t += 0.05) { w.clock = TIME.day + TIME.dusk + 5; w.updateTower(b, BUILDINGS[type], 0.05); w.scorch(e, 0.05); } return 5000 - e.hp; };
  for (const id of ['flame', 'lockshot', 'gears', 'shadowbane']) { const [a, b] = both(id, shoot); assert.ok(b > a * 1.1, `${id}: ${a} -> ${b}`); }
  const w = flat(), e = foe(w, 10, 10, 'shade'); assert.equal(w.visible(e), false); w.learn('shadowbane'); assert.equal(w.visible(e), true);
  const [p, q] = both('dimstar', (w) => { w.cores[0].x = 12; w.cores[0].y = 12; return w.spawnEnemy('brute', w.cores[0]).maxHp; }); assert.ok(q < p);
});
test('ışık buluşları: ayna yakar, perde yavaşlatır, dalga temizler, damıtma tutumludur', () => {
  const lit = (w) => { add(w, 'light', 20, 20); const e = foe(w, 22.5, 20.5); return e; };
  { const [a, b] = both('mirror', (w) => { const e = lit(w); w.scorch(e, 1); return e.hp; }); assert.equal(a, 5000); assert.equal(b, 5000 - LORE.scorch); }
  { const [a, b] = both('veil', (w) => { const e = lit(w); w.phase = 'night'; const x = e.x, y = e.y; w.updateEnemy(e, 0.2); return Math.hypot(e.x - x, e.y - y); }); assert.ok(a > 0 && b < a * 0.9, `${a} ${b}`); }
  { const [a, b] = both('pulse', (w) => { lit(w); for (let x = 16; x < 25; x++) w.corrupt[at(x, 23)] = 1; w.lorePulse(); return w.corruptCount; }); assert.equal(a, 9); assert.ok(b <= 1); }
  { const [a, b] = both('condense', (w) => { const l = add(w, 'light', 20, 20); w.corrupt[at(22, 20)] = 1; w.updateLight(l, 9); return 200 - w.res.mana; }); assert.ok(b > 0 && b < a); }
});
test('köy buluşları: orman büyür, kaya geç tükenir, evden taş atılır, duvar onarılır, cerrah kurtarır', () => {
  const w = flat(); for (let x = 5; x < 25; x++) for (let y = 5; y < 12; y += 2) { w.terrain[at(x, y)] = FOREST; w.amount[at(x, y)] = 12; } const n = () => w.terrain.reduce((s, t) => s + (t === FOREST), 0), was = n(); w.learn('forestry'); w.day = 5; for (let i = 0; i < 12; i++) w.loreDawn(); assert.ok(n() > was);
  { const [a, b] = both('militia', (w) => { const h = add(w, 'house', 20, 20); for (const v of w.adults.slice(0, 3)) v.inside = h.id; const e = foe(w, 23, 21); w.phase = 'night'; w.loreTick(); return 5000 - e.hp; }); assert.equal(a, 0); assert.equal(b, 3 * LORE.stone); }
  { const [a, b] = both('stonesong', (w) => { const q = add(w, 'wall', 20, 20); q.hp = 10; w.loreTick(); return q.hp; }); assert.ok(b > a); }
  { const w = flat(); w.learn('surgery'); add(w, 'infirmary', 40, 40); let saved = 0; for (let d = 1; d <= 40; d++) { w.day = d; const v = w.villagers[0]; v.hp = 0; if (w.saveDying(v)) saved++; } assert.ok(saved > 8 && saved < 32, saved); }
  { const [a, b] = both('dreamweave', (w) => { const v = w.adults[0]; v.trade = 'wood'; v.skill = {}; w.loreDawn(); return v.skill.wood ?? 0; }); assert.ok(b > a); }
  { const [a, b] = both('traps', (w) => { const t = add(w, 'trap', 20, 20), e = foe(w, 20.5, 20.5); w.updateTrap(t, 1); return 5000 - e.hp; }); assert.equal(a, TRAP.damage); assert.ok(b > a); }
  { const w = flat(); w.learn('echo'); for (let i = 0; i < 3; i++) w.cast('purify', 20, 20); assert.equal(200 - w.res.mana, 2 * w.spellOf('purify').mana); }
});
test('buluşla açılan binalar: buluşsuz kurulmaz, işini yapar', () => {
  for (const [type, d] of Object.entries(BUILDINGS)) if (d.tech) { const w = flat(); for (const k in w.res) w.res[k] = 200; assert.match(w.canPlace(type, 20, 20).reason, /gerekli/); assert.match(w.canPlan(type, 20, 20).reason, /gerekli/); w.tech.done.push(d.tech); if (d.basin) w.lodes = [{ type: type === 'derrick' ? 'oil' : 'ore', x: 20, y: 23, tiles: [23 * N + 20], lay: [9, 9, 9], left: 27, name: 'Havza' }]; assert.ok(w.canPlace(type, 20, 20).ok, `${type} ${w.canPlace(type, 20, 20).reason}`); }
  const w = flat(); w.res.coal = 0; w.learn('steam'); const m = add(w, 'engine', 20, 20), s = add(w, 'sawmill', 24, 20), wood = w.res.wood; assert.equal(w.steamAt(s), 0); w.loreDawn(); assert.equal(wood - w.res.wood, ENGINE.heat); assert.equal(w.steamAt(s), ENGINE.speed); w.res.wood = 0; w.loreDawn(); assert.equal(w.steamAt(s), 0); assert.ok(m);
  const g = flatWinter(); assert.ok(g.gatherOf('food', 'greenhouse').yield > g.gatherOf('food', 'garden').yield);
});

// ---------- Köy Odası ----------
const evening = (seed = 3, theme) => { const w = flat(seed), b = add(w, 'tavern', C + 4, C + 4); w.res.food = 900; for (const v of w.villagers) v.born = -5; if (theme) b.theme = theme; w.clock = TIME.day - 1; run(w, TIME.dusk + 1); return [w, b]; };
test('köylüler akşam gerçekten odaya gelir, sırayla konuşur, sabah dağılır', () => {
  const [w, b] = evening(); assert.ok(w.hallGuests(b).length >= 3, `${w.hallGuests(b).length} kişi`); assert.ok(w.hallGuests(b).length <= w.perk(b, 'seats')); run(w, TIME.night - 15); assert.ok(b.eve.say.length >= 6); for (let i = 1; i < b.eve.say.length; i++) assert.notEqual(b.eve.say[i].t, b.eve.say[i - 1].t); assert.ok(b.eve.say.every((q) => !/[{}\u0000]/.test(q.t) && !q.t.includes('undefined')));
  assert.ok(b.eve.say.every((q) => b.eve.guests.includes(q.id))); const m = w.morale = 50; run(w, 20); assert.equal(w.phase, 'day'); assert.ok(w.morale > m); run(w, 4); assert.equal(w.hallGuests(b).length, 0); const u = World.load(w.save()); assert.deepEqual(u.buildings.find((q) => q.type === 'tavern').eve, b.eve);
});
test('konu seçimi: oyuncunun konusu uygunsa konuşulur, yas her şeyden önce gelir', () => {
  assert.equal(evening(3, 'raid')[1].eve.theme, 'raid'); assert.notEqual(evening(3, 'lore')[1].eve.theme, 'lore', 'Bilge Evi yok');
  const w = flat(), b = add(w, 'tavern', C + 4, C + 4); w.villagers[0].grief = w.day + 1; assert.equal(w.themeOf(b, w.adults), 'mourn'); assert.equal(w.setTheme(b, 'yok'), false); assert.ok(w.setTheme(b, 'song')); assert.equal(w.themeOf(b, w.adults), 'song'); for (const t of Object.keys(THEMES)) assert.ok(TALK[t].open.length && TALK[t].say.length >= 8);
});
test('konuşmanın etkisi: ders ustalaştırır, buluş konuşması araştırmayı ilerletir', () => {
  const w = flat(), b = add(w, 'tavern', C + 4, C + 4), g = w.adults; for (const v of g) { v.trade = 'wood'; v.skill = {}; } const eve = (theme) => { b.eve = { day: w.day - 1, theme, guests: g.map((v) => v.id), say: [] }; };
  eve('lesson'); w.hallDawn(); assert.ok(g[0].skill.wood > 0); eve('lore'); const m = w.tech.muse; w.hallDawn(); assert.ok(w.tech.muse > m); w.learn('debate'); const k = w.tech.muse; eve('song'); w.hallDawn(); assert.equal(w.tech.muse - k, g.length * LORE.debate); assert.ok(HALL.lines > 4);
});

// ---------- kapanan yollar ----------
test('köyü ikiye bölecek bina kurulmaz, geçit kalıyorsa kurulur', () => {
  const w = flat(), r = 5, ring = []; for (let i = -r; i <= r; i++) ring.push([C + i, C - r], [C + i, C + r], [C - r, C + i], [C + r, C + i]);
  const gap = [C + r, C]; const only = [...new Map(ring.map((q) => [q.join(), q])).values()].filter((q) => q.join() !== gap.join()); for (const [x, y] of only) w.addBuilding('archer', x, y, true); w.reindex();
  assert.equal(w.canPlace('archer', ...gap).ok, false); assert.match(w.canPlace('archer', ...gap).reason, /yolunu kapatır/); assert.ok(w.canPlace('gate', ...gap).ok); assert.ok(w.canPlace('wall', ...gap).ok); assert.ok(w.canPlace('archer', C + r + 3, C).ok);
  { const q = flat(); add(q, 'library', 20, 20); const wall = []; for (let i = 19; i <= 22; i++) wall.push([i, 19], [i, 22]); wall.push([19, 20], [19, 21], [22, 20], [22, 21]); const last = wall.pop(); for (const [x, y] of wall) q.addBuilding('archer', x, y, true); q.reindex(); assert.equal(q.canPlace('archer', ...last).ok, false, 'son giriş'); assert.ok(q.canPlace('archer', 19, 23).ok); }
  const [ox, oy] = only[3]; w.demolish(ox, oy); assert.ok(w.canPlace('archer', ...gap).ok, 'başka geçit var');
});

// ---------- tüccarlar ----------
test('yoğunlaştırma: dinlenmiş köylü önce oraya gider, daha çok üretir, uzun çalışan yorulur', () => {
  const day = (push, tired) => { const w = flat(); w.clock = 0; const b = add(w, 'sawmill', C + 3, C + 3); w.res.wood = 190; w.res.plank = 0; w.villagers.forEach((v) => { v.born = -5; v.guard = 0; v.tired = tired; }); const s = w.perk(b, 'slots'); if (push) assert.ok(w.setPush(b, true)); assert.equal(w.perk(b, 'slots'), s + (push ? 1 : 0)); run(w, 60); return [w, b]; };
  const [a] = day(false), [w, b] = day(true); assert.ok(w.res.plank > a.res.plank, `${w.res.plank} > ${a.res.plank}`);
  assert.equal(w.pushJob(Object.assign(w.villagers[0], { tired: true })), null, 'yorgun olan zorlanmaz');
  w.villagers[1].strain = 99; w.villagers[2].strain = 1; w.report ??= {}; w.nightDawn(); assert.equal(w.villagers[1].tired, true); assert.equal(w.villagers[2].tired, false); assert.equal(w.villagers[1].strain, 0);
  const c = World.load(w.save()); assert.equal(c.byId.get(b.id).push, true);
  w.setPush(b, false); assert.equal(w.pushJob(w.villagers[2]), null); assert.equal(w.setPush(w.center, true), false);
});
test('tüccar dolan depoyu satar: payı, planı ve yemeği korur, kapatılabilir', () => {
  const w = flat(), cap = () => w.cap; for (const k in w.res) w.res[k] = 0; w.day = 1; add(w, 'market', 40, 40); const go = (s) => { w.phase = 'day'; for (let i = 0; i < s; i++) { w.nextSale = 0; w.merchantTick(); } };
  w.res.wood = cap() * 0.8; go(20); assert.equal(w.res.gold, 0, 'dolmadan satmaz'); w.res.wood = cap(); go(20); assert.ok(w.res.gold > 0); assert.ok(w.res.wood < cap() * 0.9 && w.res.wood >= cap() * 0.7);
  const g = w.res.gold; w.autosell = false; w.res.stone = cap(); go(20); assert.equal(w.res.gold, g); w.autosell = true; w.phase = 'night'; w.nextSale = 0; w.merchantTick(); assert.equal(w.res.gold, g, 'gece satmaz');
  for (const v of [...w.villagers]) while (w.villagers.length < 90) w.villagers.push({ ...v, id: w.nextId++ }); w.res.stone = 0; w.res.fish = cap(); go(20); assert.equal(w.res.fish, cap(), 'köy tok değilse yemek satılmaz');
  w.report = {}; w.merchantDawn(); assert.ok(w.report.sold.of.wood > 0); assert.equal(w.sold, null); const u = World.load(w.save()); assert.equal(u.autosell, true); const o = JSON.parse(w.save()); delete o.autosell; assert.equal(World.load(JSON.stringify(o)).autosell, true);
  const q = flat(); for (const k in q.res) q.res[k] = q.cap; q.phase = 'day'; q.merchantTick(); assert.equal(q.sold, null, 'pazar yoksa satılmaz');
});
