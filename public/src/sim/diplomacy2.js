// Canlı Diplomasi II: Ortak Savaş Seferi, Sınır Panayırı (kalıcı kültür armağanı) ve Usta Çırak Takası. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, ALLIES, TRIBES, TRADES } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const DIPLO2 = {
  crusadeBond: 60,
  crusadeFood: 25,
  crusadeGold: 15,
  crusadeRest: 4,
  crusadeCount: 3,
  crusadeHp: 165,
  crusadeStrike: 130,
  fairBond: 35,
  fairFood: 30,
  fairWood: 15,
  fairRest: 5,
  fairGold: 28,
  fairMood: 6,
  cultureBonus: 0.08,   // açılan her kültür armağanı o mesleğe kalıcı +%8 hız
  apprenticeBond: 25,
  apprenticeGold: 15,
  apprenticeRest: 4,
  apprenticeXp: 55,
};

export const Diplomacy2 = {
  /** Komşunun kültür armağanının kalıcı meslek bonusu (vigor içine bağlanır). */
  cultureFx(kind) {
    if (!kind || !this.allies?.length) return 1;
    let bonus = 0;
    for (const a of this.allies) {
      if (a.culture && TRIBES[a.id]?.skill === kind) bonus += DIPLO2.cultureBonus;
    }
    return 1 + bonus;
  },

  canCallCrusade(a) {
    if (this.over) return no('Oyun bitti');
    if (!a || !ALLIES[a.id]) return no('Geçersiz komşu');
    if (this.campOf?.(a.id)?.lost) return no('Yurtları karanlığa düştü');
    if (!a.pact && a.bond < DIPLO2.crusadeBond) return no(`Dostluk ${DIPLO2.crusadeBond} ya da ittifak gerekli`);
    const left = DIPLO2.crusadeRest - (this.day - (a.crusadeDay ?? -99));
    if (left > 0) return no(`${left} gün sonra yeniden çağrılabilir`);
    if (this.res.food < DIPLO2.crusadeFood || this.res.gold < DIPLO2.crusadeGold) return no(`${DIPLO2.crusadeFood} tahıl ve ${DIPLO2.crusadeGold} altın gerekli`);
    return { ok: true };
  },

  callAlliedCrusade(a) {
    const c = this.canCallCrusade(a);
    if (!c.ok) return c;
    this.res.food -= DIPLO2.crusadeFood;
    this.res.gold -= DIPLO2.crusadeGold;
    a.crusadeDay = this.day;
    const h = this.roadHome(a.id), ang = Math.atan2(h.y - this.hy, h.x - this.hx);
    let spawned = 0;
    for (let k = 0; k < DIPLO2.crusadeCount; k++) {
      const i = this.nearestOpen(Math.round(this.hx + Math.cos(ang + (k - 1) * 0.35) * 6), Math.round(this.hy + Math.sin(ang + (k - 1) * 0.35) * 6));
      if (i >= 0) {
        this.golems.push({ id: this.nextId++, ally: a.id, x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5, hx: i % N, hy: (i / N) | 0, hp: DIPLO2.crusadeHp, maxHp: DIPLO2.crusadeHp, until: this.day + 2, face: 1 });
        spawned++;
      }
    }
    let struck = false;
    if (this.warcamp && this.warcamp.hp > 0) { this.hurtWarcamp?.(DIPLO2.crusadeStrike); struck = true; }
    else if (this.citadelBoss && this.citadelBoss.hp > 0) { this.hurtCitadel?.(DIPLO2.crusadeStrike); struck = true; }
    this.folkFeel?.(a.id, 10, 'omuz omuza sefere çıktık');
    this.chronicle(`${ALLIES[a.id].name} ile ortak savaş seferi açıldı.`, 'defence');
    this.say(
      struck
        ? `${ALLIES[a.id].name} destek birliği (${spawned} savaşçı) köye yetişti ve karanlık cepheyi dövdü!`
        : `${ALLIES[a.id].name} destek birliği (${spawned} savaşçı) 2 gün boyunca köyü savunacak!`,
      'good',
      ...this.placeOf(),
    );
    this.emit({ type: 'horn', x: this.placeOf()[0], y: this.placeOf()[1] });
    return { ok: true, spawned, struck };
  },

  canHostBorderFair(a) {
    if (this.over) return no('Oyun bitti');
    if (!a || !ALLIES[a.id]) return no('Geçersiz komşu');
    if (this.campOf?.(a.id)?.lost) return no('Yurtları karanlığa düştü');
    if (this.phase !== 'day') return no('Panayır yalnızca gündüz açılır');
    if (a.bond < DIPLO2.fairBond) return no(`Dostluk en az ${DIPLO2.fairBond} olmalı`);
    const left = DIPLO2.fairRest - (this.day - (a.fairDay ?? -99));
    if (left > 0) return no(`${left} gün sonra yeniden kurulabilir`);
    if (this.res.food < DIPLO2.fairFood || this.res.wood < DIPLO2.fairWood) return no(`${DIPLO2.fairFood} tahıl ve ${DIPLO2.fairWood} odun gerekli`);
    return { ok: true };
  },

  hostBorderFair(a) {
    const c = this.canHostBorderFair(a);
    if (!c.ok) return c;
    this.res.food -= DIPLO2.fairFood;
    this.res.wood -= DIPLO2.fairWood;
    a.fairDay = this.day;
    this.res.gold += DIPLO2.fairGold;
    this.mood(DIPLO2.fairMood);
    this.shiftBond(a, 8);
    this.folkFeel?.(a.id, 10, 'sınır panayırında kaynaştık');
    const firstCulture = !a.culture;
    a.culture = true;
    const skill = TRIBES[a.id]?.skill;
    const tradeName = TRADES[skill] ?? 'zanaat';
    if (firstCulture) {
      this.chronicle(`${ALLIES[a.id].name} ile Sınır Panayırı kuruldu; ${tradeName} geleneği öğrenildi.`, 'mood');
      this.say(`Sınır Panayırı açıldı! +${DIPLO2.fairGold} altın, +${DIPLO2.fairMood} moral ve kalıcı +%8 ${tradeName} ustalığı!`, 'good', ...this.placeOf('market'));
    } else {
      this.say(`${ALLIES[a.id].name} Sınır Panayırı şenlikli geçti: +${DIPLO2.fairGold} altın, +${DIPLO2.fairMood} moral!`, 'good', ...this.placeOf('market'));
    }
    this.emit({ type: 'fest', x: this.placeOf('market')[0], y: this.placeOf('market')[1] });
    return { ok: true, firstCulture };
  },

  canTradeApprentice(a) {
    if (this.over) return no('Oyun bitti');
    if (!a || !ALLIES[a.id]) return no('Geçersiz komşu');
    if (this.campOf?.(a.id)?.lost) return no('Yurtları karanlığa düştü');
    if (a.bond < DIPLO2.apprenticeBond) return no(`Dostluk en az ${DIPLO2.apprenticeBond} olmalı`);
    const left = DIPLO2.apprenticeRest - (this.day - (a.apprenticeDay ?? -99));
    if (left > 0) return no(`${left} gün sonra yeniden gönderilebilir`);
    if (this.res.gold < DIPLO2.apprenticeGold) return no(`${DIPLO2.apprenticeGold} altın gerekli`);
    if (!this.adults.length) return no('Eğitilecek yetişkin yok');
    return { ok: true };
  },

  tradeApprentice(a) {
    const c = this.canTradeApprentice(a);
    if (!c.ok) return c;
    this.res.gold -= DIPLO2.apprenticeGold;
    a.apprenticeDay = this.day;
    const skill = TRIBES[a.id]?.skill ?? 'craft';
    const pupil = [...this.adults].sort((p, q) => this.rank(p, skill) - this.rank(q, skill) || p.id - q.id)[0];
    this.train(pupil, skill, DIPLO2.apprenticeXp);
    this.feel?.(pupil, a.id, 20, 'ustalarından el aldı');
    this.shiftBond(a, 4);
    this.remember(pupil, `${ALLIES[a.id].name} ustalarından çıraklık gördü`);
    this.say(`${this.tag(pupil)}, ${ALLIES[a.id].name} ustalarından ${TRADES[skill] ?? skill} dersi aldı (+${DIPLO2.apprenticeXp} ustalık)!`, 'good', pupil.x, pupil.y);
    this.emit({ type: 'rank', x: pupil.x, y: pupil.y });
    return { ok: true, pupil };
  },
};
