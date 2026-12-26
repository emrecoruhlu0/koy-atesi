// WebGL çiziminin tarayıcı gerektirmeyen hesapları: renk, kesikli çizgi, çizgi kalınlığı. Test edilebilsin diye ayrı.
const colors = new Map();
/** '#rgb', '#rgba', '#rrggbb', '#rrggbbaa' ve 'rgba()' → [r, g, b, a]. Tanımadığını verilen 2D bağlama sorar. */
export function parseColor(s, ink) {
  if (typeof s !== 'string') s = '#000'; // tanımsız renk çizimi durdurmasın
  const old = colors.get(s); if (old) return old;
  let c;
  if (s[0] === '#') { const h = s.length < 6 ? [...s.slice(1)].map((q) => q + q).join('') : s.slice(1), n = (i) => parseInt(h.slice(i, i + 2), 16); c = [n(0), n(2), n(4), h.length > 6 ? n(6) / 255 : 1]; }
  else if (s.startsWith('rgb')) { const q = s.match(/[\d.]+/g).map(Number); c = [q[0], q[1], q[2], q[3] ?? 1]; }
  else { ink.fillStyle = '#000'; ink.fillStyle = s; c = parseColor(ink.fillStyle, ink); }
  if (colors.size > 4000) colors.clear();
  colors.set(s, c); return c;
}
/** Kırık çizgiyi kesik parçalara böler. points: [x0, y0, x1, y1, …]; dash: dolu, boş, dolu… uzunlukları. */
export function dashes(points, dash, offset = 0) {
  const total = dash.reduce((a, b) => a + b, 0); if (!(total > 0)) return [points];
  let at = ((offset % total) + total) % total, k = 0; while (at >= dash[k]) { at -= dash[k]; k = (k + 1) % dash.length; }
  let left = dash[k] - at, part = k % 2 ? null : [points[0], points[1]]; const out = [];
  for (let i = 0; i + 3 < points.length; i += 2) {
    const x = points[i], y = points[i + 1], dx = points[i + 2] - x, dy = points[i + 3] - y, len = Math.hypot(dx, dy); let done = 0;
    if (!len) continue;
    while (len - done > left) {
      done += left; const X = x + (dx * done) / len, Y = y + (dy * done) / len;
      if (part) { part.push(X, Y); out.push(part); part = null; } else part = [X, Y];
      k = (k + 1) % dash.length; left = dash[k]; if (!left) { k = (k + 1) % dash.length; left = dash[k]; part = part ? null : [X, Y]; }
    }
    left -= len - done; part?.push(points[i + 2], points[i + 3]);
  }
  if (part?.length > 2) out.push(part);
  return out;
}
/** Kırık çizgiyi kalınlaştırır; köşeler sivri birleşir. Her parça için dört köşe verir, parçalar üst üste binmez. */
export function ribbon(points, half, quad) {
  const p = [points[0], points[1]]; for (let i = 2; i < points.length; i += 2) if (Math.hypot(points[i] - p.at(-2), points[i + 1] - p.at(-1)) > 1e-4) p.push(points[i], points[i + 1]);
  const n = p.length / 2; if (n < 2) return;
  const norm = (i) => { const dx = p[i * 2 + 2] - p[i * 2], dy = p[i * 2 + 3] - p[i * 2 + 1], l = Math.hypot(dx, dy); return [-dy / l * half, dx / l * half]; };
  const shut = Math.hypot(p[0] - p[n * 2 - 2], p[1] - p[n * 2 - 1]) < 1e-3; // başladığı yerde bitiyor
  const joint = (a, b) => { if (!a || !b) return a ?? b; const x = a[0] + b[0], y = a[1] + b[1], d = x * x + y * y, k = (2 * half * half) / d; return d < half * half * 0.4 ? null : [x * k, y * k]; }; // çok sivri köşede null
  let cur = norm(0), prev = shut ? norm(n - 2) : null;
  for (let i = 0; i < n - 1; i++) {
    const next = i < n - 2 ? norm(i + 1) : shut ? norm(0) : null, a = joint(prev, cur) ?? cur, b = joint(cur, next) ?? cur, x = p[i * 2], y = p[i * 2 + 1], X = p[i * 2 + 2], Y = p[i * 2 + 3];
    quad(x + a[0], y + a[1], X + b[0], Y + b[1], X - b[0], Y - b[1], x - a[0], y - a[1]);
    prev = cur; cur = next;
  }
}
