// Botanik Bahçesi (botanical) ve Melez Ekin Programları: Ayaz Buğdayı, Altın Yonca ve Şifa Kökü. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const BOTANY = {
  frostBonus: 1.25,     // Kışın açık tarla/bahçelere +%25 hız
  cloverFert: 8,        // Her sabah tarla verimine +8
  cloverHoney: 3,       // Her arılığa sabah +3 bal
  panaceaHerb: 4,       // Her sabah +4 şifalı ot
  panaceaRisk: 0.8,     // Hastalık riskinde -%20
};

export const BOTANY_MODES = {
  frostwheat: {
    name: 'Ayaz Buğdayı',
    text: 'Kışın açık tarla ve bahçeler +%25 hızlı büyür, soğuğa direnir.',
  },
  goldclover: {
    name: 'Altın Yonca',
    text: 'Her sabah tüm tarlaların verimi +8 artar; her arılık +3 ek bal verir.',
  },
  panacea: {
    name: 'Şifa Kökü',
    text: 'Her sabah +4 şifalı ot yetiştirir ve köyde hastalık riskini %20 azaltır.',
  },
};

export const freshBotany = () => ({ mode: 'goldclover' });

export const Botany = {
  hasBotanical() {
    return this.buildings.some((b) => b.type === 'botanical' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  botanyMode() {
    return BOTANY_MODES[this.botany?.mode] ? this.botany.mode : 'goldclover';
  },

  setBotanyMode(mode) {
    if (this.over) return no('Oyun bitti');
    if (!this.hasBotanical()) return no('Kurulu bir Botanik Bahçesi gerekli');
    if (!BOTANY_MODES[mode]) return no('Geçersiz melez program');
    const bt = (this.botany ??= freshBotany());
    bt.mode = mode;
    this.say(`Botanik Bahçesi yeni kültüre geçti: ${BOTANY_MODES[mode].name}.`, 'good', ...this.placeOf('botanical'));
    return { ok: true, mode };
  },

  botanyFarmFx() {
    if (!this.hasBotanical()) return 1;
    if (this.botanyMode() === 'frostwheat' && this.season?.id === 'winter') return BOTANY.frostBonus;
    return 1;
  },

  botanyRiskFx() {
    if (!this.hasBotanical()) return 1;
    return this.botanyMode() === 'panacea' ? BOTANY.panaceaRisk : 1;
  },

  botanyDawn() {
    if (!this.hasBotanical()) return;
    const m = this.botanyMode();
    if (m === 'goldclover') {
      for (const b of this.buildings) if (b.type === 'farm' && b.built) b.fert = Math.min(120, (b.fert ?? 100) + BOTANY.cloverFert);
      const hives = this.buildings.filter((b) => b.type === 'apiary' && b.built).length;
      if (hives) this.gain('honey', hives * BOTANY.cloverHoney);
    } else if (m === 'panacea') {
      this.gain('herb', BOTANY.panaceaHerb);
    }
  },

  botanyLines(b) {
    if (!b?.built || b.type !== 'botanical') return [];
    const m = this.botanyMode();
    return [`Aktif melez kültür: ${BOTANY_MODES[m].name} — ${BOTANY_MODES[m].text}`];
  },
};
