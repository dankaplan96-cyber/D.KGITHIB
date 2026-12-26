# DESERT-1812 D3: our extra places

18.12. The owner's decision 3 (DESERT-1812-AUDIT.md section 8): our places with a story role move to ground the original
leaves free, off its paths and axes; the rest are cut. D3 does the research post, Ilka's camp, the corral, Hesk's poles,
the Hacienda's lamps and the loose goods with no counterpart. The dormitory is D4's, the glider field D2's, the ferry
landing D5's. Everything sits behind the existing switch: `?desert1812=old` gives the island as it was.

Frame: desert.js's local metres (world x = local x + 3400); the study frame `ours = R(275°)·original + (−4, −40)`.

## What moved

| Place | Before | After | Metres |
|---|---|---|---|
| Research post (fence, 3 cabins, bore, tank, patrol, crates, generator, mast, awnings, tent, barrels, lamps) | x 26–58, z −34…−8, pad 1.6 m, centre (42, −21), on the original's park-gate path (x 38–50) | x 76–90, z −27…−8, pad 0.9 m, centre (83, −17.5), east of the rock | about 41 m east; 32 × 26 m → 14 × 19 m |
| Bore (chapter 5's jar walk start, the network fight) | (42, −18) | (81, −17.4) | 39 m east |
| Test stand (`teststand.js`) | before the old gate (23.6, −25.2) | before the new gate (73.6, −22.7) | anchored to `POST.x0`, `POST.gateZ` |
| Yacht's stand stop (`vehicles2.js`) | (20, −15), landing (22.2, −16.6) | (71.6, −6.4), landing (73.8, −8.0) | `STAND_STOP` in extras.js |
| Guard | (24.5, −18.5) | (74.5, −16) by the gate | with the post |
| Dallan | (31, −19) | (78.6, −18.6) | with the post |
| The dig crew's yard rounds (`storylife.js` DIG_YARD, the fence rounds) | x 5–27.6 of the old yard | x 4–15.6 of the compact yard | `YARD` in extras.js |
| Network fight (`story/network.js`) | drones on a 7 m ring, clone and guard by formula | 5 m ring, three drone spots, the clone by the office, the guard from the store cabin (`POST.net`) | inside the fence |
| Ilka's camp | centre (−10, −46), flat 3.0 m over r 12 | centre (−11.5, −46.5), x −18…−5, z −52…−41, flat 1.8 m over r 5 | 1.5 m; the bell, telescope, easel, crates and sieve refit (`CAMP.fit`) |
| Ilka | (−7, −43) | (−7.9, −44.7) | inside the camp |
| Ilka's gear (barrels, crates, sack, trunk, crate) | 7 m north of the camp on open sand | the camp's south side, z −51.6…−50.6, and the trunk at (−14.9, −50.6) | `CAMP_GEAR` |

Inside the compact post: the tank lies along the west half of the office's front, which has no window (it first stood between the office door
and the gate, 0.5 m from the door's landing), its pipe over head height. The watch (two drones, the guard, the dog)
walks the north strip between the bore and the bunk cabin, east and west, z −13.9: a round past the office in a yard
this small had the office door in the watch's cone (0.75 rad, 9 m) from every corner, and a save at the door woke to
the drones and the dog 2 m off (chapter4's CAMPAIGN-4 check after its reload: he fought them in the door's spot and
was back in the office). Along the strip the door stays outside the cone the length of the round.

The post's NE corner keeps a free slot `BUNK_SLOT` (87.0, −12.4) for D4's bunkhouse tower (the audit's ≈ (85, −11)).

The study check of the new post (objects.csv, doors.csv, zones.csv, the paths in STUDY.md): no original object, door or
zone falls in x 76–90, z −27…−8; the nearest path, the east-coast path, runs at x 95–105. No shift was needed. The camp's
box touches the original signpost 168 (−17.7, −52.8) and its zone at the SW corner; every camp item stays clear of both
(the nearest, the supply crates, 4 m).

## What was cut

| Item | Where | Why |
|---|---|---|
| Hesk's 9 flag poles (`keshlife.js polePoints()` returns none) | along the yacht's routes | no counterpart; no quest reads `R.kesh.poles` (checked: only keshlife.js draws them, and `tests/desert-life.mjs` counts them) |
| The corral's second trough | (58.8, −53.2) | it stood on the original's fence end 264 before the park gate. The fences, gate, tank and the other two troughs stay: each stands on an original balustrade, rail, tree or well |
| The corral goods (2 barrels, 2 sacks, 2 crates) | (47–58, −56…−58) | on the park's main axis just inside the gate; the original has none there (register D0369–D0372) |
| The gantry crate (`containers.js` d-track-crate) | (40.5, 19.4) | alone on open sand; no counterpart (D0591, D0594) |
| The compact post's extras: rug, fire pit, two stools, the break corner's lantern post, workbench, pipe rack, tarp heap, three drums, the spool, the lane dashes, the second barrel trio | the old yard | no room in 14 × 19 m and no story role |
| The track's spur to the old gate (`paths.js` TRACKS[0]) | (0, 9) → (22, 6) → (26, −21) | it ran over the park-gate path to a gate that is gone; the track ends at the fork (0, 9) |

## The Hacienda

The original's two double street lamps (body 32) stand at (36.52, −124.97) and (55.20, −112.59). The two horned pillars
there are replaced by the D-1812 kit's `streetLampDouble` (`assets/poly/desert1812kit.json`, preloaded with the desert:
`props613.js` KITS `1812k`), its glass lit by the hour (lightlamps.js). A desert built on the spot before the kit has
come (a synchronous build) draws the pillars, as before.

## The ground

| Place | Original's ground against ours, mean (mean of the absolute) |
|---|---|
| New post, x 76–90, z −27…−8 | before (sand) –; after 0.00 (0.62) |
| Ilka's camp, x −18…−5, z −52…−41 | before +1.61 (1.62); after +0.31 (0.69) |
| Old post's ground, x 28–56, z −32…−10 | before −1.01 (1.44); after 0.00 (0.00) |

The old post's ground is the original's again: the rock and dunes there are back (picture d3-post-old-site-after.jpg).

## Old saves

`R.oldPostSpot(at)` (desert.js, D3 only): a save standing in the old post's box (x 23–61, z −37…−5) with no floor, or
with the old pad's 1.6 m floor, lands before the new gate (73.8, −18.9), facing the gate. `R.saneSpot` asks it first.
With `?desert1812=old` the same save stays where it was.

## Hooks

- `src/game/desert1812/extras.js`: `D3`, `POST` (compact; `margin`, `blend`, `dress`, `net`), `POST_PARTS` (tank and
  pipe offsets), `OLD_POST`, `BUNK_SLOT`, `CAMP` (`flat`, `fit`), `CAMP_Y`, `CAMP_KEEP`, `CAMP_GEAR`, `EXTRA_SPOTS`,
  `CORRAL.troughs`, `YARD`, `STAND_STOP`. Plain data; each reads the switch inline.
- `desert.js`: the post's flat and blend from `POST`, the camp's flat from `CAMP.flat`, the tank and pipe from
  `POST_PARTS`, `R.post.net`, `buildTestStand(..., post: POST)`, `R.oldPostSpot` and `R.saneSpot`.
- `teststand.js`: anchored to `post.x0`, `post.gateZ`.
- `desertdress.js`: `dressPost` draws `POST.dress` when it is there; `dressCamp` reads `CAMP.fit`.
- `story/network.js`: `post.net` (ring, drones, clone, guard), else as before.
- `storylife.js`: DIG_YARD and the fence rounds from `YARD`.
- `vehicles2.js`: the stand stop from `STAND_STOP`.
- `keshlife.js`: no poles under D3. `containers.js`: no gantry crate; the camp's trunk and crate from `CAMP_GEAR`.
- `desertold.js`: the corral goods, the troughs, `CAMP_GEAR`, the Hacienda's lamps.
- `desert1812plan.js`, `props613.js`: the D-1812 kit (`DESERT1812K_KIT`, `KEY1812K`).
- D1's oasis is read, not edited: the jar walk reads the oasis's edge at run time.

## Chapter 5

The steam bore is the jar walk's start: it is now at (81, −17.4), inside the fence, east of the rock. The jar's checks
in `tests/chapter5.mjs` pass: the jar given, the warm fill at the old spot, the fill at the oasis, the shovel, the
ruins' door dug out. The suite's three failures (the condenser hall's valves, the hangar, the glider) are the same with
`?desert1812=old`: older work, not D3. The geysers of the steam fight are drawn inside `D.post`: on the compact pad the
escape to the gate is shorter, so the fight is a little easier.

## Tests

- `tests/desert1812d3.mjs` (new, short): the switch both ways; D3's solids off every original object (0.3 m), door and
  zone (1 m) and the sand paths; the lamps within 1.5 m; the ground; the post on foot with the game's keys from the old
  post's ground; an old save moved clear, and kept with the switch.
- `tests/desert1812d0.mjs`: `old1812` strict as before. `now` against a dump from before D3: the ground outside D3's
  areas (grown by the 6 m blend) and the sand pits' spots within 1 mm; meshes, colliders and numbers outside them are
  listed, not failed, because the island's scatter (dp3Clean's shrubs, pits3's pits) is drawn in one sequence and a
  change of ground re-draws some of it elsewhere. `D0D3=off` compares `now` strictly.
- `tests/desert-life.mjs`: Hesk's pole checks read the switch: none under D3, as before with `?desert1812=old`.
- `tests/desert-polish3.mjs` 2c: its sample guard asks for 450 flat samples (D3 gives 500: the old post's pad is the
  original's rock and dunes again); the check itself, no grey paint on flat sand, is unchanged (0 of 500).
- `desertdress.js`: the camp's sieve and its sand heap now hold Twinsen off (D3 only): the trimmed camp brings them
  to the walked edge, where `tests/feet-on-surface.mjs` found him wading 26 cm into the heap.
- `tests/desert1812d0.mjs` `old1812` (strict) compared the colliders' `_cam`, the camera's per-query stamp
  (camera.js): it counts the queries run, so it moved by 4 between two runs of the same island. It is skipped now, as
  the build timings were; every place, size and hash is compared as before. The strict `old1812` dump also catches
  things that move with the clock (palms, shuttles, flags): two runs of the same code gave FAIL (23 hashes) and PASS.
  A FAIL there that names only such meshes wants a second run before it is read as a change.

## Notes for others

- D4: `BUNK_SLOT` (87.0, −12.4) is the bunkhouse tower's slot in the post's NE corner, door on its west face.
- D4: `tests/feet-on-surface.mjs ONLY=desert` finds Twinsen 0.70 m over the drawn top of the School's stone mask
  (`crater.js` SCHOOL_SITE, collider box 6.89 × 3.4 at (6.17, 2.98), top 8.94 against 8.6 drawn). The spot is
  reachable now that the track's spur is gone and the original's ground behind the mask is back (8.48 → 8.92 m).
  Not fixed here: crater.js is D4's.
- The jar walk's steam fight: the geysers are drawn inside the compact pad, so the escape to the gate is shorter.

## Results (as printed)

- module-parse: PASS. desert1812d3: PASS (15). desert1812d0: PASS (9; one earlier run FAIL on clock-moved meshes,
  see above). edges168: PASS. places164-network: PASS. Run before the tank and the watch moved (D3's post only):
  puzzles205 `ONLY=B`: PASS. desert1812t: PASS. desert-polish3: PASS. life165: PASS. desert-life: PASS.

Pictures (RTX 4060, High, 1920 × 1080, a fresh context): `captures/desert-1812/d3/d3-*-{before,after}.jpg`; the
compare sheet with the original's column is outside the repo (lba2study/desert/review/d3/d3-compare.jpg).
- chapter4: FAIL (25 functional), the same 25 as `?desert1812=old` (the foreman's desk and what follows it). Before
  the tank and the watch moved, D3 added a 26th (CAMPAIGN-4, after the reload at the office door); it is gone.
- chapter5: FAIL, no verdict printed, 3 FAIL (the valves 1, 3, 4; into the hangar; the glider seen) and a TypeError
  reading 'done': the same 3 with `?desert1812=old`. The jar walk's checks pass.
- feet-on-surface `ONLY=desert`: FAIL (1): the School mask's collider (D4's, above).
- vehicles2-191: FAIL (1): B2, the boat ride's `c17_flare` flag, from Doran's boat line (`?doranboat=old`), not D3;
  the stand stop's checks pass.
