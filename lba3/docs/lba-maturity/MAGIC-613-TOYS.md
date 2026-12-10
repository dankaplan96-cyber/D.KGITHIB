# MAGIC-613 proposal 2: toys that answer the magic ball

The user picked proposal 2 of `MAGIC-613.md` on 10.12: small things in the busy hubs that react when the magic ball
hits them, just for fun. No reward, no text, nothing saved. Registry row 310.

**Switch.** On by default. `?magic613b=old` turns it off: kit147 is not fetched, no toy is placed and `ballHitTest`
behaves as before. The toys write nothing to a save, so old saves load either way.

**Evidence.** Automated runtime only (SwiftShader): headless Chromium at 960×540, deviceScaleFactor 1, Twinsen posed by
script and the ball thrown by key. Nobody played.

## The toys

Four a hub, ORDER-147's kit (`assets/poly/kit147.json`, `KIT-147.md`). Each stands against a drawn house wall on a
street the player walks, on level ground, out of every door's way and away from people, exits, zones, searches, signs
and story targets.

| Hub | Toys (offset in m from the hub's anchor) |
|---|---|
| Citadel town (anchor: the well) | tin cans on a crate (-18.8, -1), cooking pot (-3.5, 23.5), cockerel weathervane (-25, 11.2), bell post (10.3, 28.8) |
| Zeelich street (anchor: the street's middle) | wind chimes on a post (-6.3, -13.5), cooking pot (7.6, 8.6), tin cans (-10.5, 11), bell post (10, 16) |
| Kesh (anchor: the middle of its house doors) | fish weathervane (0, -11.7), cooking pot (-11.9, 4.2), three clay pots on a slab (-2.4, 12.5), bell post (13, 10.6) |
| Lhar (anchor: the village's middle) | fish-drying rack (15.5, 10.4), cooking pot (-14.5, 4.5), cockerel weathervane (12.6, 2.4), ice lantern on a house wall (-1.8, -13.5) |

The offset is where the toy is looked for. It stands at the nearest good place within 2.5 m. Lhar first had a bell
post too, but its eaves come down to 2.3 m, so it has a weathervane there instead.

## What happens on a hit

The ball is answered as a crate answers it: the material's knock and sparks, then it comes home. The toy moves and
plays one short sound that the game already has:

- **Pot, chimes, fish, lantern:** they swing on their hooks. The push comes from the ball's direction and dies away in
  about 1.5 s. Sounds: pipe knock, ring, rope creak.
- **Bell:** it swings and its clapper lags behind. Ring.
- **Weathervanes:** they spin, slow down and turn back to their heading. Gear clack.
- **Tin cans:** they tumble off the crate, bounce and roll, then hop back after about 4 s. Rattle.
- **Clay pots:** they rock on their front feet. Put-down knock.

The ball counts as striking a toy, as it counts a crate, up to 1.3 m over the ground. The lantern also counts when the ball
knocks the wall under it. A thrown ball rises past knee height for its first metres, so from close range it would fly
over the low toys (the cans and the clay pots). Those two also answer when the ball bounces off the wall above them or
the ground beside them, within 0.6 m. For that, `actors.js` now writes where each bounce happened into the ball's contact
list. The new fields are `x, y, z`; nothing else changed there.

Toys are not ball targets: there is no aim marker and throws are not bent toward them. A toy can be hit again after
0.35 s.

## Cost

The fixed pieces of each area are one merged static mesh, which goes into the draw batches. The moving parts at rest are
one more merged mesh. Only while a toy moves are its area's parts drawn separately. The live group is hidden again
once every toy is still.

Colliders: the kit's first collider box for the pot, cans, vanes, bell, chimes and fish rack (block, not standable,
seen through). The clay pots and the lantern have none.

Draw calls in Citadel (run 3). The game camera is in each toy's throwing pose. Each figure is the median of 5 rendered
frames. "Old" is `?magic613b=old` in the same pose but in a second page load.

| Pose | Old | Toys still | One toy moving |
|---|---|---|---|
| cans | 99 | 101 (+2) | 121 (+22) |
| pot | 209 | 212 (+3) | 228 (+19) |
| weathervane | 221 | 222 (+1) | 242 (+21) |
| bell | 122 | 127 (+5) | 148 (+26) |

At rest, the toys cost +1 to +5 calls. Some of that may be noise between the two page loads: the same poses differed by
up to 8 calls between runs 2 and 3. While any toy of the area moves, every moving part in the area is drawn on its own,
with shadow passes, so the cost is about +20 for the few seconds of the motion. Per-toy rest meshes would bring that
down, at one more draw per toy at rest. Not done.

## Checks

All checks are automated runtime only (SwiftShader). Picture names use `desert` for Kesh and `hamalayi` for Lhar.

- `node tests/module-parse.mjs`: PASS (601 files), after the last edit.
- `SERVE=1 node tests/magic613b.mjs`: the one probe. One browser at 960×540, deviceScaleFactor 1. Each throw is
  Normal first, then Aggressive and Athletic only if it missed.
  - **Run 1, full** (`captures/magic613b/run1.log`, `report-run1.json`).
    - 4 of 4 toys placed in every hub.
    - 12 of 16 toys answered the throw. Lhar's weathervane answered only the Aggressive throw.
    - Missed: both tin cans, the clay pots and the lantern (the ball went over or under them).
    - The before pictures were covered by the "Start a new game?" box, and the draw calls were read wrongly (counts
      that kept adding up). Both were fixed in the probe.
  - **Run 2** (`run2.log`), after the hit volumes were widened. Throws only at Citadel's four and the three that missed:
    - the lantern: PASS (Normal throw);
    - the cans and the clay pots: still missed.
  - **Run 3** (`run3.log`, `report.json`), after the bounce knock was added. Throws only at Citadel's four, the Zeelich
    cans and the Kesh clay pots:
    - all PASS on the Normal throw (the cans and the clay pots answered the bounce off the wall);
    - the ball came home every time;
    - the old load: in play, with no toys in any hub;
    - VERDICT PASS.
  - Every toy has been seen to answer, with its own sound and with motion, in at least one run. Twelve of them are on
    run 1's code, before the hit volumes grew; the volumes only got larger.
- Pictures, `lba3/captures/magic613b/`: `<hub>-<toy>-after.jpg` (toys at rest), `-struck.jpg` (just after the hit),
  `-before.jpg` (`?magic613b=old`, the same camera).
- Not run, on the caller's instruction: feedback-guard and broad suites.
- Not run at all: a stuck sweep around the toys, and any play by a person.

## Code

- `src/game/toys613.js` (new): plan, placing, hit test, motion.
- `src/game/props613.js`: kit147 added to the kit bridge, for the four hubs, behind the switch.
- `src/main.js`: import; build at boot (Citadel) and after each region build; `ballHitTest` asks the toys after the
  story's targets; `update(dt)` each frame.
- `src/game/actors.js`: a ball contact also records where it happened (`x, y, z`).
- `tests/magic613b.mjs` (new): the one probe.

## Open

- Placement is checked by pictures only, in a new game's state. No stuck sweep was run around the toys. The toys stand
  against walls with small colliders or none.
- Lhar's weathervane answered only the Aggressive throw from the probe's pose (run 1). Its pole is thin; the Normal
  throw missed it. The probe's new game had no magic there, so the ball was a dud. Not fixed.
- The draw cost while a toy moves is about +20 calls (see Cost).
- Regions are built once and kept, so the toys are placed once per area. A second build of the same area is skipped.
- Nobody has played it. Whether it is fun is a judgement for players.
