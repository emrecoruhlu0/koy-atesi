# 8. Wildcard, round 3: one whole game, and what it shows

Tags: **[M]** measured, **[A]** arithmetic from code, **[G]** guess. Paths under `public/src/`. The diary is **invented**: nobody has played these ideas. Its dates lean on bot runs and code where tagged. "I" is a player who likes watching, plays past the victory, on a 64 map with a river.

New measurement for this note (`../gunluk-olcum/hayat.mjs`, read-only: normal and hard, seeds 1-6, valley, 64, today's game with today's bot, stopped at day 19):

| | Result [M] |
|---|---|
| Deaths | **0 graves in all 12 runs**, including the one still open on day 19 with 78 people |
| Deaths in the five city saves (days 20-28) | **2 graves in total**, both from attacks |
| End | 11 won, on days 6-14; 1 still open |
| Runs that reached winter | **2 of 12**. Winter is days 13-16 [A, 4-day seasons, `sim/data.js:63-69`] |
| People outside at nightfall, not guards | 0-12 in the 11 smaller villages, 4-30 in the 78-person run |

A person plays worse and longer than the bot, so more will die. But two designs lean on death, and that is now a real doubt (see 3).

---

## 1. The diary

**Evening 0.** Five people come up the road; one carries the ember. The fire is lit. I like them before I know their names.

**Day 1.** I place two houses and a field from twelve cards; nothing is locked. Boran pulls a scratch plough by hand. I zoom in for a full minute. *Decision: field near the fire or on damp soil by the river.* Dusk: people eat around the fire, then lie down. Late one: Elif, with wood on her shoulder.

**Day 2.** I build a Maden on a small lode and **go in**. A short tunnel, one lamp, two people. Then I come out and… wait. Second house, a tower. Nothing happens. *(Dead stretch 1.)*

**Day 3.** Too much. "İlk balta: Ayla yaptı", the first trees fall in fewer strokes, the runner enemy arrives, a tip about the Bilge Evi, a mucit idea, an event with buttons, and a chalk outline by the Depo. I click everything away and miss the axe. *(Pile-up 1.)*

**Day 4.** I find the chalk: a back door in the Depo. "Dün 43 kez dolanıldı." Yes. By noon people pour through it. *Best small moment so far.* Night: great night. Seven asleep, two guards, people pull in under the lean-to. I forget the mine; a tub stands at the mouth.

**Day 5.** The mine is slower: people bent double in a line across the grass. I lay the track from the face to the Depo, through where I wanted a garden. *Decision I remember.* The tub rolls out. "Bu işe artık 2 değil 1 kişi yetiyor."

**Day 6.** We find the **Eski ocak**. A broken rail, someone's notes. I send the foreman down. He stops at a fork, lamp up. I send him towards the glint.

**Day 7.** Demirci. First spear; I follow it to the peg at the Kışla, and at night to the wall. This is the chain the sceptic calls the headline, and he is right.

**Day 8.** A prop cracks, I ignore the dust. Cave-in: Gül is trapped. Everybody digs. She walks out at dusk. *Lost: a pocket of ore. Laughed: she went back for her basket.*

**Day 9-10.** The chalk asks for a lantern, then a plank. I already say yes without reading. I accept "bundan sonra sen karar ver" for Elif. Last core falls. *Victory.* The village cheers. I press "continue".

**Day 11-12.** Harvest. Fields are golden and nobody needs me. Enemies come only if rifts open. I browse the inventions wall, look at who learned what. I speed up to 3x. *(Dead stretch 2 begins.)*

**Day 13-16. Winter.** Snow falls; fields give a quarter. Smoke only over lived-in houses, which is lovely for one evening. Then four days of the same picture. *(Dead stretch 2.)*

**Day 17.** Spring. Elif built a footbridge overnight. I would not have put it there. I leave it. *Laugh.*

**Day 18-20.** Belediye, laws, stops. Voices again: a wish for a park, a vote, a mucit, a caravan, a road idea. Each asks me something. None shows me something. *(Pile-up 2, of questions.)*

**Day 21-24.** Eighty people. I see crowds, not persons. I look for Ayla. She is an elder, still chopping, slowly. The game says nothing about it. *That is the saddest thing I saw, and it was an accident.*

**Day 25.** A hundred people. Trams, lit windows, the deepest floor with violet roots. I cut one; that rift will not open again. *The only long goal left.* I go down, come up, watch the dusk, save. I have not placed anything for two days.

---

## 2. Dead stretches

| When | Why | What fills it from the existing list |
|---|---|---|
| **Day 2** | Everything new starts on day 3 (tools tech arrives day 3 in all 8 runs [M, note 4]) | Move the **first axe to day 2**: a villager whittles it at the fire on evening 1 and uses it next morning. It needs no tech, since rough tools equal today's base |
| **Days 11-16**, after victory and through winter | No enemy, no harvest, no city yet | Nothing on the list. Three of my five ideas aim here |
| **Days 21+** | The player's hands are empty; persons vanish in the crowd | Roots, İmece, trusted builder. Still thin |

## 3. Too much at once
1. **Day 3-5.** About 5-8 addresses to the player per day on days 2-6 [M, round 2]. The first axe drowns. *Rule: on the day of a "first" (axe, rail, spear, descent) no wish, idea or event opens.*
2. **Dusk, 25 seconds** (`sim/data.js:34`). Fire scene, late one at the gate, windows, miners climbing, guards taking spears, alarm strip. Six pictures and one pair of eyes. *Rule: order them. First 8 s the miners and the gate, then the meal, then windows go out one by one [G].*
3. **City questions, days 18-20.** After Belediye the trusted builder should take over all small ideas, so that only large ones ask.

## 4. Ideas nobody mentions, because they do not matter in play
I wrote the diary and then looked for each surviving idea in it. Missing:

| Idea | Verdict |
|---|---|
| Tower notches | Drop as a feature; at most one line in the tower's panel |
| Hay-rack levels, crates on stops, dock props | Paint only. Never list as an answer to wish 3 |
| Visitors who stand at doors with no effect | **Drop.** Two to three people inside for a reason (sceptic) replaces it |
| Tool swap at a depot; fewer strokes | Keep as a rule, never announce it |
| Sert damar siparişi | Drop. The foreman's stop already asks the same question |
| Handcart | Never noticed next to the rail. Later |
| "Fener demiştim" | Funny once. One line, not a system |
| Night shift and sealing the mouth | I forgot it both times. The default must be safe: everybody comes up |
| Queue shelf reasons | Useful, not memorable. Belongs to the UI repair |
| **Funeral first, and yadigâr passing by death** | **Weak as designed.** With 0 deaths in 12 runs and 2 in five cities [M], the chain "child → best worker → grave" would almost never start. There is no death by age in the code either: people die by attack, hunger or sickness (`sim/world.js:1190, 2019, 2186`). See idea 1 |

**Ideas the diary could not do without:** entering the first Maden, the rail out, foreman's stop, spear chain, back door, trusted builder, fire scene, light that does not lie, plough.

---

## 5. Five new ideas

### 1. Devir (the hand-over)
**What you see:** Ayla turns elder. For one day she works beside one younger person. At dusk, by the fire, she gives them her axe; everyone stops eating. From then on she does light work: teaching, mending baskets, minding children.
**Story or decision:** the named master tool gets a second owner, and you know both. One optional choice: click another apprentice before dusk.
**Exists today:** elders after 23 days of age, 15% slower, and they teach people working nearby (`sim/data.js:707`, `sim/world.js:1031, 1172-1174`). Nothing marks the change. City saves hold 8-18 elders on days 20-28 [M].
**Depends on:** tools, one posture row. **Size** S-M. **Risk:** many founders turn elder together; limit to one hand-over an evening, only for masters. Less labour must be balanced.
**Smallest version:** the dusk scene and the tool's second name.
**Replaces:** yadigâr by death. The grave stays as the rare case.

### 2. Donmuş nehir (the frozen river)
**What you see:** on the second winter day the river turns white. Villagers test it with a stick, then cut straight across. Children slide. At night **the enemies cross too**, where you have no wall. On the last day it cracks loudly and everybody runs off.
**Decision:** leave the shortcut, or have a strip **broken open** each dusk to keep the river as your moat.
**Exists today:** winter colours the water, but it is never walkable (`render.js:162, 202`). A walkable-water rule exists: fords (`sim/world.js:544, 554`), costing 2 (`sim/data.js:432`). All 12 runs had a river [M].
**Depends on:** nothing. **Size** M. **Risk:** paths and connected regions must be rebuilt twice a year; units on the ice at thaw must be moved to the bank; fishing and dams need rules; old saves could be surprised, so warn a day ahead. River only, never sea or lake.
**Smallest version:** villagers and enemies cross for three days, with a warning before.
**Replaces:** stepping stones and plank as makeshift things, and "Kapı kapanıyor" as the winter picture. It fills the dead stretch.

### 3. Yağmur gerçekten yağar (rain that falls)
**What you see:** a dark front crosses the map. Washing and hay are pulled in, people run for eaves, the fire hisses under its lean-to, fields darken, paths turn to mud, a burning house goes out. In a drought the ground cracks and people look up; when rain comes, they stand in it.
**Decision:** small. A darkening sky gives about 20 s [G] to call the harvest in, or not. God's rain now ends a drought **visibly**.
**Exists today:** falling snow, leaves and petals, no rain (`render.js:578-590`). Rain is a dawn number at the clay pit (`sim/build.js:40-41`), drought an event text (`sim/data.js:674`), divine rain works without rain drawn that I found (`sim/powers.js:101`).
**Depends on:** running posture. **Size** M. **Risk:** frame cost on 256 maps, so draw only on screen; no new penalty.
**Smallest version:** drawn rain, sound, people running to the nearest eave.
**Replaces:** drought as a text box; the bucket line as its own idea (rain and buckets become one fire scene).

### 4. Yola çıkan iki kişi (the two who leave)
**What you see:** a neighbour asks for help. Two **named** guards take their spears, somebody hands them bread, and they walk off the map. That night two pegs are empty. Next day a child at the edge sees them first. One limps. They bring something seen there: a pattern, a seed, bad news.
**Decision:** which two you can spare; it is the same question as today, but you feel it at night.
**Exists today:** the guards are flagged `away`, hidden in the centre, and reappear with 70% health (`sim/politics.js:47-52`). The question and the cost are already in the game.
**Depends on:** gear on pegs. **Size** S. **Risk:** low; if the road is blocked, fall back to today's way.
**Smallest version:** they walk out and walk back.
**Replaces:** visitors at doors.

### 5. Köyün sesi (the village makes its own music)
**What you hear:** no random tune by day. Axe, hammer and hoe strokes that are really happening on screen fall softly onto a beat, and a melody grows on top as more people work. When the smith stops, the hammer leaves the song. In winter it is thin. In danger it breaks off. At the fire somebody hums it.
**Story:** you hear that the village is standing still before you see it.
**Exists today:** all sound is synthesised; the day tune is a random motif (`audio.js:118-134`) that reacts to night and danger only.
**Depends on:** the animation work clock, which finally becomes something you can **notice**. **Size** M. **Risk:** could be tiring or sound mechanical; needs an ear, not a table. In a city, limit it to the three nearest workshops.
**Smallest version:** hammer and axe on the beat of the existing music.
**Replaces:** the random motif. It also turns the invisible work clock into an audible one.

**Order I would fight for:** 1, 2, 4, 3, 5. Devir repairs a hole we made; the river fills the emptiest days; the two guards are cheap.

---

## 6. Looked at and rejected

| Idea | Reason |
|---|---|
| Wolves at the pen | One more night enemy; the shape is already there. Already in `docs/fikirler.md` |
| Autumn preserving day | Good picture, but it falls on days 9-12, next to victory, and is one more event |
| Children's game copying last night's battle | Lovely, but it is one posture. Give it to the animation list |
| Offerings where the god's hand touched | No use after the first time |
| A bell the player rings | Duplicates [Yukarı çık] |
| Fishing boats | Large, and only on two of the four maps |

## 7. On the lead's gaps
- **Day-25 city:** my diary ends with nothing left to place. Only the roots give a goal. Suggestion: let the camera keep **three people you marked**; news about them comes first. Not a sixth idea, only a use of existing names.
- **Night:** ice (2) and empty pegs (4) are the only two things here that change a night. Night remains the thinnest part of the whole list.
- **Rails:** in the diary they matter because the slowdown is *seen* first. Heavy ore and rail must arrive together, as the mine note says.

## 8. Not checked, weak points
- The bot is not a person; 0 deaths may be only its caution. Checking a few of the owner's own saves for graves would settle idea 1's argument.
- Cost of rebuilding paths when the river freezes; whether enemies would then ignore every wall; effect on balance. This needs a bot run before any promise.
- Whether work sounds on a beat are pleasant. Only listening can tell.
- 10-verify.md and most round 3 notes did not exist when I wrote this.
