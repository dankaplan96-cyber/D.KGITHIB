# ROOMS-161d: the next batch of LBA2's rooms at their size (ORDER-161 step 4)

Built in `src/game/rooms161d.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure (where the doors are, the raised blocks, the steps,
the alcoves), about 80 % like it; every change from the plan has a twelve-years reason below. Own geometry only, each
room's own kit (props.js and roomdress.js pieces, the rooms' own materials).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (one line each where possible): each room's own builder hands over to rooms161d.js
(`nbrhouse.js`), `roomlife.js` reads the new plans (NBRHOUSE161) so the rooms' people follow.

Pictures: RTX 4060 (renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High,
1920x1080, a new game (`?nocine`), the page served from this worktree. Per room in `captures/rooms-161/<room>/`:
`01-before-after.jpg` (the same spot, the play camera, before and after), `02-overview.jpg` (the camera pulled back, and
the play camera just in by the door), `03-play.jpg` (three more play-camera spots); the LBA2 plan beside each.

Tests: `tests/module-parse.mjs` and `tests/rooms161d.mjs` (short: each room in by its door, its size, walked around,
its person or puzzle answers, every door out and back in, old saves made in the old room load on the floor, then
`?rooms161=old` gives the old room). `ROOMS=a,b` runs only those rooms.

## nbrhouse: the neighbour's house (LBA2 scene 9), Hedda's

| | ours before | ours now | LBA2 S9 (wall to wall) |
|---|---|---|---|
| floor | 9.0 x 10.25 m | 11.3 x 13.0 m | 11.3 x 13.0 m |

- Size: pass. 11.3 x 13.0 m, 3.4 m high; Twinsen stands at about 60 % of the wall.
- Not empty: pass. The bed with its nightstand, lamp, portrait, rug and blanket chest; the wardrobe; the writing desk
  with its lamp, papers, books and chair, the islands' map over it; the sideboard with jars under the window; the
  kitchen dresser with plates; the kitchen (stove, kettle, pot, basin and tap, crocks, a basket of vegetables, a sack);
  three bookcases, the reading armchair and floor lamp; the plan chest of paper rolls and a basket of rolls; the
  radiator; the sitting corner (rug, side table with her sewing, armchair, chair); the table with four places, candle,
  vase and lamp on a rug; the chest, basket and stool by the south wall; the settle with cushions; the coat stand; two
  plants; four wall lamps; a striped cloth.
- Like the plan: pass. S9's raised corner in the north-west is the bed (plan x 0.9-3.5, z 1.7-4.4) with the dark block
  beside it the wardrobe; S9's desk and Map on the north wall (plan x 5.2-7.8); the shelf east of it (plan x 7.8-9.5)
  the sideboard; S9's block by the east wall (plan z 3.5-5.2) the kitchen; the dark band on the west wall (plan z
  5.2-8.7) the bookcases with the reading spot before them (its "library"); the paper rolls south of them (plan z
  7.8-10.4); the table and its chair in the south-east of the middle (plan x 7-9.5, z 7.8-11.3); the block before the
  south wall (plan x 3.5-5.2) the chest; the band along the east wall's south end the settle; the door in the east
  wall (plan z 6.5-8.5, where S9's start square is). Changed: the sitting corner in the south-west is new floor in S9.
- Ways in and out: pass. One door, east (S9's "to S49"): out to the lane by the 'nbr' house's door and back, both walked
  in the test (the door opens once the prologue is done, as before). Near walls are low rims: he is never hidden.
- Twelve years later: the neighbour's house is Hedda's. Her kitchen has the stove and the kettle Zoé asks about in
  chapter 1, and the basin and its tap (the island's water trouble); the project's heat came as a radiator under the
  window; the islands' map over the desk keeps S9's map.
- Kept: Hedda (roomlife: her stove, her tap, a table chair, the desk chair; her spot at the stove), the door outside.

## nellhouse: Paul's house (LBA2 scene 7), Nell's home and workshop

| | ours before | ours now | LBA2 S7 (wall to wall) |
|---|---|---|---|
| floor | 9.0 x 10.25 m | 11.3 x 13.0 m | 11.3 x 13.0 m |

- Size: pass. 11.3 x 13.0 m, 3.4 m high.
- Not empty: pass. Paul's dresser with plates; Nell's workbench with the Esmer engine and her tool board over it; Paul's
  sideboard with his model sailboat, two candles and the sea painting; the pot-bellied stove with its flue and the log
  box; the parts ledge along the east side (boxed parts, a vice, wire coils, a lamp being rewired); an engine frame with
  a brass cog on an oil cloth; the crate of spare parts; the table with flowers, plates, three chairs, lamp and rug; the
  west sideboard with a vase and painting, a shelf of tins, the armchair and floor lamp, a striped hanging; the bed
  with nightstand, candle, lamp, chest and rug; crates of scrap, boxes, a basket, the coat stand, a plant, a dinghy keel
  up on trestles on its drop cloth with a pot of pitch and a stool; wall lamps.
- Like the plan: pass. S7's tall block on the north wall (plan x 2.6-4.4) is the dresser, its long piece (plan x
  6.1-8.7) the sideboard, the gap between them her workbench (MrPaul's spot in S7 is nearby); S7's north-east corner
  the stove; S7's band along the east wall (plan z 2.6-13.9) the parts ledge (low, by the near rim); the two pieces on
  the west wall (plan z 6.2-9.6) the sideboard and the shelf; S7's table with flowers in the middle; the big block in
  the south-west (plan x 0.9-4.4, z 9.6-12.2) the bed; the door in the south wall (plan x 8.2-9.5) where S7's start
  square is. Changed: the dinghy stands on S7's open floor in the south-east.
- Ways in and out: pass. One door, south: out to the harbour lane by the 'wing2' door and back, both walked in the
  test. Near walls are low rims; the ledge along the east rim is 0.55 m.
- Twelve years later: Paul's house is Nell's. His dresser, his sideboard and his model boat stay where S7 had them;
  her trade took the rest: the workbench between his pieces, the parts ledge along the wall, an engine on the floor
  and a harbour dinghy to caulk for money.
- Kept: Wim (roomlife: the bench, the crate of parts, a table chair), Nell's spot at the bench, the door outside.
  An old save made on the old room's door spot (now under the bed) loads at the door.

## schoolpractice: the blowgun test (LBA2 scene 33), the School of Magic's practice room

| | ours before | ours now | LBA2 S33 (wall to wall) |
|---|---|---|---|
| floor | 10.0 x 9.0 m | 13.9 x 14.8 m | 13.9 x 14.8 m |

- Size: pass. 13.9 x 14.8 m, 6 m high (a school hall of the stone school).
- Not empty: pass. The two-step dais with the star one throws from; the ring of eight target posts (three clay
  targets on stone posts with sand trays, five old brass plates); eight lamp stands round the dais; corner plinths with
  an urn and palms; the pupils' bench with cushions; the examiner's table on its step with chair, ledger and candle;
  the old blowguns on the wall over a chest; the bench under the chalk tallies; the hourglass on its block; the open
  rack of spare clay targets and a bin of shards; the lever by the door; the pupils' corner (rug, low table with
  slates, cushions, bench); a basket of wooden practice balls; the water jar; five high windows.
- Like the plan: pass. S33's stepped dais in the middle (outer plan x 3.5-10.3, z 4.4-11.3; inner x 5-9.5, z
  5.4-9.6); its eight targets in the same ring and its eight Illuminations at the dais's corners; the blocks along the
  north wall (bench, examiner, rack) and the west wall (tally bench, Hourglass, rack of spares), the corner blocks; the
  door in the east wall (S33's gap, plan z 4.3-7.8), the lever on S33's small block south of it. Changed: S33's way in
  "to S27" in the middle of the floor is not ours: the room is reached from the foyer, so its door is the east gap.
- Ways in and out: pass. One door, east: to the school's entrance hall (its west door) and back, both walked in the
  test. Near walls are low rims; the door's posts are low.
- Twelve years later: the blowgun test became the magic-ball practice. The ring of eight is still there, but the
  school takes fewer pupils: only the three targets facing the windows get clay, the other five keep their old dented
  brass plates, and the blowguns hang on the wall.
- Kept: the puzzle (R.practice: three clay targets the ball breaks, from the dais's star, the lever resets them, the
  "all three" line), the tallies (read beside the west bench: R.practice.tally, one line in desertpolish1.js), the
  pupil's two stops (storylife.js PRACTICE_ROOM: waiting on the south rug, the rack of spares), the door to the foyer.

## cellar: the cellar under Twinsen's house (LBA2 scene 1)

| | ours before | ours now | LBA2 S1 (wall to wall) |
|---|---|---|---|
| floor | 11.0 x 9.0 m | L: 16.5 x 19.1 m (band 16.5 x 6.1, west part 9.5 x 13.0) | L: 16.5 x 19.1 m |

- Size: pass. S1's L at its size, 2.8 m high (a cellar).
- Not empty: pass. The stairs with their rail; Funfrock's statue under a dust sheet; the training corner (target,
  straw dummy, mat), his old tunic on its peg, the Dino-Fly poster; the radio on its sideboard under the cork board of
  memories, a chair; crates and a candle in the north-west corner; the framed prophecy over a chest; two bookcases with
  his cups; the boarded coal chute (the story's) and a coal scuttle; the cellar window; Zoé's preserves; the wash tub;
  the water works (pipe, meter, stopcock, tank); his sitting corner (two armchairs, low table, cup, books, lamp, rug),
  a bench; the barrel and the crates (the givers), a ledge of jars, a bench, the darts board on its stand with its
  chalk line, two old armchairs and a lamp; Arthur's rocking horse and cradle.
- Like the plan: pass. S1's L (band along the north wall, west part to the south), far walls north and west, rims
  south, east and round the inner corner; the stairs where S1's "to S0" is (west wall, south end) with the statue by
  them; S1's Target on the west wall with the dino portrait beside it; S1's radio zone on the west wall; its boxes in
  the north-west corner, its prophecy on the north wall, the holomap zone on the north wall the coal chute; S1's
  Holomap block in the west wall the gap in the foundations (the story's nook); the blocks in the west part's middle
  the barrel and the crates; S1's lamp zone at the corner the old armchairs and lamp; S1's Darts in the south. Changed:
  S1's funfrock_statue zone in the north-east holds the water works (the house's water comes in there).
- Ways in and out: pass. One way, the stairs up to the house (walked up and back in the test; the house side is
  unchanged). Near walls are low rims round the whole L, the inner corner included.
- Twelve years later: Twinsen's cellar is a family cellar now: the house's water works, Zoé's preserves and wash tub,
  Arthur's rocking horse and cradle where the stairs come down, his old tunic on a peg, his cups on the shelves, the
  old adventures on a cork board, and Funfrock's statue under a sheet that nobody wanted and nobody threw out.
- Kept: the target and dummy (they rock to the ball and the fist, the scorch fades), the two givers ('barrel',
  'crates'), the story's three places (R.spots161, read first by story/arsenal.js and story/kit2.js: the nook in the
  west wall, the coal chute's boards, the loose tile in the south-east corner), the stairs to the house. Built from
  regions.js (the cellar's builder is chosen there: rooms161d.js imports interiors.js).

## wtent: the wizard's tent (LBA2 scene 21), Bersimon's

| | ours before | ours now | LBA2 S21 (wall to wall) |
|---|---|---|---|
| floor | 13.0 x 9.5 m | hall 14.8 x 14.0 m and its passage 2.6 x 8.6 m: 14.8 x 22.6 m | 16.5 x 22.6 m |

(S21's 16.5 m in REF-160 counts the light strip outside its east wall; its hall is 14.8 m to the walls' outsides.)

- Size: pass. The hall 14.8 x 14.0 m, 4.6 m high, its passage 8.6 m long to the south as S21's.
- Not empty: pass. The hearth platform with its step, the teal cauldron over the fire, its sparkle, herbs and ladles
  drying over it, a log stack; Bersimon's diploma; the gate: his weather instruments (barometer, storm glass, wind
  cups, rain jar, thermometer) on lit shelves behind iron bars; star plaques; the shelves of bottles (the giver) and
  the star scroll; the trapdoor under its rug; the raised weather table (a round table painted with the islands'
  weather, a brass cloud orrery, his notes, a chair, a cabinet of rolled charts) on a rug; the long table with
  bottles, bowls, candles and books, benches both sides; the south-west cabinet of jars, a bookcase, a chest; six
  iron candle stands; a bench of cushions, a globe, a basket; the rain-maker with its own small cloud over it; the
  passage's runner and six lamps on its low walls.
- Like the plan: pass. S21's hall and its long south passage; the pot in the north-west corner on its dark raised
  block, Bersimon (WeatherWizard) beside it; bersimon_diplo and the Gate on the west wall; the table zone north-south
  through the middle-west; the raised blocks east of the middle (TabataPusher, Note, Pointer1) the weather table on
  its dais; S21's gap_to_sewers in the north the trapdoor; the block in the south-west the cabinet. Changed: the way
  in is at the passage's south end (S21's entrance side), not S21's "to S17" door in the north wall (our sewers are
  reached by the trapdoor there, as before); S21's Switch and gate_opener are not built (nothing for them to open).
- Ways in and out: pass. The passage's door to the plateau and back (walked in the test); the trapdoor to the sewers
  opens and shuts with the story (R.trap.setOpen; tested by setting it, not by walking down). The passage's sides are
  1.1 m walls; near walls elsewhere are low rims.
- Twelve years later: Bersimon kept the Weather Wizard's hall as it was and made it a workshop for his trade: the gate
  holds his instruments now, the raised table carries a weather map of the islands, and in the south-east a copper
  rain-maker keeps a small cloud of its own.
- Kept: Bersimon (his spot by the hearth; prologue.js places him there; he answers), the trapdoor and the sewers' way
  (R.trap, R.entries.sewer), the shelf giver ('wt_shelf'), the door out ('wtent-out').

## Tests (this checkout, SERVE=1)

- `tests/module-parse.mjs`: PASS (694 files).
- `tests/rooms161d.mjs`: PASS, 40 checks (each room: in by its door, its size, walked around, its own pieces, its
  person answers, every door out and back, two old saves; then the five old rooms under `?rooms161=old`).
- Long suites that may be affected (not run here): interior-life.mjs (Hedda's and Wim's stops), desert-polish1.mjs,
  desert-polish1-break.mjs, desert-polish4.mjs (the practice room, the pupil, the tallies), the arsenal and kit2 suites
  (the cellar's nook, boards, tin), the sewers suites (the tent's trapdoor), lazyregions.mjs, door-sweep and
  place-scan, home-cellar tests.

## Weak (left)

- nbrhouse/nellhouse: the wall lamps (nellhouse.js's) read as small white blobs; nellhouse's dinghy is a simple
  half-shell.
- schoolpractice: the five brass plates seen edge-on from the play camera read as thin sticks.
- cellar: the rocking horse's rockers are thin; the story's nook draws its own dark opening on the west wall (its art,
  unchanged).
- wtent: the rain-maker's legs and crank are thin dark lines from far off.
## Fixes (17.12)

Pictures: captures/rooms-161/fixes-1712b/<room>-<n>.jpg, before | after from the same spot (RTX 4060, High, 1920x1080,
play camera). `?rooms161=old` still gives the old rooms; every giver, door, spot and the nook work as before (tests/rooms161d.mjs).
- nellhouse, nbrhouse: the white wall-lamp blobs are sconces now (brass wall plate and arm, a cloth shade lit from
  inside, a warm glow on the wall); the hanging lamps hang from a timber beam with a ceiling rose, not from nothing.
- nellhouse: the dinghy is a clinker boat being caulked twelve years on: teal strakes outside with two bare new planks,
  ribs, gunwale, two thwarts, stem, transom and oarlocks, the mallet, caulking iron and oakum on the aft thwart.
- schoolpractice: each brass target plate hangs on a framed honey board on a two-post stand with struts and a stone
  foot, so it reads from the side too.
- wtent: the rain-maker stands on thick copper legs with brass feet and a brace ring; brass gear, crank arm, wooden
  handle, copper drip pipe and tub.
- cellar: the rocking horse runs on full curved rockers with stretchers; the story's nook (its art unchanged) is framed
  as a stone doorway: jambs, lintel, sill and an iron lantern on the wall beside it.

## Fixes after review 2 (17.12)
Pictures: captures/rooms-161/fixes-1712d/<room>-<n>.jpg, before | after from the same spot (RTX 4060, High, 1920x1080,
play camera). `?rooms161=old` still gives the old rooms; no giver, door, story spot or collider of the story moved.
- nbrhouse, nellhouse: the diagonal beam that ended in mid air and its pendant are gone. A small brass table lamp on
  the dining table lights the room; the stove's flue in Nell's house runs up, turns and goes into the north wall.
- nbrhouse, nellhouse, schoolpractice: each front door is a door frame now, not two posts. Jambs, a lintel with a cap
  moulding and an iron lantern on a bracket. The practice room's door has a board too: PRACTICE HALL.
- schoolpractice: the eight lamp posts round the floor are short (the globe at about 1.25 m over the step), so their
  balls no longer sit on Twinsen's head from the play camera.
- cellar: the stairs end at a door in the west wall. A warm lit opening, dark jambs and lintel, a lantern beside it and
  light spilling down the steps. The rail posts that ghosted Twinsen are a sloped stringer board and a newel post (the
  rail's collider kept). The white stick on the floor is gone; three wooden practice swords stand in a rack instead.
- wtent: the entrance passage is 0.6 m wider and its near wall is 0.5 m high. A stone arch with a star keystone and two
  lanterns marks the way in from outside. The passage's lamp balls stand only on the far wall, clear of Twinsen.
