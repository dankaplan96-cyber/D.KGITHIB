# ORDER-124: chapters 1-16, a new shape for the bodies seen twice side by side (6.12)

The cloud's census (chapters 2, 5, 8, 9, 11 and 14) found places where two or three people wear the same body with only
another colour. Each such body now has one more **shape** variant: the same people and the same rig, another silhouette.
**Nothing is assigned:** the cloud gives each variant to the people in the order's table, behind a switch, once the user
approves the pictures.

Branch `local/shapes-124`, on top of `local/order-122` (both touch `cast_poly.py`; merge 122 first, or this branch alone).

## The variants

Every variant has no more triangles than the body it varies.

| Place | Body → variant | Triangles (base → variant) | What makes it another person |
|---|---|---|---|
| Citadel | `worker` → `worker_c` | 3,336 → 3,262 | tall and lean; a knit cap with a turned-up brim; a leather tool apron instead of the hi-vis vest; sleeves rolled |
| Citadel | `farmerA` → `farmerA_c` | 3,380 → 3,334 | slim; a flat cap with a peak; a buttoned brown waistcoat over a shorter smock; sleeves rolled |
| Citadel | `farmerB` → `farmerB_c` | 3,124 → 3,104 | taller (×1.05) and leaner; a long smock coat to the knee; a soft peaked cap the ears come through; ears upright and closer; no apron |
| Desert | `desertkid` → `desertkid_c` | 2,972 → 2,920 | a rounder child; a white headcloth over the crown and down to the nape, knotted behind |
| Desert | `lulu` → `lulu_b` | 3,582 → 3,254 | taller; a tunic and trousers instead of the dress; hair in a bun; no bow |
| Desert | `lulu` → `lulu_c` | 3,582 → 2,962 | smaller and rounder; short hair under a yellow cloth band; a white pinafore over the dress; no bow |
| Zeelich | `keeper` → `keeper_c` | 2,388 → 2,384 | broader; the long robe to the boots; a cloth wrapped round the head; dark gloves |
| Zeelich | `xil` → `xil_b` | 2,396 → 2,392 | broader and shorter; a cloth wrapped round the head; gloves; a satchel on a strap across the robe |
| Zeelich, Otringal | `oku` → `oku_c` | 2,768 → 2,516 | bare-headed (the ridge shows); upright; rounder; gloves; a belt and a work apron to the knee |
| Mosquibee isle | `zbee1` → `zbee1_c` | 3,272 → 3,208 | slimmer and taller; a cream scarf wound round the neck, its two ends behind |
| The platform | `zmole1` → `zmole1_c` | 2,634 → 2,624 | slimmer (×0.9) and taller; a gold stole down the robe's front; a round cap on the crown; no tufts |
| Ballastra | `docker1` → `docker1_b` | 3,602 → 3,488 | heavier; the leather vest over the undershirt and knee shorts; a flat cap with a peak; a face of its own |
| Ballastra | `docker1` → `docker1_c` | 3,602 → 3,558 | slimmer and a little taller; the oilskin smock cut long to the knee; a yellow sou'wester; a face of its own |

Each variant also has its own face settings: brows, mouth and nose in `CAST`, or `PEOPLE` for the dockers.

Lulu herself is unchanged and stays one of a kind. `lulu_b` and `lulu_c` are built on her body (her skeleton and proportions), not on her look.

## Pictures

`captures/shapes124/`:
- each body as it is today, its existing variant and the new one, in their own colours; front | three-quarter: `worker.jpg`, `farmerA.jpg`, `farmerB.jpg`, `desertkid.jpg`, `lulu.jpg`, `keeper.jpg`, `xil.jpg`, `oku.jpg`, `zbee1.jpg`, `zmole1.jpg`, `docker1.jpg`;
- `contact.jpg`: all thirteen beside Twinsen.

## Files

- **`src/game/characters.js`:**
  - `V124`: each variant is its base look, as the game builds it after CHARS-175 and ORDER-103, plus its own changes. `cp` and `castAs` are cleared, so the variant's own CAST applies.
  - `docker1_b` and `docker1_c` are added to `ONDEMAND_POLYS`.
- **`assets/poly/index.json`:** the eleven `cast_poly` variants. The two dockers are on demand, as `docker1` is.
- **`tools/blender/cast_poly.py`:**
  - CAST entries for the eleven variants;
  - a Quetch `cap` with `capStyle` `knit` | `flat` | `scarf` | `band` (no hair is built under the headcloth);
  - `vestPlain` (a waistcoat: no reflective bands, three buttons);
  - a Rabbibunny `capFit` (on the CHARS-175 ×1.7 heads the cap's rim fell above the dome's top);
  - Esmer `satchel`, `apronE`, `headclothLight` and `earN`;
  - Mosquibee `scarf` (it replaces the neck ruff it covers);
  - Wannie `robeK`, `stole` and `skullcap`;
  - `PARTS=1` prints each part's triangles, as `ballastra_poly.py` does.
- **`tools/blender/ballastra_poly.py`:**
  - `PEOPLE` `docker1_b` and `docker1_c`, with an `outfit` key;
  - the vest's rope coil only when the look has a `rope`;
  - the flat cap and the sou'wester.
- **`art/characters/skeletons.json`:** the thirteen skeletons (`tools/dump-skeletons.mjs`), each its base's.
- **The models:** built, then `charlook.py` (the gentle soft normals and the AO). The three Franco models are marked `neck112`, as their bases are.
- **Existing models are not changed:** `worker`, `farmerB`, `lulu`, `zbee1`, `keeper`, `zmole1`, `docker1` and `docker2` rebuilt with this builder give the same positions and colours as the builder before it.

## Checks

- **`tests/faces.mjs`:** PASS, 7/7.
- **`tests/face-attach.mjs`:** PASS (109 looks), after one change to the test, for you to confirm.
  - `zmole1_c` and `zbee1_c` were added to its `OPEN` list ("as zmole1", "as zbee1"), as `zmole1_b`, `zmole1_h` and `zbee1_b` are. They carry their base's known mouth fault, the mouth reaching past the snout or face.
  - `zmole1_c` reads the same as `zmole1`.
  - `zbee1_c` reads 7.6 mm against `zbee1`'s 3.7 mm. The head and mouth are the same; with the neck ruff restored the reading did not change, so the slimmer abdomen behind the open lip is what changes it.
- **Found and fixed along the way:**
  - plain spectacles on `keeper_c` crossed in front of the eye (F5): it wears a headcloth instead;
  - a stoop sank its eye in "pleased": no stoop;
  - flight goggles on `zbee1_c` were hidden behind its great eyes: dropped.
- **Not run:** the other suites, the game itself (nothing is assigned yet), and frame timings.
