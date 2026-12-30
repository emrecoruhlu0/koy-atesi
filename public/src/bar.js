// Alt çubuğun düzeni: hangi bina hangi sekmede, hangi sırada. DOM bilmez, çizimi main.js yapar.
// Sıra ihtiyaç sırasıdır, soldaki önce gerekir. Her bina tam bir sekmededir, sekme başına en çok 12 kart (test/bar.test.js).
const row = (s) => s.split(' ');
export const BAR = {
  food: { name: 'Yemek', cards: row('farm garden dock pen kitchen bakery smokehouse dryer apiary pump greenhouse channel') },
  town: { name: 'Köy', cards: row('house storage market tavern infirmary well graveyard school coldstore barrel levee leanto') },
  war: { name: 'Savunma', cards: row('archer light wall gate barracks moat trap cauldron banner lookout rampart outpost') },
  lore: { name: 'Bilgi', cards: row('shrine library workshop device magetower observatory runestone sunmirror siphon belltower alchemist archive') },
  craft: { name: 'Atölye', cards: row('sawmill mason weaver charcoal smelter smithy glassworks siegeworks clockmaker automat steelworks factory') },
  heavy: { name: 'Ağır silah', cards: row('ballista catapult frost spark floodlight cannon coil balloon howitzer beacon decoy mortar') },
  source: { name: 'Kaynak', cards: row('claypit mine herbalist nursery aqueduct botanical saltworks autosaw drill openpit shaft derrick') },
  way: { name: 'Ulaşım', cards: row('road passage bridge deck tunnel stable lighthouse harbor riverport stop avenue airport') },
  deco: { name: 'Süs ve eser', cards: row('lantern daisy tulip lavender rose sunflower monument sunspire citadel forum lifetree greatwheel') },
  // sonradan gelenler hep sağ uca eklenir, öğrenilen yer kaymaz
  power: { name: 'Enerji', late: true, cards: row('pole mill dam windmill engine boiler flywheel reactor heater geothermal powerplant solar') },
  city: { name: 'Şehir', late: true, cards: row('townhall streetlamp park watertower bath firehouse cleaner bank post theatre hotel museum') },
  modern: { name: 'Modern', late: true, cards: row('university hospital apartment precinct newsroom cinema radio sunlamp skyscraper institute autohub starport') },
};
/** El altı rafı: oyuncunun kendi seçtiği kartlar. Kendiliğinden değişmez. */
export const SHELF = { max: 12, first: row('farm archer house shrine library garden storage light barracks wall road market') };
export const HOME = Object.fromEntries(Object.entries(BAR).flatMap(([t, q]) => q.cards.map((id) => [id, t])));
/** Kayıtlı rafı temizler: tanınmayan ve yinelenen kart düşer. */
export const shelfOf = (list) => (Array.isArray(list) ? [...new Set(list)].filter((id) => HOME[id]).slice(0, SHELF.max) : [...SHELF.first]);
/** Sekme görünür mü? Sonradan gelen sekme ilk kartı kurulabilir olunca açılır. open(id): bina şu an kurulabilir ya da kurulu. */
export const tabOpen = (tab, open) => !BAR[tab]?.late || BAR[tab].cards.some(open);

/** 27 Aralık 2026 öncesi yerler: dönen oyuncuya birkaç gün eski yeri de yazılır. */
const BEFORE = {
  'Köy': row('house storage shrine library market infirmary tavern school observatory'),
  'Üretim': row('farm garden pen stable sawmill mason bakery kitchen smokehouse dryer greenhouse engine'),
  'Su': row('bridge deck dam mill dock claypit'),
  'Süs': row('monument graveyard well lantern daisy tulip lavender rose sunflower'),
  'Mallar': row('mine charcoal smelter herbalist apiary weaver coldstore openpit shaft derrick steelworks'),
  'Eserler': row('sunspire citadel forum lifetree greatwheel'),
  'Savunma': row('wall rampart gate barracks banner moat trap'),
  'Kuleler': row('archer ballista catapult cauldron frost spark lookout light cannon balloon howitzer'),
  'Hüner': row('workshop magetower device'),
  'Makine': row('pole windmill boiler flywheel reactor pump autosaw floodlight drill automat heater coil'),
  'Ulaşım': row('tunnel passage stop road airport'),
  'Şehir': row('hotel avenue cleaner townhall park theatre firehouse watertower bath streetlamp bank post'),
  'Modern': row('powerplant factory university hospital apartment precinct newsroom solar sunlamp cinema radio skyscraper'),
};
export const WAS = Object.fromEntries(Object.entries(BEFORE).flatMap(([t, l]) => l.map((id, i) => [id, `${t} ${i + 1}`])));
