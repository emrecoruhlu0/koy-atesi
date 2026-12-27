# 6. Bar, round 3: a whole game, the late city, the returning player

Concept only. **M** = measured, **A** = arithmetic, **G** = guess. Code paths are under `public/src/`.

## 1. Verdict

- **Drop the El altı shelf.** Tools (`4-round2.md:46`) and the sceptic were right to doubt it.
- **Moving my round 2 tabs into a better order saves almost no clicks** (1-2%). It answers the wish about order, nothing more.
- **Regrouping by moment of use** does save clicks, and it also solves the 12-card limit without duplicates.
- **V ("same building again")** saves far more than any layout.

So the offer is: regrouped tabs in need order + V. No shelf, no "Temel" tab, no self-filling favourites.

## 2. The test

**Data (M).** The build order was recorded from the project's own bots: 10 early games (valley, islands), 5 long city runs (days 21-32), and 8 more early games on highland and coast, run as a check. A run of the same building counts as one pick.

**Tab changes (M on the build orders, computed per layout).** Lower is better.

| Layout | Early, 10 games, 892 picks | Check, 8 games, 713 picks | City, 5 runs, 931 picks |
|---|---|---|---|
| Today | 524 | 422 | 557 |
| Round 2 tabs, ordered only | 515 (-2%) | 417 (-1%) | 546 (-2%) |
| Round 2 tabs + fixed shelf | 456 (-13%) | 371 (-12%) | 498 (-11%) |
| "Temel" as the only home of 12 starters | 485 (-7%) | 412 (-2%) | 524 (-6%) |
| **Regrouped tabs, no shelf** | 408 (-22%) | **359 (-15%)** | 510 (-8%) |
| Regrouped tabs + shelf | 364 (-31%) | 308 (-27%) | 456 (-18%) |
| Today + V | 202 (-61%) | 165 (-61%) | 203 (-64%) |
| **Regrouped + V** | 206 (-61%) | **163 (-61%)** | 218 (-61%) |
| Regrouped + shelf + V | 180 (-66%) | 144 (-66%) | 208 (-63%) |

The regrouped tabs were designed after I had seen the first column, so trust the middle column for early play, not -22%.

**Clicks.** Each pick also costs one card click in every layout, so total bar clicks fall less. In the check games: today 1135, ordered only 1130, shelf 1084, regrouped 1072 (A). Map clicks are the same everywhere.

**What the shelf still buys, honestly**
- By tab changes alone the shelf helps on top of any layout. With V present, the extra gain is about 2 changes per game, in early and city runs alike (A).
- Nearly all of that is in days 1-3 of the check games: 69 against 42 changes over 8 games, about 3 per game.
- Its price is a second place and a second key for 12 buildings, plus one more tab. Not worth 2-3 clicks a game.
- A shelf that follows the player's habits needed 115-146 card swaps to save 17-32 more changes. It costs more than it gives.

**Limits**
- The bot builds one thing at a time and repeats Okçu and Işık heavily (406 of 892 early picks). People batch. If all of a day's work in one tab is done together, layouts differ by only 1-7% from today in the check games.
- V's count assumes an earlier copy is on screen to point at, and it counts the V press as no tab change. It is still a key press.
- With V, regrouping no longer reduces tab changes, and in cities it is slightly worse than today's tabs + V (218 against 203). Regrouping is justified by readability and the 12-card limit; V by speed.
- These early games contain no player who builds mines, flowers or walls for looks.

## 3. The bar, final

Day one shows nine tabs. The three after the double line appear later, at the right end, so nothing already learned moves.

| # | Tab | Cards, left to right | Count |
|---|---|---|---|
| 1 | **Yemek** | Tarla, Bahçe, İskele, Ağıl, Aşevi, Fırın, Tütsühane, Kurutma, Arılık, Pompa, Sera | 11 |
| 2 | **Köy** | Ev, Depo, Pazar, Köy Odası, Şifahane, Çeşme, Mezarlık, Okul, Soğuk Hava Deposu | 9 |
| 3 | **Savunma** | Okçu, Işık, Duvar, Kapı, Kışla, Hendek, Tuzak, Kazan, Sancak, Gözcü, Sur | 11 |
| 4 | **Bilgi** | Tapınak, Bilge Evi, Mucit Atölyesi, İcat, Büyücü Kulesi, Gözlemevi | 6 |
| 5 | **Atölye** | Bıçkıhane, Taş Atölyesi, Dokuma, Kömürcü, Dökümhane, Demirci (new), Otomat, Çelikhane, Fabrika | 9 |
| 6 | **Ağır silah** | Balista, Mancınık, Buz, Fırtına, Projektör, Topçu, Bobin, Balon, Obüs | 9 |
| 7 | **Kaynak** | Kil Ocağı, Maden, Otacı, Buharlı Testere, Matkap, Açık Ocak, Kuyu Ocağı, Petrol | 8 |
| 8 | **Ulaşım** | Yol, Geçit, Köprü, Sağlam Köprü, Tünel, Ahır, Durak, Cadde, Havaalanı | 9 |
| 9 | **Süs ve Eser** | Fener, Çiçek (5 in one card), Anıt, five wonders | 8 |
| | ‖ | | |
| 10 | **Enerji** | as in round 2 | 11 |
| 11 | **Şehir** | as in round 2 | 11 |
| 12 | **Modern** | as in round 2 | 9 |

**The three full tabs are solved.** Yemek 12 → 11, Köy 12 → 9, Kuleler 12 → split. All 114 of today's buildings have exactly one place (checked by script). Every tab has at least one free slot, so future buildings fit.

**Why this grouping**
- First night = Okçu + Işık + Hendek + Kazan. Today that is two tabs; here it is one.
- Bilgi holds the buildings that make inanç, knowledge, inventions and magic: everything that opens something new.
- First use, median day (M): Yemek 1.0, Savunma 1.0, Köy 1.2, Bilgi 1.2 early and 1.6 in cities. Those four are the four on the left. In city runs Atölye is used from day 1.0, Enerji 3.4, Ağır silah 4.4, Kaynak 6.3, Ulaşım 7.0, Şehir 10.3, Modern 15.3.
- **Weak spot:** Enerji comes before Ulaşım in city runs but sits to its right. I keep it there because a tab inserted in the middle would shift learned places.

## 4. A returning player's first evening

- **Keys (M):** only 13 of 114 buildings keep the same number. Weighted by what is really built, 46% of early picks and 36% of city picks keep it.
- **What stays:** Tarla 1, Ev 1, Depo 2, Okçu 1, Duvar's tab, Hendek 6, Tuzak 7.
- **What bites:** Işık was Kuleler 8, now Savunma 2. Kışla 4 → 5. Kazan was Kuleler 4, now Savunma 8. Savunma 1 was Duvar, now Okçu: a habit press gives a tower where a wall was meant.
- **Not lost:** saves store buildings, not bar places, so I expect old saves to load normally (inferred, not tested).

**Easing it, small and temporary**
1. Once, on the first load after the change: "Çubuk yeniden dizildi", with one picture of old and new.
2. For the first two game days the card in hand shows its old place: "Işık Kulesi, eskiden Kuleler 8".
3. No "old layout" switch. Two layouts mean two sets of keys in every guide text.
4. Texts that name tabs must change together: `guide.js` (Üretim, Kuleler, Ulaşım, Tanrı eli) and `city_ui.js:20`.

**One change, once.** If the order ships now and the grouping later, the player relearns twice. Ship both together.

## 5. The interface in a big city

Measured on five saved bot cities over 2 days each: 51-106 people, 179-212 buildings, 52-60 building types.

| Part | What happens | Better |
|---|---|---|
| **Messages** | Four fit, 8 s each, and nothing in the feed brings an old one back (`message()` in `main.js`). 29-121 messages in 2 days; 19-47% are pushed out in under 2 s at normal speed (M). Among them 1-9 warnings per city. In one city "artık usta taşçı" alone came 38 times | Good news of one kind merges: "6 kişi ustalaştı". A warning is never pushed out by good news. A small "son olaylar" list keeps the day |
| **Top row** | About 16-18 goods chips plus food, people, mood and power (M). Mood and population are at the far right (`main.js:1138`). A new good appears in the middle and shifts the rest | People, food and mood first and fixed. Then goods. New goods join at the right end |
| **Right panel** | Minimap, question, event, building info and night report share one column. Only the first question shows, plus "Sırada N" | Minimap and question keep their place. Report and building info share one slot, as they half do now |
| **Specialities** | 4-13 buildings wait for "Uzmanlık seç" in four of five cities (M). You learn it by clicking each building | One line in İşler: "8 bina uzmanlık bekliyor", a click goes to the next one |
| **Left tabs** | Plan holds nine map layers with defence first; L walks through all nine | Order by city use: threat, defence, light, haul, paths, power, damp, worth, names. L returns to the last one used |
| **Bar** | 77-104 cards open from day 10 on (M). Order no longer helps much; finding does | V from the map, and the path card for locked cards |

**Do first:** the message feed. It is the only item here where the player loses information.

## 6. Open disagreements

- **Tools (shelf):** settled in their favour. I withdraw steps about El altı, its defaults and its ⇧ keys from rounds 1-2.
- **Sceptic ("order only, ship first"):** half agreed. No shelf, yes. But order alone leaves three full tabs and forces a second relearning.
- **Flower card:** the sceptic calls it unnoticeable. Without it Süs ve Eser is exactly 12, full but legal. It can wait.
- **Demirci's name and place** depend on tools; Atölye has room either way.

## 7. For the owner

1. May the bar be regrouped once, with old keys changing? Recommendation: yes, together with the order.
2. Is "Ağır silah" a good name for the second weapons tab? Alternative: "Kuleler".
