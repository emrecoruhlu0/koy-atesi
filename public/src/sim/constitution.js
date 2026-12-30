// Köy Anayasası ve Anayasal İlkeler: köy 5. günden (veya Belediye kurulunca) sonra 3 uzun vadeli anayasal tüzükten birini onaylayabilir; Ocak Tüzüğü ve Şehir Yasaları ile gerçek sinerji ve gerilimler doğurur. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const CONSTITUTION = {
  fromDay: 5,
  amendCooldown: 6,
  amendGold: 30,
};

export const CHARTERS = {
  guilds: {
    name: 'Özgür Lonca Anayasası',
    desc: 'Vergi +%15, atölye ve inşaat +%10 hızlanır, Belediye varsa +1 ek karar hakkı açılır. Yüksek vergide (3+) loncalar homurdanır.',
    synergyEthos: ['guild', 'open'],
    synergyName: 'Altın Çarşı Ahengi',
    synergyText: 'Her şafak +3 altın ve 3 günde bir tüm komşularla +2 dostluk.',
  },
  martial: {
    name: 'Sıkıyönetim Anayasası',
    desc: 'Bekçiler +%15 sert vurur, şehir yasa giderleri %20 ucuzlar. Han ya da hamam yoksa halkın morali her sabah 1 düşer.',
    synergyEthos: ['fortress', 'iron'],
    synergyName: 'Demir Hisar Disiplini',
    synergyText: 'Duvar ve surlar %8 az hasar alır, yaralı bekçiler şafakta hızla toparlanır.',
  },
  scholars: {
    name: 'Bilge Meclisi Anayasası',
    desc: 'Araştırma +%15, mana üretimi +%12 hızlanır; vergi geliri %10 azalır.',
    synergyEthos: ['reason', 'oracle'],
    synergyName: 'Aydınlanma Çağı',
    synergyText: 'İki günde bir süren araştırmaya +12 emek katkısı ve +2 moral.',
  },
};

export const freshConstitution = () => ({
  charter: null,
  signedDay: -10,
  amendments: 0,
});

export const Constitution = {
  /** Aktif anayasa tüzüğü: null | 'guilds' | 'martial' | 'scholars'. */
  activeCharter() {
    return this.constitution?.charter ?? null;
  },

  /** Anayasa ile Ocak Tüzüğü arasında sinerji etkin mi? */
  charterSynergy() {
    const id = this.activeCharter();
    if (!id) return false;
    return CHARTERS[id].synergyEthos.some((e) => this.hasEthos?.(e));
  },

  canAdoptCharter(id) {
    if (this.over) return no('Oyun bitti');
    if (!CHARTERS[id]) return no('Geçersiz anayasa');
    if (this.day < CONSTITUTION.fromDay && !this.civic) return no(`Anayasa ${CONSTITUTION.fromDay}. günden sonra veya Belediye ile açılır`);
    const c = this.constitution ?? freshConstitution();
    if (c.charter === id) return no('Bu anayasa zaten yürürlükte');
    if (c.charter) {
      const left = c.signedDay + CONSTITUTION.amendCooldown - this.day;
      if (left > 0) return no(`Anayasa değişikliği için ${left} gün beklenmeli`);
      if ((this.res.gold ?? 0) < CONSTITUTION.amendGold) return no(`Değişiklik için ${CONSTITUTION.amendGold} altın gerekli`);
    }
    return { ok: true, amend: !!c.charter };
  },

  adoptCharter(id) {
    const r = this.canAdoptCharter(id);
    if (!r.ok) return r;
    const c = (this.constitution ??= freshConstitution());
    if (r.amend) {
      this.res.gold -= CONSTITUTION.amendGold;
      c.amendments = (c.amendments ?? 0) + 1;
    }
    c.charter = id;
    c.signedDay = this.day;
    const cfg = CHARTERS[id];
    this.mood(r.amend ? 2 : 5);
    this.emit({ type: 'age', x: this.center.x + 1.5, y: this.center.y + 1.5 });
    this.chronicle(`${cfg.name} Meclisçe onaylandı.`, 'mood');
    this.say(`${cfg.name} yürürlüğe girdi! ${cfg.desc}`, 'good', ...this.placeOf('townhall'));
    return { ok: true, charter: id, synergy: this.charterSynergy() };
  },

  charterTaxFx() {
    const id = this.activeCharter();
    if (id === 'guilds') return 1.15;
    if (id === 'scholars') return 0.9;
    return 1;
  },

  charterWorkFx(kind, b) {
    if (this.activeCharter() !== 'guilds') return 1;
    if (kind === 'build' || (b && ['smithy', 'sawmill', 'weaver', 'kiln', 'glassworks', 'clockmaker', 'workshop', 'factory'].includes(b.type))) return 1.1;
    return 1;
  },

  charterGuardFx() {
    return this.activeCharter() === 'martial' ? 1.15 : 1;
  },

  charterWallFx(b) {
    return b && this.isBarrier?.(b.type) && this.activeCharter() === 'martial' && this.charterSynergy() ? 0.92 : 1;
  },

  charterLoreFx() {
    return this.activeCharter() === 'scholars' ? 1.15 : 1;
  },

  charterManaFx() {
    return this.activeCharter() === 'scholars' ? 1.12 : 1;
  },

  charterLawDiscount() {
    return this.activeCharter() === 'martial' ? 0.8 : 1;
  },

  charterExtraLawSlot() {
    return this.activeCharter() === 'guilds' ? 1 : 0;
  },

  /** Şafakta anayasal sinerjiler ve gerilimler işler. */
  constitutionDawn() {
    const id = this.activeCharter();
    if (!id) return;
    const syn = this.charterSynergy();
    if (id === 'guilds') {
      if (syn) {
        this.gain('gold', 3);
        if (this.day % 3 === 0) for (const a of this.allies ?? []) a.bond = Math.min(100, (a.bond ?? 0) + 2);
      }
      if ((this.tax ?? 1) >= 3) this.mood(-2);
    } else if (id === 'martial') {
      if (syn) {
        for (const v of this.villagers) if (v.guard) v.hp = Math.min(this.maxHp(v), v.hp + this.maxHp(v) * 0.25);
      }
      if (!this.has('tavern') && !this.has('bath')) this.mood(-1);
    } else if (id === 'scholars') {
      if (syn && this.day % 2 === 0) {
        if (this.tech?.active) this.tech.progress = (this.tech.progress ?? 0) + 12;
        this.mood(2);
      }
    }
  },
};
