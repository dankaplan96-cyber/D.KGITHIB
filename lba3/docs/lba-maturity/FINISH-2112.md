# FINISH-2112: stairs joined, paths built and marked (region by region)

The owner, 21.12: "We need a finishing-touches agent: check that stairs are connected properly, and that paths are built
and marked properly, starting from Citadel and on through the rest of the game."

Registry row 404. Switch: `?finish2112=old` gives the game before this work. Branch `cloud/finish-2112`.
Evidence everywhere below: **automated runtime only (SwiftShader)**, headless Chromium. Nobody played it.

**Order changed (the coordinator, 21.12):** the owner wants Desert Island finished first. Citadel was audited, not
fixed. Its findings are listed below, with what is still to check. Desert Island is the first region fixed.

## The tools

- `tests/finish2112.mjs` (`AREA=citadel|desert`, `OLD=1`, `REPORT=`, `SHOTS=`, `ONLY=x,z,r`):
  - finds stair flights from the colliders: `stair`/`tread` pieces, and boxes a step might be, grouped by riser;
  - measures each one along three lanes, every 5 cm, from 1.5 m before its foot to 1.5 m past its head, both the walked
    surface and the drawn one;
  - judges the foot (first riser, buried, floating), the head (lip, drop), the risers, drawn against walked, the open
    sides (over 0.6 m with nothing that stops him and nothing drawn);
  - walks each lane up and down by input (ArrowUp held).
  - `WALKS='name:x0,z0,y0,x1,z1,y1;...'` (area-local): walks by input between named points, for flights the scan
    groups wrongly, a landing's way off, a head that should stop him.
- `tests/finish2112-paths.mjs` (`AREA=desert`): each door's front (paving, track, built piece or bare ground) and the
  nearest built way within 8 m; each sand track's two ends and what they meet.
- `tests/finish2112-look.mjs`: the same camera frame with and without `?finish2112=old`, HUD hidden, and the colliders
  near a spot (`DUMP=1`).
- Limits found on the way:
  - Discovery from colliders is noisy. Run-on treads (each step's collider running on under the steps above, as the
    asylum climb's), flights next to walls and kerbs, and crate stacks get grouped into "flights". Each finding was
    checked from a picture before it counts here.
  - Steps over 0.75 m apart are not grouped (the Citadel runs used 0.45 m; the desert runs 0.75 m, to catch risers he cannot take).
  - Drawn-only steps on a terrain ramp (no collider) are not found by the scan.
- `tests/finish2112-look.mjs PROFILE='x0,z0,x1,z1,n;...'`: the terrain's height and the walked ground along a line.

## Citadel (audited 21.12; C1 and C2 built 22.12, not yet run)

**Finished in FINISHCIT-2212 (22.12): the verdicts on C1 to C4 and the audit are in `FINISHCIT-2212.md`.** What follows is
the state before it.

Runs: `SERVE=1 node tests/finish2112.mjs` on the integration branch at 05362c191. The scan reported 8 groups. After the
pictures, 5 are real stair flights with something to look at, and 3 are not flights (the scan grouped walls or kerbs).

| # | spot | what is wrong | measured | picture | state |
|---|---|---|---|---|---|
| C1 | the promenade's 20-step flight from the street up to the sea wall's walk (-69, -4) | its +z side (`PROM_STAIR.zS`, the low ground beside it) stands open with no cheek or rail, from a third of the way up to where the promenade's inland wall begins | the drop beside the treads 0.76 m at 3 m up the flight, 3.2 m at 5.5 m | `scratchpad/finish/work/shots0/flight-2.jpg` | **built, not yet run** (`island.js` buildFlatTown): a cheek wall in the inland wall's rubble along that side, from the street to the inland wall's face (x -71.31); its coping on one line 0.4 m over the nosings, flush with the inland wall's coping where they meet; colliders beside each tread 0.5 m over it (`block`, never stood on). `?finish2112=old`: none. Waits for the browser: walks up and down, off the side, pictures |
| C2 | the lighthouse's door steps (-107.5, 94.5), 5 steps | a free-standing block on the dirt slope, sides open | 0.95 m (left) and 1.11 m (right) beside steps 2–4; walking up stops 0.63 m short of the top step: that is the doorstep, half under the tower's wall at the door (as built: the door is there, not a fault) | `shots0/flight-7.jpg` | **built, not yet run** (`lighthouse.js` LH_CHEEK, `world.js`): a cheek each side in the footing's rubble, from the annex's front face to the foot, its coping 0.4 m over the nosings, down into the ground; colliders beside each step 0.5 m over it, the first back to the annex's face (no slot for the slot fill). `?finish2112=old`: none. Waits for the browser; the door's prompt from the 4th step still to check |
| C3 | the plateau stair up to the old door (tralucave) (-84.5, -82) | the first riser reads higher than the flight's | first step 0.46 m against risers of 0.22 (run 2); the bottom tread's underside 0.44 m over the ground (run 3) | `shots0/flight-3.jpg` | to view closer: the run-2 and run-3 reads disagree |
| C4 | the asylum climb's second flight onto the terrace (-32, -47.7) | a grey stepped block beside the flight's top reads as a broken fill; the scan finds colliders with nothing drawn on that side | 0.7 m, 0.4–0.9 m up the flight | `shots3/flight-5.jpg` | to view closer |
| C5 | the lawn steps into the bed (-51.5, 36.9), 2 steps | none | first riser 0.21, top step 0.03, walks up and down clean | `shots0/flight-1.jpg` | ok |
| — | the plaza's ring steps round the well (-42, -4) | one sample on a `townMerged` piece by the ring (a stall's footing); the rings themselves are fine | rises 0.17–0.22 all round; walks clean | — | ok |
| — | the station yard (-25.7, -68), (-52.5, 43.8) | not stairs: the scan grouped the yard's kerbs and the lawn's walls | — | `shots3/flight-4.jpg` | — |

Paths on Citadel were not audited in this pass (no `path-ends` run, no door-by-door check, no forks checked against
signs or lamps).

**Still to do on Citadel:** run C1 and C2 (walks up, down and off the side; the scan; pictures), view C3 and C4 close;
the path audit;
Citadel's interiors (the tavern's cellar, the sewers, the lighthouse inside) were not covered.

## Desert Island (audited and fixed 21.12)

Area-local metres (world minus (3400, 0)). Runs on `cloud/finish-2112` at eb9f20313 (base), 4526f3c84 (D1) and 5d0419d12 (D4, S1):
`AREA=desert SERVE=1 node tests/finish2112.mjs` (scan, profiles, walks), the same with `WALKS=` for the flights the scan
groups wrongly, `tests/finish2112-paths.mjs`, `tests/path-ends.mjs ONLY=desert`, and pictures from
`tests/finish2112-look.mjs`.

**Stairs.** The scan found 5 groups: 3 stair flights (D1, D2, D3) and 2 that are not (two crate stacks on the
harbour). Because the scan misses steps drawn on the ground with no collider, the desert's flights were also listed from
the source:

| flight (source) | state |
|---|---|
| the cool room's stair (`keshlife.js`) | D1, fixed |
| the temple's front flights (`desert1812.js` buTemple) | D2, ok |
| the Esmer mesa's ramp out of the lid's pit (`esmer202.js`, 20 thin treads) | D3, ok |
| the quay street's end up to the Port Ludo arch | D4, built (the coordinator's item, below) |
| the Kesh houses' outside roof stairs (`desert.js`; risers 0.62 and 0.68 m, over the 0.55 m he steps) | built only with `?desert1812=old`: not in the game |
| the cemetery's steps (`desertpolish1.js` STEPS) | not built with CRATER-1912 (default): not in the game |
| the crater flight below the cemetery gate (`crater1912.js`) | DESERTWALK-2112's (done on `local/desertwalk-2112`) |
| the plaza's flight and the forecourt's steps (`desertold.js`, stair1812) | FERRYQUAY-2112's (ODDSTEPS) |
| the ferry quay's basin and ramp | FERRYQUAY-2112's |
| the Esmer base's rooms, the School, the temple's inside | interiors: not covered |

D4 in the scan (`AREA=desert`): found as one flight, 8 levels 0.96 → 2.4, riser 0.2, width 3.1, foot on paving, walked up
and down on its three lanes, no stalls. Its collider boxes first overlapped by 4 cm; physics reads a box 5 cm in from its
edge, so a 5.5 cm seam stood him on the sand 0.3 m under the bottom riser (DRAWN 0.3 m). The boxes now end 3 cm past each
riser, at the nosing's edge (at 4 cm past it the scan read the walked tread 0.21 m over the drawn one 1 cm out from a
nosing; at 3 cm it still reports 0.21 m at one riser, a different one each run: the 5 cm sample landing on the edge
where the box and the nosing meet, under 1 cm wide; walked by input, no stalls). Its TOP check reads a lip of 0.47 m within 1.2 m past the top tread: the sand under the arch
rising north (2.40 → 2.95 on the north lane), the arch's own floor, not a step.

With the risers grouped to 0.75 m, the scan's group for D1 takes in the roof (width 8.2 m, run 7.7 m) and its numbers
are noise; D1's evidence is the `WALKS` runs below.

| # | spot | what is wrong | measured | picture | state |
|---|---|---|---|---|---|
| D1 | the cool room's stair up its east wall (-69.95, -9.4), 7 steps | its east side stands over the lane with nothing along it; its head ends over the lane: walked straight up, he steps off the top tread and falls | the side drop 0.4 m at the foot to 3 m at the head; walked on past the top: y 3.35 → 0.36 (fell); walked east off step 4: y 2.5 → 0.35 | `scratchpad/finish/desert-1.jpg` … `desert-3.jpg` | **fixed**: an adobe cheek along the east side, its coping 0.4 m over the nosings, down into the sand; a head wall across the top end. Walked on past the top: stops at y 3.35. East off step 4 and step 1: stopped. Up and down by input on three lanes (centre, 0.2 m from the house, 0.2 m from the cheek) and two diagonals (foot east to head west, and down hugging the cheek): reached, no stalls. Onto the roof and back: reached. |
| D3 | the Esmer mesa's ramp out of the lid's pit (-12.6, -76), 20 treads 5 cm apart | none | walked up 9.5 → 10.49 and down on three lanes, no stalls (the scan's lanes ran across it: an artefact) | `work/dlook7/esm.jpg` | ok |
| D2 | the temple park's front stair (49.7, -86.3): two 14-step flights either side of the gated block | none | risers 0.2 m; cheeks both sides; each flight walked up 0.6 → 3.0 and down by input, no stalls (the scan's own lanes crossed the gated block, so it reported them stuck: an artefact) | `work/dshots0/flight-1.jpg` | ok |
| D4 | the quay street's east end, up to the Port Ludo (Kesh) arch (-66.4 … -60.5, z 0.85); the coordinator's item, and the DESERTPLAY note "the street paving up to the Kesh arch climbs about 1 in 3": one spot | paving laid on a ramp, then sand up the same slope to the arch: no level paving, no built way in | along z 0.85: level 0.75 to x -66.6, then 0.79 → 1.90 at x -62.67 (1 in 3), the sand on 2.07 → 2.59 at x -60.2 | `scratchpad/finish/desert-4.jpg`, `desert-5.jpg` | **fixed**: the paving level (0.75) and ending square at x -66.4; 8 steps in the harbour's stone (stair1812, as the plaza's), 3.1 m wide, risers 0.206, goings 0.675, up to 2.4 at x -61.0, 0.5 m from the arch's kerb line; the sand under them and out to the 1 m grid line past each side (z -1 and 3) cut to the nosings' line, never raised: nowhere over a tread (at x -61, z -0.6…2.9: 2.31–2.38 under the 2.40 tread; the first try left 2.59 there). Treads 0.96, 1.16, 1.37, 1.57, 1.78, 1.99, 2.19, 2.40. Walked by input up and down on the centre, 1.25 m north and 1.25 m south, and on a diagonal: reached, no stalls (the old ramp passed the same walks: it was walkable, only built wrong). Whether the original had steps or a sand ramp here is not in the repo's data (DESERT-1812 D2 calls it "the ramp up from the beach"): an owner decision, below. |

The cheek's colliders: one beside each tread, 0.5 m over it (`block`, never stood on). A first try at the coping's line
+ 0.15 m let the engine's slot fill (NOTCHES-275) cut a 0.34 m block into the third tread, and the walk up stopped there;
at 0.5 m the two fills left stand 7 cm over their treads (under the 0.12 m `block` step), and every walk passes.

**Paving seams.** The DESERTPLAY note: flagstone overlaps and seams at the breakwater's bend by the green lighthouse.

| # | spot | what is wrong | measured | picture | state |
|---|---|---|---|---|---|
| S1 | the breakwater's bend (-119, -18.8) and its leg to the green lighthouse | each slab on a collider is drawn 4, 10 and 16 mm over its top by turns (`hfSlabs`), and each is paved in its own frame: at the bend the corner's three squares (turned 18°, 45° and 72°) and the runs' ends lie over one another, so their edges and the stones' breaks show as overlapping flags and seams | 3 corner squares, 4.4 m, over each other and the run ends; heights 6 mm apart | `scratchpad/finish/desert-6.jpg`, `desert-7.jpg` | **fixed** (`finish2112desert.js` bwSlabGeo): every breakwater slab 1 cm over its collider, its top paved in the island's frame (one 6 m repeat for the whole breakwater): where two lie over one another the same stones show. Colliders unchanged; walked across the bend by input both ways. Left: the bend's outer outline is still the corner squares' polygon, with small notches (the kit's shape). |

The bend walked by input through its corner, both ways (`WALKS=` four legs): reached, 0 stalls, y 2.64 throughout. A
straight walk cut across the bend's inside goes over the mole's inner edge going north-east (y 2.64 → 1.44), the same
with `?finish2112=old`: an open mole's edge, not a change.

**Paths.** 15 doors and the 5 sand tracks' 10 ends checked (`finish2112-paths.mjs`), and `path-ends` on the paving.

| # | spot | what is wrong | measured | owner |
|---|---|---|---|---|
| P1 | the sand tracks (`desert1812/paths.js` TRACKS) | straight brown bands of soil; 4 of the 10 ends stop in open sand: the dig track at (50, 27), the camp track at (-12, -38) about 10 m short of the camp, the north track at (10, 44) by the water, and the School track's start at (-46, -2) by the domed house | ends: 4 open sand, 4 meet another track, 2 meet built ground | the owner: DESERT-1812's D7 (lay the original's pale paths, remove the brown tracks, move the yacht's routes) was planned and not done. Changing the tracks moves the ground, the scatter and the yacht's routes island-wide, so it was not done here |
| P2 | doors with no built way to them | the oasis house (-51.65, 45.19): none within 8 m; building 27 on the lane (-57.02, -6.8): sand, the track 8 m off; S39 (-64.05, -7.65): sand, 6.5 m to the cool room; the Esmer base door (-21.47, -77.84): 3.75 m of sand to the paving; the Monster room mouth (29.35, -97): rock | flood fill on a 0.25 m grid | the owner: Kesh's lanes are sand as in LBA2; the Monster room mouth is the audit's open question 2 |
| P3 | the promenade's paving towards the Port Ludo arch (-63.4, 0.6) | ends at a lamp about 3 m short of the arch, sand between | `path-ends` DEAD END, nothing ahead | fixed with D4: the paving ends at the flight's foot, the flight goes up to the arch |
| P4 | the same paving's west end on the beach (-93.6, 4.5) | ends at the water's edge | `path-ends` DEAD END | for others |
| P5 | the harbour's two pavings (-58.1, -47.6), and the sand court between them (-45.4, -48.1) | a strip of sand between the basin's paving and the promenade's; a 27.8 m² sand court boxed in by paving | `path-ends` GAP 1.64 m across 12.75 m; LOT 27.8 m² | for others |
| P6 | the cemetery forecourt's west end (-7.6, -25.6) | the paving stops at a grave stone, the camp track beside it | `path-ends` DEAD END, a prop 1.73 m | for others |

Forks: the tracks meet at (0, 9) (three ways: Kesh, the dig, north) and at (-22, 7) (Kesh, the camp); neither has a
sign or a lamp; the yacht's stop board stands near the second (`work/dlook7/fork0.jpg`, `fork1.jpg`). A sign there names
places in English and Hebrew and stands on a track D7 may remove, so it waits for the owner's D7 decision.

Pictures of the paths: `scratchpad/finish/work/dlook2/` (track ends, doors) and `work/dlook5/` (the `path-ends` spots).

### For others (found here, inside an area another agent owns)

- **DESERTOWN-2112 (the ferry quay paving):** P4, the promenade's west end; P5, the harbour's gap and sand court.
- **DESERTLEFT-2112 (the Port Ludo arch's kerb):** after the merge (2202587c1) their kerb lies on the old paving's end,
  x -63.15, which is now the middle of D4's flight (its fourth tread, 1.78). With FINISH-2112 the kerb lies on the
  paving's new end, x -66.55 (its east edge on the flight's foot), centred on the street's line there (z 1.07),
  4.1 m across as theirs (`desert1812/kesh.js` KERB; their check's samples: paved 0.3 m in, under 0.5 at 0.4 m past);
  `?finish2112=old` gives DESERTLEFT's place. `tests/desertleft2112.mjs` check 1 accepts either place. D4's cut still
  lowers the sand under the arch's north half (z 0.9 2.57 → 2.54, z 2.65 2.83 → 2.66); no kerb lies there now.
- **DESERTWALK-2112 (the crater flight below the cemetery gate):** P6, the forecourt's west end beside it. Also on the
  Esmer base's terrace: sand discs drawn on the paving (`work/dlook2/esb.jpg`), which is a clashing paving.
- **The coordinator (the dig):** the dig track ends in open sand at (50, 27).
- **DESERTWALK-2112 (`esmer202.js`):** on the mesa's top, the paving's west edge stands out over the rock as a slab
  (`work/dlook7/esm.jpg`).

**Owner decisions:** D7 (the sand tracks); fork signs at (0, 9) and (-22, 7); the doors on sand (P2); D4 as steps (built) or as a sand ramp with the paving ending at its foot (the `=old` ground with the paving cut at x -66.4).

### Suites (Desert, automated runtime only, SwiftShader)

At 5d0419d12 (now) against eb9f20313 (the branch's base) where a base run was made. A FAIL that the base run shows too
is not this work's.

| suite | now | base | note |
|---|---|---|---|
| `module-parse` | PASS | — | 796 modules |
| `dialogue-check` | PASS | — | no new text |
| `finish2112.mjs AREA=desert` | PASS | — | 6 flights; their faults are listed above (D4: the lip under the arch and the nosing edge) |
| `finish2112.mjs` `WALKS=` (quay flight ×6, breakwater bend ×4) | all reached, 0 stalls | quay the same (the old ramp was walkable) | |
| `stairs1712`, `stair1812c`, `stairback613` | PASS | — | |
| `desert-life` | PASS | PASS | |
| `stuck-sweep ONLY=desert` | FAIL | FAIL | the same wedge at local (89.1, -21.8) both; base has one more; nothing near D1, D4 or S1 |
| `path-ends ONLY=desert` | FAIL | FAIL | the quay street's dead end at (-63.4, 0.6) is gone (P3); the other two dead ends, the gap and the lot are as at base (P4-P6) |
| `feedback-guard` `CHAPTERS=4,5,6,9` | PASS ×4 | — | 13, 13, 12, 10 passed |
| `feedback-guard` `CHAPTERS=13` | not run | — | stopped for the coordinator's merge candidate |

**After the merge (to do):** DESERTOWN-2112 changed the quay ring, the quay-west sand and the ground under the ring.
Merge the integration tip into `cloud/finish-2112`, then re-run the quay `PROFILE` and pictures, the `WALKS`, the scan,
`stuck-sweep` and `path-ends` (desert) and the guard (4, 5, 6, 9, 13).

**Still to do on Desert Island:** D7 (the paths) is the owner's call. The interiors (the cool room's inside, the
houses, the School, the temple) were not covered.
