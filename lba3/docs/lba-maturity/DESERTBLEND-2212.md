# DESERTBLEND-2212: Desert Island's rocks and palms from Blender, with baked soft shading

The owner, 22.12, asked what Blender could still improve and said yes to three things: natural rocks, better palms, soft
shading. Registry row 428. Branch `local/desertblend-2212`, from 8a0861278. Switch `?desertblend2212=old`; `=old-rocks`,
`=old-palms`, `=old-ao` turn off one part each; `=old-ringfar`, `=old-palmfar`, `=old-low` the light versions (below). Our own models; the original was looked at for proportions only.

Files:
- `tools/blender/desertblend2212_poly.py`: the generator (rocks, palms, the ring's layout, the AO bake);
  `desertblend2212_views.py`: its preview sheets; `desertblend2212_ground.mjs` / `.json`: the ring's ground and colliders,
  dumped from the running game.
- `tools/blender/desertblend2212_light.py`: the light versions, made from the finished kit; the full pieces stay as they are
  to the bit.
- `assets/poly/desertblend2212.json` (1,086 KB; 835 without the light versions): the kit, fetched with the desert like its other kits.
- `src/game/desertblend2212.js`: the reader. One-line hooks in `desertrim2112build.js`, `deserttown2build.js`, `desert.js`
  (`palm142`, `staticPalm`) and `props613.js`.

Make it again: `blender -b --factory-startup -P tools/blender/desertblend2212_poly.py -- assets/poly/desertblend2212.json [<preview dir>]`
(about a minute, Cycles on OptiX), then `blender -b --factory-startup -P tools/blender/desertblend2212_light.py -- assets/poly/desertblend2212.json`
(about four minutes, most of it the ring's foot).

## Rocks

Broken stone with every edge worn to a narrow bevel, and normals that keep the big faces flat. The ring took three rounds on
22.12: rounded blocks in a heap (the owner: LBA2's ring is a row of upright, pointed teeth); teeth on a smooth sheet (the
coordinator: the ridge under them must be worn and broken like them); then this one.

| Piece | Triangles | Where |
|---|---|---|
| spire, twin, hook, molar: the teeth, a tapering peak with a clear point, lower peaks grown onto it, a wide foot | 202, 201, 189, 220 | the north-west ring, 50 of them: on 35 of its 42 peaks (at the other 7 the ridge itself rises to the height), the rest along its land side and foot |
| ridgeN, W, M, S: the one ridge they grow out of | 8,028 together | under and between the teeth, all along the ring |
| spotA (the tower and its shoulders), spotB (the horn) | 309, 200 | the two spotted rocks by the domed house (the old: 315 each). Approved by the owner 22.12 |

- **The teeth** are laid out by the generator: one for each of `desertrim2112.js`'s peaks at the peak's height (the highest up
  to 0.3 m apart from one another, none over 3.3 m), eleven more on the land side so that no run is a level wall, and small
  ones along the foot. Of these 94, the 44 that the ridge covers are left out: 50 are drawn. Each is turned and sized to stay inside the ring's colliders where he could reach it.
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

## What it costs (22.12)

Counted in the installed Chrome at Balanced (the preset the game picks on this PC), four headings at each of 13 places: nine
of the stutter work's ten desert spots (its quay spot put him by the dig, so it is left out) and four more, the harbour quay,
the lawn's palms, the ring's plain and the Hacienda's palms. Main pass and shadow map apart.

| New against old, the middle of 52 views | Triangles, main pass | Triangles, the whole shadow map | Draw calls |
|---|---|---|---|
| The palms alone | +13.1 k, +4.6 % (at most +23.7 k) | +2.8 k, +3.1 % | +0, and +0 in the shadow map |
| Everything here | +15.3 k, +6.1 % (at most +27.0 k) | +3.7 k, +5.1 % | +0, and +0 in the shadow map |

That is chapter 4 with the pool full, from a loaded save: the dearest case (below).

The shadow map is cached: most frames draw little of it, and the column above is the cost of drawing it whole.

**Why the palms cost the same in every view, and what was done.** The lists of drawn meshes, switch on against off, showed
it: the still palms' fronds are one mesh over the whole island (224 by 184 m), drawn in all 52 views, 13,652 triangles
(3,381 with the old palms). The trunks were in the draw batches' cells, each palm's in its own. The fronds were too, until
the pool filled: its level recolours their material, and a batch lets go of a piece whose look changes, for good. The
material is now marked as the street lamps' glass is (`desert.js` `PALM142_LEAF`; `drawbatch.js` LOOK613, no engine change),
so the fronds are folded into their cells again, in their new colour, at the next arrival on the island. After leaving and
coming back, the pool full, at the same 52 views (the batches and the fronds):

| Middle of 52 views | Triangles, main pass | Draw calls |
|---|---|---|
| The mark on against off | -8.3 k (-13.7 k to +2.7 k) | -1 |
| The new palms, marked, against the old ones | +4.7 k (-3.4 k to +13.0 k) | -1 |

**Known and accepted (the cloud, 22.12); gone since 23.12, with the light versions:** a save made on the island after the pool filled loads with the fronds as one mesh,
as in the first table, until he leaves the island and comes back: the batches are built before the save's flags fill the
pool. An estimated 0.1 ms a frame at most (below; not measured on the GTX 1050). The load order in `main.js` stays as it is.

**Light versions, for far off and for Low:** made on 23.12, in their own chapter below.

**The kit's 835 KB** (it was 946; the light versions added 251 on 23.12): the ridge 431 KB, the ring's placing and shading 60, the teeth's shapes 32, the spotted
rocks 25, the palms 287. `desertblend2212_trim.py` leaves out what the game never reads or draws; what is drawn is the same
to the bit (the built geometry's hashes compared).

## On the v249 candidate (23.12, ce7e3483e merged in)

The ground under the ring is the same (`desertblend2212_ground.json` unchanged), so nothing was made again. Counted as above
against ce7e3483e itself, at 14 places (one more, the dig's east side), four headings each:

| New against ce7e3483e, the middle of 56 views | Triangles, main pass | Triangles, the whole shadow map | Draw calls |
|---|---|---|---|
| A save loaded on the island, the pool full | +13.9 k, +6.0 % | +3.4 k, +4.1 % | 0 |
| After leaving the island and coming back | +6.6 k, +2.8 % | +3.6 k, +4.0 % | -1 |

By the lists of drawn meshes, the batches and the fronds only (people walk in and out of the counts), after coming back:

| Place | Triangles, four headings | Draw calls |
|---|---|---|
| Dig | -2.8 k, -1.2 k, +9.4 k, +14.6 k | -1, 0, -1, -1 |
| Harbour quay | +6.2 k, +11.3 k, +11.5 k, +7.7 k | -1 each |
| North-west ring's plain | +8.6 k, +19.1 k, +9.7 k, +4.6 k | -1, 0, -1, -1 |
| Hacienda's approach, the most | +23.3 k, +6.9 k, +5.1 k, +18.4 k | +1, -1, -1, +1 |

The extra draw at the Hacienda's approach is the ring's northern cell (7,861 triangles), in view there; the old rocks' cell, 3 m
narrower, was culled. No palm or rock falls into a cell of another neighbourhood. The large shared cells grew by at most 2 m;
four small ones, each little more than a palm, by 3 to 4 m, the crown being wider.

The only ground painted here is under and round the ring (`desertrim2112.js` `rockHere`). Nothing is painted at the School's
forecourt or on the dig's ramps; the nearest palms stand 40 m from the School's middle and 43 m from the dig's.

## Light versions, far off and on Low (23.12)

What the owner approved stays near him: within 70 m of the ring and 80 m of a palm he sees the same shapes, and on High,
Balanced and Medium every shadow is the full piece's at any distance.

| | Whole | Light |
|---|---|---|
| The ring | 13,112 triangles, two draws (two cells) | 3,891, one draw; six parts, each left out when out of view |
| A palm | 1,044 to 1,182 | 272 to 297: 24 for a frond, one for each leaflet and side, so that its edge stays notched |

- **How.** The still palms went into the dry shrubs' batch (`kit.js` `LodBatch`), which is drawn anyway, so they cost no draw of
  their own; each is left out by itself when out of view. The ring has a batch of its own, made when the passes over the
  finished area are done (`regions.js` `finish`). The ground in front of it stays ground (23.12): `bank512.js` had drawn two
  triangles of the west shore's bank as the ring's rock, in the whole pieces only, so far off and on Low nothing was drawn
  there. The guard's BANK found it once it had the island with its files (KITWAIT-2312). The oasis's three swaying
  heads change with their trunks. Nothing in `kit.js`, `drawbatch.js` or `main.js` changed.
- **When.** By the nearer of him and the camera: light from 75 m of the ring and 85 m of a palm, whole again at 71 and 81. The
  4 m between keep it from flickering when he goes to and fro on the line. The ring changes as a whole.
- **Low** (and Auto's low tier) always draws the light ones and casts their shadows. Changing the preset in play changes them at
  the next frame, and the kept shadows are drawn again at once.
- **Shadows.** Where the shadow map is drawn live (High) a piece whose shadow cannot reach the view is left out, by the same
  measure `shadowcull.js` uses for the cells they came from. In 160 views at four hours of the day the picture is the same with
  and without that test.
- **A talk's camera** keeps clear of the ring and the palms by copies that are never drawn (`blendSight`).
- **The fronds' finish** is the shrubs' (roughness 0.85; it was 0.80). Side by side at sunset nothing shows: at most 16 to 20 of
  255 in a handful of pixels.
- **The light ring's foot** is raised wherever the full ring covers the ground, so that none of the old ground's paint shows
  through on Low.
- **Turned off:** `=old-ringfar`, `=old-palmfar`, `=old-low`; without WEBGL_multi_draw (or `?nobatch`) all is drawn as before.

**What was looked at** (1920 by 1080, High; pixels that change by more than 24 of 255 on the frame of the change, of 2.07
million):

| | Noon, middle and worst of the views | Sunset | Night |
|---|---|---|---|
| The ring at 70 m | 56, 930 | 8, 245 | 31, 477 |
| A palm at 80 m | 186, 1,099 | 157, 989 | 104, 658 |

- A palm at 60 m, as first proposed, changed 472 and 1,990 at noon and could be seen, so its line went out to 80 m.
- Filmed going towards and away from both, on foot (2 m/s) and on the strider (4 to 6 m/s), at noon, sunset and night: one change
  each time, on one frame, of 0 to 793 pixels (the ring) and up to about 500 (a palm), where the movement itself changes 15,000
  to 175,000. In the rows (`far-1`, `far-2`) it cannot be seen.
- Near him, old against new at nine places, at noon, sunset and night: the ring the same to one step of 255 in every pixel, the palms and their
  shadows the same but for the finish above; what else differs is a palm over 80 m away.
- The preset changed in play, High to Low, Balanced, Medium and back, and Low to High and back, at three places; a save loaded on High and on Low:
  the right pieces at once, the shadows never a frame late.

**What it costs now**, against ce7e3483e itself, counted as above at the same 14 places and four headings, 56 views a row. "Own" is the
batches, the ring and the palms only, from the lists of drawn meshes: people walk in and out of the whole counts.

| Middle (least to most) | Own triangles | Views above | Own draws | Whole shadow map, triangles | Its draws |
|---|---|---|---|---|---|
| Low, a loaded save | -4.3 k (-37.9 k to -0.9 k) | 0 of 56 | -2 (-4 to 0) | -0.5 k (-7.4 k to +0.1 k) | 0 (at most 0) |
| Low, after coming back | -4.3 k (-37.9 k to -0.9 k) | 0 of 56 | -2 (-4 to 0) | -0.4 k (-19.4 k to +0.1 k) | 0 (at most +2) |
| Balanced, a loaded save | -1.4 k (-37.3 k to +9.6 k) | 17 of 56 | -2 (-4 to 0) | +1.9 k, +1.6 % | -1 |
| Balanced, after coming back | -1.4 k (-37.3 k to +9.6 k) | 17 of 56 | -2 (-4 to 0) | +2.1 k, +1.8 % | -1 |
| High, a loaded save | -1.4 k (-37.3 k to +9.6 k) | 17 of 56 | -2 (-4 to 0) | +1.5 k, +1.0 % | 0 |
| High, after coming back | -1.4 k (-37.3 k to +9.6 k) | 17 of 56 | -2 (-4 to 0) | +1.0 k, +0.6 % | 0 |

- Before the light versions the same counts were +13.8 k (a loaded save, all 56 views above) and +6.6 k (after coming back) on Balanced and
  on Low. The palms' line at 80 m instead of 60 is in these numbers.
- **The save made after the pool filled** costs no more than coming back does now: the fronds are in the shrubs' batch from the start, whatever
  their colour. What was accepted on 22.12 ("Known and accepted", above) is gone.
- The Hacienda's approach: -1.1 k, +0.7 k, +0.5 k, -2.7 k by heading, and 1 to 3 draws fewer (it was +23.3 k, +6.9 k, +5.1 k, +18.4 k).
- Above on Balanced and High, the most: the lawn's palms +9.6 k (six palms close by), the quay street +8.3 k and the town's east +5.8 k,
  one heading each.
- The -37 k is one view, at the research post: a palm used to widen the dig's large shared cell so that all of it was drawn from there.
- On Balanced and Low the shadow map is kept between frames; the column is the cost of drawing it whole once.

## After a merge: does the ring need making again?

af0a94fd0 (DESERTBITS-2112) is merged in, and the ring is laid out on its new deck's ground and trimmed colliders.

The ring is the only piece that depends on the island: on the ground's heights between x -136 and -82, z -95 and -24, the
ring's colliders, the slots beside the deck, and `desertrim2112.js`'s peaks and runs. The palms and the spotted rocks depend
on nothing. After any merge that touches `desert.js` `heightFn`, `desertflat.js`, `desertrim2112*.js` or `desertbits2112.js`:

1. Run `SERVE=1 node tools/blender/desertblend2212_ground.mjs` (from `lba3/`). It writes `desertblend2212_ground.json` again.
2. If git shows no change in that file, and the peaks and runs are the same, nothing needs making again.
3. If it changed, run the generator (about a minute) and `desertblend2212_light.py`, then look at the ring again from the land side: the layout is drawn by
   lot from the ground, so a changed ground can move teeth.

## Tests

Automated runtime only, headless Chromium on the graphics card (RTX 4060), 22.12, on the shape the owner approved:

| Suite | Checks passed |
|---|---|
| desertblend2212 | 12/12 |
| desertrim2112 | 12/12 |
| desertbits2112 | 12/12 |
| desertgreen2112 | 15/15 |
| deserttown2 | 11/11 |
| chapter4 | 61/61 |
| module-parse | PASS |

All seven on the last state of the code, bc0deb0e4 (the smaller kit, the fronds' mark, the new check of the cells), the evening
of 22.12, each passing on its first run.

On the v249 candidate (merge 7eff7a3d2, 23.12): module-parse PASS, desertblend2212 12/12, desert-break 12/12, chapter4 62/62, each
on its first run.

With the light versions (23.12), each on its first run on the final code: module-parse PASS, desertblend2212 19/19 (seven new: what is whole
and light where, the change-over's line, the preset in play and in a loaded save, each switch), desertgreen2112 15/15, desertrim2112
12/12, desertbits2112 12/12, deserttown2 11/11, desert-break 12/12. chapter4 62/62 on the trial merge for v250 (local/trial2-v249-2312, e11bdc454).

- **A check that changed.** `desertblend2212` first asked that no rock stand more than 0.2 m outside the ring's colliders, and
  failed on the ridge's foot (0.47 m), on ground too steep to stand on. It now measures what matters: at every place he can
  stand beside the ring (2,069, every 0.15 m), how far the drawn rock rises over his feet. 10 of them over 3 cm, 0.20 m at
  the worst.
- **chapter4** first failed at the pump: its ball struck the gear beside the marked one, and the script took that for the hit.
  DESERTGREEN-2112's b9f3449d8, merged here, throws again; with it, all pass (in the run on bc0deb0e4 one throw struck the
  gear beside, the next the right one).

## Pictures

`lba3/captures/desertblend-2212/`, before on top, after below: the ring from the harbour arm, close and at the bell deck; the
spotted rocks; a palm close (eye level); the lawn; the oasis full; the islet. 9 and 10 are the Blender sheets.

`far-1`, `far-2`: the change-over of the ring and of a palm, the frame before, the change and the frame after; on foot towards and away, riding
towards and away, at noon; riding towards at sunset and at night. `far-3`: Low from close by, whole left, light right. `far-4`: the
fronds' finish at sunset, 0.80 left, 0.85 right.

`v249-1` to `v249-4`: the ring from the harbour arm and at the bell deck, the spotted rocks and the lawn again on the v249
candidate, same cameras. Left `?desertblend2212=old`, right on; noon above, night below.
