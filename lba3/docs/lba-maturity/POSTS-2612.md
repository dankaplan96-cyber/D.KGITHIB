# POSTS-2612: fences inside rooms, posts in the air

The owner, 25.12.2026: check the fences inside rooms and the posts in the air too; only measure and make a list, fix
nothing at this stage. 26.12, on the list and its pictures: "yes, mend all 14".

The switch: `src/game/posts2612.js`, `?posts2612=old` is the game before it. The test: `tests/posts2612.mjs`.

## How it was measured

- 170 rooms, Citadel and 16 outdoor areas. Every thin upright was checked for ground or a neighbour under its foot;
  every rail for loose ends and for a collider along it. This gave 92 candidates, each looked at in a picture.
- The suspicious rails were then walked at by keys, up to three points from each side ("played" below). The rest is
  "seen" in pictures. Positions are world x, z.

## Faults

| # | Place | What | Position | How sure |
|---|---|---|---|---|
| 1 | c3core | Both rails of the control deck are walked through (one drops 0.9 m), and their outer posts hang beside the deck's edge | 2206, -4; 2207.6, -0.6 | played, seen |
| 2 | c3gallery | The two hazard tapes at the broken bridge are walked through; past the second he drops over 3 m | 1994.6, 3.6..6.8; 1994.6, -3.8..-0.2 | played |
| 3 | zeelich, the sky ferry's landing | The landing's legs end in the air | 2378.7..2380.5, 29.4 | seen |
| 4 | isle_undergas | Four globe lamps stand in the cloud with nothing under them | 3264, 1843; 3265.8, 1845.8; 3263.2, 1846.7; 3265.9, 1844.3 | seen |
| 5 | p68 | A 15 m field fence stands across the path and is walked through | 5094.8..5110.2, -2346 | played, seen |
| 6 | isle_celebration | Two small trees float 2.5 m up, beside big ones | 2868, 1785.3; 2868, 1797.1 | first seen close, second from further |
| 7 | isle_platform | A wooden frame floats 0.8 m over the roof, by the dome | 3856, 1772.6 | seen |
| 8 | isle_mosquibee | The giant flowers' stems end in the air in front of the cliff | 2541..2544, 1822..1832 | seen |
| 9 | bl_house | The great scales' column ends 1.1 m over the floor, behind the counter | 4001, -4603.5 | seen, read |
| 10 | bl_kiln | A post by the wall ends 0.9 m over the floor | 3899.3, -4602.6 | seen |
| 11 | zh_nara | Three brass posts of the glass shelf end at the tables' edge, 0.7 m up | 9896.8, 9899.5, 9902.2; -602.2 | one seen, three measured |
| 12 | archive | One post of the stair's rail ends 0.2 m over its step | 4893, -2.5 | seen |
| 13 | esmerhangar | The stair's handrail runs on past its last post and ends in the air | 13391.9, -0.5 | seen |
| 14 | office | The rope between the brass stanchions is walked through | 1211.4, 11.8..15.6 | played |

## What was done

| # | Mended |
|---|---|
| 1 | The rails follow the deck's edge, stand on it and hold him; the steps stay open |
| 2 | The tapes hold him; the open part between them, with the sign, stays |
| 3 | The legs go down through the cloud, tied halfway |
| 4 | The lamps, and the bare pole among them, are left out: there is nothing there to stand on |
| 5 | Open where the path goes through (one post out), solid on both sides of it |
| 6 | Both small trees stand on the ground beside the big ones |
| 7 | Left out |
| 8 | The stems grow up from the cliff's foot |
| 9 | The column reaches the floor, on a round foot |
| 10 | It was the potter's wheel's belt, hanging beside the wheel: now both its sides run from the gear to a pulley at the wheel |
| 11 | All three posts reach the floor, and are solid |
| 12 | Each post of the stair's rail stands on its own tread |
| 13 | A post under the rail's end; the rail is solid to its end |
| 14 | The rope holds him |

The pieces our own code deals on the four isles touched stand where they stood (the test prints their count and sum,
the same with and without the switch).

## Looked at and left

- Built so: the observatory's pale bars (the puzzle's light), the asylum's kitchen door (a swinging leaf), the rope in
  Bu's hall shaft, the scarves on coat stands, the umbrella stand, the plant beds, the lift's winch.
- Piers and posts that go on under water or into the cloud (sewer, Ballastra, Otringal's landing, the lift dock, the
  Platform's bridge and its lamp).
- Under 0.3 m and not seen in play: the net posts at the orchard, the bars in tralucave, the desert's grille.
- Walked at and held: the rail in well, two rails in bl_gardens.
- Not settled: desert, a rail at 3388..3390.4, -66.3 (passed at two points, the picture is hidden by rock) and the
  small bits by the tower at 3488, -14.6; butemple, a thin wire at 3848.9, -12.9 with a loose end.
