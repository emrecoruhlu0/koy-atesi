// Tahıl çeşitleri, çiçekler, köy ateşinin seviyeleri ve sonradan eklenen binalar. Parçalar art.js'ten gelir, ışık sol üstten.
import { tint, parts } from './art.js';
const { rnd, plaster, post, beam, stones, planks, tiles, thatch, pane, box, door, chimney, base, barrel, crate, sack, bush, fence, pennant } = parts;
const DARK = '#2a1c13', LAMP = '#ffd57a', PALE = '#fff0b8', GOLD = '#e2c05a', IRON = '#4a4540';

// ---------- tarla ----------
const soil = { wheat: ['#76522f', '#5a3c22', '#8f673c'], barley: ['#7d5b38', '#604326', '#987148'], corn: ['#66452a', '#4c311c', '#7e5834'], millet: ['#835a3a', '#653f26', '#9f7049'], rice: ['#4f7f8c', '#3b6673', '#79a9b2'] };
/** Bir demet ekin. s: w kış, spring, summer, autumn. */
const PLANT = {
  wheat: (p, x, y, s, r) => {
    if (s === 'spring') { p('#5f9440', x, y - 2, 1, 4); p('#9ccf60', x + 1, y - 3, 1, 3); return; }
    const [stem, ear, tip] = s === 'summer' ? ['#7d9a3e', '#b9bf55', '#d9d57a'] : ['#b0812e', '#e0b545', '#f8e08a'];
    p(stem, x, y - 4, 1, 6); p(tint(stem, -0.15), x + 1, y - 3, 1, 5); p(ear, x, y - 7 - (r > 0.5 ? 1 : 0), 2, 4); p(tip, x, y - 7 - (r > 0.5 ? 1 : 0), 1, 3);
  },
  barley: (p, x, y, s, r) => {
    if (s === 'spring') { p('#6fa050', x, y - 3, 1, 5); p('#b3d67c', x + 1, y - 3, 1, 4); return; }
    const [stem, ear, awn] = s === 'summer' ? ['#8aa556', '#c3cc82', '#e3e6ac'] : s === 'w' ? ['#6f8f5a', '#9fb87c', '#e8f0ee'] : ['#b79a58', '#ddc98a', '#f6ecc2'];
    p(stem, x, y - 3, 1, 5); p(ear, x, y - 6, 2, 3); p(awn, x - 1, y - 9, 1, 3); p(awn, x + 1, y - 10, 1, 4); p(awn, x + 3, y - 8, 1, 2); if (r > 0.6) p(tint(ear, 0.2), x, y - 6, 1, 1);
  },
  corn: (p, x, y, s, r) => {
    if (s === 'spring') { p('#4f8a38', x, y - 3, 2, 5); p('#8cc152', x - 1, y - 4, 1, 2); p('#8cc152', x + 2, y - 3, 1, 2); return; }
    const ripe = s === 'autumn', leaf = ripe ? '#9a9a44' : '#4b8636', hi = ripe ? '#c2bd62' : '#7fb84a';
    p(tint(leaf, -0.25), x, y - 10, 2, 12); p(leaf, x - 2, y - 7, 2, 1); p(leaf, x - 3, y - 6, 2, 3); p(hi, x + 2, y - 9, 2, 1); p(hi, x + 3, y - 8, 1, 3); p(leaf, x + 2, y - 4, 2, 1); p('#d9b56a', x, y - 13, 1, 3); p('#efd694', x + 1, y - 12, 1, 2);
    if (r > 0.25) { p('#f2c53d', x + 1, y - 6, 2, 4); p('#ffe98c', x + 1, y - 6, 1, 3); p('#8cb052', x + 1, y - 3, 2, 1); }
  },
  millet: (p, x, y, s, r) => {
    if (s === 'spring') { p('#7f9a45', x, y - 2, 1, 4); p('#b9c96a', x + 1, y - 2, 1, 3); return; }
    const [stem, head, hi] = s === 'summer' ? ['#87993f', '#c98f4a', '#e6b877'] : ['#a07a3a', '#b9512f', '#e38b5a'];
    p(stem, x, y - 5, 1, 7); p(head, x, y - 8, 2, 3); p(head, x + 1, y - 7, 2, 4); p(hi, x, y - 8, 1, 2); if (r > 0.5) p(stem, x - 1, y - 2, 1, 2);
  },
  rice: (p, x, y, s, r) => {
    const [a, b] = s === 'autumn' ? ['#c2a03e', '#f0da7c'] : s === 'summer' ? ['#4e9440', '#9ad85e'] : ['#5a9a48', '#a6dc78'], h = s === 'spring' ? 3 : 6;
    p('#2f586480', x - 1, y + 1, 4, 1); p(a, x, y - h + 1, 1, h); p(b, x + 1, y - h, 1, h); p(a, x + 2, y - h + 2, 1, h - 2); if (s === 'autumn' && r > 0.3) p('#fff0b0', x + 2, y - h, 1, 2);
  },
};
function farm(p, g, f) {
  const k = PLANT[f.crop] ? f.crop : 'wheat', s = f.snow ? 'w' : f.season, [mid, low, high] = soil[k], paddy = k === 'rice';
  p(paddy ? '#7b6040' : mid, 0, 0, 48, 48);
  if (paddy) { // tava tava su, aralarında toprak set
    for (const [x, y, w, h] of [[2, 3, 21, 13], [25, 3, 21, 13], [2, 18, 14, 13], [18, 18, 28, 13], [2, 33, 21, 13], [25, 33, 21, 13]]) { p('#5b4229', x - 1, y - 1, w + 2, h + 2); p(s === 'w' ? '#a9c4cc' : mid, x, y, w, h); p(s === 'w' ? '#dbe8ec' : high, x, y, w, 1); for (let i = 0; i < 3; i++) p(s === 'w' ? '#eef5f7' : '#8fbfc8', x + 1 + ((rnd(x, i, 3) * (w - 6)) | 0), y + 3 + i * 3, 4, 1); }
  } else for (let y = 4; y < 48; y += 7) { p(low, 0, y + 2, 48, 2); p(high, 0, y - 1, 48, 1); for (let i = 0; i < 7; i++) p(i % 2 ? low : high, (rnd(i, y, 4) * 46) | 0, y - 2 + ((rnd(i, y, 5) * 3) | 0), 2, 1); }
  const wide = k === 'corn' ? 6 : k === 'rice' ? 5 : 3, step = paddy ? 15 : k === 'corn' ? 14 : 7;
  for (let y = paddy ? 9 : k === 'corn' ? 14 : 11, n = 0; y < 47; y += paddy ? (n % 2 ? 9 : 6) : step, n++) for (let x = 3 + (n % 2) * (wide >> 1); x < 44; x += wide) {
    const r = rnd(x, y, 9);
    if (s === 'w' && k !== 'barley') { if (r > 0.45) p(k === 'corn' ? '#b39a63' : '#c9a86a', x, y - 1, 1, k === 'corn' ? 4 : 3); p('#e8eff2', x - 1, y + 1, r > 0.4 ? 4 : 2, 1); } else { if (!paddy) p('#0003', x - 1, y + 2, 4, 1); PLANT[k](p, x, y, s, r); if (f.rust && r > 0.35) { p('#a2562a', x, y - 4, 2, 2); p('#6f3a1c', x + 1, y - 1, 1, 2); } else if (f.rich && s !== 'spring') { p('#ffe58a', x, y - 9, 2, 2); if (f.rich > 1) { p('#fff6c8', x, y - 9, 1, 3); p('#e8b93c', x + 2, y - 7, 1, 3); } } if (s === 'w') p('#eef4f6', x - 1, y + 2, 3, 1); }
  }
  if (s === 'w') for (let i = 0; i < 26; i++) p('#eef4f6', (rnd(i, 71) * 44) | 0, (rnd(i, 72) * 46) | 0, 4, 1);
  if (s === 'autumn' && !paddy) { p('#0003', 3, 45, 10, 1); p('#c9a03e', 3, 39, 9, 6); p('#ecd07a', 3, 39, 9, 2); p('#8f6d28', 7, 39, 1, 6); } // balya
  fence(p, 48, 48);
  p('#7a5632', 36, 1, 1, 14); p('#7a5632', 32, 5, 9, 1); p({ wheat: '#b8503f', barley: '#4f7f92', corn: '#6d9a45', millet: '#8a5a9a', rice: '#c7a04a' }[k], 34, 5, 5, 6); p('#e0c48a', 35, 1, 3, 3); p('#caa648', 33, 0, 7, 1); // korkuluk, giysisi tahıla göre
}

// ---------- çiçekler ----------
const HEAD = {
  1: (p, x, y) => { p('#4f8a3c', x + 1, y + 3, 1, 3); p('#ffffff', x, y + 1, 3, 1); p('#ffffff', x + 1, y, 1, 3); p('#e4e8f2', x + 2, y + 2, 1, 1); p('#f6c93c', x + 1, y + 1, 1, 1); },
  2: (p, x, y, r) => { const c = r < 0.4 ? '#d8352f' : r < 0.7 ? '#f2b632' : '#e06a9c'; p('#4f8a3c', x + 1, y + 3, 1, 3); p('#6fae4a', x, y + 4, 1, 2); p(c, x, y, 3, 3); p(tint(c, 0.4), x, y, 1, 2); p(tint(c, -0.3), x + 1, y, 1, 1); },
  3: (p, x, y) => { p('#6f9a5a', x + 1, y + 3, 1, 4); p('#8a62c8', x + 1, y - 1, 1, 4); p('#b79be8', x, y, 1, 2); p('#6a45a8', x + 2, y + 1, 1, 2); },
  4: (p, x, y, r) => { const c = r < 0.5 ? '#d2304a' : '#f08ab0'; p('#2f6a35', x - 1, y + 2, 5, 4); p('#4f9048', x, y + 2, 3, 2); p(c, x, y, 3, 3); p(tint(c, 0.45), x, y, 1, 1); p(tint(c, -0.35), x + 1, y + 1, 1, 1); },
  5: (p, x, y) => { p('#4b8636', x + 1, y + 4, 1, 6); p('#7fb84a', x + 2, y + 6, 2, 1); p('#f4bd2c', x - 1, y, 5, 4); p('#ffdf6a', x, y - 1, 3, 1); p('#ffdf6a', x - 1, y, 1, 3); p('#6b4220', x, y + 1, 3, 2); },
};
/** Bir kare dolusu çiçek. seed kareye göre değişir, kışın yalnız kuru saplar kalır. */
export function bloomArt(p, kind, seed = 0, winter = false) {
  const spots = kind === 5 ? [[2, 1], [9, 4]] : kind === 3 ? [[1, 2], [5, 1], [9, 2], [12, 1], [3, 8], [7, 9], [11, 8]] : [[1, 2], [7, 0], [11, 4], [3, 8], [9, 9]];
  if (kind === 3 && !winter) { p('#0002', 0, 8, 16, 1); p('#0002', 0, 15, 16, 1); }
  spots.forEach(([x, y], i) => {
    const a = x + ((rnd(seed, i, 41) * 2) | 0), b = y + ((rnd(seed, i, 42) * 2) | 0), r = rnd(seed, i, 43);
    if (winter) { p('#7a6a52', a + 1, b + 3, 1, 3); p('#e8f0f3', a, b + 6, 3, 1); } else { p('#0003', a, b + (kind === 5 ? 10 : 6), 3, 1); HEAD[kind](p, a, b, r); }
  });
}
/** Köylülerin derme çatma işleri: basamak taşı, çakıl, çaput, bank. */
export function rigArt(p, kind, seed = 0) {
  if (kind === 1) for (const [x, y, w] of [[2, 2 + (seed % 2), 5], [9, 5, 5], [3, 10, 6], [10, 11 - (seed % 2), 4]]) { p('#2f6f8c80', x - 1, y + 2, w + 2, 3); p('#8f8a80', x, y, w, 4); p('#bdb7aa', x, y, w, 2); p('#dcd6c8', x + 1, y, w - 3, 1); }
  else if (kind === 2) { p('#9a8f7a60', 1, 1, 14, 14); for (let k = 0; k < 16; k++) { const h = Math.imul(seed * 31 + k + 7, 2654435761) >>> 0; p(['#b5ac98', '#8f8672', '#cfc7b4'][k % 3], 1 + (h % 13), 1 + ((h >> 8) % 13), 1 + (h >> 16) % 2, 1); } }
  else if (kind === 3) { p('#0003', 6, 14, 5, 1); p('#6d4a2c', 7, 1, 2, 14); p('#8f6a44', 7, 1, 1, 14); p('#b5362c', 9, 2, 5, 4); p('#d9574a', 9, 2, 4, 1); p('#b5362c', 9, 6, 3, 2); p('#8a2820', 12, 5, 2, 1); }
  else if (kind === 4) { p('#0003', 1, 12, 14, 2); p('#5b3b24', 2, 9, 2, 4); p('#5b3b24', 12, 9, 2, 4); p('#a67a4c', 1, 7, 14, 3); p('#c89a63', 1, 7, 14, 1); p('#8a5f3a', 1, 3, 14, 2); p('#a67a4c', 1, 3, 14, 1); p('#5b3b24', 2, 5, 1, 2); p('#5b3b24', 13, 5, 1, 2); }
}
/** Arık ve set. near: aynı türden komşular (kuzey, doğu, güney, batı). */
export function ditchArt(p, kind, near, fed = true, seed = 0) {
  const arm = (c, a, b) => { p(c, a, a, 16 - 2 * a, 16 - 2 * a); if (near & 1) p(c, b, 0, 16 - 2 * b, a); if (near & 2) p(c, 16 - a, b, a, 16 - 2 * b); if (near & 4) p(c, b, 16 - a, 16 - 2 * b, a); if (near & 8) p(c, 0, b, a, 16 - 2 * b); };
  if (kind === 1) { arm('#5a4329', 3, 3); arm('#7a5c3a', 4, 4); arm(fed ? '#3f87a8' : '#4a3a28', 5, 5); if (fed) { p('#9fdcea', 6 + (seed % 3), 7, 3, 1); if (near & 5) p('#7fc4d8', 8, 2 + (seed % 9), 1, 2); } return; }
  arm('#0003', 1, 2); arm('#6d5338', 2, 3); arm('#8f7049', 3, 4); arm('#a98a5c', 5, 6); p('#7d9a4a', 4 + (seed % 5), 5, 2, 1); p('#7d9a4a', 9 - (seed % 4), 10, 2, 1);
}
const pot = (kind) => [16, 16, (p) => bloomArt(p, kind, kind)];

/** Köy ateşinin seviyesi büyüdükçe çevresi donanır. */
export function hearth(p, lv) {
  if (lv >= 2) for (const [x, y] of [[8, 12], [36, 12]]) { stones(p, x, y, 5, 7, '#a39d91', x); p('#7a2f16', x, y - 2, 5, 2); p('#ff9a3c', x + 1, y - 4, 3, 3); p('#ffe08a', x + 2, y - 5, 1, 3); }
  if (lv >= 3) { for (let a = 0; a < 14; a++) { const x = 23 + Math.round(Math.cos(a / 14 * 6.283) * 15), y = 30 + Math.round(Math.sin(a / 14 * 6.283) * 12); p('#6fe0d6', x, y, 2, 1); p('#d8fffa', x, y, 1, 1); } }
  if (lv >= 4) for (const x of [1, 42]) { stones(p, x, 12, 5, 22, '#bdb8ac', x); p('#e6e2d6', x - 1, 10, 7, 2); p(GOLD, x, 9, 5, 1); p('#b8322a', x + 1, 15, 3, 9); p('#e2604f', x + 1, 15, 1, 9); p(GOLD, x + 1, 24, 3, 1); }
  if (lv >= 5) { for (let a = 0; a < 22; a++) p(a % 2 ? GOLD : '#fff0b8', 23 + Math.round(Math.cos(a / 22 * 6.283) * 21), 28 + Math.round(Math.sin(a / 22 * 6.283) * 18), 2, 2); for (const x of [2, 43]) { p('#7fcfc8', x, 3, 3, 6); p('#d8fffa', x, 3, 1, 5); } }
}

/** Komşu halkların evleri. */
const HUTS = {
  camp_pine: [32, 42, (p, g, f) => { p('#0003', 2, 38, 28, 3); planks(p, 4, 22, 24, 17, '#6d4d2f', false); for (const x of [3, 26]) for (let y = 23; y < 38; y += 4) { p('#8a6440', x, y, 3, 3); p('#c9a270', x, y, 2, 1); } p(DARK, 12, 28, 8, 11); p('#c9b08a', 12, 27, 8, 2); pane(p, f, 22, 28, 3, 4, false); thatch(p, 0, 4, 32, 20, '#4f7a48', 0.8); p('#8a6440', 14, 0, 2, 6); p('#8a6440', 17, 1, 2, 5); p('#e6d6b8', 13, 14, 6, 4); p('#5a4632', 14, 15, 1, 2); p('#5a4632', 17, 15, 1, 2); }],
  camp_rock: [32, 40, (p, g, f) => { p('#0003', 1, 36, 30, 3); stones(p, 2, 16, 28, 21, '#8b919a', 4); stones(p, 5, 9, 22, 8, '#9aa1ab', 2); stones(p, 9, 4, 14, 6, '#a9b0ba', 7); p('#c9ced6', 9, 4, 12, 1); p(DARK, 12, 24, 8, 13); p('#6a4a30', 13, 25, 6, 12); p('#8d6844', 13, 25, 1, 12); p('#c9ced6', 11, 22, 10, 2); p(f.lit ? LAMP : '#3b4650', 5, 24, 4, 3); p(f.lit ? LAMP : '#3b4650', 23, 24, 4, 3); p('#7f8a44', 4, 15, 5, 2); p('#7f8a44', 20, 9, 4, 1); }],
  camp_field: [32, 42, (p, g, f) => { p('#0003', 2, 38, 28, 3); plaster(p, 4, 22, 24, 17, '#ecd9a0'); beam(p, 4, 30, 24, 1); p('#c8432f', 4, 32, 24, 2); for (let x = 5; x < 27; x += 4) p('#f6ecc2', x, 32, 2, 2); door(p, 13, 28, 6, 11, '#a8702c'); pane(p, f, 6, 25, 4, 4, false); pane(p, f, 22, 25, 4, 4, false); thatch(p, 0, 3, 32, 20, '#dcb84c', 0.6); sack(p, 25, 32); p('#f0c768', 1, 33, 4, 6); p('#fff0b0', 1, 33, 1, 5); }],
  camp_spring: [32, 44, (p, g, f) => { p('#0003', 2, 40, 28, 3); for (let i = 0; i < 30; i++) { const w = 6 + Math.round(i * 0.78), c = i % 6 < 3 ? '#efeaf8' : '#d3cbea'; p(c, 16 - (w >> 1), 9 + i, w, 1); p('#ffffff', 16 - (w >> 1), 9 + i, 2, 1); p('#aaa2c4', 16 + (w >> 1) - 3, 9 + i, 3, 1); } p('#7f6cc4', 7, 22, 18, 2); p('#7f6cc4', 4, 34, 24, 2); p('#4a3f72', 13, 26, 7, 14); p('#2c2546', 14, 28, 5, 12); p('#7ff0e0', 15, 3, 3, 6); p('#e8fffb', 15, 3, 1, 5); p(GOLD, 14, 8, 5, 1); if (f.lit) p('#b7fff4', 14, 30, 5, 6); }],
  camp_river: [32, 40, (p, g, f) => { for (const x of [4, 13, 22]) post(p, x, 27, 12); p('#1f6d7060', 2, 36, 28, 3); planks(p, 2, 28, 28, 4, '#8a6a42', false); planks(p, 5, 16, 22, 13, '#b39a5c'); p(DARK, 13, 19, 6, 10); pane(p, f, 21, 20, 4, 4, false); thatch(p, 0, 2, 32, 16, '#7fa04a', 0.6); p('#5cc4bf', 6, 17, 20, 1); p('#d9c36a', 3, 20, 1, 9); p('#8a5a2c', 3, 18, 1, 3); p('#d9c36a', 28, 21, 1, 8); p('#8a5a2c', 28, 19, 1, 3); }],
  camp_bridge: [36, 40, (p, g, f) => { p('#0003', 2, 36, 32, 3); for (let i = 0; i < 24; i++) { const w = 12 + i, L = 18 - (w >> 1); for (let a = 0; a < w; a++) p(((a + 40 - (w >> 1)) >> 2) % 2 ? '#c94f40' : '#f0e2c4', L + a, 12 + i, 1, 1); p('#fff6', L, 12 + i, 1, 1); p('#0003', L + w - 4, 12 + i, 4, 1); } p('#842c26', 12, 11, 12, 2); p(DARK, 14, 24, 8, 12); p('#dc6d5c', 13, 23, 3, 13); p('#dc6d5c', 20, 23, 3, 13); post(p, 17, 3, 9); p(GOLD, 18, 3, 7, 4); p('#b8322a', 19, 4, 4, 2); if (f.lit) { p(LAMP, 16, 28, 4, 5); } crate(p, 0, 31); }],
};
export const EXTRA_ART = { ...HUTS,
  farm: [48, 48, farm],
  daisy: pot(1), tulip: pot(2), lavender: pot(3), rose: pot(4), sunflower: pot(5),
  dryer: [32, 40, (p, g, f) => {
    p('#0003', 1, 36, 30, 3); for (const x of [2, 28]) { post(p, x, 10, 28); p('#8a6238', x - 1, 36, 4, 2); } post(p, 15, 8, 28);
    for (const y of [15, 26]) { p('#c9b184', 3, y, 26, 1); p('#7d6a45', 3, y + 1, 26, 1); }
    [[5, 16, '#a8412f'], [9, 16, '#c05a3c'], [12, 16, '#8f3527'], [18, 16, '#b34a33'], [22, 16, '#c86a44'], [25, 16, '#9a3a2a']].forEach(([x, y, c], i) => { const h = 6 + (i % 3); p(c, x, y + 1, 3, h); p(tint(c, 0.3), x, y + 1, 1, h - 1); p('#f0d8c0', x + 1, y + 3, 1, 2); });
    [[5, '#d9722f'], [8, '#6fa044'], [11, '#d9722f'], [18, '#c9382b'], [21, '#e2b13f'], [24, '#6fa044']].forEach(([x, c]) => { p('#8a7a5a', x + 1, 27, 1, 1); p(c, x, 28, 2, 4); p(tint(c, 0.35), x, 28, 1, 2); });
    thatch(p, 0, 1, 32, 11, '#c9a859', 0.6); crate(p, 1, 32); p('#c05a3c', 2, 31, 4, 1); barrel(p, 25, 31); if (f.lit) { p(IRON, 15, 13, 3, 1); p(LAMP, 15, 14, 3, 3); p(PALE, 16, 14, 1, 2); }
  }],
  tavern: [32, 46, (p, g, f) => {
    chimney(p, 3, 0, 14, '#8a7a6c'); plaster(p, 3, 23, 26, 18, '#e3cfa2'); for (const x of [3, 14, 27]) post(p, x, 23, 18); beam(p, 3, 32, 26); base(p, 2, 40, 28);
    pane(p, f, 6, 26, 6, 5); door(p, 17, 28, 8, 13, '#8a4f2c'); tiles(p, 0, 6, 32, 18, '#a8633a'); p('#e8d5a0', 11, 13, 10, 7); p('#c9b27a', 11, 19, 10, 1); p('#8a4f2c', 13, 15, 4, 4); p('#fff6dc', 13, 14, 4, 1); p('#8a4f2c', 17, 16, 2, 2); // kupa levhası
    planks(p, 4, 37, 10, 2, '#96703f', false); p('#5f4128', 5, 39, 1, 3); p('#5f4128', 12, 39, 1, 3); p('#efe9da', 7, 35, 2, 2); barrel(p, 26, 36); if (f.lit) { p(LAMP, 26, 27, 2, 3); p(PALE, 26, 27, 1, 2); }
  }],
  school: [32, 48, (p, g, f) => {
    plaster(p, 3, 25, 26, 18, '#efe3c4'); post(p, 3, 25, 18); post(p, 27, 25, 18); base(p, 2, 42, 28); pane(p, f, 6, 29, 5, 6); pane(p, f, 21, 29, 5, 6); door(p, 13, 31, 6, 12, '#3f6f7f'); box(p, 5, 37, '#6fa8e0'); box(p, 20, 37, '#e8a03f');
    tiles(p, 0, 10, 32, 16, '#3f6f7f'); planks(p, 12, 2, 8, 9, '#c9b48a'); p(DARK, 14, 4, 4, 5); p(GOLD, 14, 5, 4, 3); p(PALE, 14, 5, 1, 2); p(GOLD, 15, 8, 2, 1); tiles(p, 10, 0, 12, 4, '#2f5968'); // çan kulesi
    p('#33443c', 12, 17, 8, 5); p('#e8f0e4', 13, 18, 3, 1); p('#e8f0e4', 14, 20, 5, 1); p('#a97b47', 12, 22, 8, 1);
  }],
  well: [16, 30, (p) => {
    p('#0003', 0, 27, 16, 2); stones(p, 1, 17, 14, 10, '#a39d91', 2); p('#d6d1c5', 0, 16, 16, 2); p('#3f7f95', 2, 18, 12, 3); p('#9fd3e0', 3, 18, 5, 1); stones(p, 4, 4, 8, 13, '#bdb8ac', 4); p('#e6e2d6', 3, 3, 10, 2); p('#4f8a92', 5, 0, 6, 3); p('#8fd0d6', 5, 0, 6, 1);
    p(IRON, 7, 9, 2, 2); p('#8fd8ea', 7, 11, 2, 8); p('#e6fbff', 7, 11, 1, 7); p(GOLD, 6, 7, 4, 1);
  }],
  lantern: [16, 28, (p, g, f) => { p('#0003', 4, 26, 8, 1); post(p, 7, 8, 18); stones(p, 5, 23, 6, 4, '#8f8a80', 1); p(IRON, 4, 1, 8, 2); p(IRON, 6, 0, 4, 1); p(f.lit ? '#ffcf5e' : '#c9b27a', 5, 3, 6, 6); p(f.lit ? '#fff6c8' : '#efe0b0', 6, 4, 2, 4); p(IRON, 5, 3, 1, 6); p(IRON, 10, 3, 1, 6); p(IRON, 4, 9, 8, 1); }],
  lighthouse: [32, 58, (p, g, f) => {
    p('#0003', 2, 53, 28, 3);
    stones(p, 4, 43, 24, 12, '#8b867c', 3); base(p, 3, 54, 26);
    for (let k = 0; k < 5; k++) {
      const y = 15 + k * 6, w = 12 + k * 2, x = 16 - (w >> 1), red = k % 2 === 1;
      plaster(p, x, y, w, 6, red ? '#b84234' : '#efe7d6');
      p(red ? '#8f2f24' : '#c8bfa8', x + w - 2, y, 2, 6);
    }
    door(p, 13, 46, 6, 9, '#6e4526');
    p(IRON, 8, 13, 16, 2); p(IRON, 9, 11, 1, 2); p(IRON, 22, 11, 1, 2); p(IRON, 9, 11, 14, 1);
    p(f.lit ? '#ffd968' : '#bfd6de', 10, 5, 12, 8);
    p(f.lit ? '#fff8d4' : '#e6f4f8', 13, 6, 5, 6);
    p(IRON, 10, 5, 1, 8); p(IRON, 15, 5, 2, 8); p(IRON, 21, 5, 1, 8);
    tiles(p, 8, 1, 16, 5, '#3b5c6e'); p(GOLD, 15, 0, 2, 2);
  }],
  harbor: [32, 44, (p, g, f) => {
    for (const x of [3, 14, 26]) { p('#4a311e', x, 31, 3, 12); p('#2b1b10', x + 2, 31, 1, 12); }
    stones(p, 1, 22, 30, 8, '#979186', 4); planks(p, 0, 26, 32, 7, '#966e40');
    plaster(p, 2, 11, 14, 12, '#e2d0a8'); tiles(p, 0, 5, 18, 7, '#9e5836');
    door(p, 6, 16, 5, 7, '#6d4428'); pane(p, f, 11, 14, 3, 3);
    post(p, 22, 4, 22); p('#7d5832', 22, 5, 9, 2); p('#c9b184', 29, 7, 1, 11); // liman vinci
    crate(p, 17, 22); barrel(p, 25, 21);
    if (f.lit) { p(LAMP, 20, 12, 2, 3); p(PALE, 20, 12, 1, 2); }
  }],
  runestone: [16, 36, (p, g, f) => {
    p('#0003', 1, 32, 14, 3);
    stones(p, 2, 27, 12, 6, '#6e6a73', 2);
    stones(p, 4, 9, 8, 20, '#85828d', 3);
    p('#9c9aa8', 5, 5, 6, 5); p('#b5b3c2', 6, 3, 4, 3); p('#585460', 11, 9, 1, 19);
    const glow = f.lit ? '#9ee6ff' : '#73b8d9';
    p(glow, 7, 10, 2, 3); p(glow, 6, 14, 4, 1); p(glow, 7, 16, 2, 5); p(glow, 6, 22, 4, 1);
    if (f.lit) { p('#eefcff', 7, 11, 1, 2); p('#eefcff', 7, 17, 1, 3); }
  }],
  beacon: [16, 40, (p, g, f) => {
    p('#0003', 1, 36, 14, 3);
    stones(p, 2, 26, 12, 11, '#847f76', 3);
    planks(p, 4, 12, 8, 15, '#7e5833');
    p('#563a20', 4, 12, 1, 15); p('#563a20', 11, 12, 1, 15);
    p(IRON, 3, 9, 10, 3); p(IRON, 5, 12, 6, 2);
    p(f.lit ? '#ff8b2b' : '#c96f32', 4, 4, 8, 5);
    p(f.lit ? '#ffe268' : '#e8b366', 6, 2, 4, 5);
    if (f.lit) p('#fffbe0', 7, 3, 2, 3);
  }],
  sunmirror: [16, 38, (p, g, f) => {
    p('#0003', 1, 34, 14, 3);
    stones(p, 2, 26, 12, 9, '#8c877e', 3);
    p('#6b665e', 4, 17, 8, 10); p('#a8a296', 5, 17, 5, 9);
    p(GOLD, 3, 14, 10, 3); p(GOLD, 2, 4, 12, 10);
    p('#7098ad', 4, 6, 8, 6); p(f.lit ? '#fff9d6' : '#cbe8f2', 5, 6, 6, 5);
    if (f.lit) { p('#ffffff', 6, 7, 4, 3); p('#ffe680', 1, 8, 2, 2); p('#ffe680', 13, 8, 2, 2); }
  }],
  outpost: [32, 38, (p, g, f) => {
    p('#0003', 1, 34, 30, 3);
    for (let x = 1; x < 31; x += 3) { p('#6d4a28', x, 22, 2, 13); p('#9a6c3e', x, 21, 2, 2); }
    stones(p, 3, 24, 14, 11, '#8c867b', 3);
    planks(p, 4, 14, 12, 11, '#8e6238');
    tiles(p, 2, 8, 16, 7, '#8c4430');
    door(p, 8, 26, 4, 9, '#4c2f1b');
    pane(p, f, 6, 17, 3, 3); pane(p, f, 11, 17, 3, 3);
    stones(p, 19, 26, 9, 6, '#6e6a63', 2); // avlu ocağı
    p(f.lit ? '#ff7c2b' : '#c8602c', 21, 21, 5, 6);
    p(f.lit ? '#ffe268' : '#e4a852', 22, 19, 3, 5);
    post(p, 27, 4, 22); p('#c94336', 22, 5, 5, 4); p(GOLD, 24, 6, 2, 2); // sancak
  }],
  riverport: [32, 38, (p, g, f) => {
    p('#0003', 1, 34, 30, 3);
    for (const x of [3, 15, 26]) { p('#4a311e', x, 26, 3, 10); p('#2b1b10', x + 2, 26, 1, 10); }
    planks(p, 1, 22, 30, 6, '#966e40');
    stones(p, 2, 13, 15, 10, '#8d887e', 3);
    tiles(p, 0, 7, 19, 7, '#586d78');
    door(p, 7, 17, 4, 6, '#5c381f'); pane(p, f, 12, 15, 3, 3);
    post(p, 23, 8, 16); p('#7a532d', 18, 9, 10, 2); // iskele vinci
    for (let x = 18; x < 30; x += 3) p('#8b5e34', x, 29, 2, 6); // bağlı tomruk salı
    p('#6a4424', 18, 31, 12, 1);
    if (f.lit) { p(LAMP, 21, 13, 2, 3); p(PALE, 21, 13, 1, 2); }
  }],
  siphon: [32, 40, (p, g, f) => {
    p('#0004', 2, 36, 28, 3);
    stones(p, 3, 27, 26, 10, '#443c4d', 3);
    p('#2c2435', 7, 14, 18, 15); p('#584c66', 9, 14, 14, 14);
    p(IRON, 5, 22, 22, 2); p(IRON, 6, 14, 20, 2);
    p(IRON, 12, 5, 8, 10); p('#7b36b8', 13, 7, 6, 7);
    p(f.lit ? '#e57dff' : '#b24ce0', 14, 8, 4, 5);
    if (f.lit) { p('#fff0ff', 15, 9, 2, 3); p('#d966ff', 10, 17, 3, 3); p('#d966ff', 19, 17, 3, 3); }
  }],
  aqueduct: [16, 26, (p, g, f) => {
    p('#0003', 1, 23, 14, 3);
    stones(p, 0, 8, 4, 17, '#c2b8a3', 3);
    stones(p, 12, 8, 4, 17, '#c2b8a3', 3);
    stones(p, 0, 4, 16, 7, '#d4cab4', 3);
    p('#7a7264', 4, 11, 8, 2); p('#655e52', 5, 13, 6, 1);
    p('#4294b5', 1, 3, 14, 3); p(f.snow ? '#e8f6fb' : '#8fd4eb', 2, 3, 12, 1);
  }],
  decoy: [16, 24, (p, g, f) => {
    p('#0004', 2, 20, 12, 3);
    stones(p, 2, 14, 12, 7, '#6f6960', 3);
    p('#4a311e', 4, 12, 8, 3); p(IRON, 3, 13, 10, 2);
    p(f.lit ? '#ff5e24' : '#c94c24', 4, 6, 8, 7);
    p(f.lit ? '#ffd24c' : '#e6983e', 6, 4, 4, 7);
    if (f.lit) p('#fff7c4', 7, 6, 2, 4);
  }],
  glassworks: [32, 38, (p, g, f) => {
    p('#0003', 1, 34, 30, 3);
    stones(p, 2, 19, 16, 16, '#9c6248', 4);
    tiles(p, 0, 12, 20, 8, '#54687a');
    p('#2b1e16', 5, 25, 8, 9);
    p(f.lit ? '#ff7a2b' : '#c94f24', 6, 27, 6, 6);
    p(f.lit ? '#ffe680' : '#e89d42', 7, 29, 4, 3);
    p('#6b4829', 19, 25, 11, 9); p('#8c6138', 19, 24, 11, 2); // cam tezgâhı
    p('#9fe6f5', 21, 20, 3, 4); p('#c9f5ff', 25, 19, 4, 5); p('#ffffff', 26, 20, 1, 3); // kristal lensler
    p('#6b635a', 14, 3, 4, 10);
  }],
  belltower: [16, 40, (p, g, f) => {
    p('#0004', 2, 36, 12, 3);
    stones(p, 3, 18, 10, 19, '#a99f8c', 4);
    p('#5c3d22', 6, 30, 4, 7);
    post(p, 3, 9, 10); post(p, 11, 9, 10);
    p('#2a1c13', 5, 10, 6, 8);
    p(GOLD, 6, 12, 4, 5); p('#fff0a8', 7, 13, 1, 3); p('#8c621d', 5, 16, 6, 1); // tunç çan
    tiles(p, 1, 3, 14, 7, '#7d3f34', 1);
    p(GOLD, 7, 0, 2, 3);
    if (f.lit) p(LAMP, 7, 22, 2, 3);
  }],
  geothermal: [32, 42, (p, g, f) => {
    p('#0004', 1, 38, 30, 3);
    stones(p, 2, 22, 28, 17, '#7e888f', 4);
    p('#b86a3a', 4, 14, 6, 12); p('#d4844f', 5, 14, 2, 12); // bakır buhar kulesi
    p('#b86a3a', 22, 14, 6, 12); p('#d4844f', 23, 14, 2, 12);
    p('#455159', 10, 16, 12, 16); p('#3a8ca8', 12, 20, 8, 6);
    p(f.lit ? '#7ef0ff' : '#8ed4e8', 13, 21, 6, 4);
    p('#eef7fa', 5, 6, 4, 6); p('#ffffff', 6, 4, 3, 4); // temiz beyaz buhar
    p('#eef7fa', 23, 7, 4, 5);
  }],
  botanical: [32, 40, (p, g, f) => {
    p('#0003', 1, 36, 30, 3);
    stones(p, 2, 26, 28, 11, '#d8ceb4', 4);
    p('#4c8e58', 5, 22, 22, 7); p('#70b868', 7, 19, 18, 6);
    p('#f2d050', 8, 23, 2, 2); p('#e86a60', 15, 21, 2, 2); p('#d88ce0', 22, 23, 2, 2); // çiçekler
    // Cam kubbe kaburgaları
    for (let i = 0; i < 12; i++) { const w = Math.round(Math.sqrt(1 - ((11 - i) / 12) ** 2) * 14); p(f.lit ? '#c2edf5' : '#96ccd8', 16 - w, 8 + i, w * 2, 1); }
    p('#d8e2e6', 2, 20, 28, 2); p('#ffffff', 11, 10, 2, 8);
    p('#56747d', 15, 8, 2, 18); p('#56747d', 8, 11, 1, 15); p('#56747d', 23, 11, 1, 15);
    p(GOLD, 15, 5, 2, 3);
    door(p, 13, 28, 6, 8, '#3f6d50');
  }],
  siegeworks: [32, 40, (p, g, f) => {
    p('#0004', 1, 36, 30, 3);
    planks(p, 2, 16, 15, 20, '#855830');
    tiles(p, 0, 10, 19, 7, '#6b3e2e');
    door(p, 7, 25, 5, 11, '#3d2515');
    // Koçbaşı tezgâhı ve demir başlı tomruk
    post(p, 20, 12, 23); post(p, 28, 12, 23); p('#6e4826', 18, 12, 13, 3);
    p('#5c3c1e', 17, 22, 13, 5); p(IRON, 26, 21, 5, 7); p('#9da2aa', 28, 22, 2, 4);
    p('#3a2515', 19, 31, 4, 4); p('#3a2515', 25, 31, 4, 4);
    if (f.lit) p(LAMP, 12, 19, 2, 3);
  }],
  alchemist: [32, 44, (p, g, f) => {
    p('#0004', 1, 40, 30, 3);
    stones(p, 2, 20, 28, 20, '#6e6a78', 5);
    tiles(p, 0, 12, 32, 9, '#4c365c');
    p('#8f6842', 22, 4, 5, 10); p('#b8844c', 23, 4, 2, 10); // bakır imbik bacası
    p('#88f0b0', 23, 1, 3, 3); // yeşil simya buharı
    door(p, 6, 28, 6, 12, '#3a243d');
    p('#2b2030', 16, 25, 11, 8);
    p(f.lit ? '#78f0a8' : '#4fb078', 17, 26, 4, 6);
    p(f.lit ? '#ffd56a' : '#c89a38', 22, 27, 4, 5);
    p('#ffffff', 18, 27, 1, 2); p('#ffffff', 23, 28, 1, 2);
  }],
  mortar: [32, 40, (p, g, f) => {
    p('#0004', 1, 36, 30, 3);
    stones(p, 2, 25, 28, 12, '#7d7a72', 3);
    planks(p, 5, 21, 22, 6, '#6e4b2b');
    // Dökme demir kalın havan namlusu (45 derece yukarı)
    for (let i = 0; i < 12; i++) {
      p('#2c2d30', 10 + (i >> 1), 21 - i, 9, 2);
      p('#6c7178', 11 + (i >> 1), 21 - i, 2, 1);
    }
    p('#1a1b1d', 16, 8, 9, 3); p(GOLD, 12, 17, 7, 2);
    // Yığılı gülleler ve yanan fitil
    p('#242628', 4, 30, 4, 4); p('#242628', 9, 30, 4, 4); p('#242628', 6, 27, 4, 4);
    p('#565b61', 5, 31, 1, 1); p('#565b61', 7, 28, 1, 1);
    if (f.lit) { p('#ff9848', 10, 20, 2, 2); p('#fff0a8', 10, 19, 1, 1); }
  }],
  clockmaker: [32, 46, (p, g, f) => {
    p('#0004', 1, 42, 30, 3);
    planks(p, 3, 24, 26, 18, '#7d5432');
    stones(p, 9, 8, 14, 18, '#c7b899', 4);
    tiles(p, 6, 2, 20, 7, '#3c5a6e');
    p(GOLD, 15, 0, 2, 3);
    // Yuvarlak altın saat kadranı
    p(GOLD, 11, 11, 10, 10); p('#f7eed6', 12, 12, 8, 8);
    p('#2a1c13', 16, 13, 1, 4); p('#2a1c13', 16, 16, 3, 1);
    // Bakır çark ve pencere
    p('#b87838', 4, 28, 5, 5); p(GOLD, 5, 29, 3, 3);
    door(p, 13, 30, 6, 12, '#4a2e1a');
    p(f.lit ? LAMP : '#6d8f9e', 22, 29, 5, 6);
  }],
  archive: [32, 50, (p, g, f) => {
    p('#0004', 1, 46, 30, 3);
    stones(p, 3, 22, 26, 24, '#cfc2a5', 5);
    stones(p, 7, 10, 18, 14, '#dcd0b4', 6);
    tiles(p, 5, 4, 22, 7, '#5c3c4f');
    // Pirinç usturlap tepeliği
    p(GOLD, 15, 0, 2, 5); p(GOLD, 12, 2, 8, 1);
    // Kemerli kütüphane pencereleri
    for (const x of [10, 19]) p(f.lit ? '#ffe2a4' : '#5f7d8f', x, 13, 3, 6);
    for (const x of [6, 23]) p(f.lit ? '#ffe2a4' : '#5f7d8f', x, 26, 3, 7);
    door(p, 13, 33, 6, 13, '#4f3524');
    // Parşömen kabartması
    p('#f5ebd0', 12, 25, 8, 5); p('#9a8460', 13, 26, 6, 1); p('#9a8460', 13, 28, 5, 1);
  }],
  saltworks: [32, 34, (p, g, f) => {
    p('#0003', 1, 30, 30, 3);
    // İki katlı buharlaştırma tavası (turkuaz salamura -> beyaz tuz)
    stones(p, 1, 14, 30, 17, '#a89f8e', 3);
    p('#56a8b8', 3, 16, 12, 12); p('#88d0dc', 4, 17, 10, 4);
    p('#d9ecee', 17, 16, 12, 12); p('#f5fbfc', 18, 17, 10, 9);
    // Beyaz tuz yığınları (küçük piramitler)
    p('#ffffff', 21, 19, 4, 5); p('#ffffff', 22, 17, 2, 2); p('#dce8eb', 24, 20, 2, 4);
    p('#ffffff', 18, 22, 4, 4); p('#ffffff', 19, 21, 2, 1);
    // Ahşap savak ve küçük kulübe
    planks(p, 14, 14, 3, 16, '#7a5230');
    planks(p, 3, 6, 11, 9, '#8c623a'); tiles(p, 2, 3, 13, 4, '#a6543a');
    if (f.lit) p(LAMP, 7, 10, 2, 2);
  }],
};
