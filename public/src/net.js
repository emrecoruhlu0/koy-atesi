// Birlikte oynamanın ağ tarafı. Oyunu ev sahibi yürütür: attığı adımları ve komutları sırasıyla yollar, konuk aynı sırayla tekrar eder.
// Konuğun komutu önce ev sahibine gider, sıraya orada girer. Arada bir özet karşılaştırılır; fark çıkarsa köy yeniden gönderilir.
// Yeni gelen ya da fark olunca ev sahibi de kendi köyünü aynı kayıttan açar: kayda girmeyen geçici veriler iki yanda eşit başlar.
import { decode, digest, encode, guess, hook } from './sim/coop.js';

export const NET = { flush: 80, check: 60, resync: 8000, quiet: 3500, burst: 90, lag: 5 };

/** Sunucuyla konuşan parça. Testte yerine sahtesi konur. */
export function wire(fetcher = (...a) => fetch(...a), Source = globalThis.EventSource) {
  const post = async (what, body, more) => (await fetcher(`/oda/${what}`, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body), ...more })).json();
  let me = null, es = null, busy = false, wait = [];
  async function pump() { // iletiler sırayla gider; biri yoldayken gelenler toplanır
    if (busy || !me || !wait.length) return; busy = true; const to = wait[0].to, list = []; while (wait.length && wait[0].to === to) list.push(wait.shift().msg);
    for (let n = 0; me; n++) try { await post('yolla', { ...me, to, list }); break; } catch { if (n > 8) break; await new Promise((r) => setTimeout(r, 400 * (n + 1))); }
    busy = false; pump();
  }
  return {
    async there() { try { return (await (await fetcher('/oda/var')).json()).ok === true; } catch { return false; } },
    async enter(what, body, on) {
      const q = await post(what, body); if (!q.ok) return q; me = { code: q.code, id: q.id, key: q.key }; wait = [];
      es = new Source(`/oda/dinle?${new URLSearchParams(me)}`); let first = true;
      es.onopen = () => { if (!first) on({ from: 0, m: { t: 'geri' } }); first = false; };
      es.onmessage = (e) => on(JSON.parse(e.data)); es.onerror = () => { if (es?.readyState === 2) on({ from: 0, m: { t: 'kapandi' } }); };
      return q;
    },
    send(msg, to) { wait.push({ msg, to }); pump(); },
    leave() { if (me) post('ayril', me, { keepalive: true }).catch(() => {}); es?.close(); es = me = null; wait = []; },
  };
}

export class Net {
  /** g: oyun. World, world(), enter(w), swap(w), applySpeed(s), speedNow(), left(neden), told(yazı, düzey), changed() */
  constructor(g, line = wire(), clock = () => performance.now()) { Object.assign(this, { g, line, clock }); this.reset(); }
  reset() { this.host = this.guest = this.live = false; this.code = null; this.id = 0; this.folk = []; this.links = []; this.cursors = new Map(); this.ops = []; this.count = 0; this.queue = []; this.left = 0; this.acc = 0; this.pace = 1; this.sent = 0; this.shared = -Infinity; this.asked = false; this.heard = 0; this.hook = null; this.syncs = 0; }
  get on() { return this.host || this.guest; }
  nameOf(id) { return this.folk.find((f) => f.id === id)?.name ?? 'Oyuncu'; }
  hostName() { return this.folk.find((f) => f.host)?.name ?? 'Ev sahibi'; }

  // ---------- oda ----------
  async open(name) {
    const q = await this.line.enter('kur', { name }, (e) => this.hear(e)); if (!q.ok) return q;
    this.host = true; Object.assign(this, { code: q.code, id: q.id, folk: q.list, links: q.links ?? [] }); this.pace = this.g.speedNow(); this.g.swap(this.share(this.g.world())); this.g.changed(); return q;
  }
  async join(code, name) {
    const q = await this.line.enter('katil', { code, name }, (e) => this.hear(e)); if (!q.ok) return q;
    this.guest = true; Object.assign(this, { code: q.code, id: q.id, folk: q.list }); this.heard = this.clock(); this.g.changed(); return q;
  }
  /** quiet: arayan zaten yeni bir köy açıyor. */
  leave(quiet) { if (!this.on) return; const was = this.guest; this.line.leave(); this.unhook(); this.reset(); this.g.changed(); if (was && !quiet) this.g.left('ayrildin'); }
  bye() { if (this.on) this.line.leave(); }
  /** Oda kapanınca köy yerel oyuna döner. */
  unhook() { const w = this.hook && this.g.world(); if (w) for (const k of Object.getOwnPropertyNames(w)) if (typeof w[k] === 'function' && k in w.constructor.prototype) delete w[k]; }

  // ---------- ev sahibi ----------
  /** Köyü herkese yollar ve ev sahibinin oynayacağı eş kopyayı verir. */
  share(w) {
    const text = w.save(); this.ops = []; this.count = 0; this.shared = this.clock(); this.syncs++;
    const mine = this.g.World.load(text); this.arm(mine); this.line.send({ t: 'world', text, pace: this.pace }); return mine;
  }
  arm(w) {
    this.hook = hook(w, {
      onCall: (k, a, run) => { const args = encode(w, a); try { return run(); } finally { this.ops.push(['c', k, args]); } },
      onStep: () => { const o = this.ops; if (typeof o.at(-1) === 'number') o[o.length - 1]++; else o.push(1); if (++this.count % NET.check === 0) o.push(['h', digest(w)]); },
    });
  }
  speed(s) { if (!this.host || s === this.pace) return; this.pace = s; this.ops.push(['v', s]); this.flush(true); }
  /** Biriken adım ve komutları yollar. Sık çağrılır. */
  flush(now) { if (!this.host || (!now && this.clock() - this.sent < NET.flush)) return; this.sent = this.clock(); if (this.folk.length < 2) { this.ops = []; return; } if (this.ops.length) { this.line.send({ t: 'ops', ops: this.ops }); this.ops = []; } }
  /** Konuğun komutu. */
  obey(from, { name, args }) {
    const w = this.g.world(); let r;
    try { const a = decode(w, args); this.ops.push(['c', name, args]); r = this.hook.run(name, a); } catch (e) { r = { ok: false }; if (!/nesne|yol|komut/.test(e.message)) console.error(e); }
    if (r && r.ok === false && r.reason) this.line.send({ t: 'no', why: r.reason }, from);
  }
  resync() { if (this.clock() - this.shared < NET.resync) { this.late ??= setTimeout(() => { this.late = null; if (this.host) this.g.swap(this.share(this.g.world())); }, NET.resync); return; } this.g.swap(this.share(this.g.world())); }

  // ---------- konuk ----------
  receive({ text, pace }) {
    const w = this.g.World.load(text); this.queue = []; this.left = this.acc = 0; this.asked = false; this.pace = pace; this.syncs++;
    this.hook = hook(w, { strict: true, onCall: (k, a) => { this.line.send({ t: 'do', name: k, args: encode(w, a) }, 'host'); return guess(w, k, a); } });
    const first = !this.live; this.live = true; if (first) this.g.enter(w); else this.g.swap(w); this.g.applySpeed(pace);
  }
  askSpeed(s) { this.line.send({ t: 'speed', s }, 'host'); }
  /** Her karede: gelen adımları gecikmeyi küçük tutacak hızda oynatır. */
  advance(dt) {
    const w = this.g.world(); if (!this.live) return; this.acc += this.left * Math.min(1, dt * NET.lag); let most = NET.burst;
    while (this.queue.length) {
      const o = this.queue[0];
      if (typeof o === 'number') { if (this.acc < 1 || most-- <= 0) break; this.acc--; this.left--; w.step(); if (o > 1) this.queue[0]--; else this.queue.shift(); continue; }
      this.queue.shift();
      if (o[0] === 'c') try { this.hook.run(o[1], decode(w, o[2])); } catch { /* ev sahibinde de aynı hatayı verdi */ }
      else if (o[0] === 'v') { this.pace = o[1]; this.g.applySpeed(o[1]); }
      else if (o[0] === 'h' && o[1] !== digest(w)) { if (!this.asked) { this.asked = true; this.line.send({ t: 'fark' }, 'host'); } }
    }
    if (!this.left) this.acc = Math.min(this.acc, 0);
  }
  /** Ev sahibinden uzun süredir ses yok mu? */
  get stalled() { return this.guest && (!this.live || (this.pace > 0 && this.clock() - this.heard > NET.quiet)); }

  // ---------- iletiler ----------
  chat(text) { text = String(text).trim().slice(0, 200); if (!text || !this.on) return; this.line.send({ t: 'chat', text }); this.g.told(`${this.nameOf(this.id)}: ${text}`); }
  point(x, y) { if (this.on && this.folk.length > 1) this.line.send({ t: 'at', x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 }); }
  hear({ from, m }) {
    if (!this.on && m.t !== 'kapandi' && m.t !== 'folk') return;
    const chief = from === this.folk.find((f) => f.host)?.id;
    if (from === 0) {
      if (m.t === 'folk') {
        this.folk = m.list; for (const id of this.cursors.keys()) if (!m.list.some((f) => f.id === id)) this.cursors.delete(id);
        if (m.came) this.g.told(`${m.came} köye katıldı.`, 'good'); if (m.gone) this.g.told(`${m.gone} ayrıldı.`);
        if (m.came && this.host) this.g.swap(this.share(this.g.world())); this.g.changed();
      } else if (m.t === 'kapandi') { if (!this.on) return; const was = this.guest, live = this.live; this.line.leave(); this.unhook(); this.reset(); this.g.changed(); if (was) this.g.left(live ? 'kapandi' : 'ayrildin'); else this.g.told('Oda bağlantısı koptu. Köyün sende, oyun sürüyor.', 'warning'); }
      else if (m.t === 'geri' && this.guest) this.line.send({ t: 'fark' }, 'host');
      return;
    }
    if (m.t === 'at' && Number.isFinite(m.x) && Number.isFinite(m.y)) { this.cursors.set(from, { x: m.x, y: m.y, t: this.clock() }); return; }
    if (m.t === 'chat') return this.g.told(`${this.nameOf(from)}: ${String(m.text).slice(0, 200)}`);
    if (this.host) {
      if (m.t === 'do' && typeof m.name === 'string' && Array.isArray(m.args)) this.obey(from, m);
      else if (m.t === 'speed' && [0, 1, 2, 4].includes(m.s)) { this.g.applySpeed(m.s); this.speed(m.s); this.g.told(m.s ? `${this.nameOf(from)} hızı ${m.s}× yaptı.` : `${this.nameOf(from)} oyunu durdurdu.`); }
      else if (m.t === 'fark') this.resync();
    } else if (this.guest && chief) {
      this.heard = this.clock();
      if (m.t === 'world') this.receive(m);
      else if (m.t === 'ops' && this.live) for (const o of m.ops) { this.queue.push(o); if (typeof o === 'number') this.left += o; }
      else if (m.t === 'no') this.g.told(`${m.why}.`, 'warning');
    }
  }
}
