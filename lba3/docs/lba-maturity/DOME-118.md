# DOME-118: the Dino-Fly's secret islet, the art (ORDER-118, P209)

**The build:** `ccr-c1c2c4b9-dep6ed` at d5deba5c1, plus this branch (`local/order-118`).
**The machine:** the desktop machine's GTX 1050, Chrome. Nobody was playing on it during the runs.
**The switch:** off unless `?dome209=1`, as the order asks. The cloud writes the story and turns it on.

**The design:** the user's of 29.11 (P209). The islet is the Dino-Fly's secret, a perch reached only by air, with a small
place to explore on the top, a secret and a prize.

**The old figure:** it stays on the islet's north rim (`island.js` buildWestIslet).

**The user on the dome (3.12):** "build according to what the cloud agent says". Their earlier "no LBA2 dome" (2.11, the
starfield and columns of scene 26) is not built. This is our own small slate shrine.

## Where and what
- **The islet's top:** flat at 13.2 m, about 24 × 30 m (x -172 to -148, z -22 to 8; about 530 m² within 0.35 m of 13.2).
- **The asset's frame:** the origin on the top at (-160, 13.2, -7); +x east (toward the town), +z north (toward the
  figure).

| Piece | Where (frame) | What |
|---|---|---|
| The dome | (-2, -3), 3 m round, 6 m to its lantern | An old slate shrine: a stepped plinth; a drum of slate courses with eight pilasters and a cornice; a ribbed dome of slate scales with a lantern. A dark crack on the north-west; one rib fallen and broken on the ground there |
| Its sealed door | the east face, toward the town | A round stone slab in an arch of pale voussoirs on jambs, two iron bands with rivets across it, and a six-sided crystal sign on it. The passage behind it is closed |
| The perch | the east rim, (8, 2) | A ring of flagstones, the landing marked by a ring of pale chalk stones, a perch post with its cross bar, and the harness ring hanging under the bar (as the far perches, `dinofly206.js` buildPost) |
| The prize nook | the south-west, (-6.5, -10.5) | Three stacks of slate round a hollow under a mossy capstone, its mouth toward the dome; a stone shelf inside for the prize |
| The rim | seven outcrops | Layered slate plates, some mossy on top |
| Plants | | Seven low shrubs and tufts of grass |

**One mesh** of 5136 triangles, vertex-coloured, on the game's shared VC material: one draw. No texture.

## The asset (for the cloud to place)
- **The source:** `tools/blender/dome118_poly.py`, run by the bridge (`tools/blender-bridge/jobs/dome118.json`: the build,
  then the previews). The `.blend` is in `art/blender/dome118/work/`.
- **The asset:** `assets/poly/dome118.json` (242 KB). It is fetched only with the switch.
  - **In it:** `pos`, `nrm` and `col` (base64: Int16 /2000, Int8 /127, sRGB bytes), `n`, `tris`, and `frame.origin`.
  - **`spots`,** in the frame (x, y, z, and a heading where it matters):
    - `landing` (8, 0, 2, facing west): where the Dino-Fly sets him down, in the chalk ring;
    - `perchPost` (10.3, 3.0, 3.6): the bar's height;
    - `door` (1.72, 0, -3, facing east): the place before the sealed door;
    - `prize` (-6.5, 0.46, -11.05): on the shelf;
    - `nookMouth` (-6.5, 0, -9.6).
  - **`colliders`** (12): the dome (a cylinder 3.5 m round, 5.9 m high), the perch post, the nook's three stacks and the
    seven rim outcrops; each is `{ type: 'cyl', x, z, r, top }` in the frame.
- **The loader:** `src/game/dome118.js` (`loadDome118`, called from `island.js` after the west islet's figure).
  - With `?dome209=1` it fetches the asset and adds the mesh, the colliders and `W.dome118.spots` in world coordinates.
  - Without the switch, nothing is fetched or built.
- **The top stays walkable:** the narrowest gap between two pieces' colliders is 1.9 m (the nook to the south-west
  outcrop). The nook's three stacks join on purpose, to make its walls.

## Pictures (`captures/dome-118/`)
- `before-after.jpg`: the air approach and the top at play height (Twinsen on the landing ring, the play camera), without
  and with the switch.
- `near.jpg`: the top from a flier's height (the ring, the perch, the dome, the nook).
- `door.jpg`: the sealed door, close.
- `nook.jpg`: the prize nook, with its shelf inside.
- `above.jpg`: the islet from above.
- `blender-views.jpg`: the bridge's views of the asset. The white cube in them is the bridge's scale reference, not part of
  the model.

## Not covered (the order: art only)
- **The story:** how he gets there (a perch in `dinofly206.js` PERCHES), the secret, the prize, the door's opening, the
  statue's words. All the cloud's.
- **The ground under the pieces:** it is the terrain's as it is (13.2 m ± 0.35 m). The plinth and the plates start 0.1–0.3 m
  under 13.2, so nothing floats. Seen from the play camera at the ring, the door and the nook, none sinks out of sight
  either.
- **Not run:** the suites, and the UHD 630. There was no timing (no measurements for now).
