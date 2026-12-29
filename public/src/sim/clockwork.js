// Saatçi Atölyesi (clockmaker): Atölye Çarkı, Kule Tetiği, Cep Saati İhracı ve Büyük Zemberek kurma. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const CLOCK_MODES = {
  craft: {
    name: 'Atölye Çarkı',
    text: 'Bütün atölyeler ve zanaat işleri +%20 hızlanır.',
  },
  volley: {
    name: 'Kule Tetiği',
    text: 'Okçu, Balista, Mancınık, Top, Havan ve Obüs kuleleri +%12 hızlı atar.',
  },
  luxury: {
    name: 'Cep Saati İhracı',
    text: 'Her sabah 2 demirden lüks cep saati işler: +28 altın ve +1 moral.',
  },
};

export const CLOCKWORK = {
  mechTowers: new Set(['archer', 'ballista', 'catapult', 'cannon', 'mortar', 'howitzer']),
  craftFx: 1.2,
  towerFx: 1.12,
  watchIron: 2,
  watchGold: 28,
  baseDawnGold: 8,
  springIron: 4,
  springDur: 25,
  springBoost: 1.25,
};

export const freshClockwork = () => ({ mode: 'craft', springUntil: 0, springDay: 0, watches: 0 });

export const Clockwork = {
  hasClockmaker() {
    return this.buildings.some((b) => b.type === 'clockmaker' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  clockMode() {
    const m = this.clockwork?.mode;
    return CLOCK_MODES[m] ? m : 'craft';
  },

  setClockMode(mode) {
    if (!CLOCK_MODES[mode]) return no('Geçersiz saatçi ayarı');
    (this.clockwork ??= freshClockwork()).mode = mode;
    return { ok: true, mode };
  },

  canWindSpring() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasClockmaker()) return no('Büyük Zemberek için Saatçi Atölyesi gerekli');
    const c = (this.clockwork ??= freshClockwork());
    if (c.springDay === this.day) return no('Büyük Zemberek bugün zaten kuruldu');
    if ((this.res.iron ?? 0) < CLOCKWORK.springIron) return no(`${CLOCKWORK.springIron} demir gerekli`);
    return { ok: true };
  },

  windMainspring() {
    const c = this.canWindSpring();
    if (!c.ok) return c;
    this.res.iron -= CLOCKWORK.springIron;
    const st = (this.clockwork ??= freshClockwork());
    st.springDay = this.day;
    st.springUntil = this.now + CLOCKWORK.springDur;
    this.emit({ type: 'upgrade', x: this.placeOf('clockmaker')[0], y: this.placeOf('clockmaker')[1] });
    this.say('Büyük Zemberek kuruldu! 25 sn boyunca mekanik kuleler ve atölyeler +%25 hızlandı.', 'good', ...this.placeOf('clockmaker'));
    return { ok: true };
  },

  springActive() {
    return (this.clockwork?.springUntil ?? 0) > this.now;
  },

  clockCraftFx(kind) {
    if (kind !== 'craft' || !this.hasClockmaker()) return 1;
    return (this.clockMode() === 'craft' ? CLOCKWORK.craftFx : 1) * (this.springActive() ? CLOCKWORK.springBoost : 1);
  },

  clockTowerFx(b) {
    if (!b || !CLOCKWORK.mechTowers.has(b.type) || !this.hasClockmaker()) return 1;
    return (this.clockMode() === 'volley' ? CLOCKWORK.towerFx : 1) * (this.springActive() ? CLOCKWORK.springBoost : 1);
  },

  clockDawn() {
    if (!this.hasClockmaker()) return;
    const st = (this.clockwork ??= freshClockwork());
    if (this.clockMode() === 'luxury' && (this.res.iron ?? 0) >= CLOCKWORK.watchIron) {
      this.res.iron -= CLOCKWORK.watchIron;
      this.res.gold = (this.res.gold ?? 0) + CLOCKWORK.watchGold;
      this.mood(1);
      st.watches = (st.watches ?? 0) + 1;
      this.emit({ type: 'coin', x: this.placeOf('clockmaker')[0], y: this.placeOf('clockmaker')[1] });
    } else if (this.has('market') || this.has('hotel')) {
      this.res.gold = (this.res.gold ?? 0) + CLOCKWORK.baseDawnGold;
    }
  },

  clockLines(b) {
    if (!b?.built || b.type !== 'clockmaker') return [];
    const m = this.clockMode(), def = CLOCK_MODES[m], st = this.clockwork ?? freshClockwork();
    const lines = [
      `Çark düzeni: ${def.name} — ${def.text}`,
      st.watches ? `Bugüne dek ihraç edilen cep saati: ${st.watches}.` : 'Pazar ya da Otel varken her sabah saat tamirinden +8 altın gelir.',
    ];
    if (this.springActive()) lines.push(`Büyük Zemberek işliyor (${Math.ceil(st.springUntil - this.now)} sn, +%25 hız).`);
    return lines;
  },
};
