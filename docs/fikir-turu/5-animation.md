# 5. Animation: villagers' movements and actions

Concept only. File paths are relative to `public/src/`. "Estimate" means I reasoned it out and did not measure it. Nothing here was run or seen on screen; all claims about today come from reading the code.

## A. What exists today

### How one villager is drawn
| Thing | Today | Where |
|---|---|---|
| Sprite | 22x23 px canvas, drawn by code, cached for good by look + trade + pose + load + old + cold | people.js:70-114, sprites.js:19 |
| World scale | 1 tile = 16 px. Zoom 1 to 5 (lower on big maps), default 2, so a villager is about 44 CSS px tall by default | sprites.js:11, render.js:39, 64 |
| Frames | 4 walk frames (only the legs and one hand move) + 2 work poses `a`/`b` | people.js:69-75 |
| Work pose | Only the tool and hand change. Body, head, legs are identical in both. No bend, no lean, no reach | people.js:74-75, 107-110 |
| Pose clock | Wall clock: `Math.floor(time*4 + v.id) % 2` | render.js:619, main.js:1687 |
| Tools | One per trade: hoe, watering can, rod, crook, bow, axe, pick, staff, book, hammer, herb, hammer, spear + shield | people.js:27-67 (`JOBS`) |
| Loads | Coloured block in the arms: 3 logs, block, milk can, otherwise a basket. Same walk as empty-handed | people.js:100-106 |
| Facing | Left/right mirror only, towards the building centre while working | render.js:635, world.js:1490 |
| Child | 13x16 px, walk only | people.js:116 |
| Rider, bike, car | Upper body pasted on a horse; own sprites for wheels | render.js:490-498, 628 |
| State marks | HP bar, gold dot for a master, green dots for sick, "!" for scared, pink eye for shadow blood | render.js:500-505 |
| Not shown at all | tired, hungry, grieving, taught by an elder, morale | fields exist (night.js:82, world.js:2012, 1035, 1174); render.js never reads them |

### Every job and how it reads now
| Job (`v.job.kind`) | Drawn as | Beat, sound, particle |
|---|---|---|
| food, farm | Hoe up/down, standing **outside the fence** | none at all: silent, no particle |
| food, garden/greenhouse/herbalist | Watering can up/down | none |
| food, dock | Rod up/down | `fish` every 3 s of work, at the dock centre (world.js:1540) |
| pen, collecting | Crook | animal call once per load (1551) |
| herd: hunt / tame | Bow / crook | `arrow` every 1.3; `calm` hearts (wild.js) |
| wood | Axe | `chop` every 0.9 of work, at the tile centre (1541) |
| stone, rock tile | Pick | `pick` every 0.9 |
| stone, clay pit or mine | Pick, standing beside the building | none |
| build, repair, upgrade, fire | Hammer, for every stage **and for putting out fires** | `hammer` every 0.9 s; `chop` while clearing trees (1511) |
| craft | Hammer, for bakers, weavers and smiths alike | `craft` every 0.9, coloured per workshop (1532, render.js:914) |
| invent | Hammer | every 1.2 (inventions.js:117) |
| lore | Book | none |
| heal | Herb | `heal` every 1.5 |
| mana | Staff | once per load |
| scout at a ruin | Spear and shield | none |
| guard | Spear thrust | `clash` every 0.6 of `v.swing` (1014) |
| barter | Both stand still, icon at the end | `barter` once |
| build with `haul` (wonders) | Load carried | `hammer` on arrival |
| idle, waiting, night nap | Stands still in walk frame 0 | none |
| child | Walks to a spot, waits, repeats (`play`, 1198) | none |

### Five findings that shape the design
1. **Swing and hit are not connected.** The arm follows the wall clock at 2 swings a second; the chip and the sound follow the work (0.9 units of work). They never line up. At 4x speed the hits speed up and the arm does not.
2. **Paused villagers keep moving.** `frame` passes `now/1000` even at speed 0 (main.js:1687), so arms swing and legs walk on the spot during a pause.
3. **"Reduce motion" does not touch villagers.** `person()` never reads `this.calm`. It stops clouds, smoke, sway and shake only.
4. **Workers stand next to the work.** `findPath` stops within one tile of the target (path.js:52, 64). For a farm that is the outside of the fence, although farms and gardens are walkable (world.js:545). This is why ploughing cannot read today, however good the sprite is.
5. **The world does not record the work.** The farm sprite depends on season, grain and rust, not on work done (sprites.js:67). A tree tile (25 wood, about 7 loads) just becomes grass. Trails (trails.js:8) and construction stages (site.js:36, works.js:107) are the good exceptions and the model to copy.

Good news: the simulation already holds a progress number for most jobs (`j.t`, `b.progress`, `b.fire`, `r.search`, `a.calm`, `v.swing`, `inv.work.t`). Most of this can be done in the renderer, without touching balance, seeds or saves.

## B. The chosen system: "work clock + two-part figure + marks"

### Compared
| Option | For | Against |
|---|---|---|
| Hand-made sprite sequence per action | Best single result | 14 trades x 8 frames, all x looks x cold x old; each new job starts from zero |
| Full skeleton, limbs rotated every frame | Any motion | Rotated 1-px limbs shimmer and break the pixel style; 6+ quads per villager |
| **Two-part figure with key poses in a table (chosen)** | New action = a row of data; pixels stay crisp; cost is one extra quad | Needs a clean split of `villagerSprite`; poses are shared, so special scenes still need a hand-made prop |

Hand-made art is kept for the few **props** that sell a scene: plough, ox, falling tree, net, sheaf, anvil.

### The three layers
1. **Clock.** Each job names one number the simulation already has, plus the length of a stroke. `u` = position within the stroke (0 to 1), `p` = position within the load or stage (0 to 1). Contact is always at `u = 0`, which is exactly when the event fires today. Pause, 2x, 4x, tiredness and skill then come out right for free.
2. **Figure.** Body sprite (per person) + arm-and-tool sprite (shared). Body postures: existing 4 walk frames, plus back-lean, forward-lean, stoop, kneel, sit, brace (pushing/pulling). The arm-and-tool sprite gets its own larger canvas (about 40x40), so an axe can go fully overhead; today the tool must fit in 22 px.
3. **Marks.** What the action leaves: furrow, notch, stump, sheaf, spoil heap, shavings. Marks follow `p` or saved state, never the stroke, so they stay correct when nobody is looking.

### Stroke timing (default for a 0.9 stroke)
| Part | Share | Rule |
|---|---|---|
| Contact | 0-8% | Hold one key. Chip, sound and tool stop here |
| Recovery | 8-40% | Tool drags back, body still forward |
| Reset | 40-55% | Upright. Breath, glance or wipe is inserted here |
| Anticipation | 55-90% | Slow lift, weight goes back. Longest part: this is what the eye reads |
| Strike | 90-100% | One smear key, then contact |

Heavy tools (sledge, axe) stretch anticipation; light ones (needle, hoe) shorten it. Continuous actions (plough, saw, stir, scythe) use a loop tied to `p` or distance and have no strike.

### Stage position
The simulation position stays put. The renderer may show a worker up to 3 tiles away, at a "work spot" (furrow, scaffold, anvil side), and eases there and back at walking speed. Selection circle, HP bar and click picking must use the shown position (`unitAt` in powers.js:85 uses `v.x/v.y`; other pick paths not checked). Danger or a dropped job sends them back at a run.

### Zoom and speed levels
| View | Drawn |
|---|---|
| Zoom below 1.25 | 2 keys only (ready, contact). No small particles. Marks and big silhouettes carry it |
| 1.25 to 2.5 | All keys, chips on contact |
| Above 2.5 | Plus breath, sweat, wiping the brow, straws, small props |
| 4x speed | One visible stroke per 2 beats; a 0.9 stroke would last 0.23 s and flicker. Contact still lands on a real beat |

The renderer already switches trees to a cheap form below zoom 1.75 (render.js:457), so the habit exists.

### Frame cost (estimate)
- One extra quad per working villager. The WebGL path batches up to 16,383 quads per command (gl.js:6); trees at close zoom already use 2 quads each.
- Memory: a 22x23 sprite takes 24x25 in the atlas, so about 6,900 fit on one of 8 pages. 100 villagers x 2 trades x 10 body postures = 2,000 sprites, about 0.3 page. Baking whole-figure frames instead (say 14 poses, plus carry and cold variants) would be several times that, and the sprite cache is never emptied.
- First use of a sprite reads its pixels back for the outline (sprites.js:32). Create new postures a few per frame in `prepare()` (render.js:117), like the next season's trees.
- Recorded baseline: 200 villagers at 60 fps and 400 at 58, farthest view, WebGL, 4x speed (docs/gelistirme.md:226). Measure again after step 2.

### Reduce motion
Do not switch the information off, switch the movement off: one still key per action (the anticipation pose, the most readable silhouette), changed only when the load advances a quarter. Walking uses 2 slow frames. No bob, no recoil, no flying chips; trees fade instead of falling. Marks stay, because they are state.

## C. Storyboards

Times are at 1x, normal morale, no bonuses. All parts are shares of the work, so they scale.

### 1. Ploughing (spring, day 1; the user's example)
One farm load is 6 s of work (data.js:123); a farm is 48 px wide with 6 crop rows (art_extra.js:43). One load = one furrow, about 42 px in 4.2 s, a quarter of walking speed. Slow and heavy, as it should be.
| Share | Person | Ox and plough | World |
|---|---|---|---|
| 0-10% | Walks in through the gate, takes the handles | Ox lifts its head | - |
| 10-15% | Leans back, then forward | Ox lowers its head, chain goes tight. **Half-second of nothing moving: the anticipation** | Share bites, a clod jumps |
| 15-75% | Braced walk, short steps, arms on handles, small jolt every 8 px | Ox walks 4 legs, head nods, tail | Dark open furrow grows behind the share, a light ridge beside it. 2 birds land in it |
| 75-85% | Lifts the plough, turns it | Ox turns at the headland | Row finished, stays |
| 85-100% | Takes an armful from the early strip (see "Living field"), shoulders it | Ox waits | - |

Who pulls grows with the village: person with a hoe alone → plough pulled by a second farmer or the farmer's own harness → ox (when the `plough` tech is known; techs.js:16) → tractor (moderndata.js:75). Ox comes from the nearest cow pen, drawn one fewer there. A spare horse works too. Today the `plough` tech is only a 25% speed number.

### 2. Sowing (spring, day 2)
Bag on hip. Loop per step: hand into bag → arm sweeps wide → a fan of 5 seeds → hand back, foot forward. Left foot, right hand: a rhythm you can recognise at zoom 1. A child or the second farmer follows with a rake; the furrow closes from dark to mid-brown. Birds come if nobody follows.

### 3. Weeding and watering (summer)
Stoop, hoe 3 short strokes, bend and pull, throw the weed on the path, stand, hand on lower back (more often if tired or old). Dry spell: the watering can, soil turns dark for a while.

### 4. Reaping and binding (autumn)
| Share | What |
|---|---|
| 0-50% | Scythe loop: twist away (anticipation) → wide low sweep → a strip of stalks **falls over** on contact → half a step forward |
| 50-70% | Kneel, gather with both arms |
| 70-85% | Twist a straw band, pull tight, one jerk back |
| 85-100% | Set the sheaf upright, swing one on the shoulder |

Marks: stubble, sheaves standing in threes, which disappear as they are carried off. With two farmers one reaps and the other binds.

### 5. Felling a tree
A tile holds 25 wood at 4 per load: about 7 loads, 4 strokes each.
| Stage | What |
|---|---|
| Arrive | Looks up, one hand on the trunk, spits in palms (first load only) |
| Stroke | Weight back, axe high → smear → **bites and sticks 1 key** → wrench out. Trunk shivers 1 px, a leaf falls |
| Loads 1-3 | Pale notch grows on the worker's side |
| Loads 4-6 | Tree leans 1-3 px away. Strokes get shorter |
| Last load | Steps back, looks up, arm out to warn. Tree tips slowly, then fast (0.9 s), dust, bird flies off |
| After | Stump and chips stay for a day or two. The trunk is trimmed by the worker, then carried as logs |

Trees fall away from the worker and away from buildings. Never a hazard.

### 6. Quarrying and mining
Pick high → strike → **recoil of the arms, spark** → lever the rock loose (every 4th stroke) → kneel, lift, put in the basket. The rock tile (60 stone at 3 per load) loses a corner at 75, 50, 25%. In the mine layer: same strokes, lamp swings after each hit, light shakes, dust from the ceiling on each load. Extras: kneeling pose for low galleries, one person holds the drill and one hits it, listening with an ear to the wall before a new seam. Cart: brace posture, 3 slow pushes to start, then easy rolling; on a slope the pusher leans back and brakes.

### 7. Building, by real stage (works.js:107)
| Stage | Action |
|---|---|
| Clearing | Felling, as above |
| Foundation | Digs with a spade, sets stones, checks a string line |
| Frame | One holds the post, one hammers; two workers alternate strokes |
| Walls | Trowel: scoop, spread, place, tap-tap |
| Roof | Stands **on the scaffold**, a helper throws tiles up from below |
| Done | Steps back, hands on hips; those nearby look over |

Fire: bucket chain from the well instead of hammering. Bucket low → swing → water arc → run back.

### 8. Hauling
Bend knees → grip → lift in two jerks (heavy) or one (light) → adjust on the shoulder → walk. Loads get a posture: logs on the shoulder, stone held low against the belly with short steps, sacks on the back, milk on a yoke, baskets on the hip. Put down at the depot: turn, lower, straighten, flick the hands. The pile at the depot gains a piece at that moment. Speed never changes, only the look.

### 9. Fishing
One catch is 7.5 s; the splash already fires every 3. Sit on the dock edge, legs hanging. Cast: rod back → whip → line arc → ring on the water. Wait (long, float bobs, 1 yawn). Bite: float dips twice → rod bends → lean back → fish out, flapping. 1 in 8 is a boot, picture only. With nets known: two people haul the net hand over hand.

### 10. Smithing and workshops
Seen from outside through an open front or porch, fully inside.
| Share | Smith |
|---|---|
| 0-20% | Tongs into the fire, bellows with the other arm, glow rises |
| 20-75% | Anvil: 1 heavy stroke, 2 light taps. Metal cools yellow → red → dark |
| 75-90% | Quench: steam, hiss |
| 90-100% | Holds the piece up to the light, puts it on the rack |

Other shops change only the table row: saw (long push-pull, 2 people), loom (shuttle left-right, foot), baker (knead, long peel into the oven), cook (chop, stir with the whole arm, taste, add salt), mason (chisel tap-tap, blow the dust away).

### 11. Guard
On duty: leaning on the spear, shifts weight, looks left and right, hand to brow every so often. Enemy seen: snaps upright, shield up. Thrust: pull back → lunge with a step → back to guard. Hit: knocked 1 px, never a full stagger. Below the retreat limit: walks backwards, shield up.

### 12. Rest, talk, children, body language
- **Rest:** sit on the nearest bench, log, stairs or grass. Midday: bread and a jug. Night nap: sit against a wall, head drops, wakes with a start.
- **Talk:** turn to each other, one gestures, the other nods. Subject as a small picture (wheat, axe, heart), never text. Haggling: shakes head, holds up fingers, handshake at the end.
- **Children:** tag, stick horse, and **copying the nearest adult's stroke with a twig**, half a beat late.
- **Body language**, one trait each: tired = bent back, wipes brow, slower reset; hungry = hand on belly; cold = arms wrapped, breath, stamping; grief = head down, stops at the grave; old = stick, hand on back; master = no wasted movement, one clean stroke; beginner = one stroke in ten misses (picture only); high morale = whistles, waves.
- **Weather:** rain: hood or sack over the head, farmers under the eaves. Snow: high steps, footprints.

## D. Ideas

**1. Work clock** | Arms hit when the chip flies and the sound plays; pausing freezes everyone | Readable picture: you can see who is fast, tired or masterful | render.js:619, world.js:1507, 1541 | nothing | **S** | At 4x it may flicker; use every second beat | Wood, stone and hammer, using today's two poses only

**2. Two-part figure** | Bodies lean, stoop, kneel, brace | Trades recognisable without a panel | people.js:70, `JOBS` people.js:27 | 1 | **M** | Losing today's nice faces and outfits in the split; keep the body art, move only arm and tool | Axe and pick with 5 keys

**3. Living field** | Rows are ploughed, sown, green, gold, stubble. The field shows how far this season's work is. A field nobody ploughed stays weedy | Story and decision: a neglected field is visible, so you move workers there | season art art_extra.js:36, `b.reaped` breeding.js:112, seasons 4 days data.js:63 | 1, 2; stage position | **M** (L with animals) | **Honesty problem:** farms give grain all year. Answer: a narrow "early strip" at the fence is always ripe, and each load ends there. No yield change | Spring only: 6 furrows, hoe and plough, no ox

  - Marks drawn as horizontal slices of ready-made whole-field pictures (bare, ploughed, sown, green, ripe, stubble). Usually 2-3 quads per farm.
  - Needs one new optional number per farm (loads this season). Buildings are saved whole (world.js:61, 2212), old saves without it start from the calendar.
  - Estimate: 15-25 loads per farmer per day, so about 3 loads per row step. Tune by watching.

**4. The tree falls** | Notch, lean, warning, fall, stump | The most satisfying moment in any village game; stumps tell where the forest was | world.js:1557-1558, `treesAt` render.js:146 | 1 | **S** | Machines and cleared building sites also remove trees (machines.js:157, `clearTree`); they need the same event | Fall + stump, no notch

**5. Stage positions** | Farmer in the furrow, roofer on the scaffold, fisher on the dock edge | Without this no work scene reads | path.js:52, site.js:10 | 1 | **M** | Clicking a villager whose shown and real places differ | Farm and dock only

**6. Weight of things** | Pick up, shoulder, put down, pile grows | You see which depot is far away or busy | `dropJob` world.js:1231, `deliver` 1462 | 2 | **S-M** | Pauses would change walking time; play lifting at the end of the work and lowering after delivery, picture only | 3 carry postures, no lifting

**7. Body language** | One sign each for tired, hungry, cold, grieving | Decision: loosen the night shift because you *see* tired people, not because a panel says 15% | `v.tired` night.js:82, `v.hungry` world.js:2012, `mourns` 1035 | 2 | **S** | Too many signs at once; show only the strongest | Tired and grieving

**8. Right action for the stage** | Spade, post, trowel, scaffold, bucket chain | Construction becomes a scene; fires get tension | `stageOf` works.js:107, `douse` build.js:68 | 2, 5 | **M** | Many small cases; 4 stages x existing sites is the limit | Bucket for fires, trowel for walls

**9. Small life** | Benches, chats, midday bread, children copying work | A story: the child who always copies the smith becomes one (`knack` exists, world.js:387) | `play` 1198, `v.wait` 1473, talk pictures | 2 | **M** | Idle people look lazy; show only people who really have no job | Children copying the nearest worker

**10. Tool in the hand is the tool they own** | Stone, copper, iron, steel head; worn edge, broken handle; bare hands without a tool | Links manufacturing to the field: you see who still lacks a tool | `JOBS[..].tool` people.js:27, `IRON` colour :9 | tools designer | **S** | Colour differences vanish at zoom 1; change the shape too | 2 levels: wood/stone and iron

**11. "I have an idea" scene** | Villager stops, scratches head, draws in the dirt with a stick, waves others over, points the way | Gives villager initiative a face before any panel opens | barter meeting folk.js:114, ideas ideas.js | villager-initiative designer | **S** | Repeats become noise; limit to real proposals | Stop, scratch, picture bubble

**12. The ox question (option, changes balance)** | An ox at the plough gives less milk that day | Decision: milk or faster fields | pens `b.herd`, `plough` techs.js:16 | 3, tools, balance bot | **M** | Bot does not know it; measure first | Leave out; ox as picture only

### Rejected
- **Four-direction sprites:** doubles or triples all art; the 3/4 side view reads well enough. Exception: a back view for climbing ladders.
- **Skeleton with rotated limbs:** shimmers at 1 px width.
- **Real farm cycle with one big harvest:** good drama, but rewrites food balance and the bot. The user should decide it separately.
- **Animation that delays work** (real lifting time, tree must finish falling): every polish pass would change balance.
- **Falling trees or missed strokes that hurt people:** random punishment.
- **Footsteps for all:** 100 villagers become noise.
- **Facial expressions:** the face is 6x5 px; posture carries mood better.
- **Particles as the main signal:** they hide the figure; silhouettes first.

## E. Order of treatment
1. Work clock on everything, pause and reduce-motion fixes (small, everything improves at once)
2. Wood and stone: first jobs in every game, seen the most
3. Farm: ploughing, then sowing, reaping (needs stage positions)
4. Hauling postures and body language
5. Building by stage, bucket chain
6. Fishing, guard
7. Smith and workshops, together with interiors and crafted tools
8. Mine layer actions, together with the mine
9. Children, rest, talk
10. Gardener, herder, healer, sage

After step 2, stop and measure frame rate before going on.

## F. Questions for the others
- **Mine:** How tall is a gallery on screen, 16 or 24 px? Decides whether miners stand or kneel. Side view or top view? With side view all poses here can be reused. Is a cart pushed by a person, a horse or gravity?
- **Villager initiative:** Does the idea start at the spot where the problem is? Then I can stage it there. How many proposals a day at most?
- **Interiors:** Can we share one action table for inside and outside? inside.js:201 uses the same two poses, so the smith's scene would work in both. Who really stands inside during the day?
- **Tools:** How many levels and wear states must be visible? I suggest 3 heads x 2 states. What does a villager without a tool do: work bare-handed or not at all?
- **Bottom bar:** Could job icons show the same silhouette as the villager's key pose?
- **Inventions UI:** Does a finished tool or machine have a first public use? I would like the trial (`trial`, inventions.js) to be a scene with onlookers.
- **Wildcard:** Any festival, song or shared work that needs many people in one rhythm? With the work clock, a synchronised crew costs almost nothing.
- **For the user:** Is the ox a picture only, or should it cost milk? Should farms stay "all year" with an early strip, or become a real yearly cycle?

## G. After reading the others' notes (1, 2, 4, 7, 8)
- **Mine (1):** They lean towards a side view. That fits: every pose here is already side-on. Kneel, brace and lamp swing cover low galleries, carts and props.
- **Initiative (2) asked for five small acts.** Scratching the head, chalk or stick on the ground, laying a plank: one row each once the two-part figure exists (kneel + small tool). Pacing out a distance: walk frames with a counted pause, cheap. Showing finished work to two friends: needs stage positions for three people, medium. All five depend on step 2.
- **Tools (4), plough and ox:** We arrived at the same idea independently. Their rule (no ox: two people pull, slowly) is better than my "hoe or harness"; use theirs. It is a balance decision, my part is only the picture. A plough standing at the field edge is also a good mark. Per-family grades mean the renderer needs one value per working villager: the grade in hand.
- **Tools, handcart:** Same brace posture and wheel as the mine cart. Draw once.
- **Inventions (7), Deneme günü:** The trial in front of the workshop is a scene: inventor's anticipation, 3-5 onlookers, one of two endings.
- **Wildcard (8) asked about sitting, eating, carrying in pairs, bucket throwing, mourning:** sit, stoop and head-down are postures in the base set. Carrying in pairs needs two people at a shared pace, which the simulation does not have; fake it only for short distances at a building site. Shared village works (imece) suit a crew in one rhythm: offset everyone's stroke to the same beat, picture only.
