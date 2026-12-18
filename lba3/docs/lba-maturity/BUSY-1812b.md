# BUSY-1812b: more "cacophony" surfaces calmed (18.12)

The owner's rule (18.12): no busy, messy textures anywhere. BUSY-1812 fixed the shared causes on the steep rock, the
copings and the caps; this order takes the next rows: the Esmer plaster, the flat rock, Otringal's glass roofs and market
slabs, the otrbar floor, the sewer and cellar brick, and the chapter 5+ rooms and decks.

One switch: `?busy1812b=old` gives today's look exactly. Module: `src/game/busy1812b.js` (constants, the calm drawings
and the rooms' pass), with small guarded hooks.

## What changed

| Row | Place | Cause | Fix |
|---|---|---|---|
| 1 | Esmer plaster: Knartas's domes, Platform's and Otringal's walls (every `plasterWall`) | 26 trowel arcs, specks and scribbled cracks, then `paintDepth` stretches the tile's range to 0..1, so faint marks become deep relief | Drawn calm (`calmPlaster`): the same cream, 12 large soft blotches in the old tones, one hairline seam a tile, a few faint specks; painted relief 0.2 (was 0.5) |
| 2 | Flat rock tops on every terrain (Undergas's purple worst, Knartas, the Desert) | The granite tile (`quietrock.js graniteTex`): 2600 dots, 50 cracks, 160 ellipses; Undergas boosts it ×1.7 | Drawn calm (`calmGranite`): 40 soft broad blotches, two soft cracks a tile (7 m), its mean kept; Undergas's boost 1.25 |
| 3 | Otringal's glass roofs | The Esmer cap tile under BUSY-1812's calmCap | `calmCapB`: the base colour, a few faint highlights and a faint 16 px grid |
| 3 | Otringal's market stall roofs (dark brick slabs) | `zislands.js` canopy: the `stone` tile at 1.8 m on every piece | One calm material: the `concrete` tile in a pale mauve (`#d6c8d0`), UVs in metres (2.6 m). Colliders unchanged |
| 4 | The otrbar floor | `MAT.tiles` teal/cream at 6 tiles a 2 m repeat: a strong small checker | 4 tiles a 2.8 m repeat, teal and cream close in tone, grey grout |
| 4 | The otrbar's "scalloped white blob" on the north (door) wall | The cloud band (`cloudTex` planes, 2 m × 0.5 m) along the door wall: the windows cut it into lone pieces that read as white blobs | Left out on the door wall; the back wall keeps its band whole |
| 5 | Sewers, the tavern cellar | `TEX.stone`/`rubble`/`tiles` at their small repeat | The rooms' pass (`calmRooms`, from `regions.js finish`): a calm copy of the tile (broad tones and fine detail pulled to the mean, seamless), blocks 1.6× larger (rubble 1.33×, tiles 1.25×); the normal map follows at the same scale, softer |
| 6 | Ballastra, the Arch District, the gardens: small-brick decks | `tm('stone')` at 1.9 m in pale tones | Deck pave (its tones): the `concrete` tile, UVs in metres (1.6 m), the colour scaled to the old brightness. The quay's ashlar and copings (`BM.stone`, `BM.cap`): the calm stone copy, blocks 1.6× larger |
| 6 | The gardens' pebble kiln chimney (3062, −4613) | `tm('rubble')` in terracotta | The calm plaster in the same terracotta |
| 6 | Monster room, spider cave | `underground.js floorTex` ('shaft', 'r161m184', …): dark mottled hex | Calm copy at the same scale |
| 6 | Esmer hangar's pebble pit, the asylum, the Esmer dorm/lobby/base, condA/condB | `TEX.stone`, `TEX.rubble`, `TEX.tiles` | As row 5 |
| 6 | Temple of Bù rooms (bu_old, bu_ship, bu_cata, buhall, butemple) | `TEX.stone` | As row 5: texture and UVs only, no quest logic touched |
| 6 | p68's saw-tooth coastline | `landAt1`: the terraces' heights (10 m on the hill) cut off where the land ends (`h > 0`), so the drop to the sea is a cliff stepped on the 2 m grid | The fort hill's height (the 10 m terrace) fades over the last ~8 m of land along the coast's own curve, east of local x 32 (west of it the bank already comes down soft and rocks stand on it): a bank down to the beach. Terrain only; every collider is unchanged (tested; the fence's take the lowest point of each side, the sea) |

## Report only (not changed)

- **bl_arches membrane at (2987, −3838):** the foot of the great arch, `bl_greatArch` (`ballastra/arches.js` line 184,
  `archGeo(ARCH, { seg: 80, ring: 16 })`, vertex-coloured). Its foot comes down on the pier top (9 m), where seen close it
  reads as a thin olive-tan sheet; the dark patch under it is its shadow on the pier.
- **`p68_tavern`:** the built room holds only its floor, four walls and the lamp (6 meshes). With `P68S2` on, the old
  boxes are skipped, and `tavernS2`'s kit pieces (bar, back bar, hearth, barrel, tables, stools, lamps) do not appear in
  the room's group. Not investigated further.

## Not mine (left alone)

- The office and School of Magic rooms (`office`, `schoolfoyer`, `school`, `schoolpractice`, `story/life165b.js`,
  `life165c.js`): the school foyer's brick is busy too, for its owner.
- Step flights (STAIR-1812c). Ballastra's steps share `BM.cap`, so their stone is the calm copy too; their geometry is
  untouched.
- Characters, doors, routes, colliders.

## Cost

No new pass or program. The rooms' pass makes one calm canvas per tile it meets (a handful: stone, rubble, tiles, the
cave floors), at build time, and a material copy per material; nothing runs per frame. The tile drawings that changed
(plaster, granite, cap) are drawn differently, not twice.

## Tests

- `tests/module-parse.mjs`, `tests/edges168.mjs`, `tests/zislands.mjs`, `tests/busy1812.mjs`
- `tests/busy1812b.mjs`:
  - the switch works both ways;
  - plaster, granite, the glass cap, the otrbar floor, a sewer's and the old Bù room's stone, the Arch District's stone are
    calmer (luminance spread);
  - the rooms' pass found its tiles (and none under `?busy1812b=old`);
  - every walk collider is the same both ways.

## Pictures

`captures/busy-1812b/` (chapters 1–4) and `captures/busy-1812b/later/` (chapter 5+): one before (top,
`?busy1812b=old`) and after (bottom) JPEG per place. RTX 4060, Chromium, High, 1920×1080, by day, weather off, a fresh
profile.
