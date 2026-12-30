// Nehir Mühendisliği: Baraj hidroelektrik türbini ve kontrollü vadi sulaması. Yöntemler World sınıfına eklenir (world.js sonu).
import { DAM } from './data.js';
import { rectDist } from './path.js';
import { SOIL } from './soil.js';

const no = (reason) => ({ ok: false, reason });

export const HYDRO = {
  turbineCost: { iron: 16, plank: 20, gold: 30 },
  make: 22,
  flowBoost: 0.25,
  irrigateMin: 40,
  irrigateUse: 25,
  irrigateReach: 16,
  irrigateDur: 90,
  irrigateFert: 8,
  irrigateCd: 3,
};

export const freshHydro = () => ({ turbines: 0, lastIrrigate: -9, irrigations: 0 });

export const Hydro = {
  /** Baraja hidroelektrik türbin takılabilir mi? */
  canFitHydro(b) {
    if (!b || b.type !== 'dam' || !b.built) return no('Hazır baraj gerekli');
    if (b.hydro) return no('Bu barajda zaten türbin var');
    for (const [k, n] of Object.entries(HYDRO.turbineCost)) {
      if ((this.res[k] ?? 0) < n) return no('Demir, tahta veya altın yetersiz');
    }
    return { ok: true, cost: HYDRO.turbineCost };
  },

  /** Baraja kalıcı hidroelektrik türbin kurar: güç hattına temiz elektrik verir ve nehir değirmenlerini hızlandırır. */
  fitHydroTurbine(b) {
    const c = this.canFitHydro(b);
    if (!c.ok) return c;
    for (const [k, n] of Object.entries(HYDRO.turbineCost)) this.res[k] -= n;
    b.hydro = true;
    this.hydro ??= freshHydro();
    this.hydro.turbines = (this.hydro.turbines ?? 0) + 1;
    this.netCache = null;
    this.emit({ type: 'spark', x: b.x + 1, y: b.y + 1 });
    this.say('Baraja hidroelektrik türbin kuruldu: nehir gücüyle temiz elektrik üretiyor.', 'good', b.x + 1, b.y + 1);
    return { ok: true };
  },

  /** Yukarıdaki türbinli barajların nehir aşağısındaki değirmen akışına ek katkısı. */
  hydroFlowBonus(k) {
    return this.buildings.some((b) => b.type === 'dam' && b.built && b.hydro && ((b.level ?? 0) >= 15 || b.open) && k >= this.damRow(b) && k - this.damRow(b) <= DAM.below) ? HYDRO.flowBoost : 0;
  },

  /** Baraj göletinden vadi sulaması yapılabilir mi? */
  canIrrigateValley(b) {
    if (!b || b.type !== 'dam' || !b.built) return no('Hazır baraj gerekli');
    this.hydro ??= freshHydro();
    if (this.day - (this.hydro.lastIrrigate ?? -9) < HYDRO.irrigateCd) return no('Sulama kanalları henüz dinleniyor');
    if ((b.level ?? 0) < HYDRO.irrigateMin) return no(`Sulama için gölet en az %${HYDRO.irrigateMin} dolu olmalı`);
    const farms = this.buildings.filter((o) => (o.type === 'farm' || o.type === 'garden') && o.built && !this.buildingCorrupted(o) && rectDist(b.x, b.y, o) <= HYDRO.irrigateReach);
    if (!farms.length) return no('16 kare içinde tarla ya da bahçe yok');
    return { ok: true, farms };
  },

  /** Gölet suyunun bir kısmıyla çevredeki tarla ve bahçeleri sular, toprağa alüvyon bereketi verir. */
  irrigateValley(b) {
    const c = this.canIrrigateValley(b);
    if (!c.ok) return c;
    b.level = Math.max(0, (b.level ?? 0) - HYDRO.irrigateUse);
    this.hydro.lastIrrigate = this.day;
    this.hydro.irrigations = (this.hydro.irrigations ?? 0) + 1;
    for (const f of c.farms) {
      f.wet = Math.max(f.wet ?? 0, this.now + HYDRO.irrigateDur);
      f.wetK = Math.max(f.wetK ?? 0, 0.35);
      if (f.type === 'farm') f.fert = Math.min(SOIL.max, (f.fert ?? SOIL.base) + HYDRO.irrigateFert);
    }
    this.emit({ type: 'surge', x: b.x + 1, y: b.y + 1 });
    this.say(`Baraj kapaklarından vadi sulandı: ${c.farms.length} tarla ve bahçe taze su ve bereket aldı.`, 'good', b.x + 1, b.y + 1);
    return { ok: true, count: c.farms.length };
  },
};
