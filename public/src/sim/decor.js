// Süsler: çiçekler ve tahıl çeşitleri.
import { N, GRASS, BLOOMS, BLOOM, GRAINS, GRAIN, BUILDINGS, RIVER } from './data.js';

const at = (x, y) => y * N + x;

export const Decor = {
  plant(type, x, y) { this.bloom[at(x, y)] = BUILDINGS[type].bloom; },
  /** Ev ve köy ateşi çevresindeki çiçek sayısı. */
  get blooming() {
    if (!this.bloom.includes(1) && !this.bloom.some(Boolean)) return 0;
    const near = new Set();
    for (const b of this.buildings) if (b.built && BUILDINGS[b.type].housing) this.eachTile(b.x + b.w / 2 - 0.5, b.y + b.h / 2 - 0.5, BLOOM.reach, (i) => { if (this.bloom[i]) near.add(i); });
    return near.size;
  },
  /** Çiçeklerin her sabah verdiği moral; kışın uyurlar. */
  bloomJoy() { return this.season.id === 'winter' ? 0 : BLOOM.steps.filter((n) => this.blooming >= n).length; },
  /** Karanlığın bastığı çiçek solar. */
  wilt() { for (let i = 0; i < N * N; i++) if (this.bloom[i] && (this.corrupt[i] || this.bmap[i] || this.terrain[i] !== GRASS)) this.bloom[i] = 0; },
  bloomAt(x, y) { return BLOOMS[this.bloom[at(x, y)]]; },

  // ---------- tahıl ----------
  /** Yeni tarlaya en az ekilen tahıl; sulak toprakta önce pirinç. */
  pickGrain(b) {
    const n = {}; for (const o of this.buildings) if (o.grain && o !== b) n[o.grain] = (n[o.grain] ?? 0) + 1;
    const all = Object.keys(GRAINS).filter((k) => k !== 'rice' || this.dampOf(b) >= RIVER.wet);
    return all.sort((p, q) => (n[p] ?? 0) - (n[q] ?? 0))[0];
  },
  sow(b, k) {
    if (!GRAINS[k] || b.type !== 'farm' || b.grain === k) return { ok: false, reason: 'Bu tahıl zaten ekili' };
    if (this.res.food < GRAIN.seed) return { ok: false, reason: `Tohumluk ${GRAIN.seed} tahıl gerek` };
    this.res.food -= GRAIN.seed; b.grain = k; b.strain = undefined; b.crumb = 0; b.blight = 0; this.strainOf(b);
    return { ok: true };
  },
  get grains() { return new Set(this.buildings.filter((b) => b.built && b.grain).map((b) => b.grain)).size; },
  /** Tahılın bu mevsimde ve bu toprakta çiftçiyi ne kadar hızlandırdığı. */
  grainPace(b) {
    const g = GRAINS[b?.grain]; if (!g) return 1;
    return g.pace[this.season.id] * (g.wet ? (this.dampOf(b) >= RIVER.wet ? g.wet : g.dry) : 1) * (this.grains >= GRAIN.mix ? GRAIN.fx : 1);
  },
};
