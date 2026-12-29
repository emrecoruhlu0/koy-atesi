// Ağır Havan (mortar): kör noktalı uzun menzilli dolaylı ateş ve 3 taktik mermi türü (Tahrip, Işık Fişeği, Kükürt Sis). Yöntemler World sınıfına eklenir (world.js sonu).
const no = (reason) => ({ ok: false, reason });

export const MORTAR_SHELLS = {
  he: {
    name: 'Tahrip Güllesi',
    cost: null,
    dmgMult: 1,
    text: 'Geniş alana ağır patlama hasarı indirir, ek malzeme istemez.',
  },
  star: {
    name: 'Işık Mermisi',
    cost: { mana: 2 },
    dmgMult: 0.72,
    flareDur: 8,
    text: 'Atış başına 2 mana ile düştüğü yeri 8 sn aydınlatır: gölgeleri açar ve düşmanı yavaşlatır.',
  },
  brimstone: {
    name: 'Kükürt Mermisi',
    cost: { coal: 1 },
    dmgMult: 1.15,
    burn: 6,
    burnK: 7,
    text: 'Atış başına 1 kömürle zırh kırar, düşmanları 6 sn yakar ve Kül/Siper uyumlarını zayıflatır.',
  },
};

export const Mortar = {
  mortarShellOf(b) {
    return MORTAR_SHELLS[b?.shell] ? b.shell : 'he';
  },

  setMortarShell(b, mode) {
    if (!b || !b.built || b.type !== 'mortar') return no('Yalnızca Ağır Havan için geçerli');
    if (!MORTAR_SHELLS[mode]) return no('Geçersiz havan mermisi');
    b.shell = mode;
    return { ok: true, mode };
  },

  /** Atış anında seçilen mermi malzemesi yetiyorsa harcar, yoksa Tahrip mermisine düşer. */
  mortarPrepare(b) {
    if (b?.type !== 'mortar') return 'he';
    const m = this.mortarShellOf(b);
    const def = MORTAR_SHELLS[m];
    if (!def.cost) return (b._shellNow = 'he');
    for (const [k, n] of Object.entries(def.cost)) {
      if ((this.res[k] ?? 0) < n) return (b._shellNow = 'he');
    }
    for (const [k, n] of Object.entries(def.cost)) this.res[k] -= n;
    return (b._shellNow = m);
  },

  mortarDamageScale(b) {
    if (b?.type !== 'mortar') return 1;
    const m = b._shellNow ?? 'he';
    return MORTAR_SHELLS[m]?.dmgMult ?? 1;
  },

  /** Havan güllesi indiğinde özel mermi etkilerini uygular. */
  onMortarHit(b, target, crowd) {
    if (!b || b.type !== 'mortar' || !target) return;
    const m = b._shellNow ?? 'he';
    const def = MORTAR_SHELLS[m];
    if (m === 'star') {
      (this.flares ??= []).push({ x: target.x, y: target.y, until: this.now + def.flareDur, r: 5 });
      for (const e of crowd ?? []) e.slow = Math.max(e.slow ?? 0, 2.2);
      this.emit({ type: 'cleanse', x: target.x, y: target.y });
    } else if (m === 'brimstone') {
      for (const e of crowd ?? []) {
        e.flanked = true;
        e.cracked = true;
        e.burn = Math.max(e.burn ?? 0, def.burn);
        e.burnK = Math.max(e.burnK ?? 0, def.burnK);
      }
      this.emit({ type: 'blast', x: target.x, y: target.y, radius: 2.2 });
    }
  },

  mortarLines(b) {
    if (!b?.built || b.type !== 'mortar') return [];
    const m = this.mortarShellOf(b), def = MORTAR_SHELLS[m];
    return [
      `Seçili mermi: ${def.name} — ${def.text}`,
      'Kör nokta: 3,5 kareden yakın düşmanlara ateş edemez; önüne sur, hendek ya da kazan kur.',
    ];
  },
};
