// Gökyüzü, yönlü rüzgâr, büyük doğa olayları (Kara Kış Tipisi, Yıldırım Fırtınası, Kızıl Tutulma, Bereket Meltemi) ve takımyıldızlar.
import { N, SEASONS, SEASON_DAYS, GRID, GROVE, SKY, SKY_EVENTS, STARS, WINDS } from './data.js';
import { dice } from './lore.js';

export const Skies = {
  /** Günün rüzgâr açısı (0..2π). */
  get windAngle() {
    return dice(this.seed, this.day * 19, 941) * Math.PI * 2;
  },

  /** Yönlü rüzgâr birim vektörü { dx, dy }. */
  get windVec() {
    const a = this.windAngle;
    return { dx: Math.cos(a), dy: Math.sin(a) };
  },

  /** Rüzgârın Türkçe yön adı. */
  get windDirName() {
    const idx = Math.floor(((this.windAngle / (Math.PI * 2)) * 8 + 0.5)) % 8;
    return WINDS[idx];
  },

  /** Mevsimin takımyıldızı. Gözlemevi varsa etkisi ikiye katlanır. */
  get constellation() {
    const idx = Math.floor((this.day - 1) / SEASON_DAYS) % STARS.length;
    return STARS[idx];
  },

  /** Takımyıldız katkısı: Bilge Evi ile 1×, Gözlemevi ile 2×. */
  starFx(key) {
    if (!this.has('library') && !this.has('observatory')) return 0;
    const c = this.constellation;
    if (c.key !== key) return 0;
    return c.fx * (this.has('observatory') ? 2 : 1);
  },

  /** Verilen günde hangi büyük gökyüzü olayı olacağını deterministik hesaplar (yoksa null). */
  skyForDay(day) {
    if (day < SKY.from) return null;
    const season = SEASONS[Math.floor((day - 1) / SEASON_DAYS) % SEASONS.length].id;
    const r = dice(this.seed, day * 67, 942);
    if (day >= SKY.eclipseFrom && r < SKY.eclipseChance) return 'eclipse';
    if (season === 'winter' && day >= 7 && r < SKY.eventChance) return 'blizzard';
    if ((season === 'spring' || season === 'autumn') && r < SKY.eventChance) return 'tempest';
    if ((season === 'spring' || season === 'summer') && r > 1 - SKY.eventChance) return 'bloomwind';
    return null;
  },

  /** Sabah: gökyüzü olayını başlatır, etkisini uygular ve Gözlemevi/Radyo varsa yarını önceden haber verir. */
  skyDawn() {
    const next = this.skyForDay(this.day);
    this.sky = next;
    if (next) {
      const d = SKY_EVENTS[next];
      this.say(`${d.name} başladı! ${d.text}`, next === 'bloomwind' ? 'good' : 'warning', ...this.placeOf());
      if (next === 'tempest') {
        for (const b of this.buildings) {
          if (b.fire > 0) { delete b.fire; delete b.leapt; }
          if (b.type === 'flywheel' && b.built) b.charge = Math.min(GRID.store, (b.charge ?? 0) + SKY.stormCharge);
        }
        this.emit({ type: 'thunder' });
      } else if (next === 'eclipse') {
        for (const v of this.adults) this.remember(v, 'Kızıl Tutulma gününü gördü');
        this.chronicle('Gökyüzü kızardı: Kızıl Tutulma yaşandı.', 'mana');
      } else if (next === 'bloomwind') {
        for (let i = 0; i < N * N; i++) if (this.fruit[i] && !this.corrupt[i]) this.ripe[i] = Math.min(GROVE.full, this.ripe[i] + 1);
        this.mood(SKY.bloomMood);
      }
    }
    if (this.buildings?.some((b) => b.type === 'sunmirror' && b.built)) this.refreshLight();
    if (this.has('observatory') || this.live?.('radio')) {
      const tomorrow = this.skyForDay(this.day + 1);
      if (tomorrow && tomorrow !== next) {
        const d = SKY_EVENTS[tomorrow];
        this.say(`Gökyüzü uyarısı: yarın ${d.name} bekleniyor. ${d.warn}`, 'info', ...(this.has('observatory') ? this.placeOf('observatory') : this.placeOf('radio')));
      }
    }
  },

  /** Saniyede bir: Yıldırım Fırtınası volanları azar azar doldurur. */
  skyTick() {
    if (this.sky !== 'tempest') return;
    for (const b of this.buildings) if (b.type === 'flywheel' && b.built) {
      b.charge = Math.min(GRID.store, (b.charge ?? 0) + SKY.tickCharge);
    }
  },

  /** Gözlemevi ve Bilge Evi panelinde gökyüzü ve rüzgâr durumu. */
  skyLines() {
    const c = this.constellation, mult = this.has('observatory') ? 2 : 1;
    const lines = [
      `Rüzgâr: ${this.windDirName} (${this.windName}).`,
      `Takımyıldız: ${c.name} — ${c.text} (+%${Math.round(c.fx * mult * 100)}).`,
    ];
    if (this.sky) lines.push(`Bugün gökte: ${SKY_EVENTS[this.sky].name}. ${SKY_EVENTS[this.sky].text}`);
    const tomorrow = (this.has('observatory') || this.live?.('radio')) && this.skyForDay(this.day + 1);
    if (tomorrow) lines.push(`Yarınki tahmin: ${SKY_EVENTS[tomorrow].name}.`);
    return lines;
  },
};
