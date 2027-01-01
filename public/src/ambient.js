// Odanın havası: pencerenin ardındaki gök, içeri vuran gün ışığı, ocak, tencere, gecenin gölgesi. Oyunu değiştirmez, yalnız gösterir.
import { hash } from './sprites.js';
import { ROOM } from './scene.js';

const { W, H, FLOOR } = ROOM, WIN = { x: 3, y: 19, w: 20, h: 22 }, FLAME = ['#c8401a', '#e2571f', '#ffb035', '#ffe08a'];
const TALL = new Set(['ladder', 'shelf', 'hang', 'herbs', 'tank', 'oven', 'rack', 'loom']);
const puts = (g) => (c, x, y, w = 1, h = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), w, h); };
/** Bu odada pencereden gök görünür mü? */
export const windowOf = (R) => (R.skin === 'glass' ? { x: 0, y: 0, w: W, h: 58 } : R.skin === 'cave' || R.put.some(([k, x, y]) => TALL.has(k) && x < 24 && y < 100) ? null : WIN);

/** Pencerenin ardı: gündüz bulut ve kuş, gece yıldız ve ay, yağmur, kar, şimşek. */
export function outside(g, R, t, { phase, winter, sky }) {
  const q = windowOf(R); if (!q) return; const p = puts(g), big = q.w > 50, wet = sky === 'tempest', n = big ? 9 : 1; g.save(); g.beginPath(); g.rect(q.x, q.y, q.w, q.h); g.clip();
  if (wet) { g.globalAlpha = 0.45; p('#3a4658', q.x, q.y, q.w, q.h); g.globalAlpha = 1; }
  if (phase === 'night' && !wet) { for (let i = 0; i < n * 5; i++) { g.globalAlpha = 0.35 + 0.65 * Math.abs(Math.sin(t * 0.9 + i * 1.9)); p('#fff6d8', q.x + hash(i, 3) * q.w, q.y + hash(i, 4) * q.h * 0.7); } g.globalAlpha = 1; const mx = q.x + q.w * 0.68; p('#f4ecd0', mx, q.y + 3, 4, 4); p('#d9cfae', mx + 2, q.y + 5, 1, 1); }
  else for (let i = 0; i < n + 1; i++) { const X = q.x - 16 + ((t * (1.6 + hash(i, 5)) + hash(i, 6) * (q.w + 32)) % (q.w + 32)), Y = q.y + 2 + hash(i, 7) * q.h * 0.4; g.globalAlpha = wet ? 0.9 : 0.75; p(wet ? '#6a7688' : '#ffffff', X, Y + 1, 11, 3); p(wet ? '#7d8a9c' : '#ffffff', X + 3, Y, 5, 1); g.globalAlpha = 1; }
  if (phase === 'day' && !wet && !winter) { const k = (t * 0.06) % 1; if (k < 0.25) { const X = q.x + (k / 0.25) * q.w, Y = q.y + 7 + Math.sin(t * 2) * 2, up = Math.sin(t * 11) > 0 ? -1 : 0; p('#2a2f3a', X - 2, Y + up, 2, 1); p('#2a2f3a', X, Y); p('#2a2f3a', X + 1, Y + up, 2, 1); } }
  if (wet || winter) for (let i = 0; i < n * 9; i++) { const v = wet ? 46 : 7 + hash(i, 8) * 5, Y = (t * v + hash(i, 9) * q.h) % q.h, X = (hash(i, 10) * q.w + (wet ? Y * 0.3 : Math.sin(t + i) * 2) + q.w) % q.w; p(wet ? '#bfdcf0' : '#ffffff', q.x + X, q.y + Y, 1, wet ? 3 : 1); }
  if (wet && (t * 0.17) % 1 < 0.02) { g.globalAlpha = 0.7; p('#ffffff', q.x, q.y, q.w, q.h); g.globalAlpha = 1; }
  g.restore(); if (!big) { p('#6d4b2e', q.x + 9, q.y, 2, q.h); p('#6d4b2e', q.x, q.y + 10, q.w, 2); p('#8f6236', q.x - 3, q.y + q.h, q.w + 6, 2); }
}
/** Pencereden vuran gün ışığı ve içinde uçuşan tozlar. */
export function sunbeam(g, R, t, { phase, winter, sky }) {
  if (phase === 'night' || sky === 'tempest' || R.skin === 'glass' || windowOf(R) !== WIN) return; const p = puts(g), c = phase === 'dusk' ? '#ffb070' : winter ? '#e4f0ff' : '#fff0c0', sway = Math.sin(t * 0.25) * 2;
  g.globalAlpha = 0.11; g.fillStyle = c; g.beginPath(); g.moveTo(WIN.x, WIN.y); g.lineTo(WIN.x + WIN.w, WIN.y); g.lineTo(118 + sway, 140); g.lineTo(58 + sway, 140); g.fill(); g.globalAlpha = 0.07; g.beginPath(); g.ellipse(88 + sway, 140, 31, 8, 0, 0, 7); g.fill();
  for (let i = 0; i < 16; i++) { const k = (hash(i, 31) + t * 0.018 * (0.5 + hash(i, 32))) % 1, e = (hash(i, 33) + Math.sin(t * 0.3 + i) * 0.08 + 1) % 1, y = 140 - k * 110, f = (y - 19) / 121; g.globalAlpha = 0.55 * Math.sin(k * Math.PI) * (0.5 + 0.5 * Math.sin(t * 1.3 + i * 2)); p(c, 3 + f * 55 + e * (20 + f * 40), y); } g.globalAlpha = 1;
}
/** Ocak ateşi: dilleri ayrı ayrı yükselir, altında kor, arada çıtırtı. */
export function hearth(g, t, [x, y, s], scene) {
  const p = puts(g); if (s > 4) { p('#5b3b24', x - s, y - 1, s * 2, 2); p(Math.sin(t * 3) > 0 ? '#ff7a30' : '#d8481a', x - s + 2, y - 2, s * 2 - 4, 1); }
  else { p('#2a2624', x - 3, y, 7, 2); p('#5b3b24', x - 1, y + 2, 3, 4); }
  const n = Math.max(3, Math.round(s)); for (let i = 0; i < n; i++) { const u = n > 1 ? i / (n - 1) : 0.5, mid = 1 - Math.abs(u - 0.5) * 1.3, h = Math.max(2, s * (0.9 + 0.5 * Math.sin(t * (6 + (i % 3)) + i * 2.3 + x)) * mid), X = x - s * 0.8 + u * s * 1.6; for (let k = 0; k < 3; k++) { const H1 = h * (1 - k * 0.3), w = Math.max(1, Math.round(s * 0.34) - k); p(FLAME[k + 1], X - w / 2 + Math.sin(t * 5 + i) * (h / 9), y - 1 - H1, w, H1); } }
  if (Math.random() < 0.05 + s * 0.006) scene.S.add({ x: x + (Math.random() - 0.5) * s, y: y - s, vx: (Math.random() - 0.5) * 14, vy: -16 - Math.random() * 14, g: -4, life: 0.9, max: 0.9, c: FLAME[2 + (Math.random() > 0.5 ? 1 : 0)], s: 1 });
}
/** Ocağa asılı tencere: kaynadıkça kapağı oynar. */
export function kettle(g, t, x, y, scene) {
  const p = puts(g), k = Math.sin(t * 9) > 0.4 ? 1 : 0; p('#1c130d', x, y - 22, 1, 11); p('#1c130d', x - 6, y - 12, 13, 8); p('#4a4540', x - 5, y - 11, 11, 6); p('#6a6560', x - 4, y - 11, 2, 5); p('#8a8580', x - 5, y - 13 - k, 11, 1); p('#8a8580', x, y - 14 - k, 1, 1); if (Math.random() < 0.08) scene.S.puff(x + (Math.random() - 0.5) * 6, y - 15, 1.5);
}
let shade;
/** Gecenin gölgesi: ışık veren her şeyin çevresi aydınlık kalır. lights: [x, y, yarıçap]. */
export function darken(g, t, lights, deep) {
  shade ??= Object.assign(document.createElement('canvas'), { width: W, height: H }); const s = shade.getContext('2d'); s.globalCompositeOperation = 'source-over'; s.fillStyle = deep; s.fillRect(0, 0, W, H); s.globalCompositeOperation = 'lighter';
  for (const [x, y, r] of lights) { const R = r * (1 + 0.035 * Math.sin(t * 8 + x) + 0.025 * Math.sin(t * 13.7 + y)), q = s.createRadialGradient(x, y, 2, x, y, R); q.addColorStop(0, '#8a6e52'); q.addColorStop(0.45, '#5e4430'); q.addColorStop(1, '#000000'); s.fillStyle = q; s.fillRect(0, 0, W, H); }
  g.globalCompositeOperation = 'multiply'; g.drawImage(shade, 0, 0); g.globalCompositeOperation = 'lighter'; for (const [x, y, r] of lights) { const q = g.createRadialGradient(x, y, 1, x, y, r * 0.5); q.addColorStop(0, '#2a1806'); q.addColorStop(1, '#000000'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } g.globalCompositeOperation = 'source-over';
}
/** Depodaki fareler duvar dibinde koşuşur. */
export function mice(g, t, n) {
  const p = puts(g); for (let i = 0; i < n; i++) { const k = (t * 0.07 + i * 0.37) % 1, run = Math.sin(k * 40) > -0.3, x = 40 + k * 215, y = FLOOR + 5 + (i % 2) * 86, j = run ? Math.floor(t * 12) % 2 : 0; p('#1c130d', x - 1, y - 4 - j, 8, 5); p('#8d8078', x, y - 3 - j, 6, 3); p('#b5a89e', x + 1, y - 3 - j, 3, 1); p('#f0a8a0', x - 4, y - 1, 3, 1); p('#1c130d', x + 5, y - 2 - j); }
}
