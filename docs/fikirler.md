# Yeni özellik fikirleri

24 Aralık 2026. Bunlar öneridir, hiçbiri yazılmadı. Sayılar ilk tahmindir, botla ölçülmeden kesin sayılmaz.

## Araştırmadan çıkanlar

- **Köy oturunca gerilim düşüyor.** Banished incelemesi, hayatta kalma derdi bitince oyunun hız kaybettiğini yazıyor ([PC Gamer](https://www.pcgamer.com/banished-review), eleştirmen görüşü). Rise to Ruins için derlenen oyuncu şikâyetlerinde de tekrar eden iş ve amaçsız geç oyun var ([Gamebrain](https://gamebrain.co/game/rise-to-ruins), oyuncu görüşlerinin üçüncü elden özeti).
- **Sonraki haritalar kolaylaşıyor.** Bir Rise to Ruins oyuncusu, ilk haritadan sonrasını "tedious, not hard" diye anlatıyor ([Steam](https://steamcommunity.com/app/328080/discussions/3/3817417431883612886/), oyuncu görüşü).
- **Köylünün tehlikeye yürümesi oyuncuyu kızdırıyor.** Bir oyuncu, köylüleri karanlığın yanına gidip öldüğü için sık sık öfkeyle oyundan çıktığını yazıyor ve yumuşak bir sınır istiyor ([Steam](https://steamcommunity.com/app/328080/discussions/3/564785084310307092/), oyuncu görüşü).
- **Hikâyeyi sistemler üretiyor.** RimWorld'ün tasarımcısı aile bağlarını, soğuk mekaniklere oyuncunun zihninde anlam katmak için eklediğini söylüyor ([Game Developer](https://www.gamedeveloper.com/design/how-i-rimworld-i-fleshes-out-the-i-dwarf-fortress-i-formula), geliştirici sözü).
- **Bizdeki boşluk:** Köylüler gündüzün %25'inde boşta ([plan-koyluler.md](plan-koyluler.md); ölçüm hayvancılıktan önce). Üretim zinciri de bota belirgin üstünlük vermiyor (README, 48 oyun). Yani mal var ama onu isteyen az.

Kaynağın yanındaki **°**, sayfanın kendisini açamadığım, yalnızca arama sonucundaki alıntısını gördüğüm anlamına gelir.

## İlk beş öneri

1. **Sipariş panosu (11).** Ölçülmüş boşluğu kapatır: boş köylüye iş, işlenmiş mala alıcı verir. Var olan sistemleri birbirine bağlar.
2. **Kişilikler (1).** Köylüyü yaşatan en doğrudan adım. Genler, meslek, bekçilik ve evlilik hazır; kişilik hepsine anlam katar.
3. **Çekirdeklerin huyu (6).** Oyunun imzası karanlık. Üç çekirdek bugün aynı; farklı olurlarsa "önce hangisi" sorusu oyunun ikinci yarısını taşır.
4. **Köy kroniği ve anıt taşı (2).** Küçük iş, büyük etki: zaten olan evlilik, ölüm ve keşifler hikâyeye dönüşür.
5. **Kurt sürüsü (15).** Hayvanları süs ve üründen çıkarıp karara çevirir. Kangala, avcıya ve kışa yeni görev verir.

Hemen arkasından gelen: **Eski köyden haber (18)**, göçü tek seferlik bir ödül olmaktan çıkarır.

## Fikirler

Boyut: **küçük** = veri ve bir iki yöntem; **orta** = kural, panel ve çizim birlikte; **büyük** = yeni hareket ya da harita kuralı. `world.js`, `data.js` ve `wild.js` `public/src/sim/` içinde, ötekiler `public/src/` içindedir. Kaydedilen her yeni alan `PLAIN` listesine ve `load()` varsayılanlarına yazılır.

### Köylüler

#### 1. Kişilikler
- **Oyuncu ne yapar, ne görür:** Her yetişkinin tek bir huyu olur: çalışkan, obur, ürkek, gözü kara, sakar, neşeli. Portrede simgesi, panelde nedeni yazar: *"Akşam geç döndü: çalışkan."* Bekçi, keşif ve eş seçerken huya bakılır.
- **Karar:** Her huyun iki yüzü var. Gözü kara iyi dövüşür ama geç çekilir. Obur çok yer ama şenlikte moral yayar.
- **Dokunduğu yer:** `enroll`, `comeOfAge`, `pickJob`, `updateGuard`, `portionOf`, `reason`; `main.js` köylü paneli ve halk tablosu.
- **Boyut:** Orta.
- **Risk:** Altı huydan fazlası kalabalık köyde okunmaz. Bekçi huyları gece dengesini oynatır.
- **Esin:** RimWorld'de çoğu karakterin 1–3 özelliği var; bazıları hem iyi hem kötü ([RimWorld Wiki](https://rimworldwiki.com/wiki/Traits)).

#### 2. Köy kroniği ve anıt taşı
- **Oyuncu ne yapar, ne görür:** Evlilik, doğum, ölüm, keşif ve çekirdek zaferleri adlarıyla bir deftere yazılır. Her mevsim sonunda oyun üç olay önerir, oyuncu birini **anıt taşına** kazıtır ve taşı istediği yere diker. Oyun sonunda defter aile aile okunur, göçte yeni köye gider.
- **Karar:** Olayın türü taşın etkisini belirler: kahramanlık yakındaki bekçileri, doğum moral ve aileleri, keşif bilgeleri destekler. Neyi hatırlayacağın, neyi güçlendireceğindir.
- **Dokunduğu yer:** `bury`, `wed`, `birth`, `claimRuin`, `hurtCore`, `caravan`; `main.js` `report` ve `gameOver`; `art.js` taş çizimi.
- **Boyut:** Küçük (defter), taşla birlikte orta.
- **Risk:** Kayıt büyür; en çok 120 satır tut, sıradan olayları at.
- **Esin:** Dwarf Fortress'te iyi oymalar kalenin kendi geçmişini gösterir ([DF Wiki](https://dwarffortresswiki.org/index.php/Engrave)°).

#### 3. Aile ocağı
- **Oyuncu ne yapar, ne görür:** Aile bir eve yerleşir, kapısında soyadı yazar. Oyuncu aileyi başka eve taşıyabilir. Bugün köylü gece en yakın eve girer, doğum da rastgele bir evde olur.
- **Karar:** Ev, iş yerine yakınsa yol kısalır; karanlığa yakınsa çocuklarda Gölge kanı artar. Güçlü bekçi için bu riski bilerek alabilirsin.
- **Dokunduğu yer:** `takeShelter`, `clocksOff`, `birth`, `riskOf`; `main.js` ev paneli.
- **Boyut:** Orta.
- **Risk:** Uzak evine yürüyen köylü gece dışarıda kalabilir. Tehlikede yine en yakın sığınağa girsin.
- **Esin:** RimWorld'ün aile bağı yaklaşımı (yukarıdaki geliştirici sözü). Kuralın kendisi bizim.

#### 4. Çıraklık ya da okul
- **Oyuncu ne yapar, ne görür:** Çocuk büyürken üç yol çıkar: hemen işe girsin, seçtiğin ustanın yanına verilsin ya da okula gitsin. Çırak ustasının peşinde küçük aletiyle dolaşır.
- **Karar:** Bugünkü iş gücü mü, yarının ustası mı? Çırak mesleği hızlı öğrenir. Okullu iki gün geç başlar ama her işte daha hızlı ustalaşır.
- **Dokunduğu yer:** `comeOfAge`, `train`, `kinTick` (yaşlı öğretmen), `FAMILY`; okul için `BUILDINGS`, `art.js`.
- **Boyut:** Çıraklık küçük, okul orta.
- **Risk:** Oyunlar 15–26 gün sürüyor; okulun karşılığı 4–5 günde görünmezse kimse seçmez.
- **Esin:** Banished'da okul yetişmezse sonraki kuşak eğitimsiz kalır, eğitimli işçi daha çok üretir ([Steam ipuçları](https://steamcommunity.com/app/242920/discussions/0/522730075946549340), oyuncu rehberi).

#### 5. Köy töresi
- **Oyuncu ne yapar, ne görür:** Her mevsim başında köy ateşinin çevresinde meclis toplanır, iki töreden biri seçilir ve oyun boyunca kalır. Örnek: "Çocuk önce yer" ya da "Bekçi önce yer"; "Herkes silah tutar" ya da "Silahı bekçi tutar".
- **Karar:** Kalıcı ve iki yönü de bedelli. Seçilen töreler her köye ayrı bir karakter verir.
- **Dokunduğu yer:** `eventChoices` ve `eventPanel` düzeni, `turn` (sofra sırası), `mood`, `musterGuards`.
- **Boyut:** Orta.
- **Risk:** Çarpanlar üst üste binerse denge kaçar. Oyun başına en çok 4 töre, sayı yerine davranış değiştirsin.
- **Esin:** Frostpunk'ın yasa kitabı; yasalar geri alınamıyor ([PC Gamer](https://www.pcgamer.com/uk/you-cant-please-everyone-in-survival-city-builder-frostpunk)°, geliştirici sözü).

### Karanlık ve savunma

#### 6. Çekirdeklerin huyu
- **Oyuncu ne yapar, ne görür:** Üç çekirdeğin görünüşü ve etkisi ayrılır. **Kök** hızlı yayılır, **Sis** çevresindeki kulelerin menzilini kısar, **Kemik** daha sağlam düşman yollar. Biri sönünce kalanlar öfkelenir: o gece büyük bir karşı saldırı gelir, sonra bir gece sakin geçer.
- **Karar:** Önce en yakını mı, en zararlıyı mı? Son vuruşu hangi gün yapacaksın? Işık kulesini kapatıp öfkeyi erteleyebilirsin.
- **Dokunduğu yer:** `hurtCore`, `spreadStep`, `makeForecast`, `rangeOf`, `spawnEnemy`; `render.js` `core`; ışık kulesine aç/kapa.
- **Boyut:** Orta.
- **Risk:** Zafer anı ceza gibi hissettirebilir. Öfke önceden yazılsın. Bot da öğrenmeli, yoksa ölçüm yanıltır.
- **Esin:** Kingdom Two Crowns'da portal yıkılınca düşman karşı saldırıya geçer ([Kingdom Wiki](https://kingdomthegame.fandom.com/wiki/Waves)°).

#### 7. Gölge madeni
- **Oyuncu ne yapar, ne görür:** Uzun süre karanlıkta kalan kayada mor damar belirir. Işık kanı taşıyanlar ya da gönüllüler bunu kazar. Gölge taşı güçlü ok, pahalı takas ya da büyü için harcanır.
- **Karar:** Karanlığı hemen silmek mi, bir köşesini bilerek bırakıp işletmek mi? Damar, ışık değince kaybolur.
- **Dokunduğu yer:** `corrupt` yanına yaş dizisi (`ARRAYS`), `findJob`, `gatherOf`, `PRICES`; `render.js` `tile`.
- **Boyut:** Orta.
- **Risk:** Oyuncu haritayı bilerek karanlıkta tutup sonsuz kazanabilir. Damar tükensin, depodaki taş saldırıyı büyütsün.
- **Esin:** Timberborn'da kirli su hem tehlike hem yeni üretim zinciri ([geliştirici duyurusu, GOG](https://www.gog.com/forum/timberborn/timberborn_update_5_badwater_is_live)).

#### 8. Fener alayı
- **Oyuncu ne yapar, ne görür:** Gündüz dört köylüyü fenerle yola çıkarırsın. Çizdiğin yolda karanlığı geçici olarak silerler, ışık kulesi için yer açarlar. Akşama dönmezlerse orada kalırlar.
- **Karar:** Mana ve dört işçiyi harcayıp ilerlemek mi, zinciri yavaş uzatmak mı? Kimin gideceği de önemli: ışık kanı, cesaret, kangal.
- **Dokunduğu yer:** `explore`/`updateScout` benzeri yeni iş, `candidates`, `refreshLight`; `render.js` `glows`.
- **Boyut:** Orta.
- **Risk:** Hareketli ışık her adımda bütün ışık haritasını yeniden hesaplatmasın; yalnızca bastığı kareler değişsin. Arındır büyüsünü gereksiz kılmasın.
- **Esin:** Kingdom Two Crowns'da şövalyeler portallara yürür ([Steam](https://steamcommunity.com/app/701160/discussions/0/1742232339943881640), oyuncu anlatımı).

#### 9. Sınır taşları
- **Oyuncu ne yapar, ne görür:** Haritaya fırçayla "girme" ya da "önce burada çalış" bölgesi boyanır. Köylü panelinde *"Sınırın dışında iş var, gitmiyor"* yazar.
- **Karar:** Güvenli ama yoksul alan mı, tehlikeli ama zengin alan mı? Bekçi ve keşif ekibi sınırı aşar.
- **Dokunduğu yer:** `ARRAYS` içine bir dizi, `findJob` içindeki `safe` denetimi, `herdJob`; `LAYERS` ve planlama fırçası.
- **Boyut:** Küçük.
- **Risk:** Bütün işler yasakta kalırsa köy durur; danışman uyarsın.
- **Esin:** Yukarıdaki yumuşak sınır isteği ([Steam](https://steamcommunity.com/app/328080/discussions/3/564785084310307092/), oyuncu görüşü).

#### 10. Gecenin izi
- **Oyuncu ne yapar, ne görür:** Sabah raporundan harita katmanı açılır: düşman nereden yürüdü, nerede öldü, hangi duvar kırıldı, hangi kule boş kaldı, kim nerede can verdi.
- **Karar:** Yeni güç vermez; "nereye kule" sorusunu tahminden bilgiye çevirir. Yıkılanı yeniden planlama düğmesinin yanında durur.
- **Dokunduğu yer:** `stats`, `updateEnemy`, `updateTower`, `reapEnemies`, `layer`, `LAYERS`; `main.js` `report`.
- **Boyut:** Küçük.
- **Risk:** Her adımı kaydetme. 64×64 sayaç ve kule başına toplam yeter.
- **Esin:** Gamebrain özetindeki "sistemler anlaşılmıyor" şikâyeti (oyuncu görüşü). Çözüm bizim.

### Ekonomi ve deniz

#### 11. Sipariş panosu
- **Oyuncu ne yapar, ne görür:** Pazar ya da İskele'de iki sipariş asılır, biri seçilir. Örnek: *"Kışa kadar 40 yün"* ya da *"İki günde 30 yahni"*. Teslim edilince ödül altın değil, köyün kolay bulamadığı şeydir: usta göçmen, damızlık hayvan, bina planı.
- **Karar:** Malı kendi köyüne mi, siparişe mi ayıracaksın? Kısa süreli ve cömert olan mı, uzun ve güvenli olan mı? Tutulmayan söz sonraki siparişleri küçültür.
- **Dokunduğu yer:** `EVENTS`, `eventChoices`, `trade`, `CRAFT`, `ANIMALS`, `SEASONS`, `SHIP`; `main.js` `tradeBox`.
- **Boyut:** Küçükle orta arası.
- **Risk:** Al-sat kârı doğmasın; ödülün altın karşılığı testle sınırlansın. Yalnızca üretilebilen mal istensin.
- **Esin:** Against the Storm'da Kraliçe'nin siparişleri kazanmanın ana yollarından, tasarımcıların da en sevdiği yol ([Game Developer](https://www.gamedeveloper.com/road-to-igf-2023/how-against-the-storm-managed-to-mix-city-building-and-roguelite-play), geliştirici görüşü). İkiden birini seçme kuralı bizim önerimiz.

#### 12. Balıkçı tekneleri
- **Oyuncu ne yapar, ne görür:** İskeleden tekne açılır, denizde yer değiştiren balık sürülerine gider. Uzak sürü bol ama fırtına ve boğulmuş riski taşır. Tekne akşam fenerini yakıp döner.
- **Karar:** Yakın sular mı, açık deniz mi? Fırtına habercisi gelince tekneyi geri çağırmak mı, ağı doldurmak mı?
- **Dokunduğu yer:** `path.js` (su yolu), `mapWater`, `shipSpot`, `dock`, `landingSpot`; `render.js` `waves` ve `weather`; `art.js`.
- **Boyut:** Büyük.
- **Risk:** Yeni yol bulma türü ister, yalnızca iki haritada işe yarar. Kıyı zaten botun en çok kazandığı harita; balık bollaşırsa daha da kolaylaşır.
- **Esin:** Kingdom Two Crowns'da tekne parça parça kurulur, yolcuyla denize açılır ([Magic Game World](https://www.magicgameworld.com/kingdom-two-crowns-the-boat/), oyuncu rehberi).

#### 13. Nadas ve ekim sırası
- **Oyuncu ne yapar, ne görür:** Tarla yorulur, rengi solar. Her mevsim ne ekileceği seçilir: buğday çok verir ve toprağı yorar, baklagil az verir ve onarır, yonca hayvan yemi olur.
- **Karar:** Bu sonbahar bol hasat mı, gelecek yıl sağlam toprak mı? Ağılın yeri de önem kazanır, çünkü gübre toprağı onarır.
- **Dokunduğu yer:** `gatherOf`, `manured`, `fodderOf`, `SEASONS`, `CROP`; `main.js` tarla paneli; tarla çizimi.
- **Boyut:** Orta.
- **Risk:** Çok tarlalı köyde angarya olur. "Kendiliğinden sırala" varsayılan olsun. Bir yıl 16 gün, etki tek mevsimde görünmeli.
- **Esin:** Farthest Frontier'da üç yıllık ekim sırası, yonca ve kompost ([resmî rehber](https://www.farthestfrontier.com/guide/gameplay/farming)).

#### 14. Arı kovanı ve mum
- **Oyuncu ne yapar, ne görür:** Kovan yakınındaki bahçe ve ormana göre bal ve balmumu verir. Mum, mana bitince ışık kulesini yakar. Arılar çiçeklerin üstünde uçuşur, kışın susar.
- **Karar:** Balmumunu mum yapmak mı, satmak mı? Ormanı kesmek mi, arıya bırakmak mı?
- **Dokunduğu yer:** `BUILDINGS`, `CRAFT`, `updateLight` (mana yoksa mum), `PRICES`; `render.js` `life`.
- **Boyut:** Küçük.
- **Risk:** Mum ucuz olursa tapınak gereksizleşir. Mumla yanan kule yalnızca karanlığı durdursun, çekirdeği yakmasın.
- **Esin:** Manor Lords'ta arılık bal ve balmumu verir ([VideoGamer](https://videogamer.com/wiki/Manor-Lords/Beekeeping)°).

### Hayvanlar

#### 15. Kurt sürüsü
- **Oyuncu ne yapar, ne görür:** Sonbaharda uluma duyulur, haritada iz belirir. Kışın aç sürü geyiğe, sonra ağıla iner. Avlayabilir, kangalla uzak tutabilir, et bırakıp uzaklaştırabilirsin. Nadiren öksüz bir yavru bulunur.
- **Karar:** Geyiği çok avlarsan kurt köye iner. Kangal bu gece ağılda mı dursun, surda mı? Avcıyı kurda yollamak onu riske atar.
- **Dokunduğu yer:** `wild.js` (`WILD`, `updateWild`, `wildDawn`, `dogPost`), `herdJob`, `threatened`; `people.js` hayvan çizimi, `audio.js`.
- **Boyut:** Orta.
- **Risk:** Kışın gece saldırısı, soğuk ve kurt üst üste binmesin; ağır geceden sonra gelmesin. Tek baskında en çok iki hayvan kaybolsun.
- **Esin:** Farthest Frontier'da kurt ini çevresine ve hayvanlara saldırır ([eXputer](https://exputer.com/guides/farthest-frontier-wolf-den/)°, oyuncu rehberi).

#### 16. Damızlık
- **Oyuncu ne yapar, ne görür:** Köpeğe ve ağıldaki sürüye iki üç gen verilir: verim, dayanıklılık, uysallık. Ağılda "damızlık ayır" seçilir. Köpekler yavrular; kangal ile çoban köpeği yavrusu iki işi de yarım bilir.
- **Karar:** En iyi hayvanı bugün kesmek mi, soyunu sürdürmek mi? Dar sürü akrabalaşıp zayıflar, yabandan taze kan gerekir.
- **Dokunduğu yer:** `genes.js` (`inherit` gen listesini parametre almalı), `tendHerds`, `butcher`, `addDog`, `caravan`; ağıl paneli.
- **Boyut:** Orta.
- **Risk:** Ağıl bugün yalnızca hayvan sayısını (`herd`) tutuyor. Her hayvana kayıt açmak yerine ağıl başına ortalama gen tut. `nrng` kullan, harita ve saldırı dizisi değişmesin.
- **Esin:** Oyunun kendi gen sistemi. Going Medieval hayvanlara ad ve cinsiyet veriyor ([Game Developer duyurusu](https://gamedeveloper.com/press-release/going-medieval-celebrates-one-year-anniversary-with-animals-pets-update)°).

### Göç ve tekrar oynama

#### 17. Göçün yükü
- **Oyuncu ne yapar, ne görür:** Göç ederken üç karttan biri seçilir; her biri bir nimet ve bir bela getirir. Örnek: *"Uzun kış, ama iki kangal"*, *"Dördüncü çekirdek, ama hazır teknoloji"*.
- **Karar:** Beş köylün ve genleri hangi belaya uygun? Bugün her göç yalnızca saldırıyı %15 büyütüyor.
- **Dokunduğu yer:** `caravan`, `JOURNEY`, `constructor`, `SEASONS`, `makeForecast`; `main.js` `migrate` ve `newGame`.
- **Boyut:** Küçük.
- **Risk:** Göç sonrası denge hiç ölçülmedi; önce onu ölç. Her kart bot seçeneği olsun.
- **Esin:** Yukarıdaki "sonraki haritalar kolaylaşıyor" şikâyeti ([Steam](https://steamcommunity.com/app/328080/discussions/3/3817417431883612886/), oyuncu görüşü).

#### 18. Eski köyden haber
- **Oyuncu ne yapar, ne görür:** Göçten sonra eski köy yaşamayı sürdürür. Kalan akrabalardan gemi ya da kervanla mektup gelir: doğan yeğen, istenen yardım, yollanan yün. Yardım edersen zor gününde o da eder.
- **Karar:** Kıt malı eski köye mi yollarsın, yeni köyde mi tutarsın? Akrabayı çağırırsan genini alırsın ama eski köy zayıflar.
- **Dokunduğu yer:** `caravan` (kalanların özeti), `tree`, `EVENTS`, `SHIP`, `related`; `main.js` olay paneli.
- **Boyut:** Orta.
- **Risk:** Eski köyü gerçekten simüle etme; nüfus, zenginlik ve gönül olarak üç sayı yeter. Bedava kaynak akışı yeni haritayı kolaylaştırır.
- **Esin:** Bir Rise to Ruins oyuncusu bölgeler arasında günlük mal akışı istiyor ([Steam](https://steamcommunity.com/app/328080/discussions/3/800091219296359187/), oyuncu görüşü).

## Düşünülüp elenenler

| Fikir | Neden elendi |
|---|---|
| Eve giren düşmanın köylüleri dönüştürmesi | They Are Billions'da tek sızıntı üssü götürebiliyor ([PC Gamer](https://www.pcgamer.com/how-zombie-plague-rts-they-are-billions-went-viral)). Ailesine bağlandığın köyde bu ağır kaçar |
| Binadan binaya yayılan yangın | Aynı çığ etkisi; gece zaten yeterince kayıp var |
| Susuzluk, uyku, hijyen çubukları | `plan-koyluler.md` bunu reddetti; karar değil yürüme ekler |
| Golem ordusu | Rise to Ruins'in kendi işareti; bekçilerin ve ailelerin değerini düşürür |
| Çok sayıda yeni kule | Sayı artar, karar artmaz. Önce var olanların yeri önem kazansın (6, 10) |
| Köylü köylü iş çizelgesi | 60 kişide angarya; huy ve sınır taşı aynı isteği karşılar |
| Asker kontrolü (tek tek emir) | Oyuncunun rolü yönlendirmek, komutanlık değil (yol haritası 12.4) |
| Çok oyunculu mod | Simülasyonun ve kaydın baştan kurulmasını ister |

## Önerilen sıra

```
Gecenin izi (10) ──> Çekirdeklerin huyu (6) ──> Gölge madeni (7)
                                            └─> Fener alayı (8)
Sınır taşları (9) ──────────────────────────┘
Sipariş panosu (11) ──> Kurt sürüsü (15) ──> Damızlık (16)
                    └─> Nadas (13), Arı kovanı (14)
Kişilikler (1) ──> Çıraklık / okul (4), Aile ocağı (3) ──> Köy töresi (5)
Köy kroniği (2) ──> Göçün yükü (17) ──> Eski köyden haber (18)
Balıkçı tekneleri (12): bağımsız, en sona
```

1. **Küçük ve bağımsız olanlar:** 11, 2 (yalnızca defter), 10, 9. Dengeye en az dokunanlar bunlar.
2. **Köylüye can:** 1, sonra 4 ve 3.
3. **Karanlığa huy:** 6. Öncesinde 10 hazır olsun, oyuncu yeni saldırıyı okuyabilsin.
4. **Hayvanlar:** 15, sonra 16. Yavru ve damızlık, kurttan sonra anlam kazanır.
5. **Göç:** Önce bugünkü göç dengesini ölç, sonra 17 ve 18.
6. **Ötekiler:** 5, 7, 8, 13, 14, en son 12.

Oklar çoğunlukla "önce olursa daha iyi" demektir. Sert bağ azdır: 16 için `genes.js` genelleşmeli, 18 için göç kaydına kalanların özeti eklenmeli.

Dengeyi oynatan her adımda aynı bot sürümüyle önce ve sonra ölç, harita başına en az 24 oyun kullan.
