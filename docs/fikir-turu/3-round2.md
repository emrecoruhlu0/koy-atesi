# 3 · Interiors and buildings, round 2

Paths under the game's `public/src/`. "Measured" = headless runs of the real simulation with `test/bot.js`, scripts in `scratchpad/olcum/` (`r2.mjs`, `pop.mjs`). Early = seeds 1-6, 64 tiles, day 3-10. City = 5 saved cities, 3 days (`pop.mjs`: 2 of them). A bot, not a player. In cities only the defence bot plays, so "standing" is an upper bound. Nothing was seen on screen.

## 1. New measurements
| By day, share of visible villagers | Early | City |
|---|---|---|
| Working | 41% | 18% |
| Walking, empty / loaded | 26% / 15% | 28% / 12% |
| Standing | 1% | 36% |
| Children | 16% | 6% |

- A stay at a farm is short: median 75 steps = 3.8 s early, 51 = 2.6 s in cities (step 0.05 s, `sim/world.js:58`). A farm has someone in it 35% of the day early, 75% in cities.
- First moment of dusk, early: 17.6 villagers, 11.4 free adults or children outside, 6.7 of them within 8 tiles of the fire or kitchen.
- Asleep in Köy Ateşi at night: average 3.7, at most 9 early; average 16, at most 20 in two cities.
- **Correction:** I gave animation "42% / 37%" early and "19% / 40%" city before this run had printed, and I cannot trace those figures. Use the table. The conclusion (walking and carrying second) stands, and their own run supports it.

## 2. Conflict D, decided: one person, one place
1. **The simulation position is the truth.** A figure may be shown only on the footprint, porch or edge of the building they work at.
2. **Workshop worker:** drawn once, on the map. The room window is a close-up of the same person, pose and clock.
3. **Hidden people:** sleep, Köy Odası, sick beds, later lessons. They show as window light and silhouettes.
4. **One fire scene, three moments:** eat at dusk, lie down at night, pull in under the lean-to when enemies are near. Cast: only people whose `inside` really is Köy Ateşi. Nobody walks there for it. A city can have 20 there, so draw about 8 around the fire and the rest under the lean-to.
5. **Köy Odası** keeps its own guests. Aşevi gets no second table.
6. **Visitors** are idle adults, no effect, standing at the door. **Helpers** run to fires as today, now with buckets. No standing crews.
7. **First open fronts:** Demirci, Fırın, Bıçkıhane. The long saw is worked in front of the bench. They come late in the order.

**Losing arguments.** Mine: people already near the fire should sit down too, so early evenings look fuller. It lost because they are still outside or going home, so they would be in two places. Mine: an empty seat for one evening after a death; struck under F. Animation: figures up to 3 tiles from their real position; lost to clicking and danger. Wildcard: 16 neighbours at the table; early there are only about 7 people close enough.

**Conflict F:** agreed with tools. The home wall shows the yadigâr or an empty peg, nothing else.

## 3. Attacks
**Note 5 (animation)**
- **Weakest: long field stories.** The farmer is there about 3-4 s at a time, so sow, weed and bind are never seen as one sequence. The *ground* must tell the story, the figure only one gesture. Their rotating rows do this; I support them.
- **Hidden cost: workshop scenes.** Each workshop is 0.5% or less of early time by their own count. One front, then judge.
- **Gap:** in cities the most common thing after walking is standing (36%, upper bound). Standing needs two or three poses before any new trade does.

**Note 8 (wildcard)**
- **Weakest: Akşam sofrası for 16.** Not enough people nearby early, and dusk is 25 s. Merged into the fire.
- **Hidden cost: service crews.** Idle hands are about 1% early, so a crew takes a worker exactly when the village is small. Agreed: nothing that costs workers before Belediye.
- **Overlap:** Köyün yüzü and my "Işık yalan söylemez" are one feature. Merged: light, smoke, shutters.

**Attacks on me that I accept:** daytime visitors and pupils are thrown out by `sim/world.js:1436`; the chalk line repeats "Yedek %" (`main.js:1508-1510`); choosing the teacher is a recurring question; people asleep in the open would look immortal.

## 4. Buildings you cannot enter: exact outdoor details
Rule: every detail shows something the game already knows. No new numbers unless noted. Sizes in pixels of the drawing (one tile = 16). All are pictures; none changes balance.

| Place | Today | Add | Shown when | Tells the player |
|---|---|---|---|---|
| **Tarla** 48x48 | Fence, scarecrow, crop by season | 6 rows at their own stage (animation's idea) | one optional number per farm | who works here, how far |
| | | Grey weeds, 2x2, in the rows | nobody worked it for a day (needs that day stored) | a forgotten farm |
| | | Sacks at the fence opening, 1-3, 5x6 | loads waiting for a carrier; **not checked** whether such a state exists, else skip | - |
| **Ağıl** 48x48 | Shed, hay rack, trough, up to 14 animals | Churn, egg basket or wool bale by the shed, 5x6 | `b.ready` >= 1 (`sim/world.js:261, 1548`) | something to collect |
| | | Hay rack full, half, empty; trough blue or dry | how well the herd is fed (`fed`, `sim/world.js:261`) | hungry animals, before the number falls |
| **Kapı** 16x28 | One closed drawing | Two leaves folded back, dark passage 10 wide | day and no alarm | safe |
| | | Closed, 2 px bar across, lamp on the post | night or alarm; opens for a moment when a villager is within one tile | the village is shut |
| **Duvar, sur** 16x26, 16x30 | Same drawing at any health, plus a bar | 3 stages: crack, missing top stones, gap with rubble at the foot | `b.hp` below 75, 50, 25% | where the line is weak, without reading bars |
| | | Fresh lighter patch where repair is going on | a builder is repairing it | someone is on it |
| **Kuleler** archer 16x42, others 32 wide | A guard is painted on the archer tower all the time (`art.js:220`) | Notches on the post: 1 per 5 kills, at most 6, then one red band | `b.kills` | which tower carries the nights |
| | | Painted guard faces the expected side | `forecast.from`, from dusk | where they will come from |
| | | Machine towers: stones or bolts stacked at the foot; empty when it cannot fire | what that tower spends; **per type not checked** | why it is silent |
| **İskele** 32x40 | Hut, net, crate, barrel | Net on the pole by day off, in the water when worked | a fisher is working there | working or not |
| | | Fish rack with 0-3 fish | fish in store: none, low, plenty | food at a glance |
| | | Crates and a rope on the bollard | `ship` is in | trade is here now |
| **Durak** 32x34 | Hut and platform, always empty | Crates on the platform, 1 per 5 goods, at most 6, coloured by the good | `b.hold` (`sim/routes.js`) | goods stuck here |
| | | Up to 3 waiting people on the bench | `v.board` with `inside` = this stop | who is travelling |

**Order:** gate, wall damage, stop, pen, tower notches, dock, field. The gate comes first because the whole village changes at dusk in one look.

**Limits**
- Below about 1.75 zoom, small props should not be drawn; only gate, wall stages and crop rows survive there.
- Each new state multiplies cached sprites. Props drawn over the base sprite are safer than new full sprites. Frame cost not measured.
- The bot builds no walls, gates or stops (`test/bot.js`), so I have no measurement for them. Pens held produce only 3-7% of the time and were being worked 1-5%, so pen props will be rare.
- Stops need large maps (`ROUTE.from` 128).

**"İçeri gir":** remove it only from towers and machines, and only if the user agrees. They get the details above instead.

## 5. New ideas from two topics
**Yığın konuşur (the pile speaks)** | outdoor details + villager proposals + carts | Goods wait visibly at a stop, a pen or the mine's store. When a pile has stayed for a day, the villager who keeps walking past it proposes the fix *there*: a cart, a shorter path, rails. The outline starts at the pile. | Decision: approve, or move workers. The player sees the reason before the request. | Exists: `b.hold`, `b.ready`; proposals from note 2, carts from note 4 | M after those | Risk: piles are rare on small maps; the mine store would carry it there | First version: stops only, one kind of proposal.

**Kapı kapanıyor (the gate closes)** | outdoor details + animation | At dusk the leaves swing shut after the last person in. Someone still outside is seen knocking and let in. | A readable end of day, and a small story about who was late. | Gate is walkable for villagers (`sim/world.js:545`) | S | Risk: a gate that looks shut while creatures' rules ignore it; picture only, never a new rule | First version: open by day, closed by night.

## 6. My ten ideas now
| Idea | Now |
|---|---|
| 1 Işık yalan söylemez | **Keep, first.** Merged with Köyün yüzü |
| 2 Ateş başı | **Keep.** One scene, three moments |
| 3 Açık cephe | Keep, later, one building first |
| 4 Boşta kalan köyü yaşar | Shrunk: stand at the door, no effect |
| 5 Aile evi | Keep, with the yadigâr peg |
| 6 Çatıyı kaldır | Trial on one house; adults are about 19 px, so 2-3 fit |
| 7 Seçtiğin eşya | Dropped |
| 8 Kışlık çizgisi | Later, only as a replacement for "Yedek %" |
| 9 Gerçek ders | Keep, after one shared rule "inside by day, with a reason". No teacher choice |
| 10 Kışla duvarı | Merged into tools' gear pegs |

Also dropped: three pit rooms (the mine floor replaces them), wall patches as history, keepsake choice, empty seat.

## 7. Open for the user
1. Remove "İçeri gir" from towers and machines?
2. Should outdoor details stay pure pictures, or may a few matter (for example a closed gate)? I recommend pictures.
3. One-house trial of roofs off: worth it?

## 8. Not known
How often players open rooms; frame cost of the props; how they look at zoom 1; whether fields have waiting loads; what each machine tower spends. `test/sehir.js 3 64 180` still crashes at dusk (`sim/world.js:1898`), cause not investigated.
