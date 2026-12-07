# Shader branch scan (task #4, 7.12.2026)

**What was read:** the water (`src/engine/water260.js`), the sky dome (`sky261.js`, `sky279.js`'s passages, `lightsky.js`),
the mist, and the lamps: the per-pixel lamp term (`lightlamps.js`, `LAMP_TERM`) and the pooled real lights
(`lightpool.js`, which holds no shader of its own). Looked for: per-pixel branches, loops, and texture reads.

**The rule that matters on Intel and AMD through Direct3D** (already measured in this repository: renderer.js, PERF-GPU,
the output pass's edge smoothing cost ten times its estimate on the user's Vega 8): Direct3D's compiler cannot keep a
branch that holds a texture read with an implicit LOD (`texture2D`), because the LOD needs the neighbours' coordinates.
ANGLE's HLSL then runs the whole body of such a branch on every pixel. A read with explicit gradients (`textureGrad`,
gradients taken outside the branch) or an explicit LOD (`textureLod`) leaves the branch a real one.

## Found, and fixed (`src/engine/branch613.js`, `?shbranch=old` = the shaders as they were)

| # | where | what ran on every pixel | now |
|---|---|---|---|
| 1 | water: the storm's painted streaks, `if (uStorm > 0.001)` | two reads of the sea texture, on every water pixel of a clear day (the branch is a uniform's, never taken then) | the reads take their gradients from outside; nothing is read on a clear day |
| 2 | water: the seabed block, `if (under > 0.01)` | the weed's two value-noise calls (8 hashes), the pebbles' hashes and two caustic reads, on opaque open sea too | skipped where the water is opaque (the open sea: most of the ferry's way, the island's horizon) |
| 3 | sky: the cloud ceiling's second read, `if (cl > 0.004)` | the read towards the sun and the cloud's shading, on clear sky too | only where there is cloud |
| 4 | sky: the cirrus, `if (D1.w > 0.004)` | one read on every sky pixel when there is no cirrus | only when there is cirrus |

The gradients are the same ones the implicit read used (the offsets are constant across a pixel's neighbours, the scales
applied to the gradients), so the same mip level and texels are read.

**Looks the same:** `tools/shbranch-shots.mjs`, `tools/shbranch-diff.py`, `captures/shbranch/sheet.jpg`: three frozen views
(the sea and sky from the island's pier, the island's west beach with the seabed through the shallows, Citadel's
harbour), by day and by night, `?shbranch=old` against now, people hidden. Largest difference in any pixel: 0–1 of 255;
pixels over 2/255: none in all six. No shader error or warning. Not pictured: a storm's sea, and a sky with cirrus (the
weather of the pictures had neither): finding 1's and 4's taken branches are untested in a picture.

**Frame time** (the game's benchmark, Balanced, 1280x720; `captures/shbranch/bench-old.txt`, `bench-new.txt`), automated
runtime only (SwiftShader):

| route | old p50 / p95 ms | new p50 / p95 ms |
|---|---|---|
| p68ferry (the open sea) | 717 / 1000 | 833 / 1083 |
| street | 783 / 2600 | 800 / 2567 |

**This does not measure the fix.** SwiftShader is a CPU rasteriser that keeps branches as written, so the flattening
this removes never happened there; 7–8 frames a route, the difference is noise. The gain exists only under Direct3D
(ANGLE on Windows) and has to be measured on the user's machine: the benchmark with and without `?shbranch=old`, best on
a route with sea and sky in view (`game.bench.run(['balanced'], { routes: ['p68ferry', 'street'] })`).

## Found, left as it is

- **The lamp term** (`LAMP_TERM`): a loop of up to 16 steps with a `break` at the lamps in use (12 on Balanced, 5 in a
  room) and a `continue` past a lamp out of range; no texture read in it, so it is a real loop everywhere. By day the
  whole block is skipped by a uniform's branch. Its cost is lit pixels times lamps in range at night: the preset's lamp
  count is the lever (QUALITY-294 set it), not the shader's form. No change.
- **The water's rain rings** (`rings()`, a loop of 2, inside `if (uW1.y > 0.01)`): arithmetic only, a real branch; runs
  in rain only.
- **The water's night stars and the glitter path**: arithmetic in uniforms' branches; real branches.
- **The sky's stars** (a loop of 2 layers, three hashes a layer): inside the night's branch, which holds only a
  `textureLod` read (SKY-261 had already made it explicit): a real branch, skipped by day.
- **The water's three reads outside any branch** (the height and shore distance, two ripple reads) and **the sky's
  ceiling reads** (two): needed on every pixel; nothing to take away without changing the look.
- **The mist** (two reads, no branch): drawn only when there is mist.
