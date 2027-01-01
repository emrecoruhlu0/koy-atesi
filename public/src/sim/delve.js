// Gezilebilen yerler: heyetin içine girdiği mağara, harabe, maden. Sırayla oynanır: heyet bir adım atar, gölgeler bir adım gelir. Yöntemler World sınıfına eklenir (world.js sonu).
// Yerin hâli spots[i].site içinde durur: { w, h, g: [kare], seen: [0|1], things: [{ id, t, x, y, hp, known, done }], x, y, trail: [[x, y]], light, max, took, turn, n, say: { text, who }, hit }. Heyet içerideyken party.delve = { wait, lead, until }.
// g: 0 duvar, 1 zemin, 2 yıkıntı, 3 giriş. things.t: chest, prize, trap, shade, text, spring.
import { DELVE, SITES } from './realmdata.js';
import { dice } from './lore.js';
import { untag } from './ideas.js';

const no = (reason) => ({ ok: false, reason }), DIRS = [[1, 0], [0, 1], [-1, 0], [0, -1]], W = DELVE.w, H = DELVE.h, at = (x, y) => y * W + x, clamp = (n, a, b) => Math.max(a, Math.min(b, n)), inside = (x, y) => x >= 0 && y >= 0 && x < W && y < H;

/** Yerin planı tohumdan çıkar: odalar, koridorlar, en uzak odada asıl bulunacak şey, yolunda bir yıkıntı. */
export function makeSite(seed, spot, ring, k) {
  let n = spot * 1000; const roll = () => dice(seed, ++n, 1481), pick = (l) => l[Math.floor(roll() * l.length)], g = Array(W * H).fill(0), cols = 4, rows = 2, cw = (W - 1) / cols, ch = (H - 1) / rows, rooms = [], round = k === 'cave' || k === 'bones' || k === 'oldmine';
  for (let r = 0; r < rows; r++) for (let c = 0; c < cols; c++) { const w = 3 + Math.floor(roll() * (cw - 3)), h = 3 + Math.floor(roll() * (ch - 3)), x = 1 + c * cw + Math.floor(roll() * (cw - w)), y = 1 + r * ch + Math.floor(roll() * (ch - h)); rooms.push({ c, r, x, y, w, h, mx: x + (w >> 1), my: y + (h >> 1) }); }
  const dig = (x, y) => { if (!g[at(x, y)]) g[at(x, y)] = 1; }, start = rooms[Math.floor(roll() * rows) * cols], open = new Set([start]), links = [];
  while (open.size < rooms.length - 1) { const a = pick([...open]), b = rooms.filter((q) => !open.has(q) && Math.abs(q.c - a.c) + Math.abs(q.r - a.r) === 1); if (!b.length) continue; const q = pick(b); open.add(q); links.push([a, q]); }
  const live = [...open], extra = live.flatMap((a) => live.filter((b) => b !== a && Math.abs(b.c - a.c) + Math.abs(b.r - a.r) === 1 && !links.some((l) => l.includes(a) && l.includes(b))).map((b) => [a, b])); if (extra.length) links.push(pick(extra));
  for (const q of live) for (let y = q.y; y < q.y + q.h; y++) for (let x = q.x; x < q.x + q.w; x++) if (!(round && q.w > 3 && q.h > 3 && (x === q.x || x === q.x + q.w - 1) && (y === q.y || y === q.y + q.h - 1))) dig(x, y);
  for (const [a, b] of links) { let x = a.mx, y = a.my; const flat = a.c !== b.c; while (x !== b.mx || y !== b.my) { if ((flat && x !== b.mx) || y === b.my) x += Math.sign(b.mx - x); else y += Math.sign(b.my - y); dig(x, y); } }
  const far = flood(g, start.mx, start.my), end = [...live].sort((a, b) => far[at(b.mx, b.my)] - far[at(a.mx, a.my)])[0], room = (x, y) => live.some((q) => x >= q.x && x < q.x + q.w && y >= q.y && y < q.y + q.h); g[at(start.mx, start.my)] = 3;
  let x = end.mx, y = end.my; while (far[at(x, y)] > 1) { const [dx, dy] = DIRS.find(([a, b]) => far[at(x + a, y + b)] === far[at(x, y)] - 1); x += dx; y += dy; if (!room(x, y)) { g[at(x, y)] = 2; break; } }
  const things = [], free = (q) => { for (let i = 0; i < 40; i++) { const a = q.x + Math.floor(roll() * q.w), b = q.y + Math.floor(roll() * q.h); if (g[at(a, b)] === 1 && !things.some((o) => o.x === a && o.y === b) && Math.hypot(a - start.mx, b - start.my) > 2) return [a, b]; } return null; }, put = (t, q, o = {}) => { const s = free(q); if (s) things.push({ id: things.length + 1, t, x: s[0], y: s[1], ...o }); };
  things.push({ id: 1, t: 'prize', x: end.mx, y: end.my }); const mid = live.filter((q) => q !== start && q !== end), d = SITES[k], hp = ring + 1;
  for (let i = 0; i < 2 + (ring > 1); i++) put('chest', pick(mid.length ? mid : live)); for (let i = 0; i < ring + 1; i++) put('trap', pick(live.filter((q) => q !== start))); put('text', pick(mid)); if (ring > 1) put('spring', pick(mid)); for (let i = 0; i < ring + 1 + (d.dark ?? 0); i++) put('shade', i ? pick(mid) : end, { hp }); 
  const max = DELVE.light + ring * 5; return { w: W, h: H, g, seen: Array(W * H).fill(0), things, x: start.mx, y: start.my, trail: [], light: max, max, took: {}, turn: 0, n: 0, say: null, hit: null };
}
/** Duvarlara takılmadan uzaklıklar; ulaşılmayan yer -1. ok: geçilebilir mi? */
function flood(g, x, y, ok = (i) => g[i] > 0) { const d = Array(W * H).fill(-1), q = [[x, y]]; d[at(x, y)] = 0; for (const [a, b] of q) for (const [dx, dy] of DIRS) { const u = a + dx, v = b + dy; if (inside(u, v) && d[at(u, v)] < 0 && ok(at(u, v))) { d[at(u, v)] = d[at(a, b)] + 1; q.push([u, v]); } } return d; }
/** İki kare arasında duvar var mı? */
function clear(g, x, y, a, b) { const n = Math.max(Math.abs(a - x), Math.abs(b - y)); for (let i = 1; i < n; i++) if (!(g[at(Math.round(x + ((a - x) * i) / n), Math.round(y + ((b - y) * i) / n))] % 2)) return false; return true; }

export const Delves = {
  // ---------- bakış ----------
  get site() { const p = this.realm.party; return p?.delve ? this.realm.spots[p.at].site : null; },
  siteThing(s, x, y) { return s.things.find((t) => !t.done && t.x === x && t.y === y); },
  /** Görülen karelerden geçen yol: [[x, y]]. Bilinen tuzağın çevresinden dolaşır; başka yol yoksa null. */
  delvePath(tx, ty) {
    const s = this.site; if (!s || !inside(tx, ty) || !s.seen[at(tx, ty)] || !s.g[at(tx, ty)]) return null; const bad = new Set(s.things.filter((t) => !t.done && t.known && t.t === 'trap').map((t) => at(t.x, t.y))), d = flood(s.g, tx, ty, (i) => s.g[i] > 0 && s.seen[i] && !bad.has(i)); if (d[at(s.x, s.y)] < 0) return null;
    const out = []; let x = s.x, y = s.y; while (x !== tx || y !== ty) { const n = DIRS.map(([a, b]) => [x + a, y + b]).find(([a, b]) => inside(a, b) && d[at(a, b)] === d[at(x, y)] - 1); [x, y] = n; out.push(n); } return out;
  },
  /** Girişe kaç adım var? */
  delveHome() { const s = this.site, i = s.g.indexOf(3); return flood(s.g, i % W, (i / W) | 0)[at(s.x, s.y)]; },

  // ---------- giriş ve çıkış ----------
  enterSite(p, q, crew) {
    const k = SITES[q.k]; if (!k || q.cleared) return false; q.site ??= makeSite(this.seed, q.id, SITES[q.k].ring, q.k); const s = q.site, i = s.g.indexOf(3); s.x = i % W; s.y = (i / W) | 0; s.trail = []; s.took = {}; s.light = s.max; s.hit = null; p.delve = { wait: DELVE.wait, lead: false, until: 0 }; this.delveLook(s); this.delveSay(s, k.enter);
    this.askPlayer({ kind: 'Site', title: `Heyet girişte: ${q.name}`, text: `${k.enter} İçeride heyeti sen yürütebilirsin. Karışmazsan ${crew[0].name} öne geçer.`, call: 'İçeriyi sen yönetebilirsin.', opts: [{ label: 'Ben yöneteyim', note: 'Her adımı sen seçersin' }, { label: 'Kendileri gezsin', note: 'Heyetin başındaki kişi karar verir' }], data: { party: p.id, at: q.id } }); return true;
  },
  onSite(d, i) { const p = this.realm.party; if (p?.id !== d.party || p.at !== d.at || !p.delve) return; if (i === 0) this.delveLead(true); else p.delve.wait = 0; },
  /** Yönetimi al ya da heyetin başına bırak. */
  delveLead(on) { const e = this.realm.party?.delve; if (!e) return no('Heyet içeride değil'); e.lead = !!on; e.wait = 0; e.until = this.now + DELVE.idle; this.asks = this.asks.filter((a) => a.kind !== 'Site'); return { ok: true }; },
  /** how: 'done' yürüyerek çıktılar, 'flee' kaçtılar, 'call' köyden çağrıldılar. */
  leaveSite(how) {
    const p = this.realm.party, q = this.realm.spots[p.at], s = q.site, keep = how === 'flee' ? 0.5 : 1, got = Object.entries(s.took).map(([k, n]) => [k, Math.floor(n * keep)]).filter(([, n]) => n > 0); this.packLoad(p, Object.fromEntries(got)); s.took = {}; delete p.delve; this.asks = this.asks.filter((a) => a.kind !== 'Site'); p.need = Math.max(p.t + 6, p.need);
    const won = s.things.every((t) => t.t !== 'prize' || t.done); this.realmNote(how === 'flee' ? 'Kendilerini dışarı zor attılar. Bulduklarının yarısı içeride kaldı.' : how === 'call' ? 'Haberci gelince işi bırakıp çıktılar.' : won ? 'Aradıklarını bulup gün ışığına çıktılar.' : 'Girişten geri döndüler. En dipte hâlâ görülmemiş bir şey var.', q.id); if (won) { q.cleared = this.day; delete q.site; }
  },

  // ---------- bir adım ----------
  delveSay(s, text) { s.say = untag(text); },
  /** Meşalenin ulaştığı kareler açılır. */
  delveLook(s, r = s.light > 0 ? DELVE.sight : 1) { for (let y = Math.max(0, s.y - r); y <= Math.min(H - 1, s.y + r); y++) for (let x = Math.max(0, s.x - r); x <= Math.min(W - 1, s.x + r); x++) if (Math.hypot(x - s.x, y - s.y) <= r + 0.4 && clear(s.g, s.x, s.y, x, y)) s.seen[at(x, y)] = 1; },
  delveHurt(s, crew, share) { const v = crew[Math.floor(this.realmRoll() * crew.length)]; this.hurtOne(v, share * (v.trait === 'timid' ? 0.8 : 1)); s.hit = { id: v.id, turn: s.turn }; return v; },
  ablest(crew, k) { return [...crew].sort((a, b) => this.rank(b, k) - this.rank(a, k) || a.id - b.id)[0]; },
  /** Heyet bir kare yürür; önünde gölge varsa vurur, yıkıntı varsa kazar. */
  delveStep(dx, dy) {
    const s = this.site, p = this.realm.party; if (!s) return no('Heyet içeride değil'); if (Math.abs(dx) + Math.abs(dy) !== 1) return no('Oraya gidilemez'); const x = s.x + dx, y = s.y + dy, tile = inside(x, y) ? s.g[at(x, y)] : 0; if (!tile) return no('Önünüz duvar'); this.delveHold(p); const crew = this.crewOf(p), t = this.siteThing(s, x, y);
    if (t?.t === 'shade') this.delveFight(s, t, crew);
    else if (tile === 2) { const v = this.ablest(crew, 'build'); this.train(v, 'build', 3); if (this.realmRoll() < 0.3 + 0.12 * this.rank(v, 'build') + 0.05 * crew.length) { s.g[at(x, y)] = 1; this.delveSay(s, `${this.tag(v)} son taşı da yuvarladı. Yol açıldı.`); } else this.delveSay(s, 'Yıkıntıyı kazıyorlar, taşlar yavaş yavaş oynuyor.'); }
    else { s.trail.unshift([s.x, s.y]); s.trail.length = Math.min(s.trail.length, 5); s.x = x; s.y = y; if (t) this.delveMeet(s, t, crew, p); }
    return this.delveTurn(s, p, 1);
  },
  /** torch: yakındaki gölgelere ateş, rest: mola, search: tuzak ve gizli şey arama. */
  delveAct(k) {
    const s = this.site, p = this.realm.party, c = DELVE.acts[k]; if (!s) return no('Heyet içeride değil'); if (!c) return no('Böyle bir hareket yok'); if (s.light < c) return no('Meşale buna yetmez'); this.delveHold(p); const crew = this.crewOf(p);
    if (k === 'torch') { const near = s.things.filter((t) => t.t === 'shade' && !t.done && Math.max(Math.abs(t.x - s.x), Math.abs(t.y - s.y)) <= 2); for (const t of near) this.delveWound(s, t, 2, crew); this.delveSay(s, near.length ? 'Meşaleyi savurdular, gölgeler çığlık atıp geriledi.' : 'Meşale bir an parladı. Yakında gölge yok.'); }
    if (k === 'rest') { if (s.things.some((t) => t.t === 'shade' && !t.done && t.awake)) return no('Gölgeler peşinizdeyken mola olmaz'); const v = this.ablest(crew, 'heal'); for (const o of crew) o.hp = Math.min(this.maxHp(o), o.hp + this.maxHp(o) * (0.1 + 0.03 * this.rank(v, 'heal'))); this.train(v, 'heal', 4); this.delveSay(s, `Kısa bir mola verdiler. Yaraları ${this.tag(v)} sardı.`); }
    if (k === 'search') { let n = 0; for (const t of s.things) if (!t.done && t.t === 'trap' && !t.known && Math.hypot(t.x - s.x, t.y - s.y) <= 5) { t.known = 1; n++; } this.delveLook(s, DELVE.sight + 2); this.delveSay(s, n ? `Dikkatle baktılar: ${n} tuzak buldular.` : 'Dikkatle baktılar, tuzak görünmüyor.'); } return this.delveTurn(s, p, c);
  },
  delveHold(p) { if (p.delve.lead) p.delve.until = this.now + DELVE.idle; p.delve.wait = 0; },
  /** Adımın sonu: meşale azalır, gölgeler gelir, dayanamayan heyet kaçar, girişe varan çıkabilir. */
  delveTurn(s, p, cost) {
    const crew = this.crewOf(p); s.turn++; s.light = Math.max(0, s.light - cost); this.delveLook(s);
    for (const t of s.things) if (t.t === 'shade' && !t.done) {
      const d = Math.abs(t.x - s.x) + Math.abs(t.y - s.y); if (!t.awake) { if (d <= DELVE.hear && s.seen[at(t.x, t.y)] && clear(s.g, s.x, s.y, t.x, t.y)) { t.awake = 1; this.delveSay(s, 'Karanlıkta bir şey kıpırdadı. Sizi gördü.'); } continue; }
      if (d <= 1) { if (this.realmRoll() < 0.55) { const v = this.delveHurt(s, crew, DELVE.bite); this.delveSay(s, `Gölge vurdu, ${this.tag(v)} yaralandı.`); } continue; } if (this.realmRoll() > 0.8) continue;
      const f = flood(s.g, s.x, s.y, (i) => s.g[i] % 2 === 1), n = DIRS.map(([a, b]) => [t.x + a, t.y + b]).filter(([a, b]) => inside(a, b) && f[at(a, b)] > 0 && f[at(a, b)] < f[at(t.x, t.y)] && !s.things.some((o) => o !== t && !o.done && o.t === 'shade' && o.x === a && o.y === b))[0]; if (n) [t.x, t.y] = n;
    }
    if (!s.light && s.turn % 6 === 0 && s.things.filter((t) => t.t === 'shade' && !t.done).length < 6) { const l = DIRS.map(([a, b]) => [s.x + a * 2, s.y + b * 2]).filter(([a, b]) => inside(a, b) && s.g[at(a, b)] === 1 && !this.siteThing(s, a, b)); if (l.length) { const [x, y] = l[Math.floor(this.realmRoll() * l.length)]; s.things.push({ id: s.things.length + 1, t: 'shade', x, y, hp: 2, awake: 1 }); this.delveSay(s, 'Meşale söndü. Karanlık canlandı.'); } }
    if (crew.some((v) => v.hp < this.maxHp(v) * DELVE.flee)) { this.leaveSite('flee'); return { ok: true, out: 'flee' }; } return { ok: true };
  },
  delveFight(s, t, crew) { t.awake = 1; let n = 0; for (const v of crew) if (this.realmRoll() < 0.42 + 0.1 * this.rank(v, 'guard') + (['bold', 'heroic'].includes(v.trait) ? 0.12 : 0)) { n++; this.train(v, 'guard', 3); } this.delveSay(s, n ? 'Gölgeye hep birlikte vurdular.' : 'Vuruşlar karanlıkta boşa gitti.'); if (n) this.delveWound(s, t, n, crew); },
  delveWound(s, t, n, crew) { t.hp -= n; t.awake = 1; t.hurt = s.turn; if (t.hp > 0) return; t.done = s.turn || 1; s.took.mana = (s.took.mana ?? 0) + 2; this.delveSay(s, 'Gölge dağıldı, yerde biraz mana kaldı.'); for (const v of crew) this.train(v, 'guard', 3); },
  /** Üstüne basılan şey. */
  delveMeet(s, t, crew, p) {
    const q = this.realm.spots[p.at], d = SITES[q.k];
    if (t.t === 'chest') { t.done = 1; const [k, n] = d.chest[Math.floor(this.realmRoll() * d.chest.length)]; s.took[k] = (s.took[k] ?? 0) + n; t.got = [k, n]; this.delveSay(s, 'Sandığın kapağı gıcırdayarak açıldı.'); }
    if (t.t === 'trap') { const v = this.ablest(crew, 'craft'); t.done = 1; if (t.known && this.realmRoll() < 0.65 + 0.1 * this.rank(v, 'craft')) { this.train(v, 'craft', 8); this.delveSay(s, `${this.tag(v)} tuzağı bozdu.`); } else { const o = this.delveHurt(s, crew, DELVE.trap); this.delveSay(s, `Yerdeki taş çöktü! ${this.tag(o)} tuzağa yakalandı.`); } }
    if (t.t === 'text') { t.done = 1; const v = this.ablest(crew, 'lore'); this.train(v, 'lore', 12); if (this.realmRoll() < 0.5 + 0.15 * this.rank(v, 'lore')) { for (const o of s.things) if (!o.done) { o.known = 1; if (o.t === 'prize') for (let y = -1; y < 2; y++) for (let x = -1; x < 2; x++) if (inside(o.x + x, o.y + y)) s.seen[at(o.x + x, o.y + y)] = 1; } this.delveSay(s, `${this.tag(v)} duvardaki planı okudu: tuzaklar ve en dipteki oda belli oldu.`); } else this.delveSay(s, 'Duvardaki yazıyı kimse okuyamadı.'); }
    if (t.t === 'spring') { t.done = 1; for (const v of crew) v.hp = Math.min(this.maxHp(v), v.hp + this.maxHp(v) * 0.25); this.delveSay(s, 'Duvardan süzülen su herkese iyi geldi.'); }
    if (t.t === 'prize') { t.done = 1; for (const [k, n] of Object.entries(d.prize)) s.took[k] = (s.took[k] ?? 0) + n; for (const v of crew) { this.remember(v, `${q.name} içinde en dibe kadar indi`); for (const o of crew) if (o.id > v.id) this.moment(v, o, 'road'); } this.delveSay(s, d.found); this.realmNote(d.found, q.id); this.say(`${q.name}: ${d.found}`, 'good', ...this.placeOf()); this.sitePrize(q, p); }
  },
  /** Mal dışında kalan ödüller. */
  sitePrize(q, p) {
    if (q.k === 'ruins' || q.k === 'bones') this.findArtifact(null); if (q.k === 'shrine') this.findLost(`Uzak diyarlarda, ${q.name} içinde`, ...this.placeOf()); if (q.k === 'hamlet') p.guests = (p.guests ?? 0) + 1;
    if (q.k === 'tower') { if (this.lord.plan) this.lord.plan.known = true; this.lord.anger = Math.max(0, this.lord.anger - 2); } this.mood(2);
  },

  // ---------- heyetin başındaki kişi ----------
  /** Saniyede bir: oyuncu yönetmiyorsa birkaç adım atar. */
  delveTick(dt) {
    const e = this.realm.party.delve; if (e.wait > 0) { e.wait -= dt; if (e.wait > 0) return; this.asks = this.asks.filter((a) => a.kind !== 'Site'); } if (e.lead) { if (this.now < e.until) return; e.lead = false; } for (let i = 0; i < DELVE.auto && this.realm.party?.delve; i++) this.delveMind();
  },
  /** Gözüne ne ilişti: önce yakındaki gölge, sonra sandık ve yazı, sonra görülmemiş köşeler; yorulunca çıkış. */
  delveMind() {
    const s = this.site, p = this.realm.party, crew = this.crewOf(p), low = Math.min(...crew.map((v) => v.hp / this.maxHp(v))), home = this.delveHome(), live = s.things.filter((t) => !t.done), foe = live.find((t) => t.t === 'shade' && t.awake && Math.abs(t.x - s.x) + Math.abs(t.y - s.y) === 1), exit = s.g.indexOf(3);
    if (foe) { if (low < 0.6 && s.light >= DELVE.acts.torch) return this.delveAct('torch'); return this.delveStep(foe.x - s.x, foe.y - s.y); }
    const tired = low < 0.55 || s.light < home + 8 || live.every((t) => t.t !== 'prize'); if (low < 0.72 && !tired && s.light > home + DELVE.acts.rest + 20 && !live.some((t) => t.t === 'shade' && t.awake)) return this.delveAct('rest');
    const reach = (x, y) => this.delvePath(x, y), near = (l) => l.map(([x, y]) => reach(x, y)).filter((w) => w?.length).sort((a, b) => a.length - b.length)[0]; let way = null;
    if (!tired) { way = near(live.filter((t) => t.t !== 'shade' && (t.t !== 'trap') && (t.t !== 'spring' || low < 0.8) && s.seen[at(t.x, t.y)]).map((t) => [t.x, t.y])); if (!way) { const edge = []; for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (s.seen[at(x, y)] && s.g[at(x, y)] && DIRS.some(([a, b]) => inside(x + a, y + b) && !s.seen[at(x + a, y + b)])) edge.push([x, y]); way = near(edge.sort((a, b) => Math.abs(a[0] - s.x) + Math.abs(a[1] - s.y) - Math.abs(b[0] - s.x) - Math.abs(b[1] - s.y)).slice(0, 8)); } }
    way ??= reach(exit % W, (exit / W) | 0); if (!way?.length) return this.leaveSite('done'); return this.delveStep(way[0][0] - s.x, way[0][1] - s.y);
  },
  /** Oyuncu girişte durup çıkar. */
  delveExit() { const s = this.site; if (!s) return no('Heyet içeride değil'); if (s.g[at(s.x, s.y)] !== 3) return no('Çıkmak için girişe dönün'); this.leaveSite('done'); return { ok: true }; },
};
