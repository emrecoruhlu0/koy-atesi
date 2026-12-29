// Modern Çağ Büyük Bilim Projeleri: Araştırma Enstitüsü (institute) üzerinden kalıcı uygarlık harikaları. Yöntemler World sınıfına eklenir (world.js sonu).
import { MODERN } from './data.js';

const no = (reason) => ({ ok: false, reason });

export const MEGAPROJECTS = {
  sunshield: {
    name: 'Güneş Kalkanı Ağı',
    cost: { iron: 30, gem: 2, mana: 120, gold: 160 },
    text: 'Karanlığın yayılma hızını kalıcı olarak yarıya indirir.',
  },
  climatedome: {
    name: 'İklim Kubbesi',
    cost: { block: 60, iron: 25, coal: 25, gold: 180 },
    text: 'Kışın ısınma odunu ihtiyacını sıfırlar; tipide yürüme yavaşlamasını ve hava gemisi yasağını kaldırır.',
  },
  stararray: {
    name: 'Yıldız Dizisi',
    cost: { iron: 30, gem: 3, mana: 140, gold: 200 },
    text: 'Her sabah +15 altın ve +12 mana sağlar; araştırmayı +%15, tüm işleri +%10 hızlandırır.',
  },
};

export const MEGA_FX = {
  instituteLore: 1.15,
  starLore: 1.15,
  starWork: 1.1,
  starGold: 15,
  starMana: 12,
  spreadScale: 0.5,
  doneMood: 6,
};

export const freshMega = () => ({ built: [] });

export const Megaprojects = {
  hasInstitute() {
    return this.buildings.some((b) => b.type === 'institute' && b.built && !b.off && (b.pw ?? 0) >= MODERN.lit && !this.buildingCorrupted(b));
  },

  hasMega(id) {
    return (this.mega?.built ?? []).includes(id);
  },

  canBuildMega(id) {
    if (this.over) return no('Oyun bitti');
    const p = MEGAPROJECTS[id];
    if (!p) return no('Bilinmeyen büyük proje');
    if (this.hasMega(id)) return no(`${p.name} zaten tamamlandı`);
    const inst = this.buildings.find((b) => b.type === 'institute' && b.built);
    if (!inst) return no('Araştırma Enstitüsü gerekli');
    if (!this.hasInstitute()) return no('Araştırma Enstitüsüne elektrik gerekli');
    for (const [k, n] of Object.entries(p.cost)) {
      if ((this.res[k] ?? 0) < n) return no('Büyük proje için malzeme yetersiz');
    }
    return { ok: true };
  },

  buildMega(id) {
    const c = this.canBuildMega(id);
    if (!c.ok) return c;
    const p = MEGAPROJECTS[id];
    for (const [k, n] of Object.entries(p.cost)) this.res[k] -= n;
    const m = (this.mega ??= freshMega());
    m.built.push(id);
    this.mood(MEGA_FX.doneMood);
    this.chronicle?.(`Büyük Bilim Projesi tamamlandı: ${p.name}.`, 'lore');
    this.emit({ type: 'age', x: this.placeOf('institute')[0], y: this.placeOf('institute')[1] });
    this.say(`${p.name} devreye alındı! ${p.text}`, 'good', ...this.placeOf('institute'));
    return { ok: true, id };
  },

  megaSpreadFx() {
    return this.hasMega('sunshield') ? MEGA_FX.spreadScale : 1;
  },

  hasClimateDome() {
    return this.hasMega('climatedome');
  },

  megaLoreFx() {
    return (this.hasInstitute() ? MEGA_FX.instituteLore : 1) * (this.hasMega('stararray') ? MEGA_FX.starLore : 1);
  },

  megaWorkFx() {
    return this.hasMega('stararray') ? MEGA_FX.starWork : 1;
  },

  megaDawn() {
    if (!this.hasMega('stararray')) return;
    this.res.gold = (this.res.gold ?? 0) + MEGA_FX.starGold;
    this.gain('mana', MEGA_FX.starMana);
  },

  megaLines(b) {
    if (!b?.built || b.type !== 'institute') return [];
    const lines = [];
    if ((b.pw ?? 0) < MODERN.lit) lines.push('Elektrik kesik: Enstitü projeleri ve +%15 araştırma durdu.');
    else lines.push('Elektrik bağlı: araştırma +%15 hızlandı.');
    const done = (this.mega?.built ?? []).map((id) => MEGAPROJECTS[id]?.name).filter(Boolean);
    lines.push(done.length
      ? `Tamamlanan büyük projeler (${done.length}/3): ${done.join(', ')}.`
      : 'Henüz tamamlanan büyük bilim projesi yok (0/3).');
    return lines;
  },
};
