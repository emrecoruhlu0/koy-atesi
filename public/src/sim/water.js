// Su derdi. Fazlası: dere taşar, ocağa su dolar. Azı: kuraklıkta tarla susar, kuyu ve fıçı boşalır. Yöntemler World sınıfına eklenir (world.js sonu).
// ditch: 1 arık (suyu taşır, seli de tutar), 2 set (seli tutar). soak: bugün su altında kalan kareler.
import { N, STONE, RIVER, BUILDINGS, GRAINS, TIME } from './data.js';
import { DIRS, rectDist } from './path.js';
import { DELVE, ROCK, FLOOR } from './below.js';

const at = (x, y) => y * N + x, inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N, DAYLEN = TIME.day + TIME.dusk + TIME.night;
/** spread: selin yayıldığı kare, hurt: binadan giden can payı, silt: sonraki bereketli gün, rich: bereketin hızı. dose: bir kovanın tarlayı koruduğu süre, fill: kova doldurma süresi.
 *  hold: kova olarak depo, rain: yağışlı mevsimde sabah dolan, dry: kuraklıkta sabah dolan, sip: kaç kişiye bir kova, reach: suyun aranacağı uzaklık.
 *  leak: açılan su damarının günde doldurduğu pay, bail: kovayla, pump: tulumbayla saniyede boşalan, drain: buharlı pompanın günde boşalttığı, slow: ıslak ocakta iş, full: kazının durduğu düzey. */
export const FLOW = { spread: 3, hurt: 0.15, silt: 6, rich: 1.25, dose: 110, fill: 3, reach: 16, hold: { well: 12, barrel: 8 }, rain: { well: 12, barrel: 5 }, dry: { well: 4, barrel: 0 }, sip: 8, thirst: 4, tower: 12,
  leak: 0.3, bail: 0.02, pump: 0.06, drain: 3, slow: 0.7, act: 0.35, full: 0.9, coal: 1 };
const UPRIGHT = new Set(['dock', 'bridge', 'dam', 'deck', 'moat', 'wall', 'rampart', 'gate', 'mill', 'pump']);

export const Waters = {
  // ---------- arık ve set ----------
  digDitch(type, x, y) { this.ditch[at(x, y)] = BUILDINGS[type].ditch; this.bloom[at(x, y)] = 0; if (type === 'channel') this.wetland(); },
  fillDitch(i) { const was = this.ditch[i]; this.ditch[i] = 0; if (was === 1) this.wetland(); return was; },
  /** Suya bağlı arıklar: su kareleri gibi çevresini nemlendirir. */
  fedDitches(from) {
    const out = [], seen = new Set(from), list = [...from]; if (!this.ditch?.some((q) => q === 1)) { this.fed = new Set(); return out; }
    for (let k = 0; k < list.length; k++) for (const [dx, dy] of DIRS.slice(0, 4)) { const x = (list[k] % N) + dx, y = ((list[k] / N) | 0) + dy, i = at(x, y); if (inside(x, y) && this.ditch[i] === 1 && !seen.has(i)) { seen.add(i); list.push(i); out.push(i); } } this.fed = new Set(out); return out;
  },

  // ---------- sel ----------
  /** Dere taşarsa ıslanacak kareler. Set, arık, duvar, tepe ve kaya suyu durdurur. */
  floodTiles() {
    const depth = new Map(), list = []; for (let i = 0; i < N * N; i++) if (this.stream[i]) { depth.set(i, 0); list.push(i); }
    const out = new Set(); for (let k = 0; k < list.length; k++) { const i = list[k], d = depth.get(i); if (d >= FLOW.spread) continue; for (const [dx, dy] of DIRS.slice(0, 4)) { const x = (i % N) + dx, y = ((i / N) | 0) + dy, j = at(x, y); if (!inside(x, y) || depth.has(j) || this.terrain[j] >= STONE || this.hill[j] || this.ditch[j]) continue; const b = this.bmap[j] && this.byId.get(this.bmap[j]); if (b && this.isWall(b.type)) continue; depth.set(j, d + 1); list.push(j); out.add(j); } } return out;
  },
  /** Selin ıslatacağı ev ve tarlalar. */
  floodRisk() { const t = this.floodTiles(); return this.buildings.filter((b) => { if (UPRIGHT.has(b.type)) return false; for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (t.has(at(x, y))) return true; return false; }); },
  damHolds() { return this.buildings.find((b) => b.type === 'dam' && b.built && (b.level ?? 0) < 60); },
  waterDawn() {
    if (this.soak?.length) this.soak = []; const e = this.event, dry = this.happening('drought');
    if (e?.id === 'flood' && this.day === e.ends) {
      const dam = this.damHolds(); if (dam) { dam.level = Math.min(100, (dam.level ?? 0) + 40); this.say('Baraj seli tuttu, kıyılar kuru kaldı.', 'good', dam.x, dam.y); }
      else { const tiles = this.floodTiles(), hit = this.floodRisk(), fields = hit.filter((b) => b.type === 'farm' || b.type === 'garden'), homes = hit.filter((b) => !fields.includes(b) && b.built); this.soak = [...tiles]; for (const b of fields) { b.drowned = this.day; b.silt = this.day + FLOW.silt; } for (const b of homes) b.hp = Math.max(1, b.hp - b.maxHp * FLOW.hurt);
        this.say(hit.length ? `Dere taştı: ${[fields.length && `${fields.length} tarla su altında, bugün ürün yok ama çamuru ${FLOW.silt} gün bereket verir`, homes.length && `${homes.length} bina zarar gördü`].filter(Boolean).join(', ')}.` : 'Dere taştı ama köyde ıslanan yer yok.', hit.length ? 'warning' : 'good', ...(hit[0] ? [hit[0].x, hit[0].y] : this.placeOf())); this.emit({ type: 'flood', x: this.center.x, y: this.center.y }); }
    }
    const wet = this.season.id === 'spring' || this.season.id === 'autumn'; let have = 0;
    for (const b of this.buildings) if (FLOW.hold[b.type] && b.built) { const hold = this.holdOf(b); b.water = Math.min(hold, (b.water ?? hold) + (dry ? FLOW.dry[b.type] : b.type === 'barrel' && !wet ? 2 : FLOW.rain[b.type])); have += b.water; }
    if (dry) { let need = Math.ceil(this.villagers.length / FLOW.sip); for (const b of this.buildings) if (need > 0 && b.water > 0 && FLOW.hold[b.type]) { const n = Math.min(need, b.water); b.water -= n; need -= n; } const c = this.center; if (need > 0 && !this.shoreBy(c.x, c.y)) { this.mood(-FLOW.thirst); for (const v of this.adults) this.suffer(v, 'thirst', 1.5, c.x, c.y); this.say('Kuyu ve fıçılar boş, köy susuz kaldı. Çeşme ve Yağmur Fıçısı kur.', 'warning', ...this.placeOf()); } }
    for (const b of this.buildings) if (b.steampump) { b.steamed = this.res.coal >= FLOW.coal; if (b.steamed) this.res.coal -= FLOW.coal; }
  },
  holdOf(b) { return (FLOW.hold[b.type] ?? 0) * (b.type === 'well' && this.knows('water') ? 2 : 1); },

  // ---------- kova sırası ----------
  /** Kuraklıkta tarla susuz mu? */
  thirsty(b) { return this.happening('drought') && b.built && (b.type === 'farm' || b.type === 'garden') && !GRAINS[b.grain]?.hardy && this.dampOf(b) < RIVER.wet && !(b.pumped > this.now + 20) && !this.piped2(b); },
  /** Su borusu: Su Kulesi yakındaki tarlayı da sular. */
  piped2(b) { return this.buildings.some((q) => q.type === 'watertower' && q.built && rectDist(q.x, q.y, b) <= FLOW.tower) || !!this.aquaIrrigated?.(b); },
  /** (x, y) yakınındaki tatlı su kıyısı; yoksa null. */
  shoreBy(x, y) { let best = null, bd = FLOW.reach + 1; for (let ty = Math.max(0, y - FLOW.reach); ty <= Math.min(N - 1, y + FLOW.reach); ty++) for (let tx = Math.max(0, x - FLOW.reach); tx <= Math.min(N - 1, x + FLOW.reach); tx++) { const i = at(tx, ty), d = Math.hypot(tx - x, ty - y); if (d < bd && this.damp[i] === RIVER.reach && !this.bmap[i] && !this.fog[i] && !this.corrupt[i]) { bd = d; best = { x: tx, y: ty, w: 1, h: 1, d }; } } return best; },
  waterNear(b) { let best = this.shoreBy(b.x, b.y), bd = best?.d ?? Infinity; for (const q of this.buildings) if (FLOW.hold[q.type] && q.built && (q.water ?? this.holdOf(q)) >= 1) { const d = Math.hypot(q.x - b.x, q.y - b.y); if (d < bd && d <= FLOW.reach) { bd = d; best = { x: q.x, y: q.y, w: 1, h: 1, id: q.id }; } } return best; },
  bucketJob(v, ok, safe, load) {
    if (this.phase !== 'day' || !this.happening('drought')) return null; let from = null;
    const b = this.nearest(v, this.buildings.filter((b) => this.thirsty(b) && safe(b.x, b.y) && ok('b' + b.id) && !this.villagers.some((o) => o.job?.act === 'water' && o.job.id === b.id) && this.canReach(v, b))); if (!b) return null;
    from = this.waterNear(b); return from ? { kind: 'food', id: b.id, act: 'water', from } : null;
  },
  bucketWork(v, j, dt) {
    const b = this.byId.get(j.id); if (!b || !this.happening('drought')) return this.dropJob(v); const r = this.goTo(v, j.full ? b : j.from, dt); if (r === 'blocked') { this.unreachable.set('b' + b.id, this.now + 30); return this.dropJob(v); } if (r !== 'there') return;
    v.working = true; j.t += dt; if (j.t < (j.full ? 1.5 : FLOW.fill / (this.knows('water') ? 2 : 1))) return; j.t = 0; v.path = null; v.goal = null;
    if (!j.full) { const q = j.from.id && this.byId.get(j.from.id); if (j.from.id) { if (!q || !((q.water ?? this.holdOf(q)) >= 1)) return this.dropJob(v); q.water = (q.water ?? this.holdOf(q)) - 1; } j.full = 1; this.emit({ type: 'fish', x: j.from.x + 0.5, y: j.from.y + 0.5 }); return; }
    b.pumped = this.now + FLOW.dose; this.deed('food', 1, v); this.emit({ type: 'fish', x: v.x, y: v.y }); this.dropJob(v);
  },

  // ---------- ocaktaki su ----------
  /** Açılan galeriye değen su damarları. */
  springsIn(b, f) { const { rock } = this.rockOf(b, f), open = this.treeOf(f).open; let n = 0; for (let i = 0; i < rock.length; i++) if (rock[i] === ROCK.spring && (open.has(i) || [1, -1, FLOOR.w, -FLOOR.w].some((s) => open.has(i + s)))) n++; return n; },
  /** Günde dolan pay: damarlar, mevsim, kuraklık ve derinlik. */
  leakOf(b, f) { return this.springsIn(b, f) * FLOW.leak * (1 + 0.25 * f.lay) * (this.season.id === 'spring' ? 1.4 : 1) * (this.happening('drought') ? 0.4 : 1); },
  waterTick(dt) {
    if ((this.circle.drip = (this.circle.drip ?? 0) + dt) < 1) return; const s = this.circle.drip; this.circle.drip = 0;
    for (const b of this.buildings) if (b.floors) { const f = this.floorOf(b, false); if (!f) continue; const was = f.wet ?? 0; f.wet = Math.max(0, Math.min(1, was + ((this.leakOf(b, f) - (b.steampump && b.steamed ? FLOW.drain : 0)) * s) / DAYLEN)); if (was < FLOW.full && f.wet >= FLOW.full) this.say(`Ocağı su bastı, kazı durdu. ${b.handpump ? 'Madenciler tulumbaya geçti.' : 'Madenciler kovayla boşaltıyor, Tulumba üç kat hızlı.'}`, 'warning', b.x, b.y); }
  },
  /** Ocaktaki su işi: kim boşaltmalı? Su yarıya gelince biri, taşınca herkes. */
  mustBail(v, b, f) { const w = f.wet ?? 0; if (w >= FLOW.full) f.drown = 1; if (w < 0.5) delete f.drown; if (f.drown) return true; if (v.job.bail) { if (w > 0.05) return true; delete v.job.bail; return false; } if (w < FLOW.act || this.villagers.some((o) => o !== v && o.job?.id === b.id && o.job.bail)) return false; v.job.bail = 1; return true; },
  bailOut(v, b, f, work) { f.wet = Math.max(0, (f.wet ?? 0) - work * (b.handpump ? FLOW.pump : FLOW.bail)); },
  wetLines(b) {
    const f = this.floorOf(b, false); if (!f) return []; const n = this.springsIn(b, f), w = Math.round((f.wet ?? 0) * 100); if (!n && !w) return [];
    return [`${n ? `${n} su damarı açık, ` : ''}galeride su %${w}.${f.drown ? ' Kazı durdu, su boşaltılıyor.' : w >= 25 ? ' Islak yerde iş yavaşlar.' : ''}`];
  },
};
