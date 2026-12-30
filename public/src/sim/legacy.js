// Göç Mirası ve Kurucu Yadigârları: her yeni köy 1–3. günlerde 4 Kurucu Yadigârından birini seçer; göç kafilesiyle yeni topraklara taşınan köyler önceki yadigârlarını koruyup üstüne yenisini ekler. Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const LEGACY_MAX_DAY = 3;

export const HEIRLOOMS = {
  ember: {
    name: 'Eski Ocak Közü',
    desc: 'Hemen +25 odun ve +20 taş verir; tüm inşaatlar kalıcı +%10 hızlanır.',
    gift: { wood: 25, stone: 20 },
  },
  codex: {
    name: 'Gezgin Kütüphanesi',
    desc: 'Hemen +20 mana verir; tüm buluş araştırmaları kalıcı +%12 hızlanır.',
    gift: { mana: 20 },
  },
  oathblade: {
    name: 'Demir Yemin Kılıcı',
    desc: 'Hemen +10 demir verir; bekçiler kalıcı +%12 can ve +%8 saldırı gücü kazanır.',
    gift: { iron: 10 },
  },
  seedpouch: {
    name: 'Bereket Kesesi',
    desc: 'Hemen +25 tahıl ve +10 sebze verir; tarla ve bahçeler kalıcı +%12 hızlanır.',
    gift: { food: 25, veg: 10 },
  },
};

export const freshLegacy = (inherited = []) => ({
  picked: [...new Set(inherited.filter((k) => HEIRLOOMS[k]))],
  chosenHere: false,
});

export const Legacy = {
  hasHeirloom(id) {
    return (this.legacy?.picked ?? []).includes(id);
  },

  canChooseLegacy(id) {
    if (this.over) return no('Oyun bitti');
    if (!HEIRLOOMS[id]) return no('Geçersiz yadigâr');
    const lg = this.legacy ?? freshLegacy();
    if (lg.chosenHere) return no('Bu köyün kurucu yadigârı zaten seçildi');
    if (this.day > LEGACY_MAX_DAY) return no(`Kurucu yadigârı ilk ${LEGACY_MAX_DAY} gün içinde seçilir`);
    if (lg.picked.includes(id)) return no('Bu yadigâr eski köyden zaten taşındı');
    return { ok: true, def: HEIRLOOMS[id] };
  },

  chooseLegacy(id) {
    const c = this.canChooseLegacy(id);
    if (!c.ok) return c;
    const lg = (this.legacy ??= freshLegacy());
    lg.picked.push(id);
    lg.chosenHere = true;
    for (const [k, n] of Object.entries(c.def.gift)) this.gain(k, n);
    this.mood(4);
    const cx = this.center?.x ?? 32, cy = this.center?.y ?? 32;
    this.emit({ type: 'treasure', x: cx + 1.5, y: cy + 1.5 });
    this.chronicle(`Kurucu yadigârı benimsendi: ${c.def.name}.`, 'mood');
    this.say(`Kurucu Yadigârı: ${c.def.name}! ${c.def.desc}`, 'good', cx, cy);
    return { ok: true, id };
  },

  legacyWorkFx(kind) {
    return kind === 'build' && this.hasHeirloom('ember') ? 1.1 : 1;
  },

  legacyLoreFx() {
    return this.hasHeirloom('codex') ? 1.12 : 1;
  },

  legacyGuardHpFx() {
    return this.hasHeirloom('oathblade') ? 1.12 : 1;
  },

  legacyGuardDpsFx() {
    return this.hasHeirloom('oathblade') ? 1.08 : 1;
  },

  legacyFarmFx() {
    return this.hasHeirloom('seedpouch') ? 1.12 : 1;
  },

  legacyLines(b) {
    if (!b?.built || b.type !== 'center') return [];
    const lg = this.legacy ?? freshLegacy();
    const out = [];
    if (lg.picked.length) {
      out.push(`Kurucu Yadigârları: ${lg.picked.map((k) => HEIRLOOMS[k].name).join(', ')}.`);
    } else if (this.day <= LEGACY_MAX_DAY) {
      out.push('İlk 3 gün içinde bu köye kalıcı bir Kurucu Yadigârı seçebilirsin.');
    }
    return out;
  },
};
