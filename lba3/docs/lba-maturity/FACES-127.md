# ORDER-127 and ORDER-129: the known face faults (6.12, a first pass)

Branch `local/faces-127`, on top of `local/mouths-122` (MOUTHS-122: Corvel's mouth, and face-attach loading all of
Principal Island's people as models).

**In short:**
- **Out of `OPEN`:** seven models already pass face-attach on their own. Their lines were out of date (their faults
  were fixed by earlier passes), and are now taken out of `OPEN`.
- **Corvel (ORDER-129):** fixed in MOUTHS-122.
- **Every other model was measured.** For most of them the fault does not come from the model alone. It comes from where
  the game seats or moves the mouth (`characters.js`, `rig.js`, the cloud's code), together with the body's shape around
  it. In each case below is the cause, what I tried and with what result, and what would fix it. Those models stay in
  `OPEN` with the measured reason, as the order allows.
- **No model file is changed in this pass.**
- **The bees** wait for `local/population` (see below).

## Out of `OPEN`: they pass on their own
| Model | Its old line | Today |
|---|---|---|
| `worker` | "an eye lifts 2.4 mm as the lids narrow" | eye: 5 % at surprised, 0.0 mm; mouth: 0 %, 0.5 mm |
| `nara_c`, `oku`, `oku_b`, `clerk_b`, `keeper_b` | "an Esmer's mouth on a collar's skin: half of it in the skin" | 0 % more and 0.0 mm in every pose (the CHARS-276 neck pass); no F5 line either |
| `farmerC` | "the mouth under the trunk reaches past the chin" | at most 25 % (the limit) and 2.0 mm, at the limit, not over it |

## Corvel and Pember (ORDER-129)
- **`p68Corvel`:** fixed in MOUTHS-122.
  - **The fault:** his mouth was wider than any other Rabbibunny's, and its corners sank into his cheeks at "e".
  - **The fix:** `mouthW` 1.05 → 0.95. Picture: `captures/mouths122/corvel-before-after.jpg`.
  - He passes with no `OPEN` line.
- **`p68Pember`:** **not fixed.** He is a Grobo, with the Grobos' cause below. His line says so.

## What stays, and why
### The Grobos: `doran`, `guard`, `vguardG`, `pim`, `bram`, `councilC`, `yorna`, `hesk_g`, `desertTrader`, `blTrader`, `farmerC_b`, `p68Pember`

**The cause.** Since P175 d, the game moves every Grobo's talking mouth to 5 cm under the trunk's root (`characters.js`
`trunkMouth`), whatever the model says. A Grobo's head is sunk into its coat, and at that height the face under the trunk
is the coat's top:
- **At rest:** the mouth's outer ends lie on the coat (torso), and its middle stands up to 4 cm off the head's facets. It
  touches at one corner only (0.8 mm).
- **When the head nods, tilts or listens:** the mouth moves with the head and the coat does not, so the mouth leaves the
  coat (Doran 21.5 mm at concerned) or sinks into it (38 %).
- **On screen:** at rest the mouth is a red line drawn on the blue coat under the trunk. When he nods it goes into the
  coat (`captures/faces127/doran-mouth-on-coat.jpg`: front, three-quarter, and three-quarter concerned).

**What I tried on Doran** (each built, measured and taken back):

| Try | Sink (limit 25 %) | Lift (limit 2 mm) |
|---|---|---|
| Today | 38 % | 21.5 mm |
| The coat's top front, under the face, goes with the head (weights; nothing moves at rest) | 22 % | 6.0 mm |
| The same, over a larger part of the coat | 38 % | 5.3 mm |
| The mouth laid on the skin as drawn, each point at its own place, in the model | 31 % | 5.0 mm |
| Seated 2.5 cm higher (the most F4 allows), a temporary local test of `TRUNK_MOUTH` only (not committed) | 25 % | 12 mm; most Grobos still fail, Bram 63 % |
| desertTrader (2.1 mm today), a gentler smile (`mouthLift` 1.2 → 1.0) | | 11.9 mm |

On a Grobo, a small change to the mouth throws the contact around unpredictably: the fault is in the structure, not in a
number.

**What would fix it:** a choice for the user and the cloud. Each option changes something that shows:
1. **Lower the coat's neckline under the trunk**, so the head's own skin is under the mouth. The coat stands up to
   13 cm in front of the head there, so this is a visible scoop in the coat.
2. **Change where the game seats the mouth**, for example beside the trunk's root on the muzzle. This means relaxing F4 /
   P175 d (a tester asked for the mouth under the trunk).
3. **Leave the trunk to cover the mouth**, as the Grobos' faces already do (`TRUNK_FACE`: their feelings are in the brows
   and the lids).

### The moles: `zmole1`, `zmole1_b`, `zmole1_c`, `zmole1_h`, `zmole2`, `zmole2_b`, `zmole2_h`
- **The cause:** a mole's mouth is two lines along the sides of its snout, facing out. For "e" and "wide", `rig.js` widens
  every mouth along x (`scale.x`), and that pushes both lines out, off the snout's sides (51 mm).
- **The fix:** in the rig. A mouth that faces sideways should widen along its own length (z), not across. That is the
  cloud's code. The model's mouth is as it should be.

### The wizards: `bersimon`, `magus`, `keraooc`
- **Bersimon and Magus:** frowning with an "o", the mouth's corners go under the beard (50 %). No point is in the air
  (lift 0), and the order allows the beard to cover the corners. Only the test counts it as sinking.
  - **Proposal:** the test should count a beard in front of the corners as cover, as it counts a trunk or a visor
    1.5 cm in front.
- **Ker'aooc:** 3.6 mm at o+concerned. His long beard is weighted from the head into the torso and moves under the mouth
  when he nods.

### The Spheros: `sphero1`, `sphero2`
- **The cause:** the mouth lies on the round body, and its lower half is on skin shared by the hips and the torso
  (0.6 / 0.4), which moves under it. sphero1 reads 44 % at e+annoyed; sphero2 31 % at "e" and 3.5 mm when relieved.
- **What might fix it:** the skin under the mouth weighted to the torso alone. I did not try it in this pass.

### The bees: `zbee1`, `zbee1_b`, `zbee1_c`, `zbee2`, `zbee2_b`, `p68Envoy`
- **Not started:** `local/population`, which the cloud has not merged, rebuilds the same four bee files (the wings).
  Rebuilding them here would conflict with it.
- **Plan:** they go with ORDER-128, once the cloud says `local/population` is merged.

## A finding for the cloud: rebuilding a shipped model
Six of these models do not rebuild byte-identical from today's `cast_poly.py`, even with `charlook`: `bersimon`, `magus`,
`keraooc`, `guard`, `vguardG` and `zmole1`. Their bodies came from older passes. Their mouths are identical, though. So
a mouth fix for them must be built and then put into the shipped file (the `mouths` entry only), not shipped as a
rebuild, or their look would change.
- These rebuild identical: `doran`, `pim`, `bram`, `councilC`, `yorna`, `hesk_g`, `desertTrader`, `farmerC_b`.
- `sphero1`, `sphero2` and `zmole2` rebuild identical with `charlook`.

## Checks
- `tests/face-attach.mjs`: PASS, 112 looks, F1–F5, with the shorter `OPEN` list.
- `tests/faces.mjs`: PASS.
- **Not run:** the other suites, the game, frame timings.

## Files
- `tests/face-attach.mjs`:
  - `OPEN` without the seven lines;
  - each remaining line says what was measured and why it stays.
- `captures/faces127/doran-mouth-on-coat.jpg`.
- `tools/blender/cast_poly.py` and the models are unchanged.
- The diagnostic is outside the repository: `lba3-bench/face127/diag.mjs`. For a look and a list of poses, it prints which
  skin (bone, colour) is under each point of the mouth.
