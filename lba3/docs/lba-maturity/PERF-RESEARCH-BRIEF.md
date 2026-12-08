# PERF-RESEARCH — the brief (8.12.2026)

The user, 8.12: an agent that investigates how to improve the game's performance, researches first, then fixes.
This brief is the agent's whole context besides the repository. Report in English; the user gets a short Hebrew summary.

## 1. The goal

A steady **60 fps** in play on the user's laptop: **Intel UHD 620, Windows power mode Balanced, a 59.9 Hz screen,
Chrome, a gamepad**. Chapters 1–16 first (they are the game the players have). Measured spikes (hitches) matter as much
as the average: a frame over 16.7 ms is a visible stutter.

The user's standing decisions (do not reopen them):
- **Never 30 fps.** "Whatever we do, 30 fps just looks bad" (FPS60-AUTO.md). Auto lowers quality, never the frame rate.
- **Shadows stay.** Auto must not turn them off for CPU pressure (CPU-RELIEF.md, P137b).
- **The look stays.** A fix that changes what the player sees needs before/after pictures and the user's approval.
- Never touch Twinsen's hair. Never make characters heavier (more triangles, bones or materials).

## 2. What already exists (read before proposing anything)

Docs (lba3/docs/lba-maturity/): `FPS60-AUTO.md`, `CPU-RELIEF.md`, `PERF-167.md`, `PERF-167AB.md`, `PERF-200.md`,
`PERF-281.md` (the last full census: what costs frame time and load time), `FPS30.md`, `FPS30-BRIEF.md`,
`FPS30-SMOOTH-BRIEF.md`, `ZEELICH-PERF-114.md`, `MSAA-AB.md` (`?msaa=0|2|4` and the benchmark route), `BANK-512.md`
(a build-time pass with zero per-frame cost: the model for cheap fixes).

Engine (lba3/src/engine/): `autoquality.js`, `quality294.js` (presets), `pace.js` (frame pacing), `shadowcache.js`
(the static shadow cache), `shadowcull.js`, `drawbatch.js`, `drawcull.js`, `spritebatch.js`, `occlude.js`,
`lightpool.js` / `lightlamps.js`, `renderer.js`. Regions are built lazily (`src/game/regions.js`).

## 3. Known open leads (start here)

1. **Shadow-map redraws in bursts.** Fable, 8.12 (island-people, Otringal's plaza): the same scene on 4 consecutive
   frames drew 62, 0, 13, 26 shadow draw calls; the main pass was 46–47. A burst frame can be the stutter. Is the
   shadow cache invalidated too often, or the shadow update spread unevenly across frames? Can it be spread evenly or
   cached longer?
2. **No number from the real GPU has ever been measured.** Everything so far is SwiftShader (the CPU pretends to be a
   GPU). Fill rate, memory bandwidth and MSAA cost on an Intel iGPU are unknown. This is the biggest gap.
3. Shader compile stalls on first sight of a material (a new area, a new effect): are programs warmed up before play
   (KHR_parallel_shader_compile, a warm-up pass during the loading screen)?
4. Per-area hot spots in chapters 1–16: which areas have the most draws, triangles, lights and transparent overdraw
   (water, foliage, particles, the sky).

## 4. Phase 1: research (no code changes)

- Read the docs and engine files in §2. Write down what was tried, what it gained, and what was rejected and why.
- Research how comparable browser and small 3D games handle the same problems, preferring primary sources (three.js
  docs and forum, Chrome/ANGLE notes, Intel's iGPU optimisation guides, GDC talks): shadow caching and cascades,
  update spreading, frustum and occlusion culling, region activation and streaming, LOD and impostors, instancing and
  batching, texture budgets and compression (KTX2/Basis), dynamic resolution, MSAA vs FXAA on an iGPU, browser frame
  pacing (rAF, vsync, background throttling), Intel UHD 620 specifics (bandwidth-bound, ANGLE on D3D11).
- Output: a ranked list of hypotheses, each with the expected gain, its cost to the look, its risk, and how to measure
  it. Cite sources.

## 5. Phase 2: measure

- **In the cloud (SwiftShader):** exact counts only (draw calls, shadow draws per frame, triangles, programs, texture
  memory, CPU ms as relative numbers), per area and per chapter 1–16, at the user's preset (Balanced). Label every
  number "automated runtime only (SwiftShader)". Never present a SwiftShader millisecond as a GPU time.
- **On the user's laptop (the real numbers):** prepare one benchmark run the user can start with a single URL or command
  (extend the existing benchmark route; see MSAA-AB.md). It must produce frame-time percentiles (average, 95th, 99th,
  the worst 1 %), the count of frames over 16.7 ms, and per-area results, and save them to a file or show them on a
  results screen the user can photograph. Write the user a 3-line Hebrew instruction. **Do not run anything on the
  user's computer yourself, and never while the user is playing** (the user's standing instruction).

## 6. Phase 3: fix (only what was measured)

- One fix at a time, each **on by default with a `?perfXXX=old` switch** restoring the old behaviour exactly.
- A/B numbers for each fix (old vs new, same scene, same preset), and before/after pictures if anything can look
  different.
- Prefer zero-per-frame-cost fixes (build-time passes, caches, merged batches) over per-frame logic.
- Old saves load; no gameplay timing change (the simulation step stays as it is); nobody gets stuck.
- Before handing over: `SERVE=1 node tests/feedback-guard.mjs` (all chapters) passes, plus the perf suites you touched.

## 7. Working rules

- One browser at a time: before any browser test, wait until `pgrep -f "node tests/"` is empty. The machine has 4
  shared cores; note the load (`uptime`) with each timing.
- Disk is tight: no extra copies of the repo; pictures as one small jpg sheet; restore `lba3/captures` before commits
  if tests wrote there.
- Commit on your own branch; the integration branch is merged by the cloud session. A registry row in
  `FEEDBACK-REGISTRY.md` per fix.
- No model identifiers in files. No LBA1/LBA2 asset files.

## 8. Deliverables

1. `lba3/docs/lba-maturity/PERF-RESEARCH-613.md`: the research (with sources), the measurements, the ranked fixes,
   what was done with A/B numbers, and what is left.
2. The laptop benchmark run and its 3-line Hebrew instruction.
3. The fixes, each behind its switch, with tests.
4. A short Hebrew summary for the user: what was found, what was fixed, what to run on the laptop.
