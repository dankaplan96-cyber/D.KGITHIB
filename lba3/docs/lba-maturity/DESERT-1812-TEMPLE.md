# DESERT-1812 b: the Temple of Bù entrance as a hero piece (design sheet)

Status, 18.12: **the owner approved the sheet ("כן"), and the entrance is placed in the game**, on by default, `?desert1812=old` for the island as before. See "Placed" at the end. The sections up to it are the sheet's, as approved.

- Sheet: `captures/desert-1812/temple-sheet.jpg`. It was made with the game's renderer on the RTX 4060, at quality High, from a chapter-4 save. A test-only hook mocked the piece at the site below; the hook is not shipped.
- Piece: `assets/poly/desert1812.json`, built by `tools/blender/desert1812_poly.py`. It goes through the `tools/blender-bridge` script op: kit122 export, kit153 Cycles AO bake with OptiX.

## The design (our own, in Desert Island's language)

Today's park front is a 6.4 m stone box with white pillars, a sun disc and a red band, sunk in a mound. The new entrance is a temple front set into the hill at the park's head:

- **A forecourt** of 22 × 6.8 m. It is paved in pale flags with a peach strip on the axis, with kerbs and a skirt. The park's path arrives into it.
- **A wide stair of 12 steps** (0.20 m rise, 0.42 m tread, 10 m wide) up to a terrace 2.5 m high. The stair has two cheeks with domed newels. Each newel carries a small shelf for Odo's lamp and things.
- **Two battered pylons** stand either side, 13.6 m high. Each has a sunk panel with a carved sun, a red band and a pale string course, and a teal-trimmed dome cap.
- **A portico of four tall 8-sided columns** (8.6 m), each with a red band, a teal capital and an abacus. They carry an architrave, a red frieze with pale blocks, and a cornice. A stepped crest with the central dome sits on top.
- **A deep portal** of three stepped orders. Above it are a carved lintel with five rosettes and a teal fillet, and a bronze 12-ray sun. The way in is a dark 3 m × 4.2 m opening.
- **Two obelisks** of 8.6 m flank the forecourt. Each has a teal pyramidion, a red band and a carved sun.
- **The stone is calm**: large coursed blocks (1.9 × 0.95 m on the walls, 1.0 m courses on the pylons). The tone varies per stone by about ±2.5 %, with soft baked AO. There is no small brick pattern and no flat blank colour (per calm-textures, 18.12).
- **Palette**: sand #e8d8bb / #efe3c9, peach #f4caa9 / #eab898, pale #f7f0e2, red band #bd5844, teal #3f7e8a / #4f8f98, bronze sun #c09452.
- **Size**: 22 m wide, about 15.9 m to the dome tips, 12.5 m deep into the hill. The domes and pylons show over the dunes from the oasis edge in the village (sheet, row 2, right).

Kit rules:

- under 4,000 triangles;
- the four shared materials (stone, plus metal for the sun) with vertex colours and soft AO;
- box colliders only;
- no new lights or passes;
- nothing taken from LBA1/LBA2.

| piece | triangles | colliders | spots |
|---|---:|---:|---|
| buTemple | 3,220 | 33 | door, out, sign, guide, broom, obeliskW, obeliskE, camera, shelfW, shelfE |
| buForecourt | 106 | 5 | path |
| buObelisk ×2 | 110 ×2 | 2 ×2 | top |
| **the whole entrance** | **3,546** (limit 4,000) | 42 | |

- Bounds in metres from the stair's foot on the axis, where +z is the front: the temple spans x ±11.0, y −1.5 … 15.9 and z −12.5 … 1.8; the forecourt spans z −4.6 … 6.8.
- Stair and terrace colliders carry `tread`; walls and columns carry `noStand`.
- In the mock the hero stood on the forecourt at y 0.6 and on the terrace at y 2.95.

## Where the original has the temple's way in

Evidence comes from `tools/worldscore/ref/desert.json` mapped with `desert.js DESERT_FIT` (275°, −4, −40):

- The original's door from Temple-Park (scene 67) into the temple (scene 10) is at our **(49.70, −83.84)**. That is exactly today's `PARK_DOOR`.
- Body 79, 2.6 × 1.3 m at a height of 2.6 m, sits over the door at (49.2, −84.0). It reads as its lintel.
- The ground rises 3–8 m south of z −83. That is the temple's mass, with the door in its north face.
- The door lies on the axis of the well (body 75 at (49.6, −67.5); the well-shaft door is at (49.7, −67.5)). A body stands between them on the same axis at (49.5, −74.4).
- The park's fences run x 44–46 on the west and x 62–65 on the east. The gate pillars stand at (51.4, −54.5) and (55.7, −54.1).
- So the original's way in is **the head of the park, opposite its gate, on its long axis**, not a side corner.
- The top view in the other agent's study folder (`setup/lba2study/desert/_probe/park_top.png`, outside the repo) agrees: the walled park, its gate at one end, the temple's door at the far end against the rock mass.
- That agent's full "Temple of Bù entrance in the original" section had not been delivered when this sheet was made.
- **Confidence: high** that this is the door zone and that it faces down the park.

Why today's front reads as "stuck in a corner", although it stands on the right spot:

- it is small;
- it hides in a mound on the hill's east shoulder;
- our corral and well sit off the gate's axis, so nothing leads the eye to it.

## The proposed site

The new entrance is the **park's centrepiece at its head**:

- its axis is the gate's axis, **x 53.5** (desert-local; world x + 3400);
- the stair's foot is on the original door's line, **z −83.8**;
- the forecourt runs z −83.8 … −77, so the park's path from the gate (z −54.3) and the well arrives straight into it;
- the stair and terrace rise south into the hill;
- the portal is at z −93.4;
- the east pylon stands at the shore's dune.

The original door's x (49.7) falls inside the 10 m stair.

Option for the owner: x 49.7 exactly, the original's own axis. The whole front then moves 3.8 m west into the hill shoulder, and it no longer lines up with our gate.

### Hooks and spots: today → proposed (desert-local x, z; nothing moved yet)

| hook | where it lives | today | proposed |
|---|---|---|---|
| the temple door (teleport to `buhall`, `spotOf('park')`) | `temple161plan.js PARK_DOOR`, `story/bu70.js doors()` | (49.7, −83.8) r 1.0, ground | (53.5, −93.4) r 1.0, on the terrace y ≈ 3.0 (spot `door`) |
| leaving the hall (`exitTo('bu161-park')`) | `story/bu70.js` | (49.7, −82.0) a 0 | (53.5, −89.7) a 0, on the terrace (spot `out`) |
| the grille until chapter 4 (`setParkOpen`) | `bu70.js` ROOMS161 | across today's doorway | across the new portal's opening (same hook, new mesh and collider) |
| the board "TEMPLE OF BÙ ▼ THE OLD WAY DOWN" | `bu70.js` | (47.1, −81.2) | (45.4, −82.0) a 0.25 (spot `sign`) |
| guide / Odo outdoors | none today (Odo is indoors at his ticket window) | none | (60.9, −81.4) a −0.35 (spot `guide`); the tours board at the BU-70 ridge front (31.1, 54.8) stays |
| the camera volume | `camVol` on today's body | today's body | the temple's walls, pylons and columns (spot `camera`) |
| Odo's corner: lamp niche | `park170.js NICHE` | (51.42, −84.47) | on a stair newel shelf (spot `shelfW` or `shelfE`) |
| Odo's corner: broom | `park170.js` | by today's front | spot `broom` beside the stair |
| Odo's corner: swept flags and the sand ramp (`p170Ground`, APRON) | `park170.js` | x 48.6–50.8, z −83.1 … −77.6 | retired; the forecourt is the swept floor |
| the 12 stepping stones | `bu70.js` | z −82.8 … −73.7 on x 49.7 | retired, or relaid along the axis x 53.5 from the well to the forecourt |
| the well and rope (`bu_well` door, `dp3.wellDoor`) | `desertpolish3.js PARK_WELL` | (52.4, −66.6); door (52.4, −65.4) r 0.6 | stays (option: 1.1 m east onto the axis) |
| Odo's bed by the well | `park170.js BED` | (52.7, −69.45) | stays |
| the kiosk and the gate | `desertpolish3.js` | (49.0, −50.2); gate x 51.4–55.7, z −54.3 | stay |
| TEMPLE-163 / LIFE-165 hooks | `temple163*.js`, `story/temple163*.js`, `life165data.js` | all inside the temple rooms | unchanged (none is outdoors) |
| the BU-70 ridge front by the dig (`BUT_DOOR`, `bu_tours`, `bu_plate`) | `bu70.js` | (35, 55.3) and others | unchanged (a different way in) |

### What has to move or be cleared to place it

These are the boxes the mock cleared (desert-local x0–x1, z0–z1):

- x 42–65, z −101 … −76, the footprint;
- x 47.6–52, z −76 … −73;
- x 44–49, z −78 … −74.5;
- x 56–65, z −78 … −72.5.

In them:

- today's ROOMS161 front with its mound, crest, pillars, lanterns, grille, threshold and board;
- park170's swept flags and stepping stones;
- the palms at about (47, −76), (56, −80.6) and (60.2, −82.9);
- a brown crate stack at about (60, −76);
- six boulder instances on the hill (lodBatch);
- the north ends of the corral fences.

From the gate, the corral's tall water tank at about (50.5, −66.5) stands in front of the stair's west half. Moving it about 2 m west would open the view (optional).

### Ground work (heightFn, when placed)

- The forecourt and its bays are level at the park's sand, y ≈ 0.5 (the median under the footprint).
- The sand within 3 m in front of the forecourt is blended up to its edge. Without that, it stands on the dune like a stage, with a 0.5 m drop.
- Under the terrace and the portal floor, the hill is cut down to y ≈ 2.95 for |x − 53.5| < 8.2 and z −88.5 … −95.8. The doorway is cut to z −98.8, 2.6 m either side of the axis.
- Today's colliders in the footprint go: 23 of them in the mock. The piece's 42 boxes come in.

### Notes from the play camera

- The play camera sits about 6.6 m up and 9.5 m back. From the gate and the forecourt it frames the stair, the newels, the obelisks and the lower portico, which reads well (sheet, row 2).
- The full height (pylons and domes) shows from further off: from the village and from the approach over the dunes.
- Inside the park, the obelisks and the stair do the framing.

## Not done (waits for the owner's OK)

- Placing it in the world (desert.js and bu70.js).
- Moving the hooks in the table.
- The heightFn levels.
- Retiring park170's front pieces.
- The new grille.
- A short walk test: gate → well → forecourt → stair → door → hall → back out.

## Placed (owner approved, 18.12)

The owner saw the sheet and said "כן". The entrance now stands in the game at the sheet's site. It is **on by default**, and **`?desert1812=old` gives the island exactly as before** (today's corner front, its grille, board and stepping stones, Odo's corner at it, the hill uncut).

### Code

- `src/game/desert1812plan.js` (new, imports only the kit reader, so it causes no import cycle) holds:
  - the switch `D1812`, the kit and its key (fetched with the desert by `props613.js kitsFor613`);
  - `SITE` (53.5, −83.8, sand 0.5), `TERRACE_Y` 3.0, and `DOOR1812` (53.5, −93.4, r 1.0);
  - the clear boxes `CLEAR1812`;
  - `d1812Clear` (desert.js `placeClear`: no rocks, scree, shrubs or cacti in the boxes);
  - `d1812Ground` (desert.js `heightFn`, last).
- `src/game/desert1812.js` (new) is called by `desert.js` just before the island's batch is merged. It:
  - removes the batch parts and colliders whose centres stand in the boxes;
  - lays the kit's pieces and their colliders (the 12-step flight as `stair` bricks, as the island's other stairs, each running 12 cm under the next);
  - adds the camera volumes, the way-in's floor, the grille, the board and its read;
  - places Odo's lamp, offering and broom;
  - fills `R.bu70.park/parkY/setParkOpen/parkReads`, `R.park170.lamp/door`, and `R.d1812`;
  - chains its own `R.saneSpot`.
- One- or two-line edits elsewhere, each behind the switch:
  - `desert.js` (imports, `placeClear`, `heightFn`, the build call);
  - `bu70.js` (the old front not built);
  - `park170.js` (its ramp off);
  - `temple161plan.js` (`PARK_DOOR`);
  - `props613.js` (the kit fetched with the desert);

### Hooks: where they are now (desert-local)

| hook | `?desert1812=old` | now |
|---|---|---|
| the park's door into `buhall` (`PARK_DOOR`, `story/bu70.js doors()`) | (49.7, −83.8) r 1.0 | (53.5, −93.4) r 1.0, in the portal, reached from the terrace (y 3.0) |
| leaving the hall (`exitTo('bu161-park')`: the door + 1.8 m) | (49.7, −82.0) | (53.5, −91.6) a 0, on the terrace before the portal |
| the grille until the dig (`setParkOpen`, `R.d1812.grille`, `gcol`) | across the old doorway | across the portal's opening at z −92.6, 3 × 4.2 m, collider on while shut |
| the board "TEMPLE OF BÙ ▼ THE OLD WAY DOWN", read `bu_parkgate` | board (47.1, −81.2) | board (45.4, −82.0) a 0.25 on the forecourt; read 1.2 m before it (45.7, −80.8) |
| Odo's outdoor spot | none | `R.d1812.guide` (60.9, −81.4) a −0.35, on the forecourt's flags (no one is placed there yet) |
| camera volumes | the old body | the temple's walls, pylons, columns and entablature (noStand boxes 4 m and taller) |
| Odo's lamp (`R.park170.lamp`, its flame and glow) | the niche in the old front (51.42, −84.47) | on the east newel's shelf (59.1, −82.07), 1.06 m up; the offering on the flags below |
| his broom | the old west jamb | on the terrace against the portal's west jamb (51.65, −92.1) |
| the swept flags, the sand ramp (`p170Ground`) | before the old front | retired (the forecourt is the swept floor) |
| the 12 stepping stones | z −82.8 … −73.7 on x 49.7 | retired: the park's east side leads to the forecourt, and the stair is the way up |
| the well and rope, the bed, the kiosk, the gate | | unchanged |
| TEMPLE-163 / LIFE-165 | | all indoors: unchanged |

### Cleared

- From the island's batch, 42 parts:
  - the corral fences' ends (west x 45.0–45.6, z −73.3 … −79.8; east x 62.2–63.1, z −75.1 … −84.9);
  - the crate stack on posts at (60, −75.2);
  - the palms at (56.1, −80.9), (60.4, −82.9) and (46.4, −73.6);
  - the two dry shrubs.
- 11 colliders of those.
- The boulders and scree on the hill in the footprint: never placed.
- The water tank on posts stays at (49.4, −65.0). Moved 2 m west it blocked the way into the well's pen (desert-polish3 3c stuck at (46.8, −63.3)), so that move was dropped. From the gate it hides part of the stair's west half.

### Ground

- The forecourt, the bays beside the stair and the ground inside the pylons are level at 0.52 (the flags' top is 0.60).
- The sand round the forecourt is eased to that level over 3.5 m.
- Under the flight there is a ramp 8–18 cm under each tread's nose.
- Under the terrace the hill is cut to 2.92, and to 2.92 in the way in to the dark (the terrace's top is 3.0).
- The way in has its own floor of shaded flags from the wall's face to the dark, a tread at 3.0, so no cut sand shows in the doorway.

### Old saves

A save standing inside the new stone (a pylon, the portal's walls, a column, a cheek) is put on the nearest free spot of the terrace (if it was behind the stair's top) or of the forecourt's front (`R.d1812.saneSpot`, first in `R.saneSpot`'s chain; then `main.js unwedge` as for every load). A save on the old front's spots loads where it was, on the stone of the stair.

### Against the original's layout (the LBA2 study, outside the repo)

- The gate is at the original's spot: the totem poles at (51.4 / 55.7, −54.3), axis x ≈ 53.5. The entrance stands on that axis.
- The temple door: the original's cave mouth at (49.7, −83.9) faces down the park. The new stair's foot is on that line, and its 10 m width takes in x 49.7.
- **Off by more than 2 m, not moved in this branch:**
  - the well: ours (52.4, −66.6), the original's (49.6, −67.5), 2.9 m;
  - the kiosk: ours (49.0, −50.2), the original's (48, −42.8), 7.5 m.
  Moving the well means moving its `bu_well` door, its rope and Odo's bed. Moving the kiosk means moving its queue and read. Both are for a later order.
- The original walls its park with white balustrades (body 78); ours are post-and-rail fences on the same lines.

### Tests (short, the RTX 4060 desktop, 18.12)

- PASS:
  - module-parse;
  - `tests/desert1812t.mjs` (new): the switch both ways; the walk by keys from the gate up the stair into the door and back out; Odo's spots; the grille shut before the dig and open after; four old saves inside the new stone moved clear;
  - park170 (pinned to `?desert1812=old`: it tests the old corner's front);
  - edges168;
  - feet-on-surface (`ONLY=desert`);
  - desert-polish3 (after the tank move was dropped);
  - life165;
  - temple163-cart, temple163-ways, temple163-guard.
- chapter4 FAIL, 25 checks, all from older work: the same 25 checks fail with `?desert1812=old`, line for line. The first is the foreman's desk, where an interior look wins the prompt. The keypad checks and the five discs then fail after it.
- stuck-sweep: not run.
- No frame-time measurement.

### Pictures

`captures/desert-1812/temple/`: gate, forecourt, terrace and village. Each is one picture with before (`?desert1812=old`) on the left and after on the right, from the sheet's play cameras: chapter 4, RTX 4060, High, 1920×1080, a fresh profile.
