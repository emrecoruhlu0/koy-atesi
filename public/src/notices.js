// Bildirim kutusunun kararları: ne görünür, ne birleşir, ne yer açar. DOM bilmez, çizimi main.js yapar.
const RANK = { info: 0, good: 0, warning: 1, critical: 2 }, LIFE = { warning: 10, critical: 14 };
/** Birleşince adları tek satırda toplanan haberler. */
const TOGETHER = { master: (n) => `${n} kişi ustalaştı` };
/** Kişi adları ve sayılar dışında aynı olan cümleler aynı haberdir. */
const shape = (m) => { let t = '', at = 0; for (const [i, n] of m.who ?? []) { t += `${m.text.slice(at, i)}@`; at = i + n; } return `${m.level}:${(t + m.text.slice(at)).replace(/\d+/g, '#')}`; };

export class Notices {
  constructor(room = 4, keep = 80) { this.room = room; this.keep = keep; this.clear(); }
  clear() { this.shown = []; this.past = []; this.missed = 0; }
  /** brief: arayüz ipucu, geçmişe yazılmaz. Yeni haber: ya görünen eşine katılır ya da en önemsiz ve en eski haberin yerini alır. */
  push({ text, level = 'info', who = [], at, day, group, brief }) {
    const m = { text, level, who, at, day, key: group ? `${group}` : shape({ text, level, who }), group, n: 1, left: LIFE[level] ?? 8, folk: who.slice(0, 1).map(([i, n, id]) => ({ id, name: text.slice(i, i + n) })) };
    const twin = this.shown.find((q) => q.key === m.key);
    if (twin) { this.join(twin, m); return twin; }
    if (!brief) this.past.push(m); if (this.past.length > this.keep) this.past.shift();
    this.shown.push(m);
    while (this.shown.length > this.room) {
      const low = Math.min(...this.shown.map((q) => RANK[q.level] ?? 0)), out = this.shown.find((q) => (RANK[q.level] ?? 0) === low);
      this.shown.splice(this.shown.indexOf(out), 1); if (low > 0) this.missed++;
    }
    return m;
  }
  /** Aynı haber yeniden geldi: sayı artar, süre tazelenir, yer en son olana bakar. */
  join(a, b) {
    a.n++; a.left = Math.max(a.left, b.left); a.at = b.at ?? a.at; a.day = b.day; for (const p of b.folk) if (!a.folk.some((q) => q.id === p.id)) a.folk.push(p);
    const head = TOGETHER[a.group]; if (!head) { a.text = b.text; a.who = b.who; return; }
    const few = a.folk.slice(0, 4); let t = `${head(a.folk.length)}: `; a.who = few.map((p, i) => { if (i) t += ', '; const at = t.length; t += p.name; return [at, p.name.length, p.id]; });
    if (a.folk.length < 2) { a.text = b.text; a.who = b.who; return; }
    a.text = `${t}${a.folk.length > few.length ? ` ve ${a.folk.length - few.length} kişi daha` : ''}.`;
  }
  /** Süre işler; hold(m) doğruysa (üstünde fare var) beklemeye alınır. */
  tick(dt, hold = () => false) { for (const m of this.shown) m.left = m.left <= dt && hold(m) ? 1.5 : m.left - dt; this.shown = this.shown.filter((m) => m.left > 0); }
}
