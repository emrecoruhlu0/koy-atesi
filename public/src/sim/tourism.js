// Turizm: gezilecek yerler, oteller, haritada dolaşan turistler ve havaalanı. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, BUILDINGS, TOUR, SIGHTSEE, NAMES, TIME } from './data.js';
import { dice } from './lore.js';

const mid = (b) => [b.x + b.w / 2, b.y + b.h / 2];

export const Tourism = {
  get tourists() { return this.city?.guests ?? []; },
  /** Turistin gezeceği yerler. */
  get sightsee() { return this.buildings.filter((b) => b.built && SIGHTSEE[b.type] && !b.off && !this.buildingCorrupted(b)); },
  /** Yerleşimin çekiciliği: her türden en çok üç yapı sayılır, çeşit ayrıca sevilir. */
  charm() { const by = {}; for (const b of this.sightsee) by[b.type] = (by[b.type] ?? 0) + 1; const kinds = Object.keys(by).length; return Object.entries(by).reduce((s, [t, n]) => s + SIGHTSEE[t][0] * [0, 1, 1.5, 1.8][Math.min(3, n)], 0) + kinds * TOUR.variety + this.sights.filter((s) => s.found).length + (this.masterworkCharm?.() ?? 0) + (this.museumCharm?.() ?? 0) + (this.heritageCharm?.() ?? 0); },
  beds() { return this.buildings.reduce((s, b) => s + (b.built && b.type === 'hotel' ? TOUR.beds * b.lv : 0), 0); },
  get fame() { return this.city?.fame ?? TOUR.fame; },
  /** Bu sabah gelecek turist sayısı: çekicilik, ün, yatak ve ulaşım belirler. */
  tourWish() { return Math.max(0, Math.round((this.charm() / TOUR.per) * (0.4 + this.fame / 60) * (this.ledBy('trade') ? 1.2 : 1) + (this.live('radio') ? 1 : 0) + (this.has('airport') ? TOUR.air : 0))); },
  /** Giriş kapısı: havaalanı, hatlı durak ya da yolun ucu. */
  tourGate(k) {
    const port = this.buildings.find((b) => b.type === 'airport' && b.built); if (port && k % 3 !== 2) return port; const ids = new Set(this.lines.flatMap((l) => [l.a, l.b])), stop = this.buildings.filter((b) => b.built && ids.has(b.id)).sort((a, b) => Math.hypot(b.x - this.center.x, b.y - this.center.y) - Math.hypot(a.x - this.center.x, a.y - this.center.y))[0]; return stop ?? port ?? null;
  },
  /** Turisti kapıya ya da köyün dışına koyar; yer bulunamazsa false. */
  landTourist(t, k) {
    const gate = this.tourGate(k); if (gate) { this.moveOut(t, gate); return true; }
    for (let n = 0; n < 40; n++) { const a = dice(this.seed, this.day * 61 + k * 7 + n, 701) * Math.PI * 2, r = TOUR.walk - n * 0.25, x = Math.round(this.center.x + Math.cos(a) * r), y = Math.round(this.center.y + Math.sin(a) * r); if (x < 1 || y < 1 || x > N - 2 || y > N - 2 || this.fog[y * N + x] || this.corrupt[y * N + x] || !(this.walkCost(y * N + x) < 9)) continue; t.x = x + 0.5; t.y = y + 0.5; if (this.canReach(t, this.center)) return true; }
    return false;
  },
  tourDawn() {
    const c = this.city; if (!c) return; const was = c.guests ?? []; c.wasEarn = c.earn ?? 0; c.earn = 0;
    if (was.length) { // gidenlerin izlenimi üne yazılır
      const good = was.reduce((s, t) => s + Math.min(1, t.seen.length / TOUR.stay), 0) / was.length, dark = this.buildings.some((b) => b.built && b.type === 'hotel' && this.buildingCorrupted(b)) ? 10 : 0;
      c.fame = Math.max(0, Math.min(100, this.fame + (good - 0.5) * TOUR.swing - dark - Math.min(8, this.lastLosses * 2)));
    }
    c.guests = []; const beds = this.beds(); if (!beds || !this.civic) return; const n = Math.min(beds, this.tourWish());
    for (let k = 0; k < n; k++) { const t = { id: this.nextId++, name: NAMES[Math.floor(dice(this.seed, this.day * 17 + k, 702) * NAMES.length)], x: 0, y: 0, path: null, goal: null, seen: [], paid: 0, t: 0, wait: 2 + k * TOUR.gap, face: 1, hide: true, to: null }; if (this.landTourist(t, k)) c.guests.push(t); }
    if (c.guests.length && !c.told.tour) { c.told.tour = 1; this.say(`İlk turistler geldi: ${c.guests.length} kişi. Gezdikleri her yerde para bırakırlar.`, 'good', c.guests[0].x, c.guests[0].y); this.chronicle('İlk turistler geldi.', 'event'); }
  },
  /** Sıradaki durak: görmediği yerlerden çekici ve yakın olanı. */
  nextSight(t) {
    let best = null, bs = -Infinity; for (const b of this.sightsee) { if (t.seen.includes(b.id) || (t.shut ?? []).includes(b.id)) continue; const s = SIGHTSEE[b.type][0] * 3 - Math.hypot(b.x - t.x, b.y - t.y) * 0.35 + dice(this.seed, t.id * 11 + b.id, 703) * 6; if (s > bs) { bs = s; best = b; } } return best;
  },
  /** Her adımda: yürür, gezer, akşam otele çekilir. */
  updateTourists(dt) {
    if (!this.city?.guests?.length) return;
    for (const t of this.city.guests) {
      if (t.wait > 0) { t.wait -= dt; if (t.wait <= 0) t.hide = false; continue; } if (t.bed) continue;
      const late = this.phase !== 'day' || this.clock > TIME.day - TOUR.home;
      if (late) { const h = this.hotelOf(t); if (!h) { t.hide = true; t.bed = true; continue; } if (t.to !== h.id) { t.to = h.id; t.path = null; t.goal = null; t.busy = false; } const x = t.x, r = this.walk(t, h, TOUR.speed, dt); if (Math.abs(t.x - x) > 0.001) t.face = t.x > x ? 1 : -1; if (r === 'there' || (r === 'blocked' && this.phase === 'night')) { t.bed = true; t.hide = true; } continue; }
      let b = t.to && this.byId.get(t.to); if (!b || !b.built || t.seen.includes(b.id)) { b = this.nextSight(t); t.to = b?.id ?? null; t.path = null; t.goal = null; t.t = 0; t.busy = false; if (!b) { t.wait = 5; continue; } }
      const x = t.x, r = this.walk(t, b, TOUR.speed, dt); if (Math.abs(t.x - x) > 0.001) t.face = t.x > x ? 1 : -1;
      if (r === 'blocked') { (t.shut ??= []).push(b.id); t.to = null; continue; } if (r !== 'there') { t.busy = false; continue; }
      t.busy = true; t.t += dt; if (t.t >= TOUR.look) this.payTourist(t, b);
    }
  },
  hotelOf(t) { const list = this.buildings.filter((b) => b.built && b.type === 'hotel'); return list.length ? list[t.id % list.length] : null; },
  payTourist(t, b) {
    const n = Math.min(Math.max(0, TOUR.purse - t.paid), Math.round(SIGHTSEE[b.type][1] * (0.7 + this.fame / 100) * (this.wardOf(b)?.kind === 'trade' ? 1.2 : 1))); t.seen.push(b.id); t.to = null; t.busy = false; t.t = 0; t.paid += n; this.city.earn = (this.city.earn ?? 0) + n; if (n) { this.gain('gold', n); this.emit({ type: 'coin', x: t.x, y: t.y }); }
    if (b.type === 'market' && t.paid < TOUR.purse) { const k = Object.keys(TOUR.gifts).find((g) => (this.res[g] ?? 0) > this.cap * TOUR.spare); if (k) { this.res[k] -= 1; this.gain('gold', TOUR.gifts[k]); t.paid += TOUR.gifts[k]; this.city.earn += TOUR.gifts[k]; } }
  },
  tourLines(b) { if (!b.built) return []; if (b.type === 'hotel') return [`${this.tourists.length}/${this.beds()} yatak dolu.`, `Turistler bugün ${this.city.earn ?? 0} altın bıraktı.`]; if (b.type === 'airport') return [`Her sabah ${TOUR.air} turist daha getirir.`]; return SIGHTSEE[b.type] ? [`Turistler ${BUILDINGS[b.type].name.toLocaleLowerCase('tr')} gezmek için uğrar, kişi başı yaklaşık ${SIGHTSEE[b.type][1]} altın bırakır.`] : []; },
};
