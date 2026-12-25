# Rust'a geçiş planı

24 Aralık 2026. Durum: yalnızca plan, hiçbir kod değişmedi. Satır sayıları ve ölçümler bu tarihteki koda aittir.

## Öneri

**Şimdi geçme.** Oyunun hızını simülasyon değil, çizim belirliyor. Rust'ın hızlandıracağı kısım bugün işlemcinin çok küçük bir payını kullanıyor.

- **Masaüstü sürümü istiyorsan:** Oyunu olduğu gibi Tauri ile paketle (Yol C). Oyun kodu JavaScript kalır.
- **Simülasyon ileride yetmezse:** Yalnızca `sim/` klasörünü Rust/WASM yap (Yol A). Çizim, arayüz ve ses JavaScript kalır.
- **Oyunu baştan Rust'ta yazmak (Yol B):** Önermiyorum. 6.540 satırın neredeyse tamamı yeniden yazılır, oyuncu karşılığında az şey görür.
- **Karar vermeden yapılabilecek tek iş:** Aşama 0. Rust'a hiç geçilmese de aynı tohumun her tarayıcıda aynı oyunu vermesini sağlar.

## Ölçümler

Node 22.11 ile, bot oynarken, Kolay seviyede ölçüldü. Bir adım 0,05 saniyelik oyun zamanıdır, yani 1× hızda saniyede 20, 4× hızda 80 adım atılır.

| Köy | Ortalama adım | Adımların %99'u şundan kısa | En uzun adım |
|---|---|---|---|
| 4. gün, 15 köylü, 22 bina | 0,03 ms | 0,35 ms | 1,3 ms |
| 12. gün, 42 köylü, 94 bina | 0,13 ms | 0,75 ms | 4,3 ms |
| 15. gün, 47 köylü, 104 bina | 0,19 ms | 1,5 ms | 6,6 ms |

- **Yeniden ölçüm (25 Aralık 2026):** Büyük haritada 200 köylüyle adım ortalaması 2,5 ms (4× hızda bir çekirdeğin yaklaşık %20'si), Uçsuz bucaksız haritada 400 köylüyle 3,8 ms (%31). Çizim en uzak görünümde 18–52 ms. Karar aynı: simülasyonu Rust'a taşımak darboğazı çözmez, önce çizim WebGL'e geçmeli.
- **WebGL sonrası (25 Aralık 2026):** Çizim ekran kartına geçti. 4× hızda en uzak görünümde 200 köylü 60, 400 köylü 58 kare/sn. Rust'a geçiş için bir neden kalmadı; ancak 400 köylüden çok daha büyük köyler hedeflenirse yeniden ölçülür.
- **Simülasyonun payı:** 15. günde bir saniyelik oyun 1× hızda yaklaşık 4 ms, 4× hızda 15 ms işlemci süresi ister. Simülasyon bedava olsa bile 4× hızda kazanç bir çekirdeğin %1,5'idir.
- **Çizimin payı:** 45 köylü, 100 bina ve 31 düşmanlı yapay bir köyde, 1920×1080'de bir karenin yalnızca JavaScript kısmı 3 ms sürdü. 60 karede bu saniyede yaklaşık 180 ms eder. Ekran kartının işi buna dahil değil.
- **Kayıt:** 15. gün sonrası kayıt 96 KB. Kaydetme 0,9 ms, yükleme 0,8 ms.
- **Süre dağılımı:** `findJob`, `updateVillager`, `step` ve `findPath` toplamın yaklaşık %44'ü. Yani tek bir dar boğaz yok; küçük bir parçayı Rust'a taşımak az kazandırır.

Rust sürümünün kaç kat hızlı olacağı ölçülmedi. Bunu Aşama 3 gösterir.

## Yolların karşılaştırması

| | A: Simülasyon Rust/WASM | B: Tamamı Rust | C: JavaScript'i paketle |
|---|---|---|---|
| Yeniden yazılan | `sim/`, 2.674 satır | Testlerle birlikte yaklaşık 6.500 satır | Oyun kodunda neredeyse hiç |
| Eklenen | JS–WASM köprüsü, derleme adımı | Oyun motoru, yeni arayüz, yeni ses | Tauri kabuğu, kayıt taşıma |
| Kazanç | Hızlı simülasyon, sıkı tipler, hızlı denge taraması | Tek dil, tarayıcısız program, ekran kartıyla çizim | Çift tıkla açılan masaüstü programı |
| Kayıp | Derlemesiz çalışma, tarayıcıdan `koy.world` ile kolay hata ayıklama | Bunlar ve HTML/CSS arayüz, Canvas çizimleri, Web Audio müziği | Kurulum paketi üretme yükü |
| Ara durumda oyun çalışır mı | Evet | Uzun süre hayır | Evet |

**Yol B seçilirse motor:**

- **[Bevy](https://crates.io/crates/bevy) 0.20.1 (28 Ekim 2026):** En kapsamlısı. Kendi [tanıtım sayfası](https://bevy.org/learn/quick-start/introduction/) hâlâ geliştirildiğini, yaklaşık üç ayda bir uyumsuz değişiklik geldiğini yazıyor ve ciddi projeler için Godot'yu öneriyor.
- **[macroquad](https://crates.io/crates/macroquad) 0.4.16 (30 Temmuz 2026):** Küçük ve sade. Bu oyunun "her karede kendin çiz" düzenine daha yakın. Yol B'de ilk denenecek olan bu.
- **[egui](https://crates.io/crates/egui) 0.38.1 (15 Aralık 2026):** Paneller için. Bugünkü görünüm CSS'ten taşınmaz, yeniden kurulur.

**Yol C için:** [Tauri](https://crates.io/crates/tauri) 2.13.1 (12 Aralık 2026) kararlı sürüm, 3.0 henüz alfa. Tauri [HTML, CSS ve JavaScript içeren bir klasörü olduğu gibi sunar](https://v2.tauri.app/start/frontend/), yani `public/` yeterli olmalı.

## Bilgisayardaki araçlar

| Araç | Durum |
|---|---|
| cargo ve rustc | Kurulu, 1.100.1 |
| Rust hedefi | Yalnızca `x86_64-pc-windows-gnu` |
| `wasm32-unknown-unknown` hedefi | Yok, Yol A için gerekir |
| wasm-bindgen aracı | Yok. Güncel sürüm [0.2.130](https://crates.io/crates/wasm-bindgen) (30 Ekim 2026) |
| wasm-pack | Yok, zorunlu da değil. Güncel sürüm [0.15.2](https://crates.io/crates/wasm-pack) (16 Aralık 2026) |
| Microsoft C++ derleme araçları | Bulunamadı. [Tauri Windows'ta istiyor](https://v2.tauri.app/start/prerequisites/) |

wasm-bindgen'in `web` hedefi [paketleyici olmadan ES modülü üretir](https://rustwasm.github.io/docs/wasm-bindgen/reference/deployment.html), yani npm yine gerekmez. `server.js` için `.wasm` dosya türünü eklemek gerekir.

## Modül modül karşılıklar

| Dosya | Satır | Yol A | Yol B |
|---|---|---|---|
| `sim/world.js` | 1.916 | Rust, bölümlerine göre ayrı dosyalara | Aynı |
| `sim/data.js` | 310 | Önce tek kaynak olarak kalır, Rust ondan üretilen dosyayı okur | Rust sabitleri |
| `sim/wild.js` | 248 | Rust | Rust |
| `sim/path.js` | 99 | Rust | Rust |
| `sim/mapgen.js` | 72 | Rust. `makeNoise` JS'te de kalır, `render.js` kullanıyor | Rust |
| `sim/genes.js` | 29 | Rust. `shows`, `gene`, `carries`, `appetite` arayüzde de kullanılıyor | Rust |
| `render.js` | 643 | Kalır | Yeniden yazılır |
| `art.js`, `sprites.js`, `people.js`, `banner.js` | 572 | Kalır | Canvas yolları motorun çizimine çevrilir ya da PNG'ye dökülür |
| `main.js` | 937 | Kalır, dünyaya erişimi değişir | Yeniden yazılır |
| `index.html`, `style.css` | 291 | Kalır | Atılır, arayüz yeniden kurulur |
| `audio.js` | 204 | Kalır | Ses üretimi yeniden yazılır |
| `server.js` | 30 | Bir satır eklenir | Masaüstünde gerekmez |
| `test/sim.test.js` | 1.082 | Kademeli taşınır | Aynı |
| `test/bot.js` | 107 | Önce JS kalır, sonra Rust'a da yazılır | Rust |

`world.js` içindeki en büyük bölümler: köylüler 318, düşmanlar 260, kalıntılar ve indeksler 168, ekonomi 150, zaman 146, aile 137 satır.

`Object.assign(World.prototype, Wildlife)` gibi eklemeler Rust'ta aynı yapının ayrı dosyadaki `impl` bölümü olur. İşler zaten nesneye değil kimliğe (`id`) bağlanıyor; bu, Rust'ın sahiplik kurallarına uyuyor. Döngü sırasında değişen diziler ise sıra numarasıyla gezilmeli.

## JS–WASM sınırı (Yol A)

Bugün sınır yok: `render.js` dünyanın 42, `main.js` yaklaşık 115 farklı alanını ve işlevini doğrudan okuyor. Birkaç yerde de doğrudan yazıyor (`priority`, `tax`, `ration`, `b.keep`, `o.post`). Asıl iş bu erişimi dört kanala indirmek:

1. **Harita dizileri, kopyasız.** `terrain`, `amount`, `corrupt`, `road`, `bmap`, `lit` WASM belleğinde durur. JS aynı belleğe `Uint8Array` ve `Uint16Array` ile bakar. Kaydedilen dört dizi toplam 16 KB.
2. **Varlık tablosu, her karede.** Köylü, düşman, bina, hayvan ve köpek için sabit düzenli bir `Float32Array`: kimlik, tür, yer, can, yön, durum bitleri. Rust doldurur, JS aynı adlı alanları taşıyan kalıcı nesnelere aktarır. Böylece `render.js` neredeyse değişmez.
3. **Komutlar, oyuncu bir şey yapınca.** `place`, `plan`, `cast`, `upgrade`, `trade`, `setTax` gibi işlevler. Doğrudan yazılan alanlar da komut olur.
4. **Ayrıntı, istenince.** Seçili köylünün soyu, `reason` metni, sabah raporu ve bildirimler JSON olarak gelir. Paneller zaten 0,15 saniyede bir yenileniyor.

154 varlıkla ölçüm (Node, yalnızca JS tarafı):

| Yöntem | Süre |
|---|---|
| Beş alanı sayı dizisine yazmak | 0,005 ms |
| Bütün varlıkları JSON'a çevirip okumak | 0,78 ms |

Bu yüzden her karede JSON kullanılmaz. JSON tek başına bugünkü ortalama simülasyon adımından pahalı.

**Bellek tuzağı:** WASM belleği büyürse JS'teki bakışlar [geçersiz olur](https://docs.rs/js-sys/latest/js_sys/struct.Float32Array.html). Köprü, `memory.buffer` değiştiyse bakışları yeniden kurmalı. Tablolara baştan yer ayırmak da bunu seyrekleştirir.

## Aynı tohum, aynı oyun

Bugünkü durum sağlam: aynı tohum iki kez oynatıldığında aynı kaydı verdi. Kaydedip yükledikten sonra 6.000 adım oynamak da ara vermeden oynamakla aynı sonuca ulaştı.

Üç rastgele dizi (`rng`, `grng`, `nrng`) mulberry32 kullanıyor. Bu, `u32` üzerinde `wrapping_mul` ve `wrapping_add` ile Rust'a birebir taşınır. Çağrı **sırası** da aynı kalmalı. Sorun çıkaracak yerler:

| Yer | Sorun | Çözüm |
|---|---|---|
| `Math.hypot` (41 kullanım) | V8'in sonucu, 1 milyon rastgele çiftin %38'inde `sqrt(a²+b²)` ile son basamakta farklı | İki tarafta da `sqrt(a*a + b*b)` |
| `sin`, `cos` (16), `atan2` (1) | JS'te de [Rust'ta da](https://doc.rust-lang.org/std/primitive.f64.html) kesin sonuç garantisi yok | İki tarafta da aynı küçük işlev |
| `** 1.5`, `** 1.42` | Aynı sorun | `x * sqrt(x)` ve güne göre hazır tablo |
| `Math.round` (17) | JS buçuğu yukarı, Rust sıfırdan uzağa yuvarlar: −2,5 JS'te −2, Rust'ta −3 | Rust'ta `js_round` |
| `sort(() => this.grand() - 0.5)` (evlenen çiftler, `world.js` satır 922) | Kaç rastgele sayı çekileceği tarayıcının sıralama yöntemine bağlı. Rust'ın sıralaması tutarsız karşılaştırmada durabilir | Fisher–Yates karıştırma |
| `Map`, `Set`, `Object.keys` sırası | Rust'ın `HashMap` sırası her çalıştırmada değişir | `Vec`, `BTreeMap` ya da ekleme sırasını koruyan harita |

Toplama, çarpma, bölme ve karekök iki dilde de aynı sonucu verir. Bütün hesaplar `f64` kalmalı; `f32` yalnızca çizim tablosunda kullanılır.

**Son basamak neden önemli:** `Math.hypot` yerine `sqrt` koyup dört tohumu yeniden oynattım. Dördü de ayrıştı: ikisi ilk 200 adımda, biri 2. günde, biri 8. günde. Bu yüzden düzeltme önce JavaScript'te yapılmalı. Yoksa Rust sürümünde görülen farkın hatadan mı yuvarlamadan mı geldiği anlaşılmaz.

### Doğrulama

1. **Altın kayıt:** JS sürümü botla oynar. Botun ve oyuncunun verdiği komutlar adım numarasıyla dosyaya yazılır, her 200 adımda durumun özeti alınır.
2. **Yeniden oynatma:** Rust aynı komutları aynı adımlarda uygular, özetler karşılaştırılır.
3. **Farkı bulma:** İlk farklı aralık JS durumundan başlatılıp adım adım oynatılır, farklı olan ilk alan yazdırılır.
4. **Özetin biçimi:** JSON metni karşılaştırılmaz, çünkü iki dil sayıları farklı yazabilir. Alanlar ada göre sıralanır, sayılar 64 bitlik haliyle alınır.
5. **Kapsam:** 4 harita × 4 zorluk × 3 tohum = 48 oyun. Ek olarak göçle başlayan oyun, eski kayıt ve botun hiç yapmadığı işler (duvar, plan, evlilik önerisi, kasaplık) için elle yazılmış komut dizileri.

Bot sonuçlarının benzemesi (kazandı/kaybetti sayısı) yeterli kanıt değildir. README'ye göre bu sayılar tohumdan tohuma çok oynuyor.

## Kayıt uyumu

Kayıt düz JSON: `saveVersion: 1`, 44 alan ve dört harita dizisi.

- Rust aynı JSON'u okur ve yazar (`serde`). Alan adları ve `SAVE_VERSION` değişmez.
- `World.load` içindeki `??=` satırları eski kayıtları tamamlıyor. Hepsi taşınır, her biri için bir örnek kayıt saklanır.
- Alanın hiç olmaması ile `null` olması farklı olabilir (`b.up`, `v.mate`). Rust'ta `Option` ve "boşsa yazma" kuralı gerekir.
- JSON `Infinity` taşımaz. `data.js` içindeki `warden.from` böyle; veriyi dışa aktarırken özel işlenmeli.
- Kayıt `localStorage` içinde (`koyatesi.save`), göç kafilesi ayrı bir anahtarda. Tauri penceresi başka bir adres sayıldığından tarayıcıdaki kayıtları göremez. Yol C'ye "kaydı dosyaya al / dosyadan yükle" düğmesi eklenmeli.
- Geçiş süresince kural: JS kaydını Rust, Rust kaydını JS açabilmeli.

## Aşamalar (Yol A)

Boyut, dokunulan satır ve modülle verildi. Her aşamanın sonunda oyun çalışır, orada durulabilir.

**Aşama 0: JS'te sağlam sayı temeli**
- İş: Yukarıdaki tablonun ilk beş satırı, yaklaşık 80 kullanım yeri. Yeni `sim/num.js`.
- Bitti sayılır: Testler geçer, `sim/` içinde `Math.hypot/sin/cos/atan2`, `**` ve rastgele `sort` kalmaz, aynı tohum Chrome ve Firefox'ta aynı özeti verir.
- Dikkat: Aynı tohum eskisinden farklı bir oyun verir. Harita da değişebilir. Denge aynı botla yeniden ölçülür.

**Aşama 1: Altın kayıtlar**
- İş: Komut kaydedici, durum özeti ve karşılaştırıcı. Yalnızca `test/` altında.
- Bitti sayılır: JS kendi 48 kaydını birebir tekrarlar. Koda bilerek konan küçük bir hata yakalanır.

**Aşama 2: Sınırı JS'te kur**
- İş: `main.js` ve `render.js` (1.580 satır) dünyaya yalnızca dört kanaldan erişir. Arkada hâlâ JS simülasyonu var.
- Bitti sayılır: Doğrudan yazma kalmaz, altın kayıtlar değişmez, oyun elle denenince aynı davranır.

**Aşama 3: Rust'ta küçük parçalar**
- İş: Rastgele diziler, sayılar, `data`, `genes`, `mapgen`, `path` (510 satır). Oyuna bağlanmaz.
- Bitti sayılır: 1.000 tohum × 4 harita JS ile birebir aynı. Yol bulma aynı kareleri verir. Hız JS ile karşılaştırılıp bu belgeye yazılır.
- **Karar noktası:** Kazanç küçükse burada bırak. Oyun hiç etkilenmemiştir.

**Aşama 4: Rust'ta bütün kurallar**
- İş: `world.js` ve `wild.js` (2.164 satır). Sıra: kayıt ve indeksler → inşa ve plan → ekonomi ve zaman → köylüler ve işler → düşman ve kuleler → aile, sağlık, yaban hayatı, olaylar. Her bölüm, JS'ten alınmış "çağrıdan önce / sonra" durumlarıyla ayrı denenir.
- Bitti sayılır: 48 altın kaydın hepsi komut satırında son adıma kadar aynı. Örnek kayıtlar iki yönde açılır.

**Aşama 5: WASM'i oyuna bağla**
- İş: Köprü, derleme komutu, `server.js` dosya türü. Rust yalnızca `?sim=rust` ile açılır, varsayılan JS'tir.
- Bitti sayılır: Altın kayıtlar tarayıcıda da aynı. 15. gün köyünde kare süresi JS sürümünden kötü değil. Kayıt iki sürüm arasında gidip gelir.

**Aşama 6: Varsayılanı değiştir**
- İş: Rust varsayılan olur. 102 test taşınır. JS simülasyonu en az bir özellik boyunca yedek kalır, sonra silinir.
- Bitti sayılır: Bütün testler Rust'a karşı geçer ve yeni bir özellik yalnızca Rust'ta yazılıp yayımlanır.
- Dikkat: Testler dünyanın alanlarını sık sık doğrudan değiştiriyor (`w.day = ...`). Bunlar için yalnızca testte açılan bir "durumu yükle" yolu gerekir.

**Yol C ayrı bir iştir**, istenen anda yapılır: Tauri kabuğu ve kaydı dosyaya alma. Bitti sayılır: Kurulan program Node olmadan açılır, kaydeder, tarayıcıdan alınan kaydı yükler.

## Riskler

- **İki simülasyon:** Aşama 3–6 arasında her yeni kural iki yere yazılır. Aşama 4'te kurallar dondurulmalı. Oyun hâlâ hızla değişiyor; geçişin en büyük bedeli bu.
- **Denge denemeleri yavaşlar:** Bugün `data.js` değişince sayfayı yenilemek yetiyor. Rust'ta derlemek gerekir. Denge sayılarını dışarıdan okunan veri olarak tutmak bunu azaltır.
- **Sessiz fark:** Botun kullanmadığı kurallar altın kayıtlarda görünmez. Elle yazılmış komut dizileri bu yüzden şart.
- **Köprü kazancı yer:** Her karede çok sayıda küçük çağrı yapılırsa Rust'ın kazancı kaybolur. Aşama 5'in kare süresi şartı bunu denetler.
- **Hata ayıklama zorlaşır:** `koy.world` ile canlı duruma bakmak için ayrı bir döküm işlevi gerekir.
- **OneDrive:** Proje OneDrive klasöründe. Rust'ın `target/` klasörü büyük ve sık değişir; proje dışında tutulmalı (`CARGO_TARGET_DIR`).

## Geçişi haklı çıkaracak işaretler

Biri ölçümle görülürse Yol A yeniden konuşulur:

- 4× hızda simülasyon kare başına 4 ms'yi düzenli aşıyor. Bugün 15. günde ortalama 0,25 ms.
- Tasarım 150'den fazla köylü, yüzlerce düşman ya da 128×128 harita istiyor ve deneme sürümü takılıyor.
- Denge için bir seferde binlerce oyun oynatmak gerekiyor.
- Aynı simülasyon tarayıcı dışında da gerekiyor: sunucu, çok oyunculu, başka motor.

**Önce daha ucuz çareler:** Ağır adımları bir Web Worker'a almak, `findJob` sonuçlarını kısa süre saklamak, botu birden çok çekirdekte çalıştırmak. Bunlar yetiyorsa Rust gerekmez.

Kare hızı düşüyorsa ama simülasyon ucuzsa sorun çizimdedir. O zaman çare Rust değil, çizimi iyileştirmek ya da WebGL'dir.

## Doğrulanmayanlar

- Rust ya da WASM sürümünün gerçek hızı. Hiç Rust kodu yazılmadı.
- Ekran kartı dahil kare süresi. Ölçülen 3 ms yalnızca JavaScript kısmı ve elle kurulmuş bir köyde.
- Oyunun Firefox ve Chrome'da bugün farklı sonuç verdiği. Kurallar buna izin veriyor ama iki tarayıcıda denenmedi.
- Tauri paketinin boyutu ve Canvas'ın Tauri penceresindeki hızı.
