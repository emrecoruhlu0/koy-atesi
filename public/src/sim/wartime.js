// Topyekûn Seferberlik ve Gece Tehdit Ölçeri: dalga bütçesi / köy savunması oranı ve kriz gecesi seferberliği. Yöntemler World sınıfına eklenir (world.js sonu).
import { BUILDINGS, ENEMIES } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const WARTIME = {
  cost: { food: 15, mana: 15 },
  minList: 10,
  cd: 4,
  healShare: 0.35,
  wallPatch: 50,
  towerRateFx: 1.15,
  guardDmgFx: 1.12,
};

export const freshWartime = () => ({ lastDay: -9, activeDay: 0, count: 0 });

export const Wartime = {
  /** Bugün topyekûn seferberlik yürürlükte mi? */
  wartimeActive() {
    return (this.wartime?.activeDay ?? 0) === this.day;
  },

  wartimeRateFx() {
    return this.wartimeActive() ? WARTIME.towerRateFx : 1;
  },

  wartimeGuardFx() {
    return this.wartimeActive() ? WARTIME.guardDmgFx : 1;
  },

  /** Yaklaşan gece dalgasını köyün mevcut kule ve bekçi savunmasıyla karşılaştırır. */
  nightThreatIndex() {
    const list = this.forecast?.list ?? [];
    const budget = list.reduce((s, t) => s + (ENEMIES[t]?.budget ?? 1), 0);
    let towerPower = 0;
    for (const b of this.buildings) {
      if (!b.built || !this.isTower(b.type) || b.off) continue;
      const d = BUILDINGS[b.type];
      const dps = this.damageOf(b.type, b.lv) / Math.max(0.25, d.cooldown ?? 1);
      towerPower += dps * 0.45;
    }
    const guards = this.villagers.filter((v) => v.guard && !v.away).length;
    const guardPower = guards * (this.guardDps * 0.35);
    const defense = Math.max(1, Math.round(towerPower + guardPower + 3));
    const ratio = Math.round((budget / defense) * 100) / 100;
    const label = ratio < 0.7 ? 'Güvenli' : ratio < 1.2 ? 'Dengeli' : ratio < 1.8 ? 'Tehlikeli' : 'Kritik';
    return { ratio, label, budget: Math.round(budget), defense };
  },

  /** Topyekûn seferberlik ilan edilebilir mi? */
  canDeclareMobilization() {
    this.wartime ??= freshWartime();
    if (this.day - (this.wartime.lastDay ?? -9) < WARTIME.cd) return no('Seferberlik borusu yakın zamanda çalındı');
    const coming = this.forecast?.list?.length ?? 0;
    if (!this.isGreat() && coming < WARTIME.minList) return no('Yalnız Büyük Gecede ya da 10+ düşman yaklaşırken ilan edilir');
    if ((this.res.food ?? 0) < WARTIME.cost.food || (this.res.mana ?? 0) < WARTIME.cost.mana) return no('Tahıl veya mana yetersiz');
    return { ok: true };
  },

  /** Büyük gece veya kalabalık akında tüm bekçileri iyileştirir, surları yamar, gece boyu kule/bekçi gücü verir. */
  declareMobilization() {
    const c = this.canDeclareMobilization();
    if (!c.ok) return c;
    this.res.food -= WARTIME.cost.food;
    this.res.mana -= WARTIME.cost.mana;
    this.wartime.lastDay = this.day;
    this.wartime.activeDay = this.day;
    this.wartime.count = (this.wartime.count ?? 0) + 1;
    let healed = 0, patched = 0;
    for (const v of this.villagers) {
      if (!v.guard || v.away) continue;
      const cap = this.maxHp(v);
      if (v.hp < cap) { v.hp = Math.min(cap, v.hp + cap * WARTIME.healShare); healed++; }
    }
    for (const b of this.buildings) {
      if (!b.built || !this.isBarrier(b.type) || b.hp >= b.maxHp) continue;
      b.hp = Math.min(b.maxHp, b.hp + WARTIME.wallPatch);
      patched++;
    }
    const [x, y] = this.placeOf('barracks', 'center');
    this.emit({ type: 'spark', x, y });
    this.say('Topyekûn seferberlik ilan edildi! Bekçiler dinçleşti, surlar yamandı; bu gece kuleler +%15 hızlı, bekçiler +%12 sert!', 'good', x, y);
    return { ok: true, healed, patched };
  },

  wartimeLines(b) {
    if (!b?.built || (b.type !== 'lookout' && b.type !== 'barracks' && b.type !== 'center')) return [];
    const t = this.nightThreatIndex();
    const out = [`Gece tehdit ölçeri: ${t.label} (tehdit ${t.budget} / savunma ${t.defense}).`];
    if (this.wartimeActive()) out.push('Topyekûn seferberlik aktif: kule hızı +%15, bekçi hasarı +%12.');
    return out;
  },
};
