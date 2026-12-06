# SIGNS-135: the fingerposts and the shop signs (ORDER-135, chapters 1-16)

**Branch:** `local/order-135`, on `local/order-134`.
**Blender:** `tools/blender/props135_poly.py`, in the kit language of ORDER-122, 126 and 130-134 (`kit122_poly.py`'s
`run()`).
- **The export:** `assets/poly/props135.json`, read by `src/game/props135.js` (`kitpack.js`).
- **The working file:** `art/blender/props135/props135.blend`.
- **Placed by the cloud:** `props.js`, `props-mountain.js`, `props-esmer.js`, `zeelich29.js` and `signcol.js` are not
  changed. The same sign ids; the cloud swaps the pieces in.

**Review page:** `kitreview.html?kit=props135` (`&group=citadel|mountain|esmer|shops`, `&p=`).

## What changed
- **Larger boards:** each arm is about 1.2 times longer and 1.5 times taller than the old one; the shop boards are 1.2 to
  1.8 times larger.
- **A raised face for the words:** each board is its rim colour with a raised face on both sides, a few millimetres
  proud. The face is where the words go: the `label` spot.
- **A readable silhouette:** deeper arrow points, a turned finial or a snow cap on each post, an arched top on the shop
  boards, a scrolled iron bracket, an eight-sided medallion for Zeelich's emblem, and a little gable roof on the board.
- **The words and glyphs stay the cloud's:** `labelOn`, `word`, `wordPlane`, `CANV.sign` and the emblem atlas are not
  touched. The pieces carry no words.

| Piece (its maker; where) | Before | After |
|---|---|---|
| sfPost + sfArm (`props.js signPost`: the Citadel, the Desert, the towns that share it) | A post 2.5 m, arrows 1.05 × 0.26, words 0.8 × 0.19 | A post with a stone foot and a brass finial; arrows 1.3 × 0.42 in the place's blue, a cream face; words **0.88 × 0.30** |
| mtPost + mtArm (`props-mountain.js mountainSign`: the Hamalayi) | A post 2.3 m in a heap of two rubble lumps; honey arrows 1.15 × 0.27, snow along the top; words 0.86 × 0.2 | The heap as three lumpy stones, the dark post, the snow cap; honey arrows 1.35 × 0.42, a pale face, the snow kept; words **0.9 × 0.28** |
| esPost + esArm (`props-esmer.js signpost`: Zeelich, the islands) | A brass post, a ball, a spike; plum arrows 1.04 × 0.26; words 0.8 × 0.2 | The same post, its brass banded; plum arrows 1.25 × 0.38 (16 triangles, as the old); words **0.83 × 0.28** |
| hangSign (`props.js hangingSign`: the shops) | A board 1.1 × 0.28 on two thin chains | A board 1.3 × 0.5, an arched top, a scrolled iron bracket and hangers; words **1.14 × 0.36** |
| bladeSign (`zeelich29.js bladeSign`: Zeelich's streets) | A square 0.52 on a brass bracket | A medallion 0.72 across, teal rim and cream face, on the brass bracket with its brace and knob; emblem **0.56 × 0.56** |
| boardSign (`props-esmer.js boardSign`: the villages' name boards) | A plain board 2.6 wide on two posts | Turned posts with caps, an arched board 2.8 × 0.7 with a raised face, a little gable roof; words **2.4 × 0.54** |

## Where the words go (for the cloud)
- **`label`:** `{ p, w, h, back: true }` in the piece's frame. `p` is the middle of the words' rectangle on the +z face,
  already 1.2 cm off the face so no plane fights the board. `back` means the same rectangle sits on the far face, at
  `-p.z` and turned by π, as `signPost` does today.
- **`face`** (bladeSign): the same for the emblem.
- **The glyphs:** every word area is 1.4 to 1.6 times taller than before, so the glyphs can grow with it. At the same
  canvas the letters come out about 1.5 times higher, with chunkier strokes. The stand-in words in
  `before-after.jpg` use a heavy weight to show the size; the cloud's own word art decides the look.
- **Stacking the arms:** the boards are taller, so stack them `spots.arm0.step` = **0.46 m** apart (the old 0.33-0.34),
  from `spots.arm0.p[1]` down. An arm's frame is the old one's: its root at the post's axis, pointing along +x, its
  middle at y 0. Turn it by `b.a − π/2` as before.
  - **The posts are taller** to fit this: 2.8 m (sfPost, old 2.5), 2.6 m (mtPost, old 2.3). esPost stays 3.35 m.
  - Two arms still clear a head: the second's bottom is at about 1.9 m.
- **signcol.js `armCols`:** each arm's thin collider takes `len` and `y0`/`y1` from the arm. The new sizes are:

  | Arm | len | half-height |
  |---|---|---|
  | sfArm | 1.3 | 0.21 |
  | mtArm | 1.35 | 0.21, +0.05 for the snow |
  | esArm | 1.25 | 0.19 |

## Left as they are
- **`warnSign`** (`props.js`, the warning boards): a pictogram board, not a fingerpost or a shop sign. It reads well.
- **Ballastra's signs:** flat painted boards fixed over the doors (`harbor.js` `blshedsign`, `look.js` `signTex`), part of
  the buildings' faces in Ballastra's own look, not posts or hanging signs.
- **The notice boards** (`props.js noticeBoard`, `zeelich29.js` and `props-mountain.js` boards): pinned papers, not
  signs.

## Triangles (the rule: never more than the piece it replaces)
The old counts come from the game's makers with counting stand-ins (`lba3-bench/props135/tris.mjs`). A post is counted
without its arms. An arm is counted without its two word planes, which stay the cloud's. `run()` stops a piece over its
limit.

| Piece | Before | After |
|---|---|---|
| sfPost | 272 | 122 |
| sfArm | 56 | 48 |
| mtPost | 148 | 108 |
| mtArm | 68 | 60 |
| esPost | 212 | 152 |
| esArm | 16 | 16 |
| hangSign | 304 | 132 |
| bladeSign | 220 | 148 |
| boardSign | 422 | 168 |

## Textures, materials, colliders
- **Textures:** none. Vertex colours with the AO baked in, on the kit's four shared materials, as ORDER-130 to 134.
- **The colours:** each place keeps its own:
  - the Citadel's blue arrows with a cream face;
  - the Hamalayi's honey wood and snow;
  - Zeelich's plum arrows and brass post;
  - the medallion in Zeelich's teal and brass.
- **Colliders:** one box per piece, at the old footprint. The posts: sfPost 0.4, mtPost 0.5, esPost 0.36. The same kind
  ids.
- **The frames:** in metres, +y up, the origin on the ground at the post's axis. The arms' and the shop signs' frames
  are the old ones'.

## Pictures (the review page: no place from the game)
- `captures/props135/before-after.jpg`: the old makers as the game builds them (top) | the new pieces put together the
  same way (below), each beside Twinsen. The old Esmer and board words did not draw in that page (their word canvas);
  the boards are as the game has them.
- `captures/props135/kit-close.jpg`: each piece beside Twinsen.
- `captures/props135/kit-play-camera.jpg`: the whole kit from about the play camera's angle (38° down).
- **Not made:** the "after" in the game (the pieces are not wired: the cloud's work).

## Checks
- `props135_poly.py` builds with no piece over its limit (954 triangles for the 9).
- The review page loads them with no error.
- **Not run:** the game with them (not wired), the suites, frame timings.
