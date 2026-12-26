# ESMERBASE-202 (P202): Bald Mountain, the Esmers' old base under the mesa, Desert Island

The user's correction (29.11, status.md P202): BU-70's "singer's landing pad" was a typo. He meant **the Esmers' landing
pad and their base in the desert**. Our own design, twelve years after LBA2. **Approved by the user for the full build
(29.11); built (below).**

**Switch:** **on by default** (src/game/esmer202.js `E202`). `?esmer202=old` brings back the previous island: BU-70's pad
on the east shore, no climb, no ways in. Always registered (harmless, as BU-70's `buhall`): the base's four rooms (one
lazy group, built only if a way in is used or a save stands in them), their ways out, the text keys.

Evidence label: **Automated runtime only (SwiftShader, headless Chromium)** where a run is named; **Source only**
otherwise. Nobody played it. No real-GPU timings.

## Built (the full build, 29.11)

**Rooms at ORDER-88's sizes** (`ref-esmerbase.json`, metres). Layout, look and contents are ours.

| Original (ORDER-88) | Ours | Size, levels | What changed in 12 years |
|---|---|---|---|
| 29, the entrance hall: 19.7 × 18 m, floors 1.3 / 3.9 / 5.6 | `esmerbase`, the entrance hall | 19.7 × 18 m; floor, the guard post +2.6, the lookout +4.3 (walls 7.2 m) | The round door from the climb comes in here. The guard post's stair fell in and is **a rubble ramp** now. Its console still glows (discovery 1). **Dunya's family keeps date racks and jars** in the hall's cool by the door. **A bulkhead in the far wall is welded shut** (where it leads: open, like the sealed door in the Hacienda's yard). Chalk tallies, sand in from the door, a helmet and papers dropped. |
| 25, a side room: 11.1 × 11.1 m, levels 2.1 / 3.0 / 6.8 (a dead end) | `esmerdorm`, the dormitory | 11.1 × 11.1 m; floor, the bunks' dais +0.9 (two steps), a loft of shelves +4.7 (out of reach) | Bunks stripped to the frames, **one still made**; lockers, one with **a child's fresh chalk drawing** (discovery 2). **Its back corner caved in**: rock and sand fill it. |
| 30, a side room, the way on (as 25) | `esmerlobby`, the lift lobby | 11.1 × 11.1 m; floor, the stair's dais +0.9 (three steps), a gantry +4.7 (out of reach) | **The lift half-works**: the car comes when called, slowly (about 4.5 s), its lamp sputtering. The service stair down always works. Chalk tallies by the lift. |
| 32, the tall hall: 19.7 × 21.4 m, floors 0.4 … 10.7 | `esmerhangar`, the hangar | 19.7 × 21.4 m, walls 10.3 m; floor, the launch dais +0.45 (one step), the gallery +5.2 (the stair from the lobby comes in on it; a long stair down) | **The shuttle** has not flown in years: one leg buckled, its canopy dull, a dim light under it still on. **One hull panel was taken off** and left by the crates (scavengers); crates pried open. **The launch shaft** rises to the X lid on the mesa's top; its lid is broken, so light and sand come down, and **plants grow at its foot in the light**. |
| 12, the Temple of Bù's basement; 24, the Hacienda's room | not built | | Not ours. The sealed bulkhead and the sealed door in the Hacienda's yard are the only hints of other ways in. |

**Ways in and out.** Every way in has a way out:
- The round door ↔ the hall.
- The X lid's broken quarter ↔ the hangar, at the shaft's ladder.
- The hall ↔ the dormitory, and the hall ↔ the lobby, by doorways.
- The lobby's stair ↔ the hangar's gallery. It always works.
- The lift between the lobby and the hangar's floor:
  - A call button at both ends brings the car.
  - Standing in an empty cage brings the car at once.
  - **Its floor is kept in the save** as one optional flag, `e202_liftDown`. When the flag is absent the car is upstairs, so older saves have it upstairs.
- Every level change is steps (at most 0.3 m each, overlapping treads) or the rubble ramp. Raised edges have rails, and the long stair's open side has a guard. No jump is needed anywhere.

**Materials (merged per material, lazy-grouped).**
- Outdoors uses the island's own concrete, the cliff rock for the door's surround, and the island's sand for drifts on the top and in the lid.
- The Esmers' metal is a blue-grey steel (`#5f6e7a` outdoors, `#6a7884` indoors) with the teal trim, used for the posts, the lid and its rim, the lift and the shaft's rings.
- The shuttle has plate seams, radial seams, a dark patch where the panel was taken, and a dim light under it.
- Every room has sand and dust drifts and a few dropped things.

**The light shaft.**
- Three crossed soft quads, additive, with a gradient texture. They use a standard basic material, so no new shader program.
- Sixty dust motes as additive points, drifting in the room's updater.
- A pool of daylight on the floor (`lightspec.js lightPools`), and one real light at the shaft's top.
- The hangar's own interior signature (`lightspec.js SIG`, `^esmerhangar$`): a cool steel fill, and the shaft's daylight as the second-sun term from straight above, as the well's rope shaft has it.
- The other three rooms share one `^esmer` interior signature (a cool steel-blue fill).

**Switch flip.** `?esmer202` is on by default; `?esmer202=old` is the previous island, following the bu70 and lifts69 pattern.
- No test expected the east-shore pad by position.
- `tools/bu70-probe.mjs` (a tool, not a suite) now reads the pad's place from the game.

**Tests of the full build** (automated runtime only, SwiftShader; each once, the 1-minute load under 10 before each):
- `tests/module-parse.mjs`: PASS (451 files). `node tools/he-bundle.mjs`, then `tests/dialogue-check.mjs`: PASS.
- `tools/esmer202-probe.mjs` (the full route, by input): **18 of 18 PASS, no page errors** (run 2).
  - It covers both ways in, the hall's guard post up the rubble ramp, the lobby, the lift both ways with each end's call
    button, the stair both ways, the hangar, the dormitory and both ways out.
  - It also covers the beacon favour on the top, and death → Retry. After the reload the lift was still downstairs: its
    save field.
  - Run 1 had 3 FAILs: the walker could not climb the ramp or the long stair. Adjacent treads left a seam under the
    ground probe's 5 cm shrink. The treads now overlap and are marked as stairs, as `baggage.js` does. A short
    diagnosis, `tools/esmer202-diag.mjs`, confirmed the fix before the rerun.
- `ONLY=desert tests/path-ends.mjs`: **PASS** (5 of 5).
- `tests/chapter4.mjs` (the suite that covers BU-70): **PASS, 59 of 59**.
- `QUERY=esmer202=old tests/chapter4.mjs` (the switch off): **PASS, 59 of 59**, no errors.
- The screenshot run made 10 pictures plus `sheet.png`; see Pictures. The first runs' room pictures came out black. Inside
  a room the camera rig follows on its own schedule, so the tool now places its own room camera.
- Draw counts recorded by that run (main + shadow, High): about 126–129 + 0–4 at every spot. They are flat between the
  rooms and the outdoors, so the count is dominated by something else in this build. They are not attributable, and
  there is no switch-off comparison.
- Not run: the full release round (v180 has its own), `door-levels`, `overlap-sweep`, `room-cutaway`, and any real-GPU
  timing.

## Stage 2 (the user's decisions, 29.11, and ORDER-88)
The user decided after the first blockout's pictures:
1. The base sits by the Hacienda, under "Bald Mountain".
2. Two ways in: the round door on the climb stays, and a hatch on the top with a ladder down.
3. Dunya's and Tobi's family lives on the top only. BU-70's east-shore pad goes.
4. The water channels stay. There is no island-wide change.
5. Inside are two floors and a lift. The upper floor has a guards' dormitory (one bunk still made) and a guard room. The
   lower floor is a hangar with an old shuttle that has not flown in years, crates, and a broken launch shaft up to the
   top. The lift has a call button at both ends, plus a stair. The console's last entry and the child's chalk drawing
   are the two small discoveries. No LBA2 specifics are used (no rollercoaster, statues, bridge trap, token or skating
   guards).

**What ORDER-88 gave** (`tools/testlab/ref-esmerbase.json`, the ORDER-88 section of `tools/testlab/WORLD_ART_REQUESTS.md`;
numbers only from the user's copy):
- **Bald Mountain** is the original's flat-topped mesa, about 70 m south-west of the Hacienda:
  - its top is about 18 × 18 m at (39, −12) in the original's frame, with the rim at 10.5–10.8 m;
  - a 6 × 6 m X-marked lid sits in the middle, about 1 m lower (9.5 m): the base's roof, where the shuttles came out;
  - its foot is about 24 m across.
- Turned into our frame the way `EB` maps everything (`desert.js DESERT_FIT`: 275°, (−4, −40)), the top centre is
  **(−12.6, −79.9)**. That is the round hill the first blockout already used, 75 m south-west of our Hacienda (53, −119).
  The "rocky hill" beside the Hacienda in the first pictures is a different hill (the original's (61, 36)). The mesa is
  therefore where the base belongs, and stage 2 keeps the climb on it.
- **The original's ways in** were from inside the Hacienda's walls (a zone between its two houses) and from the Temple
  of Bù's lowest basement. We took the first as **a sealed iron door in the Hacienda's walled yard**: drawn only, shut,
  unexplained (an open question). The temple's way is not built; its lower levels are BU-70's and LBA1's.
- **The original's rooms** were an entrance hall, two small rooms, a tall hall and a shuttle room off the temple
  basement. We took only the idea of a tall room for the craft. Sizes and layout are ours.
- **Not taken:** the separate stone landing platform by the water 60 m further south. It stays as it is, because the
  family's pad is on the top by the user's decision.

## Where it goes, and how it fits what is there
- **The mesa:** the round hill at (−12.6, −79.9), 10.5 m high. Its neighbours:
  - the Hacienda's terrace is 75 m north-east;
  - Ilka's survey camp is 30 m south (the end of the track from Kesh);
  - the research post is south-east;
  - the School of Magic's path and the old harbour basin are west.
  
  The water channels ring it except on its north side and by the camp. They stay, by the user's decision.
- **Paths and walkers:** no Kesh walker, yacht route or chapter route passes here.
- **BU-70's family** moves to the top's east half (switch on). Their things are the mats, the lean-to, the washing line,
  the beacon and its favour. The round disc, the star, the stage billboard and the crowd rails (from the "singer"
  reading) are not built. Their lines already fit Esmer ships.

## The climb
- From the camp's north edge a sand path runs to the mesa's foot, held at least 0.6 m over the water.
- Then a path 2.6 m wide is cut into the flank. It winds about 150° round it, 25 m long, to the top's north-west corner
  (10.5 m). The grade is about 0.30, then 0.40 (the game walks up to 1.1). There are rope posts on the outer edge and no
  jump.
- **Halfway is a landing** (7 m) with **the round door**, slid half open.

## The top
- The top is held level at 10.5 m, a 15 m square with old concrete. Four dark Esmer landing posts stand at its corners;
  one is knocked over.
- **The X lid** is 6 × 6 m, 1 m lower, in the middle, with a ramp down to it on its south side and a painted cross.
  **One quarter is torn up over the launch shaft, with a ladder going down: the second way in.** It has its own read.
- The family lives on the east half: the mats, Dunya, Tobi by the beacon's mast, the NO LANDING board. The lean-to is on
  the west side and the washing line runs along the north.
- A fallen dish antenna lies on the west shoulder.

## The base as stage 2 had it (superseded by "Built" above)
**The upper floor** (`esmerbase`, 18 × 12 m, one cut-away room with low walls):
- **The guard room**, behind the round door: an empty rack and the watch desk. **Its console still glows** (discovery 1).
- **The dormitory**: two double bunks stripped to the frames, **one still made**, and lockers. **One locker has a child's
  chalk drawing** (discovery 2).
- **The lobby**: the **lift** (a cage, its car, a sliding gate, a call button) and the **service stair** down.

**The hangar** (`esmerhangar`, 26 × 18 × 7 m, in the mountain's heart):
- **The shuttle**: a round lens of a hull on three legs, one buckled, its canopy dull, its ramp half down. It is our own
  shape, not the original's craft. It stands before the **launch shaft**.
- **The launch shaft**: a half-round bay in the far wall rising out of view, its broken lid's plates hanging at the top,
  light and sand coming down. A ladder runs up it to the lid on the top.
- Crates along the side, some emptied.
- The lift's cage, with its car up the shaft while it is upstairs.
- The stair up the left wall.

**Ways between them, and out.** Every way in has a way out:
- The round door ↔ the upper floor.
- The lid ↔ the hangar, at the shaft's ladder.
- The stair between the floors, which always works.
- **The lift**: a call button at both ends brings the car (about 2.4 s), then *Go Down* / *Go Up* rides it. Standing in an
  empty cage (a save made there) brings the car at once, so it never shuts him in. The lift's place is not saved; it is
  upstairs on load. The stair stays a way down if the car is ever elsewhere.

## What the player finds (story-light)
- **The console's last entry** (guard room): "a date twelve years old, and one word nobody here can read".
- **The child's chalk drawing** (dormitory): a round ship over a square pad and a lit lamp. The chalk is fresh, so
  someone small comes in here.
- The shuttle and the shaft each have a short read; so does the lid.
- **Questions left open on purpose:** why the Esmers left; who left the console on; who still comes in; where the sealed
  door in the Hacienda's yard leads; whether the beacon ever answered a ship.
- Later, not built yet: a small giver, and Tobi noticing the lid.

## Which chapters, gated by what
- The island is reached from chapter 4 on (`travel.js`). The mesa, the climb, both ways in, the lift and the stair need
  **no flag**.
- The family is there from chapter 4 on, as BU-70 had it. Nothing on the main path reads anything here.

## Performance budget
- **Outdoors:** every piece goes into the island's static batch (`desert.js B`, merged per material) with the island's
  materials. No new texture, no new light. Target: under +10 main draws on the top, under +3 elsewhere.
- **The base:** its own lazy group (`regions.js` 'esmerbase': both rooms), built when a way in is used. Each room's kit is
  merged per material. The moving parts are separate meshes: each lift car and gate, and the shuttle (ten meshes).
  There are three lights per room. Draw counts are measured in the screenshot run (below).

## Constants (one place: src/game/esmer202.js `EB`, `EBR`)
| Constant | Value (desert.js's local frame) | What |
|---|---|---|
| `EB.mound` | (−12.6, −79.9) | ORDER-88's mesa top (39, −12), turned |
| `EB.top` | y 10.5, half 7.5 | the top, held level |
| `EB.lid` | half 3, y 9.5, ramp 1.2 × 2.2 m (south) | the X lid |
| `EB.hatch`, `EB.hatchOut` | (+1.5, −1.5) r 0.8; (−1.4, +1.4) | the broken quarter; where the ladder puts him |
| `EB.family` | pad (4.6, 3), mast (5.6, −4.6), post (0.6, −6.4), lean-to (−5.2, 3.2) | BU-70's things, from the centre |
| `EB.lead`, `EB.spiral`, `EB.climb` | as before | the sand path, the climb, its heights (landing 0.55–0.69 at 7 m) |
| `EB.doorU` | 0.62 | the round door on the landing |
| `EB.sealed` | (43.65, −118.6) | the sealed door in the Hacienda's yard |
| `EB.baseAt`, `EB.hangarAt` | (13100, 0), (13200, 0) | the rooms |
| `EBR.base`, `EBR.hangar` | in each room's frame | the lift, its button, the stair, arrival spots, the shaft, the ship |

## Saves and old games
- **No new flag.** New text keys only:
  - the rooms' names (`room_esmerbase`, `room_esmerhangar`);
  - `dl_e202_lid`;
  - `e202_log`, `e202_drawing`, `e202_shuttle`, `e202_shaft`;
  
  all with Hebrew.
- A save inside either room loads with the switch. Without it, it loads in the room, and the round door's and the lid's
  ways out land at the pier, because the climb is not there without the switch. The stair and the lift work either way.
- BU-70's flags keep their meaning; the beacon simply stands on the mesa.

## Tests and pictures (automated runtime only)
- `tools/esmer202-probe.mjs` (one run, by input except the first placement at the camp): see "Probe" below.
- `tools/esmer202-shots.mjs` + `tools/esmer202-sheet.py` produce `captures/esmer-202/` and `sheet.png`.
- `tests/module-parse.mjs` PASS. `node tools/he-bundle.mjs` and `tests/dialogue-check.mjs` PASS.
- Not run: any full suite (the switch is off by default), and a switch-off browser run. That the game is unchanged with
  the switch off rests on the source only.

## Probe (`SERVE=1 node tools/esmer202-probe.mjs`, stage 2)
**Run 2 (final code): 18 of 18 PASS, no page errors.** Chapter 4 was set by flags. Twinsen was placed once at the camp's
north edge; everything after that was by input (A* walks, E to use, Classic controls). In order:
1. The places are built and both ways in are offered. The family is on the top at 10.5 m.
2. The ground: the path is dry all the way, the landing is at 7.0 m, the top at 10.5 m, the lid at 9.5 m, the ramp at
   10.0 m. The channels read −0.66 and −0.83 m (water, as kept).
3. From the camp up the climb and in by the round door: 17 s of game time.
4. The upper floor: the console and the drawing read. Down by the lift.
5. The hangar: the shuttle and the shaft read. Up the stair; the upper floor's call button brings the car; down by lift.
6. Up by lift; down the stair; the hangar's call button brings the car; up by lift.
7. Out by the round door onto the landing, 2.1 m from the door, at 7.0 m.
8. Up the rest of the climb, down the ramp, in by the lid: into the hangar at the ladder. Out by the ladder onto the lid
   (9.5 m).
9. Up the ramp to the family. Tobi asks; one ball throw lights the beacon; Dunya pays 10 kashes.
10. Save on the top → death → Retry: back on the top, lamp lit, payment kept.
11. Back down to the camp (25 s).

Run 1 had 17 of 18. The way out by the round door put him on the path's sloping outer edge, 0.6 m low. The landing was
widened before the door (`esmerGround`) and run 2 found him level.

## Draw calls (main + shadow, one frame; High, 960×540 at device scale 2; the screenshot run, switch on)
| Spot | Draws |
|---|---|
| the camp, looking at the mesa | 50 + 13 |
| the landing, at the door | 67 + 14 |
| on the top (the island laid out below in view) | 186 + 23 |
| the upper floor | 33 + 2 |
| the lift (upper floor) | 33 + 2 |
| the hangar | 34 + 3 |

There is no switch-off comparison, so these numbers say nothing about cost. The top looks out over most of the island
(Kesh, the School and the camp in the frustum), so the 186 is mostly the island's own draws; that is not measured.
A before/after at the top is a next step.

## Pictures (the full build: 1 overview + labelled, 2 approach, 3 climb, 4 door, 5 top, 6 hall, 7 dormitory, 8 lift lobby, 9 hangar, 10 the light shaft)
`captures/esmer-202/` holds eight pictures plus a labelled overview, and `sheet.png` (automated runtime only, SwiftShader).
The pictures are: overview, approach, climb, door, top, upper floor, lift, hangar. To remake them:
`SERVE=1 node tools/esmer202-shots.mjs <dir>`, then `python3 tools/esmer202-sheet.py <dir> captures/esmer-202`.

## ESMER-613 (8.12): the console's keys and the second way out (DEADENDS-613 C1, C3; D3 too)

The user's pick, 8.12: "Puzzle + exit". **On by default; `?esmer613=old` brings back the base as above** (the console a
read, the welded bulkhead, the yard shut in). With `?esmer202=old` there is no base and none of this. Evidence label:
**automated runtime only (SwiftShader)**; nobody played it.

**The console puzzle (C3).**
- Clue: the dormitory's chalk drawing now has two chalk arrows. It reads: a square pad, an arrow up to a round ship, an
  arrow on to a lamp, lit (`e613_drawing`).
- Mechanic: E at the watch desk gives the console's line, which names its four worn picture keys (a square, a circle, a
  wave, a lamp). Then the keys open in the shops' list (`openMenu`; keyboard, pad, mouse or touch).
  - A pressed key stays down and is greyed out.
  - Once three are down they are checked against the drawing: **square, circle, lamp**.
- Wrong: all three spring back up with a click and a deny sound (`e613_wrong`). Nothing is lost. From the second wrong
  try, Twinsen adds a spoken hint: the drawing had arrows, so the order may matter (`e613_hint`).
- Leaving the list half-pressed resets the keys. Spamming E cannot solve it, because a pressed key cannot be picked again.
- Solved:
  - The word on the screen stops blinking and stays bright.
  - A drawer gives **15 kashes**, paid once, with the flag set before the pay. No clover leaf (CLOVER-BALANCE).
  - Twinsen copies the word. It becomes an inventory note, "The Console's Word", and a journal line under Harbour trade.
  - After that the console is a read.
- Later: **Neska at the Esmer trading house** (story/shops.js) reads it at her next talk, once: "back soon", "a very long
  lunch", "so nobody worries". The note's description changes to her reading. Nothing says why the Esmers left or who
  still comes in.

**The second way out (C1).**
- The hall's left-wall bulkhead (D3's welded one) is **bolted from this side** now.
- "Draw the bolts" (E): the bolts slide back and the plate slides aside on the dark passage. Its exit `e613-yard` lands in
  the Hacienda's yard, before the iron door.
- From then on the iron door stands slid open and is a way in. It leads to the hall, 2.4 m out from the bulkhead.
- Before the bolts are drawn, the yard side has one line: "bolted from the other side" (`e613_yard`).
- The yard was walled on all four sides (DESERT-73), so a way out into it would have been a dead end. The south wall now
  has its old gate's gap (1.4 m between two stone posts, a plank leaf swung open flat against the wall outside). This is
  in `desertold.js`, the only change outside this feature's files. The yard can therefore be walked into from outside,
  and out of.

**Saves.**
- New flags, all optional: `e613_solved`, `e613_miss`, `e613_bolt`, `e613_read`. An older save has none of them: the
  keys are unsolved and the bolts shut.
- On a load or a new game, the bulkhead and the yard door take their place at once.
- A save made in the yard and loaded where the yard is shut in again (`?esmer613=old`) is put outside the gap's place.
  Without the switch the yard can't be reached, so the old game never meets this.
- The `e613-yard` exit answers without the base (the dock), as the other exits do.

**Test:** `SERVE=1 node tests/esmer613.mjs` (by input; the trip to Citadel is placed). Results: FEEDBACK-REGISTRY row 244.

## Questions for the user
See the report.
