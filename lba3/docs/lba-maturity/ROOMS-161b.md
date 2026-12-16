# ROOMS-161b: rooms under 20 % of the original, rebuilt at the original's size (ORDER-161 step 3)

Source: `docs/lba-maturity/REF-160.md` and `captures/ref-160/plan_N.png`. Code: `src/game/rooms161b.js` (new); hooks of a
line or two in `interiors.js` (office), `roomlife.js` (the office's rounds), `ihomes.js` (Brosk's house), `sewers.js` (the globe's room), `principal68.js` (the Library). Switch: `?rooms161=old` gives today's rooms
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

## p68_library: Principal Island's Library (LBA1 scene 10)

Pictures: `captures/rooms-161/later/p68_library/` (the island is behind `?principal68=1`, so these are "later").

| | ours before | LBA1 | ours now |
|---|---|---|---|
| wall to wall | 14 × 10 m | 32.9 × 54.6 m, floor 1259 m² | 54.6 × 32.9 m (the long side along the front) |
| plan | one reading room | reading halls on two floors (levels 0.4 m and 3.0–4.3 m), bookshelves, desks, a roped-off display | the long hall; the gallery 2.6 m up along the back; the old reading hall; the back room |

**No plan of LBA1 scene 10 is in the repo** (REF-160's plans are LBA2's), so the likeness rests on the numbers in
`tools/testlab/ref-principal.json` (from the owner's LBA1): its size, its two floors, "reading halls on two floors,
bookshelves, desks, a roped-off display". The layout inside is ours.

The old 14 × 10 m room is kept whole in the middle of the back, at its old place in the room's own metres: the old
code still dresses it (its shelves, Merrow's table, the reading tables, the catalogue, chapter 17's three books, the
families' bedrolls and their marks, the festival's heat pipe along its front), and every npc mark in it (Merrow, Ondine,
Lio) is where it was. The hook in `principal68.js` is three lines: the room is made by `library161()` and finished by
`library161End()` (the street door, the cut wall).

Doors:
- the street door in the long hall's south front ↔ the island (the Library's door), both ways (tested)
- the stair: 13 steps of 0.2 m (as the house's stairs, `stair` colliders) along the gallery's front, a landing at the
  top; the test walks it by the keys (the test harness's planner does not plan up steps)
- inside: the long hall ↔ the old reading hall (its old doorway, 2.2 m), the reading hall ↔ the back room, the back
  room ↔ the long hall; the stair up to the gallery and down (walked, tested)
- the back door in the back room's north wall is drawn closed (Brannoc's "it sticks"); not a way out

Concerns:
- size: pass (54.6 × 32.9 m by the floor's bounds, tested).
- not empty: pass. Seven double rows of stacks and the shelves along the walls, 9 reading tables with lamps (three on the
  gallery), the returns desk, the roped-off display (three glass cases: two old books and the island's old map), the
  lectern, the back room's desks, sorting table, trolley, crates; boards (RETURNS, READING HALL · QUIET, PLEASE,
  UPSTAIRS, THE OLDEST BOOKS, BACK DOOR).
- likeness to the plan: not judgeable against a plan (none in the repo); it follows the numbers: the size, two floors,
  the entry on the long side, shelves, desks and the roped display.
- ways in/out: pass. The only wall between the camera and a floor behind it, the reading hall's west wall (the gallery
  lies behind it), is cut while Twinsen is on the gallery near it (tested); every other inner wall is a low divider.
  Between the stacks the shelves (2.2 m) hide him; the game's silhouette draws him through them (picture 05).

Twelve years later: the Library open again after FunFrock, quiet ("twelve thousand books, three readers"): the old
reading hall as it was with Merrow at his table, the oldest books and the island's old map under glass behind a rope by
the door, a returns desk, the gallery upstairs the quiet room, the back room binding the worn books; its back door
marked KEEP IT CLEAR, the families' way in chapter 17.

Old saves: the old room is unchanged and inside the new one, so a save anywhere on its floor loads there (tested: its
spawn, its old doorway, its floor).

Suites that might be affected (not run): ch1718-polish, ch1718-scan, ch17evidence, ch17council, ch17entry, ch18fest,
clutter613, p68-saves, p68-s3/s4/s5/s7/s7b, cam-spread, island-faces, path-ends, travel (they enter the Library or the
island; the Library's spawn and door moved to the long hall's front).
