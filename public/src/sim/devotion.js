// İlahi Mukaddesat ve Karma Doktrinleri: yüksek Merhamet (Şefkat Nuru) şifa ve inanç getirir; sert Zulüm (Korku Saltanatı) savaş gücü verir; Tapınak ve Büyücü Kulesinden Dua Töreniyle mana inanca çevrilir ve büyü gerilimi sıfırlanır. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const DEVOTION = {
  threshold: 35,
  mercyHealFx: 1.2,
  mercyRiskFx: 0.85,
  mercyFaith: 3,
  mercyMood: 2,
  dreadFightFx: 1.12,
  dreadMood: -2,
  prayerCooldown: 3,
  prayerMana: 18,
  prayerFaith: 30,
  prayerMood: 3,
};

export const freshDevotion = () => ({
  lastPrayerDay: -10,
  prayersHeld: 0,
});

export const Devotion = {
  /** Aktif karma doktrini: 'mercy' | 'dread' | 'balanced'. */
  devotionPath() {
    const k = this.karma ?? 0;
    if (k >= DEVOTION.threshold) return { id: 'mercy', name: 'Şefkat Nuru', desc: 'Şifa +%20, hastalık riski -%15, her sabah +3 inanç ve +2 moral.' };
    if (k <= -DEVOTION.threshold) return { id: 'dread', name: 'Korku Saltanatı', desc: 'Bekçi ve kule saldırıları +%12 sertleşir; her sabah -2 moral.' };
    return { id: 'balanced', name: 'Dengeli İnanç', desc: 'Merhamet (+35) Şefkat Nurunu, Zulüm (-35) Korku Saltanatını açar.' };
  },

  devotionFightFx() {
    return (this.karma ?? 0) <= -DEVOTION.threshold ? DEVOTION.dreadFightFx : 1;
  },

  devotionHealFx() {
    return (this.karma ?? 0) >= DEVOTION.threshold ? DEVOTION.mercyHealFx : 1;
  },

  devotionRiskFx() {
    return (this.karma ?? 0) >= DEVOTION.threshold ? DEVOTION.mercyRiskFx : 1;
  },

  canHoldPrayer() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Dua töreni gündüz yapılır');
    if (!this.has('shrine') && !this.has('magetower')) return no('Tapınak ya da Büyücü Kulesi gerekli');
    const dv = this.devotion ?? freshDevotion();
    const wait = dv.lastPrayerDay + DEVOTION.prayerCooldown - this.day;
    if (wait > 0) return no(`Sonraki tören için ${wait} gün beklenmeli`);
    if ((this.res.mana ?? 0) < DEVOTION.prayerMana) return no(`${DEVOTION.prayerMana} mana gerekli`);
    return { ok: true };
  },

  holdPrayer() {
    const c = this.canHoldPrayer();
    if (!c.ok) return c;
    this.res.mana -= DEVOTION.prayerMana;
    const dv = (this.devotion ??= freshDevotion());
    dv.lastPrayerDay = this.day;
    dv.prayersHeld = (dv.prayersHeld ?? 0) + 1;
    this.faith = Math.min(200, (this.faith ?? 0) + DEVOTION.prayerFaith);
    this.strain = 0;
    this.swayKarma?.(4);
    this.mood(DEVOTION.prayerMood);
    const loc = this.placeOf('shrine', 'magetower');
    this.emit({ type: 'divine', x: loc[0], y: loc[1], radius: 3.5 });
    this.say(`Dua Töreni tamamlandı! +${DEVOTION.prayerFaith} inanç kazanıldı, büyü gerilimi sıfırlandı (+${DEVOTION.prayerMood} moral).`, 'good', ...loc);
    return { ok: true, faith: this.faith };
  },

  devotionDawn() {
    if (this.over) return;
    const k = this.karma ?? 0;
    if (k >= DEVOTION.threshold) {
      this.faith = Math.min(200, (this.faith ?? 0) + DEVOTION.mercyFaith);
      this.mood(DEVOTION.mercyMood);
    } else if (k <= -DEVOTION.threshold) {
      this.mood(DEVOTION.dreadMood);
    }
  },

  devotionLines(b) {
    if (!b?.built || (b.type !== 'shrine' && b.type !== 'magetower')) return [];
    const p = this.devotionPath();
    return [`İnanç doktrini: ${p.name} (Merhamet ${this.karma ?? 0}) — ${p.desc}`];
  },
};
