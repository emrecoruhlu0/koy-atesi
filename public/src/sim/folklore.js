// Dalga 19: Gezgin Ozanlar, Meyhane Söylenti Panosu ve Aşevi/Fırın Özel Tarifleri. Yöntemler World sınıfına eklenir (world.js sonu).
import { N } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const FOLKLORE = {
  bardEvery: 5,
  bardMood: 4,
  bardGold: 6,
  bardStudy: 4,
  rumorCost: 12,
  rumorEvery: 3,
  rumorGold: 22,
};

export const DISHES = {
  honeycake: { name: 'Ballı Çörek', building: 'bakery', work: 1.1, mood: 4, text: 'Ertesi gün tüm köylüler %10 hızlı çalışır (+4 moral).' },
  herbsoup: { name: 'Şifalı Çorba', building: 'kitchen', mood: 3, text: 'Bir hastayı iyileştirir ve üç köylüye bağışıklık kazandırır (+3 moral).' },
  smokestew: { name: 'Tütsü Yahni', building: 'kitchen', guard: 1.12, warmth: 4, text: 'Bekçiler %12 sert vurur ve akşam 4 kişilik ısınma sağlar.' },
};

const BARD_NAMES = ['Âşık Kerem', 'Ozan Dede', 'Sazlı Meryem', 'Gezgin Yunus', 'Kemençeci Ali', 'Türkücü Elif'];

export const Folklore = {
  // ---------- Gezgin Ozanlar ----------
  bardDawn() {
    if (this.over || this.day < FOLKLORE.bardEvery || this.day % FOLKLORE.bardEvery !== 0) return;
    const hall = this.buildings.find((b) => b.type === 'tavern' && b.built && !this.buildingCorrupted(b));
    if (!hall) return;
    const bard = BARD_NAMES[Math.floor(dice(this.seed, this.day * 29, 995) * BARD_NAMES.length)];
    const pick = this.chron.length ? this.chron[Math.floor(dice(this.seed, this.day * 31, 996) * this.chron.length)] : null;
    const topic = pick ? pick.text.replace(/\.$/, '') : 'Köy ateşinin sönmeyen ışığı';
    const lutes = this.villagers.filter((v) => this.owns?.(v, 'lute') || this.owns?.(v, 'book')).length;
    const moodGain = FOLKLORE.bardMood + Math.min(4, lutes);
    this.bardsongs = [...(this.bardsongs ?? []), { day: this.day, bard, topic }].slice(-12);
    this.mood(moodGain);
    this.gain('gold', FOLKLORE.bardGold);
    this.study?.(FOLKLORE.bardStudy + lutes);
    this.say(`${bard} Köy Odası'na uğrayıp "${topic}" üstüne destan söyledi! (+${moodGain} moral, +${FOLKLORE.bardGold} altın).`, 'good', hall.x + 1, hall.y + 1);
    this.emit({ type: 'bard', x: hall.x + 1, y: hall.y + 1 });
  },

  // ---------- Söylenti Panosu ----------
  canBuyRumor() {
    if (this.over || this.phase !== 'day') return no('Söylenti gündüz dinlenir');
    if (!this.has('tavern')) return no('Önce Köy Odası kur');
    const wait = (this.rumorDay || 0) + FOLKLORE.rumorEvery - this.day;
    if (this.rumorDay && wait > 0) return no(`Yeni söylentiye ${wait} gün var`);
    if (this.res.gold < FOLKLORE.rumorCost) return no(`${FOLKLORE.rumorCost} altın gerekli`);
    return { ok: true };
  },
  buyRumor() {
    const c = this.canBuyRumor();
    if (!c.ok) return c;
    this.res.gold -= FOLKLORE.rumorCost;
    this.rumorDay = this.day;
    const hall = this.buildings.find((b) => b.type === 'tavern' && b.built);
    const hx = hall ? hall.x + 1 : this.center.x, hy = hall ? hall.y + 1 : this.center.y;
    const roll = dice(this.seed, this.day * 67, 994);
    if (this.lord?.plan && !this.lord.known && roll < 0.45) {
      this.lord.known = true;
      this.say(`Söylenti tuttu: gezginler Karanlığın Efendisi'nin bu geceki planını fısıldadı!`, 'good', hx, hy);
      this.emit({ type: 'bard', x: hx, y: hy });
      return { ok: true, kind: 'intel' };
    }
    if (roll < 0.72) {
      // Sisli bir bölgeyi aç ve gömülü kese bul
      const spot = this.ruins?.[0] ?? { x: Math.min(N - 4, this.center.x + 14), y: this.center.y };
      this.reveal?.(spot.x, spot.y, 5);
      this.gain('gold', FOLKLORE.rumorGold);
      this.say(`Söylenti hazineye çıktı: haritada bir bölge açıldı ve +${FOLKLORE.rumorGold} altın bulundu!`, 'good', spot.x, spot.y);
      this.emit({ type: 'treasure', x: spot.x, y: spot.y });
      return { ok: true, kind: 'stash' };
    }
    const ally = this.allies?.find((a) => a.bond >= 0) ?? this.allies?.[0];
    if (ally) ally.bond = Math.min(100, (ally.bond ?? 0) + 5);
    this.gain('food', 15);
    this.say('Meyhanedeki tüccar fısıltısı kervan yolunu açtı: +15 tahıl ve komşuyla +5 dostluk!', 'good', hx, hy);
    this.emit({ type: 'deal', x: hx, y: hy });
    return { ok: true, kind: 'trade' };
  },

  // ---------- Aşevi & Fırın Özel Tarifleri ----------
  feastDusk() {
    this.feastDish = null;
    if (this.over) return null;
    const hasKitchen = this.buildings.some((b) => b.type === 'kitchen' && b.built && !this.buildingCorrupted(b));
    const hasBakery = this.buildings.some((b) => b.type === 'bakery' && b.built && !this.buildingCorrupted(b));
    const sick = this.villagers.filter((v) => v.sick);
    if (hasKitchen && sick.length > 0 && (this.res.herb ?? 0) >= 2 && (this.res.veg ?? 0) >= 4) {
      this.res.herb -= 2; this.res.veg -= 4;
      this.feastDish = 'herbsoup';
      this.recover?.(sick[0]);
      for (const v of this.villagers.filter((u) => !u.sick).slice(0, 3)) v.immune = Math.max(v.immune ?? 0, this.day + 3);
      this.mood(DISHES.herbsoup.mood);
      this.say('Aşevinde Şifalı Çorba kaynadı: bir hasta iyileşti, üç köylü bağışıklık kazandı!', 'good', ...this.placeOf('kitchen'));
      return 'herbsoup';
    }
    if (hasKitchen && ((this.res.smoked ?? 0) >= 3 || (this.res.meat ?? 0) >= 4) && (this.res.salt ?? 0) >= 1 && (this.season.id === 'winter' || (this.forecast?.list?.length ?? 0) >= 6)) {
      if ((this.res.smoked ?? 0) >= 3) this.res.smoked -= 3; else this.res.meat -= 4;
      this.res.salt -= 1;
      this.feastDish = 'smokestew';
      this.say('Aşevinde Tütsü Yahni pişti: gece bekçiler %12 sert vurur, akşam evler daha sıcak!', 'good', ...this.placeOf('kitchen'));
      return 'smokestew';
    }
    if (hasBakery && (this.res.honey ?? 0) >= 2 && (this.res.food ?? 0) >= 4) {
      this.res.honey -= 2; this.res.food -= 4;
      this.feastDish = 'honeycake';
      this.mood(DISHES.honeycake.mood);
      this.say('Fırından mis gibi Ballı Çörek çıktı: tüm köylüler yarın %10 hızlı çalışacak!', 'good', ...this.placeOf('bakery'));
      return 'honeycake';
    }
    return null;
  },
  feastWorkFx() { return this.feastDish === 'honeycake' ? DISHES.honeycake.work : 1; },
  feastGuardFx() { return this.feastDish === 'smokestew' ? DISHES.smokestew.guard : 1; },
  feastWarmth() { return this.feastDish === 'smokestew' ? DISHES.smokestew.warmth : 0; },

  folkloreLines(b) {
    if (!b?.built) return [];
    const lines = [];
    if (b.type === 'tavern') {
      const last = this.bardsongs?.at(-1);
      if (last) lines.push(`Son ozan destanı (${last.day}. gün): ${last.bard} — "${last.topic}".`);
      else lines.push('Her 5 günde bir gezgin ozan uğrayıp köyün destanını söyler.');
    }
    if ((b.type === 'kitchen' || b.type === 'bakery') && this.feastDish) {
      const d = DISHES[this.feastDish];
      if (d && d.building === b.type) lines.push(`Günün özel tarifi: ${d.name} — ${d.text}`);
    }
    return lines;
  },
};
