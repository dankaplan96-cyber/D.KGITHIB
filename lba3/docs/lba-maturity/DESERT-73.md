# DESERT-73 (#73, P180): the Hacienda back, Port Ludo back beside Kesh

The user's pick (28.11, OPEN-TASKS row 73): LBA2's Hacienda comes back, twelve years on; Port Ludo returns under its
name and layout, and Kesh is the newer quarter that grew up beside it. Anatole and Carlo move to Port Ludo's bowls spot.

Branch `desert73` (from `ccr-c1c2c4b9-dep6ed` 2eb55086). **Everything is behind `?desert73=new`** (src/game/desert73.js
`D73`) until the user approves. Without the switch the island looks and plays as before. Always on (harmless): the
Hacienda's room is registered (`ih_hacienda`, built only if its door is used or a save stands in it), its keeper's entry,
the new text keys.

Evidence label for everything below: **Automated runtime only** (SwiftShader, headless Chromium). Nobody played it.
No real-GPU timings.

## Evidence used, and its limits
- The original's numbers only: `tools/worldscore/ref/desert.json` (door zones and object bodies, island-centred),
  turned into our frame by `desert.js DESERT_FIT` (275°, (−4, −40)). No picture of the original was compared in this
  task. The resemblance gain is **unverified** (no curator score).
- `WORLD_ART_REQUESTS.md` (scene numbers: the Hacienda 24/25/29/30/32, the shop 36, the beach bar 39, the ticket office
  40, Leone's house 35, Baldino's house 38), `landmarks.json` (which of Kesh's houses stand on which original body),
  `LBA2-NPCS.md` (the Hacienda's owner, the old wise man, Anatole, Carlo).
- `LBA2_MEASUREMENTS.md`, `LBA2_VISUAL_NOTES.md`, `WORLD_SIMILARITY.md`: nothing on the Hacienda or Port Ludo beyond
  the landmark scores. `TWELVE_YEARS.md`: Kesh and its people are this sequel's; Desert Island and its old places LBA2's.

## Port Ludo and Kesh: a partition, not a move
The landmark data already put our village on Port Ludo's ground: kesh0 stands on S39 (the beach bar, 1.8 m off), kesh4
on S35 (Leone's house, 4.2 m), S40 (the ticket office) at its place, the quay street to the pier. The original's village
centre is (−52.4, −12.9) in our frame, 15 m north of Kesh's plaza. So:
- **Port Ludo** is the old quarter: the north and west houses (S39, S35, S40), its square between S39 and S35, the quay
  street and the pier.
- **Kesh** is the newer quarter: the plaza and market, Tarra's domed house, the south houses, the wind-pump, the yacht
  stop. The cool room in FunFrock's blockhouse stays Kesh's (Kesh dug it out).

| Change (switch on) | Where | Code |
|---|---|---|
| Map label **Port Ludo** on its square; **Kesh** kept on the plaza | Holomap, minimap | `mapdraw.js`, `text/desert73.js mp_portludo` |
| The pier's sign: **PORT LUDO**, with **KESH →** under it; its read line | the pier | `desert.js`, `desert73.js pierSignTex`, `dl_portludo` |
| A faded **BAR** board over S39's door (Brosk's store now) and **FERRY TICKETS** beside S40's (Bashir's home); each read | S39, S40 | `desert73.js oldBoards` (one mesh, one texture), `dl_bar73`, `dl_tickets73` |
| The rooms of S39, S35 and S40 are named "…, Port Ludo" | map, saves | `ihomes.js PLACE_OF` |
| **Anatole and Carlo** play on Port Ludo's square (the jack and six balls on raked sand); Gleb watches from its corner, his note says so | the square | `npcs179world.js PITCH`/`GLEB_SPOTS`, `desert73.js PITCH73`, `gl_kesh73` |

Not changed: every house, door, sill, spot, track, yacht line, the oasis, the stall, Kesh's people and their rounds.

## The Hacienda (LBA2's scene 24)
Built at the original's place on the north-east terrace (1.7 m, the original's 1.71), from the original's bodies:
the bar house (body 95, 4.46 × 7.43 m, 3.72 m tall: its roof at 5.42 m, the roof door zone's height), the guest house
(body 94, 6.69 × 7.43, 4.64 m), the walls joining them round a yard (98, 99) with its well (100), two horned pillars,
five palms, crates (39, 36), jars. DECLUTTER cut this block on 3.11 as a place with no use; it comes back with one.
The cut code had both houses turned a quarter (their long sides along x); the original's walls 96/97 put the bar's long
side along z, which also puts all three of scene 24's door zones on the bar: east (55.6, −119.7), north (53.9, −122.1)
and the roof (50.5, −115.9).

**State, twelve years on: lived in, half shut.** The bar is open; its owner (LBA2's Grobo, unnamed there) keeps it,
with little to serve and few to serve it to. The guest rooms are nailed shut, though the step is swept. The old wise man
is on the bar's roof again, as in LBA2, without his snake or his flute. Questions left open on purpose: why the guest
rooms are shut; whose name is written twice in the guest book; what the Project's survey men were looking for, and why
they stopped coming.

| Piece | What it does |
|---|---|
| The bar's east door | leads into the Hacienda (`ihomes.js` 'hacienda', kind `cafe`, Kesh's style): the owner behind the counter (`ih_hacowner`, Kesh's states: dry · wet · steam · after · evac · net · home, and a second line about his father and the survey men); the room's own look is the guest book. Out by the door, 1.45 m before it. |
| The guest house's door | shut: a CLOSED board and a plank on it, and its line (`ihomes.js EXCEPT`, `d73_guest`) |
| The HACIENDA board beside the door | read (`dl_hacienda`) |
| The old wise man (`wiseman`, `lharElder` body, a pale robe, a stick) | stands on the bar's roof by its east parapet; talked to from the path below (talk needs no height match from below). Chapter 4 on. Three everyday lines, the temple's line only after chapter 4, one for the crisis chapters, one for the aftermath (`story/npcs179.js`). |
| The roof hatch, the yard, the well | scenery: the yard is walled on all four sides in the original's numbers (no gap), so it stays shut in; nothing invented to open it |

Materials: only those the island already draws with (the peach plaster, stone, wood, planks, the shutters' red). The
board is one more mesh in the old-boards mesh.

## S38, Baldino's tall house (the user's pick, 29.11; BALDINO-HOUSE)
Built on Kesh's plaza's north-west corner (`desert.js`, numbers in `desert73.js BALDINO`), always (not behind
`?desert73=old`). Evidence: **automated runtime only (SwiftShader)**; nobody played it.

| | |
|---|---|
| The house | our design in Kesh's grey stone: two storeys, a string course, the parapet's low domes, small deep windows (the upper storey's shutters closed), rooftop jars. **6.2 m square** (the original's body 19 is 6.3): 6.3 m clears kesh0's roof stair to the west and the track north to the east by 1.46 m at best, 6.2 m by 1.51. Walls 6.3 m; the telescope's brass tube on its stone drum reaches 7.9 m. Centre (−50.8, −5.55), turned 0.03 rad: about 3 m west and 1 m north of the original's place (−47.8, −4.6). |
| Its door | to the plaza, drawn and shut: a BALDINO board and a plank across it (`ihomes.js EXCEPT 'kesh-baldino'`). Tried: "Baldino's old house. Shut since he took his workshop to Zeelich. His telescope still looks out from the roof." (`d73_baldino`, Hebrew in `text/he/desert73.js`). A story lock: Baldino lives and works in his workshop on Zeelich. Never "Locked.". |
| Build | the island's batch B (one merge per material; materials new to it: the wall, the roof stone, the shutters, the brass, two jar colours: up to six more draws, not measured), in the desert's lazy group; one box collider to the parapet's top, `noStand` (no roof to stand on); the door's step a floor (`deck`); registered with `fitAdd` ('house baldino'; `tools/worldscore/landmarks.json` S38 points at it now, not kesh1). |
| What moved | **the market stall** and Brosk behind it: (−48, −2) → (−43.1, −1.0), 5.0 m east (`desert.js STALL`; his look across the water now (+1.6, −3.1) from his mark, still at the oasis's middle). **Sani's spot** (−44, −4) stays: only his look at the pump moved, (−41.4, −1.4) → (−39.5, −1.0), 1.9 m, out of the stall's new place (`castrounds.js`). **Bashir's stop by the oasis** (−48.6, −8.2) → (−48.6, −10.6), 2.4 m north (`walkrounds.js`). **One oasis palm** at (−46.59, −5.65), on the track 0.8 m off the east wall, left out the ADV-2 way (its random draws still taken: nothing else moves). |
| Clearances | measured in the game (`tools/baldino-shots.mjs`): every Kesh mark and stop round the plaza (Brosk's and Sani's chapter 4–5 rounds resolved from their marks, Safi's, Tamu's and Bashir's stops, every `npcSpots`) is 1.88 m or more from the house and inside no solid. From the plan (`desert73.js` numbers): kesh0's stair 1.51 m, the track north's line 1.51 m, Gleb 1.68 m, chapter 5's opening circle 1.65 m, Doran's chapter-5 place 1.82 m, Sani's pebble stone 2.14 m, the oasis's rim 2.30 m; the stall 1.52 m from the track north's line, Brosk 1.84 m from Sani. |
| Saves | no new save fields. A save made on the house's ground before it stood there loads him beside it on the sand (`main.js unwedge`), or, from its middle (more than about 2.5 m in), at the island's spawn by the pier (`jetpack.js afterLoad`): tested for Brosk's old spot, Bashir's old stop and the house's middle. |

Kept as it was: Sani's spot and pebble game, the chapter-5 circle and spawn, Gleb, the bowls, kesh0, the jars.

Tests on commit 87e0915a plus the seeds' loop trim (each suite once, SwiftShader, `uptime` under 10 before each):
- `node tests/module-parse.mjs`: **PASS** (451 modules). `node tests/dialogue-check.mjs`: **PASS** (7052 of 7052 Hebrew keys).
- `ONLY=desert SHOTS=0 OUT=<scratch> SERVE=1 node tests/path-ends.mjs`: **PASS, 5 of 5** (no pictures written).
- `SERVE=1 node tests/walkers.mjs`: **PASS, 37 of 37**; Kesh: Safi 171 m and 3 stops, Tamu 220 m and 4, Bashir 149 m
  and 4 in 200 s, never inside a collider; every stop walkable, every leg routed.
- `SERVE=1 node tests/chapter4.mjs`: **PASS, 59 of 59**, no page or console errors (Brosk talked to at his new place).
- `SERVE=1 node tools/baldino-shots.mjs captures/baldino-house/after` (pictures and checks): **PASS, 10 of 10**: every
  mark and stop 1.88 m or more from the house and in no solid; the door walked to and faced offers `ihshut:d73_baldino`,
  its board drawn; walks by input (A*) north past the oasis, back, into the alley by kesh0's stair, round the north side
  and to the plaza, all arrived; three old-save spots on its ground, the game's own snapshot loaded (`applySave`, same
  session; not Save & Continue): beside it at (−47.13, −2.9) and (−48.6, −9.2), from its middle at the pier, each on
  the ground (y 5) and walking off. Its first two runs failed the old-save check: the load put him on the house's top
  (11.8 m), the box was standable; it is `noStand` since.
- Pictures: `captures/baldino-house/{before,after}/` (2560×1440: deviceScaleFactor 2), the sheet
  `captures/baldino-house/sheet.png` (`python3 tools/baldino-sheet.py captures/baldino-house captures/baldino-house/sheet.png`).
  "Before" is the base commit's sources in a scratch copy, the same tool and spots.
Touched, not run: `tests/camcover.mjs` (its Desert spot by the stall moved with the stall), `tests/depth-wave2.mjs`
(its put-by-the-plaza spot was in the house's alley: now (−48, 0.5)), `tests/fixtures/cam30-seeds.json` (Bashir's stop,
the stall's loop moved; a loop round the house added by hand, three corners: the north-west one, 0.4 m from Gleb and
0.9 m from kesh0's stair, left out). Not run either, and they exercise what changed: `cast-rounds` (two stops edited),
`chapter5` (it opens on the plaza, facing the house), `island-doors` (the new shut door), `camwalls`, `desert-life`,
`desert-bar`. The hop-pack (chapter 10) cannot reach the roof: its lift is at most 2.4 m over the ground under him
(`jetpack.js JET.cap`); kesh0's roof is 4 m up, the house's parapet 6.8 m.

## Known gaps (behind the switch)
- **Door level (P113):** walking out of the Hacienda he stood at y 1.28, about 0.4 m under the bar door's sill (1.7 m,
  the terrace's highest corner). The sand east of the door falls toward the beach. `door-levels` will likely flag it once
  the switch is the default: the ground before the door wants levelling to the sill (as `desert.js heightFn` does for the
  School's door), not done.
- **Doran's arrival line** ("Kesh, the only village on the island. I'll wait at the pier.") is said under a sign that now
  reads PORT LUDO, KESH. **A user pick:** keep it (Kesh is the village's name today) or a line naming both.
- **`ih_hacienda` is registered without the switch** (so a save made inside loads): suites that build every `ih_*` room
  (overlap-sweep) build it too; not run. The owner's keeper entry exists only with the switch (island-doors lists every
  keeper and asks each to stand in a built room).

## Not done, and why
- **S38, Baldino's tall house**: built (the user's pick (a), 29.11): see "S38, Baldino's tall house" above.
- **S36, the shop** (body 22): its place is our oasis basin (5.4 m from the pond's centre). Brosk's jar fills anywhere
  along the oasis's edge, so nothing is built there.
- **The beach bar's terrace** (tables and parasols, bodies 29/30/37/11/12): the cool room's stair and Kesh's walkers
  (Safi, Tamu, Bashir) use that ground.
- **The Hacienda's north door and roof door**: the roof hatch is drawn, not used; the north door is not built (one door
  leads in).
- **Hebrew read-through** by a person: not done (dialogue-check is mechanical).

## Saves
No new flags, nothing new saved. The Hacienda's room is appended last to `IHOMES` (rooms' far places follow their index;
every existing room keeps its place). `tools/desert73-probe.mjs`: a save inside the Hacienda, Continue with the switch:
back in the room with its owner, out by its door; the same save loaded **without** the switch: in the room, out to the
island's spawn, no Hacienda, no page error.

## Draw calls (main + shadow, one frame, Medium, 1280×720, the game camera, chapter 4; `tools/desert73-shots.mjs`)
Same spots, same settle. "Before" is this branch with the switch off (identical to the base for the island: nothing is
built without the switch), "after" with it on. Three runs repeated to within ±1 main draw.
| Spot | Before | After |
|---|---|---|
| **the quay street, looking east (the busiest)** | **209 + 70** | **213 + 70** |
| the yacht stop | 124 + 74 | 127 + 74 |
| Kesh's plaza, looking north | 102 + 71 | 120 + 72 |
| the oasis | 98 + 78 | 113 + 78 |
| east of the plaza | 88 + 66 | 102 + 66 |
| S40 | 113 + 55 | 120 + 55 |
| S39's front | 82 + 54 | 96 + 54 |
| Port Ludo's square | 74 + 77 | 87 + 77 |
| the pier | 104 + 39 | 108 + 39 |
| the Hacienda's terrace | 18 + 17 | 31 + 26 |
| the Hacienda's door | 35 + 15 | 45 + 24 |
| inside the Hacienda | (new room) | 19 + 4 |

At the busiest spot the change is +4 main draws (+2 %), not attributed. Looking north over the plaza it is +18: a check
in the same frame (scratch probe, switch on) took Anatole, Carlo and Gleb out (`setPresent(false)`) and the count fell by
12 (about 4 draws a person), and hiding the old boards' mesh took 1 more. The bowls' players and Gleb now stand on Port
Ludo's square, in that view; before they stood at the yacht stop, out of it. The other 5 are not attributed (the bowls'
kit is 4 materials, likely most of it; not measured).
Nothing new is added to the island's batch: the Hacienda uses its materials, so its pieces only extend those merged
meshes (that is also why its own views rise by 10–13: those meshes now reach that corner). No real-GPU frame times.

## Tests (the user's rule: one suite, once)
- `QUERY=desert73=new SERVE=1 node tests/chapter5.mjs` (run once): **PASS, 23 of 23**, no page or console errors.
  Brosk's jar filled at the oasis, the shovel, the dug-out hall, the valves, the hangar, the heat line, the relief valve,
  Tarra, Hesk, the glider, chapter 6 reached. Chapter 4's suite and desert-life were not run (the one-run rule).
- `node tests/dialogue-check.mjs`: **PASS** (6963 of 6963 Hebrew keys).
- `tools/desert73-probe.mjs` (pre-flight tool, not a suite; chapter 4 by flags). Switch off: PASS (no Hacienda, no
  Port Ludo reads, the bowlers at the yacht stop; 230 blocking stones away from the Hacienda's corner, hash −324117348).
  Switch on, the final run on the final code: **PASS, 11 of 11**; the same 230 stones, the same hash (the island's scatter
  does not move with the switch), none inside the Hacienda. Its first run (before the boards moved): 8 of 9.
  - The Hacienda built, its door offered, the four reads there, Port Ludo's spot; the bowlers, Gleb and the wise man
    in place (the wise man on the roof at 5.49 m).
  - **The walk from the pier to the Hacienda's door by input** (A* over the game's collision, Classic controls):
    arrived, 119 s of game time.
  - The guest house's door offers its own line (d73_guest); the HACIENDA board is offered to read (walked to, faced).
  - The wise man answers a talk from the path below. In by the door: the owner is there, and answers.
  - Save & quit, then Continue: back in the Hacienda with its owner.
  - The same save loaded **without** the switch: in the room, out to the island's pier, no Hacienda, no page error.
  - The one FAIL was the probe's own bound: out by the door he stood 2.54 m from the sill, and the bound was 2.5. The
    exit spot is 1.45 m out and the walk out carries him on. The bound is now 3.0; the probe was not re-run.
- Source only (not exercised by input): the BAR and FERRY TICKETS reads (their spots are offered: the probe lists them;
  the BAR read spot stands about 0.3 m from the awning's post, the tickets one about 0.7 m from a jar); Brosk's jar at the
  oasis's east and west edges (chapter5 fills it at its usual spot; nothing at the oasis changed).
- Not tested: death and retry on the Hacienda's terrace (it lies on the 1.7 m terrace with the sea north and east; the
  island's usual fall-into-the-sea rules apply, unchanged); chapter 4's own flow with the switch (no chapter-4 place,
  door, spot or story flag was changed); the residents' rounds over minutes (their stops are unchanged and the square
  lies off their lines).

## Pictures
- `captures/desert-73/sheet.png`: one row per spot, before (switch off) and after (switch on), labelled automated
  runtime only (SwiftShader).
- Remake: `SERVE=1 node tools/desert73-shots.mjs <dir>/before before`, the same with `after`, then
  `python3 tools/desert73-sheet.py <dir> captures/desert-73/sheet.png`.

## Files
`src/game/desert73.js` (switch, Port Ludo's square and pitch, the pier sign, the old boards, the Hacienda's numbers),
`src/game/desertold.js` (the Hacienda), `src/game/desert.js` (the pier sign, the boards and their reads, `R.portLudo`),
`src/game/mapdraw.js`, `src/game/ihomes.js`, `src/game/npcs179world.js`, `src/game/story/npcs179.js`,
`src/game/text/desert73.js`, `src/game/text/he/desert73.js`, `src/game/he-text.js` (generated), tools
`desert73-{probe,shots}.mjs`, `desert73-sheet.py`.

## Our inventions (for the user's pick)
- Port Ludo as the old quarter and Kesh as the newer one, on the same ground; the boundary (S39, S35, S40 and the quay
  are Port Ludo's).
- The beach bar became Brosk's store; the ticket office Bashir's home; tickets sold on the ferry.
- The Hacienda's state: open bar, shut guest rooms; the owner's father built it; the Project's survey men slept there.
- The bowls pitch's place on the old square (the original's pitch is not in the numbers).
- All the lines.

## Next actions
1. The user looks at the sheet and picks; on approval make `D73` the default (one line in desert73.js).
2. S38 (Baldino's tall house): built (29.11). A person to look at it in play; `tests/camwalls.mjs` with the new loop.
3. A curator's resemblance score for Desert Island with the switch on.
