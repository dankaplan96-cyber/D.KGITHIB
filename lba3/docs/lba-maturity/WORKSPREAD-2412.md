# WORKSPREAD-2412: hands put on a thing, without a long frame (24.12.2026)

Registry row 498. A resident who puts hands on something at a stop cost up to 20 ms in one frame, once per stop, on a fast
PC. Part 1 is the work done over and over, cured. Nothing moves to another frame, no hand comes later or lies elsewhere.

## 1. What was dear

Measured in the running game with a clock round each step of the hands' layer (`touch()` and `headGuard()` in
`src/game/workhands.js`, `solveHand()` in `src/engine/handik.js`), Citadel in chapter 1 and the desert in chapter 6:

| Step | Cost in that frame | Why |
|---|---|---|
| The head's points (`headPts`), once a person | 1 to 37 ms | every vertex of the body asked for its weights, twice for each bone of the head; a bone's matrix made again for each vertex |
| Trying the places (`plan`, 60 to 134 times `solveHand`) | 2.6 to 7 ms | each try turned over the body's matrices about thirty times, nine of them from the scene down to the hand |
| Boxes round a big mesh (`runsOf`), once a mesh | 5 to 9 ms | Citadel's merged ground has 105,000 triangles, the dig's 180,000 |
| What is drawn near (`gather`), once a stop | 0.5 to 3 ms | the whole scene is walked |

## 2. Part 1: the same work once

`?workspread=old` is the way before.

- **The head's points.** Which vertices belong to a bone of the head is looked up once a body shape and kept. Each bone's matrix is
  made once. The sums are three.js's own, in its order, so the result is the same to the last bit. That matters: on a head
  alike on both sides two vertices can lie equally far out, and the rounding says which of them is taken. A shorter sum took
  the other one now and then (6.6 cm away; `or_pell` at the bed then lifted the head in one run and not in the next).
- **Trying a place.** Only the arm's three joints are turned over for each look; what is above the shoulder does not move. A
  place farther from the shoulder than the arm is long is answered without a try, and if one hand falls short the other
  is not asked.

`enemies.js`, `story/opening.js` and whoever else calls `solveHand` get the way before; `plan()` is called and answers as before.

## 3. Proof

**The poses, `tests/workspread2412.mjs`** (`STATES=all ALL=1 BASE=225ff96c1`, RTX 4060, the installed page's own code). Every person at
every stop of a hand action in 33 chapter states, 332 poses, his own rig in the very same state twice, once with the old way
and once with the new. All 332 the same to the last bit: the head's points, the places of the hands, the chest's bend, the
head's lift, hands and head in every frame, and the frame in which the place is found; also when he comes into view in the
middle of the work. No hand and no head moves further in a frame than before. Besides, 22 stops with sixty starting moments
each (1,320 pairs): the same.

**The cost,** the dearest frame of one person at a stop, in the running game at normal speed. One pair of runs, old and new, on a PC
that other programs used too, so single numbers are high in both:

| Stop | Before, ms | After, ms |
|---|---|---|
| Garrick, the flower bed | 18.7 | 4.6 |
| Brix, the heat post | 14.7 | 4.6 |
| Dot, the heat post | 13.0 | 1.9 |
| Felix, the pot | 9.7 | 4.8 |
| The dig: a digger at the rim | 19.4 | 3.0 |
| The dig: the surveyor's notes | 14.3 | 2.9 |
| The middle of 46 stops | 4.0 | 1.8 |

Frames in which all people's hands together took over 5 ms: Citadel 11 before, 5 after (of 2,250); the desert 20 and 5 (of 3,250).

`gar613` fails the same four checks with and without the change.

## 4. Not in part 1

- The boxes round a big mesh (5 to 9 ms, once a mesh, mostly for Arthur at the start of a new game), and what is left of the look
  in one frame: part 2.
- Seen on the way, on the base too: `gar613.mjs` fails four checks without this change (Garrick at the well stands
  down, so no hand on it and no bucket; Tobb at the coil).
