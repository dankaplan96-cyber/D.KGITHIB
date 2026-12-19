# DESERT-1812 D2: Kesh and Port Ludo on the original's town block

19.12, D2 of `DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d2` (from `local/desert-1812-d1`, add96a20a, the kit merged). The owner wants Desert Island as close to LBA2 as it can be: the town's houses on the original's footprints, their doors on the original's door zones, the paving and the terrace at the original's heights. Our houses keep their own shapes and palette; the textures stay calm (the houses' and the paving's own, no new texture).

Everything is behind `?desert1812=old` (`kesh.js KESH_D2`, `glider.js`'s own copy), which still gives D1's island to 1 mm (`tests/desert1812d0.mjs`, `old1812`). The original's numbers are the study's (`setup/lba2study/desert/`, objects.csv and doors.csv, in our frame: R(275°)·original + (−4, −40)); nothing of the original is in the repo.

## What moved, and its error against the original

Desert-local metres. "Door" is where Twinsen stands to go in (`R.houseDoors` point) and the sill (the wall's face), against the original's door zone (doors.csv).

| what | before (D1) | now | the original | error |
|---|---|---|---|---|
| S39, the keyhole house (house 0, Brosk's) | (−60, −8) | body (−62.75, −6.45), its door in the west wall facing the beach | keyhole house (20) (−62.8, −6.5); door S39 (−63.98, −7.65) | body **0.04 m**; door **0.52 m**, sill 0.38 m |
| building 27, Lumi's weaving room (house 1) | (−64, 10) | (−59.67, −6.2), open-sided, on the lane at 2.8 m | (−59.7, −6.2) | **0.03 m** |
| S36, Tarra's house (house 2) | her old house at (−50, 16); S36 (D1's kit house) shut | S36 is her house: its door is hers (`kesh-house2`), D1's quiet `kesh-s36` gone | door S36 (−43.26, −18.94) | door **0.84 m**, sill 0.89 m (the kit's door is 2.9 m from the house's middle, the original's 2.1 m) |
| S35, the flat-roofed house (house 4, Hesk's lodging) | (−54, −18) | (−58.2, −17.62), floor 1.85 m, door in the north wall | flat house (21) (−58.2, −17.6); door S35 (−58.07, −21.1) | body **0 m**; door **0.37 m**, sill 0.53 m |
| S38, Baldino's domed house | (−50.8, −5.55) | (−47.81, −4.02) on the 3.8 m terrace, door east; the gold ribbed dome moved onto it (the original's dome house) | domed house (19) (−47.8, −4.6); door S38 (−44.53, −4.02) | body **0.58 m**; door **0.72 m**, sill 0.13 m |
| house 3, Safi's family (the water carriers) | (−36, 15) | (−49.2, 43.8), the oasis pool's east bank (decision 3) | — (ours; the audit's ≈ (−51, 45)) | 2.2 m from the audit's spot, clear of the pool, the pump and the path |
| the fountain (and its hatch) | (−78.6, −1.3) | (−49.05, −28.47) | (−49.1, −28.5) | **0.00 m** |
| the café (AWNING-1812 with it) | x −82.6…−78.9 | x −67.5…−63.8, z −6.2…−3.4, on the beach before S39 | tables (29) (−65.3, −2.8), (−65.9, −5.7) | its terrace **0.33 m** from the original's table |
| the bazaar stall | beside the café | (−51.1, −34.0), alone, south of the fountain (a screen closes its west end) | — (ours) | — |
| Port Ludo's square, the bowls pitch, Gleb, Anatole, Carlo | (−56.5, −12.8) | (−59.5, −36.2): the original's sand court in the paving (x −62.5…−56.4, z −42.8…−29.7) | sand court ≈ (−59.5, −36) | ≈ 0.2 m |
| the cool room (`keshlife.js` COOL, ours) | (−70, −6) | (−73.5, −9.5) on the beach, floor 0.35 m | — (the audit's spot) | — |
| the wash line | x −60.4 (inside the flat house) | x −63 | — | — |
| the arch and kerb (KESH sign) | x −74.5 | x −60.5, over the ramp up from the beach | — | — |
| the glider field | (−60, −36), inside the block | (−83, 25), the west beach at 0.35 m (the plane, board, sock and the landing with it) | — (the audit's ≈ (−86, 26), free sand) | 3.2 m from the audit's spot (its sand: the original's beach) |
| the people's marks | round the old plaza | Tarra (−44.6, −21.3) before her door; the kid (−47, 2.6) and Sani's pebble stone (−48.6, −0.25) north of Baldino's house; the trader on Baldino's terrace; Lumi at her loom (−56.6, −3.6); Safi's, Tamu's and Bashir's town stops after the cool room, the fountain and the loom | — | — |

Checked by eye (chapter 4, `base-07-dig`): no one overlaps a collider; the nearest anyone stands to a door is the trader in his stall 2.0 m from Baldino's, then Tarra 2.9 m from hers; each faces the thing they work at (the loom, the café counter, the stall, the pitch).

## The ground

- **Paving** (KESH_PAVED, x −64.5…−39, z −46…−15): the original's ground, 1.71–1.85 m on the test's samples (the original 1.85).
- **Baldino's terrace**: 3.79–4.04 m (the original 3.84).
- **The lane** under the terrace (S39, building 27): 2.8 m; the **beach** before the café: 0.3–0.4 m.
- The old round plaza and its flat are gone (`KESH_KEEP` null, the VILLAGE flat only under `?desert1812=old`): the original's rock ridge at z 6–14 is back. The VILLAGE disc itself is kept for the scatter's draws and the ground flood's seed, so every rock and shrub elsewhere keeps its place.
- **Joins**, all walkable (under MAX_SLOPE 1.1, STEP_UP 0.55): beach → quay street at x −64, z −14…−20 (about 0.35 m/m); beach → lane, the ramp under the arch along z 0 (0.8 → 2.6 m); lane → terrace, 0.5 m/m; terrace → paving at x −48, z −8…−14 (about 0.45 m/m); the pier road 1.9–2.8 m down to the beach at x −74. The plaza meets Port Ludo's court and the School's path at the paving's north edge. D1's stall at x −38 is gone with the old ground (the oasis walk passes there clear).
- Splat: earth (dirt) on the original's brown beds south of the paving (KESH_EARTH), the sand court left bare.

## The hooks (everything that read the town's places)

All follow `kesh.js`'s anchors; `?desert1812=old` reads the old ones.

- `desert.js`: `R.plaza`, `R.portLudo`, `R.cafe`, `R.houseDoors` (S36's from the kit's `doorFace`/`door` spots, `oasisd1.js s36DoorSpots`), `R.shutDoors` (`kesh-house0…4`, `kesh-baldino`: the dress and plants seed from them), `R.baldino`, `R.npcSpots`, `R.kesh` (wash, kerb, street, hatch); `placeClear` keeps the scatter off the block and house 3 (`keshClearD2`); the houses take a floor height, a door offset along the front and their own window list (`hd.y`, `hd.du`, `hd.win`).
- **`R.plaza` is now desert-local (−49.6, −24.4)** (world x 3350.4, z −24.4): between the fountain and S36 (commit 1 had (−48.6, −24.4); commit 2 set it 1 m west, so the chapter 5 ring stays 1.5 m off the street lamp at (−49.81, −21.02) and 1.7 m off the fountain). Its readers: `story/steam.js:64` (the chapter 5 ring round it, r 3.2: every point clear of the fountain), `story/steam.js:88` (the entry spot), `story/epilogue.js:72` (Ilka and Dallan), `castrounds.js` (Ilka's and Dallan's chapter 5 marks), `mapdraw.js` (the map's Kesh label). None edited.
- `desertpolish1.js`: the café and the bazaar at their own floor height; the bazaar alone; the square's openings from the fountain (`R.dp1.square`).
- `desertpolish4.js`, `keshlife.js`, `castrounds.js`: follow KERB, STREET, HATCH, WASH, BALDINO, COOL, LUMI, SAIL and the marks (no edit).
- `storylife.js`: KESH_LIFE.pebbles at PEBBLES.
- `walkrounds.js`: Safi's, Tamu's and Bashir's town stops (the cool room, the fountain, the loom).
- `glider.js` → `travel.js`: the glider's field and its landing (DES.glider); **`travel.js` not edited** (D5's).
- **Old saves** (`main.js` → `R.saneSpot`): a save whose floor is not the ground under it (`hero.floor` more than 0.5 m off) inside an old house's footprint loads before that house's new door; on the old plaza (19 + 3 m round (−50, 2), outside the old pool's 10.5 m) loads on the new plaza. D1's old-pool rule keeps a save that stands on the new town's ground (`oasisd1.js`, the floor check).
- Not moved (D5's): the ferry, the dock and the pier.

## Tests

Run on the RTX 4060 desktop, `SERVE=1`, this checkout (other agents' runs alongside), on the commit's tree. Verdicts as printed:

- `tests/desert1812d2.mjs` (new): parts 1–4 **VERDICT: PASS**, 16 passed. With part 5 added: VERDICT: FAIL, 19 passed, 1 failed (its hatch check read `R.dp4.hatch`, which is the hatch's state, not its place, and wanted the dry spell the save is past); the check fixed, `ONLY=5` (parts 1 and 5): **VERDICT: PASS**, 12 passed. 1 the doors, the fountain, the bodies, the café, the paving and the terrace (numbers above); 2 by the keys: the oasis's bank → the plaza → Port Ludo → the School's path → back across the plaza, down the quay street and onto the pier (8.6 m from the ferry's landing), each leg arrived and clear; 3 the two old saves (the old plaza → the new plaza, 0 m; inside Tarra's old house → before S36's door, 0.87 m); 4 `?desert1812=old` as before; 5 the hatch by the fountain, the café's owner and the trader behind their counters, the letter box, the kerb under the arch, the washing line off S35.
- `tests/desert1812d1.mjs` (adapted: S36 is Tarra's door under D2, he walks through it into her room `ih_kesh_house2`; `KD2=0` for D1's checks): **VERDICT: PASS**, 15 passed.
- `tests/desert1812d0.mjs` (adapted: the town's zones and keys, D2_ZONES and D2_KEYS; a door, read, giver or round point that stood or stands there; the physics' own slot fills listed, one camera-only fill at (37, −115) appears with the town's colliders' new order), against the reference recorded at add96a20a: **VERDICT: PASS**. `old1812`: every mesh, collider, ground point, door, anchor, round point, travel point and marker within 1 mm (max delta 0).
- `tests/desert-polish3.mjs`: **VERDICT: PASS** (25 passed), after one change: its shrub bar is 90 under D2 (the houses and paving on the block take the shrubs that stood there: 98 kept of 131; 100 with `KD2=0`).
- `ONLY=desert tests/feet-on-surface.mjs`: **VERDICT: PASS** (2 passed), after one fix: S39 and building 27 stand back to back, their roofs 0.2 m apart and out of reach; the test set him on them and he stood at the parapet's height over the drawn roof. Their bodies are not stood on now (`noRoof`).
- `tests/desert-polish4.mjs`: **VERDICT: PASS** (24 passed). Its places are the square's before D2, so it runs on `?desert1812=old` now (`KD2=1` for D2's island); D2's places of its pieces are desert1812d2's part 5.
- `tests/desert-life.mjs`: **VERDICT: PASS** (30 passed), after one fix: its pole check took the room's origin from `R.plaza` − (−50, 2); it reads the room's origin now.
- `tests/desert1812t.mjs` **PASS** (12), `tests/edges168.mjs` **PASS** (13), `tests/life165.mjs` **PASS** (34), `tests/park170.mjs` **PASS** (13), `ONLY=B tests/puzzles205.mjs` **PASS** (13), `tests/desert-polish1.mjs` **PASS** (21), `tests/places164-desert.mjs` **PASS** (4), `tests/module-parse.mjs` **PASS**.
- `tests/vehicles2-191.mjs`: VERDICT: FAIL (1): B2, the boat line's ride adds `c17_flare` (chapter 17's flare, story/ch17entry.js). The same FAIL on `?desert1812=old`: not D2's.
- `tests/chapter4.mjs`: VERDICT: FAIL (25 functional), 36 PASS: the 25 known ones (the foreman's notebook on his desk and everything after it). Nothing new.
- `tests/chapter5.mjs`: the jar, the warm fill, the oasis fill, the shovel, the ruins' door, the hall, the diagram, the trooper: PASS; then the 3 known FAIL (the valves, the hangar, the glider) and the TypeError at its line 74. Nothing new.
- Not run, as asked: stuck-sweep, fps or frame time.

## Lamps, lattice and the wire (commit 2)

The kit's pieces (`assets/poly/desert1812kit.json`, DESERT-1812-KIT) on the original's spots, `src/game/desert1812/keshd2.js` from `KESH_LIGHTS` in `kesh.js` (null with `?desert1812=old`), built in `desert.js` next to `buildOasisD1`. Each piece is set on the ground under it where that is lower than the original's bottom; colliders as in oasisd1 (feet, posts, panels, racks).

- `streetLampDouble` ×2 at (−49.81, −21.02) and (−42.99, −41.26), bottom 1.85.
- `doorLantern` ×3: S35 and S36 on the plaza, S39 by the quay street (beside each door, clear of the awnings and the windows). Not on every door.
- `lanternPost` ×9: the plaza's corners (−63.2, −23.2), (−63.0, −44.0), (−39.6, −22.8), (−40.2, −44.2); the oasis's edge (−65.4, 47.6); the pier's head (−89.0, 7.4); where the paths leave the village (−63.6, 2.9), (−43.4, −46.9), (−43.4, 5.6).
- `wireRun` ×3 at (−40.69, 20.81) and (−45.07, 31.60) along z, (−23.82, 34.32) along x; `warnSign` ×2 at (−44.62, 26.48) and (−18.77, 25.63).
- `latticePanel` ×12: the south edge (−50.84, −0.63) … (−51.42, 5.94) along z at 3.84; the north edge (−32.24, −43.56) … (−50.52, −46.43) at 1.85; `latticePillar` at (−32.12, −44.82); `dryingRack` at (−52.14, −30.03) and (−41.39, −49.72).
- 16 lamps; each lamp's glass is the kit's own lamp material (`userData.lamp315`), which `lightlamps.js` takes as a bulb: out by day, lit at night (the night picture).
- All four key walks stay clear of them (`desert1812d2` part 2; one waypoint moved 2.5 m round the street lamp).
- Tests after commit 2 (as printed): `desert1812d2` **VERDICT: PASS**, 22 passed (parts 1–6; part 6: the pieces' counts, and each of the 16 lamps has its lamp315 glass at its lamp spot, taken by lightlamps as a bulb); `desert1812d0` **PASS** (9); `ONLY=desert feet-on-surface` **PASS** (2); `desert-life` **PASS** (30); `desert-polish1` **PASS** (21); `desert1812t` **PASS** (12); `edges168` **PASS** (13); `desert1812d1` **PASS** (15); `module-parse` **PASS**.

## Pictures

- Before (D1's island, add96a20a's files over this checkout) and after, RTX 4060, quality High, 1920×1080, a fresh profile, chapter 4 (base-07-dig), the play camera: `captures/desert-1812/d2/` (`before-*.jpg`, `after-*.jpg`: plaza, portludo, fountain, cafe, s36, glider, top-district, night-lamps; plaza, fountain and night-lamps retaken after commit 2's lamps).
- The original's views and the comparison sheet are outside the repo: `setup/lba2study/desert/review/d2/` (`d2-compare.jpg`: before, after, original).
