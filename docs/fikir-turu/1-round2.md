# 1. Mine, round 2

Read-only work, nothing run. "Arithmetic" and "est." are mine, not measured.
Correction: the mining.js line numbers in my round 1 note were 66 too high (found by tools). Fixed there; the claims did not change.

## 1. I change my recommendation: top-down floor, with the side cut as a small strip

Round 1 chose the side view. After playing both through in my head, I think it was the better *explanation* of a mine and the worse *place to play*. The owner asked for a layer to go down into and rails to build. That is the top-down floor.

### The same evening from the player's seat (imagined, not played)

| Moment | Side view | Top-down floor |
|---|---|---|
| Minute 0, press "Ocağa in" | Camera sinks past the grass. Best single moment of either | Map darkens, only lamps show; building outlines above stay as faint chalk. You know where you are |
| Minute 1, look round | Whole mine, three strata, at once | One floor. The rest is unknown black rock |
| Minute 3, choose where to dig | Left or right, up or down. Few real choices | Follow a winding vein, cut across, leave pillars in a pattern |
| Minute 6, lay a rail | A straight line along a gallery. Two or three possible rails per mine | Curves, forks, a second face, a passing place. Where you put the store decides the network |
| Minute 10, trouble | Water visibly pours down; the cave-in sits between crew and shaft | Rescue has a direction: dig round from another gallery. Water is a spreading pool, its fall is not seen |
| Minute 15, dusk | Enemies walk across the strip over the miners' heads | You see no surface. An alarm and the strip must tell you |
| Minute 30, second basin | Another separate picture | Dig toward it, tile by tile, on the real map |
| Hour 3 | Seen it; it works like a gauge | Still a place with a layout you made |

### What only one of them can do
- **Only side view:** all depths at once; gravity (water, lift, falling rock); attack above and work below in one picture; the descent.
- **Only top-down:** rail networks with forks; store placement as a puzzle; pillar patterns; darkness pushed back in every direction by lamps; galleries that really lead under the wall, the river or the next basin; burrowers arriving from a true direction.

The top-down list contains what the owner asked for. The side list is mostly about *reading* the mine, and a small picture can do that.

### The structure now
- **One underground with the same x,y as the surface**, stored only where someone has dug. It feels like structure A from round 1 without storing a second full map.
- **Three floors** = the three strata. A basin's ore lies under its surface vein and spreads to about 48 tiles per floor, at about 9 / 19 / 33 units a tile for iron (arithmetic from 450 / 900 / 1600).
- **A narrow side-cut strip** at the screen edge replaces the strata bars (main.js:1524-1528): sky and hour, three floors, people on each, water, danger. Click a floor to go there.
- **Descent:** the strip fills the screen for a second while the lift goes down, so the best moment of the side view stays.

### Cost, corrected
- Round 1 said a shared map would keep clearing the region cache. That is true only if the underground lives in `terrain`. Kept separate, it does not.
- `findPath` takes any cost function (path.js:50). Rock = impassable means a search visits only dug tiles. Lines already do this for `under` routes (routes.js:41-42).
- Rails are stored as map tiles (`l.path`) and drawn from them (render.js:664-668), so the drawing can be shared. Villagers, carts and lamp light also have surface drawing to reuse.
- New work: cave floor and rock-wall painting, floor switching, clicks per layer. The ground painter reads `w.terrain` (render.js:95-115), so the floor needs its own.
- Save: a list of dug tiles; 300 tiles is about 2 KB (est.). Old saves have no such key; tiles nearest each shaft are marked dug to match `q.lay`.
- Miners keep `v.inside`, with their own update branch, as in round 1.
- **Weak side:** an ugly or too dark floor is worse than none. One finished still picture must come before any rule work.

### First version worth playing
One floor (top stratum), one basin, foreman digging by himself, player may draw a gallery and lay a rail, strip shows only that floor.

## 2. Conflict A, settled with tools: picks, iron, carts
1. **Iron picks speed the middle floor up, they never gate it.** Ore needs only a Maden (data.js:270); iron needs a Dökümhane, age 1, and coal (data.js:141, 274); a Kuyu Ocağı already costs 15 iron (minedata.js:22). No lock at the start. A late lock is possible with a gate: small lodes gone, iron spent, picks worn, remaining ore on the closed floor. Only the Pazar would help, and it needs gold.
2. The iron pick **earns** today's richness bonus (x1.3, x1.7, minedata.js:16). Without it every floor runs at top-floor pace.
3. **Hard-rock bands** you can see: a rough pick is about 4x slower there. They cross the short route and never enclose all the ore. Go round, or bring iron.
4. Old saves with a shaft receive iron picks on load.
5. Handcart and tub: same wheel, same push pose, two objects. The handcart is on the tools rack; the tub is paid for with the rail.
6. **One supply line per mine** (tools' condition, accepted): props, picks and lamps are one "ocak takımı" in the Ocak ambarı, not three upkeeps. It takes over today's daily plank charge.

Losing argument (tools): a requirement is a clearer goal than "slower", which can become one more unseen percentage. It lost because a bad ore layout could close a floor for good, and because the hard-rock band is visible and leaves a choice.

## 3. Attack on 4 (tools)
- **"No trip is simulated" undoes the point.** A pick that appears in the hand anywhere is a hidden number again. *Accepted by tools:* swap at a depot when dropping a load, never an extra trip; until then they use the rough one.
- **Weakest: Alet Rafı as step 1.** By its own numbers, 30 users need about 6 sharpened kits a day, so 12 wood and 12 stone. That is never scarce, so "which family first" is not a decision; the bench runs itself. *Instead:* keep the sharpened grade as scenery with one bench worker and put Demirci in the same step, because iron is where the choice starts.
- **"Day-one strength equals today's" holds for about five days,** then the free set wears out. If the bench is unstaffed, an old village gets quietly weaker. The warning should name the bench.
- Checked and right: pits have their own 1.3 (goods.js:51); the +2 carry does not reach pits.

## 4. Attack on 8 (wildcard)
- **Weakest: Karanlık derine çekilir as a post-victory feature.** Its own section 2d infers that much of the late game comes after the darkness is beaten, and bot games ended early, so many players may never see it. "The rift opens at the deepest shaft if there is one" also teaches: never dig. And a rift is a surface core that must stand away from buildings (after.js:17-27); opening it in a shaft puts it behind the walls. *Instead:* one organism. Roots (my idea 7) show on the deepest floor before victory; after victory, the roots you never cut are where the dark survives. Cutting early is the reward for digging. *Agreed with wildcard, who withdrew the separate version; one entry, owned by the mine topic.* A village that never dug keeps today's random surface rifts. The deep mouth is sealed with the same action as the night shift.
- **"Mine / open pit / shaft into one card" is wrong.** They are not generations. The open pit reaches only the top stratum, fast; the shaft goes below; both can stand on one basin (minedata.js:20-23).
- **"Mal elde taşınır: size S" is too small.** Arithmetic: a sawmill makes 2 planks in 5 s; a depot 6 tiles away costs 5 s there and back at speed 2.4, so output halves. Three batches per trip still costs a quarter. It needs a rebalance, so M, and not early.
- **Abandoned mine as first entrance: yes, with a catch.** Every map tries to place one per ruin set (world.js:439), but basins keep 9 tiles away from ruins, or 2 if space is tight (mining.js:27). It cannot simply open into a basin. It needs its own small floor. That became the idea below.

## 5. New idea from three topics: Eski ocak (the old mine)
Mine + wildcard + villager ideas.
- **Sees and does:** The scouts who clear "Terk edilmiş maden" come back saying the passage goes on. You go down, around days 4-10, before any shaft tech. A small finished floor: dead lamps, sagging props, a rusted rail with a gap, a tub on its side, a few crates, a little ore. One of the scouts says: "Şu rayı onarsak yeter."
- **Decision or story:** Repair and use it, strip it for wood and iron, or seal it. A diary on the crates names who dug here and where a root stopped them: the first hint of the deep dark.
- **Why it matters:** It teaches lamps, rails, props and the store in one small place, and gives the owner's rail wish early instead of behind tier 4.
- **Builds on:** `RUINS.mine` (data.js:688), three-person scouting, the villager proposal card.
- **Depends on:** the floor view. **Size:** M.
- **Risk:** a tutorial you play once. The ore must be worth a few days.
- **Old saves:** already looted ruins stay looted.
- **Smallest version:** one fixed room, one broken rail, one ore face.

## 6. Answers
- **Initiative:** yes, each dug tile can count loaded passes. Wooden rail on an existing gallery: rung 1. Iron rail, second shaft, store: proposal. Digging outside the plan: never, except in a rescue. A blunt pick is a fair trouble.
- **Interiors:** yes, drop the three pit rooms. The derrick needs none.
- **Animation:** top-down floor, figures drawn side-on as on the surface, 16 px tiles, so miners stand. Kneeling only for lifting ore. Tubs are pushed by a person. Climbing is needed only in the strip. *Agreed with animation, one catch:* figures face only left or right, so a miner stands beside the rock face when there is room; one-tile vertical galleries need two extra arm sprites, "strike up" and "strike down".
- **Bar:** agree, the row swaps. 1 Galeri, 2 Topuk, 3 Ray, 4 Ocak ambarı. Floors are chosen on the strip, not in the bar. *Agreed with bar.* Their addition is accepted: the strip also has a Yerüstü row and small heads per depth, so at dusk you see who is still below (a number once there are more than a few). Two limits: the strip appears only once the village has a mine, and "roofs off" joins it only if interiors keep it as a full view; it is a way of looking, not a depth, so a held key may suit it better.
- **Wildcard:** burrowers and tunnel should share the layer; the late metro stays as it is. The deep dark lives on the lowest floor; sealing a gallery always works.

## 7. Dropped or shrunk
- Full-screen side view: now a strip.
- Water falling between floors: now a pool on one floor. Air: dropped; a second shaft is worth it for rescue and distance alone.
- Ana galeri: no longer a separate order; it is simply digging far enough. Needs a limit so it does not replace the metro.
- Warm spring and mushroom cave: dropped until Eski ocak has been played.
- Gece aşağıda: kept, but the strip must carry the alarm.

## 8. For the owner
1. One still picture each, floor and side view: which one makes you want to go down?
2. Do cave-ins ever kill? My answer: no.
3. After victory, may uncut roots bring the darkness back? Today rifts already do (after.js).
