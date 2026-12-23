# PERF-RESEARCH-613: a steady 60 fps on the user's laptop (8.12.2026)

The brief: `PERF-RESEARCH-BRIEF.md`. The machine: Intel UHD 620, Windows power mode Balanced, a 59.9 Hz screen, Chrome,
a gamepad, the Balanced preset. The goal: 60 fps in chapters 1–16 with no stutter. Never 30 fps, shadows stay, the look
stays.

**Every number in this document that was measured here is automated runtime only (SwiftShader):** the cloud machine
draws on the CPU. Counts (draw calls, triangles, programs, textures) are exact and are what this document uses. No
millisecond here is a GPU time. The real numbers come from the laptop run in §5.

## 0. Summary

| | |
|---|---|
| Fixed 1 | **The shadow cache's rebuild came in bursts** (lead 1). A rebuild frame drew up to 424k extra shadow triangles in one frame at Otringal's plaza; now 141k at most, the average a third lower, fewer rebuilds on a straight walk. `?perf613shadow=old` |
| Fixed 2 | **A loaded save started with shader programs missing** (lead 3), when its area had not been built at startup: 381 shown drawables without a program at the first frame, 3 programs compiled in view during the first walk; now 0 and 0. `?perf613load=old` |
| Prepared | **The laptop run** (lead 2): one address, about 4 minutes, one table and a saved file. `?perf613run` |
| Counted | **Chapters 1–16 and 5 routes at Balanced** (lead 4), §3. The heaviest: chapter 8 (441 main draws, 1.23 M triangles), chapter 10 (201 main + 77 shadow draws), the Citadel street (160 + 42), the desert (165) |
| Not decided here | Anything about the GPU's own cost (MSAA 2x, the resolution, the shadow map's size): it needs the laptop's numbers. The run's A/B lines are chosen to decide exactly these |

## 1. What was already tried (the ledger)

From `PERF-167.md`, `PERF-167AB.md`, `PERF-200.md`, `PERF-281.md`, `CPU-RELIEF.md`, `FPS60-AUTO.md`, `MSAA-AB.md`,
`QUALITY-294.md`, `ZEELICH-PERF-114.md`, `FPS30.md`, and the real-hardware results in
`docs/lba3-performance/HARDWARE/` and `tools/testlab/WORLD_ART_REQUESTS.md` (orders 76, 79, 84).

| What | Gain | State |
|---|---|---|
| Static shadow cache (`shadowcache.js`): static casters drawn once into a larger map, moved with the window, rebuilt in slices | square: 22–29 live shadow draws instead of all the casters every frame | on at Balanced / Medium (2048 map). Its rebuild frames were the open lead: §4.1 |
| Draw batches, shadow batches, sprite batch, draw culling (`drawbatch.js`, `shadowcull.js`, `spritebatch.js`, `drawcull.js`) | street 310 → ~160 main draws; submission is still half of the frame's JS (PERF-281 §1 row 1) | on. Far batches are off at Balanced (the 2-pixel minimum) |
| Warm-up of shader programs behind the load screen (`warmGraphics`, `precompile`, scene-change `warmScene`) | "0 programs compiled in view" on the benchmark routes | on. One path was missed: §4.2 |
| Auto quality (FPS60-AUTO, CPU-RELIEF): steps quality down, never the frame rate, never the shadows | UHD 630 after CPU-RELIEF: streets a clean 60 at Medium-lean; the depot fight 7.9 % slow frames (order 76) | AUTO-316: Auto is off by default; Balanced is picked by hand, so nothing steps down on the user's laptop |
| Balanced preset (QUALITY-294): pixel ratio 1 on an integrated GPU, MSAA 2x, 2048 shadow map over ±48 m, 9-read soft filter, no bloom, 6 pool lights | made for this class of machine | on. Its GPU cost on a UHD 620 has never been measured |
| MSAA A/B (`?msaa=0|2|4`, MSAA-AB.md) | not measurable on SwiftShader; on the user's Vega 8, MSAA 2x measured ~10 ms of GPU a frame on the street | "keep 2x for now, and decide on the machine": still open, §5 decides it |
| 30 fps cap (FPS30*.md) | steady but "30 fps just looks bad" | rejected by the user; not reopened |
| Shadows off for CPU pressure (P137b) | — | rejected by the user; not reopened |
| Medium-eco (AUTO-2) | ~1 fps, looked worse | dropped by the user |
| Physics fill test unrolled (PERF-281 §3.2), bound pre-tests (PERF-284) | slower | reverted |

**Real GPU numbers that do exist** (the brief says none do; these are older builds and other presets, so the gap at
Balanced on the current build is real):

- UHD 620 on mains, build v102, device pixel ratio 2, Medium: street 51.2 fps, GPU p50 / p95 15.0 / 18.1 ms, CPU work
  16.4 / 22.3 ms; the shader warm-up's longest step 1013 ms (`HARDWARE/2026-11-19-intel-uhd620-mains/README.md`).
- UHD 630 (order 76, after CPU-RELIEF): streets 60 at Medium-lean, the depot fight 7.9 % slow frames.
- GTX 1050 / UHD 630 (order 84): hitches of 0.35–0.44 s, and 1.34 s on the UHD 630 at an Auto step (PERF-167).

Read together: on this class of GPU the street was already at the edge at Medium (15 ms of GPU at p50 leaves nothing of
a 16.7 ms frame), and the felt problem has been isolated long frames as much as the average.

## 2. Research (sources)

How each source was read: **OPENED** = the text was read (through the GitHub source of the same content: three.js,
mdn/content, KhronosGroup/WebGL, chromium, ANGLE); **SNIPPET** = a search result's summary, the page itself could not be
opened from here (intel.com, threejs.org's forum, khronos.org, web.dev were not reachable), so the wording is
unverified; **RECALLED** = from memory. No Intel document could be opened: every Intel quote is SNIPPET.

**Shadows.**
- three.js skips the whole shadow pass when `shadowMap.autoUpdate === false && needsUpdate === false`, and has the same
  gate per light (`shadow.autoUpdate` / `needsUpdate`): the hook for caching and for spreading updates.
  https://raw.githubusercontent.com/mrdoob/three.js/dev/src/renderers/webgl/WebGLShadowMap.js OPENED
- Caching a scrolling shadow map and redrawing only what moved is the established technique (Insomniac, SIGGRAPH 2012,
  "CSM Scrolling"). https://advances.realtimerendering.com/s2012/insomniac/Acton-CSM_Scrolling(Siggraph2012).pdf SNIPPET
- A forum report: 60 → 20 fps when the map is redrawn every frame.
  https://discourse.threejs.org/t/renderer-shadowmap-autoupdate-false/50401 SNIPPET
- This game already does both (its own cache, on the texel lattice). What the sources add: the rebuild is the cost to
  spread, which is §4.1.

**Shader compile stalls.**
- Without `KHR_parallel_shader_compile` "there is no way… to check compile/link status without potentially blocking and
  stalling". https://raw.githubusercontent.com/KhronosGroup/WebGL/main/extensions/KHR_parallel_shader_compile/extension.xml OPENED
- ANGLE's D3D11 back end offers it unconditionally (`parallelShaderCompileKHR = true`).
  https://raw.githubusercontent.com/google/angle/main/src/libANGLE/renderer/d3d/d3d11/renderer11_utils.cpp OPENED
- three.js `compileAsync()` resolves "when the given scene can be rendered without unnecessary stalling".
  https://raw.githubusercontent.com/mrdoob/three.js/dev/src/renderers/WebGLRenderer.js OPENED
- "Pre-compiling only works if the render state during the pre-compilation is equal to the actual render state" (a
  different light count, shadow setting or fog is a new program). In the same pull request the first program query fell
  from 49 ms to under 2 ms. https://github.com/mrdoob/three.js/pull/19752 OPENED
- On D3D "the actual HLSL compilation happens at linkProgram time".
  https://www.khronos.org/webgl/public-mailing-list/public_webgl/1702/msg00051.php SNIPPET. One Windows shader: 2140 ms
  against 21 ms on Linux. https://bugzilla.mozilla.org/show_bug.cgi?id=1247135 SNIPPET (old)
- `WebGLProgram.onFirstUse` reads `LINK_STATUS` when `renderer.debug.checkShaderErrors` is true (three's default; this
  game does not change it). https://raw.githubusercontent.com/mrdoob/three.js/dev/src/renderers/webgl/WebGLProgram.js OPENED
- So: every program must exist before its first frame in view, under the real lights / shadow / fog state: §4.2.

**Intel integrated graphics.**
- "Use as few render targets as you can… Minimize the use of stencil or blend when MSAA is enabled" (Gen9 guide).
  https://cdrdv2-public.intel.com/671201/graphics-api-performance-guide-2-5.pdf SNIPPET
- Memory bandwidth "can be a major constraint for integrated graphics with multi-pass rendering".
  https://www.intel.com/content/dam/develop/external/us/en/documents/intel-integrated-graphics-performance-developer-s-guide-v2-7-1-166010.pdf SNIPPET
- "Use… compression formats (BC1–BC7) on larger textures to improve memory bandwidth utilization"; "avoid… higher
  precision data formats". https://www.intel.com/content/www/us/en/developer/articles/guide/lp-api-developer-optimization-guide.html SNIPPET
- The CPU and the GPU share one power budget; less CPU work leaves more for the GPU.
  https://www.intel.com/content/www/us/en/developer/articles/guide/developer-and-optimization-guide-for-intel-processor-graphics-gen11-api.html SNIPPET
- Intel's own post-process anti-aliasing costs 0.9–1.2× FXAA on Intel HD graphics.
  https://www.intel.com/content/dam/develop/external/us/en/documents/conservative-morphological-anti-aliasing.pdf SNIPPET
- Nothing primary was found on Windows' Balanced mode, and no MSAA-against-FXAA frame times for this GPU. That is why
  the laptop run measures them.

**Frame pacing.**
- requestAnimationFrame follows the display's refresh.
  https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/window/requestanimationframe/index.md OPENED
- A frame that is late is not shown late: the compositor goes on "with the existing active tree without said update".
  https://raw.githubusercontent.com/chromium/chromium/main/docs/life_of_a_frame.md OPENED. The consequence (an inference
  from that text): a 17 ms frame is seen for 33 ms. The budget that matters is about 14 ms, not 16.7.
- `getError` / `getParameter` "cause synchronous stalls".
  https://raw.githubusercontent.com/mdn/content/main/files/en-us/web/api/webgl_api/webgl_best_practices/index.md OPENED
- Garbage collection "can often take a bite out of frame rate". https://web.dev/articles/speed-static-mem-pools SNIPPET

**Draw calls, textures, measuring.**
- "D3D11 drivers are typically optimized to handle few draw calls, each with lots of geometry"; compressed, immutable
  textures load faster and use less memory. https://github.com/Microsoft/angle/wiki/Getting-Good-Performance-From-ANGLE OPENED
- `BatchedMesh`: one multi-draw for many objects of one material; per-object culling and sorting are on by default and
  cost CPU per object. https://raw.githubusercontent.com/mrdoob/three.js/dev/src/objects/BatchedMesh.js OPENED
- `KTX2Loader` picks BC7, then DXT, on desktop.
  https://raw.githubusercontent.com/mrdoob/three.js/dev/examples/jsm/loaders/KTX2Loader.js OPENED
- `renderer.initTexture`: "preloading a texture rather than waiting until first render (which can cause noticeable lags
  due to decode and GPU upload overhead)". three.js WebGLRenderer.js OPENED
- GPU timer queries: ANGLE D3D11 sets `disjointTimerQueryEXT = true` (OPENED, renderer11_utils.cpp), and Chrome offers the
  WebGL2 form where the driver has it.
  https://raw.githubusercontent.com/chromium/chromium/main/third_party/blink/renderer/modules/webgl/ext_disjoint_timer_query_webgl2.cc OPENED.
  So the laptop run should report real GPU times; it says so in its header ("GPU timer yes / no").

## 3. Measurements: chapters 1–16 and the routes at Balanced

Automated runtime only (SwiftShader). `SERVE=1 node tools/perf613-probe.mjs` (320×180, 240 frames a place, Twinsen
walking a circle with the camera turning; each chapter from its campaign fixture). "before → now" = `?perf613shadow=old&perf613load=old`
against the defaults. Counts only.

| place | area | main draws med (max) | shadow draws med / max, before → now | triangles med (max) before → now | shadow tris med / max now | programs made in view | textures on show (est. MB) | lights |
|---|---|---|---|---|---|---|---|---|
| route street (noon) | citadel | 160 (169) | 42 / 57 → 42 / 51 | 482k (617k) → 481k (556k) | 41k / 105k | 0 → 0 | 181 (70.7) | 1 Hemisphere+1 Directional |
| route zstreet (noon) | zeelich | 88 (162) | 7 / 15 → 6 / 14 | 245k (464k) → 228k (419k) | 1k / 47k | 0 → 0 | 98 (34.3) | 1 Hemisphere+1 Directional |
| route hamalayi (noon) | hamalayi | 55 (74) | 1 / 14 → 1 / 12 | 340k (483k) → 333k (474k) | 0k / 81k | 1 → 1 | 49 (18.8) | 1 Hemisphere+1 Directional |
| route p68 (noon) | p68 | 109 (140) | 47 / 72 → 45 / 66 | 564k (727k) → 560k (712k) | 82k / 126k | 0 → 0 | 62 (22) | 1 Hemisphere+1 Directional |
| route otringal (noon) | isle_otringal | 56 (61) | 1 / 28 → 1 / 30 | 475k (1052k) → 477k (866k) | 0k / 302k | 0 → 0 | 44 (19.4) | 1 Hemisphere+1 Directional |
| chapter 1 well | well | 37 (41) | 3 / 7 → 3 / 7 | 121k (180k) → 121k (156k) | 1k / 38k | 0 → 0 | 29 (8.7) | 1 Hemisphere+1 Directional+5 Point |
| chapter 2 project | citadel | 64 (179) | 21 / 53 → 21 / 60 | 285k (875k) → 284k (817k) | 27k / 250k (*) | 0 → 0 | 183 (71.4) | 1 Hemisphere+1 Directional |
| chapter 3 zeelich | zeelich | 64 (165) | 18 / 29 → 19 / 30 | 280k (523k) → 282k (481k) | 48k / 94k | 0 → 0 | 102 (34.5) | 1 Hemisphere+1 Directional |
| chapter 4 dig | desert | 165 (214) | 3 / 15 → 3 / 11 | 553k (691k) → 554k (669k) | 0k / 26k | 2 → 0 | 93 (30.4) | 1 Hemisphere+1 Directional |
| chapter 5 steam | desert | 152 (198) | 9 / 26 → 7 / 24 | 433k (564k) → 432k (531k) | 8k / 33k | 1 → 0 | 95 (30.7) | 1 Hemisphere+1 Directional |
| chapter 6 pass | hamalayi | 37 (58) | 1 / 9 → 1 / 12 | 185k (353k) → 185k (353k) | 0k / 78k | 0 → 0 | 49 (18.8) | 1 Hemisphere+1 Directional |
| chapter 7 observatory | hamalayi | 95 (105) | 7 / 55 → 4 / 40 | 332k (645k) → 334k (562k) | 1k / 134k (*) | 0 → 0 | 49 (18.8) | 1 Hemisphere+1 Directional |
| chapter 8 evacuation | citadel | 441 (491) | 44 / 62 → 44 / 61 | 1234k (1399k) → 1232k (1365k) | 18k / 83k | 0 → 0 | 186 (72.2) | 1 Hemisphere+1 Directional |
| chapter 9 council | zeelich | 64 (156) | 7 / 18 → 7 / 16 | 228k (455k) → 225k (397k) | 1k / 46k | 0 → 0 | 100 (34.1) | 1 Hemisphere+1 Directional |
| chapter 10 throttle | citadel | 201 (254) | 77 / 100 → 77 / 89 | 512k (777k) → 510k (728k) | 55k / 129k | 0 → 0 | 191 (72.8) | 1 Hemisphere+1 Directional |
| chapter 11 ballastra | citadel | 46 (72) | 19 / 33 → 19 / 31 | 175k (334k) → 175k (262k) | 4k / 60k | 0 → 0 | 189 (72.1) | 1 Hemisphere+1 Directional |
| chapter 12 balances | bl_arches | 37 (67) | 5 / 23 → 5 / 22 | 264k (399k) → 263k (352k) | 3k / 46k | 0 → 0 | 31 (15.5) | 1 Hemisphere+1 Directional |
| chapter 13 survey | bl_gardens | 135 (147) | 35 / 44 → 35 / 45 | 392k (427k) → 392k (405k) | 88k / 98k | 0 → 0 | 34 (14) | 1 Hemisphere+1 Directional |
| chapter 14 network | workshop | 100 (100) | 13 / 14 → 13 / 16 | 132k (222k) → 132k (231k) | 3k / 102k | 0 → 0 | 62 (22.2) | 1 Hemisphere+1 Directional+6 Point |
| chapter 15 shell | c3shaft | 68 (70) | 18 / 20 → 18 / 25 | 117k (140k) → 117k (140k) | 9k / 33k | 0 → 0 | 40 (13) | 1 Hemisphere+1 Directional+6 Point |
| chapter 16 core | c3core | 129 (133) | 17 / 18 → 17 / 20 | 139k (153k) → 139k (154k) | 8k / 22k | 0 → 0 | 42 (14.2) | 1 Hemisphere+1 Directional+6 Point |

(*) These two cells are from the final build. The first version of fix 1 had a fault this very run found (§4.1, "the
fault of the first version"): 595k in chapter 2 and 232k in chapter 7.

What it says:

1. **Chapter 8 (the evacuation, Citadel from the plateau) is the heaviest place by far: 441 main draws (491 at most),
   1.23 M triangles.** The same view PERF-167 named (471 + 101). On a D3D11 driver this is CPU submission time, and the
   CPU shares its power budget with the GPU. Far batches are off at Balanced.
2. **Chapter 10 draws 77 live shadow casters every frame** (201 main draws), the street 42, chapter 8 44, chapter 13 35:
   casters that never move but are not in the static cache (9 shadow-batch draws, 12 unnamed meshes, the asylum, the
   pipeline on Citadel).
3. **The desert (chapters 4–5): 165 / 152 main draws**, few shadows.
4. **Rebuild frames** are where the per-frame triangle maximum is far above the median (Otringal 477k → 866k; it was
   1052k).
5. **Programs made in view: 0 everywhere now** (chapters 4 and 5 were 2 and 1: fix 2). Hamalayi's "1" is the test's own
   route change, made with the game frozen, which skips the scene-change warm-up; it is not what a player gets.
6. **Lights:** one hemisphere and one directional light outdoors, 5–6 point lights in rooms. Lights are not a hot spot.
7. **Nothing is freed between areas:** textures on the GPU grew 502 → 796 and geometries 1572 → 3278 over the run (one
   session through every area). Textures on show at Citadel are about 71 MB as uncompressed RGBA8 (an estimate from
   sizes). On a GPU that takes its memory from the system's RAM this is a lead, not a finding.
8. One frame of ~4.1 s of JS on Zeelich's route in the test: a region built on first access (the log names the asylum
   660 ms, the underground 380 ms, the upper level 312 ms). Under the test's freeze; whether a player can meet it in
   play was not checked. Listed in §6.

Transparent overdraw (water, foliage, the sky) cannot be measured here; PERF-281 §1 has the screen shares (the sea 18 %
of the square's view, 57 % in the flight; the far pools 45 % of Zeelich's view at dusk).

## 4. What was fixed

### 4.1 The shadow cache's rebuild, spread evenly (`?perf613shadow=old`)

`src/engine/shadowcache.js`; test `tests/perf613-shadow.mjs`; the benchmark's own A/B line "shadow slices as before".

**The finding.** The lead's 62, 0, 13, 26 shadow draws on 4 frames are the cache's rebuild. At Otringal's plaza the live
pass is 1 draw a frame. When Twinsen has walked half the cache's margin (32 texels, 1.5 m), the next cache is drawn in
slices, and the slices were equal by the *number of casters*, 3 to 8 of them. Six of the plaza's casters are the tree
batches, about 410k triangles between them: one slice held most of the triangles.

**The change, three parts:**
- slices hold equal shares of the *triangles* (a batch counts what it really draws), and empty slices are skipped;
- up to 24 slices at walking pace (it was 8), 8 after a caster changed (it was 3); a fast mover still gets fewer;
- the next cache is centred 24 texels ahead of the way he is walking, so a straight walk needs fewer rebuilds.

**A/B** (automated runtime only (SwiftShader); 360 frames, a 14.4 m straight walk, Balanced; shadow triangles):

| | worst frame | mean a frame | rebuilds | frames over live + 100k | whole builds in view |
|---|---|---|---|---|---|
| Otringal's plaza, before | 424k | 15k | 7 | 7 | 0 |
| Otringal's plaza, now | **141k** | **10k** | 5 | 12 (smaller ones) | 0 |
| Citadel's square, before | 166k (live 41k) | 48k | 5 | 10 | 0 |
| Citadel's square, now | 161k (live 40k) | 45k | 4 | **2** | 0 |

**The fault of the first version, and its fix.** The all-chapters count run showed a whole build in view in chapter 2
(595k shadow triangles in one frame) that the old code did not have: a build of many slices takes longer, and the
camera's focus jumped 30 texels in one frame while it was half made. Now, when the window has left the old cache and
the next one holds it, the remaining slices are drawn at once (a part, not a whole): chapter 2's worst frame 250k,
chapter 7's 134k (232k), no whole build in view on any of the three. Drawing more slices a frame as the edge comes near
was also tried and was worse (387k on the square); it is not in.

**The look.** The cache and a whole build already differed by a few shadow-edge pixels before this change (the texel
lattice); the change keeps that within the same size: 2, 2, 3 differing pixels of 57,600 at Otringal (before 2, 2, 0),
98, 98, 30 at Citadel (before 91, 68, 35). Picture sheet: `captures/perf613/sheet.jpg` (`tools/perf613-sheet.mjs`, `tools/perf613-sheet.py`; the same point of the same walk, before and now, and where the two pictures differ: they are two separate walks, so the townspeople, the sea and the clouds differ; the shadows are the same to the eye. The exact comparison on one frozen frame is the test's, above).

**What is left of it.** 141k is one tree batch: a batch is drawn whole. Splitting a batch's draw across slices is
possible (a `BatchedMesh` can show a part of its instances) and is the next step if the laptop still shows rebuild
frames.

### 4.2 A loaded save's programs before its first frame (`?perf613load=old`)

`src/main.js` (`startContinue`); test `tests/perf613-load.mjs`.

**The finding.** Startup builds and warms the areas of the newest save. Continue on a save whose area was not among
them builds it and went straight to play: no warm-up. Loading chapter 4's fixture (the desert): 381 shown drawables
had no shader program at the first frame, and 3 programs were compiled in view during the first walk. On D3D each of
those is an HLSL compile in a frame the player sees (the UHD 620's warm-up steps have measured up to 1013 ms).

**The change.** After such a load, the area's draw and shadow batches are prepared and `warmGraphics()` runs before the
first frame (behind the hold the game already shows for it).

**A/B** (automated runtime only (SwiftShader); counts): drawables without a program at arrival 381 → **0**; programs
compiled during 330 walking frames 3 → **0**. Nothing looks different.

### 4.3 Not changed

No preset value, no resolution, no MSAA setting, no shadow setting, no character, nothing of the simulation. Old saves
load as before (fix 2 runs only after a load).

## 5. The laptop run (the real numbers)

`?perf613run` added to the game's address (after this branch is merged into the build the user plays). It waits for
play, runs Balanced for about 4 minutes on its own, then shows one table and saves `lba3-perf613-<date>.txt` to
Downloads. `src/engine/perf613run.js`, `game.bench.run613()` in `src/engine/bench.js`; test `tests/perf613-run.mjs`.

The table, per route (street, sweep, interior, combat, transition, arrival, Hamalayi, Zeelich's street): fps, average,
95th, 99th, the worst 1 %, the longest frame, **late frames** (frames that missed a refresh), frames over 33 ms, the
GPU's own time p50 / p95 where Chrome gives a timer, CPU work p50 / p95, draw calls (shadow), triangles. Then one
change at a time on the street: no MSAA with edges in the output pass; resolution ×0.9 sharpened; the shadow map kept;
no shadows (as a measure only: shadows stay); the shadow cache off; the slices as before; no lamps; draw batches off.

**For the user (Hebrew):**

1. לסגור תוכנות אחרות, לחבר למטען, ולפתוח את המשחק ב-Chrome עם `?perf613run` בסוף הכתובת.
2. לטעון משחק (Continue) ולא לגעת 4 דקות: המשחק רץ לבד ובסוף מציג טבלה.
3. לשלוח את הקובץ `lba3-perf613-…txt` מתיקיית ההורדות (או צילום של הטבלה).

Nothing is run on the user's computer by an agent. The run does not start while a film, a dialogue or a load is on.

**How the result is read:**

| If the laptop shows | Then |
|---|---|
| GPU p50 on the street above ~14 ms | the GPU is the limit. The A/B lines say which of MSAA / resolution / shadow map gives the most back; each changes the look, so pictures and the user's approval first |
| GPU well under 14 ms but late frames | CPU or pacing: §6 items 1–2 (draw submission, live shadow casters) |
| few late frames, but single long ones | hitches: the report names each long frame's cause (cache rebuild, a program, a texture) |
| "shadow slices as before" has more late frames than the street's own line | fix 1 confirmed on the real GPU |

## 6. What is left (ranked)

Gain and risk are estimates until the laptop run; "look" = what the player would see change.

| # | Lead | Expected gain | Look | Risk | How to measure |
|---|---|---|---|---|---|
| 1 | **The GPU's budget at Balanced on the UHD 620**: MSAA 2x, a half-float scene target, the 2048 map with 9 reads. On v102 at Medium the street's GPU p50 was 15.0 ms | the largest: several ms a frame, if the GPU is the limit | yes (thin lines without MSAA; softness at ×0.9) | low in code; the user decides on pictures | the laptop run's A/B lines |
| 2 | **Static casters drawn live every frame** (chapter 10: 77, chapter 8: 44, the street: 42, chapter 13: 35): move the never-moving ones into the static cache | 20–60 draw calls a frame in the town | none intended | medium (a caster wrongly cached leaves a stale shadow; ZEE-300's rebuild covers changes) | the probe's shadow draws; "shadow cache off" line on the laptop |
| 3 | **Draw submission from the plateau** (chapter 8: 441 main draws): far batches at Balanced for far static pieces (PERF-167 plan B) | 100+ draws in the worst views | none intended | medium (cutaways, doors, culling tests) | the probe; chapter 8 on the laptop |
| 4 | **A tree batch split across slices** (the 141k left of fix 1) | the rebuild's worst frame toward ~30k | none | low | `tests/perf613-shadow.mjs` |
| 5 | **Regions built on first access in a frame** (asylum 660 ms, underground 380 ms, upper 312 ms in the test) | removes a possible hitch of 0.3–0.7 s | none | low | find who asks first in play; build at load |
| 6 | **GPU memory never freed between areas** (502 → 796 textures in one session) | fewer long frames late in a session on shared memory | none | medium (an area re-entered must be re-uploaded behind its black) | the report's resource lines after 30 minutes |
| 7 | **Power and heat**: 15 W shared by CPU and GPU; after some minutes the budget drops | unknown; may explain "fine at first, stutters later" | none | none (a measurement) | run `?perf613run` twice in a row; compare |
| 8 | **Compressed textures (KTX2 → BC7 / DXT)** | bandwidth and memory (~71 MB on show at Citadel uncompressed) | slight (block compression) | high (a build step, every texture) | after 1–3 |
| 9 | **`checkShaderErrors = false`** in the shipped build (three reads `LINK_STATUS` on a program's first use) | small, on first use only | none | low (errors no longer logged) | programs' first-use time on the laptop |
| 10 | **Garbage: 650–880 KB a frame** (PERF-167 M1) | fewer GC pauses | none | low, many small edits | the long-animation-frame log |

Not proposed: 30 fps, shadows off, changing characters or Twinsen's hair, an Auto governor change (the user's standing
decisions).

## 7. Tests and files

- `tests/perf613-shadow.mjs`, `tests/perf613-load.mjs`, `tests/perf613-run.mjs` (all `SERVE=1 node …`).
- `tools/perf613-probe.mjs` (the per-chapter count; `CHAPTERS=2,7 ROUTES=otringal QUERY='&perf613shadow=old' OUT=file`).
- `tests/feedback-guard.mjs`, all chapters (83 minutes): 164 of 165 checks passed; chapter 16's SCENE failed in the long run and passed when run on its own, with the fixes on and with `&perf613shadow=old&perf613load=old` (a timing flake of the run, not of these changes).
- `tests/perf613-menu.mjs` (the integration branch's, the menu's Run): PASS on the merged tree.
- Switches: `?perf613shadow=old`, `?perf613load=old`, `?perf613run[=low|medium|balanced|high]`.

## 8. The laptop's first real numbers (8.12, after this document's first version)

**Real hardware, measured by the user**, not by an agent: Intel UHD 620, build v229 (which has §4's fixes), Chrome 158,
plugged in, a 1280×720 window, 59.9 Hz, D3D11 through ANGLE, the GPU timer available. The game's older benchmark
(Settings → Benchmark; the orbit camera). The whole table: `docs/lba3-performance/HARDWARE/2026-12-08-uhd620-v229/README.md`
(the integration branch). `?perf613run` could not be used: on itch the game runs in a frame inside the page and the
address's switch does not reach it; from the next version the menu's Benchmark → Run starts `run613` (PERF613MENU).

| | fps | GPU p50 ms | note |
|---|---|---|---|
| Balanced, street | **39.3** | **18.3** (scene 15.8, shadow 2.5) | CPU p95 29.2 ms |
| Balanced, arrival | 45.4 | 17.6 | ~300 calls, ~850k triangles on every preset |
| Balanced, interior | 50.1 | 13.8 | one 150 ms stall |
| Balanced, combat / Hamalayi | 59.8 / 57.2 | 8.7 / 12.5 | |
| Medium, street | 55 | 12.6 | submit CPU 9.8 ms |
| Medium, street, no MSAA | **59.8** | 11.1 | |
| Medium, street, edges in the output pass instead of MSAA | **59.2** | 11.6 | |
| Medium, street, res ×0.9 | 57–58 | 11.8–12.0 | |
| Medium, street, shadow cache off | 53.5 | 13.2 | the cache is worth 0.6 ms of GPU here |
| Medium, street, no static scenery | 60 | 10.1 | 55 calls, submit 5.4 ms |
| Medium, interior, no lamps | 60 | 7.2 (from 11.3) | the lamps cost ~4 ms in a room |
| Low, street | 56.8 | 10.7 | the limit is the CPU (p95 19.3 ms) |

**What it decides** (§5's reading table):

1. **§6's lead 1 is confirmed and is the first thing: Balanced is over the GPU's budget on the street** (18.3 ms against
   ~14) and its CPU is over too. This is not a hitch problem first: it is the average. The fixes of §4 remove long
   frames; they cannot bring 39 fps to 60.
2. **Medium is 5.7 ms of GPU lighter than Balanced on the same street** (12.6 against 18.3), and with the edges smoothed
   in the output pass instead of MSAA it holds 59.2 fps. So the distance from the user's 39 fps to 60 on the street is:
   Balanced's extras over Medium (the 2048 map over ±48 m against 1024 over ±36 m, 2 px against 4 px distance detail,
   trees and grass to 40 / 58 m against 34 / 46 m, 12 lamps against 8, 6 pool lights against 4, the sea's seabed and
   the characters' grain) **plus** MSAA. Which of Balanced's extras holds most of the 5.7 ms is not known: the old
   benchmark's one-change lines are at Medium. The next run's lines are at Balanced and now include "the shadow map as
   Medium's" and "trees and grass as Medium's" and the street at Medium for reference (§5).
3. **Even Low is CPU-bound on the street** (p95 19.3 ms of CPU): §6's leads 2 and 3 (static casters drawn live, draw
   submission) are needed for a *steady* 60 whatever the preset; "no static scenery" shows the size of it (submit 9.8 →
   5.4 ms).
4. **The lamp term indoors costs ~4 ms of GPU** in a room: a new lead (a room's lamps reach every lit pixel of it).
5. **Arrival** is heavy on every preset (~300 calls, ~850k triangles): CPU and GPU together.

**Every one of the GPU fixes changes the look**, so none is made here without the user's decision:

| Proposal for an integrated GPU on Balanced | Measured (Medium, this laptop) | What is seen |
|---|---|---|
| A. Edges smoothed in the output pass, no MSAA | 55 → 59.2 fps | thin lines (strings, far railings) break up a little: `captures/msaa-ab/sheet.jpg` |
| B. The shadow map as Medium's (1024 over ±36 m) | not yet measured at Balanced | shadows end 12 m nearer and their edges are 1.5× softer |
| C. The distance detail and vegetation as Medium's | not yet measured at Balanced | small far pieces and far grass leave a little earlier |
| D. Fewer lit lamps indoors | −4 ms of GPU in a room with none; a part of that with fewer | fewer pools of lamp light in a room |

A + B + C together are, in effect, "Balanced runs as Medium on an integrated GPU, with the edges in the output pass":
the one setting this laptop has been measured to hold ~59 fps at on the street.

## 9. Shadow casters that stand still join the static cache (`?perf613settle=old`)

§6's lead 2, after the laptop showed the street CPU-bound even at Low. `src/engine/shadowcache.js` (`settle`); test
`tests/perf613-settle.mjs`. Nothing looks different.

**The finding.** On Citadel's street the live shadow pass drew 26–40 casters a frame, and 18–33 of them were plain
meshes that never move: the asylum's pieces seen from the square (26k triangles), the lane's kit, the wizard's tent,
pieces a shadow batch leaves alone. Each is a draw call every frame.

**The change.** A plain mesh caster (not skinned, instanced, batched or morphed) whose world matrix, geometry,
material, vertices and being on show have not changed for 180 frames joins the static casters: drawn into the cache
when it is built, not every frame. New ones join together, at most once in 240 frames and never during a rebuild. The
first change takes a caster out on that frame (the cache is then rebuilt in slices, ZEE-300's way, with its live shadow
drawn meanwhile), and it must stand 8 times as long before it joins again. The area's own small props (under 2 m)
are left out: the shadow pass's distance rule for them stays as it is.

**A/B** (automated runtime only (SwiftShader); shadow draws a frame, Balanced):

| | as before | now |
|---|---|---|
| standing at the square | 26 | **17** |
| standing in the lane | 40 | **8** |
| walking 14.4 m, mean / worst | 33 / 50 | **25** / 44 |
| the count, 720 frames: street route (median) | 33 | **26** |
| the count, 720 frames: chapter 8 | 40 | **21** |
| the count, 720 frames: chapter 10 | 44 | **30** |
| the picture, cached against drawn live | | 0 differing pixels of 57,600 |

**Its cost.** A rebuild draws the joined casters too, so a rebuild frame is a little heavier (the square's worst frame
189k shadow triangles against 161k), and a join is itself one rebuild in slices. Every other frame is lighter.

**Left of lead 2.** What still casts live on the street is what moves: people, the dinofly, the pipeline's parts, the
washing. The main pass's draws (160 on the street, 441 from the plateau) are lead 3, untouched.

## 10. The main pass's draw calls: measured, nothing changed

The user, 8.12: "go on to the main pass's draw calls". Automated runtime only (SwiftShader): counts.
`SERVE=1 Q=balanced PLACES=street,plateau,depot,station node tests/draws-up-top.mjs` (worst heading of 8, the Follow
camera, 1280×720).

| worst view | main draws | people | plain meshes | draw batches | instanced |
|---|---|---|---|---|---|
| street | 334 | 60 | 181 | 57 | 29 |
| plateau | 507 | 87 | 291 | 86 | 36 |
| depot (its fight) | 529 | 82 + 27 enemies | 292 | 85 | 37 |

The plateau's 291 plain meshes by the reason each is not in a batch: 101 alone of their kind in their cell with a
material that cannot be folded (colour map + normal map), 68 foldable but alone in their cell, 41 cast their own shadow,
33 marked to keep (they move or toggle), 25 see-through, 20 with shader code of their own.

**Tried 1: the far batches at Balanced** (§6 lead 3; they are off wherever the distance detail is on). Forced on
(`FARFORCE=1`, an upper bound that ignores the distance detail): plateau 507 → 486, depot 529 → 508, street 334 → 328.
The far batches hold 64 pieces in all. 4 % at best, and to keep the look exactly it would have to leave out every piece
the distance detail could hide: not worth its machinery. Not done.

**Tried 2: a profile of the frame's JavaScript** (the sampling profiler, 200 frames at each of the two views): flat.
The largest single functions are three's render loop, the game's own shown-tree walk (`drawcull.js shownTreeF`, ~7 %
of the JS) and its poll (~3 %), the rigs' update, uniform uploads; nothing stands out to fix.

**Sized, not done: the normal-mapped pieces in texture arrays.** The pieces drawn alone because each has its own
colour, normal and occlusion canvas (all 256×256, repeat-wrapped, the same layout and settings: 42 of the street's 45,
51 of the plateau's 56) could share one material that reads the three maps from texture arrays, as `texarray.js`
already does for the colour map alone. Merged per 48 m cell: **street −35 draws of 334, plateau −41 of 507** (about
10 % and 8 %). On the laptop, Medium's street with the draw batches off was 40 calls more and 1.5 fps less: so this is
worth about 1 fps there. It is real work (a twin material with three arrays, the draw-order rules of PERF-CALLS, a
pixel-exact test), for a small gain.

**What the numbers say.** The main pass's count is made of things that differ from each other (materials, people,
movers), not of things left unmerged by oversight. Without a change that can be seen (far townspeople drawn simpler or
fewer: 87 draws from the plateau) there is no large cut left in it. The larger lever on this laptop stays the GPU side
(§8: Balanced 39 fps against Medium 55 on the same street).

## 11. The normal-mapped pieces in texture arrays (`?perf613na=old`)

*Automated runtime only (SwiftShader): draw counts and pixels, no GPU time.*

The user, 8.12, on §10's sized item: "let's try". Done.

**What it is.** A stone wall or kerb piece with its own colour, normal and occlusion canvas was drawn on its own. Now
such pieces merge per 48 m cell like the colour-only ones: the colour comes from the existing sRGB array, the normal
and the occlusion maps from a second, linear array (`256x256|4|lin`), the layers, `normalScale` and `aoMapIntensity`
per vertex (attribute `na`). The twin is a `MeshStandardMaterial` with three's own normal and occlusion shader chunks,
only the two samples replaced. A piece qualifies when the three maps share size, wrapping, filters, anisotropy and uv
transform, it has no tangents, and its `normalScale` is uniform; anything else is drawn as before.

| place (Balanced, 640×360) | main-pass draws, before → after | differing pixels of 230,400 | by more than 16 levels |
|---|---|---|---|
| the street (−42, 2) | 305 → 290 | 3 | 0 |
| the plateau (−46, −57) | 421 → 397 | 1 | 0 |

The same frame rendered twice: 0 differing pixels; the old batches built again: 0. The few pixels are the kind the
colour-only folding already has (a seam between two triangles of merged pieces). The array's texels and mip levels
were read back from the GPU and compared with the originals: 0 bytes differ at levels 0, 2 and 4.

**Two faults found on the way** (both made the first version draw these walls with no relief at all, which the pixel
test caught: 18,830 and 56,492 differing pixels): the batch kind dropped the `na` flag, so the attribute was never
written; and the chunk has the normal-map sample twice (object space and tangent space), of which only the first was
replaced.

**What to expect on the laptop.** About 1 fps at Medium's street (§10's estimate: 40 calls were 1.5 fps there). It is
a small gain; it is in because the picture is the same.

Test: `SERVE=1 node tests/perf613-na.mjs`.

**Suites after the change.** `perf613-shadow`, `perf613-settle`, `perf613-run`, `perf613-load`, `perf613-na`: PASS.
`feedback-guard` over chapters 1–16: 163 of 165; the two that failed (chapter 7 WALK, chapter 10 TALKVIEW) are the
same two that failed once before this change, and each passes when run alone, with the change on and with it off.
`draws-up-top` (High) fails its fixed ceilings, with the change and without it: plateau 504 with, 522 without
(ceiling 472 + 2), depot 533 / 553, station 518.5 / 537.5, street 328.5 / 341.5, lane 303 / 317. The counts rose
with the integration branch merged in, not with this change, which takes 13 to 20 off each. Not fixed here: it is
that branch's content, and its ceilings to restate.

## 12. The main pass's draws from up top: what raised them (`?perf613lift=old`)

*Automated runtime only (SwiftShader): draw counts and pixels, no GPU time, no frame times.*

`draws-up-top` (High, 1280×720) failed its ceilings (set 28.11 at `0d4e83a2e`; §11's last paragraph). Question: which
content raised them, and can any of it be folded without a change in the picture.

**By release.** The current test copied into a checkout of each commit, one boot each (`NOAB=1`: the far batches'
A/B left out), worst heading of 8, main-pass draws:

| commit | street | lane | plateau | depot | station |
|---|---|---|---|---|---|
| `0d4e83a2e` (the ceilings' commit) | 306 | 275 | 453 | 483 | 471 |
| v223 `c86206ecf` | 341 | 313 | 529 | 557 | 545 |
| v226 `8bde7120f` | 341 | 314 | 528 | 556 | 543 |
| v228 `2f1cccbf2` | 341.5 | 318 | 527 | 556 | 543.25 |
| v229 `10c80a536` | 341.5 | 318 | 522 | 552 | 538.25 |
| v230 `e5f09b6fd` | 338.5 | 316 | 521 | 549 | 537.25 |
| v231 `da8f69d1b` (§11's arrays on) | 328 | 304 | 505 | 532 | 519.25 |
| the same, `?perf613na=old` | 341 | 318 | 523 | 552 | 538.25 |
| the same with this section's change | 322 | 300 | 496 | 523 | 510.25 |
| the same, `draws-up-top` itself (with its far A/B) | 322 | 299 | 494 | 523.5 | 510 |

All the rise is between `0d4e83a2e` and v223 (+35 to +76); after it the counts are flat or falling. The ceilings
(`BEFORE`: 310 / 278 / 472 / 502 / 490) are 28.11's counts with the far batches off; the test measures with them on,
whose 28.11 counts were 305.5 / 277 / 453 / 484 / 470.5 (its own comment), as measured here.

**What, inside that window.** At v231, the worst heading of each place, one switch off at a time (v231 328 / 302 /
503 / 534 / 518; `0d4e83a2e` 307 / 277 / 452 / 486 / 470):

| switch off | street | lane | plateau | depot | station | what it is |
|---|---|---|---|---|---|---|
| `lifts69=old` | −19 | −12 | −31 | −31 | −32 | LIFTS-69: Citadel's harbour and headland lifts |
| `lampday289=old` | −8 | −5 | −14 | −14 | −14 | LAMPDAY-289: the street lamps' glass by day |
| `light=old` | −7 | −5 | −14 | −13 | −14 | the same glass (LAMPS-315's switch) |
| `peoples512`, `citadel72`, `chars168`, the people's looks, the window scenery, each | −4 to +2 | −1 to +1 | −1 to +3 | −1 to +2 | −2 to +4 | no effect (one boot's spread) |
| all the approvals off at once | −26 | −17 | −46 | −46 | −46 | within 8 of `0d4e83a2e` |

The rest is people: the plateau's worst view draws 23 more people's parts than at `0d4e83a2e` (Zed 6, Gleb 5, Amos 4,
Felix 3, Tosk 1, several others 1 each), which §11's arrays (−20 there) about offset; and a few small kits: the
sleepers' Zzz sprites (3, `actors.js`), the boat stage (2), the city dressing, the cart stops, the sewers' key box.

**1. The lifts (fixed, `?perf613lift=old`).** Citadel's two lifts were built in `Story.update` on his first frame
outdoors (`Lifts69.ensure`), after `Game.init` had made the town's draw and shadow batches: every part was drawn
alone, the fixed frame (3 meshes of merged members), the bell and the two sign boards included. Now
`Lifts69.prebuild()` builds Citadel's in Story's constructor, before those batches; the parts that move or toggle (the
deck and all on it, the rope, the wheel, the landing gates, the call levers' handles) are marked `userData.keep`, which
both `drawbatch.js` and `shadowcull.js` read: they are drawn and cast on their own as before. An isle's lift is still
built on his first visit. Source: `src/game/lifts69.js` (`LIFT613`, `prebuild`, `ensure(at)`, `objs`), `src/game/story/index.js`,
`src/engine/shadowcull.js` (`fullDetail`).

Built before the area's shadow batches, the lifts' pieces would also have come under two rules the old build never
applied to them, being added after the area's lists were made: the distance detail (Balanced and below hide a small
piece far from the camera) and, for the parts that cast on their own, the small casters' shadow distance. A first
version did, and Balanced lost a few small far parts (its gain was about twice High's). Now each mesh of Citadel's
lifts carries `userData.fullDetail`, which `shadowcull.js` reads in three places: such a piece is not in the distance
detail's lists, and a part that moves casts as built, not in the solo list; a fixed caster's shadow still goes in
the shadow batch.

`SERVE=1 node tests/perf613-lift.mjs` (640×360; `Q=balanced` for Balanced). **The picture, in one boot** (as §11's
test): the same frozen frame drawn with the batches rebuilt as they are, then with every one of the lifts' 26 objects
kept out of them (as the old build drew them), then as they are again:

| view (one boot) | High: main draws, lifts out → in | differing pixels | Balanced: main draws | differing pixels |
|---|---|---|---|---|
| the plateau | 446 → 437 | 0 of 230,400 | 408 → 400 | 0 |
| the street | 308 → 303 | 0 | 291 → 286 | 0 |
| the harbour lift | 215 → 209 | 0 | 198 → 192 | 0 |

The same frame twice: 0; rebuilt as it was: 0. (A first version of this check found up to 644 differing pixels: the
lifts' frame lost its shadow. It was the check's own fault: after rebuilding the shadow batches it did not set the
area the shadow cache reads, so no shadow batch was drawn at all. With `shadowCull.update` after the rebuild: 0. The
draw batches alone gave 0 from the start.)

**Across boots** (old / new / old, the people hidden): in each view, every mesh of the lifts that the old build drew
in the main pass or cast a shadow from is drawn (itself or by its batch) and casts (itself or by its shadow batch) in
the new one: PASS at both presets. Main draws:

| view | High | Balanced |
|---|---|---|
| the plateau | 469 / 460 / 470 | 417 / 408 / 416 |
| the street | 320 / 319 / 320 | 289 / 284 / 289 |
| the harbour lift | 225 / 220 / 225 | 198 / 192 / 198 |
| the same, its deck ridden up | 227 / 222 / 227 | 200 / 194 / 200 |

Shadow-pass draws: 14 at High, 1 at Balanced (the static cache), in every view, before and after. Pixels across boots
are printed for information only: two boots of one build differ by themselves (Twinsen, the water), and in one High
run the new boot differed from both old ones over the whole frame (about 2,000 to 3,000 pixels against 650 to 850
between the old ones); cause not examined, not seen in the other High runs. The one-boot check is the proof for the
batching; the per-mesh check, for the rules above.

Also checked: the lifts stand where they stood (landings, levers, wheel, bell, gates, deck, and 21 / 19 colliders:
equal new and old); the deck and its parts stay out of the batches on a ride up and back; the headland's bell is in a
batch, the harbour's is alone of its kind in its 48 m cell (the bell never moves: only its sound plays). Gain: the
plateau −9 or −10, the harbour lift −5 (High) and −6 (Balanced), the street −5 at Balanced and within the boots'
spread at High; the five up-top views at High −4 to −9. Of the ~31 draws LIFTS-69 adds at the plateau, about 10 are
recovered; the rest are the parts that move or toggle, and stay.

**2. The lamps' glass (not implemented, a proposal).** LAMPDAY-289 sets each bulb's emissive intensity by the hour
(`lightlamps.js` dayBulbs), after the batches are made; `drawbatch.js` `watch()` sees a folded piece's look change and
releases it for good, so every bulb in view is drawn alone (7 to 14 draws). A fix: on a change of look only (the
same geometry and matrix), fold the piece again with its new emissive value at the next settle, behind the
scene-change black, instead of releasing it; and set the lamps' state before the batches are first made. It touches
batching that works (rooms restore the bulbs and dim them again on the way out, so a naive version releases them
anyway): it waits for approval.

**3. Proposed ceilings (not changed here).** The worst of the two fix-on runs above: street 322, lane 300, plateau
496, depot 523.5, station 510.25 (the two runs differ by 0 to 2). As `BEFORE` values (the test adds its own +2):
322 / 300 / 496 / 524 / 511, so the test passes up to 324 / 302 / 498 / 526 / 513. To name beside them: the
lifts' moving parts, the lamps' glass by day (until item 2), the townspeople added since 28.11 (Zed, Gleb, Amos,
Felix, Tosk, the sleepers' Zzz), the boat stage, the cart stops. `UPTOP_MAX` (486, no margin added) fails the same
way: 498 would match the plateau with the same margin.

Tests: `perf613-lift` PASS at High and at Balanced (with the vertex check: every lift mesh's vertices the same new
and old); `lifts-69` PASS (A–C, then D–F in a second run: the first was cut by a machine restart); `perf613-shadow`,
`perf613-settle` PASS; `draws-up-top` FAILs its fixed ceilings as before (the numbers above, measured before
`fullDetail`: it changes nothing in High's main pass, where the distance detail is off), its far batches' pixel check
PASS. Not run: `feedback-guard` (not asked), the laptop.

## 13. The lamps' glass by day back in its batches (`?perf613lamp=old`); `draws-up-top`'s ceilings restated

*Automated runtime only (SwiftShader): draw counts and pixels, no GPU time, no frame times.* Both approved by the user
on 9.12 (§12's items 2 and 3).

**The cause.** LAMPDAY-289 / LAMPS-315 (`lightlamps.js` `dayBulbs`) set each outdoor bulb's look by the hour every
frame: its emissive strength (out by day), and for the blue street globes their glow's and glass's colour. Citadel's
draw batches were made during loading, with the glass as built (lit); the title's first frame dimmed it; `drawbatch.js`
`watch()` saw a folded piece's look change and released it for good. Measured at boot (High): 15 of the 19 glass meshes
of Citadel's 11 bulb materials were out of their batches, each drawn alone, from the title on (3 more are alone of their
kind in their cell and never batched; 1 is a moving part).

**The change (`LOOK613`, on by default; `?perf613lamp=old` as before).**
- `main.js`: just before Citadel's draw batches are made at loading, the frame's light is laid once (`env.update(0)`,
  `LS.apply(G, 0)`), as the title's first frame lays it, so the glass has the hour's look when it is folded. The lamp scan
  therefore runs before the batches instead of after them: checked equal across boots (below).
- `lightlamps.js`: each bulb material is marked `look613` and `steady613` (the hour's share at either end — out by day,
  lit at night — or the same as on the area's last frame, as with a pinned sky; not on the dusk's or dawn's ramp, where it
  changes every frame). `hourLook(root)` gives an open-air area's bulbs the look of the hour they were last shown at again.
- `drawbatch.js`: a folded piece of such glass keeps its look's values (`vals`). `watch()` and the far batches' check keep
  a piece whose look moved and came back to those values (a room restores every bulb; the open air dims them again on the
  way out): the same look. At the area's next settle point — a scene change into it, behind the black — a piece whose
  look changed only (same place, material, geometry, flags and fold twin and layer: so the same batch and the same place
  in the draw order) and whose hour stands still is folded again with its new look: in the settle (`relook`, its cells
  rebuilt there) if it was still in its batch, in the return (`readmitSteps`) if it had left, and in the far batches
  (`farBack`, back in its old place in the batch: NOT TESTED — no glass was in a far batch in any view or step measured;
  Citadel's far batches hold the same 57 pieces with the switch on and off). A piece whose look differs from its batch's
  still leaves before the frame is drawn, as before: what a batch draws is always the material's values.
- `main.js` `prepSteps`: `hourLook(root)` before the return's step, so the glass a room restored is dimmed again first,
  whatever the order of the hold's frames.

**The picture, in one boot** (`SERVE=1 node tests/perf613-lamp.mjs`, 640×360, High). The game's own scene changes, frame
by frame (Twinsen's house and out to the plateau), at several hours; then the same frozen frame drawn as the game left
it (switch on) and as the switch off leaves it (the engine's own path: the switch off, the bulbs restored as a room
restores them and every piece of the glass nudged in its roughness, which the hour never touches, a frame drawn — all 15
leave their batches, as the old code let them — then the roughness set back exactly and the glass dimmed to the hour
again). The test's final run:

| step | the plateau: main draws off → on | pixels differing | the street: off → on | pixels differing |
|---|---|---|---|---|
| noon, as booted | 461 → 447 | 0 of 230,400 | 147 → 144 | 0 |
| night, the hour changed inside (pieces still in their batches: settle) | 465 → 451 | 0 | 146 → 143 | 0 |
| sunset, changed outside (pieces that had left: the return) | 464 → 450 | 0 | 149 → 146 | 0 |
| dusk, changed inside | 465 → 451 | 0 | 152 → 149 | 0 |
| noon, changed inside | 463 → 449 | 0 | 149 → 146 | 0 |

In every step the same frame drawn twice differs by 0 pixels, and drawn again after the pieces rejoin (the return, as a
scene change runs it) by 0. (A first run without the roughness nudge freed only the 7 blue globes at night — the other
glass's restored strength is its night strength — and also gave 0 everywhere.) After each scene change the glass is back
in its batches (15 near, none left out of a near or a far batch) and no piece leaves a batch on the first 30 frames in
view; each hour changed inside folded 15 again in the settle (`relooked`), the change outside brought them back in the
return.

**Across boots** (default and `?perf613lamp=old`, the sky pinned at night by the square's statue, 200 frames): the lamps
found are the same — Citadel's census (59 sites, 57 with a bulb, 6 builders' lights, 25 dim, 59 pools, 57 halos), every
site's place, light colour, halo and dim flag, all 53 lamp markers (place, strength), the 11 glass materials, the 4 real
lights lit on the square (place and strength) and every lamp's far / real / term shares: equal. The plaza lamp's light
(LAMP-613) is therefore unchanged. The house's first frames after New Game: 0 pieces leave its batches in both boots.

**The five views from up top** (`draws-up-top`, High 1280×720, its far batches on, worst heading of 8, main draws):

| | street | lane | plateau | depot | station |
|---|---|---|---|---|---|
| `?perf613lamp=old` | 323 | 299 | 495 | 524 | 510 |
| on, run 1 | 316.5 | 294 | 481 | 510 | 495.5 |
| on, run 2 | 316 | 294 | 480 | 511.5 | 496 |
| gain | −6.5 | −5 | −14 | −12.5 | −14 |

The far batches' pixel check of that suite: 0 changed pixels at every place, both switches.

**The ceilings (approved by the user, 9.12).** `BEFORE` is now the worst of the two runs above — street 316.5, lane 294,
plateau 481, depot 511.5, station 496 — with the test's own +2 kept; `UPTOP_MAX` 513.5, the worst up-top view (the depot)
+ 2, as 484 → 486 was set on 28.11 (§12's proposed 498 was the plateau's: it would fail at the depot). The comment beside
them names what raised them since 28.11: Citadel's lifts' moving parts, the townspeople added since (Zed, Gleb, Amos,
Felix, Tosk, the sleepers' Zzz sprites), the boat stage, the cart stops; the lamps' glass no longer (folded again here).
The check's label now prints its before from `BEFORE`.

**Limits.** The gain holds by day and at night from boot, or from the first scene change into the area after the hour
settled. If the hour moves while he stays outdoors (dusk and dawn), the glass leaves its batches as before and comes
back only at the next scene change into the area; a save loaded at another hour likewise. The ramp itself (the
weather's clock moving the hour, `steady613` false) is NOT TESTED: the tests run with the weather off and the sky pinned;
there the glass is not folded again and leaves as before. Under the tests' fixed stepping (`testFreeze`) there is no
settle point: what `draws-up-top` counts is the state from boot (noon).

**A cost left (for a decision, not changed).** The frame the hour changes while he stands outdoors, the glass that is
folded leaves and its cells are rebuilt in that drawn frame. Measured, noon → sunset on the plateau after one real door
round trip at noon (two boots each): with the switch, 15 pieces leave, 10 batches remade, 103,390 vertices merged again;
with `?perf613lamp=old`, 8 pieces (the glass whose strength alone changes: the old return already took it back), 7
batches, 85,836 vertices. That frame took 103 and 86 ms with the switch, 115 and 57 ms without (SwiftShader on this
shared machine: the spread is wider than the difference). It happened before the change too, once a day for most of the
glass; the switch adds the 7 blue globes to it.

Tests (the final tree): `perf613-lamp` PASS (45 checks; three runs, the last on the final test, every pixel comparison 0
in each); `draws-up-top` PASS with its new ceilings (a third run:
316 / 294 / 480 / 509.75 / 496, 11 checks; far batches' pixels 0); `perf613-settle` PASS (12), `perf613-shadow` PASS
(11), `lamp613` PASS (3: the plaza's globes lit at night, the statue's included), `feedback-guard` with `ONLY=LAMPS
CHAPTERS=2,3` PASS (2: no lamp lit at noon, lit at night; a filtered run, not the full guard). `arrival-steps` (it runs
the settle and return this change touches): FAIL 2 of 13, the same two with `?perf613lamp=old` on this tree and the same
numbers (not run at `38e7dd85b` itself; they need an owner): A, Desert Island's staged draw batches against the one-step build (76
batches / 444 pieces against 75 / 446; the shadow batches equal), and B, one piece leaving Desert Island's batches on the
21st frame in view; not examined here. Not run: the full `feedback-guard` (the user's rule), the laptop.

## 14. Look-neutral savings still open, and the draw counts attributed (10.12, after the laptop run of build 0.50.0)

*Automated runtime only (SwiftShader) unless it says laptop. Counts and pixels, no GPU milliseconds.* Balanced stays as it is
(the user, 10.12: keep it; the shadow map of Medium is not taken). Nothing here changes what the player sees.

**Where the draw counts of the street and the plateau came from** (`tests/draws-up-top.mjs`, High, the integration branch):
28.11 street 306 / plateau 453; 5.12 341 / 528; since then flat. Two steps, 29.11 (+29 / +42) and 2.12 (+11 / +17). The first
is, by switch, LIFTS-69 (the new lifts, approved 29.11): `?lifts69=old` at the first commit where the 29.11 approvals parse
(864023b96) gives 310 / 474 against 329 / 506; the lighting, BU-70, CHARS-168, CITADEL-72 and DESERT-73 switches change
nothing in the count. The 2.12 step is not attributed yet. The lifts' meshes sit under a group marked `keep` (they move),
so their static frame, levers and signs are drawn one by one (6 of them at the harbour lift at the plateau's worst heading).

**The frame's JS profile at the street (cloud, 400 frames): flat.** One frame is 12.2 ms of JS here: the render 7.2
(three's own `renderBufferDirect` and uniforms 3.5), `updatePlay` 4.0 (rig updates 1.6, walkers 1.2, actors 1.1), the
shown-world pass 1.0. No function has more than 0.6 ms of self time. There is no cheap CPU saving in the code; what is
left on the CPU side is fewer draw calls.

**Draw calls still alone (the plateau's worst heading, 322 meshes not in a batch).** By the batcher's own reason:
37 skinned characters (not mergeable), 53 meshes that cast their own shadow, 25 + 28 normal-mapped or clamp-wrapped
pieces that are not foldable, 61 foldable but alone in their cell, 9 terrain chunks, 17 + 6 under a `keep` group.
Two of these buckets can be folded without a change to the picture:
- the 25 normal-mapped pieces whose colour map is the CRAWL-322 "far mips" texture (hand-made mip chain, so no array
  takes them): an array kind whose far layers get their own mip levels written after the driver's chain;
- the 28 clamp-wrapped plain pieces: an array of the same kind with clamp-to-edge wrapping.
Sized as an upper bound (per 48 m cell and the same render state): street 215 → 190 at 315° (−25), plateau 327 → 288 at
0° (−39), about 12 % of the worst headings' main draws; at the milder headings 2 to 10. On the laptop a draw costs about
28 µs of submit (3.9 ms for 140 calls), so about 0.7 to 1.1 ms at the worst headings and 0.2 to 0.3 at the benchmark's
street. Each would be checked pixel for pixel as the normal-map arrays were (`tests/perf613-na.mjs`).

**Triangles outside the view, inside the draw batches (the largest; not started).** A batch is one mesh per 48 m
cell, drawn whole when its sphere touches the view. Counted exactly (every triangle with its three corners behind one
frustum plane): street 315° 134k of the batches' 331k triangles (41 %), 270° 149k of 282k (53 %), 90° 152k of 236k
(64 %), plateau 0° 172k of 571k (30 %). The laptop's own slope (the sweep: 459k triangles 13.2 ms GPU, 883k 16.8 ms)
is about 0.0085 ms per 1000 triangles with everything else mixed in, so a bound of 1.1 to 1.3 ms at those headings:
not measured. Drawing only the sub-ranges that touch the view needs a multi-draw (WEBGL_multi_draw is there on the
laptop) over the batch's triangles sorted into sub-cells; the batches' draw-order rules (PERF-CALLS) make it a large
change. To be sized on the laptop first: a benchmark variant with smaller cells would bound the gain.

**Measured and not worth it:** far batches (§10), trees and grass as Medium's (laptop: no gain, more draws), no lamps,
draw batches off (laptop: 51 against 52.3 fps).

**Attribution of the draw counts (10.12, measurement only; `tests/draws-up-top.mjs`, High, one browser at a time, automated
runtime only (SwiftShader)).** Worst-view main draws, street / plateau:

| commit | what | default | with the switch off |
|---|---|---|---|
| 0d4e83a2e (28.11) | the ceilings' base | 306 / 453 | |
| 3e5175557 (29.11, FIX-195 merge) | before the 29.11 approvals | 300 / 465 | |
| 864023b96 (29.11) | first commit where the approvals parse | 329 / 506 | `?lifts69=old` 310 / 474 |
| 9bd317b32 (2.12) | | 331 / 511 | |
| 50667b355 (2.12) | LAMPDAY-289 | 337 / 522 | `?lampday289=old` 331 / 511 |
| 0605199 (2.12) | | 342 / 528 | `?lampday289=old` 336 / 517 |
| f8b43fe36 / 0ff188aee (2.12) | ORDER-103 / ORDER-104 merges (street, lampday289 off) | 333 / 336 | after 9c6c91c2f: 331 |
| c86206ecf (v223) | | 341 / 528 | |
| e5f09b6fd (v230) | | 341.5 / 522 | |
| 5c613455a (integration tip, 10.12) | with perf613lift and perf613na | 315.5 / 481 | `?perf613lift=old` 321 / 490.75; `?perf613na=old` 329 / 500.25 |

So: LIFTS-69 +19 / +32; LAMPDAY-289 +6 / +11; ORDER-103 (the characters' sizes) +2 and ORDER-104 (the sleepers' Z sprites,
three sprites with a cloned material each per sleeper) +3 on the street. The lighting, BU-70, CHARS-168, CITADEL-72 and
DESERT-73 switches change nothing. Between 9bd317b32 and 50667b355 some commits do not load at all (the ORDER-97 merge:
`SKY-279: dome passage not found`, fixed in 50667b355) and cannot be measured.

## 15. The sleepers' Zzz in one draw (`?perf613zzz=old`); the lamp lead was already built (§13)

*Automated runtime only (SwiftShader): draw counts and pixels, no GPU time, no frame times.* Asked for by the integration
session (10.12), the two leads of §14's attribution.

**Lead 1, the lamps (LAMPDAY-289): nothing left to build.** §13 (`?perf613lamp=old`, LOOK613) already folds the lamps'
glass again. Measured on the tree with the Zzz change, `tests/draws-up-top.mjs`, High, worst view per place, street / lane /
plateau / depot / station:

| run | street | lane | plateau | depot | station |
|---|---|---|---|---|---|
| default | 309 | 291 | 476 | 506.5 | 492 |
| `?perf613lamp=old` | 316.5 | 296 | 490 | 520 | 505.5 |
| `?lampday289=old` (LAMPDAY-289 wholly off) | 309.5 | 291 | 475 | 506 | 491.5 |

With LAMPDAY-289 wholly off the counts are the default's, within the ±1 the walkers make from run to run: none of its cost
is left in the draws, so there is no lamp-site piece to fold. (`explain()` on the tip's lamp meshes: every bulb of Citadel
is in a batch or a far batch; the pieces it still lists as alone are the moving parts of the lifts.)

**Lead 2, the sleepers' Zzz.** A sleeper's three letters were three `THREE.Sprite`s, each with a cloned `SpriteMaterial`
(ORDER-104): three draws per sleeper in view. Now `Zzz613` (`src/game/actors.js`): one mesh of three quads, one shared
`ShaderMaterial` (`zzz613`, made at load and registered with `warmMaterial`, so its program is made with the scene's and not
on the first sleeper in view), one draw. The vertex shader is three's sprite shader (the quad's centre in view space, the
corners turned by the letter's rotation and scaled by its size, no perspective on the size); the fragment is the sprite's
(white, the letter's opacity, the shared texture, the output's tone mapping and colour space). The letters' centres, sizes,
rotations and opacities are the same numbers as before, per vertex. Three sorts the sprites back to front by their
centres' depth; the three share a mesh now, so `onBeforeRender` orders the index the same way (the camera it is given) and
only writes it when the order changes. The mesh is culled by a bounding sphere set by hand (centre 0.25, 0.9, 0 from the
head, radius 1.3: the letters rise 1 m and drift 0.5, the biggest is 0.6 m). `?perf613zzz=old` makes the three sprites as
before; `?zzz=old` is still none at all.

**The picture** (`SERVE=1 node tests/perf613-zzz.mjs`, 640×360, High): a resident put to sleep in view; the same frozen
frame drawn with the three sprites and with the mesh, the letters at four ages (0.4, 1.1, 1.9, 2.5 s) and the camera at
four sides of him (16 pairs; the letters are 43 to 7,400 pixels of the frame): **0 differing pixels in all 16 pairs in the
last two runs** (the same frame drawn twice gives 0). In one earlier run of the test one pair (side 3, 0.4 s) had
28 differing pixels of 230,400, none by more than 16 levels (the largest was not recorded then; the test now requires at
most one level and about 70 pixels): the vertex position is computed on the GPU from the head's place and the letter's
offset, where the sprite had it from the CPU's matrix, so a pixel on an edge can round the other way. Two draws fewer in every view (e.g. 105 → 103: the letters' three → one). No program is made on the frame
the first mesh shows in view. The mesh is drawn wherever a sprite would be, and not when the camera looks elsewhere (eight
bearings at 12 m: 3 sprites / 1 mesh in the three in view, none in the other five). Woken or hidden, the mesh leaves the
scene; asleep again, it is back. By default the game makes the mesh; `?perf613zzz=old` the three sprites.

**Draws** (`tests/draws-up-top.mjs`, default against `&perf613zzz=old`, High, worst view per place):

| | street | lane | plateau | depot | station |
|---|---|---|---|---|---|
| default | 309 | 291 | 476 | 506.5 | 492 |
| `?perf613zzz=old` | 311.5 | 293 | 478 | 507 | 493.5 |

Two fewer on every heading a sleeper is in (the worst view of a place is not always one of them: the depot's is not, so
it gains half a draw from a moving walker). Per heading, the difference is +2 where a sleeper is in view and 0 elsewhere,
±1 from the walkers.

Suites: `perf613-zzz` PASS (new, 54 checks), `sleeper-still`, `perf613-lamp`, `module-parse`: see the registry row 297.

## 16. Smoothness again on the updated tree (23.12): where the unevenness is, and the shadow depth material per caster kind (`?perf613depth=old`)

*Cloud numbers: automated runtime only (SwiftShader), Balanced, 640×360; no GPU time among them.* The user asked (23.12)
to check the updated game again and find how to make it smoother. Tree: integration as of the morning of 23.12.

**The laptop run of 10.12 (UHD 620, build 0.50.0) first.** Its report ends "frame-rate limit: 30 (off while measuring)":
the game's own setting on that laptop was **30**, so in play it drew 30 a second whatever the runs (which lift the limit)
showed. Settings → Frame Rate → Unlimited is the user's to set; nothing in the game sets 30 by itself (a 60 Hz screen is
never paced by EvenPace either, `engine/pace.js` `MIN_HZ`). With the limit off that run had the street at 52 fps with 14 %
of frames late and the sweep at 51 with 16 %; CPU p50 17 and 16.4 ms, GPU p50 13.4 and 13.8 ms.

**Measured now:**
- Garbage a frame: street about 780–830 KB, Zeelich's street 680, arena 430, desert 350. In 600 frames of the street: 121
  minor collections (at most 3.5 ms each) and one major (16.6 ms); in another run on Zeelich's street minor collections
  reached 15.8 ms and the major 27.7 ms. The largest sources are boxed numbers returned by `terrain.heightAt` and the
  physics' ground queries, and three's uniform setters.
- The street's slow frames (CPU profile, 600 frames, median 13.8 ms, p99 34 ms): residents' work-step measurements
  (`workhands.js`, one-time per resident, STUTTER-2212's), programs first drawn, collections.
- Programs linked during play: one on each street walk; the others first drawn then had been linked at the load.
- Uploads through the first camera turn: 0.5 MB of buffers on Citadel's street; not a source of hitches here.

**Changed: `src/engine/depthtwins.js`.** The shadow pass draws plain casters with one shared `MeshDepthMaterial`; three
works its program's parameters and cache key out again whenever the kind of object it is drawn with changes. Each kind but
the plain one now has its own copy, given the same fields three writes into the shared one just before each draw.

| place (play, 60 frames) | recomputes a frame, `=old` → now | frozen frame |
|---|---|---|
| Citadel's street | 6.3 → 2.0 | 0 differing pixels, 34 shadow draws both ways |
| Citadel's plateau | 16.0 → 14.0 | 0 differing pixels, 29 |
| Zeelich's street | 13.2 → 3.1 | 0 differing pixels, 12 |
| the arena | 0 → 0 | 0 differing pixels, 52 |

The gain is small: the recompute function took 0.26 ms a frame of the cloud's street profile at about six calls, so about
0.2 ms a frame on that street and 0.4 ms on Zeelich's, and 15 KB a frame less garbage. No frame-time difference was
measured that stands out of the noise.

**Tried and dropped:** the chamfers' `enabled` getter (`physics.js`), the second largest allocation site of the street
(49 KB a frame), rewritten without its destructured `for-of`: the same 49 KB (the loads themselves box the numbers), so the
change was taken out.

`tests/perf613-depth.mjs` (SERVE=1).

## 17. Merging the pieces still drawn alone (23.12): measured, nothing worth taking

*Automated runtime only (SwiftShader): draw counts and pixels, Balanced, Follow camera.* The user approved "go on and merge
the pieces" (23.12). Sized again on the tree of that day before building:

- **§14's two buckets are not there.** Clamp-wrapped and far-mips pieces merged by 48 m cell, texture size and state: at
  most 1 (street), 1 (lane), 4 (plateau), 2 (depot), 4 (station) draws at the worst heading, 7 on any heading. The clamp
  pieces are signs with canvas sizes of their own, spread over the cells; the far-mips pieces (4–7 in view) are each in
  another cell. §14's −25 / −39 does not hold.
- **The existing `?loose` (lone pieces joined over 144 m):** over 96 views in Citadel 141.0 → 136.4 draws a view (worst
  headings −20 to −28), differing pixels 6.6 a view on average, 60 at most of 230,400, largest patch 26. It keeps no draw
  order for them, and a batched piece escapes the distance detail (2 px at Balanced), so small far things come back.
- **An order-safe version** (array pieces joined by `overlapRuns`' own rule, pieces under 0.6 m radius left alone),
  built, measured and taken out again: 140.8 → 139.7 draws a view (−1.1; up to −12 at a heading), 1.8 pixels a view, 40
  at most. Not worth it.
- **Lone pieces with the game's own shader:** those sharing a material are mostly parts of animated people and dogs
  (heads, torsos) with the ramp light: they move, so no area batch takes them. Merging the rigid parts inside one rig is
  untried (at most about 16 draws at the street's worst heading; which parts move against each other is not checked).

בקצרה: איחוד החלקים שנשארו לבד כמעט לא חוסך ציורים (בממוצע כ-1 לזווית בגרסה ששומרת על התמונה), ולכן לא נשאר בקוד.

