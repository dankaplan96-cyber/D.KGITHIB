# PERF-200: ORDER-86's named hitches on the UHD 630 (29.11)

Automated runtime only (SwiftShader, headless Chromium). Every number here is a count, a code reading, or a time on a
software renderer's CPU on a shared machine (indicative only). Nothing was measured on real hardware; the UHD 630 and
GTX 1050 numbers quoted are ORDER-86's (the local agent, the user's Acer). ORDER-87 re-measures.
Branch `perf200`, from `ccr-c1c2c4b9-dep6ed` at 68e60f7d (P200's row).

**Which build did ORDER-86 measure?** "today's head as of 28.11 evening", written for "the worker on A". PERF-167AB
was merged at 22:30 UTC on 28.11, and its doc says no ORDER-86 reply had landed while it worked. So ORDER-86 may have
run before the idle preparation existed. Not decidable from here: ORDER-87 should name the commit.

## 1. A quality picked by hand and the governor
**What the code did.** Every path that applies an Auto profile (`commit`, `start`, `onPower`, `onBudget`, `frame`,
`prepare`, `applyAll` at startup) was already gated on `on()` = `settings.qualityAuto`. A hand pick (Settings' chip,
or `applySettings` with a preset other than Auto's tier) sets `qualityAuto = false`. I found **no path by which the
governor steps a hand-picked preset**, and did not reproduce one.

What was wrong:
- `report()`'s "governor on" printed `gov.enabled`, which is `!test` and never followed a hand pick. That is the line
  ORDER-86 read ("quality: high (chosen by hand?) · governor on").
- A step Auto had queued before the hand pick stayed queued (`gov.p ≠ gov.applied`), with its preparation. Nothing
  applied it while the pick held, but it waited and was reported as pending.
- The GPU timer's callback still fed the governor's readings while a hand pick held.

**What the "+11 render targets" frames most likely were.** Bloom's pass (three's `UnrealBloomPass`) owns exactly 11
render targets: 1 bright + 5 horizontal + 5 vertical. Their GPU memory is made on their first draw, which happens the
first time bloom is on in a session. Only High has bloom. So the 0.7–1.7 s in-view frames with "+11 render targets, no
program" fit **High being applied** for the first time in that session (after a Continue at Auto's Medium), not a step
down to Medium. A step down would turn bloom off, and would at most remake the two MSAA targets. This is INFERRED
from the code; ORDER-86's script (`hitch86.mjs`, local) was not available to check how High was set.

**For ORDER-87, to settle this:**
- the exact lines of `hitch86.mjs` that set High;
- `game.autoQ.report()`, `game.renderer.knobs` and `game.autoQ.log` just before and after the hitch frame;
- whether the measured head had P148's `live()` "runs:" line. Before P148 that line printed the governor's last
  profile under a hand pick (ORDER-79), which would read as "runs Medium".

**Changed** (`src/engine/autoapply.js`, `src/main.js`, `src/engine/renderer.js`):
- `governing()` = not the automated tests and `on()`, read at each use (never a stored flag). The report says
  "governor off (quality picked by hand)". `state().governor` carries it. The GPU timer feeds the governor only then.
- `handPicked()`, called from `Game.applyGraphics` when a preset is picked, drops a queued step and its preparation
  (logged as `set: quality picked by hand: the queued step to … dropped`). A step down dropped that way is also
  cleared from the governor's judging (`lastDown`), so it is never judged as "bought nothing". Picking Auto again
  starts from the profile last in force. The benchmark's fixed runs set presets through `applyGraphics` too, so they
  now also drop a queued step. The "as played" run turns Auto on and restores it.
- `renderer.warmTargets()`, called from `Game.warmGraphics` (the preset change's hold): if bloom is on, its 11
  targets get GPU memory there (`initRenderTarget`, nothing drawn), not on the first frame shown. If the canvas
  size is about to change, they are left to it. The MSAA targets' sample change still happens on the next frame
  drawn: moving it would mean resizing the canvas between a drawn frame and its display. **Untested:** in the suite,
  bloom was already drawn at High earlier in the same run, so its targets existed before section 5.
- **Old settings:** unchanged. A stored `qPicked` preset with `qv ≥ 3` loads as chosen by hand, and one stored with no
  `qualityAuto` key at all loads as a hand pick. The one-time move of everyone to Auto (`qv < 3`, the user's rule of
  28.10) stays as it was. No new stored field and no new `qv` step.

## 2. Auto's step (Medium → Medium-lean) and its ~75 programs
**Commit points in the code** (where `applied` changes: `Governor.commit` or `setProfile(…, commitNow)`):
- a scene change (`Game.warmScene`, behind the black);
- the pause screen, the inventory and the map (`AutoApply.frame`);
- play starting (`beginPlay`, behind the loading screen);
- Auto picked in Settings;
- a power change (`onPower`).

None of these is mid-walk, except a power change: plug or unplug applies the new source's profile at once, under a
`warmGraphics` hold. Not changed here.

**The hole:** `ready()` answered "ready" whenever the driver could not compile in parallel (`canPrepare()` false). So
without `KHR_parallel_shader_compile`, opening the pause screen, the inventory or the map committed an unprepared
step. Its programs were then compiled synchronously, all in that one frame. The inventory and the map are opened
mid-walk and mid-fight.

**Changed** (`autoapply.js commit`):
- With parallel compiling: menus commit only a prepared step (as PERF-167AB).
- Without it: only the pause screen commits of the menus. The inventory and the map never do; the step waits for
  the pause or the next scene change, as the user asked.
- `ready()` itself no longer answers for that case.

**Does ANGLE D3D11 on that UHD 630 report the extension?** Not answerable from here (SwiftShader has none). Chrome
normally exposes it on ANGLE D3D11, but the Electron app run with `force_low_power_gpu` was not checked. ORDER-86's
"72–77 programs in one frame" fits either:
- a build before PERF-167AB, whose menu or scene change committed at once with every compile in that frame; or
- the extension missing.

`report()` now prints a `prepare:` line: whether the extension is there, whether the next step is prepared, and how
far that got (`made`, `frames`, `ms`).

**For ORDER-87:**
- `game.autoQ.report()` at a spot under Auto on the UHD 630 (the `prepare:` line);
- the `why` of each `commit` entry in `game.autoQ.log`;
- `game.renderer.renderer.extensions.has('KHR_parallel_shader_compile')` in the Electron app on the UHD 630.

## 3. camRig.update's 83–88 ms frame
**Not reproduced as camera work, and no cause found. camera.js is unchanged.**

Probe: `tools/camrig200.mjs`. The plateau (−80, −78) and the plateau toward the town (−46, −57), 4 headings each.
Follow camera, keys: walk, back up, turn, back up while turning. That is 2,960 frames, with per-frame call counts of
the rig's sight and space queries and a sampling CPU profile (250 µs). The probe was run three times, and changed
between runs.

| | result |
|---|---|
| camRig.update p50 / p99 (SwiftShader, indicative) | 0.2 / 3.2–5.7 ms |
| frames over 20 ms | 1–4 per run (worst 43, 88, 68 ms), at different moments each run |
| calls in those worst frames | ordinary: 1 `_chaseClear`, 3–4 `occluded`, 11–13 `_solidAt`, 8 `_sees`, 8–12 `_line`; no search |
| most calls in any one frame | 24 `_chaseOK`, 80 `_line`, 85 `_solidAt` (a search frame, bounded by `CH_SEARCH_N` = 24 candidates) |
| the profile of a 29.8 ms stretch | 29.5 ms of the samples landed in `terrain.heightAt` under `_groundNeed`. Both are fixed-cost lookups, with no lazy, cached or growing path (read: a bilinear read of the height grid, and a fixed ring of 9–13 reads). Whether that was one long sample gap (a paused thread) or many samples, the probe did not print. It now prints the sample count and the longest gap. The 68 ms frame of that run did not appear as a stretch at all |

- **The occluder grid** (camera.js `vgrid`, rebuilt whole whenever the volume list grows) was the first suspect. On the
  walk: 225 volumes, 0.2–0.5 ms per whole rebuild, and the list never grew. Ruled out, and my incremental version of
  it was reverted.
- **Raycasts against merged meshes** (`_postProps`, which reads a merged mesh's triangles round each signpost) run
  only for the talk shots (`_favPose`), not while walking. Ruled out for this spike.
- **The rig's searches** take a bounded number of candidates per frame, except on a new shot (`fresh`: a snap or a
  scene change). That fits ORDER-86's 36 ms at the lane's arrival, not the plateau spike 7 s into the roam.

So, as far as these runs show, the rig's own work per frame is bounded, and the spike's repeatability on the UHD 630 (the same moment in 2–3
runs) points outside the rig's logic. Two possibilities, both INFERRED: a major garbage collection landing in that
frame (a heap of 680–860 MB, and ORDER-86's GC rule only sees a drop in heap size), or the engine re-optimising
`_chase`.

**For ORDER-87:** a DevTools Performance recording (or `Profiler.start` over CDP, as `tools/camrig200.mjs` does) over
the plateau's first 10 s on the UHD 630. It names the function or the "Major GC" inside that frame. Also record
`game.camRig.why` for the frame.

## 4. "submit main" 57–92 ms with no job named
Not investigated beyond ORDER-86's own fields: no new program, geometry or texture, 30–70 uploads of 300–1100 KB, no
script named in the long animation frame. The same causes as before are possible: ANGLE's lazy D3D shader variants
on a first draw state, or a buffer upload sync. **Not confirmed.**

For ORDER-87's dump of those frames:
- `renderer.info.render.calls`;
- the frame's draw-batch rebuilds (`drawBatch.left`, `jc.dbn`);
- shadow-batch builds (`jc.sbn`);
- whether the frame was the first drawn after a camera turn of more than 90° (new batches coming into view).

## Tests
One suite, run once: `tests/programs-in-view.mjs`, with two sections added.
- **4:** without parallel compiling, the inventory and the map do not commit, and the pause screen does, with
  nothing made in view after it.
- **5:** High picked with Settings' own chip while Auto has a step queued and the governor runs as on real hardware.
  The governor goes off and the step is dropped. Then 300 slow frames, a scene change and the pause screen apply
  nothing of Auto's: no commit, no knobs, the preset still High with its bloom. Then Auto picked again with its chip:
  the governor on, Auto's knobs in force, nothing pending.

Plus a check that the stored hand-pick shape loads as chosen by hand.

**Result: INCOMPLETE, so sections 3–5 are NOT VERIFIED.**
- The one run was cut by my own 40-minute `timeout` while it was in section 3, on an overloaded shared machine. That
  is a harness limit, not a failure of the game.
- Before the cut: after load + New Game, 93 programs, High chosen by hand (`auto: false`), `KHR_parallel_shader_compile`
  absent (SwiftShader).
- Out of the house: 1 program made behind the black, 0 in view.
- Lane, plateau ×2, depot yard and station yard: 0 programs made in view.
- Depot fight: 0 programs made in view (11 throws, 4 of 10 knocked out, 0 bolts, as in PERF-167AB).
- A second run was started and then stopped at once, on the coordinator's pause of browser runs for the v179 release
  round.

**Second run** (after merging `ccr-c1c2c4b9-dep6ed` at v179, `timeout 3600` as the coordinator set it, with another
worker taking screenshots at the same time): **cut again by the 3600 s limit (exit 124)**, this time in section 3's
menu step.
- Before the cut it matched the first run: 96 programs after load (the base grew by 3), High by hand, 0 in view at
  the five places and in the fight.
- New: Auto High → Medium at a scene change was prepared in idle play (99 frames, 82 programs), 0 programs made at the
  commit, 0 in view.
- The menu step and sections 4–5 still did not run.

**Third run, complete** (after merging `ccr-c1c2c4b9-dep6ed` with the skies and stage 2, `timeout 5400`, one run):
**16 passed, 2 failed; no page errors.**

| section | result |
|---|---|
| 1. out of the house; lane, plateau ×2, depot yard, station yard | 1 program behind the black; 0 in view everywhere: PASS |
| 2. depot fight | 0 programs in view: PASS. "a bolt fired at him": **FAIL** (0 bolts; 11 throws, 4 of 10 knocked out, "!" on 63 frames). The same failure as PERF-167AB's run, from the aimed throws: not a PERF-200 change |
| 3. Auto High → Medium at a scene change | prepared (105 frames, 82 programs), 0 at the commit, 0 in view: PASS |
| 3. Auto Medium → lean at a menu | prepared (98 frames, 82 programs), 0 in view: PASS; **2 programs made at the commit** (under the pause screen): **FAIL**, the same 2 as PERF-167AB's run (not yet identified) |
| 4. no parallel compiling | inventory and map do not commit (step still queued); the pause commits lean → medium, 0 programs under it, 0 in view: PASS |
| 5. hand pick | chip High: Auto off, governor off, queued step dropped, no knobs, report "governor off (quality picked by hand)"; then 300 slow frames, a scene change and the pause: no step, High with bloom, no knobs: PASS. Auto chip again: governor on, knobs in force, nothing pending (Medium): PASS |
| stored hand-pick settings | load as chosen by hand: PASS |

Both failures were present before this branch and are unchanged by it. The bloom-target warm-up stays untested,
because bloom had already been drawn in the run.

## Files
- `src/engine/autoapply.js`, `src/main.js`, `src/engine/renderer.js`;
- `tests/programs-in-view.mjs`;
- `tools/camrig200.mjs` (the camera probe).
