// Bölge Diplomatik Kongresi ve Ortak Ticaret Paktı: Belediye veya Postaneden komşu zirvesi. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const CONGRESS = {
  cost: { gold: 50, food: 30 },
  minAllies: 2,
  minBond: 40,
  calmBond: 50,
  cd: 6,
  pactDays: 4,
  dailyGold: 18,
  dailyBond: 2,
  sellBonus: 1.1,
};

export const freshCongress = () => ({ lastDay: -9, pactUntil: 0, hosted: 0, calmed: false });

export const Congress = {
  /** Ortak Ticaret Paktı bugün yürürlükte mi? */
  congressPactActive() {
    return (this.congress?.pactUntil ?? 0) >= this.day;
  },

  /** Gemi olmayan normal pazar günlerinde pakt satış çarpanı. */
  congressSellFx() {
    return !this.ship && this.congressPactActive() ? CONGRESS.sellBonus : 1;
  },

  /** Bölge Diplomatik Kongresi toplanabilir mi? */
  canHostCongress() {
    if (!this.has('townhall') && !this.has('post')) return no('Belediye veya Postane gerekli');
    this.congress ??= freshCongress();
    if (this.day - (this.congress.lastDay ?? -9) < CONGRESS.cd) return no('Bölge kongresi henüz yeni toplandı');
    const friendly = this.allies.filter((a) => a.bond >= CONGRESS.minBond && !this.campOf?.(a.id)?.lost);
    if (friendly.length < CONGRESS.minAllies) return no('En az 2 komşu köyde 40+ dostluk gerekli');
    if ((this.res.gold ?? 0) < CONGRESS.cost.gold || (this.res.food ?? 0) < CONGRESS.cost.food) return no('Altın veya tahıl yetersiz');
    return { ok: true, friendly };
  },

  /** Komşu köyleri kongrede toplar: 4 günlük Ortak Ticaret Paktı kurar; tüm komşular 50+ dostsa rekabeti kalıcı dindirir. */
  hostCongress() {
    const c = this.canHostCongress();
    if (!c.ok) return c;
    this.res.gold -= CONGRESS.cost.gold;
    this.res.food -= CONGRESS.cost.food;
    this.congress.lastDay = this.day;
    this.congress.pactUntil = this.day + CONGRESS.pactDays - 1;
    this.congress.hosted = (this.congress.hosted ?? 0) + 1;
    for (const a of c.friendly) this.shiftBond(a, 3);
    this.mood(5);
    let calmedNow = false;
    const living = this.allies.filter((a) => !this.campOf?.(a.id)?.lost);
    if (living.length >= CONGRESS.minAllies && living.every((a) => a.bond >= CONGRESS.calmBond) && !this.pol?.calm) {
      this.pol.calm = true;
      this.congress.calmed = true;
      calmedNow = true;
      this.chronicle('Bölge Kongresi komşular arasındaki rekabeti kalıcı olarak sona erdirdi.', 'pop');
    }
    const [x, y] = this.placeOf('townhall', 'post');
    this.emit({ type: 'deal', x, y });
    this.say(
      calmedNow
        ? 'Bölge Kongresi toplandı: komşular arasındaki rekabet kalıcı dindi ve 4 günlük Ortak Ticaret Paktı kuruldu!'
        : 'Bölge Kongresi toplandı: 4 günlük Ortak Ticaret Paktı başladı (sabah +18 altın, +2 dostluk, +%10 satış).',
      'good',
      x,
      y,
    );
    return { ok: true, calmed: calmedNow };
  },

  /** Sabah: Ortak Ticaret Paktı aktifse temettü altını ve komşu dostluğu verir. */
  congressDawn() {
    if (!this.congressPactActive()) return;
    this.gain('gold', CONGRESS.dailyGold);
    for (const a of this.allies) {
      if (a.bond >= 0 && !this.campOf?.(a.id)?.lost) this.shiftBond(a, CONGRESS.dailyBond);
    }
  },

  congressLines(b) {
    if (!b?.built || (b.type !== 'townhall' && b.type !== 'post')) return [];
    const out = [];
    if (this.congressPactActive()) {
      out.push(`Ortak Ticaret Paktı aktif: sabah +${CONGRESS.dailyGold} altın, +${CONGRESS.dailyBond} dostluk ve +%10 satış (${this.congress.pactUntil - this.day + 1} gün).`);
    }
    if (this.pol?.calm) out.push('Komşu köyler arasındaki rekabet kalıcı olarak dindi.');
    return out;
  },
};
