# DESERT-1812 D1: the oasis on the original's south shore

18.12, D1 of `DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d1` (D0's split and the approved kit merged under it). The owner wants Desert Island's places within 1–2 m of LBA2's; the buildings keep our own shapes and palette, and the people go with their place. Everything is on by default; **`?desert1812=old` gives today's island exactly** (`tests/desert1812d0.mjs` holds it to 1 mm, every mesh, collider and ground point).

The original's numbers are the study's (`setup/lba2study/desert/`, objects.csv and the water rows of the ILE, in our frame: R(275°)·original + (−4, −40)). Nothing of the original is in the repo.

## What moved, and its error against the original

| what | before (desert-local) | now | the original | error |
|---|---|---|---|---|
| the pool | a disc r 7.5 at (−40, −15), in Kesh's plain | the original's outline (its water rows, smoothed), 144 m² against 149, the water's middle at (−71.62, 46.18) | water middle (−71.67, 46.24) | **0.08 m** |
| its palms | 9 round the disc, 5 more in a grove on the south shore | the original's three: (−64.32, 44.53), (−74.15, 39.52), (−70.24, 51.22) | trunk (−64.32, 44.53); crowns (−74.21, 39.45), (−70.89, 50.73) | 0.00, 0.10, **0.81 m** (the third 0.8 m out of the water's edge: on the original's spot it stood in the water) |
| torch posts and log (kit `torchGate`) | none | posts at (−66.21, 35.85), (−64.21, 35.85), the pool's north end | (−66.20, 35.77), (−64.21, 35.94) | **0.08, 0.09 m** |
| the granite house S36 (kit `graniteHouse`) | none (our pool stood there) | middle (−45.42, −15.99), its length east–west, floor 1.85 m | middle (−45.42, −15.99), 8.1 × 4.9 m, bottom 1.85 m | **0.00 m** |
| S36's door | — | in the north wall at the east end, (−42.52, −18.94) | door zone (−43.3, −18.9) | **0.78 m** (the kit's door is 2.9 m from the house's middle, the original's 2.1 m) |
| the wind-pump | (−30, −7) on the ridge's foot | **kept** at (−54, 40), on the pool's east bank (the approved ≈(−54, 40)); its tank (−53, 36); its pipe 13.7 m to the pool's east edge (−65.87, 41.44) | the original has **no pump** | — (kept for its story role: chapter 4's gears, chapter 5's pipe) |

- The pool is a mesh of its outline (`oasisd1.js poolGeometry`), its water the old water's material (OLD-WATER 354, the bed baked from the ground); the mud under it is the outline grown by 0.7 m, at most 1.5 cm over the ground, and under the sand where the beach falls away at the south tip (laid on that slope it stood 6 cm over his feet between the terrain's triangles: feet-on-surface). Its collider: 13 circles 0.6 m in from the water's edge (the old disc's rule).
- The original's agaves and cacti round the pool are not placed (no needless objects); the kit's `lanternPost` for the oasis is not placed either: the torch posts are its light.
- S36's door is **shut** ("Locked.", the generic line): there is no room behind it yet (D2 gives it Tarra's house). It is DOORS-613's list (`R.quiet613`), not `R.shutDoors`: the goods and plants seed from that one (dress139world.js, nature142world.js), and a door more there moved them all over the island.
- The kit piece is mirrored for S36 (its door is at its own left end); the original's door is at the east end of the north wall.

## The ground

- **Old pool's place** (r 8 round (−40, −15), north to z −10): the original's ground again, 1.7–2.8 m, blended over 5 m into Kesh's 5 m plain. Measured on a 1 m grid, 134 points: **worst −0.10 m** at (−42, −13) (the test reads it). Under S36's walls its floor, 1.85 m.
- **Old pump's place** (r 4.5 round (−29.5, −8.5)): **worst −0.37 m** at (−33, −6) (the ridge's foot).
- Not restored, on purpose, and said here: house 4's walls and its door's front (kesh.js HOUSES[4], not this order's), Kesh's plaza north to z −6.5 (Sani's pebble stone, his mark), and the plaza's flat west of S36 to its rim (the bowls' pitch at Port Ludo's mark sank 6–9 cm into the restore's edge there: feet-on-surface). The town's ground is D2's. So the old pool's north rim, z −9.5…−6.5, rises from the original's 2.1–2.8 m to the plaza's 5 m: a sand bank, walked up and down by the keys on the School's path and on its west side (not at its east end, x −38, by house 4: steeper there). The plaza itself stays 1.1–1.3 m above the original's terrace until D2.
- **New place**: the ground as it was (the original's within 0.1 m over most of it; at the south-west tip the sea's cut, older than D1, stays 0.5–1.8 m under the original's, unchanged), except under the water, which is cut by at most 0.45 m (the pool's hollow), and the pump's pad, held at 1.2 m (the original 0.5–1.4 m round it; worst +0.59 m at the drive's east side).

## The hooks (everything that read the oasis's places)

All follow the room's anchors; `?desert1812=old` reads the old ones.

- `desert.js`: `R.oasis` (x, z, r 12) with `rimPt(dx, dz, k)`, `sani`, `pour`; `R.oasisEdge` (−66.93, 46.14), facing the water; `R.oasisPipe` (the pipe's end); `R.pump` and its gears, joint, drive (the ball targets); `R.oasisDrink` (−68.79, 35.6); `R.oasisStake` (−61.0, 45.5); the pour stream at the pipe's end.
- `story/steam.js`: the jar's fill on the water's edge toward him (`rimPt`); the pour spot beside the pipe (`O.pour`, 2.06 m from the pipe's end: inside POUR_R 3); the star at `D.oasisEdge`. Its objective text names no place (unchanged).
- `story/dig.js`: Sani's place at the full pool (`O.sani`, the pool's north end).
- `story/desertlife.js`: the drinking place (`D.oasisDrink`).
- `story/wave5.js`: Ilka's first stake "by the oasis" (`D.oasisStake`).
- `storylife.js KESH_LIFE.jars`: Safi's jars on the pool's south-east bank (−69.11, 48.64). The pebble game stays at Sani's mark in the plaza: his round kneels at it.
- `walkrounds.js`: Safi's, Tamu's and Bashir's oasis stops on the pool's banks, each looking at the water.
- `castrounds.js` with `roomlife.js` (`faceAt`): the pump looks (Sani, Tarra, Ilka, Dallan) at `R.pump`, Brosk's look across the water at `R.oasis`.
- `containers.js regionKeep`: the goods, plants and containers keep the old pool's, pump's and path's clearances (so each keeps its place across the island) and keep off the new places besides (`desert.js oasisKeep1812`).
- `desertold.js`: the south shore's grove of 5 palms is not planted (two stood in the new water); each still counts, so every other palm keeps its kind.
- The scatter (rocks, shrubs, cacti) keeps its draws: it tests the old path line, and the new places are cleared after the draws (`oasisClear`).
- The School's path from the plaza now passes east of S36 down the original's lane at x −39.6 (`TRACK4_D1`), instead of through the house.
- `main.js` old saves (`R.saneSpot`, `oasisd1.js`): inside S36 → before its door; on the old pool's ground (10.5 m) → the new pool's edge; in the water → its bank; in the pump, tank or drive → the nearest free spot.

## Tests

Run on the RTX 4060 desktop, `SERVE=1`, this checkout (other agents' runs alongside), after the last change (desert1812d0, desert1812d1, feet-on-surface, desert-polish3, edges168 and life165 again after the two fixes below; puzzles205, chapter5, desert1812t and chapter4 before them: the fixes touch only the mud's sheet and the plaza's flat west of S36). As printed:

- `tests/desert1812d1.mjs` (new): **VERDICT: PASS**, 15 passed, 0 failed. 1 the places against the original (pool 0.08 m, S36 0 m, its door 0.78 m, torch posts, palms, the pump kept, the anchors, the old grounds −0.10 / −0.37 m, Safi's jars and the oasis stops); 2 from the plaza down the lane to S36's front by the keys, E at its door: "Locked."; 3 chapter 5: the star at the oasis's edge, and from the bore (44.2, −18) to it by the keys, the fill's prompt there; 4 an old save at the old pool's middle (−40, −15) loads at the new pool's edge on the sand, clear; 5 `?desert1812=old` as before.
- `tests/desert1812d0.mjs` (adapted, against a reference recorded at the commit under D1 with this test): **VERDICT: PASS**. `old1812`: every mesh, collider, ground point, door, anchor, round point, travel point and quest marker within 1 mm, max delta 0.00e+0 m, world-vertex hashes 0 changed. `now`: the same within 1 mm outside the oasis's places, max delta 0.00e+0 m, 0 hashes changed; listed, not failed: 81 cells of world vertices, 101 colliders, 8 small things and 349 ground points inside the oasis's places, and 14 dressing pieces elsewhere (nature142's rocks and driftwood, dress139's goods: they place by the people's walks, which follow the pool; 14 cells of their meshes).
  - What the adaptation adds: the oasis's zones and keys (D1_ZONES, D1_KEYS); a mesh that moves by itself in two seconds of play (flames, the shuttle, particles, the pump's wheel) is passed over, in the strict compare too (it failed once on their phase alone while another agent's test ran); the renderer's merged copies (drawBatch, shadowBatch, the far lamps) are not counted, their sources are.
- `ONLY=B tests/puzzles205.mjs`: **VERDICT: PASS** (13 PASS lines: the warm fills, the star on the rim by the pipe, the cool fill under the pour 2.06 m from the pipe, the save mid-puzzle, the old line under OFF).
- `tests/chapter5.mjs`: the jar, the warm fill at the old spot, **the jar filled at the oasis**, the shovel, the ruins' door, the hall, the diagram, the trooper: PASS. Then 3 FAIL (the steam valves 1, 3, 4; into the hangar "no exit cond-b"; the glider) and the script stops on a TypeError at line 74. **The same 3 FAIL and the same stop with `?desert1812=old`**: older than D1, not the oasis's.
- `tests/desert1812t.mjs`: **VERDICT: PASS** (12 passed, 0 failed).
- `tests/desert-polish3.mjs`: **VERDICT: PASS** (25 passed, 0 failed).
- `tests/edges168.mjs`: **VERDICT: PASS** (13 passed, 0 failed).
- `ONLY=desert tests/feet-on-surface.mjs`: **VERDICT: PASS** (2 passed, 0 failed), after two fixes: its first run failed on the mud at the pool's south tip (5.8 cm over his feet) and on the bowls' pitch west of S36 (8.8 cm), both D1's, both fixed (see above); with `?desert1812=old` it passed.
- `tests/life165.mjs`: **VERDICT: PASS** (34 passed, 0 failed).
- `tests/chapter4.mjs`: VERDICT: FAIL (25 functional), 36 PASS: the 25 known ones, the foreman's notebook on his desk and everything after it that needs the code (the keypad, the discs, the temple, chapter 5 follows). No new failure: every pump and oasis check passes (Tarra's ask, Sani's ear, the gears, the spray, the joint, "the oasis fills", saves, death, the old saves).
- `tests/module-parse.mjs`: **VERDICT: PASS** (755 files).
- Not run, as asked: stuck-sweep, fps or frame time.

## Pictures

- Ours, before (today's island: the commit under D1, and `?desert1812=old`, the same to 1 mm) and after, RTX 4060, quality High, 1920×1080, a fresh profile, chapter 4 (base-07-dig): `captures/desert-1812/d1/` (`before-*.jpg`, `after-*.jpg`: `play-old-site` from Kesh's plaza looking at the old pool's place, `play-new-site` on the south shore, `top-district`, `top-old-site`, `top-new-site`; the top-downs without the haze).
- The original's views and the comparison sheet are outside the repo: `setup/lba2study/desert/review/d1/` (`d1-compare.jpg`: before, after, original).
