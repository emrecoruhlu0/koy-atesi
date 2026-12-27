# 1. Mine, round 3: rails that pay, gathering you can see, two stills

Every number is marked: **code** (read), **arithmetic** (calculated from code), **guess** (needs play). Nothing was played or measured.

## 0. What changed my design
- **Every Maden has a floor from the day it is built**, small lode included (sceptic). It needs no age or tech (data.js:270). The shaft only opens the floors below. Eski ocak is a bonus, not the gate.
- **The rail comes out.** The mouth is sloped, and one short track runs from the face, up the ramp, over the grass to a **Depo**. Not to the Dökümhane: workshops take material from the common stock (world.js:1534), so that rail would save nobody a step.
- **The foreman stops** at real choices (initiative). See section 3.

---

# PART A: RAILS

## 1. Why rails do nothing today
A miner digs 3 ore in 5.5 s (code, data.js:159) and takes up to 3 digs in one trip when the depot is far (code, world.js:1241-1244). Far depots therefore hardly hurt. Rails can only be felt if **ore is heavy**.

## 2. The rule
| | Value | Kind |
|---|---|---|
| Carrying by hand | 6 ore, loaded walk at 60% speed | guess |
| Villager speed | 2.4 tiles/s | code, data.js:83 |
| Tub | 24 ore, pushed at 2.4 loaded, 3.6 empty | guess |
| Tip and turn | 4 s a trip | guess |

"Distance" = face to depot, underground and surface together. Two people, plain Maden, all output in ore per minute (arithmetic):

| Distance | Today | By hand, new | With rail | Rail against hand | People needed to feed one Dökümhane: hand / rail |
|---|---|---|---|---|---|
| 3 | 45 | 47 | 58 | 1.2x | 0.7 / 0.6 |
| 6 | 45 | 39 | 55 | 1.4x | 0.9 / 0.6 |
| 12 | 41 | 28 | 51 | 1.8x | 1.2 / 0.7 |
| 20 | 33 | 21 | 47 | 2.2x | 1.6 / 0.7 |
| 30 | 26 | 16 | 42 | 2.6x | 2.2 / 0.8 |

- **Day one is unchanged:** with the face at the mouth and a depot close by, hand carrying equals today.
- **It fades as you dig.** The mine tells you why: people bent under baskets, a long line of them.
- **The rail beats today's game** at every distance, not just the new penalty.
- **Honest limit:** one Dökümhane eats 2 ore in 7 s (data.js:141), and miners stop near 60 in stock (goods.js:60). In a small village the rail does not mean more iron; it means **one person goes back up to the fields**. That must be the message: "Ray bitti. Bu işe artık 2 değil 1 kişi yetiyor."

**One tub is enough** for two diggers: 24 ore take 22 s to dig, and a trip at 20 tiles takes 18 s. From about four diggers the ore piles up at the rail end, and a second tub needs a passing loop. That is the second rail decision, and it is visible as a heap.

**Gradient: calculated and dropped.** At 20 tiles a trip takes 17 s with the slope, 22 s against it, 18 s on the level. With one tub that rarely limits anything, the player would learn a rule and gain nothing. The only slope is the ramp at the mouth, as a picture.

## 3. Floor size
- **Plain Maden on a small lode:** about 14 x 10 tiles, about 30 ore tiles of 9 units (260 in all, code data.js:155-157). Face 2-6 tiles from the mouth.
- **Basin, top floor:** about 30 x 15, about 48 ore tiles in **three pockets**, 4, 10 and 18 tiles from the mouth, the farthest being the largest (guess). Barren tiles between them cost two digs (about 10 s) and give stone.
- So the distance grows by itself, and the rail becomes worth it at the second pocket, not at once.

## 4. Is there a decision?
Laying a rail always pays beyond about 6 tiles. "Whether" is therefore not the decision. These are:
1. **Where the track runs above ground.** Nothing can be built on rails (code, world.js:682), so it cuts through your village plan.
2. **Move the rail or build a Depo at the mouth.** The Depo costs 45 wood and 10 stone (data.js:252) and shortens the track; on large maps far depots lose half their goods (routes.js:18), so there the rail wins.
3. **Which pocket the rail serves.** Hand carrying works up to about 3 tiles from the rail end. Pocket two or three? A fork costs a second line.
4. **At night** the surface stretch lies outside: the tub stops at the mouth. A gate in the wall can stand on rails (code, world.js:682).

## 5. The first rail, minute by minute
Normal speed; a day is 230 s (data.js:34). Iron Maden, face 6 tiles in, depot 10 tiles from the mouth: distance 16.

| Time | What you see | Numbers (arithmetic unless marked) |
|---|---|---|
| 0:00 | Ayla and Boran dig; every half minute one walks out bent double, 16 tiles across the grass | 24 ore a minute |
| 0:40 | Ayla puts the basket down on the ramp and rubs her back. The mine panel: "Zamanın yarısından çoğu taşımayla geçiyor" | 18 of each 30 s are carrying |
| 0:50 | You pick 3 Ray and drag from the face to the Depo. A ghost track appears with the sentence: "16 kare. Aynı işi 2 yerine 1 kişi yapar" | about 13 wood, 7 stone at today's rail price (data.js:468), plus a tub (15 wood, guess) |
| 1:00 | Boran keeps digging. Ayla lays sleepers, then rails, tile by tile, hammer ringing | 3 s a tile (guess): 48 s |
| 1:50 | The tub is set on the rails, the first shovel of ore rings in it | |
| 2:10 | First trip: up the ramp into daylight, wheels creaking, a child runs beside it (picture only) | trip 15 s |
| 2:20 | 24 ore tipped at the Depo in one go: a heap, one big "+24" instead of four small "+6" | 49 ore a minute from now on |
| 3:00 | Stock reaches its limit. One miner climbs out and goes to the field. The message above appears | |
| 3:50 | Dusk. The tub is parked at the mouth, the lamp goes out | |

Lost while laying: about 10 ore. Won back in under half a minute.

**Smallest version:** one straight track, one tub, no forks, one Maden.
**Depends on:** heavy ore, the floor view, tub drawing (shared with the handcart).
**Biggest risk:** heavy ore weakens villages with far depots. Pits in **old saves keep today's carrying** until their first track is laid. `test/sehir.js` must be run old against new, and the bot must learn to lay one track, or the measurement misleads.

## 6. Answer to "the foreman makes the player idle"
Correct, and I accept the fix, with one difference.
- **He works alone inside a pocket.** That is routine.
- **He stops and lifts his lamp** when a pocket ends, at a hard band, at water, at a root. About 2-3 times per floor (guess).
- **One tap** on a chalk choice drawn on the floor decides.
- **Ignored for a day,** he takes the nearest ore by the plain way: no rail, no hard band, no root. The mine never dies but works at hand pace, about half of what a railed one gives at 12-20 tiles. Doing nothing is possible, never best.
- **Difference:** this should not use up one of the two proposal slots. With both slots taken, the mine would stall and nobody would see why. It lives on the floor and as one "!" on the strip.
- **Honest answer to minute 20:** between stops there is little to do. What you would be sorry to miss is the wall opening on the route you chose. The mine is a place you visit for a minute, several times, not one you sit in.

---

# PART B: GATHERING ON THE SURFACE

## 7. Every raw material today
Unclear = my judgement from what the code shows the player.

| Material | Comes from | Exactly | Ends? | Clear? |
|---|---|---|---|---|
| Wood | Tree tile, nobody assigns it | Free tile with the lowest (1.5 x depot distance + walk), world.js:1357-1376; 25 per tile, mapgen.js:39; 4 a dig, data.js:121 | Yes; edge regrows in spring, world.js:1941 | **Partly.** You see the chop, not why that tree. Favour marks exist |
| | Clearing a site, Testere, reed beds, rail laying | world.js:703; machines.js:154-157; land.js:143-145; routes.js:134 | | Reeds arrive at dawn from nowhere |
| Stone | Rock tile | Same choice; 60 per tile, 3 a dig | Yes, never returns | **Unclear:** nothing says rock holds no ore |
| | Matkap | Lode within 2 first, else rock within 5; machines.js:110-114 | | **Unclear:** changes material by itself |
| Clay | Kil Ocağı | Within 3 of water, world.js:656; taken only when clay is low or stone is full, world.js:1329 | **Never** | **Unclear:** no visible source, idle without a reason |
| Ore, coal, salt, gem, copper, sulphur, quartz | Maden, Açık Ocak, Kuyu | Nearest lode within 2 tiles of the *building*, goods.js:30-36; stops near 60 in stock, goods.js:60 | Lode yes; iron sight never | **Worst.** The build hint never names the lode; the ring drawn is around the lode (1.3), not the reach (render.js:980); switches silently |
| By-products | Dice | mining.js:61; featdata.js:48-50 | | **Unclear** |
| Coal, second way | Kömürcü: 3 wood to 2 coal | data.js:140 | | Clear |
| Oil | Petrol Kulesi, no worker | mining.js:92-95 | Yes | Fairly clear |
| Iron | Dökümhane; also recycling | data.js:141; services.js:34 | | Clear; recycling hidden |
| Grain | Tarla | Any soil; faster near water, hint at main.js:579 | Never | Clear |
| | Reed bed | 8 at dawn. **The text says eggs, the stock gets grain** (land.js:143-145; data.js:443) | | **Wrong label** |
| Vegetables | Bahçe, Sera | data.js:188 | Never | Clear |
| Fish | İskele | data.js:188, 258 | Never, fewer in winter | Clear |
| Milk, eggs | Ağıl | Ready at dawn, world.js:261; a worker carries 6 at a time, 1547-1551 | Needs fodder | Clear |
| Wool | Ağıl, sheep | Straight into stock at dawn, world.js:262 | | **Unclear:** nobody shears or carries |
| Meat | Hunting | By itself when meat is under 20% of the limit; the last two deer are spared, wild.js:111 | Returns | **Partly** |
| | Slaughter | Straight into stock, breeding.js:64 | | Partly |
| Herbs | Otacı | At least 6 trees within 4 tiles, speed by tree count, goods.js:44, 51-53; stops when food is short, goods.js:57 | Trees not used up | **Unclear:** she works at the hut, not at trees |
| Honey | Arılık, no worker | Flowers within 6, at dawn, goods.js:47-48, 91 | None in winter | Partly: count shown only after building |
| Mana | Tapınak | Straight into stock, world.js:1544 | Never | Clear enough |

Trade, gifts and events also bring goods; left out on purpose.

**Pattern:** four faults repeat. (1) The worker stands at the *building*, not at the *source*. (2) The reach is hidden or drawn in the wrong place. (3) Stopping has no stated reason. (4) Some goods appear with nobody carrying them.

## 8. One rule: Kaynak, ip, el (source, thread, hand)
> **What glows is what you get. The thread shows who takes it. The blow lands there.**

**The three source marks**, the same everywhere:
| Mark | Meaning | Examples |
|---|---|---|
| Solid outline with a number | Runs out | rock 60, lode 260, basin |
| Dotted outline | Comes back | trees, deer, flowers |
| Wavy outline | Never ends | water bank, field, iron sight |

**Before building** (building in hand)
1. The true reach is drawn as a **square around the building**, because the code measures it that way (`rectDist`).
2. Sources inside glow in their own colour, with a mark. Things that only *help* (trees for the Otacı, water for a field) are shaded, not outlined.
3. A thread runs to the one source it will use.
4. The hint has one fixed sentence: **"[Kaynak] → [Mal]. [Ne kadar]. [Hız]."**
   - "Kömür yatağı → Kömür. 260 kaldı. 2 kişi, Depo 9 kare."
   - "Su kıyısı → Kil. Bitmez. 2 kişi."
   - "8 ağaçlık kare → Ot. Bitmez, yarım hız."
   - "Burada kaynak yok. Kömür yatağı 5 kare batıda." with an arrow.
5. Two lodes in reach: both glow; Tab changes the thread.

**After building**
1. **The worker goes to the source and works there:** miner at the lode, clay digger at the bank, herbalist at a tree. This is the real fix; the rest is explanation. Lodes are at most 2 tiles away, so it moves people without costing much time (arithmetic; not measured).
2. The load on the back has the good's colour until it reaches the Depo.
3. Select the building: same glow, same thread, same sentence, plus one state line: **"Çalışıyor", "Duruyor: depoda yeterince kömür var" [Yine de kaz], "Duruyor: yatak bitti" [Başka yatak]**.
4. A lode that runs out raises one flag; after a day the old automatic switch happens, with a message.

**Clicking bare ground** answers too. Today a rock tile says nothing (main.js:686-703).
- "Kaya. 60 taş var. Taşçılar kendiliğinden kazar. Cevher çıkmaz."
- "Ağaç. 25 odun. Yeşil alan, kesilmez."

**Goods with nobody:** wool waits in the Ağıl and is fetched like milk; reeds are picked up by whoever passes. Small steps, later.

| | |
|---|---|
| Decision | Which lode, how far from the Depo, whether to go past the default stock |
| Depends on | Nothing. Comes before the mine floor |
| Size | S: sentence, square, glow, state line, ground click. M: workers at the source |
| Risk | Glow clutter: only with a building in hand or selected |
| Old saves, seeds | Same rules, so nothing moves; a pit remembers its lode on load |
| Smallest version | Maden only: thread, sentence, state line, rock click |

---

# PART C: TWO STILLS

## 9. The mine floor (basin, top floor, day 9, 14:00)
One tile is two characters. Light falls off into black; blank means nobody has seen it.

```
            ::::::::::::::
          :::: . . . . .::::
          :: .[] .[] .[] .::::              <- pocket 1, dug out, pillars left standing
          :: . . . . . . .::::::::::::::::::::::
::::::::::::::|| . . .||::::::**::::::::::**::::XXXX
//////////:: .$$$$** . . . . .|| . . . . .|| .XXXXoooo
<===============$$$$====UU<E================K!XXXXoooooo   <- pocket 3, a glint only
//////////:: .$$$$ . . .|| . . ~ .|| . . . . .XXXXoooo
::::::::::::::::::::::::::::#  .::::::::::::- ::XXXX
                        ::**# ||::        ::- ::
                      ::oooo#  .oo::        -       <- the foreman's chalk: go round
                      ::oo .B/G/oooo::      - - - -
                      ::oooo .oooooo::            -
                        ::oooooooo::              oooooo
                          ::::::::
```

| Sign | What it is | Colour in the game |
|---|---|---|
| `//` `<=` | The ramp; daylight falls in, track goes up to the Depo | warm daylight wedge |
| `==` `#` | Rail across, branch down to pocket 2 | wood sleepers, thin light line |
| `UU<E` | Elif pushing a full tub toward the ramp | rust-red ore heaped in it |
| `$$` | Ocak ambarı: ore crates, planks, two spare lamps | fills as it is used |
| `B/ G/` | Boran and Gül at the face; sparks | |
| `K!` | Kerem the foreman, lamp raised, waiting | gold ring of light |
| `XX` | Hard band | pale, glassy grey |
| `oo` | Iron ore in the wall | rust veins in brown rock |
| `[]` `\|\|` `**` | Pillar left, prop, lamp | lamps make the only colour |
| `~` | A drip and a small puddle | |
| `::` | Rock lit at the edge of a gallery | from brown to black |

**Mood:** brown-black rock, small pools of amber light, daylight only at the left edge. Faint chalk outlines of the houses overhead.
**What Kerem asks** (numbers are arithmetic on guessed tiles):

> **Sert damar.** Arkasında demir parlıyor.
> **[Düz git]** 3 sert kare: kaba kazmayla 115 sn, demir kazmayla 29 sn. Yol 14 kare.
> **[Dolan]** 9 kare, 86 sn, 54 taş çıkar. Yol 21 kare.
> *Cevap gelmezse yarın yakındaki damarı elle kazar.*

(Two diggers, by hand afterwards: 26 against 20 ore a minute; with rail 50 against 46.)

## 10. The depth strip (same mine, at dusk)
Narrow, at the screen edge. A click on a row goes there.

```
+--------------------------------+
|  AKŞAM  0:18     .    *      ) |
|  [Depo]             /^\   o 21 |   21 people above
|__[$$$$]==U==._____________/^\__|   tub on the surface track
|:::::::::::::\\:::::::::::::::::|
|::  1 ÜST KATMAN               !|   ! = Kerem is waiting
|::    .-------\\------------.   |
|::    | oo o/  \\=U=$$==  o!|   |   three heads still below
|::    '---------------------'   |
|::  demir 171 / 450       o 3   |
|::::::::::::::::::::::::::::::::|
|::  2 ORTA KATMAN               |
|::    [ Kuyu Ocağı ister ]      |   grey until a shaft is built
|::  demir 900                   |
|::::::::::::::::::::::::::::::::|
|::  3 DERİN KATMAN              |
|::    karanlık   ~~.     .~~    |   violet, moving slowly: a root
|:::::::::::::::::::~~~~~~~::::::|
+--------------------------------+
  [Herkes yukarı]   [Ağzı kapat]
```

- **At dusk** the heads climb row by row. An attack turns the surface row red and adds **[Yukarı çık]** (initiative's request).
- **Rows appear when there is something in them.** On day one: Yerüstü and one floor.
- **Watch-only cross-section** (sceptic): widening the strip with real villager sprites on three lines is a modest second stage; rock faces, water and climbing would be a second art project. Neither is promised before the floor is played.

## 11. Order
1. Part B, Maden only (S).
2. One painted still of section 9. **The owner says yes or no here.**
3. One floor under the plain Maden, foreman, heavy ore (L).
4. The rail out to the Depo (M). Steps 3 and 4 should reach the player together: without the rail, heavy ore is only a loss.
5. Foreman's stops, hard band, iron picks (M).
6. Eski ocak, then the lower floors, rescue, roots.

## 12. For the owner
1. Does the floor in section 9 make you want to go in?
2. Is it right that ore becomes heavy, so that a mine without a rail slows down as it grows?
3. May the track cut across the village, or should it hide underground until the Depo?

## 13. Weak points I know of
- The guesses that decide everything are basket size and tub size. If the basket holds 9 ore instead of 6, the rail's gain shrinks from 1.4 / 1.8 / 2.2 to 1.2 / 1.5 / 1.7 at 6 / 12 / 20 tiles (arithmetic).
- "One person goes back to the fields" is only visible if the village is short of hands. An older measurement had villagers idle 25% of the day (docs/plan-koyluler.md:7, quoted by others).
- Rail building across a crowded village may often find no path; `railCost` avoids houses and fields (routes.js:41-44).

## 14. Shared with initiative: the rail in steps (after their question)
Same rules as section 2, no second set. Two people, ore per minute (arithmetic from guessed loads):

| Distance | By hand | Planks in the mud (loaded walk at full speed) | Yalak yol, wooden, tub of 12 | Iron strips, tub of 24 | Today |
|---|---|---|---|---|---|
| 6 | 39 | 42 | 48 | 55 | 45 |
| 12 | 28 | 33 | 42 | 51 | 41 |
| 20 | 21 | 25 | 36 | 47 | 33 |

- The player can always lay the wooden or iron track directly; the villagers' steps are what happens if they do not.
- Wood wears **once**: after enough tubs it splinters and the tub goes back to planks' pace, never stops. Iron strips end that. No daily upkeep.
- Section 5 shows the iron version; with wood the same rail gives about 39 a minute at 16 tiles instead of 49.
- Self-made steps stay underground. The surface stretch is always asked, and ends at a Depo.
