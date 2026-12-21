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
