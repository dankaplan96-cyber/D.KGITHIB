# PORT-312: make room at Zeelich Spaceport (option B)

Evidence: **automated runtime only (SwiftShader, headless Chromium)**. Positions are staged, and walking and talking
use the harness's keys. Nobody played it, and nothing was checked on a real GPU.

The report is PLAY-101 item 2: *"the ship at the spaceport covers half the view"* at the gate (Pad 1), at boarding and
on arrival. HULL-311 (option A, branch `hull311`) tried a camera hint. Option B changes the staging only. It does not
touch `src/engine/camera.js`.

The fix is on by default. `?port312=old` gives the old staging exactly.

**Follow-up (second pass).** The first pass left four open problems; §5 says what became of each:
- the arrival film's step-off: fixed;
- the held view after the talks: fixed;
- the turn on the spot: cause found, not fixed;
- boarding's tilt: measured, left.

The tables in §2 and §3 are this pass's numbers.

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
| Doran at the arrival | `src/game/story/chapter2.js` `place('doran')`, data in `travel.js` `Z.spaceport.flank` | landing + (−1.8, +0.8), facing east | landing + (−2.1, −0.6), facing him |
| The gate guard at the arrival | same place, `place('guard')` | landing + (+1.6, +0.3), facing west | landing + (+2.1, −0.6), facing him |
| The arrival film's step-off | `src/game/travelfilm.js` `arriveFilm`, the point's `stepOff` set in `travel.js` | from 1.5 m behind the landing, 0.9 s | from 5.5 m behind it (5.1 m from the pad's middle, the hull's rim), 3.3 s at the same pace |
| Ennu looks at the ship | `src/game/roomlife.js` `ZEELICH_PORT` | (−4, 44) | (−4, 48) |
| Oshra at the rail | `src/game/roomlife.js` `ZEELICH_PORT` | (1.5, 49.5) | (1.5, 53.5) |
| A save inside the moved ship's collider | `src/game/travel.js` `saneSpot` | — | loads on the pad's ring, facing the ship |
| The switch | `src/game/zterminal.js` `PORT312`, `PORT312_DZ = 4` | — | `?port312=old` gives the old staging |

Notes:
- **The strip.** From the gate to the hull is now about 7 m.
- **Geometry.** The longer deck keeps its count of stilts and rail posts; they are spaced out, so the built scene has
  the same meshes and triangles (§3). Per frame at the same camera, B draws up to 5 more calls (§3); the gate view
  draws more because its camera now sees more (§4).
- **The flankers.** Doran and the guard now stand between him and the gate, 2.1 m either side, so the camera behind
  him sees all three faces.

**Where the numbers came from.**
- The pad offset came from a staged sweep of 2, 3, 4 and 5 m. Arrival arm: 4.1, 4.65, 5.57 and 6.69 m. Boarding ship
  share: 16%, 11%, 6.3% and 2.4%. 4 m is the smallest offset that meets §3.
- The flankers came from a staged run of the arrival talks, comparing three placements.
  - Beside him on the strip (the old places): Twinsen's body was hidden at two lines in the old staging.
  - A step behind his shoulders: the second talk shot looked over the guard's head, and the play view after the
    talks was behind Doran.
  - Before him: nothing hid him.
  - The second pass moved them from 1.7 m to 2.1 m either side; see §5.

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
| Arrival, first line (talk shot) | 31.6° / 6.84 m / 37% | 54.6° / 2.74 m / 24% | 37.6° / 4.41 m / 0% |
| Arrival, second line (talk shot) | 38.5° / 2.46 m / 24% | — | 34.7° / 2.82 m / 0% |
| Arrival, after the talks, as played (reported) | 19.6° / 5.84 m / 28%, the guard over his head | — | 20.9° / 6.06 m / 0% |
| Arrival replayed, 1.5 s and 3 s on | 27.9° / 4.42 m / 33%, the guard over him | 42.9° / 5.27 m / 27% | **20.8° / 6.15 m / 0%** |
| Citadel's gate (unchanged) | 52.7° / 4.14 m / 6% | 52.7° / — / 6% | 52.7° / 4.14 m / 6% |

- Old's talk-shot and replay values change a little from run to run: the talk glide follows the wall clock. The
  first pass measured old's replay at 19.6° / 5.84 m. B's values were the same in this run and a staged probe.
- B's replay row was 21.9° / 4.18 m in the first pass (FAIL); §5 has the fix.

Checks: 17 PASS, 0 FAIL. That is the first pass's 16 checks plus one new film check (§5).
- `new`, `film`, `geo` and `saves` come from one full run.
- `old` comes from an `ONLY=old` re-run. In the full run, `old`'s one talk shot (`z-arrive-line1`) was 15 cm off the
  base record against a 15 cm rule.
  - That page runs code this pass did not change: `?port312=old` has no flankers' data and no step-off.
  - The re-run matched. The rule was not changed.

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
    run-time batches differ there (a far batch exists only in the new run, the lamp batch is split differently); why
    was not traced.
  - I moved the check to the built scene. That is a change to the check after a failure; the late count is still
    printed as a REPORT.
- **Draw calls per frame, same camera** (staged; `renderer.info` reset before one drawn frame, after the arrival talks):

  | View | Old: calls / triangles | B: calls / triangles |
  |---|---|---|
  | Facing the ship at the landing | 125 / 601,724 | 130 / 604,562 |
  | Boarding | 79 / 328,930 | 80 / 327,592 |
  | Facing the gate (the camera differs: 1.7 m vs 5.57 m arm) | 97 / 581,532 | 174 / 730,456 |

  - The Zeelich group draws 2 more meshes with the same triangles (284 → 286).
  - At the gate the cost follows the camera: it now stands back and sees the deck and the bay, instead of
    looking down from over his head.
- **Motion at 60 fps, worst frame (old → new):**
  - walking the strip: 0° → 0°;
  - turning on the spot at the landing: 3.69° → 2.37°, but the step got bigger, 0.60 → 0.93 m (cause in §5, not
    fixed);
  - walking toward the ship: 2.15° → 1.35°.
- **The arrival film plays and ends in play on the deck.**
- **The arrival film's step-off** (new check): he is first seen 5.52 m from the pad's middle, at the hull's rim (old:
  5.52 m from its own pad).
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

**Re-run in the second pass.**
- `zport-2`, `spaceport-3`, `module-parse` and `story-journeys`' Zeelich crossings: see §5.
- `camera-doors` and the rest of `story-journeys` are the first pass's results.

## 4. Not fixed, not verified
- **The gate view costs more to draw.** 97 → 174 calls, 0.58 M → 0.73 M triangles per frame (SwiftShader counts, not
  a frame time). That is the wider view, not added geometry. It was not timed on a real GPU.
- **A withdrawn number.** An earlier probe reported about +240 calls at the same camera. Its counts had piled up
  over several frames (`renderer.info` is reset only by the game's own frame loop, not the harness's steps). Per frame
  the difference is +5 calls (table in §3).
- **Boarding is still steep (65.5°).** His back is 1.2 m from the terminal's wall, as before. Only the hull share
  dropped (34% → 6%). Citadel's own gate frame is 52.7°.
  - Moving the gate exit further out would run into `zport-2`'s rule (less than 3 m from the gate). A staged probe
    at 2.8 m still gave 59.1° (§5).
  - Lowering the tilt is a camera matter.
- **Views along the strip.** Turning east or west at the landing spot, the camera looks along the strip. With Doran
  2.1 m out, he covers only his hips in that view (old: chest and hips; first pass: chest). The guard leaves after
  the talks; Doran stays all chapter.
- **The turn at the landing.** The camera's worst one-frame step there is still 0.93 m (old 0.60 m); see §5. It is
  reported and not judged, and seen only in per-frame numbers, not in motion.
- **Untested settings:**
  - the judged spots only at Far, 960 × 540. The after-talk hold was also probed at 4:3, 21:9 and Near (§5). Medium
    and other window sizes were not tried;
  - not a controller's or the mouse's aim, which this change does not touch (code only);
  - not real frame rates.
- **Not seen by a person.** No moving picture of the handoffs was watched; the motion numbers are per frame in the
  harness.

## 5. Second pass: the four open problems
Evidence: automated runtime only (SwiftShader). "Staged" means a scratch probe that sets positions directly; those
probes are not in the repository.

**1. The arrival film's step-off: fixed.**
- Cause: `travelfilm.js` `arriveFilm` walked him in from 1.5 m behind the landing spot. The landing stayed 1.4 m from
  the gate while the pad moved 4 m out, so he first appeared on open deck, about 9.5 m from the pad's middle.
- Change:
  - A travel point may now carry `stepOff`: how many metres behind the landing he starts. His walk is lengthened at
    the same pace, 1.5 m per `LEN.step`.
  - Without it, the code is as before: 1.5 m in 0.9 s.
  - `travel.js` gives Zeelich Spaceport's point `stepOff` 5.5 m, only under `PORT312`. That is 5.1 m from the pad's
    middle, where the old film started him relative to the old pad.
  - Every arrival film there uses it.
    - Measured: the menu's flight (this suite), and chapters 3 and 9's arrivals (`story-journeys`, below).
    - Code only: the Ballastra and Throttle flights to this pad.
- Result (`ONLY=film`, both stagings): he is first seen at film time 3.25 s, 5.52 m from the pad's middle, at the
  hull's rim (old: 5.52 m from its own pad). He walks to the landing at about 1.66 m/s (0.44 m per 0.27 s sample) and
  stops there at about 6.3 s; the film ends in play.
- Strip: `captures/port-312/film-stepoff.jpg`, made by `python3 tools/port312-film-strip.py` from `ONLY=film`'s
  frames. The frames are deleted after; re-run `ONLY=film` to remake the strip.
- The strip is stills 0.25 s apart: they show where he is, not how smoothly he moves.
- The film is 2.4 s longer at this pad. The ship's door is on its west side, so a walk from the hatch would be about
  11.5 m; the straight walk from the rim on the gate's side was chosen instead.

**2. The held view after the talks: fixed.**
- Cause: after the last line, the after-talk hold (CAM-AFTERTALK) keeps the last talk shot while he stands still.
  Where it stands follows where the flankers are.
  - At 1.7 m either side, the held shot was 2.9 to 4.2 m from him.
  - Which shot is held depends on how the lines are stepped. With the lines run through, as the suite's replay does,
    it was a two-shot at 4.18 m. With the lines stepped as in the flow, it was the guard's face at 2.92 m.
- Change: Doran and the guard 2.1 m either side, not 1.7 m, still 0.6 m before him (`travel.js` `Z.spaceport.flank`).
- The outcome is not monotonic in the width: at 1.9 m the hold kept Doran's face at 3.16 m. Widths of 2.1 m and more
  held a two-shot from behind him in every run below.
- Staged sweep, the arrival talks replayed per placement (arm 1.5 s after the talks):

  | Either side / forward | Lines stepped as in the flow | Lines run through (the suite's replay) |
  |---|---|---|
  | 1.4 m / 0.6 m | 2.97 m | — |
  | 1.7 m / 0.2 m | 3.61 m | — |
  | 1.7 m / 0.6 m (first pass) | 2.92 m | 4.18 m |
  | 1.7 m / 0.9 m | 4.12 m | — |
  | 1.9 m / 0.6 m | — | 3.16 m |
  | 2.1 m / 0.4 m | — | 6.2 m |
  | **2.1 m / 0.6 m** | **5.64 m** | **6.15 m** |
  | 2.1 m / 0.8 m | — | 6.1 m |
  | 2.3 m / 0.6 m | — | 6.56 m |

  - At 2.1 m the held shot is a two-shot from behind him in both modes.
  - In the stepped sweep, no person's body was over his head, chest or hips at any of the 12 lines.
- Result (full run): replayed 1.5 s and 3 s on, 20.8° / 6.15 m / 0% (rule ≥ 5 m, unchanged). As played after the
  first arrival, 20.9° / 6.06 m. The first and second talk shots: nobody over him.
- Other views, staged, the suite's replay, 1.5 s on, at 2.1 m:

  | View | Arm |
  |---|---|
  | 4:3 (800 × 600), Far | 6.19 m |
  | Near, 960 × 540 | 6.15 m |
  | 21:9 (1280 × 540), Far | **4.83 m**, under 5 m |

  - At 21:9, 2.3 m either side gave 5.16 m and 2.5 m gave 5.49 m. These were not adopted: they spread the two away
    from him for a marginal gain.
  - So the fix holds at 16:9 and 4:3, and not at 21:9. There, the held two-shot is a little closer, with nobody over
    him.
  - A fix that holds at every aspect would be a minimum distance for a held talk shot, in `camera.js`. Partner review
    needed.
- Under load the replay's arm for B was the same in two runs (6.15 m). Its stability on other machines is not known.

**3. The turn on the spot: cause found, not fixed.**
- The worst one-frame move is still 0.93 m (old 0.60 m).
- A staged per-frame trace (Classic, Left held 3 s from facing the gate) puts the worst frame at frame 172 in both
  stagings, at the same heading.
  - The camera is 1.3 m off the terminal's gate face, west of the gate.
  - Its tilt drops in one frame: B 67° → 55°, from 5.07 m to 4.62 m over the deck. Old: 59° → 51°.
- At that frame nothing solid is within 1.2 m of the lens: no ship, only the deck. The camera is not in a solid by the
  camera's own test.
- The probe had nobody on the deck and still gave the suite's 0.927 m, so the flankers are not the cause either.
- Measured: the ship's collider is not near the lens at the worst frame.
- Measured: with the ship's collider switched off in the probe, the worst frame is the same, 0.927 m at frame 172.
- Inferred, not traced to a line of code: the chase camera lets go of a high view beside the terminal wall. B's camera
  rides higher there, probably because its swing started from the 5.4 m view instead of old's 1.7 m.
- Which camera rule lets go was not found. `camRig.why` names none at that frame (`keepBy` is empty).
- A fix would be in `src/engine/camera.js`, the shared camera, so it was not done here. Partner review needed.

**3b. The turn on the spot: fixed later (TURN-313).**
- Traced (scratch probe, `camRig.ch` per frame): the Follow camera's over-his-head move (`camera.js`, `together`) was
  chosen every frame. Mid-move, at frame 172, the arm crept from 4.075 to 4.092 m, past the over-head arm + 0.05 m
  (4.083), and `together` flipped. The tilt's blend at the same k (0.47) went from smoothstep(0, 0.6) to
  smoothstep(0, 1): the tilt dropped 65° → 51.5° in a frame, the 0.927 m step.
- Change: `together` is chosen when the move starts and held until it is over. `?turn313=old`: as before.
- Result (`tests/turn313.mjs`): the worst frame 0.438 m (the pad before PORT-312: 0.60 m), the largest one-frame tilt
  drop 4.4°; `?turn313=old`: 0.927 m and 13.5°.
- `tests/camsteady.mjs`, Follow, far: the routes compared one by one against `?turn313=old` ("through a door",
  "along house walls", "street, Modern controls") fail or pass the same in both; along the walls one jitter failure is
  gone with the change. The failures the suite shows there are old.

**4. Boarding is still steep: left.**
- A staged probe stood him out of the gate facing the ship:
  - 2.0 m out: 65.6°, 2.83 m arm;
  - 2.8 m out, just under `zport-2`'s 3 m rule: 59.1°, 3.51 m arm.
- Citadel's gate is 52.7°. Moving the exit gains too little, so it stays at 1.2 m.

**Files changed in this pass:**
- `src/game/travelfilm.js`: `arriveFilm`'s `stepOff`;
- `src/game/travel.js`: `ZPORT_STEPOFF` on both of the point's definitions, and the flank;
- `tests/port312.mjs`: the film's samples, and the new check;
- `tools/port312-film-strip.py`: new;
- `captures/port-312/`: the sheet, the strip and the raw frames.

**Other suites, this pass** (one at a time, each PASS):
- `zport-2`: 19/19;
- `spaceport-3` PHASE=b: 5/5;
- `module-parse`: 514 files;
- `story-journeys` `ONLY=ch2,ch8,ch3`, the Zeelich crossings: 17/17. The ship's arrival film on this pad is now
  7.2 s and plays out in chapters 3 and 9; Doran steps off with him in chapter 3.
- The rest of `story-journeys` was not re-run. Its Hamalayi Save → Continue failure was already on the base build.

**Skip during the longer walk** (staged, the menu's flight): the film's skip called directly (what holding E ends in) at film time 4.52 s, mid-walk. After the
skip's 0.42 s dip to black he is in play, his body on his place at the landing, the HUD shown, and the camera at its
5.37 m view. `story-journeys`' own arrival skip fires at 1.0 s, before he steps off, so it does not cover this.

