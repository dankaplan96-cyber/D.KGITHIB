# ROOMS-161d: the next batch of LBA2's rooms at their size (ORDER-161 step 4)

Built in `src/game/rooms161d.js` (one builder per room), from REF-160's plans (`captures/ref-160/plan_N.png`, a grid
square 0.87 m, Twinsen 2.1 m). Each follows its plan's structure (where the doors are, the raised blocks, the steps,
the alcoves), about 80 % like it; every change from the plan has a twelve-years reason below. Own geometry only, each
room's own kit (props.js and roomdress.js pieces, the rooms' own materials).

`?rooms161=old` (ORDER-161's one switch) gives every room here back exactly as it was.

Hooks in shared files (one line each where possible): each room's own builder hands over to rooms161d.js
(`nbrhouse.js`), `roomlife.js` reads the new plans (NBRHOUSE161) so the rooms' people follow.

Pictures: RTX 4060 (renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`), High,
1920x1080, a new game (`?nocine`), the page served from this worktree. Per room in `captures/rooms-161/<room>/`:
`01-before-after.jpg` (the same spot, the play camera, before and after), `02-overview.jpg` (the camera pulled back, and
the play camera just in by the door), `03-play.jpg` (three more play-camera spots); the LBA2 plan beside each.

Tests: `tests/module-parse.mjs` and `tests/rooms161d.mjs` (short: each room in by its door, its size, walked around,
its person or puzzle answers, every door out and back in, old saves made in the old room load on the floor, then
`?rooms161=old` gives the old room). `ROOMS=a,b` runs only those rooms.

## nbrhouse: the neighbour's house (LBA2 scene 9), Hedda's

| | ours before | ours now | LBA2 S9 (wall to wall) |
|---|---|---|---|
| floor | 9.0 x 10.25 m | 11.3 x 13.0 m | 11.3 x 13.0 m |

- Size: pass. 11.3 x 13.0 m, 3.4 m high; Twinsen stands at about 60 % of the wall.
- Not empty: pass. The bed with its nightstand, lamp, portrait, rug and blanket chest; the wardrobe; the writing desk
  with its lamp, papers, books and chair, the islands' map over it; the sideboard with jars under the window; the
  kitchen dresser with plates; the kitchen (stove, kettle, pot, basin and tap, crocks, a basket of vegetables, a sack);
  three bookcases, the reading armchair and floor lamp; the plan chest of paper rolls and a basket of rolls; the
  radiator; the sitting corner (rug, side table with her sewing, armchair, chair); the table with four places, candle,
  vase and lamp on a rug; the chest, basket and stool by the south wall; the settle with cushions; the coat stand; two
  plants; four wall lamps; a striped cloth.
- Like the plan: pass. S9's raised corner in the north-west is the bed (plan x 0.9-3.5, z 1.7-4.4) with the dark block
  beside it the wardrobe; S9's desk and Map on the north wall (plan x 5.2-7.8); the shelf east of it (plan x 7.8-9.5)
  the sideboard; S9's block by the east wall (plan z 3.5-5.2) the kitchen; the dark band on the west wall (plan z
  5.2-8.7) the bookcases with the reading spot before them (its "library"); the paper rolls south of them (plan z
  7.8-10.4); the table and its chair in the south-east of the middle (plan x 7-9.5, z 7.8-11.3); the block before the
  south wall (plan x 3.5-5.2) the chest; the band along the east wall's south end the settle; the door in the east
  wall (plan z 6.5-8.5, where S9's start square is). Changed: the sitting corner in the south-west is new floor in S9.
- Ways in and out: pass. One door, east (S9's "to S49"): out to the lane by the 'nbr' house's door and back, both walked
  in the test (the door opens once the prologue is done, as before). Near walls are low rims: he is never hidden.
- Twelve years later: the neighbour's house is Hedda's. Her kitchen has the stove and the kettle Zoé asks about in
  chapter 1, and the basin and its tap (the island's water trouble); the project's heat came as a radiator under the
  window; the islands' map over the desk keeps S9's map.
- Kept: Hedda (roomlife: her stove, her tap, a table chair, the desk chair; her spot at the stove), the door outside.
