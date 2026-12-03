# PORT-312: make room at Zeelich Spaceport (option B)

Evidence: **automated runtime only (SwiftShader, headless Chromium)**. Positions are staged, and walking and talking
use the harness's keys. Nobody played it, and nothing was checked on a real GPU.

The report is PLAY-101 item 2: *"the ship at the spaceport covers half the view"* at the gate (Pad 1), at boarding and
on arrival. HULL-311 (option A, branch `hull311`) tried a camera hint. Option B changes the staging only. It does not
touch `src/engine/camera.js`.

The fix is on by default. `?port312=old` gives the old staging exactly.

## 1. Cause (from HULL-311, measured again here)
- **The strip is narrow.** The gate faces the ship across a strip about 3 m wide: the terminal's gate face is at
  z 36 and the drawn hull starts at about z 39.
- **The camera rises.** With his back to the hull, Follow rises over his head (66.5°, 1.7 m arm). Facing the gate,
  the hull fills the foreground.
- **Citadel is the model.** Its gate has about 8 m of deck to a smaller ship, and the ship takes 6% of the frame there.

## 2. Change
The coordinates below are Zeelich's local frame (the island's origin, x 2400).

| What | File | Old | New |
|---|---|---|---|
| The ship's pad and the ship | `src/game/travel.js` `ZPORT` | (−4, 44) | (−4, 48) |
| The deck's south edge, rail and corner lamps | `src/game/travel.js` `ZPORT` | z 51 | z 55 |
| The arrival spot | — | (−4, 37.4), 1.4 m before the gate, facing it | unchanged |
| Boarding stand (the terminal's gate exit) | — | gate + 1.2 m, facing the ship | unchanged |
| Doran at the arrival | `src/game/story/chapter2.js` `place('doran')`, data in `travel.js` `Z.spaceport.flank` | landing + (−1.8, +0.8), facing east | landing + (−1.7, −0.6), facing him |
| The gate guard at the arrival | same place, `place('guard')` | landing + (+1.6, +0.3), facing west | landing + (+1.7, −0.6), facing him |
| Ennu looks at the ship | `src/game/roomlife.js` `ZEELICH_PORT` | (−4, 44) | (−4, 48) |
| Oshra at the rail | `src/game/roomlife.js` `ZEELICH_PORT` | (1.5, 49.5) | (1.5, 53.5) |
| A save inside the moved ship's collider | `src/game/travel.js` `saneSpot` | — | loads on the pad's ring, facing the ship |
| The switch | `src/game/zterminal.js` `PORT312`, `PORT312_DZ = 4` | — | `?port312=old` gives the old staging |

Notes:
- **The strip.** From the gate to the hull is now about 7 m.
- **Geometry.** The longer deck keeps its count of stilts and rail posts; they are spaced out, so the built scene has
  the same meshes and triangles (§3). The drawn frame is not cheaper or equal, though: see "Draw calls" in §4.
- **The flankers.** Doran and the guard now stand between him and the gate, so the camera behind him sees all three
  faces.

**Where the numbers came from.**
- The pad offset came from a staged sweep of 2, 3, 4 and 5 m. Arrival arm: 4.1, 4.65, 5.57 and 6.69 m. Boarding ship
  share: 16%, 11%, 6.3% and 2.4%. 4 m is the smallest offset that meets §3.
- The flankers came from a staged run of the arrival talks, comparing three placements.
  - Beside him on the strip (the old places): Twinsen's body was hidden at two lines in the old staging.
  - A step behind his shoulders: the second talk shot looked over the guard's head, and the play view after the
    talks was behind Doran.
  - Before him: nothing hid him.

**Not changed: the ship's collider (r 4.4).** The drawn hull is about 5.0 m wide only 2.1–2.8 m above the deck. Below
that it is 4.0–4.4 m; at the camera's height, the hull is narrower than the collider.
- Widening the collider would wall off ground he can stand on.
- It would also change how the travel film picks its camera (`clearView` lets only 5 m round the craft through).
- At the judged spots the hull's share is 0–6% (§3). That the camera never needs the wider collider is reasoning from
  the code, not measured.

## 3. Results
Run: `SERVE=1 node tests/port312.mjs`.
- That runs both stagings, the arrival film, the geometry as built and old saves, about 60 min on 4 shared cores.
- `ONLY=film` (or `new`, `old`, `geo`, `saves`) re-runs one part.
- `FROM=captures/port-312/raw/results.json` judges a saved run again.

Sheet: `captures/port-312/sheet.jpg` (`python3 tools/port312-sheet.py`).
- The option A column is HULL-311's own committed pictures and numbers (b19c5090), copied, not rendered again.
- Settings: Follow, Far, Classic, 960 × 540.

**Pass rules.** They were written before the measured run, after the staged sweep:
- Facing the gate and on arrival: tilt ≤ 45°, arm ≥ 5 m, ship ≤ 10% of the frame, and his head and chest in the
  frame with no solid in front of them.
- Boarding: ship ≤ 10% and at most half of old's share.
- After the first full run I added a stricter people check: no person's drawn body may be over his head or chest. The
  first run's 0.55 m cylinder missed what the pictures showed.

| Spot | Old: tilt / arm / ship | A (HULL-311): tilt / arm / ship | B: tilt / arm / ship |
|---|---|---|---|
| At the gate, facing it | 37° / 5.88 m / 35% | 43° / 5.31 m / 27% (behind the guard) | **38.3° / 5.37 m / 0%** |
| Boarding (out of the gate) | 65° / 2.83 m / 34% | 42.2° / 5.31 m / 35% | **65.5° / 2.83 m / 6%** |
| Arrival, standing after the talks | 66.5° / 1.7 m / 0% | 43° / 5.31 m / 24% | **37.6° / 5.57 m / 0%** |
| Arrival, first line (talk shot) | 31.6° / 6.85 m / 37% | 54.6° / 2.74 m / 24% | 37.4° / 4.44 m / 0% |
| Arrival, second line (talk shot) | 38.3° / 2.48 m / 22% | — | 34° / 2.89 m / 0% |
| Arrival replayed, 1.5 s and 3 s on | 19.6° / 5.84 m / 31%, the guard over his head | 42.9° / 5.27 m / 27% | 21.9° / **4.18 m** / 0% |
| Citadel's gate (unchanged) | 52.7° / 4.14 m / 6% | 52.7° / — / 6% | 52.7° / 4.14 m / 6% |

Checks: 15 PASS, 1 FAIL.

**Passed:**
- **`?port312=old` matches the base build.** The camera at all 10 frames of HULL-311's base record (9ca28660) agrees
  to 2 cm, talk shots to 15 cm.
  - The first run missed one talk shot by 34 cm. Its flow had dropped some of HULL-311's screenshots, and the talk
    glide follows the wall clock.
  - With the same screenshots the frames match. The rule was not changed.
- **Citadel is unchanged.**
- **The judged spots.** The gate, the arrival after the talks and boarding pass their rules.
- **Geometry as built is identical: 757 meshes and 448,484 triangles in both.**
  - The first run counted the Zeelich group late in the flow instead and failed by 1 mesh and 422 triangles. The
    extra mesh is a draw-batch split there, not the port: the far batch and the shadow and draw batches for what the
    story added at run time.
  - I moved the check to the built scene. That is a change to the check after a failure; the late count is still
    printed as a REPORT.
- **Motion at 60 fps, worst frame (old → new):**
  - walking the strip: 0° → 0°;
  - turning on the spot at the landing: 3.69° → 2.37°, but the step got bigger, 0.60 → 0.93 m;
  - walking toward the ship: 2.15° → 1.35°.
- **The arrival film plays and ends in play on the deck.**
- **Old saves load in play, on the floor and airside.** The five saves were on the old deck's south end and old pad.
  One at (−4, 50), under the moved ship, loads at (−4, 53.3) on the pad's ring.
- **Other suites, one at a time, each PASS:**
  - `zport-2` 19/19 (boarding, the ships both ways, chapter 3's arrival, old saves on the deck);
  - `spaceport-3` PHASE=b 5/5;
  - `camera-doors` 4/4;
  - `module-parse` (511 files).
- **`story-journeys`** (the films on, including the ship's arrival on the moved pad in chapters 3 and 9, and the
  departure from it at the end of chapter 3): 29 passed, 1 failed. All the Zeelich crossings pass.
  - The failure is Save → Continue after the glider's films on the Hamalayi: chapter key `observatory`, 127.58 m from
    the landing.
  - The base code (9ca28660's four game files in a scratch copy) fails with the same values, so this change did not
    cause it.

**Failed: the arrival replayed, 1.5 s on, arm 4.18 m (rule ≥ 5 m).**
- The value is the same at 3 s. It is the after-talk hold keeping the last talk shot (FACE-2, `camRig.why.talk` = 1).
  That shot is now a two-shot of Twinsen and the guard, closer than old's, at 21.9° with no hull and nobody in front.
- A staged replay sampled the hold in both stagings: held through 3 s, easing at 6 s (`talk` 0.34), free by 9 s.
- The hold's distance follows where the flankers stand. With the old flanker places and the ship 4 m out, the
  1.5 s arm was 5.94 m (passes); with the front places it is 4.18 m. The front places were kept because they leave
  him unhidden in every talk shot (§2). That is a trade: a closer held view for no one standing over him.
- The rule was not loosened. The "arrival after the talks" row (5.57 m) is the stand re-placed and snapped at the
  landing, not the end of this replay.

## 4. Not fixed, not verified
- **Draw calls rose at the same camera.** A staged probe read `renderer.info` after drawn frames, with the camera at
  the same place in both stagings:
  - facing the ship at the landing: 1212 → 1447 calls, 5.37 M → 5.82 M triangles;
  - boarding: 1449 → 1687 calls, 6.36 M → 6.80 M triangles;
  - facing the gate: 844 → 1067 calls (the camera differs there, so not a like-for-like pair).
  - The cause is not found. The built scene is the same; the run-time batches differ (the far batch and the lamp batch
    split differently, §3). This is a cost the task said not to add, and it needs review before this goes in.
- **Boarding is still steep (65.5°).** His back is 1.2 m from the terminal's wall, as before. Only the hull share
  dropped (34% → 6%). Citadel's own gate frame is 52.7°.
  - Moving the gate exit further out would run into `zport-2`'s rule (less than 3 m from the gate).
  - Lowering the tilt is a camera matter.
- **The arrival film's step-off.** The film walks him in from 1.5 m behind the landing spot. With the ship 4 m
  further away, he first appears about 4.5 m from the hull instead of at its rim (`captures/port-312/film-stepoff.jpg`;
  that strip was put together by a one-off script from `ONLY=film` frames that were then deleted, so re-running
  `ONLY=film` gives the frames but not the strip).
  - The fix belongs in `travelfilm.js` (not this task's file): a step-off from the ship's side, or a longer walk.
  - Partner review needed.
- **Views along the strip.** Turning east or west at the landing spot, the camera looks along the strip. With the new
  places, Doran still covers his chest in that view (old: chest and hips). The guard leaves after the talks; Doran
  stays all chapter.
- **The turn at the landing.** The camera's worst one-frame step there went from 0.60 to 0.93 m. It is reported and
  not judged, and seen only in per-frame numbers, not in motion.
- **Untested settings:**
  - only Far at 960 × 540; not Near or Medium, other window sizes or aspect ratios;
  - not a controller's or the mouse's aim, which this change does not touch (code only);
  - not real frame rates.
- **Not seen by a person.** No moving picture of the handoffs was watched; the motion numbers are per frame in the
  harness.
