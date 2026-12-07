# PROPS-131: the Hamalayi's props (ORDER-131, chapters 6-7)

**Branch:** `local/order-131`, on `local/order-130`.
**Blender:** `tools/blender/props131_poly.py`, in the kit language of ORDER-122, 126 and 130 (`kit122_poly.py`'s `run()`).
- **The export:** `assets/poly/props131.json`, read by `src/game/props131.js` (`kitpack.js`).
- **The working file:** `art/blender/props131/props131.blend`.
- **Placed by the cloud:** nothing in `hamalayi.js` or `props-mountain.js` is changed.

**Review page:** `kitreview.html?kit=props131` (`&p=`, `&group=lights|village|landing`, `&pitch=`).

## The survey
- **Every prop:** the placement scan (`tests/place-scan.mjs`, `DUMP`) gives the Hamalayi's `put()` pieces: the landing, Lhar
  village, the lift, the top of the lift, the monastery's yard, the observatory's path.
- **How they were seen:** in the game (saves `base-09` and `base-10`), one close-up each, 58 of them, Twinsen beside them.
- **Where the pictures are:** on this machine only (past chapter 2): `lba3-bench/props131/close-sheet.jpg`.
- **What it shows:**
  - **Already rich, left as they are** (far more triangles than a new piece needs, and they read well):

    | Piece (maker) | Triangles |
    |---|---|
    | crate | 1960 |
    | woodpile | 1624 |
    | sledge | 1168 |
    | trough | 1000 |
    | fire pit | 748 |
    | windsock | 652 |

    Also left: the cart, the winch, the hay racks, the heat cabinet, the freight, the goat house, the gate and the hall
    (buildings and story machines, not props).
  - **Signs and the notice board:** left for ORDER-135.

### The weakest, rebuilt (5 kinds, 6 pieces)
| Kind (its maker; where) | What it was | What it is now |
|---|---|---|
| Lantern post (`lanternPost`: the village, the huts, the lift, the yard's gate) | A box post, a box arm, a rounded box for a lantern under a 4-sided cone | A squared stone foot, a six-sided post, an arm on a curved brace, a six-sided lantern of warm glass in iron frames hung on a hook, snow on the arm and the lantern's roof. Spot `lampFlame` |
| Bell post (`bell`: the lift) | A box post and arm, two slate boards, the bell | The same post and brace under a small slate roof with snow on it, a copper bell with a lip, its pull rope. Spots `bell` and `rope` |
| Drying rack (`dryingRack`: the village; its shorter twin `hutRack` at the huts) | Four sticks, a pole, the cloths flat boards hung in the air | Two A-frames of split poles, the pole with snow along it, Lhar's bright cloths draped over the pole (a short back, a long front, each with its folds). Two pieces: 2.6 m and 2.4 m, as the old `w` |
| Shelter (`shelter`: the goat pen) | Four round posts, two bevelled slabs and a plank wall | Four posts, a roof of planks on beams with the snow lying on it, a plank back wall, a hay bale under it |
| Bedroll (on Hesk's kit at the landing) | A 10-sided cylinder | A blanket rolled tight, pinched where its strap ties it, cream as the old |

## Triangles (the rule: never more than the piece it replaces)
The old counts are from `props-mountain.js`'s makers in a counting kit (`lba3-bench/props131/tris.mjs`). `run()` stops a
piece over its limit.

| Piece | Before | After |
|---|---|---|
| lanternPost | 392 | 302 |
| bellPost | 588 | 274 |
| dryingRack | 788 | 192 |
| dryingRackHut | 788 | 192 |
| shelter | 516 | 288 |
| bedroll | 40 | 38 |

Every piece is under its old count.

## Textures, materials, colliders
- **Textures:** none. As in ORDER-130, vertex colours with the AO baked in, on the kit's four shared materials. The old
  mountain props use the game's wood texture; the cloud may keep it on the wood.
- **Colliders:** one box per piece, the old footprint. The same kind ids; no new collider is needed.
- **The frames:** in metres, +y up, the origin on the ground at the piece's middle; the lantern post's arm to +x, as the old.

## Pictures
- **In the repository** (the review page only):
  - `captures/props131/kit-close.jpg`: each piece beside Twinsen, 22° up.
  - `captures/props131/kit-play-camera.jpg`: the kit from about the play camera's angle (38° down).
- **On this machine** (chapters 6-7, not committed):
  - `lba3-bench/props131/before-after.jpg`: per kind, the game's close-up | the new piece;
  - `close-sheet.jpg`: the survey.
- **Not made:** the "after" from the play camera in the game. That needs the pieces wired, the cloud's work.

## Checks
- `props131_poly.py` builds with no piece over its limit (1286 triangles for the 6 pieces).
- The review page loads them with no error.
- **Not run:** the game with them (not wired), the suites, frame timings.
