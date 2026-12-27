// Buluşların ihtiyaca göre dizilişi. Buluşların kendisi, bedeli ve kuralları techs içinde durur; burası yalnız "ne işime yarar" sorusudur.
/** kimlik: [ad, renk dalı, resim (bina ya da mal), buluşlar, köylünün derdi]. */
export const NEEDS = {
  food: ['Yemek', 'land', 'farm', 'water nets cellar salt plough orchard rotation glasshouse fertilizer coldchain flax tractor', ['hunger', 'dry', 'thirst']],
  herd: ['Hayvan ve tohum', 'life', 'pen', 'breeding seedlore saddlery pedigree heredity', []],
  heal: ['Sağlık ve aile', 'life', 'infirmary', 'herbs medic clean midwife welcome surgery longlife vaccine clinic health', ['sick', 'alone', 'tired']],
  tower: ['Kuleler', 'war', 'archer', 'arrows bows flame gears lockshot powder steel rifling autoload artillery tesla', ['fear']],
  guard: ['Bekçi ve sur', 'war', 'barracks', 'masonry armor traps drill militia', ['fear']],
  light: ['Işık ve mana', 'light', 'light', 'lens prayer dawnfire storm mirror veil condense ritual pulse seal arclight daystar', ['dark']],
  mine: ['Odun ve maden', 'land', 'mine', 'tools forestry geology crane deepmine openpit shafts ventilation petroleum cracking', ['blunt', 'ore', 'air', 'sump']],
  craft: ['Atölye', 'mind', 'smithy', 'brick kiln glass assembly bessemer assemblyline', []],
  move: ['Ulaşım', 'land', 'stop', 'carts rails electric bicycle flight motor asphalt automobile metro aviation', ['haul', 'mud']],
  power: ['Enerji ve yapı', 'city', 'engine', 'steam dynamo concrete photon', []],
  lore: ['Bilgi', 'mind', 'library', 'script school numbers debate apprentice press starmap academy computing', []],
  town: ['Ev ve sokak', 'city', 'house', 'council zoning paving parks sanitation firemen waterworks bathhouse gaslight sewer recycling apartment skyline', ['roof', 'fire', 'flood']],
  coin: ['Para ve eğlence', 'city', 'market', 'inns stage banking postal constable gazette broadcast film', ['idle']],
};
export const needOf = (id) => Object.keys(NEEDS).find((k) => NEEDS[k][3].split(' ').includes(id));
/** Buluşu bugün kim kullanır: iş türü ya da bina türleri. Kartın "Bu köyde" satırı bundan yazılır. */
export const USED = {
  water: ['farm', 'garden'], plough: ['farm'], orchard: ['garden', 'greenhouse'], rotation: ['farm'], fertilizer: ['farm', 'garden'], tractor: ['farm'], nets: ['dock'], salt: ['dock', 'storage'], cellar: ['storage', 'center'], flax: ['weaver'], breeding: ['pen'], pedigree: ['pen'], seedlore: ['farm'], heredity: ['pen', 'farm'], saddlery: ['stable'],
  herbs: ['infirmary'], surgery: ['infirmary'], arrows: ['archer', 'ballista', 'catapult', 'cannon', 'frost', 'spark'], bows: ['archer', 'ballista'], flame: ['archer', 'ballista'], gears: ['archer', 'ballista', 'catapult', 'cannon', 'frost'], lockshot: ['archer', 'ballista', 'catapult'], masonry: ['wall', 'gate', 'barracks'], traps: ['trap'], drill: ['barracks'], militia: ['house'], tesla: ['spark'],
  lens: ['light'], dawnfire: ['light'], mirror: ['light'], veil: ['light'], condense: ['light'], pulse: ['light'], arclight: ['light'], prayer: ['shrine'], ritual: ['shrine'], deepmine: ['mine', 'openpit', 'shaft'], ventilation: ['shaft'], cracking: ['derrick'], kiln: ['sawmill', 'mason', 'bakery', 'smithy', 'weaver', 'smelter'], glass: ['sawmill', 'mason', 'bakery', 'weaver'], assembly: ['sawmill', 'mason', 'bakery', 'weaver'],
  carts: ['stop'], rails: ['stop'], electric: ['stop'], motor: ['stop'], metro: ['stop'], school: ['school'], debate: ['tavern'], press: ['library'], numbers: ['market'], paving: ['road'], parks: ['tulip', 'rose', 'daisy', 'park'],
};
