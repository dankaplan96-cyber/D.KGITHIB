# CH1-HAND-110: chapter 1's end by input (ORDER-110)

**The build:** `ccr-c1c2c4b9-dep6ed` at 78e8738e (v213+, with CH1-291, TICK-290 and HANDS-292).
**The machine:** the desktop machine's GTX 1050, Chrome, 1366 × 768, nobody playing on it during the runs.
**The runs:**
- **By input:** the player harness (`tests/lib/player.js`: keys held and tapped, game time stepped; no teleport in the
  well), from a fresh profile. The chain's own segments (`tests/playthrough/01`, `02`) are run from run-only copies:
  `02` needed its helpers given to the page, and the crystals step for WELL-NODES (ORDER-101's notes).
- **Mira's talk in real time:** a new game, by E, `lba3-bench/ch110/mira110.mjs`.
- **The scripts and logs:** `lba3-bench/ch110/`.

## What was played, and what happened
| Step | Result |
|---|---|
| The lid: from Gilbert's key to the kick in Aggressive, from the weak hinge's side | Opened on the first kick. |
| The cave: under the arch at low water, the gate and the bucket, the bridge | As before; no hold. |
| The Strainer Tick | Twinsen's line at its start (TICK-290, `w71_tick`) came in all 7 runs. The fight: won in all 7 (1 retry once; HP left 4–10). |
| The three crystals, order 0 → 1 → 2 | All woke; Sendell; chapter 2 ("Go home and tell Zoé"). |
| The three crystals, order 2 → 0 → 1 | **5 runs: 4 woke all three on the first throws. 1 woke two (2/3): the third throw, at the middle crystal, did not wake it.** That run threw once only (no second throw). In the 3 runs that would have thrown again, none needed it. |
| A save between the 2nd and the 3rd crystal (made by the game after the 2nd, then Save & quit) | Loaded in the well with 2 lit, the count kept (`nodes` 2). The third woke on the first throw; Sendell; chapter 2. |

**The one miss (order 2 → 0 → 1):**
- **Where:** from the recess's spot (7.4, -4.6 from the room's middle), after the fight left him at HP 4.
- **What it showed:** the ball's throw at the middle crystal did not wake it. The two others were lit, and the objective
  read "Wake the three dark crystals 2/3" (`captures/ch1-110/orderB-two-lit.jpg`).
- **What I can't say:** whether a second throw from there would have woken it; this run did not throw again.
- **Not reproduced:** it did not happen in four more runs of the same order.
- **What a player sees:** the objective says what is missing. There is no hint that this throw missed.
- **Worth a look at `well71.js` `tNodes` (r 0.85)** for a throw at the middle crystal past the left one's pedestal.

## Mira (real time, not stepped)
- **Every Mira line is voiced:** three lines in the talk with Gilbert (4.3, 5.2 and 6.6 s clips).
- **Playback rate:** 1.0. Each clip starts as its line opens, and Gilbert's and Twinsen's lines are voiced the same way.
  The log is `lba3-bench/ch110/mira/now-voices.json`.
- **Not judged here:** whether the voice is English and at the right speed to a listener's ear. That takes someone listening.
  The rate is 1 and the clip lengths fit the lines.
- **Her hands (HANDS-292), `captures/ch1-110/mira-hands-before-after.jpg`:**
  - left, `?hands292=old`: no hands seen past the sleeves in the talk;
  - right, now: two white hands on the wrists, gesturing.

## Pictures (`captures/ch1-110/`)
`lid-kick.jpg`, `tick.jpg` (the fight's start), `orderB-two-lit.jpg` (the miss), `after-load-third.jpg` (the third after the
load), `mira-hands-before-after.jpg`.

No code changes: nothing blocked the chapter.
