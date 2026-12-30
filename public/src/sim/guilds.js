// Zanaat loncaları, büyük ustaların isimli şaheserleri ve mevsim şenlikleri.
import { BUILDINGS, SEASON_DAYS, GUILD_CFG, GUILDS, MASTERWORKS } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

export const Guilds = {
  guildOf(id) {
    return this.guilds?.find((g) => g.id === id) ?? null;
  },

  /** Aktif loncanın üretim, inşaat ya da bilim hızına katkısı. */
  guildFx(key) {
    for (const g of this.guilds ?? []) {
      const d = GUILDS[g.id];
      if (d?.key === key) return 1 + d.fx;
    }
    return 1;
  },

  /** Sabah: ustalar lonca kurar, çıraklara ders verir ve mutlu büyük ustalar şaheser yaratabilir. */
  guildsDawn() {
    const prev = new Set((this.guilds ?? []).map((g) => g.id));
    const active = [];
    for (const [id, d] of Object.entries(GUILDS)) {
      const members = this.adults.filter((v) => d.trades.some((t) => this.rank(v, t) >= 2));
      const grand = members.filter((v) => d.trades.some((t) => this.rank(v, t) >= 3));
      if (members.length < GUILD_CFG.minMembers || !grand.length) continue;
      const head = [...grand].sort((a, b) => Math.max(...d.trades.map((t) => a.skill[t] ?? 0)) - Math.max(...d.trades.map((t) => b.skill[t] ?? 0))).at(-1);
      active.push({ id, headId: head.id, headName: head.name, count: members.length });
      // Lonca her sabah en acemi bir köylüye zanaat öğretir
      const trade = d.trades[0];
      const pupil = this.adults.filter((v) => !v.guard && !v.away && this.rank(v, trade) < 2).sort((a, b) => (a.skill[trade] ?? 0) - (b.skill[trade] ?? 0))[0];
      if (pupil) this.train(pupil, trade, GUILD_CFG.dailyXp);
      if (id === 'merchants' && this.has('market')) this.res.gold += GUILD_CFG.dues;
    }
    this.guilds = active;
    for (const g of active) if (!prev.has(g.id)) {
      const d = GUILDS[g.id];
      this.chronicle(`${d.name} kuruldu; lonca başı ${g.headName} seçildi.`, 'gear');
      this.say(`${d.name} kuruldu! (${d.text})`, 'good', ...this.placeOf());
    }
    if (this.masterworks?.length) this.mood(Math.min(3, this.masterworks.length));
    this.tryMasterwork();
  },

  /** Mutlu bir usta, uygun bir kültür/köy binasına kalıcı bir Şaheser armağan edebilir. */
  tryMasterwork(force = false) {
    if ((this.masterworks?.length ?? 0) >= MASTERWORKS.length) return null;
    if (!force && (this.morale < GUILD_CFG.mwMorale || dice(this.seed, this.day * 83, 952) >= GUILD_CFG.mwChance)) return null;
    const masters = this.adults.filter((v) => !v.away && (this.bestSkill(v)?.rank ?? 0) >= 3);
    if (!masters.length) return null;
    const usedIds = new Set((this.masterworks ?? []).map((m) => m.id));
    const halls = this.buildings.filter((b) => b.built && GUILD_CFG.halls.includes(b.type) && !b.masterwork);
    const spec = MASTERWORKS.find((m) => !usedIds.has(m.id));
    if (!spec || !halls.length) return null;
    const author = masters[Math.floor(dice(this.seed, this.day * 47 + masters.length, 953) * masters.length)];
    const hall = halls[0];
    const mw = { id: spec.id, name: spec.name, byId: author.id, byName: this.fullName(author), buildingId: hall.id, day: this.day };
    hall.masterwork = mw;
    this.masterworks.push(mw);
    this.mood(GUILD_CFG.mwMood);
    this.remember(author, `${spec.name} şaheserini yarattı`);
    this.chronicle(`${this.tag(author)}, ${BUILDINGS[hall.type].name} için "${spec.name}" şaheserini yaptı.`, 'mood');
    this.say(`Yeni şaheser: "${spec.name}" (${this.tag(author, true)}) artık ${BUILDINGS[hall.type].name} içinde sergileniyor!`, 'good', hall.x, hall.y);
    this.emit({ type: 'treasure', x: hall.x + hall.w / 2, y: hall.y + hall.h / 2 });
    return mw;
  },

  /** Şaheserlerin çevredeki evlerin mahalle değerine katkısı. */
  masterworkWorth(b) {
    const out = [];
    for (const h of this.buildings) {
      if (!h.built || !h.masterwork || h === b) continue;
      const d = rectDist(h.x, h.y, b);
      if (d <= GUILD_CFG.worthReach) {
        out.push([h.masterwork.name, GUILD_CFG.worth * (1 - (0.5 * d) / GUILD_CFG.worthReach)]);
      }
    }
    return out;
  },

  /** Şaheserlerin şehre kattığı turizm çekiciliği. */
  masterworkCharm() {
    let n = 0;
    for (const b of this.buildings) if (b.built && b.masterwork && !this.buildingCorrupted(b)) n += GUILD_CFG.charm;
    return n;
  },

  /** Mevsimde bir kez Köy Ateşi ya da Köy Odası'ndan Mevsim Şenliği düzenlenebilir. */
  canSeasonFest() {
    const no = (reason) => ({ ok: false, reason });
    if (this.over || this.phase !== 'day') return no('Şenlik yalnızca gündüz kurulur');
    const curSeasonIdx = Math.floor((this.day - 1) / SEASON_DAYS);
    if (this.festDay && Math.floor((this.festDay - 1) / SEASON_DAYS) === curSeasonIdx) return no('Bu mevsim şenlik zaten yapıldı');
    if (this.res.food < GUILD_CFG.festFood || this.res.gold < GUILD_CFG.festGold) return no(`${GUILD_CFG.festFood} tahıl ve ${GUILD_CFG.festGold} altın gerekli`);
    return { ok: true };
  },

  holdSeasonFest() {
    const r = this.canSeasonFest();
    if (!r.ok) return r;
    this.res.food -= GUILD_CFG.festFood;
    this.res.gold -= GUILD_CFG.festGold;
    this.festDay = this.day;
    this.mood(GUILD_CFG.festMood);
    this.reconcileRivals?.();
    for (const v of this.villagers) {
      delete v.tired;
      if (v.mind) v.mind.joy = Math.min(100, (v.mind.joy ?? 50) + 12);
    }
    for (const a of this.allies) this.shiftBond(a, 3);
    this.tryMasterwork(true);
    this.applySeasonFest?.();
    this.chronicle(`${this.season.name} şenliğinde fenerler yakıldı, sofralar kuruldu.`, 'mood');
    this.say(`${this.season.name} şenliği başladı! Köy ateşinin çevresinde fenerler yandı, yorgunluk silindi ve dostluklar pekişti.`, 'good', this.center.x, this.center.y);
    this.emit({ type: 'fest', x: this.center.x + 1, y: this.center.y + 1 });
    return r;
  },

  /** Bina bilgi kutusu için lonca ve şaheser satırları. */
  guildLines(b) {
    const out = [];
    if (b.masterwork) out.push(`★ Şaheser: "${b.masterwork.name}" (${b.masterwork.byName}) — mahalle değerini ve turizmi artırır.`);
    if ((b.type === 'center' || b.type === 'tavern' || b.type === 'townhall') && this.guilds?.length) {
      out.push(`Aktif loncalar: ${this.guilds.map((g) => `${GUILDS[g.id].name} (${g.headName})`).join(', ')}.`);
    }
    if (this.festDay === this.day && (b.type === 'center' || b.type === 'tavern')) {
      out.push('Bugün köyde mevsim şenliği kutlanıyor!');
    }
    return out;
  },
};
