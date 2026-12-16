# ROOMS-161e: the School of Magic's two rooms and Chez Luc at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161e.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure (the raised floors, the stairs, the gallery, the bar,
where the doors are), about 80 % like it; every change from the plan has a twelve-years reason below. Own geometry
only, each room's own kit (the School's grey stone, Chez Luc's pale blocks, props.js and roomdress.js pieces).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (a line or two each): `schoolrooms.js` buildSchoolFoyer (hands over its stone and its two
pictures).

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
