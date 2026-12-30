// Tüm sesler Web Audio ile üretilir; ses dosyası yok.
const KEY = 'koyatesi.ses';
const semi = (f, n) => f * 2 ** (n / 12);
// Aynı efektin üst üste binmesini önleyen en kısa aralık (sn)
const GAP = { bark: 1.2, calm: 0.6, arrow: 0.07, oil: 0.25, horse: 1.5, charge: 0.25, frost: 0.2, zap: 0.12, chop: 0.09, pick: 0.09, hammer: 0.11, clash: 0.1, bash: 0.13, kill: 0.06, cleanse: 0.25, spit: 0.1, mana: 0.3, trap: 0.08, sawmill: 0.3, mason: 0.12, bakery: 0.4, fish: 0.6, splash: 0.3 };

export class Sound {
  constructor() {
    this.prefs = { music: 0.6, sfx: 0.8, muted: false };
    try { Object.assign(this.prefs, JSON.parse(localStorage.getItem(KEY) ?? '{}')); } catch { /* varsayılanlar kalır */ }
    this.ctx = null; this.last = {}; this.phase = 'day'; this.danger = 0; this.step = 0; this.motif = null;
    this.scene = { season: 'spring', sky: null, map: 'valley', fest: false, boss: false };
  }
  /** Tarayıcı kuralı: ilk tıklama ya da tuştan sonra çağrılır. */
  init(ctx) {
    if (this.ctx) { if (this.ctx.state === 'suspended' && !document.hidden) this.ctx.resume(); return; }
    const AC = globalThis.AudioContext;
    if (!ctx && !AC) return;
    this.ctx = ctx ?? new AC();
    const c = this.ctx, comp = c.createDynamicsCompressor();
    comp.threshold.value = -16; comp.ratio.value = 5;
    this.master = c.createGain(); this.sfx = c.createGain(); this.music = c.createGain();
    this.sfx.connect(this.master); this.music.connect(this.master); this.master.connect(comp);
    const limit = c.createDynamicsCompressor(); // kalabalık gecede patlamayı önler
    limit.threshold.value = -5; limit.knee.value = 0; limit.ratio.value = 20; limit.attack.value = 0.001; limit.release.value = 0.08;
    const out = c.createGain(); out.gain.value = 0.8;
    comp.connect(limit); limit.connect(out); out.connect(c.destination);
    const len = c.sampleRate * 2;
    this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    // Kısa yankı: sönümlenen gürültü
    const ir = c.createBuffer(2, c.sampleRate * 1.8, c.sampleRate);
    for (let ch = 0; ch < 2; ch++) { const a = ir.getChannelData(ch); for (let i = 0; i < a.length; i++) a[i] = (Math.random() * 2 - 1) * (1 - i / a.length) ** 3; }
    this.hall = c.createConvolver(); this.hall.buffer = ir;
    const wet = c.createGain(); wet.gain.value = 0.35;
    this.hall.connect(wet); wet.connect(this.master);
    this.nextNote = c.currentTime + 0.1;
    this.apply();
    if (!ctx) {
      setInterval(() => this.schedule(), 150);
      document.addEventListener('visibilitychange', () => (document.hidden ? c.suspend() : c.resume()));
    }
  }
  set(k, v) {
    this.prefs[k] = v;
    try { localStorage.setItem(KEY, JSON.stringify(this.prefs)); } catch { /* depolama kapalı */ }
    this.apply();
  }
  apply() {
    if (!this.ctx) return;
    const t = this.ctx.currentTime, p = this.prefs;
    this.master.gain.setTargetAtTime(p.muted ? 0 : 0.9, t, 0.03);
    this.sfx.gain.setTargetAtTime(p.sfx * 1.7, t, 0.03);
    this.music.gain.setTargetAtTime(p.music * 1.3, t, 0.05);
  }

  // ---------- yapı taşları ----------
  env(t, peak, attack, decay) {
    const g = this.ctx.createGain();
    g.gain.setValueAtTime(0.0001, t);
    g.gain.linearRampToValueAtTime(peak, t + attack);
    g.gain.exponentialRampToValueAtTime(0.0001, t + attack + decay);
    return g;
  }
  tone(out, t, f, { to = f, type = 'sine', g = 0.3, a = 0.004, d = 0.2, lp = 0 } = {}) {
    const o = this.ctx.createOscillator(), e = this.env(t, g, a, d);
    o.type = type;
    o.frequency.setValueAtTime(f, t);
    if (to !== f) o.frequency.exponentialRampToValueAtTime(to, t + a + d);
    let n = o;
    if (lp) { const q = this.ctx.createBiquadFilter(); q.type = 'lowpass'; q.frequency.value = lp; n = o.connect(q); }
    n.connect(e).connect(out);
    o.start(t); o.stop(t + a + d + 0.05);
  }
  noise(out, t, f, { to = f, type = 'bandpass', q = 1, g = 0.3, a = 0.002, d = 0.1 } = {}) {
    const s = this.ctx.createBufferSource(), fl = this.ctx.createBiquadFilter(), e = this.env(t, g, a, d);
    s.buffer = this.noiseBuf; s.loop = true;
    fl.type = type; fl.Q.value = q;
    fl.frequency.setValueAtTime(f, t);
    if (to !== f) fl.frequency.exponentialRampToValueAtTime(to, t + a + d);
    s.connect(fl).connect(e).connect(out);
    s.start(t, Math.random() * 1.5); s.stop(t + a + d + 0.05);
  }

  // ---------- efektler ----------
  /** at: { gain, pan } — haritadaki yere göre. Verilmezse arayüz sesidir. */
  play(name, at = { gain: 1, pan: 0 }) {
    const c = this.ctx, fx = FX[name];
    if (!c || !fx || this.prefs.muted || at.gain < 0.03) return false;
    const t = c.currentTime + 0.005;
    if (t - (this.last[name] ?? -9) < (GAP[name] ?? 0.03)) return false;
    this.last[name] = t;
    const g = c.createGain(), p = c.createStereoPanner();
    g.gain.value = at.gain * (WORK.has(name) ? 0.4 : 1); p.pan.value = at.pan;
    g.connect(p).connect(this.sfx);
    if (HALL.has(name)) p.connect(this.hall);
    fx(this, g, t, 0.94 + Math.random() * 0.12);
    return true;
  }

  // ---------- müzik ----------
  mood(phase, danger, scene) { this.phase = phase; this.danger = danger; if (scene) this.setScene(scene); }
  setScene(s) { if (s) Object.assign(this.scene, s); }
  pluck(t, f, g) {
    this.tone(this.music, t, f, { type: 'triangle', g, a: 0.005, d: 1.1, lp: 1800 });
    this.tone(this.music, t, f * 2, { g: g * 0.35, a: 0.003, d: 0.4 });
    this.tone(this.hall, t, f, { type: 'triangle', g: g * 0.25 * this.prefs.music, a: 0.01, d: 0.8 });
  }
  pad(t, f, len, g) {
    for (const k of [1, 1.004]) this.tone(this.music, t, f * k, { type: 'sawtooth', g, a: len * 0.4, d: len * 0.7, lp: 420 });
  }
  schedule(until = this.ctx.currentTime + 0.7) {
    const c = this.ctx;
    if (c.state === 'suspended' && c.constructor === globalThis.AudioContext) return;
    if (this.nextNote < c.currentTime) this.nextNote = c.currentTime + 0.05;
    const sc = this.scene ?? {};
    const stepLen = sc.fest && this.phase === 'day' ? 0.29 : this.phase === 'day' ? (sc.season === 'winter' ? 0.41 : 0.36) : 0.42;
    while (this.nextNote < until) { this.beat(this.nextNote, this.step++); this.nextNote += stepLen; }
  }
  /** Sekizlik nota: mevsim, şenlik, doğa olayı ve gece tehlikesine göre dinamik makam ve atmosfer. */
  beat(t, n) {
    const sc = this.scene ?? {}, night = this.phase !== 'day', fest = !!sc.fest && !night, dread = sc.sky === 'eclipse' || !!sc.boss;
    const biome = sc.map ?? 'valley', seaBiome = biome === 'coast' || biome === 'islands' || biome === 'atoll';
    const cycle = fest ? 14 : 16, i = n % cycle, bar = Math.floor(n / cycle), root = dread ? 130.81 : sc.season === 'winter' ? 164.81 : biome === 'canyon' ? 138.59 : seaBiome ? 155.56 : 146.83;
    const key = `${night ? 'n' : 'd'}:${sc.season}:${biome}:${fest ? 1 : 0}:${dread ? 1 : 0}`;
    const scale = dread ? [0, 1, 4, 6, 7, 8, 10, 12]
      : night ? [0, 1, 4, 5, 7, 8, 10, 12]
      : fest ? [0, 2, 4, 5, 7, 9, 11, 12]
      : biome === 'canyon' ? [0, 1, 4, 5, 7, 8, 10, 12]
      : seaBiome && sc.season !== 'winter' ? [0, 2, 4, 6, 7, 9, 11, 12]
      : sc.season === 'summer' ? [0, 2, 4, 7, 9, 12, 14, 16]
      : sc.season === 'autumn' ? [0, 2, 3, 5, 7, 8, 10, 12]
      : sc.season === 'winter' ? [0, 2, 3, 7, 8, 10, 12, 15]
      : [0, 2, 3, 5, 7, 9, 10, 12];
    if (i === 0 && (bar % 4 === 0 || !this.motif || this.motif.key !== key)) {
      let k = 4;
      this.motif = Array.from({ length: cycle }, (_, s) => {
        k = Math.max(0, Math.min(7, k + Math.floor(Math.random() * 5) - 2));
        const p = fest ? (s % 2 === 0 ? 0.78 : 0.4) : night ? (s % 4 === 0 ? 0.5 : 0.12) : s % 2 === 0 ? 0.62 : 0.2;
        return Math.random() < p ? k : -1;
      });
      this.motif[0] = night || dread ? 0 : 4; this.motif.key = key;
    }
    if (i === 0) {
      this.pad(t, root / 2, 5.6, night || dread ? 0.11 : 0.06);
      this.pad(t, semi(root / 2, dread ? 6 : night && bar % 2 ? 8 : 7), 5.6, night || dread ? 0.065 : 0.045);
    }
    const k = this.motif?.[i] ?? -1;
    if (k >= 0 && !(bar % 4 === 3 && i > cycle - 6)) {
      const freq = semi(night ? root : root * 2, scale[k]);
      if (sc.season === 'winter' && !fest) this.tone(this.music, t, freq * 2, { type: 'sine', g: 0.08, a: 0.008, d: 1.3 });
      else if (biome === 'highland' && !night && i % 4 === 0) { // yayla ney / kaval nefesi
        this.tone(this.music, t, freq, { type: 'sine', g: 0.13, a: 0.09, d: 1.1 });
        this.noise(this.music, t, freq * 1.5, { q: 6, g: 0.025, a: 0.08, d: 0.6 });
      } else this.pluck(t, freq, i % 4 === 0 ? 0.2 : 0.14);
    }
    if (!night && !fest && seaBiome && i % 8 === 0) { // kıyı / atol dalga nefesi ve arp dokunuşu
      this.noise(this.music, t, 360, { to: 720, q: 0.9, g: 0.045, a: 0.45, d: 1.3 });
    }
    if (!night && !fest && biome === 'canyon' && (i % 8 === 0 || i % 8 === 5)) { // kanyon bendir nabzı
      this.tone(this.music, t, i % 8 === 0 ? 116 : 152, { to: 62, g: 0.14, d: 0.18 });
    }
    if (dread && i === 0) { // tutulma / boss derin rezonans dronu
      this.tone(this.music, t, Math.max(40, root / 4), { type: 'triangle', g: 0.14, a: 0.6, d: 3.4 });
    }
    if (fest) { // 7/8 aksak şenlik davulu ve tefi (2+2+3)
      const p = i % 7;
      if (p === 0 || p === 4) this.tone(this.music, t, 128, { to: 58, g: 0.34, d: 0.22 });
      if (p === 2 || p === 5 || p === 6) this.noise(this.music, t, 2400, { q: 2.2, g: 0.13, d: 0.05 });
    }
    if ((night && this.danger > 0) || (dread && night)) { // düm - - tek - - düm tek
      const p = i % 8, g = Math.min(1, 0.55 + Math.max(this.danger, dread ? 4 : 0) * 0.04);
      if (p === 0 || p === 6) this.tone(this.music, t, dread ? 92 : 105, { to: 44, g: 0.6 * g, d: 0.3 });
      if (p === 3 || p === 7) this.noise(this.music, t, 1700, { q: 2, g: 0.22 * g, d: 0.07 });
    }
    if ((sc.season === 'winter' || sc.sky === 'blizzard') && i % 8 === 0 && Math.random() < 0.45) this.noise(this.music, t, 480, { to: 920, q: 1.4, g: 0.07, a: 0.4, d: 1.4 });
    if (night && !this.danger && !dread && Math.random() < 0.3) for (let c = 0; c < 3; c++) this.tone(this.music, t + c * 0.055, 4300, { g: 0.018, d: 0.03 }); // cırcır böceği
    if (!night && sc.season !== 'winter' && Math.random() < 0.035) { // kuş
      const f = 2200 + Math.random() * 900;
      for (let c = 0; c < 3; c++) this.tone(this.music, t + c * 0.11, f, { to: f * (c % 2 ? 0.8 : 1.25), g: 0.035, d: 0.07 });
    }
  }
}

const WORK = new Set(['plant', 'calm', 'hen', 'sheep', 'cow', 'kitchen', 'smokehouse', 'heal', 'chop', 'timber', 'pick', 'hammer', 'sawmill', 'mason', 'bakery', 'fish']); // gün boyu duyulan işler arkada kalsın
const HALL = new Set(['great', 'flood', 'lightning', 'coredeath', 'dusk', 'dawn', 'research', 'event', 'age', 'season', 'ship', 'treasure', 'warden', 'upgrade', 'win', 'lose', 'purify', 'mend', 'death', 'bell', 'flare', 'probe', 'mortar']);
const chord = (s, o, t, f, notes, gap, opt) => notes.forEach((n, i) => s.tone(o, t + i * gap, semi(f, n), opt));
export const FX = {
  timber: (s, o, t, r) => { for (const [k, f] of [[0, 210], [0.13, 260], [0.24, 190]]) s.noise(o, t + k, f * r * 4, { to: f * 2, q: 6, g: 0.3, a: 0.02, d: 0.1 }); s.noise(o, t + 0.45, 500, { to: 1600, q: 0.7, g: 0.25, a: 0.25, d: 0.15 }); s.tone(o, t + 0.86, 95 * r, { to: 38, g: 0.55, d: 0.3 }); s.noise(o, t + 0.86, 900, { to: 160, type: 'lowpass', g: 0.4, d: 0.3 }); },
  gizmo: (s, o, t, r) => { s.tone(o, t, 260 * r, { to: 90, type: 'square', g: 0.14, d: 0.1, lp: 900 }); s.noise(o, t, 900 * r, { to: 300, g: 0.3, d: 0.12 }); },
  gust: (s, o, t) => { s.noise(o, t, 600, { to: 2200, q: 0.8, g: 0.35, a: 0.05, d: 0.4 }); },
  spellcast: (s, o, t) => { s.tone(o, t, 330, { to: 880, g: 0.14, a: 0.05, d: 0.6 }); s.tone(o, t + 0.12, 495, { to: 1320, g: 0.1, a: 0.05, d: 0.6 }); },
  divine: (s, o, t) => { for (const f of [196, 294, 392, 587]) s.tone(o, t, f, { g: 0.1, a: 0.12, d: 1.2 }); },
  blink: (s, o, t, r) => { s.tone(o, t, 500 * r, { to: 1500, g: 0.08, d: 0.16 }); },
  blast: (s, o, t) => { s.noise(o, t, 1800, { to: 60, type: 'lowpass', g: 0.8, d: 0.7 }); s.tone(o, t, 90, { to: 30, g: 0.5, d: 0.5 }); },
  arrow: (s, o, t, r) => { s.noise(o, t, 2600 * r, { to: 900, q: 1.5, g: 0.5, d: 0.11 }); s.tone(o, t, 320 * r, { to: 160, type: 'triangle', g: 0.16, d: 0.06 }); },
  bolt: (s, o, t, r) => { s.tone(o, t, 150 * r, { to: 55, type: 'square', g: 0.22, d: 0.16, lp: 700 }); s.noise(o, t, 1300, { to: 400, g: 0.35, d: 0.2 }); },
  horse: (s, o, t, r) => { s.tone(o, t, 900 * r, { to: 1250, type: 'sawtooth', g: 0.07, a: 0.03, d: 0.16, lp: 2400 }); s.tone(o, t + 0.16, 1200 * r, { to: 480, type: 'sawtooth', g: 0.08, a: 0.02, d: 0.5, lp: 2000 }); },
  charge: (s, o, t, r) => { for (const k of [0, 0.07, 0.14]) s.noise(o, t + k, 420 * r, { to: 160, q: 1.4, g: 0.45, d: 0.07 }); s.noise(o, t + 0.2, 1500, { to: 400, q: 1, g: 0.35, d: 0.14 }); },
  great: (s, o, t) => { for (const [k, f] of [[0, 147], [0.5, 147], [1, 196]]) { s.tone(o, t + k, f, { type: 'sawtooth', g: 0.16, a: 0.06, d: 0.75, lp: 900 }); s.tone(o, t + k, f / 2, { type: 'triangle', g: 0.2, a: 0.05, d: 0.8 }); } },
  flood: (s, o, t) => { s.noise(o, t, 220, { to: 900, q: 0.6, g: 0.7, a: 0.25, d: 2.4 }); s.noise(o, t + 0.2, 1400, { to: 500, q: 0.5, g: 0.4, a: 0.3, d: 1.9 }); s.tone(o, t, 62, { to: 40, type: 'triangle', g: 0.4, a: 0.1, d: 1.6 }); },
  oil: (s, o, t, r) => { s.noise(o, t, 900 * r, { to: 3400, q: 0.7, g: 0.4, a: 0.04, d: 0.45 }); s.tone(o, t, 120 * r, { to: 70, g: 0.2, d: 0.2 }); },
  frost: (s, o, t, r) => { s.tone(o, t, 1500 * r, { to: 2300, type: 'triangle', g: 0.1, d: 0.25 }); s.noise(o, t + 0.12, 5200, { to: 2600, q: 2, g: 0.2, d: 0.25 }); },
  zap: (s, o, t, r) => { s.noise(o, t, 4200 * r, { to: 700, q: 1.2, g: 0.45, d: 0.16 }); s.tone(o, t, 420 * r, { to: 70, type: 'sawtooth', g: 0.16, d: 0.14, lp: 1800 }); },
  rock: (s, o, t, r) => { s.tone(o, t, 210 * r, { to: 90, type: 'triangle', g: 0.35, d: 0.12 }); s.tone(o, t + 0.29, 80 * r, { to: 34, g: 0.6, d: 0.3 }); s.noise(o, t + 0.29, 700, { to: 120, type: 'lowpass', g: 0.5, d: 0.3 }); },
  sawmill: (s, o, t, r) => { s.noise(o, t, 1500 * r, { to: 2300, q: 5, g: 0.35, a: 0.05, d: 0.16 }); s.noise(o, t + 0.2, 2200 * r, { to: 1300, q: 5, g: 0.3, a: 0.05, d: 0.16 }); },
  mason: (s, o, t, r) => { s.tone(o, t, 1450 * r, { type: 'triangle', g: 0.14, d: 0.07 }); s.noise(o, t, 3000, { q: 4, g: 0.2, d: 0.04 }); },
  bakery: (s, o, t, r) => { s.noise(o, t, 500 * r, { to: 900, q: 1, g: 0.22, a: 0.08, d: 0.25 }); },
  kitchen: (s, o, t, r) => { for (const d of [0, 0.09, 0.2]) s.tone(o, t + d, 330 * r, { to: 520, g: 0.09, d: 0.07 }); s.tone(o, t + 0.28, 1700 * r, { type: 'triangle', g: 0.07, d: 0.1 }); },
  smokehouse: (s, o, t, r) => { s.noise(o, t, 380 * r, { to: 700, q: 0.8, g: 0.2, a: 0.12, d: 0.35 }); },
  hen: (s, o, t, r) => { for (const d of [0, 0.12, 0.22]) s.tone(o, t + d, 720 * r, { to: d === 0.22 ? 1150 : 560, type: 'triangle', g: 0.13, d: 0.07 }); },
  sheep: (s, o, t, r) => { for (let i = 0; i < 6; i++) s.tone(o, t + i * 0.07, (i % 2 ? 430 : 480) * r, { type: 'sawtooth', g: 0.09, a: 0.01, d: 0.08, lp: 1500 }); },
  cow: (s, o, t, r) => { s.tone(o, t, 125 * r, { to: 165, type: 'sawtooth', g: 0.2, a: 0.12, d: 0.35, lp: 620 }); s.tone(o, t + 0.4, 165 * r, { to: 105, type: 'sawtooth', g: 0.2, a: 0.04, d: 0.6, lp: 520 }); },
  bark: (s, o, t, r) => { for (const d of [0, 0.2]) { s.tone(o, t + d, 420 * r, { to: 190, type: 'sawtooth', g: 0.2, a: 0.005, d: 0.09, lp: 1300 }); s.noise(o, t + d, 900 * r, { to: 500, q: 1.2, g: 0.2, d: 0.07 }); } },
  calm: (s, o, t, r) => { s.tone(o, t, 520 * r, { to: 640, type: 'sine', g: 0.08, a: 0.03, d: 0.14 }); s.tone(o, t + 0.13, 700 * r, { type: 'sine', g: 0.06, a: 0.03, d: 0.16 }); },
  heal: (s, o, t, r) => { chord(s, o, t, 660 * r, [0, 4, 9], 0.06, { g: 0.08, d: 0.3 }); },
  birth: (s, o, t) => { chord(s, o, t, 659, [0, 4, 7, 12, 7], 0.11, { type: 'triangle', g: 0.15, d: 0.4 }); },
  scare: (s, o, t, r) => { s.tone(o, t, 620 * r, { to: 940, type: 'triangle', g: 0.16, d: 0.1 }); s.tone(o, t + 0.1, 900 * r, { to: 700, type: 'triangle', g: 0.12, d: 0.1 }); },
  fish: (s, o, t, r) => { s.noise(o, t, 900 * r, { to: 2200, q: 1.5, g: 0.25, a: 0.01, d: 0.16 }); s.tone(o, t + 0.05, 420 * r, { to: 760, g: 0.08, d: 0.09 }); },
  splash: (s, o, t, r) => { s.noise(o, t, 600 * r, { to: 2600, q: 0.8, g: 0.45, a: 0.02, d: 0.35 }); },
  ship: (s, o, t) => { for (const d of [0, 0.7]) { s.tone(o, t + d, 175, { type: 'sawtooth', g: 0.2, a: 0.08, d: 0.55, lp: 600 }); s.tone(o, t + d, 220, { type: 'sawtooth', g: 0.14, a: 0.08, d: 0.55, lp: 600 }); } },
  season: (s, o, t) => { chord(s, o, t, 330, [0, 7, 5, 12], 0.22, { type: 'triangle', g: 0.17, a: 0.01, d: 0.9 }); },
  spit: (s, o, t, r) => { s.noise(o, t, 700 * r, { to: 1900, q: 3, g: 0.9, d: 0.13 }); },
  kill: (s, o, t, r) => { s.tone(o, t, 420 * r, { to: 90, type: 'sawtooth', g: 0.16, d: 0.17, lp: 1200 }); s.noise(o, t, 600, { q: 0.8, g: 0.22, d: 0.12 }); },
  plant: (s, o, t, r) => { s.noise(o, t, 500 * r, { q: 1.5, g: 0.3, d: 0.09 }); s.noise(o, t + 0.16, 380 * r, { q: 1.5, g: 0.22, d: 0.1 }); s.tone(o, t + 0.3, 620 * r, { to: 900, type: 'sine', g: 0.06, d: 0.12 }); },
  chop: (s, o, t, r) => { s.noise(o, t, 900 * r, { q: 3, g: 0.45, d: 0.06 }); s.tone(o, t, 210 * r, { to: 130, type: 'triangle', g: 0.25, d: 0.08 }); },
  pick: (s, o, t, r) => { s.tone(o, t, 1900 * r, { type: 'triangle', g: 0.13, d: 0.09 }); s.noise(o, t, 3800, { q: 4, g: 0.2, d: 0.04 }); },
  hammer: (s, o, t, r) => { s.tone(o, t, 520 * r, { to: 330, type: 'triangle', g: 0.22, d: 0.06 }); s.noise(o, t, 1700, { q: 2, g: 0.2, d: 0.03 }); },
  clash: (s, o, t, r) => { s.tone(o, t, 2350 * r, { g: 0.11, d: 0.24 }); s.tone(o, t, 3370 * r, { g: 0.08, d: 0.16 }); s.noise(o, t, 5200, { q: 2, g: 0.16, d: 0.04 }); },
  bash: (s, o, t, r) => { s.tone(o, t, 125 * r, { to: 62, g: 0.42, d: 0.13 }); s.noise(o, t, 420 * r, { g: 0.32, d: 0.09 }); },
  collapse: (s, o, t) => { s.noise(o, t, 900, { to: 110, type: 'lowpass', g: 0.7, d: 0.75 }); for (let i = 0; i < 4; i++) s.tone(o, t + i * 0.09, 130 - i * 18, { to: 50, g: 0.3, d: 0.16 }); },
  built: (s, o, t) => { chord(s, o, t, 392, [0, 7], 0.09, { type: 'triangle', g: 0.2, d: 0.28 }); },
  mana: (s, o, t, r) => { chord(s, o, t, 880 * r, [0, 7, 12], 0.05, { g: 0.07, d: 0.35 }); },
  cleanse: (s, o, t, r) => { s.tone(o, t, 1250 * r, { to: 1900, g: 0.05, d: 0.22 }); },
  death: (s, o, t) => { chord(s, o, t, 294, [0, -1, -5], 0.2, { type: 'triangle', g: 0.24, d: 0.5 }); },
  lightning: (s, o, t) => { s.noise(o, t, 5000, { type: 'highpass', g: 0.6, d: 0.09 }); s.noise(o, t + 0.04, 1500, { to: 70, type: 'lowpass', g: 1, d: 1.3 }); s.tone(o, t + 0.03, 85, { to: 32, g: 0.6, d: 0.8 }); },
  mend: (s, o, t) => { chord(s, o, t, 523, [0, 4, 7, 12], 0.07, { g: 0.13, a: 0.02, d: 0.6 }); },
  purify: (s, o, t) => { chord(s, o, t, 659, [0, 5, 7, 12, 17], 0.06, { g: 0.11, a: 0.01, d: 0.7 }); s.noise(o, t, 2000, { to: 7000, q: 2, g: 0.1, a: 0.2, d: 0.5 }); },
  cystpop: (s, o, t) => { s.noise(o, t, 2800, { to: 420, q: 2, g: 0.35, d: 0.35 }); chord(s, o, t + 0.05, 587, [0, 4, 7, 12, 16], 0.07, { type: 'triangle', g: 0.16, d: 0.65 }); },
  horn: (s, o, t) => { s.tone(o, t, 146, { to: 165, type: 'sawtooth', g: 0.24, a: 0.08, d: 0.75, lp: 540 }); s.tone(o, t + 0.12, 220, { to: 222, type: 'triangle', g: 0.16, a: 0.1, d: 0.7 }); },
  thunder: (s, o, t) => { s.noise(o, t, 1400, { to: 65, type: 'lowpass', g: 0.75, a: 0.03, d: 1.5 }); s.tone(o, t + 0.04, 72, { to: 28, type: 'triangle', g: 0.45, d: 1.1 }); },
  fest: (s, o, t) => { chord(s, o, t, 392, [0, 4, 7, 12, 16, 19], 0.09, { type: 'triangle', g: 0.19, d: 0.85 }); },
  citadel: (s, o, t) => { chord(s, o, t, 262, [0, 7, 12, 16, 19, 24], 0.12, { type: 'triangle', g: 0.24, d: 1.4 }); s.tone(o, t + 0.1, 131, { type: 'sawtooth', g: 0.2, a: 0.1, d: 1.3, lp: 700 }); },
  bard: (s, o, t) => { chord(s, o, t, 294, [0, 4, 7, 12, 14], 0.08, { type: 'triangle', g: 0.18, d: 0.75 }); },
  horn2: (s, o, t) => { for (const [d, f] of [[0, 196], [0.22, 247], [0.48, 294]]) s.tone(o, t + d, f, { type: 'sawtooth', g: 0.2, a: 0.05, d: 0.55, lp: 760 }); },
  coredeath: (s, o, t) => { s.tone(o, t, 220, { to: 28, type: 'sawtooth', g: 0.45, d: 1.6, lp: 900 }); s.noise(o, t, 2500, { to: 80, type: 'lowpass', g: 0.7, d: 1.8 }); chord(s, o, t + 0.7, 440, [0, 7, 12, 16], 0.12, { type: 'triangle', g: 0.17, d: 1 }); },
  idea: (s, o, t) => { chord(s, o, t, 660, [0, 4, 9], 0.07, { type: 'triangle', g: 0.08, d: 0.3 }); },
  research: (s, o, t) => { chord(s, o, t, 440, [0, 3, 7, 12, 15], 0.1, { type: 'triangle', g: 0.17, d: 0.6 }); },
  trap: (s, o, t, r) => { s.noise(o, t, 3200 * r, { q: 3, g: 0.5, d: 0.05 }); s.tone(o, t, 900 * r, { to: 300, type: 'square', g: 0.12, d: 0.08, lp: 2500 }); },
  slam: (s, o, t, r) => { s.tone(o, t, 95 * r, { to: 30, g: 0.8, d: 0.5 }); s.noise(o, t, 500, { to: 90, type: 'lowpass', g: 0.6, d: 0.35 }); },
  warden: (s, o, t) => { s.tone(o, t, 62, { to: 98, type: 'sawtooth', g: 0.4, a: 0.35, d: 1.5, lp: 520 }); s.tone(o, t, 66, { to: 92, type: 'sawtooth', g: 0.35, a: 0.4, d: 1.5, lp: 480 }); s.noise(o, t, 260, { to: 120, type: 'lowpass', g: 0.5, a: 0.2, d: 1.4 }); },
  upgrade: (s, o, t) => { chord(s, o, t, 392, [0, 5, 9, 12], 0.08, { type: 'triangle', g: 0.17, d: 0.4 }); },
  age: (s, o, t) => { chord(s, o, t, 262, [0, 4, 7, 12, 16, 19], 0.13, { type: 'triangle', g: 0.17, d: 1.1 }); },
  rank: (s, o, t) => { chord(s, o, t, 587, [0, 4, 7], 0.07, { type: 'triangle', g: 0.15, d: 0.35 }); },
  event: (s, o, t) => { chord(s, o, t, 440, [0, 5, 3], 0.14, { type: 'triangle', g: 0.18, d: 0.55 }); },
  ignite: (s, o, t) => { s.tone(o, t, 180, { to: 420, type: 'sawtooth', g: 0.05, d: 0.35 }); s.tone(o, t + 0.1, 90, { type: 'triangle', g: 0.09, d: 0.4 }); },
  barter: (s, o, t) => { s.tone(o, t, 1900, { type: 'triangle', g: 0.05, d: 0.1 }); s.tone(o, t + 0.08, 2300, { type: 'triangle', g: 0.05, d: 0.12 }); },
  deal: (s, o, t) => { for (const d of [0, 0.07, 0.16]) s.tone(o, t + d, 2100 + d * 2500, { type: 'triangle', g: 0.13, d: 0.14 }); },
  treasure: (s, o, t) => { chord(s, o, t, 392, [0, 4, 7, 11, 14], 0.09, { type: 'triangle', g: 0.17, d: 0.7 }); },
  dusk: (s, o, t) => { for (const [n, d] of [[0, 0], [0, 0.55], [-2, 0.75]]) s.tone(o, t + d, semi(147, n), { type: 'sawtooth', g: 0.26, a: 0.07, d: d === 0.75 ? 1.1 : 0.4, lp: 650 }); },
  dawn: (s, o, t) => { chord(s, o, t, 294, [0, 7, 12, 16], 0.16, { type: 'triangle', g: 0.18, a: 0.01, d: 0.9 }); },
  win: (s, o, t) => { chord(s, o, t, 294, [0, 4, 7, 12, 7, 12, 16, 19], 0.17, { type: 'triangle', g: 0.22, d: 1 }); },
  lose: (s, o, t) => { chord(s, o, t, 220, [0, -2, -4, -7, -12], 0.36, { type: 'triangle', g: 0.26, d: 1.1 }); },
  place: (s, o, t, r) => { s.tone(o, t, 260 * r, { to: 180, type: 'triangle', g: 0.25, d: 0.08 }); s.noise(o, t, 700, { g: 0.2, d: 0.05 }); },
  click: (s, o, t) => { s.tone(o, t, 660, { type: 'triangle', g: 0.1, d: 0.04 }); },
  no: (s, o, t) => { s.tone(o, t, 170, { to: 130, type: 'square', g: 0.09, d: 0.13, lp: 600 }); },
  bell: (s, o, t) => { s.tone(o, t, 294, { type: 'sine', g: 0.24, a: 0.005, d: 1.6 }); s.tone(o, t, 588, { type: 'triangle', g: 0.14, a: 0.004, d: 1.1 }); s.tone(o, t, 700, { type: 'sine', g: 0.07, a: 0.003, d: 0.7 }); },
  coin: (s, o, t, r) => { s.tone(o, t, 2200 * r, { type: 'triangle', g: 0.11, d: 0.09 }); s.tone(o, t + 0.06, 2950 * r, { type: 'triangle', g: 0.12, d: 0.14 }); },
  flare: (s, o, t) => { s.noise(o, t, 1200, { to: 4200, q: 1.5, g: 0.35, a: 0.04, d: 0.45 }); s.tone(o, t + 0.35, 980, { to: 1480, g: 0.12, d: 0.3 }); },
  sizzle: (s, o, t, r) => { s.noise(o, t, 2600 * r, { to: 1400, q: 1.1, g: 0.32, a: 0.02, d: 0.35 }); },
  probe: (s, o, t) => { s.noise(o, t, 320, { to: 2800, q: 0.7, g: 0.65, a: 0.18, d: 1.4 }); s.tone(o, t, 88, { to: 240, type: 'sawtooth', g: 0.26, a: 0.12, d: 1.1, lp: 900 }); chord(s, o, t + 0.55, 523, [0, 7, 12, 16, 19], 0.09, { type: 'triangle', g: 0.15, d: 0.9 }); },
  mortar: (s, o, t, r) => { s.tone(o, t, 130 * r, { to: 42, g: 0.65, d: 0.26 }); s.noise(o, t, 900 * r, { to: 180, type: 'lowpass', g: 0.55, d: 0.28 }); s.tone(o, t + 0.06, 820 * r, { to: 380, type: 'sine', g: 0.09, d: 0.35 }); },
  clock: (s, o, t, r) => { s.tone(o, t, 1850 * r, { type: 'triangle', g: 0.11, d: 0.05 }); s.tone(o, t + 0.14, 1480 * r, { type: 'triangle', g: 0.09, d: 0.05 }); chord(s, o, t + 0.22, 660, [0, 7, 12], 0.06, { g: 0.09, d: 0.45 }); },
  lantern: (s, o, t) => { chord(s, o, t, 587, [0, 4, 7, 12], 0.09, { type: 'sine', g: 0.11, a: 0.02, d: 0.7 }); },
};
