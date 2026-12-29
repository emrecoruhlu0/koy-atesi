// Sonradan gelenler: eski ocak, kara kökler, galeriye giren kazıcılar ve donan nehir. Yöntemler World sınıfına eklenir (world.js sonu).
// b.old: eski ocak. b.pest = { n, hp }: galerideki kazıcılar. w.rootsCut: kesilen kök, w.iceBreak: akşamları buz kırılsın mı. ice kayda yazılmaz, günden çıkar.
import { N, STONE, SEASON_DAYS, BUILDINGS } from './data.js';
import { dice } from './lore.js';
import { ROCK } from './below.js';

/** need: karanlığın geri dönmemesi için kesilecek kök. */
export const ROOT = { need: 3, cuts: 7, mana: 25, burn: 0.12, rest: 2, soft: 0.12 };
export const PEST = { day: 6, far: 7, chance: 0.14, hp: 26, dps: 1.1, hurt: 5, least: 0.35, stone: 12 };
export const ICE = { pace: 1.15, siege: 1.3, near: 13, hurt: 0.5 };
const WHO = ['Kara Temel', 'Hatice Usta', 'Topal Yakup', 'Zehra Kalfa', 'Sessiz Musa'];

export const Deep = {
  // ---------- eski ocak ----------
  /** Kalıntı temizlenince ocak köyün olur: kısa bir galeri, paslı ray, biraz cevher ve bir defter. Yer uygun değilse null. */
  wakeOldMine(r) {
    const t = ['coal', 'ore', 'salt'][Math.floor(dice(this.seed, r.x, 811) * 3)], d = BUILDINGS.mine; let spot = null;
    for (let k = 0; k < 49 && !spot; k++) { const x = r.x + [0, 1, -1, 2, -2, 3, -3][k % 7], y = r.y + [0, 1, -1, 2, -2, 3, -3][(k / 7) | 0]; let ok = x > 1 && y > 1 && x < N - 4 && y < N - 4; for (let b = 0; ok && b < d.h; b++) for (let a = 0; ok && a < d.w; a++) { const i = (y + b) * N + x + a; if (this.bmap[i] || this.terrain[i] || this.road[i] || this.hill[i]) ok = false; } if (ok) spot = { x, y }; }
    if (!spot) return null; const q = { type: t, x: spot.x, y: spot.y, left: 70, name: 'Eski ocağın damarı' }; this.lodes.push(q);
    for (let b = 0; b < d.h; b++) for (let a = 0; a < d.w; a++) this.corrupt[(spot.y + b) * N + spot.x + a] = 0; const b = this.addBuilding('mine', spot.x, spot.y, true); b.old = WHO[Math.floor(dice(this.seed, r.x, 812) * WHO.length)]; b.canary = true; b.vein = this.veinKey(q); this.reindex(); this.field = this.regions = null;
    const f = this.floorOf(b); if (f) { for (let n = 0; n < 9; n++) { const c = this.nextCut(b, f); if (c.again) break; this.openCut(b, f, c.tile); } f.rail = 5; }
    this.say(`Eski ocak köyün oldu. ${b.old} adında birinin defteri bulundu: “Ray sağlam, damar bitmedi. Ama dipte mor bir kök var, ona vurmayın.”`, 'good', b.x, b.y); this.chronicle(`${b.old}’in eski ocağı yeniden açıldı.`, 'build'); return b;
  },

  // ---------- kara kök ----------
  /** Kattaki kökler: yalnız en derin katmanda ve eski ocakta. Kök, işaret konmadan kesilmez. */
  rootsIn(b, f) { const { rock } = this.rockOf(b, f), t = this.treeOf(f); let n = 0; for (let i = 0; i < rock.length; i++) if (rock[i] === ROCK.root && !t.open.has(i)) n++; return n; },
  /** Kök koptu: karanlık acır. Zaferden sonra yarıklar seyrekleşir, üç kökten sonra hiç açılmaz. */
  rootCut(b, v) {
    this.rootsCut = (this.rootsCut ?? 0) + 1; this.gain('mana', ROOT.mana); this.emit({ type: 'cleanse', x: b.x + 1, y: b.y + 1 }); this.mood(4); const left = Math.max(0, ROOT.need - this.rootsCut);
    for (const c of this.cores) if (c.hp > 0) c.hp = Math.max(1, c.hp - c.maxHp * ROOT.burn); if (this.free && left) this.free.next += ROOT.rest; if (v) { this.remember(v, 'Yerin dibinde kara kökü kesti'); this.crownHero(v, 'root'); }
    this.say(left ? `Kara kök kesildi, yukarıdaki çekirdekler sarsıldı. ${left} kök daha kesilirse karanlık bir daha dönemez.` : 'Son kök de kesildi. Karanlık bu toprağa bir daha kök salamaz.', 'good', b.x, b.y); this.chronicle(left ? 'Yerin dibinde bir kara kök kesildi.' : 'Karanlığın son kökü kesildi.', 'dark');
  },
  get rootless() { return (this.rootsCut ?? 0) >= ROOT.need; },

  // ---------- kazıcılar ----------
  pestDawn() {
    for (const b of this.buildings) {
      if (!b.floors || b.pest || this.day < PEST.day || !this.cores.some((c) => c.hp > 0) || !this.lodeOf(b)) continue; const f = this.floorOf(b, false); if (!f || this.faceDist(b) < PEST.far || dice(this.seed, this.day * 31 + b.id, 821) > PEST.chance * (b.mineGate ? 0.5 : 1)) continue;
      if (this.triggerGalleryTrap?.(b)) continue;
      const n = 1 + (dice(this.seed, this.day * 31 + b.id, 822) < 0.4 ? 1 : 0); b.pest = { n, hp: PEST.hp * n * (b.canary ? 0.6 : 1) * (b.mineGate ? 0.6 : 1) };
      this.say(`${BUILDINGS[b.type].name}: galerinin dibinden ${n > 1 ? 'iki kazıcı' : 'bir kazıcı'} çıktı.${b.canary ? ' Kanarya erken haber verdi.' : ''} Madenciler kazmayla kovalıyor.`, 'warning', b.x, b.y);
    }
  },
  /** Kazı yerindeki madenci kazıcıya vurur. Kimse ölmez: canı azalan yukarı çıkar. Kovalanıyorsa true. */
  chasePest(v, b, f, dt) {
    const p = b.pest; if (!p) return false; p.hp -= dt * PEST.dps * (1 + (v.kit?.pick ?? 0) * 0.25) * this.trait(v, 'dps', 1); v.working = true; p.t = (p.t ?? 0) + dt; if (Math.floor(p.t * 1.2) !== Math.floor((p.t - dt) * 1.2)) { v.hit = this.now; this.emit({ type: 'pick', x: b.x + 0.5, y: b.y + 0.5, deep: 1 }); }
    if (p.t > 4) { p.t = 0; const low = this.maxHp(v) * PEST.least; if (v.hp > low) v.hp = Math.max(low, v.hp - PEST.hurt * (b.mineGate ? 0.5 : 1)); this.suffer(v, 'fear', 1, b.x, b.y); if (v.hp <= low + 1) { v.rest = true; this.dropJob(v); return true; } }
    if (p.hp <= 0) { delete b.pest; this.gain('stone', PEST.stone); for (const o of this.below(b)) this.remember(o, 'Galeride kazıcı kovaladı'); this.say('Kazıcılar kovalandı, açtıkları delik taşla örüldü.', 'good', b.x, b.y); } return true;
  },

  // ---------- donan nehir ----------
  /** Kışın ikinci sabahı donar, son kış günü çözülür. */
  get frozen() { const d = (this.day - 1) % SEASON_DAYS; return this.season.id === 'winter' && d >= 1 && d < SEASON_DAYS - 1; },
  /** Buzun karelerini çıkarır. Baraj göleti ve binalı kareler donmaz. */
  mapIce() {
    const old = this.ice, a = (this.ice = new Uint8Array(N * N)); if (this.river && this.frozen) { const cut = this.iceBreak && this.phase !== 'day', c = this.center; for (let i = 0; i < N * N; i++) if (this.stream[i] && this.terrain[i] >= STONE && !this.ford[i] && !this.bmap[i] && !(cut && c && Math.hypot((i % N) - c.x - 1, ((i / N) | 0) - c.y - 1) < ICE.near)) a[i] = 1; }
    if (old?.some((q, i) => q !== a[i]) ?? a.some((q) => q)) { this.field = this.regions = null; this.unreachable?.clear(); }
    if (old) for (const v of this.villagers) if (!v.inside && !v.under && old[Math.floor(v.y) * N + Math.floor(v.x)] && this.walkCost(Math.floor(v.y) * N + Math.floor(v.x)) === Infinity) { const i = this.nearestOpen(Math.floor(v.x), Math.floor(v.y)); if (i >= 0) { v.x = (i % N) + 0.5; v.y = ((i / N) | 0) + 0.5; } v.path = null; }
    if (old) for (const e of this.enemies) { const i = Math.floor(e.y) * N + Math.floor(e.x); if (old[i] && !a[i]) { e.hp = Math.max(1, e.hp * (1 - ICE.hurt)); const k = this.nearestOpen(Math.floor(e.x), Math.floor(e.y)); if (k >= 0) { e.x = (k % N) + 0.5; e.y = ((k / N) | 0) + 0.5; } e.next = undefined; e.path = null; } }
    this.mapMoats?.();
  },
  iceDawn() {
    const d = (this.day - 1) % SEASON_DAYS, was = this.ice?.some((q) => q); this.mapIce(); if (!this.river || this.season.id !== 'winter') return; const [x, y] = [this.river.path[(this.river.path.length / 2) | 0] % N, (this.river.path[(this.river.path.length / 2) | 0] / N) | 0];
    if (d === 0) this.say('Nehrin kıyısı buz tuttu. Yarın sabah donar: köylüler de düşman da üstünden geçebilir.', 'warning', x, y); if (d === 1) { this.say(`Nehir dondu. ${this.iceBreak ? 'Akşamları köyün önündeki buz kırılacak.' : 'Hedef sekmesinden akşamları buzu kırdırabilirsin.'}`, 'warning', x, y); } if (was && !this.frozen) this.say('Buz çatırdayarak çözüldü, nehir yeniden akıyor.', 'info', x, y);
  },
  setIceBreak(on) { this.iceBreak = !!on; this.mapIce(); },
  /** Kırılan buz: akşamüstü iki köylü balta alır, saha açılır. */
  iceDusk() { if (!this.frozen || !this.iceBreak) return; this.mapIce(); this.say('Köyün önündeki buz kırıldı. Bu gece düşman ancak geçitlerden gelir.', 'info', ...this.placeOf()); },
};
