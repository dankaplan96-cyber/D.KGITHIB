# PLACE-324: where each thing logically belongs (scan of the whole game)

The user (3.12): "Things stand in odd places. For example, the tap at the entrance to Twinsen's house is in a strange spot. Is there a way to know where the logical place of each thing is? Scan the whole game."

Status: **Automated runtime only** (SwiftShader, new-game state, `?nocine`). Report only: nothing was moved. The user marks which rows to fix.

## How it judges

`tests/place-logic.mjs` builds every outdoor area and every room with the same collection as `tests/place-scan.mjs` (props.js's Kit records, plus the meshes built outside the Kit grouped by maker). `tests/lib/placelogic.mjs` gives each piece a kind from its name, maker or instance name, then checks it against one small rule for that kind. The rules and their measures:

| rule | severity | the check |
|---|---|---|
| doorside | 30 | Within 1 m of a door whose facing is not recorded, but against a wall, so most likely beside the door. |
| door | 100 | A standing piece in front of a door. For Citadel's houses this is the 1.2 m wide, 1 m deep area before the door. Indoors it is the 1 m lane into the room from the exit. For a door whose facing is not recorded, it means within 1 m of the door's trigger. |
| narrow | 90 | A standing piece on a walkway or bridge narrower than 1.6 m. |
| path | 70 | A footprint within 0.6 m of a path's centre line (Citadel, `world.js` PATHS), or in the middle of a walkway. |
| tapfree | 60 (+10 beside a path) | A tap 0.4 m or more from every wall, post or tall piece. |
| tapalone | 25 | A tap with no door within 4 m and no bed, trough or basin within 2.5 m. |
| benchwall | 50 | The seat faces a wall, building or tall piece less than 0.8 m before its front edge. |
| signaway | 50 | The text side faces a wall less than 0.6 m off, or turns more than 120° away from its approach. The approach is the nearest path point within 6 m, otherwise the nearest door within 8 m. |
| alone | 40 | Barrels, crates or sacks 1.2 m or more from every wall, with no other piece within 0.8 m. |
| noticeoff | 35 | A mailbox or notice board with no door and no path within 3 m. |
| benchback | 20 | No wall, building, hedge or tall piece within 1.2 m behind the bench. |
| lampopen | 15 | A standing lamp 2 m or more from any wall and 4 m or more from any path (Citadel only). |
| potaway | 10 | A bin, pot or planter 0.6 m or more from every wall, with no door within 2.5 m. |

A "wall" here means any of these:
- a building's tall thin part;
- a solid building collider (1.9 m or taller);
- a tall piece (1.2 m or taller, not a lamp, sign or hung thing);
- indoors, the room's edge and its tall colliders.

The free distance is measured with rays in 16 directions from the piece's edge, in 5 cm steps. Each row shows the piece's worst rule first, and the others after `+`. Where place-scan's LEFT list already explains the same complaint as by design, that row is marked and its severity divided by 10.

Run it again with `SERVE=1 BOOT_TIMEOUT=900000 node tests/place-logic.mjs`, or offline on a saved collection with `FROM=<dump.json>`.

## The user's example: the tap at Twinsen's door

**Flagged: row #10, rule `tapfree`, severity 73** (the 10th worst in the game; sheet 1, frame 10).

Compass: +z is south (`world.js` PATHS: "south through the fields to Twinsen's door" runs to rising z).

- **What it is.** The garden standpipe, built by `story/hometap.js` at `YARD = { x: -43.9, z: 74.7 }` through `Prologue.decorate`. It is 1.0 m tall, as measured. Its group has no prop name, so the scan finds it by that source constant. The script reads the constant from the file, so the row follows the tap if it moves. The source comment describes a brass riser with a tap on a stone foot and a bucket under it (source only; the scan does not see the bucket as a piece).
- **Where it stands (measured).**
  - The house is a solid collider whose east face is at x -46.85. The door trigger is at (-46.15, 77.2) and faces +x (east).
  - The tap stands 2.25 m east of the door point and 2.5 m north of it, 3.0 m from the door. That is across the garden path from the door.
  - It is 0.78 m from the path's centre line (the south path to Twinsen's door), so it stands inside the path's 2.4 m trodden width.
  - The nearest wall is 2.92 m away: that house. Nothing holds it: no wall, post or bed.
- **Why it reads as odd.** A garden tap belongs on the house wall, or on a post by the door or a bed. This one stands loose in the walkway. Row #9, the crooked street sign (`town.js` sign), stands 0.9 m from it in the middle of the same path, so the two stand together in the way. Row #208, Twinsen's barrels (also on the path), is by design: the home-barrels search spot.
- **Suggested logical spot.** On the house's east wall, 1.2 m north of the door, against the wall's face: about (-46.7, 76.0). That is 0.95 m from the house's north-east corner. Spout at hand height (about 0.8 m), its bucket under it.
- **What moves with it (source only).** In `story/hometap.js`, the standpipe group, its collider (`r 0.2`), its stream and the hand spot all use `YARD`. The hand spot is `touch(YARD.x, YARD.z, -Math.PI / 2, ...)`, and its approach would need to face the path side. The comment "where the lane's pipe ends" says the lane's pipe meets it there. Moving it touches chapter 1's tutorial step `pr_yard`. The flag stays the same.

## What the rules cannot judge

- **Paths exist only in Citadel.** Citadel has path centre lines (`world.js` PATHS). The other areas have no path splines and no navigation mesh in the collection. There, the `path` and `narrow` rules read only walkways and bridges, which are long narrow standable bricks with a drop at both sides. `lampopen`, a sign's approach from a path, and a notice board by a path run only in Citadel. A lamp or barrel in the middle of an isle's street is caught only if a door or walkway is near it.
- **Door facing is often unknown.** It is known for Citadel's 12 houses and for every room's exit. The isles', the Desert's and the Hamalayi's doors are story triggers without a facing. For those, the `door` rule uses "within 1 m of the trigger", which cannot tell "before the door" from "beside it". This applies to rows #1 to #5. A piece there that is against a wall is demoted to `doorside` (severity 30; rows #68 and #69), because it most likely stands beside the door. A piece whose footprint covers the door's point is the door's own frame, arch or porch, and is skipped. That removed the first run's row #1, the c3gallery door arch.
- **No terrain edges or views.** The collection does not include the terrain, so "its back to an edge" and "facing a view" cannot be read. `benchback` (32 rows, severity 20) flags every bench with nothing built behind it. Some of these face a view or a square on purpose.
- **Sign facing is partial.** It is judged only for signs built outside the Kit that have a painted text plane. 13 signs have no recorded text plane (the Kit's Hamalayi signs among them), and 15 have no path or door within reach to face. The Kit's own signs and boards are not judged for facing.
- **Bench facing is partial.** It comes from the back (the highest part) for benches built outside the Kit, and from the frame's forward axis for the Kit's. 6 benches have no back to read.
- **Taps.** The whole game has only one tap built as a piece of its own: the user's standpipe. Kitchen taps are part of their sinks, and the pump rooms' valves are part of their pipes. So the tap rules judged one object.
- **Lamp spacing.** Measured only as a Citadel note. The 5 standing lamps near paths are 12.6 to 52.1 m apart (median 17.6 m): uneven, but the town's lighting is mostly wall and hung lamps, which this scan does not judge. Hung and wall-mounted pieces are not judged for placement at all.
- **Unclassified pieces.** The Kit's `custom` pieces (about 500) and groups named after their builder (`buildIsland0`, `buildOldPlaces` ...) get no kind. Only the door and path rules apply to them, and only if they read as dressing.
- **Only the new-game state.** Props that appear or move with later chapters or quests were not visited. The thumbnails are SwiftShader renders from a staged camera, not a played look. A piece under an overhang can be hidden in its frame.
- **The pot rules are noisy.** `potaway` (102 rows, severity 10) includes planters set out on purpose in open squares. These rows are the lowest in the list.

## Runtime coverage, area by area

All areas and rooms were built and judged in one run: a new game with `?nocine`, on build `9d12dce3` plus this branch's test files. That build does not include origin's later ORDER-117 prop rebuild. Evidence: **automated runtime only**.

- **Outdoor areas: 17.** Pieces judged in each: citadel 1863, zeelich 555, desert 789, hamalayi 421, ballastra 169, bl_arches 258, bl_gardens 128, p68 80, isle_otringal 2427, isle_knartas 360, isle_mosquibee 298, isle_celebration 106, isle_undergas 332, isle_platform 901, isle_liftdock 177, isle_orchard 126, isle_oldwatch 24.
- **Rooms: 148**, with 1941 pieces between them. 6 rooms have findings (projoffice, c3deep, upper, sewer, baggage, otrhotel); 142 have none.
- **Kinds recognised:** storage 688, pot/planter/bin 200, lamp 234, bench 96, sign 66, notice 7, tap 1.
- **Thumbnails:** 108 of the 208 flagged rows, which are the top 90 plus the 3 worst of every area. They are numbered to match the list. Sheet 1 (`captures/place-324/sheet-01.jpg`) is #1 to #30, and the later sheets run to `sheet-04.jpg`. The other 100 rows (mostly `potaway` and `benchback`, the lowest severity) have no thumbnail. Every row with its measures is in `captures/place-324/findings.json`.
- **Not run:** a played check of any row, other chapters' states, and the feedback guard (nothing was moved).

<!-- place-logic:begin -->
Generated by `tests/place-logic.mjs` (new game state; automated runtime only). 208 pieces flagged (212 findings) in 22 of 165 areas and rooms. Numbers match the thumbnails in `captures/place-324/`.

### Counts per rule

| rule | findings |
|---|---|
| potaway | 102 |
| alone | 56 |
| benchback | 32 |
| path | 7 |
| door | 5 |
| lampopen | 4 |
| doorside | 2 |
| benchwall | 1 |
| tapfree | 1 |
| noticeoff | 1 |
| signaway | 1 |

### Counts per area (flagged pieces / findings / pieces judged)

| area | flagged | findings | pieces | doors (facing known) | walkways | path data |
|---|---|---|---|---|---|---|
| isle_otringal | 32 | 32 | 2427 | 25 (0) | 4 | no |
| citadel | 27 | 30 | 1863 | 18 (12) | 33 | yes |
| isle_undergas | 30 | 30 | 332 | 1 (0) | 0 | no |
| isle_knartas | 20 | 21 | 360 | 20 (0) | 1 | no |
| zeelich | 19 | 19 | 555 | 2 (0) | 23 | no |
| ballastra | 13 | 13 | 169 | 0 (0) | 9 | no |
| desert | 9 | 9 | 789 | 14 (0) | 6 | no |
| bl_arches | 9 | 9 | 258 | 0 (0) | 3 | no |
| isle_orchard | 9 | 9 | 126 | 1 (0) | 0 | no |
| bl_gardens | 8 | 8 | 128 | 0 (0) | 13 | no |
| isle_celebration | 8 | 8 | 106 | 2 (0) | 0 | no |
| isle_platform | 8 | 8 | 901 | 7 (0) | 4 | no |
| projoffice | 3 | 3 | 57 | 1 (1) | 0 | no |
| isle_oldwatch | 3 | 3 | 24 | 0 (0) | 0 | no |
| isle_mosquibee | 2 | 2 | 298 | 2 (0) | 2 | no |
| isle_liftdock | 2 | 2 | 177 | 0 (0) | 1 | no |
| c3deep | 1 | 1 | 63 | 2 (2) | 0 | no |
| hamalayi | 1 | 1 | 421 | 7 (0) | 24 | no |
| upper | 1 | 1 | 4 | 3 (3) | 0 | no |
| sewer | 1 | 1 | 6 | 2 (2) | 0 | no |
| baggage | 1 | 1 | 25 | 1 (1) | 0 | no |
| otrhotel | 1 | 1 | 29 | 1 (1) | 0 | no |
| bl_shed | 0 | 0 | 7 | 1 (1) | 0 | no |
| bl_oren | 0 | 0 | 7 | 1 (1) | 0 | no |
| bl_mags | 0 | 0 | 8 | 1 (1) | 0 | no |
| bl_pump | 0 | 0 | 6 | 1 (1) | 0 | no |
| bl_cradles | 0 | 0 | 1 | 1 (1) | 0 | no |
| bl_tunnel | 0 | 0 | 2 | 1 (1) | 0 | no |
| bl_kiln | 0 | 0 | 4 | 1 (1) | 0 | no |
| bl_house | 0 | 0 | 4 | 1 (1) | 0 | no |
| p68 | 0 | 0 | 80 | 0 (0) | 4 | no |
| p68_tavern | 0 | 0 | 0 | 1 (1) | 0 | no |
| p68_library | 0 | 0 | 0 | 1 (1) | 0 | no |
| p68_lock | 0 | 0 | 0 | 1 (1) | 0 | no |

Rooms with no finding: 143 (every room listed in `captures/place-324/findings.json` coverage).

### Top 30 across the game

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 1 | isle_knartas | jar | 2267.04, 1831.74 | **door**: stands within 1 m of the door to ih_knartas_38_36 (its facing is not recorded). 0.41 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 2 | isle_otringal | drum (storage) | 1944.82, 1737.74 | **door**: stands within 1 m of the door to ih_otringal_47_m68 (its facing is not recorded). 0.78 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 3 | isle_otringal | planter (pot) | 1886.17, 1793.58 | **door**: stands within 1 m of the door to otrhotel (its facing is not recorded). 0.81 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 4 | isle_knartas | bench (bench) | 2260.21, 1824.72 | **door** +benchback: stands within 1 m of the door to ih_knartas_28_29 (its facing is not recorded). 0.89 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 5 | isle_knartas | planter (pot) | 2255.98, 1812.95 | **door**: stands within 1 m of the door to ih_knartas_22_15 (its facing is not recorded). 0.94 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 6 | citadel | barrels (storage) | -75.47, -75.76 | **path**: stands in the middle of a path. its footprint 0 m from the path's centre line (world.js PATHS) | at the path's edge, 2.83 m from its centre line, at about (-73.38, -76.56) |
| 7 | citadel | crateMesh (storage) | -68, -75.6 | **path** +alone: stands in the middle of a path. its footprint 0.06 m from the path's centre line (world.js PATHS) | at the path's edge, 2.93 m from its centre line, at about (-69.72, -77.04) |
| 8 | citadel | crateMesh (storage) | -81, -76 | **path** +alone: stands in the middle of a path. its footprint 0.16 m from the path's centre line (world.js PATHS) | at the path's edge, 2.93 m from its centre line, at about (-78.9, -76.55) |
| 9 | citadel | sign (sign) | -44.63, 75 | **path**: stands in the middle of a path. its footprint 0.18 m from the path's centre line (world.js PATHS) | at the path's edge, 2.88 m from its centre line, at about (-43.63, 76.91) |
| 10 | citadel | tap (garden standpipe) (tap) | -43.79, 74.7 | **tapfree**: stands free at the side of a path, not on a wall or post. 2.92 m to the nearest wall (a building); 0.78 m from the path's centre line; door 3.03 m (house:twinsen); a bucket or basin under it | on the wall beside the door to house:twinsen, 1.2 m to its side, against the wall's face, at about (-46.7, 76); spout at hand height (~0.8 m), a bucket under it — *moves with it: story/hometap.js YARD: the standpipe group, its collider, its stream, the hand spot (touch) and the pipe running to it from the lane all key off YARD* |
| 11 | isle_platform | boardSign (sign) | 3910.11, 1774.69 | **signaway**: shows its back to the approach (the door to ih_platform_27_m31 2.47 m off). text faces +z, the approach is toward -x-z (124° away) | turned to face -x-z, toward the door to ih_platform_27_m31 |
| 12 | citadel | bench (bench) | -110.5, 40.58 | **benchwall**: its seat faces a tall piece (boardMesh) 0.57 m off. a ray from the seat's front edge along its facing meets a tall piece (boardMesh) at 0.57 m (< 0.8 m) | turned round: its back to that tall piece (boardMesh), facing +x |
| 13 | citadel | crateMesh (storage) | -46, -26 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 14 | zeelich | barrel (storage) | 2349.15, -0.2 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 15 | desert | barrel (storage) | 3445.5, 37 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 16 | desert | crate (storage) | 3440.5, 19.37 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 17 | desert | crate (storage) | 3458, 8.5 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 18 | ballastra | jarCrate (storage) | -31.4, 12.4 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 19 | bl_arches | jarCrate (storage) | -14.6, 11.6 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 20 | bl_arches | sack (storage) | -25.8, 11.02 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 21 | bl_gardens | sack (storage) | -50.44, 16.48 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 22 | isle_otringal | barrel (storage) | 1961.05, 1863.13 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 23 | isle_otringal | barrel (storage) | 1884.49, 1805.81 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 24 | isle_knartas | barrel (storage) | 2215.86, 1788.82 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 25 | isle_knartas | barrel (storage) | 2219.08, 1780.58 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 26 | isle_knartas | barrel (storage) | 2220.53, 1787.71 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 27 | isle_knartas | barrel (storage) | 2253.21, 1832.03 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 28 | isle_knartas | barrel (storage) | 2196.7, 1781.2 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 29 | isle_undergas | gasBottles (storage) | 3197.24, 1781.68 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 30 | isle_undergas | gasBottles (storage) | 3235.21, 1843.25 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |

### Per area, worst first

#### isle_knartas

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 1 | isle_knartas | jar | 2267.04, 1831.74 | **door**: stands within 1 m of the door to ih_knartas_38_36 (its facing is not recorded). 0.41 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 4 | isle_knartas | bench (bench) | 2260.21, 1824.72 | **door** +benchback: stands within 1 m of the door to ih_knartas_28_29 (its facing is not recorded). 0.89 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 5 | isle_knartas | planter (pot) | 2255.98, 1812.95 | **door**: stands within 1 m of the door to ih_knartas_22_15 (its facing is not recorded). 0.94 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 24 | isle_knartas | barrel (storage) | 2215.86, 1788.82 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 25 | isle_knartas | barrel (storage) | 2219.08, 1780.58 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 26 | isle_knartas | barrel (storage) | 2220.53, 1787.71 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 27 | isle_knartas | barrel (storage) | 2253.21, 1832.03 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 28 | isle_knartas | barrel (storage) | 2196.7, 1781.2 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 40 | isle_knartas | barrel (storage) | 2249.71, 1785.89 | **alone**: stands alone in the open. 3.52 m to the nearest wall (a tall piece (francoHut)); no other piece within 0.8 m | against a tall piece (francoHut) 3.52 m toward -z, at about (2249.71, 1781.94), with the other goods |
| 53 | isle_knartas | barrel (storage) | 2259.1, 1768.8 | **alone**: stands alone in the open. 1.97 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 1.97 m toward -z, at about (2258.26, 1766.76), with the other goods |
| 68 | isle_knartas | jar | 2274.45, 1832.55 | **doorside**: stands within 1 m of the door to ih_knartas_44_37, against the wall (most likely beside it; the door's facing is not recorded). 0.4 m from the door's trigger point; a wall within 0.3 m | check in play: if it is before the door, at least 1 m to its side against the wall |
| 69 | isle_knartas | jar | 2272.37, 1832.56 | **doorside**: stands within 1 m of the door to ih_knartas_44_37, against the wall (most likely beside it; the door's facing is not recorded). 0.86 m from the door's trigger point; a wall within 0.3 m | check in play: if it is before the door, at least 1 m to its side against the wall |
| 86 | isle_knartas | bench (bench) | 2236.2, 1775.71 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | back onto a wall 0.02 m toward -x+z, facing away from it |
| 87 | isle_knartas | bench (bench) | 2268.7, 1777.21 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | back onto a tall piece (francoHut) 0.37 m toward -x+z, facing away from it |
| 88 | isle_knartas | bench (bench) | 2259.21, 1754.72 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | at the path's or square's edge, its back to the verge or a hedge |
| 146 | isle_knartas | bin (pot) | 2260.22, 1791.78 | **potaway**: stands away from every wall and door. no wall within 3 m; door 4.95 m | no wall within reach: by the nearest building's wall or door instead |
| 147 | isle_knartas | bin (pot) | 2253.44, 1796.27 | **potaway**: stands away from every wall and door. no wall within 3 m; door 11.4 m | no wall within reach: by the nearest building's wall or door instead |
| 148 | isle_knartas | bin (pot) | 2241.28, 1788.22 | **potaway**: stands away from every wall and door. no wall within 3 m; door 9.18 m | no wall within reach: by the nearest building's wall or door instead |
| 149 | isle_knartas | planter (pot) | 2242.07, 1786.74 | **potaway**: stands away from every wall and door. no wall within 3 m; door 7.18 m | no wall within reach: by the nearest building's wall or door instead |
| 175 | isle_knartas | bin (pot) | 2265.67, 1830.16 | **potaway**: stands away from every wall and door. 2.72 m to the nearest wall (a wall); door 2.71 m | against a wall 2.72 m toward +x+z, at about (2266.81, 1832.91) |

#### isle_otringal

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 2 | isle_otringal | drum (storage) | 1944.82, 1737.74 | **door**: stands within 1 m of the door to ih_otringal_47_m68 (its facing is not recorded). 0.78 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 3 | isle_otringal | planter (pot) | 1886.17, 1793.58 | **door**: stands within 1 m of the door to otrhotel (its facing is not recorded). 0.81 m from the door's trigger point | at least 1 m to the side of the door, against its wall |
| 22 | isle_otringal | barrel (storage) | 1961.05, 1863.13 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 23 | isle_otringal | barrel (storage) | 1884.49, 1805.81 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 38 | isle_otringal | crate (storage) | 1896.58, 1844.09 | **alone**: stands alone in the open. 3.97 m to the nearest wall (a tall piece (planks)); no other piece within 0.8 m | against a tall piece (planks) 3.97 m toward +x, at about (1900.59, 1845.75), with the other goods |
| 41 | isle_otringal | crate (storage) | 1904.28, 1849.87 | **alone**: stands alone in the open. 3.47 m to the nearest wall (a tall piece (planks)); no other piece within 0.8 m | against a tall piece (planks) 3.47 m toward -x-z, at about (1901.19, 1846.78), with the other goods |
| 47 | isle_otringal | crate (storage) | 1885.87, 1800.72 | **alone**: stands alone in the open. 2.42 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 2.42 m toward +z, at about (1885.87, 1803.32), with the other goods |
| 62 | isle_otringal | barrel (storage) | 1918.99, 1805.31 | **alone**: stands alone in the open. 1.57 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 1.57 m toward -x-z, at about (1917.15, 1804.54), with the other goods |
| 84 | isle_otringal | bench (bench) | 1892.02, 1809.45 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | at the path's or square's edge, its back to the verge or a hedge |
| 85 | isle_otringal | bench (bench) | 1909.82, 1804.31 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x) | back onto a tall piece (deck) 1.57 m toward +x, facing away from it |
| 130 | isle_otringal | planter (pot) | 1890.84, 1807.04 | **potaway**: stands away from every wall and door. no wall within 3 m; door 14.59 m | no wall within reach: by the nearest building's wall or door instead |
| 131 | isle_otringal | planter (pot) | 1887.81, 1810.31 | **potaway**: stands away from every wall and door. no wall within 3 m; door 16.99 m | no wall within reach: by the nearest building's wall or door instead |
| 132 | isle_otringal | planter (pot) | 1916.31, 1789.81 | **potaway**: stands away from every wall and door. no wall within 3 m; door 11.98 m | no wall within reach: by the nearest building's wall or door instead |
| 133 | isle_otringal | planter (pot) | 1912.81, 1813.81 | **potaway**: stands away from every wall and door. no wall within 3 m; door 12.33 m | no wall within reach: by the nearest building's wall or door instead |
| 134 | isle_otringal | planter (pot) | 1891.81, 1820.61 | **potaway**: stands away from every wall and door. no wall within 3 m; door 11.39 m | no wall within reach: by the nearest building's wall or door instead |
| 135 | isle_otringal | planter (pot) | 1894.81, 1797.31 | **potaway**: stands away from every wall and door. no wall within 3 m; door 9.66 m | no wall within reach: by the nearest building's wall or door instead |
| 136 | isle_otringal | bin (pot) | 1872.28, 1859.25 | **potaway**: stands away from every wall and door. no wall within 3 m; door 18.14 m | no wall within reach: by the nearest building's wall or door instead |
| 137 | isle_otringal | bin (pot) | 1870.58, 1859.25 | **potaway**: stands away from every wall and door. no wall within 3 m; door 16.5 m | no wall within reach: by the nearest building's wall or door instead |
| 138 | isle_otringal | bin (pot) | 1916.37, 1788.08 | **potaway**: stands away from every wall and door. no wall within 3 m; door 12.81 m | no wall within reach: by the nearest building's wall or door instead |
| 139 | isle_otringal | bin (pot) | 1915.87, 1826.28 | **potaway**: stands away from every wall and door. no wall within 3 m; door 11.93 m | no wall within reach: by the nearest building's wall or door instead |
| 140 | isle_otringal | bin (pot) | 1911.37, 1871.08 | **potaway**: stands away from every wall and door. no wall within 3 m; door 8.52 m | no wall within reach: by the nearest building's wall or door instead |
| 141 | isle_otringal | bin (pot) | 1898.84, 1879.37 | **potaway**: stands away from every wall and door. no wall within 3 m; door 15.52 m | no wall within reach: by the nearest building's wall or door instead |
| 142 | isle_otringal | bin (pot) | 1888.61, 1871.02 | **potaway**: stands away from every wall and door. no wall within 3 m; door 17.28 m | no wall within reach: by the nearest building's wall or door instead |
| 143 | isle_otringal | bin (pot) | 1915.87, 1853.08 | **potaway**: stands away from every wall and door. no wall within 3 m; door 13.94 m | no wall within reach: by the nearest building's wall or door instead |
| 144 | isle_otringal | bin (pot) | 1889.25, 1848.04 | **potaway**: stands away from every wall and door. no wall within 3 m; door 9.7 m | no wall within reach: by the nearest building's wall or door instead |
| 145 | isle_otringal | bin (pot) | 1880.36, 1852.36 | **potaway**: stands away from every wall and door. no wall within 3 m; door 16.87 m | no wall within reach: by the nearest building's wall or door instead |
| 174 | isle_otringal | bin (pot) | 1891.87, 1822.28 | **potaway**: stands away from every wall and door. 2.72 m to the nearest wall (a tall piece (jar)); door 11.56 m | against a tall piece (jar) 2.72 m toward +x+z, at about (1893.98, 1824.39) |
| 179 | isle_otringal | bin (pot) | 1896.99, 1835.73 | **potaway**: stands away from every wall and door. 2.27 m to the nearest wall (a tall piece (slab)); door 6.55 m | against a tall piece (slab) 2.27 m toward -z, at about (1896.99, 1833.2) |
| 187 | isle_otringal | bin (pot) | 1899, 1861.08 | **potaway**: stands away from every wall and door. 1.27 m to the nearest wall (a wall); door 6.75 m | against a wall 1.27 m toward +x-z, at about (1900.41, 1860.5) |
| 193 | isle_otringal | bin (pot) | 1888.75, 1858.54 | **potaway**: stands away from every wall and door. 1.17 m to the nearest wall (a wall); door 9.54 m | against a wall 1.17 m toward +x-z, at about (1890.07, 1857.99) |
| 197 | isle_otringal | planter (pot) | 1909.31, 1833.81 | **potaway**: stands away from every wall and door. 1.02 m to the nearest wall (a wall); door 4.71 m | against a wall 1.02 m toward -x, at about (1907.84, 1833.81) |
| 203 | isle_otringal | planter (pot) | 1897.81, 1859.81 | **potaway**: stands away from every wall and door. 0.77 m to the nearest wall (a wall); door 5.07 m | against a wall 0.77 m toward -z, at about (1897.81, 1858.59) |

#### citadel

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 6 | citadel | barrels (storage) | -75.47, -75.76 | **path**: stands in the middle of a path. its footprint 0 m from the path's centre line (world.js PATHS) | at the path's edge, 2.83 m from its centre line, at about (-73.38, -76.56) |
| 7 | citadel | crateMesh (storage) | -68, -75.6 | **path** +alone: stands in the middle of a path. its footprint 0.06 m from the path's centre line (world.js PATHS) | at the path's edge, 2.93 m from its centre line, at about (-69.72, -77.04) |
| 8 | citadel | crateMesh (storage) | -81, -76 | **path** +alone: stands in the middle of a path. its footprint 0.16 m from the path's centre line (world.js PATHS) | at the path's edge, 2.93 m from its centre line, at about (-78.9, -76.55) |
| 9 | citadel | sign (sign) | -44.63, 75 | **path**: stands in the middle of a path. its footprint 0.18 m from the path's centre line (world.js PATHS) | at the path's edge, 2.88 m from its centre line, at about (-43.63, 76.91) |
| 10 | citadel | tap (garden standpipe) (tap) | -43.79, 74.7 | **tapfree**: stands free at the side of a path, not on a wall or post. 2.92 m to the nearest wall (a building); 0.78 m from the path's centre line; door 3.03 m (house:twinsen); a bucket or basin under it | on the wall beside the door to house:twinsen, 1.2 m to its side, against the wall's face, at about (-46.7, 76); spout at hand height (~0.8 m), a bucket under it — *moves with it: story/hometap.js YARD: the standpipe group, its collider, its stream, the hand spot (touch) and the pipe running to it from the lane all key off YARD* |
| 12 | citadel | bench (bench) | -110.5, 40.58 | **benchwall**: its seat faces a tall piece (boardMesh) 0.57 m off. a ray from the seat's front edge along its facing meets a tall piece (boardMesh) at 0.57 m (< 0.8 m) | turned round: its back to that tall piece (boardMesh), facing +x |
| 13 | citadel | crateMesh (storage) | -46, -26 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 39 | citadel | crateStack (storage) | -116, 35.02 | **alone**: stands alone in the open. 3.62 m to the nearest wall (a tall piece (custom)); no other piece within 0.8 m | against a tall piece (custom) 3.62 m toward +x, at about (-112.02, 35.02), with the other goods |
| 44 | citadel | chest (storage) | -57.5, 83.9 | **alone**: stands alone in the open. 2.77 m to the nearest wall (a building); no other piece within 0.8 m | against a building 2.77 m toward +x, at about (-54.52, 83.9), with the other goods |
| 48 | citadel | barrels (storage) | -118.74, 52.19 | **alone**: stands alone in the open. 2.37 m to the nearest wall (a tall piece (buildHarbourShed)); no other piece within 0.8 m | against a tall piece (buildHarbourShed) 2.37 m toward -z, at about (-118.74, 49.26), with the other goods |
| 63 | citadel | crateMesh (storage) | -52.5, -1.9 | **alone**: stands alone in the open. 1.52 m to the nearest wall (a tall piece (fn)); no other piece within 0.8 m | against a tall piece (fn) 1.52 m toward +x, at about (-50.62, -1.9), with the other goods |
| 65 | citadel | mkCrate (storage) | -125.1, 46.19 | **alone** +path: stands alone in the open. 1.27 m to the nearest wall (a tall piece (cargoLift)); no other piece within 0.8 m | against a tall piece (cargoLift) 1.27 m toward +x+z, at about (-124.51, 47.62), with the other goods |
| 70 | citadel | bench (bench) | -49.21, -7.43 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x-z) | back onto a tall piece (heatPosts) 3.87 m toward +x+z, facing away from it |
| 71 | citadel | bench (bench) | -36.13, 2.35 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x+z) | back onto a building 2.52 m toward +x, facing away from it |
| 72 | citadel | bench (bench) | -46.48, 82.1 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | back onto a wall 0.02 m toward -x-z, facing away from it |
| 73 | citadel | bench (bench) | -94.4, 30.12 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | back onto a building 1.77 m toward -x, facing away from it |
| 74 | citadel | bench (bench) | -68.08, 28.4 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | at the path's or square's edge, its back to the verge or a hedge |
| 75 | citadel | bench (bench) | -53.3, 34.58 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x) | at the path's or square's edge, its back to the verge or a hedge |
| 76 | citadel | bench (bench) | -48.3, 34.58 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | at the path's or square's edge, its back to the verge or a hedge |
| 77 | citadel | bench (bench) | -117.12, 93 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +z) | at the path's or square's edge, its back to the verge or a hedge |
| 101 | citadel | lamp (lamp) | -37, -0.7 | **lampopen**: stands in the open, lighting no path or wall. 5.52 m from the nearest path's centre line; no wall within 2 m | at the edge of the nearest path or square, 2-2.5 m from its centre line |
| 102 | citadel | lamp (lamp) | -116, 37.4 | **lampopen**: stands in the open, lighting no path or wall. 8.24 m from the nearest path's centre line; no wall within 2 m | at the edge of the nearest path or square, 2-2.5 m from its centre line |
| 103 | citadel | lamp (lamp) | -56.6, 52.2 | **lampopen**: stands in the open, lighting no path or wall. 10.58 m from the nearest path's centre line; no wall within 2 m | at the edge of the nearest path or square, 2-2.5 m from its centre line |
| 104 | citadel | lamp (lamp) | -63.6, 26.2 | **lampopen**: stands in the open, lighting no path or wall. 6.94 m from the nearest path's centre line; no wall within 2 m | at the edge of the nearest path or square, 2-2.5 m from its centre line |
| 196 | citadel | pot (pot) | -45.6, 80.41 | **potaway**: stands away from every wall and door. 1.02 m to the nearest wall (a building); door 3.01 m | against a building 1.02 m toward -x, at about (-46.77, 80.41) |
| 207 | citadel | pot (pot) | -45.59, 26.6 | **path**: stands in the middle of a path. its footprint 0.24 m from the path's centre line (world.js PATHS) | at the path's edge, 2.5 m from its centre line, at about (-47.42, 25.82) — *by design (place-scan LEFT): by design: the pot beside the tavern's door, where its path ends* |
| 208 | citadel | barrel (storage) | -48.77, 74.46 | **path**: stands in the middle of a path. its footprint 0.24 m from the path's centre line (world.js PATHS) | at the path's edge, 3.31 m from its centre line, at about (-49.76, 76.78) — *by design (place-scan LEFT): by design: Twinsen's barrels by his house (the home-barrels search spot)* |

#### isle_platform

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 11 | isle_platform | boardSign (sign) | 3910.11, 1774.69 | **signaway**: shows its back to the approach (the door to ih_platform_27_m31 2.47 m off). text faces +z, the approach is toward -x-z (124° away) | turned to face -x-z, toward the door to ih_platform_27_m31 |
| 37 | isle_platform | barrel (storage) | 3911.34, 1794.16 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 93 | isle_platform | bench (bench) | 3909.21, 1756.22 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | back onto a wall 1.52 m toward +x+z, facing away from it |
| 94 | isle_platform | bench (bench) | 3914.21, 1775.68 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x+z) | at the path's or square's edge, its back to the verge or a hedge |
| 162 | isle_platform | bin (pot) | 3925.22, 1819.78 | **potaway**: stands away from every wall and door. no wall within 3 m; door 7.91 m | no wall within reach: by the nearest building's wall or door instead |
| 163 | isle_platform | bin (pot) | 3913.04, 1806.95 | **potaway**: stands away from every wall and door. no wall within 3 m; door 5.37 m | no wall within reach: by the nearest building's wall or door instead |
| 164 | isle_platform | bin (pot) | 3898.28, 1753.2 | **potaway**: stands away from every wall and door. no wall within 3 m; door 9.36 m | no wall within reach: by the nearest building's wall or door instead |
| 172 | isle_platform | bin (pot) | 3914.59, 1774.18 | **potaway**: stands away from every wall and door. 2.82 m to the nearest wall (a wall); door 7.3 m | against a wall 2.82 m toward -x-z, at about (3912.41, 1772) |

#### zeelich

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 14 | zeelich | barrel (storage) | 2349.15, -0.2 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 78 | zeelich | bench (bench) | 2369, -4.6 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +z) | back onto a tall piece (board) 1.62 m toward -x-z, facing away from it |
| 79 | zeelich | bench (bench) | 2385.5, 4.6 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | back onto a tall piece (planter) 1.32 m toward -x-z, facing away from it |
| 80 | zeelich | bench (bench) | 2403, -4.6 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +z) | back onto a tall piece (planter) 2.12 m toward +x, facing away from it |
| 81 | zeelich | bench (bench) | 2369, 2.2 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | at the path's or square's edge, its back to the verge or a hedge |
| 82 | zeelich | bench (bench) | 2426, -4.6 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +z) | back onto a wall 3.62 m toward -z, facing away from it |
| 106 | zeelich | planter (pot) | 2394, 5.2 | **potaway**: stands away from every wall and door. no wall within 3 m; door 24.89 m | no wall within reach: by the nearest building's wall or door instead |
| 107 | zeelich | planter (pot) | 2406.8, -5.15 | **potaway**: stands away from every wall and door. no wall within 3 m; door 36.32 m | no wall within reach: by the nearest building's wall or door instead |
| 108 | zeelich | planter (pot) | 2417.5, 5.2 | **potaway**: stands away from every wall and door. no wall within 3 m; door 32.42 m | no wall within reach: by the nearest building's wall or door instead |
| 109 | zeelich | planter (pot) | 2383.3, 2.6 | **potaway**: stands away from every wall and door. no wall within 3 m; door 30.01 m | no wall within reach: by the nearest building's wall or door instead |
| 110 | zeelich | bin (pot) | 2409.52, 4.54 | **potaway**: stands away from every wall and door. no wall within 3 m; door 28.9 m | no wall within reach: by the nearest building's wall or door instead |
| 111 | zeelich | bin (pot) | 2427.48, -4.54 | **potaway**: stands away from every wall and door. no wall within 3 m; door 46.8 m | no wall within reach: by the nearest building's wall or door instead |
| 178 | zeelich | planter (pot) | 2372.2, -5.2 | **potaway**: stands away from every wall and door. 2.52 m to the nearest wall (a wall); door 42.16 m | against a wall 2.52 m toward -z, at about (2372.2, -8.17) |
| 189 | zeelich | planter (pot) | 2379.45, -5.2 | **potaway**: stands away from every wall and door. 1.22 m to the nearest wall (a tall piece (planter)); door 38.42 m | against a tall piece (planter) 1.22 m toward +x, at about (2381.11, -4.51) |
| 190 | zeelich | planter (pot) | 2382.59, -4.04 | **potaway**: stands away from every wall and door. 1.22 m to the nearest wall (a tall piece (planter)); door 36.15 m | against a tall piece (planter) 1.22 m toward -x-z, at about (2380.92, -4.73) |
| 192 | zeelich | bin (pot) | 2384.02, 4.54 | **potaway**: stands away from every wall and door. 1.17 m to the nearest wall (a tall piece (planter)); door 28.32 m | against a tall piece (planter) 1.17 m toward -z, at about (2383.48, 3.22) |
| 195 | zeelich | bin (pot) | 2404.48, -4.54 | **potaway**: stands away from every wall and door. 1.07 m to the nearest wall (a tall piece (planter)); door 35.79 m | against a tall piece (planter) 1.07 m toward +x-z, at about (2405.7, -5.05) |
| 200 | zeelich | planter (pot) | 2433, 5 | **potaway**: stands away from every wall and door. 0.87 m to the nearest wall (a wall); door 44.16 m | against a wall 0.87 m toward +x+z, at about (2433.51, 6.22) |
| 205 | zeelich | planter (pot) | 2356, -5.6 | **potaway**: stands away from every wall and door. 0.62 m to the nearest wall (a tall piece (rodT)); door 53.08 m | against a tall piece (rodT) 0.62 m toward +x-z, at about (2356.76, -6.36) |

#### desert

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 15 | desert | barrel (storage) | 3445.5, 37 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 16 | desert | crate (storage) | 3440.5, 19.37 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 17 | desert | crate (storage) | 3458, 8.5 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 46 | desert | sack (storage) | 3447.61, -57.74 | **alone**: stands alone in the open. 2.62 m to the nearest wall (a tall piece (trough)); no other piece within 0.8 m | against a tall piece (trough) 2.62 m toward +z, at about (3447.61, -54.6), with the other goods |
| 50 | desert | crate (storage) | 3457.84, -58.2 | **alone**: stands alone in the open. 2.02 m to the nearest wall (a tall piece (buildOldPlaces)); no other piece within 0.8 m | against a tall piece (buildOldPlaces) 2.02 m toward +x, at about (3460.16, -57.24), with the other goods |
| 51 | desert | trunk (storage) | 3386.4, -49 | **alone**: stands alone in the open. 2.02 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 2.02 m toward -x+z, at about (3384.3, -48.13), with the other goods |
| 54 | desert | barrel (storage) | 3339.5, 14.5 | **alone**: stands alone in the open. 1.87 m to the nearest wall (a building); no other piece within 0.8 m | against a building 1.87 m toward -z, at about (3338.7, 12.57), with the other goods |
| 58 | desert | crate (storage) | 3355.5, 19.5 | **alone**: stands alone in the open. 1.67 m to the nearest wall (a building); no other piece within 0.8 m | against a building 1.67 m toward -x-z, at about (3353.73, 18.77), with the other goods |
| 61 | desert | barrel (storage) | 3367.93, 17.75 | **alone**: stands alone in the open. 1.57 m to the nearest wall (a building); no other piece within 0.8 m | against a building 1.57 m toward -x-z, at about (3366.28, 17.07), with the other goods |

#### ballastra

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 18 | ballastra | jarCrate (storage) | -31.4, 12.4 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 112 | ballastra | ballastPot (pot) | 6.6, -6.4 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 113 | ballastra | ballastPot (pot) | 7.6, -5.6 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 114 | ballastra | herbPot (pot) | -14.2, 7.6 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 115 | ballastra | herbPot (pot) | -13.6, 8.6 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 116 | ballastra | herbPot (pot) | -13, -35.3 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 117 | ballastra | herbPot (pot) | -12.3, -35.3 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 118 | ballastra | herbPot (pot) | -23.5, -35.3 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 119 | ballastra | herbPot (pot) | -24.2, -35.3 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 176 | ballastra | herbPot (pot) | -6, 3.2 | **potaway**: stands away from every wall and door. 2.62 m to the nearest wall (a wall); door none | against a wall 2.62 m toward -x-z, at about (-7.99, 1.21) |
| 181 | ballastra | herbPot (pot) | -5.7, 2.4 | **potaway**: stands away from every wall and door. 2.07 m to the nearest wall (a wall); door none | against a wall 2.07 m toward -x-z, at about (-7.3, 0.8) |
| 184 | ballastra | ballastPot (pot) | 6.8, -4.6 | **potaway**: stands away from every wall and door. 1.92 m to the nearest wall (a tall piece (buildBallastraSteps)); door none | against a tall piece (buildBallastraSteps) 1.92 m toward +x+z, at about (7.65, -2.54) |
| 201 | ballastra | herbPot (pot) | -6.2, 1.6 | **potaway**: stands away from every wall and door. 0.87 m to the nearest wall (a wall); door none | against a wall 0.87 m toward -x-z, at about (-7.18, 1.19) |

#### bl_arches

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 19 | bl_arches | jarCrate (storage) | -14.6, 11.6 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 20 | bl_arches | sack (storage) | -25.8, 11.02 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 120 | bl_arches | ballastPot (pot) | -34, 2 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 121 | bl_arches | ballastPot (pot) | -33, 2.8 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 122 | bl_arches | ballastPot (pot) | 11.8, 11.6 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 123 | bl_arches | herbPot (pot) | 22, -24 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 124 | bl_arches | herbPot (pot) | 22, -22.8 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 177 | bl_arches | herbPot (pot) | 36.6, -28 | **potaway**: stands away from every wall and door. 2.57 m to the nearest wall (a wall); door none | against a wall 2.57 m toward -z, at about (35.54, -30.55) |
| 202 | bl_arches | herbPot (pot) | 28.5, -30.5 | **potaway**: stands away from every wall and door. 0.77 m to the nearest wall (a wall); door none | against a wall 0.77 m toward +x, at about (29.46, -30.5) |

#### bl_gardens

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 21 | bl_gardens | sack (storage) | -50.44, 16.48 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 125 | bl_gardens | basket (pot) | -19.1, -8.15 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 126 | bl_gardens | basket (pot) | 33.25, 16.9 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 127 | bl_gardens | herbPot (pot) | -37, 21 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 128 | bl_gardens | herbPot (pot) | -37, -13.2 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |
| 170 | bl_gardens | ballastPot (pot) | 62.3, -3.2 | **potaway**: stands away from every wall and door. 2.97 m to the nearest wall (a wall); door none | against a wall 2.97 m toward -z, at about (61.06, -6.19) |
| 185 | bl_gardens | ballastPot (pot) | 61, -4 | **potaway**: stands away from every wall and door. 1.87 m to the nearest wall (a wall); door none | against a wall 1.87 m toward -z, at about (61, -6.24) |
| 199 | bl_gardens | herbPot (pot) | -50.4, -18.4 | **potaway**: stands away from every wall and door. 0.92 m to the nearest wall (a tall piece (sides)); door none | against a tall piece (sides) 0.92 m toward +x-z, at about (-49.62, -19.18) |

#### isle_undergas

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 29 | isle_undergas | gasBottles (storage) | 3197.24, 1781.68 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 30 | isle_undergas | gasBottles (storage) | 3235.21, 1843.25 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 31 | isle_undergas | gasBottles (storage) | 3266.21, 1829.75 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 32 | isle_undergas | gasBottles (storage) | 3238.24, 1771.74 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 33 | isle_undergas | gasBottles (storage) | 3249.21, 1818.67 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 34 | isle_undergas | barrel (storage) | 3181.38, 1767.78 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 35 | isle_undergas | barrel (storage) | 3203.26, 1763.34 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 36 | isle_undergas | barrel (storage) | 3255.58, 1804.73 | **alone**: stands alone in the open. no wall within 4 m; no other piece within 0.8 m | no wall within reach: by the nearest building's wall or door instead, with the other goods |
| 43 | isle_undergas | barrel (storage) | 3207.71, 1760.39 | **alone**: stands alone in the open. 3.02 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 3.02 m toward -x-z, at about (3204.52, 1759.07), with the other goods |
| 52 | isle_undergas | gasBottles (storage) | 3205.25, 1762.2 | **alone**: stands alone in the open. 2.02 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 2.02 m toward +z, at about (3205.25, 1764.53), with the other goods |
| 56 | isle_undergas | gasBottles (storage) | 3193.74, 1767.71 | **alone**: stands alone in the open. 1.72 m to the nearest wall (a tall piece (pumpEngine)); no other piece within 0.8 m | against a tall piece (pumpEngine) 1.72 m toward -x-z, at about (3191.72, 1766.87), with the other goods |
| 59 | isle_undergas | barrel (storage) | 3230.21, 1782.53 | **alone**: stands alone in the open. 1.67 m to the nearest wall (a tall piece (jar)); no other piece within 0.8 m | against a tall piece (jar) 1.67 m toward +x+z, at about (3231.01, 1784.47), with the other goods |
| 64 | isle_undergas | barrel (storage) | 3240.08, 1795.16 | **alone**: stands alone in the open. 1.42 m to the nearest wall (a tall piece (jar)); no other piece within 0.8 m | against a tall piece (jar) 1.42 m toward +z, at about (3240.08, 1797.01), with the other goods |
| 66 | isle_undergas | barrel (storage) | 3195.69, 1769.39 | **alone**: stands alone in the open. 1.27 m to the nearest wall (a tall piece (gasBottles)); no other piece within 0.8 m | against a tall piece (gasBottles) 1.27 m toward -x-z, at about (3194.48, 1768.19), with the other goods |
| 92 | isle_undergas | bench (bench) | 3268.72, 1810.71 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x) | at the path's or square's edge, its back to the verge or a hedge |
| 154 | isle_undergas | planter (pot) | 3247.71, 1831.71 | **potaway**: stands away from every wall and door. no wall within 3 m; door 75.78 m | no wall within reach: by the nearest building's wall or door instead |
| 155 | isle_undergas | planter (pot) | 3250.41, 1842.51 | **potaway**: stands away from every wall and door. no wall within 3 m; door 86.73 m | no wall within reach: by the nearest building's wall or door instead |
| 156 | isle_undergas | planter (pot) | 3251.71, 1773.21 | **potaway**: stands away from every wall and door. no wall within 3 m; door 27.44 m | no wall within reach: by the nearest building's wall or door instead |
| 157 | isle_undergas | bin (pot) | 3247.77, 1829.98 | **potaway**: stands away from every wall and door. no wall within 3 m; door 74.49 m | no wall within reach: by the nearest building's wall or door instead |
| 158 | isle_undergas | bin (pot) | 3264.24, 1795.77 | **potaway**: stands away from every wall and door. no wall within 3 m; door 51.94 m | no wall within reach: by the nearest building's wall or door instead |
| 159 | isle_undergas | bin (pot) | 3265.94, 1795.77 | **potaway**: stands away from every wall and door. no wall within 3 m; door 53.12 m | no wall within reach: by the nearest building's wall or door instead |
| 160 | isle_undergas | bin (pot) | 3260.22, 1845.14 | **potaway**: stands away from every wall and door. no wall within 3 m; door 92.71 m | no wall within reach: by the nearest building's wall or door instead |
| 161 | isle_undergas | bin (pot) | 3257.17, 1761.77 | **potaway**: stands away from every wall and door. no wall within 3 m; door 28.9 m | no wall within reach: by the nearest building's wall or door instead |
| 182 | isle_undergas | bin (pot) | 3251.77, 1787.68 | **potaway**: stands away from every wall and door. 2.02 m to the nearest wall (a tall piece (slab)); door 37.71 m | against a tall piece (slab) 2.02 m toward -x, at about (3249.49, 1787.68) |
| 186 | isle_undergas | bin (pot) | 3240.77, 1782.48 | **potaway**: stands away from every wall and door. 1.77 m to the nearest wall (a tall piece (jar)); door 27.41 m | against a tall piece (jar) 1.77 m toward -x+z, at about (3238.9, 1783.26) |
| 188 | isle_undergas | planter (pot) | 3237.21, 1820.71 | **potaway**: stands away from every wall and door. 1.27 m to the nearest wall (a tall piece (jar)); door 62.94 m | against a tall piece (jar) 1.27 m toward +x, at about (3238.8, 1821.37) |
| 194 | isle_undergas | planter (pot) | 3240.71, 1784.21 | **potaway**: stands away from every wall and door. 1.12 m to the nearest wall (a tall piece (jar)); door 28.62 m | against a tall piece (jar) 1.12 m toward -x, at about (3239.14, 1784.21) |
| 198 | isle_undergas | bin (pot) | 3231.27, 1756.98 | **potaway**: stands away from every wall and door. 1.02 m to the nearest wall (a wall); door 2.81 m | against a wall 1.02 m toward -x+z, at about (3230.37, 1757.89) |
| 204 | isle_undergas | bin (pot) | 3231.27, 1758.68 | **potaway**: stands away from every wall and door. 0.67 m to the nearest wall (a wall); door 2.76 m | against a wall 0.67 m toward -x-z, at about (3230.41, 1758.33) |
| 206 | isle_undergas | planter (pot) | 3240.21, 1806.21 | **potaway**: stands away from every wall and door. 0.62 m to the nearest wall (a tall piece (jar)); door 49.21 m | against a tall piece (jar) 0.62 m toward -z, at about (3240.21, 1805.14) |

#### sewer

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 42 | sewer | barrel (storage) | -4.2, 7.1 | **alone**: stands alone in the open. 3.37 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 3.37 m toward -z, at about (-4.2, 3.51), with the other goods |

#### projoffice

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 45 | projoffice | cargoCrate (storage) | 1.31, 1.95 | **alone**: stands alone in the open. 2.62 m to the nearest wall (a tall piece (pottedPlant)); no other piece within 0.8 m | against a tall piece (pottedPlant) 2.62 m toward -z, at about (1.31, -0.9), with the other goods |
| 105 | projoffice | pottedPlant (pot) | 1.26, -1.46 | **potaway**: stands away from every wall and door. no wall within 3 m; door 4.24 m | no wall within reach: by the nearest building's wall or door instead |
| 173 | projoffice | pottedPlant (pot) | -2.8, 1.97 | **potaway**: stands away from every wall and door. 2.72 m to the nearest wall (a wall); door 9.46 m | against a wall 2.72 m toward +z, at about (-2.8, 4.96) |

#### isle_liftdock

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 49 | isle_liftdock | barrel (storage) | 4197.92, 1813.6 | **alone**: stands alone in the open. 2.07 m to the nearest wall (a tall piece (crate)); no other piece within 0.8 m | against a tall piece (crate) 2.07 m toward +x, at about (4200.42, 1813.6), with the other goods |
| 57 | isle_liftdock | crate (storage) | 4201.23, 1813.16 | **alone**: stands alone in the open. 1.72 m to the nearest wall (a tall piece (crate)); no other piece within 0.8 m | against a tall piece (crate) 1.72 m toward +z, at about (4201.23, 1815.41), with the other goods |

#### isle_mosquibee

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 55 | isle_mosquibee | crate (storage) | 2592.9, 1786.13 | **alone**: stands alone in the open. 1.72 m to the nearest wall (a tall piece (hive)); no other piece within 0.8 m | against a tall piece (hive) 1.72 m toward +x+z, at about (2593.62, 1787.89), with the other goods |
| 150 | isle_mosquibee | planter (pot) | 2579.21, 1755.21 | **potaway**: stands away from every wall and door. no wall within 3 m; door 55.13 m | no wall within reach: by the nearest building's wall or door instead |

#### c3deep

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 60 | c3deep | cargoCrate (storage) | 8.41, 6.7 | **alone**: stands alone in the open. 1.57 m to the nearest wall (a wall); no other piece within 0.8 m | against a wall 1.57 m toward +z, at about (8.41, 8.62), with the other goods |

#### baggage

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 67 | baggage | noticeBoard (notice) | -2.87, 4.14 | **noticeoff**: not by a door or a path. door 5.6 m | beside the door to baggage-out, facing its approach |

#### hamalayi

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 83 | hamalayi | logSeat (bench) | 4294.3, 17.6 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | back onto a tall piece (firePit) 0.52 m toward +x-z, facing away from it |

#### isle_celebration

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 89 | isle_celebration | bench (bench) | 2891.6, 1810.11 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | at the path's or square's edge, its back to the verge or a hedge |
| 90 | isle_celebration | bench (bench) | 2897.01, 1798.53 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | at the path's or square's edge, its back to the verge or a hedge |
| 91 | isle_celebration | bench (bench) | 2881.6, 1799.11 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | back onto a wall 1.22 m toward +x+z, facing away from it |
| 151 | isle_celebration | bin (pot) | 2890.02, 1810.04 | **potaway**: stands away from every wall and door. no wall within 3 m; door 12.85 m | no wall within reach: by the nearest building's wall or door instead |
| 152 | isle_celebration | bin (pot) | 2893.66, 1811.07 | **potaway**: stands away from every wall and door. no wall within 3 m; door 16.48 m | no wall within reach: by the nearest building's wall or door instead |
| 153 | isle_celebration | planter (pot) | 2908.1, 1811.1 | **potaway**: stands away from every wall and door. no wall within 3 m; door 24.02 m | no wall within reach: by the nearest building's wall or door instead |
| 180 | isle_celebration | boxPlanter (pot) | 2882.6, 1798.1 | **potaway**: stands away from every wall and door. 2.22 m to the nearest wall (a wall); door 6.52 m | against a wall 2.22 m toward +x+z, at about (2883.67, 1800.68) |
| 183 | isle_celebration | planter (pot) | 2885.6, 1798.1 | **potaway**: stands away from every wall and door. 1.97 m to the nearest wall (a wall); door 8.05 m | against a wall 1.97 m toward -x+z, at about (2884.67, 1800.34) |

#### isle_orchard

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 95 | isle_orchard | bench (bench) | 4884.49, 1798.02 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x+z) | back onto a tall piece (hive) 2.37 m toward +z, facing away from it |
| 96 | isle_orchard | bench (bench) | 4848.57, 1819.06 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x) | at the path's or square's edge, its back to the verge or a hedge |
| 97 | isle_orchard | bench (bench) | 4860.01, 1795.02 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -x+z) | at the path's or square's edge, its back to the verge or a hedge |
| 98 | isle_orchard | bench (bench) | 4835.56, 1787.99 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing +x) | at the path's or square's edge, its back to the verge or a hedge |
| 165 | isle_orchard | bin (pot) | 4875.35, 1783.85 | **potaway**: stands away from every wall and door. no wall within 3 m; door 43.21 m | no wall within reach: by the nearest building's wall or door instead |
| 166 | isle_orchard | bin (pot) | 4892.85, 1807.85 | **potaway**: stands away from every wall and door. no wall within 3 m; door 24.33 m | no wall within reach: by the nearest building's wall or door instead |
| 167 | isle_orchard | planter (pot) | 4861.06, 1811.06 | **potaway**: stands away from every wall and door. no wall within 3 m; door 22.71 m | no wall within reach: by the nearest building's wall or door instead |
| 168 | isle_orchard | planter (pot) | 4896.06, 1798.56 | **potaway**: stands away from every wall and door. no wall within 3 m; door 33.34 m | no wall within reach: by the nearest building's wall or door instead |
| 171 | isle_orchard | bin (pot) | 4861.59, 1795.44 | **potaway**: stands away from every wall and door. 2.87 m to the nearest wall (a tall piece (hive)); door 35.58 m | against a tall piece (hive) 2.87 m toward +x-z, at about (4864.48, 1794.24) |

#### isle_oldwatch

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 99 | isle_oldwatch | bench (bench) | 5200.83, 1814.34 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | at the path's or square's edge, its back to the verge or a hedge |
| 100 | isle_oldwatch | bench (bench) | 5196.83, 1805.84 | **benchback**: nothing behind it: free-standing, its back to the open. no wall, building, hedge or tall piece within 1.2 m behind it (facing -z) | back onto a tall piece (brokenCol) 2.92 m toward +x+z, facing away from it |
| 169 | isle_oldwatch | bin (pot) | 5199.25, 1814.27 | **potaway**: stands away from every wall and door. no wall within 3 m; door none | no wall within reach: by the nearest building's wall or door instead |

#### otrhotel

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 129 | otrhotel | bushUrn (pot) | -5.41, 2.2 | **potaway**: stands away from every wall and door. no wall within 3 m; door 5.32 m | no wall within reach: by the nearest building's wall or door instead |

#### upper

| # | area | object | x, z (area frame) | rule broken: measure | suggested logical spot |
|---|---|---|---|---|---|
| 191 | upper | pottedPlant (pot) | 5.49, 3.4 | **potaway**: stands away from every wall and door. 1.22 m to the nearest wall (a wall); door 7.72 m | against a wall 1.22 m toward +x, at about (6.84, 3.96) |

<!-- place-logic:end -->
