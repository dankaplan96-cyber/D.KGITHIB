# FLICKER-F1: single pixels flashing on swaying grass and stems

FLICKER-156's finding F1 (the local agent's real-GPU sweep, RTX 4060): single pixels flash on swaying grass, flower
stems and thin foliage while the wind moves them, in nearly every outdoor view, with peaks up to 224 of 255. It is the
best fit for the owner's long-standing "1-2 px flicker" report. With the simulation frozen the renderer was bit-stable,
so this is thin geometry under motion, not a renderer fault.

Evidence here is **automated runtime only (SwiftShader, headless Chromium)**. No person played, and no real GPU was used.
The frame times are SwiftShader's wall time and say nothing about frame rate on real hardware. Whether the RTX sees the
same reduction is for the local agent to confirm (`tools/testlab/CLOUD_ORDERS.md`, "FLICKER-F1 rerun").

Switch: `?flicker1=old` gives exactly the old picture (the same shader source, byte for byte, the same program keys, no
new vertex attribute, the sway's clock as before).

## The cause

Found with `tests/flicker-f1.mjs` and in-page switches (the `DIAG` runs below), on the views of the RTX sweep:

1. **The wind is the whole of it.** With the sway's wind set to 0 (`DIAG=nosway`), the square looking south had 0 popped
   pixels in 22 frames, and Twinsen's garden 20 (against 587 and 1347 with the wind), at High. At Low, 32 frames: the
   neighbour's 1 and Twinsen's garden 5 (against 2238 and 1170-1290). The rest of the picture is still.
2. **The big flashes are slivers.** A grass blade (`vegetation.js` grassClumpGeometry) tapers to 8 % of its width at the
   tip, about 5-8 mm. Blades point in random directions, so many are seen nearly edge-on. A far tulip or flower stem is
   16-28 mm thick. At the follow camera's 55-degree lens and 1080 lines, one pixel is about 1 mm per metre of distance,
   so these parts are under a pixel wide from a few metres on. A sliver thinner than a pixel covers a pixel's sample
   points only now and then. As the wind moves it, it lights a sample in one frame and misses it in the next. That is the
   "A, B, A" of a pop, and with no multisampling (Low; Balanced on integrated GPUs) it is the whole pixel, so a bright
   tip on a dark ground gives the full-contrast flash FLICKER-156 measured (peaks up to 224). The test: the same parts
   drawn at least a pixel wide (step 1 of the fix alone, High, the same short runs) took the square's pops from 587
   (peak 213) to 141 on the grass (peak 48), and Twinsen's garden from 1347 to 702, but drew the grass 17 % fuller: hence
   step 2.
3. **Not the cause** (each tried and measured): the blades' back faces being lit darker than their fronts
   (`DIAG=noflip`, the same normal both sides: pops 587 → 537, 1347 → 1219, and the grass 25 % brighter, so not kept);
   the shadow map changing (`DIAG=shadowkept`, the map held: pops unchanged, 143 and 983); depth precision between
   crossing blades (`DIAG=near2`, the near plane 0.1 → 2 m: unchanged, 136 and 969).
4. **Without the wind there is nothing; with it, edge samples of wider blades also flip.** Hiding the grass and flowers
   (`DIAG=nopools`) leaves the trees' and bushes' outlines (their leaves sway too, `leafMat`): 2 and 256 pops in the two
   views. Following single pixels over the frames (a debug run) showed a second kind of pop on near, wide blades: one
   multisample step (10-20 of 255) that goes and comes back on consecutive frames while the blade moves slowly one way.
   Its cause is not established (not the shadow map: `DIAG=shadowkept`; not shadow receiving: `DIAG=norecv` at Low,
   2238 → 2366 at the neighbour's; not depth precision: `DIAG=near2`). The fix below does not reach it.

There is a second, separate wind fault in the same shader, found while reading it: the sway's phase was `uTime × (1.3 +
uWind)`, the game clock times the wind's rate. When the weather's sway blends from one state to another (20-40 s; 4 s
into a hold for a cutscene or a beat), the rate changes a little every frame, and the phase jumps by the clock times that
change. After half an hour of play (clock 1800 s), a blend from clear to gusts (sway 0 → 0.6, `uWind` 0.4 → 1.12) over
20-40 s moves the phase by 0.5-1 rad a frame on top of its steady 0.03, so every blade and leaf shakes 5-10 times a
second for those seconds; a 4 s blend into a hold moves it by about 5.4 rad a frame, a new random place in the sway each
frame. The weather is on by default for players. The sweep could not see it (the weather was off in its browser).

## The fix

All of it in the two materials the world's grass, wild flowers and tulip beds are drawn with (`world.js` sway(),
`thin`), and in the geometry those pools draw (`vegetation.js`, `thin = true` from `world.js` only: the props' tulips and
flowers, Zeelich's grass and the other kits' tufts are built exactly as before). No new draw, no new material, no new
program: the same programs, their source changed. Trees, bushes, hedges, laundry and Twinsen (his hair included) are
not touched.

1. **A least width on screen.** Each grass blade's vertex carries its offset from the blade's centre line and its side
   (`aThin`; for a tulip or flower stem, and the tulip's two leaves, the offset from the stem's axis). In the vertex
   shader, after the sway, the offset is measured across the part as it appears on screen (square to its up axis and to
   the line of sight). Where the part is narrower than one pixel there, its edges are moved out to half a pixel each
   side; a part already wider is left exactly as it was, so near grass is unchanged. The pixel's size comes from the
   camera's lens and the viewport being drawn, set before each render (window size, pixel ratio and the automatic
   resolution followed). Petals and flower hearts get a zero offset: never widened.
2. **No thicker to the eye.** A part widened to a pixel would look thicker. With the scene's multisampling on (High 4x,
   Balanced 2x), the widened part writes an alpha of its true width over its drawn width, and alpha to coverage turns
   that into the share of the pixel's samples it covers. A blade a third of a pixel wide now covers about a third of the
   samples of every pixel along it, steadily, instead of all of one pixel's samples in one frame and none the next.
3. **Only where it works.** Where the scene is drawn without multisampling (Low; `Edges: Fast`; the integrated GPUs'
   and the battery profile's edges), alpha to coverage does nothing, and the widened grass drew 9-25 % more "ink" at four
   views of five (thicker; 17 % less at the fifth) for few fewer pops. There the widening is off (its uniform 0) and the
   old geometry is drawn: Low looks and flickers as before. The shadow pass is not widened (the pools do not cast).
4. **The sway's phase.** `W.update` keeps the shader's phase, `uTime × (1.3 + uWind)`, continuous: each change of the
   wind's rate is folded into an offset (the phase at that frame as at the old rate), and the shader gets
   `uTime = t + offset / rate`. A steady wind with no change since the clock last jumped has no offset, so `uTime` is the
   clock exactly as before (the shader itself is unchanged); a jump of the clock (a load, a test setting the time)
   clears it.
5. **The shader warm-up** (`warmup.js`) takes no shadow-pass kind from the grass and flower pools (they never cast).
   Before, their kind fell in with others'; with alpha to coverage it would have made 2 depth programs and 2 plain
   programs per preset that no frame draws.

`?flicker1=old`: no `aThin` attribute, no alpha to coverage, the shader source and program key as before, `uTime` the
clock.

## The kit's tufts (an extra item, the owner's photo of 16.12)

The owner's photo of the grass bed by the wall showed black triangles at the foot and inside the kit's tufts
(`grassTuftLow` and `grassTuftTall`, placed in pairs by STONE-1412 in `world.js` and drawn in the grass's pool, on the
grass's double-sided material). A close-up (a temporary script, not kept: a tuft by the square's south wall, High) with in-page changes:
the tuft's normals drawn toward up alone left the black blades; lighting both sides of a face alike removed them, with
the kit's own normals or with up-drawn ones. Cause: three.js turns a double-sided face's normal round when its back is seen;
a blade seen from behind then faced away from the sun and got only the dim sky from below. The grass clumps have the
same turn (`DIAG=noflip` earlier: they would be 25 % brighter without it), but their normals point up, so their backs
are only darker, not black.

Fix (`world.js`, under `?flicker1=old` too): the tufts' normals drawn toward up as the grass clumps' are (lit like the
ground beneath), and the tufts marked (`aThin.w = 2`) so the sway shader lights both sides of their faces alike; nothing
widened, no new program (the grass's program, its source changed), no new draw. The grass clumps keep their look.
Sheet: `captures/flicker-f1/tuft.jpg`: top the bed as drawn, bottom the kit's tuft alone (the other pools hidden); left
`?flicker1=old`, right new.

At the play camera (Balanced, the follow camera behind Twinsen beside the bed by the wall, 1280×720, the same clock in
both boots): `captures/flicker-f1/bed-wall.png` (the bed along the wall) and `bed-slope.png` (the tufts up the slope),
crops ×3, top the frame, bottom the pixels that popped over 24 frames (old 242 → new 136 and 307 → 141 in the two
crops). The kit's tufts' blades are lit; the darkest centres left are the world's grass clumps (below).

**Not fixed, for a decision:** the tallest, blackest blades in that close-up are not the kit's: they are one of the
world's own grass clumps (`grassClumpGeometry`) beside it, whose backs are dark for the same reason (their normals point
up, turned down when the back is seen). Lighting both sides alike there too removes them, but it makes the lawns' grass
as a whole about 25 % brighter on its mask (`DIAG=noflip` above): a change of the established look, so it is left for
the owner or the coordinator to ask for (a small change in the same shader: the clumps' blades marked as the tufts
are). The tufts of STONE-1512 on the other islands (`ground1512.js`) are drawn on the kits' shared vertex-colour
material, one-sided: their backs are not drawn, not black, and not changed by this.

## Results

`SERVE=1 SHOTS=… node tests/flicker-f1.mjs` (defaults), on this commit, new and `?flicker1=old` in two boots of the
same headless Chromium (SwiftShader), 1920×1080 window (Low draws 1776×999), the follow camera held still, the weather
off, people and the obvious movers hidden, the game run 32 frames of 1/60 s from the same clock (300 s). T = 5 (of
255). "Grass" = popped pixels on the mask the grass, flower and tulip pools cover; "strong" = a step over 32.

| view | preset | pops new / old | on the grass | strong on the grass | peak | grass ink new / old |
|---|---|---|---|---|---|---|
| square, looking south | High | 139 / 1676 (816 without one frame, below) | 136 / 1186 | 8 / 59 | 48 / 213 | −2.5 % |
| square, looking north | High | 626 / 1588 | 423 / 1340 | 14 / 62 | 71 / 79 | −2.3 % |
| Twinsen's garden | High | 1105 / 1900 | 652 / 1341 | 65 / 74 | 87 / 87 | −3.2 % |
| the neighbour's fence | High | 2155 / 4159 | 2012 / 3840 | 45 / 106 | 90 / 90 | −1.1 % |
| beside the wing's wall | High | 119 / 180 | 23 / 87 | 2 / 2 | 118 / 118 | −0.9 % |
| square, looking south | Balanced | 142 / 573 | 139 / 540 | 8 / 27 | 55 / 217 | −3.0 % |
| square, looking north | Balanced | 645 / 1505 | 410 / 1236 | 15 / 61 | 85 / 79 | −1.8 % |
| Twinsen's garden | Balanced | 1111 / 1820 | 659 / 1320 | 53 / 64 | 84 / 84 | −3.2 % |
| the neighbour's fence | Balanced | 2149 / 4118 | 2009 / 3813 | 50 / 109 | 88 / 88 | −1.2 % |
| beside the wing's wall | Balanced | 122 / 180 | 24 / 85 | 2 / 4 | 119 / 119 | −1.3 % |
| all five | Low | grass identical | 3557 / 3557 | 328 / 328 | as old | 0 % |

Summed over High and Balanced: **8313 pops against 17699 (−53 %); on the grass 6487 against 14788 (−56 %); strong ones
on the grass 262 against 568 (−54 %)**. Without the one-frame event below: 8313 against 16839. (The run before the
tufts' fix, above, gave 8329 / 17648 and 258 / 568; the tufts moved Twinsen's garden's pops, and the ink a little.)

- **The flashes on far and edge-on blades are gone.** The square looking south lost its bright single pixels on the far
  lawn (peak on the grass 213 → 48 at High, 217 → 55 at Balanced). Elsewhere the strongest single step on the grass did
  not go down (Twinsen's garden 87, the neighbour's 90 at High, as old; beside the wall the peak, 118, is off the grass):
  there the number of strong pops fell (the neighbour's 106 → 45), not their height.
- **What is left on the grass** is mostly the second kind from the cause above: one multisample step on the edges of
  near, wide blades (the neighbour's fence keeps 2012 of its 3840). With the STONE-1412 ground pieces hidden
  (`DIAG=nostone`, they share the grass's material and are not widened), Twinsen's garden went from 712 to 521 on the
  grass and the neighbour's from 2013 to 2008: about a quarter of the garden's rest is theirs.
- **One frame of the old square-south run** (frame 23 of 32) had 860 pops in a single cluster at the top edge of the
  view; every other frame of that run had 8-169. New had no such frame (most 9). Its cause is not established; the
  totals above are given with and without it.
- **Low** (and every case without multisampling): the grass's pops and ink are exactly old's in all five views. The
  pops off the grass differ a little from boot to boot (687 / 717, 1169 / 1288): the trees' outlines and shadows.
- **The look.** The grass's "ink" (what the pools add to the picture) is 0.9-3.2 % lower than old at High and Balanced,
  its mean colour within 1.4 of 255 (Twinsen's garden, where the tufts now lit stand, the most): not thicker. A blade thinner than a pixel is now a continuous, faint line where it
  was a broken, hard one.

Sheets (`captures/flicker-f1/`, automated runtime only (SwiftShader)): for each view the two 160×120 crops (×3) where
the old run popped most; left the old frame and its popped pixels over the 32 frames (white on the grass, yellow off
it), right the same for new. `high-square-south.jpg`, `high-square-north.jpg`, `high-twinsen-house.jpg`,
`high-nbr-house.jpg`, `balanced-square-south.jpg`.

## Cost

Same views, same boots, Balanced and Low, 30 frames each: the most and least draw calls and triangles of a frame (all
passes), the programs made, and the frame's wall time: `G.frame` on the page's thread, which is the game's CPU work and
the draw submission (SwiftShader rasterises in the GPU process, only partly inside that time). No GPU time was
measured; none of it says anything about a real GPU's frame rate, and it is not judged. The extra vertex work is GPU
work and would not show in it.

| | Balanced | Low |
|---|---|---|
| draw calls, most of a frame, new / old (5 views) | 137 / 137, 253 / 253, 284 / 284, 265 / 267, 150 / 150 | 131 / 131, 235 / 235, 240 / 240, 266 / 251, 146 / 146 |
| draw calls, fewest of a frame, new / old | 137 / 137, 253 / 253, 263 / 263, 263 / 263, 150 / 150 | 131 / 131, 235 / 235, 240 / 240, 252 / 250, 137 / 137 |
| triangles, most of a frame | as old at 5 views (427 744, 756 252, 721 620, 808 706 / 808 806, 503 687) | as old at 4; the neighbour's 813 666 / 729 964 |
| shader programs | 297 / 297 | 297 / 297 |
| frame wall time, median (ms), new / old | 4.9-6.2 / 4.0-6.6 | 4.8-6.5 / 4.9-6.6 |

The draw-call count of a busy frame varies between boots of the same build, on either side. In this run Low's
neighbour's fence reached 266 calls in one of its 30 frames new against 251 old (fewest 252 / 250), and Balanced's 265
against 267. In an earlier run of this change the square looking south gave 145 new against 137 old; in the run before
137 on both; in a short run afterwards (`LIST=1 QUALS=high,balanced FRAMES=4 VIEWS=square-south,square-north`) 152 on
both sides, with the same draws one by one, at Balanced and Low. Summed over the ten view runs: 2107 against 2094
(+0.6 %). Which state of a run decides those counts is not established; nothing in this change adds a draw (the grass
and flowers are drawn by the same pools with the same materials), and the test allows 3 % on the sum.

The two sway programs are replaced one for one (`sway0.16-thin`, `sway0.12-thin`); no other program changes (the
program keys diffed at Balanced: 98 / 98). The vertex shader does a little more for the grass and flowers only (one
4-float attribute, two matrix products, a cross product, per vertex); the fragment shader one multiply. No texture, no
render target, no pass. Memory: 16 bytes a vertex for the 13 grass, flower and tulip geometries (a few thousand
vertices in all; the instances share them).

## Tests

All automated runtime only (SwiftShader), `SERVE=1`, one browser at a time, on this commit unless said.

- `tests/flicker-f1.mjs` (new; the pop test above, the cost, the switch): the run above, 10/0 (functional 5/0, visual 5/0).
- `tests/stone-1512.mjs` 10/0 before the tufts' fix (its rerun on this commit stopped when its browser closed mid-run;
  the tufts' fix changes only the Citadel pool's own merged copy, not `ground1512.js`'s tufts) · `tests/stone-1412.mjs` (STONE-1412's ground pieces share the grass's material) 9/0
  before the tufts' fix and 9/0 on this commit; two runs between failed one check each, a different one each time,
  both from boot-to-boot order or frame-to-frame counts: SOLID once (the same 5731 colliders, 18 of them at another
  place in the list, which the check compares by index), COST once (Low, where none of the relief is drawn: 1 call
  between two consecutive frames).
- `tests/warm309.mjs` 27/0, before and on this commit (the presets' programs made before they are applied: the warm-up's change).
- `tests/weather.mjs` 19/4 (before the tufts' fix, which does not touch the weather): the same four checks fail on the base commit 2538dd4b4 run the same way (the Citadel light
  values the test predates, the day at 60× and the storm floor, and 2 geometries after the states: 1442 → 1444 on both).
- `tests/feedback-guard.mjs` `CHAPTERS=1,2` 20/0 (the Citadel chapters, where all of the grass is).
- The phase: `tests/flicker-f1.mjs` PHASE drives the weather's wind from 0 to 0.6 over 4 s at a clock of 30 min: the
  phase's largest step beyond the wind's own is 0 rad new, 5.4 rad (a third of a turn and more each frame) old.

No collider, no position, no quest object, interaction range, camera or save is touched: the change is in how two
materials are drawn and in a uniform's value.

## Limits

- **Without multisampling nothing changes for the slivers**: Low, `Edges: Fast`, the battery profile, and every preset
  on a GPU whose name reads integrated (Intel UHD/HD, Vega 8: `renderer.js` EDGES-613 turns MSAA off there). On those
  only the phase fix (point 4) acts. Widening there without coverage changed the grass's ink by −17 % to +25 % from
  view to view (thicker at four of five) for few fewer pops (Low: 314 → 252, 698 → 660, 2238 → 2056 in an earlier run),
  so it is off. Damping the sway by distance would not reach them: at Low the popping tufts are the near and middle
  ones (5-25 m, the pop maps), where their sway is seen. With the wind at 0 Low has almost no pops (1 and 5), so a later
  change for these GPUs has to be about the motion of near blades.
- **The second kind of pop** (single sample steps on near, wide blades, point 4 of the cause) is untouched and its
  cause is not established.
- **The trees', bushes' and hedges' outlines** (`leafMat`) sway and pop as before; not part of this fix.
- **STONE-1412's ground pieces** drawn on the grass's material carry no centre lines and are not widened.
- **The tufts' fix has no kept check**: it was judged on the close-up (`tuft.jpg`) with a temporary script, not kept;
  `tests/flicker-f1.mjs` does not assert it. The bed as drawn is only partly better: its darkest blades are the world's
  grass clumps, left for a decision (above).
- Measured on Citadel only (the grass pools are Citadel's); the props' tulips and flowers, Zeelich's grass and the other
  islands' tufts are drawn as before.
- SwiftShader only. Whether the RTX shows the same reduction is the local agent's rerun
  (`tools/testlab/CLOUD_ORDERS.md`, "Note 16.12 (cloud): FLICKER-F1 rerun"): frame differences only.
