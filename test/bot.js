// Denge ölçümü için basit bir oyuncu. Çalıştır: node test/bot.js [gün] [oyun sayısı]
import { World } from '../public/src/sim/world.js';
import { N, SIZES, RECIPES, BUILDINGS, CRAFT } from '../public/src/sim/data.js';

let C = N / 2;
export function placeNear(w, type, x, y, max = 14, min = 0) {
  const d = BUILDINGS[type];
  let best = null, bd = Infinity;
  const lo = (c) => Math.max(0, Math.floor(c - max - 3)), hi = (c) => Math.min(N, Math.ceil(c + max + 3)); // büyük haritada yalnız menzil taranır
  for (let ty = lo(y); ty < hi(y); ty++) for (let tx = lo(x); tx < hi(x); tx++) {
    const k = Math.hypot(tx + d.w / 2 - x, ty + d.h / 2 - y);
    if (k < bd && k <= max && k >= min && w.canPlace(type, tx, ty).ok && (!bot.gap || airy(w, d, tx, ty))) { bd = k; best = [tx, ty]; }
  }
  if (best && bot.mats) for (const m of Object.keys(RECIPES[type] ?? {}).reverse()) if (Object.entries(RECIPES[type][m].cost).every(([k, n]) => w.res[k] >= n + (m === 'stone' ? w.cap * 0.5 : 0))) return w.place(type, ...best, m).ok; // bol malzemeden sağlamını kurar
  return best && w.place(type, ...best).ok;
}
/** Bitişiğinde başka bina yok mu? Şehir ölçümünde sokak bırakılır (bot.gap). */
function airy(w, d, x, y) { if (d.w * d.h < 2 || d.drag) return true; for (let j = y - 1; j <= y + d.h; j++) for (let i = x - 1; i <= x + d.w; i++) if (i >= 0 && j >= 0 && i < N && j < N && w.bmap[j * N + i]) return false; return true; }
export const bot = { tunnel: true, saga: true, hills: true, water: true, boons: true, defence: true, horses: true, barracks: true, tech: true, explore: true, levels: true, craft: true, trade: true, herd: true, paths: ['toil', 'fort', 'dawn'] }; // paths: çağ atlarken seçilen yollar, boşsa çağ atlamaz
const ORDER = ['tools', 'arrows', 'prayer', 'masonry', 'bows', 'lens', 'carts', 'armor', 'dawnfire', 'water', 'cellar', 'storm', 'script', 'gears', 'herbs', 'crane', 'mirror', 'numbers', 'glass', 'brick', 'kiln', 'traps', 'nets', 'medic', 'clean', 'forestry', 'drill', 'condense', 'debate', 'welcome', 'school', 'breeding', 'salt', 'rotation', 'orchard',
  'shadowbane', 'dimstar', 'stonesong', 'ember', 'echo', 'rootpath', 'dreamweave', 'goldvein', 'lockshot', 'pulse', 'powder', 'press', 'starmap', 'militia', 'surgery', 'deepmine', 'glasshouse', 'ritual', 'saddlery', 'seal', 'steam', 'steel', 'assembly', 'flight', 'longlife', 'deepwar', 'deeplight', 'deepmind', 'deepland', 'deeplife'];
/** İcatlar, kararlar, büyü ve inanç: sıradan bir oyuncu gibi. */
function sagaTurn(w) {
  for (const a of [...w.asks]) { const order = { Plan: [0], Pact: [2], Nomads: [1, 0, 2], Road: [0, 1], Help: [0, 1], CampRescue: [0, 1], OldLetter: [0, 1], WhiteStag: [0, 1] }[a.kind] ?? [0]; const i = order.find((k) => w.canAnswer(a, k).ok); if (i !== undefined) w.answerAsk(a.id, i); }
  if (w.lord.trace && w.canTrack().ok) w.track();
  if (w.phase === 'day' && w.clock < 20) {
    if (w.canRaidWarcamp?.().ok) w.raidWarcamp();
    if (w.canRaidCitadel?.().ok) w.raidCitadel();
    const cy = w.cysts?.find((c) => w.canRaidCyst?.(c).ok);
    if (cy) w.raidCyst(cy);
  }
  const has = (t) => w.buildings.some((b) => b.type === t) || w.plans.some((p) => p.type === t), r = w.res;
  if (w.phase === 'day' && w.day > 4 && r.wood > 90 && r.stone > 45) {
    if (!has('workshop')) placeNear(w, 'workshop', C, C, 12, 4); else if (!has('magetower') && r.mana > 60 && w.day > 7) placeNear(w, 'magetower', C, C, 12, 4);
    const i = w.inv.list.find((q) => w.copiesOf(q) < 1); if (i && w.canPlace('device', 0, 0, i.key) && w.buildings.filter((b) => b.type === 'device').length < 4) sagaPut(w, i.key);
  }
  if (w.inventors.length && w.workshop && !w.inv.work && w.canAsk().ok && w.day % 3 === 0) w.askInventor(w.lastLosses ? 'raid' : 'dark');
  if (w.phase !== 'day' && w.faith >= 60) { const e = w.raiders[0]; if (e) w.doDivine('smite', e.x, e.y); }
}
function sagaPut(w, key) { for (let d = 5; d < 12; d++) for (let a = 0; a < 24; a++) { const x = Math.round(C + Math.cos(a * 0.262) * d), y = Math.round(C + Math.sin(a * 0.262) * d); if (w.canPlace('device', x, y, key).ok) return w.place('device', x, y, key); } }
/** Köylülerin o anki yollarına bakar: iki ucu yakın ama yolu çok dolanan yere, birkaç kez görünce, iki tünel ağzı kurar. */
const detours = new WeakMap();
function tunnelTurn(w) {
  if (!w.tunnelFor || w.phase !== 'day' || w.day < 4) return;
  const votes = detours.get(w) ?? detours.set(w, new Map()).get(w), xy = (i) => [i % N, (i / N) | 0];
  for (const v of w.villagers) {
    if (!v.path || v.path.length < 14 || v.inside) continue;
    let best = null, gain = 8; const p = v.path;
    for (let a = 0; a < p.length; a += 2) for (let b = a + 10; b < p.length; b += 2) { const [ax, ay] = xy(p[a]), [bx, by] = xy(p[b]), d = Math.hypot(ax - bx, ay - by), g = b - a - d; if (d <= 9 && d > 2 && g > gain) { gain = g; best = [p[a], p[b]].sort((s, t) => s - t); } }
    if (!best) continue;
    const key = best.map((i) => xy(i).map((c) => c >> 2).join()).join('/'), q = votes.get(key) ?? { n: 0 }; q.n++; q.at = best; votes.set(key, q);
  }
  const r = w.res, all = w.buildings.filter((b) => b.type === 'tunnel'), cost = BUILDINGS.tunnel.cost;
  if (all.length >= 6 || all.some((b) => !b.built) || r.wood < cost.wood * 2 + 30 || r.stone < cost.stone * 2 + 20) return;
  const top = [...votes].filter(([, q]) => q.n >= 6).sort((a, b) => b[1].n - a[1].n)[0]; if (!top) return;
  votes.delete(top[0]);
  const [[ax, ay], [bx, by]] = top[1].at.map(xy); if (!w.dryUnder({ x: ax, y: ay }, { x: bx, y: by })) return;
  const before = new Set(all); if (!placeNear(w, 'tunnel', ax + 0.5, ay + 0.5, 1.5)) return;
  const first = w.buildings.find((b) => b.type === 'tunnel' && !before.has(b));
  placeNear(w, 'tunnel', bx + 0.5, by + 0.5, 1.5) || w.demolish(first.x, first.y); // ikinci ağza yer yoksa ilki de geri alınır
}
export function botTurn(w) {
  C = N / 2;
  if (bot.tunnel) tunnelTurn(w);
  if (bot.saga && w.asks) sagaTurn(w); // eski sürümde bu sistemler yok
  if (w.phase !== 'day') { // kalabalığa ya da köy ateşine yaklaşana yıldırım
    if (w.res.mana < 30) return;
    for (const e of w.enemies) {
      const crowd = w.enemies.filter((o) => Math.hypot(o.x - e.x, o.y - e.y) < 2).length;
      if (crowd >= 3 || Math.hypot(e.x - C, e.y - C) < 4) { w.cast('lightning', e.x, e.y); return; }
    }
    if (w.canLaunchFlare?.().ok && w.enemies.some((e) => e.type === 'shade' && !w.visible(e))) w.launchFlare();
    if (w.canNightAmbush?.().ok) w.nightAmbush();
    return;
  }
  if (bot.water && w.river) for (const b of w.buildings) if (b.type === 'dam' && b.built && b.level >= 50 && w.raiders.filter((e) => { const k = w.damRow(b), s = w.streamAt(Math.floor(e.x), Math.floor(e.y)); return s > k; }).length >= 2) w.releaseDam(b);
  if (bot.boons && w.offer) w.chooseBoon(w.offer[0]);
  if (bot.paths[w.age]) w.advance(bot.paths[w.age]);
  const n = (t) => w.buildings.filter((b) => b.type === t).length, by = (type, t, r = 3) => { const s = bot.hills && w.sights?.find((q) => q.type === type && q.found && Math.hypot(q.x - C, q.y - C) < 18); return s && placeNear(w, t, s.x, s.y, r); };
  if (w.event?.id !== 'trader') w.chooseEvent(0);
  if (bot.hills && w.fogLeft && w.day > 2 && w.clock < 5 && w.day % 2) { let to = null; for (let i = 0; i < N * N; i += 7) if (w.fog[i]) { const d = Math.hypot((i % N) - C, ((i / N) | 0) - C); if (!to || d < to[0]) to = [d, i]; } if (to) w.survey(to[1] % N, (to[1] / N) | 0); }
  if (bot.explore && w.day > 4 && w.villagers.filter((v) => v.guard).length >= 3 && w.clock < 5) { const r = w.ruins.find((k) => w.canExplore(k).ok); if (r) w.explore(r); }
  if (w.buildings.filter((b) => !b.built && w.canReach(w.villagers[0], b)).length > 2) return;
  const pop = w.villagers.length, r = w.res;
  // Malzeme yoksa bekler, yer yoksa başka işe geçer
  const want = (t) => placeNear(w, t, C, C, 18, 4) || Object.entries(BUILDINGS[t].cost).some(([k, v]) => r[k] < v);
  if (bot.tech && n('library')) { const t = ORDER.find((id) => !w.knows(id) && (!w.canResearch(id).locked)); if (t) w.research(t); }
  if (bot.trade && w.canTrade) { // fazlayı sat, taş açığını kapat
    for (const k of ['food', 'fish', 'veg', 'wood', 'bread', 'plank', 'stone']) if (r[k] > w.cap * 0.85 && (k !== 'food' || w.season.id !== 'autumn')) { w.trade(k, false); break; }
    if (r.stone < 30 && r.gold >= w.price('stone').buy) w.trade('stone', true);
    else if (w.meals < pop && r.gold >= w.price('food').buy) w.trade('food', true);
    else if (r.gold > 90) w.hire();
  }
  if (bot.herd && w.day > 5 && n('farm') && n('pen') < Math.ceil(pop / 30) && r.food > 40 && placeNear(w, 'pen', C, C, 14, 4)) return; // sürüyü çobanlar kendileri toplar
  if (bot.water && w.river && w.age >= 1 && w.day > 6 && r.wood > 75 && r.stone > 75) {
    const p = w.river.path, shop = w.buildings.find((b) => b.built && CRAFT[b.type]);
    if (!n('dam')) for (const f of w.river.fords) { const i = p[Math.max(1, f - 4)]; if (placeNear(w, 'dam', (i % N) + 1, ((i / N) | 0) + 1, 6)) return; }
    if (!n('mill') && shop && placeNear(w, 'mill', shop.x + 1, shop.y + 1, 9)) return;
  }
  if (bot.horses && w.day > 6 && !n('stable') && r.food > 40 && r.wood > 80 && placeNear(w, 'stable', C, C, 14, 4)) return;
  if (bot.herd && w.day > 3 && r.food > 50 && w.dogs.length < 4) for (const a of w.wild) if (a.type === 'dog' && !a.mark) w.markWild(a, 'tame');
  if (w.day > (w.atSea ? 1 : 4) && n('dock') < (w.atSea ? 2 : 1) && n('farm') > n('dock') && placeNear(w, 'dock', C, C, 20)) return;
  if (w.atSea && w.age >= 1 && !n('lighthouse') && r.wood >= 55 && r.stone >= 45 && placeNear(w, 'lighthouse', C, C, 24)) return;
  if (w.age >= 1 && n('runestone') < 2 && r.stone >= 45 && r.mana >= 30 && placeNear(w, 'runestone', C, C, 10, 3)) {
    const stones = w.buildings.filter((b) => b.type === 'runestone');
    if (stones.length >= 2 && stones[1].built) w.setRune?.(stones[1], 'aegis');
    return;
  }
  const builtRunes = w.buildings.filter((b) => b.type === 'runestone' && b.built);
  if (builtRunes.length >= 2 && w.runeOf?.(builtRunes[1]) === w.runeOf?.(builtRunes[0])) w.setRune?.(builtRunes[1], 'aegis');
  if (w.age >= 1 && !n('beacon') && (r.iron ?? 0) >= 6 && r.stone >= 50 && r.wood >= 50 && placeNear(w, 'beacon', C, C, 12, 4)) return;
  if (w.morale < 60 && w.canSeasonFest?.().ok && r.food > pop * 3 && r.gold >= 30) w.holdSeasonFest();
  if (w.canHorseRace?.().ok && r.food > pop * 3) w.runHorseRace();
  if (w.canStudySample?.().ok) w.studySample();
  if (w.plague?.strain && w.canBrewTonic?.().ok) w.brewTonic();
  if (w.canGrandTournament?.('archery').ok && r.food > pop * 4 && r.gold >= 40) w.holdGrandTournament('archery');
  if (w.canDiveReef?.().ok && r.food > pop * 3) w.diveReef();
  if (w.canRamStrike?.().ok) w.ramStrike();
  if (w.phase === 'night' && w.raiders.length >= 6) {
    if (w.canDrinkPotion?.('valor').ok && !((w.potions?.valorUntil ?? 0) > w.now)) w.drinkPotion('valor');
    if (w.canDrinkPotion?.('stonehide').ok && !((w.potions?.stoneUntil ?? 0) > w.now)) w.drinkPotion('stonehide');
  }
  if (w.adapt?.active && w.buildings.some((b) => w.canAmmoTower?.(b))) {
    const wantAmmo = w.adapt.active === 'shield' && (r.iron ?? 0) >= 8 ? 'pierce' : w.adapt.active === 'ash' && r.mana >= 30 ? 'frost' : 'std';
    for (const b of w.buildings) if (w.canAmmoTower?.(b) && w.ammoOf(b) !== wantAmmo) w.setTowerAmmo(b, wantAmmo);
  }
  const plots = n('farm') + n('dock') + n('garden') / 2;
  if (plots < Math.ceil(pop / 7)) { const t = n('garden') < n('farm') ? 'garden' : 'farm'; if (placeNear(w, t, C, C, 14, 4) || r.wood < 30) return; }
  const towers = n('archer') + n('ballista') + n('catapult');
  if (bot.defence && towers > 2) { // yeni savunma binaları: saldırı yönünde, kulelerin arasına
    const c = w.cores.find((c) => w.forecast.from.includes(c.id)), a = c && Math.atan2(c.y - C, c.x - C), at = (t, d) => c && placeNear(w, t, C + Math.cos(a) * d, C + Math.sin(a) * d, 4);
    if (w.age >= 2 && r.block >= 20 && r.mana > 90 && n('spark') < 3 && at('spark', 6)) return;
    if (w.age >= 1 && r.mana > 45 && n('frost') < Math.min(5, w.day / 3) && at('frost', 7)) return;
    if (w.age >= 1 && n('lookout') < Math.min(3, w.day / 5) && at('lookout', 6)) return;
    if (r.stone > 60 && n('cauldron') < w.day / 5 && at('cauldron', 8)) return;
    if (n('barracks') && n('banner') < 1) { const b = w.buildings.find((q) => q.type === 'barracks'); if (placeNear(w, 'banner', b.x + 1, b.y + 3, 3)) return; }
    if (r.wood > 120 && n('moat') < Math.min(12, w.day) && at('moat', 9)) return;
  }
  if (towers < 1 + w.day * 1.3 || (r.wood > w.cap * 0.8 && r.stone > w.cap * 0.5 && towers < w.day * 3)) {
    const from = w.cores.filter((c) => w.forecast.from.includes(c.id)); if (!from.length) return; // zaferden sonra sakin gün
    const c = from[towers % from.length], a = Math.atan2(c.y - C, c.x - C);
    const type = towers % 4 === 3 && (r.stone >= 55 || w.day > 3) ? 'ballista' : 'archer', x = C + Math.cos(a) * 6, y = C + Math.sin(a) * 6;
    const top = bot.hills && w.places?.find((p) => p.kind === 'hill' && Math.hypot(p.x - C, p.y - C) < 17 && Math.cos(Math.atan2(p.y - C, p.x - C) - a) > 0.6);
    if (top && towers % 3 === 1 && w.buildings.filter((b) => w.highGround(b.type, b.x, b.y)).length < 6 && placeNear(w, type, top.x, top.y, 3)) return; // tepeye kule
    if (placeNear(w, type, x, y, 5) || Object.entries(BUILDINGS[type].cost).some(([k, v]) => r[k] < v)) return; // malzeme bekle
    if (placeNear(w, type, x, y, 10)) return; // yakında yer kalmadı
  }
  if (bot.barracks && n('barracks') < Math.min(3, Math.floor(w.day / 3)) && want('barracks')) return;
  if ((!n('shrine') || (n('shrine') < 2 && w.day > 5)) && want('shrine')) return;
  if (bot.tech && !n('library') && w.day > 2 && want('library')) return;
  if (w.day >= 4 && r.mana >= 25 && n('light') < 40) {
    // Köye en yakın canlı çekirdeğe doğru ışık zinciri
    const L = w.buildings.filter((b) => b.type === 'light' && b.built), core = w.cores.filter((c) => c.hp > 0)
      .map((c) => ({ c, d: Math.min(Math.hypot(c.x - C, c.y - C) - 3, ...L.map((l) => Math.hypot(l.x - c.x, l.y - c.y))) })).sort((a, b) => a.d - b.d)[0];
    if (core?.d > 5.5) {
      const l = L.sort((a, b) => Math.hypot(a.x - core.c.x, a.y - core.c.y) - Math.hypot(b.x - core.c.x, b.y - core.c.y))[0];
      const o = l && Math.hypot(l.x - core.c.x, l.y - core.c.y) <= core.d + 0.1 ? l : { x: C, y: C };
      const a = Math.atan2(core.c.y - o.y, core.c.x - o.x);
      placeNear(w, 'light', o.x + Math.cos(a) * 5, o.y + Math.sin(a) * 5, 4);
      if (n('light') % 2 === 0) placeNear(w, 'archer', o.x + Math.cos(a) * 3, o.y + Math.sin(a) * 3, 3);
    }
  }
  if (bot.trade && !n('market') && w.day > 5 && r.wood >= 100 && r.stone >= 25 && placeNear(w, 'market', C, C, 14, 4)) return;
  if (!n('infirmary') && (w.villagers.some((v) => v.sick) || w.day > 8) && by('spring', 'infirmary', 4)) return;
  if (!n('infirmary') && (w.villagers.some((v) => v.sick) || w.day > 8) && placeNear(w, 'infirmary', C, C, 14, 4)) return;
  if (!n('graveyard') && w.graves.length > 2 && placeNear(w, 'graveyard', C, C, 16, 6)) return;
  if (w.housing <= pop && want('house')) return;
  // Atölye: yalnızca malzeme rahatken, inşaat sırasını bekletmeden
  if (bot.craft && w.day > 7 && r.wood >= 120 && r.stone >= 30) { const t = ['sawmill', 'mason', ...(n('garden') ? ['kitchen'] : []), ...(n('dock') ? ['smokehouse'] : []), ...(w.meals < pop * 5 ? ['bakery'] : [])].find((t) => !n(t)); if (t === 'mason' && by('iron', t, 6)) return; if (t && placeNear(w, t, C, C, 14, 4)) return; }
  if (bot.craft && r.plank >= 35 && r.block >= 30 && n('catapult') < 4) { const c = w.cores.find((c) => w.forecast.from.includes(c.id)), a = c && Math.atan2(c.y - C, c.x - C); if (c && placeNear(w, 'catapult', C + Math.cos(a) * 6, C + Math.sin(a) * 6, 7)) return; }
  if (w.techGate) for (const [t, most] of [['cannon', 4], ['observatory', 1], ['engine', 1], ['greenhouse', 2], ['balloon', 2]]) if (n(t) < most && !w.techGate(BUILDINGS[t]) && Object.entries(BUILDINGS[t].cost).every(([k, v]) => r[k] >= v) && placeNear(w, t, C, C, 12, 4)) return; // buluşla açılanlar
  if (w.halls && !n('tavern') && w.day > 5 && r.wood > 110 && r.stone > 30 && placeNear(w, 'tavern', C, C, 12, 3)) return;
  if (bot.mats && !n('claypit') && w.day > 4 && placeNear(w, 'claypit', C, C, 18, 4)) return;
  if (n('storage') < 2 && w.day > 3 && want('storage')) return;
  if (bot.levels) {
    const from = w.cores.filter((c) => w.forecast.from.includes(c.id)); if (!from.length) return; // zaferden sonra sakin gün
    if (w.day > 3 && n('trap') < Math.min(6, w.day / 2) && from.length) { const c = from[n('trap') % from.length], a = Math.atan2(c.y - C, c.x - C); if (placeNear(w, 'trap', C + Math.cos(a) * 9, C + Math.sin(a) * 9, 3)) return; }
    if (r.wood > w.cap * 0.55 && !w.buildings.some((b) => b.up !== undefined)) { const b = ['archer', 'ballista', 'shrine', 'barracks', 'light', 'farm', 'house', 'storage', 'library'].flatMap((t) => w.buildings.filter((b) => b.type === t)).find((b) => w.canUpgrade(b).ok); if (b) w.upgrade(b); }
  }
}
export function play(seed, days, turn = botTurn, level = 'normal', map = 'valley', size = 64) {
  const w = new World(seed, level, map, null, size), log = [];
  let t = 0, day = 1;
  while (!w.over && w.day <= days) {
    w.step();
    if (++t % 20 === 0) turn?.(w);
    if (w.day !== day) { day = w.day; log.push(`g${day - 1} nüfus${w.villagers.length} od${w.res.wood | 0} taş${w.res.stone | 0} ye${w.res.food | 0} ma${w.res.mana | 0} mor${w.morale} kar${w.corruptCount} öldü${w.report.lost.length} yık${w.report.destroyed.length} kesti${w.report.killed} çek${w.cores.map((c) => c.hp | 0)}`); }
  }
  return { w, log };
}
if (process.argv[1]?.endsWith('bot.js')) {
  const days = Number(process.argv[2] ?? 12), games = Number(process.argv[3] ?? 3), first = Number(process.argv[4] ?? 1);
  // 5. değişken: kislasiz | teknolojisiz | malzemeli | hepsi, 6.: zorluk (easy, normal, hard, nightmare), 7.: harita (valley, coast, islands, highland), 8.: boyut (small, large, huge)
  bot.barracks = process.argv[5] !== 'kislasiz';
  bot.tech = process.argv[5] !== 'teknolojisiz';
  bot.explore = process.argv[5] !== 'kesifsiz';
  bot.levels = process.argv[5] !== 'seviyesiz';
  bot.trade = process.argv[5] !== 'ticaretsiz';
  bot.craft = process.argv[5] !== 'zanaatsiz';
  bot.herd = process.argv[5] !== 'agilsiz';
  if (process.argv[5] === 'cagsiz') bot.paths = [];
  bot.mats = process.argv[5] === 'malzemeli';
  bot.horses = process.argv[5] !== 'atsiz'; bot.boons = process.argv[5] !== 'nimetsiz'; bot.water = process.argv[5] !== 'susuz'; bot.hills = process.argv[5] !== 'tepesiz';
  bot.defence = process.argv[5] !== 'eskisavunma'; bot.saga = process.argv[5] !== 'destansiz'; bot.tunnel = process.argv[5] !== 'tunelsiz';
  for (let s = first; s < first + games; s++) {
    const t0 = performance.now(), { w, log } = play(s, days, botTurn, process.argv[6], process.argv[7], SIZES[process.argv[8] ?? 'small'].n);
    if (games <= 3) console.log(log.join('\n'));
    console.log(`tohum ${s}: gün ${w.day}`, w.over ?? 'sürüyor', `${process.argv[5] ?? 'hepsi'} ${w.difficulty} tek${w.tech.done.length} kalıntı${w.ruins.length} seviye${w.buildings.reduce((s, b) => s + b.lv - 1, 0)} ${(performance.now() - t0) | 0}ms`);
  }
}
