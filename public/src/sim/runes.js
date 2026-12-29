// Dalga 17: Rün Dikilitaşı ve Rün Bağı Rezonansı. Yöntemler World sınıfına eklenir (world.js sonu).
import { rectDist } from './path.js';

export const RUNE_CFG = {
  reach: 6,
  linkReach: 8,
  emberDmg: 0.18,
  bloomCrop: 0.2,
  aegisGuard: 0.2,
  galePace: 0.14,
  galeWork: 0.15,
  linkBoost: 0.25,
  linkMana: 4,
  mageCool: 0.75,
};

export const RUNES = {
  ember: { name: 'Alev Rünü', color: '#ff8a3d', text: 'Çevredeki kulelere +%18 hasar verir ve kışın yakın evlerin odun giderini hafifletir.' },
  bloom: { name: 'Bereket Rünü', color: '#6ee07a', text: 'Çevredeki tarla ve bahçeleri %20 hızlandırır.' },
  aegis: { name: 'Kalkan Rünü', color: '#68b6ff', text: 'Çevredeki binaların aldığı hasarı %20 azaltır ve büyü taşkınını yatıştırır.' },
  gale: { name: 'Yel Rünü', color: '#d896ff', text: 'Çevredeki köylüleri %14, atölyeleri %15 hızlandırır.' },
};

const activeStones = (w) => w.buildings.filter((b) => b.type === 'runestone' && b.built && !w.buildingCorrupted(b));

export const Runes = {
  runeOf(b) { return b?.rune && RUNES[b.rune] ? b.rune : 'ember'; },
  setRune(b, id) {
    if (!b || b.type !== 'runestone' || !b.built || !RUNES[id]) return { ok: false, reason: 'Rün değiştirilemez' };
    b.rune = id;
    this.emit({ type: 'spellcast', x: b.x + 0.5, y: b.y + 0.5, radius: 2 });
    return { ok: true };
  },
  /** Birbirine 8 kare mesafede ve farklı rün taşıyan dikilitaş çiftleri Rün Bağı kurar. */
  runeLinks() {
    const list = activeStones(this), out = [];
    for (let i = 0; i < list.length; i++) {
      for (let j = i + 1; j < list.length; j++) {
        const a = list[i], b = list[j];
        if (this.runeOf(a) !== this.runeOf(b) && Math.hypot(a.x - b.x, a.y - b.y) <= RUNE_CFG.linkReach) out.push([a, b]);
      }
    }
    return out;
  },
  isRuneLinked(b) {
    if (!b || b.type !== 'runestone' || !b.built || this.buildingCorrupted(b)) return false;
    return activeStones(this).some((o) => o !== b && this.runeOf(o) !== this.runeOf(b) && Math.hypot(o.x - b.x, o.y - b.y) <= RUNE_CFG.linkReach);
  },
  runePower(b) {
    return (1 + ((b.lv ?? 1) - 1) * 0.15) * (this.isRuneLinked(b) ? 1 + RUNE_CFG.linkBoost : 1) * (this.boon?.('runesmith') ?? 1);
  },
  runeMax(kind, x, y) {
    let best = 0;
    for (const s of activeStones(this)) {
      if (this.runeOf(s) !== kind) continue;
      const reach = RUNE_CFG.reach + ((s.lv ?? 1) - 1);
      if (Math.hypot(s.x + 0.5 - x, s.y + 0.5 - y) <= reach) best = Math.max(best, this.runePower(s));
    }
    return best;
  },
  runeDmgAt(b) {
    if (!b) return 1;
    const p = this.runeMax('ember', b.x + b.w / 2, b.y + b.h / 2);
    return p ? 1 + RUNE_CFG.emberDmg * p : 1;
  },
  runeCropAt(b) {
    if (!b) return 1;
    const p = this.runeMax('bloom', b.x + b.w / 2, b.y + b.h / 2);
    return p ? 1 + RUNE_CFG.bloomCrop * p : 1;
  },
  runeShieldAt(b) {
    if (!b) return 1;
    const p = this.runeMax('aegis', b.x + b.w / 2, b.y + b.h / 2);
    return p ? Math.max(0.55, 1 - RUNE_CFG.aegisGuard * p) : 1;
  },
  runePaceAt(v) {
    if (!v) return 1;
    const p = this.runeMax('gale', v.x, v.y);
    return p ? 1 + RUNE_CFG.galePace * p : 1;
  },
  runeWorkAt(b) {
    if (!b) return 1;
    const p = this.runeMax('gale', b.x + b.w / 2, b.y + b.h / 2);
    return p ? 1 + RUNE_CFG.galeWork * p : 1;
  },
  /** Alev Rünü yakınındaki evlerin kışlık odun giderini azaltır. */
  runeWarmth() {
    let n = 0;
    for (const h of this.buildings) {
      if (!h.built || !this.homes?.includes(h)) continue;
      if (this.runeMax('ember', h.x + h.w / 2, h.y + h.h / 2) > 0) n += 2;
    }
    return n;
  },
  /** Büyücü Kulesi bir Rün Dikilitaşına 6 kare yakınsa büyücü %25 hızlı dinlenir. */
  runeMageCool() {
    const stones = activeStones(this);
    if (!stones.length) return 1;
    const near = this.buildings.some((b) => b.type === 'magetower' && b.built && stones.some((s) => rectDist(s.x, s.y, b) <= RUNE_CFG.reach));
    return near ? RUNE_CFG.mageCool : 1;
  },
  runesDawn() {
    const links = this.runeLinks();
    if (links.length) this.gain('mana', links.length * RUNE_CFG.linkMana);
    if (activeStones(this).some((s) => this.runeOf(s) === 'aegis') && this.strain > 0) this.strain = Math.max(0, this.strain - 2);
  },
  runeLines(b) {
    if (!b?.built || b.type !== 'runestone') return [];
    const id = this.runeOf(b), d = RUNES[id], reach = RUNE_CFG.reach + ((b.lv ?? 1) - 1);
    const lines = [`Aktif rün: ${d.name} (${reach} kare menzil).`, d.text];
    if (this.isRuneLinked(b)) lines.push(`Rün Bağı aktif: etki +%25 güçlendi ve her sabah +${RUNE_CFG.linkMana} mana üretir.`);
    else lines.push('8 kare içine farklı bir Rün Dikilitaşı dikersen aralarında Rün Bağı kurulur.');
    return lines;
  },
};
