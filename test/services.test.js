import test from 'node:test';
import assert from 'node:assert/strict';
import { World } from '../public/src/sim/world.js';
import { GRASS, SERVICES, TRASH } from '../public/src/sim/data.js';

function town(rank = 2) {
  const w = new World(5), c = w.center; w.terrain.fill(GRASS); w.fog.fill(0); w.corrupt.fill(0); w.hill.fill(0); w.enemies = []; for (const k of Object.keys(w.res)) w.res[k] = 100;
  w.addBuilding('townhall', c.x + 6, c.y - 7, true); const h = w.addBuilding('house', c.x - 8, c.y + 4, true); w.reindex(); w.villagers.slice(0, 4).forEach((v) => { v.home = h.id; }); w.city.rank = rank; w.field = w.regions = null; return { w, h, c };
}
test('bütçe düzeyi rütbeyle sınırlı, gideri artırır ve etkisini verir', () => {
  const { w } = town(2), pace = w.lorePace(), dmg = w.damageOf('archer'), sum = w.cityBill().sum; assert.equal(w.setService('learn', 3).ok, false); assert.ok(w.setService('learn', 2).ok); assert.ok(w.setService('order', 1).ok);
  assert.ok(Math.abs(w.lorePace() / pace - 1.12) < 1e-9); assert.ok(w.damageOf('archer') > dmg); assert.equal(w.cityBill().sum, sum + w.servicesCost()); assert.ok(w.servicesCost() > 0);
  w.city.poor = w.day; assert.ok(Math.abs(w.lorePace() / pace - 1) < 1e-9, 'altın yetmeyen gün hizmet işlemez');
});
test('sağlık bütçesi hastalığı azaltır; ayarlar kayda girer', () => { const { w, h } = town(), v = w.villagers[0], r = w.cityRisk(v); w.setService('health', 2); assert.ok(w.cityRisk(v) < r); h.trash = 6; const q = World.load(w.save()); assert.equal(q.city.budget.health, 2); assert.equal(q.byId.get(h.id).trash, 6); });
test('çöp Kasabada birikir, değeri düşürür, Temizlik Ocağı toplar', () => {
  const a = town(1); a.w.trashDawn(); assert.equal(a.h.trash, undefined); const { w, h, c } = town(2), v = w.worthOf(h).v;
  for (let i = 0; i < 6; i++) w.trashDawn(); assert.ok(h.trash > 5); assert.ok(w.worthOf(h).v < v); assert.ok(w.trashRisk(h) > 1);
  const o = w.addBuilding('cleaner', c.x - 12, c.y + 8, true); w.trashDawn(); assert.equal(h.trash, 0); assert.ok(o.took > 5 && o.took <= TRASH.load);
});
test('geri dönüşüm odun ve demir getirir', () => { const { w, h, c } = town(); w.tech.done.push('recycling'); h.trash = 12; w.addBuilding('cleaner', c.x - 12, c.y + 8, true); w.res.wood = w.res.iron = 0; w.trashDawn(); assert.ok(w.res.wood >= 3 && w.res.iron >= 1); });
test('keten: yün yokken fazla tahıldan kumaş, depo payına dokunmaz', () => {
  const { w, c } = town(), b = w.addBuilding('weaver', c.x + 10, c.y + 6, true); w.res.wool = 0; w.res.cloth = 0; w.res.food = w.cap; assert.equal(w.craftBlock(b), 'poor'); w.tech.done.push('flax'); assert.equal(w.craftBlock(b), null); assert.equal(w.shopRecipe(b).use[0], 'food');
  w.res.food = w.cap * 0.5; assert.equal(w.craftBlock(b), 'poor'); w.res.wool = 10; assert.equal(w.shopRecipe(b).use[0], 'wool');
});
test('yolu kapalı şantiye bir kez haber verilir, açılınca işaret kalkar', () => {
  const { w, c } = town(), x = c.x + 12, y = c.y + 12, b = w.addBuilding('house', x, y, false), ring = []; for (let j = y - 1; j <= y + 2; j++) for (let i = x - 1; i <= x + 2; i++) if (!w.bmap[j * w.size + i]) ring.push(w.addBuilding('wall', i, j, true));
  w.reindex(); w.regions = null; w.phase = 'day'; w.day = 1; w.clock = 0; while (Math.floor(w.now) % 12) w.clock++; let said = 0; const say = w.say; w.say = (t, ...r) => { if (t.includes('yol yok')) said++; return say.call(w, t, ...r); }; for (let i = 0; i < 4; i++) w.siteWatch(); assert.equal(said, 1); assert.ok(b.noway);
  for (const q of ring) w.removeBuilding(q); w.regions = null; w.siteWatch(); assert.ok(!b.noway);
});
test('hizmet adları tanımlı', () => { for (const s of Object.values(SERVICES)) assert.ok(s.name && s.text); });
test('veri dosyalarında aynı ad iki kez tanımlanmaz', async () => {
  const { readdirSync, readFileSync } = await import('node:fs'), dir = new URL('../public/src/sim/', import.meta.url), seen = {}, main = readFileSync(new URL('data.js', dir), 'utf8');
  const files = ['data.js', ...[...main.matchAll(/export \* from '\.\/(.+?)'/g)].map((m) => m[1])]; assert.ok(files.length > 3 && files.every((f) => readdirSync(dir).includes(f)));
  for (const f of files) for (const m of readFileSync(new URL(f, dir), 'utf8').matchAll(/^export const (\w+)/gm)) { assert.ok(!seen[m[1]], `${m[1]}: ${seen[m[1]]} ve ${f}`); seen[m[1]] = f; }
});
test('dolan konut alanında evlere kat çıkılır, apartmanla kentsel dönüşüm olur', () => {
  const { w, h } = town(3); w.tech.done.push('zoning'); for (const k of Object.keys(w.res)) w.res[k] = 1000; w.zone.fill(0); for (let y = h.y - 1; y < h.y + 3; y++) for (let x = h.x - 1; x < h.x + 3; x++) w.zone[y * w.size + x] = 1; w.zoned = null; while (w.villagers.length < w.housing) w.addVillager();
  w.zoneBuild(); assert.equal(h.up, 0, 'kat çıkıyor'); delete h.up; w.tech.done.push('apartment'); w.zoneBuild(); assert.ok(!w.buildings.includes(h)); const a = w.buildings.at(-1); assert.equal(a.type, 'apartment'); assert.ok(!a.built); assert.ok(w.villagers.every((v) => v.home !== h.id || !w.byId.get(h.id)));
});
test('keten ihtiyaca yetince durur; aynı gün satılan parti gittikçe ucuzlar', async () => {
  const { CRAFT, LOT } = await import('../public/src/sim/data.js'), { w, c } = town(), b = w.addBuilding('weaver', c.x + 10, c.y + 6, true); w.tech.done.push('flax'); w.res.wool = 0; w.res.food = w.cap; w.res.cloth = CRAFT.weaver.alt.most; assert.ok(w.craftBlock(b)); w.res.cloth = 0; assert.equal(w.craftBlock(b), null);
  w.addBuilding('market', c.x + 6, c.y + 6, true); w.phase = 'day'; w.autosell = true; const got = []; for (let i = 0; i < 12; i++) { for (const k of Object.keys(w.res)) if (k !== 'gold') w.res[k] = 0; w.res.stone = w.cap; w.market = {}; w.nextSale = 0; const g = w.res.gold; w.merchantTick(); got.push(w.res.gold - g); } assert.ok(got[0] > 0 && got.at(-1) < got[0] * 0.7 && got.at(-1) >= 1, String(got)); assert.ok(LOT > 0);
});
test('turistin parası sınırlıdır', async () => { const { TOUR } = await import('../public/src/sim/data.js'), { w, c } = town(), p = w.addBuilding('theatre', c.x + 8, c.y + 8, true), t = { id: 1, x: 5, y: 5, seen: [], paid: 0 }; for (let i = 0; i < 12; i++) w.payTourist(t, p); assert.equal(t.paid, TOUR.purse); });
