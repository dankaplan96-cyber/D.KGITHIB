# DESERTHOUSES-2212: the houses of Port Ludo and Kesh, with depth and a face of their own

22.12.2026. Approved by the owner, for the version after v249. Switch: `?deserthouses2212=old`. Registry row 433.
Worktree `lba3-w34`, branch `local/deserthouses-2212`, from `1c0de8be4`.

**State: one house, S35 the flat house (Old Hanna's lodging, `kesh.js` HOUSES[4]), waits for the owner's word.** The other
houses are not touched.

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

| | before | now |
|---|---|---|
| Triangles | 3,244 | 2,175 |
| Meshes (materials) | 10 | 6 |

The granite house S36 has 877 triangles, with no awning, jars or open shutters. S35's awning, posts and jars are about 500 of
its 2,175, the three windows about 420.

## Unchanged
The collider (5.6 x 5.9 m, top 5.42), the door, its ring and landing, the lantern, the people's spots, the roof's height, the
camera (the house was and is seen through by its collider, and Twinsen by his silhouette). `tests/deserthouses2212.mjs` compares
every collider within 7 m and the door's numbers with the switch off.

## How it is made
- `tools/blender/deserthouses2212_poly.py` → `assets/poly/deserthouses2212.json` (67 KB), the kits' format (`kitpack.js`),
  with two slots more, `plaster` and `rubble`.
- `src/game/deserthouses2212.js` paints the plaster, puts UVs in metres on the two slots and adds the house to its own batch.
  `desert.js` calls it in the village's loop (4 lines); without the model or with the switch the boxes are drawn as before.
  `props613.js` fetches the file with the desert.
- Five faces inside the house, never seen, stop the sun: the shadow map draws the faces turned from the light, and an open
  shell let it shine onto the window reveals of the shaded sides.
- **For pictures:** `G.renderer.render()` straight after `G.step()` leaves out the shadows of everything static. Call
  `G.shadowCull.update(room.group, G.camera, G.hero.pos)` first. The pictures here do; older ones of the town do not.

## Pictures (`captures/deserthouses-2212/`, before over after)
1 the front from the plaza, 2 the corner with the granite house beside it, 4 the plaza wide, 5 from the lane: the play camera.
3 the windows close up: the camera moved in by hand.

## The other houses: each one's own detail (a plan, nothing built)
| House | Its own detail |
|---|---|
| S39, the keyhole house on the beach (Brosk's, the BAR) | a keyhole-shaped plaster surround round its door, under the red awning, and the red shutters it has |
| Building 27 behind it (Lumi's, the weaver) | dyed yarn hung to dry on a rail under the eaves, in her loom's colours |
| S36, the granite house (Tarra's) | least to do: its lattice window set deeper with a wooden frame, softer corners; the keyhole door stays its mark |
| S38, the domed house (Baldino's) | the brass telescope and gold dome stay its mark; one round porthole window under the dome, brass-rimmed |
| The house by the oasis (HOUSES[3], Safi's, the water carriers) | carrying yokes with two water skins on pegs by the door |
| S40, the peach house (Bashir's) | keeps its peach; a carved wooden screen on its upper window |
