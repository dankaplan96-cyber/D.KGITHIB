# ROOMS-161b: rooms under 20 % of the original, rebuilt at the original's size (ORDER-161 step 3)

Source: `docs/lba-maturity/REF-160.md` and `captures/ref-160/plan_N.png`. Code: `src/game/rooms161b.js` (new); hooks of a
line or two in `interiors.js` (office), `roomlife.js` (the office's rounds), `ihomes.js` (Brosk's house), `sewers.js` (the globe's room). Switch: `?rooms161=old` gives today's rooms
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

## ih_kesh_house0: Brosk's house in Kesh (LBA2 scene 39, the bar by the beach)

| | ours before | LBA2 | ours now |
|---|---|---|---|
| floor | 4.5 × 5.7 m | 13.0 × 18.2 m | 13.0 × 18.2 m |
| plan | one room, five pieces by the planner | bar counter along the north wall, three booths on the far side, two long tables, crates in a corner | the same, mirrored east–west |

Mirrored because every Kesh house has its door in the room's left far wall (ihomes.js) and LBA2's door is in the
other long side: mirrored, the door stays where ours is and the counter stays on the door's side of the room, the booths
across from it, as in the plan. The plan's full walls between the booths are low dividers here (they are nearer the
camera than the booths behind them). Wall height 3.4 m.

Doors:
- the door in the west wall's middle ↔ Kesh (`ih_kesh_house0-out`, the house's door outside), both ways (tested)
- inside: the way behind the counter at its east end, between it and the first booth's wall, as in the plan

Concerns:
- size: pass. The plan's floor exactly; the counter 6.7 m long, the booths 4.3 m deep; beside Twinsen a public room, not
  a home.
- not empty: pass. The counter (scales, the day's book, a tray of figs, jars), shelves of goods behind it, the bar's
  bottles on the top shelf, two stools; Brosk's table, chairs, chest and lamp in the first booth; jars of dates and oil
  on the second booth's bench and table; sacks and baskets in the third; the two long tables with the bar's stools upside
  down and baskets of dates; crates and the tally board in the corner; water jars, a net, plants, rugs, three lamps.
  Weak: the open floor between the door and the long tables is bare (it is bare in the plan too: the walk-in space).
- likeness to the plan: pass (mirrored). Counter along the north from the door's wall with the strip behind it, three
  booths with benches and a table each, the first one walled from the counter, two long tables out from the booths'
  ends, the crate block in the corner on the door's side, windows in the north wall.
- ways in/out: pass. Door both ways (tested); every part walked (tested); no wall nearer the camera than Twinsen stands
  higher than 1.15 m, so nothing is cut.

People: Dela (the existing keeper, `ih_dela`) behind the counter; LBA2's clerk, painter and spy are not added (no new
characters). The room's two looks: its own (`ih_kesh_house0`, "Jars of dates and oil…") at the jars booth, its kind's
(`ihk_sacks`) at the sacks.

Twelve years later: the beach bar closed; Brosk, the island's trader, keeps his trade in it: the bar counter is his
trade counter with Dela behind it, the bar's bottles still on the top shelf, the booths' benches hold jars and sacks,
the drinkers' long tables are his display tables with the bar's stools upside down on one, and the BEACH BAR board is
still over the door with BROSK — DATES · OIL · GRAIN nailed across it.

Old saves: a save on the old room's open floor (its spawn) loads there; one where the old counter stood (a long table
now) loads at the spawn (tested).

Suites that might be affected (not run): desert-bar, desert-break, desert-polish4 and music-places (they name this room),
isles-bar, clutter613, notch613-rim, isles204; playthrough segment 08 (Kesh), deadends89, stuck237, world-consistency.
Known: desert-polish4 D1 checks the keeper within 4.5 m of the room's centre on each axis (the old room's size); Dela
stands 7.9 m north of the centre now, behind the counter, so D1 is expected to fail there until its box follows the room.

## sewerglobe: the globe's room in the sewers (LBA2 scene 34, Sendell's ball room)

| | ours before | LBA2 | ours now |
|---|---|---|---|
| wall to wall | 6.4 × 5.4 m | 17.4 × 13.9 m (with the passage) | 17.4 × 13.9 m (floor 17.0 × 13.5) |
| plan | a small paved room, the globe in its middle | a raised walk round three sides with ten candles, the ball on a square dais in the middle, the door south, a passage out of the fourth side | the same, mirrored east–west |

Mirrored so the passage (bricked up now) is in a far wall, where it can be seen; the door stays in the south rim, where
the hall's well-house door leads. Walls 4.2 m; the walk 0.3 m and the dais 0.4 m high (stepped onto).

Doors:
- the door in the south rim (in the south walk's gap) ↔ the sewers' hall (the well-house door), both ways (tested)
- the passage on the west side: a recess 1.8 m deep, bricked up at its end (no way through)

Story things (as before, moved onto the dais): the weather globe on its pedestal (look), the heat pipe's bleed cock on
a riser beside it, aimed at the globe (shut it: the globe clears; story/sewers.js), the star disc and star cloth, the
weather vane, blue rocks, spiked rings; `R.globe` is the same interface. Both offered from their spots (tested).

Concerns:
- size: pass. The plan's footprint; the 4.2 m walls and the candle stands read as a hall beside Twinsen.
- not empty: weak-pass. The walk with its ten candle stands, the dais with the globe and the pipe, the sealed recess with
  rubble, the notice, webs and dust. It is a bare ritual hall in the plan too; the open floor between the dais and the
  walks is empty on purpose.
- likeness to the plan: pass (mirrored). Walk on three sides, ten candles at the plan's places, square dais in the
  middle, door in the south side, the passage out of the fourth side.
- ways in/out: pass. Door both ways (tested); walked onto the dais, both walks, into the recess (tested). No wall nearer
  the camera than Twinsen is higher than the 0.75 m rim, so nothing needs cutting.

Twelve years later: Sendell's ball is long gone; the council had the passage bricked up and put its notice beside it
("CITADEL COUNCIL · THE PASSAGE BEYOND IS SEALED FOR GOOD"), and the room was forgotten: dust on the walk, cobwebs, the
candles burnt to stubs. Bersimon keeps his weather globe on the ball's dais and lights three of the candles when he
comes; the project's heat pipe, run in through the wall, puffs at the globe.

Old saves: a save on the old room's floor (its spawn: the dais now) loads there; one where the globe stands now loads
at the spawn (tested; the pedestal is no longer a place to stand on).

Suites that might be affected (not run): sewers, sewers231, sewers-ways, doors-lba2, overlaps and overlap-sweep (they
name or enter this room; the cock and globe spots moved), deadends89, stuck237, world-consistency.
