// Sokak: asfalt caddeler, bisiklet, otomobil ve trafik. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, STREET } from './data.js';

const tileOf = (v) => Math.floor(v.y) * N + Math.floor(v.x);
export const isWay = (type) => type === 'road' || type === 'avenue';

export const Street = {
  /** Köylünün aracı var mı? Otomobil konak ve üstünde, bisiklet esnaf evinden başlayarak. */
  ownsWheels(v) {
    if (v.mount || v.guard || this.isChild(v)) return null; const h = v.home && this.byId.get(v.home); if (!h) return null; const k = this.classOf(h);
    if (k >= STREET.carClass && this.knows('automobile') && this.city.dry !== this.day && !this.nearLine(h)) return 'car';
    return k >= STREET.bikeClass && this.knows('bicycle') ? 'bike' : null;
  },
  /** Evin yakınında işleyen bir hat varsa oturanlar otomobil yerine onu kullanır. */
  nearLine(h) { if (this.lineAt !== this.day * 1000 + this.lines.length) { this.lineAt = this.day * 1000 + this.lines.length; this.lineHomes = new Set(); for (const l of this.lines) for (const id of [l.a, l.b]) { const s = this.byId.get(id); if (s) for (const b of this.homes) if (Math.hypot(b.x - s.x, b.y - s.y) <= STREET.transit) this.lineHomes.add(b.id); } } return this.lineHomes.has(h.id); },
  /** Şu an üstünde gittiği araç: otomobil yalnız caddede, bisiklet her yolda. */
  wheels(v) { const r = this.road[tileOf(v)]; if (!r || v.working || v.inside || v.ride || v.tun) return null; const k = this.ownsWheels(v); return k === 'car' ? (r === 2 ? 'car' : this.knows('bicycle') ? 'bike' : null) : k; },
  wheelPace(v) { if (!this.road[tileOf(v)]) return 1; const care = this.city ? this.serviceFx('roads') : 1; if (!this.city?.wheels) return care; const k = this.wheels(v); return care * (k === 'bike' ? STREET.bike : k === 'car' ? STREET.car / (1 + STREET.jam * Math.max(0, (this.traffic?.get(tileOf(v)) ?? 1) - 1)) : 1); },
  /** Saniyede bir: hangi karede kaç otomobil var. */
  streetTick() {
    this.city.wheels = this.knows('bicycle') || this.knows('automobile'); this.traffic = new Map(); this.carsOut = 0; if (!this.city.wheels) return;
    for (const v of this.villagers) if (this.wheels(v) === 'car') { this.carsOut++; const i = tileOf(v); for (const j of [i, i - 1, i + 1, i - N, i + N]) this.traffic.set(j, (this.traffic.get(j) ?? 0) + 1); }
  },
  get carOwners() { return this.knows('automobile') ? this.adults.filter((v) => this.ownsWheels(v) === 'car').length : 0; },
  /** Sabah: otomobiller kömürden yapılan yakıtı içer. */
  streetDawn() {
    if (!this.knows('automobile')) return; const was = this.city.dry; this.city.dry = 0; const cars = this.carOwners, need = Math.ceil(cars / STREET.fuel); if (!need) return;
    if (this.res.coal >= need) { this.res.coal -= need; return; } this.city.dry = this.day; if (was !== this.day - 1) this.say(`Yakıt bitti, ${cars} otomobil garajda kaldı. Otomobiller her sabah kömür harcar.`, 'warning', ...this.placeOf());
  },
  /** Caddeye bakan evin değeri: prestij getirir, trafik götürür. */
  avenueWorth(b) {
    let on = false; for (let x = b.x - 1; x <= b.x + b.w && !on; x++) for (let y = b.y - 1; y <= b.y + b.h; y++) if (x >= 0 && y >= 0 && x < N && y < N && this.road[y * N + x] === 2) { on = true; break; }
    return on ? [['Caddeye bakıyor', STREET.worth], ['Trafik gürültüsü', -Math.min(STREET.noise, (this.carsOut ?? 0) / 12)]] : [];
  },
};
