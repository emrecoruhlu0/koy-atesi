// Ekosistem Dengesi ve Toplu Ağaçlandırma: orman, park, çiçek ve arılıklar ile sanayi dumanı ve karanlık arasındaki denge köyün doğa puanını (0–100) belirler; Fidanlık ve Botanik Bahçesinden Toplu Ağaçlandırma başlatılır. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, FOREST } from './data.js';
import { rectDist } from './path.js';

const no = (reason) => ({ ok: false, reason });

export const ECOLOGY = {
  thrivingAt: 70,
  strainBelow: 35,
  thrivingFarmFx: 1.08,
  strainFarmFx: 0.92,
  reforestCooldown: 3,
  reforestCost: { food: 10, wood: 5 },
  reforestCount: 6,
  reforestSoilBoost: 12,
  polluters: new Set(['boiler', 'powerplant', 'factory', 'steelworks', 'smelter', 'charcoal']),
  greenBuilds: new Set(['nursery', 'botanical', 'park', 'lifetree', 'apiary', 'greenhouse']),
};

export const freshEcology = () => ({
  lastReforestDay: -10,
  reforests: 0,
  treesPlanted: 0,
});

export const Ecology = {
  /** 0..100 canlı Ekosistem Dengesi puanı. */
  ecoScore() {
    let score = 50;
    const woods = this.woodsLeft?.() ?? 0;
    score += Math.min(24, Math.floor(woods / 5));
    let blooms = 0;
    for (let i = 0; i < N * N; i++) if (this.bloom?.[i]) blooms++;
    score += Math.min(10, Math.floor(blooms / 8));
    for (const b of this.buildings) {
      if (!b.built || b.off) continue;
      if (ECOLOGY.greenBuilds.has(b.type)) score += b.type === 'lifetree' ? 10 : 5;
      else if (ECOLOGY.polluters.has(b.type) && !this.geoSteam?.(b)) score -= (b.type === 'powerplant' || b.type === 'factory') ? 9 : 6;
    }
    const corrupt = this.corruptCount ?? 0;
    score -= Math.min(20, Math.floor(corrupt / 35));
    return Math.max(0, Math.min(100, Math.round(score)));
  },

  ecoTier() {
    const s = this.ecoScore();
    if (s >= ECOLOGY.thrivingAt) return { id: 'thriving', name: 'Yeşil Denge', score: s };
    if (s < ECOLOGY.strainBelow) return { id: 'strain', name: 'Ekolojik Yorgunluk', score: s };
    return { id: 'balanced', name: 'Dengeli Doğa', score: s };
  },

  ecoFarmFx() {
    const s = this.ecoScore();
    if (s >= ECOLOGY.thrivingAt) return ECOLOGY.thrivingFarmFx;
    if (s < ECOLOGY.strainBelow) return ECOLOGY.strainFarmFx;
    return 1;
  },

  canReforest(b) {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Ağaçlandırma gündüz yapılır');
    if (!b?.built || (b.type !== 'nursery' && b.type !== 'botanical')) return no('Fidanlık ya da Botanik Bahçesi gerekli');
    if (this.season?.id === 'winter') return no('Kışın fidan dikilemez');
    const ec = this.ecology ?? freshEcology();
    const wait = ec.lastReforestDay + ECOLOGY.reforestCooldown - this.day;
    if (wait > 0) return no(`Sonraki ağaçlandırma için ${wait} gün beklenmeli`);
    for (const [k, n] of Object.entries(ECOLOGY.reforestCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetersiz');
    return { ok: true, cost: ECOLOGY.reforestCost };
  },

  reforestZone(b) {
    const c = this.canReforest(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(ECOLOGY.reforestCost)) this.res[k] -= n;
    const ec = (this.ecology ??= freshEcology());
    ec.lastReforestDay = this.day;
    ec.reforests = (ec.reforests ?? 0) + 1;
    const kind = b.type === 'nursery' ? (this.groveKind?.(b) ?? 'wood') : 'wood';
    let planted = 0;
    for (let r = 2; r <= 12 && planted < ECOLOGY.reforestCount; r++) {
      for (let dy = -r; dy <= r && planted < ECOLOGY.reforestCount; dy++) {
        for (let dx = -r; dx <= r && planted < ECOLOGY.reforestCount; dx++) {
          if (Math.abs(dx) !== r && Math.abs(dy) !== r) continue;
          const x = b.x + dx, y = b.y + dy;
          if (x < 2 || y < 2 || x >= N - 2 || y >= N - 2) continue;
          const i = y * N + x;
          if (this.plotFree?.(i, 1)) {
            this.sowTree(i, kind);
            planted++;
          }
        }
      }
    }
    ec.treesPlanted = (ec.treesPlanted ?? 0) + planted;
    // Yakındaki tarlaların toprak gücünü tazele
    for (const o of this.buildings) {
      if (o.built && (o.type === 'farm' || o.type === 'garden') && rectDist(o.x, o.y, b) <= 10) {
        o.soilFert = Math.min(125, (o.soilFert ?? 100) + ECOLOGY.reforestSoilBoost);
      }
    }
    this.mood(2);
    this.emit({ type: 'plant', x: b.x + 1, y: b.y + 1 });
    this.say(`Toplu ağaçlandırma yapıldı: ${planted} yeni fidan dikildi ve yakındaki tarlalar tazelendi (+2 moral).`, 'good', b.x + 1, b.y + 1);
    return { ok: true, planted };
  },

  ecologyDawn() {
    if (this.over) return;
    const t = this.ecoTier();
    if (t.id === 'thriving' && (this.season?.id === 'spring' || this.season?.id === 'summer')) {
      this.gain('herb', 3);
      this.gain('fruit', 3);
      this.mood(1);
    }
  },

  ecologyLines(b) {
    if (!b?.built || !['nursery', 'botanical', 'herbalist', 'park'].includes(b.type)) return [];
    const t = this.ecoTier();
    const fx = t.id === 'thriving' ? ' (+%8 tarım hızı, bahar/yaz yabani ot ve meyve)' : t.id === 'strain' ? ' (-%8 tarım hızı; ağaçlandırma ya da park önerilir)' : '';
    return [`Ekosistem dengesi: ${t.name} (${t.score}/100)${fx}.`];
  },
};
