# NOTCH-613: the known list's notches outside bumaze

Continues WEDGE-613 (the user's 8.12 "stuck" / "walks into a wall"). Every open entry of
`tests/fixtures/stuck-sweep-known.json` outside bumaze was swept again on this build, judged real (he is held or can
be) or harmless, and the real ones fixed. Everything new is behind one switch: `?notch613=old` gives the old build.
Saves are untouched (no save fields).

Evidence: Automated runtime only (SwiftShader). No play by hand.

## How

- `src/game/notch613.js`: a short table per area of three kinds of fix, added after the area is built and before
  its chamfers (`regions.js finish()`):
  - `plug`: a 0.42 m fill post in the notch between the two solids that make it (unseen, not stood on, no camera
    or ball hit, on only while both solids are);
  - `slot`: the physics' own `closeSlot` between the two solids (a slot narrower than the hero);
  - `box`: an unseen fill box over a prop group's footprint, reaching well into the wall behind (a fill face flush
    with a wall's face pushes him into the wall from its far half; the pushes cancel and he stands in the seam).
- Props moved flush instead where that is the cause:
  - the well's ledge (`wellworks.js`, `interiors.js`): the ledge runs wall to wall (it stopped 0.4-0.6 m short, a
    crack he dropped into from its top) and its two corner blocks stand in the ledge's corners;
  - the wizards' star chest (`wizards.js`): against the back wall (0.68 m nearer);
  - the room planner (`ihomes.js snug()`): a piece by a wall slides along it to close a gap of 0.05-0.9 m to the side
    wall, the next piece or a pilaster;
  - pilasters of the Esmer rooms (`zhomes.js`) get a collider (they were drawn only; the planner's pieces could
    leave a slot beside the unseen post's spot).
- Citadel is built before the areas: its fixes are added when `Regions` is made. The isles' fixes stand by set
  dressing and nature props that the game's hook puts after the build: they are added after that hook.

## Table

Held: a 30° turn does not free him. Real: he is held (or a gap narrower than him with floor beyond). Stale: a full
sweep of the area on this build does not find it. Angles 60-75° are listed by the sweep, not judged.

| Area | x | z | Verdict | Done |
|---|---|---|---|---|
| well | 1077.9 | -6.75 | real, 0° held: the crack between the ledge's end and the wall | ledge runs wall to wall |
| well | 1077.87 | 4.42 | real, 4° held: a slate block 0.6 m off the ledge's corner | block moved into the corner |
| well | 1081.5 | -5.67 | real, 54° held: rock by the block | plug |
| well | 1098.8 | -6.68 | real, 32° held, slot: crystals, rock and block on the north wall | fill box to the wall |
| well | 1101.01 | -5.95 | real, 33° held, slot | fill box; plug by the fallen pillar |
| well | 1100.94 | -6.64 | real, 13° held | fill box; slot pillar / round rock |
| workshop | 1503.58 | -0.25 | real, 29° held: the stand's front pole 0.76 m from the wall | footprint fill to the wall |
| workshop | 1497.31 | 2.37 | real, 14° held: stool between bench and cabinet | plug |
| lighttop | 1602.46 / 1600.33 / 1600.28 | -0.89 / -1.05 / -1.68 | real (47°, 32° slot, 58°): stair rail by the tower wall, pedestal, cabinet | three plugs |
| c3deep | 1909.7 | -1.91 | real, 24° held: barrels 0.8 m apart | slot |
| condB | 3753 | 4.2 | harmless: flat 0° seam, not held (out 1.74 m) | kept on the list |
| school | 5607.28 / 5609.06 | -11.89 | real, 33° held, slot: star chest 0.68 m off the back wall | chest against the wall |
| school | 5601.66 | -8.14 | real, 5° held: the stair's two posts 0.55 m apart | slot |
| nellhouse | 7797.03 | -4.73 | real, 6° held: lamp stand 0.83 m from the shelf | plug |
| ih_otringal_3_m59 | 10552.66 | -802.09 | real, 0° held: a piece beside a pilaster | pilaster collider; planner slides the piece flush |
| ih_otringal_55_m47 | 10749.97 | -803.2 | stale (not found before or after) | removed |
| ih_otringal_52_m60 | 10952.09 | -802.17 | real, 0° held: bed 0.8 m from the jar shelf | plug (the bed may not move: bedSide rule) |
| ih_knartas_44_37 | 10652.78 | -947.81 | real, 0° held | planner slides the piece flush |
| ih_ham_lhar3 | 10748.29 | -1050.11 | stale | removed |
| bl_kiln | 3905.12 | -4600.53 | stale | removed |
| bl_house | 4002.25 | -4603.15 | 66°, listed, not judged | removed (not a judged notch) |
| bl_arches | 2995.7 | -3802.6 | real, 59° held: stair rail 0.6 m from a low wall's end | plug |
| isle_otringal | 1891.24 | 1841 | stale | removed |
| isle_otringal | 1918.43 | 1846.0 | real, 37° held (new on this build): thin post and a chamfer | plug (after dressing) |
| isle_knartas | 2254.97 | 1813.28 | real, 8° held, slot: small rock 0.79 m from the big one | plug (after dressing) |
| isle_knartas | 2270.77, 2247.31, 2243.81, 2270.68 | 1834.36, 1821.08, 1821.08, 1838.61 | stale | removed |
| isle_platform | 3909.89 | 1787.75 | real, 58° held: post 0.23 m off a house wall | plug (after dressing) |
| isle_platform | 3926.33 | 1803.35 | harmless: flat seam between two sunk crates (STUCK-288) | kept |
| isle_undergas | 3252.54 | 1746.9 | harmless: the same crate seam | kept |
| isle_celebration | 2893.51 | 1809.32 | not judged: only on chapter 10's save | kept |
| citadel | -82.78 | -81.34 | real, 46-53° held: depot wall and the stair rail (posts 0.33-0.56 m over the rising ground) | **not fixed**: a round fill and a square one each moved the pocket along the rail (23-31°); kept |
| citadel | -46.81 | 12.66 | real, 58° held: lamp post and barrel 0.61 m apart | slot |
| citadel | -66.55 | 43.99 | 65°, listed, not judged | removed |
| citadel | 16 others (STUCK-SWEEP 30.11) | | stale: a full Citadel sweep (38,507 cells) does not find them | removed |

Known list: 143 → 94 entries (bumaze 89, condB, isle_undergas, isle_platform seam, isle_celebration, Citadel depot).

## bumaze

Not judged one by one. Its 89 entries are corridor stops: the full sweep's bumaze notches are all under 25° (the maze's
own corridors, kept as designed); none of 25-60° is held. No change.

## The asylum store's south rim

Not real in game. The rim is a 1.30 m wall-marked box above a 0.43 m floor, with ground at -6 beyond it; WALL512 stops
a jump whose feet left more than a step below a wall's top, and nothing standable stands within a step of it.
`tests/notch613-rim.mjs` (826 jumps: Athletic and Normal, 7 headings, 3 run-ups, along the south and east rims):
default PASS (0 on the rim, 0 below the floor); `QS='&wall512=old'` FAIL (129 end on the rim). No change made.

## Results

Stuck sweep, `SERVE=1 KITS=1`, rooms `ONLY=well,workshop,lighttop,c3deep,condB,school,nellhouse,ih_otringal_3_m59,
ih_otringal_55_m47,ih_otringal_52_m60,ih_knartas_44_37,ih_ham_lhar3`:
- before (the branch's base): PASS on the old list, 28 notches, the entries above reproduced (well 6, workshop 2,
  lighttop 3, c3deep, condB, school 3, nellhouse, ih ×3).
- after: `VERDICT: PASS` on the new list. well, lighttop, school, workshop: only 60-75° corners left (listed, not
  judged); c3deep, nellhouse and the five homes: 0 notches; condB the kept seam.

Citadel, whole (`ONLY=citadel MAXMS=1500000 SAMPLESMAX=20000`, before the fixes): 38,507 cells, 0 trapped, 12 notches;
of the 19 old entries only (-82.78, -81.34) and (-46.81, 12.66) held, (-66.55, 43.99) at 65°.
Patch `ONLY=citadel AT=-45.8,12.7 MAXR=12`: default `citadel: 1457 cells ... 0 notches`, `VERDICT: PASS`;
`QS='&notch613=old'`: `NOTCH citadel (-46.81, 12.66) y 2.3 local null 58° x4 HELD esc 0.01`, `VERDICT: FAIL`.

Ballastra and the isles (`ONLY=bl_arches,bl_kiln,bl_house,isle_otringal,isle_knartas,isle_platform,isle_undergas`):
bl_arches 0 notches, bl_kiln 0, bl_house the 66° corner (listed); isle_otringal (1918.43, 1846) gone once its plug was
added after the dressing. Then `ONLY=isle_knartas,isle_platform` (their plugs after the dressing): `VERDICT: PASS`;
isle_knartas 1 notch (2259.74, 1825.45, 60°, listed), isle_platform 2 (75° listed; the kept crate seam). Before, on
this build: `NOTCH isle_knartas (2254.97, 1813.28) y 2.9 ... 8° x2 HELD THROUGH-GAP` and `NOTCH isle_platform
(3909.9, 1787.71) y 2.72 ... 58° x1 HELD`.

Pictures: `captures/notch613/sheet.jpg` (before `?notch613=old` left, after right; top-down, white solids, orange
unseen fills), from `tests/notch613-shots.mjs COLS=1 TOP=6` both ways (21 captures each, PASS) and
`tools/notch613-sheet.py`. Looked at: the whole sheet. Not run (credits, the coordinator's call): the A/B sweeps with
`notch613=old` for the rooms and isles, `dialogue-check`, `doors613`, a full rooms sweep for the pilaster colliders.
Registry row: 306.

The asylum rim: above.

Not judged: bumaze's 89 one by one; isle_celebration (chapter 10's save only); Citadel's 60-75° corners and the rest of
the game outside the touched areas' sweeps.
