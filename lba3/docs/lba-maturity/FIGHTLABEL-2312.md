# FIGHTLABEL-2312: the fight's one long frame (23.12.2026)

Registry row 455. STUTTER-2212 left one frame of about 70 ms in every measured fight (RTX 4060, quiet PC). What it is, was
written down before anything was changed.

## 1. What it is

Throwing while the ball is still out makes the weapon's label (`#weapon`, bottom right) flash and opens its strip of weapons for
the first time. A Chrome trace: the page lays the label out (8 to 21 ms), Chrome's graphics process then builds a program to draw
it (86 to 98 ms, on its worker thread), and the game's own picture waits behind it. Not our script, not a garbage collection.

One part changed at a time (`labeltest.mjs`; the same label, one run each, other work on the PC):

| Drawn with | Longest frame | Program built |
| --- | --- | --- |
| everything | 82 ms | 86 ms |
| a letter for the fist's emoji | 88 ms | 90 ms, and no layout over 2 ms |
| no flash | 124 ms | 121 ms |
| no rings round the strip's signs | 43 ms | 22 ms |
| no strip | 20 ms | none |
| nothing shown | 19 ms | none |

A second run of each part, 23.12 at noon: a letter 78 ms (program 82), no flash 92 (97), no drawn signs 98 (102), **no rings 20 (16)**, the
rings as a border 22 (14). So it is the rings round the strip's signs, a `box-shadow` on a circle. The emoji's font is only the
layout; the flash is nothing. (The first table's "no rings" run still had a frame of 43 ms; the second did not.)

A border instead of the shadow would need no big program, but it does not look the same: 6 % of the strip's pixels differ at 1x, by up
to 46 of 255 (1x, 1.25x and 1.5x, on a dark and a light ground; the shadow against itself: none). Not taken; the look stays.

## 2. The cure

`src/game/hudwarm.js`: while the game loads, a copy of the label with its strip open and every sign in it lies over the loading
picture at an opacity of 0.002, and goes as soon as the browser says it was painted (Element Timing; where it cannot say, two
frames and 1.5 s). The weapon selector's ring lies there with it (section 3). The label and the ring themselves are not touched.
It is done once, as the page loads, before the title: New Game and Continue both come after it. `?fightlabel=old`: as before. Test:
`tests/fightlabel2312.mjs`.

RTX 4060, 1366x768, Chrome, **two other test browsers running**: a first look, not the final numbers.

| First opening of | Runs | With the cure: longest frame | Program built | Without: longest frame | Program built |
| --- | --- | --- | --- | --- | --- |
| the label's strip, 1x | 5 and 3 | 19, 20, 21, 23, 31 ms | none in any | 117, 136, 275 ms | 113, 119, 175 ms |
| the label's strip, 1.5x | 2 and 1 | 21, 22 ms | none in any | 82 ms | 87 ms |
| the selector ring, 1x | 2 and 2 | 20, 22 ms | none in any | 116, 129 ms | 98, 118 ms |
| the selector ring, 1.5x | 1 and 1 | 34 ms | none | 108 ms | 89 ms |

The copy lay there for 0.46 to 0.65 s under the loading picture, and the browser said each time that it was painted.

**The whole fight, on a quiet PC: decided.** 23.12, 14:54 to 15:09, nothing else running, nine pairs in turn (with and without, then
without and with), the desert's dig, Chrome, 1366x768. No page errors.

| | With the cure | Without |
| --- | --- | --- |
| Longest frame, in the order run | 35, 53, 36, 35, 53, 36, 53, 53, 37 ms | 70, 72, 71, 71, 70, 71, 88, 72, 71 ms |
| Runs with a drawing program built in that frame | 0 of 9 | 9 of 9 |
| Runs with a frame over 100 ms | 0 | 0 |
| Middle frame, and the 99th of 100 | 17.6, 18.6 ms | 17.7, 18.5 ms |

The longest frame is shorter with the cure in every pair, and the two sides do not overlap. The cure's own functions were called 9 times
(2.5 ms) while loading and not once from Continue to the end of the fight. That is all it does: one frame of about 70 ms less, at the
first opening of the strip. The rest of the fight is the same on both sides.

**The desktop app** (a private copy, fresh profiles, the same hour): New Game and Continue work, no page errors, no frame over 50 ms in the
first 8 s in the house and 4 s in the desert. **No gain to see there on this PC:** the label's first opening takes 19 to 20 ms with the cure and 20
without it, the ring's 22 to 24 and 21, and no program was built in either. Why the app does not build it is not known.

Not tried: a slower machine.

**Earlier, on a busy PC, the whole fight could not be judged.** Nine runs a side; the PC's load, noted in the last eight, 58 to 81 % on average. Longest frame, in the order run:

- with the cure 466, 411, 465, 387, 486, 536, 54, 766, 268 ms
- without 89, 216, 106, 88, 320, 769, 72, 467, 968 ms

Over 300 ms: 7 of 9 with, 4 of 9 without. Those frames are far longer than what is cured here, so they hide it. What speaks for the
busy PC: in the profiles the time lies inside functions that do next to nothing (225 ms in `setFromEuler`, 253 ms in `lookAt`, the
second one without the cure), and in the eight runs with a watcher in a process of its own, the watcher often stood still in the same
second (up to 1.2 s), the load at 90 to 100 %; not beside every long frame. What speaks against: the side with the cure had more of
them. An earlier version of this page said that nothing in the cure runs in play, from reasoning. That was wrong: its safety timer
(20 s, for a window that never paints) was not taken back and went off once, 20 s after the game had loaded, doing nothing. It is
taken back now. In the quiet window neither side had a frame over 100 ms, so those long frames were the PC's load. They are nothing the cure
can claim.

## 3. What else first appears in play

Copies of the game's own elements, filled and shown one after another in play, three runs (in the first two the ring was not yet in the
cure). A program that one of them builds is there for those after it, so the three the cloud asked about came first, in two orders.

| Shown | Longest frame | Program built | |
| --- | --- | --- | --- |
| selector ring | 77, 92 ms; in the cure 22 | 79, 93 ms; in the cure none | **added**: the dashed circle in its middle; without it 24 ms |
| talk box | 19 to 20 ms | none | left out |
| boss bar | 19 to 22 ms | none | left out |
| game over | 19 to 29 ms | 18 to 28 ms, two | left out: no long frame, and play has stopped |
| behaviour menu | 19 to 26 ms | 11 to 13 ms | left out: no long frame here; a slower machine may feel it |
| the weapon's strip | 19 to 21 ms | none | in the cure already |
| found object, chapter card | 19 to 21 ms; 64 and 66 once | none | left out: nothing is built; the one run is the busy PC's |
| prompt, life and magic, goal, compass, floating signs, hop-pack gauge | 19 to 22 ms | none | left out |

## 4. What the fight throws away

The places and the shares are measured, the reasons come from reading the code. About 54 MB a second in that fight (14.7 s, sampled at 64 KB; desktop, "dig"). 31 small collections, the longest 3 ms, no full
one: no long frame here. A slower processor pays more for each. The ten largest places, and a proposal each. **Nothing of this is
built.**

| Place | Share | What is thrown away | Who asks | Proposal |
| --- | --- | --- | --- | --- |
| `terrain.js` heightAt | 14 % | The returned number itself: a number with decimals handed back by a function that is not inlined is a small object | half of it the camera: `_groundNeed` asks 48 points of a ring and 3 on the line for each arm it tries | One question for the whole ring, answered inside `terrain.js` (the loop there, one number back), the same points in the same order |
| `physics.js` a filler's `enabled` (the get in `seal`) | 8 % | Two lists and their iterators at every asking (`for (const [c, x, ...] of snap)`) | `_ground` from the aim, 42 % | The seven values as fields of two plain objects, compared without a loop; the same answer. The smallest and safest of the ten |
| `walknav.js` _run | 7 % | The costs put into Maps, and the arguments of its small helpers | the walkers' route planning, about 120 cells a frame | Costs in a number array kept with the planner, a cell's place in it kept with the cell; only with the walkers' tests, the routes must stay the same |
| `physics.js` lineOfSight | 4 % | The x, y, z handed to `heightAt` and `_inside` every 0.25 m | the aim 75 %, the enemies' eyes 15 % | The list of the grid cell asked again only when the cell changes; a solid out of the line's height skipped before the numbers are handed on |
| `physics.js` ballFenceAt, ballFenceBetween | 5 % | The same, every 0.1 m of the line | the aim, the enemies' clear shot | One function that follows the line itself over the fences already picked for it (`ballFencesAlong`) |
| three.js, setting a material's values | 5 % | Short lists made for each uniform sent | every draw | Not ours. Fewer draws |
| `rig.js` update | 2 % | Numbers handed between helpers | every person near | None: spread thin |
| three.js getParameters | 2 % | A description of the program, written anew when a material's state differs from the last draw's | some materials that are drawn in two ways by turns | Find which, and give each way its own material: it would save work, not only garbage. Not looked at yet |
| `chars168.js` frame | 2 % | `WeakRef.deref` of every person, every frame: the browser notes each one asked | the sharp heads | Ask a few people a frame, or keep the reference and drop it when the person goes |
| `physics.js` _ground | 2 % | The returned number | everyone who walks, the aim | With the first row's way |
