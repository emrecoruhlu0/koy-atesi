// Dışarı giden yük: araçlar köyün malını uzak şantiyelere toptan götürür. Yöntemler World sınıfına eklenir (world.js sonu).
// Durağın yükleme rafı b.shelf içindedir ve köyün hesabına dahildir (store.js tally). l.out: araçla köyden dışarı giden mal, l.sent: hattın bugüne dek götürdüğü.
// Uzak durakta araç bekleyen b.hold köyün hesabında değildir; yakındaki şantiyenin işine yarıyorsa köye hiç gitmeden kullanılır.
import { FREIGHT, STORE, VEHICLES } from './data.js';
import { rectDist } from './path.js';

const sum = (o) => Object.values(o ?? {}).reduce((s, n) => s + n, 0), more = (o, k, n) => { o[k] = (o[k] ?? 0) + n; };

export const Freight = {
  /** Yükleme rafında mal duran durak. */
  isBay(b) { return b.type === 'stop' && !!b.built && !!b.shelf; },
  stack(b, k, n) { if (n > 0) more(b.shelf ??= {}, k, n); },
  /** Şantiyeye en yakın uzak durak; köye hattı olmayan durak sayılmaz. */
  stopFor(s) {
    let best = null, d = Infinity; for (const l of this.lines) for (const id of [l.a, l.b]) { const o = typeof id === 'number' && this.byId.get(id); if (!o || !this.isFar(o) || !(this.hopsOf(o) < Infinity)) continue; const n = rectDist(s.x, s.y, o); if (n < d || (n === d && o.id < best.id)) { d = n; best = o; } }
    return best && { stop: best, d };
  },
  /** Uzak durakların istediği mal: Map(durak → { mal: miktar }). Köylünün sırtlayıp götürdüğü ve durakta hazır duran sayılmaz. */
  freightPlan() {
    const plan = new Map(); if (!this.far || !this.lines.length) return plan;
    for (const s of this.buildings) if (s.lack) {
      const q = this.stopFor(s); if (!q) continue;
      for (const k in s.lack) {
        const n = this.unclaimed(s, k); if (!(n > 0)) continue; let near = Infinity; for (const r of this.racks) if (!this.isBay(r) && (r.shelf?.[k] ?? 0) >= 1) near = Math.min(near, rectDist(s.x, s.y, r));
        if (near - q.d >= FREIGHT.gain) { if (!plan.has(q.stop.id)) plan.set(q.stop.id, {}); more(plan.get(q.stop.id), k, n); }
      }
    }
    return plan;
  },
  /** Bu durak ve ötesindeki duraklar. */
  beyond(o) {
    const out = new Set([o.id]), edge = [o]; for (const e of edge) for (const l of this.linesOf(e)) { const id = l.a === e.id ? l.b : l.a, q = typeof id === 'number' && this.byId.get(id); if (q && !out.has(q.id) && this.hopsOf(q) > this.hopsOf(e)) { out.add(q.id); edge.push(q); } }
    return out;
  },
  /** Bu durağa ve ötesine daha gönderilecek mal; rafta ve yolda olan düşülür. */
  wantVia(o, plan = this.freightPlan()) {
    const want = {}; if (!plan.size) return want; const zone = this.beyond(o); for (const id of zone) for (const [k, n] of Object.entries(plan.get(id) ?? {})) more(want, k, n);
    for (const id of zone) { const b = this.byId.get(id); for (const k in want) want[k] -= b.shelf?.[k] ?? 0; }
    for (const l of this.lines) if (l.out && (zone.has(l.a) || zone.has(l.b))) for (const k in want) want[k] -= l.out[k] ?? 0;
    for (const k in want) if (!(want[k] >= 1)) delete want[k]; return want;
  },
  /** Aracın yükleyebileceği yerler: durağın rafı, köydeyse yanındaki depolar da. */
  docks(e) { return this.racks.filter((r) => r === e || (this.hopsOf(e) === 0 && !this.isBay(r) && rectDist(e.x, e.y, r) <= FREIGHT.grab)); },
  /** e durağından o durağına gidecek yük: [[raf, mal, miktar], ...]. Az mal için sefere çıkılmaz. */
  cargoFor(l, e, o) {
    if (e.camp || o.camp || !(this.hopsOf(o) > this.hopsOf(e)) || !(this.hopsOf(o) < Infinity)) return []; const want = this.wantVia(o), list = []; let room = VEHICLES[l.kind].cargo - this.carFull(l), all = 0;
    if (Object.keys(want).length) for (const r of this.docks(e)) for (const k in want) { const n = Math.min(want[k], room, r.shelf?.[k] ?? 0); if (n < 0.5) continue; list.push([r, k, n]); want[k] -= n; room -= n; all += n; }
    return all >= FREIGHT.least ? list : [];
  },
  loadOut(l, e, o) { for (const [r, k, n] of this.cargoFor(l, e, o)) { const got = this.unshelve(r, k, n); if (got > 0) more(l.out ??= {}, k, got); } },
  dropOut(l, e) { if (!l.out) return; for (const [k, n] of Object.entries(l.out)) this.stack(e, k, n); l.sent = (l.sent ?? 0) + sum(l.out); delete l.out; },
  /** Vurulan araçtaki mal gider; şantiye kendi payını köyden yeniden ister. */
  loseOut(l) { const n = sum(l.out); for (const [k, m] of Object.entries(l.out ?? {})) this.res[k] = Math.max(0, this.res[k] - m); delete l.out; return n; },
  /** Bu mal araçla yolda mı? Yoldaysa kimse aynı yük için köyden yürümez. */
  coming(s, k) {
    if (!this.far || !this.lines.some((l) => l.out?.[k] > 0)) return 0; const q = this.stopFor(s); if (!q) return 0;
    return this.lines.reduce((n, l) => n + (l.out?.[k] > 0 && this.running(l) && [l.a, l.b].some((id) => { const e = this.byId.get(id); return e && this.isFar(e) && this.beyond(e).has(q.stop.id); }) ? l.out[k] : 0), 0);
  },
  /** Uzak durakta araç bekleyen mal yakındaki şantiyeye lazımsa orada kalır. */
  useHold() {
    if (!this.far || !this.lines.length) return; let plan = null;
    for (const b of this.buildings) if (b.type === 'stop' && b.hold && this.held(b) >= 1) {
      plan ??= this.freightPlan(); const want = plan.get(b.id); if (!want) continue;
      for (const k in want) { const n = Math.floor(Math.min(b.hold[k] ?? 0, want[k] - (b.shelf?.[k] ?? 0))); if (n < 1) continue; const was = this.res[k]; this.gain(k, n); const got = this.res[k] - was; if (got <= 0) continue; this.stack(b, k, got); b.hold[k] -= got; if (b.hold[k] < 0.01) delete b.hold[k]; }
    }
  },
  /** Ambarcının işi: araca yetişmeyen malı köy durağına yığar. */
  bayJob(can, busy) {
    if (!this.far || !this.lines.length) return null; const plan = this.freightPlan(); if (!plan.size) return null;
    for (const l of this.lines) {
      if (!this.running(l)) continue; const a = this.endOf(l.a), b = this.endOf(l.b); if (!a || !b || a.camp || b.camp) continue; const [e, o] = this.hopsOf(a) <= this.hopsOf(b) ? [a, b] : [b, a]; if (this.hopsOf(e) !== 0 || !(this.hopsOf(o) > 0) || !can(e)) continue;
      const want = this.wantVia(o, plan), docks = this.docks(e); for (const k in want) {
        const need = want[k] - docks.reduce((s, r) => s + (r.shelf?.[k] ?? 0), 0); if (need < STORE.least || busy.some((j) => j.res === k && j.to === e.id)) continue;
        const from = this.sourceFor(e.x, e.y, k, need, (d) => !docks.includes(d) && !this.isBay(d) && can(d) && (d.shelf?.[k] ?? 0) >= STORE.least); if (from) return { kind: 'store', act: 'move', why: 'freight', id: from.id, to: e.id, res: k, most: Math.min(need, STORE.load) };
      }
    }
    return null;
  },
  /** Panel satırları: durakta şantiye için duran ve daha beklenen mal. */
  freightLines(b, name) {
    if (b.type !== 'stop' || !b.built) return []; const list = (o) => Object.entries(o ?? {}).filter(([, n]) => n >= 1).map(([k, n]) => `${Math.floor(n)} ${name(k)}`).join(', '), out = [], here = list(b.shelf), want = this.isFar(b) && this.hopsOf(b) < Infinity ? list(this.wantVia(b)) : '';
    if (here) out.push(this.isFar(b) ? `Şantiyeler için indirilen mal: ${here}.` : `Uzak şantiyelere gidecek mal: ${here}.`); if (want) out.push(`Uzak şantiyelerin beklediği mal: ${want}.`); return out;
  },
};
