# ROOMS-161j: Citadel's sewers hall and the baggage claim at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161j.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure about 80 %; every change from the plan has a
twelve-years reason below. Own geometry only, each room's own kit (the sewers' stone, globe lamps, railings, gargoyles
and lifts from `sewers.js`; props.js pieces).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (a line or two each): `sewers.js` buildHall (with the switch on, hands its kit to
`buildSewer161`); `sewers231.js` buildHall231 (its six placement constants can come from `ctx.L`; the old hall passes
none, so it is unchanged); `baggage.js` (BAGGAGE_PLAN from `BAGGAGE161`, buildBaggageRoom hands its kit to
`buildBaggage161` and `buildBagdown161`, `BAGDOWN_AT` 200 m south of the claim); `regions.js` (the baggage group holds
`bagdown` too); `text/map.js` and `text/he/map.js` (`room_bagdown`, the Hebrew bundle regenerated).

Pictures: RTX 4060 (renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High,
1920x1080, a new game (`?nocine`), the page served from this worktree. Per room in `captures/rooms-161/<room>/`:
`01-before-after.jpg` (the same spot, the play camera, before and after), `02-overview.jpg` (the camera pulled back, and
the play camera at the way in), `03-play.jpg` (more play-camera spots); the LBA2 plan beside each.

Tests: `tests/module-parse.mjs` and `tests/rooms161j.mjs` (short: each room's size, walked around, its working pieces
reached, every way out and back in, old saves load on the floor, then `?rooms161=old` gives the old room). `ROOMS=a,b`
runs only those rooms.

## sewer: Citadel's sewers hall (LBA2 scene 17)

| | ours before | ours now | LBA2 S17 (wall to wall) |
|---|---|---|---|
| box | 28.0 x 24.0 m | 38.0 x 36.0 m | 40.0 x 38.2 m |
| per side | 70 %, 63 % | 95 %, 94 % | |

- Size: pass. 38.0 x 36.0 m inside the walls, 6.2 m high, the north walkway 1.65 m up; Twinsen (2.1 m) stands a third
  of a gangway's length.
- Not empty: pass. Fourteen globe lamps (five dead), three timber gangways with rope rails and the old rafts moored
  under them, the Water Works' work raft (crate, hand pump, hose), the gauge pier with its level board, the tower with
  its blue door and plate, the overhead heat pipe into the valve box on the winch, the chain to the gate, the colonnade
  with its gargoyles, the three bricked arches with the council's plate, SEWERS-231's culvert, wheel, water stairs and
  locker, barrels (the giving pair), blue rocks, mushrooms, spiked rings along the water, plaques, gargoyle pillars in
  the corners.
- Like the plan: pass, about 80 %. S17's square basin ringed by walkways: the north one raised with a lift at each end
  (S17's two elevators), stairs down at its west end to the west walkway and at its east end to the north-east landing
  under the colonnade; the west walkway with the treasure room's door at mid-depth; the low east and south walkways; the
  island in the middle with the raised platform in its north-east and the tower in its west corner (moved back toward
  the far wall on 17.12, the owner: "move it a bit back"; its door still faces south, the pipe still drops into its
  shaft, the island's walk round it stays open); the causeway from the
  south-west corner where the way to the tent comes in; S17's four wooden platforms (three under the gangways, one
  moored under the north walkway). Left out: S17's dead-end bay in the north-east corner's east wall.
- Ways in and out: pass. The treasure room's gate (west wall, opens with the valve), the tent's stair (south-west, always
  open; the tent's trapdoor lands at its foot), the blue door in the tower (to the globe room), the street lift (north-east
  landing) and the terrace lift (north walkway's west end), the fall from the tavern cellar onto the platform. Each was
  walked out and back in by the test; near rims are 0.55 m, the far walls carry the plinth, string course and cap.

Twelve years later: the council's Water Works keep the hall now. Their timber gangways cross the water where LBA2's loose
rafts drifted (the rafts are lashed under the decks), their gauge stands off the platform, the arches behind the
colonnade are bricked up with the council's plate (as the globe room's sealed passage: "SEALED BY THE COUNCIL · NO WAY
THROUGH · CITADEL WORKS"), and the project's heat pipe, slung overhead from the tower's shaft, still knocks at the old
gate winch.

## baggage: the baggage claim (LBA2 scene 5)

Today's claim (9.75 x 24.15 m) put LBA2's two scenes into one room: S5's hall above, S6's sorting floor as a sunken
back half. It is two rooms again, as in LBA2: the claim hall here, and the downstairs below (next section), joined by a
goods lift where S5's "downstairs door" is.

| | ours before | ours now | LBA2 S5 (wall to wall) |
|---|---|---|---|
| box | 9.75 x 24.15 m (S5 + S6 in one) | 9.4 x 15.2 m | 9.6 x 15.6 m |
| per side | | 98 %, 97 % | |

- Size: pass. 9.4 x 15.2 m inside the walls, 4.6 m high; the counter, belt and benches at Twinsen's (2.1 m) scale.
- Not empty: pass. The belt with its chute hood and parcels, Osk's counter (papers, stamp box, stool), his crates, two
  benches back to back, floor arrows, the notice board, the porter's cart, drums, sacks, hanging cloth, the unclaimed
  parcels' bay with its rack and Zeelich crates, wall globes.
- Like the plan: pass, about 80 %. S5's long hall: the street door in the west wall, the belt along the north wall, the
  clerk's desk in the north-east, the way down (S5's "downstairs door") in the north wall, the store behind its cage in
  the south-west (wave 7's back store and its lift key), the raised bay in the south-east. Left out: S5's two narrow
  elevator bays (one goods lift does their job).
- Ways in and out: pass. The street door (out and back in), the goods lift down to the sorting floor and back up; the
  back store's door keeps its place for wave 7. Near rims low; far walls with plinth, string course and cap.

Twelve years later: the claim is a council desk now. Parcels come up from Zeelich by the goods lift ("GOODS LIFT /
DOWNSTAIRS · SORTING", "INSPECTED / CITADEL WORKS"), Osk tags the ones he holds ("HELD / CLAIM HALL"), and what nobody
fetched waits on the bay under "UNCLAIMED PARCELS".

Story pieces kept (read through BAGGAGE_PLAN, unchanged code): Osk's stops (roomlife.js: the desk spot, the belt, the
crates), wave 7's back store (story/wave7.js, wave7world.js: the cage, the back door, the lever, the lift key), the
'bug-back' door's spawn.

## bagdown: the baggage claim downstairs (LBA2 scene 6)

New room (today there is none: S6's floor was the claim's sunken back half).

| | ours before | ours now | LBA2 S6 (wall to wall) |
|---|---|---|---|
| box | (part of the claim) | 47.9 x 52.1 m | 50.4 x 55.6 m |
| per side | | 95 %, 94 % | |

- Size: pass. S6's plan at 0.95: 47.9 x 52.1 m of floor, 7 m high; deck A 3.0 m up, deck B 1.5 m up.
- Not empty: pass. Four stopped belts with parcels, free-standing racks in aisles, wall racks, pallets of parcels,
  sorting tables with a parcel scale, the chute and its bin, the sorting hopper and cart, four old lift cages chained
  "OUT OF USE", two ladders, Zeelich crates, box stacks, sacks, wall globes. A crate pile gives like LBA2's.
- Like the plan: pass, about 80 %. S6's three parts: the west hall (low), the high decks in the middle (A and B, by
  their stairs), the east hall with the parapet and its door; the lift alcove in the north-east (S6's way up to S5);
  the sealed door in the west wall where S6's passage went on.
- Ways in and out: pass. The goods lift up to the claim and back down. The west passage is sealed. Every part walked
  by the test, both decks by their stairs.

Twelve years later: the sorting floor still runs, by hand: the belts stopped, the old lift cages chained, parcels sorted
on tables and pallets. The west passage is bricked up with the council's plate ("SEALED BY THE COUNCIL / NO WAY
THROUGH / CITADEL WORKS"), as in the sewers.
## Fixes after review 3 (17.12)

Pictures before | after (RTX 4060, Chromium, High, 1920x1080, play camera): `captures/rooms-161/fixes-1712e/`
sewer-1..5, bagdown-1, bagdown-2.

- sewer, cables: the gate chain ran off the picture. It now goes from the winch to a timber pile in the water (iron
  cap, sheave) and on to a pulley block over the gate arch, sagging between them. The work raft's rope went to
  nothing. It is now tied to an iron ring on the north walkway face and to a bollard on the raft. The wheel to culvert
  chain (sewers231.js) was already anchored at both ends.
- sewer, walls: the far north and west walls have a coping course on corbels along their top. Behind them is a dark
  blue wash (blue at the wall top, darker higher up) instead of black. Past the hall's open corner it fades to
  black, so there is no hard edge.
- sewer, walkway edges: the small black spiked caps are gone. They are replaced by iron bollards (base plate, rust
  band, cap) about every 3.9 m along the walkway edges, kept clear of stairs, gangways and the gate. The blue lamp
  posts stay.
- sewer, water (new room only): darker and greener (deep #1f4a42, shallow #4e7c68), less glint and glow. On the
  water float three planks, a bottle, a cork float and six small weed rafts. The material is the hall's own, so
  `?rooms161=old` and the old sewers are unchanged.
- bagdown: the bare end the review shows is the south-west end of the east hall. The far west hall was already
  furnished. It now has a sorting table, a parcel cart with parcels, a crate stack, a single crate and a pallet.
  Clear floor left for people or finds: px 34 to 37 x py 44 to 49, and px 41 to 46 x py 47 to 51.
- Cords: no other cord, cable or wire in rooms161j.js ends in nothing.
