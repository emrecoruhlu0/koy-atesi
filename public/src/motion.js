// Beden dili: kim hangi adımda, hangi yöne bakıyor, aleti nerede? DOM bilmez, çizimi render.js ve people.js yapar.
// Adım yürünen yoldan, vuruş işin kendi saatinden okunur; ikisi de hızlandırınca oyunla birlikte hızlanır.
const T = 16; // bir kare

/** Bir tam adımda alınan yol (piksel): yavaş yürüyüş, yolda hızlı yürüyüş, yaşlı, çocuk. */
export const STRIDE = { walk: 14, brisk: 22, old: 11, child: 9 };
const TURN = 8, LEAP = 40, MOST = 4; // yön bu kadar pikselde döner, daha uzağa sıçrayan ışınlanmıştır, saniyede en çok bu kadar tam adım

/** Herkesin yürüyüşünü izler. of() her karede bir kez çağrılır; dt gerçek saniyedir. */
export class Gait {
  constructor() { this.who = new Map(); this.frame = 0; }
  of(v, dt, kind = 'walk') {
    let s = this.who.get(v.id); if (!s) this.who.set(v.id, (s = { x: v.x, y: v.y, phase: (v.id % 4) / 4, dx: 0, dy: 0, still: 1, pace: 0 }));
    s.seen = this.frame;
    const dx = (v.x - s.x) * T, dy = (v.y - s.y) * T, d = Math.hypot(dx, dy); s.x = v.x; s.y = v.y;
    if (d > LEAP) { s.dx = s.dy = 0; s.still = 1; return s.out = { step: 0, view: 's', moving: false, up: 0 }; }
    if (d < 0.01) { s.still += dt; } else {
      s.still = 0; const k = Math.min(1, d / TURN); s.dx += (dx / d - s.dx) * k; s.dy += (dy / d - s.dy) * k;
      if (dt > 0) s.pace += (d / dt - s.pace) * 0.2; const stride = kind === 'walk' && s.pace > 55 ? STRIDE.brisk : STRIDE[kind]; s.phase = (s.phase + Math.min(d / stride, MOST * Math.max(dt, 0.001))) % 1;
    }
    const moving = s.still < 0.12, step = moving ? Math.floor(s.phase * 4) : 0, tall = Math.abs(s.dy) > 1.6 * Math.abs(s.dx);
    return (s.out = { step, view: moving && tall ? (s.dy > 0 ? 'f' : 'k') : 's', moving, up: moving && step % 2 ? 1 : 0 });
  }
  /** Ekrandan çıkanları unutur. */
  tidy() { if (++this.frame % 600 === 0) for (const [id, s] of this.who) if (this.frame - s.seen > 600) this.who.delete(id); }
}

export const BEAT = 0.9; // bir vuruşun iş süresi; sesi ve talaşı world.js aynı anda çıkarır
/** Vuruş: ısırır ve kalır, asılıp çıkarır, kaldırıp bekler, savurur. pose people.js'teki duruş, dx vücudun kayması. */
export function strokeOf(t) {
  const p = ((((t % BEAT) + BEAT) % BEAT) / BEAT);
  return p < 0.1 ? { pose: 'b', dx: 1, bite: 1 } : p < 0.38 ? { pose: 'b', dx: 0 } : p < 0.5 ? { pose: 'c', dx: 0 } : p < 0.9 ? { pose: 'a', dx: p < 0.62 ? 0 : -1 } : { pose: 'c', dx: 0, smear: 1 };
}
const HIT = new Set(['wood', 'stone', 'build', 'craft']);
/** Çalışan köylünün duruşu. */
export function workPose(v, trade) {
  const j = v.job; if (j && HIT.has(j.kind) && !(j.kind === 'craft' && trade !== 'craft')) return strokeOf(j.t ?? 0);
  const t = v.toil ?? 0, slow = trade === 'lore' || trade === 'mana' || trade === 'heal' ? 1.6 : 0.8; return { pose: (t + (v.id % 7) * 0.13) % slow < slow * 0.55 ? 'a' : 'b', dx: 0 };
}

export const FALL = 1.2;
/** Devrilen ağacın açısı (radyan) ve sallanması. k: 0 başlar, 1 yerde. Önce çatırdar, sonra hızlanır, vurunca bir kez seker. */
export function fallAt(k) {
  if (k < 0.28) return { turn: 0.09 * Math.sin((k / 0.28) * Math.PI * 0.5), fade: 1 };
  if (k < 0.7) { const q = (k - 0.28) / 0.42; return { turn: 0.09 + (1.48 - 0.09) * q * q * q, fade: 1 }; }
  if (k < 0.8) return { turn: 1.48 - 0.07 * Math.sin(((k - 0.7) / 0.1) * Math.PI), fade: 1 };
  return { turn: 1.48, fade: 1 - Math.max(0, (k - 0.86) / 0.14) };
}

/** Çift sürme: bir yük süresinde bir karık. at: karıktaki yer 0-1, lift: saban havada, strain: hayvan asılıyor. */
export function furrowAt(k) {
  if (k < 0.1) return { at: 0, strain: false, lift: true }; if (k < 0.15) return { at: 0, strain: true, lift: false };
  if (k < 0.78) return { at: (k - 0.15) / 0.63, strain: false, lift: false }; return { at: 1, strain: false, lift: true };
}
