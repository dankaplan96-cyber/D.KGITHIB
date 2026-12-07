# NATURE-142: plants and nature props (ORDER-142)

Built in Blender: `tools/blender/nature142_poly.py` → `assets/poly/nature142.json` (+ `art/blender/nature142/nature142.blend`),
read with `kitpack.js` (`makeKit('assets/poly/nature142.json', 'nature142')`). Review shots: `captures/nature142/{desert,gardens,wild,shore}.jpg`
(kit shots, Twinsen for scale). Nothing in the game changes until the cloud places them; each piece keeps its old maker's frame.

**Budget:** many-copy pieces take half: small 150, medium 300. Every kind comes in three variants (`name0..2`) so a row does not
repeat: pick `i % 3` as the vegetation does today (`i % nv`). Total 30 pieces, 4,864 tris, nothing over.

## Region by region: what read as plain shapes

| Region | Old (file) | Old build | New |
|---|---|---|---|
| Desert | shrubs (`desert.js` ~1158, ~700 instanced) | one icosahedron flattened to 0.55, olive or khaki | **shrub0-2** (108-138): a low clump of 3-4 lumpy leaf domes, dry twigs; the old middle was 0.1 above ground, the new foot is at 0 |
| Desert | still palms (`desert.js` palmTrunkG/frondG 553/558, staticPalm 1805) | nine stacked 8-sided cylinders, flat frond fans | **palm0-2** (286): ringed, leaning trunk, 7 fronds folded along the midrib (both sides), dates; 5.0 / 5.6 / 4.4 m |
| Desert | cacti (`desert.js` 1175) | cylinder, sphere, arm cylinders | already rebuilt in ORDER-130: `props130` **cactus0-2**, not yet placed; reused, not redone |
| Ballastra | reed beds (`gardens.js` reedGeo, 3 stages) | 10/14/20 three-sided cylinders | **reeds0-2** (144 / 192 / 296): bent blades in the stage's colour, cattails on the full stage; same 2.4 × 1.8 bed |
| Ballastra | flower beds (`gardens.js` flowerGeo, 3 stages) | 3-sided stems, sphere heads | **flowers0-2** (280 / 294 / 294): stems, leaves, five-petal heads with an eye (buds at stage 0); same bed |
| Ballastra | herb pots (`look.js` 342) | lathe pot, sphere herb | **herbPot0-2** (132 / 108 / 112): basil, rosemary, trailing mint in clay pots |
| Citadel (P179) | mushroom rings (`npcs179world.js` 28) | spheres on 5-sided cylinders | **mushroomRing0-2** (234): nine mushrooms with gills, tan / red with flecks / pale; same ring radius 0.42-0.54 |
| Every path | stones by the paths | none | **pathRock0-2** (88-128): grey, lichen-topped, the Desert's warm grey |
| Hamalayi | snow-capped stones | none (bare grey) | **snowRock0-2** (56-96): dark granite, snow on the top and run down one side |
| Beaches | driftwood | none | **driftwood0-2** (54-62): bleached, worn, a stub branch, half in the sand |
| Beaches | shells | none | **shells0-2** (128-144): scallops and whelks, a 0.8 m scatter |

Left as they are:
- Zeelich's puff trees (`zeelich.js` 2488) are gold, two variants, noisy blobs, and already read as designed.
- The Hamalayi's pines are the shared vegetation pine with FIX-195's snow, already in two LODs.
- Ballastra's hanging weed is too small to matter.

## Notes for placing
- Vegetation: `i % 3` picks the variant. Keep the old random draws so nothing else moves (the ORDER-140 lesson: a new draw shifts every later piece).
- The shrubs replace an instanced mesh (`cullInstances`): the three variants need three instanced sets, or one set per variant with the list split by `i % 3`.
- Colliders: as the old ones (a shrub's `cyl` r 0.45·s; palms' trunk).

## Checks
- Built in Blender 5.3; nothing over budget. Faces checked in the shots (the scallops' facing was fixed after the first shot).
- Not run: no game run, no in-place shots, no measurements (Blender work only, as asked).
