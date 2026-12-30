// Kış Hazırlığı: Yakacak/erzak gün hesabı, kış kileri mühürleme (-%40 bozulma) ve acil kömür yakımı. Yöntemler World sınıfına eklenir (world.js sonu).
import { HERD, SEASON_DAYS, USES } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const WINTERPREP = {
  sealCost: { salt: 6, wood: 10 },
  sealDays: 4,
  sealSpoilFx: 0.6,
  sealMood: 4,
  charWood: 18,
  charCoal: 12,
  charCd: 2,
};

export const freshWinterPrep = () => ({ sealedUntil: 0, lastSealSeason: -1, lastCharDay: -9, seals: 0, burns: 0 });

export const WinterPrep = {
  /** Köyün tahmini kış yakacak ve erzak gün sayısını hesaplar. */
  winterReadiness() {
    const pop = Math.max(1, this.villagers.length);
    const fuelPool = (this.res.wood ?? 0) + (this.res.coal ?? 0) * USES.warm + (this.res.wool ?? 0) * HERD.warm;
    const fuelDays = Math.floor(fuelPool / pop);
    const dailyNeed = Math.max(1, this.dinner ?? pop);
    const foodDays = Math.floor((this.meals ?? 0) / dailyNeed);
    const status = fuelDays >= 5 && foodDays >= 5 ? 'Hazır' : fuelDays >= 3 && foodDays >= 3 ? 'Orta' : 'Riskli';
    return { fuelDays, foodDays, status };
  },

  /** Mühürlü kış kileri aktifken gıda bozulma çarpanı. */
  winterSpoilFx() {
    return (this.winterPrep?.sealedUntil ?? 0) >= this.day ? WINTERPREP.sealSpoilFx : 1;
  },

  /** Kış kileri bu mevsim mühürlenebilir mi? */
  canSealLarder() {
    if (!this.has('storage') && !this.has('coldstore')) return no('Depo veya Soğuk Hava Deposu gerekli');
    this.winterPrep ??= freshWinterPrep();
    const sIdx = Math.floor((this.day - 1) / SEASON_DAYS);
    if (this.winterPrep.lastSealSeason === sIdx) return no('Kış kileri bu mevsim zaten mühürlendi');
    if ((this.res.salt ?? 0) < WINTERPREP.sealCost.salt || (this.res.wood ?? 0) < WINTERPREP.sealCost.wood) return no('Tuz veya odun yetersiz');
    return { ok: true };
  },

  /** Tuz ve odunla kileri mühürler: 4 gün boyunca ekstra %40 daha az bozulma ve +4 moral. */
  sealLarder() {
    const c = this.canSealLarder();
    if (!c.ok) return c;
    this.res.salt -= WINTERPREP.sealCost.salt;
    this.res.wood -= WINTERPREP.sealCost.wood;
    const sIdx = Math.floor((this.day - 1) / SEASON_DAYS);
    this.winterPrep.lastSealSeason = sIdx;
    this.winterPrep.sealedUntil = this.day + WINTERPREP.sealDays - 1;
    this.winterPrep.seals = (this.winterPrep.seals ?? 0) + 1;
    this.mood(WINTERPREP.sealMood);
    const [x, y] = this.placeOf('coldstore', 'storage');
    this.emit({ type: 'spark', x, y });
    this.say('Kış kileri mühürlendi: 4 gün boyunca gıda bozulması %40 azalır, moral +4.', 'good', x, y);
    return { ok: true };
  },

  /** Acil kömür yakımı yapılabilir mi? */
  canEmergencyCharcoal() {
    if (!this.has('storage') && !this.has('charcoal')) return no('Depo veya Kömürcü Ocağı gerekli');
    this.winterPrep ??= freshWinterPrep();
    if (this.day - (this.winterPrep.lastCharDay ?? -9) < WINTERPREP.charCd) return no('Acil kömür ocağı henüz soğumadı');
    if ((this.res.wood ?? 0) < WINTERPREP.charWood) return no('Yeterli odun yok');
    return { ok: true };
  },

  /** Acil durumda 18 odunu anında 12 kömüre dönüştürür. */
  emergencyCharcoal() {
    const c = this.canEmergencyCharcoal();
    if (!c.ok) return c;
    this.res.wood -= WINTERPREP.charWood;
    this.gain('coal', WINTERPREP.charCoal);
    this.winterPrep.lastCharDay = this.day;
    this.winterPrep.burns = (this.winterPrep.burns ?? 0) + 1;
    const [x, y] = this.placeOf('charcoal', 'storage');
    this.emit({ type: 'craft', x, y, shop: 'charcoal' });
    this.say('Acil kömür yakımı yapıldı: 18 odundan 12 kömür elde edildi.', 'good', x, y);
    return { ok: true, coal: WINTERPREP.charCoal };
  },

  winterPrepLines(b) {
    if (!b?.built || (b.type !== 'storage' && b.type !== 'coldstore' && b.type !== 'charcoal' && b.type !== 'center')) return [];
    const r = this.winterReadiness();
    const out = [`Kış hazırlığı: ${r.fuelDays} günlük yakacak, ${r.foodDays} günlük erzak (${r.status}).`];
    const until = this.winterPrep?.sealedUntil ?? 0;
    if (until >= this.day) out.push(`Kış kileri mühürlü: bozulma %40 az (${until - this.day + 1} gün kaldı).`);
    return out;
  },
};
