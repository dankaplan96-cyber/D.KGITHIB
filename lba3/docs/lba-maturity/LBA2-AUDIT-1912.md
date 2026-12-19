# LBA2-AUDIT-1912: every LBA2 place in our game, measured in metres against the original

19.12.2026. Measurement only: nothing in the game was changed. The owner has played to chapter 4 and has not seen the places after it that come from LBA2. They asked to check them and measure them precisely against the original. Desert Island has its own audit (`DESERT-1812-AUDIT.md`) and is not repeated here. Citadel Island (chapters 1-4, already seen) is last and short.

Numbers only. Nothing of the original (files, renders, screenshots, extracted tables) is in the repo. The original's tables, maps and the side-by-side sheets are outside it, under `C:\Users\danka\dev\setup\lba2study\<place>\` (study material, never committed). The sheets mark every difference with a short number and are written to be read on a phone.

## 0. The places

| Place | From | Chapters | How it maps into our world | Status |
|---|---|---|---|---|
| Citadel Island | LBA2 CITADEL.ILE | 1-4 (and later visits) | `world.js LAYOUT`: our frame = original + (-76, 16), no turn | measured (last, short) |
| Desert Island | LBA2 DESERT.ILE | 4 | `desert.js DESERT_FIT`: 275 degrees, (-4, -40) | done in DESERT-1812-AUDIT, skipped |
| Otringal | OTRINGAL.ILE | from 5 (the shuttles fly) | region origin (1900, 1800), no turn: ours = original + origin | measured |
| Knartas | KNARTAS.ILE | from 5 | origin (2230, 1800) | measured |
| Mosquibee | MOSQUIBE.ILE | from 5 | origin (2560, 1800) | measured |
| Celebration Island | CELEBRAT.ILE (ground) + CELEBRA2.ILE (the risen figure) | from 5 | origin (2890, 1800) | measured |
| Under Celebration | SOUSCELB.ILE | from 5 | origin (3220, 1800) | measured |
| The Platform | PLATFORM.ILE | from 5 | origin (3880, 1800) | measured |
| The Lift Dock | ASCENCE.ILE | from 5 | origin (4210, 1800) | measured; its decks are our ground |
| The CX Islet, Tralu Rock | ILOTCX.ILE | cut (DECLUTTER) | none | not in the game |
| The Emerald Moon | EMERAUDE.ILE, MOON.ILE | none | none | not wanted by the owner; not in the game |
| The Hamalayi | LBA1 | - | our own build | no longer a target (owner's decision, 26.10); listed only |
| Zeelich's hub city | none | 3+ | our own | new city on purpose; not judged by an LBA2 layout |
| Nectar Orchard, the Old Watch | none | - | our own | wholly ours |
| Interiors with an LBA2 counterpart (houses, shops, the School and so on) | SCENE.HQR interior scenes | by island | rooms behind our doors | **not measured**: only the exterior door spots are compared (section 12) |

The per-island chapter for each Zeelich island is not mapped one by one here (the story files name them in many places); the shuttles open the islands in chapter 5.


## 1. Summary

| Place | WORLD-80 | Objects OK / close / moved / missing (no small decor) | Doors OK / close / moved / missing | Ground median lift, MAE | Study folder |
|---|---|---|---|---|---|
| Otringal | 92.6 | 354 / 63 / 31 / 0 (448) | 6 / 7 / 8 / 2 (23) | +0.0 m, 0.12 m | `lba2study\otringal\` |
| Knartas | 94.7 | 212 / 37 / 14 / 0 (263) | 1 / 3 / 5 / 1 (10) | +0.0 m, 0.16 m | `lba2study\knartas\` |
| Mosquibee | 84.5 | 108 / 25 / 12 / 0 (145) | 1 / 0 / 1 / 1 (3) | +0.0 m, 0.40 m | `lba2study\mosquibee\` |
| Celebration Island | 92.1 | 32 / 2 / 6 / 0 (40) | 1 / 0 / 1 / 0 (2) | +0.0 m, 0.03 m | `lba2study\celebration\` |
| Under Celebration | 91.3 | 43 / 2 / 6 / 0 (51) | 0 / 1 / 0 / 0 (1) | +0.0 m, 0.04 m | `lba2study\undergas\` |
| The Platform | 89.2 | 131 / 22 / 5 / 0 (158) | 4 / 3 / 4 / 0 (11) | +0.0 m, 0.22 m | `lba2study\platform\` |
| The Lift Dock | 37.7 (partial) | 37 / 15 / 1 / 0 (53) | 0 / 0 / 0 / 1 (1) | not comparable (decks) | `lba2study\liftdock\` |
| Citadel Island | 84.9 | 136 / 83 / 51 / 0 (270) | 11 / 6 / 4 / 4 (25) | +1.9 m, 2.13 m | `lba2study\citadel\` |



## 2. Method and evidence

- **The original:** the owner's GOG LBA2 (`*.ILE`, `*.OBL`, `SCENE.HQR`), read by the study tools (`lba2study\tools\isle_tables.py`, same loader as the Desert study). For each place: every OBL object (centre, bottom and top y, size, turn, body id, size class), every exterior door zone with its interior scene, and the ground heights on the original's own grid (1.7122 m). All in the game's frame for that place (section 0). Check: the loader gives the same object counts and island sizes as `assets/lba2/islands`.
- **Ours:** the running game 0.51.0 on the RTX 4060 desktop (Chromium, ANGLE D3D11), High quality, a fresh profile, `?allregions` so every area is built, served from the worktree (`SERVE=1`). Read from the game, not from code:
  - the physics colliders and registered buildings (`worldscore.mjs --dump`, same data as WORLD-80);
  - our doors: story doors, the region's shut doors, and Citadel's house doors;
  - **our top-down picture**: an orthographic render of the real scene from 200 m up, colour and depth. The depth gives the height of our highest surface over any footprint in centimetres.
- **The comparison, per original object, in this order:**
  1. our colliders or buildings stand on its footprint (25 % covered or more): the distance is from its centre to the middle of our pieces there;
  2. else our picture shows something standing there (rising over our ground by at least 40 % of its height, top within half its height of the original's top): counted as drawn, no collider, distance 0;
  3. else the nearest unclaimed piece of ours of a similar size within 30 m, one to one;
  4. else missing.
  OK is within 2 m, close 2-5 m, moved over 5 m. The "top minus original top" column is the picture's top over the footprint (90th percentile) minus the original's top y: it shows height differences that the distance cannot.
- **Doors:** the nearest door of ours to each original door zone; over 15 m counts as no counterpart (ours has no door for that scene).
- **Ground:** ours minus the original on the original's grid points over its land (height above 0.05 m), in 20 m blocks. Twelve-years additions (`worldscore/additions.json`) are flagged.
- **What the counts cannot say:** step 3 is lenient (any similar piece within 30 m counts as "moved", not missing), and pieces with no collider and no clear top in the picture (flowers, floor tiles) show as missing. The bodies are not named (only a size class): a name would need a rendered contact sheet per island. For the Zeelich islands the game is built from the original's decor list itself, so most pieces are exact; the differences listed are where the builders moved, dropped or replaced a piece.

## 3. Reading the sheets

Left: ours. Right: the original at the same scale and the same 10 m grid (heavier line every 50 m, axis numbers in metres). A number is a difference; it is at the original's spot on the right and at our matching piece on the left. Red disc: an original door (right), a blue disc one of our doors (left). Orange number: ours only. Pink: ground height. The legend under the sheet gives each number its size in metres. No story is on the sheets.


## 4. Otringal

Frame: region origin world x 1900, z 1800; our local = world minus that. Sheet: `lba2study\otringal\otringal-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 555 | 355 | 69 | 74 | 57 |
| Objects, no small decor (448) | 354 | 63 | 31 | 0 |
| Doors (23) | 6 | 7 | 8 | 2 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #502 prop 2.8x3.0x3.8 | (-3.0, 76.19) | (7.4, 72.4) | 11.1 | -0.9 |
| 2 | #181 building/large 2.0x4.2x1.8 | (38.97, -52.01) | (57.4, -55.7) | 18.8 | -4.8 |
| 3 | #25 building/large 0.9x5.1x6.8 | (26.97, -59.93) | (16.7, -71.5) | 15.5 | -4.2 |
| 4 | #501 prop 3.0x2.8x3.8 | (2.57, 78.33) | (6.8, 72.3) | 7.4 | -0.9 |
| 5 | #382 prop 2.8x3.0x3.8 | (-47.51, 46.23) | (-44.7, 51.9) | 6.3 | -0.9 |
| 6 | #374 prop 0.9x2.2x2.8 | (-15.84, -24.82) | (-17.5, -13.1) | 11.9 | -0.2 |
| 7 | #510 prop 2.0x0.6x2.4 | (65.89, 36.45) | (36.3, 33.2) | 29.7 | -4.4 |
| 8 | #373 prop 1.9x1.7x0.2 | (-17.23, -24.83) | (-11.3, -30.1) | 7.9 | 0.7 |
| 9 | #320 tall 1.1x1.1x3.6 | (-22.47, 16.69) | (-12.5, 20.3) | 10.6 | -3.6 |
| 10 | #198 tall 1.2x1.2x3.3 | (-48.1, -14.71) | (-55.6, -12.2) | 7.9 | -4.7 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S41 | (58.21, 53.51) | (nearest of ours: story ih_otringal_40_43) | 19.8 |
| S85 | (45.83, 61.0) | (nearest of ours: story ih_otringal_40_43) | 18.3 |
| S81 | (7.28, -50.94) | story ih_otringal_3_m59 | 8.4 |
| S150 | (1.52, -29.24) | door otringal-6--29 | 7.8 |
| S83 | (5.35, 55.22) | door otringal--2-56 | 7.8 |
| S81 | (5.43, -48.5) | story ih_otringal_m1_m53 | 6.7 |
| S154 | (39.81, -52.22) | door otringal-45--52 | 6.1 |
| S83 | (3.42, 53.87) | story ih_otringal_m2_56 | 5.9 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +0.00 m, mean error 0.12 m on a 6.4 m spread. Largest blocks: (30.8, 51.4) -0.9 m; (-51.4, 51.4) -0.7 m; (30.8, 30.8) -0.4 m; (51.4, -51.4) -0.4 m.


- From the sheet (visual, not in the numbers): the coast matches (IoU 1.0). The original's paved avenue network (long straight lanes round a central square) is a different pattern in ours: one plaza with scattered stone.

- West side: the original has a wide pale pier (about 25 x 10 m, x -80...-55, z 10...20) and a wooden pier at z 0. Ours has only a thin dark beam at z 0.

- South-west islet (x -65...-35, z 35...65): the original is one solid islet. Ours is broken rock pieces joined by a rope bridge.

- East platform (x 35...70, z 30...65): the original is a walled courtyard in four quarters, joined by a causeway. Ours is a bare rock plate with a dark rim.

- The 107 small decor pieces (under 0.9 m) are mostly flowers, signs and floor tiles: 43 are 'moved', 57 have no counterpart. They have no colliders, so this is a lower bound for ours.


**Decisions to make** (most important first):

1. Rebuild the wide pale west pier (about 25 x 10 m at x -80...-55, z 10...20)? Add it / Keep our thin beam.
2. Make the south-west islet one solid islet like the original (x -65...-35, z 35...65)? Solid / Keep the broken rock and rope bridge (twelve years later).
3. Give the east platform its walls and four quarters (x 35...70, z 30...65)? Walls and quarters / Walls only / Keep bare.
4. 10 of 23 original door spots are 5...15 m off (2 more have no door of ours within 15 m). Move our doors to the original spots? Move all / Only the ones over 8 m / Keep.
5. Lay the original's paved avenue pattern in the main town? Full pattern / Main avenues only / Keep our plaza.
6. 6 tall posts (3.3...3.8 m) stand 6...11 m from the original's; 2 walls (1.8 and 6.8 m high) 16...19 m off. Put them back? Move / Keep.


## 5. Knartas

Frame: region origin world x 2230, z 1800; our local = world minus that. Sheet: `lba2study\knartas\knartas-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 263 | 212 | 37 | 14 | 0 |
| Objects, no small decor (263) | 212 | 37 | 14 | 0 |
| Doors (10) | 1 | 3 | 5 | 1 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #26 prop 2.7x2.5x2.8 | (-14.13, -27.38) | (-11.3, -20.3) | 7.6 | -1.9 |
| 2 | #89 building/large 10.7x0.7x1.2 | (-22.47, -33.72) | (-27.3, -28.7) | 6.9 | 0.8 |
| 3 | #43 tall 1.4x1.4x4.5 | (-15.62, -43.87) | (-29.8, -38.3) | 15.2 | -4.3 |
| 4 | #199 tall 1.4x1.4x4.5 | (9.1, -14.13) | (18.0, -19.5) | 10.4 | -4.2 |
| 5 | #37 tall 1.4x1.4x4.5 | (-15.62, -14.66) | (-23.8, -15.8) | 8.3 | -4.3 |
| 6 | #253 tall 1.4x1.4x4.5 | (30.18, 8.99) | (25.0, 13.3) | 6.7 | -4.3 |
| 7 | #200 tall 1.4x1.4x4.5 | (14.13, -14.13) | (18.7, -18.3) | 6.2 | -4.3 |
| 8 | #258 tall 1.4x1.4x4.5 | (38.95, 43.23) | (40.7, 37.3) | 6.2 | -4.3 |
| 9 | #42 tall 1.4x1.4x4.5 | (-15.62, -34.35) | (-12.3, -38.3) | 5.2 | -4.3 |
| 10 | #251 prop 2.0x0.8x2.6 | (42.37, 32.56) | (36.4, 41.3) | 10.6 | -1.7 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S144 | (-5.32, -22.27) | (nearest of ours: story ih_knartas_19_m22) | 21.6 |
| S144 | (5.73, -22.2) | story ih_knartas_19_m22 | 10.5 |
| S171 | (8.91, 35.53) | door knartas-9-32 | 7.1 |
| S173 | (31.25, 11.48) | story ih_knartas_22_15 | 6.8 |
| S143 | (34.67, -9.76) | door knartas-33--14 | 5.7 |
| S174 | (24.4, 29.11) | door knartas-28-29 | 5.2 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +0.00 m, mean error 0.16 m on a 1.1 m spread. Largest blocks: (17.1, -44.5) -0.4 m; (37.7, -44.5) -0.3 m; (17.1, 37.7) +0.3 m; (-24, -24) +0.3 m.


**Ours with nothing under it in the original** (registered buildings and big colliders): collider 4.6x5 m at (-39.8, -40.2).


- From the sheet: the coast matches. The original's north-east plateau is a paved metal yard (x 5...45, z -42...-20) with two round tanks and a hall. Ours is natural rock and grass with brown domes there.

- The harbour deck is in the original's place and size. Where the original has an open sea notch with two moored airships, ours has a water basin and one airship.


**Decisions to make** (most important first):

1. The two gatehouse doors (scene 144) are at (-5.3, -22.3) and (5.7, -22.2) in the original; ours are 22 m and 10.5 m away. Move them? Move both / Move the 10.5 m one only / Keep.
2. Lay the paved metal yard with two tanks on the north-east plateau (x 5...45, z -42...-20)? Paved yard / Keep natural grass and domes.
3. 9 tall posts (4.5 m) are 6...15 m from the original's. Move them back? Move all / Keep.
4. Replace our harbour water basin with the original's open sea notch and two moored airships? Original notch / Keep the basin.


## 6. Mosquibee

Frame: region origin world x 2560, z 1800; our local = world minus that. Sheet: `lba2study\mosquibee\mosquibee-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 145 | 108 | 25 | 12 | 0 |
| Objects, no small decor (145) | 108 | 25 | 12 | 0 |
| Doors (3) | 1 | 0 | 1 | 1 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #126 prop 2.0x1.5x2.9 | (26.58, 3.43) | (35.1, 9.8) | 10.6 | -3.7 |
| 2 | #19 prop 3.4x1.2x1.4 | (-18.44, 39.56) | (-24.4, 34.5) | 7.8 | -1.1 |
| 3 | #20 prop 1.5x2.0x2.9 | (-21.09, 39.1) | (-26.5, 36.6) | 6.0 | -3.1 |
| 4 | #123 prop 2.0x1.5x2.9 | (30.54, 33.39) | (36.6, 33.5) | 6.0 | -3.0 |
| 5 | #125 prop 1.5x2.0x2.9 | (25.37, 5.41) | (22.7, 10.5) | 5.8 | -2.3 |
| 6 | #119 prop 1.2x3.4x1.4 | (26.08, 25.39) | (31.5, 22.1) | 6.4 | -1.0 |
| 7 | #21 prop 1.2x1.8x2.2 | (-21.67, 40.38) | (-28.6, 34.5) | 9.1 | -0.5 |
| 8 | #86 prop 2.4x0.8x2.2 | (-26.54, 18.41) | (-33.2, 25.5) | 9.7 | -0.1 |
| 9 | #122 prop 1.8x1.2x2.2 | (27.54, 30.24) | (33.2, 26.1) | 7.0 | -0.8 |
| 10 | #82 prop 1.8x0.5x3.7 | (-24.93, 14.64) | (-19.8, 26.1) | 12.5 | -4.3 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S149 | (-35.53, 25.25) | (nearest of ours: door mosquibee--15-28) | 22.7 |
| S106 | (26.11, 20.12) | door mosquibee-32-26 | 6.8 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +0.00 m, mean error 0.40 m on a 6.1 m spread. Largest blocks: (17.1, 17.1) -1.8 m; (-3.4, 37.7) -1.6 m; (-3.4, 17.1) -1.1 m; (-24, 37.7) -1.0 m.


- From the sheet: the coast matches. The original's east-island north half is a bare brown plateau (x 5...45, z -45...0). Ours is a green meadow with a dome and a hut.

- The west islet's door and its two bridges are in the original's places; the west islet's ground is the largest height gap (below).


**Decisions to make** (most important first):

1. Raise our ground by 1.8 m at (17, 17) and 1.6 m at (-3, 38) to the original's? Raise / Keep.
2. The west islet's door (scene 149) is at (-35.5, 25.3) in the original; ours is 23 m away. Move it? Move / Keep.
3. Make the east island's north half the original's bare brown plateau (x 5...45, z -45...0)? Bare plateau / Keep our meadow (twelve years of growth).
4. 12 props (planks, crates, 1.4...3.7 m) stand 5...12 m off. Put them back? Move / Keep.


## 7. Celebration Island

Frame: region origin world x 2890, z 1800; our local = world minus that. Sheet: `lba2study\celebration\celebration-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 40 | 32 | 2 | 6 | 0 |
| Objects, no small decor (40) | 32 | 2 | 6 | 0 |
| Doors (2) | 1 | 0 | 1 | 0 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #31 prop 2.6x2.7x2.9 | (14.82, 11.36) | (3.5, 5.8) | 12.6 | -0.2 |
| 2 | #28 tall 1.7x2.9x11.3 | (-2.17, 4.99) | (-8.5, 4.1) | 6.4 | 6.7 |
| 3 | #20 prop 2.6x2.7x2.9 | (14.82, 11.36) | (9.6, 4.6) | 8.5 | -0.2 |
| 4 | #38 tall 1.6x0.9x3.6 | (10.21, 13.27) | (-0.4, 10.8) | 10.9 | -0.2 |
| 5 | #22 tall 1.6x0.9x3.6 | (10.21, 13.27) | (3.9, 4.7) | 10.7 | -0.2 |
| 6 | #21 prop 1.6x0.8x2.5 | (18.83, -3.02) | (3.7, -8.6) | 16.1 | -1.5 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S185 | (-1.23, 5.48) | door celebration--9-4 | 10.2 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +0.00 m, mean error 0.03 m on a 3.1 m spread. Largest blocks: (24, 3.4) +0.1 m; (3.4, 3.4) -0.0 m; (-17.1, -17.1) +0.0 m; (3.4, -17.1) +0.0 m.


- From the sheet: the original (CELEBRAT, before the figure rose) has a red pit about 25 m across in the middle-east. Ours keeps that ground with the pit filled and paved (the twelve-years decision in zislands.js). The great figure is placed from CELEBRA2: 14 'risen' objects counted in the 40.


**Decisions to make** (most important first):

1. The original has a 25 m pit; ours is filled and paved for the festival. Keep that? Keep filled / Show a shallow scar of the pit.
2. The 11.3 m tower: ours is 6.4 m from the original's spot and 6.7 m taller. Align it? Move and match height / Keep.
3. The door to scene 185 is 10 m from the original's (-1.2, 5.5). Move it? Move / Keep.


## 8. Under Celebration

Frame: region origin world x 3220, z 1800; our local = world minus that. Sheet: `lba2study\undergas\undergas-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 61 | 53 | 2 | 6 | 0 |
| Objects, no small decor (51) | 43 | 2 | 6 | 0 |
| Doors (1) | 0 | 1 | 0 | 0 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #21 prop 3.7x3.9x3.3 | (20.83, 22.92) | (19.5, 3.1) | 19.8 | -3.3 |
| 2 | #3 prop 3.7x3.9x3.3 | (10.1, -13.61) | (19.5, -3.3) | 13.9 | -3.1 |
| 3 | #22 prop 2.7x3.2x2.7 | (49.32, 28.65) | (37.2, 35.1) | 13.7 | -2.7 |
| 4 | #1 prop 3.2x2.7x2.7 | (17.58, -15.74) | (22.7, -10.8) | 7.1 | -2.2 |
| 5 | #48 prop 1.7x1.7x0.1 | (37.67, 43.66) | (30.4, 32.1) | 13.7 | 0.6 |
| 6 | #20 prop 1.9x1.3x0.3 | (20.53, -30.01) | (10.8, -41.5) | 15.1 | 0.7 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +0.00 m, mean error 0.04 m on a 6.3 m spread. Largest blocks: (17.1, -44.5) -0.3 m; (-3.4, -44.5) -0.2 m; (17.1, -24) -0.1 m; (-44.5, -24) +0.1 m.


**Ours with nothing under it in the original** (registered buildings and big colliders): collider 3.5x2.1 m at (-13, -17.5); collider 3.5x2.1 m at (-30.3, -34.3).


- From the sheet: the original has red lava channels (x 5...45, z -35...45) and a big flat tan area in the north-west (x -55...-10, z -50...-15). Ours has no lava; the paved round plaza (about 35 m, ours only) sits on the tan area, i.e. the old mine's place.


**Decisions to make** (most important first):

1. Add the original's red lava channels (x 5...45, z -35...45)? Add them / Keep the calm rock.
2. Three round 3.7 x 3.9 m props are 14...20 m from the original's spots. Move them back? Move / Keep.
3. Our 35 m paved plaza covers the original's big flat tan area. Keep it there? Keep / Make it smaller.


## 9. The Platform

Frame: region origin world x 3880, z 1800; our local = world minus that. Sheet: `lba2study\platform\platform-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 168 | 138 | 24 | 6 | 0 |
| Objects, no small decor (158) | 131 | 22 | 5 | 0 |
| Doors (11) | 4 | 3 | 4 | 0 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #139 prop 4.1x3.1x3.9 | (39.55, 37.24) | (44.7, 37.2) | 5.1 | -9.0 |
| 2 | #140 prop 0.8x3.1x5.1 | (38.39, 37.24) | (44.7, 37.2) | 6.3 | -5.1 |
| 3 | #0 prop 2.8x0.9x3.0 | (-34.83, -21.83) | (-28.6, -29.5) | 9.9 | -0.7 |
| 4 | #138 prop 0.5x1.5x0.9 | (41.31, 39.55) | (37.8, 26.1) | 13.9 | -9.2 |
| 5 | #137 prop 0.5x1.5x0.9 | (37.77, 39.55) | (32.2, 38.7) | 5.6 | -9.2 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S118 | (-36.04, -22.69) | door platform--24--27 | 14.0 |
| S118 | (-15.2, -19.26) | door platform--24--27 | 13.7 |
| S118 | (-24.88, -40.13) | story ih_platform_m24_m27 | 9.9 |
| S125 | (32.69, 13.8) | door platform-35-15 | 5.5 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +0.00 m, mean error 0.22 m on a 2.2 m spread. Largest blocks: (58.2, 37.7) -1.0 m; (37.7, 17.1) -0.8 m; (17.1, 17.1) -0.8 m; (-24, -44.5) -0.3 m.


**Ours with nothing under it in the original** (registered buildings and big colliders): collider 5.8x3.8 m at (27.6, -9.5); collider 3.2x3.2 m at (27.3, -21.9).


- From the sheet: the walled complex in the north-east and the long road south are in the original's place. Ours lays a green strip where the original has a dark paved road.

- One row has our top 27.8 m above the original's (an 8.7 x 7.5 x 5.8 m object at the east end): a roof or bridge of ours over it; treat as a measurement flag, not a real 28 m error.


**Decisions to make** (most important first):

1. Three doors to scene 118 are 10...14 m from the original's (-15, -19), (-36, -23), (-25, -40). Move them? Move all three / Keep.
2. Raise our ground 0.8...1.0 m in three 20 m areas near (58, 38), (38, 17), (17, 17)? Raise / Keep.
3. Pave the long road south of the walled complex like the original (we have a green strip)? Pave / Keep green.
4. Two ours-only structures stand on that road ((27.6, -9.5) 5.8 x 3.8 m; (27.3, -21.9) 3.2 x 3.2 m). Keep them? Keep (story spots) / Move off the road.


## 10. The Lift Dock

Frame: region origin world x 4210, z 1800; our local = world minus that. Sheet: `lba2study\liftdock\liftdock-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 53 | 37 | 15 | 1 | 0 |
| Objects, no small decor (53) | 37 | 15 | 1 | 0 |
| Doors (1) | 0 | 0 | 0 | 1 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #21 building/large 8.9x1.2x2.7 | (6.74, 16.52) | (3.0, 20.3) | 5.3 | 0.0 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S98 | (-3.85, 6.1) | none | - |


- The decks are our ground (the original's ground is a 0.1 m sliver), so the ground comparison is not meaningful (our decks are 9.1 m above the original's 0.1 m). The decks stand in the original's place; ours has extra decks to the south-west and one maroon hull where the original has two airships.


**Decisions to make** (most important first):

1. The original has a door (scene 98) at (-3.9, 6.1); ours has none. Add one? Add / Keep without.
2. The original has two airships east of the dock; ours has one hull. Add the second? Add / Keep.
3. The south-west decks are ours only. Keep them? Keep / Remove.


## 11. Citadel Island (chapters 1-4, short)

Frame: our frame = original + (-76, 16) = world. Sheet: `lba2study\citadel\citadel-compare.jpg` (not in the repo).

| | OK (2 m) | close (2-5 m) | moved (over 5 m) | missing |
|---|---|---|---|---|
| Objects, all 270 | 136 | 83 | 51 | 0 |
| Objects, no small decor (270) | 136 | 83 | 51 | 0 |
| Doors (25) | 11 | 6 | 4 | 4 |

**The ten biggest object differences** (ranked by size x distance; "off" = our nearest similar piece or the middle of our pieces on its footprint):

| # | Original object (id, kind, size m) | Original at (x, z) | Ours nearest at | Off m | Our top minus original top, m |
|---|---|---|---|---|---|
| 1 | #171 prop 2.7x2.7x3.7 | (-40.69, 21.78) | (-43.2, 30.2) | 8.8 | -2.4 |
| 2 | #16 prop 2.7x2.7x3.7 | (-33.09, -64.9) | (-40.9, -62.0) | 8.3 | -2.4 |
| 3 | #173 prop 2.7x2.7x3.7 | (-35.66, 19.42) | (-28.5, 21.6) | 7.5 | -2.2 |
| 4 | #1 prop 2.7x2.7x3.7 | (-85.84, -61.48) | (-82.2, -66.6) | 6.3 | -1.3 |
| 5 | #101 prop 2.2x2.3x4.6 | (-24.21, -19.53) | (-30.7, -27.4) | 10.2 | -2.0 |
| 6 | #0 prop 2.7x2.7x3.7 | (-91.3, -74.96) | (-86.0, -73.5) | 5.5 | -2.2 |
| 7 | #129 prop 2.3x2.2x4.6 | (-81.56, 39.54) | (-83.5, 47.2) | 7.9 | -3.6 |
| 8 | #20 prop 2.2x2.3x4.6 | (-31.91, -59.76) | (-25.7, -55.4) | 7.6 | -3.4 |
| 9 | #2 prop 2.2x2.3x4.6 | (-89.06, -69.4) | (-83.2, -72.2) | 6.5 | -2.7 |
| 10 | #96 building/large 5.7x0.7x1.8 | (-25.73, -17.75) | (-34.5, -31.3) | 16.2 | 0.0 |


**Doors that are moved or have no counterpart:**

| Original door to scene | Original at (x, z) | Ours | Off m |
|---|---|---|---|
| S26 | (-159.76, 0.06) | (nearest of ours: house wing2) | 68.3 |
| S46 | (-75.57, 72.5) | (nearest of ours: house twinsen) | 29.8 |
| S46 | (-75.57, 72.5) | (nearest of ours: house twinsen) | 29.8 |
| S21 | (-101.2, -67.42) | (nearest of ours: door plateau) | 25.7 |
| S43 | (-75.57, 48.53) | house museum | 11.9 |
| S17 | (-25.09, -31.51) | house stone | 11.4 |
| S2 | (-80.71, -73.03) | door plateau | 10.0 |
| S17 | (-28.46, 27.56) | house pink | 6.8 |


**Ground** (ours minus original, 20 m blocks over the original's land): median +1.88 m, mean error 2.13 m on a 5.1 m spread. Largest blocks: (-52, -42.2) +7.0 m [addition]; (-10.9, -83.3) +5.9 m; (9.6, -62.8) +4.4 m; (-72.6, -42.2) +3.7 m.


**Ours with nothing under it in the original** (registered buildings and big colliders): house shop 7x5.6 m at (-30, 0.5) [Pippa's shop]; house pink 6x5 m at (-28.5, 21.6); collider 7.4x3.2 m at (-123.4, 43); collider 6.1x2.5 m at (-69.4, -63.8) [the project depot]; collider 6.1x2.5 m at (-82.2, -66.6) [the project depot]; collider 3.4x3 m at (-80.7, -80.5); collider 28x28 m at (0, 40) [Citadel Spaceport (deck, footbridge, terminal, tower)]; collider 18x4 m at (-22, 40) [Citadel Spaceport (deck, footbridge, terminal, tower)]; collider 7x12 m at (-10.5, 40) [Citadel Spaceport (deck, footbridge, terminal, tower)]; collider 3x3.6 m at (-11.5, -65) [the Citadel Asylum (LBA1's, placed by us)]; collider 2.6x4.4 m at (-32.6, -41.5).


- Ground: ours is 1.9 m higher than the original over the land (median; MAE 2.1 m on a 5.1 m spread). WORLD-80 recorded a +1.1 m lift. The two worst 20 m blocks are the Whispering Cliffs rock stack at (-52, -42): +7.0 m (a twelve-years addition) and the north-east tip (-11, -83): +5.9 m (not an addition).

- Pippa's shop, the spaceport, the project depot and the asylum are twelve-years additions (additions.json); they are 'ours only' by design.


**Decisions to make** (most important first):

1. Our ground is 1.9 m higher than the original's over the island. Lower the island by about 1 m? Lower 1 m / Keep.
2. 4 original doors have no door of ours within 15 m (S26 at (-160, 0), S21 at (-101, -67), S46 and S43 area). Add them? Add them shut / Keep.


## 12. What could not be measured, and the extras' story roles

- **Interiors.** The rooms behind the doors are not compared (hundreds of scenes; a separate study). Only the exterior door spots are.
- **Body names.** Objects carry a body id and size class, not a name. Naming needs rendered contact sheets for each island (the Desert study did it for 106 bodies).
- **Small decor** (under 0.9 m: flowers, tiles, signs): no colliders, so for ours the match is a lower bound.
- **Chapters per island** (section 0): only "from chapter 5" is stated.
- **Our extras** found by the numbers (registered buildings and big colliders with nothing under them): Citadel's pink house at (-28.5, 21.6) and the unnamed collider at (-123.4, 43.0) and (-80.7, -80.5), (-32.6, -41.5); Knartas (-39.8, -40.2) (a quest giver stands next to it); Under Celebration (-13, -17.5) (an item spot) and (-30.3, -34.3); the Platform (27.6, -9.5) (item spots) and (27.3, -21.9) (a landmark and a shut door). Those with an item, giver or landmark beside them have a story role (read from the game's spots, not from the story text); the others have none found. Everything else ours-only on Citadel is a twelve-years addition (shop, spaceport, depot, asylum).
- **Fps and performance** were not measured, as ordered.
