# PERF-281: what costs frame time and load time (P167)

**Evidence: automated runtime only (SwiftShader).** Headless Chromium, ANGLE on SwiftShader, this shared 4-core / 16 GB
container with other suites running (load 4–14 during the runs; noted per run), one browser at a time, SERVE=1.
Counts (draws, triangles, programs, bytes, fills, sums, screen shares) are exact. Every millisecond is this machine's
CPU and is **relative only**. No GPU number is claimed: on SwiftShader the "GPU" is the same CPU, and its raster time was
dominated by triangle volume and by the machine's load (see §2.3), so fragment-shader costs are given as screen share and
shader work per pixel, not as time.

Base: `ccr-c1c2c4b9-dep6ed` at 784f02d1 (NOTCHES-275's escape). Preset Medium, picked by hand (Auto off), a 16:9 viewport of 320×180 (CPU runs) and
1280×720 (the first census), DPR 1, Follow camera.

Earlier measurements are not repeated: render submission, culls and matrices (PERF-CPU, CPU-WALK, PERF-SUBMIT,
CPU-RELIEF), the arrival's preparation and shader warm-up (PERF_ARRIVAL, ARRIVAL-STEPS), Auto's steps (PERF-200,
AUTO-P95), hidden triangles (HIDDEN-TRIS), the Dino-Fly's counts (DINOFLY-206 §5). This pass covers what came after them:
LAMPS-272's far pools and the lamp term at dusk, SKY-261, WATER-260/265, NOTCHES-275's chamfer pass, the voice packs.

Tools (all new, in `tools/`):
- `perf281-probe.mjs`: one boot; startup steps, the voice manifests' parse, then per place a census (draws by system,
  shadow passes, triangles, programs, textures, geometries, lights), each system's screen share (pixels that change
  when its draws are skipped), the far pools' sums and the buffer bytes sent a frame, and timed frames with each system's
  draws skipped in interleaved blocks (base − variant = its share). `MODE=cpu|raster`, `PLACES=`, `ROUNDS=`.
- `perf281-notches.mjs`: Citadel's chamfer pass re-run in the page on the same solids, timed, its fills fingerprinted;
  `PROF=` a CPU profile.
- `perf281-ab.mjs`: this pass's change, A/B: the far pools' sums and bytes a frame, walking and standing; every frame's
  lattice checked against a whole sum, float for float. `OLD=1` the `?perf281far=old` side (one page load a process).

## 1. The ranked table

Ranked by what it is likely to cost a player, from the evidence here. "Measured" = counted or timed here; "inferred" =
from screen share and the shader's work per pixel, not timed.

| # | Cost | Where | Evidence | Size here |
|---|---|---|---|---|
| 1 | **Render submission** (three's render: culls, matrices, per-draw state) | every outdoor place | measured (CPU) | Half the frame's JS: square 6.5 of 12.6 ms, Zeelich 6.5 of 12.4, room 3.5 of 6.3, flight 3.2 of 6.2. Already cut by PERF-CPU/CPU-WALK/PERF-SUBMIT; CPU-RELIEF §3.3 lists what is left |
| 2 | **Triangles** (vertex work) | square 423 k, Zeelich 288 k, room 231 k, flight 102 k | measured (counts); SwiftShader's raster follows them | Dominates SwiftShader's raster: at the square ~0.5–1 s a frame whatever the canvas size (1280×720 vs 320×180 differed mainly by the machine's load) |
| 3 | **The sea's shader** (WATER-260/265) | square 18 % of the screen (one frame, one heading of the turning street route), flight 57 % | screen share measured; per-pixel cost inferred; flight: skipping it cut SwiftShader's raster 17 % | 3 texture reads a water pixel, +2 where the seabed shows, plus the shore, ripples, rings and glitter ALU. The flight is the place where it matters most |
| 4 | **The lamp term in every lit program** (LAMP-252, used by LAMPS-272 at dusk) | every lit pixel outdoors from dusk; Medium ≤ 8 lamps, High ≤ 16 | lamps in the term counted (square 5, Zeelich 4); per-pixel cost inferred; not separable on SwiftShader | per lamp per lit fragment: a distance test, then a sqrt, falloff and facing (~15 ALU). Full screen, so on a fill-bound integrated GPU it is plausibly the costliest of the new night features |
| 5 | **The sky dome** (SKY-261) | 0 % of the Follow view at the square and in Zeelich (hidden behind the world), 35 % in the flight; the title and films | screen share measured; flight: skipping it cut SwiftShader's raster 16 % | 3–4 cloud-texture reads and hash noise per pixel. Matters in the flight, the title and wide shots, not in street play |
| 6 | **The far pools** (LAMPS-272) | from dusk outdoors: square 2.4 % of the screen, **Zeelich 45 %** | measured: draws, screen share, bytes | 1 blended draw, cheap shader (no texture), but over almost half of Zeelich's view. Its lattice was **re-sent whole every frame**: 83.7 KB/frame on the square, 59 KB in Zeelich = 77 % / 47 % of all buffer bytes the frame sent. **Cut here where the sky holds one state (§3); unchanged while it blends** |
| 7 | **Physics queries**, chamfer fills included | square 0.6 ms, Zeelich 1.4 ms, room 0.1, flight 0.3 | measured (CPU section) | NOTCHES-275's fills (400 across the built areas) cost ~0.2 ms of it on the square (fills switched off: 0.4). A cheaper fill test was tried and rejected (§3.2) |
| 8 | **The shadow pass** | one directional map everywhere; shadow draws: square 22–29, Zeelich 10, room 2, flight 4 | measured (counts; shadowMap CPU 0.7 / 0.2 / 0.2 / 0.3 ms) | Small after PERF-BATTERY's batching and static cache |
| 9 | **Lights** | hemisphere + directional (1 caster) + the light pool's 4 point lights (Medium) outdoors and in the room; the flight 0 points | measured (counts) | Unchanged by the new features (the far pools and the term are not lights) |
| 10 | **water260.update / sky261.sync per frame** | | measured | ~0.00 ms (below the timer's step); no allocation |

**Load time** (run `cpu1`, load ~7: 36.9 s from the page's start to the title = the page and modules ~3 s, then the
build, `loadTimes.total` 13.8 s, then the preparation, `loadTimes.shaders` 19.3 s; at load 13 the build alone took 67 s):

| # | Cost | Evidence | Size here |
|---|---|---|---|
| L1 | **The preparation** (`prepare()`: 93 programs compiled, textures, geometry, shadow and draw batches, the first frame) | measured; broken down before (PERF_ARRIVAL) | 19.3 s here; SwiftShader compiles synchronously on the CPU, not a GPU figure |
| L2 | **Citadel's build** | measured | 8.2 s of world steps, 9.0 s to the end of Citadel's builders (`loadTimes.citadel`), of the build's 13.8 s |
| L3 | **NOTCHES-275's chamfer pass** (`physics.js smoothNotches`) | measured | Citadel at startup **599–974 ms in one block, no paint between** (three boots, load 7–13; 169 fills). It runs after `loadTimes.citadel` is taken (main.js), inside the build's `total`: 924 ms was 6.7 % of that run's 13.8 s build, 2.5 % of its 36.9 s to the title. The well: 66 ms against its build's 85. The house 33 ms (build 418). Re-run warm on the same solids: 171–191 ms (first run 368): most of the startup figure is the code running cold. Profile (warm): `sd` 32 % self, `tryFill` 45 % inclusive (its lattice and `end` walks), the pair loop 15 % |
| L4 | **Voice manifests** | measured | `voice-el/manifest.json` 2.6 MB: JSON.parse 9–20 ms + the line index 7–12 ms, once, on the main thread; voice2 538 KB 2–3 ms; voice 277 KB 1–2 ms. In this headless run no voice file was asked for during boot or play (no audio started), so when it lands in a player's session was not observed |
| L5 | **Voice packs** | counted from the manifest; code read; earlier timings cited | 65 packs, **196 MB** in all (a chapter 3–30 MB; the first pack ~2 MB, the rest up to 4 MB; RELEASE-179 shipped 18 packs of 2.0–3.5 MB). Load timing, measured before (TALKDELAY-268, in `voice.js`): a line whose pack was not in yet waited 2.46–2.53 s at 2 MB/s and then fell back to the Expressive voice; since then a line is fetched by its byte range (~50 KB, about a tenth of a second), 1.6–2.2 s where the host ignores ranges. **Memory:** a fetched pack is kept for the session (`PACKS`: removed only on failure or by the tests' `forgetDubs`), so a session played through several chapters keeps each chapter's packs, up to the full 196 MB of compressed bytes. The packs are not in this checkout (published builds only) and no audio runs headless, so neither was re-measured here |

## 2. The four places

Medium, hand-picked; 320×180; Follow camera; dusk pinned (the square at noon too). Draws are one frame's
`renderBufferDirect` calls by system.

| | square, dusk | square, noon | Zeelich, dusk | room (Twinsen's house) | Dino-Fly flight (sky) |
|---|---|---|---|---|---|
| draws main / shadow | 116–128 / 22–29 | 122 / 29 | 132 / 10 | 62 / 2 | 19 / 4 |
| of which sea / sky / far pools / halos / beam / fish | 1 / 1 / 1 / 1 / 1 / 0 | 1 / 1 / 0 / 0 / 0 / 0 | 0 / 1 / 1 / 1 / 0 / 0 | 0 | 1 / 1 / 0 |
| shadow passes | 1 | 1 | 1 | 1 | 1 |
| triangles | 423–426 k | 419 k | 288 k | 231 k | 102 k |
| programs (session) | 97 | 98 | 104 | 104 | 106 |
| textures / geometries | 492 / 1521 | 494 / 1541 | 536 / 1724 | 542 / 1773 | 544 / 1780 |
| lights (visible, lit) | hemi, dir (casts), 4 point | hemi, dir, 2 point | hemi, dir, 4 point | hemi, dir, 4 point | hemi, dir |
| lamps in the term | 5 | 0 | 4 | (room term) | 0 |
| screen share: sea / sky / far pools | 18.4 % / 0 / 2.4 % | 18.4 % / 0 / 0 | 0 / 0 / **45 %** | 0 | **57 % / 36 %** / 0 |
| far-pool lattice | 3,572 points, 4,969 pairs, 55 lamps | (hidden) | 2,519 points, 7,769 pairs, 69 lamps | — | — |
| buffer bytes sent a frame (before §3) | 108.8 KB (far 83.7) | — | 124.6 KB (far 59) | 17.9 KB | 0.7 KB |
| CPU a frame, median (p90) | 12.6 (15.6) ms | — | 12.4 (22.1) | 6.3 (10.7) | 6.2 (9.8) |
| — render(js) / sim / physics / camera / shadowMap | 6.5 / 2.7 / 0.6 / 0.3 / 0.7 | | 6.5 / 2.0 / 1.4 / 0.7 / 0.2 | 3.5 / 1.4 / 0.1 / 0 / 0.2 | 3.2 / (flight) / 0.3 / — / 0.3 |

Run `cpu2` at load 5–14; the square's census also from `cpu1` and the 1280×720 smoke run (load 7–13).

### 2.1 Per-system shares (draws skipped, interleaved blocks)
With each system's draws skipped in turn, 3 rounds of 14 counted frames each: on the CPU every variant was within the
machine's noise (±1 ms on 12 ms: the systems' own JS is tiny, item 10). On SwiftShader's raster:
- square and Zeelich: every variant within noise (±150 ms on ~500 ms), because the raster there is triangle-bound;
- **flight** (few triangles, sea and sky 92 % of the screen): skipping the sea −39 ms, the sky −38 ms of 231 ms
  (−17 %, −16 %); the shadow pass, the far pools and the lamp term ±13 ms (noise; none are drawn there).

### 2.2 The Dino-Fly
DINOFLY-206 §5 has the draw counts (sky 33–34 + 3). Added here: in the flight almost all the pixels are the sea's and the
sky's shaders (57 % + 36 %), the frame's CPU is half the street's, and SwiftShader's raster drops by a sixth with either
one skipped. On a fill-bound GPU the flight's cost is those two shaders.

### 2.3 Why no GPU time
SwiftShader's raster for one frame on the square was 3.5 s at 1280×720 (load 13), 1.0 s at 320×180 (load 9) and 0.5 s at
320×180 (load 6): it follows the load and the triangle count far more than the pixel count. The flight is the one place
where the pixel shaders stood out. A real GPU's timer query (`perf.js GpuTimer`, the in-game benchmark) on the user's
machines is what decides items 3–6.

## 3. Changes

### 3.1 KEPT: the far pools are sent up only where a lamp's share changed (`src/engine/lightlamps.js`)
**Found.** From dusk the far pools' lattice was summed again and both of its attributes sent whole **every frame**, standing
still included (240/240 frames standing, 240/240 walking). Cause: `far272w` compared each lamp's share, a double, with
the `Float32Array` it had been stored in. A share that is not exactly a float32 never matched its own copy, so every lamp
counted as changed every frame. Measured standing at dusk: only one lamp's strength really changes frame to frame (its
cause not identified); walking, a few lamps at the edge of the term's set.

**Changed** (on by default):
- a share is compared as it is stored (`Math.fround`), so the lattice is updated only when a lamp's share really changed;
- then only the points of the lamps that changed are summed again. Each such point is summed from all of its pairs in
  the whole sum's own order (the pairs are laid point by point, so a point's pairs are one run): every value is the
  same float the whole sum gives;
- only those points are sent: each lamp's points as runs (a gap of up to 24 points sent with them), not the whole
  attribute;
- a change while nothing is drawn, or one touching more than a third of the lamps, still takes the whole sum;
- frames stepped and not drawn (a film, a hidden area) would pile up the update ranges three lets go of only when it
  sends: past 256 they are dropped and the next send is whole (measured: 130–195 after 600 undrawn frames, 0 after one
  drawn).

**Escape:** `?perf281=old` or `?perf281far=old`: as before (no index built, the old comparison and whole sum).

**Measured** (`tools/perf281-ab.mjs`, Citadel's square, Medium, 120 frames each; bytes are exact). Dusk pinned, and the
same with the sky running at the game's own rate from 0.86 (inside dusk) gave the same numbers:

| | before (`?perf281far=old`) | after (default) |
|---|---|---|
| far-pool bytes sent a frame, walking the street route | 83.7 KB | **11.2 KB** (−87 %) |
| the same, standing | 83.7 KB | **7.1 KB** (−92 %) |
| all buffer bytes sent a frame, walking / standing | 109.4 / 91.8 KB | 36.8 / 15.6 KB |
| bufferSubData calls for the far pools a frame | 2 | 8.5 walking / 4 standing |
| lattice floats differing from a whole sum, every frame, 240 frames | — | **0** |
| CPU of the sum itself | 0.037 ms a whole sum (both) | — |
| Zeelich at dusk, all buffer bytes a frame (walking a 3 m square; probe's FARSUM) | 124.6 KB | 69.1 KB (updates in 81 of 120 frames) |
| **the sky blending dusk → night** (running from 0.895): far-pool bytes a frame | 83.7 KB | **83.7 KB** (every lamp's strength changes each frame: whole sums, 360 in 240 frames) |

So the saving holds while the sky holds a state (dusk 0.845–0.88, night 0.91–0.95 of the day), not while it blends from
one to the next (sunset → dusk → night → dawn), when every lamp's strength follows the night's gain each frame. Making
the blends cheap too needs the common gain as a uniform of the far pools' shader (the lattice then changes only with the
shares): a change of the shader's floats, so not bit-identical; in the plan (§4, item 4).

Cost: ~30 KB of index arrays per outdoor area with lamps, built once with the lattice. Benefit: the frame's CPU is
unchanged (the sum was already cheap); what goes is ~75 KB a frame copied through the GPU process and re-uploaded on the
GPU at dusk and night outdoors (in Chrome every buffer upload is copied to the GPU process; PERF-CPU measured uploads as
part of the user's late frames). How much frame time that is on the user's laptops is **not measured** here.

**Gameplay:** none touched (a drawn overlay only). The picture is bit-identical (above). `tests/lamp-fade.mjs`: PASS (§5).

### 3.2 REJECTED: the fills' `enabled` test unrolled (`physics.js`, reverted)
Every physics query reads `enabled` of each chamfer fill in its 8 m cell, and a fill's `enabled` is a getter walking its
two solids' snapshot as a list of arrays. An unrolled version (same tests, same order) was measured in the page against
the game's own on the square's real query mix (184 spots, ground / blocked / solid / a step's move, 233 fill reads a
mix, alternating blocks): **slower**, 1.05 against 0.77 ms a mix, same answers. Reverted; physics.js is unchanged, so
`tests/chapter1.mjs` was not needed. (`perf281-ab.mjs FILLS=1` compares the two.)

## 4. Action plan (not done here)

In order of expected value for the player, each needing the measurement named before it is changed:

1. **Measure items 3–6 on the user's GPUs** (UHD 620/630, GTX 1050): the in-game benchmark's GPU timer at the square
   at dusk, Zeelich at dusk and in the flight, each with `?water260=old`, `?sky261=old`, `?lamps272=old` against the
   default. That settles which of the new night/sky/water shaders to cut first. Nothing below should be done on
   SwiftShader timings alone.
2. **The lamp term's loop** (if 1 shows it): Medium's K = 8 lamps in every lit fragment. Candidates: K 8 → 4 on Medium
   with the far pools taking over the rest (they already blend in where the term leaves off), or a per-material skip
   where no lamp reaches (today each lamp already skips pixels outside its range, but the loop runs per pixel). Owner: lighting, with the frame-pacing
   engineer's presets.
3. **The sea in the flight and on Low-end Medium** (if 1 shows it): the seabed, caustics and glitter on High only, Medium
   keeping the shore and ripples (WATER-260 already has a quality switch, `W260.q`).
4. **The far pools in Zeelich** cover 45 % of the screen in a blended pass: draw only the lattice cells within the
   view's distance band where they add light (a cheap index range, the lattice is already per lamp), or fold them into
   the term's band further out. And the sky's blends: the night's common lamp gain as a uniform of the far pools' shader,
   so the lattice is not re-sent whole each frame while dusk turns to night (§3.1).
   Also for hardware: §3.1 trades 2 whole `bufferSubData` calls for 4–8.5 partial ones a frame; whether several small
   updates beat one whole one on ANGLE/D3D11 is for the user's GPUs to show.
5. **NOTCHES-275 at startup** (0.6–1.0 s in one block for Citadel): candidates in order of safety: (a) run Citadel's pass
   in slices across the startup's steps like the batches (ARRIVAL-STEPS' generator pattern), so it never blocks a paint;
   (b) bounding-circle pre-tests before `sd` in `free0`/`sharpBy`/`tips` (exactly safe, ~10–15 % by the profile); (c)
   bake the fills with the area (they depend only on the built solids). Any of these needs the fingerprint of
   `tools/perf281-notches.mjs` unchanged and `tests/chapter1.mjs` plus the stuck sweep.
6. **Voice packs in memory**: let go of a pack of a chapter other than the one being played (and the next) when the
   chapter changes; a line from it is then asked for by its byte range (TALKDELAY-268 already does that). Needs a
   published build (the packs are not in this checkout) and a long-session memory trend to show the accumulation first.
7. **The voice manifest** (2.6 MB, ~20–30 ms once): the mouth envelopes (0.5 MB of it) and per-line fields the game does
   not read could ship in a slimmer runtime index. Low value; only if a hitch is seen when it lands.

## 5. Regression checks
- Module parse (`modcheck.mjs src`): bad = 0.
- `tools/perf281-ab.mjs`: 0 differing floats, walking and standing, dusk pinned, the sky running in dusk, and in the
  dusk → night blend.
- `tests/lamp-fade.mjs` (SERVE=1, with the change on): VERDICT PASS, every check including LAMPS-272's "far + real + term = 1" and "no program made in view" on High and Medium.
- `tests/chapter1.mjs`: not run (no gameplay code changed).
- Old saves: nothing stored changed.

## 6. What remains unverified
- Every GPU time (items 3–6 and the upload saving's frame-time effect) on real hardware.
- The far pools during the sky's blends (unchanged, §3.1).
- The voice packs' download timing and the session memory trend (no packs in this checkout, no audio in headless runs).
- The opening film, combat and transitions were not part of this pass's four places.
