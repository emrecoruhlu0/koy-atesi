// Şehir binalarının ve ev sınıflarının çizimleri. Parçalar art.js'ten gelir, ışık sol üstten.
import { tint, parts } from './art.js';
const { chimney, rnd, plaster, post, beam, stones, planks, tiles, pane, door, base, sack, pennant, bush } = parts;
const DARK = '#2a1c13', LAMP = '#ffd57a', IRON = '#4a4540', STEEL = '#9da2aa', GOLD = '#e2c05a', GLASS = '#bfe0ea';
const disc = (p, cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + 0.6)); p(c, cx - w, cy + y, w * 2 + 1, 1); } };
const brick = (p, x, y, w, h, c = '#a4553c') => { p(c, x, y, w, h); for (let j = 0; j < h; j += 3) { p(tint(c, -0.18), x, y + j + 2, w, 1); for (let i = (j / 3) % 2 ? 2 : 5; i < w; i += 6) p(tint(c, -0.18), x + i, y + j, 1, 2); } p(tint(c, 0.2), x, y, 1, h); p(tint(c, -0.3), x + w - 1, y, 1, h); };
const window = (p, f, x, y, w = 4, h = 6) => { p('#e6ddc8', x - 1, y - 1, w + 2, h + 2); p(f.lit ? LAMP : '#5f7f92', x, y, w, h); p(f.lit ? '#fff0b8' : '#a9c8d6', x, y, 1, h - 1); p('#e6ddc8', x, y + (h >> 1), w, 1); };
const lampPost = (p, f, x, y, h = 20) => { p(IRON, x + 1, y, 2, h); p('#6a6560', x + 1, y, 1, h); p(IRON, x - 1, y - 6, 6, 6); p(f.lit ? '#fff0b8' : '#d8c890', x, y - 5, 4, 4); p(IRON, x, y - 7, 4, 1); };
const columns = (p, xs, y, h, c = '#f0e8d4') => { for (const x of xs) { p(c, x, y, 3, h); p('#ffffff', x, y, 1, h); p(tint(c, -0.25), x + 2, y, 1, h); p(tint(c, 0.05), x - 1, y, 5, 1); p(tint(c, -0.1), x - 1, y + h - 1, 5, 1); } };

const car = (c) => [24, 15, (p, g, f) => { p(c, 1, 6, 22, 6); p(tint(c, 0.2), 1, 6, 22, 1); p(tint(c, -0.25), 1, 11, 22, 1); p(c, 6, 1, 11, 5); p(tint(c, 0.25), 6, 1, 11, 1); p(f.lit ? LAMP : GLASS, 7, 2, 4, 4); p(f.lit ? LAMP : GLASS, 12, 2, 4, 4); p(f.lit ? '#fff0b8' : GOLD, 22, 7, 1, 2); p('#b8322a', 1, 7, 1, 2); for (const x of [6, 18]) { disc(p, x, 12, 2, '#1c1a18'); p(STEEL, x, 12, 1, 1); } }];
const carV = (c) => [14, 21, (p, g, f) => { p('#1c1a18', 0, 4, 14, 4); p('#1c1a18', 0, 14, 14, 4); p(c, 1, 1, 12, 19); p(tint(c, 0.2), 1, 1, 12, 1); p(f.lit ? LAMP : GLASS, 3, 5, 8, 3); p(tint(c, 0.12), 3, 8, 8, 5); p(GLASS, 3, 13, 8, 2); p(f.lit ? '#fff0b8' : GOLD, 2, 19, 2, 1); p(f.lit ? '#fff0b8' : GOLD, 10, 19, 2, 1); }];
const PAINT = ['#a83a32', '#3a6a92', '#d8c79a', '#3f6b4a'];
const plane = (p, x, y, f) => { p('#e8ecef', x, y + 6, 34, 6); p('#ffffff', x, y + 6, 34, 1); p('#b7c0c7', x, y + 11, 32, 1); p('#e8ecef', x + 34, y + 7, 3, 4); p('#b8322a', x, y + 1, 5, 6); p('#d45d4c', x, y + 1, 5, 1); for (let i = 0; i < 6; i++) p(f.lit ? LAMP : '#4a93ad', x + 9 + i * 4, y + 8, 2, 2); p('#4a93ad', x + 31, y + 7, 3, 2); p('#cfd6db', x + 11, y + 11, 14, 3); p('#aab3ba', x + 9, y + 14, 12, 2); };
export const CITY_ART = {
  plane: [40, 18, (p, g, f) => { plane(p, 1, 0, f); p('#3a4148', 38, f.step ? 5 : 9, 1, f.step ? 9 : 2); }],
  trash: [16, 12, (p, g, f) => { p('#4b5340', 1, 5, 6, 7); p('#66705a', 1, 5, 6, 1); p('#2f3528', 3, 3, 2, 2); p('#5a4a38', 8, 6, 7, 6); p('#75624b', 8, 6, 7, 1); p('#c9b48a', 10, 4, 3, 2); p('#b8322a', 6, 9, 2, 2); if (!f.snow) p('#8fae4a', 4, 1, 1, 1); }],
  cleaner: [32, 48, (p, g, f) => {
    base(p, 1, 43, 30); plaster(p, 3, 20, 26, 23, '#cfd8c0'); beam(p, 3, 30, 26); window(p, f, 6, 23, 5, 5); window(p, f, 21, 23, 5, 5); p('#3a2a1c', 11, 32, 10, 11); p('#5f8a5a', 11, 32, 10, 2); tiles(p, 0, 9, 32, 12, '#5f8a5a', 0.8); p('#7a5a38', 22, 37, 8, 5); p('#97754c', 22, 37, 8, 1); p('#2a1c13', 23, 42, 3, 3); p('#2a1c13', 27, 42, 3, 3); p('#66705a', 23, 33, 6, 4);
  }],
  hotel: [32, 60, (p, g, f) => {
    base(p, 1, 55, 30); plaster(p, 3, 20, 26, 35, '#e6c8a0'); for (let r = 0; r < 3; r++) for (const x of [6, 14, 22]) if (r < 2 || x !== 14) window(p, f, x, 24 + r * 10, 4, 5); door(p, 12, 45, 8, 10, '#7a2f2a'); p('#b8322a', 10, 42, 12, 3); p('#f0e2c4', 12, 42, 2, 3); p('#f0e2c4', 18, 42, 2, 3);
    beam(p, 3, 31, 26); beam(p, 3, 41, 26); tiles(p, 0, 9, 32, 12, '#8a3f4a', 0.8); p('#2a1c13', 25, 24, 6, 14); p(f.lit ? '#fff0b8' : GOLD, 26, 25, 4, 12); for (const y of [27, 30, 33]) p('#8a3f4a', 27, y, 2, 2); pennant(p, 7, 0, '#e2c05a');
  }],
  airport: [80, 66, (p, g, f) => {
    p('#5a5d63', 0, 42, 80, 23); p('#6a6d73', 0, 42, 80, 1); for (let x = 3; x < 78; x += 10) p('#f0e8d0', x, 60, 6, 1); for (const x of [1, 27, 52, 77]) p(f.lit ? LAMP : '#c9a13f', x, 63, 2, 2);
    p('#cfd6db', 34, 24, 44, 18); p('#ffffff', 34, 24, 44, 1); p('#9aa4ac', 34, 41, 44, 1); for (let x = 37; x < 75; x += 6) { p(f.lit ? LAMP : GLASS, x, 28, 5, 8); p('#ffffff', x, 28, 1, 8); } for (let i = 0; i < 5; i++) p(tint('#5f8aa3', 0.2 - i * 0.06), 32 + i, 19 + i, 48 - i * 2, 1); p('#b8322a', 50, 37, 10, 5);
    p('#d8dde0', 10, 14, 10, 28); p('#b7c0c7', 18, 14, 2, 28); p('#5f8aa3', 6, 5, 18, 9); p(f.lit ? LAMP : GLASS, 7, 7, 16, 5); for (const x of [11, 15, 19]) p('#5f8aa3', x, 7, 1, 5); p('#3a4148', 14, 0, 1, 5); p(f.lit ? '#ff5a4a' : '#b8322a', 13, 0, 3, 2); plane(p, 20, 44, f);
  }],
  avenue: [16, 16, (p) => { p('#45474d', 0, 0, 16, 16); p('#b9b2a2', 0, 0, 16, 3); p('#837c6e', 0, 3, 16, 1); p('#837c6e', 0, 12, 16, 1); p('#b9b2a2', 0, 13, 16, 3); p('#e6cf7a', 1, 7, 5, 2); p('#e6cf7a', 10, 7, 5, 2); }],
  bike: [18, 10, (p, g, f) => { for (const x of [4, 13]) { disc(p, x, 6, 3, '#22201d'); disc(p, x, 6, 1, '#b9b4a6'); p(STEEL, f.step ? x : x - 2, f.step ? 4 : 6, f.step ? 1 : 5, f.step ? 5 : 1); } p('#b8322a', 5, 4, 8, 1); p('#b8322a', 6, 2, 1, 3); p('#b8322a', 12, 1, 1, 4); p(DARK, 5, 1, 3, 1); p(DARK, 12, 0, 3, 1); }],
  ...Object.fromEntries(PAINT.flatMap((c, i) => [[`car${i}`, car(c)], [`carV${i}`, carV(c)]])),
  townhall: [48, 66, (p, g, f) => {
    base(p, 1, 60, 46); stones(p, 3, 32, 42, 29, '#cdbf9f', 6); for (const x of [6, 13, 32, 39]) { pane(p, f, x, 38, 4, 6); pane(p, f, x, 49, 4, 6); } p('#a89670', 3, 46, 42, 1);
    columns(p, [18, 27], 40, 20); door(p, 21, 48, 6, 12, '#5d3d22'); tiles(p, 1, 22, 46, 11, '#4f6f8a', 0.6); p(GOLD, 1, 32, 46, 1);
    stones(p, 18, 8, 12, 18, '#d8cbab', 3); disc(p, 24, 16, 4, '#f7f0dc'); p(DARK, 24, 13, 1, 4); p(DARK, 24, 16, 3, 1); tiles(p, 16, 0, 16, 8, '#4f6f8a', 1.2); p(GOLD, 23, 0, 2, 2); pennant(p, 5, 13, '#b8322a'); pennant(p, 38, 13, '#e2c05a');
  }],
  park: [48, 56, (p, g, f) => {
    p('#6f9a4a', 0, 8, 48, 48); p('#86b75d', 1, 9, 46, 1); for (let i = 0; i < 40; i++) p(i % 3 ? '#7fab55' : '#5f8a3f', (rnd(i, 61) * 46) | 0, 9 + ((rnd(i, 62) * 45) | 0), 2, 1);
    p('#c9b890', 21, 8, 6, 48); p('#c9b890', 0, 29, 48, 6); p('#dccfa8', 21, 8, 1, 48); p('#dccfa8', 0, 29, 48, 1); disc(p, 24, 32, 9, '#a9a59a'); disc(p, 24, 32, 7, f.snow ? '#d5e6ec' : '#4a93ad'); disc(p, 23, 31, 4, f.snow ? '#eef5f7' : '#8fd0e6'); p('#c9c5ba', 23, 24, 3, 9); p('#e8f6fb', 22, 21, 5, 3);
    const leaf = f.snow ? '#e2ebee' : f.season === 'autumn' ? '#c8843a' : f.season === 'spring' ? '#e8a0bc' : '#5f9a48';
    for (const [x, y] of [[8, 12], [39, 12], [8, 45], [39, 45]]) { p('#6b4a2c', x - 1, y + 1, 3, 8); disc(p, x, y - 2, 7, tint(leaf, -0.25)); disc(p, x - 1, y - 3, 6, leaf); disc(p, x - 2, y - 5, 2, tint(leaf, 0.25)); }
    for (const [x, y] of [[15, 21], [29, 21], [15, 40], [29, 40]]) { p('#7a5230', x, y, 6, 2); p('#a97b47', x, y, 6, 1); } if (!f.snow) for (let i = 0; i < 14; i++) p(['#e2604f', '#f0d060', '#d98ad0'][i % 3], (i % 2 ? 16 : 30) + ((rnd(i, 63) * 4) | 0), 10 + i * 3, 2, 2);
  }],
  theatre: [48, 52, (p, g, f) => {
    base(p, 1, 46, 46); plaster(p, 3, 20, 42, 27, '#c8604a'); p('#a8483a', 3, 34, 42, 1); columns(p, [7, 15, 30, 38], 24, 22); p(DARK, 20, 30, 8, 16); p('#8f2f38', 20, 30, 3, 14); p('#8f2f38', 25, 30, 3, 14); p(GOLD, 19, 28, 10, 2);
    for (const x of [11, 34]) window(p, f, x, 28, 3, 7); tiles(p, 0, 10, 48, 11, '#7a3f58', 0.7); p(GOLD, 0, 20, 48, 1); disc(p, 24, 13, 5, '#f4ecd8'); p(DARK, 22, 11, 1, 2); p(DARK, 26, 11, 1, 2); p(DARK, 22, 15, 5, 1); p(DARK, 21, 14, 1, 1); p(DARK, 27, 14, 1, 1); pennant(p, 3, 1, '#e2c05a'); pennant(p, 38, 1, '#e2c05a');
    if (f.lit) for (let x = 5; x < 44; x += 4) p(LAMP, x, 22, 2, 1);
  }],
  firehouse: [32, 58, (p, g, f) => {
    base(p, 1, 53, 30); brick(p, 2, 28, 28, 26); p(DARK, 6, 37, 13, 16); planks(p, 7, 38, 11, 15, '#b8322a'); p('#e2604f', 7, 38, 11, 1); p(GOLD, 12, 45, 1, 3); window(p, f, 23, 39); tiles(p, 0, 20, 21, 9, '#5b5d68');
    brick(p, 20, 8, 10, 24, '#b06048'); p(DARK, 22, 11, 6, 7); p(GOLD, 23, 12, 4, 4); p(GOLD, 22, 16, 6, 1); tiles(p, 18, 0, 14, 8, '#b8322a', 1); p('#8a6238', 2, 33, 3, 1); disc(p, 26, 48, 2, '#7a5a34');
  }],
  watertower: [32, 60, (p, g, f) => {
    base(p, 3, 55, 26); for (const x of [6, 23]) post(p, x, 26, 30, 3); post(p, 15, 26, 30, 2); beam(p, 6, 36, 20); beam(p, 6, 46, 20); p('#7c5434', 3, 24, 26, 3); planks(p, 4, 8, 24, 17, '#96703f'); p(IRON, 4, 12, 24, 1); p(IRON, 4, 20, 24, 1); p('#4a93ad', 26, 26, 2, 30); p('#8fd0e6', 26, 26, 1, 30);
    for (let i = 0; i < 8; i++) { const w = 4 + i * 3; p(tint('#5b7f8f', 0.2 - i * 0.05), 16 - (w >> 1), i, w, 1); } if (f.snow) p('#f4f8fa', 9, 3, 14, 2);
  }],
  bath: [32, 44, (p, g, f) => {
    base(p, 1, 39, 30); stones(p, 2, 23, 28, 17, '#d5c9b0', 5); door(p, 12, 29, 7, 10, '#3f6d86'); window(p, f, 5, 29, 3, 5); window(p, f, 24, 29, 3, 5);
    for (const [x, r, c] of [[9, 7, '#5f97a0'], [23, 7, '#5f97a0'], [16, 10, '#6fb0b8']]) for (let i = 0; i < r + 2; i++) { const w = Math.round(Math.sqrt(1 - ((r + 2 - i) / (r + 2.5)) ** 2) * r); p(tint(c, 0.25 - i * 0.03), x - w, 22 - r + i, w * 2, 1); } p(GOLD, 15, 7, 2, 6); p(GOLD, 2, 23, 28, 1);
    for (const [x, y] of [[6, 27], [25, 27], [14, 14], [18, 15]]) p(f.lit ? LAMP : '#e8f4f6', x, y, 1, 1);
  }],
  streetlamp: [16, 32, (p, g, f) => { p('#0003', 4, 30, 8, 2); p(IRON, 5, 27, 6, 4); lampPost(p, f, 6, 9, 19); p(IRON, 3, 14, 10, 1); }],
  bank: [32, 52, (p, g, f) => {
    for (let i = 0; i < 3; i++) p(tint('#bdb39c', 0.1 - i * 0.1), 2 - i, 43 + i * 3, 28 + i * 2, 3); stones(p, 4, 22, 24, 21, '#e0d5ba', 5); columns(p, [4, 10, 19, 25], 22, 21); p(DARK, 14, 29, 4, 14); p('#8a6a34', 14, 29, 4, 14); p(GOLD, 16, 36, 1, 2);
    for (let i = 0; i < 11; i++) { const w = 4 + i * 2.6; p(tint('#e8dcc0', 0.1 - i * 0.02), 16 - (w >> 1), 10 + i, w, 1); } p('#fff7e0', 1, 21, 30, 1); disc(p, 16, 17, 3, GOLD); p('#8a6a1e', 16, 15, 1, 5); p(f.lit ? LAMP : DARK, 7, 27, 2, 6); p(f.lit ? LAMP : DARK, 23, 27, 2, 6);
  }],
  post: [32, 46, (p, g, f) => {
    base(p, 1, 41, 30); plaster(p, 2, 21, 28, 21, '#e0cf9c'); beam(p, 2, 30, 28); post(p, 2, 21, 20); post(p, 28, 21, 20); door(p, 5, 30, 7, 11, '#3f6d86'); window(p, f, 17, 23, 9, 5); p('#b8322a', 17, 33, 6, 8); p('#e2604f', 17, 33, 6, 1); p(DARK, 18, 35, 4, 1); sack(p, 24, 34);
    tiles(p, 0, 9, 32, 13, '#c8843a', 0.8); p('#f7f0dc', 11, 11, 10, 7); p('#b8322a', 11, 11, 10, 1); for (let i = 0; i < 4; i++) { p('#a89670', 12 + i, 12 + i, 1, 1); p('#a89670', 19 - i, 12 + i, 1, 1); } pennant(p, 26, 0, '#3f6d86');
  }],
  museum: [48, 54, (p, g, f) => {
    for (let i = 0; i < 3; i++) p(tint('#c6bca4', 0.1 - i * 0.09), 2 - i, 45 + i * 3, 44 + i * 2, 3);
    stones(p, 3, 22, 42, 24, '#e5dcc6', 5);
    columns(p, [5, 13, 32, 40], 22, 24, '#f4ecda');
    door(p, 20, 31, 8, 15, '#4b3420'); p(GOLD, 19, 29, 10, 2);
    window(p, f, 9, 27, 3, 8); window(p, f, 36, 27, 3, 8);
    // Üçgen alınlık ve cam kubbe
    for (let i = 0; i < 10; i++) { const w = 10 + i * 3.6; p(tint('#dcd0b4', 0.12 - i * 0.02), 24 - (w >> 1), 12 + i, w, 1); }
    p(GOLD, 2, 22, 44, 1);
    for (let i = 0; i < 9; i++) { const w = Math.round(Math.sqrt(1 - ((8 - i) / 9) ** 2) * 11); p(tint(f.lit ? '#93c8d8' : '#58869a', 0.25 - i * 0.04), 24 - w, 4 + i, w * 2, 1); }
    p(GOLD, 23, 1, 2, 4); disc(p, 24, 17, 3, GOLD);
    if (f.lit) { p(LAMP, 18, 34, 2, 3); p(LAMP, 28, 34, 2, 3); }
  }],
  // ---------- ev sınıfları ----------
  home2: [32, 44, (p, g, f) => {
    base(p, 1, 39, 30); brick(p, 2, 20, 28, 20, '#b8694c'); p('#e6ddc8', 2, 29, 28, 1); window(p, f, 5, 22); window(p, f, 14, 22); window(p, f, 23, 22); window(p, f, 5, 32); window(p, f, 23, 32); door(p, 13, 30, 6, 9, '#3f5d3a'); p(GOLD, 17, 35, 1, 1);
    tiles(p, 0, 8, 32, 12, '#5f6f86', 0.8); chimney(p, 23, 0, 12, '#9a5a48'); for (const x of [4, 22]) { p('#5b3b24', x, 39, 6, 2); p('#d9503a', x + 1, 38, 2, 1); p('#f0d060', x + 3, 38, 2, 1); }
  }],
  home3: [32, 54, (p, g, f) => {
    base(p, 1, 49, 30); plaster(p, 2, 19, 28, 31, '#e6d4b0'); p('#c9b288', 2, 29, 28, 1); p('#c9b288', 2, 39, 28, 1); for (const y of [21, 31]) for (const x of [5, 14, 23]) window(p, f, x, y); window(p, f, 5, 42, 4, 5); window(p, f, 23, 42, 4, 5); door(p, 12, 40, 7, 9, '#6d2f28');
    p(IRON, 11, 37, 10, 1); for (let x = 11; x < 21; x += 2) p(IRON, x, 34, 1, 3); tiles(p, 0, 6, 32, 13, '#a8412f', 0.55); for (const x of [7, 20]) { p('#e6d4b0', x, 9, 6, 7); p(f.lit ? LAMP : '#5f7f92', x + 1, 11, 4, 4); p('#7a2f24', x - 1, 7, 8, 2); } p(GOLD, 0, 18, 32, 1); bush(p, 2, 46); bush(p, 25, 46);
  }],
  home4: [32, 70, (p, g, f) => {
    base(p, 1, 65, 30); stones(p, 2, 14, 28, 52, '#b9c0c4', 5); for (const x of [2, 10, 20, 28]) p('#d8dee0', x, 14, 2, 52); for (let y = 18; y < 54; y += 9) { for (const x of [5, 13, 23]) { p(f.lit && (x + y) % 4 ? LAMP : GLASS, x, y, 5, 6); p('#ffffff', x, y, 1, 6); } p('#8d979d', 2, y + 7, 28, 1); }
    p('#4b6f7f', 2, 55, 28, 2); door(p, 12, 57, 8, 8, '#2f4a5a'); p(f.lit ? LAMP : GLASS, 4, 58, 6, 6); p(f.lit ? LAMP : GLASS, 22, 58, 6, 6); p('#8d979d', 0, 11, 32, 3); p('#d8dee0', 0, 11, 32, 1); p('#7a858c', 6, 5, 8, 6); p(IRON, 23, 2, 1, 9); p(IRON, 21, 4, 5, 1); bush(p, 17, 8);
  }],
};
export const CITY_FLAT = ['park', 'streetlamp'];
