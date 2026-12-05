# STRIPES-314: striped flicker in Twinsen's house

**The report (the user, 3.12, Balanced, real GPU):** "again flickering, probably things on top of each other". A phone
photo shows regular stripes on wood and cloth (a rail, an armchair, a bookcase's side). The rug and the floor tiles
look clean in the photo.

**In short.** The game had one real case of "things on top of each other" in this room, and it is fixed. It is the
window's light pool lying in the rug's plane. That z-fight is small, though, and it sits on the rug, which the photo
shows clean. So this fix is **not shown to be what the user saw**. The stripes in the photo are most likely the wood
grain, which runs across the rail and the armchair's arm (INFERRED), plus the phone's moiré against the screen's pixel
grid (MEASURED in the photo). Neither is changed here: changing the wood would change the look.

Evidence is **automated runtime only (SwiftShader)**: headless Chromium, 1280×720, Balanced unless named, a new game
in chapter "project", Twinsen by the reading corner, the play camera narrowed to the photo's framing. Not the user's GPU.

Sheet: `captures/stripes-314/sheet.jpg`.

## The room (MEASURED)

Twinsen's house, the parents' wing, the reading corner (`src/game/interiors.js` `buildHouseWings`): two bookcases,
the green armchair, the round side table, the rail of the low partition and the 2.4 × 2.0 m rug. Every piece in the
photo is there, in the same arrangement.

## What the photo's stripes are

| Stripe | Period | What it is | Status |
|---|---|---|---|
| Fine, on every in-focus surface (cushion, arm, rug) | 5.0 photo px | The panel's pixel grid beating with the phone's sensor (moiré) | MEASURED (same period everywhere, whatever the material) |
| Along the rail and the arm | 61–67 photo px, about 12–13 screen px | The wood texture's grain (`props.js` `TEX.wood`). Its UVs come from the piece's local position by face (`Kit` `mergeEntries`), so on a board that is long in x the grain runs across the board, not along it: a row of regular bars. The render's grain period across the rail is 13.1 px | INFERRED (period match only) |

## The causes tested (A/B, Balanced)

| Suspect | Test | Result |
|---|---|---|
| Shadow acne | Sun shadow on / off and a 6× bias, set after the frame's update (the light model resets the shadow's strength every step: an earlier off switch set before it did nothing, so its numbers are dropped), the reading corner close up | Balanced (2048, PCF soft) and Medium (1024, PCF): the shadow changes 23 % of pixels (floor shading, contact shadows), the bias 5–6 % (contact shadows under furniture). The bars on the rail and the arms are the same with the shadow off (sheet, 4th row): **not acne**. High (4096): the sun's shadow does not show in this room (off changes 0.02 %), so no acne from it. Low: no shadow map |
| Coplanar z-fighting, geometry | `tests/overlap-sweep.mjs`, `ONLY=house` then `ONLY=house,projoffice` on the final code (category b) | 0 coplanar findings, PASS. The sweep has no per-category switch (all seven categories ran) and does not see the light pools |
| Coplanar z-fighting, drawn | `tests/interior-flicker.mjs` on the four rooms with authored light pools | **Found**: in the house, the north-west window's pool on the reading corner's rug (0.435 + 0.119 + 0.118 m², "9 of 772 px changed" between two frames); in the project office, 4 clusters (pools on the hologram's rug, pools on pools). Esmer's base and hangar: none |
| The same, at the render | Camera moved 2 cm along its axis (depths only), pixels that change in the rug's box | 8 px before, 4 after (whole frame 52 / 49) |
| Texture aliasing at a lower internal resolution | Automatic resolution forced to 0.6–0.85 | The grain gets coarser and softer (sheet, last row); a frame-to-frame shimmer measure rose with it, but that measure is not reliable enough to cite as proof (INFERRED). The upscale filter is not the main factor (a sharper filter, tried and removed, changed ~5 %) |

## The fix

`src/engine/lightspec.js` (`POOL_LIFT`, used in `lightPools`): the authored light pools lay 1.2 cm over the floor, in
the same plane as every rug (`props.js` `rug`, also 1.2 cm). Where a pool reached onto a rug, the depth test let it
through on some pixels and not others, changing as the camera moved. In a still frame the rug won almost everywhere.
The pools now lie 9 mm over the floor, 3 mm under a rug, so the rug always wins and a still frame keeps its look. A
pool meant to lie over a rug says so with `y`, as the hologram's does (2 cm): it stays over.

- On by default. `?stripes314=old`: the pools at 1.2 cm, exactly as before.
- Same draws, same triangles, same shader: no frame cost.
- The lamps' night pools (`lightlamps.js`) lie 6 cm over the ground: never in a rug's plane, unchanged.
- Characters untouched.

A first version pulled the pools towards the camera with a polygon offset instead. It drew the window's pool over the
rug as a solid patch (4,935 px in the rug's box, a visible change), so it was replaced before review.

## Affected rooms and materials

Every room built with `lightPools`: Twinsen's house (window pools; one reaches the reading corner's rug), the project
office after hours (an overhead glow's edge on the hologram's rug, 0.03 m²), Esmer's base and hangar (no rug under a pool). The
material is `lightspec-pools`.

## Results after the fix

All in SwiftShader, Balanced unless named; "old" is `?stripes314=old` in the same build.

| Check | Old | New |
|---|---|---|
| `tests/interior-flicker.mjs`, the four pool rooms: clusters of 0.02 m² or more | 7 (1 seen flickering: the house's rug, 9 of 772 px) | 3, 0 seen flickering |
| The house: pool on rug | 3 clusters | 0 |
| The project office: pool on the hologram's rug | 1 cluster (0.03 m²) | 0 |
| Still frame, the reading corner, old vs new | | 127 px differ away from Twinsen (his idle pose differs between runs), all on the rug, all darker: the pool's light that leaked through the rug |
| Still frames of the four rooms (10 views), old vs new | | 0–801 px per view; the two inspected (the house's wide view, the office) differ only on animated characters |
| Depth jitter, the rug's box | 8 px change | 4 px change |
| Draws, triangles, shaders | | Unchanged (one vertex height) |
| `node tests/module-parse.mjs` | | PASS (514 files) |
| `tests/overlap-sweep.mjs` `ONLY=house,projoffice` | | 0 findings in all 7 categories, PASS |

interior-flicker still FAILS on 3 clusters in the project office, as it did before (old: 7). All three are two pools of
the same mesh overlapping (a desk lamp's and an overhead glow's). The mesh is additive and writes no depth, so the order
of the two cannot change the sum: no flicker is possible, and the render check sees 0 changed pixels. The test counts
them because it cannot tell. A first version of this fix used a polygon offset, which the test exempts, so it passed; this
version does not hide them.

## Not verified

- The user's GPU and eyes, on Balanced or any preset. Whether these stripes are what the user saw.
- The grain on Medium, High and Low at a lowered resolution; the shadow checks are still frames, not motion.
- Why the sun's shadow does not show in this room on High while it does on Balanced and Medium (seen here, not looked
  into: outside this task).
- Whether the user's Balanced ran the automatic resolution below 1 when the photo was taken. Settings has no switch
  for it, so the user cannot rule it out by hand; a slow-motion phone video of the corner would tell grain from
  flicker.
- The wood grain's direction is a look decision for the user; not changed.
