# DESERTBLEND-2212: Desert Island's rocks and palms from Blender, with baked soft shading

The owner, 22.12, asked what Blender could still improve and said yes to three things: natural rocks, better palms, soft
shading. Registry row 428. Branch `local/desertblend-2212`, from 8a0861278. Switch `?desertblend2212=old`; `=old-rocks`,
`=old-palms`, `=old-ao` turn off one part each. Our own models; the original was looked at for proportions only.

Files:
- `tools/blender/desertblend2212_poly.py`: the generator (rocks, palms, the ring's layout, the AO bake);
  `desertblend2212_views.py`: its preview sheets; `desertblend2212_ground.mjs` / `.json`: the ring's ground and colliders,
  dumped from the running game.
- `assets/poly/desertblend2212.json` (946 KB): the kit, fetched with the desert like its other kits.
- `src/game/desertblend2212.js`: the reader. One-line hooks in `desertrim2112build.js`, `deserttown2build.js`, `desert.js`
  (`palm142`, `staticPalm`) and `props613.js`.

Make it again: `blender -b --factory-startup -P tools/blender/desertblend2212_poly.py -- assets/poly/desertblend2212.json [<preview dir>]`
(about a minute, Cycles on OptiX).

## Rocks

Broken stone with every edge worn to a narrow bevel, and normals that keep the big faces flat. The ring took three rounds on
22.12: rounded blocks in a heap (the owner: LBA2's ring is a row of upright, pointed teeth); teeth on a smooth sheet (the
coordinator: the ridge under them must be worn and broken like them); then this one.

| Piece | Triangles | Where |
|---|---|---|
| spire, twin, hook, molar: the teeth, a tapering peak with a clear point, lower peaks grown onto it, a wide foot | 202, 201, 189, 220 | the north-west ring, 94 of them: one on each of its 42 peaks, the rest rising from its foot |
| ridgeN, W, M, S: the one ridge they grow out of | 9,486 together | under and between the teeth, all along the ring |
| spotA (the tower and its shoulders), spotB (the horn) | 309, 200 | the two spotted rocks by the domed house (the old: 315 each). Approved by the owner 22.12 |

- **The teeth** are laid out by the generator: one on each of `desertrim2112.js`'s peaks at the peak's height (the highest up
  to 0.3 m apart from one another, none over 3.3 m), eleven more on the land side so that no run is a level wall, and small
  ones along the foot. Each is turned and sized to stay inside the ring's colliders where he could reach it.
- **The ridge** is carved as one surface over the ring's raised ground: broken planes with steps between them, worn beds on
  one tilt, drawn up round every tooth. At its edge it goes into the ground, so nothing sticks out over the sand, and none of
  the old speckled ground shows. On the land side the terrain's rock paint now stops under it (`desertrim2112.js` `rockHere`;
  as before with the old rocks).
- **Drawn:** 13,114 triangles in the game, what lies buried left out (the old shards: about 5,000), in one material as before.
  The outline, gaps, colliders and the ground's heights are untouched.
- **Its colour** is the cliff's own texture and nearly the terrain's tint, drawn larger and at under half its contrast, so the
  faces are calm. One material, as before.
- **Left as it is** (approved by the owner 22.12): from the sea, a brown strip of the terrain's old rock paint shows at the
  waterline in places.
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

### What would gain most next (listed only, not built)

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

## After a merge: does the ring need making again?

af0a94fd0 (DESERTBITS-2112) is merged in, and the ring is laid out on its new deck's ground and trimmed colliders.

The ring is the only piece that depends on the island: on the ground's heights between x -136 and -82, z -95 and -24, the
ring's colliders, the slots beside the deck, and `desertrim2112.js`'s peaks and runs. The palms and the spotted rocks depend
on nothing. After any merge that touches `desert.js` `heightFn`, `desertflat.js`, `desertrim2112*.js` or `desertbits2112.js`:

1. Run `SERVE=1 node tools/blender/desertblend2212_ground.mjs` (from `lba3/`). It writes `desertblend2212_ground.json` again.
2. If git shows no change in that file, and the peaks and runs are the same, nothing needs making again.
3. If it changed, run the generator (about a minute), then look at the ring again from the land side: the layout is drawn by
   lot from the ground, so a changed ground can move teeth.

## Tests

Automated runtime only, headless Chromium on the graphics card (RTX 4060), 22.12, on the shape the owner approved:

| Suite | Checks passed |
|---|---|
| desertblend2212 | 11/11 |
| desertrim2112 | 12/12 |
| desertbits2112 | 12/12 |
| desertgreen2112 | 15/15 |
| deserttown2 | 11/11 |
| chapter4 | 61/61 |
| module-parse | PASS |

- **A check that changed.** `desertblend2212` first asked that no rock stand more than 0.2 m outside the ring's colliders, and
  failed on the ridge's foot (0.47 m), on ground too steep to stand on. It now measures what matters: at every place he can
  stand beside the ring (2,069, every 0.15 m), how far the drawn rock rises over his feet. 10 of them over 3 cm, 0.20 m at
  the worst.
- **chapter4** first failed at the pump: its ball struck the gear beside the marked one, and the script took that for the hit.
  DESERTGREEN-2112's b9f3449d8, merged here, throws again; with it, all pass.

## Pictures

`lba3/captures/desertblend-2212/`, before on top, after below: the ring from the harbour arm, close and at the bell deck; the
spotted rocks; a palm close (eye level); the lawn; the oasis full; the islet. 9 and 10 are the Blender sheets.
