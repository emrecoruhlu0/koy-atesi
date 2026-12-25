// Menü kartının üstündeki küçük sahne: ateşin çevresindeki köy. mood: night, dawn (zafer) ya da dead (yenilgi)
import { hash, sprite, treeSprite, glowSprite } from './sprites.js';
const W = 280, H = 96;
const SKY = { night: ['#0d1230', '#2a2450', '#6d3a55'], dawn: ['#4a6a9a', '#e0a070', '#ffd898'], dead: ['#0a0710', '#1c0f22', '#3a1838'] };
export function banner(mood = 'night') {
  const c = document.createElement('canvas'), g = c.getContext('2d'), calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  c.width = W * 2; c.height = H * 2; c.className = 'banner'; c.setAttribute('aria-hidden', 'true');
  const back = document.createElement('canvas'); back.width = W; back.height = H;
  const b = back.getContext('2d'), p = (col, x, y, w = 1, h = 1) => { b.fillStyle = col; b.fillRect(x, y, w, h); };
  const sky = b.createLinearGradient(0, 0, 0, 74); SKY[mood].forEach((s, i) => sky.addColorStop(i / 2, s)); b.fillStyle = sky; b.fillRect(0, 0, W, H);
  if (mood !== 'dawn') for (let i = 0; i < 46; i++) p(i % 5 ? '#ffffff70' : '#fff6d8', (hash(i, 1) * W) | 0, (hash(i, 2) * 50) | 0);
  b.fillStyle = mood === 'dawn' ? '#fff2c0' : mood === 'dead' ? '#7a2a4a' : '#f2ead0'; b.beginPath(); b.arc(228, mood === 'dawn' ? 48 : 20, 9, 0, 7); b.fill();
  const hill = (col, y, a, k) => { for (let x = 0; x < W; x++) p(col, x, Math.round(y + Math.sin(x / k) * a + Math.sin(x / k * 2.3 + 1) * a * 0.5), 1, H); };
  hill(mood === 'dawn' ? '#7a7a9a' : mood === 'dead' ? '#1c1024' : '#262348', 50, 8, 34);
  hill(mood === 'dawn' ? '#5a7a6a' : mood === 'dead' ? '#170d1c' : '#1e2a3e', 60, 5, 22);
  hill(mood === 'dawn' ? '#6f9a4a' : mood === 'dead' ? '#24132a' : '#2f4a34', 75, 2, 40);
  const put = (s, x, y) => b.drawImage(s, Math.round(x - s.width / 2), y - s.height), lit = { lit: mood === 'night' };
  const rot = mood === 'dead';
  for (let i = 0; i < 16; i++) { const x = hash(i, 3) * W; if (Math.abs(x - 140) > 72) put(treeSprite(rot ? 'rot' : hash(i, 4) > 0.45 ? 'pine' : 'oak', 'summer', hash(i, 5) > 0.4, i % 4), x, 78 + ((hash(i, 6) * 8) | 0)); }
  if (rot) { put(sprite('hamlet'), 92, 82); put(sprite('archive'), 188, 84); put(sprite('temple'), 220, 88); }
  else { put(sprite('house', { ...lit, tone: 1 }), 78, 82); put(sprite('library', lit), 106, 80); put(sprite('kitchen', lit), 176, 81); put(sprite('house', { ...lit, tone: 0 }), 206, 85); put(sprite('light'), 50, 88); put(sprite('archer'), 234, 90); }
  put(sprite('center'), 140, 97);
  const draw = (t) => {
    g.setTransform(2, 0, 0, 2, 0, 0); g.imageSmoothingEnabled = false; g.drawImage(back, 0, 0);
    if (!rot) {
      const f = calm ? 0 : t;
      for (const [col, r, k] of [['#a8321a', 10, 1], ['#e2571f', 8.5, 1.3], ['#f79a35', 6, 1.7], ['#ffd873', 3.6, 2.1], ['#fff6cf', 1.6, 2.6]]) { g.fillStyle = col; for (let x = -Math.ceil(r); x <= r; x++) { const h = Math.max(0, (r - Math.abs(x)) * (1.7 + Math.sin(f * 6 * k + x * 1.3) * 0.35)); g.fillRect(140 + x, Math.round(82 - h), 1, Math.round(h)); } }
      for (let i = 0; i < 12; i++) { const q = (f * (0.25 + hash(i, 7) * 0.2) + hash(i, 8)) % 1; g.globalAlpha = 1 - q; g.fillStyle = i % 2 ? '#ffd873' : '#ff9a3c'; g.fillRect(140 + (hash(i, 9) - 0.5) * 14 + Math.sin(f * 2 + i) * 5 * q, 74 - q * 56, 1, 1); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'screen'; g.imageSmoothingEnabled = true;
      g.globalAlpha = 0.5 + Math.sin(f * 7) * 0.03; g.drawImage(glowSprite('#ff9a3c'), 60, 6, 160, 140); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    } else { g.imageSmoothingEnabled = true; g.globalAlpha = 0.5; for (let i = 0; i < 3; i++) g.drawImage(glowSprite('#8a3a94'), 40 + i * 80 + Math.sin(t * 0.4 + i * 2) * 14, 44, 100, 60); g.globalAlpha = 1; }
    if (!calm && c.isConnected) requestAnimationFrame((n) => draw(n / 1000));
  };
  draw(0); if (!calm) requestAnimationFrame((n) => draw(n / 1000));
  return c;
}
