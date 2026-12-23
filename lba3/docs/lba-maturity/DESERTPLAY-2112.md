# DESERTPLAY-2112: chapter 4's route on Desert Island, seen from the play camera

Status, 22.12: two faults fixed, on by default (`local/desertplay-2112`). `?desertplay2112=old` brings both back. `=old-hall` and `=old-pipe` bring back one each. The code is in `src/game/desertplay2112.js`. Registry row 409.

**Evidence.** Automated runtime only: SwiftShader, headless, 960×540 play-camera shots. The hero was placed at each stop (save `base-07-dig`, chapter 4 late) and shot from the follow camera at 0°, 90° and 180°, then the overlap sweep `tests/lib/sweep.js` was run over the whole island (0.25 m). It was not played by hand.

The walk was made on a local merge with FERRYQUAY-2112 (`66224cca1`) and DESERTWALK-2112 (`3467048f5`), so it shows the island as the owner will see it. The fixes are on `d62b8f3ea` without them. Positions are desert-local metres.

## Fixed

| Stop | Fault | Cause | Fix | Picture |
|---|---|---|---|---|
| Tali's court, the pupils' dormitory (D4 `HALL`, −14.2, 21.2) | Seen from the yard, the dune's sand on the south-east side stood up to 0.36 m over the stone course round the hall's foot. A rock-painted strip of ground ran up over the course. | `desertold.js` sets the sill from the sand at the door only. The ground on the dune's side was 0.25–0.36 m higher. | `hallGround` is the last step of `desert.js` `heightFn`. Around the hall (not in front of its door, where the sill is read), the ground stays under the course's underside (sill −0.35). It rises from there at 0.8 a metre, up to 2.5 m out. The hall, its sill (4.958) and its door step (0.36 m) are as before. No slope steeper than before (49° at most within 3 m, the same with the switch off). | `captures/desertplay-2112/hall-stack.jpg` |
| Oasis, the wind-pump's pipe (`PUMP` −54, 40 → `PIPE_J` → `PIPE_OUT`) | 14 m of iron tube from the tank's side to the pond, up to 2.5 m over the sand, held by nothing. | `desert.js` draws the tube with no support. | Two timber trestles in the tank's dark wood: two splayed legs, a cross bar and a saddle, where the pipe is 1.2 m or more over the sand, 3 m apart at least. Both stay 1.8 m or more from the joint he pushes home. Each leg has a thin, see-through, unstandable collider (r 0.12). He walks under the pipe between them and on to the joint. | `captures/desertplay-2112/pipe-stack.jpg` |

`desert.js` changed by three lines: one import, the tube's points named so the trestles share them, the trestles' call, and `heightFn`'s return. Both fixes need the pump block's `col`/`H`/`PB` and the ground function, which only `desert.js` has. Unavoidable, so the hunks were kept as small as possible.

## Looked at, left (with whom)

| Stop | What | Judgement | Owner |
|---|---|---|---|
| Ferry landing, harbour quay | The deckhand (elephant) stands at the landing. The crane cab has a flat black block. The quay ring's paving lies on the terrain (z-fight scan hits, with polygon offset). | Not new. The ring and the board are DESERTOWN's, finished. The deckhand belongs to the crossing. | FERRYTICKET (deckhand), DESERTOWN (quay) |
| Breakwater bend by the green lighthouse | Flagstone segments overlap or show seams at the bend. | Minor. | BREAKWATER-2012 / FINISH (the cloud) |
| Kesh arch, the quay street | The street's paving ends short of the arch. The arch kerb. | In progress. | DESERTLEFT (local) |
| Port Ludo | The pétanque lane is a flat brown rectangle. | By design (a lane). | — |
| Kesh square, the fountain | A dark iron plate (0.69 × 0.55 m) at the rim (−48.2, −27.4). | Small. Left. | — |
| Café | A red and black object on the roof's back corner. | Not identified from the play camera. Small. | — |
| Lane north of the square (−52, −11.5) | A grey rock-painted patch by the wall. | Terrain paint. Minor. | — |
| Kesh houses | Brick-tile roofs. | Calm enough from the play camera. | — |
| School of Magic | The tubs have flat dark-green water tops. The sweep's "buried" hit at the doorway (2.8, 0.4) is the threshold slab meeting the sand. | Not visible as a fault in the shots. | — |
| Oasis | The mud ring. | In progress. | DESERTLEFT |
| Crater, cemetery, the flight | Kerbs and flight. | Fixed by DESERTWALK. Nothing new seen. | — |
| Tali's court | A large flat grey boulder (P83). Olive "critter" props scattered over the island. | By design. | — |
| Hacienda | Swirl texture on the walls. The well base. | The well is DESERTLEFT's. The texture is calm from the play camera. | DESERTLEFT (well) |
| Bald Mountain | Sand-drift ellipses on the concrete. Flat dark pit walls. | X lid fixed by DESERTWALK. Drifts by design. | — |
| Temple Park | Small gate leaves on the balustrade. The sweep's "buried" hit at (49.8, −70.6), 6 cm. | Minor. | — |
| The dig | A tan boulder (x 57.4–59.2, z 23.7–25.5) against the bottom shoring by the warm crack (sweep rockCut at 58.8, 24.9). The rim rope. | Dig and spells area. | DIGGATE, SPELLS-UNIQUE (the cloud) |
| Wave-8 ledge (12–16, 37.9) | Sweep rockCut/rockIn, 13–16 cm. | Rock kit pieces meeting. Not seen as a fault in shots. | — |
| Outer coast (118.8, −121.1), (−113.4, −97.6) | Sweep "buried" hits. | Shots show rocks in sand on the cliffs, by design. | — |
| Harbour water (−68, −63), (−78, −51) | Sweep "floats". | The moored boats on the water. | — |

## Tests

All automated runtime, headless, on this branch, one at a time:

- `tests/desertplay2112.mjs` 7/7. It checks the hall's ground rings, sill, step and walk; the trestles' feet, saddles and joint distance; the walks under the pipe and to the joint; and the old switch.
- desert1812d4 15/15, desert1812d5 16/16, desert-polish1-break 16/16, chapter4 61/61, module-parse PASS (795 files).
- feedback-guard `CHAPTERS=4` 12/12 (TROUGH N/A).

## Pictures

`lba3/captures/desertplay-2112/`: `hall-stack.jpg` and `pipe-stack.jpg`, before (`?desertplay2112=old`) on top and after below, 1280×720 each, JPG q85.
