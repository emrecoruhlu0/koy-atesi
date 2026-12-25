# Yaşayan köy: akıllı köylüler, besin, aile ve genler

24 Aralık 2026. Durum: beş aşama da yazıldı. Aşağıdaki sayılar ilk tasarımdır; güncel değerler `public/src/sim/data.js` içinde.

## Sonuç ve plandan sapmalar

- **Zaman (6 oyun, gündüz):** yürüme ve taşıma %61 → %40, çalışma %34 → %36, boşta %5 → %25. Yani %45 çalışma hedefi tutmadı: kazanılan zaman, depo dolduğu ya da iş yeri kalmadığı için boşa gidiyor.
- **Gündüz ölümleri:** 23 ölümün 15'i → 19 ölümün 4'ü.
- **Yazılmayanlar:** "yeni işi en yakın boştaki köylü alır", süreye göre tam iş seçimi (yerine son işe bağlılık ve depo uzaklığı var).
- **Değişen sayılar:** yaşlılık 12 yerine 20. gün. Köy bir evli çiftle başlar; yoksa kısa oyunda soy oluşmuyordu.
- **Besin:** Bazı oyunlarda ambar bir akşamın altına iniyor, bazılarında 10 akşamın üstünde kalıyor.


## Amaç

Köylüler birbirinin yerine geçen işçiler olmaktan çıksın. Oyuncu "bir köylü öldü" değil, "Mert'in kızı öldü" desin. Yol haritasındaki karşılığı 8.1–8.5 ve 14.1.

**Yapmayacaklarımız:** Her köylüyü tek tek yönetmek, onlarca ihtiyaç çubuğu, gece savunmasının arka plana düşmesi.

## Bugünkü durum (ölçüldü)

Bot 6 oyun oynadı (Vadi, Normal, en fazla 20 gün). Gündüz, bekçiler dahil bütün köylülerin zamanı:

| Durum | Pay |
|---|---|
| İşe yürüyor | %37 |
| Çalışıyor | %34 |
| Yük taşıyor | %24 |
| Boşta | %5 |

- 23 ölümün 15'i **gündüz** oldu. Köylüler düşman görünce kaçmıyor.
- Gece yükü olan köylü önce depoya yürüyor, sonra sığınıyor (`updateVillager`).
- Yemek tek tür (`food`), ekmek ayrı. 5. günden sonra altı oyunun beşinde ambar hep 270'in üstündeydi, yani yemek çoğu oyunda bir karar gerektirmiyor.
- Köy 17–20. günde 25–62 kişiye çıkıyor. Köylü başına elle ayar bu yüzden olmaz, aile düzeyinde düşünmek gerekir.
- Oyunlar çoğunlukla 15–26 gün sürüyor. Kuşaklar bu süreye sığmalı.

## Benzer oyunlardan ne alıyoruz

| Oyun | Orada nasıl | Bizde |
|---|---|---|
| [Rise to Ruins](https://www.neoseeker.com/rise-to-ruins/How_to_Play) | Mutfak yemeği iki kat değerli yapar; köylüler başka bölgeye göç eder | Aşevi; oyunlar arası göç |
| [Banished](https://steamcommunity.com/app/242920/discussions/0/540734254927418463) | Çeşitli beslenme sağlık ve mutluluk verir. Hızlı büyüyen köyde yaşlılar toplu ölür | Çeşitlilik ödülü var, yaşlılıktan ölüm yok |
| [RimWorld](https://rimworldwiki.com/wiki/Metabolic_efficiency) | Genler doğuştan geçer, iyi genlerin bedeli daha çok acıkmaktır | Güçlü gen iştah artırır |
| [Crusader Kings 3](https://steamcommunity.com/app/1158310/discussions/0/2943620809074760738) | Özellik gizli taşınabilir, çocukta ortaya çıkar | Çift kopyalı gen, gizli özellikler |
| [Clanfolk](https://www.gamedeveloper.com/press-release/hail-to-the-chief-clanfolk-s-next-update-is-all-about-family-relationships-and-legacy) | Çocuk, ana babasının iyi olduğu işlere yatkın olur, bazen tersi çıkar | Aile mesleği |
| [Oxygen Not Included](https://oxygennotincluded.wiki.gg/wiki/Food_Storage) | Yemeğin kalitesi moral verir, yemek bozulur | Bozulma ve pişmiş yemek |
| [Going Medieval](https://screenrant.com/keep-settlers-fed-going-medieval-guide/) | Tütsü ve serin depo kışı kurtarır, çiğ yemek moral bozar | Tütsühane |

Kaynaklar çoğunlukla oyuncu rehberi ve forum; sayılarını değil, fikirlerini alıyoruz.

## Düşünülen yollar

1. **Tam yaşam simülasyonu:** Her köylüde açlık, susuzluk, uyku, arkadaşlık. En canlısı, ama 60 kişide takip edilmez ve yol haritasının 8.2'deki uyarısına takılır.
2. **Yalnızca sayısal bonus:** Gen ve besin gizli çarpan olur. Kolaydır ama oyuncu fark etmez.
3. **Az ve görünür kural (öneri):** Akşam yemeği ortak kalır, köylü başına birkaç kalıcı özellik eklenir, her karar ekranda nedeniyle yazar.

Öneri 3: Köy kalabalıkken de okunur, gece savunmasına bağlanır ve bugünkü kodun üstüne kurulur.

---

## Aşama 1: Akıllı köylüler

Önce bu, çünkü sonraki her aşamanın etkisi köylünün zamanını iyi kullanmasına bağlı.

**Daha az yürüme**
- Yükünü bırakan köylü, iş dengesi bozulmadıysa aynı yere döner. Bugün her yükten sonra iş baştan seçiliyor.
- İş, "yürüme + çalışma + depoya taşıma" toplam süresine göre seçilir. Bugün binalarda kuş uçuşu en yakına bakılıyor.
- Depo 6 kareden uzaksa köylü iki yük toplayıp döner.
- Yeni işi, o işe en yakın boştaki köylü alır.
- Çok uzaktan taşınıyorsa danışman "Buraya depo kur" der ve yeri gösterir.

**Hayatta kalma**
- Bekçi olmayan köylü 5 karesinde düşman görürse en yakın bekçiye ya da eve kaçar.
- Sabah düşman kaldıysa o yöne iş almaz.
- Canı yarının altındaysa eve gidip dinlenir.
- Akşam olmadan, dönüş yoluna yetecek süre kala işi bırakır. Gece yükle depoya gitmez, önce sığınır.

**Görünür olsun:** Köylü panelinde "Ne yapıyor, neden": *"Odun kesiyor: kışa 40 odun eksik."* Kaçarken başında `!` çıkar.

**Bitti sayılır:** Çalışma payı %34'ten en az %45'e çıkar, gündüz ölümleri yarıya iner. Köy güçleneceği için saldırı yeniden ayarlanır; botun Normal'deki kazanma oranı bugünkü düzeyde kalır.

## Aşama 2: Besin

**Üç besin grubu:** tahıl (Tarla), balık (İskele), sebze (yeni **Bahçe**, küçük ve ucuz).

| Akşam sofrası | Etki |
|---|---|
| Tek grup | Karın doyar |
| İki grup | Moral +2 |
| Üç grup | Moral +4, ertesi gün %5 hızlı çalışma, iki kat hızlı iyileşme |
| Aç kaldı | Ertesi gün %20 yavaş; üst üste ikinci gün can kaybı |

- **Bozulma:** Balık günde %20, sebze %10, tahıl %2. Kışın yarısı. Yazın yığmak yerine işlemek gerekir.
- **Aşevi:** İki farklı gruptan yahni yapar; aynı malzemeyle daha çok kişi doyar. Fırın tahıldan ekmek yapmayı sürdürür.
- **Tütsühane:** Balığı bozulmaz yapar. Kış hazırlığının ana binası.
- **Tayın ayarı:** Yarım / Normal / Ziyafet. Önce çocuklar, sonra bekçiler yer.
- **Ekran:** Üst çubukta tek sayı kalır: "kaç günlük yemek var". Dökümü üstüne gelince çıkar.

**Susuzluk yok:** Kuyu ve su taşıma, bu haritada yeni bir karar getirmeden yürümeyi artırır.

**Bitti sayılır:** Bot oyunlarının çoğunda ambar en az bir kez iki günlük yemeğin altına iner, ama açlıktan ölüm istisna kalır. Dört haritada da üç gruba ulaşılabilir (balık yoksa Pazar'dan).

## Aşama 3: Aile ve gen aktarımı

**Aile:** Aynı evde yaşayan, akraba olmayan iki yetişkin çift olur. Boş yatak, iki günlük yemek ve 50 üstü moral varsa çocuk doğabilir. Çocuk yarım tayın yer, çalışmaz, **3 günde** büyür. Böylece bir oyuna 3–4 kuşak sığabilir. Doğumlar göçmenlerin bir kısmının yerini alır, toplam nüfus hızlanmaz.

**Beş gen:**

| Gen | Etkisi |
|---|---|
| Güç | Kesme, kazma ve taşıma |
| Çeviklik | Yürüme hızı |
| Zekâ | Ustalaşma ve araştırma hızı |
| Dayanıklılık | Can, soğuk ve hastalık |
| Cesaret | Bekçi hasarı; ne zaman kaçtığı |

- Her genin iki kopyası var, her kopya −1, 0 ya da +1. Köylünün değeri ikisinin toplamı (−2…+2), her basamak %6.
- Çocuk annesinden bir, babasından bir kopyayı rastgele alır. %4 olasılıkla kopya bir basamak değişir.
- Örnek: İki ebeveyn de Güç'te (+1, 0) taşıyorsa çocuk %25 olasılıkla +2, %50 +1, %25 0 olur. Yani iki orta köylüden güçlü bir çocuk çıkabilir.
- **Bedel:** Genlerinin toplamı artıysa, her basamak iştahı %5 artırır. Herkesi güçlü yapmak ambarı zorlar.
- **Aile mesleği:** Çocuk, ana babasının en iyi işindeki deneyimin dörtte biriyle başlar. Bu gen değildir, öğrenilir; yetim çocuk almaz.

**Karanlığın izi (oyunun kendi fikri):** İki gizli özellik yalnızca çift kopyada görünür.
- **Işık kanı:** Çevresine zayıf ışık verir, karanlık toprakta çalışabilir.
- **Gölge kanı:** Gece daha iyi dövüşür, ama gündüz yavaştır ve öldüğünde yerini karanlık kaplar. Karanlık toprağa yakın evlerde doğanlarda daha sık çıkar.

Böylece karanlığı durdurmamanın bedeli yalnızca toprakta değil, soyda da görünür.

**Oyuncunun rolü:** Çiftler kendiliğinden oluşur. Oyuncu günde bir kez iki köylüyü "yakıştırabilir"; bu olasılığı artırır, garanti etmez. Köylü panelinde soy ağacı ve gen satırları olur.

**Yaşlılık:** Yetişkinliğin 12. gününden sonra köylü %15 yavaşlar ama yanında çalışanlar iki kat hızlı ustalaşır. Yaşlılıktan ölüm yok.

**Bitti sayılır:** Kalıtım oranları testle doğrulanır, aynı tohum aynı aileyi verir, 60 kişilik köyde oyun yavaşlamaz.

## Aşama 4: Şifacı, hastalık, hatıra

- **Şifahane:** Yaralılar gece evde değil burada, daha hızlı iyileşir.
- **Hastalık:** Kötü beslenme, soğuk ve kalabalık evlerden çıkar, evden eve bulaşır. Dayanıklılık geni korur.
- **Mezarlık:** Ölüm acısını hafifletir; mezarda ad, meslek, kaç gece dayandığı yazar.
- **Hatıra:** Köylü iki üç büyük olayı hatırlar ("kardeşini kaybetti", "çekirdeği gördü"). Yakınını kaybeden bir gün yavaş çalışır, bekçiyse bir gece daha sert vurur.

## Aşama 5: Göç ve soyun sürmesi

Tek oyun genler için kısa. Kazanınca **5 köylü seçip** yeni haritaya götürürsün; genleri, meslekleri ve soy ağaçları gelir. Yeni harita bir kademe zor olur. Gen aktarımına uzun vadeli anlam veren parça budur.

## Sonraki fikirler

- Kişilik: çalışkan, ürkek, obur, sakar
- Okul: çocuk erken ustalaşır ama geç çalışmaya başlar
- ~~Evcil hayvan ve ağıl~~ (yapıldı)
- Köy kroniği: oyun sonunda ailelerin hikâyesi
- Görevler ve başarımlar, kıyı savunması

---

## Kod notları

- **Aşama 1:** `pickJob`, `findJob`, `updateVillager`. Yol bulma pahalı; süre tahmininde önce kuş uçuşu mesafeyle ele, en iyi birkaç aday için yol ara.
- **Aşama 2:** `res.food` → `grain`, `fish`, `veg`. `gatherOf` balık ve tarlayı zaten ayırıyor. `startDusk`, `meals`, `PRICES`, `SEASONS`, `EVENTS`, `CRAFT.bakery`, danışman ve bot da değişir. Eski kayıtta `food` tahıla dönüşür.
- **Aşama 3:** `addVillager` köylüye `genes`, `born`, `parents`, `family` ekler. Genler için ayrı rastgele dizi kullan; yoksa her tohumun haritası ve olayları değişir, eski denge ölçümleri karşılaştırılamaz. Eski kayıttaki köylüler rastgele gen alır. Ölenlerin soy bilgisi küçük bir listede kalır.
- Yeni alanlar `PLAIN` listesine ve `load()` varsayılanlarına yazılır.
- Her aşama tek başına oynanır biter: test, 24 oyunluk bot ölçümü, tarayıcı denemesi, README.
