// Yaşayan Köylü Hikâyeleri ve Anıt Mezarlar: Mezarlık ve Anıt Taşında mevsimde bir Şehitler ve Ustalar Anması düzenlenir (yas silinir, Ata İlhamı açılır); ayrıca her köylüye yaş, ustalık, kahramanlık ve bağlarına göre yaşayan bir Unvan ve Yaşam Özeti üretilir. Yöntemler World sınıfına eklenir (world.js sonu).
import { SEASON_DAYS, TRADES } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const MEMORIAL = {
  manaCost: 10,
  durationDays: 2,
  workFx: 1.1,
  guardFx: 1.12,
  moodGain: 5,
};

export const freshMemorial = () => ({
  vigilUntil: -1,
  lastSeason: -1,
  held: 0,
  dedications: [], // { day, name, note }
});

export const Memorial = {
  /** Ata İlhamı (Anma Günü etkisi) bugün etkin mi? */
  ancestralVigilOn() {
    return (this.memorial?.vigilUntil ?? -1) >= this.day;
  },

  memorialWorkFx() {
    return this.ancestralVigilOn() ? MEMORIAL.workFx : 1;
  },

  memorialGuardFx() {
    return this.ancestralVigilOn() ? MEMORIAL.guardFx : 1;
  },

  canHoldMemorial() {
    if (this.over) return no('Oyun bitti');
    if (this.phase !== 'day') return no('Anma töreni gündüz yapılır');
    if (!this.has('graveyard') && !this.has('monument')) return no('Mezarlık ya da Anıt Taşı gerekli');
    if (!(this.graves?.length > 0) && !(this.fallenHeroes?.length > 0) && this.day < 4) return no('Henüz anılacak atalar ya da yitirilenler yok');
    const curS = Math.floor((this.day - 1) / SEASON_DAYS);
    const m = this.memorial ?? freshMemorial();
    if (m.lastSeason === curS) return no('Bu mevsim anma töreni zaten yapıldı');
    if ((this.res.mana ?? 0) < MEMORIAL.manaCost) return no(`${MEMORIAL.manaCost} mana gerekli`);
    return { ok: true, seasonIdx: curS };
  },

  holdMemorial() {
    const c = this.canHoldMemorial();
    if (!c.ok) return c;
    this.res.mana -= MEMORIAL.manaCost;
    const m = (this.memorial ??= freshMemorial());
    m.lastSeason = c.seasonIdx;
    m.vigilUntil = this.day + MEMORIAL.durationDays - 1;
    m.held = (m.held ?? 0) + 1;
    let calmed = 0;
    for (const v of this.villagers) {
      if ((v.grief ?? 0) >= this.day) { v.grief = 0; calmed++; }
    }
    this.mood(MEMORIAL.moodGain);
    const lastGrave = this.graves?.at(-1);
    const honored = lastGrave?.n ?? lastGrave?.name ?? this.fallenHeroes?.at(-1)?.name ?? 'Kurucu Atalar';
    m.dedications = [...(m.dedications ?? []), { day: this.day, name: honored }].slice(-12);
    const loc = this.placeOf('monument', 'graveyard');
    this.emit({ type: 'purify', x: loc[0], y: loc[1], radius: 4 });
    this.chronicle(`${honored} ve köyün yitirdikleri için Anma Günü düzenlendi.`, 'mood');
    this.say(`Ata Anması yapıldı (${honored} anısına)! ${calmed ? `${calmed} köylünün yası dindi; ` : ''}2 gün boyunca işler +%10, bekçiler +%12 güçlenir (+${MEMORIAL.moodGain} moral).`, 'good', ...loc);
    return { ok: true, honored, calmed };
  },

  /** Köylünün yaşamı, ustalığı, yaşı, soyu ve kahramanlığına göre folklorik unvan ve kısa özeti. */
  villagerEpitaph(v) {
    if (!v || !v.genes) return null;
    const best = this.bestSkill?.(v);
    const tradeName = best?.trade ? (TRADES[best.trade] ?? best.trade) : null;
    let title = this.isChild(v) ? 'Genç Fidan' : this.isElder(v) ? 'Köyün Ak Saçlısı' : 'Köy Emekçisi';
    if (v.hero) title = 'Köy Kahramanı';
    else if (v.mage) title = 'Ocak Büyücüsü';
    else if (v.inventor) title = 'Köy Mucidi';
    else if (best && best.rank >= 3 && tradeName) title = `Büyük ${tradeName} Ustası`;
    else if (v.guard && (v.nights ?? 0) >= 6) title = 'Kıdemli Nöbetçi';
    else if (best && best.rank >= 2 && tradeName) title = `${tradeName} Ustası`;
    const parts = [];
    if (v.nights > 0) parts.push(`${v.nights} gece nöbeti`);
    if (v.bonds?.length) parts.push(`${v.bonds.length} gönül bağı`);
    if (v.secret) parts.push('Usta Sırrı taşıyor');
    if (v.mem?.length) parts.push(`${v.mem.length} anı`);
    return { title, summary: parts.length ? `${title} · ${parts.join(', ')}.` : `${title}.` };
  },

  memorialLines(b) {
    if (!b?.built || (b.type !== 'graveyard' && b.type !== 'monument')) return [];
    const out = [];
    const m = this.memorial ?? freshMemorial();
    if (this.ancestralVigilOn()) {
      out.push(`Ata İlhamı sürüyor (${m.vigilUntil}. güne dek +%10 iş, +%12 bekçi gücü).`);
    }
    if (m.held > 0) {
      out.push(`Düzenlenen anma töreni: ${m.held} (son: ${m.dedications?.at(-1)?.name ?? 'Kurucu Atalar'}).`);
    }
    return out;
  },
};
