// Şantiye çizimleri: temel, iskelet, duvar, çatı ve iskele. Hepsi binanın kendi çizimini adım adım açar.
import { T, hash, sprite } from './sprites.js';

const WOOD = ['#5e4128', '#8a6238', '#b98f5a'], ROCK = ['#6f6b64', '#9b978f', '#c9c4b6'];
/** Dikey ahşap direk: ayağı y'de, boyu h. */
const pole = (g, x, y, h, w = 2) => { if (h < 1) return; g.fillStyle = WOOD[0]; g.fillRect(x, y - h, w, h); g.fillStyle = WOOD[2]; g.fillRect(x, y - h, 1, h); };
const beam = (g, x, y, w) => { if (w < 1) return; g.fillStyle = WOOD[0]; g.fillRect(x, y + 1, w, 1); g.fillStyle = WOOD[2]; g.fillRect(x, y, w, 1); };

/** Binanın çevresindeki iskele. level: çalışılan yükseklik (piksel). */
export function scaffold(g, X, Y, W, H, level) {
  const foot = Y + H + 1, top = Math.max(8, level + 5), L = X - 3, R = X + W + 1;
  pole(g, L, foot, top); pole(g, R, foot, top); if (W > 20) pole(g, X + W / 2 - 1, foot, Math.min(top, 9));
  for (let y = 9; y < top; y += 11) { beam(g, L - 1, foot - y, 6); beam(g, R - 3, foot - y, 6); }
  g.fillStyle = WOOD[1]; for (let y = 2; y < top - 2; y += 3) g.fillRect(L - 3, foot - y, 3, 1); // merdiven
  g.fillStyle = WOOD[0]; g.fillRect(L - 4, foot - top + 2, 1, top - 2);
}
/** Şantiyenin önünde gelen ve kullandıkça azalan malzeme yığını. */
function pile(g, X, foot, cost, left) {
  const n = Math.ceil(5 * left), stone = (cost.stone ?? 0) + (cost.block ?? 0), wood = (cost.wood ?? 0) + (cost.plank ?? 0), clay = cost.clay ?? 0;
  for (let i = 0; i < n; i++) {
    const x = X + (i % 3) * 5 + (i > 2 ? 2 : 0), y = foot - (i > 2 ? 3 : 0), r = hash(i, 3, 7) * (stone + wood + clay), c = r < stone ? ROCK : r < stone + clay ? ['#8f4f2c', '#b86c40', '#d58d5c'] : WOOD;
    g.fillStyle = c[0]; g.fillRect(x, y - 3, 5, 4); g.fillStyle = c[1]; g.fillRect(x, y - 3, 4, 3); g.fillStyle = c[2]; g.fillRect(x, y - 3, 4, 1);
  }
}
/** Tabanın çevresine sırayla dizilen temel taşları. */
function footing(g, X, Y, W, H, u) {
  const list = [];
  for (let x = 0; x < W; x += 4) list.push([x, H - 4]); for (let y = H - 7; y >= 0; y -= 3) list.push([W - 4, y]);
  for (let x = W - 8; x >= 0; x -= 4) list.push([x, 0]); for (let y = 3; y < H - 4; y += 3) list.push([0, y]);
  list.slice(0, Math.ceil(list.length * u)).forEach(([x, y], i) => { g.fillStyle = '#0004'; g.fillRect(X + x, Y + y + 3, 4, 1); g.fillStyle = ROCK[i % 3 ? 1 : 0]; g.fillRect(X + x, Y + y, 4, 3); g.fillStyle = ROCK[2]; g.fillRect(X + x, Y + y, 3, 1); });
}
/** Çizimin alttan yukarı k kadarı. */
const rise = (g, s, X, foot, k) => { const h = Math.round(s.height * Math.min(1, k)); if (h > 0) g.drawImage(s, 0, s.height - h, s.width, h, X, foot - h, s.width, h); };

/** st: world.stageOf(b), s: bitmiş binanın çizimi, cost: malzemesi, along: köprü dikey mi uzanıyor, got: gelen malzemenin oranı */
export function drawSite(g, b, st, s, cost, along, got = 1) {
  const X = b.x * T, Y = b.y * T, W = b.w * T, H = b.h * T, foot = Y + H, { kind, i, u } = st, big = W > 16;
  if (kind === 'span') { // suyun içinde kazıklar, üstünde kirişler, sonra döşeme
    g.globalAlpha = 0.28; g.drawImage(s, X, foot - s.height); g.globalAlpha = 1; // kurulacak yerin silueti
    const n = b.w * 2, k = i > 0 ? n * n : Math.max(1, Math.ceil(n * n * u));
    for (let q = 0; q < k; q++) { const x = X + 2 + (q % n) * ((W - 6) / (n - 1)), y = Y + 5 + ((q / n) | 0) * ((H - 8) / (n - 1)); g.fillStyle = '#e6f6f755'; g.fillRect(x - 1, y + 3, 4, 1); pole(g, Math.round(x), Math.round(y) + 3, 7); }
    if (i > 0) for (let q = 0; q < n; q++) { const o = 3 + q * ((W - 6) / (n - 1)), L = i > 1 ? W : W * u; if (along) { g.fillStyle = WOOD[0]; g.fillRect(X + o - 1, Y, 3, L); g.fillStyle = WOOD[2]; g.fillRect(X + o - 1, Y, 1, L); } else { beam(g, X, Y + o - 2, L); g.fillStyle = WOOD[1]; g.fillRect(X, Y + o - 1, L, 1); } }
    if (i > 1) { const L = Math.round((along ? s.height : s.width) * u); if (L > 0) { if (along) g.drawImage(s, 0, 0, s.width, L, X, foot - s.height, s.width, L); else g.drawImage(s, 0, 0, L, s.height, X, foot - s.height, L, s.height); } }
    return;
  }
  for (let y = 0; y < b.h; y++) for (let x = 0; x < b.w; x++) g.drawImage(sprite(i < 1 ? 'site' : 'dirt'), X + x * T, Y + y * T);
  if (i < 0) return; // ağaçlar hâlâ kesiliyor
  if (kind === 'flat') {
    const rope = i > 0 ? 1 : u; g.fillStyle = '#e8dcc0'; g.fillRect(X + 1, Y + 1, (W - 2) * rope, 1); g.fillRect(X + 1, foot - 2, (W - 2) * rope, 1); g.fillRect(X + 1, Y + 1, 1, (H - 3) * rope); g.fillRect(X + W - 2, Y + 1, 1, (H - 3) * rope);
    for (const [x, y] of [[0, 3], [W - 2, 3], [0, H], [W - 2, H]]) pole(g, X + x, Y + y, 5);
    if (i > 0) for (let y = 3; y < H - 3; y += 4) { const L = Math.max(0, Math.min(1, (i > 1 ? 1 : u) * (H / 4) - y / 4)) * (W - 6); if (L > 0) { g.fillStyle = '#4d351f'; g.fillRect(X + 3, Y + y, L, 2); g.fillStyle = '#9a744a'; g.fillRect(X + 3, Y + y - 1, L, 1); } }
    if (i > 1) { const h = Math.round(s.height * u); if (h > 0) g.drawImage(s, 0, 0, s.width, h, X, foot - s.height, s.width, h); }
    pile(g, X + W - 12, foot + 2, cost, got - b.progress); return;
  }
  footing(g, X + 1, Y + 1, W - 2, H - 2, i > 0 ? 1 : u);
  if (kind === 'wall') { if (i > 0) { rise(g, s, X, foot, u); if (s.height > 20) scaffold(g, X, Y, W, H, s.height * u); } return; }
  const tall = s.height - 5, eave = s.height * 0.56, full = i > 1 ? 1 : i === 1 ? u : 0; // iskelet duvardan önce tam boyuna çıkar
  if (i > 0) {
    const h = Math.min(eave, tall * full * 1.4), back = big ? H * 0.45 : 5;
    if (i < 3) for (const x of big ? [3, W / 2 - 1, W - 5] : [2, W - 4]) pole(g, X + x, foot - back, Math.max(0, h - 2));
    for (const x of big ? [3, W / 2 - 1, W - 5] : [2, W - 4]) pole(g, X + x, foot - 2, h);
    for (let y = 8; y < h; y += 9) beam(g, X + 3, foot - 2 - y, W - 6);
    const roof = Math.max(0, Math.min(1, full * 2 - 1)); // mertekler
    if (roof && i < 3) { const n = Math.round((W / 2) * roof), up = tall - eave; for (let q = 0; q < n; q++) { const y = foot - eave - (q / (W / 2)) * up; g.fillStyle = WOOD[2]; g.fillRect(X + q, y, 1, 2); g.fillRect(X + W - 1 - q, y, 1, 2); if (q % 6 === 5) { g.fillStyle = WOOD[1]; g.fillRect(X + q, y + 2, 1, foot - eave - y); g.fillRect(X + W - 1 - q, y + 2, 1, foot - eave - y); } } }
  }
  if (i === 2) rise(g, s, X, foot, 0.56 * u);
  if (i === 3) rise(g, s, X, foot, 0.56 + 0.44 * u);
  if (i > 1) scaffold(g, X, Y, W, H, i === 2 ? eave * u : eave + (s.height - eave) * u);
  pile(g, X + W - 14, foot + 4, cost, got - b.progress);
}
