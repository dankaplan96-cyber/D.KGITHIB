# ORDER-103: species proportions (P175, P183)

Branch `local/order-103`, from `ccr-c1c2c4b9-dep6ed` at 0ccdf75b (with ORDER-108's load fix cherry-picked so the build loads).
`?species103=old`: as before.

## Where it started
CHARS-175 had already taken the tester's notes. The adult Quetches have a head 30 % bigger, fuller bodies and Twinsen's
height. The Rabbibunnies have LBA2's big round heads and full bodies. The Grobos are on longer legs, 7 % taller.

A lineup beside Twinsen and Zoé (`lba3-bench/chars/lineup103.mjs`, the shipped models on a plain floor) still showed:
- **The Rabbibunnies narrow:** about 0.8 across against Twinsen's 1.03, their shoulders at his.
- **The Grobos only Twinsen's height:** 2.1–2.3 against his 2.1. In LBA2 they stand clearly over him.
- **The adult Quetches:** read as his build now, so they are left as they are.

## The change: a gentle step, by scale
Same models, rigs and animations. `girth` scales a look across (x, z) on top of its height, in `finishRig`.

| Who | Height | Across |
|---|---|---|
| Rabbibunnies (Citadel's, the Lhar, Ilka, Hesk) | × 1.06 | × 1.10 |
| The wizards (Bersimon, Magus) | as they were (already taller) | × 1.05 |
| The Lhar elder (stooped) | as he was | × 1.10 |
| Grobos (Doran, Bram, Yorna, the council, farmers, traders), the guards, Baldino | × 1.10 | × 1.04 |

**Measured** (bounding box, game units): Doran 2.31 → 2.54 (Twinsen 2.10); Mira 2.37 → 2.51, 0.77 → 0.90 across.
**Pictures:** `captures/species-103/before-after.jpg`. Rows 1–2: the Rabbibunnies, before and after. Rows 3–4: the Grobos.

## Not done here
The order also asks for better-shaped Grobo heads, trunks and hands. That is a model change and would need a rebuild in
Blender; it is left for the user's word on this step first. The cloud's CHARS-276 is on the faces now.
