# ROCKS-157: the kit's rocks in place of Citadel's textured cliff rocks by the paths

Registry row ROWNUM. Switch: off by default (v240's Citadel is v239's); `?rocks157=1` puts the rocks in (with
STONE-1512's look; `?stone1512=old` turns them off too); `?rocks157=old` is off. Evidence: automated runtime only
(SwiftShader).

The owner's photo from v238: by the square's south edge at the green-capped advert column, a big rock in front of the
camera, its texture stretched and blurry close up. STONE-1512 made the rocks warm grey and kept the follow camera off
them. This work puts the local agent's ORDER-157 kit (`assets/poly/kit157.json`, `KIT-157.md`: modelled strata,
ledges and cracks, baked AO, vertex colour, no texture) in place of the textured rocks where the player walks by.

The owner saw the draft (`captures/rocks-157/draft-old-new.jpg`) and chose "more natural, then put it in": the kit's
faces read as a laid, repeated stone wall rather than a cliff. ORDER-159 (the local agent) makes a more natural kit with
the same piece names and frames. Until then the placement ships off. The kit's file is one constant,
`KIT157_URL` in `src/game/rocks157.js`: kit159 goes in by that line alone. It is not looked for at run time,
because a missing file is a failed request.

## What is placed where

| Site | Pieces | What it replaces |
|---|---|---|
| The owner's spot: the square's south edge, the lower terrace's face over the earth band (x −62.2 … −46.2, z ≈ −21.8; 2.3 m to 6.0 m) | 4 cliff lengths + an outcrop at each end | the textured rocks along that face (3 rocks) |
| The lighthouse's foot: the plateau's east face over the lower path (−101.9, 85.4) to (−98.2, 91.8) | 2 cliff lengths + 2 end outcrops | 4 rocks |
| Twinsen's garden: the lower tier north of his yard (x −45.5 … −32.5, z ≈ 86) | 3 cliff lengths + 2 end outcrops | 5 rocks |
| The promenade: the bank between the promenade and Bug Street, by the flight (−68.6, −9.5) | 1 tall outcrop inside the old rock's footprint, never larger (the alley is 1 m off) | 1 rock |
| Flat rock in the grass (WA-12) by Twinsen's lane, the lighthouse plateau, the fort plateau | 9 rock patches, 6–11 cm proud | nothing (the terrain's flat rock under them) |

A cliff run is cut into lengths of the kit's 4 m straight cliff, each fitted to the ground under it: its foot 15 cm
under the low ground in front, its top 3 cm under the ground 1.1 m behind its face (no higher than 0.2 m over the high
ground), its face just in front of the steep slope at every height, at most 0.8 m out of the slope's foot, leaned back
up to 0.3 (run over rise) where the slope is gentle, its strata kept level. The joints between lengths take the larger
of the two lengths' needs, so the face is one broken line with no gaps.

Variation (the coordinator, after the draft): a seeded random per site, the same every load. Each cliff length is
mirrored every other one, turned up to 3.4° about its middle (then moved out by what its back end went in), its depth
scaled 0.9–1.15; each outcrop and patch turned up to ~14° more, scaled 0.9–1.15 (a patch in plan only), mirrored at
random. A draw that repeats its neighbour's mirror and scale is drawn again.

The lighthouse run first reached (−97.5, 93.0): its last length's cut end stood over the plateau's falling north-east
corner as a grey box (draft, `lh-top`). It now ends at (−98.2, 91.8), the end outcrop over the end.

## Colliders, paths, camera

No collider is added, moved or removed. The rocks' foot colliders (FEET-66B) are made from the old rocks before the
swap and stay. The terrain is the walked ground under every piece. The follow camera's ground (STONE-1512's
`camGround1512`) is rebuilt from the cliff rocks plus the new pieces' triangles, so the camera keeps off them as it
kept off the rocks.

## Cost

COSTTABLE

## Tests

TESTS

## Not done

- The kit's look. The faces read as regular grey strata, a laid wall (the owner's verdict on the draft). The variation
  softens the repeat but does not make a natural cliff. This is the reason it ships off. ORDER-159's kit is the fix.
- The cliff's top lip. Seen from above, from the terrace, it is the kit's flat light-grey top where the grass behind
  does not reach the face.
- Old textured rocks beyond the runs' ends stay (the lighthouse's north-east corner, the garden's upper tier, the square's
  upper tier at z ≈ −31). The sea cliffs and the far islands' silhouettes are unchanged on purpose.
- The scattered boulders (vegetation, instanced with their own colliders) are unchanged.
- Played: not. Listening: not applicable.
