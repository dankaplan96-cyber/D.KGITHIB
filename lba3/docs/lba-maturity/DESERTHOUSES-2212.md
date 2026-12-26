# DESERTHOUSES-2212: the houses of Port Ludo and Kesh, with depth and a face of their own

22.12.2026. Approved by the owner, for the version after v249. Switch: `?deserthouses2212=old`. Registry row 433.
Worktree `lba3-w34`, branch `local/deserthouses-2212`, from `1c0de8be4`.

**State:** the owner approved S35 as it is and said yes to the others (22.12), each in a plaster tone of its own, a small step apart
in one warm family. All seven are built, and he approved all seven the same day.

| House | Tone | Its own | Triangles, before → now | Meshes |
|---|---|---|---|---|
| S35, the flat house (Hanna's) | sand | the row of jars, the yellow awning, teal shutters | 3,244 → 2,175 | 10 → 6 |
| S39, the keyhole house (Brosk's) | dusty peach | the red and white awning, red shutters, the old BAR board | 3,664 → 2,069 | 10 → 6 |
| S38, the domed house (Baldino's) | cream, on the upper storey only | more stone, the gold dome, the telescope, the boarded door; faded blue shutters | 7,802 → 4,206 (all on its plot) | in the island's batch |
| S36, the granite house (Tarra's) | its own light granite tone | its keyhole door and lattice gate, red band, teal coping | 1,059 → 1,494 (all on its plot; the model 1,312, the kit's 877) | in the island's batch |
| S40 (Bashir's) | its own peach | red shutters, the FERRY TICKETS board, five-sided domes | 2,124 → 2,513 (all on its plot; the model 2,056) | in the island's batch |
| The house by the oasis (Safi's family's) | cream | a water carrier's yoke with two skins by the door, blue shutters | 3,010 → 1,929 | 9 → 6 |
| Building 27 (Lumi's) | pale ochre | its blue shutters, one of Lumi's rugs airing over the parapet | 3,010 → 1,760 | 9 → 6 |

## What S35 is now
Our house in its place, at its size: a worn, calm lime plaster over the grey stone it was built of.

- **Windows:** the two on the front, in their places, and one new one on the side to the way up into the lane. Each opening is
  26 cm deep, with a dressed sill, an old beam for a lintel, a wooden frame with a cross before dark glass, and two teal plank
  shutters standing 17 to 24 degrees off the wall. Linen curtains in two of them.
- **Edges:** a foot of the old stone, one course high and 7 cm proud, its top worn round; a soft cornice; a dressed coping
  with a rounded nose; corners rounded to 14 cm.
- **Surface:** the plaster's texture is painted in code (512 px over 4 m, nothing in it more than about 8 % darker than the
  ground). The stone shows at the foot, at the front's east corner and in three places where the plaster has come off down to the
  foot, each with the plaster's broken edge, 4.5 cm thick.
- **Its own:** the row of jars on the roof's back edge (the three that were there, better turned, and a small one glazed
  teal), and its yellow awning, now a slack cloth with a scalloped edge.
- **Small true things:** two clay spouts for the flat roof, three vents to the lane, the door's leaf in planks with an iron
  pull, ajar as it was.
- **AO:** baked in Cycles (OptiX), at most 38 % and on the open walls about 6 %.

The granite house S36 has 877 triangles, with no awning, jars or open shutters. S35's awning, posts and jars are about 600 of
its 2,175, the three windows 378.

## S39 and building 27
- **S39:** its three windows upstairs in their places, some leaves ajar, some open. The middle one is low and wide now, so the old
  BAR board hangs clear under it; before, the window's sill and shutter cut through the board. The stone foot is two courses
  high, the plaster is off at the corner by the lantern. The awning is the same model as S35's, in its red.
- **Building 27:** its two windows and one new one on the side to the way up from the plaza, three vents and a broken place on the
  side to the arch, the corner by the way up worn to the stone. The rug has the stripes of the cloth on Lumi's loom before the door.
- Their back walls stand 3 cm apart as before; S39's back dome and 27's are set in 13 cm so neither runs into the other house.

## S38, Baldino's
- **More stone, calmer:** the ground storey keeps bare stone, drawn on a texture of its own painted in code: blocks 0.44 m high and about
  1.1 m long, soft joints, the tones within 5 %. Dressed corner stones, a string course over it. The upper storey is plastered in cream,
  worn off to the stone in one field on each side.
- **Its ten windows** where they were. His workroom's stand open (the read "baldwin"), the others are closed. One leaf upstairs hangs
  from a single hinge: nobody has lived there since he left.
- **Untouched, still desert.js's:** the gold dome and its ribs, the telescope, the letter box, the board and the plank on the door
  (`ihomes.js`), every collider. The dome's drum takes the house's new stone.
- **Its triangles:** the model is 2,700, over S35's 2,175, because of its two storeys and ten windows. The count in the table takes
  everything on its plot, the dome (1,040), the telescope, the letter box and part of the market stall with it.

## S36, S40 and the house by the oasis
- **S36** got only what it lacked. Its keyhole door, lattice gate and corner caps are the kit's own faces, taken over as they are. Its
  window is 26 cm deep, with a wooden frame behind the teal lattice and a rounded sill; its corners, foot, red band, cornice and coping
  have rounded edges; the wall is one calm surface in its own tone where it was a patchwork of flat squares.
- **S40** keeps its peach and stays an adobe house: no stone shows. Its six windows are set in, their red shutters open or ajar; the foot is
  thicker, the corners rounder (26 cm), a smooth roll stands where the brick course ran between the storeys. The stoop is as before.
- **The house by the oasis:** its second window stood half behind the door's post. Both are 0.58 m wide now, moved up to 0.6 m, clear of
  the door; one new window on the side to the pump, three vents at the back.
- These two have more triangles than they had: S36's kit model had flat squares and sharp edges, S40 was two plain boxes with six dark
  panels. Both stay under S35's 2,175.
- One house alone as before, for a comparison: `?deserthouses2212=old-graniteHouse` (piece names as in the JSON, joined by commas).

## Unchanged
The collider (5.6 x 5.9 m, top 5.42), the door, its ring and landing, the lantern, the people's spots, the roof's height, the
camera (the house was and is seen through by its collider, and Twinsen by his silhouette). `tests/deserthouses2212.mjs` compares
every collider within 7 m and the door's numbers with the switch off.

## How it is made
- `tools/blender/deserthouses2212_poly.py` → `assets/poly/deserthouses2212.json` (414 KB, the seven houses), the kits' format (`kitpack.js`),
  with slots more: `plaster`, `rubble`, `ashlar` and `dark`.
- `src/game/deserthouses2212.js` paints the plaster, puts UVs in metres on the two slots and adds the house to its own batch.
  `desert.js` calls it in the village's loop (4 lines); without the model or with the switch the boxes are drawn as before.
  `props613.js` fetches the file with the desert.
- Five faces inside each house (the slot `dark`) stop the sun: the shadow map draws the faces turned from the light, and an open
  shell let it shine onto the window reveals of the shaded sides. They cast and are not drawn: in a lane the play camera passes
  through a house, and the night look of 22.12 found them there as a black block. Their material is not visible, so the main pass has
  no draw of them; `engine/shadowcull.js` casts a still mesh by its triangles. `?deserthouses2212=old-dark` draws them again.
  In the model file only these ten triangles of each house moved to their own slot; a new build in Blender gives the same triangles
  with the baked shading's noise rolled again.
- **For pictures:** `G.renderer.render()` straight after `G.step()` leaves out the shadows of everything static. Call
  `G.shadowCull.update(room.group, G.camera, G.hero.pos)` first. The pictures here do; older ones of the town do not.

## Pictures (`captures/deserthouses-2212/`, before over after)
1 the front from the plaza, 2 the corner with the granite house beside it, 4 the plaza wide, 5 from the lane: the play camera.
3 the windows close up: the camera moved in by hand.
6 S39's corner from the beach, 8 building 27's corner from the lane: the play camera. 7 and 9 the two close up, by hand.
10 S38's corner, 12 S38 from the lane: the play camera. 11 the whole of it and 13 close up, by hand. The spotted rocks beside it are
the old ones: DESERTBLEND's are not in this branch. 14 S36 from the plaza, 16 S40's corner, 18 the oasis house: the play camera. 15, 17 and 19
the same three close up, by hand.

## The read at Baldino's window: Brosk's mark
`baldwin` (desertpolish4.js) was hard to get while Brosk stood at his stall: since DESERT-1812 put the stall there, his mark, behind the
counter's middle, was 0.6 m from the read's spot. With the cloud's word the mark is 0.9 m further east (`kesh.js` BROSK22), still behind
the counter and facing his customers; his wares stop moves with it (`castrounds.js`). Of the places within 1.6 m where Twinsen can stand
and look at the window, his Talk came instead of the read at 35 of 53, and comes at 6 of 63 now. The same switch puts him back.
`tests/broskmark2212.mjs`. `ownerplay1212` took the counter's middle from Brosk's mark; it takes it from the stall now.

Run on this mark (automated runtime, RTX 4060): broskmark2212 9/9, desert-bar 18/18, desert1812d2 24/24, deserthouses2212 38/38, module-parse PASS.
Two suites are red with and without the change (compared on 62426fbb7):
- `ownerplay1212`: from the counter's west end no Talk (Twinsen stops at the same spot, 2.64 m from the old mark, 3.33 m from the new; reach 2.6);
  chapter 4's voices with a stalled pack. Its old side's 1b (pinned inside the counter, `?stall1212=old`) runs with `?deserthouses2212=old`: with Brosk moved it no longer shows.
- `cast-rounds`: 10 failures, none Brosk's, the same 10 without the change. Without it an 11th: his wares stop 0.33 m from the window's read. It is clear now.

**The counter's west end (row 458, COUNTERWEST-2312, 23.12).** From there Twinsen stops 3.33 m from Brosk's mark, and a talk reaches
2.6 m, so nothing happened at a shop's counter. Where Brosk is out of reach the distance is now measured to the point behind the
counter level with Twinsen (1.92 m there): only at this counter (`kesh.js` BROSK_COUNTER, `main.js` overCounter), only from the
customers' side, and only while he is behind it, at his mark or his wares. Baldino's window is read from behind it and is not
touched. `?counterwest=old`: as before. Run (automated runtime, RTX 4060): `ownerplay1212` part 1 21/21, `broskmark2212` 13/13 (part 8),
the guard's TALKVIEW in chapters 4 and 5. In the talk from the west end the canvas covers his eyes.

## The black block inside the houses (22.12, the night look)
All seven houses had it, not Baldino's alone. Sixteen walks by the keys round each house, some 530 m each, with the Follow camera at its far
distance, once with the inner boxes drawn (`=old-dark`) and once as now; the largest black share of the screen, in %, from one and the same camera:

| House | Boxes drawn | Now |
|---|---|---|
| S40 | 17.9 | 0 |
| By the oasis | 13.4 | 0 |
| S36 | 11.4 | 0.8 |
| Building 27 | 10.3 | 1.6 |
| S38, he stands in the lane | 10.1 | 0.3 |
| S35 | 5.0 | 0.1 |
| S39, the camera put there by hand | 4.8 | 0.2 |

- He walked on all four sides of each house. The play camera came into the house, or against its wall, from every side but these: S35 east, S39 north,
  east and west, building 27 west, the oasis house north and west, S40 north.
- The shadow batches hold the same 314,276 triangles in 120 batches, compared triangle by triangle; the draw calls at four views are the same.
- The shadows from above at noon, sunset and night: the same pictures but for the fountain's water and a campfire's coals.
- `tests/deserthouses2212.mjs` part 6 keeps one camera per house: 40/40, and with `Q=old-dark` its two checks fail. Picture 20, before over now.

## Cost
Counted in the installed Chrome (RTX 4060, Balanced, 1248 x 617 at 1.5, `base-07-dig`), medians of real drawn frames at four headings
(0, 90, 180, 270 degrees). The triangles are the frame's, the shadow pass's live draws in them.

| Place | | Draw calls | of them shadow | Triangles, thousands |
|---|---|---|---|---|
| Kesh plaza (-48, 1.5) | before | 203, 231, 163, 110 | 4, 4, 6, 4 | 559, 653, 404, 218 |
| | now | 202, 229, 160, 109 | 4, 4, 5, 4 | 546, 626, 395, 210 |
| Quay street (-80, 4) | before | 54, 186, 127, 29 | 5, 3, 4, 2 | 178, 486, 322, 127 |
| | now | 55, 185, 125, 29 | 5, 3, 4, 2 | 170, 478, 314, 119 |
| Town east (-30, -10) | before | 104, 214, 121, 144 | 3, 5, 6, 3 | 281, 620, 340, 314 |
| | now | 105, 215, 121, 144 | 3, 5, 6, 4 | 273, 604, 333, 328 |

- Draw calls stay within three either way, the frame's own spread (people walk about). The game already merges the houses with the rest of
  the island in its draw batches (`drawbatch.js`), so there is nothing left to put into one batch.
- The island's shadow casters, drawn into the static cache: 310,976 triangles before, 303,006 now, in 121 and 120 batches.
- The island's materials: 470 before, 463 now. Two are new, the plaster and Baldino's stone, each with one texture painted in code, 512 x 512
  (about 1.3 MB each on the card with its mipmaps, 2.7 MB together). The textures on the island's materials are 98 as before. No new shader
  program was counted (147 in both).
- The model file: `assets/poly/deserthouses2212.json`, 414 KB, fetched with the desert.

## The stall's awning over Brosk's head in his talk (AWNING-HEAD-2212, `?awninghead2212=old`)
When a talk starts the play camera goes round from Twinsen's back to the two of them in 1.5 s. The stall's canvas fades while
it stands before a face, but it watched 1.5 m over the speaker's feet and Brosk's head is at 2.0 m: it turned solid over
his hat and brow on the way. It now uses `awningfade.js`'s `head` (his head joint and his chest). Brosk's stall only: the café's awning,
the bazaar's canvases and `awningfade.js` are as before.

Seconds with the canvas more than half solid over his head, 15 talks a side, Twinsen walking up by the keys (0.10 s is the fade itself):

| | the front | front-west corner | front-east corner |
|---|---|---|---|
| before, the old mark (the counter's middle) | 0.12 to 0.27 | up to 0.17 | 0.18 to 0.38 |
| before, his mark now (0.9 m east) | 0.10 to 0.43 | 0.10 to 0.25 | up to 0.57 |
| now, either mark, and 0.45 m | 0.10 | 0.10 | 0.10 |

- The mark stays. In the held shot a stall post covers the middle of his face in about as many talks wherever he stands (front and
  front-west corner together): 5 of 25 at the old mark, 4 of 27, 4 of 28, 5 of 28, 5 of 30 at 0.3, 0.45, 0.6 and 0.75 m, 4 of 30 at
  his mark now; none from the front-east corner. That is the camera's choice of shot; left as it is.
- `tests/broskmark2212.mjs` part 7 checks it, and that the old switch still shows the fault: 11/11. `ownerplay1212` part 1: only the known 1c, the west end, fails.
