// Alt çubukta binanın ne getirdiğini kısaca anlatır. Kuralları değiştirmez, sayıları data.js'ten okur.
import { BUILDINGS, CRAFT, SOURCE, MACHINE, TRAP, MILL, ENGINE, GRID, MAGE } from './sim/data.js';

const WORDS = { // [sembol, kutudaki kısa yazı, bilgi kutusundaki açıklama]
  derrick: ['oil', 'petrol', 'Köylüsüz petrol çeker'],
  farm: ['food', 'tahıl', 'Tahıl yetiştirir'], garden: ['veg', 'sebze', 'Sebze yetiştirir'], greenhouse: ['veg', 'sebze', 'Her mevsim sebze verir'], dock: ['fish', 'balık', 'Balık tutulur'], shrine: ['mana', 'mana', 'Mana üretir'], claypit: ['clay', 'kil', 'Kil çıkarır'],
  library: ['lore', 'buluş', 'Buluş araştırır'], observatory: ['lore', '+%15', 'Araştırma %15 hızlanır'], school: ['lore', 'eğitim', 'Çocuklar mesleğine usta başlar'], market: ['gold', 'ticaret', 'Alım satım ve vergi'], tavern: ['mood', 'moral', 'Her sabah moral verir'],
  infirmary: ['herb', 'şifa', 'Yaralı ve hastaları iyileştirir'], well: ['herb', 'sağlık', 'Yakındaki evlerde hastalık %40 azalır'], graveyard: ['mood', 'yas yarı', 'Ölüm acısını yarıya indirir'], monument: ['mood', 'moral', 'Her sabah biraz moral verir'],
  cleaner: ['mood', '24 çöp', 'Çevresindeki evlerden her sabah 24 birim çöp toplar'], hotel: ['gold', '5 turist', 'Turistler gezdikleri yerlerde altın bırakır'], airport: ['gold', '+6 turist', 'Her sabah uçakla 6 turist daha gelir'], avenue: ['pop', 'hız', 'Yoldan %25 hızlı yürünür, bakan evin değeri artar'], stop: ['haul', 'hat', 'İki durak arasına araç hattı çekilir'], tunnel: ['pop', 'kısa yol', 'Köylülerin yolunu kısaltır'], passage: ['pop', 'kısa yol', 'Köylülerin yolunu kısaltır'], bridge: ['pop', 'kısa yol', 'Nehrin üstünden yol açar'], deck: ['pop', 'kısa yol', 'Su ve kayanın üstünden yol açar'], road: ['pop', 'hız ×2', 'Köylüler iki kat hızlı yürür'], stable: ['pop', 'atlar', 'Atlı köylü işine %60 hızlı gider'],
  dam: ['food', 'sulama', 'Çevresindeki toprağı sular'], herbalist: ['herb', 'ot', 'Şifalı ot toplar'], nursery: ['fruit', 'meyve', 'Ağaç diker, meyve toplar'], apiary: ['honey', 'bal', 'Her sabah bal verir'], lookout: ['threat', '+%20', 'Yakındaki kuleler %20 hızlı atar'], banner: ['threat', '+%25', 'Yakındaki bekçiler %25 sert vurur'], moat: ['defence', 'yavaşlatır', 'Düşmanı yavaşlatır'],
  channel: ['veg', 'sulama', 'Geçtiği yer nemli kalır, seli keser'], levee: ['defence', 'sel', 'Dere taşınca suyu durdurur'], barrel: ['veg', '8 kova', 'Kuraklık için su biriktirir'],
  leanto: ['wood', 'kısa yol', 'Yükü iş yerinin dibinde bırakırlar'],
  smithy: ['tool', 'alet', 'Alet ve bekçi takımı döver'],
  lighthouse: ['light', 'deniz', 'Sis açar, gemileri sıklaştırır'],
  harbor: ['fish', 'sefer', 'Açık denize keşif gemisi yollar'],
  runestone: ['mana', 'rün', 'Çevresine seçilen rün gücünü yayar, farklı taşlar bağ kurar'],
  beacon: ['threat', 'boru', 'Gece başında kuleleri %18 hızlandırır, gölgeleri açar'],
  sunmirror: ['light', 'huzme', 'Işığı seçilen yöne yansıtır; kesişen huzmeler Yakıcı Odak kurar'],
  outpost: ['defence', 'uç ocağı', 'Uzak bölgede barınak, ambar ve ana köye ikmal kervanı kurar'],
  riverport: ['haul', 'mavna', 'Nehir akıntısıyla tomruk salı, mavna ve kış kızağı yollar'],
  siphon: ['power', 'sifon', 'Karanlık Çekirdek ve çıbanlardan şebekeye bedava enerji ve mana çeker'],
  aqueduct: ['veg', 'su kemeri', 'Suyu tepelere ve kurak yaylalara taşır, çevresini sular'],
  decoy: ['threat', 'tuzak', 'Gece düşmanları kendine çeker, kırılınca patlar'],
  glassworks: ['light', 'lens', 'Kristal Lens döker; ayna, sera, fener ve gözlemevini güçlendirir'],
  belltower: ['mood', 'çan', 'Şafak hızı, gece alarmı ya da akşam ilahisi düzeni kurar'],
  geothermal: ['power', 'temiz', 'Yakıtsız, dumansız jeotermal enerji üretir ve çevresini ısıtır'],
  botanical: ['herb', 'melez', 'Ayaz Buğdayı, Altın Yonca ya da Şifa Kökü yetiştirir'],
  siegeworks: ['defence', 'kuşatma', 'Demirli Koçbaşı ve Saha Kalkanı üretir'],
  alchemist: ['herb', 'iksir', 'Cesaret, Taş Derisi ve Bereket iksirleri kaynatır'],
  mortar: ['threat', 'havan', '12,5 kareye Tahrip, Işık veya Kükürt mermisi atar'],
  clockmaker: ['gear', 'çark', 'Atölyeleri ya da mekanik kuleleri hızlandırır, cep saati ihraç eder'],
  archive: ['lore', 'tomar', 'Usta hatıratlarını saklar, Bilim/Çıraklık/Vekayiname fermanı ilan eder'],
  saltworks: ['salt', 'tuz', 'Su kıyısında tuz buharlaştırır, bozulmayı %25 azaltır ve erzak kürler'],
  workshop: ['gear', 'icat', 'Mucit yeni icatlar yapar'], sunspire: ['light', 'karanlık −', 'Karanlığı her sabah geri iter'], citadel: ['defence', 'güç', 'Kuleleri ve bekçileri güçlendirir'], forum: ['mood', 'moral', 'Morali yükseltir, göçmen çeker'], lifetree: ['herb', 'şifa', 'Yaralıları iyileştirir'], greatwheel: ['gear', 'iş hızı', 'Bütün işleri hızlandırır'],
  townhall: ['pop', 'şehir', 'Evler sınıf atlar, kararlar alınır'], park: ['mood', 'mahalle', 'Çevresindeki evlerin değerini çok artırır'], theatre: ['mood', '+2', 'Her sabah moral 2 artar, konak için gerekir'], museum: ['lore', 'sergi', 'Kadim yadigârları sergiler, turizm ve bilimi büyütür'], firehouse: ['defence', 'yangın', 'Yangını kendiliğinden söndürür'], watertower: ['pop', '14 ev', 'Yola bitişik 14 eve su verir'], bath: ['herb', 'sağlık', 'Çevredeki evlerde hastalık %30 azalır'], streetlamp: ['light', '5 kare', '5 kare çevresini aydınlatır, evlerin değerini artırır'], bank: ['gold', '%4 faiz', 'Eldeki altına her sabah %4 faiz verir'], post: ['mood', 'dostluk', 'Komşularla dostluk her sabah 1 artar'],
  factory: ['gear', 'mal', 'Seçtiğin malı köylüsüz üretir'], university: ['lore', '+%30', 'Araştırma %30 hızlanır, acemiler ders alır'], institute: ['lore', 'proje', 'Araştırmayı %15 hızlandırır, Büyük Bilim Projeleri kurar'], autohub: ['gear', 'akıllı', 'Otomatik yangın/onarım, Sıfır Atık veya Akıllı Şebeke yönetir'], starport: ['lore', 'sonda', 'Gök Sondası fırlatır, sisi dağıtır, 3 sonda Yıldız Çağını açar'], hospital: ['herb', '3 hasta', 'Her sabah 3 hastayı iyileştirir, çevresinde hastalığı azaltır'], precinct: ['gold', '−%65', 'Hırsızlığı %65 azaltır'], newsroom: ['mood', 'moral', 'Her sabah manşet yazar, iyi haber moral verir'], sunlamp: ['light', '14 kare', 'Mana istemeden 14 kare çevresini arındırır'], coldstore: ['food', 'korur', 'Yemek dörtte bir hızla bozulur'], cinema: ['mood', '+3', 'Her sabah moral 3 artar'], radio: ['pop', '+1', 'Her sabah bir göçmen fazla gelir'],
  pole: ['power', 'taşır', 'Enerjiyi makinelere taşır'], flywheel: ['power', 'saklar', `${GRID.store} birim enerji saklar`],
  pump: ['food', '+%35', 'Yakındaki tarla ve bahçeler %35 hızlanır'], autosaw: ['wood', 'odun', 'Köylüsüz odun keser'], floodlight: ['light', 'ışık', 'Gece vardiyası için aydınlatır'], drill: ['stone', 'taş', 'Köylüsüz taş ya da maden kazar'], automat: ['gear', 'iş', 'İki atölyeyi köylüsüz çalıştırır'], heater: ['wood', 'az', 'Isıttığı evler odun yakmaz'],
};
/** Getiriler: { sym, text, tip } listesi. world: açık oyun (yoksa temel sayılar), mat: seçili malzeme. */
export function gainsOf(id, world, name = (k) => k) {
  const d = BUILDINGS[id], c = CRAFT[id], out = [], add = (sym, text, tip) => out.push({ sym, text, tip }), n = (v) => String(Math.round(v * 10) / 10).replace('.', ',');
  if (SOURCE[id]) add('power', `+${SOURCE[id].make}`, `En çok ${SOURCE[id].make} enerji üretir`);
  if (MACHINE[id]?.use) add('power', `−${MACHINE[id].use}`, `Çalışırken ${MACHINE[id].use} enerji ister`);
  if (d.housing) add('pop', `+${d.housing}`, `${d.housing} kişilik yer açar`);
  if (d.cap) add('haul', `+${d.cap}`, `Depo sınırı ${d.cap} artar`);
  if (c) { for (const u of [c.use, c.also]) if (u) add(u[0], String(u[1]), `${u[1]} ${name(u[0])} harcar`); add(c.make[0], `→${c.make[1]}`, `${c.make[1]} ${name(c.make[0])} yapar`); }
  if (d.lode && id !== 'derrick') for (const k of d.gives) add(k, '', `Yatağına göre ${name(k)} çıkarır`);
  if (id === 'pen') for (const [k, t] of [['milk', 'süt'], ['egg', 'yumurta'], ['wool', 'yün'], ['meat', 'et']]) add(k, '', `Hayvanına göre ${t} verir`);
  if (d.damage) add('threat', n(world ? world.damageOf(id) : d.damage), 'Her atışta verdiği hasar');
  if (id === 'trap') add('threat', String(TRAP.damage), 'Üstüne basan düşmana verdiği hasar');
  if (d.guards) add('defence', `${d.guards} bekçi`, `${d.guards} bekçi yetiştirir`);
  if (d.light) add('light', `${d.light} kare`, `${d.light} kare çevresini arındırır`);
  if (d.glow && !WORDS[id]) add('light', `${d.glow} kare`, `${d.glow} kare çevresini aydınlatır, gece çalışılır`);
  if (d.bloom) add('mood', 'moral', 'Çiçekler arttıkça sabah morali artar');
  if (id === 'magetower') add('mana', `+${MAGE.gives}`, `Her sabah ${MAGE.gives} mana getirir`);
  if (['wall', 'rampart', 'gate'].includes(id)) add('defence', `${Math.round(world ? world.hpOf(id, 1) : d.hp)} can`, 'Düşmanı oyalar');
  if (id === 'mill') add('gear', `+%${MILL.max * 100}`, `Yakındaki atölyeleri %${MILL.max * 100}'ye kadar hızlandırır`);
  if (id === 'engine') add('gear', `%${ENGINE.speed * 100}`, `Yakındaki atölyeler %${ENGINE.speed * 100} hızlanır`);
  if (WORDS[id]) add(...WORDS[id]);
  return out;
}
