# TALKFIX-2012: old failures in desert-bar and rooms161-temple

Base: `origin/ccr-c1c2c4b9-dep6ed` at 1c808f45e (v246). Branch `local/talkfix-2012`.
All seven failures were stale checks in the tests. The game was right each time, so the game is unchanged and there
is no `?talkfix2012=old` switch. No lines, characters or story changed.

## tests/desert-bar.mjs: 4 talk failures

| Check | What the run showed (base) | Cause |
|---|---|---|
| Safi on her round, chapter 4 | `safi4: "talked"`, no line heard | Her line goes over her head |
| Lio in the dormitory | `t: "talked"`, no line heard | Same |
| Safi in chapter 8 | `safi: "talked"`, no line heard (Jorr's box line was heard) | Same |
| Tamu in the epilogue | `epT: "talked"`, no line heard | Same |

**Cause (stale test).** The suite was written on 8.11. Since P116 (24.11, `walkers.js` Remarks), a minor resident's
one short line (95 characters or fewer, three sentences at most) shows over their head instead of in the box.
`Remarks.talk` swaps `game.say` for a recorder while the talk runs, so the suite's own wrapper on `game.say` never heard
those lines. All four characters are minor residents and their lines are short:

- Safi: `rs_safi_kdry`, `rs_safi_kevac`
- Lio: `ih_joss_dry`
- Tamu: `rs_tamu_khome`

Each one was spoken in the game. The players were where the test expected them, and the talk started every time
(`talked`, never `no-dialog`). The lines and their chapter gates were right too.

**Fix.** `said()` now uses the shared `tests/lib/heard.mjs` hearer (SMALLFIX-27-11, #67). It hears the box and the
over-the-head remark, so the checks and their expected lines stay as they were.

## tests/rooms161-temple.mjs: 3 failures

| Check | What the run showed (base) | Cause |
|---|---|---|
| 2: the park door | in and out both worked; the door at desert-local (49.7, −83.5), the check wanted exactly (49.7, −83.8) | DESERT-1812 b/D6 moved the door |
| 2: downstairs ↔ the maze | `no exit to bumaze` | TEMPLE-163 sends the court's stair to the old last room first |
| 3: butemple walk | 3 of 7 spots `timeout`, `legs 0` (no path) | TEMPLE-163 took away the ramp to the low floor |

**The park door (stale).** `temple161plan.js` takes `PARK_DOOR` from `desert1812plan.js DOOR1812`: the low door under
the new front's stair, 0.3 m in front of the door's face so he can reach it. `?desert1812=old` still gives (49.7, −83.8).
The check now reads `PARK_DOOR` from the plan and compares within 0.1 m.

**The maze (stale).** With TEMPLE-163, the stair in the snakes' court leads into `bu_old`. The maze is through that
room's east door, and the maze's way back still comes up the stair into downstairs. With `?temple163=old`, the stair
goes straight to the maze.

The check now does this when downstairs has the `bu_old` exit:

1. Walk to the court.
2. Go down into `bu_old`.
3. Go on into the maze.
4. Go back up into downstairs.
5. Climb back up to where he came in.

The later chains still start where they did before.

**The walk downstairs (stale).** The east floor and the court lie 11 brick layers under the landing. TEMPLE-163
replaced the ramp with a rail, a "RAMP GONE · USE THE LINE" board, the cart and the Project's ladder. The ladder is open
from chapter 5 (`past()`). The test's walk only steps one layer at a time over the plan's cells, so it found no path.
A player takes the ladder or the cart. `tests/temple163-cart.mjs` part 4 checks the ladder up and down.

`TT.walk` now does what a player does when there is no walk to a spot. If the ladder is open, he walks to its top or
foot, presses E (`ladderDown` / `ladderUp`), and walks on from there. The room's result lists `ladder: true` where he
used it.

Two smaller fixes in the same helpers:

- If the usual walk finds no way, it tries again without treating the doorway he just came in by, or the one beside
  the spot he is walking to, as a stairwell to go round. He arrives inside a doorway's margin, so the first try found
  no path out of it. The usual walk is still tried first, so the rooms that passed before walk the same way.
- `TT.out` reads a remark that stops the walk, then walks on once, as `P.enter` does. In `bu_old` that remark is "I
  remember this room."

## Checks

All runs were on the RTX 4060 desktop, using `SERVE=1 node --import …/pw-hook/register.mjs`, one browser at a time.
These are automated runtime checks only, run in SwiftShader. No pictures were taken, because nothing in chapters 1–4
changed.

| Test | Before (base) | After |
|---|---|---|
| desert-bar | FAIL (4 functional), 14 passed | PASS, 18 passed, 0 failed |
| rooms161-temple | FAIL (3 functional), 16 passed | PASS, 19 passed, 0 failed |
| life165 | | PASS, 34 passed |
| desert-life | | PASS, 30 passed |
| residents | | PASS, 204 passed |
| module-parse | | PASS (782 files) |
| chapter4 | | FAIL (2 functional), 59 passed: see below |

**chapter4.** It was run twice on this branch, which changes no game file.

- First run: 59 checks passed, including both disc checks. It was then cut off by my 1500 s time limit, while other
  agents' tests were loading the machine.
- Second run: 59 passed and 2 failed: "two warm discs open (2/3)" and the Save & quit check that follows it.
  After them, cold = 2 and `s = [false, true, false]`. This means the throw at warm disc 0 hit a cold disc on the way.
  The test's own comment calls this a known throw flake, "1 of 4 runs" on the base (LAZY-REGIONS QA).

The two failures are not caused by TALKFIX-2012.

`feedback-guard` was not run, because no chapter's progression changed: only the tests changed.

## בעברית

כל שבע הנפילות היו בדיקות שהתיישנו. המשחק עצמו לא שונה.

- **ספי, ליאו ותמו.** השורות שלהם קצרות, ולכן מאז P116 הן מופיעות מעל הראש במקום בתיבה. הבדיקה הקשיבה רק לתיבה.
  עכשיו היא שומעת גם את מה שנאמר מעל הראש.
- **דלת הפארק.** DESERT-1812 הזיז אותה ב־0.3 מ'. הבדיקה קוראת עכשיו את המקום מהתוכנית.
- **המבוך.** מאז TEMPLE-163 המדרגות מובילות קודם לחדר הישן, ומשם ממשיכים למבוך.
- **ההליכה למטה.** TEMPLE-163 הוריד את הרמפה, ולקומה התחתונה יורדים בסולם או בעגלה. הבדיקה יורדת עכשיו בסולם, כמו
  שחקן.
