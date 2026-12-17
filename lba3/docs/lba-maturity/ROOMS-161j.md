# ROOMS-161j: Citadel's sewers hall and the baggage claim at LBA2's size (ORDER-161 step 4)

Built in `src/game/rooms161j.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure about 80 %; every change from the plan has a
twelve-years reason below. Own geometry only, each room's own kit (the sewers' stone, globe lamps, railings, gargoyles
and lifts from `sewers.js`; props.js pieces).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (a line or two each): `sewers.js` buildHall (with the switch on, hands its kit to
`buildSewer161`); `sewers231.js` buildHall231 (its six placement constants can come from `ctx.L`; the old hall passes
none, so it is unchanged).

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
