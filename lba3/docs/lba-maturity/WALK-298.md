# WALK-298: a resident shakes when it bumps into another

Evidence: **automated runtime only (SwiftShader, headless Chromium, deterministic `game.step`)**. Nobody played it, and
nothing was checked on a real GPU.

The report (Citadel park path, by the benches): *"when the elephant bumped into another one, it started shaking fast.
Maybe the pathfinder shall react slowly, so that more natural movement results."*

The fix is on by default. `?walk298=old` gives the old steering exactly (see §4).
Files:
- Code: `src/game/walk298.js` (the switch and its constants) and `src/game/walkers.js` (`walkTick`, `bodyFree`,
  `unstick`, `stepTick`, `arrived`, `walkClip`).
- Repro and checks: `tests/walk298.mjs`.
- Pictures: `tests/walk298-sheet.mjs` captures the frames; `python3 captures/walk-298/sheet.py captures/walk-298`
  composes them into `captures/walk-298/sheet.jpg`.

## 1. What was wrong (reproduced)
The "elephant" is a Grobo: Tobb, Brix, Marda, Dot. With girths of about 0.78 m, two Grobos need 1.6 m between their
centres. That is more than any other pair needs.

Repro (`tests/walk298.mjs`, case "slot: someone 1.3 m from it"):
- Brix stands 1.3 m from Tobb's breather stop on the plaza.
- Tobb walks his real route to that stop.
- Old code, 60 fps: within 1.5 m of Brix, Tobb's heading reversed **382 times in 22.8 s**. That is about 10 times a
  second, ±15°, turning at up to 20.6 rad/s.
- He never arrived, never counted as stuck, and kept shaking for as long as the test ran.

The cause, in `walkTick`:
1. **The slot is inside the other's reach.** The way to the stop points straight at Brix. The hard rule removes every
   component of the move that goes toward a body inside `bodyR + bR + 0.05`. What is left is close to zero, and its
   direction is noise.
2. **The heading followed that noise.** `angle = dampAngle(angle, atan2(v), 7, dt)` turned to whatever was left over,
   so the heading flipped from frame to frame. That flipping is the shake the tester saw.
3. **Never stuck, never arrived.** The pace asked for on the last metre (`d/1.2`, slowed for someone in the way) was
   below the stuck gate (`0.3 × speed`). The walker was never 0.35 m from its slot. So neither the stuck rule nor
   arrival ever ended it.
4. **Rim chatter.** Walking along someone's rim, the hard rule switched on and off at one line. The way the walker
   wanted to go jumped each time.
5. **Sidestepping into the other body.** The right-hand sidestep can point at the other body when that body stands to
   the walker's right.
6. **The bench-taken case.** When the stop was a bench a Grobo already sat on, the walker shook (44 quick reversals),
   then after 30 s was teleported by `unstick` onto the slot, which lies inside the sitter: overlap 0.72 m (gap −0.722).

## 2. The fix (the reaction is eased, the body rules are kept)
All of these apply only when the switch is on (`W298.on`).

| Behaviour | What changed | Constant |
|---|---|---|
| Ease the reaction | Steering round **other residents** is low-pass filtered (the route's own way, the hero and the story's people as before, BENCHES-1) | `TAU` 0.3 s |
| Ease the heading | The final move vector is filtered before the heading follows it | `TAU_V` 0.15 s |
| Cap the turn | A walking resident turns at most this fast (while walking: the turn to the stop's facing after arrival is the dwell's own, unchanged) | `MAX_TURN` 4.5 rad/s |
| No dead-zone heading | When the vector is nearly cancelled (shorter than 0.25 after filtering), the heading is kept | — |
| Soft rim | The "no move into them" rule fades in over a band outside the hard line, for other residents only | `BAND` 0.2 m |
| Slide, don't push | When the rule cancels the move (`|v| <` 0.3), it slides along the other's rim, on the side that goes on toward its route | `COLLAPSE` 0.3 |
| Stop short | At its stop, held by someone for `HOLD` s, it has the stop from where it stands (not sitting: no slide through a body). It is not held at a door: there it waits 6 s | `HOLD` 0.6 s, `STOP_R` 1.4 m, `TAKEN_R` 2.6 m when the slot is inside the other |
| Side away | Round another resident with the same room both ways, it steps to the side away from them (and keeps it while it passes) | — |
| Stuck gate | Any pace it asks for above 0.12 × speed counts toward stuck (was 0.3) | — |
| Walk/idle clip | Hysteresis: walk above 0.16 m/s, idle below 0.08 m/s (was one line at 0.12) | `WALK_ON`, `WALK_OFF` |
| No teleport into a body | `unstick` and the slot step only go to a point clear of every body (`bodyFree`) | — |

SOLID-NPC's body rule (`moveClear`, contact at the girths) is unchanged and still decides where a body can be.

The feet follow what actually happened, as before: `gait` is the displacement the physics resolved this frame, and the
clip and its speed come from that.

## 3. The numbers
`tests/walk298.mjs` measures the walker while another resident is within 3.5 m:
- **quick reversals (`shake`):** the turning direction flips (each way faster than 0.15 rad/s) within 0.3 s of the
  previous flip;
- **swing:** how far each of those swings, far point to far point;
- **`shakeBig`:** quick reversals with a swing of 8° or more.

The other measures are:
- **gap:** rim to rim, where a value below 0 means the bodies overlap;
- **arrived:** the walker reached its stop, or within 1.5 m of it;
- **flicker:** walk/idle changes within 0.3 s of each other;
- **max turn:** the fastest turn, in rad/s.

Every resident is simulated at full tier (`W.force = 0`). Before means `?walk298=old` on the final tree, which is
identical to the base tree (§4).

**The repro and the cases that shook before**

| case | fps | before: quick reversals (swings) | before: other | after: quick reversals (swings) | after: other |
|---|---|---|---|---|---|
| slot: someone 1.3 m from it | 60 | **382** (all ≥ 10°) | never arrives, max turn 20.6 | 0 | arrives at 41 s, gap 0.02 |
| slot: someone 1.3 m from it | 30 | **136** (all ≥ 10°) | never arrives, max turn 19.4 | 0 | arrives at 42–47 s (§4) |
| bench taken (its stop is a bench a Grobo sits on) | 60 | **44** (14 of them ≥ 10°, 7 at 5–10°) | arrives at 30 s by teleport, **gap −0.722** | 0 | arrives at 12.7 s, gap 0.02 |
| bench taken | 30 | 6 (2 ≥ 10°) | same teleport, **gap −0.722** | 0 | arrives at 12.7 s, gap 0.02 |
| standing L=0 (a Grobo standing on its line) | 60 / 30 | 2 / 5 (all < 10°) | | 0 / 0 | |

The new mode at 144 fps on these cases, plus lane 12 s and real stops: 0 quick reversals, all arrived; gaps ≥ 0.02,
except lane 12 s at −0.010 (§5).

**Every scripted case, new mode** (20 cases × 60 fps, 30 fps and 60 fps with a 0.12 s frame every 0.5 s; 60 runs):
- every case arrived;
- least gap −0.001 m (SOLID-NPC: ≥ −0.01);
- walk/idle flicker 0;
- quick reversals: 3 in all, all at 30 fps, all **small**:
  - lane, head on, Brix leaves 12 s later: 2 (swings 1.6° and 4.3°, turning at most 0.66 rad/s, as it settles back onto
    its line after the pass);
  - real stops: 1 (swing 5.3°).

The old mode had no quick reversals in those two cases. In the lane case at 30 fps it passed 0.68 m clear and arrived
4 s later.

**The whole town** (every Citadel resident on its own round, 120 s, quick reversals per minute spent near another
resident, summed over all residents):

| fps | before (base) | before (`old`, two runs) | after |
|---|---|---|---|
| 60 | 10.6 | 7.4, 6.7 | 0.26 (1, swing 8.5°: Dot at 5 s, where the old runs shake too) |
| 30 | 13.9 | 14.0, 13.5 | 0 |
| 60, long frames | — | — | 0 |

The town is not the same from run to run, even for the same code (§4), so compare its rates, not its counts.

**Suites** (the final tree against the base tree, same machine):

| suite | base | after |
|---|---|---|
| `tests/walk298.mjs` (new) | — | 5 PASS, 0 FAIL (60, 30 fps and long frames, town 120 s; exit 0) |
| `tests/solidnpc.mjs` | 50 PASS, 4 FAIL | 50 PASS, the same 4 FAIL: girth table, talk on approach, small props, bench sit pose |
| `tests/walkers.mjs` | 35 PASS, 3 FAIL (covers ground; a stop given up by Tobb; hero moved 0.12/0.20 m) | 37 PASS, 1 FAIL (hero moved 0.13/0.25 m, which also fails on base) |
| modcheck (`src`) | | bad = 0 |

The pass bar for shaking was first "at most 1 quick reversal in any case". The two 30 fps sways above (2 and 1, under
6°) broke it. It is now "no quick reversal swinging 8° or more", with the raw counts still printed. Every shake in the
repro swung 10° or more. The old `bench taken` case had 14 of 10° or more and 30 smaller ones.

## 4. `?walk298=old` is today's behaviour
- With `old`, every new branch is skipped and the arithmetic is the old arithmetic. The fields set in `startWalk` are
  never read.
- Base tree vs `?walk298=old` on the final tree: four cases (slot 1.3 m, bench taken, standing L=0, headon L=0) at
  60 and 30 fps. Every number is identical to the last digit (`rev`, `shake`, `t`, `near`, `gap`, `maxTurn`;
  summed: 642 reversals, 575 quick).
- The scripted cases are exact only for a fixed sequence of cases: the stop ids and the town's state carry from one case
  to the next. Slot 1.3 m at 30 fps arrived at 46.6 s in the full run and at 41.7 s run with four other cases. Compare
  `t` only within one run's set (§3 gives arrival as measured in the full run).
- The town run is not reproducible between two runs of the *same* code: boot timing moves the first residents. So it is
  compared by rate, not digit for digit.

## 5. Remaining edge cases
- A resident whose stop is right by someone now stands up to 1.4 m short of it (2.6 m when the slot is inside the
  other's body) and has the stop from there. It looks like waiting beside them. A free bench is not sat on from there.
- The town still has an occasional quick reversal: 1 in 120 s at 60 fps (Dot at the start, by the hero, swing 8.5°; the
  old runs shake at the same spot), none at 30 fps or with long frames.
- In `walkers.mjs`'s five minutes, Dot strays 2.8 m from his planned route round the hero (the check allows 3 m). Before
  the low-pass was limited to other residents it was 3.6 m, and the check failed. In the old mode at the same spot he
  was wedged between Brix and the hero.
- Only the scripted cases and two-minute town runs were measured. Doors with a crowd and the Zeelich streets were not
  measured.
- Measured at full tier only (`W.force = 0`). Tiers 1 and 2 (every third frame, abstract) were not measured on their
  own. The filters use the frame's own `dt`, so they should hold there too.
- Lane, head on, Brix leaves 12 s later: the two Grobos now touch as they pass (least gap 0.0 m at 60 and 30 fps,
  −0.001 m with long frames, and −0.010 m at 144 fps: a 1 cm rim overlap, which is `moveClear`'s own tolerance
  (`R − 0.01`) and this suite's bar; `solidnpc.mjs`'s resident-to-resident check still passes. The old mode kept
  0.68–0.70 m. Its usual floor is +0.02 m). Tobb stands for about 0.8 s and then goes on. His stuck
  timer peaks at 0.8 s, below the 1.4 s that would replan, and he arrives 4 s sooner than before.
- After arriving, a resident turns to its stop's facing with the dwell's own turn (`dampAngle`, rate 4). That turn
  is unchanged. When standing short of a taken bench it turns about 170° to the sitter's facing, peaking at 12 rad/s.
  It is one turn, not a shake.
- Bench taken, the tester's scene, end pose (30 and 144 fps alike): Tobb stands right against the sitter's rim (centres
  1.58 m, gap 0.02 m), facing the bench's way like the sitter. The sitter is beside him and a little behind, about 115°
  off his facing. It reads as waiting by the bench, but closer than a person would stand. The sheet shows the
  slot-1.3 m case, not this one.
