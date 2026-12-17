# ROOMS-161: the rooms of ORDER-161, built on the RTX agent's desktop, with before/after pictures

## First three pictures (RTX 4060, 16.12)

The cloud's SwiftShader frames could not show CLUMPNF-1612, EDGELIP-1612 and WELLDARK-1612, so they were taken on
the real GPU. Renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`. High,
1920x1080, a new game (`?nocine`), noon pinned, the page served from the `local/order-161` worktree. Each picture twice:
as it is (`...-new.png`) and with `?clumpnf=old&edgelip=old&welldark=old` (`...-old.png`), the same spot, the same camera,
the same clock. Stills only; nothing here measures time. Files in `captures/order-161/`.

How the cameras were set: the hero stands on the square's south bed (the rock wall's foot, x -53, z -16, game
coordinates: Citadel's "south" there is the -z side), the follow camera settles behind him as in play, and then it is
moved in along that same line of sight (a: 4.2 m from the clump, b: 6.5 m from the lips) with the game's follow update held
still, so the angle is the play camera's but the distance is closer than play. In (c) the camera is not the play camera's
angle: it looks into the well from the north-west, about 50 degrees down, 5.5 m out, because from the play camera's side
the open lid's front half stands up in front of the shaft. In (a) and (b) the residents were hidden so old and new differ
only by the switches; in (c) the lid was opened with the prologue's own `setLid('open')` (a picture state, no flag set).

### (a) the grass bed by the south wall, close: `check-a-grass-bed-new.png` / `-old.png`
- Defect gone: in the old picture every clump of the world's grass has a black heart where its blades cross; in the new
  one the same clumps have none, their blades read light green from foot to tip.
- Looks right: the lawn is a little brighter, as the change says (about a quarter on the grass's mask), and the green
  of the clumps now matches the lawn under them. The blades lose a touch of the old contrast (they are flatter in tone),
  which I think is the honest price of lighting both sides alike and reads fine at this distance.
- Nothing else moved: the flower, the earth patch and the wall are the same in both frames.

### (b) the edge of the bed where the grass meets the earth and the paving: `check-b-bed-edge-new.png` / `-old.png`
- Defect gone: the old picture shows three raised green-topped strips with an earth face, laid in straight runs along the
  line where the earth ends and the grass begins (the "rectangle" of the owner's photo); the new one has none, and the
  earth and the grass meet in the terrain's own soft traced edge.
- Looks right: no step, no straight line, no stray gap where a strip used to end; the barrel and the house's teal eave in
  the corner are as before. The join is softer and plainer than with the strips, which is what was asked.
- Note: the strips lie where the earth meets the grass, 3-4 m back from the paving's kerb, not on the kerb itself. That
  is where this island's lips were placed (the run at x -56 to -62, z -19 to -21); a second run of them stands south of the
  square (x -43 to -45, z 15 to 18) and was not photographed.

### (c) the dry well, lid open, looking in: `check-c-well-new.png` / `-old.png`
- Defect gone: the old picture shows a brown mud floor with the roof's shadow across it, a shallow dish; the new one shows
  a flat black shaft foot with no shadow on it, and the bucket hangs over it.
- Looks right: it reads as a deep hole, and the lid, the post, the rim and the bucket are unchanged. The black is
  perfectly flat (an unlit disc): from this angle it fills the whole opening, so there is no gradient down the shaft's
  inner wall, only the grey ring of the upper wall above the black. I would call it acceptable, not rich.
- The shaft is dry in both, as in a new game; the wet state (chapter 2's water) was not looked at.

### Not checked
- Balanced and Low, other islands, other times of day, moving frames (flicker in motion), the water-filled well.
- The second lip run south of the square, and the bed's east end by the stair ramp (the "bed-wall" frame of FLICKER-F1).
- No page error or console error in the final new-side run; the old-side run's console was not captured.


## The Hacienda

Step 1 of ORDER-161. Code in `src/game/rooms161.js`. Sizes and layouts come from REF-160 §1 and `captures/ref-160/plan_24/25/29/30/32.png`. All art is our own: the Kesh rooms' plaster, tiles and props (`props.js`, `roomdress.js`). Nothing of LBA2's is used.

One switch covers the whole order: `?rooms161=old` gives back today's small café bar exactly. The four new rooms stay registered under that switch (regions.js group `hacienda161`), so a save made inside one still loads. Their ways out lead to the bar.

Pictures (RTX 4060, High, 1920×1080, the play camera; each sheet sets them beside the LBA2 plan) are in `captures/rooms-161/hacienda/`. The test is `tests/rooms161-hacienda.mjs`.

Connections, as in REF-160's diagram: the desert street → the bar (two street doors, east and south, both at the house's one door outside) ↔ the courtyard ↔ the women's bath; the courtyard ↔ the men's bath → the lift ↔ the room under the baths. The way on to the Temple's ship hall (S12) is a grille, shut. The Temple is step 2, and the lift is the way back up.

### The bar (S24): `ih_hacienda`
- **Size:** 18.2 × 17.4 m of floor, 4.4 m walls. LBA2 is 19.9 × 19.2 wall to wall; ours was 4.2 × 6.7.
- **Layout, as S24's plan:**
  - The L-shaped counter is in the north-west corner. Its long arm runs north–south 5.2 m from the west wall, and its short arm runs along z ≈ 5.4.
  - The owner (`ih_hacowner`, same id and lines) stands behind it at S24's Clerk spot, with the back shelves behind him.
  - A ladder on the west wall goes up to the roof hatch, which is bolted.
  - The drinkers' high tables stand east of the bar.
  - In the north-east are the 2.6 m barrel rack and the stepped crates.
  - The palm in the middle stands at S24's (6.0, 11.3) piece, with another palm in the south-west corner.
  - Low tables stand at S24's two spots, plus a third.
  - The vase and plant pot are on the west wall.
- **Doors:** the courtyard door is in the west wall (z 14.7 on the plan). The street doors are east (z 14.7) and south (x 13.9), and both lead out to the existing outdoor door. The room keeps the id `ih_hacienda` and its place on the map.
- **Kept:** the guest book look (`ih_hacienda`) on the counter and the café-tables look.
- **Old saves:** a save on the old bar's floor loads where it was. A save where furniture stands now loads at the room's spawn.

### The courtyard (S29): `hc_court`
- **Size:** 18.2 × 15.6 m. LBA2 is 19.9 × 17.3.
- **Layout:**
  - The square fountain basin is in the middle, 5.2 m across. It is dry, with sand up to the first step and a stepped plinth and spout in the centre.
  - Stone benches run along the west wall between the two baths' doors.
  - Palms grow in raised beds in the north-west and north-east corners, where S29's blocks are, and stepped jars stand in the south-west (S29's stepped block).
  - Pilasters line the north wall.
  - Also: flower tubs at the fountain's corners, a table in the shade, a hand cart, water jars, a trough, and benches.
- **Doors:**
  - The bar door is in the east rim (S29's (16.9, 14.7)).
  - The baths' doors are both in the west wall, as in S29:
    - the men's bath door to the north (S29's z 6.0), which leads to `hc_mbath`;
    - the women's bath door to the south (S29's z 13.9), which leads to `hc_wbath`.
  - Each bath door has a painted sign over it ("MEN'S BATH", "WOMEN'S BATH") and a tiled mat before it, and there is a look at each doorway (`hc_mdoor`, `hc_wdoor`). In the play camera the women's door is the nearer one, lower left, and the men's the farther one, upper right.
  - The street gate in the south rim is barred, because the guest wing outside is shut.

### The women's bath (S25): `hc_wbath`
- **Size:** 9.6 × 8.7 m. LBA2 is 11.3 × 10.4.
- **Layout, as S25's plan:**
  - A tiled step runs along the west and north walls, with the benches, plants, towel shelf and a folding screen on it.
  - The pool sits in the middle of the floor and is still filled, with a low rim and its water at floor level.
  - Also: jars on the rim, a bucket, a chest, and flower tubs.
- **Door:** in the east side (the low near rim), back to the courtyard's women's door. A mat lies inside it, with a "TO THE COURTYARD" board on a post beside it.

### The men's bath (S30): `hc_mbath`
- **Size:** 9.6 × 8.7 m, the same frame as the women's bath.
- **Layout:**
  - The same step runs along the west and north walls, with benches, lockers, and a repair workbench with a tool board.
  - The pool in the middle has been drained. You step over its rim.
  - In the pool's dry floor, at S30's elevator spot, is the lift: an iron plate with a rail and a lever. A ladder, a bucket and a lamp are left from the repair. Walking onto the plate takes him down.
- **Door:** in the east side, back to the courtyard's men's door, marked the same way.

### Under the baths (S32): `hc_secret`
- **Size:** 18.2 × 20.0 m, 6 m high. LBA2 is 19.9 × 21.7.
- **Layout, as S32's plan:**
  - A stone floor 0.5 m above the water fills the west and the middle.
  - The water runs down the east side and along the south.
  - A plank landing one step lower (S32's `esmer_platform`) reaches into the water, with a flat boat tied up beside it.
  - The lift's cage stands north of the landing, at S32's shaft, and goes back up to the men's bath.
  - The guard's table is on the landing (nobody guards it now) and S32's "box" crates stand there too.
  - Stores line the north wall: barrels, shelves, crates, an oar rack.
  - Also: a hand cart, sacks, a bench, torches, and lamp posts.
- **Ways:**
  - The passage west toward the Temple (S32's (0.4, 16.5)) is shut by a chained grille. Looking at it says so.
  - There is no exit there and no dead end: the lift is the way out.
  - He cannot walk onto the water; it is a solid he stops at.

### Tests
`SERVE=1 node tests/rooms161-hacienda.mjs`, by the game's own movement:
- It enters each room by its door and walks to its corners and furniture, and through every door both ways: the bar's two street doors, the courtyard, both baths, down the lift and back up.
- It checks the looks (the fountain, both baths' doorways, the pools, the boat, the grille), and that the water stops him.
- It checks old saves inside the old bar and a save under the baths.
- It checks that `?rooms161=old` gives the old bar exactly, and that a courtyard save still loads there.

`tests/module-parse.mjs` passes.

## The Temple of Bù

Step 2 of ORDER-161. Code in `src/game/temple161.js`. The floor plans are in `src/game/temple161plan.js`: per room, a grid of 0.867 m cells with a height for each. That grid is our own reading of REF-160 §2 and `captures/ref-160/plan_10/11/12/114/127.png`. All art is our own: the temple's slate, sandstone caps, pink-arch friezes, urns, braziers, relief and boards (`temple.js`, `bu70.js`, `props.js`). Nothing of LBA2's is used.

`?rooms161=old` gives back today's upper hall (16 × 11 m) and downstairs (22 × 14 m) exactly, with no park door and no well door. The three new rooms stay registered under the switch (regions.js group `bu161`), so a save made inside one still loads.

Pictures are in `captures/rooms-161/temple/` (RTX 4060, High, 1920×1080, the play camera). Each sheet puts them beside the LBA2 plan. The rooms with a "before" were shot at the same story spot: in by the ridge door, in from the dig, at the relief.

**Which door goes where:**
- **Temple-Park:** the door at desert-local (49.7, −83.8) leads into the upper temple's north-east entrance hall, 3.9 m up as in LBA2. It is a stone front facing the park's well, with a grille that is shut until chapter 4.
  - Since the review of 17.12 it reads at play distance. It has a pale lintel with two lit lanterns, a TEMPLE OF BÙ board on two posts by the way in, and a path of flat stones from its threshold toward the well. The palm that stood between the camera and the door is moved 3 m west (desertold.js; ?rooms161=old puts it back).
- **The ridge door:** BU-70's door, kept as a second way in (`bu70-out`). It is in the west wall.
- **Upper temple and downstairs:** the stair "that always ended in rock" goes down to S11's south-west. It opens after chapter 4, as before.
- **Downstairs:**
  - It connects to the dig by the Project's cut in its north wall (`bu-out`, unchanged), and to the maze by its stair in the south-east.
  - Its steel doors lead to the ship hall (S12). They open once the temple was opened from the dig (`c4_seals3`).
- **The ship hall:** connects to the craft (S114) by the craft's hatch.
- **The Hacienda:** the ship hall's water way west toward the Hacienda (S32) is shut by a grille (ORDER-162). The Hacienda's files are untouched.
- **The well:** the park's well opens from chapter 4. The planks come off and a rope ladder hangs down into the shaft (S127). The shaft's pit drops into the upper temple's entrance hall, which is LBA2's only way out of it. The rope back up is ours, so that door works both ways.
  - This reverses the earlier "well: no descent" decision, because ORDER-161 lists S127.

**The camera (after the coordinator's looks at the drafts, 16.12).** In the play camera the inner walls stood full height between the camera and Twinsen, a pile of brick. The first fix cut them in a dithered wedge with flat dark tops; the owner found that unfinished. Now the rooms read as a clean cutaway model, as LBA2's interiors take away the bricks in front of the hero:
- Every cell on the camera's side of him (the camera looks from the south-east, so the cells whose i + j is his or more) shows its walls as a low wall, 0.45 m (knee height) over the floor beside it. Each low wall has a lit stone top, a darker tone of the wall caps' stone (since the review of 17.12). Whole cells are cut, so the edges run straight along the walls, with no dither and no wedge. Each cell keeps one low height, so a wall run is cut the same along its length, and where two heights meet they meet along a straight line.
- The masonry between the halls and the raised blocks he can never stand on (the plan's wall tops) count as walls. The floors he walks on are never cut. Pillars are cut 0.45 m over their own floor, under a stone disc.
- The tops and the faces where a low wall meets a higher one are real geometry, built with the room. They show only while their cell is cut. Shadows are cut the same way, so walls taken away cast none.
- The room is one solid: the floors and the masonry between the halls form one surface, with no dark holes between them.
- **The thick masses (the independent review, 17.12).** The plan fills the space between the halls with solid masonry several cells deep. It was drawn as wide bright tan plateaus that filled every frame. Now only the ring of cells next to a floor is drawn as a wall with its cap. Everything further in is dark unlit rubble rock, 0.35 m under the caps round it, so the caps stand proud of it. It fades to black over its first six cells (about 5 m) from the halls. The halls read as lit rooms in the dark, as in LBA2's interiors, and the overviews read as a plan.
- **Diagonal walls.** Where a wall steps diagonally across the 0.87 m grid (a stair of corners, each with floor on two sides), each corner is cut on the diagonal: a 45-degree face with its cap, plinth and (where tall) frieze, and a floor triangle. These runs read as straight walls, not saw teeth. Since FIXES-1712c the stairs' side walls run straight too: along a flight their tops and cut heights slope with the steps (see the fixes below).
- Code: the cutaway block in `temple161.js` (`R.cutU`; `R.cutU.uT161.value.z = 0` turns it off).

**The finishing (16.12).** Every wall has a stone cap course on top and a plinth course at its foot on the faces the camera sees. Tall runs carry a frieze of arches over a cap moulding, with a niche every few metres (some with an urn). The outer corners have quoins. Since the review of 17.12, pilasters stand every few metres between the niches, and the floors' step edges have a stone kerb. The dust patches, which read as smudges, are gone.

**Twelve years later (the owner's note, 16.12; `docs/TWELVE_YEARS.md`, `story/bu70.js`).** After LBA2 the temple was a tour site (Odo's tours, the ride, the ropes along its drops), then shut. Now BU-70 digs it from below and keeps its cores up here. No new people; all our own art.

### The upper temple (S10): `buhall`
- **Size:** pass. 55.5 × 55.5 m of floor (LBA2 55.5). Today's room is 16 × 11.
- **Not empty:** pass. It holds:
  - Odo's booth, the tour map, the chalk board, the core racks and Vera's table (BU-70's things, moved into the bigger plan);
  - the ride's trench with rails, a cart and switches, plus spike plates;
  - the hero's statue, basins, urns, mushrooms and pillars, and braziers along the walls;
  - since the coordinator's note: carved steles, more statues, brazier pairs, trap plates with their levers.
- **Twelve years later:** the tours are long shut. There are TOURS CLOSED and RIDE CLOSED boards, and the ride's rails have rusted. Brass posts and ropes run along the drops. The old spike plates are marked red and white, and half of them are boarded over. BU-70's work lamps stand on cables along the way from the park door to the stair down. There is a scaffold at the stair, a BU-70 DIG board, a second scaffold in the inner hall, and crates under a tarp by Vera's table. The halls off the way are still choked with fallen stone, or staked with survey flags.
- **Like the plan:** pass. Its layout follows S10's grid: the halls, the ride's trench and the steps between floors.
- **Doors, stuck spots, camera:** pass. Every door works both ways, and the test reaches spots spread over the whole floor. The foreground cut lowers the inner walls between him and the camera.
  - Weak: where he stands beside a big mass, part of the frame is rock. Since FIXES-1712c that rock is drawn as fallen stone (lit near the halls, fading to black), not a flat dark band, but the frame is still darker than the town rooms'.
  - Weak: Twinsen shows as the see-through ghost when he is behind a wall that is not on his cut side.
  - Weak: the overview is still dark away from where he stands (the lights follow him).

### Downstairs (S11): `butemple`
- **Size:** pass. 55.5 × 55.5 m (LBA2 55.5). Today's is 22 × 14.
- **Not empty:** pass. The relief stays on the great hall's north wall (Ilka's and Dallan's spots, the mites, the carving's search). It also holds the ride's rails and cart, the stone balls of the ball traps in the east, the snakes' court, and the altar with its brass bird.
- **Like the plan:** pass. The great hall, the south passage, the west walk, the ball-trap ring and the court follow S11.
- **Twelve years later:** shut since LBA2, it is reached again only by BU-70's cut. The Project's work lamps run from the cut to the relief that Ilka and Dallan study, then on toward the steel doors and the court. There is a KEEP TO THE LAMPS board, a scaffold and tarped crates by the cut, and rusted rails. The far halls are still choked or only staked, and the trap plates are marked.
- **Doors, stuck spots, camera:** pass, every door in both directions: the dig, the maze, the stair up, the steel doors.
  - The steel doors' passage has two Esmer crystal lanterns on each post since FIXES-1712c (it was dark even with its first lamp).

### The ship hall (S12): `bu_ship`
- **Size:** pass. 55.5 × 55.5 m (LBA2 55.5).
- **Not empty:** pass. It holds:
  - the old craft's hull on its pad;
  - the stepped bridge, our own in place of LBA2's lift and electrified bridge;
  - the bridge's switch box, the lift cage, crates, barrels and an empty safe.
- **Twelve years later:** nobody has been here since LBA2's crew left. It has a tarp over one stack of stores, the Esmers' old tools left on their rack by the pad, and a spanner dropped at the bridge's foot. It has no lamps of the Project's: they have not got this far.
- **Like the plan:** pass. The upper band, the pad, the stores and the east halls follow S12.
- **Doors, stuck spots, camera:** pass. The steel doors and the craft both work both ways, and the water way is shut. The whole floor is reachable, the upper band by the west bridge.

### The craft (S114): `bu_craft`
- **Size:** pass. 16.5 × 18.2 m (LBA2 16.5 × 18.2).
- **Not empty:** pass. It holds consoles, seats, a terminal, a suit, the crystal door (looked at, it does not open), a translator stand, a cactus, a bin and a rack of papers.
- **Twelve years later:** the crew's cactus dried brown, and some of the panel's lights dead.
- **Like the plan:** pass. It is one room with the hatch in the east.
- **Doors, stuck spots, camera:** pass.
  - Weak: inside it is far bigger than the hull in the ship hall looks. That is LBA2's own proportion.

### The well's shaft (S127): `bu_well`
- **Size:** pass. 7.8 × 7.8 m (LBA2 7.9).
- **Not empty:** pass. It holds spike plates, mushrooms, pots and the rope ladder.
- **Twelve years later:** the spike plates are marked and half boarded since the tours. The old wooden ladder lies broken on the floor beside the new rope.
- **The rope's top (the review, 17.12):** the rope ladder used to run up into the black. It now ends in the shaft's mouth: a stone collar on the corner's wall tops, with a disc of daylight in it.
- **Like the plan:** pass. A square shaft with a pit in the middle.
- **Doors, stuck spots, camera:** pass. In from the park's well and up the rope; down the pit into the upper temple.

### Tests
`SERVE=1 node tests/rooms161-temple.mjs` runs in chapter 5 (`base-07`), by the game's own movement:
- every room loads, at its LBA2 size;
- every door works both ways (the list above), and the water way to the Hacienda is shut;
- it walks to spots spread over each room's floor, along the plan's cells and round the ways out;
- old saves at the old rooms' spawns, doors, middles and corners load on a free floor spot;
- `?rooms161=old` gives today's two rooms and no new doors.

`tests/module-parse.mjs` passes.

## PEOPLE-162

ORDER-162 adds the Hacienda's five people. They are keepers (`ihomes.js` KEEPERS), and each has their own spot in the
room (`npcSpots[id]`, rooms161.js). They exist only with the rooms: under `?rooms161=old` none of them does. Their lines
were already in `text/rooms161.js`, in English and Hebrew. There is no quest. They use the shared bodies with their own
clothes colours and no new model.
- **Tomas** (`ih_hctomas`): in the bar, at the drinkers' high table east of the counter, on its north-west side between
  two stools. Farmer body (`farmerA_b`) in a grey-brown work shirt; not Brann's look.
- **Sabi** (`ih_hcsabi`): in the bar by the west wall, by the vase (the tall jar), with her pack (bag, flap,
  rolled teal blanket) at her feet. Desert woman (`lharWoman`) in an ochre dress with a straw hat.
- **Old Fenn** (`ih_hcfenn`): in the courtyard, 1 m north of the dry fountain's rim, facing it. Old rabbit man
  (`lharElder`) in a sand coat, holding a broom (new kit piece `broom`, npckit179.js) that leans so its straw is on the
  ground in front of him.
- **Mirra** (`ih_hcmirra`): in the women's bath, on the tiled west step between the benches, with a wooden bucket of
  water beside her. Woman body (`lharWoman_b`) in teal; not Nima's look.
- **Dov** (`ih_hcdov`): in the men's bath, at the west end of the repair workbench, facing it, well clear of the lift
  plate. Fitter (`lharMan`) in an olive coat.

Under the baths (`hc_secret`) stays empty, the owner stays behind his counter, and the grille stays shut.

Pictures: `captures/rooms-161/people-162/` (1-bar-tomas, 2-bar-sabi, 3-courtyard-fenn, 4-womens-bath-mirra,
5-mens-bath-dov). RTX 4060 (`ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High, 1920x1080, play camera,
a new game, with Twinsen standing near each person. People turn to face Twinsen when he is close, so in play they face
him rather than their furniture.

Tests: `SERVE=1 node tests/people162.mjs` checks the following:
- Each of the five is in their room, on their spot and on the floor, not inside furniture and not in a doorway.
- Each one talks twice, giving their line for Kesh's state and then their `_2`, with English and Hebrew.
- The room under the baths is empty.
- Under `?rooms161=old`, none of them exists and the owner stays.

`tests/rooms161-hacienda.mjs` still passes with them in the rooms. `tests/island-doors.mjs` skips the courtyard and
bath keepers, since those rooms have no outside door; that edit is not run. Only Kesh's dry state was played. The wet
and after lines exist but were not shown in play.

## Fixes after the review (17.12)

The reviewer's ORDER-161 findings outside the Temple (another agent has those). Before | after pictures, RTX 4060,
High, 1920×1080, play camera: `captures/rooms-161/fixes-1712/<room>-<n>.jpg`. Under `?rooms161=old` the baths,
courtyard and secret room build exactly as before; the other rooms only exist in the new set.

- **Women's bath:** the pool is fed now. A copper "KESH LINE" pipe comes in through the back wall with a red valve wheel,
  runs down the step and along a floor gutter to a brass gooseneck tap that pours into the pool. An overflow lip on the
  south rim drains along a wet gutter to an iron grate. Twelve years later the Hacienda draws its own water from the
  town's line.
- **Men's bath:** the dark cage is the lift down to the cistern. It is painted teal now, with brass rails, a yellow-and-black
  ring on the pool floor, and a sign: "LIFT / TO THE CISTERN".
- **Secret room:** the lift has a head beam with a sheave, a teal frame, a lantern on its post and a sign: "LIFT / UP TO
  THE BATHS". A pale plaster band runs along the back and west walls, so they no longer fall to black.
- **Hacienda bar:** the south half has a long table with benches, two barrel tables with stools, barrels and a keg, a
  bench and notice board on the west wall, and three standing lamps. The roof hatch opens into a cut, lit ceiling with
  a lantern beside it. The end of the counter has a short extension and a half-door gate, so Twinsen can't walk round
  to the owner's side. The owner stands behind the counter facing the room (he moved about 2 m from his old corner) and
  can be talked to from the front. The guest book and the hatch still answer.
- **Hanging lamps:** each cord now ends at a brass ceiling rose on a beam stub (`joist`, `lampRose`, `lampJoists` in
  `rooms161.js`). This covers Kesh house 0, the school, the pharmacy, Bazoo's, the ticket office and the four rooms of
  the office.
- **Bashir's home (house s40):** the old ticket window is kept as a faded plaque ("Port Ludo ferry · no service"). It
  has a curtain rod with red curtains tied back and a cloth runner on the counter.
- **Ticket office:** the counter has wood facing, there's a FERRY TIMES board on the west wall and the floor checker
  is softer.
- **Courtyard:** the bath door signs are about 25 % larger.
- **Not done:** nellhouse, the practice room and the tent (they're in builder files not on this branch), the library's
  officeDoor (late chapter, skipped) and `rooms161d.js` (not on this branch).

## The Temple of Bù: fixes after the reviews (17.12, FIXES-1712c)

Before | after pictures, RTX 4060, High, 1920×1080, play camera: `captures/rooms-161/fixes-1712c/temple-<n>.jpg`.
Under `?rooms161=old` nothing here is built (the new temple rooms only exist in the new set).

- **Stairs' side walls (temple-1, temple-2).** A flight that runs diagonally on screen showed the grid's steps as a
  saw-tooth along both sides. Now the walls along a flight (three or more one-layer steps in a row, up to four cells
  out on each side) have sloped tops: each edge between two cells takes the mean of their heights, so the cap runs as
  a straight stringer with the steps. Peaks and troughs stay flat, so piers and landings keep their own tops. The cut
  heights of the foreground cutaway slope the same way (the shader reads a slope per cell), so a cut wall beside a
  flight is a straight sloped band too.
- **The rock beside the halls (temple-3, temple-4).** The dark unlit rubble was a flat dark band that could fill half
  the frame. Now it is our own rock texture (broken slate and sandstone blocks in grit, lit on their upper edges),
  bright at the rim next to a hall and fading to black over about 5 m, with a few fallen blocks and rubble heaps near
  the halls. The halls still read as the lit rooms.
- **The steel doors (temple-3, temple-4).** Each post carries two small Esmer crystal lanterns, one on each face, with
  a cold glow and a lamp each side of the passage. This applies to both sides (downstairs and the ship hall).
- **45° corners (temple-5).** Where a wall is cut on the diagonal, the walk collider was still the whole square cell, so
  Twinsen was held about 0.4 m off the floor triangle. Now the cell's floor triangle is walkable and a rotated box
  covers only the wall's half along the 45° face (only the ship hall has such corners: four cells, all checked: floor
  free, wall solid). In the "before" picture Twinsen was put straight on that spot: the old build has no floor there
  and he drops into the void below; in play the square box kept him off.
- Short tests: `tests/module-parse.mjs` PASS (698 files); `tests/rooms161-temple.mjs` VERDICT PASS, 19 passed, 0 failed.
