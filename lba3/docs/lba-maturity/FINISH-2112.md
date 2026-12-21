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

## Citadel (audited 21.12; not fixed)

Runs: `SERVE=1 node tests/finish2112.mjs` on the integration branch at 05362c191. The scan reported 8 groups. After the
pictures, 5 are real stair flights with something to look at, and 3 are not flights (the scan grouped walls or kerbs).

| # | spot | what is wrong | measured | picture | state |
|---|---|---|---|---|---|
| C1 | the promenade's 20-step flight from the street up to the sea wall's walk (-69, -4) | its north side stands over the lawn with no cheek or rail; the walk along the sea has rails | the drop beside the treads grows from 0.8 m to about 3 m at the top | `scratchpad/finish/work/shots0/flight-2.jpg` | not fixed |
| C2 | the lighthouse's door steps (-107.5, 94.5), 5 steps | a free-standing block on the dirt slope, sides open | 0.95 m (left) and 1.11 m (right) beside steps 2–4; walking up stops 0.63 m short of the top step, which lies inside the tower's collider | `shots0/flight-7.jpg` | not fixed; the door's prompt from the 4th step was not checked |
| C3 | the plateau stair up to the old door (tralucave) (-84.5, -82) | the first riser reads higher than the flight's | first step 0.46 m against risers of 0.22 (run 2); the bottom tread's underside 0.44 m over the ground (run 3) | `shots0/flight-3.jpg` | to view closer: the run-2 and run-3 reads disagree |
| C4 | the asylum climb's second flight onto the terrace (-32, -47.7) | a grey stepped block beside the flight's top reads as a broken fill; the scan finds colliders with nothing drawn on that side | 0.7 m, 0.4–0.9 m up the flight | `shots3/flight-5.jpg` | to view closer |
| C5 | the lawn steps into the bed (-51.5, 36.9), 2 steps | none | first riser 0.21, top step 0.03, walks up and down clean | `shots0/flight-1.jpg` | ok |
| — | the plaza's ring steps round the well (-42, -4) | one sample on a `townMerged` piece by the ring (a stall's footing); the rings themselves are fine | rises 0.17–0.22 all round; walks clean | — | ok |
| — | the station yard (-25.7, -68), (-52.5, 43.8) | not stairs: the scan grouped the yard's kerbs and the lawn's walls | — | `shots3/flight-4.jpg` | — |

Paths on Citadel were not audited in this pass (no `path-ends` run, no door-by-door check, no forks checked against
signs or lamps).

**Still to do on Citadel, when the owner returns to it:** close C1 (a cheek wall in the sea wall's masonry along the
north side, or a rail as the promenade's), C2 (cheeks on the lighthouse steps), view C3 and C4 close; the path audit;
Citadel's interiors (the tavern's cellar, the sewers, the lighthouse inside) were not covered.

## Desert Island (audited and fixed 21.12)

Area-local metres (world minus (3400, 0)). Runs on `cloud/finish-2112` at eb9f20313 (base) and 4526f3c84 (fix):
`AREA=desert SERVE=1 node tests/finish2112.mjs` (scan, profiles, walks), the same with `WALKS=` for the flights the scan
groups wrongly, `tests/finish2112-paths.mjs`, `tests/path-ends.mjs ONLY=desert`, and pictures from
`tests/finish2112-look.mjs`.

**Stairs.** The scan found 5 groups. 2 are stair flights; 3 are not (two crate stacks on the harbour, the mesa's top
pads). The Kesh houses' outside roof stairs (risers 0.62 and 0.68 m, over the 0.55 m he steps) are built only with
`?desert1812=old`; the default game has none. The flights fixed by local agents (the crater flight below the cemetery
gate, the plaza's flight, the ferry quay's ramp) and the dig's rim were left alone.

| # | spot | what is wrong | measured | picture | state |
|---|---|---|---|---|---|
| D1 | the cool room's stair up its east wall (-69.95, -9.4), 7 steps | its east side stands over the lane with nothing along it; its head ends over the lane: walked straight up, he steps off the top tread and falls | the side drop 0.4 m at the foot to 3 m at the head; walked on past the top: y 3.35 → 0.36 (fell); walked east off step 4: y 2.5 → 0.35 | `scratchpad/finish/desert-1.jpg` … `desert-3.jpg` | **fixed**: an adobe cheek along the east side, its coping 0.4 m over the nosings, down into the sand; a head wall across the top end. Walked on past the top: stops at y 3.35. East off step 4 and step 1: stopped. Up and down by input on three lanes (centre, 0.2 m from the house, 0.2 m from the cheek): reached, no stalls. Onto the roof and back: reached. |
| D2 | the temple park's front stair (49.7, -86.3): two 14-step flights either side of the gated block | none | risers 0.2 m; cheeks both sides; each flight walked up 0.6 → 3.0 and down by input, no stalls (the scan's own lanes crossed the gated block, so it reported them stuck: an artefact) | `work/dshots0/flight-1.jpg` | ok |

The cheek's colliders: one beside each tread, 0.5 m over it (`block`, never stood on). A first try at the coping's line
+ 0.15 m let the engine's slot fill (NOTCHES-275) cut a 0.34 m block into the third tread, and the walk up stopped there;
at 0.5 m the two fills left stand 7 cm over their treads (under the 0.12 m `block` step), and every walk passes.

**Paths.** 15 doors and the 5 sand tracks' 10 ends checked (`finish2112-paths.mjs`), and `path-ends` on the paving.

| # | spot | what is wrong | measured | owner |
|---|---|---|---|---|
| P1 | the sand tracks (`desert1812/paths.js` TRACKS) | straight brown bands of soil; 4 of the 10 ends stop in open sand: the dig track at (50, 27), the camp track at (-12, -38) about 10 m short of the camp, the north track at (10, 44) by the water, and the School track's start at (-46, -2) by the domed house | ends: 4 open sand, 4 meet another track, 2 meet built ground | the owner: DESERT-1812's D7 (lay the original's pale paths, remove the brown tracks, move the yacht's routes) was planned and not done. Changing the tracks moves the ground, the scatter and the yacht's routes island-wide, so it was not done here |
| P2 | doors with no built way to them | the oasis house (-51.65, 45.19): none within 8 m; building 27 on the lane (-57.02, -6.8): sand, the track 8 m off; S39 (-64.05, -7.65): sand, 6.5 m to the cool room; the Esmer base door (-21.47, -77.84): 3.75 m of sand to the paving; the Monster room mouth (29.35, -97): rock | flood fill on a 0.25 m grid | the owner: Kesh's lanes are sand as in LBA2; the Monster room mouth is the audit's open question 2 |
| P3 | the promenade's paving towards the Port Ludo arch (-63.4, 0.6) | ends at a lamp about 3 m short of the arch, sand between | `path-ends` DEAD END, nothing ahead | for others (below) |
| P4 | the same paving's west end on the beach (-93.6, 4.5) | ends at the water's edge | `path-ends` DEAD END | for others |
| P5 | the harbour's two pavings (-58.1, -47.6), and the sand court between them (-45.4, -48.1) | a strip of sand between the basin's paving and the promenade's; a 27.8 m² sand court boxed in by paving | `path-ends` GAP 1.64 m across 12.75 m; LOT 27.8 m² | for others |
| P6 | the cemetery forecourt's west end (-7.6, -25.6) | the paving stops at a grave stone, the camp track beside it | `path-ends` DEAD END, a prop 1.73 m | for others |

Pictures of the paths: `scratchpad/finish/work/dlook2/` (track ends, doors) and `work/dlook5/` (the `path-ends` spots).

### For others (found here, inside an area another agent owns)

- **DESERTOWN-2112 (the ferry quay paving):** P3 and P4, the promenade's two ends; P5, the harbour's gap and sand court.
- **DESERTLEFT-2112 (the Port Ludo arch's kerb):** P3 ends 3 m short of that arch; the join should be made with the kerb.
- **DESERTWALK-2112 (the crater flight below the cemetery gate):** P6, the forecourt's west end beside it. Also on the
  Esmer base's terrace: sand discs drawn on the paving (`work/dlook2/esb.jpg`), which is a clashing paving.
- **The coordinator (the dig):** the dig track ends in open sand at (50, 27).

**Still to do on Desert Island:** D7 (the paths) is the owner's call. The interiors (the cool room's inside, the
houses, the School, the temple) were not covered.
