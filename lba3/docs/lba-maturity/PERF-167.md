# PERF-167: performance analysis (read-only; 28.11)

Automated runtime only (SwiftShader, shared machine at load 9–22: milliseconds are noise, counts are used). Real-hardware figures only from the local agent's ORDER-84 (the user's Acer Nitro: i5-8300H, GTX 1050, UHD 630). Probes and raw results: scratchpad perf167/ (not committed).

## Executive summary
- The user's "severe drops" are rare isolated HITCHES, not a low frame rate: GTX 1050 holds ~56–57 fps at the lane, the plateau and the depot fight (High and Auto); single frames of 351/386 ms (plateau, High), 437 ms (depot, Auto), 1.34 s (UHD 630 on an Auto step change). Their cause was not recorded (game.perf.buf already logs it per slow frame: step 1 is to dump it).
- Confirmed mechanism: shader programs compiled in view (one at the lane: the texture-array batch material, texarray.js:114-134); other candidates: a major GC (650–880 KB garbage/frame), batch/shadow-cache rebuilds, a texture-array upload, a walk-planner burst.
- Steady-state risk: draw count looking across the town from up top: plateau 471 main draws + 101 shadow/post, 1.72 M tris; depot 503 + 104; station 455 + 101 (street worst 310 + 55). On the GTX: plateau submission 8.2 ms of a 14.7 ms p95, 616 calls.
- UHD 630 is GPU-bound at Medium (44–47 fps, 21 % slow) until Auto steps down.
- Check in the user's setup: the browser may run on the UHD 630 (the Windows per-app GPU setting was for chrome.exe only); a hand-picked High switches Auto's governor off.

## Ranked bottlenecks
| # | Rank | Where | Why | Fix |
|---|---|---|---|---|
| H1 | High | hitches 0.35–1.34 s; texarray.js:114-134, main.js:1361-1370 (warmGraphics), autoapply.js:130-139 | one 350 ms+ frame is the felt drop | log the cause; build every variant behind the load/black screen (incl. lazy combat sprites, noticemark.js:76); Auto's next rung via compileAsync/KHR_parallel, commit when ready; keep program-changing knobs stable across rungs |
| H2 | High | draw count from up top (drawbatch.js:53-87) | ~280 unbatched plain-mesh draws + 61–64 far people per worst view | far-only coarse cells (>60 m), merge normal-mapped far pieces by material, audit "keep" markers, far people reduced at High (visible: user's pick). `?loose` only −7 % |
| H3 | Med-High | High's shadow pass (shadowcache.js:28 MAX_MAP 2048, environment.js:321-327 4096 over ±48 m) | static cache off at High: 75–84 live shadow draws | measure box/casters; 4096 static cache or far-static-only cache; small enemy parts stop casting |
| H4 | Medium | walk planner (walknav.js:70-107, 253-273) | one depot frame: 249 new cells, 13,518 physics calls | count over 5 min; budget new cells; slice smoothing; prebuild the town's cells |
| M1 | Medium | GC: 649–877 KB/frame (three.js uniform setters, getParameters ×20–40/frame for the shadow depth material, rig.js:1011/664, handik.js:24, physics.js:124/78, camera.js, shadowcull.js:313) | GC pauses | fewer draws; one depth material per caster type; deopt checks |
| M2 | Medium | far townspeople at High (drawcull.js:433) | 61–64 draws | far detail from ~60 m at High (visible) |
| L1–L4 | Low | bolts (actors.js:1899-1929), drone vectors (enemies.js:604-838), hud.js:147-153, small garbage | small | pools / scratch vectors / cache |
| P1–P3 | hand-off | Auto's hold rule (autoquality.js:205-208), catch-up steps (main.js:3676), hand-picked preset never steps down | — | frame-pacing engineer |

## Action plan (the user picks 1–3)
A. Hitches (H1): dump the slow-frame causes on the Acer (perf84 + game.perf.buf + long-animation-frames + memory); then precompile every reachable program behind the black screen and prepare Auto's rungs asynchronously. Verify: arrival-steps, perfbudget (compiled-after-load), autoquality(-game), fps60-auto, depot-watch, fight58; programs.mjs → 0 programs compiled in view.
B. Draw count from up top (H2): far-only coarse cells, merge normal-mapped far pieces, audit keep markers; target the plateau/depot from ~470–500 main draws toward ~310. Verify: sweep, perfbudget, drawcalls, interior-flicker, hidden-tris, doorcull, worldfit, room-cutaway, arrival-steps + pixel A/B.
C. High's shadow pass (H3): split cache/box/casters; a 4096 static cache or far-static caching; small enemy parts off. Verify: weather, q_shadow/q_casters/q_ab, autoquality, P155's check.
