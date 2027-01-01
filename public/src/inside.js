// Binaların içi: eşyalar binanın türüne göre dizilir, içeride gerçekten yaşayan ve çalışanlar görünür. Pencere açıkken oyun sürer.
// Köy Odası'nın kendi ekranı room.js içindedir.
import { BUILDINGS, CRAFT, SOURCE, MACHINE, LEVELS, TIME } from './sim/data.js';
import { parts, tint } from './art.js';
import { FURN, VISITS } from './sim/rooms.js';
import { beastSprite, lookOf } from './people.js';
import { ROOM, makeScene } from './scene.js';
import { outside, sunbeam, hearth, kettle, darken, mice } from './ambient.js';
import { symbol } from './sprites.js';

const { W, H, FLOOR } = ROOM, { rnd, stones, planks, barrel, crate, sack } = parts;
const SKY = { day: ['#8fc4dc', '#cfe6ea'], dusk: ['#a85a4a', '#e8a860'], night: ['#141c38', '#26345c'] }, WOOD = '#8a5f3a', IRON = '#4a4540', STEEL = '#9da2aa', GOLD = '#e2c05a', COLORS = ['#a8503a', '#3f6d86', '#7a8a3c', '#b0823a', '#79507f', '#4d7a63'];

// ---------- eşyalar ---------- (x, y) sol alt köşe
const F = {
  table(p, x, y, w = 44) { p('#0003', x, y, w, 2); p('#5b3b24', x + 2, y - 9, 3, 10); p('#5b3b24', x + w - 5, y - 9, 3, 10); p('#a67a4c', x, y - 14, w, 5); p('#c9965a', x, y - 14, w, 1); p('#6d4b2e', x, y - 9, w, 2); },
  bench(p, x, y, w = 30) { p('#5b3b24', x + 2, y - 4, 2, 5); p('#5b3b24', x + w - 4, y - 4, 2, 5); p('#96703f', x, y - 6, w, 3); },
  shelf(p, x, y, w = 44, h = 50, kind = 'jar') {
    p('#4b2f1c', x, y - h, w, h); p('#2f1d11', x + 2, y - h + 2, w - 4, h - 4);
    for (let r = 0; r * 12 + 12 < h; r++) { const b = y - h + 13 + r * 12; for (let a = x + 3, i = 0; a < x + w - 4; i++) { const k = rnd(i + x, r, 5), c = COLORS[(k * 6) | 0], n = kind === 'book' ? 2 + ((k * 3) | 0) : 4 + ((k * 3) | 0), t = kind === 'book' ? 7 + ((k * 9) % 3 | 0) : 5; if (a + n > x + w - 3) break;
      if (kind === 'book') { p(c, a, b - t, n, t); p(tint(c, 0.3), a, b - t, 1, t); } else if (kind === 'bread') { p('#c98a45', a, b - 4, 6, 4); p('#e8b46c', a + 1, b - 4, 4, 1); } else if (kind === 'cloth') { p(c, a, b - 5, 6, 5); p(tint(c, 0.25), a, b - 5, 6, 1); p(tint(c, -0.3), a, b - 3, 6, 1); } else if (kind === 'tool') { p('#8f6236', a + 1, b - 8, 1, 8); p(STEEL, a, b - 9, 4, 3); } else { p(tint(c, 0.15), a, b - 5, 4, 5); p('#e8dcc0', a, b - 6, 4, 1); p('#fff5', a, b - 4, 1, 3); }
      a += (kind === 'book' ? n : Math.max(n, 6)) + 1; } p('#7c5434', x + 1, b, w - 2, 2); }
  },
  oven(p, x, y) { stones(p, x, y - 52, 50, 52, '#9a9184', 6); p('#6f675e', x + 14, 9, 22, y - 60); p('#6d4b2e', x - 2, y - 40, 54, 4); p('#1c110b', x + 11, y - 27, 28, 26); p('#3a2013', x + 13, y - 24, 24, 22); stones(p, x + 4, y - 4, 42, 5, '#7d756a', 2); },
  bed(p, x, y, c = '#a8503a') { p('#0003', x, y, 44, 3); p('#5b3b24', x, y - 17, 3, 19); p('#5b3b24', x + 41, y - 11, 3, 13); p('#efe6d2', x + 3, y - 12, 38, 11); p('#ffffff', x + 4, y - 12, 10, 8); p(c, x + 16, y - 12, 25, 12); p(tint(c, 0.25), x + 16, y - 12, 25, 2); p(tint(c, -0.25), x + 16, y - 1, 25, 2); },
  crates(p, x, y, n = 6) { for (let i = 0; i < n; i++) { const r = i < 5 ? 0 : i < 9 ? 1 : 2, k = r ? (r > 1 ? i - 9 : i - 5) : i; box(p, x + k * 13 + r * 6, y - r * 12, ['#a97b47', '#96703f', '#b98850'][i % 3]); } },
  barrels(p, x, y, n = 3) { for (let i = 0; i < n; i++) { p('#80582f', x + i * 12, y - 14, 10, 14); p('#a87843', x + i * 12 + 2, y - 14, 2, 14); p(IRON, x + i * 12, y - 11, 10, 1); p(IRON, x + i * 12, y - 4, 10, 1); p('#5a3b1e', x + i * 12 + 1, y - 15, 8, 1); } },
  sacks(p, x, y, n = 4) { for (let i = 0; i < n; i++) { const a = x + (i % 3) * 11 + (i > 2 ? 5 : 0), b = y - (i > 2 ? 8 : 0); p('#cdb584', a, b - 10, 10, 10); p('#e0cb9c', a + 1, b - 10, 2, 9); p('#a58f62', a + 8, b - 8, 2, 8); p('#7d5c34', a + 2, b - 11, 6, 2); } },
  logs(p, x, y, n = 6) { for (let i = 0; i < n; i++) { const r = i < 3 ? 0 : i < 5 ? 1 : 2, k = r ? (r > 1 ? 0 : i - 3) : i, a = x + k * 11 + r * 5, b = y - r * 9; p('#6d4726', a, b - 9, 10, 9); p('#e0b983', a + 1, b - 8, 8, 7); p('#a87843', a + 3, b - 6, 4, 3); } },
  desk(p, x, y) { F.table(p, x, y, 32); p('#f4ecd6', x + 6, y - 16, 9, 2); p('#d9cdae', x + 18, y - 16, 7, 2); p('#26262b', x + 27, y - 18, 3, 4); },
  board(p, x, y) { p('#5b3b24', x, y - 40, 70, 34); p('#2f4a3c', x + 3, y - 37, 64, 28); for (const [a, b, w] of [[8, 6, 20], [8, 12, 34], [8, 18, 26], [46, 8, 12]]) p('#dfe8dc', x + a, y - 37 + b, w, 1); p('#dfe8dc', x + 50, y - 22, 8, 8); p('#2f4a3c', x + 52, y - 20, 4, 4); },
  anvil(p, x, y) { p('#5b3b24', x + 4, y - 9, 14, 9); p(IRON, x + 6, y - 13, 10, 4); p('#6a6560', x, y - 18, 24, 5); p(STEEL, x, y - 18, 24, 1); },
  rack(p, x, y) { p('#4b2f1c', x, y - 40, 52, 3); p('#4b2f1c', x, y - 8, 52, 3); for (let i = 0; i < 6; i++) { p('#8f6236', x + 4 + i * 8, y - 46, 2, 44); p(STEEL, x + 3 + i * 8, y - 52, 4, 7); p('#ffffff', x + 4 + i * 8, y - 52, 1, 5); } },
  shield(p, x, y, c = '#a8412f') { p(IRON, x, y - 20, 16, 14); p(c, x + 1, y - 19, 14, 12); p(c, x + 3, y - 7, 10, 3); p(GOLD, x + 6, y - 17, 4, 9); },
  altar(p, x, y) { stones(p, x, y - 20, 60, 20, '#b5afa3', 4); p('#e8e2d2', x - 3, y - 23, 66, 4); p('#4b4590', x + 18, y - 23, 24, 14); p(GOLD, x + 28, y - 20, 4, 8); p(GOLD, x + 26, y - 17, 8, 2); },
  loom(p, x, y) { p('#5b3b24', x, y - 42, 4, 42); p('#5b3b24', x + 42, y - 42, 4, 42); p('#7c5434', x, y - 42, 46, 4); p('#7c5434', x, y - 12, 46, 4); for (let i = 5; i < 42; i += 2) p('#efe6d2', x + i, y - 38, 1, 26); p('#a8503a', x + 4, y - 22, 38, 4); p('#3f6d86', x + 4, y - 18, 38, 3); p('#e2c05a', x + 4, y - 15, 38, 3); },
  sawbench(p, x, y) { F.table(p, x, y, 74); p('#8f6236', x + 4, y - 22, 52, 8); p('#b98350', x + 4, y - 22, 52, 2); p('#e0b983', x + 54, y - 22, 4, 8); p('#d8b27c', x + 10, y + 1, 30, 2); },
  blocks(p, x, y, n = 5) { for (let i = 0; i < n; i++) { const r = i < 3 ? 0 : 1, k = r ? i - 3 : i, a = x + k * 17 + r * 8, b = y - r * 11; p('#6f6b64', a, b - 11, 16, 11); p('#aaa59a', a, b - 11, 15, 9); p('#c9c4b6', a, b - 11, 15, 2); } },
  stall(p, x, y) { p('#5b3b24', x, y - 34, 3, 36); p('#7c5434', x, y - 26, 58, 3); p('#7c5434', x, y - 14, 58, 3); p('#c9a94e', x + 6, y - 5, 30, 6); p('#e6cb74', x + 9, y - 7, 20, 3); },
  counter(p, x, y, w = 80) { p('#5b3b24', x, y - 18, w, 18); planks(p, x + 1, y - 16, w - 2, 15, '#8a5f3a'); p('#c9965a', x - 2, y - 20, w + 4, 4); },
  plants(p, x, y, w = 80) { p('#5b3b24', x, y - 8, w, 8); p('#4a3320', x + 2, y - 8, w - 4, 3); for (let i = 4; i < w - 6; i += 9) { p('#4f8a3c', x + i, y - 18, 5, 10); p('#7fb552', x + i + 1, y - 19, 3, 5); p(['#d9503a', '#e8a03f', '#a84f9a'][(i / 9 | 0) % 3], x + i + 1, y - 13, 3, 3); } },
  tank(p, x, y, c = '#5b5d68') { p('#0004', x, y, 44, 3); p(c, x, y - 48, 44, 48); p(tint(c, 0.25), x + 4, y - 48, 6, 48); p(tint(c, -0.3), x + 38, y - 48, 6, 48); for (const b of [40, 22, 6]) p(GOLD, x, y - b, 44, 2); p('#e8ecf0', x + 17, y - 36, 10, 10); p('#c8382b', x + 21, y - 34, 2, 5); },
  scope(p, x, y) { for (let i = 0; i < 26; i++) p(i > 21 ? GOLD : '#8a5a2c', x + i, y - 22 - i, 8, 7); p('#5b3b24', x + 8, y - 22, 3, 22); p('#5b3b24', x, y - 4, 20, 3); },
  flasks(p, x, y) { F.table(p, x, y, 50); for (const [a, c] of [[4, '#7fe0d6'], [14, '#d25a9c'], [24, '#e8c040'], [36, '#7fb552']]) { p('#cfe0e4', x + a + 2, y - 25, 3, 5); p(c, x + a, y - 20, 7, 6); p('#fff8', x + a + 1, y - 19, 1, 3); } },
  hang(p, x, y, w = 80, c = '#b8653f') { p('#5b3b24', x, y, w, 2); for (let i = 5; i < w - 5; i += 11) { p('#d9cfae', x + i + 2, y + 2, 1, 4); p(c, x + i, y + 6, 6, 11); p(tint(c, 0.25), x + i, y + 6, 2, 10); } },
  herbs(p, x, y, w = 80) { p('#5b3b24', x, y, w, 2); for (let i = 5; i < w - 5; i += 11) { p('#5d8f45', x + i, y + 2, 7, 9); p('#86b75d', x + i + 1, y + 3, 2, 8); p(['#d9b0e8', '#f0d060', '#e88a7a'][(i / 11 | 0) % 3], x + i + 2, y + 10, 3, 3); } },
  ladder(p, x, y, h = 72) { p('#7c5434', x, y - h, 3, h); p('#7c5434', x + 14, y - h, 3, h); for (let i = 5; i < h; i += 9) p('#a67a4c', x, y - i, 17, 2); },
  rug(p, x, y, w = 90, c = '#8f3527') { p(tint(c, -0.25), x, y, w, 36); p(c, x + 3, y + 3, w - 6, 30); for (let i = 8; i < w - 8; i += 12) p(GOLD, x + i, y + 17, 4, 2); },
  ore(p, x, y) { for (const [a, b, c] of [[0, 0, '#a8552f'], [14, 4, '#26262b'], [7, -8, '#d9dde0'], [24, -2, '#b0407c']]) { p('#6f6b64', x + a, y - 12 + b, 14, 10); p('#8f8a80', x + a + 1, y - 12 + b, 10, 5); p(c, x + a + 4, y - 10 + b, 5, 5); } },
  cartrail(p, x, y) { for (let i = 0; i < 90; i += 10) p('#5b3b24', x + i, y, 4, 9); p(STEEL, x, y + 1, 92, 2); p(STEEL, x, y + 6, 92, 2); p(IRON, x + 24, y - 16, 34, 14); p('#6a6560', x + 24, y - 16, 34, 3); p('#8f8a80', x + 28, y - 21, 26, 5); p(IRON, x + 28, y - 3, 7, 7); p(IRON, x + 47, y - 3, 7, 7); },
  furn(p, id) {
    if (id === 'table') { F.table(p, 96, 122, 108); F.bench(p, 100, 130, 46); F.bench(p, 154, 130, 46); for (const x of [104, 126, 148, 170, 190]) { p('#e9e2d0', x, 106, 7, 2); p('#a8503a', x + 2, 104, 3, 2); } }
    if (id === 'rug') { p('#7a2f38', 98, 96, 104, 40); p('#c98a45', 101, 99, 98, 34); p('#7a2f38', 104, 102, 92, 28); for (let x = 110; x < 190; x += 16) { p('#e2c05a', x, 112, 8, 8); p('#3f6d86', x + 2, 114, 4, 4); } for (let y = 96; y < 136; y += 4) { p('#e9e2d0', 95, y, 3, 2); p('#e9e2d0', 202, y, 3, 2); } }
    if (id === 'books') F.shelf(p, 206, 74, 46, 58, 'book');
    if (id === 'stove') { p('#0004', 206, 96, 34, 3); p('#3f6d86', 208, 52, 30, 44); p('#6fa3ba', 208, 52, 30, 3); for (let y = 58; y < 92; y += 9) for (let x = 210; x < 236; x += 9) { p('#e9e2d0', x, y, 7, 7); p('#4a93ad', x + 2, y + 2, 3, 3); } p('#241812', 216, 78, 14, 11); p('#e2571f', 218, 83, 10, 6); p('#ffd76a', 221, 85, 4, 4); p(IRON, 219, 0, 8, 52); }
    if (id === 'bench') { F.table(p, 92, 122, 116); p(STEEL, 100, 104, 12, 3); p('#5b3b24', 112, 104, 8, 3); p(IRON, 180, 100, 12, 7); p(STEEL, 150, 104, 3, 4); }
    if (id === 'lamps') for (const x of [92, 146, 200]) { p('#5b3b24', x + 3, 8, 1, 16); p(GOLD, x, 24, 8, 2); p('#ffd76a', x + 1, 26, 6, 7); p('#fff4c8', x + 3, 28, 2, 4); p(GOLD, x, 33, 8, 1); }
    if (id === 'corner') { F.table(p, 216, 140, 34); p('#b8863f', 226, 118, 10, 8); p('#e2c05a', 228, 116, 6, 2); p('#e9e2d0', 219, 122, 4, 4); p('#e9e2d0', 241, 122, 4, 4); p('#a8503a', 206, 142, 9, 5); p('#3f6d86', 251, 142, 9, 5); }
  },
  map(p, x, y) { p('#5b3b24', x, y, 60, 34); p('#e2d2a4', x + 2, y + 2, 56, 30); p('#7a8a3c', x + 8, y + 8, 16, 10); p('#5f8fa8', x + 28, y + 5, 6, 24); p('#a8412f', x + 12, y + 12, 40, 1); p('#a8412f', x + 50, y + 10, 4, 4); p('#a8412f', x + 10, y + 10, 4, 4); },
};
const box = (p, x, y, c) => { p(c, x, y - 12, 12, 12); p(tint(c, 0.25), x, y - 12, 12, 2); p(tint(c, -0.35), x, y - 2, 12, 2); p(tint(c, -0.3), x, y - 12, 2, 12); p(tint(c, -0.3), x + 10, y - 12, 2, 12); p(tint(c, -0.2), x + 4, y - 8, 4, 4); };

// ---------- odalar ---------- put: duran eşyalar, work: çalışanların yeri, live: iş sürerken kıpırdayan şeyler (ateş, çark, ışık, buhar)
const shop = (put, live = {}, more = {}) => ({ put, live, work: [[118, 128], [180, 134], [90, 146], [214, 148], [150, 156]], ...more });
const machine = (put, live, more = {}) => shop(put, live, { skin: 'stone', auto: true, ...more });
const tower = { tower: true, skin: 'stone', put: [['ladder', 34, 80], ['crates', 66, 96, 6], ['rack', 170, 74], ['barrels', 236, 92, 2], ['shield', 130, 62]], work: [[140, 124], [180, 140]], live: {} };
const ROOMS = {
  house: { put: [['oven', 126, 74], ['shelf', 66, 74, 40, 44, 'jar'], ['table', 118, 150, 56], ['bench', 124, 162, 44], ['barrels', 232, 90, 2]], beds: 6, live: { fire: [[151, 72, 7]] }, home: true, work: [[104, 146], [186, 146], [146, 134], [200, 120], [90, 124]] },
  storage: { stock: true, put: [['ladder', 14, 76]], live: {}, work: [[150, 150]] },
  shrine: { skin: 'stone', put: [['altar', 120, 84], ['rug', 105, 100, 90, '#4b4590'], ['bench', 44, 150, 50], ['bench', 206, 150, 50]], live: { glow: [[150, 46, 13, '#a9f0ea']], fire: [[112, 74, 4], [188, 74, 4]] }, work: [[132, 118], [168, 118], [70, 144], [230, 144]] },
  library: { put: [['shelf', 20, 74, 60, 56, 'book'], ['shelf', 90, 74, 60, 56, 'book'], ['shelf', 186, 74, 60, 56, 'book'], ['desk', 74, 130], ['desk', 170, 130], ['rug', 105, 132, 90, '#3f6d86']], live: { fire: [[100, 114, 2], [196, 114, 2]] }, work: [[90, 142], [186, 142], [136, 120], [150, 156]] },
  market: shop([['counter', 40, 104, 90], ['counter', 160, 104, 80], ['shelf', 60, 74, 50, 44, 'cloth'], ['shelf', 172, 74, 50, 44, 'bread'], ['sacks', 14, 140], ['barrels', 252, 150, 3]], {}, { work: [[84, 122], [200, 122], [130, 144]] }),
  infirmary: { skin: 'stone', put: [['shelf', 128, 74, 44, 46, 'jar'], ['herbs', 186, 16, 60], ['flasks', 126, 112]], beds: 8, live: {}, work: [[150, 128], [116, 134], [186, 134]] },
  school: { put: [['board', 112, 74], ['shelf', 26, 74, 44, 46, 'book'], ['desk', 60, 128], ['desk', 134, 128], ['desk', 208, 128], ['desk', 60, 160], ['desk', 134, 160], ['desk', 208, 160]], live: {}, work: [[76, 140], [150, 140], [224, 140], [76, 168], [150, 168], [224, 168]] },
  barracks: { skin: 'stone', put: [['rack', 30, 74], ['rack', 190, 74], ['shield', 110, 54], ['shield', 134, 54, '#3f6d86'], ['shield', 158, 54, '#7a8a3c'], ['table', 122, 146, 56]], beds: 6, live: {}, work: [[118, 150], [180, 150], [150, 128]] },
  stable: { skin: 'earth', put: [['stall', 20, 104], ['stall', 96, 104], ['stall', 172, 104], ['sacks', 246, 140, 4], ['barrels', 14, 160, 2]], live: {}, work: [[70, 150], [150, 150], [220, 150]], horses: true },
  sawmill: shop([['sawbench', 104, 116], ['logs', 24, 100, 6], ['logs', 28, 160, 5], ['shelf', 206, 74, 44, 44, 'tool']], { gear: [[142, 95, 9, 9, STEEL]] }),
  mason: shop([['blocks', 24, 104, 5], ['blocks', 200, 154, 5], ['table', 112, 118, 60], ['shelf', 200, 74, 48, 44, 'tool']], {}, { skin: 'stone' }),
  bakery: shop([['oven', 30, 74], ['oven', 104, 74], ['shelf', 186, 74, 56, 50, 'bread'], ['table', 110, 122, 74], ['sacks', 18, 150, 5]], { fire: [[55, 72, 8], [129, 72, 8]] }),
  kitchen: shop([['oven', 124, 74], ['shelf', 30, 74, 60, 48, 'jar'], ['herbs', 192, 18, 56], ['table', 60, 122, 70], ['table', 160, 146, 70], ['barrels', 236, 100, 3]], { fire: [[149, 72, 9]], steam: [[149, 46]] }),
  smokehouse: shop([['oven', 124, 74], ['hang', 20, 18, 90, '#c9804a'], ['hang', 188, 18, 60, '#c9804a'], ['barrels', 22, 112, 4], ['table', 170, 130, 60]], { fire: [[149, 72, 6]], steam: [[60, 40], [215, 40], [149, 30]] }),
  dryer: shop([['hang', 20, 18, 90, '#a8412f'], ['hang', 130, 18, 100, '#d98a3c'], ['table', 100, 122, 84], ['sacks', 24, 144, 5]]),
  charcoal: shop([['oven', 124, 74], ['logs', 28, 106, 6], ['sacks', 210, 120, 5]], { fire: [[149, 72, 10]], steam: [[149, 26]] }, { skin: 'stone' }),
  smithy: shop([['oven', 40, 74], ['anvil', 130, 122], ['rack', 190, 74], ['shelf', 110, 74, 50, 44, 'tool'], ['barrels', 236, 156, 2], ['ore', 24, 150]], { fire: [[65, 72, 12]] }, { skin: 'stone' }),
  smelter: shop([['oven', 40, 74], ['oven', 196, 74], ['anvil', 136, 120], ['ore', 24, 148], ['barrels', 236, 156, 3]], { fire: [[65, 72, 12], [221, 72, 12]] }, { skin: 'stone' }),
  weaver: shop([['loom', 40, 82], ['loom', 118, 82], ['shelf', 196, 74, 54, 50, 'cloth'], ['table', 90, 134, 66], ['sacks', 20, 156, 4]]),
  herbalist: shop([['herbs', 20, 16, 90], ['herbs', 180, 16, 70], ['shelf', 124, 74, 48, 46, 'jar'], ['flasks', 60, 124], ['table', 170, 134, 60]]),
  nursery: shop([['plants', 16, 100, 110], ['plants', 156, 134, 96], ['crates', 200, 90, 5], ['table', 60, 140, 66], ['barrels', 240, 156, 2]], {}, { skin: 'earth' }),
  greenhouse: shop([['plants', 16, 100, 110], ['plants', 156, 100, 96], ['plants', 16, 134, 110], ['plants', 156, 134, 96], ['barrels', 134, 92, 1]], {}, { skin: 'glass', work: [[70, 118], [200, 118], [142, 150], [70, 154], [200, 154]] }),
  mine: { skin: 'cave', put: [['cartrail', 104, 128], ['ore', 26, 112], ['ore', 220, 150], ['barrels', 60, 160, 2]], live: { fire: [[84, 48, 3], [216, 48, 3]] }, work: [[70, 100], [230, 100], [150, 108], [96, 156]] },
  openpit: { skin: 'cave', put: [['cartrail', 104, 128], ['ore', 26, 112], ['ore', 90, 100], ['ore', 220, 150], ['ladder', 14, 76], ['barrels', 60, 160, 2]], live: { fire: [[84, 48, 3], [216, 48, 3]] }, work: [[70, 100], [230, 100], [150, 108], [96, 156], [190, 140]] },
  shaft: { skin: 'cave', put: [['ladder', 14, 76], ['cartrail', 104, 128], ['ore', 220, 112], ['ore', 30, 150], ['logs', 210, 160, 5]], live: { fire: [[60, 48, 3], [240, 48, 3]], gear: [[150, 36, 14, 1.2, STEEL]] }, work: [[70, 110], [230, 104], [150, 108], [96, 156]] },
  derrick: machine([['tank', 30, 80], ['tank', 214, 80], ['barrels', 110, 150, 5]], { gear: [[150, 48, 18, 1.4, STEEL]] }, { skin: 'cave' }),
  steelworks: shop([['oven', 30, 74], ['oven', 110, 74], ['oven', 196, 74], ['anvil', 136, 124], ['ore', 24, 148], ['blocks', 226, 156, 4]], { fire: [[55, 72, 13], [135, 72, 13], [221, 72, 13]] }, { skin: 'stone' }),
  dock: shop([['hang', 40, 18, 90, '#8fb0bd'], ['barrels', 24, 112, 4], ['crates', 190, 104, 6], ['table', 104, 136, 66]]),
  workshop: shop([['shelf', 24, 74, 56, 50, 'tool'], ['map', 100, 20], ['table', 96, 120, 84], ['anvil', 216, 118], ['crates', 24, 156, 4]], { gear: [[196, 42, 13, 1.4, '#b8863f'], [218, 54, 8, -2.3, STEEL]] }),
  magetower: { skin: 'stone', put: [['shelf', 20, 74, 56, 56, 'book'], ['flasks', 34, 122], ['rug', 105, 112, 90, '#5a3f86'], ['shelf', 214, 74, 40, 56, 'jar']], live: { glow: [[150, 60, 12, '#c9b3ff'], [128, 34, 4, '#7fe0d6'], [174, 30, 4, '#7fe0d6']] }, work: [[128, 134], [172, 134], [76, 146], [220, 140]] },
  observatory: { skin: 'stone', put: [['scope', 128, 108], ['map', 30, 20], ['shelf', 210, 74, 44, 50, 'book'], ['desk', 50, 130]], live: { glow: [[60, 60, 3, '#ffe9a3']] }, work: [[118, 118], [66, 142], [190, 134]] },
  mill: machine([['sacks', 24, 110, 5], ['barrels', 226, 110, 3]], { gear: [[120, 46, 26, 0.8, WOOD], [160, 58, 14, -1.5, '#b8863f']] }, { skin: 'wood' }),
  engine: machine([['tank', 40, 80, '#a8623e'], ['oven', 196, 74]], { fire: [[221, 72, 10]], gear: [[132, 44, 20, 1.2, '#b8863f'], [160, 60, 11, -2.2, STEEL]], steam: [[62, 26]] }),
  windmill: machine([['sacks', 24, 112, 5], ['ladder', 238, 78]], { gear: [[126, 40, 22, 1, WOOD], [158, 54, 13, -1.7, '#b8863f']], glow: [[210, 46, 5, '#ffe08a']] }, { skin: 'wood' }),
  boiler: machine([['tank', 40, 80], ['oven', 130, 74], ['ore', 214, 116]], { fire: [[155, 72, 13]], steam: [[62, 26], [70, 20]], glow: [[230, 40, 5, '#ffe08a']] }),
  reactor: machine([['tank', 30, 80, '#5a5578'], ['tank', 226, 80, '#5a5578']], { glow: [[150, 56, 24, '#7fe0d6'], [150, 56, 12, '#ffffff']] }),
  drill: machine([['ore', 30, 112], ['ore', 214, 118], ['tank', 34, 78]], { gear: [[150, 48, 20, 3, STEEL]] }, { skin: 'cave' }),
  autosaw: machine([['sawbench', 104, 116], ['logs', 26, 104, 6], ['tank', 216, 80]], { gear: [[142, 94, 12, 12, STEEL], [90, 44, 12, 2, '#b8863f']] }, { skin: 'wood' }),
  automat: machine([['table', 100, 120, 84], ['shelf', 26, 74, 50, 50, 'tool'], ['tank', 214, 80, '#8a6a34']], { gear: [[122, 44, 14, 2, '#b8863f'], [146, 54, 9, -3, STEEL]] }),
  heater: machine([['tank', 40, 80, '#8a3a2c'], ['tank', 214, 80, '#8a3a2c'], ['oven', 126, 74]], { fire: [[151, 72, 12]], steam: [[62, 26], [236, 26]] }),
  stop: { put: [['map', 116, 18], ['counter', 30, 98, 60], ['shelf', 38, 74, 44, 40, 'book'], ['bench', 116, 128, 70], ['bench', 116, 158, 70]], live: {}, stock: 'hold', work: [[128, 122], [150, 122], [172, 122], [128, 152], [150, 152], [172, 152], [104, 138], [196, 138]] },
};
Object.assign(ROOMS, {
  townhall: { skin: 'stone', put: [['shelf', 20, 74, 50, 56, 'book'], ['map', 120, 18], ['rug', 105, 112, 90, '#8f3527'], ['desk', 128, 104], ['bench', 36, 156, 60], ['bench', 200, 156, 60]], live: { fire: [[104, 74, 4], [196, 74, 4]] }, work: [[146, 100], [66, 150], [230, 150]] },
  theatre: { put: [['hang', 20, 8, 260, '#8f2f38'], ['rug', 90, 78, 120, '#7a3f58'], ['bench', 40, 132, 80], ['bench', 180, 132, 80], ['bench', 40, 160, 80], ['bench', 180, 160, 80]], live: { fire: [[60, 74, 4], [240, 74, 4]] }, work: [[130, 100], [170, 100], [70, 128], [220, 128]] },
  firehouse: shop([['barrels', 24, 100, 6], ['ladder', 236, 78], ['rack', 150, 74], ['bench', 110, 150, 70]]),
  bath: { skin: 'stone', put: [['tank', 30, 80, '#5f97a0'], ['rug', 100, 100, 100, '#4a93ad'], ['bench', 40, 154, 60], ['bench', 200, 154, 60]], live: { steam: [[120, 100], [150, 104], [182, 100], [52, 26]] }, work: [[130, 118], [170, 118]] },
  bank: { skin: 'stone', put: [['counter', 40, 104, 90], ['counter', 170, 104, 90], ['crates', 200, 78, 6], ['shelf', 30, 74, 60, 50, 'book']], live: { glow: [[150, 40, 8, '#ffe9a3']] }, work: [[80, 122], [210, 122]] },
  post: shop([['counter', 40, 104, 110], ['shelf', 30, 74, 70, 54, 'book'], ['shelf', 190, 74, 70, 54, 'book'], ['sacks', 200, 140, 5]]),
  powerplant: machine([['tank', 24, 80, '#8a3a2c'], ['tank', 90, 80, '#8a3a2c'], ['oven', 160, 74], ['ore', 236, 116]], { fire: [[185, 72, 15]], gear: [[250, 44, 20, 2, STEEL]], steam: [[46, 26], [112, 26]], glow: [[210, 30, 6, '#ffe08a']] }),
  factory: machine([['sawbench', 40, 116], ['sawbench', 160, 116], ['crates', 30, 84, 6], ['tank', 230, 80]], { gear: [[110, 40, 18, 2, '#b8863f'], [140, 52, 11, -3, STEEL], [176, 40, 16, 2.4, STEEL]], steam: [[252, 26]] }),
  university: { put: [['board', 114, 60], ['shelf', 20, 74, 60, 56, 'book'], ['shelf', 214, 74, 60, 56, 'book'], ['desk', 50, 122], ['desk', 134, 122], ['desk', 218, 122], ['desk', 92, 158], ['desk', 176, 158]], live: {}, work: [[150, 90], [66, 136], [150, 136], [234, 136]] },
  hospital: { skin: 'stone', put: [['shelf', 116, 74, 60, 50, 'jar'], ['flasks', 126, 112]], beds: 8, live: { glow: [[150, 22, 8, '#e8f6ff']] }, work: [[150, 128], [120, 146], [180, 146]] },
  cleaner: shop([['barrels', 24, 100, 6], ['crates', 222, 100, 5], ['rack', 120, 74], ['bench', 110, 150, 70]]),
  hotel: { put: [['counter', 116, 96, 70], ['shelf', 124, 74, 54, 22, 'book'], ['rug', 105, 122, 90, '#8a3f4a'], ['table', 118, 158, 56]], beds: 8, live: { glow: [[150, 22, 8, '#ffe9a3']] }, work: [[150, 92]] },
  airport: { skin: 'stone', put: [['map', 116, 18], ['counter', 60, 98, 70], ['counter', 170, 98, 60], ['bench', 40, 134, 70], ['bench', 130, 134, 70], ['bench', 130, 162, 70], ['crates', 230, 150, 4]], live: { glow: [[150, 16, 8, '#e8f6ff']] }, work: [[90, 94], [200, 94]] },
  apartment: { put: [['oven', 126, 74], ['shelf', 60, 74, 50, 50, 'jar'], ['table', 118, 150, 56], ['desk', 194, 130]], beds: 8, live: { fire: [[151, 72, 6]] }, home: true, work: [[104, 146], [186, 146], [146, 134]] },
  precinct: { skin: 'stone', put: [['rack', 30, 74], ['desk', 134, 112], ['shield', 120, 60], ['shield', 170, 60], ['bench', 200, 150, 60]], live: { fire: [[104, 74, 3]] }, work: [[150, 108], [220, 146]] },
  newsroom: shop([['sawbench', 100, 116], ['shelf', 24, 74, 56, 52, 'book'], ['desk', 214, 110], ['crates', 30, 154, 4]], { gear: [[130, 60, 12, 2, IRON], [154, 60, 12, -2, IRON]] }),
  coldstore: { stock: true, skin: 'stone', put: [['tank', 240, 80, '#4a93ad'], ['ladder', 14, 76]], live: { glow: [[150, 30, 10, '#bfe8ff']] }, work: [[150, 150]] },
  cinema: { put: [['hang', 20, 8, 260, '#7a3f58'], ['board', 114, 60], ['bench', 40, 126, 80], ['bench', 180, 126, 80], ['bench', 40, 156, 80], ['bench', 180, 156, 80]], live: { glow: [[148, 40, 18, '#e8f0ff']] }, work: [[70, 122], [220, 122], [80, 152], [210, 152]] },
  radio: machine([['desk', 120, 112], ['shelf', 30, 74, 50, 50, 'tool'], ['tank', 220, 80, '#5a6a78']], { glow: [[150, 44, 9, '#ff9a8a'], [60, 34, 4, '#7fe0d6']] }),
  skyscraper: { put: [['shelf', 40, 74, 60, 56, 'book'], ['map', 124, 18], ['desk', 194, 130], ['rug', 105, 112, 90, '#4b4590'], ['table', 118, 150, 56]], beds: 8, live: { glow: [[150, 20, 8, '#ffe9a3']] }, home: true, work: [[104, 146], [186, 146], [216, 104]] },
  sunlamp: machine([['tank', 30, 80, '#b8863f'], ['tank', 226, 80, '#b8863f']], { glow: [[150, 50, 26, '#ffd76a'], [150, 50, 13, '#ffffff']] }),
});
for (const k of ['howitzer', 'archer', 'ballista', 'catapult', 'cannon', 'frost', 'spark', 'lookout', 'light']) ROOMS[k] = { ...tower, live: k === 'light' ? { glow: [[150, 34, 16, '#ffe9a3']] } : k === 'spark' ? { glow: [[150, 34, 9, '#a9d8ff']] } : k === 'frost' ? { glow: [[150, 34, 9, '#d8f4ff']] } : {} };
/** İçine girilebilen tür mü? Köy Odası ayrı ekranda açılır. */
export const hasInside = (type) => !!ROOMS[type];
/** İçine girilebilen bütün türler. */
export const ROOM_TYPES = Object.keys(ROOMS);
/** Çatısız görünüşün okuduğu oda tarifi. */
export const roomOf = (type) => ROOMS[type];

/** Konan eşya, aynı yerdeki küçük eşyanın yerini alır. */
const COVER = { table: (k) => k === 'table' || k === 'bench', bench: (k, a) => k === 'table' && a[1] > 100 && a[1] < 140, books: (k, a) => k === 'barrels' && a[0] > 200, stove: (k, a) => ['barrels', 'desk'].includes(k) && a[0] > 180, corner: (k, a) => ['crates', 'barrels', 'sacks'].includes(k) && a[0] > 190 && a[1] > 110 };
const BEDS = [[8, 100], [246, 112], [8, 126], [246, 138], [8, 152], [246, 164], [58, 100], [196, 100]];
const putOf = (R, furn) => (furn && furn !== 'rug' ? R.put.filter(([k, ...a]) => !COVER[furn]?.(k, a)) : R.put);
/** Odanın oyuncuları: duran eşyaya ve yatağa göre kurulur. */
export const sceneOf = (type, { furn = null, beds = 0, seed = 1, cat = false } = {}) => makeScene({ type, R: { ...ROOMS[type], put: putOf(ROOMS[type], furn) }, furn, beds: BEDS.slice(0, beds).map((q, i) => [...q, COLORS[i % 6]]), seed, cat });
/** Odanın değişmeyen kısmı bir kez çizilir. */
function backdrop(type, lv, phase, winter, stock, beds, furn) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const R = ROOMS[type], skin = R.skin ?? 'wood', g = c.getContext('2d'), p = (k, x, y, w = 1, h = 1) => { g.fillStyle = k; g.fillRect(Math.round(x), Math.round(y), w, h); };
  if (skin === 'glass') { p(SKY[phase][1], 0, 0, W, FLOOR); p(SKY[phase][0], 0, 0, W, 34); p(winter ? '#eef4f6' : '#5f8a4a', 0, 58, W, 16); for (let x = 0; x < W; x += 25) p('#cfd8d2', x, 0, 2, FLOOR); for (const y of [0, 28, 56]) p('#cfd8d2', 0, y, W, 2); p('#ffffff30', 0, 0, W, FLOOR); }
  else if (skin === 'cave') { p('#3a3029', 0, 0, W, FLOOR); for (let i = 0; i < 170; i++) p(['#4a3e34', '#2e2620', '#574a3d'][i % 3], rnd(i, 1) * W, rnd(i, 2) * FLOOR, 4 + rnd(i, 3) * 12, 2 + rnd(i, 4) * 5); for (const x of [40, 140, 240]) { p('#5b3b24', x, 0, 8, FLOOR + 6); p('#7c5434', x, 0, 2, FLOOR + 6); } p('#5b3b24', 0, 0, W, 8); p('#7c5434', 0, 0, W, 2); }
  else {
    if (skin === 'stone') stones(p, 0, 0, W, FLOOR, '#8d877c', 7); else if (skin === 'earth') planks(p, 0, 0, W, FLOOR, '#7a5534'); else { p('#caa777', 0, 0, W, FLOOR); for (let x = 0; x < W; x += 3) for (let y = 12; y < FLOOR; y += 5) if (rnd(x, y, 3) > 0.8) p('#bd9866', x, y, 3, 1); p('#7c5434', 0, FLOOR - 15, W, 15); for (let x = 0; x < W; x += 12) p('#5f3f27', x, FLOOR - 15, 1, 15); p('#a67a4c', 0, FLOOR - 16, W, 1); }
    p('#5b3b24', 0, 0, W, 8); p('#7c5434', 0, 6, W, 2); for (let x = 14; x < W; x += 54) p('#4b2f1c', x, 0, 7, 11);
  }
  p('#241812', 0, FLOOR - 1, W, 2);
  if (skin === 'cave' || skin === 'earth' || skin === 'glass') { p('#7a5f42', 0, FLOOR, W, H); for (let i = 0; i < 240; i++) p(['#6b5238', '#87694a', '#745a3e'][i % 3], rnd(i, 7) * W, FLOOR + rnd(i, 8) * (H - FLOOR), 4, 1); }
  else if (skin === 'stone') { for (let y = FLOOR, r = 0; y < H; y += 12, r++) for (let x = r % 2 ? -14 : 0; x < W; x += 28) { p(['#7d776c', '#878176', '#747066'][(x + r * 3 + 60) % 3 | 0], x, y, 27, 11); p('#5a564f', x, y + 11, 28, 1); p('#5a564f', x + 27, y, 1, 11); } }
  else for (let y = FLOOR; y < H; y += 8) { const k = (y - FLOOR) / 8; p(k % 2 ? '#8a623d' : '#926a43', 0, y, W, 8); p('#6d4b2e', 0, y + 7, W, 1); for (let x = (k * 37) % 60; x < W; x += 60) p('#6d4b2e', x, y, 1, 7); }
  p('#4b2f1c', 260, 24, 34, FLOOR - 22); planks(p, 263, 27, 28, FLOOR - 26, '#8a4f2c'); p(GOLD, 267, 52, 2, 3); // kapı
  if (!['cave', 'glass'].includes(skin) && !R.put.some((q) => q[1] < 20 && q[0] === 'shelf')) { const x = 3; p('#4b2f1c', x - 2, 17, 24, 26); p(SKY[phase][0], x, 19, 20, 14); p(SKY[phase][1], x, 33, 20, 8); if (winter) p('#eef4f6', x, 38, 20, 3); p('#6d4b2e', x + 9, 19, 2, 22); p('#6d4b2e', x, 29, 20, 2); }
  if (furn === 'rug') F.furn(p, furn); putOf(R, furn).forEach(([k, ...a]) => F[k](p, ...a)); if (furn && furn !== 'rug') F.furn(p, furn); for (let i = 0; i < beds; i++) F.bed(p, ...BEDS[i], COLORS[i % 6]);
  stock.forEach((q, i) => { const x = R.stock === 'hold' ? 212 + (i % 2) * 40 : 40 + (i % 5) * 44, y = R.stock === 'hold' ? 122 + (i >> 1) * 30 : 100 + ((i / 5) | 0) * 34; ({ wood: F.logs, stone: F.blocks, block: F.blocks, plank: F.logs, clay: F.blocks, mana: F.barrels, milk: F.barrels, honey: F.barrels, ore: F.ore, coal: F.ore, iron: F.ore, gem: F.ore }[q.k] ?? F.sacks)(p, x, y, Math.max(1, Math.round(q.share * 5)), 1); });
  if (lv > 1) { parts.pennant(p, 90, 10, '#b8322a'); parts.pennant(p, 246, 10, '#3f6d86'); } if (lv > 2) p(GOLD, 0, 8, W, 1);
  return c;
}

/** world(): açık oyun, low(k): malın küçük harfli adı, doing(v): köylünün ne yaptığı. */
export function insideUi({ el, nameLink, world, sound, low, doing, titleOf, calm = () => false, onClose }) {
  let b = null, root, g, cv, side, t = 0, back = null, backKey = '', stamp = '', spin = 0, scene = null, sceneKey = '', shop = new Map();
  const cut = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
  /** Gece eve girince hemen yatılmaz: biraz oturulur, çocuklar önce yatar. */
  const upLate = (w, v) => !v.sick && !v.rest && w.clock - TIME.day - TIME.dusk < (w.isChild(v) ? 3 : 7 + (v.id * 7) % 13);
  /** İçeride kimler var: { v, how } — bed: yatakta, work: iş başında, sit: oturuyor, learn: derste, nurse: hasta ziyaretinde. */
  function people() {
    const w = world(), out = new Map(), add = (v, how) => { if (v && !out.has(v.id)) out.set(v.id, { v, how }); };
    for (const v of w.villagers) if (v.inside === b.id && !v.ride && !v.tun && !v.away) add(v, v.visit && b.type === 'infirmary' ? 'nurse' : BUILDINGS[b.type].housing && w.phase === 'night' && !upLate(w, v) || b.type === 'infirmary' || (b.type === 'barracks' && v.rest) ? 'bed' : 'sit');
    for (const v of w.villagers) if (v.job?.id === b.id && v.working) add(v, 'work');
    if (b.type === 'school' && w.phase === 'day') for (const v of w.villagers.filter((q) => w.isChild(q)).slice(0, w.perk(b, 'desks'))) add(v, 'learn');
    return [...out.values()];
  }
  const running = (n) => { const R = ROOMS[b.type]; if (b.off) return false; if (b.type === 'engine') return b.hot === world().day; if (SOURCE[b.type]) return world().outputOf(b) > 0; if (MACHINE[b.type] && R.auto) return (b.pw ?? 0) > 0.1; return R.home ? n > 0 && world().phase !== 'day' : ['shrine', 'magetower', 'observatory', 'light', 'spark', 'frost', 'mine'].includes(b.type) || n > 0; };
  function facts(who) {
    const w = world(), d = BUILDINGS[b.type], out = [], c = CRAFT[b.type] && w.shopRecipe(b);
    if (d.housing) out.push(`Burada ${w.residents(b).length} kişi yaşıyor, ${w.perk(b, 'housing')} kişilik yer var.`);
    if (c) out.push(`${[c.use, c.also].filter(Boolean).map(([k, n]) => `${n} ${low(k)}`).join(' ve ')} harcar, ${c.make[1]} ${low(c.make[0])} yapar.`, w.craftBlock(b) ? 'Şu an iş yok: malzeme eksik ya da depo dolu.' : 'Malzemesi hazır.');
    if (b.type === 'storage') out.push(`Yığınlar bu depodaki malı gösterir. Köy her maldan en çok ${w.cap} saklar.`);
    if (b.type === 'stop') { const h = Object.entries(b.hold ?? {}).filter(([, n]) => n >= 1); out.push(h.length ? `Araç bekleyen mal: ${h.map(([k, n]) => `${Math.floor(n)} ${low(k)}`).join(', ')}.` : 'Bekleyen mal yok.', ...w.freightLines(b, low)); for (const l of w.linesOf(b)) out.push(`${w.endName(l.a === b.id ? l.b : l.a)}: ${w.lineState(l).toLocaleLowerCase('tr')}.`); }
    if (b.type === 'infirmary') out.push(`${who.filter((q) => q.how === 'bed').length}/${w.perk(b, 'beds')} yatak dolu.`); if (b.type === 'school') out.push(`${w.perk(b, 'desks')} sıra var.`); if (b.type === 'library') out.push(w.tech.active ? 'Masada süren bir araştırma var.' : 'Şu an araştırma seçilmemiş.');
    if (b.type === 'stable') out.push(`${w.horsesOf(b).filter((h) => h.in).length} at içeride, ${w.perk(b, 'stalls')} bölme var.`); return [...out, ...w.gridLines(b)];
  }
  function build() {
    root = el('div'); root.id = 'room'; root.setAttribute('role', 'dialog'); const name = titleOf(b); root.setAttribute('aria-label', name);
    const card = el('div', 'panel'), head = el('header'), x = el('button', '', 'Çık'), body = el('div', 'roombody'), stage = el('div', 'stage'), kin = world().buildings.filter((o) => o.type === b.type && o.built);
    cv = el('canvas'); cv.width = W; cv.height = H; g = cv.getContext('2d'); side = el('aside'); x.onclick = close; root.onclick = (e) => { if (e.target === root) close(); };
    head.append(el('h1', '', name), el('p', 'dim')); if (kin.length > 1) for (const [s, n] of [['‹ Önceki', -1], ['Sonraki ›', 1]]) { const q = el('button', '', s); q.onclick = () => open(kin[(kin.indexOf(b) + n + kin.length) % kin.length]); head.append(q); }
    head.append(x); stage.append(cv); body.append(stage, side); card.append(head, body); root.append(card); document.body.append(root); x.focus({ preventScroll: true });
  }
  function open(o) { if (b) root.remove(); b = o; stamp = backKey = sceneKey = ''; scene = null; shop.clear(); build(); frame(0, true); sound('click'); }
  function close() { if (!b) return; root.remove(); b = null; onClose(); }
  function drawSide(who) {
    const lines = facts(who), words = who.map(({ v, how }) => [v.id, how === 'bed' ? (b.type === 'infirmary' ? 'Tedavi görüyor' : 'Uyuyor') : how === 'learn' ? 'Derste' : how === 'sit' || how === 'nurse' ? (v.board ? 'Araç bekliyor' : v.visit ? VISITS[b.type] ?? 'Geziyor' : BUILDINGS[b.type].housing && world().phase === 'night' ? 'Yatmaya hazırlanıyor' : 'Dinleniyor') : doing(v)]), key = JSON.stringify([lines, words, b.furn, furnReady()]); if (key === stamp) return; stamp = key;
    root.querySelector('header p').textContent = who.length ? `İçeride ${who.length} kişi var` : 'Şu an içeride kimse yok';
    const list = el('ul', 'talk'); who.forEach(({ v }, i) => { const li = el('li'); li.append(nameLink(v.id, world().fullName(v)), el('span', 'dim', words[i][1])); list.append(li); });
    if (!who.length) list.append(el('li', 'dim', ROOMS[b.type].auto ? 'Bu yapı kendi kendine çalışır.' : BUILDINGS[b.type].housing ? 'Ev halkı dışarıda. Akşam dönerler.' : 'Çalışan gelince burada görünür.'));
    side.replaceChildren(el('h2', '', 'İçeridekiler'), list, el('h2', '', 'Burası'), el('p', 'dim', BUILDINGS[b.type].desc), ...lines.map((q) => el('p', '', q)), ...furnBox());
  }
  const furnReady = () => world().furnFor(b).map((k) => Object.entries(FURN[k].cost).every(([r, n]) => world().res[r] >= n));
  /** Odanın eşyası: oyuncu seçer; seçmezse ev halkı kendisi seçer. */
  function furnBox() {
    const w = world(), ids = w.furnFor(b); if (!ids.length) return []; const row = el('div', 'furn'), by = b.furn && w.person(b.furnBy), ready = furnReady();
    ids.forEach((k, i) => { const q = FURN[k], on = b.furn === k, o = el('button', on ? 'on' : '', q.name); o.title = `${q.desc} ${on ? 'Tıklarsan kaldırılır, malzemesi geri gelir.' : `Gereken: ${Object.entries(q.cost).map(([r, n]) => `${n} ${low(r)}`).join(', ')}.`}`; o.disabled = !on && !ready[i]; o.setAttribute('aria-pressed', on); o.onclick = () => { if (on) w.unfurnish(b); else w.furnish(b, k); sound('place'); frame(0); }; row.append(o); });
    return [el('h2', '', 'Eşya'), el('p', 'dim', b.furn ? `${by ? `${by.name} seçti. ` : ''}${FURN[b.furn].desc}` : 'Bir köşe boş. Sen seçmezsen burada yaşayanlar kendileri seçer.'), row];
  }
  function frame(dt, first) {
    if (!b) return; const w = world(); if (!w.byId.has(b.id) || !b.built) return close(); t += dt;
    const R = ROOMS[b.type], who = people(), on = running(who.length), night = w.phase === 'night', winter = w.season.id === 'winter'; drawSide(who);
    const from = R.stock === 'hold' ? [...Object.entries(b.hold ?? {}), ...Object.entries(b.shelf ?? {})].map(([k, n]) => ({ k, share: n / 60 })) : R.stock ? Object.entries(w.res).filter(([k]) => k !== 'gold').map(([k, n]) => ({ k, share: n / w.cap })) : [], stock = from.filter((q) => q.share > 0.01).sort((m, n) => n.share - m.share).slice(0, R.stock === 'hold' ? 4 : 10).map((q) => ({ k: q.k, share: Math.min(1, Math.ceil(q.share * 5) / 5) }));
    const beds = R.beds ? Math.min(R.beds, Math.max(2, b.type === 'infirmary' ? w.perk(b, 'beds') : b.type === 'barracks' ? w.perk(b, 'guards') : w.residents(b).length)) : 0, key = JSON.stringify([b.id, b.lv, w.phase, winter, stock, beds, b.furn]); if (key !== backKey) { back = backdrop(b.type, b.lv, w.phase, winter, stock, beds, b.furn); backKey = key; }
    const quiet = calm(), cat = !!b.cat || !!(R.home && b.id % 2 === 0), sky = { phase: w.phase, winter, sky: w.sky }; if (quiet) { t = 1; dt = 0; }
    const sk = `${b.id}|${beds}|${b.furn}|${cat}`; if (sk !== sceneKey) { scene = sceneOf(b.type, { furn: b.furn, beds, seed: b.id, cat }); sceneKey = sk; first = true; }
    const kind = (q) => (q > 0 ? 'good' : q < 0 ? 'bad' : ''), now = who.length, tie = (v, o) => { const k = w.tieOf(v, o); return kind(['cold', 'feud'].includes(k) ? -1 : v.mate === o.id || (k && k !== 'known') ? 1 : 0); };
    scene.sync(who.map(({ v, how }) => ({ id: v.id, how, kid: w.isChild(v), elder: w.isElder(v), sick: !!v.sick, look: lookOf(v), trade: how === 'work' ? w.tradeLook(v) : null, merry: (v.mind?.joy ?? 50) > 60, ties: now < 2 ? {} : Object.fromEntries(who.filter((o) => o.v !== v).map((o) => [o.v.id, tie(v, o.v)])) })), first || quiet); scene.step(dt); made(w);
    g.drawImage(back, 0, 0); outside(g, R, t, sky); const px = (c, x, y, a, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, h); };
    if (on) spin += dt * (MACHINE[b.type] ? 0.3 + (b.pw ?? 0) : 1);
    for (const [x, y, r, s, c] of R.live.gear ?? []) { const a = spin * s; g.fillStyle = tint(c, -0.35); for (let i = 0; i < 8; i++) { const q = a + i * 0.785; g.fillRect(Math.round(x + Math.cos(q) * r) - 2, Math.round(y + Math.sin(q) * r) - 2, 4, 4); } g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, 7); g.fill(); g.fillStyle = tint(c, -0.35); for (let i = 0; i < 4; i++) { const q = a + i * 1.571; g.fillRect(Math.round(x + Math.cos(q) * r * 0.55) - 2, Math.round(y + Math.sin(q) * r * 0.55) - 2, 4, 4); } g.fillStyle = '#2a1c13'; g.beginPath(); g.arc(x, y, Math.max(2, r * 0.2), 0, 7); g.fill(); }
    if (on) for (const q of R.live.fire ?? []) hearth(g, t, q, scene); if (on && R.home && R.live.fire) kettle(g, t, R.live.fire[0][0], R.live.fire[0][1] - 4, scene);
    if (on) for (const [x, y, r, c] of R.live.glow ?? []) { const k = 0.5 + 0.5 * Math.sin(t * 2 + x); g.globalAlpha = 0.18 + 0.12 * k; g.fillStyle = c; g.beginPath(); g.arc(x, y, r * 1.8, 0, 7); g.fill(); g.globalAlpha = 0.9; g.beginPath(); g.arc(x, y + Math.sin(t * 1.4 + x) * 1.5, r, 0, 7); g.fill(); g.globalAlpha = 1; px('#ffffff', x - r * 0.4, y - r * 0.5, Math.max(1, r * 0.3), Math.max(1, r * 0.3)); }
    if (on) for (const [x, y] of R.live.steam ?? []) for (let i = 0; i < 4; i++) { const k = (t * 0.4 + i / 4) % 1; g.globalAlpha = 0.4 * (1 - k); g.fillStyle = '#e8ecec'; g.beginPath(); g.arc(x + Math.sin(k * 6 + i) * 5, y - k * 26, 3 + k * 6, 0, 7); g.fill(); g.globalAlpha = 1; }
    if (b.rats) mice(g, t, b.rats); const list = scene.layers(g, back);
    if (R.horses) w.horsesOf(b).filter((h) => h.in).forEach((h, i) => { const s = beastSprite(`horse${h.coat}e`, 0), x = 52 + (i % 3) * 76, y = 102 + ((i / 3) | 0) * 40; list.push([y, () => { px('#0004', x - 13, y - 1, 28, 3); g.drawImage(s, x - s.width / 2, y - s.height + (Math.sin(t * 1.3 + h.id) > 0.9 ? 1 : 0)); }]); });
    list.sort((m, n) => m[0] - n[0]).forEach(([, f]) => f()); sunbeam(g, R, t, sky); scene.particles(g);
    if (night || R.skin === 'cave') { const fires = on ? [...(R.live.fire ?? []).map(([x, y, s]) => [x, y - 4, 46 + s * 11]), ...(R.live.glow ?? []).map(([x, y, r]) => [x, y, 50 + r * 5])] : []; darken(g, t, [...fires, ...(b.furn === 'lamps' ? [[96, 30, 90], [150, 30, 90], [204, 30, 90]] : []), [150, 92, who.length ? 150 : 90]], R.skin === 'cave' && !night ? '#6a5c58' : '#4c4666'); }
  }
  /** Zanaatçı işini bitirdiği an yaptığı mal tezgâhtan havalanır. */
  function made(w) {
    const c = CRAFT[b.type] && w.shopRecipe(b); if (!c) return; const seen = new Set();
    for (const v of w.villagers) if (v.job?.id === b.id && v.job.kind === 'craft' && !v.job.piece) { const q = shop.get(v.id); if (q && q.job !== v.job && q.t > c.time * 0.8) pop(v.id, c.make[0]); shop.set(v.id, { job: v.job, t: v.job.t ?? 0 }); seen.add(v.id); }
    for (const [id, q] of shop) if (!seen.has(id)) { if (q.t > c.time * 0.8) pop(id, c.make[0]); shop.delete(id); }
  }
  function pop(id, k) { const a = scene.actors.get(id); let img; try { img = symbol(k); } catch { img = symbol('goods'); } scene.S.pop(a?.x ?? 150, (a?.y ?? 120) - 20, img); }
  return { open, close, frame, get on() { return !!b; } };
}
