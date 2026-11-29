# CHAR-SHARP: the people read crisp, without changing their meshes

The user, 29.11: the characters look **smeared, not defined**, and their shapes are too simple. The shapes go to the local
agent's Blender pass (ORDER-93). This pass is the other half: sharper on screen with the same meshes.

Branch: `worktree-agent-adf5becaeb7303af5`, from `ccr-c1c2c4b9-dep6ed` at bc7a09b8.

**Behind `?charsharp=1` until the user approves.** `?charsharp=2` is the same look stronger, for comparison.
`?charsharp=old`, or no switch, is the game as it was.

**Evidence label: automated runtime only (SwiftShader, headless Chromium).** Nobody has played with this. The pictures come
from the game's own renderer at Citadel's square. A counted frame is a count, not a GPU's time. What only a real GPU can
judge is listed at the end.

**The sheet:** `captures/char-sharp/sheet.jpg`. It shows BEFORE | AFTER at 1366×768, deviceScaleFactor 2, Quality High
picked by hand, for Twinsen, Zoé, a Grobo (Doran), a Quetch (the Lhar woman), a Rabbibunny (Mira), a Sphero, a Wannie and
a Franco (Nara):
- the default play camera (Follow, Far), at noon and at dusk;
- a closer camera (3.5 m), at noon and at dusk;
- a turned view (lit from the side);
- the Low preset;
- the house where a new game starts (the interior camera);
- the right four with the bloom off;
- three faces enlarged: the game now | `?charsharp=1` | `?charsharp=2`;
- Twinsen and Zoé: what changed (only their outline) and the question row (`&csform=all`);
- `?charsharp=2` against the game now;
- the High-DPI finding below (not in the switch);
- Twinsen's hair lock, measured.

The raw captures (2732×1536 PNGs, about 150 MB) are not committed. They are remade by the commands in the tools' headers.

Pictures: `tools/charsharp-shots.mjs`; the sheet: `tools/charsharp-sheet.py`; the cost: `tools/charsharp-cpu.mjs`.

## What makes them read soft (measured, or read in the code)

1. **There are no character textures.** Every person is a polygon model with vertex colours. The eyes and the talking mouth
   are small meshes with vertex colours too (`characters.js` `polyCharacter`, `polyColors`). Grep: no `map`, no
   `CanvasTexture` and no `anisotropy` in `characters.js`.
   - So **candidate 1 (texture size, mips, anisotropic filtering) does not apply.** Nothing is upscaled or filtered.
   - Adding textures would be a design change and new programs, so none were added.
2. **Flat fill.** LBA2's ramp (`LbaMaterial`, CHARS-168's materials) lights every surface from one fixed direction.
   - A person facing that light is one flat colour from edge to edge.
   - Nothing separates their outline from the cobbles behind them. Doran's grey-blue on the grey square is the worst case.
   - This is the part fixed here.
3. **High on an integrated GPU at a high-density screen draws below the screen's resolution.**
   - `renderer.js` `basePixelRatio` (AUTO-FIT) stops High at a pixel ratio of 1.25 and Medium at 1.0 when `integrated` is set.
   - The browser then enlarges the picture to the screen. Nothing sharpens it, because the output pass sharpens only when the
     automatic resolution is below 1.
   - The AUTO-FIT note records the user's Intel UHD window at devicePixelRatio 1.475. There, High is enlarged ×1.18 and
     Medium ×1.475.
   - The headless browser here also counts as integrated, so every picture on the sheet is drawn at 1.25 and enlarged to 2.
   - This is the most visible softener on such a screen: compare the sheet's High-DPI row.
   - It does **not** apply at 1366×768 with display scaling 100 % (devicePixelRatio 1).
   - It is the renderer's setting, so it is **not changed here**. See the proposal below.
4. **The automatic resolution** (Settings → Resolution: Auto, the default) can take the scene down to 0.6 on a slow frame.
   - The output pass then sharpens it (0.25 + the shortfall).
   - This cannot be measured here. The shots turn it off so before and after are drawn alike.
5. **Not the cause:**
   - **FXAA:** it is off. Without MSAA, the output pass's edge smoothing is used instead.
   - **Bloom:** it is on at High only (strength 0.22, threshold 0.92). Measured on the white Rabbibunny (the closer
     camera, the same frame with the bloom on and off; `NOBLOOM=1`): the bloom adds 2.5 of 255 on her fur before and 2.4
     after. It does not soften her.

## What changed (`?charsharp=1`)

All of it is in the people's own material, `LbaMaterial`, on polygon people only (`this.c168`), so it adds:
- no mesh, no draw, no triangle;
- no new program (the people's program's key changes from `…-c168` to `…-c168-cs`: replaced, not added);
- no bone, no texture.

**Twinsen and Zoé get the contour only.** Their colours, shading, eyes and hair are as they were. The sheet's difference
image shows only their outline changing. The form term is off for them through a per-material uniform (`csForm`: the same
program, carried by `copy()` for the hit flash's clone). `&csform=all` gives them the form and the eyes' tones too, for the
user to compare: a question, below.

New module: `src/game/charsharp.js`. `characters.js` gets three hooks:
- the import;
- the shader part and the cache key in `LbaMaterial`;
- the eyes' colours, in both of `polyCharacter`'s eye branches;
- the form's on/off per person (`csForm`).

### The terms

Both terms are applied **after** the ramp and lightspec's lamps and second sun, so an edge stays dark at dusk under a
lamp. The hurt flash (emissive) is left out.

**The contour.** A thin ink line where the surface turns away from the camera: the surface's own colour darkened to
25 %, not black.
- **Width:** the line is where N·V is under 3 × its own change across one pixel (`fwidth`). So it is about the same
  number of pixels thick at any distance, and it follows the real outline: the head, a sleeve, the trunk, an ear's rim,
  the cape's hem.
- **A floor** (N·V under 0.18) catches outlines where a low-poly vertex normal never quite reaches the edge.
- **Hard creases:** the pixel change is capped (0.15), so a faceted crease does not draw a line across the body.
- **Distance fade:** it fades out where a person is small on screen. The measure is the pixels a metre at their depth,
  from the camera's projection and the scene pass's height, set each frame:
  - full from 70 px a metre (about a 120 px tall person);
  - gone at 34 px a metre.
  - So the far walkers stay as they were, with no dark smudge. The sheet's far shot shows the walkers at the well.

**The form.** The colour goes to 76 % as the surface turns away from the camera, and to 105 % where it faces the camera.
- A front-lit head, a belly or a tunic still reads round.
- The person's average brightness stays about the same.

### The eyes, and what is kept

**The eyes' tones** (vertex colours, at build time, on the CPU):
- the iris, the pupil and the lid's dark ring at 72 %;
- the white at 104 %;
- so the eyes read at the Far camera.
- The gaze's iris is still found from the model's own colours.
- **Twinsen's and Zoé's eyes are kept as they are** (with the form, under `&csform=all`).

**Twinsen's hair is not touched.** CHARS-168's material class 0 gets neither term:
- his and Zoé's hair locks and ties;
- every colour of theirs not surely skin or cloth;
- brass and gold on the others.

The measurement:
- **Setup:** the same frame drawn twice, at High, with the contour's uniforms at the identity and at the default
  (`HAIRAB=1`).
- **Inside his lock** (over 3 px from its edge, 168 px): a change of 0.00 of 255, max 0.
- **The whole lock:** 2.5. The changes are only on its border, where the skull's and the cape's own new outline meets it.
- A first run (at Low, before Twinsen was made contour-only) measured 0.02 inside, max 2: the Low output pass's edge
  smoothing reaching in.
- **Twinsen's design is unchanged:** no colour, shape, hair or eye. Only his outline is drawn.

**`?chars168=old` turns this off.** The terms need CHARS-168's per-vertex material to keep the hair out.

### Per frame and the stronger level

**Per frame:** one function, `charsharp.js` `frame`, with two multiplications for the pixels a metre. It is run by wrapping
`C168.frame`, which `main.js` already calls, so `main.js` is not edited. Measured: 0.12–0.16 µs a call. With the switch
off, nothing is wrapped.

**`?charsharp=2`:** the same program with other uniforms (Twinsen and Zoé still the contour only). The line is at 14 %, its width 4.2, its floor 0.26, and the
form runs from 68 % to 107 %.

## Cost (the user's rule: no heavier characters, no more CPU)

**Against the rule:**
- **Draws, triangles, programs, bones and textures: unchanged.** There is no texture atlas to keep under 512 px; the people
  have none.
- **CPU:** no measurable change. The only script added is a 0.12–0.16 µs call a frame.
- **GPU:** the one thing that rises. Each character pixel runs about 20 more shader instructions. That is unmeasured on any
  real GPU, so whether it stays is the coordinator's call (see the estimate below).

**Draws, triangles and programs: the same in every pair drawn on the same timeline.**
- **The busy square at four headings** (`tools/charsharp-cpu.mjs`): identical, in the table below.
- **The first set of sheet shots** (commit a030c26d's `info-*.json`, all 13 pairs): identical.
- **The final set** (`captures/char-sharp/info-before.json`, `info-after.json`):
  - 9 of 15 pairs are identical. That includes every far, side, hero, dusk-far, Low and house pair.
  - 6 differ by 1–3 draws and 64–170 triangles: closeL and closeR at noon, closeR at dusk, the bloom-off pair, and the
    presharp and pixel ratio 2 rows.
  - The cause is timing, not cost. The final after run stepped 60 frames in the house first, and its before run did
    not, so the background walkers, gulls and dogs stand elsewhere. Programs are 97 in all of them.
  - The material adds no geometry by construction.

| Frame (High) | Draws | Triangles | Programs |
|---|---|---|---|
| The square, the play camera, heading 0 | 229 → 229 | 890,767 → 890,767 | 97 → 97 |
| The same, heading 90 | 333 → 333 | 1,137,124 → 1,137,124 | 97 → 97 |
| The same, heading 180 | 325 → 325 | 1,295,061 → 1,295,061 | 97 → 97 |
| Low, the play camera | 179 → 179 | 495,215 → 495,215 | 167 → 167 |

At heading 270 the draws read 200–208 in both cases: the walkers had moved.

**CPU (the main thread):** the game's own `frame(1/60, true)`, 4 headings × 90 frames at the busy square. The runs
alternated, each started with the 1-minute load under 9.

| Run | Median | p90 |
|---|---|---|
| before | 10.7 | 55.8 |
| after | 10.3 | 57.3 |
| before | 9.5 | 34.6 |
| after | 9.6 | 23.8 |

All times are in milliseconds.
- **No difference outside the noise** (±1–2 ms between runs of the same build).
- A first pair, run while another worker held the load at 12–13, read 9.7 / 13.0. It is left out as load.
- The p90 and the means are SwiftShader's stalls (single frames of 15–29 s while its GPU process catches up). They are
  not the game's.
- The only script added a frame is the 0.12–0.16 µs above.
- These runs were made before Twinsen and Zoé were made contour-only. That change adds one float uniform to each
  person's material, which three compares before uploading. It adds no draw and no program.

**GPU (estimated from the shader, not measured):**
- About 20 ALU more a character pixel: a `normalize`, a `dot`, an `fwidth`, three `smoothstep`s and a `mix`.
- No texture read. Character pixels are a small share of the frame.
- Whether that is visible in a Vega 8 or UHD 620 frame is a real-GPU question.

**Memory:** none. The eyes' colours are the same size.

## Proposal, not applied: High-DPI sharpness (`renderer.js`, the performance owner's)

The sheet's High-DPI row draws the same Far frame three ways:
- the game now (pixel ratio 1.25, enlarged to 2);
- the output pass's existing sharpening set to 0.35;
- the cap lifted (pixel ratio 2).

The cap lifted is the clear win, at 2.56× the pixels. The sharpening alone helps a little and costs no program (a uniform;
4 more reads a pixel in the output pass). A one-line option for the performance owner, in `applyScale`, to sharpen whenever
the browser enlarges the canvas:

```js
U.sharpen.value = on && this.sharpenOn !== false && (s < 0.999 || this.renderer.getPixelRatio() < Math.min(devicePixelRatio, 2) - 0.01) ? Math.min(0.6, 0.25 + (1 - s)) : 0;
```

Raising High's integrated cap from 1.25 to 1.5 is the other option, measured against the UHD 620 / Vega 8 budget
(FPS30.md, RENDER-INV).

## Tests (once each, with the switch on; automated runtime only)

- `node --experimental-vm-modules tests/module-parse.mjs`: PASS.
**When they ran:** face-attach and walkers ran at a030c26d, before Twinsen and Zoé were made contour-only (813e6dd1).
That change is one uniform, with no geometry. It was then exercised with 0 page errors by four shot runs and by the full
programs-in-view run.

- `SERVE=1 SHOTS=0 QUERY=charsharp=1 node tests/face-attach.mjs`: **PASS**, 5 / 0.
  - F1–F5 pass on 81 looks, 79 with a talking mouth, with no errors.
  - The KNOWN list is unchanged.
  - The eyes' new tones keep the gaze's iris and every face part seated.
- `SERVE=1 QUERY=charsharp=1 node tests/programs-in-view.mjs`: **0 programs made in view anywhere**. The verdict is
  FAIL, 16 / 2, and both failures were there before this pass.
  - **0 in view:**
    - out of the house;
    - the lane, the plateau (two spots), the depot yard and the station yard, at 8 headings each;
    - the depot fight;
    - after both Auto rung changes;
    - without parallel compiling, after the pause screen's commit.
  - **The hand-pick checks:** all pass.
  - **The two failures, both pre-existing:**
    - "a bolt fired at him": 0 bolts. The aimed throws knock the drones out first. PERF-167AB, PERF-200 and
      LIGHTING-SPEC-BUILT record the same.
    - "the commit itself made no program": 2 programs made at the Medium → lean commit, under the pause screen. These
      are the same 2 as PERF-167AB's and PERF-200's runs (made there without this switch), not yet identified.
  - **Two runs.** The first, before Twinsen and Zoé were made contour-only, was cut by my own 60-minute cap at a load of
    11–12, after section 3 with the same results. The second, the one above, ran to the end with the final code.
- `SERVE=1 QUERY=charsharp=1 node tests/walkers.mjs`: **PASS**, 37 / 0, no page errors.
  - It includes the population's cost: 0.292 ms a frame at the quay.

**Old saves:** nothing is saved or read by this pass, and no setting is added, so old saves load as before.

## Only a real GPU can judge

- **The line's look at the user's own resolution and display scaling.** It is about 1–2 device pixels wide by
  construction, but how crisp that reads depends on the screen.
- **MSAA's effect on it.** High has 4× here, and 2× above a pixel ratio of 1.5.
- **Its cost on a Vega 8 or UHD 620.**
- **Shimmer in motion.** A line from `fwidth` can crawl on thin parts (fingers, ears' rims, the Sphero's points) when a
  person turns. SwiftShader stills cannot show it.
- **The automatic resolution's softening on a slow GPU.**
- **Not seen here at all:**
  - the behaviour menu's figure of Twinsen (`twinsen_fig`, drawn with its own camera: it gets the contour only, like him);
  - the 1997 look (its low resolution: the line may be too heavy there);
  - a real dialogue close-up with CHARS-168's smoothed close-up normals.
- **In the house:** the contour reads lighter there, at the game's own interior camera. Not measured: whether that is
  the line's distance fade or the iso view's angles.
  - The house pair also differs inside Twinsen's robe. That is his idle pose between the two runs: the hero is not
    frozen there.
  - **The proof that the real hero is contour-only** is the same-frame test above (`hairab-ident` | `hairab-cs`, High).
    Inside his cape the mean change is 0.006 of 255, max 5 at one edge pixel. Inside his lower robe it is 0.

## Questions for the user

1. **The look:** is `?charsharp=1` right, or do you prefer `?charsharp=2`, or something between?
2. **Twinsen and Zoé get the outline only.** Should they also get the form shading and the eyes' tones, as everyone else
   does? See the sheet's question row (`&csform=all`).
3. **Your screen and settings:** Windows display scaling (100 / 125 / 150 %), Quality and Resolution. If the scaling is
   over 100 % on the Intel laptop, the High-DPI proposal above is the larger fix. It needs the performance owner.
