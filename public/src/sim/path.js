import { N } from './data.js';

/** Küçük ikili yığın: (öncelik, değer) çiftleri. */
export class Heap {
  constructor() { this.k = []; this.v = []; }
  get size() { return this.k.length; }
  push(k, v) {
    const K = this.k, V = this.v;
    let i = K.length;
    K.push(k); V.push(v);
    while (i > 0) {
      const p = (i - 1) >> 1;
      if (K[p] <= k) break;
      K[i] = K[p]; V[i] = V[p]; i = p;
    }
    K[i] = k; V[i] = v;
  }
  pop() {
    const K = this.k, V = this.v, top = V[0], k = K.pop(), v = V.pop(), n = K.length;
    if (n) {
      let i = 0;
      for (;;) {
        let c = 2 * i + 1;
        if (c >= n) break;
        if (c + 1 < n && K[c + 1] < K[c]) c++;
        if (K[c] >= k) break;
        K[i] = K[c]; V[i] = V[c]; i = c;
      }
      K[i] = k; V[i] = v;
    }
    return top;
  }
}

export const DIRS = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [1, -1], [-1, 1], [-1, -1]];

/** Bir karenin dikdörtgene satranç-kralı uzaklığı. */
export function rectDist(x, y, r) {
  const dx = Math.max(r.x - x, 0, x - (r.x + r.w - 1)), dy = Math.max(r.y - y, 0, y - (r.y + r.h - 1));
  return Math.max(dx, dy);
}

// Her aramada yeni dizi açmamak için ortak tamponlar; run damgası eski değerleri geçersiz sayar.
let G = new Float64Array(0), F, S, D, C, M, run = 0; // C, M: karenin bu aramadaki maliyeti ve damgası
/**
 * A*: başlangıçtan, dikdörtgene bitişik bir kareye. cost(i) Infinity ise geçilmez.
 * links: kare -> tünelin öbür ucu; geçişi kare başına minCost tutar.
 * Dönen yol TERSTİR: sonraki adım pop() ile alınır. Yol yoksa null.
 */
export function findPath(sx, sy, rect, cost, minCost = 0.5, links = null) {
  const start = sy * N + sx;
  if (rectDist(sx, sy, rect) <= 1) return [];
  if (G.length !== N * N) { G = new Float64Array(N * N); F = new Int32Array(N * N); S = new Int32Array(N * N); D = new Int32Array(N * N); C = new Float64Array(N * N); M = new Int32Array(N * N); run = 0; }
  const g = G, from = F, open = new Heap();
  run++;
  const ask = cost; cost = (i) => { if (M[i] !== run) { M[i] = run; C[i] = ask(i); } return C[i]; }; // aynı kare bir aramada bir kez hesaplanır
  g[start] = 0; S[start] = run;
  open.push(0, start);
  while (open.size) {
    const i = open.pop();
    if (D[i] === run) continue;
    D[i] = run;
    const x = i % N, y = (i / N) | 0;
    if (rectDist(x, y, rect) <= 1) {
      const path = [];
      for (let p = i; p !== start; p = from[p]) path.push(p);
      return path;
    }
    for (let d = 0; d < 8; d++) {
      const dx = DIRS[d][0], dy = DIRS[d][1], nx = x + dx, ny = y + dy;
      if (nx < 0 || ny < 0 || nx >= N || ny >= N) continue;
      const j = ny * N + nx, c = cost(j);
      if (c === Infinity || D[j] === run) continue;
      if (d > 3 && (cost(y * N + nx) === Infinity || cost(ny * N + x) === Infinity)) continue;
      const ng = g[i] + c * (d > 3 ? 1.414 : 1);
      if (S[j] !== run || ng < g[j]) {
        S[j] = run; g[j] = ng; from[j] = i;
        open.push(ng + rectDist(nx, ny, rect) * minCost, j);
      }
    }
    const far = links?.get(i);
    if (far !== undefined && D[far] !== run && cost(far) < Infinity) {
      const fx = far % N, fy = (far / N) | 0, ng = g[i] + Math.hypot(fx - x, fy - y) * minCost;
      if (S[far] !== run || ng < g[far]) { S[far] = run; g[far] = ng; from[far] = i; open.push(ng + rectDist(fx, fy, rect) * minCost, far); }
    }
  }
  return null;
}

/** Hedeften açık karelere adım sayısı; ulaşılamayan yer Infinity. flowField ile aynı sonuç, her adım 1 olduğu için çok daha hızlı. */
export function flood(start, isOpen) {
  const f = new Float64Array(N * N).fill(Infinity), line = new Int32Array(N * N); let n = 1; f[start] = 0; line[0] = start;
  const step = (j, k) => { if (f[j] === Infinity && isOpen(j)) { f[j] = k; line[n++] = j; } };
  for (let q = 0; q < n; q++) { const i = line[q], x = i % N, k = f[i] + 1; if (x + 1 < N) step(i + 1, k); if (x > 0) step(i - 1, k); if (i + N < N * N) step(i + N, k); if (i >= N) step(i - N, k); }
  return f;
}

/** Pencerenin içinde geçişler bozuldu mu? Önceden birbirine bağlı açık kareler (before) sonra da (after) bağlıysa ve kapanmayanlar açıksa true. Büyük haritada bütün haritayı taramadan sorulur. */
export function stillJoined(x0, y0, x1, y1, before, after) {
  x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(N - 1, x1); y1 = Math.min(N - 1, y1); const W = x1 - x0 + 1, H = y1 - y0 + 1;
  const mark = (open) => { const m = new Int32Array(W * H), line = []; let n = 0; for (let s = 0; s < W * H; s++) { if (m[s] || !open((y0 + ((s / W) | 0)) * N + x0 + (s % W))) continue; m[s] = ++n; line.push(s); while (line.length) { const q = line.pop(), x = q % W, y = (q / W) | 0; for (let d = 0; d < 4; d++) { const a = x + DIRS[d][0], b = y + DIRS[d][1], j = b * W + a; if (a >= 0 && b >= 0 && a < W && b < H && !m[j] && open((y0 + b) * N + x0 + a)) { m[j] = n; line.push(j); } } } } return m; };
  const A = mark(before), B = mark(after), to = new Map(); for (let s = 0; s < W * H; s++) if (A[s] && B[s]) { if (!to.has(A[s])) to.set(A[s], B[s]); else if (to.get(A[s]) !== B[s]) return false; } return true;
}

/** Hedef karelerden dışarı Dijkstra: tüm düşmanların paylaştığı akış alanı. */
export function flowField(targets, ask, box = null) { // box: { x0, y0, x1, y1 } dışına yayılmaz
  const memo = new Float64Array(N * N), cost = (i) => memo[i] || (memo[i] = ask(i)); // maliyet hep sıfırdan büyüktür
  const { x0: X0, y0: Y0, x1: X1, y1: Y1 } = box ?? { x0: 0, y0: 0, x1: N - 1, y1: N - 1 };
  const f = new Float64Array(N * N).fill(Infinity), open = new Heap();
  for (const t of targets) { f[t] = 0; open.push(0, t); }
  while (open.size) {
    const k = open.k[0], i = open.pop();
    if (k > f[i] + 1e-3) continue;
    const x = i % N, y = (i / N) | 0;
    const c = cost(i);
    for (let d = 0; d < 4; d++) {
      const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
      if (nx < X0 || ny < Y0 || nx > X1 || ny > Y1) continue;
      const j = ny * N + nx;
      if (cost(j) === Infinity) continue;
      const nf = f[i] + c;
      if (nf < f[j]) { f[j] = nf; open.push(nf, j); }
    }
  }
  return f;
}
