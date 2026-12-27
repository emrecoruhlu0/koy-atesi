# 1. Mine layer: notes

> Superseded in part by 1-round2.md: the recommended layer is now a top-down floor with a small side-cut strip. The mining.js line numbers were 66 too high in the first version and are corrected here.

All claims about today's game were read in the code, file:line under `public/src/`. Numbers marked (est.) are my arithmetic, not measurements. Nothing was run.

## What happens today

- **Rock never gives ore.** A stone tile gives stone (plus an occasional gold coin with the gold vein tech): sim/world.js:1554-1561. Ore only comes through `mine`, `openpit`, `shaft`, `derrick`.
- **But a pit gathers by proximity.** `lodeOf` takes the nearest diggable lode within `MINE.reach` = 2 tiles (sim/goods.js:30-36, sim/data.js:159). The player never picks it. When it runs out, the pit moves to another lode in reach with no question. This is very likely what the owner means by "any ore around a rock".
- **By-products are dice.** Basins roll for them below the top layer (sim/mining.js:61); level II "Damar gözcüsü" conjures gems at 5-7% (sim/featdata.js:48-50). Nothing on screen shows where they came from.
- **Mines stop for a hidden reason.** Unless the pit is prioritised or pushed, or the stone store is full, miners only go while that good is under min(60, 40% of the cap) (sim/goods.js:60, `USES.stock`). `pitLines` never says so (sim/mining.js:98-105). A mine with nobody in it looks broken.
- **Nobody goes in.** A miner walks to the edge of the building and works there (sim/world.js:1483-1491). The interior is a fixed 300x170 picture with four work spots (inside.js:76-78).
- **Depth already exists in the rules:** three strata with amounts (sim/minedata.js:5-13), support planks, risk, gas, ventilation, lift (minedata.js:16-17, mining.js:66-85). It is shown as three bars (main.js:1524-1528). The layer should *show* these rules, not add a second set.
- **Being underground is already solved for `v.inside`:** hidden and unhittable (sim/tunnels.js:28-32, render.js:484).

## The layer: four structures compared

| | A. One shared underground map | B. Top-down floors per mine | **C. Cross-section per basin** | D. One cross-section strip for the whole village |
|---|---|---|---|---|
| Picture | A second map under the first, same x,y | Small rooms, one floor per stratum | Side view: sky strip on top, shaft, three strata below | One long side view of everything |
| Reads at a glance | Position yes, depth no | Depth no, player flips floors | **Depth, water, air, danger all at once** | Depth yes, but a 2D map does not flatten to a line |
| Freedom of layout | Highest | High | Medium | Low |
| Path cost | Joins the main grid: `findPath` buffers are N*N (path.js:53) and a dug tile clears regions and unreachable (world.js:1558-1559), so constant digging means constant refloods of up to 2 x 65,536 tiles on a 256 map | Small private grid | **Private grid, 48 x 24 = 1,152 cells, about 1/57 of a 256 map** | Private grid, wide |
| Save | New N*N array in `ARRAYS` (world.js:60), always present | Per floor | **Lives inside `lodes`, already saved in `PLAIN` (world.js:61). Untouched basins store nothing** | One array |
| Drawing | Second terrain painter, plus a layer test for every unit, enemy and click | New top-down wall art | **One still canvas repainted when a cell changes, sprites on top. Drawn instead of the map, not on top of it** | As C, wider |
| Main risk | Two maps to run; mostly empty rock; every distance check (`threatened`, towers, picking) needs a layer | Still looks like a room | Less layout puzzle than top-down | Surface positions stop making sense |

**Pick: C**, plus surface links between basins so it still feels like one underground.

Why C over A, although A is the most literal reading of "a separate layer":
1. The existing rules are vertical (strata, lift, supports, water, gas). A top-down map hides exactly that.
2. Villager sprites already work in a side-on room (inside.js:196-203).
3. A second full map asks the player to run two villages.
4. What A does better is linking places. C gets that from **Ana galeri** (idea 8), using the existing `under` route type (routes.js:41-44) and tunnel links.

### How C is built
- **One section per basin, not per building.** Two shafts on one basin open into the same section. Their column comes from their map position along the basin's long axis (`growBasin` grows a slanted strip, mining.js:30-37). So where you build on the surface matters below.
- **Grid 48 x 24**, eight rows per stratum. Cell kinds: soil, rock, ore, by-product, water, gas pocket, hollow, special.
- **Ore cells add up to the existing numbers.** Units per ore cell 3 / 6 / 12 by stratum gives 450/3 = 150, 900/6 = 150, 1600/12 = 133 cells for iron (est.). Three units is also today's yield per dig (data.js:159). `q.lay` stays the total, so panels, prices and tests keep their meaning.
- **Layout is seeded** with the separate `dice(seed, ...)` used by `placeBasins`, so the map's own random sequence is unchanged.
- **Miners** get `v.inside = pit id` and a cell position. They need their own branch beside `v.tun` (world.js:1425), because the normal `v.inside` branch pushes people out by day (world.js:1436).
- **Same simulation whether watched or not.** Only drawing depends on the view. Otherwise looking at a mine would change its output.
- **The foreman digs by himself.** With no orders he takes the nearest ore, props as he goes, and aims at today's output. The bot, old saves and uninterested players lose nothing. Player orders are an improvement, never a duty.

### Getting in and out
- Double-click a pit or press "Ocağa in" (double-click already enters buildings, main.js:710). The camera sinks down the shaft; Esc or a click on the sky strip comes back up.
- The game keeps running. The sky strip shows the real hour, weather and any fight at the mouth. The alarm and top bar stay.
- Technical note: `Renderer.frame` drains `w.fx` and triggers sound (render.js:423-425), so the mine view must drain it too.

### Today's buildings, basins, saves
| Today | In the section |
|---|---|
| `mine` on a basin | Sloping mouth, top stratum only (same as `depth` 1 now) |
| `mine` on a small lode | Same view with one shallow stratum, run by the foreman, no planning tools |
| `openpit` | Bites the top stratum from above as a stepped crater. No roof, no collapse. Destroys galleries in that stratum |
| `shaft` | Vertical shaft with ladder; powered lift as now; third stratum still needs `deepmine` |
| `derrick` | A pipe into an oil pocket, no people |
| Iron sight (endless), exhausted lodes with `deepmine` | One thin seam that never ends. No planning |
| `geology`, `ventilation`, `deepmine` techs | Kept. They reveal cells, move air, open the third stratum |

**Old saves:** no version change. On first opening, cells nearest each shaft are marked dug until the ore left equals the saved `q.lay`. The player finds a mine that looks as worked as it really was. `bare`, `shut`, `push` carry over.
**Size:** 1,152 cells, run-length packed like the other arrays (world.js:68): under 2 KB per opened basin (est.).

## Clear gathering on the surface

One rule for the whole game: **you get what the tool hits.**

| Source | Gives | When |
|---|---|---|
| Rock tile | Stone | Always |
| Small lode, visible outcrop | That one ore | Only with a Maden bound to it |
| Basin | What the dug cell shows | Only through a pit, by stratum |
| Clay pit, trees, etc. | As now | As now |

---

# Ideas, ranked

### 1. Vurduğun çıkar (you get what you hit)
- **Sees and does:** When placing a Maden, a line snaps to one lode and the label says "Kömür, 260". The pit stays bound to it; the player can change it in the panel. When it runs out, the pit flags and asks. The panel states why nobody is digging: "Köyde yeterince cevher var (60)", with a "Kazmaya devam" button. Miners carry a visibly coloured load.
- **Decision:** Which lode, and whether to stockpile past the default.
- **Builds on:** goods.js:30-36 and 60, mining.js:98-105, `b.first`/`b.push`.
- **Depends on:** nothing. **Size:** S.
- **Risk:** Asking at exhaustion could nag. One flag on the building, no popup. If ignored for a day, today's automatic switch happens and is announced.
- **Smallest version:** Bound lode, line on placement, reason line in the panel.

### 2. Kesit (the cross-section you go down into)
- **Sees and does:** The whole mine from the side, real miners climbing down, walking to the face, swinging, hauling. By-products are cells you can see: gold flecks inside copper.
- **Story:** At dusk you watch the last miner climb while the village shuts its gates above.
- **Builds on:** strata, `inside.js`, `v.inside`, `sim/minedata.js`.
- **Depends on:** 1. **Size:** L.
- **Risk:** Output drifts from today's because walking and barren rock now cost time. Calibrate the foreman against `test/sehir.js` with the same bot before anything else is added.
- **Smallest version:** Foreman only, no player orders, one basin type, real miners in real cells.

### 3. Kazı planı (draw the gallery, choose the pillars)
- **Sees and does:** Drag to mark a gallery; miners dig it, as they do surface plans. A wide hollow needs holding up: prop it with planks, or leave ore standing as pillars.
- **Decision:** Take all the ore and pay planks every day, or leave part of it in the ground for free. Straight for the gold flecks, or follow the vein?
- **Builds on:** `PIT.prop`, `b.bare` (mining.js:70-85), plan brush.
- **Depends on:** 2. **Size:** M.
- **Risk:** Becoming fiddly. Two tools only: gallery and pillar.
- **Smallest version:** Gallery drag plus "do not dig here".

### 4. Ocak ambarı (store at the shaft foot)
- **Sees and does:** A room dug below, holding two things: ore waiting for the lift, and supplies (planks, food, lamps). Crates and sacks fill up visibly.
- **Decision:** A stocked store lets a crew stay down overnight and survive a cave-in. That food and wood is not in the village. Ore below is not village stock until it is raised.
- **Builds on:** `b.hold` on stops, limit 300 (routes.js:15-21).
- **Depends on:** 2. **Size:** M.
- **Risk:** Player thinks goods vanished. The top bar tooltip lists "ocakta bekleyen".
- **Smallest version:** Ore buffer only, then supplies.

### 5. Ocak rayı (rails and carts, proposed by miners)
- **Sees and does:** Miners carry on their backs until a gallery is long and well trodden. Then one says: "Bu yolu günde kırk kez yürüyoruz, ray döşeyelim mi?" The route glows with cost and saving. Yes: they lay it tile by tile. Carts roll, one pusher, dumping at the store.
- **Decision:** Wood and iron now for output later; rails tie you to that gallery.
- **Builds on:** trodden paths (`tread`, `passSpots`, trails.js:8-21), rail cost and lines (routes.js:55-73).
- **Depends on:** 2, and the villager-ideas designer. **Size:** M.
- **Risk:** Just a speed bonus. It must change the picture and allow distant faces that are pointless on foot.
- **Smallest version:** One straight track, one cart, player-placed or suggested.

### 6. Göçük ve kurtarma (cave-in and rescue)
- **Sees and does:** The daily hidden dice become signs: dust, then cracked props, then a fall. Miners behind it are trapped, alive and tapping. Everyone digs, or a second shaft reaches them from the other side.
- **Story:** Named villagers, a clock, family at the mouth. The rescue enters the chronicle.
- **Decision:** Pull the crew out at the first crack, or finish the vein? Stop the village for the rescue before nightfall?
- **Builds on:** `shaftTrouble`, two-day closure, injuries that never kill (mining.js:72-78).
- **Depends on:** 2, better with 4. **Size:** M.
- **Risk:** Feels unfair. Always at least one visible warning, and keep "accidents never kill" as the default.
- **Smallest version:** Two warning stages, then trapped for at most the two days it is closed today.

### 7. Kök (the darkness has roots)
- **Sees and does:** In the deepest stratum, a purple root of the nearest living core runs through the rock. Unlit galleries near it slowly darken; lamps hold it off. Miners can cut it.
- **Decision:** Cutting weakens that core for a few nights, for example no spreading, but it bleeds creatures into your mine first. A second way to fight besides light towers and raids.
- **Builds on:** cores, `corrupt`, `lit`; replaces idea 7 "Gölge madeni" in docs/fikirler.md:81.
- **Depends on:** 2, lamps. **Size:** L.
- **Risk:** Skipping the surface war. It never kills a core, and each root regrows.
- **Smallest version:** Root visible in stratum three; cutting stops that core's spread for two nights.

### 8. Ana galeri (join mines to each other and to the village)
- **Sees and does:** From a section's edge, order a main gallery to another basin or a village stop. On the surface a dashed line shows it. Goods and people travel below, safe at night.
- **Decision:** A long dig instead of a defended surface line. But every mouth is a door: Kazıcı (burrower) raids may come out of it inside your walls.
- **Builds on:** `under` lines (routes.js:41-44, 130), `tunnel`, burrower dig field (world.js:1681).
- **Depends on:** 2, 5. **Size:** L.
- **Risk:** Makes the late metro pointless. Goods and miners only, slow, one track.
- **Smallest version:** Basin to village stop, goods only.

### 9. Su ve hava (water and air)
- **Sees and does:** Break into a wet cell and water runs to the lowest gallery. Bail it, pump it, or sacrifice the bottom. Air thins with distance from an opening; a second shaft creates a draught, drawn as drifting lamp smoke. Coal holds gas pockets.
- **Decision:** Second shaft or ventilation tech? Drain or abandon?
- **Builds on:** damp soil (river.js:97), pumps (machines.js:153), gas and vent factors (minedata.js:17).
- **Depends on:** 2, 3. **Size:** M each.
- **Risk:** Two more systems at once. Water first; air only slows work, never harms.
- **Smallest version:** Water cells flood what is below them, one pump clears it.

### 10. Yerin altında ne var (finds besides ore)
- **Sees and does:** Rare hollows, hinted by a different sound or colour one cell before: a mushroom cave (food), a warm spring (rest place below), old workings with rails and a dead miner's diary.
- **Story:** The "Terk edilmiş maden" ruin (data.js:688) becomes an already dug section you clear and reopen.
- **Depends on:** 2. **Size:** M.
- **Risk:** Loot boxes. At most one or two per basin, each changing how that mine is used.
- **Smallest version:** Old workings only.

### 11. Gece aşağıda (night shift below)
- **Sees and does:** At dusk choose per mine: come up, or seal the mouth and work through. The sky strip shows the attack passing overhead.
- **Decision:** Night output and safety for miners against fewer hands above, and tired people tomorrow. If the mouth is smashed they need rescue.
- **Builds on:** night shift and tiredness (night.js:18-30, 82), `glow`.
- **Depends on:** 2, 4 (food below), 6. **Size:** S once those exist.
- **Risk:** Hiding everyone underground. Only the crew's places, only with food stored.
- **Smallest version:** One toggle per shaft.

## Order I would build
1 → 2 (foreman only, measured against today) → 3 + 4 → 5 → 6 + 11 → 7. Ideas 8, 9, 10 after the owner has played it.

## Rejected
- **Full second map (A):** cost and split attention, see table.
- **Better mine room only:** does not answer "go down".
- **Lamp oil as a new good:** another number. Lamps cost wood or coal once.
- **Lethal gas and suffocation:** breaks the "accidents do not kill" promise for little gain.
- **Surface houses sinking over hollows:** basins are often built over late; punishes choices the player could not see.
- **Hand-steering a miner:** against the rule that villagers are never controlled one by one.
- **Seeing every ore cell from the start:** removes discovery. Seen: cells next to a hollow, plus one stratum with `geology`.
- **Separate hidden output when not watched:** results would depend on looking.

## Open for the owner
1. Side view (C), or does "layer" mean a top-down map to him? This decides everything else; show him one still picture of each.
2. May a cave-in ever kill?
3. Should miners come up every evening by default? My answer: yes.

## Not checked
Frame time of any of this, bot results, the feel of 48 x 24, `gl.js` limits beyond the `touch(c)` rule in docs/gelistirme.md, core regrowth and spread numbers.
