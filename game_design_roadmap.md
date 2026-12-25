Aşağıdaki roadmap’i **Rise to Ruins benzeri ama özgün bir koloni + kule savunması + şehir kurma oyunu** yapmak için hazırlıyorum. Mantık şu:

> Önce küçük ve oynanabilir çekirdek kurulur.
> Sonra sistemler derinleştirilir.
> En son içerik, dengeleme, görsellik, modlama ve yayın aşamasına geçilir.

Ben bunu **12 ana aşamaya** bölerdim.

---

# 0. Aşama — Oyun vizyonunu kilitleme

Bu aşamada kod yazılmaz. Oyunun ne olduğu netleşir.

## 0.1. Tür karışımını belirle

Oyunun ana türleri:

* Koloni simülasyonu
* Kule savunması
* Şehir kurma
* Hayatta kalma
* Strateji
* Tanrısal müdahale / dolaylı kontrol

Buradaki kritik karar şu:

Oyuncu köylüleri **doğrudan mı kontrol edecek**, yoksa sadece emir verip sistemin işlemesini mi izleyecek?

Benim önerim:

> Oyuncu köylüleri doğrudan kontrol etmesin. Bina kurma, öncelik verme, alan temizleme, savunma hattı kurma ve tanrısal güç kullanma üzerinden yönetsin.

Bu oyun daha simülasyon hissi verir.

## 0.2. Oyunun ana cümlesini yaz

Şöyle bir ana cümle belirlenebilir:

> Gündüz köyünü büyüt, kaynak topla, savunmanı hazırla; gece karanlıktan gelen yaratıklara karşı dayan; uzun vadede haritayı bozulmadan geri kazan.

Bu cümle önemli. Çünkü her sistem buna hizmet etmeli.

## 0.3. Oyunun temel gerilimini belirle

Oyuncu sürekli şu ikilemde kalmalı:

> Kaynak için genişleyeyim mi, yoksa güvenli bölgemi güçlendireyim mi?

Bu gerilim yoksa oyun sadece bina dizme oyununa döner.

## 0.4. Özgün farkı belirle

Rise to Ruins benzeri olmak yerine kendine ait bir “imza sistemin” olmalı.

Benim güçlü önerim:

> Haritada yayılan canlı bir karanlık / çürüme sistemi olsun.

Bu sistem şunları yapabilir:

* Toprağı bozabilir.
* Ağaçları kurutabilir.
* Canavar yuvası oluşturabilir.
* Köylülerin moralini düşürebilir.
* Savunma kulelerini zayıflatabilir.
* Haritanın güvenli alanını daraltabilir.

Oyuncunun amacı sadece bina yapmak değil, **karanlığın yayılmasını durdurmak** olur.

---

# 1. Aşama — Teknik temel kararları

Bu aşamada oyunun hangi teknolojiyle yapılacağı belirlenir.

## 1.1. Oyun motoru seçimi

Bu tür için en mantıklı seçenekler:

| Motor            | Avantajı                          | Dezavantajı                                                      |
| ---------------- | --------------------------------- | ---------------------------------------------------------------- |
| Godot            | 2D için hafif, hızlı, açık kaynak | Büyük strateji oyunlarında bazı sistemleri kendin kurman gerekir |
| Unity            | C# güçlü, asset ekosistemi geniş  | Daha ağır, proje büyüdükçe karmaşıklaşabilir                     |
| Custom JS/Canvas | Web için hızlı demo               | Büyük simülasyonda zorlaşır                                      |
| Pygame           | Öğrenme/prototip için iyi         | Yayınlanabilir oyun için zayıf kalır                             |

Benim önerim:

> **Godot veya Unity.**

Eğer 2D, tile tabanlı, bağımsız bir oyun olacaksa **Godot** çok iyi seçim olur. Eğer C# ile daha kurumsal ve büyük mimari kurmak istersen **Unity** de iyi olur.

## 1.2. Görünüm kararını ver

Üç seçenek var:

### Seçenek A — 2D top-down grid

Rise to Ruins’e en yakın yapı budur.

Avantajları:

* Kolay okunur.
* Pathfinding basit olur.
* Bina yerleştirme rahat olur.
* Kule savunması net görünür.

### Seçenek B — İzometrik 2D

Daha güzel görünür ama teknik olarak daha uğraştırır.

Zorlukları:

* Tile seçimi daha karmaşık.
* Mouse ile bina yerleştirme daha zor.
* Görsel çakışmalar çıkar.

### Seçenek C — 3D low-poly

En zor seçenek. İlk oyun için önermem.

Benim önerim:

> İlk prototip **2D top-down grid** olsun. Sonra istersen izometrik görsel stile geçilebilir.

## 1.3. Veri yapısı kararları

Oyun kesinlikle veri odaklı kurulmalı.

Temel veri yapıları:

```text
Tile
Building
Unit
Resource
Job
Enemy
Projectile
Wave
Biome
Corruption
```

Her şey sahneye gömülü olmamalı. Mesela binalar JSON, ScriptableObject veya Godot Resource benzeri veri dosyalarından okunmalı.

Örnek bina verisi:

```json
{
  "id": "archer_tower",
  "name": "Okçu Kulesi",
  "cost": {
    "wood": 40,
    "stone": 20
  },
  "health": 300,
  "range": 6,
  "damage": 12,
  "attackSpeed": 1.2
}
```

Bu ileride dengeleme ve modlama için çok önemli.

---

# 2. Aşama — Çekirdek oyun döngüsü tasarımı

Bu aşamada hala büyük oyun yapılmaz. Sadece oyunun kalbi belirlenir.

## 2.1. Ana döngü

Oyun şu döngüye sahip olacak:

```text
Sabah → Üretim → İnşa → Hazırlık → Gece saldırısı → Hasar değerlendirme → Yeni gün
```

## 2.2. Gündüz evresi

Gündüz yapılacaklar:

* Köylüler kaynak toplar.
* Oyuncu bina yerleştirir.
* İş emirleri oluşturulur.
* Yollar yapılır.
* Savunma hattı güçlendirilir.
* Harita keşfedilir.
* Bozulmuş alan temizlenir.

## 2.3. Gece evresi

Gece yapılacaklar:

* Düşmanlar spawn olur.
* Kuleler ateş eder.
* Kapılar kapanır.
* Köylüler panik davranışına geçer.
* Canavarlar hedef seçer.
* Hasar oluşur.
* Sabah raporu çıkar.

## 2.4. Uzun vadeli döngü

Oyunun sadece gün-gece döngüsü yetmez. Daha büyük bir ilerleme sistemi de lazım.

Örnek:

```text
1–5. gün: temel hayatta kalma
6–10. gün: savunma hattı kurma
11–20. gün: haritaya yayılma
20+ gün: karanlık çekirdeğe karşı mücadele
```

## 2.5. Kazanma ve kaybetme koşulları

Başta basit olsun.

Kaybetme:

* Merkez bina yıkılır.
* Tüm köylüler ölür.
* Karanlık tüm haritayı kaplar.

Kazanma:

* Karanlık çekirdeği yok edilir.
* Belirli gün sayısı hayatta kalınır.
* Haritanın belli oranı arındırılır.

İleride farklı senaryolar eklenebilir.

---

# 3. Aşama — Minimum prototip

Bu en önemli aşama. Amaç güzel oyun yapmak değil, **oyunun çalışıp çalışmadığını görmek**.

## 3.1. Harita sistemi

İlk yapılacak sistem harita olmalı.

Gerekli özellikler:

* Kare grid
* Tile seçimi
* Tile türleri
* Mouse ile tile üstüne gelme
* Tile koordinatı gösterme
* Harita kaydetme / yükleme için temel yapı

İlk tile türleri:

```text
Grass
Forest
Stone
Water
CorruptedGround
Road
Blocked
```

## 3.2. Kamera sistemi

Strateji oyununda kamera çok önemlidir.

Gerekli kontroller:

* WASD ile hareket
* Mouse ile sürükleme
* Zoom in / zoom out
* Harita sınırı
* Binaya tıklayınca bilgi paneli

Bitirme kriteri:

> Oyuncu haritada rahatça gezebilmeli ve tile seçebilmeli.

## 3.3. Bina yerleştirme sistemi

İlk bina sistemi çok sade olmalı.

Gerekli özellikler:

* Bina seçme
* Hayalet bina önizlemesi
* Geçerli / geçersiz yer kontrolü
* Kaynak maliyeti kontrolü
* Binayı haritaya yerleştirme
* Binanın can değeri

İlk binalar:

```text
Town Center
House
Woodcutter Camp
Stonecutter Camp
Farm
Wall
Archer Tower
Storage
```

Bitirme kriteri:

> Oyuncu kaynak harcayarak bina yerleştirebilmeli.

## 3.4. Kaynak sistemi

Başta 4 kaynak yeter.

```text
Wood
Stone
Food
Mana
```

Her kaynak merkezi bir sistemde tutulmalı.

Örnek:

```text
ResourceManager
- wood
- stone
- food
- mana
```

Ama ileride depolama limiti geleceği için sadece global sayı gibi düşünme. İlk prototipte global olabilir ama mimari ileride depo sistemine dönebilmeli.

Bitirme kriteri:

> Bina yapmak kaynak tüketmeli, kaynaklar UI’da görünmeli.

---

# 4. Aşama — Köylü ve iş sistemi

Bu aşama oyunun koloni simülasyonu tarafıdır.

## 4.1. Köylü birimi

Köylünün ilk özellikleri:

```text
Health
Hunger
Position
State
Inventory
Job
Home
Workplace
```

İlk state’ler:

```text
Idle
MovingToJob
Working
CarryingResource
ReturningToStorage
Eating
Sleeping
Fleeing
Dead
```

## 4.2. İş sistemi

Oyunun en kritik mimarilerinden biri budur.

Oyuncu direkt köylüye emir vermez. Dünya “iş” üretir, köylüler uygun işleri alır.

İş örnekleri:

```text
CutTreeJob
MineStoneJob
BuildBuildingJob
CarryResourceJob
RepairBuildingJob
HarvestFarmJob
ClearCorruptionJob
```

## 4.3. Job Manager

Bir merkezi sistem olmalı:

```text
JobManager
- availableJobs
- assignedJobs
- completedJobs
- failedJobs
```

Köylüler boşta kalınca JobManager’dan iş alır.

İş seçerken şu kriterlere bakılır:

* Mesafe
* İş önceliği
* Köylünün mesleği
* Tehlike seviyesi
* Gerekli araç var mı?
* Gece mi gündüz mü?

## 4.4. Öncelik sistemi

Oyuncu işlere öncelik verebilmeli.

Örnek öncelikler:

```text
Low
Normal
High
Critical
```

Mesela oyuncu bir duvarı “Critical” yaparsa köylüler önce onu inşa eder.

## 4.5. Meslek sistemi

İlk başta meslek şart değil. Ama ileri seviye için gerekli.

Meslekler:

```text
Builder
Gatherer
Farmer
Miner
Guard
Priest
Engineer
Medic
```

Her köylünün verimliliği farklı olabilir.

Örnek:

* Builder inşaatta hızlıdır.
* Farmer tarladan daha fazla yiyecek alır.
* Priest bozulmuş alanı temizler.
* Engineer kuleleri onarır.

Bitirme kriteri:

> Köylüler otomatik iş seçebilmeli, kaynak toplayabilmeli, bina inşa edebilmeli.

---

# 5. Aşama — Pathfinding ve ulaşım sistemi

Bu oyun için pathfinding çok kritik. Çünkü köylüler, düşmanlar, taşıyıcılar ve askerler sürekli hareket edecek.

## 5.1. Temel pathfinding

İlk olarak A* yeterli.

Tile maliyetleri:

| Tile      | Hareket maliyeti |
| --------- | ---------------- |
| Road      | 0.5              |
| Grass     | 1                |
| Forest    | 2                |
| Corrupted | 3                |
| Water     | Geçilmez         |
| Wall      | Geçilmez         |

## 5.2. Yol sistemi

Oyuncu yol inşa edebilmeli.

Yolların etkisi:

* Köylüler daha hızlı yürür.
* Taşıma verimi artar.
* Ticaret veya kervan sistemi ileride buraya bağlanır.
* Düşmanlar da yolları kullanabilir.

Bu önemli bir stratejik ikilem yaratır:

> Yol köylüler için iyi ama düşmanların ilerlemesini de kolaylaştırabilir.

## 5.3. Dinamik engel sistemi

Binalar, duvarlar ve kapılar pathfinding’i etkilemeli.

Sorun şu:

Oyuncu her bina koyduğunda tüm harita pathfinding’i yeniden hesaplamak pahalı olabilir.

İleri seviye çözüm:

* Bölgesel pathfinding güncellemesi
* Chunk tabanlı harita
* Flow field kullanımı
* Sık kullanılan yolları cache’leme

İlk prototipte A* yeter.

## 5.4. Düşman pathfinding’i

Düşmanların iki modu olabilir:

### Basit mod

En yakın binaya gider.

### Gelişmiş mod

Savunmadaki zayıf noktayı arar.

Düşman hedef seçerken şunlara bakabilir:

* Merkez binaya uzaklık
* Duvar yoğunluğu
* Kule tehdidi
* Kapı var mı?
* Yol var mı?
* Önceki gece başarılı olmuş rota var mı?

Bitirme kriteri:

> Köylüler ve düşmanlar engelleri dikkate alarak hedefe gidebilmeli.

---

# 6. Aşama — Savaş ve kule savunması sistemi

Bu aşamada oyun gerçekten “oyun” gibi hissettirmeye başlar.

## 6.1. Düşman sistemi

İlk düşmanlar basit olmalı.

Başlangıç düşmanları:

```text
Crawler
Brute
Spitter
Runner
Corruptor
```

Rolleri:

| Düşman    | Rol                               |
| --------- | --------------------------------- |
| Crawler   | Standart zayıf düşman             |
| Brute     | Yavaş ama tank                    |
| Runner    | Hızlı, köylülere saldırır         |
| Spitter   | Uzaktan bina hasarı verir         |
| Corruptor | Toprağı bozar, doğrudan saldırmaz |

İlk prototipte sadece Crawler yeter.

## 6.2. Kule sistemi

İlk kuleler:

```text
Archer Tower
Stone Tower
Fire Tower
Light Tower
Slow Tower
```

Rolleri:

| Kule         | Özellik                |
| ------------ | ---------------------- |
| Archer Tower | Standart hasar         |
| Stone Tower  | Yavaş ama yüksek hasar |
| Fire Tower   | Alan hasarı            |
| Light Tower  | Karanlığı zayıflatır   |
| Slow Tower   | Düşmanı yavaşlatır     |

## 6.3. Hedef seçme sistemi

Kulelerin hedef önceliği olmalı.

Seçenekler:

```text
Nearest
Strongest
Weakest
First
Last
CorruptorFirst
```

Bu tower defense hissini güçlendirir.

## 6.4. Mermi / saldırı sistemi

İki yaklaşım var:

### Hitscan

Kule ateş eder, hasar anında gider.

Avantaj:

* Kolay.
* Performanslı.

### Projectile

Ok veya ateş topu fiziksel olarak gider.

Avantaj:

* Daha görsel.
* Mermi boşa gidebilir.
* Daha stratejik olur.

İlk prototipte hitscan yapılabilir. Sonra projectile’a geçilebilir.

## 6.5. Duvar ve kapı sistemi

Duvarlar çok önemli.

Özellikler:

* Can değeri
* Onarılabilirlik
* Düşman hedefi olabilme
* Kapı bağlantısı
* Kulelerle birlikte savunma hattı oluşturma

Kapılar:

* Gündüz açık
* Gece kapalı
* Köylüler geçebilir
* Düşman kırabilir

Bitirme kriteri:

> Gece düşmanlar gelsin, kuleler vursun, duvarlar hasar alsın, merkez bina korunmaya çalışılsın.

---

# 7. Aşama — Gün/gece ve saldırı yönetmeni

Bu aşamada oyun ritim kazanır.

## 7.1. Gün/gece sistemi

Basit zaman sistemi:

```text
DayStart
WorkTime
EveningWarning
NightAttack
DawnReport
```

Her fazın süresi ayarlanabilir olmalı.

Örnek:

```text
Gündüz: 8 dakika
Akşam hazırlık: 1 dakika
Gece: 4 dakika
Sabah raporu: 30 saniye
```

## 7.2. Gece uyarı sistemi

Gece başlamadan oyuncuya bilgi verilmeli.

Örnek uyarılar:

* “Kuzeyden hareketlilik var.”
* “Karanlık batı ormanında yoğunlaşıyor.”
* “Bu gece hızlı düşmanlar bekleniyor.”
* “Ay tutulması: kule menzilleri azalacak.”

## 7.3. Wave sistemi

İlk başta dalga sistemi basit olabilir.

```text
Night 1: 5 Crawler
Night 2: 8 Crawler
Night 3: 10 Crawler + 1 Brute
```

Ama ileri seviyede sistem dinamik olmalı.

## 7.4. Threat Director

Bence oyunda “AI yönetmen” sistemi olmalı.

Bu sistem her gece saldırıyı belirler.

Şunlara bakar:

* Oyuncunun nüfusu
* Savunma gücü
* Kule sayısı
* Duvar uzunluğu
* Önceki gece alınan hasar
* Haritadaki karanlık seviyesi
* Oyun günü
* Oyuncunun genişleme hızı

Sonra saldırı oluşturur.

Örnek:

```text
Oyuncu çok hızlı genişlediyse → daha fazla Corruptor
Oyuncu duvar kurmadıysa → hızlı düşman
Oyuncu kule spam yaptıysa → tank düşman
Oyuncu çok hasar aldıysa → biraz daha hafif gece
```

Bu sistemi çok dikkatli kullanmak lazım. Oyuncu cezalandırıldığını değil, dünyanın tepki verdiğini hissetmeli.

## 7.5. Sabah raporu

Her geceden sonra rapor verilmeli.

Rapor içeriği:

* Ölen köylüler
* Yıkılan binalar
* Hasar alan yapılar
* Öldürülen düşman sayısı
* Harcanan ok / mana / taş
* Karanlığın yayıldığı alan
* Oyuncuya öneri

Bitirme kriteri:

> Her gün anlamlı başlasın, gece saldırısı olsun, sabah sonuçları görünsün.

---

# 8. Aşama — Koloni derinliği

Bu aşamada oyun sadece savunma değil, koloni yönetimi olur.

## 8.1. Nüfus sistemi

Nüfus şu yapılara bağlı olabilir:

* Ev
* Yiyecek
* Moral
* Güvenlik
* Sağlık

Yeni köylü gelmesi için:

```text
Boş ev + yeterli yiyecek + yüksek güvenlik + belirli gün aralığı
```

## 8.2. İhtiyaç sistemi

Her köylünün ihtiyaçları olabilir.

Başlangıçta:

```text
Hunger
Rest
Safety
Morale
Health
```

İleri seviyede:

```text
Faith
Warmth
Social
DiseaseResistance
SkillGrowth
```

Ama dikkat: çok fazla ihtiyaç eklersen oyun boğulur. İlk aşamada açlık + sağlık + moral yeter.

## 8.3. Moral sistemi

Moral koloni davranışını etkilemeli.

Moral düşerse:

* Köylüler yavaş çalışır.
* Bazıları kaçabilir.
* Panik daha kolay olur.
* İsyan / terk etme olabilir.

Moral artarsa:

* Daha hızlı inşa
* Daha iyi savaşma
* Daha fazla göçmen
* Daha az hastalık

Moral kaynakları:

| Pozitif       | Negatif       |
| ------------- | ------------- |
| Yeterli yemek | Açlık         |
| Güvenli alan  | Yakın düşman  |
| Tapınak       | Ölümler       |
| Temiz toprak  | Karanlık alan |
| Festival      | Yıkılan evler |

## 8.4. Sağlık ve hastalık

İleri seviyede hastalık sistemi eklenebilir.

Kaynakları:

* Kirli su
* Bozuk toprak
* Cesetler
* Açlık
* Soğuk
* Kalabalık evler

Çözümler:

* Şifacı
* Temiz su kuyusu
* Mezarlık
* Hastane
* Rahip
* Karantina binası

## 8.5. Beceri sistemi

Köylüler deneyim kazanabilir.

Örnek:

```text
Builder Level 1–5
Farmer Level 1–5
Guard Level 1–5
Priest Level 1–5
```

Bu oyuna hikaye hissi verir. Oyuncu köylülerini kaybetmekten daha çok korkar.

Bitirme kriteri:

> Köylüler sadece kaynak taşıyan robotlar değil, koloninin yaşayan parçaları gibi hissettirmeli.

---

# 9. Aşama — Ekonomi, üretim zinciri ve lojistik

Bu aşama şehir kurma tarafını derinleştirir.

## 9.1. Depolama sistemi

Başta global kaynak sistemi vardı. Bu aşamada gerçek depolamaya geçilir.

Binalar:

```text
Storage
Granary
Stone Yard
Mana Vault
Armory
```

Her deponun kapasitesi olmalı.

Örnek:

```text
Storage:
- wood capacity: 500
- stone capacity: 300
```

## 9.2. Taşıma sistemi

Kaynaklar otomatik ışınlanmamalı. Köylüler taşımalı.

Bu, oyuna lojistik katmanı ekler.

Sorular:

* Kaynak nerede üretildi?
* En yakın depo nerede?
* İnşaat alanına kim taşıyacak?
* Yol var mı?
* Gece taşıma yapılacak mı?

## 9.3. Üretim zincirleri

Başlangıç zincirleri:

```text
Ağaç → Odun → Tahta → Gelişmiş bina
Taş → Kesme taş → Güçlü duvar
Tahıl → Un → Ekmek
Mana kristali → Mana → Büyü / ışık kulesi
Demir cevheri → Demir → Silah / gelişmiş kule
```

Ama ilk başta fazla karmaşık yapma. Şu sırayla ekle:

1. Ham kaynaklar
2. Basit işlenmiş kaynaklar
3. Askeri kaynaklar
4. Büyüsel kaynaklar

## 9.4. Ticaret sistemi

İleri seviyede harita dışından tüccar gelebilir.

Tüccar:

* Fazla kaynakları alır.
* Nadir malzeme getirir.
* Göçmen getirebilir.
* Haber getirebilir.
* Görev verebilir.

Ticaret yolları karanlık tarafından kesilebilir.

## 9.5. Kaynak kıtlığı

Oyunda her şey sonsuz olmamalı.

Örnek:

* Yakındaki orman biter.
* Taş kaynakları uzaklaşır.
* Verimli toprak karanlık tarafından bozulur.
* Mana kaynakları tehlikeli bölgede olur.

Bu oyuncuyu genişlemeye zorlar.

Bitirme kriteri:

> Oyuncu sadece “yeterli odun var mı?” diye değil, “bu odunu kim, nereden, ne kadar sürede getirecek?” diye düşünmeli.

---

# 10. Aşama — Karanlık / çürüme sistemi

Bu oyunun özgün omurgası olabilir.

## 10.1. Karanlık alan sistemi

Haritada bazı tile’lar bozulmuş olabilir.

Bozuk tile etkileri:

* Köylüler yavaşlar.
* Moral düşer.
* Düşmanlar hızlanır.
* Bazı binalar çalışmaz.
* Bitkiler büyümez.
* Canavar yuvası oluşabilir.

## 10.2. Yayılım algoritması

Karanlık her gün yayılır.

Basit model:

```text
Her gece bozuk tile, komşu tile’lara yayılma şansı kazanır.
```

Daha gelişmiş model:

Yayılma şansı şunlara bağlı olur:

* Yakındaki karanlık çekirdek
* Oyuncunun ışık kuleleri
* Tapınak etkisi
* Su akışı
* Orman yoğunluğu
* Önceki geceki düşman başarısı

## 10.3. Karanlık çekirdekleri

Haritada birkaç “çekirdek” olabilir.

Çekirdek özellikleri:

* Düşman üretir.
* Bozulma yayar.
* Yakındaki tile’ları güçlendirir.
* Boss gibi korunabilir.
* Yok edilince bölge temizlenir.

## 10.4. Arındırma sistemi

Oyuncu bozuk alanı temizleyebilmeli.

Yöntemler:

```text
Light Tower
Priest
Purifier Building
Sacred Road
Mana Ritual
Fire Cleansing
```

Her yöntemin riski olabilir.

Örnek:

* Ateşle temizleme hızlıdır ama ormanı yakar.
* Rahip yavaş temizler ama kalıcıdır.
* Mana ritüeli güçlüdür ama çok kaynak ister.

## 10.5. Karanlık zekası

İleri seviyede karanlık pasif yayılmasın. Oyuncunun davranışına tepki versin.

Örnek:

* Oyuncu batıya çok genişlediyse doğudan saldırı.
* Oyuncu ışık kuleleri kurduysa Corruptor gönderme.
* Oyuncu duvar ördüyse yeraltı düşmanı çıkarma.
* Oyuncu çok tarlaya bağlıysa tarlalara saldırma.

Bitirme kriteri:

> Karanlık sadece haritadaki siyah leke değil, oyuncuya baskı yapan canlı bir sistem gibi hissettirmeli.

---

# 11. Aşama — Teknoloji ağacı ve ilerleme

Oyuncunun uzun vadeli hedefe ihtiyacı var.

## 11.1. Araştırma sistemi

Araştırma kaynakları:

```text
Knowledge
Mana
Ancient Relic
Engineer Time
Priest Time
```

Araştırma dalları:

```text
Construction
Defense
Agriculture
Logistics
Purification
Magic
Military
```

## 11.2. Teknoloji örnekleri

### İnşaat

* Taş duvar
* Gelişmiş depo
* Hızlı yol
* Yangına dayanıklı bina

### Savunma

* Okçu kulesi II
* Ateş kulesi
* Tuzaklar
* Kapı güçlendirme

### Tarım

* Sulama
* Daha verimli tarla
* Hastalığa dayanıklı ürün
* Sera

### Lojistik

* El arabası
* Depo önceliği
* Taşıyıcı mesleği
* Yol bonusu

### Arındırma

* Işık kulesi
* Rahip eğitimi
* Kutsal alan
* Karanlık direnci

### Büyü

* Yıldırım
* İyileştirme
* Kalkan
* Zaman yavaşlatma
* Toplu arındırma

## 11.3. Kilit açma mantığı

Teknoloji ağacı oyuncuyu yönlendirmeli ama boğmamalı.

Örnek:

```text
Taş Duvar için:
- Stonecutter Camp
- 200 stone
- 2 gün araştırma
```

## 11.4. Alternatif stratejiler

Teknoloji ağacı tek doğru yol vermemeli.

Oyuncu şu tarzlara gidebilmeli:

| Strateji    | Açıklama                        |
| ----------- | ------------------------------- |
| Savunmacı   | Kalın duvar, güçlü kule         |
| Yayılmacı   | Hızlı yol, hızlı kaynak         |
| Büyücü      | Mana ve tanrısal güç            |
| Arındırmacı | Karanlığı yavaş yavaş temizleme |
| Militarist  | Muhafızlar ve devriyeler        |

Bitirme kriteri:

> Oyuncu her oyunda farklı gelişim yolu deneyebilmeli.

---

# 12. Aşama — Tanrısal güçler / oyuncu müdahalesi

Bu tür oyunlarda oyuncunun sadece bina koyması bazen pasif hissettirir. O yüzden aktif ama sınırlı müdahale gerekir.

## 12.1. Mana sistemi

Oyuncu mana toplar.

Mana kaynakları:

* Mana kuyusu
* Tapınak
* Arındırılmış alan
* Ölen düşmanlardan enerji
* Nadir kristaller

## 12.2. Büyüler

Başlangıç büyüleri:

```text
Pick Up Villager
Heal
Lightning Strike
Bless Tower
Repair Burst
Purify Tile
Fear Enemies
```

## 12.3. Denge

Büyüler güçlü ama sınırlı olmalı.

Yanlış kullanım oyunu bozabilir.

Örnek denge:

* Yıldırım güçlüdür ama pahalıdır.
* İyileştirme az mana ister ama alanı küçüktür.
* Arındırma kalıcıdır ama çok yavaştır.
* Köylü taşıma hızlıdır ama moral düşürebilir.

## 12.4. Oyuncunun rolü

Oyuncu şöyle hissetmeli:

> Ben her şeyi kontrol eden bir RTS komutanı değilim. Ben koloniyi yönlendiren, kriz anında müdahale eden bir güç gibiyim.

Bitirme kriteri:

> Oyuncu gece saldırısında sadece izlememeli; doğru anda doğru müdahaleyle sonucu değiştirebilmeli.

---

# 13. Aşama — UI / UX tasarımı

Bu oyun türünde UI kötü olursa oyun oynanmaz.

## 13.1. Ana ekran bilgileri

Üst bar:

```text
Wood | Stone | Food | Mana | Population | Day | Threat Level
```

## 13.2. Sol panel

Bina kategorileri:

```text
Housing
Production
Storage
Defense
Magic
Roads
Walls
Utility
```

## 13.3. Sağ panel

Seçilen nesne bilgisi:

* Bina adı
* Can
* Üretim durumu
* İşçi sayısı
* Öncelik
* Aç/kapat
* Yükselt
* Yık
* Onar

## 13.4. Bildirim sistemi

Bildirimler:

* “Yiyecek azalıyor.”
* “Kuzey duvarı saldırı altında.”
* “Bir köylü öldü.”
* “Karanlık doğuya yayıldı.”
* “Yeni göçmenler geldi.”
* “Depo doldu.”

Bildirimler önem seviyesine göre ayrılmalı.

```text
Info
Warning
Critical
```

## 13.5. Isı haritaları

İleri seviye UI için çok önemli.

Harita overlay’leri:

```text
Threat Map
Corruption Map
Food Production Map
Storage Coverage Map
Tower Range Map
Path Efficiency Map
Morale Map
Light Coverage Map
```

Bu özellik oyunu çok daha stratejik yapar.

## 13.6. Planlama modu

Bence oyunda “planlama modu” olmalı.

Oyuncu bina yerlerini planlar ama hemen inşa edilmez. Kaynak geldikçe köylüler sırayla yapar.

Bu şehir kurma oyunlarında çok iyi hissettirir.

Bitirme kriteri:

> Oyuncu kolonide ne olduğunu tek bakışta anlayabilmeli.

---

# 14. Aşama — Yapay zeka derinliği

## 14.1. Köylü AI geliştirme

Köylüler şu kararları verebilmeli:

* Yakında düşman varsa kaç.
* Açsa yemek ye.
* Gece dışarıdaysa eve dön.
* Kritik iş varsa önceliklendir.
* Tehlikeli bölgeye girmeden önce kontrol et.
* Yaralıysa şifacıya git.
* Çok korkmuşsa çalışmayı bırak.

## 14.2. Düşman AI geliştirme

Düşmanlar sadece düz koşmamalı.

Davranışlar:

```text
AttackNearestBuilding
AttackWall
TargetVillager
AvoidTowerRange
FollowRoad
DestroyFarm
SpreadCorruption
RetreatAtDawn
GroupAttack
```

## 14.3. Grup davranışı

Bazı düşmanlar sürü halinde saldırmalı.

Örnek:

* Küçük düşmanlar duvarı oyalarken
* Brute kapıya saldırır
* Spitter kulelere uzaktan vurur
* Corruptor arkadan toprağı bozar

## 14.4. Adaptif saldırı

Düşmanlar oyuncunun zayıflığını fark edebilir.

Örnek:

* Bir kapı sürekli kırılıyorsa sonraki gece oraya daha çok saldırı.
* Tarlalar savunmasızsa tarlalara baskın.
* Oyuncu sadece tek hatta savunuyorsa başka taraftan sızma.

Bitirme kriteri:

> Düşman saldırıları rastgele değil, anlamlı ve tehditkâr hissettirmeli.

---

# 15. Aşama — Harita üretimi ve dünya sistemi

## 15.1. Elle yapılmış ilk harita

İlk aşamada procedural üretimle uğraşma. Bir tane elle yapılmış test haritası yeter.

İçermesi gerekenler:

* Merkez alan
* Yakın orman
* Yakın taş
* Uzak verimli alan
* Uzak mana kaynağı
* Karanlık bölge
* Dar geçit
* Savunma için doğal choke point

## 15.2. Procedural map generation

Daha sonra otomatik harita üretimi gelir.

Katmanlar:

```text
Height
Moisture
Temperature
Biome
Resources
Corruption
Spawn Points
Ruins
Water
```

## 15.3. Biome sistemi

Biome türleri:

```text
Meadow
Forest
Swamp
Mountain
Ruins
Deadlands
Crystal Fields
```

Her biome farklı risk ve kaynak verir.

Örnek:

| Biome     | Kaynak      | Risk            |
| --------- | ----------- | --------------- |
| Forest    | Odun        | Görüş az        |
| Mountain  | Taş / demir | Ulaşım zor      |
| Swamp     | Nadir bitki | Hastalık        |
| Deadlands | Mana        | Karanlık yüksek |
| Ruins     | Relic       | Düşman yuvası   |

## 15.4. Harita hikayesi

Haritada eski kalıntılar olabilir.

Örnek:

* Yıkık kule
* Eski tapınak
* Bozuk maden
* Terk edilmiş köy
* Karanlık obelisk

Bunlar hem keşif hem strateji sebebi olur.

Bitirme kriteri:

> Her harita farklı strateji gerektirmeli.

---

# 16. Aşama — Save/load sistemi

Bu tür oyunda kayıt sistemi erken düşünülmeli.

## 16.1. Kaydedilecek veriler

Kaydedilecekler:

```text
Map tiles
Buildings
Units
Resources
Jobs
Enemies
Corruption
Research
Day count
Events
Player settings
```

## 16.2. Versiyonlu save sistemi

İleri seviye oyunlarda kayıt sistemi bozulmamalı.

Save dosyası içinde versiyon olmalı:

```json
{
  "saveVersion": 3,
  "gameDay": 18,
  "resources": {},
  "map": {},
  "buildings": []
}
```

Böylece oyun güncellenince eski kayıtlar migrate edilebilir.

## 16.3. Autosave

Gerekli kayıt türleri:

* Manuel kayıt
* Otomatik kayıt
* Gün başı kayıt
* Gece başı kayıt
* Crash recovery

Bitirme kriteri:

> Oyuncu oyunu kapatıp açınca tüm dünya aynı şekilde devam etmeli.

---

# 17. Aşama — Dengeleme sistemi

Bu aşama çok önemli. Oyun burada eğlenceli veya sinir bozucu olur.

## 17.1. Ölçülecek değerler

Her testte ölç:

```text
Average food income
Average wood income
Deaths per night
Wall damage
Tower efficiency
Enemy kill count
Corruption spread rate
Time to first failure
Population growth
```

## 17.2. Debug panel

Geliştirme sırasında debug panel şart.

Göstersin:

* FPS
* Gün
* Düşman sayısı
* Aktif job sayısı
* Boşta köylü sayısı
* Pathfinding süresi
* Karanlık tile sayısı
* Ortalama moral
* Kaynak gelir/gider

## 17.3. Denge tabloları

Bina, düşman ve kaynak değerleri koddan değil veri dosyasından gelmeli.

Böylece şunları kolay değiştirirsin:

* Kule hasarı
* Düşman canı
* Duvar maliyeti
* Gece süresi
* Karanlık yayılma oranı
* Köylü açlık hızı

## 17.4. Zorluk seviyeleri

Zorluk seviyeleri sadece “düşmanın canı artsın” olmamalı.

Örnek:

| Zorluk | Değişiklik                               |
| ------ | ---------------------------------------- |
| Kolay  | Karanlık yavaş yayılır, göçmen çok gelir |
| Normal | Dengeli                                  |
| Zor    | Kaynaklar uzak, karanlık hızlı           |
| Kabus  | Düşman AI adaptif, hastalık daha sık     |

Bitirme kriteri:

> Oyuncu kaybettiğinde “oyun hile yaptı” değil, “ben yanlış karar verdim” demeli.

---

# 18. Aşama — İçerik genişletme

Çekirdek sistemler çalışmadan içerik eklenmez. Ama sistemler oturunca içerik genişletilir.

## 18.1. Bina kategorileri

### Konut

* House
* Large House
* Shelter
* Noble House

### Üretim

* Woodcutter
* Quarry
* Farm
* Mill
* Bakery
* Mine
* Workshop

### Savunma

* Wall
* Gate
* Archer Tower
* Fire Tower
* Ballista
* Trap
* Barracks

### Büyü / arındırma

* Shrine
* Temple
* Mana Well
* Light Tower
* Purifier
* Ritual Circle

### Lojistik

* Road
* Bridge
* Storage
* Granary
* Cart Station

## 18.2. Düşman çeşitleri

Düşmanları sadece can ve hasar farkıyla ayırma. Her biri farklı problem yaratmalı.

Örnek:

| Düşman    | Problem                              |
| --------- | ------------------------------------ |
| Runner    | Duvar arkasındaki köylüleri hedefler |
| Brute     | Kapı ve duvar kırar                  |
| Spitter   | Kuleleri uzaktan bozar               |
| Swarm     | Sayıca çoktur                        |
| Corruptor | Toprak bozar                         |
| Shade     | Işıksız alanda görünmez              |
| Burrower  | Duvar altından geçer                 |
| Warden    | Diğer düşmanlara aura verir          |

## 18.3. Etkinlikler

Rastgele olaylar:

* Kuraklık
* Fırtına
* Göçmen kafilesi
* Salgın
* Karanlık ay
* Mana taşması
* Tüccar gelişi
* Eski kalıntı keşfi
