# PROPS-117: the first hour's props, rebuilt in Blender (ORDER-117)

**The build:** `ccr-c1c2c4b9-dep6ed` at 3f2ae16be, plus this branch (`local/order-117`).
**The machine:** the desktop machine's GTX 1050, Chrome. Nobody was playing on it during the runs.
**The switch:** on by default. `?props117=old` gives the code-built props before.
**Blender:** Blender 5.3 through `tools/blender-bridge`:
- the job `jobs/props117.json` runs `tools/blender/props117_poly.py`;
- then the bridge's preview op makes front, side, back and three-quarter views of each kind;
- `tools/blender/props117_pack.mjs` packs the export into `src/game/props117data.js`.

The working `.blend` files are in `art/blender/props117/work/`.

## The survey
- **What was surveyed:** every placed piece within 24 m of the harbour and 16 m of Twinsen's house, from `tests/place-scan.mjs`'s
  dump of Citadel (names and makers).
- **How it was looked at:** each kind from the play camera, and closer
  (`captures/props-117/survey-1.jpg`, `survey-2.jpg`; the play camera's sheets are in `lba3-bench/props117/sv/`).

| Place | Kinds there (maker) |
|---|---|
| The harbour | crate stacks and tech crates (`island.js` crateStack, techCrates), barrels (instanced, `barrels`), lamps, benches, the net heap, the mooring line, the fishing boat, the bell (`prologue.js` buildBell), the boat-stop signpost, the ferry board (`travel.js`), tulip beds, flower boxes, the cargo lift's crates, flags |
| The house | the picket fence (`town.js` fence), barrels, a bench, the yard's tools, flower pots, the street sign "Bug St.", the washing line, flower boxes, the radio on the sill, the pictogram signpost to the lighthouse (`island.js` signpost) |

**There is no mailbox** in the first hour, at the harbour or at the house.

### The weakest, rebuilt
The harbour's crates, barrels and tech crates already have bevelled, braced shapes with hoops and emblems, so they were left
as they are. These were rebuilt:

| Kind | What it was | What it is now |
|---|---|---|
| Washing line (`town.js` laundry) | Five flat coloured rectangles on two plain sticks | Two T posts with a cap and a foot; a shirt with sleeves and a collar, a towel folded over the line with two stripes, and trousers; each hangs in folds from two wooden pegs |
| Yard tools (`town.js` tools) | Sticks; the spade a half sphere; an open bucket | A rake with bent tines on a socket; a spade with a D grip, a shaped blade and a tread; a watering can with a rolled rim, a spout with its rose, and a handle |
| Barrel at the house (`town.js` barrel) | A smooth lathe with a flat lid and two thin rings | Grooved staves with a bulge; a chime over the top edge; a lid of five planks; four hoops; a bung |
| Bench (`town.js` and `island.js` bench) | Five boxes on six square iron sticks | Bevelled slats on cast-iron sides: a curved front leg, a rear leg up into the back, scrolled arms, and feet |
| Net heap (`island.js` netHeap) | A lumpy blob (5546 triangles) | A folded net with knotted lines and a float line; cork floats; a coiled rope at its side |
| The harbour bell's post (`prologue.js` buildBell) | A round pole, a box arm, a straight brace | A squared post on a collar under a pyramid cap; the arm on a curved brace; an iron hanger. The bell has its crown loop and a band at the sound bow |
| Pictogram signposts (`island.js` signpost, nine of them) | A square post with a flat board | A chamfered post with a capped top and its foot brace; the board in a moulded frame under a drip cap (the painted pictogram board stays the game's) |
| Street sign (`town.js` sign) | A plain pole and a box board | A post on a foot block; a frame round the painted board, in the post's wood; two iron straps to the post |

That is eight kinds (the bench counts once: one model for both places).

## Pictures (`captures/props-117/`)
- `close-1.jpg`, `close-2.jpg`, `close-3.jpg`: each kind close up, before (`?props117=old`) and after, from the same camera.
- `play-house.jpg` and `play-harbour.jpg`: the play camera at the house and at the harbour, before and after.
- `blender-previews.jpg`: the eight kinds in Blender (the bridge's three-quarter view).

## Triangles, textures, draw calls
| Kind | Triangles before | After | Why more |
|---|---|---|---|
| Washing line (2 posts, 5 cloths, and the line, which is unchanged) | 162 | 1902 (posts 176 each, cloths 152–232 each) | The cloths had no shape (flat planes); folds, sleeves and legs need rows of faces |
| Yard tools | ≈ 330 (from the code's primitives) | 1090 | The tines, the grip, the spout and the handle are what reads |
| Barrel at the house | ≈ 880 (from the code) | 1128 (+28 %) | The staves' grooves, the chime and the lid's planks |
| Bench (each) | 132 at the house (11 boxes); 11 bevelled boxes at the harbour | 1020 | The cast-iron sides' curves (four swept bars a side) |
| Net heap | 5546 | 1374 (**−75 %**) | — |
| Bell, its post, the clapper and the rope's stub | 380 | 1020 | The post's brace and cap; the bell's crown and band |
| Pictogram signpost (each, with its board) | 140 | 332 | The frame, the cap, the post's chamfer |
| Street sign | ≈ 36 (from the code) | 336 | The frame and the straps |

**The triangle rule:** several kinds are well over +15 %, because the code-built ones were flat or boxy. The net heap went
down by 4172 triangles. Summed over every mesh in Citadel's scene, the triangles went down: 4,162,580 before, 4,155,154
after (−7.4 k).

**Textures:** none new.
- Every part uses the material the code-built prop used: the same textures, at the same sizes.
- The textured parts get UVs in metres, by the game's own box rule (`props.js` mergeEntries), scaled to the density the
  code-built prop had (the barrel 0.5 × 1, the house bench 0.235 × 15, the rest 1 × 1).
- The cloths are vertex-coloured, each cloth's colour as before.

**Draw calls:**
- **Whole scene:** 2779 meshes before, 2778 after (counted by material and place).
- **How the parts keep their draws:** they are non-indexed, with UVs, like the code-built parts beside them, so
  `mergeStatic` folds them into the same merged meshes.
- **The bell's parts** are indexed, like the clapper.
- **The washing line:** five cloth materials became one; the five cloths stay five meshes, to sway as before.

**The data:** `props117data.js` is 175 KB (base64, quantised to 0.5 mm). It is one more module file, imported with
`town.js` and `island.js`, so it is there before the world is built.

## Colliders, placement, saves
- **Colliders:** none changed. Every kind keeps its place, size and the colliders it had. The net heap is smaller than
  before (1.16 × 0.96 m and its coil, inside the old heap's 0.8 m round).
- **`tests/place-scan.mjs` (Citadel): PASS.** Two finds along the way were fixed:
  - **Overlaps:** the first net heap and its rope coil overlapped its neighbour by 23 cm, and the bench's back touched the
    flower box above it by 6 cm. Both were made smaller.
  - **A pot had moved:** the washing line no longer drew its cloths' random sizes, which shifted every later random draw,
    and one pot came to stand 12 cm into a wall. The draws are kept now, so everything placed after the washing line stands
    where it did.
- **Saves:** none of this is saved, so old saves load as before.

## Not covered
- the UHD 630;
- Zeelich, the Desert and later chapters (this order is the first hour's props);
- the harbour's barrels, crates, lamps, boats and the ferry board (looked at, and good enough to leave);
- the radio on the sill and the flower pots (small, seen from far).

**Timing:** none was measured. The user and the cloud asked for no measurements for now, so only counts are given.

## Files
- **New:**
  - `tools/blender/props117_poly.py` (the models);
  - `tools/blender/props117_pack.mjs` (the packer);
  - `tools/blender-bridge/jobs/props117.json`;
  - `src/game/props117.js` (the switch and the loader);
  - `src/game/props117data.js` (generated);
  - `art/blender/props117/work/*.blend`.
- **Changed (each kind behind `P117`):**
  - `src/game/town.js`: barrel, bench, laundry, tools and sign;
  - `src/game/island.js`: netHeap, bench and signpost;
  - `src/game/story/prologue.js`: buildBell.
