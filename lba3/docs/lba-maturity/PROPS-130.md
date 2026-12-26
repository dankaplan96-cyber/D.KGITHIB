# PROPS-130: the Desert's props (ORDER-130, chapters 4-5)

**Branch:** `local/order-130`, on `local/faces-127b` (ORDER-127 to 129).
**Blender:** `tools/blender/props130_poly.py`, in the kit language of ORDER-122 and 126 (`kit122_poly.py`'s `run()`: the
four shared materials, vertex colours with the soft AO baked in, box colliders, named spots).
- **The export:** `assets/poly/props130.json`, read by `src/game/props130.js` (`kitpack.js`, as `kit126.js` reads its kit).
- **The working file:** `art/blender/props130/props130.blend`.
- **Placed by the cloud:** nothing in `desert.js`, `desertold.js` or `desertdress.js` is changed.

**Review page:** `kitreview.html?kit=props130` (`&p=a,b`, `&group=`, `&cam=`, `&pitch=`). It is one page for every kit in this
queue (ORDER-130 to 135), made from `kit126.html`.

## The survey
- **Every prop kind:** the placement scan (`tests/place-scan.mjs`, `DUMP`) lists 758 pieces in the Desert, by maker.
- **The kinds looked at:** of the props among them (not buildings, walls, ground or story machines), 33 kinds, one of each.
- **How they were seen:** in the game (save `base-07`, chapter 4), from 3.2 m and 1.5 m up, with Twinsen beside them for
  scale.
- **Where the pictures are:** on this machine only, as the rule for pictures past chapter 2 says:
  `lba3-bench/props130/close-sheet.jpg`.
- **What it shows:**
  - **Already good, left as they are:** the camp's water barrels with hoops, the red fuel drums, the fire pit with its
    tripod and pot, the market stall with its jars, the travel board, the openable containers (`containers.js`, the game's
    own), the tents and the rugs.
  - **Weak but under the rule** (no piece may have more triangles than the one it replaces): too few triangles to make a
    better one. Left, and listed for the cloud:
    - the post's crates (a bevelled box, 44);
    - the old village's crates (a box, 12);
    - the covered equipment pile (a wedge, 10);
    - the camp's crates (44 each).
  - **Signposts and boards:** left for ORDER-135.

### The weakest, rebuilt (8 kinds, 12 pieces)
| Kind (its maker) | What it was | What it is now |
|---|---|---|
| Sack (`desertold.js` sack: corral, Hesk's gear) | A sphere squashed flat: it read as two eggs | A filled grain sack, slumped, an oval footprint with lumps, the side seams, its neck tied with twine |
| Water jar (`desertold.js` jar, 14 of them; three glazes) | A plain 12-sided lathe | A flat foot, a full belly, a darker painted band on the shoulder, a narrow neck, a rolled lip catching the light, the mouth dark inside. Three pieces: terracotta, ochre, rust, as the game's three colours |
| Barrel (`desertold.js` barrel) | A cylinder and two hoop cylinders | Bulging staves in two shades, an iron hoop at each end, the lid set in, a bung |
| Corral trough (`desertold.js` trough) | A closed plank box on four sticks | An open trough: three planks a side, the end boards standing proud, two iron bands, the water a hand below the rim, two splayed trestles. Its spot `water` (the lance fills there, `story/kit2.js`) |
| Cactus (`desert.js`, 26 + 60 of them) | An 8-sided cylinder, a sphere on top, arms of two cylinders at a right angle | A saguaro: a column of five ribs (the grooves darker), rounded at the top, the arms bent up from the trunk, a pink flower on the crown. Three pieces: no arm, one, two. The game scales each (1.6–3.2 m) |
| Cable spool (`desertdress.js` spool, the post) | Two discs, a black core and a torus | A cable drum on its side: plank flanges in two shades, the black cable wound full, its loose end out along the ground, an iron hub each side |
| Camp lantern (`desertdress.js` lantern, the camp and the post) | Two bevelled boxes and a 4-sided cone | A ring, a pointed brass roof, a six-sided case of warm glass in iron frames, a drip pan. It hangs from its origin, as the old one did; spots `hang` and `lampFlame` |
| Dig bucket (`desert.js`, terrace 1 of the dig) | An open 10-sided lathe, dark inside | A beaten iron bucket: a tapered wall, a rolled rim, the earth heaped inside, a wire bail handle |

## Triangles (the rule: never more than the piece it replaces)
The old counts are read from the game's own helpers (`kit.js` `lathe`, `cyl`, `bbox`; THREE's sphere, cone and torus:
`lba3-bench/props130/tris.mjs`). `run()` stops a piece over its limit (`LIMIT` in the script).

| Piece | Before | After |
|---|---|---|
| sack | 120 | 108 |
| jarTerracotta, jarOchre, jarRust | 120 | 118 |
| barrel | 144 | 140 |
| trough | 236 | 164 |
| cactus0 / cactus1 / cactus2 | 112 / 168 / 224 | 108 / 155 / 197 |
| spool | 320 | 300 |
| lantern | 296 | 244 |
| bucket | 60 | 48 |

Every piece is at or under its old count. With the cactus counts (26 + 60 placed), the land's total goes down.

## Textures, materials, colliders
- **Textures:** none. Like ORDER-122's and 126's kits, the pieces are vertex-coloured (the AO baked in), on the kit's four
  shared materials, so the texel-density rule has nothing to apply to.
  - **Different from today:** the old desert props use the game's textured planks, wood and adobe (`desertdress.js` WOOD,
    `desertold.js` M.plank). The cloud may prefer to keep those textures on the wood: the planks are drawn as colour bands
    here.
- **Colliders:** one box per piece, as big as the old collider's footprint. The cloud keeps the old ones (a cylinder for a
  jar or a barrel, `seeThrough` for a cactus); no new collider is needed.
- **The pieces' frames:** in metres, +y up, the origin on the ground at the piece's middle. The lantern's origin is its hang
  point.

## Pictures
- **In the repository** (the review page, which shows no place from the game):
  - `captures/props130/kit-close-1.jpg` and `kit-close-2.jpg`: each piece close, beside Twinsen, from 22-30° up.
  - `captures/props130/kit-play-camera.jpg`: the whole kit from about the play camera's angle (38° down).
- **On this machine** (chapter 4, not committed):
  - `lba3-bench/props130/before-after.jpg`: per kind, the game's close-up | the new piece;
  - `close-sheet.jpg`: the survey.
- **Not made:** the "after" from the play camera in the game itself. That needs the pieces wired into the Desert, which is
  the cloud's work.

## Checks
- `props130_poly.py` builds with no piece over its limit (1818 triangles for the 12 pieces).
- The review page loads them with no error.
- **Not run:** the game with them (they are not wired), the suites, frame timings.
