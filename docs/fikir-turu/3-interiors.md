# 3. Interiors: why rooms are empty, and what a room should be for

Paths are under `public/src/` unless noted. "Measured" = headless runs of the real simulation with the repo's own bots, scripts in `scratchpad/olcum/`. Nothing in the game folder was changed.

## A. What exists

**115 building types. 70 can be entered:** 69 in the `ROOMS` table (inside.js:55-119) plus Köy Odası, which has its own screen (room.js). 45 cannot.

| Can be entered | Types | Can a villager ever be in it? |
|---|---|---|
| Work or life happens here | 25: house, apartment, skyscraper, shrine, library, infirmary, school, 10 workshops (sawmill, mason, bakery, kitchen, smokehouse, dryer, charcoal, smelter, weaver, steelworks), herbalist, greenhouse, mine, openpit, shaft, dock, workshop, stop | Yes |
| Köy Odası | 1 | Yes: the one that works, because people are called there (hall.js:12-22) |
| No staff in the rules | 35: storage, market, barracks, stable, magetower, observatory, all machines and power plants, townhall, theatre, bath, bank, post, university, hospital, hotel, airport, factory, cinema, newsroom, firehouse, precinct, cleaner, coldstore... | Only a builder repairing it |
| Towers | 9: archer, ballista, catapult, cannon, howitzer, frost, spark, lookout, light | Only a builder repairing it |

**Cannot be entered (45):** Köy Ateşi; farm, garden, pen, apiary, claypit; bridge, deck, dam; wall, rampart, gate, moat, trap, banner, cauldron; monument, graveyard, park; 5 wonders; well, lantern, 5 flowers; pole, flywheel, pump, floodlight, coil, solar, watertower, streetlamp; tunnel, passage, road, avenue; device, balloon.

**Who the window shows** (inside.js:150-155): villagers whose `inside` is this building, villagers with a job here who are `working`, and for the school the first N children.

## B. Why rooms are empty

1. **Workers never go in.** A villager walks to the edge of the building and works there (world.js:1481-1489). `inside` is set only by shelter, tunnels, waiting for a vehicle and guards sent away. So the smith stands outside on the map (drawn because `!v.inside`, render.js:484) **and** is painted inside the window. The same person is in two places.
2. **35 + 9 room types have nobody by rule.** They are decorated boxes.
3. **By day people are out.** 1-2% of villagers are inside anything.
4. **When people are in, the player is busy.** Dusk is 25 s and night 90 s of a 345 s day (data.js:34), and night is the attack.
5. **The room that sleeps most people after houses cannot be opened.** Of those indoors at night (8 early games), 40% are in houses, 39% in Köy Ateşi, 21% in Köy Odası. On nights 1-6 (12 seeds), 16-31% of the whole village vanishes into the fire with no picture at all.

### Measured
Early: 5 seeds, day 5 to victory (day 7-10), 22-26 people. City: 5 saves grown with `test/sehir.js`, day 20-28, 51-98 people, 3 days each.

| Chance that a random room shows anybody | Day | Dusk | Night |
|---|---|---|---|
| Early, without towers | 21% | 19% | 24% |
| City, without towers | **7%** | 10% | 18% |
| City, all rooms with towers | 3% | 5% | 8% |

- City: 30 of 46 non-tower types were never occupied by day; 25 were never occupied at all.
- House: 4% by day early, 0% in the city; 67% and 93% at night.
- Tower rooms: 0% in every sample.
- Best rooms: dock 71-77% by day, library 82% (early), shrine 43-55%, kitchen 53-54%, Köy Odası 77-100% from dusk.
- Barracks: 0% always. inside.js:152 has a "guard in bed" case, but resting guards go to a home or the Şifahane (world.js:1407), and barracks is not housing. That case looks unreachable.
- Hotel: 0%, because tourists are not villagers (tourism.js) and the window never lists them, while the panel says beds are full.
- School: the 64% is false. It lists the first N children (inside.js:154) while they are drawn playing outside (world.js:1198).

**Limits:** a bot, not a player. During the 3 city days only the defence bot played, so no research was chosen (library 1%) and idle villagers (33% by day) are probably overstated. The older note says 25% idle (docs/plan-koyluler.md:7).

### The outside lies too
- Windows light up at dark whether anyone is home or not (`lit: this.night > 0.12`, render.js `building`).
- Bakery, kitchen and smokehouse chimneys smoke all day with nobody working (render.js:22, 361-367). Only the machines check.
- Every Depo shows the same picture: the ten biggest goods of the whole village (inside.js:186), not what is in that building.

## C. Direction

**A person is in exactly one place, and the map is the main stage.** A separate window can never compete with a map that is alive. So do not fill 70 windows. Three depths:

| Depth | What | For which buildings |
|---|---|---|
| 1. Outside tells the truth | Light, smoke, silhouettes, open workshop fronts | All |
| 2. Roof off, on the map | Small doll's-house view in place | About 20 types |
| 3. Room window | Only where there is something to decide | About 8 types |

### Cutaway compared
| | Better windows only | Roof off on the map | Open fronts, no interiors |
|---|---|---|---|
| Seen without clicking | No | Yes | Yes |
| Room for detail | 300x170 px | 2x2 building = 32x32 px: 3-4 figures of 14 px | A strip of about 28x12 px: 1-2 figures |
| Fight at night | Hidden behind the window | Visible together | Visible |
| Art | Exists | New small floor per type | New front per workshop |
| Verdict | Keep for 8 rooms | **Yes, for homes and halls** | **Yes, for workshops** |

Workshops get open fronts and not hidden workers: moving every worker indoors would fill rooms and empty the streets, which is a worse trade.

## D. Ideas, ranked

### 1. Işık yalan söylemez (the light does not lie)
- **Sees and does:** At night a window is lit only if somebody is in. Silhouettes pass behind it. Chimneys smoke only while someone cooks. After a death one window stays dark; with a newborn one stays lit late.
- **Decision/story:** One look at dusk says who has not come home and which house is empty. "Why is Demirler's window dark?"
- **Builds on:** lit and unlit sprites both already prepared (render.js:122); SMOKE (render.js:22); `residents` (night.js:48).
- **Depends on:** nothing. **Size:** S.
- **Biggest risk:** the village looks darker. Porch lamps stay on.
- **Smallest version:** lit windows and smoke by real presence.

### 2. Ateş başı (first nights around the fire)
- **Sees and does:** Those who sleep at Köy Ateşi lie in a ring around it under furs and a lean-to, children in the middle. Each new house empties a place in the ring.
- **Decision/story:** You see why to build a house: these named people sleep outside. The last one to leave the ring is a small event.
- **Builds on:** `center` housing 7 (data.js:232), `homeOf` sends the homeless there (night.js:50-62). People stay `inside`, only the picture changes, so no balance effect.
- **Depends on:** animation (sit, lie down). Shares the scene with Akşam sofrası (note 8). **Size:** S-M.
- **Biggest risk:** with 20+ sleepers the ring is crowded. Draw 12, the rest as a tent.
- **Smallest version:** up to 12 sleeping figures around the fire.

### 3. Açık cephe (open workshop fronts)
- **Sees and does:** Workshops have a porch or open side. The worker stands in it, at the bench. Finished pieces pile on a small rack, raw material on the other side. An empty bench with a cold oven means no material.
- **Decision/story:** Read a stalled chain from the map. Ends the "two places" fault.
- **Builds on:** `working`, `craftBlock` (why it stalls), craft timer (world.js:1528-1536).
- **Depends on:** animation's work table, tools (Demirci). **Size:** M, per type S.
- **Biggest risk:** buildings on all four sides: workers may arrive from behind. Drawing must snap them to the front, picture only.
- **Smallest version:** smithy, bakery, sawmill.

### 4. Boşta kalan köyü yaşar (idle people use the village)
- **Sees and does:** Adults with no job stop standing about. They go to Hamam, Pazar, Çeşme, Köy Odası, Tiyatro, or home, and really go in. A job calls, they leave.
- **Decision/story:** A full bath and an empty market show what the village likes and that hands are free. Later: friendships start there.
- **Builds on:** idle share above; tourists already pick a sight, walk, look (sim/tourism.js:38-51); weddings and friendships (bonds.js).
- **Depends on:** wildcard's "no effect without a person". This is its cheap half: visitors, no labour cost. **Size:** M.
- **Biggest risk:** pathfinding for many walkers, and longer walks to the next job. Limit: 6 tiles, at most 2 visitors per building, leave the moment a job exists. `inside` also protects from enemies, so test with the bot.
- **Smallest version:** Hamam, Pazar, Köy Odası.

### 5. Aile evi (a home with a history)
- **Sees and does:** One room worth opening by day too, because an empty room still tells who lives there: beds for exactly these people, a cradle, the grandfather's axe over the hearth, a ribbon from the fair, a child's drawing. Beside it: who left when, who comes back.
- **Decision/story:** Move a **household** to another house (near work, near the well, away from the dark). Choose which one keepsake of a dead member stays on the wall; the others go to the grave. A household choice, not control of a person.
- **Builds on:** `residents`, `settleHomes` (night.js:64), `remember` memories, `tree` family records. Extends docs/fikirler.md no. 3; the home assignment part is already built.
- **Depends on:** tools (named tools as keepsakes). **Size:** M.
- **Biggest risk:** 30 houses nobody opens. Only homes with something new get a small mark, one a day at most.
- **Smallest version:** real beds, cradle, one keepsake, surname on the door.

### 6. Çatıyı kaldır (roofs off)
- **Sees and does:** Hold a key, or zoom in past 4x, and roofs fade over homes, Köy Odası, school, Şifahane, barracks. The village becomes a doll's house while the game goes on.
- **Decision/story:** At night: see who is safe while the wall is fought over.
- **Builds on:** maximum zoom is 5 (render.js:64), sprites cached per type.
- **Depends on:** 1, 2, 4, 5 first, or it reveals emptiness. **Size:** L.
- **Biggest risk:** art volume, and 32 px floors look cramped. Try one house before promising it.
- **Smallest version:** house and Köy Odası only.

### 7. Seçtiğin eşya (upgrades as furniture)
- **Sees and does:** Level III asks for one of two specialisations. Show this as an empty corner in the room with two pieces of furniture to place. The chosen one stays visible inside and as a mark outside.
- **Decision/story:** Answers "something to arrange" without a decorating game: the choice already exists and has effects, it only lacks a picture.
- **Builds on:** FEATS (sim/featdata.js), `featBox` (featview.js:11-24).
- **Depends on:** nothing. **Size:** M (art), start with 5 rooms.
- **Biggest risk:** too many objects to draw. Only rooms from group "keep the window".
- **Smallest version:** Ev, Köy Odası, Okul, Bilge Evi, Kışla.

### 8. Kışlık çizgisi (a chalk line on the pile)
- **Sees and does:** In Depo the piles are the real stock. Drag a chalk line on the grain pile: below it, workshops, merchants and animals may not take.
- **Decision/story:** How much to hold back for winter, set by looking at a pile. "We went below the line on the third day of snow."
- **Builds on:** workshops already have a reserve (`keepOf`, world.js:208, night.js:43), automatic selling (merchant.js:18).
- **Depends on:** nothing. **Size:** M.
- **Biggest risk:** a hidden stop: the bakery halts and the player forgets why. The bakery must say "çizgiye geldik".
- **Smallest version:** grain and wood. Outside, Depo shows full, half or empty.

### 9. Gerçek ders (real lessons)
- **Sees and does:** Children really sit in school each morning, then play. Pick a master to teach this week.
- **Decision/story:** That master's work is lost for some hours; the children lean to that trade. The village shapes its next generation.
- **Builds on:** children already walk to the school yard (world.js:1200); `lessons`, `graduate` (night.js:98-107).
- **Depends on:** nothing. **Size:** S without the master, M with.
- **Biggest risk:** low. Children do no work, so no balance change until the master is added.
- **Smallest version:** children go in for the first third of the day.

### 10. Kışla duvarı (muster at the barracks)
- **Sees and does:** One peg per guard: spear, shield, armour. At dusk pegs empty, at dawn they fill. A peg that stays full means a wounded guard; one that stays empty, a loss.
- **Decision/story:** With crafted gear: who gets the one good shield tonight.
- **Builds on:** `guardsOf`, barracks room. **Depends on:** tools (guard gear). **Size:** S picture, M with gear.
- **Biggest risk:** guards must not lose time at dusk. Picture only, no detour.
- **Smallest version:** pegs that follow the guards' real state.

## E. Buildings that cannot be entered

| Group | What fleshing out means | Interior? |
|---|---|---|
| Köy Ateşi | Idea 2 | No: open air is better |
| Tarla, bahçe | Growth stages, tools at the edge, sheaves waiting to be carried, scarecrow, lunch in the shade | No |
| Ağıl, arılık | Animals already move (render.js `herd`). Add an open shed where they sleep, the shepherd leaning on the fence | No |
| Kil ocağı, mines | Belongs to the mine layer | Mine designer |
| Duvar, sur, kapı | **A wall with memory:** patches where it was broken, the night's marks. Gate open by day, barred at night | No |
| Köprü, baraj | Baraj: a visible sluice wheel somebody turns before the flood | No |
| Çeşme, park, fener | Meeting places for idea 4 | No |
| Anıt, mezarlık | Already open the chronicle and the dead. Visitors on the anniversary of a death | No |
| 5 wonders | Only Ulu Divan could have one: the council meets there. Others are to be seen from outside | 1 of 5 |
| Güç direği, volan, pompa, lamba, tünel, yol, çiçek | Nothing. Movement outside is enough | No |
| İcat | The inventor's trial in front of it (note 7) | No |

**Enterable today, but the window should go:**
- **Towers (9):** nobody is ever inside. Replace with notches on the tower for kills (`b.kills` is stored), and a trophy after a warden falls.
- **Machines and power (about 14):** the panel already says more than the room.
- **Durak, havaalanı:** people waiting belong on the platform, on the map, with sacks from `b.hold`.

**Keep the window (8):** Köy Odası, Ev, Depo, Bilge Evi, Mucit Atölyesi, Okul, Kışla, Demirci. The rest keep today's room without the "İçeri gir" button until idea 4 gives them visitors.

## F. Order
1. Light and smoke tell the truth, no double person, no button on empty types (S)
2. Ateş başı, children in school (S-M)
3. Open fronts with the smith, together with animation and tools (M)
4. Idle visitors, measured with the bot (M)
5. Aile evi, furniture, chalk line (M each)
6. Roofs off: one-house trial, then decide (L)

## G. Rejected
- **Staff in all 35 empty types:** would take dozens of workers from a 60-person village and change the balance only to fill a picture.
- **Fake people in rooms:** the school already does this; it is what makes rooms feel false.
- **All workers hidden indoors:** empties the streets.
- **Free furniture placement:** a decorating game with no consequence.
- **Separate stock in each Depo:** realistic, but turns into hauling management and breaks every "do we have enough" check.
- **Rooms for towers, walls, bridges:** nothing to decide or see there.
- **Pausing the game indoors:** hides the emptiness, does not solve it.
- **A midday break at home for everybody:** fills homes by day but costs work time every day. Maybe in winter only, later.

## H. Questions
- **Mine:** you put miners `inside` with their own branch. May I drop the three pit rooms and let your cross-section replace them?
- **Initiative:** yes, a sketch can hang on Köy Odası's wall, one board, at most three. Minutes waited does not exist; visitors (idea 4) would give a "found it full" count instead. Is that enough?
- **Tools:** can a tool keep its maker's or owner's name? Then it can be the keepsake at home. Where does the guard's gear hang: barracks or home?
- **Animation:** yes to one shared action table. By day nobody truly stands inside. Can a worker be drawn in a 28x12 px porch?
- **Bottom bar:** should "roofs off" sit with the map layers, or be a held key?
- **Inventions UI:** can clicking the bench or lectern open that idea's page, so rooms become doors to your screen?
- **Wildcard:** split it this way? I take visitors (no labour), you take crews (labour). Same fire scene for the ring and the evening table?
- **For the owner:** is it fine to remove "İçeri gir" from towers and machines? Is a map view (roofs off) worth more to you than a detailed window?

## I. Not checked
- How the open fronts look with the existing building art.
- Frame cost of roofs off and of visitors.
- Whether any balance rule depends on idle villagers standing outside.
- **Side finding, not my topic:** `node test/sehir.js 3 64 180` crashed in `startDusk` (world.js:1898 → land.js:153): the forecast named a core that could not be found. Four other seeds (1, 2, 4, 7) and seed 5 ran through. Cause not investigated; whether a player can hit it is unknown.
