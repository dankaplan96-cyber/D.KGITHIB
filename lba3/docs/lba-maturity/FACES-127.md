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

---

# Second pass (6.12 night): the bees, the Spheros, ORDER-128 and ORDER-129

Branch `local/faces-127b`, on the cloud's `fc18739a6` (`local/population` merged).

**In short:**
- **ORDER-128 is done.** `zbee1_c` and `p68Envoy` have the same two wing bones and weights as the other bees.
- **ORDER-127:** no further model passes without its `OPEN` line. The bees and the Spheros were tried in the model, and the
  results are below. Their lines now say what was measured.
- **ORDER-129:** Corvel passes (MOUTHS-122). Pember still waits for the Grobo choice.
- **No talking mouth changed.** There is no before|after of the five faces in this pass, because no face changed.

## ORDER-128: the wings of `zbee1_c` and `p68Envoy`
- **How:** `python tools/blender/bee_wings.py assets/poly/zbee1_c.json assets/poly/p68Envoy.json`, the same script and the
  same pass as `local/population` used for the four other bees.
- **What it did on each:**
  - it found the same four wing colours: the fore and hind wing and their veins. The envoy's are lilac;
  - it moved 504 vertices to `wingL` / `wingR`, as on `zbee1`;
  - the root is the same, `[0.065, 1.249, -0.186]`.
- **What did not change:** the triangles, the colours, the eyes and the mouth are byte-identical. Only the wing vertices'
  bone and the two new bone names changed.
- **In the game:** `characters.js` already gives every bee the two bones (`race: 'bee'`), so they now beat and buzz like the
  rest (`rig.js`, `POP_WINGS`).
- **Picture:** `captures/faces127/wings-128.jpg`.
  - Top: `zbee1`, `zbee1_c` and `p68Envoy` at rest.
  - Bottom: their wing bones raised; the wings go with them on all three.

## The bees' mouths (ORDER-127.2): tried, and not passing
**The cause.** The bee's talking mouth is two lenses either side of the proboscis's root, on the underside of the head:
- **The slope:** the face there leans about 55° from upright, facing down more than forward.
- **The ledge:** 2 cm above the mouth's middle, the proboscis's root stands 4 cm out.
- **The game keeps a mouth on the face in depth only (z):**
  - `characters.js` `mouthSurf` sets it back to 1.5 mm, and `rig.js` `_mouthShape` keeps each point at its rest depth.
  - On a face this steep, 1.5 mm of depth is less than 1 mm off the skin.
  - When the mouth opens, its top edge rises toward the ledge.

**The tries** (zbee1; built with `cast_poly.py`, `charlook` and the wings, each measured and then taken back):

| Try | Rest (hidden / gap) | Sink (limit +25 %) | Lift (limit +2 mm) |
|---|---|---|---|
| Today | 50 % / 2.9 mm | +13 % | +3.7 mm at wide+pleased |
| Each point laid on the head's facets, 12 % narrower (the order's fix) | 0 % / 1.1 mm | +63 to +69 % | +2.0 to +4.2 mm |
| The same, the mouth's centre 1.2 / 2.5 cm forward | 0 % / 1.1 mm | +44 / +31 % | +2.7 / +14.3 mm |
| The same, lower and shorter (3 tries) | 0 % / 1.1 mm | +63 to +75 % | +3.4 to +6.6 mm |
| Not laid point by point, 12 %, 20 % or 24 % narrower | 38-44 % | +19 to +31 % | +2.0 to +9.7 mm |

**What it shows:**
- Laying the mouth on the facets fixes the rest pose (0 %, 1.1 mm).
- But the open and smiling mouths then dip under the slope by 1 to 3 mm.
- The other tries move the fault from one pose to another. As on a Grobo, the results jump about.

**Tried in the game, locally and not committed:** a finer `mouthSurf` grid (37×31 in place of 13×11), on the guess that the
coarse grid cut behind the round face. It made it worse (`zbee1` +12.6 mm at face:concerned), so the guess was wrong.

**What would fix it** (the cloud's code, and a choice):
- (a) the game keeps a mouth off the face along the face's own direction, not in depth only; or
- (b) the bee's mouth moves up onto the face plate, which stands upright. That is a visible change to every bee's face, so
  it is for the user to choose.

The bee lines stay in `OPEN` with this reason.

## The Spheros: tried, and not passing
- **The try:** the body's front around the mouth weighted to the torso alone (`w_star`), fading out over 6–9 cm. Nothing
  moves at rest, and the hips' share under the mouth was gone.
- **The result:** `sphero1` +38 % at e+concerned, and `sphero2` +31 % at "e". The points that sink now sink into face skin
  that does not move at all.
- **Taken back:** it fixed the cause I had named, but it did not make them pass, and a change that does not pass is clutter.
- **The cause is the same as the bees':** the mouth sits on the lower half of a round face that faces downward, and the game
  keeps it in depth only.
- `sphero1`'s line says so.

## The moles
- **Not rebuilt.** Since MOLE-613, `rig.js` keeps their mouths on the snout's sides. What is left is this test's forward ray,
  as the cloud's line says.
- **A test that measures each half of a two-sided mouth along its own normal** reads them 6.7 mm off at rest. Laying each
  lens on the snout's facets is a model fix, but it cannot be checked until the test measures that way.
- **Proposal:** the test measures each half of a two-sided mouth along its own normal. Then I seat the lenses.

## ORDER-129
- **`p68Corvel`:** passes with no `OPEN` line (MOUTHS-122).
- **`p68Pember`:** a Grobo. He waits for the Grobo choice above (the coat's neckline, where the game seats the mouth, or the
  trunk over it). With any of the three, his line can go.

## Checks (second pass)
- `tests/face-attach.mjs`: PASS, with the new lines.
- **Not run:** `tests/faces.mjs` (no face changed), the other suites, the game, frame timings.

## Files (second pass)
- `assets/poly/zbee1_c.json` and `assets/poly/p68Envoy.json`: the wing bones and weights only.
- `tests/face-attach.mjs`: the `zbee1`, `p68Envoy` and `sphero1` lines.
- `captures/faces127/wings-128.jpg`.
- `tools/blender/cast_poly.py` and `characters.js` are unchanged: every try was taken back.
- Benches outside the repository: `lba3-bench/face127/bee.sh` (it builds a bee as shipped and runs the table) and
  `wings.mjs` (the wing picture).

---

# Third pass (7.12): the Spheros and Ker'aooc (the cloud's "what remains for 127")
- **Ker'aooc:** the old line blamed his beard. That was wrong.
  - He is a Sphero, with no head bone: the beard, the face and the mouth are all on the torso, so nothing moves under the
    mouth.
  - What reads is the Spheros' fault: part of the mouth lies on the blue body, weighted 0.6 hips / 0.4 torso. 31 % at
    e+annoyed, 3.6 mm at o+concerned.
  - His line now says so.
- **The Spheros, both fixes together:** the skin under the mouth on the torso alone, *and* each lip point laid on the facets
  of the face and the body (each built, measured and taken back):

  | Try | sphero1 | sphero2 |
  |---|---|---|
  | Today | rest 13 % / -0.3 mm; +56 % at e+annoyed; +3.9 mm | rest 6 %; +38 %; +3.3 mm |
  | Torso-only weights + laid on the facets, 3 mm | rest 0 % / 2.0 mm; **+56 % at e+annoyed**; +0.1 mm | rest 0 % / 2.0 mm; **+50 % at e**; +0.4 mm |
  | The same, the upper lip 4 mm further out | +44 %; +0.3 mm | +44 %; 0 mm |
  | The same, the upper lip 7 mm further out (shows from the side) | +34 %; +0.7 mm | +38 %; +1.2 mm |

  - **What works:** the rest pose and the lift are fixed.
  - **What does not:** the wide "e" pushes the upper lip into the round face, which does not move.
  - **Why:** the game widens a Sphero's mouth across the whole pair of lips (from the middle of the beak). Their outer ends
    go 2-3 cm out onto a face that curves back, and the game's grid there has 6 cm cells, which it cannot follow.
  - **What would fix it, in the game's code:** widen each lip about its own middle, as MOLE-613 does for the moles. Or
    keep a Sphero's "e" narrower.
- **Not shipped**, since none passes. `cast_poly.py` and the models are unchanged; the two lines say what was measured.
- **Checks:** face-attach PASS (third pass).
- **Not run:** the rest.
