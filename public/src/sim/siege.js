// Dalga 23: İşaret Kulesi (beacon) ve Gece Hücum Borusu. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const SIEGE = {
  reach: 9,
  hornDur: 18,
  hornPerLv: 3,
  hornMax: 27,
  hornMana: 15,
  towerRate: 1.18,
  guardDmg: 1.18,
};

const liveBeacons = (w) => w.buildings.filter((b) => b.type === 'beacon' && b.built && !w.buildingCorrupted(b));

export const Siege = {
  beaconNight() {
    const list = liveBeacons(this);
    if (!list.length || !(this.forecast?.list?.length > 0)) return false;
    const bonus = list.reduce((s, b) => s + ((b.lv ?? 1) - 1) * SIEGE.hornPerLv, 0);
    const dur = Math.min(SIEGE.hornMax, SIEGE.hornDur + bonus);
    this.hornUntil = this.now + dur;
    const lead = list[0];
    this.say(`İşaret Kulesi hücum borusunu çaldı! ${dur} sn boyunca tüm kuleler ve bekçiler güçlendi, gölgeler açığa çıktı.`, 'good', lead.x + 0.5, lead.y + 0.5);
    this.emit({ type: 'horn2', x: lead.x + 0.5, y: lead.y + 0.5 });
    return true;
  },
  canSoundHorn() {
    if (this.over || this.phase !== 'night') return no('Hücum borusu yalnız gece çalınır');
    if (!liveBeacons(this).length) return no('Aktif İşaret Kulesi yok');
    if ((this.hornUntil ?? 0) > this.now) return no('Hücum borusu zaten yankılanıyor');
    if (this.res.mana < SIEGE.hornMana) return no(`${SIEGE.hornMana} mana gerekli`);
    return { ok: true };
  },
  soundHorn() {
    const c = this.canSoundHorn();
    if (!c.ok) return c;
    this.res.mana -= SIEGE.hornMana;
    const lead = liveBeacons(this)[0];
    this.hornUntil = this.now + SIEGE.hornDur;
    this.say(`Hücum borusu yeniden yankılandı! (${SIEGE.hornDur} sn kule hızı, bekçi gücü ve gölge açılımı).`, 'good', lead.x + 0.5, lead.y + 0.5);
    this.emit({ type: 'horn2', x: lead.x + 0.5, y: lead.y + 0.5 });
    return { ok: true };
  },
  hornRateFx() { return (this.hornUntil ?? 0) > this.now ? SIEGE.towerRate : 1; },
  hornGuardFx() { return (this.hornUntil ?? 0) > this.now ? SIEGE.guardDmg : 1; },
  beaconReveals(e) {
    if ((this.hornUntil ?? 0) > this.now) return true;
    return liveBeacons(this).some((b) => Math.hypot(e.x - (b.x + 0.5), e.y - (b.y + 0.5)) <= SIEGE.reach + ((b.lv ?? 1) - 1));
  },
  siegeLines(b) {
    if (!b?.built || b.type !== 'beacon') return [];
    const reach = SIEGE.reach + ((b.lv ?? 1) - 1);
    const left = Math.max(0, Math.ceil((this.hornUntil ?? 0) - this.now));
    return [
      left > 0 ? `Hücum borusu yankılanıyor: ${left} sn kaldı (+%18 kule hızı, +%18 bekçi gücü).` : `Gece saldırısında otomatik Hücum Borusu çalar ve ${reach} kare içindeki gölgeleri açar.`,
    ];
  },
};
