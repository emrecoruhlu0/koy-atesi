// 4 Eksenli Ocak Tüzüğü ve Medeniyet Kimliği: köyün oynanış biçimi ve Meclis Yeminleriyle 4 eksende benzersiz bir medeniyet doktrini ve ünvanı doğar. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });
const clamp = (n) => Math.max(-100, Math.min(100, Math.round(n)));

export const ETHOS = {
  threshold: 35,     // derin doktrinin açıldığı eksen eşiği
  oathShift: 42,     // yemin edildiğinde eksene anında verilen ağırlık
  oathFrom: 3,       // yemin en erken 3. günde açılır
  shockDays: 3,      // karşı kutba dönünce Kültür Sarsıntısı süresi
  shockMood: -8,     // sarsıntı moral bedeli
  shockPace: 0.9,    // sarsıntıda geçici iş hızı
};

export const ETHOS_AXES = {
  nature: {
    name: 'Toprak ve Çark',
    left: { id: 'green', name: 'Yeşil Ocak', title: 'Yeşil', text: 'Tarla, bahçe ve fidanlık +%15 hızlanır, her sabah +2 moral; ağır sanayi -%10 yavaşlar.' },
    right: { id: 'iron', name: 'Dumanlı Demir', title: 'Demir', text: 'Dökümhane, çelik ve fabrikalar +%18 hızlanır, ağır toplar +%12 vurur; orman komşuları soğur.' },
  },
  arcane: {
    name: 'Gönül ve Hendese',
    left: { id: 'oracle', name: 'Kâhin Yurdu', title: 'Kâhin', text: 'Mana üretimi +%20, büyü gücü +%15 artar; klasik araştırma -%8 yavaşlar.' },
    right: { id: 'reason', name: 'Hendese Şehri', title: 'Hendese', text: 'Buluş araştırması +%18 hızlanır; büyülerin mana bedeli +%15 artar.' },
  },
  order: {
    name: 'Kiler ve Çarşı',
    left: { id: 'commune', name: 'İmece Kileri', title: 'İmece', text: 'İnşaat ve ortak emek +%12 hızlanır, her sabah +2 moral; vergi geliri -%15 düşer.' },
    right: { id: 'guild', name: 'Lonca Çarşısı', title: 'Lonca', text: 'Vergi ve ticaret getirisi +%22 artar; zor günlerde moral biraz daha kırılgan olur.' },
  },
  stance: {
    name: 'Sur ve Ufuk',
    left: { id: 'fortress', name: 'Kapalı Kale', title: 'Hisar', text: 'Duvar ve surlar %15 az hasar alır, bekçiler +%12 sert vurur.' },
    right: { id: 'open', name: 'Açık Kapı', title: 'Ufuk', text: 'Komşu dostluğu iki günde bir kendiliğinden artar, ticaret ve göç canlanır.' },
  },
};

export const freshEthos = () => ({
  vals: { nature: 0, arcane: 0, order: 0, stance: 0 },
  oaths: {},
  shockUntil: 0,
});

export const Ethos = {
  /** Eksendeki aktif kutup: 'left' | 'right' | null. */
  ethosPole(axis) {
    const v = this.ethos?.vals?.[axis] ?? 0;
    if (v <= -ETHOS.threshold) return 'left';
    if (v >= ETHOS.threshold) return 'right';
    return null;
  },

  /** Belirli bir doktrin etkin mi? ('green', 'iron', 'oracle', 'reason', 'commune', 'guild', 'fortress', 'open'). */
  hasEthos(doctrineId) {
    for (const [axis, cfg] of Object.entries(ETHOS_AXES)) {
      const p = this.ethosPole(axis);
      if (p && cfg[p].id === doctrineId) return true;
    }
    return false;
  },

  /** Kültür Sarsıntısı sürüyor mu? */
  inCultureShock() {
    return (this.ethos?.shockUntil ?? 0) >= this.day;
  },

  /** Köyün baskın eksenlerinden doğan yaşayan Medeniyet Ünvanı. */
  ethosTitle() {
    const picks = Object.entries(ETHOS_AXES)
      .map(([axis, cfg]) => {
        const v = this.ethos?.vals?.[axis] ?? 0;
        const p = this.ethosPole(axis);
        return p ? { abs: Math.abs(v), word: cfg[p].title } : null;
      })
      .filter(Boolean)
      .sort((a, b) => b.abs - a.abs);
    if (!picks.length) return 'Dengeli Ocak';
    if (picks.length === 1) return `${picks[0].word} Yurdu`;
    return `${picks[0].word} ${picks[1].word} Birliği`;
  },

  /** Eksenlere göre mekanik çarpanlar. */
  ethosWorkFx(kind, b) {
    let k = this.inCultureShock() ? ETHOS.shockPace : 1;
    if (this.hasEthos('green')) {
      if (b && ['farm', 'garden', 'greenhouse', 'nursery'].includes(b.type)) k *= 1.15;
      if (b && ['factory', 'steelworks', 'smelter'].includes(b.type)) k *= 0.9;
    } else if (this.hasEthos('iron')) {
      if (b && ['factory', 'steelworks', 'smelter', 'smithy'].includes(b.type)) k *= 1.18;
    }
    if (this.hasEthos('commune') && (kind === 'build' || kind === 'wood' || kind === 'stone')) k *= 1.12;
    return k;
  },

  ethosLoreFx() {
    if (this.hasEthos('reason')) return 1.18;
    if (this.hasEthos('oracle')) return 0.92;
    return 1;
  },

  ethosManaFx() {
    return this.hasEthos('oracle') ? 1.2 : 1;
  },

  ethosSpellCostFx() {
    return this.hasEthos('reason') ? 1.15 : 1;
  },

  ethosTaxFx() {
    if (this.hasEthos('guild')) return 1.22;
    if (this.hasEthos('commune')) return 0.85;
    return 1;
  },

  ethosWallArmorFx(b) {
    return b && this.isBarrier?.(b.type) && this.hasEthos('fortress') ? 0.85 : 1;
  },

  ethosGuardFx() {
    return this.hasEthos('fortress') ? 1.12 : 1;
  },

  /** Mecliste bir eksen için bağlayıcı Ocak Yemini et (karşı kutba dönmek Kültür Sarsıntısı yaratır). */
  canTakeOath(axis, side) {
    if (this.over) return no('Oyun bitti');
    if (!ETHOS_AXES[axis] || (side !== -1 && side !== 1)) return no('Geçersiz yemin');
    if (this.day < ETHOS.oathFrom) return no(`Ocak Yemini ${ETHOS.oathFrom}. günden sonra açılır`);
    const cur = this.ethos?.oaths?.[axis] ?? 0;
    if (cur === side) return no('Bu yemin zaten yürürlükte');
    return { ok: true, flip: cur !== 0 && cur !== side };
  },

  takeOath(axis, side) {
    const c = this.canTakeOath(axis, side);
    if (!c.ok) return c;
    const e = (this.ethos ??= freshEthos());
    const cfg = ETHOS_AXES[axis], pole = side < 0 ? cfg.left : cfg.right;
    e.oaths[axis] = side;
    e.vals[axis] = clamp(side * Math.max(ETHOS.oathShift, Math.abs(e.vals[axis] ?? 0)));
    if (c.flip) {
      e.shockUntil = this.day + ETHOS.shockDays;
      this.mood(ETHOS.shockMood);
      this.say(`Kültür Sarsıntısı! Köy ${pole.name} yeminine döndü (${ETHOS.shockDays} gün huzursuzluk ve -%10 iş hızı).`, 'warning', ...this.placeOf());
      this.chronicle(`Meclis yön değiştirdi: ${pole.name} yemini edildi.`, 'mood');
    } else {
      this.mood(3);
      this.say(`Ocak Yemini edildi: ${pole.name}! ${pole.text}`, 'good', ...this.placeOf());
      this.chronicle(`Ocak Yemini: ${pole.name} benimsendi.`, 'mood');
    }
    return { ok: true, title: this.ethosTitle(), flip: c.flip };
  },

  /** Sabah: köydeki yapılar, vergi ve diplomasiye göre 4 eksen organik olarak kayar ve doktrin getirisi işler. */
  ethosDawn() {
    const e = (this.ethos ??= freshEthos());
    const count = (types) => this.buildings.filter((b) => b.built && types.includes(b.type)).length;
    const drift = (axis, delta) => {
      const oath = e.oaths?.[axis] ?? 0;
      let next = clamp((e.vals[axis] ?? 0) + delta);
      if (oath < 0) next = Math.min(-ETHOS.threshold, next);
      if (oath > 0) next = Math.max(ETHOS.threshold, next);
      e.vals[axis] = next;
    };
    const greenN = count(['nursery', 'apiary', 'park', 'lifetree', 'runestone']);
    const ironN = count(['smelter', 'steelworks', 'factory', 'boiler', 'powerplant', 'derrick', 'siphon']);
    drift('nature', Math.max(-4, Math.min(4, ironN - greenN)));

    const arcN = count(['shrine', 'magetower', 'runestone', 'sunmirror', 'observatory']);
    const sciN = count(['library', 'workshop', 'university', 'school', 'automat']);
    drift('arcane', Math.max(-4, Math.min(4, sciN - arcN)));

    const comN = (this.tax <= 0 ? 2 : 0) + (this.ration >= 2 ? 2 : 0) + count(['tavern']);
    const gldN = (this.tax >= 2 ? 2 : 0) + count(['market', 'bank', 'hotel']) + (this.masterworks?.length ?? 0);
    drift('order', Math.max(-4, Math.min(4, gldN - comN)));

    const fortN = Math.floor(count(['wall', 'rampart']) / 6) + count(['barracks', 'beacon', 'outpost']);
    const openN = count(['tavern', 'post', 'hotel', 'harbor', 'airport']);
    drift('stance', Math.max(-4, Math.min(4, openN - fortN)));

    // Günlük pasif doktrin etkileri
    if (this.hasEthos('green')) this.mood(2);
    if (this.hasEthos('commune')) this.mood(2);
    if (this.hasEthos('open') && this.day % 2 === 0) {
      for (const a of this.allies ?? []) a.bond = Math.min(100, (a.bond ?? 0) + 1);
    }
  },
};
