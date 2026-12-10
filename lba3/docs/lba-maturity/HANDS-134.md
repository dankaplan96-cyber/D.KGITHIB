# HANDS-134: the residents' hands at work (ORDER-134)

**Branch:** `local/order-134`, on `local/order-133`.
**Blender:** `tools/blender/props134_poly.py` (`kit122_poly.py`'s `run()`), 13 hand props, each under 300 triangles.
- **The export:** `assets/poly/props134.json`, read by `src/game/props134.js` (`kitpack.js`).
- **The working file:** `art/blender/props134/props134.blend`.
- **Review page:** `handreview.html?c=mira&pose=use&yaw=35` (`&p=`, `&pose=idle|tinker|use|reach|…`, `&t=`, `&yaw=`):
  the props in a resident's right hand, mounted as below.
- **Wired by the cloud:** `workhands.js`, `walkers.js` and the rig are not changed.

## The survey: which work poses hold nothing
`workhands.js` puts a working hand ON what stands there (a top, a face, the ground); nothing is held. The one thing a
resident holds today is walkers.js's `CARRY` (a basket, a crate, a can, a case, a sack: primitive meshes, while walking).
So every work stop's hands are empty. The stops by act (the rounds in `walkers.js`, `walkrounds.js`, `roomlife.js`,
`castrounds.js`; `actAnim` maps a stop's act to its pose):

| Stop act → pose | Stops | What they work at | The prop |
|---|---|---|---|
| `tinker` | 31 (6 named in rounds, the rest from rooms and cast) | a workbench, a range, a register, crate stacks | **hammer**, **spanner**, **ladle** (the range: roomlife.js `stove`), **ledger** (the register, the crates) |
| `tend` → `kneelWork` | 6 + 1 | a bed, a planter | **trowel**, **rake** |
| `browse` → `tinker` | 5 | a shelf, a stall | **ledger** |
| `rest` → `wipe` | 7 + 4 | a table, a counter | **rag** |
| `put` → `setDown` | 4 + 1 | a shelf, a crate | **basket** (walkers.js CARRY's, rebuilt) |
| `draw` → `reach`, `dip` → `touchWater` | 4 + 2 + 1 | a well, a trough, the water | **bucket** |
| `water` → `potting` | 2 + 1 | the plants | **watering can** (CARRY's `can`, rebuilt) |
| `use`, `tapTurn`, `reachHigh` | 10 | a machine, a valve, a hook | **spanner**; **lantern** (`reachHigh` at a hook, the evening rounds) |
| `warm` → `reach`, `knock` → `tapTurn` | 4 + 5 | a heat post, a door | none (a hand held out; a knuckle) |
| (no act yet) | | a doorstep, a quay | **broom**, **fishing rod** (asked for; the harbours' fishers stand with `stand`) |

## The grip (one rule for all 13)
- **The piece's frame:** the origin is the middle of the fist, and the part the fist closes round (a handle, a bail's top,
  a book's spine, a bunched cloth) runs along the piece's **+z** through it. A piece that hangs (a bucket, a can, a
  basket, a lantern, the ledger, the rag) hangs toward **-y**, as `CARRY`'s kinds hang from the hand.
- **The bone:** the right hand: `handR` on the polygon residents (characters.js `finishRig`), `rig.j.armR.hand` on the
  rig's own people. In the hand bone's space the fingers point along -y and the palm faces +x (handik.js), so a fist's
  bar runs along z.
- **The mount:** `hand.add(piece)`, no turn, `piece.position = spots.grip.hand` = **(0.028, −0.062, 0.012)** (handik.js
  `PALM`, 2 cm into the curled fingers), `piece.scale = 1 / the hand's world scale` (the pieces are in metres; on Mira
  the hand's scale is 1.018, the root's).
- **Each piece's spot** `grip`: `{ p: [0, 0, 0], bone: 'handR', axis: [0, 0, 1], hand: [0.028, -0.062, 0.012] }`. Other
  spots: `tip` (the broom's, the rake's, the rod's), `float`, `head`, `bowl`, `rose`, `base` (where a hanging piece
  stands when set down), `flame` (the lantern's light).
- **A hanging arm** holds a bail level and a handle forward; **a work pose's forward arm** (`use`, `tinker`) holds a
  handle upright, as the pictures show. Where a pose needs the tool at another angle (a sweep, a rake's pull), the turn
  is the pose's own (the hand's), not the piece's.

## The props
| Piece | Triangles | What it is |
|---|---|---|
| broom | 108 | A besom: a turned handle, the twigs bound with a cord and splaying out |
| rake | 164 | A long handle, an iron head with ten teeth bent down |
| fishingRod | 186 | A cork grip, a small reel, the rod tapering away with two rings, the line and a red float |
| hammer | 80 | The handle, the iron head with its face and claw |
| trowel | 76 | A turned handle, a brass ferrule, the curved blade |
| wrench | 108 | A flat shank, an open jaw, a ring at the other end |
| ladle | 134 | The long handle with its hook, the deep bowl turned down |
| bucket | 156 | Staves in two shades, two iron hoops, water inside, an iron bail |
| wateringCan | 168 | A tin body, the long spout forward with its rose, the top handle |
| basket | 160 | A woven body in light and dark bands, an arched handle, a cloth over the load |
| lantern | 208 | A ring, a brass cap, warm glass in four posts, a drip base |
| ledger | 84 | Leather boards with darker corners, the pages, a ribbon; held by its spine |
| rag | 72 | A cloth bunched in the fist, hanging in folds |

No look of a person changes; Twinsen holds none of them.

## Pictures (the review page: no place from the game)
- `captures/props134/tools-front.jpg`, `tools-34.jpg`: the broom, rake, rod, hammer, trowel, spanner and ladle in Mira's
  right hand in the `use` pose, front and three-quarter.
- `captures/props134/carried-front.jpg`, `carried-34.jpg`: the bucket, can, basket, lantern, ledger and rag in her
  hand at rest (`idle`).

## Checks
- `props134_poly.py` builds with every piece under 300 triangles (1704 for the 13).
- `handreview.html` mounts each on Mira's `handR` with no error.
- **Not run:** the game (nothing is wired), the suites, frame timings.
- **Left for the cloud:** which stop holds which prop (the table above is the survey's suggestion), taking the prop out
  of the hand when the pose ends, and the pose angles for sweeping and raking.
