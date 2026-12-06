# PROPS-133: the islands' and Ballastra's props (ORDER-133, chapters 10-16)

**Branch:** `local/order-133`, on `local/order-132`.
**Blender:** `tools/blender/props133_poly.py`, in the kit language of ORDER-122, 126 and 130-132 (`kit122_poly.py`'s
`run()`).
- **The export:** `assets/poly/props133.json`, read by `src/game/props133.js` (`kitpack.js`).
- **The working file:** `art/blender/props133/props133.blend`.
- **Placed by the cloud:** nothing in `props-esmer.js`, `island.js`, `ballastra/*.js` is changed.

**Review page:** `kitreview.html?kit=props133` (`&group=orchard|platform|otringal|knartas|ballastra`, `&p=`).

## The survey: one sheet per place
- **Every prop:** the placement scan's dump (`tests/place-scan.mjs`, `DUMP`), by maker, for the six places.
- **How they were seen:** one of each kind (70 in all), with the scan's own `VIEWS` mode (Twinsen put by it, the game
  camera's picture and a close look). Run from a copy of the scan that takes world points (not committed).
- **Where the pictures are:** on this machine only (past chapter 2): `lba3-bench/props133/sheet-<place>.jpg` (close)
  and `game-<place>.jpg` (the play camera).
  - **A gap:** Ballastra's and the arches' close looks came out under the decks (their props stand on raised quays the
    close camera does not know of). Those kinds were judged from their makers' code and the play-camera pictures.
- **The shared Esmer pieces** (benches, bins, crates, jars, lamps, stalls, planters) stand on every island. Two of them
  were rebuilt in ORDER-132 (`props132`: the barrel, the cage lantern, the washing line), and they serve the islands
  too: the Platform's and Undergas' cage lanterns, Knartas' laundry, every island's barrels.

| Place | Kinds looked at | Rebuilt here | Left (why) |
|---|---|---|---|
| The Orchard | 10 | blossom tree, hive | the flower beds, honey jars, crates (rich); the lamp (520, a brass lathe that reads well) |
| The Platform | 11 | bell frame | the mine's mouth (a building); the posts (128, a brass lathe); the cage lanterns and barrels (ORDER-132) |
| Otringal | 14 | frond tree (also Zeelich's street) | the gold plant, the stall, the banner poles, the planters (they read well); the railings (the original's layout) |
| The Francos' Knartas | 14 | net rack | the skiffs, the bollards (a lathe and a rope torus), the laundry (ORDER-132) |
| Ballastra's quays | 12 | net rack, net pile, two herb pots, washing line, sack | the lantern (1172), the jar crate (1560), the barrow (1236), the ballast pot (376), the bollard (260): rich already |
| The arches | 9 | (the same Ballastra pieces: herb pots, net pile, sack) | the stall, the ballast pots |

**Fewer than 6-8 a place:** the rule (no piece over the one it replaces) leaves no room to improve the rich pieces, and
the cheap ones (the Platform's posts, Ballastra's bollards) already read as what they are. Every kind left is listed
above with its reason.

### The weakest, rebuilt (11 pieces)
| Piece (its maker; where) | What it was | What it is now |
|---|---|---|
| blossomTree (`props-esmer.js blossomTree`: the Orchard) | A tube under seven smooth spheres | A leaning trunk forking into two limbs, the crown in six soft lumps, pink and white and lighter on top, petals fallen at its foot. Built at the old geometry's size: the game's `h / 1.6` scale applies |
| hive (`props-esmer.js hive`: the Orchard, Mosquibee) | A bevelled-box stand, a smooth dome | A straw skep in light and dark coils under a straw hackle cap, its door dark at the foot, on a plank stand with braced legs. Spot `door` |
| bellFrame (`props-esmer.js bellFrame`: the Platform) | Bevelled posts and beam, two slabs, a bell | Posts on stone feet, knee braces, the beam, a plank gable roof with a ridge, a bell with a lip and a clapper on a headstock, its rope to a hand's height. Spots `bell`, `rope` |
| frondTree (`props-esmer.js frondTree`: Otringal, Zeelich) | A bevelled box, icosahedra, a tube, a smooth lathe | A square planter with a rim and soil, leafy mounds, the thin twisting trunk, the golden plume banded and lighter at its tip, three fronds drooping, seed balls. The old's size: the game's `(s, h / 3.82, s)` scale applies |
| netRack (`props-esmer.js netRack`: Knartas) | Two posts, a bar, a flat sheet | The net draped over the bar (a short back, a long front in folds, its hem uneven), its mesh in light and dark squares, floats on its head rope |
| blNetRack (`ballastra/look.js netRack`) | The same, with floats | The same, in Ballastra's net and post colours, its terracotta and celadon floats |
| netPile (`look.js netPile`: the quays, the arches) | A squashed half sphere and four balls | A heap of net in two layers of folds, floats caught in it, a coil of rope on top |
| herbSpire (`look.js herbPot` kinds 0 and 2) | A pot and eleven cones | A pot with a rolled rim and soil, nine rosemary sprigs curving out, pale blue flowers at three tips |
| herbRound (`look.js herbPot` kinds 1 and 3) | A pot and nine spheres | The pot (celadon) and a mound of six soft leaf clusters spilling over the rim |
| washingLine (`look.js washingLine`) | Two posts, flat planes, a line | The line sagging, six cloths pegged over it, each hanging both sides with its hem lifting. 3.4 m, 2.2 m, as the old |
| blSack (`look.js sack`: the barrow, the quays, the arches) | A smooth 9-sided lathe | A standing sack with lumps and two side seams, the neck gathered and tied with twine, its ear above the tie |

## Triangles (the rule: never more than the piece it replaces)
The old counts are from the game's makers with counting stand-ins (`lba3-bench/props133/tris.mjs`). `run()` stops a
piece over its limit.

| Piece | Before | After |
|---|---|---|
| blossomTree | 804 | 504 |
| hive | 950 | 422 |
| bellFrame | 840 | 320 |
| frondTree | 626 | 447 |
| netRack | 192 | 184 |
| blNetRack | 456 | 304 |
| netPile | 276 | 248 |
| herbSpire | 296 | 276 |
| herbRound | 444 | 360 |
| washingLine | 186 | 156 |
| blSack | 126 | 124 |

## Textures, materials, colliders
- **Textures:** none. Vertex colours with the AO baked in, on the kit's four shared materials, as ORDER-130 to 132.
  The old bell frame's planks and roof are the game's textures (`planks`, `roof`); the cloud may keep them.
- **Colliders:** one box per piece at the old footprint (the racks and the washing line: one at each post, as the old
  cylinders). The same kind ids; no new collider is needed.
- **The frames:** in metres, +y up, the origin on the ground at the piece's middle.

## Pictures
- **In the repository** (the review page only):
  - `captures/props133/kit-close-1.jpg` and `kit-close-2.jpg`: each piece beside Twinsen.
  - `captures/props133/kit-play-camera.jpg`: the whole kit from about the play camera's angle (38° down).
- **On this machine** (chapters 10-16, not committed):
  - `lba3-bench/props133/before-after.jpg`: six kinds, the game's close look | the new piece;
  - the sheets per place (above).
- **Not made:** the "after" from the play camera in the game (the pieces are not wired: the cloud's work).

## Checks
- `props133_poly.py` builds with no piece over its limit (3345 triangles for the 11 pieces).
- The review page loads them with no error.
- **Not run:** the game with them (not wired), the suites, frame timings.
