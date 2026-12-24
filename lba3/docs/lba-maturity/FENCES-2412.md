# FENCES-2412: fences that do not reach or do not join

24.12, the owner's question ("do the fences reach the end and join as they should?"; registry row 550). Looked over: the
isles, Principal Island, Citadel, Zeelich, the Desert, the Hamalayi, Ballastra's harbour and gardens. Not the rooms.

**How:** every low, thin solid box (0.45-2.3 m high) counted as a stretch of fence; an end with nothing solid within 12 cm was
listed, seats and stalls sorted out by size, the rest looked at in close pictures. What is drawn but not solid was not
measured. Pictures only: nothing was walked. Read before the merge with 23ac86f34.

Positions: world x, z. **Mended on the owner's yes (24.12), on `cloud/fences-2412`; `?fences2412=old` gives the game before.** Test:
`tests/fences2412.mjs` (places 2, 3, 6, 7 and 8; `OLD=1` finds the old faults).

What was done, by the table's numbers:
- 1 temple park's balustrade: a post at every change of height; the sunk leaf of rail out, a post at that side of the way in.
- 2 the three stone walls: two now, one straight out from each pillar of the gate.
- 3 Citadel: each piece was turned away by the end of the one before it (island.js `fit`); laid as runs with posts at ends and
  corners. The yard's north side stands 0.7 m south of the tree that was in it.
- 4 gone with row 545. 5 what is left of that fence ends at the water's edge; between it and the quay is water: left.
- 6, 7, 8 Zeelich's isles: `joinFences` (fences2412.js) carries lengths of one line or corner to each other on every isle; the
  lengths that led nowhere are out. The Platform's fence round the company's tower is on one line, its corners closed.
- 9 the gap is the way through to the hay (tests/p68-s7b.mjs walks it): a gate with an open leaf, not closed.

| # | Where | What is seen | Suggested |
|---|---|---|---|
| 1 | Temple park (Desert), its white balustrade by the grass, about (3444.6, -61.5) | a short thin stretch sunk in the sand against it; the balustrade itself breaks in height. Likely the owner's "stops in the middle"; not confirmed | take the thin stretch out, one post at each change of height |
| 2 | Temple park, before the gate, about (3454, -52.6) | three short stone walls that meet neither each other nor the gate | join them to the gate's sides, or take them out |
| 3 | Citadel, the white picket fences by the houses, about (-42, 75) and (-95, 22) | short panels side by side, not in one line, open corners | one run with shared posts and closed corners |
| 4 | The Desert, the reed fence at (3328.5, 14.5) | climbs the rock in high steps. The head's row 545 took the ridge's reed fence out: look whether this is the same one | look again first |
| 5 | The Desert, the reed fence by the water, about (3331, -17.6) | ends a few metres before the quay | carry it to the quay |
| 6 | Otringal, the teal rails by the garden, about (1891, 1841.5) | separate panels, double posts, some standing across the yard | one run along the edge; the cross ones out |
| 7 | Knartas, the flags' fence, about (2249.5, 1784) | one panel sticks out and leads nowhere | take it out |
| 8 | The Platform, about (3921, 1833) | one panel alone in the grass | take it out |
| 9 | Principal Island's east field, about (5299, -2433) | two wooden fences do not meet, about 2 m open | join them |

(In the picture sent to the owner 4 and 5 are one place, so it has eight.)

Mended already, a fault of STRAIGHT-2412's own: the hill railing's bars on Principal Island hung a metre low at the north-west
corner (c87ecd9e).

Open for a later look: posts floating or sunk, runs up a rock in steps, runs that guard nothing or that he walks through.

**Checks (24.12).** Pass: fences2412 (new), isles1912 i1a, knartas and platform, desert1812d6, desertfix2312, p68-s7b, citadel-polish1
and 2, zeelich-doors, places164 desert and isles, edges613, straight2412. Fail the same without the fences: desertfix2012 2,
park170 2, citadel-structures 1, zeelich-life 1, worldfit 2. stuck-sweep over the areas touched: one wedge of ours (Otringal, the
rail's end by the first table, 0.81 m) filled in notch613.js; the rest are there without the fences too. The posts of two
lengths that meet are one post (they stood in each other).
