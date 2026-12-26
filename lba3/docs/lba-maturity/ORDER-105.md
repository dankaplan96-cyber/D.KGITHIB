# ORDER-105: Zeelich's floating isles and the Dino-Fly's folded wings

Branch `local/order-105`, from `ccr-c1c2c4b9-dep6ed` at 0ccdf75b (with ORDER-108's load fix cherry-picked so the build loads).
Shots on the GTX 1050 (Chrome, High, 1366 × 768).

## The floating isles (`?isles105=old`: as before)
- **Before:** eight lathes, smooth plates with one tree or one house, sunk to the rim in the cloud sea.
- **Now:** three shapes built in Blender (`tools/blender/islet_poly.py` → `assets/poly/zeelich_isles.json`), shared by the
  eight isles (`src/game/zeelich.js`, `buildIslets`):
  - 0, the mesa: broad and round, with an Esmer house;
  - 1, the long isle: two lobes, a stream across its top that falls off the edge as a waterfall down the strata, three trees;
  - 2, the spire: small and deep, with a hanging point and one tree.
- **What each has:**
  - a rock underside in layered strata: cream, sand and mauve-grey bands, each harder band a ledge over the softer one, tilted;
  - hanging points;
  - a ragged rim;
  - a pale granite top with dry golden grass, as Zeelich's ground.
- **Lifted:** the isles rise 0.62 × their depth, so most of the strata show above the cloud sea.
- **Cost:**
  - **Draws:** still the same batch (one draw for the rock, as before).
  - **Triangles:** 5,022 for the three shapes (8 × 288 before).
  - **Loading:** the model is fetched with the module. If it has not arrived when the island is built, the old lathes are used.
- **Pictures:** `captures/isles-105/before-after.jpg` (left before, right after).

## The Dino-Fly's folded wings (`?df105=old`: as before)
- **The wing bones (DOZE):** solved again with `docs/lba3-visual/evidence/SRC-2/dinofly-fold.py`
  (`--back=0.08,-0.15,-1 --fwd=0.04,0.03,1 --hand=-0.02,-0.12,-1 --slope=0.99,0.12,0 --droop 65 --tuck --spread 2`). The hand
  is no longer swept out: in the model's units, the tip's x goes 524 → 411, the wrist's 448 → 426 and the elbow's 412 → 402.
- **The membrane's back bands:** they were the board hanging off the flank. They are now folded up tight under the bones
  while he dozes (the mem bones scaled to 0.3 toward their fold lines), and grow back to full as the wings open in the
  stretch.
- **Tried and dropped:**
  - Bones pressed fully onto the flank: the panels cut into the body and showed as tan shards.
  - The bands hanging down untucked: flaps under the belly.
- **Pictures:** `captures/dinofly-105/before-after.jpg` (left before, right after). This is a gentle step; it can go further
  if the user wants.
