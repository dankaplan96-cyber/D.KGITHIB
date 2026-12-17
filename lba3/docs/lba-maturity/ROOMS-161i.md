# ROOMS-161i: Otringal's rooms at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161i.js` (one builder per room). **REF-160 has no plan picture for any Zeelich room**
(`captures/ref-160/` stops at the Citadel and Desert scenes; the Zeelich crawl, `lba3-bench/ref160/crawlz.py`, was not
run, and no LBA2 data is on the RTX desktop). So each room takes REF-160's measured wall-to-wall size and keeps the
structure ZEELICH-1 drew from its study of the original (written at the top of the room's own file: the raised floors,
the stairs, the doors, the counters); the plan beside the pictures is a card saying so. Own geometry only, each room's
own kit and pieces (handed over by its file). The owner's rule of 17.12: each side 90–100 % of LBA2's.

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (a line or two each): `otrhotel.js` buildOtrHotelRoom (hands over its tier lamp, armchair, deck
chair and coin machine); `otrbar.js` buildOtrBarRoom (hands over its booth, bar table, slot machine, plant, aquarium,
sign and the back door's line); `islandlife.js` (OTRHOTEL_ROOM's and OTRBAR_ROOM's floors and their people's stops
moved with the plan, `relayRoom`); `story/npcs179.js` hotelChair (reads `HOTEL.deckChair`, the old spot as before when
it is not set).

Pictures: RTX 4060 (renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High,
1920x1080, a new game (`?nocine`), the page served from this worktree. Per room in `captures/rooms-161/<room>/`:
`01-before-after.jpg` (the same spot, the play camera), `02-overview.jpg` (the camera pulled back; the play camera in by
the door), `03-play.jpg` and `04-play.jpg` (more play-camera spots). Otringal is open from chapter 4 (the dig on), shown
by the owner's rule (chapters 1–4).

Tests: `tests/module-parse.mjs` and `tests/rooms161i.mjs` (short: each room in by its door, its size (each side 90–100 %),
walked round and up its stairs, every door out and back in, old saves made in the old room load on the floor, in an
island chapter its people answer and its pieces are offered, then `?rooms161=old` gives the old room). `ROOMS=a,b`
runs only those rooms.

## otrhotel: the Imperial Hotel's lobby (LBA2 scene 81)

| | ours before | ours now | LBA2 S81 (wall to wall) |
|---|---|---|---|
| box | 22.0 x 16.0 m | 35.6 x 33.0 m | 35.6 x 33.0 m |
| sides against LBA2 | 62 % x 48 % | 100 % x 100 % | |
| floor | 352 m² | 1175 m² (its raised L 394 m²) | 980 m² (alcoves and ledges left out) |
| height | 5.6 m, raised floor 0.9 m | 7.0 m, raised floor 0.9 m | |

- Size: pass. 35.6 x 33.0 m, each side 100 % of S81's; Twinsen (2.1 m) is a third of the doorways' 3.6 m.
- Not empty: pass. The back strip: the two members' desks (stools, the register, the bell, a fruit bowl), the key rack
  of pigeonholes behind them, three vase shelves, the clock, the two coin machines, two tall doorways between twisted
  columns, a sitting corner (a sofa, two armchairs, a low table with the day's papers, a rug), the porters' trolley,
  palms and tier lamps, a runner. The left strip: four marble tables with stools, a bookcase between the windows, lamps,
  palms. Below: the lounge (four armchairs on a rug, two low tables, three lamp blocks), the round banquette with its
  planter, the fountain, the waiting sofas and table by the way in, the timetable stand, two armchairs looking at the
  pool, three deck chairs with their side tables, the pool's heater, palms and lamps along the pool, six windows, the
  frieze and gilded scrolls on the walls.
- Like the plan (ZEELICH-1's study; no plan picture): pass as far as it can be judged. The L of raised floor 0.9 m up
  along the back and the left with ropes on brass posts, the members' desks on the back strip, the coin machines between
  the two tall doorways in the back wall, the lounge below in the middle, the pool behind its kerb at the front right,
  the door from the plaza in the left wall in front of the left strip. Ours adds a third stair (from the left strip down
  toward the door: the way from the plaza up to the tables) and the fountain, the banquette and the sitting corner to
  fill LBA2's size.
- Ways in and out: pass. One door (the plaza, left wall), walked out and back in by the test; the three stairs, both
  strips' far corners, the pool's side and every corner below walked. The near walls are low rims (0.5 m); nothing
  taller than a sofa stands by the near rims.
- Twelve years later: the spaceship from Twinsun lands at Zeelich now (PLANET-1), so the hotel has Twinsun guests: the
  porters' trolley holds cases with Citadel's ferry labels, and the timetable by the door lists the spaceship to
  Twinsun · Citadel beside the island shuttles. The pool is warmed by the Project's heat (a teal heat box with its green
  lamp and a copper feed into the kerb, as Snuff's oven on Zeelich's street). The coin machines stay new (ZEELICH-1).
- Kept: `HOTEL.desk`, `.register` (the read spot, OP-7) with the fourth fragment's shelf where temple613.js finds it from
  the register (the third shelf's free end), `.machines` (life, magic: `ip_machine` offered), `.npcSpots` clerk (behind
  the second desk), explorer (the lounge's second armchair; liftbelow.js stands someone beside it), manicurist (by a
  marble table on the left strip); the clerk's and the guest's rounds (islandlife.js, moved with the plan); Johnny's deck
  chair (`HOTEL.deckChair`, the front one); the door's place outside.
- Polish (coordinator, 17.12): the plaza door is dressed (cream pilasters with gold caps, a gold lintel with the lit sign
  THE PLAZA, a lamp each side, the sunny plaza painted in the opening); the old room's lamp blocks are now standard lamps
  (a marble foot, a fluted brass column, a pleated shade lit from inside).
- Weak: the palms are the small leafy pot plant on a brass urn (not tall palms).

## otrbar: Kingo's harbour bar (LBA2 scene 136)

| | ours before | ours now | LBA2 S136 (wall to wall) |
|---|---|---|---|
| box | 20.0 x 14.0 m | 29.0 x 28.4 m | 32.1 x 31.3 m |
| sides against LBA2 | 62 % x 45 % | 90 % x 91 % | |
| floor | 280 m² | 824 m² (raised floor 87 m², stage 80 m²) | |
| height | 5.6 m, raised floor 0.6 m, stage 0.9 m | 6.4 m, raised floor 0.6 m, stage 0.9 m | |

- Size: pass. 29.0 x 28.4 m, 90 % and 91 % of S136's sides (the owner's 90–100 %; kept at the low end so the floor,
  already near three times the old, does not go thin).
- Not empty: pass. The raised floor: five booths with tables behind turned balusters, two slot machines along the left
  wall (a third below it). The middle: seven booths with tables in two rows, the aquarium between plants. The front
  right: six round tables with three chairs each and a bottle on each (the harbour's crews). The L bar: green top,
  urns and bottles, six stools; behind the keeper a back counter with cupboard doors and urns, three shelves of bottles
  and the slate of the night's drinks. The stage: boards, footlights, the two orange curtains in their frame, a plum
  velvet backcloth with a gold fringe, the winch high on the frame. Globe lamps on brass brackets, the bar's name, a
  band of clouds over the dado (as the old room), four windows, crates by the back door.
- Like the plan (ZEELICH-1's study; no plan picture): pass as far as it can be judged. The raised floor at the back
  left 0.6 m up with booths behind balusters and slot machines, two stairs down from it (front and right); the stage at
  the back right 0.9 m up with its curtains, footlights and winch; the staff door in the back wall between them; the
  booths in the middle, the aquarium; the L bar at the front left; the door in the left wall in front of the bar. Ours
  adds the round tables at the front right to fill LBA2's size.
- Ways in and out: pass. One door (the harbour, left wall), walked out and back in by the test; both stairs to the
  raised floor, the stage stair, behind the bar (open at both ends), the back door, every corner walked. The near walls
  are low rims (0.5 m); only chairs stand by them.
- Twelve years later: the harbour trades with Twinsun now that the spaceship flies (PLANET-1): crates stencilled
  CITADEL HARBOUR stand by the staff door, and the slate of the night's drinks offers a Citadel quetch "by spaceship"
  beside the cloud fizz; the harbour's crews have round tables of their own at the front.
- Kept: `BAR.stage` (where liftbelow.js puts the performer), `.office` (the back door, `quiet613` 'otrbar_back'),
  `.counter` (the search spot behind the bar), `.winch` (the ball target, high on the frame's right post: OP-7),
  `.setCurtain` (drawn, or gathered at the posts once the winch is freed: WAVE6 H-16), `.npcSpots` (boss, performer,
  bouncers either side of the back door, regulars by the bar and in a middle booth), `R.ballTargets`; the keeper's and
  the boss's rounds (islandlife.js, moved with the plan); the door's place outside (the harbour house).
- Polish (coordinator, 17.12): a dance floor in front of the stage (honey and dark parquet, a gold star at its heart,
  a brass edge, a glitter ball on a chain; the stage's stair comes down onto it), two more round tables where the booths
  end; the staff door is a shut panelled green leaf with a brass plate, dark jambs, a lintel with the lit sign STAFF ONLY
  and a lamp each side; the harbour door is dressed the same way with THE HARBOUR over it and the quay painted in the
  opening.
- Weak: the bar's name on the back wall is the old room's.

## celtemple: the Temple of the Dark Monk under Celebration (LBA2 scene 93)

| | ours before | ours now | LBA2 S93 (wall to wall) |
|---|---|---|---|
| box | 18.0 x 15.0 m | 19.0 x 19.0 m | 20.0 x 20.0 m |
| sides against LBA2 | 90 % x 75 % | 95 % x 95 % | |
| floor | 270 m² | 361 m² (the portal's landing 6 m² of it, 1.2 m up) | 381 m² |
| height | 6.0 m | 7.0 m | |

- Size: pass. 19.0 x 19.0 m, 95 % of each of S93's sides.
- Not empty: pass. Eight columns with their dark globes in gold clasps (a nave of six, two by the right corners), the
  altar of lava on a round dais with its two white orbs, the Dark Monk's statue and the insect figure's either side,
  three kerbed lava pools by the walls, the four prophecy murals in gilt-edged frames above the stepped bench, the
  Wannies' carving, the lectern, two horned heads, six rosettes, eight bronze braziers with flames, pilasters and a
  carved band dividing the far walls.
- Like the plan (ZEELICH-1's study; no plan picture): pass as far as it can be judged. The murals above the bench on
  the back wall with the lectern before them, the altar between the two statues in the middle, the horned heads and the
  lava by the left wall, the sealed door up its short stair in the left wall at the back, and the way in from the
  portal in the left wall at the front. That way in is now what the study describes, a stair coming down into the hall:
  a landing 1.2 m up in the doorway with parapets, six steps down. The old room had a door at floor level.
- Ways in and out: pass. The portal's door works both ways (the test walked out to Celebration's plaza and back). The
  test also walked the landing, the stair, the sealed door's stair, the bench's front, the dais and every corner. The
  near walls are low rims (0.55 m).
- Twelve years later: the hall is visited now. Pilgrims' candles burn on trays at the statues' feet, with bowls of
  Zeelich flowers beside them. The lava has dimmed to a glow, as before; the Wannies' carving is unchanged
  (WAVE6). Nothing of the Project is here (the old file's rule).
- Kept: `TEMPLE.murals` (four, each reading spot 2 m before its panel), `.lectern`, `.frieze`, `.sealDoor` with its
  four sockets in the lintel, its leaf, its `back` and `setOpen` (story/temple613.js: its door faces +x as before, the
  hero pushed off its top step on a shut door), `R.templeMurals`; the portal outside (buildCelPortal) untouched.
- Doors: the portal door is dressed (granite jambs, a dark lintel, a lamp each side) and its opening shows the stair
  going up to the plaza's daylight.
- Weak: the lava's glow reads pink on the RTX 4060 (the old hall's material, kept); the hall is dark, as the old one.

## terminal: Citadel Spaceport's terminal (after LBA2's departure hall, scene 78)

| | ours before | ours now | LBA2 S78 (wall to wall) |
|---|---|---|---|
| box | 16.0 x 12.0 m | 33.0 x 14.0 m | 34.7 x 14.8 m (REF-160 writes it 14.8 x 34.7) |
| sides against LBA2 | 46 % x 81 % | 95 % x 95 % | |
| floor | 192 m² | 462 m² | 367 m² (REF-160) |
| height | 5.0 m | 6.0 m | |

- Size: pass. 33.0 x 14.0 m, 95 % of each of S78's sides. The study's "long back wall" decides which way round the
  sides go: S78's 34.7 m side runs along our back wall.
- Not empty: pass. The ticket counter, 7 m long, on its platform two steps up: printer, two bells, two cabinets of
  forms, the two hanging TICKETS signs, plants at the platform's ends, the luggage scale. Three rows of five orange
  seats face the departures board, with planters at their ends, and a second island of seats stands back to back in
  the front of the hall. The café corner has its counter, coffee machine, stools, round table and chairs. There are
  two luggage trolleys, ten fountain plants, the GROUNDED notice, the routes map and a welcome stand by the door. The
  walls carry the glass-block band, pilasters with their plinths, and Esmer dome lamps on brass brackets.
- Like the plan (SPACEPORT-1's study of S78; no plan picture): pass as far as it can be judged. The long back wall
  carries the glass-block band, with the gate to the pad at its left end between the security pillars. The door from
  the footbridge is in the near wall at the front right. The ticket counter stands on its platform at the back right,
  the board and the notice are on the left wall, the seats face the board, and the café is on the back wall.
- Ways in and out: pass. The door to the footbridge and the gate to the pad were both walked out and back in by the
  test (it opens the gate with `c1_ship`; story/islands.js still shuts it while passenger flights are grounded). The
  test also walked the platform, between the seat rows (the planters now stand 0.5 m off the rows' ends, so the aisles
  open), the café, the gate's pillars and every corner. The near wall is a low rim with the door's gap.
- Twelve years later: the port is new on Citadel (as before). Now the model of the Esmers' ship, the one that took
  LBA2's class to Zeelich and flies this line today, stands under glass in the middle of the hall, and a routes map
  shows Twinsun–Zeelich with Zeelich's island shuttles. The Project's heat box warms the waiting seats, and the
  GROUNDED notice is the Project's, as before.
- Kept: `TERMINAL_PLAN` is a new plan under ORDER-161 (rooms161i.js TERMINAL161_PLAN) with every field roomlife.js
  reads, so Ama, Tavi, Bern, Mrs Lomba, Ressa, Ollo, Ferdi, Vrell, Maun and the evacuation queue (TQ) stand on the new
  layout. Also kept: `TERMINAL.door`, `.gate`, `.counter` (the travel menu), `.board`, `.seats` (15 now; the stories
  use the first 8), `.npcSpots`, `.notice` (setKind / setVisible, the list sheet on the gate's pillar),
  `R.entries.gate`, and the exits 'terminal-out' and 'terminal-gate'.
- Doors: the gate's opening shows the pad with the ship waiting; the door from the footbridge is cut away in the near
  wall with daylight, as before.
- Weak: Maun's "by the seats" stop is fixed at (0.1, 1.9) in roomlife.js and now stands in the open middle of the
  hall; the second seat island has no one of its own.

## Fixes after review 3 (17.12)

Pictures before | after (RTX 4060, Chromium, High, 1920x1080, play camera): `captures/rooms-161/fixes-1712e/`
otrbar-1, otrbar-2, otrhotel-1, celtemple-1..3, terminal-1..3.

- otrbar: the mirror ball no longer hangs from a cord out of nothing. A black lighting truss stands over the dance
  floor on two towers (base plates, bracing, end blocks), with stage lamp cans. The ball hangs from its middle on a
  short chain (about 0.3 m). The ball and the truss lattice cast no shadow, so the round "hole" on the parquet is gone.
- otrhotel: the "hairline wire" in otrhotel-3 was the dark seam between the two upper-deck pavings. The second
  deck's paving now meets the back strip, so the seam is gone. No real wire was there.
- terminal: the TICKETS boards hung on rods that ran up to a ceiling that is not drawn. They now hang from steel
  arms out of the back wall, with brass wall plates. The street exit is a lit gate: two blue pillars with glow
  globes, a lintel signed EXIT / FOOTBRIDGE · CITADEL on both sides, a paved landing with rails outside. The left
  third has two bench rows facing the hall, a planter, a bin and a luggage trolley.
  Clear floor left for people: x -12 to -2, z 2.6 to 5.4 (between the new benches and the old islands).
- celtemple: the hall's fill light floor is up (R.lsArea floor 1.6 over the temples' 1.2). The stair has two bronze
  torches on the parapet ends at its top, a warm light down the flight, and paler stone nosings on every step. The
  three lava pools are raised fonts: a 0.42 m granite kerb with dark coping, a dark plinth, candles on each corner,
  and this room's own lava (dark crust with amber cracks, warmer light) in place of the flat pink. The altar bowl
  uses the same lava. PC.LAVA is not changed.
- Cords: no other cord, cable or wire in rooms161i.js ends in nothing.
- `?rooms161=old` is unchanged (test PASS). No story spot, door or trigger moved.
