import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { N, GRASS, FEATS, FEAT, BUILDINGS, ENEMIES, HEARTH, LEVELS } from '../public/src/sim/data.js';
const C = N / 2, flat = (seed = 3) => { const w = new World(seed); w.terrain.fill(GRASS); w.hill?.fill(0); w.corrupt.fill(0); w.fog.fill(0); w.enemies = []; w.lodes = []; w.pools = []; w.res.gold = 100; return w; };
const put = (w, type, x, y, lv = 1, feat) => { const b = w.addBuilding(type, C + x, C + y, true); b.lv = lv; b.maxHp = b.hp = w.hpOf(type, lv, b.mat); if (feat) b.feat = feat; return b; };
const foe = (w, x, y, hp = 500, type = 'grunt') => { const t = ENEMIES[type] ? type : Object.keys(ENEMIES).find((k) => ENEMIES[k].dps && !ENEMIES[k].range && k !== 'warden'); const e = { id: w.nextId++, type: t, x: C + x, y: C + y, hp, maxHp: hp, next: -1, t: 0, face: 1, slow: 0 }; w.enemies.push(e); return e; };
const shoot = (w, b) => { b.cool = 0; w.updateTower(b, BUILDINGS[b.type], 0.01); };

test('özellik tablosu: yükselen her binanın II. ve III. seviyesi var, kimlikler çakışmaz', () => {
  for (const [t, d] of Object.entries(BUILDINGS)) if (d.up) assert.ok(FEATS[t], t);
  const keys = new Set(['burn', 'chill', 'pin', 'frail', 'pierce', 'many', 'finish', 'core', 'pool', 'sip', 'mend', 'by', 'save', 'gild', 'auto', 'teach', 'joy', 'dawn', 'muse', 'bond', 'look', 'cleanse', 'drill', 'aura', 'thorn', 'self', 'slick', 'phoenix', 'stones', 'cool', 'vault', 'stall', 'cure', 'vaccine', 'dawnJoy', 'clean', 'vet', 'cheese', 'brood', 'foal', 'riders', 'balm', 'spare', 'muster', 'fresh', 'torch', 'perch', 'last', 'free']), w = flat();
  for (const [t, d] of Object.entries(FEATS)) { assert.ok(BUILDINGS[t]?.up, t); const l = d.steps ? Object.values(d.steps) : [d.two, ...d.three]; assert.equal(l.length, d.steps ? HEARTH.max - 1 : 3); if (d.three) assert.notEqual(d.three[0].id, d.three[1].id); for (const q of l) { assert.ok(q.name && q.text.endsWith('.'), t + q.id); for (const k in q.fx) assert.ok(keys.has(k), k); for (const k of [...Object.keys(q.fx.by ?? {}), ...Object.keys(q.fx.dawn ?? {})]) assert.ok(k in w.res, `${t} ${k}`); } }
});
test('seçim: III. seviyede açılır, ilki bedava, değişim altın ister, yeni bina son seçimi alır, kayıtta kalır', () => {
  const w = flat(), a = put(w, 'archer', 6, 6, 2), b = put(w, 'archer', 9, 6, 3); assert.equal(w.canFeat(a, 'double').ok, false); assert.ok(w.needsPick(b)); assert.equal(w.canFeat(b, 'yok').ok, false); assert.ok(w.setFeat(b, 'double').ok); assert.equal(w.res.gold, 100); assert.ok(!w.needsPick(b)); assert.equal(w.canFeat(b, 'double').ok, false);
  w.levelUp(a); assert.equal(a.lv, 3); assert.equal(a.feat, 'double'); assert.ok(w.setFeat(b, 'finish', true).ok); assert.equal(w.res.gold, 100 - 2 * FEAT.swap); assert.equal(a.feat, 'finish'); w.res.gold = 0; assert.match(w.setFeat(a, 'double').reason, /altın/);
  const q = World.load(w.save()); assert.equal(q.byId.get(a.id).feat, 'finish'); assert.deepEqual(q.featPick, w.featPick);
  const x = put(w, 'wall', 3, 9, 3), y = put(w, 'wall', 4, 9, 3); w.setFeat(x, 'slick'); assert.equal(y.feat, 'slick');
});
test('kule özellikleri: yanık, çift ok, bitirme, delme, durdurma, kırılganlık, yangın yeri, mana', () => {
  let w = flat(), b = put(w, 'archer', 6, 6, 1), e = foe(w, 8, 6); shoot(w, b); assert.ok(!(e.burn > 0)); b.lv = 2; shoot(w, b); assert.ok(e.burn > 0 && e.burnK > 0);
  b.lv = 3; b.feat = 'double'; const e2 = foe(w, 9, 7); shoot(w, b); assert.ok(e.hp < 500 && e2.hp < 500); b.feat = 'finish'; e2.hp = 0; w.enemies = [e]; e.hp = e.maxHp * 0.24; shoot(w, b); assert.ok(e.hp <= 0); assert.ok(b.kills >= 1);
  w = flat(); b = put(w, 'ballista', 6, 6, 2); e = foe(w, 9, 7); const back = foe(w, 11, 7); b.aim = 'strong'; e.hp = 900; e.maxHp = 900; shoot(w, b); assert.ok(e.hp < 900 && back.hp < 500); b.lv = 3; b.feat = 'hook'; shoot(w, b); assert.ok(e.stun > 0); const x = e.x; w.updateEnemy(e, 0.1); assert.equal(e.x, x); const s = e.stun; shoot(w, b); assert.ok(e.stun <= s, 'sürekli kilitlenmez');
  w = flat(); b = put(w, 'frost', 6, 6, 2); e = foe(w, 8, 6); shoot(w, b); assert.ok(e.frail > 0); assert.equal(w.frailK(e), FEAT.frail);
  w = flat(); b = put(w, 'catapult', 6, 6, 2); e = foe(w, 10, 7); shoot(w, b); assert.equal(w.pools.length, 1); const pass = foe(w, 10.5, 7); w.featFoe(pass, 0.1); assert.ok(pass.burn > 0); w.pools[0].till = w.now - 1; w.featTick(); assert.equal(w.pools.length, 0);
  w = flat(); b = put(w, 'spark', 6, 6, 2); w.res.mana = 50; e = foe(w, 8, 7, 1); shoot(w, b); assert.ok(w.res.mana > 51);
  const boss = { type: 'warden', hp: 10, maxHp: 900 }; b.lv = 3; b.feat = 'finish'; w.featHit(b, boss, 1); assert.equal(boss.hp, 10); b.feat = 'pin'; w.featHit(b, boss, 1); assert.ok(!boss.stun);
});
test('duvar: diken vurana işler, kendini onarır, zift yavaşlatır', () => { const w = flat(), b = put(w, 'wall', 6, 6, 3, 'self'), e = foe(w, 7, 6); w.featThorn(b, e, 1); assert.equal(e.hp, 495); b.hp = 10; w.featTick(); assert.ok(b.hp > 10); b.feat = 'slick'; w.featThorn(b, e, 1); assert.ok(e.slow > 0); });
test('köy ateşi: her seviye yeni güç; V. seviyede bir kez yeniden parlar', () => {
  const w = flat(), c = w.center, v = w.villagers[0]; c.lv = 2; v.x = c.x; v.y = c.y; v.hp = 5; w.featTick(); assert.ok(v.hp > 5); c.lv = 3; const e = foe(w, 3, 0); w.featTick(); assert.ok(e.hp < 500); c.lv = 5; c.maxHp = w.hpOf('center', 5); c.hp = 1; w.hurtBuilding(c, 50); assert.ok(!w.over); assert.equal(c.hp, c.maxHp * FEAT.phoenix); c.hp = 1; w.hurtBuilding(c, 50); assert.ok(w.over);
});
test('üretim: yan ürün, malzeme tasarrufu, gece ocağı deponun ayrılan payına dokunmaz', () => {
  const w = flat(), b = put(w, 'sawmill', 6, 6, 2); w.res.coal = 0; for (let i = 0; i < 100; i++) w.featDone(b); assert.ok(w.res.coal > 12 && w.res.coal < 40, `${w.res.coal}`); b.lv = 3; b.feat = 'save'; let n = 0; for (let i = 0; i < 400; i++) n += w.featSaves(b); assert.ok(Math.abs(n / 400 - 0.25) < 0.08);
  b.feat = 'auto'; w.res.wood = w.cap; w.res.plank = 0; const c = w.shopRecipe(b); w.featDawn(); assert.equal(w.res.plank, 2 * c.make[1]); assert.equal(w.res.wood, w.cap - 2 * c.use[1]); w.res.wood = 0; w.res.plank = 0; w.featDawn(); assert.equal(w.res.plank, 0);
  const d = put(w, 'pen', 12, 6, 3, 'cheese'); w.bringHerd(d, 'hen', 10); const g = w.res.gold; w.featDawn(); assert.equal(w.res.gold, g + 3);
});
test('sabah özellikleri: dostluk, fikir, sis, arınma, iyileşme, aşı, bahçe', () => {
  const w = flat(), t = put(w, 'tavern', 6, 6, 3, 'table'), s = put(w, 'shrine', 9, 6, 3, 'holy'), h = put(w, 'infirmary', 12, 6, 3, 'vaccine'), l = put(w, 'library', 6, 9, 3, 'maps'); put(w, 'house', 9, 9, 2); w.day = 4; const sum = () => w.allies.reduce((n, a) => n + a.bond, 0), was = sum(); w.villagers[0].sick = 3; w.corrupt[(C + 12) * N + C + 9] = 1; w.fog[(C + 20) * N + C + 20] = 1; w.fog.fill(1, 0, N * 4); w.fogLeft = w.fog.reduce((a, b) => a + b, 0); const fog = w.fogLeft, veg = w.res.veg;
  w.featDawn(); assert.equal(sum(), was + 1); assert.ok(!w.villagers[0].sick); assert.equal(w.villagers.filter((v) => v.immune >= w.day + 3).length >= 3, true); assert.equal(w.corrupt[(C + 12) * N + C + 9], 0); assert.ok(w.fogLeft < fog); assert.equal(w.res.veg, veg + 1); assert.ok(t && s && h && l);
});
test('kışla, sancak, ışık, depo', () => {
  const w = flat(), k = put(w, 'barracks', 6, 6, 3, 'bunks'), v = w.villagers[0]; v.guard = k.id; v.hp = 5; v.rest = true; w.featDusk(); assert.equal(v.hp, w.maxHp(v)); assert.equal(v.rest, false); k.feat = 'torches'; const e = foe(w, 8, 8); w.torched(v, e); assert.ok(e.burn > 0);
  const f = put(w, 'banner', 9, 9, 3, 'last'); v.x = f.x; v.y = f.y; v.hp = -1; assert.ok(w.saveDying(v)); assert.ok(v.hp > 0); v.hp = -1; assert.ok(!w.lastStand(v)); f.feat = 'drum'; const d = foe(w, 10, 10); w.featTick(); assert.ok(d.slow > 0);
  const n = put(w, 'light', 12, 9, 3, 'sunstone'); w.res.mana = 0; w.corrupt[(C + 10) * N + C + 12] = 1; n.cool = 0; w.updateLight(n, 0.1); assert.equal(w.corrupt[(C + 10) * N + C + 12], 0); assert.equal(w.res.mana, 0); assert.equal(w.coolFeat(), 1); put(w, 'storage', 12, 12, 3, 'vault'); assert.ok(w.coolFeat() < 1); assert.equal(w.exposed(), FEAT.hide); assert.equal(LEVELS.max, 3);
});
