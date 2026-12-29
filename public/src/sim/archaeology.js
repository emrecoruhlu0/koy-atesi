// Arkeoloji ve Müze: kalıntılardan, batıklardan ve kazılardan çıkan kadim yadigârlar, 3 sergi kanadı ve özel sergi bonusu. Yöntemler World sınıfına eklenir (world.js sonu).
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const ARCHAEOLOGY = {
  digGold: 20,
  digFood: 15,
  digEvery: 2,          // kaç günde bir kazı açılır
  charmPerRelic: 2,     // sergilenen her eser +2 turizm çekiciliği
  lorePerRelic: 0.03,   // sergilenen her eser +%3 araştırma hızı
  featureCharm: 4,      // özel sergi kanadı ek çekicilik
  dawnSetLore: 0.12,    // Şafak seti tamamlanınca ek +%12 bilim
  dawnSetMana: 3,       // Şafak seti sabah manası
  seaSetGold: 6,        // Deniz seti sabah sergi geliri
  warSetDmg: 0.08,      // Kahramanlar seti +%8 kule/bekçi gücü
  warSetMood: 2,        // Kahramanlar seti sabah morali
};

export const WINGS = {
  dawn: {
    name: 'Şafak Salonu',
    bonus: '+%12 araştırma hızı ve sabah +3 mana',
    items: [
      { id: 'sunseal', name: 'Güneş Mührü' },
      { id: 'astrolabe', name: 'Altın Usturlap' },
      { id: 'firstlamp', name: 'İlk Ocak Kandili' },
    ],
  },
  sea: {
    name: 'Deniz ve Ticaret Salonu',
    bonus: '+6 turizm çekiciliği ve sabah +6 altın',
    items: [
      { id: 'compass', name: 'Kadim Pusula' },
      { id: 'amphora', name: 'Batık Amfora' },
      { id: 'coralmap', name: 'Mercan Haritası' },
    ],
  },
  war: {
    name: 'Eski Kahramanlar Salonu',
    bonus: '+%8 kule hasarı ve sabah +2 moral',
    items: [
      { id: 'bronzehelm', name: 'Tunç Miğfer' },
      { id: 'marchbanner', name: 'Göç Sancağı' },
      { id: 'runetablet', name: 'Taş Yazıt' },
    ],
  },
};

export const ALL_ARTIFACTS = Object.entries(WINGS).flatMap(([wing, w]) => w.items.map((it) => ({ ...it, wing })));

export const freshArch = () => ({
  found: [],          // bulunan eser id'leri
  feature: 'dawn',    // özel sergi kanadı
  lastDig: -9,
});

export const Archaeology = {
  hasMuseum() {
    return this.buildings.some((b) => b.type === 'museum' && b.built && !b.off && !this.buildingCorrupted(b));
  },

  /** Belirtilen kanattaki 3 eser de bulundu mu? */
  wingComplete(wing) {
    const w = WINGS[wing], found = this.arch?.found ?? [];
    return !!w && w.items.every((it) => found.includes(it.id));
  },

  /** Kanattan ya da tüm havuzdan henüz bulunmamış bir yadigâr çıkarır. */
  findArtifact(preferredWing = null) {
    const a = (this.arch ??= freshArch());
    const missing = ALL_ARTIFACTS.filter((it) => !a.found.includes(it.id));
    if (!missing.length) return null;
    const pool = preferredWing ? missing.filter((it) => it.wing === preferredWing) : [];
    const list = pool.length ? pool : missing;
    const pick = list[Math.floor(dice(this.seed, this.day * 97 + a.found.length * 31 + this.nextId, 941) * list.length)];
    a.found.push(pick.id);
    const done = this.wingComplete(pick.wing);
    this.say(
      done
        ? `Kadim yadigâr bulundu: ${pick.name}! ${WINGS[pick.wing].name} koleksiyonu tamamlandı!`
        : `Kadim yadigâr bulundu: ${pick.name} (${WINGS[pick.wing].name}).`,
      'good',
      ...this.placeOf('museum'),
    );
    if (done) this.chronicle(`Müzede ${WINGS[pick.wing].name} koleksiyonu tamamlandı.`, 'lore');
    return pick;
  },

  canDigArtifact() {
    if (this.over) return no('Oyun bitti');
    if (!this.hasMuseum()) return no('Arkeoloji kazısı için kurulu bir Müze gerekli');
    const a = (this.arch ??= freshArch());
    if (a.found.length >= ALL_ARTIFACTS.length) return no('Tüm kadim yadigârlar zaten müzede');
    if (this.day - (a.lastDig ?? -9) < ARCHAEOLOGY.digEvery) return no(`Yeni kazı ${a.lastDig + ARCHAEOLOGY.digEvery}. günde açılır`);
    if (this.res.gold < ARCHAEOLOGY.digGold || this.res.food < ARCHAEOLOGY.digFood) return no(`${ARCHAEOLOGY.digGold} altın ve ${ARCHAEOLOGY.digFood} tahıl gerekli`);
    return { ok: true };
  },

  digArtifact() {
    const c = this.canDigArtifact();
    if (!c.ok) return c;
    const a = (this.arch ??= freshArch());
    this.res.gold -= ARCHAEOLOGY.digGold;
    this.res.food -= ARCHAEOLOGY.digFood;
    a.lastDig = this.day;
    const pick = this.findArtifact(a.feature);
    this.emit({ type: 'treasure', x: this.placeOf('museum')[0], y: this.placeOf('museum')[1] });
    return { ok: true, item: pick };
  },

  setMuseumWing(wing) {
    if (!WINGS[wing]) return no('Geçersiz sergi salonu');
    const a = (this.arch ??= freshArch());
    a.feature = wing;
    return { ok: true, wing };
  },

  /** Müze çekicilik katkısı (tourism.js charm() içine bağlanır). */
  museumCharm() {
    if (!this.hasMuseum()) return 0;
    const a = this.arch ?? freshArch();
    const base = a.found.length * ARCHAEOLOGY.charmPerRelic;
    const heroBonus = Math.min(6, (this.fallenHeroes?.length ?? 0) * 2);
    const seaBonus = this.wingComplete('sea') ? 6 : 0;
    const featBonus = a.found.some((id) => WINGS[a.feature]?.items.some((it) => it.id === id)) ? ARCHAEOLOGY.featureCharm : 0;
    return base + heroBonus + seaBonus + featBonus;
  },

  /** Müze araştırma hızı çarpanı (world.js research içine bağlanır). */
  museumLoreFx() {
    if (!this.hasMuseum()) return 1;
    const a = this.arch ?? freshArch();
    const per = a.found.length * ARCHAEOLOGY.lorePerRelic;
    const set = this.wingComplete('dawn') ? ARCHAEOLOGY.dawnSetLore * (a.feature === 'dawn' ? 1.5 : 1) : 0;
    return 1 + per + set;
  },

  /** Müze Kahramanlar Salonu kule hasar çarpanı. */
  museumWarFx() {
    if (!this.hasMuseum() || !this.wingComplete('war')) return 1;
    const a = this.arch ?? freshArch();
    return 1 + ARCHAEOLOGY.warSetDmg * (a.feature === 'war' ? 1.5 : 1);
  },

  /** Sabah: tamamlanan sergi salonlarının sürekli getirileri. */
  archDawn() {
    if (!this.hasMuseum()) return;
    const a = this.arch ?? freshArch();
    if (this.wingComplete('dawn')) this.gain('mana', ARCHAEOLOGY.dawnSetMana * (a.feature === 'dawn' ? 2 : 1));
    if (this.wingComplete('sea')) this.res.gold += ARCHAEOLOGY.seaSetGold * (a.feature === 'sea' ? 2 : 1);
    if (this.wingComplete('war')) this.mood(ARCHAEOLOGY.warSetMood);
  },

  archLines(b) {
    if (!b?.built || b.type !== 'museum') return [];
    const a = this.arch ?? freshArch();
    const out = [];
    out.push(`Sergilenen yadigâr: ${a.found.length}/${ALL_ARTIFACTS.length} · Özel sergi: ${WINGS[a.feature]?.name ?? WINGS.dawn.name}.`);
    out.push(`Müze etkisi: +%${Math.round((this.museumLoreFx() - 1) * 100)} araştırma hızı, +${this.museumCharm()} turizm çekiciliği.`);
    for (const [k, w] of Object.entries(WINGS)) {
      const n = w.items.filter((it) => a.found.includes(it.id)).length;
      if (n === w.items.length) out.push(`${w.name} tamamlandı: ${w.bonus}.`);
    }
    return out;
  },
};
