# ROOMS-140: the rooms a player enters (ORDER-140)

**Branch:** `local/order-140`, on `local/order-139`.

**Blender:** `tools/blender/rooms140_poly.py`, written in the kit language of ORDER-122/126/130-139 (`kit122_poly.py`'s `run()`). One kit holds three groups:

    blender -b --factory-startup -P tools/blender/rooms140_poly.py -- assets/poly/rooms140.json art/blender/rooms140/rooms140.blend

**The game side:** `src/game/rooms140.js`.

- **Nothing changes in play.** The room files ask `globalThis.__ROOMS140` while a room is built, which costs one property read. That global is unset in play.
- **`useRooms140()`** loads the kit and turns the hooks on before the rooms are built. The pictures were made this way, and the cloud can use it to try the pieces in place.
- **The hooks:**
  - `RoomBuilder.finish` (`interiors.js`) receives a named room's clutter.
  - `ihomes.js`'s planner swaps in the pieces for its own draws and adds the corner pieces.
  - `hamrooms.js` swaps the hall's altar.
  - `ballastra/gardenrooms.js` swaps the House of Balances' counter, bench, stand and shelves.
- **Wiring them in for good is the cloud's.** Each hook names the old code it stands in for.

The review page is `kitreview.html?kit=rooms140` (groups `ihomes`, `rooms`, `clutter`).

## The survey

`tests/rooms140-shots.mjs` is a tool, not a suite.

- It enters each room and puts Twinsen on the room's spawn.
- It takes a picture from the room's own camera.
- It records every piece the room's builder placed, using the place recorder (`tests/lib/placerec.js`): the maker's name, where it is and its size.
- It records the free floor within 1.1 m of the two far walls. Those walls are the ones the camera sees, so they are where furniture and clutter can stand.

A survey sheet is that picture with each placed piece labelled and the free floor marked. Twenty-one rooms were surveyed: one or more for each place in the order, and one island home of each kind whose pieces were drawn inline.

**What the survey found:**

1. **Furniture.** The shared makers in `props.js` are already at medium detail:
   - beds with turned posts and soft quilts;
   - tables and chairs with turned legs;
   - pedestal desks with drawers and brass knobs;
   - panelled counters, bookcases full of books, wardrobes, dressers, stoves, chests with bands, crates with frames and braces.

   That is most of what stands in Twinsen's house, the shops, the harbour hall, the lighthouse, the two schools, Zeelich's houses and the council. **These were left as they are.**
2. **What still reads as code-built** is drawn inline in the room files:
   - the island homes' planner pieces (`ihomes.js` P, in 74 rooms): bunk, lectern, altar, honeycomb rack, wash tubs, fish rack, press, loom, water jars, sleeping mats;
   - the monastery hall's altar: blocks and slabs;
   - the House of Balances' counter, test bench, order-book stand and coil shelves: boxes, slabs and twelve bare lathes.

   **These were rebuilt.**
3. **Empty corners.** The island homes, the monastery hall, the House of Balances and the observatory had far walls with nothing by them. Twinsen's house, the pharmacy, Bazoo's shop, the harbour hall, the Citadel school, Pelleck's house and the council are already full. The lighthouse's room and the Desert school have no free floor by their walls: the school's floor is its rows of desks, kept open on purpose.

| Room | What the builder placed (survey) | Free floor by the far walls | Changed |
|---|---|---|---|
| `house` (Twinsen's) | chairs ×6, rugs ×7, chests ×4, armchairs, side tables, beds, desks, bookcases, toys, pictures… | 111 spots, but the house is full | no |
| `pharmacy` | shelves ×7 (with goods), ladders, lamps, plants, the till | 33 (behind the counter) | no |
| `bazoo` | display tables ×6, goods, barrels, baskets | 72 (shop floor) | no |
| `ticket` (harbour hall) | chairs, stools, lamps, the till, the luggage bench, the notice board | 48 (queue space) | no |
| `lighttop` (lighthouse) | the lens, the transmitter cabinet, desk, chair, barrels | 0 | no |
| `cschool` (Citadel school) | tables ×5, benches ×4, chalkboard, bookcase | 62 (the class's floor) | no |
| `school` (Desert) | tables ×8, benches ×8, candle stands ×5, the star chest | 0 | no |
| `zh_pelleck` (a Zeelich house) | desk, office chair, bookcase, filing cabinet, crates | 53 | no |
| `council` | benches ×6, sconces, floor lamps, plants, the desk | 93 (the hall's floor) | no |
| `ham_hall` (the monastery hall) | the altar inline (blocks), hangings, the stove, the rug with cushions | 44 | altar rebuilt; candle stand, scroll stand, plant, log basket |
| `obsv` (the observatory) | the telescope and mirrors only | 136 | armillary sphere, scroll stand (outside the mirrors' floor) |
| `bl_house` (House of Balances) | counter, bench, stand, cabinet inline; coil shelves; crates | 54 | counter, bench, stand, shelves rebuilt; tool rack, picture, plant, ledgers |
| `ih_kesh_house1` (weaver, Desert) | loom, wool shelf, mats, chest | 18 | loom, mat rebuilt; plant |
| `ih_kesh_house4` (lodging, Desert) | harness rack, mats, chest, jars | 40 | mat, water jars rebuilt; broom |
| `ih_knartas_37_m14` (bunkhouse) | bunks ×3, chest, table | 40 | bunks rebuilt; broom |
| `ih_platform_30_27` (chapel) | altar, pews | 20 | altar rebuilt; candle stand |
| `ih_otringal_m21_m10` (laundry) | wash tubs, linen shelf, sacks, chest | 30 | wash tubs rebuilt; broom |
| `ih_knartas_28_m36` (smokehouse) | fish rack, barrels, pot stove, sacks | 10 | fish rack rebuilt (no free slot for the log basket) |
| `ih_orchard_4_28` (press house) | press, vats, barrels, crates | 36 | press rebuilt |
| `ih_otringal_4_31` (meeting hall) | lectern, pews, plant, chest | 54 | lectern rebuilt; candle stand |
| `ih_otringal_6_m24` (tea room) | counter, café tables, shelf, plant | 44 | no (its pieces are the shared makers) |

## The pieces (`rooms140`)

**The budget:** small 300, medium 600, large 1,200. Every piece is at or under its limit: the build lists none as OVER.

### `ihomes`: in place of the planner's inline pieces

The old footprint is kept: the old draw still runs into a throwaway Kit for it, which also draws the same random numbers, so the rest of the room is placed exactly as before.

| Piece | In place of (`ihomes.js` P) | Tris (class) |
|---|---|---|
| `bunk0` / `bunk1` / `bunk2` | `bunk`: two slabs, two cloth slabs, four rods. Now: posts with caps, side and end rails, a mattress, a wool blanket folded back, a pillow and a ladder; one piece per blanket colour, the colour the old draw picked | 528 (medium) |
| `lectern` | `lectern`: a block and a slanted slab. Now: a cross foot, a turned column, a slanted desk with a ledge and an open book | 336 (medium) |
| `ihAltar` | `altar`: a block, a cloth slab and two cylinders. Now: a stone block on a plinth with a sunk panel and a moulded top, a cloth down the front with a gold hem, and turned brass candlesticks. The game's glowing flames stay | 464 (medium) |
| `comb` | `comb`: twelve six-sided cylinders. Now: a wooden case holding hexagonal wax cells with the honey sunk in | 308 (medium) |
| `washtubs` | `washtubs`: two cylinders, a floating rod and four flat boxes. Now: two coopered tubs with iron hoops and suds, a washboard, and a line on two posts with four pegged pieces of linen | 564 (medium) |
| `fishrack` | `fishrack`: two rods, two cylinders and twelve stretched spheres. Now: A-trestles and twelve split fish hung by the tail | 512 (medium) |
| `press` | `press`: two cylinders, two posts and a beam. Now: a stone base with a spout, a slatted basket with hoops, the fruit, the pressing board, the screw and lever, and a bucket | 796 (large) |
| `loom` | `loom`: four rods, two cylinders, a flat cloth and a slab. Now: posts with stretchers, two beams, the warp through the heddle, woven red and cream cloth on the front beam, the bench and a shuttle | 400 (large) |
| `waterJars` | `jars`: four tapered cylinders. Now: shouldered clay jars with necks, lips and painted bands; one has a lid and a ladle | 596 (medium) |
| `sleepMat0` / `1` / `2` | `mats`: a soft slab and a block. Now: a woven reed mat, a pad in the old colour, a rolled blanket and a pillow | 160 (small) |

### `rooms`: the named rooms' inline pieces

The things that stand on them stay the game's: the hall's bowl, lamps and blue stone, and the House's bundles, coil, dial, hammer and book page.

| Piece | In place of | Tris (class) |
|---|---|---|
| `hamAltar` | `hamrooms.js` hall: the dais, table, cloth and hanging were four blocks. Now: a two-step stone dais, a dark table with turned legs and an apron, a red cloth, and a gold-and-red hanging | 540 (medium) |
| `blCounter` | `gardenrooms.js` counter: two blocks. Now: a panelled carcass with pilasters and a slate top | 432 (large) |
| `blBench` | the test bench: a slab on four box legs. Now: the top, legs with stretchers, and a shelf with a crate and copper coils | 344 (medium) |
| `blStand` | the order book's stand: a rod and a slab. Now: a turned post on three feet and a slanted desk with a ledge | 200 (small) |
| `blCoilShelf` | the coil shelves: two sides, three boards and twelve bare lathes. Now: a cornice, a boarded back, and coil boxes with lids and a bronze band | 1,028 (large) |

### `clutter`: for the empty corners

| Piece | What | Tris (class) | Where it was put |
|---|---|---|---|
| `bookStack` | five books in a pile, one with a ribbon | 248 (small) | the House of Balances' counter |
| `dishRack` | a wall plate rack: plates, bowls and cups on hooks | 532 (medium) | island homes (`home`), back wall |
| `logBasket` | a woven basket with split logs and kindling | 274 (small) | by the monastery hall's stove; island homes (`home`, `smokehouse`, `trader`) |
| `broom` | a broom and dust pan leaning on a wall | 148 (small) | bunkhouse, dormitory, post bunk, lodging and laundry homes |
| `floorPlant` | a tall plant in a woven pot | 264 (medium) | the monastery hall's and the House's far corners; weaver and office homes |
| `braidedRug` | an oval braided rug | 288 (small) | (not placed: for the cloud) |
| `pictureFrame` | a framed landscape in oils (a lake under hills at evening), an original | 220 (small) | the House of Balances' back wall |
| `candleStand` | an iron stand with three beeswax candles | 260 (small) | by the monastery's altar; chapel and hall homes |
| `toolRack` | a wall board with a saw, hammer, pincers, square and wire | 254 (medium) | over the House's test bench |
| `scrollStand` | a cabinet of rolled star charts, one half unrolled on top | 540 (medium) | the monastery hall's left wall; the observatory's back wall |
| `armillary` | an armillary sphere on a turned stand | 572 (medium) | the observatory's far corner |

**Totals:** 30 pieces, 12,184 triangles (each piece once).

## Notes for the cloud

- **Spots:** `bunk*` `lower` and `upper` (where a sleeper lies); `ihAltar` `flame0` and `flame1`; `candleStand` `flame`.
- **Wall pieces** (`dishRack`, `toolRack`, `pictureFrame`) have their origin on the wall's face. `dishRack` and `toolRack` hang at 1.2-1.9 m; give `pictureFrame` its height.
- **The island homes' corners** are placed by the planner after the room's own pieces, in the middle of a free wall slot. They draw no random number, so the room's own wall dressing comes out as before; the first try did, and moved a wall shelf. The list is `EXTRA` in `rooms140.js`, keyed by kind.
- **The observatory** got no candle stands. The mirror puzzle's beams end at 5.6 m from the middle, anywhere along the back wall, so the two pieces stand beyond that line in the corner.
- **Clutter and the "no clutter" note:** a local memory note says not to add pieces only to fill space. This order asks for exactly that, so its pieces are few, about four per named room and one or two per island home, and each has a reason to be where it is.

## Pictures

**Committed:** the kit only (`captures/rooms140/`: `ihomes.jpg`, `rooms.jpg`, `clutter.jpg`, from the review page).

**Kept on the local machine, not committed:** the survey sheets and the before | after pair of each room, from the room's own camera. Most of these rooms are past chapter 2, and in-game pictures past chapter 2 are not committed. To make them anew:

    node tests/rooms140-shots.mjs <dir>/before <rooms>
    node tests/rooms140-shots.mjs <dir>/after <rooms> after

## Checks

- **The build:** no errors, nothing OVER. The review page loads the kit and its three groups. There is one 404, for a missing resource, which every kit gets.
- **Each piece was looked at from the review page.** The facing rules of 138/139 were applied:
  - a grid's facing follows its u × v, so the blanket, page, cloth-front and woven-cloth grids were each set by hand;
  - lathe tops run from the rim inward.
- **The 12 changed rooms were entered with the hooks on,** with no page errors. Their colliders are the old footprints for the swapped pieces and the pieces' bounds for the clutter.
- **Not run:** the suites, frame timings and play through a room. There were no measurements, as asked. With the hooks unset the game is unchanged.

## In the game (the cloud's task 3, 8.12)

The hooks are on by default: `src/main.js` calls `useRooms140()` beside the startup preloads, so they are set before any room is built. `?rooms140=old` leaves them unset (the code-built pieces, the corners empty); a kit that fails to load does the same. The "Nothing changes in play" line above no longer holds. `braidedRug` still stands in no room.

Checked (automated runtime only, SwiftShader): `tests/gar613.mjs` PASS, `tests/solidnpc.mjs` PASS, `tests/stuck-sweep.mjs` over the eleven rooms of the table above PASS (0 trapped; one notch in `ih_platform_30_27`), `tests/feedback-guard.mjs` 180 PASS and ch16 SCENE failing (intermittent before this change too). Before|after sheets: `captures/rooms140/placed/sheet-<room>.jpg` (`tests/rooms140-shots.mjs`; its before run now loads with `&rooms140=old`).
