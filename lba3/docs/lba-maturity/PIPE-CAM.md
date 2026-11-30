# PIPE-CAM (30.11): the project's raised water main hid Twinsen along its run in Citadel

The user, 30.11, a photo from Citadel ("didn't we fix this already??"): Twinsen walking under the project's long raised
pipe — the water main on teal A-frame trestles across Citadel — showed from the play camera only as his see-through
outline. P58-HW (21.11) had fixed this only at the station (the station main over the gate lane became a scenery
volume the shot rises over); the rest of the run was left as it was, with the code saying "under it he shows as his
outline, by design".

Base: `ccr-c1c2c4b9-dep6ed` at `7e68041d` (measured), merged up to `10ae8d89` before the last runs (that merge touches
only the sewers, the docs and the records). Everything here is **automated runtime only (SwiftShader, headless
Chromium)** on a shared, loaded machine: nobody played it, no real GPU, no frame times. Walks are by keyboard
(Playwright key events through the game's own key listener), frames stepped at 60 fps (`game.testFreeze`).

## Cause

`src/game/island.js` `pipeVolumes` registers the tube as the camera's own volumes (`camOnly`, BUG-WALL): the camera
keeps its lens out of the tube, but every sight line passes through it (`src/engine/camera.js` `_line` skips camOnly
volumes unless strict; `occlude.js` `hit` skips them too). So for the Follow camera a view behind the tube "saw" him:

- **Walking along under the main**, the camera straight behind him looks down the main's own line; at Far the line from
  the lens to his head crosses the tube's height about 2.3 m behind him, right over the tube — hidden for as long as he
  walks under it (up to the whole 4 s walk).
- **Standing under it**, the search round him (CAM-CLEAR-2) did look for a clear view, but its pipe cost (`_pipeCut`)
  only knew the lines to his feet and his middle; where the main is high (2.5 m+ clear) those pass under it while his
  head and chest are behind it: no reason to move.
- **Walking**, the search never runs at all for this (it waits for him to stand, or for the arm to be drawn in), and
  three rules that keep the view at his back (CAM-KEYWALK's back-keep, CAM-FOLD, CAM-STEADY's "his back is clear a
  step on") judged his back's view by the same sight lines, so they read it as seeing him.
- The Fixed (LBA2) view rises only over scenery volumes; its "hidden for most of a second → turn" rule only knew
  colliders. The tube, camOnly, counted for neither.

## The fix (`src/engine/camera.js`; `src/game/island.js` one flag; `?pipecam=0` the game before)

- `island.js` `pipeVolumes`: each tube box is marked `pipe: true` (still camOnly: the view never rises over a pipe, and
  the lens still keeps out of it). Covers every run that goes through `pipeVolumes`: the main, the Whispering Cliffs
  branch and its riser, the orchard stub and its column, the slant to the meter.
- `camera.js` `_pipeHides(p, hero)`: are the lines from p to his head (1.5 m) and chest (1.0 m) both through a `pipe`
  volume — `_pipeCut`'s samples and candidate lists, nothing allocated.
- Follow (`_chase`): a view the tube hides costs `CH_K_PIPE_HIDE` (1.0) in the search round him (`_chaseOK`), more than a
  40° swing; once his back's own view has been hidden `CH_PIPE_T` (0.25 s) the search runs while he walks too, and the
  back-keeping rules (`backArm`, `_walkClears`) no longer count a view the tube hides as one that sees him. With his
  back's whole arm blocked (the arm risen or drawn in by a wall or a shelf behind him) the view where the camera stands
  now is what is tested (`0004d9bc`: the promenade under Modern controls, 3.62 s → 0.6 s). The search
  then picks the cheapest clear view — almost always a swing of 10–20° off his back, eased at the existing swing rates —
  and it comes back behind him by the existing rules once he is out from under the main. The arm is **not** drawn in for
  the tube (a shorter arm at the same tilt looks along the same line) and the view does not rise over it.
- Fixed (`_lba`): its "hidden for most of a second" rule counts the tube too and takes no heading the tube hides
  (15° steps, as behind a wall). LBA2's own rule; nothing else of the Fixed view changes.
- Nothing fades, nothing is cut away, the trestles and the tube stay solid and drawn; the walk under the main is
  unchanged. No new draws, materials or shader programs; no per-frame allocation (the one closure per frame `_chase`
  already made is the one it makes now). The cost is one more pair of sampled lines in each search candidate, the same
  as `_pipeCut`'s.
- **Default ON**, behind `?pipecam=0` (read once at load, as `DF206`) — **for the coordinator to confirm**: it is a bug
  fix (the hero hidden), but it is a visible behaviour change too — the view turns 10–40° off his back under the main —
  and it made a few walks worse (listed under "Side effects"). If those count as side effects under the brief's rule,
  flip the default (`!== '0'` → `=== '1'` in `PIPECAM`).

## How it was measured: `tests/pipecam.mjs` (new)

Seeds from the pipe's own camera volumes (frozen by the game's data, the same before and after): every 6 m of tube
that runs 1.9–5 m over standable ground (15 spots: 14 on the main and the branch, one on the station main over the gate
lane), and at each, where he can stand: along under it both ways (from 3 m before, 4 s of Up), across under it both
ways (from 3.5 m off, 3 s), beside it 1.6 m off (outside the trestles' legs) both ways (4 s), and standing under it
facing along it (3 s) — 79 walks. Per camera frame: six points up his body (0.2 … 1.55 m), each line from the lens cut
when it passes within the tube's radius of the tube's axis; **hidden** = head (1.55) and chest (1.05) both cut.
Staged part: the teleport to each start snaps the view, and the camera's scene-change hold (CAM-DOORS, which keeps the
view at his back until he is 3 m from where he "came in") is let go after the placing, as if he had walked there.

Commands (load gate: each run started only with the 1-minute load under 8 for the later runs; the first ones ran at
13–23 before that rule):

```
SERVE=1 OUT=before.json QUERY=pipecam=0 node tests/pipecam.mjs        # the game before (same build)
SERVE=1 OUT=after.json node tests/pipecam.mjs
SERVE=1 DIST=near …   SERVE=1 CAM=lba …   SERVE=1 CONTROLS=modern …
```

## Results (79 walks each)

"Hidden" = the lines to his head and chest both cut by the tube. Runs: walks hidden longer than that at a stretch.
Evidence: `captures/pipe-cam/*.log` (stdout of each run; Follow at Far also the per-walk JSON).

| view (walks) | hidden in all, before → after | walks hidden > 0.5 s at a stretch | longest stretch | mean share of him covered |
|---|---|---|---|---|
| **Follow, Far** — the default (79) | 59.45 s → 17.42 s | 31 → 12 | 4.48 s → 1.43 s | 17.7 % → 6.0 % |
| — along under it (23) | 44.30 → 9.32 | 16 → 6 | 4.48 → 1.43 | 41.9 % → 9.6 % |
| — across under it (21) | 2.90 → 1.74 | 3 → 0 | 1.07 → 0.43 | |
| — beside it, 1.6 m off (20) | 2.47 → 2.13 | 4 → 2 | 0.78 → 0.57 | |
| — standing under it (15) | 9.78 → 4.23 | 8 → 4 | 3.00 → 0.70 | |
| Follow, Near (79) | 45.36 → 15.77 | 24 → 13 | 3.78 → 2.18 | 14.2 % → 5.4 % |
| Follow, Far, **Modern** controls, along + across (44) | 46.75 → 10.79 | 16 → 7 | 4.52 → 2.07 | 24.0 % → 6.3 % |
| Fixed (LBA2) view, Far (79) | 76.77 → 15.20 | 29 → 11 | 4.60 → 2.25 | 23.9 % → 5.3 % |
| **Free** orbit, Modern (79) — what a gamepad switches to (`controlsByDevice`) | 85.82 s, not changed | 37 walks > 0.2 s | 4.60 s | |

Before / after: Follow Far "before" is the base build `7e68041d`; the others are `?pipecam=0` on the fixed build
(the same spots re-run with `?pipecam=0` for the pictures gave the base build's numbers to the hundredth: 4.48, 4.33,
3.42, 3.32, 3.30 s). Follow Near ran before the last change (the "whole arm blocked" case, commit `0004d9bc`); its after
numbers are those of the build before it. The Fixed-view after is with its own change (`c547b199`).

What is left is mostly the reaction: 0.25 s before the view turns and the eased swing (≤ 70°/s) out of it, and a
standing start right under the main after the test's teleport (0.5–0.7 s). The longest left: walking into the dead end
by the trestles at (-79.2, -60.8) with the arm drawn in to 3.2 m (1.43 s), the shelf on the promenade's north end at
Near (2.18 s), the slope at (-75.5, -43.8) under Modern controls (2.07 s), the Fixed view's walk along the main at
(-43.5, -58.1) (2.25 s, its 0.8 s rule then 15° steps).

## Side effects checked

Walks made worse (Follow, Far, Classic unless named; before → after, hidden / least arm):
- `along under + @-75.5,-43.8` (a slope down the main): hidden 0.12 → 1.03 s (Modern 0.12 → 2.07 s). Traced: a 20°
  swing is chosen, then CAM-FOLD folds it away when the tube lets him show for a frame on the slope; hidden again
  0.3 s later with the arm risen. A guard on the fold was tried (no fold within 1 s of the tube hiding him): it fixed this
  walk (0.17 s) but made `beside - @-79.2,-60.8` 0.17 → 2.05 s; reverted, not committed.
- `along under - @-79.2,-60.8`: least arm 9.52 → 3.22 m (the swung heading meets the trestles at the dead end and the
  arm comes in; hidden 1.60 → 1.43 s). `along under - @-74.0,-35.5`: least arm 6.88 → 4.25 m, and its largest heading
  step 11.84° → 14.86° a 60th (hidden 2.95 → 0.30 s).
- `across under - @-57.7,-70.1`: a 30° swing for a 0.3–0.4 s graze, the arm at 3.2 m by the walls (hidden 0.38 → 0.58 s).
- `beside - @-70.5,-71.3`: hidden 0.78 → 0.87 s in all (its longest stretch 0.78 → 0.48 s).

Measured over all the walks:

- **Inside anything solid**: 0 frames in every run, before and after.
- **The swing**: the view turns 10–20° off his back on most walks under the main, up to ~40° on some (largest heading
  off his back while walking steady, 95th percentile over the walks 29.8° → 40.8°), and comes back behind him by the
  existing rules once he is out from under it. Largest heading step per 60th of a second: 95th percentile 3.85° before
  and after; the largest single step rose on one walk (`along under - @-74.0,-35.5`, 11.84° → 14.86°: a step already in
  that walk before, at the promenade's north shelf). Not judged from stills.
- **The arm** (distance): the least arm over all the walks is unchanged (0.97 m, from walls, before and after; per walk two came in further, listed above); largest arm rate
  unchanged (376 m/s, a walk's first frame).
- **Modern controls** (the run's settings line: `controls: modern`): his own heading over each walk turned at most 6.1°
  before and after. Why a swing does not bend his path: `actors.js` `inputYaw` — under Follow a stick direction held
  keeps the view heading it was pushed under (`refYaw`); only a new direction reads the view as it is now. Aim held with the mouse: not run; code-level only — the swing changes the view's heading as the
  existing swings round walls do; the aim maps the cursor through the camera, and `aimHold` keeps the chase's heading.
- **A crossing under the main** (0.4 s or less hidden after): the search may now take a swing in a tight spot (one walk:
  30° with the arm at 3.2 m by the walls); out in the open, crossing leaves the view at his back (`_walkClears`: his back
  is clear half a second on).
- `tests/camcitadel.mjs` (Citadel's tight spots by keyboard, Follow at Medium, its existing bounds), once on the fixed build
  (`0004d9bc`, `SERVE=1`, load 7.9 at start): **PASS**, functional 61/0, visual 60/0 (60 walks).
- `tests/chapter1.mjs` (the three valves on the main: the depot wheel, the orchard valve by a thrown ball from fixed
  spots, the cliff wheel; save and Continue), once on `0004d9bc` + this doc, `SERVE=1`, load 5.8: **PASS**, functional 33/0.
  Staged (its own helpers place him and throw), not a player-input walk; aim by mouse under the main: untested.
- Cost: no draws, materials, shader programs or per-frame allocations added (code-level: nothing in the renderer, the
  world's meshes or the characters is touched); the CPU cost is one more pair of sampled lines per candidate of a search
  that is running anyway, and a frame's base test — not profiled on hardware.

## Pictures

`captures/pipe-cam/sheet.jpg`: four spots along the main, before (`?pipecam=0`) and after, each 2.5 s (frame 150) into the same keyboard walk
from the same start: the branch by the Whispering Cliffs (-49.0, -33.7), the plateau by the depot (-63.8, -71.4), the
promenade (-72.8, -23.1) and standing under the main west of the station (-57.7, -70.1). 960 × 540 frames at 480 × 270;
made with `tools/pipecam-sheet.py` from `SHOTS=… SHOTLIST=… SHOTFROM=…` runs. Stills show framing only; the swing's smoothness is judged from the
recorded frames above (largest heading step per 60th of a second), never from the stills.

## Left / not covered

- The residual stretches above (≤ 1.43 s at the default, ≤ 2.25 s elsewhere); nothing judged as a pass/fail bound
  (`CHECK=1` judges 0.35 s at a stretch and 2 s in all, which the after-run does **not** meet; left unjudged so the
  number can be argued, not tuned to pass).
- Pipes outside `pipeVolumes`: the station main over the gate lane (a scenery volume since P58-HW; walked here — 0 s
  hidden before and after but for a 0.12 s graze crossing), the pump's riser run (scenery volume), the depot's bypass loop
  (low, hangs at waist height), and pipe runs in other regions (none of them registered as `camOnly` pipe volumes; not
  surveyed for this report).
- Interiors, dialogue two-shots (already strict: they count the tube), cinematics: unchanged.
- **The Free orbit** (what a connected gamepad switches play to, `main.js` `controlsByDevice`: Modern + Free) is not
  changed: 85.8 s hidden over the 79 walks, longest 4.6 s, the station main over the gate lane included. The free orbit is
  turned by the player; it only draws in for scenery, which does not help under a pipe. Whether the user's photo was
  on Follow or on Free is not known. Open for a decision (an automatic turn there would take the view from the player).
- `tests/camwalls.mjs` (CAM-30) was not run: its seeds are frozen (`tests/fixtures/cam30-seeds.json`) and cannot be
  pointed at the pipe's spots, and its "covering him" finding counts only wall-like solids (two extents of 1.5 m or
  more), which a 0.6 m tube is not. `tests/pipecam.mjs` is the measure here; it judges nothing unless `CHECK=1`, so its
  PASS lines are not verdicts.
- Other regions: pipes built elsewhere are not `pipeVolumes` runs and were not surveyed: the pipe items of Zeelich's
  isles (`zislands.js` `EP.pipeRun`, solid colliders), Zeelich's `tube()` runs (`zeelich.js`), and the depot's waist-high
  bypass loop in Citadel.
- Load: the first runs (the base Follow-Far scan, the Near and Fixed pairs) ran at a 1-minute load of 13–23, before the
  coordinator's "under 8" rule; one Fixed-view run was killed for memory (page crash) and run again under 8. Frames are
  stepped, so the numbers do not depend on load; the timing of the run does.
- Hardware: none; SwiftShader only. No person played it.
