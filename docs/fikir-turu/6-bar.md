# 6. Bottom bar

Counts and tables below were generated from the game's own data by a read-only script. I did not open the game, so nothing here about looks was checked on screen.

## 1. How the bar works today

| Fact | Source |
|---|---|
| 14 tabs, hand-written order in the page; "Köy" opens first | index.html:72, main.js:525 |
| Which tab a building goes to: hand-kept name lists. Anything forgotten falls into Köy | main.js:398-406 |
| Order **inside** a tab: simply the order buildings were written into `BUILDINGS`, later packs appended. Nobody chose it | main.js:508 |
| Number key = position in the open tab: 1-9, 0, ⇧1, ⇧2. Z / C step through tabs, wrapping | main.js:409, 524, 784-785 |
| Tabs have no direct key | main.js:762-787 |
| Taking a building in hand jumps to its tab | main.js:384 |
| Tab key changes the material of house, storage, archer, wall | main.js:773, data.js:405 |
| Locked = grey picture, cost still shown; the reason only on hover | main.js:539, 499-500, style.css:274 |
| 12 columns; more than 12 opens a second row and covers more map | style.css:370, gelistirme.md:116 (line 199 of the same file still says ten) |
| Beside the tabs: Yık X, Yükselt (no key), Öncelik F, Bekçiler ⇧B, spells Q E R | main.js:514-521 |
| Opening Şehir also draws ward names on the map | main.js:411 |
| The guide marks buttons by tab and item, and texts name tabs in words | guide.js:12-22 |
| No search, favourites, recents, or "take the same as this one" | searched main.js, none found |

**Hidden age.** A tech's real age is `max(0, tier - 2)` (lore.js:28). So Santral carries no `age` but cannot come before age 4. The hover text says only "Santral buluşu gerekli".

### Every tab and item, today's order

**1. Köy** (`town`), 9 buildings, 7 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Ev (`house`) | open from the start | 40 odun | data:234 |
| 2 | Depo (`storage`) | open from the start | 45 odun + 10 taş | data:252 |
| 3 | Tapınak (`shrine`) | open from the start | 30 odun + 30 taş | data:254 |
| 4 | Bilge Evi (`library`) | open from the start | 50 odun + 20 taş | data:256 |
| 5 | Pazar (`market`) | open from the start | 45 odun + 15 taş | data:260 |
| 6 | Şifahane (`infirmary`) | open from the start | 50 odun + 25 taş | data:262 |
| 7 | Köy Odası (`tavern`) | open from the start | 50 odun + 15 taş | data:304 |
| 8 | Okul (`school`) | Zanaat Çağı | 55 odun + 25 taş | data:306 |
| 9 | Gözlemevi (`observatory`) | Yıldız Haritası (tier 4, earliest age 2) | 60 odun + 35 kesme taş | data:359 |

**2. Şehir** (`city`), 12 buildings, 0 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Otel (`hotel`) | Hancılık (tier 3, earliest age 1) | 70 odun + 40 taş | citydata:73 |
| 2 | Cadde (`avenue`) | Asfalt (tier 6, earliest age 4) | 1 kesme taş + 1 kömür | citydata:77 |
| 3 | Temizlik Ocağı (`cleaner`) | Temizlik İşçileri (tier 3, earliest age 1) | 45 odun + 30 taş | citydata:79 |
| 4 | Belediye (`townhall`) | Köy Meclisi (tier 1, earliest age 0) | 70 odun + 60 taş | citydata:81 |
| 5 | Park (`park`) | Bahçe Düzeni (tier 2, earliest age 0) | 25 odun + 20 taş | citydata:83 |
| 6 | Tiyatro (`theatre`) | Sahne Sanatı (tier 3, earliest age 1) | 70 odun + 35 taş | citydata:85 |
| 7 | Tulumbacı Ocağı (`firehouse`) | Tulumbacılar (tier 3, earliest age 1) | 45 odun + 40 taş | citydata:87 |
| 8 | Su Kulesi (`watertower`) | Su Şebekesi (tier 3, earliest age 1) | 25 tahta + 45 taş | citydata:89 |
| 9 | Hamam (`bath`) | Hamam (tier 4, earliest age 2) | 55 taş + 15 tahta | citydata:91 |
| 0 | Sokak Lambası (`streetlamp`) | Havagazı (tier 4, earliest age 2) | 2 demir + 4 taş | citydata:93 |
| ⇧1 | Banka (`bank`) | Bankacılık (tier 4, earliest age 2) | 40 kesme taş + 20 tahta + 8 demir | citydata:95 |
| ⇧2 | Postane (`post`) | Posta (tier 4, earliest age 2) | 50 odun + 30 taş | citydata:97 |

**3. Modern** (`modern`), 12 buildings, 0 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Santral (`powerplant`) | Santral (tier 6, earliest age 4) | 70 kesme taş + 20 demir + 30 tahta + 15 bakır | moderndata:28 |
| 2 | Fabrika (`factory`) | Fabrika (tier 6, earliest age 4) | 50 kesme taş + 15 demir + 40 tahta + 10 çelik | moderndata:30 |
| 3 | Üniversite (`university`) | Üniversite (tier 6, earliest age 4) | 60 kesme taş + 60 tahta + 80 altın | moderndata:32 |
| 4 | Hastane (`hospital`) | Hastane (tier 6, earliest age 4) | 50 kesme taş + 35 tahta + 15 şifalı ot + 80 altın | moderndata:34 |
| 5 | Apartman (`apartment`) | Apartman (tier 6, earliest age 4) | 60 kesme taş + 20 demir + 60 altın | moderndata:36 |
| 6 | Karakol (`precinct`) | Emniyet Teşkilatı (tier 6, earliest age 4) | 35 kesme taş + 10 demir + 40 altın | moderndata:38 |
| 7 | Gazete (`newsroom`) | Gazete (tier 6, earliest age 4) | 40 tahta + 8 demir + 40 altın | moderndata:40 |
| 8 | Güneş Tarlası (`solar`) | Güneş Paneli (tier 7, earliest age 5) | 10 demir + 15 kesme taş + 10 bakır + 10 kuvars | moderndata:42 |
| 9 | Güneş Kulesi (`sunlamp`) | Yapay Güneş (tier 7, earliest age 5) | 40 kesme taş + 10 demir + 60 mana + 12 bakır | moderndata:44 |
| 0 | Sinema (`cinema`) | Sinema (tier 7, earliest age 5) | 40 kesme taş + 6 demir + 6 kumaş + 90 altın + 8 bakır | moderndata:50 |
| ⇧1 | Radyo Kulesi (`radio`) | Radyo (tier 7, earliest age 5) | 25 kesme taş + 10 demir + 90 altın + 15 bakır + 3 kuvars | moderndata:52 |
| ⇧2 | Gökdelen (`skyscraper`) | Çelik İskelet (tier 7, earliest age 5) | 120 kesme taş + 20 demir + 2 mücevher + 200 altın + 35 çelik | moderndata:54 |

**4. Ulaşım** (`way`), 5 buildings, 3 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Tünel Ağzı (`tunnel`) | open from the start | 25 odun + 40 taş | data:387 |
| 2 | Geçit (`passage`) | open from the start | 10 odun + 10 taş | data:389 |
| 3 | Durak (`stop`) | El Arabası (tier 2, earliest age 0) | 35 odun + 15 taş | data:391 |
| 4 | Yol (`road`) | open from the start | 1 taş | data:393 |
| 5 | Havaalanı (`airport`) | Havacılık (tier 7, earliest age 5) | 150 kesme taş + 30 demir + 150 altın + 35 çelik + 20 petrol | citydata:75 |

**5. Üretim** (`make`), 12 buildings, 10 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Tarla (`farm`) | open from the start | 25 odun | data:236 |
| 2 | Bahçe (`garden`) | open from the start | 30 odun | data:238 |
| 3 | Ağıl (`pen`) | open from the start | 45 odun + 15 tahıl | data:240 |
| 4 | Ahır (`stable`) | open from the start | 50 odun + 10 taş | data:242 |
| 5 | Bıçkıhane (`sawmill`) | open from the start | 45 odun + 5 taş | data:292 |
| 6 | Taş Atölyesi (`mason`) | open from the start | 45 odun + 15 taş | data:294 |
| 7 | Fırın (`bakery`) | open from the start | 45 odun + 10 taş | data:296 |
| 8 | Aşevi (`kitchen`) | open from the start | 50 odun + 15 taş | data:298 |
| 9 | Tütsühane (`smokehouse`) | open from the start | 45 odun + 15 taş | data:300 |
| 0 | Kurutma Sergisi (`dryer`) | open from the start | 30 odun | data:302 |
| ⇧1 | Sera (`greenhouse`) | Cam Sera (tier 4, earliest age 2) | 30 tahta + 15 kesme taş | data:355 |
| ⇧2 | Buhar Makinesi (`engine`) | Buhar Gücü (tier 5, earliest age 3) | 35 tahta + 45 kesme taş | data:357 |

**6. Mallar** (`goods`), 11 buildings, 5 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Maden (`mine`) | open from the start | 40 odun + 10 taş | data:270 |
| 2 | Kömürcü Ocağı (`charcoal`) | open from the start | 30 odun + 10 taş | data:272 |
| 3 | Dökümhane (`smelter`) | Zanaat Çağı | 40 odun + 45 taş | data:274 |
| 4 | Otacı Kulübesi (`herbalist`) | open from the start | 35 odun | data:276 |
| 5 | Arılık (`apiary`) | open from the start | 30 odun | data:278 |
| 6 | Dokuma Evi (`weaver`) | open from the start | 45 odun + 5 taş | data:280 |
| 7 | Soğuk Hava Deposu (`coldstore`) | Soğuk Zincir (tier 7, earliest age 5) | 30 kesme taş + 8 demir + 8 bakır | moderndata:48 |
| 8 | Açık Ocak (`openpit`) | Açık Ocak (tier 4, earliest age 2) | 60 odun + 40 taş + 10 demir | minedata:20 |
| 9 | Kuyu Ocağı (`shaft`) | Kuyu Madenciliği (tier 4, earliest age 2) | 40 tahta + 60 taş + 15 demir | minedata:22 |
| 0 | Petrol Kulesi (`derrick`) | Petrol (tier 5, earliest age 3) | 25 kesme taş + 25 demir + 20 tahta | minedata:24 |
| ⇧1 | Çelikhane (`steelworks`) | Çelikhane (tier 5, earliest age 3) | 50 kesme taş + 25 demir | minedata:26 |

**7. Makine** (`power`), 12 buildings, 0 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Güç Direği (`pole`) | Zanaat Çağı | 12 odun + 2 taş | data:363 |
| 2 | Yel Değirmeni (`windmill`) | Zanaat Çağı | 60 odun + 20 taş | data:365 |
| 3 | Kömür Kazanı (`boiler`) | Zanaat Çağı | 30 odun + 50 taş | data:367 |
| 4 | Volan (`flywheel`) | Demir Çağı | 15 tahta + 6 demir | data:369 |
| 5 | Mana Reaktörü (`reactor`) | Demir Çağı | 40 kesme taş + 12 demir + 40 mana | data:371 |
| 6 | Su Pompası (`pump`) | Zanaat Çağı | 25 odun + 20 taş | data:373 |
| 7 | Buharlı Testere (`autosaw`) | Zanaat Çağı | 50 odun + 25 taş | data:375 |
| 8 | Projektör (`floodlight`) | Zanaat Çağı | 20 odun + 15 taş | data:377 |
| 9 | Matkap (`drill`) | Demir Çağı | 20 tahta + 20 kesme taş + 8 demir | data:379 |
| 0 | Otomat (`automat`) | Demir Çağı | 25 tahta + 12 demir | data:381 |
| ⇧1 | Isı Merkezi (`heater`) | Demir Çağı | 20 kesme taş + 6 demir | data:383 |
| ⇧2 | Yıldırım Bobini (`coil`) | Demir Çağı | 20 kesme taş + 10 demir + 15 mana | data:385 |

**8. Eserler** (`wonder`), 5 buildings, 0 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Güneş Kulesi (`sunspire`) | Zanaat Çağı | 60 odun + 60 taş | data:282 |
| 2 | Ulu Hisar (`citadel`) | Zanaat Çağı | 60 odun + 60 taş | data:284 |
| 3 | Ulu Divan (`forum`) | Zanaat Çağı | 60 odun + 60 taş | data:286 |
| 4 | Hayat Ağacı (`lifetree`) | Zanaat Çağı | 60 odun + 60 taş | data:288 |
| 5 | Büyük Çark (`greatwheel`) | Zanaat Çağı | 60 odun + 60 taş | data:290 |

**9. Süs** (`deco`), 9 buildings, 9 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Anıt Taşı (`monument`) | open from the start | 40 taş | data:264 |
| 2 | Mezarlık (`graveyard`) | open from the start | 10 odun + 25 taş | data:266 |
| 3 | Çeşme (`well`) | open from the start | 30 taş | data:308 |
| 4 | Fener (`lantern`) | open from the start | 8 odun + 2 taş | data:310 |
| 5 | Papatya (`daisy`) | open from the start | 1 tahıl | data:312 |
| 6 | Lale (`tulip`) | open from the start | 1 tahıl | data:313 |
| 7 | Lavanta (`lavender`) | open from the start | 1 tahıl | data:314 |
| 8 | Gül (`rose`) | open from the start | 1 tahıl | data:315 |
| 9 | Ayçiçeği (`sunflower`) | open from the start | 1 tahıl | data:316 |

**10. Su** (`water`), 6 buildings, 4 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Köprü (`bridge`) | open from the start | 20 odun + 10 taş | data:244 |
| 2 | Sağlam Köprü (`deck`) | open from the start | 2 odun + 5 taş | data:246 |
| 3 | Baraj (`dam`) | Zanaat Çağı | 40 odun + 60 taş | data:248 |
| 4 | Su Değirmeni (`mill`) | Zanaat Çağı | 60 odun + 20 taş | data:250 |
| 5 | İskele (`dock`) | open from the start | 40 odun + 5 taş | data:258 |
| 6 | Kil Ocağı (`claypit`) | open from the start | 25 odun | data:268 |

**11. Savunma** (`war`), 7 buildings, 7 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Duvar (`wall`) | open from the start | 4 taş | data:317 |
| 2 | Sur (`rampart`) | open from the start | 3 kesme taş | data:319 |
| 3 | Kapı (`gate`) | open from the start | 8 odun + 4 taş | data:321 |
| 4 | Kışla (`barracks`) | open from the start | 45 odun + 25 taş | data:323 |
| 5 | Sancak (`banner`) | open from the start | 25 odun + 10 taş | data:339 |
| 6 | Hendek (`moat`) | open from the start | 4 odun | data:341 |
| 7 | Dikenli Tuzak (`trap`) | open from the start | 12 odun + 4 taş | data:345 |

**12. Kuleler** (`tower`), 11 buildings, 5 open on day 1

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Okçu Kulesi (`archer`) | open from the start | 30 odun + 12 taş | data:325 |
| 2 | Balista (`ballista`) | open from the start | 45 odun + 55 taş | data:327 |
| 3 | Mancınık (`catapult`) | open from the start | 35 tahta + 30 kesme taş | data:329 |
| 4 | Kızgın Kazan (`cauldron`) | open from the start | 20 odun + 30 taş | data:331 |
| 5 | Buz Kulesi (`frost`) | Zanaat Çağı | 35 taş + 20 mana | data:333 |
| 6 | Fırtına Kulesi (`spark`) | Demir Çağı | 30 taş + 20 kesme taş + 50 mana | data:335 |
| 7 | Gözcü Kulesi (`lookout`) | Zanaat Çağı | 40 odun + 15 taş | data:337 |
| 8 | Işık Kulesi (`light`) | open from the start | 20 odun + 20 taş + 10 mana | data:343 |
| 9 | Topçu Kulesi (`cannon`) | Barut (tier 4, earliest age 2) | 30 tahta + 40 kesme taş | data:353 |
| 0 | Balon Direği (`balloon`) | Uçan Balon (tier 5, earliest age 3) | 55 tahta + 15 kesme taş + 30 mana | data:361 |
| ⇧1 | Obüs (`howitzer`) | Uzun Menzil (tier 7, earliest age 5) | 50 kesme taş + 10 demir + 15 çelik + 10 kükürt | moderndata:46 |

**13. Hüner** (`craft`), 3 buildings, 3 open on day 1, plus 4 powers

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Mucit Atölyesi (`workshop`) | open from the start | 45 odun + 20 taş | data:347 |
| 2 | Büyücü Kulesi (`magetower`) | open from the start | 25 odun + 45 taş + 20 mana | data:349 |
| 3 | İcat (`device`) | open from the start | from the invention | data:351 |
| 4 | Kalkan (`shield`) | needs a mage (not a bar lock) | 22 mana | data.js |
| 5 | Taş bekçi (`golem`) | needs a mage (not a bar lock) | 30 mana | data.js |
| 6 | Işınlanma taşı (`portal`) | needs a mage (not a bar lock) | 40 mana | data.js |
| 7 | Kule büyüsü (`charm`) | needs a mage (not a bar lock) | 18 mana | data.js |

**14. Tanrı eli** (`god`), 0 buildings, 0 open on day 1, plus 7 powers

| Key | Item | Unlock | Cost | Source |
|---|---|---|---|---|
| 1 | Taşı (`carry`) | none on the bar | 5 inanç | data.js |
| 2 | Yağmur (`rain`) | none on the bar | 14 inanç | data.js |
| 3 | Kutsa (`bless`) | none on the bar | 10 inanç | data.js |
| 4 | Cezalandır (`smite`) | none on the bar | 16 inanç | data.js |
| 5 | Kaya yükselt (`raise`) | none on the bar | 18 inanç | data.js |
| 6 | Yeri düzle (`lower`) | none on the bar | 14 inanç | data.js |
| 7 | Kanal aç (`channel`) | none on the bar | 4 inanç | data.js |

Always visible beside the tabs: Yık (X), Yükselt, Öncelik (F), Bekçiler (⇧B), Yıldırım (Q, 14 mana), Şifa (E, 12 mana), Arındır (R, 18 mana).

## 2. What is out of order

1. **Tabs 2 and 3 are dead on day 1.** Şehir and Modern: 24 cards, none buildable. Makine (7) and Eserler (8) also: 0. Four of the first eight tabs are entirely locked.
2. **Food is tab 5, the first tower is tab 12.** The guide's first building is Tarla in Üretim; its next is Okçu Kulesi in Kuleler; then Ev in Köy. Three tab changes for the first three buildings (guide.js:12, 16, 17).
3. **53 of 114 cards are placeable at the very start**, with no hint which five matter. By day 5 it was 70 or 71 in all 10 measured games. (İcat is counted, though it also needs an invention.)
4. **What gets built first is scattered.** Balance bot, normal, small map: 6 valley games plus 4 island games. Median first day in the valley:

| Day | Buildings | Tab today |
|---|---|---|
| 1 | Tarla, Okçu Kulesi, Tapınak, Ev, Hendek | 5, 12, 1, 1, 11 |
| 2 | Bahçe, Kızgın Kazan | 5, 12 |
| 3 | Kışla, Sancak, Bilge Evi, Buz Kulesi, Gözcü Kulesi | 11, 11, 1, 12, 12 |
| 4 | Depo, Dikenli Tuzak | 1, 11 |
| 5 | Işık Kulesi, İskele, Mucit Atölyesi | 12, 10, 13 |
| 6 | Ağıl, Pazar, Köy Odası | 5, 1, 1 |

   Six different tabs in five days. On islands İskele comes on day 2. *Limit: the bot follows a script (test/bot.js:86-150), so this shows when things become affordable and useful to a scripted player, not what people do.*
5. **Unlocks are mixed inside tabs.** Şehir opens with Otel (tier 3) and Cadde (tier 6); Belediye, which everything there needs, is 4th. In Ulaşım, Yol is 4th behind two tunnel parts. Işık Kulesi, which wins the game, is 8th in Kuleler. In Mallar, Soğuk Hava Deposu (age 5) stands before Açık Ocak (age 2).
6. **One purpose, several homes.** Energy: Makine, Su (Su Değirmeni), Üretim (Buhar Makinesi), Modern (Santral). Digging: Su (Kil Ocağı), Mallar, Makine (Matkap). Crossing water: Su, not Ulaşım. Food keeping: Üretim and Mallar.
7. **Two different buildings share a name:** "Güneş Kulesi" is both the wonder (data.js:282) and the modern lamp (moderndata.js:44). The lamp's tech is already called "Yapay Güneş": use that name.

A day lasts 345 s (data.js:34), so the first hour at 1× is about 10 days. The bot reached age 1 on day 3 and age 2 on days 5-7. "First hour" therefore already includes ages 1 and 2 for a quick player; a person will usually be slower.

## 3. Structures compared

| | A. Same tabs, better order | B. One tab per age | C. By need, plus a fixed "El altı" shelf | D. One living row that changes with the moment |
|---|---|---|---|---|
| First view | Köy | Ocak Çağı: 53 cards in five rows | 12 cards, all buildable | about 10 cards chosen by the game |
| Tab changes for the first five guide buildings | 3 or 4 | 0 | **0** | 0 |
| Finding something later | Same mixed homes | "Which age was Buz Kulesi?" Defence spread over 5 tabs | Think of the need, look there | Search, or hope it is shown |
| Key memory | Breaks once | Breaks once | Breaks once, then never | **Breaks constantly** |
| Modern city | 14 crowded tabs | Good for new things, bad for daily ones | Shelf holds whatever this city uses | Too many candidates |
| New building arrives | Decide by hand | Automatic | Home by need, place by rule | Automatic |
| Work | S | S-M | M | L |

**Chosen: C.** Only C puts early needs first *and* keeps every key still while playing. A is its first step and useful alone. From B comes the sorting rule inside tabs. From D comes one thing: the bar may *point* at a card, never move it.

## 4. The chosen bar

```
[★ El altı][Yemek][Köy][Kuleler][Savunma][Kaynak][Atölye][Ulaşım][Süs ve Eser] | [Enerji][Şehir][Modern]    Güçler  Yık  Yükselt  Öncelik ...  Ara
 1        2       3       4        5       6      7       8       9     0       ⇧1    ⇧2
Tarla   Okçu     Ev    Tapınak  Bilge   Bahçe   Depo    Işık    Kışla  Duvar    Yol   Pazar
```

- **12 tabs, 9 shown at first.** Enerji appears at Zanaat Çağı; Şehir when Köy Meclisi can be researched and there are 10 villagers (est.); Modern one age before its first building. They sit at the right end, so their arrival moves nothing.
- **Güçler leaves the tabs.** The 4 magics and 7 divine powers are not buildings. They get one button beside Q E R that opens their row.
- **Mucit Atölyesi and İcat** go to Atölye, Büyücü Kulesi to Köy. The Hüner tab ends.

**1. El altı** is a shelf of 12 shortcuts, not a home. Every building still has exactly one home tab.

| Key | Starts as | Why there |
|---|---|---|
| 1 | Tarla | guide order (guide.js:12-22) |
| 2 | Okçu Kulesi | guide order |
| 3 | Ev | guide order |
| 4 | Tapınak | guide order |
| 5 | Bilge Evi | guide order |
| 6 | Bahçe | second food, day 2 |
| 7 | Depo | day 4 |
| 8 | Işık Kulesi | day 5; how the game is won |
| 9 | Kışla | day 3, but dearer |
| 0 | Duvar | used all game |
| ⇧1 | Yol | used all game |
| ⇧2 | Pazar; İskele on Kıyı and Adalar | day 6; day 2 on islands |

### Home tabs, complete order
"Earliest age" is a fact from the data; the order among equals is my judgement of need.

**2. Yemek** (12)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Tarla | 0 | Üretim 1 |
| 2 | Bahçe | 0 | Üretim 2 |
| 3 | İskele | 0 | Su 5 |
| 4 | Ağıl | 0 | Üretim 3 |
| 5 | Aşevi | 0 | Üretim 8 |
| 6 | Fırın | 0 | Üretim 7 |
| 7 | Tütsühane | 0 | Üretim 9 |
| 8 | Kurutma Sergisi | 0 | Üretim 0 |
| 9 | Arılık | 0 | Mallar 5 |
| 0 | Su Pompası | 1 | Makine 6 |
| ⇧1 | Sera | 2 + Cam Sera | Üretim ⇧1 |
| ⇧2 | Soğuk Hava Deposu | 5 + Soğuk Zincir | Mallar 7 |

**3. Köy** (12)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Ev | 0 | Köy 1 |
| 2 | Tapınak | 0 | Köy 3 |
| 3 | Bilge Evi | 0 | Köy 4 |
| 4 | Depo | 0 | Köy 2 |
| 5 | Pazar | 0 | Köy 5 |
| 6 | Köy Odası | 0 | Köy 7 |
| 7 | Şifahane | 0 | Köy 6 |
| 8 | Çeşme | 0 | Süs 3 |
| 9 | Mezarlık | 0 | Süs 2 |
| 0 | Büyücü Kulesi | 0 | Hüner 2 |
| ⇧1 | Okul | 1 | Köy 8 |
| ⇧2 | Gözlemevi | 2 + Yıldız Haritası | Köy 9 |

**4. Kuleler** (12)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Okçu Kulesi | 0 | Kuleler 1 |
| 2 | Işık Kulesi | 0 | Kuleler 8 |
| 3 | Kızgın Kazan | 0 | Kuleler 4 |
| 4 | Balista | 0 | Kuleler 2 |
| 5 | Mancınık | 0 | Kuleler 3 |
| 6 | Gözcü Kulesi | 1 | Kuleler 7 |
| 7 | Buz Kulesi | 1 | Kuleler 5 |
| 8 | Fırtına Kulesi | 2 | Kuleler 6 |
| 9 | Topçu Kulesi | 2 + Barut | Kuleler 9 |
| 0 | Yıldırım Bobini | 2 | Makine ⇧2 |
| ⇧1 | Balon Direği | 3 + Uçan Balon | Kuleler 0 |
| ⇧2 | Obüs | 5 + Uzun Menzil | Kuleler ⇧1 |

**5. Savunma** (8)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Duvar | 0 | Savunma 1 |
| 2 | Kapı | 0 | Savunma 3 |
| 3 | Kışla | 0 | Savunma 4 |
| 4 | Hendek | 0 | Savunma 6 |
| 5 | Dikenli Tuzak | 0 | Savunma 7 |
| 6 | Sancak | 0 | Savunma 5 |
| 7 | Sur | 0 | Savunma 2 |
| 8 | Projektör | 1 | Makine 8 |

**6. Kaynak** (8)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Kil Ocağı | 0 | Su 6 |
| 2 | Maden | 0 | Mallar 1 |
| 3 | Otacı Kulübesi | 0 | Mallar 4 |
| 4 | Buharlı Testere | 1 | Makine 7 |
| 5 | Matkap | 2 | Makine 9 |
| 6 | Açık Ocak | 2 + Açık Ocak | Mallar 8 |
| 7 | Kuyu Ocağı | 2 + Kuyu Madenciliği | Mallar 9 |
| 8 | Petrol Kulesi | 3 + Petrol | Mallar 0 |

**7. Atölye** (10)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Bıçkıhane | 0 | Üretim 5 |
| 2 | Taş Atölyesi | 0 | Üretim 6 |
| 3 | Dokuma Evi | 0 | Mallar 6 |
| 4 | Kömürcü Ocağı | 0 | Mallar 2 |
| 5 | Mucit Atölyesi | 0 | Hüner 1 |
| 6 | İcat | 0 | Hüner 3 |
| 7 | Dökümhane | 1 | Mallar 3 |
| 8 | Otomat | 2 | Makine 0 |
| 9 | Çelikhane | 3 + Çelikhane | Mallar ⇧1 |
| 0 | Fabrika | 4 + Fabrika | Modern 2 |

**8. Ulaşım** (9)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Yol | 0 | Ulaşım 4 |
| 2 | Geçit | 0 | Ulaşım 2 |
| 3 | Köprü | 0 | Su 1 |
| 4 | Sağlam Köprü | 0 | Su 2 |
| 5 | Tünel Ağzı | 0 | Ulaşım 1 |
| 6 | Ahır | 0 | Üretim 4 |
| 7 | Durak | 0 + El Arabası | Ulaşım 3 |
| 8 | Cadde | 4 + Asfalt | Şehir 2 |
| 9 | Havaalanı | 5 + Havacılık | Ulaşım 5 |

**9. Süs ve Eser** (12)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Fener | 0 | Süs 4 |
| 2 | Papatya | 0 | Süs 5 |
| 3 | Lale | 0 | Süs 6 |
| 4 | Lavanta | 0 | Süs 7 |
| 5 | Gül | 0 | Süs 8 |
| 6 | Ayçiçeği | 0 | Süs 9 |
| 7 | Anıt Taşı | 0 | Süs 1 |
| 8 | Güneş Kulesi | 1 | Eserler 1 |
| 9 | Ulu Hisar | 1 | Eserler 2 |
| 0 | Ulu Divan | 1 | Eserler 3 |
| ⇧1 | Hayat Ağacı | 1 | Eserler 4 |
| ⇧2 | Büyük Çark | 1 | Eserler 5 |

**10. Enerji** (11)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Yel Değirmeni | 1 | Makine 2 |
| 2 | Güç Direği | 1 | Makine 1 |
| 3 | Su Değirmeni | 1 | Su 4 |
| 4 | Kömür Kazanı | 1 | Makine 3 |
| 5 | Baraj | 1 | Su 3 |
| 6 | Volan | 2 | Makine 4 |
| 7 | Mana Reaktörü | 2 | Makine 5 |
| 8 | Isı Merkezi | 2 | Makine ⇧1 |
| 9 | Buhar Makinesi | 3 + Buhar Gücü | Üretim ⇧2 |
| 0 | Santral | 4 + Santral | Modern 1 |
| ⇧1 | Güneş Tarlası | 5 + Güneş Paneli | Modern 8 |

**11. Şehir** (11)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Belediye | 0 + Köy Meclisi | Şehir 4 |
| 2 | Park | 0 + Bahçe Düzeni | Şehir 5 |
| 3 | Temizlik Ocağı | 1 + Temizlik İşçileri | Şehir 3 |
| 4 | Tulumbacı Ocağı | 1 + Tulumbacılar | Şehir 7 |
| 5 | Otel | 1 + Hancılık | Şehir 1 |
| 6 | Tiyatro | 1 + Sahne Sanatı | Şehir 6 |
| 7 | Su Kulesi | 1 + Su Şebekesi | Şehir 8 |
| 8 | Hamam | 2 + Hamam | Şehir 9 |
| 9 | Sokak Lambası | 2 + Havagazı | Şehir 0 |
| 0 | Banka | 2 + Bankacılık | Şehir ⇧1 |
| ⇧1 | Postane | 2 + Posta | Şehir ⇧2 |

**12. Modern** (9)

| Key | Item | Earliest age | Today |
|---|---|---|---|
| 1 | Apartman | 4 + Apartman | Modern 5 |
| 2 | Hastane | 4 + Hastane | Modern 4 |
| 3 | Üniversite | 4 + Üniversite | Modern 3 |
| 4 | Karakol | 4 + Emniyet Teşkilatı | Modern 6 |
| 5 | Gazete | 4 + Gazete | Modern 7 |
| 6 | Sinema | 5 + Sinema | Modern 0 |
| 7 | Radyo Kulesi | 5 + Radyo | Modern ⇧1 |
| 8 | Güneş Kulesi | 5 + Yapay Güneş | Modern 9 |
| 9 | Gökdelen | 5 + Çelik İskelet | Modern ⇧2 |

All 114 buildings are placed once; no tab exceeds 12; the script confirmed that every tab runs from earliest to latest age.

**Güçler (button, 11):** 1 Taşı, 2 Kutsa, 3 Yağmur, 4 Yeri düzle, 5 Kanal aç, 6 Kaya yükselt, 7 Cezalandır | 8 Kalkan, 9 Kule büyüsü, 0 Taş bekçi, ⇧1 Işınlanma taşı. Divine first because it needs no building; magic needs a trained mage.

## 5. Rules

**Order for new buildings**
1. *Home:* what does the player lack when they want it? Hungry: Yemek. People and learning: Köy. Raw material: Kaynak. Turning one thing into another: Atölye. Energy: Enerji.
2. *Place:* earliest age = `max(age, tier - 2)`; the smaller stands further left. Among equals, the new one goes **last of its age group**, so only later cards shift.
3. *Full:* a 13th card means two cards become one stack, never a second row.
4. *Guard:* a test should fail if a building has no named home, a tab exceeds 12, or a tab is out of age order. Today a forgotten building silently lands in Köy.

**Nothing moves during a game.** Unlocking lights a card where it already stands. Keys change only when a new version of the game adds a building.

**Locked cards, three looks**
- *Next* (this age or the one after): grey picture, and the reason in the bottom line instead of the gains: "Zanaat Çağı" or "Barut". Click: [Buluşu sıraya ekle], or the age page.
- *Far* (two or more ages ahead): folded into one narrow closed card at the row's end: "+3 ileride". Click opens it. Being the latest, they are always last, so no key moves.
- *Just opened:* a warm rim until first hovered, and a dot on the tab.

**Upgrades replacing older buildings.** No automatic replacement: Ev is 2x2 and Apartman 3x3, prices and needs differ, and a player may want either. The replacement happens on the shelf, by choice: "Apartman açıldı. El altında Ev'in yerine (3) dursun mu?" In the home tab the older card carries a small "↑ Apartman".

**Shelf rules.** Right-click a card: "El altına al", then pick the slot. Never fills or reorders itself. Stored with the village. An old save without a shelf keeps keys 1-5 and gets the seven other types it has built most.

**Keys**
- 1-0, ⇧1, ⇧2 as today; Z / C as today.
- The key left of 1 always returns to El altı.
- Alt+1 to Alt+0 open the first ten tabs directly, C steps on from there. Alt is ignored by the game today (main.js:763). *Browser conflicts not tested.*
- V over a building takes the same type in hand, with its material.
- **Taking something from the shelf must not jump to its home tab**, as main.js:384 would do now; otherwise the next number means something else.

## 6. Two players

**First hour:** El altı open. 1 Tarla, 2 kule, 3 ev, following the guide without one tab change. When houses fill up, a small dot sits on Ev. Nine tabs, and only cards from this age and the next.

**Modern city:** the owner's shelf might read Cadde, Sokak Lambası, Apartman, Park, Durak, Güç Direği, Obüs... Twelve tabs open, no folded cards left. For rare things they press K and type "moral": Köy Odası, Anıt Taşı, Tiyatro, Sinema.

## 7. Where the other topics sit

- **Mine layer:** the bar belongs to the layer you are looking at. Going down swaps the whole row for one small underground set without tabs; coming up brings back your old tab. With the mine designer's cross-section: 1 Galeri, 2 Topuk (leave a pillar), 3 Ocak ambarı, 4 Ray, then what they add. A narrower bar also leaves more of the section visible. Above ground, Maden, Açık Ocak and Kuyu Ocağı stay in Kaynak.
- **Villager proposals:** no tab and no window. The outline on the map is the place to answer. The bar only shows the proposer's **face** on the matching card (Köprü, Geçit, Yol). Clicking the face goes to the outline; clicking the card builds as usual.
- **Tools:** tools are not placed, so they are not cards. The Demirci is: Atölye, among the day-one buildings, which makes that tab 11. If Alet Rafı is its own building it takes the 12th place. A card may show a small pick when work there wants tools the village lacks.
- **Inventions:** finished tech [Kur] takes the building in hand *and* opens its home tab, so the player learns where it lives. İcat stays one card with its existing picker.

## 8. Ideas, ranked

Format: name | sees and does | decision or story | builds on | depends on | size | biggest risk | smallest version

1. **Tabs by need, cards by age** | Food second, towers fourth, city and modern last; first card is always the first need | Think "I am hungry", not "which list" | index.html:72, main.js:398-406 | nothing | S | Old key habits break once: show a one-time "eski yeri / yeni yeri" note | The new order alone, texts in guide.js updated
2. **El altı** | A shelf of 12 favourites, starting as the first-day set | What is this village about? Swapping Tarla for Apartman is the moment it became a city | main.js:409-435 | 1 | M | Same card in two places; the code finds cards by first match (main.js:458, guide.js:4) | Fixed first-day shelf, not yet editable
3. **Locked cards that speak** | The reason on the card, a click queues the tech, far things folded | Do I go for Barut or for Buz Kulesi next? | `techGate` lore.js:52, `techBlock` lore.js:27 | inventions UI | S-M | Folding hides the dream: keep "+3 ileride" and its pictures one click away | Reason text only
4. **The bar points** | A dot on the card that would solve the present trouble: homes full: Ev; sick: Şifahane; a proposal: a face | Answer now or save for the wall? Less popup text | 42 situations are already detected, 21 of them with the building that solves them (`TIPS`, guide.js:26-69) | villager initiative | S | Nagging: at most two dots, gone when the cause is gone | Three troubles: housing, storage, food
5. **Aynısından (V)** | Point at a building, press V, build another like it | "Another one of those", without knowing its tab | `setTool`, `chosen` | nothing | S | None serious | As described
6. **Ask by need (K)** | Type "moral", "demir", "balık"; cards that give it light up in their homes | Shows alternatives: iron from a mine, or from trade? | gains already written in words (gains.js:4-) | nothing | M | Turkish letters: "i/İ/ı" must match loosely | Search over names and gains
7. **Bar of the layer** | Underground, the row becomes mining tools | You are somewhere else, with other hands | main.js:410 | mine layer | S once it exists | Pressing 1 for Tarla while below: hence the visibly different row | Two tools: Galeri, Topuk
8. **One card for flowers** | Five flower cards become one with a picker | Room for paths, benches, signs | `#mats` picker, main.js:440 | nothing | S | One more click per flower | As described

**Order I would build:** 1, 3 (text only), 5, 2, 4, 8, 6. 7 comes with the mine.

## 9. Rejected

- **Sort by most used:** cards move while you play. The worst thing for number keys.
- **Hiding cards until needed (wildcard's version):** cards would appear in the middle and shift keys, and nobody could dream ahead. Shelf plus folding gives the calm without that.
- **One card per role everywhere (about 20 fewer cards):** right for flowers. Not for Duvar/Sur, Köprü/Sağlam Köprü or Fener/Projektör: they do different jobs and are chosen between, and hiding that choice removes a decision.
- **Automatic "recently built" row:** moves constantly; V does the job by pointing.
- **Bar changes itself at night:** hands are busiest then. Q E R and Güçler stay put instead.
- **Icon-only tabs:** saves width, but 12 unlabelled pictures must be learned.
- **A user-made tab editor:** the shelf is enough.
- **A "Fikirler" or "Aletler" tab:** they are not things you place.

## 10. Open for the owner

1. Is one break in key habits acceptable for a lasting order?
2. Should far-off buildings be folded, or does he enjoy seeing the whole future?
3. "El altı" as the name? Alternatives: Sık kullanılan, Kemer.

## Not checked
How it looks on screen, tab width in narrow windows, Alt+number in each browser, whether players read a dot, real players' build order. The "10 villagers" threshold is a guess.
