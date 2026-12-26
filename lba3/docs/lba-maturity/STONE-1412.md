# STONE-1412: Citadel's one stone family and ground with depth

FEEDBACK-REGISTRY row 364. The owner, 14.12:
- "the stones are not uniform": a photo of the harbour quay, its retaining wall and its steps;
- "the grass and the earth look too flat";
- later, on the first draft: "the transition between the earth and the grass is too sharp; the grass has no texture,
  and neither does the earth". He approved the third draft ("good, continue").

He also approved putting the local agent's kits ORDER-153 (stone) and ORDER-154 (grass and earth) into Citadel.

Everything is on by default. `?stone1412=old` gives the build before it: the kits are not fetched and the old materials
are used.

Evidence: automated runtime only (SwiftShader, Playwright, 1280×720, Balanced and Low, noon, follow camera, new game).
No one has played it.

## What changed

| Role | Before | Now | Where |
|---|---|---|---|
| Walls (promenade sea, south and inland walls, lawn walls, quay basin, pier walls) | fort stone tinted blue `#e6eaf2`, blue shade lift | the same texture, warm tint `#f6dcbe`, warm shade lift `#5e5246` | `island.js` wallMat |
| Asylum climb's cheeks and retaining walls | near-black grey blocks (`MAT.stone('grey')`) | the walls' fort stone and warm tones | `lba1places.js` asylumSteps |
| Pier deck | dressed stone `#c8c2b8`, small olive blocks | the quay's slabs (cobble tile 3.2 m) | `island.js` pier |
| Promenade flight, lawn steps, plateau stair, lighthouse door step and flight | brown checker cobbles, pebble mosaic, painted boxes | ORDER-153's `stepsFlight3` step fitted to each step (one tread, light nosing, dark body) | `kitsteps1412.js`, `island.js`, `lighthouse.js` |
| Copings, the square's ring steps | | kept (already the light tone; the curved ring has no kit piece) | |
| Grass/earth edge | a ruled line | noise moves the line by up to about ±0.6 m; a ~0.3 m blend; patches of earth show through the grass near the edge; the grass darkens over its last 0.4 m | `terrain.js` LAWN_SPLIT_1412 (Citadel's terrain only) |
| Grass | one flat tile | light and dark clumps, a hue drift, a second finer blade read | `terrain.js` |
| Earth | one flat tile | tone patches, grain from a second read, a few small warm stones | `terrain.js` |
| Ground relief | none | ORDER-154: 13 tuft clumps (three left out in PATHBITS-2412: something solid has come to their places), 18 pebble groups, in the small-detail pools (not drawn on Low). The 79 path lips went with EDGELIP-1612, the 8 cart-rut pieces with PATHBITS-2412 | `world.js` |

No collider was added or moved. Colliders: 5,731 in old and new, the same boxes (tests/stone-1412.mjs SOLID).

## Cost (measured, same build, same 8 views)

Draw calls and triangles: one frame at each view, the most of 10 frames (`renderer.info`, reset each frame).
Programs: the renderer's count after warm-up. Base = the commit before this work (a separate worktree); Old =
`?stone1412=old` on this work; New = this work.

| | Base | Old | New | New − Old |
|---|---|---|---|---|
| Balanced: draw calls, sum of 8 views | 1,377 | 1,382 | 1,385 | +3 (−4 … +3 per view) |
| Balanced: triangles, sum of 8 views | 3,748.4k | 3,749.1k | 3,761.9k | +12.8k (+0.1k … +6.2k per view) |
| Low: draw calls, sum of 8 views | 1,244 | 1,244 | 1,241 | −3 (−1 … +1 per view) |
| Low: triangles, sum of 8 views | 3,496.1k | 3,496.1k | 3,503.3k | +7.2k |
| The relief's own draw calls (its pools shown − hidden, same frame) | | | 0–3 a view (Balanced), 0 (Low) | |
| Shader programs (Balanced / Low) | 98 / 194 | 98 / 194 | 98 / 194 | 0 |
| Textures, geometries, JS heap | 518, 1,553, 853 MB | the same | 518, 1,557, 853 MB | +4 geometries |
| Kit files fetched | none | none | kit153.json, kit154.json (~35 ms each) | |
| Ground relief build | | | 28–45 ms | |

Base, Old and the New column above are from the build before the merge of row 363 and before the last cuts. The build as
committed, at the same views (one boot): Balanced 1,384 calls and 3,761.8k triangles; Low 1,239 calls and 3,503.2k
triangles; programs 98 / 194, textures 518, geometries 1,557, heap 853 MB. In one run of `tests/stone-1412.mjs` (new
and old booted one after the other), new − old summed over the eight views is +8 calls on Balanced and −3 on Low. The
relief's own calls are 0–3 a view. The rest is people walking.

Between Base and Old, the calls at a view differ by up to 4 from run to run (people walking); Old matches Base in
programs, textures, colliders and kits, and in pixels except for moving people, water and birds (under 2.4 % of pixels
differ by more than 8 levels).

Frame time (`G.frame` wall time, SwiftShader, 1280×720, 60 frames per view, median, new / old, three new–old pairs
booted one after the other; pairs 3 and 4 before the Low skip, pair 5 the build as committed). The same build moves its
median by up to ~2 ms from one run to the next.

| View | Balanced pair 3 | pair 4 | pair 5 | Low pair 3 | pair 4 | pair 5 |
|---|---|---|---|---|---|---|
| promenade-steps | 12.0 / 10.7 | 11.4 / 10.5 | 12.5 / 12.5 | 9.7 / 6.3 | 6.1 / 7.1 | 6.3 / 7.7 |
| square | 13.3 / 10.1 | 10.5 / 9.5 | 9.0 / 10.7 | 13.6 / 9.7 | 8.9 / 10.0 | 9.2 / 8.5 |
| lane-twinsen-house | 11.0 / 9.2 | 10.0 / 8.2 | 10.3 / 9.4 | 9.6 / 7.6 | 8.5 / 7.1 | 7.3 / 7.3 |
| lighthouse-foot | 13.8 / 13.0 | 11.8 / 14.0 | 12.0 / 13.1 | 11.1 / 14.2 | 10.6 / 10.2 | 11.3 / 9.8 |

Read: at most views the difference is within the noise. The view with the most grass and earth on screen
(lane-twinsen-house) is slower at Balanced in every pair, by +0.9 to +1.8 ms (about +10–20 % on SwiftShader, a CPU
rasteriser that is unusually sensitive to per-pixel arithmetic). On Low the ground's detail is skipped, and the last
pair shows 0.0 ms there. A first version computed the noise on every terrain pixel. It was cut so the band's noise
runs only within reach of a grass/soil edge and a stone's shape only in a stone's cell. No GPU measurement was made.

Frame tails (90th percentile of the same 60 frames, new / old, Balanced): lane-twinsen-house 15.8 / 11.4, 12.7 / 12.0,
15.9 / 15.3; square 18.5 / 13.3, 13.5 / 11.7, 10.9 / 14.3; promenade-steps 16.0 / 18.0, 19.0 / 15.5, 20.9 / 20.0;
lighthouse-foot 18.2 / 21.0, 18.0 / 19.0, 19.4 / 19.5. Low, lane-twinsen-house: 16.2 / 9.6 (before the skip), 10.1 / 8.6,
8.9 / 9.2. Sixty frames give a rough tail, not a 99th percentile. Apart from pair 3, the tails move with the run-to-run noise.

What was cut to stay inside the budget:
- the relief pieces share the grass pool's material (the kit's own material compiled one more program);
- the kit's grass fringe over the path is left out (R6 keeps route edges calm);
- no molehills (one more pool, one more draw);
- on Low the relief pools draw nothing, and the terrain skips the grass's and the earth's detail (a uniform; the soft
  band stays).

## Tests (automated runtime only, SwiftShader; final runs on the build as committed, after the merge)

| Suite | Result |
|---|---|
| `tests/stone-1412.mjs` (new against `?stone1412=old`) | 8/0 + 1 visual: PASS |
| feedback-guard, all 18 chapters (Citadel comes back in many) | 190/0: PASS |
| citadel-polish1, citadel-polish2 | PASS |
| citadel-structures (notice board), solidnpc (litter bin / street sign), camcitadel (house alley), asylum (the marks' lines), pier-pocket (`?stuck301=old`) | one FAIL each, the same FAIL on the baseline commit and, for solidnpc, in `?stone1412=old` too |
| walkers | 37/1: "the hero was never moved". Garrick, walking his round past the square, brushes Twinsen about 0.2 m aside at t ≈ 230 s. The merged origin head without this work (9f730f6af) fails the same way, with the same push to the millimetre ([0.112, −0.215]), and `?stone1412=old` failed in 1 of 3 boots. It came with the merge, not this work. It belongs to the residents' avoidance (walkers.js). The run before the merge passed 38/0 |
| module-parse, dialogue-check | PASS |

solidnpc once failed two Sphero head-on checks in new mode. A rerun of new and old showed only the litter-bin / sign FAIL.

## Pictures

`captures/stone-1412/sheet.jpg`: six views, old on the left and new on the right (harbour quay south, promenade steps,
promenade top, the lane by the stone house, the lane by Twinsen's house, the lighthouse's foot).
`captures/stone-1412/sheet-more.jpg`: the harbour quay north and the square.
The after shots are from the build as committed (after the shader cuts, the Low skip and the still stones). Against the
draft-3 shots the owner approved, they differ in 0.1–1.1 % of pixels (more than 8 levels) at seven views and 3.2 % on
the square, where every differing pixel is on a walking person (looked at); the other views were compared by numbers only.
The before shots (`?stone1412=old`) are from the build before the merge of row 363. Old mode does not change with this
work's later commits. The still stones (their geometry moved down and their matrix up) are Source only: the pictures
show them in the same place, but nothing measured them over time.

## AO-155

Not used. Its `_ao.json` files are for the Dome 118 and shuttle kits and the Citadel cart bench (`props138_citadel`).
None of these are Citadel's stones or ground. The kits used here already carry their own soft AO in their vertex
colours (KIT-153, KIT-154).

## Not done (open gaps)

- The lilac flag patches (the cargo ground at the harbour, the lane by Twinsen's house, the lighthouse path) are the
  terrain's flat rock (WA-12's wild-ground rock drawn with the quiet granite tile), not a prop. Changing them changes
  the island's splat, which the scatter also reads, so they are left as they are.
- House walls of black-and-white river cobbles (the harbour's two houses, Twinsen's house) and the lighthouse's black
  quoins: buildings, not quay, wall or step; not changed.
- Violet natural rock (outcrops and cliffs) and the three boulder kinds: not changed (STONES-152 left the cliffs open).
- The town plots' earth band along the paving keeps its straight edge (LAWN-EDGES' band); only the lawn/soil edge is
  soft.
- The promenade flight's side, seen from the promenade top, is one dark face in the sea wall's shadow (before: a stepped
  brown side).
- Other islands' ground is unchanged (Citadel first).
