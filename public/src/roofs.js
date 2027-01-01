// Çatısız görünüş: çatılar kalkınca her bina kendi zemini, duvarı ve ufak eşyasıyla haritada görünür, içindekiler de yerlerinde.
import { roomOf } from './inside.js';
import { tint } from './art.js';

const T = 16, WALL = 11, cache = new Map(), COL = ['#a8503a', '#3f6d86', '#7a8a3c', '#b0823a', '#79507f', '#4d7a63'];
const box = (p, x, y, w, h, c) => { p('#0003', x, y, w, 1); p(c, x, y - h, w, h); p(tint(c, 0.25), x, y - h, w, 1); p(tint(c, -0.35), x, y - 1, w, 1); };
/** Ufak eşyalar: [genişlik, çizim(p, x, y)]. y eşyanın tabanıdır. */
const S = {
  oven: [11, (p, x, y) => { box(p, x, y, 11, 10, '#8d877c'); p('#241812', x + 3, y - 6, 5, 5); p('#e2571f', x + 4, y - 4, 3, 3); p('#ffd76a', x + 5, y - 3, 1, 2); }],
  shelf: [11, (p, x, y) => { box(p, x, y, 11, 11, '#5b3b24'); for (let i = 0; i < 6; i++) p(COL[(i + x) % 6], x + 1 + (i % 3) * 3, y - 9 + (i > 2 ? 5 : 0), 2, 3); }],
  table: [12, (p, x, y) => { box(p, x, y - 2, 12, 5, '#a67a4c'); p('#5b3b24', x + 1, y - 2, 1, 2); p('#5b3b24', x + 10, y - 2, 1, 2); }], desk: [9, (p, x, y) => { box(p, x, y - 2, 9, 4, '#96703f'); p('#e9e2d0', x + 2, y - 6, 4, 2); p('#5b3b24', x + 1, y - 2, 1, 2); p('#5b3b24', x + 7, y - 2, 1, 2); }],
  counter: [14, (p, x, y) => { box(p, x, y, 14, 6, '#7c5434'); p('#c9965a', x, y - 6, 14, 2); p('#e2c05a', x + 3, y - 8, 2, 2); }], bench: [9, (p, x, y) => { p('#96703f', x, y - 3, 9, 2); p('#5b3b24', x + 1, y - 1, 1, 1); p('#5b3b24', x + 7, y - 1, 1, 1); }],
  sacks: [9, (p, x, y) => { box(p, x, y, 5, 5, '#b8a27a'); box(p, x + 4, y, 5, 6, '#c9b48a'); }], barrels: [6, (p, x, y) => { box(p, x, y, 6, 7, '#8a5f3a'); p('#4a4540', x, y - 5, 6, 1); p('#4a4540', x, y - 2, 6, 1); }], crates: [7, (p, x, y) => { box(p, x, y, 7, 7, '#a67a4c'); p('#6d4b2e', x + 3, y - 6, 1, 5); }],
  anvil: [7, (p, x, y) => { p('#5b3b24', x + 1, y - 3, 5, 3); p('#4a4540', x, y - 6, 7, 3); p('#9da2aa', x, y - 6, 7, 1); }], rack: [10, (p, x, y) => { box(p, x, y, 10, 9, '#5b3b24'); for (const a of [2, 4, 6]) p('#9da2aa', x + a, y - 8, 1, 6); }], logs: [10, (p, x, y) => { for (const a of [0, 3, 6]) { p('#7c5434', x + a, y - 4, 4, 4); p('#c9965a', x + a + 1, y - 3, 2, 2); } }],
  blocks: [9, (p, x, y) => { box(p, x, y, 4, 4, '#8d877c'); box(p, x + 5, y, 4, 4, '#9b958a'); box(p, x + 2, y - 4, 4, 4, '#a39d92'); }], loom: [12, (p, x, y) => { box(p, x, y, 12, 11, '#6d4b2e'); p('#e9e2d0', x + 2, y - 9, 8, 6); p('#a8503a', x + 2, y - 6, 8, 1); p('#3f6d86', x + 2, y - 4, 8, 1); }],
  tank: [9, (p, x, y) => { box(p, x, y, 9, 12, '#8a949c'); p('#5f97a0', x + 2, y - 9, 5, 5); }], sawbench: [13, (p, x, y) => { box(p, x, y, 13, 5, '#96703f'); p('#c8ccd2', x + 5, y - 9, 4, 4); }], herbs: [10, (p, x, y) => { for (const a of [0, 3, 6]) p('#6a8f45', x + a, y - 9, 2, 4); p('#5b3b24', x, y - 10, 10, 1); }], hang: [12, (p, x, y) => { p('#5b3b24', x, y - 10, 12, 1); for (const a of [1, 4, 7, 10]) p('#c9804a', x + a, y - 9, 1, 4); }],
  flasks: [6, (p, x, y) => { p('#7fe0d6', x, y - 4, 2, 4); p('#c9528f', x + 3, y - 5, 2, 5); }], altar: [11, (p, x, y) => { box(p, x, y, 11, 7, '#b3ada0'); p('#a9f0ea', x + 4, y - 11, 3, 4); p('#ffffff', x + 5, y - 10, 1, 2); }], rug: [22, (p, x, y) => { p('#7a3f4a', x, y - 9, 22, 9); p('#c98a45', x + 1, y - 8, 20, 7); p('#7a3f4a', x + 3, y - 7, 16, 5); }],
  board: [14, (p, x, y) => { box(p, x, y - 1, 14, 9, '#2f4a3c'); p('#e9e2d0', x + 2, y - 8, 6, 1); p('#e9e2d0', x + 2, y - 5, 9, 1); }], stall: [11, (p, x, y) => { p('#7c5434', x, y - 9, 1, 9); p('#7c5434', x + 10, y - 9, 1, 9); p('#c9a24a', x + 1, y - 2, 9, 2); }], shield: [5, (p, x, y) => { p('#a8503a', x, y - 9, 5, 5); p('#e2c05a', x + 2, y - 8, 1, 3); }], map: [11, (p, x, y) => { p('#5b3b24', x, y - 10, 11, 8); p('#e2d2a4', x + 1, y - 9, 9, 6); p('#7a8a3c', x + 2, y - 8, 3, 2); }],
  plants: [13, (p, x, y) => { p('#5b3b24', x, y - 3, 13, 3); for (const a of [1, 4, 7, 10]) { p('#6f9a3c', x + a, y - 7, 2, 4); p('#c9528f', x + a, y - 8, 1, 1); } }], ore: [8, (p, x, y) => { p('#6a6560', x, y - 4, 8, 4); p('#c98a45', x + 2, y - 5, 2, 2); p('#c98a45', x + 5, y - 3, 2, 1); }], ladder: [5, (p, x, y) => { p('#7c5434', x, y - 11, 1, 11); p('#7c5434', x + 4, y - 11, 1, 11); for (const a of [2, 5, 8]) p('#a67a4c', x, y - a, 5, 1); }], scope: [9, (p, x, y) => { p('#5b3b24', x + 3, y - 5, 2, 5); p('#b8863f', x, y - 9, 9, 3); }], cartrail: [14, (p, x, y) => { p('#4a4540', x, y - 1, 14, 1); p('#6a6560', x + 3, y - 6, 8, 5); }],
  bed: [9, (p, x, y, i) => { p('#5b3b24', x, y - 7, 9, 7); p('#e9e2d0', x + 1, y - 6, 7, 2); p(COL[i % 6], x + 1, y - 4, 7, 3); }],
  stove: [7, (p, x, y) => { box(p, x, y, 7, 10, '#4a93ad'); p('#e9e2d0', x + 1, y - 9, 2, 2); p('#e9e2d0', x + 4, y - 9, 2, 2); p('#e2571f', x + 2, y - 4, 3, 2); }], lamps: [9, (p, x, y) => { for (const a of [0, 7]) { p('#e2c05a', x + a, y - 10, 2, 1); p('#ffd76a', x + a, y - 9, 2, 3); } }], corner: [8, (p, x, y) => { box(p, x, y - 1, 8, 4, '#a67a4c'); p('#b8863f', x + 3, y - 8, 3, 3); }],
};
const FURNS = { table: 'table', rug: 'rug', books: 'shelf', stove: 'stove', bench: 'table', lamps: 'lamps', corner: 'corner' };
const SKIN = { wood: ['#926a43', '#8a623d', '#caa777', '#7c5434'], stone: ['#878176', '#7d776c', '#9b958a', '#5a564f'], earth: ['#7a5f42', '#6b5238', '#9a7048', '#5b3b24'], glass: ['#7a5f42', '#6b5238', '#bfe0e0', '#cfd8d2'] };

/** Çatısı kaldırılabilir mi? Kuleler, ocaklar ve tek karelik yapılar olduğu gibi kalır. */
export const opens = (b) => { const R = b.built && b.up === undefined && b.w * b.h >= 4 && !(b.fire > 0) && roomOf(b.type); return !!R && R.skin !== 'cave' && !R.tower; };
const place = (b, x, y) => [Math.round(3 + (x / 300) * (b.w * T - 8)), Math.round(WALL + 3 + clampY((y - 74) / 92) * (b.h * T - 6))], clampY = (k) => Math.max(0, Math.min(1, k));
/** i. kişinin duracağı yer, haritadaki noktasıyla. */
export function seat(b, i) { const R = roomOf(b.type), q = R.work[i % R.work.length], [x, y] = place(b, q[0], q[1]); return [b.x * T + Math.min(b.w * T - 6, x + ((i / R.work.length) | 0) * 5), b.y * T - WALL + y + 3]; }
/** Odada gezinme: birkaç saniyede bir başka yere yürür, arada durur. */
export function pace(b, v, i, time) {
  const n = roomOf(b.type).work.length, t = time / 7 + (b.id * 0.37) % 1, k = Math.floor(t), f = Math.max(0, Math.min(1, (t - k - i * 0.05) * 4)), [ax, ay] = seat(b, (i + k) % Math.max(n, i + 1)), [bx, by] = seat(b, (i + k + 1) % Math.max(n, i + 1)), walk = f < 1 && (ax !== bx || ay !== by);
  return { x: ax + (bx - ax) * f, y: ay + (by - ay) * f, walk, face: walk ? (bx < ax ? -1 : 1) : v.id % 2 ? 1 : -1 };
}
/** Duvar dibindeki ocakların yeri: ateşi üstlerinde oynar. */
export const ovens = (b) => roomOf(b.type).put.filter(([k]) => k === 'oven').map(([, x]) => [Math.max(2, Math.min(b.w * T - 13, place(b, x, 74)[0])), WALL + 2]);
export const bedSeat = (b, i) => { const [x, y] = bedAt(b, i); return [b.x * T + x + 5, b.y * T - WALL + y]; };
const bedAt = (b, i) => { const per = Math.max(1, Math.floor((b.h * T - 2) / 10)), col = (i / per) | 0, W = b.w * T; return [col % 2 ? W - 11 - ((col / 2) | 0) * 10 : 2 + ((col / 2) | 0) * 10, WALL + 10 + (i % per) * 10]; };

const PILE = { wood: 'w', plank: 'w', stone: 's', block: 's', clay: 's', food: 'f', veg: 'f', fruit: 'f', ore: 'o', coal: 'o', iron: 'o', mana: 'b', milk: 'b', fish: 'b' };
/** Deponun yığınları: en dolu mallar önce, her harf bir yığın. */
export const stockOf = (w, b) => { const hold = roomOf(b.type).stock; if (!hold) return ''; return Object.entries(hold === 'hold' ? { ...b.shelf, ...b.hold } : b.shelf ?? w.res).filter(([k, n]) => k !== 'gold' && n > (hold === 'hold' ? 1 : b.shelf ? 5 : w.cap * 0.1)).sort((m, n) => n[1] - m[1]).slice(0, b.w > 2 ? 12 : 6).map(([k]) => PILE[k] ?? 'c').join(''); };
export function roomArt(b, beds, night, stock = '') {
  const key = `${stock}|${b.type}|${b.w}|${b.h}|${b.furn ?? ''}|${beds}|${night ? 1 : 0}`; let c = cache.get(key); if (c) return c; if (cache.size > 160) cache.clear();
  const R = roomOf(b.type), W = b.w * T, H = b.h * T + WALL, k = SKIN[R.skin ?? 'wood'], g = (c = Object.assign(document.createElement('canvas'), { width: W, height: H })).getContext('2d'), p = (f, x, y, w = 1, h = 1) => { g.fillStyle = f; g.fillRect(x, y, w, h); };
  p(k[0], 0, WALL, W, H - WALL); for (let y = WALL, r = 0; y < H; y += 4, r++) { p(k[1], 0, y + 3, W, 1); for (let x = (r * 7) % 11; x < W; x += 11) p(k[1], x, y, 1, 3); }
  p(k[2], 0, 0, W, WALL); p(tint(k[2], -0.15), 0, WALL - 4, W, 3); p('#241812', 0, WALL - 1, W, 1); p(k[3], 0, 0, W, 2); p(tint(k[3], 0.2), 0, 0, W, 1); p(k[3], 0, 0, 2, H); p(k[3], W - 2, 0, 2, H); const door = (W >> 1) - 4; p(k[3], 0, H - 2, W, 2); p(k[1], door, H - 2, 8, 2); p(tint(k[3], 0.2), 0, 0, 1, H);
  if (R.skin !== 'glass') { p('#4b2f1c', 4, 3, 6, 5); p(night ? '#26345c' : '#cfe6ea', 5, 4, 4, 3); }
  const used = [], put = (kind, x, y, i) => { const q = S[kind]; if (!q) return; x = Math.max(2, Math.min(W - 2 - q[0], x)); y = Math.min(H - 3, y); if (used.some((o) => Math.abs(o[1] - y) < 5 && Math.min(o[0] + o[2], x + q[0]) - Math.max(o[0], x) > 3)) return; if (kind !== 'rug') used.push([x, y, q[0]]); q[1](p, x, y, i); };
  if (b.furn === 'rug') S.rug[1](p, (W >> 1) - 11, WALL + 15); for (let i = 0; i < beds; i++) put('bed', ...bedAt(b, i), i);
  if (b.furn && b.furn !== 'rug') put(FURNS[b.furn], b.furn === 'table' || b.furn === 'bench' ? (W >> 1) - 6 : W - 14, b.furn === 'table' || b.furn === 'bench' ? WALL + 14 : WALL + 2);
  for (const [kind, x, y] of [...R.put].sort((m, n) => m[2] - n[2])) { const [X, Y] = place(b, x, Math.max(74, y)); put(kind, X, y <= 84 ? WALL + 2 : Y); }
  [...stock].forEach((s, i) => { const kind = { w: 'logs', s: 'blocks', f: 'sacks', o: 'ore', b: 'barrels', c: 'crates' }[s]; put(kind, 4 + (i % (b.w > 2 ? 4 : 2)) * 12, WALL + 14 + ((i / (b.w > 2 ? 4 : 2)) | 0) * 10); });
  if (night) { p('#ffb45a2a', 2, WALL, W - 4, H - WALL - 2); } cache.set(key, c); return c;
}
