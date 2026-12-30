import test from 'node:test';
import assert from 'node:assert/strict';
import { BAR, HOME, SHELF, WAS, shelfOf, tabOpen } from '../public/src/bar.js';
import { BUILDINGS } from '../public/src/sim/data.js';

const all = Object.keys(BUILDINGS).filter((id) => id !== 'center');
test('her bina çubukta tam bir yerde, sekmede en çok 12 kart', () => {
  const cards = Object.values(BAR).flatMap((q) => q.cards); assert.deepEqual([...cards].sort(), [...all].sort()); for (const [t, q] of Object.entries(BAR)) assert.ok(q.cards.length <= 12, t);
  const LATER = ['nursery', 'smithy', 'channel', 'levee', 'barrel', 'leanto', 'lighthouse', 'harbor', 'runestone', 'beacon', 'sunmirror', 'outpost', 'riverport', 'siphon', 'museum', 'aqueduct', 'decoy', 'glassworks', 'belltower', 'geothermal', 'botanical', 'siegeworks', 'institute', 'alchemist', 'mortar', 'clockmaker', 'archive', 'saltworks', 'autohub', 'starport']; // yeni düzenden sonra eklenenlerin eski yeri yoktur
  assert.deepEqual([...Object.keys(WAS), ...LATER].sort(), [...all].sort());
});
test('sonradan gelen sekmeler sağda ve açılana kadar gizli; ilk sekmelerde ilk günden kurulabilen bina var', () => {
  const tabs = Object.keys(BAR), late = tabs.findIndex((t) => BAR[t].late); assert.ok(tabs.slice(late).every((t) => BAR[t].late));
  const open = (id) => !BUILDINGS[id].age && !BUILDINGS[id].tech; for (const t of tabs) assert.equal(tabOpen(t, open), !BAR[t].late, t);
  assert.ok(tabOpen('power', (id) => id === 'mill'));
});
test('el altı: ilk raf ilk günden kurulabilir, bozuk kayıt temizlenir', () => {
  for (const id of SHELF.first) assert.ok(HOME[id] && !BUILDINGS[id].age && !BUILDINGS[id].tech, id); assert.equal(SHELF.first.length, SHELF.max);
  assert.deepEqual(shelfOf(['farm', 'farm', 'yok', 'mine']), ['farm', 'mine']); assert.deepEqual(shelfOf(null), SHELF.first); assert.deepEqual(shelfOf([]), []);
});
test('binaların adı birbirinden farklı', () => { const n = all.map((id) => BUILDINGS[id].name); assert.deepEqual(n.filter((q, i) => n.indexOf(q) !== i), []); });
