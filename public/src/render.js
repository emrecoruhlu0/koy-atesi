import { VEHICLES, TUNNEL, WONDERS, TRIBES, WILD, DOGS, N, GRASS, FOREST, STONE, WATER, BLOCK, BUILDINGS, TIME, GUARD, SCOUT, TRAP, LAYERS, SEASONS, SIGHTS } from './sim/data.js';
import { LANDS, LAND_IDS } from './sim/lands.js';
import { shows } from './sim/genes.js';
import { makeNoise } from './sim/mapgen.js';
import { drawBlueprint } from './blueprint_art.js';
import { MAGIC, DIVINE, POWERS, ZONES, SOURCE, GRID } from './sim/data.js';
import { T, hash, symbol, sprite, shadowOf, treeSprite, glowSprite } from './sprites.js';
import { bloomArt, ditchArt, rigArt } from './art_extra.js';
import { VEIN_TINT } from './art_mine.js';
import { drawSite, scaffold } from './site.js';
import { costOf } from './sim/build.js';
import { openGL, touch } from './gl.js';
import { CLOTH, villagerSprite, childSprite, beastSprite, lookOf } from './people.js';
import { marked, markSize } from './art_marks.js';
import { RUNES } from './sim/runes.js';
import { MUTATIONS } from './sim/adapt.js';
import { tub } from './mine_ui.js';
import { YARD, yardOf } from './yards.js';
import { opens, seat, pace, ovens, bedSeat, roomArt, stockOf } from './roofs.js';
import { Gait, workPose, fallAt, furrowAt, FALL } from './motion.js';

// Mevsime göre çayır tonları (koyudan açığa), otlar, çiçekler ve orman altı
const LOOK = {
  spring: { grass: ['#62854c', '#698c51', '#709357', '#789a5d', '#80a164'], blade: ['#92b374', '#567a45'], flowers: ['#fff3c9', '#f2a0bf', '#f7d95c', '#b9a0ea'], bloom: 0.55, floor: '#2f5a2c55' },
  summer: { grass: ['#5c7b48', '#63824d', '#6a8952', '#729058', '#7a975f'], blade: ['#8eaa6c', '#52703f'], flowers: ['#fff3c9', '#e8634a', '#f7d95c', '#6fa8e0'], bloom: 0.7, floor: '#23482a55' },
  autumn: { grass: ['#75744c', '#7c7b50', '#848255', '#8c895b', '#949061'], blade: ['#a5a06e', '#696843'], flowers: ['#c65a2a', '#e0a03a', '#a8412a', '#8a5a2a'], bloom: 0.5, floor: '#8a4a2055' },
  winter: { grass: ['#b6c4cb', '#bdcad0', '#c4d0d6', '#cbd6db', '#d2dce0'], blade: ['#dfe7ea', '#a5b5bd'], flowers: ['#b8442f'], bloom: 0.93, floor: '#9fb4c033' },
};
// Toprakların çayırı ve ağaçlarının mevsimi; kışın kızıl toprak dışında her yer karlıdır (lands.js).
Object.assign(LOOK, {
  steppe: { grass: ['#a08a48', '#a9934e', '#b29c55', '#bba55d', '#c4ae66'], blade: ['#d8c27c', '#8d7638'], flowers: ['#f4e2a0', '#d97b3a', '#fff3c9'], bloom: 0.78, floor: '#7a602855', trees: 'autumn' },
  forest: { grass: ['#3f5f41', '#446645', '#4a6d49', '#50744e', '#567b53'], blade: ['#6f9461', '#365238'], flowers: ['#d8e6c8', '#b9a0ea', '#c65a4a'], bloom: 0.8, floor: '#16301f66', kind: 'pine' },
  marsh: { grass: ['#55683f', '#5b6f45', '#62774b', '#697f51', '#718757'], blade: ['#a3a862', '#46572f'], flowers: ['#e9e4b0', '#cfa6d8', '#f4f4ea'], bloom: 0.66, floor: '#2b402b55', kind: 'birch' },
  red: { grass: ['#9a5d3e', '#a36443', '#ac6c49', '#b57450', '#be7d57'], blade: ['#c9a06a', '#7f4a30'], flowers: ['#f2c46a', '#e8e0c8'], bloom: 0.9, floor: '#5e301e55', trees: 'autumn' },
  honey: { grass: ['#6f9a4c', '#77a352', '#7fab58', '#88b360', '#91bb69'], blade: ['#b2d47e', '#5f8a42'], flowers: ['#fff3c9', '#f2a0bf', '#f7d95c', '#b9a0ea', '#ff9a6a'], bloom: 0.18, floor: '#2f5a2c55', trees: 'spring', kind: 'bloom' },
});
// Bacası tüten binalar: çatıdaki yeri ve dumanın koyuluğu
const SMOKE = { boiler: [26, 0, 0.6], engine: [25, 0, 0.6], powerplant: [10, 0, 1], factory: [40, 0, 0.7], house: [25, 1, 0.24], tavern: [6, 0, 0.3], kitchen: [26, 0, 0.3], bakery: [26, 0, 0.34], smokehouse: [16, 0, 0.5] };
// Gece ışığı: renk, yarıçap (kare), yükseklik (piksel)
const LAMPS = { lighthouse: ['#ffe699', 8.5, 38], harbor: ['#ffc060', 3.2, 8], runestone: ['#9ee6ff', 3.2, 18], beacon: ['#ffb84d', 6.5, 32], sunmirror: ['#fff0a8', 3.4, 22], outpost: ['#ff9c42', 5.2, 12], riverport: ['#ffc870', 3, 10], siphon: ['#c852ff', 4.5, 22], decoy: ['#ff7a33', 4.2, 14], glassworks: ['#ff9c42', 3.2, 10], belltower: ['#ffd98a', 3, 28], geothermal: ['#7ef0ff', 4, 18], institute: ['#8be9ff', 4.5, 24], alchemist: ['#78f0a8', 3, 10], clockmaker: ['#ffe090', 3.2, 20], archive: ['#ffe2a4', 3.4, 24], autohub: ['#6ef0c8', 4, 22], starport: ['#8be9ff', 5.2, 34], floodlight: ['#fff0c0', 7, 14], reactor: ['#5fe0d6', 3.4, 18], greenhouse: ['#d8f0a0', 2.8, 6], observatory: ['#a9c4ff', 3, 26], engine: ['#ff8a3c', 3, 4], balloon: ['#ffb050', 3.4, 44], center: ['#ff9a3c', 7.5, 0], lantern: ['#ffd98a', 4.5, 16], tavern: ['#ffb050', 3, 6], school: ['#ffb050', 2.4, 6], dryer: ['#ffc878', 2.6, 14], light: ['#ffd98a', 5, 20], house: ['#ffb050', 2.6, 6], library: ['#ffb050', 2.8, 8], infirmary: ['#ffc878', 2.6, 6], kitchen: ['#ff8a3c', 2.8, 0], bakery: ['#ff8a3c', 2.8, 0], smokehouse: ['#ff7a3c', 2.2, 0], market: ['#ffb050', 2.4, 0], dock: ['#ffc060', 2.4, 6], shrine: ['#5fe0d6', 3, 4], barracks: ['#ffb050', 2, 6], cauldron: ['#ff8a3c', 2.6, 8], frost: ['#8fd8f0', 2.4, 22], spark: ['#8fb0ff', 3.2, 26], lookout: ['#ffc060', 1.8, 30] };
const EYES = { crawler: '#ff5a80', runner: '#ffb04a', brute: '#ff6a3a', corruptor: '#e85ab0', burrower: '#ffb04a', shade: '#8ac8ff', drowned: '#9affd0', spitter: '#b8f050', wing: '#d096ff', sapper: '#ff9640', herald: '#ff4a68', warden: '#ff5ab0' };
const SOLID = new Set(['bridge', 'dam', 'deck', 'farm', 'garden', 'pen', 'trap', 'moat', 'graveyard', 'center']); // yere gölge düşürmeyenler
const LIFE = { sip: 0.5, probe: 2.2, fest: 1.8, cystpop: 1.1, gizmo: 0.35, gust: 0.5, spellcast: 0.9, divine: 1, blink: 0.5, blast: 0.8, barter: 1.6, calm: 0.9, birth: 1.2, scare: 0.8, heal: 0.8, timber: FALL, chop: 0.35, plant: 0.5, pick: 0.35, hammer: 0.3, clash: 0.2, bash: 0.3,  rank: 1, slam: 0.6, trap: 0.4, warden: 1.4, upgrade: 0.9, treasure: 1.2, arrow: 0.16, bolt: 0.2, rock: 0.45, splash: 0.7, fish: 0.6, craft: 0.4, spit: 0.3, lightning: 0.5, mend: 0.8, purify: 0.8, cleanse: 0.7, kill: 0.45, death: 1, zap: 0.28, oil: 0.5, frost: 0.55, age: 2.6, built: 0.6, collapse: 0.8, coredeath: 2, mana: 0.9 };

const FRUIT_TINT = [['#c22f28', '#ff9a7a'], ['#4a1f4f', '#a86ab0'], ['#6b4a26', '#c9a468']]; // elma, dut, ceviz
const SEASON_IDS = SEASONS.map((s) => s.id);
const PART = 32, PARTS = 110; // zemin 32×32 karelik parçalar halinde tutulur; bellekte en çok bu kadar parça durur

export class Renderer {
  /** gpu: ekran kartıyla çiz. Açılamazsa Canvas 2D kullanılır. */
  constructor(canvas, mini, gpu = true) {
    this.canvas = canvas; this.g = (gpu && openGL(canvas)) || canvas.getContext('2d'); this.gpu = !!this.g.end;
    this.mini = mini.getContext('2d');
    this.parts = new Map(); this.tick = 0;
    this.dark = document.createElement('canvas'); this.dg = this.dark.getContext('2d');
    this.cam = { x: N / 2, y: N / 2, zoom: 2 };
    this.fx = []; this.shake = 0; this.keys = null; this.night = 0;
    this.calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.gloom = 0.85; // gecenin koyuluğu, oyuncu ayarlar
    this.resize();
  }
  reset(world) {
    this.world = world; this.gait = new Gait(); this.struck = new Map(); this.stumps = []; this.falls = []; this.rows = new Map();
    this.parts.clear(); if (this.keys?.length !== N * N) this.fields = this.fieldWorld = this.layerCanvas = this.mimg = undefined;
    this.mtmp = this.fogImg = undefined;
    this.keys = new Int32Array(N * N).fill(-1); this.bk = new Int32Array(N * N);
    let r = 7; const n = makeNoise(() => (r = (r * 16807) % 2147483647) / 2147483647, 5);
    this.shade = n;
    this.cam.x = this.world?.hx ?? N / 2; this.cam.y = this.world?.hy ?? N / 2;
    this.fx = []; this.night = 0; this.shipIn = 0; this.scan = 0;
  }
  resize() {
    this.dpr = Math.min(2, devicePixelRatio || 1);
    this.canvas.width = Math.round(innerWidth * this.dpr); this.canvas.height = Math.round(innerHeight * this.dpr);
  }
  get px() { return this.cam.zoom * T; } // CSS pikseli / kare
  toWorld(sx, sy) { return { x: this.cam.x + (sx - innerWidth / 2) / this.px, y: this.cam.y + (sy - innerHeight / 2) / this.px }; }
  clamp() { for (const k of ['x', 'y']) this.cam[k] = Math.max(2, Math.min(N - 2, this.cam[k])); }
  zoomAt(sx, sy, f) {
    const a = this.toWorld(sx, sy);
    this.cam.zoom = Math.max(N > 384 ? 0.45 : N > 256 ? 0.6 : N > 100 ? 0.75 : 1, Math.min(5, this.cam.zoom * f));
    const b = this.toWorld(sx, sy);
    this.cam.x += a.x - b.x; this.cam.y += a.y - b.y;
    this.clamp();
  }

  // ---------- zemin (yalnızca değişen kareler yeniden çizilir) ----------
  /** Karenin düştüğü parça; yoksa açılır, uzun süredir görünmeyen parça bırakılır. */
  part(cx, cy) {
    const id = cy * 1000 + cx; let q = this.parts.get(id);
    if (!q) {
      if (this.parts.size >= PARTS) {
        let old = null; for (const o of this.parts.values()) if (!old || o.used < old.used) old = o;
        this.parts.delete(old.cy * 1000 + old.cx);
        for (let y = old.cy * PART; y < Math.min(N, (old.cy + 1) * PART); y++) this.keys.fill(-1, y * N + old.cx * PART, y * N + Math.min(N, (old.cx + 1) * PART));
      }
      const c = document.createElement('canvas'); c.width = c.height = PART * T;
      const g = c.getContext('2d'); g.fillStyle = this.look.grass[2]; g.fillRect(0, 0, PART * T, PART * T); g.translate(-cx * PART * T, -cy * PART * T);
      q = { c, g, cx, cy }; this.parts.set(id, q);
    }
    q.used = this.tick;
    return q;
  }
  drawLand(ox, oy, z) { // parçalar tam piksele oturur, aralarında çizgi kalmaz
    const [x0, x1, y0, y1] = this.seen(), g = this.g, L = PART * T * z;
    g.setTransform(1, 0, 0, 1, 0, 0);
    for (let cy = (y0 / PART) | 0; cy <= (y1 / PART) | 0; cy++) for (let cx = (x0 / PART) | 0; cx <= (x1 / PART) | 0; cx++) {
      const X = Math.round(ox + cx * L), Y = Math.round(oy + cy * L); g.drawImage(this.part(cx, cy).c, X, Y, Math.round(ox + (cx + 1) * L) - X, Math.round(oy + (cy + 1) * L) - Y);
    }
    g.setTransform(z, 0, 0, z, ox, oy);
  }
  updateLand() {
    this.tick++;
    const w = this.world, season = SEASON_IDS.indexOf(w.season.id); this.look = LOOK[w.season.id];
    const is = (a, x, y, v) => x >= 0 && y >= 0 && x < N && y < N && a[y * N + x] === v;
    const wet = (x, y) => x < 0 || y < 0 || x >= N || y >= N || w.terrain[y * N + x] === WATER; // harita kenarında kumsal çizilmesin
    if (this.soakOf !== w.soak) { this.soakOf = w.soak; this.soaked = new Set(w.soak ?? []); }
    // Yalnız ekranın çevresi denetlenir, her karede satırların dörtte biri. Hiç çizilmemiş yerlerden görünenler hemen, kalanlar sırayla çizilir.
    const [x0, x1, y0, y1] = this.seen(2), [X0, X1, Y0, Y1] = this.seen(14), turn = (this.scan = (this.scan + 1) & 3), late = performance.now() + 40;
    let spare = 160, n = 0;
    for (let y = Y0; y <= Y1; y++) for (let x = X0; x <= X1; x++) {
      const i = y * N + x, t = w.terrain[i], old = this.keys[i];
      if (old < 0) { if ((x < x0 || x > x1 || y < y0 || y > y1) && spare-- <= 0) continue; } else if ((y & 3) !== turn) continue;
      const way1 = (a, b) => (a >= 0 && b >= 0 && a < N && b < N && w.road[b * N + a] ? 1 : 0), edge = (a, v) => is(a, x, y - 1, v) | (is(a, x + 1, y, v) << 1) | (is(a, x, y + 1, v) << 2) | (is(a, x - 1, y, v) << 3);
      const key = (t & 3) | (w.corrupt[i] << 2) | (w.road[i] ? 8 : 0) | (edge(w.corrupt, 1) << 4) | ((wet(x, y - 1) | (wet(x + 1, y) << 1) | (wet(x, y + 1) << 2) | (wet(x - 1, y) << 3)) << 8) | ((w.amount[i] > 12 ? 1 : 0) << 12) | (edge(w.terrain, STONE) << 13) | (season << 17) | (w.open[i] << 19) | ((way1(x, y - 1) | (way1(x + 1, y) << 1) | (way1(x, y + 1) << 2) | (way1(x - 1, y) << 3)) << 20) | (w.road[i] === 2 ? 1 << 29 : 0) | (w.ford[i] << 24) | (w.hill[i] << 25) | (w.reed[i] << 27) | (t === BLOCK && !w.hill[i] ? 1 << 28 : 0);
      const lv = w.trailOf(i), way = (a, b) => a >= 0 && b >= 0 && a < N && b < N && (w.trailOf(b * N + a) || w.road[b * N + a]) ? 1 : 0;
      const dug = (a, b) => (a >= 0 && b >= 0 && a < N && b < N && (w.ditch[b * N + a] === w.ditch[i] || (w.ditch[i] === 1 && w.terrain[b * N + a] === WATER)) ? 1 : 0), dq = w.ditch[i] ? (w.ditch[i] << 13) | (dug(x, y - 1) << 15) | (dug(x + 1, y) << 16) | (dug(x, y + 1) << 17) | (dug(x - 1, y) << 18) | (w.fed?.has(i) ? 1 << 19 : 0) : 0;
      const top = dq | (this.soaked?.has(i) ? 1 << 20 : 0) | (w.rig[i] << 21) | (w.ice?.[i] ? 1 << 24 : 0) | ((w.taint?.[i] ?? 0) << 9) | (t === STONE && w.hasShadowVein?.(i) ? 1 << 11 : 0) | w.bloom[i] | (lv && ((lv << 3) | (way(x, y - 1) << 5) | (way(x + 1, y) << 6) | (way(x, y + 1) << 7) | (way(x - 1, y) << 8))); // üst örtü: çiçek, patika ya da çürüme kabuğu
      if (old !== key || this.bk[i] !== top) {
        if (old >= 0 && this.bk[i] === top && !((old ^ key) & ~(3 << 17)) && Math.random() > 0.2) continue; // yalnızca mevsim değiştiyse araziye yavaşça yayılsın
        if (old < 0 && (++n & 63) === 0 && performance.now() > late) return; // çok kare birden açıldıysa kalanı sonraki kareye
        const q = this.part((x / PART) | 0, (y / PART) | 0); this.lg = q.g; touch(q.c); this.keys[i] = key; this.bk[i] = top; this.tile(x, y, i, t); }
    }
  }
  /** Gelecek mevsimin çizimlerini önceden, kare başına bir tane üretir; mevsim dönünce oyun takılmasın. */
  prepare() {
    const w = this.world, id = SEASON_IDS[(SEASON_IDS.indexOf(w.season.id) + 1) % 4];
    if (this.warmId !== id) {
      this.warmId = id; this.warm = [];
      for (const kind of ['oak', 'birch', 'bloom', 'pine']) for (const big of [true, false]) for (let s = 0; s < 4; s++) this.warm.push(() => treeSprite(kind, id, big, s));
      for (const type of Object.keys(BUILDINGS)) for (const lit of [false, true]) for (let tone = 0; tone < (type === 'house' ? 4 : 1); tone++) this.warm.push(() => sprite(type, { snow: id === 'winter', season: id, lit, tone, age: w.age }));
    }
    this.warm.pop()?.();
  }
  /** Karenin görünüşü: LOOK adı. Toprak sınırları kare kare karışır. */
  lookAt(x, y) {
    const w = this.world, id = w.season.id, l = w.lands; if (!l) return id; const a = Math.max(0, Math.min(N - 1, x + Math.round((hash(x, y, 91) - 0.5) * 5))), b = Math.max(0, Math.min(N - 1, y + Math.round((hash(x, y, 92) - 0.5) * 5))), k = l[b * N + a], look = k ? LANDS[LAND_IDS[k]].look : null;
    return !look || (id === 'winter' && look !== 'red') ? id : look;
  }
  /** Çayır dokusu: geniş, yumuşak renk geçişleri. Mevsim başına bir kez hazırlanır, 128 karede bir ek yeri olmadan yinelenir. */
  meadow(id = this.world.season.id) {
    const S = 1024, G = 26, cell = S / G, soft = (t) => t * t * (3 - 2 * t), knot = Float32Array.from({ length: G * G }, (_, i) => hash(i % G, (i / G) | 0, 77));
    const tone = (x, y) => {
      const u = x / cell, v = y / cell, a = u | 0, b = v | 0, s = soft(u - a), t = soft(v - b), A = (a + 1) % G, B = ((b + 1) % G) * G, C = b * G;
      return (knot[C + a] * (1 - s) + knot[C + A] * s) * (1 - t) + (knot[B + a] * (1 - s) + knot[B + A] * s) * t;
    };
    if (this.fieldWorld !== this.world || this.fieldSeason !== this.world.season.id) { this.fieldWorld = this.world; this.fieldSeason = this.world.season.id; this.fields = {}; } if (this.fields[id]) return this.fields[id];
    const c = (this.fields[id] = Object.assign(document.createElement('canvas'), { width: S, height: S })), img = new ImageData(S, S), D = new Uint32Array(img.data.buffer);
    const tones = LOOK[id].grass.map((h) => { const n = parseInt(h.slice(1), 16); return (255 << 24) | ((n & 255) << 16) | (n & 0xff00) | (n >> 16); });
    for (let y = 0; y < S; y++) for (let x = 0; x < S; x++) {
      const v = tone(x, y), r = hash(x >> 1, y, 9) * 0.6 + hash(x, y >> 1, 10) * 0.4;
      D[y * S + x] = tones[Math.max(0, Math.min(4, Math.floor(v * 4.6 + (r - 0.5) * 0.4)))];
    }
    c.getContext('2d').putImageData(img, 0, 0);
    return c;
  }
  /** Bu orman karesindeki ağaçlar: konum, tür, boy. Hem gölge hem çizim aynı listeyi kullanır. */
  /** Karedeki ağaçlar. Yeri ve türü yalnız karanlık, odun miktarı ya da mevsim değişince yeniden hesaplanır; resmi de saklanır. */
  treesAt(x, y, i) {
    const w = this.world, mood = LOOK[this.lookAt(x, y)] === LOOK.winter ? 'winter' : LOOK[this.lookAt(x, y)].trees ?? w.season.id, key = `${w.corrupt[i]}${w.amount[i] > 12}${mood}${w.fruit[i]}`; if (this.woodsOf !== w) { this.woodsOf = w; this.woods = []; }
    const old = this.woods[i]; if (old?.key === key) return old;
    if (old?.big && !w.corrupt[i] && w.amount[i] > 0 && old.rot === w.corrupt[i]) { // kesilen büyük ağaç küçülmez: önce yanındaki küçüğü devrilir, kendisi sona kalır
      if (old.season !== mood) for (const q of old) q.s = treeSprite(q.kind, mood, q.big, q.seed); if (old.length > 1 && w.amount[i] <= 12) { this.topple(old.pop(), i, this.struck.get(i)?.by ?? x, this.clock); }
      old.key = key; old.season = mood; return old;
    }
    const out = this.growTrees(x, y, i); out.big = w.amount[i] > 12; out.rot = w.corrupt[i]; out.season = mood; for (const q of out) q.s = treeSprite(q.kind, mood, q.big, q.seed); out.key = key; return (this.woods[i] = out);
  }
  /** Köylünün ekrandaki yeri. Ağaç ya da kayada çalışan, aleti değecek kadar sokulur. */
  stand(v) {
    const X = v.x * T + ((v.id * 7) % 5) - 2, Y = v.y * T, i = v.working ? v.job?.tile ?? (v.job?.spot >= 0 ? v.job.spot : undefined) : undefined; if (i === undefined) return [X, Y, Y];
    const q = this.world.terrain[i] === FOREST ? this.woods?.[i]?.at?.(-1) : null, tx = q ? q.x : (i % N) * T + 8, ty = q ? q.y - 2 : ((i / N) | 0) * T + 8, d = v.face === -1 ? -1 : 1; return [tx - d * 12, Y + (ty - Y) * 0.85, ty + (q ? 3 : 0)];
  }
  /** Kesilen karenin ağaçları kesenin karşı yanına, orası sıkışıksa açıklığa devrilir; yerine kütük kalır. */
  felled(i, by, time) { const list = this.woodsOf === this.world ? this.woods[i] : null; for (const q of list ?? []) this.topple(q, i, by, time); if (list) this.woods[i] = undefined; this.struck.delete(i); }
  topple(q, i, by, time) { const w = this.world, y = Math.min(N - 1, (q.y / T) | 0), x = (q.x / T) | 0, away = by > q.x / T ? -1 : 1, open = (d) => [1, 2].reduce((n, k) => n + (x + d * k >= 0 && x + d * k < N && w.terrain[y * N + x + d * k] !== FOREST && !w.bmap[y * N + x + d * k] ? 1 : 0), 0);
    this.falls.push({ q, dir: open(-away) > open(away) + 1 ? -away : away, t: time }); this.stumps.push({ x: q.x, y: q.y, big: q.big, day: this.world.day, i }); if (this.stumps.length > 80) this.stumps.shift(); }
  /** Devrilen ağaçlar, kütükler ve çift süren çiftçiler. */
  scenes(list, time) {
    const g = this.g, w = this.world; this.falls = this.falls.filter((f) => time - f.t < FALL && time >= f.t); this.stumps = this.stumps.filter((s) => w.day - s.day < 2 && !w.saplings.some((q) => q.i === s.i) && !w.bmap[s.i] && !w.road[s.i]);
    for (const s of this.stumps) list.push([s.y - 1, () => { const r = s.big ? 3 : 2; g.fillStyle = '#0003'; g.fillRect(s.x - r, s.y, r * 2 + 2, 1); g.fillStyle = '#5b4028'; g.fillRect(s.x - r, s.y - 3, r * 2, 4); g.fillStyle = '#d9b27a'; g.fillRect(s.x - r, s.y - 4, r * 2, 2); g.fillStyle = '#a97b47'; g.fillRect(s.x - 1, s.y - 4, 2, 1); }]);
    for (const s of w.saplings) { const x = (s.i % N) * T + 8, y = ((s.i / N) | 0) * T + 13, old = s.left <= 1; list.push([y, () => {
      g.fillStyle = '#5d432b'; g.fillRect(x - 3, y - 1, 7, 2); g.fillStyle = '#6b4a2c'; g.fillRect(x, y - (old ? 9 : 6), 1, old ? 9 : 6); if (s.kind !== 'wood') { g.fillStyle = '#a97b47'; g.fillRect(x + 3, y - 8, 1, 8); }
      const c = w.season.id === 'autumn' ? '#d2762b' : w.season.id === 'winter' ? '#cfd8dc' : '#6fa044'; g.fillStyle = c; g.fillRect(x - 2, y - (old ? 12 : 8), 5, old ? 5 : 3); g.fillRect(x - 1, y - (old ? 14 : 9), 3, 2); g.fillStyle = '#c3e68a'; g.fillRect(x - 1, y - (old ? 12 : 8), 2, 1); }]); }
    for (const f of this.falls) list.push([f.q.y + 10, () => {
      const k = (time - f.t) / FALL, { turn, fade } = this.calm ? { turn: 1.48, fade: 1 - k } : fallAt(k), s = f.q.s; g.globalAlpha = Math.max(0, fade);
      g.save(); g.translate(f.q.x, f.q.y); g.rotate(turn * f.dir); g.drawImage(s, -s.width / 2, -s.height + 1); g.restore(); g.globalAlpha = 1;
      if (k > 0.68 && k < 0.95 && !this.calm) { const n = (k - 0.68) / 0.27; g.fillStyle = '#d9c79a'; g.globalAlpha = 0.6 * (1 - n); for (let i = 0; i < 8; i++) g.fillRect(f.q.x + f.dir * (6 + i * 3) + (hash(i, 3) - 0.5) * 10 * n, f.q.y - 1 - n * (4 + hash(i, 5) * 9), 3, 2); g.fillStyle = '#6f9a4a'; for (let i = 0; i < 7; i++) g.fillRect(f.q.x + f.dir * (10 + hash(i, 7) * 18), f.q.y - 14 * (1 - n) - hash(i, 8) * 6, 2, 1); g.globalAlpha = 1; }
    }]);
  }
  growTrees(x, y, i) {
    const w = this.world, h = (n) => hash(x, y, n), rot = w.corrupt[i], big = w.amount[i] > 12, wood = this.shade(Math.min(N - 1, (x * 1.7) % (N - 1)), Math.min(N - 1, (y * 1.7) % (N - 1)));
    const own = LOOK[this.lookAt(x, y)].kind, kind = (r) => (rot ? 'rot' : own && r < 0.8 ? own : wood > 0.56 ? (r < 0.75 ? 'pine' : 'birch') : r < 0.58 ? 'oak' : r < 0.78 ? 'birch' : r < 0.88 ? 'bloom' : 'pine');
    if (w.fruit[i] && !rot) return [{ x: x * T + 8, y: y * T + 14, kind: ['bloom', 'oak', 'birch'][w.fruit[i] - 1], big: true, seed: 1, fruit: w.fruit[i] }];
    const left = h(64) > 0.5, out = [{ x: x * T + (big ? 7 : 4) + h(61) * (big ? 3 : 8), y: y * T + 12 + h(62) * 4, kind: kind(h(60)), big: big && h(66) > 0.25, seed: (h(67) * 4) | 0 }];
    if (big && h(65) > 0.45) out.push({ x: x * T + (left ? 14 : 2), y: y * T + 5 + h(63) * 4, kind: kind(h(68)), big: false, seed: (h(69) * 4) | 0 });
    return out;
  }
  tile(x, y, i, t) {
    const g = this.lg, w = this.world, X = x * T, Y = y * T, k = this.keys[i], rot = w.corrupt[i], ground = this.lookAt(x, y), L = LOOK[ground], winter = L === LOOK.winter;
    const p = (c, a, b, ww = 1, hh = 1) => { g.fillStyle = c; g.fillRect(X + a, Y + b, ww, hh); };
    const h = (n) => hash(x, y, n);
    if (t === WATER) { this.water(x, y, p, h, winter); if (w.ice?.[i]) this.iced(p, h); if (w.ford[i]) this.shallow(p, h, winter); return; }
    const hill = w.hill[i], vein = t === BLOCK && !hill && w.sightAt(x, y)?.type === 'iron';
    g.imageSmoothingEnabled = false;
    g.drawImage(this.meadow(ground), (x & 127) * 8, (y & 127) * 8, 8, 8, X, Y, 16, 16);
    if (!rot && t !== STONE && t !== BLOCK) {
      for (let n = 0; n < 2; n++) if (h(n) > 0.68) { // ot kümeleri
        const a = 1 + ((h(n + 10) * 12) | 0), b = 2 + ((h(n + 20) * 11) | 0);
        p(L.blade[1], a, b + 2, 3, 1); p(L.blade[1], a, b + 1); p(L.blade[0], a + 1, b, 1, 2); p(L.blade[0], a + 2, b + 1);
      }
      if (hash(x >> 2, y >> 2, 45) > L.bloom && t === GRASS) for (let n = 0; n < 3; n++) if (h(n + 40) > 0.62) { // çiçek öbekleri
        const a = 1 + ((h(n + 50) * 12) | 0), b = 1 + ((h(n + 53) * 11) | 0), c = L.flowers[(h(n + 56) * L.flowers.length) | 0];
        if (winter) { p('#5d4a3a', a, b, 1, 3); p(c, a + 1, b); p(c, a - 1, b + 1); } else { p(L.blade[1], a + 1, b + 2, 1, 2); p(c, a, b + 1, 3, 1); p(c, a + 1, b, 1, 3); p('#fff6d8', a + 1, b + 1); }
      }
      if (h(44) > 0.955) { p('#0003', 4, 12, 6, 1); p('#8d8779', 4, 9, 5, 3); p('#b9b4a6', 4, 8, 4, 2); p('#d6d1c5', 5, 8, 2, 1); }
    }
    if (rot) { // karanlık: temiz komşuya bakan kenarlar tırtıklı ve kor gibi; olgunlaştıkça koyulaşıp kristal diken verir
      const m = (k >> 4) & 15, tier = w.taint?.[i] ?? 0;
      for (let a = 0; a < 16; a += 2) for (let b = 0; b < 16; b += 2) {
        const e = Math.min(m & 1 ? 9 : b, m & 2 ? 9 : 14 - a, m & 4 ? 9 : 14 - b, m & 8 ? 9 : a), r = hash(x * 8 + a / 2, y * 8 + b / 2, 3);
        if (e < 5 && r > 0.35 + e * 0.13) continue;
        p(e < 3 && r > 0.18 ? '#4b3150' : tier >= 2 ? (r < 0.5 ? '#1b1024' : '#251532') : tier === 1 ? (r < 0.55 ? '#23162d' : '#2c1d38') : r < 0.55 ? '#2d2036' : r < 0.9 ? '#31233a' : '#37283f', a, b, 2, 2);
      }
      if (h(50) > (tier ? 0.65 : 0.86)) { const a = 1 + ((h(51) * 6) | 0), b = 3 + ((h(52) * 7) | 0); p(tier >= 2 ? '#8f3ca8' : '#5f3d63', a, b, 5, 1); p('#5f3d63', a + 4, b - 2, 1, 3); p(tier ? '#b556cf' : '#77497a', a + 5, b - 3, 3, 1); p('#77497a', a + 1, b + 1, 1, 2); }
      else if ((h(50) < (tier >= 2 ? 0.34 : tier === 1 ? 0.2 : 0.12)) && t === GRASS) { p('#140a18', 5, 12, 7, 2); p('#5d2f70', 6, 6, 2, 6); p(tier >= 2 ? '#b85ad4' : '#8d4a9a', 6, 5, 1, 5); p('#5d2f70', 9, 8, 2, 4); p('#e59cff', 6, 5); }
    }
    if (hill === 3) this.cliff(x, y, p, rot, winter); else if (hill === 2) this.ramp(x, y, p, h, rot); else if (hill === 1) p(rot ? '#ffffff0a' : '#fff6cf2e', 0, 0, 16, 16);
    else for (const [a, b, q] of [[0, -1, [0, 0, 16, 4]], [-1, 0, [0, 0, 3, 16]]]) if (x + a >= 0 && y + b >= 0 && w.hill[(y + b) * N + x + a] === 3) p('#00000038', ...q); // yamacın gölgesi
    if (w.reed[i] && !rot) this.reeds(p, h, winter);
    if (w.bloom[i]) bloomArt(p, w.bloom[i], i, winter);
    if ((this.bk[i] >> 3) & 3) this.trail(p, h, (this.bk[i] >> 3) & 3, (this.bk[i] >> 5) & 15, winter);
    if (w.rig[i]) rigArt(p, w.rig[i], i); if (w.ditch[i]) ditchArt(p, w.ditch[i], (this.bk[i] >> 15) & 15, w.fed?.has(i), i); if (this.soaked?.has(i)) { p('#4a86a8a0', 0, 0, 16, 16); for (let n = 0; n < 4; n++) p('#a9d8e8b0', (h(n + 60) * 12) | 0, (h(n + 64) * 15) | 0, 4, 1); }
    if (w.road[i] === 2) this.avenue(p, h, (k >> 20) & 15, winter); else if (w.road[i]) this.road(p, h, (k >> 20) & 15, winter);
    if (t === FOREST) {
      if (!rot) p(L.floor, 0, 0, 16, 16);
      if (!rot && !winter) for (let n = 0; n < 5; n++) p(n % 2 ? L.blade[1] : L.flowers === LOOK.autumn.flowers ? L.flowers[n % 3] : '#6d5a35', (h(n + 30) * 14) | 0, (h(n + 35) * 14) | 0, 2, 1);
      g.fillStyle = winter ? '#5d748455' : '#0f1f1455';
      for (const q of this.treesAt(x, y, i)) { const W = q.big ? 9 : 6; g.beginPath(); g.ellipse(q.x + 3, q.y, W, W * 0.42, 0, 0, 7); g.fill(); }
    } else if (t === STONE || vein) {
      this.rock(x, y, p, h, k, rot, winter);
      if ((this.bk[i] >> 11) & 1) for (let n = 0; n < 5; n++) { const a = 2 + ((h(330 + n) * 11) | 0), b = 2 + ((h(340 + n) * 10) | 0); p('#3b184d', a, b + 1, 2, 2); p('#a855d8', a, b, 2, 1); p('#f2b8ff', a, b); } // gölge damarı
    }
    if (vein) for (let n = 0; n < 7; n++) { const a = 2 + ((h(300 + n) * 11) | 0), b = 2 + ((h(310 + n) * 10) | 0); p('#5a2a1c', a, b + 1, 3, 2); p(n % 2 ? '#c4643a' : '#a34a2c', a, b, 3, 1); p('#f0b48a', a, b); }
  }
  /** Su: kıyıya uzaklığa göre kum, köpük, sığ ve derin tonlar. */
  water(x, y, p, h, winter) {
    const w = this.world, land = [];
    for (let b = -3; b <= 3; b++) for (let a = -3; a <= 3; a++) { const u = x + a, v = y + b; if (u >= 0 && v >= 0 && u < N && v < N && w.terrain[v * N + u] !== WATER) land.push([a, b]); }
    for (let b = 0; b < 16; b += 2) for (let a = 0; a < 16; a += 2) {
      let d = 3; const cx = (a + 1) / 16, cy = (b + 1) / 16;
      for (const [u, v] of land) d = Math.min(d, Math.hypot(Math.max(u - cx, 0, cx - u - 1), Math.max(v - cy, 0, cy - v - 1)));
      const r = hash(x * 8 + a / 2, y * 8 + b / 2, 21); d += (r - 0.5) * (d < 0.4 ? 0.12 : 0.34);
      p(d < 0.17 ? (winter ? '#e5edf1' : r > 0.8 ? '#e8d6a6' : '#d8c391') : d < 0.27 ? (winter ? '#b9cdd6' : '#b8a26c') : winter && d < 0.62 ? (r > 0.3 ? '#cfe4ec' : '#a9cbd8') : d < 0.36 ? '#a9d8d6' : d < 0.72 ? '#59a5ae' : d < 1.3 ? '#448f9f' : d < 2.2 ? '#357b91' : '#2b6981', a, b, 2, 2);
    }
    for (let n = 0; n < 2; n++) if (h(n) > 0.5 && land.length < 12) p('#5fa9b4', (h(n + 3) * 10) | 0, (h(n + 6) * 14) | 0, 4, 1);
    if (!winter && !w.open[y * N + x] && land.length && h(70) > 0.86) { const a = 4 + ((h(71) * 5) | 0), b = 5 + ((h(72) * 5) | 0); p('#2f6b4a', a, b + 1, 5, 2); p('#5a9a55', a, b, 4, 2); p('#86c06a', a, b, 2, 1); if (h(73) > 0.5) { p('#f2a0bf', a + 2, b - 1, 2, 2); p('#fff', a + 2, b - 1); } }
  }
  /** Yamaç: güneye bakan yüzü kaya, yanları gölgeli, arkası çimenli. Yükseklik komşu karelerden hesaplanır. */
  cliff(x, y, p, rot, winter) {
    const w = this.world, up = [], low = [];
    for (let b = -2; b <= 2; b++) for (let a = -2; a <= 2; a++) { const u = x + a, v = y + b; if (u < 0 || v < 0 || u >= N || v >= N) continue; const q = w.hill[v * N + u]; if (q === 1) up.push([a, b]); else if (!q) low.push([a, b]); }
    const near = (list, cx, cy) => { let d = 9, at = [0, 0]; for (const [u, v] of list) { const dx = cx < u ? u - cx : cx > u + 1 ? u + 1 - cx : 0, dy = cy < v ? v - cy : cy > v + 1 ? v + 1 - cy : 0, k = Math.hypot(dx, dy); if (k < d) { d = k; at = [dx, dy]; } } return [d, at]; };
    const face = rot ? ['#2a1b30', '#36253d', '#432f4a', '#503a58'] : ['#4c4033', '#655641', '#7f6e53', '#9c8a68'], rim = rot ? '#6b4a74' : winter ? '#ffffff' : '#d3d093', grass = this.look.grass;
    for (let b = 0; b < 16; b += 2) for (let a = 0; a < 16; a += 2) {
      const cx = (a + 1) / 16, cy = (b + 1) / 16, [du, [ux, uy]] = near(up, cx, cy), [dl] = near(low, cx, cy), r = hash(x * 8 + a / 2, y * 8 + b / 2, 171), h = dl / (du + dl || 1) + (r - 0.5) * 0.12;
      const south = -uy / (du || 1), side = ux / (du || 1); // köye bakan yüz ve ışık yönü
      if (h > 0.86) p(south > -0.3 ? rim : rot ? '#3a2a42' : grass[4], a, b, 2, 2);
      else if (south > 0.25 || Math.abs(side) > 0.75) {
        if (h < 0.14) { p(rot ? '#241629' : winter ? '#aebdc4' : '#5a5a3c', a, b, 2, 2); continue; }
        const crack = hash(Math.floor((x * 16 + a) / 5), Math.floor((y * 16 + b) / 9), 172), tone = Math.max(0, Math.min(3, Math.floor(h * 3 - 0.35 + (side > 0.5 ? 1 : side < -0.5 ? -0.6 : 0.2) + (crack - 0.5) * 1.6)));
        p(face[tone], a, b, 2, 2); if (winter && r > 0.82) p('#eef4f6', a, b, 2, 1); else if (!rot && r > 0.95) p('#7f9a50', a, b, 2, 1);
      } else p(rot ? '#00000040' : h > 0.5 ? '#ffffff1c' : '#00000020', a, b, 2, 2);
    }
  }
  /** Rampa: tepeye çıkan basamaklı toprak yol. */
  ramp(x, y, p, h, rot) {
    const w = this.world, is = (a, b) => w.hill[(y + b) * N + x + a] === 1, down = is(0, -1) || is(0, 1);
    p(rot ? '#3b2a42' : '#a08a5e', 0, 0, 16, 16); for (let n = 0; n < 14; n++) p(rot ? '#46334e' : n % 2 ? '#b39c6c' : '#8d784f', (h(180 + n) * 14) | 0, (h(200 + n) * 15) | 0, 2, 1);
    for (let k = 1; k < 16; k += 5) { if (down) { p(rot ? '#251a2b' : '#6d5a3a', 0, k + 1, 16, 1); p(rot ? '#5a4262' : '#d0ba88', 0, k, 16, 1); } else { p(rot ? '#251a2b' : '#6d5a3a', k + 1, 0, 1, 16); p(rot ? '#5a4262' : '#d0ba88', k, 0, 1, 16); } }
  }
  /** Sazlık: ıslak zemin üstünde uzun saplar. */
  reeds(p, h, winter) {
    p(winter ? '#a9c0c855' : '#3f6b5a55', 0, 0, 16, 16);
    for (let n = 0; n < 8; n++) { const a = 1 + ((h(220 + n) * 14) | 0), b = 6 + ((h(230 + n) * 8) | 0), t = 5 + ((h(240 + n) * 4) | 0), c = winter ? '#b59f68' : n % 2 ? '#8fa552' : '#6f8a42'; p(c, a, b - t + 2, 1, t); p('#00000030', a + 1, b, 1, 2); if (n % 3 === 0) { p('#6b4426', a, b - t, 1, 3); p('#9a6a3c', a, b - t, 1, 1); } }
  }
  /** Keşfedilmemiş yerlerin üstündeki yumuşak kenarlı sis. */
  drawFog() {
    const w = this.world, g = this.g; if (!w.fogLeft) return;
    const c = (this.fogCanvas ??= document.createElement('canvas'));
    if (this.fogOf !== w || (this.fogKey !== w.fogLeft && (N <= 384 || performance.now() - this.fogT > 400))) {
      this.fogT = performance.now();
      this.fogKey = w.fogLeft; this.fogOf = w; const K = N + 2, near = (v) => Math.min(N - 1, Math.max(0, v - 1));
      if (this.fogImg?.width !== K || this.fogFor !== w) { // bulut deseni bir kez kurulur, sonra yalnız açılan yer silinir
      this.fogFor = w; this.fogSeed = 0; c.width = c.height = K; const img = (this.fogImg = new ImageData(K, K)), cloud = makeNoise(() => hash(w.seed, (this.fogSeed = (this.fogSeed ?? 0) + 1) % 997, 190), 5); // bulut kümeleri resme işlenir
      for (let y = 0; y < N + 2; y++) for (let x = 0; x < N + 2; x++) { const u = Math.min(N - 1, Math.max(0, x - 1)), v = Math.min(N - 1, Math.max(0, y - 1)), t = cloud(u, v) * 34 - 8; img.data.set([66 + t, 77 + t, 84 + t, 0], (y * (N + 2) + x) * 4); }
      }
      const D = this.fogImg.data; for (let y = 0, q = 3; y < K; y++) { const row = near(y) * N; for (let x = 0; x < K; x++, q += 4) D[q] = w.fog[row + near(x)] ? 250 : 0; }
      c.getContext('2d').putImageData(this.fogImg, 0, 0); touch(c);
    }
    const [x0, x1, y0, y1] = this.seen(), W = x1 - x0 + 1, H = y1 - y0 + 1; // yalnız görünen parça
    g.imageSmoothingEnabled = true; g.drawImage(c, x0 + 1, y0 + 1, W, H, x0 * T, y0 * T, W * T, H * T); g.imageSmoothingEnabled = false;
  }
  /** Kaynak, ip, el: menzil karesi, parlayan kaynak ve binadan kaynağa giden ip. Düz kenar biter, kesikli geri gelir, dalgalı bitmez. */
  sources(b) {
    const g = this.g, w = this.world, R = w.sourceReach(b.type), cx = (b.x + b.w / 2) * T, cy = (b.y + b.h / 2) * T;
    g.save(); g.lineWidth = 1; g.strokeStyle = '#ffe2a866'; g.setLineDash([2, 4]); g.strokeRect((b.x - R) * T, (b.y - R) * T, (b.w + 2 * R) * T, (b.h + 2 * R) * T); g.setLineDash([]);
    for (const s of w.sourcesOf(b)) {
      const own = new Set(s.tiles), c = s.on ? '#ffd76a' : '#d9d2bd'; g.fillStyle = s.on ? '#ffd76a30' : '#d9d2bd1c'; for (const i of s.tiles) g.fillRect((i % N) * T, ((i / N) | 0) * T, T, T);
      g.strokeStyle = c; g.lineWidth = s.on ? 1.5 : 1; g.setLineDash(s.kind === 'back' ? [3, 3] : []); g.beginPath();
      for (const i of s.tiles) { const x = i % N, y = (i / N) | 0; for (const [dx, dy, x0, y0, x1, y1] of [[0, -1, 0, 0, 1, 0], [0, 1, 0, 1, 1, 1], [-1, 0, 0, 0, 0, 1], [1, 0, 1, 0, 1, 1]]) {
        if (own.has((y + dy) * N + x + dx)) continue; const ax = (x + x0) * T, ay = (y + y0) * T, bx = (x + x1) * T, by = (y + y1) * T; g.moveTo(ax, ay);
        if (s.kind === 'never') for (let k = 1; k < 8; k++) { const o = Math.sin((k / 8) * Math.PI * 2) * 2; g.lineTo(ax + ((bx - ax) * k) / 8 + dx * o, ay + ((by - ay) * k) / 8 + dy * o); }
        g.lineTo(bx, by);
      } }
      g.stroke(); g.setLineDash([]);
    }
    const i = w.spotBy(b); if (i >= 0) { const x = ((i % N) + 0.5) * T, y = (((i / N) | 0) + 0.5) * T; g.strokeStyle = '#2b1f15'; g.lineWidth = 3; for (let k = 0; k < 2; k++) { g.beginPath(); g.moveTo(cx, cy); for (let q = 1; q <= 10; q++) g.lineTo(cx + ((x - cx) * q) / 10, cy + ((y - cy) * q) / 10 + Math.sin((q / 10) * Math.PI) * 5); g.stroke(); g.strokeStyle = '#ffd76a'; g.lineWidth = 1.5; } g.fillStyle = '#ffd76a'; g.beginPath(); g.arc(x, y, 2.5, 0, 7); g.fill(); }
    g.restore();
  }
  /** Mahalle adları: Şehir sekmesi ya da Yerler katmanı açıkken; grevdeki mahalle her zaman görünür. */
  wardLabels(z, all) {
    const w = this.world, g = this.g, size = (15 * this.dpr) / z; if (!w.hoods.length) return;
    for (const q of w.hoods) {
      const strike = q.strike >= w.day; if (!all && !strike) continue; const t = strike ? `${q.name}: grev` : q.name;
      g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `700 ${size}px "Segoe UI", system-ui, sans-serif`; g.lineWidth = size * 0.3; g.strokeStyle = '#17130fd0'; g.strokeText(t, q.x * T, q.y * T); g.fillStyle = strike ? '#ff9a80' : '#ffe9b8'; g.fillText(t, q.x * T, q.y * T);
    }
  }
  /** Yer adları. */
  labels(z) {
    const w = this.world, g = this.g, size = (13 * this.dpr) / z, tint = { river: '#bfe6ee', ford: '#bfe6ee', lake: '#bfe6ee', forest: '#cfe6a8', hill: '#f0dcae' };
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `600 ${size}px "Segoe UI", system-ui, sans-serif`;
    for (const q of [...w.places, ...w.sights, ...w.lodes.filter((l) => l.left > 0)]) {
      const vein = q.tiles, title = vein ? w.lodeName(q) : q.name;
      const x = q.x + (q.w ?? 1) / 2, y = q.y + (q.w ? -0.9 : 0.5), i = Math.min(N - 1, q.y) * N + Math.min(N - 1, q.x); if (vein ? !w.seesLode(q) : w.fog[i]) continue;
      g.lineWidth = size * 0.3; g.strokeStyle = '#17130fd0'; g.strokeText(title, x * T, y * T); g.fillStyle = tint[q.kind] ?? '#ffe2a0'; g.fillText(title, x * T, y * T);
    }
  }
  /** Sığ geçit: açık renk su ve basılacak taşlar. */
  shallow(p, h, winter) {
    p('#8fc4c077', 0, 0, 16, 16); p('#d8c39155', 2, 2, 12, 12);
    for (let n = 0; n < 5; n++) { const a = 1 + ((h(200 + n) * 11) | 0), b = 1 + ((h(210 + n) * 11) | 0); p('#1d3c4666', a, b + 3, 5, 1); p('#7d786f', a, b, 4, 3); p(winter ? '#eef4f6' : '#b9b4a6', a, b, 4, 1); }
  }
  /** Donmuş kare: beyaz buz, çatlaklar, üstünde ince kar. */
  iced(p, h) {
    p('#cfe3ec', 0, 0, 16, 16); for (let n = 0; n < 7; n++) p(n % 2 ? '#e4f1f6' : '#bcd6e2', (h(220 + n) * 12) | 0, (h(230 + n) * 15) | 0, 3 + ((h(240 + n) * 5) | 0), 1); if (h(250) > 0.55) { const a = 2 + ((h(251) * 6) | 0), b = 2 + ((h(252) * 6) | 0); for (let k = 0; k < 6; k++) p('#8fb6c8', a + k, b + ((k * (h(253) > 0.5 ? 1 : 0)) | 0) + (k % 2), 1, 1); } if (h(254) > 0.6) p('#f6fbfd', (h(255) * 9) | 0, (h(256) * 11) | 0, 6, 3);
  }
  /** Akan su: nehrin yönünde kayan ince çizgiler. */
  current(x, y, i, time) {
    const g = this.g, w = this.world, p = w.river.path, k = w.stream[i] - 1, a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 2)], dx = (b % N) - (a % N), dy = ((b / N) | 0) - ((a / N) | 0), L = Math.hypot(dx, dy) || 1;
    for (let n = 0; n < 2; n++) {
      const r = hash(x, y, 41 + n), q = (time * (0.35 + 0.35 * w.flow) + r) % 1, m = (q - 0.5) * 16, o = (hash(x, y, 51 + n) - 0.5) * 11;
      g.globalAlpha = 0.5 * Math.sin(q * Math.PI); const X = x * T + 8 + (dx / L) * m - (dy / L) * o, Y = y * T + 8 + (dy / L) * m + (dx / L) * o;
      if (Math.abs(dx) > Math.abs(dy)) g.fillRect(X - 2, Y, 5, 1); else g.fillRect(X, Y - 2, 1, 5);
    }
  }
  /** Parke taşlı yol; komşusu olmayan kenarı otla biter. */
  /** Patika: ortası çiğnenmiş toprak, komşu patika ve yola doğru uzanır, kenarları tırtıklı. */
  trail(p, h, lv, m, winter) {
    const half = lv > 1 ? 5 : 3, c = winter ? ['#a9b6bd', '#97a5ad'] : lv > 1 ? ['#a08a5e', '#8c774f'] : ['#93935f', '#868a56'];
    for (let b = 0; b < 16; b += 2) for (let a = 0; a < 16; a += 2) {
      const u = Math.abs(a - 7), v = Math.abs(b - 7), core = Math.hypot(u, v) < half, arm = (m & 1 && b < 8 && u < half) || (m & 4 && b >= 8 && u < half) || (m & 2 && a >= 8 && v < half) || (m & 8 && a < 8 && v < half);
      if (!core && !arm) continue; const r = h(400 + b * 8 + a / 2), rim = arm ? Math.min(m & 5 ? u : 9, m & 10 ? v : 9) >= half - 2 : Math.hypot(u, v) >= half - 1.5;
      if (r < (rim ? 0.45 : lv > 1 ? 0.04 : 0.22)) continue; p(c[r > 0.7 ? 1 : 0], a, b, 2, 2);
    }
    if (lv > 1 && h(470) > 0.5) { p('#cbbd9e', 4 + ((h(471) * 6) | 0), 5 + ((h(472) * 5) | 0), 2, 1); }
  }
  road(p, h, m, winter) {
    const U = m & 1 ? 0 : 1, R = m & 2 ? 16 : 15, D = m & 4 ? 16 : 15, L = m & 8 ? 0 : 1;
    p('#6d5d45', L, U, R - L, D - U);
    for (let b = 0, r = 0; b < 16; b += 4, r++) for (let a = r % 2 ? -2 : 0, n = 0; a < 16; a += 5, n++) {
      const A = Math.max(L, a), B = Math.max(U, b), W = Math.min(R, a + 4) - A, H = Math.min(D, b + 3) - B; if (W <= 0 || H <= 0) continue;
      const q = h(100 + r * 5 + n), c = winter ? ['#c9d3d8', '#b3bfc6', '#dde5e9'] : ['#a3947a', '#8f8067', '#b5a68a'];
      p(c[(q * 3) | 0], A, B, W, H); p(winter ? '#f4f8fa' : '#cbbd9e', A, B, Math.max(1, W - 2), 1);
    }
    for (const [a, b, no] of [[0, 0, !(m & 9)], [14, 0, !(m & 3)], [0, 14, !(m & 12)], [14, 14, !(m & 6)]]) if (no) p(this.look.grass[2], a, b, 2, 2);
  }
  /** Cadde: asfalt, açık kenarında kaldırım, ortasında kesik çizgi. */
  avenue(p, h, m, winter) {
    p(winter ? '#565b62' : '#45474d', 0, 0, 16, 16); for (let n = 0; n < 7; n++) p(n % 2 ? '#51545b' : '#3b3d43', (h(500 + n) * 15) | 0, (h(510 + n) * 15) | 0, 2, 1);
    const kerb = winter ? '#e4ecf0' : '#b9b2a2', edge = winter ? '#b7c4cb' : '#837c6e'; if (!(m & 1)) { p(kerb, 0, 0, 16, 3); p(edge, 0, 3, 16, 1); } if (!(m & 4)) { p(edge, 0, 12, 16, 1); p(kerb, 0, 13, 16, 3); } if (!(m & 8)) { p(kerb, 0, 0, 3, 16); p(edge, 3, 0, 1, 16); } if (!(m & 2)) { p(edge, 12, 0, 1, 16); p(kerb, 13, 0, 3, 16); }
    const v = m & 5, z = m & 10, gold = '#e6cf7a'; if (z === 10 && v && v !== 5) return p(gold, 4, m & 4 ? 15 : 0, 8, 1); if (v === 5 && z && z !== 10) return p(gold, m & 2 ? 15 : 0, 4, 1, 8); if (v && z) return; if (v) p('#e6cf7a', 7, 3, 2, 7); else p('#e6cf7a', 4, 7, 7, 2);
  }
  /** Kayalık: komşu kayalarla birleşir, güneyinde dik bir yüz görünür. */
  rock(x, y, p, h, k, rot, winter) {
    const m = (k >> 13) & 15, up = m & 1, rt = m & 2, dn = m & 4, lf = m & 8;
    const L = lf ? 0 : 1 + ((h(71) * 2) | 0), R = rt ? 16 : 14 + ((h(72) * 2) | 0), U = up ? 0 : 1 + ((h(73) * 3) | 0), W = R - L, F = dn ? 16 : 7; // F: yüzün başladığı satır
    if (!dn) p('#0004', L, 14, W + 1, 2);
    // Üst yüzey: birbirine geçmiş iri taşlar. Dünya konumundan hesaplandığı için kareler arasında ek yeri yok.
    const tones = rot ? ['#3d2f45', '#44354c', '#4b3b53'] : ['#8d8981', '#949088', '#9b978f'], hi = rot ? '#5d4a66' : winter ? '#dfe7ea' : '#aca79d', lo = rot ? '#33243b' : '#837e76', gap = rot ? '#291c30' : '#767169';
    const ox = x * T, oy = y * T, cell = 9;
    for (let b = U; b < F; b++) for (let a = L; a < R; a++) {
      const X = ox + a, Y = oy + b, cx = Math.floor(X / cell), cy = Math.floor(Y / cell); let d1 = 99, d2 = 99, sx = 0, sy = 0, id = 0;
      for (let v = cy - 1; v <= cy + 1; v++) for (let u = cx - 1; u <= cx + 1; u++) { const qx = (u + 0.15 + hash(u, v, 151) * 0.7) * cell, qy = (v + 0.15 + hash(u, v, 152) * 0.7) * cell, d = Math.hypot(X - qx, (Y - qy) * 1.25); if (d < d1) { d2 = d1; d1 = d; sx = qx; sy = qy; id = hash(u, v, 153); } else if (d < d2) d2 = d; }
      const l = (X - sx) * 0.6 + (Y - sy);
      p(d2 - d1 < 1 ? gap : l < -2.6 ? hi : l > 2.8 ? lo : tones[(id * 3) | 0], a, b);
    }
    if (!dn) {
      for (let a = L; a < R;) { const n = Math.min(R - a, 2 + ((h(100 + a) * 3) | 0)), c = (rot ? ['#36203c', '#422a48', '#2c1832'] : ['#6d675e', '#7a746a', '#5f5a52'])[(h(120 + a) * 3) | 0]; p(c, a, F, n, 7); p(rot ? '#5a3f62' : '#8d877c', a, F, 1, 5); p(rot ? '#1d0f22' : '#4a453e', a + n - 1, F + 1, 1, 6); a += n; }
      p(hi, L, F - 1, W, 1); p(gap, L, 13, W, 1); if (!rot) p('#8d877c', L + 1 + ((h(74) * 8) | 0), 13, 3, 2); if (!rot) p('#b3ada0', L + 1 + ((h(74) * 8) | 0), 13, 2, 1);
    }
    if (!up) { p(hi, L + 1, U, W - 2, 1); }
    if (!lf) p(hi, L, U + 1, 1, F - U - 1); if (!rt) p(lo, R - 1, U + 1, 1, F - U);
    if (winter && !rot) { if (!up) { p('#f4f8fa', L, U, W, 3); p('#cfdce2', L + 1, U + 3, W - 2, 1); } for (let n = 0; n < 4; n++) p('#eef4f6', L + ((h(90 + n) * (W - 5)) | 0), U + 2 + ((h(94 + n) * Math.max(1, F - U - 4)) | 0), 5, 2); }
    else if (!rot && h(96) > 0.55) { const a = L + ((h(97) * (W - 5)) | 0); p('#5d8240', a, U + 1, 4, 2); p('#86a854', a, U + 1, 3, 1); }
    if (h(98) > 0.9) { p('#e2c05a', L + 5, U + 3); p('#fff0b8', L + 8, U + 5); }
    const G = rot ? '#2c1733' : this.look.grass[2];
    if (!lf && !up) p(G, L, U, 2, 2); if (!rt && !up) p(G, R - 2, U, 2, 2);
  }
  /** Görünen kare aralığı. */
  seen(pad = 1) {
    const vw = innerWidth / this.px / 2 + pad, vh = innerHeight / this.px / 2 + pad;
    return [Math.max(0, Math.floor(this.cam.x - vw)), Math.min(N - 1, Math.ceil(this.cam.x + vw)), Math.max(0, Math.floor(this.cam.y - vh)), Math.min(N - 1, Math.ceil(this.cam.y + vh))];
  }
  /** Binaların yere düşen gölgesi; gün boyunca soldan sağa döner. */
  shadows() {
    const g = this.g, w = this.world, a = 0.26 * (1 - this.night);
    if (a < 0.02) return;
    const q = Math.min(1, w.clock / TIME.day), k = -0.45 + q * 1.2, len = 0.2 + 0.14 * Math.abs(q - 0.5) * 2;
    const [x0, x1, y0, y1] = this.seen(4);
    g.globalAlpha = a;
    for (const b of [...w.buildings.filter((o) => o.built && !SOLID.has(o.type)), ...w.ruins]) if (b.x <= x1 && b.y <= y1 && b.x + b.w >= x0 && b.y + b.h >= y0) {
      const s = shadowOf(b.type, b.lv, b.cls), h = s.height; g.save(); g.transform(1, 0, -k, -len, b.x * T + k * h, (b.y + b.h) * T - 2 + h * len); g.drawImage(s, 0, 0); g.restore();
    }
    g.globalAlpha = 1;
  }
  /** Bacalardan yükselen duman, ateşten saçılan kıvılcım. */
  smoke(time) {
    if (this.calm) return;
    const g = this.g, w = this.world, cold = w.season.id === 'winter' || w.phase !== 'day';
    for (const b of w.buildings) if (b.built && SMOKE[b.type] && (b.type !== 'house' || cold) && (b.type !== 'engine' || b.hot === w.day) && ((b.type !== 'boiler' && b.type !== 'powerplant') || b.load > 0) && (b.type !== 'factory' || b.pw > 0)) {
      const [ox, oy, a] = SMOKE[b.type], X = b.x * T + ox, Y = (b.y + b.h) * T - sprite(b.type, { lv: b.lv }).height + oy, wv = w.windVec ?? { dx: 1, dy: 0 };
      for (let i = 0; i < 6; i++) { const t = (time * 0.22 + i / 6 + hash(b.id, 5)) % 1, s = 2 + t * 5; g.globalAlpha = a * (1 - t) * Math.min(1, t * 8); g.fillStyle = i % 2 ? '#d8d4cc' : '#b9b4aa'; g.fillRect(X - s / 2 + t * (9 * wv.dx * w.wind) + Math.sin(time + i * 2 + b.id) * t * 3, Y - t * 24 + t * (5 * wv.dy * w.wind) - s / 2, s, s); }
    }
    const c = w.center;
    if (c) for (let i = 0; i < 9; i++) { const t = (time * (0.35 + hash(i, 3) * 0.3) + hash(i, 4)) % 1; g.globalAlpha = 1 - t; g.fillStyle = i % 2 ? '#ffd873' : '#ff9a3c'; g.fillRect(c.x * T + 24 + (hash(i, 5) - 0.5) * 16 + Math.sin(time * 2 + i) * 4 * t, c.y * T + 24 - t * 34, 1.3, 1.3); }
    g.globalAlpha = 1;
  }
  /** Bulut gölgeleri, kelebekler, kuşlar; gece ateş böcekleri. */
  life(time) {
    if (this.calm) return;
    const g = this.g, id = this.world.season.id, day = 1 - this.night, warm = id === 'spring' || id === 'summer', S = N * T, m = (v, n) => ((v % n) + n) % n;
    if (day > 0.1) {
      g.imageSmoothingEnabled = true; const s = glowSprite('#0c1424');
      for (let i = 0; i < 6; i++) for (let j = 0; j < 4; j++) { const W = 190 + hash(i, j, 61) * 150, X = m(hash(i, 62) * S + time * 6 + (hash(j, i, 63) - 0.5) * 190, S + 500) - 250, Y = hash(i, 64) * S + (hash(j, i, 65) - 0.5) * 100; g.globalAlpha = 0.2 * day; g.drawImage(s, X - W / 2, Y - W * 0.3, W, W * 0.6); }
      g.imageSmoothingEnabled = false; g.globalAlpha = 1;
      const f = m(time, 46); // arada bir geçen kuş sürüsü
      if (f < 24) for (let i = 0; i < 6; i++) { const n = Math.floor(time / 46), X = -60 + f * 50 - Math.abs(i - 2) * 9, Y = (0.2 + hash(n, 66) * 0.6) * S + i * 8 + f * 5, u = Math.sin(time * 9 + i) > 0 ? -1.5 : 1; g.fillStyle = '#0003'; g.fillRect(X - 2, Y + 40, 5, 1); g.fillStyle = '#f4f1e8'; g.fillRect(X - 3, Y + u, 3, 1); g.fillRect(X + 1, Y + u, 3, 1); g.fillStyle = '#5a5650'; g.fillRect(X - 1, Y, 3, 1.5); }
    }
    if (!warm) return;
    for (let i = 0; i < 26; i++) {
      const X = hash(i, 71) * S + Math.sin(time * 0.35 + i) * 34, Y = hash(i, 72) * S + Math.cos(time * 0.5 + i * 2) * 22;
      if (day > 0.5) { g.fillStyle = ['#fff3c9', '#f7b84a', '#9fc8f0', '#f2a0bf'][i % 4]; const u = Math.sin(time * 14 + i) > 0; g.fillRect(X - (u ? 2 : 1), Y - 1, u ? 2 : 1, 2); g.fillRect(X + 1, Y - 1, u ? 2 : 1, 2); g.fillStyle = '#3a2f28'; g.fillRect(X, Y - 1, 1, 3); }
    }
  }
  fireflies(time) {
    const id = this.world.season.id;
    if (this.calm || this.night < 0.3 || (id !== 'spring' && id !== 'summer')) return;
    const g = this.g, [x0, x1, y0, y1] = this.seen(), s = glowSprite('#c8f06a'), W = (x1 - x0) * T, H = (y1 - y0) * T;
    for (let i = 0; i < 34; i++) { const a = Math.sin(time * 1.6 + i * 2.4); if (a < 0) continue; const u = 64 * T * hash(i, 73), v = 64 * T * hash(i, 74), X = x0 * T + ((u + Math.sin(time * 0.6 + i) * 12 - x0 * T) % W + W) % W, Y = y0 * T + ((v + Math.cos(time * 0.8 + i) * 9 - y0 * T) % H + H) % H; g.globalAlpha = a * this.night; g.drawImage(s, X - 5, Y - 5, 10, 10); g.fillStyle = '#f4ffc0'; g.fillRect(X - 0.5, Y - 0.5, 1.2, 1.2); }
    g.globalAlpha = 1;
  }
  /** Günün rengi: sabah altın, akşam kızıl, kışın soğuk. */
  mood(ox, oy, z) {
    const g = this.g, w = this.world, wash = (c, a) => { if (a < 0.01) return; g.globalAlpha = a; g.fillStyle = c; g.fillRect(0, 0, this.canvas.width, this.canvas.height); };
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalCompositeOperation = 'soft-light';
    if (w.phase === 'day') { wash('#ffb04a', 0.5 * Math.max(0, 1 - w.clock / 16)); wash('#ff9a4a', 0.35 * Math.max(0, 1 - w.phaseLeft / 14)); if (w.season.id === 'winter') wash('#7fb0ff', 0.2); if (w.sky === 'eclipse') wash('#a82444', 0.55); else if (w.sky === 'tempest') wash('#5c7ea8', 0.28); else if (w.sky === 'bloomwind') wash('#ffd468', 0.18); }
    else if (w.phase === 'dusk') wash('#ff6a3a', 0.35 + 0.35 * Math.sin((1 - w.phaseLeft / TIME.dusk) * Math.PI));
    g.globalCompositeOperation = 'multiply'; wash(w.isGreat() ? '#c4848c' : '#8f8cc4', 0.6 * this.night); // aydınlık yerde de gece olduğu anlaşılsın
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1; g.setTransform(z, 0, 0, z, ox, oy);
  }
  /** Karanlığın üstüne eklenen renkli ışık: ateş, pencere, çekirdek ve düşman gözleri. */
  glows(time) {
    const g = this.g, w = this.world, n = this.night, flick = this.calm ? 1 : 1 + Math.sin(time * 7) * 0.04 + Math.sin(time * 13) * 0.03;
    const put = (c, x, y, r, a) => { g.globalAlpha = a; const R = r * T; g.drawImage(glowSprite(c), x - R, y - R, R * 2, R * 2); };
    g.globalCompositeOperation = 'screen'; g.imageSmoothingEnabled = true;
    for (const b of w.buildings) if (b.built && LAMPS[b.type] && !b.dim && (b.type !== 'floodlight' || b.shine)) { const [c, r, up] = LAMPS[b.type], a = b.type === 'center' ? 0.12 + 0.2 * n : (b.type === 'light' ? 0.13 : 0.2) * n; if (a > 0.02) put(c, (b.x + b.w / 2) * T, (b.y + b.h) * T - 8 - up, r * flick, a); }
    for (const c of w.cores) if (c.hp > 0) put('#c8408c', c.x * T + 8, c.y * T, 3.4, (0.22 + 0.25 * n) * (0.8 + 0.2 * Math.sin(time * 2.2 + c.id)));
    if (n > 0.1) for (const e of w.enemies) if (e.hp > 0 && w.visible(e)) put(EYES[e.type] ?? '#ff5a80', e.x * T, e.y * T - (e.type === 'warden' ? 24 : 5), e.type === 'warden' ? 3 : 0.7, 0.3 * n);
    const [x0, x1, y0, y1] = this.seen();
    if (!this.calm) for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (w.corrupt[y * N + x] && hash(x, y, 82) < 0.05) { const t = time * 0.3 + hash(x, y, 83) * 6; put('#8a3a94', x * T + 8 + Math.sin(t) * 10, y * T + 6 + Math.cos(t * 0.8) * 6, 1.6, 0.16 + 0.1 * Math.sin(t * 2)); } // sis
    g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; g.globalAlpha = 1;
  }

  // ---------- kare ----------
  frame(dt, time, view) {
    const w = this.world, g = this.g, z = this.px * this.dpr / T;
    this.clock = time; this.updateLand();
    this.prepare();
    for (const e of w.fx.splice(0)) {
      this.onFx?.(e);
      if (e.x === undefined) continue; // yalnızca ses
      if (e.type === 'chop' && e.tile !== undefined) this.struck.set(e.tile, { t: time, by: e.by }); else if (e.type === 'timber') this.felled(e.tile, e.by, time);
      this.fx.push({ ...e, age: 0, life: LIFE[e.type] ?? 0.5 });
      if (!this.calm && ['coredeath', 'collapse', 'slam', 'warden'].includes(e.type)) this.shake = { coredeath: 5, warden: 5, slam: 2.5, collapse: 2 }[e.type];
    }
    this.shake = Math.max(0, this.shake - dt * 8);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.fillStyle = '#120e0b'; g.fillRect(0, 0, this.canvas.width, this.canvas.height);
    const ox = Math.round(this.canvas.width / 2 - this.cam.x * T * z + Math.sin(time * 60) * this.shake * z);
    const oy = Math.round(this.canvas.height / 2 - this.cam.y * T * z + Math.cos(time * 53) * this.shake * z);
    g.setTransform(z, 0, 0, z, ox, oy);
    g.imageSmoothingEnabled = false;
    this.drawLand(ox, oy, z);

    this.waves(time);
    this.tracks(view, time);
    this.shadows();
    this.layerOn = view.layer; if (view.layer) this.drawLayer(view.layer, time);
    this.drawGraves(view.selected?.grave, time);
    this.drawPlans(view.selected?.plan);

    // Karanlığın nabzı
    const [px0, px1, py0, py1] = this.seen();
    for (let y = py0; y <= py1; y++) for (let x = px0; x <= px1; x++) if (w.corrupt[y * N + x]) {
      const h = hash(x, y, 80);
      if (h > 0.07) continue;
      const a = 0.5 + 0.5 * Math.sin(time * 1.7 + h * 90);
      g.globalAlpha = a * 0.45; g.fillStyle = '#b06a98';
      g.fillRect(x * T + 4 + h * 40, y * T + 5 + h * 20, 2, 2);
    }
    g.globalAlpha = 1;

    const list = [];
    const [vx0, vx1, vy0, vy1] = this.seen(2), far = this.cam.zoom < 1.75;
    for (let y = vy0; y <= Math.min(N - 1, vy1 + 1); y++) for (let x = vx0; x <= vx1; x++) if (w.terrain[y * N + x] === FOREST) for (const q of this.treesAt(x, y, y * N + x)) list.push([q.y, () => {
      const i = y * N + x, hit = this.struck.get(i), fresh = hit && time - hit.t < 0.22 && !this.calm && q === this.woods[i]?.[this.woods[i].length - 1], s = q.s; if (far) { g.drawImage(s, q.x - s.width / 2, q.y - s.height + 1); return; } // uzaktan sallanma görünmez, tek parça çizilir
      const H = s.height, cut = q.big ? 24 : 17, sway = this.calm || q.kind === 'rot' ? 0 : Math.sin(time * 1.1 + q.x * 0.05 + q.y * 0.03) * 0.8 + (fresh ? Math.sin((time - hit.t) * 60) * 1.2 : 0), X = q.x - s.width / 2, Y = q.y - H + 1; // gövde sabit, tepe rüzgârda sallanır
      g.drawImage(s, 0, cut, s.width, H - cut, X, Y + cut, s.width, H - cut); g.drawImage(s, 0, 0, s.width, cut, X + sway, Y, s.width, cut);
      if (q.fruit && w.ripe[i]) { const [c, hi] = FRUIT_TINT[q.fruit - 1]; for (let k = 0; k < Math.min(6, w.ripe[i]); k++) { const [a, b] = [[-7, 17], [5, 18], [-1, 23], [8, 14], [-4, 27], [3, 12]][k], fx = q.x + a + sway, fy = q.y - b; g.fillStyle = c; g.fillRect(fx, fy, 3, 3); g.fillStyle = hi; g.fillRect(fx, fy, 1, 1); } }
      if (hit && q === this.woods[i]?.[this.woods[i].length - 1]) { const d = hit.by * T < q.x ? -1 : 1, n = w.amount[i] > 16 ? 1 : 2; g.fillStyle = '#e8c48c'; g.fillRect(q.x + (d < 0 ? -2 : 2 - n), q.y - 6, n, 2); g.fillStyle = '#2a1c1380'; g.fillRect(q.x + (d < 0 ? -2 : 2 - n), q.y - 4, n, 1); } // baltanın açtığı çentik
    }]);
    const near = (o, pad) => o.x >= vx0 - pad && o.x <= vx1 + pad && o.y >= vy0 - pad && o.y <= vy1 + pad; // ekran dışındaki çizilmez
    if (this.yardAt !== `${w.day}/${w.buildings.length}/${w.season.id}` || this.yardOf !== w) { // günde bir ve yapı değişince dizilir
      this.yardAt = `${w.day}/${w.buildings.length}/${w.season.id}`; this.yardOf = w; const kids = new Set(w.villagers.filter((v) => w.isChild(v)).map((v) => v.home)), used = new Set(); this.yards = [];
      for (const b of w.buildings) { const q = yardOf(w, b, kids.has(b.id)); if (q && !used.has(q[1])) { used.add(q[1]); this.yards.push([q[0], q[1], b.id]); } }
    }
    for (const [kind, i, n] of this.yards) { const x = i % N, y = (i / N) | 0; if (near({ x, y }, 2) && !w.bmap[i] && !w.road[i] && !w.fog[i]) list.push([(y + 1) * T - 2, () => YARD[kind]((c, a, b, ww = 1, hh = 1) => { this.g.fillStyle = c; this.g.fillRect(a, b, ww, hh); }, x * T, (y + 1) * T - 2, this.calm ? 0 : time, n)]); }
    this.open = view.roofs ? new Set(w.buildings.filter(opens).map((b) => b.id)) : null;
    for (const b of w.buildings) if (near(b, 7)) list.push([b.type === 'farm' || b.type === 'garden' || b.type === 'pen' || b.type === 'trap' || b.type === 'moat' || w.isSpan(b.type) ? b.y * T : (b.y + b.h) * T, () => this.building(b, time)]);
    for (const b of w.buildings) if (b.type === 'passage' && b.built) list.push([b.y * T - 1, () => this.g.drawImage(sprite('passfloor'), b.x * T, b.y * T)]);
    for (const b of w.buildings) if (b.post) list.push([b.post.y * T + 4, () => { const s = sprite('flag'); this.g.drawImage(s, b.post.x * T - 4, b.post.y * T + 5 - s.height); }]);
    for (const q of w.lodes) if (q.tiles && near(q, 9)) { // havza: zemine yayılan damar, arada yüzeye çıkan kayalar
      const kind = w.knowsLode(q) ? q.type : 'unknown'; q.tiles.forEach((i, n) => { const x = i % N, y = (i / N) | 0; if (w.fog[i] || w.bmap[i] || w.road[i]) return; list.push([-1, () => this.g.drawImage(sprite(`vein_${kind}${n % 2}`), x * T, y * T)]); if (n % 4 === 0 && q.left > 0) list.push([y * T + 6, () => this.g.drawImage(sprite(`lode_${kind}`), x * T, y * T + 1)]); });
    }
    for (const q of w.lodes) if (!q.tiles && (q.left > 0 || w.deepLode(q)) && !w.fog[q.y * N + q.x] && !w.bmap[q.y * N + q.x]) list.push([q.y * T + 6, () => this.g.drawImage(sprite(`lode_${q.type}`), q.x * T, q.y * T + 1)]);
    for (const q of w.sights) if (q.type === 'elder' || q.type === 'spring') list.push([(q.y + q.h) * T, () => {
      const s = sprite(q.type, { season: w.season.id, snow: w.season.id === 'winter' }), X = (q.x + q.w / 2) * T, Y = (q.y + q.h) * T; g.drawImage(s, X - s.width / 2, Y - s.height + 1);
      if (q.type === 'spring') { g.fillStyle = '#f2fbfb'; for (let n = 0; n < 5; n++) { const t = this.calm ? n / 5 : (time * 0.22 + n / 5) % 1; g.globalAlpha = 0.32 * Math.sin(t * Math.PI); g.beginPath(); g.ellipse(X - 8 + n * 4 + Math.sin(time * 0.8 + n) * 3, Y - 16 - t * 22, 4 + t * 4, 3 + t * 2, 0, 0, 7); g.fill(); } g.globalAlpha = 1; }
    }]);
    this.tribes(list, time);
    for (const r of w.ruins) list.push([(r.y + r.h) * T, () => {
      const s = sprite(r.type); g.drawImage(s, r.x * T, (r.y + r.h) * T - s.height);
      if (r.search > 0) this.bar(r.x * T + 16, r.y * T - 8, 24, r.search / SCOUT.search);
    }]);
    this.shipIn = Math.max(0, Math.min(1, (this.shipIn ?? 0) + (w.ship ? dt : -dt) / 5)); // yanaşma ve ayrılma
    const berth = this.shipIn > 0 && w.shipSpot;
    if (berth) list.push([(berth.y + 1) * T, () => { const s = sprite('ship'); g.globalAlpha = this.shipIn; g.drawImage(s, berth.x * T - 24, (berth.y + 1) * T - s.height + Math.round(Math.sin(time * 1.6)) + (1 - this.shipIn) * 26); g.globalAlpha = 1; }]);
    for (const b of w.buildings) if ((b.type === 'dock' || b.type === 'harbor') && b.built && near(b, 6)) {
      const spot = (b._boat ??= w.boatWaterOf?.(b));
      if (spot && w.phase !== 'night') list.push([spot.y * T + 4, () => this.seaBoat(b, spot, time)]);
    }
    for (const gh of w.ghosts ?? []) if (gh.hp > 0) list.push([gh.y * T + 10, () => this.ghostShip(gh, time)]);
    for (const gl of w.naval?.galleons ?? []) if (gl.hp > 0) list.push([gl.y * T + 10, () => this.warGalleon(gl, time)]);
    if (w.naval?.leviathan?.hp > 0) list.push([w.naval.leviathan.y * T + 12, () => this.seaLeviathan(w.naval.leviathan, time)]);
    for (const c of w.cores) if (c.hp > 0) list.push([(c.y + 1) * T, () => this.core(c, time)]);
    for (const c of w.cysts ?? []) if (c.hp > 0 && !w.fog[c.y * N + c.x]) list.push([(c.y + 1) * T, () => this.cyst(c, time)]);
    if (w.warcamp?.hp > 0 && !w.fog[w.warcamp.y * N + w.warcamp.x]) list.push([(w.warcamp.y + 1) * T, () => this.warcamp(w.warcamp, time)]);
    if (w.citadelBoss?.hp > 0 && !w.fog[w.citadelBoss.y * N + w.citadelBoss.x]) list.push([(w.citadelBoss.y + 1) * T, () => this.citadelFort(w.citadelBoss, time)]);
    for (const v of w.villagers) if (!v.inside && !(v.under && !v.under.out) && near(v, 2) && !(v.working && this.open?.has(v.job?.id))) { const at = this.stand(v); list.push([at[2], () => {
      const gait = this.gait.of(v, dt, w.isChild(v) ? 'child' : w.isElder(v) ? 'old' : 'walk'), step = v.working ? 0 : gait.step, look = lookOf(v), scene = v.working && this.plough(v, time); if (scene) return;
      const act = v.working ? workPose(v, w.tradeLook(v)) : null, X = at[0] + (act ? act.dx * (v.face === -1 ? -1 : 1) : 0), Y = at[1];
      if (shows(v, 'glow')) { g.globalAlpha = 0.28 + 0.1 * Math.sin(time * 3 + v.id); g.fillStyle = '#ffe9a3'; g.beginPath(); g.ellipse(X, Y, 10, 9, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (v.hero) { g.fillStyle = '#ffd257'; g.fillRect(X - 2, Y - 20, 4, 2); g.fillRect(X - 1, Y - 21, 2, 4); }
      const s = w.isChild(v) ? childSprite(look, step) : this.person(v, step, act, gait.view), dip = !v.working && gait.up ? (v.carry ? 0 : 1) : 0;
      if (v.job?.tub && v.under?.out) { const q = v.job.tub, k = w.byId.get(v.job.id)?.track?.kind ?? 1; tub((c, x, y, a = 1, b = 1) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), a, b); }, X + (v.face === -1 ? -21 : 7), Y - 3, k, q.res, q.n, k > 1 ? 24 : 12); }
      if (v.job?.act === 'jug') { const q = (c, x, y, u, h) => { g.fillStyle = c; g.fillRect(Math.round(X + x), Math.round(Y + y), u, h); }, sw = v.path?.length && !this.calm ? Math.round(Math.sin(time * 7 + v.id)) : 0; q('#5b3b24', -10, -9, 20, 1); for (const [x, s] of [[-11, sw], [7, -sw]]) { q('#c9b48a', x + 2, -8, 1, 4 + s); q('#1c130d', x - 1, -4 + s, 7, 6); q('#a67a4c', x, -3 + s, 5, 4); q('#6d4b2e', x, -1 + s, 5, 1); if (v.job.full) q('#6fc3dc', x, -4 + s, 5, 1); } }
      if (v.job?.act === 'water') { const a = X + (v.face === -1 ? -10 : 5), q = (c, x, y, u, h) => { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), u, h); }; q('#4b2f1c', a, Y - 1, 6, 6); q('#a67a4c', a + 1, Y - 1, 3, 6); if (v.job.full) { q('#3f87a8', a, Y - 2, 6, 2); q('#9fdcea', a + 1, Y - 2, 2, 1); } q('#5b3b24', a + 1, Y - 4, 4, 1); }
      const wheel = v.path?.length ? w.wheels(v) : null;
      if (wheel) {
        const to = v.path.at(-1), up = Math.abs(((to / N) | 0) + 0.5 - v.y) > Math.abs((to % N) + 0.5 - v.x) + 0.05, Y6 = Y + 6; g.fillStyle = '#0004';
        if (wheel === 'car') { const c = sprite(`${up ? 'carV' : 'car'}${v.id % 4}`, { lit: w.phase !== 'day' }); g.fillRect(X - c.width / 2 + 1, Y6 - 1, c.width - 2, 2); this.flip(c, X, Y6, v.face); return; }
        g.fillRect(X - 7, Y6 - 1, 14, 2); this.flip(sprite('bike', { step: step % 2 }), X, Y6, v.face); this.rider(s, X, Y6 + 5, v.face); return;
      }
      const horse = v.mount && w.horses.find((h) => h.id === v.mount), on = horse && (!v.working || w.onDuty(v)), lift = on ? 9 : 0;
      if (horse) { const hs = beastSprite(`horse${horse.coat}e`, on && v.path?.length ? Math.floor(time * 10 + v.id) % 2 : 0), HX = X - (on ? 0 : 14); g.fillStyle = '#0004'; g.fillRect(HX - 10, Y + 5, 20, 2); this.flip(hs, HX, Y + 6, on ? v.face : 1); }
      if (on) this.rider(s, X, Y + 6 - (v.path?.length && !this.calm ? Math.floor(time * 10 + v.id) % 2 : 0), v.face);
      else if (v.eve?.on) { // ateş başında kütüğe oturmuş
        g.fillStyle = '#0003'; g.fillRect(X - 8, Y + 6, 16, 2); g.fillStyle = '#4b2f1c'; g.fillRect(X - 8, Y + 1, 16, 6); g.fillStyle = '#8a5f3a'; g.fillRect(X - 7, Y + 2, 14, 3); g.fillStyle = '#d8b27c'; g.fillRect(X - 7, Y + 2, 2, 3);
        const h = s.height - 5, sway = this.calm ? 0 : Math.round(Math.sin(time * 1.6 + v.id) * 0.6); g.save(); g.translate(Math.round(X) + sway, Math.round(Y) + 3); g.scale(v.face === -1 ? -1 : 1, 1); g.drawImage(s, 0, 0, s.width, h, -s.width / 2, -h, s.width, h); g.restore(); g.fillStyle = '#2a1c13'; g.fillRect(X + (v.face === -1 ? -5 : 1), Y + 3, 4, 3);
      }
      else this.flip(s, X, Y + 6 - dip, gait.view === 's' ? v.face : 1);
      if ((w.bestSkill(v)?.rank ?? 0) >= 3) { g.fillStyle = '#f7cf62'; g.fillRect(v.x * T + ((v.id * 7) % 5) - 3, v.y * T - 18, 2, 2); } // usta işareti
      if (shows(v, 'gloom')) { g.fillStyle = '#c9528f'; g.fillRect(X + (v.face === -1 ? -4 : 2), Y - 9, 2, 1); }
      if (v.sick) { g.fillStyle = '#9ccf60'; g.fillRect(X + 5, Y - 15 + Math.sin(time * 4 + v.id), 2, 2); g.fillRect(X + 7, Y - 18 + Math.sin(time * 4 + v.id + 1), 1.5, 1.5); }
      if (v.scare > w.now) { g.fillStyle = '#ffe08a'; g.fillRect(X - 1, Y - 24, 2, 4); g.fillRect(X - 1, Y - 19, 2, 1.5); }
      if ((v.vengeance ?? 0) > w.now) { g.fillStyle = '#ff4b3e'; g.fillRect(X - 3, Y - 23, 6, 2); g.fillStyle = '#ffd257'; g.fillRect(X - 1, Y - 25, 2, 2); }
      const k = v.hp / w.maxHp(v);
      if (k < 0.97) this.bar(v.x * T, v.y * T - 17 - lift, 9, k);
    }]); }
    for (const b of w.buildings) if (b.type === 'stable' && b.built) w.horsesOf(b).filter((h) => h.in).forEach((h, i) => list.push([(b.y + b.h) * T + 1 - (i >> 2) * 0.5, () => this.horse(h, b.x * T + 11 + (i % 4) * 9 + (i >> 2) * 3, (b.y + b.h) * T - 3 - (i >> 2) * 6, 0, (h.id + i) % 3 ? 1 : -1)]));
    for (const h of w.horses) if (!h.up && !h.in) list.push([h.y * T, () => this.horse(h, h.x * T, h.y * T + 6, h.moving ? Math.floor(time * 9 + h.id) % 2 : 0, h.face)]);
    for (const a of w.wild) list.push([a.y * T, () => {
      const s = marked(beastSprite(a.type === 'dog' ? a.breed : a.type === 'horse' ? `horse${a.coat ?? a.id % 4}` : a.type, a.moving ? Math.floor(time * 6 + a.id) % 2 : 0), w, a, a.type), X = a.x * T, Y = a.y * T + 5;
      g.fillStyle = '#0004'; g.fillRect(X - s.width / 2 + 2, Y - 1, s.width - 4, 2);
      if (a.dead) { g.save(); g.translate(X, Y); g.scale(1, -1); g.drawImage(s, -s.width / 2, 0); g.restore(); return; }
      this.flip(s, X, Y, a.face);
      if (a.mark || a.calm > 0) {
        const y = Y - s.height - 5 + Math.sin(time * 3 + a.id), hunt = a.mark === 'hunt';
        g.fillStyle = hunt ? '#e2604f' : '#f08aa0';
        if (hunt) { g.fillRect(X - 0.5, y - 3, 1, 6); g.fillRect(X - 3, y - 0.5, 6, 1); } else { g.fillRect(X - 2.5, y - 2, 2, 2); g.fillRect(X + 0.5, y - 2, 2, 2); g.fillRect(X - 2.5, y - 1, 5, 1.5); g.fillRect(X - 1.5, y + 0.5, 3, 1); g.fillRect(X - 0.5, y + 1.5, 1, 1); }
        if (a.calm > 0 && !a.tame) this.bar(X, y + 4, 10, a.calm / WILD[a.type].calm);
      }
    }]);
    for (const o of w.dogs) list.push([o.y * T, () => {
      const s = marked(beastSprite(o.breed, o.moving || o.biting ? Math.floor(time * (o.biting ? 12 : 9) + o.id) % 2 : 0), w, o, 'dog'), X = o.x * T, Y = o.y * T + 5;
      g.fillStyle = '#0004'; g.fillRect(X - s.width / 2 + 2, Y - 1, s.width - 4, 2);
      this.flip(s, X + (o.biting ? Math.sin(time * 14) * 1.5 : 0), Y, o.face);
      if (o.hp < o.maxHp * 0.97) this.bar(X, Y - s.height - 3, 10, o.hp / o.maxHp);
    }]);
    for (const wl of w.wolves ?? []) if (wl.hp > 0) list.push([wl.y * T, () => {
      const X = wl.x * T, Y = wl.y * T + 5, bob = Math.sin(time * 11 + wl.id) * 1;
      g.fillStyle = '#0004'; g.fillRect(X - 5, Y - 1, 10, 2);
      g.fillStyle = '#6f7782'; g.fillRect(X - 5, Y - 6 + bob, 10, 4);
      g.fillStyle = '#9aa3b0'; g.fillRect(X - 4, Y - 6 + bob, 8, 2);
      g.fillStyle = '#4e5560'; g.fillRect(X + (wl.face > 0 ? 3 : -6), Y - 8 + bob, 3, 3);
      g.fillStyle = '#ffd04d'; g.fillRect(X + (wl.face > 0 ? 4 : -5), Y - 7 + bob, 1, 1);
      g.fillStyle = '#4e5560'; g.fillRect(X - 4, Y - 2, 2, 2); g.fillRect(X + 2, Y - 2, 2, 2);
      if (wl.hp < wl.maxHp) this.bar(X, Y - 11, 10, wl.hp / wl.maxHp);
    }]);
    this.gait.tidy(); this.scenes(list, time); this.saga(list, time); this.cars(list, time);
    for (const e of w.enemies) list.push([e.y * T + (e.home ? 24 : 0), () => {
      const big = e.type === 'warden', s = sprite(e.type, { step: Math.floor(time * (big ? 3 : e.attacking ? 9 : 6) + e.id) % 2 }), o = big ? 0 : ((e.id * 7) % 7) - 3, hop = e.type === 'wing' ? 7 + Math.sin(time * 5 + e.id) * 2.5 : e.type === 'shade' ? 2 + Math.sin(time * 3 + e.id) * 2 : e.attacking && !big ? Math.abs(Math.sin(time * 14 + e.id)) * 2 : 0;
      if (e.type === 'herald') { g.globalAlpha = 0.16; g.fillStyle = '#ff4a68'; g.beginPath(); g.ellipse(e.x * T + o, e.y * T + 5, 42, 26, 0, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (!e.home && w.adapt?.active && MUTATIONS[w.adapt.active]) { g.globalAlpha = 0.45; g.strokeStyle = MUTATIONS[w.adapt.active].color; g.lineWidth = 1.2; g.beginPath(); g.ellipse(e.x * T + o, e.y * T + 5, s.width / 2 + 1, big ? 6 : 3.5, 0, 0, 7); g.stroke(); g.globalAlpha = 1; }
      if (!w.visible(e)) g.globalAlpha = 0.3;
      else if (e.type === 'burrower' && ['wall', 'rampart', 'gate'].includes(w.buildingAt(Math.floor(e.x), Math.floor(e.y))?.type)) g.globalAlpha = 0.4;
      g.fillStyle = '#0005'; g.beginPath(); g.ellipse(e.x * T + o, e.y * T + 5, s.width / 2 - 1, big ? 5 : 2.5, 0, 0, 7); g.fill();
      this.flip(s, e.x * T + o, e.y * T + 6 - hop, e.face);
      g.globalAlpha = 1;
      if (e.burn > 0) for (let q = 0; q < 4; q++) { const k = (time * 2.4 + q * 0.27 + e.id * 0.13) % 1; g.globalAlpha = 1 - k; g.fillStyle = k < 0.4 ? '#ffe08a' : '#f0702a'; g.fillRect(e.x * T + o - 4 + q * 2.6, e.y * T - 1 - k * 11, 2, 3); g.globalAlpha = 1; } // yanıyor
      if (e.slow > 0) { g.fillStyle = '#bfe6f5'; for (const q of [-4, 0, 3]) g.fillRect(e.x * T + o + q, e.y * T + 4 + (q & 1), 2, 2); } // yavaşlamış
      if (e.hp < e.maxHp || big) this.bar(e.x * T + o, e.y * T - s.height + 3, big ? 34 : 10, e.hp / e.maxHp);
    }]);
    list.sort((a, b) => a[0] - b[0]);
    for (const [, draw] of list) draw();

    this.machines(time); this.feats(time);
    this.effects(dt, false);
    this.smoke(time);
    this.life(time);
    this.drawFog();
    this.weather(time);
    this.mood(ox, oy, z);
    this.darkness(dt, time, z, ox, oy);
    this.glows(time);
    this.fireflies(time);
    this.effects(0, true);
    this.overlay(view, time);
    if (view.layer === 'names') this.labels(z); this.wardLabels(z, view.layer === 'names' || view.wards);
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.end?.();
  }
  /** Açık suda kayan ışıltılar; yalnızca görünen kareler. */
  waves(time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(), dry = (x, y) => x >= 0 && y >= 0 && x < N && y < N && w.terrain[y * N + x] !== WATER;
    g.fillStyle = '#d6f0f0';
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) if (w.terrain[y * N + x] === WATER) {
      for (const s of w.surges) { const q = s.k - w.stream[y * N + x] + 1; if (w.stream[y * N + x] && q > -1.5 && q < 7) { g.globalAlpha = q < 1 ? 0.78 : 0.6 * (1 - q / 7); g.fillStyle = q < 1 ? '#f4fbfb' : '#9fd9de'; g.fillRect(x * T, y * T, T, T); if (q < 3 && !this.calm) { g.fillStyle = '#ffffff'; for (let n = 0; n < 5; n++) g.fillRect(x * T + hash(x, y, 60 + n) * 14, y * T + hash(y, x, 70 + n) * 14 - Math.abs(Math.sin(time * 14 + n)) * 5, 3, 2); } g.fillStyle = '#d6f0f0'; } }
      if (w.stream[y * N + x]) { if (!this.calm && !w.ice?.[y * N + x]) this.current(x, y, y * N + x, time); continue; }
      const h = hash(x, y, 31), f = 0.5 + 0.5 * Math.sin(time * 1.3 + (x + y) * 0.7); // kıyıya vuran köpük
      g.globalAlpha = 0.55 * f;
      if (dry(x, y - 1)) g.fillRect(x * T + 2 + h * 5, y * T + 6 - f * 2, 8, 1);
      if (dry(x, y + 1)) g.fillRect(x * T + 2 + h * 5, y * T + 9 + f * 2, 8, 1);
      if (dry(x - 1, y)) g.fillRect(x * T + 6 - f * 2, y * T + 2 + h * 5, 1, 8);
      if (dry(x + 1, y)) g.fillRect(x * T + 9 + f * 2, y * T + 2 + h * 5, 1, 8);
      if (h > 0.4) continue;
      const a = Math.sin(time * 0.9 + h * 60);
      if (a > 0.2) { g.globalAlpha = (a - 0.2) * 0.45; g.fillRect(x * T + 2 + a * 4, y * T + 4 + h * 24, 6, 1); }
    }
    g.globalAlpha = 1;
  }
  /** Kışın kar ve tipi, fırtınada sağanak, baharda çiçek ve polen, gece kayan yıldız. */
  weather(time) {
    const w = this.world, id = w.season.id, sky = w.sky;
    if (this.calm) return;
    const g = this.g, vw = innerWidth / this.px * T, vh = innerHeight / this.px * T, X = this.cam.x * T - vw / 2, Y = this.cam.y * T - vh / 2, m = (v, n) => ((v % n) + n) % n;
    const wv = w.windVec ?? { dx: 0.6, dy: 0.2 };
    if (this.night > 0.45 && w.has('observatory')) { // kayan yıldız
      const st = (time * 0.11) % 1;
      if (st < 0.08) {
        const k = st / 0.08, sx = X + vw * (0.2 + 0.5 * k), sy = Y + vh * (0.12 + 0.25 * k);
        g.strokeStyle = '#fff8d8'; g.lineWidth = 1.5; g.globalAlpha = (1 - k) * this.night;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo(sx - 24, sy - 12); g.stroke(); g.globalAlpha = 1;
      }
    }
    if (sky === 'tempest') {
      g.strokeStyle = '#bfdcf0'; g.lineWidth = 1; g.globalAlpha = 0.55;
      g.beginPath();
      for (let i = 0; i < 160; i++) {
        const px = X + m(hash(i, 11) * vw + time * (110 * wv.dx + 45) - X, vw), py = Y + m(hash(i, 12) * vh + time * 210 - Y, vh);
        g.moveTo(px, py); g.lineTo(px + wv.dx * 5 + 2, py + 9);
      }
      g.stroke(); g.globalAlpha = 1;
      return;
    }
    if (sky === 'bloomwind') {
      for (let i = 0; i < 55; i++) {
        const px = m(hash(i, 21) * vw + time * (26 * wv.dx + 12) + Math.sin(time + i) * 10 - X, vw), py = m(hash(i, 22) * vh + time * 8 + Math.cos(time * 0.8 + i) * 8 - Y, vh);
        g.fillStyle = i % 2 ? '#ffe680' : '#ffd0e0'; g.globalAlpha = 0.8;
        g.fillRect(X + px, Y + py, 1.8, 1.8);
      }
      g.globalAlpha = 1;
      return;
    }
    if (id === 'summer') return;
    const snow = id === 'winter', gale = sky === 'blizzard';
    for (let i = 0; i < (gale ? 280 : snow ? 170 : id === 'autumn' ? 30 : 16); i++) {
      const s = (gale ? 34 : snow ? 14 : 9) + hash(i, 3) * (gale ? 26 : 14);
      const px = m(hash(i, 1) * vw + Math.sin(time * 0.8 + i) * 9 + time * (gale ? 65 * wv.dx + 35 : 8 * wv.dx + 4) - X, vw), py = m(hash(i, 2) * vh + time * s - Y, vh);
      g.fillStyle = snow ? '#f3f8fa' : id === 'spring' ? (i % 2 ? '#f7c4d6' : '#ffe6ee') : i % 2 ? '#c8652b' : '#d9a441'; g.globalAlpha = gale ? 0.88 : 0.75;
      g.fillRect(X + px, Y + py, gale ? 2.2 : snow ? 1.2 : 2, snow ? 1.2 : 1.4);
    }
    g.globalAlpha = 1;
  }
  drawLayer(id, time) {
    if (this.layerId !== id || Math.abs(time - this.layerT) > (N > 384 ? 2.5 : 0.5)) { // yarım saniyede bir hesapla
      this.layerId = id; this.layerT = time;
      const c = (this.layerCanvas ??= Object.assign(document.createElement('canvas'), { width: N, height: N })), img = new ImageData(N, N), v = this.world.layer(id), L = LAYERS[id];
      for (let i = 0; i < N * N; i++) if (v[i]) { const k = v[i] < 0 ? L.bad : L.good, D = img.data, q = i * 4; D[q] = k[0]; D[q + 1] = k[1]; D[q + 2] = k[2]; D[q + 3] = 45 + Math.abs(v[i]) * 120; }
      c.getContext('2d').putImageData(img, 0, 0); touch(c);
    }
    this.g.drawImage(this.layerCanvas, 0, 0, N * T, N * T);
  }
  /** Mezarlık yokken ölenler oldukları yere gömülür. */
  drawGraves(selected) {
    const { g, world: w } = this, yard = w.buildings.some((b) => b.type === 'graveyard' && b.built);
    const stone = (x, y) => { const X = Math.round(x * T), Y = Math.round(y * T) + 5, p = (c, a, b, m, n) => { g.fillStyle = c; g.fillRect(X + a, Y + b, m, n); }; p('#0004', -5, -1, 11, 2); p('#4a4640', -4, -9, 8, 9); p('#4a4640', -3, -10, 6, 1); p('#a39d91', -3, -8, 6, 7); p('#c9c4b6', -3, -9, 6, 1); p('#6f6b64', -1, -7, 2, 5); p('#6f6b64', -2, -6, 4, 1); };
    if (!yard) for (const q of w.graves) if (q.x !== undefined && !w.bmap[Math.floor(q.y) * N + Math.floor(q.x)]) stone(q.x, q.y);
    const q = selected && w.graveOf(selected);
    if (!q || q.x === undefined) return;
    if (!yard) stone(q.x, q.y);
    g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.beginPath(); g.ellipse(q.x * T, q.y * T + (yard ? 0 : 3), yard ? 20 : 9, yard ? 16 : 6, 0, 0, 7); g.stroke();
  }
  drawPlans(selected) {
    const g = this.g, w = this.world;
    for (const p of w.plans) {
      const s = sprite(p.type, { mat: p.mat }), X = p.x * T, Y = p.y * T, W = p.w * T, H = p.h * T, c = w.canPlace(p.type, p.x, p.y, p.mat), wait = !c.ok && !c.poor;
      g.globalAlpha = 0.45; g.drawImage(s, X, Y + H - s.height);
      g.globalAlpha = 0.25; g.fillStyle = wait ? '#e8a03f' : '#6fb7e8'; g.fillRect(X, Y, W, H);
      g.globalAlpha = 1; g.strokeStyle = p === selected ? '#ffe2a8' : wait ? '#e8a03f' : '#8fcaf0'; g.lineWidth = 1; g.setLineDash([3, 2]); g.strokeRect(X + 0.5, Y + 0.5, W - 1, H - 1); g.setLineDash([]);
    }
  }
  person(v, step, act = null, view = 's') {
    const w = this.world; return villagerSprite(lookOf(v), { trade: w.tradeLook(v), pose: act ? act.pose : step, carry: v.carry?.res, old: w.isElder(v), cold: w.season.id === 'winter', view: act ? 's' : view, ...w.toolLook(v) });
  }
  /** Tarlada çalışan çiftçi: Saban biliniyorsa karık açar (yakında ağıl varsa kendi ineğiyle), bilinmiyorsa çapayla sırayı işler. Çizdiyse true. */
  plough(v, time) {
    const w = this.world, j = v.job, b = j?.kind === 'food' && w.byId.get(j.id); if (!b || b.type !== 'farm' || !b.built || this.world.season.id === 'winter' && b.grain !== 'barley') return false;
    const g = this.g, mates = w.villagers.filter((o) => o.working && o.job?.id === b.id), at = mates.indexOf(v), full = w.gatherOf('food', 'farm', b).workTime, k = Math.max(0, Math.min(1, (j.t ?? 0) / full));
    const key = `${b.id}:${at}`; let r = this.rows.get(key); if (!r) this.rows.set(key, (r = { n: (b.id + at * 3) % 6, k: 0 })); if (k < r.k - 0.3) r.n = (r.n + 1) % 6; r.k = k;
    const X = b.x * T, Y = b.y * T + 10 + r.n * 6, ox = this.oxOf(b), drag = mates.some((o) => w.gradeOf(o, 'share') > 0) && (at === 0 || !ox), right = r.n % 2 === 0, dir = right ? 1 : -1;
    if (drag && at > 0) return true; // ikinci çiftçi ineksiz sabanı çekiyor, ilkiyle birlikte çizilir
    const f = drag ? furrowAt(k) : { at: k, strain: false, lift: false }, len = drag ? 17 : 38, x0 = right ? X + 5 : X + 43, px = x0 + dir * f.at * len, s = this.person(v, drag && !this.calm ? Math.floor(f.at * 12) % 4 : 0, drag ? null : workPose({ ...v, job: null }, 'food'));
    g.fillStyle = '#3f2918'; if (f.at > 0) g.fillRect(Math.min(x0, px), Y - 1, Math.abs(px - x0), 3); g.fillStyle = '#8f673c'; if (f.at > 0) g.fillRect(Math.min(x0, px), Y - 2, Math.abs(px - x0), 1);
    g.fillStyle = '#0004'; g.fillRect(px - 5, Y + 1, 10, 2); this.flip(s, px, Y + 2, dir);
    if (!drag) return true;
    const sx = px + dir * 9, hx = px + dir * 21, lean = f.strain ? 1 : 0; g.fillStyle = '#6a4a2c'; g.fillRect(Math.min(px + dir * 3, sx), Y - 6, 7, 2); g.fillRect(sx - 1, Y - 6, 2, 6); g.fillStyle = '#c3c9cf'; if (!f.lift) g.fillRect(sx, Y - 1, dir * 4, 3); else g.fillRect(sx, Y - 3, dir * 4, 2);
    g.fillStyle = '#4a3a2a'; g.fillRect(Math.min(sx, hx - dir * 6), Y - 5 + (f.strain ? 0 : 1), Math.abs(hx - dir * 6 - sx), 1);
    if (ox) { (this.oxBusy ??= new Map()).set(ox, time); const c = marked(sprite('cow'), w, ox, 'cow'); g.fillStyle = '#0004'; g.fillRect(hx - 8, Y + 1, 16, 2); this.flip(c, hx + dir * lean, Y + 3 - (Math.floor(f.at * 16) % 2), dir); }
    else { const o = mates[1]; if (o) { g.fillStyle = '#0004'; g.fillRect(hx - 5, Y + 1, 10, 2); this.flip(this.person(o, this.calm ? 0 : Math.floor(f.at * 12 + 2) % 4), hx + dir * lean, Y + 3, dir); } }
    if (!f.lift && !this.calm) { g.fillStyle = '#a87e4c'; const q = (f.at * 10) % 1; g.fillRect(sx - dir * 2, Y - 2 - Math.sin(q * 3.1) * 4, 2, 2); }
    return true;
  }
  /** Tarlaya en yakın ağılın ineği: gündüz sabanı o çeker. Ağılda bir eksik çizilir. */
  oxOf(b) {
    const w = this.world; if (!w.knows('plough')) return null; if (this.oxDay !== `${w.day}${w.buildings.length}`) { this.oxDay = `${w.day}${w.buildings.length}`; this.oxen = new Map(); const used = new Map(); for (const f of w.buildings) if (f.type === 'farm' && f.built) { const pen = w.buildings.find((q) => q.type === 'pen' && q.built && q.animal === 'cow' && Math.hypot(q.x - f.x, q.y - f.y) < 14 && (used.get(q.id) ?? 0) < Math.min(q.herd ?? 0, w.flockOf(q).length)); if (pen) { const n = used.get(pen.id) ?? 0; used.set(pen.id, n + 1); this.oxen.set(f.id, { pen: pen.id, cow: w.flockOf(pen)[n] }); } } }
    return this.oxen.get(b.id)?.cow ?? null;
  }
  horse(h, x, y, step, face) {
    const g = this.g, s = marked(beastSprite(`horse${h.coat}${h.rider ? 'e' : ''}`, step), this.world, h, 'horse'), k = this.world.isFoal(h) ? 0.65 : 1;
    g.fillStyle = '#0004'; g.fillRect(x - 10 * k, y - 1, 20 * k, 2);
    g.save(); g.translate(x, y); g.scale(face === -1 ? -k : k, k); g.drawImage(s, -s.width / 2, -s.height); g.restore();
  }
  /** Binicinin üst gövdesi eyerde, bacağı atın yanında. */
  rider(s, x, y, face) {
    const g = this.g;
    g.save(); g.translate(Math.round(x), y); if (face === -1) g.scale(-1, 1);
    g.drawImage(s, 0, 0, s.width, 17, -s.width / 2 - 1, -29, s.width, 17);
    g.fillStyle = '#5a4632'; g.fillRect(-2, -13, 3, 6); g.fillStyle = '#2e2118'; g.fillRect(-2, -8, 5, 2);
    g.restore();
  }
  flip(s, x, y, face) {
    const g = this.g;
    if (face === -1) { g.save(); g.translate(x, 0); g.scale(-1, 1); g.drawImage(s, -s.width / 2, y - s.height); g.restore(); }
    else g.drawImage(s, x - s.width / 2, y - s.height);
  }
  bar(x, y, w, k) {
    const g = this.g;
    g.fillStyle = '#0009'; g.fillRect(x - w / 2 - 0.5, y - 0.5, w + 1, 2.5);
    g.fillStyle = k > 0.5 ? '#a7c765' : k > 0.25 ? '#e8a03f' : '#e2604f'; g.fillRect(x - w / 2, y, w * Math.max(0, k), 1.5);
  }
  spanArt(type, x, y) { return type === 'deck' ? type : this.world.runsDown(x, y) ? type : `${type}V`; }
  /** Su çarkı: nehre bakan yanda, akışa göre döner. */
  wheel(b, time) {
    const g = this.g, w = this.world, near = (x, y) => w.streamAt(x, y) >= 0, X = b.x * T, Y = b.y * T;
    const right = near(b.x + 2, b.y) || near(b.x + 2, b.y + 1), left = near(b.x - 1, b.y) || near(b.x - 1, b.y + 1), up = near(b.x, b.y - 1) || near(b.x + 1, b.y - 1);
    const cx = right ? X + 35 : left ? X - 3 : X + 16, cy = right || left ? Y + 20 : up ? Y - 2 : Y + 34, turn = (this.spin = (this.spin ?? 0)) + (this.calm ? 0 : time * (0.4 + 1.6 * w.millPower(b)));
    g.save(); g.translate(cx, cy); g.fillStyle = '#0b1f2a55'; g.fillRect(-9, 8, 18, 3); g.rotate(turn);
    g.strokeStyle = '#4a3421'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 8.5, 0, 7); g.stroke(); g.strokeStyle = '#a97b47'; g.lineWidth = 1.4; g.beginPath(); g.arc(0, 0, 8.5, 0, 7); g.stroke();
    for (let k = 0; k < 8; k++) { g.rotate(Math.PI / 4); g.fillStyle = '#7a5632'; g.fillRect(0, -0.7, 9, 1.4); g.fillStyle = '#c09a62'; g.fillRect(8, -2.5, 3, 5); }
    g.fillStyle = '#e2c05a'; g.fillRect(-1.5, -1.5, 3, 3); g.restore();
  }
  /** Barajın kapağı açıkken aşağı dökülen köpük ve doluluk çubuğu. */
  sluice(b, time) {
    const g = this.g, w = this.world, X = b.x * T, Y = b.y * T, p = w.river.path, k = w.damRow(b), n = p[Math.min(p.length - 1, k + 2)], dx = (n % N) - b.x, dy = ((n / N) | 0) - b.y, down = Math.abs(dy) >= Math.abs(dx), s = Math.sign(down ? dy : dx) || 1;
    if (b.open && b.level > 5) for (let i = 0; i < 9; i++) { const q = this.calm ? i / 9 : (time * 1.6 + i / 9) % 1, o = 13 + ((i * 5) % 7), m = (s > 0 ? 30 : 2) + s * q * 16; g.globalAlpha = 0.85 * (1 - q); g.fillStyle = i % 3 ? '#e6f6f7' : '#9fd4da'; if (down) g.fillRect(X + o, Y + m, 2, 3); else g.fillRect(X + m, Y + o, 3, 2); }
    g.globalAlpha = 1; g.fillStyle = '#17130f'; g.fillRect(X + 26, Y + 7, 4, 14); g.fillStyle = '#5fc3d8'; const h = Math.round((12 * (b.level ?? 0)) / 100); g.fillRect(X + 27, Y + 20 - h, 2, h);
  }
  /** Komşu yurtların kulübeleri, ocakları ve halkı. */
  /** Raylar ve seçili hattın yolu. Ray döşendikçe uzar. */
  tracks(view, time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(2), at = (i) => [(i % N) * T + 8, ((i / N) | 0) * T + 8], on = (i) => i % N >= x0 && i % N <= x1 && i / N >= y0 && i / N <= y1 + 1;
    const sleepers = [], rails = [], planks = [], ghosts = [];
    for (const l of w.lines) if (VEHICLES[l.kind].rail && !VEHICLES[l.kind].under) for (let k = 0; k < Math.floor(l.laid) - 1; k++) { const p = l.path[k]; if (!on(p)) continue; const [a, b] = at(p), [c, d] = at(l.path[k + 1]), n = Math.hypot(c - a, d - b), u = (c - a) / n, v = (d - b) / n; for (const f of [0.25, 0.75]) { const x = a + (c - a) * f, y = b + (d - b) * f; sleepers.push([x - v * 5.5, y + u * 5.5, x + v * 5.5, y - u * 5.5]); } for (const s of [-3.5, 3.5]) rails.push([a - v * s, b + u * s, c - v * s, d + u * s]); }
    for (const b of w.buildings) if (b.track) for (let k = 0; k < b.track.path.length - 1; k++) { const p = b.track.path[k]; if (!on(p)) continue; const [a, e] = at(p), [c, d] = at(b.track.path[k + 1]), n = Math.hypot(c - a, d - e), u = (c - a) / n, v = (d - e) / n, live = k < b.track.laid - 1; if (!live) { ghosts.push([a, e, c, d]); continue; } for (const f of [0.25, 0.75]) { const x = a + (c - a) * f, y = e + (d - e) * f; sleepers.push([x - v * 4.5, y + u * 4.5, x + v * 4.5, y - u * 4.5]); } for (const s of [-2.5, 2.5]) (b.track.kind > 1 ? rails : planks).push([a - v * s, e + u * s, c - v * s, d + u * s]); }
    for (const [set, c, k] of [[ghosts, '#e8dcc080', 1], [sleepers, '#5b4028', 2.5], [planks, '#b98350', 1.5], [rails, '#2a2622', 2], [rails, '#b4bcc2', 1]]) if (set.length) { g.strokeStyle = c; g.lineWidth = k; for (const [a, b, x, y] of set) { g.beginPath(); g.moveTo(a, b); g.lineTo(x, y); g.stroke(); } }
    const trace = (path, c) => { g.strokeStyle = c; g.lineWidth = 2; g.setLineDash([5, 4]); g.lineDashOffset = this.calm ? 0 : -time * 10; for (let k = 0; k + 1 < path.length; k++) if (on(path[k])) { g.beginPath(); g.moveTo(...at(path[k])); g.lineTo(...at(path[k + 1])); g.stroke(); } g.setLineDash([]); };
    const b = view.selected?.building; if (b?.type === 'stop') for (const l of w.linesOf(b)) trace(l.path, '#ffe2a8'); if (view.tool?.kind === 'link' && view.tool.check?.path) trace(view.tool.check.path, view.tool.check.ok ? '#a7e065' : '#e2604f');
  }
  /** Araçlar: at arabası, buharlı katar ve arkasındaki vagonlar, tramvay ile direkleri. */
  cars(list, time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(4), seen = (o) => o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1, lit = this.night > 0.12;
    const put = (l, at, name, hop) => { const c = w.carAt({ ...l, at }); if (!seen(c)) return; list.push([c.y * T + 1, () => { const up = Math.abs(c.dy) > Math.abs(c.dx), s = sprite(up ? { steam: 'steamV', tram: 'tramV', cart: 'cartV', lorry: 'lorryV' }[name] ?? 'wagonV' : name, { lit }), X = c.x * T, Y = c.y * T + 6 - hop; g.fillStyle = '#0004'; g.fillRect(X - s.width / 2 + 2, Y - 1, s.width - 4, 3); this.flip(s, X, Y, c.dx < 0 ? -1 : 1);
      if (name === 'steam' && !l.hurt && l.wait <= 0 && !this.calm) for (let i = 0; i < 4; i++) { const k = (time * 0.7 + i / 4) % 1; g.globalAlpha = 0.45 * (1 - k); g.fillStyle = '#e4e6e6'; g.beginPath(); g.arc(X + (up ? 0 : 7 * Math.sign(c.dx || 1)) - k * 14 * Math.sign(c.dx), Y - s.height - k * 16, 2 + k * 5, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (l.hurt > 0) this.bar(X, Y - s.height - 4, 16, 1 - l.hurt / 45); else if (l.hp < 59) this.bar(X, Y - s.height - 4, 16, l.hp / 60); }]); };
    for (const l of w.lines) {
      const v = VEHICLES[l.kind]; if (v.under) continue; if (v.power) { let last = null; for (let k = 2; k < Math.min(l.laid, l.path.length); k += 5) { const p = l.path[k], o = { x: (p % N) + 0.5, y: ((p / N) | 0) + 0.5 }, near = seen(o) || (last && seen(last)), a = last; last = o; if (!near) continue; list.push([o.y * T - 6, () => { const s = sprite('wirepost'); g.drawImage(s, o.x * T + 6, o.y * T - s.height + 2); if (a) { g.strokeStyle = '#2a2622b0'; g.lineWidth = 0.8; g.beginPath(); g.moveTo(a.x * T + 10, a.y * T - 28); g.lineTo(o.x * T + 10, o.y * T - 28); g.stroke(); } }]); } }
      if (v.rail && l.laid < l.path.length) continue; const go = l.wait <= 0 && !l.hurt && !this.calm ? Math.abs(Math.sin(time * 9)) * 0.7 : 0;
      put(l, l.at, l.kind, l.kind === 'cart' ? go : 0); if (l.kind === 'steam') { const back = l.dir; for (const [n, name] of [[2.3, 'truck'], [4.3, 'coach']]) { const at = l.at - back * n; if (at >= 0 && at <= l.path.length - 1) put(l, at, name, 0); } }
    }
  }
  /** Kervanlar, göçebeler, taş bekçiler, ışınlanma taşları, izler ve kalkanlar. */
  saga(list, time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(5), seen = (o) => o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1, cold = w.season.id === 'winter', shade = (x, y, r) => { g.fillStyle = '#0004'; g.beginPath(); g.ellipse(x, y, r, r / 3, 0, 0, 7); g.fill(); };
    for (const c of w.pol?.caravans ?? []) if (seen(c)) list.push([c.y * T, () => { const s = sprite('cart', { step: c.path?.length ? Math.floor(time * 6 + c.id) % 2 : 0 }), X = c.x * T, Y = c.y * T + 6; shade(X, Y, 15); this.flip(s, X, Y, c.face); g.fillStyle = TRIBES[c.ally]?.color ?? '#e2c05a'; g.fillRect(X - 3, Y - s.height - 4, 6, 4); }]);
    this.trek(list, time, seen, shade);
    for (const o of w.golems ?? []) if (seen(o)) list.push([o.y * T, () => {
      const X = o.x * T, Y = o.y * T + 6, step = o.path?.length ? Math.floor(time * 6 + o.id) % 2 : 0; shade(X, Y, o.ally ? 5 : 9); const s = o.ally ? villagerSprite(lookOf({ ...o, folk: o.ally, genes: o.genes }), { trade: 'guard', pose: step, cold }) : sprite('golem', { step }); this.flip(s, X, Y, o.face); if (o.hp < o.maxHp) this.bar(X, Y - s.height - 4, 14, o.hp / o.maxHp); }]);
    const q = w.nomads; if (q && seen(q)) { list.push([q.y * T, () => { const s = sprite('wagon'), X = q.x * T + 14, Y = q.y * T + 8; shade(X, Y, 17); g.drawImage(s, X - s.width / 2, Y - s.height); if (this.night > 0.12) this.flame(q.x * T - 6, Y + 2, 5, time); }]); for (let i = 0; i < q.n; i++) list.push([q.y * T + 9 + (i % 2) * 4, () => this.flip(villagerSprite(lookOf({ id: q.look + i * 37, name: 'g' + i, born: 0 }), { trade: null, pose: 0, cold }), q.x * T - 18 + i * 8, q.y * T + 14 + (i % 2) * 4, i % 2 ? 1 : -1)]); }
    for (const p of w.portals ?? []) if (seen(p)) list.push([(p.y + 1) * T, () => { const s = sprite('portal'), X = p.x * T + 8, Y = (p.y + 1) * T; shade(X, Y, 8); g.drawImage(s, X - s.width / 2, Y - s.height); if (w.portals.length > 1) { g.globalAlpha = this.calm ? 0.6 : 0.45 + Math.sin(time * 3) * 0.2; g.fillStyle = '#c9b3ff'; g.fillRect(X - 3, Y - 17, 6, 12); g.globalAlpha = 1; } }]);
    const t = w.lord?.trace; if (t && seen(t)) list.push([t.y * T, () => { g.fillStyle = '#2a1026'; for (const [a, b] of [[0, 2], [5, 6], [1, 11], [9, 1], [11, 9], [15, 4], [-5, 7]]) { g.fillRect(t.x * T + a, t.y * T + b, 3, 2); g.fillRect(t.x * T + a, t.y * T + b - 2, 1, 1); g.fillRect(t.x * T + a + 2, t.y * T + b - 2, 1, 1); } const s = (this.darkIcon ??= symbol('dark')), bob = this.calm ? 0 : Math.sin(time * 3) * 2; g.drawImage(s, t.x * T + 1, t.y * T - 16 + bob, 14, 14); }]);
    for (const o of w.wards ?? []) list.push([1e9, () => { g.strokeStyle = '#a9f0ea'; g.fillStyle = '#a9f0ea18'; g.lineWidth = 1.5; g.globalAlpha = 0.8; g.beginPath(); g.ellipse(o.x * T, o.y * T, o.r * T, o.r * T * 0.85, 0, 0, 7); g.fill(); g.stroke(); g.globalAlpha = 1; }]);
  }
  tribes(list, time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(4), seen = (o) => o.x >= x0 && o.x <= x1 && o.y >= y0 && o.y <= y1, winter = w.season.id === 'winter';
    for (const q of w.camps ?? []) if (q.x > x0 - 8 && q.x < x1 + 8 && q.y > y0 - 8 && q.y < y1 + 8) {
      for (const h of q.huts) list.push([(h.y + 2) * T, () => { const s = sprite(`camp_${q.id}`, { snow: winter, lit: this.night > 0.12 && !q.lost }); if (q.lost) g.globalAlpha = 0.55; g.drawImage(s, h.x * T + 16 - s.width / 2, (h.y + 2) * T - s.height); g.globalAlpha = 1; }]);
      list.push([q.y * T + 8, () => {
        const X = q.x * T + 8, Y = q.y * T + 8, c = TRIBES[q.id].color; g.fillStyle = '#5b4a33'; g.fillRect(X - 8, Y - 3, 16, 8); g.fillStyle = '#8f8a80'; for (let a = 0; a < 8; a++) g.fillRect(X - 2 + Math.round(Math.cos(a * 0.785) * 8), Y + Math.round(Math.sin(a * 0.785) * 4), 4, 3);
        if (!q.lost) this.flame(X, Y + 2, 5, time);
        g.fillStyle = '#6a4a2c'; g.fillRect(X + 13, Y - 26, 2, 30); g.fillStyle = q.lost ? '#4a3a50' : c; const f = this.calm ? 0 : Math.sin(time * 3 + q.x) > 0 ? 1 : 0; g.fillRect(X + 15, Y - 26, 11, 7); g.fillRect(X + 26, Y - 25 + f, 3, 5); g.fillStyle = '#fff5'; g.fillRect(X + 15, Y - 26, 11, 1); g.fillStyle = '#e2c05a'; g.fillRect(X + 13, Y - 28, 2, 2);
      }]);
    }
    if (w.litters) for (const b of w.homes) if (b.trash >= 2 && seen(b)) list.push([(b.y + b.h) * T + 1, () => { for (let k = 0; k < Math.min(3, Math.ceil(b.trash / 4)); k++) g.drawImage(sprite('trash', { snow: winter }), (b.x + b.w) * T - 12 - k * 11, (b.y + b.h) * T - 9 + (k % 2) * 3); }]);
    for (const p of w.tourists) if (!p.hide && seen(p)) list.push([p.y * T, () => {
      const step = p.path?.length && !p.busy ? Math.floor(time * 8 + p.id) % 4 : 0, X = Math.round(p.x * T), Y = p.y * T + 6, c = ['#e2604f', '#5aa9d6', '#f0c04a', '#7fbf6a'][p.id % 4];
      this.flip(villagerSprite(lookOf(p), { pose: step, carry: 'pack', cold: winter }), X, Y, p.face); g.fillStyle = c; g.fillRect(X - 5, Y - 19, 10, 2); g.fillRect(X - 3, Y - 22, 6, 3); g.fillStyle = '#fff6'; g.fillRect(X - 3, Y - 22, 6, 1);
      if (p.busy && !this.calm) { const q = (time * 0.7 + p.id * 0.37) % 1; if (q < 0.12) { g.fillStyle = '#ffffff'; g.fillRect(X + p.face * 5 - 1, Y - 12, 4, 3); } }
    }]);
    if (w.has('airport') && w.phase === 'day' && !this.calm) { const port = w.buildings.find((b) => b.type === 'airport' && b.built), t = w.clock % 60; if (t < 14) list.push([1e9, () => { const s = sprite('plane', { step: Math.floor(time * 20) % 2 }), k = t / 14, X = (port.x + 2.5) * T + (k - 0.5) * 900, Y = (port.y + 1) * T - 20 - Math.abs(k - 0.5) * 260; g.fillStyle = '#0003'; g.fillRect(X - 16, (port.y + 2.4) * T, 32, 4); this.flip(s, X, Y, 1); }]); }
    for (const p of w.kinfolk ?? []) if (!p.hide && seen(p)) list.push([p.y * T, () => {
      const step = p.path?.length ? Math.floor(time * 9 + p.id) % 4 : 0, look = lookOf(p), way = p.way === 'join' || p.way === 'visit';
      this.flip(p.kid ? childSprite(look, step) : villagerSprite(look, { pose: step, carry: way ? 'pack' : null, trade: !way && p.busy ? TRIBES[p.camp].skill === 'gardener' ? 'gardener' : TRIBES[p.camp].skill : null, cold: winter }), p.x * T, p.y * T + 6, p.face);
      if (p.way) { g.fillStyle = TRIBES[p.camp].color; g.fillRect(p.x * T - 2, p.y * T - 24, 4, 4); g.fillStyle = '#fff'; g.fillRect(p.x * T - 1, p.y * T - 23, 1, 1); }
    }]);
  }
  /** Göç kervanı, gece konağı ve bırakılan yurtlar. */
  trek(list, time, seen, shade) {
    const g = this.g, w = this.world, m = w.move;
    for (const q of w.oldHomes ?? []) for (const b of q.b) if (b.built && seen(b)) list.push([(b.y + b.h) * T, () => { const lit = q.folk.length && !q.dark && this.night > 0.12, s = sprite(b.type, { mat: b.mat, snow: this.lookAt(b.x, b.y) === 'winter', season: w.season.id, lit, tone: b.id % 4, age: w.age }); g.globalAlpha = q.folk.length && !q.dark ? 1 : 0.55 + 0.35 * (b.hp / b.maxHp); g.drawImage(s, b.x * T, (b.y + b.h) * T - s.height); g.globalAlpha = 1; }]);
    for (const q of w.oldHomes ?? []) if (seen(q)) list.push([q.y * T + 8, () => { const X = q.x * T + 8, Y = q.y * T + 8; shade(X, Y, 11); for (let i = 0; i < 9; i++) { g.fillStyle = i % 2 ? '#8d8779' : '#a39d8e'; g.fillRect(X + Math.cos(i * 0.7) * 10 - 2, Y + Math.sin(i * 0.7) * 5 - 2, 4, 3); } g.fillStyle = '#2b2622'; g.fillRect(X - 5, Y - 1, 10, 3); if (q.folk.length && !q.dark) this.flame(X, Y, 7, time); }]);
    for (const q of w.sisters) this.yurtLife(q, list, time, seen, shade); for (const e of w.errands) this.errand(e, list, time, seen, shade);
    if (!m) return; const carts = Math.max(1, m.b.length), rows = w.villagers.length;
    for (let k = 0; k < carts; k++) { const p = m.camp ? { ...w.movePoint(m.d), face: k % 2 ? 1 : -1 } : w.movePoint(m.d - rows * 0.75 - 1.5 - k * 2.3); if (m.camp) { const a = (k / carts) * 6.283 + 0.4, r = 4.6 + carts * 0.12; p.x += Math.cos(a) * r; p.y += Math.sin(a) * r * 0.72; } if (!seen(p)) continue;
      list.push([p.y * T, () => { const s = sprite(p.steep ? 'cartV' : 'cart', { step: m.camp || this.calm ? 0 : Math.floor(time * 6 + k) % 2 }), X = p.x * T, Y = p.y * T + 6, b = m.b[k]; shade(X, Y, 15); this.flip(s, X, Y, p.face); if (!b) return; const q = sprite(b.type, { mat: b.mat, season: 'summer', tone: b.id % 4, age: w.age }), f = Math.min(15 / q.width, 15 / q.height); g.drawImage(q, X - (p.steep ? 0 : p.face * 6) - (q.width * f) / 2, Y - (p.steep ? 6 : 11) - q.height * f, q.width * f, q.height * f); }]); }
    if (m.camp) { const p = w.movePoint(m.d); if (seen(p)) list.push([p.y * T, () => { shade(p.x * T, p.y * T + 4, 9); g.fillStyle = '#5b4028'; g.fillRect(p.x * T - 6, p.y * T + 1, 12, 3); this.flame(p.x * T, p.y * T + 2, 9, time); }]); }
  }
  /** Kardeş yurdun halkı: gündüz işine gidip gelir, akşam ateş başında toplanır, gece nöbetçiler durur. Yalnız çizimdir, yerleri saatten hesaplanır. */
  yurtLife(q, list, time, seen, shade) {
    const g = this.g, w = this.world; if (![-9, 0, 9].some((a) => [-9, 0, 9].some((b) => seen({ x: q.x + a, y: q.y + b })))) return; const key = `${q.id}/${w.day}/${q.b.length}/${q.folk.length}`, spots = (this.yurtSpots ??= new Map());
    if (spots.get(q.id)?.key !== key) { // işlerin yeri günde bir aranır
      const find = (t) => { let best = null, bd = 15; w.eachTile(q.x, q.y, 14, (i, x, y) => { const d = Math.hypot(x - q.x, y - q.y); if (w.terrain[i] === t && d < bd && d > 3) { bd = d; best = { x: x + 0.5, y: y + 0.5 }; } }); return best; }, farm = q.b.find((b) => b.type === 'farm' && b.built); spots.set(q.id, { key, food: farm ? { x: farm.x + 1.5, y: farm.y + 1.5 } : { x: q.x + 5, y: q.y + 4 }, wood: find(FOREST), stone: find(STONE), build: q.site && { x: q.site.x + 0.5, y: q.site.y + BUILDINGS[q.site.type].h + 0.4 } });
    }
    const at = spots.get(q.id), roles = new Map(w.sisterRoles(q)), night = w.phase === 'night'; let n = 0;
    for (const v of q.folk) {
      if (v.errand) continue; const k = n++, kid = w.isChild(v), role = v.lent?.kind === 'guard' ? 'guard' : roles.get(v); if (night && role !== 'guard') continue; const a = k * 2.4 + 0.6, fire = { x: q.x + 0.5 + Math.cos(a) * 2.3, y: q.y + 0.9 + Math.sin(a) * 1.7 }; let p = fire, step = 0, act = null, face = Math.cos(a) > 0 ? -1 : 1, carry = null;
      const far = w.phase === 'day' && !kid && role !== 'guard' && at[role]; if (far) { const to = { x: far.x + ((k % 3) - 1) * 0.9, y: far.y + (k % 2) * 0.8 }, t = ((w.clock / 46 + k * 0.37) % 1 + 1) % 1, f = t < 0.2 ? t / 0.2 : t < 0.72 ? 1 : t < 0.92 ? 1 - (t - 0.72) / 0.2 : 0; p = { x: fire.x + (to.x - fire.x) * f, y: fire.y + (to.y - fire.y) * f }; if (f > 0 && f < 1) { step = this.calm ? 0 : Math.floor(time * 9 + k) % 4; face = (to.x < fire.x) === t < 0.5 ? -1 : 1; if (t > 0.7) carry = { res: role === 'build' ? 'wood' : role }; } else if (f === 1) act = workPose({ ...v, job: null, toil: time }, role); }
      else if (kid && w.phase === 'day') { const b = time * 0.5 + k * 2; p = { x: q.x + 0.5 + Math.cos(b) * 3.2, y: q.y + 1.2 + Math.sin(b) * 2.1 }; step = this.calm ? 0 : Math.floor(time * 9 + k) % 4; face = Math.sin(b) > 0 ? -1 : 1; } if (!seen(p)) continue;
      list.push([p.y * T, () => { const X = p.x * T, Y = p.y * T + 6, s = kid ? childSprite(lookOf(v), step) : role === 'guard' ? villagerSprite(lookOf(v), { trade: 'guard', pose: step, cold: w.season.id === 'winter' }) : this.person({ ...v, job: null, carry }, step, act); shade(X, Y, 5); this.flip(s, X, Y, face); }]);
    }
    if (q.site) { const s0 = sprite(q.site.type, {}), b = BUILDINGS[q.site.type], X = q.site.x * T, Y = (q.site.y + b.h) * T; if (seen(q.site)) list.push([Y, () => { g.globalAlpha = 0.35 + 0.4 * Math.min(1, q.site?.k ?? 1); g.drawImage(s0, X, Y - s0.height); g.globalAlpha = 1; }]); }
    if (night && q.raid) for (let i = 0; i < 5; i++) { const b = time * 0.35 + i * 1.257, r = 8 + Math.sin(time * 1.3 + i * 2) * 1.6, p = { x: q.x + 0.5 + Math.cos(b) * r, y: q.y + 0.5 + Math.sin(b) * r * 0.75 }; if (seen(p)) list.push([p.y * T, () => { const X = p.x * T, Y = p.y * T; g.globalAlpha = 0.75; g.fillStyle = '#1a1022'; g.beginPath(); g.ellipse(X, Y, 7, 9, 0, 0, 7); g.fill(); g.fillStyle = '#ff5a7a'; g.fillRect(X - 3, Y - 3, 2, 2); g.fillRect(X + 1, Y - 3, 2, 2); g.globalAlpha = 1; }]); }
  }
  /** Yurtlar arasında yürüyenler: taşıyıcı arabasıyla, yolcular sıra hâlinde; gece ateş yakarlar. */
  errand(e, list, time, seen, shade) {
    const g = this.g, w = this.world, camp = w.camping(e), crew = w.errandCrew(e), walk = crew ? [crew] : e.who, full = Object.values(e.load).some((n) => n > 0), head = w.errandPoint(e); if (!head || !seen(head)) return;
    walk.forEach((v, i) => { const q = w.errandPoint(e, i * 0.8), a = i * 2.4 + 0.5, p = camp ? { x: head.x + Math.cos(a) * 1.5, y: head.y + Math.sin(a) * 1.1, face: Math.cos(a) > 0 ? -1 : 1 } : { ...q, y: q.y + (i % 2) * 0.22 }, step = camp || this.calm ? 0 : Math.floor(time * 9 + i) % 4; list.push([p.y * T, () => { const X = p.x * T, Y = p.y * T + 6; shade(X, Y, 5); this.flip(w.isChild(v) ? childSprite(lookOf(v), step) : villagerSprite(lookOf(v), { trade: e.kind === 'guard' ? 'guard' : null, pose: step, carry: full && i ? 'pack' : null, old: w.isElder(v), cold: w.season.id === 'winter' }), X, Y, p.face); }]); });
    if (full) { const q = w.errandPoint(e, walk.length * 0.8 + 0.7), p = camp ? { x: head.x - 2.4, y: head.y + 0.6, face: 1 } : q; list.push([p.y * T, () => { const s = sprite(p.steep && !camp ? 'cartV' : 'cart', { step: camp || this.calm ? 0 : Math.floor(time * 6) % 2 }); shade(p.x * T, p.y * T + 6, 12); this.flip(s, p.x * T, p.y * T + 6, p.face); }]); }
    if (camp) list.push([head.y * T + 2, () => { const X = head.x * T, Y = head.y * T; g.fillStyle = '#5b4028'; g.fillRect(X - 5, Y + 1, 10, 3); this.flame(X, Y + 2, 6, time); }]); else { g.globalAlpha = 1; list.push([head.y * T + 1, () => { g.fillStyle = '#17130f'; g.fillRect(head.x * T - 1, head.y * T - 27, 1, 9); g.fillStyle = e.us ? '#8fd0ff' : '#ffb45a'; g.fillRect(head.x * T, head.y * T - 27, 6, 4); }]); }
  }
  building(b, time) {
    const g = this.g, X = b.x * T, Y = b.y * T, W = b.w * T, H = b.h * T, season = this.world.lands && this.lookAt(b.x, b.y) === 'winter' ? 'winter' : this.world.season.id, s = sprite(b.type === 'passage' ? (this.world.passRuns(b.x, b.y) ? 'passage' : 'passageV') : this.world.isSpan(b.type) ? this.spanArt(b.type, b.x, b.y) : b.type === 'trap' && b.built && b.hp < b.maxHp * TRAP.wear * 0.99 ? 'sprung' : b.type, { mat: b.mat, snow: season === 'winter', lit: this.night > 0.12, season, tone: b.id % 4, age: this.world.age, lv: b.lv, cls: b.cls, crop: b.grain, rust: b.blight > this.world.day, rich: b.strain ? Math.max(0, Math.min(2, (b.strain.g.crop[0] + b.strain.g.crop[1]) >> 1)) : 0, mask: b.type === 'deck' ? this.world.deckMask(b.x, b.y) : undefined });
    if (!b.built) {
      const st = this.world.stageOf(b), mask = b.type === 'deck' && this.world.deckMask(b.x, b.y), along = mask ? (mask & 5) && !(mask & 10) : b.type === 'dock' ? false : this.world.isSpan(b.type) && !this.world.runsDown(b.x, b.y);
      drawSite(g, b, st, s, costOf(b.type, b.mat), along, this.world.supplied(b));
      if (b.lack) this.bar(X + W / 2, Y + H + 7, W - 4, this.world.supplied(b));
      this.bar(X + W / 2, Y + H + 4, W - 4, b.progress);
      g.fillStyle = '#17130f'; for (const c of st.cuts) g.fillRect(X + 2 + (W - 4) * c, Y + H + 4, 0.5, 1.5); // adım sınırları
      return;
    }
    if (this.open?.has(b.id)) return this.roofless(b, time);
    const jolt = b.hit > 0 && !this.calm ? Math.sin(time * 70) * 0.8 : 0;
    const w3 = WONDERS[b.type] && (b.stage ?? 0) < 3; // eser alttan yukarı yükselir
    if (w3) { const k = 0.2 + 0.8 * ((b.stage ?? 0) + this.world.wonderShare(b)) / 3, h = Math.round(s.height * k); g.drawImage(s, 0, s.height - h, s.width, h, X + jolt, Y + H - h, s.width, h); scaffold(g, X, Y, W, H, h); this.bar(X + W / 2, Y + H + 3, W - 6, this.world.wonderShare(b)); } else g.drawImage(s, X + jolt, Y + H - s.height);
    if (b.type === 'mill') this.wheel(b, time);
    if (b.type === 'dam') this.sluice(b, time);
    if (b.type === 'center') this.flame(X + 24, Y + 28, 9 + b.lv, time);
    if (b.type === 'well' && !this.calm) { g.fillStyle = '#e6fbff'; const t = (time * 2 + b.id) % 1; g.fillRect(X + 7, Y + H - 19 + t * 7, 2, 2); g.fillRect(X + 3 + t * 8, Y + H - 12, 2, 1); }
    if (b.type === 'pen') this.herd(b, time);
    if (b.shelf && this.world.isStore(b)) this.storeYard(b, time); if (b.type === 'center') { this.jug(b, time); this.pot(b, time); }
    if (b.type === 'light' && b.dim) { g.fillStyle = '#2b2622c0'; g.fillRect(X + 5, Y + H - s.height + 3, 6, 8); }
    if (b.type === 'light' && !b.dim && (b.waxed ?? 0) > this.world.now && this.world.res.mana < 0.5) { g.fillStyle = '#ffb845'; g.fillRect(X + 6, Y + H - s.height + 5, 4, 5); g.fillStyle = '#fff3b0'; g.fillRect(X + 7, Y + H - s.height + 4, 2, 3); }
    if (b.up !== undefined) { // iskele
      scaffold(g, X, Y, W, H, s.height * (0.4 + 0.55 * b.up));
      this.bar(X + W / 2, Y + H + 1, W - 4, b.up);
    }
    if (b.fire > 0) { this.flame(X + W * 0.35, Y + H - s.height * 0.62, 4, time + b.id); this.flame(X + W * 0.7, Y + H - s.height * 0.45, 3, time * 1.2 + b.id); g.fillStyle = '#3b3631'; for (let i = 0; i < 4 && !this.calm; i++) { const t = (time * 0.5 + i / 4) % 1; g.globalAlpha = 0.4 * (1 - t); g.fillRect(X + W / 2 + Math.sin(i * 3 + time) * 4, Y + H - s.height * 0.7 - t * 20, 4 + t * 4, 4 + t * 4); } g.globalAlpha = 1; }
    if (b.type === 'moat') { // yalnız dış kenarlara toprak yığını; bitişik hendekler birleşir
      const joined = (x, y) => { const o = this.world.buildingAt(x, y); return o?.type === 'moat' && o.built; };
      if (b.wetMoat) {
        g.fillStyle = '#2b6e8f'; g.fillRect(X + 1, Y + 1, 14, 14);
        g.fillStyle = '#7ed2ea'; const sh = this.calm ? 0 : Math.floor((time * 4 + b.x + b.y) % 5); g.fillRect(X + 3 + sh, Y + 5, 4, 1); g.fillRect(X + 8 - sh * 0.5, Y + 10, 4, 1);
      } else if (b.icedMoat) {
        g.fillStyle = '#9fd3e8'; g.fillRect(X + 1, Y + 1, 14, 14);
        g.fillStyle = '#e8f9ff'; g.fillRect(X + 3, Y + 4, 5, 1); g.fillRect(X + 8, Y + 9, 4, 1);
      } else if (b.tarLit > 0) {
        g.fillStyle = '#4a1b0e'; g.fillRect(X + 1, Y + 1, 14, 14);
        this.flame(X + 5, Y + 10, 3.2, time * 1.4 + b.id);
        this.flame(X + 11, Y + 12, 2.8, time * 1.7 + b.id + 2);
      } else if (b.tarred) {
        g.fillStyle = '#241e1b'; g.fillRect(X + 1, Y + 1, 14, 14);
        g.fillStyle = '#4e423b'; g.fillRect(X + 3, Y + 4, 4, 1); g.fillRect(X + 9, Y + 10, 3, 1);
      }
      g.fillStyle = '#8a7250'; if (!joined(b.x, b.y - 1)) g.fillRect(X, Y, 16, 3); if (!joined(b.x, b.y + 1)) g.fillRect(X, Y + 14, 16, 2); if (!joined(b.x - 1, b.y)) g.fillRect(X, Y, 2, 16); if (!joined(b.x + 1, b.y)) g.fillRect(X + 14, Y, 2, 16);
      return;
    }
    if (b.type === 'spark' && b.dim) { g.fillStyle = '#23202ec0'; g.fillRect(X + 10, Y + H - s.height + 6, 12, 12); }
    if (b.type === 'trap') return;
    if (b.hp < b.maxHp * 0.98) this.bar(X + W / 2, Y + H - s.height - 3, Math.max(12, W - 6), b.hp / b.maxHp);
  }
  /** Çatısı kalkmış bina: oda, eşyalar, içeridekiler ve ocağın ateşi. */
  roofless(b, time) {
    const g = this.g, w = this.world, X = b.x * T, Y = b.y * T - 11, home = BUILDINGS[b.type].housing, night = this.night > 0.12, folk = w.villagers.filter((v) => (v.inside === b.id && !v.ride && !v.tun && !v.away) || (v.working && v.job?.id === b.id)), beds = home || b.type === 'infirmary' || b.type === 'barracks' ? Math.min(b.w > 2 ? 6 : 4, Math.max(2, home ? w.residents(b).length : 4)) : 0;
    g.drawImage(roomArt(b, beds, night, stockOf(w, b)), X, Y); let bed = 0, sit = 0; const list = [];
    for (const v of folk.slice(0, b.w * 4)) {
      const lies = v.inside === b.id && !v.visit && beds && (w.phase === 'night' || v.rest || b.type === 'infirmary') && bed < beds;
      if (lies) { const c = CLOTH[bed % CLOTH.length], [x, y] = bedSeat(b, bed++), kid = w.isChild(v), s = kid ? childSprite(lookOf(v), 0) : villagerSprite(lookOf(v), { old: w.isElder(v) }), up = !this.calm && Math.sin(time * 1.5 + v.id) > 0 ? 1 : 0; if (kid) g.drawImage(s, 0, 0, 13, 9, x - 7, y - 11, 13, 9); else g.drawImage(s, 4, 1, 14, 10, x - 7, y - 12, 14, 10); g.fillStyle = c[2]; g.fillRect(x - 5, y - 4 - up, 10, 5 + up); g.fillStyle = c[0]; g.fillRect(x - 4, y - 4 - up, 8, 4 + up); g.fillStyle = c[1]; g.fillRect(x - 4, y - 4 - up, 8, 1); if (!this.calm) { const k = (time * 0.4 + v.id * 0.3) % 1; g.globalAlpha = 1 - k; g.fillStyle = '#ffffff'; g.fillRect(x + 4 + k * 3, y - 12 - k * 6, 1.5, 1.5); g.globalAlpha = 1; } continue; }
      const { x, y, face, walk } = this.calm ? { x: seat(b, sit)[0], y: seat(b, sit)[1], face: v.id % 2 ? 1 : -1 } : pace(b, v, sit, time), step = walk ? Math.floor(time * 8 + v.id) % 4 : 0, s = w.isChild(v) ? childSprite(lookOf(v), step) : this.person(v, walk ? step : v.working && !this.calm ? (Math.floor(time * 3 + v.id) % 2 ? 'a' : 'b') : 0); sit++; list.push([y, s, x, face, v]);
    }
    for (const [y, s, x, f] of list.sort((m, n) => m[0] - n[0])) { g.fillStyle = '#0004'; g.fillRect(x - 5, y - 1, 10, 2); this.flip(s, x, y, f); }
    if (!this.calm && list.length > 1) { const k = Math.floor(time / 2.5 + b.id), [y, s, x, , v] = list[k % list.length]; if (!v.working && (time / 2.5 + b.id) % 1 < 0.7) { const X = Math.round(x) + 3, Y = Math.round(y - s.height) - 5; g.fillStyle = '#1c130d'; g.fillRect(X - 1, Y - 1, 9, 6); g.fillStyle = '#fbf3e0'; g.fillRect(X, Y, 7, 4); g.fillStyle = '#5b4a3a'; for (let i = 0; i <= Math.floor(time * 3) % 3; i++) g.fillRect(X + 1 + i * 2, Y + 2, 1, 1); } } // laflayanın balonu
    if (folk.length && !this.calm) for (const [x, y] of ovens(b)) { const k = Math.floor(time * 9 + x); g.fillStyle = '#ffb035'; g.fillRect(X + x + 4 + (k % 2), Y + y - 5 - (k % 3 ? 0 : 1), 2, 3); g.fillStyle = '#ffe08a'; g.fillRect(X + x + 5, Y + y - 3, 1, 2); for (let i = 0; i < 2; i++) { const q = (time * 0.5 + i / 2) % 1; g.globalAlpha = 0.4 * (1 - q); g.fillStyle = '#e8ecec'; g.fillRect(X + x + 5 + Math.sin(q * 6 + i) * 2, Y + y - 11 - q * 9, 2, 2); } g.globalAlpha = 1; }
    if (b.hp < b.maxHp * 0.98) this.bar(X + (b.w * T) / 2, Y - 3, Math.max(12, b.w * T - 6), b.hp / b.maxHp);
  }
  /** Deponun önü: dağınıkken saçılmış çuvallar, ayrılmışken renkli levha, varsa fare ve kedi. */
  /** Ortak kazan: aşçı başındayken ve akşam sofrasına dek tüter. */
  pot(b, time) {
    const w = this.world, on = w.villagers.some((v) => v.working && v.job?.act === 'cook'), full = w.commune.cooked === w.day && w.phase !== 'night'; if (!on && !full) return; const g = this.g, X = b.x * T + 2, Y = (b.y + b.h) * T + 4, box = (c, x, y, a, h) => { g.fillStyle = c; g.fillRect(X + x, Y + y, a, h); }, t = this.calm ? 0 : time;
    box('#0003', -1, 0, 16, 2); box('#5b3b24', 0, -16, 1, 16); box('#5b3b24', 13, -16, 1, 16); box('#5b3b24', 0, -16, 14, 1); box('#2a2624', 6, -15, 1, 5); box('#1c130d', 1, -11, 12, 9); box('#4a4540', 2, -10, 10, 7); box('#6a6560', 3, -10, 2, 6); box('#c98a45', 3, -11, 8, 2); box('#f0c98a', 4 + (Math.floor(t * 3) % 5), -11, 2, 1); if (on) { box('#e2571f', 3 + (Math.floor(t * 8) % 2), -3, 3, 3); box('#ffd76a', 7 - (Math.floor(t * 8) % 2), -3, 3, 3); box('#8f6236', 5 + Math.round(Math.sin(t * 4) * 3), -19, 1, 9); }
    for (let i = 0; i < 3; i++) { const k = (t * 0.45 + i / 3) % 1; g.globalAlpha = 0.45 * (1 - k); box('#f2ece0', 5 + Math.sin(k * 6 + i) * 3, -13 - k * 16, 3, 3); } g.globalAlpha = 1;
  }
  /** Ateşin başındaki su küpü: içindeki su kadar dolu görünür, boşsa ağzı karadır. */
  jug(b, time) {
    const g = this.g, w = this.world, X = (b.x + b.w) * T - 13, Y = (b.y + b.h) * T + 3, k = Math.min(1, w.jug / w.jugCap), box = (c, x, y, a, h) => { g.fillStyle = c; g.fillRect(X + x, Y + y, a, h); };
    box('#0003', -1, 0, 13, 2); box('#1c130d', 0, -11, 10, 12); box('#b5673c', 1, -9, 8, 9); box('#d98a58', 2, -9, 2, 8); box('#8c4a28', 8, -8, 1, 7); box('#e8c9a0', 1, -5, 8, 1); box('#1c130d', 1, -13, 8, 3); box(k > 0.08 ? '#4a9cc0' : '#3a2417', 2, -12, 6, 1); if (k > 0.5) box('#b9e6f2', 3 + (this.calm ? 0 : Math.floor(time * 1.5) % 3), -12, 2, 1); box('#6d4b2e', 9, -12, 1, 5); box('#c9965a', 10, -8, 2, 2);
  }
  storeYard(b, time) {
    const g = this.g, w = this.world, X = b.x * T, Y = (b.y + b.h) * T, W = b.w * T, sort = w.sortOf(b), box = (c, x, y, a, h) => { g.fillStyle = c; g.fillRect(X + x, Y + y, a, h); };
    if (sort) { const c = { food: '#f0c04a', build: '#d08a4a', ware: '#9fc0de' }[sort]; box('#1c130d', W - 8, -22, 8, 8); box('#efe6cf', W - 7, -21, 6, 6); box(c, W - 6, -20, 4, 4); }
    if (!w.neat(b) && Object.keys(b.shelf).length) for (const [x, y, c, l] of [[-1, 1, '#a07a48', '#c9a26a'], [6, 4, '#8a6238', '#b98350'], [11, 1, '#a07a48', '#c9a26a']]) { box('#1c130d', x - 1, y - 1, 7, 6); box(c, x, y, 5, 4); box(l, x, y, 5, 1); }
    const sway = this.calm ? 0 : time;
    if (b.cat) { const x = W - 12, y = 6, tail = Math.round(Math.sin(sway * 2)); box('#0003', x - 1, y + 1, 11, 1); box('#1c130d', x - 1, y - 6, 8, 7); box('#1c130d', x + 4, y - 10, 6, 7); box('#1c130d', x - 3, y - 7 + tail, 3, 6); box('#e08a3c', x, y - 5, 6, 5); box('#f6bd7c', x + 1, y - 5, 4, 1); box('#e08a3c', x + 5, y - 8, 4, 4); box('#e08a3c', x + 5, y - 9, 1, 1); box('#e08a3c', x + 8, y - 9, 1, 1); box('#f8e2c4', x + 7, y - 5, 2, 1); box('#22301c', x + 6, y - 7, 1, 1); box('#22301c', x + 8, y - 7, 1, 1); box('#e08a3c', x - 2, y - 6 + tail, 1, 4); }
    for (let i = 0; i < (b.rats ?? 0); i++) { const k = Math.sin(sway * 1.7 + i * 2.1), x = Math.round(4 + i * 8 + k * 5), y = 9 + (i % 2) * 3, f = Math.cos(sway * 1.7 + i * 2.1) > 0; box('#1c130d', x - 1, y - 4, 7, 5); box('#8d8078', x, y - 3, 5, 3); box('#b5a89e', x + 1, y - 3, 3, 1); box('#f0a8a0', x + (f ? -3 : 6), y - 1, 2, 1); box('#1c130d', x + (f ? 4 : 0), y - 2, 1, 1); }
  }
  /** Ağıldaki hayvanlar: birkaç saniyede bir yer değiştirir, arada durup otlar. Geceleri ahırın önünde toplanır. */
  herd(b, time) {
    if (!b.herd) return;
    const s = sprite(b.animal), n = Math.min(b.herd, 14), flock = this.world.flockOf(b), night = this.world.phase === 'night', out = [];
    const spot = (i, k) => (night ? [4 + s.width / 2 + hash(i, b.id, 5) * (40 - s.width), 22 + s.height / 2 + hash(i, b.id, 6) * 8] : [3 + s.width / 2 + ((i * 0.618 + 0.35 * hash(i, b.id, k)) % 1) * (42 - s.width), 17 + s.height / 2 + ((i * 0.38 + 0.4 * hash(i, k, b.id)) % 1) * (28 - s.height)]);
    for (let i = 0; i < n; i++) {
      if (flock[i] && time - (this.oxBusy?.get(flock[i]) ?? -9) < 0.5) continue; // sabanın başında
      const t = (this.calm ? 0 : time) / 5 + hash(i, b.id, 9) * 7, k = Math.floor(t), f = night || this.calm ? 1 : Math.min(1, (t - k) * 2.5), [ax, ay] = spot(i, k), [bx, by] = spot(i, k + 1);
      out.push([ax + (bx - ax) * f, ay + (by - ay) * f + (f < 1 ? Math.abs(Math.sin(time * 9 + i)) * -1 : 0), bx < ax ? -1 : 1, flock[i]]);
    }
    const g = this.g;
    for (const [x, y, face, a] of out.sort((p, q) => p[1] - q[1])) { // iri soy büyük görünür, damızlığın boynunda sarı kurdele var
      const k = a ? Math.max(0.85, Math.min(1.35, 1 + 0.06 * (a.g.meat[0] + a.g.meat[1]))) * markSize(this.world, a, b.animal) : 1, X = b.x * T + x, Y = b.y * T + y + s.height / 2;
      g.save(); g.translate(X, Y); g.scale(face * k, k); g.drawImage(a ? marked(s, this.world, a, b.animal) : s, -s.width / 2, -s.height); if (a?.keep) { g.fillStyle = '#ffd257'; g.fillRect(s.width / 2 - 5, -s.height + 3, 2, 3); } g.restore();
    }
  }
  /** Enerjisi eksik makinenin üstünde şimşek: kırmızı durdu, turuncu yavaşladı. */
  boltOver(b, time) {
    const g = this.g, X = (b.x + b.w / 2) * T, Y = (b.y + b.h) * T - sprite(b.type, { lv: b.lv }).height - 8 + (this.calm ? 0 : Math.sin(time * 4) * 1.5), off = !(b.pw > 0);
    g.fillStyle = '#17130fd8'; g.beginPath(); g.arc(X, Y, 7.5, 0, 7); g.fill(); g.fillStyle = off ? '#ff5b45' : '#ffb347'; for (const [x, y, w, h] of [[0, -5, 3, 3], [-2, -2, 4, 2], [-3, 0, 6, 1], [-1, 1, 3, 2], [-2, 3, 2, 2]]) g.fillRect(X + x, Y + y, w, h);
  }
  /** Yanan ve buz tutan yerler, uzmanlık bekleyen binaların yıldızı. */
  feats(time) {
    const g = this.g, w = this.world, t = this.calm ? 0 : time;
    for (const p of w.pools ?? []) {
      const X = p.x * T, Y = p.y * T; if (p.kind === 'ice') { g.fillStyle = '#bfe9ff70'; g.beginPath(); g.arc(X, Y, 18, 0, 7); g.fill(); g.fillStyle = '#ffffffb0'; for (const [x, y] of [[-9, -4], [5, -8], [8, 6], [-4, 8]]) g.fillRect(X + x, Y + y, 3, 1); }
      else { g.fillStyle = '#2a120a60'; g.beginPath(); g.arc(X, Y, 17, 0, 7); g.fill(); for (const [x, y, r] of [[-9, 2, 4], [2, -5, 5], [10, 4, 4], [-1, 8, 4]]) this.flame(X + x, Y + y, r, t + x); }
    }
    for (const b of w.buildings) if (b.lv > 2 && w.needsPick(b) && !w.isBarrier(b.type)) { const X = (b.x + b.w / 2) * T, Y = b.y * T - 10 + Math.sin(t * 3 + b.id) * 2; g.fillStyle = '#17130fd8'; g.beginPath(); g.arc(X, Y, 7.5, 0, 7); g.fill(); g.fillStyle = '#ffd257'; for (const [x, y, a, h] of [[-1, -5, 2, 10], [-5, -2, 10, 2], [-3, 0, 6, 2], [-4, 2, 2, 3], [2, 2, 2, 3]]) g.fillRect(X + x, Y + y, a, h); }
    for (const b of w.buildings) if (b.built && b.masterwork) { const X = (b.x + b.w / 2) * T, Y = (b.y + b.h) * T - 10; g.fillStyle = '#f7cf62'; g.fillRect(X - 3, Y - 2, 6, 3); g.fillStyle = '#fff8d6'; g.fillRect(X - 1, Y - 3, 2, 2); }
    if (w.season.id !== 'winter' && w.phase !== 'night') for (const b of w.buildings) if (b.type === 'apiary' && b.built) {
      const cx = (b.x + 1) * T, cy = (b.y + 1) * T;
      for (let i = 0; i < 4; i++) {
        const a = t * (2.2 + i * 0.4) + b.id + i * 1.7, r = 10 + (i % 2) * 14 + Math.sin(t * 1.7 + i) * 6;
        const bx = cx + Math.cos(a) * r, by = cy + Math.sin(a * 1.3) * (r * 0.65) - 6;
        g.fillStyle = '#ffd84d'; g.fillRect(bx, by, 2, 1.5);
        g.fillStyle = '#2a1d0f'; g.fillRect(bx + 1, by, 1, 1.5);
      }
    }
    if (w.campSiege) {
      const sx = (w.campSiege.x + 0.5) * T, sy = (w.campSiege.y - 1) * T;
      this.flame(sx, sy, 6, t * 1.4);
      g.globalAlpha = 0.35 + 0.25 * Math.sin(t * 4); g.fillStyle = '#ff9838'; g.beginPath(); g.arc(sx, sy - 6, 12, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    for (const b of w.buildings) if (b.built && b.type === 'runestone' && !w.buildingCorrupted(b)) {
      const col = RUNES[w.runeOf(b)]?.color ?? '#9ee6ff', X = (b.x + 0.5) * T, Y = (b.y + 1) * T - 20;
      g.globalAlpha = 0.45 + 0.25 * Math.sin(t * 3 + b.id);
      g.fillStyle = col; g.beginPath(); g.arc(X, Y + Math.sin(t * 2 + b.id) * 1.5, 3.2, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
    for (const [a, b] of w.runeLinks?.() ?? []) {
      const ax = (a.x + 0.5) * T, ay = (a.y + 1) * T - 18, bx = (b.x + 0.5) * T, by = (b.y + 1) * T - 18;
      g.globalAlpha = 0.35 + 0.2 * Math.sin(t * 3.5 + a.id);
      g.strokeStyle = '#d8b4ff'; g.lineWidth = 1.4; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      const k = (t * 0.45 + a.id * 0.23) % 1;
      g.fillStyle = '#fff5cc'; g.fillRect(ax + (bx - ax) * k - 1.5, ay + (by - ay) * k - 1.5, 3, 3);
      g.globalAlpha = 1;
    }
    if ((w.hornUntil ?? 0) > w.now) for (const b of w.buildings) if (b.built && b.type === 'beacon') {
      const X = (b.x + 0.5) * T, Y = (b.y + 1) * T - 26, k = (t * 0.9 + b.id * 0.3) % 1;
      g.globalAlpha = (1 - k) * 0.65; g.strokeStyle = '#ffd257'; g.lineWidth = 1.8;
      g.beginPath(); g.ellipse(X, Y, 6 + k * 42, (6 + k * 42) * 0.72, 0, 0, 7); g.stroke(); g.globalAlpha = 1;
    }
    for (const seg of w.mirrorSegments ?? []) {
      const ax = seg.x0 * T, ay = seg.y0 * T - 14, bx = seg.x1 * T, by = seg.y1 * T - 10;
      g.globalAlpha = 0.24 + 0.08 * Math.sin(t * 4 + seg.id);
      g.strokeStyle = '#ffd866'; g.lineWidth = 5; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      g.globalAlpha = 0.78;
      g.strokeStyle = '#fff9d6'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(ax, ay); g.lineTo(bx, by); g.stroke();
      const k = (t * 0.8 + seg.id * 0.19) % 1;
      g.fillStyle = '#ffffff'; g.fillRect(ax + (bx - ax) * k - 1.5, ay + (by - ay) * k - 1.5, 3, 3);
      g.globalAlpha = 1;
    }
    for (const fp of w.focalPoints ?? []) {
      const X = (fp.x + 0.5) * T, Y = (fp.y + 0.5) * T - 8, r = 5 + Math.sin(t * 6 + fp.i) * 1.6;
      g.globalAlpha = 0.55; g.fillStyle = '#ffae38'; g.beginPath(); g.arc(X, Y, r + 3, 0, 7); g.fill();
      g.globalAlpha = 0.92; g.fillStyle = '#fffbe0'; g.beginPath(); g.arc(X, Y, r * 0.65, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
    for (const sm of w.smokes ?? []) {
      const X = sm.x * T, Y = sm.y * T, R = sm.r * T * 0.72;
      g.globalAlpha = 0.34; g.fillStyle = '#2d1c42'; g.beginPath(); g.arc(X, Y, R, 0, 7); g.fill();
      g.globalAlpha = 0.24; g.fillStyle = '#5c3c82'; g.beginPath(); g.arc(X - 8, Y - 5, R * 0.68, 0, 7); g.fill();
      g.beginPath(); g.arc(X + 9, Y + 4, R * 0.62, 0, 7); g.fill();
      g.globalAlpha = 1;
    }
    for (const cv of w.convoys ?? []) {
      const X = cv.x * T, Y = cv.y * T, bob = Math.sin(t * 9 + cv.id) * 1.2;
      g.fillStyle = '#0004'; g.fillRect(X - 9, Y + 2, 18, 3);
      g.fillStyle = '#6d4a28'; g.fillRect(X - 8, Y - 5 + bob, 16, 7);
      g.fillStyle = '#e5dac2'; g.fillRect(X - 7, Y - 9 + bob, 14, 5);
      g.fillStyle = '#3b2616'; g.fillRect(X - 6, Y + 1, 3, 3); g.fillRect(X + 3, Y + 1, 3, 3);
      g.fillStyle = '#ffd873'; g.fillRect(X + (cv.face > 0 ? 7 : -9), Y - 4 + bob, 2, 2);
      if (cv.escorted) { g.fillStyle = '#d9534f'; g.fillRect(X - cv.face * 12, Y - 8 + bob, 3, 5); g.fillStyle = '#ffd257'; g.fillRect(X - cv.face * 12, Y - 10 + bob, 2, 2); }
    }
    for (const bg of w.barges ?? []) {
      const X = bg.x * T, Y = bg.y * T, bob = bg.grounded ? 0 : Math.sin(t * 5 + bg.id) * 1.4;
      g.fillStyle = bg.sled ? '#806244' : '#6d4a28'; g.fillRect(X - 9, Y - 3 + bob, 18, 6);
      g.fillStyle = bg.sled ? '#d8eef5' : '#9c6e3e'; g.fillRect(X - 8, Y - 4 + bob, 16, 2);
      g.fillStyle = bg.kind === 'ore' ? '#6d7a8a' : bg.kind === 'stone' ? '#aba59a' : bg.kind === 'food' ? '#e8c456' : '#7b4f26';
      g.fillRect(X - 5, Y - 7 + bob, 10, 4);
      if (bg.sailing) { g.fillStyle = '#f5eedc'; g.fillRect(X - 1, Y - 16 + bob, 6, 9); }
      if (bg.steam) { g.fillStyle = '#474340'; g.fillRect(X + 3, Y - 12 + bob, 3, 6); g.globalAlpha = 0.6; g.fillStyle = '#eef2f5'; g.beginPath(); g.arc(X + 4, Y - 15 + bob - ((t * 8) % 6), 3, 0, 7); g.fill(); g.globalAlpha = 1; }
      if (bg.grounded) { g.fillStyle = '#ff5b45'; g.fillRect(X - 2, Y - 13, 4, 4); }
    }
    if (!w.airGrounded?.()) for (const sh of w.airships ?? []) {
      const X = sh.x * T, Y = sh.y * T, hover = -22 + Math.sin(t * 3.5 + sh.id) * 2.5;
      // Zemin gölgesi
      g.globalAlpha = 0.28; g.fillStyle = '#000'; g.fillRect(X - 11, Y + 1, 22, 5); g.globalAlpha = 1;
      // Zeplin gövdesi ve gondol
      const hull = sh.heavy ? '#d9e3eb' : '#d9c49e', stripe = sh.mode === 'patrol' ? '#b83c32' : sh.mode === 'supply' ? '#3d8058' : '#3a6f9c';
      g.fillStyle = hull; g.fillRect(X - 12, Y + hover - 7, 24, 10);
      g.fillStyle = '#f6f2e4'; g.fillRect(X - 10, Y + hover - 8, 20, 3);
      g.fillStyle = stripe; g.fillRect(X - 11, Y + hover - 2, 22, 3);
      g.fillStyle = stripe; g.fillRect(X - sh.face * 14, Y + hover - 6, 4, 8);
      g.fillStyle = '#5c3c22'; g.fillRect(X - 5, Y + hover + 5, 10, 4);
      g.fillStyle = '#ffd57a'; g.fillRect(X + sh.face * 3, Y + hover + 6, 2, 2);
      if (sh.loaded) { g.fillStyle = '#e8c456'; g.fillRect(X - 3, Y + hover + 8, 6, 3); }
    }
    for (const fl of w.flares ?? []) {
      const rem = fl.until - w.now;
      if (rem <= 0) continue;
      const X = fl.x * T, Y = fl.y * T - 26 + Math.sin(t * 6 + fl.id) * 2;
      g.globalAlpha = 0.24; g.fillStyle = '#fff5b8'; g.beginPath(); g.arc(X, Y + 26, 22, 0, 7); g.fill();
      g.globalAlpha = 1; g.fillStyle = '#fffdf0'; g.fillRect(X - 3, Y - 3, 6, 6);
      g.fillStyle = '#ffd24c'; g.fillRect(X - 5, Y - 1, 10, 2); g.fillRect(X - 1, Y - 5, 2, 10);
    }
    for (const b of w.buildings) if (b.built && b.type === 'farm') {
      const phase = w.soilPhase?.(b), fert = w.soilFert?.(b) ?? 100;
      const X = b.x * T, Y = b.y * T, W = b.w * T, H = b.h * T;
      if (phase === 'clover') { g.globalAlpha = 0.25; g.fillStyle = '#5ad47a'; g.fillRect(X + 2, Y + 2, W - 4, H - 4); g.globalAlpha = 1; }
      else if (phase === 'fallow') { g.globalAlpha = 0.32; g.fillStyle = '#8b7355'; g.fillRect(X + 2, Y + 2, W - 4, H - 4); g.globalAlpha = 1; }
      else if (fert >= 110) { g.globalAlpha = 0.18; g.fillStyle = '#7eff9e'; g.fillRect(X + 2, Y + 2, W - 4, H - 4); g.globalAlpha = 1; }
      else if (fert < 55) { g.globalAlpha = 0.28; g.fillStyle = '#c49052'; g.fillRect(X + 2, Y + 2, W - 4, H - 4); g.globalAlpha = 1; }
    }
    for (const b of w.buildings) if (b.built && b.subLink && b.id < b.subLink) {
      const m = w.byId.get(b.subLink);
      if (!m?.built) continue;
      g.globalAlpha = 0.35; g.strokeStyle = '#d9a452'; g.lineWidth = 1.6;
      g.beginPath(); g.moveTo((b.x + 1) * T, (b.y + 1) * T); g.lineTo((m.x + 1) * T, (m.y + 1) * T); g.stroke();
      g.globalAlpha = 1;
    }
    if (w.counterSap) {
      const X = (w.counterSap.x + 0.5) * T, Y = (w.counterSap.y + 0.5) * T, ready = w.day >= w.counterSap.readyDay;
      g.globalAlpha = 0.5 + 0.3 * Math.sin(t * 5); g.strokeStyle = ready ? '#ff6b42' : '#f2c14e'; g.lineWidth = 1.8;
      g.beginPath(); g.arc(X, Y, 10 + Math.sin(t * 4) * 2, 0, 7); g.stroke(); g.globalAlpha = 1;
    }
    for (const s of w.buildings) if (s.built && s.type === 'siphon' && !s.off) {
      const sx = (s.x + 1) * T, sy = (s.y + 1) * T - 14, R = w.siphonReach?.(s) ?? 9;
      for (const c of w.cores ?? []) if (c.hp > 0 && Math.hypot(c.x - (s.x + 1), c.y - (s.y + 1)) <= R) {
        g.globalAlpha = 0.55 + 0.2 * Math.sin(t * 5 + s.id); g.strokeStyle = '#c852ff'; g.lineWidth = 2;
        g.beginPath(); g.moveTo(sx, sy); g.lineTo((c.x + 0.5) * T, (c.y + 0.5) * T); g.stroke();
        const k = (t * 0.7 + s.id * 0.2) % 1;
        g.fillStyle = '#f2b8ff'; g.fillRect((c.x + 0.5) * T + (sx - (c.x + 0.5) * T) * k - 2, (c.y + 0.5) * T + (sy - (c.y + 0.5) * T) * k - 2, 4, 4);
        g.globalAlpha = 1;
      }
    }
    if (w.festDay === w.day && w.center) {
      const cx = (w.center.x + 1) * T, cy = (w.center.y + 1) * T, cols = ['#ff6b5a', '#ffd257', '#6fd8a8', '#f29ac0'];
      for (let i = 0; i < 12; i++) {
        const a = (i / 12) * Math.PI * 2 + t * 0.25, lx = cx + Math.cos(a) * 44, ly = cy + Math.sin(a) * 32 - 8 + Math.sin(t * 3 + i) * 1.5;
        g.fillStyle = cols[i % 4]; g.fillRect(lx - 2, ly - 2, 4, 5);
        g.fillStyle = '#fff6d8'; g.fillRect(lx - 1, ly - 1, 2, 2);
      }
    }
  }
  /** Teller, dönen parçalar ve araç eldeyken kurulacak bağlantılar. */
  machines(time) {
    const g = this.g, w = this.world, t = this.calm ? 0 : time, top = (b) => [(b.x + b.w / 2) * T, (b.y + b.h) * T - ({ pole: 31, windmill: 24, floodlight: 24, coil: 34 }[b.type] ?? 18)];
    for (const q of w.grids) for (const [a, b] of q.wires) {
      const [x, y] = top(a), [X, Y] = top(b), at = (k) => [x + (X - x) * k, y + (Y - y) * k + Math.sin(k * Math.PI) * 6];
      g.strokeStyle = '#241c18d0'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= 6; i++) g.lineTo(...at(i / 6)); g.stroke();
      if (q.got > 0) { const [px, py] = at((t * 0.7 + a.id * 0.37) % 1); g.fillStyle = q.got < q.need * 0.95 ? '#ff8a5c' : '#ffe08a'; g.fillRect(px - 1, py - 1, 2, 2); }
    }
    const spin = (x, y, r, n, a, c, wide) => { g.save(); g.translate(x, y); g.rotate(a); g.fillStyle = c; for (let i = 0; i < n; i++) { g.rotate((Math.PI * 2) / n); g.fillRect(1, -wide / 2, r, wide); } g.fillStyle = '#3b3631'; g.fillRect(-1.5, -1.5, 3, 3); g.restore(); };
    for (const b of w.buildings) if (b.built) {
      const X = b.x * T, Y = (b.y + b.h) * T; if (b.ask > 0 && !b.off && !(b.pw >= 0.99)) this.boltOver(b, time);
      if (b.type === 'windmill') spin(X + 16, Y - 36, 17, 4, t * (b.off ? 0 : w.wind * 1.6) + b.id, '#efe6cf', 4);
      if (b.type === 'flywheel') spin(X + 8, Y - 15, 5, 3, (t * 9 * (b.charge ?? 0)) / 900, '#9da2aa', 1.4);
      if (b.type === 'autosaw') spin(X + 20, Y - 20, 6, 8, b.pw > 0 ? t * 14 : 0, '#d5d9df', 2);
      if (b.type === 'drill') { g.fillStyle = '#d5d9df'; g.fillRect(X + 15, Y - 34 + (b.pw > 0 ? Math.abs(Math.sin(t * 7)) * 8 : 0), 3, 22); }
    }
  }
  flame(x, y, r, time) {
    const g = this.g;
    [['#a8321a', 1.1], ['#e2571f', 0.9], ['#f79a35', 0.64], ['#ffd873', 0.4], ['#fff6cf', 0.18]].forEach(([c, k], n) => {
      g.fillStyle = c;
      for (let a = -r * k; a < r * k; a += 2) {
        const h = (r * k - Math.abs(a)) * (1.7 + 0.5 * Math.sin(time * 9 + a * 1.3 + n * 2));
        g.fillRect(Math.round(x + a), Math.round(y + 4 - h), 2, Math.round(h + 3));
      }
    });
  }
  core(c, time) {
    const g = this.g, s = sprite('core'), X = c.x * T + 8, Y = c.y * T + 18, a = 0.5 + 0.5 * Math.sin(time * 2.2 + c.id);
    g.drawImage(s, X - 16, Y - 40);
    g.globalAlpha = a * 0.7; g.fillStyle = '#ff9cca'; g.fillRect(X - 1, Y - 27, 3, 9); g.globalAlpha = 1;
    if (c.hp < c.maxHp) this.bar(X, Y - 45, 26, c.hp / c.maxHp);
  }

  cyst(c, time) {
    const g = this.g, X = c.x * T + 8, Y = c.y * T + 13, pulse = this.calm ? 0.6 : 0.5 + 0.5 * Math.sin(time * 3.1 + c.id);
    g.fillStyle = '#14081c'; g.beginPath(); g.ellipse(X, Y, 8, 4.5, 0, 0, 7); g.fill();
    g.fillStyle = '#3b194a'; g.fillRect(X - 5, Y - 11, 10, 10);
    g.fillStyle = '#682b7d'; g.fillRect(X - 4, Y - 15, 8, 11); g.fillRect(X - 7, Y - 8, 3, 6); g.fillRect(X + 4, Y - 9, 3, 7);
    g.globalAlpha = 0.55 + pulse * 0.45;
    g.fillStyle = '#d46bff'; g.fillRect(X - 2, Y - 13, 4, 6);
    g.fillStyle = '#ffe0ff'; g.fillRect(X - 1, Y - 12, 2, 3);
    g.globalAlpha = 1;
    if (c.hp < c.maxHp) this.bar(X, Y - 20, 18, c.hp / c.maxHp);
  }

  warcamp(wc, time) {
    const g = this.g, X = wc.x * T + 8, Y = wc.y * T + 14, pulse = this.calm ? 0.6 : 0.5 + 0.5 * Math.sin(time * 3.6);
    g.fillStyle = '#180912'; g.beginPath(); g.ellipse(X, Y, 10, 5, 0, 0, 7); g.fill();
    g.fillStyle = '#2d1626'; g.fillRect(X - 4, Y - 22, 8, 20);
    g.fillStyle = '#4c243a'; g.fillRect(X - 3, Y - 26, 6, 16);
    g.fillStyle = '#a82236'; g.fillRect(X + 3, Y - 24, 7, 5);
    g.globalAlpha = 0.55 + pulse * 0.45;
    g.fillStyle = '#ff4a5e'; g.fillRect(X - 1, Y - 20, 2, 8);
    g.globalAlpha = 1;
    if (wc.hp < wc.maxHp) this.bar(X, Y - 30, 22, wc.hp / wc.maxHp);
  }

  citadelFort(cb, time) {
    const g = this.g, X = cb.x * T + 8, Y = cb.y * T + 16, t = this.calm ? 0 : time;
    g.fillStyle = '#120616'; g.beginPath(); g.ellipse(X, Y, 16, 8, 0, 0, 7); g.fill();
    g.fillStyle = '#24102c'; g.fillRect(X - 11, Y - 24, 22, 22);
    g.fillStyle = '#3b1a47'; g.fillRect(X - 8, Y - 36, 16, 30); g.fillRect(X - 13, Y - 18, 5, 16); g.fillRect(X + 8, Y - 18, 5, 16);
    g.fillStyle = '#5c286d'; g.fillRect(X - 4, Y - 42, 8, 22);
    g.fillStyle = '#ff5a9c'; g.fillRect(X - 2, Y - 32, 4, 10);
    for (let i = 0; i < (cb.shields ?? 0); i++) {
      const a = t * 1.8 + (i * Math.PI * 2) / Math.max(1, cb.shields), sx = X + Math.cos(a) * 18, sy = Y - 20 + Math.sin(a) * 9;
      g.fillStyle = '#7ce8ff'; g.fillRect(sx - 2, sy - 2, 4, 4);
      g.fillStyle = '#ffffff'; g.fillRect(sx - 1, sy - 1, 2, 2);
    }
    this.bar(X, Y - 47, 34, cb.hp / cb.maxHp);
  }

  seaBoat(b, spot, time) {
    const g = this.g, t = this.calm ? 0 : time * 0.55 + b.id, X = spot.x * T + Math.cos(t) * 8, Y = spot.y * T + Math.sin(t * 1.3) * 4;
    g.globalAlpha = 0.35; g.fillStyle = '#dff6f8'; g.fillRect(X - 9, Y + 2, 18, 1); g.globalAlpha = 1;
    g.fillStyle = '#5c3a20'; g.fillRect(X - 7, Y - 2, 14, 4);
    g.fillStyle = '#8b5d36'; g.fillRect(X - 6, Y - 3, 12, 2);
    if (b.type === 'harbor') {
      g.fillStyle = '#4a311e'; g.fillRect(X - 1, Y - 13, 1, 10);
      g.fillStyle = '#f2ead7'; g.beginPath(); g.moveTo(X, Y - 12); g.lineTo(X + 6, Y - 6); g.lineTo(X, Y - 5); g.fill();
    }
    if (this.world.phase === 'dusk') { g.fillStyle = '#ffd968'; g.fillRect(X + 5, Y - 5, 2, 2); }
  }

  ghostShip(gh, time) {
    const g = this.g, bob = this.calm ? 0 : Math.sin(time * 2 + gh.id) * 2, X = gh.x * T, Y = gh.y * T + bob;
    g.globalAlpha = 0.82;
    g.fillStyle = '#14383f'; g.fillRect(X - 14, Y - 4, 28, 7);
    g.fillStyle = '#2d6e75'; g.fillRect(X - 12, Y - 6, 24, 4);
    g.fillStyle = '#1d4d54'; g.fillRect(X - 5, Y - 24, 2, 20); g.fillRect(X + 5, Y - 20, 2, 16);
    g.fillStyle = '#7bf0df'; g.globalAlpha = 0.55;
    g.fillRect(X - 10, Y - 21, 9, 10); g.fillRect(X + 2, Y - 18, 8, 9);
    g.globalAlpha = 0.9; g.fillStyle = '#b6fff4'; g.fillRect(X - 1, Y - 9, 3, 3);
    g.globalAlpha = 1;
    if (gh.hp < gh.maxHp) this.bar(X, Y - 28, 26, gh.hp / gh.maxHp);
  }

  warGalleon(gl, time) {
    const g = this.g, bob = this.calm ? 0 : Math.sin(time * 2.4 + gl.id) * 1.5, X = gl.x * T, Y = gl.y * T + bob;
    g.fillStyle = '#3b2414'; g.fillRect(X - 13, Y - 4, 26, 7);
    g.fillStyle = '#7c4c26'; g.fillRect(X - 11, Y - 6, 22, 4);
    g.fillStyle = '#4a3019'; g.fillRect(X - 1, Y - 22, 2, 18);
    g.fillStyle = '#f2e5c9'; g.fillRect(X - 9, Y - 19, 17, 10);
    g.fillStyle = '#c43e2d'; g.fillRect(X - 9, Y - 16, 17, 3);
    g.fillStyle = '#ffd968'; g.fillRect(X + 9, Y - 7, 3, 3);
    if (gl.hp < gl.maxHp) this.bar(X, Y - 26, 24, gl.hp / gl.maxHp);
  }

  seaLeviathan(lv, time) {
    const g = this.g, X = lv.x * T, Y = lv.y * T;
    for (let s = 3; s >= 0; s--) {
      const ox = -s * 9, oy = this.calm ? 0 : Math.sin(time * 3.4 - s * 1.1) * 3;
      const r = 6 - s;
      g.fillStyle = '#152942'; g.fillRect(X + ox - r, Y + oy - r, r * 2, r * 2);
      g.fillStyle = '#47f0d2'; g.fillRect(X + ox - 2, Y + oy - r - 2, 4, 3);
    }
    g.fillStyle = '#1e3c5c'; g.fillRect(X + 2, Y - 8, 12, 11);
    g.fillStyle = '#ffdf78'; g.fillRect(X + 9, Y - 5, 3, 2);
    this.bar(X, Y - 18, 34, lv.hp / lv.maxHp);
  }

  darkness(dt, time, z, ox, oy) {
    const w = this.world, want = w.phase === 'night' ? 1 : w.phase === 'dusk' ? 0.15 + 0.6 * (1 - w.phaseLeft / TIME.dusk) : 0;
    this.night += (want - this.night) * Math.min(1, dt * 1.5);
    if (this.night < 0.02) return;
    const q = 6, W = Math.ceil(this.canvas.width / q), H = Math.ceil(this.canvas.height / q), d = this.dg;
    if (this.dark.width !== W || this.dark.height !== H) { this.dark.width = W; this.dark.height = H; }
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, W, H);
    const red = w.isGreat(); // büyük gecede kızıl ay
    d.fillStyle = `rgba(${red ? '58,12,34' : '14,20,58'},${(w.happening('darkmoon') ? 0.84 : 0.7) * this.night * this.gloom})`; d.fillRect(0, 0, W, H);
    d.globalCompositeOperation = 'destination-out';
    const glow = (x, y, r, a) => {
      const X = (x * T * z + ox) / q, Y = (y * T * z + oy) / q, R = r * T * z / q;
      if (X < -R || Y < -R || X > W + R || Y > H + R) return;
      const gr = d.createRadialGradient(X, Y, 0, X, Y, R);
      gr.addColorStop(0, `rgba(0,0,0,${a})`); gr.addColorStop(0.5, `rgba(0,0,0,${a * 0.55})`); gr.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = gr; d.fillRect(X - R, Y - R, 2 * R, 2 * R);
    };
    const flick = this.calm ? 0 : Math.sin(time * 7) * 0.12;
    if (w.move?.camp) { const p = w.movePoint(w.move.d); glow(p.x, p.y, 7.5 + flick, 1); } for (const q of w.oldHomes ?? []) if (q.folk.length && !q.dark) glow(q.x + 0.5, q.y + 0.5, 6 + flick, 0.9); for (const e of w.errands ?? []) { const p = w.errandPoint(e); if (p) glow(p.x, p.y, 3.4 + flick, 0.8); }
    for (const b of w.buildings) if (b.built) {
      const x = b.x + b.w / 2, y = b.y + b.h / 2;
      if (b.type === 'center') glow(x, y, 8 + flick, 1);
      else if (b.type === 'light') glow(x, y, b.dim ? 3 : Math.max(3, w.rangeOf('light', b.lv) - w.lightDimOf(b)) + 1.5, b.dim ? 0.5 : 0.95);
      else if (b.type === 'lighthouse') {
        glow(x, y, 11, 0.95);
        const a = this.calm ? 0.5 : time * 0.65 + b.id;
        for (let step = 3; step <= 12; step += 3) glow(x + Math.cos(a) * step, y + Math.sin(a) * step, 3.6, 0.55);
      }
      else if (b.type === 'harbor') glow(x, y, 4.2 + flick, 0.8);
      else if (b.type === 'outpost') glow(x, y, 6.5 + flick, 0.92);
      else if (b.type === 'beacon') glow(x, y, 4.5 + flick, 0.8);
      else if (b.type === 'runestone') glow(x, y, 3.8 + flick, 0.72);
      else if (b.type === 'sunmirror' && b.mirrorLit) glow(x, y, 3.8 + flick, 0.8);
      else if (b.type === 'siphon' && !b.off) glow(x, y, 3.4 + flick, 0.65);
      else if (b.type === 'riverport') glow(x, y, 3.4 + flick, 0.7);
      else if (b.type === 'moat' && b.tarLit > 0) glow(x, y, 3.6 + flick, 0.85);
      else if (b.type === 'decoy') glow(x, y, 4.4 + flick, 0.88);
      else if (b.type === 'house' || b.type === 'library' || b.type === 'infirmary' || b.type === 'kitchen' || b.type === 'market' || b.type === 'dock' || b.type === 'museum') glow(x, y, 3.2 + flick, 0.75);
      else if (BUILDINGS[b.type].damage) glow(x, y, 3, 0.6);
      else if (b.type === 'shrine') glow(x, y, 3, 0.6);
    }
    for (const s of w.mirrorSegments ?? []) {
      const len = Math.hypot(s.x1 - s.x0, s.y1 - s.y0);
      const steps = Math.max(1, Math.min(8, Math.ceil(len / 3)));
      for (let k = 1; k <= steps; k++) {
        const f = k / steps;
        glow(s.x0 + (s.x1 - s.x0) * f, s.y0 + (s.y1 - s.y0) * f, 2.2, 0.55);
      }
    }
    for (const fp of w.focalPoints ?? []) glow(fp.x + 0.5, fp.y + 0.5, 3.2 + flick, 0.88);
    for (const c of w.cores) if (c.hp > 0) glow(c.x + 0.5, c.y, 3.5, 0.5);
    for (const c of w.cysts ?? []) if (c.hp > 0) glow(c.x + 0.5, c.y + 0.5, 2.2, 0.4);
    for (const gh of w.ghosts ?? []) if (gh.hp > 0) glow(gh.x, gh.y, 3.2, 0.55);
    for (const gl of w.naval?.galleons ?? []) if (gl.hp > 0) glow(gl.x, gl.y, 4.4, 0.78);
    if (w.naval?.leviathan?.hp > 0) glow(w.naval.leviathan.x, w.naval.leviathan.y, 4.6, 0.65);
    if (!w.airGrounded?.()) for (const sh of w.airships ?? []) glow(sh.x, sh.y, 4.2, 0.72);
    for (const fl of w.flares ?? []) if (fl.until > w.now) glow(fl.x, fl.y, 8.5 + flick, 0.96);
    for (const v of w.villagers) if (v.guard && !v.inside) glow(v.x, v.y, 2.6 + flick, 0.6);
    for (const e of w.enemies) if (w.visible(e)) glow(e.x, e.y, e.type === 'warden' ? 3.5 : 1.1, e.type === 'warden' ? 0.7 : 0.45);
    for (const e of this.fx) if (e.type === 'lightning') glow(e.x, e.y, 6, 1 - e.age / e.life);
    const g = this.g;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = true;
    touch(this.dark); g.drawImage(this.dark, 0, 0, W * q, H * q);
    g.imageSmoothingEnabled = false;
    g.setTransform(z, 0, 0, z, ox, oy);
  }

  effects(dt, bright) {
    const g = this.g;
    if (dt) { for (const e of this.fx) e.age += dt; this.fx = this.fx.filter((e) => e.age < e.life); }
    for (const e of this.fx) {
      const k = e.age / e.life, X = e.x * T, Y = e.y * T, glow = ['fest', 'cystpop', 'gust', 'spellcast', 'divine', 'blink', 'blast', 'lightning', 'mend', 'purify', 'cleanse', 'spit', 'coredeath', 'mana', 'rank', 'treasure', 'age'].includes(e.type);
      if (glow !== bright) continue;
      const burst = (n, r, c, size = 2, rise = 0) => {
        g.fillStyle = c; g.globalAlpha = 1 - k;
        for (let i = 0; i < n; i++) { const a = hash(i, n, 5) * 6.283, d = r * k * (0.4 + hash(i, n, 6)); g.fillRect(X + Math.cos(a) * d, Y + Math.sin(a) * d * 0.7 - rise * k, size, size); }
      };
      if (e.type === 'arrow' || e.type === 'bolt' || e.type === 'spit') {
        const TX = e.tx * T, TY = e.ty * T, x = X + (TX - X) * k, y = Y + (TY - Y) * k - Math.sin(k * Math.PI) * 6, a = Math.atan2(TY - Y, TX - X);
        if (e.type === 'spit') { g.fillStyle = '#b9e05a'; g.fillRect(x - 2, y - 2, 4, 4); } else {
          g.strokeStyle = e.type === 'bolt' ? '#efe6cf' : '#dccca6'; g.lineWidth = e.type === 'bolt' ? 2 : 1;
          const L = e.type === 'bolt' ? 11 : 7;
          g.beginPath(); g.moveTo(x, y); g.lineTo(x - Math.cos(a) * L, y - Math.sin(a) * L); g.stroke();
        }
      } else if (e.type === 'gizmo') { // icadın attığı taş: rengi gücünden gelir
        const x = X + (e.tx * T - X) * k, y = Y + (e.ty * T - Y) * k - Math.sin(k * Math.PI) * 14; g.fillStyle = '#17130f'; g.fillRect(x - 3, y - 3, 6, 6); g.fillStyle = POWERS[e.power].color; g.fillRect(x - 2, y - 2, 4, 4);
      } else if (e.type === 'gust' || e.type === 'spellcast' || e.type === 'divine' || e.type === 'blast') {
        const c = e.type === 'gust' ? POWERS[e.power].color : e.type === 'divine' ? '#ffe9a3' : e.type === 'blast' ? '#ff9a3c' : '#a9f0ea', R = (e.radius ?? 2) * T; g.strokeStyle = c; g.lineWidth = 2; g.globalAlpha = (1 - k) * 0.8;
        for (const q of [0, 0.25]) if (k > q) { g.beginPath(); g.ellipse(X, Y, R * (k - q), R * (k - q) * 0.75, 0, 0, 7); g.stroke(); } if (e.type === 'divine') { g.globalAlpha = (1 - k) * 0.35; g.fillStyle = c; g.fillRect(X - 8, Y - 160, 16, 160); } burst(e.type === 'blast' ? 26 : 12, R * 0.9, c, 2, 10);
      } else if (e.type === 'blink') burst(14, 14, '#c9b3ff', 2, 12);
      else if (e.type === 'rock') { // kaya kavis çizer, sonra toz kaldırır
        const f = Math.min(1, k / 0.65), TX = e.tx * T, TY = e.ty * T;
        if (f < 1) { g.fillStyle = '#8d8980'; g.fillRect(X + (TX - X) * f - 3, Y + (TY - Y) * f - Math.sin(f * Math.PI) * 34 - 3, 6, 6); g.fillStyle = '#c3beb2'; g.fillRect(X + (TX - X) * f - 2, Y + (TY - Y) * f - Math.sin(f * Math.PI) * 34 - 3, 3, 2); }
        else { const q = (k - 0.65) / 0.35; g.globalAlpha = 1 - q; g.fillStyle = '#b3a88f'; for (let i = 0; i < 14; i++) { const a = hash(i, 14, 5) * 6.283, d = 26 * q * (0.5 + hash(i, 14, 6)); g.fillRect(TX + Math.cos(a) * d, TY + Math.sin(a) * d * 0.7, 3, 3); } }
      } else if (e.type === 'zap') { // kuleden düşmana, düşmandan düşmana
        const jag = (c, w, seed) => { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.moveTo(X, Y); let px = X, py = Y; for (const [qx, qy] of e.pts) { const x = qx * T, y = qy * T - 5; for (let i = 1; i <= 4; i++) g.lineTo(px + ((x - px) * i) / 4 + (i < 4 ? (hash(i, seed, Math.floor(x)) - 0.5) * 9 : 0), py + ((y - py) * i) / 4 + (i < 4 ? (hash(i, seed + 3, Math.floor(y)) - 0.5) * 9 : 0)); px = x; py = y; } g.stroke(); };
        const seed = this.calm ? 1 : Math.floor(e.age * 25); g.globalAlpha = (1 - k) * 0.5; jag('#6f97f0', 4, seed); g.globalAlpha = 1 - k; jag('#e6efff', 1.5, seed);
      } else if (e.type === 'frost') {
        const f = Math.min(1, k / 0.35), TX = e.tx * T, TY = e.ty * T;
        if (f < 1) { g.fillStyle = '#c9eef8'; g.fillRect(X + (TX - X) * f - 2, Y - 18 + (TY - Y + 18) * f - 2, 4, 4); }
        else { const q = (k - 0.35) / 0.65; g.globalAlpha = (1 - q) * 0.45; g.fillStyle = '#b4e4f2'; g.beginPath(); g.ellipse(TX, TY, 29 * Math.min(1, q * 3), 21 * Math.min(1, q * 3), 0, 0, 7); g.fill(); g.globalAlpha = 1 - q; g.fillStyle = '#f0fbff'; for (let i = 0; i < 12; i++) { const a = hash(i, 3, 5) * 6.283, d = 28 * hash(i, 3, 6); g.fillRect(TX + Math.cos(a) * d, TY + Math.sin(a) * d * 0.7 - q * 5, 2, 2); } }
      } else if (e.type === 'oil') { burst(26, 38, '#e08a2c', 2.5, -4); burst(12, 30, '#ffd873', 1.5, -2);
      } else if (e.type === 'lightning') {
        g.globalAlpha = 1 - k; g.strokeStyle = '#eef4ff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(X + 14, Y - 150);
        for (let i = 1; i <= 7; i++) g.lineTo(X + (i === 7 ? 0 : (hash(i, Math.floor(e.age * 20), 1) - 0.5) * 30), Y - 150 + i * 21.4);
        g.stroke(); burst(18, e.radius * T, '#cfe0ff');
      } else if (e.type === 'mend' || e.type === 'purify') {
        g.globalAlpha = (1 - k) * 0.9; g.strokeStyle = e.type === 'mend' ? '#b8dc78' : '#fff0b8'; g.lineWidth = 2;
        g.beginPath(); g.arc(X, Y, e.radius * T * (0.3 + 0.7 * k), 0, 7); g.stroke(); burst(22, e.radius * T, g.strokeStyle, 2, 10);
      } else if (e.type === 'cleanse') burst(6, 9, '#ffe9a3', 1.5, 9);
      else if (e.type === 'cystpop') { burst(22, 34, '#d46bff', 2.5, 12); burst(14, 24, '#ffe9a3', 2, 16); g.globalAlpha = (1 - k) * 0.8; g.strokeStyle = '#f2b8ff'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 44 * k, 0, 7); g.stroke(); }
      else if (e.type === 'fest') { burst(28, 60, '#ffd257', 2.5, 22); burst(18, 48, '#ff7a68', 2, 26); }
      else if (e.type === 'rank') burst(8, 10, '#f7cf62', 2, 14);
      else if (e.type === 'age') { burst(44, 120, '#ffe2a0', 2.5, 26); g.globalAlpha = (1 - k) * 0.7; g.strokeStyle = '#ffe2a0'; g.lineWidth = 2; g.beginPath(); g.arc(X, Y, 150 * k, 0, 7); g.stroke(); }
      else if (e.type === 'probe') {
        const rise = k * k * 240, ry = Y - 24 - rise;
        g.globalAlpha = Math.max(0, 1 - k * 0.85);
        g.fillStyle = '#ff9848'; g.fillRect(X - 4, ry + 10, 8, 28 + rise * 0.15);
        g.fillStyle = '#fff0b8'; g.fillRect(X - 2, ry + 8, 4, 22 + rise * 0.1);
        g.fillStyle = '#e6eef2'; g.fillRect(X - 3, ry - 4, 6, 14);
        g.fillStyle = '#ffd257'; g.fillRect(X - 2, ry - 8, 4, 4);
        burst(22, 36, '#ffd257', 2.5, 16);
      }
      else if (e.type === 'treasure') burst(26, 34, '#ffe08a', 2, 14);
      else if (e.type === 'barter') { // satılan eşya alıcının üstünde yükselir
        const icon = ((this.goods ??= {})[e.good] ??= symbol(e.good)), up = Y - 20 - 8 * Math.min(1, k * 2);
        g.globalAlpha = Math.min(1, 3 - 3 * k); g.fillStyle = '#231a12cc'; g.fillRect(X - 7, up - 1, 14, 13); g.drawImage(icon, X - 6, up, 12, 12);
        burst(5, 8, e.gift ? '#f08aa0' : '#f7cf62', 1.5, 10);
      } else if (e.type === 'mana') burst(5, 6, '#8fe0da', 2, 12);
      else if (e.type === 'kill') { burst(16, 17, '#6d2f70', 2.5, 6); burst(7, 9, '#d25a9c', 1.5, 10); }
      else if (e.type === 'death') burst(9, 11, '#c4553f');
      else if (e.type === 'surge') { burst(16, 26, '#d6f0f0', 2.5, 9); burst(10, 18, '#59a5ae', 3, 5); }
      else if (e.type === 'flood') burst(26, 34, '#e6f6f7', 3, 14);
      else if (e.type === 'charge') { burst(14, 18, '#d9c79a', 2.5, 5); burst(6, 10, '#fff0b8', 2, 8); }
      else if (e.type === 'trap') burst(6, 9, '#dfe3e6', 1.5, 5);
      else if (e.type === 'upgrade') burst(16, 24, '#f7cf62', 2, 10);
      else if (e.type === 'slam' || e.type === 'warden') { const r = (e.radius ?? 5) * T; burst(16, r, '#a287a8', 3); g.globalAlpha = 1 - k; g.strokeStyle = '#d25a9c'; g.lineWidth = 2; g.beginPath(); g.ellipse(X, Y + 4, r * k, r * k * 0.75, 0, 0, 7); g.stroke(); }
      else if (e.type === 'plant') burst(5, 8, '#7a5230', 1.5, 4);
      else if (e.type === 'chop') burst(4, 9, '#c79a5e', 1.5, 4);
      else if (e.type === 'sip') burst(3, 6, '#9fdcea', 1.5, 5);
      else if (e.type === 'fish' || e.type === 'splash') burst(e.type === 'fish' ? 6 : 16, e.type === 'fish' ? 12 : 22, '#cfe9ee', 2, 7);
      else if (e.type === 'craft') burst(4, 10, { sawmill: '#e0b983', mason: '#d5d9df', bakery: '#ffb35c', kitchen: '#d8d2c3', smokehouse: '#a9a59b', charcoal: '#ff9a4a', smelter: '#ffb04a', steelworks: '#ffd08a', weaver: '#d6a8c8' }[e.shop] ?? '#e0c48a', 1.5, ['bakery', 'kitchen', 'smokehouse'].includes(e.shop) ? 14 : 3);
      else if (e.type === 'birth') burst(14, 18, '#f4a3b4', 2, 12);
      else if (e.type === 'calm') burst(4, 9, '#f08aa0', 2, 12);
      else if (e.type === 'heal') burst(5, 12, '#9ccf60', 2, 10);
      else if (e.type === 'pick') burst(4, 9, '#c9c4b8', 1.5, 4);
      else if (e.type === 'hammer') burst(3, 7, '#d6c08c', 1.5, 3);
      else if (e.type === 'clash') burst(4, 8, '#ffe9b0', 1.5);
      else if (e.type === 'bash') burst(4, 10, e.stone ? '#a8a297' : '#a87e4c', 2);
      else if (e.type === 'built') burst(12, 22, '#d6c08c');
      else if (e.type === 'collapse') burst(22, 14 + e.size * 9, '#8c8377', 3);
      else if (e.type === 'coredeath') { burst(60, 110, '#ffb3d6', 3); g.strokeStyle = '#fff0b8'; g.lineWidth = 3; g.beginPath(); g.arc(X, Y, 115 * k, 0, 7); g.stroke(); }
      g.globalAlpha = 1;
    }
    if (bright && this.world?.festLanternColor?.()) {
      const col = this.world.festLanternColor(), c = this.world.center, t = (this.clock ?? 0);
      if (c) {
        const cx = (c.x + 1.5) * T, cy = (c.y + 1.5) * T, gl = glowSprite(col);
        for (let i = 0; i < 18; i++) {
          const ph = ((t * (0.045 + hash(i, 3, 1) * 0.03) + hash(i, 7, 2)) % 1);
          const x = cx + (hash(i, 11, 3) - 0.5) * 240 + Math.sin(t * 1.4 + i) * 7;
          const y = cy + (hash(i, 17, 4) - 0.5) * 140 - ph * 110;
          const a = Math.sin(ph * Math.PI) * (this.night > 0.15 ? 0.95 : 0.65);
          g.globalAlpha = a * 0.5;
          g.drawImage(gl, x - 14, y - 14, 28, 28);
          g.globalAlpha = a;
          g.fillStyle = col; g.fillRect(x - 2, y - 3, 4, 5);
          g.fillStyle = '#fff8dc'; g.fillRect(x - 1, y - 2, 2, 3);
        }
        g.globalAlpha = 1;
      }
    }
  }

  /** Yerleştirme önizlemesi, seçim ve menzil halkaları. */
  /** Aynı türden bütün binaları parlatır; ekran dışındakiler için kenara ok koyar. */
  spotlight(type, time) {
    const g = this.g, w = this.world, z = this.px / T, k = this.calm ? 0.7 : 0.55 + 0.45 * Math.sin(time * 4), [x0, x1, y0, y1] = this.seen(0), css = (n) => n / this.px, away = new Map();
    const box = { l: this.cam.x - innerWidth / 2 / this.px + css(this.inset?.l ?? 30), r: this.cam.x + innerWidth / 2 / this.px - css(this.inset?.r ?? 30), t: this.cam.y - innerHeight / 2 / this.px + css(this.inset?.t ?? 100), b: this.cam.y + innerHeight / 2 / this.px - css(this.inset?.b ?? 180) };
    for (const b of w.buildings) if (b.type === type) {
      const cx = b.x + b.w / 2, cy = b.y + b.h / 2;
      if (b.x <= x1 && b.x + b.w >= x0 && b.y <= y1 && b.y + b.h >= y0) {
        g.fillStyle = '#ffd96b'; g.globalAlpha = 0.16 + 0.16 * k; g.fillRect(b.x * T, b.y * T, b.w * T, b.h * T); g.globalAlpha = 1; for (const [c, q] of [['#17130f', 3.4], ['#ffe08a', 1.8]]) { g.strokeStyle = c; g.lineWidth = q / z; g.strokeRect(b.x * T - 1, b.y * T - 1, b.w * T + 2, b.h * T + 2); }
        if (!BUILDINGS[type].drag) { const X = cx * T, Y = b.y * T - (sprite(type, { lv: b.lv }).height - b.h * T) - 5 - k * 3, q = 5 / Math.min(1.6, z); g.fillStyle = '#17130f'; g.beginPath(); g.moveTo(X - q - 1.5, Y - q - 2); g.lineTo(X + q + 1.5, Y - q - 2); g.lineTo(X, Y + 2); g.fill(); g.fillStyle = '#ffd96b'; g.beginPath(); g.moveTo(X - q, Y - q - 1); g.lineTo(X + q, Y - q - 1); g.lineTo(X, Y); g.fill(); }
      } else { const dx = cx - this.cam.x, dy = cy - this.cam.y, a = Math.round(Math.atan2(dy, dx) * 6), d = Math.hypot(dx, dy); if (!away.has(a) || away.get(a).d > d) away.set(a, { dx, dy, d }); }
    }
    for (const { dx, dy, d } of away.values()) {
      const s = Math.min(dx > 0 ? (box.r - this.cam.x) / dx : dx < 0 ? (box.l - this.cam.x) / dx : 9, dy > 0 ? (box.b - this.cam.y) / dy : dy < 0 ? (box.t - this.cam.y) / dy : 9), X = (this.cam.x + dx * s) * T, Y = (this.cam.y + dy * s) * T, ux = dx / d, uy = dy / d, q = 11 / z;
      for (const [c, m] of [['#17130f', 1.35], ['#ffd96b', 1]]) { const r = q * m; g.fillStyle = c; g.beginPath(); g.moveTo(X + ux * r, Y + uy * r); g.lineTo(X - ux * r * 0.7 - uy * r * 0.8, Y - uy * r * 0.7 + ux * r * 0.8); g.lineTo(X - ux * r * 0.7 + uy * r * 0.8, Y - uy * r * 0.7 - ux * r * 0.8); g.fill(); }
      const f = 13 / z; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.font = `600 ${f}px "Segoe UI", system-ui, sans-serif`; g.lineWidth = f * 0.3; g.strokeStyle = '#17130f'; const tx = X - ux * q * 2.3, ty = Y - uy * q * 2, n = `${Math.round(d)}`; g.strokeText(n, tx, ty); g.fillStyle = '#ffe9a8'; g.fillText(n, tx, ty);
    }
  }
  /** Köylünün başının üstündeki söz. */
  words() {
    const g = this.g, w = this.world, z = this.cam.zoom; if (z < 1.6) return; const f = Math.max(5, 11 / z); let n = 0; g.textAlign = 'center'; g.textBaseline = 'middle';
    for (const v of w.villagers) { const q = v.words; if (!q || q.until < w.now || v.inside || v.under || n > 5) continue; n++; g.font = `600 ${f}px "Segoe UI", system-ui, sans-serif`; const L = g.measureText(q.t).width + f * 1.2, X = v.x * T, Y = v.y * T - 26 - f; g.fillStyle = q.up > 0 ? '#e6f3d2f0' : q.up < 0 ? '#f6dccff0' : '#f7ecd2f0'; g.fillRect(X - L / 2, Y - f * 0.85, L, f * 1.7); g.fillRect(X - 1.5, Y + f * 0.85, 3, 3); g.fillStyle = '#2a2018'; g.fillText(q.t, X, Y); }
    for (const q of w.circle.works) if (q.cure && (q.state === 'ask' || q.state === 'wait')) for (const t of q.tiles?.map((i) => ({ x: i % N, y: (i / N) | 0, w: 1, h: 1 })) ?? q.parts?.map((p) => ({ ...p, w: BUILDINGS[p.type].w, h: BUILDINGS[p.type].h })) ?? []) { g.strokeStyle = q.state === 'ask' ? '#fff3d8' : '#fff3d870'; g.lineWidth = 1; g.setLineDash([3, 3]); g.strokeRect(t.x * T + 1, t.y * T + 1, t.w * T - 2, t.h * T - 2); g.setLineDash([]); }
  }
  /** Gösterilen yer: halka, üstünde adı ve ilgili köylülerin başında ok. Kapatılana kadar durur. */
  spotMark(q, time) {
    const g = this.g, w = this.world, t = this.calm ? 0 : time, X = q.x * T, Y = q.y * T, R = (q.r ?? 2) * T + Math.sin(t * 3) * 1.5, f = Math.max(6, 13 / this.cam.zoom);
    for (const i of q.tiles ?? []) { g.fillStyle = '#ffd98a55'; g.fillRect((i % N) * T, ((i / N) | 0) * T, T, T); }
    for (const [c, k] of [['#17130fb0', 4], ['#ffd257', 2]]) { g.strokeStyle = c; g.lineWidth = k; g.beginPath(); g.arc(X, Y, R, 0, 7); g.stroke(); }
    for (const id of q.who ?? []) { const v = w.person(id); if (!v || v.inside || v.under) continue; const x = v.x * T, y = v.y * T - 22 + Math.sin(t * 4 + id) * 1.5; g.fillStyle = '#17130f'; g.fillRect(x - 4, y - 1, 8, 3); g.fillStyle = '#ffd257'; for (const [a, b, n] of [[-3, 0, 6], [-2, 1, 4], [-1, 2, 2]]) g.fillRect(x + a, y + b, n, 1); }
    if (!q.title) return; g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${f}px "Segoe UI", system-ui, sans-serif`; const L = g.measureText(q.title).width + f, y = Y - R - f; g.fillStyle = '#17130fe8'; g.fillRect(X - L / 2, y - f * 0.8, L, f * 1.6); g.fillStyle = '#ffd98a'; g.fillText(q.title, X, y);
  }
  /** Enerji açıkken: kalın renkli teller ve her yapının üstünde verdiği ya da istediği enerji. */
  powerMarks(only) {
    const g = this.g, w = this.world, f = Math.max(5, 10 / this.cam.zoom), tint = { ok: '#a9d67c', make: '#ffe08a', low: '#ffb347', slow: '#ffb347', dead: '#ff6a55', lone: '#ff6a55', idle: '#b9c0ba', off: '#b9c0ba' }, num = (n) => (Math.round(n * 10) / 10).toString().replace('.', ',');
    g.textAlign = 'center'; g.textBaseline = 'middle'; g.font = `700 ${f}px "Segoe UI", system-ui, sans-serif`;
    for (const q of w.grids) {
      if (only && !q.nodes.includes(only)) continue; const c = q.need > q.got * 1.01 ? (q.got > 0 ? '#ffb347' : '#ff6a55') : q.make > 0 ? '#a9d67c' : '#b9c0ba';
      for (const [k, n] of [['#17130fa0', 4], [c, 2]]) { g.strokeStyle = k; g.lineWidth = n; for (const [a, b] of q.wires) { g.beginPath(); g.moveTo((a.x + a.w / 2) * T, (a.y + a.h / 2) * T); g.lineTo((b.x + b.w / 2) * T, (b.y + b.h / 2) * T); g.stroke(); } }
      for (const b of q.nodes) { if (b.type === 'pole') continue; const s = w.powerState(b); if (!s) continue; const text = SOURCE[b.type] ? `+${num(w.outputOf(b))}` : b.type === 'flywheel' ? `%${Math.round(((b.charge ?? 0) / GRID.store) * 100)}` : s.k === 'off' ? 'kapalı' : s.k === 'idle' ? 'bekliyor' : s.k === 'lone' ? 'bağlı değil' : !(b.ask > 0) ? 'duruyor' : `${num(b.ask * (b.pw ?? 0))}/${num(b.ask)}`, L = g.measureText(text).width + f, x = (b.x + b.w / 2) * T, y = (b.y + b.h) * T - 4; g.fillStyle = '#17130fe8'; g.fillRect(x - L / 2, y - f * 0.7, L, f * 1.4); g.fillStyle = tint[s.k]; g.fillText(text, x, y); }
    }
  }
  overlay({ tool, hover, selected, planning, ping: pg, peek, spot }, time) {
    { const b = selected?.building, on = this.layerOn === 'power' || (tool?.kind === 'build' && BUILDINGS[tool.id].grid); if (on || (b?.built && this.world.isNode(b) && b.type !== 'stop')) this.powerMarks(on ? null : b); } if (spot) this.spotMark(spot, time);
    this.words(); const g = this.g, w = this.world; this.show = peek ?? (tool?.kind === 'build' ? tool.id : tool?.kind === 'link' ? 'stop' : null); if (this.show && this.show !== 'road') this.spotlight(this.show, time);
    const ring = (x, y, r, c) => { g.strokeStyle = c; g.lineWidth = 1; g.setLineDash([4, 3]); g.lineDashOffset = -time * 6; g.beginPath(); g.arc(x * T, y * T, r * T, 0, 7); g.stroke(); g.setLineDash([]); };
    const reach = (type, x, y, lv, mat) => { const d = BUILDINGS[type], r = w.rangeOf(type, lv, mat) + w.highGround(type, x, y); if (r) ring(x + d.w / 2, y + d.h / 2, r, d.light ? '#ffe9a3' : '#f0b25f'); };
    for (const id of w.lifts) { const b = w.byId.get(id); if (b) this.chevron(b, '#f0b25f'); }
    const tube = (a, b) => { g.lineCap = 'round'; for (const [c, k] of [['#17130fa0', 4], ['#ffe2a8', 2]]) { g.strokeStyle = c; g.lineWidth = k; g.setLineDash([4, 5]); g.lineDashOffset = this.calm ? 0 : -time * 8; g.beginPath(); g.moveTo((a.x + 0.5) * T, (a.y + 0.6) * T); g.lineTo((b.x + 0.5) * T, (b.y + 0.6) * T); g.stroke(); } g.setLineDash([]); g.lineCap = 'butt'; };
    if (selected?.building?.type === 'tunnel') { const m = w.mateOf(selected.building); if (m) tube(selected.building, m); else ring(selected.building.x + 0.5, selected.building.y + 0.5, TUNNEL.reach, '#ffe2a8'); }
    if (tool?.kind === 'build' && tool.id === 'tunnel' && hover) { const h = { x: Math.floor(hover.x), y: Math.floor(hover.y) }, m = w.tunnelFor(h.x, h.y); if (m) tube(m, h); else for (const b of w.buildings) if (b.type === 'tunnel' && !w.mateOf(b)) ring(b.x + 0.5, b.y + 0.5, TUNNEL.reach, '#ffe2a8'); }
    for (const v of w.villagers) if (v.tun) for (let k = 0; k < 3; k++) { g.fillStyle = k % 2 ? '#c8ab7ab0' : '#8a6a45b0'; g.fillRect(v.x * T - 4 + k * 3, v.y * T + (this.calm ? 0 : Math.sin(time * 9 + k * 2 + v.id) * 1.5), 2, 2); } // yer altından gidenin üstünde kıpırdayan toprak
    if (selected?.building) {
      const b = selected.building;
      g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.strokeRect(b.x * T - 0.5, b.y * T - 0.5, b.w * T + 1, b.h * T + 1);
      reach(b.type, b.x, b.y, b.lv, b.mat);
      if (b.type === 'barracks') { const p = w.postOf(b); ring(p.x, p.y, GUARD.leash, '#e88a7a'); }
    }
    const mark = selected?.camp; if (mark) ring(mark.x + 0.5, mark.y + 0.5, 5.6, TRIBES[mark.id].color);
    if (selected?.kin && !selected.kin.hide) { const u = selected.kin; g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.beginPath(); g.ellipse(u.x * T, u.y * T + 5, 7, 3.5, 0, 0, 7); g.stroke(); }
    this.route(selected?.unit?.genes ? selected.unit : selected?.kin, time);
    if (tool?.kind === 'zone' || this.layerOn === 'worth') this.zones(tool, hover, time);
    this.favors(tool, hover, time);
    const pt = pg ? (performance.now() - pg.t) / 1000 : 9; // tıklanan bildirimin yeri
    if (pt < 2.4) for (const k of this.calm ? [0.5] : [pt % 0.8, (pt + 0.4) % 0.8]) { g.globalAlpha = Math.max(0, 1 - pt / 2.4) * (1 - k / 0.9); g.strokeStyle = '#ffd98a'; g.lineWidth = 2; g.beginPath(); g.arc(pg.x * T, pg.y * T, 6 + k * 44, 0, 7); g.stroke(); g.globalAlpha = 1; }
    if (selected?.sight ?? selected?.fog) { const q = selected.sight ?? { ...selected.fog, w: 1, h: 1 }; g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.strokeRect(q.x * T - 0.5, q.y * T - 0.5, q.w * T + 1, q.h * T + 1); if (selected.sight) ring(q.x + q.w / 2, q.y + q.h / 2, SIGHTS[q.type].reach + 0.5, '#ffe9a3'); }
    if (selected?.ruin) { const q = selected.ruin; g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.strokeRect(q.x * T - 0.5, q.y * T - 0.5, q.w * T + 1, q.h * T + 1); }
    if (selected?.animal ?? selected?.dog) { const u = selected.animal ?? selected.dog; g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.beginPath(); g.ellipse(u.x * T, u.y * T + 5, 10, 4, 0, 0, 7); g.stroke(); }
    if (selected?.unit) { const u = selected.unit; if (!u.inside) { g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; g.beginPath(); g.ellipse(u.x * T, u.y * T + 5, 7, 3.5, 0, 0, 7); g.stroke(); } }
    if (selected?.unit?.genes) { // yaşayan yakınları
      const kin = w.kinOf(selected.unit);
      for (const [k, c] of [['mate', '#f4a3b4'], ['parents', '#8fcaf0'], ['kids', '#bfdc84'], ['siblings', '#d8c69a']]) for (const id of kin[k]) { const o = w.person(id); if (o && !o.inside) { g.fillStyle = c; g.fillRect(o.x * T - 2, o.y * T - 16, 4, 2); g.fillRect(o.x * T - 1, o.y * T - 14, 2, 1); } }
    }
    if (!tool && selected?.building?.built && w.sourceReach(selected.building.type)) this.sources(selected.building);
    if (tool?.kind === 'blueprint') return drawBlueprint(g, tool);
    if (!tool || !hover) return;
    if (tool.kind === 'build' && BUILDINGS[tool.id].grid && tool.at) { const d = BUILDINGS[tool.id]; g.strokeStyle = '#ffe08a'; g.lineWidth = 1.5; for (const b of w.linksFor(tool.id, tool.at.x, tool.at.y).slice(0, 6)) { g.beginPath(); g.moveTo((tool.at.x + d.w / 2) * T, (tool.at.y + d.h / 2) * T); g.lineTo((b.x + b.w / 2) * T, (b.y + b.h / 2) * T); g.stroke(); } }
    if (tool.kind === 'build' && BUILDINGS[tool.id].lode) for (const q of w.lodes) if (q.tiles && w.seesLode(q) && (w.canDig(q, { type: tool.id }) || !w.knowsLode(q))) { g.fillStyle = w.knowsLode(q) ? '#ffe2a838' : '#c9c5ba28'; for (const i of q.tiles) g.fillRect((i % N) * T, ((i / N) | 0) * T, T, T); }
    if (tool.kind === 'build' && tool.id === 'mine') for (const q of [...w.lodes.filter((l) => !l.tiles), ...w.sights.filter((s) => s.type === 'iron' && s.found)]) if ((q.left !== 0 || w.deepLode(q)) && !w.fog[q.y * N + q.x]) ring(q.x + 0.5, q.y + 0.5, 0.8, '#ffe2a8');
    if (tool.kind === 'build' && tool.at && w.sourceReach(tool.id)) this.sources({ ...tool.at, w: BUILDINGS[tool.id].w, h: BUILDINGS[tool.id].h, type: tool.id, vein: tool.vein });
    if (tool.kind === 'build' && tool.id === 'passage') { if (this.now0 !== (time * 2 | 0)) { this.now0 = time * 2 | 0; this.spots = w.passSpots(); } for (const b of this.spots) ring(b.x + 0.5, b.y + 0.5, 0.9, '#ff7a5c'); }
    if (tool.kind === 'link') { for (const q of w.camps) if (!q.lost && !w.fog[q.y * N + q.x]) ring(q.x + 0.5, q.y + 0.5, 5.6, TRIBES[q.id].color); return; }
    if (tool.kind === 'match') return ring(hover.x, hover.y, 0.7, '#f4a3b4');
    if (tool.kind === 'spell') return ring(hover.x, hover.y, w.spellOf(tool.id).radius, '#cfe0ff');
    const x = Math.floor(hover.x), y = Math.floor(hover.y);
    if (tool.kind === 'post') {
      const s = sprite('flag');
      g.drawImage(s, (x + 0.5) * T - 4, (y + 0.5) * T + 5 - s.height);
      return ring(x + 0.5, y + 0.5, DOGS[tool.b.breed]?.leash ?? GUARD.leash, w.walkCost(y * N + x) < Infinity ? '#e88a7a' : '#e2604f');
    }
    if (tool.kind === 'squad') {
      const list = tool.ids.map((id) => w.byId.get(id)).filter(Boolean), a = tool.from, wide = a && (a.x !== x || a.y !== y);
      const x0 = Math.min(a?.x ?? x, x), y0 = Math.min(a?.y ?? y, y), x1 = Math.max(a?.x ?? x, x), y1 = Math.max(a?.y ?? y, y), hit = wide ? w.squadsIn(x0, y0, x1, y1) : [];
      for (const b of w.buildings) if (b.type === 'barracks' && b.built) { const on = hit.includes(b) || (!wide && list.includes(b)); if (on) { g.fillStyle = '#e88a7a44'; g.fillRect(b.x * T, b.y * T, b.w * T, b.h * T); } g.strokeStyle = on ? '#fff0b8' : '#e88a7a'; g.lineWidth = 1; g.strokeRect(b.x * T - 0.5, b.y * T - 0.5, b.w * T + 1, b.h * T + 1); }
      if (wide) { g.strokeStyle = '#ffe2a8'; return g.strokeRect(x0 * T + 0.5, y0 * T + 0.5, (x1 - x0 + 1) * T - 1, (y1 - y0 + 1) * T - 1); }
      const line = (b, p, c) => { g.strokeStyle = c; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo((b.x + b.w / 2) * T, (b.y + b.h / 2) * T); g.lineTo(p.x * T, p.y * T); g.stroke(); g.setLineDash([]); };
      for (const b of list) line(b, w.postOf(b), '#e88a7a90');
      if (!list.length || w.buildingAt(x, y)?.type === 'barracks') return;
      const k = `${x},${y},${tool.ids},${w.day}`; if (tool.pk !== k) { tool.pk = k; tool.spots = w.squadSpots(list, x, y); }
      if (!tool.spots) return ring(x + 0.5, y + 0.5, 0.8, '#e2604f');
      const s = sprite('flag'); for (const p of tool.spots) { line(p.b, p, '#ffe2a8'); g.drawImage(s, p.x * T - 4, p.y * T + 5 - s.height); }
      const m = tool.spots[0]; return ring(m.x, m.y, GUARD.leash, '#e88a7a');
    }
    if (tool.kind === 'raise') {
      const a = tool.from ?? { x, y }, x0 = Math.min(a.x, x), y0 = Math.min(a.y, y), x1 = Math.max(a.x, x) + 1, y1 = Math.max(a.y, y) + 1;
      for (const b of w.buildings) if (w.canRaise(b)) { const hit = b.x < x1 && b.x + b.w > x0 && b.y < y1 && b.y + b.h > y0; if (hit) { g.fillStyle = '#a7c76555'; g.fillRect(b.x * T, b.y * T, b.w * T, b.h * T); } this.chevron(b, hit ? '#fff0b8' : '#a7c765'); }
      g.strokeStyle = '#ffe2a8'; g.lineWidth = 1; return g.strokeRect(x0 * T + 0.5, y0 * T + 0.5, (x1 - x0) * T - 1, (y1 - y0) * T - 1);
    }
    if (tool.kind === 'favor' || tool.kind === 'zone') return;
    if (tool.kind === 'magic' || tool.kind === 'divine') {
      const s = MAGIC[tool.id] ?? DIVINE[tool.id];
      if (tool.id === 'channel') { const a = tool.from ?? hover; g.fillStyle = '#5fb4d088'; for (const t of w.channelTiles(a.x, a.y, hover.x, hover.y)) g.fillRect((t % N) * T, ((t / N) | 0) * T, T, T); return; }
      ring(hover.x, hover.y, s.radius ?? 0.8, tool.kind === 'magic' ? '#a9f0ea' : '#ffe9a3'); const o = tool.held && (w.villagers.find((v) => v.id === tool.held) ?? w.enemies.find((e) => e.id === tool.held)); if (o) { g.strokeStyle = '#ffe9a3'; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(o.x * T, o.y * T); g.lineTo(hover.x * T, hover.y * T); g.stroke(); g.setLineDash([]); } return;
    }
    if (tool.kind === 'demolish') {
      const b = w.buildingAt(x, y) ?? w.planAt(x, y) ?? { x, y, w: 1, h: 1 };
      g.fillStyle = '#e2604f66'; return g.fillRect(b.x * T, b.y * T, b.w * T, b.h * T);
    }
    const p = tool.at, d = BUILDINGS[tool.id], mat = tool.mats?.[tool.id], ok = (planning ? w.canPlan(tool.id, p.x, p.y, mat) : w.canPlace(tool.id, p.x, p.y, mat)).ok, s = sprite(w.isSpan(tool.id) ? this.spanArt(tool.id, p.x, p.y) : tool.id, { mat, mask: tool.id === 'deck' ? w.deckMask(p.x, p.y) || undefined : undefined });
    g.globalAlpha = 0.7; g.drawImage(s, p.x * T, (p.y + d.h) * T - s.height); g.globalAlpha = 1;
    g.fillStyle = ok ? (planning ? '#6fb7e866' : '#a7c76544') : '#e2604f66'; g.fillRect(p.x * T, p.y * T, d.w * T, d.h * T);
    if (d.light || d.range) for (const b of w.buildings) if (b.type === tool.id) reach(b.type, b.x, b.y, b.lv, b.mat);
    reach(tool.id, p.x, p.y, 1, mat);
  }

  /** Seçili köylünün gideceği yol: kayan kesik çizgi ve varacağı yer. */
  route(v, time) {
    const e = v && !v.hide && this.world.errand(v); if (!e) return;
    const g = this.g, w = this.world, c = v.scare > w.now ? '#ff8a6a' : v.carry ? '#a8e08a' : '#ffe2a8', X = e.x * T, Y = e.y * T, W = e.w * T, H = e.h * T;
    if (!e.here) {
      const pts = [[v.x * T, v.y * T + 4]]; for (let k = v.path.length - 1; k >= 0; k--) pts.push([(v.path[k] % N + 0.5) * T, (((v.path[k] / N) | 0) + 0.5) * T + 4]);
      const draw = () => { g.beginPath(); pts.forEach((p, k) => (k ? g.lineTo(...p) : g.moveTo(...p))); g.stroke(); };
      g.lineJoin = g.lineCap = 'round'; g.strokeStyle = '#17130fa0'; g.lineWidth = 3.4; draw();
      g.strokeStyle = c; g.lineWidth = 1.8; g.setLineDash([5, 4]); g.lineDashOffset = this.calm ? 0 : -time * 14; draw(); g.setLineDash([]); g.lineCap = 'butt'; g.lineJoin = 'miter';
    }
    g.strokeStyle = '#17130fa0'; g.lineWidth = 3; g.strokeRect(X, Y, W, H); g.strokeStyle = c; g.lineWidth = 1.2; g.strokeRect(X, Y, W, H);
    const bob = this.calm ? 0 : Math.sin(time * 4) * 2, ax = Math.round(X + W / 2), ay = Math.round(Y - 8 - (e.b ? 14 : 4) + bob);
    for (const [k, o] of [['#17130f', 1], [c, 0]]) { g.fillStyle = k; for (let q = 0; q < 4; q++) g.fillRect(ax - 3 + q - o, ay + q - o, 7 - q * 2 + o * 2, 1 + o * 2); }
  }
  /** İmar alanları: boyama aracı ya da mahalle katmanı açıkken. */
  zones(tool, hover, time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(), on = (x, y, k) => x >= 0 && y >= 0 && x < N && y < N && w.zone[y * N + x] === k;
    for (let k = 1; k < ZONES.length; k++) for (const i of w.zoneTiles[k]) { const x = i % N, y = (i / N) | 0; if (x < x0 || x > x1 || y < y0 || y > y1) continue; const X = x * T, Y = y * T; g.fillStyle = `${ZONES[k].color}40`; g.fillRect(X, Y, T, T); g.fillStyle = ZONES[k].color; if (!on(x, y - 1, k)) g.fillRect(X, Y, T, 1); if (!on(x, y + 1, k)) g.fillRect(X, Y + T - 1, T, 1); if (!on(x - 1, y, k)) g.fillRect(X, Y, 1, T); if (!on(x + 1, y, k)) g.fillRect(X + T - 1, Y, 1, T); }
    if (tool?.kind !== 'zone' || !hover) return;
    const x = Math.floor(hover.x), y = Math.floor(hover.y), a = tool.from ?? { x, y }, X = Math.min(a.x, x), Y = Math.min(a.y, y), W = Math.abs(a.x - x) + 1, H = Math.abs(a.y - y) + 1, c = ZONES[tool.zone].color;
    g.fillStyle = `${c}50`; g.fillRect(X * T, Y * T, W * T, H * T); g.strokeStyle = c; g.lineWidth = 1.5; g.strokeRect(X * T, Y * T, W * T, H * T);
  }
  /** Öncelikli yerler: ağaç ve kaya alanlarının altın çerçevesi, binaların yıldızı; araç eldeyken seçilen alan. */
  favors(tool, hover, time) {
    const g = this.g, w = this.world, [x0, x1, y0, y1] = this.seen(), on = (x, y) => x >= 0 && y >= 0 && x < N && y < N && w.favor[y * N + x], held = tool?.kind === 'favor';
    for (const i of w.favs) { const x = i % N, y = (i / N) | 0; if (x < x0 || x > x1 || y < y0 || y > y1 || (w.terrain[i] !== FOREST && w.terrain[i] !== STONE)) continue;
      const X = x * T, Y = y * T; g.fillStyle = held ? '#ffd96b48' : '#ffd96b22'; g.fillRect(X, Y, T, T); g.fillStyle = held ? '#ffd96b' : '#ffd96bb0';
      if (!on(x, y - 1)) g.fillRect(X, Y, T, 1); if (!on(x, y + 1)) g.fillRect(X, Y + T - 1, T, 1); if (!on(x - 1, y)) g.fillRect(X, Y, 1, T); if (!on(x + 1, y)) g.fillRect(X + T - 1, Y, 1, T); }
    for (const b of w.buildings) if (b.first && b.x <= x1 && b.y <= y1 && b.x + b.w > x0 && b.y + b.h > y0) this.star((b.x + b.w) * T - 3, b.y * T + 1);
    for (const b of w.buildings) if (b.push && b.x <= x1 && b.y <= y1 && b.x + b.w > x0 && b.y + b.h > y0) this.star(b.x * T + 5, b.y * T + 1, '#ff8a4a'); // yoğunlaştırılan bina
    if (!held || !hover) return;
    const x = Math.floor(hover.x), y = Math.floor(hover.y), a = tool.from ?? { x, y }, X = Math.min(a.x, x), Y = Math.min(a.y, y), W = Math.abs(a.x - x) + 1, H = Math.abs(a.y - y) + 1;
    g.fillStyle = '#ffd96b22'; g.fillRect(X * T, Y * T, W * T, H * T); g.strokeStyle = '#ffd96b'; g.lineWidth = 1; g.setLineDash([4, 3]); g.lineDashOffset = -time * 6; g.strokeRect(X * T + 0.5, Y * T + 0.5, W * T - 1, H * T - 1); g.setLineDash([]);
  }
  star(x, y, tint = '#ffd96b') { const g = this.g; for (const [c, o] of [['#17130f', 1], [tint, 0]]) { g.fillStyle = c; for (const [a, b, m, n] of [[3, 0, 1, 7], [0, 2, 7, 2], [1, 4, 5, 1], [1, 5, 2, 1], [4, 5, 2, 1]]) g.fillRect(x + a - 4 - o, y + b - 3 - o, m + o * 2, n + o * 2); } }
  /** Yükselebilen ya da sıradaki binanın üstündeki ok. */
  chevron(b, c) { const g = this.g, x = Math.round((b.x + b.w / 2) * T), y = Math.round((b.y + b.h) * T) - 9; for (const [k, o] of [['#17130f', 1], [c, 0]]) { g.fillStyle = k; for (let i = 0; i < 4; i++) g.fillRect(x - i - o, y + i - o, 1 + i * 2 + o * 2, 1 + o * 2); g.fillRect(x - 1 - o, y + 4 - o, 3 + o * 2, 3 + o * 2); } }
  /** Küçük haritanın gösterdiği pencere: { x, y, n } kare. */
  miniView() {
    if (N <= 384) return { x: 0, y: 0, n: N }; const w = this.world;
    if (this.mvOf !== w || (this.mvKey !== w.fogLeft && !(performance.now() - this.mvT < 3000))) {
      this.mvOf = w; this.mvKey = w.fogLeft; this.mvT = performance.now(); let far = 80; const cx = w.hx, cy = w.hy;
      for (let y = 0; y < N; y += 6) for (let x = 0; x < N; x += 6) if (!w.fog[y * N + x]) { const d = Math.max(Math.abs(x - cx), Math.abs(y - cy)); if (d > far && !w.cores.some((q) => Math.abs(q.x - x) < 6 && Math.abs(q.y - y) < 6)) far = d; }
      const half = Math.min(N / 2, Math.ceil((far + 12) / 32) * 32), put = (c) => Math.max(0, Math.min(N - half * 2, c - half)); this.mv = { x: put(cx), y: put(cy), n: half * 2 };
    } return this.mv;
  }
  minimap() {
    // Büyük haritada küçük harita bilinen toprakları gösterir, keşfettikçe genişler. Resim en çok 256 nokta: kareler seyrek okunur.
    const w = this.world, m = this.mini, S = 200, v = this.miniView(), n = Math.min(v.n, 256), stride = v.n / n, k = S / v.n, img = (this.mimg?.width === n ? this.mimg : (this.mimg = new ImageData(n, n))), D = img.data;
    const cold = w.season.id === 'winter', C = { [GRASS]: cold ? [190, 202, 208] : [112, 152, 74], [FOREST]: cold ? [92, 116, 108] : [44, 88, 48], [STONE]: [152, 146, 138], [WATER]: [58, 126, 148] };
    const stamp = performance.now(), fresh = this.mtmp && stamp - this.mlast < (N > 128 ? 900 : 300) && this.mfor === v.n; // zemin seyrek, işaretler her seferinde
    if (!fresh) for (let p = 0; p < n * n; p++) {
      const i = (v.y + Math.floor(((p / n) | 0) * stride)) * N + v.x + Math.floor((p % n) * stride);
      let c = C[w.terrain[i]] ?? (w.hill[i] ? [126, 110, 82] : [236, 214, 140]); const land = w.lands?.[i]; if (land && w.terrain[i] === GRASS && !(cold && LAND_IDS[land] !== 'red')) c = LANDS[LAND_IDS[land]].color;
      if (w.hill[i] === 1) c = c.map((v) => Math.min(255, v + 18)); else if (w.hill[i] === 2) c = [176, 156, 110];
      if (w.ford[i]) c = [190, 200, 160];
      if (w.corrupt[i]) c = [74, 30, 70];
      if (w.fog[i]) c = [66, 77, 84];
      const b = w.bmap[i] && w.byId.get(w.bmap[i]);
      if (b) c = b.type === 'center' ? [255, 170, 70] : b.type === 'light' ? [255, 240, 180] : [225, 205, 165];
      D[p * 4] = c[0]; D[p * 4 + 1] = c[1]; D[p * 4 + 2] = c[2]; D[p * 4 + 3] = 255;
    }
    if (this.mtmp?.width !== n) { this.mtmp = Object.assign(document.createElement('canvas'), { width: n, height: n }); if (fresh) this.mtmp.getContext('2d').putImageData(img, 0, 0); }
    if (!fresh) { this.mtmp.getContext('2d').putImageData(img, 0, 0); this.mlast = stamp; this.mfor = v.n; }
    m.setTransform(1, 0, 0, 1, 0, 0); m.imageSmoothingEnabled = v.n > S; m.drawImage(this.mtmp, 0, 0, S, S); m.setTransform(1, 0, 0, 1, -v.x * k, -v.y * k);
    m.lineWidth = 1.5; m.strokeStyle = '#17130f'; for (const l of w.lines) { m.beginPath(); for (let j = 0; j < l.path.length; j += 3) { const p = l.path[j]; m[j ? 'lineTo' : 'moveTo']((p % N) * k, ((p / N) | 0) * k); } m.strokeStyle = VEHICLES[l.kind].rail ? '#f0f4f6' : '#e2c05a'; m.stroke(); }
    if (this.show) for (const b of w.buildings) if (b.type === this.show) { const q = Math.max(4, b.w * k); m.fillStyle = '#17130f'; m.fillRect(b.x * k - 1.5, b.y * k - 1.5, q + 3, q + 3); m.fillStyle = '#ffe34d'; m.fillRect(b.x * k, b.y * k, q, q); }
    const warn = w.phase !== 'day' || w.phaseLeft < 30;
    const rim = (a, o) => Math.max(o + 5 / k, Math.min(o + v.n - 5 / k, a)); // pencerenin dışındaki çekirdek kenarda, kendi yönünde görünür
    for (const q of w.cores) if (q.hp > 0) { const c = { ...q, x: rim(q.x, v.x), y: rim(q.y, v.y) };
      m.fillStyle = '#ff7db8'; m.fillRect(c.x * k - 2, c.y * k - 2, 6, 6);
      if (warn && w.forecast?.from.includes(c.id)) { m.strokeStyle = '#ffcf6b'; m.lineWidth = 2; m.strokeRect(c.x * k - 6, c.y * k - 6, 14, 14); }
    }
    const land = w.forecast?.landing ?? -1;
    if (warn && land >= 0) { m.strokeStyle = '#ffcf6b'; m.lineWidth = 2; m.strokeRect((land % N) * k - 6, ((land / N) | 0) * k - 6, 14, 14); }
    for (const q of w.lodes) if (q.tiles && q.left > 0 && w.seesLode(q)) { m.fillStyle = '#17130f'; m.fillRect(q.x * k - 3, q.y * k - 3, 7, 7); m.fillStyle = VEIN_TINT[w.knowsLode(q) ? q.type : 'unknown'][1]; m.fillRect(q.x * k - 2, q.y * k - 2, 5, 5); }
    for (const q of w.ruins) if (!w.fog[q.y * N + q.x]) { m.fillStyle = '#17130f'; m.fillRect(q.x * k - 1, q.y * k - 1, 7, 7); m.fillStyle = '#ffd96b'; m.fillRect(q.x * k, q.y * k, 5, 5); }
    for (const q of w.camps ?? []) if (!w.fog[q.y * N + q.x]) { m.fillStyle = '#17130f'; m.fillRect(q.x * k - 5, q.y * k - 5, 10, 10); m.fillStyle = q.lost ? '#6a5a70' : TRIBES[q.id].color; m.fillRect(q.x * k - 4, q.y * k - 4, 8, 8); }
    for (const q of [...(w.freeYurts ?? []).filter((o) => o.known), ...(w.oldHomes ?? [])]) { const X = q.x * k, Y = q.y * k; m.fillStyle = '#17130f'; m.fillRect(X - 1, Y - 8, 2, 9); m.fillRect(X, Y - 9, 8, 6); m.fillStyle = q.b ? (q.folk.length ? '#ff8a3c' : '#b9a58a') : '#8fe08a'; m.fillRect(X + 1, Y - 8, 6, 4); }
    if (w.move) { m.strokeStyle = '#ffe34d'; m.lineWidth = 1.5; m.beginPath(); w.move.path.forEach((i, j) => { if (j % 4 === 0) m[j ? 'lineTo' : 'moveTo']((i % N) * k, ((i / N) | 0) * k); }); m.stroke(); const p = w.movePoint(w.move.d); m.fillStyle = '#fff'; m.fillRect(p.x * k - 3, p.y * k - 3, 6, 6); }
    for (const e of w.errands ?? []) { const p = w.errandPoint(e); if (p) { m.fillStyle = e.us ? '#8fd0ff' : '#ffd58a'; m.fillRect(p.x * k - 2, p.y * k - 2, 4, 4); } }
    m.fillStyle = '#fff'; for (const p of w.kinfolk ?? []) if (p.way) m.fillRect(p.x * k - 1, p.y * k - 1, 3, 3);
    m.fillStyle = '#ff5a48'; for (const e of w.enemies) if (!e.home) { const q = e.type === 'warden' ? 7 : 3; m.fillRect(e.x * k - q / 2, e.y * k - q / 2, q, q); }
    m.strokeStyle = '#fff'; m.lineWidth = 1;
    const vw = innerWidth / this.px * k, vh = innerHeight / this.px * k;
    m.strokeRect(this.cam.x * k - vw / 2, this.cam.y * k - vh / 2, vw, vh);
  }
}
