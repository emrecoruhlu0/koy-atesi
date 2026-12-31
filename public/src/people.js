// Köylüler, çocuklar, yaban hayvanları ve köpekler: hepsi kodla çizilir.
import { hash, make, outline } from './sprites.js';
import { tint } from './art.js';

const SKIN = [['#f0c9a4', '#cf9d78'], ['#e0b088', '#b98660'], ['#c58f63', '#9a6a45'], ['#9a6845', '#744a30']];
const HAIR = [['#33241a', '#57402f'], ['#5b3a20', '#7f5633'], ['#8a5a2c', '#b07c44'], ['#c79a4e', '#e6c27a'], ['#9b4524', '#c4663a'], ['#22201f', '#474341']];
const GREY = ['#b9b5ac', '#e2dfd6'];
export const CLOTH = [['#a8503a', '#c9694f', '#7d3828'], ['#3f6d86', '#5a8ca7', '#2c5067'], ['#7a8a3c', '#9aab54', '#59662a'], ['#b0823a', '#cfa254', '#836028'], ['#79507f', '#99709f', '#59385e'], ['#4d7a63', '#6a9a81', '#365a48']];
const LOAD = { copper: '#c8703c', sulfur: '#e8d23a', oil: '#1c1a24', quartz: '#d8ccf2', ore: '#a8552f', coal: '#34353c', salt: '#eef2f4', gem: '#d0609c', herb: '#7fae4a', clay: '#b86c40', wood: '#7a5230', stone: '#a29d92', food: '#e2c05a', fish: '#9fc4cf', veg: '#8abf50', fruit: '#d8453a', milk: '#f5f6f4', egg: '#f0dcb8', meat: '#c04f42' };
const WOOD = '#8a6238', IRON = '#c3c9cf', DARK = '#3a3f45';

/** Köylünün değişmeyen görünümü. Ten ve kıyafet rengi aileden, saç ve sakal kişiden gelir. */
// Komşu halkların kumaşı ve başlığı
const FOLK = {
  pine: { cloth: ['#3f7048', '#5a9464', '#2b5033'], hat: (p) => { p('#6b4a2e', 4, 0, 8, 2); p('#8a6440', 5, -1, 6, 2); p('#a9825a', 5, -1, 2, 1); p('#c9b08a', 3, 7, 9, 2); p('#e6d6b8', 4, 7, 3, 1); } },
  rock: { cloth: ['#7d8794', '#a2adb9', '#59626d'], hat: (p) => { p('#6a4a30', 4, -1, 7, 4); p('#8d6844', 4, -1, 5, 1); p('#4a3320', 3, 2, 3, 4); p('#c9ced6', 4, 2, 7, 1); p('#e8ecf0', 7, 0, 1, 2); } },
  field: { cloth: ['#d9a43a', '#f0c768', '#a87820'], hat: (p) => { p('#0003', 3, 3, 9, 1); p('#d8b85a', 1, 1, 13, 2); p('#f2dc8c', 2, 1, 7, 1); p('#c9a13f', 5, -2, 5, 3); p('#f2dc8c', 5, -2, 3, 1); p('#c8432f', 5, 0, 5, 1); } },
  spring: { cloth: ['#e4e0ee', '#ffffff', '#aaa2c4'], hat: (p) => { p('#7f6cc4', 4, -1, 7, 3); p('#a898e4', 5, -1, 4, 1); p('#7f6cc4', 3, 1, 3, 9); p('#a898e4', 3, 2, 1, 7); p('#7ff0e0', 8, 0, 2, 2); } },
  river: { cloth: ['#2f9a9a', '#5cc4bf', '#1f6d70'], hat: (p) => { p('#6fa03c', 4, 0, 7, 2); p('#a8d460', 5, 0, 2, 1); p('#a8d460', 9, 0, 1, 1); p('#d9c36a', 5, -3, 1, 4); p('#d9c36a', 8, -4, 1, 5); p('#8a5a2c', 8, -4, 1, 2); p('#ffffff', 3, 1, 2, 2); } },
  bridge: { cloth: ['#b8453a', '#dc6d5c', '#842c26'], hat: (p) => { p('#c94f40', 4, -2, 7, 4); p('#f0e2c4', 4, 0, 7, 1); p('#ea8a78', 5, -2, 3, 1); p('#f0e2c4', 6, -1, 5, 1); p('#e2c05a', 9, 0, 1, 2); p('#e2c05a', 5, 10, 6, 1); } },
};
export function lookOf(v) {
  const clan = [...(v.clan ?? '')].reduce((a, c) => (a * 31 + c.charCodeAt(0)) % 9973, v.clan ? 7 : v.id);
  return { skin: Math.floor(hash(clan, 1) * 4), hair: Math.floor((hash(clan, 2) * 0.6 + hash(v.id, 3) * 0.4) * 6), style: Math.floor(hash(v.id, 4) * 7), beard: Math.floor(hash(v.id, 5) * 5), skirt: hash(v.id, 6) < 0.4, cloth: clan % 6, ...(FOLK[v.folk] ? { folk: v.folk } : {}) };
}

// Meslek kıyafetleri. body: gövdenin üstüne, hat: başa, tool: eldeki alet (up: çalışırken kalkık).
const JOBS = {
  food: { body: (p) => { p('#4d6a8c', 6, 10, 5, 5); p('#6684a6', 7, 10, 3, 2); p('#4d6a8c', 6, 8, 1, 2); p('#4d6a8c', 10, 8, 1, 2); },
    hat: (p) => { p('#caa648', 2, 3, 11, 1); p('#e8cc78', 3, 2, 9, 1); p('#e8cc78', 5, 0, 5, 2); p('#a8503a', 5, 2, 5, 1); },
    tool: (p, up) => { up ? (p(WOOD, 13, 1, 1, 13), p(IRON, 14, 1, 3, 1), p(IRON, 16, 2, 1, 2)) : (p(WOOD, 12, 12, 5, 1), p(IRON, 17, 12, 1, 4)); } },
  gardener: { body: (p) => { p('#e6dcb8', 7, 9, 4, 6); p('#c5b98f', 7, 12, 3, 1); p('#6d9a45', 8, 13, 1, 1); },
    hat: (p) => { p('#5f8a3f', 4, 1, 7, 2); p('#7fae4a', 5, 1, 4, 1); p('#5f8a3f', 3, 3, 2, 2); },
    tool: (p, up) => { const y = up ? 9 : 12; p('#8a9aa3', 12, y, 4, 4); p('#b5c4cc', 12, y, 3, 1); p('#8a9aa3', 16, y + 1, 1, 1); p('#8a9aa3', 17, y, 1, 1); if (up) { p('#8fcaf0', 17, y + 2); p('#8fcaf0', 18, y + 4); } } },
  fisher: { body: (p) => { p('#e0ad35', 5, 8, 6, 7); p('#f2c658', 9, 8, 1, 6); p('#a97e20', 5, 8, 1, 7); p('#7d5c17', 8, 9, 1, 5); },
    hat: (p) => { p('#b98a24', 2, 3, 10, 1); p('#e0ad35', 4, 1, 7, 2); p('#f2c658', 5, 0, 4, 1); },
    tool: (p, up) => { for (let i = 0; i < 7; i++) p(WOOD, 11 + i, (up ? 10 : 12) - i, 1, 2); p('#e8eef2a0', 18, up ? 5 : 7, 1, 9); p('#c8382b', 18, 15, 1, 2); } },
  herder: { body: (p) => { p('#e9dfc8', 3, 8, 9, 7); p('#cbbd9e', 3, 8, 2, 7); p('#b8503f', 3, 13, 9, 1); p('#b8503f', 7, 8, 1, 5); p('#f6efdd', 9, 8, 2, 4); },
    hat: (p) => { p('#6a5138', 5, 0, 5, 3); p('#8a6c4d', 5, 0, 4, 1); p('#4c3926', 5, 2, 6, 1); },
    tool: (p, up) => { const y = up ? 0 : 2; p(WOOD, 14, y + 1, 1, 18 - y); p(WOOD, 15, y, 2, 1); p(WOOD, 17, y + 1, 1, 3); } },
  hunter: { body: (p) => { p('#6b4b2e', 5, 8, 6, 6); p('#86623f', 8, 8, 2, 5); p('#4c6b3a', 3, 7, 3, 7); p('#5b3b22', 2, 6, 2, 6); p('#e8e2d2', 2, 4, 1, 2); p('#c8382b', 3, 5, 1, 1); },
    hat: (p) => { p('#4c6b3a', 4, 1, 7, 3); p('#64884e', 5, 1, 4, 1); p('#4c6b3a', 3, 3, 3, 5); },
    tool: (p, up) => { p('#7a4f2a', 13, 5, 1, 2); p('#7a4f2a', 14, 6, 1, 7); p('#7a4f2a', 13, 12, 1, 2); p('#efe9dac0', up ? 11 : 12, 6, 1, 7); if (up) p('#e8e2d2', 11, 9, 5, 1); } },
  wood: { body: (p) => { p('#6a4527', 6, 8, 1, 5); p('#6a4527', 9, 8, 1, 5); },
    hat: (p) => { p('#b23f32', 4, 1, 7, 2); p('#d45d4c', 5, 0, 5, 1); p('#8a2d24', 4, 3, 6, 1); },
    tool: (p, up) => { up ? (p(WOOD, 12, 2, 1, 10), p(IRON, 13, 1, 3, 4), p('#eef2f5', 15, 1, 1, 4)) : (p(WOOD, 12, 11, 6, 1), p(IRON, 15, 12, 4, 3), p('#eef2f5', 15, 14, 4, 1)); } },
  stone: { body: (p) => { p('#6f6050', 6, 9, 5, 6); p('#887763', 7, 9, 3, 1); },
    hat: (p) => { p('#8d9197', 4, 1, 7, 2); p('#b4b9bf', 5, 0, 5, 1); p('#f7cf62', 10, 1, 1, 2); },
    tool: (p, up) => { up ? (p(WOOD, 13, 2, 1, 10), p(DARK, 10, 1, 7, 1), p(IRON, 10, 2), p(IRON, 16, 2)) : (p(WOOD, 12, 12, 5, 1), p(DARK, 17, 9, 1, 7), p(IRON, 16, 15), p(IRON, 16, 9)); } },
  mana: { robe: true, body: (p) => { p('#2f8583', 4, 8, 8, 10); p('#47a5a2', 9, 8, 1, 9); p('#1f5f60', 4, 8, 1, 10); p('#e2c05a', 7, 8, 1, 10); p('#e2c05a', 4, 17, 8, 1); },
    hat: (p) => { p('#2f8583', 4, 1, 7, 2); p('#47a5a2', 5, 0, 5, 1); p('#2f8583', 3, 2, 2, 6); p('#e2c05a', 6, 2, 4, 1); },
    tool: (p, up) => { p(WOOD, 14, 5, 1, 14); p('#6fe0d6', 13, 2, 3, 3); p('#e6fffb', 14, up ? 1 : 2, 1, 2); } },
  lore: { robe: true, body: (p) => { p('#6a4684', 4, 8, 8, 10); p('#8a63a6', 9, 8, 1, 9); p('#4a2f5e', 4, 8, 1, 10); p('#d8b64e', 5, 12, 6, 1); },
    hat: (p) => { p('#6a4684', 3, 2, 9, 1); p('#8a63a6', 5, 0, 5, 2); p('#d8b64e', 11, 2, 1, 3); },
    tool: (p, up) => { p('#7d4a2a', 11, 10, 6, 5); p('#efe6cf', 12, up ? 9 : 10, 4, 4); p('#8d7d60', 13, 11, 2, 1); } },
  craft: { body: (p) => { p('#8a5a34', 6, 9, 5, 7); p('#a8744a', 7, 9, 3, 1); p('#5d3a1f', 7, 12, 3, 1); },
    hat: (p) => { p('#5d3a1f', 4, 3, 7, 1); p('#b7e0ea', 8, 3, 2, 1); },
    tool: (p, up) => { up ? (p(WOOD, 13, 5, 1, 7), p(DARK, 12, 3, 4, 3)) : (p(WOOD, 12, 12, 4, 1), p(DARK, 15, 11, 3, 4)); } },
  heal: { robe: true, body: (p) => { p('#ece9e0', 4, 8, 8, 9); p('#cfcabd', 4, 8, 1, 9); p('#c8382b', 7, 9, 1, 3); p('#c8382b', 6, 10, 3, 1); },
    hat: (p) => { p('#f5f3ec', 4, 1, 7, 2); p('#f5f3ec', 3, 2, 2, 6); p('#c8382b', 7, 1, 2, 1); },
    tool: (p, up) => { const y = up ? 9 : 12; p('#7fae4a', 13, y, 2, 3); p('#b5e07a', 13, y, 1, 1); p('#d8c9a6', 13, y - 1, 2, 1); } },
  build: { body: (p) => { p('#d08a34', 5, 8, 2, 5); p('#d08a34', 9, 8, 2, 5); p('#efb563', 9, 8, 1, 4); p('#5d3a1f', 5, 13, 6, 1); p(IRON, 6, 13, 1, 2); },
    hat: (p) => { p('#d08a34', 4, 2, 7, 1); p('#efb563', 5, 1, 5, 1); p('#d08a34', 3, 3, 2, 2); },
    tool: (p, up) => { up ? (p(WOOD, 13, 4, 1, 8), p(IRON, 12, 2, 4, 3), p('#8d959c', 12, 4, 4, 1)) : (p(WOOD, 12, 12, 4, 1), p(IRON, 15, 10, 3, 4)); } },
  store: { body: (p) => { p('#3f6b5e', 5, 9, 6, 7); p('#5c8f7f', 9, 9, 1, 6); p('#2c4d43', 5, 9, 1, 7); p('#d8c9a6', 6, 12, 3, 2); p('#3f6b5e', 6, 8, 1, 1); p('#3f6b5e', 9, 8, 1, 1); },
    hat: (p) => { p('#2c4d43', 4, 2, 8, 1); p('#3f6b5e', 4, 1, 6, 1); p('#5c8f7f', 5, 0, 4, 1); },
    tool: (p, up) => { const y = up ? 8 : 11; p('#7d4a2a', 11, y, 5, 6); p('#efe6cf', 12, y + 1, 3, 4); p('#6d5c44', 12, y + 2, 2, 1); p('#6d5c44', 12, y + 4, 3, 1); if (up) p('#2a1c16', 15, y, 1, 3); } },
  guard: { body: (p) => { p('#8e959c', 5, 8, 6, 7); p('#b3bac1', 9, 8, 1, 6); p('#a5352b', 7, 9, 3, 7); p('#e0c068', 8, 10, 1, 2); p('#8e959c', 4, 8, 1, 3); },
    hat: (p) => { p('#8e959c', 4, 1, 7, 3); p('#c9d0d6', 5, 0, 5, 1); p('#8e959c', 4, 4, 2, 3); p('#d8dfe4', 7, 1, 2, 2); p('#a5352b', 6, -1, 2, 1); },
    tool: (p, up) => { up ? (p('#7a5a36', 9, 10, 9, 1), p('#e6ebef', 17, 9, 2, 3)) : (p('#7a5a36', 14, 0, 1, 19), p('#e6ebef', 13, -1, 3, 3)); p('#a5352b', 10, 10, 4, 6); p('#c9504a', 10, 10, 4, 1); p('#e0c068', 11, 12, 2, 2); } },
};

/** Aletin başı basamağa göre: taş, bilenmiş, demir, çelik. */
const HEADS = [['#8f8a7e', '#aaa598'], [IRON, '#eef2f5'], ['#dfe6ec', '#ffffff'], ['#8fb4d6', '#e2f2ff']];
/** Bekçi takımı biçimiyle ayrılır: sopa; yuvarlak kalkan; uzun kalkan ve miğfer; boydan kalkan ve sorguçlu miğfer. */
const GEAR = [
  { body: (p) => { p('#7a5a3c', 5, 8, 6, 7); p('#98744f', 9, 8, 1, 6); p('#5a3f28', 5, 12, 6, 1); }, hat: () => {}, tool: (p, up) => { up ? (p(WOOD, 12, 9, 6, 1), p('#6b4a2c', 16, 8, 3, 3)) : (p(WOOD, 14, 6, 1, 9), p('#6b4a2c', 13, 3, 3, 4)); } },
  { body: (p) => { p('#7a5a3c', 5, 8, 6, 7); p('#a5352b', 7, 9, 3, 6); p('#98744f', 5, 8, 6, 1); }, hat: (p) => { p('#6b4a2c', 4, 1, 7, 3); p('#98744f', 5, 0, 5, 1); }, shield: (p) => { p('#8a6238', 10, 10, 5, 5); p('#b98350', 11, 9, 3, 1); p('#b98350', 11, 11, 2, 1); p('#5a3f28', 12, 12, 1, 1); p('#6b4a2c', 11, 15, 3, 1); } },
  JOBS.guard,
  { body: (p) => { p('#5f7f9c', 5, 8, 6, 7); p('#a9c8e2', 9, 8, 1, 6); p('#a5352b', 7, 9, 3, 7); p('#ffd76a', 7, 10, 3, 1); p('#5f7f9c', 4, 8, 1, 4); }, hat: (p) => { p('#5f7f9c', 4, 1, 7, 4); p('#a9c8e2', 5, 0, 5, 1); p('#5f7f9c', 4, 4, 2, 4); p('#22303c', 7, 3, 4, 1); p('#d8453a', 6, -2, 1, 3); p('#d8453a', 4, -2, 2, 2); p('#ff8a70', 6, -2, 1, 1); }, shield: (p) => { p('#5f7f9c', 10, 8, 5, 10); p('#a9c8e2', 10, 8, 5, 1); p('#a9c8e2', 10, 8, 1, 9); p('#ffd76a', 12, 11, 1, 4); p('#ffd76a', 11, 12, 3, 1); } },
];
const spear = (p, up, tip) => { up ? (p('#7a5a36', 9, 10, 9, 1), p(tip, 17, 9, 2, 3)) : (p('#7a5a36', 14, 0, 1, 19), p(tip, 13, -1, 3, 3)); };
for (const [g, tip] of [[1, '#aaa598'], [3, '#cfe8ff']]) GEAR[g].tool = (p, up) => { spear(p, up, tip); GEAR[g].shield(p); };
/** Yükün biçimi: omuzda kütük, karında taş, sırtta çuval, elde kova. */
const HOLD = { wood: 'log', stone: 'hug', clay: 'hug', ore: 'hug', coal: 'hug', copper: 'hug', sulfur: 'hug', milk: 'pail', oil: 'pail', water: 'pail' };
/** Savrulan aletin çapraz hali; izi açık renk. */
const SWING = { wood: IRON, stone: DARK, build: IRON, craft: DARK, food: IRON };
/** pose: 0-3 yürüyüş, 'a' alet yukarıda, 'b' alet işte, 'c' savrulurken. view: 's' yandan, 'f' önden, 'k' arkadan (yalnız yürürken). */
export function villagerSprite(L, { trade = null, pose = 0, carry = null, old = false, cold = false, view = 's', grade = 1, dent = false } = {}) {
  if (trade !== 'guard') dent = false;
  const key = `v${L.skin}${L.hair}${L.style}${L.beard}${L.skirt ? 1 : 0}${L.cloth}${trade}${pose}${carry}${old ? 'o' : ''}${cold ? 'c' : ''}${L.folk ?? ''}${view === 's' ? '' : view}${trade ? `g${grade}${dent ? 'e' : ''}` : ''}`;
  return make(key, 22, 23, (raw, g) => {
    let ox = 0, oy = 0; const p = (c, x, y, w = 1, h = 1) => raw(c, x + 3 + ox, y + 2 + oy, w, h), J = trade === 'guard' ? GEAR[grade] : JOBS[trade], HEAD = HEADS[grade], tp = trade === 'guard' ? p : (c, ...q) => p(c === IRON ? HEAD[0] : c === '#eef2f5' ? HEAD[1] : c, ...q), [S, Sd] = SKIN[L.skin], [H, Hl] = old ? GREY : HAIR[L.hair], [C, Cl, Cd] = FOLK[L.folk]?.cloth ?? CLOTH[L.cloth];
    const work = typeof pose === 'string', side = view === 's', hold = carry ? HOLD[carry] ?? 'sack' : null, f = work ? 0 : pose, robe = J?.robe || (L.skirt && !J);
    const a = f === 1 ? -1 : f === 3 ? 1 : 0;
    // bacaklar
    if (!side) for (const [x, s] of [[5, a], [8, -a]]) { const up = s < 0 ? 1 : 0; if (J?.robe) p('#2c2018', x, 18 - up, 2, 1); else { p('#5a4632', x, 14, 3, 4 - up); p('#3a2a1e', x, 17 - up, 3, 2); } }
    else if (!J?.robe) for (const [x, s, dark] of [[8, -a, 1], [5, a, 0]]) { p(dark ? '#443526' : '#5a4632', x + s, 14, 3, 4); p(dark ? '#2c2018' : '#3a2a1e', x + s, 17, s > 0 ? 4 : 3, 2); }
    else { p('#2c2018', 5 + a, 18, 2, 1); p('#2c2018', 9 - a, 18, 2, 1); }
    // gövde: vururken ve ağır taşırken öne eğilir, aleti kaldırınca doğrulur
    if (side) { ox = pose === 'b' || hold === 'hug' || hold === 'sack' ? 1 : 0; oy = pose === 'b' || hold === 'hug' ? 1 : 0; }
    p(C, 5, 8, 6, 7); p(Cl, 9, 8, 1, 5); p(Cd, 5, 8, 1, 7); p('#4a3422', 5, 13, 6, 1); p('#d8b64e', 8, 13);
    if (robe && !J) { p(C, 4, 14, 8, 4); p(Cl, 9, 14, 1, 4); p(Cd, 4, 14, 1, 4); p(Cl, 4, 17, 8, 1); }
    J?.body(p);
    // kollar
    p(J?.robe ? '#0003' : Cd, 4, 9, 1, 4); p(S, 4, 13 - (a > 0 ? 1 : 0), 1, 2);
    // baş
    p(Sd, 7, 7, 3, 1); p(S, 5, 2, 6, 5); p(S, 6, 7, 4, 1); p(Sd, 5, 6, 1, 1);
    if (side) { p(Sd, 6, 5, 1, 1); p(S, 11, 5); p('#2a1c16', 9, 4, 1, 2); p('#2a1c1655', 9, 3, 2, 1); p('#d98a78', 8, 6, 1, 1); p(Sd, 9, 7, 1, 1); }
    else if (view === 'f') { p('#2a1c16', 6, 4, 1, 2); p('#2a1c16', 9, 4, 1, 2); p('#d98a78', 7, 6, 2, 1); }
    const st = L.style;
    if (st === 0) { p(H, 4, 1, 7, 2); p(H, 4, 3, 2, 2); p(Hl, 6, 1, 3, 1); }
    else if (st === 1) { p(H, 4, 1, 7, 2); p(H, 3, 2, 3, 8); p(Hl, 5, 1, 4, 1); p(Hl, 3, 4, 1, 4); }
    else if (st === 2) { p(H, 4, 1, 7, 2); p(H, 4, 3, 2, 2); p(H, 1, 2, 3, 3); p(Hl, 2, 2, 1, 1); p(Hl, 6, 1, 3, 1); }
    else if (st === 3) { p(H, 4, 1, 7, 2); p(H, 4, 3, 2, 3); p(H, 3, 5, 2, 6); p(Cl, 3, 10, 2, 1); p(H, 3, 11, 1, 2); p(Hl, 6, 1, 3, 1); }
    else if (st === 4) { p(H, 4, 0, 7, 3); p(H, 3, 1, 3, 5); p(Hl, 5, 0, 1, 1); p(Hl, 8, 1, 1, 1); p(Hl, 4, 3, 1, 1); p(H, 10, 2, 1, 1); }
    else if (st === 5) { p(H, 4, 3, 2, 3); p('#fff5', 7, 2, 2, 1); }
    else { p(H, 4, 1, 7, 1); p(H, 4, 2, 3, 3); p(H, 9, 2, 2, 1); p(Hl, 7, 1, 2, 1); }
    if (view === 'k') { p(H, 4, 1, 7, 5); p(H, 5, 6, 5, 1); p(Hl, 6, 2, 1, 3); if (st === 1 || st === 3) p(H, 5, 6, 5, 4); }
    else if (L.beard < 2 && ![1, 2, 3].includes(st)) { p(H, 6, 6, 5, 1); p(H, 6, 7, 4, L.beard ? 1 : 2); p(Sd, 9, 6, 1, 1); }
    if (L.folk) { FOLK[L.folk].hat(p); if (J) { p(C, 5, 8, 6, 2); p(Cl, 9, 8, 1, 2); } } else J?.hat(p); // halkının başlığı işte de başında
    if (cold) { p('#c8d6de', 5, 7, 6, 1); p(Cl, 6, 7, 4, 2); p(Cl, 4, 8, 2, 3); }
    // yük ya da alet
    if (carry) {
      const c = LOAD[carry] ?? '#c9b27a';
      if (hold === 'log') { if (side) { p(tint(c, -0.25), 0, 9, 17, 1); p(c, 0, 6, 17, 3); p(tint(c, 0.25), 0, 6, 17, 1); p('#e0b983', 16, 6, 1, 3); p('#a87843', 16, 7, 1, 1); } else { p(c, 9, 4, 4, 6); p('#e0b983', 9, 4, 4, 3); p('#a87843', 10, 5, 2, 1); } }
      else if (hold === 'hug') { const x = side ? 10 : 5; p(c, x, 11, 6, 5); p(tint(c, 0.3), x + 1, 11, 3, 1); p(tint(c, -0.35), x, 15, 6, 1); }
      else if (hold === 'sack') { const x = side ? 0 : 5, y = side ? 6 : view === 'k' ? 8 : 9; p('#8f6a3c', x, y, 6, 7); p('#b08a56', x, y, 5, 2); p('#6d4d29', x, y + 6, 6, 1); p(c, x + 1, y - 1, 4, 1); p('#6d4d29', x + 3, y + 2, 1, 3); }
      else if (hold === 'pail') { p('#9aa3aa', 11, 9, 4, 6); p('#c8d0d6', 11, 9, 1, 5); p(c, 11, 8, 4, 1); }
      if (hold === 'log') { p(Cl, 11, 8, 1, 3); p(S, 11, 7, 1, 1); } else if (hold === 'sack') { p(Cl, 9, 9, 2, 1); p(S, 11, 8, 1, 2); } else if (view !== 'k') { p(Cl, 10, 10, 1, 2); p(S, 10, 12, 2, 1); }
    } else if (J) {
      const up = trade === 'guard' ? pose === 'a' : work ? pose === 'a' : true;
      if (pose === 'c' && SWING[trade]) { for (let i = 0; i < 6; i++) p(WOOD, 12 + i, 10 - i, 1, 1); tp(SWING[trade], 16, 3, 3, 3); tp('#eef2f5', 18, 3, 1, 3); for (const [x, y] of [[13, 1], [16, 1], [18, 7], [18, 9]]) p('#fff8', x, y, 1, 1); } else J.tool(tp, up); if (dent) { p('#2a1c13', 14, 10, 1, 2); p('#2a1c13', 13, 11, 1, 1); p('#e0b983', 12, 14, 1, 1); } p(J.robe ? '#0002' : Cl, 11, 9, 1, 2); p(S, 11, 11, 2, 1);
    } else { p(Cl, 11, 9, 1, 4); p(S, 11, 13 - (a < 0 ? 1 : 0), 1, 2); if (old) { p(WOOD, 13, 9, 1, 10); p(WOOD, 12, 9, 2, 1); } }
    outline(g, 22, 23, 21);
    raw('#0004', 6, 21, 11, 1);
  });
}
/** Çocuk: iri başlı, kısa bacaklı; ailesinin rengini giyer. */
export function childSprite(L, pose) {
  return make(`k${L.skin}${L.hair}${L.style}${L.cloth}${pose}${L.folk ?? ''}`, 13, 16, (raw, g) => {
    const p = (c, x, y, w = 1, h = 1) => raw(c, x + 1, y + 1, w, h), [S, Sd] = SKIN[L.skin], [H, Hl] = HAIR[L.hair], [C, Cl, Cd] = FOLK[L.folk]?.cloth ?? CLOTH[L.cloth], a = pose === 1 ? -1 : pose === 3 ? 1 : 0;
    p('#4a3828', 3 + a, 11, 2, 2); p('#33261b', 6 - a, 11, 2, 2);
    p(C, 3, 7, 5, 4); p(Cl, 6, 7, 1, 4); p(Cd, 3, 7, 1, 4); p('#f0e6d0', 5, 7, 2, 1); p(S, 2, 8 + (a > 0 ? -1 : 0), 1, 2); p(S, 8, 8 + (a < 0 ? -1 : 0), 1, 2);
    p(S, 3, 2, 6, 5); p(Sd, 3, 6, 4, 1); p('#2a1c16', 7, 4, 1, 2); p('#e59a86', 6, 5);
    p(H, 2, 1, 7, 2); p(H, 2, 2, 2, 3); p(Hl, 4, 1, 3, 1); if (L.folk) { p(C, 2, 2, 7, 1); p(Cl, 4, 2, 2, 1); }
    if (L.style === 1 || L.style === 3) { p(H, 1, 3, 2, 4); p(CLOTH[(L.cloth + 1) % 6][1], 1, 4, 2, 1); } else if (L.style === 4) { p(H, 3, 0, 5, 1); } else if (L.style === 2) p(H, 0, 2, 2, 2);
    outline(g, 13, 16, 14); raw('#0004', 2, 14, 8, 1);
  });
}

// ---------- hayvanlar ----------
/** Dört ayaklı gövdesi: bacaklar adımla açılır. */
const legs = (p, c, xs, y, h, step) => xs.forEach((x, i) => p(c, x + (step ? (i % 2 ? 1 : -1) : 0), y, 1, h));
const BEASTS = {
  hen: [11, 10, (p, s) => { legs(p, '#d8923a', [4, 6], 7, 2, s); p('#8a5a34', 2, 3, 6, 4); p('#6a4022', 2, 5, 4, 2); p('#b07c44', 4, 3, 3, 1); p('#2f4a3c', 0, 1, 2, 4); p('#a8503a', 7, 1, 2, 3); p('#c8382b', 7, 0, 2, 1); p('#e8a03f', 9, 2, 1, 1); p('#1d140e', 8, 2); }],
  sheep: [17, 14, (p, s) => { legs(p, '#4b3b2c', [4, 6, 10, 12], 9, 4, s); p('#8d6e4c', 2, 3, 11, 6); p('#a98862', 3, 2, 8, 2); p('#e0d3b8', 4, 8, 7, 1); p('#6d5237', 2, 6, 3, 3); p('#6d5237', 12, 2, 4, 4); p('#d9c9a4', 11, 1, 3, 1); p('#d9c9a4', 10, 2, 1, 3); p('#bda97c', 11, 5, 2, 1); p('#1d140e', 14, 3); }],
  cow: [23, 17, (p, s) => { legs(p, '#2e211a', [4, 6, 14, 16], 11, 5, s); p('#4c3527', 2, 4, 16, 8); p('#66493a', 3, 3, 14, 2); p('#38261c', 2, 9, 15, 3); p('#a88f6f', 6, 4, 9, 1); p('#4c3527', 17, 3, 4, 6); p('#c7b498', 19, 7, 2, 2); p('#e8dcc0', 16, 1, 1, 3); p('#e8dcc0', 20, 1, 1, 3); p('#1d140e', 19, 4); p('#2e211a', 1, 4, 1, 6); }],
  deer: [19, 20, (p, s) => { legs(p, '#8a5b36', [4, 6, 11, 13], 13, 6, s); p('#b57c48', 3, 8, 11, 5); p('#cf9a63', 4, 7, 9, 2); p('#eadcc0', 5, 12, 7, 1); for (const [x, y] of [[5, 9], [8, 8], [10, 10], [7, 11]]) p('#eadcc0', x, y); p('#f2e8d4', 2, 8, 2, 2); p('#b57c48', 12, 5, 3, 5); p('#b57c48', 13, 4, 4, 3); p('#4a2f1c', 16, 5, 1, 2); p('#1d140e', 14, 5); p('#8a6b47', 12, 1, 1, 3); p('#8a6b47', 15, 1, 1, 3); p('#8a6b47', 11, 0, 1, 2); p('#8a6b47', 16, 0, 1, 2); p('#8a6b47', 13, 2); }],
  // İri, kum rengi; yüzü ve kulakları kara
  kangal: [20, 15, (p, s) => { legs(p, '#c79f6a', [4, 6, 11, 13], 9, 5, s); p('#d9b47e', 3, 4, 12, 6); p('#ecd0a0', 4, 4, 9, 1); p('#f0e2c6', 5, 9, 8, 1); p('#d9b47e', 1, 2, 2, 3); p('#d9b47e', 0, 1, 2, 2); p('#d9b47e', 13, 1, 4, 5); p('#33261d', 16, 3, 3, 2); p('#33261d', 13, 1, 2, 3); p('#8f2f27', 12, 5, 2, 2); p('#e0c068', 13, 7); p('#1d140e', 16, 2); }],
  // Siyah beyaz, uzun tüylü
  collie: [18, 14, (p, s) => { legs(p, '#e9e4da', [4, 6, 10, 12], 9, 4, s); p('#2b2a2e', 3, 4, 10, 5); p('#45434a', 4, 4, 7, 1); p('#f2eee4', 10, 5, 3, 4); p('#2b2a2e', 0, 5, 3, 2); p('#f2eee4', 0, 6, 1, 1); p('#2b2a2e', 12, 2, 4, 4); p('#f2eee4', 14, 2, 1, 2); p('#f2eee4', 15, 4, 2, 2); p('#17130f', 17, 4); p('#2b2a2e', 12, 1, 1, 2); p('#5a9bd0', 14, 3); }],
  // İnce, uzun bacaklı
  hound: [19, 15, (p, s) => { legs(p, '#8d8078', [4, 5, 12, 13], 8, 6, s); p('#a89a90', 3, 4, 11, 3); p('#a89a90', 10, 5, 4, 3); p('#c4b8ae', 4, 4, 8, 1); p('#8d8078', 0, 6, 3, 1); p('#a89a90', 13, 2, 2, 4); p('#a89a90', 14, 2, 5, 2); p('#6f635c', 13, 1, 1, 3); p('#1d140e', 18, 2); p('#1d140e', 15, 2); p('#3f6d86', 13, 5, 2, 1); }],
  // Küçük, tüylü, kıvrık kuyruklu
  spitz: [13, 11, (p, s) => { legs(p, '#e6cfa6', [3, 5, 7, 8], 7, 3, s); p('#f4e6c8', 2, 4, 7, 4); p('#fff8e8', 3, 4, 5, 1); p('#f4e6c8', 0, 1, 3, 4); p('#fff8e8', 1, 1, 1, 2); p('#f4e6c8', 7, 2, 4, 4); p('#d9b98a', 7, 1, 1, 2); p('#d9b98a', 10, 1, 1, 2); p('#1d140e', 9, 3); p('#1d140e', 11, 4); p('#d2607a', 7, 6, 3, 1); }],
};
// Atlar: dört don. Son dördü eyerli.
[['#7a4526', '#99603a', '#56301a', '#1f1612'], ['#b9b8b4', '#dcdad4', '#8b8a88', '#f0ede4'], ['#33302f', '#4d4846', '#1d1b1b', '#100e0e'], ['#a85c2c', '#c97e48', '#7d4120', '#dba866']].forEach(([C, Cl, Cd, M], i) => {
  for (const tack of [false, true]) BEASTS[`horse${i}${tack ? 'e' : ''}`] = [26, 21, (p, s) => {
    legs(p, Cd, [6, 8, 16, 18], 13, 7, s); legs(p, '#17120f', [6, 8, 16, 18], 19, 1, s); p(C, 4, 7, 16, 6); p(Cl, 5, 7, 13, 2); p(Cd, 5, 12, 14, 1); p(C, 3, 8, 2, 4);
    p(M, 1, 7, 3, 3); p(M, 0, 9, 3, 6); p(C, 16, 4, 5, 6); p(C, 18, 2, 4, 4); p(C, 20, 2, 5, 4); p(Cl, 20, 2, 3, 1); p(Cd, 23, 5, 2, 1); p(C, 19, 0, 1, 2); p(M, 16, 2, 3, 3); p(M, 15, 4, 2, 4); p('#120d0a', 21, 3);
    if (tack) { p('#8f3b2e', 8, 6, 7, 5); p('#c8604e', 8, 6, 7, 1); p('#e2c05a', 8, 10, 7, 1); p('#4a2f1c', 9, 5, 5, 2); p('#4a2f1c', 22, 2, 1, 4); }
  }];
});
export function beastSprite(name, step = 0) {
  const [w, h, draw] = BEASTS[name];
  return make(`b${name}${step}`, w + 2, h + 1, (raw, g) => { draw((c, x, y, a = 1, b = 1) => raw(c, x + 1, y + 1, a, b), step); outline(g, w + 2, h + 1, h + 1); });
}
