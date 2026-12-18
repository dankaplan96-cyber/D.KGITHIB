# WATER-1812 · the same water everywhere (`?water1812=old`)

The owner, 18.12, a photo of a fountain: "the water in the fountain doesn't look like the water in Citadel", "make
sure the water is fixed in the whole game", and "the water is also in chapter 3". Citadel's water is the sea of
`src/engine/water260.js`; its still-basin version is `src/game/oldwater.js` (the sewers hall, the Desert oasis, the
garden pond). WATER-1812 puts every other still water surface of the game on that same shader.

`?water1812=old` gives exactly the old look: nothing here is built or read then (the old meshes, materials and
geometry as they were; the shader source of the pond, sewers and oasis unchanged). No flag, no save field; no
collider, no water level, no swim rule, no character changed.

## How

- `oldwater.js` `basinWater(c, r, y)` (8165cc231): a baked bowl at a known world spot, one material each. Used where
  one surface stands alone at a known place (Zeelich's plaza fountain).
- `oldwater.js` `stillWater(kind)` (new): the same shader with a flat-depth path chosen by a uniform (`uFlat`, no
  define: the same program as the pond's, the see-through `pool` kind excepted). The surface's geometry carries how far each point is from its rim
  (`stillDisc`, `stillRect`: uv in metres-from-the-rim over the deepening and the pale band's widths), so the depth
  and the pale band by the rim need no bake and no world position: one shared material per kind, at any height, in any
  number of places, merged by the batches like any other material (a basin and its bowls one draw). The drift is set
  from the clock in the material's own `onBeforeRender` (nothing to wire, nothing allocated).
  Kinds: `fountain` (outdoors, clean, light from the sky's haze as the pond), `dark` (outdoors, a well's or a trough's
  shaded water), `pool` (indoors over tiles, see-through as the oasis, so the real tiles show: its own program, one
  for all pools), `roomDark` (indoors, a sump's or a cistern's).
- Kit pieces built in Blender (`kitpack.js` `piece()`): with the switch on, the water triangles of the pieces listed
  in `KIT_WATER` (`oldwater.js`) are dropped from their slot's index (picked by height, radius from the water spot and
  an up normal; the vertex arrays kept) and a `stillDisc`/`stillRect` laid at the same spot. `piece()` lays the surface
  itself. The kit's `geometry(name, kind)` returns the cut slot too (except for `wellWater`, cut in `piece()` only); the
  one caller that builds one of these pieces from `geometry()` is props613's `geo613(130, 'trough')` in `desertold.js`,
  which lays the kit's surface back (`kitWater(...).surfaces()`). Checked by grep of every name in `KIT_WATER` and of
  every `geometry(`/`Geometry(` caller (props613 `merged`, `rooms140.js`): no other caller asks for these pieces.

## Inventory

Status: **new** (on `stillWater`/`basinWater`), **left** (not a still water surface, or other reason given),
**open** (not done in this pass, reason given).

| # | Place (chapter) | Piece · file | Old look | New look | Status |
|---|---|---|---|---|---|
| 1 | Zeelich plaza (3, 9) | fountain basin + bowl · `zeelich.js` buildZeelichSteps | painted sea texture `tm('sea')`, white streaks, scrolled | `basinWater` (8165cc231) | new (8165cc231) |
| 2 | Zeelich, Cistern Rise (3) | standpipe trough · `zlift.js` (TAP) | dark slate slab `paint('#2f3a44')` | `stillWater('dark')` rect | new |
| 3 | Otringal plaza (isles) | fountain basin + two bowls · `props-esmer.js` fountain() | flat pale disc `pm('#bfeef6')` emissive | `stillWater('fountain')` discs (one draw) | new |
| 4 | isles (cloud catcher) | cistern tank · `props-esmer.js` cloudCatcher() | flat pale disc `pm('#bfeef6')` | `stillWater('fountain')` disc | new |
| 4a | Otringal, Imperial Hotel lobby (isles) | fountain basin · `rooms161i.js` | see-through glass disc `MAT.glass('#3a8ab0')` over tiles | `stillWater('pool')` disc (see-through) | new |
| 4b | Otringal, Imperial Hotel lobby (isles) | the pool · `rooms161i.js` | see-through glass plane over tiles | `stillWater('pool')` rect (see-through) | new |
| 4c | Knartas harbour (isles) | `zislands.js` harbour plane / WATER-265 | painted harbour texture, Citadel's sea shader on High/Medium | unchanged: the sea's family, not a basin | left |
| 4d | Zeelich spaceport lift shaft | `zeelich.js` bore | glowing energy disc | left: not water | left |
| 5 | Principal Island harbour square | kit126 `fountain` (basin y 0.40, bowl y 1.19) · `principal68s2.js` place('fountain') | vertex-coloured flat triangles in the `stone` slot (#3e697a, #365b69) | triangles cut, `stillWater('fountain')` discs | new |
| 6 | Principal Island, lawn by the tavern | kit146 `greenFountain` (basin y 0.46, bowl y 1.19) · `principal68s7.js` | vertex-coloured flat triangles (#437681, #31575f) | cut, `stillWater('fountain')` | new |
| 7 | Principal Island, farm | kit146 `drinkingWell` (y 0.20) · `principal68s7.js` | vertex-coloured triangles (#2e5a66) | cut, `stillWater('dark')` | new |
| 8 | wherever placed | kit126 `tapHot` (y 0.14, at z 0.3) | vertex-coloured triangles (#315461) | cut, `stillWater('dark')` | new |
| 9 | Principal Island (stage 7 pieces) | props130 `trough` (y 0.88, `wood` slot, 3.06 × 0.66) | two dark triangles (#1c3944) | cut, `stillWater('dark')` rect | new |
| 10 | Principal Island, mill | mill trough · `principal68s7.js` box(C('#5fa8b8')) | a teal box drawn inside the solid plank box (its top 2 cm under the trough's) | left: never seen; the trough is a closed plank block | left |
| 11 | Citadel town well (1, 2) | props138 `wellWater` disc · `town.js` well() (+ the old lathe well) | flat dark `#1a3a4a`, wet/dry swapped by story | `stillWater('dark')` in the piece's own outline (`stillOf`) when wet; dry as before | new |
| 12 | Principal Island well | props138 `wellWater` · `principal68s3.js` place('wellWater') | the piece's vertex-coloured disc | `KIT_WATER` piece-only: cut in `piece()`, `stillWater('dark')` | new |
| 13 | Citadel lane pump trough (1, 2) | `townlife.js` trough water | `#7ab8e0` see-through plane (0.9 running, a 0.25 film stopped) | running: `stillWater('fountain')` rect; stopped: the old film, unchanged | new |
| 13a | Citadel, the workshop's water barrel | `townlife.js` | flat `#5a90b8` disc | `stillWater('dark')` disc | new |
| 14 | Citadel garden pond | `townlife.js` | OLD-WATER `pondWater` | unchanged (already this water) | left |
| 15 | Citadel sewers hall | `sewers.js`, `rooms161j.js` | OLD-WATER `sewersWaterMat` | unchanged | left |
| 16 | Desert oasis | `desert.js` | OLD-WATER `oasisWater` | unchanged | left |
| 17 | Desert Kesh fountain + trough (4 on) | `desertpolish1.js` | flat `#5ab8c8` disc and plane, emissive; shared with the vertical spill | basin and trough on `stillWater('fountain')`; the spill (falling) kept on the old material | new |
| 17a | Desert village troughs (4 on) | props130 `trough` through `geo613` · `desertold.js` trough() | the kit's two dark triangles | cut (kitpack `geometry`), the kit's surface laid on `stillWater('dark')` | new |
| 18 | Desert barrels | `desertdress.js` barrel() water top | `#4a95b4` disc in a batch | `stillWater('dark')` disc | new |
| 19 | Hacienda women's bath (4 on) | `rooms161.js` pool + the rim's bucket + Mirra's bucket | see-through glass plane / discs over tiles | `stillWater('pool')` rect and discs | new |
| 19c | Hacienda courtyard trough by the gate (4 on) | `rooms161.js` | a glass slab on a stone block | `stillWater('roomDark')` rect flush on the stone (a room: the fixed light) | new |
| 19a | Hacienda courtyard | the Kesh line's tiled gutter · `rooms161.js` | see-through glass strip | left: a running film in a gutter | left |
| 19b | Temple of Bu | the sea model on the table · `temple163.js` | `#3a7a9a` disc | left: a model of the sea, not water | left |
| 20 | Hacienda courtyard fountain | `rooms161.js` | dry by story (sand) | nothing to change | left |
| 21 | Twinsen's house, toy boat basin | `interiors.js` toyBoat water | see-through `#a8d4f0`, its level animated by the story | open: see-through over a draining basin, level/opacity written each frame | open |
| 22 | pump room sump | `pumproom.js` sumpWater | `#5f93ad` see-through under a grate | `stillWater('roomDark')` rect | new |
| 23 | the lane's grate | `lanegate.js` sheet | see-through `#4a7f9c` with polygon offset, a film on a grate | left: a film on a floor, not a basin | left |
| 24 | Fort cistern (evacuation) | `story/evacuation.js` cisternWater | flat `#3c7c9a` cylinder top, rises in three strokes | `stillWater('dark')` disc (the rise kept: position only) | new |
| 25 | Chapter-2 valve basin | `story/kit2.js` water | see-through `#7ab8e0` disc, shown when filled | `stillWater('fountain')` disc | new |
| 26 | Wave-5 well basin | `wave5world.js` | see-through `#7ab8d8` disc | `stillWater('fountain')` disc | new |
| 27 | Underground pool (c3) | `underground.js` pool | painted canvas `waterTex` emissive, see-through, lit from below by the shaft | left: a glowing pool lit by its light shaft (story light), not open water | left |
| 28 | Tralu's cave | `tralucave.js` | emissive see-through `#8ccfd8` | left: a glowing cave pool (its light) | left |
| 29 | Hamalayi vent meltwater | `hamalayi-finish.js` | `#86c4e8` ring on the ice | left: a melt film on ice, shaped to the ground | left |
| 30 | Hamalayi river | `hamariver.js`, `hamalayi-finish.js` | the gorge river's shader (the family of this water) | unchanged | left |
| 31 | Citadel sea, Ballastra sea, Water Gardens' channels | `water260.js`, `ballastra/sea.js` | the sea itself | unchanged | left |
| 32 | flow meter sight tube | `island.js` waterTex | a vertical glass tube, opacity animated | left: a gauge, not a surface | left |
| 33 | falling water, streams, pours, spills, bells | `zeelich.js`, `props-esmer.js`, `zlift.js`, `townlife.js`, `desertpolish1.js` | see-through tubes and bells | left: falling water, not a still surface | left |
| 34 | puddles | `story/depth.js`, `story/hometap.js` | see-through films on a floor | left: a film on a floor | left |
| 35 | nectar puddle | `zeelife.js` | amber | left: not water | left |
| 36 | drinking fountains | `props.js` drinkingFountain() | a stone bowl, no water surface | nothing to change | left |
| 37 | Otringal pump house basin | `keyrooms.js` kc_pump | labelled pipe art, no water surface | nothing to change | left |

Rows are checked against a runtime scan of every area (meshes with a blue or water-named material lying flat;
automated runtime only) where it could see them: water inside vertex colours of merged kits is found only by the kit
scan of `assets/poly/*.json` (up-facing blue triangles; pieces listed above, the rest are trims and cloth).

## Results

Automated runtime only (SwiftShader): nobody played or looked at a GPU; the frame's cost on real hardware is not measured.

`SERVE=1 node tests/water1812.mjs`: a new game, the switch on, then a new game with `?water1812=old`, each walked to the
same twelve places in the same order (each area built as the game's loader builds it, `regions.buildAsync`); Balanced,
960 × 540, the follow camera settled at the water (the spot recorded in the new build and reused in the old). Draw calls
are the least of six frames a quarter second apart, the shadow pass included; programs are the session's total so far
(a program first compiled at one place counts at every later place). 74 PASS, 0 FAIL.

| Place | Room | Draw calls old → new | Programs old → new | Triangles old → new |
|---|---|---|---|---|
| Zeelich plaza fountain | zeelich | 144 → 144 | 110 → 110 | 302525 → 302513 |
| Zeelich standpipe trough | zeelich | 203 → 202 | 110 → 110 | 382168 → 382126 |
| Otringal plaza fountain | isle_otringal | 44 → 45 | 111 → 111 | 327105 → 327105 |
| Imperial Hotel pool | otrhotel | 34 → 33 | 112 → 113 | 198638 → 198646 |
| Principal Island well | p68 | 215 → 217 | 118 → 119 | 631545 → 631545 |
| Principal Island kit126 fountain | p68 | 218 → 220 | 118 → 119 | 642041 → 642041 |
| Principal Island kit146 green fountain | p68 | 206 → 208 | 118 → 119 | 585970 → 585996 |
| Desert Kesh fountain | desert | 70 → 70 | 124 → 125 | 153673 → 153681 |
| Hacienda women's bath | hc_wbath | 27 → 26 | 124 → 125 | 59776 → 59712 |
| Hacienda courtyard trough | hc_court | 42 → 42 | 124 → 125 | 174123 → 174123 |
| Citadel lane trough (running) | Citadel | 340 → 341 | 124 → 125 | 1020063 → 1020071 |
| Zeelich plaza, entered again | zeelich | 150 → 150 | 124 → 125 | 287147 → 287135 |

The opaque kinds add no program; the +1 from the hotel on is the see-through `pool` kind's one program. On Principal
Island the kit merge splits by 56 m cell: the still-water materials ask `mergeStatic` for one bucket
(`userData.oneCell`, `src/engine/merge.js`), so each kind is one mesh for the island (a few hundred points) and costs at
most one draw (before that, the green fountain's spot was +3). Colliders and the ground on a 16 m grid round each spot hash
the same in both builds. Kits: the water triangles cut are kit126 fountain 16 + 10 (stone slot index 1410 → 1332),
tapHot 10 (330 → 300), kit146 greenFountain 14 + 10, drinkingWell 12, props130 trough 2 (checked by building it
directly), props138 wellWater 16 (piece only). With the switch off nothing is cut and no still-water material exists
anywhere. Zeelich entered a second time has the same surfaces, none piled up. ZFIGHT-1812 (`origin/local/zfight-1812`):
`git merge-tree` clean; none of the cut pieces has a twin face, so its filter leaves these counts as they are.

Pictures (SwiftShader, not judged by the test): `<place>-{old,new}-{play,near}.png` in the run's OUT folder.

Also run: `tests/old-water.mjs` 18/0 (the pond, sewers and oasis as before), `tests/water260.mjs` 29/0,
`tests/dialogue-check.mjs` PASS, `tests/module-parse.mjs` PASS, `tests/feedback-guard.mjs` all chapters 190 PASS, 0 FAIL;
after the `oneCell` merge change, old-water 18/0 again and the guard's chapters 17-18 (Principal Island) 25 PASS, 0 FAIL.

Not verified: the look on a GPU, and any quality but Balanced; the courtyard trough's picture (the room's held camera
draws black in both builds, its own camera does not frame it); the toy boat (row 21, open); the desert's kit troughs in
play (in a new game the desert is built before kit 130 arrives and draws the old plank troughs, 3 of 3, in both builds;
the cut itself is checked); no check or picture of the cloud catcher, the pump room's sump, the Fort cistern's rise, the
valve basin, wave 5's basin, the desert barrels, Citadel's well or the workshop barrel (built, on the same material; not
visited).

Changes beyond the brief's letter: the see-through `pool` kind is one more program (shared by every pool); the Citadel
lane trough's running water is at 0.452 (its old 0.4 lay inside the solid block, never seen); `mergeStatic` reads the
material's `oneCell`.
