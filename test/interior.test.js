// Ev içi sahnesi: her odada duraklara yürünebilir, her hareket çizilir, yatan yatağa gider, giden kapıdan çıkar.
import test from 'node:test';
import assert from 'node:assert/strict';

const ctx = () => new Proxy({}, { get: (o, k) => o[k] ?? (k === 'createRadialGradient' ? () => ({ addColorStop() {} }) : k === 'getImageData' ? (x, y, w, h) => ({ data: new Uint8ClampedArray(w * h * 4), width: w, height: h }) : () => undefined), set: (o, k, v) => ((o[k] = v), true) });
globalThis.document ??= { createElement: () => { const g = ctx(); return { width: 0, height: 0, dataset: {}, getContext: () => g }; } };
const { ROOM_TYPES, roomOf, sceneOf } = await import('../public/src/inside.js'), { FURN } = await import('../public/src/sim/rooms.js'), { CRAFT } = await import('../public/src/sim/data.js'), { ACT_NAMES, ROOM } = await import('../public/src/scene.js'), air = await import('../public/src/ambient.js');
const look = { skin: 0, hair: 0, style: 0, beard: 0, skirt: 0, cloth: 0 }, folk = (n, how, more = {}) => Array.from({ length: n }, (_, i) => ({ id: i + 1, how, look, trade: null, ties: { [i]: 'good', [i + 2]: 'bad' }, merry: true, kid: false, elder: i === 2, ...more }));
const run = (s, t, g = ctx(), seen) => { for (let i = 0; i < t * 20; i++) { s.step(0.05); for (const a of s.actors.values()) { assert.ok(Number.isFinite(a.x) && Number.isFinite(a.y)); assert.ok(a.x > 0 && a.x < ROOM.W && a.y >= ROOM.FLOOR && a.y <= ROOM.H, `${a.x},${a.y}`); if (a.on) seen?.add(a.goal.act); } if (i % 4 === 0) { s.layers(g, {}).forEach(([y, f]) => { assert.ok(Number.isFinite(y)); f(); }); s.particles(g); } } };

test('her odanın her durağına kapıdan yol var', () => {
  const bad = [];
  for (const type of ROOM_TYPES) for (const furn of [null, ...Object.keys(FURN).filter((k) => FURN[k].kind === (roomOf(type).home ? 'home' : CRAFT[type] ? 'shop' : ''))]) { const s = sceneOf(type, { furn, beds: roomOf(type).beds ?? 0 }); for (const q of s.stations) { const r = s.route(ROOM.DOOR.x, ROOM.DOOR.y, q.x, q.y); if (r.length < 2 && Math.hypot(q.x - ROOM.DOOR.x, q.y - ROOM.DOOR.y) > 24) bad.push(`${type}/${furn}/${q.from ?? q.kind}`); } }
  assert.deepEqual([...new Set(bad)], []);
});
test('her odada çalışan, oturan ve yatan dakikalarca sorunsuz yaşar; bütün hareketler bir yerde görülür', () => {
  const seen = new Set(), g = ctx();
  for (const type of ROOM_TYPES) { const s = sceneOf(type, { beds: roomOf(type).beds ?? 0, cat: true, seed: type.length }); s.sync([...folk(3, 'work'), ...folk(5, 'sit').map((q) => ({ ...q, id: q.id + 10, ties: { [q.id + 9]: 'good', [q.id + 11]: 'bad' } })), { ...folk(1, 'sit')[0], id: 30, kid: true }], false); run(s, 70, g, seen); }
  const c = sceneOf('school'); c.sync(folk(6, 'learn', { kid: true }), true); run(c, 30, g, seen); const h = sceneOf('infirmary', { beds: 4 }); h.sync([...folk(2, 'bed', { sick: true }), { ...folk(1, 'nurse')[0], id: 9 }], true); run(h, 40, g, seen);
  assert.deepEqual(ACT_NAMES.filter((k) => !seen.has(k)), []);
});
test('yatma vakti herkes ayrı yatağa gider, yatak yetmezse artan oturur, sabah kalkar', () => {
  const s = sceneOf('house', { beds: 3 }); s.sync(folk(4, 'sit'), true); run(s, 5); s.sync(folk(4, 'bed'), false); run(s, 25); const l = [...s.actors.values()], lie = l.filter((a) => a.abed);
  assert.equal(lie.length, 3); assert.equal(new Set(lie.map((a) => a.bed)).size, 3); s.sync(folk(4, 'sit'), false); run(s, 1); assert.ok(![...s.actors.values()].some((a) => a.abed));
});
test('giden kapıdan çıkar, kısa süre kaybolan yerinde kalır, hareket azaltılınca herkes hemen yerindedir', () => {
  const s = sceneOf('bakery'); s.sync(folk(2, 'work'), true); run(s, 3); s.sync(folk(1, 'work'), false); run(s, 1); assert.equal(s.actors.size, 2); s.sync(folk(2, 'work'), false); run(s, 3); assert.equal(s.actors.size, 2); assert.ok([...s.actors.values()].every((a) => !a.leave));
  s.sync([], false); run(s, 14); assert.equal(s.actors.size, 0); s.sync(folk(3, 'work'), true); s.step(0); assert.ok([...s.actors.values()].every((a) => a.on && !a.walk)); s.sync([], true); assert.equal(s.actors.size, 0);
});
test('pencere, ışık ve gölge her odada ve her havada çizilir', () => {
  const g = ctx(); for (const type of ROOM_TYPES) for (const phase of ['day', 'dusk', 'night']) for (const sky of [null, 'tempest']) for (const winter of [false, true]) { const R = roomOf(type), o = { phase, winter, sky }; air.outside(g, R, 3, o); air.sunbeam(g, R, 3, o); } air.darken(g, 2, [[150, 70, 90]], '#4c4666'); air.mice(g, 2, 3);
});
