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

So the rings first, then the strip's drawn signs; the emoji's font is the layout; the flash is nothing.

## 2. The cure

`src/game/hudwarm.js`: while the game loads, a copy of the label with its strip open and every sign in it lies over the loading
picture at an opacity of 0.002, and goes as soon as the browser says it was painted (Element Timing; where it cannot say, two
frames and 1.5 s). The label itself is not touched. `?fightlabel=old`: as before. Test: `tests/fightlabel2312.mjs`.

@@RESULT@@

## 3. What else first appears in play

From reading the styles; @@FIRSTS@@

## 4. What the fight throws away

About 54 MB a second in that fight (14.7 s, sampled at 64 KB; desktop, "dig"). 31 small collections, the longest 3 ms, no full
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
