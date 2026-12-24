# WORKSPREAD-2412: hands put on a thing, without a long frame (24.12.2026)

Registry row 498. A resident who puts hands on something at a stop cost up to 20 ms in one frame, once per stop, on a fast PC.
Part 1 is the work done over and over, cured: nothing moves to another frame. Part 2 gets the rest ready a few frames ahead,
while the arms are still on their way. No hand lies elsewhere.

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

## 4. Part 2: a little ahead, and only what is near

The first 0.5 s of an action the hands are still on their way and nothing is looked up. What the look needs and does not hang on the
pose is now got ready in that time, each in a frame of its own (`ready()` in `touch()`): the head's points, once a person; what
is drawn there, once a stop. `plan()` itself still answers whole, in one frame.

- **A big mesh's boxes** are made 20,000 triangles a frame. Arthur at the start of a new game stands on a street of 105,000: one frame
  of 7 to 8 ms became nine small ones, and his hands come 0.1 s later, that one time. What was got ready behind the loading
  screen does not count for play: the street is not drawn yet there.
- **The rays of the places** (up to 340 for a stop) ask only the triangles in a small box before the person (`reachBox`, `pick`), no
  longer everything gathered round him.
- **Come into view in the middle of the work:** the same steps, so the hands are put down at most three frames later.

**Poses:** the same 332 (`tests/workspread2412.mjs`): places, chest, head and hands the same to the last bit in every frame, no larger
move in a frame, never two of the steps in one frame. In six of them the head has a point more or fewer, because the points are
taken at another moment of the pose; its lift is the same.

**Cost,** the dearest frame of one person at a stop at normal speed, the better of two runs in Citadel, one in the desert:

| Stop | Before, ms | Part 1 | Part 2 |
|---|---|---|---|
| Garrick, the flower bed | 13.8 | 7.7 | 1.5 |
| Brix, the heat post | 11.5 | 2.7 | 2.0 |
| Felix, the pot | 8.5 | 2.8 | 1.0 |
| Garrick, the well | 6.6 | 2.9 | 0.9 |
| Zed, the ring | 4.2 | 1.6 | 1.7 |
| The dig: a digger at the rim | 10.5 | | 1.2 |
| The dig: the surveyor's scope | 10.2 | | 1.9 |
| The market: the gear trader | 6.6 | | 3.1 (the longest left) |
| The middle of 46 stops | 4.0 | 1.7 | 0.9 |

Frames in which all people's hands together took over 5 ms: Citadel 9 and 17 before, 2 and 1 after (of 2,300); the desert 22 and
none (of 3,400). Indoors, from the 332 poses: Gurt 19.1 to 6.6, Rhun 6.0 to 1.3, Tosk 7.1 to 1.6, Brin 2.8 to 0.9.

## 5. Left as it is

- The goal was 2 ms, or 3 without heavy code: 14 of the 332 poses still have a frame over 3 ms (163 before), the worst 12 ms: a
  one-off move (setting a crate down) beside a big mesh nobody has looked at yet, and a stall whose own mesh changes all the time.
- Seen on the way, on the code before this row too (`tests/KNOWN-FAULTS.md`): `gar613.mjs` fails four checks (Garrick at the well is
  row 521), `opening.mjs` one (on v237 already), `head-spread.mjs` seven (it passes on v243 and fails on v248), `no-air.mjs` five places.
- Mr Bazoo's hand was 10 cm off what he packs in one run of `no-air.mjs` over all states. Four shorter runs, with and without part 2,
  do not show it, so whose it is stays open.
