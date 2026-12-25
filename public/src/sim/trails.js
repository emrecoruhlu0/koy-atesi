// Patikalar ve geçitler: çok yürünen çimen patikaya döner, geçit bitişik binaların arasını açar. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS, BUILDINGS, TRAIL } from './data.js';

export const Trails = {
  /** Karenin patika derecesi: 0 yok, 1 iz, 2 çiğnenmiş patika. */
  trailOf(i) { const t = this.tread[i]; return t < TRAIL.at[0] || this.terrain[i] !== GRASS || this.corrupt[i] || this.road[i] || this.bmap[i] || this.bloom[i] ? 0 : t < TRAIL.at[1] ? 1 : 2; },
  /** Köylü bu kareye bastı. */
  wear(i) { if (this.terrain[i] === GRASS && !this.road[i]) this.tread[i] = Math.min(TRAIL.most, this.tread[i] + TRAIL.step); },
  /** Sabah: yürünmeyen patikaları ot basar. */
  trailsDawn() { for (let i = 0; i < N * N; i++) if (this.tread[i]) this.tread[i] = Math.max(0, Math.floor(this.tread[i] * TRAIL.fade) - 1); },
  /** Geçit bu binanın yerine kurulabilir mi? Yalnız bitmiş, bir karelik binalar. */
  yields(b) { return b.built && b.w === 1 && b.h === 1 && !['passage', 'tunnel', 'center', 'device'].includes(b.type) && !this.isSoft(b.type) && !this.isSpan(b.type); },
  /** Yerine geçit konunca yolu belirgin kısaltan küçük binalar. */
  passSpots() {
    const out = [];
    for (const b of this.buildings) if (this.yields(b) && !this.isWall(b.type)) {
      const i = b.y * N + b.x; if (b.x < 1 || b.y < 1 || b.x > N - 2 || b.y > N - 2) continue;
      if ([[i - 1, i + 1], [i - N, i + N]].some(([p, q]) => this.walkCost(p) < Infinity && this.walkCost(q) < Infinity && this.tread[p] + this.tread[q] >= TRAIL.at[0] && this.wayRound(p, q) > TRAIL.detour)) out.push(b);
    }
    return out;
  },
  /** İki kare arasındaki yolun adım sayısı; TRAIL.detour'u aşınca saymayı bırakır. */
  wayRound(from, to) {
    const seen = new Set([from]); let edge = [from];
    for (let n = 1; n <= TRAIL.detour && edge.length; n++) {
      const next = [];
      for (const i of edge) for (const d of [1, -1, N, -N]) { const j = i + d; if (j < 0 || j >= N * N || (Math.abs(d) === 1 && ((j / N) | 0) !== ((i / N) | 0)) || seen.has(j) || this.walkCost(j) === Infinity) continue; if (j === to) return n; seen.add(j); next.push(j); }
      edge = next;
    }
    return TRAIL.detour + 1;
  },
  /** Geçidin yönü: iki yanı kapalıysa yol kuzey-güney, değilse doğu-batı uzanır. */
  passRuns(x, y) { const shut = (a, b) => a < 0 || b < 0 || a >= N || b >= N || this.walkCost(b * N + a) === Infinity; return (shut(x - 1, y) || shut(x + 1, y)) || !(shut(x, y - 1) || shut(x, y + 1)); },
};
