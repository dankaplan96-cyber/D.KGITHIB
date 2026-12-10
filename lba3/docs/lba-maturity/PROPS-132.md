# PROPS-132: Zeelich's props (ORDER-132, chapters 3 and 9)

**Branch:** `local/order-132`, on `local/order-131`.
**Blender:** `tools/blender/props132_poly.py`, in the kit language of ORDER-122, 126, 130 and 131 (`kit122_poly.py`'s
`run()`).
- **The export:** `assets/poly/props132.json`, read by `src/game/props132.js` (`kitpack.js`).
- **The working file:** `art/blender/props132/props132.blend`.
- **Placed by the cloud:** nothing in `zeelich.js`, `zeelich29.js`, `props-esmer.js` or `zlift.js` is changed.

**Review page:** `kitreview.html?kit=props132` (`&group=street|lift`, `&p=`, `&pitch=`).

## The survey
- **Every prop:** the placement scan (`tests/place-scan.mjs`, `DUMP`) lists 553 pieces built outside the Kit on Zeelich's
  island (Zeelich has no Kit pieces), by maker.
- **The kinds looked at:** 38 of the props among them, one of each: the street and the council's square (the plaza by
  the council house), the pier, the depot's yard, the Spaceport's platform, the street life (zeelife.js) and the
  zeelich29 pieces.
- **How they were seen:** in the game (save `base-12`, chapter 3), one close-up each, Twinsen on the street beside them.
- **Where the pictures are:** on this machine only (past chapter 2): `lba3-bench/props132/close-sheet.jpg`.
- **What it shows:**
  - **Already good, or rich, left as they are:**

    | Piece (maker) | Triangles | Why |
    |---|---|---|
    | the street lamp (`zeelich.js`) | lathes | ZSTYLE-1's brass lamp, reads well |
    | the planters (frond tree, gold plant) | lathes | measured on the original's look already |
    | Esmer crates and cargo crates (`props-esmer.js crate`) | 1820 | battens on every edge |
    | the rope coil on the pier | 864 | four tori |
    | the bin | 460 | banded, a domed lid |
    | the jars | 420 | glazed tiles |
    | the pier's bollards | 168 | a 14-sided lathe |

    Also left: the stall, the flower beds, the banner poles, the Spaceport's railings, pipes and control desk, the depot's
    fence, the oven (story places and buildings, not props).
  - **Weak but under the rule** (no piece may have more triangles than the one it replaces): too few triangles for a
    better one. Left, and listed for the cloud:
    - the crate stack at the lift (`zlift.js` STK: three plain boxes, 12 each);
    - Bzizz's spare crates on the roof (`zeelife.js`, `crateGeo`);
    - Irsa's spare pump casings (`zlift.js`: two 12-sided cylinders, 96 for both): a flanged casing in 48 needs fewer
      sides than the old, so it would not read better.
  - **Signs, the sailings board and the notice boards:** left for ORDER-135.

### The weakest, rebuilt (5 kinds, 5 pieces)
| Kind (its maker; where) | What it was | What it is now |
|---|---|---|
| Barrel (`props-esmer.js barrel`: the street's goods, the Spaceport, the stall) | A smooth 10-sided lathe, two thin tori | Bulging staves in two shades, two raised brass hoops, the lid set in its chime. 0.84 m as the old |
| Cage lantern (`props-esmer.js cageLamp`: at each new house's street corner) | A box foot, a plain post, a box arm, four rings round a sphere | A stepped stone foot, a teal post with a brass collar and finial, a scrolled bracket, an onion-capped lantern of warm glass in ribs. 2.6 m, the lantern at x 0.42 as the old. Spot `lampFlame` |
| Street bench (`zeelich.js` benches: the street and the council's square, `ZEELICH_SEATS`) | Two stone blocks, three planks, a teal board | Carved stone ends (a scroll at the arm, a cut-out under the seat), four planks, a back of glazed teal tiles in a brass frame on two stone stays. 1.9 m, the seat at the old height, its back to −z |
| Washing line (`props-esmer.js laundry`, 3.2 m) | Flat planes hung in the air, a plain line | Two posts, the line sagging, five cloths pegged over it, each hanging both sides with its hem lifting. The line is part of the piece (the old drew it with `hangingLine`) |
| Flywheel (`zlift.js`, waiting at Irsa's Pump Works on the Cistern Rise) | A plain red torus | A cast flywheel: a flat-faced rim, six spokes, a hub. The old torus's frame (axis +z, the origin at its middle), so the old turn places it |

## Triangles (the rule: never more than the piece it replaces)
The old counts are from the game's own makers with counting stand-ins (`lba3-bench/props132/tris.mjs`). `run()` stops a
piece over its limit.

| Piece | Before | After |
|---|---|---|
| barrel | 312 | 298 |
| cageLamp | 704 | 358 |
| bench | 840 | 298 |
| laundry | 168 | 156 |
| flywheel | 216 | 212 |

## Textures, materials, colliders
- **Textures:** none. As in ORDER-130 and 131, vertex colours with the AO baked in, on the kit's four shared materials.
  The bench's tiles are coloured faces, not the game's `TILE.teal` texture; the cloud may keep the texture.
- **Colliders:** one box per piece, the old footprint (the washing line: one at each post, as the old two cylinders).
  The same kind ids; no new collider is needed.
- **The frames:** in metres, +y up, the origin on the ground at the piece's middle (the flywheel: at its middle, as the
  old torus).

## Pictures
- **In the repository** (the review page only):
  - `captures/props132/kit-close.jpg`: each piece beside Twinsen, 22° up.
  - `captures/props132/kit-play-camera.jpg`: the kit from about the play camera's angle (38° down).
- **On this machine** (chapter 3, not committed):
  - `lba3-bench/props132/before-after.jpg`: per kind, the game's close-up | the new piece. The flywheel's "before"
    missed it (the shot is of the street; the lift's pieces are in the Rise's own frame);
  - `close-sheet.jpg`: the survey.
- **Not made:** the "after" from the play camera in the game. That needs the pieces wired, the cloud's work.

## Checks
- `props132_poly.py` builds with no piece over its limit (1322 triangles for the 5 pieces).
- The review page loads them with no error.
- **Not run:** the game with them (not wired), the suites, frame timings.
