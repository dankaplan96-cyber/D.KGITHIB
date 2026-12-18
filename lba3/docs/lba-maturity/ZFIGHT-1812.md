# ZFIGHT-1812: faces fighting in the rooms again

The owner saw textures fighting in the new rooms (the boss-fight runs of 18.12). The Water Office's chequer floor had a
stair-step edge (`captures/play-1812/b3-03-steam.png`). The School practice room's blocks flickered against their caps
(`b4-bank-02-tell-wide.png`).

Switch: `?zfight1812=old` gives the look from before this order, exactly. The code is in `src/game/zfight1812.js`.

## What came back, and why

FLICKER-142 and SWEEP-318 had left every room at 0 fighting faces. Rooms built since then never went through the long
room suite (`tests/interior-flicker.mjs`). These include the ROOMS-161 rooms at LBA2 size (office, practice room,
library, Tralu's cave, spider cave, monster room, Bù temple rooms), the FIXES-1712 door frames and posts, and the
house rims. They repeat three habits that the older fixes had removed by hand, room by room:

- a cap whose top lies flush with the top of its block (practice-room `plinth`, the target posts);
- the end of a rim, wall or post that lies flush in the face of the next piece (house rims, cave corners);
- floor slabs whose tiles are counted from each slab's own centre. Where two slabs meet, the chequer jumps half a tile
  and shows the stair-step edge. This is the office, and it is not a depth problem at all.

The Blender kit pieces (kit122/kit126 in `kitpack.js`, the props613 merged pieces) also carry the same triangle twice,
once each way. These are the ore carts in the Wannie mines and the Library's furniture.

## The fix (at the shared causes)

- **`Kit.flush()` (`props.js`)** calls `settleKit` before merging. For every axis-aligned box, plane and upright
  cylinder in the Kit it finds faces that lie in one plane and overlap, and moves one of them. A hidden face goes back
  by up to 1 cm (taken from the piece's own depth, never more than a third of it). A face that can be seen steps out:
  4 mm for a face that looks up, 1 cm for a side. It runs three passes, so that two pieces it moved do not meet again.
  Planes (decals) step out. Pieces under 5 mm, faces under 1 cm², and materials that already have a polygon offset are
  left alone. Colliders are built apart from the Kit and do not change. A walkable top moves 4 mm at most, upward.
- **`planRoom` (`rooms161b.js`)** lays the floor slabs with their tiles counted from the room's centre, so they run on
  across the slabs. This applies to the office, the globe vault and the library. Cut walls are their own Kits, so they
  are settled together with the room's Kit.
- **`kitpack.js` and `props613.js`** drop the second copy of a twin triangle (same three corners within 0.5 mm, either
  winding), instead of lifting it.

## Whole-game scan (interior-flicker, chapter 4 flags, 164 rooms)

| | before | after |
|---|---|---|
| faces in one plane (gap 0), clusters ≥ 0.02 m² | 363 (47.7 m²) | 111 (5.5 m²) |
| all clusters the suite flags ≥ 0.02 m² | 701 (88.2 m²) | 449 (46.3 m²) |

Most of the "all" figure is faces 1–8 mm apart. In a room, whose depth range is fitted from a 40 m near plane, they
do not fight.

These rooms are now clear: the monster room (17 → 0), Tralu's cave (16 → 0), the spider cave (8 → 0), the practice room
(17 → 1), the office (7 → 0 in the guard), the Otringal hotel (10 → 0), the sewer globe (8 → 0), the Wannie landing and
gallery (11 → 0), and many houses.

## Left as they were (listed in the test, with a ceiling)

- **p68_library**: the Blender kit's shelves are turned pieces, which settleKit does not move (about 0.2–0.7 m²).
- **sewer**: the slime decals are turned planes that lie on each other. The slab floor's pattern also runs across the
  slabs, as it did before.
- **nellhouse**: the slanted bars.
- **house**: one turned panel. Its 44.6 m "seam" is plank flooring.
- **schoolpractice**: one cushion on a turned piece (0.04 m²).
- **Bù temple rooms** (`butemple`, `bu_*`): 44 → 17 clusters. Their shells are in `temple161.js` (the temple agent's
  file) and were not edited.

## Files

New: `src/game/zfight1812.js`, `tests/zfight1812.mjs`, `tests/lib/zfight1812-shots.mjs`,
`tests/lib/zfight1812-places.json`.

Hooks: `props.js`, `rooms161b.js`, `props613.js`, `kitpack.js`.

Not edited: `desert*.js`, `bu70.js`, `temple161.js`, `park170.js`, `story/life165e.js`, `story/life165f.js`. Their
Kits still pass through `Kit.flush()`, so settleKit reaches them too, behind the switch.

## Test

`tests/zfight1812.mjs` runs on SwiftShader in about two minutes and covers 29 rooms. It takes the faces seen from each
room's camera and checks that no two faces in one plane that look different overlap by 0.02 m² or more, and that no
slab floor jumps half a tile along a seam. The listed rooms must not get worse than their ceilings, and
`?zfight1812=old` must still show the office seam and the practice-room fights.

Pictures: before|after on the RTX 4060 (High, 1920×1080) are in `captures/zfight-1812/`. office-mains is the owner's view: the chequer's half-tile jump below the rug and by the wall is gone. practice is the practice room; a still frame cannot show the flicker, so the test carries that one.
