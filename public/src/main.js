import { circleUi } from './circle_ui.js';
import { banner } from './banner.js';
import { World, DT } from './sim/world.js';
import { Net } from './net.js';
import { coopUi } from './coop_ui.js';
import { TRIBE, TRIBES, NIGHT, HEARTH, GRAINS, GRAIN, BLOOMS, BLOOM, SIGHTS, BLOCK, HILL, DAM, RIVER, BOONS, RIDE, COATS, STABLE_USE, REBUILD, AIMS, AGES, AGE, PATHS, ALLIES, ALLY, N, BUILDINGS, SPELLS, ENEMIES, JOB_KINDS, TIME, VILLAGER, TECHS, BRANCHES, DIFFICULTY, RANKS, TRADES, EVENTS, RUINS, SCOUT, LEVELS, WARDEN, LAYERS, RAW, REFINED, CRAFT, KEEPS, MAPS, SEASONS, SEASON_DAYS, LOT, PRICES, SHIP, TAX, SERVICE, FOODS, GROUPS, RATIONS, TABLE, ANIMALS, HERD, WILD, DOGS, DOG, GENES, SIZES, IDEA, DEEDS, GRAVES, BLOODS, GENE_USE, EVOLVING, MATERIALS, RECIPES, TRAITS, GOODS, HIDDEN, JOURNEY, FAMILY, GRASS, FOREST, STONE } from './sim/data.js';
import { featBox, featNext, featStamp } from './featview.js';
import { breedStamp, dogBox, flockBox, studBox, seedBox, wildLine } from './breedview.js';
import { gene, shows, carries, blood, appetite } from './sim/genes.js';
import { villagerSprite, childSprite, lookOf } from './people.js';
import { genitive } from './sim/ideas.js';
import { matOf, recipeOf, costOf as buildCost } from './sim/build.js';
import { Guide, TIPS, TOPICS } from './guide.js';
import { Renderer } from './render.js';
import { useGPU } from './gl.js';
import { gainsOf } from './gains.js';
import { sagaUi } from './saga_ui.js';
import { cityUi } from './city_ui.js';
import { CITY_BUILDINGS, ZONES, DEGREES, PIT, STRATA } from './sim/data.js';
import { techUi } from './tech_ui.js';
import { roomUi } from './room.js';
import { insideUi, hasInside } from './inside.js';
import { mineUi, hasFloor } from './mine_ui.js';
import { ROUTE, VEHICLES, VOYAGES } from './sim/data.js';
import { RUNES } from './sim/runes.js';
import { OPTIC_DIRS } from './sim/optics.js';
import { ADAPT, MUTATIONS } from './sim/adapt.js';
import { OUTPOST, OUTPOST_ROLES } from './sim/outposts.js';
import { SOIL_MODES } from './sim/soil.js';
import { ALCHEMY, FORBIDDEN } from './sim/alchemy.js';
import { AMMO_KINDS, FORTIFY } from './sim/fortify.js';
import { CONTRACT_GOODS } from './sim/finance.js';
import { ARCHAEOLOGY, WINGS } from './sim/archaeology.js';
import { AIR_MODES } from './sim/airships.js';
import { TERRACE } from './sim/terrace.js';
import { DIPLO2 } from './sim/diplomacy2.js';
import { ARTISAN, LENS_TARGETS } from './sim/artisan.js';
import { BELL_MODES } from './sim/bells.js';
import { BOTANY_MODES } from './sim/botany.js';
import { SIEGECRAFT } from './sim/siegecraft.js';
import { MEGAPROJECTS } from './sim/megaprojects.js';
import { POTIONS } from './sim/potions.js';
import { MORTAR_SHELLS } from './sim/mortar.js';
import { CLOCK_MODES, CLOCKWORK } from './sim/clockwork.js';
import { ARCHIVE, ARCHIVE_EDICTS } from './sim/archive.js';
import { SALTWORKS } from './sim/saltworks.js';
import { AUTOHUB_MODES } from './sim/autohub.js';
import { PROBE_MISSIONS, STARPORT } from './sim/starport.js';
import { GUARD_STANCES, DRILLS } from './sim/drills.js';
import { CARAVAN_TIERS, GUILDHALL } from './sim/guildhall.js';
import { HEIRLOOMS, LEGACY_MAX_DAY } from './sim/legacy.js';
import { MEMORIAL } from './sim/memorial.js';
import { NOMADCAMP } from './sim/nomadcamp.js';
import { FORGECRAFT } from './sim/forgecraft.js';
import { CULTURE } from './sim/culture.js';
import { DEVOTION } from './sim/devotion.js';
import { INVENT2 } from './sim/invent2.js';
import { WONDER_MIRACLES } from './sim/wonder2.js';
import { HUSBANDRY } from './sim/husbandry.js';
import { realmUi } from './realm_ui.js';
import { moveUi } from './move_ui.js';
import { delveUi } from './delve_ui.js';
import { WINTERPREP } from './sim/winterprep.js';
import { CONGRESS } from './sim/congress.js';
import { WARTIME } from './sim/wartime.js';
import { ACHIEVEMENTS } from './sim/achievements.js';
import { GRID, SOURCE, MACHINE, TUNNEL, WONDER, WONDERS, EXTRA, LODES, USES, HERBS, STORE, TOOLS, GROVE_KINDS, BEES, PUSH, MAGIC, DIVINE, THEMES, ENGINE, MERCHANT } from './sim/data.js';
import { rectDist } from './sim/path.js';
import { icon, symbol } from './sprites.js';
import { Sound } from './audio.js';
import { Notices } from './notices.js';
import { BAR, HOME, SHELF, WAS, shelfOf, tabOpen } from './bar.js';
import { pager } from './pages.js';
import { trialsUi } from './trials_ui.js';
import { ledgerBox, watchMessage } from './ledger_ui.js';
import { blueprintBar } from './blueprint_ui.js';

const $ = (id) => document.getElementById(id);
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text !== undefined) e.textContent = text; return e; };
const resName = (k) => (k === 'faith' ? 'İnanç' : RES[k][0]), have = (k) => (k === 'faith' ? world.faith : world.res[k]);
const SYMS = { power: 'Enerji', pop: 'Nüfus', mood: 'Moral', lore: 'Bilim', faith: 'İnanç', light: 'Işık', haul: 'Depo', defence: 'Savunma', threat: 'Hasar', gear: 'İş gücü', coin: 'Akçe', goods: 'Mallar', event: 'Olay', dark: 'Karanlık' };
const SAVE_KEY = 'koyatesi.save';
const RES = { wood: ['Odun'], stone: ['Taş'], clay: ['Kil'], food: ['Tahıl'], fish: ['Balık'], veg: ['Sebze'], fruit: ['Meyve'], milk: ['Süt'], egg: ['Yumurta'], meat: ['Et'], mana: ['Mana'], plank: ['Tahta'], block: ['Kesme taş'], bread: ['Ekmek'], stew: ['Yahni'], smoked: ['Tütsülü balık'], jerky: ['Kurutulmuş et'], dried: ['Kuru sebze'], wool: ['Yün'], gold: ['Altın'], ore: ['Cevher'], coal: ['Kömür'], salt: ['Tuz'], gem: ['Mücevher'], honey: ['Bal'], herb: ['Şifalı ot'], iron: ['Demir'], cloth: ['Kumaş'], copper: ['Bakır'], sulfur: ['Kükürt'], oil: ['Petrol'], quartz: ['Kuvars'], steel: ['Çelik'] };
const JOB_NAMES = { build: 'İnşaat', food: 'Yemek', wood: 'Odun', stone: 'Taş', mana: 'Mana', lore: 'Araştırma', craft: 'Zanaat', heal: 'Şifa', herd: 'Hayvan', store: 'Depo' };
const JOB_DOING = { build: 'İnşa ediyor', food: 'Yemek topluyor', wood: 'Ağaç kesiyor', stone: 'Taş kırıyor', mana: 'Dua ediyor', lore: 'Araştırıyor', craft: 'Atölyede çalışıyor', heal: 'Hastalara bakıyor', invent: 'İcat üstünde çalışıyor', scout: 'Keşifte', barter: 'Alışverişte' };
const TRADE_DOING = { fisher: 'Balık tutuyor', gardener: 'Bahçeyle uğraşıyor', food: 'Tarlada çalışıyor', herder: 'Hayvanlara bakıyor', hunter: 'Avlanıyor' };
const doingOf = (j) => (j.cyst ? 'Karanlık çıbanı temizliyor' : j.act === 'cook' ? 'Ortak aşı pişiriyor' : j.act === 'care' ? 'Çocuklara bakıyor' : j.act === 'jug' ? (j.full ? 'Su küpüne su getiriyor' : 'Kovalarla suya gidiyor') : j.act === 'water' ? (j.full ? 'Tarlaya su taşıyor' : 'Kovayla suya gidiyor') : j.kind === 'store' ? { move: 'Depolar arasında mal taşıyor', tidy: 'Depoyu düzenliyor', count: 'Malları sayıyor', rats: 'Fare kovalıyor' }[j.act] : j.haul ? 'Esere malzeme taşıyor' : j.drop ? 'Şantiyeye malzeme taşıyor' : j.kind === 'invent' ? JOB_DOING.invent : j.kind === 'lore' && !world.tech.active ? 'Fikir arıyor' : j.act === 'tame' ? 'Evcilleştiriyor' : PIT.types.includes(world.byId.get(j.id)?.type) ? 'Madende kazıyor' : world.byId.get(j.id)?.type === 'herbalist' ? 'Ot topluyor' : j.act === 'plant' ? 'Fidan dikiyor' : j.act === 'pick' ? 'Meyve topluyor' : j.kind === 'stone' && j.id ? 'Kil çıkarıyor' : j.kind === 'build' && world.byId.get(j.id)?.fire > 0 ? 'Yangın söndürüyor' : TRADE_DOING[world.tradeOf(j)] ?? JOB_DOING[j.kind]);

const canvas = $('game'), view = { tool: null, hover: null, selected: null, layer: null, planning: false, roofs: false };
const r = new Renderer(canvas, $('minimap'), !/[?&]cizim=2d/.test(location.search)), sound = new Sound();
r.onFx = (e) => { // uzaktaki ve ekran dışındaki sesler kısılır
  if (e.x === undefined) return sound.play(e.type);
  const dx = (e.x - r.cam.x) / (innerWidth / r.px / 2), dy = (e.y - r.cam.y) / (innerHeight / r.px / 2);
  sound.play(e.shop ?? e.type, { gain: Math.max(0, 1 - Math.max(0, Math.hypot(dx, dy) - 0.5)) * Math.min(1, 0.45 + r.cam.zoom * 0.2), pan: Math.max(-0.8, Math.min(0.8, dx * 0.7)) });
};
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => sound.init(), { capture: true });
addEventListener('click', (e) => { if (e.target.closest?.('button')) sound.play('click'); });
// Rehberin oyuna uzanan eli
const ctx = {
  get world() { return world; }, get cam() { return r.cam; }, get speed() { return speed; }, get screen() { return !$('techs').hidden; }, view,
  pick: (id) => pickBuild(id), tab: (t) => openTechs(t), start: () => setSpeed(1), look: (x, y) => look(x, y), food: () => { world.assign(null, 'priority', { ...world.priority, food: 3 }); buildJobs(); },
};
const guide = new Guide($('guide'), ctx);
const pages = pager('#techCard, #card, .folkbox, #info, #spot, #grid, #report, #asks, #event, #larder, #left > section, #room > .panel, #room .talk'); // sığmayan kutular kayar
let world, speed = 1, lastSpeed = 1, playing = false, acc = 0, last = performance.now(), seenDay = 0;

// ---------- kayıt ----------
const store = {
  get() { try { return localStorage.getItem(SAVE_KEY); } catch { return null; } },
  set(v) { try { localStorage.setItem(SAVE_KEY, v); return true; } catch { return false; } },
  clear() { try { localStorage.removeItem(SAVE_KEY); } catch { /* depolama kapalı */ } },
};
let testing = false; // #dev ile açılan deneme dünyası oyuncunun kaydına yazılmaz
function save(loud) {
  if (!playing || world.over || testing || net.guest) return true; // konuğun kaydına ev sahibinin köyü yazılmaz
  const ok = trials.active ? trials.save(world) : store.set(world.save());
  if (loud) message(ok ? 'Oyun kaydedildi.' : 'Kaydedilemedi: tarayıcı depolamaya izin vermiyor.', ok ? 'good' : 'critical');
  return ok;
}

/** remote: köy ev sahibinden geldi. */
function start(w, remote) {
  if (!remote && net.guest) net.leave(true); else if (net.host) w = net.share(w); // yeni köy odadakilere de gider
  room.close(); world = w; w.focus(); seenDay = w.day; playing = true; acc = 0;
  view.selected = null; view.spot = null; $('spot').hidden = $('grid').hidden = true; setTool(null); setLayer(null); setPlanning(false);
  seenPhase = w.phase; w.fx.length = 0; sound.mood(w.phase, raiders());
  r.reset(w);
  notices.clear(); rows.clear(); $('messages').replaceChildren(); eventList(); $('report').hidden = true;
  $('overlay').hidden = true; $('techs').hidden = true; $('larder').hidden = true;
  applySpeed(remote ? net.pace : 1); net.speed(1); guide.stop();
  const shut = barShut; setTab('fav'); shutBar(shut); buildJobs(); refresh(); if (!trials.active) toldMoved();
}

// ---------- menü ----------
function card(title, lead, body, actions, scene) {
  const c = $('card');
  c.classList.remove('wide');
  c.replaceChildren(el('h1', '', title), el('p', 'lead', lead));
  if (scene) c.prepend(banner(scene));
  if (body) c.append(body);
  const a = el('div', 'actions');
  actions.forEach(([text, fn], i) => { const b = el('button', i ? '' : 'on', text); b.onclick = fn; a.append(b); });
  c.append(a);
  $('overlay').hidden = false;
  a.firstChild.focus({ preventScroll: true }); c.scrollTop = 0; pages.reset('card'); pages.tick();
}
const LEVEL_KEY = 'koyatesi.zorluk', MAP_KEY = 'koyatesi.harita', SIZE_KEY = 'koyatesi.boyut4';
/** Harita önizlemesi: seçilince tam bu harita oynanır. */
function preview(w) {
  const { n: N, pix } = w, c = el('canvas'), img = new ImageData(pix, N, N); c.width = c.height = N; const g = c.getContext('2d'); g.putImageData(img, 0, 0); const s = Math.max(4, N / 40); g.fillStyle = '#ffb14a'; g.fillRect((N - s) / 2, (N - s) / 2, s, s); return c;
}
/** Haritaları ayrı bir iş parçacığında kurar: büyük haritada ekran donmaz. */
let mapWork = null, mapAsk = 0;
function drawMap(seed, map, n, done, trail) {
  mapWork ??= new Worker(new URL('./mapwork.js', import.meta.url), { type: 'module' }); const ask = ++mapAsk;
  mapWork.onmessage = (e) => { if (e.data.ask === ask) done(e.data); }; mapWork.onerror = () => { closeMaps(); done(null); }; mapWork.postMessage({ seed, map, n, ask, trail });
}
function closeMaps() { mapWork?.terminate(); mapWork = null; }
/** Yeni oyun: önce zorluk seçilir. party: göç kafilesi. */
function newGame(party) {
  party = party?.folk ? party : null;
  let last = 'normal';
  try { last = localStorage.getItem(LEVEL_KEY) ?? 'easy'; } catch { /* depolama kapalı */ }
  let map = 'valley', size = 'world', seeds = {}, turn = 0;
  try { const s = localStorage.getItem(SIZE_KEY); if (SIZES[s]?.n >= 192) size = s; } catch { /* depolama kapalı */ }
  try { const m = localStorage.getItem(MAP_KEY); if (MAPS[m]) map = m; } catch { /* depolama kapalı */ }
  const maps = el('div', 'maps'), about = el('p', 'dim');
  const pick = (id) => { map = id; about.textContent = MAPS[id].desc; for (const b of maps.children) { b.classList.toggle('on', b.dataset.id === id); b.setAttribute('aria-pressed', b.dataset.id === id); } };
  const roll = () => {
    const mine = ++turn, jobs = [];
    maps.replaceChildren(...Object.entries(MAPS).map(([id, d]) => {
      seeds[id] = (Math.random() * 1e9) | 0;
      const b = el('button', 'mapcard loading'); b.dataset.id = id;
      const slot = el('canvas'), n = SIZES[size].n; slot.width = slot.height = 256; b.append(slot, el('span', '', d.name));
      const job = () => drawMap(seeds[id], id, n, (d) => { if (mine === turn && d) { slot.replaceWith(preview(d)); b.classList.remove('loading'); } next(); });
      if (id === map) jobs.unshift(job); else jobs.push(job);
      b.onclick = () => pick(id);
      return b;
    }));
    const next = () => { if (mine !== turn || !maps.isConnected) return; jobs.shift()?.(); };
    setTimeout(next, 30);
    pick(map);
  };
  const sizes = el('div', 'sizes');
  const resize = (id) => { size = id; for (const b of sizes.children) { b.classList.toggle('on', b.dataset.id === id); b.setAttribute('aria-pressed', b.dataset.id === id); } roll(); };
  for (const [id, d] of Object.entries(SIZES).filter(([, q]) => q.n >= 192).reverse()) { // küçükler yalnız eski kayıtlar ve testler için durur
    const b = el('button'); b.dataset.id = id;
    b.append(el('strong', '', `${d.name} (${d.n}×${d.n})`), el('span', '', d.desc)); b.onclick = () => resize(id); sizes.append(b);
  }
  resize(size);
  let level = DIFFICULTY[last] ? last : 'normal';
  const list = el('div', 'levels');
  const pickLevel = (id) => {
    level = id;
    for (const o of list.children) {
      const on = o.dataset.id === id;
      o.classList.toggle('on', on);
      o.setAttribute('aria-pressed', on);
    }
  };
  for (const [id, d] of Object.entries(DIFFICULTY)) {
    const b = el('button', 'level');
    b.dataset.id = id;
    b.append(el('strong', '', d.name), el('span', '', d.desc));
    b.onclick = () => pickLevel(id);
    list.append(b);
  }
  pickLevel(level);
  const begin = () => {
    try { localStorage.setItem(LEVEL_KEY, level); localStorage.setItem(MAP_KEY, map); localStorage.setItem(SIZE_KEY, size); } catch { /* depolama kapalı */ }
    turn++; closeMaps(); for (const o of list.children) o.disabled = true; about.textContent = 'Harita kuruluyor…';
    setTimeout(() => { start(new World(seeds[map], level, map, party, SIZES[size].n)); caravanStore(null); save(); if (!party && !guide.finished) { guide.begin(0); setSpeed(0); } }, 40);
  };
  const risk = (playing && !world.over) || store.get();
  const body = el('div'), again = el('button', 'reroll', 'Başka haritalar üret');
  again.onclick = roll;
  body.append(sizes, maps, about, again, el('h2', '', 'Zorluk'), list);
  if (party) card(`${party.journey}. göç`, `${party.folk.map((v) => v.name).join(', ')} yola çıktı. Her göçte karanlık %${JOURNEY.attack * 100} daha kalabalık saldırır.`, body, [['Oyunu başlat', begin], ['Ana menü', menu]]);
  else card('Yeni oyun', risk ? 'Normal serbest oyun (yol seçmek gerekmez). Başlatırsan kayıtlı köyünün yerine geçer.' : 'Normal serbest oyun (yol seçmek gerekmez). Aşağıdan harita ve zorluk seçip hemen başla.', body, [['Oyunu başlat', begin], ['Geri', menu]]);
  $('card').classList.add('wide');
}
/** Yardım: o an yapılacaklar ve konular. */
function help(topic = 0) {
  if (playing) setSpeed(0);
  const box = el('div'), todo = playing && !world.over ? TIPS.filter((t) => t.when(world)).slice(0, 4) : [], back = () => { $('overlay').hidden = true; setSpeed(lastSpeed || 1); };
  if (playing && !world.over) {
    box.append(el('h2', '', 'Şimdi ne yapmalıyım?'));
    const list = el('div', 'todo');
    for (const t of todo) { const d = el('div'), w = el('div'); w.append(el('strong', '', t.title), el('p', '', t.text)); d.append(w); if (t.act) { const b = el('button', '', t.act[0]); b.onclick = () => { back(); t.act[1](ctx); refresh(); }; d.append(b); } list.append(d); }
    const g = world.ageGoals().find((q) => !q.done);
    if (!todo.length) { const d = el('div'), w = el('div'); w.append(el('strong', '', 'Köyün iyi durumda'), el('p', '', g ? `Sıradaki hedefin: ${g.text} (${g.now}/${g.need}).` : 'Işık kulelerini çekirdeklere doğru uzat.')); d.append(w); if (g) { const b = el('button', '', 'Göster'); b.onclick = () => { back(); goalGo(g.go); }; d.append(b); } list.append(d); }
    box.append(list);
  }
  const tabs = el('div', 'screens'), ul = el('ul');
  const show = (i) => { [...tabs.children].forEach((b, j) => { b.classList.toggle('on', i === j); }); ul.replaceChildren(...TOPICS[i][1].map((t) => el('li', '', t))); };
  TOPICS.forEach(([name], i) => { const b = el('button', '', name); b.onclick = () => show(i); tabs.append(b); });
  box.append(el('h2', '', 'Nasıl oynanır?'), tabs, ul); show(topic);
  const actions = playing && !world.over ? [['Oyuna dön', back]] : [];
  if (actions.length && !trials.active) actions.push(['Rehberi baştan başlat', () => { back(); guide.forget(); guide.begin(0); }]);
  card('Yardım', 'Merak ettiğin konuya tıkla.', box, [...actions, ['Ana menü', menu]]); $('card').classList.add('wide');
}
/** İlk kez oynayan için: seçim ekranı olmadan geniş ve kolay bir vadi. */
function learn() { start(new World((Math.random() * 1e9) | 0, 'easy', 'valley', null, SIZES.epic.n)); save(); guide.begin(0); setSpeed(0); }
function menu() {
  if (playing) setSpeed(0);
  closeMaps();
  const actions = [], saved = store.get();
  if (net.guest) return card('Köy Ateşi', `${world.day}. gün. ${net.hostName()} kişisinin köyündesin.`, null, [['Oyuna dön', () => { $('overlay').hidden = true; }], ['Birlikte oynayanlar', netUi.open], ['Yardım', () => help()], ['Odadan ayrıl', () => net.leave()]]), void $('card').append(settings());
  if (playing && !world.over) actions.push(['Oyuna dön', () => { $('overlay').hidden = true; setSpeed(lastSpeed || 1); }], ['Kaydet', () => { save(true); $('overlay').hidden = true; setSpeed(lastSpeed || 1); }]);
  if (trials.active) {
    actions.push(['Kaydet ve ayrıl', trials.suspend], ['Yardım', () => help()]);
    card(trials.active.name, trials.active.hint, null, actions);
    $('card').append(settings());
    return;
  }
  if (saved && !playing) actions.push(['Devam et', () => {
    try { start(World.load(saved)); guide.resume(); } catch (e) { console.error(e); playing = false; message('Kayıt okunamadı. Silinmedi, sayfayı yenileyip yeniden dene.', 'critical'); }
  }]);
  if (!saved && !playing && !guide.finished) actions.push(['Öğrenerek başla', learn]);
  const party = caravanStore();
  if (party && !(playing && !world.over)) actions.push(['Göçe devam et', () => newGame(party)]);
  if (saved || (playing && !world.over)) actions.push(['Kaydı dosyaya indir', exportSave]);
  actions.push(['Kayıt dosyası aç', importSave]);
  actions.push(['Birlikte oyna', netUi.open], ['Yeni oyun · Serbest', newGame], ['Ocak Yolları · Kısa senaryolar', trials.list], ['Yardım', () => help()]);
  const set = el('details'), sum = el('summary', '', 'Ayarlar'); sum.append(...Object.keys(LANGS).map(flag)); set.append(sum, settings()); set.open = playing;
  card('Köy Ateşi', playing && !world.over ? `${world.day}. gün, ${world.level.name} zorluk.` : 'Gündüz köyünü büyüt. Gece karanlıktan gelenlere dayan. Sonra toprağı geri al.', null, actions, 'night');
  $('card').append(el('p', 'dim', 'Normal tam oyun için Yeni oyun · Serbest seç; Ocak Yolları isteğe bağlı 1–3 gecelik kısa görevlerdir.'), set);
}
/** Köyü başka bilgisayara taşımak için kayıt dosyası. */
function exportSave() {
  save(); const text = playing && !world.over && !testing ? world.save() : store.get(); if (!text) return message('İndirilecek kayıt yok.', 'warning');
  const a = el('a'), url = URL.createObjectURL(new Blob([text], { type: 'application/json' })); a.href = url; a.download = `koy-atesi-${JSON.parse(text).day}-gun.json`; a.click(); setTimeout(() => URL.revokeObjectURL(url), 2000);
}
function importSave() {
  const i = el('input'); i.type = 'file'; i.accept = '.json,application/json';
  i.onchange = async () => {
    const f = i.files[0]; if (!f) return; let text, w; try { text = await f.text(); w = World.load(text); if (!(w.day > 0)) throw new Error('gün yok'); } catch (e) { console.error(e); return message('Bu dosya bir Köy Ateşi kaydı değil.', 'critical'); }
    const go = () => { start(w); save(); guide.resume(); message(`${w.day}. günden devam ediyorsun.`, 'good'); };
    if (store.get() || playing) card('Kayıt dosyasını aç', `Dosyadaki köy ${w.day}. günde. Açarsan bu bilgisayardaki kayıtlı köyün yerine geçer.`, null, [['Aç', go], ['Vazgeç', menu]], 'night'); else go();
  };
  i.click();
}
// ---------- ayarlar ----------
const LOOK_KEY = 'koyatesi.gorunum', looks = { text: 1, color: 90, night: 30, calm: r.calm };
try { Object.assign(looks, JSON.parse(localStorage.getItem(LOOK_KEY))); } catch { /* bozuk ya da kapalı */ }
function applyLooks() {
  document.documentElement.style.setProperty('--fs', looks.text); document.body.classList.toggle('calm', looks.calm);
  canvas.style.filter = looks.color === 100 ? '' : `saturate(${looks.color}%)`; r.gloom = 1 - looks.night / 200; r.calm = looks.calm;
  try { localStorage.setItem(LOOK_KEY, JSON.stringify(looks)); } catch { /* depolama kapalı */ }
}
applyLooks();
// Dil: İngilizce kopya /en/ altındadır (ceviri/). Seçim saklanır, index.html açılışta ona bakar.
const LANG = 'tr', LANG_KEY = 'koyatesi.dil', BACK_KEY = 'koyatesi.surdur', LANGS = { tr: 'Türkçe', en: 'English' };
function flag(id) { const i = el('img', 'flag'); i.src = `bayrak/${id}.svg`; i.alt = ''; return i; }
/** Köyü kaydeder, öbür dili açar; oyun orada aynı hızla sürer. */
function setLang(id) {
  if (id === LANG) return;
  if (!save()) return message('Kaydedilemedi: tarayıcı depolamaya izin vermiyor.', 'critical');
  try { localStorage.setItem(LANG_KEY, id); if (playing && !world.over && !testing) sessionStorage.setItem(BACK_KEY, trials.active ? `ocak/${trials.active.id}/${lastSpeed}` : String(lastSpeed || 1)); } catch { /* depolama kapalı */ }
  location.replace(`${LANG === 'en' ? '../' : './'}${id === 'en' ? 'en/' : ''}`); // replace: Geri tuşu eski köyü açıp kaydın üstüne yazmasın
}
function langs() {
  const box = el('div', 'langs'); box.setAttribute('role', 'group'); box.setAttribute('aria-label', 'Dil'); box.append(el('span', '', 'Dil'));
  for (const [id, name] of Object.entries(LANGS)) { const b = el('button', id === LANG ? 'on' : ''); b.lang = id; b.setAttribute('aria-pressed', id === LANG); b.append(flag(id), name); b.onclick = () => setLang(id); box.append(b); }
  return box;
}
/** Dil değişince menüde beklemeden kaldığı yerden sürer. */
function comeBack() {
  let v = null; try { v = sessionStorage.getItem(BACK_KEY); sessionStorage.removeItem(BACK_KEY); } catch { /* depolama kapalı */ }
  if (v?.startsWith('ocak/')) {
    const [, id, speed] = v.split('/');
    trials.resumeById(id);
    if (trials.active) setSpeed(Number(speed) || 1);
    return;
  }
  if (v && store.get()) try { start(World.load(store.get())); guide.resume(); setSpeed(Number(v) || 1); } catch (e) { console.error(e); playing = false; menu(); }
}
function settings() {
  const box = el('div', 'settings'), slide = (name, key, min, max) => { const l = el('label', '', name), i = el('input'); Object.assign(i, { type: 'range', min, max }); i.value = looks[key]; i.oninput = () => { looks[key] = Number(i.value); applyLooks(); }; l.append(i); return l; };
  const tick = (name, on, fn) => { const l = el('label', 'tick'), i = el('input'); i.type = 'checkbox'; i.checked = on; i.onchange = () => fn(i.checked); l.append(i, name); return l; };
  const row = el('div', 'volumes'), size = el('div', 'taxes');
  size.append(el('span', '', 'Yazı boyutu'), ...[['Normal', 1], ['Büyük', 1.12], ['Çok büyük', 1.25]].map(([n, v]) => { const b = el('button', looks.text === v ? 'on' : '', n); b.onclick = () => { looks.text = v; applyLooks(); for (const q of size.querySelectorAll('button')) q.classList.toggle('on', q === b); }; return b; }));
  row.append(slide('Renk canlılığı', 'color', 50, 120), slide('Gece aydınlığı', 'night', 0, 100));
  box.append(langs(), volumes(), row, size, tick('Hareketi azalt', looks.calm, (v) => { looks.calm = v; applyLooks(); }), tick('Oyun içinde ipucu göster', guide.on, (v) => guide.setTips(v)), tick('Ekran kartıyla çiz (değişince sayfa yenilenir)', r.gpu, (v) => { if (playing) save(); useGPU(v); }));
  return box;
}
function volumes() {
  const box = el('div', 'volumes');
  for (const [k, name] of [['music', 'Müzik'], ['sfx', 'Efektler']]) {
    const l = el('label', '', name), i = el('input');
    i.type = 'range'; i.min = 0; i.max = 100; i.value = Math.round(sound.prefs[k] * 100);
    i.oninput = () => sound.set(k, i.value / 100);
    if (k === 'sfx') i.onchange = () => sound.play('built');
    l.append(i); box.append(l);
  }
  return box;
}
function toggleMute() { sound.set('muted', !sound.prefs.muted); soundButton(); }
function soundButton() {
  const m = sound.prefs.muted, b = $('soundBtn');
  b.replaceChildren(symbol(m ? 'mute' : 'sound'));
  b.title = m ? 'Sesi aç (M)' : 'Sesi kapat (M)'; b.setAttribute('aria-label', b.title);
}
function gameOver() {
  playing = false; room.close(); if (!net.guest) store.clear(); guide.stop();
  const o = world.over;
  sound.play(o.won ? 'win' : 'lose'); $('techs').hidden = true;
  card(o.won ? 'Şafak söktü' : 'Ateş söndü', `${o.text} ${o.day}. gün, ${world.level.name}.`, null, net.guest ? [['Ev sahibini bekle', () => { $('overlay').hidden = true; }], ['Odadan ayrıl', () => net.leave()]] : [...(o.won ? [['Bu köyle devam et', carryOn], ['Yeni haritaya göç et', migrate]] : []), ['Yeni oyun', newGame], ['Ana menü', menu]], o.won ? 'dawn' : 'dead');
}
/** Zaferden sonra aynı köy: çağlar, şehir ve arada bir açılan yarıklar sürer. */
function carryOn() { if (!world.carryOn()) return; playing = true; $('overlay').hidden = true; setSpeed(1); save(); refresh(); canvas.focus?.(); }
const CARAVAN_KEY = 'koyatesi.goc';
/** Yola çıkan kafile: harita seçilene kadar saklanır. null siler, boş çağrı okur. */
function caravanStore(p) {
  try {
    if (p === null) return localStorage.removeItem(CARAVAN_KEY);
    if (p) return localStorage.setItem(CARAVAN_KEY, JSON.stringify(p));
    return JSON.parse(localStorage.getItem(CARAVAN_KEY));
  } catch { return null; }
}
/** Kazanınca: yeni köyü kuracak köylüleri seç. */
function migrate() {
  const picked = new Set(), body = el('div'), note = el('p', 'dim'), size = Math.min(JOURNEY.folk, world.villagers.length);
  const draw = () => {
    note.textContent = `${picked.size}/${size} seçildi. Genleri, meslekleri ve soyları onlarla gider. Eş seçersen aile olarak giderler.`;
    list.replaceChildren(folkTable(world.villagers, (v) => { if (!picked.delete(v.id) && picked.size < size) picked.add(v.id); draw(); }, picked));
    go.disabled = picked.size !== size;
  };
  const list = el('div', 'folkbox');
  body.append(note, list);
  card('Yeni bir köy kur', 'Karanlık başka vadilerde hâlâ yaşıyor. Kimler yola çıksın?', body, [['Yola çık', () => { const p = world.caravan([...picked]); caravanStore(p); newGame(p); }], ['Vazgeç', gameOver]]);
  $('card').classList.add('wide');
  const go = $('card').querySelector('.actions button'); draw();
}
// ---------- köy halkı ----------
let folkSort = 'skill';
const signed = (n) => (n > 0 ? `+${n}` : String(n).replace('-', '−'));
const ageText = (v) => (world.isChild(v) ? `Çocuk, ${v.born + FAMILY.adult - world.day} gün sonra büyür` : world.isElder(v) ? 'Yaşlı' : 'Yetişkin');
const geneSum = (v) => Object.keys(GENES).reduce((s, k) => s + gene(v, k), 0);
/** Köylü listesi: satıra tıklayınca pick çalışır. */
function folkTable(list, pick, on) {
  const t = el('table', 'folk'), head = el('tr'), by = {
    name: (a, b) => world.fullName(a).localeCompare(world.fullName(b), 'tr'), clan: (a, b) => (a.clan ?? '').localeCompare(b.clan ?? '', 'tr') || a.born - b.born, age: (a, b) => a.born - b.born,
    skill: (a, b) => (world.bestSkill(b)?.rank ?? 0) - (world.bestSkill(a)?.rank ?? 0) || geneSum(b) - geneSum(a), sum: (a, b) => geneSum(b) - geneSum(a), trait: (a, b) => (TRAITS[a.trait]?.name ?? 'z').localeCompare(TRAITS[b.trait]?.name ?? 'z', 'tr'), coin: (a, b) => (b.coin ?? -1) - (a.coin ?? -1),
    ...Object.fromEntries(Object.keys(GENES).map((k) => [k, (a, b) => gene(b, k) - gene(a, k)])),
  };
  const col = (id, text, title) => { const h = el('th'), b = el('button', folkSort === id ? 'on' : '', text); b.title = title ?? `${text} sırasına koy`; b.onclick = () => { folkSort = id; t.replaceWith(folkTable(list, pick, on)); }; h.append(b); head.append(h); };
  col('name', 'Ad'); col('clan', 'Aile'); col('age', 'Yaş'); col('skill', 'Meslek'); col('trait', 'Huy'); col('coin', 'Akçe', 'Kesesindeki para');
  for (const k in GENES) col(k, GENES[k].name.slice(0, 3), `${GENES[k].name}: ${GENES[k].text}`);
  head.append(el('th', '', 'Özel'));
  t.append(head);
  for (const v of [...list].sort(by[folkSort])) {
    const row = el('tr', on?.has(v.id) ? 'on' : ''), b = el('button', 'who', v.name), first = el('td');
    b.onclick = (e) => { e.stopPropagation(); pick(v); }; row.onclick = () => pick(v);
    if (on) b.setAttribute('aria-pressed', on.has(v.id));
    first.append(b);
    const title = world.title(v), mate = v.mate && world.person(v.mate);
    row.append(first, el('td', '', v.clan + (mate ? ` · eşi ${mate.name}` : '')), el('td', '', world.isChild(v) ? 'çocuk' : world.isElder(v) ? 'yaşlı' : 'yetişkin'), el('td', '', world.isChild(v) ? '' : title), el('td', '', v.trait ? world.traitName(v) : ''), el('td', '', v.trait ? String(v.coin) : ''));
    if (v.trait) row.children[4].title = TRAITS[v.trait].text;
    for (const k in GENES) { const n = gene(v, k); row.append(el('td', n > 0 ? 'plus' : n < 0 ? 'minus' : 'zero', signed(n))); }
    row.append(el('td', '', Object.keys(HIDDEN).filter((k) => shows(v, k)).map((k) => HIDDEN[k].name).concat(Object.keys(BLOODS).filter((k) => blood(v, k)).map((k) => BLOODS[k].name), v.knack ? [`${v.knack.lv + 1}. kuşak ${TRADES[v.knack.k]}`] : []).join(', ')));
    t.append(row);
  }
  return t;
}
/** Yetişkinlerin gen ortalaması, ilk günden bu yana değişimi ve köydeki soy özellikleri. */
function geneBar() {
  const now = world.geneTally(), was = world.fair.genes ?? now, p = el('p', 'traits');
  p.append(el('span', 'dim', 'Genler'));
  for (const k in GENES) {
    const d = now[k] - was[k], n = Math.round(now[k] * 10) / 10, s = el('span', '', `${GENES[k].name} ${n > 0 ? '+' : ''}${num(n).replace('-', '−')}`);
    s.title = `Yetişkinlerin ortalaması. ${GENE_USE[k].map((t) => TRADES[t]).join(', ')} ustalarının çocuklarında gelişir.`;
    if (Math.abs(d) > 0.05) s.append(el('i', d > 0 ? 'up' : 'down', d > 0 ? '▲' : '▼'));
    p.append(s);
  }
  for (const k in BLOODS) { const n = world.villagers.filter((v) => blood(v, k)).length; if (n) { const s = el('span', 'evolved', `${BLOODS[k].name} ${n}`); s.title = BLOODS[k].text; p.append(s); } }
  return p;
}
/** Köyde huyların dağılımı ve ilk günden bu yana değişimi. */
function traitBar() {
  const now = world.traitTally(), was = world.fair.first ?? now, p = el('p', 'traits');
  p.append(el('span', 'dim', 'Huylar'));
  for (const id of Object.keys(TRAITS)) if (now[id] || was[id]) {
    const share = (o) => (o[id] ?? 0) / Math.max(1, Object.values(o).reduce((a, b) => a + b, 0)), d = share(now) - share(was), s = el('span', TRAITS[id].from ? 'evolved' : '', `${TRAITS[id].name} ${now[id] ?? 0}`);
    s.title = `${TRAITS[id].text}${TRAITS[id].from ? ` Yalnızca ${TRAITS[id].from.map((k) => TRAITS[k].name.toLocaleLowerCase('tr')).join(' ve ')} ana babanın çocuğunda doğar.` : ''}`;
    if (Math.abs(d) > 0.04) s.append(el('i', d > 0 ? 'up' : 'down', d > 0 ? '▲' : '▼'));
    p.append(s);
  }
  return p;
}
function openFolk() {
  if (!playing || !$('techs').hidden) return;
  resume = speed; const keep = lastSpeed; setSpeed(0); lastSpeed = keep;
  setTool(null); $('larder').hidden = true; $('techs').hidden = false;
  const head = el('header'), x = el('button', '', 'Kapat'), kids = world.villagers.filter((v) => world.isChild(v)).length, pairs = world.villagers.filter((v) => v.mate > v.id).length;
  x.onclick = closeTechs; head.append(el('h1', '', 'Köy halkı'), x);
  const box = el('div', 'folkbox'); box.append(folkTable(world.villagers, (v) => { closeTechs(); focusOn(v); }));
  $('techCard').replaceChildren(head, el('p', 'note', `${world.villagers.length} kişi, ${pairs} çift, ${kids} çocuk. Bir köylüye tıklayınca haritada gösterilir.`), traitBar(), geneBar(), box);
  x.focus();
}
/** Kişi adı: tıklanınca kamera yaşayana, ölmüşse mezarına gider. */
function nameLink(id, name) {
  const t = world.tree[id], live = world.person(id), far = !live && world.farPerson(id);
  if (!t && !live) return document.createTextNode(name);
  if (far) { const b = el('button', 'name', name); b.title = 'Kardeş yurtta ya da yolda'; b.onclick = (e) => { e.stopPropagation(); const r0 = world.errands.find((q) => q.who.includes(far)), p = (r0 && world.errandPoint(r0)) ?? world.oldHomes.find((q) => q.folk.includes(far)); if (p) look(p.x, p.y); }; return b; }
  const b = el('button', `name${live ? '' : ' gone'}`, name);
  b.title = live ? 'Yanına git' : 'Mezarına git';
  b.onclick = (e) => { e.stopPropagation(); visit(id); };
  return b;
}
/** Metindeki isimleri bağa çevirir. m: { text, who } */
function linked(m) {
  const out = []; let at = 0;
  for (const [i, n, id] of m.who ?? []) { out.push(m.text.slice(at, i), nameLink(id, m.text.slice(i, i + n))); at = i + n; }
  return [...out, m.text.slice(at)];
}
function names(ids, texts) { return texts.flatMap((n, i) => [...(i ? [', '] : []), ids?.[i] ? nameLink(ids[i], n) : n]); }
function visit(id) {
  if (!$('techs').hidden) closeTechs();
  if (view.tool) setTool(null);
  const v = world.person(id);
  if (v) return focusOn(v);
  const q = world.graveOf(id);
  if (!q) return message('Bu kişi artık köyde değil.', 'info');
  view.selected = { grave: id };
  if (q.x !== undefined) { r.cam.x = q.x; r.cam.y = q.y; r.clamp(); }
  refresh();
}
/** Ölmüş köylünün bilgisi: yaşamı, buluşları, kitabı ve yakınları. */
function graveInfo(box, id) {
  const q = world.graveOf(id), key = `g${id}/${world.day}/${world.villagers.length}/${q?.yard}`;
  if (!q) { view.selected = null; box.hidden = true; infoFor = null; return; }
  if (box.dataset.s === key) return;
  infoFor = q; box.dataset.s = key;
  const p = (c, ...x) => { const o = el('p', c); o.append(...x); box.append(o); }, kin = world.kinOf({ id });
  box.replaceChildren(el('h2', '', `${q.n}${q.c ? ` ${q.c}` : ''} †`));
  const job = q.t ?? 'köylü';
  p('', `${job[0].toLocaleUpperCase('tr')}${job.slice(1)}. ${q.d > 0 ? `${q.d}. gün öldü` : 'Eski köyünde öldü'}${q.by ? ` (${q.by})` : ''}.`);
  p('dim', q.x === undefined ? 'Mezarı eski köyünde kaldı.' : q.yard ? 'Mezarlıkta yatıyor.' : 'Öldüğü yere gömüldü.');
  if (q.w) p('', `${q.w} gece nöbet tuttu.`);
  const made = Object.keys(world.tech.by).filter((k) => world.tech.by[k].id === id), book = Object.keys(world.tech.books).filter((k) => world.tech.books[k].id === id);
  if (made.length) p('blood', `Buluşu: ${made.map((k) => TECHS[k].name).join(', ')}`);
  if (book.length) p('blood', `Bıraktığı kitap: ${book.map((k) => TRADES[k]).join(', ')}`);
  for (const [g, label] of [['parents', 'Ana babası'], ['siblings', 'Kardeşleri'], ['kids', 'Çocukları']]) if (kin[g].length) p('kin', el('span', 'dim', `${label} `), ...names(kin[g], kin[g].map((k) => world.tree[k]?.n ?? '?')));
}
function focusOn(v) { view.selected = { unit: v }; const at = v.inside ? world.byId.get(v.inside) : v; r.cam.x = at.x; r.cam.y = at.y; r.clamp(); refresh(); }

// ---------- araçlar ----------
const blueprints = blueprintBar({
  el, world: () => world, view, camera: () => r.cam, setTool, symbol, resName, sound, message, refresh, save, testing: () => testing,
});
function setTool(t) {
  view.tool = t && view.tool && t.kind === view.tool.kind && t.id === view.tool.id ? null : t;
  if (view.tool) view.selected = null;
  if (view.tool?.kind === 'build' && !inBar(tabNow).some((x) => x.t.id === view.tool.id)) setTab(HOME[view.tool.id]); // raftan seçince raf açık kalır
  canvas.classList.toggle('tool', !!view.tool);
  if (view.tool?.kind === 'build') view.tool.mats = chosen;
  aim(); bars(); hint();
  if (view.tool?.id === 'device' && !world.inv.list.some((i) => i.key === chosen.device)) { chosen.device = undefined; const i = world.inv.list.find((q) => world.copiesOf(q) < world.copyMax(q)) ?? world.inv.list[0]; if (i) chooseDevice(i.key); }
  matPicker();
}
function aim() {
  const t = view.tool;
  if (t?.kind !== 'build') return;
  const d = BUILDINGS[t.id], h = view.hover ?? r.cam;
  t.at = (d.span && world.spanNear(h.x, h.y)) || { x: Math.round(h.x - d.w / 2), y: Math.round(h.y - d.h / 2) }; // köprü ve baraj nehre oturur
}
const chosen = {}; // bina türü -> oyuncunun seçtiği malzeme
const toolbar = [], cardOf = new Map(); // cardOf: bina türü -> kartı
const SHELF_KEY = 'koyatesi.elalti', MOVED_KEY = 'koyatesi.cubuk';
let shelf = shelfOf(null); try { const q = localStorage.getItem(SHELF_KEY); if (q) shelf = shelfOf(JSON.parse(q)); } catch { /* depolama kapalı ya da kayıt bozuk */ }
/** Alt çubuğun açık sekmesi. fav: el altı rafı, god: Güçler. */
let tabNow = 'fav';
const slotKey = (i) => (i < 9 ? String(i + 1) : i === 9 ? '0' : `⇧${i - 9}`);
const inBar = (tab) => (tab === 'god' ? toolbar.filter((q) => q.t.kind === 'magic' || q.t.kind === 'divine') : (tab === 'fav' ? shelf : BAR[tab].cards).map((id) => cardOf.get(id)));
/** Kart kilitliyse nedeni; açıksa null. */
const lockOf = (id) => { const d = BUILDINGS[id]; return !world ? null : d.age > world.age ? `${AGES[d.age].name} ile açılır` : world.techGate(d) || null; };
$('tabs').append(...[['fav', { name: '★ El altı' }], ...Object.entries(BAR)].map(([id, q]) => { const b = el('button', '', q.name); b.dataset.tab = id; return b; }));
const BAR_KEY = 'koyatesi.altcubuk'; let barShut = false; try { barShut = localStorage.getItem(BAR_KEY) === '1'; } catch { /* depolama kapalı */ }
/** Alt çubuğun kartlarını gizler ya da açar; seçim saklanır. */
function shutBar(v) { barShut = v; $('bar').classList.toggle('shut', v); try { localStorage.setItem(BAR_KEY, v ? '1' : '0'); } catch { /* depolama kapalı */ } }
function setTab(tab) {
  tabNow = tab; view.wards = tab === 'city'; shutBar(false);
  const list = inBar(tab); $('build').replaceChildren(...list.map((x) => x.b)); list.forEach((x, i) => { x.b.querySelector('kbd').textContent = slotKey(i); }); // soldan sağa 1, 2, 3…
  if (!list.length) $('build').append(el('p', 'dim', 'Raf boş. Bir binanın kartındaki yıldıza bas, buraya gelsin.'));
  for (const b of [...$('tabs').children, $('powers')]) { if (!b) continue; b.classList.toggle('on', b.dataset.tab === tab); b.setAttribute('aria-pressed', b.dataset.tab === tab); }
  tip(null);
}
/** Sonradan gelen sekmeler (Enerji, Şehir, Modern) hep görünür; ilk binaları açılana kadar soluktur ve neyle açılacağını söyler. */
function lateTabs() {
  const own = new Set(world?.buildings.map((b) => b.type));
  for (const b of $('tabs').children) { const t = b.dataset.tab; if (!BAR[t]?.late) continue; const open = tabOpen(t, (id) => !!world && (own.has(id) || !lockOf(id))), was = b.classList.toggle('later', !open); if (was && world) { const id = BAR[t].cards.find((k) => BUILDINGS[k].age <= world.age || !BUILDINGS[k].age) ?? BAR[t].cards[0]; b.title = `${BAR[t].name} binaları henüz kapalı. İlki ${BUILDINGS[id].name}: ${lockOf(id) ?? 'açık'}.`; } else if (b.title.includes('henüz kapalı')) b.title = ''; }
}
/** Kilitli kartın üstünde yazan kısa neden: çağ ya da buluş adı. */
const lockWord = (id) => { const d = BUILDINGS[id]; return d.age > world.age ? AGES[d.age].name : d.tech && !world.knows(d.tech) ? TECHS[d.tech].name : ''; };
/** Binanın alt çubuktaki yerini açar ve kartını işaretler. */
let hereT = 0;
function jumpBar(id) {
  const x = cardOf.get(id); if (!x) return; if (!inBar(tabNow).includes(x)) setTab(HOME[id]); else shutBar(false);
  for (const o of toolbar) o.b.classList.toggle('here', o === x); clearTimeout(hereT); hereT = setTimeout(() => x.b.classList.remove('here'), 6000);
}
/** Bina türüne git: köyde varsa haritada sıradakini açar, yoksa kartını eline alır ya da yolunu anlatır. */
const goneTo = {};
function goTo(id) {
  if (!$('techs').hidden) closeTechs(); setTool(null); const all = world.buildings.filter((b) => b.type === id);
  if (all.length) { const b = all[(goneTo[id] = ((goneTo[id] ?? -1) + 1) % all.length)]; view.selected = { building: b }; look(b.x + b.w / 2, b.y + b.h / 2); jumpBar(id); return refresh(); }
  if (id === 'road' || id === 'avenue' || cardOf.has(id)) { jumpBar(id); takeCard(cardOf.get(id)); }
}
/** Kartı el altı rafına koyar ya da raftan çıkarır. */
function star(id) {
  if (!shelf.includes(id) && shelf.length >= SHELF.max) { sound.play('no'); return message(`El altı dolu, en çok ${SHELF.max} bina. Önce birinin yıldızını kaldır.`, 'info'); }
  shelf = shelf.includes(id) ? shelf.filter((k) => k !== id) : [...shelf, id]; try { localStorage.setItem(SHELF_KEY, JSON.stringify(shelf)); } catch { /* depolama kapalı */ }
  sound.play('click'); stars(); if (tabNow === 'fav') setTab('fav');
}
function stars() { for (const [id, x] of cardOf) x.b.classList.toggle('fav', shelf.includes(id)); }
/** Karta basınca: açıksa eline alır, kilitliyse yolunu anlatır. Kendiliğinden sıraya hiçbir şey eklemez. */
function takeCard(x) { if (x.t.kind === 'build' && lockOf(x.t.id)) return pathCard(x.t.id); setTool({ ...x.t }); }
function pathCard(id) {
  const d = BUILDINGS[id], t = d.tech && !world.knows(d.tech) ? d.tech : null, was = speed, steps = [], shut = (fn) => () => { $('overlay').hidden = true; setSpeed(was || lastSpeed || 1); fn?.(); };
  const walk = (k) => { if (!k || steps.includes(k) || world.knows(k)) return; for (const q of world.missing(k)) walk(q); steps.push(k); }; walk(t);
  const cost = {}; for (const k of steps) if (k !== world.tech.active) for (const [g, n] of Object.entries(TECHS[k].cost ?? {})) cost[g] = (cost[g] ?? 0) + n;
  const body = el('div', 'path'), pic = el('canvas'); icon(id, pic); body.append(pic);
  if (d.age > world.age) body.append(el('p', '', `${AGES[d.age].name} ile açılır. Şimdiki çağ: ${AGES[world.age].name}.`));
  if (steps.length) body.append(el('p', '', `${steps.length} buluş kaldı: ${steps.map((k) => TECHS[k].name).join(', ')}.`), ...(Object.keys(cost).length ? [el('p', 'dim', 'Buluşların toplam bedeli'), costRow(cost)] : []));
  const queued = t && (world.tech.queue.includes(t) || world.tech.active === t); if (queued) body.append(el('p', 'dim', world.tech.active === t ? 'Şu an araştırılıyor.' : 'Araştırma sırasında.'));
  card(d.name, d.desc, body, [...(t && !queued ? [['Sıraya al', shut(() => { const ok = world.queueTech(t); message(ok ? `${TECHS[t].name} araştırma sırasına girdi.` : `${TECHS[t].name} sıraya alınamadı, yolu başka bir seçimle kapanmış.`, ok ? 'good' : 'warning'); sound.play(ok ? 'click' : 'no'); refresh(); })]] : []), ...(t ? [['Ağaçta göster', shut(() => { openTechs('tech'); techs.show(t); })]] : [['Çağ hedefleri', shut(() => openTechs('ages'))]]), ['Kapat', shut()]]);
  setSpeed(0); lastSpeed = was || lastSpeed;
}
/** V: imlecin altındaki binadan bir tane daha. */
function copyTool() {
  const h = view.hover, x = Math.floor(h?.x ?? -1), y = Math.floor(h?.y ?? -1), b = h && world.buildingAt(x, y), way = h && x >= 0 && y >= 0 && x < N && y < N ? world.road[y * N + x] : 0, id = b && b.type !== 'center' ? b.type : way ? (way === 2 ? 'avenue' : 'road') : null;
  if (!id) { sound.play('no'); return message('V: imlecin altındaki binadan bir tane daha kurarsın. Önce bir binanın üstüne gel.', 'info'); }
  if (b?.mat && RECIPES[id]?.[b.mat] && chosen[id] !== b.mat) choose(id, b.mat); pickBuild(id); sound.play('click');
}
/** Çubuğun yeri değişti: eski oyuncuya bir kez anlatılır, iki oyun günü eski yer kartta yazar. */
let movedTill = null;
function toldMoved() {
  if (testing) return; try { const q = localStorage.getItem(MOVED_KEY); if (q !== null) { movedTill = Number(q); return; } movedTill = world.day > 1 ? world.day + 2 : 0; localStorage.setItem(MOVED_KEY, String(movedTill)); } catch { return; }
  if (!movedTill) return;
  const body = el('table', 'moved'); for (const [a, b] of [['Üretim', 'Yemek ve Atölye'], ['Kuleler', 'Savunma ve Ağır silah'], ['Mallar', 'Kaynak ve Atölye'], ['Su', 'Yemek, Ulaşım ve Enerji'], ['Tapınak, Bilge Evi, Hüner', 'Bilgi'], ['Süs, Eserler', 'Süs ve eser'], ['Makine', 'Enerji'], ['Tanrı eli ve büyüler', 'Güçler düğmesi']]) { const r0 = el('tr'); r0.append(el('td', 'dim', a), el('td', '', '→'), el('td', '', b)); body.append(r0); }
  card('Alt çubuk yeniden dizildi', 'Erken gereken solda duruyor. Yıldızladığın binalar El altı sekmesinde. İki gün boyunca kartların üstünde eski yerleri de yazacak.', body, [['Tamam', () => { $('overlay').hidden = true; setSpeed(lastSpeed || 1); }]]); setSpeed(0);
}
function fillCost(row, cost) {
  const nums = {};
  for (const [k, n] of Object.entries(cost)) { nums[k] = el('span', 'mat'); nums[k].append(symbol(k), String(n)); }
  row.replaceChildren(...Object.values(nums));
  return nums;
}
const lowName = (k) => RES[k][0].toLocaleLowerCase('tr');
function addTool(parent, t, name, key, draw) {
  const b = el('button', 'item'), c = el('canvas'), gain = el('span', 'gains');
  if (t.kind === 'build') for (const q of gainsOf(t.id, null, lowName)) { const s = el('span', 'mat'); s.dataset.tip = q.tip; s.append(symbol(q.sym), q.text); gain.append(s); }
  c.width = c.height = 32; draw(c);
  const cost = costOf(t), row = el('span', 'cost'), nums = fillCost(row, cost);
  if (t.kind === 'demolish') row.remove();
  b.dataset.id = t.id; b.append(el('kbd', '', key), c, el('span', 'name', name), ...(['demolish', 'raise', 'favor', 'squad'].includes(t.kind) ? [] : [row]), ...(parent === $('build') ? [gain] : []));
  b.setAttribute('aria-label', `${name}: ${Object.entries(cost).map(([k, n]) => `${n} ${resName(k)}`).join(', ') || 'ücretsiz'}`);
  const me = { b, t, nums, row, pic: c };
  b.onclick = () => { takeCard(me); b.blur(); };
  if (t.kind === 'build') { const s = el('span', 'star', '★'); s.title = 'El altına koy ya da çıkar (sağ tık da olur)'; s.onclick = (e) => { e.stopPropagation(); star(t.id); }; b.append(s); b.oncontextmenu = (e) => { e.preventDefault(); star(t.id); }; cardOf.set(t.id, me); }
  b.onpointerenter = b.onfocus = () => { view.peek = t.kind === 'build' ? t.id : null; tip(b, t, name, b.querySelector('kbd').textContent); };
  b.onpointerleave = b.onblur = () => { view.peek = null; tip(null); };
  if (parent !== $('build')) parent.append(b); toolbar.push(me); // binaların kartını setTab dizer
}
const canPut = (id, at) => (view.planning ? world.canPlan(id, at.x, at.y, chosen[id]) : world.canPlace(id, at.x, at.y, chosen[id]));
const put2 = (id, x, y) => (view.planning ? world.plan(id, x, y, chosen[id]) : world.place(id, x, y, chosen[id]));
const costOf = (t) => (t.kind === 'build' ? buildCost(t.id, chosen[t.id]) : t.kind === 'magic' ? { mana: world ? world.magicCost(t.id) : MAGIC[t.id].mana } : t.kind === 'divine' ? { faith: DIVINE[t.id].faith } : t.kind === 'spell' ? { mana: world ? world.spellOf(t.id).mana : SPELLS[t.id].mana } : {});
/** Malzemesi seçilebilen bina elindeyken çıkan kutu. */
function matPicker() {
  const box = $('mats'), id = view.tool?.kind === 'build' && (RECIPES[view.tool.id] || view.tool.id === 'device') ? view.tool.id : null;
  box.hidden = !id; document.body.classList.toggle('mats', !!id);
  if (!id) return;
  if (id === 'device') return saga.devicePicker(box, chosen.device, chooseDevice);
  const now = matOf({ type: id, mat: chosen[id] });
  box.replaceChildren(...Object.entries(RECIPES[id]).map(([m, x]) => {
    const b = el('button', m === now ? 'on' : ''), pic = el('canvas'), row = el('span', 'cost'), t = el('span', 'txt');
    icon(id, pic, { mat: m }); fillCost(row, x.cost); t.append(el('strong', '', MATERIALS[m].name), row, el('span', 'why', x.text));
    b.append(pic, t); b.setAttribute('aria-pressed', m === now); b.onclick = () => { b.blur(); choose(id, m); };
    return b;
  }));
}
/** Kurulacak icadı seçer; araç çubuğundaki resim ve maliyet de değişir. */
function chooseDevice(key) { chosen.device = key; const x = toolbar.find((o) => o.t.id === 'device'); x.nums = fillCost(x.row, costOf(x.t)); icon('device', x.pic, { mat: key }); matPicker(); bars(); hint(); }
function choose(id, m) {
  chosen[id] = m;
  const x = toolbar.find((o) => o.t.kind === 'build' && o.t.id === id);
  x.nums = fillCost(x.row, costOf(x.t)); icon(id, x.pic, { mat: m });
  x.b.setAttribute('aria-label', `${BUILDINGS[id].name}, ${MATERIALS[m].name}: ${Object.entries(costOf(x.t)).map(([k, n]) => `${n} ${RES[k][0]}`).join(', ')}`);
  matPicker(); bars(); hint();
}
const FAVOR_TEXT = 'Ağaçların, kayaların ya da binaların üstünden sürükle: köylüler önce oraya gider. İşaretli yeri yeniden seçersen öncelik kalkar.';
/** Araç çubuğunda üstüne gelinen öğenin bilgi kutusu. */
let tipFor = null;
const num = (n) => String(Math.round(n * 10) / 10).replace('.', ',');
function tip(b, t, name, key) {
  const box = $('tip');
  tipFor = b && { b, t, name, key };
  box.hidden = !b;
  document.body.classList.toggle('tipping', !!b);
  if (!b) return;
  const d = t.kind === 'build' ? BUILDINGS[t.id] : t.kind === 'favor' ? { desc: FAVOR_TEXT } : MAGIC[t.id] ?? DIVINE[t.id] ?? SPELLS[t.id], stats = [];
  if (t.kind === 'build') {
    if (RECIPES[t.id]) stats.push(['Malzeme', MATERIALS[matOf({ type: t.id, mat: chosen[t.id] })].name]);
    if (d.hp) stats.push(['Can', world.hpOf(t.id, 1, chosen[t.id])]);
    if (d.damage) stats.push(['Hasar', `${num(world.damageOf(t.id))} / ${num(d.cooldown)} sn`]);
    if (world.rangeOf(t.id)) stats.push(['Menzil', `${num(world.rangeOf(t.id, 1, chosen[t.id]))} kare`]);
    if (d.splash && !d.around) stats.push(['Etki alanı', `${num(d.splash)} kare`]);
    if (d.chain) stats.push(['Sıçrama', `${d.chain} düşman`]);
    if (d.slow) stats.push(['Yavaşlatma', `${num(d.slow)} sn`]);
    if (d.housing) stats.push(['Barınma', `${d.housing} kişi`]);
    if (d.beds) stats.push(['Yatak', d.beds]);
    if (d.slots) stats.push(['Çalışan', `${d.slots} kişi`]);
    if (d.guards) stats.push(['Bekçi', `${d.guards} kişi`], ['Bekçi canı', Math.round(world.guardHp)]);
    if (d.cap) stats.push(['Depo sınırı', `+${d.cap}`]);
    stats.push(['Boyut', `${d.w}×${d.h}`]);
  }
  const head = el('header'); head.append(el('h2', '', name), el('kbd', '', key));
  const list = el('ul');
  for (const [a, v] of stats) { const li = el('li'); li.append(el('span', 'dim', a), el('span', '', String(v))); list.append(li); }
  const need = el('ul', 'need');
  for (const [k, n] of Object.entries(costOf(t))) {
    const li = el('li', have(k) < n ? 'no' : ''), l = el('span', 'mat');
    l.append(symbol(k), `${n} ${resName(k)}`);
    li.append(l, el('span', '', `sende ${Math.floor(have(k))}`)); need.append(li);
  }
  box.replaceChildren(head, el('p', '', d?.desc ?? (t.kind === 'squad' ? 'Alan sürükleyip içindeki kışlaları seç, sonra bekçilerin duracağı yere tıkla. Hepsi yan yana dizilir.' : t.kind === 'raise' ? 'Üstünden sürüklediğin bütün binaları bir seviye yükseltir. Duvarlar da olur.' : 'Binayı yıkar. Maliyetin yarısı, şantiyede tamamı geri gelir.')));
  if (t.kind === 'build' && world.day <= movedTill && WAS[t.id]) box.append(el('p', 'dim', `Eskiden: ${WAS[t.id]}`));
  if (d?.age > world.age) box.append(el('p', 'later', `${AGES[d.age].name} ile açılır.`));
  if (t.kind === 'build' && world.techGate(d)) box.append(el('p', 'later', `${world.techGate(d)}.`));
  const gains = t.kind === 'build' ? gainsOf(t.id, world, lowName) : [];
  if (gains.length) { const g = el('ul', 'get'); g.append(el('li', 'dim', 'Getirisi')); for (const q of gains) { const li = el('li'), m = el('span', 'mat'); m.append(symbol(q.sym), q.tip); li.append(m); g.append(li); } box.append(g); }
  if (need.children.length) { need.prepend(el('li', 'dim', 'Maliyeti')); box.append(need); }
  if (stats.length) box.append(list);
  const r0 = b.getBoundingClientRect(), w = box.offsetWidth;
  box.style.left = `${Math.max(8, Math.min(innerWidth - w - 8, r0.left + r0.width / 2 - w / 2))}px`;
}
for (const [id, d] of Object.entries(BUILDINGS)) if (id !== 'center') addTool($('build'), { kind: 'build', id }, d.name, '', (c) => {
  icon(id, c); if (id !== 'mill') return;
  const g = c.getContext('2d'); g.translate(72, 68); g.scale(3, 3); // simgede de çarkı görünsün
  for (const [w, s, r] of [[4, '#2b1f15', 6.5], [2, '#b98f5a', 6.5]]) { g.lineWidth = w; g.strokeStyle = s; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); }
  for (let k = 0; k < 4; k++) { g.rotate(Math.PI / 4); g.fillStyle = '#b98f5a'; g.fillRect(-7, -0.7, 14, 1.4); }
});
addTool($('spells'), { kind: 'demolish', id: 'x' }, 'Yık', 'X', (c) => { const g = c.getContext('2d'); g.strokeStyle = '#e2604f'; g.lineWidth = 5; g.beginPath(); g.moveTo(8, 8); g.lineTo(24, 24); g.moveTo(24, 8); g.lineTo(8, 24); g.stroke(); });
addTool($('spells'), { kind: 'raise', id: 'up' }, 'Yükselt', '', (c) => { const g = c.getContext('2d'); g.fillStyle = '#a7c765'; g.beginPath(); for (const p of [[16, 3], [28, 16], [20, 16], [20, 28], [12, 28], [12, 16], [4, 16]]) g.lineTo(...p); g.fill(); });
addTool($('spells'), { kind: 'favor', id: 'first' }, 'Öncelik', 'F', (c) => { const g = c.getContext('2d'); g.fillStyle = '#ffd96b'; g.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * Math.PI) / 5 - Math.PI / 2, d = i % 2 ? 6 : 14; g.lineTo(16 + Math.cos(a) * d, 17 + Math.sin(a) * d); } g.fill(); });
addTool($('spells'), { kind: 'squad', id: 'squad', ids: [] }, 'Bekçiler', '⇧B', (c) => { const g = c.getContext('2d'); g.fillStyle = '#d8c69a'; g.fillRect(8, 3, 3, 26); g.fillStyle = '#e2604f'; g.beginPath(); for (const p of [[11, 4], [27, 4], [22, 10], [27, 16], [11, 16]]) g.lineTo(...p); g.fill(); });
const GLYPH = { lightning: ['#cfe0ff', [[18, 3], [9, 18], [15, 18], [12, 29], [23, 13], [17, 13]]], mend: ['#b8dc78', [[13, 5], [19, 5], [19, 13], [27, 13], [27, 19], [19, 19], [19, 27], [13, 27], [13, 19], [5, 19], [5, 13], [13, 13]]], purify: ['#ffe9a3', [[16, 3], [19, 13], [29, 16], [19, 19], [16, 29], [13, 19], [3, 16], [13, 13]]] };
for (const [id, s] of Object.entries(SPELLS)) addTool($('spells'), { kind: 'spell', id }, s.name, s.key, (c) => { const g = c.getContext('2d'); g.fillStyle = GLYPH[id][0]; g.beginPath(); GLYPH[id][1].forEach((p) => g.lineTo(...p)); g.fill(); });
const RUNE = { shield: ['#8fd8ea', [[16, 3], [27, 7], [25, 19], [16, 29], [7, 19], [5, 7]]], golem: ['#b9b4a8', [[9, 4], [23, 4], [23, 12], [28, 14], [27, 23], [22, 22], [22, 29], [10, 29], [10, 22], [5, 23], [4, 14], [9, 12]]], portal: ['#b79bff', [[16, 2], [24, 9], [24, 23], [16, 30], [8, 23], [8, 9]]], charm: ['#ffd96b', [[16, 2], [19, 12], [29, 16], [19, 20], [16, 30], [13, 20], [3, 16], [13, 12]]],
  carry: ['#f2cda8', [[6, 14], [9, 13], [11, 17], [11, 5], [14, 5], [15, 14], [17, 4], [20, 4], [20, 14], [23, 7], [26, 8], [24, 24], [19, 29], [12, 28]]], rain: ['#8fc6e6', [[16, 3], [24, 17], [23, 25], [16, 29], [9, 25], [8, 17]]], bless: ['#fff0b8', [[13, 3], [19, 3], [19, 11], [27, 11], [27, 17], [19, 17], [19, 29], [13, 29], [13, 17], [5, 17], [5, 11], [13, 11]]], smite: ['#ff9a6b', [[18, 2], [8, 18], [15, 18], [11, 30], [25, 12], [17, 12]]], raise: ['#b0a898', [[3, 28], [10, 12], [14, 17], [20, 5], [29, 28]]], lower: ['#a7c765', [[3, 14], [29, 14], [29, 20], [3, 20]]], channel: ['#5fb4d0', [[4, 6], [12, 6], [18, 14], [28, 16], [28, 24], [15, 22], [8, 14], [4, 13]]] };
for (const [kind, list] of [['magic', MAGIC], ['divine', DIVINE]]) for (const [id, s] of Object.entries(list)) addTool($('build'), { kind, id }, s.name, '', (c) => { const g = c.getContext('2d'); g.fillStyle = RUNE[id][0]; g.strokeStyle = '#17130f'; g.lineWidth = 2; g.beginPath(); RUNE[id][1].forEach((p) => g.lineTo(...p)); g.closePath(); g.fill(); g.stroke(); });
{ const b = el('button', 'item', ''), c = el('canvas'); b.id = 'powers'; b.dataset.tab = 'god'; c.width = c.height = 32; const g = c.getContext('2d'); g.fillStyle = '#b79bff'; g.beginPath(); RUNE.charm[1].forEach((p) => g.lineTo(...p)); g.fill(); b.append(c, el('span', 'name', 'Güçler')); b.title = 'Büyüler ve tanrı eli'; $('spells').append(b); }
for (const b of [...$('tabs').children, $('powers')]) b.onclick = () => { const same = b.classList.contains('on'), power = b.id === 'powers', shut = same && !power && !$('bar').classList.contains('shut'); setTab(same && power ? 'fav' : b.dataset.tab); shutBar(shut); b.setAttribute('aria-expanded', !shut); if (!power) b.title = shut ? 'Açmak için tıkla' : 'Kapatmak için yeniden tıkla'; b.blur(); }; // açık sekmeye basınca binalar gizlenir, harita açılır
stars(); setTab('fav'); lateTabs();
/** Sembolün üstüne gelince adı hemen yazar. */
const nameTag = el('div', 'panel'); nameTag.id = 'nameTag'; nameTag.hidden = true; document.body.append(nameTag);
document.addEventListener('pointerover', (e) => {
  const q = e.target.closest?.('.mat, canvas.sym'), s = q && (q.matches('canvas') ? q : q.querySelector('canvas.sym')), k = s?.dataset.sym, text = q?.dataset.tip ?? RES[k]?.[0] ?? SYMS[k];
  nameTag.hidden = !text || !!q.closest('.res'); if (nameTag.hidden) return;
  nameTag.textContent = !q.dataset.tip && RES[k] && world ? `${text}, sende ${Math.floor(world.res[k])}` : text;
  const r0 = q.getBoundingClientRect(), w = nameTag.offsetWidth; nameTag.style.left = `${Math.max(6, Math.min(innerWidth - w - 6, r0.left + r0.width / 2 - w / 2))}px`; nameTag.style.top = `${Math.max(6, r0.top - nameTag.offsetHeight - 5)}px`;
});
document.addEventListener('pointerdown', () => { nameTag.hidden = true; }); document.addEventListener('pointerleave', () => { nameTag.hidden = true; });
function bars() {
  for (const { b, t, nums } of toolbar) {
    const cost = costOf(t);
    b.classList.toggle('on', view.tool?.kind === t.kind && view.tool.id === t.id);
    if (t.kind === 'build' && (BUILDINGS[t.id].age || BUILDINGS[t.id].tech)) { const later = !!lockOf(t.id), word = later ? lockWord(t.id) : ''; b.classList.toggle('later', later); if ((b.dataset.lock ?? '') !== word) { if (word) b.dataset.lock = word; else delete b.dataset.lock; } }
    for (const [k, n] of Object.entries(cost)) { nums[k].classList.toggle('no', !!world && have(k) < n); if (nums[k].lastChild.data !== String(n)) nums[k].lastChild.data = String(n); }
  }
}
function hint() {
  const t = view.tool, h = $('hint');
  if (t?.kind === 'blueprint' || !$('blueprints').hidden) blueprints.update();
  if (t?.kind === 'blueprint') { h.hidden = true; return; }
  h.hidden = !t;
  if (t?.kind !== 'squad') h.dataset.k = '';
  if (!t || !world) return;
  if (t.kind === 'squad') return squadHint(t, h);
  if (t.kind === 'link') return linkHint(t, h);
  if (t.kind === 'post') return h.replaceChildren(el('div', '', t.b.breed ? `${t.b.name} nerede beklesin? Halkanın içine giren düşmana saldırır.` : 'Bekçilerin gece duracağı yere tıkla. Halkanın içine giren düşmana saldırırlar.'));
  if (t.kind === 'match') return h.replaceChildren(el('div', '', `${t.b.name} için bir eş seç: bir köylüye tıkla.`), el('div', 'dim', 'Akrabalar ve evliler olmaz. Günde bir kez.'));
  if (t.kind === 'raise') {
    const list = view.hover ? inArea(t) : [], c = world.raiseCost(list);
    h.replaceChildren(el('div', '', list.length ? `${list.length} bina yükselecek` : 'Yükseltmek istediğin binaların üstünden basılı tutup sürükle.'));
    if (list.length) { const row = el('div', 'needs'); for (const [k, n] of Object.entries(c)) { const m = el('span', `mat${world.res[k] < n ? ' no' : ''}`); m.append(symbol(k), String(n)); row.append(m); } h.append(row); }
    return h.append(el('div', 'dim', 'Malzemesi yetmeyenler sıraya girer.'));
  }
  if (t.kind === 'zone') { const [x0, y0, x1, y1] = favBox(t); return h.replaceChildren(el('div', '', `${ZONES[t.zone].name}: ${t.from ? `${x1 - x0 + 1}×${y1 - y0 + 1} kare` : 'basılı tutup sürükleyerek boya'}`), el('div', 'dim', 'Tamamı boyalı bir yeri yeniden seçersen silinir. Esc ile bırak.')); }
  if (t.kind === 'favor') {
    const q = view.hover && favBox(t), a = q && world.favorIn(...q), n = a ? a.tiles.length + a.builds.length : 0, wood = a ? a.tiles.filter((i) => world.terrain[i] === FOREST).length : 0;
    const off = n && a.tiles.every((i) => world.favor[i]) && a.builds.every((b) => b.first);
    h.replaceChildren(el('div', '', n ? `${favText({ wood, stone: a.tiles.length - wood, builds: a.builds.length })} ${off ? 'için öncelik kalkacak' : 'öncelikli olacak'}` : FAVOR_TEXT));
    if (n) h.append(el('div', 'dim', 'Basılı tutup sürükleyerek alan seç.')); return;
  }
  if (t.kind === 'magic' || t.kind === 'divine') {
    const at = view.hover, c = t.kind === 'magic' ? world.canMagic(t.id, at?.x, at?.y) : world.canDivine(t.id, 1), held = t.held && (world.person(t.held) ?? world.enemies.find((e) => e.id === t.held));
    h.replaceChildren(el('div', '', held ? `${held.name ?? ENEMIES[held.type].name} elinde. Bırakacağın yere tıkla.` : (MAGIC[t.id] ?? DIVINE[t.id]).desc), el('div', 'dim', t.kind === 'magic' ? `Büyücü: ${world.mages.length}/${world.mageRoom}` : `İnanç ${Math.floor(world.faith)}/100. Köy seni böyle bilir: ${world.karmaName().toLocaleLowerCase('tr')}.`));
    if (t.id === 'channel' && t.from && at) h.append(el('div', 'plan', `${world.divineCost('channel', world.channelTiles(t.from.x, t.from.y, at.x, at.y).length)} inanç`)); if (!c.ok) h.append(el('div', 'no', `${c.reason}.`)); return;
  }
  const d = t.kind === 'build' ? BUILDINGS[t.id] : SPELLS[t.id];
  h.replaceChildren(el('div', '', d ? d.desc : 'Yıkılan binanın maliyetinin yarısı geri gelir. Şantiyede tamamı gelir.'));
  if (t.kind === 'build') { const n = world.buildings.filter((b) => b.type === t.id).length; if (n) h.append(el('div', 'plan', `Haritada ${n} tane var, sarı çerçeveyle parlıyor. G ile sırayla gidersin.`)); }
  if (d?.depot && t.at && world.isFar({ ...t.at, w: d.w, h: d.h })) h.append(el('div', t.id === 'stop' ? 'plan' : 'no', t.id === 'stop' ? 'Köye uzak. Buraya bırakılan malı araç taşır.' : 'Köye uzak: buraya bırakılan malın yarısı köye ulaşır. Durak kurup hat çekersen hepsi gelir.'));
  if (d?.ditch && world.river) h.append(el('div', 'dim', world.floodRisk().length ? `Dere taşarsa ıslanacak bina ve tarla: ${world.floodRisk().length}.` : 'Dere taşarsa ıslanacak yer yok.'));
  if (d?.bloom) h.append(el('div', 'dim', `Evlerin ve ateşin çevresinde ${world.blooming} çiçek var, her sabah moral +${world.bloomJoy()}.${BLOOM.steps.find((n) => n > world.blooming) ? ` ${BLOOM.steps.find((n) => n > world.blooming)} olunca artar.` : ''}`));
  if (t.id === 'tunnel' && t.at) { const m = world.tunnelFor(t.at.x, t.at.y), lone = world.buildings.some((b) => b.type === 'tunnel' && !world.mateOf(b)); h.append(el('div', m ? 'plan' : 'dim', m ? `Öbür ağza bağlanır: ${Math.round(Math.hypot(m.x - t.at.x, m.y - t.at.y))} kare.` : lone ? `Eşsiz ağız buradan uzak (en çok ${TUNNEL.reach} kare), çok yakın ya da arada su var.` : 'Bu ilk ağız olacak. İkincisini evin ya da kayanın öbür yanına kur.')); }
  if (t.id === 'passage' && t.at) { const b = world.buildingAt(t.at.x, t.at.y); h.append(el('div', b && world.yields(b) ? 'plan' : 'dim', b && world.yields(b) ? `${BUILDINGS[b.type].name} yıkılır, yerine Geçit kurulur. Malzemesinin yarısı geri gelir.` : world.passSpots().length ? 'Kırmızı halkalı yerler köylülerin yolunu uzatıyor.' : 'İki bina arasındaki boş kareye ya da yolu tıkayan küçük binanın üstüne kur.')); }
  if (t.kind === 'build' && t.at && world.sourceReach(t.id)) {
    const q = { ...t.at, w: d.w, h: d.h, type: t.id, vein: t.vein }, line = world.sourceLine(q), more = d.lode ? world.lodesBy(q).length : 0;
    h.append(el('div', line && !line.startsWith('Burada') ? 'plan' : 'no', line ?? world.farSource(q))); if (more > 1 && !view.planning) h.append(el('div', 'dim', `Menzilde ${more} yatak var. Tab ile değiştir.`));
  }
  if (d?.drag) h.append(el('div', 'dim', 'Basılı tutup sürükle.'));
  else if (t.kind === 'build') h.append(el('div', 'dim', `Shift basılıyken peş peşe kurarsın.${RECIPES[t.id] ? ' Tab malzemeyi değiştirir.' : ''}`));
  if (t.kind === 'build' && (t.id === 'farm' || t.id === 'garden')) { const k = world.soilOf({ ...t.at, w: d.w, h: d.h }) - 1; h.append(el('div', k > 0.01 ? 'plan' : 'dim', k > 0.01 ? `Nemli toprak: ürün %${Math.round(k * 100)} hızlı.` : 'Suya yakın toprak daha hızlı ürün verir.')); }
  if (t.kind === 'build' && world.highGround(t.id, t.at.x, t.at.y)) h.append(el('div', 'plan', `Tepede: menzil +${num(world.highGround(t.id, t.at.x, t.at.y))}.`));
  if (t.kind === 'build') for (const q of world.sights) if (q.found && SIGHTS[q.type].uses?.includes(t.id) && rectDist(q.x, q.y, { ...t.at, w: d.w, h: d.h }) <= SIGHTS[q.type].reach) h.append(el('div', 'plan', q.type === 'iron' && world.usersOf(q).length ? `${q.name} yakınında, ama damarda zaten bir atölye var.` : `${q.name} yakınında: ${SIGHTS[q.type].near}.`));
  if (d?.grid && t.at) {
    const near = world.linksFor(t.id, t.at.x, t.at.y).filter((b) => b.built), nets = [...new Set(near.map((b) => world.gridOf(b)))], p = world.powerSum(nets), use = MACHINE[t.id]?.use ?? 0, make = SOURCE[t.id] ? (t.id === 'windmill' ? SOURCE.windmill.make * world.wind * world.windAt({ ...t.at, w: d.w, h: d.h }) : SOURCE[t.id].make) : 0, spare = p.make + make - p.full - use;
    if (make) h.append(el('div', 'plan', t.id === 'windmill' ? `Burada bugün ${num(make)} enerji üretir (rüzgâr ${world.windName}).` : `En çok ${num(make)} enerji üretir.`)); if (use) h.append(el('div', 'plan', `${use} enerji ister.`));
    if (!nets.length) h.append(el('div', t.id === 'pole' || make ? 'dim' : 'no', t.id === 'pole' ? 'Yakında bağlanacak makine ya da direk yok.' : make ? 'Yakında hat yok. Makinelere Güç Direği ile bağlarsın.' : 'Yakında hat yok. Önce buraya Güç Direği uzat.'));
    else if (use || make) h.append(el('div', spare >= 0 ? 'plan' : 'no', spare >= 0 ? `Hatta yeter: hepsi çalışırken ${num(spare)} enerji artar.` : `Hatta yetmez: hepsi çalışırken ${num(-spare)} enerji eksik kalır.`)); else h.append(el('div', 'plan', `${near.length} yapıya bağlanır. Hat: ${num(p.make)} üretim, ${num(p.full)} ihtiyaç.`));
  }
  if (t.kind === 'build' && t.id === 'mill') { const m = { ...t.at, w: 2, h: 2 }, n = world.buildings.filter((b) => CRAFT[b.type] && world.nearMill(m, b)).length; h.append(el('div', n ? 'plan' : 'dim', n ? `Buradan ${n} atölyeye güç verir.` : 'Yakınında atölye yok.')); }
  if (t.kind === 'build') { const c = canPut(t.id, t.at); if (!c.ok) h.append(el('div', 'no', c.reason)); else if (view.planning) h.append(el('div', 'plan', 'Plan: malzeme gelince köylüler sırayla kurar.')); else if (t.id !== 'road' && t.id !== 'avenue' && world.treeUnder({ type: t.id, x: t.at.x, y: t.at.y, w: d.w, h: d.h }) >= 0) h.append(el('div', 'plan', 'Buradaki ağaçlar kesilip oduna çevrilir.')); }
  if (t.kind === 'spell' && world.res.mana < world.spellOf(t.id).mana) h.append(el('div', 'no', 'Mana yetersiz'));
}
const squadOf = (t) => t.ids.map((id) => world.byId.get(id)).filter((b) => b?.type === 'barracks' && b.built);
/** Bekçiler aracının kutusu: seçili kışlalar ve toplu komutlar. Yalnız değişince çizilir, yoksa tıklamalar kaçar. */
function squadHint(t, h) {
  const list = squadOf(t), all = world.buildings.filter((b) => b.type === 'barracks' && b.built), flags = world.buildings.filter((b) => b.type === 'banner' && b.built), men = list.reduce((s, b) => s + world.guardsOf(b).length, 0), want = list.reduce((s, b) => s + b.want, 0);
  const k = [list.map((b) => b.id), all.length, flags.length, men, want, list.some((b) => b.post)].join('/'); if (h.dataset.k === k) return; h.dataset.k = k;
  const cmd = (text, f, title) => { const b = el('button', '', text); if (title) { b.title = title; b.setAttribute('aria-label', title); } b.onclick = () => { f(); sound.play('click'); refresh(); }; return b; }, row = el('div', 'row squad');
  if (!all.length) return h.replaceChildren(el('div', '', 'Önce bir Kışla kur, bekçiler orada yetişir.'), cmd('Kışlayı seç', () => pickBuild('barracks')));
  if (list.length < all.length) row.append(cmd('Tüm kışlalar', () => { t.ids = all.map((b) => b.id); }));
  if (list.length) {
    const add = (n) => { for (const b of list) world.assign(b, 'want', Math.max(0, Math.min(world.perk(b, 'guards'), b.want + n))); world.musterGuards(); };
    row.append(cmd('−', () => add(-1), 'Her kışladan bir bekçi azalt'), cmd('+', () => add(1), 'Her kışlaya bir bekçi ekle'));
    if (flags.length) row.append(cmd('Sancağa topla', () => { const c = list[0], f = flags.reduce((a, b) => (Math.hypot(b.x - c.x, b.y - c.y) < Math.hypot(a.x - c.x, a.y - c.y) ? b : a)); sendSquad(t, f.x, f.y); }, 'En yakın Sancağın çevresine dizilirler'));
    if (list.some((b) => b.post)) row.append(cmd('Kışla önüne dön', () => { for (const b of list) world.assign(b, 'post', null); }));
  }
  h.replaceChildren(el('div', '', list.length ? `${list.length} kışla seçili, ${men}/${want} bekçi. Duracakları yere tıkla.` : 'Kışlaların ya da bekçilerin üstünden basılı tutup sürükle.'), el('div', 'dim', list.length ? 'Yeniden sürükleyince başkasını seçersin, Shift ile eklersin. Esc ile biter.' : 'Tek kışla için üstüne tıkla.'), row);
}
function sendSquad(t, x, y) {
  const list = squadOf(t); if (!world.sendSquads(list, x, y)) { message('Bekçiler buraya yürüyemez ya da sığmaz.', 'warning'); return sound.play('no'); }
  const spot = list[0].post ?? { x, y }; t.pk = ''; view.ping = { x: spot.x, y: spot.y, t: performance.now() }; sound.play('place');
  message(`${list.length > 1 ? `${list.length} kışlanın bekçileri` : 'Bekçiler'} gece burada duracak.`, 'good', undefined, spot);
}
/** Fare bırakılınca: alan ya da kışla seçer, boş yere tıklandıysa seçilileri oraya yollar. */
function squadUp(t, add) {
  const box = favBox(t), wide = box[0] !== box[2] || box[1] !== box[3], hit = wide ? world.squadsIn(...box) : [world.buildingAt(box[0], box[1])].filter((b) => b?.type === 'barracks' && b.built);
  if (hit.length) { t.ids = [...new Set([...(add ? t.ids : []), ...hit.map((b) => b.id)])]; sound.play('click'); } else if (wide || !squadOf(t).length) { message('Burada kışla ya da bekçi yok.', 'info'); sound.play('no'); } else sendSquad(t, box[0], box[1]);
  refresh();
}
/** Yükselt aracıyla çizilen alandaki yükselebilir binalar. */
function inArea(t) {
  const x = Math.floor(view.hover.x), y = Math.floor(view.hover.y), a = t.from ?? { x, y }, x0 = Math.min(a.x, x), x1 = Math.max(a.x, x), y0 = Math.min(a.y, y), y1 = Math.max(a.y, y);
  return world.buildings.filter((b) => b.x <= x1 && b.x + b.w > x0 && b.y <= y1 && b.y + b.h > y0 && world.canRaise(b));
}
/** Öncelik aracının seçtiği alan: x0, y0, x1, y1 */
function favBox(t) { const p = view.hover ?? r.cam, x = Math.floor(p.x), y = Math.floor(p.y), a = t.from ?? { x, y }; return [Math.min(a.x, x), Math.min(a.y, y), Math.max(a.x, x), Math.max(a.y, y)]; }
const favText = (c) => [c.wood && `${c.wood} kare ağaç`, c.stone && `${c.stone} kare kaya`, c.builds && `${c.builds} bina`].filter(Boolean).join(', ');
function favorArea(box) {
  const c = world.setFavor(...box);
  if (!c.n) { sound.play('no'); return message('Burada öncelik verilecek ağaç, kaya ya da bina yok.', 'info'); }
  sound.play('place');
  message(`${favText(c)} ${c.on ? 'artık öncelikli' : 'için öncelik kalktı'}.`, 'good');
  if (c.on) for (const [k, n] of [['wood', c.wood], ['stone', c.stone]]) if (n && !world.priority[k]) message(`${JOB_NAMES[k]} işinin önceliği kapalı, kimse gitmez. Soldan aç.`, 'warning'); else if (n && world.res[k] >= world.cap) message(`${RES[k][0]} deposu dolu, yer açılınca gidecekler.`, 'info');
  refresh();
}
/** Soldaki kutuda öncelikli yerlerin özeti. */
function favPanel() {
  const box = $('favInfo'), t = { wood: 0, stone: 0, builds: world.buildings.filter((b) => b.first).length }; for (const i of world.favs) if (world.terrain[i] === FOREST) t.wood++; else if (world.terrain[i] === STONE) t.stone++;
  const text = favText(t); box.hidden = !text;
  if (box.dataset.k === text) return; box.dataset.k = text;
  const b = el('button', '', 'Kaldır'); b.onclick = () => { world.clearFavor(); refresh(); };
  box.replaceChildren(el('span', '', `Öncelikli: ${text}`), b);
}
function raise(list) {
  if (!list.length) return message('Burada yükseltilecek bina yok.', 'info');
  const c = world.raiseMany(list); sound.play('place');
  message([c.started && `${c.started} bina yükseltiliyor`, c.queued && `${c.queued} bina malzeme gelince yükselecek`].filter(Boolean).join(', ') + '.', 'good'); refresh();
}
function use(shift) {
  const t = view.tool, h = view.hover;
  if (!playing || !t || !h) return;
  if (t.kind === 'blueprint') return blueprints.down();
  if (t.kind === 'magic') { const c = world.doMagic(t.id, h.x, h.y); if (!c.ok) { message(`${c.reason}.`, 'warning'); sound.play('no'); } else if (!shift && !(t.id === 'portal' && world.portals.length === 1)) setTool(null); return refresh(); }
  if (t.id === 'channel') { const c = world.canDivine('channel', 1); if (!c.ok) { message(`${c.reason}.`, 'warning'); return sound.play('no'); } t.from = { x: h.x, y: h.y }; return hint(); }
  if (t.kind === 'divine') {
    if (t.id === 'carry' && !t.held) { const u = world.unitAt(h.x, h.y); if (!u) { message('Bir köylüye ya da düşmana tıkla.', 'info'); return sound.play('no'); } t.held = (u.v ?? u.e).id; return hint(); }
    const c = world.doDivine(t.id, h.x, h.y, { held: t.held }); t.held = null; if (!c.ok) { message(`${c.reason}.`, 'warning'); sound.play('no'); } else if (!shift && t.id !== 'carry') setTool(null); return refresh();
  }
  if (t.kind === 'link') { const c = linkCheck(t, true), a = world.byId.get(t.from); if (!c?.ok) { message(c ? `${c.reason}.` : 'Bir durağa ya da dost bir komşu yurduna tıkla.', 'warning'); return sound.play('no'); } world.addLine(a, t.ref, t.car); sound.play('place'); setTool(null); view.selected = { building: a }; return refresh(); }
  if (t.kind === 'raise' || t.kind === 'favor' || t.kind === 'squad' || t.kind === 'zone') { t.from = { x: Math.floor(h.x), y: Math.floor(h.y) }; return hint(); }
  if (t.kind === 'post') {
    if (!world.setPost(t.b, h.x, h.y)) return message('Buraya yürünemez.', 'warning');
    setTool(null); view.selected = t.b.breed ? { dog: t.b } : { building: t.b }; if (t.b.breed) world.assign(t.b, 'stroll', null);
  } else if (t.kind === 'match') {
    const o = world.villagers.filter((u) => !u.inside && u !== t.b && Math.hypot(u.x - h.x, u.y - 0.2 - h.y) < 0.8)[0], c = o && world.matchmake(t.b, o);
    if (!c?.ok) { message(c ? `${c.reason}.` : 'Burada köylü yok.', 'warning'); return sound.play('no'); }
    message(`${t.b.name} ile ${o.name} yakıştırıldı. Büyük olasılıkla yarın sabah evlenirler.`, 'good'); sound.play('deal');
    setTool(null); view.selected = { unit: t.b };
  } else if (t.kind === 'build') {
    const first = t.id === 'tunnel' && !world.tunnelFor(t.at.x, t.at.y), res = t.vein && !view.planning ? world.placeOn(t.id, t.at.x, t.at.y, chosen[t.id], t.vein) : put2(t.id, t.at.x, t.at.y); // ilk ağızdan sonra araç elde kalır
    if (!res.ok) { message(res.poor ? 'Kaynak yetersiz. P ile planlarsan malzeme gelince kurulur.' : res.reason, 'warning'); sound.play('no'); } else sound.play('place');
    if (res.ok && !BUILDINGS[t.id].drag && !shift && !first) setTool(null);
  } else if (t.kind === 'demolish') {
    world.demolish(Math.floor(h.x), Math.floor(h.y));
  } else {
    if (!world.cast(t.id, h.x, h.y)) { message('Mana yetersiz.', 'warning'); sound.play('no'); }
    else if (!shift) setTool(null);
  }
  refresh();
}
/** Kervan, taş bekçi, göçebe, iz ve ışınlanma taşı. */
function oddAt(h) {
  const near = (u, d = 0.9) => u && Math.hypot(u.x - h.x, u.y - 0.2 - h.y) < d, find = (l) => l.find((u) => near(u)), tile = (u) => u && near({ x: u.x + 0.5, y: u.y + 0.5 }, 1.1);
  const g = find(world.golems), c = find(world.pol.caravans); if (c) return { odd: 'caravan', o: c }; if (g) return { odd: 'golem', o: g };
  if (near(world.nomads, 2)) return { odd: 'nomads', o: world.nomads }; if (tile(world.lord.trace)) return { odd: 'trace', o: world.lord.trace }; const p = world.portals.find(tile); return p ? { odd: 'portal', o: p } : null;
}
const oddAlive = ({ odd, o }) => ({ caravan: () => world.pol.caravans.includes(o), golem: () => world.golems.includes(o), nomads: () => world.nomads === o, trace: () => world.lord.trace === o, portal: () => world.portals.includes(o) })[odd]();
/** Bekçi sancağı: üstüne tıklanınca yeri değiştirilir. Kendi yeri seçilmemiş kışlanın sancağı yoktur. */
const flagAt = (h) => world.buildings.find((b) => b.post && Math.abs(b.post.x - h.x) < 0.75 && h.y < b.post.y + 0.45 && h.y > b.post.y - 1.35) ?? world.dogs.find((d) => d.post && Math.hypot(d.post.x - h.x, d.post.y - 0.4 - h.y) < 0.6 && Math.hypot(d.x - h.x, d.y - h.y) > 0.8);
function select() {
  const h = view.hover;
  const near = (list) => list.filter((u) => !u.inside && Math.hypot(u.x - h.x, u.y - 0.2 - h.y) < 0.7)[0];
  const tx = Math.floor(h.x), ty = Math.floor(h.y), fogged = tx >= 0 && ty >= 0 && tx < N && ty < N && world.fog[ty * N + tx];
  if (fogged && !world.buildingAt(tx, ty) && !near(world.villagers)) { view.selected = { fog: { x: tx, y: ty } }; return info(); }
  { const f = flagAt(h); if (f) { setTool({ kind: 'post', id: f.id, b: f }); message('Sancak elinde. Yeni yerine tıkla, vazgeçmek için sağ tıkla.', 'info'); return sound.play('click'); } }
  const ruin = world.ruins.find((q) => h.x >= q.x && h.x < q.x + q.w && h.y >= q.y - 0.4 && h.y < q.y + q.h);
  const unit = near(world.enemies.filter((e) => !ruin || !e.home)) ?? near(world.villagers);
  const guest = !unit && near(world.tourists.filter((t) => !t.hide)); if (guest) { const b = guest.to && world.byId.get(guest.to); view.selected = null; info(); return message(`${guest.name}, turist. ${guest.seen.length} yer gezdi, ${guest.paid} altın bıraktı.${b ? ` ${guest.busy ? 'Şu an gezdiği yer' : 'Gittiği yer'}: ${BUILDINGS[b.type].name}.` : ''}`, 'info', undefined, { x: guest.x, y: guest.y }); }
  const kin = !unit && near(world.kinfolk.filter((p) => !p.hide)), camp = !unit && !kin && world.camps.find((q) => Math.hypot(q.x + 0.5 - h.x, q.y - h.y) < TRIBE.room + 0.8);
  if (kin || (camp && !world.buildingAt(tx, ty))) { view.selected = kin ? { kin } : { camp }; return info(); }
  const odd = !unit && !world.buildingAt(tx, ty) && oddAt(h); if (odd) { view.selected = odd; return info(); }
  const yurt = !unit && !world.buildingAt(tx, ty) && world.oldHomes.find((q) => Math.hypot(q.x + 0.5 - h.x, q.y + 0.5 - h.y) < 2.5 || q.b.some((b) => tx >= b.x && tx < b.x + b.w && ty >= b.y && ty < b.y + b.h)); if (yurt && playing) { view.selected = null; info(); moving.pick(yurt.id); return openTechs('move'); }
  const dog = !unit && near(world.dogs), animal = !unit && !dog && near(world.wild.filter((a) => !a.dead));
  if (dog || animal) { view.selected = dog ? { dog } : { animal }; return info(); }
  const ride = !unit && world.lines.find((l) => { const c = world.carAt(l); return Math.hypot(c.x - h.x, c.y - 0.3 - h.y) < 1; }), building = !unit && ((ride && world.endOf(ride.a)) || world.buildingAt(Math.floor(h.x), Math.floor(h.y)));
  const plan = !unit && !building && !ruin && world.planAt(Math.floor(h.x), Math.floor(h.y));
  const core = !unit && !building && !plan && world.cores.find((c) => c.hp > 0 && Math.hypot(c.x + 0.5 - h.x, c.y - h.y) < 1.4);
  const cyst = !unit && !building && !ruin && !plan && !core && world.cystAt(h.x, h.y);
  const warcamp = !unit && !building && !ruin && !plan && !core && !cyst && world.warcampAt?.(h.x, h.y);
  const citadel = !unit && !building && !ruin && !plan && !core && !cyst && !warcamp && world.citadelAt?.(h.x, h.y);
  const ghost = !unit && !building && !ruin && !plan && !core && !cyst && !warcamp && !citadel && world.ghostAt?.(h.x, h.y);
  view.selected = unit ? { unit } : ruin ? { ruin } : building ? { building } : plan ? { plan } : core ? { core } : cyst ? { cyst } : warcamp ? { warcamp } : citadel ? { citadel } : ghost ? { ghost } : null;
  if (building) jumpBar(building.type);
  if (!view.selected) { const s = world.sightAt(tx, ty) ?? world.sights.find((q) => q.type === 'elder' && Math.abs(q.x + 0.5 - h.x) < 1.4 && h.y < q.y + 1 && h.y > q.y - 2.6); if (s) view.selected = { sight: s }; const q = !s && world.lodeAt(tx, ty); if (q?.tiles && !world.knowsLode(q)) message(`Bilinmeyen damar. ${world.lodeHint(q)}`, 'info', undefined, { x: q.x + 0.5, y: q.y + 0.5 }); else if (q?.tiles) message(`${q.name}: ${q.lay.map((n, k) => `${STRATA[k].toLocaleLowerCase('tr')} ${n}`).join(', ')}. ${USES.text[q.type]} ${q.type === 'oil' ? 'Petrol Kulesi kur.' : 'Üstü için Maden ya da Açık Ocak, altı için Kuyu Ocağı kur.'}`, 'info', undefined, { x: q.x + 0.5, y: q.y + 0.5 }); else if (q) message(`${q.name}: ${q.left} birim ${RES[q.type][0].toLocaleLowerCase('tr')}. ${USES.text[q.type]} Yanına Maden kur.`, 'info', undefined, { x: q.x + 0.5, y: q.y + 0.5 }); else if (!view.selected) { const line = tx >= 0 && ty >= 0 && tx < N && ty < N && world.groundLine(tx, ty); if (line) message(line); } }
  info();
}

// ---------- girdiler ----------
let drag = null;
const held = new Set();
canvas.addEventListener('dblclick', () => { const b = view.selected?.building; if (playing && !view.tool && b?.built && canEnter(b)) enterRoom(b); });
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  view.hover = r.toWorld(e.clientX, e.clientY); aim();
  const paint = e.button === 0 && view.tool;
  drag = { x: e.clientX, y: e.clientY, paint, moved: false, button: e.button };
  if (paint) use(e.shiftKey);
});
canvas.addEventListener('pointermove', (e) => {
  if (drag && !drag.paint) {
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    if (drag.moved || Math.hypot(dx, dy) > 4) {
      drag.moved = true; canvas.classList.add('drag');
      r.cam.x -= dx / r.px; r.cam.y -= dy / r.px; r.clamp();
      drag.x = e.clientX; drag.y = e.clientY;
    }
  }
  const before = view.tool?.at;
  view.hover = r.toWorld(e.clientX, e.clientY); aim();
  if (view.tool?.kind === 'blueprint') blueprints.move();
  if (['raise', 'favor', 'link', 'zone'].includes(view.tool?.kind)) hint();
  const now = view.tool?.at;
  if (now && (now.x !== before?.x || now.y !== before?.y)) {
    if (drag?.paint && before && BUILDINGS[view.tool.id].drag) { // hızlı harekette boşluk kalmasın
      let { x, y } = before;
      while (x !== now.x || y !== now.y) {
        if (Math.abs(now.x - x) > Math.abs(now.y - y)) x += Math.sign(now.x - x); else y += Math.sign(now.y - y);
        put2(view.tool.id, x, y);
      }
      refresh();
    }
    hint();
  }
});
const release = (e) => {
  if (view.tool?.kind === 'blueprint' && drag?.paint) blueprints.release(e.type !== 'pointerup');
  if (view.tool?.id === 'channel' && view.tool.from) { const a = view.tool.from, h = view.hover; view.tool.from = null; if (e.type === 'pointerup' && playing) { const c = world.doDivine('channel', a.x, a.y, { x2: h.x, y2: h.y }); if (!c.ok) { message(`${c.reason}.`, 'warning'); sound.play('no'); } refresh(); } hint(); }
  if (view.tool?.kind === 'raise' && view.tool.from) { if (e.type === 'pointerup' && playing) raise(inArea(view.tool)); view.tool.from = null; hint(); }
  if (view.tool?.kind === 'favor' && view.tool.from) { if (e.type === 'pointerup' && playing) favorArea(favBox(view.tool)); view.tool.from = null; hint(); }
  if (view.tool?.kind === 'zone' && view.tool.from) { if (e.type === 'pointerup' && playing) { const c = world.paintZone(view.tool.zone, ...favBox(view.tool)), z = ZONES[view.tool.zone].name.toLocaleLowerCase('tr'); sound.play(c.ok ? 'place' : 'no'); message(c.ok ? (c.off ? `${c.n} karedeki ${z} kaldırıldı.` : `${c.n} kare ${z} oldu.`) : `${c.reason}.`, c.ok ? 'good' : 'warning'); } view.tool.from = null; hint(); }
  if (view.tool?.kind === 'squad' && view.tool.from) { if (e.type === 'pointerup' && playing) squadUp(view.tool, e.shiftKey); view.tool.from = null; }
  if (drag && !drag.paint && !drag.moved && e.type === 'pointerup' && playing) { if (drag.button === 2) setTool(null); else if (drag.button === 0) select(); }
  drag = null; canvas.classList.remove('drag');
};
canvas.addEventListener('pointerup', release);
canvas.addEventListener('pointercancel', release);
canvas.addEventListener('contextmenu', (e) => e.preventDefault());
canvas.addEventListener('wheel', (e) => { e.preventDefault(); r.zoomAt(e.clientX, e.clientY, Math.exp(-e.deltaY * 0.0012)); }, { passive: false });
const miniGo = (e) => { if (e.buttons & 1) { const b = $('minimap').getBoundingClientRect(); const v = r.miniView(); r.cam.x = v.x + ((e.clientX - b.left) / b.width) * v.n; r.cam.y = v.y + ((e.clientY - b.top) / b.height) * v.n; r.clamp(); } };
$('minimap').addEventListener('pointerdown', miniGo);
$('minimap').addEventListener('pointermove', miniGo);
addEventListener('resize', () => r.resize());
addEventListener('blur', () => held.clear());
addEventListener('keyup', (e) => held.delete(e.code));
addEventListener('keydown', (e) => {
  if (!playing || e.ctrlKey || e.metaKey || e.altKey) return;
  const menuOpen = !$('overlay').hidden;
  if (e.code === 'KeyM' && !e.repeat) return toggleMute();
  if (e.code === 'PageDown' || e.code === 'PageUp') { if (pages.flip(e.code === 'PageDown' ? 1 : -1)) e.preventDefault(); return; }
  const esc = e.code === 'Escape' || (e.code === 'Backspace' && !/^(INPUT|TEXTAREA)$/.test(e.target.tagName)); // tam ekranda Esc'i tarayıcı kapan yerlerde Geri tuşu aynı işi görür
  if (delve.on) { delve.keys(e); return; }
  if (mineView.on && (esc || e.code === 'KeyU')) return mineView.close();
  if ((room.on || inner.on) && esc) return (room.on ? room : inner).close();
  if (inner.on || room.on || mineView.on) return;
  if (e.code === 'KeyU' && playing && !e.ctrlKey && !e.metaKey && !(e.target instanceof HTMLInputElement)) { const pits = world.buildings.filter((b) => b.built && hasFloor(b.type)); const b = view.selected?.building && hasFloor(view.selected.building.type) && view.selected.building.built ? view.selected.building : pits[0]; if (b) enterRoom(b); else { message('Köyde henüz Maden yok.', 'warning'); sound.play('no'); } return; }
  if (!$('techs').hidden) { if ((esc || e.code === 'KeyT') && !e.repeat) closeTechs(); return; }
  if (esc) { if (e.repeat) return; if (!menuOpen && !$('larder').hidden) return void ($('larder').hidden = true); if (menuOpen) { $('overlay').hidden = true; setSpeed(lastSpeed || 1); } else if (view.tool || view.selected) { setTool(null); view.selected = null; info(); } else if (view.planning) setPlanning(false); else if (rightNow) closeRight(); else if (e.code === 'Escape') menu(); return; }
  if (e.code === 'F1') { e.preventDefault(); if (!menuOpen) help(); return; }
  if (menuOpen) return;
  if (blueprints.key(e)) return;
  held.add(e.code);
  if (e.code === 'Tab' && view.tool?.kind === 'build' && RECIPES[view.tool.id]) { e.preventDefault(); const id = view.tool.id, all = Object.keys(RECIPES[id]); return choose(id, all[(all.indexOf(matOf({ type: id, mat: chosen[id] })) + 1) % all.length]); }
  if (e.code === 'Tab' && view.tool?.kind === 'build' && BUILDINGS[view.tool.id].lode && view.tool.at) { e.preventDefault(); const d = BUILDINGS[view.tool.id], q = { ...view.tool.at, w: d.w, h: d.h, type: view.tool.id, vein: view.tool.vein }, all = world.lodesBy(q), now = world.lodeOf(q); if (all.length > 1) { view.tool.vein = world.veinKey(all[(all.findIndex((o) => world.veinKey(o) === world.veinKey(now)) + 1) % all.length]); hint(); } return; }
  if (e.code === 'Space') { e.preventDefault(); return askSpeed(speed ? 0 : lastSpeed || 1); }
  if (e.repeat) return;
  const k = e.code.replace(/^(Key|Digit|Numpad)/, '');
  if (k === 'T') return openTechs();
  if (k === 'J') return openTechs('ledger');
  if (k === 'N') return openTechs('circle');
  if (k === 'O') return setRoofs(!view.roofs);
  if (k === 'H') return setBare(!document.body.classList.contains('bare'));
  if (k === 'P') return setPlanning(!view.planning);
  if (k === 'L') { const ids = [null, ...Object.keys(LAYERS)]; return setLayer(ids[(ids.indexOf(view.layer) + 1) % ids.length]); }
  if (k === 'G') return nextOf();
  if (k === 'F') return setTool({ kind: 'favor', id: 'first' });
  if (k === 'B' && e.shiftKey) return setTool({ kind: 'squad', id: 'squad', ids: [] });
  if (k === 'X') return setTool({ kind: 'demolish', id: 'x' });
  if (/^\d$/.test(k)) { const x = inBar(tabNow)[(e.shiftKey ? 10 : 0) + (k === '0' ? 9 : k - 1)]; if (x) { shutBar(false); takeCard(x); } return; }
  if (k === 'Z' || k === 'C') { const all = [...$('tabs').children].filter((b) => !b.hidden).map((b) => b.dataset.tab), at = all.indexOf(tabNow); return setTab(at < 0 ? all[0] : all[(at + (k === 'C' ? 1 : all.length - 1)) % all.length]); }
  if (k === 'V') return copyTool();
  if (k === 'B') return blueprints.toggle();
  for (const [id, s] of Object.entries(SPELLS)) if (s.key === k) return setTool({ kind: 'spell', id });
});
/** Oyunun kendi duraklatmaları (menü, pencere). Birlikte oynarken bir kişinin menüsü herkesi durdurmaz. */
function setSpeed(s) { if (!net.on) applySpeed(s); }
/** Oyuncunun seçtiği hız; birlikte oynarken ortaktır. */
function askSpeed(s) { if (net.guest) return net.askSpeed(s); applySpeed(s); net.speed(s); }
function applySpeed(s) {
  if (s) lastSpeed = s;
  speed = s;
  for (const b of $('speed').querySelectorAll('[data-speed]')) b.classList.toggle('on', Number(b.dataset.speed) === s);
}
for (const b of $('speed').querySelectorAll('[data-speed]')) b.onclick = () => { askSpeed(Number(b.dataset.speed)); b.blur(); };
/** Tam ekranda Esc oyuna bırakılır: pencereleri kapatır. Tarayıcı bunu yalnız güvenli adreste (localhost, https) ve Chrome ile Edge'de destekler. */
const full = () => { const d = document; if (d.fullscreenElement) return void d.exitFullscreen(); d.documentElement.requestFullscreen?.().then(async () => { let ok = false; try { await navigator.keyboard.lock(['Escape']); ok = true; } catch { /* tarayıcı desteklemiyor */ } message(ok ? 'Esc artık oyundaki pencereleri kapatır. Tam ekrandan çıkmak için Esc\'e basılı tut ya da F11\'e bas.' : 'Bu tarayıcı Esc\'i oyuna bırakmıyor. Pencereleri Geri tuşuyla (Backspace) kapat, tam ekrandan çıkmazsın.', 'info'); }, () => message('Tarayıcı tam ekrana izin vermedi. Oyunu Chrome ya da Edge ile aç.', 'warning')); };
addEventListener('keydown', (e) => { if (e.code === 'F11') { e.preventDefault(); if (!e.repeat) full(); } }); // F11'i de oyun açar, yoksa Esc'i tutamaz
/** H: haritaya bakmak için bütün kutuları gizler. */
function setBare(v) { document.body.classList.toggle('bare', v); if (v) message('Kutular gizlendi. H ile geri gelir.', 'info'); }
$('fullBtn').onclick = (e) => {
  const was = !!document.fullscreenElement; full(); e.currentTarget.blur();
  setTimeout(() => { if (!was && !document.fullscreenElement) message('Tam ekran burada açılamadı. Oyunu Chrome ya da Edge ile aç.', 'warning'); }, 1500); // gömülü pencereler isteği sessizce yutar
};
document.addEventListener('fullscreenchange', () => { $('fullBtn').classList.toggle('on', !!document.fullscreenElement); if (!document.fullscreenElement) navigator.keyboard?.unlock?.(); });
$('menuBtn').onclick = menu; $('helpBtn').onclick = () => help();
$('soundBtn').onclick = (e) => { toggleMute(); e.currentTarget.blur(); };
soundButton();

// ---------- planlama ve katmanlar ----------
for (const [id, d] of Object.entries(LAYERS)) {
  const b = el('button', '', d.name);
  b.dataset.id = id; b.title = `${d.name} (L ile sırayla)`;
  b.onclick = () => { setLayer(view.layer === id ? null : id); b.blur(); };
  $('layers').append(b);
}
const roofBtn = el('button', 'roofs', 'Çatıları aç'); roofBtn.title = 'Binaların içini haritada gösterir (O)'; roofBtn.setAttribute('aria-pressed', false); roofBtn.onclick = () => { setRoofs(!view.roofs); roofBtn.blur(); }; $('layers').append(roofBtn);
function setRoofs(v) { view.roofs = v; roofBtn.classList.toggle('on', v); roofBtn.setAttribute('aria-pressed', v); }
function setLayer(id) {
  view.layer = id;
  for (const b of $('layers').children) if (b !== roofBtn) { b.classList.toggle('on', b.dataset.id === id); b.setAttribute('aria-pressed', b.dataset.id === id); }
  $('legend').hidden = !id; $('legend').textContent = id ? LAYERS[id].text : '';
}
function setPlanning(v) {
  view.planning = v;
  $('planBtn').classList.toggle('plan', v); $('planBtn').setAttribute('aria-pressed', v);
  $('planBtn').textContent = v ? 'Planlama açık (P)' : 'Planlama (P)';
  if (world) { hint(); planPanel(); }
}
$('planBtn').onclick = (e) => { setPlanning(!view.planning); e.currentTarget.blur(); };
for (const [k, name] of Object.entries(REBUILD)) { const b = el('button', '', name); b.dataset.id = k; b.title = { off: 'Sabah raporundaki düğmeyle sen eklersin.', walls: 'Gece yıkılan duvar, sur, kapı, tuzak ve hendek sabah aynı yere, aynı seviyede kurulur.', all: 'Gece yıkılan her bina sabah aynı yere, aynı seviyede kurulur.' }[k]; b.onclick = () => { world.assign(null, 'rebuild', k); planPanel(); b.blur(); }; $('rebuild').append(b); }
function liftPanel() {
  for (const b of $('rebuild').children) { b.classList.toggle('on', b.dataset.id === world.rebuild); b.setAttribute('aria-pressed', b.dataset.id === world.rebuild); }
  const box = $('liftInfo'), list = world.lifts.map((id) => world.byId.get(id)).filter(Boolean), need = world.raiseCost(list), key = JSON.stringify([list.length, need, Object.keys(need).map((k) => world.res[k] < need[k])]);
  box.hidden = !list.length;
  if (box.dataset.k === key) return;
  box.dataset.k = key;
  const row = el('div', 'needs'), x = el('button', '', 'Yükseltmeyi iptal et'); x.onclick = () => { world.assign(null, 'lifts', []); refresh(); };
  for (const [k, c] of Object.entries(need)) { const m = el('span', `mat${world.res[k] < c ? ' no' : ''}`); m.append(symbol(k), String(c)); row.append(m); }
  box.replaceChildren(el('p', '', `${list.length} yükseltme sırada, gereken:`), row, x);
}
function planPanel() {
  liftPanel();
  const box = $('planInfo'), n = world.plans.length, need = {};
  box.hidden = !n && !view.planning;
  for (const p of world.plans) for (const [k, c] of Object.entries(buildCost(p.type, p.mat))) need[k] = (need[k] ?? 0) + c;
  const key = JSON.stringify([n, need, Object.keys(need).map((k) => world.res[k] < need[k]), world.buildings.filter((b) => CRAFT[b.type]).length]);
  if (box.dataset.k === key) return;
  box.dataset.k = key;
  if (!n) return box.replaceChildren(el('p', 'dim', 'Aşağıdan bina seçip yerini işaretle.'));
  const row = el('div', 'needs'), x = el('button', '', 'Planları sil');
  for (const [k, c] of Object.entries(need)) { const m = el('span', `mat${world.res[k] < c ? ' no' : ''}`); m.append(symbol(k), String(c)); row.append(m); }
  x.onclick = () => { world.clearPlans(); view.selected = null; refresh(); };
  const shop = Object.keys(CRAFT).find((t) => { const [k] = CRAFT[t].make; return world.res[k] < need[k] && !world.buildings.some((b) => b.type === t) && !world.plans.some((p) => p.type === t); });
  box.replaceChildren(el('p', '', `${n} plan sırada, gereken:`), row, ...(shop ? [el('p', 'dim', `${RES[CRAFT[shop].make[0]][0]} için ${BUILDINGS[shop].name} kur.`)] : []), x);
}

// ---------- Gelişim ekranı: çağlar, buluşlar, komşular, tarih (açıkken oyun durur) ----------
let resume = 0, screenTab = 'ages';
const techs = techUi({ el, symbol, world: () => world, bar: (n) => bar(n), costRow: (...a) => costRow(...a), nameLink: (...a) => nameLink(...a), refresh: () => refresh(), redraw: () => drawTechs(), sound: (n) => sound.play(n), goTo: (id) => goTo(id) });
const room = roomUi({ el, symbol, world: () => world, nameLink: (id, n) => { const q = nameLink(id, n), go = q.onclick; if (go) q.onclick = (e) => { room.close(); go(e); }; return q; }, sound: (n) => sound.play(n), onClose: () => canvas.focus?.() });
const mineView = mineUi({ el, world: () => world, nameLink: (id, n) => { const q = nameLink(id, n), go = q.onclick; if (go) q.onclick = (e) => { mineView.close(); go(e); }; return q; }, sound: (n) => sound.play(n), low: (k) => lowName(k), icon: (k) => symbol(k), message: (...a) => message(...a), onClose: () => canvas.focus?.() });
const inner = insideUi({ el, calm: () => looks.calm, world: () => world, nameLink: (id, n) => { const q = nameLink(id, n), go = q.onclick; if (go) q.onclick = (e) => { inner.close(); go(e); }; return q; }, sound: (n) => sound.play(n), low: (k) => lowName(k), doing: (v) => (v.job ? doingOf(v.job) : 'Çalışıyor'), titleOf: (b) => saga.nameOf(b) ?? BUILDINGS[b.type].name + LEVELS.names[b.lv], onClose: () => canvas.focus?.() });
const canEnter = (b) => b.type === 'tavern' || hasInside(b.type);
/** Seçili türün haritadaki sıradaki binasına gider. */
let nextAt = 0;
function nextOf() {
  const type = view.tool?.kind === 'build' ? view.tool.id : view.tool?.kind === 'link' ? 'stop' : view.selected?.building?.type; if (!type) return message('Önce alttan bir bina türü seç ya da haritada bir binaya tıkla.', 'info');
  const all = world.buildings.filter((b) => b.type === type); if (!all.length) return message(`Haritada ${BUILDINGS[type].name} yok.`, 'info');
  const b = all[(view.selected?.building ? all.indexOf(view.selected.building) + 1 : nextAt++) % all.length]; look(b.x + b.w / 2, b.y + b.h / 2); if (!view.tool) { view.selected = { building: b }; info(); } else view.ping = { x: b.x + b.w / 2, y: b.y + b.h / 2, t: performance.now() };
}
/** İmlecin altındaki durak ya da komşu yurdu; uygunluğu ve yolu bir kez hesaplanır. */
function linkCheck(t, fresh) {
  const h = view.hover, b = h && world.buildingAt(Math.floor(h.x), Math.floor(h.y)), q = h && !b && world.camps.find((o) => Math.hypot(o.x + 0.5 - h.x, o.y - h.y) < TRIBE.room + 0.8), ref = b?.type === 'stop' && b.id !== t.from ? b.id : q ? `camp:${q.id}` : null;
  if (ref !== t.ref || fresh) { t.ref = ref; t.check = ref ? world.canLink(world.byId.get(t.from), ref, t.car) : null; } return t.check;
}
function linkHint(t, h) {
  const v = VEHICLES[t.car], c = linkCheck(t), row = el('div', 'needs'); h.replaceChildren(el('div', '', t.ref ? `${v.name} hattı: ${world.endName(t.ref)}` : `${v.name} hattının öbür ucu neresi olsun? Bir durağa ya da dost bir komşu yurduna tıkla.`), el('div', 'dim', v.text));
  if (c?.cost) { for (const [k, n] of Object.entries(c.cost)) { const m = el('span', `mat${world.res[k] < n ? ' no' : ''}`); m.append(symbol(k), String(n)); row.append(m); } h.append(row, el('div', 'plan', `${c.path.length} kare, bir sefer yaklaşık ${Math.round(c.path.length / v.speed + ROUTE.load)} sn.`)); }
  if (c && !c.ok) h.append(el('div', 'no', `${c.reason}.`)); if (!t.ref && !world.buildings.some((b) => b.type === 'stop' && b.id !== t.from)) h.append(el('div', 'no', 'Haritada başka durak yok. Önce ikinci durağı kur.'));
}
/** Durak panelindeki hatlar: durum, araç değiştirme, kapatma ve yeni hat. */
function lineBox(b) {
  const box = el('div', 'routes'), rows = []; let key = '';
  const price = (cost) => Object.entries(cost).map(([k, n]) => `${n} ${lowName(k)}`).join(', ');
  box.update = () => {
    const list = world.linesOf(b), k = JSON.stringify([list.map((l) => [l.id, l.kind]), Object.values(VEHICLES).map((v) => world.knows(v.tech))]);
    if (k !== key) {
      key = k; rows.length = 0; box.replaceChildren(el('h3', '', list.length ? 'Hatlar' : 'Bu duraktan hat yok'));
      for (const l of list) {
        const card = el('div', 'route'), state = el('p', 'dim'), load = el('p', 'dim'), row = el('div', 'row'), far = l.a === b.id ? l.b : l.a;
        for (const [id, v] of Object.entries(VEHICLES)) if (id !== l.kind) { const q = el('button', '', `${v.name} yap`); q.onmouseenter = () => { const c = world.canRefit(l, id); q.title = `${v.text}${c.cost ? ` Bedeli: ${price(c.cost)}.` : ''}${c.ok ? '' : ` ${c.reason}.`}`; }; q.disabled = !world.knows(v.tech); if (q.disabled) q.title = `${v.needs} buluşu gerekli.`; q.onclick = () => { const c = world.refitLine(l, id); if (c.ok) sound.play('place'); else { message(`${c.reason}.`, 'warning'); sound.play('no'); } refresh(); }; row.append(q); }
        const go = el('button', '', 'Öbür uca git'), cut = el('button', '', 'Hattı kapat'); go.onclick = () => { const e = world.endOf(far); if (e) look(e.x + 1, e.y + 1); if (typeof far === 'number') { view.selected = { building: e }; info(); } }; cut.title = 'Araç ve raylar kaldırılır, harcanan malzeme geri gelmez.'; cut.onclick = () => { world.dropLine(l); sound.play('click'); refresh(); }; row.append(go, cut);
        card.append(el('strong', '', `${VEHICLES[l.kind].name}: ${world.endName(far)}`), state, load, row); box.append(card); rows.push({ l, state, load });
      }
      const add = el('div', 'row'); for (const [id, v] of Object.entries(VEHICLES)) { const q = el('button', id === 'cart' ? 'on' : '', `${v.name} hattı çek`); q.disabled = !world.knows(v.tech); q.title = q.disabled ? `${v.needs} buluşu gerekli.` : v.text; q.onclick = () => setTool({ kind: 'link', id: `link-${id}`, from: b.id, car: id }); add.append(q); } box.append(add);
    }
    for (const { l, state, load } of rows) { put(state, `${world.lineState(l)}. ${l.path.length} kare.`); const n = [...Object.entries(l.load), ...Object.entries(l.out ?? {})].filter(([, m]) => m >= 1), who = world.aboard(l).length; put(load, `Taşınan toplam: ${Math.floor(l.moved ?? 0)} mal, ${l.trips ?? 0} sefer.${l.sent >= 1 ? ` Dışarı götürdüğü: ${Math.floor(l.sent)} mal.` : ''}${n.length ? ` Araçta ${n.map(([a, m]) => `${Math.floor(m)} ${lowName(a)}`).join(', ')}.` : ''}${who ? ` ${who} yolcu var.` : ''}`); }
  };
  box.update(); return box;
}
function enterRoom(b) { setTool(null); view.follow = null; (b.type === 'tavern' ? room : hasFloor(b.type) ? mineView : inner).open(b); if (!speed) setSpeed(1); }
const city = cityUi({ el, symbol, resName, openWorth: { on: false }, world: () => world, bar: (n) => bar(n), refresh: () => refresh(), redraw: () => drawTechs(), sound: (n) => sound.play(n), goal: (g) => goalGo(g), look: (x, y) => { closeTechs(); setTool(null); look(x, y); view.spot = { x, y, r: 3, title: 'Burası', till: performance.now() + 9000 }; refresh(); }, nameLink: (id, n) => nameLink(id, n), show: (b) => { closeTechs(); setTool(null); view.selected = { building: b }; look(b.x + b.w / 2, b.y + b.h / 2); refresh(); }, showLayer: (id) => { closeTechs(); setLayer(id); }, paint: (i) => { closeTechs(); setTool({ kind: 'zone', id: `zone${i}`, zone: i }); } });
const saga = sagaUi({ enter: () => enterSite(), el, symbol, icon, resName, world: () => world, bar: (n) => bar(n), costRow: (...a) => costRow(...a), refresh: () => refresh(), redraw: () => drawTechs(), look: (x, y, title = 'Burası') => { look(x, y); view.spot = { x, y, r: 1.8, title, till: performance.now() + 9000 }; }, sound: (n) => sound.play(n), no: (t) => { message(`${t}.`, 'warning'); sound.play('no'); }, build: (key) => { closeTechs(); setTool({ kind: 'build', id: 'device' }); chooseDevice(key); } });
const circle = circleUi({ el, symbol, world: () => world, bar: (n) => bar(n), refresh: () => refresh(), redraw: () => drawTechs(), sound: (n) => sound.play(n), no: (t) => { message(`${t}.`, 'warning'); sound.play('no'); }, nameLink: (id, n) => nameLink(id, n), show: (s) => showSpot(s), turn: () => pages.reset('techCard'), pick: (id) => { if (!$('techs').hidden) closeTechs(); jumpBar(id); takeCard(cardOf.get(id)); }, paint: (i) => { closeTechs(); setTool({ kind: 'zone', id: `zone-${i}`, zone: i }); } });
const delve = delveUi({ el, symbol, resName, calm: () => looks.calm, world: () => world, bar: (n) => bar(n), refresh: () => refresh(), sound: (n) => sound.play(n), no: (t) => { message(`${t}.`, 'warning'); sound.play('no'); }, linked: (o) => { const d = el('span'); let at = 0; for (const [i, len, id] of o.who ?? []) { const n = o.text.slice(i, i + len); d.append(o.text.slice(at, i), el('b', '', n)); at = i + len; } d.append(o.text.slice(at)); return [d]; }, nameLink: (id, n) => { const q = nameLink(id, n), go = q.onclick; if (go) q.onclick = (e) => { delve.close(); go(e); }; return q; } });
const enterSite = () => { if (!$('techs').hidden) closeTechs(); setTool(null); delve.open(); };
const realm = realmUi({ el, enter: enterSite, symbol, resName, world: () => world, refresh: () => refresh(), redraw: () => drawTechs(), sound: (n) => sound.play(n), no: (t) => { message(`${t}.`, 'warning'); sound.play('no'); }, nameLink: (id, n) => nameLink(id, n) });
const moving = moveUi({ el, symbol, resName, world: () => world, close: () => { if (!$('techs').hidden) closeTechs(); }, look: (x, y) => { if (!$('techs').hidden) closeTechs(); setTool(null); look(x, y); view.trek = world.move ? { x: r.cam.x, y: r.cam.y } : null; refresh(); }, refresh: () => refresh(), redraw: () => { if (!$('techs').hidden) drawTechs(); }, sound: (n) => sound.play(n), no: (t) => { message(`${t}.`, 'warning'); sound.play('no'); } });
/** Kamera göç kervanını izler; oyuncu haritayı oynatınca bırakır. */
function followTrek() {
  const q = view.trek; if (!q) return; if (!world.move || Math.hypot(r.cam.x - q.x, r.cam.y - q.y) > 0.01) { if (!world.move && Math.hypot(r.cam.x - q.x, r.cam.y - q.y) <= 0.01) look(world.hx, world.hy); view.trek = null; return; }
  const p = world.movePoint(world.move.d); look(p.x, p.y); q.x = r.cam.x; q.y = r.cam.y;
}
const SCREENS = { circle: ['Meclis', () => circle.box()], move: ['Göç', () => moving.box()], realm: ['Uzak diyarlar', () => realm.box()], ages: ['Çağlar', ageBox], tech: ['Buluşlar', () => techs.box()], invent: ['İcatlar', () => saga.inventBox()], allies: ['Komşular', allyBox], boons: ['Nimetler', boonBox], lord: ['Karanlık', () => saga.lordBox()], city: ['Şehir', () => city.box()], chron: ['Köyün tarihi', chronBox],
  ledger: ['Gidişat', () => ledgerBox(world, { el, symbol, icon, go: goalGo, save, message, show: showSpot })], builds: ['Binalar', buildsBox] };
const idleLore = () => world.has('library') && !world.tech.active && Object.keys(TECHS).some((id) => world.canResearch(id).ok);
function openTechs(tab) {
  if (!playing) return;
  if (typeof tab === 'string') screenTab = tab; else if (world.offer) screenTab = 'boons'; else if (world.canAdvance().ok) screenTab = 'ages';
  if ($('techs').hidden) { resume = speed; const keep = lastSpeed; setSpeed(0); lastSpeed = keep; }
  setTool(null); $('larder').hidden = true; $('techs').hidden = false; techs.reset(); pages.reset(); drawTechs();
  $('techCard').querySelector('.screens .on').focus({ preventScroll: true });
}
function closeTechs() { $('techs').hidden = true; setSpeed(resume); refresh(); }
function drawTechs() {
  const head = el('header'), x = el('button', '', 'Kapat'), tabs = el('div', 'screens');
  x.onclick = closeTechs;
  for (const [id, [name]] of Object.entries(SCREENS)) {
    const b = el('button', id === screenTab ? 'on' : '', name); b.setAttribute('aria-pressed', id === screenTab);
    if (id !== screenTab && (id === 'ages' ? world.canAdvance().ok : id === 'boons' ? !!world.offer : id === 'circle' ? world.circle.works.some((w) => w.state === 'ask') : id === 'tech' && idleLore())) b.classList.add('call');
    b.onclick = () => { screenTab = id; pages.reset('techCard'); drawTechs(); $('techCard').querySelector('.screens .on').focus(); }; tabs.append(b);
  }
  head.append(tabs, x);
  $('techCard').replaceChildren(head, SCREENS[screenTab][1]()); pages.tick();
}
const costRow = (cost, cls = 'costs') => { const row = el('span', cls); for (const [k, n] of Object.entries(cost)) { const m = el('span', `mat${world.res[k] < n ? ' no' : ''}`); m.append(symbol(k), `${n} ${RES[k][0]}`); row.append(m); } return row; };
const bar = (share) => { const m = el('span', 'meter'), i = el('i'); i.style.width = `${Math.min(1, share) * 100}%`; m.append(i); return m; };
/** Hedefe tıklanınca: ilgili binayı ele alır ya da ilgili ekranı açar. */
function goalGo(go) {
  if (go === 'tech') return openTechs('tech');
  if (!$('techs').hidden) closeTechs();
  if (go === 'folk') return openFolk(); if (go === 'city') return openTechs('city');
  if (go !== 'level') return pickBuild(go);
  const b = world.buildings.filter((q) => q.built && !world.isBarrier(q.type) && BUILDINGS[q.type].up && q.up === undefined && q.lv < LEVELS.max).sort((p, q) => p.lv - q.lv)[0];
  if (!b) return message('Yükseltilecek bina kalmadı.', 'info');
  setTool(null); view.selected = { building: b }; look(b.x + b.w / 2, b.y + b.h / 2); refresh();
}
const pickBuild = (id) => { if (!(view.tool?.kind === 'build' && view.tool.id === id)) setTool({ kind: 'build', id }); };
const look = (x, y) => { r.cam.x = x; r.cam.y = y; r.clamp(); };
/** Nimetler: sunulan üç kart ve alınanlar. */
function boonBox() {
  const box = el('div', 'page'), left = world.seasonLeft;
  const card = (tag, id) => { const d = BOONS[id], c = el(tag, tag === 'button' ? 'ready' : 'have'), t = el('strong'); t.append(symbol(d.icon), d.name); c.append(t, el('span', '', d.text)); return c; };
  if (world.offer) {
    const row = el('div', 'paths boons');
    for (const id of world.offer) { const b = card('button', id); b.onclick = () => { if (!world.chooseBoon(id).ok) return; message(`Köyün yeni nimeti: ${BOONS[id].name}.`, 'good'); if (world.offer) drawTechs(); else { closeTechs(); look(world.center.x + 1.5, world.center.y + 1.5); } }; row.append(b); }
    box.append(el('h2', '', 'Büyük geceyi atlattınız, bir nimet seç'), el('p', 'dim', 'Nimet oyun boyunca sürer. Şimdi karar vermek istemezsen kapat, kartlar burada bekler.'), row);
  } else box.append(el('h2', '', left === 1 ? 'Bu gece büyük gece' : `Büyük geceye ${left - 1} gün var`), el('p', 'dim', 'Her mevsimin son gecesi düşman kalabalık gelir. Atlatırsan üç nimetten birini seçersin, ertesi gece de sakin geçer.'));
  box.append(el('h2', '', 'Köyün nimetleri'));
  if (!world.boons.length) { box.append(el('p', 'dim', 'Henüz nimetin yok.')); return box; }
  const own = el('div', 'paths'); for (const id of world.boons) own.append(card('div', id)); box.append(own); return box;
}
/** Çağlar: zaman çizgisi, hedefler ve seçilecek yol. */
function ageBox() {
  const box = el('div', 'page'), line = el('ol', 'ages'), next = AGES[world.age + 1], c = world.canAdvance();
  AGES.forEach((a, i) => {
    const li = el('li', i < world.age ? 'past' : i === world.age ? 'now' : ''), p = PATHS[world.paths[i - 1]];
    li.append(el('strong', '', a.name), el('span', '', p ? `${p.name} yolu: ${p.text}` : a.text)); line.append(li);
  });
  box.append(line);
  if (!next) { box.append(el('p', 'lead', world.free ? 'Köyün en yüksek çağına ulaştı.' : 'Köyün en yüksek çağına ulaştı. Şimdi sıra karanlık çekirdeklerini söndürmekte.')); return box; }
  box.append(el('h2', '', c.ok ? `${next.name} için hazırsınız` : `${next.name} için ${c.need - c.done} hedef daha`), el('p', 'dim', `${world.ageGoals().length} hedeften ${c.need} tanesi yeter. Bir hedefe tıklayınca nereden yapılacağı açılır.`));
  const goals = el('div', 'goals'), paths = el('div', 'paths');
  for (const g of world.ageGoals()) {
    const b = el('button', g.done ? 'ok' : ''); b.append(el('span', '', `${g.done ? '✓ ' : ''}${g.text}`), el('b', '', `${g.now}/${g.need}`), bar(g.now / g.need)); b.disabled = g.done; b.onclick = () => goalGo(g.go); goals.append(b);
  }
  box.append(goals, el('h2', '', 'Yolunu seç'), el('p', 'dim', `Seçim kalıcıdır, üçü de iyidir. Ayrıca köy ${AGE.room} kişilik yer kazanır ve ${Object.entries(next.gift).map(([k, n]) => `${n} ${RES[k][0].toLocaleLowerCase('tr')}`).join(', ')} gelir.`));
  for (const [id, p] of Object.entries(PATHS)) if (p.age === world.age + 1) {
    const b = el('button', c.ok ? 'ready' : ''), t = el('strong'); t.append(symbol(p.icon), `${p.name} yolu`); b.append(t, el('span', '', p.text)); b.disabled = !c.ok;
    b.onclick = () => { if (world.advance(id).ok) { closeTechs(); look(world.center.x + 1.5, world.center.y + 1.5); } }; paths.append(b);
  }
  box.append(paths); return box;
}
/** Komşu köyler: hediye, takas, bilgin ve düğün. */
let allyNow = '';
function allyBox() {
  const box = el('div', 'page'), tabs = el('div', 'screens sub'), row = el('div', 'allies'), a = world.allyOf(allyNow) ?? world.allies[0], camp = world.campOf(a.id), redraw = () => drawTechs(), both = el('section', 'ally'), side = el('section', 'ally');
  for (const o of world.allies) { const b = el('button', o === a ? 'on' : '', ALLIES[o.id].name); b.append(el('small', '', ` ${world.bondName(o)}, ${o.bond}`)); b.onclick = () => { allyNow = o.id; pages.reset('techCard'); redraw(); }; tabs.append(b); }
  if (camp) { const b = el('button', '', 'Yurdunu göster'); b.onclick = () => showSpot({ x: camp.x + 0.5, y: camp.y + 0.5, r: TRIBE.room, title: ALLIES[a.id].name, icon: ALLIES[a.id].gives, lines: [ALLIES[a.id].text, `${world.bondName(a)}, dostluk ${a.bond}. Yurtta ${world.campFolk(camp).length} kişi var.`] }); tabs.append(b); }
  saga.together(both, a, redraw); saga.views(side, a, nameLink); side.append(el('h3', '', 'Siyaset')); row.append(allyCard(a, redraw, side), both, side);
  box.append(tabs, el('p', 'dim', 'Her köye günde bir ulak yollayabilirsin. Uzun süre ilgilenmezsen dostluk soğur, birine yaklaşınca rakibi kıskanır.'), row); return box;
}
/** Bir komşunun kartı: Gelişim penceresinde ve haritadaki yurdun panelinde aynısı görünür. */
function allyCard(a, redraw, pol = null) { // pol: siyaset bölümü ayrı kutuya istenirse
  {
    const camp = world.campOf(a.id), d = ALLIES[a.id], c = el('section', 'ally'), head = el('h2'), low = (k) => RES[k][0].toLocaleLowerCase('tr'); head.append(symbol(d.gives), d.name);
    c.append(head, el('p', 'dim', d.text), el('p', '', a.bond >= ALLY.kin ? `Kardeş köy, her sabah ${ALLY.daily} ${low(d.gives)} yollar.` : `Dostluk ${a.bond}/100. Kardeş köy olmak için ${ALLY.kin} gerek.`), bar(a.bond / 100));
    for (const [act, name, what] of [['gift', 'Hediye yolla', `${ALLY.gift} ${low(d.likes)} ver, yarın ${ALLY.reply} ${low(d.gives)} gelir`], ['trade', 'Takas yap', `${ALLY.trade} ${low(d.likes)} ver, ${world.tradeGain(a)} ${low(d.gives)} al`], ['sage', 'Bilgin çağır', 'Bir buluş için büyük bir fikir getirir'], ['wed', 'Düğün yap', 'Güçlü genli biri gelir, bir bekârla evlenir'], ...(camp ? [['invite', 'Aile çağır', `${TRIBE.food} tahıl yolluk ver, ${TRIBES[a.id].folk.toLocaleLowerCase('tr')}ndan bir aile yürüyüp köye yerleşir`]] : [])]) {
      const ok = act === 'invite' ? world.canInvite(a) : world.canDeal(a, act), b = el('button', 'deed'); b.append(el('strong', '', name), el('span', '', ok.ok ? what : `${what}. ${ok.reason}.`)); b.disabled = !ok.ok;
      b.onclick = () => { if ((act === 'invite' ? world.invite(a) : world.dealWith(a, act)).ok) sound.play('deal'); redraw(); refresh(); }; c.append(b);
    }
    const deals = el('div', 'treaties'); deals.append(el('strong', '', 'Ticaret anlaşması'), el('span', 'dim', `Her sabah kendiliğinden değişim. ${world.treaties.length}/${world.treatyMost} anlaşma sürüyor.`));
    world.treatiesOf(a).forEach((t, i) => { const on = a.treaty?.i === i, can = world.canTreaty(a, i), b = el('button', `deed${on ? ' on' : ''}`), line = el('strong'); line.append(symbol(t.give), `${t.a} ${low(t.give)} → `, symbol(t.get), `${t.b} ${low(t.get)}`); b.append(line, el('span', '', on ? `${a.treaty.n} gündür sürüyor. Bitirmek için tıkla.` : can.ok ? 'Anlaşma yap' : `${can.reason}.`)); b.disabled = !on && !can.ok; b.onclick = () => { if ((on ? world.endTreaty(a) : world.signTreaty(a, i)).ok) sound.play('deal'); redraw(); refresh(); }; deals.append(b); }); c.append(deals);
    saga.politics(pol ?? c, a, redraw);
    const d2 = el('div', 'treaties');
    d2.append(el('strong', '', 'İleri diplomasi'), el('span', 'dim', a.culture ? `Kültür armağanı açık (+%8 ${TRADES[TRIBES[a.id].skill]} ustalığı).` : 'Sınır Panayırı ile kalıcı kültür ustalığı açılır.'));
    for (const [name, what, check, run] of [
      ['Ortak savaş seferi', `${DIPLO2.crusadeFood} tahıl ve ${DIPLO2.crusadeGold} altınla 3 müttefik savaşçı gelir ve karanlık cepheyi döver`, world.canCallCrusade(a), () => world.callAlliedCrusade(a)],
      ['Sınır panayırı kur', `${DIPLO2.fairFood} tahıl ve ${DIPLO2.fairWood} odunla +${DIPLO2.fairGold} altın, +${DIPLO2.fairMood} moral ve kültür ustalığı`, world.canHostBorderFair(a), () => world.hostBorderFair(a)],
      ['Çırak takası', `${DIPLO2.apprenticeGold} altınla bir köylüye +${DIPLO2.apprenticeXp} ${TRADES[TRIBES[a.id].skill]} ustalığı kazandırır`, world.canTradeApprentice(a), () => world.tradeApprentice(a)],
    ]) {
      const b = el('button', 'deed');
      b.append(el('strong', '', name), el('span', '', check.ok ? what : `${what}. ${check.reason}.`));
      b.disabled = !check.ok;
      b.onclick = () => { if (run().ok) sound.play('deal'); redraw(); refresh(); };
      d2.append(b);
    }
    c.append(d2);
    return c;
  }
}
/** Oyundaki bütün binalar sekme sekme: kurulu, kurulabilir ya da neyle açılacağı. */
let buildsTab = 'food';
function buildsBox() {
  const box = el('div', 'page'), tabs = el('div', 'screens sub'), row = el('div', 'allbuilds'), all = Object.values(BAR).flatMap((q) => q.cards), open = all.filter((id) => !lockOf(id)).length;
  for (const [t, q] of Object.entries(BAR)) { const b = el('button', t === buildsTab ? 'on' : '', q.name); b.append(el('small', '', ` ${q.cards.filter((id) => !lockOf(id)).length}/${q.cards.length}`)); b.onclick = () => { buildsTab = t; pages.reset('techCard'); drawTechs(); }; tabs.append(b); }
  for (const id of BAR[buildsTab].cards) { const n = world.count(id), lock = lockOf(id), b = el('button', `onebuild${lock ? ' shut' : ''}`), c = el('canvas'); icon(id, c); b.append(c, el('strong', '', BUILDINGS[id].name), el('b', n ? 'did' : lock ? 'why' : 'can', n ? `Köyde ${n} tane` : lock ? `${lock}.` : 'Kurulabilir'), el('span', 'dim', BUILDINGS[id].desc)); b.title = n ? 'Haritadaki yerine git' : lock ? 'Nasıl açılacağını gör' : 'Eline al'; b.onclick = () => (lock && !n ? pathCard(id) : goTo(id)); row.append(b); }
  box.append(el('p', 'dim', `Oyunda ${all.length} bina var, ${open} tanesi şu an kurulabilir. Kalanlar çağ atlayınca ya da buluşlarla açılır; soluk olana tıklarsan yolunu görürsün.`), tabs, row); return box;
}
/** Kronik ve Köy Nişanları: en yeni olay üstte. */
const HONOR_KEY = 'koyatesi.nisan';
function savedHonors() { try { return new Set(JSON.parse(localStorage.getItem(HONOR_KEY) ?? '[]')); } catch { return new Set(); } }
function syncHonors(ids) { const all = savedHonors(); for (const id of ids ?? []) all.add(id); try { localStorage.setItem(HONOR_KEY, JSON.stringify([...all])); } catch { /* depolama kapalı */ } return all; }
function chronBox() {
  const box = el('div', 'page'), list = el('ol', 'chron'), earned = world.honors ?? [], forever = syncHonors(earned);
  const grid = el('div', 'honors');
  for (const a of ACHIEVEMENTS) {
    const now = earned.includes(a.id), ever = forever.has(a.id);
    const card = el('div', `honor${now ? ' on' : ever ? ' ever' : ''}`);
    const head = el('strong'); head.append(symbol(a.icon), a.name);
    card.append(head, el('span', 'dim', a.text));
    grid.append(card);
  }
  box.append(
    el('h2', '', `Köy Nişanları (${earned.length}/${ACHIEVEMENTS.length}, kalıcı: ${forever.size})`),
    grid,
    el('h2', '', 'Köy Kronikleri'),
    el('p', 'lead', world.has('monument') ? `Anıt Taşı bu tarihi anlatıyor: her sabah moral +${world.pride()}.` : 'Bir Anıt Taşı dikersen köy tarihiyle gurur duyar ve her sabah moral kazanır.'),
    list,
  );
  for (const q of [...world.chron].reverse()) { const li = el('li'), t = el('span'); t.append(...linked(q)); li.append(symbol(q.icon), el('b', '', `${q.day}. gün`), t); list.append(li); }
  return box;
}
$('techBtn').onclick = (e) => { e.currentTarget.blur(); openTechs(); };
$('techs').onclick = (e) => { if (e.target === $('techs')) closeTechs(); };
function techButton() {
  const b = $('techBtn'), a = world.tech.active;
  const text = a ? `${TECHS[a].name} %${Math.floor((world.tech.progress / world.techWork(a)) * 100)}` : 'Gelişim';
  if (b.dataset.t !== text) { b.dataset.t = text; b.replaceChildren(symbol('lore'), text); }
  b.classList.toggle('call', world.canAdvance().ok || !!world.offer || idleLore());
}

// ---------- paneller ----------
// Sol sütun üç sekmedir: bir anda biri açıktır, açık sekmeye yeniden basınca kapanır. Seçim saklanır.
const LEFT_KEY = 'koyatesi.sol2'; let leftTab = ''; // ilk açılışta kapalıdır, harita açık kalır
try { leftTab = localStorage.getItem(LEFT_KEY) ?? leftTab; } catch { /* depolama kapalı */ }
function setLeft(id, remember = true) { leftTab = id; for (const b of $('leftTabs').querySelectorAll('button')) { b.classList.toggle('on', b.dataset.p === id); b.setAttribute('aria-expanded', b.dataset.p === id); $(b.dataset.p).hidden = b.dataset.p !== id; } if (remember) try { localStorage.setItem(LEFT_KEY, id); } catch { /* depolama kapalı */ } }
for (const b of $('leftTabs').querySelectorAll('button')) b.onclick = () => { setLeft(leftTab === b.dataset.p ? '' : b.dataset.p); eventList(); b.blur(); };
setLeft(leftTab);
// Sağ sütunda bir anda tek kutu durur; ötekiler sekme olarak bekler. Yeni karar ve olay kendiliğinden açılır, rapor yalnızca işaretlenir.
const RIGHT = { info: 'Seçili', spot: 'Gösterilen', asks: 'Karar', event: 'Olay', grid: 'Enerji', report: 'Rapor' }, fresh = new Set(), told = {}; let rightNow = '', rightSel = null;
for (const id in RIGHT) { const b = el('button', '', RIGHT[id]); b.dataset.p = id; b.onclick = () => { setRight(rightNow === id ? '' : id); b.blur(); }; $('rightTabs').append(b); }
{ const x = el('button', 'x', '✕'); x.title = 'Kapat (Esc)'; x.setAttribute('aria-label', 'Kutuyu kapat'); x.onclick = () => closeRight(); $('rightTabs').append(x); }
/** Açık kutuyu bitirir: seçim kalkar, işaret silinir, enerji katmanı kapanır. */
function closeRight() { if (rightNow === 'info') { view.selected = null; info(); } if (rightNow === 'spot') { view.spot = null; $('spot').hidden = true; } if (rightNow === 'grid') { $('grid').hidden = true; if (view.layer === 'power') setLayer(null); } if (rightNow === 'report') $('report').hidden = true; setRight(''); }
/** "Göster": kamera gider, yer haritada adıyla işaretli kalır, sağda ne olduğu ve ne yapılabileceği yazar. s: { x, y, r, title, icon, lines, who: [kişi], more: [düğüm], tiles } */
function showSpot(s) {
  if (!$('techs').hidden) closeTechs(); setTool(null); view.selected = null; view.spot = { x: s.x, y: s.y, r: s.r ?? 2, title: s.title, who: s.who?.map((v) => v.id), tiles: s.tiles }; look(s.x, s.y); if (r.cam.zoom < 1.7) { r.cam.zoom = 1.7; r.clamp(); }
  const box = $('spot'), h = el('h2'), back = el('button', '', 'Kamerayı oraya götür'); if (s.icon) h.append(symbol(s.icon)); h.append(s.title); box.replaceChildren(h, ...(s.lines ?? []).map((t) => el('p', '', t)));
  if (s.who?.length) { const p = el('p', 'chips'); p.append(el('span', 'dim', s.whoName ?? 'Yaşayanlar'), ...s.who.slice(0, 8).map((v) => nameLink(v.id, v.name))); if (s.who.length > 8) p.append(el('span', 'dim', `ve ${s.who.length - 8} kişi daha`)); box.append(p, el('p', 'dim', 'Haritada başlarında sarı ok var.')); }
  back.onclick = () => look(s.x, s.y); box.append(...(s.more ?? []), back); box.hidden = false; pages.reset('spot'); refresh(); setRight('spot');
}
function setRight(id) { rightNow = id; rightPanel(); pages.tick(); }
function rightPanel() {
  const has = (id) => !$(id).hidden, news = { asks: world.asks.at(-1)?.id, event: has('event') && `${world.event.id}/${world.event.ends}`, report: has('report') && $('report').dataset.day };
  if (view.selected && view.selected !== rightSel) { rightNow = 'info'; pages.reset('info'); } rightSel = view.selected;
  for (const k in news) if (news[k] && news[k] !== told[k]) { told[k] = news[k]; fresh.add(k); pages.reset(k); if (k !== 'report' && (!rightNow || !has(rightNow) || rightNow === 'report')) rightNow = k; }
  if (rightNow && !has(rightNow)) rightNow = ['asks', 'event'].find((k) => has(k) && fresh.has(k)) ?? '';
  fresh.delete(rightNow); let any = false;
  for (const b of $('rightTabs').children) { const id = b.dataset.p; if (!id) { b.hidden = !rightNow; continue; } const on = id === rightNow, n = id === 'asks' ? world.asks.length : 0; b.hidden = !has(id); any ||= !b.hidden; b.classList.toggle('on', on); b.classList.toggle('call', !on && fresh.has(id)); b.setAttribute('aria-expanded', on); put(b, n > 1 ? `Karar ${n}` : RIGHT[id]); $(id).classList.toggle('tucked', !on); }
  $('rightTabs').hidden = !any; if (view.spot?.till < performance.now()) view.spot = null;
}
// Küçük harita sol alttadır, kutular açılınca yer değiştirmez.
const MINI_KEY = 'koyatesi.kucukharita'; function setMini(v) { $('mini').classList.toggle('shut', !v); $('miniBtn').textContent = v ? '–' : 'Harita'; $('miniBtn').title = v ? 'Küçük haritayı gizle' : 'Küçük haritayı aç'; try { localStorage.setItem(MINI_KEY, v ? '1' : '0'); } catch { /* depolama kapalı */ } }
$('miniBtn').onclick = () => { setMini($('mini').classList.contains('shut')); $('miniBtn').blur(); }; { let v = true; try { v = localStorage.getItem(MINI_KEY) !== '0'; } catch { /* depolama kapalı */ } setMini(v); }
/** Hedefler ve köylülerin istekleri. Yalnızca değişince çizilir, yoksa tıklamalar kaçar. */
function goalPanel() {
  trials.hud(world);
  const c = world.canAdvance(), next = AGES[world.age + 1], goals = world.ageGoals(), state = world.orders.map((o) => world.orderState(o));
  const key = JSON.stringify([world.age, c.ok, goals.map((g) => g.now), world.orders.map((o, i) => [o.id, state[i].now]), world.day, world.iceBreak, world.rootsCut, world.circle.works.map((q) => q.state).join(), !!world.free, world.cores.filter((k) => k.hp > 0).length]), box = $('goalRows');
  if (box.dataset.k === key) return;
  document.querySelector('#leftTabs [data-p="goals"]').classList.toggle('call', c.ok || world.orders.some((o, i) => o.kind === 'give' && state[i].done));
  box.dataset.k = key; box.replaceChildren();
  if (world.free) box.append(el('p', '', world.rift ? `Yarık açık: köyün ${world.direction(world.rift)} yanında. Işık kulesiyle söndür.` : world.rootless ? 'Kara kökler kesildi. Karanlık bir daha dönmeyecek.' : `Karanlık uykuda. ${Math.max(1, world.free.next - world.day)} gün sonra yarık açılabilir.`));
  else if (!next) box.append(el('p', '', `Kalan çekirdek: ${world.cores.filter((k) => k.hp > 0).length}. Işık kulelerini onlara doğru uzat.`));
  else if (c.ok) { const b = el('button', 'on wide', `${next.name}: yolunu seç`); b.onclick = () => openTechs('ages'); box.append(b); }
  else {
    const p = el('p', 'dim', `${next.name} için ${c.done}/${c.need} hedef`); box.append(p, bar(c.done / c.need));
    for (const g of goals.filter((q) => !q.done).slice(0, 4)) { const b = el('button', 'goal'); b.append(el('span', '', g.text), el('b', '', `${g.now}/${g.need}`)); b.title = 'Tıklayınca nereden yapılacağı açılır'; b.onclick = () => { goalGo(g.go); b.blur(); }; box.append(b); }
  }
  const asks = world.circle.works.filter((w) => w.state === 'ask'), busy = world.circle.works.filter((w) => w.state === 'build' || w.state === 'wait'), hall = el('button', 'wide', asks.length ? `Meclis: ${asks.length} soru` : busy.length ? `Meclis: ${busy.map((w) => w.name).join(', ')}` : 'Meclis'); hall.title = 'Köylüler ne konuşuyor, ne kuruyor? (N)'; hall.onclick = () => openTechs('circle');
  const ice = world.season.id === 'winter' && world.river ? el('button', `wide${world.iceBreak ? ' on' : ''}`, world.iceBreak ? 'Akşamları buz kırılıyor' : 'Akşamları buzu kır') : null; if (ice) { ice.title = 'Nehir donunca düşman üstünden geçer. Buz kırılırsa gece ancak geçitten gelir, ama geç kalan köylü de geçemez.'; ice.onclick = () => { world.setIceBreak(!world.iceBreak); refresh(); }; }
  $('orders').replaceChildren(hall, ...(ice ? [ice] : []), ...asks.map((w) => circle.work(w)), ...(world.orders.length ? [el('h2', '', 'İstekler')] : []), ...world.orders.map((o, i) => {
    const d = el('div', 'order'), q = state[i], v = world.person(o.who), p = el('p'), foot = el('div', 'foot'), left = o.ends - world.day; if (v) p.append(nameLink(v.id, v.name), ': '); p.append(o.text);
    const gift = el('span', 'mat', 'Ödül '); for (const [k, n] of Object.entries(o.gift ?? {})) gift.append(symbol(k), `${n} `); if (o.idea) gift.append(symbol('lore'), 'fikir ');
    gift.append(symbol('mood')); gift.title = 'Köyün morali de artar'; d.append(p, gift, foot);
    if (o.kind === 'give') { const b = el('button', q.done ? 'on' : '', 'Ver '); b.append(symbol(o.k), `${o.n}`); b.disabled = !q.done; b.onclick = () => { if (world.fulfil(o).ok) refresh(); }; foot.append(b); }
    else { if (o.kind === 'build') { const b = el('button', '', 'Binayı seç'); b.onclick = () => { pickBuild(o.k); b.blur(); }; foot.append(b); } else foot.append(bar(q.now / q.need)); foot.append(el('b', '', `${q.now}/${q.need}`)); }
    foot.append(el('span', 'dim', left ? `${left} gün` : 'son gün')); return d;
  }));
}
/** Gece vardiyası düğmeleri. */
$('vigil').append(el('span', '', 'Gece vardiyası'), ...NIGHT.modes.map((m, i) => { const b = el('button', '', m.name); b.dataset.i = i; b.title = m.text; b.onclick = () => { world.setVigil(i); message(m.text, 'info'); refresh(); b.blur(); }; return b; }));
function buildJobs() {
  $('jobRows').replaceChildren(...JOB_KINDS.map((k) => {
    const row = el('div', 'job'), label = el('span', '', JOB_NAMES[k] + ' '), n = el('small'), pips = el('div', 'pips');
    n.id = 'n_' + k; label.append(n);
    const paint = () => [...pips.children].forEach((b, i) => b.classList.toggle('fill', i < world.priority[k]));
    for (let i = 1; i <= 3; i++) {
      const b = el('button');
      b.title = `${JOB_NAMES[k]}: öncelik ${i}. Aynısına basınca bir azalır.`; b.setAttribute('aria-label', b.title);
      b.onclick = () => { world.assign(null, 'priority', { ...world.priority, [k]: world.priority[k] === i ? i - 1 : i }); paint(); b.blur(); };
      pips.append(b);
    }
    row.append(label, pips); paint();
    return row;
  }));
}
/** Yeri (ya da kişisi) olan bildirime tıklayınca kamera oraya gider. */
function noticeRow(m) {
  const d = el('div', `msg ${m.level}`); d.append(...linked(m)); if (m.n > 1 && m.group === undefined) d.append(el('span', 'times', ` ×${m.n}`));
  if (m.at?.x !== undefined) {
    const go = () => { if (!world) return; const near = world.buildingAt(Math.floor(m.at.x), Math.floor(m.at.y)), p = el('p'); p.append(...linked(m)); showSpot({ ...m.at, title: near ? BUILDINGS[near.type].name : m.day ? `${m.day}. gün` : 'Burada', more: [p, ...(m.day ? [el('p', 'dim', `${m.day}. gün oldu.`)] : []), ...(near && near.type !== 'center' ? [(() => { const b = el('button', '', `${BUILDINGS[near.type].name} binasını aç`); b.onclick = () => { if (world.byId.has(near.id)) { view.selected = { building: near }; refresh(); } }; return b; })()] : [])] }); };
    d.classList.add('go'); d.tabIndex = 0; d.setAttribute('role', 'button'); d.title = 'Olay yerine git';
    d.onclick = (e) => { if (!e.target.closest('button')) go(); }; // isim bağları kendi işini yapar
    d.onkeydown = (e) => { if (e.code === 'Enter' && e.target === d) go(); };
  }
  d.title ||= d.textContent; return d;
}
const notices = new Notices(), rows = new Map(), still = () => playing && !speed; // rows: haber -> kutudaki satırı. Oyun duraklayınca süre de durur.
function message(text, level = 'info', who, at, group, event) { // event: köyde olan bir şey; değilse arayüz ipucudur
  notices.room = innerWidth > 1250 ? 4 : 2; // dar ekranda kutu iki satırlıktır
  const m = notices.push({ text, level, who, at: at?.x === undefined ? undefined : { x: at.x, y: at.y }, day: world?.day, group, brief: !event }), old = rows.get(m);
  if (old) { const d = noticeRow(m); old.replaceWith(d); rows.set(m, d); }
  drawNotices(); eventList();
}
function drawNotices() {
  for (const [m, d] of rows) if (!notices.shown.includes(m)) { rows.delete(m); if (m.left > 0) d.remove(); else { d.style.opacity = 0; setTimeout(() => d.remove(), 700); } }
  for (const m of notices.shown) if (!rows.has(m)) { const d = noticeRow(m); rows.set(m, d); $('messages').append(d); }
}
function fadeNotes(dt) { if (still() || !notices.shown.length) return; notices.tick(dt, (m) => rows.get(m)?.matches(':hover, :focus-within')); drawNotices(); } // okunurken kaybolmaz
/** Sol panelin Olay sekmesi: kaçırılan haberler de burada durur. */
function eventList() {
  const open = !$('events').hidden, tab = document.querySelector('#leftTabs [data-p="events"]'); if (open) notices.missed = 0;
  tab.classList.toggle('call', notices.missed > 0); tab.title = notices.missed ? `${notices.missed} uyarı kutuya sığmadı` : 'Son olaylar'; if (!open) return;
  const out = []; let day; for (const m of [...notices.past].reverse()) { if (m.day !== day) { day = m.day; if (day) out.push(el('h2', '', `${day}. gün`)); } out.push(noticeRow(m)); }
  $('eventRows').replaceChildren(...(out.length ? out : [el('p', 'dim', 'Henüz bir olay yok.')]));
}
const resNodes = {};
function chip(id, name, box = $('resources')) {
  const d = el('div', 'res'), b = el('b'), s = el('small');
  d.title = name; d.append(symbol(id), el('span', 'dim', name), b, s);
  if (id !== 'mood') { // tıklanınca ayrıntı ya da pazar açılır
    d.classList.add('open'); if (!['food', 'pop', 'power'].includes(id)) d.classList.add('sell'); d.tabIndex = 0; d.setAttribute('role', 'button');
    d.onclick = () => (id === 'power' ? showPower() : id === 'pop' ? openFolk() : id === 'food' ? toggleLarder(id) : openMarket(id));
    d.onkeydown = (e) => { if (e.code === 'Enter') d.onclick(); };
  }
  const f = el('span', 'fill'), i = el('i'); f.append(i); if (id === 'gold') f.hidden = true; d.append(f); // altının sınırı yok
  box.append(d); resNodes[id] = { d, b, s, f, i };
}
/** Çipin doluluk barı. plain: çok olması iyi (yemek, moral), dolunca uyarmaz. */
function fill(id, share, plain) {
  const n = resNodes[id], q = Math.max(0, Math.min(1, share)), w = `${Math.round(q * 100)}%`;
  if (n.i.style.width !== w) n.i.style.width = w;
  const c = q < 0.12 ? 'fill empty' : plain ? (q < 0.35 ? 'fill high' : 'fill mid') : q >= 0.995 ? 'fill top' : q > 0.8 ? 'fill high' : q > 0.35 ? 'fill mid' : 'fill';
  if (n.f.className !== c) n.f.className = c;
}
/** Pazarı (yoksa gemili iskeleyi) açar ve malın satırını gösterir. Pazar yoksa kurulacak bina ele gelir. */
function openMarket(k) {
  if (!playing) return;
  const list = world.buildings.filter((b) => b.type === 'market'), b = list.find((q) => q.built) ?? (world.ship && world.buildings.find((q) => q.type === 'dock' && q.built));
  $('larder').hidden = true;
  if (!b) { if (list.length) { message('Pazar kuruluyor, bitince alışveriş açılır.', 'info', undefined, list[0]); return void look(list[0].x + 1, list[0].y + 1); } message('Alışveriş için önce bir Pazar kur. Yerini seç.', 'info'); return pickBuild('market'); }
  setTool(null); view.selected = { building: b }; infoTab = EXTRA.includes(k) ? 'Özel mallar' : k === 'gold' ? 'Köy işleri' : FOODS[k] ? 'Yiyecek' : 'Malzeme'; infoFor = null; info();
  const row = $('info').querySelector(`.deal[data-k="${k}"]`); if (row) { row.classList.add('hit'); row.scrollIntoView({ block: 'nearest' }); } sound.play('click');
}
/** Enerji kutusunu ve katmanını açar ya da kapatır. */
function showPower() { if (!playing) return; sound.play('click'); if (rightNow === 'grid') return closeRight(); setTool(null); view.selected = null; info(); setLayer('power'); $('grid').hidden = false; $('grid').dataset.k = ''; gridPanel(); setRight('grid'); }
const POWER_WORD = { ok: 'çalışıyor', slow: 'yavaş', dead: 'duruyor', lone: 'bağlı değil', idle: 'işi yok', off: 'kapalı', make: 'besliyor', low: 'az veriyor' };
/** Köyün enerjisi: hat hat üretenler, isteyenler ve eksiği. Satıra tıklayınca o yapıya gider. */
function gridPanel() {
  const box = $('grid'); if (box.hidden) return; const uses = (b) => MACHINE[b.type] && (b.type !== 'stop' || world.tramNeed(b)), nets = world.grids.filter((g) => g.nodes.some((b) => uses(b) || SOURCE[b.type])).sort((a, b) => b.nodes.length - a.nodes.length), alone = nets.filter((g) => !g.nodes.some((b) => SOURCE[b.type]) || !g.nodes.some(uses)), full = nets.filter((g) => !alone.includes(g));
  const rows = (list) => { const m = new Map(); for (const b of list) { const s = world.powerState(b), k = `${b.type}/${s?.k}`; if (!m.has(k)) m.set(k, { t: b.type, s, list: [], n: 0 }); const q = m.get(k); q.list.push(b); q.n += SOURCE[b.type] ? world.outputOf(b) : b.ask || 0; } return [...m.values()]; }, data = [...full.map((g) => [g, rows(g.nodes.filter((b) => SOURCE[b.type])), rows(g.nodes.filter(uses))]), ...(alone.length ? [[null, [], rows(alone.flatMap((g) => g.nodes.filter((b) => uses(b) || SOURCE[b.type])))]] : [])];
  const key = JSON.stringify(data.map(([g, a, b]) => [g && [num(g.make), num(g.need), num(g.got)], ...[a, b].map((l) => l.map((q) => [q.t, q.s?.k, q.list.length, num(q.n)]))])); if (box.dataset.k === key) return; box.dataset.k = key;
  const line = (q, sign) => { const b = el('button', `gline ${q.s?.k}`); b.append(el('span', '', `${BUILDINGS[q.t].name}${q.list.length > 1 ? ` ×${q.list.length}` : ''}`), el('i', '', POWER_WORD[q.s?.k] ?? ''), el('b', '', q.n ? `${sign}${num(q.n)}` : '')); b.title = [q.s?.t, q.s?.fix].filter(Boolean).join(' '); let i = -1; b.onclick = () => { const o = q.list[(i = (i + 1) % q.list.length)]; look(o.x + o.w / 2, o.y + o.h / 2); view.spot = { x: o.x + o.w / 2, y: o.y + o.h / 2, r: Math.max(o.w, o.h) * 0.8, title: BUILDINGS[o.type].name, till: performance.now() + 9000 }; }; return b; };
  const h = el('h2'); h.append(symbol('power'), 'Enerji'); box.replaceChildren(h);
  if (!data.length) box.append(el('p', '', 'Köyde enerji üreten ya da harcayan yapı yok.'));
  data.forEach(([g, make, use], i) => {
    if (!g) { box.append(el('h3', '', 'Hatta bağlı olmayanlar'), ...use.map((q) => line(q, '')), el('p', 'dim', 'Üreteçle makine arasına Güç Direği kur.')); return; }
    const lack = g.need - g.got, bad = lack > 0.05, top = el('p', bad ? 'why' : 'good', bad ? `${num(lack)} enerji eksik. Yeni üreteç kur ya da bir makineyi durdur.` : `Yetiyor, ${num(Math.max(0, g.make - g.need))} enerji boşta.`), m = bar(g.make ? g.need / g.make : 1); m.classList.toggle('bad', bad);
    box.append(el('h3', '', full.length > 1 ? `${i + 1}. hat: ${num(g.need)} isteniyor, ${num(g.make)} var` : `${num(g.need)} isteniyor, ${num(g.make)} var`), m, top, el('p', 'dim', 'Üretenler'), ...make.map((q) => line(q, '+')), el('p', 'dim', 'Harcayanlar'), ...use.map((q) => line(q, '−')));
    if (g.room) box.append(el('p', 'dim', `Volanlar %${Math.round((g.store / g.room) * 100)} dolu.`));
  });
}
/** Üst çubuktaki enerji: makinelerin istediği / üretilebilen. */
function powerChip() {
  const q = resNodes.power, on = world.buildings.some((b) => b.built && ((MACHINE[b.type] && (b.type !== 'stop' || world.tramNeed(b))) || (SOURCE[b.type] && b.type !== 'mill' && b.type !== 'engine'))); q.d.hidden = !on; if (!on) return;
  const p = world.powerSum(), bad = p.short.length, got = world.grids.reduce((s, g) => s + Math.min(g.need, g.got), 0); put(q.b, num(got)); put(q.s, `/${num(p.need)}`); q.d.classList.toggle('low', bad > 0); fill('power', p.need ? got / p.need : 1, true);
  const t = `Enerji: makineler ${num(p.need)} istiyor, ${num(got)} ulaşıyor. Üreteçler en çok ${num(p.make)} verebilir. Hepsi birden çalışırsa ${num(p.full)} gerekir.${p.room ? ` Volanlar %${Math.round((p.store / p.room) * 100)} dolu.` : ''}${bad ? ` ${bad} makine enerji bekliyor.` : ''} Dökümü görmek için tıkla.`; if (q.d.title !== t) q.d.title = t;
}
/** Bina panelindeki enerji göstergesi. */
function powerBox(o) {
  const box = el('div', 'power'), rows = {}, bar = (k) => { const r = el('div', 'prow'), t = el('span'), v = el('b'), m = el('div', 'meter'), i = el('i'); m.append(i); r.append(t, v, m); box.append(r); rows[k] = { r, t, v, i }; };
  const h = el('h3'), say = el('p', 'psay'), fix = el('p', 'dim'), all = el('button', '', 'Bütün hattı göster'); h.append(symbol('power'), 'Enerji'); box.append(h, say, fix); for (const k of ['self', 'grid', 'store']) bar(k); all.onclick = () => { if (rightNow !== 'grid') showPower(); }; box.append(all);
  const set = (k, label, text, share, bad) => { const q = rows[k]; q.r.hidden = !label; if (!label) return; put(q.t, label); put(q.v, text); q.i.style.width = `${Math.max(0, Math.min(1, share)) * 100}%`; q.r.classList.toggle('bad', !!bad); };
  box.update = () => {
    const g = world.gridOf(o); if (!g) return; const s = world.powerState(o); if (s) { put(say, s.t); say.className = `psay ${s.k}`; put(fix, s.fix); fix.hidden = !s.fix; } const p = world.powerSum([g]), use = MACHINE[o.type] && world.useOf(o), out = SOURCE[o.type] && world.outputOf(o);
    if (use) { const got = o.ask > 0 ? o.ask * (o.pw ?? 0) : 0; set('self', o.ask > 0 ? 'Bu makineye gelen' : 'Çalışınca isteyeceği', o.ask > 0 ? `${num(got)} / ${num(use)}` : num(use), got / use, o.ask > 0 && !(o.pw >= 0.99)); } else if (SOURCE[o.type]) set('self', 'Buranın üretimi', `${num(out)} / ${SOURCE[o.type].make}`, out / SOURCE[o.type].make); else set('self');
    set('grid', g.nodes.length > 1 ? 'Hattın ihtiyacı / üretimi' : '', `${num(p.need)} / ${num(p.make)}`, p.make ? p.need / p.make : p.need ? 1 : 0, p.short.length); set('store', p.room ? 'Volanda saklanan' : '', `%${Math.round((p.store / p.room) * 100)}`, p.store / p.room);
  };
  box.update(); return box;
}
/** Ambar: besinler, kaç akşam yeteceği ve tayın. */
function toggleLarder(id = 'food') { const box = $('larder'); box.hidden = !box.hidden && box.dataset.mode === id; box.dataset.mode = id; if (!box.hidden) { box.style.left = `${resNodes[id].d.getBoundingClientRect().left}px`; box.style.top = `${$('top').getBoundingClientRect().bottom + 6}px`; } box.dataset.k = ''; larder(); }
function larder() {
  const box = $('larder');
  if (box.hidden) return;
  const t = world.table, key = JSON.stringify([Object.keys(FOODS).map((k) => Math.floor(world.res[k])), world.ration, t, Math.round(world.dinner * 10), world.cap, world.season.id]);
  if (box.dataset.k === key) return;
  box.dataset.k = key;
  const list = el('ul'), row = el('div', 'taxes'), kept = (world.season.spoil ?? 1) * (world.knows('cellar') ? 0.5 : 1);
  for (const k of Object.keys(FOODS)) {
    const li = el('li'), m = el('span', 'mat'); m.append(symbol(k), RES[k][0]);
    li.append(m, el('span', 'dim', FOODS[k].spoil ? `günde %${Math.round(FOODS[k].spoil * kept * 100)} bozulur` : 'bozulmaz'), el('b', '', `${Math.floor(world.res[k])}/${world.cap}`), bar(world.res[k] / world.cap)); list.append(li);
  }
  row.append(el('span', '', 'Tayın'), ...RATIONS.map((q, i) => { const b = el('button', world.ration === i ? 'on' : '', q.name); b.title = q.mood ? `Moral ${signed(q.mood)}${q.work < 1 ? ', çalışma %10 yavaş' : ''}` : 'Herkes doyar'; b.onclick = () => { world.assign(null, 'ration', i); box.dataset.k = ''; refresh(); }; return b; }));
  const last = !t ? 'İlk akşam henüz gelmedi.' : t.hungry ? `Dün akşam ${t.hungry} köylü aç kaldı.` : `Son sofrada ${t.groups.map((g) => GROUPS[g]).join(', ')} vardı${t.kinds >= 3 ? ': köylüler hızlı ve sağlıklı' : `, moral ${signed(TABLE.mood[t.kinds])}`}.`;
  box.replaceChildren(el('h2', '', 'Ambar'), list, el('p', '', `Bu akşam ${num(world.dinner)} öğün gerek, ${num(world.meals)} öğün var.`), el('p', 'dim', last), row);
  if (world.canTrade) { const b = el('button', '', 'Pazarda al sat'); b.onclick = () => openMarket('fish'); box.append(b); }
}
for (const [k, [name]] of Object.entries(RES)) { if (k === 'food') chip('food', 'Yemek'); else if (!FOODS[k] && !EXTRA.includes(k)) chip(k, name); }
for (const k of EXTRA) chip(k, RES[k][0], $('wares')); chip('power', 'Enerji');
chip('pop', 'Nüfus'); chip('mood', 'Moral');
const put = (n, t) => { if (n.textContent !== t) n.textContent = t; };

function refresh() {
  if (!world) return;
  sound.setScene({ season: world.season?.id, sky: world.sky, map: world.map, fest: world.festDay === world.day, boss: !!(world.citadelBoss?.hp > 0 || world.warcamp || world.naval?.leviathan?.hp > 0) });
  const cap = world.cap, pop = world.villagers.length;
  resNodes.gold.d.hidden = !world.res.gold && !world.has('market') && !world.has('dock');
  const shops = world.buildings.some((b) => b.type === 'sawmill' || b.type === 'mason');
  for (const k of REFINED) if (resNodes[k]) resNodes[k].d.hidden = !shops && !world.res[k];
  resNodes.clay.d.hidden = !(world.res.clay >= 1) && !world.buildings.some((b) => b.type === 'claypit');
  resNodes.wool.d.hidden = !(world.res.wool >= 1) && !world.pens.some((b) => ANIMALS[b.animal].wool);
  $('top').classList.toggle('many', ['gold', 'clay', ...REFINED].some((k) => resNodes[k] && !resNodes[k].d.hidden));
  { const shown = world.goodsShown(); $('wares').hidden = !shown.length; for (const k of EXTRA) { const q = resNodes[k], n = Math.floor(world.res[k]); q.d.hidden = !shown.includes(k); if (q.d.hidden) continue; put(q.b, String(n)); fill(k, world.res[k] / cap, true); const t = `${RES[k][0]}: ${n}/${cap}. ${USES.text[k]} Alıp satmak için tıkla.`; if (q.d.title !== t) q.d.title = t; } }
  for (const k of Object.keys(RES)) if (!FOODS[k] && !EXTRA.includes(k)) {
    put(resNodes[k].b, String(Math.floor(world.res[k]))); put(resNodes[k].s, RAW.includes(k) ? `/${cap}` : '');
    resNodes[k].d.classList.toggle('full', k !== 'gold' && world.res[k] >= cap);
    if (k !== 'gold') { fill(k, world.res[k] / cap); const t = `${RES[k][0]}: ${Math.floor(world.res[k])}/${cap}, depo %${Math.min(100, Math.round((world.res[k] / cap) * 100))} dolu. Alıp satmak için tıkla.`; if (resNodes[k].d.title !== t) resNodes[k].d.title = t; }
  }
  powerChip();
  const nights = world.meals / Math.max(0.1, world.dinner);
  put(resNodes.food.b, num(nights)); put(resNodes.food.s, ' akşam');
  resNodes.food.d.classList.toggle('low', nights < 1); fill('food', nights / 5, true); fill('pop', pop / Math.max(1, world.housing)); fill('mood', world.morale / 100, true);
  resNodes.food.d.title = 'Ambardaki yemek kaç akşam yeter? Döküm ve tayın için tıkla.';
  resNodes.gold.d.title = 'Altın. Pazarı açmak için tıkla.'; resNodes.pop.d.title = 'Nüfus ve barınma. Köy halkını görmek için tıkla.'; larder();
  put(resNodes.pop.b, String(pop)); put(resNodes.pop.s, `/${world.housing}`);
  put(resNodes.mood.b, String(Math.round(world.morale)));
  resNodes.mood.d.classList.toggle('low', world.morale < 30);
  const phase = { day: 'gündüz', dusk: 'akşam', night: 'gece' }[world.phase];
  const S = world.season, next = SEASONS[(SEASONS.indexOf(S) + 1) % SEASONS.length].name;
  if ($('season').dataset.id !== S.id) { $('season').dataset.id = S.id; $('season').replaceChildren(symbol(S.id), S.name); }
  $('season').title = `${S.text} ${world.seasonLeft} gün sonra ${next}.`;
  put($('clockText'), `${world.day}. gün, ${world.isGreat() && world.phase === 'night' ? 'büyük gece' : phase} · ${Math.ceil(world.phaseLeft)} sn`);
  $('clockLine').classList.toggle('great', world.isGreat());
  $('great').hidden = !world.isGreat() || world.phase === 'night'; 
  $('clock').title = `Zorluk: ${world.level.name}, harita: ${MAPS[world.map].name}`;
  $('clockPin').style.left = `${(world.clock / (TIME.day + TIME.dusk + TIME.night)) * 100}%`;
  const count = {};
  for (const v of world.villagers) { const k = v.job?.kind ?? v.carry?.res; if (k) count[k] = (count[k] ?? 0) + 1; }
  for (const k of JOB_KINDS) put($('n_' + k), String(count[k] ?? 0));
  const guards = world.villagers.filter((v) => v.guard && !v.rest).length;
  const idle = world.phase === 'day' ? world.adults.filter((v) => !v.job && !v.carry && !v.inside && !v.away && !(v.scare > world.now)).length : 0;
  put($('idle'), world.phase === 'night' && world.awake ? `${world.awake} köylü gece vardiyasında` : world.phase !== 'day' ? (guards ? `${guards} bekçi nöbette` : world.phase === 'dusk' ? 'Akşam mesaisi' : 'Köylüler sığınakta') : idle ? `${idle} köylü boşta` : 'Herkes çalışıyor');
  for (const b of $('vigil').querySelectorAll('button')) b.classList.toggle('on', Number(b.dataset.i) === world.vigil);
  bars(); lateTabs(); techButton(); goalPanel(); eventPanel(); saga.askPanel($('asks')); planPanel(); favPanel(); if (view.tool) hint();
  if (tipFor) tip(tipFor.b, tipFor.t, tipFor.name, tipFor.key);
  info(); gridPanel(); rightPanel(); r.minimap(); pages.tick();
}
/** Süren olay ve seçenekleri. Yalnızca değişince yeniden çizilir, yoksa tıklamalar kaçar. */
function eventPanel() {
  const box = $('event'), e = world.event, live = e && world.happening(e.id) && !e.done && (!EVENTS[e.id].choice || world.phase === 'day');
  box.hidden = !live;
  if (!live) { box.dataset.k = ''; return; }
  const list = world.eventChoices(), can = list.map((c) => Object.entries(c.cost).every(([k, n]) => world.res[k] >= n));
  const key = JSON.stringify([e, can, world.day]);
  if (box.dataset.k === key) return;
  box.dataset.k = key;
  const head = el('h2'), mats = (o, cls) => Object.entries(o).map(([k, n]) => { const m = el('span', `mat ${cls}`); m.append(symbol(k), String(n)); m.title = RES[k][0]; return m; });
  head.append(symbol('event'), EVENTS[e.id].name);
  box.replaceChildren(head, el('p', '', EVENTS[e.id].text));
  if (e.ends > world.day) box.append(el('p', 'dim', 'Yarın da sürecek.'));
  list.forEach((c, i) => {
    const b = el('button', 'choice');
    b.disabled = !can[i];
    b.append(el('span', '', c.label), ...mats(c.cost, can[i] ? '' : 'no'));
    if (Object.keys(c.gain).length) b.append('→', ...mats(c.gain, ''));
    b.onclick = () => { world.chooseEvent(i); refresh(); };
    box.append(b);
  });
}
let infoFor = null, infoTab = 'Durum', infoSplit = null;
/** Bilgi panelinin sekmesi: çocuklar data-tab ile ayrılır, etiketsiz olan Durum'dadır. */
const inTab = (name, ...nodes) => { for (const n of nodes) n.dataset.tab = name; return nodes; };
/** İçerik ekrana sığmıyorsa kaydırmak yerine sekmelere böler. Sığıyorsa her şey tek sayfada kalır. */
function fitInfo(box, o) {
  if (infoSplit !== o) { if (box.scrollHeight <= box.clientHeight + 2) return; infoSplit = o; }
  if (box.querySelector('.infotabs')) return;
  const fixed = (n) => n.matches('h2:first-of-type, .meter, .portrait'), parts = [...box.children].filter((n) => !fixed(n));
  for (const n of parts) n.dataset.tab ??= n.matches('.raise') ? 'Yükselt' : 'Durum';
  const names = [...new Set(parts.map((n) => n.dataset.tab))]; if (names.length < 2) return;
  const strip = el('div', 'infotabs'), show = (name) => { for (const b of strip.children) { b.classList.toggle('on', b.textContent === name); b.setAttribute('aria-pressed', b.textContent === name); } for (const n of parts) n.classList.toggle('away', n.dataset.tab !== name); box.scrollTop = 0; };
  for (const name of names) { const b = el('button', '', name); b.onclick = () => { infoTab = name; show(name); b.blur(); }; strip.append(b); }
  (box.querySelector('.meter') ?? box.querySelector('h2')).after(strip); show(names.includes(infoTab) ? infoTab : names[0]);
}
/** Bir sonraki seviyenin ne kazandıracağı. */
const d0 = (b) => BUILDINGS[b.type].name;
function upText(b) {
  if (b.type === 'center') { const u = BUILDINGS.center.up; return `+${u.housing} kişilik yer, +${u.cap} depo, can ${world.hpOf('center', b.lv + 1)}, hasar ${num(world.damageOf('center', b.lv + 1))}, +${num(u.range)} menzil, daha geniş aydınlık`; }
  const u = BUILDINGS[b.type].up;
  if (u.damage) return `hasar ${num(world.damageOf(b.type, b.lv + 1))}`;
  if (u.light) return '+1 yarıçap';
  if (u.tough) return `can ${world.hpOf(b.type, b.lv + 1, b.mat)}`;
  const [k, n] = Object.entries(u)[0];
  return `+${n} ${{ housing: 'kişilik yer', slots: 'çalışan', cap: 'depo', guards: 'bekçi', beds: 'yatak', seats: 'oturma yeri', desks: 'sıra', herd: 'yer', stalls: 'at yeri', range: 'kare menzil' }[k]}`;
}
const S = () => world.season;
/** Alım satım, vergi ve hizmetler. Fiyatlar yerinde güncellenir, düğmeler yeniden kurulmaz. */
function tradeBox(o) {
  const goods = el('div', 'trade'), rare = el('div', 'trade'), foods = el('div', 'trade'), box = el('div', 'trade'), live = [], act = (r) => { if (!r.ok) { message(r.reason, 'warning'); sound.play('no'); } refresh(); };
  const button = (label, fn, state) => { const b = el('button', '', label); b.onclick = () => act(fn()); live.push(() => state(b)); return b; };
  for (const q of [goods, rare, foods]) q.append(el('p', 'dim', `${LOT} birimin altın fiyatı`));
  { const note = el('p', 'dim'); live.push(() => { const t = world.sold; put(note, !world.autosell ? 'Tüccarlar kendiliğinden satmıyor.' : t ? `Bugün satılan fazlalık: ${Object.entries(t.of).map(([k, n]) => `${n} ${RES[k][0].toLocaleLowerCase('tr')}`).join(', ')}. ${t.gold} altın geldi.` : `Depo %${MERCHANT.full * 100} dolunca fazlası satılır, %${MERCHANT.keep * 100} payı hep kalır.`); });
    box.append(button('', () => world.assign(null, 'autosell', !world.autosell), (b) => { put(b, `Fazlayı kendiliğinden sat: ${world.autosell ? 'açık' : 'kapalı'}`); b.classList.toggle('on', world.autosell); }), note); }
  for (const k of Object.keys(PRICES)) {
    const row = el('div', 'deal'), name = el('span', 'mat'), trend = el('i'); row.dataset.k = k;
    name.append(symbol(k), el('span', '', RES[k][0])); name.title = RES[k][0];
    live.push(() => { const r = world.market[k] ?? 1; put(trend, r > 1.12 ? '▲' : r < 0.88 ? '▼' : ''); trend.className = r > 1 ? 'up' : 'down'; trend.title = `Olağan fiyatın %${Math.round(r * 100)} düzeyinde`; });
    row.append(name, trend,
      button('', () => world.trade(k, false), (b) => { put(b, `Sat ${world.price(k).sell}`); b.classList.toggle('off', world.res[k] < LOT); }),
      button('', () => world.trade(k, true), (b) => { put(b, `Al ${world.price(k).buy}`); b.classList.toggle('off', world.res.gold < world.price(k).buy || world.res[k] >= world.cap); }));
    (FOODS[k] ? foods : EXTRA.includes(k) ? rare : goods).append(row);
  }
  if (o.type === 'market') {
    const row = el('div', 'taxes');
    row.append(el('span', '', 'Vergi'), ...TAX.map((t, i) => button(t.name, () => world.assign(null, 'tax', i), (b) => { b.classList.toggle('on', world.tax === i); b.title = `Her sabah ${world.taxOf(i)} altın, moral ${t.mood}`; })));
    const note = el('p', 'dim'); live.push(() => put(note, `Her sabah +${world.taxOf()} altın${TAX[world.tax].mood ? `, moral ${TAX[world.tax].mood}` : ''}`));
    box.append(row, note,
      button(`Göçmen çağır (${SERVICE.settler} altın)`, () => world.hire(), (b) => { const c = world.canHire(); b.classList.toggle('off', !c.ok); b.title = c.reason ?? ''; }),
      button('', () => world.repairAll(), (b) => { const n = world.repairCost; put(b, n ? `Her yeri onart (${n} altın)` : 'Hasarlı bina yok'); b.classList.toggle('off', !n || world.res.gold < n); }));
  }
  const fin = el('div', 'trade');
  if (o.type === 'market' || o.type === 'bank') {
    const fNote = el('p', 'dim');
    live.push(() => {
      const f = world.finance, d = world.totalDebt();
      put(fNote, d > 0
        ? `Toplam borç: ${d} altın · Günlük faiz: %${Math.round(world.loanRate() * 100)} · İtibar: ${f?.credit ?? 0}`
        : `Borç yok · Günlük faiz: %${Math.round(world.loanRate() * 100)} · İtibar: ${f?.credit ?? 0}`);
    });
    fin.append(
      fNote,
      button('', () => world.takeLoan(), (b) => { const c = world.canTakeLoan(); put(b, `Lonca tahvili (+${world.loanOffer()} altın)`); b.classList.toggle('off', !c.ok); b.title = c.reason ?? ''; }),
      button('', () => world.repayLoan(), (b) => { const c = world.canRepayLoan(); put(b, world.totalDebt() > 0 ? `Borç öde (${c.ok ? c.pay : 0} altın)` : 'Ödenecek borç yok'); b.classList.toggle('off', !c.ok); b.title = c.reason ?? ''; }),
      button('', () => world.toggleInsurance(), (b) => { put(b, `Ambar sigortası (${world.insureCost()} altın/gün): ${world.finance?.insured ? 'açık' : 'kapalı'}`); b.classList.toggle('on', !!world.finance?.insured); }),
      el('p', 'dim', 'Emtia vadeli kontratları (3 gün sonra primli teslim):'),
    );
    for (const k of CONTRACT_GOODS) {
      fin.append(button('', () => world.signContract(k), (b) => {
        const q = world.contractQuote(k), c = world.canSignContract(k);
        put(b, q ? `${RES[k][0]} (${q.qty} → ${q.payout} altın)` : RES[k][0]);
        b.classList.toggle('off', !c.ok); b.title = c.reason ?? '';
      }));
    }
    const cList = el('p', 'dim');
    live.push(() => {
      const cs = world.finance?.contracts ?? [];
      put(cList, cs.length ? `Açık kontratlar: ${cs.map((k) => `${k.qty} ${RES[k.res][0]} (${k.due}. gün → ${k.payout} altın)`).join(' · ')}` : 'Açık vadeli kontrat yok.');
    });
    const outLine = el('p', 'dim');
    live.push(() => {
      const mo = world.marketOutlook();
      const gh = world.guildhall;
      const vTxt = gh?.venture ? ` · Yolda: ${CARAVAN_TIERS[gh.venture.tier].name} (${Math.max(1, gh.venture.dueDay - world.day)} gün kaldı)` : '';
      put(outLine, mo.cheap && mo.high ? `Piyasa özeti — En ucuz: ${RES[mo.cheap.key][0]} (%${Math.round(mo.cheap.r * 100)}), en pahalı: ${RES[mo.high.key][0]} (%${Math.round(mo.high.r * 100)})${vTxt}.` : '');
    });
    fin.append(cList, outLine);
    for (const [tk, td] of Object.entries(CARAVAN_TIERS)) {
      fin.append(button(`${td.name} (${td.cost} altın, ${td.days} gün)`, () => world.investCaravan(tk), (b) => {
        const c = world.canInvestCaravan(tk);
        b.classList.toggle('off', !c.ok); b.title = c.ok ? td.desc : c.reason;
      }));
    }
  }
  goods.update = rare.update = foods.update = fin.update = () => {}; box.update = () => live.forEach((f) => f()); box.update();
  const tabs = [...inTab('Köy işleri', box), ...inTab('Malzeme', goods), ...inTab('Özel mallar', rare), ...inTab('Yiyecek', foods)];
  if (o.type === 'market' || o.type === 'bank') tabs.push(...inTab('Kredi', fin));
  return tabs;
}
function info() {
  const box = $('info'), s = view.selected;
  if (s?.building && !world.byId.has(s.building.id)) view.selected = null;
  if (s?.unit && s.unit.hp <= 0) view.selected = null;
  if (s?.animal && (s.animal.dead || !world.wild.includes(s.animal))) view.selected = null;
  if (s?.dog && !world.dogs.includes(s.dog)) view.selected = null;
  if (s?.core && s.core.hp <= 0) view.selected = null;
  if (s?.cyst && (s.cyst.hp <= 0 || !world.cysts.includes(s.cyst))) view.selected = null;
  if (s?.warcamp && (s.warcamp.hp <= 0 || world.warcamp !== s.warcamp)) view.selected = null;
  if (s?.citadel && (s.citadel.hp <= 0 || world.citadelBoss !== s.citadel)) view.selected = null;
  if (s?.ghost && (s.ghost.hp <= 0 || !world.ghosts?.includes(s.ghost))) view.selected = null;
  if (s?.plan && !world.plans.includes(s.plan)) view.selected = null;
  if (s?.kin && !world.kinfolk.includes(s.kin)) { const v = world.villagers.find((q) => q.name === s.kin.name && q.folk === s.kin.camp); view.selected = v ? { unit: v } : null; } // köye katıldı
  if (s?.fog && !world.fog[s.fog.y * N + s.fog.x]) view.selected = null; // gözcü açtı
  if (s?.ruin && !world.ruins.includes(s.ruin)) view.selected = null;
  if (s?.odd && !oddAlive(s)) view.selected = null;
  const cur = view.selected;
  box.hidden = !cur;
  if (!cur) { infoFor = null; return; }
  if (cur.grave) return graveInfo(box, cur.grave);
  if (cur.odd) { const [t, l] = saga.lines(cur.odd, cur.o), k = JSON.stringify([t, l, world.phase, world.hasSpareGuard(), world.canTrack().ok]); if (infoFor === cur.o && box.dataset.s === k) return; infoFor = cur.o; box.dataset.s = k; const q = el('div', 'lines'); q.append(...l.map((x) => el('p', '', x))); return box.replaceChildren(el('h2', '', t), q, ...saga.buttons(cur.odd, cur.o)); }
  const o = cur.building ?? cur.animal ?? cur.dog ?? cur.unit ?? cur.core ?? cur.cyst ?? cur.warcamp ?? cur.citadel ?? cur.ghost ?? cur.ruin ?? cur.sight ?? cur.fog ?? cur.plan ?? cur.camp ?? cur.kin;
  let title, lines, max = o.maxHp, now = o.hp, trip = null;
  if (cur.building) {
    const d = BUILDINGS[o.type]; title = o.type === 'center' ? HEARTH.names[o.lv] : saga.nameOf(o) ?? d.name + LEVELS.names[o.lv]; lines = [...(o.type === 'device' ? [] : [d.desc]), ...saga.buildingLines(o)];
    if (o.type === 'center') { lines.push(`Seviye ${o.lv}/${HEARTH.max}. Her seviye barınma, depo, can, hasar ve aydınlık alanı artırır.`); const a = HEARTH.age[o.lv + 1]; if (a > world.age) lines.push(`Sonraki seviye ${AGES[a].name} ile açılır.`); }
    if (o.grain) { const g = GRAINS[o.grain], k = Math.round(world.grainPace(o) * 100); lines.push(`${g.name} ekili. ${g.text}`, `Bu mevsim çiftçi hızı %${k}.${world.grains >= GRAIN.mix ? ` ${world.grains} çeşit tahıl ekili, bütün tarlalar %${Math.round((GRAIN.fx - 1) * 100)} hızlı.` : ` ${GRAIN.mix} çeşit ekersen bütün tarlalar hızlanır.`}`); }
    if (o.type === 'tavern' && o.built) lines.push(`${world.perk(o, 'seats')} kişi oturur.`, world.phase === 'day' ? 'Köylüler akşam olunca burada toplanır.' : `Şu an ${world.hallGuests(o).length} kişi içeride${o.eve?.theme ? `, konu: ${THEMES[o.eve.theme].name.toLocaleLowerCase('tr')}` : ''}.`);
    if (o.type === 'engine' && o.built) lines.push(o.off ? 'Durduruldu.' : o.hot === world.day ? `Yanıyor. ${ENGINE.reach} kare çevresindeki atölyeler %${Math.round(ENGINE.speed * 100)} hızlı.` : `Sönük. Her sabah ${ENGINE.heat} odun ister.`);
    lines.push(...world.gridLines(o), ...world.cityLines(o), ...world.modernLines(o), ...world.tourLines(o), ...world.scholarLines(o));
    if (o.built && d.depot && o.type !== 'center' && world.isFar(o)) { const joined = o.type === 'stop' && world.hopsOf(o) < Infinity; lines.push(joined ? 'Buraya bırakılan malı araç köye taşır.' : `Köye uzak: bırakılan malın yarısı ulaşır.${o.type === 'stop' ? ' Köy durağına bağla.' : ''}`); }
    if (o.type === 'stop' && o.built && world.held(o) >= 1) lines.push(`Araç bekleyen mal: ${Object.entries(o.hold).filter(([, n]) => n >= 1).map(([k, n]) => `${Math.floor(n)} ${lowName(k)}`).join(', ')}.`);
    lines.push(...world.freightLines(o, lowName), ...world.jugLines(o));
    if (o.type === 'observatory' && o.built) lines.push(world.lord?.plan?.known ? 'Karanlığın Efendisi\'nin planı görüldü.' : 'Gökyüzünü izliyor.');
    if (d.damage && o.kills === undefined && o.type === 'balloon') lines.push('Gölgeleri de görür.');
    if (o.type === 'school' && o.built) lines.push(`${world.perk(o, 'desks')} sıra, ${world.villagers.filter((v) => world.isChild(v)).length} çocuk.`);
    if (o.type === 'well' && o.built) lines.push(`Yararlanan köylü: ${world.villagers.filter((v) => world.hasWell(v)).length}`);
    if (matOf(o)) lines.push(`${MATERIALS[matOf(o)].name}. ${recipeOf(o.type, o.mat).text}`);
    if (o.fire > 0) lines.push('Yanıyor! Komşular söndürmeye koşuyor. Yangın binayı yıkmaz.');
    if (!o.built) { const st = world.stageOf(o); lines.push(`${st.step + 1}. adım, ${st.name.toLocaleLowerCase('tr')}. Toplam %${Math.round(o.progress * 100)}, çalışan ${world.villagers.filter((v) => v.job?.id === o.id).length} kişi.`); }
    if (d.damage) lines.push(`Hasar ${num(world.damageOf(o.type, o.lv))}, menzil ${num(world.reachOf(o))}`);
    if (o.built && world.highGround(o.type, o.x, o.y)) lines.push(`Tepede: menzil +${num(world.highGround(o.type, o.x, o.y))}.`);
    if (o.built) for (const q of world.sights) if (q.found && SIGHTS[q.type].uses?.includes(o.type) && world.usersOf(q).includes(o)) lines.push({ elder: `${q.name} yakınında: sabahları moral verir.`, spring: `${q.name} sayesinde iki kat hızlı iyileştirir.`, iron: `${q.name} demirini işliyor: kuleler ve bekçiler daha sert vurur.` }[q.type]);
    if (world.isTower(o.type) && o.built) {
      if (o.kills) lines.push(`Devirdiği düşman: ${o.kills}`);
      if (o.eye) lines.push('Gözcü bakıyor: %20 hızlı atıyor, gölgeleri görüyor.');
    }
    if (o.type === 'lookout' && o.built) {
      const n = world.buildings.filter((b) => b.eye).length, from = (world.forecast?.from ?? []).map((id) => world.cores.find((c) => c.id === id)).filter((c) => c?.hp > 0), tally = Object.entries(world.raidTally());
      lines.push(n ? `Köyde ${n} kuleye göz kulak olunuyor.` : 'Yakınında kule yok, kulelerin ortasına dik.');
      if (tally.length && world.phase !== 'night') lines.push(`Bu gece: ${tally.map(([t, c]) => `${c} ${ENEMIES[t].name.toLocaleLowerCase('tr')}`).join(', ')}.${from.length ? ` Yön: ${from.map((c) => world.approach(c)).join(', ')}.` : ''}`);
    }
    if (o.type === 'banner' && o.built) lines.push(`Şu an etkilediği bekçi: ${world.villagers.filter((v) => world.onDuty(v) && Math.hypot(o.x + 0.5 - v.x, o.y + 0.5 - v.y) <= world.rangeOf('banner', o.lv)).length}`);
    if (d.slots) lines.push(`Çalışan: ${world.villagers.filter((v) => v.job?.id === o.id).length}/${world.perk(o, 'slots')}`);
    if (o.noway && !o.built) lines.push('Köylüler buraya ulaşamıyor: çevresi kapalı. Yanında boşluk aç ya da Geçit kur.');
    if (o.type === 'cleaner' && o.built) lines.push(world.litters ? `Bu sabah ${Math.round(o.took ?? 0)}/${world.binsOf(o)} birim çöp topladı.` : 'Yerleşim Kasaba olunca evler çöp çıkarmaya başlar.');
    if (o.type === 'tunnel' && o.built) { const m = world.mateOf(o); lines.push(m ? `Öbür ağza bağlı, ${Math.round(Math.hypot(m.x - o.x, m.y - o.y))} kare. Ağızlardan biri yıkılırsa tünel kapanır.` : `Eşi yok. En çok ${TUNNEL.reach} kare uzağa bir ağız daha kur.`); }
    if (WONDERS[o.type] && o.built) {
      const n = o.stage ?? 0, t = WONDERS[o.type].text, need = world.wonderNeed(o);
      if (n) lines.push(`${t[Math.min(3, n)]}${n > 3 ? ` Görkem ${n - 3}: gücü %${(n - 3) * 5} arttı.` : ''}`); if (n < WONDER.max && world.buildingCorrupted(o)) lines.push('Toprak bozuk, buraya mal taşınamıyor. Arındır ya da yanına Işık Kulesi kur.');
      if (n < WONDER.max) { lines.push(`${n < 3 ? `${n + 1}. aşama` : `${n - 2}. görkem`}${o.off ? ' (durduruldu)' : ''}: ${Object.entries(need).map(([k, m]) => `${RES[k][0].toLocaleLowerCase('tr')} ${Math.min(m, o.given?.[k] ?? 0)}/${m}`).join(', ')}.`, n < 3 ? `Bitince: ${t[n + 1]}` : 'Bitince: gücü %5 artar.');
        const short = Object.keys(need).filter((k) => (o.given?.[k] ?? 0) < need[k] && world.wonderSpare(k) < 1); if (short.length) lines.push(`Bekleniyor: ${short.map((k) => RES[k][0].toLocaleLowerCase('tr')).join(', ')}. Köyün payına dokunulmaz.`); }
    }
    if (BUILDINGS[o.type]?.lode && o.built) lines.push(...(o.type === 'derrick' ? [] : [world.pitState(o).text]), ...(hasFloor(o.type) ? world.belowLines(o) : []), ...world.pitLines(o).filter((t) => !t.startsWith('Göçük temizleniyor')));
    if (o.type === 'claypit' && o.built) lines.push(world.sourceLine(o));
    if (o.type === 'herbalist' && o.built) { const n = world.treesBy(o); lines.push(`Çevresinde ${n} ağaçlık kare var${n < HERBS.full ? `, ${HERBS.full} olursa en hızlı toplar` : ''}.`); }
    if ((o.type === 'smithy' || o.type === 'barracks' || o.type === 'center') && o.built) lines.push(...world.toolLines(o).filter((t) => o.type !== 'barracks' || /takım/.test(t)));
    if ((o.type === 'well' || o.type === 'barrel') && o.built) lines.push(`İçinde ${Math.floor(o.water ?? world.holdOf(o))}/${world.holdOf(o)} kova su var.${world.happening('drought') ? ' Kuraklıkta az dolar.' : ''}`);
    if ((o.type === 'farm' || o.type === 'garden') && o.built) { if (o.drowned === world.day) lines.push('Su altında: bugün ürün vermez.'); else if (o.silt > world.day) lines.push(`Selin çamuru bereket veriyor: ${o.silt - world.day} gün daha hızlı.`); if (world.thirsty(o)) lines.push('Toprak susuz: yarı ürün verir. Köylüler yakındaki sudan kova taşır.'); }
    if (o.type === 'nursery' && o.built) lines.push(...world.groveLines(o));
    if (o.type === 'apiary' && o.built) lines.push(`Çevresinde ${world.flowersBy(o)} çiçek var. Yarın sabah ${world.honeyOf(o)} bal.`, 'Yakınına çiçek dikersen bal artar.');
    if (o.type === 'light' && o.gem) lines.push('Mücevher takılı: karanlığı %50 hızlı yakar.');
    if (o.armed === world.day && world.phase !== 'day') lines.push('Demirle donandı, sert vuruyor.');
    if (o.push && MACHINE[o.type]) lines.push(`Yoğun çalışıyor: %${Math.round((GRID.push.pace - 1) * 100)} hızlı, ${num(world.useOf(o))} enerji istiyor, iki kat çabuk yıpranır.`);
    else if (o.push) lines.push(`Yoğun çalışıyor: %${Math.round((PUSH.pace - 1) * 100)} hızlı. Uzun çalışan yarın yorgun olur.`);
    const shop = CRAFT[o.type] && world.shopRecipe(o);
    if (shop && NIGHT.shop[o.type] > 1) lines.push(`Gece vardiyasında %${Math.round((NIGHT.shop[o.type] - 1) * 100)} hızlı kurutur.`);
    if (CRAFT[o.type] && o.built) lines.push({ off: 'Durduruldu.', corrupt: 'Toprak bozuk, çalışmıyor.', ample: `Yeterince ${RES[shop.make[0]][0].toLocaleLowerCase('tr')} var, ${RES[shop.use[0]][0].toLocaleLowerCase('tr')} harcamıyor. Yoğunlaştırırsan sürer.`, full: `Depo dolu, ${RES[shop.make[0]][0].toLocaleLowerCase('tr')} sığmıyor.`, poor: `${[shop.use, shop.also].filter((u) => u && world.res[u[0]] < u[1] + world.keepOf(o)).map((u) => RES[u[0]][0]).join(' ve ')} ${world.keepOf(o)} altına inmesin diye bekliyor.` }[world.craftBlock(o)] ?? 'Çalışmaya hazır.');
    if (!o.built && !world.adults.some((v) => world.canReach(v, o))) lines.push('Köylüler buraya yürüyemiyor. Araya yol aç ya da binayı yık.');
    if (d.beds && o.built) { const p = world.patientsOf(o).length; lines.push(`Yatan: ${p}/${world.perk(o, 'beds')}`); if (p && !(o.tended > world.now)) lines.push('Şifacı yok. Şifa önceliğini yükselt.'); }
    if (o.type === 'graveyard') { lines.length = 0; if (!world.graves.length) lines.push('Henüz kimse gömülmedi.'); }
    if (o.type === 'library' && o.built) lines.push(world.tech.active ? `${TECHS[world.tech.active].name} araştırılıyor.` : world.openIdeas().length ? `Araştırma yok, bir bilge fikir arıyor: %${Math.floor((world.tech.muse / IDEA.muse) * 100)}` : 'Bilgelerin bulabileceği yeni fikir kalmadı.');
    if ((o.type === 'farm' || o.type === 'garden') && o.built && S().farm !== 1) lines.push(`${S().name}: ürün %${Math.round(S().farm * 100)}.`);
    if ((o.type === 'farm' || o.type === 'garden') && o.built && world.manured(o)) lines.push('Ağılın gübresi ürünü artırıyor.');
    if ((o.type === 'farm' || o.type === 'garden') && o.built) { const k = world.soilOf(o) - 1; if (k > 0.01) lines.push(`Nemli toprak: ürün %${Math.round(k * 100)} hızlı${world.dampOf(o) >= RIVER.wet ? ', kuraklıktan etkilenmez' : ''}.`); }
    if (CRAFT[o.type] && o.built) { const k = world.millBoost(o); if (k > 0.01) lines.push(`Su değirmeni: %${Math.round(k * 100)} hızlı.`); }
    if (o.type === 'mill' && o.built) { const n = world.servedBy(o); lines.push(`Akış: %${Math.round(world.millPower(o) * 100)}`, n.length ? `Güç verdiği: ${n.map((b) => BUILDINGS[b.type].name).join(', ')}` : 'Yakınında atölye yok. 8 kare içine kurarsan hızlanır.', 'İlkbaharda hızlı, kışın ve kuraklıkta yavaş döner. Yukarıdaki barajın açık kapağı akışı artırır.'); }
    if (o.type === 'dam' && o.built) lines.push(`Gölet: %${Math.round(o.level ?? 0)} dolu`, o.open ? 'Kapak açık: aşağısı güçlü akıyor, gölet azalıyor.' : 'Kapak kapalı: gölet doluyor.', o.flood ? 'Gölet taştı, çevresi daha geniş sulanıyor.' : `%${DAM.spill} dolunca kıyıya taşıp daha geniş alanı sular.`, 'Sel, aşağıdaki geçitlerde duran düşmanı yaralar ve sürükler. Köylülere zarar vermez.');
    if (world.lifts.includes(o.id)) lines.push('Yükseltme sırasında, malzeme bekliyor.');
    if (o.type === 'stable' && o.built) {
      const n = world.horsesOf(o).length, out = world.wild.filter((a) => a.type === 'horse' && !a.dead).length;
      lines.push(`At: ${n}/${world.perk(o, 'stalls')}`, n ? `Yem: her akşam ${num(world.horseFodder(o))} tahıl.` : 'Çobanlar yaban atlarını evcilleştirip getirir.');
      if (n < world.perk(o, 'stalls')) lines.push(!world.priority.herd ? 'Hayvan önceliği kapalı, çobanlar çalışmıyor.' : out ? `Çevrede ${out} yaban atı var. Her biri ${WILD.horse.bait} tahıl ister.` : 'Çevrede yaban atı kalmadı, birkaç günde yenisi gelir.');
      if (n >= 2) lines.push('İki tok attan arada bir tay doğar.');
    }
    if (o.type === 'dock' && o.built && world.atSea) { const n = SHIP.every - (world.day % SHIP.every); lines.push(world.ship ? 'Ticaret gemisi limanda, fiyatlar iyi.' : `Gemi ${n} gün sonra gelir.`); }
    if ((o.type === 'observatory' || o.type === 'library') && o.built) lines.push(...world.skyLines());
    if (o.type === 'monument' && o.built) lines.push(...world.monumentLines());
    if ((o.type === 'center' || o.type === 'townhall') && o.built) lines.push(world.pulseSummaryLine());
    if (o.built) lines.push(...world.guildLines(o), ...world.hearthcraftLines(o), ...world.fortifyLines(o), ...world.financeLines(o), ...world.plagueLines(o), ...world.archLines(o), ...world.airshipLines(o), ...world.terraceLines(o), ...world.nightOpsLines(o), ...world.biomeLines(o), ...world.artisanLines(o), ...world.bellLines(o), ...world.grid2Lines(o), ...world.botanyLines(o), ...world.siegecraftLines(o), ...world.megaLines(o), ...world.potionLines(o), ...world.mortarLines(o), ...world.clockLines(o), ...world.archiveLines(o), ...world.saltworksLines(o), ...world.autohubLines(o), ...world.starportLines(o), ...world.weatherOpsLines(o), ...world.drillLines(o), ...world.legacyLines(o), ...world.memorialLines(o), ...world.ecologyLines(o), ...world.nomadCampLines(o), ...world.forgecraftLines(o), ...world.cultureLines(o), ...world.devotionLines(o), ...world.invent2Lines(o), ...world.wonder2Lines(o), ...world.husbandryLines(o), ...world.winterPrepLines(o), ...world.congressLines(o), ...world.wartimeLines(o), ...world.parliamentLines(o), ...world.runeLines(o), ...world.wilds2Lines(o), ...world.folkloreLines(o), ...world.siegeLines(o));
    if (d.housing) lines.push(`Yaşayan: ${world.residents(o).length}/${world.perk(o, 'housing')} kişi`);
    if (world.perk(o, 'cap')) lines.push(`Depo sınırı: +${world.perk(o, 'cap') + world.storeCap(o)}`);
    if (o.built && d.depot) { const l = world.shelfOf(o); lines.push(l.length ? `İçinde: ${l.slice(0, 6).map(([k, n]) => `${n} ${lowName(k)}`).join(', ')}${l.length > 6 ? ` ve ${l.length - 6} çeşit mal daha` : ''}.` : 'İçi boş.', ...world.storeLines(o)); if (world.isStore(o)) for (const [k, n, left] of world.trendOf()) lines.push(`Sayım: ${lowName(k)} günde ${n > 0 ? '+' : '−'}${Math.abs(n)}${left < 9 ? `, ${Math.max(1, Math.round(left))} güne biter` : ''}.`); }
    if (d.light) lines.push(`Işık yarıçapı: ${num(world.rangeOf('light', o.lv))} kare`);
    if (o.up !== undefined) lines.push(`${o.to ? `${MATERIALS[o.to].to} çevriliyor` : 'Yükseltiliyor'}: %${Math.round(o.up * 100)}`);
    if (o.lack) lines.push(`Gelen malzeme: ${world.supplyOf(o).map(([k, n, all]) => `${n}/${all} ${lowName(k)}`).join(', ')}. Köylüler depodan taşıyor.`);
    if (o.built && world.buildingCorrupted(o)) lines.push(o.type === 'pen' ? 'Karanlık bulaşmış, hayvanlar ürün vermiyor. Toprağı arındır.' : 'Karanlık bulaşmış, verimi düştü.');
    if (d.guards) lines.push(`Bekçi: ${world.guardsOf(o).length}/${o.want}`);
    if (d.guards && o.built && world.guardsOf(o).length < o.want) lines.push('Köyün en az yarısı sivil kalır. Daha çok bekçi için nüfusu artır.');
    if (o.dim && o.type !== 'coil') lines.push(o.type === 'spark' ? 'Mana yok, ateş edemiyor.' : 'Mana yok, arındıramıyor.');
  } else if (cur.animal) {
    const d = WILD[o.type], dog = o.type === 'dog'; title = dog ? `Sahipsiz ${DOGS[o.breed].name}` : d.name; max = d.calm ?? 1; now = o.calm ?? 0;
    lines = [d.text]; if (!dog && !o.dead) lines.push(wildLine(world, o)); if (dog) lines.push(`${DOGS[o.breed].name}: ${DOGS[o.breed].text}`);
    const by = world.villagers.find((v) => v.job?.wild === o.id);
    if (by) lines.push(`${by.name} ${by.job.act === 'hunt' ? 'avlıyor' : o.lead ? `${o.type === 'horse' ? 'ahıra' : 'ağıla'} götürüyor` : 'ilgileniyor'}.`);
    else if (o.mark) { const c = o.mark === 'tame' && world.canTame(o); lines.push(!world.priority.herd ? 'Hayvan önceliği kapalı, kimse gitmez.' : c && !c.ok ? `${c.reason}.` : 'İşaretli, boşa çıkan ilk köylü gidecek.'); }
  } else if (cur.dog) {
    const d = DOGS[o.breed]; title = o.name;
    lines = [`${world.dogKind(o)}.`, d.text, ...(o.mix ? [DOGS[o.mix].text] : []), ...(o.line ? [`Soyu sayesinde canı ve gücü %${Math.round(o.line * EVOLVING.line * 100)} fazla.`] : []), o.biting ? 'Dövüşüyor.' : o.rest ? 'Yaralı, dinleniyor.' : o.post ? 'Gösterdiğin yeri bekliyor.' : 'Köyde dolaşıyor.', `Yemi: her akşam ${DOG.eat} et, süt ya da tahıl.`];
    if (o.hungry) lines.push('Aç. Bu akşam da yemezse köyü terk eder.');
    if (world.isBreed(o, 'collie') && !world.pens.length) lines.push('Bakacağı dolu bir ağıl yok.');
  } else if (cur.plan) {
    const c = world.canPlace(o.type, o.x, o.y), i = world.plans.indexOf(o);
    title = `Plan: ${BUILDINGS[o.type].name}`; now = 0; max = 1;
    lines = [`Sırada ${i + 1}.`, c.ok ? 'Yeri ve malzemesi hazır.' : c.poor ? 'Malzeme bekliyor.' : c.reason.startsWith('Toprak') ? 'Işık kulesi toprağı arındırınca kurulur.' : ['Kayalık', 'Önce ağaçlar kesilmeli'].includes(c.reason) ? 'Köylüler önce yerini açacak.' : `${c.reason}.`];
  } else if (cur.camp) {
    const t = TRIBES[o.id], all = world.campFolk(o); title = `${ALLIES[o.id].name} yurdu`; now = 0; max = 1;
    lines = [`${t.folk}. ${t.text}`, o.lost ? 'Yurt karanlığa düştü. Toprağı arınırsa halkı geri döner.' : `Yurtta ${all.length} kişi yaşıyor, ${all.filter((p) => p.kid).length} çocuk.`, `Köyünüzde bu halktan ${world.villagers.filter((v) => v.folk === o.id).length} kişi var.`];
  } else if (cur.kin) {
    title = `${o.name} ${o.clan}`; now = 0; max = 1;
    lines = [`${TRIBES[o.camp].folk}, ${ALLIES[o.camp].name} yurdu${o.kid ? ', çocuk' : ''}.`, { join: 'Köyünüze yerleşmeye geliyor.', visit: 'Köyünüzü ziyarete geliyor.', back: o.was ? 'Köyünüzden ayrıldı, yurda gidiyor.' : 'Ziyaretten yurduna dönüyor.' }[o.way] ?? 'Yurdunda işinde gücünde.', ...wayLines(o, world.errand(o))];
  } else if (cur.sight) {
    const d = SIGHTS[o.type], who = world.usersOf(o); title = o.name; now = 0; max = 1;
    lines = [d.text, world.corrupt[o.y * N + o.x] ? 'Toprağı bozuk, arındırılınca işe yarar.' : who.length ? `Yararlanan: ${who.length > 3 ? `${who.length} bina` : who.map((b) => BUILDINGS[b.type].name).join(', ')}` : 'Şu an yakınında uygun bina yok.'];
  } else if (cur.fog) {
    const c = world.canSurvey(o.x, o.y), v = world.scoutOut(); title = 'Keşfedilmemiş yer'; now = 0; max = 1;
    lines = ['Burada ne olduğunu kimse bilmiyor. Bir gözcü çevreyi açar, atlı gözcü daha hızlı gider.', v ? `${v.name} yolda.` : c.ok ? 'Özel bir yer bulursa köyün morali artar.' : `${c.reason}.`];
  } else if (cur.ruin) {
    const d = RUINS[o.type], tally = {}, foes = world.ruinFoes(o), party = world.partyOf(o);
    for (const e of foes) tally[ENEMIES[e.type].name] = (tally[ENEMIES[e.type].name] ?? 0) + 1;
    title = d.name; now = o.search; max = SCOUT.search; trip = world.canExplore(o);
    lines = [d.text, foes.length ? `İçeride: ${Object.entries(tally).map(([n, c]) => `${c} ${n}`).join(', ')}` : 'Yaratıklar temizlendi.',
      `Ödül: ${[...Object.entries(d.reward).map(([k, n]) => `${n} ${RES[k][0].toLocaleLowerCase('tr')}`), d.folk && `${d.folk} köylü`, d.tech && 'bir teknoloji'].filter(Boolean).join(', ')}`];
    if (party.length) lines.push(o.search > 0 && !foes.length ? `Araştırılıyor: %${Math.floor((o.search / SCOUT.search) * 100)}` : `${party.length} kişilik ekip yolda.`);
    else if (!trip.ok) lines.push(trip.reason + '.');
  } else if (cur.core) { const m = world.temperOf(o); title = `${m.name} çekirdek`; lines = [m.text, 'Her gece düşman gönderir. Işık kulesi menziline girince yanar, kuleler de vurur.', world.wardenOf(o) ? 'Bekçisi yaşıyor: önce onu yıkmalısın.' : o.woke ? 'Bekçisi yıkıldı, korumasız.' : 'Canı yarıya inince bekçisi uyanır.']; }
  else if (cur.cyst) {
    const party = world.cystParty(o); trip = world.canRaidCyst(o); title = 'Karanlık çıban';
    lines = ['Olgun karanlıktan beslenen canlı düğüm. Yakındaki ışık kulelerinin menzilini 1 kare kısar ve her gece ek yaratık salar.',
      'Işık kulesi ya da kule menziline girerse yanar; gündüz iki kişilik ekip gönderip parçalayabilirsin.',
      'Ödül: 12 mana, 1 mücevher ve çevresinin arınması.'];
    if (party.length) lines.push(`Temizleniyor: %${Math.floor((1 - o.hp / o.maxHp) * 100)}`);
    else if (!trip.ok) lines.push(trip.reason + '.');
  } else if (cur.warcamp) {
    const party = world.warcampParty(); trip = world.canRaidWarcamp(); title = 'Karanlık ordugâh';
    lines = world.warcampLines(o);
    if (party.length) lines.push(`Baskın sürüyor: %${Math.floor((1 - o.hp / o.maxHp) * 100)}`);
    else if (!trip.ok) lines.push(trip.reason + '.');
  } else if (cur.citadel) {
    const party = world.citadelParty(); trip = world.canRaidCitadel(); title = 'Karanlık Hisar';
    lines = world.citadelLines(o);
    if (party.length) lines.push(`Kuşatma sürüyor: %${Math.floor((1 - o.hp / o.maxHp) * 100)}`);
    else if (!trip.ok) lines.push(trip.reason + '.');
  } else if (cur.ghost) {
    title = 'Hayalet gemi';
    lines = ['Sis içinden çıkıp kıyıyı topa tutan ve boğulmuş salan lanetli kadırga.',
      'Kıyıdaki kuleler ve yıldırım büyüsüyle batırılabilir; Deniz Feneri varsa zırhı yarı yarıya yanar.',
      'Şafakta batmadan önce yıkarsan altın, mana ve mücevher bırakır.'];
  }
  else if (o.name) {
    title = world.fullName(o) + (o.guard ? ' (bekçi)' : ''); max = world.maxHp(o);
    const doing = world.eveWord(o) ? world.eveWord(o) : o.under && !o.under.out ? (o.carry ? `Yer altında, ${RES[o.carry.res][0].toLocaleLowerCase('tr')} taşıyor` : o.working ? 'Yer altında kazıyor' : 'Yer altında yürüyor') : o.job?.tub ? 'Ocak arabasını sürüyor' : o.job?.lay ? 'Ray döşüyor' : o.job?.piece ? 'Alet yapıyor' : o.ride ? 'Araçta gidiyor' : o.board ? 'Durakta araç bekliyor' : o.tun ? 'Tünelden geçiyor' : world.onDuty(o) ? (o.working ? 'Dövüşüyor' : 'Nöbette') : o.scare > world.now ? 'Kaçıyor' : o.rest ? (o.inside ? 'Dinleniyor' : 'Dinlenmeye gidiyor') : o.inside ? 'Sığınakta' : o.carry && !o.job ? `${RES[o.carry.res][0]} taşıyor` : o.job ? doingOf(o.job) : world.isChild(o) ? 'Oynuyor' : 'Boşta', why = world.reason(o), way = world.errand(o), off = way && !way.here && o.job && !o.carry;
    lines = [`${doing}${off ? ' (yolda)' : ''}${why ? `: ${why}` : ''}`, ...wayLines(o, way)];
    const ep = world.villagerEpitaph(o); if (ep) lines.push(ep.summary);
    lines.push(...world.dynastyLines(o), ...world.heritageLines(o), ...world.kinshipLines(o), ...world.mindLines(o), ...world.socialLines(o)); if (world.clad(o)) lines.push('Üstünde kışlık giysi var.');
    if (o.tired) lines.push('Dün çok çalıştı, bugün yorgun: işi yavaş.');
    const t = world.title(o); if (!world.isChild(o)) lines.push(`${ageText(o)}${t !== 'acemi' ? `, ${t}` : ''}`); else lines.push(ageText(o));
    const other = Object.keys(o.skill).filter((k) => world.rank(o, k) && k !== world.bestSkill(o).kind).map((k) => `${RANKS[world.rank(o, k)]} ${TRADES[k]}`);
    if (other.length) lines.push(`Ayrıca ${other.join(', ')}`);
    if (o.kit) { const t = Object.keys(TOOLS).filter((k) => o.kit[k] && (k === 'gear' ? o.guard : o.used?.[k] >= world.day - 1)).map((k) => `${world.toolName(o, k).toLocaleLowerCase('tr')}${k === 'gear' && o.dent ? ' (ezik)' : ''}${o.heir?.k === k ? ((o.heir.gen ?? 1) > 1 ? `, ${o.heir.n} yadigârı (${o.heir.gen}. kuşak)` : `, ustası ${o.heir.n}'dan kalma`) : ''}`); if (t.length) lines.push(`Aleti: ${t.join(', ')}.`); }
    const horse = world.horseOf(o); if (horse) lines.push(o.mount ? `${horse.name} adlı atının üstünde.` : `Atı: ${horse.name}`);
    if (o.sick) lines.push(`Hasta: ${o.sick} gün. Yavaş çalışır, bulaştırabilir.`);
    if (o.hungry) lines.push('Aç: yavaş çalışıyor.');
    for (const t of [world.thirstLine(o), world.dutyLine(o)]) if (t) lines.push(t);
    if (world.mourns(o)) lines.push('Yasta: yavaş çalışır, bekçiyse daha sert vurur.');
    if (o.taught) lines.push('Yanındaki yaşlıdan iki kat hızlı öğreniyor.');
  }
  else { title = ENEMIES[o.type].name; const d = ENEMIES[o.type]; lines = [o.type === 'warden' ? `Her vuruşta çevresindeki binalara ${WARDEN.building} hasar` : `Hasar ${d.dps}/sn`]; if (d.tell) lines.push(d.tell); if (o.slow > 0) lines.push('Tuzağa bastı, yavaşladı.'); }
  const ally = cur.camp && world.allies.find((a) => a.id === o.id);
  const stamp = ((cur.building && o.built) || cur.dog ? breedStamp(world, o) : '') + (cur.building && o.built ? featStamp(world, o) : '') + (ally ? `${ally.bond}/${ally.last}/${world.day}/${o.lost}/${o.moved}/${world.housing > world.villagers.length}/${ALLIES[o.id] && Math.floor(world.res[ALLIES[o.id].likes] / 10)}` : cur.building ? `${o.type === 'smithy' || o.type === 'center' ? world.forge.queue.map((q) => q.k + q.g) : ''}/${o.make}/${o.grove}/${o.cls}/${o.rise}/${o.first}/${o.push}/${world.stageOf(o).step}/${o.grain}/${o.type === 'farm' && `${o.rot}:${o.fert}:${o.autoClover}:${world.compost}`}/${world.age}/${BUILDINGS[o.type].housing ? world.residents(o).map((v) => v.id).join() : ''}/${o.id}/${o.lv}/${o.built}/${o.up !== undefined}/${o.mat}/${o.type === 'runestone' && o.rune}/${o.type === 'sunmirror' && `${o.dir}:${o.mirrorLit}:${o.mirrorReach}`}/${o.type === 'outpost' && `${o.role}:${o.escort}:${world.outpostStockSum(o)}:${world.convoys?.length}`}/${o.type === 'institute' && `${o.pw >= 0.5}:${(world.mega?.built ?? []).join()}`}/${o.type === 'alchemist' && JSON.stringify([world.potions?.stock, world.potions?.bloomDay])}/${o.type === 'mortar' && o.shell}/${o.type === 'clockmaker' && `${world.clockMode()}:${world.clockwork?.springDay}:${world.clockwork?.watches}`}/${o.type === 'archive' && `${world.archiveEdict()}:${world.archive?.scrolls}:${world.archive?.lastCompile}`}/${o.type === 'autohub' && `${o.pw >= 0.5}:${world.autohubMode()}`}/${o.type === 'riverport' && `${o.cargo}:${world.barges?.length}:${world.frozen}:${world.iceBreak}`}/${(o.type === 'siphon' || o.type === 'shrine' || o.type === 'magetower') && `${world.alchemy?.essence}:${world.alchemy?.dread}:${Object.values(world.alchemy?.active ?? {}).join()}:${world.karma}`}/${(o.type === 'library' || o.type === 'university' || o.type === 'lookout') && `${world.adapt?.active}:${world.adapt?.samples}:${world.adapt?.doctrines?.length}`}/${o.type === 'dock' && world.ship}/${o.type === 'dam' && `${o.open}${o.level >= DAM.wave}`}/${o.type === 'graveyard' && world.graves.length}/${BUILDINGS[o.type].up && o.built && world.kinsOf(o).length}/${o.type === 'stop' && world.tramNeed(o)}/${o.type === 'stable' && JSON.stringify([o.use, world.horsesOf(o).map((h) => [h.id, h.rider, h.up, world.canRide(h)])])}` : o.genes ? `${o.id}/${world.day}/${o.mate}/${o.mem?.length}/${world.villagers.length}/${o.guard}/${o.coin}/${o.ware}/${world.horses.length}/${world.horseOf(o)?.id}` : '');
  if (infoFor !== o || box.dataset.s !== stamp) {
    infoFor = o; box.dataset.s = stamp;
    const m = el('div', 'meter'); m.append(el('i'));
    m.hidden = !!(cur.sight || cur.fog || cur.camp || cur.kin); box.replaceChildren(el('h2', '', title), m, el('div', 'lines'));
    if (cur.building && !o.built) { const st = world.stageOf(o), ol = el('ol', 'steps'); st.names.forEach((n, i) => { const li = el('li', i < st.step ? 'did' : i === st.step ? 'now' : '', n); if (i === st.step) li.setAttribute('aria-current', 'step'); ol.append(li); }); box.append(ol); }
    if (cur.building && world.canFavor(o)) { const b = el('button', o.first ? 'on' : '', o.first ? 'Önceliği kaldır' : o.built ? 'Öncelik ver' : 'Önce bunu kur'); b.title = 'Köylüler bu işte önce burayı seçer.'; b.onclick = () => { world.assign(o, 'first', o.first ? null : true); sound.play('click'); refresh(); }; box.append(b, ' '); }
    if (cur.unit && o.genes) { box.prepend(portrait(o)); const b = el('button', 'follow'); b.onclick = () => { view.follow = view.follow === o ? null : o; info(); }; box.append(b, ...personBox(o)); }
    if (cur.kin) { box.prepend(portrait(o)); const b = el('button', '', 'Yurdunu göster'); b.onclick = () => { const q = world.campOf(o.camp); look(q.x, q.y); view.selected = { camp: q }; refresh(); }; box.append(b); }
    if (ally) {
      if (!o.lost) {
        const pol = el('section', 'ally');
        const spyCan = world.canSendSpy(ally);
        const spyBtn = el('button', '', 'Casus yolla (12 altın, 2 gün)');
        spyBtn.disabled = !spyCan.ok;
        spyBtn.title = spyCan.ok ? 'Zeki bir köylüyü gizlice istihbarat toplamaya yollar.' : spyCan.reason;
        spyBtn.onclick = () => { const r = world.sendSpy(ally); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); info(); };
        box.append(...inTab('Dostluk', allyCard(ally, () => info(), pol)), ...inTab('Siyaset', ...(pol.children.length ? [pol, spyBtn] : [spyBtn])));
      }
    }
    if (cur.animal) box.append(wildBox(o));
    if (cur.dog) { const post = el('button', '', 'Bekleyeceği yeri seç'), free = el('button', '', 'Köyde dolaşsın'); post.onclick = () => setTool({ kind: 'post', id: o.id, b: o }); free.onclick = () => { world.assign(o, 'post', null); world.assign(o, 'stroll', null); info(); }; const row = el('div', 'row'); row.append(post, free); box.append(row, dogBox(world, o, breedUi)); }
    if (cur.fog) { const b = el('button', 'send', 'Gözcü yolla'); b.onclick = () => { const c = world.survey(o.x, o.y); if (c.ok) { sound.play('place'); message(`${c.scout.name} yola çıktı.`, 'good'); } else message(`${c.reason}.`, 'warning'); refresh(); }; box.append(b); }
    if (cur.ruin) { const b = el('button', 'send', `Keşif ekibi yolla (${SCOUT.party} kişi)`); b.onclick = () => { const c = world.explore(o); if (c.ok) sound.play('place'); else message(c.reason, 'warning'); refresh(); }; box.append(b); }
    if (cur.cyst) { const b = el('button', 'send', 'Temizlik ekibi yolla (2 kişi)'); b.onclick = () => { const c = world.raidCyst(o); if (c.ok) sound.play('place'); else message(c.reason, 'warning'); refresh(); }; box.append(b); }
    if (cur.warcamp) { const b = el('button', 'send', 'Ordugâha baskın yap (3 kişi)'); b.onclick = () => { const c = world.raidWarcamp(); if (c.ok) sound.play('place'); else message(c.reason, 'warning'); refresh(); }; box.append(b); }
    if (cur.citadel) { const b = el('button', 'send', 'Hisara kuşatma düzenle (4 kişi)'); b.onclick = () => { const c = world.raidCitadel(); if (c.ok) sound.play('place'); else message(c.reason, 'warning'); refresh(); }; box.append(b); }
    if (cur.plan) { const row = el('div', 'row'), a = el('button', '', 'Öne al'), b = el('button', '', 'Vazgeç'); a.onclick = () => { world.hastenPlan(o); info(); }; b.onclick = () => { world.removePlan(o); view.selected = null; refresh(); }; row.append(a, b); box.append(row); }
    if (cur.building && world.needsPick(o)) { const p = el('button', 'wide star', 'Uzmanlık seç'); p.onclick = () => { const q = box.querySelector('.feats'); infoTab = 'Yükselt'; [...box.querySelectorAll('.infotabs button')].find((t) => t.textContent === 'Yükselt')?.click(); q?.scrollIntoView({ block: 'nearest' }); }; box.append(...inTab('Durum', p)); }
    if (cur.building && o.built && (o.type === 'market' || o.type === 'bank' || ((o.type === 'dock' || o.type === 'harbor') && world.ship))) box.append(...tradeBox(o));
    if (cur.building && o.built && o.type === 'harbor') {
      const sec = el('section', 'voyages');
      if (world.voyage) {
        const vd = VOYAGES[world.voyage.kind];
        sec.append(el('p', '', `${vd.name} seferi denizde: ${Math.max(1, world.voyage.ends - world.day)} gün sonra döner.`));
      } else {
        for (const [k, vd] of Object.entries(VOYAGES)) {
          const can = world.canVoyage(k), cost = Object.entries(vd.cost).map(([r, n]) => `${n} ${RES[r][0].toLocaleLowerCase('tr')}`).join(', ');
          const b = el('button', '', `${vd.name} (${vd.days} gün, ${vd.crew} kişi)`);
          b.title = `${vd.text} Gerekli: ${cost}.`;
          b.disabled = !can.ok;
          b.onclick = () => { const r = world.launchVoyage(o, k); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); info(); };
          sec.append(b, el('p', 'dim', `${vd.text} (${cost})${can.ok ? '' : ` — ${can.reason}`}`));
        }
      }
      const gal = world.galleonOf(o);
      if (gal) {
        sec.append(el('p', '', `Kıyı Kalyonu devriyede (Can ${Math.round(gal.hp)}/${gal.maxHp}, şafakta +4 balık, +2 altın).`));
        if (gal.hp < gal.maxHp) {
          const rc = world.canRepairGalleon(o);
          const rb = el('button', '', 'Kalyonu onar (10 odun, 4 demir)');
          rb.disabled = !rc.ok;
          rb.title = rc.ok ? 'Kıyı Kalyonunu tersanede tamir eder.' : rc.reason;
          rb.onclick = () => { const r = world.repairGalleon(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); info(); };
          sec.append(rb);
        }
      } else {
        const gc = world.canBuildGalleon(o);
        const gb = el('button', '', 'Kıyı Kalyonu inşa et (30 odun, 10 demir, 6 kumaş)');
        gb.disabled = !gc.ok;
        gb.title = gc.ok ? 'Açık suda devriye gezen, hayalet gemilere ve kıyı düşmanlarına top atan savaş gemisi.' : gc.reason;
        gb.onclick = () => { const r = world.buildGalleon(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); info(); };
        sec.append(gb);
      }
      if (world.naval?.leviathan?.hp > 0) {
        sec.append(el('p', 'dim', `Derinlik Leviathanı açıkta: Can ${Math.round(world.naval.leviathan.hp)}/${world.naval.leviathan.maxHp}!`));
      }
      box.append(...inTab('Seferler', sec));
    }
    if (cur.building && o.type === 'library') { const b = el('button', '', 'Buluşları aç'); b.onclick = () => openTechs('tech'); box.append(b, ' '); }
    if (cur.building && o.built && (o.type === 'library' || o.type === 'university')) {
      const ad = world.adapt, mut = ad?.active && MUTATIONS[ad.active];
      if (mut) {
        const known = world.hasDoctrine(ad.active);
        const line = known
          ? `Karanlık uyumu: ${mut.name} — Karşı-doktrin açık (${mut.doctrine}).`
          : `Karanlık uyumu: ${mut.name} — ${mut.text} (Örnek: ${ad.samples ?? 0}/${ADAPT.sampleNeed})`;
        box.append(el('p', known ? '' : 'dim', line));
        if (!known) {
          const cs = world.canStudySample();
          const sb = el('button', '', `Otopsi doktrini geliştir (${ADAPT.sampleNeed} örnek, ${ADAPT.studyGold} altın)`);
          sb.disabled = !cs.ok;
          sb.title = cs.ok ? `${mut.doctrine}: ${mut.counterText}` : cs.reason;
          sb.onclick = () => { const r = world.studySample(); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
          box.append(sb, ' ');
        }
      }
    }
    if (cur.building && o.built && o.type === 'lookout' && world.adapt?.active) {
      const mut = MUTATIONS[world.adapt.active];
      box.append(el('p', 'dim', `Karanlık mutasyonu: ${mut.name} — ${mut.text}`));
    }
    if (cur.building && o.built && o.type === 'runestone') {
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Kazınacak rün:'));
      for (const [k, rd] of Object.entries(RUNES)) {
        const b = el('button', world.runeOf(o) === k ? 'on' : '', rd.name);
        b.title = rd.text;
        b.onclick = () => { const r = world.setRune(o, k); if (r.ok) sound.play('spellcast'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && o.type === 'sunmirror') {
      const d = world.mirrorDir(o), infoLine = o.mirrorLit
        ? `Işık bağlı: ${OPTIC_DIRS[d].name} yönüne ${o.mirrorReach} kare huzme${world.focalPoints?.length ? ` (${world.focalPoints.length} Yakıcı Odak)` : ''}.`
        : 'Işık kaynağına bağlı değil: Köy Ateşi, Işık Kulesi ya da başka bir ayna huzmesinin içine kur.';
      box.append(el('p', o.mirrorLit ? '' : 'dim', infoLine));
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Yansıtma yönü:'));
      for (const od of OPTIC_DIRS) {
        const b = el('button', d === od.id ? 'on' : '', od.name);
        b.onclick = () => { const r = world.setMirrorDir(o, od.id); if (r.ok) sound.play('place'); refresh(); };
        row.append(b);
      }
      const rot = el('button', 'all', 'Çevir ↻');
      rot.onclick = () => { world.setMirrorDir(o, (d + 1) % 8); sound.play('place'); refresh(); };
      row.append(rot);
      box.append(row);
    }
    if (cur.building && o.built && world.isTower(o.type) && !BUILDINGS[o.type].splash) { // tek hedefli kule: kime atsın
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Önce kime atsın?'));
      for (const [k, name] of Object.entries(AIMS)) { const b = el('button', world.aimOf(o) === k ? 'on' : '', name); b.onclick = () => { world.assign(o, 'aim', k); for (const q of row.querySelectorAll('button')) q.classList.toggle('on', q === b); }; row.append(b); }
      const all = el('button', 'all', 'Aynı tür kulelerin hepsine uygula'); all.onclick = () => { const k = world.aimOf(o); let n = 0; for (const q of world.buildings) if (q.type === o.type) { world.assign(q, 'aim', k); n++; } message(`${n} kule artık önce ${AIMS[k].toLocaleLowerCase('tr')} düşmana atacak.`, 'good'); }; row.append(all); box.append(row);
    }
    if (cur.building && o.built && world.canAmmoTower(o)) {
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Mühimmat:'));
      for (const [k, ad] of Object.entries(AMMO_KINDS)) {
        const b = el('button', world.ammoOf(o) === k ? 'on' : '', ad.name);
        b.title = ad.text;
        b.onclick = () => { world.setTowerAmmo(o, k); sound.play('place'); refresh(); };
        row.append(b);
      }
      const all = el('button', 'all', 'Aynı tür kulelere uygula');
      all.onclick = () => { const k = world.ammoOf(o); let n = 0; for (const q of world.buildings) if (q.type === o.type && q.built) { world.setTowerAmmo(q, k); n++; } message(`${n} kule artık ${AMMO_KINDS[k].name} mühimmat kullanacak.`, 'good'); refresh(); };
      row.append(all);
      box.append(row);
    }
    if (cur.building && o.built && (BUILDINGS[o.type]?.damage > 0) && !o.tempered && world.hasMasterForge()) {
      const tc = world.canTemperTower(o), tb = el('button', '', `Çelik su ver (${FORGECRAFT.temperCost.iron} demir, ${FORGECRAFT.temperCost.coal} kömür, ${FORGECRAFT.temperCost.gold} altın)`);
      tb.disabled = !tc.ok; tb.title = tc.ok ? 'Bu kuleye kalıcı +%18 hasar ve +1 menzil verir.' : tc.reason;
      tb.onclick = () => { const r = world.temperTower(o); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
      box.append(tb, ' ');
    }
    if (cur.building && o.built && (o.type === 'smithy' || o.type === 'steelworks') && world.plateCost()) {
      const pc = world.canForgePlateArmor(), cost = world.plateCost();
      const pb = el('button', '', `Ağır bekçi zırhı döv (${cost.iron} demir, ${cost.coal} kömür, ${cost.gold} altın)`);
      pb.disabled = !pc.ok; pb.title = pc.ok ? 'Tüm bekçilere kalıcı +%10 can ve -%6 alınan hasar koruması ekler.' : pc.reason;
      pb.onclick = () => { const r = world.forgePlateArmor(); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
      box.append(pb, ' ');
    }
    if (cur.building && o.built && o.type === 'moat' && !o.wetMoat && !o.icedMoat) {
      if (!o.tarred && !(o.tarLit > 0)) {
        const cc = world.canCoatMoat(o), cb = el('button', '', `Katranla (${FORTIFY.tarCoal} kömür)`);
        cb.disabled = !cc.ok; cb.title = cc.ok ? 'Kuru hendeğe katran döker; düşman basınca tutuşur.' : cc.reason;
        cb.onclick = () => { const r = world.coatMoat(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
        const lb = el('button', '', 'Tüm hattı katranla');
        lb.disabled = !cc.ok; lb.title = 'Bitişik tüm kuru hendekleri malzeme yettiğince katranlar.';
        lb.onclick = () => { const r = world.coatMoatLine(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
        box.append(cb, ' ', lb, ' ');
      } else if (o.tarred && !(o.tarLit > 0)) {
        const ib = el('button', '', 'Katranı ateşle');
        ib.title = 'Katranlı hendeği ve bitişik katran hattını hemen tutuşturur.';
        ib.onclick = () => { const r = world.igniteMoat(o); if (r.ok) sound.play('blast'); else message(r.reason, 'warning'); refresh(); };
        box.append(ib, ' ');
      }
    }
    if (cur.building && o.built && (o.type === 'shrine' || o.type === 'magetower')) {
      const pc = world.canHoldPrayer(), pb = el('button', '', `Dua töreni düzenle (${DEVOTION.prayerMana} mana)`);
      pb.disabled = !pc.ok; pb.title = pc.ok ? `+${DEVOTION.prayerFaith} inanç kazandırır, büyü gerilimini sıfırlar ve +${DEVOTION.prayerMood} moral verir.` : pc.reason;
      pb.onclick = () => { const r = world.holdPrayer(); if (r.ok) sound.play('divine'); else message(r.reason, 'warning'); refresh(); };
      box.append(pb, ' ');
    }
    if (cur.building && (o.type === 'workshop' || o.type === 'device')) {
      const b = el('button', '', 'İcatları aç'); b.onclick = () => openTechs('invent'); box.append(b, ' ');
      if (o.type === 'workshop' && o.built) {
        const fc = world.canFundInvention(), fb = el('button', '', `Mucit hibesi (${INVENT2.grantCost.gold} altın, ${INVENT2.grantCost.iron} demir)`);
        fb.disabled = !fc.ok; fb.title = fc.ok ? 'Süren deneyi +%45 hızlandırır ve doğa defterine 2 gizli parça uyumu ekler.' : fc.reason;
        fb.onclick = () => { const r = world.fundInvention(); if (r.ok) sound.play('idea'); else message(r.reason, 'warning'); refresh(); };
        box.append(fb, ' ');
      }
      if (o.type === 'device' && o.built) {
        const oc = world.canOverclockDevice(o), ob = el('button', '', `Aşırı yükle (${INVENT2.overclockMana} mana)`);
        ob.disabled = !oc.ok; ob.title = oc.ok ? 'Bu icadı bugün ve bu gece +%35 yüksek güçle çalıştırır.' : oc.reason;
        ob.onclick = () => { const r = world.overclockDevice(o); if (r.ok) sound.play('gizmo'); else message(r.reason, 'warning'); refresh(); };
        box.append(ob, ' ');
      }
    }
    if (cur.building && o.built && canEnter(o)) { const b = el('button', 'send', hasFloor(o.type) ? 'Aşağı in' : 'İçeri gir'); b.title = hasFloor(o.type) ? 'Ocağa çift tıklayarak ya da U ile de inersin.' : 'Binaya çift tıklayarak da girersin.'; b.onclick = () => enterRoom(o); box.append(b, ' '); }
    if (cur.building && o.type === 'engine' && o.built) { const b = el('button', '', o.off ? 'Çalıştır' : 'Durdur'); b.onclick = () => { const off = !o.off; world.assign(o, 'off', off); if (off) world.assign(o, 'hot', null); b.textContent = off ? 'Çalıştır' : 'Durdur'; info(); }; box.append(b, ' '); }
    if (cur.building && o.built && o.type === 'stop') box.append(lineBox(o));
    if (cur.building && o.built && world.isNode(o) && (o.type !== 'stop' || world.tramNeed(o))) box.append(powerBox(o));
    if (cur.building && o.built && world.isNode(o) && !['pole', 'engine', 'mill', 'flywheel', 'stop'].includes(o.type)) { const b = el('button', '', o.off ? 'Çalıştır' : 'Durdur'); b.onclick = () => { const off = !o.off; world.assign(o, 'off', off); refresh(); b.textContent = off ? 'Çalıştır' : 'Durdur'; }; box.append(b, ' '); if (!['windmill', 'boiler', 'reactor'].includes(o.type)) { const v = el('button', o.vital ? 'on' : '', 'Güç önce buraya'); v.onclick = () => { const vital = !o.vital; world.assign(o, 'vital', vital); v.classList.toggle('on', vital); refresh(); }; box.append(v, ' '); } }
    if (cur.building && o.built && o.type === 'center' && !world.legacy?.chosenHere && world.day <= LEGACY_MAX_DAY) {
      const lrow = el('div', 'aims');
      lrow.append(el('span', 'dim', 'Kurucu Yadigârı seç (ücretsiz, kalıcı):'));
      for (const [lk, ld] of Object.entries(HEIRLOOMS)) {
        const c = world.canChooseLegacy(lk);
        const lb = el('button', world.hasHeirloom(lk) ? 'on' : '', ld.name);
        lb.disabled = !c.ok;
        lb.title = c.ok ? ld.desc : c.reason;
        lb.onclick = () => { const r = world.chooseLegacy(lk); if (r.ok) sound.play('treasure'); else message(r.reason, 'warning'); refresh(); };
        lrow.append(lb);
      }
      box.append(lrow);
    }
    if (cur.building && o.built && (o.type === 'center' || o.type === 'townhall')) {
      const pulse = world.villagePulse();
      if (pulse.length) {
        const prow = el('div', 'aims');
        prow.append(el('span', 'dim', 'Köy Nabzı (tıkla ve konuma git):'));
        for (const al of pulse) {
          const pb = el('button', 'all', al.text);
          pb.onclick = () => { look(al.x + 0.5, al.y + 0.5); sound.play('click'); };
          prow.append(pb);
        }
        box.append(prow);
      }
    }
    if (cur.building && o.built && (o.type === 'center' || o.type === 'townhall' || o.type === 'firehouse') && (world.season?.id === 'winter' || world.sky === 'blizzard')) {
      const sc = world.canClearSnow(), sb = el('button', '', 'Kar kürüme seferberliği (10 odun)');
      sb.disabled = !sc.ok; sb.title = sc.ok ? 'Tipiyi ve soğuğu kırar, gün boyu +%12 yürüyüş hızı ve +3 moral verir.' : sc.reason;
      sb.onclick = () => { const r = world.clearSnow(); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(sb, ' ');
    }
    if (cur.building && world.isStore(o)) {
      const row = el('div', 'aims'), names = [[null, 'Ambarcı seçsin'], ['any', 'Karışık'], ['food', 'Yiyecek'], ['build', 'Yapı'], ['ware', 'Maden ve zanaat']]; row.append(el('span', 'dim', 'Bu depoda dursun:'));
      const list = [], paint = (on) => { for (const [k, q] of list) q.classList.toggle('on', k === on); }; list.push(...names.map(([k, name]) => { const q = el('button', '', name); q.title = k && STORE.text[k] ? STORE.text[k] : k ? 'Her mal gelebilir, ambarcı buraya özellikle taşımaz.' : 'Ambarcı, depolar ikiyi bulunca görevi kendisi verir.'; q.onclick = () => { world.setShelf(o, k); sound.play('click'); refresh(); paint(k); q.blur(); }; row.append(q); return [k, q]; }));
      paint(o.sort ?? null); box.append(row);
    }
    if (cur.building && o.built && (o.type === 'storage' || o.type === 'coldstore')) {
      const lc = world.canSealLarder(), lb = el('button', '', `Kış kilerini mühürle (${WINTERPREP.sealCost.salt} tuz, ${WINTERPREP.sealCost.wood} odun)`);
      lb.disabled = !lc.ok; lb.title = lc.ok ? '4 gün boyunca gıda bozulmasını %40 azaltır ve +4 moral verir (mevsimde bir kez).' : lc.reason;
      lb.onclick = () => { const r = world.sealLarder(); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(lb, ' ');
    }
    if (cur.building && o.built && (o.type === 'storage' || o.type === 'charcoal')) {
      const cc = world.canEmergencyCharcoal(), cb = el('button', '', `Acil kömür yak (${WINTERPREP.charWood} odun → ${WINTERPREP.charCoal} kömür)`);
      cb.disabled = !cc.ok; cb.title = cc.ok ? 'Kış yakacak krizinde odunu anında kömüre çevirir (2 günde bir).' : cc.reason;
      cb.onclick = () => { const r = world.emergencyCharcoal(); if (r.ok) sound.play('sizzle'); else message(r.reason, 'warning'); refresh(); };
      box.append(cb, ' ');
    }
    if (cur.building && o.built && o.type === 'beacon') {
      const hc = world.canSoundHorn(), hb = el('button', '', 'Hücum borusu çal (15 mana)');
      hb.disabled = !hc.ok; hb.title = hc.ok ? '18 sn boyunca tüm kuleleri %18 hızlandırır, bekçileri güçlendirir ve gölgeleri açar.' : hc.reason;
      hb.onclick = () => { const r = world.soundHorn(); if (r.ok) sound.play('horn2'); else message(r.reason, 'warning'); refresh(); };
      box.append(hb, ' ');
    }
    if (cur.building && o.built && (o.type === 'lookout' || o.type === 'beacon' || o.type === 'balloon')) {
      const fc = world.canLaunchFlare(), fb = el('button', '', 'Aydınlatma fişeği at');
      fb.disabled = !fc.ok; fb.title = fc.ok ? '14 sn boyunca düşman kümesini aydınlatır: gölgeler görünür, sis dağılır, kuleler +%18 vurur.' : fc.reason;
      fb.onclick = () => { const r = world.launchFlare(); if (r.ok) sound.play('flare'); else message(r.reason, 'warning'); refresh(); };
      box.append(fb, ' ');
    }
    if (cur.building && o.built && (o.type === 'barracks' || o.type === 'outpost')) {
      const ac = world.canNightAmbush(), ab = el('button', '', 'Gece sızmacısı yolla');
      ab.disabled = !ac.ok; ab.title = ac.ok ? 'Düşman sancaktar, lağımcı ve tükürenleri gece pususuna düşürür (canları yarılanır, sancak susar).' : ac.reason;
      ab.onclick = () => { const r = world.nightAmbush(); if (r.ok) sound.play('clash'); else message(r.reason, 'warning'); refresh(); };
      box.append(ab, ' ');
    }
    if (cur.building && o.built && (o.type === 'center' || o.type === 'barracks' || o.type === 'lookout')) {
      const wc = world.canDeclareMobilization(), wb = el('button', '', `Topyekûn seferberlik (${WARTIME.cost.food} tahıl, ${WARTIME.cost.mana} mana)`);
      wb.disabled = !wc.ok; wb.title = wc.ok ? 'Bekçileri %35 iyileştirir, hasarlı surları +50 onarır; bu gece kule hızı +%15 ve bekçi hasarı +%12.' : wc.reason;
      wb.onclick = () => { const r = world.declareMobilization(); if (r.ok) sound.play('horn2'); else message(r.reason, 'warning'); refresh(); };
      box.append(wb, ' ');
    }
    if (cur.building && o.built && (o.type === 'dock' || o.type === 'harbor') && (world.biomeId() === 'atoll' || world.atSea)) {
      const dc = world.canDiveReef(), db = el('button', '', 'İnci dalgıçlığı (10 tahıl)');
      db.disabled = !dc.ok; db.title = dc.ok ? 'Mercan resifine dalarak mücevher (inci), tuz ve balık toplar.' : dc.reason;
      db.onclick = () => { const r = world.diveReef(); if (r.ok) sound.play('splash'); else message(r.reason, 'warning'); refresh(); };
      box.append(db, ' ');
    }
    if (cur.building && o.built && o.type === 'glassworks') {
      const lc = world.canCraftLens(), lb = el('button', '', 'Kristal Lens dök');
      lb.disabled = !lc.ok; lb.title = lc.ok ? '10 taş + 6 kömür (veya 3 kuvars + 4 kömür ile 2 adet) Kristal Lens üretir.' : lc.reason;
      lb.onclick = () => { const r = world.craftLens(); if (r.ok) sound.play('mason'); else message(r.reason, 'warning'); refresh(); };
      const sb = el('button', '', `Lens sat (+${ARTISAN.lensSellGold} altın)`);
      sb.disabled = (world.artisan?.lenses ?? 0) < 1;
      sb.onclick = () => { const r = world.sellLens(); if (r.ok) sound.play('deal'); else message(r.reason, 'warning'); refresh(); };
      box.append(lb, ' ', sb, ' ');
    }
    if (cur.building && o.built && LENS_TARGETS.includes(o.type) && !o.lens && (world.hasGlassworks() || (world.artisan?.lenses ?? 0) > 0)) {
      const fc = world.canFitLens(o), fb = el('button', '', 'Kristal Lens tak');
      fb.disabled = !fc.ok; fb.title = fc.ok ? 'Eldeki 1 Kristal Lensi bu yapıya kalıcı olarak takar.' : fc.reason;
      fb.onclick = () => { const r = world.fitLens(o); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
      box.append(fb, ' ');
    }
    if (cur.building && o.built && o.type === 'belltower') {
      const mode = world.bellMode(), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Çan düzeni:'));
      for (const [bk, bd] of Object.entries(BELL_MODES)) {
        const b = el('button', mode === bk ? 'on' : '', bd.name);
        b.title = bd.text;
        b.onclick = () => { world.setBellMode(bk); sound.play('bell'); refresh(); };
        row.append(b);
      }
      box.append(row);
      const tc = world.canTollBell(), tb = el('button', '', 'Çanı çal');
      tb.disabled = !tc.ok; tb.title = tc.ok ? 'Günde bir kez acil çan çalıp aktif düzenin etkisini tetikler.' : tc.reason;
      tb.onclick = () => { const r = world.tollBell(); if (r.ok) sound.play('bell'); else message(r.reason, 'warning'); refresh(); };
      box.append(tb, ' ');
    }
    if (cur.building && o.built && world.canOverdrive(o)) {
      const ob = el('button', o.overdrive ? 'on' : '', o.overdrive ? 'Aşırı yük açık (+%35)' : 'Aşırı yük aç (+%35)');
      ob.title = 'Santral çıkışını %35 artırır; sabaha kadar açık bırakılırsa yıpranır ve yangın çıkarabilir.';
      ob.onclick = () => { const r = world.toggleOverdrive(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(ob, ' ');
    }
    if (cur.building && o.built && o.type === 'botanical') {
      const m = world.botanyMode(), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Melez kültür:'));
      for (const [bk, bd] of Object.entries(BOTANY_MODES)) {
        const b = el('button', m === bk ? 'on' : '', bd.name);
        b.title = bd.text;
        b.onclick = () => { world.setBotanyMode(bk); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && o.type === 'siegeworks') {
      const rc = world.canBuildRam(), rb = el('button', '', `Koçbaşı yap (${SIEGECRAFT.ramPlank} tahta, ${SIEGECRAFT.ramIron} demir)`);
      rb.disabled = !rc.ok; rb.title = rc.ok ? 'Baskın ekibine +%65 kuşatma hasarı verir veya Hisar/Ordugâha 220 darbe indirir.' : rc.reason;
      rb.onclick = () => { const r = world.buildRam(); if (r.ok) sound.play('hammer'); else message(r.reason, 'warning'); refresh(); };
      const sc = world.canRamStrike(), sb = el('button', '', 'Koçbaşı hücumu');
      sb.disabled = !sc.ok; sb.title = sc.ok ? '1 Koçbaşı harcayarak canlı Hisar (1 kalkan + 220 hasar), Ordugâh veya Çıbanı ezer.' : sc.reason;
      sb.onclick = () => { const r = world.ramStrike(); if (r.ok) sound.play('blast'); else message(r.reason, 'warning'); refresh(); };
      const mc = world.canDeployMantlet(), mb = el('button', '', `Saha kalkanı (${SIEGECRAFT.mantletPlank} tahta, ${SIEGECRAFT.mantletIron} demir)`);
      mb.disabled = !mc.ok; mb.title = mc.ok ? '2 gün boyunca bekçilerin ve baskın ekiplerinin aldığı hasarı %35 azaltır.' : mc.reason;
      mb.onclick = () => { const r = world.deployMantlet(); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
      box.append(rb, ' ', sb, ' ', mb, ' ');
    }
    if (cur.building && o.built && o.type === 'institute') {
      const sec = el('div', 'aims');
      sec.append(el('span', 'dim', 'Büyük projeler:'));
      for (const [mk, mp] of Object.entries(MEGAPROJECTS)) {
        const done = world.hasMega(mk), mc = world.canBuildMega(mk);
        const costTxt = Object.entries(mp.cost).map(([k, n]) => `${n} ${RES[k][0].toLocaleLowerCase('tr')}`).join(', ');
        const b = el('button', done ? 'on' : '', done ? `${mp.name} ✓` : mp.name);
        b.disabled = done || !mc.ok;
        b.title = done ? mp.text : `${mp.text} (${costTxt})${mc.ok ? '' : ` — ${mc.reason}`}`;
        b.onclick = () => { const r = world.buildMega(mk); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
        sec.append(b);
      }
      box.append(sec);
    }
    if (cur.building && o.built && o.type === 'alchemist') {
      const brewRow = el('div', 'aims'), useRow = el('div', 'aims');
      brewRow.append(el('span', 'dim', 'İksir kaynat:'));
      useRow.append(el('span', 'dim', 'İksir kullan:'));
      for (const [pk, pd] of Object.entries(POTIONS)) {
        const bc = world.canBrewPotion(pk), dc = world.canDrinkPotion(pk), cnt = world.potionStock(pk);
        const costTxt = Object.entries(pd.cost).map(([k, n]) => `${n} ${RES[k][0].toLocaleLowerCase('tr')}`).join(', ');
        const bb = el('button', '', `${pd.name} yap`);
        bb.disabled = !bc.ok; bb.title = bc.ok ? `${pd.text} (${costTxt})` : `${bc.reason} (${costTxt})`;
        bb.onclick = () => { const r = world.brewPotion(pk); if (r.ok) sound.play('sizzle'); else message(r.reason, 'warning'); refresh(); };
        brewRow.append(bb);
        const db = el('button', cnt > 0 ? 'on' : '', `${pd.name} (${cnt})`);
        db.disabled = !dc.ok; db.title = dc.ok ? pd.text : dc.reason;
        db.onclick = () => { const r = world.drinkPotion(pk); if (r.ok) sound.play('mend'); else message(r.reason, 'warning'); refresh(); };
        useRow.append(db);
      }
      box.append(brewRow, useRow);
    }
    if (cur.building && o.built && o.type === 'mortar') {
      const m = world.mortarShellOf(o), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Havan mermisi:'));
      for (const [sk, sd] of Object.entries(MORTAR_SHELLS)) {
        const b = el('button', m === sk ? 'on' : '', sd.name);
        b.title = sd.text;
        b.onclick = () => { world.setMortarShell(o, sk); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && o.type === 'clockmaker') {
      const m = world.clockMode(), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Çark düzeni:'));
      for (const [ck, cd] of Object.entries(CLOCK_MODES)) {
        const b = el('button', m === ck ? 'on' : '', cd.name);
        b.title = cd.text;
        b.onclick = () => { world.setClockMode(ck); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
      const wc = world.canWindSpring(), wb = el('button', world.springActive() ? 'on' : '', `Büyük Zemberek kur (${CLOCKWORK.springIron} demir)`);
      wb.disabled = !wc.ok; wb.title = wc.ok ? '25 sn boyunca mekanik kuleler ve atölyeler +%25 hızlanır.' : wc.reason;
      wb.onclick = () => { const r = world.windMainspring(); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
      box.append(wb, ' ');
    }
    if (cur.building && o.built && o.type === 'archive') {
      const ed = world.archiveEdict(), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Tarihsel ferman:'));
      for (const [ak, ad] of Object.entries(ARCHIVE_EDICTS)) {
        const b = el('button', ed === ak ? 'on' : '', ad.name);
        b.title = ad.text;
        b.onclick = () => { world.setArchiveEdict(ak); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
      const cc = world.canCompileScroll(), cb = el('button', '', `Tomar derle (${ARCHIVE.compileGold} altın, ${ARCHIVE.compileMana} mana)`);
      cb.disabled = !cc.ok; cb.title = cc.ok ? 'Kalıcı +1 Arşiv Tomarı yazar, kadim yadigâr ya da araştırma ilerlemesi açar.' : cc.reason;
      cb.onclick = () => { const r = world.compileScroll(); if (r.ok) sound.play('upgrade'); else message(r.reason, 'warning'); refresh(); };
      box.append(cb, ' ');
    }
    if (cur.building && o.built && o.type === 'saltworks') {
      const cc = world.canCureProvisions(), cb = el('button', '', `Erzak kürle (${SALTWORKS.cureRaw} balık/et, ${SALTWORKS.cureSalt} tuz)`);
      cb.disabled = !cc.ok; cb.title = cc.ok ? 'Taze balık veya eti anında bozulmayan kışlık erzağa çevirir.' : cc.reason;
      cb.onclick = () => { const r = world.cureProvisions(); if (r.ok) sound.play('sizzle'); else message(r.reason, 'warning'); refresh(); };
      const sc = world.canSellSaltCrate(), sb = el('button', '', `Tuz sandığı sat (+${SALTWORKS.crateGold} altın)`);
      sb.disabled = !sc.ok; sb.title = sc.ok ? `${SALTWORKS.crateSalt} tuz satıp ${SALTWORKS.crateGold} altın kazanır.` : sc.reason;
      sb.onclick = () => { const r = world.sellSaltCrate(); if (r.ok) sound.play('coin'); else message(r.reason, 'warning'); refresh(); };
      box.append(cb, ' ', sb, ' ');
    }
    if (cur.building && o.built && o.type === 'autohub') {
      const m = world.autohubMode(), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Otomasyon düzeni:'));
      for (const [ak, ad] of Object.entries(AUTOHUB_MODES)) {
        const b = el('button', m === ak ? 'on' : '', ad.name);
        b.title = ad.text;
        b.onclick = () => { world.setAutohubMode(ak); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && o.type === 'starport') {
      const row = el('div', 'aims');
      row.append(el('span', 'dim', `Gök Sondası (${STARPORT.probeCost.iron} demir, ${STARPORT.probeCost.mana} mana, ${STARPORT.probeCost.gold} altın):`));
      for (const [pk, pd] of Object.entries(PROBE_MISSIONS)) {
        const c = world.canLaunchProbe(o, pk);
        const b = el('button', '', pd.name);
        b.disabled = !c.ok;
        b.title = c.ok ? pd.desc : c.reason;
        b.onclick = () => { const r = world.launchProbe(o, pk); if (r.ok) sound.play('probe'); else message(r.reason, 'warning'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && (o.type === 'infirmary' || o.type === 'hospital' || o.type === 'townhall')) {
      const qb = el('button', world.plague?.quarantine ? 'on' : '', world.plague?.quarantine ? 'Karantina açık' : 'Karantina ilan et');
      qb.title = 'Bulaşmayı %70 keser; ancak iş hızı -%15 ve her sabah -3 moral maliyeti vardır.';
      qb.onclick = () => { const r = world.toggleQuarantine(); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(qb, ' ');
      if (o.type === 'infirmary' || o.type === 'hospital') {
        const tc = world.canBrewTonic(), tb = el('button', world.hasTonic() ? 'on' : '', world.hasTonic() ? `Tiryak etkin (${world.plague.tonicUntil}. güne dek)` : 'Bitkisel tiryak kaynat');
        tb.disabled = !tc.ok; tb.title = tc.ok ? '6 ot + 4 bal + 2 tuz (veya 10 ot) ile 4 gün salgın koruması ve hızlı iyileşme sağlar.' : tc.reason;
        tb.onclick = () => { const r = world.brewTonic(); if (r.ok) sound.play('mend'); else message(r.reason, 'warning'); refresh(); };
        box.append(tb, ' ');
      }
    }
    if (cur.building && o.built && o.type === 'museum') {
      const a = world.arch, row = el('div', 'aims');
      row.append(el('span', 'dim', 'Özel sergi:'));
      for (const [wk, wd] of Object.entries(WINGS)) {
        const have = wd.items.filter((it) => a?.found?.includes(it.id)).length;
        const b = el('button', a?.feature === wk ? 'on' : '', `${wd.name} (${have}/${wd.items.length})`);
        b.title = wd.bonus;
        b.onclick = () => { world.setMuseumWing(wk); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
      const dc = world.canDigArtifact(), db = el('button', '', `Arkeoloji kazısı (${ARCHAEOLOGY.digGold} altın, ${ARCHAEOLOGY.digFood} tahıl)`);
      db.disabled = !dc.ok; db.title = dc.ok ? 'Seçili salon temasında yeni bir kadim yadigâr arar.' : dc.reason;
      db.onclick = () => { const r = world.digArtifact(); if (r.ok) sound.play('treasure'); else message(r.reason, 'warning'); refresh(); };
      box.append(db, ' ');
    }
    if (cur.building && o.built && (o.type === 'museum' || o.type === 'library' || o.type === 'outpost')) { const b = el('button', '', 'Uzak diyarlar haritası'); b.onclick = () => openTechs('realm'); box.append(b); }
    if (cur.building && o.built && o.type === 'center' && world.lands) { const b = el('button', '', world.move ? 'Kervan nerede?' : 'Başka yurda göç'); b.onclick = () => openTechs('move'); box.append(b); }
    if (cur.building && o.built && (o.type === 'balloon' || o.type === 'airport')) {
      const mode = world.airModeOf(o), row = el('div', 'aims');
      row.append(el('span', 'dim', 'Uçuş görevi:'));
      for (const [mk, md] of Object.entries(AIR_MODES)) {
        const b = el('button', mode === mk ? 'on' : '', md.name);
        b.title = md.text;
        b.onclick = () => { world.setAirMode(o, mk); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && (o.type === 'farm' || o.type === 'garden') && world.onHill(o) && !o.terraced) {
      const tc = world.canTerraceField(o), tb = el('button', '', `Tepe terası oy (${TERRACE.terraceStone} taş, ${TERRACE.terraceWood} odun)`);
      tb.disabled = !tc.ok; tb.title = tc.ok ? 'Tepedeki tarlayı teraslar: +%22 ürün hızı ve sel bağışıklığı.' : tc.reason;
      tb.onclick = () => { const r = world.terraceField(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(tb, ' ');
    }
    if (cur.building && o.built && world.isBlastable(o)) {
      const bc = world.canBlastMine(o), bb = el('button', '', 'Barut patlatması');
      bb.disabled = !bc.ok; bb.title = bc.ok ? 'Derin damar açıp anında maden çıkarır ve 2 gün +%25 kazı hızı verir (demir kapı yoksa %25 göçük riski).' : bc.reason;
      bb.onclick = () => { const r = world.blastMine(o); if (r.ok) sound.play('blast'); else message(r.reason, 'warning'); refresh(); };
      box.append(bb, ' ');
    }
    if (cur.building && o.built && o.type === 'outpost') {
      const role = world.outpostRole(o), stockSum = world.outpostStockSum(o);
      box.append(el('p', 'dim', `Yerel ambar: ${stockSum}/${OUTPOST.stockCap} yük (${OUTPOST_ROLES[role].name}).`));
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Ocak rolü:'));
      for (const [k, rd] of Object.entries(OUTPOST_ROLES)) {
        const b = el('button', role === k ? 'on' : '', rd.name);
        b.title = rd.text;
        b.onclick = () => { world.setOutpostRole(o, k); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
      const cc = world.canSendConvoy(o);
      const sb = el('button', '', 'İkmal kervanı yolla');
      sb.disabled = !cc.ok; sb.title = cc.ok ? 'Yerel ambardaki yükü ana köye yollar.' : cc.reason;
      sb.onclick = () => { const r = world.sendConvoy(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      const eb = el('button', o.escort ? 'on' : '', o.escort ? 'Atlı eşlik açık (6 altın)' : 'Atlı eşlik kapalı');
      eb.title = 'Kervana atlı koruma verir: baskını püskürtür ve daha hızlı yürür.';
      eb.onclick = () => { world.toggleOutpostEscort(o); sound.play('place'); refresh(); };
      box.append(sb, ' ', eb, ' ');
    }
    if (cur.building && o.built && o.type === 'riverport') {
      const cargo = world.bargeCargoKind(o), nav = world.riverNavState(world.bankOf(o));
      const status = nav === 'ice' ? 'Nehir dondu: buz kızağı işler.' : nav === 'broken' ? 'Buz kırıldı: sefer durdu.' : nav === 'low' ? 'Kapalı baraj akışı kesti: mavna karaya oturdu.' : 'Nehir açık: sal ve mavnalar akıntıyla iner.';
      box.append(el('p', nav === 'low' || nav === 'broken' ? 'dim' : '', status));
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Sal yükü:'));
      for (const k of ['wood', 'stone', 'food', 'ore']) {
        const b = el('button', cargo === k ? 'on' : '', RES[k][0]);
        b.onclick = () => { world.setBargeCargo(o, k); sound.play('place'); refresh(); };
        row.append(b);
      }
      box.append(row);
      const cb = world.canLaunchBarge(o), lb = el('button', '', nav === 'ice' ? 'Buz kızağı yolla' : 'Sal / Mavna sal');
      lb.disabled = !cb.ok; lb.title = cb.ok ? 'Nehir boyunca yük seferi başlatır.' : cb.reason;
      lb.onclick = () => { const r = world.launchBarge(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(lb, ' ');
    }
    if (cur.building && o.built && (o.type === 'siphon' || o.type === 'magetower')) {
      const al = world.alchemy, pw = o.type === 'siphon' ? Math.round(world.siphonPower(o)) : 0;
      if (o.type === 'siphon') box.append(el('p', pw > 0 ? '' : 'dim', pw > 0 ? `Gölge Sifonu aktif: +${pw} enerji çekiyor (Gölge Özü: ${al?.essence ?? 0}).` : `Sifon boşta: ${world.siphonReach(o)} kare yakında canlı Çekirdek, Çıban ya da çürüme yok.`));
      else box.append(el('p', 'dim', `Gölge Simyası — Gölge Özü: ${al?.essence ?? 0}, Karma: ${Math.round(world.karma ?? 0)}.`));
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Yasak tarifler:'));
      for (const [k, fd] of Object.entries(FORBIDDEN)) {
        const ct = world.canToggleForbidden(k);
        const b = el('button', ct.on ? 'on' : '', ct.unlocked ? `${fd.name} (${ct.on ? 'Açık' : 'Kapalı'})` : `${fd.name} (${ALCHEMY.unlockCost} öz)`);
        b.disabled = !ct.ok; b.title = ct.ok ? fd.text : ct.reason;
        b.onclick = () => { const r = world.toggleForbidden(k); if (r.ok) sound.play('spellcast'); else message(r.reason, 'warning'); refresh(); };
        row.append(b);
      }
      box.append(row);
    }
    if (cur.building && o.built && o.type === 'shrine' && ((world.alchemy?.dread ?? 0) > 0 || (world.karma ?? 0) < 0)) {
      const cd = world.canCleanseDread(), cb = el('button', '', `Arınma ayini (${ALCHEMY.cleanseMana} mana)`);
      cb.disabled = !cd.ok; cb.title = cd.ok ? 'Gölge huzursuzluğunu siler ve karmayı +10 onarır.' : cd.reason;
      cb.onclick = () => { const r = world.cleanseDread(); if (r.ok) sound.play('spellcast'); else message(r.reason, 'warning'); refresh(); };
      box.append(cb, ' ');
    }
    if (cur.building && o.type === 'monument' && o.built) { const b = el('button', '', 'Köyün tarihi'); b.onclick = () => openTechs('chron'); box.append(b, ' '); }
    if (cur.building && (o.type === 'center' || o.type === 'tavern') && o.built) {
      const can = world.canSeasonFest();
      const b = el('button', '', 'Mevsim şenliği düzenle');
      b.title = can.ok ? '25 tahıl ve 10 altın ile fenerli mevsim şenliği kurar.' : can.reason;
      b.disabled = !can.ok;
      b.onclick = () => { const r = world.holdSeasonFest(); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(b, ' ');
    }
    if (cur.building && o.type === 'tavern' && o.built) {
      const rc = world.canBuyRumor();
      const rb = el('button', '', 'Söylenti satın al (12 altın)');
      rb.disabled = !rc.ok;
      rb.title = rc.ok ? 'Gezginlerden hazine yeri, Efendi planı ya da kervan haberi öğrenir.' : rc.reason;
      rb.onclick = () => { const r = world.buyRumor(); if (r.ok) sound.play('bard'); else message(r.reason, 'warning'); refresh(); };
      box.append(rb, ' ');
    }
    if (cur.building && (o.type === 'tavern' || o.type === 'post') && o.built) {
      const mc = world.canInviteNomadMaster(), mb = el('button', '', `Gezgin usta çağır (${NOMADCAMP.masterCost} altın)`);
      mb.disabled = !mc.ok; mb.title = mc.ok ? 'Acemi bir köylüye +45 ustalık öğretir ve nadir malzeme bırakır.' : mc.reason;
      mb.onclick = () => { const r = world.inviteNomadMaster(); if (r.ok) sound.play('bard'); else message(r.reason, 'warning'); refresh(); };
      const cc = world.canCallNomadCaravan(), cb = el('button', '', `Göçebe kervanı çağır (${NOMADCAMP.caravanFood} tahıl)`);
      cb.disabled = !cc.ok; cb.title = cc.ok ? 'Dost göçebeler panayır kurar (+28 altın, yün, bal ve yüksek güvende yadigâr şansı).' : cc.reason;
      cb.onclick = () => { const r = world.callNomadCaravan(); if (r.ok) sound.play('deal'); else message(r.reason, 'warning'); refresh(); };
      box.append(mb, ' ', cb, ' ');
    }
    if (cur.building && o.built && (o.type === 'townhall' || o.type === 'post')) {
      const gc = world.canHostCongress(), gb = el('button', '', `Bölge kongresi topla (${CONGRESS.cost.gold} altın, ${CONGRESS.cost.food} tahıl)`);
      gb.disabled = !gc.ok; gb.title = gc.ok ? '4 günlük Ortak Ticaret Paktı kurar (+18 altın/gün, +2 dostluk, +%10 satış); tüm komşular 50+ dostsa rekabet kalıcı diner.' : gc.reason;
      gb.onclick = () => { const r = world.hostCongress(); if (r.ok) sound.play('deal'); else message(r.reason, 'warning'); refresh(); };
      box.append(gb, ' ');
    }
    if (cur.building && o.built && !o.masterwork && ['tavern', 'library', 'townhall', 'theatre', 'museum', 'university'].includes(o.type)) {
      const mc = world.canCommissionMasterwork(o);
      const mb = el('button', '', `Şaheser sipariş et (${GUILDHALL.commissionCost.gold} altın)`);
      mb.disabled = !mc.ok;
      mb.title = mc.ok ? 'Lonca ustalarına bu yapı için kalıcı bir Şaheser yaptırır (+6 moral, mahalle değeri ve turizm).' : mc.reason;
      mb.onclick = () => { const r = world.commissionMasterwork(o); if (r.ok) sound.play('place'); else message(r.reason, 'warning'); refresh(); };
      box.append(mb, ' ');
    }
    if (cur.building && o.type === 'barracks') {
      const row = el('div', 'row'), less = el('button', '', '−'), more = el('button', '', '+'), post = el('button', '', 'Nöbet yeri seç');
      less.setAttribute('aria-label', 'Bekçi azalt'); more.setAttribute('aria-label', 'Bekçi artır');
      const want = (n) => { world.assign(o, 'want', Math.max(0, Math.min(world.perk(o, 'guards'), o.want + n))); world.musterGuards(); info(); };
      less.onclick = () => want(-1); more.onclick = () => want(1);
      post.onclick = () => setTool({ kind: 'post', id: o.id, b: o });
      const group = el('button', '', 'Topluca yönet'); group.title = 'Başka kışlaları da ekleyip hepsinin yerini birlikte seç.'; group.onclick = () => setTool({ kind: 'squad', id: 'squad', ids: o.built ? [o.id] : [] });
      row.append(less, more, post, group); box.append(row);
      if (o.built) {
        const srow = el('div', 'aims'), curSt = world.guardStanceOf(o);
        srow.append(el('span', 'dim', 'Askerî düzen:'));
        for (const [sk, sd] of Object.entries(GUARD_STANCES)) {
          const sb = el('button', curSt === sk ? 'on' : '', sd.name);
          sb.title = sd.desc;
          sb.onclick = () => { world.setGuardStance(o, sk); sound.play('place'); refresh(); };
          srow.append(sb);
        }
        const allS = el('button', 'all', 'Tüm kışlalara uygula');
        allS.onclick = () => { world.setAllGuardStance(world.guardStanceOf(o)); sound.play('place'); refresh(); };
        srow.append(allS);
        const dc = world.canDrillGuards(o), db = el('button', 'all', `Savaş talimi (${DRILLS.foodCost} yiyecek)`);
        db.disabled = !dc.ok;
        db.title = dc.ok ? 'Tüm bekçilere anında ustalık ve bu gece +%10 saldırı gücü verir.' : dc.reason;
        db.onclick = () => { const r = world.drillGuards(o); if (r.ok) sound.play('horn'); else message(r.reason, 'warning'); refresh(); };
        srow.append(db);
        box.append(srow);
      }
    }
    if (cur.building && o.built && BUILDINGS[o.type].up && o.up === undefined && o.lv < world.topLevel(o) && !(o.type === 'center' && HEARTH.age[o.lv + 1] > world.age)) {
      const b = el('button', 'choice raise'), gain = upText(o);
      const pic = (lv) => { const c = el('canvas'); icon(o.type, c, { mat: o.mat, tone: o.id % 4, age: world.age, lv }); return c; }, look = el('span', 'look'), cost = el('span', 'cost');
      look.append(pic(o.lv), '→', pic(o.lv + 1)); look.setAttribute('aria-hidden', 'true');
      b.classList.add('grow'); b.append(look, el('span', '', `Yükselt (${gain})`), cost);
      const next = featNext(world, o); if (next) b.append(el('small', 'opens', next));
      for (const [k, n] of Object.entries(world.upgradeCost(o))) { const m = el('span', 'mat'); m.dataset.k = k; m.dataset.n = n; m.append(symbol(k), String(n)); cost.append(m); }
      b.onclick = () => { const c = world.upgrade(o); if (c.ok) sound.play('place'); else { message(c.reason, 'warning'); sound.play('no'); } refresh(); };
      box.append(b);
      const kin = world.kinsOf(o);
      if (kin.length > 1) { // hepsi birden
        const all = el('button', 'choice raise grow'), sum = el('span', 'cost');
        all.append(el('span', '', world.isBarrier(o.type) ? `Bitişik ${kin.length} parçayı yükselt` : `${kin.length} ${d0(o).toLocaleLowerCase('tr')} birden yükselt`), sum);
        for (const [k, n] of Object.entries(world.raiseCost(kin))) { const m = el('span', 'mat'); m.dataset.k = k; m.dataset.n = n; m.append(symbol(k), String(n)); sum.append(m); }
        all.title = 'Malzemesi yetmeyenler sıraya girer.'; all.onclick = () => raise(world.kinsOf(o)); box.append(all);
      }
    }
    if (cur.building && o.built) { const q = featBox(world, o, breedUi); if (q) box.append(...inTab('Yükselt', q)); }
    if (cur.building && o.type === 'dam' && o.built) {
      const row = el('div', 'row'), gate = el('button', '', o.open ? 'Kapağı kapat' : 'Kapağı aç'), wave = el('button', '', 'Sel sal');
      gate.onclick = () => { world.assign(o, 'open', !o.open); sound.play('click'); refresh(); };
      wave.disabled = (o.level ?? 0) < DAM.wave; wave.title = `Gölet en az %${DAM.wave} doluyken`; wave.onclick = () => { const c = world.releaseDam(o); if (!c.ok) message(`${c.reason}.`, 'warning'); refresh(); };
      const ic = world.canIrrigateValley(o), irr = el('button', '', 'Vadiyi sula');
      irr.disabled = !ic.ok; irr.title = ic.ok ? 'Gölet suyunun bir kısmıyla 16 karedeki tarla ve bahçeleri sular, toprağa bereket verir.' : ic.reason;
      irr.onclick = () => { const c = world.irrigateValley(o); if (c.ok) sound.play('click'); else message(`${c.reason}.`, 'warning'); refresh(); };
      row.append(gate, wave, irr); box.append(row);
      if (o.hydro) {
        box.append(el('p', 'note', 'Hidroelektrik türbin aktif: nehir akışıyla temiz elektrik üretiyor.'));
      } else {
        const hc = world.canFitHydro(o), hb = el('button', '', 'Hidro türbin kur (16 demir, 20 tahta, 30 altın)');
        hb.disabled = !hc.ok; hb.title = hc.ok ? 'Barajı temiz hidroelektrik santraline dönüştürür; elektrik hattına bağlanır ve su değirmenlerini hızlandırır.' : hc.reason;
        hb.onclick = () => { const c = world.fitHydroTurbine(o); if (c.ok) sound.play('place'); else message(`${c.reason}.`, 'warning'); refresh(); };
        box.append(hb);
      }
    }
    if (cur.building && o.type === 'stable' && o.built) {
      const row = el('div', 'aims'); row.append(el('span', 'dim', 'Atlara kim binsin?'));
      for (const [k, name] of Object.entries(STABLE_USE)) { const b = el('button', (o.use ?? 'mix') === k ? 'on' : '', name); b.onclick = () => { world.assign(o, 'use', k); world.assignHorses(); refresh(); }; row.append(b); }
      box.append(row);
      const rc = world.canHorseRace(), rb = el('button', '', 'Köy at yarışı düzenle (12 tahıl)');
      rb.disabled = !rc.ok; rb.title = rc.ok ? 'En az 2 atla kır koşusu düzenler; kazanan kalıcı şampiyon hızı ve altın getirir.' : rc.reason;
      rb.onclick = () => { const r = world.runHorseRace(); if (r.ok) sound.play('horse'); else message(r.reason, 'warning'); refresh(); };
      box.append(rb);
      for (const h of world.horsesOf(o)) { const p = el('p', 'kin'), v = world.person(h.rider); p.append(el('b', '', `${h.name}${h.champ ? ' ★' : ''}`), `, ${COATS[h.coat]}. `, world.isFoal(h) ? 'Tay, büyüyor.' : h.hungry ? 'Aç, dinleniyor.' : v ? 'Binicisi ' : 'Binicisi yok.'); if (v && world.canRide(h)) p.append(nameLink(v.id, v.name), h.up ? ', dışarıda.' : '.'); box.append(p); }
    }
    if (cur.unit && o.genes && world.horses.length && !world.isChild(o)) { // at ver, geri al
      const h = world.horseOf(o), b = el('button', '', h ? 'Atını geri al' : 'At ver');
      b.onclick = () => { const c = world.giveHorse(o); if (!c.ok) { message(`${c.reason}.`, 'warning'); sound.play('no'); } else sound.play(c.horse ? 'horse' : 'click'); refresh(); };
      box.append(b);
    }
    if (cur.building && o.built && RECIPES[o.type] && o.up === undefined) for (const [m, x] of Object.entries(RECIPES[o.type])) if (m !== matOf(o)) {
      const b = el('button', 'choice raise'); b.title = x.text; b.append(el('span', '', `${MATERIALS[m].to} çevir`));
      for (const [k, n] of Object.entries(world.convertCost(o, m))) { const c = el('span', 'mat'); c.dataset.k = k; c.dataset.n = n; c.append(symbol(k), String(n)); b.append(c); }
      b.onclick = () => { const c = world.convert(o, m); if (c.ok) sound.play('place'); else { message(c.reason, 'warning'); sound.play('no'); } refresh(); };
      box.append(b);
    }
    if (cur.building && o.built && world.isHome(o)) {
      const cn = world.climateNote(o);
      if (cn) box.append(el('p', 'dim', cn));
      const q = city.home(o); if (q.length) box.append(...inTab('Mahalle', ...q));
    }
    if (cur.building && o.built && BUILDINGS[o.type].housing) box.append(...inTab('Yaşayanlar', homeBox(o)));
    if (cur.building && o.built && o.type === 'factory') { const row = el('div', 'row picks'); box.append(el('h3', '', 'Ne üretsin?'), row); for (const k of [null, ...Object.keys(CRAFT)]) { const q = el('button', (o.make ?? null) === k ? 'on' : ''); if (k) { q.append(symbol(CRAFT[k].make[0]), RES[CRAFT[k].make[0]][0]); q.title = `${[CRAFT[k].use, CRAFT[k].also].filter(Boolean).map(([g, n]) => `${n} ${lowName(g)}`).join(' ve ')} harcar.`; } else q.append('En az olan'); q.onclick = () => { world.setFactory(o, k); sound.play('click'); refresh(); }; row.append(q); } }
    if (cur.building && o.built && o.type === 'townhall') { const b = el('button', 'on', 'Şehir ekranını aç'); b.onclick = () => openTechs('city'); box.append(b, ' '); }
    if (cur.building && o.built && o.type === 'farm') {
      const row = el('div', 'aims grains'); row.append(el('span', 'dim', `Ne ekilsin? (${GRAIN.seed} tahıl tohum)`));
      for (const [k, d] of Object.entries(GRAINS)) { const b = el('button', o.grain === k ? 'on' : '', d.name); b.title = d.text; b.onclick = () => { const c = world.sow(o, k); if (c.ok) sound.play('place'); else { message(`${c.reason}.`, 'warning'); sound.play('no'); } refresh(); }; row.append(b); }
      box.append(row);
      const fert = world.soilFert(o), mode = world.soilMode(o), phase = world.soilPhase(o);
      const moodWord = fert >= 110 ? 'Çok bereketli' : fert >= 80 ? 'Sağlam' : fert >= 58 ? 'Yoruluyor' : 'Yorgun';
      box.append(el('p', fert < 58 ? 'dim' : '', `Toprak gücü: %${fert} (${moodWord})${phase === 'clover' ? ' — Baklagil/Yonca ekili' : phase === 'fallow' ? ' — Nadasta dinleniyor' : ''}.${world.compost > 0 ? ` Şehir kompostu: ${world.compost}.` : ''}`));
      const r2 = el('div', 'aims'); r2.append(el('span', 'dim', 'Ekim nöbeti:'));
      for (const [k, sm] of Object.entries(SOIL_MODES)) {
        const b = el('button', mode === k ? 'on' : '', sm.name);
        b.title = sm.text;
        b.onclick = () => { world.setSoilMode(o, k); sound.play('place'); refresh(); };
        r2.append(b);
      }
      box.append(r2);
    }
    if (cur.building && o.built && BUILDINGS[o.type].lode) { box.querySelector('.lines').after(strataBox(o)); if (o.type !== 'derrick') box.querySelector('.lines').after(pitActs(o)); }
    if (cur.building && o.type === 'university' && o.built) box.append(city.courses(o, () => { infoFor = null; refresh(); }));
    if (cur.building && o.type === 'graveyard') for (const q of world.graves.slice(-8).reverse()) { const p = el('p', 'kin'); p.append(q.id ? nameLink(q.id, q.n) : q.n, `, ${q.t}. ${q.d}. gün, ${q.by}.${q.w ? ` ${q.w} gece nöbet tuttu.` : ''}`); box.append(p); }
    if (cur.building && o.built && (o.type === 'graveyard' || o.type === 'monument')) {
      const mc = world.canHoldMemorial(), mb = el('button', '', `Anma Günü düzenle (${MEMORIAL.manaCost} mana)`);
      mb.disabled = !mc.ok;
      mb.title = mc.ok ? 'Köyün yitirdiklerini anar: yası siler, 2 gün +%10 iş ve +%12 bekçi gücü verir.' : mc.reason;
      mb.onclick = () => { const r = world.holdMemorial(); if (r.ok) sound.play('bell'); else message(r.reason, 'warning'); refresh(); };
      box.append(mb, ' ');
    }
    if (cur.building && o.built && CULTURE.venues.has(o.type)) {
      const gc = world.canHostGala(), gb = el('button', '', `Kültür galası düzenle (${CULTURE.galaCost} altın)`);
      gb.disabled = !gc.ok;
      gb.title = gc.ok ? 'Kültür puanına göre yüksek bilet geliri, +8 moral ve +10 şöhret kazandırır.' : gc.reason;
      gb.onclick = () => { const r = world.hostGala(); if (r.ok) sound.play('fest'); else message(r.reason, 'warning'); refresh(); };
      box.append(gb, ' ');
    }
    if (cur.building && o.type === 'pen' && o.built) box.append(...inTab('Sürü', penBox(o)), ...inTab('Soy', flockBox(world, o, breedUi)));
    if (cur.building && o.type === 'stable' && o.built) box.append(...inTab('Soy', studBox(world, o, breedUi)));
    if (cur.building && o.built && (o.type === 'pen' || o.type === 'stable')) {
      const vc = world.canVaccinateFlock(o), vb = el('button', '', `Sürüyü aşıla (${HUSBANDRY.vaxCost.herb} ot, ${HUSBANDRY.vaxCost.salt} tuz)`);
      vb.disabled = !vc.ok; vb.title = vc.ok ? '6 gün ağıl salgınına tam bağışıklık ve +%15 sürü verimi sağlar.' : vc.reason;
      vb.onclick = () => { const r = world.vaccinateFlock(o); if (r.ok) sound.play('heal'); else message(r.reason, 'warning'); refresh(); };
      const ec = world.canHoldLivestockExpo(), eb = el('button', '', `Damızlık panayırı (${HUSBANDRY.expoFood} tahıl)`);
      eb.disabled = !ec.ok; eb.title = ec.ok ? 'En yüksek genetik puanlı sürüyü sergileyip yüksek altın ve +6 moral kazanır.' : ec.reason;
      eb.onclick = () => { const r = world.holdLivestockExpo(); if (r.ok) sound.play('fest'); else message(r.reason, 'warning'); refresh(); };
      box.append(vb, ' ', eb, ' ');
    }
    if (cur.building && o.built && world.isField(o)) box.append(...inTab('Tohum', seedBox(world, o, breedUi)));
    if (cur.building && (o.type === 'smithy' || o.type === 'center') && o.built) { const q = forgeBox(o); if (q) box.append(...inTab(o.type === 'smithy' ? 'Durum' : 'Aletler', q)); }
    if (cur.building && o.type === 'nursery' && o.built) { const d = el('div', 'row'); for (const k in GROVE_KINDS) { const b = el('button', world.groveKind(o) === k ? 'on' : '', GROVE_KINDS[k].name); b.title = GROVE_KINDS[k].text; b.onclick = () => { world.setGrove(o, k); sound.play('click'); infoFor = null; refresh(); }; d.append(b); } box.append(d); }
    if (cur.building && o.built && (o.type === 'nursery' || o.type === 'botanical')) {
      const rc = world.canReforest(o), rb = el('button', '', 'Toplu ağaçlandırma (10 tahıl, 5 odun)');
      rb.disabled = !rc.ok;
      rb.title = rc.ok ? 'Çevreye 6 yeni fidan diker, yakındaki tarlaları tazeler (+2 moral).' : rc.reason;
      rb.onclick = () => { const r = world.reforestZone(o); if (r.ok) sound.play('plant'); else message(r.reason, 'warning'); refresh(); };
      box.append(rb, ' ');
    }
    if (cur.building && o.type === 'light' && o.built && !o.gem && world.res.gem >= 1) { const b = el('button', '', `Mücevher tak (${USES.gem})`); b.onclick = () => { const c = world.setGem(o); if (c.ok) { sound.play('deal'); infoFor = null; } else { message(`${c.reason}.`, 'warning'); sound.play('no'); } refresh(); }; box.append(b, ' '); }
    if (cur.building && WONDERS[o.type] && o.built && (o.stage ?? 0) < WONDER.max) { const b = el('button', '', o.off ? 'Taşımayı başlat' : 'Taşımayı durdur'); b.onclick = () => { const off = !o.off; world.assign(o, 'off', off); sound.play('click'); infoFor = null; info(); }; box.append(b, ' '); }
    if (cur.building && WONDER_MIRACLES[o.type] && o.built) {
      const wc = world.canInvokeWonder(o), wm = WONDER_MIRACLES[o.type], wb = el('button', '', `Mucize: ${wm.name}`);
      wb.disabled = !wc.ok; wb.title = wc.ok ? wm.desc : wc.reason;
      wb.onclick = () => { const r = world.invokeWonder(o); if (r.ok) sound.play('age'); else message(r.reason, 'warning'); refresh(); };
      box.append(wb, ' ');
    }
    if (cur.building && world.canPush(o)) { const b = el('button', o.push ? 'on' : '', o.push ? 'Yoğunlaştırmayı bırak' : 'Yoğunlaştır'); b.title = MACHINE[o.type] ? `Makine %${Math.round((GRID.push.pace - 1) * 100)} hızlanır, %${Math.round((GRID.push.use - 1) * 100)} fazla enerji ister ve iki kat çabuk yıpranır.` : `Bir kişi fazla çalışır, köylüler önce buraya gelir ve iş %${Math.round((PUSH.pace - 1) * 100)} hızlanır. Uzun çalışan ertesi gün yorgun olur.`; b.onclick = () => { world.setPush(o, !o.push); sound.play('click'); infoFor = null; info(); }; box.append(b, ' '); }
    if (cur.building && CRAFT[o.type] && o.built) { const b = el('button', '', o.off ? 'Çalıştır' : 'Durdur'); b.onclick = () => { const off = !o.off; world.assign(o, 'off', off); b.textContent = off ? 'Çalıştır' : 'Durdur'; info(); };
      const k = el('button'), name = () => { k.textContent = `Yedek %${Math.round((o.keep ?? CRAFT[o.type].keep) * 100)}`; };
      k.title = 'Deponun bu kadarına dokunmaz. Tıklayınca değişir.'; name();
      k.onclick = () => { world.assign(o, 'keep', KEEPS[(KEEPS.indexOf(o.keep ?? CRAFT[o.type].keep) + 1) % KEEPS.length]); name(); info(); };
      box.append(b, ' ', k, ' '); }
    if (cur.building && o.type !== 'center') { const b = el('button', '', 'Yık'); b.onclick = () => { world.demolish(o.x, o.y); view.selected = null; refresh(); }; box.append(b); }
  }
  const fb = box.querySelector('.follow'); if (fb) { const on = view.follow === o; put(fb, on ? 'Kamerayla izlemeyi bırak' : 'Kamerayla izle'); fb.classList.toggle('on', on); }
  box.querySelector('.meter i').style.width = `${Math.max(0, (now / max) * 100)}%`;
  for (const t of box.querySelectorAll('.trade')) t.update(); box.querySelector('.herds')?.update(); box.querySelector('.wildbox')?.update(); box.querySelector('.power')?.update(); box.querySelector('.routes')?.update(); box.querySelector('.portrait')?.update(); box.querySelector('.strata')?.update(); box.querySelector('.pitacts')?.update();
  for (const m of box.querySelectorAll('.raise .mat')) m.classList.toggle('no', world.res[m.dataset.k] < Number(m.dataset.n));
  if (trip) box.querySelector('.send').disabled = !trip.ok;
  const text = lines.join('\n'), l = box.querySelector('.lines');
  if (l.dataset.t !== text) { l.dataset.t = text; l.replaceChildren(...lines.map((t) => el('p', '', t))); }
  fitInfo(box, o);
}
/** Ocağın düğmeleri: stok dolunca yine de kazdır, menzildeki başka yatağa geç. */
function pitActs(b) {
  const d = el('div', 'row pitacts'); let last = null;
  d.update = () => {
    const s = world.pitState(b), list = world.lodesBy(b), now = world.lodeOf(b), next = list.length > 1 || (list.length && !now) ? list[(list.findIndex((q) => now && world.veinKey(q) === world.veinKey(now)) + 1) % list.length] : null, k = `${s.act}/${!!b.first}/${next ? world.veinKey(next) : ''}`;
    if (k === last) return; last = k; d.replaceChildren();
    if (s.act === 'dig') { const q = el('button', '', 'Yine de kaz'); q.title = 'Öncelik verir: depo dolana kadar kazarlar. Önceliği kaldırınca yeterince olunca dururlar.'; q.onclick = () => { world.assign(b, 'first', true); infoFor = null; sound.play('click'); refresh(); }; d.append(q); }
    if (next) { const q = el('button', '', `Şunu kaz: ${next.name}`); q.onclick = () => { world.setVein(b, next); sound.play('click'); refresh(); }; d.append(q); }
    d.hidden = !d.children.length;
  };
  d.update(); return d;
}
/** Sipariş kutusu: yapılabilen aletler, sıradakiler ve kazmadan takım. */
function forgeBox(b) {
  const d = el('div', 'forge'), top = b.type === 'smithy' ? 3 : 1, list = Object.keys(TOOLS).flatMap((k) => TOOLS[k].names.map((n, g) => ({ k, g, n })).filter((q) => q.g && q.g <= top && world.knows(TOOLS[k].tech[q.g]))); if (!list.length) { if (b.type === 'center') return null; d.append(el('p', 'dim', 'Henüz tarif yok. Keskin Aletler buluşu ilk tarifleri açar.')); return d; }
  const row = el('div', 'row'), wait = el('div', 'row'); d.append(el('h3', '', 'Sipariş ver'), row, wait);
  for (const { k, g, n } of list) { const q = el('button', 'piece'); q.append(el('span', '', n)); for (const [r, m] of Object.entries(TOOLS[k].cost[g])) { const c = el('span', 'mat'); c.dataset.k = r; c.dataset.n = m; c.append(symbol(r), String(m)); q.append(c); } q.title = k === 'gear' ? `Bekçinin canı %${Math.round((TOOLS.gear.hp[g] - 1) * 100)}, hasarı %${Math.round((TOOLS.gear.dps[g] - 1) * 100)} artar.` : `Kullanan %${Math.round((TOOLS[k].fx[g] - 1) * 100)} hızlı çalışır.`; q.onclick = () => { const c = world.orderTool(k, g); if (!c.ok) message(`${c.reason}.`, 'warning'); sound.play(c.ok ? 'click' : 'no'); infoFor = null; refresh(); }; row.append(q); }
  world.forge.queue.forEach((o, i) => { const q = el('button', 'on', `${i + 1}. ${TOOLS[o.k].names[o.g]} ×`); q.title = 'Siparişten çıkar'; q.onclick = () => { world.dropOrder(i); sound.play('click'); infoFor = null; refresh(); }; wait.append(q); }); if (!world.forge.queue.length) wait.append(el('span', 'dim', 'Sipariş yok. Köy eksik olanı kendisi yapar.'));
  if (b.type === 'smithy' && world.knows('armor')) { const q = el('button', '', '2 demir kazma → 1 demir takım'); q.title = 'Büyük geceden önce: iki madenci kazmasını verir, bir bekçi demir takım giyer.'; q.onclick = () => { const c = world.picksToSpear(); if (!c.ok) message(`${c.reason}.`, 'warning'); sound.play(c.ok ? 'deal' : 'no'); infoFor = null; refresh(); }; d.append(q); }
  return d;
}
/** Havzanın katmanları: doluluk çubuğu, ocağın inemediği katman soluk. */
function strataBox(b) {
  const d = el('div', 'strata'), rows = STRATA.map((name) => { const r = el('div', 'stratum'), i = el('i'), bar = el('span', 'bar'), t = el('b'); bar.append(i); r.append(el('span', '', name), bar, t); d.append(r); return { r, i, t }; });
  d.update = () => { const q = world.lodes.filter((l) => l.tiles && (l.type === 'oil') === (b.type === 'derrick') && world.knowsLode(l) && world.lodeDist(l, b) <= 2).sort((p, k) => world.canDig(k, b) - world.canDig(p, b))[0]; d.hidden = !q; if (!q) return; const deep = world.reachDepth(b), now = world.layerOf(q, b); rows.forEach((o, k) => { o.i.style.width = `${(q.lay[k] / q.full[k]) * 100}%`; put(o.t, String(q.lay[k])); o.r.classList.toggle('far', k >= deep); o.r.classList.toggle('on', k === now); o.r.title = k >= deep ? 'Bu ocak buraya inemez.' : ''; }); };
  d.update(); return d;
}
/** Köylünün yolculuğu: nereye, ne kadar kaldı, sonra ne yapacak. */
function wayLines(v, e) {
  if (!e) return [];
  const i = e.y * N + e.x, wild = v.job?.wild && world.wild.find((a) => a.id === v.job.wild), ruin = world.ruins.find((q) => q.x === e.x && q.y === e.y), camp = world.camps.find((q) => Math.hypot(q.x - e.x, q.y - e.y) < TRIBE.room + 1);
  const name = e.b ? (e.b.built ? BUILDINGS[e.b.type].name : `${BUILDINGS[e.b.type].name} şantiyesi`) : ruin ? RUINS[ruin.type].name : wild ? WILD[wild.type].name : world.onDuty(v) ? 'nöbet yeri' : v.job?.kind === 'barter' ? 'satıcı' : v.job?.kind === 'scout' ? 'keşif yeri' : world.terrain[i] === FOREST ? 'ağaçlık' : world.terrain[i] === STONE ? 'kayalık' : camp ? 'yurdu' : world.lodeAt(e.x, e.y)?.name ?? 'meydan';
  const out = [e.here ? `Yeri: ${name}` : `Gidiyor: ${name}, ${e.steps} kare, yaklaşık ${Math.max(1, Math.round(e.time))} sn`];
  const res = v.job && (v.job.tile !== undefined || v.job.kind === 'food') && !v.job.wild;
  if (v.carry) out.push(`Yükü: ${v.carry.n} ${RES[v.carry.res][0].toLocaleLowerCase('tr')}. Bırakınca yeni iş seçecek.`);
  else if (res && !world.onDuty(v)) out.push('Sonra topladığını depoya taşıyacak.');
  return out;
}
/** Evde kimler yaşıyor: resim, ad, yaş ve iş. */
function homeBox(b) {
  const box = el('div', 'homes'), who = world.residents(b).sort((p, q) => p.born - q.born);
  box.append(el('h3', '', b.type === 'center' ? 'Ateş başında yaşayanlar' : 'Bu evde yaşayanlar'));
  if (!who.length) box.append(el('p', 'dim', 'Şimdilik boş.'));
  for (const v of who) {
    const row = el('div', 'dweller'), c = el('canvas'), s = world.isChild(v) ? childSprite(lookOf(v), 0) : villagerSprite(lookOf(v), { trade: world.tradeLook(v), old: world.isElder(v) }), t = el('div'), m = v.mate && world.person(v.mate);
    c.width = s.width; c.height = s.height; c.getContext('2d').drawImage(s, 0, 0);
    const best = world.bestSkill(v); t.append(nameLink(v.id, world.fullName(v)), el('span', 'dim', world.isChild(v) ? 'Çocuk' : `${v.guard ? 'bekçi' : best?.rank ? TRADES[best.kind] : 'acemi'}${m ? `, eşi ${m.name}` : ''}`));
    row.append(c, t); box.append(row);
  }
  return box;
}
/** Soy ve tohum düğmelerinin ortak sonu: ses, uyarı, yenileme. */
const breedUi = { run(c, tone = 'click') { if (c.ok) sound.play(tone); else { if (c.reason) message(`${c.reason}.`, 'warning'); sound.play('no'); } refresh(); } };
function penLines(b) {
  const a = ANIMALS[b.animal];
  const out0 = world.wild.filter((w) => w.type === b.animal && !w.dead).length, wild = WILD[b.animal].name.toLocaleLowerCase('tr');
  const src = !world.priority.herd ? 'Hayvan önceliği kapalı, çobanlar çalışmıyor.' : out0 ? `Çevrede ${out0} ${wild} var. Çobanlar ${WILD[b.animal].bait} tahılla evcilleştirip getirir.` : `Çevrede ${wild} kalmadı, birkaç günde yenisi gelir.`;
  if (!b.herd) return [`Ağıl boş, ${a.name.toLocaleLowerCase('tr')} için ayrıldı.`, src];
  const out = [`${a.name}: ${b.herd}/${world.roomOf(b)}`, `Bekleyen ${RES[a.give][0].toLocaleLowerCase('tr')}: ${Math.floor(b.ready ?? 0)}. Her sabah ${num(b.herd * a.rate * world.herdRate(b))}${a.wool ? ` ve ${num(b.herd * a.wool * world.herdRate(b) * world.markFx(b, 'wool'))} yün` : ''}.`, `Yem: her akşam ${num(world.fodderOf(b))} tahıl${S().id === 'winter' ? ', kışın otlak yok' : ''}.`];
  { const k = Math.round((world.flockFx(b, 'give') - 1) * 100); out.push(`Genleri ürünü ${k ? `%${Math.abs(k)} ${k > 0 ? 'artırıyor' : 'azaltıyor'}` : 'değiştirmiyor'}. ${b.aim ? 'Seçim sürüyor.' : 'Soy sayfasından damızlık seçebilirsin.'}`); }
  if ((b.fed ?? 1) < 1) out.push('Dün yem yetmedi, ürün azaldı.');
  { const s = world.flockOf(b), gold = s.reduce((n, q) => n + world.markSum(q, b.animal, 'gold'), 0), herb = s.reduce((n, q) => n + world.markSum(q, b.animal, 'herb'), 0); if (gold) out.push(`Altın gerdanlılar her sabah ${num(gold)} altın getiriyor.`); if (herb) out.push(`Şifalı sütten her sabah ${num(herb)} şifalı ot.`); }
  if (b.herd < 2) out.push('Tek hayvan çoğalamaz.', src);
  else if (b.herd >= world.roomOf(b)) out.push(`Ağıl dolu, her doğumda ${b.aim ? 'en zayıf' : 'en yaşlı'} hayvan et olur.`);
  return out;
}
/** Yaban hayvanı işaretleme düğmeleri. */
function wildBox(a) {
  const box = el('div', 'row wildbox'), d = WILD[a.type], live = [];
  for (const [act, name] of [['tame', `Evcilleştir (${d.bait} tahıl)`], ['hunt', `Avla (+${d.meat} et)`]]) {
    if (act === 'tame' ? !d.bait : !d.meat) continue;
    const b = el('button', '', name);
    b.onclick = () => { const c = world.markWild(a, act); if (c.ok) sound.play('click'); else { message(`${c.reason}.`, 'warning'); sound.play('no'); } info(); };
    live.push(() => b.classList.toggle('on', a.mark === act)); box.append(b);
  }
  box.update = () => live.forEach((f) => f()); box.update();
  return box;
}
/** Köylünün haritadaki görünümünün büyütülmüş hâli. */
function portrait(v) {
  const c = el('canvas', 'portrait'), g = c.getContext('2d'); let last = null;
  c.setAttribute('aria-hidden', 'true');
  c.update = () => {
    const s = v.camp ? (v.kid ? childSprite(lookOf(v), 0) : villagerSprite(lookOf(v), { cold: S().id === 'winter' })) : world.isChild(v) ? childSprite(lookOf(v), 0) : villagerSprite(lookOf(v), { trade: world.tradeLook(v), old: world.isElder(v), cold: S().id === 'winter' });
    if (s === last) return; last = s;
    c.width = s.width; c.height = s.height; c.style.width = `${s.width * 3}px`; g.drawImage(s, 0, 0);
  };
  c.update();
  return c;
}
/** Sürü seçimi ve kesim. */
function penBox(b) {
  const box = el('div', 'herds'), sync = [];
  for (const [id, a] of Object.entries(ANIMALS)) {
    const q = el('button'), cost = el('span', 'mat');
    q.append(el('span', '', a.name), cost); q.title = `${a.text} Ağıl bu türe ayrılır, çobanlar yabanilerini toplar.${b.herd ? ' İçerideki sürü kesilir.' : ''}`;
    q.onclick = () => { const c = world.stock(b, id); if (!c.ok) { message(`${c.reason}.`, 'warning'); return sound.play('no'); } message(`Çobanlar ${WILD[id].name.toLocaleLowerCase('tr')} arayacak.`, 'good'); sound.play(id); refresh(); };
    sync.push(() => { q.classList.toggle('on', b.animal === id); put(cost, `yabanda ${world.wild.filter((w) => w.type === id && !w.dead).length}`); });
    box.append(q);
  }
  const kill = el('button', 'cull'); kill.onclick = () => { if (world.butcher(b)) refresh(); };
  sync.push(() => { kill.disabled = !b.herd; const t = `Birini kes (+${ANIMALS[b.animal].meat} et)`; if (kill.textContent !== t) kill.textContent = t; });
  box.append(kill); box.update = () => sync.forEach((f) => f()); box.update();
  return box;
}
function dealLine(d, rest) { const p = el('p', 'dim', `${d.day}. gün `); p.append(d.id ? nameLink(d.id, d.who) : d.who, ` ${rest}`); return p; }
/** Genler, yakınlar ve hatıralar. */
function personBox(v) {
  const box = el('div', 'person'), family = el('div', 'person'), past = el('div', 'person'), grid = el('div', 'genes'), kin = world.kinOf(v), eat = appetite(v);
  if (v.trait) {
    const t = el('p', 'trait'), purse = el('p', 'purse'), coin = el('span', 'mat'); t.append(el('b', '', world.traitName(v)), `${world.roots(v)}: ${TRAITS[v.trait].text}`);
    coin.append(symbol('coin'), `${v.coin} akçe`); purse.append(coin);
    for (const g in v.own) { const s = el('span', 'mat'); s.append(symbol(g), GOODS[g].name); s.title = `${GOODS[g].text}${g === 'toy' ? '' : `, ${v.own[g]} gün daha dayanır`}`; purse.append(s); }
    box.append(t, purse);
    if (v.ware) box.append(el('p', 'dim', `Satılık ${GOODS[v.ware].name.toLocaleLowerCase('tr')} yaptı: ${Math.round(GOODS[v.ware].price * world.trait(v, 'price', 1))} akçe.`));
    if (v.deal) box.append(dealLine(v.deal, `${v.deal.buy ? 'ona' : 'ondan'} ${GOODS[v.deal.g].name.toLocaleLowerCase('tr')} ${v.deal.p ? `${v.deal.buy ? 'sattı' : 'aldı'}, ${v.deal.p} akçe` : v.deal.buy ? 'hediye etti' : 'hediye aldı'}.`));
  }
  for (const k in GENES) {
    const n = gene(v, k), row = el('div', 'gene'), pips = el('span', 'dots');
    row.title = `${GENES[k].name}: ${GENES[k].text}. Kopyaları ${v.genes[k].map(signed).join(' ve ')}, çocuğa biri geçer.${v.rose?.includes(k) ? ' Doğuştan atalarından güçlü.' : ''} Gelişmesi için: ${GENE_USE[k].map((t) => TRADES[t]).join(', ')}.`;
    for (let i = -2; i <= Math.max(2, n); i++) if (i) pips.append(el('i', (i < 0 ? n <= i : n >= i) ? (i < 0 ? 'minus' : i > 2 ? 'plus evolved' : 'plus') : ''));
    row.append(el('span', '', GENES[k].name), pips, el('b', n > 0 ? 'plus' : n < 0 ? 'minus' : 'zero', signed(n))); grid.append(row);
  }
  box.append(grid);
  for (const k in HIDDEN) if (shows(v, k)) box.append(el('p', k, `${HIDDEN[k].name}: ${HIDDEN[k].text}`)); else if (carries(v, k)) box.append(el('p', 'dim', `${HIDDEN[k].name} taşıyor. Eşi de taşırsa çocuğunda görünebilir.`));
  for (const k in BLOODS) if (blood(v, k)) box.append(el('p', 'blood', `${BLOODS[k].name}${blood(v, k) > 1 ? ' (çift)' : ''}: ${BLOODS[k].text} %${Math.round(blood(v, k) * (BLOODS[k].work ?? BLOODS[k].armor) * 100)}`));
  if (v.degree) box.append(el('p', 'blood', `${DEGREES[v.degree].name}: ${DEGREES[v.degree].text}`)); else if (v.study) box.append(el('p', 'dim', `Üniversitede ${DEGREES[v.study.k].school.toLocaleLowerCase('tr')} okuyor, ${v.study.left} gün kaldı.`));
  if (v.knack) box.append(el('p', 'blood', `Soy mesleği ${TRADES[v.knack.k]}, ${v.knack.lv + 1}. kuşak: %${Math.round(v.knack.lv * EVOLVING.knack * 100)} hızlı ustalaşır.`));
  if (eat > 1) box.append(el('p', 'dim', `Güçlü genleri yüzünden %${Math.round((eat - 1) * 100)} fazla yer.`));
  for (const [g, label] of [['mate', 'Eşi'], ['parents', 'Ana babası'], ['siblings', 'Kardeşleri'], ['kids', 'Çocukları']]) if (kin[g].length) {
    const p = el('p', 'kin'); p.append(el('span', 'dim', `${label} `));
    for (const id of kin[g]) { const o = world.person(id), t = world.tree[id]; if (o) p.append(nameLink(id, o.name), ' '); else if (t) p.append(nameLink(id, `${t.n}${t.d ? ' †' : ''}`), ' '); }
    family.append(p);
  }
  for (const m of [...(v.mem ?? [])].reverse()) { const p = el('p', 'dim', m.day > 0 ? `${m.day}. gün: ` : 'Önceki köyünde: '); p.append(...linked(m)); past.append(p); }
  const made = Object.keys(world.tech.by).filter((k) => world.tech.by[k].id === v.id);
  if (made.length) past.prepend(el('p', 'blood', `Buluşu: ${made.map((k) => TECHS[k].name).join(', ')}`));
  if (!world.isChild(v) && !v.mate) { const b = el('button', '', 'Birine yakıştır'); b.onclick = () => { if (world.wish?.day === world.day) return message('Bugün birilerini zaten yakıştırdın.', 'warning'); setTool({ kind: 'match', id: v.id, b: v }); }; family.append(b); }
  return [...inTab('Özellikler', box), ...(family.children.length ? inTab('Aile', family) : []), ...(past.children.length ? inTab('Anılar', past) : [])];
}
function report(p) {
  const box = $('report'), head = el('header'), ul = el('ul');
  box.dataset.day = p.day; head.append(el('h2', '', `${p.day}. gecenin ardından`));
  const tally = {};
  for (const n of p.destroyed) tally[n] = (tally[n] ?? 0) + 1;
  const rows = [['Öldürülen düşman', p.killed], ['Kaybedilen köylü', p.lost.length ? names(p.gone, p.lost) : 'yok'],
    ['Yıkılan', Object.entries(tally).map(([n, c]) => (c > 1 ? `${c} ${n}` : n)).join(', ') || 'yok'],
    ['Karanlık', `${p.spread > 0 ? '+' : ''}${p.spread} kare`], ['Yeni göçmen', p.came], ...(p.upkeep ? [['Bina bakımı', `${[p.upkeep.wood && `${p.upkeep.wood} odun`, p.upkeep.stone && `${p.upkeep.stone} taş`].filter(Boolean).join(', ')}`]] : []), ...(p.sold ? [['Tüccarların sattığı', `${Object.entries(p.sold.of).map(([k, n]) => `${n} ${RES[k][0].toLocaleLowerCase('tr')}`).join(', ')} (+${p.sold.gold} altın)`]] : []), ...(p.born?.length ? [['Doğan', names(p.bornIds, p.born)]] : []), ...(p.meat ? [['Fazla hayvandan et', p.meat]] : []), ...(p.sick ? [['Hasta', p.sick]] : []), ...(p.deals ? [['Köylüler arası alışveriş', `${p.deals} kez, ${p.turnover} akçe`]] : []), ...(Object.keys(p.night ?? {}).length ? [['Gece vardiyası', Object.entries(p.night).map(([k, n]) => `${n} ${RES[k]?.[0].toLocaleLowerCase('tr') ?? k}`).join(', ')]] : []), ...(p.tax ? [['Vergi', `${p.tax} altın`]] : [])];
  for (const [a, b] of rows) { const li = el('li'); const s = el('span'); s.append(...[b].flat().map((q) => (q instanceof Node ? q : String(q)))); li.append(el('span', 'dim', a), s); ul.append(li); }
  box.replaceChildren(head, ul, el('p', 'tip', p.advice));
  const history = el('button', 'wide', 'Gidişatı incele (J)');
  history.onclick = () => openTechs('ledger');
  box.append(history);
  if (p.rebuilt) box.append(el('p', 'dim', `Yıkılan ${p.rebuilt} yapı aynı yere yeniden kurulacak.`));
  if (p.ruined?.length) { const b = el('button', '', 'Yıkılanları yeniden planla'); b.onclick = () => { const n = world.planRuined(); message(n ? `${n} bina plana eklendi.` : 'Eklenecek yer kalmadı.', 'good'); b.remove(); refresh(); }; box.append(b); }
  if (p.killed || p.destroyed.length) { const b = el('button', '', view.layer === 'tracks' ? 'Gecenin izini kapat' : 'Gecenin izini göster'); b.onclick = () => { setLayer(view.layer === 'tracks' ? null : 'tracks'); b.textContent = view.layer === 'tracks' ? 'Gecenin izini kapat' : 'Gecenin izini göster'; }; box.append(b); }
  box.hidden = false;
}

// ---------- döngü ----------
let uiT = 0, seenPhase = 'day';
const raiders = () => world.enemies.filter((e) => !e.home).length; // kalıntı bekçileri sayılmaz
function tick(seconds) { // simülasyonu ilerlet
  if (net.guest) net.advance(seconds); else acc = Math.min(acc + seconds, 0.5);
  while (!net.guest && acc >= DT && !world.over) {
    world.step(DT); acc -= DT;
    if (trials.done(world)) return;
  }
  if (world.phase !== seenPhase) { if (world.phase === 'dusk') { sound.play('dusk'); $('report').hidden = true; } if (world.phase === 'day') sound.play('dawn'); seenPhase = world.phase; }
  sound.mood(world.phase, raiders());
  for (const m of world.log.splice(0)) message(m.text, m.level, m.who, m, m.group, true);
  if (world.day !== seenDay && !world.over) {
    seenDay = world.day; report(world.report); save();
    const warning = watchMessage(world);
    if (warning) { setSpeed(0); message(warning, 'warning'); setRight('report'); }
    if (world.offer && $('overlay').hidden) openTechs('boons');
  }
}
let faults = 0;
/** Bir karede hata çıksa da oyun durmaz: kayıt alınır, sonraki kare yine çizilir. */
function loop(now) {
  requestAnimationFrame(loop);
  try { frame(now); } catch (e) { if (faults++ < 5) console.error(e); if (faults === 1) { try { save(); } catch { /* kayıt da alınamadı */ } message('Çizimde bir hata oldu, oyun sürüyor. Bir gariplik görürsen sayfayı yenile.', 'warning'); } }
}
function frame(now) {
  const dt = Math.min(0.1, (now - last) / 1000);
  last = now; fadeNotes(dt);
  if (world) {
    const pan = (18 / r.cam.zoom) * dt * 2, k = (...c) => c.some((x) => held.has(x));
    if (k('KeyA', 'ArrowLeft')) r.cam.x -= pan;
    if (k('KeyD', 'ArrowRight')) r.cam.x += pan;
    if (k('KeyW', 'ArrowUp')) r.cam.y -= pan;
    if (k('KeyS', 'ArrowDown')) r.cam.y += pan;
    if (view.follow) { const v = view.follow, at = v.inside ? world.byId.get(v.inside) : v; if (view.selected?.unit !== v || !at || drag?.moved || held.size) view.follow = null; else { const q = Math.min(1, dt * 5); r.cam.x += (at.x - r.cam.x) * q; r.cam.y += (at.y - r.cam.y) * q; } }
    r.clamp();
    if (net.guest) { if (net.live) { tick(dt); if (!playing && !world.over) { playing = true; $('overlay').hidden = true; } } } else if (playing && speed) tick(dt * speed);
    netUi.frame(dt);
    followTrek(); r.frame(speed || !playing ? dt : 0, now / 1000, view); if (room.on) room.frame(speed ? dt : 0); if (inner.on) inner.frame(speed ? dt : 0); if (mineView.on) mineView.frame(speed ? dt : 0); if (delve.on) delve.frame(speed ? dt : 0, dt);
    if ((uiT += dt) > 0.15) { if (playing && !world.over && $('overlay').hidden && view.tool?.kind !== 'blueprint') guide.update(uiT); uiT = 0; refresh(); }
    if (playing && trials.done(world)) trials.end(world);
    else if (playing && world.over) gameOver();
  }
}
// Mesaj ve ipuçları, satır sayısı değişebilen alt çubuğun üstünde dursun.
new ResizeObserver(() => document.documentElement.style.setProperty('--bar', `${$('bar').offsetHeight + 16}px`)).observe($('bar'));
new ResizeObserver(() => document.documentElement.style.setProperty('--top', `${$('top').offsetHeight + 16}px`)).observe($('top'));
new ResizeObserver(() => document.documentElement.style.setProperty('--mini', `${$('mini').offsetHeight + 8}px`)).observe($('mini'));

setInterval(() => { r.inset = { l: leftTab ? $('left').getBoundingClientRect().right + 26 : 40, r: rightNow ? innerWidth - $('right').getBoundingClientRect().left + 26 : 40, t: $('top').offsetHeight + 40, b: $('bar').offsetHeight + 40 }; }, 500); // kenar okları panellerin altında kalmasın
addEventListener('pagehide', () => { save(); net.bye(); });

const trials = trialsUi({
  el, icon, card, menu, newGame, world: () => world, World, start, save, message, sound,
  drawMap, preview, closeMaps, goalGo, setLeft, resName, refresh,
  point({ x, y }, title) {
    setTool(null); view.follow = null; look(x, y);
    view.hover = { x, y }; view.spot = { x, y, r: 1.6, title, till: performance.now() + 9000 };
  },
  stop() {
    playing = false; setSpeed(0); guide.stop(); room.close(); inner.close(); mineView.close(); delve.close();
    $('techs').hidden = $('larder').hidden = true;
  },
});
// ---------- birlikte oynama ----------
/** Aynı köyün yeni kopyası: kamera ve seçim yerinde kalır. */
function swap(w) {
  const cam = w.seed === world.seed && w.size === world.size && { ...r.cam }, s = view.selected, b = s?.building && w.byId.get(s.building.id), u = s?.unit && w.person(s.unit.id);
  room.close(); inner.close(); mineView.close(); delve.close(); view.follow = null; if (view.tool?.b) setTool(null); if (view.tool?.kind === 'blueprint') setTool(null);
  world = w; w.focus(); w.fx.length = 0; w.log.length = 0; r.reset(w); if (cam) Object.assign(r.cam, cam); else seenDay = w.day; view.selected = b ? { building: b } : u ? { unit: u } : null; acc = 0; buildJobs(); refresh();
}
const net = new Net({
  World, world: () => world, swap, applySpeed, speedNow: () => speed,
  enter(w) { start(w, true); message(`${net.hostName()} kişisinin köyündesin.`, 'good'); },
  left(why) { playing = false; applySpeed(0); $('techs').hidden = true; netUi.ended(why); },
  told: (text, level = 'info') => message(text, level), changed: () => netUi.draw(),
});
const netUi = coopUi({ el, card, net, message, menu, renderer: r, view, World, look: (x, y) => look(x, y), sound,
  ready: () => playing && !world.over && !trials.active && !testing, close: () => { $('overlay').hidden = true; setSpeed(lastSpeed || 1); },
  resumeSaved() { const t = store.get(); if (!t || trials.active) return false; try { start(World.load(t)); return true; } catch { return false; } },
  keep() { const w = World.load(world.save()); start(w); save(); } });

// Menünün arkasında canlı bir köy görünsün.
world = new World(11); r.reset(world); buildJobs(); refresh(); menu(); comeBack();
if (!playing) trials.shared(location.hash); netUi.link(location.hash);
addEventListener('hashchange', () => { if (!playing) trials.shared(location.hash); netUi.link(location.hash); });
requestAnimationFrame(loop);
window.koy = { get world() { return world; }, get net() { return net; }, view, renderer: r, start, World, refresh, sound, Sound, guide }; // hata ayıklama
// Geliştirirken konsoldan bakmak için: adresin sonuna #dev ekle
if (location.hash === '#dev') globalThis.koy = { r, view, get world() { return world; }, open: (w) => { testing = true; start(w); }, World, refresh, setSpeed, look, inner };
