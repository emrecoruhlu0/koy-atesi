// Dalga 6: Balmumu mum ışığı, sulak/donan hendekler ve toprak bereketi sinerjisi. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, WATER, MOAT, RIVER, PURIFY } from './data.js';
import { DIRS, rectDist } from './path.js';

const at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const HEARTHCRAFT = {
  waxHoney: 0.4,       // bir balmumu mum dolumunun bal maliyeti
  waxDur: 10,          // saniye boyunca Işık Kulesi manasız da yanık kalır
  wetMoatPace: 0.42,   // sulak hendekte düşman hızı (kuru: 0.6)
  icedMoatPace: 0.85,  // donmuş hendekte düşman hızı (kışın buz kırılmazsa)
  wetMoatCost: 4,      // normal düşman akış maliyeti
  wetDigCost: 14,      // kazıcı (burrower) için sulak hendek maliyeti
  burrowDrown: 6,      // kazıcı sulak hendekte saniyede 6 can kaybeder
  wetFireReach: 3,     // sulak hendek 3 kare içindeki ahşap binalarda yangın atlamasını keser
  fertilePace: 1.15,   // gübre + (arı veya nemli toprak) birleşimi ek %15 tarla hızı
};

export const Hearthcraft = {
  /** Suya ya da sulu arığa değen hendekleri ve bunlara bitişik hendek zincirini suyla doldurur; kışın donar. */
  mapMoats() {
    const moats = new Map();
    for (const b of this.buildings ?? []) if (b.type === 'moat') {
      b.wetMoat = false; b.icedMoat = false;
      if (b.built) moats.set(at(b.x, b.y), b);
    }
    if (!moats.size) return;
    const queue = [], seen = new Set();
    for (const [i, b] of moats) {
      for (const [dx, dy] of DIRS.slice(0, 4)) {
        const x = b.x + dx, y = b.y + dy, j = at(x, y);
        if (!inside(x, y)) continue;
        if (this.terrain[j] === WATER || this.fed?.has(j)) { seen.add(i); queue.push(i); break; }
      }
    }
    const iced = !!this.frozen && !this.iceBreak;
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k], b = moats.get(i);
      if (iced) b.icedMoat = true; else b.wetMoat = true;
      for (const [dx, dy] of DIRS.slice(0, 4)) {
        const x = (i % N) + dx, y = ((i / N) | 0) + dy, j = at(x, y);
        if (inside(x, y) && moats.has(j) && !seen.has(j)) { seen.add(j); queue.push(j); }
      }
    }
  },
  moatAt(e) {
    const b = this.byId.get(this.bmap[Math.floor(e.y) * N + Math.floor(e.x)]);
    return b?.type === 'moat' && b.built ? b : null;
  },
  moatPace(e) {
    const b = this.moatAt(e);
    if (!b) return 1;
    return b.wetMoat ? HEARTHCRAFT.wetMoatPace : b.icedMoat ? HEARTHCRAFT.icedMoatPace : MOAT.pace;
  },
  moatDigCost(i) {
    const b = this.byId.get(this.bmap[i]);
    if (b?.type === 'moat' && b.built && b.wetMoat) return HEARTHCRAFT.wetDigCost;
    return this.siegeCost(i);
  },
  /** Sulak hendek kazıcıları boğar. */
  moatTick(e, dt) {
    if (e.type !== 'burrower') return;
    const b = this.moatAt(e);
    if (b?.wetMoat) e.hp -= HEARTHCRAFT.burrowDrown * dt;
  },
  /** Binanın yakınında donmamış sulak hendek var mı? Yangın sıçramasını keser ve söndürmeyi hızlandırır. */
  moatFireSafe(b) {
    return this.buildings.some((q) => q.type === 'moat' && q.built && q.wetMoat && rectDist(q.x, q.y, b) <= HEARTHCRAFT.wetFireReach);
  },
  /** Manası biten Işık Kulesi balmumu mum (bal) yakarak sönmeden ışığını ve yakın arındırmasını korur. */
  waxKeep(b) {
    if ((b.waxed ?? 0) > this.now) return true;
    if ((this.res.honey ?? 0) >= HEARTHCRAFT.waxHoney) {
      this.res.honey -= HEARTHCRAFT.waxHoney;
      b.waxed = this.now + HEARTHCRAFT.waxDur;
      return true;
    }
    return false;
  },
  /** Tarla/bahçe hem ağıl gübresi hem de arı tozlaşması veya sulak toprak alıyorsa bereket sinerjisi kazanır. */
  fertileSoil(b) {
    return !!(b && b.built && (b.type === 'farm' || b.type === 'garden') && this.manured(b) && (this.buzz(b) || this.dampOf(b) >= RIVER.wet));
  },
  hearthcraftLines(b) {
    if (!b.built) return [];
    const out = [];
    if (b.type === 'moat') {
      if (b.wetMoat) out.push('Su dolu hendek: düşmanları çok yavaşlatır, kazıcıları saptırıp boğar ve yangını tutar.');
      else if (b.icedMoat) out.push('Donmuş hendek: kışın buzu kırmazsan düşman daha kolay geçer.');
      else out.push('Kuru hendek: suya veya arığa bağlarsan su dolar.');
    }
    if (b.type === 'light' && (b.waxed ?? 0) > this.now && this.res.mana < PURIFY.mana) {
      out.push('Balmumu mumla yanıyor: mana yokken ışığı korur ve çevreyi arındırır.');
    }
    if (b.type === 'apiary') {
      out.push('Arıların balmumu, manası biten ışık kulelerini ayakta tutar.');
    }
    if (this.fertileSoil(b)) {
      out.push('Bereketli toprak: gübre ile su veya arı birleşti, ürün %15 daha hızlı.');
    }
    return out;
  },
};
