# NATURE-142: plants and nature props (ORDER-142)

Built in Blender: `tools/blender/nature142_poly.py` → `assets/poly/nature142.json` (+ `art/blender/nature142/nature142.blend`),
read with `kitpack.js` (`makeKit('assets/poly/nature142.json', 'nature142')`). Review shots: `captures/nature142/{desert,gardens,wild,shore}.jpg`
(kit shots, Twinsen for scale). The pieces with no old maker are placed ("In the game", below); the others change nothing until they are placed; each piece keeps its old maker's frame.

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

## In the game (first slice)
The pieces that replace no old maker are placed; nothing existing is swapped or moved. On by default; `?nature142=old` (and
`?props613=old`) is the game as it was. Nothing is saved, so every save loads on both sides of the switch.

**Code.** `src/game/nature142.js` (the kit and the switch), `src/game/nature142world.js` (the placing), `props613.js` (kit `142`
in `KITS`; `kitsFor613` fetches it with the desert, the Hamalayi, Zeelich and the isles, never at the game's start), `main.js`
(`buildRegionNature142` after the area's cast is made, at startup and in `regionBuilt`; an area built before the kit came is
dressed when it comes), `hamalayi.js` (one line: its kept places and walks on `R.dress`). One merged mesh an area on the shared
vertex-colour material: one draw, no texture, no light.

**Rule.** 2,600 draws an area from its own seed (no `Math.random`); a draw is kept where
- the ground is the area's own, finite, level within 12 cm under the piece, and the right kind: snow (not rock, a trodden way
  or the basin's ice), sand 1.2–4.6 m from the water at 0.2–1.1 m, or ground that is not paved;
- it is off the walks (the desert's tracks and yacht route, the Hamalayi's `PATHS` and trails, an isle's route, Zeelich's
  street, square and yard) and 1.5 m clear of every door, exit, person's place and leg between two stops, sign, prop, wall and
  jar, and 2.5 m from a drop;
- there is room to stand round it (`containers.js pieceRoom`), and no other of these within 7–9 m.

Path rocks only by a path or a house; snow rocks by a walk first, then on open snow. Every other rock has a smaller one
against it (one clump). A rock stands 3 cm + 13 % of its height in the ground, at the height the terrain is drawn at. Rocks
get a round collider (`block`: an obstacle, never a step) and a row in `R.smallThings`; driftwood (0.25 m) and shells none.

| Area | Placed | Cap | Draws left out, by the first rule that refused them |
|---|---|---|---|
| Hamalayi | 22 snowRock | 22 | not snow 558, by another thing 86, kept place 83, on a walk 44, too near another 27, a person's place or walk 7, by a drop 4, not the ground 4 |
| Desert | 12 pathRock (0 and 2 only), 5 driftwood, 2 shells | 12 / 5 / 5 | not by a path or a house 308, beach or water 103, not sand by the water 77, paved 55, on a track 52, not level 45, by another thing 10, too near another 10, kept place 9, not the ground 6, by a drop 4, a person's place or walk 4 |
| Zeelich | 8 pathRock | 8 | not the ground (roofs, decks) 112, paved 49, by another thing 7, not level 7, too near another 7, a person's place 4, kept place 2, by a drop 1 |
| Otringal | 6 pathRock | 6 | off the land 177, not by a path or a house 128, paved 97, not level 55, by another thing 21, too near another 5, by a drop 4 |
| Knartas | 6 pathRock | 6 | off the land 1088, not by a path or a house 356, not level 228, paved 109, by another thing 99, too near another 40, a person's place or walk 9 |
| Platform | 6 pathRock | 6 | off the land 944, not by a path or a house 528, paved 150, not level 116, too near another 54, by another thing 35, on a walk 15 |
| Mosquibee | 4 pathRock | 6 | off the land 1496, not by a path or a house 759, not level 177, by another thing 39, paved 34, on a walk 31, too near another 30, a person's place or walk 13 |
| Undergas | 2 pathRock | 6 | not by a path or a house 1316, off the land 981, paved 202, not level 61, too near another 14, kept place 10, on a walk 9 |
| Orchard | 1 pathRock | 6 | off the land 1559, not by a path or a house 823, not level 88, on a walk 48, paved 42, by another thing 27, a person's place or walk 11 |
| Old Watch | 1 pathRock | 6 | off the land 1887, not by a path or a house 498, on a walk 81, paved 64, not level 41, a person's place or walk 13 |
| Celebration | 0 | 6 | off the land 1068, not by a path or a house 905, paved 332, not level 256, by another thing 37 |
| Lift Dock | 0 | 6 | off the land 2179, not by a path or a house 126, on a walk 122, paved 105, not the ground (decks) 65 |

(A draw that is refused is counted once; draws not reached once an area's cap is full are not counted.)

75 pieces, 6,574 triangles in all (88–1,630 an area). `SERVE=1 node tools/nature142-areas.mjs` prints the places and every
refusal. Three shells short of the cap: no level sand free beside that driftwood.

**Looked at and changed** (the sheets, `captures/nature142/<area>/sheet-*.jpg`, before `?nature142=old` | after):
- the moss-topped `pathRock1` read as a green lump on the desert's sand: the desert takes `pathRock0` and `pathRock2` only;
- every rock stood on its rounded foot with a line of shadow under it: sunk as above;
- two Zeelich rocks stood on the spaceport's deck plates beyond the island: the ground there is refused;
- a Hamalayi rock stood half in a snow drift that has no collider: the village's own dressing (`R.dress.placed`) is kept off;
- a rock's foot on a paving's kerb (the Building Company's isle): 0.7 m off any paving.
Left as it is: the Hamalayi's `snowRock2` at (35.6, 19.0) reads lifted in its picture; measured, its foot is 23 cm under the
drawn snow (the cast shadow is offset).

**Not yet** (they replace an old maker, so they are a swap and need a like-for-like check each): `shrub0-2` (the desert's
instanced shrubs), `palm0-2`, `reeds0-2`, `flowers0-2`, `herbPot0-2`, `mushroomRing0-2`. Also not placed: path rocks in
Ballastra (stone and water, no open ground), anything on Citadel (its beach was not looked at) and on Principal Island
(stage 6 has its own driftwood).

**Checks** (automated runtime only, SwiftShader; nothing played by a person, no frame-rate measurement):
- `tests/stuck-sweep.mjs` over the ten areas with pieces, `KITS=1`: PASS, 0 trapped, 17 notches listed, 0 new; without
  `KITS=1`: the same. `KITS=1` is new: without it the sweep builds an area on the spot and sweeps it in the same task, before
  a kit fetched with the area has come, so what is placed from a kit (this, DRESS-139) can be missing (Zeelich, the first
  area, was swept bare in every run without it). The first `KITS=1` run failed on two wedges, the run with `?nature142=old`
  on two: three spots in all, none this change's (the same colliders within 3 m with `?nature142=old`, the nearest piece
  11.9, 34.6 and 49.6 m off; two are the pockets of entries already on the known list, met 0.8 and 1.2 m from them). They
  are on the known list as open (`tests/fixtures/stuck-sweep-known.json`), not fixed.
- `tests/props613.mjs` 53 functional + 16 visual PASS (its new run loads with `&nature142=old`, as with `&dress139=old`).
- `tests/solidnpc.mjs`: 55/55 with the pieces, 55/55 with `?nature142=old`; one earlier run with the pieces failed four
  checks at a Sphero on Citadel (where nothing of this is placed) and did not repeat.
- `tests/dialogue-check.mjs` PASS (no new text).
- `tests/feedback-guard.mjs`: 164 PASS, 1 FAIL (ch16 SCENE, the known intermittent one; chapter 16 alone
  then passed 7/7). registry row 242.
- Cost of placing, once at an area's build: 8–81 ms an area in SwiftShader (the Hamalayi and the desert the most). No
  frame-time or memory measurement was made: one more draw an area, no texture.

## Part 2: the swaps (v236)
The pieces that replace an old maker, in the old one's places, turns, sizes and colliders, keeping every random draw (nothing
else moves). On by default; `?nature142b=old` (also `?nature142=old`, `?props613=old`) is the game exactly as after the first
slice (Ballastra then does not fetch the kit). Nothing is saved.

**Code.** `nature142.js` (`N142B`), `props613.js` (`geo142b`, `piece142Slot`; Ballastra's groups fetch the kit), `kit.js`
(`cullInstances`: an item's own `geo`, a variant, in the same batch), `desert.js` (shrubs, the oasis's and the old places'
palms), `ballastra/gardens.js` (reed and flower beds), `npcs179world.js` (Zed's rings).
- Shrubs: `shrub0-2` by the draw's number (`i % 3`) in the one instanced batch (one draw), on the shared vertex-colour material;
  the old olive / khaki as a white / drier tint; foot 4 cm in the sand; collider r 0.45 s as before, top at the clump (0.5 s).
- Palms: `palm0-2` x 1.12 (their mean height is the old 6 m crown top). Trunk and dates on the shared material; fronds on one
  leaf material of their own that the oasis's level tints, as the old fronds' colour was (`setLevel`). The oasis's crowns sway
  about the trunk's top. Collider: the trunk's foot (r 0.24 x scale, was 0.3 s), top at the crown.
- Reeds and flowers: `reeds0-2` / `flowers0-2` are the three stages, on the same 2.4 x 1.8 bed, merged into each stage's batch.
- Zed's rings: `mushroomRing0-1`, same ring and turn. Citadel fetches no nature kit (nothing more at the game's start): a ring
  built before the kit came is the old one in its own small kit, swapped when an area that brings the kit is built.
- Cacti: already placed by PROPS-613 (`props130` cactus0-2, both loops at `desert.js` ~1190); nothing to do.

| Piece | Area | Count | View: draws / tris, before → after | Verdict |
|---|---|---|---|---|
| shrub0-2 | Desert | every shrub (3 variants) | close: 344 / 514,097 → 343 / 515,313; wide: 129 / 213,752 → 131 / 214,704 | swapped |
| palm0-2 | Desert, the oasis | 9 | 320 / 387,272 → 318 / 383,896 | swapped |
| palm0-2 | Desert, the old places | 16 | plaza: 157 / 285,812 → 157 / 286,712; corral: 440 / 581,916 → 438 / 583,142 | swapped |
| reeds0-2 | Ballastra, Water Gardens | 16 beds x 3 stages | (with the flowers) stage 0: 124 / 318,463 → 124 / 317,023; stage 1: 124 / 326,691 → 124 / 323,691 | swapped; ask (sparser blades) |
| flowers0-2 | Ballastra, Water Gardens | 16 beds x 3 stages | stage 2: 123 / 333,351 → 123 / 330,131 | swapped |
| mushroomRing0-1 | Citadel | 2 | ring 0: 93 / 338,584 → 95 / 338,692; ring 1: 101 / 377,644 → 103 / 377,752 | swapped (+2 draws: the late-swap kit) |
| herbPot0-2 | Ballastra (harbour, arches, gardens) | 35 | not measured | swapped (the user's choice, 10.12): x 1.9, as wide as the ORDER-133 pot; `ballastra/look.js` herbPot, kind % 3; the callers' colliders unchanged; `?nature142b=old`: ORDER-133's. Picture `captures/nature142b/herb-pair.jpg` (`tools/nature142b-herb.mjs`): Ballastra's three groups built, 0 page errors, the pot's collider still there (automated runtime only, SwiftShader) |
| cactus0-2 | Desert | as placed | n/a | already swapped (PROPS-613) |

Draws and triangles: one render of the view, shadow pass included, the least of three (`tools/nature142b-shots.mjs`,
`captures/nature142b/measure-{before,after}.json`). Pictures: `captures/nature142b/sheet.jpg` (before left, after right,
deviceScaleFactor 2), `captures/nature142b/ask.jpg` (`tools/nature142b-ask.mjs`; the herb pots are added for the picture only).

**Looked at** (the single pictures, 2560x1440): the palms read as palms (ringed trunks, folded fronds, dates) at the oasis and
the plaza; the flowers have open heads; the shrubs read as low clumps with twigs, not stones; Zed's rings about the same. To
ask the user: the herb pots (kept); the full reed beds have fewer, thinner blades than the old ones (swapped).
Not done: a palm by the beach in the wide shrub view is not one of these makers (unchanged); no frame-time or memory measurement.

**Checks** (automated runtime only, SwiftShader): stuck-sweep `ONLY=desert AT=3332,43,0.7 MAXR=12 KITS=1`: 1645 cells,
0 trapped, 0 notches, PASS. `tests/props613.mjs` (loads with `&nature142=old`, so part 2 is off on both its sides): cut off
at the run's 595 s limit before its verdict; one visual FAIL printed before that, Citadel's play-camera triangles 2,440,972 →
2,441,652 (+0.03 %, same draws) with part 2 off on both sides; not re-run.
