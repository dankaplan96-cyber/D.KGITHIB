# STONE-1512: Citadel's open stone and ground gaps, and the new ground on the other islands

Registry row ROWNUM. Switch: `?stone1512=old` gives the build before this work (STONE-1412 as approved, draft 3).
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

| The grass (owner, draft 1: "the grass doesn't look different") | one flat green field at follow-camera distance | broad patches (~9 m and ~3 m) with a painted edge: drier, lighter and warmer, or lusher and darker, or neither; ~0.5 m clumps; the tile and island tones stay underneath (`patch` in TONES1512, every quality, arithmetic only) | `terrain.js` G15 grass |
| The earth band at the square's south edge (owner photo) | flat orange with round tan dots (the earth tile's spots at a near view) | the tile's spots calmed 75 % toward its own mean; broad drier/lighter and darker/cooler patches with a painted edge, ~0.3 m clods, then STONE-1412's grain on top | `terrain.js` G15 earth, `uDirtMean` |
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
| Isles: Knartas, Mosquibee, the Nectar Orchard, the Old Watch, Celebration, Under Celebration, the Platform, Otringal | yes | The grass's and earth's detail (Otringal has no grass: its granite turf is unchanged). Relief only where a clean grass/earth line exists: Knartas 17 lips, 6 tufts, 9 pebble groups; none on the others (their grass meets rock, paving or the cliff) |

Tones: every island keeps its own grass and earth tiles and vertex colours; the detail multiplies them, so the orchard
stays a bright meadow, Principal Island its dark lawns, Mosquibee its olive grass. The relief kit's colours were made for
Citadel: on another island its green and brown are taken to that island's grass and earth (the tiles' means times the
terrain's vertex colour along the line, linear light; Principal Island's dark lawn ×0.35–0.38), the pebbles darkened with
a darker earth. On the islands the soft band is drawn only with the detail (Balanced and up); on Low the islands use the
plain cut and draw no relief.

## Cost

COSTTABLE

## Tests (automated runtime only, SwiftShader)

TESTS

## Pictures

PICTURES

## Not done

NOTDONE
