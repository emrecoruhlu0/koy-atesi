// Komşular köylünün gözünde: herkesin her komşu hakkında kendi fikri, elçi, ortak şölen, ortak işler, iyilik borcu ve arabuluculuk. Yöntemler World sınıfına eklenir (world.js sonu).
// v.mind.of = { komşu: { n: -100..100, why: son neden } }. a.favor: bize borçlu oldukları iyilik, a.joint: süren ortak iş { id, left }, a.shared: bitenler. pol.calm: rakipler barıştı, pol.feast: son şölen günü.
import { N, ALLIES, TRIBES, POLITICS, TRADES } from './data.js';
import { dice } from './lore.js';

const no = (reason) => ({ ok: false, reason }), yes = { ok: true }, clamp = (n, a, b) => Math.max(a, Math.min(b, n));
// like/hate: "sever/sevmez" eşiği, strong: köyün ortak sesi sayılan ortalama, fade: her sabah asıl fikrine dönüş payı, ask: iki halk isteği arası gün.
export const NEAR = { like: 25, hate: -25, strong: 28, fade: 0.05, ask: 4, from: 7, talk: 0.16, envoy: { days: 2, food: 10, bond: 12, xp: 60 }, feast: { food: 50, rest: 5, bond: 10, mood: 5, guests: 3 }, joint: { bond: 25, days: 3, hands: 2 }, goods: 35, calm: { gold: 40, bond: 30, rest: 3 } };
export const JOINTS = {
  road: { name: 'Ortak yol', cost: { stone: 40, wood: 20 }, text: 'Kervanları daha hızlı yürür, yükleri %40 artar.' },
  beacon: { name: 'Haber ateşi', cost: { wood: 50 }, text: 'Her akşam bir savaşçı yollarlar.' },
  barn: { name: 'Ortak ambar', cost: { food: 40, stone: 20 }, text: 'Yemeğin bir güne yetmezse sabah 25 tahıl gelir.' },
};
/** Kimsenin bir şey yapmadığı günlerden kalan hatıralar. */
const PAST = { up: ['çocukken bir kervancıları ona meyve vermiş', 'yolda kalınca onu evlerine almışlar', 'türkülerini pek sever', 'bir vakitler onlardan bir dostu varmış'], down: ['dedesi onlarla otlak kavgası etmiş', 'pazarda onu kandırmışlar', 'yolunu kesip güldükleri olmuş', 'selamını almamışlar'] };
const SAY = {
  like: ['{n} halkı iyi insanlar.', '{n} yurdunu bir kez olsun görsem.', '{n} halkıyla kız alıp vermeli.', 'Darda kalsak {n} halkı koşar gelir.'], hate: ['{n} halkına güvenmem.', '{n} halkı kapımıza gelmesin.', '{n} ile ne işimiz var?', '{n} halkı bir gün bunu ödeyecek.'], meh: ['{n} halkı nasıl insanlar acaba?', '{n} halkını pek tanımam.'],
};

export const Neighbours = {
  // ---------- köylünün fikri ----------
  /** Kimse bir şey yapmadan önceki fikri: kökeni, akrabalığı, mesleği ve kendi merakı. { n, why } */
  firstView(v, id) {
    const up = (this.tree[v.id]?.p ?? []).map((k) => this.person(k)), mate = this.person(v.mate), key = id.charCodeAt(0) * 7 + id.length, jit = Math.round((dice(this.seed, v.id, key) + dice(this.seed, v.id, key + 401) - 1) * 48), past = jit >= 20 ? PAST.up : jit <= -20 ? PAST.down : null, own = past ? past[Math.floor(dice(this.seed, v.id, key + 977) * past.length)] : '';
    if (v.folk === id) return { n: 60 + jit * 0.4, why: 'orada doğdu' }; if (mate?.folk === id) return { n: 38 + jit * 0.4, why: 'eşi oralı' }; if (up.some((p) => p?.folk === id)) return { n: 36 + jit * 0.4, why: 'ailesi oralı' };
    return v.mind?.love === TRIBES[id].skill ? { n: 14 + jit, why: jit < 0 ? own : `onlar da iyi ${TRADES[TRIBES[id].skill]}` } : { why: own, n: jit + (this.acts(v, 'timid') ? -8 : this.acts(v, 'generous') ? 6 : 0) };
  },
  viewOf(v, id) { const o = v.mind?.of?.[id]; return o ?? this.firstView(v, id); },
  /** Bir köylünün fikri değişir. */
  feel(v, id, n, why) {
    if (!v?.skill || this.isChild(v) || !ALLIES[id]) return; const m = this.mindOf(v), o = ((m.of ??= {})[id] ??= this.firstView(v, id)), k = 0.6 + dice(this.seed, v.id, 733) * 0.8;
    o.n = clamp(o.n + n * k * (n < 0 && this.acts(v, 'timid') ? 1.4 : n > 0 && this.acts(v, 'generous') ? 1.3 : n > 0 && this.acts(v, 'stingy') ? 0.7 : 1), -100, 100); if (why && (!o.why || Math.abs(n) >= 5)) o.why = why;
  },
  /** Bütün köyün gördüğü bir olay. */
  folkFeel(id, n, why) { for (const v of this.adults) this.feel(v, id, n, why); },
  /** Köyün ortak sesi: { avg, like: [köylü], hate: [köylü], why: [en çok söylenen nedenler] } */
  folkView(id) {
    const all = this.adults.map((v) => ({ v, ...this.viewOf(v, id) })), n = {}; for (const o of all) if (o.why && Math.abs(o.n) >= 15) n[o.why] = (n[o.why] ?? 0) + 1;
    all.sort((a, b) => b.n - a.n); return { avg: all.length ? all.reduce((s, o) => s + o.n, 0) / all.length : 0, like: all.filter((o) => o.n >= NEAR.like).map((o) => o.v), hate: all.filter((o) => o.n <= NEAR.hate).map((o) => o.v).reverse(), why: Object.entries(n).sort((a, b) => b[1] - a[1]).slice(0, 3).map(([t, k]) => ({ t, k })) };
  },
  /** Laf arasında söylediği; söylenecek güçlü bir fikri yoksa null. */
  allyWord(v) {
    if (this.day < 2 || !this.allies.length || dice(this.seed, v.id, Math.floor(this.now) + 5) > NEAR.talk) return null; const l = this.allies.map((a) => ({ id: a.id, ...this.viewOf(v, a.id) })).sort((a, b) => Math.abs(b.n) - Math.abs(a.n)), o = l[0], s = SAY[o.n >= NEAR.like ? 'like' : o.n <= NEAR.hate ? 'hate' : 'meh'];
    return s[Math.floor(dice(this.seed, v.id, this.day) * s.length)].replace('{n}', ALLIES[o.id].name);
  },
  /** Konuşan iki kişinin fikri birbirine yaklaşır. */
  shareViews(a, b) { for (const o of this.allies) { const p = this.viewOf(a, o.id), q = this.viewOf(b, o.id), d = (p.n - q.n) * 0.08; if (Math.abs(d) < 1) continue; this.feel(a, o.id, -d); this.feel(b, o.id, d); const w = Math.abs(p.n) > Math.abs(q.n) ? [b, p] : [a, q], r = this.viewOf(w[0], o.id); if (!r.why && w[1].why && !w[1].why.includes('oralı') && !w[1].why.includes('doğdu')) r.why = w[1].why; } },
  /** Kişi kartı satırları. */
  viewLines(v) {
    if (this.isChild(v) || !v.mind) return []; return this.allies.map((a) => ({ a, ...this.viewOf(v, a.id) })).filter((o) => Math.abs(o.n) >= NEAR.like).sort((p, q) => Math.abs(q.n) - Math.abs(p.n)).slice(0, 2).map((o) => `${ALLIES[o.a.id].name} halkını ${o.n >= 60 ? 'çok sever' : o.n > 0 ? 'sever' : o.n <= -60 ? 'düşman bilir' : 'sevmez'}${o.why ? `, ${o.why}` : ''}.`);
  },
  viewsDawn() {
    for (const v of this.villagers) for (const id in v.mind?.of ?? {}) { const o = v.mind.of[id], b = this.firstView(v, id); o.n += (b.n - o.n) * NEAR.fade; }
    if (this.day % 3 === 0) for (const a of this.allies) { const m = this.folkView(a.id).avg; if (m >= NEAR.strong && a.bond < 60) a.bond++; else if (m <= -NEAR.strong && a.bond > -45) a.bond--; }
    this.folkDemand();
  },
  // ---------- halkın isteği ----------
  /** Köyün çoğu bir komşu için aynı şeyi düşünüyorsa sözcü oyuncuya gelir. */
  folkDemand() {
    const p = this.pol; if (this.over || this.day < NEAR.from || this.day - (p.voice ?? 0) < NEAR.ask || this.asks.some((q) => q.kind === 'Folk')) return;
    for (const a of this.allies) {
      if (this.campOf(a.id)?.lost) continue; const m = this.folkView(a.id), name = ALLIES[a.id].name, act = m.avg <= -NEAR.strong && (a.pact || a.treaty) ? 'cut' : m.avg >= NEAR.strong && this.canPact(a).ok ? 'pact' : m.avg >= NEAR.strong && a.bond <= POLITICS.sour ? 'peace' : null; if (!act) continue;
      const who = (act === 'cut' ? m.hate : m.like)[0]; if (!who) continue; p.voice = this.day; const why = m.why[0]?.t;
      return this.askPlayer({ kind: 'Folk', title: `Halk ${name} için konuşuyor`, text: { cut: `${who.name}: "${name} halkıyla işimiz olmasın${why ? `, ${why}` : ''}." Köyde ${m.hate.length} kişi onlarla bağın kesilmesini istiyor.`, pact: `${who.name}: "${name} halkı dostumuz, ittifak kuralım." Köyde ${m.like.length} kişi böyle düşünüyor.`, peace: `${who.name}: "${name} halkıyla küs kalmayalım." Köyde ${m.like.length} kişi barış istiyor.` }[act], data: { ally: a.id, act }, x: this.center.x, y: this.center.y,
        opts: [{ label: { cut: 'Bağı kes', pact: 'İttifak kur', peace: 'Barış öner' }[act], ...(act === 'peace' ? { cost: { gold: POLITICS.peace } } : {}), note: 'Böyle düşünenlerin gönlü hoş olur' }, { label: 'Şimdi olmaz', note: 'Böyle düşünenlerin gönlü kırılır' }] });
    }
  },
  onFolk(d, i) {
    const a = this.allyOf(d.ally); if (!a) return; const m = this.folkView(a.id), side = d.act === 'cut' ? m.hate : m.like; for (const v of side) { const q = this.mindOf(v); q.joy = clamp(q.joy + (i === 0 ? 7 : i < 0 ? -3 : -6), 0, 100); } if (i !== 0) return;
    if (d.act === 'pact') return void this.makePact(a); if (d.act === 'peace') { a.bond = 0; if (this.pol.raid === a.id) this.pol.raid = null; return this.say(`${ALLIES[a.id].name} ile barıştınız.`, 'good', ...this.placeOf()); }
    a.pact = false; a.treaty = null; this.shiftBond(a, -12); this.say(`${ALLIES[a.id].name} ile bağlar kesildi.`, 'info', ...this.placeOf());
  },

  // ---------- elçi ----------
  /** Gitmeye en uygun üç kişi ve başarı şansları. */
  envoys(a) {
    return this.adults.filter((v) => !v.guard && !v.away && !v.sick && !v.rest && !v.mage && !v.under && !v.ride && !v.mount && !v.tun && !this.isElder(v) && v.job?.kind !== 'scout')
      .map((v) => ({ v, p: clamp(0.5 + this.viewOf(v, a.id).n / 220 + a.bond / 350 + (this.acts(v, 'merry') || this.acts(v, 'generous') ? 0.1 : this.acts(v, 'stingy') ? -0.1 : 0), 0.1, 0.95) })).sort((p, q) => q.p - p.p || p.v.id - q.v.id).slice(0, 3);
  },
  envoyOut(a) { return this.villagers.find((v) => v.away && v.envoy === a.id && !v.joint); },
  canEnvoy(a) { return this.over ? no('Oyun bitti') : this.campOf(a.id)?.lost ? no('Yurtları karanlığa düştü') : this.phase !== 'day' ? no('Gündüz yola çıkılır') : this.envoyOut(a) ? no('Elçin zaten orada') : a.bond <= POLITICS.war ? no('Elçiyi kabul etmezler') : this.res.food < NEAR.envoy.food ? no('Yolluk tahıl yetmiyor') : this.adults.length < 6 || !this.envoys(a).length ? no('Gidecek kimse yok') : yes; },
  leave(v, a, days, joint) { this.dropJob(v); v.away = this.day + days; v.envoy = a.id; v.joint = !!joint; v.inside = this.center.id; v.path = null; },
  sendEnvoy(a, id) { const c = this.canEnvoy(a), pick = this.envoys(a).find((o) => o.v.id === id); if (!c.ok) return c; if (!pick) return no('O şimdi gidemez'); this.res.food -= NEAR.envoy.food; pick.v.luck = pick.p; this.leave(pick.v, a, NEAR.envoy.days); this.say(`${this.tag(pick.v)} elçi olarak ${ALLIES[a.id].name} yurduna gidiyor.`, 'good', ...this.placeOf()); this.emit({ type: 'deal' }); return yes; },
  /** Komşudan dönen köylü: elçi ya da ortak işte çalışan. comeBack çağırır. */
  envoyBack(v) {
    const a = this.allyOf(v.envoy), joint = v.joint, luck = v.luck ?? 0.5; delete v.envoy; delete v.joint; delete v.luck; if (!a) return; const name = ALLIES[a.id].name, kind = TRIBES[a.id].skill;
    if (joint) { this.feel(v, a.id, 14, 'yan yana çalıştık'); this.remember(v, `${name} halkıyla ortak işte çalıştı`); return; }
    if (this.drand() < luck) { this.shiftBond(a, NEAR.envoy.bond); this.train(v, kind, NEAR.envoy.xp); this.feel(v, a.id, 25, 'onu iyi ağırladılar'); this.folkFeel(a.id, 4, 'elçimizi iyi ağırladılar'); this.remember(v, `${name} yurduna elçi gitti`); this.say(`${this.tag(v)} ${name} yurdundan döndü. İyi ağırlanmış, ${TRADES[kind]} işinde yeni şeyler öğrenmiş.`, 'good', v.x, v.y); }
    else { this.shiftBond(a, -2); this.feel(v, a.id, -18, 'onu kapıda beklettiler'); this.folkFeel(a.id, -3, 'elçimizi beklettiler'); this.say(`${this.tag(v)} ${name} yurdundan eli boş döndü, onu kapıda bekletmişler.`, 'warning', v.x, v.y); }
  },

  // ---------- ortak şölen ----------
  canFeast(a) { const F = NEAR.feast, rest = F.rest - this.day + (this.pol.feast ?? -99); return this.over ? no('Oyun bitti') : this.campOf(a.id)?.lost ? no('Yurtları karanlığa düştü') : this.phase !== 'day' ? no('Şölen gündüz kurulur') : a.bond < 0 ? no('Önce aranız düzelmeli') : rest > 0 ? no(`${rest} gün sonra`) : this.res.food < F.food ? no('Tahıl yetmiyor') : yes; },
  holdFeast(a) {
    const c = this.canFeast(a), F = NEAR.feast, q = this.campOf(a.id); if (!c.ok) return c; this.res.food -= F.food; this.pol.feast = this.day; this.shiftBond(a, F.bond); this.jealous(a, 5); this.mood(F.mood); this.folkFeel(a.id, 8, 'aynı sofraya oturduk');
    const go = q ? this.campFolk(q).filter((p) => !p.kid && !p.way).slice(0, F.guests) : []; go.forEach((p, i) => Object.assign(p, { way: 'visit', path: null, spot: null, wait: i * 0.8, hide: false })); this.chronicle(`${ALLIES[a.id].name} halkıyla şölen kurduk.`, 'food'); this.say(`${ALLIES[a.id].name} halkına sofra kuruldu.${go.length ? ` ${go.length} konuk yola çıktı.` : ''}`, 'good', ...this.placeOf()); this.emit({ type: 'deal' }); return yes;
  },

  // ---------- ortak işler ----------
  /** Biten ortak iş, aranız bozulmadıkça işler. */
  shares(a, id) { return !!a?.shared?.includes(id) && a.bond > POLITICS.sour && !this.campOf(a.id)?.lost; },
  canJoint(a, id) { const d = JOINTS[id], J = NEAR.joint; return this.over ? no('Oyun bitti') : a.shared?.includes(id) ? no('Yapıldı') : a.joint ? no(a.joint.id === id ? `${a.joint.left} gün kaldı` : 'Önce süren iş bitsin') : this.campOf(a.id)?.lost ? no('Yurtları karanlığa düştü') : a.bond < J.bond ? no(`Dostluk ${J.bond} olunca`) : this.phase !== 'day' ? no('Gündüz başlanır') : Object.entries(d.cost).some(([k, n]) => this.res[k] < n) ? no('Malzeme yetmiyor') : this.envoys(a).length < J.hands || this.adults.length < 8 ? no('Gidecek iki kişi yok') : yes; },
  startJoint(a, id) { const c = this.canJoint(a, id), J = NEAR.joint; if (!c.ok) return c; for (const [k, n] of Object.entries(JOINTS[id].cost)) this.res[k] -= n; const go = this.envoys(a).slice(0, J.hands).map((o) => o.v); for (const v of go) this.leave(v, a, J.days, true); a.joint = { id, left: J.days }; this.say(`${go.map((v) => this.tag(v)).join(' ve ')}, ${ALLIES[a.id].name} halkıyla çalışmaya gitti: ${JOINTS[id].name.toLocaleLowerCase('tr')}.`, 'good', ...this.placeOf()); return yes; },

  // ---------- iyilik borcu ----------
  owe(a) { a.favor = Math.min(3, (a.favor ?? 0) + 1); },
  canCall(a, kind) { return this.over ? no('Oyun bitti') : !(a.favor > 0) ? no('Size borçları yok') : this.campOf(a.id)?.lost ? no('Yurtları karanlığa düştü') : a.bond <= POLITICS.sour ? no('Size küsler') : kind === 'guard' && (this.phase !== 'day' || a.troop === this.day) ? no(a.troop === this.day ? 'Bu akşam zaten geliyorlar' : 'Gündüz haber salınır') : kind === 'goods' && (this.res[ALLIES[a.id].gives] ?? 0) >= this.cap ? no('Depoda yer yok') : yes; },
  callFavor(a, kind) { const c = this.canCall(a, kind), d = ALLIES[a.id]; if (!c.ok) return c; a.favor--; if (kind === 'goods') { this.gain(d.gives, NEAR.goods); this.say(`${d.name} borcunu ödedi, yükü ambara indirdi.`, 'good', ...this.placeOf('storage')); } else { a.troop = this.day; this.say(`${d.name} bu akşam iki savaşçı yolluyor.`, 'good', ...this.placeOf()); } this.folkFeel(a.id, 5, 'sözlerinde durdular'); this.emit({ type: 'deal' }); return yes; },

  // ---------- arabuluculuk ----------
  canCalm(a) { const r = this.rivalOf(a.id), o = r && this.allyOf(r), C = NEAR.calm, rest = C.rest - this.day + (this.pol.calmed ?? -99); return this.over ? no('Oyun bitti') : !o ? no('Kimseyle dertleri yok') : a.bond < C.bond || o.bond < C.bond ? no(`İkisiyle de dostluk ${C.bond} olunca`) : rest > 0 ? no(`${rest} gün sonra`) : this.res.gold < C.gold ? no('Altın yetmiyor') : yes; },
  makeCalm(a) {
    const c = this.canCalm(a); if (!c.ok) return c; const o = this.allyOf(this.rivalOf(a.id)), names = `${ALLIES[a.id].name} ile ${ALLIES[o.id].name}`; this.res.gold -= NEAR.calm.gold; this.pol.calmed = this.day; const won = this.drand() < 0.45 + (a.bond + o.bond) / 400;
    if (won) { this.pol.calm = true; for (const q of [a, o]) { this.shiftBond(q, 10); this.owe(q); this.folkFeel(q.id, 6, 'aralarını biz bulduk'); } this.chronicle(`${names} arasını bulduk.`, 'pop'); this.say(`${names} barıştı. Artık birine yaklaşınca öteki kıskanmaz.`, 'good', ...this.placeOf()); this.emit({ type: 'deal' }); }
    else { for (const q of [a, o]) this.shiftBond(q, -4); this.say(`${names} barışmaya yanaşmadı. Birkaç gün sonra yine deneyebilirsin.`, 'warning', ...this.placeOf()); } return { ok: true, won };
  },

  neighboursDawn() {
    for (const a of this.allies) {
      if (a.joint && this.campOf(a.id)?.lost) a.joint = null;
      if (a.joint && --a.joint.left <= 0) { const id = a.joint.id; a.joint = null; (a.shared ??= []).push(id); this.shiftBond(a, 6); this.owe(a); this.folkFeel(a.id, 6, 'birlikte iş çıkardık'); this.chronicle(`${ALLIES[a.id].name} halkıyla ${JOINTS[id].name.toLocaleLowerCase('tr')} yaptık.`, 'tool'); this.say(`${ALLIES[a.id].name} ile ${JOINTS[id].name.toLocaleLowerCase('tr')} bitti. ${JOINTS[id].text}`, 'good', ...this.placeOf()); }
      if (this.shares(a, 'barn') && this.meals < Math.max(1, this.dinner)) { this.gain('food', 25); this.say(`${ALLIES[a.id].name} ile ortak ambardan 25 tahıl geldi.`, 'good', ...this.placeOf('storage')); }
    }
    this.viewsDawn();
  },
  /** Bu akşam köye kaç komşu savaşçısı gelir? */
  troopOf(a) { return this.campOf(a.id)?.lost ? 0 : (a.pact && this.isGreat() ? POLITICS.troop : 0) + (a.troop === this.day ? 2 : 0) + (this.shares(a, 'beacon') ? 1 : 0); },
};
