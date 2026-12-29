// Arşiv Kulesi (archive): Yaşlıların Hatıratı (Arşiv Tomarları), 3 Tarihsel Ferman ve Kayıp Parşömen Taraması. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const ARCHIVE_EDICTS = {
  scholarship: {
    name: 'Bilim Fermanı',
    text: 'Araştırma +%15 hızlanır; her sabah süren buluşa +10 ilerleme eklenir.',
  },
  apprentice: {
    name: 'Çıraklık Fermanı',
    text: 'Bütün köylüler +%25 hızlı ustalaşır; her sabah en genç 2 yetişkin ders alır.',
  },
  chronicle: {
    name: 'Vekayiname Fermanı',
    text: 'Her sabah +2 moral, tüm komşularla +1 dostluk ve -3 simya huzursuzluğu sağlar.',
  },
};

export const ARCHIVE = {
  maxScrolls: 12,
  perScrollTrain: 0.03,
  perScrollLore: 0.02,
  compileGold: 30,
  compileMana: 15,
  compileGap: 4,
  compileLore: 35,
  dawnLoreBonus: 10,
  dawnTrainXp: 15,
};

export const freshArchive = () => ({ edict: 'scholarship', scrolls: 0, lastCompile: -9 });

export const Archive = {
  hasArchive() {
    return this.buildings.some((b) => b.type === 'archive' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  archiveEdict() {
    const e = this.archive?.edict;
    return ARCHIVE_EDICTS[e] ? e : 'scholarship';
  },

  setArchiveEdict(edict) {
    if (!ARCHIVE_EDICTS[edict]) return no('Geçersiz arşiv fermanı');
    (this.archive ??= freshArchive()).edict = edict;
    return { ok: true, edict };
  },

  /** Usta/kalfa bir köylü öldüğünde Arşiv Kulesi onun ustalığını tomar olarak saklar. */
  archiveOnBury(v) {
    if (!v || !this.hasArchive()) return false;
    const best = this.bestSkill?.(v);
    if (!best || best.rank < 2) return false;
    const a = (this.archive ??= freshArchive());
    if ((a.scrolls ?? 0) >= ARCHIVE.maxScrolls) return false;
    a.scrolls = (a.scrolls ?? 0) + 1;
    this.say(`${this.fullName(v)} anısına Arşiv Kulesine yeni bir tomar yazıldı (${a.scrolls}/${ARCHIVE.maxScrolls}).`, 'info', ...this.placeOf('archive'));
    return true;
  },

  canCompileScroll() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasArchive()) return no('Arşiv Kulesi gerekli');
    const a = (this.archive ??= freshArchive());
    if (this.day - (a.lastCompile ?? -9) < ARCHIVE.compileGap) return no(`${ARCHIVE.compileGap - (this.day - a.lastCompile)} gün sonra yeniden derlenebilir`);
    if ((this.res.gold ?? 0) < ARCHIVE.compileGold || (this.res.mana ?? 0) < ARCHIVE.compileMana) {
      return no(`${ARCHIVE.compileGold} altın ve ${ARCHIVE.compileMana} mana gerekli`);
    }
    return { ok: true };
  },

  compileScroll() {
    const c = this.canCompileScroll();
    if (!c.ok) return c;
    this.res.gold -= ARCHIVE.compileGold;
    this.res.mana -= ARCHIVE.compileMana;
    const a = (this.archive ??= freshArchive());
    a.lastCompile = this.day;
    if ((a.scrolls ?? 0) < ARCHIVE.maxScrolls) a.scrolls = (a.scrolls ?? 0) + 1;
    const art = this.findArtifact?.('arşiv tomarlarından');
    if (!art && this.tech?.active) this.tech.progress += ARCHIVE.compileLore;
    this.emit({ type: 'mana', x: this.placeOf('archive')[0], y: this.placeOf('archive')[1] });
    this.say(`Yeni bir Arşiv Tomarı derlendi (${a.scrolls}/${ARCHIVE.maxScrolls})!`, 'good', ...this.placeOf('archive'));
    return { ok: true, scrolls: a.scrolls };
  },

  archiveTrainFx() {
    const scrolls = Math.min(ARCHIVE.maxScrolls, this.archive?.scrolls ?? 0);
    const edict = this.hasArchive() && this.archiveEdict() === 'apprentice' ? 1.25 : 1;
    return (1 + scrolls * ARCHIVE.perScrollTrain) * edict;
  },

  archiveLoreFx() {
    const scrolls = Math.min(ARCHIVE.maxScrolls, this.archive?.scrolls ?? 0);
    const edict = this.hasArchive() && this.archiveEdict() === 'scholarship' ? 1.15 : 1;
    return (1 + scrolls * ARCHIVE.perScrollLore) * edict;
  },

  archiveDawn() {
    if (!this.hasArchive()) return;
    const ed = this.archiveEdict();
    if (ed === 'scholarship') {
      if (this.tech?.active) this.tech.progress += ARCHIVE.dawnLoreBonus;
    } else if (ed === 'apprentice') {
      const young = [...this.adults].sort((a, b) => (b.born ?? 0) - (a.born ?? 0) || a.id - b.id).slice(0, 2);
      for (const v of young) {
        const k = this.bestSkill?.(v)?.kind ?? 'build';
        this.train(v, k, ARCHIVE.dawnTrainXp);
      }
    } else if (ed === 'chronicle') {
      this.mood(2);
      for (const al of this.allies ?? []) al.bond = Math.min(100, (al.bond ?? 0) + 1);
      if (this.alchemy?.dread > 0) this.alchemy.dread = Math.max(0, this.alchemy.dread - 3);
    }
  },

  archiveLines(b) {
    if (!b?.built || b.type !== 'archive') return [];
    const ed = this.archiveEdict(), def = ARCHIVE_EDICTS[ed];
    const sc = this.archive?.scrolls ?? 0;
    return [
      `Etkin ferman: ${def.name} — ${def.text}`,
      `Saklanan Arşiv Tomarı: ${sc}/${ARCHIVE.maxScrolls} (ustalaşma +%${Math.round(sc * ARCHIVE.perScrollTrain * 100)}, bilim +%${Math.round(sc * ARCHIVE.perScrollLore * 100)}).`,
    ];
  },
};
