# Köy Ateşi: Yeni Ufuklar — 10 Saatlik Büyük Genişleme Planı ve Mühendislik Kuralları

Başlangıç: **29 Aralık 2026, 00:32 (+03:00)** · Hedef Bitiş: **29 Aralık 2026, 10:32 (+03:00)**
Dal: `yeni-ufuklar` (Çalışma ağacı: `.claude/worktrees/yeni-ufuklar`, Canlı Sunucu: `http://localhost:3009` ve `/en/`)

---

## Mühendislik Kuralları (HER DALGADA ZORUNLU KONTROL LİSTESİ)

1. **Çalışma Klasörü**: Yalnızca `.claude/worktrees/yeni-ufuklar` içindeki dosyaları düzenle! Ana dizindeki (`main`) ya da öteki worktree'lerdeki dosyalara **ASLA** dokunma.
2. **Saf Simülasyon (`public/src/sim/*`)**:
   - `window`, `document`, `localStorage`, `AudioContext`, Canvas ya da `Math.random()` **KULLANILAMAZ**.
   - Rastgelelik için **asla** `this.rand()` (`rng`) çağrı sayısını `new World()` içinde değiştirme (eski tohumların haritası kayar!). Yeni harita/çalışma zamanı rastgeleliği için `dice(this.seed, a, YENI_TUZ)` (`lore.js`) veya yeni bir sayaç/akış (`PLAIN` + `World.load()` `??=`) kullan.
3. **Çakışma Yasakları (Testlerle Denetlenir)**:
   - `data.js` ve `export *` yaptığı veri dosyalarında aynı `export const` adı iki kez geçemez (`test/services.test.js`).
   - `public/src/sim/*.js` içindeki hiçbir `World` mixin'inde aynı yöntem ya da `get` adı iki kez tanımlanamaz (`test/invent.test.js`).
   - `get` erişimcisi içeren yeni mixin, `world.js` sonunda `Object.defineProperties(World.prototype, Object.getOwnPropertyDescriptors(m))` listesine eklenmelidir (`Object.assign` değil!).
4. **Kayıt Uyumluluğu (`SAVE_VERSION = 1`)**:
   - `SAVE_VERSION` değerini **artırma**.
   - `World` üzerindeki her yeni skaler/nesne alanı `PLAIN` dizisine eklenmeli ve `World.load()` içinde `w.alan ??= varsayilan;` ile geriye uyumlu yüklenmelidir.
   - Harita boyutu (`N * N`) kadar `Uint8Array` katmanı gerekiyorsa `ARRAYS` listesine ekle (RLE ile sıkışır).
5. **Yeni Bina Ekleme Kuralları (`test/bar.test.js`, `feats.test.js`, `lore.test.js`, `sprites.js`)**:
   - `BUILDINGS[id].name` benzersiz Türkçe ad olmalı; `cost` içindeki her kaynak `'gold'` ya da `PRICES` içinde olmalı.
   - `public/src/bar.js` içinde `BAR` sekmelerinden **tam birine** eklenmeli (sekme başına **en çok 12 kart**! `food`, `town`, `deco` 12/12 dolu; `lore` 6/12, `craft` 9/12, `heavy` 9/12, `source` 9/12, `way` 9/12, `modern` 9/12 müsait; `war`, `power`, `city` 11/12).
   - `late: true` olan bir sekmeye (`power`, `city`, `modern`) eklenen binanın **mutlaka** `age` veya `tech` alanı olmalı!
   - **ÇOK ÖNEMLİ**: `test/bar.test.js` satır 9'daki `LATER` dizisine yeni bina kimliğini (`id`) **mutlaka ekle**!
   - `BUILDINGS[id].up` varsa `FEATS[id]` **zorunludur** (`two` ve `three: [a, b]`, her `text` nokta `.` ile bitmeli, `fx` anahtarları `test/feats.test.js` listesindekilerden olmalı veya listeye+`feats.js`'e eklenmeli).
   - `TECHS[t].opens === id` ise `BUILDINGS[id].tech === t` olmalı ve `(20, 20)` düz çimende tüm kaynaklar 200 iken `canPlace(id, 20, 20).ok === true` dönmeli (`lore.test.js:75` — kıyı/su/yatak zorunluluğu olan binalara doğrudan `tech` koyarken `lore.test.js` kuralına dikkat et; gerekirse `age` kullan veya `lore.test.js`'i kontrol et!).
   - Çizim: `DRAW[id]` (`art*.js`) **zorunlu** (`[enPx, boyPx, (p, g, f) => ...]`). Zemin üstü düzse `FLAT`, gölgesizse `SOLID` (`render.js`), araç çubuğu özeti için `gains.js` (`WORDS[id]`).
6. **Yeni Buluş (`TECHS`) Ekleme Kuralları**:
   - Benzersiz `name`, geçerli `branch` ve `tier` (`1..7`), `needs` aynı dalda ve `<= tier`, `rival` olan buluş başka buluşun önkoşulu olamaz.
   - `lost` veya `deep` değilse **mutlaka** `DEEDS[id]` (`sim/data.js` / alt veri) VE `public/src/needs.js` içindeki `NEEDS` kategorilerinden **tam birine** eklenmeli!
7. **Yeni Kaynak / Mal ve Simge (`SYMBOL`) Kuralları**:
   - `RAW` / `REFINED` / `EXTRA` + `PRICES` + `main.js` `RES` + `warddata.js` `GOODS_WORD` + `sprites.js` `SYMBOL`.
   - `EXTRA` ise `USES.text[k]` ve en az bir binada `gives: [k]` zorunlu (`goods.test.js`).
   - **SİMGE KURALI (`test/simge.test.js`)**: `sprites.js` içinde her yeni simge **satır başında (sütun 0)** `SYMBOL.ad = (p) => { ... };` biçiminde tanımlanmalı! Kodda geçen her `icon: 'ad'`, `symbol('ad')`, `chronicle(..., 'ad')` `SYMBOL` içinde bulunmalı.
8. **WebGL2 (`GL2D` - `public/src/gl.js`) Çizim Kuralları**:
   - `render.js` içindeki `this.g` üzerinde **ASLA** `CanvasGradient`, `CanvasPattern`, `quadraticCurveTo`, `bezierCurveTo`, `arcTo`, `roundRect`, `closePath`, `clip`, `clearRect`, `shadowBlur`, içbükey `fill()` poligonu KULLANMA!
   - `arc`/`ellipse` açılarında `to >= from` olmalı. `g.font` içinde `<sayı>px` bulunmalı ve metin her zaman `(x, y)` merkezli çizilir. Sonradan değişen yardımcı `<canvas>` için `touch(canvas)` çağır.
9. **Çift Dilli Çeviri (`ceviri/en.json` & `test/ceviri.test.js`)**:
   - Eklenen **her** Türkçe kullanıcı metni (ASCII Türkçe kelimeler dahil: `'Liman'`, `'Mum'`, `'Bal'` vb.!) `ceviri/en.json` içine eklenmeli; silinen/değişen metinlerin eski anahtarları `en.json` içinden **silinmeli** (ölü anahtar bırakma!).
   - Kısa ASCII Türkçe kelime kodda kimlik olarak da geçiyorsa dosya kapsamlı anahtar kullan: `"sim/sea.js::Sal": "Raft"`.
   - Simülasyon mantığı **asla** çevrilmiş metni `===` veya tek dilli regex ile sınamamalı; kimlik (`id`) kullanmalı.
10. **Her Dalga Sonu Doğrulama**:
    - Yeni birim testleri ekle (`test/*.test.js`; `sim.test.js` içine eklersen `test('tek satır benzersiz başlık', ...)` kuralına uy).
    - `node test/hepsi.mjs` çalıştır -> **0 hata (kalan 0)** olmalı!
    - Kısa bir `node test/bot.js` koşusuyla simülasyon hızını ve çökmezliğini doğrula.
    - Temiz Türkçe commit mesajıyla `yeni-ufuklar` dalına commit at.

---

## 16 Dalgalık Geliştirme Programı

- [x] **Dalga 1**: Yaşayan Karanlık Ekolojisi (Kademeli Çürüme 1..3, Kara Kristal Hasadı, Karanlık Çıbanlar) & Gecenin İzi Katmanı (`LAYERS.tracks`)
- [x] **Dalga 2**: Deniz Ufukları — Deniz Feneri, Tersane/Liman, Yüzen Tekneler, Açık Deniz Seferleri ve Hayalet Gemiler
- [x] **Dalga 3**: Dinamik Gökyüzü, Yönlü Rüzgâr ve Büyük Doğa Olayları (Kara Kış Tipisi, Yıldırım Fırtınası, Kızıl Tutulma, Bereket Yağmuru)
- [x] **Dalga 4**: Boylar (Hanedanlar), Yaşayan Usta Yadigârları ve Ünvanlı Köy Kahramanları
- [x] **Dalga 5**: Zanaat Loncaları, İsimli Şaheserler, Lüks Çarşı Eşyaları ve Mevsim Şenlikleri
- [x] **Dalga 6**: Arıcılık & Balmumu Mum Işığı, Sulak/Donan Hendekler ve Toprak Bereketi Sinerjisi
- [x] **Dalga 7**: Çok Aşamalı Kadim Mahzen Seferleri, Komşu Yurt Kurtarma Kuşatmaları ve Kervansaraylar
- [x] **Dalga 8**: Karanlığın Efendisi Haritada (Fiziksel Kuşatma Ordugâhları & Dikilitaşlar) ve Fiziksel Casusluk / Karşı-İstihbarat
- [x] **Dalga 9**: Yerin Dibi Cilt II — Jeotermal Buhar Çatlakları, Kristal Mağaralar ve Derin Galeri Savunması
- [x] **Dalga 10**: Ocak Meclisinden Şehir Parlamentosuna, Kent Dertleri (`WOES`/`CURES`) ve Hava Kalitesi / Ekoloji (`LAYERS.air`)
- [x] **Dalga 11**: Büyü-Sanayi Sentezi (Elektrikli İcatlar, Mana-Şebeke Rezonansı) ve 3 Kademeli Akıllı Enerji Şebekesi
- [x] **Dalga 12**: Yeni Düşman Arketipleri (Kanatlı Gölge, Lağımcı, Karanlık Sancaktar) ve Taktiksel İrtifa / Sur Savunması
- [x] **Dalga 13**: Takımyıldızlar & Kehanet Takvimi, Mevsim/Şenlik/Tutulma Web Audio Müzik Motifleri ve Görsel Atmosfer
- [x] **Dalga 14**: Perde II — Karanlık Hisar Büyük Final Kuşatması ve Göç Sonrası Eski Köyden Mektuplar
- [x] **Dalga 15**: Akıllı Bot Evrimi, Çoklu Harita/Zorluk Denge Taraması ve Rehber/Ansiklopedi (`guide.js`) Entegrasyonu
- [x] **Dalga 16**: Büyük Bütünlük Denetimi, Kayıt/Çeviri Kusursuzluğu ve Kapsamlı Final Sunumu

## Faz II — Yaşayan Destan (Dalga 17–24)

- [x] **Dalga 17**: Rün Dikilitaşı (`runestone`, `BAR.lore`), 4 Rün (Alev/Bereket/Kalkan/Yel), Rün Bağı Rezonansı ve Büyücü Kulesi Odaklanması (`sim/runes.js`)
- [x] **Dalga 18**: Boz Kurt Sürüleri, Efsanevi Ak Geyik Olayı ve Köy At Yarışı Şöleni (`sim/wilds2.js`)
- [x] **Dalga 19**: Gezgin Ozanlar, Meyhane Söylenti Panosu ve Aşevi/Fırın Özel Tarifleri (`sim/folklore.js`)
- [x] **Dalga 20**: Dinamik Mevsim, Şenlik (7/8 Aksak), Tipi ve Tutulma/Hisar Prosedürel Müzik Motoru (`public/src/audio.js`)
- [x] **Dalga 21**: 6 Yeni Mevsim Nimeti (`BOONS`) ve Büyü-Doğa Komboları (`sim/arcanum.js`)
- [x] **Dalga 22**: İki Yeni Harita Biyomu — Kızıl Kanyon (`canyon`) ve Mercan Atolü (`atoll`) (`mapgen.js`)
- [x] **Dalga 23**: İşaret Kulesi (`beacon`, `BAR.heavy`) ve Gece Hücum Borusu (`sim/siege.js`)
- [x] **Dalga 24**: Faz II Bot Evrimi, Rehber İpuçları/Konuları, 6 Biyom Denge Taraması ve Codex Çakışma Finali
