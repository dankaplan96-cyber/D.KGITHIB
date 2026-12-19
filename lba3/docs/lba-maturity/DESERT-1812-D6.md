# DESERT-1812 D6: Temple Park

D6 of `docs/lba-maturity/DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d6`. Everything is behind `?desert1812=old`, which still gives the park as it was (`tests/desert1812d0.mjs`, `tests/desert1812d6.mjs` step 6). The approved Temple of Bù entrance (axis x 53.5, stair foot z −83.8) is not moved or changed.

Data: `src/game/desert1812/park.js`. Builder: `src/game/desert1812/parkd6.js`, which `desert.js` calls after the temple's clearing (`buildDesert1812`), so the clearing does not take the new pieces. The kit is the DESERT-1812 kit (`balRun`, `balCorner`, `balPost`, `billboard`, `deadRedTree`). Positions are the original's, from the LBA2 study's `objects.csv` in our frame. The shapes and palette are our own.

## What moved, and its error against the original

| thing | original (ours frame) | placed | error | note |
|---|---|---|---:|---|
| kiosk (body 92) | (47.98, −42.76) | (47.98, −42.76) | 0.00 m | was (49.0, −50.2): 7.5 m south. Window still faces +x; the queue's posts follow it (`PARK_QUEUE`) |
| TEMPLE PARK billboard (93) | (53.29, −43.58) | (53.29, −43.58) | 0.00 m | new; the kit's board faces the way (west), lettered TEMPLE PARK over the temple's front, a faded TOURS line, a sun-eaten corner |
| well (75) | (49.65, −67.53) | (49.65, −67.53) | 0.00 m | was (52.4, −66.6): 2.9 m west. Its read, open spot, door S127 → `bu_well`, the rope's way back (`bu161-well`) and Odo's bed (`park170.js BED`) follow `PARK_WELL` |
| balustrade (78), 25 kept spots | the list in `park.js BAL_RUNS` | on the spot | 0.00 m each | each run set on the lower ground beside it (the terrace wall takes the step, 0.14–0.70 m) |
| the well square's white rails (84) | centre (45.65, −61.49) | hinge (44.5, −61.45) | 1.15 m | shut in the original; standing open now, the leaf back along the west wall: the square's way in |
| red-leaf tree (83) | (49.40, −64.99) | (48.75, −64.60) | 0.76 m | the kit's dead red tree ×1.2, in leaf (red tufts on its twig tips); moved off the rope's landing spot |
| green palm (11/12) | (49.45, −74.40) | (48.60, −74.60) | 0.87 m | west, so its trunk does not stand across the stair's west end from the gate camera |
| stall (82, 85–90) | (60.2, −75.2) | (60.0, −75.2) | 0.20 m | our lean-to, back wall on the east, open to the park, a plank counter |

The grass beds follow the original's top view: by the gate (west), the middle (east of the way), round the palm, before the stall. The fourth, larger bed with the two dry palms now lies under the temple's forecourt. The park's floor inside its walls is trodden brown earth, as in the original; the well's square is sand.

## What was cut

- Balustrade 216 (on the forecourt), 225 (through the east obelisk), 226 (on the forecourt) and 227 (in the east pylon): the temple's approved stone is there.
- 232 and 233, the cross fence at z −71 on the gate–well–door axis (the order). So the well's square is open toward the temple, and the gate looks straight up to the stair.
- The corral, which stood in for the park until now: its post-and-rail fences, its gate, the water tank on posts (it hid the temple's west side from the gate), the lean-to and the barrels, sacks and crates on the axis (D3 already cut the goods and the second trough). One trough stays, moved out of the gate's fence line to (47.6, −52.1), because the troughs are the lance's only water in the desert (`story/kit2.js waterNear`); the third was the well's stand-in.
- Not built: the two dry palms (on the forecourt now), the teal lattice panels by the gate (our low walls stand on those spots), the striped bin (265) and other loose props. Calm and no clutter.

## Ground

Our ground inside the park is within 0.17 m of the original's on average. The points over 0.5 m lie only on the terrace-wall lines and at the forecourt's edge, where the balustrade's wall takes the step. No park ground was changed; the forecourt stays level as placed. The billboard's spot stands 0.5–1.0 m high on the research post's keep relief; D3 moves the post, which fixes that. Until then the billboard stands at its lower post's ground.

## Hooks

- The kiosk: `R.dp2.kiosk`, `R.dp3.kiosk` and the read `kiosk3` (now at (49.23, −42.76)), its queue (relative to the kiosk now), and its lines for each Kesh phase (unchanged).
- The well: `R.dp3.well`, `setWellOpen`, `wellDoor` → `bu_well` (story/bu70.js), the read 'well' (the rope ladder in chapter 4), and the exit `bu161-well` landing on the square's sand.
- Odo's bed (`park170.js BED`) moves with the well, and 0.6 m east of where the well alone would put it, clear of the square's south post. Odo's outdoor spot (60.9, −81.4) is left empty.
- `R.troughs`: one now.
- `placeClear` keeps rocks and shrubs out of the park and the kiosk's patch (`parkClearD6`). `splatFn` paints the park's floor (`parkSplatD6`).
- Old saves: a save standing inside a balustrade, the rails, the tree or the stall is moved to the nearest free ground (`R.saneSpot`). Saves on the old well's spot and the old kiosk's spot are open ground now and load where they stood.

## Twelve years later

The park is kept but not cared for. The beds are sun-dried at the edges and worn into the trodden earth, sand drifts along the walls' feet, and the billboard is bleached with a corner eaten away. The square's gate stands open on its hinge. Odo keeps the one bed by the well.

## Tests

- New: `tests/desert1812d6.mjs`, which checks:
  - the pieces on the original's spots;
  - a walk by the keys from the kiosk through the gate, up past the well's square, up the stair to the door, and back;
  - into the square by its open rails, the well's rope-ladder read, down to `bu_well` and back up clear;
  - rays from the gate's play camera to the stair's treads (99 of 99 unblocked);
  - old saves on the old well and kiosk spots and inside a balustrade;
  - `?desert1812=old`.
- `tests/desert-polish3.mjs` now expects the kiosk and well on D6's spots and walks into the square by its open rails (the old values with `QUERY=&desert1812=old`).
- Verdicts are in the commit's note in `tools/testlab/WORLD_ART_REQUESTS.md`.

## Pictures

- In the game, `captures/desert-1812/d6/`, RTX 4060, High, 1920×1080, fresh profile, JPG q85: `before-*.jpg` (d2's park) and `after-*.jpg`. Views: kiosk, gate, well, stair (looking back), top.
- The original's views and the comparison sheet are outside the repo: `setup/lba2study/desert/review/d6/` (`orig-*.png`, `d6-compare.jpg`).
