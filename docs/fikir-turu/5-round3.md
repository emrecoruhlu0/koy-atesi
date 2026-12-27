# 5. Animation, round 3: movement, night, four finished scenes

Paths are under the game's `public/src/`. **Measured** = headless run of the real simulation with `test/bot.js` (`scratchpad/anim-olcum/move.mjs`, read-only): 8 early games (64 tiles, days 1-12) and 5 saved cities (51-98 people where I saw the label, 2 days each). A bot, not a player. **Arithmetic** = from constants in the code. **Guess** = my judgement of look. Nothing was seen on screen and frame rate was not measured.

## 1. Changed since round 2
| Before | Now | Why |
|---|---|---|
| "Work clock" is step 1 of the order | **One tree, start to finish, ships first and alone.** The clock is only how the axe meets the bark | Sceptic: nobody notices a clock |
| Ox is a picture | **A real cow from your own pen** pulls the plough, goes home at dusk, click opens its lineage. No yield effect. No pen near: a second farmer pulls | Sceptic: animals already have ids and genes (`flockOf`, sim/breeding.js:26) |
| Workshops eighth, because 0.5% of screen time | **A newly built workshop gets one finished scene.** Smithy first | Accepted: time on screen is not attention. My shares now decide drawing cost, not worth |
| No four-direction figures | **Three views for walking only** (side, front, back). Work stays side-on | Measured, section 2 |
| Heavy load = short quick steps | **Heavy load = same step rate, deeper dip, bent body** | Loaded people walk at full speed (`paceOf`, sim/world.js:1037, has no load term). Short steps at that speed look like scurrying |
| Guard scenes about fighting | **Guard scenes about waiting**, then fighting | Measured, section 3 |

## 2. Movement
### What the measurement says
| Daytime walking, adults | Early | Cities |
|---|---|---|
| Straight up or down the screen | 32% | 27-43% |
| Diagonal | 36% | 10-29% |
| Middle speed, tiles per second | 2.4 | 3.6-4.3 |
| Loaded | 36% | 9-33% |
| Almost on top of another person (under 0.35 tile) | 9% | 16-33% |
| Same, meeting head-on | 2% | 3-9% |
| Median unbroken walk | 5.3 s | 0.7-5.2 s |

1. **About a third of walking is straight up or down, drawn in profile.** People slide sideways like crabs. This is the largest fault in the picture.
2. **Feet do not match the ground.** Legs change at a fixed `time*9` (render.js:485), so one leg cycle covers 17 px at walking pace and 34 px on a road (arithmetic), while each foot moves only 1 px (people.js, `a`). Everybody skates, most on roads.
3. **In cities people overlap.** No collision was found in the walking code. Early it hardly matters.

### The three changes a player sees at normal zoom
**A. Feet that hold the ground.** The leg key comes from distance walked, not from time.
| Gait | When | Pixels per full cycle | Cycles/s at 1x | Body |
|---|---|---|---|---|
| Walk | normal ground, 38 px/s | 14 | 2.7 | upright, 1 px bob |
| Brisk | road, 77 px/s | 22 | 3.5 | slight lean, longer legs. Some slip remains |
| Run | fleeing, called to arms | 28 | from speed | strong lean, one key with both feet off the ground |
| Loaded | carrying | 14 | 2.7 | bent as the load asks, 2 px dip on each step |
| Elder | elder | 11 | from speed | stick lands with the far foot |
| Child | child | 9 | from speed | every sixth cycle a hop |

Never more than 4 cycles per real second. At 4x the steps get longer and some slip is accepted; faster legs would only flicker.

**B. Load or no load is readable from the outline.** Log on the shoulder, stone low against the belly, sack on the back, milk or water on a yoke. The empty way back is upright with swinging arms.

**C. A walk has a beginning and an end.** Rule: the simulation never waits for a picture. So a start or stop is drawn *while* the person already moves or already works.
```
START (0.25 s)          WALK                      STOP (0.2 s)
 o      o/     o         o     o     o     o        o      o
/|\    /|      |\       /|\   /|    /|\   |\       |\     /|\
/ \    / \    / >       / >   /|    < \   |\       / |    | |
still  lean  push off   contact pass contact pass  planted settle 1 px
```

### Three views, only for walking
```
SIDE   o        FRONT  o         BACK   @       o = face, @ = hair only
      /|\             /|\              /|\      front and back: legs go up and down
      / >             | '              ' |      by 1 px instead of sideways
```
- The view changes only after 8 px in the new direction, so staircase paths do not flicker. Diagonals keep the side view.
- Turning round goes through one front key (0.08 s), not an instant mirror.
- Cost: up to 3 times the walking sprites per person, 22x23 px each. Small in memory (arithmetic); job clothes drawn from behind are the real work. **If only one thing is cut, cut the back view of job clothes** and use plain cloth.

### Everything else about moving
| Case | Picture | Exists or needs |
|---|---|---|
| Mood | Low: head 1 px down, arms still. High: arms swing. Mourning: hands together | morale, `mourns` |
| Hurry | A "going home at dusk" walk is brisk; fear is the run | `v.off`, `v.scare` |
| Forest | Knees lift, grass covers the feet | cost 1.5, sim/world.js:549 |
| Slope | Leans into it going up, back coming down | ramp tiles `hill===2`. Under 3% of walking: low priority |
| Ford | Bottom 4 px hidden, ring on the water, arms out | `ford`. 5% early: worth it |
| Snow | Footprints that fade, at most 300 on screen, near zoom only. Breath | winter only |
| Mud | **Dropped.** The game has no rain weather, so nothing would explain it | - |
| Bridge | Same walk. Drawn boards creak only for the followed person | - |
| Ladder | 2 keys from behind. Mine strip and scaffold only | - |
| Tunnel | Ducks in, dust, comes out shaking the head | `v.tun`, sim/tunnels.js |
| Passing | Each person is drawn up to 3 px to the right of their direction. Meeting people separate and queues become two lanes. Click follows the drawing | S |
| Same goal | Arrivals fan out left, right, front of the door | S |
| Waiting | Weight shift, look around. **When blocked: hand over eyes, looks both ways.** That is a real state (`v.wait` after 'blocked') and tells the player a way is closed | S |
| Greeting | Not while working; two idle people only | - |

### Doors
Today a person vanishes at the edge, and on leaving appears at a **random free tile around the building** (`moveOut`, sim/world.js:1218).
```
IN  o    |#|     o|#|     (o|      |#|      0.35 s in all. Door leaf opens, person is
   /|\   | |    /|\ |     /|       | |      cut off by the frame, leaf shuts, window lights
```
- Going in from the front or side: the scene above. From behind: walk behind the wall and fade.
- Coming out behind a house: fade in there. Walking through the wall to reach the door would be worse.
- Better later: prefer free tiles near the door. That changes positions, so it needs a same-bot check. Not in the first version.

### Pick up and put down
The load leaves or enters the simulation in one instant, so:
- **Pick up** uses the last 15% of the work time: bend, grip, up, settle.
- **Put down** happens in the first 0.3 s of the next walk: the item is drawn moving from the hands to the pile while the person straightens and flicks the hands. The pile gains a piece when it lands.

## 3. Night and combat
### What the measurement says
- Guards **standing** take 29% of all villager time at night early, 12-24% in cities. Guards **fighting** came out as 0.0%. The bot leans on towers, so a player who fights at walls will see more. Still: waiting is the main night scene.
- 26 villagers fell below 35% health outdoors in 67 early nights and their days; 24 recovered. The other two died within about half a second. There was no window in which a helper could have saved them.
- Every guard outdoors already throws a 2.6 tile glow, with **no torch drawn** (render.js:842).

### The watch
```
 1 STAND     2 LEAN      3 WARM        4 PEER       5 ALARM (enemy seen)
  o  |        o |          o            o~  |          o
 /|\ |       /|/|         /|>  *       /|\  |       --/|=====>   spear comes down
 / \ |       / >|         < \ /#\      / \  |        _/ \_       feet apart
```
| Pose | When |
|---|---|
| 1-2 | Alternating every 8-15 s, never two neighbours together |
| 3 | Winter, torch stuck in the ground. Stamps feet |
| 4 | From dusk, faces the side the attack is expected from (`forecast.from`) |
| 5 | An enemy **the player can already see** is within 8 tiles. Turns to it before contact |

**Nöbetçi önce döner** | The whole post turns and lowers spears toward an enemy a few seconds before contact | Decision: move the post, cast a spell, close a side | `updateGuard` sim/world.js:994, `visible(e)` | after the split figure | S | Risk: must never betray hidden enemies, so it uses the same visibility rule as the map | First version: turn and lower spear only.

### The torch
Torch in the off hand while walking, stuck in the ground when posted, so both hands are free for the spear. The light centre moves to the flame; its size stays. Night-shift workers get a small lamp with a dim 1-tile spot that must look weaker than a guard's light, since real safety comes from lit tiles (`glow`, sim/night.js:22).

### One strike (0.6 s, the existing `v.swing`)
Damage is continuous in the simulation (sim/world.js:1016). The strike is its rhythm, not its cause.
```
0.00-0.08     0.08-0.25    0.25-0.42     0.42-0.55      0.55-0.60
   o            o             o            o                o
 =/|=====>*   =/|===>       /[]|\ ==>    ==/|==>         /|=======>*
  _/ \_        / \           / \          < \             _/  \_
 hit, hold    recover      behind shield  weight back      lunge (smear)
 clash+spark                               (wind-up)
```
- **Block:** when the guard's health falls during 0.25-0.42 the shield jumps 1 px and a dull knock sounds. No new number.
- **4x:** 0.6 s becomes 0.15 real seconds. Show every fourth strike whole, with one clash. Sparks may show at each.
- **Enemy:** one 1 px flinch on the hit key.
- **Mounted charge** already exists as an event (`charge`): spear levelled for the last 2 tiles.
- **Archer on the tower** is a painted figure (art.js:220). Give it three keys from the real reload (0.9 s, sim/data.js:325): string back, aim, loose. With no target it lowers the bow. The player sees which tower has something to shoot at.

**Bekçi yaratık kolunu kaldırır** | The Warden's slam already has a 2.4 s clock (`slam`, sim/world.js:1710) but no visible wind-up. Arms rise over that time, dust shakes loose in the last 0.6 s | Decision: spell now, or repair after | `e.t`, `WARDEN.every` sim/data.js:502 | nothing | S | Risk: none to balance; at 4x it is 0.6 s | First version: two extra keys.

### Falling back and being hurt
Retreat is at 35% health; return at 70%.
```
 o            o             o_           o
/|=>  -->   =/|\   -->     /|\  -->     /|)     two steps backward, spear still up,
 / \          < \          / |\         /|       then turns; limps home with the spear
facing foe   steps back    turns         limp    as a stick, one hand on the side
```
- **Limp:** one leg passes low and quick, the other is held longer; the body drops on that step. Speed is unchanged, so it stays honest about the simulation. Used by guards and villagers with `v.rest`.
- **Helping hand (picture):** if somebody else is already going to the same place within 1.5 tiles, the hurt one puts an arm over their shoulder. Nobody is called away.
- **Surgery rescue:** the existing "cerrahlar yetişti" event (`saveDying`, sim/lore.js:88) deserves two people with a stretcher for a few seconds. Rare.
- **Not proposed: carrying dying people off the field.** It needs a new "down but alive" state, takes two guards out of the line and changes night balance.
- **Next morning:** the healer kneels, lifts the head, gives water; the wounded sits up. This is where helping the wounded is really seen.

### Running for shelter
```
 !                                        _________
 o     \o/      \o_      \o_   o         |  |o|    |   last one in,
/|\     |       /  >     /  > /|\   -->  |  |/|    |   door shuts,
/ \    / >     < \      < \   />         |__|_|____|   light goes down
sees   jumps    runs, arms up, child     
       (while already moving)  by the hand if one runs beside them
```
Load stays on the back; that is the rule today. Tools stay in the ground where they were dropped until morning (picture). Door slam once per building, not per person.

### Answer to tools: guard gear
- Four silhouettes (club; round shield and spear; kite shield and iron helmet; tall shield and crest): **yes.** Affordable, because gear is on the arm sprite and hat, not on every body pose.
- **Catch:** today every guard already carries a spear and a red shield (people.js, `guard`). Level 0 as a club makes old saves look poorer. Old saves should start at level 1.
- Bite out of the shield after a retreat: yes, one extra shield per level.
- Fallen shield and spear until morning: yes, at most 5.
- Limping row: yes, as above. Whetting blades at dusk: R2 with sit.

## 4. Four finished scenes
All times at 1x with a work rate of 1.0 (morale 60). `|` ground is at the bottom. Sounds marked * do not exist yet.

### Scene 1. The tree (ships first, alone)
A forest tile holds 25 wood at 4 a load, 3.6 s each: 7 loads, 28 strokes, about 25 s of work (arithmetic). The small tree falls after load 4, the big one at the end. A tile with one tree is notched at load 4 instead.

**a. Arriving, 0.4 s, inside the first stroke**
```
     &&&&         &&&&          &&&&
    &&&&&&       &&&&&&        &&&&&&
  o  &||&      o_ &||&       \o &||&
 /|\  ||      /|\  ||         |\ ||
 / >  ||      / \  ||        / \ ||
walks in      hand on trunk   grips axe, looks up
```
**b. One stroke, 0.9 s**
```
0-0.07 HIT     0.07-0.36 PULL   0.36-0.50 SET   0.50-0.81 LIFT    0.81-0.90 SWING
   &&&&'          &&&&             &&&&             &&&&              &&&&
  &&&&&&         &&&&&&           &&&&&&        P  &&&&&&           &&&&&&
 o  ||           o  ||            o  ||          \o ||            o `. ||
/|--P<          /|-P||           /|\ ||           |\||           /|---~P|
/ > ||          /\  ||           /|P ||           /\||           / >   ||
bites, stays    wrench loose     axe low       weight on back   one blurred key
trunk 1 px      chip falls       breath        foot, HOLD        foot forward
chop + leaf
```
The longest part is the lift, the shortest the swing. That difference is what makes the axe heavy.

**c. The trunk over the loads**
```
load 1     load 2-3    load 4         load 5-6     load 7
 ||         ||          small tree     \\           crack
 ||         |<          falls,         \\ 2-3 px    
 |'         |<<         stump stays     >>          
fresh cut  notch grows                 leans
```
**d. The fall, 1.2 s, drawn over the end of the last load and the pick-up**
```
0.0-0.35         0.35-0.8        0.8-1.0         1.0-1.2
   &&&&              &&&                               
  &&&&&&    \o/     &&&&&                              
 o  \\       |      //           \o                 o  
/|\  \\     / \    //            /|  ___&&&&&&    /|\  __=====&&
/<    v          _/              / \ v ~~~~~      / \  v  settles
steps back,      slow, then fast  thud, dust,       leaves come down
arm up to warn   (gravity)        bird leaves       
creak*           whoosh           collapse, quiet   
```
Falls away from the person and never toward a building. It cannot hurt anyone. The stump stays about a day.

**e. Away with the log:** scene 3.

| | 1x | 2x | 4x |
|---|---|---|---|
| Strokes in one load | 4 in 3.6 s | 4 in 1.8 s | 2 shown in 0.9 s |
| Sound | each hit | each hit | the 2 shown |
| Fall | 1.2 s | 0.8 s | 0.6 s, no warning gesture |

Reduce motion: axe held in the hit pose, notch grows, tree fades to a log. New sounds: creak only.
**First version:** b, d and a stump, for one worker with an axe.

### Scene 2. The plough, with your own cow
One load is 6 s (sim/data.js:123) and makes one furrow of about 42 px. Two loads are one row step; 48 loads turn the whole field once.

**Morning:** the cow's place in the pen is empty. It walks out behind the farmer and waits at the field edge.
```
0-0.6 s   TAKE HOLD                 0.6-0.9 s   STRAIN, nothing moves
              ,__                                    ,__
   o         ( oo                         o         ( oo
  /|\__    __/|| \                       /|\__-----__/ \    chain goes tight,
  / \  \v    || ||                       /<   \v    /|  |\  head down, hoof digs in
farmer grips, cow lifts head            farmer leans back, then into it
                                        chain clink*
0.9-4.5 s   DRAW (furrow grows 42 px, about 12 px/s, a third of walking speed)
                 ,__                              ,__
     o          ( oo                    o        ( oo
    /|\__------__/ |                   /|\__----__| \
    />   \v     /| |\                  <\   \v   |\ /|
   ~~~~~~~                          ~~~~~~~~~~~
   dark open earth stays behind.    Jolt every 8 px, a clod jumps
   earth tear*, soft, one per 8 px  two birds land in the furrow behind
4.5-5.1 s   LIFT AND TURN           5.1-6.0 s   TAKE THE LOAD
    __,                                o_
   oo )           o                    /|\      cow drops its head,
    | \__------__/|\                   /| (##)  grazes, tail moves
   /| |\      v/ / \                   bends, takes a sack of grain
   plough comes out, shakes off earth  from the ripe row, shoulders it
```
| | 1x | 4x |
|---|---|---|
| Whole load | 6 s | 1.5 s real |
| Strain | 0.3 s | skipped |
| Furrow | 3.6 s, clod every 8 px | 0.9 s, 2 clods |
| Sound | tear about twice a second, one clink | one tear, no clink |

- Work rate changes the drawing speed, never the steps: hooves follow the ground as feet do.
- **With no cow:** the second farmer is in the harness, bent almost flat. With one farmer alone, they pull a hand plough backward. Both make the player want a cow, without any number.
- **The field tells the long story,** since a visit is only a few seconds (interiors' measurement): six rows, each at its own stage from bare to stubble.
- **Dusk or danger:** the cow walks home; the plough stays in the furrow.
- **Rules for the cow:** small simulated walker like the dogs, so it does not pass through houses. It asks for a path last (villagers share a limit, sim/world.js:1270). It uses no shared random numbers, or seeds would change. It still counts in its pen and is called home before sale, slaughter or breeding. Size M. Not measured.

Reduce motion: farmer and cow in the brace pose moving evenly, furrow grows, no clods.
**First version:** person and karasaban with the second farmer pulling; the cow follows as the second delivery.

### Scene 3. Carrying a log, start to finish
```
PICK UP, last 0.54 s of the load                             CARRY
0-0.12     0.12-0.26    0.26-0.40     0.40-0.54              each step
  o                       o            ===o===              ===o===      ===o===
 /|\         o_          /|\            \|                    \|           \|     2 px
 / \  ===   /|  ===     =====            |                    / >          /|     dip
stands      bends knees  to the waist   onto shoulder         contact      pass
            wood scrape* breath         settles 1 px

PUT DOWN, first 0.3 s of the next walk
  0-0.1          0.1-0.2          0.2-0.3
 ===o             o  ===           o          
   \|\  [pile]   /|\    [pile]    /|\   [pile+1]
   / >           / >              / >  
 knees give      log slides off    straightens, shakes hands
                 knock (built from hammer, low)
```
| Load | Pick up | Walk | Put down | Sound |
|---|---|---|---|---|
| Log | two jerks | tilted head, one arm up | slides off shoulder | wood knock |
| Stone, ore | squat, hug | both hands low, back bent, waddle | dropped from the knees, dust | low thud* |
| Grain, sack | swing onto the back | bent forward, one hand over the shoulder | turns the back, lets go | soft flop* |
| Fish, food | one hand | basket on the hip | set down | none |
| Milk, water | slides under a yoke | level steps, buckets swing one key late | knees bend, both land | small splash |

- More loads in one trip show as 1, 2 or 3 pieces (`loadsFor`, at most 3).
- **1x:** pick up 0.54 s, put down 0.3 s. **4x:** pick up is 2 keys (0.14 s real), put down is one key plus the pile growing.
- **On a bicycle, horse or in a car:** load tied behind, no gait.
- No footsteps for everyone. The person the camera follows may have quiet ones.

Reduce motion: load poses stay, no dip.
**First version:** log, stone and sack, with pile growth.

### Scene 4. A house grows, by its real stages
A wooden house takes 14.4 s of work for one builder (9 x 1.6; sim/data.js:234, works.js:114). Stages exist at 0, 22, 45 and 76% (sim/data.js:421), and the site already draws footing stones, posts, walls, roof, scaffold and a shrinking pile (site.js). Only the person does the same hammer move throughout. So the building needs nothing new; the person needs four jobs.
```
1 FOOTING 3.2 s         2 FRAME 3.3 s            3 WALLS 4.5 s
                          |        |                |==|==|==|
   o     o_               |   o    | P              |##|##|  |  o
  /|\   /|\ .             |  /|\___|/o             H|##|##|##|_/|\
  / >  o /<  .            |  / \   | |\            H|##|##|##| / \
[]    [][][][]__          |________|/ \            [][][][][][][]
carry stone, kneel,     one holds the post,      scoop, lay, tap tap:
set, tap                one strikes R1           0.9 s = 0.35 + 0.25 + 2 x 0.15
pick, quiet             hammer, low              mason, quiet; tap = hammer, high

4 ROOF 3.5 s            DONE 0.8 s
      o   /\               /\
     /|\_/##\             /##\         last tile, pile is gone, scaffold folds,
   H__/_/####\           /####\        builder steps back, hands on hips,
   H |##|##|##|         |##|##|##|  o  one neighbour looks over
 \o H|##|##|##|         |##|[]|##| <|>
  |\H|##|##|##|         |##|[]|##| / \
helper throws, builder    built
catches and nails
hammer, highest pitch
```
| | 1x, one builder | 1x, three builders | 4x, one builder |
|---|---|---|---|
| Whole house | 14.4 s | 4.8 s | 3.6 s real |
| Strokes shown per stage | 4, 4, 5, 4 | 1-2 each, taken in turn | 2, 2, 2, 2 |

- **Partners appear only when they exist** (up to 3 on large sites, sim/world.js `findJob`). Alone, a prop holds the post and tiles are carried up.
- **Turns:** two builders strike alternately, half a beat apart, so the sound becomes a rhythm.
- **Position:** the figure is drawn on the scaffold at the height of the wall while the simulation keeps them beside the site. That is inside the "footprint or edge" rule.
- **Material wall or stone house:** stage 3 uses trowel or chisel. Clay: hands press the brick.
- **Fire:** same place, other action. Bucket low, swing, water arc, run back (`douse`, sim/build.js:68).
- **Repair:** stage 3 pose at the damaged side.

Reduce motion: one still pose per stage; the building itself grows as it does today.
**First version:** the four poses for the house set, one builder, no partner play.

## 5. Sounds
Existing ones carry most of it: chop, pick, hammer, mason, clash, arrow, scare, built, collapse, splash. **New, in order of worth:** tree creak, earth tear, low thud, chain clink, sack flop, dull shield knock, door shut. Every sound sits on a drawn contact key, never on its own timer. At 4x only shown contacts sound.

## 6. Order now
| # | Delivery, each complete on its own | Size |
|---|---|---|
| 1 | The tree falls (scene 1), with the log on the shoulder | M |
| 2 | Walking: feet hold the ground, load outlines, starts and stops, lanes | M |
| 3 | Plough with karasaban and living rows, then your cow | M + M |
| 4 | House by stage | S-M |
| 5 | Smithy scene, together with the Demirci | M |
| 6 | The watch, torch, spear down before contact, Warden wind-up, archer | M |
| 7 | Front and back views | M |
| 8 | Retreat, limp, shelter run, doors | S-M |

Delivery 1 needs the body and arm split for one job only. Measure frame rate after 2, before 7.

## 7. Dropped
| Idea | Reason |
|---|---|
| Mud | no rain weather to explain it |
| Footsteps for all | noise |
| Short steps for heavy loads | speed is unchanged; looks like scurrying |
| Carrying the dying off the field | new state, new balance |
| Slope as an early item | under 3% of walking |
| Freezing people to finish a gesture | would slow work and change balance |

## 8. Open
- **Disagreements:** tools' level 0 club against today's spear in old saves (I say start them at level 1). No others that I know of; tools, interiors and the sceptic have not answered this note.
- **For the owner:** is the cow worth its own delivery after the plough? I say yes.
- **Not checked:** look on screen; frame cost; whether animals can leave a pen without breaking herd rules; how players, not a bot, use guards; larger maps.
