// Buluş ağacının ileri kademeleri. data.js içindeki ilk 20 buluşa eklenir.
// tier: kademe (3 = Zanaat, 4 = Demir, 5 = Aydınlanma Çağı ister), needs: aynı daldan önkoşul, also: başka daldan önkoşul,
// rival: ikisinden yalnız biri seçilir, opens: açtığı bina, fx: lore.js içindeki loreFx(anahtar) toplamına giren sayılar.
const T3 = 280, T4 = 450, T5 = 700;
export const MORE_TECHS = {
  // ---------- Savunma ----------
  flame: { name: 'Ateşli Oklar', branch: 'war', tier: 3, needs: 'bows', rival: 'gears', cost: { wood: 120, stone: 60 }, work: T3, desc: 'Okçu ve balista vurduğu düşmanı 3 saniye yakar, vuruşun %40\'ı kadar ek hasar verir.' },
  gears: { name: 'Makaralı Kurgu', branch: 'war', tier: 3, needs: 'bows', rival: 'flame', cost: { wood: 90, plank: 25 }, work: T3, fx: { rate: 0.18 }, desc: 'Bütün kuleler %18 hızlı atar.' },
  traps: { name: 'Tuzakçılık', branch: 'war', tier: 3, needs: 'masonry', cost: { wood: 110, stone: 70 }, work: T3, desc: 'Dikenli tuzak %80 sert vurur ve iki kat uzun dayanır.' },
  drill: { name: 'Talim', branch: 'war', tier: 3, needs: 'armor', cost: { wood: 90, food: 90 }, work: T3, desc: 'Her kışla bir bekçi fazla alır.' },
  lockshot: { name: 'Kilit Atış', branch: 'war', tier: 4, needs: 'bows', also: 'numbers', cost: { plank: 50, block: 30 }, work: T4, desc: 'Her kulenin beşinci atışı üç kat hasar verir.' },
  powder: { name: 'Barut', branch: 'war', tier: 4, needs: 'traps', also: 'kiln', opens: 'cannon', cost: { block: 45, mana: 40 }, work: T4, desc: 'Topçu Kulesi açılır: uzaktan, geniş bir alanı döver.' },
  militia: { name: 'Halk Milisi', branch: 'war', tier: 4, needs: 'drill', cost: { wood: 140, stone: 110 }, work: T4, desc: 'Evine çekilen yetişkinler gece pencereden taş atar. Kalabalık ev kule gibi iş görür.' },
  steel: { name: 'Çelik', branch: 'war', tier: 5, needs: 'powder', also: 'steam', cost: { block: 80, plank: 50, mana: 40 }, work: T5, fx: { tower: 0.2 }, desc: 'Kuleler %20 sert vurur. Demirci çelik takım, balta ve kazma döver: çelik takımlı bekçinin canı ve hasarı %25 daha artar.' },
  // ---------- Emek ----------
  plough: { name: 'Ağır Saban', branch: 'land', tier: 3, needs: 'water', rival: 'orchard', cost: { wood: 110, stone: 60 }, work: T3, desc: 'Saban tarifi. Tahta sabanla çalışan çiftçi %25 hızlanır. Demirci demir saban da yapar.' },
  orchard: { name: 'Meyvecilik', branch: 'land', tier: 3, needs: 'water', rival: 'plough', cost: { wood: 110, food: 70 }, work: T3, desc: 'Bahçe ve seradan her seferde 2 fazla ürün çıkar.' },
  crane: { name: 'Vinç', branch: 'land', tier: 3, needs: 'carts', cost: { wood: 140, stone: 50 }, work: T3, desc: 'Kurma ve yükseltme işleri %35 hızlanır.' },
  rails: { name: 'Raylı Yol', branch: 'land', tier: 3, needs: 'carts', cost: { wood: 130, stone: 90 }, work: T3, desc: 'Duraklar arasına ray döşenir, Buharlı Katar çalışır: çok yük alır, gece de gider.' },
  electric: { name: 'Elektrikli Hat', branch: 'land', tier: 4, needs: 'rails', also: 'glass', cost: { plank: 45, block: 30 }, work: T4, desc: 'Raylarda Elektrikli Tramvay çalışır. En hızlı araçtır, durağı enerji hattına bağlanır.' },
  forestry: { name: 'Ormancılık', branch: 'land', tier: 3, needs: 'tools', cost: { wood: 80, food: 40 }, work: T3, desc: 'Kış dışında orman her sabah birkaç kare büyür. Odun hiç tükenmez.' },
  rotation: { name: 'Nadas', branch: 'land', tier: 3, needs: 'cellar', cost: { wood: 80, food: 110 }, work: T3, desc: 'Tarlalar kışın da ilkbaharın %70\'i kadar ürün verir. Kuraklık tarlayı etkilemez.' },
  deepmine: { name: 'Derin Ocak', branch: 'land', tier: 4, needs: 'crane', cost: { plank: 50, stone: 110 }, work: T4, desc: 'Kayalar iki kat geç tükenir. Bitmiş cevher, kömür ve tuz yatakları az da olsa vermeyi sürdürür.' },
  glasshouse: { name: 'Cam Sera', branch: 'land', tier: 4, needs: 'rotation', also: 'glass', opens: 'greenhouse', cost: { plank: 45, block: 45 }, work: T4, desc: 'Sera açılır: mevsime bakmadan bol sebze verir.' },
  steam: { name: 'Buhar Gücü', branch: 'land', tier: 5, needs: 'deepmine', also: 'press', opens: 'engine', cost: { block: 70, plank: 60, mana: 30 }, work: T5, desc: 'Buhar Makinesi açılır: her sabah odun yakar, çevresindeki atölye ve şantiyeleri hızlandırır.' },
  // ---------- Işık ----------
  mirror: { name: 'Yakan Ayna', branch: 'light', tier: 3, needs: 'lens', rival: 'veil', cost: { stone: 100, mana: 50 }, work: T3, desc: 'Işık kulesinin aydınlattığı yerdeki düşman saniyede 2 can yitirir.' },
  veil: { name: 'Işık Perdesi', branch: 'light', tier: 3, needs: 'lens', rival: 'mirror', cost: { wood: 80, mana: 60 }, work: T3, desc: 'Işık kulesinin aydınlattığı yerdeki düşman %20 yavaş yürür.' },
  condense: { name: 'Mana Damıtma', branch: 'light', tier: 3, needs: 'prayer', cost: { stone: 80, mana: 60 }, work: T3, desc: 'Işık kuleleri yarı mana harcar.' },
  ritual: { name: 'Toplu Ayin', branch: 'light', tier: 4, needs: 'condense', cost: { wood: 120, mana: 90 }, work: T4, desc: 'Büyülerin alanı 1 kare genişler. Her sabah 4 inanç gelir.' },
  pulse: { name: 'Işık Dalgası', branch: 'light', tier: 4, needs: 'dawnfire', cost: { block: 40, mana: 110 }, work: T4, desc: 'Gece başlarken her ışık kulesi çevresindeki 8 bozuk kareyi birden temizler.' },
  seal: { name: 'Büyük Mühür', branch: 'light', tier: 5, needs: 'pulse', also: 'script', cost: { block: 60, mana: 150 }, work: T5, desc: 'Karanlık %40 yavaş yayılır.' },
  // ---------- Yaşam ----------
  clean: { name: 'Temiz Su', branch: 'life', tier: 3, needs: 'herbs', cost: { stone: 90, food: 50 }, work: T3, desc: 'Hastalanma olasılığı yarıya iner.' },
  midwife: { name: 'Ebelik', branch: 'life', tier: 3, needs: 'herbs', rival: 'welcome', cost: { food: 120, wood: 60 }, work: T3, desc: 'Ailelerin çocuk sahibi olma olasılığı %40 artar.' },
  welcome: { name: 'Konukseverlik', branch: 'life', tier: 3, needs: 'herbs', rival: 'midwife', cost: { food: 110, wood: 80 }, work: T3, desc: 'Göçmen geldiği sabahlar bir kişi fazla gelir.' },
  salt: { name: 'Tuzlama', branch: 'life', tier: 3, needs: 'nets', cost: { stone: 60, food: 80 }, work: T3, desc: 'Taze yemek yarı hızda bozulur.' },
  saddlery: { name: 'Eyer Ustalığı', branch: 'life', tier: 3, needs: 'breeding', cost: { wood: 120, food: 90 }, work: T3, desc: 'Atlı köylü ve bekçiler %20 daha hızlı gider, atlı bekçi hücumu yarı yarıya güçlenir.' },
  surgery: { name: 'Cerrahlık', branch: 'life', tier: 4, needs: 'medic', also: 'tools', cost: { plank: 40, food: 120, mana: 40 }, work: T4, desc: 'Şifahane varken ölümcül yara alan köylü yarı olasılıkla kurtulur.' },
  longlife: { name: 'Uzun Ömür', branch: 'life', tier: 5, needs: 'surgery', also: 'school', cost: { food: 180, mana: 110 }, work: T5, fx: { life: 0.2 }, desc: 'Yaşlılar gençler kadar hızlı çalışır. Bütün köylülerin canı %20 artar.' },
  // ---------- Bilgi ----------
  numbers: { name: 'Hesap', branch: 'mind', tier: 3, needs: 'script', cost: { wood: 80, mana: 30 }, work: T3, desc: 'Vergi %40 fazla gelir, pazarda alışveriş %10 kârlı olur.' },
  glass: { name: 'Cam Üfleme', branch: 'mind', tier: 3, needs: 'brick', cost: { stone: 100, wood: 90 }, work: T3, desc: 'Atölyeler her dört işin birinde iki kat ürün verir.' },
  debate: { name: 'Münazara', branch: 'mind', tier: 3, needs: 'script', rival: 'apprentice', cost: { wood: 90, food: 80 }, work: T3, desc: 'Köy Odası\'nda oturan her kişi her akşam araştırmaya 2 emek katar.' },
  apprentice: { name: 'Çıraklık', branch: 'mind', tier: 3, needs: 'script', rival: 'debate', cost: { wood: 110, stone: 60 }, work: T3, fx: { train: 0.25 }, desc: 'Herkes işini %25 hızlı öğrenir.' },
  press: { name: 'Matbaa', branch: 'mind', tier: 4, needs: 'school', also: 'carts', cost: { plank: 60, mana: 50 }, work: T4, fx: { lore: 0.4 }, desc: 'Araştırma %40 hızlanır.' },
  starmap: { name: 'Yıldız Haritası', branch: 'mind', tier: 4, needs: 'numbers', also: 'lens', opens: 'observatory', cost: { block: 40, mana: 80 }, work: T4, desc: 'Gözlemevi açılır: Karanlığın Efendisi\'nin planlarını önceden görür, araştırmayı hızlandırır.' },
  assembly: { name: 'İş Bölümü', branch: 'mind', tier: 5, needs: 'press', also: 'crane', cost: { plank: 80, block: 60 }, work: T5, desc: 'Her atölyede bir kişi daha çalışır.' },
  flight: { name: 'Uçan Balon', branch: 'mind', tier: 5, needs: 'starmap', also: 'steam', opens: 'balloon', cost: { plank: 80, block: 40, mana: 90 }, work: T5, desc: 'Balon Direği açılır: çok uzağı görür, uzaktaki kalabalığın üstüne ateş bırakır.' },
};
// Kadim bilgiler: her oyunda sekizinden dördü vardır. Çekirdek söndükçe ve kalıntılar keşfedildikçe biri ortaya çıkar, sonra araştırılır.
export const LOST = { per: 4, work: 160 };
export const LOST_TECHS = {
  stonesong: { name: 'Taş Şarkısı', cost: { stone: 60, mana: 60 }, desc: 'Duvar, sur ve kapılar kendi kendine onarılır.' },
  dreamweave: { name: 'Ortak Rüya', cost: { food: 80, mana: 60 }, desc: 'Köylüler uykuda da öğrenir: her sabah mesleklerinde biraz ustalaşırlar.' },
  echo: { name: 'Yankı', cost: { mana: 110 }, desc: 'Her üçüncü büyü mana harcamaz.' },
  rootpath: { name: 'Kök Yolu', cost: { wood: 90, mana: 50 }, fx: { pace: 0.2 }, desc: 'Köylüler %20 hızlı yürür.' },
  ember: { name: 'Kor Yürek', cost: { wood: 80, mana: 80 }, desc: 'Köy Ateşi dört kat sert vurur, 2 kare uzağa yetişir.' },
  shadowbane: { name: 'Gölge Kapanı', cost: { stone: 80, mana: 70 }, desc: 'Kuleler gölgeleri her yerde görür, hantal ve bekçilere %30 fazla vurur.' },
  goldvein: { name: 'Altın Damar', cost: { stone: 90, mana: 40 }, desc: 'Taş çıkaranlar arada altın bulur.' },
  dimstar: { name: 'Sönük Yıldız', cost: { mana: 130 }, desc: 'Karanlıktan çıkan düşmanlar %12 az canla doğar.' },
};
// Sonsuz araştırmalar: son çağda açılır, her seviyesi daha pahalıdır. fx bir seviyenin katkısı.
export const DEEP = { age: 3, dear: 0.3, work: 600, slow: 0.25 };
export const DEEP_TECHS = {
  deepwar: { name: 'İleri Silahlar', branch: 'war', cost: { plank: 50, block: 50 }, fx: { tower: 0.05, guard: 0.05 }, desc: 'Her seviye kule ve bekçi hasarını %5 artırır.' },
  deepland: { name: 'İleri Emek', branch: 'land', cost: { wood: 140, stone: 110 }, fx: { work: 0.04 }, desc: 'Her seviye bütün işleri %4 hızlandırır.' },
  deeplight: { name: 'İleri Işık', branch: 'light', cost: { block: 40, mana: 110 }, fx: { purify: 0.08 }, desc: 'Her seviye arındırmayı ve çekirdek yakmayı %8 hızlandırır.' },
  deeplife: { name: 'İleri Tıp', branch: 'life', cost: { food: 160, mana: 50 }, fx: { life: 0.05 }, desc: 'Her seviye köylülerin canını %5 artırır.' },
  deepmind: { name: 'İleri Bilim', branch: 'mind', cost: { plank: 50, mana: 70 }, fx: { lore: 0.08, train: 0.04 }, desc: 'Her seviye araştırmayı %8, öğrenmeyi %4 hızlandırır.' },
};
for (const t of Object.values(LOST_TECHS)) Object.assign(t, { branch: 'lost', lost: true, tier: 3, work: LOST.work });
for (const t of Object.values(DEEP_TECHS)) Object.assign(t, { deep: true, tier: 6, work: DEEP.work });
// Yaparak keşif satırları: [iş, ne kadar, fikir doğunca söylenen, ekranda ipucu]
export const MORE_DEEDS = {
  flame: ['kill', 260, 'Ateşin düşmanı nasıl korkuttuğunu görünce', 'daha çok düşman öldür'], gears: ['craft', 60, 'Atölyenin çarklarını seyrederken', 'atölyeleri çalıştır'], traps: ['kill', 180, 'Dikenlerin nasıl kapandığını izlerken', 'daha çok düşman öldür'],
  drill: ['watch', 80, 'Bekçiler sabah birlikte yürürken', 'bekçilerle nöbet tut'], lockshot: ['kill', 400, 'Aynı yere düşen okları sayarken', 'daha çok düşman öldür'], powder: ['stone', 2500, 'Kayanın içindeki sarı tozu koklarken', 'daha çok taş taşı'],
  militia: ['watch', 160, 'Pencereden savaşı izlerken', 'bekçilerle nöbet tut'], steel: ['craft', 220, 'Ocağın en sıcak yerine bakarken', 'atölyeleri çalıştır'],
  plough: ['food', 2200, 'Sabanın taşa takıldığı bir gün', 'daha çok tahıl topla'], orchard: ['food', 1700, 'Yol kenarında yaban elması yerken', 'daha çok tahıl topla'], crane: ['stone', 1300, 'Ağır bir taşı kaldıramayınca', 'daha çok taş taşı'], forestry: ['wood', 1100, 'Kesilen ormana üzülürken', 'daha çok odun taşı'],
  rails: ['stone', 1600, 'Çamura batan arabayı tahtaların üstünden geçirirken', 'daha çok taş taşı'], electric: ['craft', 130, 'Dönen çarktan sıçrayan kıvılcımı görünce', 'atölyeleri çalıştır'],
  rotation: ['food', 3000, 'Boş bıraktığı tarlanın gürleştiğini görünce', 'daha çok tahıl topla'], deepmine: ['stone', 3500, 'Kayanın altından gelen sesi dinlerken', 'daha çok taş taşı'], glasshouse: ['food', 5000, 'Karın altında yeşeren bir filizi bulunca', 'daha çok tahıl topla'], steam: ['craft', 160, 'Kaynayan kazanın kapağı zıplayınca', 'atölyeleri çalıştır'],
  mirror: ['light', 14, 'Aynadan yansıyan ışık elini yakınca', 'daha çok ışık kulesi kur'], veil: ['light', 12, 'Sisin içindeki ışığa bakarken', 'daha çok ışık kulesi kur'], condense: ['mana', 900, 'Tapınağın taşında biriken damlaları görünce', 'daha çok mana topla'], ritual: ['spell', 25, 'Büyünün sesi çoğalınca', 'daha çok büyü yap'],
  pulse: ['light', 20, 'Bütün kuleler aynı anda parlayınca', 'daha çok ışık kulesi kur'], seal: ['mana', 3000, 'Karanlığın çizgide durduğunu görünce', 'daha çok mana topla'],
  clean: ['cure', 9, 'Hastaların aynı kuyudan içtiğini fark edince', 'daha çok hasta iyileştir'], midwife: ['birth', 5, 'Zor bir doğumda yardım ederken', 'çocuklar doğsun'], welcome: ['birth', 7, 'Kapıya gelen yolcuya su verirken', 'çocuklar doğsun'], salt: ['fish', 700, 'Tuzlu kayada kuruyan balığı tadınca', 'balık tut'],
  saddlery: ['herd', 16, 'Attan düşünce', 'ağılda yavru yetiştir'], surgery: ['cure', 16, 'Derin bir yarayı dikerken', 'daha çok hasta iyileştir'], longlife: ['birth', 25, 'Dedesiyle uzun uzun konuşurken', 'çocuklar doğsun'],
  numbers: ['craft', 40, 'Ambardaki çuvalları sayarken', 'atölyeleri çalıştır'], glass: ['craft', 90, 'Ocakta eriyen kumu görünce', 'atölyeleri çalıştır'], debate: ['master', 6, 'İki usta tartışırken', 'usta yetiştir'], apprentice: ['master', 8, 'Ustasının elini izlerken', 'usta yetiştir'],
  press: ['master', 14, 'Aynı yazıyı onuncu kez kopyalarken', 'usta yetiştir'], starmap: ['spell', 40, 'Gece göğünde kayan ışığı izlerken', 'daha çok büyü yap'], assembly: ['craft', 320, 'Herkesin aynı işi bölüştüğü bir gün', 'atölyeleri çalıştır'], flight: ['craft', 420, 'Bacadan yükselen kıvılcıma bakarken', 'atölyeleri çalıştır'],
};
// Buluşla açılan binaların sayıları. heat: makinenin sabah yaktığı odun, reach: etki alanı, speed: hız payı, sight: planı görme olasılığı, lore: araştırma payı.
export const ENGINE = { heat: 12, reach: 10, speed: 0.6, build: 0.4 };
export const OBSERVATORY = { sight: 0.5, lore: 0.15, view: 30 };
// Buluş etkilerinin sayıları
export const LORE = { burn: 0.4, burnTime: 3, trap: 1.8, lock: 5, lockK: 3, stone: 2.5, stoneAt: 3.5, plough: 1.25, orchard: 2, crane: 1.35, trees: 4, winter: 0.7, scorch: 2, veil: 0.8, thrift: 0.5, spell: 1, faith: 4, pulse: 8, seal: 0.6, clean: 0.5, midwife: 1.4, salt: 0.5, saddle: 1.2, charge: 1.5, saved: 0.5, tax: 1.4, fair: 0.1, glass: 4, debate: 2, sing: 0.012, dream: 6, echo: 3, ember: 4, emberFar: 2, bane: 1.3, gold: 0.12, dim: 0.88 };
