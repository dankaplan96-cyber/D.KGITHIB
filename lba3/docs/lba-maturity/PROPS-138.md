# PROPS-138: the plain props, rebuilt in Blender (ORDER-138)

**Branch:** `local/order-138`, on `local/order-137b`.
**Blender:** `tools/blender/props138_poly.py`, in the kit language of ORDER-122/126/130-135 (`kit122_poly.py`'s `run()`:
the four shared materials wood/stone/metal/cloth, vertex colours with the soft AO baked in, box colliders, named spots).
One kit per region:

    blender -b --factory-startup -P tools/blender/props138_poly.py -- assets/poly/props138_<region>.json art/blender/props138/<region>.blend

**The game side:** `src/game/props138.js` (`loadProps138(region)`, `props138(region, name)`, `PROPS138_PIECES(region)`,
read through `kitpack.js` as kit126 is). **Nothing is placed or wired:** the cloud swaps each old maker for its piece, as
with 130-135. The review page: `kitreview.html?kit=props138_<region>`.

## What was rebuilt, and what was left
A survey of the prop makers in chapters 1-16 found most of them already at medium detail (the island lamps, the crates
of crateMesh, the handcart, the valve, cage, gauge, globe sign, stall, crane, lift tower, mine mouth, gas holder, pump
engine, the dome stack, Ballastra's crates and lanterns): those were left. Also left: the story machines, the buildings
and the nature (139-142's). **Rebuilt here: the 44 kinds that still read as a code-built shape**: a plain box, cylinder,
sphere or wedge, or a bare lathe.

**The budget:** small 300, medium 600, large 1,200 triangles; a piece placed more than 20 times in a region at half
its class. Every piece is at or under its limit (the build lists any piece over it as OVER: none).

## The table
Old triangles are the old makers' counts (from the code; "~" where the maker's size varies).

### Citadel (`props138_citadel`: town, cart, harbour)
| Kind | Old maker (file) | Old → new | Class |
|---|---|---|---|
| radio | `town.js` radio: a box, a dial, two knobs, an aerial | ~120 → 274 | small |
| well | `town.js` well: a stone ring, two box posts, two roof slabs, a crank, a bucket | ~560 → 1,188 | large |
| wellWater | the well's water disc (its own piece, so `setWater` can still empty it) | 16 → 16 | small |
| flowerPot | `town.js` pot: a 5-point lathe, a leaf blob, ball flowers | ~150 → 271 | small |
| windowBox | `architecture.js` flowerBox: a plain box, icosahedron leaves and flowers | ~290 → 292 | small |
| heatPost | `town.js` heatPosts: 8/10-sided cylinders, plain collars, an open cup (the gem stays the game's: spot `gem`) | ~300 → 478 | medium |
| awningPole | `town.js` awningCorner: an 8-sided rod, a foot, a knob, a ring | ~120 → 272 | small |
| cartBench | `towncart.js` cart-stop bench: a slab on two box legs | 36 → 292 | medium |
| cartPost | `towncart.js` cart-stop post: a 6-sided pole, two sign planes, a box cap (the boards stay the game's: spot `board`) | ~40 → 342 | medium |
| fencePost | `island.js` meshFence post: three 8-sided cylinders | ~96 → 202 | small |
| bitt | `island.js` mooringLine bitt: one 8-sided cylinder | 32 → 280 | small |

### Desert (`props138_desert`: village, camp, tools)
| Kind | Old maker (file) | Old → new | Class |
|---|---|---|---|
| oldCrate | `desertold.js` crate: a plain box | 12 (44 with its lid) → 256 | small |
| campCrate | `desertdress.js` crates: bevelled boxes | ~44 → 252 | small |
| stool | `desertdress.js` stool: a 10-sided seat on three rods | ~80 → 164 | small |
| drumRed / drumBlue | `desertdress.js` drum: a 14-sided cylinder, three rims | ~220 → 270 | small |
| awning / awningBlue | `desertdress.js` awn: one sloped quad on two rods | ~40 → 224 | medium |
| lanternPost | `desertdress.js` lanternPost: a rod, an arm, a box lantern, a cone roof | ~90 → 248 | medium |
| tentSand / tentSage | `desertdress.js` tent: ~20 cloth triangles, ropes and pegs | ~90 → 496 | large |
| tarpHeap | the camp's covered equipment pile: a wedge | 10 → 544 | medium |
| sampleTray | `desertdress.js` sampleTray: a box, three gems | ~60 → 260 | small |
| pickaxe | `desertdress.js` pickaxe: a rod and a box head | ~30 → 98 | small |
| shovel | `desertdress.js` shovel: a rod and a box blade | ~30 → 124 | small |

### Hamalayi (`props138_hamalayi`: pass)
| Kind | Old maker (file) | Old → new | Class |
|---|---|---|---|
| tin | `wave5world.js` tin: a 14-sided cylinder, a brass lid (its bob stays the game's: spot `bob`) | ~90 → 272 | small |
| pack | `story/depth.js` buildPack: boxes and a roll | ~70 → 416 | medium |

### Zeelich (`props138_zeelich`: palisade)
| Kind | Old maker (file) | Old → new | Class |
|---|---|---|---|
| plank0 / plank1 / plank2 | `zeelich.js` palisade plank: a plain box (placed many times: half the small class) | 12 → 76-88 | small/2 (150) |

### The Zeelich isles (`props138_isles`: street, goods, ruins; the `props-esmer.js` makers, also used in Zeelich and the Citadel)
| Kind | Old maker (file) | Old → new | Class |
|---|---|---|---|
| bin | bin: an octagonal lathe, two brass tori, a lid lathe, a slot box | ~460 → 488 | medium |
| post | post: a 9-point lathe | ~130 → 240 | small |
| bollard | bollard: a 7-point lathe and a rope torus | ~260 → 256 | small |
| pole | pole: a lathe base, an 8-sided pole, a ball (its pennant stays the game's: spot `flag`) | ~150 → 312 | medium |
| railPost | railRun post: 6-sided cylinders (placed many times) | ~24 → 150 | small/2 (150) |
| railingBay | railing: a stone lathe post, two teal rails per 1.7 m bay (141 on Otringal) | ~200 → 250 | medium/2 (300) |
| jars | jars: three 8 x 10 lathes | ~480 → 426 | medium |
| honeyJars | honeyJars: four 7 x 10 lathes with caps | ~300 → 225 (three jars) | small |
| gasBottles | gasBottles: four 10-sided cylinders with half spheres, a rack | ~400 → 548 | medium |
| brokenCol | brokenCol: a 5 x 10 lathe, the top cut on a slant | ~100 → 290 | medium |

### Ballastra (`props138_ballastra`: harbour, gardens)
| Kind | Old maker (file) | Old → new | Class |
|---|---|---|---|
| blBollard | `look.js` bollard: a 7 x 10 lathe and a rope torus | ~260 → 264 | small |
| blRailBay | `look.js` railRun, the timber kind: box posts with caps, box rails (81 in three places) | ~60 → 188 | medium/2 (300) |
| ballastPot | `look.js` ballastPot: an 8 x 12 lathe, a band and a lug | ~200 → 272 | small |
| blBasket | `gardens.js` basket: a 5 x 10 lathe, a half torus | ~120 → 294 | small |

**Totals:** citadel 3,907; desert 3,926; hamalayi 688; zeelich 244; isles 3,185; ballastra 1,018 (all pieces of each kit
once).

## Notes for the cloud
- **Spots** (each piece's `userData.spots`): well `water`, `bucket`; heatPost `gem`; cartBench `seat`; cartPost `board`;
  awningPole `corner`; bitt `rope`; windowBox `wall`; awning `wall`; lanternPost `lampFlame`; tents `door`; tin `bob`;
  pole `flag`; stool `seat`.
- **Kept the game's:** the well's water as its own piece; the heat-post gem; the cart stop's painted boards; the tent's
  inside (bedroll, pillow, box, lamp); the pole's pennant; the tin's bob and wire; the fence's chain-link and rails; the
  awning pole's brace to the wall.
- **Scaled by the game:** windowBox is 1.0 m long (scale it along x to the window); awningPole is 2.0 m.
- **Colours:** each piece in its old maker's colours. The bin is teal, as the old default; a recoloured bin is a new piece.
- **Built with fewer parts than the first try, for the budget:** the radio's feet became two runners; the flower pot has
  three flowers; the honey jars are three; the gas bottles' hand wheels are flat plates.

## Pictures (`captures/props138/`; the review page, beside Twinsen)
`citadel.jpg`, `citadel_town.jpg`, `citadel_cart_harbour.jpg`, `desert.jpg`, `desert_camp.jpg`, `desert_small.jpg`,
`hamalayi.jpg`, `zeelich.jpg`, `isles.jpg`, `isles_goods.jpg`, `ballastra.jpg`; all in `contact-sheet.jpg`.

## Checks
- The six builds: no errors, nothing OVER.
- **Fixed after the first push (7.12):** the stool's seat and the honey jars' cloth caps were turned inside out (a lathe
  profile that runs outward along a top faces down); both rebuilt, the kits re-exported.
- The review page loads every kit (`kitview.ready`) with no page errors (one 404 for a missing resource, the same on every kit).
- **Not run:** the suites, the game in any place, frame timings (no measurements, as asked). Nothing is placed, so the
  game itself is unchanged.
