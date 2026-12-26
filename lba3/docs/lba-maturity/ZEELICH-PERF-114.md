# ZEELICH-PERF-114: Zeelich on Medium on the real GPUs (ORDER-114)

**The machine:** the desktop machine, Acer Nitro 5, i5-8300H, mains power, Windows "Balanced". Its two GPUs are measured:
- **GTX 1050:** Chrome, ANGLE D3D11.
- **Intel UHD 630:** Edge, the iGPU.

**The build:** `ccr-c1c2c4b9-dep6ed` at ef979e7f (v207 era), served locally. 1920 × 1080, pixel ratio 1, the Follow camera
at far, Classic controls, vsync 60 Hz. The tool is `lba3-bench/hw82/zee114.mjs`.

**The save:** made by the input playthrough (ORDER-101) at Zeelich's arrival, chapter 3. The streets have chapter 3's life.

**Nothing else ran on the machine during these runs.**

## How
At each spot, Twinsen is set down 4 m off the spot. Then he is walked there by keys for 20 s: Up held, turns, a full 360°
turn, a step back.

**Recorded:**
- the game's `perf.stats()` over the walk;
- every frame's interval (rAF);
- the long tasks (PerformanceObserver);
- a CPU profile (CDP, 0.5 ms) summed over the frames over 50 ms;
- a screenshot with the F9 overlay (`captures/order-114/`).

**The spots:** the arrival (the dock), the market (the street's middle), the old mill's wheel, the bore's platform. The
cistern lift has no position the tool could read (`R.lift`), so it was not visited.

## Medium, GTX 1050
| Spot | frame p50 / p95 (ms) | fps | sim p50 / p95 | render (CPU) p50 / p95 | draw calls p50 / p95 | triangles | lost |
|---|---|---|---|---|---|---|---|
| Arrival | 16.7 / 16.9 | 59 | 3.2 / 4.9 | 3.0 / 6.0 | 66 / 232 | 188k | 0.23 s |
| Market, the mill's wheel | 16.7 / 16.9 | 58.9 | 4.4 / 6.1 | 3.8 / 5.9 | 118 / 260 | 366k | 0.27 s |
| Bore's platform | 16.7 / 16.8 | 60 | 4.0 / 5.2 | 5.4 / 7.3 | 227 / 359 | 524k | 0 |

- **On pace:** 1196–1200 of 1200 frames each walk.
- **Long tasks:** 0–2 per walk. The profile shows no game code in the long frames.
- **The one or two intervals of 330–770 ms per walk come at its start:**
  - In two walks the game's own frame max stays at 17–33 ms while the rAF list shows such a frame, so these are the
    CDP profiler starting and the set-down just before. They are not frames a walking player gets.
  - The `lost` 0.2–0.3 s is the same moment.
- **No stall was felt in play here.**

## The A/B at the mill (Medium, GTX), one switch at a time
| Build | p95 | sim p50 | render p50 | calls p50 / p95 | triangles |
|---|---|---|---|---|---|
| as it is | 16.9 | 4.4 | 3.8 | 118 / 260 | 366k |
| `?visual286=old` | 16.8 | 4.3 | 3.7 | 112 / 258 | 366k |
| `?lampday289=old` | 16.9 | 4.5 | 3.8 | 111 / 241 | 375k |
| `?contour293=old` | 16.9 | 4.2 | 4.0 | 114 / 257 | 390k |
| `?sky279=old` | 16.8 | 4.4 | 3.8 | 110 / 257 | 367k |

**None of them changes the frame time or the stalls on this GPU.**

**Not tried:** the build from 25.11. The installed desktop app is that build, but it cannot load a save made by today's game
at Zeelich.

## High and Low at the mill (GTX)
| Quality | p95 | sim | render | calls p50 / p95 | triangles | pixel ratio |
|---|---|---|---|---|---|---|
| High | 16.9 | 4.2 | 4.1 | 144 / 314 | 726k | 1 |
| Medium | 16.9 | 4.4 | 3.8 | 118 / 260 | 366k | 1 |
| Low | 16.9 | 4.3 | 3.3 | 92 / 216 | 320k | 0.85 |

All three hold 60 fps on the GTX.

## Medium, Intel UHD 630 (Edge)
| Spot | p50 / p95 | fps | sim | render | calls p50 / p95 | triangles |
|---|---|---|---|---|---|---|
| Arrival | 16.7 / 33.2 | 56.9 | 3.2 / 5.7 | 4.5 / 9.0 | 66 / 211 | 188k |
| Market, the mill | 16.7 / 33.3 | 51.5 | 4.4 / 6.5 | 4.7 / 8.8 | 100 / 256 | 346k |
| Bore's platform | 16.7 / 33.4 | 47.6 | 3.8 / 5.7 | 6.7 / 13.0 | 188 / 357 | 447k |

**On the UHD**, every few frames one takes two refreshes (p95 33 ms), so 48–57 fps. It is playable, not smooth: the GPU's
share, heaviest at the bore (render 6.7 / 13 ms).

## The user's own stall on this machine (2.12, the itch build, the market's wheel)
**What the user's overlay showed:** p95 116 ms, max 216 ms, sim 7.8 + render 12.5 ms, 56 of 120 frames slow, and the
automatic resolution at ×0.6.

**What this run shows at the same spot:** sim 4.4 + render 3.8 ms.

**The cause on this machine:**
- The user played while the desktop agent's benchmarks were running on the same machine: a second Chrome drawing the game
  (ORDER-114's first runs, `perf100.mjs`, four places at 1920 × 1080).
- Two games on one CPU and GPU give about twice the CPU time per frame, and these stalls.
- The agent has run long test batches in the background through the day, so earlier stalls the user felt here may have the
  same cause.
- This is the agent's mistake: from now on, nothing runs in the background while the user plays.

**Not covered here:** the user's other machine, the gaming PC the cloud names. Its stall (chapter 3) is not measured here.
On this one, with nothing else running, Medium does not stall.

## Not done
- a 3-minute continuous walk between the spots (each spot was walked 20 s; the set-down replaces the walk between them);
- the cistern lift;
- a Performance-panel trace (the CDP CPU profiles are saved in `lba3-bench/hw82/out114/*.cpuprofile`, not in git);
- the GPU timer (`gpuMs` was null: no timer query in this Chrome).
