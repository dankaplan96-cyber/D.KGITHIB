# PERF-167 A + B: programs in view, draws from up top (28.11, PAUSED: work in progress)

Automated runtime only (SwiftShader, headless Chromium). The machine was shared at load 13 to 25, so only counts are
used here (programs made, draw calls, triangles), never GPU or frame times. Branch `perf167ab` from `3267bae7`.
Paused by the coordinator because the machine was overloaded. Nothing below has been run on the new code yet.

## Measured (baseline, old code, automated)
`tests/programs-in-view.mjs` on `3267bae7`, partial run (stopped at the pause; the output is in the scratchpad at
perf167ab/piv-before-partial.txt):
- After load and New Game there are 91 programs (High, chosen by hand).
- Going out of the house through the game's own scene change: 2 programs are made behind the black, 0 in view.
- Lane, plateau, plateau toward the town, depot yard, station yard (8 headings each): **0 programs made in view.**
- The depot fight and the Auto rung change were not reached before the pause.
- Conclusion so far: PERF-167's lane compile (`merged-arr 256x256|4`) came from its probe skipping the scene change's
  warm-up (testFreeze). A player does not get it. This does NOT explain the GTX 1050's 351/386 ms plateau frames:
  their cause is still unverified and waits for ORDER-86.

## Implemented, NOT yet run (uncommitted until this WIP commit)
A. Programs in view
- `warmup.js` `warmMaterial` / `syncWarm`: materials that are drawn only later (all draw-batch twins in `texarray.js` and
  `merge.js`, more to follow from the fight data: bolts, "!" mark) keep a stand-in in a hidden group of the scene, so
  every precompile also makes their programs. Hooked in `renderer.precompile` / `precompileParts` (`warmSync`).
- Auto's queued rung is prepared in idle play (`autoapply.js prepare`, called from `main.js advance`):
  - first the main programs, through `precompileParts` with the rung's light-pool size (stand-in lamps) and its shadow
    state, swapped only around each compile call, at most 2 ms and one new program a frame;
  - then the sun's depth programs, drawn in a scene of their own with stand-in lights (`Game.warmShadowsFor`,
    `warmShadowPrograms(…, lights)`, `ShadowCache.pass` so the cache is not dropped);
  - ready once every new program reports ready.
  - A menu commits a rung only when it is ready. A scene change commits it whenever it comes, as before.
  - Preparation runs only where `KHR_parallel_shader_compile` exists (`prepAny` forces it on for the suite).
  - The proactive "rung below" preparation was removed: under the tests it would never have been exercised.
- `renderer.shadowStateFor(K)`, `Game.lampCountFor(K)`: helpers.

B. Draws from up top
- `drawbatch.js` FAR batches: an area's lone pieces (eligible but alone in their 48 m cell) are also merged per 96 m
  square and kind. A far batch is shown instead of its pieces only while the camera is more than 60 m (±4) from its
  whole box. Near pieces, near cells and their order are untouched.
  - Each frame a far batch is shown, its pieces are checked. A changed piece leaves for good and the batch is remade.
  - Far batches are off while shadowcull's distance detail is on (Medium/Low, `MIN_PX`).
  - `shadowcull.js` leaves `farBatched` pieces alone.
  - `uploadBatches` also uploads hidden far meshes.
  - Switches: `?nofarbatch`, `FAR.off`.
- `explain()` now names the keep marker's group (for the keep audit).

## Known limits and next steps (on resume, quiet machine)
1. Finish the baseline: run `programs-in-view` on the old code from the depot fight on, or the full suite once.
   The suite now asserts that a bolt was fired, a "!" was shown and an enemy was knocked out.
2. Run `draws-up-top.mjs NOFAR=1` (the before) and size the levers:
   - lone vs batched far draws;
   - distinct materials among the "normalMap alone" rows;
   - the keep groups in view;
   - Citadel's batch vertex count.
   Expectation (from PERF-167's `?loose` sweep): lone-piece far batches alone give only about −35 draws (471→~437), so
   `UPTOP_MAX=420` may fail. Reaching ~310 likely needs coarse far copies of the fine cells too (memory: Citadel's
   batched vertices duplicated), plus the keep audit. If not reachable without touching people, report the measured
   figures.
3. Pixel A/B: the suite compares far on/off at the same frozen frame and checks for noise. Also compare against a
   `?nofarbatch` load (advisor note).
4. Then the end tests, once each: the two suites, arrival-steps, perfbudget, drawcalls, interior-flicker, hidden-tris
   (early: far batches cull more coarsely), doorcull, worldfit, room-cutaway, autoquality, autoquality-game,
   fps60-auto, depot-watch, walkers, opening-tutorial.
