# DESERT-1812 D4: the cemetery crater and the School

Status, 19.12 (night): **in the game, on by default**. `?desert1812=old` gives the island as it was before D4 (the same switch as D0–D3).

The owner, 18.12: Desert Island's positions should be LBA2's within 1–2 m. The buildings keep our own models and palette, and the people move with their places. For the School, the owner decided:

- it is entered through the great mask;
- the crew's bunkhouse tower leaves the crater;
- the pupils stand at the mask's stone tubs;
- the dormitory wall at the harbour goes;
- the dormitory hall moves to free ground near (−12, 19).

All positions below are desert-local metres in our frame (`desert1812/crater.js`).

## What moved, and by how much

| what | before | after | note |
|---|---|---|---|
| Crew's bunkhouse (tower, door `s28`, the crew's board) | (4.7, −16.0), in the crater | (87.0, −12.4) | D3's `BUNK_SLOT`, read from `desert1812/extras.js` (the same numbers stand in `crater.js` until D3 is merged): the NE corner of the research post's new site. The door is on the west face, into the post's yard. Moved 82 m. The door id stays `s28`, the room `ih_s28`. |
| Dormitory hall (door `hall`, study crystal, name board) | (−67.8, −61.7), in the harbour pool | (−14.2, 21.2), turned a quarter | The door opens west onto the yacht stop's lane, at (−17.71, 21.2). The building is the same. A footing replaces the pool plinth. Moved 98 m. |
| Oni | the old door | the new door | His stops follow the door's own frame (`DORM.at`). |
| School group (master and three pupils) | harbour plaza (−58.5, −74.4) | before the mask, between and south of the stone tubs (`SCHOOL_YARD` (4.1, −1.6), `SCHOOL_ROUND`) | The tubs replace the basin and the herb bed, which are not built. |
| SCHOOL OF MAGIC board | (−7.2, −22.6) and (−14.6, −19.2) | one board at (−1.2, −2.6), facing the yard | Two boards became one. |
| Flagged path, cemetery → School | through (−2.0, −11.0) | through the inner gate's way (x −2.66) to the tubs' gap | The path bed has one height per node. |

## Cut

**At the harbour** (D5 rebuilds the harbour; only our School pieces were removed):

- the dormitory wall (`poolWall`), its rock slab, the mask body collider and its fit entry;
- the three boulders that flanked it;
- the horned pair at the rill;
- the dorm garden (`desertpolish2.js`);
- the forecourt's stone block (x −67.4…−65.0, z −76.2…−69.2, top 1.33 m), the arched bridge over the channel and the stair down to the plaza, with their colliders: with the wall gone they were a stair to nowhere (main session's review of the sheet, 19.12). The channel (`RILL`, x −65.0…−62.4, cut to −0.5 m) is filled back to the original's 0.3 m and paved like the plaza (`rillAt` 0, `pavedAt` under D4).

Its ground (`WALL_GROUND`, x −72.9…−67.3, z −77.6…−67.8) is now paving. It stays level at 1.3 m, except its east metre, which is the original's bank down to the plaza's level (1.3 → 0.3 m over about 2 m, paved). From there to the plaza the ground is level at 0.3 m. The white blocks (body 46), fallen cubes (crates 45), the horned pillar at (−67.0, −90.6), the pool's parapets (still from the old hall's end) and the palm all stay.

**In the crater:**

- our two red-leaved trees west of the cemetery;
- the two white blocks either side of the mask's door (the tubs stand there now);
- two of the three SCHOOL OF MAGIC boards.

## Placed from the kit (`assets/poly/desert1812kit.json`, `src/game/desertd4.js`)

Each piece sits on the original's spot (objects.csv in our frame). Its foot is at the lowest ground under its colliders. It uses the kit's own box colliders and the kit's shared materials. The lantern's glass is the lamp315 material, so there is no new light.

| piece | spot | off the original |
|---|---|---|
| horned statue ×4 | (−3.97, −6.46), (−4.25, −2.23) on the ledges, facing the valley; (−0.83, −33.94), (4.71, −33.45) at the north stair, facing out | 0 |
| crypt gate ×2 | (−2.66, −11.06), (1.54, −29.60) | 0 |
| lantern post | (−1.29, −16.99) | 0 |
| dead red tree ×4 | (−3.85, −20.56), (4.79, −17.95), (15.44, −10.28), (16.66, −13.61) | 0.75 m for the first: the original's spot is on our cemetery's south wall. The others are on the spot. |
| stone tub ×2 | (1.78, −1.86), (5.8, −1.44), long side toward the valley (the original's block before the door is about 1.6 m across: study 41, the top-down) | 0.79 m for the east one: the original's (6.59, −1.44) is inside the valley's east bank (in the original as well, hidden by the rock wall). Its far end goes into the bank. The west tub is on its spot. |
| warning sign | (−17.63, −36.47) | 0 |

Not placed, left to their owners:

- The wire coil (−11.56, −37.12) lies on the yacht's route to the camp (`paths.js`, D7's).
- The warning sign (−21.84, 1.84) stands outside the crater, on the tracks' and the yacht's lanes.

## Ground

The valley's walkable-slope rule (DESERT-BREAK `VALLEY`) used to lower the crater's hummocks by up to 1.7 m. Under D4 it never goes more than 0.5 m below the original's ground (`CRATER_CUT`). The crater floor now matches the original within 0.5 m, with these exceptions, all ours and all unchanged from D0:

- the flagged path's bed (within 1.8 m of the path);
- the cemetery's apron and the dune cut from its north wall (x −10…−2.4, as far as z −9: down to −2.3 m);
- the north stair and the east rim (Ilka's camp keep and the old post keep, D3's);
- the west wall (the tracks and the yacht's routes, D7's).

## The mask's collider (D3's note)

D3 restored the original ridge behind the mask, which made the mask body's flat top reachable. ONLY=desert feet-on-surface found Twinsen standing 0.34–0.70 m above the drawn crown there.

Under D4, the body's top is the drawn crown (g + 8.30, the horn tips; the dome is g + 8.1), and the body is `noStand`. From the ridge it acts as a wall, as the head does. `?desert1812=old` keeps the old collider.

## The areas' dressing

Two dressing passes run after the island is built and place their pieces around whatever stands there:

- `dress139world.js` seeds its goods by the area's doors, and the hall and `s28` doors moved;
- `nature142world.js` gives its rocks their variants in order, and one fewer in the crater shifts the rest.

So 31 of their pieces elsewhere on the island now differ: mostly the same spots with another variant or size, a few on another spot. `tests/desert1812d0.mjs` lists these and does not fail on them. Everything else outside D4's places is the same.

## Hooks

These are all data-driven and follow the moves:

- `R.oldHomes.s28` / `.hall` (from the shut doors) and `R.s28board`: purposes.js's door, read and knock;
- `R.studyLamp`: the crystal and the singing fork;
- `R.schoolYard`, `R.dorm`;
- the doors in the story list: `schoolfoyer` at the mask (4.1, −0.2), and `ih_s28` at the new site.

The walk planner's dry land for the group is `SCHOOL_SHORE`. The new `d4Clear` keeps the island's scatter off the pieces and the moved buildings. `d4SaneSpot` moves an old save that stands inside a piece, the new hall or the tower.

The School board's slate text (`dl_school`) now reads "PUPILS' DORMITORY BY THE YACHT STOP" (English and Hebrew). Open: its voice line (`assets/voice-el`, `tools/voices/dub-lines.json`) still says "by the pool": the cloud should re-dub it.

## Merging

The kit is wired with exactly D3's lines in `desert1812plan.js` and `props613.js` (`KEY1812K`, `DESERT1812K_KIT`). D1's branch wires the kit through `oasisd1.js`, so the integrator should keep one wiring. `storylife.js` changes only the School group and Oni lines, apart from D3's dig-crew lines.

## Tests and pictures

- `tests/desert1812d0.mjs` compares two variants against the dump recorded before D4:
  - the island as it is (`now`) is compared by place: changes are allowed only in D4's places (the crater, the harbour wall's ground and plaza, the two new sites) and in the dressing above;
  - `?desert1812=old` must still be exact.
- `tests/desert1812d4.mjs` (short) covers:
  - the pieces within 1.5 m of the original's spots;
  - the floor within 0.5 m;
  - the group's stops free;
  - the hall, crystal, Oni and tower at their sites;
  - the harbour wall gone; the forecourt, bridge and stair gone, the filled channel level with the plaza;
  - by the keys: through the inner gate down the valley, between the tubs, in at the mask to the School and out; in at `s28` at the post and out; from the yacht's lane to the dormitory door;
  - five old saves (in the old tower, at its door, on the wall's ground, in the new hall, in a tub);
  - the old switch.
- `desert-polish2.mjs` (the dorm garden and the pool bridge, both cut) now runs on `?desert1812=old`.
- `tools/desert1812d4_shots.mjs` (`ONLY=harbour` for one view) takes the pictures: the game's renderer on the RTX 4060, High, 1920×1080, a fresh profile, chapter 4. Files: `captures/desert-1812/d4/{before,after}-{mask,crater,bunkhouse,dormitory,harbour,top}.jpg`.
- Original views are rendered from the same cameras by the study's own renderer. They and the comparison sheet `d4-compare.jpg` stay outside the repo, in `C:\Users\danka\dev\setup\lba2study\desert\review\d4\`.
