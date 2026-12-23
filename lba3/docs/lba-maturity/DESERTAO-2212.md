# DESERTAO-2212: soft baked shade on Desert Island's pieces built in code

22.12. The owner approved the plan, then the strength ("exactly this look everywhere"). Registry row 432.

| Switch | What it takes away |
|---|---|
| `?desertao2212=old` | all of it |
| `?hachouse2212=old` | the shade on the Hacienda's two houses only |
| `?harbourao2212=old` | the harbour's |
| `?townao2212=old` | the town's walls and lanes |

## What is shaded

| Area | Pieces | Triangles as built | Shaded |
|---|---|---|---|
| Hacienda | the courtyard's walls, the window and gateway frames and sills, the fountain, the cobbles and kerb; the two houses' walls, parapets and roofs | 7,310 | 9,877 |
| Harbour | the quay ring's floors, copings, two ramps and faces, the channel's quay, the west arm's body | 238 | 974 |
| Town | the lanes' paving and kerbs, the ten walls between two levels | 2,540 | 1,883 |
| Together | | 10,088 | 12,734 (1.26 times) |

The harbour is over 1.5 times its own count: its walls were two triangles each, which cannot hold a line of shade at the
foot. The town has fewer than before, because its paving's flat cells are joined.

The ground takes its share in its own vertex colours, a point a metre: the courtyard's earth (`deserthac2112.js`
`hacShade`) and the ground at the foot of the quay and the town's walls (`desertaoground.js`). Both read the plans
themselves, so they move with them, and no second surface lies on the ground.

**Not shaded:**
- the water, the shrub and the iron lattice;
- the iron door in the courtyard (it slides open: a baked outline would stay on the wall);
- the shutters and the bar's ajar door (they give the walls no shade either);
- the courtyard walls' and the town walls' copings (they shade the wall under them; they lie in the open);
- the bollards, the lawns' low edging, the white blocks, the crane and the plaza's stair;
- the town's houses, the spotted rocks and the palms (DESERTHOUSES and DESERTBLEND bake their own);
- the waterline: the sea is no floor to the bake, so no dark band runs along it.

## How it is made

1. `tools/blender/desertao2212_export.mjs` takes the pieces from the running game (`aobake.js` `AoSet`), cut finely
   where shade may fall.
2. `tools/blender/desertao2212_bake.py` bakes them in Cycles (OptiX, 512 samples): 0.8 m reach for walls and paving,
   0.5 m for small pieces. Factor = max(0.38, 1 − 0.5 · (1 − ao)^0.85) on the sRGB scale: a little gentler than AO-155's
   0.62. The lowest that came out is 0.52.
3. `thin()` then takes out every point that neither the shape nor the shade needs. At every seen point the shade stays
   within 0.045 of the baked one (0.012 where the bake is light, so open ground does not change).
4. The result is `src/game/desertao2212data.js`, 259 KB of text, never edited by hand.

**In the game** the pieces are built by the same code as before. Once the texture pass (`engine/tex1712.js`) has settled
their textures, `layShades` swaps in the shaded triangles; places and textures are read from the pieces as built.

## The check, and the fallback

- The data carries a print of every piece and everything that shades it. **One of them changed by about 2 mm or more,
  added or taken away: that whole area is built as without the bake**, never with a wrong shade. The ground's own share
  stays, as it follows the plan.
- The same if the data cannot be read. The full house is always built first; the shade only replaces its triangles.
- `tests/desertao2212.mjs` fails when an area has fallen back. Bake again with the two commands at the top of the export
  tool.
- **After a merge:** the town's print takes the solids beside the lanes (footprint and height, not the houses' models) and the
  ground there. DESERTHOUSES-2212's new models did not trip it. A house moved, or the ground changed at the lanes, does: the
  town is then unshaded until it is baked again (two commands, about two minutes).

## Cost

Measured on 2fa0e4293 (Automated runtime, headless Chromium on the RTX 4060, 1280×720, `base-07-dig`), two fresh browsers
each way in turn. Other agents were working at the time, so times are only rough.

| | `?desertao2212=old` | Shaded |
|---|---|---|
| Draw calls, the courtyard | 45 / 45 | 45 / 45 |
| Draw calls, the harbour plaza | 132 / 133 | 132 / 131 |
| Draw calls, the Hacienda's front | 44 / 44 | 43 / 43 |
| Triangles drawn, the courtyard | 78,479 | 81,068 |
| Its own work while the island is built | 0 | 48 / 42 ms |
| The whole island's build | 3.9 / 2.8 s | 2.8 / 3.8 s (no difference to be seen) |
| Memory in use after a clean-up | 318.3 / 307.1 MB | 318.5 / 307.6 MB |
| The scene's geometry, together | 817.2 MB | 816.2 MB |

- **The file:** `desertao2212data.js`, 259 KB as text. It loads with the game's other code. A missing file would stop the game
  from starting, as any missing source file would.
- **No second copy is kept:** each area's data is dropped once it is laid, and so are the triangles it replaces.
- **Draw calls:** a shaded material keeps the place in the draw order of the one it stands for (`ordOf`, one line in
  `engine/drawbatch.js`), so the pieces join the same batches.

## Tests

On 2fa0e4293 (Automated runtime, headless Chromium on the RTX 4060, one suite at a time):

| Suite | Result |
|---|---|
| `module-parse` | PASS (825 files) |
| `desertao2212` | 15/15 |
| `desertao2212` with `?hachouse2212=old` | 15/15 |
| `desertown2112` | 17/17 (check 1 now finds the quay's floor inside the batch it joined; the quay did not change for it) |
| `deserttown2` | 11/11 |
| `desertrooms2112` | 40/40 |
| `deserthouses2212` | 38/38 |
| `deserthac2112` | 14/14 |
| `harbourflat2012` | 6/6 |
| `desertbits2112` | 12/12 |
| `chapter4` | first run 49/61, rerun 61/61 |

`chapter4`'s first run: the ball thrown at the wind-pump's jammed gear struck a sound gear beside it (its count of wrong
guesses went from 1 to 2), and the pump stayed jammed for the checks after it. DESERTPATHS-2112's first run lost 12 checks at
the same gear before this work. This work does not touch the pump, its targets or the ball. The throw is not steady in the
suite; why it sometimes strikes the neighbour was not looked into.

After the merge of local/deserthouses-2212 (2466397cf: Brosk's mark, tests, docs): module-parse PASS, `desertao2212` 15/15. The
others were not run again.

## The hours, at Low and High

22.12, on the merge 79a823104 (Automated runtime, headless Chromium on the RTX 4060, 1280×720), the sky pinned to dawn, noon,
sunset, dusk and night, with and without `?desertao2212=old`: the courtyard from three places, the plaza, the quay lane and the
lane by S35. Also noon and night with no shadow map (`?low613=old`).

- **Not doubled with the real shadow:** the sun that casts shadows keeps one direction at every hour (only its colour and
  strength change), so no long low shadow meets the shade. At Low and High the shade looks the same.
- **No seam** between shaded and unshaded pieces was seen. The thin straight line across the lane's paving by S35 at dusk and night is
  there with `?desertao2212=old` too.
- **The plaza and the lanes:** at most 0.14 % of the picture falls to near black (luma under 10 of 255) at any hour.
- **The courtyard's unlit corner at night** is the one place where the shade comes out stronger than at noon: the wall is
  almost black before it, and the darkest 2 % of the picture keeps about half its light, against about two thirds at noon. 2.2 % of the picture
  goes from very dark to near black (2.7 % with no shadow map). It stays soft and the corner still reads. Left as approved.

**Not checked:** frame rate; Medium and Balanced; the desktop app; chapters after 4; the GTX 1050 laptop.

## On the v249 candidate and the final houses

23.12, ce7e3483e and ff6028f4f merged. The print did its work: the harbour came up unshaded ("changed: floors"), because
DESERTSEAM-2112 laid the quay's copings 1 cm lower and ran the floor to the edge behind the ferry's board. Only the harbour was baked
again (935 to 974 triangles). The town's and the Hacienda's pieces, solids and ground came out of the export exactly as before, and
their data is byte for byte the same.

The houses' inner boxes (cast their shadow, never drawn) are not in the bake: it is given the lanes' and walls' own triangles, the
solids of the physics beside them and the ground's heights, never a house's model. The houses' own shade is their model's.

## Pictures (`captures/desertao-2212/`, before over after)

The play camera, with the still shadows: `courtyard`, `front`, `harbour-plaza`, `harbour-lane`, `town-terrace`,
`town-lane-houses` (the lane between the new houses). Without them (a picture taken straight after a step leaves the still
shadows out: DESERTHOUSES' doc): `apron`, and the review cameras' `window`, `fountain`, `houses`, `harbour-basin`.

## The next pieces, not begun

| Piece | How | What it would gain |
|---|---|---|
| The School's two coffins (`desertbits2112build.js` `COFFIN`) | one kit piece placed twice: bake it once in its own frame with the ground under it; its cloth and stone already take vertex colours | the most: the lid's steps, the figure on the lid and the foot are flat now |
| The bell deck (same file, `buildDeck`) | an `AoSet` of its own: the deck's underside, beams, piles and the gate's foot; no shade at the waterline | little from the play camera, which looks down on the boards; the gate's foot and the log over the bell would show |
| The plaza's stair | stands on the shaded paving but is flat itself; its steps come from `stair1812` | small, seen from the plaza |
