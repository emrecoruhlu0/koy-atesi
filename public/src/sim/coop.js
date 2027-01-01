// Birlikte oynama: iki bilgisayar aynı köyü adım adım kendisi hesaplar, ağdan yalnızca adım sayısı ve komutlar geçer.
// Arayüzden gelen her değişiklik COMMANDS içindeki bir yöntemle yapılır; kancalı dünyada bu çağrılar sıraya yazılır (konukta ev sahibine sorulur).
// Dünyayı değiştiren yeni bir yöntemi arayüzden çağırıyorsan adını COMMANDS listesine ekle: test/coop.test.js sınıflanmamış adı yakalar.
import { preview, stamp } from './blueprints.js';
import { FOREST, STONE } from './data.js';

/** Arayüzün dünyayı değiştirdiği yöntemler. */
export const COMMANDS = new Set(`askSister callFolk sendAid sendFolk setPact setSisterAim addLine adoptCharter advance aimCut answerAsk askInventor assign assignHorses bankSeed blastMine brewPotion brewTonic buildGalleon buildMega buildRam butcher buyCraft buyRumor buyStud
callAlliedCrusade callFavor callNomadCaravan cancelResearch carryOn cast chooseBoon chooseEvent chooseLegacy cleanseDread clearFavor clearPlans clearSnow coatMoat commissionMasterwork compileScroll convert counterLordIntel craftLens cureProvisions
dealWith declareMobilization defyLord delveAct delveExit delveLead delveStep demolish deployMantlet detonateCounterSap digArtifact diveReef doDeepTrade doDivine doMagic drillGuards drinkPotion dropCustom dropLine dropOrder emergencyCharcoal endTreaty enterShow explore
fit fitGalleryTrap fitGate fitHydroTurbine fitLens forgePlateArmor freeHorse fulfil fund fundInvention furnish giveHorse hastenPlan hire holdFeast holdGrandTournament holdLivestockExpo holdMemorial holdPrayer holdSeasonFest hostBorderFair hostCongress hostGala
igniteMoat investCaravan invite inviteNomadMaster invokeWonder ironTrack irrigateValley launchBarge launchCounterSap launchFlare launchProbe launchVoyage layTrack liftTrack linkMines
makeCalm makePact makePeace markWild matchmake merge moveBeast moveTo musterGuards nightAmbush openDeepGate orderTool overclockDevice paintZone picksToSpear place placeOn plan planRuined queueTech raidCitadel raidCyst raidWarcamp raiseMany ramStrike recallParty
refine refitLine reforestZone registerBreed releaseDam removePlan renameWard repairAll repairGalleon repayLoan research resow rob runHorseRace scrap sealLarder seekYurt sellBeast sellInvent sellLens sellSaltCrate sendConvoy sendEnvoy sendParty sendSpy sendSquads
setAim setAirMode setAllGuardStance setArchiveEdict setAutohubMode setBargeCargo setBellMode setBotanyMode setClockMode setCourse setDynastyCrest setFactory setFavor setFeat setGem setGrove setGuardStance setIceBreak setLaw setMate setMirrorDir setMode setMortarShell setMuseumWing setOutpostRole setPlan setPost setPush setRealmAuto setRune setService setShelf setSoilMode setTheme setTowerAmmo setVein setVigil
signContract signTreaty soundHorn sow stampPlan startJoint stealCraft stock studySample survey takeLoan takeOath temperTower terraceField toggleForbidden toggleInsurance toggleOutpostEscort toggleOverdrive toggleQuarantine toggleSeal tollBell track trade tradeApprentice
unfurnish unqueuePlans upgrade vaccinateFlock watchFor windMainspring`.split(/\s+/));
/** Okurken eksik geni üreten yöntemler ve doldurdukları alan. */
const LAZY = { flockOf: 'flock', strainOf: 'strain' };
/** Gerekince hesaplanan yol haritaları. Ne zaman hesaplandıkları oyunu etkiler: ev sahibinde ekran için hesaplanırsa komut olarak gider, konuk ise köyün önbelleğine dokunmaz. */
const FILLS = { getField: (w) => w.field, getDigField: (w) => w.field && w.digBase === w.field, getRegions: (w) => w.regions }, CACHES = ['field', 'dig', 'digBase', 'regions', 'lastRegions'];
/** assign ile yazılabilen alanlar. */
const SETTINGS = ['priority', 'rebuild', 'lifts', 'ration', 'tax', 'autosell', 'dogAim'], TRAITS = ['want', 'post', 'stroll', 'first', 'aim', 'open', 'keep', 'mate', 'off', 'hot', 'vital', 'use', 'keepBlood'];

const DROPS = ['first', 'mate', 'hot'];

export const Coop = {
  /** Arayüzün doğrudan yazdığı ayarlar. o: bina, hayvan ya da null (köyün kendisi). null değer DROPS alanlarını siler. */
  assign(o, key, value) {
    if (!(o ? TRAITS : SETTINGS).includes(key)) return { ok: false, reason: 'Değiştirilemez' };
    if (o && value == null && DROPS.includes(key)) delete o[key]; else (o ?? this)[key] = value;
    return { ok: true };
  },
  /** Maden ocağını seçili yatağa bağlayarak kurar. */
  placeOn(type, x, y, mat, vein) {
    const r = this.place(type, x, y, mat), q = r.building && this.lodesBy(r.building).find((o) => this.veinKey(o) === vein);
    if (q) this.setVein(r.building, q); return r;
  },
  stampPlan(plan, at) { return stamp(this, plan, at); },
  /** Bekleyen planları yerlerinden tanıyıp geri alır; kaç tanesini aldığını söyler. */
  unqueuePlans(list) {
    const has = new Set(list.map((p) => `${p.type}/${p.x}/${p.y}`)), was = this.plans.length;
    this.plans = this.plans.filter((p) => !has.has(`${p.type}/${p.x}/${p.y}`)); this.markPlans(); return was - this.plans.length;
  },
  watchFor(key, on) { if (on) this.ledger.watch[key] = this.day; else delete this.ledger.watch[key]; return { ok: true }; },
};

// ---------- komutun ağdan geçmesi ----------
const plain = (o) => o && typeof o === 'object' && !ArrayBuffer.isView(o);
/** Nesnelerin dünyadaki yolu: ['buildings', { id: 12 }, 'flock', { id: 40 }]. */
function locate(w, wanted) {
  const found = new Map(), seen = new Set();
  const walk = (o, path, deep) => {
    if (!plain(o) || seen.has(o) || found.size === wanted.size) return; seen.add(o);
    if (wanted.has(o)) found.set(o, path);
    if (deep > 5) return;
    if (Array.isArray(o)) o.forEach((q, i) => plain(q) && walk(q, [...path, q.id !== undefined ? { id: q.id } : i], deep + 1));
    else for (const k in o) if (plain(o[k])) walk(o[k], [...path, k], deep + 1);
  };
  for (const k of w.constructor.fields) if (plain(w[k])) walk(w[k], [k], 1);
  return found;
}
export function encode(w, args) {
  const all = new Set(), gather = (o, deep = 0) => { if (!plain(o) || deep > 4) return; all.add(o); if (Array.isArray(o)) for (const q of o) gather(q, deep + 1); };
  for (const a of args) gather(a); if (!all.size) return args.map((a) => a ?? null);
  const at = locate(w, all), out = (o, deep = 0) => (!plain(o) ? o ?? null : at.has(o) ? { $: at.get(o) } : deep > 6 ? null : Array.isArray(o) ? o.map((q) => out(q, deep + 1)) : Object.fromEntries(Object.entries(o).map(([k, q]) => [k, out(q, deep + 1)])));
  return args.map((a) => out(a));
}
/** Yolu tutmayan nesne (o arada yıkılmış bina gibi) hata verir, komut düşer. */
export function decode(w, args) {
  const own = (o, k) => (plain(o) && Object.hasOwn(o, k) ? o[k] : undefined);
  const back = (o) => {
    if (!plain(o)) return o; if (Array.isArray(o)) return o.map(back);
    if (!Array.isArray(o.$)) return Object.fromEntries(Object.entries(o).map(([k, q]) => [k, back(q)]));
    if (!w.constructor.fields.includes(o.$[0])) throw new Error('yol yok');
    const q = o.$.reduce((s, k) => (plain(k) ? (Array.isArray(s) ? s.find((e) => e?.id === k.id) : undefined) : own(s, k)), w); if (q === undefined) throw new Error('nesne yok'); return q;
  };
  return args.map(back);
}

/** Rastgelelik tohumları ve sıra sayaçları: biri yalnız bir yanda ilerlerse dünyalar ayrışır. */
const dials = (w) => Object.keys(w).filter((k) => k === 'nextId' || k === 'geneNo' || k.endsWith('rng')).sort();

/** Dünyayı dinlemeye alır. onCall(ad, argümanlar, çalıştır): dışarıdan gelen komut; onStep: her adımdan sonra; strict: konukta okumalar hiçbir şey üretmez. */
export function hook(w, { onCall, onStep, strict = false }) {
  let deep = 0; const proto = w.constructor.prototype, inner = (f) => { deep++; try { return f(); } finally { deep--; } }, put = (k, value) => Object.defineProperty(w, k, { value, configurable: true, enumerable: false });
  put('step', (dt) => { inner(() => proto.step.call(w, dt)); onStep?.(); });
  for (const k of COMMANDS) { const f = proto[k]; put(k, (...a) => (deep ? f.apply(w, a) : onCall(k, a, () => inner(() => f.apply(w, a))))); }
  for (const [k, field] of Object.entries(LAZY)) put(k, (b) => {
    const f = proto[k]; if (deep || !b) return f.call(w, b);
    const keys = dials(w), was = keys.map((q) => w[q]), had = b[field], line = b.line, copy = had && structuredClone(had), before = JSON.stringify([had, line]), r = inner(() => f.call(w, b));
    if (keys.every((q, i) => w[q] === was[i]) && JSON.stringify([b[field], b.line]) === before) return r;
    const now = structuredClone(r); keys.forEach((q, i) => { w[q] = was[i]; }); if (copy) b[field] = copy; else delete b[field]; if (line === undefined) delete b.line; else b.line = line; // okurken üretilen geri alınır
    return strict ? now : onCall(k, [b], () => inner(() => f.call(w, b)));
  });
  const shadow = {};
  for (const [k, ready] of Object.entries(FILLS)) put(k, () => {
    const f = () => inner(() => proto[k].call(w)); if (deep || ready(w)) return proto[k].call(w); if (!strict) return onCall(k, [], f);
    if (shadow[k] && w.now - shadow[k].at < 2 && w.now >= shadow[k].at) return shadow[k].value;
    const was = CACHES.map((q) => w[q]), value = f(); CACHES.forEach((q, i) => { w[q] = was[i]; }); shadow[k] = { at: w.now, value }; return value;
  });
  /** Ağdan gelen komutu yerel kancaya uğramadan çalıştırır. */
  return { run: (k, a) => inner(() => { if (!COMMANDS.has(k) && !Object.hasOwn(LAZY, k) && !Object.hasOwn(FILLS, k)) throw new Error(`komut yok: ${k}`); return proto[k].apply(w, a); }) };
}

/** Konuk komutun sonucunu beklemez: aynı koşulu kendi dünyasında sınar, tutuyorsa olmuş sayar. */
const CHECK = { doMagic: 'canMagic', doDivine: 'canDivine', matchmake: 'canWed', refine: 'canImprove', placeOn: 'canPlace' };
export function guess(w, k, a) {
  const own = {
    demolish: () => true, butcher: () => true, setPost: () => true, sendSquads: () => true,
    cast: () => w.res.mana >= w.spellOf(a[0]).mana,
    raiseMany: () => ({ started: a[0].length, queued: 0 }),
    planRuined: () => w.report?.ruined?.length ?? 0,
    setFavor: () => { const { tiles, builds } = w.favorIn(...a), of = (t) => tiles.filter((i) => w.terrain[i] === t).length; return { n: tiles.length + builds.length, on: !(tiles.every((i) => w.favor[i]) && builds.every((b) => b.first)), wood: of(FOREST), stone: of(STONE), builds: builds.length }; },
    stampPlan: () => preview(w, ...a).parts?.filter((p) => !p.same) ?? [],
    unqueuePlans: () => a[0].length,
  }[k];
  if (own) return own();
  const can = CHECK[k] ?? `can${k[0].toUpperCase()}${k.slice(1)}`; if (typeof w[can] !== 'function') return { ok: true };
  try { const r = k === 'doDivine' ? w[can](a[0]) : w[can](...a); return r && typeof r === 'object' ? { ...r } : { ok: r !== false }; } catch { return { ok: true }; }
}

/** İki dünyanın aynı kaldığını gösteren kısa özet. */
export function digest(w) {
  let h = 2166136261; const add = (n) => { h = Math.imul(h ^ (Math.round((n || 0) * 512) | 0), 16777619); };
  add(w.clock); add(w.day); for (const k of dials(w)) add((w[k] ?? 0) % 1e6);
  for (const k of Object.keys(w.res).sort()) add(w.res[k]);
  for (const v of w.villagers) { add(v.x); add(v.y); add(v.hp); add(v.job?.id); } for (const e of w.enemies) { add(e.x); add(e.y); add(e.hp); }
  for (const b of w.buildings) { add(b.id); add(b.hp); add(b.progress); add(b.up); } add(w.plans.length); add(w.corruptCount);
  return h >>> 0;
}
