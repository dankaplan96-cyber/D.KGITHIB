# SWEEP-318: surfaces drawn on top of each other, the whole game

Status: fixes in; the final old/new runs are below. Evidence: **automated runtime only** (SwiftShader, headless
Chromium, 960×540). Nothing here ran on a GPU, and no person played or looked at it.

Branch base: `ccr-c1c2c4b9-dep6ed` at 19521330 (v217). The worktree branch was fast-forwarded to it, because it was
on the repository's first commit.

Every change is on by default. `?sweep318=old` restores the old placement (`src/engine/sweep318.js` `SWEEP318`).

## Tools (extended, not new)

- `tests/interior-flicker.mjs`:
  - It already scans all 148 rooms (`ROOMS` registers every room). STRIPES-314 said it covers only the four rooms
    with authored light pools; that is not so.
  - `OUTDOOR=1` scans Citadel (in quarters) and every outdoor region. It uses the outdoor depth rule: a gap under
    `min(3 mm, max(0.5 mm, dz/0.6))`, where dz is the 24-bit depth step at 40 m with the 0.1 m near plane. That is
    about 1.6 mm.
  - The outdoor render check moves only the near plane (×1.05).
  - See-through layers (no depth write) are checked against depth-writing surfaces.
  - Equal polygon offsets on both sides cancel, so such a pair still counts.
  - `QUERY` runs old vs new; `ATTR=1 ATTR_DEPTH=n` names the call site that made each part; `SPOTS` works outdoors.
- `tests/overlap-sweep.mjs` + `tests/lib/sweep.js`:
  - New category (h): a see-through layer (decal, light pool, glow, water, ground mark) lying in its surface's plane.
  - `QUERY` runs old vs new.
  - (h) counts only faces drawn seen from above (material side, mirrored matrices). A glass case's floor faces down
    and is culled; (h) had counted it.
- Measures:
  - A failing cluster is an interior-flicker cluster of 0.02 m² or more.
  - The render check counts pixels inside a cluster that change between two frames whose only difference is depth.
    Rooms move the lens 2 cm; outdoors scale the near plane ×1.05.
  - Outdoors that nudge changes 9-18 px across the whole frame as noise. The px below are inside the clusters.

## Result (old = `?sweep318=old`, new = default; same build, same session)

| run | areas old / new | failing clusters (≥ 0.02 m²) | seen in the render check | px inside them | m² |
|---|---|---|---|---|---|
| interior-flicker, rooms | 148 / 148 | 17 / **0** | 4 / **0** | 603 / 0 | 6.6 / 0 |
| interior-flicker, `OUTDOOR=1` | 20 / 20 (Citadel in quarters) | 482 / **105** | 41 / **0** | 1272 / 0 | 31.75 / 4.79 |
| overlap-sweep (b) two surfaces in one plane | 152 / 152 | 4 open, 10 known / **0 open**, 8 known | (ray check, no render) | | |
| overlap-sweep (h) see-through layer in its surface | 152 / 152 | 5 open / 5 open (left, below) | (ray check, no render) | | |

overlap-sweep verdict: FAIL old (7 visual) and new (6 visual). The other categories are (a) through, (c) floating or
sunk, (d) into the ground, (e) paint on paving and (g) rock through masonry. They are the same old and new (open
counts 2, 12, 1, 2, 3); this task does not cover them. Nothing new appeared. (h) at the base, with the old rule, had
9 open: 4 were glass floors facing down (see Reverted).

Verdicts at the end:
- interior-flicker rooms: old FAIL (1 visual), new **PASS**. A re-run at HEAD (d6b74e6a), after the last fixes, also
  passed: 0 failing clusters.
- interior-flicker outdoors: **FAIL**, old and new.
- overlap-sweep: **FAIL**, old and new (above).

Last fixes, after the full outdoor run: Kesh roof parapet, frozen troughs, desert old-town steps, lintel and door
star. Desert and Hamalayi were re-run at HEAD: their 21 + 20 failing clusters dropped to 4. One is a desert step pair
whose tops are 1 mm apart; it never came into a view. Three are Hamalayi slab pairs, in view, at 0 px. So the
outdoor count at HEAD is about 105 - 41 + 4 = 68; a full outdoor run at HEAD was not repeated.

Per area, old → new: failing clusters, seen, px.
- Rooms: well 10, 2, 110 → 0. Esmer dorm 4, 2, 493 → 0. School 2 → 0. Bazoo 1 → 0. Every other room had none.
- Outdoors:
  - Desert: 79, 20, 593 → 21, 0, 0.
  - Otringal: 112, 2, 2 → 1.
  - Ballastra gardens: 86, 8, 45 → 2.
  - Ballastra arches: 91, 4, 4 → 16.
  - Ballastra harbour: 34 → 3.
  - Port-Belooga p68: 5, 2, 553 → 0.
  - Citadel 00: 2, 1, 3 → 0. Citadel 01: 9, 2, 58 → 4. Citadel 11: 7, 1, 2 → 5. Citadel 10: 16 → 16.
  - Hamalayi: 22, 1, 12 → 20.
  - Zeelich: 17 → 15.
  - Knartas: 2 → 2.
  - The other areas (Celebration, Lift dock, Mosquibee, Old watch, Orchard, Platform, Undergas) had none before or
    after.


## Before/after sheet

`captures/sweep-318/sheet.jpg` (automated runtime only, SwiftShader). Each row is one view, old and new from the
same spot. Its columns: the frame, then the pixels the depth-only nudge changed (red).
- Rows: Esmer dorm stair, Well, Esmer 202 lid, desert and Citadel travel boards, Port-Belooga pier, Citadel harbour
  shed, Ballastra gardens retaining wall.
- Esmer dorm, new: 8 px remained on a rail end post; fixed after the sheet (`rail()`), see the rooms re-run.
- Well, new: the red specks are silhouette edges moved by the 2 cm lens shift; none lie in a cluster.

## Fingerprint (static geometry, draw calls, programs)

`fp.mjs` (scratch) records, for Citadel and all 164 regions:
- a hash per static mesh (positions, world matrix, instance matrices, offset and depth-write flags);
- the draw calls, triangles and shader programs of one render.

Base (pristine 19521330) vs `?sweep318=old`, run back to back:
- Identical in 161 of 165 areas.
- The other 4 differ the same way between two runs of the same build:
  - Citadel, Zeelich and Ballastra cradles have animated meshes;
  - c3gallery drew 168 vs 167 calls in one frame.
- So old restores the old placement. At HEAD, old vs base: 162 identical, and only the 3 animated areas differ.

Old vs new, both printed at HEAD (d6b74e6a):
- Draw calls and shader programs are equal in every area.
- Triangles drop where duplicate posts and a buried tread are no longer drawn: Otringal 813388 to 806956, Esmer dorm
  30769 to 30489, desert -2.
- No new draw calls, lights or programs. Characters are untouched, and Twinsen is not changed.

## What was found and changed (by maker; every use of the maker)

Lift constants per kind (`src/engine/sweep318.js`):
- `FACE` 3 mm outdoors. The scan counts gaps under about 1.6 mm; 3 mm stays apart to about 71 m with the 0.1 m near
  plane.
- `ROOM_FACE` 1 cm. The room camera is about 90 m off, and gaps up to 8 mm count on walls seen edge-on.
- `LILY` 2 mm, for floating pads over each other.
- `ALT` = `FACE`, for lengths laid overlapping.

| where | what fought | fix | file:line |
|---|---|---|---|
| Otringal and every island railing (108 post pairs 0-1.4 mm apart) | lengths laid end to end each drew their own end post | one post per spot (`sharedPost`); colliders kept | `src/game/props-esmer.js:932-939`, `src/game/zislands.js:1850` |
| Esmer dorm stair (503 px) | top tread inside the dais, its top in the dais top | not drawn; its collider kept | `src/game/esmer202.js:269-277` |
| Well (110 + 30 + 20 px) | cleft lining, arch blocks, pipe end in the pier | 1 cm out / proud / in | `src/game/wellworks.js:15-16,107,111,180,257` |
| School pin board | drawings 5 mm off the frame | 1 cm | `src/game/cschool.js:96` |
| Port-Belooga p68 (553 px) | quay top and pier deck in one plane | quay 4 mm and deck 8 mm up, drawn only | `src/game/principal68.js:122-124` |
| Desert bore lane | last dash on the ring | that dash not drawn | `src/game/desertdress.js:432-438` |
| Esmer 202 lid rim on the desert (413 + 72 px) | rim top and inner face in the concrete's planes | 6 mm taller and 3 mm up (top 6 mm over, foot kept), `FACE` into the opening | `src/game/esmer202.js:189-191` |
| Travel boards: Citadel, Kesh, Zeelich (91 px) | frame's back in the posts' back plane | 4 mm forward | `src/game/travel.js:94-96` |
| Ballastra leat (35 px); desert hall merlons | overlapping lengths, side faces in one plane | every other length `ALT` proud on each side (`alt()`) | `src/game/ballastra/gardens.js:354-356`, `src/game/desertold.js:317` |
| Ballastra quay, plaza and terrace masses and their copings | side by side, side faces in one plane over the overlap | each grows 2 `FACE` over the one it overlaps (`grown()`); drawn only | `src/game/ballastra/gardens.js:207-209`, `src/game/ballastra/arches.js:170-172` |
| Ballastra gardens retaining walls (0.8 m², 74 px in one run) | front in the bank's front face | `FACE` out | `src/game/ballastra/gardens.js:375-377` |
| Ballastra wooden stairs (`stepsGeo`, every use) | tread ends in the stringers' faces, tread top in the stringer tops | tread 4 mm inside, stringers `FACE` lower | `src/game/ballastra/look.js:227-229` |
| Ballastra gangways | deck sides and ends in the stringers' outer planes | deck 4 mm in at the sides, 3 mm at the ends | `src/game/ballastra/gardens.js:462-463`, `src/game/ballastra/arches.js:555-556` |
| Ballastra lift fenders, counterweight cradle | fender tops in the quay paving; cradle end boards in the frame | 3 mm under; boards 1.2 m, not 1.4 m | `src/game/ballastra/harbor.js:176-177,360-361` |
| Ballastra spillway, aqueduct lining, beam heads | wall tops, lining ends and head ends in their neighbours' planes | 3 mm off each | `src/game/ballastra/gardens.js:326,392`, `src/game/ballastra/arches.js:404` |
| Ballastra lily pads | overlapping pads at one height | each `LILY` over the highest pad it overlaps | `src/game/ballastra/gardens.js:538-542` |
| Ballastra arch houses | floor band and vent disc in the wall planes | band 3 mm out on each side; vent 3 mm out | `src/game/ballastra/archhouses.js:148-149,189` |
| Desert old town bridge stairs | stair cheeks in the bridge's side faces | `FACE` out | `src/game/desertold.js:293-294` |
| Desert and Kesh parapets (three makers) | at each corner a wall's end lay in the other wall's outer face, and the rounded corners were one surface | `parapetWalls()`: front and back walls 5 mm short at each end, sides 2 cm short | `src/game/desertold.js:154`, `src/game/desert.js:674,794` |
| Hamalayi vent (overlap-sweep (b), 4 open) | fractures and wet rim both at 2 cm | fractures at 3 cm | `src/game/hamalayi-finish.js:379` |
| Hamalayi waystone (12 px) | band top in the stone's top | 3 mm lower | `src/game/story/depth.js:448` |
| Citadel harbour shed (52 + 21 px) | door and window frames in the wall faces | `FACE` into the openings | `src/game/harbourshed.js:67-69` |
| Island quay corners (6 px) | corner coping in the plane of the run's copings | 3 mm / 6 mm up | `src/game/island.js:629-633` |
| Kiosk hatch (citadel11) | hatch posts in the side walls | 3 mm in | `src/game/props.js:2633-2634` |
| Zeelich vault gables, arcades, gate cap | gable foot, arcade paving's front and brass cap in the walls' planes | `FACE` in / short / 6 mm wider | `src/game/zeelich.js:1473,1541-1542,2282` |
| Esmer-style piers (Otringal) | the geometry was cached by height to 10 cm, so a pier could take a height up to 5 cm off its own: its top met the coping's top | cached to 1 cm. This is more than a lift: every Esmer-style building's corner piers (Otringal, Knartas, Orchard, Platform, Undergas, ...) now stand at their own height, up to 5 cm different from before. The knob on a pier no longer floats or sinks (Source only: read from the code, not measured). | `src/game/props-esmer.js:1177-1179` |
| Bazoo's museum tunic | the belt's wall-side face sat 2.5 mm inside the tunic's | belt 1 cm thinner on the wall side; outer face kept | `src/game/npcs179world.js:84-86` |
| Esmer base rails (every `rail()`) | a rail run from a wall put its end post's face in the wall lining's face (Esmer dorm, 0.007 m², 8 px) | end posts `ROOM_FACE` in along the rail; collider kept | `src/game/esmer202.js:286-289` |
| Frozen troughs, Hamalayi (every `trough()`; 10 + 4 + 3 clusters) | the floor slab's sides and ends in the walls' outer faces | slab `FACE` inside them | `src/game/props-mountain.js:425-426` |
| Kesh roof parapet (a fourth parapet maker; 6 clusters) | as the parapets above | same shortening; collider kept | `src/game/keshlife.js:237-241` |
| Desert old-town plaza steps (9 clusters) | overlapping steps, side faces in one plane | `alt()` (tops left, 1 mm) | `src/game/desertold.js:303` |
| Desert old-town tower door (2 clusters, not rendered) | lintel faces in the jambs' faces | lintel `FACE` proud | `src/game/desertold.js:388` |
| Desert chin door star (4 clusters, not rendered) | the star on the dark reveal's face | `FACE` out | `src/game/desertold.js:434` |

Evidence per row: the rows with px measured them in the render check. They are automated runtime: the cluster is
gone in the new run. The rows without px were found by the scan as failing clusters (0 px in its views), and their
cluster is gone in the new run. These rows are Source only:
- the lily pads, the wooden stair stringer tops, the cradle boards, the vent disc and the aqueduct lining ends: no
  cluster of their own was measured before the change;
- the Esmer rail end posts: found at 8 px, and gone from the rooms run at HEAD (automated runtime);
- the desert lintel and door star: their clusters never came into a view (Source only for the visual effect).

Reverted because nothing was behind them: the glass moves at Bazoo's case, Otringal bar's aquarium, the Zeelich
arsenal case, the Citadel honey jars and the Citadel customs booth windows. Their glass floor (or back) faces away
from every view and is culled. (h) counted them until it learned the material side.

## Left, and why

Outdoors, the full new run left 105 failing clusters, and none of them changed a pixel. The render check counts a
pixel only where a cluster is in a view:
- 88 clusters were in a view (`screenPx` > 0) and showed 0 px.
- 17 clusters never came into a view. They were re-shot from their own spots (`SPOTS`), and 16 still could not be
  brought into view. These are **not rendered**: their 0 px is untested, not measured.
- Since that run, the last fixes removed 37 of the 105, all in the desert and Hamalayi (see Result).

| area | clusters | what | in a view? | why left |
|---|---|---|---|---|
| Ballastra arches | 12 | gangway planks against planks (one material) | yes, 0 px | same texture and colour on both faces |
| Ballastra arches | 4 | canal edge against rubble; quay stone against the 40 m deck; a roof hip (two colours); door wood | yes, 0 px | the canal water is cut by the rubble (a cut edge, not a tie); the rest are not traced |
| Citadel 10 | 16 | 7 textured pairs, 4 of them a 0.4 m fort wall against its 0.72 m pilasters; 5 + 1 inside merged meshes; 2 the fort's stone against itself; 1 a 0.28 m plaque on brass | the 4 wall pairs and the plaque **not rendered**; the rest yes, 0 px | merged: no attribution after `mergeStatic`; the wall and the plaque not traced |
| Citadel 11 | 5 | one merged mesh against itself | 4 yes, 0 px; 1 not rendered | unattributable |
| Zeelich | 11 + 4 | a merged mesh against itself; planks against planks | yes, 0 px | unattributable; one material |
| Citadel 01 | 3 + 1 | `quayPile`: two materials of one instance, 1 mm apart; a textured pair | yes, 0 px | inside one instance |
| Ballastra harbour | 2 + 1 | quay stone against deck planks; two crates | yes, 0 px | not traced |
| Ballastra gardens | 2 | a 1 m pier against a 0.3 m post (part 43/65) | **not rendered** | not traced |
| Knartas, Otringal | 2 + 1 | stone against stone | yes, 0 px | one material |
| Desert (at HEAD) | 1 | old-town plaza steps: tops 1 mm apart where they overlap | **not rendered** | the side faces are fixed (`alt()`); the tops are left |
| Hamalayi (at HEAD) | 3 | 0.2 m slabs in the kits `lhar` and `landing` | yes, 0 px | not traced |

Smaller clusters (under 0.02 m²) seen in the render check at HEAD:
- Rooms: 18 clusters at 1-3 px each, all present before the change too:
  - control-room posters (polygon offset, 2 + 1 px);
  - workshop and pump-room bench slats (2 px);
  - Knartas house 44_37 (3 px);
  - tavern, pharmacy, zcell, asylum, lighttop, Nara, Kesh house 3, Ballastra cradles and tunnel, goats (1-2 px).
- Outdoors: 3 at 1-2 px: a Hamalayi post, Ballastra gardens deck boards (a pair inside one part).

These are real, small, and the next in line.

overlap-sweep (h), what is left:
- Kesh pump and tunnel: a plane with polygon offset lies 2 mm over a box. interior-flicker counts it as offset and
  sees 0 px.
- Three cut edges, each a layer under its surface by more than 2 mm, hidden there, not a tie: the Wanniemine landing
  pool, the c3core shell and the Ballastra canal.

## Saves, colliders, text

- No collider moved:
  - The esmer202 tread keeps its collider.
  - The p68 quay and pier, the masses, the retaining walls and the lily pads are drawn only.
  - The stuck tools were not needed: no collider or walkable surface changed.
- Old saves: no save field is touched, and nothing new is saved.
- No player-facing text was added, so no Hebrew was needed.
- No original LBA1/LBA2 files were used.

## Not verified

- Nothing ran on a GPU or was seen by a person. SwiftShader's depth buffer and rasteriser stand in for real hardware.
- Night (`STATE=night`) and quest states other than the chapter 1 start were not scanned old vs new.
- Cinematic cameras with close near planes are covered only as far as the rooms scan's close-up lens reaches.
