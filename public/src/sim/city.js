// Şehirleşme: mahalle değeri, ev sınıfları, su şebekesi, yerleşim rütbesi, belediye kararları ve imar alanları. Yöntemler World sınıfına eklenir (world.js sonu).
import { FUND, FUNDS, PATHS, N, GRASS, FOREST, STONE, WATER, BUILDINGS, CLASSES, CITY, WORTH, RANKS_CITY, LAWS, LAW_FX, CARE, ZONES, ZONE, GRID, BLOOMS, CRAFT } from './data.js';
import { rectDist } from './path.js';
import { dice } from './lore.js';

const gap = (a, b) => Math.hypot(Math.max(0, b.x - a.x - a.w, a.x - b.x - b.w), Math.max(0, b.y - a.y - a.h, a.y - b.y - b.h));
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
/** Binaya bitişik kareler. */
const ring = (b, fn) => { for (let y = b.y - 1; y <= b.y + b.h; y++) for (let x = b.x - 1; x <= b.x + b.w; x++) if (inside(x, y) && (x < b.x || y < b.y || x >= b.x + b.w || y >= b.y + b.h)) fn(y * N + x, x, y); };

export const City = {
  freshCity() { this.city = { rank: 0, laws: [], poor: 0, spent: 0, lack: {}, told: {} }; },
  /** Şehirleşme başladı mı? Evler ancak belediye kurulunca sınıf atlar. */
  get civic() { return this.has('townhall'); },
  isHome(b) { return BUILDINGS[b.type].home !== undefined; },
  classOf(b) { return b.cls ?? BUILDINGS[b.type].home ?? 0; },
  /** En yüksek ev sınıfı; büyük yapılar daha ileri gider. */
  get homes() { return this.buildings.filter((b) => b.built && this.isHome(b)); },

  // ---------- mahalle değeri ----------
  /** Bir yerin değeri: { v, list: [ad, pay] }. */
  worthOf(b) {
    const by = {}, list = []; let v = 0;
    for (const o of this.buildings) {
      const w = o.built && o !== b && WORTH[o.type]; if (!w) continue;
      const d = gap(o, b); if (d > w[1]) continue;
      let k = w[0] * (1 - (0.6 * d) / w[1]) * (w[0] > 0 && this.walks('garden') ? PATHS.garden.fx : 1);
      if (k < 0) k *= (this.law('industry') ? 2 : 1) * (this.zoneAt(o) === ZONE.work ? ZONE.calm : 1); else if (o.type === 'park' && this.law('green')) k *= LAW_FX.green;
      (by[o.type] ??= []).push(k);
    }
    const add = (name, n) => { if (Math.abs(n) >= 0.05) { v += n; list.push([name, n]); } };
    for (const [t, a] of Object.entries(by)) add(BUILDINGS[t].name, a.sort((p, q) => Math.abs(q) - Math.abs(p)).slice(0, CITY.same).reduce((s, n) => s + n, 0));
    let bloom = 0, trees = 0, sea = 0, dark = 0, road = false;
    for (let y = b.y - 5; y < b.y + b.h + 5; y++) for (let x = b.x - 5; x < b.x + b.w + 5; x++) if (inside(x, y)) { const i = y * N + x; if (this.bloom[i]) bloom++; if (this.terrain[i] === FOREST) trees++; else if (this.terrain[i] === WATER) sea++; if (this.corrupt[i]) dark++; }
    ring(b, (i) => { if (this.road[i]) road = true; });
    add('Çiçekler', Math.min(3, bloom / 6) * (this.knows('parks') ? 1 : 0.5) * (this.law('green') ? LAW_FX.green : 1)); add('Ağaçlar', Math.min(1.5, trees / 16)); add('Su kıyısı', Math.min(1, sea / 20)); add('Bozuk toprak', -Math.min(6, dark / 2)); if (road) add('Yola bakıyor', this.knows('paving') ? 1.5 : 0.5);
    for (const [t, n] of [...this.wardWorth(b), ...this.avenueWorth(b), ...(this.masterworkWorth?.(b) ?? [])]) add(t, n); add('Çöp', this.trashWorth(b));
    list.sort((p, q) => q[1] - p[1]); return { v, list };
  },
  /** Katman için bütün haritanın değeri: -1 kötü, 1 çok değerli. */
  worthMap() {
    const out = new Float32Array(N * N);
    for (const o of this.buildings) { const w = o.built && WORTH[o.type]; if (w) this.eachTile(o.x + o.w / 2 - 0.5, o.y + o.h / 2 - 0.5, w[1] + o.w / 2, (i, x, y) => { out[i] += w[0] * (1 - (0.6 * Math.min(w[1], gap(o, { x, y, w: 1, h: 1 }))) / w[1]); }); }
    for (let i = 0; i < N * N; i++) out[i] = Math.abs(out[i]) < 0.4 ? 0 : Math.max(-1, Math.min(1, out[i] / 11)); return out;
  },

  // ---------- su ve elektrik ----------
  /** Yolların altından giden borular: su kulesinden yola bitişik evlere. { byHome: Map(ev -> kule), of: Map(kule -> evler) } */
  get pipes() {
    const now = Math.floor(this.now / 2); if (this.pipeCache?.at === now) return this.pipeCache;
    const byHome = new Map(), of = new Map(), towers = this.buildings.filter((b) => b.type === 'watertower' && b.built);
    if (towers.length) {
      const at = new Map(); for (const h of this.homes) ring(h, (i) => { if (this.road[i]) (at.get(i) ?? at.set(i, []).get(i)).push(h); });
      for (const t of towers) {
        const most = this.flowOf(t), mine = [], seen = new Set(), line = [], take = (h) => { if (mine.length < most && !byHome.has(h.id)) { byHome.set(h.id, t); mine.push(h); } };
        for (const h of this.homes) if (gap(t, h) <= 2) take(h);
        ring(t, (i) => { if (this.road[i]) { seen.add(i); line.push([i, 0]); } });
        for (let q = 0; q < line.length && mine.length < most; q++) { const [i, d] = line[q]; for (const h of at.get(i) ?? []) take(h); if (d >= CITY.pipe) continue; const x = i % N, y = (i / N) | 0; for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const j = (y + dy) * N + x + dx; if (inside(x + dx, y + dy) && this.road[j] && !seen.has(j)) { seen.add(j); line.push([j, d + 1]); } } }
        of.set(t.id, mine);
      }
    }
    return (this.pipeCache = { at: now, byHome, of });
  },
  /** Kulenin besleyebildiği ev sayısı. */
  flowOf(t) { return this.buildingCorrupted(t) ? 0 : t.pw >= 0.4 ? CITY.homes : CITY.hand; },
  piped(b) { return this.pipes.byHome.has(b.id); },
  /** Ev elektrikli mi? Çalışan bir hattın direğine yakın olmalı. */
  wired(b) { return this.grids.some((g) => g.make > 0 && g.nodes.some((n) => gap(n, b) <= (n.type === 'pole' ? GRID.reach : 1))); },

  // ---------- ev sınıfları ----------
  close(b, types, r) { return this.buildings.some((o) => o.built && o !== b && types.includes(o.type) && gap(o, b) <= r); },
  /** Bu sınıfın istedikleri: { text, ok } listesi. */
  homeNeeds(b, k, worth = this.worthOf(b).v) {
    const c = CLASSES[k], out = [], need = (text, ok) => out.push({ text, ok: !!ok }), use = Object.keys(c.use ?? {});
    if (k === 1) { need('9 kare içinde çeşme ya da su şebekesi', this.close(b, ['well'], 9) || this.piped(b)); need('18 kare içinde Pazar', this.close(b, ['market'], 18)); need('Sofrada 2 çeşit yemek', (this.table?.kinds ?? 0) >= 2); }
    if (k === 2) { let road = false; ring(b, (i) => { if (this.road[i]) road = true; }); need('Kapısının önünde yol', road); need('20 kare içinde Şifahane', this.close(b, ['infirmary', 'hospital'], 20)); need('20 kare içinde Okul ya da Bilge Evi', this.close(b, ['school', 'library', 'university'], 20)); }
    if (k === 3) { need('Su şebekesi (yolla Su Kulesine bağlı)', this.piped(b)); need('Elektrik (yakınında çalışan bir Güç Direği)', this.wired(b)); need('20 kare içinde Tiyatro ya da Köy Odası', this.close(b, ['theatre', 'tavern', 'cinema'], 20)); }
    if (k === 4) { need('Kanalizasyon buluşu', this.knows('sewer')); need('12 kare içinde hat bağlı bir Durak', this.lines.some((l) => [l.a, l.b].some((id) => { const s = this.byId.get(id); return s && gap(s, b) <= 12; }))); need('26 kare içinde Üniversite', this.close(b, ['university'], 26)); }
    if (use.length) need(`Evlere yetecek ${use.map((g) => ({ cloth: 'kumaş', honey: 'bal', gem: 'mücevher' })[g]).join(', ')}`, use.every((g) => this.city.lack[g] !== this.day && (this.res[g] ?? 0) >= 1));
    need(`Mahalle değeri ${CITY.worth[k]} (şimdi ${String(Math.round(worth * 10) / 10).replace('.', ',')})`, worth >= CITY.worth[k]);
    if ((c.age ?? 0) > this.age) out.push({ text: 'Daha ileri bir çağ', ok: false });
    return out;
  },
  /** Evin şu an hak ettiği sınıf. */
  homeAim(b) { const w = this.worthOf(b).v, floor = BUILDINGS[b.type].home ?? 0; let k = floor; while (k + 1 < CLASSES.length && this.homeNeeds(b, k + 1, w).every((q) => q.ok)) k++; return k; },
  classCost(k) { return CLASSES[k].cost ?? {}; },
  canRefine(k) { return Object.entries(this.classCost(k)).every(([g, n]) => (this.res[g] ?? 0) >= n + (g === 'wood' || g === 'stone' ? CITY.spare : 0)); },
  classDawn() {
    if (!this.civic) return;
    const full = this.homes.filter((b) => this.residents(b).length), use = {}; let up = 0, down = 0, first = null;
    for (const b of full) for (const [g, n] of Object.entries(CLASSES[this.classOf(b)].use ?? {})) use[g] = (use[g] ?? 0) + (n * this.residents(b).length) / 10;
    for (const [g, n] of Object.entries(use)) { const eat = Math.ceil(n), got = Math.min(eat, Math.floor(this.res[g] ?? 0)); this.res[g] -= got; if (got < eat) this.city.lack[g] = this.day; }
    for (const b of full) {
      const k = this.classOf(b), aim = this.homeAim(b);
      b.rise = aim > k ? Math.max(0, b.rise ?? 0) + 1 : aim < k ? Math.min(0, b.rise ?? 0) - 1 : 0;
      if (b.rise >= CITY.up && this.canRefine(k + 1)) { for (const [g, n] of Object.entries(this.classCost(k + 1))) this.res[g] -= n; b.cls = k + 1; b.rise = 0; up++; first ??= b; this.emit({ type: 'built', x: b.x + b.w / 2, y: b.y + b.h / 2 }); }
      else if (b.rise <= -CITY.down) { b.cls = k - 1; b.rise = 0; down++; first ??= b; }
    }
    if (up) this.say(up > 1 ? `${up} ev sınıf atladı.` : `Bir ev ${CLASSES[this.classOf(first)].name.toLocaleLowerCase('tr')} oldu.`, 'good', first.x, first.y);
    else if (down) this.say(`${down} ev eski sınıfına düştü. Eksikleri görmek için eve tıkla.`, 'warning', first.x, first.y);
    const worth = full.length ? full.reduce((s, b) => s + this.worthOf(b).v, 0) / full.length : 0; this.city.worth = worth;
    this.mood(worth >= 10 ? 2 : worth >= 5 ? 1 : worth < -1 ? -2 : 0);
  },
  /** Vergiye esas kişi sayısı: konakta oturan köylü evindekinden çok verir. */
  taxHeads() { return this.civic ? this.villagers.reduce((s, v) => { const h = this.byId.get(v.home); return s + (h ? CLASSES[this.classOf(h)].tax * this.wardTax(h) : 1); }, 0) : this.villagers.length; },
  /** Oturduğu evin işe katkısı. */
  homeFx(v) { const h = v.home && this.byId.get(v.home); return h?.cls || BUILDINGS[h?.type]?.home ? 1 + CLASSES[this.classOf(h)].work : 1; },
  cityRisk(v) {
    const h = v.home && this.byId.get(v.home); const cure = this.serviceFx('health') * this.degreeFx('doctor') * (this.devotionRiskFx?.() ?? 1); if (!h) return (this.law('clean') ? LAW_FX.clean : 1) * cure;
    return (this.law('clean') ? LAW_FX.clean : 1) * cure * this.trashRisk(h) * (this.airRisk?.(h) ?? 1) * (this.close(h, ['bath'], 14) ? 0.7 : 1) * (this.city.rank && this.piped(h) ? (this.knows('sewer') ? 0.5 : 0.8) : 1);
  },

  // ---------- rütbe ----------
  /** Bir sonraki rütbenin istedikleri; en üstteyse null. */
  rankGoals() {
    const r = RANKS_CITY[this.city.rank + 1]; if (!r) return null; const out = [];
    out.push({ text: 'Köylü', now: this.villagers.length, need: r.pop, go: 'house' });
    for (const t of r.has ?? []) out.push({ text: BUILDINGS[t].name, now: this.has(t) ? 1 : 0, need: 1, go: t });
    if (r.homes) out.push({ text: `${CLASSES[r.homes[0]].name}nde${r.homes[0] < 3 ? ' ya da iyisinde' : ''} oturan`.replace('Konaknde', 'Konakta'), now: this.homes.reduce((n, b) => n + (this.classOf(b) >= r.homes[0] ? this.residents(b).length : 0), 0), need: r.homes[1], go: 'class' });
    for (const g of out) g.done = g.now >= g.need; return out;
  },
  get rankName() { return RANKS_CITY[this.city.rank].name; },
  watchRank() {
    if (this.day < 2 || !this.rankGoals()?.every((g) => g.done)) return;
    const r = RANKS_CITY[++this.city.rank]; this.say(`${r.name} oldunuz! ${r.text}`, 'good', ...this.placeOf('townhall')); this.chronicle(`Yerleşim artık bir ${r.name.toLocaleLowerCase('tr')}.`, 'pop'); this.mood(8); this.emit({ type: 'age', x: this.center.x + 1.5, y: this.center.y + 1.5 });
  },
  cityGuests() { return Math.max(0, this.city.rank - 1) + (this.city.fair >= this.day ? FUND.guests : 0) + (this.law('open') ? 1 : 0); },

  // ---------- kararlar ve bütçe ----------
  /** Karar bugün işliyor mu? */
  law(id) { return this.city?.poor !== this.day && !!this.city?.laws.includes(id) && this.civic; },
  get lawSlots() { return this.civic ? Math.max(1, this.city.rank) + ((this.parliamentSeats?.() ?? 0) >= 3 ? 1 : 0) + (this.charterExtraLawSlot?.() ?? 0) : 0; },
  setLaw(id) {
    const c = this.city, on = c.laws.includes(id); if (on) { c.laws = c.laws.filter((k) => k !== id); return { ok: true }; }
    if (!this.civic) return { ok: false, reason: 'Belediye gerekli' }; if (c.laws.length >= this.lawSlots) return { ok: false, reason: `Aynı anda ${this.lawSlots} karar olabilir` };
    c.laws.push(id); return { ok: true };
  },
  /** Bir kararın günlük bedeli: kalabalık büyüdükçe artar. */
  lawCost(id) { return Math.round(LAWS[id].cost * (1 + Math.max(0, this.villagers.length - 30) / 40) * (this.parliamentDiscount?.() ?? 1) * (this.charterLawDiscount?.() ?? 1)); },
  // ---------- yatırımlar ----------
  fundCost(id) { return Math.round(FUNDS[id].cost * FUND.dear ** (this.city.funds?.[id] ?? 0)); },
  canFund(id) {
    const no = (reason) => ({ ok: false, reason }), f = FUNDS[id]; if (!this.civic) return no('Belediye gerekli'); if (this.city.rank < f.rank) return no(`${RANKS_CITY[f.rank].name} olunca`);
    if (id === 'scholar' && !this.tech.active) return no('Süren araştırma yok'); if (id === 'arms' && this.city.arms === this.day) return no('Bu gece için alındı'); if (id === 'fair' && this.city.fair >= this.day) return no('Fuar sürüyor');
    return this.res.gold < this.fundCost(id) ? no(`${this.fundCost(id)} altın gerekli`) : { ok: true };
  },
  fund(id) {
    const c = this.canFund(id); if (!c.ok) return c; const q = this.city, at = this.placeOf('townhall'); this.res.gold -= this.fundCost(id); (q.funds ??= {})[id] = (q.funds[id] ?? 0) + 1;
    if (id === 'scholar') this.tech.progress = Math.min(this.techWork(this.tech.active) - 1, this.tech.progress + this.techWork(this.tech.active) * FUND.scholar);
    if (id === 'arms') q.arms = this.day; if (id === 'bulk') for (const [k, n] of Object.entries(FUND.stock)) this.gain(k, n); if (id === 'fair') { q.fair = this.day + FUND.fair - 1; this.mood(FUND.joy); }
    if (id === 'plant') { const homes = this.homes; for (let k = 0, n = 0; k < 600 && n < FUND.plant && homes.length; k++) { const h = homes[k % homes.length], x = h.x + Math.floor(dice(this.seed, this.day * 97 + k, 331) * 9) - 3, y = h.y + Math.floor(dice(this.seed, this.day * 97 + k, 332) * 9) - 3; if (inside(x, y) && this.plantAt(y * N + x, n % 3 === 0, k)) n++; } this.field = null; this.regions = null; }
    this.say(`${FUNDS[id].name} tamamlandı. ${FUNDS[id].text}`, 'good', ...at); return { ok: true };
  },
  /** Boş kareye ağaç ya da çiçek diker; dikildiyse true. */
  plantAt(i, tree, k) { if (this.terrain[i] !== GRASS || this.bmap[i] || this.road[i] || this.bloom[i] || this.corrupt[i] || this.rails?.[i]) return false; if (tree) { this.terrain[i] = FOREST; this.amount[i] = 8; this.fruit[i] = this.ripe[i] = 0; } else this.bloom[i] = 1 + Math.floor(dice(this.seed, this.day * 43 + k, 322) * (BLOOMS.length - 1)); return true; },
  /** Günlük gider: { laws, care, svc, pay, sum }. */
  cityBill() { const laws = this.city.laws.reduce((s, k) => s + this.lawCost(k), 0), care = this.buildings.reduce((s, b) => s + (b.built ? CARE[b.type] ?? 0 : 0), 0), svc = this.servicesCost(), pay = this.wages(); return { laws, care, svc, pay, sum: laws + care + svc + pay }; },
  cityDawn() {
    const c = this.city, bill = this.cityBill(); this.pipeCache = null;
    this.trashDawn(); this.classDawn(); this.watchRank(); this.greenDawn();
    c.spent = Math.min(bill.sum, Math.floor(this.res.gold)); this.res.gold -= c.spent;
    if (c.spent < bill.sum) { if (c.poor < this.day - 1) this.say('Hazine giderlere yetmedi: bugün kararlar ve hizmetler işlemiyor, tiyatro ve hamam kapalı.', 'warning', ...this.placeOf('townhall')); c.poor = this.day; return; }
    if (this.law('fete')) this.mood(LAW_FX.fete); if (this.law('levy')) this.mood(-LAW_FX.grumble);
    this.mood(Math.min(4, this.count('theatre') * 2) + Math.min(2, this.count('bath')) + this.serves('culture'));
    const gain = this.count('bank') ? Math.min(CITY.bankMost * this.count('bank'), Math.floor(this.res.gold * CITY.bank)) : 0; if (gain) { this.res.gold += gain; } c.interest = gain;
    if (this.count('post')) for (const a of this.allies) if (a.bond > 0) a.bond = Math.min(100, a.bond + 1);
    this.modernDawn(); this.parliamentDawn?.(); this.crime(); this.streetDawn();
  },
  count(type) { return this.buildings.reduce((s, b) => s + (b.type === type && b.built ? 1 : 0), 0); },
  /** Büyük yerleşimde hırsız: hazineden bir pay çalar. */
  crime() {
    if (this.city.rank < 3 || this.res.gold < 40) return;
    const p = CITY.theft * (this.law('watch') ? LAW_FX.watch : 1) * (this.law('open') ? 1.5 : 1) * (this.has('bank') ? 1.3 : 1) * (this.morale > 70 ? 0.6 : this.morale < 35 ? 1.6 : 1) * (this.has('precinct') ? 0.35 : 1);
    if (dice(this.seed, this.day, 311) >= p) return; const n = Math.round(this.res.gold * (0.08 + dice(this.seed, this.day, 312) * 0.1) * this.exposed()); this.res.gold -= n; this.say(`Gece hırsızlar hazineden ${n} altın çaldı.`, 'warning', ...this.placeOf('bank', 'market'));
  },

  // ---------- yangın ve su, saniyede bir ----------
  cityTick() {
    this.streetTick(); this.siteWatch(); const sec = Math.floor(this.now), houses = this.buildings.some((b) => b.type === 'firehouse' && b.built);
    if (houses) for (const b of this.buildings) if (b.fire > 0 && this.close(b, ['firehouse'], CITY.cover)) { b.fire -= 1.5; if (!(b.fire > 0)) { delete b.fire; delete b.leapt; this.say('Tulumbacılar yangını söndürdü.', 'good', b.x, b.y); } }
    if (this.city.rank >= 2 && this.phase === 'day' && sec % 60 === 30 && !this.fireDay(this.day)) {
      this.city.blaze = this.day; if (dice(this.seed, this.day, 301) < CITY.fire * (this.law('watch') ? LAW_FX.watch : 1)) { const list = this.buildings.filter((b) => this.burns(b) && !this.isBarrier(b.type) && !this.close(b, ['firehouse'], CITY.cover)); if (list.length) this.ignite(list[Math.floor(dice(this.seed, this.day, 302) * list.length)]); }
    }
    if (sec % CITY.zone === 0 && this.phase === 'day') this.zoneBuild();
  },
  fireDay(d) { return this.city.blaze === d; },

  // ---------- imar alanları ----------
  zoneAt(b) { return this.zone[(b.y + (b.h >> 1)) * N + b.x + (b.w >> 1)]; },
  canZone() { return this.knows('zoning') ? { ok: true } : { ok: false, reason: 'İmar Planı buluşu gerekli' }; },
  /** Dikdörtgeni boyar; hepsi zaten o türdeyse siler. */
  paintZone(kind, x0, y0, x1, y1) {
    const c = kind === ZONE.keep ? { ok: true } : this.canZone(); if (!c.ok) return c; const list = [];
    for (let y = Math.max(0, y0); y <= Math.min(N - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(N - 1, x1); x++) { const i = y * N + x; if (!this.fog[i] && this.terrain[i] !== WATER) list.push(i); }
    if (!list.length) return { ok: false, reason: 'Burası boyanamaz' }; const off = list.every((i) => this.zone[i] === kind);
    for (const i of list) this.zone[i] = off ? 0 : kind; this.zoned = null; return { ok: true, off, n: list.length };
  },
  get zoneTiles() { if (!this.zoned) { this.zoned = [null, [], [], [], []]; for (let i = 0; i < N * N; i++) if (this.zone[i]) this.zoned[this.zone[i]].push(i); } return this.zoned; },
  /** Konut alanında en iyi boş ev yeri; yoksa null. */
  zoneSpot(type = 'house') {
    const d = BUILDINGS[type], tiles = this.zoneTiles[ZONE.home]; let best = null, bs = -Infinity; if (!tiles.length) return null;
    const x0 = tiles.reduce((m, i) => Math.min(m, i % N), N), y0 = (tiles[0] / N) | 0, c = this.center;
    for (const i of tiles) {
      const x = i % N, y = (i / N) | 0; if (this.bmap[i] || (x - x0) % (d.w + 1) && !this.road[Math.max(0, i - 1)]) continue; let ok = true, road = 0;
      for (let ty = y; ok && ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) { const j = ty * N + tx; if (!inside(tx, ty) || this.zone[j] !== ZONE.home || this.bmap[j] || this.road[j] || this.terrain[j] !== GRASS || this.corrupt[j]) { ok = false; break; } }
      if (!ok) continue; ring({ x, y, w: d.w, h: d.h }, (j) => { if (this.bmap[j]) ok = false; if (this.road[j]) road++; }); if (!ok) continue; // evlerin arasında sokak kalsın
      const s = Math.min(3, road) * 4 - Math.hypot(x - c.x, y - c.y) * 0.3 - ((y - y0) % (d.h + 1) ? 2 : 0); if (s > bs && this.canPlace(type, x, y).ok) { bs = s; best = { x, y }; }
    }
    return best;
  },
  /** Yer azaldıkça köylüler konut alanına kendiliğinden ev kurar. */
  zoneBuild() {
    if (!this.zoneTiles[ZONE.home].length || this.villagers.length < this.housing - 3 || this.buildings.some((b) => !b.built && this.isHome(b)) || this.meals < this.villagers.length) return;
    const type = this.knows('apartment') && this.city.rank >= 3 && this.res.block >= 60 && this.res.iron >= 20 && BUILDINGS.apartment ? 'apartment' : 'house', q = Object.entries(BUILDINGS[type].cost); if (q.some(([k, n]) => this.res[k] < n + (k === 'wood' ? CITY.spare : 0))) return;
    const s = this.zoneSpot(type); if (!s) return type === 'apartment' ? this.zoneRenew() || this.zoneRise() : this.zoneRise(); if (this.place(type, s.x, s.y).ok && !this.city.told.zone) { this.city.told.zone = 1; this.say('Köylüler konut alanına kendileri ev kurmaya başladı.', 'good', s.x, s.y); }
  },
  /** Konut alanı dolunca en değerli yerdeki evin katı çıkılır. */
  zoneRise() {
    const list = this.homes.filter((b) => this.zoneAt(b) === ZONE.home && this.canUpgrade(b).ok && Object.entries(this.upgradeCost(b)).every(([k, n]) => this.res[k] >= n + CITY.spare)); if (!list.length || this.buildings.some((b) => b.up !== undefined && this.isHome(b))) return false;
    const b = list.map((b) => [b, this.worthOf(b).v - b.lv * 2]).sort((p, q) => q[1] - p[1] || p[0].id - q[0].id)[0][0]; this.upgrade(b);
    if (!this.city.told.rise) { this.city.told.rise = 1; this.say('Konut alanında yer kalmadı, köylüler evlerine kat çıkıyor.', 'good', b.x + 1, b.y + 1); } return true;
  },
  /** Kentsel dönüşüm: çevresi boş, küçük bir evin yerine apartman kurulur. Oturanlar bitene dek başka eve geçer. */
  zoneRenew() {
    const d = BUILDINGS.apartment, free = (h, x, y) => { for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) { const i = ty * N + tx; if (!inside(tx, ty) || this.zone[i] !== ZONE.home || (this.bmap[i] && this.bmap[i] !== h.id) || this.road[i] || this.terrain[i] !== GRASS || this.corrupt[i] || this.fog[i]) return false; } return true; };
    for (const h of this.homes.filter((b) => b.type === 'house' && b.up === undefined && this.zoneAt(b) === ZONE.home).sort((a, b) => a.lv - b.lv || a.id - b.id)) for (const [x, y] of [[h.x, h.y], [h.x - 1, h.y], [h.x, h.y - 1], [h.x - 1, h.y - 1]]) if (free(h, x, y)) {
      const old = { ...h }; this.removeBuilding(h); if (!this.place('apartment', x, y).ok) { Object.assign(this.addBuilding('house', old.x, old.y, true), { lv: old.lv, cls: old.cls, mat: old.mat, hp: old.hp }); continue; }
      this.say('Kentsel dönüşüm: eski bir evin yerine apartman yükseliyor.', 'good', x + 1, y + 1); return true;
    }
    return false;
  },
  /** Yeşil alan: her sabah boş karelere fidan ve çiçek. */
  greenDawn() {
    const t = this.zoneTiles[ZONE.green]; if (!t.length || this.season.id === 'winter') return;
    for (let k = 0, n = 0; k < 40 && n < ZONE.plant * 2; k++) { const i = t[Math.floor(dice(this.seed, this.day * 41 + k, 321) * t.length)]; if (this.plantAt(i, n % 2 === 0, k)) n++; }
    this.field = null; this.regions = null;
  },
  workZone(b) { return CRAFT[b?.type] && this.zoneAt(b) === ZONE.work ? ZONE.pace : 1; },
  /** Bina panelinde şehirleşmeyle ilgili satırlar. */
  cityLines(b) {
    if (!b.built) return []; const n = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
    if (b.type === 'watertower') { const m = this.pipes.of.get(b.id)?.length ?? 0; return [`Su verdiği ev: ${m}/${this.flowOf(b)}.`, b.pw >= 0.4 ? 'Pompası elektrikle çalışıyor.' : `Elektriği yok, elle dolduruluyor. Güç Direğine bağlanınca ${CITY.homes} eve yeter.`]; }
    if (b.type === 'bank') return [`Son faiz: ${this.city.interest ?? 0} altın.`]; if (b.type === 'townhall') return [`Yerleşim: ${this.rankName}.`, `Yürürlükteki karar: ${this.city.laws.length}/${this.lawSlots}.`];
    if (!this.isHome(b)) { const z = this.zoneAt(b); return z === ZONE.work && CRAFT[b.type] ? ['Sanayi alanında: %10 hızlı çalışır.'] : []; }
    return this.civic ? [`${CLASSES[this.classOf(b)].name}. Mahalle değeri ${n(this.worthOf(b).v)}.`] : [];
  },
};
