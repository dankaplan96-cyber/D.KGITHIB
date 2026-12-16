# ROOMS-161c: Citadel's small rooms and two Port Ludo houses at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161c.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure (where the door is, the counter, the raised blocks,
the alcoves), about 80 % like it; every change from the plan has a twelve-years reason below. Own geometry only, each
room's own kit (the Kesh plaster and tiles, the sewers' stone, props.js and roomdress.js pieces).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (one line each where possible): `ihomes.js` buildIHome (the two Port Ludo houses), `sewers.js`
buildVault (the treasure room), `ticket.js` / `cschool.js` / `pharmacy.js` / `bazoo.js` their room builders (each hands its own
pieces over), `roomlife.js` the four rooms' plans (TICKET161, CSCHOOL161, PHARMACY161, BAZOO161) so their people follow.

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

## sewervault: the treasure room (LBA2 scene 18), Arthur's hideout under the sewers

| | ours before | ours now | LBA2 S18 (wall to wall) |
|---|---|---|---|
| floor | 8.0 x 6.4 m | 6.9 x 10.4 m | 6.9 x 10.4 m |

- Size: pass. 6.9 x 10.4 m, 3.4 m high: S18's long narrow vault, running north-south, the old one was wide and shallow.
- Not empty: pass, the south half thinner. The stepped dais with the star chest (coins and the map inside), Arthur's
  toy boat, candle and blanket on it, three lamp pillars, his chalk drawing on the back wall, the bronze disc, the star
  plaque, a ledge of blue rocks, three spare pipe sections on a block, a barrel and a crate, the giver barrel, a floor
  grate, spiked rings on the rims, candles on the door posts. The south half is open floor (the way in from the hall).
- Like the plan: pass. S18's raised band along the north wall with the higher block at its east end where the chest
  stands (plan (5.3, 2.6)), the low block on the west wall (plan z 7-9), the block in the south-west corner, the door in
  the east wall low down (plan z 8-10). Changed: the dais stops short of the north-west corner so sewers231's sluice
  crank (fixed at x -0.75 by the back wall) keeps its place and its spot.
- Ways in and out: pass. One door, east (S18's "to S17"): out to the sewer hall and back, both walked in the test (the
  hall's gate is up once the valve is eased, flag sw_valve, as in play). Near walls are low rims.
- Twelve years later: Arthur's hideout. The chest is his (the star on its lid, the map inside), the dais his bed and his
  toys, the chalk ship on the wall his; the water works keep spare pipes and the sluice crank down here.
- Kept: the star chest (`swchest`, SEWER.vault.chest/setChest), sewers231's crank and the giver barrel (`sw_vbarrel`),
  the hall's gate and its valve flag.

## ticket: the ticket office (LBA2 scene 8), Citadel's harbour

| | ours before | ours now | LBA2 S8 (wall to wall) |
|---|---|---|---|
| floor | 8.0 x 8.0 m | 9.6 x 8.7 m | 9.6 x 8.7 m |

- Size: pass. 9.6 x 8.7 m, 3.7 m high.
- Not empty: pass. The counter across the room with its ticket window (posts, glass, the TICKETS / DESERT ISLAND FERRY
  board), the till, tickets, the ledger, papers and a bell; the filing cabinet at its west end; behind it the parcels'
  shelf, a sack, a stack of boxes, the corner bench with luggage, a red bench, two stools, a chair, the plant on its
  stand, the Temple poster, the ship poster and the clock; in front five red chairs, the timetable board, three globe
  lamps, the rug, the umbrella stand and the coat stand by the door, a second luggage bench, a hanging.
- Like the plan: pass. S8's counter band across the room (plan z 4.8-5.6) from the dark block at its west end, open at
  its east end; the clerk behind the till (plan (6.5, 3.8)); the boxes north-west of her (plan x 4.2-5.8); the Temple
  of Bu poster on the back wall (plan x 6-7.8); the raised blocks in the north-west (the luggage bench); the cash
  register's queue before the till (the rug); the light blocks along the south (globe lamps); the door in the east wall
  at the counter's line (plan z 4.3-6.1).
- Ways in and out: pass. One door, east (S8's "to S43"): out to the harbour by the baggage house's door and back, both
  walked in the test. A south-west spot by the front chairs is shared with Rollo, who sits there (the walk stops at him).
- Twelve years later: the ferry to the Desert Island runs again (Ines sells its tickets; the board says so); the Temple
  excursions poster from LBA2's day still hangs behind her, faded; the luggage waits on a bench for the boat.
- Kept: Ines (shop opens on talk), Rollo's chair, counter and timetable stops (roomlife from TICKET161), the door outside.
- Weak: the board is painted in English on canvas, as before; no new text keys.

## cschool: the school (LBA2 scene 37), Citadel's upper terrace

| | ours before | ours now | LBA2 S37 (wall to wall) |
|---|---|---|---|
| floor | 8.8 x 7.0 m | 11.3 x 7.8 m | 11.3 x 7.8 m |

- Size: pass. 11.3 x 7.8 m, 3.5 m high.
- Not empty: pass. The blackboard, the teacher's desk (register, bell, apple, slates) and her chair, the Twinsun
  poster, six pupils' desks with benches in three columns, the drawings and class pictures between three windows, a
  plant, a long low bookcase, the globe, the reading corner on its low stage (rug, cushions, two crates of books), the
  coat stand, the basket of balls, a basket of paper rolls, four lamps.
- Like the plan: pass. The teacher on the west side before the board (plan (1.7, 4.8)), the Twinsun poster north of it
  (plan z 1.7-2.6), the kids spread over the middle and east (three columns), S37's raised block in the south-west
  (plan x 1.7-4.4, z 6.1-8.7) as the reading stage, the band under the east window as the bookcase, the paper rolls by
  the door, the door in the south wall right of the middle (plan x 8.5-9.5).
- Ways in and out: pass. One door, south (S37's "to S48"): out to the terrace by the stone house's door and back, both
  walked in the test. Near walls are low rims.
- Twelve years later: the school stood empty after LBA2's class was taken; the town rebuilt it (the teacher's own
  lines); the old class picture hangs beside the new one, the reading corner is new.
- Kept: the teacher (cs_teacher) and the four pupils from CSCHOOL161 (roomlife), their lines.

## pharmacy: the pharmacy (LBA2 scene 22), Bug Street

| | ours before | ours now | LBA2 S22 (wall to wall) |
|---|---|---|---|
| floor | 9.0 x 8.25 m | 10.4 x 10.4 m | 10.4 x 10.4 m |

- Size: pass. 10.4 x 10.4 m, 3.7 m high.
- Not empty: pass. Three shelves of apothecary jars and a ladder on the west wall, four on the back wall (two of the
  Mosquibees' honey) and a ladder, dried herbs under them, the herb drawers with a mortar on the east wall, the long
  counter (till, flasks, glasses, mortar, scales, papers, a basket of bandages, the blue and the red bauble trees), two
  lamps over it, the two stone planters with great plants, the rug, two red chairs, two globe lamps, the umbrella stand,
  the sacks of dried leaves, two teal urns, the notice board, a striped cloth.
- Like the plan: pass. S22's counter row across the middle (plan z 5.8-6.9, x 2.6-9.6), open at both ends, the till in
  its middle (cash_register), the two vendors at its ends (the bauble trees), the shelves along the west wall (plan x
  0.9-1.7) and the back wall, flower_pot1 in the north-west and flower_pot2 in the south-east (the planters), the
  Umbrella by the east wall, the door in the south wall right of the middle (plan x 6-7.9). Changed: the pharmacist
  works at the till behind the counter, not in the north-west corner (plan (1.9, 3.7)), so the shop opens across it.
- Ways in and out: pass. One door, south: out to Bug Street by the bug2 house's door and back, both walked in the test.
- Twelve years later: one shelf of jars holds the Mosquibees' honey from Zeelich, the prescriptions hang on a board.
- Kept: the pharmacist (shop opens on talk) and her three stops (PHARMACY161), the door outside.

## bazoo: Mr Bazoo's shop (LBA2 scene 14), by the harbour path

| | ours before | ours now | LBA2 S14 (wall to wall) |
|---|---|---|---|
| floor | 10.5 x 7.5 m | 12.2 x 8.7 m | 12.2 x 8.7 m |

- Size: pass. 12.2 x 8.7 m, 3.6 m high.
- Not empty: pass. The L counter (till, holomap, ledger, bell, receipts, a basket of fruit, the two bauble trees),
  a goods shelf and a crate inside it, six display tables with their goods (the rabbit and the figure, vases, fruit and
  candle, the green bottle, the Zeelich jars and lamp), four wall shelves of goods, the planter with the great plant,
  the darts board, the price board, the radiator, the clock, the rug, two barrels, a crate of goods, parcels, sacks, a
  crate with a basket, a sack, a striped cloth; Miss Bloop's case and bust with the tunic on its frame.
- Like the plan: pass. S14's counter as an L: its long arm north-south (plan x 6.1-7.8, z 3.5-7), the short arm along
  the front with the cash register; Mr Bazoo inside it (plan (4.5, 4.1)); the holomap on it (plan (7.4, 6.2)); the
  flower pot in the north-west corner (planter), the darts on the back wall (plan (4, 1.3)), the two raised bands along
  the back wall (the tables and shelves), the raised blocks in the south-east (stock), the door in the west wall's south
  end (plan z 7-8) where it was.
- Ways in and out: pass. One door, west: out to the harbour path by the museum's door and back, both walked in the test.
- Twelve years later: Zeelich goods have a table of their own; Miss Bloop rents the corner by the door for the Hero's
  museum (NPCS-179), her tunic now hung on an open frame (it hung on nothing over the rim before).
- Kept: Mr Bazoo (shop opens on talk), Pell and Miss Bloop with all their stops (BAZOO161), BLOOP's case and bust at
  their old spots (npcs179world.js unchanged), the door outside.
