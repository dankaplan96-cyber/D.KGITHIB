# NODE-308: the well's third crystal "did not wake", and no sign of a miss

**The report:** ORDER-110 (`docs/lba-maturity/CH1-HAND-110.md` on `local/order-110`). On the test machine (GTX 1050), with
the crystals thrown at in the order 2 → 0 → 1, 1 run in 5 woke only two of them. The third throw was at crystal 1, from
around the recess's spot (7.4, -4.6). The objective read "Wake the three dark crystals 2/3", and the player got no sign
that anything had gone wrong.

**Base:** `ccr-c1c2c4b9-dep6ed` at 9ca28660. **Escape:** `?node308=old` brings back all three behaviours as they were.

## Findings

**The report's own run is not explained.** On the base build two defects swallow an F press, and each gives a result like
the report's: the ball never leaves the hand, so a crystal stays dark with no sign. Both are fixed. Neither has been shown
to be what happened on the test machine (see "Which one, if either" below).

### A. His line on the lean takes the press
- **The code:** `story/well71.js`. His line "(Every crystal down here leans toward that pipe…)" (`w71_lean`) opens on its
  own in the middle of the first low water, 0.8 s into it, wherever he is east of the stepping stones. It does not wait for
  anything he is doing.
- **How it plays out:** if he is throwing at the crystals at that moment, the line opens between two throws. The next F
  press meets a dialogue, so nothing is thrown.
- **The probe:** staged, base build, keys only: P.face by the arrow keys, F tapped, the game stepped at 1/30 s.
  - The setup was the well past the tick, his line not yet said, and he waited 0–15 s before the first throw.
  - With waits of 2 s and 3 s, crystals 2 and 0 woke. The third press came while the line was open and launched nothing:
    2/3, with crystal 1 dark. That is the report's result.
  - With a wait of 4 s, the line opened at the second press.
  - With longer waits, the line was already open before the first throw. The probe never read the line, so those rows say
    nothing about the bug.
### B. A ball-key press in a throw's follow-through is dropped (a global change)
- **The code:** `combat.js`, `HeroCombat.update`. While a throw is still in its animation, the method returns before it
  reads the ball key. That covers the 0.20 s follow-through after the ball leaves the hand.
- **The effect:** an F press in that window threw nothing, with no "not ready" sound. A throw at something close (a
  crystal 1.6 m off) comes home before the arm is back, so a quick second press with the aim already on target was lost.
  The attack button (K) already had a 0.22 s buffer for this.
- **Where it shows:** the 50/75 sweep that set his facing by hand (staged, not keys), and a second tap with no turn.
  Turning to the next crystal by the arrow keys usually outlasts the window: the base woke 37/37 staged cells that way
  (25 spots within 0.6 m of (7.4, -4.6), plus Aggressive and 1/60 s cases).
- **Can be dropped alone** if action-feel review rejects it (the recipe is in the report to the coordinator).

### Which one, if either
- **Against A:** the chain's own script, `tests/playthrough/02-prologue-cave.mjs`, waits for `w71_lean` before it throws.
  If ORDER-110's run-only copy kept that wait, the line had already been said and A could not happen there. The report's
  picture (`captures/ch1-110/orderB-two-lit.jpg`) shows the two toasts and no dialogue box.
- **Against B:** with arrow-key turning, B did not show in 37 staged cells on the base.
- **To settle it:** get ORDER-110's scripts (`lba3-bench/ch110/`), or re-run on the test machine logging `G.state` and the
  ball's launch count at each press.

### Not the cause
The crystals' hit spheres (`tNodes`, r 0.85), the pedestals and the aim assist are unchanged. In every probe, every throw
that left his hand woke the crystal he faced.

## The changes
1. **A, the line waits** (`story/well71.js`).
   - `w71_lean` is not started while the ball is out, while a throw is under way, or within 1.5 s of the last one.
   - Once he stops it is said as before, once, and its flag and the journal's `pr_growth` are set as before.
   - If Sendell comes first, the line is never said, as on the base.
2. **B, the press is kept** (`combat.js`, `ballAgain`).
   - A ball-key press in the follow-through is remembered on its own timestamp, so it never overwrites a buffered attack
     or dodge.
   - It throws once the arm is back and the ball is in hand, within `COMBAT.buffer` (0.22 s) of the press.
   - It never recalls the ball. If F is still held, it charges.
   - It is cleared wherever the buffer is: dialogue, pause, a load or a block.
3. **A sign after a miss** (`story/well71.js`, `aimStep`). This applies while the tick is gone, Sendell is unheard and a
   crystal is still dark.
   - A throw from the recess that comes home with no crystal woken makes the dark crystals glint with a few cyan sparks.
   - After two such throws in a row comes one line: "Face a dark crystal straight on, then throw the magic ball ({ball key})." (the key as bound, e.g. Alt or F)
     The Hebrew is in `text/he/well71.js`, packed into `he-text.js`.
   - The line comes at most once in 25 s, and the count resets on a wake, on leaving the recess and on a load.
   - Nothing new is saved. It is off under `?node308=old` and under `?wellnodes=old`.

**Saves:** no new or changed flag. A save made after the second crystal loads with two awake and the count at 2. The
third crystal then wakes on the first throw, and Sendell is called once.

## Checks
`SERVE=1 node tests/node-308.mjs` is new. Its flags are staged; the throws, turns, lines and reloads are the game's own
keys, and game time is stepped. It runs `?node308=old` in a second browser. Its results are in the commit that adds it.

- **A:** his line falls due between the second and the third press.
  - Now: all three presses are made in play and throw, all three crystals wake, and Sendell is called exactly once.
  - If he stops after two, the line is said once, within 2 s, and the third crystal then wakes.
  - Under `old`: the third press meets the dialogue, giving 2/3.
- **B:** a second tap in the follow-through gives two throws now and one under `old`.
  - One tap is still one throw.
  - A press held from the follow-through still charges.
- **Misses:** each miss makes the dark crystals glint, the line comes after the second, and it does not repeat straight
  after. There is no line under `old`.
- **Regressions:** the order from (7.1, -4.6), and a save between the second and third crystal.

**Picture:** `captures/node-308/miss-hint.png` shows the line after two misses. It is automated runtime only (SwiftShader),
not checked on the GTX 1050 or by a person.

**Test setup:** the disk was full, so these runs used a sparse checkout of the worktree. `lba3/assets` and `lba3/art` were
symlinked to the main checkout's copies, which are on the same branch.

**Other suites run on this change** (same setup, SwiftShader):

| Suite | Functional | Errors | Verdict |
|---|---|---|---|
| `SERVE=1 node tests/well-71.mjs` | 31 / 31 | none | PASS |
| `SERVE=1 node tests/combat.mjs` | 84 / 84 | none | PASS |
| `SERVE=1 node tests/ball-close.mjs` | 6 / 6 | none | PASS |
| `node tests/dialogue-check.mjs`, after `node tools/he-bundle.mjs` | — | — | PASS |

## Open
- **Global change, needs review:** change B alters how every F throw feels, so action-feel should review it. A press in
  the last 0.2 s of a throw now throws again once the ball is back.
- **Not re-tested on the test machine:** the 1-in-5 rate has not been re-run on the GTX 1050 by played input.
