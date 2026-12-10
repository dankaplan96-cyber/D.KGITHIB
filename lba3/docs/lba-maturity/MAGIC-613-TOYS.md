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
and story targets. In Citadel they also stay 1.6 m plus their own size from the trodden ways (`world.js` PATHS) and clear of
the town's dressing (`W.cityDress.items`). Run 4 found the pot and the cans standing on two of those ways, and the cans'
crate in the well's flower buckets.

| Hub | Toys (offset in m from the hub's anchor) |
|---|---|
| Citadel town (anchor: the well) | tin cans on a crate (9.6, -17), cooking pot (-11.4, 26.4), cockerel weathervane (-25, 11.2), bell post (10.3, 28.8) |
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

Draw calls in Citadel, run 6, with the final places. The game camera is in each toy's throwing pose. Each figure is the
median of 5 rendered frames. "Old" is `?magic613b=old` in the same pose but in a second page load.

| Pose | Old | Toys still | One toy moving |
|---|---|---|---|
| cans | 107 | 110 (+3) | 130 (+23) |
| pot | 217 | 209 (-8) | 232 (+15) |
| weathervane | 220 | 223 (+3) | 239 (+19) |
| bell | 122 | 132 (+10) | 148 (+26) |

At rest, the toys cost between -8 and +10 calls across runs 2 to 6. The "old" figure was the same in every run, but the
toys-on "still" figure moved: 230 → 222 at the weathervane pose and 132 → 127 at the bell pose. The cause is not
established. One possibility is that the previous toy's parts were still being drawn one by one when "still" was read. While any toy of the area moves, every moving part in the area is drawn on its own,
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
  - **Runs 4 to 6** (`run4.log` to `run6.log`, `report.json` = run 6). Citadel only (`HUB=citadel`), after the pot and
    the cans were moved off the paths (run 4) and then the cans out of the flower buckets (runs 5 and 6). In run 6:
    - all four are placed and all four answer the Normal throw with their own sound and motion;
    - the old load has no toys;
    - VERDICT FAIL on one check only: 3 s after the hit on the cans, the ball was still flying home (`return`), not
      yet caught. It was not run again.
  - Every toy has been seen to answer, with its own sound and with motion, in at least one run. Citadel's four ran on
    the final code (run 6). Nine toys elsewhere ran only on run 1's code: the Zeelich chimes, pot and bell; the Kesh vane,
    pot and bell; the Lhar fish rack, pot and vane. Their hit volumes have only grown since, and their places have not
    changed.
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
  throw missed it. By then the probe's ball seems to have run out of magic (it played as a dud). Not fixed.
- The draw cost while a toy moves is about +20 calls (see Cost).
- Citadel cans, run 6: the ball had not come home 3 s after the hit. Not checked further.
- Zeelich, Kesh and Lhar are kept clear by the region's own rules (`regionKeep`, `R.smallThings`), not by path lines. Judged
  from the pictures, no toy stands on a walking line there.
- Regions are built once and kept, so the toys are placed once per area. A second build of the same area is skipped.
- The bounce knock for the cans and clay pots ran only with a magic ball. That a dud's bounce triggers it too is from
  reading the code (a dud also records its bounce), not from a run.
- A hit on cans that are already scattered still plays the rattle, though they do not move again. Left as is.
- Old saves: the toys write nothing to a save. This is from reading the code; no old save was loaded in a run.
- Nobody has played it. Whether it is fun is a judgement for players.
