# Topic 4, round 3: guard gear, late tools, the iron chain

Paths are under the game's `public/src/`. **Measured** = read-only runs of the real simulation, scripts in `gecici/alet-olcum/` (`bekci.mjs`, `bekci_sehir.mjs`, `sehir_is.mjs`). **Arithmetic** = from numbers in the code. **Guess** = needs play. All names and message texts are examples.

## 1. What I measured, and why it matters

| Test bot, seeds 1-8, normal, valley, 64x64, day 3 to the end (at most 14) | 37 ordinary nights | 15 great nights |
|---|---|---|
| Guards / buildings that shoot | 6.3 / 29.6 | 5.7 / 31.1 |
| Guards that dealt any damage, per night | 0.2 | 0.4 |
| Guards' share of guard + tower damage | **3%** | **3%** |
| Guards who withdrew, per night | 0.1 | 0.1 |
| Guards who died | 0 | 0 |
| Iron in stock | 0 | 0 |

One saved city (day 23, 93 people), 2 nights: 12 guards, 44 shooting buildings, no guard fought, 11.5 iron spent each dusk. Longer city runs hit my time limit, so there is no city average.

**Limit:** this bot builds about 30 towers. A person who builds four towers and a wall will see guards fight far more. The result does not say guards are useless; it says **better numbers on guards cannot be the reward by themselves.** Gear has to show where towers do not stand.

## 2. Agreed with the sceptic (they record it as accepted in `9-sceptic.md`)
1. **Order buttons at the Demirci.** The player can say "make this". With no order the smith makes what is missed most.
2. **Guard gear ships with the iron pick, in the first Demirci release.**
3. "Fewer strokes with a better axe" is a detail, not the payoff.

This replaces my round 2 line "no player control in the smallest version". The bench at Köy Ateşi (sharpened axes, day 3) stays a small automatic step before the Demirci.

## 3. How a guard gets strength today

| Source | Effect | Where | With gear |
|---|---|---|---|
| Base | 95 health, 13 damage a second | `sim/data.js:117` | Stays: a guard with a club |
| Bekçi Zırhı (tech) | x1.4 health, x1.3 damage, at once, all guards | `sim/world.js:299-300` | **Moves into the set** |
| Iron at dusk | x1.2 damage that night, 0.25 iron per guard **every** night, fight or not | `sim/goods.js:71-80` | **Moves into the set** |
| Çelik (tech) | x1.25 health and damage | `sim/techs.js:14` | **Moves into the set** |
| Yivli Namlu, İleri Silahlar | +15%, +5% a level | `sim/moderndata.js:70`, `sim/techs.js:66` | Stay as knowledge |
| Rank, morale, trait, genes, banner, horse, Ulu Hisar, iron sights | Multiply on top | `sim/world.js:1016, 1040` | Stay |

Side finding: guard health uses the same `guard` bonus as damage, so Yivli Namlu also raises health although its text promises only harder hits (`sim/world.js:299`).

No rifles for guards: they hit at 1.5 tiles (`GUARD.reach`), so a man with a gun would look broken.

### The replacement: four grades, same totals

| Grade | Recipe comes from | Silhouette | Health / damage (arithmetic) | Today's equal |
|---|---|---|---|---|
| 0 Sopa | nothing | club, no shield | 95 / 13 | no tech |
| 1 Tahta takım | Bekçi Zırhı | round shield, spear | 133 / 16.9 | the tech |
| 2 Demir takım | Bekçi Zırhı + Demirci | long shield, iron helmet | 133 / 20.3 | tech + iron that night |
| 3 Çelik takım | Çelik | tall shield, crested helmet | 166 / 25.4 | all three |

Nobody becomes stronger than today. The difference: strength is made piece by piece, sits on a named person, and can be missing.
**Cost (guess):** wood set 3 wood + 2 stone; iron set 4 iron; steel set 3 steel. Four iron equals 16 nights of today's dusk payment (arithmetic). Towers keep paying 0.25 iron a night as they do now.

## 4. One set, from making to repair

| Moment | What the player sees |
|---|---|
| **Order** | Demirci panel: Kazma [+], Bekçi takımı [+], Ray demiri [+]. A short list: "1. Bekçi takımı (Boran için)" |
| **Making** | The smith at the open front, hammer, glowing piece, about 20 s of work (guess) |
| **Peg** | Kışla wall has one peg per guard. Full by day, because guards work in work clothes then (`sim/world.js:377`). At dusk each takes their own; the wall empties |
| **On the guard** | Four outlines, told apart by shape, not only colour |
| **Battle** | One damage state only: **ezik**. It happens when a guard has to withdraw (today at 35% health, `GUARD.retreat`). The shield has a bite out of it |
| **Ground** | If a guard dies, shield and spear lie there until morning. Someone brings them back to the peg, dented. No loot screen |
| **Next morning** | Dented shield on the smith's bench, a few blows, 1 iron (guess), back on the peg. Panel: "Boran'ın kalkanı dövülüyor" |
| **Not repaired** | The set counts one grade lower. Never below the club, so never below today's base |

Dead guard's named weapon (yadigâr) follows the round 2 rule: child, best of the trade, or grave.

**Rejected:** wear bars, durability per blow, helmet and shield as separate items, weapon styles, loot from enemies. Each adds bookkeeping without a new picture or choice.

## 5. The choice before a great night
The rhythm already fits. The warning says "Yarın gece büyük gece. Hazırlanmak için iki gününüz var" (`sim/boons.js:43`), and the night after a great night is calm (0.6, `sim/data.js:578`). So: two days to prepare, one night to repair.

**Kazmadan kılıca (picks into spears)** | At the Demirci, before a great night: "2 demir kazma → 1 demir takım". | The pick pegs go bare, the miners slow down to rough picks at hard rock, the gate shines. Afterwards you may forge them back, losing one iron. | Decision: tomorrow's ore or tonight's line. | S after the Demirci | Risk: pointless if iron is plentiful; then the button is simply not worth pressing | First version: one button, one direction.

Second choice, also at the smith and without a box: **which Kışla first.** Default is the one nearest the expected attack side (`forecast.from`).

## 6. Where gear matters if towers do the work

| Place without towers | Today | With gear |
|---|---|---|
| **The mine** | No fights below | See below. The main answer |
| **Ruins** | Expeditions take experienced guards first (`candidates`, `sim/world.js:472`) and really fight there; a guard uses guard strength | Before leaving, the party walks past the Kışla and takes the best sets. Already works in the rules, needs only the picture |
| **Behind the wall** | Burrowers pass under walls and gates (`sim/data.js:496`) | A geared guard inside the village is the second line |
| **Gate with few towers** | Depends on the player | The first proof if the mine comes later |

### Aşağıda kule yok (no towers below)
| | |
|---|---|
| Sees and does | From day 7, when burrowers exist, a night that already contains burrowers may send **one or two of them** into a gallery. No extra enemies. You hear scratching at dusk; the lamp at that wall shakes. A Kışla can take the mine mouth as its post, and its guards go down and fight by lamplight |
| Decision | Guards below or at the gate? Or seal the mouth and lose the night shift |
| If nobody is there | Crates and lamps are broken and that gallery is shut for a day. Miners pull back to the lit store; **nobody dies from ignoring it** |
| Why gear shows | Arithmetic on day 12 (burrower health 68, damage 9), one unranked guard, morale ignored: against one burrower even a club wins, losing about 47 of 95 health. Against two, a club carrier must withdraw after about 3.5 s, before the first one falls. An iron set kills the first and nearly finishes the second. **So one burrower tests nothing; two do** |
| Exists today | Post choice (`setPost`, `sim/world.js:980`), burrowers, the night's list (`forecast`) |
| Depends on | Mine floor, Demirci | 
| Size | M |
| Risk | Nagging, or two battles at once. At most every second burrower night; never on the first great night after the mine opens |
| Seeds and saves | Takes burrowers from the list already drawn, chosen with the seed-based `dice`; no new random draws |
| Smallest version | One gallery, one or two burrowers, scratching sound, guard post at the mouth |

## 7. The full chain
Recipes that exist: 2 ore + 1 coal → 2 iron in 7 s; 2 iron + 2 coal → 2 steel in 8 s (`sim/data.js:141`, `sim/minedata.js:29`). Everything right of "iron" is new and a guess.

```
 MINE FLOOR            SURFACE                      DEMİRCİ                 BACK TO WORK
 ore at the face  ->  tub, rail, Depo  -> Dökümhane -> kazma   2 iron  ->  hard rock, richer floors  -> more ore
      ^                                   (coal)    -> takım   4 iron  ->  guards who hold the gallery -> safe ore
      |                                             -> ray     1 iron  ->  2 tiles of track           -> faster ore
      +----------------------------------------------------------------------------------------------+
```

| Product | Ore + coal | Smelter time | What it gives back |
|---|---|---|---|
| 1 iron pick, about 600 s of digging (guess) | 2 + 1 | 7 s | About 425 ore dug in its life (arithmetic: 3 ore per 4.2 s) |
| 1 guard set | 4 + 2 | 14 s | One guard at grade 2 until dented |
| 16 tiles of iron track | 8 + 4 | 28 s | Mine's table: about 49 instead of 24 ore a minute at 16 tiles |

- **Today's rails contain no iron**, only wood and stone (`sim/data.js:468`). Iron strips are the missing link between mine and rail.
- **First shopping list** after the Dökümhane: a Kuyu Ocağı 15 + two picks 4 + three sets 12 + 16 tiles 8 = **39 iron**, about 137 s of smelting by one person, more than half a day phase (230 s). So for one or two days the player really chooses: dig, defend or carry.
- **Honest weak point:** after that, iron is not scarce. A pick returns two hundred times its ore. Later the limits are the smith's time and great nights, not material. If play shows no choice after day two, raise the set's cost, not the pick's.
- One visible sentence can close the loop: "Boran'ın mızrağı: Elif'in ilk cevherinden."

## 8. Tools in the Industrial and Modern ages
Measured work share by day in three saved cities (day 23-28, 51-93 people): wood 0-1%, stone and pits together 0%, 6% and 61%, workshops 0-34%. **Axes die out, picks live on where the mine lives.** Iron in stock: 75, 0 and 325.

| Age | What makes tools | What the rack is |
|---|---|---|
| Ocak | Bench at the fire | Sharpened axes and picks |
| Zanaat, Demir | Demirci, by order | The heart of the system: iron, guard sets |
| Aydınlanma | Demirci, plus steel once Çelikhane stands | Steel sets; axes start to fade as Buharlı Testere works (`sim/data.js:375`) |
| Sanayi | **Fabrika** gets one more product: "Takım" (ordinary picks and sets) | Always full. No orders needed |
| Modern | Fabrika | A picture on a wall. The Demirci makes only repairs and yadigâr |

- **Do workshops become factories?** No. The Fabrika already makes any workshop good without people (`sim/modern.js:10-20`); tools join that list. The Demirci stays as the place for what a machine cannot make: a named piece.
- **Fading rule:** a tool family that nobody has used for three days leaves the panels. No age switch, so a village that keeps cutting by hand keeps its axes.
- **Son balta (the last axe):** when that happens for axes, one chronicle line: "Son balta duvara asıldı. Artık kimse elle ağaç kesmiyor." The axe hangs in the Köy Meclisi. Size S, no choice; a good ending for a system that would otherwise just vanish.
- **For a 100-person city on day 25,** tools give nothing to manage, on purpose. What stays alive is gear: steel sets, the mine's lower floors, great nights.

## 9. Old saves and balance
- On load each guard gets the best grade the village's techs and iron stock support, so strength is unchanged.
- Iron use falls: guards pay only for damage, not every dusk (3 of the 11.5 iron in the measured city; arithmetic).
- `test/bot.js` never has iron, so it can only test grades 0 and 1. Grade 2 and the mine fight need a bot that builds a Dökümhane and posts guards.

## 10. Build order for this topic
1. Demirci with three orders: iron pick, iron set, repair. Pegs and four silhouettes.
2. Iron strips, together with the mine's rail.
3. Aşağıda kule yok, after the mine floor has been played.
4. Kazmadan kılıca.
5. Fabrika product, fading, Son balta.

## 11. Open or unanswered
- **Mine:** I asked about burrowers in a gallery and iron strips at 1 iron per 2 tiles. They were cut off before answering. **Not agreed.** My message said one burrower; the arithmetic above made me change it to one or two.
- **Animation:** I sent the four silhouettes, the dented state and gear on the ground. **No answer.** Earlier they asked for 3 heads and no wear state on *tools*; "ezik" on shields is a new state and may cost too much.
- **Sceptic** wants danger below at night; this is my version of it. They have not seen it.

**For the owner:**
1. May the mine be attacked at night, if ignoring it never kills anyone? I recommend yes.
2. Should guards lose strength until their gear is repaired? I recommend yes, one grade, never below the base.

## 12. Not checked
Any new rule in play; guard fights of a human village; frame cost of gear; larger maps; other difficulties.
