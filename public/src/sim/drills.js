// Askerî Doktrinler ve Kışla Talimi: Kışlalar 4 taktik düzenden birini seçer (Dengeli, Kalkan Duvarı, Hücum Kolu, Avcı Devriyesi) ve gündüzleri Savaş Talimi ile bekçilere anında deneyim ve gece hazırlığı kazandırır. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const GUARD_STANCES = {
  balanced: {
    name: 'Dengeli Nöbet',
    desc: 'Standart savunma düzeni: dengeli hasar, zırh ve takip menzili.',
    dps: 1,
    armor: 1,
    pace: 1,
    leash: 0,
  },
  shield: {
    name: 'Kalkan Duvarı',
    desc: 'Bekçiler %25 az hasar alır, -%10 yavaş yürür ve -1 kare dar hat tutar. Kapı ve sur arkası için ideal.',
    dps: 0.95,
    armor: 0.75,
    pace: 0.9,
    leash: -1,
  },
  charge: {
    name: 'Hücum Kolu',
    desc: 'Bekçiler +%22 sert vurur ve kalkanlı düşmanların zırhını kırar; ancak +%15 fazla hasar alır.',
    dps: 1.22,
    armor: 1.15,
    pace: 1.05,
    leash: 0.5,
  },
  hunter: {
    name: 'Avcı Devriyesi',
    desc: 'Bekçiler +%22 hızlı koşar ve +2,5 kare geniş menzilde tükürenleri ve lağımcıları kovalar.',
    dps: 1.05,
    armor: 1.05,
    pace: 1.22,
    leash: 2.5,
  },
};

export const DRILLS = {
  foodCost: 8,
  xpGain: 18,
  readyDps: 1.1,
  moodGain: 2,
};

export const freshDrills = () => ({
  lastDrillDay: -1,
  readyDay: -1,
  totalDrills: 0,
});

export const Drills = {
  /** Kışlanın aktif taktik düzeni. */
  guardStanceOf(b) {
    const s = b?.stance;
    return GUARD_STANCES[s] ? s : 'balanced';
  },

  /** Bir bekçinin bağlı olduğu kışlanın düzen verisi. */
  stanceDataOf(v) {
    if (!v?.guard) return GUARD_STANCES.balanced;
    const b = this.byId.get(v.guard);
    return GUARD_STANCES[this.guardStanceOf(b)];
  },

  setGuardStance(b, stance) {
    if (!b?.built || b.type !== 'barracks') return no('Kışla hazır değil');
    if (!GUARD_STANCES[stance]) return no('Geçersiz askerî düzen');
    b.stance = stance;
    this.say(`Kışla düzeni değişti: ${GUARD_STANCES[stance].name}.`, 'good', b.x + 1, b.y + 1);
    return { ok: true, stance };
  },

  setAllGuardStance(stance) {
    if (!GUARD_STANCES[stance]) return no('Geçersiz askerî düzen');
    let n = 0;
    for (const b of this.buildings) if (b.built && b.type === 'barracks') { b.stance = stance; n++; }
    if (!n) return no('Kurulu kışla yok');
    this.say(`${n} kışla ${GUARD_STANCES[stance].name} düzenine geçti.`, 'good', ...this.placeOf('barracks'));
    return { ok: true, count: n };
  },

  stanceDpsFx(v) {
    const base = this.stanceDataOf(v).dps;
    const ready = v?.guard && this.drills?.readyDay === this.day ? DRILLS.readyDps : 1;
    return base * ready;
  },

  stanceArmorFx(v) {
    return this.stanceDataOf(v).armor;
  },

  stancePaceFx(v) {
    return v?.guard && this.onDuty?.(v) ? this.stanceDataOf(v).pace : 1;
  },

  stanceLeashBonus(v) {
    return this.stanceDataOf(v).leash;
  },

  stanceBreaksShield(v) {
    return v?.guard && this.guardStanceOf(this.byId.get(v.guard)) === 'charge';
  },

  /** Gündüz Savaş Talimi yapılabilir mi? */
  canDrillGuards(b) {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Talim yalnızca gündüz yapılır');
    const bar = b?.type === 'barracks' ? b : this.buildings.find((q) => q.type === 'barracks' && q.built);
    if (!bar?.built) return no('Kışla gerekli');
    const guards = this.villagers.filter((v) => v.guard && !v.away);
    if (!guards.length) return no('Talime katılacak bekçi yok');
    const d = this.drills ?? freshDrills();
    if (d.lastDrillDay === this.day) return no('Bugün zaten savaş talimi yapıldı');
    const stock = ['bread', 'stew', 'food', 'veg', 'meat', 'fish', 'dried', 'smoked'].reduce((s, k) => s + Math.floor(this.res[k] ?? 0), 0);
    if (stock < DRILLS.foodCost) return no(`Talim için ${DRILLS.foodCost} yiyecek gerekli`);
    return { ok: true, count: guards.length };
  },

  drillGuards(b) {
    const c = this.canDrillGuards(b);
    if (!c.ok) return c;
    // Depodaki yiyeceklerden 8 birim düş
    let need = DRILLS.foodCost;
    for (const k of ['bread', 'stew', 'food', 'veg', 'meat', 'fish', 'dried', 'smoked']) {
      if (need <= 0) break;
      const have = Math.floor(this.res[k] ?? 0);
      if (have <= 0) continue;
      const take = Math.min(have, need);
      this.res[k] -= take;
      need -= take;
    }
    const d = (this.drills ??= freshDrills());
    d.lastDrillDay = this.day;
    d.readyDay = this.day;
    d.totalDrills = (d.totalDrills ?? 0) + 1;
    const guards = this.villagers.filter((v) => v.guard && !v.away);
    for (const v of guards) this.train(v, 'guard', DRILLS.xpGain);
    this.mood(DRILLS.moodGain);
    const loc = b ? [b.x + 1, b.y + 1] : this.placeOf('barracks');
    this.emit({ type: 'clash', x: loc[0], y: loc[1] });
    this.say(`Savaş talimi tamamlandı! ${guards.length} bekçi ustalık kazandı ve bu gece +%10 sert vuracak (+${DRILLS.moodGain} moral).`, 'good', ...loc);
    return { ok: true, count: guards.length };
  },

  drillLines(b) {
    if (!b?.built || b.type !== 'barracks') return [];
    const st = this.guardStanceOf(b);
    const out = [`Askerî düzen: ${GUARD_STANCES[st].name} — ${GUARD_STANCES[st].desc}`];
    if (this.drills?.readyDay === this.day) out.push('Bugünün Savaş Talimi yapıldı: bekçiler bu gece +%10 sert vurur.');
    return out;
  },
};
