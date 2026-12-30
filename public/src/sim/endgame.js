// Savaş İstatistikleri, Gece Savunma Derecesi ve Karanlık Mühürler (risk-ödül meydan okumaları). Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const SEALS = {
  bloodmoon: {
    name: 'Kızıl Dolunay Mührü',
    risk: 'Gece düşmanlarının canı +%25 artar.',
    reward: 'Öldürülen her gece düşmanı +1 altın ve +0,5 ek mana bırakır.',
  },
  swiftdark: {
    name: 'Hızlı Gölge Mührü',
    risk: 'Karanlık toprak %30 daha hızlı yayılır.',
    reward: 'Çekirdek yakma +%25 hızlanır ve her sabah +15 altın gelir.',
  },
  ironfamine: {
    name: 'Çetin Akın Mührü',
    risk: 'Gece saldırı bütçesi %20 büyür.',
    reward: 'Kayıpsız atlatılan her gecede +30 altın, +15 mana ve +4 moral ödülü.',
  },
};

export const freshEndgame = () => ({
  seals: [],
  totalKills: 0,
  perfectNights: 0,
  bestNightKills: 0,
  lastGrade: null,
  killsByTower: {},
});

export const Endgame = {
  hasSeal(id) {
    return (this.endgame?.seals ?? []).includes(id);
  },

  toggleSeal(id) {
    if (this.over) return no('Oyun bitti');
    const s = SEALS[id];
    if (!s) return no('Geçersiz meydan okuma mührü');
    const eg = (this.endgame ??= freshEndgame());
    eg.seals ??= [];
    const idx = eg.seals.indexOf(id);
    if (idx >= 0) {
      eg.seals.splice(idx, 1);
      this.say(`${s.name} kaldırıldı.`, 'info', ...this.placeOf());
      return { ok: true, on: false };
    }
    eg.seals.push(id);
    this.say(`${s.name} etkin! ${s.risk} ${s.reward}`, 'warning', ...this.placeOf());
    return { ok: true, on: true };
  },

  sealEnemyHpFx() {
    return this.hasSeal('bloodmoon') ? 1.25 : 1;
  },

  sealBudgetFx() {
    return this.hasSeal('ironfamine') ? 1.2 : 1;
  },

  sealSpreadFx() {
    return this.hasSeal('swiftdark') ? 1.3 : 1;
  },

  sealCoreBurnFx() {
    return this.hasSeal('swiftdark') ? 1.25 : 1;
  },

  endgameOnTowerKill(b) {
    if (!b) return;
    const eg = (this.endgame ??= freshEndgame());
    eg.killsByTower ??= {};
    eg.killsByTower[b.type] = (eg.killsByTower[b.type] ?? 0) + 1;
  },

  endgameOnKill(e) {
    if (!e || this.phase === 'day') return;
    const eg = (this.endgame ??= freshEndgame());
    eg.totalKills = (eg.totalKills ?? 0) + 1;
    if (this.hasSeal('bloodmoon')) {
      this.res.gold = (this.res.gold ?? 0) + 1;
      this.gain('mana', 0.5);
    }
  },

  endgameDawn() {
    const eg = (this.endgame ??= freshEndgame());
    const r = this.report;
    if (r) {
      const k = r.killed ?? 0, lost = r.lost?.length ?? 0, dest = r.destroyed?.length ?? 0;
      if (k > (eg.bestNightKills ?? 0)) eg.bestNightKills = k;
      if (k > 0 || lost > 0 || dest > 0) {
        if (k >= 6 && lost === 0 && dest === 0) {
          eg.lastGrade = 'S';
          eg.perfectNights = (eg.perfectNights ?? 0) + 1;
          if (this.hasSeal('ironfamine')) {
            this.res.gold = (this.res.gold ?? 0) + 30;
            this.gain('mana', 15);
            this.mood(4);
            this.say('Çetin Akın Mührü — Kusursuz Savunma! (+30 altın, +15 mana, +4 moral)', 'good', ...this.placeOf());
          }
        } else if (lost === 0 && dest <= 1) {
          eg.lastGrade = 'A';
        } else if (lost <= 1) {
          eg.lastGrade = 'B';
        } else {
          eg.lastGrade = 'C';
        }
      }
    }
    if (this.hasSeal('swiftdark')) {
      this.res.gold = (this.res.gold ?? 0) + 15;
    }
  },

  topTowerKill() {
    const map = this.endgame?.killsByTower ?? {};
    let best = null, max = 0;
    for (const [k, n] of Object.entries(map)) if (n > max) { max = n; best = k; }
    return best ? { type: best, count: max } : null;
  },
};
