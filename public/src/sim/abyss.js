// Dalga 9: Yerin Dibi Cilt II — jeotermal buhar çatlakları, kristal mağaralar ve galeri demir kapısı. Yöntemler World sınıfına eklenir (world.js sonu).
import { rectDist } from './path.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });

export const ABYSS = {
  geoDepth: 8,           // galeride bu derinlikten sonra gizli odalar açılabilir
  geoChance: 0.35,       // jeotermal buhar çatlağı olasılığı
  grottoChance: 0.3,     // kristal mağara olasılığı
  geoReach: 12,          // buhar makinesi / kazan yakıtsız çalışma menzili
  grottoMana: 6,         // kristal mağara günlük mana üretimi
  grottoGemChance: 0.25, // kristal mağara günlük mücevher olasılığı
  gateCost: { wood: 12, iron: 6 },
};

export const Abyss = {
  /** Yeni açılan galeri karesi derindeyse jeotermal buhar çatlağı ya da kristal mağara çıkabilir. */
  abyssCheck(b, f, i, force = null) {
    const dist = this.treeOf(f).dist[i] ?? 0;
    if (!force && dist < ABYSS.geoDepth) return null;
    if (!b.geothermal && (force === 'geo' || (!force && dice(this.seed, b.id * 97 + i, 971) < ABYSS.geoChance))) {
      b.geothermal = i;
      this.say('Madenin derininde Jeotermal Buhar Çatlağı açıldı! Yakındaki buhar makineleri ve kazanlar yakıtsız çalışır.', 'good', b.x, b.y);
      this.chronicle('Derin galeride jeotermal buhar çatlağı keşfedildi.', 'build');
      this.emit({ type: 'treasure', x: b.x + 1, y: b.y + 1 });
      return 'geo';
    }
    if (!b.grotto && (force === 'grotto' || (!force && dice(this.seed, b.id * 113 + i, 972) < ABYSS.grottoChance))) {
      b.grotto = i;
      this.gain('mana', 10);
      this.gain('gem', 1);
      this.say('Madenin dibinde parıldayan bir Kristal Mağara bulundu! Her sabah mana ve arada mücevher verir.', 'good', b.x, b.y);
      this.chronicle('Yerin altında kristal mağara bulundu.', 'lore');
      this.emit({ type: 'mana', x: b.x + 1, y: b.y + 1 });
      return 'grotto';
    }
    return null;
  },
  /** Yakında jeotermal buhar çatlağı açılmış çalışan bir ocak var mı? */
  geoSteam(b) {
    return this.buildings.some((m) => m.built && m.geothermal !== undefined && !this.buildingCorrupted(m) && rectDist(m.x, m.y, b) <= ABYSS.geoReach);
  },
  /** Galeri girişine demir kapı: kazıcı baskınlarını yarı yarıya azaltır ve madencileri korur. */
  canFitGate(b) {
    if (!b?.built || !b.floors) return no('Ocak hazır değil');
    if (b.mineGate) return no('Zaten var');
    for (const [k, n] of Object.entries(ABYSS.gateCost)) if ((this.res[k] ?? 0) < n) return no('Malzeme yetmiyor');
    return { ok: true, cost: ABYSS.gateCost };
  },
  fitGate(b) {
    const c = this.canFitGate(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(ABYSS.gateCost)) this.res[k] -= n;
    b.mineGate = true;
    this.say('Galeri ağzına demir kapı takıldı: yer altı kazıcılarına karşı güçlü koruma sağlar.', 'good', b.x, b.y);
    return c;
  },
  abyssDawn() {
    for (const b of this.buildings) if (b.built && b.grotto !== undefined && !this.buildingCorrupted(b)) {
      this.gain('mana', ABYSS.grottoMana);
      if (dice(this.seed, this.day * 59 + b.id, 973) < ABYSS.grottoGemChance) this.gain('gem', 1);
    }
  },
  abyssLines(b) {
    const out = [];
    if (b.geothermal !== undefined) out.push(`Jeotermal buhar çatlağı açık: ${ABYSS.geoReach} kare içindeki buhar makineleri ve kazanlar yakıtsız, dumansız çalışır.`);
    if (b.grotto !== undefined) out.push(`Kristal mağara bulundu: her sabah +${ABYSS.grottoMana} mana ve arada mücevher verir.`);
    if (b.mineGate) out.push('Galeri demir kapısı takılı: yer altı kazıcıları zayıflar.');
    return out;
  },
};
