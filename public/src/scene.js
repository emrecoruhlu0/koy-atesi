// Oda sahnesi: bina içindeki köylüler eşyalar arasında dolaşır, tezgâhta çalışır, malzeme getirir, oturur, laflar, oynar. Oyunu değiştirmez, yalnız gösterir.
// Her eşya türünün durakları STATIONS içindedir: nerede durulur, nereye bakılır, ne yapılır. Hareketin kendisi ACTS içindedir. Oyuncular (actor) durak durak gezer.
import { tint } from './art.js';
import { villagerSprite, childSprite } from './people.js';

export const ROOM = { W: 300, H: 170, FLOOR: 74, DOOR: { x: 277, y: 92 } };
const CELL = 6, COLS = ROOM.W / CELL, ROWS = Math.ceil((ROOM.H - ROOM.FLOOR) / CELL), WOOD = '#8f6236', STEEL = '#9da2aa', CREAM = '#efe6d2', FIRE = ['#e2571f', '#ffb035', '#ffe08a'];
const spanOf = { table: 44, bench: 30, desk: 32, counter: 80, shelf: 44, oven: 50, loom: 46, sawbench: 74, plants: 80, stall: 58, rack: 52, tank: 44, altar: 60, flasks: 50, anvil: 24, scope: 34, cartrail: 92, ore: 38 }, sizeOf = (k, a) => (k === 'barrels' ? (a[2] ?? 3) * 12 : k === 'crates' ? Math.min(5, a[2] ?? 6) * 13 : k === 'sacks' ? 33 : k === 'logs' ? 33 : k === 'blocks' ? 51 : a[2] && ['table', 'bench', 'counter', 'plants', 'shelf', 'rug', 'hang', 'herbs'].includes(k) ? a[2] : spanOf[k] ?? 20);
const LOW = new Set(['table', 'bench', 'desk', 'counter', 'sawbench', 'flasks', 'anvil', 'crates', 'barrels', 'sacks', 'logs', 'blocks', 'ore', 'plants', 'loom', 'stall', 'tank', 'cartrail', 'altar', 'scope', 'rack', 'shield']);
const GOODS = { jar: '#d98a58', book: '#3f6d86', bread: '#e0a860', cloth: '#a8503a', tool: STEEL };

/** Durak: { x, y, face, view, act, kind: work | fetch | rest | fun, carry: aldığı şey, seat: oturulur, hide: önünü eşya kapatır }. */
const at = (x, y, act, more) => ({ x, y, act, kind: 'work', face: 1, view: 's', ...more });
const STATIONS = {
  oven: (x, y) => [at(x + 17, y + 11, 'bake', { view: 'k' }), at(x + 42, y + 13, 'warm', { kind: 'rest', face: -1 })],
  shelf: (x, y, w = 44, h, kind = 'jar') => [at(x + w / 2, y + 9, kind === 'book' ? 'browse' : 'reach', { kind: 'fetch', view: 'k', carry: GOODS[kind] })],
  table: (x, y, w = 44) => [at(x + 10, y - 3, 'prep', { view: 'f', hide: 1 }), ...(w > 50 ? [at(x + w - 12, y - 3, 'prep2', { view: 'f', hide: 1 })] : []), at(x + 8, y + 13, 'eat', { kind: 'rest', view: 'k', seat: 1 }), at(x + w - 9, y + 13, 'eat', { kind: 'rest', view: 'k', seat: 1 })],
  bench: (x, y, w = 30) => [at(x + 8, y + 1, 'sit', { kind: 'rest', view: 'f', seat: 1 }), at(x + w - 9, y + 1, 'sit', { kind: 'rest', view: 'f', seat: 1 })],
  desk: (x, y) => [at(x + 16, y - 3, 'write', { view: 'f', hide: 1 })],
  board: (x, y) => [at(x - 6, y + 9, 'teach')],
  counter: (x, y, w = 80) => [at(x + w * 0.3, y - 4, 'sell', { view: 'f', hide: 1 }), at(x + w * 0.72, y + 12, 'buy', { kind: 'rest', view: 'k' })],
  anvil: (x, y) => [at(x - 7, y + 3, 'forge', { face: 1 })], loom: (x, y) => [at(x + 23, y + 9, 'weave', { view: 'k' })], sawbench: (x, y) => [at(x + 26, y + 9, 'saw', { view: 'k' }), at(x + 64, y + 10, 'plane', { face: -1 })],
  plants: (x, y, w = 80) => [at(x + 18, y + 11, 'water', { view: 's' }), at(x + w - 16, y + 11, 'tend', { view: 'k' })], flasks: (x, y) => [at(x + 24, y - 3, 'mix', { view: 'f', hide: 1 })], scope: (x, y) => [at(x - 4, y + 3, 'gaze')],
  stall: (x, y) => [at(x + 48, y + 9, 'brush', { face: -1 })], rack: (x, y) => [at(x + 26, y + 10, 'polish', { view: 'k' })], tank: (x, y) => [at(x + 21, y + 11, 'valve', { view: 'k' })], altar: (x, y) => [at(x + 18, y + 14, 'pray', { view: 'k' }), at(x + 42, y + 14, 'pray', { view: 'k' })],
  hang: (x, y, w = 80) => [at(x + w / 2, 86, 'hangup', { kind: 'fetch', view: 'k', carry: '#b8653f' })], herbs: (x, y, w = 80) => [at(x + w / 2, 86, 'hangup', { kind: 'fetch', view: 'k', carry: '#86b75d' })], map: (x, y) => [at(x + 30, 86, 'point', { kind: 'rest', view: 'k' })],
  barrels: (x, y, n = 3) => [at(x + n * 6, y + 10, 'dip', { kind: 'fetch', view: 'k', carry: '#6fc3dc' })], sacks: (x, y) => [at(x + 16, y + 10, 'lift', { kind: 'fetch', view: 'k', carry: 'sack' })], crates: (x, y) => [at(x + 20, y + 10, 'lift', { kind: 'fetch', view: 'k', carry: 'crate' })], logs: (x, y) => [at(x + 17, y + 10, 'lift', { kind: 'fetch', view: 'k', carry: 'log' })], blocks: (x, y) => [at(x + 20, y + 10, 'lift', { kind: 'fetch', view: 'k', carry: 'block' })], ore: (x, y) => [at(x + 18, y + 9, 'dig', { face: -1 })], cartrail: (x, y) => [at(x + 14, y + 20, 'push', { kind: 'fetch', carry: 'rock' })],
};
/** Hareketler. a: oyuncu, p(renk, dx, dy, en, boy): ayağına göre çizer, yüzünü izler. t: kendi saati. Dönen: { pose, lean, hop, view }. */
const wave = (t, s, n = 1) => Math.round(Math.sin(t * s) * n);
const ACTS = {
  stand: () => null, sit: (a, p, t) => ({ hop: Math.sin(t * 1.3) > 0.9 ? 1 : 0 }),
  forge(a, p, t, S) { const k = (t * 1.1) % 1, hit = k > 0.5 && k < 0.62; if (hit && !a.hit) S.burst(a.x + 19, a.y - 20, 9, ['#ffe08a', '#ffb035', '#fff6d8'], 46, 0.45); a.hit = hit; p('#ff8a3a', 14, -22, 9, 2); p('#ffd76a', 16, -22, 4, 1); return { pose: k < 0.5 ? 'a' : 'b', trade: 1, lean: hit ? 1 : 0 }; },
  saw(a, p, t, S) { const k = wave(t, 7, 7); p(WOOD, -12 + k, -16, 4, 5); p(STEEL, -8 + k, -14, 20, 2); p('#e8ecf0', -8 + k, -14, 20, 1); if (Math.random() < 0.25) S.dust(a.x + 2, a.y - 10, '#e0b983', 1); return { lean: k > 0 ? 1 : -1 }; },
  plane(a, p, t, S) { const k = wave(t, 4, 6); p('#8a5a34', 10 + k, -24, 8, 4); p(STEEL, 12 + k, -20, 4, 1); if (Math.cos(t * 4) > 0.9) S.burst(a.x - 12, a.y - 24, 1, ['#f0d2a0'], 14, 0.8); return { pose: 'a', lean: k > 2 ? 1 : 0 }; },
  bake(a, p, t, S) { const k = (t * 0.28) % 1, out = k < 0.35 ? k / 0.35 : k < 0.6 ? 1 : Math.max(0, 1 - (k - 0.6) / 0.3), y = -16 - out * 20; p(WOOD, 4, y, 1, 24); p('#b98350', 1, y - 4, 7, 5); if (k < 0.6) p('#f0d8a8', 2, y - 5, 5, 3); else p('#c98a45', 2, y - 5, 5, 3); if (k > 0.58 && k < 0.6) S.burst(a.x + 4, a.y - 38, 2, FIRE, 20, 0.5); return { lean: 0, hop: out > 0.9 ? 1 : 0 }; },
  prep(a, p, t, S) { const c = wave(t, 9, 1) > 0; p(CREAM, -6, -13, 12, 2); p('#d9703a', -4, -14, 3, 1); p('#7fae4a', 0, -14, 2, 1); p(STEEL, 3, c ? -19 : -16, 2, 4); p(WOOD, 3, c ? -22 : -19, 2, 3); if (!c && !a.hit && Math.random() < 0.3) S.burst(a.x, a.y - 14, 1, ['#d9703a', '#7fae4a'], 16, 0.4); a.hit = !c; return { hop: c ? 0 : 1 }; },
  prep2(a, p, t, S) { const k = wave(t, 5, 2); p('#f0dcb4', -5 - (k > 0 ? 1 : 0), -14, 10 + (k > 0 ? 2 : 0), 3); p('#fff6e0', -3, -14, 5, 1); p('#e8b48a', -6 + k, -15, 3, 2); p('#e8b48a', 3 + k, -15, 3, 2); if (Math.random() < 0.05) S.dust(a.x, a.y - 15, '#fff6e0', 1); return { hop: k > 0 ? 1 : 0 }; },
  eat(a, p, t) { const k = Math.sin(t * 2.4 + a.id) > 0.2; p('#c98a45', 7, k ? -17 : -12, 3, 2); return { hop: k ? 1 : 0 }; },
  drink(a, p, t, S) { const k = Math.sin(t * 1.5 + a.id) > 0.5; p(CREAM, 6, k ? -17 : -12, 4, 3); if (!k && Math.random() < 0.06) S.puff(a.x + a.face * 8, a.y - 14, 2); return { view: 'f' }; },
  reach(a, p, t) { const k = (t * 0.6) % 1; p(GOODS.jar, 2, k < 0.5 ? -30 : -24 + k * 6, 4, 5); return { hop: k < 0.5 ? 2 : 0 }; },
  browse(a, p, t) { const k = Math.floor(t * 0.8) % 3; p(['#a8503a', '#3f6d86', '#7a8a3c'][k], -4 + k * 4, -29, 3, 7); return { hop: 1 }; },
  read(a, p, t) { const f = (t * 0.5) % 1 > 0.85; p('#7d4a2a', -5, -13, 11, 6); p(CREAM, -4, -14, 4, 6); p(CREAM, 1, -14, 4, 6); p('#8d7d60', -3, -12, 2, 1); p('#8d7d60', 2, -11, 2, 1); if (f) p('#ffffff', -1, -17, 3, 4); return { view: 'f' }; },
  write(a, p, t) { const k = wave(t, 9, 2); p(CREAM, -6, -14, 10, 2); p('#26262b', -4, -13, 2 + ((t * 2) % 5 | 0), 1); p('#ffffff', 2 + k, -21, 1, 6); p('#c9d6de', 3 + k, -22, 1, 4); return { hop: 0 }; },
  teach(a, p, t) { const k = wave(t, 1.6, 3); p(WOOD, 8, -22 + k, 14, 1); p('#ffffff', 21, -23 + k, 2, 2); return { pose: 'a', view: 's' }; }, raise(a, p, t) { const up = Math.sin(t * 1.1 + a.id * 2) > 0.4; if (up) p('#e8b48a', 3, -19, 2, 6); return { view: 'k', hop: up ? 1 : 0 }; },
  sell(a, p, t) { const k = Math.sin(t * 2 + a.id); p('#e2c05a', k > 0 ? 4 : 1, -15, 2, 2); p(['#a8503a', '#3f6d86', '#7a8a3c'][Math.floor(t * 0.3) % 3], -8, -17, 6, 4); return { hop: k > 0.6 ? 1 : 0 }; }, buy: (a, p, t) => ({ hop: Math.sin(t * 2.2) > 0.8 ? 1 : 0 }),
  weave(a, p, t) { const k = Math.sin(t * 3.2), x = Math.round(k * 17); p('#5b3b24', x - 3, -28, 7, 2); p('#e2c05a', x - 1, -29, 3, 1); p('#7c5434', -20, k > 0 ? -38 : -36, 40, 1); return { lean: k > 0.3 ? 1 : k < -0.3 ? -1 : 0 }; },
  water(a, p, t, S) { p('#8a9aa3', 7, -14, 6, 5); p('#b5c4cc', 7, -14, 5, 1); p('#8a9aa3', 13, -13, 3, 1); if (Math.random() < 0.5) S.drop(a.x + a.face * 16, a.y - 11, '#8fcaf0'); return { lean: wave(t, 1.5) }; },
  tend(a, p, t, S) { const k = Math.sin(t * 3) > 0; p('#7fb552', k ? 4 : 6, -18, 3, 3); if (Math.random() < 0.03) S.burst(a.x, a.y - 18, 2, ['#7fb552', '#a8d070'], 14, 0.7); return { hop: k ? 1 : 0 }; },
  mix(a, p, t, S) { const k = wave(t, 4, 3), c = ['#7fe0d6', '#d25a9c', '#e8c040', '#7fb552'][Math.floor(t * 0.35 + a.id) % 4]; p('#cfe0e4', 2 + k, -23, 2, 3); p(c, 1 + k, -20, 5, 5); p('#fff8', 2 + k, -19, 1, 3); if (Math.random() < 0.12) S.bubble(a.x + 3 + k, a.y - 24, c); return null; },
  gaze(a, p, t) { return { view: 's', lean: 1, hop: Math.sin(t * 0.8) > 0.8 ? 1 : 0 }; }, brush(a, p, t) { const k = wave(t, 5, 4); p(WOOD, 8, -18 + k, 5, 3); p('#3a2a1e', 8, -15 + k, 5, 1); return { pose: k > 0 ? 'a' : 'b', lean: 0 }; },
  polish(a, p, t, S) { const k = wave(t, 6, 5); p(CREAM, k - 1, -30, 4, 3); if (Math.random() < 0.05) S.glint(a.x + k, a.y - 38); return { hop: 1 }; }, valve(a, p, t, S) { const k = t * 1.5; p('#c8382b', -5, -25, 11, 11); p('#5b5d68', -3, -23, 7, 7); p('#c8382b', Math.round(Math.cos(k) * 3) - 1, -20 + Math.round(Math.sin(k) * 3), 3, 2); if (Math.random() < 0.05) S.puff(a.x + 14, a.y - 40, 3); return { lean: Math.cos(k) > 0 ? 1 : -1 }; },
  pray(a, p, t, S) { if (Math.random() < 0.04) S.bubble(a.x, a.y - 24, '#a9f0ea'); return { low: 3, hop: Math.sin(t * 1.1 + a.id) > 0.7 ? -1 : 0 }; }, hangup(a, p, t) { const k = (t * 0.7) % 1; p(a.goal?.carry ?? '#b8653f', 2, -32 + (k > 0.5 ? 0 : 6), 5, 7); return { hop: k > 0.5 ? 2 : 0 }; }, point(a, p, t) { p('#e8b48a', 4 + wave(t, 0.8, 4), -27, 2, 2); return { hop: 1 }; },
  dip(a, p, t, S) { const k = (t * 0.8) % 1; p('#8a9aa3', 1, k < 0.5 ? -14 : -20, 5, 5); if (k > 0.5 && Math.random() < 0.4) S.drop(a.x + 3, a.y - 14, '#8fcaf0'); return { low: k < 0.5 ? 1 : 0 }; }, lift: (a, p, t) => ({ low: (t * 0.9) % 1 < 0.6 ? 3 : 0 }),
  dig(a, p, t, S) { const k = (t * 1.05) % 1, hit = k > 0.5 && k < 0.62; if (hit && !a.hit) { S.burst(a.x + a.face * 14, a.y - 8, 5, ['#8f8a80', '#c9c4b6', '#6f6b64'], 34, 0.5); S.dust(a.x + a.face * 14, a.y - 6, '#a59a88', 2); } a.hit = hit; return { pose: k < 0.5 ? 'a' : 'b', trade: 1, lean: hit ? 1 : 0 }; }, push: (a, p, t) => ({ lean: 1, hop: Math.sin(t * 6) > 0 ? 1 : 0 }),
  warm(a, p, t) { p('#e8b48a', 5 + (Math.sin(t * 3) > 0 ? 1 : 0), -13, 3, 2); return { face: -1 }; }, sweep(a, p, t, S) { const k = wave(t, 4.5, 5); p(WOOD, 5 + (k >> 1), -19, 1, 16); p('#d8b64e', 3 + k, -4, 6, 4); p('#a8862e', 3 + k, -1, 6, 1); if (Math.random() < 0.2) S.dust(a.x + a.face * (8 + k), a.y - 1, '#c9b48a', 1); return { lean: k > 0 ? 1 : 0 }; },
  stir(a, p, t, S) { const k = wave(t, 3.5, 3); p('#4a4540', 7, -9, 11, 8); p('#6a6560', 8, -9, 2, 7); p('#c98a45', 8, -10, 9, 2); p(WOOD, 12 + k, -20, 1, 11); if (Math.random() < 0.12) S.puff(a.x + a.face * 13, a.y - 12, 3); return { lean: k > 0 ? 1 : 0 }; },
  talk(a, p, t) { const k = Math.sin(t * 2.7 + a.id * 3); if (k > 0.3) p('#e8b48a', 6, -14 - (k > 0.7 ? 2 : 0), 2, 2); return { hop: k > 0.85 ? 1 : 0 }; }, listen: (a, p, t) => ({ hop: Math.sin(t * 1.9 + a.id) > 0.92 ? 1 : 0 }), sulk: () => ({ low: 1, view: 'k' }),
  dance(a, p, t, S) { const k = Math.sin(t * 6 + a.id); if (Math.random() < 0.015) S.note(a.x, a.y - 28); return { hop: Math.abs(Math.round(k * 3)), face: Math.sin(t * 1.5 + a.id) > 0 ? 1 : -1, pose: k > 0 ? 1 : 3 }; }, play(a, p, t, S) { const k = Math.abs(Math.sin(t * 4)); p('#d9503a', 9, -3 - Math.round(k * 12), 4, 4); p('#f6bd7c', 10, -3 - Math.round(k * 12), 1, 1); return { hop: k > 0.8 ? 2 : 0 }; },
  hug(a, p, t) { return { lean: 1, hop: Math.sin(t * 2) > 0.8 ? 1 : 0 }; }, tendbed(a, p, t) { const k = Math.sin(t * 2) > 0; p(CREAM, 7, k ? -12 : -10, 5, 3); return { low: 2, lean: k ? 1 : 0 }; }, pet(a, p, t) { p('#e8b48a', 7 + wave(t, 4, 2), -5, 3, 2); return { low: 4 }; }, wash(a, p, t, S) { if (Math.random() < 0.2) S.bubble(a.x + (Math.random() - 0.5) * 12, a.y - 16, '#e8f6ff'); return { low: 6, view: 'f' }; },
};
export const ACT_NAMES = Object.keys(ACTS);
/** Üretimde asıl tezgâh: bu odada ustanın vaktinin çoğu burada geçer. */
const MAIN = { bakery: 'oven', smokehouse: 'oven', charcoal: 'oven', smelter: 'anvil', smithy: 'anvil', steelworks: 'anvil', sawmill: 'sawbench', weaver: 'loom', herbalist: 'flasks', mason: 'table', kitchen: 'table', library: 'desk', school: 'board', market: 'counter', shrine: 'altar', infirmary: 'flasks', hospital: 'flasks', mine: 'ore', openpit: 'ore', shaft: 'ore', stable: 'stall', nursery: 'plants', greenhouse: 'plants', workshop: 'anvil', magetower: 'flasks', observatory: 'scope', storage: 'crates', bank: 'counter', post: 'counter', dock: 'table', dryer: 'table' };

/** Bir odanın sahnesi. R: oda tarifi, furn: konan eşya, beds: yatak sayısı ve yerleri. */
export function makeScene({ type, R, furn = null, beds = [], seed = 1, cat = false }) {
  const { W, H, FLOOR, DOOR } = ROOM, block = new Uint8Array(COLS * ROWS), stations = [], covers = [], actors = new Map(), bits = []; let t = 0, roll = seed * 7919 + 13, chatAt = 0, live = false;
  const dice = () => { roll = (Math.imul(roll, 1103515245) + 12345) & 0x7fffffff; return roll / 0x7fffffff; }, pick = (l) => l[Math.floor(dice() * l.length)];
  const wall = (x0, y0, x1, y1) => { for (let y = Math.max(0, Math.floor((y0 - FLOOR) / CELL)); y <= Math.min(ROWS - 1, Math.floor((y1 - FLOOR) / CELL)); y++) for (let x = Math.max(0, Math.floor(x0 / CELL)); x <= Math.min(COLS - 1, Math.floor(x1 / CELL)); x++) block[y * COLS + x] = 1; };
  const extra = { table: [['table', 96, 122, 108]], books: [['shelf', 206, 74, 46, 58, 'book']], bench: [['table', 92, 122, 116]], corner: [['table', 216, 140, 34]] }[furn] ?? [], put = [...R.put, ...extra];
  for (const [k, x, y, ...a] of put) {
    const w = sizeOf(k, [x, y, ...a]); if (LOW.has(k) && y > FLOOR + 4) { wall(x, y - 9, x + w - 1, y); if (['table', 'counter', 'desk', 'sawbench', 'flasks', 'altar', 'loom'].includes(k)) covers.push({ y, x: x - 2, top: y - (k === 'flasks' ? 27 : k === 'altar' || k === 'loom' ? 44 : 23), w: w + 4 }); }
    for (const s of STATIONS[k]?.(x, y, ...a) ?? []) stations.push({ ...s, from: k });
  }
  for (const [x, y] of beds) wall(x, y - 9, x + 43, y + 1);
  for (const s of stations) { s.x = Math.max(8, Math.min(W - 10, s.x)); s.y = Math.max(FLOOR + 9, Math.min(H - 3, s.y)); } for (const [x, y] of R.work ?? []) stations.push(at(x, Math.min(H - 3, y), 'stand', { kind: 'spot', view: 's' }));
  const main = MAIN[type], best = stations.filter((s) => s.kind === 'work' && s.from === main), work = best.length ? [...best, ...best, ...stations.filter((s) => s.kind === 'work')] : stations.filter((s) => s.kind === 'work'), fetch = stations.filter((s) => s.kind === 'fetch'), rest = stations.filter((s) => s.kind === 'rest'), spot = stations.filter((s) => s.kind === 'spot');
  const cell = (x, y) => Math.max(0, Math.min(ROWS - 1, Math.floor((y - FLOOR) / CELL))) * COLS + Math.max(0, Math.min(COLS - 1, Math.floor(x / CELL)));
  /** Eşyaların çevresinden dolaşan yol. Kapalıysa düz gider. */
  function route(x0, y0, x1, y1) {
    const a = cell(x0, y0), b = cell(x1, y1); if (a === b) return [[x1, y1]]; const from = new Int16Array(COLS * ROWS).fill(-1), list = [a], near = (n, o) => Math.abs((n % COLS) - (o % COLS)) < 2 && ((o / COLS) | 0) - ((n / COLS) | 0) >= 0 && ((o / COLS) | 0) - ((n / COLS) | 0) < 3, shut = (n) => block[n] && !near(n, a) && !near(n, b); from[a] = a; // tezgâhın ardına arkadan sokulur
    for (let i = 0; i < list.length && from[b] < 0; i++) { const c = list[i], x = c % COLS, y = (c / COLS) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const X = x + dx, Y = y + dy, n = Y * COLS + X; if (X < 0 || Y < 0 || X >= COLS || Y >= ROWS || from[n] >= 0 || shut(n) || (dx && dy && (shut(y * COLS + X) || shut(Y * COLS + x)))) continue; from[n] = c; list.push(n); } }
    if (from[b] < 0) return [[x1, y1]]; const out = []; for (let c = b; c !== a; c = from[c]) out.push([(c % COLS) * CELL + 3, FLOOR + ((c / COLS) | 0) * CELL + 4]); out.reverse(); out[out.length - 1] = [x1, y1]; return out;
  }
  const S = {
    add(q) { if (live && bits.length < 140) bits.push(q); }, burst(x, y, n, c, v, life) { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28; S.add({ x, y, vx: Math.cos(a) * v * (0.4 + Math.random()), vy: Math.sin(a) * v * 0.7 - v * 0.5, g: 130, life, max: life, c: c[i % c.length], s: 1 }); } },
    dust(x, y, c, n) { for (let i = 0; i < n; i++) S.add({ x, y, vx: (Math.random() - 0.5) * 14, vy: -4 - Math.random() * 8, g: 12, life: 0.9, max: 0.9, c, s: 1.4, soft: 1 }); }, puff(x, y, r) { S.add({ x, y, vx: 2, vy: -14, g: 0, life: 1.6, max: 1.6, c: '#eef0ee', s: r, soft: 1, grow: 3 }); }, drop(x, y, c) { S.add({ x, y, vx: (Math.random() - 0.5) * 8, vy: 4, g: 150, life: 0.35, max: 0.35, c, s: 1 }); }, bubble(x, y, c) { S.add({ x, y, vx: (Math.random() - 0.5) * 6, vy: -12, g: 0, life: 1.3, max: 1.3, c, s: 2, ring: 1 }); },
    /** Çıkan mal tezgâhtan havalanır. */
    pop(x, y, img) { S.add({ x, y, vx: 0, vy: -16, g: 9, life: 1.7, max: 1.7, img }); S.burst(x, y, 6, ['#ffe08a', '#fff6d8'], 24, 0.6); },
    glint(x, y) { S.add({ x, y, vx: 0, vy: 0, g: 0, life: 0.4, max: 0.4, c: '#ffffff', s: 2, star: 1 }); }, note(x, y) { S.add({ x, y, vx: 6, vy: -12, g: 0, life: 1.5, max: 1.5, c: '#ffe9a3', s: 2, note: 1 }); },
  };
  /** Yatağın yanı: yatan buradan girer, kalkan buraya iner. */
  const beside = ([x, y]) => ({ x: x < 150 ? x + 51 : x - 8, y: y + 2, face: x < 150 ? -1 : 1, view: 's' });
  const claim = (a) => { const used = new Set([...actors.values()].filter((o) => o !== a && o.how === 'bed').map((o) => o.bed)); let i = 0; while (used.has(i)) i++; return i; };
  const pet = cat ? { x: 120 + dice() * 50, y: FLOOR + 18, face: 1, way: [], act: 'nap', t: 0, time: 6 + dice() * 8, age: 0, coat: [['#e08a3c', '#f6bd7c'], ['#6a6560', '#a8a29a'], ['#3a3330', '#6a5f58'], ['#e9e2d0', '#ffffff']][seed % 4] } : null;
  const taken = (s, me) => { for (const o of actors.values()) if (o !== me && o.goal && Math.hypot(o.goal.x - s.x, o.goal.y - s.y) < 11) return true; return false; };
  const free = (l, me) => l.filter((s) => !taken(s, me));
  const go = (a, s, act, time, more = {}) => { a.goal = { ...s, act: act ?? s.act, time, ...more }; a.way = route(a.x, a.y, s.x, s.y); a.t = 0; a.on = false; };
  /** Sıradaki işi: kimliğine göre çalışır, dinlenir, laflar ya da oynar. */
  function next(a) {
    a.say = null; const calmSpot = () => pick(free([...rest, ...spot], a).length ? free([...rest, ...spot], a) : [...rest, ...spot, { x: 150, y: 140, act: 'stand', face: 1, view: 's' }]);
    if (a.how === 'bed') { a.load = null; return go(a, beside(beds[a.bed]), 'stand', 0.5 + dice(), { lie: 1 }); }
    if (a.how === 'work') {
      if (a.load) { a.load = null; } const trip = fetch.length && a.did >= 1 && dice() < 0.55; if (trip) { const s = pick(free(fetch, a).length ? free(fetch, a) : fetch); a.did = 0; return go(a, s, s.act, 1.6 + dice(), { take: s.carry }); }
      const mine = free(work, a), s = mine.length ? pick(mine) : pick(free(spot, a).length ? free(spot, a) : spot.length ? spot : [{ x: 150, y: 140, face: 1, view: 's', act: 'stand' }]); a.did = (a.did ?? 0) + 1; if (s.from === 'oven' && type === 'kitchen' && dice() < 0.6) return go(a, { ...s, view: 's' }, 'stir', 6 + dice() * 5); return go(a, s, s.act === 'stand' ? 'tend' : s.act, 5 + dice() * 6);
    }
    if (a.how === 'learn') { const l = stations.filter((s) => s.from === 'desk'), s = l[a.slot % Math.max(1, l.length)] ?? calmSpot(); return go(a, { ...s, view: 'f' }, dice() < 0.5 ? 'write' : 'raise', 4 + dice() * 5); }
    if (a.how === 'nurse') { const ill = [...actors.values()].filter((o) => o.how === 'bed'), o = ill.find((i) => a.ties?.[i.id] === 'good') ?? ill[a.slot % Math.max(1, ill.length)]; return go(a, beside(beds[o?.bed ?? 0] ?? [120, 130]), dice() < 0.7 ? 'tendbed' : 'talk', 5 + dice() * 4); }
    if (type === 'bath') return go(a, { x: 118 + (a.slot % 4) * 20, y: 116 + (a.slot % 2) * 12, face: 1, view: 'f' }, 'wash', 8);
    if (a.kid) { const n = dice(); const s = { x: 60 + dice() * 180, y: 104 + dice() * 56, face: dice() < 0.5 ? -1 : 1, view: 's' }; if (block[cell(s.x, s.y)]) return go(a, calmSpot(), 'play', 3); return go(a, s, n < 0.55 ? 'play' : n < 0.8 ? 'dance' : 'stand', 2 + dice() * 3, { run: 1 }); }
    const mates = [...actors.values()].filter((o) => o !== a && !o.kid && !o.leave && o.how === 'sit' && !(o.goal?.pair)), n = dice();
    if (mates.length && n < 0.45) { const o = pick(mates), side = a.x < o.x ? -1 : 1, x = Math.max(14, Math.min(W - 16, o.x + side * 17)); if (!block[cell(x, o.y)] && !taken({ x, y: o.y }, a)) { const cross = a.ties?.[o.id] === 'bad'; go(a, { x, y: o.y, face: -side, view: 's' }, cross ? 'sulk' : a.ties?.[o.id] === 'good' && dice() < 0.25 ? 'hug' : 'talk', 6 + dice() * 5, { pair: o.id, good: a.ties?.[o.id] === 'good' }); return; } }
    if (pet && !pet.way.length && n > 0.9 && !block[cell(pet.x - 13, pet.y)]) { pet.time = pet.t + 7; return go(a, { x: pet.x - 13, y: pet.y + 1, face: 1, view: 's' }, 'pet', 5); }
    if (actors.size > 3 && n < 0.56 && a.merry) return go(a, { x: 110 + dice() * 80, y: 120 + dice() * 30, face: 1, view: 's' }, 'dance', 6);
    if (R.home && n < 0.66) { const s = { x: 70 + dice() * 150, y: 110 + dice() * 46, face: dice() < 0.5 ? -1 : 1, view: 's' }; if (!block[cell(s.x, s.y)] && !taken(s, a)) return go(a, s, dice() < 0.5 ? 'sweep' : 'read', 5 + dice() * 4); }
    const pot = R.home && stations.find((s) => s.from === 'oven'); if (pot && n < 0.78 && !taken(pot, a)) return go(a, { ...pot, view: 's' }, 'stir', 7 + dice() * 6);
    const s = calmSpot(); return go(a, s, s.act === 'stand' ? pick(['drink', 'read', 'stand']) : s.act === 'sit' ? pick(['sit', 'drink', 'read']) : s.act, 6 + dice() * 6);
  }
  /** who: [{ id, how, kid, elder, look, trade, ties, merry }]; yeni gelen kapıdan girer, giden kapıdan çıkar. */
  function sync(who, first) {
    const ids = new Set(who.map((q) => q.id)), snap = (a) => { if (first) { a.x = a.goal.x; a.y = a.goal.y; a.way = []; if (a.goal.lie) a.abed = true; } };
    who.forEach((q, slot) => {
      let a = actors.get(q.id); const was = a?.how, back = a?.leave === 2; if (!a) { a = { id: q.id, x: DOOR.x, y: DOOR.y, face: -1, t: 0, age: (q.id * 0.7) % 5, slot }; actors.set(q.id, a); }
      const how = q.how !== 'bed' ? q.how : was === 'bed' || claim(a) < beds.length ? 'bed' : 'sit'; if (how === 'bed' && was !== 'bed') a.bed = claim(a); Object.assign(a, q, { how, leave: 0 });
      if (was !== how || back) { a.abed = false; next(a); snap(a); }
    });
    for (const a of actors.values()) if (!ids.has(a.id) && !a.leave) { if (first) actors.delete(a.id); else { a.leave = 1; a.wait = t + 1.6; } }
  }
  /** Kedi: uyur, yalanır, gerinir, odada dolanır. */
  function prowl(dt) {
    pet.age += dt; if (pet.way.length) { const [x, y] = pet.way[0], dx = x - pet.x, dy = y - pet.y, d = Math.hypot(dx, dy), k = 30 * dt; if (d <= k) { pet.x = x; pet.y = y; pet.way.shift(); } else { pet.x += (dx / d) * k; pet.y += (dy / d) * k; if (Math.abs(dx) > 1) pet.face = dx < 0 ? -1 : 1; } return; }
    if ((pet.t += dt) < pet.time) return; pet.t = 0; pet.act = pick(['nap', 'nap', 'wash', 'sit', 'stretch']); pet.time = pet.act === 'nap' ? 9 + dice() * 9 : 3 + dice() * 3; if (pet.act === 'stretch') return;
    for (let i = 0; i < 8; i++) { const x = 30 + dice() * 220, y = FLOOR + 14 + dice() * 74; if (!block[cell(x, y)]) { pet.way = route(pet.x, pet.y, x, y); return; } }
  }
  function step(dt) {
    live = dt > 0; t += dt; if (pet && live) prowl(dt); for (const a of [...actors.values()]) {
      a.age += dt; a.walk = false; if (a.leave === 1) { if (t < a.wait) continue; a.leave = 2; a.load = a.say = null; a.abed = false; go(a, { x: DOOR.x, y: DOOR.y, face: 1, view: 's' }, 'stand', 0); } if (a.abed) continue; if (a.way?.length) { let left = (a.goal.run ? 84 : a.load ? 38 : a.elder ? 34 : 52) * dt; while (left > 0 && a.way.length) { const [x, y] = a.way[0], dx = x - a.x, dy = y - a.y, d = Math.hypot(dx, dy); if (d <= left) { a.x = x; a.y = y; a.way.shift(); left -= d; } else { a.x += (dx / d) * left; a.y += (dy / d) * left; left = 0; if (Math.abs(dx) > 1) a.face = dx < 0 ? -1 : 1; } a.up = Math.abs(dy) > Math.abs(dx) * 1.5 ? (dy > 0 ? 'f' : 'k') : 's'; } a.walk = a.way.length > 0; if (a.walk) continue; }
      if (a.leave) { actors.delete(a.id); continue; } if (a.goal.lie && a.on && a.t + dt >= a.goal.time) { a.abed = true; continue; } if (!a.on) { a.on = true; a.face = a.goal.face ?? 1; a.t = 0; } a.t += dt; const mate = a.goal.pair && actors.get(a.goal.pair);
      if (mate && !mate.walk && !mate.abed && !mate.goal.lie && mate.goal && !mate.goal.seat && mate.goal.act !== 'sulk') { mate.face = mate.x < a.x ? 1 : -1; if (!mate.goal.pair) mate.goal = { ...mate.goal, act: 'listen', view: 's', time: Math.max(mate.goal.time, mate.t + 2) }; }
      if (a.t >= a.goal.time) { if (a.goal.take) { const load = a.goal.take; next(a); a.load = load; if (a.goal.take) a.load = null; } else next(a); }
    }
    if (t > chatAt) { chatAt = t + 1.4; const l = [...actors.values()].filter((a) => a.on && ['talk', 'sulk', 'sell', 'teach', 'eat', 'sit'].includes(a.goal.act)); for (const a of l) a.say = null; if (l.length) { const a = l[Math.floor(t) % l.length]; a.say = a.goal.act === 'sulk' ? 'cross' : a.goal.act === 'sell' ? 'coin' : a.goal.act === 'teach' ? 'idea' : a.goal.good ? pick(['heart', 'laugh', 'note']) : pick(['dots', 'food', 'dots', 'laugh', 'sun']); } }
    for (let i = bits.length - 1; i >= 0; i--) { const q = bits[i]; q.life -= dt; if (q.life <= 0) { bits.splice(i, 1); continue; } q.vy += (q.g ?? 0) * dt; q.x += q.vx * dt; q.y += q.vy * dt; if (q.grow) q.s += q.grow * dt; }
  }
  const MARK = {
    heart: (p) => { p('#e2604f', 2, 2, 2, 2); p('#e2604f', 5, 2, 2, 2); p('#e2604f', 2, 3, 5, 2); p('#e2604f', 3, 5, 3, 1); p('#e2604f', 4, 6, 1, 1); }, laugh: (p) => { p('#3a2a1e', 2, 2, 1, 2); p('#3a2a1e', 6, 2, 1, 2); p('#b8503f', 2, 5, 5, 1); p('#b8503f', 3, 6, 3, 1); }, note: (p) => { p('#3f6d86', 5, 1, 1, 5); p('#3f6d86', 3, 5, 3, 2); p('#3f6d86', 6, 1, 1, 2); }, dots: (p) => { for (const x of [1, 4, 7]) p('#5b4a3a', x, 4, 1, 1); },
    food: (p) => { p('#c98a45', 2, 3, 5, 3); p('#f0c98a', 3, 3, 3, 1); }, sun: (p) => { p('#f0b030', 3, 2, 3, 4); p('#f0b030', 2, 3, 5, 2); }, cross: (p) => { for (let i = 0; i < 5; i++) { p('#a8302a', 2 + i, 2 + i, 1, 1); p('#a8302a', 6 - i, 2 + i, 1, 1); } }, coin: (p) => { p('#b98a24', 3, 2, 3, 5); p('#f2c658', 3, 2, 2, 4); }, idea: (p) => { p('#f0c030', 3, 1, 3, 4); p('#8a8f98', 3, 5, 3, 2); },
  };
  function load(p, c) {
    if (c === 'log') { p('#6d4726', -9, -19, 18, 4); p('#a87843', -9, -19, 18, 1); p('#e0b983', 8, -19, 2, 4); } else if (c === 'sack') { p('#8f6a3c', -9, -18, 8, 10); p('#cdb584', -9, -18, 7, 8); p('#7d5c34', -7, -19, 4, 1); } else if (c === 'crate') { p('#5b3b24', 3, -15, 10, 9); p('#a97b47', 4, -14, 8, 7); p('#c9965a', 4, -14, 8, 1); } else if (c === 'block' || c === 'rock') { p('#6f6b64', 3, -13, 9, 7); p('#c9c4b6', 3, -13, 8, 2); p('#aaa59a', 3, -11, 8, 3); }
    else { p('#3a2a1e', 4, -14, 6, 6); p(c, 5, -13, 4, 4); p(tint(c, 0.3), 5, -13, 4, 1); }
  }
  /** Uyuyan: yorgan soluk aldıkça kalkar iner, arada döner, kimi horlar, kimi düş görür. Hastanın alnında ıslak bez vardır. */
  function sleeper(g, a) {
    const [x, y, c = '#a8503a'] = beds[a.bed], p = (k, X, Y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(Math.round(x + X), Math.round(y + Y), w, h); }, T = a.age, s = a.kid ? childSprite(a.look, 0) : villagerSprite(a.look, { old: a.elder }), up = Math.sin(T * 1.5) > 0 ? 1 : 0, turn = Math.floor(T / 11 + a.id * 0.37) % 2, ache = a.sick && T % 7 < 0.5 ? Math.round(Math.sin(T * 40)) : 0;
    g.save(); g.translate(x + (a.kid ? 9 : 10) + ache, 0); if (turn) g.scale(-1, 1); if (a.kid) g.drawImage(s, 0, 0, 13, 9, -7, y - 15, 13, 9); else g.drawImage(s, 4, 1, 14, 10, -7, y - 17, 14, 10); g.restore();
    const w = a.kid ? 13 : 21; p(tint(c, -0.3), 16, -14 - up, w + 2, 3); p(c, 17, -14 - up, w, 4); p(tint(c, 0.25), 17, -14 - up, w, 1); p(tint(c, -0.2), 20 + turn * 6, -11, 7, 1);
    if (a.sick) { p(CREAM, 6 + ache, -16, 8, 2); p('#8fcaf0', 7, -15, 3, 1); if (ache) p('#ffffff', 19, -19, 2, 1); return; }
    const dream = (T + a.id * 5) % 19; if (dream < 5) { p('#fff8', 15, -19, 2, 2); p('#fffa', 18, -22, 3, 2); g.globalAlpha = Math.min(1, dream, 5 - dream); p('#eef2fb', 20, -33, 13, 9); p('#eef2fb', 22, -35, 9, 13); MARK[['food', 'heart', 'sun', 'note'][Math.floor((T + a.id * 5) / 19 + a.id) % 4]]((k, X, Y, W, H) => p(k, 22 + X, -33 + Y, W, H)); g.globalAlpha = 1; return; }
    for (const o of [0, 0.5]) { const k = (T * 0.35 + o) % 1, X = 15 + k * 7 + Math.sin(k * 6) * 2, Y = -19 - k * 11; g.globalAlpha = 1 - k; p('#ffffff', X, Y, 4, 1); p('#ffffff', X + 2, Y + 1); p('#ffffff', X + 1, Y + 2); p('#ffffff', X, Y + 3, 4, 1); } g.globalAlpha = 1;
  }
  function drawCat(g) {
    const [c, l] = pet.coat, T = pet.age, walk = pet.way.length > 0, act = walk ? 'walk' : pet.act, p = (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(Math.round(pet.x) + (pet.face < 0 ? -x - w : x), Math.round(pet.y) + y, w, h); }, dark = '#1c130d', tail = Math.round(Math.sin(T * 2.2));
    p('#0003', -6, -1, 13, 2); if (act === 'nap') { const up = Math.sin(T * 1.6) > 0 ? 1 : 0; p(dark, -6, -6 - up, 12, 7 + up); p(c, -5, -5 - up, 10, 5 + up); p(l, -3, -5 - up, 5, 1); p(c, 2, -7, 1, 2); p(c, 4, -7, 1, 2); p(tint(c, -0.3), -5, -1, 9, 1); p(dark, 2, -3, 2, 1); return; }
    const low = act === 'stretch' ? 2 : 0, sit = act === 'sit' || act === 'wash', leg = walk ? Math.floor(T * 8) % 2 : 0; p(dark, -6, -7 + (sit ? 1 : 0), 10, 6); p(c, -5, -6 + (sit ? 1 : 0), 8, 4); p(l, -4, -6 + (sit ? 1 : 0), 5, 1); for (const x of sit ? [-3, 1] : [-5 + leg, -2 - leg, 1 + leg, 3 - leg]) p(c, x, -2, 1, 2);
    p(dark, -8, -11 + tail, 3, 7); p(c, -7, -10 + tail, 1, 6); const hy = -11 + low + (act === 'wash' && Math.sin(T * 7) > 0 ? 1 : 0); p(dark, 1, hy - 1, 7, 7); p(c, 2, hy, 5, 5); p(c, 2, hy - 2, 1, 2); p(c, 6, hy - 2, 1, 2); p(l, 4, hy + 3, 3, 2); if (Math.sin(T * 0.9) < 0.95) { p('#22301c', 3, hy + 2); p('#22301c', 6, hy + 2); } if (act === 'wash') p(l, 6, hy + 4, 2, 2);
  }
  /** Oyuncular ve önlerini kapatan eşyalar: [y, çiz] listesi. */
  function layers(g, back) {
    const out = covers.filter((c) => [...actors.values()].some((a) => a.goal?.hide && a.on && Math.abs(a.y - c.y) < 9 && a.x > c.x - 4 && a.x < c.x + c.w + 4)).map((c) => [c.y, () => g.drawImage(back, c.x, c.top + 9, c.w, c.y - c.top - 8, c.x, c.top + 9, c.w, c.y - c.top - 8)]);
    if (pet) out.push([pet.y, () => drawCat(g)]);
    for (const a of actors.values()) if (a.abed) out.push([beds[a.bed][1], () => sleeper(g, a)]); else out.push([a.y - (a.on && a.goal.hide ? 1 : 0), () => {
      const act = a.on && ACTS[a.goal.act], X = Math.round(a.x), Y = Math.round(a.y); let q = null; const draw = []; if (act) q = act(a, (c, x, y, w = 1, h = 1) => draw.push([c, x, y, w, h]), a.age, S); const face = q?.face ?? a.face, seat = a.on && a.goal.seat, lean = (q?.lean ?? 0) * face, hop = Math.max(0, q?.hop ?? 0), low = (q?.low ?? 0) + (seat ? 5 : 0), view = a.walk ? a.up : q?.view ?? a.goal?.view ?? 's', pose = a.walk ? Math.floor(a.age * (a.goal.run ? 13 : 9)) % 4 : q?.pose ?? 0;
      const s = a.kid ? childSprite(a.look, typeof pose === 'number' ? pose : 0) : villagerSprite(a.look, { pose, trade: a.how === 'work' ? a.trade : null, old: a.elder && !a.load, view: typeof pose === 'string' ? 's' : view }), h = s.height - low, flip = view === 's' || typeof pose === 'string' ? face : 1;
      g.fillStyle = '#0004'; g.beginPath(); g.ellipse(X, Y, 8, 2.5, 0, 0, 7); g.fill(); g.save(); g.translate(X + lean, Y - hop + (a.walk && pose % 2 ? -1 : 0)); g.scale(flip, 1); g.drawImage(s, 0, 0, s.width, h, -(s.width >> 1), -h, s.width, h); g.restore();
      const p = (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(X + (face < 0 ? -x - w : x), Y + y - hop, w, h); }; if (a.kid) { g.save(); g.translate(0, 3); } if (a.load && a.walk) load(p, a.load); for (const d of draw) p(...d); if (a.kid) g.restore();
      if (a.say) { const bx = X + (X > W - 30 ? -16 : 6), by = Y - s.height - 9 + (seat ? 5 : 0); g.fillStyle = '#1c130d'; g.fillRect(bx - 1, by, 11, 9); g.fillRect(bx, by - 1, 9, 11); g.fillStyle = '#fbf3e0'; g.fillRect(bx, by, 9, 9); g.fillRect(bx + 1, by + 9, 2, 2); MARK[a.say]?.((c, x, y, w, h) => { g.fillStyle = c; g.fillRect(bx + x, by + y, w, h); }); }
    }]); return out;
  }
  function particles(g) {
    for (const q of bits) { g.globalAlpha = Math.max(0, Math.min(1, (q.life / q.max) * (q.soft ? 0.45 : 1.3))); g.fillStyle = q.c; if (q.img) g.drawImage(q.img, Math.round(q.x - 7), Math.round(q.y - 14), 14, 14); else if (q.ring) { g.strokeStyle = q.c; g.lineWidth = 0.8; g.beginPath(); g.arc(q.x, q.y, q.s, 0, 7); g.stroke(); } else if (q.star) { g.fillRect(q.x - 3, q.y, 7, 1); g.fillRect(q.x, q.y - 3, 1, 7); } else if (q.note) { g.fillRect(q.x + 2, q.y - 5, 1, 6); g.fillRect(q.x, q.y, 3, 2); g.fillRect(q.x + 3, q.y - 5, 2, 1); } else if (q.soft) { g.beginPath(); g.arc(q.x, q.y, q.s, 0, 7); g.fill(); } else g.fillRect(Math.round(q.x), Math.round(q.y), q.s, q.s); } g.globalAlpha = 1;
  }
  return { sync, step, layers, particles, S, actors, pet, stations, route, blocked: (x, y) => !!block[cell(x, y)], get t() { return t; } };
}
