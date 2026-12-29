// Aletler: buluş tarifi açar, köy aleti yapar, kullanan güçlenir. Yöntemler World sınıfına eklenir (world.js sonu).
// v.kit: { axe, pick, share, gear } basamakları. v.used: aileyi en son kullandığı gün. v.dent: ezik takım bir basamak düşük sayılır.
// w.forge: { rack: { 'axe1': n } askıdaki boş aletler, queue: [{ k, g }] oyuncunun siparişi, made: { 'axe1': n } bugüne dek yapılan, axe: baltanın son kullanıldığı gün }
import { DELVE } from './below.js';
import { TOOLS, FORGE } from './data.js';

const LIST = Object.keys(TOOLS);
export const freshForge = () => ({ rack: {}, queue: [], made: {} });
export const Forge = {
  gradeOf(v, k) { const g = v.kit?.[k] ?? 0; return k === 'gear' && v.dent && g ? g - 1 : g; },
  /** Buluşların açtığı en yüksek basamak. */
  recipeTop(k) { const d = TOOLS[k]; for (let g = d.names.length - 1; g > 0; g--) if (this.knows(d.tech[g])) return g; return 0; },
  /** Aletin iş hızı. Köylü verilmezse tarifin sağladığı ilk basamak (hesap ve ekran için). */
  toolFx(v, k) { const d = TOOLS[k]; return v ? d.fx[this.gradeOf(v, k)] * this.heirFx(v, k) : this.recipeTop(k) ? d.fx[1] : 1; },
  gearFx(v, what) { const d = TOOLS.gear; return d[what][v ? this.gradeOf(v, 'gear') : this.recipeTop('gear')]; },
  toolName(v, k) { return TOOLS[k].names[v.kit?.[k] ?? 0]; },
  /** Aleti kullananlar: dün ya da bugün o işte çalışan herkes, takımda bütün bekçiler. */
  toolUsers(k) { return k === 'gear' ? this.villagers.filter((v) => v.guard && !v.away) : this.villagers.filter((v) => v.used?.[k] >= this.day - 1); },
  /** Buluş kartı için: açtığı aletler, yapıldı mı, kaç kişi kullanıyor. */
  toolState(tech) {
    return LIST.filter((k) => TOOLS[k].tech.includes(tech)).map((k) => {
      const g = TOOLS[k].tech.indexOf(tech), users = this.toolUsers(k), made = TOOLS[k].names.reduce((s, _, n) => s + (n >= g ? this.forge.made[k + n] ?? 0 : 0), 0);
      return { k, g, name: TOOLS[k].names[g], known: this.knows(tech), made, have: users.filter((v) => (v.kit?.[k] ?? 0) >= g).length, users: users.length };
    });
  },
  /** Köylü bir işe başladı: aileyi bugün kullandı say, askıda daha iyisi varsa al. */
  takeTool(v, k) { if (v.used?.[k] === this.day) return; (v.used ??= {})[k] = this.day; if (k === 'axe') this.forge.axe = this.day; this.fromRack(v, k); },
  toolFor(j, b) { return j.kind === 'wood' ? 'axe' : j.kind === 'stone' && b?.type !== 'claypit' ? 'pick' : b?.type === 'farm' ? 'share' : null; },
  fromRack(v, k) { const rack = this.forge.rack; for (let g = TOOLS[k].names.length - 1; g > (v.kit?.[k] ?? 0); g--) if (rack[k + g] > 0) { rack[k + g]--; this.handTool(v, k, g); return true; } return false; },
  /** Aleti eline verir; eskisi askıya döner. */
  handTool(v, k, g) {
    const old = v.kit?.[k] ?? 0, hp = this.maxHp(v); if (old) this.toRack(k, old); if (v.heir?.k === k && g < old) delete v.heir;
    (v.kit ??= {})[k] = g; if (k === 'gear') { delete v.dent; v.hp *= this.maxHp(v) / hp; }
  },
  toRack(k, g) { this.forge.rack[k + g] = (this.forge.rack[k + g] ?? 0) + 1; },

  // ---------- yapmak ----------
  forgePays(k, g, spare = 0) { return Object.entries(TOOLS[k].cost[g]).every(([r, n]) => (this.res[r] ?? 0) >= n + spare); },
  /** Bu yerde yapılabilir mi? İlk basamak Köy Ateşi'nde de yapılır, demir ve çelik Demirci ister. */
  forgeFits(b, k, g) { return g > 0 && this.knows(TOOLS[k].tech[g]) && (g < 2 || b.type === 'smithy'); },
  /** Sıradaki parça: önce sipariş, sonra ezik takım, sonra en çok eksiği duyulan alet. Yoksa null. */
  nextPiece(b) {
    const f = this.forge, busy = this.villagers.filter((v) => v.job?.piece).map((v) => v.job.piece), making = (k, g) => busy.filter((p) => p.k === k && p.g >= g && !p.mend).length;
    const at = f.queue.findIndex((q) => !busy.some((p) => p.order === q) && this.forgeFits(b, q.k, q.g) && this.forgePays(q.k, q.g)); if (at >= 0) return { ...f.queue[at], order: f.queue[at] };
    const rail = b.type === 'smithy' && this.stripJob(); if (rail) return { strip: rail.id };
    const hurt = this.villagers.find((v) => v.guard && v.dent && (v.kit?.gear < 2 || b.type === 'smithy') && !busy.some((p) => p.mend === v.id) && (this.res[v.kit?.gear < 2 ? 'wood' : 'iron'] ?? 0) >= 1); if (hurt) return { k: 'gear', g: hurt.kit.gear, mend: hurt.id };
    let best = null, most = 0;
    for (const k of ['gear', ...LIST.filter((q) => q !== 'gear')]) {
      let g = TOOLS[k].names.length - 1; while (g > 0 && !(this.forgeFits(b, k, g) && this.forgePays(k, g, FORGE.spare))) g--; if (!g) continue;
      const lack = this.toolUsers(k).filter((v) => (v.kit?.[k] ?? 0) < g).length - making(k, g) - (f.rack[k + g] ?? 0), n = lack * (this.toolUsers(k).some((v) => !v.kit?.[k]) ? 2 : 1) * (k === 'gear' ? 1.5 : 1); if (lack > 0 && n > most) { most = n; best = { k, g }; }
    }
    return best;
  },
  smithJob(v, ok, safe, load) {
    const todo = new Map(), b = this.nearest(v, this.buildings.filter((b) => {
      if (!b.built || (b.type !== 'smithy' && b.type !== 'center') || !safe(b.x, b.y) || !ok('b' + b.id) || this.buildingCorrupted(b) || !this.canReach(v, b)) return false;
      if (b.type === 'smithy' ? load(b.id) >= this.perk(b, 'slots') : this.villagers.some((o) => o.job?.piece && o.job.id === b.id)) return false;
      const p = this.nextPiece(b); if (p) todo.set(b, p); return !!p;
    }), (b) => this.pull(b) - (b.type === 'smithy' ? 40 : 0));
    return b && { kind: 'craft', id: b.id, piece: todo.get(b) };
  },
  smithWork(v, j, b, work, beat) {
    const p = j.piece, d = TOOLS[p.k]; j.t += work; if (Math.floor(j.t / 0.9) !== beat) this.emit({ type: 'hammer', x: b.x + b.w / 2, y: b.y + b.h / 2, hot: b.type === 'smithy' });
    if (p.strip) { if (j.t < DELVE.strip.time) return; this.dropJob(v); this.stripDone(p.strip); this.deed('craft', 1, v); this.featDone(b); return; }
    if (j.t < (p.mend ? FORGE.mend : FORGE.time[p.g])) return; this.dropJob(v);
    if (p.mend) { const o = this.villagers.find((q) => q.id === p.mend), r = p.g < 2 ? 'wood' : 'iron'; if (!o?.dent || this.res[r] < 1) return; this.res[r]--; const hp = this.maxHp(o); delete o.dent; o.hp *= this.maxHp(o) / hp; return; }
    if (!this.forgePays(p.k, p.g)) return; for (const [r, n] of Object.entries(d.cost[p.g])) this.res[r] -= n; this.deed('craft', 1, v);
    const i = p.order ? this.forge.queue.findIndex((q) => q === p.order || (q.k === p.k && q.g === p.g)) : -1; if (i >= 0) this.forge.queue.splice(i, 1); this.finishPiece(p.k, p.g, v); this.featDone(b);
  },
  /** Biten parça en çok ihtiyacı olana gider: aleti en kötü, elinden iş en çok gelen. Kimse istemiyorsa askıya. */
  finishPiece(k, g, by) {
    const f = this.forge, id = k + g, first = !f.made[id], d = TOOLS[k]; f.made[id] = (f.made[id] ?? 0) + 1;
    const to = this.toolUsers(k).filter((v) => (v.kit?.[k] ?? 0) < g).sort((p, q) => (p.kit?.[k] ?? 0) - (q.kit?.[k] ?? 0) || this.rank(q, d.trade) - this.rank(p, d.trade) || p.id - q.id)[0];
    if (to) this.handTool(to, k, g); else this.toRack(k, g);
    if (first) this.say(`İlk ${d.names[g].toLocaleLowerCase('tr')} yapıldı.${to ? ` ${this.tag(to, true)} kullanıyor.` : ' Askıda bekliyor.'}${by && by !== to ? ` Yapan: ${this.tag(by, true)}.` : ''}`, 'good', ...this.placeOf('smithy'));
  },
  orderTool(k, g) { if (!TOOLS[k] || !(g > 0) || !this.knows(TOOLS[k].tech[g])) return { ok: false, reason: 'Tarifi bilinmiyor' }; if (g > 1 && !this.has('smithy')) return { ok: false, reason: 'Demirci gerekli' }; if (this.forge.queue.length >= FORGE.queue) return { ok: false, reason: 'Sipariş listesi dolu' }; this.forge.queue.push({ k, g }); return { ok: true }; },
  dropOrder(i) { this.forge.queue.splice(i, 1); },
  /** Kazmadan kılıca: iki demir kazma bir demir takım olur. */
  picksToSpear() {
    const f = this.forge, need = this.villagers.find((v) => v.guard && !v.away && (v.kit?.gear ?? 0) < 2); if (!need || !this.has('smithy') || !this.knows('armor')) return { ok: false, reason: need ? 'Demirci ve Bekçi Zırhı gerekli' : 'Her bekçinin demir takımı var' };
    const held = this.villagers.filter((v) => v.kit?.pick === 2); if ((f.rack.pick2 ?? 0) + held.length < 2) return { ok: false, reason: 'İki demir kazma gerekli' };
    for (let n = 0; n < 2; n++) if (f.rack.pick2 > 0) f.rack.pick2--; else { const v = held.pop(); v.kit.pick = 0; if (v.heir?.k === 'pick') delete v.heir; this.fromRack(v, 'pick'); }
    this.finishPiece('gear', 2); return { ok: true };
  },

  // ---------- gün ----------
  gearUp() { for (const v of this.villagers) if (v.guard && !v.away) this.fromRack(v, 'gear'); },
  forgeDawn() {
    for (const v of this.villagers) if (!v.guard && v.kit?.gear) { this.toRack('gear', v.kit.gear); v.kit.gear = 0; delete v.dent; }
    this.gearUp(); const f = this.forge;
    if (this.live('factory')) for (const k of LIST) { const g = this.recipeTop(k); if (g) for (const v of this.toolUsers(k)) if ((v.kit?.[k] ?? 0) < g && this.forgePays(k, g, FORGE.spare)) { for (const [r, n] of Object.entries(TOOLS[k].cost[g])) this.res[r] -= n; this.finishPiece(k, g); } } // fabrika takımları kendisi yetiştirir
    if (f.axe && !f.last && this.day - f.axe >= 4 && this.has('autosaw')) { f.last = this.day; this.chronicle('Son balta duvara asıldı. Artık kimse elle ağaç kesmiyor.', 'wood'); }
  },
  /** Ölenin aletleri: ustanınki çırağına kalır (Devir), öbürleri askıya döner. */
  passTools(v) {
    for (const k of LIST) { const g = v.kit?.[k]; if (!g) continue; const d = TOOLS[k];
      const kin = new Set(this.kinOf(v).kids), heir = this.rank(v, d.trade) >= 3 && this.villagers.filter((o) => o !== v && o.hp > 0 && !this.isChild(o) && (k === 'gear' ? o.guard : !o.guard) && (kin.has(o.id) || this.rank(o, d.trade) > 0) && (o.kit?.[k] ?? 0) <= g).sort((p, q) => kin.has(q.id) - kin.has(p.id) || this.rank(q, d.trade) - this.rank(p, d.trade) || p.id - q.id)[0];
      if (!heir) { this.toRack(k, g); continue; }
      const gen = Math.min(3, v.heir?.k === k ? (v.heir.gen ?? 1) + 1 : 1), founder = v.heir?.k === k ? v.heir.n : v.name;
      this.handTool(heir, k, g); heir.heir = { k, n: founder, gen }; this.say(`${this.tag(v, true)} ustaydı, ${d.short} ${this.tag(heir, true)} adlı köylüye kaldı.`, 'good', heir.x, heir.y); this.chronicle(`${this.tag(v)} öldü, ${d.short} ${this.tag(heir)} adlı köylüye kaldı.`, 'tool');
    }
    v.kit = {};
  },
  /** Eski kayıt: herkes bugünkü gücüne denk aletle başlar. */
  outfit() {
    this.forge = freshForge(); for (const v of this.villagers) { if (this.isChild(v)) continue; v.kit = {}; for (const k of LIST) { if (k === 'gear' && !v.guard) continue; const top = this.recipeTop(k), g = k === 'gear' ? (top > 2 ? 3 : top && this.res.iron >= 5 ? 2 : Math.min(1, top)) : Math.min(1, top); if (g) { v.kit[k] = g; this.forge.made[k + g] = (this.forge.made[k + g] ?? 0) + 1; } } }
  },
  /** Çizim için: elindeki aletin basamağı. Bilenmiş alet öteden beri çizilen haldir. */
  toolLook(v) { const t = this.tradeLook(v), k = { wood: 'axe', stone: 'pick', food: 'share', guard: 'gear' }[t]; return k ? { grade: k === 'gear' ? v.kit?.gear ?? 0 : Math.min(3, this.gradeOf(v, k)), dent: k === 'gear' && !!v.dent } : {}; },
  toolLines(b) {
    const out = [], f = this.forge; for (const k of LIST) { const u = this.toolUsers(k); if (!u.length || !this.recipeTop(k)) continue; const by = {}; for (const v of u) by[v.kit?.[k] ?? 0] = (by[v.kit?.[k] ?? 0] ?? 0) + 1; out.push(`${TOOLS[k].title}: ${Object.keys(by).sort((p, q) => q - p).map((g) => `${by[g]} ${TOOLS[k].names[g].toLocaleLowerCase('tr')}`).join(', ')}.`); }
    const rack = Object.entries(f.rack).filter(([, n]) => n > 0).map(([id, n]) => `${n} ${TOOLS[id.slice(0, -1)].names[+id.slice(-1)].toLocaleLowerCase('tr')}`); if (rack.length) out.push(`Askıda: ${rack.join(', ')}.`);
    const dent = this.villagers.filter((v) => v.guard && v.dent).length; if (dent) out.push(`${dent} ezik takım onarım bekliyor.`);
    const p = this.villagers.find((v) => v.job?.piece && v.job.id === b.id)?.job.piece; if (p) out.push(p.strip ? 'Ray için demir şerit dövülüyor.' : p.mend ? 'Ezik bir kalkan dövülüyor.' : `Şimdi yapılan: ${TOOLS[p.k].names[p.g].toLocaleLowerCase('tr')}.`); return out;
  },
};
