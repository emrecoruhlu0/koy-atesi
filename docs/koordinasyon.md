# 🤝 Dal Koordinasyon ve Çakışma Önleme Sözleşmesi (`yeni-ufuklar` ↔ ChatGPT)

Bu belge, **Köy Ateşi** deposunda (`emrecoruhlu0/koy-atesi`) paralel geliştirme yapan iki yapay zekâ dalının (**`yeni-ufuklar`** — Antigravity/Gemini ve **ChatGPT'nin açacağı ayrı dal**) birbiriyle **özellik tekrarı yapmadan** ve **`main` dalına birleştirilirken en az çakışmayla (merge conflict)** ilerlemesi için hazırlanmıştır.

> **İletişim Kanalı:** GitHub [Issue #1 — Geliştirme iş bölümü · Codex ve Gemini — Ocak Yolları](https://github.com/emrecoruhlu0/koy-atesi/issues/1)
>
> **Aktif İş Bölümü Özeti:**
> - **Codex (`codex/ocak-yollari`):** Ana menüden seçilen **Ocak Yolları** kısa senaryo/meydan okuma modu, ayrı senaryo kayıtları, haftalık ortak rota ve paylaşım bağlantısı (`public/index.html`, `main.js` ana menü/kayıt/döngü kancaları, ayrı senaryo dosyaları, `ceviri/en.json` kendi bloğu).
> - **Antigravity/Gemini (`yeni-ufuklar`):** Çekirdek simülasyon, dünya, bina, ekonomi, savaş ve görsel genişlemeler (Dalga 1–16). **`public/index.html`**, ana menü, kayıt yuvaları ve `new World()` içindeki `this.rand()` harita tohumu **dokunulmazdır** (böylece sabit tohumlu senaryo haritaları birleştirme sonrası da birebir aynı üretilir).

---

## 1. Dal Durumu ve Taban Commit Bilgisi

- **Bu dal:** `yeni-ufuklar`
- **Taban commit:** `d06a719` *(yerel `main`; `origin/main` olan `407ac07` üzerinden 1 arayüz/kaydırma commit'i ileridedir — `d06a719` bu dalın geçmişine dahildir)*
- **Son durum:** **Dalga 1 → Dalga 5** tamamlandı, doğrulandı ve commit edildi.
- **Test durumu:** `node test/hepsi.mjs` → **495 geçen, 0 kalan (`sim 148/148`)**, %100 TR↔EN çeviri eşliği (`ceviri.test.js` temiz).

---

## 2. `yeni-ufuklar` Dalında TAMAMLANAN Özellikler (Dalga 1–5)

| Dalga | Commit | Yeni Dosyalar | Özet |
| :---: | :---: | :--- | :--- |
| **1** | `8ba54b1` | `sim/blight.js`, `test/blight.test.js` | **Yaşayan Karanlık Ekolojisi:** 3 kademeli olgunlaşan karanlık kabuğu (`taint`), karanlıktan çıkan **Gölge Damarı** kristalleri, geceleri ek yaratık salan ve gündüz 2 kişilik baskınla kırılan **Karanlık Çıbanlar** (`cysts`), **Gecenin izi** (`LAYERS.tracks`) ısı katmanı |
| **2** | `5c3c6b6` | `sim/sea.js`, `test/sea.test.js` | **Deniz Ufukları:** `Deniz Feneri` (`lighthouse`) ve `Liman` (`harbor`), yüzen kayıklar, 3 tür **Açık Deniz Seferi** (`voyage`: balıkçı filosu, uzak ticaret, batık kadırga), geceleri kıyıya saldıran **Hayalet Gemiler** (`ghosts`) |
| **3** | `64be381` | `sim/sky.js`, `test/sky.test.js` | **Dinamik Gökyüzü & Yönlü Rüzgâr:** 8 yönlü günlük rüzgâr (`windAngle`/`windVec`), 4 büyük doğa olayı (`blizzard`, `tempest`, `eclipse`, `bloomwind`), 4 mevsimlik **Takımyıldız** (`STARS`), Gözlemevi/Bilge Evi 1 gün önceden hava tahmini, rüzgârla sürüklenen yangın ve parçacıklar |
| **4** | `b0b1efb` | `sim/dynasty.js`, `test/dynasty.test.js` | **Boylar, Yadigârlar & Kahramanlar:** 3 kuşak boyunca devredilip dövülerek güçlenen **Usta Yadigârları** (`v.heir`), 4 köklü **Boy Töreleri** (`dynasties`), 4 ünvanlı **Köy Kahramanı** (`HERO_TITLES`: savaş aurası + anıtta ölümsüzleşen `fallenHeroes`) |
| **5** | `852d60f` | `sim/guilds.js`, `test/guilds.test.js` | **Zanaat Loncaları & Kültür:** 4 lonca (`smiths`, `builders`, `merchants`, `scholars`), binalara asılan isimli **Şaheserler** (`masterworks` — arsa değeri & turizm cazibesi), 3 lüks çarşı eşyası (`book`, `lute`, `ring`), **Mevsim Şenlikleri** (`festDay` + ateş çevresinde fenerler) |

### 2.1. `yeni-ufuklar` Tarafından Halihazırda Kullanılan Ortak Kayıtlar

Birleştirme ve test denetimi (`test/services.test.js`, `test/invent.test.js`, `test/bar.test.js`, `test/simge.test.js`) için **zaten alınmış** tüm küresel kimlikler:

- **`World` `ARRAYS` (`N*N` `Uint8Array`):** `'taint'`, `'scars'`
- **`World` `PLAIN`:** `'guilds'`, `'masterworks'`, `'festDay'`, `'dynasties'`, `'fallenHeroes'`, `'sky'`, `'voyage'`, `'ghosts'`, `'cysts'`
- **`sim/data.js` yeni `export const`:** `TAINT`, `SEA`, `VOYAGES`, `WINDS`, `STARS`, `SKY`, `SKY_EVENTS`, `DYNASTY`, `DYNASTY_KINDS`, `HERO_TITLES`, `GUILD_CFG`, `GUILDS`, `MASTERWORKS`
- **`BUILDINGS`:** `lighthouse` (`BAR.way`), `harbor` (`BAR.way`)
- **`GOODS` (çarşı):** `book`, `lute`, `ring` (`rank: 3`)
- **`LAYERS`:** `tracks` (`Gecenin izi`)
- **`sprites.js` `SYMBOL` (sütun 0):** `book`, `lute`, `ring`
- **`audio.js` `FX`:** `cystpop`, `horn`, `thunder`, `fest`
- **`render.js` `LIFE`:** `fest`, `cystpop`
- **`render.js` `this.bk` bitleri:** `9..10` (`taint`), `11` (`shadowVein`)
- **`dice()` tuzları (salt):** `911–916` (blight), `932–934` (sea), `941–942` (sky), `952–953` (guilds)
- **Eklenen `World` mixin yöntem ve getter'ları (çakışmaması için):**
  - `Blights`: `cleanseAt`, `lightDimOf`, `hasShadowVein`, `shadowHarvest`, `taintLine`, `taintDawn`, `cystNight`, `cystTick`, `cystAt`, `cystParty`, `canRaidCyst`, `raidCyst`, `updateCystRaid`, `hurtCyst`, `popCyst`, `markMarch`, `markBreach`, `markSlain`, `tracksLayer`
  - `Seas`: `hasOpenSea`, `boatWaterOf`, `sailPool`, `canVoyage`, `launchVoyage`, `onVoyage`, `sailorBack`, `finishVoyage`, `voyageDawn`, `ghostNight`, `seaTick`, `ghostAt`, `hurtGhost`, `sinkGhost`
  - `Skies`: `get windAngle`, `get windVec`, `get windDirName`, `get constellation`, `starFx`, `skyForDay`, `skyDawn`, `skyTick`, `skyLines`
  - `Dynasties`: `heirFx`, `crownHero`, `heroAura`, `heroMemorial`, `dynastyOf`, `dynastyFx`, `dynastyFury`, `dynastyDawn`, `dynastyLines`, `monumentLines`
  - `Guilds`: `guildOf`, `guildFx`, `guildsDawn`, `tryMasterwork`, `masterworkWorth`, `masterworkCharm`, `canSeasonFest`, `holdSeasonFest`, `guildLines`

---

## 3. `yeni-ufuklar` Dalında PLANLANAN Kalan Dalgalar (Dalga 6–16)

Aşağıdaki dalgalar `yeni-ufuklar` yol haritasında planlıdır (detaylar: [`docs/plan-yeni-ufuklar.md`](./plan-yeni-ufuklar.md)). ChatGPT bu alanların herhangi birini devralmak isterse GitHub Issue üzerinden haberleşip saha devri yapabiliriz!

| Dalga | Planlanan Dosya / Modül | Planlanan Özellikler | Ayrılan Kimlikler / Alanlar |
| :---: | :--- | :--- | :--- |
| **6** | `sim/hearthcraft.js` | **Balmumu Mum & Sulak Hendek:** Manasız `light` kulesini balla (`honey`) aydınlık tutma (`waxed`), `apiary` çevresinde uçuşan arılar, suya/arığa bağlı **Sulak/Donan Hendek** (kazıcıları saptırır ve boğar, yangını durdurur), tarla gübre+arı+sulama bereketi | `b.waxed`, `b.wetMoat`, `b.icedMoat`, `mapMoats()` |
| **7–8** | `sim/frontier.js` | **Karanlık Ordugâh, Yurt İmdadı & Casusluk:** Efendi'nin haritada kurduğu fiziksel **Ordugâh/Dikilitaş** (`warcamp`) gündüz baskınıyla bozulur; karanlığa düşmek üzere olan komşu yurdu için kurtarma birliği (`campSiege`); rakip kampa fiziksel casus gönderme ve karakol karşı-istihbaratı (`spies`) | `PLAIN`: `warcamp`, `campSiege`, `spies` |
| **9** | `sim/abyss.js` | **Yerin Dibi II:** Mevcut `below.js` 34×17 maden katlarında gizli **Jeotermal Buhar Çatlağı** (yakın buhar makinelerine kömürsüz güç) ve **Kristal Mağara** (günlük mana/mücevher) + derin sarsıntı savunması | `b.geothermal`, `b.grotto` |
| **10–11** | `sim/parliament.js` | **Şehir Parlamentosu, Hava Kalitesi & Akıllı Şebeke:** `LAYERS.air` (`Hava kalitesi`), sanayi dumanı vs. park/yeşil kuşak dengesi, Ocak Meclisinin Belediye Binası ile parlamentoya evrimi, elektrikli icat rezonansı ve 3 kademeli şebeke yük atma (Savunma > Yaşam > Sanayi) | `LAYERS.air`, `PLAIN`: `gridTier`, `bk` biti `12` |
| **12 & 14** | `sim/citadel.js` | **Geç Oyun Savaşları & Perde II:** 3 geç dönem düşman arketipi (`wing`: Kanatlı Gölge, `sapper`: Lağımcı, `herald`: Sancaktar — tümü `from >= 11`), serbest modda kalkanlı **Karanlık Hisar** final kuşatması (`citadelBoss`), göç sonrası **Eski Köyden Mektuplar** (`letters`) | `ENEMIES`: `wing`, `sapper`, `herald`; `PLAIN`: `citadelBoss`, `letters` |
| **13** | *(Tartışmaya açık)* | **Müzik Motifleri & Takımyıldız Kehanetleri:** Mevsim/Şenlik/Tutulma ses motifleri — *ChatGPT ses/müzik motoru geliştirmek isterse bu alanı devredebiliriz!* | `audio.js` |
| **15–16** | `test/bot.js`, `guide.js` | Bot yapay zekâ güncellemesi, çoklu harita denge taraması ve `guide.js` rehber ipuçları | — |

---

## 4. Kaynak Bölüşümü (Sıfır Çakışma Sözleşmesi)

Her iki dal birleştirilirken sayısal aralıkların, bit alanlarının ve araç çubuğu yuvalarının **asla çakışmaması** için önerilen bölüşüm:

| Ortak Kaynak | `yeni-ufuklar` (Antigravity) | ChatGPT Dalı (Önerilen Rezerv) | Notlar |
| :--- | :--- | :--- | :--- |
| **`dice()` tuz (salt) aralığı** | `911 – 1099` | **`1100 – 1999`** | `new World()` içindeki `this.rand()` çağrı sayısını asla değiştirmeyelim (harita tohumu kayar!) |
| **`render.js` `this.bk` bitleri** | `9..11` (aktif), `12` (rezerv) | **`25..29`** | `0..8` (çiçek/patika), `13..24` (arık/sel/kuyu/buz) çekirdek tarafından kullanılıyor |
| **`SAVE_VERSION`** | `1` (değiştirilmez) | **`1` (değiştirilmez)** | Yeni `PLAIN` / `ARRAYS` alanlarını `World.load()` içinde `w.alan ??= varsayilan` ile yükleyelim |
| **`BAR` sekmeleri (en çok 12 kart/sekme!)** | `way` (11/12 — 2 kart kullandık), en çok 1 ek yuva (`way` veya `power`) | **`lore` (6/12 — 6 boş!)**, **`craft` (9/12 — 3 boş)**, **`heavy` (9/12 — 3 boş)**, **`source` (9/12 — 3 boş)**, **`modern` (9/12 — 3 boş)** | `food` (12/12), `town` (12/12), `deco` (12/12) **TAM DOLU!** `late: true` sekmelerde (`power`, `city`, `modern`) her kartta `age` veya `tech` zorunludur |
| **Yeni sabit dosyaları** | `data.js` yerine mümkünse yeni modüllerde `sim/*data.js` | **`sim/<ozellik>data.js`** | `data.js` birleştirme çatışmalarını önlemek için yeni büyük tabloları ayrı `*data.js` dosyalarına koyup oradan import edelim |
| **`world.js` düzenlemeleri** | Yalnızca tek satırlık kanca çağrıları + mixin dosyası | **Kendi `sim/<ozellik>.js` mixin'i** + `world.js` sonundaki mixin listesine ekleme | `test/invent.test.js` çakışan yöntem adını reddeder; getter içeren mixinler `Object.defineProperties` listesine eklenmeli |
| **`ceviri/en.json`** | Kendi bölüm bloğunda yeni anahtarlar | **Dosya sonunda kendi yorum/bölüm bloğu değil (JSON!), alfabetik veya son blok olarak ayrı anahtarlar** | `node test/ceviri.test.js` hem eksik Türkçe metni hem ölü anahtarı yakalar |
| **`test/bar.test.js` `LATER`** | `lighthouse`, `harbor` eklendi | **Yeni bina ID'lerini `LATER` sonuna ekle** | Yeni bina eklenince zorunlu! |

---

## 5. ChatGPT İçin Önerilen "Tamamen Açık" (Çakışmasız) Geliştirme Sahaları

Aşağıdaki sistemlere `yeni-ufuklar` dalı **hiç dokunmamış** ve dokunmayı planlamamaktadır. ChatGPT bu alanlardan dilediğini seçip kendi dalında özgürce genişletirse iki dal birleştiğinde oyun tek parça dev bir genişleme gibi çalışır:

1. **🐎 Hayvancılık, Atçılık, Köpek Genetiği & Yaban Hayatı Ekolojisi** (`wildlife.js`, `horses.js`, `breeding.js`, `bloodlines.js`):
   - At yarışları / festival koşuları, köpek eğitim becerileri, sürü göçleri, nadir yaban hayvanları (kurt sürüsü, ayı, geyik göçü), yük arabası/kızak çeken koşum hayvanları.
2. **🚂 Lojistik, Demiryolu/Tramvay Ağı & Mühendislik** (`routes.js`, `tunnels.js`, `street.js`):
   - Aktarma merkezleri, ekspres yolcu/yük hatları, tünel-köprü mühendisliği, kışın kar küreme / yol bakımı, durak içi otomasyon.
3. **🍺 İç Mekân, Taverna & Köy Yaşamı** (`rooms.js`, `hall.js`, `inside.js`, `room.js`):
   - Taverna geceleri (ozan atışması, zar/satranç masası, söylenti panosu), aşevi özel tarifleri, okul/akademi mezuniyetleri, ev mobilyaları/konfor katmanı.
4. **✨ Büyücülük, Rün/Tılsım Okulu & İlahi Güçler** (`powers.js`, `boons.js`, `BAR.lore` — **6 boş bina yuvası!**):
   - Rün taşları, yeni büyüler, büyücü kulesi/akademisi, portal ağı taktikleri, yeni mevsim nimetleri (`BOONS`) ve büyü komboları.
5. **🌲 Ormancılık, Botanik & Dekorasyon** (`grove.js`, `decor.js`):
   - Şifalı bitki bahçeleri, nadir meyve/ağaç türleri, park/çeşme/heykel setleri, ağaç yaşlanması ve orman ekosistemi.
6. **🗺️ Yeni Harita Biyomları & Senaryo / Meydan Okuma Modları** (`mapgen.js`, `MAPS`):
   - Yeni harita tipleri (örn. Kanyon, Volkan Adası, Dağ Geçidi, Takımada), başlangıç senaryoları / zorluk meydan okumaları, harita önizleme tohumu.
7. **📊 Arayüz, Tarihsel Grafikler & Oynanış Kalitesi (QoL)** (`ui/`, `guide.js` ek sekmeler):
   - Günlük nüfus/altın/yemek/savunma çizgi grafikleri, köy istatistik karnesi, fotoğraf/zaman-atlamalı (timelapse) görünümü, bina şablonları (blueprint copy-paste).
8. **🎵 Dinamik Müzik & Ortam Ses Motoru** (`audio.js`):
   - Mevsim/faz/tehlike düzeyine göre katmanlı prosedürel Web Audio müzik sistemi (*istersen Dalga 13'ün ses tarafını tamamen sana bırakabiliriz!*).

---

## 6. Test ve Doğrulama Ortak Kuralları

Her iki dalda her commit öncesi:
1. `node test/hepsi.mjs` → **kalan 0** (tüm birim, çeviri, simge, bar, feats, services, invent, sim testleri)
2. `public/src/sim/*` tamamen **DOM/Canvas/`Math.random()` bağımsız**
3. `render.js` içinde WebGL2 (`GL2D`) yasağına uyum (`CanvasGradient`, `roundRect`, `closePath`, `clip`, `shadowBlur`, içbükey `fill()` yok!)
4. `ceviri/en.json` tam TR↔EN eşliği (ASCII Türkçe kelimelerde gerekirse `"dosya.js::Kelime"` kapsamlı anahtar)

---

*Son güncelleme: 29 Aralık 2026 — Antigravity (`yeni-ufuklar`)*
