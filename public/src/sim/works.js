// Öncelikli kaynak yerleri, sağlam köprü, kurulma adımları ve köylünün yolculuğu. Yöntemler World sınıfına eklenir (world.js sonu).
import { PIT, MACHINE, N, FOREST, STONE, WATER, BUILDINGS, CROP, CRAFT, BUILD, VILLAGER, PUSH, WITS } from './data.js';

const at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
const SIDES = [[0, -1, 1], [1, 0, 2], [0, 1, 4], [-1, 0, 8]];

const PLUG = { most: 600, wide: 10 }; // most: taranan en çok kare (daha genişi açık arazi sayılır), wide: kapanınca sorun olan cep
export const Works = {
  // ---------- öncelikli yerler ----------
  /** favor: işaretli ağaç ve kaya kareleri (kayda girer), favs: aynısının listesi. Binaların işareti b.first'tir. */
  markFavs() { this.favs = []; for (let i = 0; i < N * N; i++) if (this.favor[i]) this.favs.push(i); },
  /** Biten kaynağın işareti kalkar; yeniden büyüyen ağaç işaretsiz doğar. */
  unfavor(i) { if (this.favor[i]) { this.favor[i] = 0; this.favs = this.favs.filter((q) => q !== i); } },
  /** Öncelik verilebilen bina: şantiye, tarla, iskele, tapınak, kil ocağı ve atölyeler. */
  canFavor(b) { return b.type !== 'center' && (!b.built || !!CROP[b.type] || !!CRAFT[b.type] || b.type === 'shrine' || b.type === 'claypit' || PIT.types.includes(b.type) || b.type === 'herbalist' || b.type === 'nursery'); },
  /** Alandaki işaretlenebilir ağaç, kaya ve binalar. */
  favorIn(x0, y0, x1, y1) {
    const tiles = [], builds = new Set();
    for (let y = Math.max(0, y0); y <= Math.min(N - 1, y1); y++) for (let x = Math.max(0, x0); x <= Math.min(N - 1, x1); x++) {
      const i = at(x, y), b = this.buildingAt(x, y);
      if (this.fog[i]) continue;
      if (b) { if (this.canFavor(b)) builds.add(b); } else if (this.terrain[i] === FOREST || this.terrain[i] === STONE) tiles.push(i);
    }
    return { tiles, builds: [...builds] };
  },
  /** Alanı öncelikli yapar; hepsi zaten işaretliyse işareti kaldırır. */
  setFavor(x0, y0, x1, y1) {
    const { tiles, builds } = this.favorIn(x0, y0, x1, y1), n = tiles.length + builds.length;
    const on = !(tiles.every((i) => this.favor[i]) && builds.every((b) => b.first));
    for (const i of tiles) this.favor[i] = on ? 1 : 0;
    for (const b of builds) if (on) b.first = true; else delete b.first;
    if (tiles.length) this.markFavs();
    return { n, on, wood: tiles.filter((i) => this.terrain[i] === FOREST).length, stone: tiles.filter((i) => this.terrain[i] === STONE).length, builds: builds.length };
  },
  clearFavor() { this.favor.fill(0); this.favs = []; for (const b of this.buildings) delete b.first; },
  /** nearest() için ek uzaklık: öncelikli bina her zaman öne geçer. */
  pull(b) { return b.first ? -1000 : 0; },
  /** Alandaki kışlalar; alanda bekçi duruyorsa onun kışlası da girer. */
  squadsIn(x0, y0, x1, y1) {
    const ids = new Set(this.villagers.filter((v) => v.guard && !v.inside && v.x >= x0 && v.x < x1 + 1 && v.y >= y0 && v.y < y1 + 1).map((v) => v.guard));
    return this.buildings.filter((b) => b.type === 'barracks' && b.built && (ids.has(b.id) || (b.x <= x1 && b.x + b.w > x0 && b.y <= y1 && b.y + b.h > y0)));
  },
  /** Kışlaların bekçileri hedefin çevresinde yan yana nereye dizilir? Yer yoksa null. Başka kışlanın durduğu kareler boş bırakılır. */
  squadSpots(list, x, y) {
    x = Math.floor(x); y = Math.floor(y);
    const row = (b, px, py) => Array.from({ length: Math.max(1, b.want ?? 0, this.guardsOf(b).length) }, (_, i) => [px + i - 1, py]), taken = new Set(), key = ([a, b]) => b * N + a, near = [], out = [];
    for (const b of this.buildings) if (b.post && !list.includes(b)) for (const t of row(b, Math.floor(b.post.x), Math.floor(b.post.y))) taken.add(key(t));
    for (let ty = y - 8; ty <= y + 8; ty++) for (let tx = x - 8; tx <= x + 8; tx++) near.push([tx, ty, Math.hypot(tx - x, (ty - y) * 1.6)]);
    near.sort((a, b) => a[2] - b[2]);
    for (const b of list) {
      const p = near.find(([tx, ty, d]) => (out.length || d <= 4) && row(b, tx, ty).every((t) => t[0] >= 0 && t[1] >= 0 && t[0] < N && t[1] < N && !taken.has(key(t)) && this.walkCost(key(t)) < Infinity) && this.fromFire({ x: tx, y: ty, w: 1, h: 1 }));
      if (!p) return null;
      for (const t of row(b, p[0], p[1])) taken.add(key(t));
      out.push({ b, x: p[0] + 0.5, y: p[1] + 0.5 });
    }
    return out.length ? out : null;
  },
  sendSquads(list, x, y) { const spots = this.squadSpots(list, x, y); for (const s of spots ?? []) s.b.post = { x: s.x, y: s.y }; return !!spots; },
  canPush(b) { return !!b?.built && (!!PUSH.of[b.type] || !!MACHINE[b.type]?.fast); },
  setPush(b, on) { if (!this.canPush(b)) return false; if (on) b.push = true; else delete b.push; return true; },
  /** Yoğunlaştırılan binada boş yer varsa dinlenmiş köylü önce oraya gider; yoksa null. */
  pushJob(v) {
    if (v.tired) return null; // yorgun olan sırasını başkasına bırakır
    const night = this.phase === 'night', foes = this.raiders, has = (k) => (this.res[k] ?? 0) >= this.cap;
    const b = this.nearest(v, this.buildings.filter((b) => {
      const kind = b.push && b.built && PUSH.of[b.type];
      if (!kind || !(this.priority[kind] > 0) || this.buildingCorrupted(b) || (this.unreachable.get('b' + b.id) ?? -1) > this.now) return false;
      if (kind === 'craft' ? this.craftBlock(b) : kind === 'lore' ? !this.tech.active : has(kind === 'mana' ? 'mana' : this.cropOf(b)) || (kind !== 'mana' && !this.cropOf(b))) return false;
      if ((night && !this.nightSpot({ kind, id: b.id })) || foes.some((e) => Math.hypot(e.x - b.x, e.y - b.y) < WITS.avoid)) return false;
      return this.villagers.reduce((s, o) => s + (o.job?.id === b.id ? 1 : 0), 0) < this.perk(b, 'slots') && this.canReach(v, b);
    }));
    return b && { kind: PUSH.of[b.type], id: b.id };
  },
  /** İşaretli karelerden köylüye en uygunu; yoksa -1. free: karenin alınabilir olduğunu söyler. */
  favoredTile(v, want, free, haul) {
    let best = -1, bd = Infinity;
    for (const i of this.favs) if (this.terrain[i] === want) {
      const x = i % N, y = (i / N) | 0, d = Math.hypot(x - v.x, y - v.y) + haul(x, y);
      if (d < bd && free(i, x, y)) { bd = d; best = i; }
    }
    return best;
  },

  // ---------- sağlam köprü ----------
  /** Köprü ayağının yer kuralı; uygunsa null. Kıyıdan başlar, kare kare uzar. */
  deckIssue(x, y) {
    if (!inside(x, y)) return 'Harita dışı';
    if (this.terrain[at(x, y)] !== WATER && this.terrain[at(x, y)] !== STONE) return 'Suyun ya da kayalığın üstüne kurulur';
    const c = this.center, { label } = this.getRegions(), home = new Set();
    for (let ty = c.y - 1; ty <= c.y + c.h; ty++) for (let tx = c.x - 1; tx <= c.x + c.w; tx++) home.add(label[at(tx, ty)]);
    home.delete(0);
    for (const [dx, dy] of SIDES) if (inside(x + dx, y + dy) && (home.has(label[at(x + dx, y + dy)]) || this.buildingAt(x + dx, y + dy)?.type === 'deck' || this.planAt(x + dx, y + dy)?.type === 'deck')) return null;
    return 'Köyden yürünebilen bir kıyıdan başlayıp uzat';
  },
  /** Köprü parçasının açık yanları (1 yukarı, 2 sağ, 4 aşağı, 8 sol): korkuluk çizilmez. */
  deckMask(x, y) {
    let m = 0;
    for (const [dx, dy, bit] of SIDES) if (inside(x + dx, y + dy)) {
      const i = at(x + dx, y + dy), t = this.buildingAt(x + dx, y + dy)?.type;
      if (t ? this.isSpan(t) : this.terrain[i] < STONE || this.ford[i]) m |= bit;
    }
    return m;
  },

  // ---------- kurulma adımları ----------
  /** Şantiyenin adımı: { kind, i: adım, u: adımın içindeki ilerleme, names, name, cuts: adım sınırları }. */
  stageOf(b) {
    const kind = BUILD.kinds[b.type] ?? 'house', { names, from } = BUILD.steps[kind], p = Math.min(1, b.progress);
    let i = 0; while (i + 1 < from.length && p >= from[i + 1]) i++;
    const wood = this.treeUnder(b) >= 0, all = wood || b.cut !== undefined ? ['Ağaçlar kesiliyor', ...names] : names, now = all.length - names.length + i;
    return { kind, i: wood ? -1 : i, u: (p - from[i]) / ((from[i + 1] ?? 1) - from[i]), names: all, step: wood ? 0 : now, name: wood ? all[0] : names[i], cuts: from.slice(1) };
  },
  /** Kurmak için gereken emek (sn). */
  buildWork(b) { const d = BUILDINGS[b.type]; return d.build * (d.drag ? 1 : BUILD.pace); },

  // ---------- kapanan yollar ----------
  /** Bu bina köyü ikiye böler mi? Bitince iki yanı arasında başka yol kalmıyor ve kapanan cep ateşe, depoya değiyor ya da genişse evet. Duvar ve kapı oyuncunun bilerek çektiği hattır. */
  seals(type, x, y) {
    const d = BUILDINGS[type]; if (type === 'road' || type === 'avenue' || type === 'farm' || type === 'garden' || type === 'passage' || type === 'tunnel' || d.bloom || d.span || d.deck || d.shore || this.isBarrier(type) || this.isSoft(type)) return false;
    const shut = (tx, ty) => { if (tx < 0 || ty < 0 || tx >= N || ty >= N || (tx >= x && tx < x + d.w && ty >= y && ty < y + d.h)) return true; const i = ty * N + tx, b = this.bmap[i] && this.byId.get(this.bmap[i]); return this.walkCost(i) === Infinity || (!!b && !b.built && !['farm', 'garden', 'gate', 'passage', 'tunnel'].includes(b.type) && !this.isSoft(b.type)); };
    const ring = []; for (let i = x - 1; i <= x + d.w; i++) ring.push([i, y - 1]); for (let i = y; i <= y + d.h; i++) ring.push([x + d.w, i]); for (let i = x + d.w - 1; i >= x - 1; i--) ring.push([i, y + d.h]); for (let i = y + d.h - 1; i >= y; i--) ring.push([x - 1, i]);
    const doors = (b, but) => { for (let ty = b.y - 1; ty <= b.y + b.h; ty++) for (let tx = b.x - 1; tx <= b.x + b.w; tx++) if (!shut(tx, ty) && !but?.has(ty * N + tx)) return true; return false; };
    const needs = (b) => !!b && b.type !== 'center' && !this.isBarrier(b.type) && !this.isSoft(b.type) && !(b.built && this.isTower(b.type)) && !['road', 'avenue', 'farm', 'garden', 'passage', 'tunnel'].includes(b.type) && !BUILDINGS[b.type].span; // köylünün varması gereken bina
    const near = new Set(ring.concat([[x - 1, y - 1], [x + d.w, y - 1], [x - 1, y + d.h], [x + d.w, y + d.h]]).filter(([a, b]) => a >= 0 && b >= 0 && a < N && b < N).map(([a, b]) => this.byId.get(this.bmap[b * N + a])).filter(needs));
    for (const b of near) if (!doors(b) && this.fromFire(b)) return true; // komşusunun son girişini kapatır
    const free = ring.map(([a, b]) => !shut(a, b)), parts = ring.filter((_, i) => free[i] && !free[(i + ring.length - 1) % ring.length]); if (parts.length < 2) return false; // çevresi tek parça: bölemez
    for (const [sx, sy] of parts) {
      const seen = new Set([sy * N + sx]), list = [[sx, sy]], touched = new Set(); let core = false;
      for (let k = 0; k < list.length && list.length < PLUG.most; k++) for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const tx = list[k][0] + dx, ty = list[k][1] + dy, i = ty * N + tx; if (tx < 0 || ty < 0 || tx >= N || ty >= N || seen.has(i)) continue;
        const b = this.byId.get(this.bmap[i]); if (!shut(tx, ty)) { seen.add(i); list.push([tx, ty]); } else if (BUILDINGS[b?.type]?.depot) core = true;
      }
      if (list.length < PLUG.most) for (const [a, b] of list) for (let ty = b - 1; ty <= b + 1; ty++) for (let tx = a - 1; tx <= a + 1; tx++) { const q = tx >= 0 && ty >= 0 && tx < N && ty < N && this.byId.get(this.bmap[ty * N + tx]); if (needs(q)) touched.add(q); } // çaprazdan da girilir
      if (list.length < PLUG.most && !parts.every(([a, b]) => seen.has(b * N + a)) && (core || list.length >= PLUG.wide || [...touched].some((b) => !doors(b, seen)))) return true;
    }
    return false;
  },
  /** Dışarıdaki yetişkinlerin en az ikisi ateşe ulaşamıyor mu? */
  splitVillage() { const { label } = this.getRegions(), home = {}; for (const v of this.adults) if (!v.inside && !v.away) { const l = label[Math.floor(v.y) * N + Math.floor(v.x)]; if (l) home[l] = (home[l] ?? 0) + 1; } return Object.values(home).filter((n) => n > 1).length > 1; },

  // ---------- yolculuk ----------
  /** Köylü (ya da komşu) şu an nereye gidiyor? { x, y, w, h, b, steps, time, here } ya da null. here: vardı, orada çalışıyor. */
  errand(v) {
    if (v.inside) return null;
    if (!v.path?.length) {
      const j = v.job, b = j?.id && this.byId.get(j.id);
      if (!v.working || !j) return null;
      if (b) return { x: b.x, y: b.y, w: b.w, h: b.h, b, steps: 0, time: 0, here: true };
      return j.tile === undefined ? null : { x: j.tile % N, y: (j.tile / N) | 0, w: 1, h: 1, steps: 0, time: 0, here: true };
    }
    const [x, y] = v.goal ? v.goal.split(',').map(Number) : [v.path[0] % N, (v.path[0] / N) | 0], q = this.buildingAt(x, y), b = q && q.x === x && q.y === y ? q : undefined;
    const speed = VILLAGER.speed * (v.skill ? this.paceOf(v) : 1);
    return { x, y, w: b?.w ?? 1, h: b?.h ?? 1, b, steps: v.path.length, time: v.path.reduce((s, i) => s + Math.max(0.5, this.lair[i] ? 1 : Math.min(9, this.walkCost(i))), 0) / speed, here: false };
  },
};
