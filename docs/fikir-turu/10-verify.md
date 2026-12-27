# 10. Verifier

Independent check. Paths under `public/src/`. **[R]** = read in code, **[M]** = run headless from `../dogrula` (nothing written in the game folder), **[J]** = my judgement. Nobody has played these ideas.

## Part 1. 25 claims

### Partly true: the design must change its wording
| # | Claim | Verdict and evidence |
|---|---|---|
| 1 | `findPath` can serve an underground floor | **Partly.** The search takes any cost function (`sim/path.js:50`) and works on a dug corridor: 67 steps on a 256 map, 0.015 ms [M]. The *walking* does not: `walk` is tied to `walkCost`, surface regions, wear and lairs (`sim/world.js:1258-1284`, 562-604); `goTo` under rock returned "blocked" [M]. The goal test also accepts a diagonal neighbour, so a face behind rock can count as reached (empty path returned [M]). Own walk and reach code is needed |
| 2 | Rail drawing can be reused | **Partly.** Only the strokes. `tracks()` (`render.js` ~664-672) draws ordered `l.path` of stop-to-stop lines; no forks, `under` lines skipped, both ends must be a stop or camp |
| 3 | Pose can follow existing work progress | **Partly.** Pose uses wall time today (`render.js:618-621`). `j.t` exists for gather, craft, build and heal, but not for research and invention, and is reset for each load (`sim/world.js` ~1541). `v.toil` (1491) advances in every normal job and is the safer clock |
| 4 | Old saves need no version change | **True with a condition.** Load refuses any other version, so it must stay 1. New fields on villagers, buildings and lodes survive by themselves; a new **world-level** key was lost on save and load [M] unless added to `PLAIN`/`ARRAYS` (`sim/world.js:60-68`) with a default |
| 5 | A plan short of wood blocks later plans | **True for raw goods** (`sim/world.js:774-786`): with 35 wood, a house (40) ahead of a field (25) stopped both; the field alone was built [M]. A shortage of refined goods only skips refined plans |
| 6 | The bot builds no mine | **True for `test/bot.js`, false for `test/sehir.js`,** which builds mine, shaft, open pit, stops and lines. Mine changes can be measured there |
| 7 | Road 0.5, grass 1, forest 1.5 | True but incomplete: trails .85/.7, avenue .4, corruption x1.6, ramp 2, lair 9 (`sim/world.js:542-552`) |

### True
| # | Claim | Evidence |
|---|---|---|
| 8 | A pit silently switches lode | `sim/goods.js:30-36`, reach 2. Coal ran out, next dig gave salt; only "K tükendi" was reported [M]. Possible sites with more than one lode in reach: 15.5% on 64 maps (20 seeds), 7.0% on 192 (4 seeds); different ore 13.7% / 6.0% [M, all techs known, every tile counted, not only buildable ones] |
| 9 | Villagers inside by day are thrown out | `sim/world.js:1436`; gone after one step [M]. See Part 1b |
| 10 | Keskin Aletler takes its material up front | `sim/world.js:330-337`; stock 100/100 became 70/60 at the start [M]. Cancelling refunds it |
| 11 | A queued rival is refused while the success sound plays | `sim/ages.js` ~60, `tech_ui.js` ~86; the call returned false [M] |
| 12 | Queueing adds all prerequisites | `sim/ages.js:56-62`; one late tech queued 22 [M] |
| 13 | Tools give +30%, plough +25%, village-wide | `sim/world.js:311`; wood 3.6 s became 2.77 s [M]. Pits hold their own 1.3 (`sim/goods.js` ~51) |
| 14 | Passage is 1x1 only | `sim/trails.js:12` |
| 15 | Favour is one flag per tile, served first | `sim/world.js:1351-1356` |
| 16 | An abandoned mine is in every ruin set | `sim/world.js:437-441`; placement can fail after 400 tries |
| 17 | Creatures head for the centre | `sim/world.js:1679` |
| 18 | The archer tower always shows a guard | `art.js` ~220 |
| 19 | Two buildings are named Güneş Kulesi | `sim/data.js:282`, `sim/moderndata.js:44` |
| 20 | A forest tile is 1 or 2 trees, changing at 12 wood | `render.js` ~151-156 |
| 21 | `b.kills` exists and is saved | `sim/world.js:1738`; trap damage not checked |
| 22 | Alt+number is ignored | `main.js:763` |
| 23 | Villagers walk through a gate | `sim/world.js` ~545 |
| 24 | Rock gives no ore (gold by chance with one tech) | `sim/world.js` ~1554-1561 |
| 25 | The shaft costs 15 iron; three strata need `deepmine` | `sim/minedata.js`, `sim/mining.js` |

Name clash: **"Yadigâr" is already used** for relics (`saga_ui.js:56`, `lord.js:127`, `guide.js:94`, `sim/data.js:843`).

## Part 1b. Round 3 claims

### Heavy ore and rail (note 1, round 3)
- **Inputs are right [R]:** 3 ore in 5.5 s, up to 3 digs a trip, one more per 5 tiles (`sim/data.js:113, 159`, `sim/world.js:1241-1244`), speed 2.4, smelter 2 ore in 7 s, miners stop near 60 in stock.
- **The table recomputes [arithmetic]** (`../dogrula/tasima.mjs`, two people, no tool tech): today 45/45/41/33/26 and rail 58/55/51/47/42 match exactly. By hand I get 50/41/30/22/16 against their 47/39/28/21/16, probably turning time they added. The conclusion holds.
- **The weak point is the comparison at equal distance.** Today only pit to depot counts. The new distance adds the way from the face. A pit 3 tiles from a depot gives 45 today forever; with the face 10 tiles in (distance 13) it gives about 27-29 by hand. So "day one is unchanged" is right and the later drop is larger than the table suggests, about 35-40% until a rail exists.
- Basket 6, tub 24, 60% pace and 4 s tipping are guesses. No run tests them.
- "Old pits keep today's carrying" means two carrying rules side by side, for good.

### People inside by day (sceptic, note 3)
- **Possible, and a precedent exists:** a scared or resting villager already stays in (`sim/world.js:1425-1436`).
- **It is not one exception.** `updateVillager` returns early for anybody inside, so a visitor takes no job and heals 0.4 hp a second. In a test with the "scared" timer set artificially long, one stayed in a Pazar from midday through dusk and night into the next morning, and went from 10 to 38 hp [M]. A visit needs its own end time, an exit at dusk, no free healing (or a decision to allow it), and a labour check.
- `inside.js` labels such a person "Dinleniyor"; each room needs its own word and place. Rule S, five good rooms M.

### Frozen river (note 8, round 3)
- **True:** water is never walkable except at fords and spans (`sim/world.js:544, 554`), and fords cost 2.
- **"All 12 runs had a river" holds only for the valley map they used.** Islands had no river in 3 of 3 seeds; valley, coast and highland had one in 9 of 9 [M, 64]. On islands the idea does nothing.
- **"Keep the river as your moat" is weaker than it sounds.** Every river map I made had fords (12-18 ford tiles) [M], and enemies use them already. The freeze removes the choke points; it does not open a closed river.
- **Rebuild cost is small.** Rebuilding regions took 0.1-0.7 ms on 64 and 4 ms on a 256 map [M]. The enemy field was not timed. `waterMoved()` (`sim/river.js:142`) already does this reset.
- Hidden work: both cost functions, enemy pace on ice (`sim/world.js:1695`), ground repaint in mid-season, dams, docks, bridges, and units on ice at thaw. If ice is derived from the day, no save field is needed. Broken strips do need one.
- Only 2 of their 12 bot runs reached winter, so balance cannot be read from the usual bot runs. Size M is fair.

### Swapping one part (note 7, round 3)
- **Numbers confirmed [R]:** pairs quarrel 30%, indifferent 38, fit 22, fit very well 10; base 55%, 16 points a step; hence 39 / 71 / 87%; the inventor ignores you 18% (`sim/inventions.js:32-34, 134`, `sim/data.js:759`). A trial teaches power-body and power-job.
- **Two things the note omits.** The inventor already avoids known quarrels (weight 0.2) and prefers known good pairs, so swapping gains less in a late game than the percentages suggest. And `design()` rejects forbidden power-job pairs, water power on a dry map, and combinations already made or failed; a swap must repeat all of these. Devices are looked up by their combination, so a duplicate would make two inventions share one entry.
- `inv.work` is a plain saved object, so no save risk. Material is paid when work starts, so the swap is a second payment. Rule S, bench screen M. Merged devices have three pairs; leave them out.

## Part 2. Large ideas: real size [J]
| Idea | Their size | Mine | Touches and hidden cost | Must come first |
|---|---|---|---|---|
| Mine floor seen from above | L | **XL**, or L for one floor on one new Maden | New world-level store (add to `PLAIN`), own walk and reach, miner state, own painter and cache for WebGL **and** Canvas, layer-aware clicks. Distance rules (enemies, dogs, fog, light, minimap) know no layer, so a person below must count as `inside`. `test/mining.test.js` pins present behaviour | Clear source rules, then one still picture |
| Rail to the Depo, heavy ore | M | **M-L** | Lines need two stops, so this is a new kind of line; no forks. Balance run with `test/sehir.js`, whose bot must learn to lay track | Mine floor. Ship both together |
| Eski ocak | M | **M only after the floor** | It needs the whole floor view | Mine floor |
| Tools made and worn, Demirci | M-L | **M-L** | The bonus is one global line (`sim/world.js:311`) plus a separate 1.3 for pits; needs grade per person or farm, counts saved, a grant for old saves | Same-bot run, before and after |
| Split figure | M-L | **L** | 22x23 px one-piece sprites; the key already multiplies skin, hair, trade, pose, load, age. Children, riders, both drawing paths. Atlas is 8 pages and rebuilds when full | Work clock (S), frame timing |
| Rotating plough rows, own cow | M | **M**, cow another M | Farm sprite states; the pen draws animals only as decoration around itself | Work clock |
| Villagers who propose or build alone | M | **M-L** | Trouble records, `asks` limits, saved trust, refund, path changes | Trouble record |
| Back door | M | **M** | Buildings are impassable in `walkCost`; changes regions, `siegeCost` and art | Decision on what enemies may do |
| Rooms opening in place | M-L | **M-L** | `inside.js` has 300x170 art in its own canvas; it must be drawn over a moving camera | Day visitors, or rooms stay empty |
| Fire scene, honest lights | S-M | **M** | Sleepers have no position while `inside` | none |
| Bar order | S | **S**; shelf and path card M | Tab tables, guide texts | none |
| Inventions page | M | **M-L** | 13 needs, before/after art; no rule changes | none |

**Shared traps:** `test/invent.test.js:72-76` fails when two sim files define a method with the same name. Maps go up to 384 ("Kıta"), not 256. `test/bot.js` builds no mine, wall or gate.

**Order by dependency:** bar order, source clarity and work clock; then tools; then floor with rail; then Eski ocak.

## Part 3. The dusk crash: cause found, reproduced
**Reproduced [M]:** `node test/sehir.js 3 64 90` failed with `Cannot read properties of undefined (reading 'x')` at `passOf` (`sim/land.js:153`), from `approach` (163), from `startDusk` (`sim/world.js:1898`).

**Cause**
1. The lord prepares a night plan and the "Hazırlığını boz / Pusu kur" question opens.
2. The last living core goes out by day. `riftClosed` (`sim/after.js:36`) or `carryOn` (`sim/after.js:9`) empties the forecast but leaves the plan and its question open.
3. The player answers "Hazırlığını boz". `onPlan` (`sim/lord.js:77`) restores the old attack list and, with no living core, writes `[undefined]` as its origin.
4. Dusk looks up that core, finds none, and fails.

In a traced run of the same seed (day 17) the state arose exactly so: rift closed at clock 5.15, plan revealed 5.75, answer at 6.0. That run ended before dusk. A small script (`../dogrula/cokme.mjs`, state set up by hand) then went through dusk and gave the same error.

**Can a real player hit it? Yes**, only after victory, in two ways: closing a rift by day, or winning by day with the question open and choosing to continue. Only "Hazırlığını boz" triggers it; "Pusu kur" and no answer were clean [M].

**What the player would see**
- One failed step at dusk, then one per planned enemy at night (34 and 38 in the script). No attack comes. The next day starts normally [M].
- The rest of the dusk routine is skipped: iron and powder issue, hall, nomads, allies arriving [R].
- The main loop catches errors and shows a drawing-error message (`main.js:1672-1674`) [R]; I did not watch it in a browser.
- Saving and loading in between does not cure it that evening [M].

Six other seeds (1, 2, 4, 5, 6, 7; 100 s each) did not hit it, so how often it happens is unknown. Not fixed, as asked.

## Not checked
Frame cost of any new drawing, atlas use with a split figure, trap damage and `b.kills`, enemy field cost on big maps, and round 3 notes that appear after this file. Note 6 round 3 was still a draft.
