// Maden yatakları ve özel mal binalarının çizimleri. Parçalar art.js'ten gelir, ışık sol üstten.
import { ditchArt } from './art_extra.js';
import { tint, parts } from './art.js';
const { chimney, rnd, plaster, post, beam, stones, planks, tiles, thatch, pane, door, base, barrel, crate, sack, pennant, bush } = parts;
const DARK = '#2a1c13', LAMP = '#ffd57a', IRON = '#4a4540', STEEL = '#9da2aa', GOLD = '#e2c05a';
export const LODE_TINT = { ore: ['#a8552f', '#e08a52'], coal: ['#26262b', '#5b5d68'], salt: ['#d9dde0', '#ffffff'], gem: ['#b0407c', '#ff9ad0'] };

const lode = (type) => [16, 14, (p) => {
  const [c, hi] = LODE_TINT[type]; p('#0003', 1, 12, 14, 2);
  p('#6f6b64', 1, 6, 14, 6); p('#8f8a80', 2, 4, 11, 7); p('#aaa59a', 3, 3, 6, 3); p('#5a564f', 1, 11, 14, 1);
  for (const [x, y, w, h] of [[3, 5, 3, 3], [8, 3, 4, 3], [10, 8, 3, 3], [5, 9, 3, 2], [1, 8, 2, 2]]) { p(tint(c, -0.2), x, y, w, h); p(c, x, y, w, h - 1); p(hi, x, y, 1, 1); }
  if (type === 'gem' || type === 'salt') for (const [x, y] of [[4, 1], [9, 0], [12, 4]]) { p(c, x, y, 2, 4); p(hi, x, y, 1, 3); }
}];
const mound = (p, x, y, c, hi) => { p(tint(c, -0.25), x, y + 3, 9, 3); p(c, x + 1, y + 1, 7, 4); p(c, x + 3, y, 3, 1); p(hi, x + 2, y + 1, 2, 1); p(hi, x + 5, y + 3, 1, 1); };

export const GOODS_ART = {
  lode_ore: lode('ore'), lode_coal: lode('coal'), lode_salt: lode('salt'), lode_gem: lode('gem'),
  mine: [32, 42, (p, g, f) => { // ağzı kirişli tünel, önünde raylı vagon
    for (let i = 0; i < 16; i++) { const w = 10 + Math.round(Math.sqrt(i) * 5.4); p(f.snow && i < 6 ? '#e8eef2' : tint('#7d786f', 0.16 - i * 0.02), 16 - (w >> 1), 4 + i, w, 1); }
    stones(p, 1, 19, 30, 19, '#7d786f', 4); p(DARK, 9, 19, 14, 19); p('#120b07', 11, 22, 10, 16); post(p, 8, 17, 21, 3); post(p, 21, 17, 21, 3); beam(p, 6, 15, 20); beam(p, 6, 16, 20);
    p(f.lit ? LAMP : '#c9a04a', 14, 19, 3, 4); p(IRON, 14, 18, 3, 1); p('#8f979d', 11, 39, 11, 1); for (let x = 10; x < 24; x += 4) p('#6d4526', x, 40, 3, 1);
    p(IRON, 11, 31, 11, 6); p('#6f757e', 11, 31, 11, 1); for (const x of [12, 15, 18]) { p('#8d8980', x, 29, 3, 2); p('#c9c5ba', x, 29, 1, 1); } p(DARK, 12, 37, 2, 2); p(DARK, 19, 37, 2, 2);
    p('#8a6238', 26, 27, 1, 11); p(STEEL, 23, 26, 7, 2); mound(p, 0, 35, '#8d8980', '#c9c5ba');
  }],
  charcoal: [32, 38, (p, g, f) => { // üstü toprakla örtülü yığın, içi kor
    p('#3a2c20', 2, 33, 28, 4); for (let i = 0; i < 20; i++) { const w = Math.round(Math.sqrt(1 - ((20 - i) / 20.5) ** 2) * 12); p(tint('#5d4a38', 0.2 - i * 0.018), 15 - w, 13 + i, w * 2, 1); }
    for (let i = 0; i < 16; i++) p(i % 2 ? '#7a6248' : '#42352a', 6 + ((rnd(i, 31) * 18) | 0), 17 + ((rnd(i, 32) * 14) | 0), 2, 1);
    p(DARK, 11, 25, 8, 8); p('#c2431a', 12, 28, 6, 5); p('#ff9a3c', 13, 30, 4, 3); p('#ffe08a', 14, 31, 2, 2); p(DARK, 13, 11, 5, 3);
    for (const [x, y, w] of [[13, 7, 5], [15, 3, 5], [12, 0, 4]]) p('#b9b4a680', x, y, w, 3);
    for (let y = 26; y < 34; y += 3) { p('#7a5230', 24, y, 8, 3); p('#a97b47', 24, y, 8, 1); p('#e0b983', 24, y, 2, 2); } mound(p, 0, 31, '#26262b', '#6b6d78');
  }],
  smelter: [32, 48, (p, g, f) => { // taş fırın, yüksek baca, örs
    chimney(p, 21, 2, 20); stones(p, 20, 6, 9, 22, '#7a6a5c', 5); p('#4a4038', 19, 5, 11, 2); stones(p, 2, 24, 28, 20, '#8b7a6a', 3); tiles(p, 0, 13, 21, 13, '#7d4a3a', 0.8); base(p, 1, 43, 30);
    p('#4a4038', 6, 28, 13, 15); p(DARK, 7, 30, 11, 13); p('#b8321a', 8, 34, 9, 8); p('#ff8a2a', 9, 36, 7, 6); p('#ffe08a', 11, 38, 3, 4); p('#ff8a2a80', 5, 43, 15, 2);
    p('#6b4526', 23, 41, 6, 4); p(IRON, 21, 37, 10, 2); p(STEEL, 21, 36, 10, 1); p(IRON, 24, 39, 4, 2); p('#ffb04a', 24, 35, 4, 1); for (const y of [30, 33]) { p(STEEL, 23, y, 6, 2); p('#e8ecf0', 23, y, 6, 1); }
  }],
  channel: [16, 16, (p) => { ditchArt(p, 1, 10, true, 1); }],
  levee: [16, 16, (p) => { ditchArt(p, 2, 10, true, 2); }],
  leanto: [16, 24, (p) => { p('#0003', 1, 21, 14, 2); p('#5b3b24', 2, 9, 2, 13); p('#5b3b24', 12, 12, 2, 10); p('#4b2f1c', 4, 13, 8, 8); p('#a67a4c', 4, 17, 8, 2); p('#c89a63', 4, 17, 2, 1); p('#a67a4c', 5, 15, 6, 2); p('#8a5f3a', 5, 19, 7, 2); p('#6d5338', 0, 7, 16, 3); p('#a88f55', 0, 5, 15, 3); p('#cdb572', 1, 5, 12, 1); p('#8f7743', 2, 7, 1, 2); p('#8f7743', 7, 7, 1, 2); p('#8f7743', 12, 8, 1, 2); }],
  barrel: [16, 20, (p) => { p('#6b4526', 3, 5, 10, 14); p('#8a5f3a', 4, 5, 3, 14); p('#a67a4c', 4, 5, 1, 14); p('#4b2f1c', 12, 6, 1, 12); for (const y of [7, 14]) { p(IRON, 3, y, 10, 1); p(STEEL, 4, y, 3, 1); } p('#4b2f1c', 3, 4, 10, 2); p('#3f87a8', 4, 4, 8, 2); p('#9fdcea', 5, 4, 3, 1); p('#7a5230', 1, 1, 2, 1); }],
  smithy: [32, 44, (p, g, f) => { // önü açık demirhane: ocak, örs, askıda aletler
    chimney(p, 3, 1, 16); stones(p, 1, 20, 30, 20, '#7f756a', 5); tiles(p, 0, 7, 32, 14, '#54606b', 0.9); base(p, 1, 39, 30); p(DARK, 4, 24, 24, 15); post(p, 3, 22, 18, 2); post(p, 27, 22, 18, 2); beam(p, 2, 22, 28);
    p('#5a4a40', 5, 29, 9, 10); p('#b8321a', 6, 30, 7, 5); p('#ff8a2a', 7, 31, 5, 4); p('#ffe08a', 8, 32, 3, 2); p('#ff8a2a50', 14, 30, 3, 8);
    p('#6b4526', 18, 36, 5, 4); p(IRON, 16, 33, 9, 2); p(STEEL, 16, 32, 9, 1); p('#ffb04a', 19, 31, 4, 1);
    for (const [x, c] of [[16, STEEL], [20, '#e8ecf0'], [24, STEEL]]) { p('#8a6238', x + 1, 24, 1, 5); p(c, x, 24, 3, 2); }
    p('#a5352b', 29, 28, 3, 8); p('#e2c05a', 30, 31, 1, 2);
  }],
  herbalist: [32, 42, (p, g, f) => { // saz çatılı kulübe, saçakta demet demet ot
    planks(p, 4, 22, 24, 17, '#7f6a45'); post(p, 3, 22, 17); post(p, 27, 22, 17); base(p, 3, 38, 26); door(p, 13, 28, 7, 11, '#4f6b3a'); pane(p, f, 6, 27, 5, 6); pane(p, f, 22, 27, 4, 6); thatch(p, 0, 5, 32, 18, f.snow ? '#c9b98a' : '#8f9a4e');
    for (const [x, c] of [[4, '#7fae4a'], [8, '#b58ad8'], [21, '#e2c05a'], [25, '#7fae4a']]) { p('#6b4a2c', x + 1, 22, 1, 2); p(c, x, 24, 3, 3); p(tint(c, 0.3), x, 24, 1, 2); }
    p('#5a4a3a', 1, 34, 6, 5); p('#7a6a56', 0, 33, 8, 1); p('#9ccf60', 1, 32, 6, 1); bush(p, 28, 38);
  }],
  nursery: [32, 38, (p, g, f) => { // alçak kulübe, önünde sıra sıra saksıda fidan
    planks(p, 12, 13, 18, 14, '#8a6a44'); post(p, 11, 13, 14); post(p, 29, 13, 14); door(p, 21, 17, 6, 10, '#5a7a4a'); pane(p, f, 14, 17, 5, 5); thatch(p, 8, 1, 24, 13, f.snow ? '#c9b98a' : '#7f9a4e');
    p(f.snow ? '#dbe4e8' : '#7a5a3a', 0, 27, 32, 10); for (let y = 28; y < 37; y += 4) p('#5d432b', 0, y, 32, 1);
    for (const [x, y, c] of [[2, 22, '#6fa044'], [8, 24, '#8abf50'], [2, 31, '#8abf50'], [9, 32, '#6fa044'], [16, 31, '#4f8a3a'], [23, 32, '#8abf50']]) { p('#a8603a', x, y + 2, 5, 3); p('#c98052', x, y + 2, 5, 1); p('#6b4a2c', x + 2, y - 1, 1, 3); p(c, x, y - 4, 5, 3); p(tint(c, 0.3), x + 1, y - 5, 3, 2); }
    p('#8a6238', 29, 20, 1, 14); p(STEEL, 27, 32, 4, 4);
  }],
  apiary: [32, 32, (p, g, f) => { // üç kovan, çit ve uçuşan arılar
    p(f.snow ? '#dbe4e8' : '#8fae55', 0, 20, 32, 11); for (let x = 1; x < 32; x += 6) { p('#8a6238', x, 12, 2, 9); p('#b98350', x, 12, 1, 9); } p('#a9783f', 0, 15, 32, 1);
    for (const [x, y] of [[2, 14], [12, 17], [22, 14]]) { p('#0003', x, y + 14, 9, 1); p('#6b4526', x + 1, y + 11, 1, 3); p('#6b4526', x + 6, y + 11, 1, 3); for (let i = 0; i < 11; i++) { const w = i < 2 ? 4 : i < 4 ? 6 : 8; p(tint('#e2b04a', 0.18 - (i % 3) * 0.16), x + 4 - (w >> 1), y + i, w, 1); } p(DARK, x + 3, y + 7, 2, 2); if (f.snow) p('#f4f8fa', x + 1, y - 1, 6, 2); }
    if (f.season !== 'winter' && !f.snow) for (const [x, y] of [[10, 9], [19, 7], [27, 10], [15, 13], [5, 10]]) { p('#f7cf62', x, y, 2, 1); p('#2a1c13', x + 1, y, 1, 1); p('#ffffffb0', x, y - 1, 1, 1); }
    for (const [x, y, c] of [[1, 28, '#e88fb0'], [10, 29, '#f7e06a'], [20, 29, '#b58ad8'], [29, 28, '#e88fb0']]) if (!f.snow) { p('#5d8a3a', x, y + 1, 1, 2); p(c, x - 1, y - 1, 3, 2); }
  }],
  weaver: [32, 44, (p, g, f) => { // önünde renkli kumaşlar asılı dokuma evi
    plaster(p, 3, 23, 26, 18, '#e0cda4'); post(p, 3, 23, 18); post(p, 27, 23, 18); beam(p, 2, 22, 28); base(p, 2, 40, 28); door(p, 5, 30, 7, 11, '#8a4f5e'); pane(p, f, 7, 25, 4, 4, false); tiles(p, 0, 6, 32, 17, '#a85a6a');
    p('#6b4526', 14, 26, 15, 1); p('#6b4526', 14, 26, 1, 15); p('#6b4526', 28, 26, 1, 15); for (const [x, c] of [[15, '#c8382b'], [19, '#4f7fb0'], [23, '#e2b13f']]) { p(c, x, 27, 4, 11); p(tint(c, 0.25), x, 27, 1, 11); p(tint(c, -0.2), x + 1, 30, 3, 1); p(tint(c, -0.2), x + 1, 34, 3, 1); }
    p('#f7f3e8', 0, 36, 5, 5); p('#cfc8b6', 0, 40, 5, 1); p('#e9e4d6', 1, 35, 3, 1);
  }],
};
const small = (three) => ({ cut: 0, add: [0, 0, 0, 0], two: (t) => { crate(t, 0, 28); }, three });
const lamp = (t, x, y) => { t(IRON, x, y, 3, 1); t(LAMP, x, y + 1, 3, 3); t(IRON, x, y + 4, 3, 1); };
export const GOODS_GROW = {
  mine: small((t) => { barrel(t, 25, 17); t(GOLD, 6, 15, 20, 1); lamp(t, 4, 21); lamp(t, 25, 12); }), charcoal: small((t) => { barrel(t, 0, 18); t(GOLD, 11, 24, 8, 1); lamp(t, 22, 19); }),
  smithy: small((t) => { t(GOLD, 2, 21, 28, 1); lamp(t, 14, 23); pennant(t, 22, 0, '#a8432f'); }),
  smelter: small((t) => { t(GOLD, 19, 5, 11, 1); t(GOLD, 6, 28, 13, 1); lamp(t, 2, 27); pennant(t, 8, 6, '#a8432f'); }), herbalist: small((t) => { t(GOLD, 6, 6, 20, 1); lamp(t, 17, 24); barrel(t, 25, 30); }),
  nursery: small((t) => { t(GOLD, 11, 2, 18, 1); lamp(t, 9, 14); barrel(t, 25, 27); }),
  apiary: { cut: 0, add: [0, 0, 0, 0], two: (t) => { barrel(t, 0, 2); }, three: (t) => { lamp(t, 14, 6); for (const x of [2, 12, 22]) t(GOLD, x + 2, x === 12 ? 16 : 13, 4, 1); } }, weaver: small((t) => { t(GOLD, 6, 7, 20, 1); lamp(t, 13, 28); pennant(t, 24, 0, '#4f7fb0'); }),
};

// ---------- büyük eserler: 48 piksel geniş, alttan yukarı yükselir ----------
const disc = (p, cx, cy, r, c) => { for (let y = -r; y <= r; y++) { const w = Math.floor(Math.sqrt(r * r - y * y + 0.6)); p(c, cx - w, cy + y, w * 2 + 1, 1); } };
const steps = (p, c = '#a9a59a') => { for (let i = 0; i < 4; i++) { p(tint(c, 0.1 - i * 0.08), 3 - i, 82 + i * 3, 42 + i * 2, 3); p(tint(c, 0.3), 3 - i, 82 + i * 3, 42 + i * 2, 1); } };
Object.assign(GOODS_ART, {
  sunspire: [48, 94, (p, g, f) => {
    steps(p, '#d8cba8'); for (let i = 0; i < 58; i++) { const w = 10 + Math.round(i * 0.36); p(tint('#d9cba4', 0.12 - (i % 8 === 7 ? 0.3 : 0)), 24 - (w >> 1), 24 + i, w, 1); p('#f7efd2', 24 - (w >> 1), 24 + i, 2, 1); p('#a8946a', 23 + (w >> 1), 24 + i, 2, 1); }
    for (const y of [36, 52, 68]) { p(GOLD, 15, y, 18, 2); p('#fff0b8', 15, y, 18, 1); p(f.lit ? LAMP : DARK, 22, y + 5, 4, 7); } door(p, 20, 71, 8, 11, '#8a5a34');
    for (let a = 0; a < 12; a++) for (let r = 10; r < 14; r++) p('#f0a03a', 24 + Math.round(Math.cos(a * 0.5236) * r), 14 + Math.round(Math.sin(a * 0.5236) * r), 1, 1); disc(p, 24, 14, 9, '#c8862a'); disc(p, 24, 14, 8, '#f7cf62'); disc(p, 23, 13, 5, '#fff0b8');
  }],
  citadel: [48, 94, (p, g, f) => {
    steps(p, '#8b887f'); stones(p, 4, 46, 40, 36, '#8b887f', 6); for (const x of [1, 36]) { stones(p, x, 34, 11, 48, '#9d998e', 7); for (const k of [0, 4, 8]) p('#b9b5ab', x + k, 30, 3, 5); p(DARK, x + 4, 42, 3, 7); p(f.lit ? LAMP : DARK, x + 4, 58, 3, 6); }
    stones(p, 16, 16, 16, 34, '#a9a59a', 8); for (const k of [15, 20, 25, 30]) p('#c9c5ba', k, 12, 3, 5); p(f.lit ? LAMP : DARK, 22, 24, 4, 7); p('#b8322a', 19, 34, 10, 14); p('#e0584d', 19, 34, 10, 1); p(GOLD, 22, 38, 4, 5); pennant(p, 23, 0, '#b8322a');
    for (let x = 13; x < 35; x += 5) p('#c9c5ba', x, 43, 3, 4); p(DARK, 18, 62, 12, 20); for (let x = 19; x < 30; x += 3) p(STEEL, x, 62, 1, 18); for (const y of [66, 72, 78]) p(STEEL, 18, y, 12, 1); p('#c9c5ba', 16, 60, 16, 2);
  }],
  forum: [48, 82, (p, g, f) => {
    for (let i = 0; i < 4; i++) { p(tint('#d8cfb8', 0.1 - i * 0.08), 3 - i, 70 + i * 3, 42 + i * 2, 3); p('#f4ecd8', 3 - i, 70 + i * 3, 42 + i * 2, 1); } plaster(p, 5, 34, 38, 36, '#e6d6b0'); door(p, 19, 52, 10, 18, '#7a4a28');
    for (const x of [4, 12, 33, 41]) { p('#f4ecd8', x, 32, 4, 38); p('#ffffff', x, 32, 1, 38); p('#b8a888', x + 3, 32, 1, 38); p(GOLD, x - 1, 31, 6, 2); p('#c9b890', x - 1, 68, 6, 2); } for (const x of [18, 26]) pane(p, f, x, 40, 5, 8);
    tiles(p, 0, 16, 48, 16, '#b0553c', 0.8); p(GOLD, 0, 31, 48, 1); for (let i = 0; i < 9; i++) { const w = Math.round(Math.sqrt(1 - ((9 - i) / 9.5) ** 2) * 11); p(tint('#4f8f9a', 0.2 - i * 0.03), 24 - w, 8 + i, w * 2, 1); p('#a9dbe0', 24 - w + 2, 8 + i, 3, 1); } p(GOLD, 23, 1, 2, 8); p('#fff0b8', 23, 1, 1, 6);
    for (const x of [8, 37]) { p('#4f7fb0', x, 38, 3, 16); p('#7fabd6', x, 38, 1, 16); p(GOLD, x, 53, 3, 1); }
  }],
  lifetree: [48, 94, (p, g, f) => {
    for (let i = 0; i < 4; i++) { p(tint('#8f9a86', 0.1 - i * 0.08), 3 - i, 82 + i * 3, 42 + i * 2, 3); p('#b8c8a8', 3 - i, 82 + i * 3, 42 + i * 2, 1); } p('#3f7f95', 7, 80, 34, 4); p('#8fd0e6', 7, 80, 34, 1);
    for (let i = 0; i < 40; i++) { const w = 9 + Math.round((i / 40) ** 3 * 16); p('#6b4a2c', 24 - (w >> 1), 42 + i, w, 1); p('#94683c', 24 - (w >> 1), 42 + i, 2, 1); p('#4a311c', 22 + (w >> 1), 42 + i, 2, 1); } for (let i = 0; i < 12; i++) { p('#6b4a2c', 19 - i, 50 - i, 4, 3); p('#6b4a2c', 26 + i, 50 - i, 4, 3); }
    const leaf = f.snow ? '#dfeaee' : '#5f9a48'; for (const [x, y, r] of [[24, 14, 13], [11, 24, 10], [37, 24, 10], [16, 36, 8], [32, 36, 8], [24, 30, 11]]) { disc(p, x, y + 1, r, tint(leaf, -0.25)); disc(p, x - 1, y - 1, r - 2, leaf); disc(p, x - 3, y - 4, Math.max(2, r - 7), tint(leaf, 0.22)); }
    for (let i = 0; i < 16; i++) p(i % 2 ? '#fff0b8' : '#ffb0d0', 6 + ((rnd(i, 51) * 36) | 0), 6 + ((rnd(i, 52) * 34) | 0), 2, 2); p(f.lit ? LAMP : DARK, 21, 64, 6, 10);
  }],
  greatwheel: [48, 90, (p, g, f) => {
    for (let i = 0; i < 4; i++) { p(tint('#8d8980', 0.1 - i * 0.08), 3 - i, 78 + i * 3, 42 + i * 2, 3); p('#b9b5ab', 3 - i, 78 + i * 3, 42 + i * 2, 1); } stones(p, 6, 56, 36, 22, '#8b7a6a', 9); door(p, 20, 65, 8, 13, '#5d3d22'); pane(p, f, 10, 62, 5, 7); pane(p, f, 33, 62, 5, 7);
    for (let a = 0; a < 16; a++) p('#8f6a30', 24 + Math.round(Math.cos(a * 0.3927) * 24) - 2, 30 + Math.round(Math.sin(a * 0.3927) * 24) - 2, 4, 4); disc(p, 24, 30, 22, '#8f6a30'); disc(p, 24, 30, 21, '#b8863f'); disc(p, 24, 30, 16, '#5b4526');
    for (let a = 0; a < 4; a++) for (let i = -17; i < 18; i++) { p('#c89a4a', 24 + Math.round(Math.cos(a * 0.785) * i) - 1, 30 + Math.round(Math.sin(a * 0.785) * i) - 1, 3, 3); } disc(p, 24, 30, 6, IRON); disc(p, 24, 30, 4, STEEL); disc(p, 23, 29, 2, '#e8ecf0'); p('#ffe08a', 7, 18, 2, 5);
    chimney(p, 39, 46, 14); post(p, 4, 34, 24, 3); post(p, 41, 34, 24, 3);
  }],
});

// ---------- geçit ---------- kemerin içi boştur, köylü altından geçerken görünür
const vault = (p, f) => { for (let i = 0; i < 8; i++) { const w = [8, 12, 14, 16, 16, 16, 16, 16][i]; p(f.snow && i < 5 ? '#e8eef2' : tint('#a8503a', 0.18 - i * 0.05), 8 - w / 2, i, w, 1); } if (!f.snow) for (const [x, y] of [[4, 2], [9, 3], [2, 5], [7, 5], [12, 5]]) p('#d98a6a', x, y, 2, 1); p('#5e2c20', 0, 8, 16, 1); };
Object.assign(GOODS_ART, {
  passage: [16, 30, (p, g, f) => { vault(p, f); stones(p, 0, 9, 3, 19, '#9d978b'); stones(p, 13, 9, 3, 19, '#9d978b', 4); p('#c9c4b8', 0, 9, 16, 2); p('#8d877b', 3, 11, 3, 2); p('#8d877b', 10, 11, 3, 2); p('#8d877b', 3, 13, 1, 2); p('#8d877b', 12, 13, 1, 2); p('#e2c05a', 7, 9, 2, 3); p('#0004', 0, 28, 3, 2); p('#0004', 13, 28, 3, 2); }],
  passageV: [16, 30, (p, g, f) => { vault(p, f); beam(p, 0, 9, 16); post(p, 0, 9, 19); post(p, 14, 9, 19); stones(p, 0, 23, 16, 5, '#9d978b', 6); p('#c9c4b8', 0, 22, 16, 1); p('#0004', 0, 28, 16, 2); }],
  passfloor: [16, 16, (p) => { p('#6d5d45', 0, 0, 16, 16); for (let b = 0, r = 0; b < 16; b += 4, r++) for (let a = r % 2 ? -2 : 0; a < 16; a += 5) p(['#8f8067', '#7c6e58', '#a3947a'][(a + r + 3) % 3], Math.max(0, a), b, Math.min(4, 16 - Math.max(0, a)), 3); p('#0003', 0, 0, 16, 5); }],
});
const arch = { cut: 9, rep: 3, add: [0, 0, 3, 5], two: (t, q) => { q('#c3c9cf', 0, 14, 3, 1); q('#c3c9cf', 13, 14, 3, 1); }, three: (t, q) => { t(GOLD, 0, 7, 16, 1); lamp(t, 1, 10); lamp(t, 12, 10); } };
GOODS_GROW.passage = arch; GOODS_GROW.passageV = arch;

// ---------- tünel ağzı ---------- toprak tümsek, taş kemer, karanlığa inen basamaklar
GOODS_ART.tunnel = [16, 26, (p, g, f) => {
  for (let i = 0; i < 18; i++) { const w = Math.min(16, 6 + Math.round(Math.sqrt(i) * 3.4)); p(i < 3 ? (f.snow ? '#e8eef2' : '#7f9c4c') : tint('#7a5f42', 0.12 - i * 0.012), 8 - (w >> 1), 5 + i, w, 1); }
  p('#c9c4b8', 4, 8, 8, 2); p('#9d978b', 2, 10, 3, 14); p('#9d978b', 11, 10, 3, 14); p('#c9c4b8', 2, 10, 1, 14); p('#6f6b64', 13, 10, 1, 14); for (const y of [14, 19]) { p('#6f6b64', 2, y, 3, 1); p('#6f6b64', 11, y, 3, 1); } p('#e2c05a', 7, 8, 2, 2);
  p('#120b07', 5, 10, 6, 14); p('#2a1c13', 5, 15, 6, 2); p('#4a3a2c', 5, 18, 6, 2); p('#7a6a56', 5, 21, 6, 3); p('#9a8a72', 5, 21, 6, 1); p(f.lit ? LAMP : '#c9a04a', 5, 11, 1, 2); p('#0004', 0, 24, 16, 2);
}];
GOODS_GROW.tunnel = { cut: 0, add: [0, 0, 0, 0], two: (t) => { t('#c3c9cf', 2, 12, 3, 1); t('#c3c9cf', 11, 12, 3, 1); }, three: (t) => { t(GOLD, 4, 7, 8, 1); lamp(t, 0, 12); lamp(t, 13, 12); } };

// ---------- enerji ve makineler ---------- dönen parçaları render.js `machine` çizer
const lampOn = (p, f, x, y) => p(f.lit ? '#ffe08a' : '#c9a04a', x, y, 2, 2);
Object.assign(GOODS_ART, {
  pole: [16, 36, (p) => { post(p, 7, 3, 31); beam(p, 2, 6, 12); for (const x of [2, 7, 12]) p('#cfe0e4', x, 3, 2, 3); p('#6f6b64', 5, 32, 6, 3); }],
  windmill: [32, 52, (p, g, f) => { for (let i = 0; i < 30; i++) { const w = 14 + Math.round(i / 4); p(tint('#d6cbb0', -i * 0.006), 16 - (w >> 1), 18 + i, w, 1); p('#efe6cf', 16 - (w >> 1), 18 + i, 2, 1); } tiles(p, 6, 8, 20, 11, '#8a4a38'); door(p, 12, 37, 8, 11); pane(p, f, 14, 26, 4, 5); base(p, 4, 47, 24); }],
  boiler: [32, 48, (p, g, f) => { chimney(p, 23, 0, 28, '#6f675e'); base(p, 1, 43, 30); p(IRON, 2, 18, 22, 25); p('#6a6560', 3, 19, 6, 23); p(STEEL, 2, 18, 22, 2); for (const y of [25, 34]) p(GOLD, 2, y, 22, 1); p(DARK, 7, 33, 11, 9); p(f.lit ? '#ff9a3c' : '#c9602a', 8, 36, 9, 5); disc(p, 13, 26, 3, '#e8ecf0'); p('#26262b', 24, 38, 7, 5); p('#5b5d68', 25, 37, 4, 1); }],
  flywheel: [16, 26, (p) => { base(p, 0, 21, 16); post(p, 1, 11, 11); post(p, 13, 11, 11); disc(p, 8, 11, 7, IRON); disc(p, 8, 11, 5, '#6a6560'); }],
  reactor: [32, 50, (p, g, f) => { base(p, 1, 45, 30); stones(p, 2, 30, 28, 15, '#6e6a80', 4); for (const x of [4, 25]) post(p, x, 8, 24, 3); p(STEEL, 3, 6, 26, 2); disc(p, 16, 20, 10, '#2f7f80'); disc(p, 16, 20, 8, f.lit ? '#a9f0ea' : '#5fc8c0'); disc(p, 14, 17, 3, '#ffffff'); p(GOLD, 2, 30, 28, 1); }],
  pump: [16, 26, (p) => { base(p, 1, 21, 14); p('#3f7f95', 3, 10, 9, 12); p('#8fd0e6', 3, 10, 2, 12); p(STEEL, 2, 8, 11, 2); p(IRON, 7, 2, 2, 6); p(IRON, 2, 2, 10, 2); p(STEEL, 12, 14, 4, 3); }],
  autosaw: [32, 36, (p, g, f) => { base(p, 1, 31, 30); planks(p, 2, 18, 28, 13); p(IRON, 2, 16, 28, 2); p('#6b4a2c', 3, 11, 12, 5); p('#c9965a', 14, 11, 2, 5); p(IRON, 25, 5, 4, 12); lampOn(p, f, 26, 7); }],
  floodlight: [16, 34, (p, g, f) => { p(IRON, 7, 9, 2, 22); p('#6f6b64', 4, 30, 8, 3); p(IRON, 2, 2, 12, 8); p(f.lit ? '#fff6cf' : '#b9c4c8', 3, 3, 10, 6); p('#ffffff', 4, 4, 3, 2); }],
  drill: [32, 48, (p) => { base(p, 1, 43, 30); for (let i = 0; i < 38; i++) { const q = Math.round(i / 3.2); p(IRON, 14 - q, 5 + i, 2, 1); p('#6a6560', 16 + q, 5 + i, 2, 1); } for (const [x, y, w] of [[11, 16, 10], [8, 27, 16], [4, 38, 24]]) p(STEEL, x, y, w, 1); p(GOLD, 12, 3, 8, 3); }],
  automat: [16, 30, (p, g, f) => { base(p, 1, 25, 14); p('#8a6a34', 3, 12, 10, 13); p('#c9a04a', 3, 12, 3, 13); p(STEEL, 4, 5, 8, 7); lampOn(p, f, 5, 7); lampOn(p, f, 9, 7); p(IRON, 0, 14, 3, 7); p(IRON, 13, 14, 3, 7); }],
  heater: [16, 28, (p, g, f) => { base(p, 1, 23, 14); p('#8a3a2c', 2, 8, 12, 15); for (let x = 3; x < 13; x += 3) p(f.lit ? '#ff9a3c' : '#d9604a', x, 10, 2, 11); p(IRON, 1, 6, 14, 2); }],
  coil: [16, 42, (p) => { base(p, 1, 37, 14); p(IRON, 6, 12, 4, 25); for (let y = 14; y < 36; y += 3) p('#c8743c', 4, y, 8, 2); disc(p, 8, 8, 6, STEEL); disc(p, 7, 6, 2, '#ffffff'); }],
});

// ---------- ulaşım ---------- araçlar sağa bakar; V: yukarı ya da aşağı giderken
const wheels = (p, y, ...xs) => { for (const x of xs) { p('#2a1c13', x, y, 5, 5); p(STEEL, x + 1, y + 1, 3, 3); p('#2a1c13', x + 2, y + 2, 1, 1); } };
Object.assign(GOODS_ART, {
  stop: [32, 34, (p, g, f) => {
    p('#0003', 0, 31, 32, 3); planks(p, 0, 24, 32, 8, '#96703f'); p('#c9965a', 0, 24, 32, 1); for (const x of [2, 27]) post(p, x, 9, 16); planks(p, 5, 13, 20, 11, '#b08a56'); pane(p, f, 8, 15, 5, 6); door(p, 17, 14, 6, 10, '#3f6d86');
    tiles(p, 0, 3, 32, 9, '#3f6d86'); p('#e2c05a', 13, 0, 7, 7); p('#5b3b24', 15, 2, 3, 3); p(f.lit ? LAMP : '#c9a04a', 3, 13, 2, 3); p(f.lit ? LAMP : '#c9a04a', 27, 13, 2, 3);
  }],
  steam: [38, 24, (p, g, f) => {
    p('#26262b', 7, 6, 20, 11); p('#4a4d58', 7, 6, 20, 3); p(GOLD, 12, 6, 1, 11); p(GOLD, 20, 6, 1, 11); p('#26262b', 24, 0, 5, 7); p('#5b5d68', 23, 0, 7, 2); p('#a8412f', 0, 3, 9, 14); p('#c9604a', 0, 3, 9, 2); p(f.lit ? LAMP : '#bfe0ea', 2, 6, 5, 5); p('#8a3a2c', 0, 1, 11, 2);
    p('#a8412f', 27, 8, 5, 9); p(f.lit ? '#fff0b8' : GOLD, 31, 8, 3, 3); p('#6a6560', 0, 17, 34, 2); p(IRON, 32, 17, 5, 4); wheels(p, 18, 2, 11, 18, 25); p(STEEL, 12, 20, 14, 1);
  }],
  steamV: [18, 30, (p, g, f) => { p('#a8412f', 1, 2, 16, 24); p('#c9604a', 1, 2, 16, 2); p('#26262b', 3, 6, 12, 18); p('#4a4d58', 3, 6, 3, 18); p('#26262b', 6, 0, 6, 8); p('#5b5d68', 5, 0, 8, 2); p(f.lit ? '#fff0b8' : GOLD, 7, 13, 4, 4); p(GOLD, 3, 20, 12, 1); p(IRON, 2, 25, 14, 4); p(STEEL, 1, 24, 16, 1); }],
  coach: [32, 22, (p, g, f) => { p('#3f6d86', 1, 3, 30, 13); p('#5a8ca7', 1, 3, 30, 2); p('#2c5067', 0, 1, 32, 2); for (const x of [4, 11, 18, 25]) p(f.lit ? LAMP : '#bfe0ea', x, 6, 4, 5); p(GOLD, 1, 13, 30, 1); p(IRON, 1, 16, 30, 2); wheels(p, 17, 4, 22); }],
  truck: [30, 20, (p) => { p('#5b3b24', 1, 7, 28, 8); planks(p, 2, 8, 26, 6, '#96703f'); crate(p, 4, 2); crate(p, 11, 1, '#b98850'); sack(p, 18, 1); sack(p, 23, 2, '#c9b07a'); p(IRON, 0, 14, 30, 2); wheels(p, 15, 4, 20); }],
  wagonV: [16, 24, (p, g, f) => { p('#3f6d86', 1, 2, 14, 19); p('#5a8ca7', 1, 2, 14, 2); p('#2c5067', 3, 5, 10, 14); p(f.lit ? LAMP : '#bfe0ea', 4, 7, 8, 5); p(IRON, 2, 21, 12, 3); }],
  tram: [46, 30, (p, g, f) => {
    p(IRON, 22, 0, 1, 7); p(IRON, 18, 0, 9, 1); p('#e8dcc0', 1, 7, 44, 9); p('#c8382b', 1, 16, 44, 8); p('#e2604f', 1, 16, 44, 1); p('#8d2f28', 0, 5, 46, 3); p('#c8382b', 2, 5, 42, 1);
    for (const x of [3, 10, 24, 31, 38]) p(f.lit ? '#ffe08a' : '#bfe0ea', x, 9, 5, 6); p('#8a5f3a', 17, 9, 5, 14); p(f.lit ? '#ffe08a' : '#bfe0ea', 18, 10, 3, 6); p(f.lit ? '#fff6cf' : GOLD, 43, 18, 3, 3); p(GOLD, 1, 21, 44, 1); p(IRON, 2, 24, 42, 2); wheels(p, 24, 6, 13, 28, 35);
  }],
  tramV: [18, 36, (p, g, f) => { p(IRON, 8, 0, 2, 6); p(IRON, 4, 0, 10, 1); p('#8d2f28', 0, 5, 18, 3); p('#e8dcc0', 1, 8, 16, 11); p(f.lit ? '#ffe08a' : '#bfe0ea', 3, 9, 12, 8); p('#c8382b', 1, 19, 16, 12); p('#e2604f', 1, 19, 16, 1); p(f.lit ? '#fff6cf' : GOLD, 7, 22, 4, 4); p(GOLD, 1, 28, 16, 1); p(IRON, 2, 31, 14, 4); }],
  cartV: [16, 30, (p) => { p('#7a5a3a', 5, 14, 6, 12); p('#96704a', 5, 14, 3, 12); p('#7a5a3a', 5, 10, 6, 6); p('#3a2616', 6, 9, 1, 2); p('#3a2616', 9, 9, 1, 2); for (const x of [5, 9]) p('#5a4028', x, 25, 2, 5); planks(p, 1, 2, 14, 9, '#96703f'); sack(p, 2, 0); crate(p, 8, 0); p('#2a1c13', 0, 7, 2, 7); p('#2a1c13', 14, 7, 2, 7); }],
  wirepost: [8, 34, (p) => { p('#0003', 1, 32, 6, 2); p(IRON, 3, 2, 2, 31); p('#6a6560', 3, 2, 1, 31); p(IRON, 0, 3, 8, 1); p('#cfe0e4', 1, 1, 2, 2); p('#cfe0e4', 5, 1, 2, 2); }],
});
