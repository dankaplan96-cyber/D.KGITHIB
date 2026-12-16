# STONE-1512: Citadel's open stone and ground gaps, and the new ground on the other islands

Registry row 369. Switch: `?stone1512=old` gives the build before this work (STONE-1412 as approved, draft 3).
`?stone1412=old` still gives the build before both. Evidence: automated runtime only (SwiftShader).

The owner approved STONE-1412's draft 3 and asked to continue in the same style:
- close Citadel's gaps that STONE-1412 left open (its doc, "Not done");
- carry the new ground to the other outdoor islands built on the same terrain shader, each in its own tones.

## Citadel's gaps

| Gap (STONE-1412, "Not done") | Before | Now | Where |
|---|---|---|---|
| The town plots' earth band along the paving | a straight line on the grass side | its grass side wanders (noise, less on a narrow band, never onto the paving), a ~0.13 m blend, patches of earth through the grass beside it; the paving's own line stays straight (kerbs stand on it) | `terrain.js` EDGE_CUT_1512 |
| The lilac flat-rock patches | WA-12's flat rock in the quiet granite, lilac | the same tile and line, in the stone family's warm grey at the same brightness | `terrain.js` uRockTop × hueK |
| Violet cliffs, outcrops and the cliffs' fallen rocks and boulders | violet | the same warm grey: the terrain's rock faces (uRockK) and the cliff rocks' material colour (folded into the batch's vertex colours) | `terrain.js`, `world.js` |
| House walls of black-and-white river cobbles (the harbour's two houses, Twinsen's house; Principal Island's rubble houses share the tile) | near-white domed pebbles in near-black joints | the same stones in the same places, a little less white and varied in tone, warm; a laid stone's flat face (height, normal strength 6.4, AO floor 0.8) instead of a dome; a warm mid-grey bed | `textures.js` rubbleHouse, `laid` |
| The lighthouse's quoins | grey (`#dcdde0` over the dressed stone: they read near-black against the white plaster) | light warm dressed stone (a linear tint over 1, a course in three lighter) | `lighthouse.js` |
| The promenade flight's side seen from the promenade's top | one near-black stepped face in the sea wall's shadow | each side faced, 1.2 cm out, with the walls' own masonry following the treads (drawn only) | `island.js` |

| The grass (owner, draft 1: "the grass doesn't look different") | one flat green field at follow-camera distance | broad patches (~9 m and ~3 m) with a painted edge: drier, lighter and warmer, or lusher and darker, or neither; ~0.5 m clumps; the tile and island tones stay underneath (`patch` in TONES1512, arithmetic only, with the detail: Balanced and up; Low keeps the plain grass). After draft 2 the owner chose "stronger": the isles and Principal Island at full strength, Citadel at 0.75 | `terrain.js` G15 grass |
| The earth band at the square's south edge (owner photo) | flat orange with round tan dots (the earth tile's spots at a near view) | the tile's spots calmed 75 % toward its own mean (every quality, Low included); broad drier/lighter and darker/cooler patches with a painted edge, ~0.3 m clods, then STONE-1412's grain on top | `terrain.js` G15 earth, `uDirtMean` |
| The light kerb stones at the plots (owner photo) | loose white blocks: each stone yawed and rolled at random, sat on its centre's height, gaps between | one continuous kerb in a warmer, darker stone: no jitter, each stone pitched to the slope between its ends, end to end; a slight tone step per stone; a run broken for under 0.9 m by something flat (not a post, a hatch, a crossing kerb or a change of level) laid on through | `town.js` kerbMesh, `world.js` gridKerbs |
| The camera against a cliff rock at the square's south edge (owner photo) | the follow camera stood inside a fallen rock (the rocks have no collider; the camera knew only the terrain and the masonry volumes), filling the view with the rock's texture at a few cm | the camera's ground now includes the cliff rocks' tops (a 0.5 m grid of the rock triangles' heights, built once, 498 cells in Citadel): the camera keeps its clearance over a rock as over the ground. Moved, not faded (the rocks are drawn in a merged batch). Along the south edge, 528 hero places and headings per Camera distance: Near, the old camera came within 1 m of a rock 25 times (closest 0.57 m), the new one never (closest 1.21 m); Medium, closest 1.03 → 1.22 m; Far, unchanged (1.96 m). The rock texture's scale (0.32 repeats per m) is unchanged: the stretch was the lens a few tenths of a metre from the rock. | `world.js` camGround1512, `main.js` |

The scattered boulders (vegetation.js `#9a9182`) were already warm grey and are unchanged.
No collider was added, moved or removed (tests/stone-1512.mjs SOLID).

## The other islands

Chapter order (`src/game/story/index.js`): the desert (chapters 4, 5, 14), the Hamalayi (6, 7), then the isles as side
trips, and Principal Island (17, 18). Zeelich has no Terrain (its ground is physics bricks) and the Lift Dock's ground is
not a splat terrain: not this shader.

| Island | Done | Why |
|---|---|---|
| Desert | skipped | Its ground is the sand tile; the grass is a thin ring at the oasis blended with sand, the earth about 1 %. With the new ground on, 0.18 % and 0.14 % of the pixels at the two views moved. It keeps the plain splat and no relief, at no cost. |
| Hamalayi | skipped | Its ground is snow drawn in the sand channel; no grass, and its trodden ways are soft earth gradients with no traced line. 0.12 % and 0.39 % of the pixels moved. The relief's pebbles landed on snow as dark specks. Kept as it was. |
| Principal Island (p68) | yes | The straight grass/earth cut softened and wandering; earth patches, grain and small stones; grass clumps and blades; 140 turf lips, 50 tufts, 47 pebble groups at the grass edges |
| Isles: Knartas, Mosquibee, the Nectar Orchard, the Old Watch, Celebration, Under Celebration, the Platform, Otringal | yes | The grass's and earth's detail (Otringal has no grass: its granite turf is unchanged). The Old Watch's lilac flat rock and cliff tile in the stone family's warm grey at the same brightness; every other isle keeps its rock's own colour (Mosquibee's red cliffs, Under Celebration's dark path, Celebration's and the Platform's rock). Relief only where a clean grass/earth line exists: Knartas 17 lips, 6 tufts, 9 pebble groups; none on the others (their grass meets rock, paving or the cliff) |

Tones: every island keeps its own grass and earth tiles and vertex colours; the detail multiplies them, so the orchard
stays a bright meadow, Principal Island its dark lawns, Mosquibee its olive grass. The relief kit's colours were made for
Citadel: on another island its green and brown are taken to that island's grass and earth (the tiles' means times the
terrain's vertex colour along the line, linear light; Principal Island's dark lawn ×0.35–0.38), the pebbles darkened with
a darker earth. On the islands the soft band is drawn only with the detail (Balanced and up); on Low the islands use the
plain cut and draw no relief.

## Cost

`tests/stone-1512.mjs` COST: 18 views, the same hero place and heading old (`?stone1512=old`) and new, noon, 1280×720, SwiftShader (CPU), the max of 4 frames for calls and triangles, the median and p90 of the frame time. Δ is new − old.

| View | Balanced calls Δ | tris Δ | programs Δ | median ms new / old | p90 ms new / old | Low calls Δ | tris Δ | programs Δ | median ms new / old | p90 ms new / old |
|---|---|---|---|---|---|---|---|---|---|---|
| harbour-quay | +0 | +94 | +0 | 10 / 9.4 | 15.3 / 14.8 | +0 | +94 | +0 | 7.2 / 7.6 | 11.7 / 10.6 |
| harbour-quay-south | +1 | +54 | +0 | 10.4 / 8.4 | 14.6 / 11.9 | -2 | -108 | +0 | 7 / 7.5 | 8.4 / 9.9 |
| promenade-steps | +0 | +94 | +0 | 7.7 / 6.3 | 10.1 / 7.8 | +0 | +94 | +0 | 6.2 / 6.1 | 7.4 / 7.1 |
| promenade-top | +0 | +94 | +0 | 6 / 6.5 | 11.8 / 11.6 | +0 | +94 | +0 | 5.9 / 5.3 | 9.1 / 6 |
| square | +0 | +94 | +0 | 7.7 / 7.2 | 9.9 / 8.8 | +4 | +494 | +0 | 7.6 / 7 | 8.8 / 8.2 |
| lane-stone-house | +0 | +12 | +0 | 5.7 / 5.4 | 6.4 / 6.6 | +0 | +12 | +0 | 4.8 / 5 | 6 / 5.8 |
| lane-twinsen-house | +0 | +0 | +0 | 7.6 / 7.1 | 12 / 10.6 | +0 | +0 | +0 | 8.2 / 7.7 | 11.2 / 8.9 |
| lighthouse-foot | +0 | +94 | +0 | 9.1 / 9.1 | 13.9 / 12.9 | +0 | +94 | +0 | 8.4 / 8.8 | 10.1 / 9.8 |
| desert-oasis | +0 | +0 | +0 | 5.3 / 5.6 | 9.2 / 10.3 | +0 | +0 | +0 | 5.1 / 5.2 | 6.4 / 6.7 |
| desert-track | +0 | +0 | +0 | 4.8 / 5 | 7.4 / 7.2 | +0 | +0 | +0 | 4 / 4.2 | 4.7 / 4.9 |
| hamalayi-landing | +0 | +0 | +0 | 4.1 / 3.9 | 6.2 / 5.3 | +0 | +0 | +0 | 3.9 / 3.8 | 7.2 / 4.7 |
| hamalayi-square | +0 | +0 | +0 | 5.4 / 5.1 | 6.1 / 6.6 | +0 | +0 | +0 | 4.5 / 4.5 | 5.1 / 7.9 |
| p68-quay | +1 | +17400 | -1 | 4.7 / 4.2 | 5.7 / 7.7 | +0 | +0 | +0 | 6.8 / 7.5 | 8.3 / 10.7 |
| p68-north | +1 | +13895 | -1 | 4.2 / 3.5 | 5.2 / 4.3 | +0 | +0 | +0 | 5.6 / 5.5 | 6.6 / 7.5 |
| orchard | +0 | +0 | +0 | 3.3 / 3.5 | 3.8 / 4.5 | +0 | +0 | +0 | 2.7 / 2.6 | 3.8 / 3.7 |
| oldwatch | +0 | +0 | +0 | 2.7 / 2.6 | 3.2 / 3.1 | +0 | +0 | +0 | 2.8 / 2.6 | 3.4 / 3.2 |
| mosquibee | +0 | +0 | +0 | 3.7 / 3.5 | 4.6 / 4.1 | +0 | +0 | +0 | 3.5 / 3.3 | 4 / 3.8 |
| knartas | +0 | +2823 | +0 | 3.2 / 4.1 | 4.1 / 5.1 | +0 | +0 | +0 | 3.5 / 3.3 | 4.1 / 3.8 |

Sums over the 18 views: Balanced calls +3, triangles +34,654, frame medians 105.6 / 100.4 ms (new / old); Low calls +2, triangles +774, 97.7 / 97.5 ms. Programs: never more than old (Principal Island one fewer). Textures 518 both; no texture added.

- The +94 triangles at Citadel's views on both qualities: the promenade flight's faced sides (82) and one kerb stone laid through a gap (12). Low's +4 calls / +494 at the square and −2 / −108 at the quay's south are the walkers (they move between the two boots).
- Principal Island on Balanced: the relief (140 lips, 50 tufts, 47 pebble groups), +1 call, +13.9k–17.4k triangles; Knartas +2.8k. None on Low.
- Frame time: on SwiftShader the shader's arithmetic is paid on the CPU, the grass's patches and the earth's clods are measurable there: +5 % summed on Balanced (105.6 vs 100.4 ms), new higher at most Citadel and Principal Island views (+0.3–2 ms), about +0.2 % on Low. No GPU measured.
- Loading: the relief's build 102.8 ms on Principal Island, 22.6 ms on Knartas, once, when the island is built. The camera's rock grid: one pass over the cliff rocks' triangles at Citadel's build (498 cells), not timed separately.


## Tests (automated runtime only, SwiftShader)

On the branch merged with the integration tip 1ff14ed3d, `SERVE=1 node tests/X.mjs`, one browser at a time.

| Suite | Result |
|---|---|
| `stone-1512` (new) | PASS: KEYS ×3 (Citadel and every isle and Principal Island on the new program; the desert and the Hamalayi unchanged), RELIEF ×3, LOW, SOLID ×2 (12,753 colliders old and new, none differing; ground heights the same on 11 islands), COST |
| `stone-1412` | PASS |
| `zislands` | 13/0 |
| `p68-saves` | PASS |
| `module-parse`, `dialogue-check` | PASS |
| `solidnpc` | 54/1: the litter bin / street sign, the known baseline FAIL (STONE-1412's row; not rerun old on this branch) |
| `isles204` | 9/4: Ballastra's night lamps, the same 4 FAILs as the base run before this work (an earlier log; Ballastra has no splat terrain) |
| `camcitadel` | 60/1: house alley, heading north-east, the arm under 5 m for 3.17 s (≤ 3 s). The same FAIL with `QUERY=stone1512=old` (3.10 s old, 3.17 s new) |
| `path-ends` | 4/1: a 0.39 m GAP at Citadel (-125.3, 44.3). The same FAIL with `QUERY=stone1512=old`: not this work (one kerb gap is laid through in all Citadel: x −53.25, z −17.42, 0.7 m, the owner's spot) |
| `feedback-guard` (all chapters) | 189/1: ch09 TALKVIEW, zr_tuppa behind a merged batch at Zeelich (2398, 6.5): a talk-shot case like registry rows 149/178; `CHAPTERS=9` alone passes 10/0 new and 10/0 with `FG_QUERY='&stone1512=old'`, so it is intermittent; Zeelich's ground is not changed by this work |


## Pictures

`captures/stone-1512/`, old left (`?stone1512=old`), new right, noon, the Follow camera, Balanced, automated runtime only (SwiftShader):
- `citadel-1.jpg`: the harbour quay ×2, the promenade flight, the promenade's top, the square.
- `citadel-2.jpg`: the stone house's lane, Twinsen's house, the lighthouse's foot.
- `citadel-closeups.jpg`: native-pixel crops of the lighthouse's quoins and foot and the river-cobble walls.
- `owner-spot.jpg`, `owner-spot-kerb.jpg`: the owner's photo spot (the square's south edge by the advert column), Follow at Near, 1000×960; the kerb and the earth in a native-pixel crop.
- `final-grass.jpg`: the grass at the Citadel square, Principal Island, the orchard, the Old Watch, Mosquibee (after the owner's "stronger").
- `islands-1.jpg` (Principal Island, Knartas), `islands-2.jpg` (Mosquibee, the orchard, the Old Watch), `islands-3.jpg` (Otringal, Celebration, Under Celebration, the Platform): two views each.
- Drafts as sent: `draft-1.jpg`; `draft-2-*.jpg` (the grass before "stronger", the owner's spot before the kerb gap was laid through).


## Not done

- The Old Watch's flat rock: its tile now takes the warm grey, but the isle's terrain vertex colour there is still violet, so the patch reads mauve-brown, not grey (the isle's colour function, not the rock tile).
- `tests/stone-1512.mjs` and the cost table ran before the rock hue was narrowed to the Old Watch (a uniform's value; no program, call or triangle changes).
- Otringal and the Platform: under 0.4 % of the pixels moved at their two views each; no visible change (Otringal has no grass; the Platform's is a thin strip, its rock keeps its colour).
- The desert and the Hamalayi: skipped (above).
- The cliff rocks' texture scale (0.32 repeats per m) is unchanged; a near camera still sees it soft, now never closer than ~1.2 m.
- Low adds 94 triangles at Citadel's views (the flight's faced sides, one bridged kerb stone); no call, no program.
- Principal Island's relief costs 102.8 ms once at its build.
- No GPU measurement: SwiftShader only. Not played; no listening involved.

