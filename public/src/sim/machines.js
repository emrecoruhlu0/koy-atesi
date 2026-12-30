// Enerji ve makineler: üretilen güç direklerle taşınır, makineler köylü olmadan çalışır. Yöntemler World sınıfına eklenir (world.js sonu).
// Hat = birbirine bağlı üreteç, direk, volan ve makineler. Kayda girmez, reindex sonrası yeniden kurulur. Binada kalanlar: b.pw (0–1 doyum), b.load (üretim), b.charge, b.vital, b.off.
import { FUEL, GOODS_WORD, MODERN, PATHS, N, FOREST, STONE, WATER, BUILDINGS, CRAFT, GRID, MACHINE, SOURCE, TIME } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

const gap = (a, b) => Math.hypot(Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), Math.max(0, b.y - a.y - a.h, a.y - b.y - b.h));
const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];

export const Machines = {
  // ---------- hat ----------
  isNode(b) { return !!BUILDINGS[b.type].grid || (b.type === 'dam' && !!b.hydro); },
  /** İki yapı arasında tel çekilebilir mi? Direkler birbirini uzaktan, makineleri yakından görür; direksiz ancak bitişik olanlar bağlanır. */
  wires(a, b) {
    const n = (a.type === 'pole') + (b.type === 'pole'), [ax, ay] = mid(a), [bx, by] = mid(b);
    return n === 2 ? Math.hypot(ax - bx, ay - by) <= GRID.span : gap(a, b) <= (n ? GRID.reach : 0.01);
  },
  /** Bu yapı buraya kurulsa kimlere bağlanır? Yakından uzağa. */
  linksFor(type, x, y) {
    const o = { type, x, y, w: BUILDINGS[type].w, h: BUILDINGS[type].h };
    return this.buildings.filter((b) => this.isNode(b) && this.wires(o, b)).sort((a, b) => gap(o, a) - gap(o, b));
  },
  /** Bütün hatlar: { nodes, wires: [a, b], make, need, got, store, room }. */
  get grids() {
    if (this.netCache) return this.netCache;
    const all = this.buildings.filter((b) => b.built && this.isNode(b)), up = new Map(all.map((b) => [b, b])), root = (b) => { while (up.get(b) !== b) b = up.get(b); return b; }, pairs = [], wires = [];
    for (let i = 0; i < all.length; i++) for (let j = i + 1; j < all.length; j++) if (this.wires(all[i], all[j])) pairs.push([gap(all[i], all[j]), all[i], all[j]]);
    pairs.sort((a, b) => a[0] - b[0]); // önce kısa teller: her parça tek yoldan bağlanır
    for (const [, a, b] of pairs) { const p = root(a), q = root(b); if (p !== q) { up.set(p, q); wires.push([a, b]); } }
    const map = new Map();
    for (const b of all) { const r = root(b); if (!map.has(r)) map.set(r, { nodes: [], wires: [], make: 0, need: 0, got: 0, store: 0, room: 0 }); map.get(r).nodes.push(b); }
    for (const w of wires) map.get(root(w[0])).wires.push(w);
    this.netCache = [...map.values()]; for (const g of this.netCache) this.settleGrid(g, 0);
    return this.netCache;
  },
  gridOf(b) { return this.grids.find((g) => g.nodes.includes(b)); },

  /** Bir yapının enerjisi sözle: { k, t: ne oluyor, fix: ne yapmalı }. k: ok | slow | dead | lone | idle | off | make | low. Hatta değilse null. */
  powerState(b) {
    const g = b.built && this.isNode(b) && this.gridOf(b); if (!g) return null; const s = SOURCE[b.type], pct = (n) => `%${Math.round(n * 100)}`, eats = (o) => MACHINE[o.type] && (o.type !== 'stop' || this.tramNeed(o)), makers = g.nodes.filter((o) => SOURCE[o.type]), users = g.nodes.filter(eats), gap = Math.max(0, g.need - g.got).toFixed(1).replace('.', ',').replace(',0', '');
    if (b.off) return { k: 'off', t: 'Sen durdurdun.', fix: 'Çalıştır düğmesine basınca döner.' }; if (b.type !== 'siphon' && this.buildingCorrupted(b)) return { k: 'dead', t: 'Toprağı bozuk, çalışmıyor.', fix: 'Yanına Işık Kulesi kur ya da Arındır büyüsünü kullan.' };
    if (s) {
      const out = this.outputOf(b); if (out <= 0) return { k: 'dead', t: b.type === 'solar' ? 'Gece enerji üretmez.' : b.type === 'engine' ? 'Sönük.' : s.per ? 'Yakacağı kalmadı.' : 'Üretemiyor.', fix: b.type === 'solar' ? 'Geceye Volan ya da kazan gerekir.' : b.type === 'reactor' ? 'Mana biriktir.' : s.per || b.type === 'engine' ? 'Kömür ya da odun biriktir.' : '' };
      if (!users.length) return { k: 'lone', t: 'Üretebilir ama hattında makine yok.', fix: 'Makineye kadar Güç Direği çek.' };
      if (out < s.make * 0.6) return { k: 'low', t: `Gücünün ${pct(out / s.make)} kadarını veriyor.`, fix: b.type === 'windmill' ? (this.windAt(b) < 0.75 ? 'Çevresindeki ağaçlar rüzgârı kesiyor.' : `Bugün rüzgâr ${this.windName}.`) : this.fitness(b) < 1 ? 'Yıpranmış, onarılması gerek.' : '' }; return { k: 'make', t: 'Hattı besliyor.', fix: '' };
    }
    if (!eats(b)) return !makers.length ? { k: 'lone', t: 'Bu hatta üreteç yok.', fix: 'Yel Değirmeni ya da Kömür Kazanı bağla.' } : g.need > g.got * 1.01 ? { k: 'slow', t: 'Hattın enerjisi yetmiyor.', fix: `${gap} enerji daha gerek.` } : { k: 'ok', t: 'Hat yeterince besleniyor.', fix: '' };
    if (!makers.length && !g.store) return { k: 'lone', t: 'Hiçbir üretece bağlı değil.', fix: `En çok ${GRID.reach} kare yakınına Güç Direği kur, üretece kadar uzat.` };
    if (!(b.ask > 0)) return { k: 'idle', t: 'Şu an yapacak işi yok, enerji istemiyor.', fix: '' }; if (b.pw >= 0.99) return { k: 'ok', t: 'İstediği enerjiyi alıyor.', fix: '' };
    return { k: b.pw > 0 ? 'slow' : 'dead', t: b.pw > 0 ? `Enerjisinin ${pct(b.pw)} kadarını alıyor, o kadar yavaş çalışıyor.` : 'Enerji gelmiyor, duruyor.', fix: `Hatta ${gap} enerji daha gerek: yeni üreteç kur ya da başka bir makineyi durdur.` };
  },

  // ---------- üretim ----------
  /** Günün rüzgârı, 0.3–1.35. Kışın ve sonbaharda sert, yazın durgun. */
  get wind() { return Math.min(1.6, (0.35 + 0.85 * dice(this.seed, this.day, 91)) * GRID.wind[this.season.id] * (this.sky === 'blizzard' ? 1.45 : this.sky === 'tempest' ? 1.25 : 1)); },
  get windName() { const k = this.wind; return k < 0.5 ? 'durgun' : k < 0.8 ? 'hafif' : k < 1.1 ? 'iyi' : 'sert'; },
  /** Yelin önü açık mı? Çevredeki ağaç keser, tepe artırır. */
  windAt(b) {
    let trees = 0, high = true;
    for (let y = b.y - 3; y < b.y + b.h + 3; y++) for (let x = b.x - 3; x < b.x + b.w + 3; x++) if (x >= 0 && y >= 0 && x < N && y < N && this.terrain[y * N + x] === FOREST) trees++;
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (this.hill[y * N + x] !== 1) high = false;
    return Math.max(GRID.lull, 1 - trees * 0.03) * (high ? GRID.high : 1);
  },
  /** Yıpranan makine yarım güçle çalışır. */
  fitness(b) { return b.hp < b.maxHp * GRID.worn ? 0.5 : 1; },
  /** Kaynağın şu an verebileceği en çok güç. */
  outputOf(b) { return this.rawOutput(b) * (this.overdriveFx?.(b) ?? 1) * (this.weatherGridFx?.() ?? 1) * this.degreeFx('engineer') * (this.walks('current') ? PATHS.current.fx : 1); },
  rawOutput(b) {
    const s = SOURCE[b.type]; if (!s || !b.built || b.off) return 0;
    if (b.type === 'siphon') return this.siphonPower(b) * this.fitness(b);
    if (b.type === 'geothermal') return this.geothermalPower(b) * this.fitness(b);
    if (this.buildingCorrupted(b)) return 0;
    if (b.type === 'windmill') return s.make * this.wind * this.windAt(b) * this.fitness(b);
    if (b.type === 'solar') return this.phase === 'day' ? s.make * (this.season.id === 'winter' ? 0.5 : 1) * (this.sky === 'eclipse' ? 0.2 : 1) * this.fitness(b) : 0;
    if (b.type === 'mill') return s.make * this.millPower(b);
    if (b.type === 'dam') return b.hydro ? s.make * ((b.level ?? 0) >= 25 || b.open ? 1 : 0.45) * Math.max(0.5, this.flow) * this.fitness(b) : 0;
    if (b.type === 'engine') return b.hot === this.day ? s.make : 0;
    return this.fuelOf(b) ? s.make * this.fitness(b) : 0;
  },
  /** Kazanın şimdi yakacağı şey. Kömür bitince, köyün payına dokunmadan odun. */
  fuelOf(b) {
    if (b.type === 'reactor') return this.res.mana >= 1 + GRID.manaLeft ? 'mana' : null;
    if ((b.type === 'boiler' || b.type === 'powerplant') && this.geoSteam?.(b)) return 'geo';
    if (this.res.oil >= 1 && this.knows('cracking')) return 'oil';
    return this.res.coal >= 1 ? 'coal' : this.res.wood >= 3 + GRID.woodLeft ? 'wood' : null;
  },
  burnFuel(b, l, dt) {
    if (this.fuelOf(b) === 'geo') return;
    b.soot = (b.soot ?? 0) + (l * dt) / SOURCE[b.type].per; if (b.type !== 'reactor') b.smoked = this.day;
    while (b.soot >= 1) { const f = this.fuelOf(b); b.soot--; if (!f || f === 'geo') return; this.res[f] -= f === 'wood' ? 3 : f === 'oil' ? 1 / FUEL.oil : 1; }
  },

  // ---------- tüketim ----------
  /** Tam güçte istediği enerji; yoğunlaştırılınca artar. */
  useOf(b) { return b.type === 'stop' ? this.tramNeed(b) : MACHINE[b.type].use * (b.push ? GRID.push.use : 1); },
  /** Makinenin şu an istediği güç; yapacak işi yoksa 0. */
  needOf(b) {
    const m = MACHINE[b.type]; if (!m || !b.built || b.off || this.buildingCorrupted(b)) return 0;
    const use = this.useOf(b);
    if (b.type === 'pump') return this.season.farm > 0 && this.watered(b).length ? use : 0;
    if (b.type === 'autosaw') return this.res.wood < this.cap && this.nextTree(b) >= 0 ? use : 0;
    if (b.type === 'drill') return this.drillSpot(b) ? use : 0;
    if (b.type === 'derrick') return this.res.oil < this.cap && this.lodeOf(b) ? use : 0;
    if (b.type === 'shaft') return !(b.shut > this.day) && this.villagers.some((v) => v.job?.id === b.id) ? use : 0;
    if (b.type === 'automat') return this.armsOf(b).some((o) => !this.craftBlock(o)) ? use : 0;
    if (b.type === 'floodlight') return this.phase === 'day' ? 0 : use;
    if (b.type === 'heater') return this.season.heat ? use : 0;
    if (b.type === 'watertower') return use;
    if (b.type === 'stop' || b.type === 'coldstore' || b.type === 'skyscraper' || b.type === 'radio') return use;
    if (b.type === 'cinema') return this.phase === 'night' ? 0 : use;
    if (b.type === 'factory') return this.factoryBlock(b) ? 0 : use;
    if (b.type === 'sunlamp') return this.phase !== 'day' || this.darkNear(b) >= 0 ? use : 0;
    if (b.type === 'coil') return this.enemies.some((e) => e.hp > 0 && !e.home && Math.hypot(e.x - b.x, e.y - b.y) < this.reachOf(b) + 4) ? use : 0;
    return 0;
  },
  near2(b, r) { return this.buildings.filter((o) => o !== b && o.built && gap(b, o) <= r); },
  watered(b) { return this.near2(b, MACHINE.pump.reach).filter((o) => o.type === 'farm' || o.type === 'garden'); },
  /** Kola bağlanan en yakın atölyeler. */
  armsOf(b) { return this.near2(b, MACHINE.automat.reach).filter((o) => CRAFT[o.type]).sort((p, q) => gap(b, p) - gap(b, q) || p.id - q.id).slice(0, MACHINE.automat.most); },
  warmedBy(b) { return this.near2(b, MACHINE.heater.reach).filter((o) => this.isHome(o)); },
  tileNear(b, r, kind) {
    let best = -1, bd = Infinity, keep = kind === FOREST;
    for (let y = Math.max(0, b.y - r); y < Math.min(N, b.y + b.h + r); y++) for (let x = Math.max(0, b.x - r); x < Math.min(N, b.x + b.w + r); x++) {
      const i = y * N + x; if (this.terrain[i] !== kind || !this.amount[i] || this.fog[i] || (keep && (this.zone[i] === 3 || (this.fruit[i] && !this.favor[i])))) continue;
      const d = rectDist(x, y, b) + Math.hypot(x - b.x, y - b.y) * 0.01 - (this.favor[i] ? 50 : 0); if (d < bd) { bd = d; best = i; }
    }
    return best;
  },
  nextTree(b) { return this.tileNear(b, MACHINE.autosaw.reach, FOREST); },
  /** Matkabın kazdığı yer: önce maden yatağı, yoksa kaya. */
  drillSpot(b) {
    const q = this.lodeOf(b); if (q && this.res[q.type] < this.cap) return { lode: q, type: q.type };
    const i = this.res.stone < this.cap ? this.tileNear(b, MACHINE.drill.reach, STONE) : -1; return i >= 0 ? { tile: i, type: 'stone' } : null;
  },
  /** Bir hattın gücünü bölüştürür: önce bedava güç, sonra volan, en son yakıt. Öncelikli makineler önce doyar. */
  settleGrid(g, dt) {
    const uses = [], wheels = [], fuel = []; let free = 0;
    for (const b of g.nodes) {
      if (SOURCE[b.type]) { const o = this.outputOf(b); if (SOURCE[b.type].per) { b.load = 0; fuel.push([b, o]); } else { b.load = o; free += o; } }
      else if (b.type === 'flywheel') wheels.push(b);
      else { const n = this.needOf(b); if (MACHINE[b.type]) { b.ask = n; uses.push([b, n]); } if (!n) b.pw = 0; }
    }
    g.need = uses.reduce((s, u) => s + u[1], 0); g.make = free + fuel.reduce((s, f) => s + f[1], 0); let left = g.need - free;
    for (const w of wheels) {
      w.charge ??= 0;
      if (left < 0) { const c = Math.min(-left, GRID.rate); if (w.charge < GRID.store) { left += c; w.charge = Math.min(GRID.store, w.charge + c * dt); } }
      else { const c = Math.min(left, GRID.rate, dt ? w.charge / dt : w.charge > 0 ? GRID.rate : 0); left -= c; w.charge -= c * dt; }
    }
    for (const [b, o] of fuel.sort((p, q) => (p[0].type === 'reactor') - (q[0].type === 'reactor'))) { const l = Math.max(0, Math.min(left, o)); b.load = l; left -= l; if (dt && l) this.burnFuel(b, l, dt); }
    g.got = g.need - Math.max(0, left); g.store = wheels.reduce((s, w) => s + w.charge, 0); g.room = wheels.length * GRID.store;
    let pool = g.got;
    for (const tier of [0, 1, 2, 3]) {
      const list = uses.filter((u) => u[1] && (this.gridTierOf ? this.gridTierOf(u[0]) : u[0].vital ? 0 : 1) === tier), sum = list.reduce((s, u) => s + u[1], 0), k = sum ? Math.min(1, pool / sum) : 0;
      for (const [b] of list) b.pw = k < GRID.least ? 0 : k; pool -= sum * k;
    }
  },
  gridTick() {
    const dt = GRID.tick; let lamps = false;
    for (const g of this.grids) {
      this.settleGrid(g, dt);
      for (const b of [...g.nodes]) {
        const k = (b.pw ?? 0) * this.fitness(b); if (b.type === 'coil') b.dim = !(b.pw > 0);
        if (b.type === 'floodlight' || b.type === 'sunlamp') { const on = b.pw >= 0.5; if (on !== !!b.shine) { b.shine = on; lamps = true; } }
        if (k > 0 || b.load > 0 && b.type !== 'mill' && b.type !== 'engine' && b.type !== 'dam') b.hp = Math.max(Math.min(b.hp, b.maxHp * GRID.floor), b.hp - b.maxHp * GRID.wear * (b.push ? GRID.push.wear : 1) * dt / (TIME.day + TIME.dusk + TIME.night));
        if (k > 0) this.runMachine(b, k * dt * (b.push ? GRID.push.pace : 1));
      }
      if (g.need && g.got < g.need * 0.6 && this.toldPower !== this.day) { this.toldPower = this.day; const b = g.nodes.find((q) => MACHINE[q.type]); this.say(g.make > 0 || g.store > 0 ? 'Enerji yetmiyor, makineler yavaşladı.' : 'Makinelerin enerjisi kesildi.', 'warning', b.x, b.y); }
    }
    if (lamps) this.refreshLight();
  },
  /** t: tam güçte geçen süreye denk emek (sn). */
  runMachine(b, t) {
    const m = MACHINE[b.type], beat = () => { b.t = (b.t ?? 0) + t; if (b.t < m.time) return false; b.t = 0; return true; };
    if (b.type === 'pump') for (const o of this.watered(b)) { if (!(o.wet > this.now + 1)) { o.wet = this.now + 1; o.wetK = m.fx * Math.min(1, b.pw) * (b.push ? GRID.push.pace : 1); } o.pumped = this.now + 1; }
    if (b.type === 'derrick') return this.runDerrick(b, t); if (b.type === 'factory') return this.runFactory(b, t); if (b.type === 'sunlamp') return this.runSun(b, t);
    if (b.type === 'autosaw' && beat()) {
      const i = this.nextTree(b), n = Math.min(m.yield, this.amount[i]); this.amount[i] -= n; this.gain('wood', n); this.emit({ type: 'chop', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 });
      if (!this.amount[i]) this.clearedTile(i);
    }
    if (b.type === 'drill' && beat()) {
      const s = this.drillSpot(b); if (!s) return;
      if (s.lode) { if (s.type === 'gem' && (b.odd = !b.odd)) return; const n = this.digLode({}, b, s.type === 'gem' ? 1 : m.yield); this.gain(s.type, n); return this.emit({ type: 'pick', x: s.lode.x + 0.5, y: s.lode.y + 0.5 }); }
      const n = Math.min(m.yield, this.amount[s.tile]); this.amount[s.tile] -= n; this.gain('stone', n); this.emit({ type: 'pick', x: (s.tile % N) + 0.5, y: ((s.tile / N) | 0) + 0.5 });
      if (!this.amount[s.tile]) { this.clearedTile(s.tile); this.wetland(); }
    }
    if (b.type === 'automat') for (const o of this.armsOf(b)) if (!this.craftBlock(o)) {
      const c = this.shopRecipe(o); o.arm = (o.arm ?? 0) + t * m.pace; if (o.arm < c.time) continue;
      o.arm = 0; for (const u of [c.use, c.also]) if (u) this.res[u[0]] -= u[1]; this.gain(...c.make); this.emit({ type: 'craft', x: o.x + o.w / 2, y: o.y + o.h / 2, shop: o.type });
    }
  },
  /** Biten ağaç ya da kayanın karesi çayıra döner. */
  clearedTile(i) { this.terrain[i] = 0; this.unfavor(i); this.field = null; this.regions = null; this.unreachable.clear(); },
  // ---------- etkiler ----------
  /** Güçlü ısı merkezinin çevresindeki evlerde odun yakmayan kişi sayısı. */
  heated() { const homes = new Set(); for (const b of this.buildings) if (b.type === 'heater' && b.pw >= 0.5) for (const o of this.warmedBy(b)) homes.add(o.id); return homes.size ? this.villagers.filter((v) => homes.has(v.home)).length : 0; },
  /** Projektörün aydınlattığı kareler: gece çalışılır, gölgeler görünür. refreshLight çağırır. */
  shineLamps() { this.beam = new Uint8Array(N * N); for (const b of this.buildings) if ((b.type === 'floodlight' || b.type === 'sunlamp') && b.built && b.shine) this.eachTile(b.x, b.y, MACHINE[b.type].reach, (i) => { this.beam[i] = 1; this.glow[i] = 1; }); },
  /** Dün çalışan kazanların dibindeki evler dumandan yakınır. */
  smokyHomes() { const s = this.buildings.filter((b) => b.smoked >= this.day - 1); return s.length ? this.buildings.filter((h) => this.isHome(h) && h.built && s.some((b) => gap(b, h) <= GRID.smoke)).length : 0; },
  gridDawn() { const n = this.smokyHomes(); if (!n) return; this.mood(-Math.min(GRID.cough, n)); if (!this.toldSmoke) { this.toldSmoke = true; this.say(`${n} ev kömür dumanında kaldı, moral düştü. Kazanı evlerden ${GRID.smoke} kare uzağa kur.`, 'warning', ...this.placeOf('boiler', 'powerplant')); } },
  /** Yıkılan reaktör patlar: düşmana da köye de vurur. */
  burst(b) {
    const [x, y] = mid(b), R = GRID.blast; this.emit({ type: 'blast', x, y, radius: R }); this.say('Mana Reaktörü patladı!', 'critical', x, y);
    for (const e of this.enemies) if (Math.hypot(e.x - x, e.y - y) <= R) e.hp -= GRID.blastFoe;
    for (const v of this.villagers) if (!v.inside && Math.hypot(v.x - x, v.y - y) <= R) v.hp -= GRID.blastFolk;
    for (const o of [...this.buildings]) if (o !== b && this.byId.get(o.id) === o && gap(b, o) <= R && !this.over) this.hurtBuilding(o, GRID.blastHome);
  },
  /** Kurulum şartı; uygunsa null. */
  machineIssue(d, x, y) {
    if (!d.wet) return null;
    for (let ty = y - MACHINE.pump.water; ty < y + d.h + MACHINE.pump.water; ty++) for (let tx = x - MACHINE.pump.water; tx < x + d.w + MACHINE.pump.water; tx++) if (tx >= 0 && ty >= 0 && tx < N && ty < N && this.terrain[ty * N + tx] === WATER) return null;
    return `Suya en çok ${MACHINE.pump.water} kare uzağa kurulur`;
  },
  // ---------- metinler ----------
  /** Köyün bütün hatları: { need, make, full, store, room, short }. full: bütün makineler çalışınca gereken, short: gücü eksik makineler. */
  powerSum(grids = this.grids) {
    const o = { need: 0, make: 0, full: 0, store: 0, room: 0, short: [] };
    for (const g of grids) { for (const k of ['need', 'make', 'store', 'room']) o[k] += g[k]; for (const b of g.nodes) if (MACHINE[b.type] && !b.off) { o.full += this.useOf(b); if (b.ask > 0 && !(b.pw >= 0.99)) o.short.push(b); } }
    return o;
  },
  gridLines(b) {
    if (!b.built || !this.isNode(b) || (b.type === 'stop' && !this.tramNeed(b))) return [];
    const g = this.gridOf(b), n = (v) => String(Math.round(v * 10) / 10).replace('.', ','), out = [], res = GOODS_WORD;
    if (b.off && b.type !== 'engine') out.push('Durduruldu.');
    else if (SOURCE[b.type]) {
      const o = this.outputOf(b);
      if (b.type === 'windmill') { const k = this.windAt(b); out.push(`Bugün rüzgâr ${this.windName}. Üretim ${n(o)} enerji.`); if (k < 0.85) out.push(`Çevredeki ağaçlar rüzgârı kesiyor: %${Math.round((1 - k) * 100)} kayıp.`); else if (k > 1) out.push('Tepede: rüzgârı bol.'); }
      else if (SOURCE[b.type].per) { const f = this.fuelOf(b); out.push(!f ? `Yakıt yok. ${b.type === 'reactor' ? 'Mana' : 'Kömür ya da odun'} bekliyor.` : f === 'geo' ? `${n(b.load)}/${n(o)} enerji veriyor, jeotermal buharla yakıtsız çalışıyor.` : b.load > 0 ? `${n(b.load)}/${n(o)} enerji veriyor, ${res[f]} yakıyor.` : 'Hazır bekliyor. İhtiyaç olunca yakar.'); if (b.type !== 'reactor' && f !== 'geo' && this.smokyHomes()) out.push('Dumanı evlere geliyor, sabahları moral düşürür.'); }
      else if (g.nodes.length > 1) out.push(`Hatta ${n(o)} enerji veriyor.`);
    } else if (b.type === 'flywheel') out.push(`Dolu: %${Math.round(((b.charge ?? 0) / GRID.store) * 100)}`);
    else if (MACHINE[b.type]) {
      const need = this.needOf(b), s = b.type === 'drill' && this.drillSpot(b);
      out.push(!need ? { factory: 'Seçilen işin malzemesi yok ya da deposu dolu.', sunlamp: 'Gündüz ve çevre temiz, bekliyor.', cinema: 'Gece kapalı.', pump: 'Yakınında tarla ya da bahçe yok, ya da mevsimi değil.', autosaw: this.res.wood >= this.cap ? 'Depo odun dolu, bekliyor.' : 'Yetiştiği yerde ağaç kalmadı.', drill: 'Kazacak yer kalmadı ya da depo dolu.', automat: this.armsOf(b).length ? 'Bağlı atölyelerin malzemesi yok ya da deposu dolu.' : `${MACHINE.automat.reach} kare yakınında atölye yok.`, floodlight: 'Akşam yanar.', heater: 'Soğukta çalışır.', coil: 'Düşman yaklaşınca çalışır.' }[b.type]
        : !(b.pw > 0) ? (g.nodes.some((q) => SOURCE[q.type]) ? 'Enerji yetmiyor, duruyor.' : 'Enerjisi yok. Bir üretece direkle bağla.') : b.pw < 0.99 ? `Enerji az: %${Math.round(b.pw * 100)} hızda çalışıyor.` : 'Tam güçle çalışıyor.');
      if (s) out.push(`Çıkardığı: ${res[s.type]}.`); if (b.type === 'pump') out.push(`Suladığı: ${this.watered(b).length} tarla ve bahçe.`); if (b.type === 'heater') out.push(`Isıttığı: ${this.warmedBy(b).length} ev.`);
      if (b.type === 'automat' && this.armsOf(b).length) out.push(`Çalıştırdığı: ${this.armsOf(b).map((o) => BUILDINGS[o.type].name).join(', ')}.`); if (b.vital) out.push('Güç önce buraya gider.');
    }
    if (this.fitness(b) < 1) out.push('Yıpranmış, yarım güçle çalışıyor. İnşaatçılar onarınca düzelir.');
    if (g.nodes.length < 2 && b.type !== 'mill' && b.type !== 'engine') out.push('Hiçbir hatta bağlı değil. Yanına Güç Direği dik.');
    return out;
  },
};
