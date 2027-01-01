// Tepeler, görülecek yerler (yaşlı ağaç, kaplıca, demir damarı, sazlık), yer adları ve sis. Yöntemler World sınıfına eklenir (world.js sonu).
// hill: 0 düz, 1 tepe üstü, 2 rampa, 3 yamaç. Yamaç ile görülecek yerlerin karesi BLOCK arazidir: yürünmez, bina kurulmaz.
import { OPEN, N, GRASS, FOREST, STONE, WATER, BLOCK, HILL, SIGHTS, FOG, PLACE_NAMES, BUILDINGS, SCOUT, SKILL, RIDE, TIME, WIDE, isWide, reachOfMap, sizeOf } from './data.js';
import { flood, rectDist, stillJoined, DIRS } from './path.js';

const at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const ON_RAMP = new Set(['wall', 'rampart', 'gate', 'trap', 'moat', 'road', 'avenue'].map((t) => BUILDINGS[t]).filter(Boolean));
/** Tohumdan bağımsız bir rastgele dizi. */
export function dice(seed) {
  let r = seed >>> 0;
  return () => { r = (r + 0x6d2b79f5) >>> 0; let t = Math.imul(r ^ (r >>> 15), 1 | r); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const AROUND = [-1, 0, 1].flatMap((y) => [-1, 0, 1].map((x) => [x, y]));

export const Land = {
  // ---------- üretim ----------
  /** Yeni haritaya tepeleri ve görülecek yerleri koyar. Kendi rastgele dizisini kullanır. */
  shapeLand(rnd) {
    const c = N / 2, wide = isWide(), ring = reachOfMap(), open = (i) => this.terrain[i] < STONE || !!this.ford[i], walk = () => flood(at(c, c), (i) => this.terrain[i] < STONE || !!this.ford[i]), count = (f) => f.reduce((s, v) => s + (v < Infinity), 0);
    this.hill = new Uint8Array(N * N); this.reed = new Uint8Array(N * N); this.fog = new Uint8Array(N * N); this.places = []; this.sights = []; this.traceRiver();
    const deck = {}, name = (kind) => { const d = (deck[kind] ??= [...PLACE_NAMES[kind]]); return d.length ? d.splice(Math.floor(rnd() * d.length), 1)[0] : null; };
    const grown = this.amount.map((n, i) => (this.terrain[i] === FOREST ? n : 0)); // yamaç ve yerler koymadan önceki ağaçlar
    // Tepeler
    const want = HILL.count[Object.keys(HILL.count).find((n) => +n >= N) ?? 128];
    for (let tries = 0, n = 0; tries < 400 && n < want; tries++) {
      const r = HILL.size[0] + rnd() * (HILL.size[1] - HILL.size[0]) - tries / 400, a = rnd() * Math.PI * 2, d = n === 0 ? (wide ? WIDE.home + 4 : 8.5) + r + rnd() * 3 : wide ? WIDE.home + 8 + r + Math.sqrt(rnd()) * (ring - WIDE.home - 10 - r) : 9 + r + rnd() * (ring - 10 - r), hx = Math.round(c + Math.cos(a) * d), hy = Math.round(c + Math.sin(a) * d), wave = [rnd() * 7, rnd() * 7];
      const body = new Set();
      for (let y = -7; y <= 7; y++) for (let x = -7; x <= 7; x++) { const t = Math.atan2(y, x); if (Math.hypot(x, y * 1.12) <= r + Math.sin(t * 2 + wave[0]) * 0.5 + Math.sin(t * 3 + wave[1]) * 0.4 && inside(hx + x, hy + y)) body.add(at(hx + x, hy + y)); }
      const clear = (i) => { const x = i % N, y = (i / N) | 0; return x > 1 && y > 1 && x < N - 2 && y < N - 2 && this.terrain[i] < STONE && Math.hypot(x - c, y - c) > 7.5 && !this.cores.some((k) => Math.hypot(k.x - x, k.y - y) < 7) && AROUND.every(([p, q]) => !this.hill[at(x + p, y + q)] && this.terrain[at(x + p, y + q)] !== WATER); };
      if (![...body].every(clear)) continue;
      const top = [...body].filter((i) => AROUND.every(([p, q]) => body.has(i + q * N + p))), up = new Set(top); if (top.length < 12) continue;
      // Rampa: bir yanı tepe üstü, öbür yanı düzlük olan iki komşu yamaç karesi
      const gates = [];
      for (const i of body) if (!up.has(i)) for (const [dx, dy] of DIRS) {
        const j = i + (dx ? N : 1), out = (k) => !body.has(k - dy * N - dx) && this.terrain[k - dy * N - dx] < STONE;
        if (body.has(j) && !up.has(j) && up.has(i + dy * N + dx) && up.has(j + dy * N + dx) && out(i) && out(j)) gates.push([i, j]);
      }
      if (gates.length < 2) continue;
      const far = (p, q) => Math.hypot((p[0] % N) - (q[0] % N), ((p[0] / N) | 0) - ((q[0] / N) | 0)), home = (g) => Math.hypot((g[0] % N) - c, ((g[0] / N) | 0) - c);
      const first = gates.reduce((b, g) => (home(g) < home(b) ? g : b)), second = gates.reduce((b, g) => (far(g, first) > far(b, first) ? g : b));
      const keep = [this.terrain.slice(), this.amount.slice()], before = wide ? 0 : count(walk());
      for (const i of body) { this.hill[i] = up.has(i) ? 1 : 3; if (!up.has(i)) { this.terrain[i] = BLOCK; this.amount[i] = 0; } }
      for (const i of [...first, ...(far(first, second) > 3 ? second : [])]) { this.hill[i] = 2; this.terrain[i] = GRASS; }
      const f = wide ? null : walk();
      if (wide ? !stillJoined(hx - 9, hy - 9, hx + 9, hy + 9, (i) => keep[0][i] < STONE || !!this.ford[i], open) : !this.cores.every((k) => f[at(k.x, k.y)] < Infinity) || top.some((i) => f[i] === Infinity) || count(f) < before - body.size - 3) { [this.terrain, this.amount] = keep; for (const i of body) this.hill[i] = 0; continue; }
      this.places.push({ kind: 'hill', name: name('hill'), x: hx, y: hy }); n++;
    }
    // Görülecek yerler
    let land = wide ? walk() : null; // geniş haritada köyden yürünebilen yerler bir kez çıkarılır
    const spot = (type, near, far, ok) => {
      const d = SIGHTS[type]; if (wide) { near += WIDE.home - 6; far += far < 30 ? WIDE.home : 0; }
      for (let t = 0; t < 600; t++) {
        const a = rnd() * Math.PI * 2, r = near + rnd() * (far - near), x = Math.round(c + Math.cos(a) * r), y = Math.round(c + Math.sin(a) * r);
        if (x < 3 || y < 3 || x > N - 5 || y > N - 5 || this.cores.some((k) => Math.hypot(k.x - x, k.y - y) < 7) || this.sights.some((s) => Math.hypot(s.x - x, s.y - y) < 7) || !ok(x, y)) continue;
        const tiles = []; for (let q = 0; q < d.h; q++) for (let p = 0; p < d.w; p++) tiles.push(at(x + p, y + q));
        if (wide) {
          if (!DIRS.some(([p, q]) => land[at(x + p * d.w, y + q * d.h)] < Infinity && !tiles.includes(at(x + p * d.w, y + q * d.h)))) continue;
          if (d.solid) { const shut = new Set(tiles); if (!stillJoined(x - 6, y - 6, x + d.w + 6, y + d.h + 6, open, (i) => !shut.has(i) && open(i))) continue; for (const i of tiles) { this.terrain[i] = BLOCK; this.amount[i] = 0; land[i] = Infinity; } }
          return this.sights.push({ type, name: name(type), x, y, w: d.w, h: d.h, found: false });
        }
        const old = tiles.map((i) => [this.terrain[i], this.amount[i]]), was = count(walk());
        if (d.solid) for (const i of tiles) { this.terrain[i] = BLOCK; this.amount[i] = 0; }
        const f = walk();
        if (!this.cores.every((k) => f[at(k.x, k.y)] < Infinity) || count(f) < was - tiles.length || !DIRS.some(([p, q]) => f[at(x + p * d.w, y + q * d.h)] < Infinity)) { tiles.forEach((i, k) => { [this.terrain[i], this.amount[i]] = old[k]; }); continue; }
        return this.sights.push({ type, name: name(type), x, y, w: d.w, h: d.h, found: false });
      }
    };
    const plain = (x, y, w = 2, h = 2) => { for (let q = -1; q <= h; q++) for (let p = -1; p <= w; p++) { const i = at(x + p, y + q); if (this.terrain[i] >= STONE || this.hill[i]) return false; } return true; };
    const bank = (x, y) => { for (let q = -2; q <= 2; q++) for (let p = -2; p <= 2; p++) { const i = at(x + p, y + q); if (this.terrain[i] === WATER && !(this.atSea && !this.stream[i])) return true; } return false; };
    spot('elder', 9, 17, (x, y) => plain(x, y, 1, 1)); spot('spring', 11, 20, (x, y) => plain(x, y));
    for (let n = 0; n < Math.round(N / 32); n++) spot('iron', 9, ring + 3, (x, y) => this.terrain[at(x, y)] === STONE && DIRS.some(([p, q]) => this.terrain[at(x + p, y + q)] < STONE));
    for (let n = 0; n < Math.round(N / 32); n++) spot('reeds', 9, ring + 2, (x, y) => this.terrain[at(x, y)] === GRASS && !this.hill[at(x, y)] && bank(x, y));
    for (const s of this.sights) if (s.type === 'reeds') for (let q = -3; q <= 3; q++) for (let p = -3; p <= 3; p++) { const x = s.x + p, y = s.y + q; if (inside(x, y) && Math.hypot(p, q) < 2.4 + rnd() && Math.hypot(x - c, y - c) > 7 && this.terrain[at(x, y)] === GRASS && !this.hill[at(x, y)]) this.reed[at(x, y)] = 1; }
    this.openLand();
    // Yamaçların ve yerlerin altında kalan odun köye yakın ağaçlara dağıtılır; tepeli harita yoksul kalmasın
    const near = [], close = (i) => Math.hypot((i % N) - c, ((i / N) | 0) - c); let lost = 0;
    for (let i = 0; i < N * N; i++) if (this.terrain[i] === FOREST) { if (close(i) < 16) near.push(i); } else lost += grown[i];
    near.sort((a, b) => close(a) - close(b)); for (let k = 0; near.length && k < lost; k++) this.amount[near[k % near.length]]++;
    this.namePlaces(name);
    // Sis: köyün çevresi ve çekirdekler baştan bellidir
    this.fog.fill(1); this.eachTile(c, c, wide ? WIDE.fog(N) : Math.min(FOG.most, ring + FOG.clear), (i) => { this.fog[i] = 0; }); for (const k of this.cores) this.eachTile(k.x, k.y, 4, (i) => { this.fog[i] = 0; });
    this.fogLeft = this.fog.reduce((s, v) => s + v, 0);
    for (const s of this.sights) s.found = !this.fog[at(s.x, s.y)];
  },
  /** Dağınık ağaç ve kayaları siler: korular ve ocaklar toplu durur, aralarında kurulacak yer kalır. Taş, kalan yakın kayalara geçer; odunu shapeLand dağıtır. */
  openLand() {
    const near0 = isWide() ? WIDE.home + 6 : OPEN.near, far0 = isWide() ? WIDE.home + 22 : OPEN.far, c = N / 2, away = (i) => Math.hypot((i % N) - c, ((i / N) | 0) - c), zone = (i) => (away(i) < near0 ? 0 : away(i) < far0 ? 1 : 2); let stone = 0;
    for (const [type, need] of [[FOREST, OPEN.trees], [STONE, OPEN.rocks]]) for (let pass = 0; pass < 2; pass++) {
      const gone = [];
      for (let y = 1; y < N - 1; y++) for (let x = 1; x < N - 1; x++) {
        const i = at(x, y); if (this.terrain[i] !== type || this.hill[i] || this.sights.some((s) => x >= s.x - 1 && x <= s.x + s.w && y >= s.y - 1 && y <= s.y + s.h)) continue;
        if (AROUND.reduce((n, [p, q]) => n + (this.terrain[at(x + p, y + q)] === type), 0) < need[zone(i)] - (pass ? 2 : 0)) gone.push(i);
      }
      const left = this.terrain.reduce((n, t, i) => n + (t === type && away(i) < near0), 0) - gone.filter((i) => zone(i) === 0).length;
      for (const i of gone) { if (zone(i) === 0 && left < 12) continue; if (type === STONE) stone += this.amount[i]; this.terrain[i] = GRASS; this.amount[i] = 0; } // yakında bir koru ve bir ocak hep kalır
    }
    const near = []; for (let i = 0; i < N * N; i++) if (this.terrain[i] === STONE && away(i) < far0) near.push(i);
    near.sort((a, b) => away(a) - away(b)); for (let k = 0; near.length && k < stone; k++) { const i = near[k % near.length]; if (this.amount[i] < 250) this.amount[i]++; }
  },
  /** Nehre, geçitlere, ormanlara ve göllere ad verir. */
  namePlaces(name) {
    const put = (kind, n, x, y) => { if (n) this.places.push({ kind, name: n, x, y }); }, p = this.river?.path;
    if (p) { const i = p[(p.length * 0.75) | 0]; put('river', name('river'), i % N, (i / N) | 0); for (const k of this.river.fords) put('ford', name('ford'), (p[k] % N) + 1, ((p[k] / N) | 0) + 1); }
    const seen = new Uint8Array(N * N), groups = [];
    for (let s = 0; s < N * N; s++) {
      const t = this.terrain[s]; if (seen[s] || (t !== FOREST && t !== WATER) || this.stream[s]) continue;
      const list = [s]; seen[s] = 1;
      for (let k = 0; k < list.length; k++) for (const [dx, dy] of DIRS) { const x = (list[k] % N) + dx, y = ((list[k] / N) | 0) + dy, j = at(x, y); if (inside(x, y) && !seen[j] && this.terrain[j] === t && !this.stream[j]) { seen[j] = 1; list.push(j); } }
      groups.push({ t, list });
    }
    const used = new Set(), cap = (s) => s[0].toLocaleUpperCase('tr') + s.slice(1);
    const middle = (l) => { const mx = l.reduce((s, i) => s + (i % N), 0) / l.length, my = l.reduce((s, i) => s + ((i / N) | 0), 0) / l.length, i = l.reduce((b, i) => (Math.hypot((i % N) - mx, ((i / N) | 0) - my) < Math.hypot((b % N) - mx, ((b / N) | 0) - my) ? i : b)); return [i % N, (i / N) | 0]; };
    for (const { list } of groups.filter((g) => g.t === FOREST && g.list.length >= 30).sort((a, b) => b.list.length - a.list.length).slice(0, 5)) { const [x, y] = middle(list), d = cap(this.direction({ x, y })); put('forest', used.has(d) ? name('forest') : `${d} Ormanı`, x, y); used.add(d); }
    for (const { t, list } of groups.filter((g) => g.t === WATER && g.list.length >= 30).sort((a, b) => b.list.length - a.list.length).slice(0, 2)) if (t === WATER) { const [x, y] = middle(list); put('lake', this.atSea ? (used.has('sea') ? null : name('sea')) : name('lake'), x, y); if (this.atSea) used.add('sea'); }
  },

  // ---------- tepe ----------
  /** Tepe ya da görülecek yer binaya engel mi? Uygunsa null. */
  landIssue(d, x, y) {
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) if (inside(tx, ty)) {
      const i = at(tx, ty);
      if (this.terrain[i] === BLOCK) return this.hill[i] ? 'Yamaca kurulamaz' : `Burada ${this.sightAt(tx, ty)?.name ?? 'özel bir yer'} var`;
      if (this.hill[i] === 2 && !ON_RAMP.has(d)) return 'Rampaya yalnızca duvar, kapı, tuzak ve yol yapılır';
    }
    return null;
  },
  /** Bina bütünüyle tepenin üstündeyse kazandığı menzil. */
  highGround(type, x, y) {
    const d = BUILDINGS[type]; if (!this.isTower(type) && type !== 'lookout') return 0;
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) if (!inside(tx, ty) || this.hill[at(tx, ty)] !== 1) return 0;
    return HILL.range[type] ?? HILL.range.other;
  },
  /** Yerindeki kulenin menzili. */
  reachOf(b) { return (this.rangeOf(b.type, b.lv, b.mat) + this.highGround(b.type, b.x, b.y) + (this.temperRangeBonus?.(b) ?? 0)) * (this.adaptRangeFx?.(b) ?? 1) * (this.biomeRangeFx?.(b) ?? 1); },

  // ---------- görülecek yerler ----------
  sightAt(x, y) { return this.sights.find((s) => x >= s.x && x < s.x + s.w && y >= s.y && y < s.y + s.h) ?? (inside(x, y) && this.reed[at(x, y)] ? this.sights.filter((s) => s.type === 'reeds').sort((a, b) => Math.hypot(a.x - x, a.y - y) - Math.hypot(b.x - x, b.y - y))[0] : undefined); },
  /** Yeri bilinen ve toprağı temiz olanlar işe yarar. */
  sightsOf(type) { return this.sights.filter((s) => s.type === type && s.found && !this.corrupt[at(s.x, s.y)]); },
  /** Bu yerden yararlanan binalar. */
  usersOf(s) { const d = SIGHTS[s.type]; return this.buildings.filter((b) => b.built && (!d.uses || d.uses.includes(b.type)) && b.type !== 'road' && !this.isBarrier(b.type) && rectDist(s.x, s.y, b) <= d.reach); },
  /** Şifahane kaplıcaya yakın mı? */
  warmed(b) { return this.sightsOf('spring').some((s) => rectDist(s.x, s.y, b) <= SIGHTS.spring.reach); },
  /** Yanında Taş Atölyesi olan her damar kulelere ve bekçilere güç katar. */
  get ironFx() { return 1 + SIGHTS.iron.fx * Math.min(SIGHTS.iron.max, this.sightsOf('iron').filter((s) => this.usersOf(s).length).length); },
  /** Sabah: ağacın gölgesi moral, sazlık yumurta ve saz verir. */
  landDawn() {
    for (const s of this.sightsOf('elder')) this.mood(Math.min(SIGHTS.elder.max, Math.ceil(this.usersOf(s).length / 2)));
    let eggs = 0, straw = 0;
    for (const s of this.sightsOf('reeds')) if (this.usersOf(s).length) { straw += SIGHTS.reeds.wood; if (this.season.id !== 'winter') eggs += SIGHTS.reeds.food; }
    if (eggs) this.gain('food', eggs); if (straw) this.gain('wood', straw);
  },
  /** Yakında yaşlı ağaç varsa düğün onun altında olur. */
  weddingTree() { return this.sightsOf('elder').find((s) => Math.hypot(s.x - this.hx, s.y - this.hy) < 24); },

  // ---------- yer adları ----------
  /** Çekirdekten köye gelirken geçilen son geçit; yoksa null. */
  passOf(core) {
    const f = this.getField(), fords = this.places.filter((p) => p.kind === 'ford'); let x = core.x, y = core.y, last = null;
    for (let n = 0; n < N * 4 && fords.length; n++) {
      let best = f[at(x, y)], to = null;
      for (const [dx, dy] of DIRS) if (inside(x + dx, y + dy) && f[at(x + dx, y + dy)] < best) { best = f[at(x + dx, y + dy)]; to = [x + dx, y + dy]; }
      if (!to) break; [x, y] = to;
      if (this.ford[at(x, y)]) last = fords.reduce((a, b) => (Math.hypot(a.x - x, a.y - y) <= Math.hypot(b.x - x, b.y - y) ? a : b)).name;
    }
    return last;
  },
  /** "kuzey (Söğütlü Geçit)" */
  approach(core) { const p = this.passOf(core); return this.direction(core) + (p ? ` (${p})` : ''); },

  // ---------- sis ----------
  /** Çevreyi açar; içinde görülecek yer varsa bulunur. */
  reveal(x, y, r) {
    if (!this.fogLeft) return;
    let n = 0; this.eachTile(x, y, r, (i) => { if (this.fog[i]) { this.fog[i] = 0; n++; } });
    if (!n) return;
    this.fogLeft -= n;
    for (const s of this.sights) if (!s.found && !this.fog[at(s.x, s.y)]) {
      s.found = true; this.mood(FOG.mood); this.say(`${s.name} bulundu. ${SIGHTS[s.type].short}`, 'good', s.x, s.y); this.chronicle(`${s.name} keşfedildi.`, 'event'); this.emit({ type: 'treasure', x: s.x + 0.5, y: s.y + 0.5 });
    }
  },
  /** Saniyede bir: dışarıdaki köylüler ve binalar çevrelerini görür. */
  lookAround() {
    if (!this.fogLeft) return;
    for (const v of this.villagers) if (!v.inside) this.reveal(Math.floor(v.x), Math.floor(v.y), v.mount ? FOG.rider : FOG.walker);
    for (const b of this.buildings) if (b.built && !b.seen) { b.seen = 1; this.reveal(b.x, b.y, Math.max(FOG.building, BUILDINGS[b.type].light || BUILDINGS[b.type].damage ? this.reachOf(b) + 1 : 0)); }
  },
  scoutOut() { return this.villagers.find((v) => v.job?.kind === 'scout' && v.job.spot !== undefined); },
  canSurvey(x, y) {
    const no = (reason) => ({ ok: false, reason });
    if (this.over || this.phase !== 'day') return no('Gözcü yalnızca gündüz çıkar');
    if (this.phaseLeft < TIME.day - SCOUT.lastCall) return no('Akşam yakın, yarın sabah yolla');
    if (this.scoutOut()) return no('Gözcün zaten yolda');
    if (this.candidates().length < 1 || this.adults.length < 3) return no('Gönderecek sağlıklı köylü yok');
    const spot = this.nearestOpen(x, y); return spot < 0 ? no('Oraya yol yok') : { ok: true, spot };
  },
  /** Köy ateşinin yanındaki açık kareden oraya yürünür mü? Ateşin kendi karesi geçilmez olduğu için canReach oradan her yere "evet" der. */
  fromFire(r) {
    const c = this.center, { label } = this.getRegions(); if (!c) return false;
    for (let y = c.y - 1; y <= c.y + c.h; y++) for (let x = c.x - 1; x <= c.x + c.w; x++) if (label[at(x, y)] && this.canReach({ x, y }, r)) return true;
    return false;
  },
  /** Köyden yürünebilen en yakın kare. */
  nearestOpen(x, y) {
    let best = -1, bd = 9;
    this.eachTile(x, y, 8, (i, tx, ty) => { const d = Math.hypot(tx - x, ty - y); if (d < bd && this.walkCost(i) < 5 && this.fromFire({ x: tx, y: ty, w: 1, h: 1 })) { bd = d; best = i; } });
    return best;
  },
  /** Sisli yere bir gözcü yollar; atı olan önce seçilir. */
  survey(x, y) {
    const c = this.canSurvey(x, y); if (!c.ok) return c;
    const list = this.candidates(), v = list.find((o) => this.horseOf(o)) ?? list[0];
    this.dropJob(v); v.wait = 0; v.job = { kind: 'scout', spot: c.spot, t: 0 };
    return { ok: true, scout: v };
  },
  updateSurvey(v, dt) {
    if (v.hp < this.maxHp(v) * SCOUT.flee) return this.dropJob(v);
    if (this.saddleUp(v, dt, RIDE.far * 2)) return;
    const s = this.goTo(v, { x: v.job.spot % N, y: (v.job.spot / N) | 0, w: 1, h: 1 }, dt);
    if (s === 'going') return;
    if (s === 'there' && v.job.trace) { this.train(v, 'guard', 10); this.knowPlan(v); } else if (s === 'there') { this.reveal(Math.floor(v.x), Math.floor(v.y), FOG.rider); this.train(v, 'guard', 6); this.say(`${this.tag(v, true)} çevreyi gördü, köye dönüyor.`, 'info', v.x, v.y); }
    this.dropJob(v);
  },
};
