// Köy aklı: dertler, çareler, töreler ve sözler. Kuralları mind.js ve council.js uygular.
/** steps: yol işinin tuttu sayılması için günde basılma. from: ilk meclis günü, gap: iki meclis arası gün, seats: ocak başındaki kişi, reach: çağrılacak uzaklık, beat: sözler arası saniye, near: aynı derdin yarıçapı, fade: dünün derdinden kalan pay.
 *  small/big: bir işin stoktan alabileceği en büyük pay, keep: odun ve taştan her zaman ayrılan. crew: imece kişi sayısı, lay: bir karelik derme çatma işin süresi, undo: geri alma günü, judge: hüküm için bekleme.
 *  good: işe yaradı sayılan kalan dert payı, hush/hush2: reddedilen işin susma süresi, busy: aynı anda süren iş, chat: iki sohbet arası saniye, near sohbet uzaklığı ear.
 *  hands: köyün kendi iş dağıtımının sınırları, love: gönlündeki işe yatkınlık, term: başların görev süresi, laws: en çok töre, trial: törenin yoklama günü, cross: küslük sınırı, heal: barışın verdiği güven, joy: gönül hoşluğunun işe etkisi. */
export const MIND = { from: 3, gap: 2, seats: 6, reach: 15, beat: 1.9, near: 8, fade: 0.5, small: 0.2, big: 0.28, keep: 35, crew: 3, lay: 2.5, undo: 3, judge: 2, good: 0.6, hush: 5, hush2: 12, busy: 3, chat: 4, ear: 4.5, hands: [0.7, 1.5], love: 0.9, term: 4, steps: 25, laws: 3, trial: 6, cross: -30, heal: 25, joy: 0.0012 };
export const MIND_MODES = [
  { name: 'Bana sorsunlar', text: 'Köylüler dertlerini konuşur, her işi önce sana sorar.' },
  { name: 'Ufak işler onların', text: 'Taş, çakıl, bank, fener gibi ufak işleri kendileri yapar. Bina için sorar.' },
  { name: 'Köy kendi karar verir', text: 'Oylar, seçer, kurar. Senin binalarına dokunmaz, planlarının malzemesini harcamaz, son 3 günün işini geri alabilirsin.' },
];
/** need: köyün konuşmaya değer bulduğu bir günlük ağırlık. tell: dertlinin ağzından, short: kişi kartında. */
export const WOES = {
  wet: { name: 'Islak ayak', icon: 'fish', need: 40, short: 'dereden ıslanarak geçiyor', tell: ['Dereyi geçerken belime kadar ıslanıyorum.', 'Çizmem hiç kurumuyor, hep aynı geçit.'] },
  mud: { name: 'Çamurlu yol', icon: 'stone', need: 60, short: 'yolu çamur, yürümesi zor', tell: ['Şu yol çamurdan geçilmiyor.', 'Her gün aynı çamura batıyorum.'] },
  haul: { name: 'Uzak yük', icon: 'wood', need: 14, short: 'yükü uzaktan taşıyor', tell: ['Sırtımda yükle köyü boydan boya yürüyorum.', 'Yolun yarısı boşa gidiyor, depo çok uzak.'] },
  fear: { name: 'Korku', icon: 'threat', need: 12, short: 'orada canavardan kaçtı', tell: ['Orada yine karşıma çıktılar, zor kaçtım.', 'O yandan geçmeye korkuyorum.'], urgent: true },
  dark: { name: 'Karanlık yol', icon: 'light', need: 12, short: 'eve karanlıkta dönüyor', tell: ['Eve dönerken önümü göremiyorum.', 'Dün yine karanlığa kaldım.'] },
  roof: { name: 'Evsizlik', icon: 'pop', need: 9, short: 'kendi evi yok, ateş başında yatıyor', tell: ['Kaç gecedir ateşin başında yatıyorum.', 'Benim de bir çatım olsun isterim.'] },
  hunger: { name: 'Açlık', icon: 'food', need: 8, short: 'akşam aç yattı', tell: ['Dün akşam sofradan aç kalktım.', 'Bu gidişle kışı çıkaramayız.'], urgent: true },
  dry: { name: 'Susuz tarla', icon: 'veg', need: 5, short: 'tarlası susuz kaldı', tell: ['Toprak çatladı, ekin sararıyor.', 'Suyu ta uzaktan taşıyorum.'] },
  thirst: { name: 'Susuzluk', icon: 'herb', need: 5, short: 'içecek su bulamadı', tell: ['Kuyu dibini gördü, dilim damağım kuru.'], urgent: true },
  flood: { name: 'Sel', icon: 'fish', need: 6, short: 'sel malını bastı', tell: ['Dere bir gecede her şeyi aldı.', 'Su yine gelirse ne yapacağız?'], urgent: true },
  sick: { name: 'Hasta yatağı', icon: 'herb', need: 8, short: 'hasta ama yatacak şifahane yok', tell: ['Ateşim var, yatacak yer yok.'], urgent: true },
  fire: { name: 'Yangın', icon: 'threat', need: 8, short: 'yangında su bulamadı', tell: ['Çatım yanarken elim boş baktım.', 'Yakında bir su olsaydı yetişirdik.'], urgent: true },
  alone: { name: 'Yalnızlık', icon: 'mood', need: 10, short: 'konuşacak kimsesi yok', tell: ['Bütün gün kimseyle iki laf edemedim.', 'Oturacak bir yer bile yok ki dertleşelim.'] },
  ore: { name: 'Ağır cevher', icon: 'ore', need: 30, short: 'cevheri sırtında taşıyor', tell: ['Cevher belimi büktü.', 'Aşağıdan yukarı, hep sırtımızda.'] },
  air: { name: 'Boğuk hava', icon: 'coal', need: 25, short: 'ocakta nefes alamıyor', tell: ['Aşağıda mum bile yanmıyor.', 'Kazdıkça hava tükeniyor.'] },
  sump: { name: 'Su basan ocak', icon: 'fish', need: 25, short: 'ocakta su boşaltıyor', tell: ['Kazma değil kova sallıyorum.', 'Ocak doldukça doluyor.'] },
  blunt: { name: 'Kör alet', icon: 'tool', need: 14, short: 'aleti köreldi, demirci yok', tell: ['Baltam odunu değil beni yoruyor.', 'Bir demircimiz olsa işimiz yarıya iner.'] },
  tired: { name: 'Yorgunluk', icon: 'mood', need: 8, short: 'dün çok çalıştı, yorgun', tell: ['Kollarım kalkmıyor.', 'Dün hiç durmadık.'] },
  idle: { name: 'İşsiz eller', icon: 'gear', need: 90, short: 'yapacak iş bulamıyor', tell: ['Elim boş dolaşıyorum, bana göre iş yok.', 'Çalışmak istiyorum ama yer dolu.'] },
};
/** Derme çatma işler: rig dizisindeki değerleri. Üstüne bina kurulabilir. */
export const RIGS = [null,
  { id: 'stones', name: 'Basamak taşları', cost: { stone: 1 }, pace: 1.2, text: 'Köylüler dereyi ıslanmadan, daha hızlı geçer.' },
  { id: 'gravel', name: 'Çakıl yol', cost: { stone: 0.5 }, pace: 0.72, text: 'Çamuru örter, yürüyüş hızlanır.' },
  { id: 'rag', name: 'Kırmızı çaput', cost: { wood: 2 }, sight: 3, reach: 6, text: 'Çevresindekiler düşmanı daha erken görür.' },
  { id: 'bench', name: 'Bank', cost: { wood: 5 }, reach: 7, text: 'Yanından geçen durup laflar, dostluklar çabuk kurulur.' },
];
export const RIG = { stones: 1, gravel: 2, rag: 3, bench: 4 };
/** Çareler: bir ailenin adımları. Her adım, bir öncekini görmüş biri yaşıyorsa akla gelir. small: ufak iş, sorulmadan yapılabilir. */
export const CURES = {
  stones: { woe: 'wet', fam: 'cross', step: 1, small: true, name: 'Basamak taşları', pitch: 'Dereye taş dizelim, basa basa geçeriz.' },
  bridge: { woe: 'wet', fam: 'cross', step: 2, name: 'Köprü', pitch: 'Taşlar iyi oldu ama tek tek geçiyoruz. Oraya köprü kuralım.' },
  gravel: { woe: 'mud', fam: 'road', step: 1, small: true, name: 'Çakıl yol', pitch: 'Çamura çakıl dökelim, bir günlük iş.' },
  road: { woe: 'mud', fam: 'road', step: 2, small: true, name: 'Taş yol', pitch: 'Çakıl dağılıyor, bu sefer taş döşeyelim.' },
  leanto: { woe: 'haul', fam: 'store', step: 1, small: true, name: 'Sundurma', pitch: 'İş yerine küçük bir sundurma çatalım, yükü oraya bırakırız.' },
  storage: { woe: 'haul', fam: 'store', step: 2, name: 'Depo', pitch: 'Sundurma yetmiyor, oraya gerçek bir depo gerek.' },
  rag: { woe: 'fear', fam: 'guard', step: 1, small: true, name: 'Kırmızı çaput', pitch: 'Oraya kırmızı çaput bağlayalım, gören erken kaçsın.' },
  archer: { woe: 'fear', fam: 'guard', step: 2, name: 'Okçu Kulesi', pitch: 'Çaput korkutmuyor onları. Oraya bir kule dikelim.' },
  lantern: { woe: 'dark', fam: 'light', step: 1, small: true, name: 'Fener', pitch: 'Yol boyuna fener asalım.' },
  house: { woe: 'roof', fam: 'home', step: 1, name: 'Ev', pitch: 'Bir ev kuralım, kimse dışarıda yatmasın.' },
  farm: { woe: 'hunger', fam: 'food', step: 1, name: 'Tarla', pitch: 'Bir tarla daha sürelim.' },
  garden: { woe: 'hunger', fam: 'food', step: 1, name: 'Bahçe', pitch: 'Küçük bir bahçe bile sofrayı doldurur.' },
  barrelF: { woe: 'dry', fam: 'water', step: 1, small: true, name: 'Tarla fıçısı', pitch: 'Tarlanın başına fıçı koyalım, yağmur dolsun.' },
  channel: { woe: 'dry', fam: 'water', step: 2, name: 'Arık', pitch: 'Fıçı kuruyor. Dereden arık açalım, su kendi gelsin.' },
  barrel: { woe: 'thirst', fam: 'water', step: 1, small: true, name: 'Köşe fıçısı', pitch: 'Evlerin köşesine fıçı koyalım.' },
  well: { woe: 'thirst', fam: 'water', step: 2, name: 'Çeşme', pitch: 'Fıçıyla olmuyor, bir çeşme kazalım.' },
  levee: { woe: 'flood', fam: 'water', step: 1, name: 'Set', pitch: 'Dere boyuna set çekelim, bir daha basamasın.' },
  infirmary: { woe: 'sick', fam: 'care', step: 1, name: 'Şifahane', pitch: 'Hastalar yerde yatmasın, şifahane kuralım.' },
  bucket: { woe: 'fire', fam: 'water', step: 1, small: true, name: 'Yangın fıçısı', pitch: 'Çatıların yanına dolu fıçı koyalım.' },
  bench: { woe: 'alone', fam: 'home', step: 1, small: true, name: 'Bank', pitch: 'Ağacın altına bir bank koyalım, oturur konuşuruz.' },
  track: { woe: 'ore', fam: 'ore', step: 1, name: 'Tahta ray', pitch: 'Tahtadan yol yapalım, cevheri arabayla itelim.' },
  iron: { woe: 'ore', fam: 'ore', step: 2, name: 'Demir ray', pitch: 'Tahta kıymık kıymık oldu. Üstüne demir çakalım.' },
  vent: { woe: 'air', fam: 'ore', step: 1, name: 'Hava kuyusu', pitch: 'Tepeden bir hava kuyusu açalım.' },
  pumpH: { woe: 'sump', fam: 'water', step: 1, name: 'Ocak tulumbası', pitch: 'Kovayla bitmez bu su, tulumba kuralım.' },
  smithy: { woe: 'blunt', fam: 'craft', step: 1, name: 'Demirci', pitch: 'Artık bir demirci ocağımız olsun.' },
  nursery: { woe: 'idle', fam: 'green', step: 1, name: 'Fidanlık', pitch: 'Boş duracağımıza ağaç dikelim, torunlar gölgesinde oturur.' },
};
/** Töreler: köyün kendi koyduğu kurallar. woes: hangi dert birikince akla gelir. */
export const CUSTOMS = {
  homeward: { name: 'Akşam ezilmeyelim', woes: ['dark', 'fear'], icon: 'light', text: 'Uzakta çalışan, işi güneş batmadan bırakır. Karanlıkta kalan olmaz, uzak iş biraz azalır.', pitch: 'Uzağa giden gün batmadan dönsün. Bir sepet eksik olsun, canımız sağ olsun.' },
  pantry: { name: 'Kışlık ambar', woes: ['hunger'], icon: 'food', text: 'Yaz ve sonbaharda tarlaya fazla el gider, sofraya %5 az konur.', pitch: 'Bolken azıcık kısalım, kışın aç kalmayalım.' },
  rest: { name: 'Sırayla dinlenme', woes: ['tired'], icon: 'mood', text: 'Yorgun olan güne geç başlar ama dinlenmiş çalışır.', pitch: 'Dün çok çalışan bu sabah biraz geç kalksın.' },
  song: { name: 'İşte türkü', woes: ['alone', 'tired'], icon: 'mood', text: 'Yan yana çalışanlar %4 hızlanır. Türküye dalan düşmanı biraz geç görür.', pitch: 'Çalışırken türkü söyleyelim, iş hafifler.' },
  replant: { name: 'Kesen diker', woes: ['haul', 'idle'], icon: 'wood', text: 'Ağacı bitiren üç seferden birinde yerine fidan diker.', pitch: 'Orman her gün uzaklaşıyor. Kestiğimizin yerine dikelim.' },
  pot: { name: 'Ortak kazan', woes: ['hunger', 'alone', 'roof'], icon: 'food', text: 'Sofra birlikte kurulur: her sabah moral 1 artar, yemek %4 fazla gider.', pitch: 'Herkes ayrı ayrı değil, tek kazandan yiyelim.' },
};
export const POSTS = { food: 'Kiler başı', wood: 'Orman başı', stone: 'Ocak başı', build: 'Usta başı' };
export const VOICE = {
  yesOwn: ['Ben de aynısını çekiyorum, yapalım.', 'Vallahi doğru, ben de bıktım.', 'Yapalım, ben de gelirim.', 'Bunu ben söyleyecektim!', 'Geç bile kaldık.', 'Dün ben de aynı yerdeydim, haklı.'], yesTrust: ['{o} diyorsa vardır bir bildiği.', '{o} bugüne dek bizi yanıltmadı.', '{o} ne derse ben varım.', 'Ben {o} ile çalışırım, sorun değil.', '{o} boşuna konuşmaz.'], yesKnow: ['Bunu daha önce yaptık, işe yaradı.', 'Nasıl yapılacağını biliyorum, zor değil.'], yes: ['Olur, denemekten zarar gelmez.', 'Bana uyar.', 'Fena fikir değil.', 'Bir bakalım, tutarsa ne âlâ.'],
  noCost: ['Bu kadar malı oraya mı gömeceğiz?', 'Ambar zaten boşalıyor, bekleyelim.', 'Önce karnımız doysun, sonra bakarız.', 'Pahalı iş bu.'], noTried: ['Geçen sefer denedik, boşa gitti.', 'Bunu yaptık, bir faydasını görmedim.'], noTrust: ['{o} yine bir şeyler buldu...', 'Ben {o} ile bu işe girmem.'], noBold: ['Korkacak ne var? Boşuna uğraşmayalım.', 'Gelirlerse gelsinler, ben buradayım.', 'Bu kadar da ürkek olmayın.'], no: ['Bence sırası değil.', 'Daha acele işlerimiz var.', 'Aklıma yatmadı.'],
  pass: ['Tamam, o zaman yarın değil, şimdi.', 'Karar verildi. Kim benimle geliyor?', 'Hadi kalkın, güneş varken bitirelim.', 'Sağ olun. Aletimi alıp geliyorum.'], fail: ['Peki, siz bilirsiniz. Ama dert burada duruyor.', 'Başka bir yol düşüneceğim.'], wait: ['Malzeme birikince başlarız.'], ask: ['Bunu bir de ona soralım.'],
  chat: ['Bugün nasılsın?', 'Akşama ne pişecek?', 'Şu işi bir bitirsek...', 'Hava dönüyor galiba.', 'Çocuklar ne çabuk büyüyor.'], learn: ['Dur, sana göstereyim.', 'Bunun kolayı var.'], cross: ['Seninle konuşmuyorum.', 'Yine mi sen?'], spat: ['Senin yüzünden iki kat iş yaptım!', 'Sen hep böylesin!', 'Bana akıl verme.'],
};
