# CITADEL-72 (#72, P180): Citadel's interiors closer to LBA2, and the school back

The user's pick (28.11, OPEN-TASKS row 72): Mr Bazoo's shop, the ferry ticket office, the pharmacy, the baggage claim
hall, Paul's old harbour home (someone else lives there) and Chez Luc closer to LBA2 in layout and feel, with signs of
the twelve years; the school back on Citadel with a teacher and children.

Branch `citadel72` (from `ccr-c1c2c4b9-dep6ed` f9d42429). **Everything is behind `?citadel72=new`** (src/game/citadel72.js
`C72`) until the user approves. Without the switch every room looks and plays as before, same cast, the 'stone' house
shut. Always on (harmless): the `cschool` room is registered (built only if a save stands in it), its map name, its
voices' entries.

Evidence label for everything below: **Automated runtime only** (SwiftShader, headless Chromium). Nobody played it.
No listening test. No real-GPU timings.

## Evidence used, and its limits
- Layout facts come from the text descriptions of the user's study renders: `tools/testlab/WORLD_ART_REQUESTS.md`,
  LBA-CITADEL-1 to -8. The curator's gap notes come from `docs/lba-maturity/resemblance-citadel.md` §1–4 (R-INT).
- The study renders are not in the repository, and `tools/lba-source/studyrender.py` has no inputs here. So no picture
  of the original was compared in this task. The resemblance gain is **unverified**.
- LBA2's scene 37 (the school) was never rendered. The classroom is **ours, "rebuilt"**. Only the door's place, the
  hip roof with its teal coping and the teal windows are LBA2's. The outside was already right (CITADEL-85).

## What changed (with the switch)
| Room (LBA2 scene) | Gap named in the evidence | Change | Twelve years on |
|---|---|---|---|
| Chez Luc (s3) | LBA2's walls are pale stone with crenellated tops; ours were dark and plain | pale rounded blocks; merlons along both far walls' tops | kept: timetable, Esmer jars, radiator; Old Tim kept |
| Mr Bazoo's (s14) | dark walls against pale; LBA2's arched door missing | pale blocks; the arched door | a Project heat radiator under the price board; Miss Bloop's case kept in place (`BLOOP` unchanged) |
| Ticket office (s8) | walls dark grey, LBA2's pale rounded blocks; the study's "arched door" | pale blocks; the arched door | a stand of forgotten umbrellas by the coat stand (LBA2: the clerk's son stole umbrellas); Ines kept |
| Pharmacy (s22) | darker, no arch door; the study names two globe lamps (left front and right), ours had one | pale blocks; the arched door; the left-front lamp | kept: the Mosquibees' honey shelf, prescriptions board |
| Baggage claim (s5) | pale stone; stepped outline | pale blocks | an old case on the belt's end that nobody claimed |
| Paul's home, now Nell's (s7) | LBA2's curved wall ends | rounded ends on both far walls; Nell's half-built machine moved off the room's middle (LBA2's sitting room: armchair, table) to her corner by the right wall | Nell lives there; Paul's sailboat on the sideboard stays |
| The school (s37) | not built; the door was a shut private home (Tibbo's) | the 'stone' house's door opens on a classroom (`cschool.js`, room `cschool`): blackboard and the teacher's desk on the left wall, two rows of desks and benches facing it, the children's drawings round two class pictures on the back wall, a globe of Twinsun with its two suns, a bookcase, a ball basket, a coat stand, the arched door. Outside: a bell beside the door and a chalk slate | the old class's faded picture beside this year's; the teacher's lines: the class the ship took, Ferdi, the rebuilt school, the Sunbridge Project paid for the roof |

People in the school (`roomlife.js` ROOMS.cschool, only with the switch): **the Teacher** (LBA2's, unnamed there; a
Rabbibunny body, rust cardigan, her register) at her desk, the board, among the desks, at the window counting ships.
Pupils **Pim, Rosa, Teo, Mina** (Quetch kid bodies; kids of all races is "not now"): each on a bench, then the board,
the globe, the balls, the drawings. Nobody in the evacuation. Lines: `text/cschool.js`, Hebrew `text/he/cschool.js`.
Voices: `engine/voice.js` (cs_*).

Not changed: doors, exits, spawns, every `*_PLAN` key, NPC marks (no furniture moved under a mark), the 1.25×
ROOMS-FULL scale, the WAVE7 back store, the cellar door, every prompt and quest.

## Not done, and why
- **The baggage claim's stepped outline** (LBA2: "the hall is offset; the front block is narrower and stands higher").
  The text does not say which way the step goes or what "higher" means. The near sides are low rims in the cutaway, so
  a step there would read only as a low wall. The front-left corner holds WAVE7's back store. Not guessed.
- **LBA2's exterior shapes** (Bazoo's four bodies, the barrel roofs) are outside this task's rooms.
- **Hebrew read-through** by a person: not done (dialogue-check is mechanical).

## Doors and shells
- Each room's door stays where it was: the left wall's front end, matching its house's front door.
- The arched door (bazoo, ticket, pharmacy, cschool) is the shell's `kind: 'arch'` opening plus `citadel72.js archDoor`.
  It rests on the study notes (the ticket office's "arched door") and the curator's R-INT notes (Bazoo's and the pharmacy's
  arch door missing). Chez Luc, the baggage claim and Nell's keep square doors inside: no note asks for an arch there.
- The school: the 'stone' house (town.js, unchanged) with LBA2's hip roof. Door → `cschool` (r 0.9), out to 1.2 m
  before the door, facing away (`cschool.js schoolDoors/schoolExit`). The room is registered even without the switch,
  so a save made inside loads and walks out.

## Saves
No new flags, nothing new saved. Checked by `tools/citadel72-probe.mjs`: a save inside the school, Continue with the
switch **off**: in the school, on its floor, empty, out by its door to before the house; the door is shut again (the
old locked prompt). With the switch **on**: in the school with its five people, out, and the door open.

## Draw calls (main + shadow, Medium, the room camera, chapter 2; `tools/citadel72-shots.mjs`)
| Room | Before | After |
|---|---|---|
| Chez Luc | 52 + 4 | 52 + 4 |
| Mr Bazoo's | 42 + 5 | 41 + 5 |
| Ticket office | 39 + 6 | 39 + 6 |
| Pharmacy | 29 + 5 | 30 + 5 |
| Baggage claim | 37 + 4 | 37 + 4 |
| Nell's (Paul's) | 21 + 4 | 22 + 4 |
| The school | (street: 66 + 68) | 40 + 4 (new room) |

The pale blocks replace the old stone material in each room (no extra material). New pieces use the rooms' own
materials and merge into the room's Kit.

## Tests (the user's rule: one suite, once)
- `tools/citadel72-probe.mjs` (pre-flight tool, not a suite): every changed room and the school entered by its door by
  input, spawn on the floor facing in, people on the floor and off the furniture after 20 s, the school's five answer a
  talk, out by the door, in again; the save checks above; 0 page errors.
- `node tests/dialogue-check.mjs`: **PASS** (6936 of 6936 Hebrew keys).
- `QUERY=citadel72=new SERVE=1 node tests/interior-life.mjs` (run once): **135 PASS, 19 FAIL**. The suite now knows the
  switch (`C72`: the school in its room list, five more in the cast).
  - **Every Citadel room passes** in chapters 1, 2 and the evacuation: tavern, bazoo, ticket, pharmacy, nbrhouse,
    nellhouse, baggage and the school (the right people, on the floor and off the furniture, facing sensibly, each answers
    a talk by input, the keeper's round starts at the room's spot). The cast count with the school's five passes.
  - The 19 failures are outside this change: Citadel Spaceport and both terminals list NPCS-179's people (`zp_tosk`,
    `ferdi`, `zp_vrell`, `zp_maun`), whom the suite's per-place lists do not know yet, plus the stop `vrell_ask` on the
    counter's spot; and Gilbert's Water Office round (no stop visited). None of those places, people or stops is touched
    by `C72`. Not re-run on the base (the one-run rule), so "pre-existing" is an inference, not a measurement.
    For the coordinator: update interior-life's spaceport/terminal lists for NPCS-179 and look at `vrell_ask`.
  - Source check: the 18 spaceport/terminal failures are NPCS-179 ids missing from the suite's hard-coded per-place
    lists (tests/interior-life.mjs); `git diff f9d42429` touches none of those people. **Gilbert's round** (no stop
    visited at the Water Office) is **unexplained**: not attributed either way.

## Pictures
- `captures/citadel-72/sheet.png`: one row per room, before (switch off) and after (switch on), labelled
  automated runtime only (SwiftShader).
- Remake: `SERVE=1 node tools/citadel72-shots.mjs <dir>/before before`, the same with `after`, then
  `python3 tools/citadel72-sheet.py <dir> captures/citadel-72/sheet.png`.

## Files
`src/game/citadel72.js` (switch, pale blocks, arch, crenels, rounded ends, radiator), `src/game/cschool.js` (new room),
`src/game/{tavern,bazoo,ticket,pharmacy,baggage,nellhouse}.js`, `src/game/roomlife.js`, `src/game/regions.js`,
`src/game/story/index.js`, `src/game/story/interiors.js`, `src/engine/voice.js`, `src/game/text/cschool.js`,
`src/game/text/he/cschool.js`, `src/game/he-text.js` (generated), `tests/interior-life.mjs`,
`docs/lba-maturity/BUILDING_REGISTER.csv` (the 'stone' row), tools `citadel72-{shots,probe}.mjs`, `citadel72-sheet.py`.

## Our inventions (for the user's pick)
- The school was empty for years after LBA2's class was taken, and the town rebuilt it; the Sunbridge Project paid for
  the roof (teacher's line 2).
- Twinsen was a pupil there (teacher's line 3, Pim's line 0).
- The four pupils, their names and lines; the teacher's lines (from the LBA2-NPCS.md proposal, lightly changed).
- Pim and Rosa use Tim's and Lulu's kid bodies with other clothes (as the School of Magic's pupils do); Tim and Lulu
  themselves are the prologue's children. A player may read them as the same two. Not checked in chapters 1-2 in play.

## Next actions
1. The user looks at the sheet and picks; on approval, make `C72` the default (one line in citadel72.js) and drop the
   `QUERY` from the interior-life run.
2. If wanted: the baggage claim's stepped outline once the study render is looked at again.
3. Suites with explicit room lists do not list `cschool` yet: world-consistency, room-cutaway, overlaps, camera-doors.
4. The sheet's baggage row does not show the old case (upstairs, out of the door's frame). The school's outside (bell,
   slate) was not captured: the shot came out as the previous room (a timing bug in the tool); the probe only checks
   that the pieces were built.
