# CHARS-SOFT: the people less plastic and less triangular, without one more triangle (the user, 29.11)

**APPROVED by the user (29.11) in its gentle form (commit 6fec2823).** The full-strength version below was called
"terrible"; the user then asked for it gentler and approved that:
- AO at 20 %, never below 0.8;
- the normals halfway between the model's own and the twin's (`NRM_MIX` 0.5);
- the ramp near CHARS-168's: a little wrap (0.2), the shade at about 0.22–0.26 of the colour with a touch of cool on cloth
  and fur, the top at 1.26–1.3.

The numbers further down describe the stronger first try, kept for the record.

The user, 29.11:
- "a round of improvements on the characters: less plastic, fewer sharp lines"; "use Blender";
- then: "everything is too sharp, too triangular: softer, more natural";
- then: "won't it make the game too heavy (fps)? They feel too plastic. Stop, research how quality characters are built
  in Blender, then go on".

Built on CHARS-168 (merged the same day). Branch `fix-chars-soft`; nothing merged before the user approves.

## The research, in short (sources in the reply to the user)
- **Light game characters keep their triangle count.** They take their smoothness from a smoothed high-resolution twin,
  whose normals are transferred to the light model (Blender's Data Transfer) or baked into a normal map. The surface
  shades as if round, at no frame-rate cost.
- **Spend triangles only where the outline shows** (a face, the hands), never everywhere.
- **Against the plastic look:**
  - ambient occlusion baked into the vertex colours: the creases' depth that a flat colour lacks;
  - shadows that go cool (the sky's blue), not grey or black (Team Fortress 2's illustrative shading);
  - a light that wraps round the body (half-Lambert), with a little rim.

## What changed (the game's triangles: unchanged)
1. **`tools/blender/charlook.py`, over the 80 models in `assets/poly/`.** For each model:
   - **A rounded twin is built in Blender:**
     - one Catmull-Clark level;
     - solid pieces keep only folds sharper than 100°, so a jaw rounds;
     - thin, flat pieces (an ear's disc, a brim, a button, a belt) keep every edge sharper than 70°;
     - the volume is kept: each original vertex is put back where it was, and the new points move with it.
   - **The model's own normals are taken from the twin** (Data Transfer, the twin's surface at each corner).
   - **The twin's ambient occlusion is baked** (Cycles, 15 cm reach, 64 samples) and read at the model's vertices:
     - it is stored as a factor per place (`aoP` coordinates as in `pos`, `aoV` 0–255): 40 % strength, never below 0.6;
     - thin flat pieces lying on the body (a medallion, the buttons) are left out, since they went grey;
     - small pieces stuck on (a nose, a knuckle) are left out too, since they made a ring round the nose.
   - Positions, colours, weights, bones, eyes and mouths are written back exactly as read. No vertex moves. Twinsen's and
     Zoé's hair is built at runtime and untouched. Files grow about 5 % (the AO table).
2. **`characters.js`.**
   - The AO table is read when a model loads, from the file as loaded, before the looks' model steps.
   - Each vertex found at a listed place is darkened by its factor when the people's colours are built. A vertex not
     found (a lock swapped in, a head rebuilt) stays as it was.
   - No colour in the files changes: the brows' and the hair's colours are keys the code matches.
3. **`chars168.js`: the soft ramp** (skin, cloth and fur; material 0 — hair, brass, the eyes' paint — keeps the old one).
   - The light wraps; the shade is lifted with no corner in the ramp.
   - Skin's shade stays warm; **cloth's and fur's shade goes cool**.
   - The top is lower: matte.
4. **`?charsoft=old`:** the AO and the ramp as CHARS-168 had them. The normals stay the new ones, since they are in the
   files.

## Tried and left out (pictures kept)
- **Rounding the models themselves** (`tools/blender/softshape.py`, Catmull-Clark ×6 triangles). It gave the best
  outline, but:
  - the play camera went from 1.09M to 1.69M triangles (+55 %);
  - the model files went from 66 MB to 373 MB, all fetched at startup.

  It is too heavy for the UHD 630 and the web build.
- **The same, collapsed back to ×2 (Decimate).** The small details broke: a Grobo's eyes became lines, and a chin turned
  rough.
- **Picture:** `captures/chars-soft/rejected-subdivision-x6-x2.jpg`.
- **If an outline is still wanted somewhere:** the heads alone (×6 on about a quarter of a model), or close-ups only, as
  a measured choice.

## Cost (measured: High, 1280×720, GTX 1050)
- **Draw calls, triangles and programs at the play camera:** 257 / 1,090,159 / 97 before and after. At Low: 177 / 465,377.
- **The models:** about 5 % larger.
- **Each person's colours, once, when built:** one Map lookup per vertex.
- **The ramp:** a few ALU on character pixels.

## Pictures (`captures/chars-soft/`)
- `sheet.jpg`: BEFORE | AFTER at High (the play camera, Twinsen and Zoé talking, faces, from behind, residents).
- `compare.jpg`: close-ups.
- `*-after.jpg` / `*-before.jpg`: the frames.
- `game-low-after.jpg`, `talk-tz-low-after.jpg`: Low.

## Keep in mind
- **A model regenerated by its script** (`twinsen_poly.py`, `zoe_poly.py`, `cast_poly.py` …) comes back without the
  twin's normals and the AO. Run `blender -b -P tools/blender/charlook.py -- assets/poly assets/poly <look>` after it.
- **Twinsen's sleeve variants** (`?sleeve=old|hem`) are unchanged deltas. Their replaced triangles keep their own normals;
  the AO applies by place.
- `tools/blender/softnormals.py` (the first step, normals only) is kept as a tool.
- **Evidence:** the real GPU, pictures only. Nobody has played with it yet.
