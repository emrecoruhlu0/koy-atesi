// Madencilik çizimleri: havza zemini, yüzey kayaları, Açık Ocak, Kuyu Ocağı, Petrol Kulesi, Çelikhane. Işık sol üstten.
import { tint, parts } from './art.js';
import { GOODS_ART, LODE_TINT } from './art_goods.js';
const { rnd, chimney, stones, planks, post, beam, base, door, pane, barrel } = parts;
const DARK = '#2a1c13', LAMP = '#ffd57a', IRON = '#4a4540', STEEL = '#9da2aa', GOLD = '#e2c05a';
export const VEIN_TINT = { ...LODE_TINT, copper: ['#2f8a78', '#e0915a'], sulfur: ['#c9b22e', '#fff07a'], oil: ['#17151c', '#5a4f86'], quartz: ['#b9a9dc', '#ffffff'], unknown: ['#7d786f', '#a29d92'] };

/** Zemindeki damar: çatlak toprak ve maden benekleri. */
const vein = (type, v) => [16, 16, (p) => {
  const [c, hi] = VEIN_TINT[type], soil = type === 'oil' ? '#4a4034' : '#8a7a5e'; for (let y = 0; y < 16; y += 2) for (let x = 0; x < 16; x += 2) { const r = rnd(x + v * 16, y + 71); if (r > 0.42) p(tint(soil, (r - 0.7) * 0.3) + 'cc', x, y, 2, 2); }
  for (let i = 0; i < 7; i++) { const x = 1 + ((rnd(i + v * 9, 81) * 12) | 0), y = 1 + ((rnd(i + v * 9, 82) * 12) | 0), w = 2 + ((rnd(i, 83 + v) * 2) | 0); p('#0004', x, y + 2, w, 1); p(c, x, y, w, 2); p(hi, x, y, 1, 1); }
  if (type === 'oil') { p('#0d0c12', 4 + v * 2, 6, 7, 4); p('#17151c', 3 + v * 2, 7, 9, 2); p('#6a5aa8', 6 + v * 2, 7, 3, 1); p('#4f8a8a', 5 + v * 2, 8, 2, 1); }
}];
const rock = (type) => [16, 14, (p) => {
  const [c, hi] = VEIN_TINT[type]; p('#0003', 1, 12, 14, 2);
  if (type === 'oil') { p('#0d0c12', 2, 8, 12, 4); p('#17151c', 1, 9, 14, 2); p('#5a4f86', 5, 9, 4, 1); p('#4f8a8a', 9, 10, 3, 1); p('#6f6b64', 0, 6, 4, 4); p('#8f8a80', 0, 6, 3, 2); p('#6f6b64', 12, 5, 4, 4); p('#8f8a80', 12, 5, 3, 2); return; }
  p('#6f6b64', 1, 6, 14, 6); p('#8f8a80', 2, 4, 11, 7); p('#aaa59a', 3, 3, 6, 3); p('#5a564f', 1, 11, 14, 1); for (const [x, y, w, h] of [[3, 5, 3, 3], [8, 3, 4, 3], [10, 8, 3, 3], [5, 9, 3, 2], [1, 8, 2, 2]]) { p(tint(c, -0.2), x, y, w, h); p(c, x, y, w, h - 1); p(hi, x, y, 1, 1); }
  if (type === 'quartz') for (const [x, y] of [[4, 0], [8, 0], [12, 3]]) { p(c, x, y, 3, 5); p(hi, x, y, 1, 4); }
}];
const TYPES = Object.keys(VEIN_TINT);
export const MINE_ART = {
  ...Object.fromEntries(TYPES.flatMap((t) => [0, 1].map((v) => [`vein_${t}${v}`, vein(t, v)]))), ...Object.fromEntries(TYPES.filter((t) => !GOODS_ART[`lode_${t}`]).map((t) => [`lode_${t}`, rock(t)])),
  openpit: [48, 48, (p, g, f) => { // basamak basamak inen çukur, rampası ve vinci
    const S = ['#a8977a', '#8d7c62', '#74644e', '#5b4d3c', '#40352a']; S.forEach((c, i) => { const m = i * 4, w = 46 - m * 2, h = 38 - m * 1.6; p(tint(c, 0.2), 1 + m, 8 + m, w, h); p(c, 2 + m, 10 + m, w - 1, h - 2); p(tint(c, -0.3), 1 + m, 8 + m, w, 2); });
    for (let i = 0; i < 26; i++) { const x = 3 + ((rnd(i, 91) * 40) | 0), y = 12 + ((rnd(i, 92) * 30) | 0); p(i % 3 ? '#c9b48f' : '#5a4b3a', x, y, 2, 1); } for (let i = 0; i < 9; i++) p('#b7a583', 6 + i * 2, 40 - i * 2, 5, 2);
    for (const [x, y] of [[20, 28], [27, 26], [23, 31]]) { p('#a8552f', x, y, 3, 2); p('#e08a52', x, y, 1, 1); } p('#0004', 1, 46, 46, 2); if (f.snow) { p('#eef4f7', 1, 8, 46, 2); p('#eef4f7', 1, 8, 2, 36); }
    post(p, 39, 2, 20, 3); beam(p, 26, 3, 16); p(DARK, 27, 5, 1, 13); p(IRON, 25, 18, 5, 4); p('#8d8980', 26, 17, 3, 1); p('#6d4526', 37, 20, 8, 3); p(f.lit ? LAMP : '#c9a04a', 36, 6, 3, 4);
  }],
  shaft: [32, 62, (p, g, f) => { // çelik iskeleli kuyu kulesi, çarkı ve motor evi
    base(p, 1, 57, 30); stones(p, 2, 40, 28, 18, '#8b857a', 4); p(DARK, 7, 44, 12, 14); p('#120b07', 8, 46, 10, 12); beam(p, 6, 43, 14); for (let i = 0; i < 34; i++) { const w = 4 + Math.round(i * 0.42); p('#5d4630', 13 - (w >> 1), 8 + i, 2, 1); p('#8a6a48', 13 - (w >> 1), 8 + i, 1, 1); p('#5d4630', 12 + (w >> 1), 8 + i, 2, 1); if (i % 8 === 6) p('#7a5a3a', 13 - (w >> 1), 8 + i, w, 2); }
    for (let a = 0; a < 16; a++) p(IRON, 13 + Math.round(Math.cos(a * 0.3927) * 6), 7 + Math.round(Math.sin(a * 0.3927) * 6), 2, 2); for (let i = -5; i < 6; i++) { p(STEEL, 14, 8 + i, 1, 1); p(STEEL, 14 + i, 8, 1, 1); } p(GOLD, 13, 7, 3, 3); p(DARK, 13, 13, 1, 34);
    planks(p, 21, 30, 10, 27, '#7a5a3e'); p('#4b5560', 20, 27, 12, 4); if (f.snow) p('#f4f8fa', 20, 26, 12, 2); pane(p, f, 24, 35, 4, 5); door(p, 23, 46, 6, 11, '#5d3d22'); p(f.lit ? LAMP : '#c9a04a', 9, 42, 3, 3); p('#8f979d', 3, 58, 17, 1);
  }],
  derrick: [32, 60, (p, g, f) => { // ahşap petrol kulesi ve at başı pompa
    base(p, 1, 55, 30); p('#17151c', 3, 54, 13, 3); p('#5a4f86', 6, 55, 4, 1); for (let i = 0; i < 48; i++) { const w = 4 + Math.round(i * 0.34); p('#3f3a36', 11 - (w >> 1), 6 + i, 2, 1); p('#7a7268', 11 - (w >> 1), 6 + i, 1, 1); p('#3f3a36', 10 + (w >> 1), 6 + i, 2, 1); if (i % 9 === 7) { p('#5d564e', 11 - (w >> 1), 6 + i, w, 1); } else if (i % 9 < 7) p('#5d564e80', 11 - (w >> 1) + Math.round(((i % 9) / 8) * (w - 1)), 6 + i, 1, 1); }
    p(IRON, 7, 3, 9, 3); p('#c0453a', 10, 0, 3, 3); p('#8f979d', 11, 6, 1, 46); p('#7a3f2c', 21, 38, 4, 17); p('#a8553a', 21, 38, 1, 17); p('#c0453a', 15, 35, 16, 3); p('#e0685a', 15, 35, 16, 1); p('#8a2f26', 13, 33, 4, 8); p(IRON, 27, 38, 4, 7); p(IRON, 26, 52, 6, 3); if (f.snow) p('#f4f8fa', 15, 34, 16, 1); barrel(p, 24, 46); p(f.lit ? LAMP : '#c9a04a', 9, 48, 3, 3);
  }],
  steelworks: [48, 64, (p, g, f) => { // iki fırın, yüksek bacalar, akan çelik
    chimney(p, 5, 2, 30); chimney(p, 15, 8, 26); base(p, 1, 59, 46); stones(p, 2, 32, 44, 28, '#6f6a68', 5); p('#4b5560', 0, 27, 48, 6); p('#6b7884', 0, 27, 48, 1); if (f.snow) p('#f4f8fa', 0, 26, 48, 2);
    for (let i = 0; i < 26; i++) { const w = 15 - Math.round(Math.sin((i / 26) * 3.1) * -4); p(tint('#5a5250', 0.1), 37 - (w >> 1), 8 + i, w, 1); p('#8a807c', 37 - (w >> 1), 8 + i, 2, 1); p('#3a3432', 35 + (w >> 1), 8 + i, 2, 1); } p('#ff8a2a', 32, 7, 11, 2); p('#ffe08a', 34, 7, 7, 1);
    for (const x of [5, 18]) { p(DARK, x, 42, 10, 17); p('#b8321a', x + 1, 46, 8, 12); p('#ff8a2a', x + 2, 49, 6, 9); p('#ffe08a', x + 3, 53, 4, 5); } p('#ff8a2a', 33, 38, 3, 14); p('#fff0b8', 34, 38, 1, 14); p(IRON, 29, 50, 14, 9); p('#ffb04a', 30, 50, 12, 2); p(STEEL, 29, 57, 14, 1); for (const x of [31, 42]) pane(p, f, x === 31 ? 29 : 42, 36, 3, 5);
  }],
};
export const MINE_FLAT = [...Object.keys(MINE_ART).filter((k) => k.startsWith('vein_') || k.startsWith('lode_')), 'openpit'];
const lamp = (t, x, y) => { t(IRON, x, y, 3, 1); t(LAMP, x, y + 1, 3, 3); }, small = (two, three) => ({ cut: 0, add: [0, 0, 0, 0], two, three });
export const MINE_GROW = {
  openpit: small((t) => { barrel(t, 2, 30); lamp(t, 6, 2); }, (t) => { t(GOLD, 26, 2, 16, 1); lamp(t, 14, 1); }), shaft: small((t) => { barrel(t, 0, 48); }, (t) => { t(GOLD, 6, 42, 14, 1); lamp(t, 26, 40); }), steelworks: small((t) => { barrel(t, 40, 50); }, (t) => { t(GOLD, 0, 32, 48, 1); lamp(t, 25, 36); }),
};
