// Mevsim Festivalleri II & Gökyüzü Fenerleri: her mevsimin kendi şenlik ritüeli, 1-2 günlük kalıcı fayda ve akşam göğe yükselen fenerler. Yöntemler World sınıfına eklenir (world.js sonu).
import { SOIL } from './soil.js';

export const SEASON_FESTS = {
  spring: {
    name: 'Bahar Çiçeği Şenliği',
    color: '#ff9ec8',
    text: 'Tüm tarlalara +12 toprak verimi ekler; boş ev varsa 1 yeni göçmen gelir.',
  },
  summer: {
    name: 'Gündönümü Ateşi',
    color: '#ff9a42',
    text: '+20 mana kazandırır; o gece bekçiler ve kuleler +%15 güçlenir.',
  },
  autumn: {
    name: 'Hasat Bayramı',
    color: '#ffd257',
    text: 'Şenlik tezgâhlarından +25 altın gelir ve gün boyu tüm hasat/zanaat işleri +%20 hızlanır.',
  },
  winter: {
    name: 'Kış Fener Gecesi',
    color: '#9be8ff',
    text: 'O akşam ısınma odunu yarıya iner, 2 hasta iyileşir ve simya huzursuzluğu -6 azalır.',
  },
};

export const Festivals = {
  /** Mevsim Şenliği (holdSeasonFest) yapıldığında mevsime özgü özel şenlik etkisini uygular. */
  applySeasonFest() {
    const sid = this.season?.id ?? 'spring';
    const def = SEASON_FESTS[sid] ?? SEASON_FESTS.spring;
    if (sid === 'spring') {
      for (const b of this.buildings) {
        if (b.built && b.type === 'farm') b.fert = Math.min(SOIL.max, (b.fert ?? SOIL.base) + 12);
      }
      if (this.housing > this.villagers.length) this.addVillager();
      this.say(`${def.name}: tarlalar tazelendi, bahar fenerleri göğe yükseldi!`, 'good', ...this.placeOf());
    } else if (sid === 'summer') {
      this.gain('mana', 20);
      this.say(`${def.name}: +20 mana ve bu gece tüm savunmaya +%15 şenlik ateşi gücü!`, 'good', ...this.placeOf());
    } else if (sid === 'autumn') {
      this.res.gold = (this.res.gold ?? 0) + 25;
      this.say(`${def.name}: +25 altın ve gün boyu hasat ile zanaat +%20 hızlı!`, 'good', ...this.placeOf());
    } else if (sid === 'winter') {
      let cured = 0;
      for (const v of this.villagers) if (v.sick && cured < 2) { this.recover(v); cured++; }
      if (this.alchemy?.dread > 0) this.alchemy.dread = Math.max(0, this.alchemy.dread - 6);
      this.say(`${def.name}: buzlu gökte fenerler yandı, ısınma yükü hafifledi ve gönüller ısındı!`, 'good', ...this.placeOf());
    }
    return def;
  },

  /** Hasat Bayramında tarla, bahçe ve zanaat +%20 hızlanır. */
  festWorkFx(kind) {
    if (this.festDay !== this.day || this.season?.id !== 'autumn') return 1;
    return kind === 'food' || kind === 'gardener' || kind === 'craft' ? 1.2 : 1;
  },

  /** Gündönümü Ateşinde o gece bekçiler ve kuleler +%15 güçlenir. */
  festNightFx() {
    return this.festDay === this.day && this.season?.id === 'summer' ? 1.15 : 1;
  },

  /** Kış Fener Gecesinde akşam ısınma yükünü yarıya indirir. */
  festWarmth() {
    return this.festDay === this.day && this.season?.id === 'winter' ? Math.ceil(this.villagers.length * 0.5) : 0;
  },

  /** Gökyüzü fenerleri bugün aktif mi ve hangi renkte? */
  festLanternColor() {
    if (this.festDay !== this.day) return null;
    return (SEASON_FESTS[this.season?.id] ?? SEASON_FESTS.spring).color;
  },
};
