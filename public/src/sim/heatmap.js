// Taktik Savaş Tarihi Isı Haritası (LAYERS.battle) ve Savunma Analizi: tüm oyun boyunca düşman ölümleri ve sur/bina yaralanmaları 4×4 sektörlerde biriktirilir; harita katmanı ve Efendi ekranında zayıf cephe raporu sunar. Yöntemler World sınıfına eklenir (world.js sonu).
import { N } from './data.js';

const CELL = 4;
const keyOf = (x, y) => `${Math.floor(x / CELL)},${Math.floor(y / CELL)}`;

export const freshHeatmap = () => ({
  kills: {},     // "sx,sy" -> count
  breaches: {},  // "sx,sy" -> count
});

export const Heatmap = {
  /** Düşman öldüğünde sektör ölüm sayacını işler. */
  recordBattleKill(x, y) {
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    const hm = (this.heatmap ??= freshHeatmap());
    const k = keyOf(Math.max(0, Math.min(N - 1, x)), Math.max(0, Math.min(N - 1, y)));
    hm.kills[k] = (hm.kills[k] ?? 0) + 1;
  },

  /** Gece bina hasar aldığında sektör gedik sayacını işler. */
  recordBattleBreach(b) {
    if (!b) return;
    const hm = (this.heatmap ??= freshHeatmap());
    const cx = b.x + (b.w ?? 1) / 2, cy = b.y + (b.h ?? 1) / 2;
    const k = keyOf(Math.max(0, Math.min(N - 1, cx)), Math.max(0, Math.min(N - 1, cy)));
    hm.breaches[k] = (hm.breaches[k] ?? 0) + 1;
  },

  /** En yoğun ölüm bölgesi ve en çok zorlanan zayıf cephe özeti. */
  battleSummary() {
    const hm = this.heatmap ?? freshHeatmap();
    const topOf = (map) => {
      let bestKey = null, bestN = 0;
      for (const [k, n] of Object.entries(map ?? {})) if (n > bestN) { bestN = n; bestKey = k; }
      if (!bestKey) return null;
      const [sx, sy] = bestKey.split(',').map(Number);
      const x = sx * CELL + CELL / 2, y = sy * CELL + CELL / 2;
      return { x, y, count: bestN, dir: this.direction?.({ x, y }) ?? 'merkez' };
    };
    return {
      killZone: topOf(hm.kills),
      weakSpot: topOf(hm.breaches),
    };
  },

  /** Harita katmanı (LAYERS.battle): [-1, 1] — pozitif güçlü savunma hattı, negatif tarihi gedik noktası. */
  battleLayer() {
    const out = new Float32Array(N * N);
    const hm = this.heatmap ?? freshHeatmap();
    let maxK = 1, maxB = 1;
    for (const n of Object.values(hm.kills ?? {})) if (n > maxK) maxK = n;
    for (const n of Object.values(hm.breaches ?? {})) if (n > maxB) maxB = n;
    const paint = (map, sign, maxVal) => {
      for (const [k, n] of Object.entries(map ?? {})) {
        const [sx, sy] = k.split(',').map(Number);
        const val = sign * Math.min(1, 0.25 + (n / maxVal) * 0.75);
        for (let dy = 0; dy < CELL; dy++) {
          for (let dx = 0; dx < CELL; dx++) {
            const x = sx * CELL + dx, y = sy * CELL + dy;
            if (x >= 0 && y >= 0 && x < N && y < N) {
              const i = y * N + x;
              // Gedikler (kırmızı) öncelikli görünür
              if (sign < 0 || out[i] >= 0) out[i] = sign < 0 ? Math.min(out[i], val) : Math.max(out[i], val);
            }
          }
        }
      }
    };
    paint(hm.kills, 1, maxK);
    paint(hm.breaches, -1, maxB);
    return out;
  },
};
