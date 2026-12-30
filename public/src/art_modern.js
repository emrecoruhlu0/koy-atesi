// Sanayi ve Modern Çağ binalarının ve araçlarının çizimleri. Işık sol üstten.
import { tint, parts } from './art.js';
const { rnd, plaster, stones, planks, tiles, base, door, bush } = parts;
const DARK = '#2a1c13', LAMP = '#ffd57a', IRON = '#4a4540', STEEL = '#9da2aa', GOLD = '#e2c05a', GLASS = '#a9cfdd', CON = '#b7b4ab';
const disc = (p, cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + 0.6)); p(c, cx - w, cy + y, w * 2 + 1, 1); } };
const brick = (p, x, y, w, h, c = '#9a4f3a') => { p(c, x, y, w, h); for (let j = 0; j < h; j += 3) { p(tint(c, -0.18), x, y + j + 2, w, 1); for (let i = (j / 3) % 2 ? 2 : 5; i < w; i += 6) p(tint(c, -0.18), x + i, y + j, 1, 2); } p(tint(c, 0.2), x, y, 1, h); p(tint(c, -0.3), x + w - 1, y, 1, h); };
const concrete = (p, x, y, w, h, c = CON) => { p(c, x, y, w, h); p(tint(c, 0.25), x, y, 1, h); p(tint(c, 0.3), x, y, w, 1); p(tint(c, -0.25), x + w - 1, y, 1, h); };
const win = (p, f, x, y, w = 4, h = 5, on = true) => { p(tint(CON, -0.45), x - 1, y - 1, w + 2, h + 2); p(f.lit && on ? LAMP : '#5f8296', x, y, w, h); p(f.lit && on ? '#fff0b8' : GLASS, x, y, w, 1); p(f.lit && on ? '#fff0b8' : GLASS, x, y, 1, h); };
const stack = (p, x, y, h, w = 6, c = '#8f4a38') => { brick(p, x, y, w, h, c); p('#d8d0c0', x, y + 3, w, 2); p(tint(c, -0.4), x - 1, y, w + 2, 2); p(DARK, x + 1, y, w - 2, 1); };
const mast = (p, x, y, h) => { for (let i = 0; i < h; i += 4) { const w = 1 + Math.floor((i / h) * 7); p('#c0453a', x - w, y + i, 1, 4); p('#7e2a24', x + w, y + i, 1, 4); p(i % 8 ? '#d9d4c8' : '#c0453a', x - w, y + i, w * 2 + 1, 1); } };
const snowTop = (p, f, x, y, w) => { if (f.snow) p('#f4f8fa', x, y, w, 2); };

export const MODERN_ART = {
  powerplant: [48, 78, (p, g, f) => {
    base(p, 1, 73, 46); stack(p, 6, 2, 46, 8); stack(p, 20, 10, 38, 7); brick(p, 2, 40, 30, 34); for (let x = 5; x < 30; x += 8) { win(p, f, x, 46, 4, 9); win(p, f, x, 60, 4, 6); } p('#6a6560', 1, 38, 32, 3); snowTop(p, f, 1, 37, 32);
    for (let i = 0; i < 36; i++) { const w = 13 - Math.round(Math.sin((i / 36) * 3) * 3); p(tint(CON, 0.12), 39 - (w >> 1), 38 + i, 3, 1); p(CON, 42 - (w >> 1), 38 + i, w - 5, 1); p(tint(CON, -0.25), 39 + (w >> 1) - 2, 38 + i, 2, 1); } p(DARK, 34, 38, 11, 1); p(GOLD, 14, 68, 3, 3); door(p, 21, 63, 7, 10, '#4a4540');
  }],
  factory: [48, 56, (p, g, f) => {
    base(p, 1, 51, 46); stack(p, 37, 1, 34, 7); brick(p, 2, 28, 44, 24, '#a5604a'); for (let k = 0; k < 3; k++) { const x = 2 + k * 12; for (let i = 0; i < 10; i++) p(tint('#5b6470', 0.1), x, 28 - i, 12 - Math.round(i * 1.2), 1); p(f.lit ? LAMP : GLASS, x, 19, 2, 9); if (f.snow) p('#f4f8fa', x + 2, 21, 5, 1); }
    for (let x = 6; x < 34; x += 9) { win(p, f, x, 32, 6, 5); } p(DARK, 5, 41, 14, 11); planks(p, 6, 42, 12, 10, '#6a7078'); p(STEEL, 6, 45, 12, 1); p(STEEL, 6, 49, 12, 1); win(p, f, 24, 42, 5, 5); disc(p, 38, 43, 4, GOLD); disc(p, 38, 43, 2, '#8a6a1e');
  }],
  university: [48, 70, (p, g, f) => {
    for (let i = 0; i < 3; i++) p(tint('#cdbf9f', 0.1 - i * 0.1), 3 - i, 61 + i * 3, 42 + i * 2, 3); stones(p, 3, 32, 42, 30, '#d8c69c', 6); for (const x of [6, 12, 33, 39]) { win(p, f, x, 38, 3, 6); win(p, f, x, 50, 3, 6); }
    for (const x of [17, 22, 27, 31]) { p('#f4ecd8', x, 38, 2, 23); p('#ffffff', x, 38, 1, 23); } for (let i = 0; i < 8; i++) p(tint('#e8dcc0', -i * 0.02), 24 - 2 * i - 1, 29 + i, i * 4 + 2, 1); p(DARK, 23, 48, 4, 13); p('#7a4a2c', 23, 49, 4, 12);
    tiles(p, 1, 24, 14, 9, '#8f3a30', 0.5); tiles(p, 33, 24, 14, 9, '#8f3a30', 0.5); stones(p, 19, 16, 10, 13, '#e0d2ac', 3); for (let i = 0; i < 9; i++) { const w = Math.round(Math.sqrt(1 - ((9 - i) / 9.5) ** 2) * 7); p(tint('#5f97a0', 0.2 - i * 0.03), 24 - w, 7 + i, w * 2, 1); } p(GOLD, 23, 1, 2, 7); p(f.lit ? LAMP : DARK, 23, 20, 3, 5);
  }],
  hospital: [48, 58, (p, g, f) => {
    base(p, 1, 53, 46); concrete(p, 2, 18, 44, 36, '#e4e6e2'); p('#7fb0b8', 2, 34, 44, 2); for (const y of [23, 39]) for (const x of [6, 13, 31, 38]) win(p, f, x, y, 4, 7); concrete(p, 18, 10, 12, 44, '#f2f3ef'); p('#c0392f', 22, 14, 4, 12); p('#c0392f', 18, 18, 12, 4); win(p, f, 21, 30, 6, 5); p(f.lit ? LAMP : GLASS, 20, 43, 8, 11); p('#4b6f7f', 24, 43, 1, 11); p('#c0392f', 17, 40, 14, 2); p('#9aa2a2', 1, 16, 17, 2); p('#9aa2a2', 30, 16, 17, 2); snowTop(p, f, 2, 15, 16); snowTop(p, f, 30, 15, 16);
  }],
  apartment: [48, 86, (p, g, f) => {
    base(p, 1, 81, 46); concrete(p, 3, 12, 42, 70, '#c9a27e'); for (let k = 0; k < 6; k++) { const y = 17 + k * 10; p('#e8dcc4', 3, y + 7, 42, 1); for (const [i, x] of [6, 14, 30, 38].entries()) { win(p, f, x, y, 4, 5, (k * 3 + i) % 4); if (i % 3 === 0) { p(IRON, x - 1, y + 6, 6, 1); p('#6a8f4a', x, y + 5, 2, 1); } } }
    concrete(p, 21, 8, 6, 74, '#b58a66'); for (let k = 0; k < 6; k++) p(f.lit ? LAMP : '#5f8296', 23, 18 + k * 10, 2, 4); p('#6d2f28', 19, 70, 10, 2); door(p, 21, 72, 6, 9, '#4a5a6a'); p('#8a6448', 2, 10, 44, 3); p('#7a858c', 7, 4, 9, 7); p('#9aa6ac', 7, 4, 9, 1); p(IRON, 37, 2, 1, 9); p(IRON, 35, 3, 5, 1); snowTop(p, f, 2, 9, 44); bush(p, 4, 78); bush(p, 39, 78);
  }],
  precinct: [32, 48, (p, g, f) => {
    base(p, 1, 43, 30); brick(p, 2, 18, 28, 26, '#7a6a72'); concrete(p, 11, 14, 10, 30, '#c9cdd0'); win(p, f, 5, 22, 3, 6); win(p, f, 24, 22, 3, 6); win(p, f, 5, 33, 3, 5); win(p, f, 24, 33, 3, 5); door(p, 13, 33, 6, 10, '#2f4a6a'); disc(p, 16, 23, 3, GOLD); p('#2f4a6a', 15, 22, 3, 3); p('#4b5560', 1, 15, 30, 3); snowTop(p, f, 1, 14, 30); p(f.lit ? '#8fc0ff' : '#4a78b8', 14, 9, 4, 5); p('#cfe4ff', 14, 9, 1, 4); p(IRON, 13, 13, 6, 1);
  }],
  newsroom: [32, 50, (p, g, f) => {
    base(p, 1, 45, 30); plaster(p, 2, 16, 28, 30, '#d9cfb8'); for (const x of [5, 14, 23]) { win(p, f, x, 28, 4, 5); } p('#f4efe0', 4, 17, 24, 8); p('#2a2622', 5, 18, 22, 2); for (const y of [21, 23]) for (const x of [5, 13, 21]) p('#8a857a', x, y, 6, 1); door(p, 6, 36, 6, 9, '#5d3d22'); win(p, f, 16, 37, 10, 6); p('#f4efe0', 18, 40, 3, 3); p('#f4efe0', 22, 39, 3, 4); p('#5a5048', 0, 12, 32, 4); p('#7a6e62', 0, 12, 32, 1); snowTop(p, f, 0, 11, 32); p('#7a858c', 22, 5, 6, 7);
  }],
  solar: [48, 40, (p, g, f) => {
    p('#0003', 2, 36, 44, 3); for (const y of [4, 22]) for (const x of [2, 18, 34]) { p(IRON, x + 5, y + 10, 2, 7); for (let i = 0; i < 11; i++) { p(f.snow && i < 3 ? '#eef4f7' : '#234a78', x + 1 - (i >> 3), y + i, 12, 1); } p('#7fb0e0', x + 1, y, 12, 1); for (const a of [4, 8]) p('#6f9ccc', x + a, y, 1, 11); p('#6f9ccc', x, y + 5, 13, 1); p('#a9d4f4', x + 2, y + 1, 2, 3); p(STEEL, x, y + 11, 13, 1); }
  }],
  sunlamp: [32, 70, (p, g, f) => {
    base(p, 4, 65, 24); concrete(p, 6, 54, 20, 12, '#c4c0b4'); for (let i = 0; i < 34; i++) { const w = 6 + (i >> 3); p('#8f98a0', 16 - w / 2, 20 + i, w, 1); p('#c9d2d8', 16 - w / 2, 20 + i, 1, 1); } p(GOLD, 9, 30, 14, 2); p(GOLD, 8, 44, 16, 2); disc(p, 16, 11, 10, '#d08a2c'); disc(p, 16, 11, 8, '#ffc94a'); disc(p, 15, 10, 5, '#fff0a8'); p('#ffffff', 12, 7, 2, 2); for (const [x, y] of [[2, 11], [28, 11], [15, 0]]) p(GOLD, x, y, 3, 2); door(p, 13, 57, 6, 8, '#4a5a6a');
  }],
  howitzer: [32, 52, (p, g, f) => {
    base(p, 1, 47, 30); concrete(p, 2, 28, 28, 20, '#9a978e'); for (const x of [4, 12, 20]) p('#7f7c74', x, 30, 5, 3); p('#6a675f', 2, 38, 28, 1); door(p, 13, 39, 6, 9, '#4a4540'); p('#5a6048', 6, 20, 20, 9); p('#7a8260', 6, 20, 20, 2); for (let i = 0; i < 20; i++) { p('#3f4438', 14 + (i >> 1), 20 - i, 6, 2); p('#6a7260', 14 + (i >> 1), 20 - i, 2, 1); } p('#2a2c26', 23, 0, 7, 3); disc(p, 9, 26, 3, IRON); disc(p, 23, 26, 3, IRON); p('#b8322a', 4, 41, 5, 4); p('#b8322a', 23, 41, 5, 4);
  }],
  coldstore: [32, 44, (p, g, f) => {
    base(p, 1, 39, 30); concrete(p, 2, 14, 28, 26, '#dfe8ec'); for (let x = 5; x < 30; x += 4) p('#c3d0d6', x, 15, 1, 24); p('#4a93ad', 2, 20, 28, 3); p(IRON, 8, 26, 16, 14); concrete(p, 9, 27, 14, 13, '#b9c6cc'); p(IRON, 20, 32, 1, 4); p('#ffffff', 14, 6, 1, 9); p('#ffffff', 10, 10, 9, 1); p('#ffffff', 11, 7, 1, 1); p('#ffffff', 17, 7, 1, 1); p('#ffffff', 11, 13, 1, 1); p('#ffffff', 17, 13, 1, 1); p('#7a858c', 21, 8, 8, 6); p('#5a646a', 23, 9, 4, 4); p('#aeb9be', 1, 12, 30, 2); snowTop(p, f, 1, 11, 18);
  }],
  cinema: [48, 50, (p, g, f) => {
    base(p, 1, 45, 46); concrete(p, 2, 12, 44, 34, '#7a3f58'); concrete(p, 19, 2, 10, 24, '#a84f6a'); for (const [i, y] of [4, 9, 14].entries()) p(f.lit ? LAMP : '#f0d8b0', 22, y, 4, 3); p('#f4efe0', 4, 28, 40, 7); p('#2a2622', 7, 30, 14, 3); p('#2a2622', 25, 30, 16, 3); for (let x = 4; x < 44; x += 3) { p(f.lit && x % 2 ? '#fff0b8' : GOLD, x, 27, 1, 1); p(f.lit && x % 2 ? GOLD : '#c9a94e', x, 35, 1, 1); }
    p(f.lit ? LAMP : GLASS, 17, 37, 14, 9); p('#4a2a38', 24, 37, 1, 9); for (const x of [5, 36]) { p('#e8dcc4', x, 37, 7, 7); p(x > 9 ? '#4a78a8' : '#c0653a', x + 1, 38, 5, 5); } p('#5a2c40', 1, 10, 18, 3); p('#5a2c40', 29, 10, 18, 3); snowTop(p, f, 1, 9, 17); snowTop(p, f, 30, 9, 17);
  }],
  radio: [32, 92, (p, g, f) => { base(p, 1, 87, 30); mast(p, 16, 4, 64); p(f.lit ? '#ff6a5a' : '#c0392f', 15, 0, 3, 4); concrete(p, 5, 68, 22, 20, '#d0c8b4'); win(p, f, 8, 73, 5, 5); win(p, f, 20, 73, 4, 5); door(p, 14, 78, 5, 9, '#3f5d6a'); p('#8a5a44', 3, 65, 26, 4); snowTop(p, f, 3, 64, 26); disc(p, 26, 61, 3, '#e8ecee'); p(IRON, 26, 60, 2, 5); }],
  skyscraper: [48, 134, (p, g, f) => {
    base(p, 1, 129, 46); const tower = (x, y, w, h, c) => { concrete(p, x, y, w, h, c); for (let j = y + 3; j < y + h - 4; j += 6) for (let i = x + 2; i < x + w - 4; i += 5) { const on = f.lit && (i * 7 + j * 3) % 5 > 1; p(on ? LAMP : '#6f9db4', i, j, 3, 4); p(on ? '#fff0b8' : '#bfe0ea', i, j, 1, 4); } };
    tower(3, 58, 42, 72, '#7f93a0'); tower(9, 30, 30, 32, '#8ba0ad'); tower(15, 12, 18, 20, '#99aeba'); p(STEEL, 23, 0, 2, 12); p(f.lit ? '#ff6a5a' : '#c0392f', 23, 0, 2, 2); for (const [x, y, w] of [[3, 57, 42], [9, 29, 30], [15, 11, 18]]) { p('#d5e0e4', x, y, w, 1); snowTop(p, f, x, y - 1, w); } p('#4a5a64', 3, 117, 42, 2); p(f.lit ? LAMP : GLASS, 17, 119, 14, 11); p('#4a5a64', 24, 119, 1, 11); p(GOLD, 16, 116, 16, 2);
  }],
  institute: [48, 66, (p, g, f) => {
    base(p, 1, 61, 46); concrete(p, 2, 30, 44, 32, '#d8e0e4'); concrete(p, 14, 22, 20, 40, '#e9eff2');
    for (let i = 0; i < 11; i++) { const w = Math.round(Math.sqrt(1 - ((11 - i) / 11.5) ** 2) * 10); p(tint('#5ba4b8', 0.2 - i * 0.03), 24 - w, 11 + i, w * 2, 1); }
    p('#8be9ff', 17, 16, 14, 2); p(GOLD, 23, 2, 2, 10); disc(p, 24, 4, 2, f.lit ? '#8be9ff' : '#4a93ad');
    for (const x of [5, 10, 34, 39]) { win(p, f, x, 36, 3, 7); win(p, f, x, 48, 3, 7); }
    p(f.lit ? '#a6f4ff' : GLASS, 18, 28, 12, 8); p('#4b6f7f', 24, 28, 1, 8);
    p(f.lit ? LAMP : GLASS, 19, 48, 10, 13); p('#4b6f7f', 24, 48, 1, 13);
    p('#4a93ad', 2, 28, 13, 2); p('#4a93ad', 33, 28, 13, 2); snowTop(p, f, 2, 27, 12); snowTop(p, f, 34, 27, 12);
  }],
  autohub: [48, 60, (p, g, f) => {
    base(p, 1, 55, 46); concrete(p, 2, 22, 44, 34, '#6b7780'); concrete(p, 10, 14, 28, 42, '#8b99a3');
    // Çatı röle antenleri ve yeşil-cam kontrol kuşağı
    p(STEEL, 15, 3, 2, 12); p(STEEL, 31, 5, 2, 10);
    disc(p, 16, 4, 2, f.lit ? '#6ef0c8' : '#3d8f7a'); disc(p, 32, 6, 2, f.lit ? '#ffd56a' : '#b89440');
    p('#2c3a42', 13, 18, 22, 8);
    for (let x = 15; x < 33; x += 4) p(f.lit ? '#6ef0c8' : '#4a8f82', x, 20, 2, 4);
    for (const x of [5, 39]) { win(p, f, x, 28, 4, 7); win(p, f, x, 40, 4, 7); }
    p(f.lit ? '#9ef7db' : GLASS, 18, 34, 12, 6);
    door(p, 20, 44, 8, 11, '#2f454d'); p(GOLD, 18, 42, 12, 2);
    snowTop(p, f, 10, 13, 28);
  }],
  starport: [48, 86, (p, g, f) => {
    base(p, 1, 81, 46); concrete(p, 2, 62, 44, 20, '#6e777d'); concrete(p, 5, 58, 38, 6, '#94a0a8');
    // Çelik fırlatma iskelesi (sol kule)
    for (let y = 14; y < 60; y += 6) { p('#a84232', 7, y, 8, 2); p('#c95842', 7, y, 2, 6); p('#c95842', 13, y, 2, 6); }
    p('#7a8790', 14, 24, 9, 2); p('#7a8790', 14, 40, 9, 2);
    // Stratosfer roketi (fildişi gövde, altın burun, kanatçıklar)
    p('#e6eef2', 23, 18, 8, 40); p('#c2cfd6', 29, 18, 2, 40);
    p(GOLD, 24, 12, 6, 6); p('#fff0b8', 25, 8, 4, 4); p('#ff6a4a', 26, 5, 2, 3);
    p('#325c78', 23, 28, 8, 4); p('#c43e2d', 23, 44, 8, 3);
    p('#424a50', 20, 52, 3, 7); p('#424a50', 31, 52, 3, 7);
    p(f.lit ? '#ffd978' : '#7a6840', 24, 58, 6, 2);
    // Kontrol binası ve fırlatma ışıkları
    concrete(p, 35, 48, 10, 14, '#8896a0'); win(p, f, 37, 51, 6, 5);
    disc(p, 11, 12, 2, f.lit ? '#8be9ff' : '#4a8599');
    disc(p, 40, 45, 2, f.lit ? '#ffd56a' : '#b89440');
    snowTop(p, f, 35, 47, 10);
  }],
  lorry: [30, 22, (p, g, f) => { p('#7a5230', 1, 4, 17, 12); planks(p, 2, 5, 15, 10, '#a87843'); p('#8a6a34', 2, 2, 14, 3); p('#3f6d86', 18, 6, 10, 10); p('#5f93ae', 18, 6, 10, 1); p(f.lit ? LAMP : GLASS, 21, 8, 5, 4); p(IRON, 1, 16, 28, 2); p(f.lit ? '#fff0b8' : GOLD, 28, 13, 1, 2); for (const x of [6, 23]) { disc(p, x, 18, 3, '#1c1a18'); p(STEEL, x, 18, 1, 1); } }],
  lorryV: [16, 26, (p, g, f) => { p('#7a5230', 2, 2, 12, 14); planks(p, 3, 3, 10, 12, '#a87843'); p('#3f6d86', 2, 15, 12, 8); p(f.lit ? LAMP : GLASS, 4, 16, 8, 3); p(f.lit ? '#fff0b8' : GOLD, 3, 21, 2, 1); p(f.lit ? '#fff0b8' : GOLD, 11, 21, 2, 1); p('#1c1a18', 1, 20, 2, 5); p('#1c1a18', 13, 20, 2, 5); }],
};
export const MODERN_FLAT = ['solar'];
