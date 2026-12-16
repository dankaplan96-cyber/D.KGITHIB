# ROOMS-161c: Citadel's small rooms and two Port Ludo houses at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161c.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure (where the door is, the counter, the raised blocks,
the alcoves), about 80 % like it; every change from the plan has a twelve-years reason below. Own geometry only, each
room's own kit (the Kesh plaster and tiles, the sewers' stone, props.js and roomdress.js pieces).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (one line each where possible): `ihomes.js` buildIHome (the two Port Ludo houses), `sewers.js`
buildVault (the treasure room).

Pictures: RTX 4060 (renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High,
1920x1080, a new game (`?nocine`), the page served from this worktree. Per room in `captures/rooms-161/<room>/`:
`01-before-after.jpg` (the same spot, the play camera, before and after), `02-overview.jpg` (the camera pulled back, and
the play camera just in by the door), `03-play.jpg` (two more play-camera spots); the LBA2 plan beside each.

Tests: `tests/module-parse.mjs` and `tests/rooms161c.mjs` (short: each room in by its door, its size, walked around,
its looks and its person answer, every door out and back in, old saves made in the old room load on the floor, then
`?rooms161=old` gives the old room). `ROOMS=a,b` runs only those rooms.

## ih_kesh_house4: Leone's house (LBA2 scene 35), Old Hanna's lodging

| | ours before | ours now | LBA2 S35 (wall to wall) |
|---|---|---|---|
| floor | 4.2 x 4.9 m | 8.7 x 7.8 m | 8.7 x 7.8 m |

- Size: pass. 8.7 x 7.8 m; Twinsen (2.1 m) stands about a quarter of the wall's height below its top, as in S35.
- Not empty: pass. The north ledge with two mats and Hesk's folded blanket, the west bench with cushions between two
  candle plinths, a shelf of jars over it, four water jars and a dipper in the south-west, Hesk's harness rail with a
  crate and a barrel, his chest, his boots by the door, a laundry basket, a rug with a low table and cushions, a plant,
  four lamps.
- Like the plan: pass. S35's raised band along the north wall (plan x 2.6-7), the west wall's low run between two
  higher blocks with the candles on them, the shelf there, the golden pot's corner in the south-west, the open middle
  (room_center), the door in the east wall low down (plan z 6.2-8). The housekeeper's spot (plan (6.2, 2.6)) is where
  Old Hanna stands.
- Ways in and out: pass. One door, east (S35's "to S60"): out to Kesh, back in by the house's door outside; both ways
  walked in the test. Near walls are low rims: he is never hidden.
- Twelve years later: Leone's house lets beds now. The raised band is the sleepers' ledge (two mats, Hesk's kept made),
  the golden pot's corner holds the water jars Hanna carries from the oasis, and Hesk's harness and sand-yacht parts
  hang where nothing hung (his lines: he sleeps here between caravans, his boots by the door).
- Kept: Old Hanna (ih_hanna) and her lines, the room's own look (Hesk's harness, `ih_kesh_house4`) and the mats' look
  (`ihk_mats`), the door outside.

## ih_house_s40: the desert ticket office (LBA2 scene 40), Bashir's home

| | ours before | ours now | LBA2 S40 (wall to wall) |
|---|---|---|---|
| floor | 6.9 x 5.4 m | 9.6 x 7.8 m | 9.6 x 7.8 m |

- Size: pass. 9.6 x 7.8 m.
- Not empty: pass. The ticket booth (counter, glazed screen, the TICKETS board, pigeon-holes of tickets, a filing
  cabinet, a ticket punch, blank tickets, Leya's slate), Bashir's sleeping platform with two mats and a hanging, a basket
  of Lumi's threads, a plant, the water jars, the long table with two chairs and a bench, Bashir's desk of ledgers with
  its lamp, the chest, the old waiting bench, a faded Temple of Bu excursions poster, the stopped clock, a rug, a plant.
- Like the plan: pass, with one change. S40's clerk stands in a booth north of the floor behind the ticket window (plan
  x 6.1-10.4); ours keeps that booth inside the room's box along the north wall's east half, its counter where S40's
  ledge is (plan z 3.5-4.3). The raised block (plan x 1.7-4.4, z 3.6-6.1) is Bashir's platform, the plant pot and the
  golden pot stand where the plan has them, the counter in the middle (plan x 3.5-5.2, z 7-9.5) is the long table, the
  small block in the south-west is the chest, the door is in the east wall (plan z 8-9.7).
- Ways in and out: pass. One door, east (S40's "to S60"): out to Port Ludo and back, both walked in the test.
- Twelve years later: Port Ludo's ferry stopped, and the ticket office became Bashir's house. The booth is still there
  with its tickets nobody bought; his granddaughter Leya plays clerk behind its counter. The queue's counter is the
  family table, the raised block his bed.
- Kept: Leya (ih_leya) and her lines, the room's own look (Bashir's mats, `ih_house_s40`) and the jars' look
  (`ihk_jars`), DESERT-POLISH-4's desk and filing cabinet.
- Weak: the poster and the TICKETS board are painted in English on canvas, as the Hacienda's sign is; no new text keys.
