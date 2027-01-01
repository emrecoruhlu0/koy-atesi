// Oyunun tüm kuralları. Çizim ve DOM bilmez; Node'da da çalışır.
import {
  N, GRASS, FOREST, STONE, WATER, TIME, SIEGE, START, BASE_CAP, VILLAGER, GUARD, GATHER, BUILDINGS, ENEMIES, CORE,
  SPREAD, PURIFY, SPELLS, JOB_KINDS, DEFAULT_PRIORITY, BORN_TRADES, NAMES, TECHS, TECH_FX, DIFFICULTY, SKILL, RANKS, TRADES,
  FORGE, LEVELS, RAW, REFINED, CRAFT, BREAD_MOOD, FOODS, GROUPS, CROP, ANIMALS, HERD, WILD, DOGS, DOG, KIND_TRADES, TABLE, RATIONS, PLAN, TRAP, MOAT, LOOKOUT, BANNER, RIDE, RIVER, DAM, HILL, SIGHTS, AGES, WARDEN, EVENTS, EVENT, TRADES_OFFERED, RUINS, SCOUT,
  GENES, BLOODS, EVOLVING, MARCH, WIDE, isWide, TRAITS, GOODS, BAZAAR, setSize, sizeOf, HEREDITY, FAMILY, MOURN, CLANS, HEALTH, CLEAR, EVENING, GRAVES, JOURNEY,
  BLIGHT, TAINT, SEA, SKY, CLASSES, LAW_FX, ZONE, NIGHT, HEARTH, GRAINS, WELL, AGE, PATHS, ALLY, MAPS, SEASONS, SEASON_DAYS, COLD_MOOD, WITS, REGROW, LOT, PRICES, MARKET, SHIP, TAX, SERVICE,
} from './data.js';
import { generate } from './mapgen.js';
import { Lands, makeLands } from './lands.js';
import { Migration } from './migrate.js';
import { Sisters } from './sister.js';
import { freshLedger, recordDawn, restoreLedger } from './ledger.js';
import { blood, newGenes, inherit, gene, shows, appetite } from './genes.js';
import { Wildlife } from './wild.js';
import { Horses } from './horses.js';
import { Rivers, carveRiver } from './river.js';
import { Land, dice } from './land.js';
import { Boons } from './boons.js';
import { Folk } from './folk.js';
import { Goods } from './goods.js';
import { Wonders } from './wonders.js';
import { Trails } from './trails.js';
import { Below, hasFloor } from './below.js';
import { Waters, FLOW } from './water.js';
import { Minds } from './mind.js';
import { Rooms } from './rooms.js';
import { Deep, ICE } from './deep.js';
import { Council } from './council.js';
import { RIG, RIGS } from './minddata.js';
import { Tunnels } from './tunnels.js';
import { dice as roll01 } from './lore.js';
import { Routes } from './routes.js';
import { ROUTE, GRID, TRAIL, QUOTA, WONDERS, EXTRA, BEES, USES, LORD, LORE, ENGINE, PUSH } from './data.js';
import { Lore } from './lore.js';
import { Hall } from './hall.js';
import { Merchant } from './merchant.js';
import { Ideas, untag, genitive, freshTech } from './ideas.js';
import { Ages } from './ages.js';
import { Bonds } from './bonds.js';
import { Night } from './night.js';
import { Decor } from './decor.js';
import { Tribes } from './tribes.js';
import { Works } from './works.js';
import { Inventions } from './inventions.js';
import { Lords } from './lord.js';
import { Nomads } from './nomads.js';
import { Powers } from './powers.js';
import { Politics } from './politics.js';
import { Machines } from './machines.js';
import { City } from './city.js';
import { Modern } from './modern.js';
import { After } from './after.js';
import { Wards } from './wards.js';
import { Street, isWay } from './street.js';
import { Tourism } from './tourism.js';
import { Services } from './services.js';
import { Scholars } from './scholars.js';
import { Treaty } from './treaty.js';
import { Mining, isPit } from './mining.js';
import { Sources } from './sources.js';
import { Breeding } from './breeding.js';
import { Bloodlines } from './bloodlines.js';
import { Feats } from './feats.js';
import { Neighbours } from './neighbours.js';
import { Runes } from './runes.js';
import { Wilds2 } from './wilds2.js';
import { Folklore } from './folklore.js';
import { Arcanum } from './arcanum.js';
import { Siege } from './siege.js';
import { Optics } from './optics.js';
import { Adapt, freshAdapt } from './adapt.js';
import { Outposts, OUTPOST } from './outposts.js';
import { Barges } from './barges.js';
import { Soil } from './soil.js';
import { Climate } from './climate.js';
import { Subterranean } from './subterranean.js';
import { Alchemy, freshAlchemy } from './alchemy.js';
import { Ethos, freshEthos } from './ethos.js';
import { Kinship } from './kinship.js';
import { Fortifications } from './fortify.js';
import { Finance, freshFinance } from './finance.js';
import { Plague, freshPlague } from './plague.js';
import { Archaeology, freshArch } from './archaeology.js';
import { Airships } from './airships.js';
import { Terrace } from './terrace.js';
import { Diplomacy2 } from './diplomacy2.js';
import { NightOps } from './nightops.js';
import { Heritage, freshHeritage } from './heritage.js';
import { Biomes, freshBiome } from './biomes.js';
import { Artisan, freshArtisan } from './artisan.js';
import { Bells, freshBells } from './bells.js';
import { Grid2 } from './grid2.js';
import { Botany, freshBotany } from './botany.js';
import { Siegecraft, freshSiegecraft } from './siegecraft.js';
import { Megaprojects, freshMega } from './megaprojects.js';
import { Potions, freshPotions } from './potions.js';
import { WorldEvents, freshWorldEv } from './worldevents.js';
import { Mortar } from './mortar.js';
import { Clockwork, freshClockwork } from './clockwork.js';
import { Archive, freshArchive } from './archive.js';
import { Saltworks } from './saltworks.js';
import { Autohub, freshAutohub } from './autohub.js';
import { Achievements } from './achievements.js';
import { Festivals } from './festivals.js';
import { Endgame, freshEndgame } from './endgame.js';
import { Naval, freshNaval } from './naval.js';
import { Undertrade, freshUndertrade } from './undertrade.js';
import { Constitution, freshConstitution } from './constitution.js';
import { WeatherOps, freshWeatherOps } from './weatherops.js';
import { Starport, freshStarport } from './starport.js';
import { Stores, freshStore } from './store.js';
import { Freight } from './freight.js';
import { Thirst } from './thirst.js';
import { Communes, freshCommune } from './commune.js';
import { Social } from './social.js';
import { Drills, freshDrills } from './drills.js';
import { Guildhall, freshGuildhall } from './guildhall.js';
import { Legacy, freshLegacy } from './legacy.js';
import { Memorial, freshMemorial } from './memorial.js';
import { Ecology, freshEcology } from './ecology.js';
import { LordOps, freshLordOps } from './lordops.js';
import { NomadCamp, freshNomadCamp } from './nomadcamp.js';
import { Heatmap, freshHeatmap } from './heatmap.js';
import { Forgecraft, freshForgecraft } from './forgecraft.js';
import { Culture, freshCulture } from './culture.js';
import { Planner } from './planner.js';
import { Devotion, freshDevotion } from './devotion.js';
import { Invent2, freshInvent2 } from './invent2.js';
import { Wonder2, freshWonder2 } from './wonder2.js';
import { Husbandry, freshHusbandry } from './husbandry.js';
import { Hydro, freshHydro } from './hydro.js';
import { Realms, freshRealm } from './realm.js';
import { Delves } from './delve.js';
import { WinterPrep, freshWinterPrep } from './winterprep.js';
import { Congress, freshCongress } from './congress.js';
import { Wartime, freshWartime } from './wartime.js';
import { TOUR, STREET, MAYOR, MODERN, FUND } from './data.js';
import { Grove } from './grove.js';
import { Supply } from './supply.js';
import { Coop } from './coop.js';
import { Forge, freshForge } from './forge.js';
import { Materials, matOf, recipeOf, costOf } from './build.js';
import { Blights } from './blight.js';
import { Seas } from './sea.js';
import { Skies } from './sky.js';
import { Dynasties } from './dynasty.js';
import { Guilds } from './guilds.js';
import { Hearthcraft, HEARTHCRAFT } from './hearthcraft.js';
import { Frontier } from './frontier.js';
import { Abyss } from './abyss.js';
import { Parliament } from './parliament.js';
import { Citadel, CITADEL } from './citadel.js';
import { findPath, flowField, flood, rectDist, stillJoined, DIRS } from './path.js';

export const SAVE_VERSION = 1;
export const DT = 0.05;
const DAY_LEN = TIME.day + TIME.dusk + TIME.night;
const ARRAYS = ['terrain', 'amount', 'corrupt', 'road', 'hill', 'reed', 'fog', 'bloom', 'favor', 'tread', 'zone', 'fruit', 'ripe', 'ditch', 'rig', 'taint', 'scars'];
const PLAIN = ['commune', 'rings', 'sorng', 'taleT', 'jug', 'store', 'strng', 'wartime', 'congress', 'winterPrep', 'realm', 'hydro', 'husbandry', 'wonder2', 'invent2', 'devotion', 'culture', 'forgecraft', 'heatmap', 'nomadCamp', 'lordOps', 'ecology', 'memorial', 'legacy', 'guildhall', 'drills', 'starport', 'weatherOps', 'constitution', 'undertrade', 'naval', 'endgame', 'honors', 'autohub', 'archive', 'clockwork', 'worldEv', 'potions', 'mega', 'siegecraft', 'botany', 'bells', 'artisan', 'biome', 'heritage', 'ambushDay', 'airships', 'arch', 'plague', 'finance', 'ethos', 'alchemy', 'counterSap', 'compost', 'ashTiles', 'barges', 'convoys', 'adapt', 'hornUntil', 'bardsongs', 'rumorDay', 'feastDish', 'raceDay', 'stagBless', 'wolves', 'citadelBoss', 'letters', 'warcamp', 'campSiege', 'spies', 'guilds', 'masterworks', 'festDay', 'dynasties', 'fallenHeroes', 'sky', 'voyage', 'ghosts', 'cysts', 'rootsCut', 'iceBreak', 'belowOn', 'soak', 'circle', 'crng', 'forge', 'saplings', 'groveTold', 'featPick', 'featNo', 'featTold', 'featNag', 'breeds', 'markSeen', 'markBits', 'dogAim', 'beastDay', 'show', 'showLast', 'trophies', 'basins', 'geneNo', 'seedbank', 'studDay', 'free', 'city', 'lines', 'far', 'toldFar', 'lodes', 'toldIron', 'autosell', 'sold', 'soldOnce', 'nextSale', 'camps', 'kinfolk', 'vigil', 'toldNight', 'seed', 'rng', 'day', 'clock', 'phase', 'res', 'priority', 'buildings', 'villagers', 'enemies', 'cores',
  'nextId', 'morale', 'spawnQueue', 'forecast', 'stats', 'report', 'lastLosses', 'timers', 'over', 'tech', 'difficulty', 'event', 'lastEvent', 'ruins', 'seen', 'plans', 'map', 'market', 'tax', 'hired', 'table', 'ration', 'grng', 'tree', 'wish', 'graves', 'journey', 'haul', 'bedless', 'cold', 'wild', 'dogs', 'horses', 'lifts', 'rebuild', 'river', 'surges', 'places', 'sights', 'boons', 'boonDue', 'offer', 'nrng', 'prng', 'fair', 'irng', 'inv', 'lrng', 'lord', 'asks', 'relics', 'nomads', 'lastNomad', 'mrng', 'wards', 'golems', 'portals', 'strain', 'faith', 'karma', 'drng', 'pol', 'age', 'paths', 'told', 'orders', 'lastOrder', 'granted', 'allies', 'chron'];

PLAIN.push('ledger', 'hx', 'hy', 'yurts', 'oldHomes', 'move', 'moved', 'movedOn', 'moveAsk', 'hiddenUntil', 'warFar', 'errands', 'fallen');
const at = (x, y) => y * N + x;
const tileOf = (u) => at(Math.floor(u.x), Math.floor(u.y));
const inside = (x, y) => x >= 0 && y >= 0 && x < N && y < N;
/** Kare dizilerini kısaltır: art arda aynı değerler [değer, sayı] çifti olur. Büyük harita tarayıcı kaydına ancak böyle sığar. */
const pack = (a) => { const o = []; for (let i = 0; i < a.length;) { let j = i + 1; while (j < a.length && a[j] === a[i]) j++; o.push(j - i > 1 ? `${a[i]}*${j - i}` : `${a[i]}`); i = j; } return o.join(' '); };
const unpack = (s) => { if (typeof s !== 'string') return s; const o = []; for (const q of s.split(' ')) { const [v, n = 1] = q.split('*'); for (let k = 0; k < +n; k++) o.push(+v); } return o; };
const newStats = () => ({ killed: 0, lost: [], destroyed: [], ruined: [], corruptAtDusk: 0 });

export class World {
  constructor(seed = 1, difficulty = 'normal', map = 'valley', party = null, size = 64) {
    this.fx = []; // çizim için geçici olaylar (atış, ölüm...)
    this.log = []; // arayüz bildirimleri
    if (seed === null) return; // load() doldurur
    this.size = size; this.focus(); this.hx = this.hy = N / 2; this.yurts = []; this.oldHomes = []; this.move = null; this.moved = 0; this.movedOn = this.moveAsk = -9; this.hiddenUntil = this.warFar = 0; this.errands = []; this.fallen = null; this.lands = makeLands(seed);
    this.prng = (seed ^ 0x3c6ef372) >>> 0; this.fair = { today: 0, turnover: 0, total: 0 }; // köylüler arası alışveriş
    this.seed = seed;
    this.rng = seed >>> 0;
    this.grng = (seed ^ 0x5bd1e995) >>> 0; this.tree = {}; this.wish = null; this.graves = []; this.journey = party?.journey ?? 0; this.haul = 0; this.bedless = 0; this.cold = false; this.autosell = true; this.sold = null; this.soldOnce = false; this.nextSale = 0; // tree: köyde yaşamış herkesin soyu
    this.wild = []; this.dogs = []; this.nrng = (seed ^ 0x2f6e2b1) >>> 0; this.strng = (seed ^ 0x1b56c4e9) >>> 0; this.store = freshStore(); this.jug = 14; this.rings = []; this.commune = freshCommune(); this.taleT = 0; this.sorng = (seed ^ 0x6a09e667) >>> 0;
    this.adapt = freshAdapt(); this.smokes = []; this.convoys = []; this.barges = []; this.compost = 0; this.ashTiles = {}; this.counterSap = null; this.alchemy = freshAlchemy(); this.ethos = freshEthos(); this.finance = freshFinance(); this.plague = freshPlague(); this.arch = freshArch(); this.airships = []; this.flares = []; this.ambushDay = 0; this.heritage = freshHeritage(); this.biome = freshBiome(); this.artisan = freshArtisan(); this.bells = freshBells(); this.botany = freshBotany(); this.siegecraft = freshSiegecraft(); this.mega = freshMega(); this.potions = freshPotions(); this.worldEv = freshWorldEv(); this.clockwork = freshClockwork(); this.archive = freshArchive(); this.autohub = freshAutohub(); this.honors = []; this.endgame = freshEndgame(); this.naval = freshNaval(); this.undertrade = freshUndertrade(); this.constitution = freshConstitution(); this.weatherOps = freshWeatherOps(); this.starport = freshStarport(); this.drills = freshDrills(); this.guildhall = freshGuildhall(); this.legacy = freshLegacy(party?.heirlooms); this.memorial = freshMemorial(); this.ecology = freshEcology(); this.lordOps = freshLordOps(); this.nomadCamp = freshNomadCamp(); this.heatmap = freshHeatmap(); this.forgecraft = freshForgecraft(); this.culture = freshCulture(); this.devotion = freshDevotion(); this.invent2 = freshInvent2(); this.wonder2 = freshWonder2(); this.husbandry = freshHusbandry(); this.hydro = freshHydro(); this.realm = freshRealm(seed); this.winterPrep = freshWinterPrep(); this.congress = freshCongress(); this.wartime = freshWartime();
    this.day = 1; this.clock = 0; this.phase = 'day'; this.freshInvent(); this.freshLord(); this.freshPowers(); this.freshPolitics();
    this.difficulty = difficulty; this.map = map;
    this.res = {};
    for (const k of RAW) this.res[k] = Math.round((START[k] ?? 0) * this.level.start);
    for (const k of [...REFINED, ...EXTRA]) this.res[k] = 0;
    this.lodes = []; this.toldIron = 0;
    this.table = null; this.ration = 1;
    this.res.gold = 0; this.market = {}; this.tax = 1; this.hired = 0;
    this.priority = { ...DEFAULT_PRIORITY };
    this.buildings = []; this.villagers = []; this.enemies = [];
    this.nextId = 1 + Object.keys(party?.tree ?? {}).length; this.morale = 60;
    this.spawnQueue = []; this.forecast = null;
    this.stats = newStats(); this.report = null; this.lastLosses = 0;
    this.timers = { spread: 0 };
    this.over = null;
    this.tech = freshTech(); this.age = 0; this.paths = []; this.told = 0; this.orders = []; this.lastOrder = -1; this.granted = 0; this.chron = []; this.meetAllies(); // told: hazır olduğu haber verilen çağ
    this.event = null; this.lastEvent = 0; this.ruins = []; this.rootsCut = 0; this.iceBreak = false;
    this.lines = []; this.far = size >= ROUTE.from; this.toldFar = false;
    this.plans = []; this.planTiles = new Set();
    this.seen = ['crawler']; // tanıtılmış düşman türleri

    const c = N / 2;
    // Her çekirdekten köye yol olan ilk haritayı al.
    for (let tries = 0; ; tries++) {
      const m = generate(() => this.rand(), map, this.lands);
      Object.assign(this, m);
      this.corrupt = new Uint8Array(N * N); this.taint = new Uint8Array(N * N); this.scars = new Uint8Array(N * N); this.cysts = []; this.voyage = null; this.ghosts = []; this.sky = null; this.dynasties = []; this.fallenHeroes = []; this.guilds = []; this.masterworks = []; this.festDay = 0; this.warcamp = null; this.campSiege = null; this.spies = []; this.citadelBoss = null; this.letters = 0; this.raceDay = 0; this.stagBless = 0; this.wolves = []; this.bardsongs = []; this.rumorDay = 0; this.feastDish = null; this.hornUntil = 0; this.road = new Uint8Array(N * N); this.bloom = new Uint8Array(N * N); this.ditch = new Uint8Array(N * N); this.soak = []; this.rig = new Uint8Array(N * N); this.rigs = [[], [], [], [], []]; this.freshCircle(); this.favor = new Uint8Array(N * N); this.zone = new Uint8Array(N * N); this.freshCity(); this.tread = new Uint8Array(N * N); this.fruit = new Uint8Array(N * N); this.ripe = new Uint8Array(N * N); this.saplings = []; this.groveTold = 0; this.belowOn = 1; this.forge = freshForge(); this.favs = []; this.vigil = 1;
      const f = flood(at(c, c), (i) => this.terrain[i] < STONE);
      if (this.cores.every((k) => f[at(k.x, k.y)] < Infinity)) break;
      if (tries > 200) throw new Error('Uygun harita üretilemedi');
    }
    this.surges = []; this.river = carveRiver(dice(seed ^ 0x1b873593), this, map); // nehir ve tepeler kendi dizilerini kullanır: arazinin kalanı eski tohumlarla aynı kalır
    this.shapeLand(dice(seed ^ 0x51ed270b));
    for (const k of this.cores) this.eachTile(k.x, k.y, CORE.startRadius, (i) => { if (this.terrain[i] !== WATER) this.corrupt[i] = 1; });
    this.mapWater();
    this.reindex();
    this.addBuilding('center', c - 1, c - 1, true);
    if (party) { // önceki köyden gelenler
      this.tree = structuredClone(party.tree);
      for (const f of structuredClone(party.folk)) {
        const v = { x: 0, y: 0, hp: 1, path: null, goal: null, job: null, carry: null, inside: 0, wait: 0, ...f };
        v.hp = this.maxHp(v); this.moveOut(v, this.center); this.villagers.push(v);
      }
    }
    while (this.villagers.length < START.villagers) this.addVillager();
    if (!party) { const [a, ...rest] = this.villagers, b = rest.find((v) => this.canWed(a, v).ok); if (b) { a.mate = b.id; b.mate = a.id; } } // köy bir aileyle başlar
    this.placeRuins();
    this.markLairs();
    this.makeForecast();
    for (const q of party?.dogs ?? []) this.addDog(q.breed, this.hx + 0.5, this.hy + 2.5, q.name, { mix: q.mix, line: q.line, ...(q.g ? { g: q.g, m: q.m, n: q.n } : {}) });
    this.horses = []; this.lifts = []; this.rebuild = 'walls'; this.boons = []; this.boonDue = 0; this.offer = null; this.populate(); this.placeCamps(); this.placeLodes(); this.placeBasins();
    this.chronicle(party ? `${party.journey}. göçün yolcuları yeni bir köy kurdu.` : `${this.villagers.map((v) => v.name).slice(0, 3).join(', ')} ve arkadaşları köy ateşini yaktı.`, 'summer');
    this.ledger = freshLedger(this); this.findYurts(); this.nameSights();
  }

  /** Harita boyutunu bu dünyaya ayarlar. Aynı anda birden çok dünya varsa kullanmadan önce çağrılır. */
  focus() { if (N !== this.size) setSize(this.size); }

  // ---------- yardımcılar ----------
  get season() { return SEASONS[Math.floor((this.day - 1) / SEASON_DAYS) % SEASONS.length]; }
  get seasonLeft() { return SEASON_DAYS - ((this.day - 1) % SEASON_DAYS); }
  get atSea() { return !!MAPS[this.map].sea; }
  get level() { return DIFFICULTY[this.difficulty]; }
  rand() { return this.roll('rng'); }
  /** Aile ve genlerin ayrı rastgele dizisi: harita ve olaylar bundan etkilenmez. */
  grand = () => this.roll('grng');
  /** Yaban hayatının rastgele dizisi. */
  nrand = () => this.roll('nrng');
  roll(key) { // mulberry32; durumu kaydedilir
    this[key] = (this[key] + 0x6d2b79f5) >>> 0;
    let t = this[key];
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  }
  /** Bildirimin götüreceği yer: o türden ilk bina, yoksa köy ateşi. */
  placeOf(...types) {
    for (const t of types) { const b = this.buildings.find((q) => q.type === t); if (b) return [b.x + b.w / 2, b.y + b.h / 2]; }
    return this.center ? [this.hx, this.hy] : [];
  }
  say(text, level = 'info', x, y, group) { this.log.push({ ...untag(text), level, x, y, group }); if (this.log.length > 60) this.log.shift(); }
  emit(e) { this.fx.push(e); if (this.fx.length > 300) this.fx.shift(); }
  eachTile(x, y, r, fn) {
    for (let ty = Math.max(0, Math.ceil(y - r)); ty <= Math.min(N - 1, y + r); ty++)
      for (let tx = Math.max(0, Math.ceil(x - r)); tx <= Math.min(N - 1, x + r); tx++)
        if (Math.hypot(tx - x, ty - y) <= r) fn(at(tx, ty), tx, ty);
  }
  get center() { return this.buildings.find((b) => b.type === 'center'); }
  get housing() { return this.buildings.reduce((s, b) => s + (b.built ? this.perk(b, 'housing') : 0), 0); }
  get cap() { return this.memo ? (this.memo.cap ??= this.sumCap()) : this.sumCap(); }
  sumCap() { return this.buildings.reduce((s, b) => s + (b.built ? this.perk(b, 'cap') + this.storeCap(b) : 0), BASE_CAP + this.boon('loft', 0) + (this.knows('cellar') ? TECH_FX.cap : 0)); }
  get corruptCount() { const c = this.corrupt; let s = 0; for (let i = 0; i < c.length; i++) s += c[i]; return s; }
  get phaseLeft() { return (this.phase === 'day' ? TIME.day : this.phase === 'dusk' ? TIME.day + TIME.dusk : DAY_LEN) - this.clock; }
  buildingAt(x, y) { return inside(x, y) ? this.byId.get(this.bmap[at(x, y)]) : undefined; }
  buildingCorrupted(b) {
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (this.corrupt[at(x, y)]) return true;
    return false;
  }

  // ---------- teknoloji ----------
  knows(id) { return this.tech.done.includes(id); }
  isTower(type) { return !!BUILDINGS[type].damage && type !== 'center'; }
  /** Düşmanın üstünden geçtiği, saldırmadığı yapı. */
  isSoft(type) { return type === 'trap' || type === 'moat' || type === 'bridge' || type === 'deck'; }
  isBarrier(type) { return type === 'wall' || type === 'rampart' || type === 'gate'; }
  isWall(type) { return type === 'wall' || type === 'rampart'; }
  hpOf(type, lv = 1, mat) { return Math.round(BUILDINGS[type].hp * (recipeOf(type, mat)?.hp ?? 1) * (1 + this.loreFx('tough')) * (mat === 'clay' && this.knows('brick') ? TECH_FX.clayHp : 1) * (1 + (BUILDINGS[type].up?.tough ?? LEVELS.hp) * (lv - 1)) * (this.knows('masonry') && TECH_FX.tough.includes(type) ? TECH_FX.toughHp : 1) * (this.walks('fort') && TECH_FX.tough.includes(type) ? PATHS.fort.fx : 1)) + (type === 'center' ? AGE.hp * this.age : 0); }
  damageOf(type, lv = 1) { return BUILDINGS[type].damage * (1 + (BUILDINGS[type].up?.damage ?? 0) * (lv - 1)) * (this.knows('arrows') && this.isTower(type) ? TECH_FX.towerDamage : 1) * (this.city && this.isTower(type) ? this.serviceFx('order') * this.degreeFx('officer') : 1) * (this.walks('watch') && this.isTower(type) ? PATHS.watch.fx : 1) * (type === 'coil' ? (1 + this.loreFx('coil')) * (this.sky === 'tempest' ? SKY.coilBoost : 1) : 1) * (this.city?.arms === this.day && this.isTower(type) ? FUND.arms : 1) * (this.isTower(type) && this.ledBy('guard') ? MAYOR.guard : 1) * (this.isTower(type) ? 1 + this.loreFx('tower') + this.starFx('tower') : type === 'center' && this.knows('ember') ? LORE.ember : 1) * (BUILDINGS[type].damage ? this.ironFx : 1); }
  /** Kule menzili ya da ışık yarıçapı; ikisi de yoksa undefined. */
  rangeOf(type, lv = 1, mat) {
    const d = BUILDINGS[type];
    if (d.light) return d.light + this.boon('beacon', 0) + d.up.light * (lv - 1) + (this.knows('lens') ? TECH_FX.lightRange : 0);
    return d.range && d.range + (recipeOf(type, mat)?.range ?? 0) + (d.up?.range ?? 0) * (lv - 1) + (this.knows('bows') && this.isTower(type) && !d.around ? TECH_FX.towerRange : 0) + (type === 'center' && this.knows('ember') ? LORE.emberFar : 0) + (type === 'balloon' ? (this.sky === 'bloomwind' ? 1.5 : this.sky === 'blizzard' || this.sky === 'tempest' ? -1 : 0) : 0) - (this.happening('darkmoon') && this.isTower(type) && !d.around ? EVENT.darkRange : 0);
  }
  /** Binanın seviyesiyle artan sayısı: slots, housing, cap, guards. */
  perk(b, k) { const d = BUILDINGS[b.type]; return (d[k] ?? 0) + (d.up?.[k] ?? 0) * (b.lv - 1) + (k === 'cap' ? recipeOf(b.type, b.mat)?.cap ?? 0 : 0) + (k === 'housing' && b.type === 'center' ? AGE.room * this.age : 0) + (k === 'housing' && b.cls ? (CLASSES[b.cls].room - CLASSES[d.home ?? 0].room) * (d.w > 2 ? 3 : 1) : 0) + (k === 'housing' ? this.extraRoom(b) : 0) - (k === 'housing' && b.type === 'skyscraper' && !(b.pw >= MODERN.lit) ? d.housing / 2 : 0) + (k === 'guards' && d.guards && this.knows('drill') ? 1 : 0) + (k === 'slots' && CRAFT[b.type] && this.knows('assembly') ? 1 : 0) + (k === 'slots' && b.push ? PUSH.slots : 0); }
  /** lv. seviyeye geçişin maliyeti. */
  levelCost(type, lv, mat) {
    if (type === 'center') return { ...HEARTH.cost[lv] };
    return Object.fromEntries(Object.entries(costOf(type, mat)).map(([k, n]) => {
      const [to, rate] = (lv >= LEVELS.refinedFrom && LEVELS.refined[k]) || [k, 1];
      return [to, Math.round(n * LEVELS.cost[lv] * rate)];
    }));
  }
  upgradeCost(b) { return this.levelCost(b.type, b.lv + 1, matOf(b)); }
  /** Atölyenin dokunmadığı ham malzeme. Oranı oyuncu değiştirebilir (b.keep). */
  keepOf(b) { return Math.round(this.cap * (b.keep ?? CRAFT[b.type].keep)); }
  /** Atölyenin durumu: çalışabiliyorsa null, yoksa nedeni. */
  craftBlock(b) {
    if (b.off) return 'off';
    if (this.buildingCorrupted(b)) return 'corrupt';
    return this.recipeBlock(b, this.shopRecipe(b));
  }
  /** Eldeki yiyecek kaç köylüyü doyurur? */
  get meals() { return Object.keys(FOODS).reduce((s, k) => s + this.mealsOf(k), 0); }
  mealsOf(k) { return (this.res[k] ?? 0) / (FOODS[k].ready ? 1 : this.meal); }
  // ---------- hayvancılık ----------
  /** Yemek işinin yapıldığı binanın ürünü. */
  cropOf(b) { return b?.type === 'pen' ? ANIMALS[b.animal]?.give : b?.type === 'claypit' ? 'clay' : isPit(b?.type) ? this.lodeOf(b)?.type : b?.type === 'herbalist' ? 'herb' : b?.type === 'nursery' ? 'fruit' : CROP[b?.type]; }
  roomOf(b) { return Math.floor(this.perk(b, 'herd') / ANIMALS[b.animal].space); }
  /** Sürünün bu mevsimde bir günde yediği tahıl; otlak varken az, kışın çok. */
  fodderOf(b) { return (b.herd ?? 0) * ANIMALS[b.animal ?? 'hen'].eat * HERD.graze[this.season.id] * (b.herd ? this.flockEat(b) : 1) * this.cloverFodderFx(b); }
  get pens() { return this.buildings.filter((b) => b.type === 'pen' && b.built && b.herd > 0); }
  /** Yakındaki ağılın gübresi tarlaya yarar mı? */
  manured(b) { return this.buildings.some((p) => p.type === 'pen' && p.built && p.herd > 0 && b.x < p.x + p.w + HERD.near && b.x + b.w > p.x - HERD.near && b.y < p.y + p.h + HERD.near && b.y + b.h > p.y - HERD.near); }
  herdRate(b) { return this.flockFx(b, 'give') * this.husbandryYieldFx(b) * (this.knows('breeding') ? TECH_FX.herdYield : 1); }
  bringHerd(b, animal, herd = 0) { Object.assign(b, { animal, herd, grow: 0, ready: 0, fed: 1, line: 0, flock: [], best: undefined, mate: undefined }); this.flockOf(b); }
  /** Ağılı başka bir türe ayırır; eski sürü kesilir, çobanlar yenisini toplar. */
  stock(b, animal) {
    const a = ANIMALS[animal], no = (reason) => ({ ok: false, reason });
    if (this.over || b.type !== 'pen' || !b.built) return no('Ağıl hazır değil');
    if (b.animal === animal) return no(`Ağıl zaten ${a.name.toLocaleLowerCase('tr')} için`);
    while (b.herd) this.slaughter(b);
    for (const v of this.villagers) if (v.job?.id === b.id || v.job?.pen === b.id) this.dropJob(v);
    this.bringHerd(b, animal);
    return { ok: true };
  }
  butcher(b, a) {
    if (this.over || !(b.herd > 0)) return false;
    this.slaughter(b, a);
    return true;
  }
  /** Akşam: insanlardan sonra hayvanlar yer. Yem yetmezse aç kalanların üçte biri kesilir. */
  feedHerds() {
    let culled = 0;
    for (const b of this.pens) {
      const need = this.fodderOf(b), had = Math.min(need, this.res.food);
      this.res.food -= had; b.fed = need ? had / need : 1;
      if (b.fed > 0.999) continue;
      for (let n = Math.ceil(b.herd * (1 - b.fed) / 3); n > 0; n--) { this.butcher(b); culled++; }
    }
    if (culled) this.say(`Yem yetmedi: ${culled} hayvan kesildi.`, 'warning', ...this.placeOf('pen'));
  }
  /** Sabah: süt ve yumurta hazırlanır, yün kırkılır, sürü büyür. Yer kalmayınca fazlası kesilir. */
  tendHerds() {
    let surplus = 0;
    for (const b of this.pens) { // yem ve çoban köpeği ürünü birlikte belirler
      if (this.buildingCorrupted(b)) continue;
      const a = ANIMALS[b.animal], dog = this.collieOf(b), help = dog && !dog.hungry ? DOG.herd : 1, fed = (b.fed ?? 1) * help, day = b.herd * a.rate * this.herdRate(b);
      b.ready = Math.min(day * HERD.store, (b.ready ?? 0) + day * fed);
      if (a.wool) this.gain('wool', b.herd * a.wool * fed * this.herdRate(b) * this.markFx(b, 'wool'));
      if (b.herd < 2) continue;
      surplus += this.planned(b);
      b.grow = (b.grow ?? 0) + b.herd * a.breed * fed * this.flockFx(b, 'fert');
      for (; b.grow >= 1; b.grow--) { surplus += this.calve(b); this.deed('herd', 1, this.villagers.find((v) => v.trade === 'herder')); }
    }
    return surplus;
  }
  topLevel(b) { return b.type === 'center' ? HEARTH.max : LEVELS.max; }
  canUpgrade(b) {
    const no = (reason) => ({ ok: false, reason });
    if (this.over || !b.built || !BUILDINGS[b.type].up) return no('Yükseltilemez');
    if (b.up !== undefined) return no('Yükseltiliyor');
    if (b.lv >= this.topLevel(b)) return no('En yüksek seviye');
    if (b.type === 'center' && HEARTH.age[b.lv + 1] > this.age) return no(`${AGES[HEARTH.age[b.lv + 1]].name} ile açılır`);
    if (Object.entries(this.upgradeCost(b)).some(([k, n]) => this.res[k] < n)) return no('Kaynak yetersiz');
    return { ok: true };
  }
  /** Malzeme hemen ödenir; işi köylüler yapar. Bina bu sırada çalışmayı sürdürür. */
  upgrade(b) {
    const c = this.canUpgrade(b);
    if (!c.ok) return c;
    const cost = this.upgradeCost(b); for (const [k, n] of Object.entries(cost)) this.res[k] -= n;
    b.up = 0; this.order(b, cost);
    return c;
  }
  levelUp(b) {
    delete b.up; delete b.lack; this.tallyDeed('build', this.siteWeight(b));
    const grew = !b.to;
    if (grew) b.lv++; else { b.mat = b.to; delete b.to; }
    const max = this.hpOf(b.type, b.lv, b.mat);
    b.hp *= max / b.maxHp; b.maxHp = max;
    if (grew && BUILDINGS[b.type].guards) b.want++;
    if (grew) this.featUp(b);
    this.refreshLight();
    this.emit({ type: 'upgrade', x: b.x + b.w / 2, y: b.y + b.h / 2 });
  }
  /** Tarifi bilinen en iyi takımla bir bekçinin canı ve hasarı. Kişinin kendisi için maxHp ve guardHit. */
  get guardHp() { return GUARD.hp * (1 + this.loreFx('guard')) * this.gearFx(null, 'hp') * this.legacyGuardHpFx() * this.plateHpFx(); }
  get guardDps() { return GUARD.dps * (1 + this.loreFx('guard')) * this.gearFx(null, 'dps') * this.ironFx * this.ethosGuardFx() * this.charterGuardFx() * this.legacyGuardDpsFx() * this.wartimeGuardFx(); }
  guardHit(v) { return (this.guardDps / this.gearFx(null, 'dps')) * this.gearFx(v, 'dps') * this.heirFx(v, 'gear'); }
  get meal() { return this.knows('cellar') ? TECH_FX.meal : VILLAGER.mealPerDay; }
  /** type: yemek işinin yapıldığı bina (tarla ya da iskele). */
  gatherOf(kind, type = 'farm', b = null, v = null) {
    if (type === 'pen') return { ...GATHER.pen };
    if (isPit(type) || type === 'herbalist' || type === 'nursery') return this.goodsWork(type, b, v);
    const fish = kind === 'food' && type === 'dock', farm = kind === 'food' && !fish; // bahçe de toprak işidir
    const g = GATHER[kind === 'food' ? CROP[type] ?? 'food' : kind], rock = kind === 'wood' || kind === 'stone';
    const glass = type === 'greenhouse', rest = type === 'farm' && this.knows('rotation'); // sera mevsim tanımaz, nadas kışı ve kuraklığı yumuşatır
    const k = (farm && !glass && !rest && this.happening('drought') && !GRAINS[b?.grain]?.hardy && !(b && (this.dampOf(b) >= RIVER.wet || b.pumped > this.now || this.piped2(b))) ? this.spared(this.seedFx(b, 'dry'), 0.5) : 1) * (kind === 'mana' ? (this.happening('surge') ? 2 : 1) * (this.sky === 'eclipse' ? SKY.eclipseMana : 1) * (1 + this.starFx('mana')) * this.ethosManaFx() * this.charterManaFx() : 1) * (farm ? (glass ? 1.25 : this.spared(this.seedFx(b, 'cold'), rest ? Math.max(LORE.winter, this.season.farm) : this.season.farm)) * (b && this.manured(b) ? HERD.manure : 1) : fish ? this.season.fish : 1);
    return {
      workTime: g.workTime / (kind === 'wood' ? this.stagWoodFx() : 1) / (fish ? (this.has('lighthouse') ? SEA.fishPace : 1) * this.boon('windsail') : 1) / (rock ? this.toolFx(v, kind === 'wood' ? 'axe' : 'pick') : 1) / (b ? this.blastPaceFx(b) * this.lensFarmFx(b) : 1) / (farm ? (1 + this.loreFx('farm') + this.starFx('farm')) * (this.sky === 'bloomwind' ? SKY.bloomFarm : 1) * this.harvestMoonFx() * this.botanyFarmFx() * this.legacyFarmFx() * this.ecoFarmFx() : 1) / (farm && b ? (1 + this.seedFx(b, 'quick')) * (b.blight > this.day ? BLIGHT.pace : 1) * this.soilOf(b) * this.soilPaceFx(b) * this.terracePaceFx(b) * this.shelterCropFx(b) * this.grainPace(b) * (this.buzz(b) ? BEES.farm : 1) * (this.fertileSoil(b) ? HEARTHCRAFT.fertilePace : 1) * this.runeCropAt(b) : 1) / (type === 'farm' && kind === 'food' ? this.toolFx(v, 'share') : 1) / (farm && b?.silt > this.day && b.drowned !== this.day ? FLOW.rich : 1),
      yield: Math.max(1, Math.round(k * (g.yield + (farm ? this.loreFx('crop') : 0) + (rock && this.knows('carts') ? TECH_FX.haulYield : 0) + (farm && this.knows('water') ? TECH_FX.foodYield : 0) + (kind === 'food' && this.walks('harvest') ? PATHS.harvest.fx : 0) + (this.knows('orchard') && CROP[type] === 'veg' ? LORE.orchard : 0)
        + (fish && this.knows('nets') ? TECH_FX.fishYield : 0) + (kind === 'mana' && this.knows('prayer') ? TECH_FX.manaYield : 0)))),
    };
  }
  spellOf(id) {
    const s = SPELLS[id], k = this.knows('storm');
    return { mana: Math.round(s.mana * this.boon('storm') * (k ? TECH_FX.spellCost : 1) * this.ethosSpellCostFx()), power: s.power * (k && id === 'lightning' ? TECH_FX.lightning : 1) * (this.hasEthos('oracle') ? 1.15 : 1), radius: s.radius + (this.knows('ritual') ? LORE.spell : 0) };
  }
  canResearch(id) {
    const t = TECHS[id], no = (reason) => ({ ok: false, reason });
    if (this.knows(id)) return no('Biliniyor');
    if (this.tech.active === id) return no('Araştırılıyor');
    const block = this.techBlock(id); if (block) return { ...no(block), locked: true };
    if (!this.buildings.some((b) => b.type === 'library' && b.built)) return no('Bilge Evi gerekli');
    if (this.tech.active) return no('Başka araştırma sürüyor');
    if (Object.entries(this.techCost(id)).some(([k, n]) => this.res[k] < n)) return no('Kaynak yetersiz');
    return { ok: true };
  }
  research(id) {
    const r = this.canResearch(id);
    if (!r.ok) return r;
    for (const [k, n] of Object.entries(this.techCost(id))) this.res[k] -= n;
    this.tech.queue = this.tech.queue.filter((k) => k !== id);
    this.tech.active = id; this.tech.progress = (this.tech.ideas[id]?.p ?? 0) * TECHS[id].work; // fikirler araştırmanın başını hazır eder
    return r;
  }
  cancelResearch() { // malzeme geri gelir, emek gelmez
    const id = this.tech.active;
    if (!id) return;
    for (const [k, n] of Object.entries(this.techCost(id))) this.gain(k, n);
    this.tech.active = null; this.tech.progress = 0;
  }
  /** Bina canlarını yeni bilgiye göre günceller; can oranları korunur. */
  refit() { for (const b of this.buildings) { const max = this.hpOf(b.type, b.lv, b.mat); if (max !== b.maxHp) { b.hp *= max / b.maxHp; b.maxHp = max; } } }
  /** v: araştırmayı bitiren. Buluş, fikri ilk bulanın adıyla anılır. */
  learn(id, v) {
    const guards = 1 + this.loreFx('guard'), idea = this.tech.ideas[id], by = idea ? { id: idea.id, n: idea.n } : v && { id: v.id, n: v.name };
    if (by) this.tech.by[id] = by; (this.tech.when ??= {})[id] = this.day;
    const life = 1 + this.loreFx('life');
    if (TECHS[id].deep) { (this.tech.deep ??= {})[id] = this.deepOf(id) + 1; this.tech.deepSum = (this.tech.deepSum ?? 0) + 1; } else this.tech.done.push(id);
    this.loreLearned(id);
    this.tech.active = null; this.tech.progress = 0;
    this.refit(); this.noteTech(id, by);
    for (const v of this.villagers) { if (v.guard) v.hp *= (1 + this.loreFx('guard')) / guards; if (id === 'medic') v.hp *= TECH_FX.folkHp; v.hp *= (1 + this.loreFx('life')) / life; }
    this.refreshLight();
    this.say(`Araştırma bitti: ${TECHS[id].name}.${by ? ` ${this.tag({ id: by.id, name: by.n })}${genitive(by.n)} buluşu.` : ''}`, 'good', ...this.placeOf('library'));
    this.emit({ type: 'research' });
  }

  // ---------- ustalık ----------
  rank(v, kind) { const x = v.skill[kind] ?? 0; let r = 0; while (r < SKILL.xp.length && x >= SKILL.xp[r]) r++; return r; }
  bestSkill(v) {
    let best = null;
    for (const [kind, xp] of Object.entries(v.skill)) if (!best || xp > best.xp) best = { kind, xp };
    return best && { kind: best.kind, rank: this.rank(v, best.kind) };
  }
  /** İşin mesleği: tarla çiftçi, iskele balıkçı, bahçe bahçıvan, ağıl çoban, av avcı işidir. */
  tradeOf(j) {
    if (j.kind === 'invent') return 'craft';
    if (j.kind === 'herd') return j.act === 'hunt' ? 'hunter' : 'herder';
    if (j.kind !== 'food') return j.kind;
    return { dock: 'fisher', garden: 'gardener', greenhouse: 'gardener', herbalist: 'gardener', nursery: 'gardener' }[this.byId.get(j.id)?.type] ?? 'food';
  }
  /** Köylünün giydiği meslek: bekçi, elindeki iş, son işi, yoksa en iyi bildiği. */
  tradeLook(v) {
    if (v.job?.kind === 'scout' || (v.guard && !(this.phase === 'day' && v.trade && !this.onDuty(v)))) return 'guard'; // bekçi gündüz iş kıyafeti giyer
    if (v.trade) return v.trade;
    const s = this.bestSkill(v);
    return s?.rank ? s.kind : null;
  }
  /** Bir iş türündeki en iyi rütbesi. */
  kindRank(v, kind) { return Math.max(...(KIND_TRADES[kind] ?? [kind]).map((t) => this.rank(v, t))); }
  title(v) { const s = this.bestSkill(v); return s && s.rank ? `${RANKS[s.rank]} ${TRADES[s.kind]}` : 'acemi'; }
  train(v, kind, xp) {
    const before = this.rank(v, kind);
    v.skill[kind] = (v.skill[kind] ?? 0) + xp * this.archiveTrainFx() * (1 + HEREDITY.learn * gene(v, 'wit')) * (v.knack?.k === kind ? 1 + EVOLVING.knack * v.knack.lv : 1) * (this.knows('script') ? TECH_FX.train : 1) * (1 + this.loreFx('train')) * (this.walks('guild') ? PATHS.guild.fx : 1) * (this.tech.books[kind] ? TECH_FX.book : 1) * (v.taught ? FAMILY.teach : 1);
    const now = this.rank(v, kind);
    if (now > before && now >= 3) {
      this.deed('master', 1, v);
      this.say(`${this.tag(v)} artık ${RANKS[now]} ${TRADES[kind]}.`, 'good', v.x, v.y, 'master');
      this.emit({ type: 'rank', x: v.x, y: v.y });
    }
  }

  // ---------- olaylar ----------
  happening(id) { return this.event?.id === id && this.day <= this.event.ends; }
  startEvent(id) {
    const e = EVENTS[id];
    this.event = { id, ends: this.day + e.days - 1, done: false };
    if (id === 'trader') {
      const pool = TRADES_OFFERED.map((_, i) => i);
      this.event.offers = Array.from({ length: 3 }, () => pool.splice(Math.floor(this.rand() * pool.length), 1)[0]);
    }
    this.lastEvent = this.day;
    this.say(`${e.name}: ${e.text}`, id === 'drought' || id === 'flood' || id === 'darkmoon' ? 'warning' : 'info', ...this.placeOf());
    this.emit({ type: 'event' });
  }
  rollEvent() {
    if (this.event && this.day > this.event.ends) this.event = null;
    if (this.event || this.day - this.lastEvent < EVENT.gap || this.day < 3 || this.rand() > EVENT.chance) return;
    const ids = Object.keys(EVENTS).filter((id) => EVENTS[id].from <= this.day && id !== this.event?.id
      && (id !== 'surge' || this.buildings.some((b) => b.type === 'shrine')) && (id !== 'flood' || (this.river && (this.season.id === 'spring' || this.season.id === 'autumn'))) && (id !== 'drought' || this.season.id !== 'winter') && (id !== 'drought' || this.buildings.some((b) => b.type === 'farm')));
    this.startEvent(ids[Math.floor(this.rand() * ids.length)]);
  }
  /** Süren olayın seçenekleri: { label, cost, gain } */
  eventChoices() {
    const e = this.event;
    if (!e || e.done || this.phase !== 'day' || !EVENTS[e.id].choice) return [];
    if (e.id === 'trader') return e.offers.map((i) => ({ label: 'Takas et', ...TRADES_OFFERED[i] }));
    if (e.id === 'caravan') return [{ label: `${EVENT.guests} kişiyi köye al`, cost: { food: EVENT.guestFood }, gain: {} }];
    return [{ label: 'Şenliği kur', cost: { food: EVENT.feastFood }, gain: {} }];
  }
  chooseEvent(i) {
    const c = this.eventChoices()[i], e = this.event;
    if (!c || Object.entries(c.cost).some(([k, n]) => this.res[k] < n)) return false;
    for (const [k, n] of Object.entries(c.cost)) this.res[k] -= n;
    for (const [k, n] of Object.entries(c.gain)) this.res[k] += n; // depo sınırını aşabilir
    if (e.id === 'trader') { e.offers.splice(i, 1); if (!e.offers.length) e.done = true; } else e.done = true;
    if (e.id === 'caravan') for (let k = 0; k < EVENT.guests; k++) this.addVillager();
    if (e.id === 'feast') this.mood(EVENT.feastMood);
    this.emit({ type: 'deal' });
    return true;
  }

  // ---------- kalıntılar ----------
  placeRuins() {
    const { ring, ruins } = sizeOf(N);
    for (let n = 0; n < ruins; n++) for (const type of Object.keys(RUINS)) for (let t = 0; t < 400; t++) {
      const a = this.rand() * Math.PI * 2, d = (isWide() ? WIDE.home + 8 : 13) + this.rand() * (Math.min(ring, WIDE.far) - (isWide() ? WIDE.home + 11 : 16)), x = Math.round(this.hx + Math.cos(a) * d), y = Math.round(this.hy + Math.sin(a) * d);
      const tiles = [at(x, y), at(x + 1, y), at(x, y + 1), at(x + 1, y + 1)];
      if (tiles.some((i) => this.terrain[i] >= STONE || this.corrupt[i] || this.bmap[i] || this.road[i] || this.hill[i] || this.reed[i])) continue;
      if (this.cores.some((c) => Math.hypot(c.x - x, c.y - y) < 7) || this.ruins.some((r) => Math.hypot(r.x - x, r.y - y) < 9)) continue;
      if (this.buildings.some((b) => rectDist(x, y, b) < 6) || !this.canReach({ x: x + 0.5, y: y + 0.5 }, this.center)) continue;
      for (const i of tiles) { this.terrain[i] = GRASS; this.amount[i] = 0; }
      const r = { id: this.nextId++, type, x, y, w: 2, h: 2, search: 0 };
      this.ruins.push(r);
      for (const foe of RUINS[type].foes) {
        const hp = ENEMIES[foe].hp * SCOUT.foeHp, home = { x: x + 1, y: y + 1 };
        const spot = tiles[Math.floor(this.rand() * 4)];
        this.enemies.push({ id: this.nextId++, type: foe, x: (spot % N) + 0.5, y: ((spot / N) | 0) + 0.5, hp, maxHp: hp, next: -1, t: 0, home, ruin: r.id });
      }
      break;
    }
  }
  /** Bekçili kalıntıların çevresi: köylüler dolaşır, bina kurulmaz. */
  markLairs() {
    this.lair = new Uint8Array(N * N);
    for (const r of this.ruins ?? []) if (this.ruinFoes(r).length) this.eachTile(r.x + 0.5, r.y + 0.5, SCOUT.lair, (i) => { this.lair[i] = 1; });
  }
  ruinFoes(r) { return this.enemies.filter((e) => e.ruin === r.id && e.hp > 0); }
  partyOf(r) { return this.villagers.filter((v) => v.job?.ruin === r.id); }
  canExplore(r) {
    if (this.over || this.phase !== 'day') return { ok: false, reason: 'Keşfe yalnızca gündüz çıkılır' };
    if (this.partyOf(r).length) return { ok: false, reason: 'Keşif sürüyor' };
    if (this.phaseLeft < TIME.day - SCOUT.lastCall) return { ok: false, reason: 'Akşam yakın, yarın sabah yolla' };
    if (this.adults.length < SCOUT.party + SCOUT.stay) return { ok: false, reason: `En az ${SCOUT.party + SCOUT.stay} köylü gerekli` };
    if (this.candidates().length < SCOUT.party) return { ok: false, reason: 'Sağlıklı köylü yetersiz' };
    return { ok: true };
  }
  /** Keşfe gidecekler: önce tecrübeli bekçiler, sonra en sağlıklı köylüler. */
  candidates() {
    const worth = (v) => (v.guard ? 10 : 0) + this.trait(v, 'guard', 0) / 4 + this.rank(v, 'guard') * 2 + v.hp / this.maxHp(v);
    return this.adults.filter((v) => !v.away && v.hp >= this.maxHp(v) * SCOUT.minHp && v.job?.kind !== 'scout').sort((a, b) => worth(b) - worth(a));
  }
  explore(r) {
    const c = this.canExplore(r);
    if (!c.ok) return c;
    for (const v of this.candidates().slice(0, SCOUT.party)) { this.dropJob(v); v.wait = 0; v.job = { kind: 'scout', ruin: r.id, t: 0 }; }
    return c;
  }
  updateScout(v, dt) {
    if (v.job.spot !== undefined) return this.updateSurvey(v, dt);
    if (v.job.cyst !== undefined) return this.updateCystRaid(v, dt);
    if (v.job.warcamp !== undefined) return this.updateWarcampRaid(v, dt);
    if (v.job.citadel !== undefined) return this.updateCitadelRaid(v, dt);
    const r = this.ruins.find((k) => k.id === v.job.ruin);
    if (!r || v.hp < this.maxHp(v) * SCOUT.flee) return this.dropJob(v);
    if (Math.hypot(v.x - r.x - 1, v.y - r.y - 1) < 9 && this.fight(v, { x: r.x + 1, y: r.y + 1 }, 6, dt)) return;
    const s = this.goTo(v, r, dt);
    if (s === 'blocked') { this.say('Keşif ekibi kalıntıya yol bulamadı.', 'warning', r.x, r.y); return this.dropJob(v); }
    if (s !== 'there' || this.ruinFoes(r).length) return;
    v.working = true;
    r.search += dt;
    if (r.search >= SCOUT.search) this.claimRuin(r);
  }
  claimRuin(r) {
    const d = RUINS[r.type], got = [];
    this.ruins.splice(this.ruins.indexOf(r), 1); if (r.type === 'mine') this.wakeOldMine(r);
    for (const v of this.partyOf(r)) { this.train(v, 'guard', 20); this.remember(v, `${d.name} keşfine katıldı`); this.dropJob(v); }
    const word = { wood: 'odun', stone: 'taş', food: 'yemek', mana: 'mana' };
    for (const [k, n] of Object.entries(d.reward)) { this.res[k] += n; got.push(`${n} ${word[k]}`); }
    for (let i = 0; i < (d.folk ?? 0); i++) { const v = this.addVillager(); v.x = r.x + 0.5 + i; v.y = r.y + 0.5; }
    if (d.folk) got.push(`${d.folk} yeni köylü`);
    if (d.tech) {
      const open = this.regularTechs().filter((id) => id !== this.tech.active && TECHS[id].tier <= 3); this.findLost('Kütüphanenin mahzeninde', r.x, r.y);
      if (open.length) {
        const id = open[Math.floor(this.rand() * open.length)], keep = { active: this.tech.active, progress: this.tech.progress };
        this.learn(id);
        Object.assign(this.tech, keep); // süren araştırma bozulmasın
        got.push(TECHS[id].name);
      }
    }
    this.mood(6);
    this.findArtifact?.(r.type === 'library' ? 'dawn' : 'war');
    this.say(`${d.name} keşfedildi: ${got.join(', ')}.`, 'good', r.x, r.y);
    this.emit({ type: 'treasure', x: r.x + 1, y: r.y + 1 });
  }

  /** Türetilmiş indeksleri binalardan yeniden kurar. */
  reindex() {
    this.byId = new Map();
    this.bmap = new Uint16Array(N * N);
    for (const b of this.buildings) {
      this.byId.set(b.id, b);
      for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) this.bmap[at(x, y)] = b.id;
    }
    this.mapTubes(); this.netCache = null; this.pipeCache = null; this.mapLines(); if (this.damp && this.buildings.some((b) => b.type === 'aqueduct')) this.wetland(); else this.mapMoats();
    this.refreshLight();
    this.markLairs();
    this.field = null;
    this.regions = null;
    this.unreachable = new Map();
  }
  refreshLight() {
    this.lit = new Uint8Array(N * N);
    for (const b of this.buildings) if (b.type === 'light' && b.built) this.eachTile(b.x, b.y, Math.max(3, this.rangeOf('light', b.lv) + this.lensLightBonus(b) - this.lightDimOf(b)), (i) => { this.lit[i] = 1; });
    const eyes = this.buildings.filter((b) => b.type === 'lookout' && b.built);
    for (const b of this.buildings) if (this.isTower(b.type)) b.eye = eyes.some((o) => Math.hypot(o.x + 0.5 - b.x - b.w / 2, o.y + 0.5 - b.y - b.h / 2) <= this.reachOf(o)); // gözcünün baktığı kuleler
    const c = this.center;
    if (c) this.eachTile(c.x + 1, c.y + 1, 3 + c.lv, (i) => { this.lit[i] = 1; }); // köy ateşi
    for (const b of this.buildings) if (b.type === 'outpost' && b.built && !this.buildingCorrupted(b)) this.eachTile(b.x + 1, b.y + 1, OUTPOST.hearthLight + (b.lv ?? 1) - 1, (i) => { this.lit[i] = 1; });
    this.lightDevices(); this.refreshGlow(); this.glowDevices(); this.shineLamps(); this.refreshOptics();
  }

  // Köylü yürüme maliyeti. Şantiyeler, tarlalar ve kapılar geçilebilir.
  walkCost = (i) => {
    const b = this.bmap[i] && this.byId.get(this.bmap[i]);
    if (this.terrain[i] >= STONE) return b && b.built && this.isSpan(b.type) ? (b.type === 'deck' ? 0.5 : 1) : this.ford[i] ? (this.rig[i] === RIG.stones ? RIGS[1].pace : RIVER.ford) : this.ice?.[i] ? ICE.pace : Infinity;
    if (b && b.built && b.type !== 'farm' && b.type !== 'garden' && b.type !== 'gate' && b.type !== 'passage' && b.type !== 'tunnel' && !this.isSoft(b.type)) return Infinity;
    if (this.lair[i]) return 9;
    if (this.road[i] === 2) return STREET.cost; if (this.road[i] || (b?.built && b.type === 'passage')) return 0.5;
    if (this.hill[i] === 2) return HILL.ramp;
    if (this.rig[i] === RIG.gravel && !this.corrupt[i]) return RIGS[2].pace;
    return (this.terrain[i] === FOREST ? 1.5 : TRAIL.pace[this.trailOf(i)]) * (this.corrupt[i] ? 1.6 : 1);
  };
  // Düşman için binalar geçilmez değil, "kırması zaman alan" karedir.
  siegeCost = (i) => {
    const b = this.bmap[i] && this.byId.get(this.bmap[i]);
    if (this.terrain[i] >= STONE) return b?.built && b.type === 'deck' ? 0.7 : this.ford[i] ? RIVER.ford : this.ice?.[i] ? ICE.siege : !b?.built ? Infinity : b.type === 'bridge' ? 1 : b.type === 'dam' ? 3 + b.hp / 20 : Infinity;
    if (b?.type === 'moat' && b.built) return b.wetMoat ? HEARTHCRAFT.wetMoatCost : MOAT.cost;
    if (b && !this.isSoft(b.type)) return 3 + b.hp / 20; // düşman tuzağı bilmez
    if (this.hill[i] === 2) return HILL.ramp;
    if (this.road[i]) return 0.7;
    return this.terrain[i] === FOREST ? 1.6 : 1;
  };
  /** Yürünebilir kareleri bağlantılı bölgelere ayırır; ulaşılamaz hedef için yol aranmaz. */
  getRegions() {
    if (this.regions) return this.regions;
    const label = new Uint16Array(N * N), size = [0], stack = [], open = new Uint8Array(N * N); for (let i = 0; i < N * N; i++) open[i] = this.terrain[i] < STONE && !this.bmap[i] ? 1 : this.walkCost(i) < Infinity ? 1 : 0;
    if (isWide()) { const g = this.patchRegions(open); if (g) return (this.regions = g); }
    for (let s = 0; s < N * N; s++) {
      if (label[s] || !open[s]) continue;
      const id = size.length;
      let n = 0;
      label[s] = id; stack.push(s);
      while (stack.length) {
        const i = stack.pop(), x = i % N, y = (i / N) | 0;
        n++;
        for (let d = 0; d < 4; d++) {
          const nx = x + DIRS[d][0], ny = y + DIRS[d][1], j = at(nx, ny);
          if (inside(nx, ny) && !label[j] && open[j]) { label[j] = id; stack.push(j); }
        }
      }
      size.push(n);
    }
    this.joinRegions(label, size);
    this.lastRegions = { label, size, open, tubes: [...this.tubes].join() }; return (this.regions = { label, size });
  }
  /** Geniş haritada son bölgeleri yalnız değişen yerde düzeltir. Bölge bölünmüş ya da birleşmiş olabilirse null: baştan hesaplanır. */
  patchRegions(open) {
    const g = this.lastRegions; if (g?.open.length !== N * N || g.tubes !== [...this.tubes].join()) return null;
    const was = g.open, diff = []; let x0 = N, y0 = N, x1 = -1, y1 = -1;
    for (let i = 0; i < N * N; i++) if (open[i] !== was[i]) { const x = i % N, y = (i / N) | 0; diff.push(i); if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
    if (diff.length) {
      if (x1 - x0 > 90 || y1 - y0 > 90 || !stillJoined(x0 - 7, y0 - 7, x1 + 7, y1 + 7, (i) => was[i], (i) => open[i])) return null;
      const { label, size } = g; for (const i of diff) if (!open[i]) { size[label[i]]--; label[i] = 0; }
      let rest = diff.filter((i) => open[i]);
      while (rest.length) {
        const left = []; for (const i of rest) { let id = 0; for (let d = 0; d < 4; d++) { const x = (i % N) + DIRS[d][0], y = ((i / N) | 0) + DIRS[d][1]; if (inside(x, y) && label[at(x, y)]) { const q = label[at(x, y)]; if (id && id !== q) return (this.lastRegions = null); id = q; } } if (id) { label[i] = id; size[id]++; } else left.push(i); }
        if (left.length === rest.length) return (this.lastRegions = null); rest = left;
      }
      g.open = open;
    }
    return { label: g.label, size: g.size };
  }
  /** Bu araziye (orman, taş) değen yürünebilir bölgelerin kümesi. */
  regionTouches(want) {
    const g = this.getRegions();
    if (g[want]) return g[want];
    if (isWide()) { // bir kez değdiği bilinen bölge için harita yeniden taranmaz
      const known = ((this.lastRegions.touch ??= {})[want] ??= new Set()), all = () => this.scanTouches(want, g); let full = null;
      return (g[want] = { has: (id) => { if (known.has(id)) return true; for (const q of (full ??= all())) known.add(q); return full.has(id); } });
    }
    return (g[want] = this.scanTouches(want, g));
  }
  scanTouches(want, g) {
    const set = new Set();
    for (let i = 0; i < N * N; i++) if (this.terrain[i] === want) {
      const x = i % N, y = (i / N) | 0;
      for (let ty = Math.max(0, y - 1); ty <= Math.min(N - 1, y + 1); ty++) for (let tx = Math.max(0, x - 1); tx <= Math.min(N - 1, x + 1); tx++) if (g.label[at(tx, ty)]) set.add(g.label[at(tx, ty)]);
    }
    return set;
  }
  canReach(v, r) {
    const { label } = this.getRegions(), id = label[tileOf(v)];
    if (!id) return true; // geçilmez karede duruyor: kararı yol bulmaya bırak
    for (let y = Math.max(0, r.y - 1); y <= Math.min(N - 1, r.y + r.h); y++)
      for (let x = Math.max(0, r.x - 1); x <= Math.min(N - 1, r.x + r.w); x++) if (label[at(x, y)] === id) return true;
    return false;
  }
  /** Binaların arasında küçük bir cepte kalan köylüyü köy ateşinin yanına çıkarır. */
  freeTrapped(v) {
    const { label, size } = this.getRegions(), id = label[tileOf(v)];
    if (id && size[id] < 40 && !this.canReach(v, this.center)) this.moveOut(v, this.center);
  }
  /** Büyük haritada akış alanı çekirdeklerin biraz ötesine dek hesaplanır; bir çekirdek dışarıda kalırsa bütün haritaya bakılır. */
  siegeField(t, cost) {
    if (N <= 384) return flowField(t, cost); let r = sizeOf(N).ring; const c = N / 2;
    if (this.moved) { // göçen köyde alan, köyü ve ona saldıran en yakın çekirdekleri kapsar
      const near = this.warCores(), xs = [this.hx, ...near.map((k) => k.x)], ys = [this.hy, ...near.map((k) => k.y)], f = flowField(t, cost, { x0: Math.max(0, Math.min(...xs) - 50), y0: Math.max(0, Math.min(...ys) - 50), x1: Math.min(N - 1, Math.max(...xs) + 50), y1: Math.min(N - 1, Math.max(...ys) + 50) });
      return near.every((k) => { let ok = false; this.eachTile(k.x, k.y, 2.5, (i) => { ok ||= f[i] < Infinity; }); return ok; }) ? f : flowField(t, cost);
    }
    for (const k of this.cores) r = Math.max(r, Math.abs(k.x - c), Math.abs(k.y - c)); r = Math.ceil(r) + 45;
    const f = flowField(t, cost, { x0: Math.max(0, c - r), y0: Math.max(0, c - r), x1: Math.min(N - 1, c + r), y1: Math.min(N - 1, c + r) });
    return this.cores.every((k) => { let ok = k.hp <= 0; this.eachTile(k.x, k.y, 2.5, (i) => { ok ||= f[i] < Infinity; }); return ok; }) ? f : flowField(t, cost);
  }
  getField() {
    if (!this.field) {
      const c = this.center, t = [];
      for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) t.push(at(x, y));
      this.field = this.siegeField(t, this.siegeCost);
    }
    return this.field;
  }
  /** Kazıcıların akış alanı: duvar ve kapı yokmuş gibi. */
  getDigField() {
    const base = this.getField();
    if (this.digBase !== base) {
      const c = this.center, t = [], under = (i) => { const k = this.byId.get(this.bmap[i])?.type; return k === 'gate' || this.isWall(k); };
      for (let y = c.y; y < c.y + c.h; y++) for (let x = c.x; x < c.x + c.w; x++) t.push(at(x, y));
      this.dig = this.siegeField(t, (i) => (under(i) ? 1.5 : this.moatDigCost(i))); this.digBase = base;
    }
    return this.dig;
  }

  // ---------- inşa ----------
  /** Kare dolu mu? Sur, var olan duvarın yerini alabilir. */
  /** 30 kareden geniş suları işaretler; iskele yalnızca buralara kurulur. */
  mapWater() {
    this.open = new Uint8Array(N * N); this.traceRiver();
    const seen = new Uint8Array(N * N);
    for (let i = 0; i < N * N; i++) if (this.stream[i]) seen[i] = 1; // nehre ve göletine iskele kurulmaz
    for (const b of this.buildings) for (const [i] of b.flood ?? []) seen[i] = 1;
    for (let s = 0; s < N * N; s++) {
      if (seen[s] || this.terrain[s] !== WATER) continue;
      const body = [s]; seen[s] = 1;
      for (let q = 0; q < body.length; q++) for (const [dx, dy] of DIRS) {
        const x = (body[q] % N) + dx, y = ((body[q] / N) | 0) + dy, j = at(x, y);
        if (inside(x, y) && !seen[j] && this.terrain[j] === WATER) { seen[j] = 1; body.push(j); }
      }
      if (body.length >= 30) for (const i of body) this.open[i] = 1;
    }
    this.wetland();
  }
  /** Bina zemine uygun mu? Uygunsa null, değilse nedeni. Orman ve kaya burada sorun sayılmaz. */
  isWater(x, y) { return inside(x, y) && this.terrain[at(x, y)] === WATER; }
  waterIssue(d, x, y) {
    if (this.homeland?.size) for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) if (this.homeland.has(at(tx, ty))) return 'Burası komşu halkın yurdu';
    const land = this.landIssue(d, x, y) ?? this.goodsIssue(d, x, y) ?? this.machineIssue(d, x, y); if (land) return land;
    if (d.deck) return this.deckIssue(x, y);
    if (d.span) return this.riverIssue(d, x, y);
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) {
      if (!d.shore && this.terrain[at(tx, ty)] === WATER) return 'Suya kurulamaz';
      if (d.shore && !this.open[at(tx, ty)]) return 'Geniş suyun üstüne, kıyıya bitişik kurulur';
    }
    if (d.bank) return this.riverIssue(d, x, y);
    if (d.wet && !this.nearWater(d, x, y)) return 'Suya en çok 3 kare uzağa kurulur';
    if (!d.shore) return null;
    const c = this.center, { label } = this.getRegions(), home = new Set();
    for (let ty = c.y - 1; ty <= c.y + c.h; ty++) for (let tx = c.x - 1; tx <= c.x + c.w; tx++) home.add(label[at(tx, ty)]);
    home.delete(0);
    for (let k = 0; k < d.w; k++) for (const [tx, ty] of [[x + k, y - 1], [x + k, y + d.h], [x - 1, y + k], [x + d.w, y + k]])
      if (inside(tx, ty) && home.has(label[at(tx, ty)])) return null;
    return 'Köyden yürünebilen bir kıyıya bitişik olmalı';
  }
  taken(type, i, mat) {
    if (isWay(type) && this.road[i] >= (type === 'avenue' ? 2 : 1)) return true;
    if (BUILDINGS[type].ditch) return !!this.bmap[i] || !!this.road[i] || this.hill[i] === 2 || this.ditch[i] === BUILDINGS[type].ditch;
    if (BUILDINGS[type].bloom) return !!this.bmap[i] || !!this.road[i] || !!this.reed[i] || this.hill[i] === 2 || this.bloom[i] === BUILDINGS[type].bloom;
    const b = this.bmap[i] && this.byId.get(this.bmap[i]);
    return !!b && !(type === 'passage' && this.yields(b)) && !(b.type === 'wall' && (type === 'rampart' || (type === 'wall' && mat && b.built && matOf(b) !== mat))); // duvarın üstüne sur ya da başka malzeme çizilir
  }
  canPlace(type, x, y, mat) {
    const d = BUILDINGS[type];
    if (this.over) return { ok: false, reason: 'Oyun bitti' };
    if (d.age > this.age) return { ok: false, reason: `${AGES[d.age].name} ile açılır` };
    const gate = this.techGate(d); if (gate) return { ok: false, reason: gate };
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) {
      if (!inside(tx, ty)) return { ok: false, reason: 'Harita dışı' };
      const i = at(tx, ty);
      if (!d.shore && !d.deck && this.terrain[i] === STONE) return { ok: false, reason: 'Kayalık' };
      if ((isWay(type) || d.bloom || d.ditch) && this.terrain[i] === FOREST) return { ok: false, reason: 'Önce ağaçlar kesilmeli' };
      if (this.corrupt[i]) return { ok: false, reason: 'Toprak bozulmuş, önce arındır' };
      if (this.rails[i] && type !== 'gate') return { ok: false, reason: 'Buradan ray geçiyor' };
      if (this.taken(type, i, mat)) return { ok: false, reason: 'Dolu' };
    }
    const odd = type === 'device' && this.deviceIssue(mat, !!this.planAt(x, y)); if (odd) return { ok: false, reason: odd };
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) if (this.lair[at(tx, ty)]) return { ok: false, reason: 'Yaratıklar çok yakın, önce kalıntıyı temizle' };
    const wet = this.waterIssue(d, x, y);
    if (wet) return { ok: false, reason: wet };
    if (this.ruins.some((r) => x < r.x + r.w && x + d.w > r.x && y < r.y + r.h && y + d.h > r.y)) return { ok: false, reason: 'Kalıntı var, önce keşfet' };
    for (const [r, n] of Object.entries(costOf(type, mat))) if (this.res[r] < n) return { ok: false, reason: 'Kaynak yetersiz', poor: true };
    return this.seals(type, x, y) ? { ok: false, reason: 'Burası köyün yolunu kapatır, geçecek yer bırak' } : { ok: true };
  }
  /** Şantiyenin altında kalan ilk ağaçlı kare; yoksa -1. */
  treeUnder(b) {
    if (BUILDINGS[b.type].shore) return -1;
    for (let y = b.y; y < b.y + b.h; y++) for (let x = b.x; x < b.x + b.w; x++) if (this.terrain[at(x, y)] === FOREST) return at(x, y);
    return -1;
  }
  /** İnşaatçı şantiyedeki ağacı keser. Ağaç miktarı tam sayıdır, kesir binada birikir. */
  clearTree(b, i, work) {
    b.cut = (b.cut ?? 0) + (work / GATHER.wood.workTime) * GATHER.wood.yield * CLEAR.speed;
    const n = Math.min(this.amount[i], Math.floor(b.cut));
    b.cut -= n; this.amount[i] -= n; this.gain('wood', n * CLEAR.keep);
    if (!this.amount[i]) { this.terrain[i] = GRASS; this.unfavor(i); this.treeGone(); }
  }
  /** Ağaçlı kareden zaten geçilir: geniş haritada yollar baştan hesaplanmaz. */
  treeGone() { if (!isWide()) { this.field = null; this.regions = null; } this.unreachable.clear(); }
  place(type, x, y, mat) {
    const r = this.canPlace(type, x, y, mat);
    if (!r.ok) return r;
    for (const [k, n] of Object.entries(costOf(type, mat))) this.res[k] -= n;
    this.dropPlans(type, x, y);
    if (this.buildingAt(x, y)) this.demolish(x, y); // surun yerini aldığı duvar, geçidin yerini aldığı küçük bina
    if (isWay(type)) { this.road[at(x, y)] = type === 'avenue' ? 2 : 1; if (type === 'avenue') this.city.avenue = true; this.bloom[at(x, y)] = 0; this.rig[at(x, y)] = 0; if (this.ditch[at(x, y)]) this.fillDitch(at(x, y)); this.field = null; return r; }
    if (BUILDINGS[type].ditch) { this.digDitch(type, x, y); return r; }
    if (BUILDINGS[type].bloom) { this.plant(type, x, y); return r; }
    r.building = this.addBuilding(type, x, y, false, mat); this.order(r.building, costOf(type, mat));
    return r;
  }
  addBuilding(type, x, y, built, mat) {
    const d = BUILDINGS[type];
    const b = { id: this.nextId++, type, x, y, w: d.w, h: d.h, hp: built ? this.hpOf(type, 1, mat) : 10, maxHp: this.hpOf(type, 1, mat), built, progress: built ? 1 : 0, cool: 0, lv: 1 };
    if (matOf({ type, mat })) b.mat = matOf({ type, mat }); else if (type === 'device') b.mat = mat;
    if (d.guards) { b.want = d.guards; b.post = null; }
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) { this.road[at(tx, ty)] = this.bloom[at(tx, ty)] = this.tread[at(tx, ty)] = this.rig[at(tx, ty)] = 0; if (this.ditch[at(tx, ty)]) this.fillDitch(at(tx, ty)); }
    if (type === 'farm') b.grain = this.pickGrain(b);
    this.buildings.push(b);
    this.reindex();
    return b;
  }
  // ---------- planlama ----------
  planAt(x, y) { return this.plans.find((p) => x >= p.x && x < p.x + p.w && y >= p.y && y < p.y + p.h); }
  /** Ağaçlı, kayalık ya da bozuk toprağa da plan yapılabilir; önce temizlenmesi beklenir. */
  canPlan(type, x, y, mat) {
    const d = BUILDINGS[type], no = (reason) => ({ ok: false, reason });
    if (this.over) return no('Oyun bitti');
    if (d.age > this.age) return no(`${AGES[d.age].name} ile açılır`);
    if (this.techGate(d)) return no(this.techGate(d));
    if (this.plans.length >= PLAN.max) return no('Plan listesi dolu');
    for (let ty = y; ty < y + d.h; ty++) for (let tx = x; tx < x + d.w; tx++) {
      if (!inside(tx, ty)) return no('Harita dışı');
      const i = at(tx, ty);
      if (this.taken(type, i, mat)) return no('Dolu');
      if (this.planAt(tx, ty)) return no('Burada zaten plan var');
      if (this.rails[i] && type !== 'gate') return no('Buradan ray geçiyor');
    }
    const odd = type === 'device' && this.deviceIssue(mat); if (odd) return no(odd);
    const wet = this.waterIssue(d, x, y);
    if (wet) return no(wet);
    if (this.ruins.some((r) => x < r.x + r.w && x + d.w > r.x && y < r.y + r.h && y + d.h > r.y)) return no('Kalıntı var, önce keşfet');
    return { ok: true };
  }
  plan(type, x, y, mat) {
    const c = this.canPlan(type, x, y, mat);
    if (!c.ok) return c;
    const d = BUILDINGS[type];
    c.plan = { id: this.nextId++, type, x, y, w: d.w, h: d.h, ...(mat ? { mat } : {}) };
    this.plans.push(c.plan); this.markPlans();
    return c;
  }
  removePlan(p) { this.plans = this.plans.filter((q) => q !== p); this.markPlans(); }
  hastenPlan(p) { this.plans = [p, ...this.plans.filter((q) => q !== p)]; }
  clearPlans() { this.plans = []; this.markPlans(); }
  /** Yeni yapının altında kalan planları siler. Yol yalnızca yol planının yerini alır. */
  dropPlans(type, x, y) {
    if (!this.plans.length) return;
    const d = BUILDINGS[type];
    this.plans = this.plans.filter((p) => ((isWay(type) || BUILDINGS[type].bloom || BUILDINGS[type].ditch) && p.type !== type) || x >= p.x + p.w || x + d.w <= p.x || y >= p.y + p.h || y + d.h <= p.y);
    this.markPlans();
  }
  markPlans() {
    this.planTiles = new Set();
    for (const p of this.plans) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) this.planTiles.add(at(x, y));
  }
  /** Sıradaki planı kurar. Yeri hazır olmayanlar atlanır; malzeme yetmiyorsa sıra bozulmadan beklenir.
   *  İşlenmiş malzeme bekleyen plan ham malzemeyle kurulanları durdurmaz, yoksa atölyenin planı da kilitlenirdi. */
  runPlans() {
    if (this.phase !== 'day') return;
    let waiting = false;
    for (const p of [...this.plans]) {
      const cost = costOf(p.type, p.mat), fine = REFINED.some((k) => cost[k]);
      if (fine && waiting) continue;
      const c = this.canPlace(p.type, p.x, p.y, p.mat);
      if (c.ok) { const b = this.place(p.type, p.x, p.y, p.mat).building; if (b && p.lv > 1) { b.lv = b.kept = p.lv; b.maxHp = this.hpOf(b.type, b.lv, b.mat); if (b.want) b.want += p.lv - 1; } } // temeli duran bina eski seviyesinde kalkar
      else if (c.poor) { if (RAW.some((k) => this.res[k] < cost[k])) return; waiting = true; }
    }
  }
  /** Son gece yıkılanları yeniden plana ekler. */
  /** Gece yıkılanları seviyesiyle birlikte yeniden plana alır. walls: yalnız duvar, sur, kapı, tuzak ve hendek. */
  planRuined(walls = false) {
    let n = 0; const rest = [];
    for (const r of this.report?.ruined ?? []) {
      if (walls && !this.isBarrier(r.type) && !this.isSoft(r.type)) { rest.push(r); continue; }
      const c = this.plan(r.type, r.x, r.y, r.mat);
      if (c.ok) { n++; if (r.lv > 1) c.plan.lv = r.lv; }
    }
    if (this.report) this.report.ruined = rest;
    return n;
  }
  /** Bu binalardan yükselebilenler; duvarda bitişik olanlar, ötekilerde aynı tür. */
  kinsOf(b) {
    if (!this.isBarrier(b.type)) return this.buildings.filter((o) => o.type === b.type && this.canRaise(o));
    const seen = new Set([b]), list = [b];
    for (const o of list) for (const [dx, dy] of DIRS) { const q = this.buildingAt(o.x + dx, o.y + dy); if (q && this.isBarrier(q.type) && !seen.has(q)) { seen.add(q); list.push(q); } }
    return list.filter((o) => this.canRaise(o));
  }
  canRaise(b) { return b.built && !!BUILDINGS[b.type].up && b.up === undefined && b.lv < this.topLevel(b) && !(b.type === 'center' && HEARTH.age[b.lv + 1] > this.age) && !this.lifts.includes(b.id); }
  raiseCost(list) { const c = {}; for (const b of list) for (const [k, n] of Object.entries(this.upgradeCost(b))) c[k] = (c[k] ?? 0) + n; return c; }
  /** Toplu yükseltme: malzemesi yetenler hemen başlar, kalanlar sıraya girer. */
  raiseMany(list) {
    list = list.filter((b) => this.canRaise(b)).sort((p, q) => p.lv - q.lv);
    this.lifts.push(...list.map((b) => b.id));
    this.runLifts();
    const queued = list.filter((b) => this.lifts.includes(b.id)).length;
    return { started: list.length - queued, queued };
  }
  runLifts() {
    const short = new Set(); // öndekinin beklediği malzemeyi arkadaki kapmasın
    this.lifts = this.lifts.filter((id) => {
      const b = this.byId.get(id);
      if (!b || b.lv >= LEVELS.max) return false;
      if (b.up !== undefined) return true;
      const cost = Object.entries(this.upgradeCost(b)), lack = cost.filter(([k, n]) => this.res[k] < n);
      if (!lack.length && !cost.some(([k]) => short.has(k)) && this.upgrade(b).ok) return false;
      for (const [k] of lack) short.add(k);
      return true;
    });
  }

  // ---------- harita katmanları ----------
  /** Her kare için -1..1 değer. Yalnızca gösterim içindir, oyunu etkilemez. */
  layer(id) {
    const out = new Float32Array(N * N);
    if (id === 'defence' || id === 'threat') for (const b of this.buildings) if (b.built && BUILDINGS[b.type].damage) {
      const dps = this.damageOf(b.type, b.lv) / BUILDINGS[b.type].cooldown / 60;
      this.eachTile(b.x + b.w / 2 - 0.5, b.y + b.h / 2 - 0.5, this.reachOf(b), (i) => { out[i] = Math.min(1, out[i] + dps); });
    }
    if (id === 'worth') return this.worthMap();
    if (id === 'damp') for (let i = 0; i < N * N; i++) out[i] = this.damp[i] / RIVER.reach;
    if (id === 'threat') {
      const heat = new Float32Array(N * N), fields = [this.getField()];
      if (this.forecast?.list.includes('burrower')) fields.push(this.getDigField());
      const starts = this.cores.filter((c) => c.hp > 0 && this.forecast?.from.includes(c.id)), land = this.forecast?.landing ?? -1;
      if (land >= 0) starts.push({ x: land % N, y: (land / N) | 0 });
      for (const f of fields) for (const c of starts) for (let turn = 0; turn < 4; turn++) {
        let x = c.x, y = c.y;
        for (let n = 0; n < N * 6 && f[at(x, y)] > 0; n++) { // düşman gibi alanda aşağı in
          this.eachTile(x, y, 1.5, (i) => { heat[i] = 1; });
          let best = null, bf = f[at(x, y)];
          for (let k = 0; k < 4; k++) {
            const [dx, dy] = DIRS[(turn + k) % 4], j = at(x + dx, y + dy);
            if (inside(x + dx, y + dy) && f[j] < bf) { bf = f[j]; best = [x + dx, y + dy]; }
          }
          if (!best) break;
          [x, y] = best;
        }
      }
      for (let i = 0; i < N * N; i++) out[i] = !heat[i] ? 0 : out[i] > 0.15 ? 0.8 : -1;
    } else if (id === 'light') for (let i = 0; i < N * N; i++) out[i] = this.corrupt[i] ? -1 : this.lit[i] ? 0.8 : 0;
    else if (id === 'paths') { for (let i = 0; i < N * N; i++) out[i] = this.tread[i] >= TRAIL.at[0] / 2 ? this.tread[i] / TRAIL.most : 0; for (const b of this.passSpots()) out[at(b.x, b.y)] = -1; }
    else if (id === 'power') { for (const g of this.grids) for (const b of g.nodes) { const r = b.type === 'pole' ? GRID.reach : 0; for (let y = Math.max(0, b.y - r); y < Math.min(N, b.y + b.h + r); y++) for (let x = Math.max(0, b.x - r); x < Math.min(N, b.x + b.w + r); x++) if (rectDist(x, y, b) <= r) out[at(x, y)] = g.need && g.got < g.need * 0.95 ? -0.7 : 0.6; } }
    else if (id === 'tracks') return this.tracksLayer();
    else if (id === 'air') return this.airLayer();
    else if (id === 'heat') return this.heatLayer();
    else if (id === 'soil') return this.soilLayer();
    else if (id === 'optics') return this.opticsLayer();
    else if (id === 'battle') return this.battleLayer();
    else if (id === 'haul') {
      const depots = this.buildings.filter((b) => b.built && BUILDINGS[b.type].depot);
      for (const b of depots) for (let y = Math.max(0, b.y - 12); y < Math.min(N, b.y + b.h + 12); y++) for (let x = Math.max(0, b.x - 12); x < Math.min(N, b.x + b.w + 12); x++) if (this.terrain[at(x, y)] !== WATER) out[at(x, y)] = Math.max(out[at(x, y)], 1 - rectDist(x, y, b) / 12);
    }
    return out;
  }

  finish(b) {
    b.built = true; b.progress = 1; this.tallyDeed('build', this.siteWeight(b)); this.wonderMap = null; delete b.first; delete b.lack; this.noteBuilt(b); if (b.type === 'tunnel') this.linkTunnel(b);
    if (b.type === 'light') this.deed('light', 1, this.villagers.find((v) => v.job?.id === b.id));
    if (b.type === 'lighthouse') this.reveal(b.x + 1, b.y + 1, SEA.fogReach);
    if (b.type === 'pen') { const n = (t) => this.wild.filter((a) => a.type === t && !a.dead).length - (this.buildings.some((q) => q !== b && q.type === 'pen' && q.animal === t) ? 100 : 0); this.bringHerd(b, Object.keys(ANIMALS).sort((p, q) => n(q) - n(p))[0]); } // köyde olmayan, çevrede en çok bulunan tür
    this.reindex();
    for (const v of this.villagers) if (!v.inside && this.walkCost(tileOf(v)) === Infinity) this.moveOut(v, b);
    this.emit({ type: 'built', x: b.x + b.w / 2, y: b.y + b.h / 2 });
  }
  demolish(x, y) {
    const b = this.buildingAt(x, y);
    if (b) {
      if (b.type === 'center') return false;
      const share = b.built ? 0.5 * (b.hp / b.maxHp) : 1;
      const paid = { ...costOf(b.type, matOf(b) ?? b.mat) };
      for (let lv = (b.kept ?? 1) + 1; lv <= b.lv; lv++) for (const [k, n] of Object.entries(this.levelCost(b.type, lv, matOf(b)))) paid[k] = (paid[k] ?? 0) + n;
      for (const [k, n] of Object.entries(paid)) this.gain(k, Math.floor(n * share));
      if (b.up !== undefined) for (const [k, n] of Object.entries(b.to ? this.convertCost(b, b.to) : this.upgradeCost(b))) this.gain(k, n); // süren yükseltme tam geri gelir
      while (b.herd) this.slaughter(b);
      this.removeBuilding(b);
      return true;
    }
    const plan = this.planAt(x, y);
    if (plan) { this.removePlan(plan); return true; }
    if (inside(x, y) && this.road[at(x, y)]) { this.road[at(x, y)] = 0; this.field = null; return true; }
    if (inside(x, y) && this.ditch[at(x, y)]) { this.fillDitch(at(x, y)); return true; }
    if (inside(x, y) && this.bloom[at(x, y)]) { this.bloom[at(x, y)] = 0; return true; }
    return false;
  }
  removeBuilding(b) {
    this.wonderMap = null; if (b.type === 'stop') this.cutLines(b);
    this.buildings.splice(this.buildings.indexOf(b), 1);
    if (b.flood) this.drainBank(b);
    this.reindex();
    if (this.isSpan(b.type)) this.freeSwimmers(b);
    for (const v of this.villagers) {
      if (v.inside === b.id) { v.inside = 0; this.moveOut(v, b); }
      if (v.job?.id === b.id) this.dropJob(v);
      if (v.guard === b.id) this.setGuard(v, 0);
    }
  }
  hurtBuilding(b, dmg) {
    if ((this.move || this.fallen) && b.type === 'center') return; // göç yolundayken ateşi öncüler saklar
    if (this.phase === 'night') { this.markBreach(b); this.recordBattleBreach(b); }
    b.hp -= dmg * (this.wards.length ? this.wardAt(b) : 1) * this.runeShieldAt(b) * this.ironwillFx(b) * this.ethosWallArmorFx(b) * this.undertradeWallFx(b) * this.charterWallFx(b) * this.wallIntegrityFx(b) * this.biomeArmorFx(b) * this.potionWallFx();
    if (!(b.hit > 0)) this.emit({ type: 'bash', x: b.x + b.w / 2, y: b.y + b.h / 2, stone: b.type !== 'farm' && b.type !== 'house' });
    b.hit = 0.3;
    if (b.hp > 0) return;
    if (b.type === 'center' && this.phoenix(b)) return;
    if (b.type === 'dam' && b.level > DAM.ebb) this.surge(b, b.level); // yıkılan baraj selini boşaltır
    if (b.herd) this.say(`Ağıl yıkıldı, ${b.herd} ${ANIMALS[b.animal].name.toLocaleLowerCase('tr')} telef oldu.`, 'critical', b.x + 1, b.y + 1);
    this.emit({ type: 'collapse', x: b.x + b.w / 2, y: b.y + b.h / 2, size: b.w });
    this.stats.destroyed.push(BUILDINGS[b.type].name);
    if (b.type !== 'center') (this.stats.ruined ??= []).push({ type: b.type, x: b.x, y: b.y, mat: b.mat, lv: b.lv });
    if (!this.isWall(b.type)) {
      this.mood(-3);
      this.say(`${BUILDINGS[b.type].name} yıkıldı.`, b.type === 'center' ? 'critical' : 'warning', b.x, b.y);
    }
    if (b.type === 'center') {
      b.hp = 0; if (this.callRefuge()) return;
      this.end(false, 'Köy ateşi söndü.');
      return;
    }
    const prevLit = b.type === 'sunmirror' ? this.buildings.filter((q) => q.type === 'sunmirror' && q.id !== b.id && q.mirrorLit).map((q) => q.id) : null;
    if (b.type === 'outpost') this.onOutpostLost(b);
    if (b.type === 'decoy') this.onDecoyBreak(b);
    this.onBellBreach();
    this.onInsuredLoss(b);
    this.removeBuilding(b); if (prevLit) this.noteMirrorBreak(b, prevLit); if (b.type === 'reactor' && b.built) this.burst(b);
  }
  gain(r, n) {
    const v = this.res[r] ?? 0; this.res[r] = r === 'gold' ? Math.max(0, v + n) : Math.max(0, Math.min(Math.max(this.cap, v), v + n));
    if (this.phase === 'night' && this.stats) { const t = (this.stats.night ??= {}); t[r] = (t[r] ?? 0) + this.res[r] - v; } // sabah raporu için
  }
  mood(d) { this.morale = Math.max(0, Math.min(100, this.morale + d)); }
  end(won, text) {
    if (this.over) return;
    this.over = { won, text, day: this.day };
  }

  // ---------- büyü ----------
  cast(id, x, y) {
    const s = this.spellOf(id);
    if (this.over || this.res.mana < s.mana) return false;
    if (!(this.knows('echo') && (this.tech.echo = (this.tech.echo ?? 0) + 1) % LORE.echo === 0)) this.res.mana -= s.mana;
    const near = (u) => Math.hypot(u.x - x, u.y - y) <= s.radius;
    const power = s.power * this.boon('starlight');
    if (id === 'lightning') {
      for (const e of this.enemies) if (near(e)) e.hp -= power;
      for (const c of [...this.cysts]) if (near({ x: c.x + 0.5, y: c.y + 0.5 })) this.hurtCyst(c, power);
      for (const g of [...(this.ghosts ?? [])]) if (near(g)) this.hurtGhost(g, power);
      if (this.naval?.leviathan?.hp > 0 && near(this.naval.leviathan)) this.hurtLeviathan(power);
      if (this.warcamp && near({ x: this.warcamp.x + 0.5, y: this.warcamp.y + 0.5 })) this.hurtWarcamp(power);
      if (this.citadelBoss && near({ x: this.citadelBoss.x + 0.5, y: this.citadelBoss.y + 0.5 })) this.hurtCitadel(power);
      this.spellCombo(id, x, y, { ...s, power });
      this.reapEnemies();
    } else if (id === 'mend') {
      for (const v of this.villagers) if (near(v)) v.hp = this.maxHp(v);
      for (const b of this.buildings) if (b.built && rectDist(Math.floor(x), Math.floor(y), b) <= s.radius) b.hp = Math.min(b.maxHp, b.hp + power);
      this.spellCombo(id, x, y, { ...s, power });
    } else {
      this.eachTile(x - 0.5, y - 0.5, s.radius, (i) => { this.corrupt[i] = 0; this.taint[i] = 0; });
      for (const c of [...this.cysts]) if (near({ x: c.x + 0.5, y: c.y + 0.5 })) this.hurtCyst(c, TAINT.cystHp);
      if (this.citadelBoss && near({ x: this.citadelBoss.x + 0.5, y: this.citadelBoss.y + 0.5 })) this.hurtCitadel(40, null, true);
      this.spellCombo(id, x, y, { ...s, power });
    }
    this.emit({ type: id, x, y, radius: s.radius });
    this.deed('spell', 1);
    return true;
  }

  // ---------- bekçiler ----------
  maxHp(v) { return (v.guard ? (this.guardHp / this.gearFx(null, 'hp')) * this.gearFx(v, 'hp') : VILLAGER.hp) * this.kinshipHpFx(v) * (1 + HEREDITY.step * gene(v, 'tough')) * (this.knows('medic') ? TECH_FX.folkHp : 1) * (1 + this.loreFx('life')) * (this.isChild(v) ? FAMILY.kidHp : 1); }
  guardsOf(b) { return this.villagers.filter((v) => v.guard === b.id); }
  setGuard(v, id) { // can oranı korunur
    const k = v.hp / this.maxHp(v);
    v.guard = id; v.rest = false;
    v.hp = k * this.maxHp(v);
    v.path = null; v.goal = null;
  }
  /** Kışlaların istediği sayıda bekçi tutar; köyün en az yarısı sivil kalır. */
  musterGuards() {
    const adults = this.adults;
    let total = adults.reduce((s, v) => s + (v.guard ? 1 : 0), 0);
    for (const b of this.buildings) if (b.type === 'barracks' && b.built) {
      const mine = this.guardsOf(b), far = (v) => Math.hypot(v.x - b.x, v.y - b.y) - this.rank(v, 'guard') * 15 - (gene(v, 'brave') + gene(v, 'tough')) * 3 - (shows(v, 'gloom') ? 12 : 0) - this.trait(v, 'guard', 0); // tecrübeliler önce
      while (mine.length > b.want) { this.setGuard(mine.pop(), 0); total--; }
      while (mine.length < b.want && total < Math.floor(adults.length / 2)) {
        const v = adults.filter((o) => !o.guard).reduce((a, o) => (far(o) < far(a) ? o : a));
        this.setGuard(v, b.id); mine.push(v); total++;
      }
    }
  }
  /** Bekçi bir sancağın yakınında mı? */
  rallied(v) { return !!v.guard && this.buildings.some((b) => b.type === 'banner' && b.built && Math.hypot(b.x + 0.5 - v.x, b.y + 0.5 - v.y) <= this.rangeOf('banner', b.lv)); }
  postOf(b) { return b.post ?? { x: b.x + 1, y: b.y + b.h + 0.5 }; }
  setPost(b, x, y) {
    x = Math.floor(x); y = Math.floor(y);
    if (!inside(x, y) || this.walkCost(at(x, y)) === Infinity) return false;
    b.post = { x: x + 0.5, y: y + 0.5 };
    return true;
  }
  onDuty(v) {
    const b = v.guard && this.byId.get(v.guard);
    if (!b || v.rest) return false;
    if (this.phase !== 'day') return true;
    if (v.job?.kind === 'scout') return false;
    const p = this.postOf(b);
    return this.enemies.some((e) => Math.hypot(e.x - p.x, e.y - p.y) <= Math.max(2, GUARD.leash + this.stanceLeashBonus(v)));
  }
  updateGuard(v, dt) {
    const b = this.byId.get(v.guard), p = this.nomads?.watch === v.id ? this.nomads : this.postOf(b); // göçebelerin başında duran bekçi
    if (v.job) this.dropJob(v);
    if (v.wait > 0) { v.wait -= dt; return; }
    if (!v.mount && this.horses.length && !this.threatened(v, 4) && this.saddleUp(v, dt)) return; // önce atına koşar
    if (this.fight(v, p, Math.max(2, GUARD.leash + this.stanceLeashBonus(v)) * (v.mount ? RIDE.leash : 1), dt)) return;
    const slot = this.guardsOf(b).indexOf(v) - 1; // yan yana dursunlar
    if (this.goTo(v, { x: Math.floor(p.x + slot), y: Math.floor(p.y), w: 1, h: 1 }, dt) === 'blocked') { v.wait = 1; this.freeTrapped(v); }
  }
  /** p çevresindeki en yakın düşmana yürür ve vurur. Yapacak dövüş yoksa false. */
  fight(v, p, leash, dt) {
    let foe = null, fd = Infinity;
    if (!(v.hold > this.now)) for (const e of this.enemies) {
      const d = Math.hypot(e.x - v.x, e.y - v.y);
      if (e.hp > 0 && d < fd && Math.hypot(e.x - p.x, e.y - p.y) <= leash) { foe = e; fd = d; }
    }
    if (!foe) return false;
    if (fd <= GUARD.reach) {
      if (v.mount && v.run >= RIDE.run) { this.adaptBreakShield(foe); foe.hp -= RIDE.charge * this.mountFx(v, 'might') * (this.knows('saddlery') ? LORE.charge : 1) * this.boon('hooves') * this.furyOf(v); this.emit({ type: 'charge', x: foe.x, y: foe.y }); } // koşup gelen atlı ilk vuruşta ezer
      v.run = 0;
      v.swing = (v.swing ?? 0) + dt;
      if (v.swing > 0.6) { v.swing = 0; this.emit({ type: 'clash', x: v.x, y: v.y }); }
      if (this.stanceBreaksShield(v)) this.adaptBreakShield(foe);
      foe.hp -= (v.guard ? this.guardHit(v) * this.armedFx(v) * this.stanceDpsFx(v) : SCOUT.dps) * this.kinshipFightFx(v) * (this.rallied(v) ? BANNER.fury : 1) * (v.mount ? RIDE.dps * this.mountFx(v, 'might') : 1) * this.furyOf(v) * (0.7 + this.morale / 200) * (1 + SKILL.perLevel * this.rank(v, 'guard')) * dt;
      if (v.guard) this.torched(v, foe);
      this.train(v, 'guard', dt * SKILL.fightXp);
      v.working = true; v.face = foe.x < v.x ? -1 : 1; v.path = null;
      return true;
    }
    const ox = v.x, oy = v.y; // düşmanı tünelden kovalamaz, yoksa kayanın iki yanı arasında gidip gelirdi
    if (this.goTo(v, { x: Math.floor(foe.x), y: Math.floor(foe.y), w: 1, h: 1 }, dt, null) === 'blocked') v.hold = this.now + 2;
    else if (v.mount) v.run = (v.run ?? 0) + Math.hypot(v.x - ox, v.y - oy); // ulaşamadığını bıraksın
    return true;
  }

  // ---------- aile ve genler ----------
  ageOf(v) { return this.day - v.born; }
  isChild(v) { return this.day - v.born < FAMILY.adult; }
  isElder(v) { return this.day - v.born >= FAMILY.adult + FAMILY.elder; }
  get adults() { return this.villagers.filter((v) => !this.isChild(v)); }
  fullName(v) { return v.clan ? `${v.name} ${v.clan}` : v.name; }
  person(id) { return id ? this.villagers.find((v) => v.id === id) : undefined; }
  mourns(v) { return v.grief >= this.day; }
  get elderFx() { return this.knows('longlife') ? 1 : FAMILY.elderPace; }
  paceOf(v) { return (v.carry?.cart ?? 1) * this.stancePaceFx(v) * this.horseChampFx(v) * this.runePaceAt(v) * this.wheelPace(v) * (v.lift > this.now ? v.liftK : 1) * (1 + this.loreFx('pace') + this.starFx('pace')) * (this.sky === 'blizzard' && !this.hasClimateDome() && !this.snowClearedToday() && !this.road[tileOf(v)] ? SKY.blizzardPace : 1) * this.weatherPaceFx() * (v.mount ? RIDE.pace * this.mountFx(v, 'swift') * this.boon('hooves') * (this.knows('saddlery') ? LORE.saddle : 1) : 1) * (1 + HEREDITY.step * gene(v, 'swift')) * (this.isElder(v) ? this.elderFx : 1) * (this.phase === 'day' && shows(v, 'gloom') ? HEREDITY.gloomDay : 1); }
  /** Bu işe yarayan gen. */
  talent(v, kind) { return kind === 'wood' || kind === 'stone' || kind === 'build' ? gene(v, 'might') : kind === 'lore' ? gene(v, 'wit') : kind === 'herd' ? gene(v, 'swift') : 0; }
  furyOf(v) { return this.wonderMiracleGuardFx() * this.devotionFightFx() * this.memorialGuardFx() * this.potionGuardFx() * this.festNightFx() * this.hornGuardFx() * this.bellGuardFx() * this.feastGuardFx() * this.heroAura(v) * this.dynastyFury(v) * this.heritageWarFx(v) * this.serviceFx('order') * (this.law('reserve') ? LAW_FX.reserve : 1) * this.trait(v, 'fight', 1) * (1 + HEREDITY.step * gene(v, 'brave')) * (this.phase !== 'day' && shows(v, 'gloom') ? HEREDITY.gloomNight : 1) * (this.mourns(v) ? MOURN.rage : 1); }
  /** Dışarıdan gelen köylüye soy, yaş ve gen verir. */
  settle(v) {
    v.genes = newGenes(this.grand);
    v.born = this.day - FAMILY.adult - Math.floor(this.grand() * 5);
    v.clan = CLANS[Math.floor(this.grand() * CLANS.length)];
    v.mate = 0; v.mem = [];
    v.hp *= this.maxHp(v) / (v.guard ? (this.guardHp / this.gearFx(null, 'hp')) * this.gearFx(v, 'hp') : VILLAGER.hp);
    this.enroll(v, []); this.giveTrait(v);
  }
  enroll(v, parents) { this.tree[v.id] = { n: v.name, c: v.clan, p: parents, b: v.born }; }
  /** Kendisi, ana babası, büyük ana babası. */
  forebears(id) {
    const out = new Set([id]);
    for (let g = 0, list = [id]; g < 2; g++) { list = list.flatMap((k) => this.tree[k]?.p ?? []); for (const k of list) out.add(k); }
    return out;
  }
  related(a, b) { const f = this.forebears(a.id); return [...this.forebears(b.id)].some((id) => f.has(id)); }
  /** Yaşayan ya da ölmüş yakınların kimlikleri. */
  kinOf(v) {
    const parents = this.tree[v.id]?.p ?? [], kids = [], siblings = [];
    for (const [k, t] of Object.entries(this.tree)) {
      if (t.p.includes(v.id)) kids.push(Number(k));
      else if (Number(k) !== v.id && t.p.some((p) => parents.includes(p))) siblings.push(Number(k));
    }
    return { parents, kids, siblings, mate: v.mate ? [v.mate] : [] };
  }
  remember(v, text) { (v.mem ??= []).push({ day: this.day, ...untag(text) }); if (v.mem.length > MOURN.memories) v.mem.shift(); }
  /** İki köylü evlenebilir mi? */
  canWed(a, b) {
    const no = (reason) => ({ ok: false, reason });
    if (!a || !b || a === b) return no('İki ayrı köylü seç');
    if (this.isChild(a) || this.isChild(b)) return no('Çocuklar evlenemez');
    if (a.mate || b.mate) return no('Zaten eşi var');
    return this.related(a, b) ? no('Akrabalar') : { ok: true };
  }
  /** Oyuncunun önerisi: ertesi sabah büyük olasılıkla evlenirler. */
  matchmake(a, b) {
    const c = this.canWed(a, b);
    if (!c.ok) return c;
    if (this.wish?.day === this.day) return { ok: false, reason: 'Bugün birilerini zaten yakıştırdın' };
    this.wish = { a: a.id, b: b.id, day: this.day };
    return c;
  }
  wed(a, b) {
    a.mate = b.id; b.mate = a.id;
    this.remember(a, `${this.tag(b)} ile evlendi`); this.remember(b, `${this.tag(a)} ile evlendi`);
    const tree = this.weddingTree();
    if (tree) { this.mood(SIGHTS.elder.joy); this.emit({ type: 'birth', x: tree.x + 0.5, y: tree.y }); }
    this.say(`${this.tag(a, true)} ile ${this.tag(b, true)}${tree ? ` ${tree.name} altında` : ''} evlendi.`, 'good', tree?.x ?? a.x, tree?.y ?? a.y);
  }
  /** Sabah: evlenenler ve doğanlar. */
  families() {
    const born = [], roll = (p) => this.grand() < p, wish = this.wish && [this.person(this.wish.a), this.person(this.wish.b)];
    this.wish = null;
    if (wish && this.canWed(...wish).ok && roll(FAMILY.wish)) this.wed(...wish);
    const single = this.adults.filter((v) => !v.mate && !this.isElder(v));
    for (let n = 1 + Math.floor(single.length / 12); n > 0 && single.length > 1; n--) {
      const a = single.splice(Math.floor(this.grand() * single.length), 1)[0], fit = single.filter((b) => !this.related(a, b));
      if (!fit.length || !roll(FAMILY.court)) continue;
      const b = this.sweetheart(a, fit) ?? fit[Math.floor(this.grand() * fit.length)];
      single.splice(single.indexOf(b), 1); this.wed(a, b);
    }
    if (this.morale < FAMILY.mood || this.meals < this.dinner * FAMILY.meals) return born;
    const pairs = this.villagers.filter((v) => v.mate > v.id && !this.isElder(v) && !(this.day - v.baby < FAMILY.rest)).sort(() => this.grand() - 0.5);
    for (const a of pairs) {
      if (born.length >= FAMILY.births || this.villagers.length >= this.housing) break;
      const b = this.person(a.mate);
      if (b && !this.isElder(b) && roll(FAMILY.birth * (this.knows('midwife') ? LORE.midwife : 1))) born.push(this.birth(a, b));
    }
    return born;
  }
  birth(a, b) {
    const houses = this.buildings.filter((h) => h.type === 'house' && h.built), home = houses[Math.floor(this.grand() * houses.length)] ?? this.center;
    let dark = false;
    this.eachTile(home.x + 0.5, home.y + 0.5, HEREDITY.darkNear, (i) => { if (this.corrupt[i]) dark = true; });
    const used = new Set(this.villagers.map((v) => v.name)), free = NAMES.filter((n) => !used.has(n)), pool = free.length ? free : NAMES;
    const v = {
      id: this.nextId++, name: pool[Math.floor(this.grand() * pool.length)], clan: (this.grand() < 0.5 ? a : b).clan, x: 0, y: 0, hp: 1, path: null, goal: null, job: null, carry: null, inside: 0, wait: 0, skill: {},
      genes: inherit(a, b, this.grand, dark), born: this.day + 1, mate: 0, mem: [],
    };
    const folk = (this.grand() < 0.5 ? a : b).folk; if (folk) v.folk = folk; // giysisi ailesinden
    a.baby = b.baby = this.day;
    this.evolve(v, [a, b]);
    v.hp = this.maxHp(v);
    this.enroll(v, [a.id, b.id]);
    this.moveOut(v, home);
    this.villagers.push(v);
    this.remember(a, `${this.tag(v)} doğdu`); this.remember(b, `${this.tag(v)} doğdu`);
    this.say(`${this.tag(a)} ile ${this.tag(b)} ailesine ${this.tag(v)} katıldı.`, 'good', v.x, v.y);
    this.deed('birth', 1, a);
    this.emit({ type: 'birth', x: v.x, y: v.y });
    return v;
  }
  /** Çocuk yetişkin olur ve yaşayan ana babasının mesleğine alışkın başlar. */
  comeOfAge(v) {
    this.inheritMind(v); this.nursed(v); v.hp = Math.min(this.maxHp(v), v.hp / FAMILY.kidHp); v.toy = null; this.dropJob(v); this.giveTrait(v);
    const parents = (this.tree[v.id]?.p ?? []).map((id) => this.person(id)).filter(Boolean);
    let best = null;
    for (const p of parents) for (const [k, xp] of Object.entries(p.skill)) if (!best || xp > best.xp) best = { k, xp, p };
    let text = 'Kendi yolunu çizecek'; const school = v.lessons;
    if (best) {
      const rebel = this.grand() < FAMILY.rebel, all = BORN_TRADES, k = rebel ? all[Math.floor(this.grand() * all.length)] : best.k;
      v.skill[k] = (v.skill[k] ?? 0) + Math.min(SKILL.xp[2], best.xp * FAMILY.trade * (this.knows('school') ? TECH_FX.school : 1));
      const from = best.p.knack;
      if (!rebel && this.rank(best.p, k) >= 2) v.knack = { k, lv: Math.min(EVOLVING.knackMax, (from?.k === k ? from.lv : 0) + 1) }; // meslek soyda birikir
      text = rebel ? `Ailesinin tersine ${TRADES[k]} olmak istiyor` : `Ailesi gibi ${TRADES[k]} olacak`;
    }
    this.graduate(v); if (school) text += ' ve okuldan mezun oldu';
    const gift = ['glow', 'gloom'].filter((k) => shows(v, k)).map((k) => (k === 'glow' ? 'Işık kanı taşıyor!' : 'Gölge kanı taşıyor!'));
    for (const k in BLOODS) if (blood(v, k)) gift.push(`${BLOODS[k].name} soyundan!`);
    if (v.rose) gift.push(`${v.rose.map((k) => GENES[k].name).join(' ve ')} atalarından güçlü.`);
    this.say(`${this.tag(v, true)} büyüdü. Huyu: ${this.traitName(v).toLocaleLowerCase('tr')}${this.roots(v)}. ${text}. ${gift.join(' ')}`.trim(), 'good', v.x, v.y);
  }
  /** Ölenin soy kaydı ve yakınlarının yası. */
  bury(v, cause) {
    const t = this.tree[v.id], k = this.kinOf(v), word = [['mate', 'eşini'], ['parents', 'çocuğunu'], ['kids', 'ana babasını'], ['siblings', 'kardeşini']];
    this.leaveBook(v); this.passTools(v); this.heroMemorial(v); this.archiveOnBury(v);
    if (v.guard) this.chronicle(`Bekçi ${this.tag(v)} köyü korurken öldü.`, 'defence');
    this.graves.push({ id: v.id, x: v.x, y: v.y, n: this.fullName(v), t: this.title(v), b: v.born, d: this.day, by: cause, w: v.nights ?? 0 });
    if (this.graves.length > GRAVES.max) this.graves.shift();
    if (t) { t.d = this.day; t.by = cause; t.t = this.title(v); t.x = v.x; t.y = v.y; t.w = v.nights ?? 0; }
    for (const [g, what] of word) for (const id of k[g]) {
      const p = this.person(id);
      if (!p || p.hp <= 0) continue;
      if (g === 'mate') p.mate = 0;
      p.grief = this.day + 1; this.remember(p, `${what} kaybetti: ${this.tag(v)}`);
    }
    if (shows(v, 'gloom')) this.eachTile(Math.floor(v.x), Math.floor(v.y), 1.5, (i) => { if (this.terrain[i] !== WATER) this.corrupt[i] = 1; });
  }
  /** Saniyede bir: yaşlıların öğrettikleri ve ışık kanı. */
  kinTick() {
    const elders = this.villagers.filter((v) => v.working && this.isElder(v));
    for (const v of this.villagers) {
      v.taught = !!v.job && elders.some((e) => e !== v && e.job?.kind === v.job.kind && Math.hypot(e.x - v.x, e.y - v.y) < FAMILY.near);
      if (!v.inside && shows(v, 'glow') && this.corrupt[tileOf(v)]) { this.corrupt[tileOf(v)] = 0; this.emit({ type: 'cleanse', x: v.x, y: v.y }); }
    }
  }
  // ---------- sağlık ----------
  /** Bu sabah hastalanma olasılığı. */
  riskOf(v) {
    if (v.sick || v.immune >= this.day || this.day < HEALTH.from) return 0;
    const R = HEALTH.risk, crowd = this.villagers.length >= this.housing, ill = Math.min(HEALTH.maxSpread, this.villagers.filter((o) => o.sick).length);
    const p = (v.hungry ? R.hungry : 0) + (this.table?.kinds === 1 ? R.plain : 0) + (this.cold && !this.owns(v, 'scarf') && !this.clad(v) ? R.cold : 0) + (crowd ? R.crowd : 0) + ill * HEALTH.spread * (crowd ? 1.4 : 1);
    return p * this.plagueRiskFx(v) * this.biomeRiskFx() * this.botanyRiskFx() * (1 - Math.min(0.8, this.loreFx('immune'))) * this.wardRisk(v) * this.furnRisk(v) * this.cityRisk(v) * (this.knows('clean') ? LORE.clean : 1) * (this.knows('herbs') ? TECH_FX.risk : 1) * (1 - HEALTH.tough * gene(v, 'tough')) * (this.table?.kinds >= 3 ? HEALTH.varied : 1) * (this.hasWell(v) ? WELL.risk : 1) * (this.clad(v) ? USES.snug : 1) * WONDERS.lifetree.risk[Math.min(3, this.wonderOf('lifetree'))];
  }
  outbreak() {
    this.doseSick();
    const before = this.villagers.some((v) => v.sick), fell = this.villagers.filter((v) => this.grand() < this.riskOf(v));
    for (const v of this.villagers) if (v.sick) { if (v.dosed !== this.day + 1) v.hp -= HEALTH.hurt; if (--v.sick <= 0) this.recover(v); }
    this.reapVillagers('hastalık');
    for (const v of fell) if (v.hp > 0) { v.sick = HEALTH.days; v.cure = 0; }
    if (fell.length && !before) this.say(`${this.tag(fell[0], true)} hastalandı. Bulaşmadan şifahanede iyileşmeli.`, 'warning', fell[0].x, fell[0].y);
    this.cold = false;
  }
  recover(v) { this.deed('cure', 1, this.villagers.find((o) => o.job?.kind === 'heal') ?? v); v.sick = 0; v.cure = 0; v.immune = this.day + HEALTH.immune; }

  /** Çocuk köy ateşinin çevresinde oynar. */
  play(v, dt) {
    if (v.wait > 0) { v.wait -= dt; return; }
    const desk = !v.toy && this.phase === 'day' && v.id % 3 && this.buildings.find((b) => b.type === 'school' && b.built); // okulun bahçesinde oynarlar
    if (desk) v.toy = { x: desk.x, y: desk.y, w: desk.w, h: desk.h };
    if (!v.toy) { const a = this.grand() * Math.PI * 2, d = 2.5 + this.grand() * 3; v.toy = { x: Math.floor(this.hx + Math.cos(a) * d), y: Math.floor(this.hy + Math.sin(a) * d), w: 1, h: 1 }; }
    if (this.goTo(v, v.toy, dt) !== 'going') { v.toy = null; v.wait = 0.5 + this.grand() * 2; }
  }

  // ---------- köylüler ----------
  addVillager() {
    const used = new Set(this.villagers.map((v) => v.name));
    const free = NAMES.filter((n) => !used.has(n));
    const pool = free.length ? free : NAMES;
    const v = { id: this.nextId++, name: pool[Math.floor(this.rand() * pool.length)], x: 0, y: 0, hp: VILLAGER.hp, path: null, goal: null, job: null, carry: null, inside: 0, wait: 0, skill: {} };
    if (this.rand() < 0.45) { const k = BORN_TRADES; v.skill[k[Math.floor(this.rand() * k.length)]] = SKILL.xp[Math.floor(this.rand() * 2)]; } // bir işi bilerek gelen
    this.settle(v);
    this.moveOut(v, this.center);
    this.villagers.push(v);
    return v;
  }
  moveOut(v, r) { // dikdörtgenin çevresindeki en yakın boş kare
    for (let ring = 1; ring < 12; ring++) {
      const spots = [];
      for (let y = r.y - ring; y < r.y + r.h + ring; y++) for (let x = r.x - ring; x < r.x + r.w + ring; x++)
        if (inside(x, y) && rectDist(x, y, r) === ring && this.walkCost(at(x, y)) < Infinity) spots.push([x, y]);
      if (spots.length) {
        const s = spots[Math.floor(this.rand() * spots.length)];
        v.x = s[0] + 0.5; v.y = s[1] + 0.5; v.path = null; v.goal = null;
        return;
      }
    }
  }
  dropJob(v) {
    if (v.job?.tub) { const b = this.byId.get(v.job.id); if (b) this.leaveTub(v, b); }
    if (v.carry?.shift) this.putBack(v);
    if (v.job?.n) { v.carry = { res: v.job.res, n: v.job.n }; v.px = v.x; v.py = v.y; } // topladığı kadarını taşır
    if (v.job && v.job.kind !== 'scout' && v.job.kind !== 'barter') { v.last = v.job.kind; if (v.job.id && CRAFT[this.byId.get(v.job.id)?.type]) v.shop = v.job.id; }
    v.job = null; v.path = null; v.goal = null;
  }
  get depots() { return this.memo ? (this.memo.depots ??= this.listDepots()) : this.listDepots(); }
  listDepots() { return this.buildings.filter((b) => b.built && (BUILDINGS[b.type].depot || (b.type === 'device' && b.run > 0 && b.mat.split('.')[0].includes('haul')))); }
  /** Köye saldıran düşmanlar; kalıntısında bekleyenler sayılmaz. */
  get raiders() { return this.enemies.filter((e) => !e.home && e.hp > 0); }
  threatened(u, r) { return this.enemies.some((e) => !e.home && e.hp > 0 && Math.hypot(e.x - u.x, e.y - u.y) <= r); }
  /** Depo uzaksa bir gidişte daha çok yük toplanır. */
  loadsFor(v) {
    const x = Math.floor(v.x), y = Math.floor(v.y), d = Math.min(...this.depots.map((b) => rectDist(x, y, b)));
    return Math.min(WITS.maxLoads, 1 + Math.floor(d / WITS.far));
  }
  /** Biten karenin yanındaki aynı türden boş kare; yoksa -1. */
  nextTile(i, want) {
    const x = i % N, y = (i / N) | 0; let spare = -1;
    for (let ty = y - 1; ty <= y + 1; ty++) for (let tx = x - 1; tx <= x + 1; tx++) if (inside(tx, ty)) {
      const j = at(tx, ty);
      if (this.terrain[j] !== want || (want === FOREST && (this.zone[j] === ZONE.green || (this.fruit[j] && !this.favor[j]))) || this.corrupt[j] || this.buildingAt(tx, ty)?.type === 'deck' || this.villagers.some((o) => o.job?.tile === j)) continue;
      if (!this.favs.length || this.favor[j]) return j; // öncelikli kare varsa ondan sürdürür
      if (spare < 0) spare = j;
    }
    return spare;
  }

  /** Hedefe bir adım. 'there' | 'going' | 'blocked' */
  goTo(v, rect, dt, tubes = this.tubes) {
    if (this.lines.length && tubes) { const r = this.toStop(v, rect, dt); if (r) return r; }
    const way = this.portals.length > 1 && this.portalWay(v, rect), r = way && this.walk(v, way.a, VILLAGER.speed * this.paceOf(v), dt, tubes);
    if (r === 'there') { this.stepPortal(v, way); return 'going'; } if (r === 'going') return r;
    return this.walk(v, rect, VILLAGER.speed * this.paceOf(v), dt, tubes);
  }
  /** tubes: yalnız köylüler (goTo) verir. At, köpek ve konuk tünele giremez, yer altında onları ilerleten kod yok. */
  walk(v, rect, speed, dt, tubes = null) {
    if (!tubes && v.lost > this.now) return 'blocked';
    const goal = `${rect.x},${rect.y}`;
    if (v.goal !== goal || !v.path) {
      if (!this.canReach(v, rect)) { v.path = null; v.goal = null; return 'blocked'; }
      if (this.quota && this.quota.routes-- <= 0) { v.path = null; return 'going'; } // sırası sonraki adımda
      const p = findPath(Math.floor(v.x), Math.floor(v.y), rect, this.walkCost, this.city?.avenue ? STREET.cost : 0.5, tubes);
      if (!p) { if (!tubes) v.lost = this.now + 3; v.path = null; v.goal = null; return 'blocked'; }
      v.path = p; v.goal = goal;
    }
    if (!v.path.length) return 'there';
    const next = v.path[v.path.length - 1], cost = this.walkCost(next);
    if (cost === Infinity) { v.path = null; return 'going'; }
    if (Math.max(Math.abs((next % N) - Math.floor(v.x)), Math.abs(((next / N) | 0) - Math.floor(v.y))) > 1) { // sonraki adım tünelin öbür ucu
      if (tubes?.get(tileOf(v)) === next) { v.path.pop(); this.enterTunnel(v, next); } else v.path = null;
      return 'going';
    }
    if (this.stepToward(v, (next % N) + 0.5, ((next / N) | 0) + 0.5, (speed / Math.max(STREET.cost, this.lair[next] ? 1 : cost)) * dt)) { v.path.pop(); this.wear(next); this.footfall(v, next); }
    return 'going';
  }
  stepToward(u, tx, ty, dist) {
    const dx = tx - u.x, dy = ty - u.y, d = Math.hypot(dx, dy);
    if (d <= dist) { u.x = tx; u.y = ty; return true; }
    u.x += (dx / d) * dist; u.y += (dy / d) * dist;
    if (Math.abs(dx) > 0.05) u.face = dx < 0 ? -1 : 1;
    return false;
  }
  /** Yola çıktığı bina hâlâ listedeyse ondan vazgeçmez; yoksa dolambaçlı yolda iki bina arasında gidip gelirdi. */
  headed(v, list) { return (v.path && list.find((b) => v.goal === `${b.x},${b.y}`)) || this.nearest(v, list); }
  nearest(v, list, extra) {
    let best = null, bd = Infinity;
    for (const b of list) {
      const d = rectDist(Math.floor(v.x), Math.floor(v.y), b) + (extra?.(b) ?? 0);
      if (d < bd) { bd = d; best = b; }
    }
    return best;
  }

  /** Her iş türü için bu köylüye uygun bir iş bulur ya da null. */
  findJob(kind, v) {
    const ok = (key) => !((this.unreachable.get(key) ?? -1) > this.now), foes = this.raiders;
    const night = this.phase === 'night', glows = (b) => !night || this.nightSpot({ kind, id: b.id });
    if (night && kind === 'herd') return null;
    const safe = (x, y) => (!night || this.glow[at(Math.floor(x), Math.floor(y))] === 1) && !foes.some((e) => Math.hypot(e.x - x, e.y - y) < WITS.avoid);
    const load = (id) => this.villagers.reduce((s, o) => s + (o.job?.id === id ? 1 : 0), 0);
    if (kind === 'build') {
      const b = this.nearest(v, this.buildings.filter((b) => safe(b.x, b.y) && (!b.built || b.up !== undefined || b.hp < b.maxHp * 0.95) && ok('b' + b.id) && this.canReach(v, b) && (b.lack ? !!this.siteJob(v, b) : load(b.id) < (b.w > 1 ? 3 : 1))), this.pull);
      return b ? this.siteJob(v, b) : night ? null : this.haulJob(v);
    }
    if (kind === 'lore') {
      if (!this.tech.active && !this.openIdeas().length) return null;
      const b = this.nearest(v, this.buildings.filter((b) => b.type === 'library' && b.built && glows(b) && ok('b' + b.id) && this.canReach(v, b) && load(b.id) < (this.tech.active ? this.perk(b, 'slots') : 1))); // araştırma yoksa bir bilge fikir arar
      return b && { kind, id: b.id };
    }
    if (kind === 'heal') {
      const b = this.nearest(v, this.buildings.filter((b) => b.type === 'infirmary' && b.built && glows(b) && ok('b' + b.id) && load(b.id) < this.perk(b, 'slots') && this.patientsOf(b).length && this.canReach(v, b)));
      return b && { kind, id: b.id };
    }
    if (kind === 'herd') return this.herdJob(v, ok, safe, load);
    if (kind === 'store') return this.storeJob(v, ok);
    if (kind === 'craft') {
      const s = this.smithJob(v, ok, safe, load); if (s) return s;
      const b = this.nearest(v, this.buildings.filter((b) => CRAFT[b.type] && b.built && glows(b) && ok('b' + b.id) && load(b.id) < this.perk(b, 'slots') && !this.craftBlock(b) && this.canReach(v, b)), this.pull);
      return b && { kind, id: b.id };
    }
    if (kind === 'food') { const q = this.jugJob(v, ok) ?? this.bucketJob(v, ok, safe, load); if (q) return q; const g = this.groveJob(v, ok, safe, load); if (g) return g; }
    if (kind === 'stone' || kind === 'food') { const g = this.goodsJob(kind, v, ok, safe, load); if (g) return g; }
    if (kind === 'stone' && this.res.clay < this.cap && (this.res.stone >= this.cap || this.res.clay < Math.max(40, this.res.stone / 2) || this.buildings.some((b) => b.first && b.built && b.type === 'claypit'))) { // kil azsa taşçı kil ocağına gider
      const b = this.nearest(v, this.buildings.filter((b) => b.type === 'claypit' && b.built && safe(b.x, b.y) && ok('b' + b.id) && load(b.id) < this.perk(b, 'slots') && !this.buildingCorrupted(b) && this.canReach(v, b)), this.pull);
      if (b) return { kind, id: b.id };
    }
    const full = kind !== 'food' && this.res[kind] >= this.cap, clears = full && (kind === 'wood' || kind === 'stone') && this.planTiles.size > 0;
    if (full && !clears) return null; // depo doluyken yalnızca plan yeri açılır
    if (kind === 'food' || kind === 'mana') {
      const fits = (b) => (kind === 'food' ? CROP[b.type] && !this.soilResting(b) && (this.res[CROP[b.type]] ?? 0) < this.cap : b.type === 'shrine');
      const lack = (b) => this.pull(b) + (kind === 'food' ? 14 * Math.min(1, (this.res[CROP[b.type]] ?? 0) / this.cap) - 3 * this.rank(v, this.tradeOf({ kind, id: b.id })) : 0); // azalan besine ve bildiği işe yönel
      const b = this.nearest(v, this.buildings.filter((b) => fits(b) && safe(b.x, b.y) && b.built && b.drowned !== this.day && ok('b' + b.id) && this.canReach(v, b) && load(b.id) < this.perk(b, 'slots') && !this.buildingCorrupted(b)), lack);
      return b && { kind, id: b.id };
    }
    const { label } = this.getRegions(), home = label[tileOf(v)];
    const touches = (x, y) => { // köylünün bölgesinden erişilebilir mi?
      for (let ty = Math.max(0, y - 1); ty <= Math.min(N - 1, y + 1); ty++) for (let tx = Math.max(0, x - 1); tx <= Math.min(N - 1, x + 1); tx++) if (label[at(tx, ty)] === home) return true;
      return false;
    };
    const want = kind === 'wood' ? FOREST : STONE, taken = new Set();
    if (home && !this.regionTouches(want).has(home)) return null; // dört yanı kapalı: bütün haritayı boşuna tarama
    for (const o of this.villagers) if (o.job?.tile !== undefined) taken.add(o.job.tile);
    const depots = this.depots;
    const lairs = this.ruins.filter((r) => this.ruinFoes(r).length); // bekçili kalıntıdan uzak dur
    const glow = shows(v, 'glow');
    if (!clears && this.favs.length) { // önce oyuncunun işaretlediği yerler
      const free = (i, x, y) => !(this.corrupt[i] && !glow) && !this.bmap[i] && !taken.has(i) && ok('t' + i) && (!home || touches(x, y)) && !lairs.some((r) => Math.hypot(r.x + 1 - x, r.y + 1 - y) < 7) && ((!night && !foes.length) || safe(x, y));
      const i = this.favoredTile(v, want, free, (x, y) => 1.5 * Math.min(...depots.map((b) => rectDist(x, y, b))));
      if (i >= 0) return { kind, tile: i };
    }
    let best = -1, bd = Infinity;
    // Köylünün satırından dışa doğru tarar; yalnız yürüme payı bile en iyiyi geçiyorsa kare atlanır. Eşitlikte küçük numaralı kare seçilir.
    const vy = Math.floor(v.y), spare = this.planTiles.size ? PLAN.clearFirst : 0, far = isWide() ? 150 : N; // geniş haritada en çok 150 kare öteye bakılır
    if (clears && isWide()) { // yalnız plan yeri açılacaksa harita taranmaz
      let any = false; for (const i of this.planTiles) if (this.terrain[i] === want) { any = true; break; } if (!any) return null;
    }
    for (let k = 0; k < 2 * far; k++) {
      const y = k % 2 ? vy + ((k + 1) >> 1) : vy - (k >> 1);
      if (y < 0 || y >= N) continue;
      if (Math.abs(y - v.y) - spare > bd) { if (Math.abs(y - v.y) - spare > bd + 1) break; continue; }
      const span = Math.min(far, Math.ceil(bd + spare) + 1), xa = Math.max(0, Math.floor(v.x) - span), xb = Math.min(N - 1, Math.floor(v.x) + span);
      for (let x = xa, i = y * N + xa; x <= xb; x++, i++) {
        if (this.terrain[i] !== want || (night && this.glow[i] !== 1) || (want === FOREST && (this.zone[i] === ZONE.green || this.fruit[i]) && !this.planTiles.has(i))) continue; // yeşil alana ve meyve ağacına dokunulmaz
        const walk = Math.hypot(x - v.x, y - v.y);
        if (walk - spare > bd || (clears && !this.planTiles.has(i)) || (this.corrupt[i] && !glow) || this.bmap[i] || taken.has(i)) continue;
        let dep = Infinity;
        for (const b of depots) dep = Math.min(dep, rectDist(x, y, b));
        const d = dep * 1.5 + walk - (this.planTiles.has(i) ? PLAN.clearFirst : 0);
        if (d > bd || (d === bd && i > best) || d === Infinity || !ok('t' + i)) continue;
        if ((home && !touches(x, y)) || ((night || foes.length) && !safe(x, y)) || lairs.some((r) => Math.hypot(r.x + 1 - x, r.y + 1 - y) < 7)) continue;
        bd = d; best = i;
      }
    }
    return best < 0 ? null : { kind, tile: best };
  }
  /** İş seçerken köy değişmez; kapasite ve depolar bir kez hesaplanır. */
  pickJob(v) { if (this.quota && this.quota.seeks-- <= 0) return false; this.memo = {}; try { this.seekJob(v); } finally { this.memo = null; } }
  seekJob(v) {
    const hot = this.pushJob(v); if (hot) { hot.t = 0; v.job = hot; v.trade = this.tradeOf(hot); v.path = null; v.goal = null; return; }
    const own = this.crewJob(v); if (own) { own.t = 0; v.job = own; v.trade = 'build'; v.path = null; v.goal = null; return; }
    const count = {};
    for (const o of this.villagers) if (o.job) count[o.job.kind] = (count[o.job.kind] ?? 0) + 1;
    const order = JOB_KINDS.filter((k) => this.priority[k] > 0)
      .map((k) => [k, (((count[k] ?? 0) + 0.5) / this.priority[k] ** 1.5) * (1 - 0.14 * this.kindRank(v, k)) * (1 - HEREDITY.step * this.talent(v, k)) * this.glut(k) / this.planPull(k) * (k === v.last ? WITS.stick : 1) * this.yearn(v, k)]) // bildiği işe yatkın
      .sort((a, b) => a[1] - b[1]).map((e) => e[0]);
    for (const k of order) {
      const j = this.findJob(k, v);
      if (j) { j.t = 0; v.job = j; v.trade = this.tradeOf(j); v.path = null; v.goal = null; return; }
    }
    if (v.visit) return; if ((v.visit = this.visitFor(v))) return;
    v.wait = 1; if (this.phase === 'day') this.suffer(v, 'idle', 1);
    this.freeTrapped(v);
  }

  patientsOf(b) { return this.villagers.filter((v) => v.inside === b.id); }
  /** Köylünün gidebileceği boş yataklı şifahane; yoksa undefined. */
  bedFor(v) {
    if (this.bedless > this.now) return undefined;
    const b = this.buildings.find((b) => b.type === 'infirmary' && b.built && (v.inside === b.id || this.patientsOf(b).length < this.perk(b, 'beds')) && this.canReach(v, b));
    if (!b) this.bedless = this.now + 0.5; // her köylü her adımda aramasın
    return b;
  }
  /** En yakın sığınağa gider ve girer. */
  takeShelter(v, dt) {
    v.visit = null;
    if (v.eve && this.sitByFire(v, dt)) return;
    if (v.job) this.dropJob(v);
    if (v.wait > 0) { v.wait -= dt; return; }
    const home = (v.rest && this.bedFor(v)) || (!(v.scare > this.now) && (this.hallFor(v) || this.guestHome(v) || this.ownHome(v))) || this.headed(v, this.buildings.filter((b) => b.built && BUILDINGS[b.type].housing));
    const r = this.goTo(v, home, dt);
    if (r === 'there') {
      v.inside = home.id; v.path = null; if (home.type === 'tavern') this.sitDown(v, home);
      if (v.carry && !v.carry.drop && !v.carry.shift && BUILDINGS[home.type].depot) { this.deliver(home, v.carry.res, v.carry.n); this.deed(v.carry.res, v.carry.n, v); v.carry = null; }
    } else if (r === 'blocked') { v.wait = 2; this.freeTrapped(v); }
  }
  /** Akşam çalışan köylü ne zaman eve döner? Yolu yetişecek kadar süre kalınca; o gün bir daha çıkmaz. */
  clocksOff(v) {
    if (this.phase === 'day' && this.custom('homeward') && !v.guard && TIME.day - this.clock < 14 && Math.hypot(v.x - this.center.x, v.y - this.center.y) > 14) return true; // töre: uzaktaki erken döner
    if (this.phase !== 'dusk' || v.off === this.day) return this.phase !== 'day';
    if (this.invited(v) && v.job?.kind !== 'scout') { v.off = this.day; return true; } // Köy Odası'na çağrıldı, işi bırakır
    const home = this.guestHome(v) || this.ownHome(v) || this.nearest(v, this.buildings.filter((b) => b.built && BUILDINGS[b.type].housing));
    const way = home ? rectDist(Math.floor(v.x), Math.floor(v.y), home) / (VILLAGER.speed * this.paceOf(v)) : 0;
    if (!this.isChild(v) && v.job?.kind !== 'scout' && this.phaseLeft > way * EVENING.slack * this.trait(v, 'slack', 1) + EVENING.spare) return false;
    v.off = this.day;
    return true;
  }
  /** Bir adımda yapılan iş: moral, güç, ustalık, gece ve yoğun çalışma birlikte. */
  workOf(v, j, b, dt) { return dt * this.awe() * (0.7 + this.morale / 200) * this.vigor(v, j.kind) * (1 + SKILL.perLevel * this.rank(v, this.tradeOf(j))) * this.nightPace(j.kind, b) * this.furnPace(b) * this.waterFx(v) * this.teamFx(v) * this.communeFx(j) * this.realmFx() * this.spirit(v) * (v.tired ? NIGHT.tired : 1) * (b?.push && PUSH.of[b.type] ? PUSH.pace : 1) * this.wonderFx('greatwheel') * this.outpostWorkFx(b) * this.alchemyWorkFx() * this.ethosWorkFx(j.kind, b) * this.charterWorkFx(j.kind, b) * this.kinshipWorkFx(v, j, b); }
  updateVillager(v, dt) {
    if (this.move && !v.away) return this.moveWalk(v, dt);
    if (v.tun) return this.crawl(v, dt);
    if (v.ride || v.board) return this.travel(v, dt);
    if (v.trek && !v.trek.gone) return this.trekWalk(v, dt);
    if (v.away) { if (this.day >= v.away) this.comeBack(v); return; } // komşuya yardıma giden bekçi
    const day = this.phase !== 'night' && (v.guard ? this.phase === 'day' : !this.clocksOff(v)) || this.onVigil(v), scout = v.job?.kind === 'scout';
    if (v.under) return this.updateBelow(v, dt, !v.rest && !v.guard && (day || (this.phase === 'night' && !!v.job && this.nightSpot(v.job) && !v.off)));
    if (v.inside) {
      if (v.visit && this.visiting(v, dt, day)) return;
      const bed = this.byId.get(v.inside)?.type === 'infirmary', healer = bed && this.byId.get(v.inside).tended > this.now;
      const warm = bed && this.warmed(this.byId.get(v.inside)) ? SIGHTS.spring.fx : 1;
      if (healer && v.sick) { v.cure = (v.cure ?? 0) + dt * warm * this.devotionHealFx() * (this.knows('herbs') ? TECH_FX.cure : 1) * (v.dosed === this.day ? USES.cure : 1); if (v.cure >= HEALTH.cure) this.recover(v); }
      v.hp = Math.min(this.maxHp(v), v.hp + dt * warm * (bed ? HEALTH.bed + (healer ? HEALTH.healer : 0) : 0.4) * (this.table?.kinds >= 3 ? TABLE.heal : 1));
      if (v.rest && v.hp >= this.maxHp(v) * (bed ? 0.95 : GUARD.back) && !(bed && v.sick)) v.rest = false;
      if (day && v.scare <= this.now && this.threatened(v, WITS.sight + 2)) v.scare = this.now + WITS.hide;
      if (!v.rest && (day ? !(v.scare > this.now) : v.guard)) { const b = this.byId.get(v.inside); v.inside = 0; this.moveOut(v, b); }
      return;
    }
    v.working = false;
    if (v.guard && day) v.hp = Math.min(this.maxHp(v), v.hp + dt * GUARD.heal);
    if (v.guard && !day && !((v.vengeance ?? 0) > this.now)) { if (v.hp < this.maxHp(v) * GUARD.retreat * this.trait(v, 'retreat', 1)) { if (!v.rest && v.kit?.gear && !v.dent) { const hp = this.maxHp(v); v.dent = 1; v.hp *= this.maxHp(v) / hp; } v.rest = true; } }
    else if (!scout) { if (v.hp < this.maxHp(v) * WITS.hurt || (v.sick && this.bedFor(v))) v.rest = true; else if (v.hp >= this.maxHp(v) * GUARD.back) v.rest = false; }
    if (day && !scout && (!v.guard || v.rest)) { // tehlikeyi gören kaçar
      v.look = (v.look ?? 0) - dt;
      if (v.look <= 0) {
        v.look = 0.3;
        if (this.threatened(v, WITS.sight + (this.dogHelps('spitz') ? DOG.sight : 0) + (this.nearRig(v, RIG.rag) ? RIGS[RIG.rag].sight : 0) - (this.custom('song') ? 0.5 : 0) + (this.isChild(v) ? 3 : -0.6 * gene(v, 'brave') + this.trait(v, 'sight', 0)))) {
          if (!(v.scare > this.now)) { this.emit({ type: 'scare', x: v.x, y: v.y }); this.suffer(v, 'fear', 3); }
          v.scare = this.now + WITS.hide;
          if (this.acts(v, 'timid')) for (const o of this.villagers) if (!o.guard && Math.hypot(o.x - v.x, o.y - v.y) < 6) o.scare = Math.max(o.scare ?? 0, v.scare); // bağırıp çevresini uyarır
        }
      }
      if (v.scare > this.now) return this.takeShelter(v, dt);
    }
    if (this.onDuty(v)) return this.updateGuard(v, dt);
    if (v.rest || !day) { v.visit = null; return this.takeShelter(v, dt); } // yükü sırtında kalır
    if (this.thirstStep(v, dt)) return;
    if (v.job?.haul) return this.updateHaul(v, dt);
    if (v.carry?.drop && !v.job) { v.job = { kind: 'build', id: v.carry.drop[0]?.[0], res: v.carry.res, drop: v.carry.drop, t: 0 }; v.trade = 'build'; } // dün yarım kalan taşıma
    if (v.job?.drop) return this.updateSupply(v, dt);
    if (v.carry?.shift && v.job?.kind !== 'store') this.putBack(v);
    if (v.carry && !v.carry.shift) { // önce yükü bırak
      const depot = this.headed(v, this.depots.filter((b) => !((this.unreachable.get('b' + b.id) ?? -1) > this.now))) ?? this.center;
      const r = this.goTo(v, depot, dt);
      if (r === 'there') {
        this.deliver(depot, v.carry.res, v.carry.n); this.deed(v.carry.res, v.carry.n, v);
        { const far = Math.hypot(v.x - (v.px ?? v.x), v.y - (v.py ?? v.y)); if (far >= 9) this.suffer(v, 'haul', far / 10, v.px, v.py); }
        this.haul += (Math.hypot(v.x - (v.px ?? v.x), v.y - (v.py ?? v.y)) - this.haul) * 0.05; // ortalama taşıma yolu
        v.carry = null; v.path = null; this.sipBy(v, depot);
      } else if (r === 'blocked') {
        if (depot.type === 'center') v.carry = null;
        else this.unreachable.set('b' + depot.id, this.now + 10);
      }
      return;
    }
    if (this.isChild(v)) return this.play(v, dt);
    if (this.circle.talk && this.atCouncil(v, dt)) return;
    if (v.visit && !v.job && this.strollIn(v, dt)) return;
    if (!v.job) {
      if (v.wait > 0) { v.wait -= dt; return; }
      if (this.horses.length && this.saddleUp(v, dt, RIDE.far)) return;
      if (!this.goShopping(v) && !(v.inventor && this.tinker(v)) && this.pickJob(v) === false) return; // sırası gelmedi, uykuya dalmasın
      if (!v.job) { if (this.phase === 'night') v.nap = this.now + NIGHT.nap; return; }
    } else if (this.phase === 'night' && !this.nightSpot(v.job)) return this.dropJob(v); // karanlıkta kalan iş sabahı bekler
    if (v.job.drop) return this.updateSupply(v, dt); // iş bu adımda seçildi
    if (v.job.kind === 'store') return this.updateStore(v, dt);
    if (v.job.kind === 'barter') return this.updateBarter(v, dt);
    if (v.job.kind === 'scout') return this.updateScout(v, dt);
    if (v.job.wild) return this.updateHandler(v, dt);
    if (v.job.act === 'water') return this.bucketWork(v, v.job, dt);
    if (v.job.act === 'cook' || v.job.act === 'care') return this.choreWork(v, v.job, dt);
    if (v.job.act === 'jug') return this.jugWork(v, v.job, dt);
    if (v.job.act === 'rig') return this.rigWork(v, v.job, dt);
    const j = v.job, b = j.id && this.byId.get(j.id);
    if (j.id ? !b : this.terrain[j.tile] === GRASS) return this.dropJob(v);
    const place = b ? this.workRect(v, j, b) : { x: j.tile % N, y: (j.tile / N) | 0, w: 1, h: 1 }, r = this.goTo(v, place, dt);
    if (r === 'blocked') {
      if (b && place !== b) { j.spot = -1; v.path = null; return; } // kaynağın başına varılamıyor, binanın yanında çalışır
      this.unreachable.set(b ? 'b' + b.id : 't' + j.tile, this.now + 15);
      return this.dropJob(v);
    }
    if (r !== 'there') return;
    if (b?.built && hasFloor(b.type) && j.kind === 'stone') return this.goBelow(v, b, dt);
    v.working = true;
    v.face = (b ? place.x + place.w / 2 : (j.tile % N) + 0.5) < v.x ? -1 : 1;
    v.toil = (v.toil ?? 0) + dt; if (this.phase === 'night') v.late = (v.late ?? 0) + dt; if (b?.push) v.strain = (v.strain ?? 0) + dt;
    const work = this.workOf(v, j, b, dt);
    this.train(v, this.tradeOf(j), dt);
    if (j.kind === 'lore') {
      if (!this.tech.active) return this.ponder(v, work);
      this.tech.progress += work * this.lorePace() * this.megaLoreFx() * this.starportLoreFx() * this.wonderResonanceLoreFx() * this.legacyLoreFx() * this.archiveLoreFx() * this.ethosLoreFx() * this.charterLoreFx() * this.museumLoreFx() * this.lensLoreFx() * this.boon('spark') * (this.walks('sage') ? PATHS.sage.fx : 1);
      if (this.tech.progress >= this.techWork(this.tech.active)) this.learn(this.tech.active, v);
      return;
    }
    if (j.kind === 'heal') {
      if (!this.patientsOf(b).length) return this.dropJob(v);
      b.tended = this.now + 0.3;
      if (Math.floor((j.t += dt) / 1.5) !== Math.floor((j.t - dt) / 1.5)) this.emit({ type: 'heal', x: b.x + b.w / 2, y: b.y + b.h / 2 });
      return;
    }
    if (j.kind === 'invent') return this.updateInvent(v, b, work);
    const beat = Math.floor(j.t / 0.9);
    if (j.kind === 'build') {
      j.t += dt;
      const tree = b.built ? -1 : this.treeUnder(b);
      if (Math.floor(j.t / 0.9) !== beat) this.emit(tree < 0 ? { type: 'hammer', x: v.x, y: v.y } : { type: 'chop', x: (tree % N) + 0.5, y: ((tree / N) | 0) + 0.5 });
      if (tree >= 0) this.clearTree(b, tree, work);
      else if (!b.built) {
        const pace = (work * this.buildPace(b)) / (this.buildWork(b) * (recipeOf(b.type, b.mat)?.work ?? 1));
        const most = this.supplied(b); if (b.progress >= most) return this.dropJob(v); // malzeme bekleniyor
        const step = Math.min(pace, most - b.progress); b.progress += step;
        b.hp = Math.min(b.maxHp, b.hp + step * b.maxHp);
        if (b.progress >= 1) { this.finish(b); this.dropJob(v); }
      } else if (b.fire > 0) this.douse(b, v, work);
      else if (b.up !== undefined) {
        const most = this.supplied(b); if (b.up >= most && b.lack) return this.dropJob(v);
        b.up = Math.min(most, b.up + (work * this.buildPace(b)) / (b.type === 'center' ? HEARTH.work[b.lv + 1] : BUILDINGS[b.type].build * LEVELS.work));
        if (b.up >= 1) { this.levelUp(b); this.dropJob(v); }
      } else {
        b.hp = Math.min(b.maxHp, b.hp + work * 18);
        if (b.hp >= b.maxHp) this.dropJob(v);
      }
      return;
    }
    if (j.piece) return this.smithWork(v, j, b, work, beat);
    if (j.kind === 'craft') {
      const c = this.shopRecipe(b);
      if (this.craftBlock(b)) return this.dropJob(v);
      j.t += work * (1 + this.millBoost(b) + this.steamAt(b) + this.storeCraftFx(b));
      if (Math.floor(j.t / 0.9) !== beat) this.emit({ type: 'craft', x: b.x + b.w / 2, y: b.y + b.h / 2, shop: b.type });
      if (j.t < c.time) return;
      if (!this.featSaves(b)) for (const u of [c.use, c.also]) if (u) this.res[u[0]] -= u[1];
      this.gain(...c.make); this.featDone(b); this.deed('craft', 1, v); if (this.knows('glass') && (b.made = (b.made ?? 0) + 1) % LORE.glass === 0) this.gain(...c.make);
      return this.dropJob(v);
    }
    const tool = this.toolFor(j, b); if (tool) this.takeTool(v, tool);
    const g = this.gatherOf(j.kind, b?.type, b, v);
    j.t += work;
    if (b?.type === 'dock' && Math.floor(j.t / 3) !== Math.floor((j.t - work) / 3)) this.emit({ type: 'fish', x: b.x + b.w / 2, y: b.y + b.h / 2 });
    if (j.tile !== undefined && Math.floor(j.t / 0.9) !== beat) this.emit({ type: j.kind === 'wood' ? 'chop' : 'pick', x: (j.tile % N) + 0.5, y: ((j.tile / N) | 0) + 0.5, tile: j.tile, by: v.x });
    if (j.spot >= 0 && isPit(b.type) && Math.floor(j.t / 0.9) !== beat) this.emit({ type: 'pick', x: (j.spot % N) + 0.5, y: ((j.spot / N) | 0) + 0.5 });
    if (j.t < g.workTime) return;
    j.t = 0;
    if (b?.type === 'nursery') return this.groveWork(v, j, b);
    if (j.kind === 'mana') { this.gain('mana', g.yield); this.deed('mana', g.yield, v); this.featDone(b); this.emit({ type: 'mana', x: v.x, y: v.y }); return this.dropJob(v); }
    let n = g.yield, spent = false;
    if (isPit(b?.type)) { n = this.digLode(j, b, n); if (!n) return this.dropJob(v); }
    if (b?.type === 'pen') {
      n = Math.min(n, Math.floor(b.ready ?? 0));
      if (n < 1) return this.dropJob(v);
      b.ready -= n;
      this.emit({ type: b.animal, x: b.x + b.w / 2, y: b.y + b.h / 2 });
    }
    if (b && !this.buildingCorrupted(b)) { n = this.reap(b, n); this.featDone(b); }
    if (j.tile !== undefined) {
      n = Math.min(n, this.amount[j.tile]);
      if (j.kind === 'stone' && this.knows('goldvein') && this.prand() < LORE.gold) this.res.gold++;
      if (j.kind === 'stone') this.shadowHarvest(j.tile, v);
      this.amount[j.tile] -= j.kind === 'stone' && this.knows('deepmine') ? Math.min(n, (j.half = !j.half) ? Math.ceil(n / 2) : Math.floor(n / 2)) : n;
      if (!this.amount[j.tile]) { spent = true; if (j.kind === 'wood') this.emit({ type: 'timber', x: (j.tile % N) + 0.5, y: ((j.tile / N) | 0) + 0.5, tile: j.tile, by: v.x }); this.terrain[j.tile] = GRASS; this.unfavor(j.tile); if (j.kind === 'wood') this.replant(j.tile, v); else this.wetland(); // kazılan kayanın yerine nem yayılır
        if (j.kind === 'wood') this.treeGone(); else { this.field = null; this.regions = null; this.unreachable.clear(); } }
    } else if (this.buildingCorrupted(b)) return this.dropJob(v);
    j.res = j.ore ?? (b ? this.cropOf(b) : j.kind); j.n = (j.n ?? 0) + n; j.trips = (j.trips ?? 0) + 1;
    if (j.trips < this.loadsFor(v)) {
      if (!spent) return;
      const next = this.nextTile(j.tile, j.kind === 'wood' ? FOREST : STONE);
      if (next >= 0) { j.tile = next; v.path = null; return; }
    }
    this.dropJob(v);
  }
  reapVillagers(cause) {
    for (const v of this.villagers) if (v.hp <= 0 && !this.saveDying(v)) {
      this.stats.lost.push(this.fullName(v)); (this.stats.gone ??= []).push(v.id);
      this.bury(v, cause);
      const s = this.bestSkill(v), master = s && s.rank >= 3;
      this.mood((master ? -14 : -8) * (this.has('graveyard') ? GRAVES.mood : 1));
      this.emit({ type: 'death', x: v.x, y: v.y });
      this.kinshipOnDeath(v); this.friendsMourn(v);
      this.say(`${master ? `${RANKS[s.rank][0].toLocaleUpperCase('tr')}${RANKS[s.rank].slice(1)} ${TRADES[s.kind]} ` : ''}${this.tag(v, true)} öldü (${cause}).`, 'critical', v.x, v.y);
    }
    this.villagers = this.villagers.filter((v) => v.hp > 0);
    if (!this.villagers.length && !this.callRefuge()) this.end(false, 'Köyde kimse kalmadı.');
  }

  // ---------- düşmanlar ----------
  /** Saldırı yönetmeni: gelecek gecenin bileşimini köyün durumuna göre seçer. */
  makeForecast() {
    const d = this.warDay, cores = this.warCores(); if (this.hidden && cores.length) { this.forecast = { list: [], from: [] }; return; } // karanlık göçen köyü arıyor
    if (!cores.length) { if (this.free) this.forecast = { list: [], from: [] }; return; }
    const towers = this.buildings.reduce((s, b) => s + (this.isTower(b.type) ? (b.lv + 1) / 2 : 0), 0);
    const walls = this.buildings.filter((b) => this.isWall(b.type)).length;
    const lights = this.buildings.filter((b) => b.type === 'light').length;
    const k = this.level.attack;
    let budget = (2 + 1.8 * (d > 2 ? SIEGE : 1) * d ** 1.42 + Math.min(towers, d) * 0.6) * (k > 1 ? 1 + (k - 1) * Math.min(1, d / 6) : k) * this.siphonAggro(); // zor seviyeler ilk günlerde kademeli sertleşir
    budget *= (this.homeLand.foe ?? 1) * this.greatPower() * this.sealBudgetFx() * MAPS[this.map].attack * (1 + JOURNEY.attack * Math.min(JOURNEY.max, this.journey));
    if (this.lastLosses >= 2) budget *= this.level.mercy; // ağır bir geceden sonra nefes
    const w = { crawler: 5, runner: walls < 8 ? 3 : 1, brute: 1 + towers * 0.3, corruptor: 1 + lights * 0.7, spitter: 1 + walls * 0.06, burrower: 1 + walls * 0.08, shade: Math.max(0.6, 2 - lights * 0.15), drowned: 3, wing: 1 + walls * 0.06, sapper: walls >= 4 ? 1.5 : 0.4, herald: 0.9 };
    const landing = this.atSea && d >= ENEMIES.drowned.from ? this.landingSpot() : -1;
    const types = Object.keys(ENEMIES).filter((t) => ENEMIES[t].from <= Math.max(1, d + this.level.early) && (!ENEMIES[t].sea || landing >= 0)), list = [];
    while (budget > 0) {
      const can = types.filter((t) => ENEMIES[t].budget <= budget + 0.5);
      if (!can.length) break;
      let r = this.rand() * can.reduce((s, t) => s + w[t], 0), pick = can[0];
      for (const t of can) { r -= w[t]; if (r <= 0) { pick = t; break; } }
      list.push(pick);
      budget -= ENEMIES[pick].budget;
    }
    const n = Math.min(cores.length, d < 4 ? 1 : d < 9 ? 2 : 3);
    const from = [];
    const pool = [...cores];
    if (this.level.cunning && d > 2) from.push(...pool.sort((a, b) => this.guardedness(a) - this.guardedness(b)).slice(0, n).map((c) => c.id));
    while (from.length < n) from.push(pool.splice(Math.floor(this.rand() * pool.length), 1)[0].id);
    this.forecast = { list, from };
    if (list.includes('drowned')) this.forecast.landing = landing;
    for (const t of new Set(list)) if (!this.seen.includes(t)) {
      this.seen.push(t);
      if (ENEMIES[t].tell) this.say(`Bu gece yeni bir düşman geliyor. ${ENEMIES[t].tell}`, 'warning', ...this.placeOf());
    }
  }
  /** Boğulmuşların çıkacağı kıyı karesi; yoksa -1. */
  landingSpot() {
    const f = this.getField(), list = [];
    for (let i = 0; i < N * N; i++) {
      const x = i % N, y = (i / N) | 0;
      if (this.terrain[i] >= STONE || this.bmap[i] || f[i] === Infinity || Math.hypot(x - this.hx, y - this.hy) < 9) continue;
      if (DIRS.some(([dx, dy]) => inside(x + dx, y + dy) && this.open[at(x + dx, y + dy)])) list.push(i);
    }
    return list.length ? list[Math.floor(this.rand() * list.length)] : -1;
  }
  /** Köyün bu çekirdeğe bakan yanındaki savunma gücü. */
  guardedness(core) {
    const cx = core.x - this.hx, cy = core.y - this.hy, len = Math.hypot(cx, cy);
    let s = 0;
    for (const b of this.buildings) if (b.built && BUILDINGS[b.type].damage && b.type !== 'center') {
      const bx = b.x + b.w / 2 - this.hx, by = b.y + b.h / 2 - this.hy;
      if ((bx * cx + by * cy) / (len * (Math.hypot(bx, by) || 1)) > 0.6) s += b.type === 'archer' ? 1 : 2;
    }
    return s;
  }
  spawnEnemy(type, core) {
    const f = this.getField(), spots = [], land = ENEMIES[type].sea ? this.forecast?.landing ?? -1 : -1;
    if (land >= 0) { core = { x: land % N, y: (land / N) | 0 }; this.emit({ type: 'splash', x: core.x + 0.5, y: core.y + 0.5 }); }
    this.eachTile(core.x, core.y, 2.5, (i, x, y) => { if (f[i] < Infinity && !(x === core.x && y === core.y)) spots.push([x, y]); });
    const [x, y] = spots[Math.floor(this.rand() * spots.length)] ?? [core.x, core.y];
    const hp = Math.round((this.knows('dimstar') ? LORE.dim : 1) * this.sealEnemyHpFx() * ENEMIES[type].hp * (1 + Math.max(0, this.warDay - 5) * 0.06));
    this.enemies.push({ id: this.nextId++, type, x: x + 0.5, y: y + 0.5, hp, maxHp: hp, next: -1, t: 0 });
    return this.enemies[this.enemies.length - 1];
  }
  /** Geniş haritada çevresinde kimse olmayan kalıntı bekçileri uyur; saniyede bir bakılır. */
  napFoes() { if (isWide()) for (const e of this.enemies) if (e.home) e.nap = e.slow > 0 || e.hp < e.maxHp || this.villagers.some((v) => !v.inside && Math.abs(v.x - e.x) < 16 && Math.abs(v.y - e.y) < 16) || this.buildings.some((b) => Math.abs(b.x - e.x) < 14 && Math.abs(b.y - e.y) < 14) ? 0 : 1; }
  updateEnemy(e, dt) {
    const d = ENEMIES[e.type], aura = this.heraldAura(e), speed = d.speed * aura * this.adaptSpeedScale(e) * (e.slow > 0 ? TRAP.slowTo : 1) * (this.lit[tileOf(e)] && this.knows('veil') ? LORE.veil : 1) * (d.flies ? 1 : this.moatPace(e)) * (d.flies ? 1 : this.reed[tileOf(e)] ? SIGHTS.reeds.slow : 1) * (this.season.slow ?? 1) * (N > 64 && !e.home && Math.hypot(e.x - this.hx, e.y - this.hy) > MARCH.from ? this.marchFx * (N > 384 ? Math.min(MARCH.top / d.speed, MARCH.speed * (sizeOf(N).ring / MARCH.ring)) : MARCH.speed) : 1);
    e.attacking = false;
    this.moatTick(e, dt);
    this.fortifyEnemyTick(e, dt);
    if (this.featFoe(e, dt)) return;
    if (e.slow > 0) e.slow -= dt;
    if (this.phase === 'day' && !e.guard && !e.home) e.hp -= dt * (6 + e.maxHp * 0.12); // gün ışığı yakar
    if (d.flies && !e.home && this.wingMove(e, speed, dt)) return;
    if (!d.flies && !e.home && this.decoyPull(e, speed, dt)) return;
    if (e.type === 'corruptor') {
      e.t += dt;
      if (e.t > 1.5) { e.t = 0; const i = tileOf(e); if (!this.lit[i] && this.terrain[i] !== WATER) this.corrupt[i] = 1; }
    }
    if (e.type === 'warden' && this.slam(e, dt)) return;
    for (const v of this.villagers) if (d.dps && !v.inside && !v.under && Math.hypot(v.x - e.x, v.y - e.y) < ((v.guard && !v.rest) || v.job?.kind === 'scout' ? GUARD.reach : 0.9)) {
      v.hp -= d.dps * dt * (this.owns(v, 'charm') ? BAZAAR.charm : 1) * this.armorOf(v) * this.stanceArmorFx(v) * this.plateArmorFx(v) * this.siegeArmorFx(v) * (this.rallied(v) ? BANNER.armor : 1) * (v.mount ? RIDE.armor : 1) * (v.guard ? this.boon('shoulder') : 1) * (1 - SKILL.guardArmor * this.rank(v, 'guard')); e.attacking = true; e.face = v.x < e.x ? -1 : 1;
      return;
    }
    if (d.dps && !e.home) for (const o of this.dogs) if (Math.hypot(o.x - e.x, o.y - e.y) < 1.2) {
      o.hp -= d.dps * dt; e.attacking = true; e.face = o.x < e.x ? -1 : 1;
      return;
    }
    if (e.home) { // kalıntı bekçisi: yuvasından ayrılmaz
      let t = null, td = Infinity;
      for (const v of this.villagers) {
        const k = Math.hypot(v.x - e.x, v.y - e.y);
        if (!v.inside && k < td && Math.hypot(v.x - e.home.x, v.y - e.home.y) < 4.5) { t = v; td = k; }
      }
      const o = { x: e.home.x + ((e.id % 3) - 1) * 0.9, y: e.home.y + ((e.id % 2) - 0.5) }, step = { x: e.x, y: e.y, face: e.face };
      this.stepToward(step, (t ?? o).x, (t ?? o).y, speed * dt);
      if (this.terrain[tileOf(step)] < STONE && !this.bmap[tileOf(step)]) { e.x = step.x; e.y = step.y; e.face = step.face; }
      return;
    }
    const tx = Math.floor(e.x), ty = Math.floor(e.y);
    let prey = null;
    if (d.range) prey = this.nearest(e, this.buildings.filter((b) => !this.isSoft(b.type) && rectDist(tx, ty, b) <= d.range));
    else prey = this.buildings.find((b) => (b.type === 'center' || this.isTower(b.type) || b.type === 'light' || b.type === 'lookout' || b.type === 'dock' || b.type === 'device') && rectDist(tx, ty, b) <= 1);
    if (!prey) {
      const f = e.type === 'burrower' ? this.getDigField() : this.getField();
      if (e.next < 0 || f[e.next] === Infinity) {
        let best = -1, bf = f[at(tx, ty)];
        const start = Math.floor(this.rand() * 4);
        for (let k = 0; k < 4; k++) {
          const [dx, dy] = DIRS[(start + k) % 4], nx = tx + dx, ny = ty + dy;
          if (inside(nx, ny) && f[at(nx, ny)] < bf) { bf = f[at(nx, ny)]; best = at(nx, ny); }
        }
        if (best < 0) return;
        e.next = best;
      }
      prey = this.byId.get(this.bmap[e.next]);
      if (prey && (this.isSoft(prey.type) || (e.type === 'burrower' && (this.isWall(prey.type) || prey.type === 'gate')))) prey = null;
      if (!prey) {
        const c = this.ice?.[e.next] ? ICE.siege : this.ford[e.next] && !this.bmap[e.next] ? RIVER.ford : this.hill[e.next] === 2 ? HILL.pace : this.road[e.next] ? 0.75 : this.terrain[e.next] === FOREST ? 1.5 : this.corrupt[e.next] ? 0.85 : 1;
        if (this.stepToward(e, (e.next % N) + 0.5, ((e.next / N) | 0) + 0.5, (speed / c) * dt)) { if (this.phase === 'night') this.markMarch(e.next); e.next = -1; }
        return;
      }
    }
    e.attacking = true;
    const px = prey.x + prey.w / 2, py = prey.y + prey.h / 2;
    e.face = px < e.x ? -1 : 1;
    if (d.range) {
      e.t += dt;
      if (e.t >= 1.5) { e.t = 0; this.emit({ type: 'spit', x: e.x, y: e.y, tx: px, ty: py }); this.hurtBuilding(prey, d.dps * 1.5); }
    } else { this.featThorn(prey, e, dt); this.hurtBuilding(prey, d.dps * aura * (e.type === 'sapper' && this.isBarrier(prey.type) ? CITADEL.sapperWall : 1) * dt); }
    e.next = -1;
  }
  /** Çekirdek bekçisi: yakınında bina ya da köylü varsa durup çevresine vurur. */
  slam(e, dt) {
    const x = Math.floor(e.x), y = Math.floor(e.y);
    const hit = this.buildings.filter((b) => !this.isSoft(b.type) && rectDist(x, y, b) <= WARDEN.reach);
    const folk = this.villagers.filter((v) => !v.inside && !v.under && Math.hypot(v.x - e.x, v.y - e.y) <= WARDEN.reach);
    if (!hit.length && !folk.length) { e.t = Math.min(e.t, WARDEN.every / 2); return false; }
    e.attacking = true; e.t += dt;
    if (e.t < WARDEN.every) return true;
    e.t = 0;
    this.emit({ type: 'slam', x: e.x, y: e.y, radius: WARDEN.reach + 0.5 });
    for (const v of folk) v.hp -= WARDEN.villager * this.armorOf(v) * this.stanceArmorFx(v) * this.plateArmorFx(v) * (1 - SKILL.guardArmor * this.rank(v, 'guard'));
    for (const b of hit) { this.hurtBuilding(b, WARDEN.building); if (this.over) break; }
    return true;
  }
  get trapWear() { return TRAP.wear * (this.knows('traps') ? 0.5 : 1); }
  buildPace(b) { return this.guildFx('build') * (this.knows('crane') ? LORE.crane : 1) * (1 + this.steamAt(b, ENGINE.build)); }
  updateTrap(b, dt) {
    b.cool -= dt;
    if (b.cool > 0 || b.hp < b.maxHp * this.trapWear * 0.99) return; // yıprandı: köylüler kurana kadar kapalı
    const on = this.enemies.filter((e) => e.hp > 0 && !ENEMIES[e.type].flies && Math.floor(e.x) === b.x && Math.floor(e.y) === b.y);
    if (!on.length) return;
    for (const e of on) { e.hp -= TRAP.damage * (this.knows('traps') ? LORE.trap : 1); e.slow = TRAP.slow; }
    b.hp = Math.max(1, b.hp - b.maxHp * this.trapWear); b.cool = TRAP.cooldown;
    this.emit({ type: 'trap', x: b.x + 0.5, y: b.y + 0.5 });
  }
  /** Gölgeler karanlıkta kulelere görünmez; saldırırken ele verir. */
  visible(e) { return e.type !== 'shade' || this.knows('shadowbane') || e.attacking || !!this.lit[tileOf(e)] || !!this.beam[tileOf(e)] || this.beaconReveals(e) || this.airshipReveals(e) || this.flareReveals(e); }
  inMoat(e) { const b = this.byId.get(this.bmap[tileOf(e)]); return b?.type === 'moat' && b.built; }
  /** Kulenin vuruşu; devirdiği düşmanı kuleye yazar. */
  strike(b, e, dmg) { const alive = e.hp > 0; e.hp -= dmg * this.adaptHitScale(b, e) * this.ammoHitScale(b, e) * this.flareDmgFx(e) * this.museumWarFx() * this.outpostWarFx(b.x, b.y) * this.alchemyWarFx() * this.runeDmgAt(b) * this.foeHitScale(b, e) * this.frailK(e) * this.armedFx(b) * this.powderFx(b) * this.loreHit(b, e, dmg) * (b.charm >= this.day ? b.charmK : 1) * (e.hp >= e.maxHp ? this.boon('volley') : 1); if (alive && b.lv > 1) this.featHit(b, e, dmg); if (alive && e.hp <= 0) { b.kills = (b.kills ?? 0) + 1; this.endgameOnTowerKill(b); } }
  aimOf(b) { return b.aim ?? (b.type === 'ballista' ? 'strong' : 'front'); }
  /** Bu gecenin saldırı planı: tür -> sayı. */
  raidTally() { const n = {}; for (const t of this.forecast?.list ?? []) n[t] = (n[t] ?? 0) + 1; return n; }
  reapEnemies() {
    let dead = 0;
    for (const e of this.enemies) if (e.hp <= 0) {
      dead++;
      this.deed('kill', 1, this.villagers.find((v) => v.guard && v.hp > 0));
      this.emit({ type: 'kill', x: e.x, y: e.y, enemy: e.type });
      if (this.phase !== 'day') { this.gain('mana', 0.5); this.res.gold += this.boon('loot', 0); this.markSlain(e.x, e.y); }
      this.adaptOnKill(e);
      this.alchemyOnKill(e);
      this.endgameOnKill(e); this.recordBattleKill(e.x, e.y);
      this.sapperBoom(e);
      if (e.type === 'warden') {
        this.gain('mana', WARDEN.mana); this.mood(WARDEN.mood);
        const slayer = this.villagers.filter((v) => v.hp > 0 && !v.inside && Math.hypot(v.x - e.x, v.y - e.y) <= 7).sort((a, b) => Number(!!b.guard) - Number(!!a.guard) || Math.hypot(a.x - e.x, a.y - e.y) - Math.hypot(b.x - e.x, b.y - e.y))[0];
        if (slayer) this.crownHero(slayer, 'warden');
        this.say('Çekirdek bekçisi yıkıldı! Çekirdeği artık korumasız.', 'good', e.x, e.y);
        this.emit({ type: 'treasure', x: e.x, y: e.y });
      }
    }
    const cleared = this.enemies.some((e) => e.ruin && e.hp <= 0);
    if (dead) { this.stats.killed += dead; this.enemies = this.enemies.filter((e) => e.hp > 0); }
    if (cleared) this.markLairs();
  }

  updateTower(b, d, dt) {
    b.cool -= dt * this.hornRateFx() * this.festNightFx() * this.wartimeRateFx() * this.clockTowerFx(b) * (d.grid ? Math.max(0.2, (b.pw ?? 0) * this.fitness(b) * (b.push ? GRID.push.pace : 1)) : 1) * (this.buildingCorrupted(b) ? 0.5 : 1) * (b.eye ? LOOKOUT.haste : 1) * (b.rung > this.now ? b.rungK : 1) * (1 + this.loreFx('rate'));
    if (d.mana) b.dim = this.res.mana < d.mana;
    if (b.cool > 0) return;
    const cx = b.x + b.w / 2, cy = b.y + b.h / 2, range = this.reachOf(b), minR = d.minRange ?? 0, damage = this.damageOf(b.type, b.lv);
    const targets = this.enemies.filter((e) => {
      if (e.hp <= 0 || (d.around && ENEMIES[e.type].flies)) return false;
      const dist = Math.hypot(e.x - cx, e.y - cy);
      return dist <= range && dist >= minR && (d.sees || b.eye || this.visible(e));
    });
    let t = null, chain = null;
    if (targets.length) {
      this.ammoPrepare(b);
      if (b.type === 'mortar') this.mortarPrepare(b);
      const shotDmg = damage * this.mortarDamageScale(b) * this.temperDmgFx(b) * this.starportTowerFx() * this.lordOpsTowerFx() * this.devotionFightFx();
      b.lock = this.knows('lockshot') && (b.shots = (b.shots ?? 0) + 1) % LORE.lock === 0;
      const f = this.getField();
      const near = (a) => targets.filter((e) => Math.hypot(e.x - a.x, e.y - a.y) <= d.splash);
      if (d.around) for (const e of targets) this.strike(b, t = e, shotDmg); // kazan: çevresindeki herkes
      else if (d.chain) { // şimşek yakındaki düşmana sıçrar
        if (b.dim) { b.cool = 0.5; return; }
        this.res.mana -= d.mana ?? 0;
        t = this.pickTarget(b, targets, f); chain = [t];
        while (chain.length < d.chain) {
          const o = chain.at(-1), next = this.enemies.filter((e) => e.hp > 0 && !chain.includes(e) && Math.hypot(e.x - o.x, e.y - o.y) <= d.leap).sort((p, q) => Math.hypot(p.x - o.x, p.y - o.y) - Math.hypot(q.x - o.x, q.y - o.y))[0];
          if (!next) break; chain.push(next);
        }
        chain.forEach((e, i) => this.strike(b, e, shotDmg * 0.85 ** i));
      } else if (d.splash) { // en kalabalık yer
        const fresh = d.slow ? targets.filter((e) => !(e.slow > 0.4)) : targets; // buz önce yavaşlamamış olana
        const crowd = (fresh.length ? fresh : targets).map(near).reduce((a, c) => (c.length > a.length ? c : a));
        t = crowd[0];
        for (const e of crowd) { this.strike(b, e, shotDmg); if (d.slow) e.slow = Math.max(e.slow ?? 0, d.slow); }
        if (b.type === 'mortar') this.onMortarHit(b, t, crowd);
      } else this.strike(b, t = this.pickTarget(b, targets, f), shotDmg);
      if (b.lv > 1) this.featShot(b, d, t, targets, shotDmg);
    } else {
      const core = !d.around && !d.slow && !d.chain && this.cores.find((c) => c.hp > 0 && Math.hypot(c.x + 0.5 - cx, c.y + 0.5 - cy) <= range);
      const ghost = !core && !d.around && !d.slow && !d.chain && this.ghosts?.find((g) => g.hp > 0 && Math.hypot(g.x - cx, g.y - cy) <= range);
      const levi = !core && !ghost && !d.around && !d.slow && !d.chain && this.naval?.leviathan?.hp > 0 && Math.hypot(this.naval.leviathan.x - cx, this.naval.leviathan.y - cy) <= range ? this.naval.leviathan : null;
      const cyst = !core && !ghost && !levi && !d.around && !d.slow && !d.chain && this.cysts.find((c) => c.hp > 0 && Math.hypot(c.x + 0.5 - cx, c.y + 0.5 - cy) <= range);
      const wc = !core && !ghost && !levi && !cyst && !d.around && !d.slow && !d.chain && this.warcamp?.hp > 0 && Math.hypot(this.warcamp.x + 0.5 - cx, this.warcamp.y + 0.5 - cy) <= range ? this.warcamp : null;
      const cb = !core && !ghost && !levi && !cyst && !wc && !d.around && !d.slow && !d.chain && this.citadelBoss?.hp > 0 && Math.hypot(this.citadelBoss.x + 0.5 - cx, this.citadelBoss.y + 0.5 - cy) <= range ? this.citadelBoss : null;
      if (!core && !ghost && !levi && !cyst && !wc && !cb) { b.cool = 0.15; return; }
      if (core) {
        this.hurtCore(core, damage * 0.4 * (1 + (b.lv > 2 ? this.feat(b, 'core') : 0)));
        t = { x: core.x + 0.5, y: core.y + 0.5 };
      } else if (ghost) {
        this.hurtGhost(ghost, damage);
        t = { x: ghost.x, y: ghost.y };
      } else if (levi) {
        this.hurtLeviathan(damage);
        t = { x: levi.x, y: levi.y };
      } else if (cyst) {
        this.hurtCyst(cyst, damage * 0.6);
        t = { x: cyst.x + 0.5, y: cyst.y + 0.5 };
      } else if (wc) {
        this.hurtWarcamp(damage * 0.6);
        t = { x: wc.x + 0.5, y: wc.y + 0.5 };
      } else {
        this.hurtCitadel(damage * 0.6);
        t = { x: cb.x + 0.5, y: cb.y + 0.5 };
      }
    }
    b.cool = d.cooldown;
    if (chain) return this.emit({ type: 'zap', x: cx, y: cy - 1.6, pts: chain.map((e) => [e.x, e.y]) });
    this.emit({ type: d.around ? 'oil' : d.slow ? 'frost' : d.splash ? 'rock' : b.type === 'ballista' ? 'bolt' : 'arrow', x: cx, y: cy - 0.5, tx: t.x, ty: t.y });
  }
  pickTarget(b, targets, f) {
    const how = this.aimOf(b), v = how === 'front' ? (e) => f[tileOf(e)] : how === 'strong' ? (e) => -e.hp : (e) => e.hp;
    return targets.reduce((a, e) => (v(e) < v(a) ? e : a));
  }
  updateLight(b, dt) {
    const R = Math.max(3, this.rangeOf('light', b.lv) + this.lensLightBonus(b) - this.lightDimOf(b)), every = PURIFY.every / (this.knows('dawnfire') ? TECH_FX.purifySpeed : 1) / (1 + this.loreFx('purify')) / (b.gem ? USES.glow : 1) / (this.walks('lantern') ? PATHS.lantern.fx : 1);
    b.cool -= dt;
    const free = b.lv > 2 && this.feat(b, 'free'), hasMana = free || this.res.mana >= PURIFY.mana;
    const wax = !hasMana && this.waxKeep(b);
    b.dim = !hasMana && !wax;
    if (b.cool > 0) return;
    b.cool = every;
    let best = -1, bd = Infinity;
    this.eachTile(b.x, b.y, R, (i, x, y) => {
      const k = Math.hypot(x - b.x, y - b.y);
      if (this.corrupt[i] && k < bd) { bd = k; best = i; }
    });
    const core = this.cores.find((c) => c.hp > 0 && Math.hypot(c.x - b.x, c.y - b.y) <= R);
    const cyst = this.cysts.find((c) => c.hp > 0 && Math.hypot(c.x - b.x, c.y - b.y) <= R);
    if ((best < 0 && !core && !cyst) || b.dim) return;
    if (wax) { if (best >= 0) this.cleanseAt(best, false); return; }
    if (!free) this.res.mana -= PURIFY.mana * (this.knows('condense') ? LORE.thrift : 1);
    if (best >= 0) this.cleanseAt(best, !!b.gem);
    if (cyst) this.hurtCyst(cyst, CORE.burn * every * 1.4);
    if (core) this.hurtCore(core, CORE.burn * every * this.sealCoreBurnFx() * (b.gem ? USES.glow ** 2 : 1) * (1 + this.loreFx('purify')) ** 2 * (this.knows('dawnfire') ? TECH_FX.coreBurn : 1) * (this.walks('dawn') ? PATHS.dawn.fx : 1));
  }
  wardenOf(c) { return this.enemies.find((e) => e.core === c.id && e.hp > 0); }
  hurtCore(c, dmg) {
    c.hit = 1; this.breakPact();
    if (this.wardenOf(c)) return; // bekçisi yaşarken zarar görmez
    const temper = this.temperOf(c);
    c.hp -= dmg * (temper.burn ?? 1);
    if (!c.woke && c.hp < CORE.hp * WARDEN.wakeAt) {
      c.woke = true; c.hp = CORE.hp * WARDEN.wakeAt;
      const e = this.spawnEnemy('warden', c);
      e.guard = true; e.core = c.id; e.hp *= temper.warden ?? 1; e.maxHp = e.hp;
      this.say(`Çekirdek bekçisi uyandı! ${ENEMIES.warden.tell}`, 'critical', c.x, c.y);
      this.emit({ type: 'warden', x: e.x, y: e.y });
      return;
    }
    if (c.hp > 0) return;
    c.hp = 0;
    this.emit({ type: 'coredeath', x: c.x + 0.5, y: c.y + 0.5 });
    for (const v of this.adults) this.remember(v, 'Bir çekirdeğin söndüğünü gördü');
    this.eachTile(c.x, c.y, 7, (i) => { this.corrupt[i] = 0; this.taint[i] = 0; });
    this.mood(15 + (temper.mood ?? 0));
    for (const [k, n] of Object.entries(temper.gift ?? {})) this.gain(k, n);
    if (this.free) return this.riftClosed(c);
    const left = this.cores.filter((k) => k.hp > 0).length;
    this.say(left ? `Bir karanlık çekirdeği yok edildi. Kalan: ${left}` : 'Son çekirdek de söndü!', 'good', c.x, c.y);
    this.chronicle(left ? `${temper.name} çekirdek söndü. Geriye ${left} kaldı.` : 'Son çekirdek söndü, karanlık bitti.', 'light');
    this.lordLoses(left); if (left) this.findLost('Sönen çekirdeğin altında', c.x, c.y);
    if (!left) return this.end(true, 'Karanlık geri çekildi, toprak yeniden sizin.');
    // Bu geceki saldırı planında sönmüş çekirdek kalmasın.
    if (this.forecast) { this.forecast.from = this.forecast.from.filter((id) => id !== c.id); if (!this.forecast.from.length) this.forecast.from = [this.cores.find((k) => k.hp > 0).id]; }
    for (const s of this.spawnQueue) if (s.core === c.id) s.core = this.cores.find((k) => k.hp > 0).id;
  }

  spreadStep() {
    const front = [];
    // Yalnız karanlığa komşu kareler sınanır; sıra korunur ki aynı zar aynı kareyi seçsin.
    const edge = new Set(); for (let i = this.corrupt.indexOf(1); i >= 0; i = this.corrupt.indexOf(1, i + 1)) for (let d = 0; d < 4; d++) { let x = i % N, y = (i / N) | 0; for (let k = 0; k < 6; k++) { x += DIRS[d][0]; y += DIRS[d][1]; if (!inside(x, y)) break; const j = at(x, y); if (!this.corrupt[j]) edge.add(j); if (!this.stream[j]) break; } }
    for (const i of [...edge].sort((a, b) => a - b)) {
      if (this.corrupt[i] || this.lit[i] || this.terrain[i] === WATER) continue;
      const x = i % N, y = (i / N) | 0;
      for (let d = 0; d < 4; d++) {
        const nx = x + DIRS[d][0], ny = y + DIRS[d][1];
        let k = 0, fx = nx, fy = ny; while (k++ < 5 && inside(fx, fy) && this.stream[at(fx, fy)]) { fx += DIRS[d][0]; fy += DIRS[d][1]; } // karanlık nehri atlar
        if (inside(fx, fy) && this.corrupt[at(fx, fy)]) { front.push(i); break; }
      }
    }
    for (const c of this.cores) if (c.hp > 0 && front.length) {
      c.creep = (c.creep ?? 0) + (this.temperOf(c).spread ?? 1);
      for (; c.creep > 0.999; c.creep--) {
      // Üç adaydan köye en yakını: karanlık köye doğru sürünür.
      let best = -1, bd = Infinity;
      for (let k = 0; k < 3; k++) {
        const i = front[Math.floor(this.rand() * front.length)], d = Math.hypot((i % N) - this.hx, ((i / N) | 0) - this.hy);
        if (d < bd) { bd = d; best = i; }
      }
      if (best >= 0) this.corrupt[best] = 1;
      }
    }
  }

  // ---------- zaman ----------
  get now() { return this.day * DAY_LEN + this.clock; }
  startDusk() {
    this.phase = 'dusk';
    this.scars.fill(0);
    this.stats = newStats();
    this.stats.corruptAtDusk = this.corruptCount;
    this.dine();
    this.feastDusk();
    this.feedHerds(); this.feedHorses();
    this.feedDogs(); this.duskDevices();
    const chill = this.move ? 0 : Math.max(this.season.heat ?? 0, 0) + (this.homeLand.heat ?? 0), heat = this.hasClimateDome() ? 0 : Math.ceil(chill * (this.sky === 'blizzard' ? SKY.blizzardHeat : 1) * this.boon('hearth') * this.villagers.filter((v) => !this.owns(v, 'scarf') && !this.clad(v)).length), warmed = chill && Math.max(0, heat - this.snug() - this.heated() - this.runeWarmth() - this.feastWarmth() - this.festWarmth() - this.climateWarmth());
    if (heat) {
      const wool = Math.min(Math.floor(this.res.wool ?? 0), Math.ceil(warmed / HERD.warm)), cold = this.coalHeat(Math.max(0, warmed - wool * HERD.warm));
      if (wool) this.res.wool -= wool; // yün giyen odun yakmaz
      const burnt = Math.min(cold, Math.floor(this.res.wood));
      this.res.wood -= burnt;
      this.cold = burnt < cold;
      if (burnt < cold) { this.mood(-Math.ceil(COLD_MOOD * (cold - burnt) / heat)); this.say(`Odun yetmedi, ${cold - burnt} köylü üşüyor. Moral düştü.`, 'critical', ...this.placeOf('storage')); }
    }
    if (this.forecast.from.some((id) => !this.cores.some((c) => c.id === id))) this.callOff(); // eski kayıtta yönsüz kalmış saldırı
    if (this.isGreat()) this.emit({ type: 'great' });
    this.say(`${this.isGreat() ? 'Büyük gece başlıyor' : 'Akşam oluyor'}. ${!this.forecast.from.length ? 'Bu gece sakin' : 'Saldırı yönü: '}${this.forecast.from.map((id) => this.approach(this.cores.find((c) => c.id === id))).join(', ')}${this.forecast.landing >= 0 ? ' ve deniz' : ''}.`, 'warning', ...((c) => (c ? [c.x, c.y] : this.placeOf()))(this.cores.find((c) => c.id === this.forecast.from[0])));
    this.iceDusk(); this.goodsDusk(); this.powderDusk(); this.featDusk(); this.hallDusk(); this.socialDusk(); this.nomadDusk(); this.alliesArrive();
  }
  direction(c) {
    const a = Math.atan2(c.y - this.hy, c.x - this.hx);
    return ['doğu', 'güneydoğu', 'güney', 'güneybatı', 'batı', 'kuzeybatı', 'kuzey', 'kuzeydoğu'][(Math.round(a / (Math.PI / 4)) + 8) % 8];
  }
  startNight() {
    this.phase = 'night'; for (const v of this.villagers) if (!this.move && !v.inside && !v.under && !v.guard && !v.ride && !v.away && !this.onVigil(v) && Math.hypot(v.x - this.center.x, v.y - this.center.y) > 5) this.suffer(v, 'dark', 3); this.lorePulse(); this.expireAsks(); this.lordNight();
    const { list, from } = this.forecast;
    this.spawnQueue = list.map((type, k) => ({ at: TIME.day + TIME.dusk + 1 + (k / list.length) * TIME.night * 0.5, type, core: from[k % from.length] }));
    if (this.move) return; // kervanın gecesi ayrıdır: campNight
    this.cystNight();
    this.ghostNight();
    this.navalNight();
    this.beaconNight();
    this.raidNight();
  }
  startDay() {
    this.settleDawn();
    recordDawn(this);
  }
  settleDawn() {
    this.phase = 'day'; this.clock = 0;
    this.greatDawn();
    for (const v of this.villagers) if (v.guard) { this.train(v, 'guard', SKILL.nightXp); v.nights = (v.nights ?? 0) + 1; this.deed('watch', 1, v); }
    const stored = this.meals;
    this.spoil();
    this.stats.spoiled = stored - this.meals;
    this.murrain(); const culled = this.tendHerds(); this.bloodDawn(); this.seedDawn(); this.featDawn();
    this.wildDawn(); this.wilds2Dawn(); this.foalDawn(); this.landDawn();
    this.outbreak();
    const born = this.families();
    const s = this.stats, room = this.housing - this.villagers.length;
    let came = 0;
    if (room > 0 && this.meals >= this.villagers.length * 0.5 && this.morale >= 25) {
      came = Math.min(room, Math.max(0, (this.morale > 70 ? 2 : 1) + this.level.migrants - born.length)); // doğum, göçmenin yerini alır
      if (came) came = Math.min(room, came + this.cityGuests() + (this.live('radio') ? 1 : 0) + this.boon('guest', 0) + (this.knows('welcome') ? 1 : 0) + (this.wonderOf('forum') > 2 ? 1 : 0));
      for (let i = 0; i < came; i++) this.addVillager();
    }
    this.lastLosses = s.lost.length + Math.floor(s.destroyed.filter((n) => n !== 'Duvar' && n !== 'Sur').length / 2);
    this.report = {
      day: this.day, killed: s.killed, lost: [...s.lost], gone: [...(s.gone ?? [])], bornIds: born.map((v) => v.id), destroyed: [...s.destroyed], ruined: [...(s.ruined ?? [])], came, meat: culled, born: born.map((v) => this.fullName(v)), sick: this.villagers.filter((v) => v.sick).length, deals: this.fair.today, turnover: this.fair.turnover,
      spread: this.corruptCount - s.corruptAtDusk, advice: '',
    };
    if (this.rebuild !== 'off') this.report.rebuilt = this.planRuined(this.rebuild === 'walls');
    if (born.length && !this.chron.some((q) => q.first)) { this.chronicle(`Köyün ilk bebeği ${this.tag(born[0])} doğdu.`, 'pop'); this.chron.at(-1).first = 1; }
    const before = this.season;
    this.day++;
    for (const v of this.villagers) if (this.day - v.born === FAMILY.adult) this.comeOfAge(v);
    this.thirstDawn(); this.socialDawn(); this.storeDawn(); this.nightDawn(); this.communeDawn(); this.groveDawn(); this.ecologyDawn(); this.forgeDawn(); this.goodsDawn(); this.waterDawn(); this.belowDawn(); this.abyssDawn(); this.subterrDawn(); this.undertradeDawn(); this.pestDawn(); this.iceDawn(); this.mineDawn(); this.gridDawn(); this.trailsDawn(); this.cityDawn(); this.wonderDawn(); this.upkeep(); this.loreDawn(); this.dawnTribes(); this.openBazaar(); this.cheer(); this.mood(this.pride()); this.weather(); this.dawnOrders(); this.dawnAllies(); this.dawnInvent(); this.nomadDawn(); this.relicDawn(); this.powersDawn(); this.devotionDawn(); this.runesDawn(); this.politicsDawn();
    if (this.day === ALLY.from) this.say('Komşu köylerden selam geldi. Gelişim ekranındaki Komşular sekmesinden hediye ve takas yapabilirsin.', 'good', ...this.placeOf());
    if (this.season !== before) { this.say(`${this.season.name} geldi. ${this.season.text}`, 'warning', ...this.placeOf()); this.emit({ type: 'season' }); }
    this.wilt();
    if (this.season.id === 'spring') this.regrow();
    this.boonDawn();
    this.arcanumDawn();
    this.report.tax = this.collectTax(); this.congressDawn(); this.merchantDawn(); this.financeDawn(); this.plagueDawn(); this.archDawn(); this.airshipDawn(); this.biomeDawn(); this.artisanDawn(); this.bellDawn(); this.grid2Dawn(); this.botanyDawn(); this.megaDawn(); this.potionDawn(); this.worldEventsDawn(); this.clockDawn(); this.archiveDawn(); this.saltworksDawn(); this.autohubDawn(); this.starportDawn(); this.cultureDawn(); this.endgameDawn(); this.lordOpsDawn(); this.checkHonors();
    this.hired = 0; this.driftPrices();
    if (this.ship) { this.say('Ticaret gemisi iskeleye yanaştı. Akşama kadar iyi fiyat veriyor.', 'good', ...(this.has('harbor') ? this.placeOf('harbor') : this.placeOf('dock'))); this.emit({ type: 'ship' }); }
    this.voyageDawn();
    this.realmDawn(); this.moveDawn();
    this.navalDawn();
    this.skyDawn();
    this.weatherOpsDawn();
    this.dynastyDawn();
    this.kinshipDawn();
    this.guildsDawn();
    this.guildhallDawn();
    this.bardDawn();
    this.rollEvent();
    this.report.advice = this.advice();
    this.riftDawn(); this.citadelDawn(); this.legacyDawn(); this.taintDawn(); this.adaptDawn(); this.outpostDawn(); this.bargeDawn(); this.soilDawn(); this.alchemyDawn(); this.ethosDawn(); this.constitutionDawn(); this.makeForecast(); this.lordDawn(); this.frontierDawn(); this.wardDawn(); this.tourDawn(); this.studyDawn(); this.treatyDawn(); this.starWatch(); this.mindDawn(); this.roomDawn(); this.judge(); this.council(); this.woeDawn(); this.ageWoes(); this.neighboursDawn();
  }
  /** Köylü şu an bunu neden yapıyor? */
  reason(v) {
    const j = v.job, r = this.res, low = (k) => r[k] < this.cap * 0.3;
    if (v.scare > this.now) return 'yakında düşman var';
    if (v.rest) return v.sick ? 'hasta' : 'yaralı';
    if (!j) return null;
    if (j.kind === 'barter') return `${this.person(j.with)?.name} ile, ${GOODS[v.buy]?.name.toLocaleLowerCase('tr')} için`;
    if (j.kind === 'scout' || j.kind === 'heal') return null;
    if (j.tile !== undefined && this.planTiles.has(j.tile)) return 'planlanan binaya yer açıyor';
    if (j.kind === 'wood' && this.season.id === 'autumn' && r.wood < this.villagers.length * 4) return 'kış için odun gerekiyor';
    if (j.kind === 'food') { const k = this.cropOf(this.byId.get(j.id)); if (this.meals < this.dinner) return 'akşama yemek yetmiyor'; if (FOODS[k] && r[k] < this.cap * 0.15) return `${GROUPS[FOODS[k].group[0]]} azaldı`; }
    if (j.kind === 'store') return { move: j.why === 'freight' ? 'araç uzak şantiyeye götürecek' : j.why === 'site' ? 'şantiye oraya yakın' : 'o depo bu mala ayrıldı', rats: 'depoda fare var', tidy: 'depo dağılmış', count: 'günlük sayım' }[j.act];
    if (j.haul) return 'büyük esere malzeme taşıyor'; if (j.drop) return 'şantiye malzeme bekliyor';
    if (j.kind === 'build') { const b = this.byId.get(j.id); return !b ? null : b.fire > 0 ? 'yangın var' : !b.built ? 'yeni bina' : b.to ? 'malzeme değişimi' : b.up !== undefined ? 'yükseltme' : 'onarım'; }
    if (this.byId.get(j.id)?.push) return 'burada iş yoğunlaştırıldı';
    if (this.phase === 'dusk' && v.trait === 'diligent') return 'çalışkan, eve en son o döner';
    if (low(j.kind)) return 'depoda az kaldı';
    if (j.wild && this.wild.find((a) => a.id === j.wild)?.mark) return 'sen işaretledin';
    if (this.rank(v, this.tradeOf(j)) >= 2) return 'bu işin ustası';
    if (this.talent(v, j.kind) > 0) return 'bu işe yatkın';
    return this.priority[j.kind] === 3 ? 'önceliği yüksek' : null;
  }
  /** Göç kafilesi: seçilenler, genleri ve iki kuşak soyları yeni köye taşınır. */
  caravan(ids) {
    const keep = new Set(ids.flatMap((id) => [...this.forebears(id)])), no = new Map([...keep].sort((a, b) => a - b).map((id, i) => [id, i + 1])), shift = this.day - 1, tree = {};
    for (const id of keep) {
      const t = this.tree[id];
      if (t) tree[no.get(id)] = { ...t, p: t.p.filter((p) => no.has(p)).map((p) => no.get(p)), b: t.b - shift, ...(t.d ? { d: t.d - shift, x: undefined, y: undefined } : {}) }; // mezarı eski köyde kaldı
    }
    const folk = ids.map((id) => this.person(id)).filter(Boolean).map((v) => ({
      id: no.get(v.id), name: v.name, clan: v.clan, genes: v.genes, skill: v.skill, trait: v.trait, gift: v.gift, knack: v.knack, rose: v.rose, coin: v.coin, own: v.own, ware: v.ware, born: v.born - shift, mate: ids.includes(v.mate) ? no.get(v.mate) : 0, nights: v.nights ?? 0,
      mem: [...(v.mem ?? []).map((m) => ({ ...m, day: 0, who: m.who?.filter(([, , id]) => no.has(id)).map(([a, n, id]) => [a, n, no.get(id)]) })), { day: 1, text: 'Eski köyünden göçtü' }].slice(-MOURN.memories),
    }));
    return { folk, tree, dogs: this.dogs.map(({ breed, name, mix, line, g, m, n }) => ({ breed, name, mix, line, g, m, n })), journey: this.journey + 1, heirlooms: [...(this.legacy?.picked ?? [])] };
  }
  /** Köylünün bugünkü çalışma gücü: tokluk ve sofra. */
  vigor(v, kind) {
    return this.wonderResonanceWorkFx() * this.cultureWorkFx() * this.memorialWorkFx() * this.legacyWorkFx(kind) * this.megaWorkFx() * this.autohubWorkFx() * this.festWorkFx(kind) * this.clockCraftFx(kind) * this.potionFarmFx(kind) * this.plagueWorkFx() * this.cultureFx(kind) * this.heritageWorkFx(v, kind) * this.biomeWorkFx(kind) * this.groundFx(v, kind) * this.bellWorkFx() * this.feastWorkFx() * (kind === 'craft' ? this.runeWorkAt(this.byId.get(v.job?.id)) : 1) * (kind === 'craft' || kind === 'stone' ? this.guildFx('smith') : 1) * (this.owns(v, 'ring') ? 1.05 : 1) * (kind === 'lore' && this.owns(v, 'book') ? 1.1 : 1) * this.dynastyFx(v, kind) * this.homeFx(v) * this.degreeWork(v, kind) * this.wardWork(v, kind) * (kind === 'craft' ? (this.walks('factory') ? PATHS.factory.fx : 1) * (this.law('industry') ? LAW_FX.industry : 1) * this.workZone(this.byId.get(v.job?.id)) : 1) * (this.walks('toil') ? PATHS.toil.fx : 1) * (kind === 'build' ? this.boon('hands') : 1) * this.trait(v, 'work', 1) * (this.owns(v, 'tool') ? BAZAAR.tool : 1) * (1 + HEREDITY.step * this.talent(v, kind)) * this.bloodWork(v, kind) * (1 + this.loreFx('work')) * (this.isElder(v) ? this.elderFx : 1) * (shows(v, 'gloom') ? HEREDITY.gloomDay : 1) * (this.mourns(v) ? MOURN.work : 1)
      * (v.sick ? HEALTH.work : 1) * (v.hungry ? TABLE.hungry : 1) * (this.table?.kinds >= 3 ? TABLE.fit : 1) * RATIONS[this.table?.ration ?? 1].work;
  }
  /** Köylünün bir akşamlık öğünü. */
  portionOf(v) { return v.trek ? 0 : appetite(v) * this.trait(v, 'eat', 1) * (this.isChild(v) ? FAMILY.kidMeal : 1); }
  get dinner() { return this.villagers.reduce((s, v) => s + this.portionOf(v), 0) * RATIONS[this.ration].eat * (this.custom('pantry') ? 0.95 : 1) * (this.custom('pot') ? 1.04 : 1) * this.potFx; }
  /** Akşam sofrası: besin grupları eşit paylaşılır; hazır yemek önce, balıkta taze olan önce yenir. */
  dine() {
    const need = this.dinner, left = { grain: 0, fish: 0, veg: 0, fruit: 0, animal: 0, stew: 0 }, order = { grain: ['bread', 'food'], fish: ['fish', 'smoked'], veg: ['veg', 'dried'], fruit: ['fruit'], animal: ['milk', 'meat', 'egg', 'jerky'], stew: ['stew'] }, ate = { ...left };
    for (const g in order) left[g] = order[g].reduce((s, k) => s + this.mealsOf(k), 0);
    let short = need;
    for (let round = 0; round < 6 && short > 1e-9; round++) { // biten grubun payını kalanlar üstlenir
      const open = Object.keys(left).filter((g) => left[g] - ate[g] > 1e-9), part = short / open.length;
      if (!open.length) break;
      for (const g of open) { const n = Math.min(part, left[g] - ate[g]); ate[g] += n; short -= n; }
    }
    let raw = 0;
    for (const g in order) { let n = ate[g]; for (const k of order[g]) { const m = Math.min(n, this.mealsOf(k)); if (!m) continue; n -= m; this.res[k] = Math.max(0, this.res[k] - m * (FOODS[k].ready ? 1 : this.meal)); if (!FOODS[k].ready) raw += m; } }
    const share = { grain: ate.grain + ate.stew / 2, fish: ate.fish, veg: ate.veg + ate.stew / 2, fruit: ate.fruit, animal: ate.animal }, total = need - short;
    const kinds = Object.keys(GROUPS).filter((g) => share[g] > 0 && share[g] >= total * TABLE.share);
    // Önce çocuklar, sonra bekçiler, sonra dün aç kalanlar yer.
    const line = this.villagers.filter((v) => !v.trek).sort((a, b) => this.turn(a) - this.turn(b));
    let hungry = 0, food = total / RATIONS[this.ration].eat + 1e-6;
    for (const v of line) {
      food -= this.portionOf(v);
      if (food >= -1e-6) { v.hungry = 0; continue; }
      hungry++; v.hungry = (v.hungry ?? 0) + 1;
    }
    if (hungry) { this.shareBread(); for (const v of line) if (v.hungry > 1) v.hp -= VILLAGER.starveDamage * this.level.hunger; }
    this.table = { kinds: hungry ? 0 : kinds.length, groups: kinds, hungry, ration: this.ration };
    this.stats.eaten = total;
    if (hungry) {
      this.mood(-3 * hungry);
      this.say(`Yemek yetmedi: ${hungry} köylü aç kaldı. İkinci gece de aç kalan can kaybeder.`, 'critical', ...this.placeOf('storage'));
      this.reapVillagers('açlık');
    } else this.mood((this.table.sweet = this.honeyed()) + 4 + (raw < 1e-9 ? BREAD_MOOD : 0) + TABLE.mood[kinds.length] + RATIONS[this.ration].mood + (kinds.length >= 3 ? Math.min(2, this.villagers.filter((v) => this.acts(v, 'glutton')).length) : 0));
  }
  turn(v) { return (this.isChild(v) ? 0 : v.guard ? 1 : 2) - (v.hungry ? 0.5 : 0); }
  spoil() {
    const k = (this.season.spoil ?? 1) * (this.knows('cellar') ? 0.5 : 1) * (this.knows('salt') ? LORE.salt : 1) * (this.live('coldstore') ? MODERN.cold : 1) * this.saltworksSpoilFx() * this.winterSpoilFx() * this.cool() * this.coolFeat();
    const salt = this.salted(Object.keys(FOODS).reduce((s, f) => s + (this.res[f] ?? 0) * FOODS[f].spoil * k * this.storeSpoilFx(f), 0));
    for (const f in FOODS) if (FOODS[f].spoil && this.res[f]) this.res[f] *= 1 - FOODS[f].spoil * k * salt * this.storeSpoilFx(f);
  }
  /** İlkbaharda orman kenarı boş çayıra yayılır. */
  regrow(most = REGROW.max) {
    let n = 0;
    for (let k = 0; k < REGROW.tries && n < most; k++) {
      const i = Math.floor(this.rand() * N * N), x = i % N, y = (i / N) | 0;
      if (this.terrain[i] !== GRASS || this.hill[i] === 2 || this.reed[i] || this.bmap[i] || this.road[i] || this.corrupt[i] || this.planTiles.has(i) || Math.hypot(x - this.hx, y - this.hy) < 7) continue;
      if (this.ruins.some((r) => rectDist(x, y, r) < 2) || this.cores.some((c) => c.x === x && c.y === y)) continue;
      if (!DIRS.some(([dx, dy]) => inside(x + dx, y + dy) && this.terrain[at(x + dx, y + dy)] === FOREST)) continue;
      this.terrain[i] = FOREST; this.amount[i] = REGROW.amount; this.fruit[i] = this.ripe[i] = 0; n++;
    }
    if (n) this.field = this.regions = null;
  }

  // ---------- ekonomi ----------
  has(type) { return this.buildings.some((b) => b.type === type && b.built); }
  /** Bugün ticaret gemisi limanda mı? */
  get ship() { return this.atSea && this.day % (this.has('lighthouse') ? SEA.shipEvery : SHIP.every) === 0 && this.phase === 'day' && (this.has('dock') || this.has('harbor')); }
  get canTrade() { return !this.over && (this.has('market') || this.ship); }
  /** LOT kadar malın altın fiyatı. Gemi varken makas daralır. */
  price(k) {
    const v = PRICES[k] * (this.market[k] ?? 1), m = this.ship ? SHIP : MARKET, k2 = this.knows('numbers') ? LORE.fair : 0;
    const buy = Math.ceil(v * m.buy * (1 - k2));
    const cFx = this.congressSellFx();
    const raw = Math.max(1, Math.floor(v * m.sell * (1 + k2) * (this.has('airport') ? TOUR.sale : 1) * this.biomeTradeBonus() * cFx));
    return { sell: cFx > 1 ? Math.min(raw, Math.max(1, Math.floor(buy / MARKET.step))) : raw, buy };
  }
  trade(k, buy) {
    const no = (reason) => ({ ok: false, reason }), p = this.price(k), r = this.market[k] ?? 1;
    if (!this.canTrade) return no('Pazar ya da gemi gerekli');
    if (buy) {
      if (this.res.gold < p.buy) return no('Altın yetersiz');
      if (this.res[k] >= this.cap) return no('Depo dolu');
      this.res.gold -= p.buy; this.res[k] += LOT; this.market[k] = Math.min(MARKET.max, r * MARKET.step);
    } else {
      if (this.res[k] < LOT) return no(`En az ${LOT} gerekli`);
      this.res[k] -= LOT; this.res.gold += p.sell; this.market[k] = Math.max(MARKET.min, r / MARKET.step);
    }
    this.emit({ type: 'deal' });
    return { ok: true };
  }
  driftPrices() {
    for (const k of Object.keys(PRICES)) {
      const r = this.market[k] ?? 1, to = this.season.price[k] ?? 1;
      this.market[k] = Math.max(MARKET.min, Math.min(MARKET.max, (r + (to - r) * MARKET.pull) * (1 + ((k === 'clay' ? this.prand() : EXTRA.includes(k) ? roll01(this.seed, this.day, 80 + EXTRA.indexOf(k)) : this.rand()) - 0.5) * 2 * MARKET.jitter)));
    }
  }
  taxOf(level = this.tax) { return Math.floor(this.taxHeads() * this.degreeFx('economist') * this.ethosTaxFx() * this.charterTaxFx() * this.cultureTaxFx() * (this.ledBy('trade') ? MAYOR.trade : 1) * (this.law('levy') ? LAW_FX.levy : 1) * TAX[level].rate * (0.5 + this.morale / 200) * (this.knows('numbers') ? LORE.tax : 1)); }
  collectTax() {
    if (!this.has('market')) return 0;
    const n = this.taxOf();
    this.res.gold += n; this.mood(TAX[this.tax].mood);
    return n;
  }
  canHire() {
    if (!this.has('market')) return { ok: false, reason: 'Pazar gerekli' };
    if (this.phase !== 'day') return { ok: false, reason: 'Göçmen gündüz gelir' };
    if (this.hired >= SERVICE.settlers) return { ok: false, reason: 'Bugünlük bu kadar' };
    if (this.housing <= this.villagers.length) return { ok: false, reason: 'Evler dolu' };
    return this.res.gold < SERVICE.settler ? { ok: false, reason: 'Altın yetersiz' } : { ok: true };
  }
  hire() {
    const c = this.canHire();
    if (c.ok) { this.res.gold -= SERVICE.settler; this.hired++; this.say(`${this.tag(this.addVillager())} köye katıldı.`, 'good', ...this.placeOf()); this.emit({ type: 'deal' }); }
    return c;
  }
  get repairCost() {
    const lost = this.buildings.reduce((s, b) => s + (b.built ? b.maxHp - b.hp : 0), 0);
    return lost < 1 ? 0 : SERVICE.repairBase + Math.ceil(lost / SERVICE.repairHp);
  }
  repairAll() {
    const n = this.repairCost;
    if (!this.has('market')) return { ok: false, reason: 'Pazar gerekli' };
    if (!n) return { ok: false, reason: 'Hasarlı bina yok' };
    if (this.res.gold < n) return { ok: false, reason: 'Altın yetersiz' };
    this.res.gold -= n;
    for (const b of this.buildings) if (b.built) b.hp = b.maxHp;
    this.emit({ type: 'deal' });
    return { ok: true };
  }
  /** Geminin duracağı açık su (3×2 karenin ortası) ya da null. */
  get shipSpot() {
    for (const b of this.buildings) if ((b.type === 'dock' || b.type === 'harbor') && b.built) for (const [dx, dy] of DIRS) {
      const x = b.x + dx * 3 - (dx ? 0 : 1), y = b.y + dy * 3;
      let ok = true;
      for (let ty = y; ty < y + 2; ty++) for (let tx = x; tx < x + 3; tx++) if (!inside(tx, ty) || this.terrain[at(tx, ty)] !== WATER || this.bmap[at(tx, ty)]) ok = false;
      if (ok) return { x: x + 1.5, y: y + 1.5 };
    }
    return null;
  }

  advice() {
    const has = (t) => this.buildings.some((b) => b.type === t), pop = this.villagers.length;
    if (!has('farm') && !has('dock') && !has('garden')) return 'Tarla yok. Yemek biterse köylüler ölmeye başlar.';
    if (this.splitVillage()) return 'Binalar köyü ikiye bölmüş, köylüler yüklerini depoya getiremiyor. Bir binayı yıkıp yol aç.';
    if (this.meals < pop) return 'Bu akşama yetecek yemek yok. Yemek önceliğini yükselt.';
    if (this.season.id === 'autumn' && this.seasonLeft <= 2 && (this.meals < pop * 3 || this.res.wood < pop * 3)) return `Kış ${this.seasonLeft} gün sonra. Yemek biriktir, her akşam için ${pop} odun ayır.`;
    if (!this.buildings.some((b) => this.isTower(b.type))) return 'Hiç kulen yok. Saldırı yönüne bir okçu kulesi kur.';
    if (this.stats.destroyed.length > 3) return 'Hat delindi. Kulelerin önüne duvar ör.';
    if (this.canAdvance().ok) return 'Yeni bir çağa hazırsınız. Gelişim ekranını aç ve yolunu seç.';
    if (this.housing <= pop) return 'Evler dolu. Yeni ev kurmadan göçmen gelmez.';
    if (!has('shrine')) return 'Mana üretmiyorsun. Tapınak kur, sonra ışık kulesi dik.';
    if (!has('light')) return 'Karanlık yayılıyor. Işık kulesi onu durdurur.';
    if (this.res.mana < 10) return 'Mana az. Işık kuleleri manasız arındıramaz.';
    if (this.day > 5 && !has('market') && ['wood', 'stone', 'food'].some((k) => this.res[k] >= this.cap * 0.9)) return 'Depon doldu. Pazar kurup fazlasını altına çevir.';
    if (this.atSea && !has('dock')) return 'Kıyıya iskele kur. Balık kışın da çıkar, üç günde bir gemi gelir.';
    if (this.day > 6 && !has('bakery') && pop >= 14 && this.meals < pop * 3) return 'Köy kalabalıklaştı. Fırın kurarsan aynı yemek iki kat köylü doyurur.';
    if (this.buildings.some((b) => b.lv === 2) && !has('sawmill')) return 'Üçüncü seviye tahta ve kesme taş ister. Bıçkıhane ve Taş Atölyesi kur.';
    if (this.day > 8 && !this.buildings.some((b) => b.lv > 1) && this.res.wood > this.cap * 0.6) return 'Malzemen birikti. Bir binaya tıklayıp seviyesini yükselt.';
    if (this.ruins.length && has('barracks') && this.day > 4) return 'Bekçilerin var. Haritadaki kalıntılardan birini sabah erkenden keşfet.';
    if (this.day > 4 && this.table?.kinds === 1) return has('garden') ? 'Sofrada tek çeşit yemek var. İskele kur ya da Pazardan balık al.' : 'Sofrada tek çeşit yemek var. Bahçe kurarsan moral yükselir.';
    const ill = this.villagers.filter((v) => v.sick).length;
    if (ill && !has('infirmary')) return `${ill} köylü hasta ve hastalık bulaşıyor. Şifahane kur.`;
    if (this.graves.length > 2 && !has('graveyard')) return 'Kayıplar köyü üzüyor. Mezarlık acıyı hafifletir.';
    if (this.season.id === 'autumn' && this.day > 5 && !this.snug() && !has('claypit')) return 'Kerpiç ve taş evler kışın odun tasarrufu sağlar. Suyun yanına Kil Ocağı kurabilirsin.';
    if (this.age >= 1 && this.day > 5 && !has('windmill') && !has('boiler')) return 'Zanaat Çağı makineleri açtı. Makine sekmesinden Yel Değirmeni, Güç Direği ve Buharlı Testere kur, odun köylüsüz gelsin.';
    if (this.res.fish > 60 && !has('smokehouse')) return 'Balık her gün bozuluyor. Tütsühane kurarsan kışa kalır.';
    if (this.day > 7 && has('garden') && has('farm') && !has('kitchen')) return 'Aşevi, tahıl ve sebzeyi bozulmayan yahniye çevirir.';
    if (this.season.id === 'autumn' && this.pens.length && this.res.food < this.pens.reduce((s, b) => s + this.fodderOf(b), 0) * 6) return 'Hayvanlar kışın çok yer. Tahıl biriktir ya da sürüden birkaçını kes.';
    if (this.day > 5 && has('farm') && !has('pen')) return 'Çevrede yabani hayvanlar var. Tarlanın yanına Ağıl kur, çobanlar onları evcilleştirsin. Süt ve yumurta sofrayı zenginleştirir, gübre tarlayı besler.';
    if (this.day > 3 && !this.dogs.length && this.wild.some((a) => a.type === 'dog') && this.res.food > 40) return 'Sahipsiz bir köpek dolaşıyor. Tıkla ve evcilleştir, köye katılsın.';
    if (this.haul > 9) return 'Köylüler yükü uzağa taşıyor. Ormanın ya da kayalığın yanına Depo kur, yerini Depolar katmanında gör (L).';
    if (!has('library') && pop >= 9) return 'Bilge Evi kurup araştırma yaparsan köy kalıcı olarak güçlenir.';
    if (has('library') && !this.tech.active && this.openTechs().length) return 'Bilge Evi fikir üretiyor. T ile hazır fikirlerden birini araştırabilirsin.';
    if (!has('barracks') && pop >= 10) return 'Kışla kurarsan köylüler gece nöbet tutup kulelerin önünü keser.';
    return 'Işık kulelerini adım adım çekirdeğe yaklaştır. Yanlarına okçu koy.';
  }

  /** Bir adım. quota: kalabalık köyde iş ve yol aramaları tek adıma yığılıp takılma yapmasın diye sonraki adımlara yayılır. */
  step(dt = DT) { this.quota = { seeks: QUOTA, routes: QUOTA }; try { this.stepAll(dt); } finally { this.quota = null; } }
  stepAll(dt) {
    if (this.over) return;
    this.focus();
    this.clock += dt;
    if (this.phase === 'day' && this.clock >= TIME.day) this.startDusk();
    else if (this.phase === 'dusk' && this.clock >= TIME.day + TIME.dusk) this.startNight();
    else if (this.phase === 'night' && this.clock >= DAY_LEN) this.startDay();
    if (this.over) return;

    while (this.spawnQueue.length && this.phase === 'night' && this.spawnQueue[0].at <= this.clock) {
      const s = this.spawnQueue.shift();
      const e = this.spawnEnemy(s.type, s.spot ?? this.cores.find((c) => c.id === s.core)), p = this.lord.plan;
      if (p?.ambush && !p.off && !s.spot) { e.hp *= LORD.ambush; e.slow = 6; } // pusudan yaralı çıkar
    }
    this.timers.spread += dt;
    if (this.timers.spread >= (this.phase === 'night' ? SPREAD.night : SPREAD.day) / (this.knows('seal') ? LORE.seal : 1) * this.boon('still') / (this.level.spread * this.megaSpreadFx() * this.sealSpreadFx())) { this.timers.spread = 0; this.spreadStep(); }

    this.timers.plan = (this.timers.plan ?? 0) + dt;
    if (this.timers.plan >= PLAN.every) { this.timers.plan = 0; if (this.plans.length) this.runPlans(); if (this.lifts.length) this.runLifts(); }
    this.timers.grid = (this.timers.grid ?? 0) + dt;
    if (this.timers.grid >= GRID.tick) { this.timers.grid = 0; this.gridTick(); }
    this.timers.muster = (this.timers.muster ?? 0) + dt;
    if (this.timers.muster >= 1) { this.timers.muster = 0; this.tally(); this.useHold(); this.thirstTick(); this.socialTick(); this.spotTick(); this.realmTick(); this.dutyCall(); this.napFoes(); this.musterGuards(); if (this.horses.length) this.assignHorses(); this.kinTick(); this.watchAge(); this.lookAround(); this.runQueue(); this.checkOrders(); this.expireAsks(); this.mageTick(); this.loreTick(); this.featTick(); this.cityTick(); this.hallTick(); this.merchantTick(); this.skyTick(); this.opticsTick(); this.autohubTick(); }
    if (this.fallen) this.fleeTo(); if (this.errands.length) this.errandTick(dt); if (this.move) this.moveTick(dt);
    for (const v of this.villagers) this.updateVillager(v, dt);
    if (this.lines.length) this.updateLines(dt);
    for (const a of this.wild) this.updateWild(a, dt);
    if (this.wolves?.length) this.updateWolves(dt);
    this.updateTribes(dt); this.updateTourists(dt);
    if (this.move) [...this.horses, ...this.dogs].forEach((o, k) => this.trailBeast(o, this.villagers.length + k, dt));
    else { for (const o of this.dogs) this.updateDog(o, dt); for (const h of [...this.horses]) this.updateHorse(h, dt); }
    for (const s of [...this.surges]) this.updateSurge(s, dt); if (this.barges?.length) this.updateBarges(dt); this.waterTick(dt); this.mindTick(dt); if (this.circle.talk) this.councilTick();
    for (const e of this.enemies) { if (e.nap) continue; if (e.hp > 0) { this.updateEnemy(e, dt); this.scorch(e, dt); } if (this.over) return; }
    this.updatePowers(dt); if (this.pol.caravans.length) this.updateCaravans(dt); if (this.convoys?.length) this.updateConvoys(dt);
    this.reapVillagers('saldırı'); this.reapDogs();
    for (const b of [...this.buildings]) {
      if (b.hit > 0) b.hit -= dt;
      if (!b.built) continue;
      if (b.type === 'dam') this.updateDam(b, dt);
      if (b.fire > 0 || b.spark !== undefined) this.updateFire(b, dt);
      const d = BUILDINGS[b.type];
      if (b.type === 'device') this.updateDevice(b, dt);
      if (d.damage) this.updateTower(b, d, dt);
      else if (d.light) this.updateLight(b, dt);
      else if (b.type === 'trap') this.updateTrap(b, dt);
    }
    this.reapEnemies();
    if (this.cysts.length) this.cystTick(dt);
    if (this.smokes?.length) this.adaptTick(dt);
    if (this.ghosts?.length) this.seaTick(dt);
    if (this.naval?.galleons?.length || this.naval?.leviathan) this.navalTick(dt);
    this.fortifyTick(dt);
    this.airshipTick(dt);
    this.nightOpsTick();
    for (const c of this.cores) if (c.hp > 0 && c.hit > 0) { // saldırılan çekirdek kendini savunur
      c.hit -= dt * 0.3;
      c.defend += dt;
      if (c.defend >= CORE.defendEvery * (this.temperOf(c).defend ?? 1)) {
        c.defend = 0;
        this.spawnEnemy(this.day > 5 && this.rand() < 0.3 ? 'spitter' : 'crawler', c).guard = true;
      }
    }
  }

  // ---------- kayıt ----------
  save() {
    const o = { packed: 1, saveVersion: SAVE_VERSION, time: [TIME.day, TIME.dusk, TIME.night] };
    for (const k of PLAIN) o[k] = this[k];
    for (const k of ARRAYS) o[k] = pack(this[k]);
    return JSON.stringify(o);
  }
  static get fields() { return PLAIN; }
  static load(json) {
    const o = JSON.parse(json);
    if (o.saveVersion !== SAVE_VERSION) throw new Error(`Desteklenmeyen kayıt sürümü: ${o.saveVersion}`);
    if (o.packed) for (const k of ARRAYS) if (o[k]) o[k] = unpack(o[k]);
    const w = new World(null);
    w.size = Math.round(Math.sqrt(o.terrain.length)); w.focus();
    for (const k of PLAIN) w[k] = o[k];
    w.tech = { ...freshTech(), ...w.tech }; // teknoloji öncesi kayıtlar
    w.age ??= 0; w.paths ??= []; w.told ??= 0; w.orders ??= []; w.lastOrder ??= -1; w.granted ??= 0; w.chron ??= []; if (!w.allies) w.meetAllies(); // çağ öncesi kayıtlar
    w.difficulty ??= 'normal';
    { const was = o.time ?? [150, 20, 75], now = [TIME.day, TIME.dusk, TIME.night], move = (t) => { let a = 0, b = 0; for (let k = 0; k < 3; k++) { if (t <= a + was[k] || k === 2) return b + ((t - a) / was[k]) * now[k]; a += was[k]; b += now[k]; } }; // gün uzunluğu değiştiyse saat aynı orana taşınır
      if (was.some((n, k) => n !== now[k])) { w.clock = move(w.clock); for (const q of w.spawnQueue ?? []) q.at = move(q.at); } }
    if (!w.city) w.freshCity(); w.lines ??= []; w.far ??= false; w.toldFar ??= false; // ulaşım öncesi kayıtlar
    w.priority = { ...DEFAULT_PRIORITY, ...w.priority };
    for (const k of ARRAYS) w[k] = o[k] ? Uint8Array.from(o[k]) : new Uint8Array(N * N);
    w.saplings ??= []; if (!w.circle) w.freshCircle(); w.indexRigs(); w.groveTold ??= 0; // fidanlık öncesi kayıtlar
    w.markFavs(); w.places ??= []; w.sights ??= []; w.fogLeft = w.fog.reduce((s, v) => s + v, 0); // tepe öncesi kayıtlar
    w.prng ??= (w.seed ^ 0x3c6ef372) >>> 0; w.fair ??= { today: 0, turnover: 0, total: 0 }; // huy ve alışveriş öncesi kayıtlar
    const old = !w.ruins; // ustalık, olay ve kalıntı öncesi kayıtlar
    w.event ??= null; w.lastEvent ??= 0; w.ruins ??= [];
    w.grng ??= (w.seed ^ 0x5bd1e995) >>> 0; w.tree ??= {}; w.wish ??= null; w.graves ??= []; w.journey ??= 0; w.haul ??= 0; w.bedless ??= 0; w.cold ??= false; w.autosell ??= true; w.sold ??= null; w.soldOnce ??= false; w.nextSale ??= 0; // aile öncesi kayıtlar
    for (const v of w.villagers) { v.skill ??= {}; if (!v.genes) w.settle(v); }
    for (const v of w.villagers) if (!v.trait && !w.isChild(v)) w.giveTrait(v);
    for (const b of w.buildings) b.lv ??= 1; // seviye öncesi kayıtlar
    for (const k of [...RAW, ...REFINED, ...EXTRA]) w.res[k] ??= 0; w.table ??= null; w.ration ??= 1; // üretim zinciri öncesi kayıtlar
    w.vigil ??= 1; for (const b of w.buildings) if (b.type === 'farm' && !b.grain) b.grain = 'wheat'; // gece vardiyası ve tahıl öncesi kayıtlar
    w.plans ??= []; w.markPlans();
    w.map ??= 'valley'; w.market ??= {}; w.tax ??= 1; w.hired ??= 0; w.res.gold ??= 0; // harita ve ekonomi öncesi kayıtlar
    w.seen ??= Object.keys(ENEMIES).filter((t) => ENEMIES[t].from <= w.day);
    w.river ??= null; w.surges ??= []; w.rootsCut ??= 0; w.iceBreak ??= false; w.mapWater(); w.reindex(); w.mapIce();
    w.commune ??= freshCommune(); w.rings ??= []; w.taleT ??= 0; w.sorng ??= (w.seed ^ 0x6a09e667) >>> 0; w.jug ??= w.jugCap; w.store ??= freshStore(); w.strng ??= (w.seed ^ 0x1b56c4e9) >>> 0; w.dogs ??= []; w.nrng ??= (w.seed ^ 0x2f6e2b1) >>> 0; if (!w.wild) w.populate(); // yaban hayatı öncesi kayıtlar
    if (old) { w.placeRuins(); w.markLairs(); }
    if (!w.inv) w.freshInvent(); if (!w.lord) w.freshLord(); if (!w.wards) w.freshPowers(); if (!w.pol) w.freshPolitics(); // icat ve Efendi öncesi kayıtlar
    if (!w.belowOn) { w.belowOn = 1; for (const b of w.buildings) if (hasFloor(b.type)) b.easy = true; }
    if (!w.forge) w.outfit(); // aletler öncesi kayıtlar
    w.ledger = restoreLedger(w);
    w.boons ??= []; w.boonDue ??= 0; w.offer ??= null; w.lifts ??= []; w.rebuild ??= 'walls';
    if (!w.camps) w.placeCamps(); else w.markCamps(); // komşu yurtları öncesi kayıtlar
    w.toldIron ??= 0; if (!w.lodes) w.placeLodes(); if (!w.basins) w.placeBasins(); // özel mallar ve havzalar öncesi kayıtlar
    if (!w.horses) { w.horses = []; if (!w.wild.some((a) => a.type === 'horse')) for (let i = 0, home = w.wildSpot(); i < 2; i++) w.addWild('horse', home); } // at öncesi kayıtlar
    w.cysts ??= []; w.voyage ??= null; w.ghosts ??= []; w.sky ??= null; w.dynasties ??= []; w.fallenHeroes ??= []; w.guilds ??= []; w.masterworks ??= []; w.festDay ??= 0; w.warcamp ??= null; w.campSiege ??= null; w.spies ??= []; w.citadelBoss ??= null; w.letters ??= 0; w.raceDay ??= 0; w.stagBless ??= 0; w.wolves ??= []; w.bardsongs ??= []; w.rumorDay ??= 0; w.feastDish ??= null; w.hornUntil ??= 0; w.adapt ??= freshAdapt(); w.smokes = []; w.convoys ??= []; w.barges ??= []; w.compost ??= 0; w.ashTiles ??= {}; w.counterSap ??= null; w.alchemy ??= freshAlchemy(); w.ethos ??= freshEthos(); w.finance ??= freshFinance(); w.plague ??= freshPlague(); w.arch ??= freshArch(); w.airships ??= []; w.flares = []; w.ambushDay ??= 0; w.heritage ??= freshHeritage(); w.biome ??= freshBiome(); w.artisan ??= freshArtisan(); w.bells ??= freshBells(); w.botany ??= freshBotany(); w.siegecraft ??= freshSiegecraft(); w.mega ??= freshMega(); w.potions ??= freshPotions(); w.worldEv ??= freshWorldEv(); w.clockwork ??= freshClockwork(); w.archive ??= freshArchive(); w.autohub ??= freshAutohub(); w.honors ??= []; w.endgame ??= freshEndgame(); w.naval ??= freshNaval(); w.undertrade ??= freshUndertrade(); w.constitution ??= freshConstitution(); w.weatherOps ??= freshWeatherOps(); w.starport ??= freshStarport(); w.drills ??= freshDrills(); w.guildhall ??= freshGuildhall(); w.legacy ??= freshLegacy(); w.memorial ??= freshMemorial(); w.ecology ??= freshEcology(); w.lordOps ??= freshLordOps(); w.nomadCamp ??= freshNomadCamp(); w.heatmap ??= freshHeatmap(); w.forgecraft ??= freshForgecraft(); w.culture ??= freshCulture(); w.devotion ??= freshDevotion(); w.invent2 ??= freshInvent2(); w.wonder2 ??= freshWonder2(); w.husbandry ??= freshHusbandry(); w.hydro ??= freshHydro(); if (!w.realm) { w.realm = freshRealm(w.seed); if (o.expedition?.active) { w.res.food += 25; w.res.gold += 30; } } /* eski sınır ötesi sefer: erzağı geri gelir */ w.winterPrep ??= freshWinterPrep(); w.congress ??= freshCongress(); w.wartime ??= freshWartime();
    w.hx ??= N / 2; w.hy ??= N / 2; w.oldHomes ??= []; w.move ??= null; w.moved ??= 0; w.movedOn ??= -9; w.moveAsk ??= -9; w.hiddenUntil ??= 0; w.warFar ??= 0; w.errands ??= []; w.fallen ??= null; for (const q of w.oldHomes) w.freshSister(q); w.lands = makeLands(w.seed); if (!w.yurts) w.findYurts(); w.nameSights(); // göç öncesi kayıtlar
    return w;
  }
}
for (const m of [Rivers, Land, Night, Decor, Tribes, Works, Inventions, Lords, Nomads, Powers, Politics, Lore, Hall, Merchant, Goods, Wonders, Trails, Below, Waters, Minds, Council, Rooms, Deep, Tunnels, Machines, Routes, City, Modern, After, Wards, Street, Tourism, Services, Scholars, Treaty, Mining, Sources, Grove, Forge, Breeding, Bloodlines, Feats, Neighbours, Blights, Seas, Skies, Dynasties, Guilds, Hearthcraft, Frontier, Abyss, Parliament, Citadel, Runes, Wilds2, Folklore, Arcanum, Siege, Optics, Adapt, Outposts, Barges, Soil, Climate, Subterranean, Alchemy, Ethos, Kinship, Fortifications, Finance, Plague, Archaeology, Airships, Terrace, Diplomacy2, NightOps, Heritage, Biomes, Artisan, Bells, Grid2, Botany, Siegecraft, Megaprojects, Potions, WorldEvents, Mortar, Clockwork, Archive, Saltworks, Autohub, Achievements, Festivals, Endgame, Naval, Undertrade, Constitution, WeatherOps, Starport, Drills, Guildhall, Legacy, Memorial, Ecology, LordOps, NomadCamp, Heatmap, Forgecraft, Culture, Planner, Devotion, Invent2, Wonder2, Husbandry, Hydro, Realms, Delves, Lands, Migration, Sisters, WinterPrep, Congress, Wartime, Supply, Stores, Freight, Thirst, Social, Communes, Coop]) Object.defineProperties(World.prototype, Object.getOwnPropertyDescriptors(m)); // içlerinde getter var
Object.assign(World.prototype, Wildlife, Horses, Boons, Folk, Materials, Ideas, Ages, Bonds);
