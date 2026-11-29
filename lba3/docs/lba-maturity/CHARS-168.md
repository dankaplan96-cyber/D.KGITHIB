# CHARS-168: less plastic (P168), smoother in close-ups (P169); review of the people's `?light=new` shader

Branch `chars168`, from `ccr-c1c2c4b9-dep6ed` at 77e0a385 (CHARS-175 and LIGHTING-SPEC stages 0+1 merged).

**Behind `?chars168=new` until the user approves.** Without the switch nothing changes: the people's shader text and
program key are byte-identical to 77e0a385, with and without `?light=new` (checked by compiling both versions'
`LbaMaterial` side by side). No attribute is added, no geometry swapped and no per-frame work done. Nothing is saved,
so old saves are unaffected.

**Evidence label: automated runtime only (SwiftShader, headless Chromium, 1280×720).** Nobody has played with this. The
pictures come from the game's own renderer (tone mapping, bloom at High, the shadow) at Citadel's square at noon. A
counted frame is a count, not a GPU's time.

**The sheet:** `captures/chars-168/sheet.png`. It shows BEFORE (the game now) | AFTER (`?chars168=new`) for:
- Twinsen, Zoé and five residents: a Quetch woman, a Grobo (Doran), a Rabbibunny (Mira), a Franco (Nara) and a Wannie;
- at High: the play camera (Follow, Far), talk close-ups, and two closer faces;
- at Low: the play camera and a talk close-up.

The pictures are made by `tools/chars168-shots.mjs`, and the sheet by `tools/chars168-sheet.py`.

## What was wrong

- **P168 (plastic):** the cause is the people's colour ramp (`LbaMaterial`, LBA2's look). It is the same at every quality.
  - It ignores the scene lights and specular (`totalSpecular` is dropped).
  - Its lit top is the colour × 1.5 mixed 30 % towards white. That gives a pale, desaturated sheen on every surface: Zoé's
    red top goes pink-white on the chest, and Twinsen's cape goes pale on the shoulders.
  - Under the sheen is one smooth, flat fill with no surface on it. That is what reads as vinyl.
  - **Bloom is not the cause.** The same frame was captured at High with the bloom on and off, and at Medium. Twinsen's
    cape is identical in all three, and his face is within 0.4 of 255. Zoé's box is within 3, but it includes moving
    background.
  - The tester saw it "at High" probably because High is the sharpest picture (full resolution, MSAA).
- **P169 (blocky close up):** in a talk shot, the models' faceted shading shows: Twinsen's jaw and cheek bands, the hands,
  the sleeves. On Twinsen, 932 of 4,804 triangles are flat-shaded, and other soft edges are split.

## What changed (`?chars168=new`)

### P168: materials, game-wide (every polygon person, every rung)

**Each vertex carries its material.** The new attribute `lbaMat` comes from the look's own colours in `LOOKS`:
- skin and lips: **skin**;
- fur and other looks' hair: **fur**;
- tunic, trousers, apron, hat, robe, belt and shoes: **cloth**;
- the faces' baked shades of skin or fur (same chromaticity, other brightness): that same material;
- anything else unmatched: **cloth**, except brass and gold, which keep the old ramp.

**Twinsen and Zoé are strict.** Only colours surely matched to their skin or clothes change. Everything else keeps the old
ramp exactly: their hair locks and ties (`swapHair`/`hairBand`, marked `c168keep`), the medallion, the belt's shades and
the eyes' paint. The scalp painted round the lock (`paintScalp`, marked `c168paint`) counts as skin, so the bare skull has
no seam. Its colours and levelled normals are unchanged.

**A triangle has one material.** If any corner is kept, the whole triangle keeps the old ramp; otherwise the majority
wins. A varying that mixed two classes would switch ramps inside the triangle. The first build had 734 such triangles
over all looks, 71 of them on Twinsen's skull by the lock; now there are 0 (development probe).

**Twinsen's hair is not touched.** Its triangles are class 0, which is the old ramp, and it gets no grain. In the close-up
geometry its triangles and normals are kept unchanged.

**The ramp per material** (`chars168.js` `RAMP168`; class 0 is the old one, line for line):
- **The lit top keeps the colour's hue** (no white sheen):
  - skin: × 1.36 plus a touch of warmth;
  - cloth: × 1.30;
  - fur: × 1.32.
- **Skin's shaded side is a little warm** (not grey-brown).
- **Cloth and fur get a faint light edge at grazing angles** on their lit side: fabric fuzz, where plastic would show a
  hard highlight. Fur's edge is stronger than cloth's; skin's is nearly none.

**At High only, a faint grain** on the colour, in the model's own space. It moves with the body and never swims:
- a coarse mottle of about 4 cm, ±5 % on cloth and fur and ±3 % on skin;
- a fine weave of about 8 mm, ±7 % on cloth and ±11 % on fur. Fur's weave is streaked along its length; skin has none.
- Each fades out where its cells would be smaller than a few pixels (`fwidth`). At the play camera the weave is gone and
  the mottle is faint, so nothing shimmers.
- Medium and Low draw no grain: a uniform of 0 skips it.
- The grain is applied to `diffuseColor`, so `?light=new`'s lamps and second sun see the same cloth.

### P169: close-ups only (dialogue and cinematic cameras)

**When it applies.** The close-up geometry is used while the game is in a dialogue, a cinematic or a cutscene, or the
talk shot is easing. In that state, anyone drawn taller than 34 % of the frame gets it, and keeps it until they are
under 27 %. At the talk shot's FOV of 50°, that is a person within about 5.6 m. The play camera never shows it.

**What it is:** the model's own buffers, shared, with its own **smoothed shading normals**:
- Each corner's normal is averaged with the corners at the same place that lie within 55° of it. Facets on cheeks, jaws,
  hands and sleeves shade round, and real creases stay: a hem, a brim, a collar's fold.
- Twinsen's and Zoé's hair and the painted scalp keep their own normals.
- Nothing moves. The outline, the rigid eyes and mouth, and the layered pieces of clothing are exactly the model's.

**How it is built and swapped:**
- It is built the first time a look is close, in 2 ms slices per frame (`work()`). The whole build takes 1.2–24 ms here.
- It is then kept, about 12 B a vertex: Twinsen's is 213 KB.
- It has the same attributes and morphs, so it uses **the same program and the same draw calls**. Measured: the talk
  frames have the same draws and triangles before and after, and the program count does not move when the swap happens.

**Rounder outlines were tried and left out.** Each triangle was split in four, with the new points on the curved surface
the normals describe (PN triangles; build 67–350 ms un-sliced).
- It rounds heads and hands. But a layered piece moves against the shell under it, so the shell shows through. Doran's
  pink inner ear vanished under the grey ear (scratch picture `pn-trial-doran.png`, not committed).
- Doing it properly needs a pass that keeps the clothes' and the face's layers apart, at about 4× the triangles for each
  person in a close-up.
- The cost of that, if wanted: one more model pass per look in Blender (`cast_poly.py`), with subdivided layers that are
  offset together, about 2–5 MB more per look in memory, and a few days of the character artist's time with the face-attach
  checks.

## Cost

**Draw calls:** unchanged in every captured frame. The one exception is the three-quarter face shot, 319 → 318, where a
background walker had moved.

| Frame | Draw calls | Triangles |
|---|---|---|
| High, game camera | 239 | 1,076,033 |
| High, talk close-up | 377 | 1,388,970 |
| Low, game camera | 167 | 458,827 |
| Low, talk close-up | 300 | 759,860 |

**Triangles:** unchanged. The close-up geometry has the same triangles.

**Programs:**
- One more people's program per light state: the `-c168` variant of the body material. The eyes, mouths, gulls, dogs,
  dinofly and town cloth keep the old one.
- Measured: 94 → 95 at High, and 161 → 163 after the change to Low (one for each rung visited).
- The new program belongs to a material in the scene, so the scene's warm-up (`Renderer.precompile` /
  `precompileParts`, and Auto's next-rung preparation) should make it with the rest. **That is by construction, not
  measured:** no frame was checked for a compile in view.
- The close-up swap makes no program: the shader is the same.
- Its first use per look uploads its normals (≤ 0.2 MB) and, for a look with brow morphs, a second morph texture
  (about 0.85 MB for Twinsen).

**Shader cost** (estimated from reading the shader, not measured):

| Rung | Vertex | Fragment (character pixels only) |
|---|---|---|
| Medium and Low | +1 float attribute, +4 varying floats | +about 25 ALU: the class branch, the view direction, a `pow` for the edge |
| High | the same | the same, plus 2 value-noise lookups (16 hashes, trilinear) and `fwidth`: about 150 ALU more |

- The fragment text grows from 4,849 to 6,938 characters.
- No texture is sampled, and no light is added.

**DEVIATION: Medium and Low are not strictly "as they are".** They pay the attribute, the varyings and about 25 ALU on character
pixels, for the matte ramp to be the same at every rung. Auto changing rungs mid-play then does not flip the people
between matte and plastic. If the user wants the rule literal, the matte ramp can be limited to High: one condition in
`LbaMaterial`, with a program per rung prepared by the warm-up.

**Memory:**
- `lbaMat`: 4 B a vertex per look geometry (71 KB for Twinsen).
- Close-up normals: 12 B a vertex per look seen close.

## Review: the people's `?light=new` shader

These are `LbaMaterial`'s 2 lines in `characters.js` and `LS.charShader` in `src/engine/lightspec.js`.

**It is sound:**
- **The hook is checked and fails safe.** It finds the ramp's `outgoingLight` line by regex. If the line is not there,
  it warns and leaves the old light. `?chars168=new` keeps that line's shape: its changes are inside `lbaRamp` and on
  `diffuseColor`.
- **Every combination compiles without errors:** off, `light=new`, `chars168=new`, and both. The keys are `lba-ramp-sun`,
  `-ls`, `-c168` and `-ls-c168`.
- The fragment has `uLsChar` and `lsSun2` with the switch on, and `vLbaMat` / `uLbaGrain` with chars168.
- **The defaults are the identity:** level 1, gains 0. The level scales only the ramp; the emissive hurt flash stays out
  of it.
- `geometryNormal`, `geometryPosition` and `pointLights` are the view-space values three provides. The half-Lambert
  `0.35 + 0.65·N·L` keeps a face turned from the lamp from going black.
- **It is compatible with CHARS-168.** The lamps and the second sun multiply `diffuseColor`, which now carries the grain,
  so lit cloth stays cloth under a lamp. The level multiplies the per-material ramp as it did the old one.

**Three points for the lighting worker** (not changed here: their shader contract):
1. **Wasted work.** The generic second-sun chunk appended to `lights_fragment_begin` also runs inside `LbaMaterial`, and
   its result is thrown away with `totalDiffuse`.
   - The chunk already has a guard, `LS_NO_SUN2`, but `LbaMaterial` does not define it.
   - The fix is one line in its constructor: `if (LS.on) this.defines = { ...this.defines, LS_NO_SUN2: '' }`.
   - The picture does not change.
2. **No cap on the lamps' term.** `diffuseColor.rgb * lsAdd` has no limit, and `getDistanceAttenuation` with decay 2 grows
   as 1/d² (up to ×100).
   - Take an office desk lamp: `#ffcf8c`, 4.2, reach 3.6 m, decay 2, character gain 0.3. A face 0.6 m from it gets a lamp
     term of about 3.5 / 2.2 / 0.9 (linear). On skin that is a red channel of about 2.4 before tone mapping, well over
     the bloom's 0.92 threshold.
   - So Zoé crouched by a desk lamp would flare at High. This is an estimate from the code, not measured.
   - Suggested: a soft knee on `lsAdd`, for example `lsAdd = lsAdd / (1.0 + 0.5 * lsAdd)`, or a floor of about 0.5 m on
     the distance in the attenuation for the people.
3. **The second sun on people is plain Lambert, with no wrap.** It is `saturate(N·L)`, while the materials' term uses
   `lsSun2[1].w`. That is fine outdoors, where the wrap is 0. In the house, with wrap 0.35, people get a harder
   terminator than the room. This is cosmetic: use the same wrap.

## Tests

The user's rule: face-attach once, nothing else.

`SERVE=1 SHOTS=0 QUERY=chars168=new&c168lod=1 node tests/face-attach.mjs`: **PASS**, 5 / 0.
- F1–F5 all pass on 81 looks, 79 of them with a talking mouth, with no errors.
- The open (KNOWN) list is the same as before.
- The run is set up with the switch on and every person built with the close-up geometry (`c168lod=1`).
- Since no position moves, this run shows that the path builds and poses every look without error and keeps the face
  parts seated. It says nothing about how the close-up looks.
- The face-attach test takes `QUERY` now, added to its page's query.
- The switch-off path is shown unchanged by the shader-text identity above, not by a second run.

**The real trigger in a real talk:** `SERVE=1 QUERY=chars168=new node tools/chars168-talk.mjs`. It starts a new game,
goes to the yard and talks to Zoé as a player would, calling what `main.js` calls before each drawn frame. Nothing is
forced.

| Stage | Close-up geometry in use | Twinsen / Zoé, share of the frame's height | Programs |
|---|---|---|---|
| Before the talk | 0 | 0.28 / 0.23 | 94 |
| Every line of the talk | 2 (both of them) | 0.62–0.93 | 94 |
| Just after, while the shot holds | 2 | 0.83 / 0.62 | 94 |
| Walked off | 0 (every person on its own geometry) | 0.21 / 0.20 | 94 |

- The two builds took 21 ms of CPU in all, spread over 2 ms slices.
- The program count does not move with the swap.

**Twinsen's hair, measured.** In the from-behind close-up at High, the lock's core changed by a mean of 0.4 of 255. The
bare scalp beside it, which is skin, changed by about 7.

**Not re-shot:** the sheet's rows for the faces, the residents and Low were taken before the one-material-a-triangle fix.
Their looks had no mixed triangles except Twinsen's skull by the lock, which the re-shot rows (play camera, Twinsen and
Zoé, from behind) cover.

**Development probes** (not suites): the class of every colour of the seven looks above, the shader hooks under the
four switch combinations, the switch-off text identity, and the bloom on/off/Medium pixel comparison.

## Files

| File | Change |
|---|---|
| `src/game/chars168.js` | new: the whole change |
| `src/game/characters.js` | `LbaMaterial`: the ramp text, the hook, the key and `copy`; `polyGeometry`: `lbaMat`; `polyCharacter`: the flag and `register`; `swapHair`/`paintScalp`: the marks |
| `src/main.js` | shared file: 2 lines, the import and `C168.frame(this)` before the render |
| `tests/face-attach.mjs` | shared file: takes `QUERY` |
| `tools/chars168-shots.mjs`, `tools/chars168-sheet.py`, `tools/chars168-talk.mjs` | new tools |

## Limits and next steps

- **No human has looked at this on a real GPU.** The grain's strength and the fuzz edge are tuned on SwiftShader
  pictures. The constants are in `chars168.js` (`FRAG_GRAIN`, `RAMP168`).
- **The material classes come from `LOOKS` colours.**
  - A model whose baked colours drifted from its look falls to cloth. For example, Vesk matched 28 %, the bees about 40 %,
    the Wannies about 62 %.
  - That is safe: cloth is matte. But a skin painted in an odd colour would get cloth's weave at High.
  - A per-model material map from Blender (`cast_poly.py` writing a material index) would make it exact.
- **The sculpted fall-backs, enemies and props on people keep their own materials.** These are the MeshStandard eyes,
  glasses and brass on the sculpts. Every look with a polygon model is covered.
- **The close-up geometry pops in when the threshold is crossed,** usually while the talk shot eases in. The change is
  shading only, so the pop is soft. It was not watched in motion.
- **Before approval:** the user picks from the sheet. Then the switch is dropped: `C168.on` becomes true, and the module
  header stays as the record.
