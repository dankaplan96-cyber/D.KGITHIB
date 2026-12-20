# DESERT-1812 D5: the ferry harbour and the breakwater

Status, 19.12 (night): **in the game, on by default**. `?desert1812=old` gives the island as it was before D5 (the same switch as D0–D4).

The owner, 18.12: Desert Island's positions should be LBA2's within 1–2 m, with our own models (the approved kit, `assets/poly/desert1812kit.json`, `docs/lba-maturity/DESERT-1812-KIT.md`). D5 rebuilds the harbour on the original's layout. The ferry no longer lands on a wooden pier over open sea. It lands on the original's inner quay, the basin's west arm.

All positions below are desert-local metres in our frame (`desert1812/harbour.js`). The original's numbers were read from the study outside the repo, and only our derived spots are kept.

## What stands there now

| what | where | note |
|---|---|---|
| West arm, the inner quay | x(z) = −81.0 − 0.0638 (z + 66), z −67.5 … −30.6, 3 m wide, top 2.3 m | Calm dressed stone with straight light copings along both edges (`desertd5.js`). One collider he walks on. Its faces go down 1.6 m under the sea. |
| Ramp up the arm | the west face, z −50.5 → −38.5, 0.45 → 2.25 m, level to z −36.6 | Sand, the original's. It comes up from the apron (x −98 … −86, about 0.4 m). |
| Landing (`R.dock`, `DESERT_DOCK`) | (−82.4, −52.0), facing north up the quay | On the quay. The PORT LUDO board and the rope coil are beside it. |
| Ferry stop and its FERRY board | the stop (−81.0, −67.3), at the arm's root; the board (−83.7, −68.9), facing east | The one way from town and the plaza comes onto the arm here, along the north quay at the mask's foot. The board stands just past the north quay's west end, on the sand below it, and faces down the north quay toward him. |
| Moored ferry | (−78.4, −51.0), along the arm's east face, bow to the harbour's mouth | About 4.8 m west of the original's ferry actor, so he can board from the quay. The water along the face is 1.4 m deep. |
| Breakwater | the kit's corner, five runs and end, along the original's crest (z −18 … −15.6, x −119 … −84), the leg north to z −23.8 | Laid at the sea's level. The bed under it is held at 2.35 m so nothing pokes through. A sand ramp runs from its root down to the beach. |
| Green lighthouse | (−117.7, −31.6) on the end's pad | The keeper's card is on its shaft beside the door, and the `lighthouse` read is at the door. |
| Red lighthouse | (−83.25, −31.9) on the arm's south tip | |
| Boat, crane, pallet, crates | boat (−67.85, −61.2) in the basin; crane (−69.1, −72.75); pallet (−68.8, −66.9); three crates round (−70, −77) | The ground under the boat is held under the water. |
| Four cones | in the water off the beach, (−70.5 … −83.8, −21.3 … −17.3) | Pushed clear of the breakwater's rubble where they would stand in it (by under 1.5 m). |
| Esmer shuttle | (−47.8, −76.9) on the plaza | Landed, 7.6 m across. |

## Cut

- The wooden pier: its deck, piles, rails and rope, and its colliders. The beach slope to its deck and its landward floor go with it (`desert.js` heightFn, under D5).
- The lantern post at the pier's head, (−89.0, 7.4) (`desert1812/kesh.js`).
- The DESERT-POLISH-3 lighthouse tower at (−119.5, −25.5). It stood 6 m from the green lighthouse on the leg's line.
- The two domed figures at the harbour (`desertold.js`, `HARBOUR_FIGURES`).

## The story

- **The gaze quest (DES-1, `story/depth.js`)**: Brosk's grandfather's "stone people" are the two lighthouses now. Their eyes are painted on each white shaft, on an eight-sided ring that fits the kit's shaft. Both still look at the drift at (−95, −45.6). The lines have lighthouse versions, in English and Hebrew: `dx_fig_look0_lh`, `dx_fig_look1_lh`, `dx_fig_both_lh`, `dx_hatch_after_lh`, `dx_j_gaze_fig_lh`.
- **The ferry** (`travel.js`): the stop is at the arm's root. The board reads FROM THE QUAY, and its collider turns with it. The landing's name is `tr_desert_quay` ("Desert Island: the quay"). The map names the stop `mp_quay` ("Ferry quay"), beside its blue travel diamond on the map and the minimap.
- **The way home (the owner, v245, chapter 4)**: the owner could not find how to get back to Citadel. In the first D5 draft the board stood half way down the arm, side-on to anyone coming from town. Now:
  - the ferry is moored by the landing whenever the line runs (`R.ferry`; chapter 5 hides it once the Project has taken it, as before);
  - the board stands where the way from town arrives, facing it. The play camera shows it, face on, from the north quay's ramp top (28 m) and along the quay (19 m), with nothing in front of it;
  - the map's label sits on the stop.
- **The shut line (chapter 5)**: the stop offers no menu and no ferry is moored. One line for the shut stop, `tr_ferry_closed_desert`, is listed for the cloud. It is not written, and no code reads it yet (dialogue-check fails on a key named in code with no text). Once it exists, `story/islands.js` can offer it at the stop when `destinations()` is empty, as `portGrounded` does at Citadel's port. Until then the stop says nothing, as before.
- **Doran, the rope, chapter 4's rope**: these follow `R.dock` and `R.rope` onto the quay.
- **Hesk's glider (chapter 10)**: it lands on the apron at `NET_ARRIVE_D5` (−89.5, −52.5). Its wing is clear of the drift.
- **Old saves**: a save on the old pier's deck (over the sea now) loads on the landing. A save inside a harbour piece loads at the nearest open spot beside it (`d5SaneSpot`).

## Tests

`tests/desert1812d5.mjs` checks the spots. By the keys, it walks from Kesh's fountain to the ferry's stop and checks the board is in the play camera's view, face on and unblocked. It takes the ferry to Citadel from the stop in chapter 4, walks down the arm to the landing and walks the breakwater. It takes the ferry from Citadel, checks chapter 5's shut stop, loads the old saves and checks the old switch. `tests/desert1812d0.mjs` holds the rest of the island where it was: D5's places are `D5ZONES`, and its keys are `D5KEYS`.

## Pictures

`captures/desert-1812/d5/`, before and after (GPU High 1920x1080, `tools/desert1812d5_shots.mjs`). The comparison sheet with the original stays outside the repo.
