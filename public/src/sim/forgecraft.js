// İleri Demircilik: Demirci veya Çelikhaneyle tekil kulelere kalıcı Çelik Su Verme (+%18 hasar, +1 menzil) ve tüm bekçilere 3 seviyeli Ağır Bekçi Zırhı (+%10 can, -%6 alınan hasar/seviye). Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const FORGECRAFT = {
  temperCost: { iron: 10, coal: 6, gold: 25 },
  temperDmgFx: 1.18,
  temperRange: 1,
  plateMax: 3,
  plateCosts: [
    { iron: 14, coal: 8, gold: 30 },
    { iron: 22, coal: 12, gold: 50 },
    { iron: 32, coal: 18, gold: 80 },
  ],
  plateHpPer: 0.1,
  plateArmorPer: 0.06,
};

export const freshForgecraft = () => ({
  plateLv: 0,
  temperedCount: 0,
});

export const Forgecraft = {
  hasMasterForge() {
    return this.has('smithy') || this.has('steelworks');
  },

  /** Tekil saldırı kulesine kalıcı Çelik Su Verme uygulanabilir mi? */
  canTemperTower(b) {
    if (this.over) return no('Oyun bitti');
    if (!b?.built || !(BUILDINGS[b.type]?.damage > 0)) return no('Saldırı kulesi seçilmeli');
    if (!this.hasMasterForge()) return no('Demirci ya da Çelikhane gerekli');
    if (b.tempered) return no('Bu kule zaten çelik su verilmiş');
    for (const [k, n] of Object.entries(FORGECRAFT.temperCost)) if ((this.res[k] ?? 0) < n) return no('Demir, kömür ya da altın yetersiz');
    return { ok: true, cost: FORGECRAFT.temperCost };
  },

  temperTower(b) {
    const c = this.canTemperTower(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(FORGECRAFT.temperCost)) this.res[k] -= n;
    b.tempered = true;
    const fc = (this.forgecraft ??= freshForgecraft());
    fc.temperedCount = (fc.temperedCount ?? 0) + 1;
    this.emit({ type: 'upgrade', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    this.say(`${BUILDINGS[b.type].name} çelik su verildi! Kalıcı +%18 hasar ve +1 menzil kazandı.`, 'good', b.x + 1, b.y + 1);
    return { ok: true };
  },

  temperDmgFx(b) {
    return b?.tempered ? FORGECRAFT.temperDmgFx : 1;
  },

  temperRangeBonus(b) {
    return b?.tempered ? FORGECRAFT.temperRange : 0;
  },

  /** Ağır Bekçi Zırhı sonraki seviye maliyeti. */
  plateCost() {
    const lv = this.forgecraft?.plateLv ?? 0;
    return lv < FORGECRAFT.plateMax ? FORGECRAFT.plateCosts[lv] : null;
  },

  canForgePlateArmor() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasMasterForge()) return no('Demirci ya da Çelikhane gerekli');
    const cost = this.plateCost();
    if (!cost) return no('Bekçi zırhı en üst seviyede');
    for (const [k, n] of Object.entries(cost)) if ((this.res[k] ?? 0) < n) return no('Demir, kömür ya da altın yetersiz');
    return { ok: true, cost, nextLv: (this.forgecraft?.plateLv ?? 0) + 1 };
  },

  forgePlateArmor() {
    const c = this.canForgePlateArmor();
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(c.cost)) this.res[k] -= n;
    const fc = (this.forgecraft ??= freshForgecraft());
    fc.plateLv = c.nextLv;
    for (const v of this.villagers) if (v.guard) v.hp = Math.min(this.maxHp(v), v.hp + 15);
    const loc = this.placeOf('steelworks', 'smithy');
    this.emit({ type: 'upgrade', x: loc[0], y: loc[1] });
    this.chronicle(`Demirciler Seviye ${fc.plateLv} Ağır Bekçi Zırhı dövdü.`, 'defence');
    this.say(`Ağır Bekçi Zırhı Seviye ${fc.plateLv}/${FORGECRAFT.plateMax} dövüldü! Tüm bekçiler +%${fc.plateLv * 10} can ve -%${fc.plateLv * 6} hasar koruması kazandı.`, 'good', ...loc);
    return { ok: true, lv: fc.plateLv };
  },

  plateHpFx() {
    return 1 + (this.forgecraft?.plateLv ?? 0) * FORGECRAFT.plateHpPer;
  },

  plateArmorFx(v) {
    if (!v?.guard) return 1;
    const lv = this.forgecraft?.plateLv ?? 0;
    return lv > 0 ? Math.max(0.75, 1 - lv * FORGECRAFT.plateArmorPer) : 1;
  },

  forgecraftLines(b) {
    if (!b?.built) return [];
    const out = [];
    if (b.tempered) out.push('Çelik Su Verilmiş: kalıcı +%18 hasar ve +1 menzil.');
    if (b.type === 'smithy' || b.type === 'steelworks') {
      const lv = this.forgecraft?.plateLv ?? 0;
      out.push(`Ağır Bekçi Zırhı: Seviye ${lv}/${FORGECRAFT.plateMax}${lv > 0 ? ` (+%${lv * 10} bekçi canı, -%${lv * 6} alınan hasar)` : ''}.`);
    }
    return out;
  },
};
