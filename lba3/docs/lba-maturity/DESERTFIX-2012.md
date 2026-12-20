# DESERTFIX-2012: Desert Island faults the older tests found

Status, 20.12: **in the game, on by default** (branch `local/desertfix-2012`, on v246 with the desert work merged). `?desertfix2012=old` gives the build before it exactly. Every failure below also failed on the base, so all of them predate D1–D6 and CRATER-1912.

Evidence: **Automated runtime** (SwiftShader, headless; `tests/desertfix2012.mjs` and the suites below). Not played by hand.

Positions are desert-local metres. "Real" means a fault in the game, fixed in the game. "Stale" means the test expected something the game no longer has, fixed in the test.

## What each failure was

| # | Failure | Real or stale | Cause | Fix |
|---|---|---|---|---|
| 1 | `places164-desert`: TypeError at `TW.visible` | **Stale** | The trough's water is there (`dp1 trough water`). WATER-1812 made it a still-water ring (`oldwater.js stillRect`), a plain BufferGeometry with no `parameters`, so the test's shape lookup found nothing. | The test finds the mesh by its name. |
| 2 | `desert-break` C2: the bazaar's trestles | **Stale** | DESERT-1812 D2 moved the town (café, bazaar, square, arch) to the original's block. C, C2, E2, F and H still stood on the pre-D2 spots (x −82…−75), where there is only sand now. C passed on open sand; C2 found no trestle solid at z −4.6 and no canvas to fade. | The test reads `CAFE`, `BAZAAR`, `FOUNTAIN` and `SQUARE` from `desert1812/kesh.js`. At the real bazaar the trestle solid is there, and the canvases fade to 0.25 before the middle pole. |
| 2 | `desert-break` D: `ih_kesh_house2`'s door | **Stale** (test boot) | Tarra's house is S36, the kit's granite house (`oasisd1.js`). The test's chapter-4 boot calls `enterRoom` directly, which builds the island at once, before the desert kit has arrived. Play builds it through `regions.buildAsync`, which awaits the kits (`kits613For`). So in the test S36 and its door were never placed (`oasisD1.kit` false). The Kesh doors' approach points were also pre-D2. | The test fetches the desert's kits first, as play does, and uses the D2 door points. In, out and straight back in all pass. Note: a synchronous build without the kit still leaves S36 out (`oasisd1.js` warns). No play path was found that does that. |
| 2 | `desert-break` H: the bazaar camera under `?desertbreak=old` | **Stale** | The same pre-D2 spot. At the real bazaar the old bug reproduces: the camera comes in to 3.18 m and the canvases are in the batch. | Same fix as C2. |
| 3 | `desert-polish1-break` B1: the cemetery's red trees | **Stale** | D4 cut DP1's two red trees on purpose (`desertpolish1.js`: `D4 ? []`). The crater's red trees are the kit's dead trees on the original's four spots (`desertd4.js`). | The trees are judged only where they are built (`?desert1812=old`). |
| 3 | `desert-polish1-break` B1: "a tread with no ground found" | **Stale** | STAIR-1812b rebuilt the steps as one built stair whose pieces have no underside, so B1's ray up from under the sand never meets a tread. Measured from above, every tread's drawn top is on its step's level and its collider (within 5 mm), 0.27 m over the sand. | With STAIR-1812b each tread is found from above: its drawn top within 3 cm of its level and not under the sand. B2 still judges the sand against the treads. |
| 3 | B1 and the new crater | **Does not apply** | The test is pinned to `?crater1912=old` because its whole pass is DP1's walled cemetery, steps, trees and flagged path. CRATER-1912 builds none of them (`C19`). | `tests/crater1912.mjs` covers the original's crater. |
| 3 | `desert-polish1-break`: stuck at x ≈ −31 "behind the café" | **Real** (the place) and **stale** (the label) | The point was not behind the café. C3 still walked to the pre-D2 café (−83.4, −4.4), so the route crossed the rock ridge between the cemetery's valley and Kesh's S36 side. There, 0.5–0.7 m rock steps (up to 1.8 a metre) lay on the only crossing. He stood stuck at (−31, −15.8) walking west by held keys, and the planner's line grazed (−32, −18.1). The planner's own notes describe the same "Kesh's east bank". | **Game:** `desert.js` eases the crossing with the rule the School valley already uses (`VALLEY`, DESERT-BREAK). Inside `KESH_PASS` = x −38.5…−28.5, z −20…−13, grid points are lowered only, to at most 1.0 a metre, with a 1.5 m soft edge, and never more than `CRATER_CUT` (0.5 m) under the original's ground. The ridge keeps its shape and its rock paint. **Test:** C3 goes to the D2 café, bazaar, fountain and arch. |
| 3 | New in the updated C3: held against a person in the lane | **Not a fault** | Walking to D2's arch, the planner's first plan does not see people. It met Lumi at her loom (her mark (−56.6, −3.6), both points exactly 0.85 m from it), then replanned and arrived. | The stuck watch lists contacts with a solid person apart, as INFO, instead of as traps in the ground. |
| 4 | `feet-on-surface`: two bazaar awnings (class B) | **Real** | The bazaar's back wall collider (25 cm wide, top 3.95 m) was a standable floor 0.535 m under both canvases. | `desertpolish1.js`: the back wall is `block` (a wall, never stood on). |
| 4 | `feet-on-surface`: "rock" at (99.995, −22.34) (class B) | **Real** | It is a shrub, not a rock. The island's outer shrubs (`desert.js`, the 520 "wide" draws on the original's land beyond the old island) were drawn with no collider. FEET-66B gave every inner shrub one; these were missed, so he walked through a 0.4 m clump. | Every outer shrub that is planted (after the building, court and place filters) gets the inner shrubs' collider. This applies island-wide. Each planted shrub has one collider, so no invisible obstacle is added. The breakwater was not touched. |
| 5 | Temple of Bù, the outdoor west flight hidden from the gate camera | **Real** | From the gate's play camera, 17 of 35 rays to the west flight's treads were blocked. Eight hit the red-leaf tree's branches 0.8–1.15 m east of its trunk at y ≈ 4. Seven hit the palm's trunk, which leaned east across one whole column of treads. Two more hit a balustrade post. | `desert1812/park.js`: the tree moves 0.55 m west to (48.2, −64.6), ×1.1 (was ×1.2). That is 1.26 m from the original's spot (49.40, −64.99). The palm goes back onto the original's axis at (49.85, −74.4), 0.40 m from the original's spot (49.45, −74.40) (it was 0.87 m off). It is turned so it leans along the camera's line, between the west flight's rays and the low door's. West flight 32/35 (the rest are the balustrade post and one at the flight). Door 9/9, east flight 35/35, as before. Both trees are kept. |

## Switch

`src/game/desertfix2012.js` (`DF2012`) controls the switch. `park.js` reads it inline because that file imports nothing. With `?desertfix2012=old`, every game hunk above is off: the ridge as it was, the wall a floor, the outer shrubs without colliders, and the tree and palm where they stood. The test-side fixes do not depend on the switch.

Not touched: doors, the ferry stop, the lighthouses, the crater pieces and the breakwater (`lba3-w13`). No new objects, characters, lines or textures were added.

## Tests

- `tests/desertfix2012.mjs` (new): A the ridge by held keys and the planner's way over it; B the bazaar's wall; C the outer shrub; D the gate camera's rays and the tree's and palm's distance to LBA2's spots; E the test-side facts (the trough's name, S36 with its door once the kits are fetched); OLD the switch. On the old side every fault reproduces: stuck at (−31, −15.8) and (−32, −18.2), the wall a floor at 3.95, the shrub walked through, the west flight 17/35.
- Updated: `places164-desert.mjs`, `desert-break.mjs` (D2 layout, kits first), `desert-polish1-break.mjs` (B1, C3, the stuck watch's people).

Verdicts at the commit are in the commit message and FEEDBACK-REGISTRY row 389.

## Pictures

`captures/desertfix-2012/` holds before (`?desertfix2012=old`) and after pictures, 1280×720 JPG q85:

- `ridge-walk-*`: Up held west from (−27, −15.8) for 3 s. Before, he stops at the step (x −31). After, he is over it (x −32.95).
- `ridge-*`: the crossing from the sand foot.
- `bazaar-back-*`: the bazaar from behind. Nothing visible changes; the fix is the collider.
- `flight-*`, `flight-zoom-*`: the gate's play camera on the temple's stair, and its stair area at 2×.

The café's back corner is not pictured. The stuck point was not there (see #3).

## Left

- The planner's first plan does not see people, so any walk by the bot can meet Lumi in the lane. This was not changed; a player walks round her.
- A synchronous island build without the desert kit leaves S36 out. No play path was found that builds the desert that way.
- The stuck reported at (−48.6, 0.5) in part D of the base run (0.75 m from the boy's pebble stone) did not reproduce from four starts. It was probably the boy at his game.
