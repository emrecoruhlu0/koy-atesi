// Tünel: iki ağız arasında ev, kaya ve yamaç altından giden yol. Yol bulma bağlantıyı kendisi kullanır. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, WATER, TUNNEL, VILLAGER } from './data.js';

export const Tunnels = {
  /** Ağzın bağlı olduğu öbür ağız; yoksa null. */
  mateOf(b) { const m = this.byId.get(b.link); return m?.type === 'tunnel' && m.link === b.id ? m : null; },
  /** Buraya kurulacak ağzın bağlanacağı en yakın eşsiz ağız. built: yalnız bitmişlere bak. */
  tunnelFor(x, y, built = false, self = null) {
    let best = null, bd = TUNNEL.reach + 0.01;
    for (const b of this.buildings) if (b !== self && b.type === 'tunnel' && (!built || b.built) && !this.mateOf(b)) { const d = Math.hypot(b.x - x, b.y - y); if (d < bd && d > 1.5 && this.dryUnder(b, { x, y })) { best = b; bd = d; } }
    return best;
  },
  /** Aradaki toprak kuru mu? Tünel suyun altından geçmez. */
  dryUnder(a, b) {
    const n = Math.ceil(Math.hypot(a.x - b.x, a.y - b.y) * 3);
    for (let k = 0; k <= n; k++) if (this.terrain[Math.round(a.y + ((b.y - a.y) * k) / n) * N + Math.round(a.x + ((b.x - a.x) * k) / n)] === WATER) return false;
    return true;
  },
  /** Biten ağız eşini bulur. */
  linkTunnel(b) { const m = this.tunnelFor(b.x, b.y, true, b); if (!m) return; b.link = m.id; m.link = b.id; this.say('Tünel açıldı, köylüler altından geçebilir.', 'good', b.x + 0.5, b.y + 0.5); },
  /** Kare -> öbür ağzın karesi. reindex her çağrıldığında yenilenir. */
  mapTubes() { this.tubes = new Map(); for (const b of this.buildings) if (b.type === 'tunnel' && b.built) { const m = this.mateOf(b); if (m?.built) this.tubes.set(b.y * N + b.x, m.y * N + m.x); } },
  /** Tünelle bağlı bölgeler tek bölge sayılır. */
  joinRegions(label, size) {
    for (const [i, j] of this.tubes) { const a = label[i], b = label[j]; if (!a || !b || a === b) continue; for (let k = 0; k < N * N; k++) if (label[k] === b) label[k] = a; size[a] += size[b]; size[b] = 0; }
  },
  enterTunnel(v, to) { const m = this.byId.get(this.bmap[to]); v.tun = m.id; v.inside = m.id; this.emit({ type: 'dig', x: v.x, y: v.y }); },
  /** Yerin altındaki köylü ilerler. Görünmez ve vurulmaz. Çıkış yıkılırsa oradan yüzeye çıkar. */
  crawl(v, dt) {
    const b = this.byId.get(v.tun); if (!b) { v.tun = 0; v.inside = 0; v.path = null; return; }
    v.inside = b.id; if (this.stepToward(v, b.x + 0.5, b.y + 0.5, VILLAGER.speed * this.paceOf(v) * TUNNEL.pace * dt)) { v.tun = 0; v.inside = 0; }
  },
};
