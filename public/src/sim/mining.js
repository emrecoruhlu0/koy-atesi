// Madencilik: büyük havzalar, katmanlar, kuyu güvenliği, petrol ve barut. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, GRASS, ROUTE, BASINS, PIT, STRATA, FUEL, CORE, BUILDINGS, MACHINE, GOODS_WORD, reachOfMap } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

export const isPit = (type) => PIT.types.includes(type);
const sum = (a) => a.reduce((s, n) => s + n, 0);

export const Mining = {
  /** Havzaları serer. Kendi zarını kullanır, haritanın kalanı değişmez. Eski kayıtlarda yükleyince çalışır. */
  placeBasins() {
    this.basins = 1; const c = N / 2, scale = N / 64, far = reachOfMap() - 3; let k = 0;
    for (const [type, d] of Object.entries(BASINS)) for (let n = 0; n < Math.max(1, Math.round(d.count * scale)); n++) {
      const [lo, hi] = n ? [d.near[1], far] : d.near; let best = null;
      for (let t = 0; t < 420 && !(best && t > 220); t++) { // yer dar gelirse ikinci turda sıkışık ve küçük olanı da kabul eder
        const tight = t > 220; k++; const a = dice(this.seed, k, 171) * Math.PI * 2, r = tight ? 9 + dice(this.seed, k, 172) * (far - 9) : Math.min(far, lo + dice(this.seed, k, 172) * Math.max(1, hi - lo) + (n ? 0 : t / 24)), x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r);
        if (!this.basinFits(x, y, tight)) continue; const tiles = this.growBasin(x, y, d.size, k); if (tiles.length < d.size * (tight ? 0.3 : 0.5) || (best && best.tiles.length >= tiles.length)) continue;
        if (!this.fromFire({ x, y, w: 1, h: 1 })) continue; best = { x, y, tiles }; if (tiles.length >= d.size * 0.9) break;
      }
      if (!best) continue; const rich = N >= ROUTE.from && Math.hypot(best.x - c, best.y - c) > ROUTE.local + 6 ? ROUTE.rich : 1, lay = d.lay.map((q) => Math.round(q * rich));
      this.lodes.push({ type, x: best.x, y: best.y, tiles: best.tiles, lay, full: [...lay], left: sum(lay), name: rich > 1 ? `Zengin ${d.name}` : d.name });
    }
  },
  basinTile(x, y) { const i = y * N + x; return x > 1 && y > 1 && x < N - 2 && y < N - 2 && this.terrain[i] === GRASS && !this.hill[i] && !this.reed[i] && !this.bmap[i] && !this.road[i] && !this.homeland?.has(i); },
  basinFits(x, y, tight = false) {
    if (!this.basinTile(x, y) || Math.hypot(x - this.hx, y - this.hy) < 9) return false;
    return !this.lodes.some((q) => Math.hypot(q.x - x, q.y - y) < (tight ? 4 : q.tiles ? 8 : 4)) && !this.cores.some((q) => Math.hypot(q.x - x, q.y - y) < CORE.startRadius + (tight ? 1 : 4)) && !this.ruins.some((r) => rectDist(x, y, r) < (tight ? 2 : 9));
  },
  /** Bir kareden başlayıp eğik bir şerit gibi büyür. */
  growBasin(x, y, size, k) {
    const out = [y * N + x], seen = new Set(out), a = dice(this.seed, k, 173) * Math.PI, ux = Math.cos(a), uy = Math.sin(a), rim = [[x, y]];
    for (let n = 0; out.length < size && n < size * 14; n++) {
      const [px, py] = rim[Math.floor(dice(this.seed, k * 400 + n, 174) * rim.length)], [dx, dy] = [[1, 0], [-1, 0], [0, 1], [0, -1]][Math.floor(dice(this.seed, k * 400 + n, 175) * 4)], qx = px + dx, qy = py + dy, i = qy * N + qx;
      const off = Math.abs((qx - x) * -uy + (qy - y) * ux); if (seen.has(i) || off > 1.8 || !this.basinTile(qx, qy)) continue; seen.add(i); out.push(i); rim.push([qx, qy]);
    }
    return out;
  },
  /** Köy bu madeni tanıyor mu? Tanımadığı damarı göremez, kazamaz. */
  knowsLode(q) { const d = q.tiles && BASINS[q.type]; return !d || (this.age >= (d.age ?? 0) && (!d.tech || this.knows(d.tech))); },
  /** Sis altında kalsa da görünür mü? */
  seesLode(q) { return !this.fog[q.y * N + q.x] || (q.tiles && this.knows('geology')); },
  lodeName(q) { return this.knowsLode(q) ? q.name : 'Bilinmeyen damar'; },
  /** Bilinmeyen damar neyle tanınır? */
  lodeHint(q) { const d = BASINS[q.type]; return d.tech ? 'Petrol buluşuyla tanınır.' : 'Daha ileri bir çağda tanınır.'; },
  lodeDist(q, b) { if (!q.tiles) return rectDist(q.x, q.y, b); if (rectDist(q.x, q.y, b) > 24) return Infinity; let d = Infinity; for (const i of q.tiles) d = Math.min(d, rectDist(i % N, (i / N) | 0, b)); return d; },
  /** Ocağın inebildiği katman sayısı. */
  reachDepth(b) { const d = BUILDINGS[b.type]?.depth ?? 1; return b.type === 'shaft' && !this.knows('deepmine') ? 2 : d; },
  /** Ocağın şimdi kazdığı katman; kalmadıysa -1. */
  layerOf(q, b) { const n = this.reachDepth(b); for (let i = 0; i < n; i++) if (q.lay[i] > 0) return i; return -1; },
  /** Bu bina bu yataktan mal alabilir mi? */
  canDig(q, b) { return (q.type === 'oil') === (b.type === 'derrick') && !(BUILDINGS[b.type]?.basin && !q.tiles) && this.knowsLode(q) && (q.tiles ? this.layerOf(q, b) >= 0 : q.left > 0); },
  pitPace(b) {
    const q = this.lodeOf(b), lay = q?.tiles ? Math.max(0, this.layerOf(q, b)) : 0;
    return (PIT.pace[b.type] ?? 1) * PIT.rich[lay] * (this.knows('geology') ? PIT.geology : 1) * (b.type === 'shaft' ? 1 + PIT.lift * Math.min(1, b.pw ?? 0) : 1);
  },
  /** Havzadan mal çeker, katmanı ve yan malı işler. */
  digBasin(q, b, n) {
    const i = this.layerOf(q, b); if (i < 0) return 0; n = Math.min(n, q.lay[i]);
    if (b.type === 'shaft' && this.shaftTrouble(b, q, i)) return 0;
    if (!(b.lv > 2 && this.featRoll() < this.feat(b, 'spare'))) q.lay[i] -= n; q.left = sum(q.lay); const by = BASINS[q.type].by;
    if (i > 0 && by && this.knowsLode({ type: by[0], tiles: BASINS[by[0]] && 1 }) && dice(this.seed, q.left + this.day * 7, 176) < by[1]) this.gain(by[0], 1);
    if (!q.lay[i]) { const more = this.layerOf(q, b); this.say(more >= 0 ? `${q.name}: ${STRATA[i].toLocaleLowerCase('tr')} bitti, ocak ${STRATA[more].toLocaleLowerCase('tr')}a indi.` : `${q.name}: ${BUILDINGS[b.type].name} inebildiği yeri bitirdi.${q.left ? ' Altında daha var, Kuyu Ocağı ya da Derin Ocak buluşu ister.' : ''}${more >= 0 ? '' : this.veinDone(b)}`, more >= 0 ? 'good' : 'warning', b.x, b.y); }
    return n;
  },
  // ---------- kuyu güvenliği ----------
  shaftRisk(b) {
    const q = this.lodeOf(b); if (b.type !== 'shaft' || !q?.tiles) return 0; const i = Math.max(0, this.layerOf(q, b));
    return PIT.risk[i] * (b.bare ? PIT.bare : 1) * (b.push ? PIT.push : 1) * (q.type === 'coal' ? PIT.gas : 1) * (this.knows('ventilation') ? PIT.vent : 1);
  },
  propsOf(b) { const q = this.lodeOf(b); return q?.tiles ? PIT.prop[Math.max(0, this.layerOf(q, b))] : 0; },
  /** Günde bir kez, birkaç kazıdan sonra: ocak çöktü mü? */
  shaftTrouble(b, q) {
    if (b.digDay !== this.day) { b.digDay = this.day; b.digs = 0; } if (++b.digs !== PIT.after || dice(this.seed, this.day * 131 + b.id, 177) >= this.shaftRisk(b)) return false;
    const crew = this.villagers.filter((v) => v.job?.id === b.id); for (const v of crew) { if (b.canary && q.type === 'coal') { this.dropJob(v); continue; } if (v.hp > PIT.least) v.hp = Math.max(PIT.least, v.hp - PIT.hurt); this.dropJob(v); }
    b.shut = this.day + PIT.shut; b.hp = Math.max(1, b.hp - b.maxHp * PIT.wreck);
    this.emit({ type: 'blast', x: b.x + 1, y: b.y + 1, radius: 1.5 }); this.say(`${q.type === 'coal' ? 'Grizu patladı' : 'Ocak çöktü'}: ${b.canary && q.type === 'coal' ? 'kanarya önceden sustu, herkes çıktı' : `${crew.length} madenci yaralandı`}, Kuyu Ocağı ${PIT.shut} gün kapalı.${b.bare ? ' Destek tahtası yoktu.' : ''}`, 'critical', b.x, b.y);
    return true;
  },
  /** Sabah: dün çalışan kuyular destek tahtası alır. */
  mineDawn() {
    for (const b of this.buildings) if (b.type === 'shaft' && b.built) {
      if (b.shut && b.shut <= this.day) delete b.shut; if (b.digDay !== this.day - 1) continue; const n = this.propsOf(b), was = b.bare;
      if (b.props >= n && n) { b.props -= n; b.bare = false; } else if (this.res.plank >= n) { this.res.plank -= n; b.bare = false; } else { b.bare = true; if (!was) this.say('Kuyu Ocağına destek tahtası kalmadı. Göçük olasılığı dört katına çıktı.', 'warning', b.x, b.y); }
    }
  },
  // ---------- petrol ve barut ----------
  /** Motorlu araçların yakıtı: önce petrol, yoksa kömür. n: kömür değeri. Yettiyse true. */
  motorFuel(n) { const o = n / FUEL.oil; if ((this.res.oil ?? 0) >= o) { this.res.oil -= o; return true; } if (this.res.coal >= n) { this.res.coal -= n; return true; } return false; },
  /** Akşam: topların barutu. */
  powderDusk() { for (const b of this.buildings) if (FUEL.guns.includes(b.type) && b.built && this.res.sulfur >= FUEL.dose) { this.res.sulfur -= FUEL.dose; b.powder = this.day; } },
  powderFx(b) { return b.powder === this.day ? FUEL.powder : 1; },
  runDerrick(b, t) {
    const m = MACHINE.derrick; b.t = (b.t ?? 0) + t * this.pitPace(b) * (this.knows('cracking') ? 1.5 : 1); if (b.t < m.time) return; b.t = 0;
    const q = this.lodeOf(b); if (q) { this.gain('oil', q.deep ? 1 : this.digLode({}, b, m.yield)); this.emit({ type: 'pick', x: b.x + 1, y: b.y + 1 }); }
  },
  // ---------- panel ----------
  /** Seçili ocağın yazıları. */
  pitLines(b) {
    const q = this.lodeOf(b), out = [], pct = (n) => `%${Math.max(1, Math.round(n * 100))}`; if (b.shut > this.day) out.push(`Göçük temizleniyor, ${b.shut - this.day} gün sonra açılır.`);
    if (!q && this.lodesBy(b).length) return out; // bugün bekliyor, nedenini durum satırı yazar
    if (!q) { const deep = this.lodes.find((l) => l.tiles && l.left > 0 && this.lodeDist(l, b) <= 2 && this.knowsLode(l)); out.push(deep ? `${deep.name}: bu ocağın inebildiği katman bitti. Altı için ${b.type === 'shaft' ? 'Derin Ocak buluşu' : 'Kuyu Ocağı'} gerekir.` : 'Yakındaki yatak tükendi. Başka bir yatağın yanına yenisini kur ya da Derin Ocak buluşunu yap.'); return out; }
    out.push(this.sourceLine(b)); if (!q.tiles || q.deep || q.endless) return out;
    const i = this.layerOf(q, b), by = BASINS[q.type].by; out.push(`${q.name}: ${STRATA[i].toLocaleLowerCase('tr')} kazılıyor.${i && by ? ` Arada ${GOODS_WORD[by[0]]} da çıkıyor.` : ''}`);
    if (b.type === 'shaft') { const n = this.propsOf(b); out.push(`Bugünkü kaza olasılığı ${pct(this.shaftRisk(b))}.${b.bare ? ' Destek tahtası yok!' : ''}`, n ? `Destek için günde ${n} tahta harcar.` : 'Üst katmanda destek istemez.', b.pw > 0 ? 'Asansör enerjiyle çalışıyor.' : 'Enerji hattına bağlarsan %40 hızlanır.'); }
    return out;
  },
};
