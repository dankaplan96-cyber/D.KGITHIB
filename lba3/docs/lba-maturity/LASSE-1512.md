# LASSE-1512: the ball's aim guide only while aiming; one press, one jump (`?aimline=old`, `?jumprep=old`)

A tester's first impression, 15.12: "I am a little annoyed with the aim-lines for ball throwing and the continues jumping
ability". The owner chose: (1) the ball's guide shows only while Twinsen is actually aiming (the throw button held, or
locked on a target), thinner and more subtle; (2) a held jump key is one jump, a new jump wants a release and a new
press, and a short rest (0.15–0.25 s) after a landing before the next jump. Height, length, speed, weight and game speed
unchanged.

Branch `lasse-1512` from `ccr-c1c2c4b9-dep6ed` at 81bb1dfc7. Evidence: **automated runtime only (SwiftShader)**,
headless Chromium, the game stepped by the tests. Nobody played this and no real pad was used; no clips.

## What the build did before (measured, `tests/lasse-1512.mjs` with `OLD=1`, on the base tree)

| | measured on base |
|---|---|
| Ball guide (9 dots on the arc + a ring where it lands, `MagicBall.preview`) | shown only while a throw is charging (the throw button held past 0.2 s): F, the pad's Y, the mouse's left button. **Not** shown while walking with the ball (keyboard, pad stick, Normal and Athletic), not while locked on (L, R3) |
| Guide size | dots r 0.05 m, opacity 0.55; ring 0.16–0.24 m, opacity 0.7 |
| Space held 3 s (60 and 30 fps frames), A held 3 s | 1 jump each: `pressed()` is edge-triggered, a held key never repeated |
| **A second press 0.13 s after a standing take-off** | **a second jump in the air: 2 take-offs, apex 1.53 m** (one jump: 1.14 m). The 0.09 s crouch before a standing take-off kept the 0.12 s coyote grace alive, so a quick double tap re-launched him mid-air |
| Pressed again on the landing frame | the next jump started one frame later (0.017 s; take-off after the 0.09 s crouch, 0.117 s) |
| A tap in the air 0.32 m above the ground (`jumpBuf`, 0.15 s) | jumped on the landing frame |
| Space mashed every 0.1 s for 4 s | 10 take-offs (double jumps included) |

So the "continuous jumping" was not a held key: it was the instant re-jump on landing (the air press kept for the
landing), and the mid-air double jump from a quick double tap.

## What changed

`src/game/actors.js`
- `AIMLINE` (exported), `JUMPREP`, `JUMP_REST = 0.2`, `JUMP_KEEP = 0.12` beside the other switches.
- `MagicBall` constructor: with AIMLINE the dots are r 0.038 m at opacity 0.42 (were 0.05 / 0.55) and the ring
  0.175–0.225 m at 0.5 (was 0.16–0.24 / 0.7). A first try at 0.03 / 0.32 was all but invisible on the arena's light
  floor in the drawn picture, so it was raised. `plan`, `aimPoint`, `launch` and `preview`'s arc untouched.
- `Hero.takeOff` (JUMPREP): ends the coyote grace and the buffer, sets `fromJump`. (No key latch: `Input.pressed` is
  already an edge, so a held key was one jump on base; a latch could swallow the first press after a dialogue.)
- `Hero.update` (JUMPREP): `jumpRest` counts down; landing from a jump (`fromJump`) starts `jumpRest = JUMP_REST` and a
  press kept from the air waits for it (`jumpBuf = rest + JUMP_KEEP`, so a long 30 fps frame at the rest's end does not
  drop it); landing from a fall without a jump is as before (a kept press jumps on the landing). Athletic's press on
  the ground in the rest is kept the same way and jumps when the rest ends. Other behaviours unchanged (only Athletic jumps,
  as before).
- No saved field; old saves load as they did.

`src/game/combat.js`
- `AIMLINE` (the same switch, local: combat.js is imported by actors.js).
- `Targeting.guide(aimDir)`, called at the end of `Targeting.update` (once a frame, after the hero and the ball): while
  locked on with the ball the weapon in hand and ready (not mid-strike or dodge, the ball idle or in the wind-up),
  `MagicBall.preview` along the lock; otherwise hidden. While charging, `HeroCombat.stepThrow` draws it as before (never
  twice in a frame).
- `Targeting.hide()` (on leaving play: dialogue, menus, cut-scenes) also hides the guide.

The hop-pack (`jetpack.js`) reads `down('action')` / `pressed('action')` itself and was not touched.

## After (measured, `tests/lasse-1512.mjs`, new mode)

| | new | old (`?aimline=old&jumprep=old`) |
|---|---|---|
| Walking with the ball (keyboard Normal / Athletic, pad stick) | no guide | no guide |
| F held / Y held / mouse button held (Modern, cursor aim) | guide; let go: thrown, guide gone | the same |
| Locked on (L / R3), nothing held | guide along the lock | none |
| Sword in hand, locked | no ball guide | none |
| Dialogue while locked | hidden | (none shown) |
| Locked: F / Y throw at the lock and hit the dummy; pad X with the ball: the fists' jab, ball stays | yes | yes |
| Space held 3 s at 60 / 30 fps, A held 3 s | 1 / 1 / 1 | 1 / 1 / 1 |
| Second press 0.13 s after a standing take-off | 1 take-off, apex 1.136 m | 2 take-offs, 1.53 m |
| Pressed on the landing frame: landing → next jump start | 0.217 s (30 fps: 0.233 s) | 0.017 s (30 fps: 0.033 s) |
| Pressed 0.1 s / 0.3 s after landing: landing → jump start | 0.216 s / 0.317 s (at once) | 0.117 s / 0.316 s |
| Tap in the air 0.32 m up: landing → jump start | 0.216 s | 0.000 s |
| Mashing every 0.1 s for 4 s | 4 jumps | 10 |
| Standing apex, running apex, running length | 1.136 m, 1.136 m, 3.27 m | the same |
| Hop-pack: Space held from the ground | 1 jump, pack lit 77 frames, 2.43 m up | the same |
| Hop-pack: let go in the air, pressed again | lit 36 frames | the same |
| One guide frame (`preview`) | 0.14–0.16 ms (SwiftShader's CPU; now also every locked frame with the ball) | 0.22 ms, charging only |

## Tests

All `cd lba3 && SERVE=1 node tests/X.mjs`, one browser at a time, automated runtime only (SwiftShader). Base = the
untouched tree at 81bb1dfc7 (a second worktree). The suites below ran on the commit before the latch was removed and
the guide raised to 0.038 / 0.42 (neither touches them) unless marked final.

| suite | this branch | base |
|---|---|---|
| `lasse-1512` (new; final code) | 19/0 PASS | — (the new-mode checks fail on base by design) |
| `lasse-1512` `OLD=1` (`?aimline=old&jumprep=old`) | 14/0 PASS | 13/1 with the first draft of the test (its one failure was the double jump, now an `[old]` expectation) |
| `pad-1412` | 26/0 PASS | — |
| `controls` (final code) | 96/1: camera stairs, the same as base | 96/1, the same (PAD-1412's row lists it too). An earlier draft with a key latch ran 95/2: "classic ball: the same landing at 30 fps" in Athletic 0.17 m off (limit 0.15; base 0.09); with `?jumprep=old` and with the final code 0.09 again. The 60 fps tap itself moved 8.38 → 8.34 m between runs with different earlier histories: the check sits near its limit and follows the idle pose at the release |
| `jetpack` | 46/2 | 46/2, the same two: the depot fence (he is left in Normal, `beh: 'normal'`, so Space never jumps: the test's own set-up) and the cost check (worn +12 calls, lit +14 over off: the same numbers on base) |
| `jumpreach` (the cliffs' stones, the old mill's stair-stones, the installation's stepping stones, the goats' ledges, by P.hopTo) | 6/0 PASS | — |
| `jumpview` | 4/0 PASS | — |
| `wall512-jump` | 7/0 PASS | — |
| `wade-1412` | 5/1 | 5/1, the same check 5 (moved 68.96 m from the shallows in 5 s of play) |
| `ball-close` | 6/0 PASS | — |
| `combat` | 84/0 PASS | — |
| `anim-combat` | untested: it does not take `SERVE=1` and needs a plain http server, which this session's permissions refused | — |
| `module-parse`, `dialogue-check` | PASS | — |

Pictures (the play camera, drawn, 960×540): `captures/lasse-1512/{old,new}-charge.jpg` (F held) and
`{old,new}-locked.jpg` (L, nothing held: new shows the faint dots toward the dummy, old none). No clips.

No new English text (nothing for `he/`). Captures restored after each suite (`git checkout -- captures/`).

## Open

- The guide is now shown **more** than before in one case: locked on with the ball in hand (before: only while
  charging). That is the owner's rule; with the sword or another weapon in hand the lock shows no ball guide (a choice
  the owner did not make explicitly).
- The tester's "aim-lines" may have meant the charging dots themselves (the only guide the build drew); they are now
  thinner and fainter but still shown on every held throw, as the owner asked.
- Jumping is Athletic's only, as before ("available in every stance" read as "as now": Normal's Space is the hop
  gesture, Aggressive's the strike, Discreet's the crouch; none changed).
- A press during the rest is kept and jumps when it ends (no lost press); a player who taps once on landing gets a jump
  0.2 s later. If that reads as lag, the rest can go to 0.15 s (`JUMP_REST`).
- Not played by a person, no real pad, no clips; "a route that needed quick repeated jumps" checked by the suites that
  climb by jumps (below), not by hand.
