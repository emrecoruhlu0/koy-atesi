// Sürü Veterinerliği ve Damızlık Panayırı: Ağıl ve Ahırlara şifalı yem/aşı uygulanır (6 gün ağıl salgınına tam bağışıklık + %15 verim artışı); mevsimde bir Damızlık Panayırı düzenlenerek gen puanına göre yüksek altın ve moral kazanılır. Yöntemler World sınıfına eklenir (world.js sonu).
import { SEASON_DAYS } from './data.js';
import { sumOf } from './breeding.js';

const no = (reason) => ({ ok: false, reason });

export const HUSBANDRY = {
  vaxCost: { herb: 6, salt: 3 },
  vaxDays: 6,
  vaxYieldFx: 1.15,
  expoFood: 15,
  expoBaseGold: 25,
  expoMaxGold: 65,
  expoMood: 6,
};

export const freshHusbandry = () => ({
  lastExpoSeason: -1,
  exposHeld: 0,
  vaccinesGiven: 0,
});

export const Husbandry = {
  /** Ağıl ya da ahırın aşısı şu an geçerli mi? */
  flockVaccinated(b) {
    return !!b && (b.vaxUntil ?? -1) >= this.day;
  },

  husbandryYieldFx(b) {
    return this.flockVaccinated(b) ? HUSBANDRY.vaxYieldFx : 1;
  },

  canVaccinateFlock(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || (b.type !== 'pen' && b.type !== 'stable')) return no('Ağıl ya da Ahır seçilmeli');
    if (b.type === 'pen' && !(b.herd > 0)) return no('Ağılda hayvan yok');
    if (b.type === 'stable' && !(this.horsesOf?.(b)?.length > 0)) return no('Ahırda at yok');
    if (this.flockVaccinated(b)) return no(`Aşı ${b.vaxUntil - this.day + 1} gün daha geçerli`);
    for (const [k, n] of Object.entries(HUSBANDRY.vaxCost)) if ((this.res[k] ?? 0) < n) return no('Şifalı ot ya da tuz yetersiz');
    return { ok: true, cost: HUSBANDRY.vaxCost };
  },

  vaccinateFlock(b) {
    const c = this.canVaccinateFlock(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(HUSBANDRY.vaxCost)) this.res[k] -= n;
    b.vaxUntil = this.day + HUSBANDRY.vaxDays - 1;
    const h = (this.husbandry ??= freshHusbandry());
    h.vaccinesGiven = (h.vaccinesGiven ?? 0) + 1;
    this.emit({ type: 'heal', x: b.x + 1, y: b.y + 1 });
    this.say(`Sürü aşılandı ve şifalı yem verildi! ${HUSBANDRY.vaxDays} gün boyunca salgına tam bağışıklık ve +%15 verim.`, 'good', b.x + 1, b.y + 1);
    return { ok: true, until: b.vaxUntil };
  },

  /** Köyün en yüksek genetik puanlı hayvanı / atı. */
  bestStockScore() {
    let best = 0;
    for (const b of this.pens ?? []) {
      for (const a of this.flockOf?.(b) ?? []) {
        const s = Object.keys(a.g ?? {}).reduce((acc, k) => acc + sumOf(a.g, k), 0);
        if (s > best) best = s;
      }
    }
    for (const h of this.horses ?? []) {
      const g = this.horseGenes?.(h) ?? {};
      const s = Object.keys(g).reduce((acc, k) => acc + sumOf(g, k), 0);
      if (s > best) best = s;
    }
    return best;
  },

  canHoldLivestockExpo() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Panayır yalnızca gündüz düzenlenir');
    const hasStock = (this.pens?.length ?? 0) > 0 || (this.horses?.length ?? 0) > 0;
    if (!hasStock) return no('Sürü ya da at gerekli');
    const curS = Math.floor((this.day - 1) / SEASON_DAYS);
    const hu = this.husbandry ?? freshHusbandry();
    if (hu.lastExpoSeason === curS) return no('Bu mevsim damızlık panayırı zaten yapıldı');
    if ((this.res.food ?? 0) < HUSBANDRY.expoFood) return no(`${HUSBANDRY.expoFood} tahıl gerekli`);
    return { ok: true, seasonIdx: curS };
  },

  holdLivestockExpo() {
    const c = this.canHoldLivestockExpo();
    if (!c.ok) return c;
    this.res.food -= HUSBANDRY.expoFood;
    const hu = (this.husbandry ??= freshHusbandry());
    hu.lastExpoSeason = c.seasonIdx;
    hu.exposHeld = (hu.exposHeld ?? 0) + 1;
    const score = this.bestStockScore();
    const gold = Math.min(HUSBANDRY.expoMaxGold, HUSBANDRY.expoBaseGold + Math.max(0, score) * 4);
    this.gain('gold', gold);
    this.mood(HUSBANDRY.expoMood);
    const loc = this.placeOf('pen', 'stable', 'market');
    this.emit({ type: 'fest', x: loc[0], y: loc[1] });
    this.chronicle(`Damızlık Panayırı düzenlendi (en iyi soy +${score}, +${gold} altın).`, 'gold');
    this.say(`Damızlık Panayırı büyük ilgi gördü! En seçkin soy (+${score}) köye +${gold} altın ve +${HUSBANDRY.expoMood} moral getirdi!`, 'good', ...loc);
    return { ok: true, score, gold };
  },

  husbandryLines(b) {
    if (!b?.built || (b.type !== 'pen' && b.type !== 'stable')) return [];
    const out = [];
    if (this.flockVaccinated(b)) {
      out.push(`Veteriner aşısı etkin (${b.vaxUntil}. güne dek salgına bağışık, +%15 verim).`);
    }
    return out;
  },
};
