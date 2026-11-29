# CAM-30 (27.11): #30, "two places where the camera goes into a wall" — the play camera against walls, game-wide

Written 27.11 on branch `cam30` (from `ccr-c1c2c4b9-dep6ed` at `ffe34e88`), stopped there for the token limit and saved
as `wip/cam30.patch`; resumed 29.11 on branch `cam30b` (from `ccr-c1c2c4b9-dep6ed` at `42497052`; the patch applied
cleanly). Every result here is **automated runtime only (SwiftShader, headless Chromium)**: nobody played it, no real
GPU, no frame times on real hardware. The suite ran with `SERVE=1`. **No before-scan was ever recorded** (the 27.11
worker's numbers were not saved; the user's rule for the resume: the after-scan once), so there is no before/after
here and no picture sheet (`tools/cam30-sheet.py` stays for a later SHOTFROM pair).

## What #30 was and how it was looked for

The two places were never written down, so `tests/camwalls.mjs` (new) looks for every place of that kind. At the defaults
(Follow camera, Far — P100 —, Classic controls) it walks every outdoor area — Citadel, Zeelich, Desert Island with Kesh,
the Hamalayi, the nine isles, Ballastra's harbour and its two districts — by input (`tests/lib/player.js` P.go, held
keys) at 60 fps, recording every camera update (`tests/lib/camwalk.js`, `tests/lib/camscan.js`):

- **legs**: each resident's round, stop to stop (the residents' routes are the area's paths; an area with fewer than six
  legs also gets its arrival-to-door paths);
- **doors**: every door any chapter offers into the area (the chapters' `doors()` by their flags, as door-sweep.mjs sets
  them, and an outdoor room's own exits): out of its room by input, recorded from the first frame outside, a walk away, a
  whole turn on the spot with his back to the house, a stand;
- **buildings**: round every building (the area's scenery volumes at least 2.5 m over the floor at their foot, pieces
  that touch as one): its corners 1.0 m off the walls, a whole turn at the first corner, then round by input.

The seeds are the game's own data, frozen in `tests/fixtures/cam30-seeds.json`, so the walks are the same before and
after a fix. The walk and skip counts are this run's (below). The seeds were frozen on 27.11: doors and buildings added since
(NPCS-179's cast, the well, P152 …) are not walked — not covered.

Judged per frame, against the drawn opaque triangles round the walk (instanced meshes by instance; foliage cards, glass,
decals and skinned bodies left out):

- the lens inside anything solid the camera knows (a collider, a scenery volume, the ground);
- the lens behind a drawn face of a **wall-like** solid (inside it);
- the **near plane** — its middle and four corners at `cam.near` in front of the lens — inside or within 0.15 m of a
  wall-like solid (its inside shows, or is about to);
- a wall-like solid covering him (the lines to his head and his chest both cut, past the near plane) longer than 0.75 s.

Wall-like: the solid round the spot, measured by rays along x, y and z to its faces, has two extents of 1.5 m or more (a
wall, a roof, a rock face, the ground); an eave's rim, a post, a rail or a branch has one; a lone sheet with no face
round it in any direction (a gull, a card) is no solid. Listed, not judged: the same with smaller solids, and the lens
within 0.15 m of a solid but outside it (nothing it draws is cut: the near plane's own test says when it is).

Interiors (the fixed iso camera): every interior room, at each exit (0.25 m and 0.9 m inside it) and each landing, his
head and chest against the room's own meshes (room-cutaway.mjs's rays; the lids settled as the room camera shows them,
wire mesh and leaf cards seen through).

## The fix (`src/engine/camera.js`, the Follow camera only)

NEAR-CUT pushes the near plane up to 1 m out (`CH_NEAR_CUT`) so a post or a branch right by the lens is cut away. Cause
of #30 (the 27.11 worker's finding, not re-measured here): that cut reached into the house's roof or the rock face beside the lens too, and its inside showed. Now
(`_lens`, `_nearClear`, `_npSolid`, `_capVol`) the cut stops 0.15 m short of anything the camera knows to be solid: the
ground (0.3 m), a scenery volume with its eaves' band, a collider at least 0.6 m across. Posts, rails and thin trunks
are still cut. The cut is drawn in at once and let out at no more than 1.5 m/s (meant against flicker; see the measured numbers below). Only how
deep the lens cuts changes. Where the camera stands and how it turns are as before, so aim, controls and follow
behaviour are unchanged. Rooms, scripted shots and cinematics keep their own near plane.

## The after-scan (`SERVE=1 OUT=… node tests/camwalls.mjs`, once, on `17ffd4be`, 29.11): FAIL (functional 1/0, visual 42/23)

Evidence: `captures/cam-30/after-29-11.log` (stdout) and `after-29-11.json` (every walk's numbers and findings). The
whole run took about 20 minutes on SwiftShader. **There is no before-scan, so the scan cannot show the fix's effect.**
These are the numbers left after the fix.

- **Outdoors:** 545 walks, 522 walked, 23 skipped (397,685 recorded frames).
  - **The lens was never inside a collider, a scenery volume or the terrain** in any area (`inside` 0 everywhere).
  - 125 walks had a finding.
- **Near plane** inside a wall-like drawn solid on 62 walks: median 2 frames, 14 of them 10 frames or longer, the
  longest 54. Within 0.15 m of one on 107 walks: median 6 frames, the longest 113.
  - Longest walks: `bl_gardens building 0` (115 frames together), `zeelich building 17` (83), Celebration's
    building 1 (65), the Platform's buildings 3, 5 and 8, `zeelich building 18`, Knartas' building 0.
  - What it reaches is mostly drawn surface that no collider or volume describes: Citadel's `townMerged`/`merged`
    batches, the spaceport, `drawBatch`. The near test can only keep out of what the camera knows is solid.
- **Lens inside a wall-like drawn solid:** 15 walks. Most last 1–5 frames. The long ones are Zeelich's residents' legs
  (zr_rezz 34 frames, zc_courier 29, zc_clerk 20; the lens 0.09 m in a drawn wall with no camera solid within 9 m) and
  the Platform's buildings 5 (17) and 8 (13).
- **Cover over 0.75 s:** Desert only, 2 walks (`leg 1 safi` 0.87 s, `building 11` 1.13 s).
- **Motion, from the recorded frames (not pictures); percentiles over the walks of each walk's largest value:**
  - Heading step per 60th of a second: p50 1.67°, p95 4°, max 28.1°.
  - Arm rate: p50 23 m/s, p95 79 m/s, max 552 m/s. The max not looked into (a snap at a walk's start or after a door, a guess).
  - Near plane's largest change per frame: 0.9 m. Its reversals per walk: p95 0, max 2.
  - The near plane does move 0.9 m in one frame on most walks (drawn in at once). With no before-scan nothing here
    shows whether that is seen; nobody watched it, and these numbers do not prove smooth motion.
- **Cost of `_lens`:** 8–21 µs a frame on average per area on SwiftShader's CPU. Citadel peaked once at 123 ms, which
  looks like a one-off (the volume grid built on the first query?) and was not looked into. Not measured on a real GPU.
- **Interiors (the fixed iso camera):** 137 rooms, 458 door spots. 4 rooms have a spot where he is hidden or off
  screen:
  - `well`: landing, and the exit to the well +0.9 m
  - `butemple`: landing
  - `school`: landing
  - `sewer`: landing, and the entry from the street
  - The well room is new since 27.11 (#71). The iso camera is not this fix's.

### 29.11, later: the fix reverted (`camera.js` back to `42497052`)

The coordinator asked for a before-scan on the base, then: keep the near-cut fix only if clearly better, else revert.
The before-scan could not run: the permission system refused it under the user's rule (the after-scan once, no
other suite). So "clearly better" is not shown. By the coordinator's rule `src/engine/camera.js` is back to the base.
The fix is kept in history (`123bd928`, and `wip/cam30.patch`); `tests/camwalls.mjs`, `tests/lib/camscan.js`, the
frozen seeds and `tools/cam30-sheet.py` stay. To finish: run the before-scan (this branch as it is now: base
`camera.js`, the same command), compare with `captures/cam-30/after-29-11.json`, and re-apply the `camera.js` part of
`123bd928` if it wins. **#30 is open.**

Worst spots left (from the after-scan, with the fix in), not fixed now:
- Zeelich residents' routes, the lens about 0.09 m inside a drawn wall with no camera solid within 9 m:
  `zeelich leg 30 zr_rezz` (34 frames), `leg 21 zc_courier` (29), `leg 17 zc_clerk` (20; cam ≈ (2384.0, 12.6, 14.4)).
- The Platform's buildings with drawn walls and no collider or volume the camera knows: `isle_platform building 5
  @3910,1827` (lens 17 frames), `building 8 @3915.2,1754.2` (lens 13, near plane 54), `building 3 @3907.3,1811.6`
  (near plane 61).
- Near plane longest: `bl_gardens building 0` (115), `zeelich building 17` (83), Celebration's building 1 (65),
  `zeelich building 18` (56), Knartas' building 0 (57).

### Open (handed on; one run, so no second pass at the fix)

- The near-plane rows above where the drawn surface has no camera solid: Citadel's merged town batches, the spaceport,
  Zeelich's and the isles' houses. Two possible fixes: camera volumes for those pieces, or the near test reading drawn
  triangles. Either needs its own pass and its own scan.
- Zeelich's three resident legs where the lens stands 0.09 m inside a drawn wall: `zeelich leg 30 zr_rezz`,
  `leg 21 zc_courier`, `leg 17 zc_clerk`. The lens's position is the follow code's own and was not changed here.
- Desert's two covers; the 4 interiors above.
- The seeds date from 27.11: doors and buildings added since are not walked.
- A before-scan (this branch with only `src/engine/camera.js` taken from `42497052`: the suite and `tests/lib/camscan.js`
  do not exist at the base; the same command) and the before | after sheet (`SHOTFROM=… TAG=before|after`, `tools/cam30-sheet.py`) are still to make if the effect is to be shown.
