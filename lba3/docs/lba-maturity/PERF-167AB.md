# PERF-167 A + B: programs in view, draws from up top (28.11)

Automated runtime only (SwiftShader, headless Chromium, counts only). Every number below is a count of programs made,
draw calls or triangles. None is a GPU time or a frame time, and none was measured on real hardware.
Branch `perf167ab`, merged with `ccr-c1c2c4b9-dep6ed` on 28.11 (well71, fixes28, dub170, vesk176, Sunbridge,
dialogue181). Each measuring step was run once. "Before" means the merged base with the new suite copied in (A), or
the new code with the far batches off (`NOFAR=1`, B).

## A. No program compiled in view (H1)
Suite: `tests/programs-in-view.mjs`. High is chosen by hand. The player leaves the house through the game's own scene
change, then the suite visits 5 spots with 8 headings each, runs the depot fight, then an Auto rung change at a scene
change and at the pause menu.

| | before | after |
|---|---|---|
| programs after load + New Game | 91 | 93 (the 2 new stand-ins: bolts, "!" mark) |
| out of the house: in view / behind the black | 0 / 2 | 0 / 1 |
| lane, plateau ×2, depot yard, station yard: made in view | 0 | 0 |
| depot fight: made in view | 0 | 0 |
| Auto High → Medium at a scene change: made at the commit / in view | **79** / 0 | **0** / 0 (80 made in idle play over 91 frames before it) |
| Auto Medium → lean at the pause menu: made at the commit / in view | **81** / 0 | **2** / 0 (80 made in idle play over 90 frames before it) |

What these numbers show:
- Once the scene change's warm-up has run, the old code already made no program in view at those spots.
  PERF-167's lane compile (`merged-arr`) came from its probe skipping that warm-up (testFreeze). A player does not
  get it.
- So the GTX 1050's 351/386 ms plateau frames are not explained by compiles at those spots. Their cause stays
  unverified and waits for ORDER-86 (no reply had landed in `tools/testlab/WORLD_ART_REQUESTS.md` while I worked).
- What did change is the Auto rung change. Its 79–81 programs used to be compiled at the commit, behind the black or
  under a frozen pause screen. That is the likely shape of the UHD 630's 1.34 s frame (INFERRED, not measured on it).
  They are now made beforehand, in idle play.

Two checks fail, both recorded as they came out. Neither was rerun, per the one-run rule.
- **Fight check: no bolt was fired in the after run.** The throws are now aimed, and the enemies are knocked out
  before the drones shoot. The before run had 2 bolts and 0 knock-outs; the after run had 0 bolts and 4 knock-outs.
  The bolts' stand-in is registered, but its first draw was not exercised in the after run.
- **Menu commit made 2 programs.** Probably sun-shadow programs for a set of shadow-casting objects that changes with
  the rung (Medium-lean casts fewer small shadows). Not yet identified.

What changed:
- `engine/warmup.js` `warmMaterial` / `syncWarm`: materials drawn only later keep a stand-in in a hidden group of the
  scene, so every precompile makes their programs too. They are:
  - all draw-batch twins (`texarray.js`, `merge.js`);
  - the enemy bolts (`actors.js`);
  - the "?"/"!" marks (`noticemark.js warmMark`).
  They are hooked in `renderer.precompile` / `precompileParts` (`warmSync`).
- `engine/autoapply.js` `prepare()` runs a little each idle play frame (from `main.js advance`) and prepares the
  queued rung's programs in two parts:
  - The main programs, through `precompileParts` with stand-in lamps and the rung's shadow state. These are swapped in
    only around each compile call, so no drawn frame sees them. At most about 2 ms and one new program per frame.
  - Then the sun's depth programs, drawn in a scene of their own with stand-in lights (`Game.warmShadowsFor`,
    `warmShadowPrograms(…, lights)`, `ShadowCache.pass`). This leaves the scene's lights state and the shadow cache
    alone.
  - A menu commits a rung only once it is ready. A scene change commits as before.
- Preparation runs only where the GPU driver can compile shaders in the background (the `KHR_parallel_shader_compile`
  extension: ANGLE on Direct3D 11 has it; SwiftShader does not, so the suite forces it with `prepAny`). Without the
  extension, compiling in idle play would itself stall in view.
- Program-changing settings (light-pool size, shadow filter) were not made equal across rungs. Doing so would cost the
  GPU savings the rungs exist for (8 vs 4 vs 2 lamps per pixel). The rungs' programs are prepared instead.

## B. Draw count from up top (H2)
Suite: `tests/draws-up-top.mjs`. High; street, lane, plateau, depot (in its fight) and station, 8 headings each; the
worst heading is shown below.

| worst view, main draws | before (`NOFAR=1`) | after |
|---|---|---|
| street | 309.5 | 305.5 |
| lane | 278 | 277 |
| plateau | 472 | 453 (−19) |
| depot (fight) | 502 | 484 (−18) |
| station | 490 | 470.5 (−19.5) |

- **Pixel A/B:** at each place's worst heading the same frozen frame was drawn with the far batches on and off. **0
  pixels changed** at all 5 places. The noise check (the same frame drawn twice) also showed 0.
- What changed: far batches (`drawbatch.js FAR`, `?nofarbatch` to switch off).
  - Pieces alone of their kind in their 48 m cell are also merged per 96 m square and kind.
  - Such a batch is drawn instead of its pieces only while the camera is more than 60 m (±4) from its whole box.
  - Near pieces, near cells and their draw order are untouched.
  - Each frame a far batch is shown, its pieces are checked; a changed piece leaves it for good.
  - Far batches are off while shadowcull's distance detail is on (Medium, Low), because a batch could not follow its
    piece-by-piece hiding.
  - Hidden far meshes are uploaded behind the black.
  - Result: 18 far batches holding 53 pieces, 92 k vertices of extra memory.
- **The target (~310) was not reached.** At the plateau's worst view (after) the plain-mesh draws are:

  | reason | draws |
  |---|---|
  | normal-mapped, alone in their cell | 74 |
  | keep markers | 50 |
  | foldable, alone in their cell | 36 |
  | see-through | 29 |
  | own shader code (terrain, dog parts) | 26 |
  | cast their own shadow | 26 |
  | material arrays | 6 |

  Besides these: people 64, draw batches about 87, instanced 35.

  Why the far batches got so little: most lone pieces have a material of their own, so few of them share a kind within
  a 96 m square. The next real levers are:
  1. A normal-mapped fold twin (normal maps in a texture array, colour and roughness in the vertices). This is a new
     shader path and needs its own pixel A/B.
  2. A keep-marker audit: crates and valves are marked "keep" for the builders' permanent merge, but the draw batches
     already notice a hidden piece. That trade is a cell rebuild whenever a crate breaks.
  3. Coarse far copies of the fine cells: about 87 draws, at the cost of duplicating the batched vertices.
  4. Far people at High: 64 draws, a visible change, the user's pick.
  None of these were attempted here.
- The suite's guard `UPTOP_MAX` is set at the measured level (486): it guards against regressions and is not the goal.
  The "before" constants are this run's `NOFAR` figures.
- `hidden-tris`: **NOT RUN.** Its own request routing calls `route.fetch`, which needs a real HTTP server (`SERVE=1` gives ECONNREFUSED). Starting `python3 -m http.server` was refused by this session's permission check. It needs one run with a server: far batches cull per 96 m box, so their triangles may count as hidden.

## For the local agent to re-measure on the Acer (GTX 1050 / UHD 630)
1. An Auto step on the UHD 630 at a menu and at a scene change. Compare the length of the pause or black hold with the
   1.34 s frame of ORDER-84, and check that no slow frame comes from the idle preparation
   (`game.autoQ.prep` shows `made` and `frames`).
2. The plateau, depot and station at High: render submission and calls (616 before). The automated count fell by
   about 4 %.
3. ORDER-86's dump of the slow frames' causes: the programs are ruled out at the visited spots (automated), so GC,
   batch or shadow-cache rebuilds, or the walk planner remain.

## Files
- `src/engine/warmup.js`, `texarray.js`, `merge.js`, `renderer.js`, `autoapply.js`, `shadowcache.js`, `shadowcull.js`,
  `drawbatch.js`, `src/main.js`, `src/game/actors.js`, `src/game/noticemark.js`.
- `tests/programs-in-view.mjs`, `tests/draws-up-top.mjs`.
- Raw outputs are in the session scratchpad, perf167ab/ (not committed).
