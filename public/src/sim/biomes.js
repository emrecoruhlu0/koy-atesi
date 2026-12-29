// Biyom Ruhu: 6 haritanın her birine özgü iklim, coğrafya ve üretim mekanikleri (Kızıl Kum Fırtınası, Gelgit & İnci Dalgıçlığı, Yayla Havası, Ada Fener Ağı, Ticaret Rüzgârı, Alüvyon). Yöntemler World sınıfına eklenir (world.js sonu).
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const BIOME_TRAITS = {
  valley: {
    name: 'Bereketli Alüvyon',
    text: 'İlkbaharda tarla ve ormancılık +%8 hızlanır; tarla toprağı her sabah +3 fazla toparlanır.',
  },
  coast: {
    name: 'Ticaret Rüzgârları',
    text: 'Liman ve pazar ticaretinde +%15 satış geliri; gemi günlerinde köy morali yükselir.',
  },
  islands: {
    name: 'Ada Fener Ağı',
    text: 'İki veya daha fazla Fener/Liman/İskele kurulunca sabah deniz geçiş geliri (+8 altın/yapı, en çok +24) gelir.',
  },
  highland: {
    name: 'Yayla Havası',
    text: 'Serin dağ havası hastalık riskini %22 azaltır; tepedeki kuleler +1 kare ek menzil kazanır.',
  },
  canyon: {
    name: 'Kızıl Kanyon',
    text: 'Surlar %10 dayanıklıdır. Zaman zaman esen Kızıl Kum Fırtınası menzili kısar ama zengin taş ve cevher damarlarını açar.',
  },
  atoll: {
    name: 'Mercan Gelgiti',
    text: 'Dört günlük gelgit döngüsü: kabarmada balıkçılık +%25 hızlanır; çekilmede iskeleden İnci Dalgıçlığı yapılır.',
  },
};

export const TIDES = ['low', 'rise', 'high', 'ebb'];
export const TIDE_NAMES = { low: 'Çekilme (Dalgıçlık açık)', rise: 'Yükselme', high: 'Kabarma (+%25 balık)', ebb: 'Alçalma' };

export const freshBiome = () => ({
  dustDay: 0,
  lastDive: -9,
  dives: 0,
});

export const Biomes = {
  biomeId() {
    return BIOME_TRAITS[this.map] ? this.map : 'valley';
  },

  /** Mercan Atolü ve kıyı haritalarında 4 günlük gelgit evresi. */
  tideState() {
    return TIDES[(Math.max(1, this.day) - 1) % 4];
  },

  isDustStorm() {
    return this.biomeId() === 'canyon' && this.biome?.dustDay === this.day;
  },

  /** Biyoma göre kule menzil düzeltmesi (land.js reachOf içine bağlanır). */
  biomeRangeFx(b) {
    if (!b) return 1;
    const id = this.biomeId();
    if (id === 'canyon' && this.isDustStorm() && !this.highGround?.(b.type, b.x, b.y)) return 0.88;
    if (id === 'highland' && this.highGround?.(b.type, b.x, b.y)) return 1.1;
    return 1;
  },

  /** Biyoma göre çalışma hızı çarpanı (world.js vigor/workTime içine bağlanır). */
  biomeWorkFx(kind) {
    const id = this.biomeId();
    if (id === 'valley' && this.season?.id === 'spring' && (kind === 'food' || kind === 'wood')) return 1.08;
    if (id === 'canyon' && this.isDustStorm() && kind === 'stone') return 1.25;
    if (id === 'atoll' && this.tideState() === 'high' && kind === 'fisher') return 1.25;
    return 1;
  },

  /** Kızıl Kanyon sur dayanıklılığı. */
  biomeArmorFx(b) {
    return this.biomeId() === 'canyon' && b && this.isBarrier(b.type) ? 0.9 : 1;
  },

  /** Yayla Havası hastalık riskini azaltır. */
  biomeRiskFx() {
    return this.biomeId() === 'highland' ? 0.78 : 1;
  },

  /** Kıyı Ticaret Rüzgârı satış bonusu (gemi günlerinde zaten %95 taban olduğu için arbitraj doğurmaz). */
  biomeTradeBonus() {
    return this.biomeId() === 'coast' && !this.ship ? 1.15 : 1;
  },

  /** Mercan Atolü / Deniz haritalarında İnci ve Mercan Dalgıçlığı. */
  canDiveReef() {
    if (this.over) return no('Oyun bitti');
    if (this.biomeId() !== 'atoll' && !this.atSea) return no('İnci dalgıçlığı yalnızca deniz kıyılı haritalarda yapılır');
    if (this.phase !== 'day') return no('Dalgıçlık yalnızca gündüz yapılır');
    if (!this.has('dock') && !this.has('harbor')) return no('İskele ya da Liman gerekli');
    if (this.biomeId() === 'atoll' && this.tideState() !== 'low') return no('Mercan resifi yalnızca gelgit çekilmesinde açılır');
    const b = (this.biome ??= freshBiome());
    if (this.day - (b.lastDive ?? -9) < 2) return no('Dalgıçlar dinleniyor, yarın yeniden dalabilirler');
    if (this.res.food < 10) return no('10 tahıl yolluk gerekli');
    return { ok: true };
  },

  diveReef() {
    const c = this.canDiveReef();
    if (!c.ok) return c;
    const b = (this.biome ??= freshBiome());
    this.res.food -= 10;
    b.lastDive = this.day;
    b.dives = (b.dives ?? 0) + 1;
    const pearl = this.biomeId() === 'atoll' ? 2 : 1;
    this.gain('gem', pearl);
    this.gain('salt', 12);
    this.gain('fish', 14);
    if (this.hasMuseum?.() && dice(this.seed, this.day * 59 + b.dives, 961) < 0.45) this.findArtifact?.('sea');
    this.emit({ type: 'splash', x: this.placeOf('dock')[0], y: this.placeOf('dock')[1] });
    this.say(`Mercan dalgıçları döndü: +${pearl} mücevher (inci), +12 tuz ve +14 balık!`, 'good', ...this.placeOf('dock'));
    return { ok: true, pearl };
  },

  /** Sabah: biyom döngülerini ve pasif coğrafya etkilerini çalıştırır. */
  biomeDawn() {
    const b = (this.biome ??= freshBiome());
    const id = this.biomeId();
    if (id === 'valley') {
      for (const f of this.buildings) if (f.type === 'farm' && f.built) f.fert = Math.min(120, (f.fert ?? 100) + 3);
    } else if (id === 'canyon' && this.day >= 4) {
      if (dice(this.seed, this.day * 83, 962) < 0.25) {
        b.dustDay = this.day;
        this.gain('stone', 12);
        this.gain('ore', 6);
        this.say('Kızıl Kum Fırtınası kanyonu yaladı: alçak kule menzili biraz kısaldı, ama yeni taş (+12) ve cevher (+6) açığa çıktı!', 'warning', ...this.placeOf());
      }
    } else if (id === 'islands') {
      const seaNodes = this.buildings.filter((q) => q.built && (q.type === 'lighthouse' || q.type === 'harbor' || q.type === 'dock')).length;
      if (seaNodes >= 2) {
        const toll = Math.min(24, seaNodes * 8);
        this.res.gold += toll;
      }
    } else if (id === 'coast' && this.ship) {
      this.mood(2);
    }
  },

  biomeLines(b) {
    if (!b?.built) return [];
    const id = this.biomeId(), t = BIOME_TRAITS[id];
    if (b.type === 'center') {
      const out = [`Biyom ruhu (${t.name}): ${t.text}`];
      if (id === 'atoll') out.push(`Bugünkü gelgit: ${TIDE_NAMES[this.tideState()]}.`);
      if (this.isDustStorm()) out.push('Kızıl Kum Fırtınası sürüyor: taş/maden +%25, alçak kule menzili -%12.');
      return out;
    }
    if ((b.type === 'dock' || b.type === 'harbor') && id === 'atoll') {
      return [`Gelgit: ${TIDE_NAMES[this.tideState()]}.`];
    }
    return [];
  },
};
