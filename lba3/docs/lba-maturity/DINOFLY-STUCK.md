# DINOFLY-STUCK (P234): Twinsen held by the Dino-Fly in the garden

**The report** (a new tester, v182 from itch, 30.11): "As you go up to the Dino-Fly and try to walk past it, Twinsen gets
stuck and it took a minute or two before he walked on; the screen turned freely there. It felt like he went into a wall
or something, and then it let go."

Evidence: **automated runtime only (SwiftShader)**: headless Chromium, `game.step`, keys held in the game's input set.
Nobody has played the fix with hands on a keyboard. Baseline: `a5cc6029` (branch `ccr-c1c2c4b9-dep6ed`), default
settings (Classic controls, the Follow camera, Far).

## 1. The cause (traced by keys)

The Dino-Fly naps on the yard's west lawn (`dinofly.js` `DINO_YARD`, -53.7, 70.6). In v182 his solid shape was two
pieces: a box for the body (1.8 × 2.5 m) and one cylinder (r 0.5) at the tail's tip. Twinsen is a circle of 0.4 m.
Three faults, measured from the drawn model (its skinned triangles, lying pose) and by walking:

1. **A V at the tail's root.** The box ended 0.45 m short of the tail cylinder, right where the drawn tail joins the
   body. That left an inner corner of 52° (the free space between the two pieces as Twinsen's centre sees it). Walking
   into it from the side he stopped dead, with no slide either way, inside the drawn tail.
2. **A boulder 0.69 m from the tail.** A rock of the island's random scatter (`world.js`, collider r 0.875 at
   -56.41, 68.01) stood 0.69 m from the tail cylinder: too narrow for Twinsen (0.8 m). The gap is on the yard's earth
   path west past him to the shelf and the beach. On screen the gap between the drawn tail tip and the drawn rock looks
   open.
3. **A dead-end pocket.** The box, the tail and the boulder closed a pocket 1.2 m wide open only to the west.

Straight walks by keys (Classic, Up held, 112 lines across a ring 6 m round him) held him at three spots again and again:
-55.18, 67.75 (tail and boulder, up to 4.1 s per line, for as long as Up was held), -53.53, 68.46 (the V, 3.1 s) and
-54.66, 68.91 (the pocket, 3.2 s). With v182's shape put back into today's build (`BEFORE=1`):
- **Steering round him.** This is the tester's kind of walk: a lap 0.5 m off his outline, Left/Right to keep on it,
  Up held. It was **held 17.5 s walking and 19.2 s the other way** at the boulder's gap, and the lap was never
  finished.
- **A small turn does not help.** From the gap and the pocket, a turn of 30° and Up moved him 0.00 m in 1 s, both
  ways. A player trying to go round keeps being steered back into the gap, which matches "a minute or two".

**The view.** The Follow camera turned only as fast as Twinsen turned (1.57 rad/s, his turn rate on the spot). With
his facing still it stayed within 0.35 rad/s, and it never turned more than 0.26 rad beyond him in any 1/3 s. No
camera spin of its own was reproduced. "The screen turned freely" fits the player turning him on the spot while he
was held. The Dino-Fly has no camera occluder volume (`occlude.js`). The camera keeps its own spot out of his
colliders as out of any solid (`camera.js` `_clearance`). Nothing there changed.

**Ruled out.** The hold was not SLIDE-RESCUE (no slide, no rescue hop in any trace). It was not a pet or NPC push: the
Dino-Fly is not in `Hero.contacts` and has no body circle. It was not the flight's perch: the garden perch has no
collider and its landing, -51.2, 69.0, is 2.1 m from his outline. A dialogue that opened in one probe run was the
lane pipe's knock line (`hometap.js` `prh_lane0`), held until he walked 7 m from the copper pipe. It is a normal text
box (with Auto Talk on, the default outside tests, it advances by itself: source only, not measured) and is not at the Dino-Fly.

## 2. The fix

- **`src/game/dinofly.js` `SHAPE`**: his solid outline is fitted to the body as drawn lying down. The body is a
  capsule (a box from rump to chest, the chest and the rump half-circles of r 0.9). The tail is four overlapping circles
  along its curl (r 0.7, 0.52, 0.32 at the root, the curl and the tip). The outline has no gap and no inner corner under
  146° (v182: 52° and 94°).
  - 99% of the drawn body and tail's footprint is inside it, and 1.7 m² of it lies beyond the drawing (v182: 90% and
    1.4 m²).
  - The neck and the head stay walk-through, as before, because they lift when he wakes.
  - The tail's low pieces are `block` colliders. Under 0.55 m (`STEP_UP`) a plain collider is walked over; v182's
    tail cylinder was 0.6 m, 5 cm over it on level ground.
  - The nearest Twinsen can stand to his pivot is still 1.30 m. Crept up to in Discreet (`HEAR_SNEAK` 1.2 m), he
    sleeps on, so the opening's petting step works as before.
- **`src/game/world.js`** (the scatter's rock and bush filters, `dinoLane`): no rock or bush within a lane of 1.4 m of
  his outline. This drops the one boulder by his tail, through the existing `r.s = 1e-4` filter, so every other rock
  keeps its place and variant. The nearest low obstacle to his outline is now 3.74 m.
- His colliders carry `dinofly: true` for the test. Nothing runs per frame: the fix is in the placement only.

His look, pose, breathing, waking, petting, talk and the flight's garden perch are unchanged.

## 3. Tests

`tests/dinofly-stuck.mjs` (new). Everything is done by keys: P.go to each start, P.face, then Up held, F2 for a run,
and Modern where named.

- **Fail conditions.** Any hold over 1 s (under 0.3 m/s with the key held, or out of play) fails. So does the view
  turning by itself: more than 0.35 rad beyond his own turn in 1/3 s.
- **`BEFORE=1`** puts v182's box, tail cylinder and the boulder's collider back into the running game for the A/B.

| | v182's shape (`BEFORE=1`) | the fix |
|---|---|---|
| A1 Classic walking, past him grazing his outline, 8 directions × 2 sides | FAIL: 2 of 12 held 5.5–6.8 s (tail + boulder) | PASS: 12 walked, all past, 0 holds > 0.07 s |
| A2 Classic running | FAIL: 3 of 13 held 2.1–3.5 s | PASS 13/13 |
| A3 Modern walking | FAIL: 3 of 13 held 5.6–6.8 s | PASS 13/13 |
| A4 laps round him, both ways, walk and run | FAIL: held 17.5 / 19.2 / 9.4 / 11.2 s, lap not finished | PASS: 4 laps, hold 0 |
| A5 the tester's 7 lines from the trace | FAIL: wedged at the gap, at the V (86°) and in the pocket (128°); a 30° turn frees nothing there (0.00 m) | PASS: 3 walk past (the boulder's old gap among them); 4 straight at him stop as at a wall (2–33° between the push-outs), and a 30° turn walks him on (1.3–2.0 m in 1 s) |
| A6 Discreet at both flanks and the tail: asleep, "Pet", petted | PASS | PASS (1.44–1.66 m from the pivot, asleep) |
| B1 chapter 10 (`base-13-cit`, Baldino by him): past him, 8 directions | | PASS 13/13 |
| B2 chapter 10: laps both ways | | PASS, hold 0 |
| C1 v182 saves at the 3 wedge spots: Continue, then a walk off | | PASS: no overlap; 2.0–2.4 m in 1.2 s away from him, at least 1.2 m along him |

Lines not walked: 3–4 of 16 per pass, each named in the log. Their way is blocked by something else (the house, the
shed) or the start was in a dialogue. Every pass walked all 8 directions.

**The view.** In every walk of the fix, the Follow camera turned at most 0.35–0.6 rad/s while Twinsen's facing was still
and 1.57 rad/s while he turned (his own rate). It never got more than 0.26 rad ahead of him in 1/3 s.

**Runs.** Fixed: `SERVE=1 node tests/dinofly-stuck.mjs`, 10 of 11 passed. C1 failed on the test's own threshold:
he had been left in Discreet, which walks 0.79 m in 1.2 s. It now walks in Normal: `ONLY=C`, 3 of 3. `BEFORE=1 ONLY=A`:
2 passed, 5 failed (A1–A5), as in the table. The last full run, on the final code of the day (with STUCK-SWEEP's
changes, `5c48f04d`): **11 of 11 passed**.

Other suites, on the fix:

| suite | result | what it covers |
|---|---|---|
| `tests/opening-tutorial.mjs` | 48 / 48 PASS | the Dino-Fly's yard step: woken in Normal, Discreet, petted; also B and C |
| `tests/dinofly206.mjs` | 19 / 19 PASS | the flight; 1 error is provoked by the test on purpose |
| `tests/module-parse.mjs` | PASS | 472 files |

## 4. Retest

```bash
cd lba3
SERVE=1 node tests/dinofly-stuck.mjs            # the fix: A (new game), B (chapter 10), C (old saves)
SERVE=1 BEFORE=1 ONLY=A node tests/dinofly-stuck.mjs   # v182's shape in the same walks: fails
```

Still open: no hands-on play. The neck and the head are walk-through, as in v182; a collider for them would have to
follow the waking pose.
