// Sivil Mühendislik: Su Kemeri (aqueduct), Tepe Teras Tarımı ve Maden/Taş Ocağı Barut Patlatması. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, WATER, STONE, RIVER, PIT } from './data.js';
import { DIRS, rectDist } from './path.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason });
const at = (x, y) => y * N + x;
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;

export const TERRACE = {
  aquaMaxHops: 18,      // su kemeri zincir uzunluğu
  aquaReach: 4,         // su kemerinin etrafını sulama yarıçapı (tepeler dahil!)
  terraceStone: 12,
  terraceWood: 8,
  terracePace: 1.22,    // +%22 tarım hızı
  blastCoal: 8,
  blastSulfur: 4,
  blastAltCoal: 12,
  blastAltGold: 10,
  blastEvery: 2,        // aynı ocakta 2 günde bir patlatma
  blastRisk: 0.25,      // demir kapı veya derin maden yoksa göçük riski
  blastBoost: 1.25,     // patlatma sonrası 2 gün +%25 kazı hızı
};

export const Terrace = {
  /** Suya, baraja, beslenen arığa ya da kuyuya bağlı Su Kemerlerini işaretler ve su karelerini döndürür. */
  mapAqueducts() {
    const aquas = new Map();
    for (const b of this.buildings ?? []) if (b.type === 'aqueduct') {
      b.aquaFed = false;
      if (b.built && !this.buildingCorrupted(b)) aquas.set(at(b.x, b.y), b);
    }
    if (!aquas.size) return [];
    const queue = [], hops = new Map();
    const isSource = (x, y) => {
      if (!inside(x, y)) return false;
      const i = at(x, y);
      if (this.terrain[i] === WATER && !(this.atSea && this.open?.[i])) return true;
      if (this.fed?.has(i)) return true;
      const q = this.bmap[i] && this.byId.get(this.bmap[i]);
      return !!(q && q.built && (q.type === 'dam' || q.type === 'well' || q.type === 'watertower'));
    };
    for (const [i, b] of aquas) {
      let ok = false;
      for (const [dx, dy] of DIRS.slice(0, 4)) if (isSource(b.x + dx, b.y + dy)) { ok = true; break; }
      if (ok) { hops.set(i, 0); queue.push(i); }
    }
    const fedTiles = [];
    for (let k = 0; k < queue.length; k++) {
      const i = queue[k], h = hops.get(i), b = aquas.get(i);
      b.aquaFed = true;
      fedTiles.push(i);
      if (h >= TERRACE.aquaMaxHops) continue;
      for (const [dx, dy] of DIRS.slice(0, 4)) {
        const x = (i % N) + dx, y = ((i / N) | 0) + dy, j = at(x, y);
        if (inside(x, y) && aquas.has(j) && !hops.has(j)) { hops.set(j, h + 1); queue.push(j); }
      }
    }
    // Beslenen su kemerleri tepedeki (hill===1) kareleri bile sulayabilir!
    for (const i of fedTiles) {
      const ax = i % N, ay = (i / N) | 0;
      this.eachTile(ax, ay, TERRACE.aquaReach, (j, tx, ty) => {
        if (this.terrain[j] < STONE) {
          const dist = Math.hypot(tx - ax, ty - ay);
          const v = Math.max(1, Math.round(RIVER.reach * (1 - dist / (TERRACE.aquaReach + 1))));
          if ((this.damp[j] ?? 0) < v) this.damp[j] = v;
        }
      });
    }
    return fedTiles;
  },

  /** Tarla/bahçe beslenen bir su kemerinin menzilinde mi? (kuraklıktan korur) */
  aquaIrrigated(b) {
    if (!b) return false;
    return this.buildings.some((q) => q.type === 'aqueduct' && q.built && q.aquaFed && rectDist(q.x, q.y, b) <= TERRACE.aquaReach);
  },

  // ---------- Tepe Teras Tarımı ----------
  onHill(b) {
    return !!(b && this.hill?.[at(b.x, b.y)] === 1);
  },

  canTerraceField(b) {
    if (this.over) return no('Oyun bitti');
    if (!b || !b.built || (b.type !== 'farm' && b.type !== 'garden')) return no('Yalnızca kurulu tarla veya bahçe teraslanabilir');
    if (b.terraced) return no('Bu alan zaten teraslanmış');
    if (!this.onHill(b)) return no('Teras tarımı yalnızca tepedeki tarla ve bahçelerde yapılır');
    if (this.res.stone < TERRACE.terraceStone || this.res.wood < TERRACE.terraceWood) return no(`${TERRACE.terraceStone} taş ve ${TERRACE.terraceWood} odun gerekli`);
    return { ok: true };
  },

  terraceField(b) {
    const c = this.canTerraceField(b);
    if (!c.ok) return c;
    this.res.stone -= TERRACE.terraceStone;
    this.res.wood -= TERRACE.terraceWood;
    b.terraced = true;
    this.emit({ type: 'fest', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    this.say('Tepe terası oyuldu! Bu tarla artık %22 hızlı çalışır ve selden etkilenmez.', 'good', b.x + 1, b.y + 1);
    return { ok: true };
  },

  terracePaceFx(b) {
    return b?.terraced ? TERRACE.terracePace : 1;
  },

  // ---------- Maden / Taş Ocağı Barut Patlatması ----------
  isBlastable(b) {
    return !!(b && b.built && (PIT.types.includes(b.type) || b.type === 'claypit'));
  },

  canBlastMine(b) {
    if (this.over) return no('Oyun bitti');
    if (!this.isBlastable(b)) return no('Yalnızca kurulu maden veya kil ocağı patlatılabilir');
    if ((b.lastBlast ?? -9) + TERRACE.blastEvery > this.day) return no(`Ocak tozu yatışıyor: ${b.lastBlast + TERRACE.blastEvery}. günde yeniden patlatılabilir`);
    const hasSulfur = (this.res.coal ?? 0) >= TERRACE.blastCoal && (this.res.sulfur ?? 0) >= TERRACE.blastSulfur;
    const alt = (this.res.coal ?? 0) >= TERRACE.blastAltCoal && (this.res.gold ?? 0) >= TERRACE.blastAltGold;
    if (!hasSulfur && !alt) return no(`${TERRACE.blastCoal} kömür + ${TERRACE.blastSulfur} kükürt (ya da ${TERRACE.blastAltCoal} kömür + ${TERRACE.blastAltGold} altın) gerekli`);
    return { ok: true, mode: hasSulfur ? 'sulfur' : 'alt' };
  },

  blastMine(b) {
    const c = this.canBlastMine(b);
    if (!c.ok) return c;
    if (c.mode === 'sulfur') {
      this.res.coal -= TERRACE.blastCoal;
      this.res.sulfur -= TERRACE.blastSulfur;
    } else {
      this.res.coal -= TERRACE.blastAltCoal;
      this.res.gold -= TERRACE.blastAltGold;
    }
    b.lastBlast = this.day;
    b.blastedUntil = this.day + 2;
    if (b.type === 'claypit') {
      this.gain('clay', 24);
      this.gain('stone', 14);
    } else {
      this.gain('stone', 22);
      this.gain('ore', 14);
      this.gain('coal', 10);
      this.gain('gem', 2);
    }
    this.emit({ type: 'blast', x: b.x + b.w / 2, y: b.y + b.h / 2, radius: 3 });
    const safe = !!b.ironGate || this.knows('deepmine');
    const caveIn = !safe && dice(this.seed, this.day * 71 + b.id * 19, 955) < TERRACE.blastRisk;
    if (caveIn) {
      b.hp = Math.max(10, Math.round(b.hp - b.maxHp * 0.35));
      this.say('Barut patlatması zengin damar açtı ama galeride kısmi göçük oldu! (Demir kapı göçüğü önler.)', 'warning', b.x + 1, b.y + 1);
    } else {
      this.say('Kontrollü barut patlatması derin damarı açtı! Zengin maden çıktı ve 2 gün kazı +%25 hızlandı.', 'good', b.x + 1, b.y + 1);
    }
    return { ok: true, caveIn };
  },

  blastPaceFx(b) {
    return (b?.blastedUntil ?? 0) >= this.day ? TERRACE.blastBoost : 1;
  },

  terraceLines(b) {
    if (!b?.built) return [];
    const out = [];
    if (b.type === 'aqueduct') {
      out.push(b.aquaFed
        ? `Su kemeri akıyor: ${TERRACE.aquaReach} kare çevresini (tepeler dahil) sular ve kuraklıkta korur.`
        : 'Su kemeri kuru: nehre, baraja, kuyuya ya da akan başka bir kemere bağla.');
    }
    if (b.terraced) out.push('Tepe terası: +%22 ürün hızı, sel bağışıklığı ve kış koruması.');
    if ((b.blastedUntil ?? 0) >= this.day) out.push(`Barutla açılmış damar (${b.blastedUntil}. güne dek +%25 kazı hızı).`);
    return out;
  },
};
