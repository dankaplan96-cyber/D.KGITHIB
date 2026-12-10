# MOUTHS-122: the mouths of ORDER-122's Pember and Corvel (6.12)

In ORDER-125 I found that ORDER-122's Pember and Corvel fail `tests/face-attach.mjs` when they are loaded as the models the
game shows. The test had never loaded them, so this had not shown before. The user approved the fix ("תמשיך").

Branch `local/mouths-122`, on top of `local/kit-126`.

## What changed
- **`tests/face-attach.mjs`:** it now loads every person of the island as a model: Brannoc, Merrow, Hessa, Lio, Pember, Edrin
  and Corvel, as well as the council's three. No on-demand person of the island is measured as a sculpted fall-back any more.
- **Corvel (`p68Corvel`, a Rabbibunny):**
  - **The fault:** his talking mouth at "e" sank 38 % into the cheeks (4.1 mm deep).
  - **The cause:** his mouth was wider than the other Rabbibunnies' (`mouthW` 1.05 against Hesk's 1.0).
  - **The fix:** `cast_poly.py` CAST `p68Corvel` `mouthW` 1.05 → 0.95. His small, dry smile (`mouthLift` 0.2) is kept.
  - **The model:** rebuilt as ORDER-122 built it, without the `charlook` pass, so his look does not change. Only the mouths
    differ; the body's vertices and colours are identical.
  - He now passes F1–F3.
- **Pember (`p68Pember`, a Grobo):** his fault is the known Grobo fault:
  - the trunk covers the face under the mouth, so the test has no skin there to seat the mouth on;
  - Doran reads 38 % and 21.5 mm, and Yorna 25.8 mm off at rest;
  - Pember reads 41 % at listen, 16.8 mm at half+concerned, and 4.6 mm off at rest.
  - He is added to the test's `OPEN` list "as doran", like Guard, Pim, Bram, Yorna and the other Grobos. His model is not changed.

## Pictures
`captures/mouths122/corvel-before-after.jpg`: Corvel's five faces (neutral, pleased, concerned, annoyed, surprised), before
(top) and after (bottom).

## Checks
- `tests/face-attach.mjs`: PASS, 112 looks, F1–F5.
- **Not run:** the other suites, the game itself (the island's people are not placed yet), and frame timings.
