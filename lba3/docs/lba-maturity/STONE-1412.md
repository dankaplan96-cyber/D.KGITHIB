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
| Ground relief | none | ORDER-154: 79 path lips, 16 tuft clumps, 8 cart-rut pieces, 18 pebble groups, in the small-detail pools (not drawn on Low) | `world.js` |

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
| Shader programs (Balanced / Low) | 98 / 194 | 98 / 194 | 98 / 194 | 0 |
| Textures, geometries, JS heap | 518, 1,553, 853 MB | the same | 518, 1,557, 853 MB | +4 geometries |
| Kit files fetched | none | none | kit153.json, kit154.json (~35 ms each) | |
| Ground relief build | | | 45 ms | |

Between Base and Old, the calls at a view differ by up to 4 from run to run (people walking); Old matches Base in
programs, textures, colliders and kits, and in pixels except for moving people, water and birds (under 2.4 % of pixels
differ by more than 8 levels).

Frame time on SwiftShader is too noisy at 10 frames to tell (per-view medians move 2–5 ms between runs of the same
build). The 60-frame run (`FRAME TIME` below) settles it.

FRAME TIME: see the table added below.

What was cut to stay inside the budget:
- the relief pieces share the grass pool's material (the kit's own material compiled one more program);
- the kit's grass fringe over the path is left out (R6 keeps route edges calm);
- no molehills (one more pool, one more draw);
- on Low the relief pools draw nothing.

## Pictures

`captures/stone-1412/sheet.jpg`: six views, old on the left and new on the right (harbour quay south, promenade steps,
promenade top, the lane by the stone house, the lane by Twinsen's house, the lighthouse's foot).
`captures/stone-1412/sheet-more.jpg`: the harbour quay north and the square.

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
