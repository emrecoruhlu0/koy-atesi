// Tüm görseller kodla çizilir; dış dosya yok. 1 kare = 16 piksel.
import { BUILD_ART, FOE_ART, drawTree } from './art.js';
import { EXTRA_ART, hearth } from './art_extra.js';
import { SAGA_ART } from './art_saga.js';
import { GROW as BASE_GROW } from './grow.js';
import { GOODS_ART, GOODS_GROW } from './art_goods.js';
import { CITY_ART, CITY_FLAT } from './art_city.js';
import { MODERN_ART, MODERN_FLAT } from './art_modern.js';
import { MINE_ART, MINE_FLAT, MINE_GROW } from './art_mine.js';
const GROW = { ...BASE_GROW, ...GOODS_GROW, ...MINE_GROW };
export const T = 16;
const cache = new Map();

export function hash(x, y, k = 0) {
  let h = Math.imul(x + 101, 374761393) ^ Math.imul(y + 57, 668265263) ^ Math.imul(k + 13, 1274126177);
  h = Math.imul(h ^ (h >>> 13), 1274126177);
  return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
}
export function make(key, w, h, draw) {
  let c = cache.get(key);
  if (!c) {
    c = document.createElement('canvas');
    c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true }); // kenar çizgisi pikselleri okur; ekran kartından geri okumak yavaştı
    draw((col, x, y, ww = 1, hh = 1) => { g.fillStyle = col; g.fillRect(x, y, ww, hh); }, g);
    cache.set(key, c);
  }
  return c;
}
/** Şeklin çevresine ince koyu bir çizgi çeker; kalabalıkta ve çimende seçilsin. */
export function outline(g, w, h, foot = h, color = '#1d140ec0') {
  const d = g.getImageData(0, 0, w, h).data, on = (x, y) => x >= 0 && y >= 0 && x < w && y < foot && d[(y * w + x) * 4 + 3] > 200;
  g.fillStyle = color;
  for (let y = 0; y < foot; y++) for (let x = 0; x < w; x++) if (!on(x, y) && (on(x - 1, y) || on(x + 1, y) || on(x, y - 1) || on(x, y + 1))) g.fillRect(x, y, 1, 1);
}
/** Kış: her sütunun en üstüne kar oturur. */
function snowcap(g, w, h) {
  const d = g.getImageData(0, 0, w, h).data;
  for (let x = 0; x < w; x++) for (let y = 0; y < h * 0.62; y++) if (d[(y * w + x) * 4 + 3] > 200) {
    const n = 2 + ((hash(x >> 1, w, 41) * 3) | 0);
    g.fillStyle = '#f4f8fa'; g.fillRect(x, y, 1, n); g.fillStyle = '#c3d2da'; g.fillRect(x, y + n, 1, 1);
    break;
  }
}
const DRAW = { ...BUILD_ART, ...EXTRA_ART, ...SAGA_ART, ...GOODS_ART, ...CITY_ART, ...MODERN_ART, ...MINE_ART, ...FOE_ART,
  hen: [8, 8, (p) => { p('#0003', 1, 7, 6, 1); p('#f0e6d0', 1, 3, 5, 3); p('#d9cbb0', 1, 5, 4, 1); p('#f0e6d0', 5, 1, 2, 3); p('#c8382b', 5, 0, 2, 1); p('#e8a03f', 7, 2, 1, 1); p('#cbb891', 0, 2, 1, 2); p('#e8a03f', 3, 6, 1, 1); }],
  sheep: [13, 10, (p) => { p('#0003', 1, 9, 11, 1); p('#3b3128', 3, 7, 1, 2); p('#3b3128', 8, 7, 1, 2); p('#e9e4d6', 1, 1, 9, 6); p('#f7f3e8', 2, 0, 7, 3); p('#cfc8b6', 1, 6, 9, 1); p('#4a4038', 9, 2, 3, 4); p('#e9e4d6', 9, 1, 2, 2); }],
  cow: [18, 12, (p) => { p('#0003', 1, 11, 15, 1); for (const x of [2, 4, 10, 12]) p('#cbbfa8', x, 8, 1, 3); p('#efe7d6', 1, 2, 13, 6); p('#5a3b26', 3, 2, 4, 3); p('#5a3b26', 9, 4, 4, 3); p('#efe7d6', 13, 1, 4, 5); p('#5a3b26', 13, 1, 2, 2); p('#e0a08c', 15, 4, 2, 2); p('#d8c9a6', 13, 0, 1, 1); p('#e0a08c', 8, 8, 2, 1); p('#5a3b26', 0, 3, 1, 4); }],
};
const AGED = new Set(['center', 'house']); // çağla değişen çizimler
const FLAT = new Set(['channel', 'levee', ...CITY_FLAT, ...MODERN_FLAT, ...MINE_FLAT, 'wirepost', 'passfloor', 'daisy', 'tulip', 'lavender', 'rose', 'sunflower', 'farm', 'garden', 'pen', 'trap', 'moat', 'sprung', 'road', 'site', 'dirt', 'deck', 'claypit', 'apiary', 'lode_ore', 'lode_coal', 'lode_salt', 'lode_gem', 'bridge', 'bridgeV', 'dam', 'damV']), JOINED = new Set(['passage', 'passageV', 'wall', 'rampart', 'gate']), GROUND = new Set([...FLAT, 'elder', 'spring', 'center', 'graveyard', 'flag']);
/** Yükselmiş binanın ham çizimi: ortasına yeni kat girer, üstüne seviyenin süsleri gelir. */
function grown(name, f, g, p) {
  const [w, h, d] = DRAW[name], { cut, rep = 1, add, band, two, three } = GROW[name], k = add[f.lv], c = document.createElement('canvas');
  c.width = w; c.height = h; const cg = c.getContext('2d');
  d((col, x, y, a = 1, b = 1) => { cg.fillStyle = col; cg.fillRect(x, y, a, b); }, cg, f);
  if (cut) g.drawImage(c, 0, 0, w, cut, 0, 0, w, cut);
  g.drawImage(c, 0, cut, w, h - cut, 0, cut + k, w, h - cut);
  if (band) band(p, f, cut, k); else for (let y = 0; y < k; y += rep) { const n = Math.min(rep, k - y); g.drawImage(c, 0, cut, w, n, 0, cut + y, w, n); }
  const low = (col, x, y, a, b) => p(col, x, y + k, a, b);
  two(p, low, f); if (f.lv > 2) three(p, low, f);
}
/** o: { snow, lit, season, tone, step, lv }. Aynı seçeneklerle çağrılınca hazır çizim döner. */
export function sprite(name, o = {}) {
  if (name === 'house' && o.cls >= 2) name = `home${o.cls}`; // sınıf atlayan evin kendi çizimi var
  const [w, h, d] = DRAW[name], foe = FOE_ART[name], f = { lit: false, snow: false, season: 'autumn', tone: 0, step: 0, age: 0, ...o }, lv = GROW[name] && f.lv > 1 ? f.lv : 1, H = h + (lv > 1 ? GROW[name].add[lv] : 0);
  const key = `${name}|${f.snow ? 's' : ''}${f.lit ? 'l' : ''}${name === 'farm' || name === 'elder' || name === 'park' ? f.season : ''}${name === 'house' ? f.tone : ''}${AGED.has(name) ? `ç${f.age}` : ''}${name === 'farm' ? `${f.crop ?? ''}${f.rich ? `b${f.rich}` : ''}${f.rust ? 'p' : ''}` : ''}${name === 'center' ? `o${f.lv ?? 1}` : ''}${f.mat ? '|' + f.mat : ''}${name === 'deck' ? `k${f.mask ?? 10}` : ''}${foe ? f.step : ''}${lv > 1 ? `sv${lv}` : ''}`;
  return make(key, foe ? w + 2 : w, foe ? h + 2 : H, (p, g) => {
    if (foe) { d((c, x, y, a = 1, b = 1) => p(c, x + 1, y + 1, a, b), g, f); outline(g, w + 2, h + 2, h + 2, '#0a0510d0'); return; }
    if (lv > 1) grown(name, f, g, p); else d(p, g, f); if (name === 'center') hearth(p, f.lv ?? 1);
    if (f.snow && !GROUND.has(name) && name !== 'core') snowcap(g, w, H);
    if (!FLAT.has(name) && !JOINED.has(name) && !['hen', 'sheep', 'cow'].includes(name)) outline(g, w, H);
  });
}
/** Yere düşen gölge için tek renk siluet. */
export function shadowOf(name, lv = 1, cls = 0) {
  const s = sprite(name, { lv, cls });
  return make(`${name}|gölge${lv}${cls > 1 ? `s${cls}` : ''}`, s.width, s.height, (p, g) => { g.drawImage(s, 0, 0); g.globalCompositeOperation = 'source-in'; g.fillStyle = '#0c1020'; g.fillRect(0, 0, s.width, s.height); });
}
export function treeSprite(kind, season, big, seed) {
  const W = big ? 27 : 21, H = big ? 34 : 24;
  return make(`t${kind}${season}${big ? 1 : 0}${seed}`, W, H, (p, g) => { drawTree(p, kind, season, big, seed); outline(g, W, H, H, '#14201290'); });
}
/** Yumuşak ışık lekesi: gece ateş ve pencerelerin çevresine renk verir. */
export function glowSprite(color) {
  return make(`ışık${color}`, 64, 64, (p, g) => { const r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, color + 'cc'); r.addColorStop(0.35, color + '55'); r.addColorStop(1, color + '00'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); });
}
// 12×12 kaynak sembolleri
const SYMBOL = {
  wood: (p) => { p('#6d4726', 1, 6, 8, 4); p('#8f6236', 1, 6, 8, 1); p('#6d4726', 3, 2, 7, 4); p('#8f6236', 3, 2, 7, 1); p('#e0b983', 8, 6, 3, 4); p('#a87843', 9, 7, 1, 2); p('#e0b983', 9, 2, 2, 4); p('#a87843', 10, 3, 1, 2); p('#4f3219', 1, 10, 9, 1); },
  stone: (p) => { p('#8d8980', 2, 4, 8, 6); p('#b9b5ab', 3, 2, 5, 3); p('#a39f95', 1, 6, 5, 4); p('#d2cec4', 4, 3, 3, 1); p('#66625b', 1, 10, 10, 1); p('#66625b', 7, 5, 1, 4); p('#8d8980', 10, 6, 1, 4); },
  food: (p) => { p('#b98f35', 5, 5, 2, 7); for (const y of [1, 4, 7]) { p('#efc95a', 2, y + 1, 3, 2); p('#efc95a', 7, y + 1, 3, 2); p('#fbe08c', 3, y + 1, 1, 1); p('#fbe08c', 8, y + 1, 1, 1); } p('#efc95a', 5, 0, 2, 3); },
  mana: (p) => { p('#4fb3b0', 3, 3, 6, 6); p('#4fb3b0', 5, 0, 2, 12); p('#4fb3b0', 4, 1, 4, 10); p('#a8f0e8', 4, 3, 2, 5); p('#e6fffb', 5, 2, 1, 3); p('#2f7f80', 7, 7, 2, 2); },
  lore: (p) => { p('#7d4a94', 0, 2, 12, 9); p('#efe6cf', 1, 1, 5, 9); p('#efe6cf', 6, 1, 5, 9); p('#b9a988', 6, 1, 1, 9); for (const y of [3, 5, 7]) { p('#8d7d60', 2, y, 3, 1); p('#8d7d60', 8, y, 2, 1); } },
  sound: (p) => { p('#e9dfcb', 0, 4, 3, 4); p('#e9dfcb', 3, 3, 1, 6); p('#e9dfcb', 4, 2, 1, 8); p('#e9dfcb', 5, 1, 1, 10); p('#e8863a', 7, 4, 1, 4); p('#e8863a', 9, 2, 1, 8); },
  mute: (p) => { p('#a89a82', 0, 4, 3, 4); p('#a89a82', 3, 3, 1, 6); p('#a89a82', 4, 2, 1, 8); p('#a89a82', 5, 1, 1, 10); for (let i = 0; i < 4; i++) { p('#e2604f', 7 + i, 4 + i); p('#e2604f', 10 - i, 4 + i); } },
  pop: (p) => { p('#e0b088', 4, 1, 4, 4); p('#6b4526', 4, 0, 4, 2); p('#4f86a3', 2, 6, 8, 6); p('#6ba3c0', 3, 6, 6, 1); },
  mood: (p) => { p('#d2607a', 1, 2, 4, 4); p('#d2607a', 7, 2, 4, 4); p('#d2607a', 2, 4, 8, 3); p('#d2607a', 3, 7, 6, 2); p('#d2607a', 5, 9, 2, 2); p('#f4a3b4', 2, 3, 2, 1); },
};
SYMBOL.power = (p) => { p('#ffd23f', 6, 0, 3, 3); p('#ffd23f', 4, 3, 4, 2); p('#ffd23f', 3, 5, 7, 2); p('#ffd23f', 5, 7, 3, 2); p('#ffd23f', 4, 9, 2, 2); p('#ffd23f', 3, 11, 1, 1); p('#fff3b0', 6, 0, 1, 3); p('#fff3b0', 4, 3, 1, 2); };
SYMBOL.defence = (p) => { p('#6f8fa8', 2, 1, 8, 6); p('#6f8fa8', 3, 7, 6, 2); p('#6f8fa8', 5, 9, 2, 2); p('#a9c2d3', 2, 1, 4, 5); p('#d5e2ea', 3, 2, 1, 3); };
SYMBOL.threat = (p) => { for (let i = 0; i < 4; i++) { p('#d9a55b', 2 + i, 2 + i, 2, 2); p('#d9a55b', 8 - i, 2 + i, 2, 2); } p('#d9a55b', 5, 6, 2, 5); };
SYMBOL.light = (p) => { p('#8d897f', 4, 8, 4, 4); p('#f2cf83', 3, 2, 6, 6); p('#fff2cc', 4, 3, 3, 3); p('#6b665c', 3, 1, 6, 1); };
SYMBOL.haul = (p) => { p('#a98050', 1, 4, 10, 7); p('#c79c66', 1, 4, 10, 2); p('#7a5a36', 5, 4, 2, 7); p('#c79c66', 3, 2, 6, 2); };
SYMBOL.plank = (p) => { for (const [y, x] of [[2, 1], [5, 0], [8, 1]]) { p('#d9ab6c', x, y, 11, 2); p('#f0cd97', x, y, 11, 1); p('#9b6f3c', x + 10, y, 1, 2); } };
SYMBOL.block = (p) => { p('#9da2aa', 1, 3, 10, 8); p('#d5d9df', 1, 3, 10, 2); p('#70757d', 1, 10, 10, 1); p('#70757d', 6, 5, 1, 5); p('#eef0f3', 2, 3, 4, 1); };
SYMBOL.bread = (p) => { p('#b56f2c', 1, 4, 10, 6); p('#dd9b4c', 2, 3, 8, 5); p('#f4c884', 3, 4, 1, 3); p('#f4c884', 6, 4, 1, 3); p('#f4c884', 9, 4, 1, 3); p('#8a4f1c', 2, 10, 8, 1); };
SYMBOL.fish = (p) => { p('#6fa3b5', 1, 4, 7, 4); p('#6fa3b5', 2, 3, 5, 6); p('#a9d0dc', 2, 4, 5, 1); p('#6fa3b5', 8, 5, 1, 2); p('#6fa3b5', 9, 3, 2, 6); p('#17130f', 3, 5, 1, 1); };
SYMBOL.veg = (p) => { p('#7fae4a', 4, 0, 2, 4); p('#7fae4a', 7, 0, 2, 4); p('#9ccf60', 6, 1, 1, 3); p('#e07a34', 3, 4, 6, 3); p('#e07a34', 4, 7, 4, 2); p('#e07a34', 5, 9, 2, 3); p('#f5a566', 4, 4, 1, 3); };
SYMBOL.stew = (p) => { p('#6b4a2c', 1, 5, 10, 4); p('#6b4a2c', 2, 9, 8, 2); p('#8f6a3c', 0, 4, 12, 2); p('#d99a4e', 2, 4, 8, 1); p('#86b152', 4, 4, 2, 1); p('#d8d2c3', 4, 0, 1, 3); p('#d8d2c3', 7, 1, 1, 2); };
SYMBOL.smoked = (p) => { p('#b5743a', 1, 4, 7, 4); p('#b5743a', 2, 3, 5, 6); p('#e8b873', 2, 4, 5, 1); p('#b5743a', 9, 3, 2, 6); p('#b5743a', 8, 5, 1, 2); p('#d8d2c3', 3, 0, 1, 2); p('#d8d2c3', 6, 0, 1, 2); };
SYMBOL.jerky = (p) => { p('#8a7a5a', 0, 1, 12, 1); for (const [x, c] of [[1, '#a8412f'], [5, '#8f3527'], [8, '#c05a3c']]) { p(c, x, 2, 3, 8); p('#e09a80', x, 3, 1, 5); p('#f0d8c0', x + 1, 6, 1, 2); } };
SYMBOL.fruit = (p) => { p('#6b4a2c', 6, 0, 1, 3); p('#7fae4a', 7, 1, 3, 1); p('#a82c26', 1, 4, 10, 6); p('#a82c26', 2, 3, 8, 8); p('#d8453a', 2, 4, 7, 5); p('#d8453a', 3, 3, 3, 1); p('#ff9a7a', 3, 4, 2, 2); };
SYMBOL.dried = (p) => { p('#8a7a5a', 0, 1, 12, 1); for (const [x, c] of [[1, '#d9722f'], [4, '#6fa044'], [7, '#c9382b'], [10, '#e2b13f']]) { p('#8a7a5a', x, 2, 1, 1); p(c, x, 3, 2, 6); p('#fff4d0', x, 4, 1, 2); } };
SYMBOL.milk = (p) => { p('#c9ccd0', 4, 0, 4, 2); p('#e8ebee', 3, 2, 6, 1); p('#f5f6f4', 2, 3, 8, 8); p('#c9d3da', 8, 3, 2, 8); p('#7fb0d0', 2, 6, 8, 2); };
SYMBOL.egg = (p) => { p('#f0dcb8', 4, 1, 4, 10); p('#f0dcb8', 3, 3, 6, 7); p('#f0dcb8', 2, 5, 8, 4); p('#fff3da', 4, 3, 2, 3); p('#d3b98d', 4, 10, 4, 1); };
SYMBOL.meat = (p) => { p('#b8453a', 3, 2, 7, 6); p('#b8453a', 2, 3, 7, 6); p('#e58a78', 4, 3, 4, 2); p('#efe6d2', 1, 8, 3, 2); p('#efe6d2', 0, 9, 2, 2); p('#efe6d2', 7, 5, 2, 2); };
SYMBOL.wool = (p) => { p('#e9e4d6', 2, 2, 8, 8); p('#e9e4d6', 1, 4, 10, 4); p('#e9e4d6', 4, 1, 4, 10); p('#b9b09c', 3, 4, 6, 1); p('#b9b09c', 2, 6, 7, 1); p('#b9b09c', 4, 8, 5, 1); };
SYMBOL.ore = (p) => { p('#6f6b64', 1, 4, 10, 7); p('#8f8a80', 2, 2, 7, 7); p('#c2653a', 3, 4, 3, 2); p('#c2653a', 7, 6, 3, 3); p('#f0a070', 3, 4, 1, 1); p('#f0a070', 7, 6, 1, 1); };
SYMBOL.coal = (p) => { p('#26262b', 1, 5, 10, 6); p('#3a3b44', 2, 2, 7, 7); p('#7b7e8c', 3, 3, 3, 1); p('#7b7e8c', 7, 6, 2, 1); p('#ff8a4a', 4, 8, 2, 1); };
SYMBOL.salt = (p) => { p('#c3ccd2', 1, 7, 10, 4); p('#f4f7f9', 2, 5, 8, 4); p('#ffffff', 4, 3, 4, 3); p('#a9b4bc', 1, 10, 10, 1); p('#a9b4bc', 7, 7, 1, 1); };
SYMBOL.gem = (p) => { p('#b0407c', 1, 3, 10, 3); p('#b0407c', 2, 6, 8, 2); p('#b0407c', 4, 8, 4, 2); p('#b0407c', 5, 10, 2, 1); p('#ff9ad0', 2, 2, 8, 1); p('#ff9ad0', 2, 3, 3, 2); p('#ffe0f0', 3, 3, 1, 1); };
SYMBOL.honey = (p) => { p('#8a5a34', 3, 0, 6, 2); p('#e2a02f', 2, 2, 8, 9); p('#f7cf62', 2, 3, 3, 6); p('#fff0b8', 3, 4, 1, 3); p('#f4ecd8', 4, 6, 5, 2); };
SYMBOL.herb = (p) => { p('#4f7a34', 5, 3, 2, 9); for (const [x, y] of [[1, 2], [7, 1], [1, 6], [7, 5]]) { p('#6fa044', x, y, 4, 3); p('#a8d870', x, y, 2, 1); } p('#d8a0f0', 5, 0, 2, 3); };
SYMBOL.iron = (p) => { p('#5d636b', 0, 7, 12, 4); p('#8f979d', 1, 6, 10, 3); p('#dfe5ea', 1, 6, 10, 1); p('#5d636b', 3, 3, 7, 3); p('#a9b1b8', 3, 2, 7, 2); p('#eef2f5', 3, 2, 7, 1); };
SYMBOL.copper = (p) => { p('#7a3a1e', 1, 7, 10, 4); p('#c8703c', 1, 6, 10, 3); p('#f0a878', 1, 6, 10, 1); p('#7a3a1e', 3, 3, 7, 3); p('#d8834c', 3, 2, 7, 2); p('#ffc8a0', 3, 2, 7, 1); p('#3f9a86', 8, 8, 2, 2); };
SYMBOL.sulfur = (p) => { p('#9a8418', 1, 8, 10, 3); p('#d8c02e', 2, 5, 8, 4); p('#f7e85a', 3, 3, 5, 3); p('#fffbb0', 4, 3, 2, 1); p('#9a8418', 7, 7, 2, 1); };
SYMBOL.oil = (p) => { p('#1c1a24', 2, 1, 8, 10); p('#3a3550', 3, 1, 2, 10); p('#c0453a', 2, 4, 8, 3); p('#e8685a', 3, 4, 2, 3); p('#6a6580', 2, 1, 8, 1); p('#0d0c12', 2, 10, 8, 1); };
SYMBOL.quartz = (p) => { p('#8a78b8', 4, 1, 4, 10); p('#d8ccf2', 4, 1, 2, 10); p('#ffffff', 5, 1, 1, 7); p('#8a78b8', 1, 5, 3, 6); p('#c0b0e4', 1, 5, 1, 6); p('#a090cc', 8, 4, 3, 7); p('#e8def8', 8, 4, 1, 7); };
SYMBOL.steel = (p) => { p('#2f4a60', 0, 2, 12, 2); p('#a8c4d8', 0, 1, 12, 2); p('#e8f4ff', 0, 1, 12, 1); p('#5a7a92', 4, 4, 4, 4); p('#8fb0c6', 4, 4, 1, 4); p('#2f4a60', 0, 10, 12, 1); p('#a8c4d8', 0, 8, 12, 2); };
SYMBOL.cloth = (p) => { p('#4f7fb0', 1, 2, 10, 9); p('#7fabd6', 1, 2, 10, 2); p('#f2d9b0', 1, 5, 10, 1); p('#f2d9b0', 1, 8, 10, 1); p('#2f5a84', 9, 2, 2, 9); };
SYMBOL.goods = (p) => { p('#8a5a34', 0, 5, 12, 7); p('#b98350', 0, 5, 12, 1); p('#5f3d22', 5, 5, 2, 7); p('#dfe5ea', 1, 2, 3, 3); p('#ff9ad0', 5, 1, 3, 4); p('#f7cf62', 8, 2, 3, 3); };
SYMBOL.gold = (p) => { p('#b57f1e', 3, 1, 6, 10); p('#b57f1e', 1, 3, 10, 6); p('#f7cf62', 3, 2, 6, 8); p('#f7cf62', 2, 3, 8, 6); p('#fff0b0', 3, 3, 2, 3); p('#b57f1e', 5, 4, 2, 4); };
SYMBOL.spring = (p) => { p('#6f9a3f', 5, 6, 2, 6); p('#8fbd55', 7, 8, 3, 2); p('#e88fb0', 3, 1, 6, 6); p('#e88fb0', 2, 2, 8, 4); p('#ffe08a', 5, 3, 2, 2); };
SYMBOL.summer = (p) => { p('#f7cf62', 3, 3, 6, 6); for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5]]) p('#f0a03a', x, y, 2, 2); for (const [x, y] of [[1, 1], [10, 1], [1, 10], [10, 10]]) p('#f0a03a', x, y); };
SYMBOL.autumn = (p) => { p('#c8652b', 3, 2, 6, 7); p('#c8652b', 2, 4, 8, 3); p('#e89a3f', 4, 3, 3, 4); p('#7a3f1c', 5, 5, 1, 7); };
SYMBOL.winter = (p) => { p('#cfe6f2', 5, 0, 2, 12); p('#cfe6f2', 0, 5, 12, 2); for (let i = 0; i < 4; i++) { p('#9fc8de', 2 + i, 2 + i); p('#9fc8de', 9 - i, 2 + i); p('#9fc8de', 2 + i, 9 - i); p('#9fc8de', 9 - i, 9 - i); } };
SYMBOL.event = (p) => { p('#f0c98a', 5, 0, 2, 12); p('#f0c98a', 0, 5, 12, 2); p('#e8863a', 3, 3, 6, 6); p('#ffe9b0', 5, 5, 2, 2); };
SYMBOL.clay = (p) => { p('#8f4f2c', 1, 5, 10, 6); p('#b86c40', 1, 4, 9, 5); p('#d58d5c', 2, 3, 6, 3); p('#efb68a', 3, 3, 3, 1); p('#8f4f2c', 7, 7, 2, 1); };
SYMBOL.coin = (p) => { p('#7d5a2a', 3, 1, 6, 10); p('#7d5a2a', 1, 3, 10, 6); p('#c98f4a', 3, 2, 6, 8); p('#c98f4a', 2, 3, 8, 6); p('#efc58a', 4, 3, 3, 1); p('#7d5a2a', 5, 4, 2, 4); };
SYMBOL.tool = (p) => { p('#8f6236', 5, 4, 2, 8); p('#b98350', 5, 4, 1, 8); p('#9da2aa', 1, 1, 9, 4); p('#d5d9df', 1, 1, 9, 1); p('#70757d', 10, 2, 1, 3); };
SYMBOL.scarf = (p) => { p('#b8453a', 1, 2, 10, 4); p('#dd7262', 1, 2, 10, 1); p('#b8453a', 6, 6, 4, 4); p('#f2d9b0', 3, 2, 2, 4); p('#f2d9b0', 6, 8, 4, 1); p('#8d2f28', 6, 10, 1, 2); p('#8d2f28', 9, 10, 1, 2); };
SYMBOL.charm = (p) => { p('#a08a62', 3, 0, 1, 4); p('#a08a62', 8, 0, 1, 4); p('#a08a62', 4, 0, 4, 1); p('#4a6fae', 3, 4, 6, 7); p('#4a6fae', 2, 5, 8, 5); p('#eef3f8', 4, 6, 4, 3); p('#1f2f4c', 5, 7, 2, 2); };
SYMBOL.toy = (p) => { p('#b98350', 2, 4, 7, 4); p('#b98350', 8, 1, 3, 4); p('#dba873', 2, 4, 7, 1); p('#4a2f1c', 9, 2, 1, 1); p('#8f6236', 2, 8, 1, 2); p('#8f6236', 8, 8, 1, 2); p('#c4553f', 1, 10, 10, 1); };
SYMBOL.treat = (p) => { p('#c98a4a', 2, 5, 8, 6); p('#e8b873', 2, 5, 8, 2); p('#f7e6ea', 3, 2, 6, 3); p('#f2a0bf', 3, 4, 6, 1); p('#c4313f', 5, 0, 2, 2); };
SYMBOL.gear = (p) => { for (const [x, y] of [[5, 0], [5, 10], [0, 5], [10, 5], [1, 1], [9, 1], [1, 9], [9, 9]]) p('#8f6a30', x, y, 2, 2); p('#b8863f', 2, 2, 8, 8); p('#dcb060', 3, 3, 5, 5); p('#2a1c13', 5, 5, 2, 2); };
SYMBOL.dark = (p) => { p('#3a1a3c', 1, 2, 10, 9); p('#6d2f70', 2, 1, 8, 9); p('#241026', 3, 4, 6, 5); p('#ff5ab0', 3, 5, 2, 2); p('#ff5ab0', 7, 5, 2, 2); p('#d25a9c', 1, 0, 1, 3); p('#d25a9c', 10, 0, 1, 3); };
SYMBOL.faith = (p) => { p('#f7cf62', 5, 0, 2, 3); p('#f7cf62', 0, 5, 2, 2); p('#f7cf62', 10, 5, 2, 2); p('#e0b088', 3, 4, 6, 6); p('#f2cda8', 3, 3, 1, 5); p('#f2cda8', 5, 2, 1, 5); p('#f2cda8', 7, 3, 1, 5); p('#e0b088', 9, 5, 2, 3); p('#fff6dc', 4, 10, 5, 2); };
SYMBOL.house = (p) => { p('#a8412f', 5, 0, 2, 2); p('#a8412f', 3, 2, 6, 2); p('#a8412f', 1, 4, 10, 2); p('#d9674e', 5, 0, 1, 2); p('#d9674e', 3, 2, 2, 1); p('#d9674e', 1, 4, 3, 1); p('#e2c08c', 2, 6, 8, 6); p('#b98350', 2, 11, 8, 1); p('#5f3d22', 5, 8, 2, 4); p('#ffd76a', 3, 7, 1, 2); p('#ffd76a', 8, 7, 1, 2); };
SYMBOL.build = (p) => { p('#7a5a36', 1, 1, 2, 11); p('#7a5a36', 9, 1, 2, 11); p('#a98050', 1, 1, 1, 11); p('#a98050', 9, 1, 1, 11); p('#d9ab6c', 0, 0, 12, 2); p('#f0cd97', 0, 0, 12, 1); p('#c79c66', 3, 5, 6, 1); p('#26262b', 3, 6, 6, 6); p('#e8863a', 5, 9, 2, 2); };
SYMBOL.book = (p) => { p('#7a2f28', 1, 1, 10, 10); p('#a8463a', 2, 1, 8, 9); p('#f5ebd2', 3, 2, 6, 7); p('#c9b892', 4, 4, 4, 1); p('#c9b892', 4, 6, 4, 1); p('#e2c05a', 5, 9, 2, 3); };
SYMBOL.lute = (p) => { p('#6e4423', 6, 1, 4, 2); p('#9c6638', 5, 3, 2, 4); p('#b87b44', 2, 5, 6, 6); p('#dfa468', 3, 6, 4, 4); p('#3b2212', 4, 7, 2, 2); p('#f6e8c8', 5, 2, 1, 7); };
SYMBOL.ring = (p) => { p('#b88b32', 2, 4, 8, 7); p('#f2cf68', 3, 5, 6, 5); p('#1f1812', 4, 6, 4, 3); p('#5cd6e8', 4, 1, 4, 3); p('#d8fbff', 5, 1, 2, 2); };
export function symbol(name) {
  const c = document.createElement('canvas');
  c.width = c.height = 14; c.className = 'sym'; c.dataset.sym = name;
  c.getContext('2d').drawImage(make(`sym-${name}`, 14, 14, (p, g) => { SYMBOL[name]((col, x, y, w, h) => p(col, x + 1, y + 1, w, h)); outline(g, 14, 14, 14, '#0e0a07d0'); }), 0, 0);
  return c;
}
/** Araç çubuğu simgesi: çizimi kareye sığdırır. */
export function icon(name, target, o) {
  const s = sprite(name, o), S = (target.width = target.height = 96), g = target.getContext('2d'), k = Math.min(92 / Math.max(s.width, s.height), 4);
  g.imageSmoothingEnabled = false;
  g.drawImage(s, (S - s.width * k) / 2, S - s.height * k - (S - 92) / 2 - Math.max(0, (92 - s.height * k) / 2), s.width * k, s.height * k);
}
