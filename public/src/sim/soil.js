// Toprak Yorgunluğu, Ekim Nöbeti ve Kompost/Kül Döngüsü: canlı tarla bereketi, otomatik/elle nöbet, baklagil yem sinerjisi ve çöp kompostu. Yöntemler World sınıfına eklenir (world.js sonu).
import { N } from './data.js';
import { rectDist } from './path.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;

export const SOIL = {
  base: 100,
  min: 35,
  max: 120,
  drain: 7,          // yoğun tahılda günlük toprak yorgunluğu
  cloverGain: 12,    // baklagil/yonca günlük onarım
  fallowGain: 18,    // nadas günlük onarım
  grazeBonus: 10,    // yakın koyun/sığır ağılı nadası hızlandırır
  ashBonus: 18,      // arındırılmış karanlık külü bereketi
  compostGain: 10,   // şehir kompostu tarla başına onarım
  compostUse: 4,     // tarla başına harcanan kompost
  autoLow: 58,       // otomatik nöbet bu eşiğin altında baklagile geçer
  autoHigh: 88,      // bu eşiğe dönünce yeniden tahıla geçer
  cloverCut: 0.25,   // baklagil tarlası yakın ağıl yemini %25 azaltır
  cloverMaxCut: 0.45,
  cloverReach: 10,
};

export const SOIL_MODES = {
  auto: { name: 'Otomatik', text: 'Toprak yorulunca kendiliğinden baklagile döner, toparlanınca tahıla geçer.' },
  grain: { name: 'Yoğun Tahıl', text: 'Toprağı zorlayarak durmadan tahıl verir; verim zamanla düşebilir.' },
  clover: { name: 'Baklagil', text: 'Az tahıl verir ama toprağı onarır ve yakın ağılların yem giderini %25 azaltır.' },
  fallow: { name: 'Nadas', text: 'Tarla dinlenip hızla toparlanır; yanında ağıl varsa iki kat hızlı yenilenir.' },
};

export const Soil = {
  /** Tarlanın canlı toprak gücü (35..120; yeni tarlada 100). */
  soilFert(b) {
    if (!b || b.type !== 'farm') return SOIL.base;
    return Math.max(SOIL.min, Math.min(SOIL.max, b.fert ?? SOIL.base));
  },

  /** Tarlanın seçili ekim kipi ('auto' | 'grain' | 'clover' | 'fallow'). */
  soilMode(b) {
    return b?.rot && SOIL_MODES[b.rot] ? b.rot : 'auto';
  },

  /** Tarlanın o gün gerçekten uyguladığı evre ('grain' | 'clover' | 'fallow'). */
  soilPhase(b) {
    if (!b || b.type !== 'farm') return 'grain';
    const m = this.soilMode(b);
    if (m !== 'auto') return m;
    return b.autoClover ? 'clover' : 'grain';
  },

  /** Tarla şu an nadasa bırakıldığı için hasat edilmiyor mu? */
  soilResting(b) {
    return !!b && b.type === 'farm' && this.soilPhase(b) === 'fallow';
  },

  /** Oyuncu tarlanın ekim nöbeti kipini değiştirir. */
  setSoilMode(b, mode) {
    if (!b || b.type !== 'farm' || !b.built || !SOIL_MODES[mode]) return no('Ekim nöbeti değiştirilemez');
    b.rot = mode;
    if (mode !== 'auto') delete b.autoClover;
    return { ok: true, mode };
  },

  /** Toprak gücü ve ekim evresine göre tarla hız çarpanı (100 puanda 1.0). */
  soilPaceFx(b) {
    if (!b || b.type !== 'farm') return 1;
    const phase = this.soilPhase(b);
    if (phase === 'fallow') return 0.2;
    const fert = this.soilFert(b);
    const fertK = fert >= 100 ? 1 + (fert - 100) * 0.01 : 0.55 + ((fert - SOIL.min) / (100 - SOIL.min)) * 0.45;
    return fertK * (phase === 'clover' ? 0.55 : 1);
  },

  /** Yakındaki baklagil/yonca tarlalarının ağıl yemini azaltma çarpanı (0.55..1). */
  cloverFodderFx(pen) {
    if (!pen || pen.type !== 'pen') return 1;
    let cut = 0;
    for (const b of this.buildings) {
      if (b.type === 'farm' && b.built && !this.buildingCorrupted(b) && this.soilPhase(b) === 'clover' && rectDist(pen.x, pen.y, b) <= SOIL.cloverReach) {
        cut += SOIL.cloverCut;
      }
    }
    return 1 - Math.min(SOIL.cloverMaxCut, cut);
  },

  /** Karanlık arındırılınca kareye geçici Kara Kül bereketi yazar. */
  markAshTile(i) {
    if (!this.ashTiles) this.ashTiles = {};
    this.ashTiles[i] = this.day + 6;
  },

  /** Temizlik Ocağının topladığı çöpten şehir kompostu üretir. */
  addCompost(trashAmount) {
    if (!(trashAmount > 0)) return;
    this.compost = Math.min(120, (this.compost ?? 0) + Math.round(trashAmount * 0.5));
  },

  /** Sabah: tarla toprak gücü güncellenir, sel alüvyonu/kül/kompost işler, otomatik nöbet karar verir. */
  soilDawn() {
    // Süresi dolan kül karelerini temizle
    if (this.ashTiles) {
      for (const k of Object.keys(this.ashTiles)) if (this.ashTiles[k] < this.day) delete this.ashTiles[k];
    }
    const rotTech = this.knows('rotation');
    for (const b of this.buildings) {
      if (b.type !== 'farm' || !b.built) continue;
      let fert = this.soilFert(b);
      const phase = this.soilPhase(b);
      // Sel alüvyonu toprağı coşturur
      if (b.silt > this.day) fert = Math.max(fert, SOIL.max);
      // Arındırılmış karanlık külü üstündeki tarla bereket kazanır
      if (this.ashTiles) {
        let hitAsh = false;
        for (let dy = 0; dy < b.h && !hitAsh; dy++) for (let dx = 0; dx < b.w && !hitAsh; dx++) {
          const idx = at(b.x + dx, b.y + dy);
          if (this.ashTiles[idx] >= this.day) { delete this.ashTiles[idx]; hitAsh = true; }
        }
        if (hitAsh) fert = Math.min(SOIL.max, fert + SOIL.ashBonus);
      }
      if (phase === 'grain') {
        const manured = this.manured(b);
        const drain = SOIL.drain * (manured ? 0.5 : 1) * (rotTech ? 0.65 : 1);
        fert -= drain;
        // Yakında fırın ya da kömürcü varsa odun külü az da olsa besler
        if (this.buildings.some((q) => q.built && (q.type === 'bakery' || q.type === 'charcoal') && rectDist(b.x, b.y, q) <= 10)) fert += 3;
      } else if (phase === 'clover') {
        fert += SOIL.cloverGain * (rotTech ? 1.3 : 1);
      } else if (phase === 'fallow') {
        const grazed = this.buildings.some((p) => p.type === 'pen' && p.built && p.herd > 0 && p.animal !== 'hen' && rectDist(b.x, b.y, p) <= 7);
        fert += SOIL.fallowGain + (grazed ? SOIL.grazeBonus : 0);
      }
      // Şehir kompostu yorgun tarlaları besler
      if (fert < 100 && (this.compost ?? 0) >= SOIL.compostUse) {
        this.compost -= SOIL.compostUse;
        fert = Math.min(SOIL.max, fert + SOIL.compostGain);
      }
      b.fert = Math.round(Math.max(SOIL.min, Math.min(SOIL.max, fert)));
      // Otomatik nöbet anahtarı
      if (this.soilMode(b) === 'auto') {
        if (!b.autoClover && b.fert < SOIL.autoLow) b.autoClover = true;
        else if (b.autoClover && b.fert >= SOIL.autoHigh) delete b.autoClover;
      }
    }
  },

  /** Harita katmanı (LAYERS.soil): [-1, 1] toprak bereketi ve yorgunluğu. */
  soilLayer() {
    const out = new Float32Array(N * N);
    for (let i = 0; i < N * N; i++) {
      if (this.corrupt[i]) { out[i] = -0.75; continue; }
      if (this.damp?.[i] > 0) out[i] = Math.min(0.45, (this.damp[i] / 5) * 0.45);
    }
    if (this.ashTiles) {
      for (const [k, exp] of Object.entries(this.ashTiles)) {
        const idx = Number(k);
        if (exp >= this.day && idx >= 0 && idx < N * N && !this.corrupt[idx]) out[idx] = Math.max(out[idx], 0.6);
      }
    }
    for (const b of this.buildings) {
      if (!b.built) continue;
      if (b.type === 'pen' && b.herd > 0) {
        this.eachTile(b.x + 1, b.y + 1, 4, (i) => { if (!this.corrupt[i]) out[i] = Math.max(out[i], 0.4); });
      } else if (b.type === 'farm') {
        const f = this.soilFert(b);
        const val = f >= 80 ? 0.35 + ((f - 80) / 40) * 0.65 : -0.35 - ((80 - f) / 45) * 0.65;
        for (let dy = 0; dy < b.h; dy++) for (let dx = 0; dx < b.w; dx++) out[at(b.x + dx, b.y + dy)] = Math.max(-1, Math.min(1, val));
      }
    }
    return out;
  },
};
