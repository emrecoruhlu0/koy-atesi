// Yıldız Limanı (starport): Modern Çağın son zirve yapısı (BAR.modern 12/12). Elektriği varken stratosfere Gök Sondası fırlatır; 3 sonda Gökyüzü Uygarlığı (Yıldız Çağı) kalıcı unvanını ve bonusunu açar. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const STARPORT = {
  cooldown: 3,
  probeCost: { iron: 14, mana: 25, gold: 60 },
  dawnFame: 3,
  dawnProgress: 10,
  starAgeProbes: 3,
  starAgeLoreFx: 1.1,
  starAgeTowerFx: 1.1,
  starAgeFame: 5,
  solarCoreDmg: 160,
  solarBossDmg: 120,
};

export const PROBE_MISSIONS = {
  survey: {
    name: 'Yörünge Haritalama',
    desc: 'Tüm haritadaki sisi tek seferde açar ve süren araştırmaya +50 emek katar.',
  },
  beacon: {
    name: 'Gökyüzü Feneri',
    desc: '+25 şehir şöhreti, +12 moral, tüm komşularla +10 dostluk ve +35 altın yayın geliri.',
  },
  solar: {
    name: 'Stratosfer Işını',
    desc: 'Tüm canlı karanlık çekirdeklere 160, Hisar ve Ordugâha 120 ışık hasarı vurur; çevrelerini arındırır ve +25 mana verir.',
  },
};

export const freshStarport = () => ({
  probes: 0,
  lastLaunchDay: -10,
  starAge: false,
  missions: [],
});

export const Starport = {
  /** Çalışan (elektrikli) Yıldız Limanı var mı? */
  hasStarport() {
    return this.buildings.some((b) => b.type === 'starport' && b.built && !b.off && (b.pw ?? 0) >= 0.4);
  },

  hasStarAge() {
    return !!this.starport?.starAge;
  },

  starportLoreFx() {
    return this.hasStarAge() ? STARPORT.starAgeLoreFx : 1;
  },

  starportTowerFx() {
    return this.hasStarAge() ? STARPORT.starAgeTowerFx : 1;
  },

  canLaunchProbe(b, mission) {
    if (this.over) return no('Oyun bitti');
    if (!PROBE_MISSIONS[mission]) return no('Geçersiz görev');
    const sp = b?.type === 'starport' ? b : this.buildings.find((q) => q.type === 'starport' && q.built);
    if (!sp?.built) return no('Yıldız Limanı gerekli');
    if (sp.off || (sp.pw ?? 0) < 0.4) return no('Yıldız Limanı için elektrik gerekli');
    const st = this.starport ?? freshStarport();
    const wait = st.lastLaunchDay + STARPORT.cooldown - this.day;
    if (wait > 0) return no(`Sonraki fırlatma için ${wait} gün beklenmeli`);
    for (const [k, n] of Object.entries(STARPORT.probeCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetersiz');
    return { ok: true, sp, cost: STARPORT.probeCost };
  },

  launchProbe(b, mission) {
    const c = this.canLaunchProbe(b, mission);
    if (!c.ok) return c;
    const sp = c.sp;
    for (const [k, n] of Object.entries(STARPORT.probeCost)) this.res[k] -= n;
    const st = (this.starport ??= freshStarport());
    st.lastLaunchDay = this.day;
    st.probes = (st.probes ?? 0) + 1;
    (st.missions ??= []).push(mission);

    if (mission === 'survey') {
      if (this.fog) { this.fog.fill(0); this.fogLeft = 0; }
      if (this.tech?.active) this.tech.progress = (this.tech.progress ?? 0) + 50;
      else this.gain('mana', 30);
      this.say('Yörünge Haritalama Sondası yükseldi! Tüm haritanın sisi dağıldı ve araştırma +50 hızlandı!', 'good', sp.x + 1.5, sp.y + 1.5);
    } else if (mission === 'beacon') {
      if (this.city) this.city.fame = Math.min(100, (this.fame ?? 0) + 25);
      this.mood(12);
      for (const a of this.allies ?? []) a.bond = Math.min(100, (a.bond ?? 0) + 10);
      this.gain('gold', 35);
      this.say('Gökyüzü Feneri yörüngeye oturdu! +25 şöhret, +12 moral, komşularda hayranlık ve +35 altın!', 'good', sp.x + 1.5, sp.y + 1.5);
    } else if (mission === 'solar') {
      for (const core of this.cores ?? []) if (core.hp > 0) {
        this.hurtCore(core, STARPORT.solarCoreDmg);
        this.eachTile(core.x, core.y, 3, (i) => { if (this.corrupt[i]) this.cleanseAt(i, true); });
      }
      if (this.warcamp?.hp > 0) this.hurtWarcamp(STARPORT.solarBossDmg);
      if (this.citadelBoss?.hp > 0) this.hurtCitadel(STARPORT.solarBossDmg);
      this.gain('mana', 25);
      this.say('Stratosfer Işını gökten indi! Karanlık odaklar kavruldu ve +25 mana toplandı!', 'good', sp.x + 1.5, sp.y + 1.5);
    }

    this.emit({ type: 'probe', x: sp.x + 1.5, y: sp.y + 1.5 });
    this.chronicle(`Yıldız Limanından ${PROBE_MISSIONS[mission].name} sondası fırlatıldı (#${st.probes}).`, 'lore');

    if (!st.starAge && st.probes >= STARPORT.starAgeProbes) {
      st.starAge = true;
      this.mood(15);
      this.emit({ type: 'age', x: sp.x + 1.5, y: sp.y + 1.5 });
      this.chronicle('Yıldız Çağı başladı! Üç gök sondasıyla köy gökyüzü uygarlığına ulaştı.', 'lore');
      this.say('Yıldız Çağı açıldı! Kalıcı +%10 araştırma, +%10 kule hasarı ve her şafak +5 şöhret kazanıldı!', 'good', sp.x + 1.5, sp.y + 1.5);
    }
    return { ok: true, probes: st.probes, starAge: st.starAge };
  },

  starportDawn() {
    const st = this.starport;
    if (st?.starAge && this.city) {
      this.city.fame = Math.min(100, (this.fame ?? 0) + STARPORT.starAgeFame);
    }
    if (!this.hasStarport()) return;
    if (this.city) this.city.fame = Math.min(100, (this.fame ?? 0) + STARPORT.dawnFame);
    if (this.tech?.active) this.tech.progress = (this.tech.progress ?? 0) + STARPORT.dawnProgress;
  },

  starportLines(b) {
    if (!b?.built || b.type !== 'starport') return [];
    const st = this.starport ?? freshStarport();
    const out = [
      (b.pw ?? 0) >= 0.4 && !b.off
        ? `Yıldız Limanı çevrimiçi (Fırlatılan sonda: ${st.probes}/${STARPORT.starAgeProbes}${st.starAge ? ' — Yıldız Çağı etkin!' : ''}).`
        : 'Yıldız Limanı elektrik bekliyor: fırlatma kulesi çevrimdışı.',
    ];
    const wait = st.lastLaunchDay + STARPORT.cooldown - this.day;
    if (wait > 0) out.push(`Sonda hazırlığı: ${wait} gün kaldı.`);
    return out;
  },
};
