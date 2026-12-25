# Coğrafya ve su: araştırma ve tasarım

24 Aralık 2026. Bütün bölümler yazıldı. Güncel sayılar `data.js` içindeki `RIVER`, `DAM`, `MILL`, `HILL`, `SIGHTS`, `FOG` değerleridir.

Tasarımdan ayrılan yerler: barajın doluluğu sabah değil sürekli değişir. Açık kapak aşağıdaki 12 karede akışı 0,8 artırır, göletin suyu bitince etkisi de biter. Değirmen 8 kareye yetişir ve iki atölyeyi tam besler. Karanlık nehri atlayarak yayılır. Demir damarı Demirci beklemeden işe yarar: yanındaki Taş Atölyesi kuleleri ve bekçileri güçlendirir. Kaplıcanın kışa ayrı bir etkisi yok.

## Bugünkü harita

- Dört arazi var: çayır, orman, kaya, su. Yükseklik, akarsu ve toprak kalitesi yok.
- Su yalnızca engeldir: üstüne bina kurulmaz, kimse geçemez. İskele ve Kil Ocağı kıyı ister.
- Bir tarla nereye konursa konsun aynı ürünü verir, bir kule nereye konursa konsun aynı menzile sahiptir. Yani yer seçimi çoğunlukla "köye yakın mı" sorusudur.

## Başka oyunlar bunu nasıl yapıyor

| Oyun | Mekanik | Bize dersi |
|---|---|---|
| Timberborn | Her kare su derinliği tutar, komşularla sürekli eşitlenir. Nem ayrı bir sistemdir: sudan komşu karelere azalarak yayılır, yokuş yukarı hızla düşer ([geliştirici yazısı](https://www.gamedeveloper.com/design/deep-dive-timberborn-s-water-mechanics)) | Nem yayılımı ucuz ve anlaşılır, alalım. Derinlik benzetimi pahalı, almayalım |
| Timberborn'un sorunları | Taşan su yolları kesip yol bulmayı yavaşlattı; sert kapanan bentler dalga yaptı; pompa ve çark sonsuz güç üretebildi (aynı yazı) | Su köylünün yolunu değiştirmesin, su seviyesi yumuşak değişsin, çark su taşımasın |
| Timberborn bent ve kapak | Bent suyu bir seviyeye kadar tutar, kapak ayarlanır, kuraklıkta kapatılır ([oyuncu rehberi](https://timberborn.org/articles/floodgates-dams-water-control-guide)) | Tek bina, tek düğme: kapak açık ya da kapalı |
| Manor Lords | Toprak verimi ürüne göre haritada renkle görünür ([Destructoid](https://www.destructoid.com/how-to-see-and-maximize-fertility-in-manor-lords/), arama özeti) | Verim katmanı `L` tuşuna eklenir |
| Cursed Treasure | Yüksek yerdeki kule daha uzağa ve sert vurur ([rehber](https://www.engineering.com/GamesPuzzles/CursedTreasureLevelPack/CursedTreasureLPWalkthroughTheBasics.aspx), arama özeti) | Tepe, kule için aranan yer olur |
| Red Blob Games | Akarsu ağacı kıyıdan içeri doğru gürültülü aramayla büyütülür; önce nehir, sonra yükseklik ([yazı](https://www.redblobgames.com/x/1723-procedural-river-growing/)) | Nehri önce çiz, araziyi ona uydur |

## 1. Nehir

**Üretim (`mapgen.js`)**
1. Kaynak kayalık bir kenardan, ağız denizden ya da karşı kenardan seçilir.
2. İkisi arasında, kare maliyeti gürültüden gelen bir en kısa yol aranır. Köyden 10–14 kare uzaktan geçmesi istenir.
3. Yol 2 kare genişletilir. Kareler kaynaktan ağza sırayla `river` listesine yazılır; "yukarı" ve "aşağı" bu sıradır.
4. Çekirdek yollarının nehri kestiği 2–3 yer **sığ geçit** olur. Geçitten herkes yürür, yavaşlar. Böylece her çekirdek ulaşılabilir kalır.

**Akış:** Bütün nehir için tek sayı. İlkbahar 1,3 · yaz 0,7 · sonbahar 1 · kış 0,6 · kuraklıkta yarısı. Derinlik benzetimi yok; değer sabah değişir.

**Köprü:** Suya kurulan yürünür bina. Köylüye kısa yol, düşmana da yeni geçit. Kapı gibi yalnız köylüye açılan ikinci seviyesi olabilir.

## 2. Nem ve verimli toprak

- Nem, sudan dört kareye kadar her karede bir azalarak yayılır (4, 3, 2, 1). Kaya nemi durdurur.
- Tarla ve bahçenin ürünü üstünde durduğu karelerin ortalama nemine bağlıdır: +%0 ile +%30. **Kuru toprak bugünkü verimdir**, yani kimse ceza almaz.
- Kuraklıkta bugün bütün tarlalar yarıya düşüyor. Nemi 2 ve üstü olan tarla etkilenmesin.
- Hesap yalnızca su değişince yapılır (bent dolunca, boşalınca). `L` katmanlarına "Verim" eklenir.

## 3. Baraj

- Nehrin iki kıyısı arasına kurulur; bütün genişliği kaplar. Ayrıca köprü olarak yürünür.
- Yukarısındaki 8 kareye kadar nehir **gölet** olur. Göletin `level` değeri 0–100 arasıdır:

```
her sabah: level += 40 × akış − (kapak açıksa 60, kapalıysa 5)
```

- Doluluk %50'yi geçince gölet kıyıya bir kare taşar: nem alanı genişler, taşan karelere bina kurulmaz. Binanın olduğu kareye su basmaz.
- **Kapak** bir düğmedir. Kapalıyken su birikir, açıkken aşağıdaki nehir ve değirmen kuraklıkta da güçlü akar.
- **Sel dalgası:** Gece dolu göletin kapağı açılırsa dalga aşağı iner. Geçitteki düşman yaralanır ve geri sürüklenir, gölet boşalır, yeniden dolması iki üç gün sürer. Köylüler dalgadan zarar görmez. Baraj böylece hem çiftçinin hem savunmanın binası olur.
- Düşman barajı bir duvar gibi hedef alabilir. Yıkılırsa sel dalgası kendiliğinden iner.

## 4. Su değirmeni

- Nehir kıyısına kurulur. Gücü: `akış × (barajın 6 kare aşağısındaysa 1,5)`.
- 6 kare içindeki Fırın, Bıçkıhane ve Taş Atölyesi güç oranında hızlanır, en çok +%50. Güç paylaşılır: atölye arttıkça pay düşer.
- Çark akışa göre hızlı ya da yavaş döner, güç bakınca anlaşılır. Kışın buz tutar, yarı hızda döner.
- Su taşımaz ve başka çarkı beslemez, yani sonsuz güç çıkmaz.

## 5. Tepeler

- Tek basamak yükseklik: düz ve tepe. Kenarı yamaçtır, 2–3 yerinde rampa vardır.
- Tepedeki kulenin menzili +1,5. Balista ve Gözcü Kulesi için +2.
- Düşman yamaçtan çıkamaz, rampadan yavaş çıkar. Nem tepeye çıkmaz: tepe kulenin, düzlük tarlanın yeridir.
- En riskli parça budur: çizim, ışık ve yol bulmanın hepsine dokunur.

## 6. Küçük coğrafya parçaları

| Parça | Etkisi | Boyut |
|---|---|---|
| Yaşlı ağaç | Kesilmez. Çevresindeki evlerde moral artar, düğünler orada yapılır | Küçük |
| Kaplıca | Yanına Şifahane kurulursa iki kat hızlı iyileştirir, kışın donmaz | Küçük |
| Demir damarı | Kayalıkta seyrek bulunur. İleride Demirci için | Küçük |
| Sazlık | Düşmanı yavaşlatır, yaban kuşu ve saz verir | Küçük |
| Bölge adları | "Kuzey Ormanı", "Söğütlü Geçit" gibi adlar haritada ve mesajlarda görünür | Küçük |
| Sis | Uzak bölgeler kapalı başlar, atlı gözcü açar | Orta |

## Sıra

1. **Nehir, geçit, köprü ve nem.** Ötekilerin temeli. Tek başına da işe yarar.
2. **Baraj ve su değirmeni.** Nehrin üstüne kurulur.
3. **Bölge adları, yaşlı ağaç, kaplıca.** Küçük ve bağımsız.
4. **Tepeler.** En son, çünkü en çok koda dokunur.

## Dikkat edilecekler

- Nehir yalnızca yeni haritalara gelir. Eski kayıtlar olduğu gibi açılmalı.
- `generate` rastgele sayıları sırayla çeker. Nehir kendi dizisini kullanmalı, yoksa bütün eski tohumların haritası değişir.
- Yol bulma suyu zaten engel sayıyor. Geçit, köprü ve baraj karesi `walkCost` içinde ayrı ele alınmalı.
- Nehir düşmanı geçitlere toplar ve oyunu kolaylaştırabilir. Aynı bot ve tohumlarla nehirli ve nehirsiz ölç.
