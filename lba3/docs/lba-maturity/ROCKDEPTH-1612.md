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

| Part | Before (v239) | Now |
|---|---|---|
| Projection | Each facet's UVs along its own horizontal and height (a cap by world XZ). A slanted facet took the tile stretched along its slope. | The tile by world position from the three axes, blended by the facet's normal (power 4), at the same 0.32 repeats a metre. No facet is stretched. |
| Close detail | One octave, about 160 texels a metre. Blurry at 1.5 m. | A second, finer octave of the same tile (×3.7, on the facet's main axis), faded in from 10 m to 3 m from the eye. Its mean is divided out, so it adds grain, not light or dark. Off on Low (`world.js` setDetail). |
| Crevices | The tile's own dark lines | The tile's dark lines and pits deeper and its light planes a little lighter. A factor read once from the tile's pixels keeps its mean. |
| Tops and undersides | Vertex shade by facet (0.78–1.1) | Also: facets turned up up to 16 % lighter, turned down up to 12 % darker |
| Relief | None in the shader (the tile's painted relief, DEPTH-LOOK paint) | A bump from the tile's light and dark (three's screen-space bump on its luminance): weak far, stronger within 10 m |
| Foot | None | Darker (to 0.7) within 0.8 m of the ground. Each corner's height over the ground is written into its uv's x once Citadel is built. The shader no longer reads uv as a texture coordinate, so no attribute is added. The stones that share the material get 99 (no foot). |

STONE-1512's warm grey (the material's colour) stays the mid tone at the same brightness. The mean colour of the rock
regions at the play camera moved by 1–2 % (table below). Only the damp foot is meant to darken.

Batching: the main pass draws the rocks in drawbatch.js's per-cell batches, as in v239. A material with its own shader
code was left out of those batches. The rocks were then drawn whole, about +10k triangles at the owner's spot.
drawbatch.js now accepts `userData.batchSafe`, a builder's word that its shader reads world space only (a batch's
vertices are in the area's space and its model matrix is the area's, so world space is unchanged). The rocks' material
sets it. Since v239 they are no longer folded into the texture-array twin; they are drawn with their own material in
their cells.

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

- The terrain's own rock faces (the terrain shader's triplanar rock under and between the rocks) are unchanged. At the
  close view they are most of the picture. Their tile is drawn at the same scale and reads the same as before.
- The foot is per corner, so on a long facet the darkening follows its corners' heights, not the ground's bumps
  between them.
- The bump is screen-space: at a distance it is weak on purpose, because a stronger one sparkles.
- Played: not. Real GPU: not measured (SwiftShader only).
