// Rüzgâr Gölgesi ve Mekânsal Isı Haritası (LAYERS.heat): kışın ocak/sanayi/jeotermal ısısı ve tepe/orman/sur rüzgâr perdesi yakıt kurtarır; yazın sanayi ısısı+is çelişkisi doğurur. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, FOREST } from './data.js';

const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const CLIMATE = {
  shelterSteps: 6,      // rüzgâr üstünde engel aranan kare sayısı
  shelterSave: 0.35,    // rüzgâr gölgesinde yakıt tasarrufu
  maxSave: 0.65,        // bir evin tek başına kazanabileceği en yüksek mikro-iklim tasarrufu
  winterCropBonus: 1.15,// rüzgâr gölgesindeki kış tarlası/serası hız kazancı
  sources: {
    center: { r: 7, s: 0.95 },
    outpost: { r: 5, s: 0.7 },
    smithy: { r: 6, s: 0.65 },
    smelter: { r: 7, s: 0.75 },
    steelworks: { r: 8, s: 0.85 },
    bakery: { r: 6, s: 0.6 },
    charcoal: { r: 6, s: 0.65 },
    boiler: { r: 7, s: 0.8 },
    engine: { r: 6, s: 0.65 },
    powerplant: { r: 8, s: 0.85 },
    geothermal: { r: 10, s: 0.95 },
    heater: { r: 8, s: 0.85 },
  },
};

export const Climate = {
  /** (x, y) karesi o günkü rüzgâr yönüne göre tepe, orman, fidanlık ya da yüksek surun rüzgâr gölgesinde mi? */
  windSheltered(x, y) {
    const wv = this.windVec ?? { dx: 1, dy: 0 };
    const cx = Math.floor(x), cy = Math.floor(y);
    for (let step = 1; step <= CLIMATE.shelterSteps; step++) {
      const ux = Math.round(cx - wv.dx * step);
      const uy = Math.round(cy - wv.dy * step);
      if (!inside(ux, uy)) break;
      const idx = at(ux, uy);
      if (this.hill?.[idx] > 0) return true;
      if (this.terrain[idx] === FOREST) return true;
      const b = this.bmap[idx] && this.byId.get(this.bmap[idx]);
      if (b?.built && (b.type === 'rampart' || b.type === 'nursery')) return true;
    }
    return false;
  },

  /** Bir karedeki toplam ısı şiddeti (0..1.5): ocaklar, atölyeler, jeotermal çatlak, Alev Rünü, kaplıca. */
  heatAt(x, y) {
    let heat = 0;
    const tx = Math.floor(x), ty = Math.floor(y);
    for (const b of this.buildings) {
      if (!b.built || b.off) continue;
      if (b.type === 'heater' && !(b.pw >= 0.5)) continue;
      const cx = b.x + b.w / 2 - 0.5, cy = b.y + b.h / 2 - 0.5;
      const d = Math.hypot(tx - cx, ty - cy);
      let cfg = CLIMATE.sources[b.type];
      if (b.type === 'center') cfg = { r: 6 + (b.lv ?? 1), s: 0.95 };
      else if (b.type === 'runestone' && this.runeOf?.(b) === 'ember' && !this.buildingCorrupted(b)) cfg = { r: 6, s: 0.65 };
      else if (b.geothermal !== undefined && !this.buildingCorrupted(b)) cfg = { r: 10, s: 0.9 };
      if (!cfg || d > cfg.r) continue;
      heat += cfg.s * (1 - d / (cfg.r + 1));
    }
    for (const s of this.sights ?? []) {
      if (s.type === 'spring' && s.found) {
        const d = Math.hypot(tx - s.x, ty - s.y);
        if (d <= 6) heat += 0.75 * (1 - d / 7);
      }
    }
    return Math.min(1.5, heat);
  },

  /** Her kare için [-1, 1] ısı ve rüzgâr katmanı (LAYERS.heat). */
  heatLayer() {
    const out = new Float32Array(N * N);
    const coldBase = this.sky === 'blizzard' ? -0.75 : this.season?.id === 'winter' ? -0.45 : -0.15;
    out.fill(coldBase);
    for (const b of this.buildings) {
      if (!b.built || b.off) continue;
      if (b.type === 'heater' && !(b.pw >= 0.5)) continue;
      let cfg = CLIMATE.sources[b.type];
      if (b.type === 'center') cfg = { r: 6 + (b.lv ?? 1), s: 0.95 };
      else if (b.type === 'runestone' && this.runeOf?.(b) === 'ember' && !this.buildingCorrupted(b)) cfg = { r: 6, s: 0.65 };
      else if (b.geothermal !== undefined && !this.buildingCorrupted(b)) cfg = { r: 10, s: 0.9 };
      if (!cfg) continue;
      const cx = b.x + b.w / 2 - 0.5, cy = b.y + b.h / 2 - 0.5;
      this.eachTile(cx, cy, cfg.r, (i, x, y) => {
        out[i] += cfg.s * (1 - Math.hypot(x - cx, y - cy) / (cfg.r + 1));
      });
    }
    // Rüzgâr gölgesi soğuk tabanı hafifletir
    const wv = this.windVec ?? { dx: 1, dy: 0 };
    const stepX = Math.round(wv.dx), stepY = Math.round(wv.dy);
    if (stepX || stepY) {
      for (let i = 0; i < N * N; i++) {
        const blocks = this.hill?.[i] > 0 || this.terrain[i] === FOREST;
        if (!blocks) continue;
        const bx = i % N, by = (i / N) | 0;
        for (let s = 1; s <= 4; s++) {
          const lx = bx + stepX * s, ly = by + stepY * s;
          if (!inside(lx, ly)) break;
          out[at(lx, ly)] += 0.28 * (1 - (s - 1) / 4);
        }
      }
    }
    for (let i = 0; i < N * N; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
    return out;
  },

  /** Akşam yakıt hesabında mikro-iklim (ısı kaynağı + rüzgâr gölgesi) sayesinde ısınan kişi eşdeğeri. */
  climateWarmth() {
    let saved = 0;
    for (const h of this.homes ?? []) {
      const folk = this.residents(h).length;
      if (!folk) continue;
      const cx = h.x + h.w / 2, cy = h.y + h.h / 2;
      const heat = this.heatAt(cx, cy);
      const shelter = this.windSheltered(cx, cy) ? CLIMATE.shelterSave : 0;
      const ratio = Math.min(CLIMATE.maxSave, heat * 0.55 + shelter);
      saved += folk * ratio;
    }
    return Math.round(saved);
  },

  /** Kışın rüzgâr gölgesindeki tarla ve seralar ayazdan korunup %15 hızlı çalışır. */
  shelterCropFx(b) {
    if (!b || this.season?.id !== 'winter') return 1;
    return this.windSheltered(b.x + b.w / 2, b.y + b.h / 2) ? CLIMATE.winterCropBonus : 1;
  },

  /** Ev paneli için mikro-iklim özeti (kış tasarrufu vs. yaz sanayi sıcağı/isi). */
  climateNote(b) {
    if (!b) return '';
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
    const heat = this.heatAt(cx, cy), sheltered = this.windSheltered(cx, cy);
    const savePct = Math.round(Math.min(CLIMATE.maxSave, heat * 0.45 + (sheltered ? CLIMATE.shelterSave : 0)) * 100);
    if (this.season?.id === 'summer' && heat > 0.7 && (this.airAt?.(cx, cy) ?? 0) < -0.25) {
      return 'Mikro-iklim: Yaz sıcağı ve sanayi dumanı birikiyor; yakına park ya da fidanlık kur.';
    }
    if (sheltered && heat >= 0.45) return `Mikro-iklim: Rüzgâr gölgesinde ve sıcak (kışın -%${savePct} yakıt).`;
    if (sheltered) return `Mikro-iklim: Rüzgâr gölgesinde (kışın -%${savePct} yakıt).`;
    if (heat >= 0.45) return `Mikro-iklim: Yakın ocak/tesis sıcaklığı alıyor (kışın -%${savePct} yakıt).`;
    return 'Mikro-iklim: Açık ayazda — tepe, koru ya da sur arkası yakıt tasarrufu sağlar.';
  },
};
