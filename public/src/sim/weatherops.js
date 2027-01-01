// Dinamik Hava ve Afet Mühendisliği II: Paratoner Ağı (fırtınada mana ve şebeke dalgası), Kar Kürüme Seferberliği (tipi/kış rahatlatma), Tutulma Gözlemi ve 3 günlük gökyüzü tahmini. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, SKY_EVENTS } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const WEATHER_OPS = {
  rodTypes: new Set(['coil', 'sunlamp', 'pole', 'observatory', 'lighthouse']),
  manaPerRod: 12,
  maxStormMana: 36,
  surgeGridFx: 1.25,
  snowCost: { wood: 10 },
  snowPaceFx: 1.12,
  snowMood: 3,
  eclipseProgress: 40,
  eclipseIdleMana: 25,
  eclipseGold: 15,
};

export const freshWeatherOps = () => ({
  surgeDay: -1,
  clearedDay: -1,
  stormsHarvested: 0,
  eclipsesLogged: 0,
});

export const WeatherOps = {
  /** Paratoner işlevi gören aktif yapılar. */
  lightningRods() {
    return this.buildings.filter((b) => b.built && WEATHER_OPS.rodTypes.has(b.type) && !this.buildingCorrupted(b));
  },

  /** Fırtına Şebekesi (Paratoner Ağı) bugün etkin mi? */
  stormSurgeOn() {
    return this.weatherOps?.surgeDay === this.day;
  },

  /** Elektrik şebekesi fırtına hasadı çarpanı. */
  weatherGridFx() {
    return this.stormSurgeOn() ? WEATHER_OPS.surgeGridFx : 1;
  },

  /** Kar kürüme bugün yapıldı mı? */
  snowClearedToday() {
    return this.weatherOps?.clearedDay === this.day;
  },

  /** Kar küründüğünde köy içi yürüyüş hızı çarpanı. */
  weatherPaceFx() {
    return this.snowClearedToday() ? WEATHER_OPS.snowPaceFx : 1;
  },

  /** Kış veya tipide kar kürüme seferberliği yapılabilir mi? */
  canClearSnow() {
    if (this.over) return no('Oyun bitti');
    if (this.season?.id !== 'winter' && this.sky !== 'blizzard') return no('Yalnızca kışın veya tipide kullanılır');
    if (this.snowClearedToday()) return no('Bugün yollar zaten küründü');
    for (const [k, n] of Object.entries(WEATHER_OPS.snowCost)) if ((this.res[k] ?? 0) < n) return no('Odun yetersiz');
    return { ok: true, cost: WEATHER_OPS.snowCost };
  },

  clearSnow() {
    const c = this.canClearSnow();
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(WEATHER_OPS.snowCost)) this.res[k] -= n;
    const wo = (this.weatherOps ??= freshWeatherOps());
    wo.clearedDay = this.day;
    this.cold = false;
    this.mood(WEATHER_OPS.snowMood);
    this.emit({ type: 'built', x: this.center.x + 1.5, y: this.center.y + 1.5 });
    this.say('Kar kürüme seferberliği yolları açtı! Soğuk kırıldı, köylüler gün boyu %12 hızlı yürür (+3 moral).', 'good', ...this.placeOf('townhall'));
    return { ok: true };
  },

  /** Gelecek N günün deterministik gökyüzü olayı listesi. */
  weatherForecast(days = 3) {
    const out = [];
    for (let k = 1; k <= days; k++) {
      const d = this.day + k;
      const ev = this.skyForDay?.(d) ?? null;
      out.push({ day: d, sky: ev, name: ev ? SKY_EVENTS[ev].name : 'Açık gök' });
    }
    return out;
  },

  /** Şafakta gökyüzü olayı belirlendikten sonra afet mühendisliği etkileri işler. */
  weatherOpsDawn() {
    const wo = (this.weatherOps ??= freshWeatherOps());
    if (this.sky === 'tempest') {
      const rods = this.lightningRods();
      if (rods.length > 0) {
        const mana = Math.min(WEATHER_OPS.maxStormMana, rods.length * WEATHER_OPS.manaPerRod);
        this.gain('mana', mana);
        wo.surgeDay = this.day;
        wo.stormsHarvested = (wo.stormsHarvested ?? 0) + 1;
        this.say(`Paratoner Ağı şimşekleri topladı! +${mana} mana kazanıldı ve bugün elektrik şebekesi +%25 güçlü!`, 'good', rods[0].x, rods[0].y);
      }
    } else if (this.sky === 'eclipse' && (this.has('observatory') || this.has('institute'))) {
      wo.eclipsesLogged = (wo.eclipsesLogged ?? 0) + 1;
      if (this.tech?.active) this.tech.progress = (this.tech.progress ?? 0) + WEATHER_OPS.eclipseProgress;
      else this.gain('mana', WEATHER_OPS.eclipseIdleMana);
      this.gain('gold', WEATHER_OPS.eclipseGold);
      const farCore = [...(this.cores ?? [])].filter((c) => c.hp > 0).sort((a, b) => Math.hypot(b.x - this.hx, b.y - this.hy) - Math.hypot(a.x - this.hx, a.y - this.hy))[0];
      if (farCore && this.reveal) this.reveal(farCore.x, farCore.y, 3);
      this.chronicle('Tutulma Rasadı tamamlandı: gök haritası genişledi.', 'lore');
      this.say(`Tutulma Rasadı tamamlandı! Araştırma hızlandı ve +${WEATHER_OPS.eclipseGold} altın bilim ödeneği geldi.`, 'good', ...this.placeOf('institute', 'observatory'));
    }
  },

  weatherOpsLines(b) {
    if (!b?.built) return [];
    const out = [];
    if (b.type === 'observatory' || b.type === 'institute' || b.type === 'radio') {
      const fc = this.weatherForecast(3).map((q) => `${q.day}.gün: ${q.name}`).join(' · ');
      out.push(`3 günlük gök tahmini: ${fc}.`);
    }
    if (WEATHER_OPS.rodTypes.has(b.type) && this.stormSurgeOn()) {
      out.push('Paratoner Fırtına Şebekesi etkin (+%25 elektrik üretimi).');
    }
    if ((b.type === 'center' || b.type === 'townhall' || b.type === 'firehouse') && this.snowClearedToday()) {
      out.push('Kar kürüme etkin: bugün yürüyüş hızı +%12 ve soğuk kırıldı.');
    }
    return out;
  },
};
