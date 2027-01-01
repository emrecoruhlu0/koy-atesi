import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { World } from '../public/src/sim/world.js';
import { COMMANDS, decode, digest, encode, hook } from '../public/src/sim/coop.js';
import { Net, NET } from '../public/src/net.js';
import { placeNear } from './bot.js';
import { N } from '../public/src/sim/data.js';

const C = N / 2;
/** Sunucusuz oda: iletiler JSON'a çevrilip bekletilir, deliver ile dağıtılır. */
function table() {
  const seats = [], post = []; let host = null;
  const tell = (to, from, m) => post.push([to, JSON.stringify({ from, m })]), list = () => seats.map((s) => ({ id: s.id, name: s.name, host: s === host }));
  const line = () => { let me; return {
    async enter(what, { name }, on) { me = { id: seats.length + 1, name, on }; seats.push(me); if (what === 'kur') host = me; else for (const s of seats) if (s !== me) tell(s, 0, { t: 'folk', list: list(), came: name }); return { ok: true, code: 'ABCDE', id: me.id, list: list() }; },
    send(m, to) { for (const s of seats) if (s !== me && (!to || s.id === to || (to === 'host' && s === host))) tell(s, me.id, m); }, leave() {},
  }; };
  return { line, deliver() { for (const [s, text] of post.splice(0)) s.on(JSON.parse(text)); } };
}
let now = 0;
function player(t, w) {
  const p = { world: w, told: [] };
  p.net = new Net({ World, world: () => p.world, swap: (q) => { p.world = q; }, enter: (q) => { p.world = q; }, applySpeed: (s) => { p.speed = s; }, speedNow: () => 1, left() {}, told: (x) => p.told.push(x), changed() {} }, t.line(), () => now);
  return p;
}
async function pair(seed = 3) {
  const t = table(), a = player(t, new World(seed)), b = player(t, null); await a.net.open('Ayşe'); await b.net.join('ABCDE', 'Can'); t.deliver(); t.deliver();
  const go = (steps) => { for (let i = 0; i < steps; i++) { a.world.step(); if (i % 4 === 3) { now += NET.flush + 1; a.net.flush(); t.deliver(); b.net.advance(1); t.deliver(); } } now += 999; a.net.flush(); t.deliver(); while (b.net.left) b.net.advance(1); b.net.advance(1); };
  return { t, a, b, go };
}
const near = (w, type) => { for (let r = 3; r < 14; r++) for (let y = C - r; y <= C + r; y++) for (let x = C - r; x <= C + r; x++) if (w.canPlace(type, x, y).ok) return [x, y]; };

test('konuk aynı köyü görür: adımlar, iki yandan gelen komutlar ve gece sonrası dünya birebir aynı', async () => {
  const { a, b, go, t } = await pair(); assert.equal(digest(a.world), digest(b.world)); assert.notEqual(a.world, b.world);
  go(200); const [x, y] = near(b.world, 'house'); assert.ok(b.world.place('house', x, y).ok); assert.equal(b.world.buildingAt(x, y), undefined, 'konukta hemen kurulmaz');
  t.deliver(); assert.equal(a.world.buildingAt(x, y)?.type, 'house'); go(8); assert.equal(b.world.buildingAt(x, y)?.type, 'house');
  placeNear(a.world, 'archer', C, C, 9, 4); go(40); b.world.assign(null, 'ration', 2); b.world.assign(b.world.center, 'first', true); t.deliver(); go(40);
  assert.equal(a.world.ration, 2); assert.equal(b.world.ration, 2); assert.equal(a.world.center.first, true);
  go(7200); assert.ok(a.world.day >= 2, 'gece geçmeli'); assert.equal(digest(a.world), digest(b.world)); assert.equal(a.world.save(), b.world.save()); assert.equal(a.net.syncs, 2, 'fark çıkıp yeniden gönderilmedi');
});

test('fark çıkarsa köy yeniden gönderilir', async () => {
  const { a, b, go } = await pair(5); go(100); b.world.res.wood += 7; now += NET.resync * 2; go(200);
  assert.ok(a.net.syncs > 2); assert.equal(digest(a.world), digest(b.world)); assert.equal(a.world.res.wood, b.world.res.wood);
});

test('olmayan nesneye, listede olmayan yönteme ve yasak alana giden komut etkisizdir', async () => {
  const { a, t, b, go } = await pair(6), was = digest(a.world), send = (name, args) => b.net.line.send({ t: 'do', name, args }, 'host');
  send('upgrade', [{ $: ['buildings', { id: 99999 }] }]); send('removeBuilding', [{ $: ['buildings', 0] }]); send('constructor', []); send('assign', [null, 'step', 1]); send('assign', [{ $: ['constructor', 'prototype'] }, 'first', 1]);
  t.deliver(); assert.equal(digest(a.world), was); assert.equal(typeof a.world.step, 'function'); go(20); assert.equal(digest(a.world), digest(b.world));
});

test('hız ortaktır, konuğun reddedilen komutunun nedeni söylenir', async () => {
  const { a, b, go, t } = await pair(7); b.net.askSpeed(0); t.deliver(); go(4); assert.equal(a.speed, 0); assert.equal(b.speed, 0);
  a.world.res.wood = 0; const [x, y] = near(b.world, 'house'); b.world.place('house', x, y); t.deliver(); t.deliver(); assert.ok(b.told.some((s) => s.includes('Kaynak yetersiz')));
});

test('nesneler yoluyla bulunur; konukta sürüye bakmak rastgeleliği ilerletmez', () => {
  const w = new World(4), o = World.load(w.save()), v = w.villagers[2], [q, l, n] = decode(o, JSON.parse(JSON.stringify(encode(w, [v, [w.center, v], { x: 1, b: w.center }]))));
  assert.equal(q, o.villagers[2]); assert.equal(l[0], o.center); assert.equal(n.b, o.center); assert.throws(() => decode(o, [{ $: ['buildings', { id: 777 }] }]));
  const b = o.addBuilding('pen', 5, 5, true); b.herd = 3; b.animal = 'sheep'; hook(o, { strict: true, onCall: () => assert.fail('komut gitmemeli') }); const id = o.nextId, r = o.rng, g = o.geneNo; assert.equal(o.flockOf(b).length, 3); assert.equal(o.geneNo, g); assert.equal(o.nextId, id); assert.equal(o.rng, r); assert.equal(b.flock, undefined);
});

test('arayüzün çağırdığı, dünyayı değiştiriyor görünen her yöntem sınıflanmıştır', () => {
  for (const k of COMMANDS) assert.equal(typeof World.prototype[k], 'function', `${k} yok`);
  const READS = new Set('aches tiesOf channelTiles delvePath dogGenes flockOf strainOf floorOf homeNeeds hopsOf kidOdds kinOf kinsOf layer lodesBy nextCut passSpots powerSum rankGoals socialMap squadSpots sourcesOf step treatiesOf treeOf villagePulse villagerEpitaph wardMood worthOf favorIn sisterRoles'.split(' '));
  const dir = new URL('../public/src/', import.meta.url), odd = new Set(), direct = [];
  const writes = /\bthis\.(\w+\.)*\w+(\[[^\]]+\])? ?(=|\+=|-=|\+\+|--|\?\?=)(?!=)|\.(push|splice|unshift|pop|shift)\(|this\.(gain|say|emit|rand|grand|prand|mood|chronicle|dropJob|beginWork|slaughter)\(|delete |\b\w+\.\w+ (=|\+=|-=)(?!=)/;
  for (const f of readdirSync(dir).filter((f) => f.endsWith('.js') && !['net.js', 'crossroads.js', 'trials.js', 'trials_ui.js'].includes(f))) {
    const s = readFileSync(new URL(f, dir), 'utf8');
    for (const [, k] of s.matchAll(/\b(?:world|w|W\(\)|world\(\))\??\.(\w+)\(/g)) { const m = Object.getOwnPropertyDescriptor(World.prototype, k)?.value; if (typeof m === 'function' && writes.test(String(m)) && !COMMANDS.has(k) && !READS.has(k) && !/^can[A-Z]|Lines?$/.test(k)) odd.add(k); }
    for (const m of s.matchAll(/(?<![\w.$'])[a-z]\.(want|post|stroll|first|aim|open|keep|mate|off|hot|vital|use|keepBlood|priority|ration|tax) ?=(?![=>])/g)) if (m[0] !== 'd.open =') direct.push(`${f}: ${m[0]}`);
    for (const m of s.matchAll(/\b(?:world|W\(\)|world\(\))\.(?!log\b|fx\b)[\w.]+(?:\[[^\]]+\])* ?(?:=|\+=|-=|\+\+|--)(?![=>])/g)) direct.push(`${f}: ${m[0]}`);
  }
  assert.deepEqual([...odd], [], 'COMMANDS ya da READS listesine ekle'); assert.deepEqual(direct, [], 'doğrudan yazma: assign kullan');
});

test('tek tarafın panel ve katman açması iki dünyayı ayırmaz', async () => {
  const { a, b, go } = await pair(8), pen = near(a.world, 'pen'); assert.ok(a.world.place('pen', ...pen).ok); go(20);
  for (let i = 0; i < 12; i++) {
    for (const w of i % 2 ? [a.world] : [b.world]) { w.layer('threat'); w.canReach(w.villagers[0], w.center); for (const q of w.buildings) { w.flockOf(q); w.strainOf(q); w.worthOf(q); } }
    const s = near(a.world, 'road'); if (s) a.world.place('road', ...s); go(60);
  }
  assert.equal(a.world.save(), b.world.save()); assert.equal(a.net.syncs, 2);
});
