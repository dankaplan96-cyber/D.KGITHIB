# AWNING-317: fittings where poles and posts meet covers

Asked by: a tester, 2.12 ("the storefront awnings not match the poles"); after AWNING-304, the user, 3.12: "add a small element at the end of the pole that feels intentional", then "make sure this happens for ALL elements of this kind".
Switch: on by default. `?awning317=old` restores every joint below exactly as it was.
Code: `src/game/fittings.js` holds the shared, cached parts: knob (collar, neck, ball), turned capital, bolster block, ring, and rod. Each builder adds them to its own static batch with the post's own material, so there are no new draws, no colliders and no rng draws.

## Status

| Item | Status |
|---|---|
| Code, all sites below | Implemented; `node tests/module-parse.mjs` PASS |
| Every site on the sheet (19 views, 6 regions) | Automated runtime only (SwiftShader): before (`=old`) and after pictures, 3.12, checked by eye on `captures/awning-317/sheet.jpg` |
| Sites not on the sheet (globe sign, Esmer door awning struts, Zeelich street #29 stall, Bù lean-to, other Ballastra stalls) | Source only: the arithmetic below |
| Draws and triangles, `=old` against new | Automated runtime (table below): same calls and meshes in every close-up |
| `tests/camcover.mjs` | PASS, 12 of 12 |
| `tests/place-scan.mjs` (placejudge) | FAIL on 4 Esmer base findings, the same under `=old` (see Tests) |
| `tests/world-sense.mjs` (placejudge, signs) | PASS, 15 of 15 |
| `tools/awning304-walk.mjs` | No start boxed in by any of the 4 poles |

## The Citadel awning corner (the photo's spot)

`town.js` `awningCorner`, inside the AWNING-304 block, and `architecture.js` `noAwningArms`.

**Problem:** the canvas is a quarter round of radius 0.9 from the wall. Its lip is at awningY − 0.676, 0.872 m out, and the scallops hang from −0.62 to −0.77 at 0.87 m. The AWNING-304 pole, at 0.86 m out, ended at −0.62, half inside the cloth. The canvas's two arms (rotation.x +1.1) ran up and out through the cloth, and they are the black sticks in the tester's photo.

**Now:**
- The pole stands 6 cm in front of the lip at 0.93 m out.
- It ends just over the lip in a collar and a 12 cm ball (knob r 0.03, b 0.06). The ball sits 3.7 cm clear of the canvas and 1.3 cm clear of the scallop plane.
- A ring under the scallops (−0.8) takes a 2 cm iron brace that runs back to the wall 0.1 m under the canvas's top. It stays under the cloth the whole way and leaves it below the lip, behind the scallops.
- The arms are no longer drawn when the poles are, so `?awning304=old` keeps them.
- The pole's solid and `W.awningPoles` are unchanged. The solid stays 7 cm behind the drawn pole's axis, which is inside Twinsen's radius.
- Heights follow each house's `awningY` (shop 2.55, south 2.55 by default), so the pole meets the lip on both houses.

**Not changed:** the shop's 11 scallops cover −1.7 to 1.6 m of its 3.4 m canvas, so its +x pole stands just past the last scallop.

## Survey: every pole, post or rod meeting a cover

"Fixed" means the change is under `?awning317=old`. Measurements come from the source geometry.

| Place | File:line | Found | Change |
|---|---|---|---|
| Citadel, south house and shop awnings (4 poles) | town.js:716–760, architecture.js:330 | pole into the cloth; arms through the cloth | Fixed: knob, ring, brace (above) |
| Citadel, Pippa's fruit stall (4 posts) | town.js:602–612 | back posts 3 cm through the canvas, front ones 6 cm short | Fixed: posts to the canvas, wooden bolster set to its 0.3 slope, top 8 mm under it |
| Citadel, Bug St. sign | town.js:472–474 | board's end half inside the post; bare post top | Fixed: board on the post's face (z 0.095); turned knob on the post |
| Citadel, globe sign by the shop | town.js:483 | pole top met the ring's foot end to end | Fixed: an iron cup takes the ring |
| Citadel, old gate banners (2 rods) | island.js:1813–1816 | brass rod ends bare 10 cm past the cloth | Fixed: brass knob on each end |
| Citadel, the well | town.js:495–503 | posts carry the beam; the roof's eaves end at the post tops | No change: reads as built from one close-up |
| Kesh, 3 house door awnings (6 rods) | desert.js:718–731 | rods 4 cm up through the cloth's front edge | Fixed: knob whose collar takes the edge |
| Kesh, plaza market stall (4 posts) | desert.js:752–765 | back posts 10 cm short of the canvas | Fixed: posts to the canvas, capital set to its 0.12 slope |
| Kesh, cool room porch (2 poles) | keshlife.js:255–266 | poles stopped 1 cm under the cloth, plain | Fixed: capital set to the 0.28 slope |
| Desert research post, 3 cabin awnings (6 posts) | desertdress.js:383–393 | posts 3 cm short of the canvas | Fixed: iron capital set to the 0.30 slope |
| Desert camp tarp (4 poles) | desertdress.js:263–274 | poles 3–7 cm up through the corners | Fixed: knob at the tarp's corner height |
| Bù family lean-to on the old pad (2 front posts) | bu70.js:196–207 | posts 4 cm through the roof board | Fixed: posts to the underside, bolster at the 0.2 slope |
| Zeelich plaza stall (4 posts) | zeelich.js:1715–1727 | front posts 13 cm into the canopy; back ones bare under it | Fixed: all to the underside; bolster laid to the tooth's flank and the 0.24 tilt |
| Esmer market stall (`stall()`, Otringal and Zeelich street #29) | props-esmer.js:292–305 | canopy tipped 0.24: back posts 5 cm up through it, front posts 15 cm into it | Fixed: all to the underside, bolster laid to the tooth's flank and the tilt, 6 mm under it |
| Esmer building door awnings (`esmerBuilding`) | props-esmer.js:1400–1405 | two brass struts ran up out of the canvas, 34 cm over it | Fixed: struts from the wall to the canvas's underside, under it; same rng, same draw |
| Esmer banner pole crossbar | props-esmer.js:378–383 | crossbar ends bare | Fixed: brass knob on each end (geometry key changed under the switch) |
| Ballastra arches, 4 stalls | ballastra/archhouses.js:241–250 | 2.3 m posts 23 cm through the back of the sloped cloth and 23 cm short at the front | Fixed: posts to the cloth, bolster at its 0.32 slope |
| Hamalayi observatory door canopy | props-mountain.js:690–696 | two brackets hung down and out, touching neither the canopy nor much of the wall | Fixed: knee braces from the wall up to the underside 0.8 m out |
| Hamalayi woodsheds (lean-to) | props-mountain.js:275–300 | roof slab tipped q: its underside 6–8 cm over the posts and the side wall (a floating roof), and the back wall ran 0.66 m up through it at the outer end | Fixed: back wall's top follows the underside, side wall meets it, posts end in a bolster at the slope, 4 mm under it |
| Hamalayi prayer wheels | props-mountain.js:527–546 | posts, beam, roof (2 cm over the beam) | No change: designed joint |
| Hamalayi hall porch | props-mountain.js:604–612 | pillars with painted capitals and a beam | No change: designed joint |
| Signposts (props.js signPost, props-esmer signpost) | props.js:2482, props-esmer.js:199 | already have turned finials | No change |
| Esmer `pole()` | props-esmer.js:350 | already has a ball top | No change |
| Island door canopies (brass, on the wall) | island.js:1969–1971 | wall-hung, no posts | No change |
| Kiosk awning (props.js kiosk, used only at the spaceport) | props.js:2623 | on the booth, no posts | Not edited: the spaceport is another agent's work |
| Lamps and lamp arms | (lamp owners' files) | not surveyed | Not edited: another agent's work |
| Zeelich covered market (stone piers, slab) | zislands.js:2221–2227 | stone piers under a tipped slab | Not measured |
| Ballastra gardens pergola | ballastra/gardens.js:704 | posts and beams in one compose | Not measured |
| Lighthouse annex lean-to | lighthouse.js:194–220 | its walls follow the roof | No change: designed joint |

**Floating covers (the opposite fault):** the gaps found were Pippa's front posts, the Kesh plaza stall's back posts, the research post awnings, the Ballastra stalls' front posts, the Hamalayi woodsheds' roofs (6–8 cm) and the observatory canopy. All are fixed above. No cover was found with no support at all.

## Cost

Triangles per fitting (6 sides):

| Part | Triangles |
|---|---|
| Knob | 84 |
| Capital | 48 |
| Bolster | 12 |
| Ring | 36 |
| Brace | 12 |

Per Citadel awning corner (knob, ring, brace, open pole) this is about 132 triangles plus the pole. The four corners total about 530. The old pole's caps and the two arms per awning (24 triangles each) are gone.

All of it goes into existing batches with existing materials: the Citadel's `dress` and the stall's group through `mergeStatic`, and each region's `Batch`.

**Measured** (automated runtime, SwiftShader, 3.12; `tools/awning317-shots.mjs` with `FACTS=1`, one frame per view, `renderer.info` reset before it):

| Region (view) | Draws old / new | Frame triangles old / new | Meshes old / new | Scene triangles old / new |
|---|---|---|---|---|
| Citadel (south-close) | 223 / 223 | 643,787 / 644,251 | 1215 / 1215 | 1,883,735 / 1,885,503 (+1768) |
| Citadel (shop-close) | 123 / 123 | 347,266 / 347,730 | 1208 / 1208 | |
| Citadel (pippa-close) | 407 / 407 | 989,082 / 989,630 | 1204 / 1204 | |
| Kesh (kesh-close) | 268 / 268 | 303,254 / 304,022 | 664 / 664 | 723,685 / 725,125 (+1440) |
| Kesh (kstall-close) | 348 / 348 | 424,198 / 425,350 | 667 / 667 | |
| Zeelich (zstall-close) | 464 / 464 | 406,393 / 407,161 | 971 / 971 | 672,884 / 673,316 (+432) |
| Otringal (ostall-close) | 191 / 191 | 861,654 / 864,262 | 546 / 546 | 829,463 / 830,639 (+1176) |
| Ballastra arches (bstall-close) | 126 / 126 | 543,827 / 544,211 | 407 / 407 | 559,632 / 559,824 (+192) |
| Hamalayi (shed-back) | 254 / 254 | 635,911 / 635,335 | 708 / 708 | 737,026 / 736,738 (−288) |

Every close-up has the same draws and meshes. The play-camera views differ by a few draws between runs because people walk (photo-play 296 / 288; south-play, shop-play and kesh-play are equal). The Hamalayi has fewer triangles because the woodshed's back wall is now a trapezoid in place of a box. `=old` was not compared with a run of the base commit.

## Tests (3.12, one at a time, load under 9)

- `node tests/module-parse.mjs`: PASS.
- `SERVE=1 node tests/camcover.mjs`: PASS, 12 of 12 (Zeelich by Oku's stall, Desert by the trader's stall, the 16 Citadel spots).
- `SERVE=1 node tests/place-scan.mjs`: FAIL, 1 check of 3. 301 findings, 297 on the LEFT list. The 4 others are `custom` pieces 7 cm under the floor in esmerbase, esmerdorm, esmerlobby and esmerhangar. They fail the same way with `?awning317=old` (ONLY= those rooms), and esmer202.js and its imports are outside this diff. The base commit was not run, so this is not a base comparison.
- `SERVE=1 node tests/world-sense.mjs`: PASS, 15 of 15. Every sign from ankle to head is blocked by a collider (0 open), including the Bug St. board moved onto its post's face.
- `SERVE=1 node tools/awning304-walk.mjs`: every pole has 97–127 starts and none is boxed in. The "hurt" starts are on roofs, as the tool expects.

## Not verified

- No play by hand; nothing was seen on a GPU.
- No run of the base commit: `=old` is taken as the old look.
- The sites not on the sheet (listed in Status).
- The Zeelich covered market and the Ballastra gardens pergola were not measured.
