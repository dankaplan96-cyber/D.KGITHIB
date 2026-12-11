# VEHICLES-141: the vehicles and boats (ORDER-141)

Built in Blender: `tools/blender/vehicles141_poly.py` → `assets/poly/vehicles141.json` (+ `art/blender/vehicles141/vehicles141.blend`),
read like the other kits with `kitpack.js` (`makeKit('assets/poly/vehicles141.json', 'vehicles141')`). Review shots:
`captures/vehicles141/{boats,carts,air}.jpg` (kit shots only, Twinsen for scale). Nothing in the game changes until the cloud wires them in,
as with 138/139: each piece keeps its old maker's frame, so it can be dropped where the old group was built.

## Survey: every vehicle in src/game

| Vehicle | Where (old maker) | Old build | Verdict |
|---|---|---|---|
| Project ferry (Kesh, Port-Belooga) | desert.js ~655, principal68.js 264 | 20-sided lathe bowl, a cylinder deck, two boxes (~450 tris) | **rebuilt: ferrySmall** |
| Doran's old boat | principal68.js 259 | two boxes and a cylinder (~54) | **rebuilt: oldBoat** |
| Crane barge, Citadel pier | island.js ~1082 | rounded box, rim, 3 cylinders (~172) | **rebuilt: citadelBarge** |
| Cargo barge, Ballastra harbour | harbor.js 526 | three boxes (~132) | **rebuilt: blBarge** |
| Working skiff, Ballastra | archhouses.js 233 skiffGeo, harbor.js skiffG | a solid extruded shape (~300) | **rebuilt: blSkiff** |
| Herb raft, Ballastra basin | harbor.js 545 | box, lathe pots, sphere plants (~480) | **rebuilt: blRaft** |
| Cloud skiffs, the isles | props-esmer.js 688/697 | 12-sided lathe scaled long, torus, box, cylinders (~350) | **rebuilt: cloudSkiff (+ Blue, Ochre)** |
| List cart of the lanes | lanegate.js 251 buildCart | ~25 bare boxes and cylinders (~920) | **rebuilt: listCart** |
| Desert hand cart | desertold.js 366 | a box, two discs turned the wrong way, a rod (~160) | **rebuilt: desertCart** |
| Ballastra barrow | look.js 362 | rounded boxes, two discs (~400) | **rebuilt: blBarrow** |
| Ore cart (Wannie's mine, Esmer) | wanniemine.js 135, props-esmer eorecart | rounded box, two cylinder axles (~124) | **rebuilt: oreCart, oreCartLoaded** |
| Zeppelin gondola, Knartas | franco.js 187 | rounded box, two window strips, a slab (~176) | **rebuilt: gondola** |
| Doran's fishing boat, the Citadel ferry | island.js, citadel files | lofted hulls, cabins, rigging | left: already detailed |
| Hesk's land yacht, the sky-ferry, the zeppelin's hull | desert/sky files | detailed | left |
| Esmer shuttles on the ground | props-esmer (Blender since ORDER-102) | Blender | left |
| Handcarts (props.js, island.js), the cloud barge, Ballastra's working boat, the sledges | various | medium detail | left (read as built, not as code) |

## The pieces

Budget: large class 1,200; a boat may use 1,500. All within; total 12,090 tris.

| Piece | Tris | Old → new | Frame kept | Spots / notes |
|---|---|---|---|---|
| ferrySmall | 1,420 | ~450 → 1,420 | keel y 0, along x (12.4 m, beam 3.5), cabin in the middle at y 1.68 | `gangway`; hull white / teal strake / red boot-top; keep `R.ferry {group,setVisible}` around it |
| oldBoat | 1,248 | ~54 → 1,248 | waterline y 0, hull −0.95..0.2, along x, cuddy −x, mast x +1.8 | clinker hull with patches, cuddy, furled sail, oars, rope, bow tarp; `setBoat` toggles the group as before |
| citadelBarge | 444 | ~172 → 444 | along x, deck 0.39 | `emblem` (0.6, 0.15, 0.861) for the game's emblem plane, `crate` for the crane's crate |
| blBarge | 1,136 | ~132 → 1,136 | along z, middle, rim top ~1.1 | `hold` (0, 1.0, 0.2): the game's crate stacks stay on it |
| blSkiff | 566 | ~300 → 566 | bow −z, deck ~0.35, bottom ~−0.3 | merge it into the aPiv geometry as the old skiff so the shader keeps bobbing it |
| blRaft | 790 | ~480 → 790 | 1.9 × 1.4, top 0.13 | five pots with leaves, rope coil |
| cloudSkiff / Blue / Ochre | 554 each | ~350 → 554 | along z, deck 0.5, mast z 0.3 | three hull colours so a row of moorings does not repeat |
| listCart | 1,180 | ~920 → 1,180 | front +z, bench tops 1.06, driver bench z 1.05, wheels r 0.36 at (±0.82, ±1.15) | `signL`/`signR` (±0.756, 0.98, 1.55) for the atlas route signs; keep BED/SEATS/pose/driver API |
| desertCart | 876 | ~160 → 876 | middle on the ground, bed top ~0.92, wheels at x ±1.3, shafts +z | wheels now turn on an axle along x (the old discs faced the wrong way) |
| blBarrow | 524 | ~400 → 524 | along x, handles −x, wheels at x 0.1 | `load` (0, 0.47, 0): the game's sacks |
| oreCart / oreCartLoaded | 624 / 904 | ~124 → 624 | along z on rails at x ±0.45, tub 0.25–0.85 | loaded: a heap of blue-grey ore (`#7a8aa0`) |
| gondola | 720 | ~176 → 720 | centre at (gy, gz), 1.5 × 1.15 × 4.4 along z, nose −z | the struts, engines and nacelles stay the game's; roof `#8a3a30` as before |

## In the game (v236)

`src/game/vehicles141.js` (the kit, `VEHICLES141`, `paint141`, `cloudSkiff141`), registered in `props613.js` as kit `'141'`
and fetched with Citadel, the desert, Ballastra, the isles and Wannie's mine (`kitsFor613`). Each old maker asks
`geo613('141', name)`; null (`?vehicles141=old`, `?props613=old`, or the kit not there) builds the old piece.
Swapped: ferrySmall (desert.js), citadelBarge (island.js), blBarge, blSkiff, blRaft (ballastra/harbor.js; blSkiff also
archhouses.js skiffGeo, its paint recoloured per hull), blBarrow (ballastra/look.js), cloudSkiff/Blue/Ochre (props-esmer.js
mooredSkiff and skiff; the purple one painted from the red), listCart (lanegate.js; route signs kept at signL/signR),
desertCart (desertold.js; its collider 0.35 m back with the new bed), oreCart/oreCartLoaded (wanniemine.js, props-esmer.js
mineMouth), gondola (franco.js). Not swapped: principal68.js's ferry and oldBoat (another agent's file).
Guard: `tests/vehicles141.mjs` (old vs new per area, colliders, cart seats, draws/tris, pictures in captures/vehicles141/).

## Checks

- Built in Blender 5.3; nothing over budget. Faces checked in the review shots (the deck facing was fixed after the first shot).
- Not run: no game run, no in-place shots, no measurements (Blender work only, as asked).

## Hull paint (registry 323)

`paint141(g, to, from, isPaint, hull)`: with `hull = { hex, keepAbove }` the hull's wood is blended toward the boat's colour
(`HULL141` 0.9, lightness kept), so the kit Ballastra and Knartas skiffs read in their old colours again. Same `?vehicles141=old`
switch. Pictures `captures/head613b/{ballastra,knartas}-skiffs*.jpg`; HEAD-613.md part 2.
