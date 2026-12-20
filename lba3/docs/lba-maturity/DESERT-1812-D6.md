# DESERT-1812 D6: Temple Park

D6 of `docs/lba-maturity/DESERT-1812-AUDIT.md` section 8, on `local/desert-1812-d6`. Everything is behind `?desert1812=old`, which still gives the park as it was (`tests/desert1812d0.mjs`, `tests/desert1812d6.mjs` step 6). The temple's outside door moved to LBA2's spot by the owner's decision of 19.12 ("move to the original spot"); see the next section.

Data: `src/game/desert1812/park.js`. Builder: `src/game/desert1812/parkd6.js`, which `desert.js` calls after the temple's clearing (`buildDesert1812`), so the clearing does not take the new pieces. The kit is the DESERT-1812 kit (`balRun`, `balCorner`, `balPost`, `billboard`, `deadRedTree`). Positions are the original's, from the LBA2 study's `objects.csv` in our frame. The shapes and palette are our own.

## The temple's door, at LBA2's spot (the owner, 19.12)

The door audit decoded LBA2's park door: the Temple of Bù's outside door stands at (49.7, −83.9), at the stair's foot, on the well's line (the well is at x 49.65). You come out at (47.99, −80.14), at ground level. Ours, approved on 18.12, was a portal on the terrace at the top of the stair, on the gate's axis, (53.5, −93.4): 10 m away.

- **The front moved 3.8 m west** (`desert1812plan.js SITE` x 53.5 → 49.7, z unchanged). The hero piece, its forecourt, obelisks, frieze, board, Odo's lamp and his outdoor spot all keep their places on it. The well, the low door and the line from the park's gate area now stand on one line at x ≈ 49.7. The clearing box widened 4 m west with it.
- **The low door under the stair** (`desert1812.js` section 3, `FOOTDOOR`): the stair's middle 3.2 m is a stone block now, and the two flights, 3.4 m wide each, go up either side of it. In the block's face is the door: a dark opening 1.6 m wide and 2.15 m high over a sill, with a pale lintel stone and jamb facings in the portal's stone. Calm concrete-like stone, no new texture. The block's top is level with the terrace.
- **The door's ring** at (49.7, −83.5): 0.24 m before the door's face (−83.74), so he reaches it from the forecourt. That is 0.4 m from LBA2's spot. It is taken from the forecourt's floor only (`y` with STUCK-218's rule), not from the flights or the block's top.
- **The landing** when you come out is LBA2's, (48.0, −80.1) (`DOOR1812.out`, `story/bu70.js exitTo('bu161-park')`).
- **The portal on the terrace** stays as the front's face. Its grille is there for good now (sealed); the low door's own grille stands across it until chapter 4, as the portal's did (`setParkOpen`). The portal's own floor in its reveal (the flags from the wall's face back to the dark) stays keyed to the portal (`PORTAL1812`), not to the door.
- **Odo's broom** leans by the low door's west jamb, on the forecourt.
- **Old saves**: one standing at 18.12's door ring, on the terrace, loads where it stood. One inside the low door's block is put on the flight beside it (or, if it is in the doorway, just before the door). One inside the walls is put on the forecourt or the terrace (`R.saneSpot`).
- **Balustrade 225–227** stand again on the original's spots. With the front 3.8 m west they are clear of its east obelisk and pylon, and run down the forecourt's east side to the rocks as in the original.
- The temple's interior (`temple161*.js`) is not touched; its arrival from the park is another agent's.

## What moved, and its error against the original

| thing | original (ours frame) | placed | error | note |
|---|---|---|---:|---|
| kiosk (body 92) | (47.98, −42.76) | (47.98, −42.76) | 0.00 m | was (49.0, −50.2): 7.5 m south. Window still faces +x; the queue's posts follow it (`PARK_QUEUE`) |
| TEMPLE PARK billboard (93) | (53.29, −43.58) | (53.29, −43.58) | 0.00 m | new; the kit's board faces the way (west), lettered TEMPLE PARK over the temple's front, a faded TOURS line, a sun-eaten corner |
| well (75) | (49.65, −67.53) | (49.65, −67.53) | 0.00 m | was (52.4, −66.6): 2.9 m west. Its read, open spot, door S127 → `bu_well`, the rope's way back (`bu161-well`) and Odo's bed (`park170.js BED`) follow `PARK_WELL` |
| balustrade (78), 28 kept spots | the list in `park.js BAL_RUNS` | on the spot | 0.00 m each | each run set on the lower ground beside it (the terrace wall takes the step, 0.14–0.70 m) |
| the well square's white rails (84) | centre (45.65, −61.49) | hinge (44.5, −61.45) | 1.15 m | shut in the original; standing open now, the leaf back along the west wall: the square's way in |
| red-leaf tree (83) | (49.40, −64.99) | (48.75, −64.60) | 0.76 m | the kit's dead red tree ×1.2, in leaf (red tufts on its twig tips); moved off the rope's landing spot |
| green palm (11/12) | (49.45, −74.40) | (48.60, −74.60) | 0.87 m | west, so its trunk stands off the door's line from the gate camera |
| temple door (LBA2's park door) | (49.7, −83.9) | ring (49.7, −83.5), face −83.74 | 0.40 m | was the portal's ring at (53.5, −93.4); the front moved 3.8 m west |
| temple landing | (47.99, −80.14) | (48.0, −80.1) | 0.04 m | was 1.8 m before the portal, on the terrace |
| stall (82, 85–90) | (60.2, −75.2) | (60.0, −75.2) | 0.20 m | our lean-to, back wall on the east, open to the park, a plank counter |

The grass beds follow the original's top view: by the gate (west), the middle (east of the way), round the palm, before the stall. The fourth, larger bed with the two dry palms now lies under the temple's forecourt. The park's floor inside its walls is trodden brown earth, as in the original; the well's square is sand.

## What was cut

- Balustrade 216, on the temple's forecourt before its west flight.
- 232 and 233, the cross fence at z −71 on the gate–well–door axis (the order). So the well's square is open toward the temple, and the gate looks straight up to the stair.
- The corral, which stood in for the park until now: its post-and-rail fences, its gate, the water tank on posts (it hid the temple's west side from the gate), the lean-to and the barrels, sacks and crates on the axis (D3 already cut the goods and the second trough). One trough stays, moved out of the gate's fence line to (47.6, −52.1), because the troughs are the lance's only water in the desert (`story/kit2.js waterNear`); the third was the well's stand-in.
- Not built: the two dry palms (on the forecourt now), the teal lattice panels by the gate (our low walls stand on those spots), the striped bin (265) and other loose props. Calm and no clutter.

## Ground

Our ground inside the park is within 0.18 m of the original's on average. The points over 0.5 m lie only on the terrace-wall lines and at the forecourt's edge, where the balustrade's wall takes the step. No park ground was changed; the forecourt stays level as placed. On D6's own base the kiosk and billboard spots stood 0.5–1.0 m high on the research post's keep relief. With D3 merged (`local/desert-1812-all`) the post has moved, and these spots are within 0.45 m of the original's: the kiosk 0.05 m against 0.00 m, the billboard 0.23–0.75 m against 0.67–0.79 m.

## Hooks

- The kiosk: `R.dp2.kiosk`, `R.dp3.kiosk` and the read `kiosk3` (now at (49.23, −42.76)), its queue (relative to the kiosk now), and its lines for each Kesh phase (unchanged).
- The well: `R.dp3.well`, `setWellOpen`, `wellDoor` → `bu_well` (story/bu70.js), the read 'well' (the rope ladder in chapter 4), and the exit `bu161-well` landing on the square's sand.
- Odo's bed (`park170.js BED`) moves with the well, and 0.6 m east of where the well alone would put it, clear of the square's south post. Odo's outdoor spot moves with the front, to (57.1, −81.4), and is left empty.
- The temple's door: `R.bu70.park` (the ring), `parkY` (the forecourt's level), `setParkOpen` (the low door's grille), `R.d1812.out` (the landing), `R.d1812.portal`, `R.d1812.sealed`; `temple161plan.js PARK_DOOR` reads `DOOR1812`, so `story/bu70.js` doors() and exitTo follow it.
- `R.troughs`: one now.
- `placeClear` keeps rocks and shrubs out of the park and the kiosk's patch (`parkClearD6`). `splatFn` paints the park's floor (`parkSplatD6`).
- Old saves: a save standing inside a balustrade, the rails, the tree or the stall is moved to the nearest free ground (`R.saneSpot`). Saves on the old well's spot and the old kiosk's spot are open ground now and load where they stood.

## Twelve years later

The park is kept but not cared for. The beds are sun-dried at the edges and worn into the trodden earth, sand drifts along the walls' feet, and the billboard is bleached with a corner eaten away. The square's gate stands open on its hinge. Odo keeps the one bed by the well.

## Tests

- New: `tests/desert1812d6.mjs`, which checks:
  - the pieces on the original's spots;
  - the temple's door within 1 m of LBA2's spot, its landing, the portal sealed;
  - a walk by the keys from the kiosk through the gate, up past the well's square, through the forecourt to the low door, in to the hall and out onto the landing, up the west flight, and back;
  - into the square by its open rails, the well's rope-ladder read, down to `bu_well` and back up clear;
  - rays from the gate's play camera to the low door's opening and the east flight's treads (at least 95 % unblocked). The west flight lies behind the red-leaf tree and the palm on their original spots, on the gate–well–door line, as in the original. It is counted but not required;
  - old saves on the old well and kiosk spots, inside a balustrade, at 18.12's door ring and inside the low door's block;
  - `?desert1812=old`.
- `tests/desert1812t.mjs` follows the door: at the stair's foot, the broom by the low door, the walk up the east flight and in at the low door, out onto LBA2's landing, the low door's grille before chapter 4, and the old saves.
- `tests/desert-polish3.mjs` now expects the kiosk and well on D6's spots and walks into the square by its open rails (the old values with `QUERY=&desert1812=old`).
- Verdicts are in the commit's note in `tools/testlab/WORLD_ART_REQUESTS.md`.

## Pictures

- In the game, `captures/desert-1812/d6/`, RTX 4060, High, 1920×1080, fresh profile, JPG q85: `before-*.jpg` (`local/desert-1812-all` without D6) and `after-*.jpg` (D6 merged with it). Views: kiosk, gate, well, stair (looking back), top, and door (the low door from the forecourt, the play camera). The before set's stair and door views are taken at the same camera spots as the after set's. The after set is taken with the door moved.
- The original's views and the comparison sheet are outside the repo: `setup/lba2study/desert/review/d6/` (`orig-*.png`, `d6-compare.jpg`).
