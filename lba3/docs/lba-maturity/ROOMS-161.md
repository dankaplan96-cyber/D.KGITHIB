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
