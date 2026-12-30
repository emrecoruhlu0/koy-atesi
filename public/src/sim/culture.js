// Kültür Mirası II ve Tiyatro Galası: park, anıt, tiyatro, sinema, müze, şaheser ve arşiv tomarlarından canlı Kültür Puanı doğar; 3 Kültür Çağı kademesi ve kârlı Kültür Galası açılır. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const CULTURE = {
  tiers: [
    { min: 0, id: 'humble', name: 'Mütevazı Ocak', work: 1, tax: 1, mood: 0, fame: 0 },
    { min: 25, id: 'renowned', name: 'Ünlü Köy', work: 1, tax: 1, mood: 1, fame: 1 },
    { min: 55, id: 'arts', name: 'Sanat Kenti', work: 1.06, tax: 1, mood: 1, fame: 2 },
    { min: 90, id: 'capital', name: 'Efsanevi Başkent', work: 1.1, tax: 1.12, mood: 2, fame: 3 },
  ],
  galaCost: 35,
  galaCooldown: 5,
  galaMood: 8,
  galaFame: 10,
  venues: new Set(['monument', 'theatre', 'cinema', 'museum']),
  weights: {
    monument: 8, park: 5, theatre: 14, cinema: 16, museum: 14,
    botanical: 8, archive: 8, starport: 12,
    sunspire: 12, citadel: 12, forum: 12, lifetree: 12, greatwheel: 12,
  },
};

export const freshCulture = () => ({
  lastGalaDay: -10,
  galas: 0,
  peakTier: 0,
});

export const Culture = {
  /** Yerleşimin canlı Kültür Puanı. */
  cultureScore() {
    let score = 0;
    for (const b of this.buildings) {
      if (!b.built || this.buildingCorrupted(b)) continue;
      score += CULTURE.weights[b.type] ?? 0;
    }
    score += (this.masterworks?.length ?? 0) * 8;
    score += (this.arch?.found?.length ?? 0) * 4;
    score += (this.archive?.scrolls?.length ?? 0) * 3;
    score += Math.min(8, this.bardsongs?.length ?? 0);
    score += (this.culture?.galas ?? 0) * 4;
    return Math.round(score);
  },

  cultureTier() {
    const score = this.cultureScore();
    let idx = 0;
    for (let i = CULTURE.tiers.length - 1; i >= 0; i--) {
      if (score >= CULTURE.tiers[i].min) { idx = i; break; }
    }
    return { ...CULTURE.tiers[idx], idx, score };
  },

  cultureWorkFx() {
    return this.cultureTier().work;
  },

  cultureTaxFx() {
    return this.cultureTier().tax;
  },

  canHostGala() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Gala yalnızca gündüz düzenlenir');
    if (!this.buildings.some((b) => b.built && CULTURE.venues.has(b.type))) {
      return no('Anıt Taşı, Tiyatro, Sinema ya da Müze gerekli');
    }
    const cu = this.culture ?? freshCulture();
    const wait = cu.lastGalaDay + CULTURE.galaCooldown - this.day;
    if (wait > 0) return no(`Sonraki gala için ${wait} gün beklenmeli`);
    if ((this.res.gold ?? 0) < CULTURE.galaCost) return no(`${CULTURE.galaCost} altın gerekli`);
    return { ok: true };
  },

  hostGala() {
    const c = this.canHostGala();
    if (!c.ok) return c;
    this.res.gold -= CULTURE.galaCost;
    const cu = (this.culture ??= freshCulture());
    cu.lastGalaDay = this.day;
    cu.galas = (cu.galas ?? 0) + 1;
    const score = this.cultureScore();
    const ticketGold = 35 + Math.min(60, Math.round(score * 0.6));
    this.gain('gold', ticketGold);
    this.mood(CULTURE.galaMood);
    if (this.city) this.city.fame = Math.min(100, (this.fame ?? 0) + CULTURE.galaFame);
    const loc = this.placeOf('theatre', 'cinema', 'museum', 'monument');
    this.emit({ type: 'fest', x: loc[0], y: loc[1] });
    this.chronicle(`Kültür Galası düzenlendi (+${ticketGold} altın bilet geliri).`, 'mood');
    this.say(`Kültür Galası büyük beğeni topladı! +${ticketGold} altın, +${CULTURE.galaMood} moral ve +${CULTURE.galaFame} şöhret!`, 'good', ...loc);
    return { ok: true, ticketGold, net: ticketGold - CULTURE.galaCost };
  },

  cultureDawn() {
    if (this.over) return;
    const t = this.cultureTier();
    const cu = (this.culture ??= freshCulture());
    if (t.mood) this.mood(t.mood);
    if (t.fame && this.city) this.city.fame = Math.min(100, (this.fame ?? 0) + t.fame);
    if (t.idx >= 2 && this.day % 4 === 0) {
      for (const a of this.allies ?? []) a.bond = Math.min(100, (a.bond ?? 0) + 2);
    }
    if (t.idx > (cu.peakTier ?? 0)) {
      cu.peakTier = t.idx;
      this.chronicle(`Yerleşim yeni kültür mertebesine ulaştı: ${t.name}!`, 'mood');
      this.say(`Kültür Mertebesi yükseldi: ${t.name} (${t.score} puan)!`, 'good', ...this.placeOf('theatre', 'monument'));
    }
  },

  cultureLines(b) {
    if (!b?.built || !CULTURE.venues.has(b.type)) return [];
    const t = this.cultureTier();
    const perks = [];
    if (t.work > 1) perks.push(`+%${Math.round((t.work - 1) * 100)} iş hızı`);
    if (t.tax > 1) perks.push(`+%${Math.round((t.tax - 1) * 100)} vergi`);
    if (t.mood > 0) perks.push(`şafak +${t.mood} moral`);
    return [`Kültür düzeyi: ${t.name} (${t.score} puan${perks.length ? ` · ${perks.join(', ')}` : ''}).`];
  },
};
