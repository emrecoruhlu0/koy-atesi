// Karanlığın Efendisi: köyü izler, plan yapar, pazarlık eder. Haber kutusu da (askPlayer) buradadır. Yöntemler World sınıfına eklenir (world.js sonu).
import { N, FOREST, WATER, ENEMIES, LORD, LORDS, LORD_TEMPERS, PLANS, TIME, RELICS } from './data.js';

const no = (reason) => ({ ok: false, reason }), at = (x, y) => y * N + x, keys = Object.keys;

export const Lords = {
  lrand() { return this.roll('lrng'); },
  freshLord() {
    this.lrng = (this.seed ^ 0x510e527f) >>> 0; this.asks = []; this.relics = []; this.nomads = null; this.lastNomad = 0;
    const t = keys(LORD_TEMPERS); this.lord = { name: LORDS[(this.seed >>> 2) % LORDS.length], temper: t[(this.seed >>> 7) % t.length], anger: 0, plan: null, trace: null, pact: null, lastPact: 0, blind: 0, past: [] };
  },
  lordTemper() { return LORD_TEMPERS[this.lord.temper]; },

  // ---------- haber kutusu: oyuncudan karar bekleyen her şey ----------
  /** o: { kind, title, text, opts: [{ label, cost, note }], data, x, y, days }. Yanıt gelmezse kind için on<Kind>(data, -1) çağrılır. */
  askPlayer(o) { const a = { id: this.nextId++, ends: this.day * 1000 + (o.till ?? TIME.day + TIME.dusk), ...o }; this.asks.push(a); this.say(`${o.title}. ${o.call ?? 'Karar senin.'}`, 'warning', o.x, o.y); this.emit({ type: 'event' }); return a; },
  canAnswer(a, i) { const o = a.opts[i]; if (!o || !this.asks.includes(a)) return no('Geçti'); if (keys(o.cost ?? {}).some((k) => (this.res[k] ?? 0) < o.cost[k])) return no('Kaynak yetersiz'); return o.need && !this[o.need]() ? no(o.why ?? 'Şu an olmaz') : { ok: true }; },
  answerAsk(id, i) {
    const a = this.asks.find((q) => q.id === id); if (!a) return no('Geçti');
    const c = this.canAnswer(a, i); if (!c.ok) return c;
    for (const [k, n] of Object.entries(a.opts[i].cost ?? {})) this.res[k] -= n;
    this.asks = this.asks.filter((q) => q !== a); this[`on${a.kind}`](a.data ?? {}, i); return { ok: true };
  },
  expireAsks() { const t = this.day * 1000 + this.clock; for (const a of this.asks.filter((q) => q.ends <= t)) { this.asks = this.asks.filter((q) => q !== a); this[`on${a.kind}`](a.data ?? {}, -1); } },
  hasSpareGuard() { return this.villagers.some((v) => v.guard && !v.away && !v.rest); },

  // ---------- plan ----------
  /** Savunmanın özeti: neye güveniyorsun? */
  studyVillage() {
    const n = (f) => this.buildings.filter((b) => b.built && f(b)).length;
    return { towers: n((b) => this.isTower(b.type)), walls: n((b) => this.isBarrier(b.type)), gates: n((b) => b.type === 'gate'), lights: n((b) => b.type === 'light'), wood: n((b) => this.burns(b) && !this.isBarrier(b.type)), devices: n((b) => b.type === 'device'), guards: this.villagers.filter((v) => v.guard).length, food: this.res.food };
  },
  /** Bu sabah geceye ne hazırlıyor? */
  makePlan() {
    const L = this.lord, s = this.studyVillage(), t = this.lordTemper(); L.plan = null; L.trace = null;
    if (this.day < LORD.from || !this.forecast?.list.length || this.lrand() > LORD.chance * (t.plan ?? 1)) return;
    const can = keys(PLANS).filter((k) => PLANS[k].from <= this.day && k !== L.past.at(-1)?.kind && PLANS[k].weigh(s) > 0); if (!can.length) return;
    let r = this.lrand() * can.reduce((q, k) => q + PLANS[k].weigh(s), 0), kind = can[0]; for (const k of can) { r -= PLANS[k].weigh(s); if (r <= 0) { kind = k; break; } }
    L.plan = { kind, known: false, off: false, ambush: false, was: [...this.forecast.list], from: [...this.forecast.from] };
    L.past.push({ day: this.day, kind }); if (L.past.length > 12) L.past.shift();
    this.shapeRaid(kind);
    if (this.relics.includes('mirror') && this.lrand() < 0.4) { this.say('Kara Ayna bulandı, sonra berraklaştı.', 'info', ...this.placeOf()); this.knowPlan(); } else if (L.blind < this.day && this.lrand() < LORD.trace) this.leaveTrace();
  },
  /** Planı gecenin saldırısına işler; toplam güç aynı kalır. */
  shapeRaid(kind) {
    const p = PLANS[kind], f = this.forecast, size = f.list.reduce((s, t) => s + ENEMIES[t].budget, 0);
    if (p.one) f.from = [f.from[0]];
    if (!p.types) { f.list = f.list.slice(0, Math.max(1, Math.round(f.list.length * (1 - LORD.cheap)))); return; }
    const types = p.types.filter((t) => ENEMIES[t].from <= this.day + 1); if (!types.length) return;
    let left = size * LORD.share; const keep = []; let rest = size - left;
    for (const t of f.list) if (ENEMIES[t].budget <= rest + 0.01) { rest -= ENEMIES[t].budget; keep.push(t); }
    left += rest; const add = []; while (left > 0 && add.length < 80) { const can = types.filter((t) => ENEMIES[t].budget <= left + 0.3); if (!can.length) break; const t = can[Math.floor(this.lrand() * can.length)]; add.push(t); left -= ENEMIES[t].budget; }
    f.list = [...add, ...keep]; for (const t of add) if (!this.seen.includes(t)) this.seen.push(t);
  },
  /** Köyün dışında, saldırının geleceği yanda bir iz kalır. */
  leaveTrace() {
    const c = this.cores.find((q) => q.id === this.forecast.from[0]); if (!c) return;
    const a = Math.atan2(c.y - this.hy, c.x - this.hx) + (this.lrand() - 0.5) * 1.1, d = Math.min(LORD.near + this.lrand() * 6, Math.hypot(c.x - this.hx, c.y - this.hy) - 7), i = this.nearestOpen(Math.round(this.hx + Math.cos(a) * d), Math.round(this.hy + Math.sin(a) * d));
    if (i < 0) return; const x = i % N, y = (i / N) | 0; this.lord.trace = { x, y }; this.reveal(x, y, 3);
    this.say(`Köyün ${this.direction({ x, y })} yanında taze izler var. Üstüne tıklayıp bir gözcü yollarsan ${this.lord.name} ne kuruyor öğrenirsin.`, 'warning', x, y);
  },
  canTrack() {
    if (this.over || !this.lord.trace) return no('İz yok'); if (this.phase !== 'day') return no('Karanlıkta iz sürülmez');
    if (this.villagers.some((v) => v.job?.trace)) return no('Gözcün izin peşinde'); if (this.scoutOut()) return no('Gözcün başka yerde');
    return this.candidates().length < 1 || this.adults.length < 3 ? no('Gönderecek sağlıklı köylü yok') : { ok: true };
  },
  track() { const c = this.canTrack(); if (!c.ok) return c; const list = this.candidates(), v = list.find((o) => this.horseOf(o)) ?? list[0]; this.dropJob(v); v.wait = 0; v.job = { kind: 'scout', spot: at(this.lord.trace.x, this.lord.trace.y), t: 0, trace: true }; return { ok: true, scout: v }; },
  knowPlan(v) {
    const L = this.lord, p = L.plan; if (!p || p.known) return; p.known = true; L.trace = null; const d = PLANS[p.kind];
    this.askPlayer({ kind: 'Plan', title: `${L.name} bu gece ${d.name.toLocaleLowerCase('tr')} hazırlıyor`, text: `${v ? `${v.name} izin sonunu buldu. ` : ''}${d.tell}`, call: 'Ne yapacağına sen karar ver.', x: this.center?.x, y: this.center?.y,
      opts: [{ label: 'Hazırlığını boz', note: 'Plan suya düşer, saldırı da küçülür' }, { label: 'Pusu kur', cost: { wood: 20, stone: 8 }, note: 'Gelsinler. Düşman köye yaralı ve ağır varır' }] });
  },
  /** Gelecek düşman kalmadı: gecenin saldırısı, planı, izi ve bekleyen plan sorusu birlikte kalkar. */
  callOff() { this.forecast = { list: [], from: [] }; this.spawnQueue = []; this.lord.plan = null; this.lord.trace = null; this.asks = this.asks.filter((a) => a.kind !== 'Plan'); },
  onPlan(d, i) {
    const p = this.lord.plan; if (!p) return; if (!this.cores.some((c) => c.hp > 0)) return this.callOff();
    if (i === 1) { p.ambush = true; this.say('Yol boyuna pusu kuruldu. Gece gelenler yaralı varacak.', 'good', ...this.placeOf()); return; }
    if (i < 0) return;
    p.off = true; this.forecast.list = p.was.slice(0, Math.max(1, Math.round(p.was.length * (1 - LORD.spoil)))); this.forecast.from = p.from.filter((id) => this.cores.some((c) => c.id === id && c.hp > 0)); if (!this.forecast.from.length) this.forecast.from = [this.cores.find((c) => c.hp > 0).id];
    this.lord.anger = Math.min(LORD.angry, this.lord.anger + 1); this.mood(2); this.say(`${this.lord.name} hazırlığının bozulduğunu görünce öfkelendi. Bu gece saldırı küçük olacak.`, 'good', ...this.placeOf());
  },
  /** Gece başlarken plan işler. */
  lordNight() {
    const L = this.lord, p = L.plan; L.trace = null; if (!p || p.off || !this.forecast.list.length) return;
    const d = PLANS[p.kind]; if (!p.known) this.say(`${L.name}: ${d.taunt}`, 'critical', ...this.placeOf());
    if (this.counterIntel?.(p.kind)) return;
    if (p.kind === 'arson') { const list = this.buildings.filter((b) => this.burns(b) && !this.isBarrier(b.type) && !(b.fire > 0)); for (let k = 0; k < (p.ambush ? 1 : 2) && list.length; k++) this.ignite(list.splice(Math.floor(this.lrand() * list.length), 1)[0]); }
    if (p.kind === 'poison') { const n = Math.floor(this.res.food * (p.ambush ? 0.08 : 0.2) * this.exposed()); this.res.food -= n; if (n) this.say(`Ambara zehir atılmış, ${n} tahıl çöpe gitti.`, 'warning', ...this.placeOf('storage')); }
    if (p.kind === 'sabotage') { const b = this.devices().sort((q, r) => (r.kills ?? 0) - (q.kills ?? 0))[0]; if (b) { b.hp *= p.ambush ? 0.7 : 0.35; this.say(`Karanlıkta biri ${this.inventOf(b)?.name ?? 'makinen'} makineni baltaladı.`, 'warning', b.x, b.y); this.emit({ type: 'bash', x: b.x + 1, y: b.y + 1 }); } }
  },

  // ---------- pazarlık ----------
  offerPact() {
    const L = this.lord, t = this.lordTemper(), left = this.seasonLeft;
    if ((this.free && !this.rift) || this.day < LORD.pactFrom || L.pact || this.day - L.lastPact < LORD.pactGap || left < 2 || this.lrand() > LORD.pact * (t.pact ?? 1) || this.cores.some((c) => c.hit > 0 || (c.hp > 0 && this.buildings.some((b) => b.type === 'light' && Math.hypot(b.x - c.x, b.y - c.y) <= this.rangeOf('light', b.lv))))) return;
    const wants = [this.pactWoods() && 'woods', this.res.mana >= 35 && 'mana', this.inv.list.length > 1 && 'invent'].filter(Boolean); if (!wants.length) return;
    const want = wants[Math.floor(this.lrand() * wants.length)], best = [...this.inv.list].sort((p, q) => q.grade * q.lv - p.grade * p.lv)[0]; L.lastPact = this.day;
    const price = { woods: 'ormanının bir köşesini', mana: '35 mananı', invent: `${best?.name} icadının sırrını` }[want];
    this.askPlayer({ kind: 'Pact', title: `${L.name} seninle konuşmak istiyor`, text: `"${LORD.nights} gece kapına gelmem. Karşılığında ${price} ver. Büyük gece benimdir, onu bu söze katma."`, x: this.center.x, y: this.center.y, data: { want, id: best?.id },
      opts: [{ label: 'Anlaş', note: `${LORD.nights} gece saldırı yok`, ...(want === 'mana' ? { cost: { mana: 35 } } : {}) }, { label: 'Pazarlık et', note: 'Bir gece fazla isteyebilirsin ya da onu kızdırırsın' }, { label: 'Reddet', note: 'Köy bunu gururla anlatır' }] });
  },
  pactWoods() { for (let r = 9; r < 20; r++) for (let k = 0; k < 24; k++) { const a = k * 0.2618, x = Math.round(this.hx + Math.cos(a) * r), y = Math.round(this.hy + Math.sin(a) * r); if (x > 3 && y > 3 && x < N - 3 && y < N - 3 && this.terrain[at(x, y)] === FOREST && !this.lit[at(x, y)] && !this.corrupt[at(x, y)] && !this.buildings.some((b) => Math.hypot(b.x - x, b.y - y) < 5)) return { x, y }; } return null; },
  onPact(d, i) {
    const L = this.lord; let nights = LORD.nights;
    if (i < 0) return; if (i === 2) { this.mood(3); L.anger = Math.min(LORD.angry, L.anger + 1); return this.say(`${L.name} geri çevrildi. Köylüler sizinle gurur duyuyor.`, 'good', ...this.placeOf()); }
    if (i === 1) { if (this.lrand() < 0.5) { L.anger = Math.min(LORD.angry, L.anger + 1); return this.say(`"Benimle pazarlık mı ediyorsun?" ${L.name} masadan kalktı.`, 'warning', ...this.placeOf()); } nights++; if (d.want === 'mana') this.res.mana = Math.max(0, this.res.mana - 35); }
    if (d.want === 'woods') { const s = this.pactWoods(); if (s) this.eachTile(s.x, s.y, 3.6, (t) => { if (this.terrain[t] !== WATER && !this.bmap[t] && !this.lit[t]) this.corrupt[t] = 1; }); }
    if (d.want === 'invent') { const o = this.inv.list.find((q) => q.id === d.id); if (o) { o.wise = 99; this.say(`${L.name} artık ${o.name} icadının sırrını biliyor. O makine düşmana az işler.`, 'warning', ...this.placeOf('workshop')); } }
    L.pact = { until: this.day + nights - 1 }; L.plan = null; L.trace = null; if (!this.isGreat()) this.forecast.list = [];
    this.chronicle(`${L.name} ile ${nights} gecelik söz kesildi.`, 'dark'); this.mood(-3); this.say(`Söz kesildi: ${nights} gece saldırı yok. Bir çekirdeğe dokunursan söz bozulur.`, 'good', ...this.placeOf());
  },
  breakPact() { const L = this.lord; if (!L.pact) return; L.pact = null; L.anger = Math.min(LORD.angry, L.anger + 2); this.say(`Çekirdeğe dokundun, söz bozuldu! ${L.name} öfkeli.`, 'critical', ...this.placeOf()); if (this.phase === 'day') this.makeForecast(); },

  // ---------- sabah ----------
  lordDawn() {
    const L = this.lord, t = this.lordTemper(); this.asks = this.asks.filter((a) => a.keep); if (this.over) return;
    if (this.day % 3 === 0) L.anger = Math.max(0, L.anger - 1);
    if (L.pact && L.pact.until < this.day) { L.pact = null; this.say(`${L.name} ile sözün süresi doldu. Bu gece kapını çalabilir.`, 'warning', ...this.placeOf()); }
    for (const i of this.inv.list) if (i.wise < i.lv && i.kills >= LORD.study * i.lv && this.lrand() < (t.wise ?? 0.3)) { i.wise = i.lv; this.say(`${L.name} ${i.name} icadını tanıdı, askerleri ona göre zırhlandı. Geliştirirsen yine işler.`, 'warning', ...this.placeOf('workshop')); }
    if (L.pact && !this.isGreat()) { this.forecast.list = []; return; }
    if (this.forecast?.list.length) {
      const k = 1 + LORD.rage * L.anger * (t.rage ?? 1) + (t.waits ? (this.day % 3 === 0 ? 0.2 : -0.1) : 0), n = Math.round(this.forecast.list.length * (k - 1));
      for (let q = 0; q < n; q++) this.forecast.list.push('crawler'); if (n < 0 && this.forecast.list.length > 3) this.forecast.list.splice(n);
    }
    this.makePlan(); if (L.caught === this.day) this.knowPlan(); this.offerPact();
  },
  relicDawn() { for (const k of this.relics) RELICS[k].dawn?.(this); },
  /** Kaybedilen her çekirdek onu yaralar. */
  lordLoses(left) { const L = this.lord; L.pact = null; L.anger = Math.min(LORD.angry, L.anger + 2); this.say(left ? `${L.name} çığlık attı: "Bunu ödeyeceksin!"` : `${L.name} yenildi. Karanlıktan geriye bir fısıltı kaldı.`, left ? 'warning' : 'good', ...this.placeOf()); if (!left) this.chronicle(`${L.name} yenildi.`, 'dark'); },
  /** Yadigârlar: göçebelerden ve kalıntılardan gelen küçük kalıcı güçler. */
  giveRelic(why) {
    const open = keys(RELICS).filter((k) => !this.relics.includes(k)); if (!open.length) { this.res.gold += 25; return null; }
    const k = open[Math.floor(this.lrand() * open.length)]; this.relics.push(k);
    if (k === 'map') { const r = this.ruins.filter((q) => this.fog[at(q.x, q.y)]).slice(0, 3); for (const q of r) this.reveal(q.x, q.y, 5); this.reveal(this.hx, this.hy, 24); }
    this.chronicle(`${RELICS[k].name} köyün oldu.`, 'event'); this.say(`${why} ${RELICS[k].name}: ${RELICS[k].text}`, 'good', ...this.placeOf()); this.emit({ type: 'treasure', x: this.hx, y: this.hy }); return k;
  },
};
