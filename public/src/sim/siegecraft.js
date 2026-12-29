// Askerî Mühendislik III: Kuşatma Atölyesi (siegeworks), Demirli Koçbaşı ve Saha Kalkanı. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const SIEGECRAFT = {
  ramPlank: 25,
  ramIron: 12,
  ramMax: 3,
  ramDpsBonus: 1.65,    // elde koçbaşı varken baskın ekibi +%65 kuşatma hasarı verir
  ramDirectDmg: 220,    // koçbaşı hücumu tek vuruş hasarı
  mantletPlank: 20,
  mantletIron: 8,
  mantletDays: 2,       // 2 gün boyunca bekçiler ve baskın ekipleri -%35 hasar alır
  mantletArmor: 0.65,
};

export const freshSiegecraft = () => ({ rams: 0, mantletUntil: 0 });

export const Siegecraft = {
  hasSiegeworks() {
    return this.buildings.some((b) => b.type === 'siegeworks' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  canBuildRam() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasSiegeworks()) return no('Koçbaşı için Kuşatma Atölyesi gerekli');
    const s = (this.siegecraft ??= freshSiegecraft());
    if (s.rams >= SIEGECRAFT.ramMax) return no(`En çok ${SIEGECRAFT.ramMax} koçbaşı depolanabilir`);
    if ((this.res.plank ?? 0) < SIEGECRAFT.ramPlank || (this.res.iron ?? 0) < SIEGECRAFT.ramIron) {
      return no(`${SIEGECRAFT.ramPlank} tahta ve ${SIEGECRAFT.ramIron} demir gerekli`);
    }
    return { ok: true };
  },

  buildRam() {
    const c = this.canBuildRam();
    if (!c.ok) return c;
    const s = (this.siegecraft ??= freshSiegecraft());
    this.res.plank -= SIEGECRAFT.ramPlank;
    this.res.iron -= SIEGECRAFT.ramIron;
    s.rams++;
    this.emit({ type: 'hammer', x: this.placeOf('siegeworks')[0], y: this.placeOf('siegeworks')[1] });
    this.say(`Demirli Koçbaşı hazır (${s.rams}/${SIEGECRAFT.ramMax})! Ordugâh, Çıban veya Hisara karşı kullanılabilir.`, 'good', ...this.placeOf('siegeworks'));
    return { ok: true, rams: s.rams };
  },

  canDeployMantlet() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasSiegeworks()) return no('Saha Kalkanı için Kuşatma Atölyesi gerekli');
    if ((this.siegecraft?.mantletUntil ?? 0) >= this.day) return no(`Saha Kalkanı zaten ${this.siegecraft.mantletUntil}. güne dek etkin`);
    if ((this.res.plank ?? 0) < SIEGECRAFT.mantletPlank || (this.res.iron ?? 0) < SIEGECRAFT.mantletIron) {
      return no(`${SIEGECRAFT.mantletPlank} tahta ve ${SIEGECRAFT.mantletIron} demir gerekli`);
    }
    return { ok: true };
  },

  deployMantlet() {
    const c = this.canDeployMantlet();
    if (!c.ok) return c;
    const s = (this.siegecraft ??= freshSiegecraft());
    this.res.plank -= SIEGECRAFT.mantletPlank;
    this.res.iron -= SIEGECRAFT.mantletIron;
    s.mantletUntil = this.day + SIEGECRAFT.mantletDays;
    this.emit({ type: 'upgrade', x: this.placeOf('siegeworks')[0], y: this.placeOf('siegeworks')[1] });
    this.say(`Saha Kalkanları dağıtıldı! ${SIEGECRAFT.mantletDays} gün boyunca bekçiler ve baskın ekipleri %35 az hasar alır.`, 'good', ...this.placeOf('siegeworks'));
    return { ok: true };
  },

  /** Hazır bir koçbaşını canlı Hisar, Ordugâh ya da Çıbana karşı harcayıp 220 ağır darbe indirir. */
  canRamStrike() {
    if (this.over) return no('Oyun bitti');
    if ((this.siegecraft?.rams ?? 0) < 1) return no('Elde hazır Koçbaşı yok');
    const hasTarget = (this.citadelBoss?.hp > 0) || (this.warcamp?.hp > 0) || this.cysts.some((c) => c.hp > 0);
    if (!hasTarget) return no('Vurulacak canlı Hisar, Ordugâh veya Karanlık Çıban yok');
    return { ok: true };
  },

  ramStrike() {
    const c = this.canRamStrike();
    if (!c.ok) return c;
    this.siegecraft.rams--;
    if (this.citadelBoss?.hp > 0) {
      if (this.citadelBoss.shields > 0) this.citadelBoss.shields--;
      this.hurtCitadel?.(SIEGECRAFT.ramDirectDmg);
      this.emit({ type: 'blast', x: this.citadelBoss.x + 0.5, y: this.citadelBoss.y + 0.5, radius: 3 });
      this.say('Koçbaşı Karanlık Hisarın kapısını parçaladı! (1 kalkan kırıldı ve 220 hasar!)', 'good', this.citadelBoss.x, this.citadelBoss.y);
      return { ok: true, target: 'citadel' };
    }
    if (this.warcamp?.hp > 0) {
      const { x, y } = this.warcamp;
      this.hurtWarcamp?.(SIEGECRAFT.ramDirectDmg);
      this.emit({ type: 'blast', x: x + 0.5, y: y + 0.5, radius: 2.5 });
      this.say('Koçbaşı Karanlık Ordugâhın barikatını yıktı! (220 hasar)', 'good', x, y);
      return { ok: true, target: 'warcamp' };
    }
    const cyst = this.cysts.find((q) => q.hp > 0);
    if (cyst) {
      this.hurtCyst?.(cyst, SIEGECRAFT.ramDirectDmg);
      this.emit({ type: 'blast', x: cyst.x + 0.5, y: cyst.y + 0.5, radius: 2 });
      this.say('Koçbaşı Karanlık Çıbanı ezdi!', 'good', cyst.x, cyst.y);
      return { ok: true, target: 'cyst' };
    }
    return no('Hedef bulunamadı');
  },

  siegeRaidDpsFx() {
    return (this.siegecraft?.rams ?? 0) > 0 ? SIEGECRAFT.ramDpsBonus : 1;
  },

  siegeArmorFx(v) {
    if (!v || !(v.guard || v.job?.kind === 'scout')) return 1;
    return (this.siegecraft?.mantletUntil ?? 0) >= this.day ? SIEGECRAFT.mantletArmor : 1;
  },

  siegecraftLines(b) {
    if (!b?.built || b.type !== 'siegeworks') return [];
    const s = this.siegecraft ?? freshSiegecraft();
    const out = [`Hazır Demirli Koçbaşı: ${s.rams}/${SIEGECRAFT.ramMax} (baskın hasarı +%65 veya tek darbede 220 hasar).`];
    if ((s.mantletUntil ?? 0) >= this.day) out.push(`Saha Kalkanı etkin (${s.mantletUntil}. güne dek bekçi/baskın hasarı -%35).`);
    return out;
  },
};
