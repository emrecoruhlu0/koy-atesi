// İcatlar, büyücüler, göçebeler ve kervanların çizimleri. Parçalar art.js'ten gelir, ışık sol üstten.
import { tint, parts } from './art.js';
const { chimney, rnd, plaster, post, beam, stones, planks, tiles, thatch, pane, door, base, barrel, crate, sack } = parts;
const DARK = '#2a1c13', LAMP = '#ffd57a', PALE = '#fff0b8', GOLD = '#e2c05a', IRON = '#4a4540', STEEL = '#9da2aa', SHINE = '#d5d9df', WOOD = '#8f6236';

const disc = (p, cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + 0.6)); p(c, cx - w, cy + y, w * 2 + 1, 1); } };
const gear = (p, cx, cy, r, c = '#b8863f') => { for (let a = 0; a < 8; a++) p(tint(c, -0.15), cx + Math.round(Math.cos(a * 0.785) * (r + 1)) - 1, cy + Math.round(Math.sin(a * 0.785) * (r + 1)) - 1, 2, 2); disc(p, cx, cy, r, c); disc(p, cx, cy, Math.max(1, r - 2), tint(c, 0.2)); p(DARK, cx, cy, 1, 1); };

/** İcadın gövdesi: biçimine göre. Tepe noktasını döndürür (iş başlığı oraya oturur). */
const BODY = {
  arm: (p) => { for (let i = 0; i < 20; i++) { p(WOOD, 6 + (i >> 1), 38 - i, 3, 1); p(tint(WOOD, 0.25), 6 + (i >> 1), 38 - i, 1, 1); p(tint(WOOD, -0.2), 24 - (i >> 1), 38 - i, 3, 1); } beam(p, 9, 30, 15); for (let i = 0; i < 14; i++) p('#a9783f', 14 + (i >> 1), 20 - i, 3, 2); p(IRON, 14, 19, 5, 3); return [20, 7]; },
  wheel: (p) => { disc(p, 16, 25, 12, '#6b4526'); disc(p, 16, 25, 10, '#a9783f'); disc(p, 16, 25, 8, '#4a3220'); for (let a = 0; a < 4; a++) for (let i = -9; i < 10; i++) p('#c79a5e', 16 + Math.round(Math.cos(a * 0.785) * i), 25 + Math.round(Math.sin(a * 0.785) * i), 1, 1); disc(p, 16, 25, 2, IRON); post(p, 15, 27, 13, 3); return [16, 12]; },
  dome: (p) => { stones(p, 4, 29, 24, 11, '#a39d91', 3); for (let i = 0; i < 14; i++) { const w = Math.round(Math.sqrt(1 - ((14 - i) / 14.5) ** 2) * 13); p(i % 4 === 3 ? '#8a5a34' : '#b87a45', 16 - w, 15 + i, w * 2, 1); p('#e0a86a', 16 - w + 2, 15 + i, 3, 1); p('#7a4a28', 15 + w - 2, 15 + i, 3, 1); } p(DARK, 12, 32, 8, 8); p('#6d4526', 13, 33, 6, 7); return [16, 14]; },
  mast: (p) => { for (const [x, y] of [[8, 34], [22, 34]]) for (let i = 0; i < 6; i++) p(WOOD, x + (x < 16 ? i : -i), y - i + 4, 2, 2); post(p, 15, 9, 31, 3); for (let y = 14; y < 36; y += 6) { p('#c9b184', 13, y, 7, 1); } p('#d9cfae', 6, 20, 1, 18); p('#d9cfae', 26, 20, 1, 18); return [16, 9]; },
  drum: (p) => { p('#8a4434', 5, 20, 22, 18); p('#b0604a', 6, 20, 4, 18); p('#6a3024', 23, 20, 4, 18); for (let x = 5; x < 27; x += 5) for (let i = 0; i < 9; i++) p('#e8d8b0', x + (i >> 1), 22 + i * 1.6, 1, 2); p('#efe3c4', 5, 17, 22, 5); p('#fffaf0', 7, 17, 12, 1); p(GOLD, 4, 21, 24, 1); p(GOLD, 4, 37, 24, 1); return [16, 17]; },
  statue: (p) => { stones(p, 6, 32, 20, 8, '#8d8980', 2); p('#a9a59a', 9, 14, 14, 19); p('#c9c5ba', 9, 14, 4, 17); p('#7f7b72', 20, 14, 3, 19); p('#6a665e', 11, 19, 3, 2); p('#6a665e', 18, 19, 3, 2); p('#e2604f', 12, 19, 1, 1); p('#e2604f', 19, 19, 1, 1); p('#8d8980', 15, 20, 2, 5); p('#5f5b54', 12, 27, 8, 2); p('#a9a59a', 6, 24, 3, 8); p('#7f7b72', 23, 24, 3, 8); return [16, 13]; },
};
/** Gücün kaynağı: gövdenin yanında. */
const FUEL = {
  water: (p) => { barrel(p, 1, 32); p('#3f7f95', 24, 33, 7, 6); p('#8fd0e6', 24, 33, 7, 1); p('#bfe9f5', 25, 34, 2, 3); p(IRON, 6, 34, 18, 1); },
  wind: (p) => { post(p, 26, 14, 25, 2); for (const [x, y, w, h] of [[23, 3, 4, 10], [28, 13, 4, 8], [27, 6, 5, 4], [21, 14, 5, 4]]) { p('#dfe9ec', x, y, w, h); p('#ffffff', x, y, 1, h); p('#9fb4bb', x + w - 1, y, 1, h); } p(IRON, 26, 12, 3, 3); },
  beast: (p) => { p('#0003', 21, 40, 11, 1); p('#6b4a2c', 20, 37, 12, 3); for (let x = 20; x < 32; x += 3) p('#a97b47', x, 37, 2, 1); p('#e9e4d6', 22, 30, 7, 5); p('#fffaf0', 23, 29, 5, 2); p('#3b3128', 23, 35, 1, 2); p('#3b3128', 27, 35, 1, 2); p('#4a4038', 28, 30, 3, 3); },
  mana: (p) => { for (const [x, y, h] of [[24, 26, 12], [28, 30, 8], [2, 30, 8]]) { p('#2f7f80', x, y, 4, h); p('#7fe0d6', x, y, 2, h); p('#e6fffb', x, y + 1, 1, h - 4); p('#7fe0d6', x + 1, y - 2, 2, 2); } },
  fire: (p) => { stones(p, 22, 28, 9, 11, '#7a6a5c', 5); p(DARK, 24, 32, 5, 5); p('#e2571f', 24, 34, 5, 3); p('#ffd873', 25, 35, 3, 2); p('#5a5048', 25, 19, 4, 9); p('#8a7a6c', 25, 19, 1, 9); p('#9a948a80', 26, 15, 3, 3); },
  spring: (p) => { for (let y = 24; y < 38; y += 3) { p(STEEL, 24, y, 6, 1); p(SHINE, 24, y, 2, 1); p('#70757d', 29, y + 1, 1, 1); p('#70757d', 24, y + 2, 1, 1); } p(IRON, 23, 22, 8, 2); p(IRON, 23, 38, 8, 2); },
  sun: (p) => { post(p, 26, 28, 11, 2); disc(p, 27, 22, 5, '#b57f1e'); disc(p, 27, 22, 4, '#f7cf62'); p('#fff6cf', 24, 19, 3, 3); for (const [x, y] of [[27, 15], [20, 22], [27, 29], [22, 17]]) p('#f7cf62', x, y, 1, 1); },
};
/** Yaptığı iş: tepedeki başlık. (x, y) tabanının ortası. */
const HEAD = {
  throw: (p, x, y) => { p(WOOD, x - 5, y - 1, 10, 2); p('#8d8980', x + 1, y - 5, 5, 4); p('#c9c5ba', x + 2, y - 5, 2, 1); p('#c9b184', x - 5, y - 3, 6, 1); },
  push: (p, x, y) => { p('#8a4f2c', x - 6, y - 5, 6, 6); p('#b06a3c', x - 6, y - 5, 6, 1); p(STEEL, x, y - 4, 3, 4); p(SHINE, x + 3, y - 6, 3, 8); p('#70757d', x + 5, y - 5, 1, 6); },
  light: (p, x, y, f) => { p(IRON, x - 4, y - 8, 9, 1); p(f.lit ? '#ffcf5e' : '#e8cf8a', x - 3, y - 7, 7, 6); p(f.lit ? '#fffbe0' : '#fff6d8', x - 1, y - 6, 3, 4); p(IRON, x - 4, y - 1, 9, 2); p(IRON, x - 1, y - 10, 3, 2); },
  haul: (p, x, y) => { p(IRON, x + 5, y - 2, 1, 4); p(IRON, x - 6, y - 2, 12, 1); crate(p, x - 5, y - 8); sack(p, x + 1, y - 9); },
  water: (p, x, y) => { p(STEEL, x - 1, y - 6, 3, 7); p(STEEL, x - 6, y - 7, 13, 2); p(SHINE, x - 6, y - 7, 13, 1); for (const [a, b] of [[-6, -4], [6, -4], [-7, -1], [7, 0], [-5, 1]]) p('#8fd8ea', x + a, y + b, 1, 2); },
  spin: (p, x, y) => { gear(p, x - 3, y - 3, 4); gear(p, x + 5, y - 5, 3, STEEL); },
  heal: (p, x, y) => { p('#6b4a2c', x - 5, y - 3, 11, 4); p('#9ccf60', x - 4, y - 4, 9, 2); p('#e6f7d0', x - 3, y - 4, 3, 1); p('#fff', x - 1, y - 10, 2, 5); p('#fff', x - 3, y - 8, 6, 2); p('#d8f0c080', x + 3, y - 9, 2, 3); },
  ring: (p, x, y) => { p(WOOD, x - 6, y - 9, 13, 2); p(WOOD, x - 6, y - 8, 2, 9); p(WOOD, x + 5, y - 8, 2, 9); p('#b57f1e', x - 3, y - 6, 7, 5); p('#f7cf62', x - 2, y - 7, 4, 5); p('#b57f1e', x - 4, y - 2, 9, 2); p(DARK, x, y, 1, 1); },
  dig: (p, x, y) => { for (let i = 0; i < 9; i++) { const w = Math.max(1, 5 - (i >> 1)); p(i % 2 ? STEEL : SHINE, x - (w >> 1) - 4, y - 5 + i, w, 1); } p(IRON, x - 8, y - 8, 9, 3); p(WOOD, x + 1, y - 7, 6, 2); p('#8d8980', x + 3, y - 1, 3, 2); },
  mend: (p, x, y) => { p(WOOD, x, y - 5, 2, 7); p(STEEL, x - 4, y - 9, 10, 4); p(SHINE, x - 4, y - 9, 10, 1); p('#70757d', x + 5, y - 8, 1, 3); },
  play: (p, x, y) => { p('#b57f1e', x - 5, y - 3, 7, 2); p('#f7cf62', x + 1, y - 6, 3, 8); p('#fff0b0', x + 1, y - 6, 1, 8); p('#b57f1e', x + 4, y - 7, 2, 10); p('#2a1c13', x - 5, y - 9, 1, 4); p('#2a1c13', x - 6, y - 5, 2, 1); p('#2a1c13', x - 4, y - 9, 2, 1); },
};
function device(p, g, f) {
  const [acts, power, form] = (f.mat ?? 'throw.spring.arm').split('.'), list = acts.split('+');
  p('#0003', 1, 40, 30, 3); planks(p, 2, 37, 28, 4, '#7a5632', false);
  if (power === 'wind') FUEL.wind(p);
  const [x, y] = (BODY[form] ?? BODY.arm)(p); if (power !== 'wind') FUEL[power]?.(p);
  if (list[1]) { HEAD[list[0]]?.(p, x - 6, y + 1, f); HEAD[list[1]]?.(p, x + 6, y + 1, f); } else HEAD[list[0]]?.(p, x, y, f);
}

const wheel = (p, x, y, s) => { disc(p, x, y, 4, '#4a3220'); disc(p, x, y, 3, '#8a6238'); p('#4a3220', x - (s ? 3 : 0), y - (s ? 0 : 3), s ? 7 : 1, s ? 1 : 7); p(IRON, x, y, 1, 1); };
export const SAGA_ART = {
  cannon: [32, 46, (p) => {
    stones(p, 1, 22, 30, 22, '#8f8a80', 6); base(p, 0, 43, 32); p('#c9c4b8', 1, 22, 30, 1); p('#6a655c', 1, 30, 30, 1); for (const x of [0, 8, 17, 26]) stones(p, x, 16, 6, 7, '#a39d91', x + 1); p(DARK, 12, 33, 8, 11); p('#6d4526', 13, 34, 6, 10); p(IRON, 13, 37, 6, 1); p(IRON, 13, 41, 6, 1);
    p(WOOD, 7, 15, 15, 5); p(tint(WOOD, 0.25), 7, 15, 15, 1); for (let i = 0; i < 17; i++) { const y = 14 - Math.round(i * 0.45); p('#33363c', 9 + i, y - 4, 2, 8); p('#7d848e', 9 + i, y - 4, 2, 2); p('#1d1f23', 9 + i, y + 3, 2, 1); } p('#4d525a', 25, 2, 4, 10); p('#a9b0ba', 25, 2, 4, 2); p('#0c0c0e', 28, 5, 2, 4); p(GOLD, 14, 7, 2, 8); p(GOLD, 8, 9, 2, 8); wheel(p, 12, 19, 0); for (const [x, y] of [[23, 40], [27, 40], [25, 36]]) { disc(p, x, y, 2, '#33363c'); p('#8a919b', x - 1, y - 1, 1, 1); }
  }],
  greenhouse: [32, 38, (p, g, f) => {
    stones(p, 1, 30, 30, 6, '#a39d91', 3); p('#0003', 0, 36, 32, 2); p(f.lit ? '#d8e8a0' : '#a9cfd0', 2, 14, 28, 16); for (const [x, c, h] of [[4, '#5f9a3f', 8], [8, '#7fbf4a', 11], [12, '#4f8a3c', 7], [20, '#6fae44', 10], [24, '#4f8a3c', 12], [27, '#7fbf4a', 7]]) { p(c, x, 30 - h, 3, h); p(tint(c, 0.3), x, 30 - h, 1, h); p(['#e2513f', '#e8a03f', '#e2c05a'][x % 3], x + 1, 31 - h, 2, 2); }
    for (let i = 0; i < 11; i++) { p('#bfe0e0', 1 + i, 14 - i, 30 - i * 2, 1); if (i % 5 === 4) p('#eef4f0', 1 + i, 14 - i, 30 - i * 2, 1); } for (const x of [1, 8, 15, 23, 30]) p('#eef4f0', x, 14, 1, 16); for (let i = 0; i < 11; i++) { p('#eef4f0', 1 + i, 14 - i); p('#eef4f0', 30 - i, 14 - i); } p('#eef4f0', 1, 14, 30, 1); p('#eef4f0', 1, 22, 30, 1); p('#eef4f0', 11, 3, 10, 1); p('#ffffffc0', 4, 16, 1, 5); p('#ffffffc0', 18, 16, 1, 5); p('#ffffffa0', 10, 6, 6, 1); p('#6d4526', 13, 21, 7, 14); p('#cfe9ee', 14, 22, 5, 7); p(GOLD, 18, 30, 1, 1);
  }],
  engine: [32, 50, (p, g, f) => {
    chimney(p, 22, 0, 26, '#8a5a4a'); stones(p, 2, 32, 28, 14, '#7f776c', 5); base(p, 1, 46, 30); p('#7a4a30', 3, 20, 20, 14); p('#b8704a', 3, 20, 20, 3); p('#d99468', 5, 20, 12, 1); p('#5a3420', 3, 32, 20, 2); for (const x of [7, 13, 19]) { p(GOLD, x, 20, 1, 14); } for (let x = 4; x < 22; x += 3) p('#e8b890', x, 24, 1, 1); p(IRON, 9, 14, 3, 6); p('#d5d9df', 8, 13, 5, 2); disc(p, 17, 16, 3, '#d5d9df'); p('#fffaf0', 16, 14, 3, 3); p('#b8322a', 17, 15, 1, 2);
    p(DARK, 5, 36, 9, 8); p(f.lit ? '#ff9a3c' : '#8a3a1c', 6, 39, 7, 4); p(f.lit ? '#ffe08a' : '#c9602a', 8, 40, 3, 3); for (const x of [7, 9, 11]) p(IRON, x, 37, 1, 7); gear(p, 23, 36, 6, '#8d949e'); gear(p, 28, 27, 3, '#b8863f'); p(STEEL, 14, 28, 10, 2); p(SHINE, 14, 28, 10, 1);
  }],
  observatory: [32, 58, (p, g, f) => {
    stones(p, 5, 28, 22, 27, '#a39d91', 4); base(p, 4, 53, 24); p('#d6d1c5', 4, 27, 24, 2); door(p, 12, 43, 8, 11, '#4b4590'); pane(p, f, 8, 33, 4, 6); pane(p, f, 20, 33, 4, 6); for (let i = 0; i < 15; i++) { const w = Math.round(Math.sqrt(1 - ((15 - i) / 15.5) ** 2) * 14); p('#4f7f92', 16 - w, 12 + i, w * 2, 1); p('#8fc0cf', 16 - w + 1, 12 + i, 4, 1); p('#35596a', 14 + w - 1, 12 + i, 3, 1); } p('#12182c', 14, 11, 6, 15); for (const [x, y] of [[15, 14], [18, 17], [16, 21]]) p(PALE, x, y); p(GOLD, 4, 26, 24, 1);
    for (let i = 0; i < 14; i++) { p('#8a5a2c', 15 + i, 18 - i, 4, 4); p('#c9965a', 15 + i, 18 - i, 2, 1); } p(GOLD, 27, 3, 5, 5); p('#cfe9ff', 29, 2, 3, 3); p(GOLD, 20, 12, 2, 5);
  }],
  balloon: [32, 76, (p, g, f) => {
    planks(p, 3, 62, 26, 10, '#96703f'); base(p, 2, 72, 28); for (const x of [4, 25]) post(p, x, 54, 18); beam(p, 3, 58, 26); p('#d9cfae', 6, 44, 1, 12); p('#d9cfae', 25, 44, 1, 12);
    for (let y = 0; y < 36; y++) { const k = y < 18 ? Math.sqrt(1 - ((18 - y) / 18.5) ** 2) : 1 - ((y - 18) / 18) ** 2 * 0.72, w = Math.max(2, Math.round(k * 15)); for (let i = 0; i < 6; i++) { const a = Math.round(16 - w + (i * w) / 3), b = Math.round(16 - w + ((i + 1) * w) / 3); p(i % 2 ? '#efe3c4' : '#b8322a', a, y, b - a, 1); } p('#fff5', 16 - w + 2, y, 2, 1); p('#0003', 14 + w - 2, y, 2, 1); } p(GOLD, 5, 18, 22, 1);
    for (const x of [11, 20]) p('#d9cfae', x, 36, 1, 8); p(f.lit ? '#ffb35c' : '#e2571f', 15, 38, 2, 4); p('#ffe08a', 15, 40, 2, 2); p('#7d4a2a', 10, 44, 12, 9); p('#a97b47', 10, 44, 12, 2); for (let x = 11; x < 22; x += 3) p('#5d3a1f', x, 47, 1, 6); barrel(p, 24, 63); disc(p, 9, 69, 2, '#33363c');
  }],
  magetower: [32, 58, (p, g, f) => {
    stones(p, 7, 24, 18, 28, '#8b86a0', 4); base(p, 6, 50, 20); door(p, 12, 41, 8, 11, '#3c3468'); pane(p, f, 14, 29, 5, 7); tiles(p, 3, 9, 26, 16, '#4b4590'); p('#6a62b8', 11, 3, 10, 7); p('#8f86da', 14, 0, 4, 4); p(GOLD, 3, 24, 26, 1);
    for (const [x, y] of [[8, 16], [22, 14], [15, 11], [12, 20], [21, 21]]) p(PALE, x, y, 1, 1); p('#2f7f80', 26, 40, 4, 12); p('#7fe0d6', 26, 40, 2, 12); p('#7fe0d6', 27, 38, 2, 2); p('#2f7f80', 2, 44, 4, 8); p('#7fe0d6', 2, 44, 2, 8);
  }],
  golem: [18, 24, (p, g, f) => { const s = f.step; p('#6f6b63', 4, 17, 4, 6 - s); p('#6f6b63', 10, 17, 4, 5 + s); p('#8d8980', 3, 8, 12, 10); p('#b0aba0', 3, 8, 12, 2); p('#b0aba0', 3, 8, 3, 9); p('#8d8980', 0, 9, 3, 9 + s); p('#6f6b63', 15, 9, 3, 10 - s); p('#a39e93', 5, 1, 8, 7); p('#c9c5ba', 5, 1, 8, 1); p('#7fe0d6', 6, 4, 2, 2); p('#7fe0d6', 10, 4, 2, 2); p('#5d8f45', 11, 9, 3, 2); p('#7fe0d6', 8, 12, 2, 3); }],
  portal: [16, 26, (p) => { p('#6a6480', 1, 5, 4, 20); p('#6a6480', 11, 5, 4, 20); p('#8f88a8', 1, 5, 2, 20); p('#8f88a8', 11, 5, 2, 20); p('#6a6480', 3, 1, 10, 5); p('#a9a2c4', 3, 1, 10, 1); p('#c9b3ff', 2, 11, 1, 3); p('#c9b3ff', 12, 15, 1, 3); p('#4a4560', 0, 24, 16, 2); }],
  cart: [34, 20, (p, g, f) => { p('#7a5a3a', 24, 8, 8, 6); p('#96704a', 24, 8, 8, 2); p('#7a5a3a', 30, 3, 4, 6); p('#3a2616', 32, 5, 1, 1); p('#3a2616', 29, 3, 2, 5); for (const x of [25, 30]) p('#5a4028', x + (f.step ? 1 : 0), 14, 2, 5); p(WOOD, 2, 9, 19, 5); p(tint(WOOD, 0.25), 2, 9, 19, 1); p(WOOD, 20, 11, 5, 1); sack(p, 3, 3); crate(p, 8, 3); barrel(p, 15, 2); wheel(p, 6, 15, f.step); wheel(p, 17, 15, f.step); }],
  wagon: [36, 30, (p) => { p('#b8653f', 3, 5, 28, 13); p('#d98a56', 4, 3, 26, 5); p('#e9b07a', 6, 2, 20, 2); for (const x of [9, 17, 25]) p('#8d4629', x, 3, 1, 15); p('#3a2418', 5, 9, 4, 8); p('#6b4526', 2, 18, 31, 5); p('#8f6236', 2, 18, 31, 1); wheel(p, 8, 25, 0); wheel(p, 26, 25, 0); p('#ffd57a', 32, 10, 3, 4); p(IRON, 32, 9, 3, 1); }],
  raider: [15, 19, (p, g, f) => { const s = f.step; p('#2f2620', 4, 15, 3, 4 - s); p('#2f2620', 8, 15, 3, 3 + s); p('#7a2e26', 3, 7, 9, 8); p('#9c4036', 3, 7, 3, 8); p('#c9a45a', 3, 12, 9, 1); p('#3b2b20', 4, 1, 7, 6); p('#d6a47c', 5, 3, 5, 3); p('#1c1410', 5, 5, 5, 2); p('#d5d9df', 13, 3 + s, 1, 9); p('#5a4028', 12, 11 + s, 3, 1); }],
  device: [32, 44, device],
  workshop: [32, 50, (p, g, f) => {
    plaster(p, 3, 26, 26, 18, '#d9c08c'); for (const x of [3, 27]) post(p, x, 26, 18); beam(p, 3, 34, 26); base(p, 2, 43, 28); pane(p, f, 5, 28, 6, 5); p(DARK, 14, 30, 13, 14); planks(p, 15, 31, 5, 13, '#8a5a2c'); p(f.lit ? '#ffb45a' : '#5a4632', 21, 31, 5, 13); gear(p, 23, 38, 2);
    tiles(p, 0, 9, 32, 18, '#4f7f79'); p('#8a7a6c', 23, 2, 5, 12); p('#b5a594', 22, 1, 7, 2); gear(p, 10, 17, 5); gear(p, 18, 13, 3, STEEL); p('#c9b184', 1, 40, 5, 4); p(SHINE, 2, 38, 3, 2); p(GOLD, 14, 6, 1, 5); p('#dfe9ec', 11, 4, 7, 2); // yel gülü
  }],
};
