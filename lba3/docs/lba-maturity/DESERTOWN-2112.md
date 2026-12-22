# DESERTOWN-2112: five faults on Desert Island (the owner, 21.12)

The owner played Desert Island in chapter 4 and sent four phone photos, then a fifth point. Each fix has its own
switch and its own commit. Registry row 401. Branch `local/ferryquay-2112`, cut from `ccr-c1c2c4b9-dep6ed` at
ba8aae1f4. Evidence labels as in PROJECT_CONTRACT.md.

| # | Fault | Switch | Files |
|---|---|---|---|
| 1 | The quay round the moored boat, left of the FERRY board, looked different from the arm's pier on the right | `?ferryquay2112=old` | `src/game/desertquay2112.js`; `desertd5.js` (the call; kit pieces on the ring's top); `desertflat.js` (the ground under the switch); `desertold.js` (no grey ring, the parapet and the stair on the ring, the blocks' caps) |
| 2 | The boat by the sleeping Doran was "too simple, too basic" | `?doranboat2112=old` | see 5 |
| 3 | Pale steps sunk into flat paving by the blue-coped parapet, "weird" | `?oddsteps2112=old` | `src/game/desertold.js` (the plaza's stair) |
| 4 | Open crate frames with brick blocks through them, "what is this?" | `?crates2112=old` | `src/game/desertold.js` (the fallen cubes) |
| 5 | He sails from Desert Island on "Doran's boat" and arrives at Citadel on a different boat | `?doranboat2112=old` (the same change as 2) | `src/game/ferry2112.js` (new); `island.js` (Citadel's ferry); `desert.js` (the moored ferry, a 3-line hunk: it is built there); `principal68.js` (Port-Belooga's ferry) |

The switches are read in `src/game/desertown2112.js` (no imports).

## 1 The ferry quay (FERRYQUAY-2112, then 2112b)

**What the photo shows.** The owner stood by the FERRY board at the arm's root, facing south. Right: the arm, a built
stone pier in dressed setts with a clean coping. Left: the basin's north quay round the moored red-roofed boat (the
kit's `harbourBoat`), which was the terrain's paved splat (large grey squares) falling down a soft bank into the water.

**Cause.** The arm is built (`desertd5.js`: a stone box, the `coping` stone on top at TILE.stone, copings along both
edges). The rest of the basin was only ground: HARBOURFLAT levelled it at 2.3 m, but it kept the splat's look, the
ground grid's soft bank down to the water, a revetment (0.8 m a metre) on the north side and rounded corners.

**First answer, rejected (69dbc534e).** Brick slabs laid over the north quay only. The owner, on its picture: "not
baked; make it exact as in the second game, not one on top of the other": slabs over the grey ground, a grey apron
under them, raised edges, the white blocks' brick caps by the crane reading as more paving.

**FERRYQUAY-2112b.** `desertquay2112.js` builds the basin as one quay ring after the original's (LBA2 top view,
`lba2study/desert/review/d5/orig-harbour-top-grid.png`; the compare is `lba2study/desert/review/d5/ferryquay2112b-top-compare.jpg`,
study only, not committed):

| Line | Ours | Original |
|---|---|---|
| north face | z −66.5 | −67.5 |
| east face | x −51.6 | −51.9 |
| south face of the upper basin | z −51.4 | −51.9 |
| channel's east face | x −66.6 | −65.6 |
| ring's outer north edge | z −69.3 | −70.25 |
| ring's outer east edge | x −47.7 | −47.5 |

- Every floor is one level layer at the arm's top (2.30 m) in the arm's material and repeat; the arm's light coping
  along every edge over the water and over the north wall. The floor is drawn in its own copy of the material with
  polygonOffset over the ground's plane, so no other layer shows through it. One draw added.
- The faces into the water are plain stone, straight, down to 1.6 m under the sea, as the arm's. The ground inside
  them is held under the water. Ground-grid nodes under the ring within one cell of a face are held at the low side,
  so no ground triangle rises in front of a face.
- The north side is a quay wall with a coping down to the plaza. The plaza's stair (ODDSTEPS) now comes down from it:
  the same ten 0.2 m rises, x −57.2. By the white blocks the wall continues down to the yard; east of them one straight
  ramp from the yard (1.3) up to the ring, in the same stone. From the FERRY board the sand corner rises to the head.
  The east side meets the sand bank flush; the south side meets the town's step flush.
- Removed under the switch, not covered: the grey ring of terrain paving round the basin (`desertold.js` pavedAt), the
  north bank's revetment and the ramp along its foot, the soft banks (`desertflat.js`). The white blocks' caps by the
  crane are plain white instead of brick.
- Kept: the FERRY stop and its board, the W Board spot, the crane, the berth, both boats (the red boat back at z −61.2,
  its bow 0.28 m off the north face), the arm, the breakwater and its rock sides. The parapet stands on the ring's
  coping. The pallet stands on the ring's top, 0.55 m in from the new north face (1.6 m from the original's spot);
  its old place hung over the water.
- DESERTWALK audit (two points, same switch):
  - At (−79.4, −63.8), along the arm's east face over the berth, the ground's last 1 m triangle under the arm rose out
    of the water in front of the face. It was a pale sliver at the waterline, drawn twice and flickering. Cause: the
    node under the arm's edge stood at the arm's foot level. Fix: `fqGround` holds that node under the water along
    the whole berth (z −65.6 to the tip), inside the arm's stone, out of sight.
  - The FERRY board at (−83.7, −68.9) stood on the yard's sand where two ramps met, so its north leg was 0.15 m
    above the ground. It does not fit on the ring's head: the head is 1.8 m deep, the board 2.2 m wide. Levelling the
    sand under it raised the yard's edge (harbourflat2012 FAIL), so that was dropped. Fix (replaced by 2112f below): a stone plinth under the
    board (2.4 × 0.5 m, its top 1.92, over the sand's highest point beneath it), with its collider. travel.js sets the
    board on the ground's top, so the board now stands on the plinth with both legs level. The board's spot and the
    W Board trigger are unchanged.
- The channel's east quay (the original's wall down the channel's east side, added after the audit): one level
  strip at 2.30, x −66.6 to the town's west edge (−64.5), from the ring's south side to the beach (z −17.5).
  - It has the arm's coping and a plain stone face along the water, with the water up to the face: the old sand
    bank, 3.5 m wide, now lies under the water.
  - Its side drops 0.45 m to Kesh's paving at 1.85. That is a step (under the 0.55 m step-up), with its stone face.
  - Its end has a face down to the beach.
  - One collider covers it.
- DESERTPLAY walk (same switch):
  - The ring's paving flickered. Cause: `fqGround` held the ground under every floor at the floor's own height
    (2.30), so one plane was drawn twice; the floor's polygon offset did not hide it at every distance. Fix: the
    ground under the floors is held at 2.00 (`FQ_UNDER`, 0.3 m under the top). The floors, their colliders and
    the walk are unchanged. Before, the ground was within 0.2 m of the floor at 376 of 1188 points (rays every 0.5 m), mostly at 2.30;
    after, the drawn ground is 0.25 m or more under the floors to their edges. No first surface over the floors
    moved (the same 1188 rays before and after). harbourflat2012 skips the ground under the ring's floors as it
    skips the ground under the arm (`underRingAt`): rim-east and rim-south lie wholly under it. Play camera, before over after:
    `captures/desertown-2112/play-ringfloor-stack.jpg`.
  - The crane's cab had a flat black block. It was not a missing texture, a back face or a shadow box: it is the
    kit's counterweight, a 0.25 m slab on the cab's back wall (1.4 × 1.4 m), painted 0.01 to 0.03 in its vertex
    colours, so in sun or shade it showed no edge. The cab's door (0.8 × 1.5 m) and front window were the same black. Fix
    (`fqKitGeometry`, on the crane's copy only): the counterweight in the cab's teal, a shade darker, the door
    darker still, the front window the side windows' dark glass; each face keeps its own shading. The jib keeps its counterweight; the crane's shape and colliders
    are unchanged. Before over after, from a fixed camera at play height (7.5 m) north-east of the cab:
    `captures/desertown-2112/play-crane-stack.jpg`.
  - The sand west of the ring's head (quay-west, x −85 to −82.4) rose as a bent ramp to the head's top. It fell
    away to the yard (north), the beach (south) and the dunes (west), so it read as a ridge round the FERRY board.
    Fix (FERRYQUAY-2112f): quay-west is level at the yard's 1.3, flush with the yard's paving and the board's corner.
    The head ends in its stone face (1.0 m), as the arm's west face does south of it. The ground under the head
    within a cell of that face is held at 1.3, so there is no lip up the face. The board now stands on the level
    sand, so the DESERTWALK plinth is gone; its spot and the W Board trigger are unchanged. The ring is still
    reached by the yard's ramp, the plaza's stair and the arm. harbourflat2012 checks quay-west against its new
    level design (the test reads each area's design, so the test itself is unchanged). desertown2112's walk now
    starts on the head's west end. Before over after: `captures/desertown-2112/play-boardsand-stack.jpg`.
  - Where the arm meets the ring (FERRYQUAY-2112g), the arm's two copings and its paving run along its 3.7° turn, with
    their own texture origin. They met the ring's square-laid floor in bands out of line, with a hairline of sand at
    the seam. Fix: the ring's floor now runs on over the arm's end (z −67.5 to −67.1), and the ring's water coping
    (z −67.1 to −66.5) runs on across the arm to its west face. Their west edges follow the arm's face, and a stone
    face rises to them. The arm's own copings and paving now start under that coping (`desertd5.js`), so the arm's
    bands end against one straight coping line, the way the ring's own copings meet. The top stays level at 2.30;
    the arm's collider, the ring's colliders and the walk are unchanged. Before over after, zoomed from a play
    camera south of the junction: `captures/desertown-2112/play-armend-stack.jpg`.
  - The merge candidate's pictures showed two faults at the yard's ramp. Its ground there is the same as this
    branch's, so both came from here.
  - East of the ramp (FERRYQUAY-2112h) the slab paving bent up into a mound at the ring's wall. Cause: the ground
    under the ramp followed the ramp, and its last cell rose beside it (to 1.96 where the yard is 1.3). The yard's
    edge down to the plaza was also paving bent over the ground's own cells. Fix: the ground under the ramp is level
    with the yard, and the edge (x −68 to −66, z −77 to the ring's wall) is one straight built ramp in the quay's
    stone. The slabs are level on both sides of it. Both ramps have thin treads to walk on. They also mend a fault
    of 2112d: near the ramp's top his feet had sunk up to 0.27 m into it.
    Before over after: `captures/desertown-2112/play-yardmound-stack.jpg`.
  - West of the ramp (FERRYQUAY-2112i) a slot 1.1 to 1.4 m wide and 1 m deep was left between the white blocks'
    backs and the ring's wall, blind at the ramp. Fix: the ring's floor runs on to the blocks' backs (x −79.65 to
    the ramp), with a stone face at its west end; the ramp now reaches the block's side (0.2 m wider).
    Before over after: `captures/desertown-2112/play-yardpit-stack.jpg`.
  - The channel quay's south end (z −17.5), where it meets the rock slope, was inspected from two play-height views
    (Automated runtime). The end face runs down below the slope, and no gap or overhang was found, so it is
    unchanged.

## 3 The odd steps (ODDSTEPS-2112)

**Where.** The plaza's stair at the plaza's south-east corner, up the north bank to the rim walk, beside the
blue-coped parapet (`desertold.js`, "a stone stair from the plaza (0.3) up to the rim walk (2.3)").

**Cause.** HARBOURFLAT made the north bank one plane rising 0.8 m a metre, as steep as the stair. The old stair set
each tread 2 cm over the highest ground under it, so its five treads followed the bank and lay half buried in paving
that reads as flat.

**Fix.** The two sides are not level (plaza 0.3 m, walk 2.3 m), so the stair stays and becomes a proper flight: ten
even 0.2 m rises on 0.33 m treads from the plaza at the bank's foot (z −70.7) to the walk at its top (z −67.4), standing
on the bank (0.2–0.65 m proud of it), the same built stone (`stair1812`). It moved 1 m west (x −57.2): its foot now
leaves a way 1.3 m wide past the plaza wall's end, so the gap by the basin still leads from the shuttle's sand onto the
walk (walked by the keys).

## 4 The crates (CRATES-2112)

**Cause.** Two dressings on the same three spots by the crane: D5's three crates (`desertd5.js` HARBOUR_CRATES, the
original's 1.67 m objects) and the older fallen stone cubes (`desertold.js`, body 45) at the same places, each cube
with four strip colliders. **Fix:** with D5 on, the cubes and their colliders are not built; the crates stand on the
ground, nothing through them.

**Overlap scan of Desert Island** (automated runtime, chapter 4, the colliders of the whole island): 903 colliders,
614 of prop size. 62 pairs overlap by 30 % of the smaller footprint or more. The three cube/crate pairs were the only
duplicate dressing. The rest are parts of one object: sign posts in their board, bench seats and backs, pillar bases
and shafts, the hand cart against house S40, the camp's table and awning, the park's balustrade piers and rails, the
jetty head and its posts. Pictures of three of them were looked at (S40's cart, the research post's sign, the camp).

## 2 and 5 The ferry (DORANBOAT-2112)

The cause: one route, three models. The desert's moored ferry was VEHICLES-141's `ferrySmall` (a flat plank deck, a
white box, a flat black roof, a green tin funnel); Citadel's pier had its own build in `island.js` (riveted green
hull, grey stone-textured cabin); the crossing's film flies a twin of whichever craft is parked at each end
(`travelfilm.js` `vehicleOf`), so he left on one boat and landed on another.

The fix: one ferry, `src/game/ferry2112.js`, built once (one cached geometry, one material, two draws: the body in
vertex colours and the glowing emblems) and used at every berth: Desert Island, Citadel, and Port-Belooga
(`?principal68=1`). Its sizes are Citadel's (L 12.5, B 4.4, deck 1.73), so Citadel's gangway, colliders and landing
spot are unchanged; the desert and Port-Belooga keep their moorings and colliders. The films twin the parked craft,
so the crossing shows the same boat with no change there.

The boat, in the family of the harbour's red-roofed boats (the original's basin has two of one kind):
- the hull: a raked stem, a raised sheer, a transom; antifouling, a white boot stripe at the waterline, teal topsides,
  an ochre band under the sheer, each colour edge sharp and on its line; a rubbing strake; four fenders a side on
  their lines; bitts and cleats;
- the cabin: cream, portholes in brass rims, framed doors, life rings, a red roof overhanging all round; the
  wheelhouse on it with framed windows and a red hipped roof; a teal funnel with a red band and a black cap; the bow
  hatch; the foremast with its yard and lamp; rails with the gangway gap.
- About 21,400 triangles in 2 draws at a berth (Citadel's old build: 15 draws, 9,950 triangles; the desert's old
  ferry: 1 draw, 1,420 triangles). `userData.keep`, so an island's merge does not fold it in and every berth draws the
  one geometry.

`?doranboat2112=old`: the desert's `ferrySmall` and Citadel's own build come back.

## Tests

`tests/desertown2112.mjs` (SERVE=1, headless Chromium, chapter 4): the quay in the arm's own material and level, the
drawn ground 0.25 m or more under it, its face straight, the boat clear of it, walked by the keys; the stair's ten even rises, none under the bank, walked up and
through the gap; one crate collider per spot; the ferry moored on Desert Island and the one at Citadel's pier the same model (one
geometry, one material, the emblems); every `=old` switch restores the old state.
