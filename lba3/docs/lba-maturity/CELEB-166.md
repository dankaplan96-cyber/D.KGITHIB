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

## Pass 2 (17.12)

The first pass's weak points, fixed (all behind `?celeb166=old` as before: the old island has none of this).

| Weak point | Why it was so | Pass 2 |
|---|---|---|
| 1. The figure's front in shade, dark grey-brown | the regions' sun comes from the north-west; the figure faces south and the play camera looks north at it, so its whole front was lit by the sky alone, and the warm sun, sky and grade turned the grey stone brown | Celebration's own sun from the south-south-west (`env.sunDir`, as Citadel has its own), a whiter sun and sky light, a less warm grade; the figure's granite a washed, paler tile with a cool tint. Its lit front now reads light grey stone (no emissive, no glow) |
| 2. From the north the back a column | one closed robe, its tail and arms hidden behind it | a cloak over its back (10.4 m across at the elbows, the original's body 18), in deep folds down to the plinth, its hem rising at the sides; over it a mantle on the shoulders to below the elbows (the shoulders' line and its hem's shadow); the hood above. Solid stone, drawn from outside only (a camera that strays inside sees through it, as through the robe). Fold valleys shaded in the vertices, so the shaded north side still shows them. A collider for the cloak's hem (the plinth's back still walkable to the portal) |
| 3. No red lava channels | the original's numbers give heights, not where its lava is drawn | `lavaChannels` (an island hook after its objects, `S.extra`): runs seeded high on steep faces under the rims, traced down the drawn terrain's fall line to where the face levels, kept off routes (≥ 6.8 m from the nearest), the landing, paved squares, pieces and the original's objects (each
starts on a face too steep to stand on and ends where it levels; no collider). Each a ribbon on the ground: a band of dark cooled rock, the lava in its middle, crusted, its glow low (emissive through its crust map), creeping downhill. 5 runs, 4–5 m each, on the south, west, north-east and east faces |
| 4. The portal stair's treads brown | warm grey paint under the warm light | cool pale grey treads (`#c4cad6`, then two darker into the dark) |

Also: the turf a little ashier (`#c2c8a0`), the rock a little less violet (`#a29ea8`; on screen it still reads
purple-brown). Kept: landing, shuttle and departures board, the festival's people and signs,
the portal and temple doors, the store's door, every story spot (CELEB-165, TEMPLE-613), travel; no new characters.

Tests (short): `tests/module-parse.mjs` PASS; `tests/celeb166.mjs` PASS (new: + the lava runs laid, none within 2 m of a
route, the island's own sun; `?celeb166=old`: no lava, the regions' sun).
Pictures: `captures/celeb-166/*-after2.jpg`, the first pass's five spots, `06-figure-north` and `07-portal-stair`
(RTX 4060, High, 1920×1080, by day, fresh profile).

### Likeness again (scored as `resemblance-zeelich.md` §E; that review: 59)

| Category | Max | §E | Now | Reason |
|---|---:|---:|---:|---|
| Geography/topology | 25 | 22 | 22 | unchanged (the original's ground, the pit paved) |
| Landmarks/relationships | 20 | 10 | 15 | the figure massive, grey, hooded, haloed, its staff in hand, its back the original's width; the temple's way in stays our portal on the plaza (story, saves), the old door's frame round the store's door |
| Architecture/silhouettes | 20 | 8 | 13 | the figure's silhouette (hood, mantle, cloak); the building grey stone with its columned door frame, but still the Esmer body and onion dome, no columns along its walls |
| Palette/materials | 15 | 6 | 10 | grey stone, cooler dark rock, lava runs; the rock still purple-brown and the summit's turf green where the original is bare dark rock |
| Environment | 10 | 5 | 7 | the volcano reads as one; the runs are fewer and shorter than a volcano's channels |
| Inhabited character | 10 | 8 | 8 | the festival and its people |
| **Total** | 100 | **59** | **75** | |

Left: the temple's own door on the building's west flank (our portal stays, by story); the store's interior; the play
camera at the first pass's portal spot (behind the figure, facing north) stands inside the figure (as before this
order: the figure, drawn from outside only, is not seen from there); the rock's hue.

## Underside (17.12)

The cloud saw it in `04-wide-after2.jpg`: from the air the island's foot read as a flat, square slab with a straight cut
and white blobs under it.

**Cause.** EDGES-168 was not skipped. Celebration has had it since the merge. The pass 2 pictures were taken on a branch
without EDGES-168, so they still showed the old pale skirt. With EDGES-168 on, three things still read as built in
Celebration's clear air (Zeelich's other isles sit in haze):
- every face went straight down to one level cut at the clouds, stepping with the 1.7 m grid;
- the low garden terrace (the original's, 0.7 m up, 7 × 24 m) is a flat rectangle. Its outer ring was drawn as turf,
  and its edge lay on the clouds as one straight line;
- the shore puffs are sprites. From the air they read as white blobs pasted under the island.

**Fix** (`celeb166.js` `underside`, small hooks in `zislands.js`). It changes only what is drawn. Walked heights,
colliders, the pad, the figure, the portal and every spot are unchanged.
- The sea points round the land are drawn as broken rock over three rings. Each point gets its own height from a slow
  noise and a fine one, so the rock has spurs and bays. Under a face, the foot is a ragged shelf just above the clouds.
  The next two rings slope on down into them.
- The line where rock meets cloud now wanders off the grid. The rock takes the clouds' colour over its last ~1.5 m,
  using EDGES-168's shader.
- The terrace's outer ring is never drawn above its walked height. About 40 % of the low land's edge points are drawn
  as rock, so the turf edge frays.
- No puffs are drawn round Celebration. The random draws stay the same.
- There is no new texture, no new pass and no extra draw call.
- `?celeb166=old` gives the old island exactly. With `?edges168=old` this is off too, as on every isle.

**Left.** From straight above, the outline still has some sharp, pale rock points where the grid's steps turn. The
terrace keeps its straight, original outline (now with a rock rim). From the landing the play camera does not see the
foot at all; the terrace picture shows it in play.

Tests (short): `tests/module-parse.mjs` PASS; `tests/edges168.mjs` PASS (13: + Celebration's foot drawn, at most
1.45 m over the clouds and under them further out, never over where he may stand; none under `?edges168=old`; walked
heights, pads and spawns the same both ways); `tests/celeb166.mjs` PASS (12: + the foot on; off under `?celeb166=old`).
Pictures: `captures/celeb-166/underside/` before | after (before: the branch as merged, EDGES-168 on), RTX 4060,
High, 1920×1080 each half, by day, fresh profile: `1-wide` (`04-wide-after2`'s view), `2-side-north`, `3-side-west`,
`4-top`, `5-play-landing`, `6-play-terrace`.
