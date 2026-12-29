// Akustik Ağ ve Çan Kulesi (belltower): Şafak Çanı, Tehlike Çanı, Akşam İlahisi doktrinleri ve acil çan çalma. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const BELLS = {
  dawnWork: 1.1,        // Şafak Çanı gündüz +%10 iş hızı
  alarmGuard: 1.18,     // Tehlike Çanı baskında 12 sn +%18 bekçi gücü
  alarmDur: 12,
  alarmEvac: 1.3,       // Akşam/gece sivil sığınma yürüyüşü +%30 hızlı
  vesperMood: 2,        // Akşam İlahisi her sabah +2 moral ve huzursuzluk azaltır
};

export const BELL_MODES = {
  dawn: {
    name: 'Şafak Çanı',
    text: 'Köy sabah erken uyanır: gündüz tüm işler +%10 hızlı yürür.',
  },
  alarm: {
    name: 'Tehlike Çanı',
    text: 'Akşam siviller %30 hızlı sığınır; sur kırılınca çan çalıp bekçileri 12 sn +%18 güçlendirir.',
  },
  vesper: {
    name: 'Akşam İlahisi',
    text: 'Her sabah +2 moral verir ve Gölge Simyası huzursuzluğunu azaltır.',
  },
};

export const freshBells = () => ({ mode: 'dawn', rallyUntil: 0, lastToll: 0 });

export const Bells = {
  hasBellTower() {
    return this.buildings.some((b) => b.type === 'belltower' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  bellMode() {
    return BELL_MODES[this.bells?.mode] ? this.bells.mode : 'dawn';
  },

  setBellMode(mode) {
    if (this.over) return no('Oyun bitti');
    if (!this.hasBellTower()) return no('Kurulu bir Çan Kulesi gerekli');
    if (!BELL_MODES[mode]) return no('Geçersiz çan düzeni');
    const bl = (this.bells ??= freshBells());
    bl.mode = mode;
    this.emit({ type: 'bell', x: this.placeOf('belltower')[0], y: this.placeOf('belltower')[1] });
    this.say(`Çan Kulesi düzeni değişti: ${BELL_MODES[mode].name}.`, 'good', ...this.placeOf('belltower'));
    return { ok: true, mode };
  },

  /** Çan Kulesinden elle çan çalar (günde 1 kez): moda göre acil etki verir. */
  canTollBell() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasBellTower()) return no('Kurulu bir Çan Kulesi gerekli');
    if ((this.bells?.lastToll ?? 0) === this.day) return no('Çan bugün zaten çalındı');
    return { ok: true };
  },

  tollBell() {
    const c = this.canTollBell();
    if (!c.ok) return c;
    const bl = (this.bells ??= freshBells());
    bl.lastToll = this.day;
    const mode = this.bellMode();
    if (mode === 'alarm') {
      bl.rallyUntil = this.now + BELLS.alarmDur;
      this.say('Tehlike çanı yankılandı! Bekçiler 12 sn boyunca +%18 sert vuruyor.', 'good', ...this.placeOf('belltower'));
    } else if (mode === 'vesper') {
      this.mood(3);
      if (this.alchemy?.dread > 0) this.alchemy.dread = Math.max(0, this.alchemy.dread - 1);
      this.say('Akşam ilahisi köyü yatıştırdı (+3 moral).', 'good', ...this.placeOf('belltower'));
    } else {
      bl.rallyUntil = this.now + BELLS.alarmDur;
      this.mood(2);
      this.say('Şafak çanı çalındı! Köylüler gayrete geldi (+2 moral).', 'good', ...this.placeOf('belltower'));
    }
    this.emit({ type: 'bell', x: this.placeOf('belltower')[0], y: this.placeOf('belltower')[1] });
    return { ok: true, mode };
  },

  /** Gece bina yıkıldığında Tehlike Çanı otomatik çalarak bekçileri canlandırır. */
  onBellBreach() {
    if (this.phase !== 'night' || !this.hasBellTower() || this.bellMode() !== 'alarm') return;
    const bl = (this.bells ??= freshBells());
    if ((bl.rallyUntil ?? 0) <= this.now) {
      bl.rallyUntil = this.now + BELLS.alarmDur;
      this.emit({ type: 'bell', x: this.placeOf('belltower')[0], y: this.placeOf('belltower')[1] });
    }
  },

  bellWorkFx() {
    if (!this.hasBellTower()) return 1;
    if (this.bellMode() === 'dawn' && this.phase === 'day') return BELLS.dawnWork;
    return 1;
  },

  bellGuardFx() {
    if (!this.hasBellTower()) return 1;
    return (this.bells?.rallyUntil ?? 0) > this.now ? BELLS.alarmGuard : 1;
  },

  bellDawn() {
    if (!this.hasBellTower()) return;
    if (this.bellMode() === 'vesper') {
      this.mood(BELLS.vesperMood);
      if (this.alchemy?.dread > 0) this.alchemy.dread = Math.max(0, this.alchemy.dread - 1);
    }
  },

  bellLines(b) {
    if (!b?.built || b.type !== 'belltower') return [];
    const mode = this.bellMode();
    return [`Aktif çan düzeni: ${BELL_MODES[mode].name} — ${BELL_MODES[mode].text}`];
  },
};
