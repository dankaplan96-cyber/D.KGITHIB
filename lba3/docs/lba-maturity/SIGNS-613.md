# SIGNS-613: two signs (or two of the same prop) side by side

Asked by the user, 8.12, with a photo by Twinsen's garden fence: "why 2 signs next to each other?", and that the
clutter was not managed. Part 1 fixed the photo's pair (the Bug St. sign 3.7 m from the lighthouse junction's finger
post). This is part 2, the general pass over the areas of chapters 1-16: Citadel, Zeelich, the desert, the Hamalayi, the
cloud isles, Ballastra. Principal Island (p68) is not in it.

Evidence: **automated runtime only (SwiftShader)**. Nobody played this. The pictures were looked at by the agent only.

Switch: on by default. `?signs613=old` builds every piece below as it stood. Nothing is saved, so an old save loads
into either layout. Code: `src/game/signs613.js` (`SIGNS613`, `BIN_GAP`).

## How the pairs were found

No single list holds every sign, so three censuses were put together, then every pair under 6 m was looked at.

1. **The placement recorder, every area** (`SERVE=1 DUMP=<file> node tests/world-sense.mjs`, then
   `node tools/dense512-pairs.mjs <file> 6.5`): 87 pieces named as signs in 20 areas. The same dump, read for two pieces
   of one maker's name within 6 m (bins, boards, benches, fountains, stands), found the bin pairs.
2. **The builders' own lists and the signs' colliders** (the lists `tests/dense512.mjs` reads, plus every street
   dressing item, every usable island item, every `reads` spot of a region, every `sign` collider): 21 signs by their
   colliders on Citadel, 8 in the Hamalayi, 2 in the desert, 19 on the isles.
3. **Source**, for what neither sees: the desert's batch-built boards (`desert.js signAt`: one, SCHOOL OF MAGIC),
   Zeelich's two notice boards (`zeelich29.js`, 17 m apart), Ballastra's one notice board (the Arch District's south
   quay) and the kiln's hanging sign, the evacuation board the story shows in chapter 8 (`lanegate.js buildLaneBoard`).

Before this pass (`?signs613=old`), every pair under 6 m, and the two just over it that were looked at:

| # | Area | A | B | Distance | Verdict |
|---|---|---|---|---|---|
| 1 | Citadel, lighthouse junction | "Bug St." sign (-43.4, 76.9) | finger post LIGHTHOUSE · SQUARE (-43.3, 73.2) | 3.7 m | **fixed in part 1**: the name is an arm of the post |
| 2 | Citadel, harbour path's mouth | HARBOUR notice board (-53.0, 29.6) | poster column (-55.4, 27.6) | 3.1 m | **fixed**: the column moved to the square |
| 3 | Citadel, spaceport bridge's foot | finger post SPACEPORT · SQUARE · HARBOUR (-32.4, 37.3) | TICKETS · INFO kiosk (-35.2, 35.7) | 3.2 m | **fixed**: the post is not built |
| 4 | Citadel, harbour quay | finger post PIER · SQUARE · SPACEPORT (-105.6, 41.6) | CART STOP · HARBOUR plate post (-100.75, 42.3) | 4.9 m | **fixed**: the stop is an arm of the finger post |
| 5 | Otringal | litter bin (1872.3, 1859.2) | litter bin (1870.6, 1859.3) | 1.7 m | **fixed**: one bin |
| 6 | Celebration, the landing | litter bin (2890.0, 1810.0) | litter bin (2893.6, 1811.1), the other end of one bench | 3.8 m | **fixed**: one bin |
| 7 | Under Celebration, by the house | litter bin (3231.3, 1758.7) | litter bin (3231.2, 1757.0) | 1.7 m | **fixed**: one bin |
| 8 | Under Celebration, the east ledge | litter bin (3264.2, 1795.8) | litter bin (3265.9, 1795.7) | 1.7 m | **fixed**: one bin |
| 9 | Citadel, lane · harbour path | four-arm junction post (-43.2, 30.9) | CART STOP · BRIDGE plate post (-38.7, 34.0) | 5.5 m | keep: a direction and the plate of a stop by its own bench; after 3 it is the only plate between the junction and the bridge |
| 10 | Citadel, spaceport bridge's foot | CART STOP · BRIDGE plate post (-38.7, 34.0) | TICKETS · INFO kiosk (-35.2, 35.7) | 3.9 m | keep: the kiosk is a booth he walks up to, its words are its fascia |
| 11 | Citadel, harbour path's mouth | two benches (-53.3, 34.4) and (-48.3, 34.4) | | 5.0 m | keep: one seating group, one bin between them (BENCHES-1) |
| 12 | Citadel, harbour quay | FERRY board (-112.2, 40.6) | finger post (-105.6, 41.6) | 6.7 m | keep: the stop's board and a direction (HARBOUR-ONE already took the second ferry board out) |
| 13 | Citadel, lighthouse cove | BOAT STOP · LIGHTHOUSE plate post (-87.75, 90.5) | the evacuation board (-89.6, 95.0), shown in chapter 8 only | 4.9 m | keep: the story's board, there for one chapter |
| 14 | Citadel, harbour quay | two flag poles (-117, 42) | | 3.4 m | keep: a pair of flags at the pier's head, not a notice |
| 15 | The Lift Dock | warning sign (4205.6, 1816.6) | finger post CARGO DOCK · LIFT · SHUTTLE (4208.2, 1812.7) | 4.7 m | keep: a danger notice at an edge and a direction (as DENSE-512 judged) |
| 16 | Under Celebration | warning sign (3204.2, 1781.7) | finger post PUMP HOUSE (3203.2, 1776.3) | 5.5 m | keep: the same |
| 17 | Under Celebration | warning sign (3197.7, 1773.7) | the same finger post | 6.0 m | keep: the same |
| 18 | Nectar Orchard, the landing | departures board (4851.4, 1796.9) | finger post (4857.5, 1799.0) | 6.4 m | keep: the stop's board and a direction, DENSE-512's 5 m rule holds |
| 19 | Celebration, the landing | departures board (2893.5, 1805.9) | finger post (2889.2, 1810.6) | 6.4 m | keep: DENSE-512 moved the post there |
| 20 | Desert, the Temple of Bù | TOURS board (3431.1, 53.7) | CORE STORE plate on the door's wall (3436.8, 55.4) | 6.0 m | keep: a story clue (the old board against the Project's new plate); `bu70.js` is another agent's file |

Nothing under 6 m in Zeelich's street, the rest of the desert, the Hamalayi (its six cairn posts, its notice board and
its glider board are 9 m or more from each other) or Ballastra.

## Changes

| # | Place | What | File |
|---|---|---|---|
| 2 | Citadel, the harbour path's mouth | The poster column is tried on the square's north-west side first and stands there, at (-52.6, -14.6), 16 m from the square's own notice board. The lane's HARBOUR board keeps its place and its notices | `citydress.js` |
| 3 | Citadel, the spaceport bridge's foot | The finger post beside the kiosk is not built, nor its post's and arms' colliders. The lane's junction post 11 m west carries the same three names and stands in the same view from the bridge | `spaceport.js` |
| 4 | Citadel, the harbour quay | The cart stop's own plate post is not built, nor its two colliders. The quay's finger post has a fourth arm, CART STOP, in the cart's teal, pointing at the stop's bench and landing 4-6 m east. The stop itself (its bench, its landing, the call) is as before | `towncart.js`, `citydress.js` |
| 5-8 | The cloud isles | Of two litter bins within `BIN_GAP` (6 m) of each other the later one is taken out after the island is planned. Its ground stays reserved, so no other piece moves: the plans differ by those four bins only | `zislands.js` |
| W | Citadel, the lane's cart landing | The landing's sign post stood on the slab's corner 0.79 m off the railing's face, a gap narrower than Twinsen: the wedge at (-48.07, 60.61). It stands against the railing now, at (-48.4, 60.3), on the ground behind the slab, its plate at the same height | `lanegate.js` |

A first try refused the second bin while the island was being planned. That freed its ground, and on Celebration the
landing's finger post, two lamps, a banner and two planters moved (the post to 5.3 m from the departures board). It was
replaced by the removal after planning described above.

No sign that was removed had a read or interact line: the cart stop's plate, the bridge-foot post and the poster
column are not interactables, and no `w_sign_*` key is touched. No text key is added (the arm's CART STOP is painted on
the sign, like the other arms' words), so the Hebrew bundle is unchanged.

## What the layout dump shows

Every street piece, every island's planned item and every enabled collider, `?signs613=old` against the default
(a probe through `tests/lib/probe.mjs`; 17,778 and 17,768 colliders):

- the poster column and its collider moved; nothing else in the street dressing changed, nothing newly skipped;
- the islands' plans: four bins fewer, nothing else;
- colliders gone: the Bug St. sign's two (part 1), the bridge-foot post's two, the cart stop's two, the four bins',
  three slot fills beside Celebration's second bin;
- colliders new: the BUG ST arm (part 1), the CART STOP arm (its top 1.3 m over the quay, as the lane post's fourth
  arm), a slot fill between that arm's tip and a 1.2 m piece standing 1.4 m from the post, the lane sign's post at its new place and a
  slot fill between it and the gate's post (`physics.js` closes such gaps by itself).

## Pictures

`captures/signs613/sheet.jpg`: eleven rows, left `?signs613=old`, right the default; the frames are in
`captures/signs613/before/` and `after/`. Play camera, 1280 × 720, noon. Made with

```
SERVE=1 Q='signs613=old' node tests/lib/spotshots.mjs captures/signs613/before tools/signs613-spots.json
SERVE=1 node tests/lib/spotshots.mjs captures/signs613/after tools/signs613-spots.json
python3 tools/signs613-sheet.py
```

## Tests (automated runtime only, SwiftShader; one browser at a time)

Stuck sweeps, `SERVE=1 KITS=1 ONLY=citadel AT=<x,z> MAXR=12 TAG=signs613-<name> node tests/stuck-sweep.mjs`, the
default layout (reports in `captures/stuck-sweep/signs613-*.json`):

| Spot | Result |
|---|---|
| the column's new place, `AT=-52.6,-12.6` | **PASS**: 1186 cells, 263 samples, 0 trapped, 0 notches |
| the harbour path's mouth (the column gone), `AT=-52.5,31.3` | **PASS**: 1382 cells, 322 samples, 0 trapped, 0 notches |
| the bridge's foot (the post gone), `AT=-31.0,36.0` | **PASS**: 1385 cells, 306 samples, 0 trapped, 0 notches |
| the harbour quay (the arm, the plate post gone), `AT=-102.5,40.5` | **PASS**: 944 cells, 288 samples, 0 trapped; 1 notch listed, not judged: 72° at (-100.78, 34.95), 7 m south of the stop, between two pieces this pass did not touch |
| the lane landing (the sign moved), `AT=-47.2,62.6` | **PASS**: 1440 cells, 376 samples, 0 trapped; 1 notch listed, not judged: 72° at (-42.93, 60.74), the copper pipe's chamfer |
| the same with `QS='&signs613=old'` | **FAIL**, as meant: the judged wedge at (-48.07, 60.61), 0°, held, between the railing and the sign's post |
| the same on chapter 10's save, `SAVE=base-13` | **PASS**: 1430 cells, 385 samples, 0 trapped, the pipe's notch only |
| the same on chapter 10's save with `QS='&signs613=old'` | **FAIL**, as meant: the same wedge (STUCK-SWEEP 4h found it on this save) |
| `ONLY=isle_otringal,isle_celebration,isle_undergas`, each isle whole | **PASS**: Otringal 31,863 cells, 6000 of 11,113 samples tried, 0 trapped, 1 notch listed (75°, (1918.4, 1846.0)); Celebration 4294 cells, 2131 samples, 0 trapped, 1 notch listed (72°, (2878.1, 1803.3), DENSE-512's); Under Celebration 17,657 cells, 4661 samples, 0 trapped, 1 known notch |

The wedge at (-48.07, 60.61) had no entry in `tests/fixtures/stuck-sweep-known.json` (it was listed in
STUCK-SWEEP.md 4h as open), so the fixture is unchanged. The thin post was the lane landing's sign, not the Bug St.
sign.

| Test | Result |
|---|---|
| `node tests/dialogue-check.mjs` | **PASS** (7608 keys, Hebrew 7613 of 7613) |
| `SERVE=1 SHOTS=0 node tests/interact-pick.mjs` | **PASS** 22/22 |
| `SERVE=1 node tests/cart-191.mjs` (the town cart's stops and rides) | **PASS** 12/12 |
| `SERVE=1 node tests/dense512.mjs` | **PASS** 9/9 (52 listed signs, 48 by their colliders; no pair under 4 m). Its census leaves out the two posts that are not built now. Its grouping of one sign's colliders went from 1.3 to 1.5 m: before that it failed on the base too, on two Hamalayi cairn posts whose two arms' colliders are 1.34 and 1.30 m apart |
| `SERVE=1 node tests/world-sense.mjs`, run on the base before any change here | 14 passed, 1 failed: seven signs with a part not blocked (six Hamalayi cairn posts 0.35 m, the Platform's board sign 0.3 m). Not from this pass; not fixed here |

Not run: `tests/feedback-guard.mjs` (the machine was shared; each chapter loads into the changed layout the same way
the sweeps on a new game and on chapter 10's save did).

## Not done

- Pairs 9 and 10 (the junction post, the BRIDGE cart stop and the kiosk) are left as three pieces in 9 m. Merging the
  stop's plate into the junction post would give that post five arms.
- Pair 20 is in another agent's file and reads as a clue; it is listed, not judged further.
- Principal Island (p68) was not surveyed.
