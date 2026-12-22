# DESERTBLEND-2212: Desert Island's rocks and palms from Blender, with baked soft shading

The owner, 22.12, asked what Blender could still improve and said yes to three things: natural rocks, better palms, soft
shading. Registry row 428. Branch `local/desertblend-2212`, from 8a0861278. Switch `?desertblend2212=old`; `=old-rocks`,
`=old-palms`, `=old-ao` turn off one part each. Our own models; the original was looked at for proportions only.

Files:
- `tools/blender/desertblend2212_poly.py`: the generator (rocks, palms, the ring's layout, the AO bake);
  `desertblend2212_views.py`: its preview sheets; `desertblend2212_ground.mjs` / `.json`: the ring's ground and colliders,
  dumped from the running game.
- `assets/poly/desertblend2212.json` (351 KB): the kit, fetched with the desert like its other kits.
- `src/game/desertblend2212.js`: the reader. One-line hooks in `desertrim2112build.js`, `deserttown2build.js`, `desert.js`
  (`palm142`, `staticPalm`) and `props613.js`.

Make it again: `blender -b --factory-startup -P tools/blender/desertblend2212_poly.py -- assets/poly/desertblend2212.json [<preview dir>]`
(about a minute, Cycles on OptiX).

## Rocks

A rock is two or three chunks of broken stone: upright faces that spread toward the foot, a tilted top, corners knocked off.
The tall chunks are split along one common tilt into two beds, the upper one slid a little. Every edge is worn to a narrow
bevel, and the normals keep the big faces flat.

| Piece | Triangles | Where |
|---|---|---|
| crag, massif, ledge, boulder, fin, twins, stones | 195, 246, 181, 88, 205, 196, 155 | the north-west ring: 78 rocks, 11,767 triangles before what lies under the ground is left out (the old shards: about 5,000) |
| spotA (the tower and its shoulders), spotB (the horn) | 309, 200 | the two spotted rocks by the domed house (the old: 315 each) |

- **The ring** is laid out by the generator: a rock on each of `desertrim2112.js`'s peaks, at the peak's height, turned and
  sized so it stays inside the ring's colliders where he could reach it; then smaller ones where the ground lay bare. The
  outline, heights, gaps, colliders and the ground are untouched.
- **Its colour** is the cliff's own texture and nearly the terrain's tint, drawn larger and at under half its contrast, so the
  faces are calm. One material, as before.
- **The spotted rocks** keep their places, heights, colliders and our leopard drawing. The drawing now runs round each chunk
  instead of being cut at every face.

## Palms

Six, in the three heights the palms already had (trunks 5.0, 5.6 and 4.4 m): green A to C, curved; dry A to C, straw and
straighter. A trunk with ring scars and leaf stubs; seven to nine folded fronds in two tiers, cut into leaflets, with a top
and an underside; two to five old leaves hanging; nuts on the green ones. 1,044 to 1,182 triangles each (the old:
286).

- Every palm of the island: the oasis, the lawn, the plaza, the compound, the park, and DESERTGREEN-2112's twelve. Same spots,
  same turns, the same trunk colliders. The full crown stands up to about half a metre higher than the old flat one.
- The oasis's three still sway, and its level still tints the leaves from straw to green.

## Soft shading

Cycles ambient occlusion, 512 samples, 1.6 m reach, in the kit as its own number a vertex, so `=old-ao` can leave it out. The
ring's is baked with the whole ring standing on its own ground: rock against rock against ground. A corner is read a quarter
of the way into its triangle (AO-155), so a seam's shadow stays by the seam.

### What would gain most next (listed only; those branches are still in tests)

1. **The Hacienda's courtyard walls and their arched windows** (`deserthac2112build.js`, `local/deserthac-2112`). The walls are
   large flat faces: the foot, the underside of the coping, the depth of the arched openings behind the lattice. The faces
   have corners only at their outline, so they need a few more points first: a row along the foot, one under the coping and
   a ring round each opening. About 300 triangles more for both walls.
2. **The fountain planter** (same file). A pale box with a rim, water and a planter in it: the inside under the rim, the foot on
   the paving, the planter's root. It is made of plain boxes; one extra row at the foot is enough.
3. **The School's two coffins** (`desertbits2112build.js` `COFFIN`, `local/desertbits-2112`). Already shaded by a rule in code
   (darker in the seams and at the foot). A bake would add what the rule cannot know: under the arms, round the ball, the hood
   and the beard, the feet. It has points enough. One geometry, baked once, used by all.
4. **The bell deck** (same file). Dark thin timbers over the water: the piles under the planks and the braces' joints gain a
   little. Last.

How, for all four: build the pieces in the running game, write each as geometry with its spot's ground, bake with this
generator's `bake()`, and store only one shading byte a vertex, looked up by position when the piece is built. The code-built
geometry stays the source, and a piece that has changed since simply stays unshaded. The walls, the fountain and the deck's
materials need vertex colours on (`vc`), which makes one new material for each that is shared with something unshaded.

## When this meets `local/desertbits-2112`

That branch moves the bell deck and trims the ring's colliders beside it (`offDeck`), and touches the same line of
`desertrim2112build.js` (keep both: its colliders, this branch's `blendRing`). After the merge run
`tools/blender/desertblend2212_ground.mjs` and the generator again, so the rocks beside the deck follow the new colliders.

## Tests

TESTS

## Pictures

`lba3/captures/desertblend-2212/`, before on top, after below: the ring from the harbour arm, close and at the bell deck; the
spotted rocks; a palm close (eye level); the lawn; the oasis full; the islet. 9 and 10 are the Blender sheets.
