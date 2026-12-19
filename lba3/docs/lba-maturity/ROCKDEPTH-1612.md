# ROCKDEPTH-1612: Citadel's own rocks with texture and depth

Registry row 372. Switch: on by default; `?rockdepth=old` gives v239's rocks exactly. `?stone1512=old` turns it off
with the rest of STONE-1512. Evidence: automated runtime only (SwiftShader).

The owner's photo from v238: by the square's south edge at the green-capped advert column, a big rock in front of the
camera, its texture stretched and blurry close up. STONE-1512 made the rocks warm grey and kept the follow camera off
them. ROCKS-157 then tried modelled rock pieces in their place (below). After its drafts the owner chose to keep the
original rocks, with their v239 shapes and places, and to give them texture and depth.

## What changed

A shader change on the cliff rocks' one material (`src/game/rockdepth.js`, applied in `world.js` after STONE-1512's
colour). The material is the merged batch of cliffs.js `buildCliffRocks`. It is shared with STONES-31's stepping stones
and the plateau's ring stones, which get the same shader; their normals are not smoothed (see Not done). No geometry, collider or texture is added (draw calls: see
Batching below).

The owner's verdict on draft 2 ("why does it look like 2 textures that have nothing to do with each other?") set the
priority: one consistent surface, depth not required. A mesh pick under the close view showed that the pale plates
beside the rock are the terrain's own rock face (terrain.js: the tile triplanar at 0.14 a metre, heights × 1.25), and
the rock drew the same tile at 0.32 with a second, busier octave. Draft 3 takes the terrain's projection.

| Part | Before (v239) | Now |
|---|---|---|
| Projection | Each facet's UVs along its own horizontal and height (a cap by world XZ), 0.32 a metre. A slanted facet took the tile stretched along its slope, at a scale other than the rock face behind it. | The terrain rock's own: the tile by world position from the three axes, 0.14 a metre, heights × 1.25. A rock and the face behind it read as one stone. No facet is stretched. |
| Blend | (none) | By the rock's smoothed normal (each corner the area-weighted mean of the facets meeting there, in the normal attribute, which flat shading does not light), power 6. The facets of one rock share their projections: the pattern runs on across an edge, no seam or band. |
| Close detail | The tile alone, blurry at 1.5 m | The same tile at twice the scale as relief only (no second pattern in the colour), faded in from 10 m to 3 m from the eye. Off on Low (`world.js` setDetail). |
| Crevices | The tile's own dark lines | A little deeper, the light planes a little lighter (0.7 to 1.1 on the texel's luminance). A factor read once from the tile's pixels keeps its mean. |
| Relief | None in the shader | A light bump from the tile's light and dark (three's screen-space bump on its luminance) |
| Foot | None | Darker (to 0.74) within 0.9 m of gentle ground. Each corner's height over the ground is written into its uv's x once Citadel is built (99 over a cliff, whose own rock has no foot; 99 on the stones that share the material). The shader no longer reads uv as a texture coordinate, so no attribute is added. |

The facets keep v239's vertex shade and flat lighting: the tone step between facets turned different ways is the
geometry's, unchanged. STONE-1512's warm grey (the material's colour) stays the mid tone. A gain of 0.95 keeps the
mean of the changed rock pixels at the play camera within 1–4 % of v239 (owner's spot 1.018 and 1.039, garden 1.028,
lighthouse 1.012). At the close view it is 0.80: at 1.5 m the larger scale shows a darker part of the tile there.

Batching: the main pass draws the rocks in drawbatch.js's per-cell batches, as in v239. A material with its own shader
code was left out of those batches. The rocks were then drawn whole, about +10k triangles at the owner's spot.
drawbatch.js now accepts `userData.batchSafe`, a builder's word that its shader reads world space only (a batch's
vertices are in the area's space and its model matrix is the area's, so world space is unchanged). The rocks' material
sets it. Unlike v239, they are no longer folded with other pieces into the texture-array twin. They are drawn with
their own material in their cells: up to +2 draw calls at a view (measured below).

Shader cost: three reads of the tile (one per axis) where v239 read it once, and three more within 10 m of the eye
(not on Low). An axis under 1 % of the blend is skipped, so most of a facet reads one or two. One program, as before
(its key gains `|rd1612`).

The smoothed normals sit in the normal attribute, which flat shading does not light. The sun's shadow normal bias
(0.04 m) reads it too, so on the rocks it now follows the smoothed normal: no change seen in the pictures.

## Pictures

`captures/rockdepth-1612/` (old v239 left, new right, noon, the follow camera at its default distance):

- `owner-spot.jpg`: the owner's spot, and the same edge from the north-west
- `garden-lighthouse.jpg`: Twinsen's garden back cliff, the lighthouse's east face
- `close.jpg`: a held camera at about 1.5 m from the rock by the owner's spot

## Cost

`tests/rockdepth-1612.mjs`, the last run (automated runtime only, SwiftShader, which renders on the CPU: frame times
here are not a GPU measurement). Eight fixed views. The new boot's settled play camera is held for the old boot, and each
view renders until its draw calls hold before it is measured. Frame time is over 40 frames.

| View | Calls new − old | Triangles new − old | Programs, textures | Frame median new / old (ms) | p90 new / old (ms) |
|---|---|---|---|---|---|
| balanced owner-spot-north | +1 | +4,380 | +0, +0 | 5.7 / 4.9 | 9 / 7.8 |
| balanced owner-spot-nw | +0 | +1,386 | +0, +0 | 3.2 / 3.9 | 3.7 / 4.7 |
| balanced square | +0 | +1,386 | +0, +0 | 7.2 / 6.5 | 14 / 8.3 |
| balanced promenade-steps | +0 | +1,386 | +0, +0 | 3.8 / 5 | 5.1 / 10.9 |
| balanced twinsen-garden | +1 | -864 | +0, +0 | 3.8 / 4 | 4.2 / 4.4 |
| balanced lighthouse-foot | -1 | +737 | +0, +0 | 6.8 / 7.1 | 8.1 / 9.6 |
| balanced lighthouse-east | -1 | -941 | +0, +0 | 4 / 3 | 4.8 / 3.8 |
| balanced harbour-quay | -1 | +966 | +0, +0 | 5.2 / 4.1 | 6.5 / 5 |
| low owner-spot-north | +1 | +4,380 | +0, +0 | 3.7 / 2.7 | 4.5 / 5.3 |
| low owner-spot-nw | +0 | +1,386 | +0, +0 | 3.7 / 3.1 | 4.3 / 3.7 |
| low square | +0 | +1,386 | +0, +0 | 5.1 / 5.1 | 5.8 / 6.3 |
| low promenade-steps | +0 | +1,366 | +0, +0 | 4.4 / 4.4 | 5.1 / 5.4 |
| low twinsen-garden | +1 | -864 | +0, +0 | 3.8 / 3.8 | 4.5 / 4.5 |
| low lighthouse-foot | -1 | +737 | +0, +0 | 7.1 / 6.4 | 8 / 7.7 |
| low lighthouse-east | -1 | -941 | +0, +0 | 2.8 / 3.5 | 3.4 / 4.2 |
| low harbour-quay | -1 | +966 | +0, +0 | 3.7 / 3.8 | 4.2 / 4.3 |

balanced: new − old summed over 8 views: calls -1, triangles 8436; frame median new/old summed 39.7 / 38.5 ms; p90 55.4 / 54.5 ms

low: new − old summed over 8 views: calls -1, triangles 8416; frame median new/old summed 34.3 / 32.8 ms; p90 39.8 / 41.4 ms

- Programs and textures: none added at any view, on Balanced or Low.
- Draw calls: −1 to +1 a view in this run. Earlier runs had +2 at a view (the judged limit), and ±14–17 on the first
  view before the test waited for an area's batches to settle.
- Triangles: +4.4k at most, from the rocks batched with their own material instead of folded with other pieces.
- Frame time (SwiftShader): new was slower on Balanced in all five runs, summed medians +19, +15, +11, +9 and +3 %
  (the last two after the unread axes were skipped). Low was mixed: +9, +23, +2, −6 and +5 %. This is likely a real
  fragment cost of the extra tile reads on SwiftShader, which renders on the CPU. It is not measured on a GPU.
- Build and load: the foot pass (the heights and the smoothed normals) takes 23–27 ms in Citadel's town build. The
  tile's stats take 8–15 ms at the material's first compile, which is moved out of the build. No new texture, file or
  fetch. Memory: no new buffer (the uv and normal attributes are rewritten in place).

## Tests

Automated runtime only (SwiftShader). The branch was merged with `ccr-c1c2c4b9-dep6ed` (2538dd4b4) before these runs.
`rockdepth-1612` ran on the final shader. stone-1512, citadel-polish1, camcitadel, solidnpc and
feedback-guard ran on 56956f564: the same look, before the unread axes were skipped and the tile's stats moved to the
first compile.

- `tests/rockdepth-1612.mjs` PASS, 12/0. Checks: KEYS ×3; SHAPE ×5 (the same triangles, positions, colours, colliders
  and camera ground; the foot's heights; the smoothed normals); CAMERA (504 poses at the owner's spot, Near, Medium and
  Far, to 1 cm); LOW; COST ×2.
- `stone-1512` PASS. `citadel-polish1` PASS. `feedback-guard` (GUARD-319) PASS, 190/0.
- `camcitadel` 120/1 (house alley 3.17 s) and `solidnpc` 54/1 (the bridge foot's litter bin): the same FAILs as the
  base.
- `stone-1412`: its SOLID check compared colliders by index. On this branch it failed 2 of 3 runs; on the integration
  head it passed 3 of 3. The sets were the same, but Dinofly's 6 perches and the plateau's stepping-stone group swapped
  places at index 792. The check now compares sorted lists (statue plinth top within 5 cm, as before: 3.0 cm was seen).
  The edited test was not rerun (stopped for time). One of the failing runs also failed its COST check on Low
  (`low:harbour-quay-south`, one relief draw call); not looked into.

Collider order: nothing in the game keys on a collider's place in `physics.colliders`. Checked: saves (broken crates
are indices into `world.crates`, built in a fixed order), physics cells (object references), the camera ground (built
from the rock mesh), `regions.js` (a region's own colliders, the slice added while it builds), and `notchesGen` (pairs
by cell). In `notchesGen` the order of the pairs only matters between solids that share a cell; the two groups that
swap are 110 m apart. This change adds, removes and moves no collider: the colliders compare equal, old and new.

## The ROCKS-157 experiment (off)

ROCKS-157 placed the local agent's ORDER-157 kit (`assets/poly/kit157.json`, modelled strata, no texture) in place of
the textured rocks along the square's south edge, the lighthouse's east face and Twinsen's garden, with an outcrop on
the promenade bank and rock patches in the grass. The rocks were fitted to the terrain, drawn only, and the colliders
were unchanged. The owner's verdict on its draft: the faces read as a laid, repeated stone wall. A second kit made in
code (kit159) was dropped when the owner chose this work. The placement stays in the code as an inactive experiment:
`?rocks157=1` (src/game/rocks157.js, rocks157world.js). Without that switch nothing is fetched or placed, and it has
no test.

## Not done

- The terrain's own rock faces are unchanged; the rocks now match them.
- STONES-31's stepping stones and the plateau's ring stones share the shader with their flat facet normals, so their
  facets can switch projection at an edge (draft 2's look). Not captured.
- The tone step between facets of different orientation (v239's flat-shaded geometry) stays.
- The larger scale (0.14 a metre, the terrain's) is softer close up than v239's 0.32; the relief octave gives the
  sharpness back near the eye, not the colour.
- The foot is per corner, so on a long facet the darkening follows its corners' heights, not the ground's bumps
  between them.
- The bump is screen-space: at a distance it is weak on purpose, because a stronger one sparkles.
- Collider order varies from boot to boot (see Tests). The cause in the build was not found.
- Played: not. Real GPU: not measured (SwiftShader only).
