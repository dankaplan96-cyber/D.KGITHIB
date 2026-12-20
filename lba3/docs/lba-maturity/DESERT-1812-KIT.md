# DESERT-1812 kit: the missing originals and the village lamps (design sheet, not placed)

18.12. **The owner approved the kit on 18.12** ("yes, the rest is fine"), after the saucer was taken out (below). Our own models for the pieces LBA2's Desert Island has and ours lacks, plus the village lamps the cloud ordered. **Nothing is placed in the world.** Each district branch of the audit's plan (DESERT-1812-AUDIT.md sections 7 and 8) places its own pieces.

- **Sheet:** `captures/desert-1812/kit-sheet.jpg`.
  - It was rendered by the game's renderer: RTX 4060 (ANGLE D3D11), quality High, 1920×1080, a fresh profile, in chapter 4 (base-07-dig).
  - The pieces stand on open sand in the island's bare east half, at desert-local (91, 3), with Twinsen beside each.
  - The tool is `tools/desert1812kit_sheet.mjs`. It adds the pieces to the desert's group from the test page only, so there is no loader hook to revert. The pieces' own box colliders are added for the shots only, so that Twinsen can stand on the breakwater.
  - The lamps' glass is shown out, as the game shows it by day. Tile 9 shows the door lantern's glass lit, as at night.
  - Tile 5 is the game's own shuttle at the saucer's spot, not a kit piece (see "The game's own pieces" below). Tile 4's crates are the desert's `oldCrate`.
- **Pieces:** `assets/poly/desert1812kit.json`, built by `tools/blender/desert1812kit_poly.py` in Blender 5.3. The soft AO is kit153's Cycles bake on the GPU (OptiX, RTX 4060).
  - `blender -b --factory-startup -P tools/blender/desert1812kit_poly.py -- assets/poly/desert1812kit.json`
- **Reader:** `src/game/kitpack.js` (`makeKit`, `kitMaterial`), as for every kit.

## Language and kit rules

- **The island's language**, as on the Temple of Bù entrance: peach and sand stone in large calm courses, a red band, teal trim and dome caps. Brass, bronze and copper for the lamps.
  - The breakwater is dark grey-brown rock, the crater's pieces weathered stone with moss, the balustrade white stone.
  - No small brick patterns, no flat blank colour: each stone or rock face has its own tone within a few per cent, with the baked AO.
- **Sizes:** each piece is at the original's footprint and height from the study's `objects.csv`, within about 10 %. The shapes are ours. Nothing from LBA2 is in the repo.
- **Materials:** the four shared kit materials (wood, stone, metal, cloth) with vertex colours, plus **one new slot, `glass`**.
  - `kitpack.js kitMaterial('glass')` is a warm glowing vertex-colour material (emissive #ffd890, 0.9) named **`userData.lamp315 = true`**.
  - So `lightlamps.js` puts the glass out by day and lights it by the hour, as the street lamps.
  - There are **no new lights**: a placed lamp gets only what lightlamps gives every lamp site.
  - No earlier kit has a glass slot, so the four materials are unchanged.
- **Colliders:** boxes `{x, y, z (foot, middle), w, h, d, ry}` in the piece's frame. Walls and posts carry `noStand`. The breakwater and the boat's deck carry `tread`.
- **Spots:** named points in `userData.spots`.
- **Frame:** metres, +y up, +z the piece's front, the origin on the ground at its middle. Two exceptions:
  - the door lantern's origin is on the wall's face at its bracket;
  - the breakwater's origin is on its axis at sea level (its top is at 2.7).
- **Budget:** about 600–1,500 triangles, 4,000 at most for the biggest. The largest is the boat at 929. The 27 pieces total 10,212.

## The pieces

| group | piece | tris | colliders | spots |
|---|---|---:|---|---|
| harbour | `bwRun`: straight breakwater, 6 m | 554 | 1 tread | a, b, anchor |
| | `bwCorner`: the L's quarter turn (r 5) | 522 | 3 tread | a, b, anchor |
| | `bwEnd`: 6.4 m straight, the round tip, the tower pad | 725 | 2 tread | a, tower, anchor |
| | `lighthouseGreen`: green/white, 2.3 × 5.6 m | 504 | 1 | door, lamp, top |
| | `lighthouseRed`: red/white | 504 | 1 | door, lamp, top |
| | `quayCone`: red cone, white band, 1.0 × 1.2 m | 106 | 1 | top |
| | `harbourBoat`: launch, 6.6 × 10 m, mast 6.7 m | 929 | 2 (deck tread, cabin) | board, helm, bow, lamp, top |
| | `cargoCrane`: teal crane on a stone base, 7.0 × 3.4 × 8.6 m | 496 | 1 | hook, cab, top |
| | `harbourPallet` (with sacks) | 188 | 1 | top |
| kesh | `graniteHouse` (S36): 8.1 × 4.9 × 3.8 m | 877 | 1 | door, doorFace, lantern, sign, gate, top |
| | `streetLampDouble`: 4.3 m, two lanterns | 526 | 2 | lampW, lampE, top |
| | `latticePanel`: 2.1 × 0.3 × 2.0 m | 128 | 1 | anchor |
| | `latticePillar`: 1.35 m | 68 | 1 | top |
| | `dryingRack` | 244 | 1 | — |
| lamps | `doorLantern`: oil lantern on a bracket | 264 | none (2 m up a wall) | mount, lamp |
| | `lanternPost`: 3.25 m | 308 | 2 | lamp, top |
| crater | `hornedStatue`: 2.5 m on its pedestal | 306 | 1 | top |
| | `cryptGate` (CRYPTGATE-1912): the original's arched gateway, one wall 6.0 × 0.95 m, bell-curved top to 4.29 m under a straight coping, a round arch 1.66 m wide (3.13 m at the crown) with a voussoir ring and keystone on two pilasters, two wrought-iron leaves standing open square to the wall in front (+z, 0.75 m) | 1,394 | 4 (the wall either side of the way, the two leaves) | way, pillarW, pillarE, top |
| | `cryptGateOld`: the first mossy gateway, 6.0 × 0.95 × 4.3 m, placed under `?cryptgate=old` | 512 | 2 (the pillars) | way, pillarW, pillarE, top |
| | `deadRedTree`: 4.1 m | 254 | 1 | top |
| | `stoneTub`: 3.3 × 1.9 × 1.55 m | 146 | 1 | water, standS, standN |
| | `wireRun`: two X posts and a coil, 2.95 m | 552 | 1 | postW, postE |
| | `warnSign`: skull triangle, 2.8 m | 83 | 1 | face |
| park | `balRun`: 3.24 m, terrace wall 0.9 m + balustrade 0.94 m | 544 | 1 | a, b |
| | `balCorner` | 110 | 1 | runW, runS |
| | `balPost` | 122 | 1 | top |
| | `billboard`: TEMPLE PARK, 3.6 × 4.3 m | 250 | 2 (posts) | face (w 3.0, h 1.8) |
| oasis | `torchGate`: two torch posts and the log, 3.7 m | 390 | 2 (posts) | lampW, lampE, way |

The glass slot is on the lamps:
- doorLantern, lanternPost and streetLampDouble;
- both lighthouses' lantern rooms;
- the torches' chimneys;
- the boat's masthead lamp.

### Notes on the pieces

- **Breakwater.** All three modules end in the same cross-section: 8 m wide at the foot, a 4.4 m walkable top at 2.7 m.
  - They butt together in any order: a run's ends are at x ±3; the corner's ends are at (−5, 0), heading −x, and at (0, −5), heading −z.
  - Rough rock comes from 3D noise, which is zero at the open ends so the joints meet, plus loose blocks round the foot and on the shoulders.
  - The end piece carries a round peach stone pad 0.18 m up at x 7.9 for the green lighthouse.
- **Lighthouses.** Each has eight sides, five bands, a dark door on the front and a pale gallery with a teal rail. The glass lantern room has bronze mullions; the teal dome cap has a finial.
- **Harbour boat.** A stout launch: a teal hull with a red boot-top and a white sheer strake, and a plank deck. The peach cabin has a teal window band and a red roof; there are a funnel, a mast with a yard and a masthead lamp, and tyre fenders on the port side.
  - The gangway spot `board` is at the cabin door, port side (+x).
- **Cargo crane.** A peach stone base, a teal turntable and machinery house, and an A-frame. The lattice jib reaches 5 m out along +x to 8.45 m high, with a cable, hook block and hook. The jib runs along local +x.
- **Granite house S36.** Our sand stone in a cooler grey ("granite") in large calm courses, with a peach footing, the red band, a pale cornice and a parapet with teal coping. Two dome caps sit on the front corners.
  - The **keyhole door**: a horseshoe arch in a teal frame with orange studs, a 0.32 m reveal and a dark plank leaf with a brass ring.
  - A teal lattice window sits on the front, and the **wooden lattice gate** in the west end wall.
  - Spot `lantern` takes a `doorLantern` beside the door.
- **Village lamps** (the cloud's order).
  - `doorLantern`: a copper wall plate, an arm with a scroll brace, and a six-sided brass lantern with a teal roof hanging from it. Mount it 2.0–2.2 m up.
  - `lanternPost`: a stepped peach stone foot, a copper post with a red band and a large lantern. It also serves as the crater's lantern (56).
  - Desert style, no snow: these are not props-mountain.js `lanternPost` or lamp613.
- **Crater gateway.** Two stepped rubble pillars (2.17 m each, as the original's) either side of a 1.66 m way in. A lintel with a mossy rock sits over it, with loose mossy rubble on the lower steps.
  - The iron grille's two leaves stand open against the reveals, so the way is free; a story can close it.
- **Balustrade.** It stands on the terrace wall: peach courses with a pale coping at 0.9 m, then a white base rail, ten turned balusters, a pale rail and a white handrail (top 1.84 m). The piers are white with a teal ring and a white dome cap.
  - Runs tile every 3.24 m, as the original's pieces do (3.25 m apart).
- **Billboard.** Its face is plain: the TEMPLE PARK lettering is the placer's, at spot `face`.

## Where each piece goes (the original's positions in our frame)

Positions are desert-local x, z from the study's `objects.csv` (`ours = R(275°)·original + (−4, −40)`). Bottom y is the original's ground there; the district sets our ground (audit section 7, decision 5). "ry" is the piece's turn (three.js, about +y). Where a row has no ry, take the turn from the district's own view; objects.csv's `front_dir` is not reliable for which side faces where.

### D5, ferry harbour and the breakwater (`local/desert-1812-harbour`)

**Breakwater L** (from the original's map: the arm runs west from the town's west beach along z ≈ −19, then north to the green tower's tip):
- `bwCorner` at (−117.8, −19.0), ry −π/2. Its openings are at (−112.8, −19.0), facing east, and (−117.8, −24.0), facing north.
- `bwRun` ×5 along z −19.0, ry 0, centred at x −109.8, −103.8, −97.8, −91.8 and −85.8. The last one's east end, at x −82.8, runs into the beach.
- `bwEnd` at (−117.8, −24.0), ry +π/2. Its tower pad lands at **(−117.8, −31.9)**.
- y: our sea level (the pieces' top is 2.7 over it; the green tower's foot is at 2.7 in the original).

| piece | original | at (x, z) | bottom y |
|---|---|---|---|
| lighthouseGreen | 0 | (−117.82, −31.91), on bwEnd's `tower` spot | 2.70 |
| lighthouseRed | 33 | (−83.34, −31.90), the harbour's south-west quay corner | 2.27 |
| quayCone ×4 | 35 | (−70.52, −21.33), (−75.71, −20.92), (−80.12, −19.59), (−83.76, −17.33) | 0.0 |
| harbourBoat | 48 | (−67.85, −61.73), in the basin, its length along the basin | 0.0 (water) |
| cargoCrane | 43 | (−69.11, −72.75), the jib over the water | 1.28 |
| crates ×3: the desert `oldCrate`, not a kit piece | 45 | (−71.57, −75.56), (−68.22, −76.99), (−69.79, −78.73) | 1.28 |
| harbourPallet | 47 | (−68.78, −65.86) | 1.77 |
| the saucer: the game's shuttle, `esmerShuttle({ landed: true })` (src/game/shuttle.js), not a kit piece | 49 | (−47.82, −76.92) | 0.28 |
| streetLampDouble | 32 | (−67.03, −90.63) | 1.28 |

### D2, Kesh town (`local/desert-1812-kesh`)

| piece | original | at (x, z) | bottom y |
|---|---|---|---|
| graniteHouse | 22 (with 23, 42), door S36 | (−45.42, −15.99), ry +π/2: its keyhole door then stands at (−42.97, −18.89), 0.3 m from S36 (−43.26, −18.94) | 1.85 |
| streetLampDouble | 32 | (−49.81, −21.02); (−42.99, −41.26) | 1.85 |
| latticePanel | 31 | the town's south edge x ≈ −51: (−50.84, −0.63), (−51.03, 1.57), (−51.22, 3.74), (−51.42, 5.94), the run along z (ry ≈ π/2) | 3.84 |
| latticePanel | 31 | the north edge along z ≈ −45: (−32.24, −43.56), (−33.38, −44.93), (−35.50, −45.12), (−37.70, −45.31), (−39.82, −45.50), (−42.02, −45.69), (−48.32, −46.24), (−50.52, −46.43) | 1.85 |
| latticePillar | 44 | (−32.12, −44.82) | 1.85 |
| dryingRack | 36 | (−52.14, −30.03); (−41.39, −49.72) | 1.85 / 0.35 |
| doorLantern | the cloud's order | the doors on the plaza, the square and the quay street (not every door), at each house's `lantern` spot or 1.1 m beside its door, 2.0–2.2 m up | — |
| lanternPost | the cloud's order | the plaza's corners, the pier's head and where the paths leave the village; off paths, doors and stairs | — |

Each lamp goes in the object register as "keep", with its reason: light at a door or at a crossing.

### D1, the oasis (`local/desert-1812-oasis`)

| piece | original | at (x, z) | bottom y |
|---|---|---|---|
| torchGate | torch posts and log (55: 4, 5, 6) | (−65.21, 35.85), the posts along x (ry 0) | 0.85 |
| lanternPost | the cloud's order | the oasis edge | — |

The bell deck's torches and log (S64, (−122.4, −66.7)) already match the original and are unchanged.

### D4, the cemetery crater and the School (`local/desert-1812-school`)

| piece | original | at (x, z) | bottom y |
|---|---|---|---|
| hornedStatue ×4 | 55 | (−3.97, −6.46), (−4.25, −2.23) by the mask; (−0.83, −33.94), (4.71, −33.45) at the north stair | 3.41, 3.84, 0.28, 0.28 |
| cryptGate ×2 | 54 with pillars 61/62 and mossy rock 63 | (−2.66, −11.06) and (1.54, −29.60), the gate line along x (ry 0 or π). The `pillarW`/`pillarE` spots land on the original's pillars (−4.58/−0.75 and −0.38/3.45). | 0.28 |
| lanternPost | 56 | (−1.29, −16.99) | 0.35 |
| deadRedTree ×4 | 59/60 | (−3.85, −19.81), (4.79, −17.95), (15.44, −10.28), (16.66, −13.61) | 0.36, 2.35, 2.45, 4.02 |
| stoneTub ×2 | 53 | (6.59, −1.44), (1.78, −1.86), the long side facing the crater | 0.28 |
| wireRun | 16/17 | south of the crater: coil (−11.56, −37.12), posts along z (ry π/2) | 1.28 |
| warnSign | 15 | (−21.84, 1.84); (−17.63, −36.47) | 2.84; 1.78 |

### D3, our extras: Ilka's camp in the barbed-wire zone (`local/desert-1812-extras`)

The audit lets a few of the zone's posts and coils stand round the camp:

| piece | original | at (x, z) | bottom y |
|---|---|---|---|
| wireRun | 16/17 | coil (−23.63, −55.04), posts along x (ry 0); coil (−25.41, −45.74), along x | 0.85; 1.14 |
| warnSign | 15 | (−3.72, −48.14); (−26.44, −53.67) | 0.28; 0.84 |

### Wire zones north of the town

These spots are in no district's list yet. D1 or D2 should take them with the oasis:

| piece | original | at (x, z) |
|---|---|---|
| wireRun | 16/17 | coil (−40.69, 20.81), along z; coil (−45.07, 31.60), along z; coil (−23.82, 34.32), along x |
| warnSign | 15 | (−44.62, 26.48); (−18.77, 25.63) |

### D6, Temple-Park (`local/desert-1812-park`, after the temple branch)

**Balustrade: the original's 29 pieces** (body 78), all at bottom y 1.28 (the balustrade's foot, which is our `balRun` at 0.9 over its ground: the terrace wall).
- Runs along z, ry ≈ 1.483 (the original's lines lie 5° off our axes):
  - west side: (43.60, −57.02), (43.88, −60.27), (44.17, −63.52), (44.45, −66.78), (44.74, −70.03), (45.02, −73.28), (45.31, −76.53), (45.59, −79.78);
  - east side: (60.56, −55.62), (64.06, −58.56), (64.35, −61.81), (64.63, −65.06), (64.92, −68.31), (61.95, −71.85), (62.23, −75.10), (62.52, −78.35), (62.80, −81.60), (63.09, −84.86);
  - the well square: (54.47, −68.68), (54.19, −65.44), (53.91, −62.20).
- Runs along x, ry ≈ −0.088: (44.83, −55.04), (62.54, −56.82), (63.18, −69.87), (46.72, −71.23), (49.99, −70.94), (53.22, −70.66), (51.93, −60.94), (48.70, −61.22).
- `balCorner` where two runs meet at a right angle: the park's corners and the well square's corners. Turn it so its `runW` and `runS` faces take the two runs.
- `balPost` at each free end: either side of the gate, and where a run meets the hill.
- The audit's D6 says our post-and-rail fences already follow these spots: the balustrade replaces them on the same lines.

| piece | original | at (x, z) | bottom y |
|---|---|---|---|
| billboard | 93 | (53.29, −43.58), its face toward the path from the south | 0.78 |
| latticePanel | 31 | by the gate: (55.32, −52.57), (53.95, −51.42), (51.83, −51.60) | 0.28 |
| latticePillar | 44 | (55.21, −51.31), (50.57, −51.71) | 0.28 |
| dryingRack | 36 | (43.93, −52.56) | 0.28 |

### The Hacienda (unchanged district)

`streetLampDouble` ×2 at (36.52, −124.97) and (55.20, −112.59), bottom y 1.71. These are the spots of our two horned pillars (the audit's "the lamps"). The rack is at (56.35, −115.93).

Section 7 of the audit plans no branch for the Hacienda. Whichever branch takes the pillars out places these.

## The game's own pieces (18.12, the owner)

The owner on the first sheet's saucer: the spaceships must be like everywhere else in the game, not special. So the kit has no saucer, and the reuse check below takes out what the game already has.

- **The saucer (49): D5 places `esmerShuttle({ landed: true })`** from `src/game/shuttle.js` at the original saucer's spot, (−47.82, −76.92), bottom y 0.28. It is the same shuttle as at the spaceport and the ports (ORDER-102's model). Use its `scale` option to about the saucer's 7.6 m across; the sheet scales it by 7.6 m over its own bounding width. Its running lights are its own (`keep315`).
- **The harbour crates (45): ORDER-138's desert `oldCrate`** (`geo613(K138.desert, 'oldCrate')`, 256 triangles, 0.8 m), scaled to the original's 1.66 m as `desertold.js`'s `crate(x, z, ry, s)` does (`s / 0.8`). The kit's own `harbourCrate` is gone.
- **Checked and kept**, as nothing in the game does the same job in the island's look:
  - `harbourPallet`: the game has sacks (ORDER-130's `sack`) but no pallet.
  - `quayCone`: the game has no road cone.
  - `doorLantern`, `lanternPost`, `streetLampDouble`: the cloud ordered new desert lamps. The game's are the snow islands' (`props-mountain.js` `lanternPost`, lamp613 131), ORDER-130's hanging `lantern` (no wall arm), and ORDER-138's 2.2 m camp `lanternPost` (the camp's poles in `desertdress.js`). If the cloud prefers, the village's tall posts can be that camp post instead.
  - `hornedStatue`: the island's horned pillars (`desertold.js` `hornedPillar`) are pillars, not figures, and the audit puts them on the double street lamps' spots.
  - `warnSign`: `props-esmer.js` `warnSign` is Zeelich's yellow-and-black word board. The original's is a skull triangle.
  - `cargoCrane`, `harbourBoat`, the lighthouses: the game's crane is Zeelich's (`props-esmer.js` `crane`). `island.js` `fishingBoat` is a 5.4 m rowing boat against the original's 10 m launch. `lighthouse.js` is the main island's landmark tower, not a breakwater beacon.

## Not built, and why

- **The racetrack's pieces**: the gantry, kerbs and arch. Decision 1 keeps our dig; the track is not restored.
- **The park gate's totem poles.** The audit notes our ball-topped pillars against the original's carved totems, but decision 4's list of missing originals does not name them, so they are left to D6's own call.
- **The containers (46).** The audit says ours on the quay already match.
- **The signposts (14), bins (39) and bollards (18).** They are not in the audit's "add" rows.

## Tests (short, the RTX 4060 desktop, 18.12)

- module-parse: PASS (746 files), run again after the saucer and crate came out.
- `tests/desert1812kit.mjs` (new): PASS, 9 checks, run again with the 27 pieces.
  - Part 1, the export: the 27 pieces; budgets; packing bounds; box colliders; the breakwater and the deck walkable; every named spot; the breakwater modules meet.
  - Part 2, in the page through `kitpack.js`: every piece builds, and the lamps' glass is its own mesh on the glowing `lamp315` material, with no stray glass.
- No frame-time measurement.

### CRYPTGATE-1912 (20.12)

The owner found the crater's gateway boxy and poor. `cryptGate` is now the original's arched wall (the study's orig-crater.png), our own model, calm large stones; the first one is `cryptGateOld`, which `?cryptgate=old` places (desertd4.js `CRYPT_OLD`). Only the gate was rebuilt and baked, the other pieces are byte for byte as they were:

- `KIT_ONLY=cryptGate blender -b --factory-startup -P tools/blender/desert1812kit_only.py -- assets/poly/desert1812kit.json`
- the leaves stand 1.3 m in front of the wall, so D4's clear footprint for the gate is 1.4 m deep (0.8 m under `=old`).
