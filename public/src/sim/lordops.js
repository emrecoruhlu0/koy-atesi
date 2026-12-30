// Karanlığın Efendisi Karşı-İstihbaratı ve Meydan Okuma: Gözlemevi, Gözcü veya Arşiv üzerinden Efendi planını deşifre edip kulelere +%15 isabet kazandırır; cesur köyler gece akınına Meydan Okuyarak sıfır bina kaybıyla dev ödül toplar. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const LORD_OPS = {
  intelCooldown: 4,
  intelCost: { gold: 25, mana: 10 },
  intelTowerFx: 1.15,
  defyFromDay: 6,
  defyExtraRatio: 0.25,
  defyGold: 45,
  defyMana: 25,
  defyGems: 2,
  defyMood: 8,
};

export const freshLordOps = () => ({
  lastIntelDay: -10,
  counterDay: -1,
  defyDay: -1,
  defiesWon: 0,
  intelsRun: 0,
});

export const LordOps = {
  canCounterLordIntel() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('İstihbarat yalnızca gündüz yürütülür');
    if (!this.has('observatory') && !this.has('lookout') && !this.has('archive')) {
      return no('Gözlemevi, Gözcü Kulesi ya da Arşiv Kulesi gerekli');
    }
    const lo = this.lordOps ?? freshLordOps();
    const wait = lo.lastIntelDay + LORD_OPS.intelCooldown - this.day;
    if (wait > 0) return no(`Sonraki istihbarat için ${wait} gün beklenmeli`);
    for (const [k, n] of Object.entries(LORD_OPS.intelCost)) if ((this.res[k] ?? 0) < n) return no('Altın ya da mana yetersiz');
    return { ok: true, cost: LORD_OPS.intelCost };
  },

  counterLordIntel() {
    const c = this.canCounterLordIntel();
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(LORD_OPS.intelCost)) this.res[k] -= n;
    const lo = (this.lordOps ??= freshLordOps());
    lo.lastIntelDay = this.day;
    lo.counterDay = this.day;
    lo.intelsRun = (lo.intelsRun ?? 0) + 1;
    let revealed = false;
    if (this.lord?.plan && !this.lord.plan.known) {
      this.knowPlan();
      revealed = true;
    }
    if (this.lord) this.lord.anger = Math.max(0, (this.lord.anger ?? 0) - 2);
    const loc = this.placeOf('observatory', 'archive', 'lookout');
    this.emit({ type: 'idea', x: loc[0], y: loc[1] });
    this.say(revealed
      ? `Karşı istihbarat ${this.lord.name}'in gece planını ortaya çıkardı! Öfkesi düştü ve bu gece kuleler +%15 sert vuracak.`
      : `Karşı istihbarat tamamlandı: ${this.lord.name}'in öfkesi düştü ve bu gece kuleler +%15 sert vuracak!`, 'good', ...loc);
    return { ok: true, revealed };
  },

  lordOpsTowerFx() {
    return this.lordOps?.counterDay === this.day ? LORD_OPS.intelTowerFx : 1;
  },

  canDefyLord() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Meydan okuma gündüz ilan edilir');
    if (this.day < LORD_OPS.defyFromDay) return no(`${LORD_OPS.defyFromDay}. günden sonra açılır`);
    if (this.lord?.pact) return no('Efendiyle barış sözü varken meydan okunmaz');
    if (!(this.forecast?.list?.length > 0)) return no('Bu gece için beklenen saldırı yok');
    const lo = this.lordOps ?? freshLordOps();
    if (lo.defyDay === this.day) return no('Bu gece için zaten meydan okundu');
    return { ok: true };
  },

  defyLord() {
    const c = this.canDefyLord();
    if (!c.ok) return c;
    const lo = (this.lordOps ??= freshLordOps());
    lo.defyDay = this.day;
    const list = this.forecast.list;
    const extra = Math.max(2, Math.round(list.length * LORD_OPS.defyExtraRatio));
    for (let k = 0; k < extra; k++) list.push(list[k % list.length]);
    this.mood(3);
    this.emit({ type: 'horn2', x: this.center.x + 1.5, y: this.center.y + 1.5 });
    this.say(`${this.lord.name}'e meydan okundu! Bu gece akın +%25 büyüdü (+${extra} düşman); bina kaybetmezsen şafakta büyük ganimet kazanırsın!`, 'warning', ...this.placeOf());
    return { ok: true, extra };
  },

  lordOpsDawn() {
    const lo = this.lordOps;
    if (!lo || lo.defyDay !== this.day - 1) return;
    const destroyed = this.report?.destroyed?.length ?? 0;
    if (destroyed === 0) {
      lo.defiesWon = (lo.defiesWon ?? 0) + 1;
      this.gain('gold', LORD_OPS.defyGold);
      this.gain('mana', LORD_OPS.defyMana);
      this.gain('gem', LORD_OPS.defyGems);
      this.mood(LORD_OPS.defyMood);
      this.chronicle(`${this.lord.name}'e meydan okuma sıfır bina kaybıyla kazanıldı!`, 'defence');
      this.say(`Meydan okuma kazanıldı! +${LORD_OPS.defyGold} altın, +${LORD_OPS.defyMana} mana, +${LORD_OPS.defyGems} mücevher ve +${LORD_OPS.defyMood} moral!`, 'good', ...this.placeOf());
    } else {
      this.say('Meydan okuma gecesinde bina yıkıldı; ganimet kaçtı.', 'info', ...this.placeOf());
    }
  },
};
