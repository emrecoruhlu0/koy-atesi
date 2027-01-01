// Göç: köy evlerini söküp arabalara yükler, haritada yürür, gece yolda konaklar ve yeni yurdunu kurar. Eski yurt yerinde kalır, geri dönülebilir. Yöntemler World sınıfına eklenir (world.js sonu).
// hx, hy: köy ateşinin yeri. yurts: göçülebilecek yerler { id, land, name, x, y, known, seek }. oldHomes: bırakılan yurtlar { id, name, x, y, day, land, b: [bina], stock, folk: [köylü], dark }; halkı kalan yurdun öbür alanları sister.js başındadır.
// move: yoldaki göç { to, name, from: { x, y }, path: [kare], d: kervanın başının gittiği yol, b: [arabadaki bina], back, day, camp, told }. Ateş yola çıkarken yeni yurda taşınır; öncüler onu orada bekletir.
import { BUILDINGS, FOODS, FOREST, GRASS, MARCH, N, STONE, TIME, WATER, isWide, sizeOf } from './data.js';
import { LANDS, LAND_IDS } from './lands.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
/** folk: en az yetişkin, rest: iki göç arası gün, pace: kervanın hızı (kare/sn), gap: yürüyenlerin arası, sack/kid/horse: taşıdıkları yük, hide: varınca karanlığın köyü bulamadığı gece, room: yurdun düz olması gereken yarıçapı, rot: boş yurdun günlük yıpranması, ask: köyün aynı sözü yeniden açması için geçen gün, war: göçten sonra köye saldıran en yakın çekirdek sayısı. */
export const MOVE = { folk: 4, rest: 3, pace: 3, gap: 0.75, sack: 24, kid: 6, horse: 60, hide: 2, room: 7, rot: 0.05, floor: 0.25, ask: 5, war: 5, carts: 12, leave: 90, few: 2 };
/** Arabayla taşınabilen yapılar ve sırası: büyük olan önce yüklenir, aynısından her yenisi sırasını düşürür. */
export const PORTABLE = { storage: 11, house: 10, stable: 9.4, archer: 9, well: 8.8, infirmary: 8.4, smithy: 8.2, light: 8, kitchen: 7.6, workshop: 7.4, library: 7.2, bakery: 7, shrine: 7, tavern: 6.8, barracks: 6.6, sawmill: 6.4, mason: 6.4, weaver: 6.2, school: 6, smokehouse: 5.8, dryer: 5.6, leanto: 5.4, market: 5.4, herbalist: 5, lantern: 4, lookout: 4, spark: 4, frost: 4, ballista: 4, monument: 3.5, banner: 3 };
const NAMES = {
  frost: ['Karlıtepe', 'Ayazlı', 'Akdoruk', 'Buzluca'], steppe: ['Sarıyazı', 'Başaklı', 'Yelören', 'Günbatı'], forest: ['Çamkoru', 'Gölgeli', 'Köknar Alanı', 'Derinkoru'], marsh: ['Sazlıdere', 'Turnagöl', 'Kamışlı', 'Sisliova'], red: ['Kızılca', 'Demirkaya', 'Alçam', 'Narlıkuyu'], honey: ['Ballıca', 'Çiçekdere', 'Kovanlık', 'Arıözü'],
};
const LIGHTLESS = new Set(['gold', 'mana', 'gem']);

export const Migration = {
  // ---------- yurt yerleri ----------
  /** Her toprakta düz, suya ve ormana yakın, köyden yürünebilen bir iki yurt yeri arar. Yeni dünyada ve eski kayıt açılırken bir kez çağrılır. */
  findYurts() {
    this.yurts = []; if (!this.lands || !this.center) return; const { label } = this.getRegions(), c = this.center, home = label[at(c.x - 1, c.y - 1)] || label[at(c.x + c.w, c.y + c.h)], each = N > 384 ? 2 : 1;
    const flat = (x, y) => { let free = 0, all = 0, bad = false; this.eachTile(x, y, MOVE.room, (i) => { all++; if (this.terrain[i] === WATER || this.hill[i] || this.terrain[i] > WATER) bad = true; else if (this.terrain[i] === GRASS) free++; }); return bad ? 0 : free / all; };
    const near = (x, y) => { const n = [0, 0, 0, 0]; for (let b = y - 22; b <= y + 22; b += 2) for (let a = x - 22; a <= x + 22; a += 2) if (inside(a, b)) n[this.terrain[at(a, b)]]++; return Math.min(1, n[FOREST] / 50) + Math.min(1, n[STONE] / 14) + Math.min(1, n[WATER] / 14); };
    for (const [k, id] of LAND_IDS.entries()) if (k) { const spots = [];
      for (let t = 0; t < 2600 && spots.length < 40; t++) {
        const x = 14 + Math.floor(dice(this.seed, t * 2 + k * 9001, 1731) * (N - 28)), y = 14 + Math.floor(dice(this.seed, t * 2 + 1 + k * 9001, 1731) * (N - 28)); if (this.lands[at(x, y)] !== k || label[at(x, y)] !== home) continue;
        if (this.cores.some((q) => Math.hypot(q.x - x, q.y - y) < 24) || [...(this.camps ?? []), ...this.ruins].some((q) => Math.hypot(q.x - x, q.y - y) < 14)) continue;
        const f = flat(x, y); if (f < 0.6) continue; spots.push({ x, y, s: f + near(x, y) - Math.hypot(x - N / 2, y - N / 2) / N });
      }
      spots.sort((a, b) => b.s - a.s); const mine = []; for (const q of spots) if (mine.length < each && mine.every((o) => Math.hypot(o.x - q.x, o.y - q.y) > 60)) { mine.push(q); const deck = NAMES[id]; this.yurts.push({ id: this.yurts.length + 1, land: id, name: deck[(Math.floor(dice(this.seed, k, 1732) * deck.length) + mine.length - 1) % deck.length], x: q.x, y: q.y, known: 0 }); }
    }
  },
  /** Gidilebilecek yerler: bilinen boş yurtlar ve bırakılan eski yurtlar. */
  yurtOf(id) { return (typeof id === 'string' ? this.oldHomes : this.yurts ?? []).find((q) => q.id === id) ?? null; },
  get freeYurts() { return (this.yurts ?? []).filter((q) => !(q.x === this.hx && q.y === this.hy) && !this.oldHomes.some((o) => o.x === q.x && o.y === q.y)); },
  get yurtName() { const q = (this.yurts ?? []).find((o) => o.x === this.hx && o.y === this.hy); return q?.name ?? 'Ocak Ovası'; },
  /** Göç kaç saniye sürer? Kuş uçuşu yolun biraz fazlası. */
  moveTime(q) { return (Math.hypot(q.x - this.hx, q.y - this.hy) * 1.15 + this.villagers.length * MOVE.gap) / this.movePace; },
  get movePace() { return MOVE.pace * (this.horses.length ? 1.12 : 1) * (this.season.slow ?? 1); },

  // ---------- gözcü ----------
  canSeek(id) {
    const q = this.yurtOf(id); if (this.over || !q || typeof id === 'string') return no('Oraya gözcü yollanmaz'); if (q.known) return no('Burası zaten biliniyor'); if (this.move) return no('Köy yolda'); if (this.phase !== 'day') return no('Gözcü yalnızca gündüz çıkar');
    if (this.villagers.some((v) => v.seek)) return no('Bir gözcü zaten yurt arıyor'); if (this.adults.length < 5 || !this.seeker()) return no('Gönderecek sağlıklı köylü yok'); return { ok: true };
  },
  seeker() { const l = this.adults.filter((v) => !v.guard && !v.away && !v.trek && !v.sick && !v.rest && !v.under && !v.ride && !v.board && !v.tun && !v.seek && !this.isElder(v)); return l.find((v) => this.horseOf(v)) ?? l[0]; },
  /** Atlı ya da yaya bir gözcü uzak toprağa gider, ertesi gün döner. */
  seekYurt(id) {
    const c = this.canSeek(id); if (!c.ok) return c; const q = this.yurtOf(id), v = this.seeker(), days = this.horseOf(v) || Math.hypot(q.x - this.hx, q.y - this.hy) < 220 ? 1 : 2;
    this.dropJob(v); v.away = this.day + days; v.seek = id; v.inside = this.center.id; v.path = null; this.say(`${this.tag(v)} yeni bir yurt aramaya çıktı: ${LANDS[q.land].name}, ${this.direction(q)} yönü.`, 'info', ...this.placeOf()); return { ok: true, who: v, days };
  },
  /** comeBack çağırır: gözcü gördüğünü anlatır. */
  seekBack(v) {
    const q = this.yurtOf(v.seek), b = this.center; delete v.seek; v.away = 0; v.inside = 0; this.moveOut(v, b); if (!q) return; q.known = this.day; this.reveal(q.x, q.y, 22); this.train(v, 'guard', 10);
    this.say(`${this.tag(v)} döndü. ${LANDS[q.land].name} içinde güzel bir yurt yeri bulmuş: ${q.name}. ${LANDS[q.land].text}`, 'good', q.x, q.y); this.chronicle(`${this.tag(v)} ${q.name} yurdunu buldu.`, 'event'); this.emit({ type: 'treasure', x: q.x, y: q.y });
  },

  // ---------- hazırlık ----------
  canMove(id) {
    const q = this.yurtOf(id); if (this.over) return no('Oyun bitti'); if (!isWide() || !q) return no('Gidilecek yurt yok'); if (this.move) return no('Köy zaten yolda'); if (!q.known && typeof id !== 'string') return no('Önce oraya bir gözcü yolla');
    if (this.phase !== 'day' || this.phaseLeft < MOVE.leave) return no('Göç sabah yola çıkar'); if (this.isGreat()) return no('Bu gece büyük gece, ateşin başında kalın'); if (this.adults.length < MOVE.folk) return no(`En az ${MOVE.folk} yetişkin ister`);
    if (this.day < (this.movedOn ?? -9) + MOVE.rest) return no('Köy daha yeni yerleşti, biraz dinlensin'); if (this.realm?.party || this.villagers.some((v) => v.away || v.trek)) return no('Önce yoldaki köylüler dönsün'); if (this.raiders.length) return no('Düşman yakında');
    if (this.corrupt[at(q.x, q.y)]) return no('Orayı karanlık kaplamış'); return { ok: true };
  },
  /** Geride kalmak isteyen haneler: toplamın verilen payı kadar, yaşlılar önce. Kimse eşinden ve çocuğundan ayrılmaz. */
  stayers(part = 0.25) {
    const houses = new Map(); for (const v of this.villagers) { const k = v.home || -v.id; if (!houses.has(k)) houses.set(k, []); houses.get(k).push(v); }
    const want = Math.floor(this.villagers.length * part), out = new Set(), age = (l) => l.reduce((s, v) => s + (this.isElder(v) ? 2 : 0) + (v.guard ? -1 : 0), 0) / l.length;
    for (const l of [...houses.values()].sort((a, b) => age(b) - age(a) || a[0].id - b[0].id)) { const g = this.kinGroup(l.map((v) => v.id)); if (out.size + g.filter((v) => !out.has(v)).length <= want + 1) for (const v of g) out.add(v); if (out.size >= want) break; }
    return this.stayIssue([...out]) ? [] : [...out];
  },
  /** Bu bölünme olur mu? Olmazsa nedeni. */
  stayIssue(stay) { const n = stay.filter((v) => !this.isChild(v)).length; return n < MOVE.few ? `Geride en az ${MOVE.few} yetişkin kalmalı` : this.adults.length - n < MOVE.folk ? `En az ${MOVE.folk} yetişkin yola çıkmalı` : null; },
  /** some: false herkes gider, true kalmak isteyenler kalır, [kimlik] seçilenler ve aileleri kalır. */
  stayList(some) { return !some ? [] : some === true ? this.stayers() : this.kinGroup(some); },
  /** Yanlarına alacakları: { take: {mal}, leave: {mal}, b: [bina], room }. some: bir bölümü kalıyor. */
  movePlan(some = false) {
    const stay = this.stayList(some), gone = this.villagers.filter((v) => !stay.includes(v)), grown = gone.filter((v) => !this.isChild(v)).length, room = Math.round((grown * MOVE.sack + (gone.length - grown) * MOVE.kid + this.horses.length * MOVE.horse) * (this.knows('wheel') ? 1.25 : 1)), take = {}, leave = {}; let left = room;
    const mine = Object.entries(this.res).filter(([, n]) => n >= 1), meals = mine.filter(([k]) => FOODS[k]), rest = mine.filter(([k]) => !LIGHTLESS.has(k) && !FOODS[k]); for (const [k, n] of mine) if (LIGHTLESS.has(k)) take[k] = Math.floor(n);
    const load = (list, most) => { const all = list.reduce((s, [, n]) => s + Math.floor(n), 0), f = all ? Math.min(1, most / all) : 0; for (const [k, n] of list) { const m = Math.floor(Math.floor(n) * f); if (m) take[k] = m; left -= m; if (Math.floor(n) - m > 0) leave[k] = (leave[k] ?? 0) + Math.floor(n) - m; } };
    const part = stay.length / Math.max(1, this.villagers.length), fair = (list) => list.map(([k, n]) => { const m = Math.ceil(n * part); if (m) leave[k] = m; return [k, n - m]; }); // kalanların payı baştan ayrılır
    load(stay.length ? fair(meals) : meals, rest.length ? room * 0.5 : room); load(stay.length ? fair(rest) : rest, left);
    const count = {}, kept = Math.round(stay.length / 3), beds = Math.ceil(stay.length / 4), spare = new Set(stay.length ? [...this.buildings.filter((b) => b.built && b.type === 'house').slice(-beds), ...this.buildings.filter((b) => b.built && b.type === 'archer').slice(1, 2)] : []), list = this.buildings.filter((b) => b.built && PORTABLE[b.type] && !(b.fire > 0) && !spare.has(b)).map((b) => { const n = (count[b.type] = (count[b.type] ?? 0) + 1); return [PORTABLE[b.type] + (b.lv - 1) * 0.3 - n * 0.55, b]; }).sort((a, b) => b[0] - a[0] || a[1].id - b[1].id).map((q) => q[1]);
    return { take, leave, room, stay, b: list.slice(0, Math.max(2, Math.min(MOVE.carts, 2 + Math.floor(grown / 2) + this.horses.length) - kept)) };
  },

  // ---------- yola çıkış ----------
  /** Köy göçer. some: kimler kalır (stayList). */
  moveTo(id, some = false) {
    const can = this.canMove(id); if (!can.ok) return can; const q = this.yurtOf(id), plan = this.movePlan(some), issue = some && this.stayIssue(plan.stay); if (issue) return no(issue); const way = this.trailTo(q); if (!way) return no('Oraya yol yok');
    const name = this.yurtName, n = plan.stay.length; this.setOut(q, typeof id === 'string' ? q : null, plan, way, `Köy göçe kalktı! ${plan.b.length} yapı söküldü, arabalar ${q.name} yurduna yöneldi.${n ? ` ${n} kişi ${name} yurdunda kaldı, ocakları tütecek.` : ''}`);
    this.chronicle(`Köy ${name} yurdundan ${q.name} yurduna göçtü.`, 'event'); return { ok: true, days: way.length / this.movePace / TIME.day };
  },
  /** Ateş q yerine geçer, köy yola düşer. back: orada duran eski yurt. */
  setOut(q, back, plan, way, text) {
    const c = this.center, from = { x: this.hx, y: this.hy }; this.settleErrands();
    // Ortak işler yarım kalır, herkes elindekini bırakır
    this.callOff(); this.enemies = this.enemies.filter((e) => e.home || e.guard); this.clearPlans(); this.lifts = []; if (this.circle) { this.circle.works = []; this.circle.talk = null; } for (const v of this.villagers) { if (v.guard) this.setGuard(v, 0); this.dropJob(v); if (v.carry) this.gain(v.carry.res, v.carry.n); v.carry = null; v.under = 0; v.tun = 0; v.path = v.goal = null; delete v.eve; delete v.sip; } for (const h of this.horses) this.dismount(h);
    const taken = new Set(plan.b), old = this.freshSister({ id: `h${this.nextId++}`, name: this.yurtName, land: this.landAt(from.x, from.y), x: from.x, y: from.y, day: this.day, b: [], stock: plan.leave, folk: [], lv: c.lv, dark: 0 });
    for (const b of [...this.buildings]) if (b !== c) { if (!taken.has(b)) old.b.push(structuredClone(b)); this.removeBuilding(b); }
    for (const v of plan.stay) { v.inside = 0; v.home = 0; old.folk.push(v); } this.villagers = this.villagers.filter((v) => !plan.stay.includes(v)); for (const k of Object.keys(this.res)) this.res[k] = plan.take[k] ?? 0;
    this.oldHomes = this.oldHomes.filter((o) => o !== back); this.oldHomes.push(old);
    // Ateş yeni yurda geçer
    c.x = q.x - 1; c.y = q.y - 1; c.shelf = {}; c.hp = c.maxHp; this.hx = q.x; this.hy = q.y; this.clearYard(q, MOVE.room); this.reindex();
    this.move = { to: q.id, name: q.name, from, path: way, d: 0, b: plan.b, back, day: this.day, camp: 0, told: '', left: old.id }; this.moved = (this.moved ?? 0) + 1;
    this.villagers.forEach((v, i) => { v.inside = 0; v.home = 0; v.rest = false; v.row = i; if (Math.hypot(v.x - from.x, v.y - from.y) > 40) { v.x = from.x + 0.5; v.y = from.y + 3.5; } }); this.warSpan(); this.say(text, 'good', from.x, from.y); this.emit({ type: 'horn', x: from.x, y: from.y });
  },

  // ---------- yolda ----------
  /** Kervanın başı; yolun neresinde? */
  movePoint(d) { const p = this.move.path, k = Math.max(0, Math.min(p.length - 1, Math.floor(d))), i = p[k], j = p[Math.min(p.length - 1, k + 1)], f = Math.max(0, Math.min(1, d - k)); return { x: (i % N) + 0.5 + ((j % N) - (i % N)) * f, y: ((i / N) | 0) + 0.5 + (((j / N) | 0) - ((i / N) | 0)) * f, face: (j % N) < (i % N) ? -1 : 1, steep: !this.move.camp && i % N === j % N && i !== j }; },
  /** Yürüyenin yeri: gündüz sıra hâlinde, gece ateşin çevresinde halka. */
  moveSpot(row) {
    const m = this.move; if (m.camp) { const a = row * 2.4, r = 1.6 + Math.sqrt(row) * 0.62, p = this.movePoint(m.d); return { x: p.x + Math.cos(a) * r, y: p.y + Math.sin(a) * r * 0.8, face: Math.cos(a) > 0 ? -1 : 1 }; }
    const p = this.movePoint(m.d - row * MOVE.gap); return { ...p, y: p.y + (((row * 7) % 5) - 2) * 0.16 };
  },
  /** updateVillager çağırır: göç varken herkes kervanda yürür. */
  moveWalk(v, dt) {
    v.row ??= this.villagers.indexOf(v); v.inside = 0; v.job = null; v.water = Math.max(v.water ?? 1, 0.5); const q = this.moveSpot(v.row), gap = Math.hypot(q.x - v.x, q.y - v.y); if (gap > 60) { v.x = q.x; v.y = q.y; } v.working = false; v.moving = gap > 0.08;
    if (gap > 0.05) { v.face = Math.abs(q.x - v.x) > 0.1 ? (q.x < v.x ? -1 : 1) : q.face; this.stepToward(v, q.x, q.y, this.movePace * (gap > 3 ? 2.6 : 1.15) * dt); } else if (this.move.camp) v.face = q.face;
  },
  /** Köpek ve at kervanın kuyruğunda gelir. */
  trailBeast(o, row, dt) { const q = this.moveSpot(row + 1.5); o.path = o.goal = null; o.in = false; o.up = false; if (Math.hypot(q.x - o.x, q.y - o.y) > 60) { o.x = q.x; o.y = q.y; } const gap = Math.hypot(q.x - o.x, q.y - o.y); o.moving = gap > 0.1; if (o.moving) { o.face = q.x < o.x ? -1 : 1; this.stepToward(o, q.x, q.y, this.movePace * (gap > 3 ? 2.6 : 1.15) * dt); } },
  moveTick(dt) {
    const m = this.move; if (!m) return; const was = m.camp; m.camp = this.phase === 'day' ? 0 : 1; if (m.camp && !was) this.campNight(); if (m.camp) return;
    m.d += this.movePace * dt; if (m.d >= m.path.length + this.villagers.length * MOVE.gap + m.b.length) this.moveIn();
  },
  /** Yolda geçen gece: bekçisi bol olan kervan gölgeleri savar. */
  campNight() {
    const m = this.move, r = dice(this.seed, this.day, 1741), p = this.movePoint(m.d), folk = this.adults, pick = folk[Math.floor(dice(this.seed, this.day, 1742) * folk.length)], dark = this.cores.some((q) => q.hp > 0 && Math.hypot(q.x - p.x, q.y - p.y) < 45) ? 0.55 : 0.25; if (!pick) return;
    if (r < dark) { const strong = folk.reduce((s, v) => s + this.rank(v, 'guard'), 0) + folk.length / 4, hurt = strong >= 5 ? 1 : 3; for (let k = 0; k < hurt; k++) { const v = folk[Math.floor(dice(this.seed, this.day * 9 + k, 1743) * folk.length)]; v.hp = Math.max(this.maxHp(v) * 0.35, v.hp - 14); } this.emit({ type: 'roar', x: p.x, y: p.y }); this.say(strong >= 5 ? `Gölgeler konağa sokuldu, ${this.tag(pick)} ve arkadaşları onları püskürttü.` : 'Gölgeler konağı bastı. Meşalelerle kovaladılar ama yaralılar var.', strong >= 5 ? 'info' : 'warning', p.x, p.y); if (strong < 5) this.mood(-3); }
    else if (r < 0.75) { this.mood(3); this.say(`Kervan konakladı. ${this.tag(pick)} ateşin başında eski yurdun türküsünü söyledi.`, 'good', p.x, p.y); } else { this.gain('food', 8); this.say(`Kervan konakladı. ${this.tag(pick)} yol kenarında yabani meyve buldu.`, 'good', p.x, p.y); }
  },

  // ---------- varış ----------
  moveIn() {
    const m = this.move, back = m.back, c = this.center; this.move = null; this.movedOn = this.day; this.hiddenUntil = this.day + MOVE.hide; for (const v of this.villagers) delete v.row;
    const fits = (b, x, y) => { for (let ty = y; ty < y + b.h; ty++) for (let tx = x; tx < x + b.w; tx++) { const i = at(tx, ty); if (!inside(tx, ty) || this.bmap[i] || this.corrupt[i]) return false; } return true; };
    if (back) { // eski yurda dönüş: duran yapılar yerinde bulunur
      for (const b of back.b) if (fits(b, b.x, b.y)) this.buildings.push(b); for (const k in back.stock) this.res[k] = (this.res[k] ?? 0) + back.stock[k]; for (const v of back.folk) { delete v.lent; delete v.errand; v.x = c.x + 1.5; v.y = c.y + 4.5; v.path = null; this.villagers.push(v); } this.reindex();
    }
    for (const v of this.villagers) if (v.lent?.home === back?.id) delete v.lent; let lost = 0; for (const b of m.b) {
      const ring = BUILDINGS[b.type].damage || b.type === 'light' || b.type === 'lookout' ? 6 : 3, s = this.spotFor(b.type, c.x + 1.5, c.y + 1.5, 13, ring) ?? this.spotFor(b.type, c.x + 1.5, c.y + 1.5, 22, 3); if (!s) { lost++; continue; }
      b.x = s.x; b.y = s.y; b.cool = 0; delete b.seen; delete b.post; delete b.shelf; this.eachOf(b, (i) => { this.road[i] = this.bloom[i] = this.tread[i] = this.rig[i] = 0; }); this.buildings.push(b); this.reindex(); this.emit({ type: 'built', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    }
    if (lost) { this.gain('wood', lost * 20); this.say(`${lost} yapıya yer bulunamadı, kerestesi ambara kondu.`, 'info', ...this.placeOf()); }
    this.reveal(this.hx, this.hy, 26); for (const v of this.villagers) this.moveOut(v, c); for (const a of this.wild.filter((o) => !o.dead && !o.lead && Math.hypot(o.x - this.hx, o.y - this.hy) > 90).slice(0, 8)) { const s = this.wildSpot(); if (s) { a.x = s.x; a.y = s.y; a.home = s; a.to = null; } }
    const d = LANDS[this.landAt(this.hx, this.hy)]; this.mood(8); this.say(`${m.name} yurduna vardınız! ${back ? 'Eski ocak yeniden tüttü.' : d.text} Karanlık izinizi kaybetti, ${MOVE.hide} gece rahatsınız.`, 'good', this.hx, this.hy); this.chronicle(`${m.name} yurdunda ateş yandı.`, 'event'); this.emit({ type: 'age', x: this.hx, y: this.hy }); this.warSpan(); this.makeForecast(); this.newTrails(this.yurtHome(m.left), m.path);
  },
  eachOf(b, fn) { for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) fn(at(x, y)); },

  // ---------- karanlık köyü arar ----------
  /** Köye saldırabilen çekirdekler: köy yerindeyse hepsi, göçtüyse en yakınları. */
  warCores() { const l = this.cores.filter((c) => c.hp > 0); return !this.moved || (this.hx === N / 2 && this.hy === N / 2) ? l : [...l].sort((a, b) => Math.hypot(a.x - this.hx, a.y - this.hy) - Math.hypot(b.x - this.hx, b.y - this.hy) || a.id - b.id).slice(0, MOVE.war); },
  /** En uzak saldıran çekirdeğin uzaklığı: yürüyüş hızı buna göre artar, yoksa gece bitmeden varamazlar. */
  warSpan() { this.warFar = this.moved ? Math.round(this.warCores().reduce((m, c) => Math.max(m, Math.hypot(c.x - this.hx, c.y - this.hy)), 0)) : 0; },
  get marchFx() { return Math.max(1, (this.warFar ?? 0) / sizeOf(N).ring, N > 384 ? 0 : (this.warFar ?? 0) / MARCH.ring); },
  get hidden() { return !!this.move || this.day < (this.hiddenUntil ?? 0); },

  // ---------- bırakılan yurtlar ----------
  /** Her sabah: kardeş yurt kendi gününü yaşar (sister.js), boş yurt yıpranır, karanlık basan yurttakiler kaçar. */
  moveDawn() {
    if (!this.move) this.lentDawn(); for (const q of this.oldHomes) {
      if (!q.dark && this.corrupt[at(q.x, q.y)]) { q.dark = this.day; for (const b of q.b) b.hp *= 0.5; if (q.folk.length) this.abandon(q, 'Karanlık yurdu bastı.'); else this.say(`Eski yurdunuz ${q.name} karardı.`, 'warning', q.x, q.y); }
      if (q.folk.length && !q.dark) this.sisterDawn(q); else for (const b of q.b) b.hp = Math.max(b.maxHp * MOVE.floor, b.hp - b.maxHp * MOVE.rot);
    }
    const d = this.homeLand; if (d.mood && !this.move) this.mood(d.mood); if (this.moved) this.warSpan(); this.moveIdea();
  },

  // ---------- köyün kendi kararı ----------
  /** Köyün yerinden kalkması için sebep; yoksa null. */
  moveReason() {
    let dark = 0, n = 0; this.eachTile(this.hx, this.hy, 26, (i) => { n++; dark += this.corrupt[i]; }); if (dark / n > 0.12) return 'Karanlık kapımıza dayandı.'; if (this.lastLosses >= 3) return 'Bu toprak çok can aldı.'; if (this.woodsLeft() < 25) return 'Çevrede kesilecek ağaç kalmadı.'; return null;
  },
  /** Sabah: köy önce yurt arar, sıkışınca göçü konuşur. Kararı oyuncu verir. */
  moveIdea() {
    if (!this.lands || this.move || this.over || this.adults.length < 8 || this.day < 4) return; const why = this.moveReason(), free = this.freeYurts;
    if ((why || this.day % 4 === 0) && !free.some((q) => q.known)) { const q = [...free].filter((o) => !o.known).sort((a, b) => Math.hypot(a.x - this.hx, a.y - this.hy) - Math.hypot(b.x - this.hx, b.y - this.hy) || a.id - b.id)[0]; if (q && this.adults.length >= 10) this.seekYurt(q.id); return; }
    if (!why || this.day < (this.movedOn ?? -9) + MOVE.rest || this.day < (this.moveAsk ?? -9) + MOVE.ask) return; const two = free.filter((q) => q.known).sort((a, b) => this.moveTime(a) - this.moveTime(b)).slice(0, 2); if (!two.length) return; this.moveAsk = this.day;
    const split = this.stayers().length > 0, old = [...this.adults].sort((a, b) => a.born - b.born || a.id - b.id)[0];
    this.askPlayer({ kind: 'Yurt', title: 'Köyde göç konuşuluyor', text: `${old.name}: "${why} Ateşimizi alıp gidelim."`, call: 'Gidip gitmemek senin kararın.', x: this.hx, y: this.hy, data: { ids: [...two.map((q) => q.id), ...(split ? [two[0].id] : [])], split: split ? two.length : -1 }, opts: [...two.map((q) => ({ label: `${q.name} yurduna göçelim`, note: LANDS[q.land].name })), ...(split ? [{ label: 'İsteyen gitsin, isteyen kalsın', note: `${two[0].name} yurduna göçülür, burada bir kardeş yurt kalır` }] : []), { label: 'Burada kalıyoruz', note: 'Toprağımızı bırakmayız' }] });
  },
  onYurt(d, i) { const id = d.ids[i]; if (i < 0) return; if (!id) { this.mood(2); return; } const r = this.moveTo(id, i === d.split); if (!r.ok) this.say(`Göç başlayamadı: ${r.reason}.`, 'warning', ...this.placeOf()); },
};
