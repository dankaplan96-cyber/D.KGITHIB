# DRESS-139: set dressing, what makes a place lived in (ORDER-139)

**Branch:** `local/order-139`, on `local/order-138`.
**Blender:** `tools/blender/dress139_poly.py`, in the kit language of 122/126/130-135/138 (`kit122_poly.py`'s `run()`: the
four shared materials, vertex colours with the soft AO, box colliders, named spots). One kit per region:

    blender -b --factory-startup -P tools/blender/dress139_poly.py -- assets/poly/dress139_<region>.json art/blender/dress139/<region>.blend

**Reading them in the game:** through `kitpack.js`, as 138's kits (`makeKit('assets/poly/dress139_<region>.json', 'dress139_<region>')`);
no game module is added, since nothing is placed. **The cloud places them after the user approves the pictures**; the
table says where in each region each piece would sit. The review page: `kitreview.html?kit=dress139_<region>`.

**73 new pieces, 19,035 triangles in all** (each piece once): 13 for the Citadel, 12 for each other region. All
within the props' budget (small 300, medium 600, large 1,200); the build lists any piece over its class as OVER: none.

## Not in the game already
Each was checked against `src/game` before it was made. Where one of the order's examples already exists, another piece
was made in its place:
- **The Hamalayi:** woodpiles, sledges, prayer flags, prayer wheels, cairns, a drying rack, a notice board and milk are
  already in `props-mountain.js` and `hamalayi.js`. Made instead: snowshoes, wool bundles, a butter churn, a chopping block,
  yoke and pails, a ski rack, a pack saddle, ice blocks, a spinning wheel, a cheese shelf, snow tools, an incense burner.
- **The Citadel:** flower pots and window boxes (138 rebuilt them), the handcart, the mooring posts, lobster pots and oars
  (`island.js`) and the watering can (`props134.js`) exist. Made instead: a florist's buckets, milk churns, a crate of milk
  bottles, a broom and bucket, a washtub, a café table, a menu board, an advertising column.
- **Zeelich:** lanterns on strings exist (`zeelich29.js`, `zislands.js`). Made instead: a globe lamp on a tripod.
- **The isles and Ballastra:** Ballastra has buoys, fenders, a barrow, a washing line, net piles and racks (`ballastra/look.js`);
  the ore carts are 141's (vehicles). Made instead, for the isles: a buoy pile, eel traps, glass floats in netting, a
  lifebuoy post, a tar pot, a sail on trestles, a smoker barrel; for Ballastra: scales and weights, a sundial, chime pipes,
  reed bundles, a pottery wheel.

## The pieces
### Citadel (the home island and the Citadel's town): `dress139_citadel`, 13 pieces, 4,096 triangles

| Piece | What it is | Group | Triangles (class) | Where it would sit |
|---|---|---|---|---|
| fishIce | A fishmonger's box of fish on crushed ice: a shallow wooden box, the ice heaped in it, four fish laid head to tail, a price card on a stick | market | 296 (small) | the harbour market, on the fish stall's counter |
| breadTray | A baker's board of the morning's bread: a rimmed tray with a cloth on it, three long loaves scored on top, three round buns, two thin sticks of bread | market | 248 (small) | the bakery's window table and the market stalls |
| fruitCrates | Two open crates of fruit, one set on the other askew: red apples in the lower, oranges heaped in the top one | market | 552 (medium) | beside the market stalls, stacked by the grocer's door |
| flowerBuckets | A florist's stand: three zinc buckets of cut flowers on a stepped wooden stand, the bunches in three colours | market | 456 (medium) | the square by the town hall, a florist's corner |
| netFrame | A fishing net hung to dry on a frame of two posts and a pole: the net sags in folds, its floats along the top edge, a stool with the mending… | harbour | 440 (medium) | the harbour quay, by the fishermen's sheds |
| newsBench | A slatted park bench on cast-iron ends with arms, a folded newspaper left on the seat and a coffee cup by it | street | 240 (medium) | the square and the harbour front, facing the water |
| cafeTable | A café table outside a door: a round marble top on a cast-iron pedestal, two bistro chairs, a coffee cup on its saucer | street | 456 (medium) | outside the bar and the café on the square |
| menuBoard | A café's A-frame chalkboard: two framed slates hinged at the top, the day's dishes chalked on them under a painted heading | street | 168 (small) | at the café's door |
| posterColumn | An advertising column on a corner: a stepped stone foot, the drum pasted with posters (a concert, a ferry timetable, a circus), a green iron dome… | street | 370 (medium) | a street corner in the old town |
| milkCans | Three milk churns at the dairy's door, their carrying handles up, one with its lid off | doorsteps | 284 (small) | the dairy's door on the farm road |
| bottleCrate | A wire crate of milk bottles left on a doorstep: six glass bottles with foil caps in a galvanised crate | doorsteps | 258 (small) | house doorsteps in the residential lanes |
| broomBucket | A bucket, a broom and a dustpan left by a shop door: the broom leans on the wall, its bristles splayed | doorsteps | 154 (small) | shop doors (the broom leans on the wall: spot wall) |
| washTub | A wooden washtub on the step, a ribbed washboard standing in it, a bar of soap, the wet linen heaped in the water | doorsteps | 174 (small) | back yards and doorsteps of the houses |

Pictures: `citadel.jpg`, `citadel_market.jpg`, `citadel_street.jpg`.

### The Desert (the village and the camp): `dress139_desert`, 12 pieces, 3,009 triangles

| Piece | What it is | Group | Triangles (class) | Where it would sit |
|---|---|---|---|---|
| driedMat | Dried goods laid out on a woven mat in the sun: heaps of red chillies, dates, apricots and figs, a few strays | village | 252 (small) | the village's flat roofs and the sunny side of the lanes |
| waterSkins | Goatskin water bags hung on a peg rail between two posts, sweating in the shade, their necks tied | village | 270 (small) | in the shade by the well and the camp's tents |
| goatGate | A goat pen's gate between two posts, a stub of the pen's rail fence each side, a rope loop for a latch | village | 304 (medium) | the goat pen at the village's edge |
| windChime | Wind chimes on a crooked post with an arm: a turned wooden top, five copper tubes of different lengths on strings, the clapper and its sail | village | 182 (small) | house doors and the inn's porch (or an eave: spot hook) |
| cartWheel | A spare cart wheel leaning on a wall: an iron-shod rim, eight turned spokes, the hub with its iron bands | village | 256 (small) | against a house wall by the cart track (spot wall) |
| clayOven | A beehive clay oven for flatbread on a stone base: the dome smoothed by hand, the mouth with a lintel stone, a short flue, sticks of firewood by… | village | 304 (medium) | the village's back yards, one shared by two houses |
| potteryStack | Pottery for sale stacked by a wall: three bowls nested on their sides of a board, two tall water jugs with handles | market | 288 (small) | the potter's door and the market |
| rugRack | Rugs for sale over a pole frame: three woven rugs draped over the bar, their stripes and fringes hanging | market | 264 (medium) | the market lane by the weaver's house |
| saddleBags | A pair of striped saddle bags over a low wooden rest, joined by their leather strap, the flaps buckled | market | 226 (small) | the caravan halt and the camp |
| dateBasket | A tall palm-leaf basket heaped with dates, a few spilled on the ground, a palm frond laid over it | market | 183 (small) | the market and the date palms' grove |
| quern | A hand quern on a mat: the grinding stones, the upper one's wooden handle and feed hole, a heap of flour on the mat, the grain in its sack beside it | courtyard | 272 (small) | house courtyards, by the oven |
| groundLoom | A ground loom pegged out in a courtyard: two beams on stakes, the warp threads stretched between them, a third of a rug already woven in its… | courtyard | 208 (medium) | a weaver's courtyard |

Pictures: `desert.jpg`.

### The Hamalayi (the villages, the pass, the monastery): `dress139_hamalayi`, 12 pieces, 2,846 triangles

| Piece | What it is | Group | Triangles (class) | Where it would sit |
|---|---|---|---|---|
| snowshoes | A pair of snowshoes leaning by a door: bent-wood frames, rawhide lacing across, the leather bindings | village | 168 (small) | by the houses' doors (spot wall) |
| woolBundles | Fleeces rolled and tied for the market, and a basket of spun yarn: cream, brown and the madder red | village | 294 (small) | the village's trading place and porches |
| butterChurn | A tall wooden butter-tea churn bound with three hoops, its dasher standing in it, a wooden bowl on a low stool by it | village | 254 (small) | house porches and the guest house's kitchen door |
| choppingBlock | A chopping block of a sawn stump, its axe struck in the top, split logs by it and chips on the ground | village | 238 (small) | beside the existing woodpiles (props-mountain.js) |
| yokePails | Two wooden pails set down with the carrying yoke laid across their handles, water to the brim | village | 196 (small) | the path from the frozen trough and the spring |
| snowTools | Snow tools by a door: a broad wooden snow shovel and a twig broom leaning on the wall, the snow swept into a heap | village | 136 (small) | house doors (spot wall) |
| cheeseShelf | An open shelf of drying yak cheese under the eaves: three boards between two sides, cheese wheels in two sizes, strings of dried cheese cubes hung… | village | 462 (medium) | under a house's eaves |
| skiRack | A rack by the guest house: three pairs of long wooden skis with turned-up tips, two pairs of poles with their baskets | guesthouse | 216 (medium) | the guest house and the pass's hut |
| packSaddle | A yak's pack saddle on its trestle: the felt blanket, two wooden cross-bucks joined by side boards, the lashing ropes coiled on it | guesthouse | 212 (medium) | the fold by the hay rack, where the yaks are loaded |
| spinningWheel | A spinning wheel left on a porch: the great wheel on its spokes, the bench on three legs, the flyer and bobbin, a treadle, a hank of wool on the… | guesthouse | 310 (medium) | a sunny porch in the village |
| iceBlocks | Blocks of lake ice stacked on straw at the monastery's cold store door, the ice saw and the tongs on top | monastery | 128 (small) | the monastery's cold store door |
| incenseBurner | A whitewashed stone incense burner by the monastery gate: a stepped plinth, the burner's urn with its mouth, a painted band in the five colours, a… | monastery | 232 (medium) | the monastery gate and the pass's high point |

Pictures: `hamalayi.jpg`.

### Zeelich (the street, the Spaceport, the council quarter): `dress139_zeelich`, 12 pieces, 3,312 triangles

| Piece | What it is | Group | Triangles (class) | Where it would sit |
|---|---|---|---|---|
| tradeCrates | Crates of the peoples' trade stacked by a warehouse door: two teal-painted crates, one on the other, stencilled with the traders' marks, a rope… | street | 410 (medium) | the street's warehouse doors and the Spaceport's cargo apron |
| sackPile | Three sacks of grain and spice heaped by a stall, one with its mouth rolled open on a cone of red spice | street | 288 (small) | by the street's stalls |
| alienFruitCrate | An open crate of fruit from the outer worlds: spiked violet globes, pale gourds, a bunch of pink pods | street | 256 (small) | the fruit stall and the inn's kitchen door |
| mailPost | A post box on a street corner: a round cast column in Zeelich violet, the letter slot under its brass-lipped cap, the collection plate, a stepped foot | street | 188 (small) | the street corner by the council steps |
| globeLamp | A street lamp on a tripod: a glass globe in a brass cap on a short post, the three legs braced by a ring | street | 320 (medium) | the council square and the Spaceport's walk (spot lampFlame) |
| handPump | A cast-iron hand pump over a stone basin: the fluted barrel, the long handle up, the spout dripping into the basin | street | 202 (small) | a small square off the street |
| alienPot | A potted plant from another world: a celadon pot, a swollen stem rising out of it, curling tendrils and four pale-glowing buds | homes | 278 (small) | house doors and balconies |
| drumPlanter | An old fuel drum cut down, painted and planted: a tuft of broad leaves and two blooms in Zeelich's colours | homes | 222 (small) | the street's poorer end, by the Wannies' houses |
| teaSet | A low round table set for tea outside a house: the teapot with its curved spout, two bowls, two floor cushions | homes | 392 (medium) | outside a house in the residential lane |
| jarStand | A big water jar on a wrought tripod stand by a door, the brass dipper hanging on its rim | homes | 200 (small) | house doors |
| hoverScooter | A hover scooter parked at the kerb: a rounded body on a hover pad with its glowing ring, a padded seat, the steering column and bars, a headlamp… | spaceport | 304 (medium) | parked at the kerb on the street and at the Spaceport |
| sackTruck | A porter's two-wheeled sack truck standing up, a crate strapped on it: the bent frame, the toe plate, two rubber wheels | spaceport | 252 (small) | the Spaceport's cargo apron |

Pictures: `zeelich.jpg`, `zeelich_homes.jpg`.

### The Zeelich isles: `dress139_isles`, 12 pieces, 2,654 triangles

| Piece | What it is | Group | Triangles (class) | Where it would sit |
|---|---|---|---|---|
| ropeCoil | A coil of heavy mooring rope flaked down on the quay, its end trailing off | harbour | 234 (small) | every island's quay, by the bollards |
| buoyPile | Three marker buoys brought ashore for painting: round floats with their colour bands and the iron eye on top, one lying on its side | harbour | 246 (small) | the Platform isle's slipway |
| floatsNet | Netting heaped on the quay with three glass fishing floats caught in it: green, blue and amber glass | harbour | 156 (small) | the quays, by the fishing boats |
| lifebuoyPost | A lifebuoy on its post at the quay's edge: a painted post with a little roof board, the ring in red and white on its hook, the line coiled under it | harbour | 192 (small) | quay ends and the ferry landing |
| tarPot | A tar pot on three iron legs over a fire ring of stones, the brush left in it, for the boats' seams | harbour | 194 (small) | the slipway, by a boat drawn up |
| sailTrestle | A sail being mended on two trestles: the canvas rolled at one end and spread over the other, the patch, the sailmaker's palm and needle | harbour | 208 (medium) | the sail loft's door on Otringal's harbour |
| eelTraps | Two wicker eel traps drying on the shingle: long cones of woven withy with their inner funnels, tied to a stake | fishing | 216 (small) | the shingle beaches |
| fishRack | A rack of fish split and hung to dry in the sea wind: two A-frame ends, the top pole and two rails, eight fish hanging by their tails | fishing | 356 (medium) | the islands' fishing beaches |
| smokerBarrel | A fish smoker made from an old barrel: a door cut in its side, a stovepipe chimney with a cap, kindling by it | fishing | 202 (small) | by the fishermen's huts |
| fruitBasket | A wide, shallow basket of island fruit with a bent handle: yellow, red and green fruit heaped in it | homes | 232 (small) | house doors and the islands' market |
| hiveFrames | Honeycomb frames out of the hives, standing in a rack to be cut: six wooden frames filled with amber comb, the smoker can and the bellows on the… | homes | 244 (medium) | the Mosquibee isle, by the hives |
| waterButt | A rain barrel at a house corner on its stand of two bricks, the downpipe coming into its lid, a brass tap | homes | 174 (small) | house corners (spot wall: the downpipe) |

Pictures: `isles.jpg`.

### Ballastra: `dress139_ballastra`, 12 pieces, 3,118 triangles

| Piece | What it is | Group | Triangles (class) | Where it would sit |
|---|---|---|---|---|
| scales | A bronze balance on a stone pedestal, the kind the House of Balances checks: the column, the beam with its pointer, two pans on chains | balances | 210 (medium) | the House of Balances' entrance and the harbour's weigh-house |
| weightStack | A tray of bronze weights in five sizes, stepped, each with its knob and stamped band | balances | 252 (small) | beside the scales, on the weigh-house counter |
| seedTrays | Seed trays on a garden wall: three shallow wooden trays of seedlings, one stacked empty | gardens | 300 (small) | the gardens' terraces, on a wall top |
| gardenTools | Garden tools leaning on a wall: a rake, a hoe and a spade with a bronze-shod blade, a pair of gloves on the ground | gardens | 180 (small) | the gardens' shed wall (spot wall) |
| sundial | A sundial in the gardens: a turned stone pedestal, the bronze dial with its hour marks and the gnomon | gardens | 300 (medium) | the gardens' middle lawn |
| chimePipes | Celadon chime pipes on a bracket by a garden gate: a bronze ring, five glazed pipes on cords, the clapper | gardens | 204 (small) | the gardens' gate (or an eave: spot hook) |
| washBasin | A stone wash basin on its pedestal in a courtyard, the bronze spout above it, a linen towel over its rim | gardens | 218 (small) | the arch dwellers' courtyards |
| fishBasket | A flat fish basket off the morning's boat: four fish laid in it on wet leaves | harbour | 236 (small) | the harbour's quay by the boats |
| amphoraRack | A timber rack of three amphorae laid on their sides, the canal's oil and wine, their necks stoppered | harbour | 456 (medium) | the harbour's storehouse door |
| mooringPole | A canal mooring pole driven by a landing: striped in the house's colours, a bronze cap and ring, a boat's line made fast on it | harbour | 204 (small) | the canal landings (spot rope) |
| reedBundles | Bundles of cut reeds standing to dry by the reed people's houses, each bound with a cord, the heads feathered | arches | 258 (small) | by the reed people's houses |
| potteryWheel | A potter's kick wheel in a workshop yard: the timber frame, the heavy flywheel at the foot, the wheel head with a pot half thrown on it, the… | arches | 300 (medium) | a workshop yard under the arches |

Pictures: `ballastra.jpg`, `ballastra_arches.jpg`.

## Spots (each piece's `userData.spots`)
`newsBench` seat; `broomBucket`, `cartWheel`, `snowshoes`, `snowTools`, `gardenTools` wall (where it leans); `waterButt` wall
(the downpipe's top); `windChime`, `chimePipes` hook (to hang from an eave instead of their post); `globeLamp` lampFlame;
`mooringPole` rope (the line's end).

## Pictures (`captures/dress139/`; the review page, beside Twinsen)
Per region as above; all in `contact-sheet.jpg`.

## Checks
- The six builds: no errors, nothing OVER.
- The review page loads every kit (`kitview.ready`), no page errors (one 404 for a missing resource, the same on every kit).
- **Not run:** the suites, the game in any place, frame timings (no measurements, as asked). Nothing is placed, so the game
  itself is unchanged.

## In the game: Citadel (8.12, the cloud's task 3; `?dress139=old` = none of it; `?props613=old` takes it too)
Until now nothing of this set stood anywhere. Citadel's kit is now fetched with Citadel's own build (props613.js
`kitsFor613('citadel')`, the kit `139citadel`) and placed by the town's own dressing code (`citydress.js`, its `place()`
rules: off paths, streets, doors, NPC places, colliders; the wall gap rule), each piece one geometry in the dressing's
batch. Fifteen pieces stand (`game.world.dress139`):

| Piece | Where |
|---|---|
| bottleCrate ×4 | by the doors of Twinsen's house, the neighbour's, the pink house, the south house (3.1 m along the wall, past the door's lamp and planters) |
| washTub | the neighbour's front wall |
| broomBucket ×3 | the shop, the museum, the Bug St. house |
| milkCans | the water house's door |
| flowerBuckets | against the statue's plinth |
| cafeTable, menuBoard | the square's east side by the shop |
| fruitCrates | beside the market stall |
| posterColumn | the lane's corner north of the square |
| fishIce | the harbour, by the shed |

Left out, and why (`W.cityDress.skipped`): `netFrame` (every candidate on low ground by the quay), the two `newsBench`
(street; low ground; the square's first spot refused), `breadTray` (it needs a counter; none is free). A wash tub at
Twinsen's door was taken out again: with the bottle crate and the porch post it made a pocket the stuck sweep reported
(a 24° wedge at (−46.2, 79.6)).

Checks (automated runtime only, SwiftShader): `tests/stuck-sweep.mjs ONLY=citadel` PASS (after the tub's removal),
`tests/solidnpc.mjs` 55/55, `tests/props613.mjs` 53/53 (its new run now loads with `&dress139=old`: it compares the kits
that replace code-built pieces like for like; the dressing adds 15 colliders and about 7 000 triangles to Citadel, 2 meshes),
`tests/feedback-guard.mjs CHAPTERS=1,2,5` 33/33, `tests/talkcut613.mjs` PASS. Pictures, before | after from 3.2 m:
`captures/dress139/citadel/sheet-1.jpg`, `sheet-2.jpg` (`tools/dress139-shots.mjs`, `tools/dress139-sheet.py`).
For the user's eye: the bottle crate at the pink house stands at the dirt path's edge, the neighbour's on the lawn by the
wall, and the south house's is hard to see in its picture.


## In the game: the other regions (8.12; `src/game/dress139world.js`; `?dress139=old` = none)
The desert's, the Hamalayi's, Zeelich's, its islands' and Ballastra's kits are fetched with their areas
(props613.js `kitsFor613`) and placed once an area is built (main.js, beside the containers; an area built on the spot
before its kit came is dressed when the kit arrives). The rule is one for all of them, PLACE-325's for goods
(containers.js `goodsSpots`): a piece stands shut against a drawn wall near one of the area's house doors
(`R.shutDoors`; Ballastra lists none: near its people's places), with room to stand beside it, off the area's kept
places (people, exits, zones, searches, the region's own lanes), never in a door's way, level under its four corners,
1.2 m or more from another of these pieces. What finds no such wall is left out and listed (`R.dress139.skipped`).
One merged mesh an area, a collider a piece. An isle takes four of the twelve, a different four by its name; the hive
frames stand on the Mosquibees' isle only.

| Area | Placed | Left out |
|---|---|---|
| desert | 10: potteryStack, waterSkins, cartWheel, dateBasket, quern, saddleBags, clayOven, windChime, driedMat, groundLoom | rugRack (no wall free); goatGate (needs a pen) |
| hamalayi | 12: all of the kit | |
| zeelich | 9: alienPot, jarStand, tradeCrates, drumPlanter, sackPile, alienFruitCrate, mailPost, hoverScooter, globeLamp | teaSet, sackTruck, handPump (no wall free) |
| ballastra, bl_arches, bl_gardens | 3 + 2 + 3: scales, fishBasket, amphoraRack; reedBundles, washBasin; gardenTools, chimePipes, washBasin | potteryWheel (its place could not be pictured), weightStack, seedTrays, sundial, mooringPole (need a place of their own) |
| Zeelich's isles | 18 on seven isles (otringal 4, knartas 4, mosquibee 3, platform 3, celebration 2, undergas 1, orchard 1) | liftdock and oldwatch have no house wall free; smokerBarrel, eelTraps, fishRack found none anywhere |

57 pieces. Checks (automated runtime only, SwiftShader): `tests/stuck-sweep.mjs` over the 13 areas: 0 trapped, 0 new
notches, PASS (`captures/stuck-sweep/d139.json`); `tests/props613.mjs` PASS; `tools/dress139-areas.mjs` lists what
stands where. Pictures, before | after: `captures/dress139/<area>/sheet-*.jpg`.
For the user's eye: quay goods (buoys, a tar pot, a lifebuoy post) stand by house walls on the cloud isles too, as the
kit's table says "every island's quay"; the picture tool's frames on the Mosquibees' isle carry Twinsen's arrival line.
