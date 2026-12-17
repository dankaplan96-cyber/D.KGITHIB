# CELEB-166: Celebration Island closer to the original (17.12)

The owner, 17.12: "work on Celebration Island so it is similar to the original". An LBA2 place, so the layout rule
holds (about 80 % of the original's layout, twelve-years changes as details on top). `?celeb166=old`: the island as
it was before this order.

## The reference (what the repo already knows; no LBA2 data on this desktop)

- `assets/lba2/islands/celebration.json`: the original's numbers (CELEBRAT's height grid, 33 × 33 cells of 1.71 m;
  its 24 objects as boxes; `risen`: CELEBRA2's 14 objects of the figure's later state). Our ground and objects are
  already these numbers (WORLD_SIMILARITY 92.1 on ground and doors).
- `docs/lba-maturity/resemblance-zeelich.md` §E (scored with LBA2's iso and top views): Celebration **59/100**. Gaps:
  the figure ("a slim brown tower", critical); the temple building at (−9, 4) an Esmer box, LBA2's is grey stone with
  columns, its door on the west flank; LBA2's dark rock with red lava channels, ours brown rock and green turf.
- `docs/TWELVE_YEARS.md`: the pit filled and paved round the figure's feet, the festival held there.
- What the numbers say of the figure (CELEBRA2, heights over our plaza at 9.5 m): body 8.7 × 11.2 m, 20.8 m tall;
  a back 10.4 m wide behind it on the north; the head 5 m, 20.8–25.4 m up; a ring 23.4–28.3 m up beside the head
  (the halo); a staff 11.3 m tall at (−2.2, 5.0), gripped at its top by a hand (11.3–14.1 m up) on the figure's west
  side, an ornament reaching 3 m further west. So the figure faces south, its right hand on the staff.
- Captures: `captures/pic-165/` (branch `local/pic-165`), today's island on the RTX.

## Likeness table (before this order)

| Original feature | Ours (before) | Gap |
|---|---|---|
| Ground: summit plateau 9.5–10 m, rims to 12 m, the west ramp, the low garden terrace at 0.7 m, the south and east ledges | the same numbers | none (keep) |
| The great figure: massive (≈ 9 × 11 m at the foot, 28 m with its halo), rough grey stone, hooded, a gold halo, its right hand on a staff, facing south | a slim brown brick tower (Ø 6.6 m) with a band, a stub of arms and two blue eyes; the staff a separate lamp post with a blue ball, not held | **critical**: silhouette, scale, material, hand and staff, halo |
| The figure's place: the plaza's middle (2–3, 1–3) | (2.2, 0.6) | none |
| The temple building at (−8.5, 4): grey stone with columns, its door on the west flank in a tall frame (body 1, 2.7 × 7 m) | the lantern makers' store, a pink Esmer house with a red onion dome; the frame drawn as a beige obelisk before its door | large: material, columns, the door's frame |
| The temple's way in | ours: the portal on the plaza's north edge (2.2, −9.2), down to `celtemple` | kept (story, saves, TEMPLE-613); its stair a flat black slab: unfinished |
| Rock: dark volcanic rock, red lava channels | reddish-brown rock, bright lime turf | medium: a volcano island that does not read as one |
| Trees on the summit's rim and the low terrace (bodies 3, 4, 13) | cypresses and a bush at the same places | none |
| The plaza: open round the figure | paved, the festival's masts, garlands, stalls, the shuttle's pad (ours) | twelve years (keep) |

Twelve years on (ours, kept and added to): the figure still stands, weathered (moss in its folds, a crack in the robe
stapled with brass, the halo's gold dulled and one break bound), the festival's band round its knees holding the
garlands; the old temple building is the lantern makers' store, the tall frame of the temple's door round the store's
door, its relief worn.

## What changed

All of it behind `?celeb166=old` (the island exactly as it was). Our own art; no original asset used or committed.

| Feature | Before | After (CELEB-166) |
|---|---|---|
| The great figure | slim brown brick tower, two blue eyes | `celeb166.js`: a hooded robed figure of rough grey granite, 28 m with its halo, after the original's numbers (robe 8.6 × 8.9 m at the foot, head 23.5 m up, halo ring behind the head); facing south; its right hand on the staff at the original's staff place (−2.17, 4.99), its left hand across its chest holding a paper lantern; a pale stone plinth (r 4.65) where the old pit was. Twelve years: moss low in the folds, a crack up the robe stapled with brass, the halo's gold dulled and bound in bronze at two breaks, the festival's band round its knees holding the garlands |
| The staff | a lamp post with a blue ball | the figure's staff: a stone pole on a pale foot, a gold collar under the hand, a gold crescent holding the blue orb |
| The temple building | pink Esmer store, red onion dome, a beige obelisk before its west door | grey dressed stone, a lead-grey dome; the obelisk is now the old temple door's frame round the store's door: two columns on bases (one bound in bronze where it split), a lintel, a crest with the figure's ring and two horns. Still the lantern makers' store (same door, same id) |
| Ground and light | reddish rock, bright lime turf, a red bounce light | a cooler, darker volcanic rock, an ashier turf; the ground's bounce less red, so the stone reads grey |
| The portal | a flat black slab between the pillars | the portal on a dais two steps up from the plaza, its stairwell open: three worn steps going down into the dark (same door, same exit) |

Kept: the landing and the shuttle with its departures board, the festival square's people, masts and signs, the portal's
place, doors and exit, every story spot (CELEB-165's Baldino pointer, TEMPLE-613), the trees and the terrace, travel.

Tests (short): `tests/module-parse.mjs` PASS; `tests/celeb166.mjs` (new and `?celeb166=old`: the island loads, landing →
square → portal walked, down into the temple and back, two festival people talked to, the store's door reached) PASS.
Pictures: `captures/celeb-166/` (before|after from pic-165's spots: landing, festival square, summit portal, wide, the
figure from the south), RTX 4060, High, 1920×1080, by day.

Left: the original's red lava channels (not drawn: no clean way on this terrain yet); the figure's back still reads as a
column from the north; the store's interior is unchanged.
