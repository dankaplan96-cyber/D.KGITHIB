# ROOMS-161b: rooms under 20 % of the original, rebuilt at the original's size (ORDER-161 step 3)

Source: `docs/lba-maturity/REF-160.md` and `captures/ref-160/plan_N.png`. Code: `src/game/rooms161b.js` (new); hooks of a
line or two in `interiors.js` (office), `roomlife.js` (the office's rounds). Switch: `?rooms161=old` gives today's rooms
exactly (shared with ROOMS-161). Our own art only: each room's existing materials and prop kit; nothing from LBA1/LBA2.
Test: `tests/rooms161b.mjs` (short). Pictures: `captures/rooms-161/<room>/` (RTX 4060 Chromium, High, 1920 × 1080; the
original's plan beside each sheet).

Walls: the rooms are built from the plan's own rectangles. Walls on a floor's north and west sides stand full height;
walls on its south and east sides are low rims (as every room's camera-side walls in the game). A full-height wall with
another floor behind it (on the camera's side) is cut down to its rim while Twinsen stands behind it and the camera's
line to him crosses it within 8 m; it stands again when he leaves (`planRoom.cutWalls`, the room's `resetCut`).

## office: the Water Office (LBA2 scene 15, the museum)

| | ours before | LBA2 | ours now |
|---|---|---|---|
| wall to wall | 8 × 7 m | 38.2 × 33.9 m | 38.2 × 34.0 m (floor 37.8 × 33.6) |
| plan | one room | five rooms: strongroom (NW), corridor, west hall, south hall, reception (SE) | the same five, at the plan's places |

The rooms, plan metres (x east, z south): the mains room (the museum's strongroom, 0.4–9.1 × 0.4–9.1), the corridor
(9.1–17.0 × 6.5–9.1, then south 12.6–17.0 to 12.6), the museum hall (3.1–17.0 × 12.6–27.4), Mira's hall (17.0–27.4 ×
21.3–34.4), the reception (27.4–38.6 × 21.3–34.4). The museum's locked door in the corridor's north wall is kept as a
shut STAFF door.

Doors:
- street door, reception's south wall at x 33.0 (where the outside's door is) ↔ Citadel (`outdoor-office`), both ways
- reception ↔ Mira's hall: a doorway in a low divider at z 27.0 (the plan's door between the two halls)
- Mira's hall ↔ museum hall: open along x 17.0 from z 21.3 to 27.4, as in the plan
- museum hall ↔ corridor ↔ mains room: open where the corridor meets the hall (x 12.6–17.0); a doorway in a low divider
  at z 7.8 into the mains room (the strongroom's door)

Story things moved with the plan: Gilbert behind the counter (his rounds: the filing wall, the counter's end), Mira at her
desk in the south hall (her rounds: her plant, the notice board), the pipe map (search `pipemap`) on the hall's west wall,
the CP16 valve hatch in the mains room's floor (its way out on free floor), the cooler and the bookcase (givers).

Concerns:
- size: pass. LBA2's footprint and ceiling height (3.6 m); beside Twinsen (2.1 m) the halls read as public rooms, the
  corridor as a corridor.
- not empty: pass, weak in two corners. Reception: the L counter, the queue's brass posts, waiting chairs, a leaflet
  stand, Gilbert's back desk with a meter taken apart, the filing wall, crates of new meters. Mira's hall: her desk, tea
  corner, coat stand, plan table with chairs, a district meter on a kept plinth, the safe, the meters' case, the pipe map.
  Museum hall: the water-tower model in its case behind rope, kept cases (the first register, a valve wheel and medal),
  map tables with pipe sections, a length of the first main on a stand, benches, two works pictures. Weak: the museum
  hall's north-west part and the corridor are still plain floor.
- likeness to the plan: pass. Five rooms at the plan's places and sizes, the L-shaped way from the reception through the
  halls to the strongroom, the windows on the north walls, the street door at the plan's door, the counter where the
  plan's clerk stands.
- ways in/out: pass. Street door both ways (tested), both inner doorways walked both ways (tested), walls in front of
  Twinsen cut (tested: the hall's east wall by Mira's hall; the corridor's north wall from the mains room).

Twelve years later: LBA2's museum is the Water Office now: the reception where the clerk stood is Gilbert's counter, the
museum's queue posts guide the queue to it, Mira's desk and the plan table took the south hall, the strongroom holds the
town's mains valves and gauges; the old cases and the tower model stay in the west hall, a CITADEL MUSEUM plaque half
under the office's notice board.

Old saves: a save on the old 8 × 7 m floor where the new plan has no floor (the old desk's spot) loads at the spawn;
a save on the new floor loads there (tested).

Suites that might be affected (not run: short tests only): chapter1, ch1416-polish, puzzles206, exp-throttle,
interior-life, deadends89, doors613, stuck237, wall512-jump, world-consistency, shops, camera-doors, room-cutaway,
playthrough 05 and 12b (the office's floor, Gilbert's and Mira's spots, the hatch and the map moved).
