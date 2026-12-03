# NODE-308: the well's third crystal "did not wake", and no sign of a miss

**The report:** ORDER-110 (`docs/lba-maturity/CH1-HAND-110.md` on `local/order-110`). On the test machine (GTX 1050), with
the crystals thrown at in the order 2 → 0 → 1, 1 run in 5 woke only two of them. The third throw, at crystal 1, came from
around the recess's spot (7.4, -4.6). The objective read "Wake the three dark crystals 2/3", and the player got no sign
that anything had gone wrong.

**Base:** `ccr-c1c2c4b9-dep6ed` at 9ca28660. **Escape:** `?node308=old` restores both parts of the old behaviour.

## The cause: the press was dropped, so there was no throw

The ball did not miss. The F press threw nothing.

- `src/game/combat.js`, `HeroCombat.update` (base lines 461-465): while a throw is still in its animation, the method
  returns before it reads the ball key (base lines 470-476). That covers the 0.20 s follow-through after the ball leaves
  the hand, from 0.16 s to 0.36 s after the press. An F press in that window was lost: no throw and no "not ready" sound.
- From the recess, crystal 0 is about 1.6–2 m away. The ball's flight there (0.12 s), the hit (0.07 s) and the return take
  less time than the arm's follow-through. So the ball is back in hand while the arm is still finishing.
- A player who turns to the next crystal and presses again at once lands in that window. In the order 2 → 0 → 1, the throw
  that follows crystal 0 is the third one.
- The attack button (K, with the ball equipped) already had a 0.22 s press buffer (`COMBAT.buffer`). From the same spot
  it woke all three. Only the ball key had no memory.

**Not the cause:** the hit test (`tNodes`, r 0.85), the pedestal and the aim assist. Across 75 staged cells, every throw
that left the hand woke its crystal: spots within 0.6 m of (7.4, -4.6), and facing -0.25, 0 and +0.25 rad off the
crystal. They are unchanged.

## Reproduced (staged, deterministic)

The flags were set to the well past the tick, and he stood at each spot. Each crystal was faced with the arrow keys, F was
tapped, and the game was stepped at 1/30 s. The next press came as soon as the ball was back in hand. The script is the
same as `tests/well-71.mjs`'s crystal loop.

- **Base:** 50/75 cells woke all three. In every failure the press fell in the follow-through and nothing was launched.
  At (7.1, -4.6) the run gave 2/3, with crystal 1 left dark, the same as the report.
- **Inferred match:** P.go's 0.6 m tolerance puts the test machine's player anywhere within reach of the spot. I take the
  report's run to be this one, but its script is not in the repository, so the match is not confirmed.
- **After the fix:** 75/75.

## The fix

1. **The press is kept** (`combat.js`, `ballAgain`). A ball-key press during the follow-through is remembered on its own
   timestamp, so it never overwrites a buffered attack or dodge.
   - It throws once the arm is back and the ball is in hand, within `COMBAT.buffer` (0.22 s) of the press.
   - It never recalls the ball.
   - If F is still held, it becomes a charge, as any held press does.
   - It is forgotten wherever the buffer is: dialogue, pause, a load or any other block.
   - **This applies to every F throw in the game, not only in the well.**
2. **A miss shows** (`story/well71.js`, `aimStep`). The tick must be gone, Sendell not yet heard and a crystal still dark.
   - A throw from the recess that comes home with no crystal woken makes the dark crystals glint: a few cyan sparks over
     each one.
   - After two such throws in a row comes one line: "Face a dark crystal straight on, then throw the magic ball (F)."
     The Hebrew is in `text/he/well71.js`. The line comes at most once in 25 s.
   - The count resets on a wake, on leaving the recess and on a load. Nothing is saved; there is no new flag.
   - It is off under `?node308=old` and under `?wellnodes=old`.

**Saves:** unchanged. The `nodes` count and the `w71_nodes` bits load as before. A save made after the second crystal
loads with two awake and the count at 2, and the third then wakes on the first throw.

## Checks

| Command | Result |
|---|---|
| `SERVE=1 node tests/node-308.mjs` (new; staged flags, input by keys, game time stepped) | see the run in the commit message |
| `SERVE=1 node tests/well-71.mjs` | see the commit message |
| `node tests/dialogue-check.mjs` after `node tools/he-bundle.mjs` | PASS |

`tests/node-308.mjs` checks:
- The order 2 → 0 → 1 at the failing spot: three presses, three launches, three crystals awake. Sendell is called exactly
  once.
- Six spots within 0.6 m of the recess's spot give the same result.
- One tap is one throw.
- F pressed again in the follow-through and held becomes a charge.
- The game's own save after the second crystal works.
- Two misses: the glints, the line after the second, and no repeat straight after.
- Under `?node308=old`, a separate browser gives the report's 2/3 and no line.

**Picture:** `captures/node-308/miss-hint.png` is automated runtime only (SwiftShader): the line after two misses in the
recess. It was not checked on the GTX 1050 or by a person playing.

**Test setup:** the disk was full, so these runs used a sparse checkout of the worktree. `lba3/assets` and `lba3/art` were
symlinked to the main checkout's copies, which are on the same branch.

## Open

- **Global change, needs review:** the `combat.js` change alters how every F throw feels, so action-feel should review it.
  A press in the last 0.2 s of a throw now throws again once the ball is back, where before it did nothing.
- **Not tested by hand:** the 1-in-5 rate on the test machine has not been re-run there.
