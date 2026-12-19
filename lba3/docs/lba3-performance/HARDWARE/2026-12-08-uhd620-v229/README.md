# The user's laptop, Intel UHD 620, v229 (8.12.2026): the in-game benchmark (Settings → Benchmark)

**Real hardware, measured by the user.** Chrome 158, plugged in, window 1280×720 at devicePixelRatio 2, a 59.9 Hz
display (rAF median 16.68 ms), D3D11 through ANGLE, GPU timer available, KHR_parallel_shader_compile yes. The old
benchmark (`bench.run`, the orbit camera, every preset and the breakdown), build 0.50.0, 14:19. The user copied the
text by hand; the key lines are below (the whole text is in the session's chat of 8.12).

The machine's first-start pick is **Low**. The user plays on **Balanced** (chosen by hand; the governor is off).

## Per preset, fixed resolution (fps · GPU p50 ms · the limit)

| route | Low | Balanced | High |
|---|---|---|---|
| street | 56.8 · 10.7 · CPU (p95 CPU 19.3 vs GPU 12.8) | **39.3 · 18.3** (scene 15.8, shadow 2.5) · CPU p95 29.2 / GPU p95 20.3 | 31.9 · 24.1 |
| interior | 60 · 8.1 | **50.1 · 13.8**, one 150 ms stall | 35.8 · 20.3 |
| combat | 60 · 6.2 | 59.8 · 8.7 | 50.7 · 12.0 |
| transition | 60 · 7.8 | 49.8 · 12.5 | 41 · 17.9 |
| arrival | 56.8 · 12.4 | 45.4 · 17.6 | 34.6 · 24.5 |
| hamalayi | 58.4 · 9.9 | 57.2 · 12.5 | 36.7 · 19.9 |

As played (automatic resolution on): Balanced street 50.5, interior 57.7, transition 57.2, **arrival 44.2**; Low arrival
35.7 (the resolution fell to ×0.84 and stayed: 812k triangles, 292 calls).

## Medium on the street, one cost changed at a time (as is: 55 fps, GPU p50 12.58 ms, submit CPU 9.8 ms)

| change | fps | GPU p50 ms |
|---|---|---|
| **no MSAA** | **59.8** | 11.13 |
| **edges in the output pass, no MSAA** | **59.2** | 11.56 |
| no characters | 59.5 | 11.30 |
| res ×0.9 (sharpened / plain) | 57.2 / 58.0 | 12.04 / 11.76 |
| shadow map kept (no shadow redraw) | 57.7 | 11.86 |
| 8-bit target | 58.0 | 11.73 |
| shadow cache off | 53.5 | 13.19 |
| draw batches off | 53.5 | 12.6 (211 calls) |
| depth resolve on | 38.2 | 20.16 (keep it off) |
| no static scenery | 60 | 10.1 (55 calls, submit 5.4 ms) |

Medium interior (as is 58.2, GPU 11.29): **no lamps 60 fps, GPU 7.18** (the lamps cost ~4 ms in a room); no MSAA 8.05;
res ×0.6 7.21.

High street: no bloom 39.1 fps against 29.4 (bloom costs ~7 ms of GPU at High).

## Reading (the perf research's table, PERF-RESEARCH-613 §5)

1. **Balanced is too heavy for this GPU on the street**: GPU p50 18.3 ms is over the 14 ms budget, and the CPU p95 (29 ms)
   is over it too. Medium on the same street: 55 fps, GPU 12.6.
2. **MSAA 2× is the largest single GPU cost** that the look can spare: without it, Medium's street holds 59.8 fps; with the
   output pass's edge smoothing in its place, 59.2. This needs before/after pictures and the user's approval (a look
   change).
3. **Interior lamps** cost ~4 ms of GPU in a room at Medium (6 lamps at Balanced): a cheaper lamp path or fewer lit lamps
   indoors on an integrated GPU.
4. **CPU on the street** (submit 8–14 ms, people 1.5–2.1 ms): draw submission is the CPU's half (PERF-RESEARCH-613 §6 #2,
   #3: static casters drawn live, far batches).
5. **Arrival** (the first seconds in a new area): 292–308 calls, 812k–863k triangles, on every preset; the long frames
   there are CPU and GPU together.
6. High is not for this machine (30 fps on the street).

Not measured here: the new run (`?perf613run` / the menu's Run from the next version) with its per-route percentiles and
the perf613shadow A/B line.
