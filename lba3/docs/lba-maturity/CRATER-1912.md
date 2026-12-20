# CRATER-1912: the cemetery crater as the original's

Status, 20.12: **in the game, on by default** over DESERT-1812 D4. `?crater1912=old` gives D4's crater exactly.

The owner, 20.12, with the study's view of the original crater beside ours: deal with all the differences. Desert Island's rule is "identical to LBA2" (layout, landmarks, shapes), above the usual 80 % rule. Our own models only.

All positions are desert-local metres in our frame (`desert1812/crater.js`). Evidence labels: **Automated runtime** (tests/crater1912.mjs, GPU captures from the game), **Source only** (the study's height grid and top view of the original).

## Where the difference came from

Measured before any change (ours against the original's own heights at their full 0.86 m grid):

- **The ground was already close.** Our island reads the original's heights at every 2nd grid point (1.71 m, `desert-layout.js`). Inside the crater that grid differs from the full one by 0.22 m on average and 3.36 m at most: the sheer walls became slopes and the narrow gaps closed up.
- **Our own cuts** lay on top: the cemetery's level floor and apron, its steps' cut (1.1–1.5 m too low), the dune cut north of its wall (2.0–2.8 m too low) and the flagged path's bed.
- **The paint made the "open bowl".** Rock was painted only where the slope was steep. The original paints the whole ring as rock (walls, rim and top), and our ring's south, west and east tops were painted sand. Seen from above, the crater read as an open sandy hollow with rock on two sides.

## The differences, and each one's error before and after

| # | difference | original | before (D4) | after | measure |
|---|---|---|---|---|---|
| 1 | Crater walls | a deep pit closed all round by sheer rock | sand-painted rim on three sides; walls blurred into slopes | the original's full-resolution heights over the crater (`craterfine.js`), the whole ring painted rock, and any face too steep to walk painted rock, never sand | see "Ground" below |
| 2 | South entrance | gate (1.54, −29.60) in a gap in the rim; a cobbled flight from the outside sand (level ground with step lines); two horned posts at its foot | the gate alone on a sand hill | the gap is the original's; cobbles on the flight, a forecourt inside the gate, four pale stone kerbs as the step lines (0.09 m, walkable); the posts were already at (−0.83, −33.94), (4.71, −33.45) | gate 0.00 m, posts 0.00 m from the original's |
| 3 | Cemetery | an open sandy floor: 3 tall pale slabs, 1 low slab, 2 rock mounds, the lantern, a red dead tree | a walled rectangle with 3×3 graves, slabs, coloured hats | the open floor; the four stones at the original's places and sizes (3 at 1.18 × 1.71 × 0.39 m, 1 at 1.65 × 0.74 × 0.41 m); the mounds are the original's ground | stones 0.00 m; tree 0.00 m (moved 0.75 m) |
| 4 | West side (the study's mirrored "east") | a dark sunken ledge path inside the wall, from the floor's corner to the statues' ledge over the mask lane | a stone stair from the cemetery's wall up to the rim | the ledge path in dark earth (`CRATER_TRENCH`); the stair is not built | walked by keys (route B) |
| 5 | Inner gate (−2.66, −11.06) | in a narrow rock gap | free-standing in an open area | the gap is the original's ground | gate 0.00 m |
| 6 | Mask lane | a narrow cobbled canyon to the mask, the door at its chin | an open area with the two stone tubs | the canyon is the original's ground, cobbled; the tubs stay (they are the original's: (1.78, −1.86), (6.59, −1.44)) | lane walked by keys (routes A and C) |
| 7 | Floor scatter (found) | bare | cacti, a shrub and loose rocks inside the ring | none inside the ring (`craterClear`) | — |
| 8 | East gully (found) | a sand gully from the east plateau down to the floor's NE corner | rock-painted | sand, walkable | walked by keys (route C) |

**Ground**, tests/crater1912.mjs part 1 (floor: x −8…5, z −28…−13 where the original is under 0.8 m; ring: where it is over 3 m, x −13…12, z −34…−2):

| | floor, max error | floor, mean | ring, 90th percentile | ring, mean | rim rays off by > 1.0 m (of 52 off the lanes) |
|---|---|---|---|---|---|
| before (`?crater1912=old`) | 1.71 m | 0.13 m | 1.18 m | 0.46 m | 6 |
| after | 0.00 m | 0.00 m | 0.50 m | 0.12 m | 0 |

Before, the worst errors were the dune cut by the inner gate (x −8…−6, z −12…−11, 2.0–2.8 m low) and the floor's east edge (1.7 m). The rays were 72, every 5° out to 14 m from the floor's middle; 20 cross the rim track or the yacht's lane and are left out. Before, the rim was open (under 2.5 m) at 18 rays against the original's 13; after, at 16, each within 5° of an original gap (the lane to the mask, the gully, the south gate, the ledge path). The paint's rock weight on the ring's west, east and south tops was 0.12, 0.09 and 0 before, and 1, 1 and 1 after.

The floor's 0.00 m is exact because the mesh samples the same original grid at its points.

The ring's worst points after are on its south-west top (x −11…−9, z −32…−29, up to 1.9 m low). There the rim track (`TRACKS[2]`) keeps its 6 m smoothing, so the track still runs.

## Kept for the story

The search covered quests, hooks, look-texts, NPC rounds and tests that use the cemetery's walls, grave rows, hats and stair, `SCHOOL_ROUND` and `SCHOOL_YARD`, `CEMETERY_PATH`, desertpolish1/3/4.js and the text files.

- **The graves' read** (`dl_graves`, "Port Ludo's first families…", English and Hebrew) is the only story piece. It is kept, moved from the old rows to the first tall stone, read from (−6.25, −18.9). The line says the pupils keep the stones, which still holds.
- `dl_graves2` (the School's own graves) was already off under D4.
- The School group's rounds (`SCHOOL_ROUND`, at the mask's tubs): all 11 stops stay free.
- The walls, rows, hats, stair and flagged path carry no line, quest or hook. `CEMETERY_PATH` stays in `crater.js` for `?crater1912=old` and the D4 test.
- No character, line or dialogue was added or removed.

## Tests changed

- `tests/desert-polish1.mjs`, legs 1e/1g, 1k, 2 and 4: the crater is closed now, so the walks back to the square leave by the south gate and the flight. Legs 1e/1g and 2: by default the walk is the original's way in (`R.dp1.route`: the dunes, the flight, the south gate, the floor, the graves' read, the inner gate, the lane, the mask's door) and the perimeter goes round the four stones. With `?crater1912=old` (`C19` false) the old steps and walls are walked as before.
- `tests/stair1812c.mjs`: at least 4 cheek flights by default, since the cemetery's stair is not built; 5 with the switch.
- `tests/desert-break.mjs` part B: by default its steepness check counts sand only, because the original's rock walls are cliffs. The walk goes up the lane from the inner gate's way.
- `tests/desert-polish1-break.mjs` runs with `?crater1912=old`, because its whole pass is over DESERT-POLISH-1's cemetery.
- `tests/desert-break.mjs` part E2: by default the valley's save spot is the lane below the inner gate, (−1.0, −7.0). The old eased bank is the original's rock now.

## Test verdicts (20.12, Automated runtime, SwiftShader)

| suite | verdict |
|---|---|
| `crater1912` | PASS (parts 1–4; parts 1 and 3 again after the last paint and save rule) |
| `desert1812d4`, `desert1812kit` | PASS |
| `desert-polish1` | PASS |
| `desert-polish3`, `desert-polish4` | PASS |
| `stair1812c`, `module-parse`, `chapter4` (61 checks) | PASS |
| `desert-break` | FAIL on 3 checks: C2 (the bazaar's trestles), D (`ih_kesh_house2`'s door) and H (the bazaar's camera with `?desertbreak=old`). The same 3 fail with `?crater1912=old`, so they predate this order. B and E2 pass. |
| `desert-polish1-break` (with `?crater1912=old`) | FAIL on B1 (the old red trees west of the cemetery, which D4 cut) and on a stuck point behind the café at x −31. All of this order's changes are off under the switch, so these predate it; that baseline was not run separately. |

## Old saves

A save standing where the ground now rises too steeply to walk (steeper than `MAX_SLOPE`, 1.1) goes to the nearest level open ground within 8 m (`crater1912SaneSpot`, last in the save chain). A save made since, whose saved floor is this ground's (within 0.2 m), stays where it is. Examples are the old steps' cut and the old dune cut. A save inside the first stone lands at the cemetery's old read spot, (−6.3, −16.2), on the open floor (DESERT-POLISH-1's pass).

## Provisional resemblance score (the crater, human-reviewed rubric)

This is an editorial assessment from the GPU captures beside the study's views of the original (top-down at the same scale, the oblique 40-cemetery-school, ground level at the flight and the mask). It is not a pixel match.

| category | weight | score | reference / capture | gaps | confidence |
|---|---|---|---|---|---|
| geography/topology | 25 | 23 | 42-cemetery-top vs after-top; heights measured | walls are 1 m mesh slopes where the original's are sheer faces | high (measured) |
| landmarks and relationships | 20 | 19 | the kit pieces and the stones at 0.00 m; gates in their gaps | the mask is our own model and stands over its door, not with the door at its chin | high |
| architecture/silhouettes | 20 | 16 | gates, stones, flight | our gate models (kit) are brown arched stone; the original's are grey with iron gates | medium |
| palette/materials | 15 | 9 | rock, sand, cobbles, the ledge path's earth (still warmer brown than the original's mauve-grey) | island-wide: our rock is dark warm grey and our sand saturated orange; the original's are pale grey-white and pale cream. Not changed here (it is the whole island's art direction) | medium |
| vegetation/environment | 10 | 9 | bare floor, red dead trees at the original's spots | — | high |
| inhabited character | 10 | 8 | the School group at the tubs; the graves' read | the original's two small figures on the floor are actors; not added (no new characters) | medium |
| **total** | 100 | **84** | | **palette is the open gap** | provisional |

No critical geographic or landmark failure. Reaching 85 needs the island-wide palette (rock and sand tone), which is outside this order.

## Pictures

In the repo (our game only, JPG q 0.85, GPU High): `captures/crater-1912/`. Each view has a `before-` and an `after-` file: `top` (top-down, 50 m), `40` (oblique, pitch 40°, the study's camera), `41` (the mask lane), `arrive` (the flight and the south gate) and `trench` (the floor and the ledge path). `mask` is the lane from the inner gate. Before is `?crater1912=old`.

The compare sheets with the original stay outside the repo, in the study folder (`review/crater1912/`).

## Files

- `src/game/crater1912.js`: the paint, the scatter and the old-save hooks.
- `src/game/desert1812/craterfine.js`: generated by `tools/lba2-islands.py --desert-fine`.
- `src/game/desert1812/crater.js`: `C19` and the crater's shapes.
- `src/game/desert.js`: origH's fine blend, rockAt, colorFn, splatFn, placeClear and the save chain.
- `src/game/desertpolish1.js`: the stones, kerbs and read; the old cemetery behind `C19`.
- `src/game/desertpolish4.js`: the dune apron is off under `C19`.

Test: `tests/crater1912.mjs`.
