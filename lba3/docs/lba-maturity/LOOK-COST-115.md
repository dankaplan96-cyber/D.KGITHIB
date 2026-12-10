# LOOK-COST-115: what the look costs on the real GPUs, per preset (ORDER-115)

**The build:** `ccr-c1c2c4b9-dep6ed` at ee570793a (v214, game 0.50.0), served locally.

**The machine:** the desktop machine (Acer Nitro 5, i5-8300H). Nobody was playing on it during the runs.
- **GTX 1050:** Chrome, ANGLE D3D11.
- **Intel UHD 630:** Edge, ANGLE D3D11 (Windows gives Edge the Intel GPU).

**The setup:**
- Real time, the game's own loop. Resolution Full, Auto off, Follow camera at far, Classic controls.
- A chapter-3 save (from PLAY-101's `05-project-b`).

**The tool:** `lba3-bench/hw82/look115.mjs`, run by `batch115.sh`. The raw log is `out115/look115.log`, with 156 measured rows. Every run exited 0.

## How it was measured
- **Places:**
  - the square at dusk, and again at night (-42, -2);
  - the harbour pier at sunset (-116.5, 44);
  - a Zeelich street at dusk;
  - the tavern;
  - the Dino-Fly's flight from the Citadel perch, 60 s with steering keys.
- **Each preset:**
  - First, the switch to it: the longest frame in the 4 s after `applySettings`.
  - Then 12 s with the camera turning (Q held 1.5 s, let go 0.5 s), or the flight.
- **The numbers:**
  - rAF intervals (fps, p50, p95, p99, max, and frames over 34 ms);
  - the game's GPU timer (`perf.stats().gpuMs` p50 and p95, by pass);
  - draw calls, triangles and programs.
- **The GPU timer runs only with `G.benching = true`,** as `bench.js` sets it. That flag also holds the weather and turns off autofit and the frame cap. The sky was pinned to each place's hour.
- **Vsync:** both screens refresh at 60 Hz, so fps is capped at 60. A frame that misses 16.7 ms waits for the next refresh (33.3 ms, then 50 ms). Read the GPU ms for the real cost.
- **1920 × 1080 runs at about 57 fps even on Low** (p50 17.4 ms), with the GPU at 6–8 ms on the GTX. The window (1944 × 1172) is bigger than the 1920 × 1080 screen, so the browser presents it off the screen's own rate. This is a cap of the measurement, not of the game.

## The results: fps (rAF) · GPU ms p50
### GTX 1050, 1366 × 768
| Place | Low | Medium | Balanced | High |
|---|---|---|---|---|
| Square, dusk | 60 · 6.5 | 60 · 8.5 | 60 · 8.8 | 60 · 9.8 |
| Square, night | 60 · 8.2 | 60 · 8.6 | 60 · 8.6 | 60 · 9.7 |
| Harbour, sunset | 60 · 7.6 | 60 · 9.4 | 60 · 9.0 | 60 · 8.2 |
| Zeelich street | 60 · 8.3 | 60 · 9.7 | 60 · 9.6 | 60 · 9.5 |
| Tavern | 60 · 4.8 | 60 · 5.5 | 60 · 6.7 | 60 · 6.6 |
| Flight | 60 · 4.1 | 60 · 7.2 | 56.9 · 7.8 | 56.6 · 6.3 |

### GTX 1050, 1920 × 1080 (capped at about 57)
| Place | Low | Medium | Balanced | High |
|---|---|---|---|---|
| Square, dusk | 57 · 6.9 | 57 · 9.4 | 57 · 10.1 | 56 · 12.1 |
| Square, night | 57 · 8.3 | 57 · 9.3 | 56 · 10.0 | 56 · 12.3 |
| Harbour, sunset | 57 · 9.5 | 57 · 10.3 | 57 · 10.2 | 57 · 9.5 |
| Zeelich street | 56 · 10.1 | 56 · 10.7 | 56 · 11.2 | 56 · 11.6 |
| Tavern | 57 · 8.0 | 57 · 8.9 | 57 · 7.5 | 57 · 8.1 |
| Flight | 57 · 5.6 | 57 · 8.2 | 57 · 8.0 | 57 · 5.8 |

### Intel UHD 630, 1366 × 768
| Place | Low | Medium | Balanced | High |
|---|---|---|---|---|
| Square, dusk | 56 · 12.4 | 53 · 17.3 | 47 · 19.6 | **33 · 26.9** |
| Square, night | 60 · 11.8 | 53 · 17.5 | 47 · 19.8 | **32 · 27.2** |
| Harbour, sunset | 60 · 11.6 | 59 · 15.6 | 54 · 17.1 | **38 · 22.4** |
| Zeelich street | 60 · 11.8 | 57 · 16.0 | 47 · 19.7 | **32 · 27.4** |
| Tavern | 60 · 10.8 | 60 · 14.0 | 57 · 16.4 | **40 · 21.4** |
| Flight | 60 · 8.6 | 60 · 11.7 | 56 · 12.3 | 56 · 14.2 |

### Intel UHD 630, 1920 × 1080
| Place | Low | Medium | Balanced | High |
|---|---|---|---|---|
| Square, dusk | 57 · 15.6 | **35 · 26.7** | **32 · 30.0** | **22 · 41.3** |
| Square, night | 56 · 15.5 | **35 · 26.8** | **31 · 30.4** | **22 · 41.5** |
| Harbour, sunset | 57 · 13.3 | **34 · 26.9** | **33 · 28.6** | **24 · 37.8** |
| Zeelich street | 56 · 11.9 | **35 · 26.8** | **30 · 32.1** | **21 · 44.5** |
| Tavern | 56 · 12.2 | **40 · 23.7** | **35 · 26.9** | **25 · 35.4** |
| Flight | 57 · 12.4 | 49 · 18.9 | 46 · 20.2 | **35 · 25.0** |

### What each preset draws (the same on both GPUs)
| | Low | Medium | Balanced | High |
|---|---|---|---|---|
| Square: draw calls / triangles | 220 / 0.62 M | 260 / 0.69 M | 277 / 0.70 M | 318 / 1.09 M |
| Zeelich street: calls / triangles | 172 / 0.31 M | 204 / 0.37 M | 227 / 0.37 M | 267 / 0.71 M |
| Flight: calls | 18 | 22 | 22 | 34 |
| Pixel ratio | 0.85 | 1 | 1 | 1 |
| Shadow pass (GPU ms, square, GTX / UHD at 1366) | 0 / 0 | 0.8 / 0.6 | 1.1 / 1.8 | 1.2 / 2.3 |

- **Programs** are counted for the whole session, so they are not a per-preset cost. The title has 116. Low in the square brings 206, Medium adds about 106 (to 312), Balanced about 105 (to 417), and High 1. The flight adds 36 over the four presets (420 → 454 on the GTX).
- **The CPU is not the limit.** The game's sim takes 2.2–4.7 ms and its render submit 1.9–10.6 ms, for every place and preset on both GPUs.

## The switch between presets
| | GTX 1366 | GTX 1920 | UHD 1366 | UHD 1920 |
|---|---|---|---|---|
| First switch to Low (the session's first, square) | 267 ms | 263 ms | 786 ms | 263 ms |
| **First switch to Medium** (square) | **2033 ms** | **2020 ms** | 36 ms * | 37 ms * |
| **First switch to Balanced** (square) | 17 ms * | **2533 ms** | 35 ms * | **2686 ms** |
| First switch to High (square) | 17 ms | 246 ms | 88 ms | 193 ms |
| Later switches, the longest | 83 ms (Zeelich → High) | 422 ms (tavern → Medium) | 263 ms (flight → Balanced) | 404 ms (flight → Balanced) |
| High → Low, the longest | 17 ms | 354 ms (harbour) | 33 ms | 35 ms |

- **The freeze comes with a preset's first use.** In the GTX runs Medium and Balanced each bring about 105 new programs, and the 2–2.7 s freezes fall on those first switches.
- **Not every first use freezes.** On the GTX at 1366, Balanced's first switch brought 105 programs in 17 ms. On the UHD the counts grew later (204 → 207 → 314 → 426) without a freeze. So the compile is the likely cause, not a proven one.
- **\* Where the switch shows no freeze:** see the line above. On the UHD at 1366, the square-dusk Low switch was already 786 ms.
- **After the first time:** switches cost at most 0.4 s, and High → Low at most 0.35 s.

## Each new feature on High at 1920 × 1080 (the escape `=old` against now)
GPU ms p50. A minus sign means that now is cheaper than the old version.

| Feature | GTX: square dusk / harbour / Zeelich / flight | UHD: square dusk / harbour / Zeelich / flight |
|---|---|---|
| `water260` (the water) | −0.3 / +0.1 / −0.2 / −0.1 | −0.6 / **+1.3** / 0 / **+2.8** |
| `sky261` (the sky) | −0.2 / 0 / −0.3 / +0.1 | −0.9 / +0.9 / 0 / **+4.5** |
| `sky279` (the sky) | −0.2 / 0 / −0.2 / −0.1 | −0.8 / +0.4 / +0.1 / **+1.6** |
| `lamps272` (the lamps) | **−1.5** / **−1.2** / **−1.1** / −0.7 | −0.6 / +0.2 / **+1.3** / +0.2 |
| `perf281` | −0.3 / −0.2 / −0.4 / −0.5 | −0.8 / +0.2 / 0 / +0.2 |

- **Night and the tavern** are within ±0.5 ms for every feature on both GPUs.
- **The flight's numbers are less sure than the others.** Each flight follows its own path, and each was run once. The other places differ between runs by less than 0.5 ms.
- **Fps:** none of these differences changes fps on the GTX. On the UHD, High at 1920 runs at 21–25 fps with or without each feature. The one change: with `sky261=old` the flight runs at 40 fps instead of 35.

## The cold start (page → title, a fresh browser context with an empty cache)
| | GTX 1366 | GTX 1920 | UHD 1366 | UHD 1920 |
|---|---|---|---|---|
| Page → title | 23.6 s | 22.7 s | 23.6 s | 20.5 s |
| The longest frame while building | 2.57 s | 2.14 s | 2.52 s | 2.83 s |
| The next two | 2.32 s, 1.70 s | 1.97 s, 1.83 s | 2.00 s, 1.59 s | 2.16 s, 1.52 s |
| `perf.load`: total / shaders / Citadel | 14.6 / 6.3 / 6.8 s | 13.4 / 7.0 / 5.8 s | 13.9 / 7.7 / 6.9 s | 11.2 / 7.3 / 5.1 s |

- **Across all 14 runs:** page → title took 20.5–23.7 s, and the longest frame was 2.0–3.0 s (3.0 s on the UHD with the escapes).
- **Where the long frames fall:**
  - the first, at about 7 s, is the Citadel's last build step, before "Building Twinsen's house…";
  - the second, at about 12 s, is "Preparing the story…";
  - the third, at about 15–16 s, is "Preparing graphics…".
- **The game's own longest step:** 3.3 s (`longestStep`).

## Verdicts
### Per feature
| Feature | Verdict | Why |
|---|---|---|
| `water260` | **Keep** | It is free on the GTX. On the UHD it costs 1.3 ms at the harbour, where it is seen, and may cost up to 2.8 ms in flight. That changes no fps on High: High at 1920 on the UHD is at 24 fps either way. |
| `sky261`, `sky279` | **Keep** | They are free on the ground on both GPUs (within ±0.9 ms). The one cost is in flight on the UHD: 1.6 and 4.5 ms, from one run each. That is worth one repeat before anything is done. |
| `lamps272` | **Keep** | It is cheaper than the old lamps on the GTX by 1.1–1.5 ms. On the UHD it is the same, except +1.3 ms in Zeelich. |
| `perf281` | **Keep** | It saves 0.2–0.5 ms on the GTX, and is the same on the UHD. |

**None needs High only, and none needs making cheaper for its own sake.** The UHD's cost is not in these features. It is in the scene pass at full pixel ratio (see below).

### Per preset
- **The GTX 1050:**
  - Every preset holds the screen's rate at both resolutions, everywhere measured.
  - The heaviest is High at 1920: 12.3 ms in the square at night, 13.5 ms at p95. That is about 4 ms of room under 16.7 ms.
  - **Balanced is not needed on the GTX:** it costs 0.3–1 ms less than High and holds the same fps.
- **The UHD 630:**
  - **Only Low holds 56–60 fps,** at both resolutions.
  - **At 1366:**
    - Medium is just over the 16.7 ms line (15.6–17.5 ms), so it sits at 53–60 fps;
    - Balanced reaches 47–57 fps (16.4–19.8 ms);
    - High reaches 32–40 fps (21–27 ms).
  - **At 1920:** Medium and Balanced fall to 30–40 fps and High to 21–25.
  - **Balanced as it is does not fit the UHD.** At 1366 it costs 7–8 ms more than Low (19.6 against 12.4 ms in the square): 2 ms of that is shadows, and the rest is the pixel ratio (1 against 0.85) and the scene.
- **What follows:**
  - On the UHD, the default should be **Low**. I did not check what Auto picks there.
  - **Balanced earns its place** only if it is made to fit the UHD at 1366, for example with Low's pixel ratio of 0.85. On the GTX, High already fits.
  - This is a proposal for the cloud. I measured it, but I did not test the 0.85 Balanced.
- **The first switch to Medium or Balanced can freeze the game for 2–2.7 s,** most likely while their programs compile. A player who tries the presets in the menu feels it once per preset. Compiling them when the menu opens, or warming them during the load, would hide it. That is a proposal, not tested.

## Pictures (`captures/look-115/`)
`square-dusk-presets.jpg`, `harbour-presets.jpg` and `zeelich-presets.jpg`: the four presets on the GTX at 1366, taken mid-turn, so the angles differ a little. All 40 screenshots (GTX and UHD at 1366) are in `lba3-bench/hw82/out115/shots/`.

## Notes
- **Two 404 responses come at every start** ("Failed to load resource"). The log did not catch their paths: the response hook did not record them, only the console's text.
- **The flight at 1366 on the GTX runs at 57 fps on Balanced and High** (p50 17.4 ms), while the GPU (6–8 ms) and the CPU (2–3 ms) leave room. On Low and Medium it runs at 60. Not explained, and small.
- **The UHD on High in flight:** 1310 frames over 34 ms in 60 s at 1920, and 17 at 1366. Frames alternate between 16.7 and 33.3 ms.
- **Not covered:**
  - other machines;
  - Firefox;
  - the UHD in Chrome;
  - Auto on;
  - weather other than the pinned sky;
  - fights and crowds.

No code changes.
