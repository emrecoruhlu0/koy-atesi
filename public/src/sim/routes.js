// Ulaşım hatları: duraklar arasında gidip gelen araçlar mal ve yolcu taşır. Yöntemler World sınıfına eklenir (world.js sonu).
// Hat: { id, a: durak, b: durak ya da 'camp:halk', kind, path: a'dan b'ye kareler, laid: döşenen ray, at: yoldaki yer, dir, wait, load: { mal: n }, hp, hurt }.
// Durakta bekleyen köylüde v.board = hat, v.stop = ineceği durak; araçtakinde v.ride = hat. İkisinde de v.inside bir durağın kimliğidir, yani görünmez ve vurulmaz.
import { PATHS, LAW_FX, N, GRASS, FOREST, STONE, BUILDINGS, ALLIES, ROUTE, SOURCE, VEHICLES, VILLAGER } from './data.js';
import { findPath, rectDist } from './path.js';

const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const OPEN = new Set(['gate', 'passage', 'bridge', 'deck']); // rayın üstünden geçebildiği yapılar

export const Routes = {
  // ---------- uzaklık ve depolar ----------
  /** Köye uzak mı? Büyük haritada uzak depodan mal kendiliğinden köye ulaşmaz. */
  isFar(b) { const c = this.center; return !!this.far && !!c && Math.hypot(b.x + b.w / 2 - c.x - 1.5, b.y + b.h / 2 - c.y - 1.5) > ROUTE.local; },
  /** Köylü yükünü bu depoya bıraktı. Hatlı uzak durakta mal aracı bekler, hatsız uzak depoda yarısı ulaşır. */
  deliver(b, k, n) {
    if (this.storeOutpost?.(b, k, n)) return;
    n += this.thriftOf(b, n); const was = this.res[k] ?? 0, shelve = () => this.shelve(b, k, this.res[k] - was); if (!this.isFar(b)) { this.gain(k, n); return shelve(); }
    if (b.type === 'stop' && this.hopsOf(b) < Infinity) { const room = ROUTE.hold - this.held(b), put = Math.min(n, room); if (put > 0) { (b.hold ??= {})[k] = (b.hold[k] ?? 0) + put; n -= put; } if (n <= 0) return; }
    b.odd = (b.odd ?? 0) + n * ROUTE.lone; const whole = Math.floor(b.odd); b.odd -= whole; this.gain(k, whole); shelve();
    if (!this.toldFar) { this.toldFar = true; this.say('Uzak depodan köye elle taşınan malın yarısı yolda kalıyor. Oraya ve köye birer Durak kurup hat çek.', 'warning', b.x + 1, b.y + 1); }
  },
  held(b) { return Object.values(b.hold ?? {}).reduce((s, n) => s + n, 0); },

  // ---------- hatlar ----------
  /** Hattın ucu: bina ya da komşu yurt; yoksa null. */
  endOf(ref) {
    if (typeof ref === 'string') { const q = this.campOf(ref.slice(5)); return q ? { x: q.x, y: q.y, w: 1, h: 1, camp: q } : null; }
    return this.byId.get(ref) ?? null;
  },
  linesOf(b) { return this.lines.filter((l) => l.a === b.id || l.b === b.id); },
  stopName(b) { const c = this.center, near = Math.hypot(b.x + 1 - c.x - 1.5, b.y + 0.5 - c.y - 1.5) < 14, n = this.buildings.filter((q) => q.type === 'stop').indexOf(b) + 1; return near ? `Köy Durağı ${n}` : `${n}. Durak (${this.direction(b)})`; },
  endName(ref) { const e = this.endOf(ref); return !e ? 'Kayıp' : e.camp ? `${ALLIES[e.camp.id].name} yurdu` : this.stopName(e); },
  /** Duraktan köye en az kaç hat var? Köy yakınındaki durak 0. */
  hopsOf(b) {
    if (!this.hops) {
      this.hops = new Map(); let edge = this.buildings.filter((q) => q.type === 'stop' && q.built && !this.isFar(q)).map((q) => q.id); for (const id of edge) this.hops.set(id, 0);
      for (let d = 1; edge.length; d++) { const next = []; for (const id of edge) for (const l of this.lines) { const o = l.a === id ? l.b : l.b === id ? l.a : 0; if (typeof o === 'number' && o && !this.hops.has(o)) { this.hops.set(o, d); next.push(o); } } edge = next; }
    }
    return this.hops.get(b.id) ?? Infinity;
  },
  /** Rayın geçebileceği kareler; ağaçlar kesilir, evlerin ve tarlaların içinden geçmez. */
  railCost(i, under) {
    if (under) { const x = i % N, y = (i / N) | 0; return x < 1 || y < 1 || x > N - 2 || y > N - 2 ? Infinity : 1; } // metro her şeyin altından geçer
    const b = this.bmap[i] && this.byId.get(this.bmap[i]); if (b && !OPEN.has(b.type)) return Infinity;
    if (this.lair[i] || this.corrupt[i]) return Infinity; const c = this.walkCost(i); return c === Infinity ? Infinity : this.terrain[i] === FOREST ? 2 : this.hill[i] === 2 || this.ford[i] ? 3 : 1;
  },
  /** a'dan b'ye kare listesi; yoksa null. */
  routeFor(a, b, kind) {
    const cost = VEHICLES[kind].rail ? (i) => this.railCost(i, VEHICLES[kind].under) : this.walkCost; let best = null;
    for (const [x, y] of [[a.x, a.y + a.h], [a.x + a.w - 1, a.y + a.h], [a.x + a.w, a.y], [a.x - 1, a.y], [a.x, a.y - 1]]) {
      if (!inside(x, y) || cost(y * N + x) === Infinity || (VEHICLES[kind].under && this.walkCost(y * N + x) === Infinity)) continue;
      const p = findPath(x, y, b, cost, VEHICLES[kind].rail ? 1 : 0.5); if (p) { best = [y * N + x, ...p.reverse()]; break; }
    }
    return best;
  },
  lineCost(kind, tiles) { const v = VEHICLES[kind], c = { ...v.cost }; for (const [k, n] of Object.entries(v.rail ?? {})) c[k] = (c[k] ?? 0) + Math.ceil(n * tiles); return c; },
  /** Bu iki uç bağlanabilir mi? { ok, reason, cost, path } */
  canLink(a, ref, kind = 'cart', old = null) {
    const no = (reason, more) => ({ ok: false, reason, ...more }), v = VEHICLES[kind], e = this.endOf(ref);
    if (!a?.built || !e || (!e.camp && !e.built)) return no('Durak henüz bitmedi');
    if (!this.knows(v.tech)) return no(`${v.needs} buluşu gerekli`);
    if (!old && this.lines.some((l) => (l.a === a.id && l.b === ref) || (l.b === a.id && l.a === ref))) return no('Bu iki durak zaten bağlı');
    if (!old && this.linesOf(a).length >= ROUTE.most) return no(`Bir duraktan en çok ${ROUTE.most} hat çıkar`);
    if (e.camp && e.camp.lost) return no('Yurtları karanlığa düştü');
    if (e.camp && this.allies.find((q) => q.id === e.camp.id).bond < ROUTE.trust) return no(`Dostluk ${ROUTE.trust} olunca`);
    const path = this.routeFor(a, e, kind); if (!path) return no(v.rail ? 'Ray döşenecek açık yol yok' : 'Arabanın gideceği yol yok');
    const cost = this.lineCost(kind, path.length); if (Object.entries(cost).some(([k, n]) => this.res[k] < n)) return no('Kaynak yetersiz', { cost, path });
    return { ok: true, cost, path };
  },
  addLine(a, ref, kind = 'cart') {
    const c = this.canLink(a, ref, kind); if (!c.ok) return c; for (const [k, n] of Object.entries(c.cost)) this.res[k] -= n;
    const l = { id: this.nextId++, a: a.id, b: ref, kind, path: c.path, laid: 0, at: 0, dir: 1, wait: ROUTE.load, load: {}, hp: ROUTE.hp, hurt: 0 }; this.lines.push(l); this.mapLines();
    this.say(`${this.endName(l.a)} ile ${this.endName(l.b)} arasında ${VEHICLES[kind].name.toLocaleLowerCase('tr')} hattı kuruldu.`, 'good', a.x + 1, a.y + 1); return { ...c, line: l };
  },
  /** Hattın aracını değiştirir. Yalnız fark ödenir; ray zaten varsa yeniden döşenmez. */
  canRefit(l, kind) {
    const a = this.endOf(l.a), had = VEHICLES[l.kind], v = VEHICLES[kind]; if (kind === l.kind) return { ok: false, reason: 'Zaten bu araç çalışıyor' };
    if (had.rail && v.rail && !had.under && !v.under) { if (!this.knows(v.tech)) return { ok: false, reason: `${v.needs} buluşu gerekli` }; const cost = { ...v.cost }; return Object.entries(cost).some(([k, n]) => this.res[k] < n) ? { ok: false, reason: 'Kaynak yetersiz', cost } : { ok: true, cost, path: l.path, keep: true }; }
    return this.canLink(a, l.b, kind, l);
  },
  refitLine(l, kind) {
    const c = this.canRefit(l, kind); if (!c.ok) return c; for (const [k, n] of Object.entries(c.cost)) this.res[k] -= n;
    if (!c.keep) { this.unload(l); this.putOff(l); Object.assign(l, { path: c.path, laid: 0, at: 0, dir: 1, wait: ROUTE.load }); } l.kind = kind; this.mapLines(); return c;
  },
  dropLine(l) { this.unload(l); this.putOff(l); this.lines = this.lines.filter((q) => q !== l); this.mapLines(); },
  /** Yoldaki yük köye gider sayılır, yolcular iner. */
  unload(l) { for (const [k, n] of Object.entries(l.load)) this.gain(k, n); l.load = {}; delete l.out; },
  putOff(l) {
    const p = this.carAt(l);
    for (const v of this.villagers) if (v.ride === l.id || v.board === l.id) { const s = v.board === l.id && this.byId.get(v.inside); v.ride = v.board = v.stop = 0; v.inside = 0; v.path = null; v.hop = null; if (s) this.moveOut(v, s); else this.moveOut(v, { x: Math.floor(p.x), y: Math.floor(p.y), w: 1, h: 1 }); }
  },
  /** Yıkılan durağın hatları kapanır. removeBuilding çağırır. */
  cutLines(b) { for (const l of this.linesOf(b)) { this.dropLine(l); this.say(`${VEHICLES[l.kind].name} hattı kapandı, durağı yok.`, 'warning', b.x, b.y); } },
  /** Ray haritası: hattın bütün kareleri. Buraya bina kurulmaz. */
  mapLines() { this.rails = new Uint8Array(N * N); this.hops = null; for (const l of this.lines) if (VEHICLES[l.kind].rail && !VEHICLES[l.kind].under) for (const i of l.path) this.rails[i] = 1; for (const b of this.buildings) if (b.track) for (const i of b.track.path) this.rails[i] = 1; },

  // ---------- araç ----------
  carAt(l) {
    const p = l.path, k = Math.max(0, Math.min(p.length - 1, l.at)), i = Math.floor(k), a = p[i], b = p[Math.min(p.length - 1, i + 1)], f = k - i, x = a % N, y = (a / N) | 0;
    return { x: x + ((b % N) - x) * f + 0.5, y: y + (((b / N) | 0) - y) * f + 0.5, dx: ((b % N) - x) * l.dir, dy: (((b / N) | 0) - y) * l.dir };
  },
  carFull(l) { return Object.values(l.load).reduce((s, n) => s + n, 0) + Object.values(l.out ?? {}).reduce((s, n) => s + n, 0); },
  aboard(l) { return this.villagers.filter((v) => v.ride === l.id); },
  /** Tramvayı besleyen durak: hattında üreteç olan uç. */
  feeder(l) { const a = this.endOf(l.a), b = this.endOf(l.b), live = (q) => q && !q.camp && this.gridOf(q)?.nodes.some((o) => SOURCE[o.type]); return live(a) ? a : live(b) ? b : a; },
  /** Durağın istediği enerji: beslediği tramvayların toplamı. */
  tramNeed(b) { let n = 0; for (const l of this.lines) if (VEHICLES[l.kind].power && (l.a === b.id || l.b === b.id) && this.feeder(l) === b) n += VEHICLES[l.kind].power; return n; },
  /** 0–1: aracın şu anki gücü. */
  drive(l) {
    const v = VEHICLES[l.kind]; if (v.power) return this.feeder(l)?.pw ?? 0;
    if (v.coal) return (l.steam ?? 0) > 0 || (l.kind === 'lorry' && this.res.oil >= 1) || this.res.coal >= 1 || this.res.wood >= 3 ? 1 : 0; return 1;
  },
  /** Hat yolcu ve mal taşıyabiliyor mu? */
  running(l) { return !(l.hurt > 0) && !l.stuck && (!VEHICLES[l.kind].rail || l.laid >= l.path.length) && this.drive(l) > 0.1 && !(this.phase === 'night' && !VEHICLES[l.kind].night); },
  lineState(l) {
    const v = VEHICLES[l.kind]; if (l.hurt > 0) return `Araç onarılıyor, ${Math.ceil(l.hurt)} sn`; if (v.rail && l.laid < l.path.length) return `${v.under ? 'Tünel kazılıyor' : 'Ray döşeniyor'}: ${Math.floor(l.laid)}/${l.path.length} kare`; if (l.stuck) return 'Yol kapalı, araç bekliyor';
    if (this.drive(l) <= 0.1) return v.power ? 'Elektrik yok. Duraklardan birini Güç Direği ile hatta bağla' : 'Yakacak kömür ya da odun yok'; if (this.phase === 'night' && !v.night) return 'At arabası gece çalışmaz'; return l.wait > 0 ? 'Durakta yükleniyor' : 'Yolda';
  },
  updateLines(dt) {
    for (const l of [...this.lines]) {
      const v = VEHICLES[l.kind], a = this.endOf(l.a), b = this.endOf(l.b); if (!a || !b) { this.dropLine(l); continue; }
      if (v.rail && l.laid < l.path.length) { const was = Math.floor(l.laid); l.laid = Math.min(l.path.length, l.laid + ROUTE.lay * dt); for (let k = was; k < Math.floor(l.laid); k++) if (!v.under) this.layRail(l.path[k]); if (l.laid >= l.path.length) this.say(`${v.under ? 'Tünel' : 'Ray'} bitti, ${v.name.toLocaleLowerCase('tr')} yola çıkıyor.`, 'good', a.x, a.y); continue; }
      if (l.hurt > 0) { l.hurt -= dt; if (l.hurt <= 0) { l.hurt = 0; l.hp = ROUTE.hp; } continue; }
      if (l.wait > 0) { l.wait -= dt; if (l.wait <= 0) this.depart(l); continue; }
      const len = l.path.length - 1, next = l.path[Math.max(0, Math.min(len, l.dir > 0 ? Math.floor(l.at) + 1 : Math.ceil(l.at) - 1))], cost = v.rail ? 1 : this.walkCost(next);
      if (cost === Infinity) { this.reroute(l, a, b, dt); continue; } l.stuck = 0;
      const pull = this.drive(l); if (pull <= 0.1) continue;
      if (v.coal) { l.steam = (l.steam ?? 0) - dt; if (l.steam <= 0) { l.steam = v.coal; if (l.kind === 'lorry' && this.motorFuel(1)); else if (this.res.coal >= 1) this.res.coal--; else this.res.wood = Math.max(0, this.res.wood - 3); } }
      const old = Math.floor(l.at); l.at += (l.dir * v.speed * this.serviceFx('roads') * (this.law('freight') ? LAW_FX.freight : 1) * (this.walks('rail') ? PATHS.rail.fx : 1) * pull * dt) / Math.max(0.5, Math.min(2, cost)); if (!v.rail && Math.floor(l.at) !== old) this.wear(next);
      const car = this.carAt(l); for (const o of this.villagers) if (o.ride === l.id) { o.x = car.x; o.y = car.y; }
      if (l.dir > 0 ? l.at >= len : l.at <= 0) this.arrive(l); else if (!v.under) this.ambush(l, car, dt);
    }
  },
  /** Ray döşenen karedeki ağaç kesilir, çiçek ve iz silinir. */
  layRail(i) { if (this.terrain[i] === FOREST) { this.gain('wood', this.amount[i] * 0.5); this.amount[i] = 0; this.terrain[i] = GRASS; this.unfavor(i); this.field = null; this.regions = null; } this.bloom[i] = this.tread[i] = 0; this.emit({ type: 'hammer', x: (i % N) + 0.5, y: ((i / N) | 0) + 0.5 }); },
  reroute(l, a, b, dt) {
    l.stuck = (l.stuck || 0) + dt; if (l.again > this.now) return; l.again = this.now + 5;
    const p = this.routeFor(a, b, l.kind); if (!p) return; const c = this.carAt(l); let best = 0, bd = Infinity; p.forEach((i, k) => { const d = Math.hypot((i % N) + 0.5 - c.x, ((i / N) | 0) + 0.5 - c.y); if (d < bd) { bd = d; best = k; } }); l.path = p; l.at = best; l.stuck = 0;
  },
  /** Düşman yoldaki aracı vurur. */
  ambush(l, car, dt) {
    const near = this.enemies.filter((e) => !e.home && e.hp > 0 && Math.hypot(e.x - car.x, e.y - car.y) < 1.4).length; if (!near) return;
    l.hp -= near * ROUTE.bite * dt; if (l.hp > 0) return;
    const n = Math.round(this.carFull(l)); l.load = {}; this.loseOut(l); for (const v of this.aboard(l)) v.hp -= 8; this.putOff(l); l.hurt = ROUTE.fix; l.at = 0; l.dir = 1; l.wait = ROUTE.load; this.emit({ type: 'collapse', x: car.x, y: car.y, size: 1 });
    this.say(`Düşman ${VEHICLES[l.kind].name.toLocaleLowerCase('tr')} hattını vurdu${n ? `, ${n} birim mal gitti` : ''}.`, 'critical', car.x, car.y);
  },
  /** Aracın bulunduğu uç: 0 = a, 1 = b. */
  tipOf(l) { return l.at <= 0.01 ? [l.a, l.b] : [l.b, l.a]; },
  arrive(l) {
    const len = l.path.length - 1; l.at = l.dir > 0 ? len : 0; l.dir = -l.dir; l.wait = ROUTE.load; const [here] = this.tipOf(l), e = this.endOf(here); l.trips = (l.trips ?? 0) + 1;
    if (e.camp) return this.barterStop(l, e.camp); this.dropOut(l, e);
    for (const [k, n] of Object.entries(l.load)) if (!this.isFar(e)) { this.gain(k, n); l.moved = (l.moved ?? 0) + n; } else (e.hold ??= {})[k] = (e.hold[k] ?? 0) + n;
    l.load = {}; for (const v of this.aboard(l)) { v.ride = v.stop = 0; v.inside = 0; v.path = null; v.hop = null; this.moveOut(v, e); }
  },
  /** Yükler ve yolcular biner. Taşıyacak bir şey yoksa durakta bekler. */
  depart(l) {
    if (!this.running(l)) { l.wait = 1; return; }
    const [here, there] = this.tipOf(l), e = this.endOf(here), o = this.endOf(there), v = VEHICLES[l.kind];
    if (!e.camp && !o.camp && this.hopsOf(o) < this.hopsOf(e)) for (const [k, n] of Object.entries(e.hold ?? {})) { const m = Math.min(n, v.cargo - this.carFull(l)); if (m <= 0) continue; l.load[k] = (l.load[k] ?? 0) + m; e.hold[k] -= m; if (e.hold[k] < 0.01) delete e.hold[k]; }
    this.loadOut(l, e, o);
    let seats = v.seats; if (!e.camp) for (const p of this.villagers) if (p.board === l.id && p.inside === here && seats-- > 0) { p.ride = l.id; p.board = 0; p.inside = p.stop; }
    const called = !o.camp && ((this.hopsOf(e) < this.hopsOf(o) && this.held(o) >= 5) || this.cargoFor(l, o, e).length > 0 || this.villagers.some((p) => p.board === l.id && p.inside === there)); // öbür uçta iş var
    if (this.carFull(l) || seats < v.seats || called || e.camp || (o.camp && l.traded !== this.day && this.canBarter(o.camp))) return; l.wait = 1;
  },
  canBarter(q) { const d = ALLIES[q.id]; return !q.lost && this.phase === 'day' && this.res[d.likes] >= ROUTE.gives + ROUTE.spare; },
  /** Komşu yurduna varan araç günde bir kez takas yapar; karşılığı durağa döner. */
  barterStop(l, q) {
    const d = ALLIES[q.id], n = Math.round(Math.min(VEHICLES[l.kind].cargo, ROUTE.takes[l.kind]) * (this.has('post') ? ROUTE.post : 1)); if (l.traded === this.day || !this.canBarter(q)) return; l.traded = this.day;
    this.res[d.likes] -= ROUTE.gives; l.load[d.gives] = n; this.shiftBond(this.allies.find((a) => a.id === q.id), ROUTE.warm); this.say(`${d.name} yurduyla takas yapıldı, araç ${n} birim malla dönüyor.`, 'good', q.x, q.y);
  },

  // ---------- yolcu ----------
  /** Uzun yolda araca binmek yürümekten çabuksa ineceği ve bineceği durak; yoksa null. */
  hopFor(v, rect) {
    const x = Math.floor(v.x), y = Math.floor(v.y), far = rectDist(x, y, rect); if (far < ROUTE.ride || v.mount || v.noride > this.now) return null;
    const pace = VILLAGER.speed * this.paceOf(v); let best = null, bt = (far * 1.15) / pace - 3;
    for (const l of this.lines) if (typeof l.b === 'number' && this.running(l)) {
      const a = this.endOf(l.a), b = this.endOf(l.b), ride = l.path.length / (VEHICLES[l.kind].speed * this.drive(l)) + ROUTE.load * 1.5; if (!a || !b) continue;
      for (const [s, o] of [[a, b], [b, a]]) { const t = ((rectDist(x, y, s) + rectDist(o.x, o.y, rect)) * 1.15) / pace + ride; if (t < bt && this.canReach(v, s)) { bt = t; best = { line: l.id, from: s.id, to: o.id }; } }
    }
    return best;
  },
  /** goTo çağırır: köylü araca binecekse durağa yürütür. Binmeyecekse null. */
  toStop(v, rect, dt) {
    const key = `${rect.x},${rect.y}`;
    if (v.hop?.g !== key) { if (v.path && v.goal === key) return null; v.hop = { g: key, ...(this.hopFor(v, rect) ?? {}) }; }
    if (!v.hop.line) return null; const l = this.lines.find((q) => q.id === v.hop.line), s = this.byId.get(v.hop.from); if (!l || !s || !this.running(l)) { v.hop = { g: key }; v.path = null; return null; }
    const r = this.walk(v, s, VILLAGER.speed * this.paceOf(v), dt, this.tubes);
    if (r === 'blocked') { v.hop = { g: key }; return null; }
    if (r === 'there') { v.board = l.id; v.stop = v.hop.to; v.inside = s.id; v.path = null; v.queued = 0; v.working = false; } return 'going';
  },
  /** Durakta bekleyen ya da araçtaki köylü. */
  travel(v, dt) {
    const l = this.lines.find((q) => q.id === (v.ride || v.board)); if (!l) { const b = this.byId.get(v.inside); v.ride = v.board = v.stop = 0; v.inside = 0; v.hop = null; v.path = null; if (b) this.moveOut(v, b); return; }
    if (v.ride) return; v.queued = (v.queued ?? 0) + dt; if (v.queued < ROUTE.patience && this.running(l)) return;
    const s = this.byId.get(v.inside); v.board = v.stop = 0; v.inside = 0; v.hop = null; v.path = null; v.noride = this.now + 60; if (s) this.moveOut(v, s); // beklemekten vazgeçti
  },
};
