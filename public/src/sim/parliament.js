// Dalga 10-11: Şehir Parlamentosu, Hava Kalitesi katmanı (LAYERS.air), Büyü-Sanayi rezonansı ve 3 kademeli akıllı şebeke. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, FOREST, ZONE } from './data.js';
import { rectDist } from './path.js';

export const PARLIAMENT = {
  smogReach: 10,
  cleanReach: 7,
  resonanceReach: 7,
  resonanceBoost: 1.18,
  cleanFame: 3,
  smogMood: 2,
  polluters: new Set(['boiler', 'powerplant', 'factory', 'steelworks', 'smelter', 'charcoal', 'engine']),
  purifiers: new Set(['park', 'lifetree', 'nursery', 'greenhouse']),
  tierDef: new Set(['coil', 'floodlight', 'sunlamp']),
  tierLife: new Set(['watertower', 'heater', 'coldstore', 'pump', 'skyscraper', 'stop']),
};

export const Parliament = {
  // ---------- hava kalitesi ----------
  /** Her kare için [-1, 1] hava kalitesi: yeşil temiz (+), kahverengi sanayi dumanı (−). */
  airLayer() {
    const out = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      if (this.terrain[i] === FOREST) out[i] += 0.25;
      if (this.zone[i] === ZONE.green) out[i] += 0.35;
    }
    for (const b of this.buildings) {
      if (!b.built || b.off) continue;
      const cx = b.x + b.w / 2 - 0.5, cy = b.y + b.h / 2 - 0.5;
      if (PARLIAMENT.polluters.has(b.type)) {
        if ((b.type === 'boiler' || b.type === 'powerplant' || b.type === 'engine') && this.geoSteam?.(b)) continue; // jeotermal dumansız!
        const R = PARLIAMENT.smogReach, str = b.type === 'powerplant' || b.type === 'factory' ? 0.95 : 0.7;
        this.eachTile(cx, cy, R, (i, x, y) => { out[i] -= str * (1 - Math.hypot(x - cx, y - cy) / (R + 1)); });
      } else if (PARLIAMENT.purifiers.has(b.type)) {
        const R = PARLIAMENT.cleanReach;
        this.eachTile(cx, cy, R, (i, x, y) => { out[i] += 0.55 * (1 - Math.hypot(x - cx, y - cy) / (R + 1)); });
      }
    }
    for (let i = 0; i < N * N; i++) out[i] = Math.max(-1, Math.min(1, out[i]));
    return out;
  },
  smogAt(b) {
    if (!b) return 0;
    const map = this.airLayer();
    return map[b.y * N + b.x] ?? 0;
  },
  airScore() {
    const homes = this.homes;
    if (!homes.length) return 0;
    const map = this.airLayer();
    let sum = 0;
    for (const h of homes) sum += map[h.y * N + h.x] ?? 0;
    return sum / homes.length;
  },
  airRisk(h) {
    if (!h) return 1;
    const a = this.smogAt(h);
    return a < -0.35 ? 1.25 : a > 0.25 ? 0.85 : 1;
  },

  // ---------- şehir parlamentosu ----------
  /** Belediye varken mahalleler, loncalar, köklü boylar ve seçilen muhtar parlamentoda sandalye oluşturur. */
  parliamentSeats() {
    if (!this.civic) return 0;
    return (this.hoods?.length ?? 0) + (this.guilds?.length ?? 0) + (this.dynasties?.length ?? 0) + (this.city?.mayor ? 1 : 0);
  },
  parliamentDiscount() {
    return Math.max(0.75, 1 - 0.05 * this.parliamentSeats());
  },

  // ---------- 3 kademeli akıllı şebeke ve büyü-sanayi rezonansı ----------
  /** 0: oyuncu önceliği (vital), 1: Savunma, 2: Yaşam, 3: Sanayi. */
  gridTierOf(b) {
    if (b.vital) return 0;
    if (PARLIAMENT.tierDef.has(b.type)) return 1;
    if (PARLIAMENT.tierLife.has(b.type)) return 2;
    return 3;
  },
  /** Çalışan elektrik şebekesine yakın mucit icadı rezonansla %18 güçlenir. */
  deviceGridBoost(b) {
    if (!b?.built || b.type !== 'device') return 1;
    const powered = this.grids.some((g) => g.make > 0 && g.nodes.some((n) => rectDist(b.x, b.y, n) <= PARLIAMENT.resonanceReach));
    return powered ? PARLIAMENT.resonanceBoost : 1;
  },

  parliamentDawn() {
    if (!this.civic || this.over) return;
    const air = this.airScore();
    if (air > 0.25) {
      this.city.fame = Math.min(100, this.fame + PARLIAMENT.cleanFame);
      this.mood(1);
    } else if (air < -0.35) {
      this.mood(-PARLIAMENT.smogMood);
      if ((this.city.smogWarn ?? 0) + 4 <= this.day) {
        this.city.smogWarn = this.day;
        this.say('Sanayi dumanı evleri bastı! Park, yeşil alan ya da jeotermal buhar kur.', 'warning', ...this.placeOf('townhall'));
      }
    }
  },
  parliamentLines(b) {
    if (!b.built) return [];
    const out = [];
    if (b.type === 'townhall') {
      const seats = this.parliamentSeats();
      const air = Math.round(this.airScore() * 100);
      out.push(`Şehir Parlamentosu: ${seats} temsilci${seats >= 3 ? ' (+1 karar hakkı, yasa gideri indirimli)' : ' (3 temsilci olunca ek karar hakkı açılır)'}.`);
      out.push(`Evlerde hava kalitesi: ${air >= 25 ? 'Temiz' : air <= -35 ? 'Dumanlı' : 'Orta'} (${air > 0 ? `+${air}` : air}).`);
    }
    if (b.type === 'device' && this.deviceGridBoost(b) > 1) {
      out.push('Şebeke rezonansı: elektrik hattından güç alıyor (+%18 verim).');
    }
    return out;
  },
};
