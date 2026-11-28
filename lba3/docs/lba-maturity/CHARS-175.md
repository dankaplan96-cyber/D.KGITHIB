# CHARS-175: the character pass (P175, P176, P177, P183; keep P174, P184)

Status: **PAUSED (WIP)** by the coordinator before any change to the game. Branch `chars175`, based on
`e6b4fb56` (ccr-c1c2c4b9-dep6ed, P179/P184). No game file has been changed yet, and no browser test has been run.

## What has been done (read-only inventory)

- **The pipeline works without Blender.** `PYTHONPATH=tools/blender/nobpy python3 tools/blender/cast_poly.py
  art/characters/skeletons.json <out> <names>` rebuilds the shipped models. It takes about 0.3 s a model. Checked on
  pippa, doran, gilbert, zmole1 and nara: zmole1 and nara are byte-identical, pippa and gilbert match to rounding, and
  doran differs by at most 1.2 cm in 72 coordinates. The script also writes `index.json` into its output folder, so it
  must never write straight into `assets/poly/`.
- **Where the proportions come from.** The skeleton comes from `design(L)` in `src/game/characters.js`, driven by
  `headS`, `legLen`, `torsoLen`, `neck`, `shoulders`, `armLen`, `legX`, `slim` and `stoop`. `tools/dump-skeletons.mjs`
  dumps it to `art/characters/skeletons.json`. `cast_poly.py build()` lays the mesh on that skeleton: body widths are
  constants times `wide` (race, slim, kid, teen), and limbs are `0.06`/`0.066` times `slim` and `limb`.
  `root.scale` is `height`, so height alone needs no rebuild. A change to the head or the body does need a dump and a
  rebuild, because the mesh is bound to the runtime skeleton.
- **The baseline**, from `lookdev.html` with the front camera. Twinsen's `rig.height` is 2.164 (head 1.4). Zoé's is
  1.987 (head 1.15). Every other Quetch adult has a 1.95 skeleton at heads of 0.95–1.0, scaled 0.90–1.00, so the women
  stand 1.75 m and the men 1.89–1.95 m. Their heads are about 70 % of Twinsen's, with narrow shoulders and thin limbs:
  the tester's note holds. Triangles: twinsen 6032, zoe 10338, gilbert 4288, worker 3176, farmerA 3236,
  lharWoman 2854, nell 3690, tarra 2980, dallan 3764, archivist 3086, arthur 4426, tim 3036.
- **How races map** (`docs/lba-maturity/LBA2-NPCS.md` §3):
  - Franco = `esmer`.
  - Wannie = `mole` (zmole1/2, _b).
  - Sup = `tri`. Do not change.
  - Mosquibee = `bee`. Do not change.
  - Sphero = `sphero`. Do not change.
  - Elf = `elf` (joe, keraooc).
- **Do-not-touch list:**
  - Twinsen and Zoé.
  - The guards: `guard`, `vguard`, `vguardG`.
  - `sphero1` and `sphero2`, the bees and the `tri` people.
  - The Rabbibunny scientist in the desert (P184). Check which look she is before changing any bunny.
  - fixes28's `trunkMouth` and `mouthSurf` in `polyCharacter`/`polyGeometry`, and its `build_vesk` edits. They place
    the mouth at runtime from the model's own triangles, so rebuilt Grobos are handled without touching them.
- **Wannie placement.** Moles are placed in:
  - `islandlife.js`
  - `story/zeelife.js`, `story/liftbelow.js`, `story/depth.js`, `story/chapter2.js`, `story/ferry.js`,
    `story/hostel.js`, `story/yearslate.js`
  - `ihomes.js`

  A hooded outdoor variant needs a new look, assigned in those files. They are outside this worker's files, so this
  needs the coordinator's allocation.

## The plan (next steps when resumed)

1. **The switch, in `characters.js`.** Add `?chars175=new` (all rows) or a comma list of rows: `quetch`, `bunny`,
   `grobo`, `joe`, `arthur=a|b|c`, `wannie`, `franco`, `citadel`, `keraooc`. It merges each row's look overrides into
   `LOOKS` and loads that row's models from `assets/poly175/<name>.json` (fetched only when on). Add it in
   `preloadCharacters` only. Without the switch, nothing changes.
2. **Two new look parameters**, in both `design()` and `cast_poly.py build()`: `bulk` (body width, multiplying `wide`
   and `legX`) and `limbS` (limb thickness). Both default to 1, so every shipped model rebuilds identically.
3. **Candidate numbers**, to be tuned on lookdev pictures:
   - Quetch adults: head 0.95–1.0 → about 1.2, bulk about 1.12, limbs about 1.15, slightly wider shoulders, women
     0.90 → 0.95 and men to about 1.0.
   - Bunnies: head ×1.3, bulk about 1.2, height 0.86–0.92 → about 0.97. The wizards stay taller than Twinsen.
   - Grobos (not guards, not Baldino): height 1.04 → about 1.12, plus a rounder face, a shapelier trunk and a smaller
     belly flare.
   - Joe: 0.74 → about 0.66.
   - Wannies: 0.95/0.74 → about 1.06/0.9, skin orange-brown, plus a hooded variant.
   - Francos: orange skin, big long eyes (`build_esmer`).
   - Ker'aooc: `race: 'sphero'` with a blue robe, a tall blue hat with a white pompom and a long white beard (in
     `build_sphero`).
   - Arthur: three options as `arthur_a`, `arthur_b` and `arthur_c`.
   - Citadel's bunnies: shirts, trousers, aprons and jackets in bright colours.
4. **`tools/chars175-build.mjs`.** Dump the skeletons with the switch on (into `art/characters/skeletons175.json`),
   then run `cast_poly.py` into `assets/poly175/`.
5. **`tools/chars175-sheet.mjs` and `.py`.** Before/after pictures from `lookdev.html`: the game camera
   (`cam=game`), a talk close-up (`focus=head`) and Twinsen beside each, one row per change, labelled "automated
   runtime only (SwiftShader)". The output is `captures/chars-175/sheet.png`.
6. **Tests.** Under the coordinator's new rule: one targeted suite, once.
7. **This document.** Per row: the numbers, the triangles before and after, and the test.
