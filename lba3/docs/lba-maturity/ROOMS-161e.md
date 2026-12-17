# ROOMS-161e: the School of Magic's two rooms and Chez Luc at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161e.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure (the raised floors, the stairs, the gallery, the bar,
where the doors are), about 80 % like it; every change from the plan has a twelve-years reason below. Own geometry
only, each room's own kit (the School's grey stone, Chez Luc's pale blocks, props.js and roomdress.js pieces).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (a line or two each): `schoolrooms.js` buildSchoolFoyer (hands over its stone and its two
pictures); `tavern.js` (TAVERN_PLAN is TAVERN161 with the rooms, buildTavernRoom hands over its stone, stool, jukebox,
sofa and crenels); `wizards.js` buildSchoolRoom (hands over its textures, pieces and flags); `storylife.js`
SCHOOL_ROOM (the pupils' and Tabata's spots scale with the hall's cell, 0.89 against 0.63).

Pictures: RTX 4060 (renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High,
1920x1080, a new game (`?nocine`), the page served from this worktree. Per room in `captures/rooms-161/<room>/`:
`01-before-after.jpg` (the same spot, the play camera, before and after), `02-overview.jpg` (the camera pulled back, and
the play camera just in by the door), `03-play.jpg` (three more play-camera spots); the LBA2 plan beside each.

Tests: `tests/module-parse.mjs` and `tests/rooms161e.mjs` (short: each room in by its door, its size, walked around and
up its stairs, its looks and its people answer, every door out and back in, old saves made in the old room load on the
floor, then `?rooms161=old` gives the old room). `ROOMS=a,b` runs only those rooms.

## schoolfoyer: the School of Magic's entrance hall (LBA2 scene 28)

| | ours before | ours now | LBA2 S28 (wall to wall) |
|---|---|---|---|
| box | 11.0 x 8.0 m | 18.0 x 20.0 m (the hall 18.0 x 15.6, its way in 2.7 x 4.4) | 20.0 x 20.0 m |
| floor | 88 m² | 293 m² | 324 m² |

- Size: pass. The hall 18.0 x 15.6 m and 7.5 m high, the walled way in 4.4 m long in front of it; 90 % of S28's floor
  (S28's box counts its pilasters in the east wall).
- Not empty: pass. On the dais: LBA2's blowgun in a glass case, the School's star on the wall over it, the rector's
  lectern, two candle stands, a picture, an iron rail; the planter of desert plants along the dais's face; on the raised
  floor: two candle stands at the study hall's door, the graduates' board with its candle shelf, a bench, two plants;
  along the west wall the waiting bench with the pupils' satchels, the term's notice board and the hat pegs; in the hall
  the inlaid star, the runner, the stone basin, two benches and a plant along the east side, a plant in the south-west,
  six globe lamps, five teal windows with stone arches; in the way in a runner and the chin door's two lamp posts.
- Like the plan: pass. S28's raised floor along the back wall's east part (plan x 11–18.6, z 0.8–6.5) with the door to
  the classroom in its back wall (plan x 12.9–14.3) and its broad stair down south (plan z 6.5–8.7); the higher block in
  the north-west corner (plan x 0.6–7, z 0.8–5.3) as the dais, its wide stair climbing west (plan x 7–10.5); the strip
  between the two (plan x 10.5–11) as a stone balustrade; the band before the dais's face (plan z 5.3–6.5) as a planter;
  the ledge along the west wall (plan x 0.6–1.5) as the waiting bench; the walled passage south (plan x 9–13.6, to z
  20.8) as the way in; S28's pillars in the south and east walls as low capped stubs. Ours adds the practice room's
  door in the west wall (DESERT-POLISH-1's room; in LBA2 the test room is reached from the classroom).
- Ways in and out: pass. Three doors: the way in's end (out to the valley, the face's chin door), the study hall's door
  on the raised floor, the practice room's in the west wall; each walked out and back in by the test. The near walls are
  low rims, and the way in's east wall is as low as they are (a 1.1 m one hid his legs at the door): he is never
  hidden. The dais, the raised floor, both stairs and the way in were walked.
- Twelve years later: LBA2's blowgun test is retired: the practice room throws the ball now, and the old blowgun hangs
  in a glass case on the dais (three darts and a brass plate with it). The graduates' board (TWINSEN with a chalk star)
  and the pupils' satchels on the waiting bench are ours; the basin by the way in washes off the sand.
- Kept: the graduates' board's read (`dp1_board`, story/desertpolish1.js), the three doors and the rooms they lead to,
  the entries from the study hall and the practice room (`R.entries.school`, `.schoolpractice`).
- Weak: a long cast shadow crosses the hall's west half from the window side (as in the old hall); the walls' top is the
  shell's cornice, not S28's tall arches.

## tavern: Chez Luc (LBA2 scene 3)

| | ours before | ours now | LBA2 S3 (wall to wall) |
|---|---|---|---|
| box | 12.5 x 18.75 m | 17.4 x 26.1 m | 17.4 x 26.1 m |
| floor | 234 m² (and a 56 m² gallery) | 454 m² (and a 150 m² gallery) | 438 m² (its floor and gallery) |
| height | 6.2 m, gallery 3.0 m | 7.0 m, gallery 3.2 m | |

- Size: pass. S3's box exactly; the gallery 3.2 m up (S3's upper floor is about 7 layers, 3.0 m).
- Not empty: pass. Downstairs: the bar along the west wall (8.4 m, turning into the room at its back end) with the tap
  barrel, bottles, cups, eight red stools and a lone one, three shelves of bottles and jars behind it, the bar's name
  cloth, Luc's old drinks cabinet at its front end; six square tables with four chairs, a lamp, plates and cups each; two
  barrel standing tables with stools by the east wall; the harbour's barrels and a crate of bottles; the jukebox; the red
  sofa against the stair; the timetable; sacks by the cellar door; the radiator under a striped cloth; a coat stand by the
  door; four plants. Upstairs: four round tables with three stools and a lamp each, two red window benches, the faded
  poster, a picture, three plants; teal railings with globe lamps on their newels.
- Like the plan: pass. S3's upper floor along the back wall (plan z 0.9–8.7) with its landing down the west side (plan x
  0.9–4.4, to z 11.6), the straight stair against its face climbing west (plan x 4.4–11.6), the cellar door in the face
  at plan x 13.8 with the jukebox beside it toward the east wall (S3's Jukebox zone), the bar along the west wall's front
  half (plan z 15.6–24, Luc behind it at plan (3.2, 21)), the dispenser at the bar's end (S3's vending machines), tables
  in the front and the middle, the poster on the gallery's back wall (S3's twinsen_poster), plants in the corners; the
  door where S3 starts you, in the south wall (plan x 11.2). Ours: the bar is a little longer, the gallery has no S3
  partition blocks (tables instead).
- Ways in and out: pass. The south door (out to the Citadel; stone posts with lamps in the low rim) and the cellar's
  arched door, both walked out and back in by the test; the stair, the landing, the gallery's far corners, every corner
  downstairs walked. The near walls are low rims; nothing between the camera and him is taller than the rim.
- Twelve years later: LBA2's life and magic vending machines are gone; at the bar's end stands Luc's bottle cabinet
  with a coin slot nobody feeds. The poster of the hero upstairs has faded. The ferry's timetable on the gallery's face,
  the Project's heat radiator under the west windows (both as in the old room).
- Kept: Luc, Hobb, Sanna, Fenn, Kip and Old Tim (roomlife.js places them from TAVERN_PLAN: the tables, the stools, the
  tap, the sofa, the jukebox), Luc's talk, the jukebox's tunes (story/jukebox.js, R.jukebox), the postcard on the wall
  behind the bar (wave4world.js: z 4.85 is behind the counter), the cellar door (`tavcellar`, its size untouched) and
  R.entries.tavcellar.
- Weak: the doorway in the south rim opens onto black (the room is cut there, as every room's near side is); the gallery
  floor's back half is in shadow from the gallery lamp's angle.

## school: the School's study hall (LBA2 scene 27)

| | ours before | ours now | LBA2 S27 (wall to wall) |
|---|---|---|---|
| box | 25.8 x 24.6 m | 36.5 x 34.7 m | 36.5 x 34.7 m |
| cell | 0.63 m | 0.89 m | 0.87 m |
| height | 9.0 m | 9.5 m (the floors' heights kept: classroom 3.2, its dais 4.0, walkway 2.0, hall dais 1.2) | |

- Size: pass. The old hall was already S27's plan, cell for cell, drawn on a 0.63 m cell; it is now drawn on 0.89 m,
  so every part is LBA2's size: the classroom 9.8 x 13.4 m, the walkway 2.7 m wide and 29 m long, the study hall
  14.2 x 22.3 m, its dais 14.2 x 7.1 m.
- Not empty: pass. The hall: eight long tables (to 7 m) laid with books, ledgers, ink and candles, now with a bench
  along each side; the stepped pyramid and the dais with four candle stands, the star chest and the masters' table
  (four chairs, the registers, candles); Ker'aooc's cot (a pillow and a blanket now) and her cabinet of remedies (its
  back panelled: it faces away from the camera). The classroom: Hougo's dais with the red table, the star and the arch,
  the blackboard, six pupils' benches with a writing desk (a book and an ink bottle) before each. The walkway: the iron
  fence, the gargoyle posts, the globe lamps, a barrel, a candle stand.
- Like the plan: pass. S27's L: the classroom raised in the north-west (plan x 1–19, z 1–14) with the rector's dais on
  its west side, the walkway along the ridge down to the front (plan x 19–23), the study hall in the east with its dais
  and pyramid at the back and its table rows, the door in the bottom right. Ours keeps the old hall's rock pit in the
  square S27 leaves out (south-west of the L): it is paved now, a few boulders on it, and closed off as before
  (SOFTLOCK-VK613's rail and its stair out).
- Ways in and out: pass. One door, to the entrance hall (both ways by the test); the classroom's stair, the walkway's
  stair, the pyramid, the classroom's step to Hougo's dais all walked. The near door's frame was 3.9 m high and hid him
  as he came in: it is two capped posts 1.2 m high with globe lamps now, as the near rim is cut.
- Twelve years later: the dining hall is the study hall (DESERT-POLISH-4: books where bowls stood); its high table on
  the dais is the masters' table, with the term's registers; Tabata's pupils have writing desks before their benches.
- Kept: Hougo (magus) and Ker'aooc (npcSpots, at the same cells), the remedies' giver (`sm_remedies`, same cell), the
  pupils sc_in1–3 and Tabata (storylife.js, their benches and stops scaled with the cell), Leone beside Ker'aooc
  (npcs179.js reads her spot), the pit's way out (SCHOOLPIT613), the star chest against the back wall (NOTCH-613's
  rule: 0.33 m from the wall at any cell), the exit to the entrance hall (DP1) and R.entries.schoolfoyer.
- Weak: the rock heaps by the classroom stair and the hall dais are the old stretched spheres ("eggs"), larger now; the
  pit and the classroom are dimmer than the study hall; the pit is a big closed-off area S27 does not have.
## Fixes (17.12)

Pictures: captures/rooms-161/fixes-1712b/<room>-<n>.jpg, before | after from the same spot (RTX 4060, High, 1920x1080,
play camera). `?rooms161=old` still gives the old rooms; doors, the board, givers and people work as before (tests/rooms161e.mjs).
- schoolfoyer: the hall is 18.0 x 18.0 m (was 15.6 deep; the owner's rule of 17.12, each side 90-100 % of LBA2's): the
  dais, the raised floor, its stair and the board keep their distance from the back wall, the basin, benches and plant
  theirs from the south wall; the way in is still 4.4 m. The long shadow over the west half was the 7.5 m west wall's,
  cast by the island's sun from the north-west: the room takes the sun from overhead (R.indoor.sunDir).
- school: the egg-shaped heaps are broken stone now (angular faceted stones in courses, scree only where open); the
  classroom has four wall lanterns and a light over its desks; the closed pit is the School's storage yard twelve years
  on: tarped deliveries, spare desks with benches on them, slates on a pallet, a handcart, crates, barrels, sacks,
  planks, the old boulders broken into a heap, four lantern posts and two lights. The sun from overhead, so the 9.5 m
  walls no longer shade the classroom and yard.
- tavern: four wall lanterns and a light along the gallery's back and west walls, the sun from overhead.
- Left: the tavern's and the foyer's hanging lamps still hang from cords that end under the open roof.

## Fixes after review 2 (17.12)
Pictures: captures/rooms-161/fixes-1712d/<room>-<n>.jpg, before | after from the same spot (RTX 4060, High, 1920x1080,
play camera). `?rooms161=old` still gives the old rooms; doors, the board, givers, people and the old saves work as before.
- schoolfoyer: the four orbs on cords from nothing are globe lamps on iron wall brackets (plate, arm, brace, scroll),
  two on the west wall by the raised floor and two on the back wall.
- tavern: the eight red shades on cords from nothing are red-shaded table lamps on the tables, upstairs and down. Two
  iron wall lanterns flank the cellar door.
- school, the ridge between the walkway and the pit: its face is the walls' own stone with a cap course along the top
  where it still stands. The heaps where it fell are its dressed blocks and broken shards, the walls' stone in three
  greys, smaller (at most 0.6 m), with a few fallen stones on the walkway's edge. The yard's heap is the same stone.
- school, the empty south third by the door: a pupils' reading corner. Twelve years on the School has more young pupils
  than the classroom's benches. A rug, a stone lectern, two benches with books left on them, a low bookcase with a
  candle, the School's banner (the star in a ring) on an iron stand and a brazier with glowing coals. It keeps clear of
  the door, the stair's foot, the givers' way and the old saves' spots.
- No pendant in either file hangs from nothing now.
