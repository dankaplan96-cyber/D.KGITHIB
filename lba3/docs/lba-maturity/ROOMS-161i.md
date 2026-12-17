# ROOMS-161i: Otringal's rooms at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161i.js` (one builder per room). **REF-160 has no plan picture for any Zeelich room**
(`captures/ref-160/` stops at the Citadel and Desert scenes; the Zeelich crawl, `lba3-bench/ref160/crawlz.py`, was not
run, and no LBA2 data is on the RTX desktop). So each room takes REF-160's measured wall-to-wall size and keeps the
structure ZEELICH-1 drew from its study of the original (written at the top of the room's own file: the raised floors,
the stairs, the doors, the counters); the plan beside the pictures is a card saying so. Own geometry only, each room's
own kit and pieces (handed over by its file). The owner's rule of 17.12: each side 90–100 % of LBA2's.

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (a line or two each): `otrhotel.js` buildOtrHotelRoom (hands over its tier lamp, armchair, deck
chair and coin machine); `islandlife.js` (OTRHOTEL_ROOM's floors and its people's stops moved with the plan,
`relayRoom`); `story/npcs179.js` hotelChair (reads `HOTEL.deckChair`, the old spot as before when it is not set).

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
- Weak: the palms are the small leafy pot plant on a brass urn (not tall palms); the plaza door is a dark opening with
  daylight, as the old one; the lounge's lamp blocks are the old room's.
