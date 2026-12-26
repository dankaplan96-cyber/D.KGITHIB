# Laptop run, Intel UHD 620, build 0.50.0 (v230), 10.12.2026

Real hardware (the user's laptop, run from the game's menu: Benchmark → Run): Chrome 158, Intel UHD Graphics 620
(Direct3D11), 1280×720, devicePixelRatio 2, 60.0 Hz, plugged in, camera follow, GPU timer yes. Preset balanced:
pixel ratio 1, MSAA 0×, edges smoothed in the output pass, shadows 2048 px, bloom off, lamps 6. Shader programs
compiled while measured: 0. (Not SwiftShader: these are the laptop's own numbers.)

| route | fps | p95 ms | late frames | GPU p50 / p95 ms | CPU p50 / p95 ms | calls (shadow) | tris |
|---|---|---|---|---|---|---|---|
| street | 52.3 | 33.4 | 44 of 313 | 13.43 / 14.8 | 17 / 20.5 | 140 (24) | 412k |
| sweep | 50.8 | 33.4 | 51 of 305 | 13.76 / 17.26 | 16.4 / 22.9 | 170 (22) | 502k |
| interior | 60 | 16.8 | 0 | 10.41 / 11.21 | 6.2 / 8.3 | 74 (6) | 231k |
| combat | 59.8 | 16.9 | 1 | 7.16 / 8.26 | 8.1 / 11.5 | 152 (55) | 239k |
| transition | 59.3 | 16.9 | 1 | 9.55 / 11.62 | 6.3 / 10.6 | 70 (6) | 230k |
| hamalayi | 60 | 16.9 | 0 | 9.39 / 10.37 | 7.2 / 8.7 | 30 (1) | 134k |
| zstreet | 58.8 | 16.9 | 7 | 8.76 / 13.13 | 10.6 / 18.1 | 76 (4) | 231k |

(arrival: one frame only, not a reading.) All routes: 104 late frames of 2134 (4.9 %), worst frame 50.2 ms.

One thing changed at a time, Balanced street (4 s each, in this order):

| change | fps | GPU p50 ms (shadow map) | CPU p50 ms | calls |
|---|---|---|---|---|
| as is (first window) | 52.3 | 13.43 (1.88) | 17 | 140 |
| edges in output, no MSAA (the preset already is this) | 57.0 | 12.56 (1.82) | 12.5 | 146 |
| res ×0.9 sharpened | 58.8 | 11.77 (1.85) | 13.8 | 146 |
| shadow map kept (no shadow pass) | 59.0 | 10.66 (n/r) | 11.1 | 112 |
| no shadows | 48.4 | 12.39 | 19 | 110 |
| shadow cache off | 49.7 | 13.82 (1.29) | 17.1 | 175 |
| shadow slices as before (?perf613shadow=old) | 53.5 | 13.66 (2.01) | 17.1 | 147 |
| shadow map as Medium's (1024 over ±36 m) | 59.5 | 11.35 (0.44) | 12.1 | 135 |
| trees and grass as Medium's | 56.0 | 12.56 (1.83) | 14.3 | 153 |
| no lamps | 49.8 | 14.36 (2.06) | 18.1 | 143 |
| draw batches off | 51.0 | 14.04 (1.99) | 17.7 | 193 |
| medium preset as is | 56.2 | 11.75 (0.50) | 13.9 | 135 |

## Reading (against the 8.12 run, v229)

- Street Balanced 39.3 → 52.3 fps; GPU p50 18.3 → 13.43 ms (scene 15.8 → 11.51, shadow map 2.5 → 1.88); CPU p95 29.2 →
  20.5 ms. Medium's street 55 → 56.2. Late frames: 14 % of the street's frames (was far more).
- The street is now limited by the CPU side (p95 20.5 ms against the GPU's 14.8): each of the 14 frames over 33 ms had
  18–29 ms of work before it.
- Noise: the "edges in output, no MSAA" line sets MSAA to 0, which this preset already has, so it should equal the
  first line: 57.0 against 52.3 fps, CPU 12.5 against 17. Differences of about 5 fps between single 4 s windows are
  not readable. The first window may carry warm-up. The GPU timer's split (scene / shadow map) is steadier than fps.
- The one GPU cost that is clear: the shadow pass, 1.88 → 0.44 ms with Medium's map (1024 over ±36 m). The scene pass
  (11.5 ms) does not change with it. That cut is visible (texels 4.7 cm → 7 cm; shadows reach 36 m instead of 48 m
  from the player): pictures and the user's approval first, nothing is changed.
- The sweep has a burst of five frames with 36–55 ms of work at 0.9–1.7 s (two frames of 50 ms): to be looked at.
- Trees and grass as Medium's: no GPU gain (12.56 ms, 153 calls: more draws). No lamps and draw batches off: no gain.
