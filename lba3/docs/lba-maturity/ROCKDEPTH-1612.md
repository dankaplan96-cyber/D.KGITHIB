# ROCKDEPTH-1612: Citadel's own rocks with texture and depth

Registry row 371. Switch: on by default; `?rockdepth=old` gives v239's rocks exactly. `?stone1512=old` turns it off
with the rest of STONE-1512. Evidence: automated runtime only (SwiftShader).

The owner's photo from v238: by the square's south edge at the green-capped advert column, a big rock in front of the
camera, its texture stretched and blurry close up. STONE-1512 made the rocks warm grey and kept the follow camera off
them. ROCKS-157 then tried modelled rock pieces in their place (below). After its drafts the owner chose to keep the
original rocks, with their v239 shapes and places, and to give them texture and depth.

## What changed

A shader change on the cliff rocks' one material (`src/game/rockdepth.js`, applied in `world.js` after STONE-1512's
colour). The material is the merged batch of cliffs.js `buildCliffRocks`. It is shared with STONES-31's stepping stones
and the plateau's ring stones, which get the same look. No geometry, collider, texture or draw call is added.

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

`captures/rockdepth-1612/` (old v239 left, new right, noon, the play camera at Medium):

- `owner-spot.jpg`: the owner's spot, and the same edge from the north-west
- `garden-lighthouse.jpg`: Twinsen's garden back cliff, the lighthouse's east face
- `close.jpg`: a held camera at about 1.5 m from the rock by the owner's spot

## Cost

COSTTABLE

## Tests

TESTS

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
- The tone step between facets of different orientation (v239's flat-shaded geometry) stays.
- The larger scale (0.14 a metre, the terrain's) is softer close up than v239's 0.32; the relief octave gives the
  sharpness back near the eye, not the colour.
- The foot is per corner, so on a long facet the darkening follows its corners' heights, not the ground's bumps
  between them.
- The bump is screen-space: at a distance it is weak on purpose, because a stronger one sparkles.
- Played: not. Real GPU: not measured (SwiftShader only).
