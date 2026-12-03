# SWEEP-318: surfaces drawn on top of each other, the whole game

Status: IN PROGRESS (the final old/new runs are not in yet). Evidence: automated runtime only (SwiftShader, headless
Chromium), never a GPU or a person.

Branch base: `ccr-c1c2c4b9-dep6ed` at 19521330 (v217). The worktree branch was fast-forwarded to it (it was on the
repository's first commit).

## Baseline (19521330, before any change; extended tools)

| run | areas | failing clusters (≥ 0.02 m²) | seen flickering in the render check |
|---|---|---|---|
| interior-flicker, rooms | 148 of 148 | 17 | 4 |
| interior-flicker OUTDOOR=1 | 20 of 20 (Citadel in quarters) | 480 | 40 |
| overlap-sweep (b) coplanar | 152 areas | 4 open | (ray check, no render) |
| overlap-sweep (h) see-through layer in its surface | 152 areas | 9 open | (ray check, no render) |

## Fixed so far (all behind `SWEEP318`, `?sweep318=old` restores the old placement)

- Otringal railings: lengths laid end to end each drew their end posts (108 post pairs 0-1.4 mm apart). One post per
  spot (`props-esmer.js` railing `posts`, `zislands.js` `railPosts`, `engine/sweep318.js` `sharedPost`).
- Esmer dorm stair: the top tread inside the dais (493 px) not drawn; its collider kept (`esmer202.js` `steps` `inside`).
- Well: the cleft lining 1 cm out, arch blocks 1 cm proud, pipe end in the pier (110 px) (`wellworks.js`).
- School pin board 1 cm off its frame (`cschool.js`).
- Port-Belooga (p68) quay top 4 mm, pier deck 8 mm up, drawn only (553 px) (`principal68.js`).
- Desert bore lane: last dash off the ring (`desertdress.js`).
- Esmer 202 lid rim on the desert: inside the concrete's edge, its top and inner face in the concrete's planes
  (413 + 72 px): 6 mm over, 3 mm proud (`esmer202.js`).
- Travel boards (Citadel, Kesh, Zeelich): frame's back in the posts' back plane (91 px): 4 mm forward (`travel.js`).
- Ballastra leat: overlapping lengths of wall and coping (35 px): every other one 3 mm proud (`sweep318.js` `alt`).
- Ballastra wooden stair treads 4 mm inside their stringers (`ballastra/look.js` `stepsGeo`); gangway decks inside
  their stringers (`ballastra/gardens.js`, `ballastra/arches.js`).
- Ballastra lift chamber fenders 3 mm under the quay paving (`ballastra/harbor.js`).
- Desert old town: bridge stair side walls 3 mm out; hall merlons crossing at corners (`desertold.js`).
- Hamalayi vent: fractures 1 cm over the wet rim, both were at 2 cm (overlap-sweep (b), 4 open) (`hamalayi-finish.js`).
- Glass on plinths: Bazoo's display case, Otringal bar's aquarium: glass floor 3 mm into its base (`npcs179world.js`,
  `otrbar.js`); Citadel customs booth windows: glass back 2 mm into its board (`townlife.js`).
- Zeelich arcades: paving's front edge 3 mm behind the arcade wall (`zeelich.js`).

## Next actions (if this session stops)

Scratch: `$SCRATCH/s318/` (chain.sh a|rooms|out|ovl serves 8318 itself; fpcmp.py, cmp.py compare reports).
1. Fingerprint: old (`&sweep318=old`) differs from base in 27 areas, also untouched ones: run a second old print
   to separate animation noise from real differences.
2. chain.sh rooms, out, ovl (old then new); then the sheet and this document's final tables.
