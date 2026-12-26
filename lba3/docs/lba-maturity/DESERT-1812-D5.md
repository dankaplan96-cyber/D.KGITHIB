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

## HARBOURFLAT-2012: level ground and level paving (20.12)

The owner, 20.12: "level the ground in the harbour and around it", then "wherever there is paving it should be level". On by default; `?harbourflat=old` gives back the ground and the breakwater as they were. `src/game/desertflat.js` holds it all. `desert.js` heightFn calls `hfGround` last, after every other rule. `desertd5.js` lays the breakwater's slabs.

**What changed**

- **Paving is level, or one straight ramp.** Each paved area has one design height or one plane. Its edges blend into the sand round it. Two ramps meet bilinearly in one corner only (quay-west), and their ends lie on the ground grid's 1 m lines, so no cell folds. Nothing stands in a new place: no piece, door, stop or board moved.
- **The sand in the harbour is level too.** The apron round the arm's ramp sits at 0.5 m, the north beach at 1.3 m, and the board's corner at 1.3 m. The arm's sand ramp is now one straight slope from the apron. Sand away from the harbour keeps its dunes.
- **The quay street (D2)** is four straight pieces along its line: level at 2.6 m, down to 0.75 m by the café, level, and up to 1.9 m at the town's edge.
- **The breakwater.** Each collider he walks on has a flat stone slab drawn on it, the collider's own size and top: 2.64 m, and 2.88 m on the end's pad. The slabs are large calm flags of the arm's stone. A slab's free edges sit 5 cm in from its collider's, where physics stands him. The kit's body (crest and flanks) is kept under the slabs and under the 2.35 m bed. Each loose rock round it is sunk whole, its shape kept, until it is under the beach or the shallows he wades (to 0.75 m deep). What he sees is what he walks on. The rocks out in deeper water keep their shapes.
- **The pallet on the rim** (−68.8, −66.9) stands on the paved rim at 2.3 m now, within his reach. Its load is 0.18–0.36 m under its collider's top, so nobody stands on it. He walks round it.
- **The boat's hollow** stays inside the basin's wall. The rim walk behind the wall is paved.

**Paved areas, before → after** (Automated runtime: `tests/harbourflat2012.mjs`, the drawn terrain on a 0.5 m grid, 1 m in from the edges. Level areas give the spread; ramps give the worst residual from their best plane; all values in m.)

| area | design | before | after |
|---|---|---|---|
| town (Kesh's paved block, x −64.5 … −39, z −46 … −15) | level 1.85 | spread 2.48 | 0 |
| yard (the crane's quay) | level 1.3 | 0.15 | 0 |
| yard-edge (yard to plaza) | ramp 1.3 → 0.3 | 0.48 | plane 0 |
| plaza (the harbour plaza) | level 0.3 | 0.77 | 0 |
| rim-east (the basin's east rim) | level 2.3 | 0.71 | 0 |
| rim-south (the basin's south rim) | level 2.3 | 1.16 | 0 |
| town-step (rim to town) | ramp 2.3 → 1.85 | 0.68 | plane 0 |
| quay-north (to the stop) | level 2.3 | 0.90 | 0 |
| yard-rise (yard to quay-north) | ramp 1.3 → 2.3 | 0.31 | plane 0 |
| rim-walk (the basin's north rim) | level 2.3 | 1.98 | 0 |
| north-bank (the plaza stair's bank) | revetment and ramp | plane 0.98 | 0 per part |
| street (D2, the quay street) | four straight pieces | plane 0.56 | ≤ 0.001 per piece |
| sand: apron / apron-west / north-beach | level 0.5 / 0.5 / 1.3 | 2.39 / 1.66 / 0.86 | 0.001 / 0 / 0 |
| sand: quay-west (to the board) | two ramps meeting | on its design ±0.03 | |

The test also finds every drawn paved patch on the island (where the paving is over half), with its spread and best-plane residual:
- the harbour (composite: plaza, rims, banks);
- Kesh: 3.27 / 1.82 → 0.08 / 0.08, its edge blends included;
- the post: 0 → 0;
- the quay street with its banks.

**Not done, handed on.** The paved path at (−1.4, −10.1), by the cemetery, has spread 0.65 and plane residual 0.51, unchanged. It is in the crater agent's area (the W10 worktree), so it was left to them.

**Steep banks kept.** These banks are steep but not paved, and each was already a bank before:
- the yard's west edge at the hill's foot;
- the town's east edge at the rock's foot (x −38), where the old paving climbed the hill;
- the basin's inner quay edges;
- the street's north cut bank (z 5–7);
- the south-west rim corner at the channel.

**Tests** (Automated runtime, SwiftShader; nobody played it, no visual judgement from the test):
- `tests/harbourflat2012.mjs` checks:
  - every area level or straight, and on its design;
  - the breakwater's drawn top on its colliders within 3 cm at every point 0.3 m inside them;
  - the stop and the board, and the walk by the keys from Kesh's fountain to the stop with the ferry's menu offered;
  - the walk by the keys up the breakwater, ending on its top at 2.64 m;
  - `?harbourflat=old` back.
- `feet-on-surface ONLY=desert` passes. Nothing on the breakwater is reported now; before this task it reported 7 floats and 2 sinks there. The 3 class B rows left (the bazaar's two awnings, a rock at (99.995, −22.34)) are elsewhere and older.
- `desert1812d5`, `desert1812d2`, `desert-polish3`, `residents`, `chapter4` and `CHAPTERS=4 feedback-guard` pass.
- `desert1812d5` change: its walk from town now ends at the ramp's top, (−68.5, −68.7). On the levelled bank, its old last point (−66, −68.7) is half way up the ramp. From that point, at one heading, the crane's jib stood in front of the board. From the top, the board is in view and nothing blocks it.

**Pictures**, by the game's renderer (headed Chromium, this machine's GPU, High, 1440x810): `captures/harbourflat-2012/before-*.jpg` and `after-*.jpg`, made by `tools/harbourflat2012_shots.mjs`. The views:
- the harbour from above;
- along the north rim;
- the strip by the arm;
- on the breakwater;
- Kesh's square;
- the plaza;
- the quay street.

## BREAKWATER-2012: the breakwater's paving (20.12)

The owner approved HARBOURFLAT except the breakwater: its slabs read as bricks. He then said it may stay flat ("but not the way you did"), and asked to keep it simple: a different paving, same slabs. On by default; `?breakwater2012=old` gives HARBOURFLAT's flagstones. `src/game/breakwater2012.js` holds it; `desertd5.js` put uses it.

**What changed**
- **The slabs stay.** Same boxes on the same colliders (`desertflat.js` hfSlabs, 2.64 m, the pad 2.88 m), so his feet stay right. Their edges are now square, so no line shows where two slabs of a run meet.
- **The paving.** One canvas texture, 512 px for the slabs' 6 m repeat (85 px a metre): large irregular stones of an old harbour mole, about 0.6 to 1.3 m across, set close in a sandy joint. The stones are cells of a wrapped Voronoi diagram with jittered, rounded edges, so no joint runs straight and there is no grid. Eight close tones, a soft worn middle, a few fine cracks, low-contrast weathering. A run's slabs join seamlessly; the corner's and the end's slabs, turned, meet the runs along a joint.
- **The rubble.** The kit's crest pieces (as hfCrest leaves them under the slabs) take the island's calm cliff texture over their baked colours, world box UVs at 4.5 m, their colours divided by the texture's mean so the tone stays. One material for the rubble, one for the paving: two draws at most, folded into the texture arrays by the draw batches.

**Tests** (Automated runtime, headless Chromium; nobody played it):
- `tests/breakwater2012.mjs`: the slabs drawn in the paving, none in `stone`, the rubble in `bwRock`; the paving's longest straight joint run under a third of the tile; the drawn top within 3 cm of the colliders at every point 0.3 m inside them; by the keys from the beach along the crest, round the corner to the green lighthouse's door (its read offered) and back, on the top all the way; `?breakwater2012=old` gives the flagstones.
- Rerun: `harbourflat2012`, `desert1812d5`.

**Pictures**, by the game's renderer (headed Chromium, this machine's RTX 4060, High, 1920x1080), `tools/breakwater2012_shots.mjs`: `captures/breakwater-2012/before-quay.jpg` (`?breakwater2012=old`) and `after-quay.jpg` from one fixed camera on the arm, `stack-quay.jpg` (old over new), and `after-crest.jpg` with Twinsen on the crest.

The sides: BWROCK-2012 (`docs/lba-maturity/BWROCK-2012.md`) lays a rock revetment over the sand slopes; `?bwrock2012=old` gives the sand.
