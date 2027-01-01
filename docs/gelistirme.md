# Köy Ateşi: geliştirme notları

Oyunun tanıtımı [ana sayfada](../README.md). Bu dosya kodun yapısını, kalınan yeri ve denge ölçümlerini anlatır.

## Çalıştırma

```powershell
npm start
```

Sonra http://localhost:3007 adresini aç. Node 20+ yeterli, `npm install` gerekmez. Port `PORT` ortam değişkeniyle değişir. `HOST=0.0.0.0` verirsen aynı ev ağındaki bilgisayarlar da oynar.

## Dosyalar

| Yer | İş |
|---|---|
| `public/src/sim/data.js` | Tüm denge değerleri: maliyet, can, hasar, süre |
| `public/src/sim/world.js` | Oyun kuralları. DOM bilmez, Node'da da çalışır |
| `public/src/bar.js` | Alt çubuğun düzeni: sekmeler, kart sırası, El altı rafı |
| `public/src/notices.js` | Bildirim kutusunun kararları: birleşme, öncelik, geçmiş |
| `public/src/sim/sources.js` | Kaynak, ip, el: ocağın bağlı olduğu yatak, işçinin durduğu yer, durma nedeni |
| `public/src/sim/genes.js` | Gen kopyaları, kalıtım, gizli özellikler |
| `public/src/sim/folk.js` | Huylar, huyların evrimi ve köylüler arası alışveriş |
| `public/src/sim/ideas.js` | Yaparak keşif, bilgelerin fikirleri, buluş sahipleri, isim bağları |
| `public/src/sim/techs.js`, `lore.js` | İleri buluşlar, kadim bilgiler, sonsuz araştırmalar ve etkileri |
| `public/src/tech_ui.js` | Buluş ağacı ekranı |
| `public/src/city_ui.js` | Şehir ekranı: rütbe, evler, kararlar, yatırımlar, imar alanları |
| `public/src/inside.js` | Binaların içi |
| `public/src/art_city.js`, `art_modern.js` | Şehir ve yeni çağ binalarının çizimleri |
| `public/src/sim/routes.js` | Duraklar, hatlar ve araçlar |
| `public/src/sim/city.js`, `citydata.js` | Şehirleşme kuralları ve sayıları |
| `public/src/sim/modern.js`, `moderndata.js` | Sanayi ve Modern Çağ |
| `public/src/sim/after.js` | Zaferden sonra devam kipi |
| `public/src/sim/wards.js`, `warddata.js` | Mahalleler, muhtar seçimi, şehir olayları; sokak ve turizmin sayıları |
| `public/src/sim/street.js` | Cadde, bisiklet, otomobil, trafik |
| `public/src/sim/tourism.js` | Turistler, otel, havaalanı |
| `public/src/sim/services.js` | Belediye bütçesi, çöp, yolu kapalı şantiye |
| `public/src/sim/scholars.js` | Üniversite bölümleri, diplomalı meslekler |
| `public/src/sim/treaty.js` | Komşularla ticaret anlaşmaları |
| `public/src/sim/breeding.js`, `breeddata.js`, `public/src/breedview.js` | Hayvan ve bitki genleri, damızlık ve tohumluk seçimi, salgın, paneller |
| `public/src/sim/feats.js`, `featdata.js`, `public/src/featview.js` | Binaların seviyeyle açılan özellikleri: II. seviyede sabit özellik, III. seviyede uzmanlık seçimi, Köy Ateşi'nin güçleri |
| `public/src/sim/bloodlines.js`, `blooddata.js`, `public/src/art_marks.js` | Nişanlar, eşleştirme, ırk tescili, köpek genleri, hayvan satışı, panayır, nişanlı hayvanların rengi |
| `public/src/sim/mining.js`, `minedata.js`, `public/src/art_mine.js` | Havzalar, katmanlar, ocaklar, petrol, çelik ve çizimleri |
| `public/src/sim/hall.js`, `talk.js`, `public/src/room.js` | Köy Odası: kim gelir, ne konuşulur, etkisi ve odanın içi |
| `public/src/sim/goods.js`, `public/src/art_goods.js` | Maden yatakları ve özel mallar (cevher, kömür, tuz, mücevher, bal, ot, demir, kumaş), çizimleri |
| `public/src/sim/wonders.js` | Büyük eserler, malzeme taşıma, sabah bakımı |
| `public/src/sim/trails.js` | Patikalar, geçitler, geçit önerisi |
| `public/src/sim/tunnels.js` | Tüneller: ağızların bağlanması, yer altından geçiş |
| `public/src/sim/merchant.js` | Dolan deponun fazlasını satan tüccarlar |
| `public/src/sim/ages.js` | Çağlar, hedefler, yol seçimi, araştırma sırası |
| `public/src/sim/night.js` | Gece vardiyası, ışıklı alan, evler ve kimin nerede yaşadığı, köy odası, okul, çeşme |
| `public/src/sim/supply.js` | Şantiyeye malzeme taşıma: eksik mal, yük bölüşme, taşıyan ve kuran ayrımı |
| `public/src/sim/store.js` | Ambarcı: depo rafları, düzen, depolar arası taşıma, sayım, fare ve kedi |
| `public/src/sim/coop.js`, `public/src/net.js`, `coop_ui.js`, `oda.js` | Birlikte oynama: komut listesi ve kancası, ağ, ekran, sunucudaki odalar |
| `public/src/sim/works.js` | Öncelikli yerler, sağlam köprü, kurulma adımları, köylünün yolculuğu |
| `public/src/site.js` | Şantiye çizimleri: temel, iskelet, duvar, çatı, iskele |
| `public/src/sim/decor.js` | Çiçekler ve tahıl çeşitleri |
| `public/src/sim/tribes.js` | Komşu halkların haritadaki yurtları, ziyaret, göç, sığınma |
| `public/src/art_extra.js` | Tarla, çiçek, köy ateşi seviyeleri, yeni binalar ve halkların evleri |
| `public/src/sim/bonds.js` | İstekler, komşu köyler, kronik, çekirdek huyları |
| `public/src/sim/inventions.js` | Mucitler, icatların tasarımı ve denemesi, kurulu makineler |
| `public/src/sim/lord.js` | Karanlığın Efendisi: plan, iz, söz, yadigârlar; ayrıca oyuncudan karar isteyen kutu (`askPlayer`) |
| `public/src/sim/nomads.js` | Göçebe kervanları |
| `public/src/sim/powers.js` | Büyücüler ve büyüler, tanrı eli, inanç ve merhamet |
| `public/src/sim/politics.js` | Kervanlar, küslük, yardım, ittifak, akın, icat ticareti |
| `public/src/saga_ui.js`, `art_saga.js` | Bu beş sistemin ekranları ve çizimleri |
| `public/src/sim/build.js` | Bina malzemeleri, malzeme çevirme, yağmur ve hafif yangın |
| `public/src/sim/horses.js` | Atlar, ahır, binici seçimi, yem ve tay |
| `public/src/sim/boons.js` | Büyük gece ve nimetler |
| `public/src/sim/land.js` | Tepeler, özel yerler, yer adları, sis ve gözcü |
| `public/src/sim/river.js` | Nehir, geçit, köprü, nem, baraj, sel ve su değirmeni |
| `public/src/grow.js` | Binaların 2. ve 3. seviye görünümleri (`GROW`) |
| `public/src/sim/mapgen.js`, `path.js` | Harita üretimi, A* ve düşman akış alanı |
| `public/src/render.js` | Zemin, su, gölge, ışık, hava ve sahnenin çizimi |
| `public/src/gl.js`, `gl_shapes.js` | Ekran kartıyla çizim: Canvas komutlarını WebGL2 ile yapar |
| `public/src/art.js`, `sprites.js`, `people.js` | Bina, düşman, ağaç, simge ve köylü çizimleri. Görsellerin hepsi kodla üretilir |
| `public/src/banner.js` | Menü ve oyun sonu kartındaki sahne |
| `public/src/audio.js` | Efektler ve müzik. Hepsi Web Audio ile üretilir, ses dosyası yok |
| `public/src/guide.js` | Rehber adımları (`STEPS`), ipuçları (`TIPS`), yardım konuları (`TOPICS`) |
| `public/src/main.js` | Girdi, paneller, kayıt, oyun döngüsü |
| `test/sim.test.js`, `test/river.test.js`, `test/land.test.js`, `test/works.test.js`, `invent`, `lord`, `powers`, `politics`, `lore` | Kural testleri: `npm test` |
| `test/bot.js` | Denge ölçümü: `node test/bot.js <gün> <oyun sayısı> [ilk tohum] [nimetsiz\|atsiz\|eskisavunma\|kislasiz\|teknolojisiz\|kesifsiz\|seviyesiz\|zanaatsiz\|agilsiz\|ticaretsiz\|malzemeli\|hepsi] [zorluk] [valley\|coast\|islands\|highland] [small\|large\|huge]` |

`World` yapısına kaydedilecek yeni bir alan eklersen `PLAIN` listesine de ekle. Kayıt biçimi değişirse `SAVE_VERSION` değerini artır.

## İngilizce sürüm (`ceviri/`)

Kaynak Türkçedir, İngilizce kopya ondan üretilir ve `/en/` altında açılır. Elle düzenlenen ikinci bir kod yoktur; kayıt iki dilde ortaktır.

- **Dil seçimi:** Menüdeki Ayarlar içinde, bayraklı (`langs()`, `main.js`; bayraklar `public/bayrak/`, çünkü Windows bayrak emojisi göstermez). Seçim `koyatesi.dil` altında saklanır, `index.html` ana adreste ona bakıp `/en/` sayfasına geçer. `/en/` doğrudan açılırsa hep İngilizcedir. Geçişte `koyatesi.surdur` köyü menüsüz sürdürür.
- **Üretim:** `server.js` kopyayı bellekte kurar (3008 canlı kipte her istekte). GitHub Pages iş akışı `node ceviri/kur.mjs` ile `public/en/` klasörüne yazar; bu klasör git'e girmez.
- **Yeni metin yazınca:** `ceviri/en.json` dosyasına Türkçesini anahtar, İngilizcesini değer olarak ekle. Koddaki `${…}` ifadeleri sırayla `{0}`, `{1}` olur; çoğul `{0:day|days}` diye yazılır. Aynı sözcük bir dosyada başka anlama geliyorsa anahtarın başına dosyayı koy: `sim/below.js::Demir`.
- **Eksik ya da ölü satır:** `test/ceviri.test.js` ikisini de listeler. Eksik varsa Pages yayını da durur.
- **Parçadan kurulan cümle:** Türkçe ekle ya da sıra değişimiyle kurulan yer sözlüğe sığmaz, `ceviri/yama.mjs` içindeki `PATCHES` listesine yazılır. Kişi ve soy adları `KEEP` ile çevrilmeden kalır. `index.html` metinleri `PAGE`, uzun adların sığması için ek stil `EXTRA`.
- **Araçlar değişince** (`kur.mjs`, `yama.mjs`) 3008 sunucusunu yeniden başlat, sözlük değişince gerekmez.
- **Metne bakan kod:** Türkçe metni `===` ya da düzenli ifadeyle sınayan kod İngilizcede sessizce bozulur. Test aynı tohumla iki sürümü oynatıp karşılaştırır, yine de böyle kod yazma; kimlik kullan.

## Şantiyeye malzeme taşıma (31 Aralık 2026)

- **Akış:** `place`, `upgrade` ve `convert` bedeli depodan hemen düşer ve `order` ile `b.lack` alanına yazar. Köylüler bunu depodan sırtlayıp götürür; ilerleme `supplied(b)` oranını geçemez. Altın ve mana taşınmaz. Yol, hendek ve çiçek eskisi gibi anında olur.
- **Yük kaybolmaz:** Sırttaki yük yalnızca gösterimdir, depo hesabına bir daha girmez. Taşıyan ölürse şantiye o malı eksik saymayı sürdürür. Yıkılan şantiyenin bedeli tam döner.
- **Ayarlar:** `SUPPLY` (`data.js`). Taşımaya karşılık `BUILD.pace` 1,6'dan 1,3'e indi.
- **Denge (aynı bot, tohum 13–36, 14 gün):** Eski kural 24/24 zafer, ortalama 8,5. gün. Yük 15 ve pace 1,6: 24/24, 9,8. gün. Yük 30 ve pace 1,3 (seçilen): 24/24, 9,3. gün.

## Ambarcı (1 Ocak 2027)

- **Raflar:** Köyün hesabı yine `world.res`. `b.shelf` o malın hangi depoda durduğunu söyler; `tally` ikisini saniyede bir eşitler. Yeni kod `res` alanını değiştirmeye devam edebilir, raf kendisi uyar: artan ateşin başına yığılır, harcanan her depodan payınca düşer. İnşaatçı malı gerçekten bulunduğu depodan alır (`sourceFor`).
- **İş (`store`):** En az 12 yetişkin ve bir Depo ister, 15 yetişkinde bir kişi artar. Sırası: fare kovalama, günlük sayım, uzak şantiyenin malını yakın depoya indirme, düzenleme, malı ayrıldığı depoya taşıma.
- **Düzen (`b.tidy`):** Yarıyı geçince depo %15 fazla mal alır, oraya bırakılan mal %10 artar, şantiyeye mal götüren el arabasıyla %40 hızlı yürür, yemek geç bozulur, fare girmez. Bakımsız depoda eski kurallar geçerlidir, ceza yalnız faredir.
- **Görev (`b.sort`, `b.auto`):** Yiyecek, yapı ya da maden ve zanaat. Oyuncu vermezse ikinci depodan sonra ambarcı verir.
- **Ayarlar:** `STORE` (`data.js`). Yeni gelenler bu mesleği bilerek gelmez (`BORN_TRADES`); böylece aynı tohum aynı köylüleri verir.
- **Yeni mal eklersen:** `sortOfGood` onu türüne ayırır, listede yoksa maden ve zanaat sayılır.
- **Denge (aynı bot, tohum 13–48, 14 gün):** Eski kural 35/36 zafer, ortalama 10,0. gün. Raflar var, ambarcı kapalı: 36/36, 10,1. Ambarcı açık (seçilen): 35/36, 10,1; kalan oyunlar 14 günde bitmedi, yenilgi yok.
- **Denenip bırakılan:** Düzenli deponun şantiye yükünü büyütmesi (tek kişi çok yeri üstleniyor, ötekiler bekliyor), rafı sundurma ve iskeleye de vermek (inşaatçı orman kenarına yürüyor), 8 yetişkinde ambarcı. Üçü de zaferi yaklaşık yarım gün geciktirdi.

## Uzak diyarlar (1 Ocak 2027)

Eski "sınır ötesi keşif" (üç düğme, sabit ganimet) kalktı, yerine bu geldi. Eski kayıtta yoldaki seferin erzağı geri verilir.

- **Harita:** `freshRealm(tohum)` köyün çevresine üç halkada 17 yer ve en uca İlk Ateş'i koyar (`SPOTS`, `realmdata.js`). Her yer 0 bilinmiyor, 1 söylenti, 2 görüldü durumundadır; bir yer görülünce komşularının söylentisi duyulur.
- **Heyet (`realm.party`):** 2-5 kişi haritada yürüyüp kenardan çıkar (`trekWalk`), sonra `realmTick` ile saniyede bir ilerler. Yoldaki köylünün `v.trek` ve `v.away` alanları doludur, köy sofrasından yemez. Yükleri ve erzakları sınırlıdır. Erzak biterse ya da biri ağır yaralanırsa kendileri döner, yolda kimse ölmez.
- **Yol olayları (`ROAD`):** Sonucu heyettekilerin mesleği belirler. Birlikte yürümek dostluk kurar (`road`), kaybolanı bulmak daha çok (`found`). Gölge baskınında biri kaybolabilir; aranmazsa üç gün sonra kendisi döner.
- **Kararlar (`onTrek`):** Issız köy ve pazar gibi yerler oyuncuya sorar. Yanıt gelmezse heyetin başındaki huyuna göre seçer.
- **Konak:** 30 odun ve 15 taş, en çok dört. Yolu kısaltır, her sabah mal yollar, ateşi sönebilir.
- **İlk Ateş:** Üç harita parçası yerini gösterir, bulununca herkes %4 hızlı çalışır (`realmFx`).
- **Köyün kararı (`realmIdea`):** Ambar doluysa, büyük gece değilse ve en az 10 yetişkin varsa köy heyeti kendisi yollar. Kaybolan varsa önce onu arar.
- **Denge (aynı bot, tohum 13-48, 14 gün):** Öncesi 34/36 zafer, ortalama 10,53. gün. Sonrası 34/36 ve 10,46. gün, yenilgi yok. Botla altı oyunda köy kendi başına 2-4 gezi yapıp 3-6 yer gördü.

### Gezilebilen yerler (`sim/delve.js`, `delve_ui.js`)

- **Ne:** Issız köy, harabe, eski maden, mağara, tapınak, kule ve dev kemiklerinde heyet içeri girer. Plan tohumdan çıkar (`makeSite`), hâli `spots[i].site` içinde durur. Yarım kalan yer bırakıldığı gibi bekler, asıl ödül alınınca yer biter (`q.cleared`).
- **Sıra:** Heyet bir adım atar, gölgeler bir adım gelir. Meşale adım sayar: savurmak, aramak ve mola vermek ondan yer. Meşale sönerse yeni gölgeler çıkar. Birinin canı `DELVE.flee` altına inerse heyet kaçar, bulduğunun yarısı kalır. İçeride kimse ölmez.
- **Yönetim:** Girişte oyuncuya sorulur. `DELVE.wait` saniye yanıt gelmezse heyetin başındaki kişi kendisi gezer (`delveMind`). Yönetimi alan oyuncu `DELVE.idle` saniye susarsa yönetim heyete geçer.
- **Birlikte oynama:** `delveStep`, `delveAct`, `delveLead`, `delveExit` komuttur. `delvePath` yalnız okur.
- **Ölçüm:** Kendi başına gezen heyet her türde 40 denemenin 11-18'ini bitirdi, kaçan olmadı. Çıkışta en yaralı kişinin canı türe göre ortalama 0,70-0,86 (ölçüm `flee` 0,3 ile). Oyuncunun yönetmesi bu yüzden işe yarar.
- **Denge (aynı bot, tohum 13-48, 14 gün):** Öncesi 34/36 zafer, ortalama 10,46. gün. Sonrası 32/36 ve 10,54. gün, yenilgi yok. 14 günde bitmeyen oyun 2'den 4'e çıktı; fark bu örneklemde rastlantıdan ayırt edilemiyor, sonraki ölçümde bak.

## Topraklar ve göç (1 Ocak 2027)

Kullanıcı "yeni yerler" derken ayrı pencereyi değil, oyunun kendi haritasını kastetti. Yeni keşif fikrini önce haritada dene.

- **Topraklar (`sim/lands.js`):** 192 ve üstü haritada çekirdek halkasının dışı altı toprağa bölünür. `w.lands` yalnız tohumdan çıkar, kayda yazılmaz. Kuzey hep Ak Yayla, güney hep Altın Bozkır. `LANDS` satırı araziyi (`gen`), işi (`work`), saldırıyı (`foe`), yakacağı (`heat`), morali ve çizimi (`look`) taşır. Köyün ovası etkisizdir.
- **Köyün yeri:** `w.hx, w.hy`. Oyun sırasında köyün ortası gereken kodda `N / 2` yazma; `N / 2` yalnız harita üretiminde kalır.
- **Yurtlar (`sim/migrate.js`):** `findYurts` her toprakta bir iki düz yer bulur. Gözcü (`seekYurt`) gidip gelince bilinir. Köy de dört günde bir kendisi gözcü yollar.
- **Göç (`moveTo`):** Ateş hemen yeni yurda geçer, herkes `w.move.path` boyunca yürür, sökülen yapılar `w.move.b` içinde gelir. Gece `campNight`. Yol kalıntıların ve çekirdeklerin uzağından geçer. Göç sürerken köylü, köpek ve at kendi kararını vermez.
- **Varış (`moveIn`):** Yapılar `spotFor` ile kurulur. İki gece saldırı olmaz (`hidden`), sonra en yakın beş çekirdek saldırır (`warCores`); uzaklık arttıkça yürüyüş hızlanır (`marchFx`).
- **Eski yurt (`oldHomes`):** Yapıları, malı ve kalan halkı saklar. Halkı varsa kardeş yurttur (aşağıda), yoksa yapılar yıpranır. Dönünce yerinde bulunur.
- **Köyün sözü (`moveIdea`):** Karanlık yaklaşırsa, çok can giderse ya da ağaç biterse göçü konuşur. Kararı oyuncu verir, yanıtsız kalırsa köy yerinde kalır.
- **Ölçüm:** 64 karelik haritada bot oyunları göçten öncekiyle birebir aynı. 1024 haritada 15 göçün hepsi vardı, yolda ölen yok; yakın yurt yaklaşık 70 saniye sürüyor. Yeni yurtların uzun oyundaki dengesi ölçülmedi.

### Kardeş yurt (1 Ocak 2027)

Herkes göçmek zorunda değil. Kalanlar ya da yeni yurda yollanan grup kendi köyünü yaşatır (`sim/sister.js`).

- **Kim kalır, kim gider:** `moveTo(id, [kimlik])` seçilenleri bırakır, `sendFolk(id, [kimlik])` köyü oynatmadan grup yollar. `kinGroup` eşi ve çocukları ayırmaz. İki yanda da en az sayı aranır (`stayIssue`, `canSendFolk`).
- **Günlük yaşam:** Kardeş yurdun halkı `villagers` içinde değildir, her sabah bir kez hesaplanır (`sisterDawn`): iş bölümü, yemek, evlilik, doğum, yapı, gece saldırısı. Haritadaki dolaşmaları yalnız çizimdir (`yurtLife`).
- **Yoldakiler (`errands`):** Haber, yardım, gönüllü, misafir ve taşınanlar `q.way` boyunca yürür, gece konaklar. Haber ancak haberci varınca duyulur; iki yanda Gözcü Kulesi varsa dumanla anında gider. Taşıyıcı (`crew`) kendi listesinde kalır, yürüyenler (`who`) iki listeden de çıkar. Herkesi saymak için `villagers` ile `farFolk` toplanır.
- **Dayanışma:** `pact` paylaşma düzenidir. Köy açsa bağı iyi olan yurt düzene bakmadan yiyecek yollar. Büyük gecede gönüllü gelir ve köy ateşinin bekçisi olur. Gönül bağı (`bond`) yardımla artar, ret ve sessizlikle düşer.
- **Kimse ekran dışında ölmez:** Üst üste üç gece yenilen, dört gün aç kalan ya da karanlık basan yurt boşalır, halkı köye yürür (`abandon`).
- **Son sığınak:** Köy ateşi sönerse ya da köyde kimse kalmazsa oyun bitmez, ateş kardeş yurda geçer (`callRefuge`, `fleeTo`). Kardeş yurt yoksa eskisi gibi biter.
- **Ölçüm:** Dört kişiyle kurulan 12 yurt, 45 gün, yalnız sabah hesabıyla. Yardımsız kalanların hepsi 17-45. günlerde köye sığındı. Yardım istekleri karşılananların 11'i ayakta kaldı, 50. günde 12-16 kişiydi.
- **Kayıt sınaması:** `unreachable` listesi kısa ömürlüdür ve kayda yazılmaz. Kayıttan önceki ve sonraki oyunu karşılaştıran test önce onu temizlemeli.

## Birlikte oynama (31 Aralık 2026)

- **Yöntem:** Her bilgisayar aynı köyü kendisi hesaplar. Ev sahibi adım sayısını ve komutları sırasıyla yollar, konuk aynı sırayla tekrar eder. Konuğun komutu önce ev sahibine gider. Trafik saniyede yaklaşık 0,2 KB; katılırken bir kez kayıt gönderilir (en büyük haritada 550 KB).
- **Kural:** Arayüzden dünyayı değiştiren her yöntemin adı `COMMANDS` listesinde olur. Alana doğrudan yazma, `world.assign(nesne, alan, değer)` kullan ve alanı `coop.js` içindeki listeye ekle. `test/coop.test.js` unutulanı yakalar.
- **Okuma oyunu değiştirmemeli:** Panel açmak rastgele sayı üretir ya da yol haritasını erken hesaplarsa dünyalar ayrışır. Bilinen yerler `LAZY` ve `FILLS` listelerinde korunur.
- **Fark çıkarsa:** 60 adımda bir özet karşılaştırılır, tutmazsa köy yeniden gönderilir. `koy.net.syncs` kaç kez gönderildiğini söyler.
- **Sınırlar:** Oyunu ev sahibinin sekmesi yürütür; sekme arkaya atılırsa oyun herkeste bekler. Yalnız `server.js` ile çalışır, GitHub Pages'te sunucu yoktur. Ocak Yolları tek kişiliktir. En çok 6 kişi.

## Kalınan yer (28 Aralık 2026)

- **Çok büyük haritalar (`SIZES`, `WIDE`):** Ülke 512, Dünya 768, Sonsuz ova 1024 (varsayılan). Menüde 192 ve üstü görünür, küçükler eski kayıtlar ve testler için durur. `isWide()` (192 ve üstü) haritada gürültü irileşir, köyün çevresi ova olur (`mapgen.js` `ease`). 192'den küçük haritalar aynı tohumla eskisi gibi çıkar. `ring` çekirdeklerin uzaklığıdır, haritanın kalanı boş topraktır; maden, tepe ve görülecek yer `reachOfMap()` kadar yayılır. İlk oyun 256 karelik haritada başlar.
- **Büyük haritada hız:** Bölgeler yalnız değişen yerde düzeltilir (`patchRegions`), akış alanı çekirdeklerin 45 kare ötesinde biter (`siegeField`), odun ve taş en çok 150 kare uzakta aranır, uzaktaki kalıntı bekçileri uyur (`napFoes`). Yeni kod her adımda `N * N` dönmesin. Menüdeki harita resimlerini `mapwork.js` ayrı iş parçacığında kurar, küçük harita bilinen toprağı gösterir (`miniView`).
- **Ölçüm (1024, bot, 6 gün):** Kurulum 2 sn, kayıt 0,5 MB, adım ortalama 0,8 ms, en uzun 0,2 sn (gün geçişi).
- **Kutular (`main.js`, `pages.js`):** Sağda aynı anda tek kutu açıktır, listesi `RIGHT`. Yeni kutu bir `<section>`, bir `RIGHT` satırı ve `pager` seçicisi ister. Sığmayan kutu kayar: `pages.js` sağa hep görünen bir çubuk, alta sıradaki başlığı söyleyen bir düğme koyar ve kutu yeniden çizilince yerini korur. Sayfa sayfa atlama denendi, oyuncu fark etmediği için kaldırıldı. `closeRight()` açık kutuyu bitirir.
- **Tam ekranda Esc:** `navigator.keyboard.lock` yalnız Chrome ve Edge'de, oyunun kendi tam ekran düğmesiyle ve F11 ile çalışır. Öteki tarayıcılarda Geri tuşu aynı işi görür.
- **Göster:** `showSpot({ x, y, r, title, lines, who, more })` yeri haritada adıyla işaretler, açıklamasını sağda açar.
- **Enerji:** `powerState(b)` bir yapının durumunu ve yapılacak işi sözle verir. Kutu `gridPanel`, harita etiketleri `powerMarks`.
- **Meclis ekranı (`circle_ui.js`):** Beş sayfa. `woePlan(p)` derdin çaresi hangi adımda, `workGain(w)` dert ne kadar azaldı, `w.circle.trend` son on gün.
- **Komşular (`sim/neighbours.js`):** Köylünün fikri `v.mind.of[komşu] = { n, why }`. Olaylar `folkFeel(komşu, n, neden)` çağırır; neden, "Çamlıbel halkını sever, ..." cümlesine uyacak biçimde yazılır. Elçi ve ortak iş `v.away` + `v.envoy` kullanır. Yeni ortak iş `JOINTS` satırıdır, etkisi `shares(a, id)` ile sorulur.
- **Ölçüm (aynı bot, tohum 2/3/5, 8-9 gün):** Önceki sürümle aynı gidiş.

## Önceki durum (27 Aralık 2026)

**27 Aralık 2026: `docs/plan-emek.md` içindeki bütün adımlar bitti.**

- **Köy aklı (`sim/mind.js`, `sim/council.js`, `sim/minddata.js`, `circle_ui.js`):** Dertler `aches()` ile toplanır, meclis çare seçip oylar, imece kurar, iki gün sonra hüküm verir. Durum `w.circle` içinde, köylününki `v.mind` içinde. Yeni dert `WOES`, yeni çare `CURES` satırıdır. Köy varsayılan olarak kendi karar verir (`circle.mode` 2). Eski kayıtta ilk işler iki üç gün sonra başlar, çünkü dertler önce birikir.
- **İçeriler (`sim/rooms.js`, `roofs.js`):** `b.furn` eşya, `v.visit` ziyaret. O tuşu çatıları açar. Dolu evde uyuyanlar açık çatıda biraz üst üste biner.
- **Buluş ekranı (`needs.js`, `tech_ui.js`):** Buluşlar köyün ihtiyacına göre dizilir.
- **Eski ocak, kara kök, kazıcı, buz (`sim/deep.js`):** `b.old` eski ocak, `b.pest` galerideki kazıcılar, `w.rootsCut` kesilen kök, `w.iceBreak` buz kırma. `w.roots` adı kullanılmaz, o bir yöntemdir. `w.ice` kayda yazılmaz, `mapIce` günden çıkarır. Kökler `planOf` içinde en sona konur, eski katların kayası değişmez.
- **Bina önü (`yards.js`):** Yalnız çizim. Yeni ayrıntı `YARD`, hangi binada duracağı `OF` içinde.
- **Su derdi (`sim/water.js`):** `ditch` dizisi arık (1) ve set (2) tutar. Ocakta `f.wet` dolar.
- **Ölçüm (27 Aralık 2026, aynı bot, tohum 2/3/5/7, 58 sn, 14-17. gün, kış dahil):** Zafer 10, 9, 11 ve 13. günde geldi, ölen yok, adım 0,5-0,6 ms.
- **Eski kayıt:** Yayındaki sürümün botla ürettiği iki kayıt (12. ve 13. gün) yeni sürümde açıldı ve oynandı.

- **Büyük plan:** `docs/plan-emek.md`. Bütün adımları bitti. Fikirlerin ayrıntısı ve ölçümleri `docs/fikir-turu/` içinde.
- **Alt çubuk (`bar.js`):** Yeni bina `BAR` içindeki bir sekmeye eklenmeli, yoksa `test/bar.test.js` geçmez. Sekmede en çok 12 kart. `late` sekmeler ilk binaları açılınca görünür ve sağda durur. Raf tarayıcıda `koyatesi.elalti` altında saklanır. `WAS` ve `toldMoved` geçici: eski yerleri iki oyun günü gösterir, birkaç sürüm sonra silinebilir.
- **Bildirimler (`notices.js`):** `say(..., group)` ile aynı gruptaki haberler tek satırda birleşir (`TOGETHER`). Grupsuz haberler, ad ve sayı dışında aynıysa birleşir.
- **Ocaklar (`sources.js`):** `b.vein` bağlı yatak, `b.dry` yatağın bittiği gün. İşçinin yeri `job.spot`, yalnız gündüz ve `OUTSIDE` binalarında. Kuyu Ocağında iş yerin altında olduğu için işçi binada kalır. Eski kayıtta bağ ilk kazıda kurulur.
- **Çizim uyarısı:** `gl.js` tuval çağrılarının yalnız bir kısmını bilir (`quadraticCurveTo` yok). Yeni çizim iki kipte de denenmeli, `?cizim=2d` tuval kipini açar.
- **Testler:** `node test/hepsi.mjs` bütün testleri aynı anda koşar, yaklaşık 30 sn.
- **Ölçüm (tohum 2/3/5, 45 sn, aynı bot):** İşçinin kaynağa yürümesi dengeyi değiştirmedi, çağlar eskisiyle en çok bir gün farkla geldi.
- **Git:** Depo 26 Aralık 2026'da açıldı, her gelişme ayrı commit. Başlangıç noktası `baslangic` etiketi. Bir gelişmeyi geri almak için `git revert <commit>`.
- **Bağlar (`sim/social.js`, `socialdata.js`):** Güven eskisi gibi `v.mind.trust` içinde. Ortak yaşanan her şey `moment(a, b, tür)` ile yazılır: iki tarafın güveni değişir, ağır basanı `v.mind.past` içinde kalır ve kartta görünür. Basamaklar (`TIES`) karşılıklı güvenin küçüğünden çıkar. Halkalar `world.rings`: güvenen üç kişi kurar, yan yana çalışan halka %5 hızlanır. Akşamüstü bir kısmı ateş başına oturur (`v.eve`), birkaç kişi dostunun evinde yatar (`v.guest`). Dostlar hasta ziyaret eder, ikinci gece aç kalana ekmeğini verir, küsleri barıştırır, yas tutar; evlilikte gönül sayılır. Ayrı rastgele dizisi `sorng`. Yeni hatıra için `MOMENTS` satırı ve bir `moment` çağrısı yeter.
- **Ev içi sahnesi (`scene.js`, `ambient.js`):** Yalnız gösterir, oyunun durumuna dokunmaz. Her eşyanın durakları `STATIONS`, hareketler `ACTS`, binanın asıl tezgâhı `MAIN` içinde. Köylü eşyaların çevresinden dolaşarak durağa yürür (`route`), malzeme taşır, dostuyla laflar, küsüne sırtını döner; gece biraz oturup yatağına gider. `ambient.js` pencerenin ardını, gün ışığını, ocağı ve gecenin gölgesini çizer. Yeni eşya ya da oda eklenince `test/interior.test.js` her durağa yol olduğunu ve her hareketin bir yerde görüldüğünü denetler. "Hareketi azalt" açıkken herkes yerinde durur. Çatısız görünüşte gezinme `roofs.js` içindeki `pace` ile.
- **Komün düzeni (`sim/commune.js`, `COMMUNE`):** Her sabah köyün en çok eksiğine göre ortak hedef seçilir (`plan`); `deed` ve biten yapılar sayılır, o işte çalışan %5 hızlanır, tutarsa gönüller hoş olur. Oyuncu sabah değiştirebilir (`setPlan`, ortak oyunda komuttur). Nöbet (`rota`): saka, aşçı, çocuk bakıcısı; en az tutan seçilir, vakti gelince `dutyCall` işinden çağırır. Ortak aş sofrayı %4 azaltır, bakıcıyla büyüyen çocuk onun işini biraz bilir. `swapHomes` her sabah en çok bir ev değişimi yapar: işe (`v.spot`) ve halkadaki dosta yakınlık. Birlik (`unity`) gönül, dostluk, halka, tutan hedef ve küslükten çıkar; 50 üstü herkesi en çok %4 hızlandırır.
- **Su ihtiyacı (`sim/thirst.js`, `DRINK`):** `v.water` 1–0 arası. Köylü 0,3'ün altında işini bırakmadan suya gider (`v.sip`): küp, çeşme, fıçı ya da tatlı su kıyısı. Yük bıraktığı yerin 3 kare yakınında su varsa ayaküstü içer (`sipBy`). Küpü (`world.jug`) yemek işindeki biri doldurur (`jugJob`). Susuz kalan %12 yavaştır ve derdi meclise gider; çare zaten `thirst` ailesinde. Bekçi, çocuk ve konuk susamaz. Denge (aynı bot, tohum 13–48): önce 35/36 zafer 10,06 gün, sonra 35/36 zafer 10,06 gün.
- **Dışarı giden yük (`sim/freight.js`, `FREIGHT`):** Araç, uzak durağa yakın şantiyelerin malını köyden toptan götürür (`l.out`), dönüşte uzak malı getirir (`l.load`). Durağın yükleme rafı `b.shelf` köyün hesabındadır; `b.hold` (araç bekleyen uzak mal) değildir, ama yakındaki şantiyeye lazımsa `useHold` onu orada bırakır. Köy durağına 8 kareden uzak depoların malını ambarcı yığar (`bayJob`). Mal yoldayken kimse aynı yük için yürümez (`coming`). Yalnız uzak depo kuralı olan büyük haritalarda çalışır.
- **Ulaşım hatları (`sim/routes.js`, `ROUTE`, `VEHICLES`):** Araç eklemek için `VEHICLES` içine satır yeter. `rail` ray ister, `power` durağın enerjisini kullanır, `under` yer altından gider (ray haritasına girmez, saldırıya uğramaz, toprağı değiştirmez).
- **Şehirleşme (`sim/city.js`, `sim/citydata.js`, `city_ui.js`, `art_city.js`):** `worthOf` mahalle değerini, `homeNeeds` sınıf isteklerini verir. Sınıf `b.cls`, rütbe `city.rank`, kararlar `LAWS`, yatırımlar `FUNDS`, binaların günlük altını `CARE`. İmar alanları `zone` dizisidir, borular `pipes` ile yollardan hesaplanır ve kayda girmez.
- **Sanayi ve Modern Çağ (`sim/modern.js`, `sim/moderndata.js`, `art_modern.js`):** Kademe 6 ve 7. Buluşların `fx` anahtarları `loreFx` ile okunur; yeniler: farm, crop, immune, tough, coil.
- **Mahalleler ve muhtar (`sim/wards.js`, `sim/warddata.js`):** Mahalle `city.wards` içinde, evdeki kimliği `b.ward`. Kodda `hoods` diye okunur, çünkü `w.wards` büyü kalkanlarınındır. `wardDawn` `lordDawn`dan sonra çalışmalı, o eski kararları siler. Yeni şehir olayı için `TOWN_EVENTS` ve `wards.js` içindeki `TOWN` listesine birer satır eklenir.
- **Sokak (`sim/street.js`, `STREET`):** `road` dizisinde 1 taş yol, 2 cadde. `wheels` köylünün o an bindiği aracı verir, `traffic` karedeki otomobil sayısıdır.
- **Turizm (`sim/tourism.js`, `TOUR`, `SIGHTSEE`):** Turistler `city.guests` içinde, her sabah yenilenir. Yeni bir gezilecek yer için `SIGHTSEE` içine satır yeter.
- **İki kopya:** Oynanan sürüm `main` dalı ve 3007. Geliştirme `gelistirme` dalında, `.claude/worktrees/gelistirme` içinde ve 3008'de yapılır. `node yayinla.mjs` ile aktarılır, oyuncu sayfayı yenileyince görür.
- **Hizmetler (`sim/services.js`, `BUDGET`, `SERVICES`, `TRASH`):** Bütçe `city.budget`, çöp `b.trash` içinde. `serves(id)` hazine yetmeyen gün 0 döner. `siteWatch` köy ateşinden ulaşılamayan şantiyeyi (`b.noway`) bir kez haber verir.
- **Meslekler (`sim/scholars.js`, `DEGREES`, `STUDY`):** Bölüm `b.course`, öğrenci `v.study`, diploma `v.degree`. Sayılar her sabah `city.skilled` içine yazılır.
- **Ticaret anlaşmaları (`sim/treaty.js`, `TREATY`):** Teklifler tohumdan gelir, anlaşma `a.treaty` içinde durur.
- **Rütbe hedefi:** Ev sayısını değil, o sınıf evde oturan kişiyi sayar. Yoksa evini yükselten oyuncu cezalandırılıyordu.
- **Şehir ölçümü:** `node test/sehir.js [tohum] [boyut] [saniye] [kayıt]` şehir kuran botu oynatır, evlerin eksiklerini sayar. Dosya adı `bot.js` ile bitmemeli, yoksa `bot.js` kendi ölçümünü de başlatır.
- **Son uzun ölçüm (26 Aralık 2026, tohum 2/3/5, 300 sn, 26-29 gün):** Can kaybı ve yenilgi yok. Modern Çağ'a tohum 3 (20. gün) ve 5 (21. gün) ulaştı. Tohum 2 demirsiz kaldı: bot tek cevher madeni açtı, iki yatak boş duruyordu. 24. günde altın 102-1050. Botun hiç otomobili ve ticaret anlaşması olmadı, bu ikisi uzun oyunda ölçülmedi.
- **Aynı ad tuzağı:** `data.js` öbür veri dosyalarını `export *` ile alır, aynı ad sessizce gölgelenir. `test/services.test.js` bunu denetler.
- **Oyun ve geliştirme ayrımı:** Oyun ana klasörden, `main` dalından, 3007'de çalışır ve dosyaları açılışta belleğe alır; geliştirme `.claude/worktrees/gelistirme` klasöründe, 3008'de, `CANLI=1` ile çalışır ve ağa kapalıdır. Aktarmak için geliştirme klasöründe `node yayinla.mjs`: testler geçmezse durur, geçerse birleştirir ve oyun sunucusunu yeniden başlatır (süreç numarası `.claude/oyun.pid`).
- **Yerel ağ:** 3007 `HOST=0.0.0.0` ile açılır, yalnız bu bilgisayar ve `192.168.` adresleri girebilir (`AG` ile değişir). Kayıt tarayıcıda durur; başka bilgisayara menüdeki kayıt dosyasıyla taşınır.
- **Çizim döngüsü:** `loop` bir karedeki hatayı yakalar, kaydeder ve sürdürür. Yeni atölyenin kıvılcım rengi render.js `craft` satırındadır.
- **Seviye özellikleri (`sim/feats.js`, `sim/featdata.js`):** Her yükselen binanın `FEATS` kaydı vardır: `two` II. seviyede kendiliğinden açılır, `three` III. seviyede oyuncunun seçtiği iki uzmanlıktır, Köy Ateşi'nde `steps` kullanılır. Yeni özellik için çoğu zaman bir satır yeter, `fx` anahtarları dosyanın başında yazar. Kancalar: `featHit` ve `featShot` (kule), `featFoe` (düşman), `featThorn` (duvar), `featDone` ve `featSaves` (üretim), `featTick` (saniyede bir), `featDusk`, `featDawn`. Seçim `b.feat`, türün son seçimi `featPick` içindedir ve yeni binalara geçer. Bot II. seviyeye çıkıyor ama III. seviyeye çıkmıyor: III. seviye uzmanlıklarının uzun oyundaki dengesi ölçülmedi.
- **Soyların ikinci katmanı (`sim/bloodlines.js`, `sim/blooddata.js`):** Yeni nişan için `MARKS` içine bir satır yeter; `lead` baskın demektir, `fx` çarpanları `markOne` ve `markFx`, toplanan etkileri `markSum` okur. Hayvanda `m` nişan kopyaları, `br` ırk, `vig` melez, `told` ortaya çıkan taşıyıcılık. Eşleştirme `b.mate`, ırklar `w.breeds`, panayır `w.show`. Testlerde sayı kesin olacaksa genlerle birlikte `a.m = {}` de yapılmalı. Ölçüm (30 tohum, bol yem, 8. gün verim ortalaması): koyunda seçimsiz −0,1, seçimle +1,5, elle eşleştirmeyle +3,0.
- **Hayvan ve bitki genleri (`sim/breeding.js`, `sim/breeddata.js`, `breedview.js`):** Ağılda `b.flock` (hayvan başına `g`, `p` ana baba, `n` kuşak, `keep` damızlık), tarlada `b.strain`, atta `h.g`. `b.herd` sayısı durur, `flockOf(b)` listeyi ona uydurur; hayvan ekleyip çıkarırken `joinFlock` ve `slaughter` kullan. Seçim ağıl ve ahırda `b.aim`, tarlada `b.pick`. Atın `keep` alanı oyuncunun verdiği binicidir, damızlık `keepBlood` alanında durur. Kalıtımın zarı ayrıdır (`geneRoll`). Eski `line` puanı ilk açılışta verim genine döner, köpeklerde `line` sürer.
- **Havzalar (`sim/mining.js`, `sim/minedata.js`, `art_mine.js`):** Havza da `lodes` içindedir, `tiles` ve üç katmanlı `lay` alanlarıyla ayrılır; `left` katmanların toplamıdır. Tanınma şartı `BASINS` içindeki `age`/`tech`. Ocağın indiği katman `BUILDINGS[..].depth`, en derini `deepmine` açar. Yeni maden için `BASINS`, `MINE_GOODS`, `PIT_PRICES`, `PIT_TEXT`, `GOODS_WORD`, `MINE.time/yield`, main.js `RES`, bir `SYMBOL` ve `VEIN_TINT` gerekir.
- **Çağ bedelleri (`PIT_COSTS`):** Geç çağın bina, buluş ve araç bedelleri burada eski bedelin üstüne yazılır; moderndata.js içindeki sayı tek başına geçerli değildir.
- **Maden ölçümü (`test/sehir.js`, 64 kare, 300 sn, tohum 2/3/5; havza yeri kalıntılardan uzaklaştırılmadan önceki sürüm):** Ölüm yok. Modern Çağ'a 3 numara 22., 5 numara 24. günde vardı; 2 numara 29. günde Sanayi Çağı'nda ve demirsizdi. Bot Petrol Kulesi'ne enerji hattı çekmez, bu yüzden petrol ve motorlu araç dengesi ölçülmedi.
- **Kuyu güvenliği:** Zar günde bir kez, `PIT.after` kazıdan sonra atılır. Kaza kimseyi öldürmez, ocağı iki gün kapatır.
- **Tükenen yataklar (`deepLode`, `MINE.deep`):** Küçük haritada toplam 780 cevher var, geç buluşlar tek başına 1160 demir ister. Derin Ocak buluşundan sonra biten cevher, kömür ve tuz yatağı az da olsa verir; mücevher yatağı biter.
- **Zaferden sonrası (`sim/after.js`, `AFTER`):** `carryOn` oyunu sürdürür, `w.free` durumu tutar. Yarık, sönmüş çekirdeklerden birinin yeni yerde uyanmasıdır. Zorluk `warDay` ile yavaş artar.
- **Denge (26 Aralık 2026):** Aynı botla beş küçük oyun (Zor Vadi ve Dağlık, Normal Vadi ve Kıyı, Kâbus Adalar) eski ve yeni kuralda oynandı: ikisinde de dördü kazanıldı, biri 16 gün sınırında sürüyordu, ölen köylü yok. Şehir de kuran deneme botu (depoda değil) Sanayi Çağına 15–16. günde vardı.

### 25 Aralık 2026

**Enerji ve makineler (25 Aralık 2026, yarım):** Kurallar `public/src/sim/machines.js`, sayılar `data.js` içinde `GRID`, `SOURCE`, `MACHINE`, testler `test/machines.test.js`. 12 yeni bina Makine sekmesinde; hat, volan, öncelik, yıpranma ve Enerji katmanı yazıldı.
Kalanlar: bot makine kurmuyor, denge ölçülmedi; kare hızı ölçülmedi; bina tablosuna yeni binalar eklenmedi.

- **Alt çubuk (`gains.js`, `slotKey`):** Kısayol binaya değil sıraya bağlıdır: açık sekmede soldan sağa 1–9, 0, Shift+1, Shift+2. Z ve C sekme değiştirir. Çubuk her sekmede 12 sütun ve aynı yüksekliktedir; bir sekmeye 12'den fazla bina eklenirse ikinci satır açılır. Kutunun alt satırı `gainsOf` ile getiriyi yazar.
- **Enerji göstergeleri:** `powerSum` toplamı verir. Üst çubuk çipi, bina panelindeki `powerBox`, yerleştirme ipucu ve haritadaki şimşek (`boltOver`) bunu kullanır. Makineler de yoğunlaştırılır (`GRID.push`: %50 hız, %80 fazla enerji, iki kat yıpranma).


Aşama numaraları `game_design_roadmap.md` dosyasına göredir.

- **Buluş ağacı (`MORE_TECHS`, `LOST_TECHS`, `DEEP_TECHS`):** Beş dal, beş kademe. Kademe 3, 4 ve 5 sırasıyla Zanaat, Demir ve Aydınlanma Çağı ister. `needs` aynı daldan, `also` başka daldan önkoşuldur, `rival` ikisinden birini seçtirir, `opens` bina açar. Sayıya işleyen etkiler `fx` alanında durur ve `loreFx(anahtar)` ile toplanır. Bir oyunda sekiz kadim bilginin dördü vardır (`lostHere`).
- **Köy Odası (`HALL`, `THEMES`, `TALK`):** `hallDusk` akşam köylüleri çağırır, gelenler `b.eve` içine yazılır, etki sabah `hallDawn` ile işler. Sözlerdeki `{o}`, `{tech}` gibi yerleri `talkFacts` doldurur, bilgisi olmayan söz söylenmez.
- **Kapanan yollar (`seals`, `splitVillage`):** Köyü ikiye bölecek bina kurulmaz. Bir binanın son girişi de kapatılamaz (kule dışında). Bölünen köyde oduncular depoya ulaşamadan kesiyor ve bütün orman boşa gidiyordu. Duvar, tarla ve yol bu kuralın dışındadır.
- **Tüccarlar (`MERCHANT`):** Depo %90 dolunca fazlası satılır, %70'i kalır. `autosell` ile kapanır.
- **Uzun oyun dengesi:** Aynı botla, sonuna kadar oynanan 12'şer oyun (Küçük, Vadi), kazandı/kaybetti: Normal eski 12/0, yol ve kapı düzeltmesinden önce 10/2, şimdi 12/0. Zor eski 10/2, şimdi 10/2. Oyunlar 10–19. günde bitiyor, bot bu sürede 4–12 buluş yapıyor; ağacın üst kademeleri denge ölçümünde neredeyse hiç görünmedi.
- **Açık arazide denge (25 Aralık 2026):** Küçük Vadi, 40 günle sınırlı 22 oyun: 18'i kazanıldı, kaybedilen yok, 4'ü 40. günde sürüyordu. İncelenen birinde bot gölün arkasındaki çekirdeğe ışık kulesi dizemiyor, çünkü zinciri düz çizgide kuruyor; başka birinde mana yetmiyor. Bot deposunu nadiren doldurduğu için eserlerin geç oyundaki etkisi onunla ölçülemez.
- **Yoğunlaştırma (`PUSH`, `pushJob`):** `b.push` açıkken binanın yeri bir artar, iş %30 hızlanır, dinlenmiş köylüler başka işten önce oraya gider. Orada 45 saniyeden uzun çalışan ertesi gün yorgundur (`v.strain`). Ağılda yoktur, çünkü ürünü sürü belirler. Bot kullanmaz.
- **Bekçiler aracı (`squadsIn`, `squadSpots`, `sendSquads`):** Alan sürüklenince içindeki kışlalar ve bekçilerin kışlaları seçilir, tıklanan yere her kışla kendi sırasıyla yan yana dizilir. Seçim araçta durur (`tool.ids`), kayda yalnız `b.post` girer.
- **Özel mallar (`EXTRA`, `LODES`, `USES`, `sim/goods.js`):** Yataklar tohumdan `placeLodes` ile yerleşir, oyunun rastgele dizisini kullanmaz; eski kayıtlar yüklenince de eklenir. `mine` ürününü yanındaki yatağa göre `lodeOf` seçer. Mallar kendiliğinden kullanılır: akşam `goodsDusk` ve `coalHeat`, sabah `salted`, `doseSick`, `goodsDawn`. Üstte tek "Mallar" çipinde dururlar. Yeni mal eklerken `EXTRA`, `PRICES`, `USES.text`, `RES` ve `SYMBOL` birlikte dolmalı. Bot bu binaları kurmaz.
- **Yolunu değiştirmeyen köylü (`headed`):** Sığınak ve depo seçimi yoldayken değişmez. Önceden her adımda kuş uçuşu en yakına bakılıyordu ve dolambaçlı yolda köylü iki bina arasında takılıp kalıyordu.
- **Tünel (`tunnel`, `TUNNEL`, `sim/tunnels.js`):** Biten ağız en yakın eşsiz ağza bağlanır (`b.link`, iki yönlü). `mapTubes` bağlantıları `reindex` içinde kurar; `findPath` bunları `links` olarak alır, `joinRegions` iki yanı tek bölge sayar. Geçen köylüde `v.tun` ve `v.inside` çıkış ağzının kimliğidir, `crawl` yürütür. Düşman, at, köpek ve konuk kullanamaz (`walk` tünelleri yalnız `goTo`dan alır); binici atıyla geçer, dövüşen düşmanı tünelden kovalamaz.
- **Tünelin dengesi:** Aynı bot (`bot.tunnel`, çok dolanan yola iki ağız kurar), Zor ve Kâbus, Vadi ve Dağlık, küçük harita, en çok 40 gün, 40'ar oyun (kazandı/kaybetti/süren): tünelli 36/1/3, tünelsiz 35/1/4. Tünel 40 oyunun 23'ünde kullanıldı.
- **Geçit ve patika (`passage`, `TRAIL`, `sim/trails.js`):** Her adım `tread` dizisine iz bırakır (`wear`), sabah azalır; `trailOf` 0–2 derece verir ve `walkCost` ona bakar. `yields` geçidin hangi binanın yerine kurulabileceğini, `passSpots` harita katmanındaki kırmızı önerileri belirler. Aynı botla 12 oyunun (Normal 7, Zor 5) hepsi kazanıldı; önceki ölçümde 40. günde bitmeyen tohumlar (Normal 4, Zor 2, 4, 8) yeniden denenmedi. Kemerin içi boş çizilir, zemini ayrı çizimdir (`passfloor`).
- **Açık arazi (`OPEN`, `openLand`):** Yeni haritada köyün çevresi `OPEN.core` kare yarıçapında boştur, dağınık ağaç ve kayalar silinir, malı kalan korulara ve ocaklara geçer. Eski kayıtlar değişmez, eski tohumlar artık başka arazi verir.
- **Büyük eserler (`WONDERS`, `WONDER`, `sim/wonders.js`):** Kaynak bolluğunun gideri. Taşıma işi `kind: 'build'` ve `haul: mal` alanıdır, `updateHaul` yürütür; iş yarıda kalırsa sırttaki yük depoya döner. Aşama `b.stage` (3'ten sonrası görkem, `WONDER.max`), taşınan `b.given`. Bol malı tamamlanan eserin özel malını `wonderBuy` pazardan alır. `wonderMap` önbelleği bina biter, yıkılır ya da aşama değişirse boşaltılır. `upkeep` sabah bakımını, `glut` dolan maldan iş gücünü çekmeyi yapar (`UPKEEP`).
- **Malzeme çipleri:** Üstteki malzemeye tıklayınca `openMarket` pazarı ilgili sekmede açar, pazar yoksa binayı ele verir.
- **Paneller:** Sol sütun üç sekmedir. Sağdaki bilgi ekrana sığmazsa `fitInfo` onu sekmelere böler; yeni bir kutu eklerken `inTab(ad, kutu)` ile sekmesini ver.
- **Bildirimler:** Oyun dururken süreleri de durur (`fadeNotes`).

- **İcatlar (`INVENT`, `ACTS`, `POWERS`, `FORMS`, `QUIRKS`, `PROBLEMS`):** İcat anahtarı `iş+iş.güç.biçim` biçimindedir ve `device` binasının `mat` alanında durur; maliyet, ad ve çizim ondan çıkar. Parçaların uyumu tohumdan gelir (`bondOf`), mucidin yaşadıkları parçaların şansını değiştirir (`bent`). Yeni iş eklerken `ACTS`, `HEAD` (çizim) ve `updateDevice` ya da `deviceTick` birlikte değişir.
- **Karanlığın Efendisi (`LORD`, `PLANS`, `LORD_TEMPERS`):** Plan, sabah hazırlanan saldırının biçimini değiştirir, toplam gücünü artırmaz (`shapeRaid`). Yalnızca öfkesi saldırıyı kalabalıklaştırır.
- **Karar kutusu:** `askPlayer({ kind: 'X', opts })` açar, yanıt `onX(data, i)` yöntemine gider. Süresi dolarsa `i` −1 olur.
- **Büyü ve tanrı eli (`MAGIC`, `DIVINE`, `GOD`):** Toprağı değiştiren güçler `reshape` ile çalışır; köyün, bir çekirdeğin ya da yurdun yolunu kapatacaksa değişiklik geri alınır.
- **Siyaset (`POLITICS`):** Dostluk artık −100 ile 100 arasındadır. Küçük haritada yurt olmadığı için kervanlar haritanın kenarından gelir.
- **Köy ateşinden yol:** `canReach(center, …)` her yere "evet" der, çünkü ateşin karesi geçilmezdir. Köyden yol sorarken `fromFire` kullan.
- **Yöntem adları:** Bütün sistemler aynı `World` sınıfına eklenir, aynı ad ötekini sessizce ezer. `invent.test.js` çakışmayı yakalar.
- **Bu beş sistemin dengesi:** Aynı botla (yeni sürümde icat, karar ve inancı da kullanır). Normal Küçük 12 gün, 5 oyun (kazandı/kaybetti/süren): yeni 0/0/5, eski 1/0/4. Zor Küçük 10 gün, 3 oyun ve Büyük harita 9 gün, 2 oyun: iki sürümde de hepsi sürüyordu. Sayılar az, oyunlar sonuna kadar oynanmadı.

- **Motor kararı (1):** Bağımlılıksız JavaScript; oyun alanı WebGL2, yedeği Canvas. Simülasyon çizimden ayrı, yani başka motora taşınabilir.
- **Çalışan:** harita, kamera, bina yerleştirme, kaynaklar (3) · köylüler, işler, öncelik (4) · A*, yol, kapı (5) · 7 düşman ve çekirdek bekçisi, 2 kule, tuzak, duvar, kışla ve gece bekçileri (6) · gün/gece, uyarı, sabah raporu, basit saldırı yönetmeni (7) · nüfus, yemek, moral (8) · karanlık, çekirdek, ışık (10) · 12 teknoloji, 3 dal (11) · 3 büyü (12) · efektler ve müzik · kayıt (16)
- **Zorluk (17.4):** Kolay, Normal, Zor, Kâbus. Değerler `data.js` içindeki `DIFFICULTY`.
- **Ustalık (4.5, 8.5):** Köylü yaptığı işte beş basamakta ustalaşır (`SKILL`). Ustalar hızlı çalışır, bildiği işi seçer, ölünce moral daha çok düşer.
- **Olaylar (18.3):** Tüccar, kafile, şenlik, kuraklık, mana taşması, karanlık ay (`EVENTS`).
- **Kalıntılar (15.4):** Maden, boş köy, tapınak, kütüphane. Üç kişilik ekip gündüz gider (`RUINS`, `SCOUT`).
- **Bina seviyeleri (11):** Çoğu bina 3. seviyeye çıkar (`up`, `LEVELS`). Malzeme peşin, işi köylüler yapar.
- **Çekirdek bekçisi (10.3):** Çekirdeğin canı yarıya inince uyanır, yaşarken çekirdek zarar görmez (`WARDEN`).
- **Tuzak ve yeni düşmanlar (18):** Dikenli tuzak (`TRAP`). Kazıcı duvarın altından geçer, gölgeyi kuleler yalnızca ışıkta görür.
- **Öncelikli yerler (`works.js`, `favor`, `b.first`):** `F` aracıyla ağaç, kaya ve bina işaretlenir. Köylü o türden iş seçerken önce işaretlilere bakar, ulaşılamıyorsa normal seçime döner. Hangi işe kaç kişinin gideceğini hâlâ iş önceliği belirler. İşaret kaynak bitince kalkar.
- **Sağlam köprü (`deck`):** Kare kare uzar, göl, deniz, nehir ve kayalığa kurulur. Kıyıya ya da başka köprü parçasına bitişik olmalı. Düşman da yürür, üstündekine saldırmaz.
- **Kurulma adımları (`BUILD`, `stageOf`, `site.js`):** Bina 4, tarla ve köprü 3, duvar gibi küçükler 2 adımda kalkar. Adımlar görülsün diye sürüklenmeyen binaların emeği 1,6 kat (`BUILD.pace`). Aynı botla 12 günlük 5 oyunda iki sürüm de 1 kazandı, hiç kaybetmedi.
- **Köylünün rotası (`errand`):** Seçili köylünün yolu, hedefi, kalan kare ve süresi. Kamera takip edebilir.
- **Planlama (13.6):** `P` ile malzeme yokken yer işaretlenir, sırayla kurulur (`PLAN`, `runPlans`). Kayalık yere de konur, köylüler önce orayı açar.
- **Ağaçlı yere inşaat:** Yol dışındaki her bina ağacın üstüne konur. İnşaatçı önce ağacı keser, odunun yarısı depoya girer (`CLEAR`, `clearTree`).
- **Harita katmanları (13.5):** `L` ile savunma, saldırı yolu, ışık, depolar (`LAYERS`, `World.layer`).
- **Üretim zinciri (9):** Bıçkıhane, Taş Atölyesi, Fırın, Aşevi, Tütsühane (`CRAFT`). Tahta ve kesme taş 3. seviyede (`LEVELS.refined`), surda ve mancınıkta harcanır. Atölye yalnızca yedeğin (`keepOf`, panelden ayarlanır) üstündeki malzemeyi işler; sabit ve düşük yedek denendi, taşı tüketip kuleleri geciktirdi.
- **Harita türleri:** Vadi, Kıyı, Adalar, Dağlık (`MAPS`, `mapgen.js`). Yeni oyun ekranındaki önizleme, oynanacak haritanın kendisidir.
- **Harita boyutu (`SIZES`):** Küçük 64, Orta 96, Büyük 128, Dev 192, Uçsuz bucaksız 256, Kıta 384 ve üstü (bkz. "Kalınan yer"). Zemin 32×32 karelik parçalar hâlinde, göründükçe çizilir (`render.js` `part`). Çekirdek, kalıntı ve yaban hayvanı sayısı boyutla artar. `N` etkin dünyanın boyutudur; birden çok dünya açıksa kullanmadan önce `world.focus()` çağır. Büyük haritada uzaktaki düşman hızlı yürür (`MARCH`), yoksa sabaha kalır.
- **Mevsimler:** Dörder gün (`SEASONS`). Ürün, fiyat, kışın odun yakma, ilkbaharda orman büyümesi (`regrow`).
- **Deniz:** İskele (`shore`), balık, üç günde bir ticaret gemisi (`SHIP`), denizden çıkan boğulmuşlar (`landingSpot`).
- **Ekonomi:** Altın, Pazar, kayan fiyatlar, vergi, göçmen ve onarım (`PRICES`, `MARKET`, `TAX`, `SERVICE`). Al-sat döngüsünün kâr bırakmadığı testle korunur.
- **Kalıntı çevresi:** Köylüler bekçili kalıntıdan uzak dolaşır, dibine bina kurulmaz (`markLairs`). Bu olmadan köylüler tek tek ölüyordu.
- **Denge:** Basit botun 25 gün sınırıyla sonucu (kazandığı / kaybettiği / süren): Kolay 7/1/0, Normal 7/9/8, Zor 4/14/6, Kâbus 1/5/2. Sonuç tohumdan tohuma çok oynar; iki seviyeyi karşılaştırmak için 8 oyun az, 24 oyun kullan. Bot az balista kurar, duvar örmez. İnsan oyuncuyla henüz ayarlanmadı. Bu sayılar üretim zincirinden öncedir. Zincirle Normal, 48 oyun: atölye kuran bot 19/16/13, kurmayan 20/12/16; yani zincir bota belirgin bir üstünlük de yük de getirmiyor. Öteki seviyeler yeniden ölçülmedi. Haritalar, mevsimler ve ekonomiyle Normal (kazandı/kaybetti/süren): Vadi 4/1/7, Kıyı 8/1/3, Dağlık 4/1/7 (12'şer oyun), Adalar 7/7/10 (24 oyun). Sayılar az, haritalar arasındaki küçük farklara güvenme.

- **Akıllı köylüler (4):** Düşmandan kaçar, yakınında düşman olan işi almaz, yaralıyken dinlenir, depo uzaksa birkaç yük toplayıp döner (`WITS`). Akşam da çalışır, eve yetişecek kadar süre kalınca işi bırakır (`EVENING`, `clocksOff`). Panelde ne yaptığı ve nedeni yazar (`reason`).
- **Besin (8):** Tahıl, balık, sebze (`FOODS`, `GROUPS`, `CROP`). Sofradaki çeşit moral, hız ve sağlık verir (`TABLE`), taze yemek bozulur. Bahçe, Aşevi, Tütsühane ve tayın (`RATIONS`).
- **Huylar ve evrimi (`TRAITS`, `EVOLVE`):** Her yetişkinin bir huyu var. Çocuk çoğunlukla ana babasından birine çeker; usta, nöbet tutan ve kesesi dolu olanın huyu ağır basar. Huy geçerken üç basamağa kadar güçlenebilir (çok, eşsiz); yalnızca `good` listesindeki etkiler büyür. Beş huy yalnızca iki huyun birleşmesiyle doğar (`from`): Yiğit, Şen işçi, Tedbirli, Sofra ustası, Tüccar ruhlu. Huya göre davranış yazarken `v.trait === 'x'` yerine `acts(v, 'x')` kullan. Köy halkı ekranı dağılımı ve ilk günden bu yana değişimi gösterir.
- **Çağlar (`AGES`, `PATHS`, `sim/ages.js`):** Ocak, Zanaat, Demir, Aydınlanma. Hedeflerin `enough` kadarı tamamlanınca oyuncu üç kalıcı yoldan birini seçip çağ atlar. Köy ateşi ve evler çağla değişir. Buluşlar sıraya girebilir (`tech.queue`). Bot ile Küçük harita, 25 gün, 24 oyun (kazandı/kaybetti/süren): çağsız 12/6/6, çağlı 19/1/4.
- **Çağ eklemek:** Yeni hedefi `AGES` içine yaz; türü yoksa `ages.js` içindeki `COUNT` tablosuna ekle. `go` tıklanınca açılacak bina ya da ekrandır. Yeni yol `PATHS` satırı ve etkisini okuyan bir `walks('id')` ister.
- **İstekler (`ORDERS`, `ORDER`):** İkinci günden sonra köylüler en çok iki istekte bulunur. Ödül malzeme ya da fikir, her zaman moral. Süresi dolan istek cezasız kalkar.
- **Komşular (`ALLIES`, `ALLY`):** Tohumdan seçilen üç dost köy. Hediye, takas, bilgin, düğün; köy başına günde bir iş. Dostluk azalmaz, 80'de her sabah hediye gelir. Harita dışındadırlar, saldırmazlar.
- **Kronik ve Anıt Taşı (`CHRON`):** Büyük olaylar `chronicle(metin, sembol)` ile yazılır. Anıt Taşı kronik uzadıkça sabahları moral verir.
- **Çekirdek huyları (`TEMPERS`):** Obur, uykucu, gururlu, mana damarlı, ürkek. Tohumdan hesaplanır, kayda yazılmaz.
- **Rehber (`guide.js`):** 13 adım, oyuncu işi yapınca kendiliğinden ilerler. Rehber bitince ipuçları ilk karşılaşmada bir kez çıkar; `?` ekranındaki "Şimdi ne yapmalıyım?" aynı `TIPS` listesini kullanır. Yeni ipucu için `when` ve `text` yeter.
- **Arayüz ayarları:** Yazı boyutu, renk canlılığı, gece aydınlığı, hareketi azaltma (`looks`). CSS'te yazı boyutları `calc(Npx * var(--fs))` ile yazılır.
- **Büyük gece ve nimet (`sim/boons.js`, `GREAT`, `BOONS`):** Her mevsimin son gecesi saldırı 1,25 kat, ertesi gece 0,6 kattır. Sağ çıkan köy üç nimetten birini seçer; nimet kalıcı ve bedelsizdir, seçilmezse bekler. Yeni nimet eklemek için `BOONS` satırı ve etkisini okuyan bir `boon('id')` çağrısı yeter. Toplanan değerlerde ikinci sayıya 0 ver.
- **Büyük gecenin dengesi:** Hep ilk kartı alan botla, aynı tohumlar (kazandı/kaybetti/süren): Normal Küçük 24 oyun 16/1/7 (önce 15/1/8), Büyük 12 oyun 7/0/5 (önce 7/0/5), Zor 36 oyun 19/4/13 (önce 18/8/10). Oyun zorlaşmadı.
- **Nehir (`sim/river.js`, `RIVER`):** Adalar dışındaki her yeni haritada var. Kendi rastgele dizisini kullanır, arazinin kalanı eski tohumlarla aynıdır; eski kayıtlarda `river` null kalır. `path` 2×2 karelik damgalardır, `stream` karenin sırasını, `ford` sığ geçidi tutar. Yürüme kuralı `walkCost`/`siegeCost` içinde: geçit, köprü ve baraj dışında su geçilmez.
- **Nem:** Suya 4 kareye kadar yakın tarla ve bahçe %30'a kadar hızlıdır, kuru toprak eskisi gibidir. Nemli tarla kuraklıktan etkilenmez. `L` katmanı: Verim. Deniz nem vermez.
- **Baraj (`DAM`) ve sel:** Gölet dolunca kıyıya bir kare taşar (`b.flood` eski araziyi saklar), çekilince arazi geri gelir. Sel (`surges`) düşmanı yaralar ve geri atar, köylüye dokunmaz.
- **Su değirmeni (`MILL`):** Yakındaki atölyelere hız verir (`millBoost`), gücü nehrin akışına bağlıdır.
- **Tepeler (`sim/land.js`, `HILL`):** `hill` dizisi: 1 tepe üstü, 2 rampa, 3 yamaç. Yamaç `BLOCK` arazidir, yürünmez. Rampaya yalnız duvar, kapı, tuzak, hendek ve yol yapılır. Tepedeki kulenin menzili `highGround` kadar artar; yerindeki kule için `rangeOf` değil `reachOf` kullan. Nem tepeye çıkmaz. Yamaçların ve özel yerlerin altında kalan odun `shapeLand` sonunda köye yakın ağaçlara dağıtılır; yoksa tepeli haritada köy yavaş büyür.
- **Özel yerler (`SIGHTS`):** Yaşlı ağaç (moral, düğün), kaplıca (Şifahane iki kat hızlı), demir damarı (yanında Taş Atölyesi varsa kule ve bekçi gücü), sazlık (yumurta, saz, yavaş düşman). Bulunmamış ya da toprağı bozuk yer işe yaramaz (`sightsOf`).
- **Yer adları:** `places` ve `sights` içinde; `L` katmanı Yerler. Akşam uyarısı düşmanın geçeceği geçidin adını verir (`approach`).
- **Sis (`FOG`):** `fog` dizisi yalnız görünümü örter, kuralları değiştirmez. Köylüler, binalar ve sisli yere tıklanarak yollanan gözcü (`survey`) açar.
- **Eski kayıtlar:** Tepe, özel yer ve sis olmadan açılır.
- **Atlar (`sim/horses.js`, `RIDE`):** Çobanlar yaban atını Ahır'a getirir. Atanan köylü atına yürür, binince `v.mount` dolar: yürüme 1,6 kat. Atlı bekçi daha uzağa açılır, daha sert vurur, daha az hasar alır ve koşarak geldiği ilk vuruşta hücum hasarı verir. Eve girince at kendi döner. Ahırın görevi `b.use`, elle verilen at `h.keep`. Aç at ölmez, ertesi gün binilmez.
- **Seviye görünümleri (`grow.js`):** Yükselebilen her binanın `GROW` kaydı vardır: gövde `band` ile uzar, `two` ve `three` süs ekler. Bilgi kutusundaki düğme şimdiki ve sonraki görünümü gösterir. Yeni yükselebilir bina eklerken kaydını da ekle.
- **Alt çubuk:** Üstte sekmeler, araçlar ve büyüler; altta on sütunlu kart ızgarası. Bir sekmeye ondan çok bina koyma.
- **Yeniden kurma ve toplu yükseltme:** Gece yıkılanlar sabah `planRuined` ile seviyesini koruyarak plana girer (`world.rebuild`: off, walls, all). Temel bedeli ödenir, seviyeler bedavadır (`b.kept`, yıkınca geri ödenmez). Duvar, sur ve kapı da yükselir (`up.tough`). Toplu yükseltme `raiseMany`: malzemesi yetmeyen `world.lifts` sırasında bekler. Duvar seviyeleri çağ hedefindeki "Bina yükseltmesi" sayısına girmez.
- **Savunma binaları:** Kızgın Kazan, Sancak ve Hendek baştan açık. Buz ve Gözcü Kulesi Zanaat Çağı'nda, Fırtına Kulesi Demir Çağı'nda açılır (`BUILDINGS[..].age`). Kule olmak için `damage` yeter (`isTower`). `around` çevresindeki herkese vurur, `slow` yavaşlatır, `chain` sıçrar, `sees` gölgeyi görür. Gözcünün baktığı kulede `b.eye` olur, `refreshLight` tazeler. Tek hedefli kulede hedef seçilir (`AIMS`, `b.aim`), devirdiği düşman `b.kills` içinde sayılır. Yapı çubuğunda kuleler ayrı sekmededir.
- **Atların dengesi:** Ahır kuran botla (kazandı/kaybetti/süren): Normal Küçük 15/1/8 (önce 17/0/7), Büyük 7/0/5 (önce 6/0/6), Zor 6/4/2 (önce 5/0/7). Zor'daki fark için 24 başka tohumla bakıldı: önceki sürüm 18/4/2, atlı 12/4/8, aynı sürüm atsız 11/4/9. Kayıp aynı, atların kazanmaya ölçülebilir etkisi yok. Atsız sürüm de önceki sürümden az kazandı; botun kullandığı kurallarda fark bulunmadı, büyük olasılıkla rastlantı. Bot duvar kurmadığı için duvar seviyesi, yeniden kurma ve toplu yükseltme ölçülmedi.
- **Yeni savunmanın dengesi:** Aynı oyunlar, yeni binaları da kuran botla (kazandı/kaybetti/süren): Normal Küçük 17/0/7 (önce 20/2/2), Zor 5/0/7 (önce 8/2/2), Büyük 6/0/6 (önce 4/0/8). Köy daha sağlam ama bot mana ve malzemeyi kulelere ayırdığı için bazı oyunlar uzuyor. Sayılar az, küçük farklara güvenme.
- **İstek, komşu ve huyların dengesi:** Aynı botla (hediye ve takas yapmaz), 24 oyun Normal Küçük 25 gün 20/2/2, 12 oyun Zor 8/2/2, 12 oyun Büyük 30 gün 4/0/8 (kazandı/kaybetti/süren).
- **Bilim (`TECHS`, `IDEA`, `DEEDS`):** Temelde beş dalda 20 buluş, üstüne ileri kademeler (yukarıdaki Buluş ağacı maddesi). Köylüler iş yaptıkça ilgili buluşun fikri doğar (`deed`), araştırma yokken Bilge Evi'nde bir bilge fikir arar (`ponder`). Fikir, araştırmanın bir kısmını hazır getirir. Buluş, fikri ilk bulanın adıyla anılır (`tech.by`). Yazı biliniyorsa ölen usta kitap bırakır (`tech.books`). Yeni buluş eklerken `DEEDS` satırını da ekle, test bunu denetler.
- **İsim bağları:** Mesaj ve hatıralarda köylü adını `${this.tag(v)}` ile yaz; `say` ve `remember` bunu düz metin ve `who` listesine ayırır. Arayüzde `linked` ve `nameLink` tıklanabilir yapar, `visit` kamerayı kişiye ya da mezarına (`graveOf`) götürür.
- **Evrim (`EVOLVING`, `GENE_USE`, `BLOODS`):** Kurallar `folk.js` içinde, hepsi `prand` dizisini kullanır. Ana babanın çok çalıştırdığı gen çocukta güçlenir (kopya +2'ye, gen +4'e kadar; +2'nin üstü iştahı artırmaz). Ustanın çocuğunda soy özelliği uyanabilir: Yeşil el, Usta el, Kaya teni. Aynı meslek kuşak kuşak daha hızlı öğrenilir (`knack`). Ağıl soyu doğumlarla üç basamak gelişir (`line`), iki tok köpek yavrular ve kırma yavru iki ırkın da huyunu alır (`mix`, `litter`).
- **Bina malzemeleri (`MATERIALS`, `RECIPES`):** Ev, depo, okçu kulesi ve duvar ahşap, kerpiç ya da taştan kurulur. İlk tarif varsayılandır ve eski değerlerle aynıdır. Kerpiç ev kışın odun, kerpiç depo taze yemek kurtarır; taş sağlamdır, depoda yer, kulede menzil ekler. Kurulu bina panelden çevrilir. Kil, suya en çok 3 kare uzaktaki Kil Ocağı'ndan gelir; orada taşçılar çalışır.
- **Yangın ve yağmur (`FIRE`, `RAIN`):** Yazın arada bir ahşap binada küçük bir yangın çıkar. Bina yıkılmaz, yangın en çok bir komşuya atlar, köylüler söndürünce moral artar. Yağmur kerpici biraz aşındırır, köylüler onarır.
- **Köylüler arası alışveriş (`GOODS`, `BAZAAR`):** Ustalar evde el işi yapar, boşa çıkan köylü istediği eşyayı satıcıya yürüyüp alır. Akçe köylünün kesesidir, köyün altınından ayrıdır. Aile bedava alır, cömert yoksula hediye eder. Pazar varken vergi köy kasasına küçük bir pay bırakır.
- **Yaban hayatı ve hayvancılık (`sim/wild.js`, `WILD`, `ANIMALS`, `HERD`):** Tavuk, koyun, sığır ve geyik haritada sürüyle dolaşır, kendi rastgele dizisi vardır (`nrng`). Ağıl boş kurulur; çobanlar tahılla alıştırıp getirir, sürü 4'e kadar kendiliğinden toplanır, sonrası üreme ya da oyuncunun işaretiyle. Akşam yem (`feedHerds`), sabah ürün ve üreme (`tendHerds`). Süt, yumurta ve et dördüncü besin grubu, yün kışın odun yerine geçer, gübre yakın tarlayı besler (`manured`). Geyik avlanır, son çifte kendiliğinden dokunulmaz.
- **Köpekler (`DOGS`, `DOG`):** Sahipsiz gelir, işaretlenince evcilleşir, en çok 6. Kangal düşmana saldırır, çoban köpeği ağılı %25 verimli kılar, tazı avı, fino morali ve erken uyarıyı artırır. Göçte köyle gelirler.
- **Meslekler:** Bir iş türünde birden çok meslek olabilir (`KIND_TRADES`, `tradeOf`): çiftçi, balıkçı, bahçıvan; çoban, avcı.
- **Bina çizimi (`art.js`):** Hepsi ortak parçalardan kurulur (`plaster`, `stones`, `planks`, `tiles`, `thatch`, `pane`, `door`). Işık sol üstten gelir. Yeni bina `BUILD_ART` içine `[en, boy, çiz]` olarak eklenir; dış çizgi ve kar kendiliğinden gelir (`sprite`).
- **Zemin:** Kareler `updateLand` ile yalnızca değişince boyanır. Mevsim değişimi araziye bir iki saniyede yayılır, yeni mevsimin çizimleri önceden hazırlanır (`prepare`).
- **Işık:** `mood` günün rengini, `darkness` karanlığı, `glows` ateş, pencere ve göz ışığını çizer. Işık kaynakları `LAMPS` tablosunda. Hareketi azalt ayarı açıksa bulut, duman ve böcekler durur.
- **Köylü çizimi (`people.js`):** Ten ve kıyafet rengi aileden, saç ve sakal kişiden (`lookOf`); mesleğin kıyafeti ve aleti (`JOBS`).
- **Aile ve genler (8.1–8.5):** Beş gen, her birinin iki kopyası var; çocuk her ebeveynden bir kopya alır (`genes.js`, `GENES`, `HEREDITY`, `FAMILY`). İki gizli özellik: Işık kanı, Gölge kanı (`HIDDEN`). Genlerin rastgele dizisi ayrıdır (`grng`), harita ve olaylar etkilenmez.
- **Sağlık ve hatıra:** Şifahane, hastalık, mezarlık, yas (`HEALTH`, `GRAVES`, `MOURN`).
- **Göç:** Kazanınca beş köylü genleri, meslekleri ve soylarıyla yeni haritaya gider (`caravan`, `JOURNEY`). Her göç saldırıyı %15 artırır.
- **Yeni kuralların dengesi:** Aynı botla, Normal, 25 gün, harita başına 12 oyun (kazandı/kaybetti/süren). Yeni: Vadi 3/8/1, Kıyı 9/0/3, Adalar 3/9/0, Dağlık 3/4/5. Eski kurallar: Vadi 4/6/2, Kıyı 9/3/0, Adalar 3/7/2, Dağlık 4/5/3. Bot bu ölçümden önce düzeltildi (ışık kulesini erken kurar, yer kalmayınca takılmaz), o yüzden yukarıdaki eski sayılarla karşılaştırma. Ağaçlı yere inşaat ve akşam mesaisinden sonra: Vadi 5/5/2, Dağlık 4/4/4; Kıyı 10/2/0, Adalar 6/5/1 (bu ikisi eve dönüş payı biraz kısayken ölçüldü). Hayvancılıkla: Vadi 6/4/2, Kıyı 8/2/2, Adalar 4/4/4, Dağlık 4/5/3. Yaban hayatı ve köpeklerle: Vadi 4/5/3, Kıyı 8/3/1, Adalar 3/5/4, Dağlık 3/4/5. Kolay, Zor ve Kâbus yeniden ölçülmedi, göç sonrası denge de ölçülmedi.
- **Huy, alışveriş ve harita boyutunun dengesi:** Aynı botla, Normal, 25 gün, Küçük haritada 96 oyun (kazandı/kaybetti/süren): yeni 48/28/20, eski 40/30/26. Büyük haritada 24 oyun: 6/1/17, yani oyun daha uzun sürer.
- **Malzeme ve evrimin dengesi:** Aynı botla, Normal, 25 gün, Küçük haritada aynı 96 oyun (kazandı/kaybetti/süren): eski kurallar 48/28/20, malzeme ve huy evrimi 50/24/22, bütün evrim 50/31/15. Malzeme de seçen bot (evrimin tamamı eklenmeden önce) 46/30/20. Farklar küçük, değerler değiştirilmedi.
- **Büyük ve Dev haritada evrim:** Aynı botla, Normal, 40 gün, 24'er oyun (kazandı/kaybetti/süren). Büyük: eski kurallar 9/7/8, bütün evrim 8/12/4, evrim ve yaparak keşif 8/8/8. Dev: eski 0/1/23, bütün evrim 0/2/22 (yaparak keşifle ölçülmedi). Genlerin iştahı hafifletilince (gen başına en çok +1) Büyük haritada sonuç 10/9/5 oldu; kayıp azalmadığı için iştah değiştirilmedi.
- **Ekran kartıyla çizim (`gl.js`):** `GL2D`, Canvas 2D'nin `render.js`'te kullanılan komutlarını taklit eder; çizim kodu iki yolda ortaktır. WebGL açılmazsa Canvas 2D kullanılır. Ayarlardaki "Ekran kartıyla çiz" ya da adresteki `?cizim=2d` eski yolu seçer. Kurallar: içi sonradan değişen tuvalde `touch(c)` çağrılır; her karede yeni tuval üretilmez, saklanır; dolgu yalnız içbükey olmayan şekilde, `soft-light` yalnız tam ekranda, yazı yalnız ortalı çalışır. Yeni bir Canvas komutu kullanılacaksa önce `GL2D`'ye eklenir. Köy Odası, küçük harita ve simgeler Canvas'ta kaldı.
- **Çizim hızı (25 Aralık 2026):** Ayrı Chrome'da, 1904×985, 4× hız, AMD Radeon tümleşik kart. En uzak görünümde eski yol → WebGL: 200 köylü 43 → 60 kare/sn, 400 köylü 33 → 58, 400 köylü gece 42 → 60. Aynı gün iki yolu da hızlandıran iki düzeltme: resim üretiminde `willReadFrequently`, ekran dışındaki bina ve köylünün atlanması.
- **Hız (25 Aralık 2026, WebGL öncesi):** Büyük haritada 52 köylüyle bir adım ortalama 0,9 ms, 200 köylüyle 2,5 ms; Uçsuz bucaksız haritada 400 köylüyle 3,8 ms. Aramalar adımlara yayılınca (`QUOTA`) en uzun adım 200 köylüde 158'den 47 ms'ye, 400 köylüde 452'den 57 ms'ye indi. Asıl yük çizimde: 1920×1080'de yakında (2,5) 3–5 ms, 400 köylüde 21 ms; en uzakta (1) 18–52 ms. Arka plandaki sekmede ölçüldü, ekran kartı dahil değil. Rust yerine sıradaki çare WebGL ([docs/plan-rust.md](plan-rust.md)).

Sıradaki adaylar: sipariş panosu, çekirdeklerin huyu, köy kroniği ve anıt taşı, kurt sürüsü ([docs/fikirler.md](fikirler.md)). Ayrıntı ve plandan sapmalar: [docs/plan-koyluler.md](plan-koyluler.md)
- **Gün uzunluğu (`TIME`):** Gündüz 230, akşam 25, gece 90 saniye (25 Aralık 2026'ya kadar 150, 20, 75). Buna göre `SPREAD`, `CORE.burn`, `VILLAGER.mealPerDay`, `SIEGE`, `BAZAAR` saatleri, `SCOUT.lastCall` ve yorgunluk sınırları ayarlandı. Eski kayıtta saat aynı orana taşınır. Aynı botla (Küçük, Vadi, Normal ve Zor, en çok 16 gün) oyunlar 11–15. gün yerine 7–12. günde bitti; toplam süre yaklaşık aynı, iki sürümde de kaybedilen oyun yok. `CORE.defendEvery` de günle uzatıldı (9 → 12,5), yoksa uzun kuşatmada bina ve moral kaybı artıyordu.
- **Gece vardiyası (`NIGHT`, `night.js`):** Uyku, Yarısı, Herkes. Gececiler yalnızca aydınlık yerde çalışır, Fener ışığı büyütür. Kurutmalık et ve sebzeyi kurutur, geceleri daha hızlıdır.
- **Köy ateşi seviyeleri (`HEARTH`):** 5 seviye. Barınma, depo, can, hasar ve aydınlık alan artar, üst seviyeler çağ ister.
- **Evde yaşayanlar:** Her köylünün evi var (`homeOf`, `settleHomes`), ev paneli adları gösterir.
- **Tahıllar ve çiçekler (`GRAINS`, `BLOOMS`):** Buğday, arpa, mısır, darı, pirinç: mevsime göre hızları ve görünümleri değişir. Beş çiçek istenen kareye ekilir (Süs sekmesi).
- **Yeni binalar:** Kurutmalık, Köy Odası, Okul, Çeşme, Fener.
- **Komşu yurtlar (`TRIBE`, `TRIBES`, `tribes.js`):** 96 ve üstü haritada üç komşunun evleri ve halkı haritada durur. Aileler köye göçer, giysilerini, mesleklerini ve eşlerini getirir. Moral çok düşerse köyden yurda gidenler olur. Yurt karanlığa düşerse halkı sığınır, toprak arınınca yurt canlanır. Küçük haritada komşular yalnızca Gelişim penceresindedir.
- **Arayüz:** Malzeme doluluk barları, yeri olan bildirime tıklayınca kamera oraya gider, tam ekran düğmesi, geniş sağ panel.
- **Deneme (`#dev`):** `koy.open(...)` ile açılan dünya kaydedilmez, oyuncunun kaydına dokunmaz.
- **Uzun günün dengesi:** Aynı botla, Normal, Küçük harita, 14 gün, 8 oyun: yeni kural 6 kazandı 2 sürdü, eski kural 1 kazandı 7 sürdü, kaybeden yok. Yeni oyun gün sayısıyla daha kolay; 14 gün artık 57 dakika (eskiden 40). Zor, Orta haritada 12 günde (3 oyun) iki kuralda da kazanan ya da kaybeden olmadı. Dev haritada yalnızca 10 günlük 3 oyun denendi, sonuna kadar oynanmadı.
