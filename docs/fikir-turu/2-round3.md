# Topic 2, round 3: still something new in the fourth season

**[M]** measured, **[A]** arithmetic, **[G]** guess.
Runs: `../soz-olcum/city.mjs` + `probe.mjs`, a copy of the city-growing bot (`test/sehir.js`, streets left open), 7 towns (six 64x64, one 128x128, valley, normal), days 1 to 20-26, 167 town-days. A bot is not a player: it never lays a bridge on purpose, never fixes what a villager complains about, and I did not see it build walls or gates. "How often" below therefore means *left unsolved*.

## 1. Two corrections to my round 2

| Round 2 said | Now |
|---|---|
| The Depo is the usual thing in the way (13 of 20 days) | **Wrong outside a tightly packed village.** With streets, a building was in the way on 88 of 167 days, never a Depo: Kışla 22, Ev 10, Çeşme 9, Okçu 6, Otel 6, others [M] |
| A Geçit fixes almost nothing | About a quarter of those days the culprit is 1x1 (Çeşme, Okçu, Işık, Kazan: 23 of 88) [M]. Geçit is back |
| Arka kapı is my best idea, Depo first | Shrunk. One answer among several. Never through homes, so it reaches Kışla and workshops but not the 10 house days |
| Villagers build only a plank and a rag alone | The sceptic is right: half of the wish was lost. See section 6 |

## 2. The kinds of trouble

Share of town-days on which each was true, by season [M]. Season 1 = days 1-4.

| Kind | S1 | S2 | S3 | S4 | S5 | S6 | Who says it | What they build |
|---|---|---|---|---|---|---|---|---|
| **Wet feet:** 20+ steps through a ford a day | 25 | 89 | 100 | 100 | 100 | 100 | whoever crossed most | stepping stones, then a bridge |
| **Mud:** 8+ bare tiles with 40+ steps each | 25 | 100 | 100 | 100 | 100 | 100 | a carrier | gravel, then stone path |
| **Far wood or stone:** 6+ loads a day from 10+ tiles | 39 | 57 | 86 | 93 | 96 | 96 | the woodcutter | a lean-to for loads, then a Depo |
| **Heavy ore:** loads from a pit 6+ tiles from a store | 0 | 32 | 43 | 50 | 61 | 67 | the miner | planks, wooden track, rail |
| **In the way:** one building costs 60+ s a day | 0 | 21 | 68 | 68 | 79 | 81 | three people who walk round it | Geçit, back door |
| **Fright:** 3+ scares within 6 tiles | 4 | 71 | 79 | 43 | 32 | 22 | the one who ran | red rag, lantern, then a tower |
| **Frightened child:** 2+ scares of children together | 0 | 21 | 21 | 18 | 18 | 7 | a parent | a fenced play corner near the fire |
| **Bed by the fire:** 3+ adults, 3 days | 43 | 96 | 50 | 79 | 93 | 81 | the one who has slept there longest | a lean-to, then asks for a house |
| **Couple apart:** two homes, 2+ days | 4 | 32 | 32 | 25 | 29 | 37 | the couple | asks for a house near one of them |
| **Produce waiting:** 6+ in a pen | 0 | 25 | 46 | 86 | 86 | 100 | the shepherd | a shelf by the pen, a dairy path |
| **Dry pit:** a mine with nothing under it | 0 | 0 | 18 | 29 | 61 | 96 | the last miner | strips it for wood, or makes it a store |
| **No water near home:** 3+ houses | 0 | 0 | 11 | 43 | 82 | 100 | a neighbour | barrel at the corner, then a Çeşme |
| **Dark way home:** 2+ people, 2 nights running | 0 | 0 | 7 | 7 | 18 | 41 | the late worker | a lantern line |
| **Far job:** 3+ people walk 18+ tiles, 3 days | 0 | 0 | 0 | 4 | 18 | 52 | the farthest walker | a shelter halfway, then a Durak |
| **Rubbish at the door** | 0 | 0 | 0 | 0 | 18 | 63 | whoever lives there | a shared pit outside |
| **Fire with no water** | 0 | 0 | 0 | 0 | 0 | 19 | the one whose roof burned | bucket rack by the well |
| **Drought** | 14 | 25 | 11 | 4 | 21 | 4 | a farmer | a small channel from the river |

Seldom seen here, so no promise: same place broken twice (one town), day-time death, hungry herd, sickness, idle hands (4 towns, from day 17). Walls, courtyards and gates cannot be judged from this bot. **Kapı** and **Tünel** stay in by design, not by frequency.

**Rejected as triggers:** "shop without material" (100% from day 1), "no power" and "empty workplace" (100% from season 2), "master in another job" (96-100% from season 3). They are true for ever, so they would never go quiet. If used at all, they must speak only on the day they *begin*.

**A trouble in a place that is always true is not news.** Mud and wet feet are true every day from season 2. The rate rule below, not the trigger, keeps them quiet.

## 3. Does the player hear something new in season four?

I replayed the seven towns with this rule [M on recorded troubles]:
- at most one a dawn, two dawns apart, none on the day of a great night;
- a kind speaks at most once a season;
- **the kind heard least so far speaks first.**

| Season | 1 | 2 | 3 | 4 | 5 | 6 |
|---|---|---|---|---|---|---|
| Proposals per town | 0-1 | 2 | 2 | 2 | 2 | 1-2 |
| Of these, never heard before | all | all | all | all | all | all |

Example, town c4: ford, mud / far wood, heavy ore / full pen, building in the way / dry pit, bed by the fire / drought, no water.

**So the stock of kinds lasts six seasons, at about two proposals a season.** Limits of this result:
- "Least heard first" can put a small new trouble before a big old one. Fix: anything that wounded somebody jumps the queue.
- Every town starts with ford and mud, because ties follow my list. Fix: ties go to the villager's character and the town's seed. Otherwise the second *game* repeats the first.
- If the player solves things alone, fewer kinds appear. That is silence, and it is right.

## 4. How ideas grow out of ideas: Usul (the village's know-how)

**Rule: every solution has one honest weakness, and that weakness is the next trouble.** No points, no new tree, no screen.

| Family | Step 1, done alone | Its weakness | Step 2 | Its weakness | Step 3, always asked |
|---|---|---|---|---|---|
| **Crossing** | stepping stones in the ford | one at a time; people wait | plank footbridge | a loaded cart cannot pass | Köprü |
| **Road** | gravel in the mud | washes thin where most walk | stone path | loads are still on backs | cart line |
| **Ore** | planks in the gallery | a load is still a load | yalak yol, wooden track | splinters once | iron rail, then out to a Depo |
| **Fear** | red rag | invisible at night | lantern | shows the danger, does not stop it | tower or guard post |
| **Storing** | lean-to for loads | small | shelf by the pen or mine store | far from the village | Depo or Durak |
| **Water** | barrel at the corner | runs dry in drought | small channel | freezes, or floods the path | Çeşme, water tower |

**How the village "learns"**
1. A step is available only if somebody alive **used** the step before it. A village that never had stepping stones does not dream up a footbridge; it can still build the ordinary Köprü card, as today.
2. The one who proposes step 2 is not the first author but **someone who used step 1 a lot**. Best case: a child. Children grow up in 3 days and turn elder 20 days later (`sim/data.js:707`), so a child who jumped the stones in season 2 proposes the bridge in season 3.
3. A step known in one place goes elsewhere without step 1. That is how a village visibly gets quicker: the third footbridge simply appears.
4. If everyone who knew it dies, it is lost, unless a school or Köyün tarihi exists.
5. Each family gives a head start to a matching tech: ore to `rails`, road to `carts`. The game already stores who had the thought and why (`inspire`, `sim/ideas.js:35`).

**What the player sees:** hover a bridge: *"Zeynep'in köprüsü. Annesinin taşlarının üstüne."* The stones stay visible under the bridge.

**Decision:** keep an old step for its charm, or approve the next. Skipping steps is always allowed: the player can build the final thing at once.

**Smallest version:** two families only, Crossing and Ore. **Size:** M once troubles exist; each extra family is S plus art [G].

**Disagreement, not discussed:** the frozen river (`8-round3.md`) lists planks and stepping stones as things it replaces. I keep them: they are the first steps of the family. The river can still freeze over them.

## 5. The rail, from first burr to named line

Rules are the mine's (`1-round3.md`, section 14). Names and days are an example.

| Day | What happens | What the player sees or reads |
|---|---|---|
| 9 | Durmuş and Ayla dig 12 tiles from the store. A hand load of 6 ore walks at 60% speed | Two bent backs in a dark gallery. Click Durmuş: *"Derdi: yük ağır, çamur derin. Bugün 11 sefer."* |
| 10, dawn | 10 loaded trips over a gallery of 6+ tiles: the burr is true | Nothing. No question |
| 10, noon | Durmuş takes planks **from the mine's own store** and lays them in the mud | Boards underfoot, a new knocking sound. Loads now walk at full speed |
| 12 | Planks still mean carrying. Ayla sets two boards on edge, with a groove between, and puts a crate on wheels | **First tub.** One push carries two loads. Everyone in the pit stops to look, once |
| 12, dusk | The village's first own invention of this family | Köyün tarihi: *"Ayla ocakta yalak yolu yaptı."* `rails` gets a head start |
| 15 | The wood has splintered; the tub drags again | You see the slow, jerky push before any text |
| 16, dawn | Step 3 costs iron, so they ask. Chalk along the gallery | *Durmuş: "Üstüne demir çaksak bir daha kırılmaz."* 5 demir [G]. [Yapın] [Olmasın] |
| 17 | The Demirci makes strips, they are nailed on | A tub carries four loads. **"Ray bitti. Bir kişi tarlaya döndü."** |
| 21 | Ore heaps at the mouth | A chalk line leaves the hill and crosses **your** land to a Depo. Always asked, because nothing can be built on rails |
| 23 | First tub in daylight | Children run beside it. The line has a sign: **Durmuş Hattı** |
| 31 | Durmuş is an elder | Durmuş's child proposes a fork to the second pocket. They skip planks and wood |

**How often it could happen** [M]: a pit with 10+ loads a day at 6+ tiles existed in all 7 towns, first on days 6-15, on 48 of 167 days; the middle case was 28 loads over 16 tiles. This is today's surface pit, not the new floor, so the floor's own numbers are still unknown.

**Two rules that protect the wish**
- The player can lay wood or iron from the first minute. The story is what happens if they do not.
- The slowdown and the rail must arrive in the same version, or the villagers only complain.

## 6. Elif karar versin (the one who may build alone)

The sceptic's idea, accepted with limits.

| | |
|---|---|
| **How** | After an accepted idea has been used for two days, its card offers: **"Bundan sonra sen karar ver, Elif."** One such person per village, the *yolcu* |
| **Builds alone** | stepping stones, footbridge, gravel and stone path, lantern, lean-to, bucket rack, mine planks, wooden track, and iron rail **inside** the mine |
| **From** | a share you set: az / orta / çok. It is set aside each dawn, so your own plans never wait for it |
| **Always asks** | anything through or in place of your building or wall, a real Köprü (enemies cross it too), felling trees, rail above ground |
| **Never** | inside "Buraya dokunmayın"; more than one work at a time |
| **Morning** | You find it. One line in the report: *"Elif dereye basamak dizdi."* Click: [Kalsın] [Kaldır] with full refund for 3 days |
| **When they die or grow old** | the post passes to the one who worked with them most |
| **Risk** | clutter. Limit: something unused for 3 days is taken down by Elif. Refused twice: she asks again before that kind |

With a yolcu, about half of the two proposals a season become finished works instead of questions [G]. That answers "present them **or** just build them": the player moves from one to the other by trusting a person, not by opening a settings page. The setting still exists for those who want it from day 1.

**Which one would the owner tell a friend about?** The rail. Second: "I found a footbridge this morning. A child who used to jump the stones built it."

## 7. Dropped or shrunk
- **Arka kapı** from best idea to one answer among several.
- **Depo as first target** for it: false outside packed villages.
- **"Elimiz boş"** as a main source: seen only from day 17.
- **Separate trust levels:** replaced by one person.
- **Making more than two families first:** Crossing and Ore prove or disprove the idea.

## 8. Not known
- How players' own towns differ from these seven, especially with walls.
- Whether two proposals a season feels alive or empty. If empty, raise it to three before adding kinds.
- Cost of checking "in the way" in a large town: it repeats path searches. It should look only at the worst place, once at dawn. Frame time was not measured.
- Stock use of the yolcu was not balanced or simulated.

## 9. For the owner
1. May one trusted villager build without asking, from a share you set? Recommendation: yes.
2. Should know-how die with its people if nothing is written down? Recommendation: yes, but only the makeshift steps; ordinary buildings are never lost.
