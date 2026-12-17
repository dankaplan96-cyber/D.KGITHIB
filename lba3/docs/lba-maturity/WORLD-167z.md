# WORLD-167z — Zeelich's open world in order against LBA2

The owner, 17.12: "I want to make sure that in the open world everything is in the right place and not just thrown
around — compared to the original LBA2." The scout report world167b (overhead tiles and crops of LBA2's isles against
ours) listed what stood wrong; this pass fixes it in the order given.

All of it is behind one switch, `src/game/world167.js`: on by default, **`?world167=old` gives every isle exactly as
before** (checked: a fingerprint of all nine isles as built — meshes, vertices, a hash of their positions, doors, pad,
lift — is the same for the code before this pass and for `?world167=old`). Nothing is saved, no flag is added: an old
save loads into either world. Celebration is not touched. No new characters, no text added.

The fixes are written at their cause in `src/game/zislands.js` (each style's `w167` entry: a layout move of the
original's objects, a pad kept, a door kept; three new shapes `obench`, `pdrum`, `pile`) and two pieces in
`src/game/props-esmer.js` (`mineAdit`, `liftFrame`).

Pictures (before = `?world167=old`, after), RTX 4060, High, 1920×1080, by day, a fresh profile:
`captures/world-167/zeelich/*.jpg`.

| # | Where (isle, local m) | What was wrong | What it is now | Against LBA2 | Twelve years later |
|---|---|---|---|---|---|
| 1 | Otringal plaza (-5.0, 1.4..2.2), and the three other pairs (-9.6/-8.9, -34.7), (-35.7/-34.9, -13.2), (9.0/9.8, 37.1) | The original's long low pair (bodies 22 seat, 21 back) drawn as tilted brown rocks: a lump before the fountain | A level stone bench (two stone ends, a stone middle, a four-plank seat) with a waist-high stone planter trough behind it, a tiled band toward the seat, planted. Faces the way the original's seat faces (the plaza's toward the fountain) | Same places, same footprint (3.06 m long, seat 0.65 deep, back 0.93), same facing | One seat plank is newer and lighter than the rest: mended, not replaced |
| 2 | Otringal palace court (46.8..59.4, -47..-66) | The original's round palace drums (bodies 37/42, 3.3 m across, 8.15 m) drawn as thin beige spikes (OTRINGAL-37/ISLES-BAR had slimmed them so the lanes stayed open): the court read bare and spiky | Round plastered drums with a tiled foot, a string course, small arched windows in two rows, a stone cornice and a domed cap in the town's colours, on a plinth down to the stepped paving. The two in the open corners (57.4, -54.0) and (52.0, -66.3) at their places; the two in the lanes set against the clerk's house (39) as engaged corner towers, (47.45, -47.85) and (48.75, -50.6), so the clinic's lane keeps 2.1 m (it was two 1 m gaps). The one on the big family's door stays unbuilt (as before); the one inside the clinic's hall is the hall's | Four of the six drums at full height, two moved ≤ 1.6 m: ~80 % | The drums kept, their caps the town's patched tile |
| 3 | Platform mine (24.5..27.5, -9.5) | The mine's mound read as a bare boulder from the north-east, where one arrives from the lift | Its north face has the old drift: a timbered adit, boarded up (one board new), its lantern still lit, a stub of its rails with two sleepers; a vent pipe out of the mound's top. The west mouth, its rails, ore cart, board and the Wannies' spots are unchanged | The original's mine is a worked hillside; ours now has a working face and an old one | The first drift worked out and boarded; the miners' lantern still hangs by it |
| 4 | Undergas east slopes; Platform chapel court (37.8..44.7, 34.9..39.6) | Undergas: nine 2.7–3.9 m gas jars scattered over the slopes and a hilltop, far from any path. Platform: the original's bell-tower pieces by the chapel (87–90) drawn as 5–6 m orange jars hanging up to 14 m in the air, with rocks over them | Undergas: the four that stand together on the flat by the lookout (19.5..26.2, -5.6..3.1) kept as the works' jar yard; the five strays (slopes, hilltop) left out. Platform: the hanging jars and rocks left out; our bell frame (38.3, 29.8) is the chapel's bell | Undergas keeps the original's group at its place; the Platform's bell tower is the bell frame | The gas works' spare jars brought into one yard |
| 5 | Lift Dock (0, 3.55) and (-7.65, 3.1) | The original's two 11.3 m steel lift legs and their girders missing: our lift tower stood alone on the deck | Two steel legs either side of the tower at the original's x (−7.65, 0), each two riveted I-columns with ties and cross-bracing above head height (the lowest panel open), a girder across the front at the original's 10.42 m, header girders at 18.07 m on which the winch house sits. Colliders on the columns only; the lever, the cage's front and WEDGE-612's crate stay clear | The original's numbers (height, x, girder height); our style | Rusted, two plates patched on, one brace replaced by a timber |
| 6 | Knartas harbour quay (-16..-12, -33..-22); the four sheds south of the lane (7.3, -38.1), (9.4, -31.6), (33.4, -33.1), (37.4, -29.2) | Seven jars scattered over the quay east of the basin; four sheds set 3 m over the slope on rock our ground does not have (plinths 4–5 m, hanging, no door side) | The jars in one group of two rows by the basin's east end, 3 m from the edge (the edge and the skiffs' tie points clear). The sheds set down on the slope (the mean of the ground under them), on main ground, their fronts toward the lane or downhill; they are 2.1 m tall, so stores with no door, as before | Same jars, same sheds, grouped / grounded | The harbour's jars stacked ready for the boats |
| 7 | Knartas basin (-33.3, -27.9) | The original's 14.6 × 8.9 m object in the basin, ours a 3.7 m-high barge | It is a vessel (it stands in the water), so the moored barge is raised toward the original's height: hull deck 3.6 m over the water, its wheelhouse and masts to ~9 m | Toward the original's 8.9 m | — |
| 8 | Platform pad lane (16.7..25.7, -48..-42); the piles off the west shore (-33..-17, 33..48) | The tower's two side pilasters (27, 28) hang past its base; ours drew the hanging slivers on 6.6 m rock plinths, one of them a rock column that narrowed the lane from the pad to 2 m. The original's fifteen 3.2–4.8 m posts at its sea level off the west shore missing | The slivers left out: the lane is its full 7 m; the tower's door stays on its south face toward the pad (S.w167.face), the shuttle lands where it did (S.w167.pad). The posts drawn as weathered timber mooring piles driven down into the gas, iron bands and caps, each roped to its nearest | The original's posts at their places and heights | An old mooring stage in the gas, its piles still roped |
| 9 | Otringal cliff texture streaks; hub trees on the deck rim | — | Not done (low priority; no clean fix in this pass) | | |

## Kept working

- Every door, the lift's lever and front, the Wannies' mine spots reached from where he lands before are reached now, on
  Otringal, Knartas, the Platform, the Lift Dock and Undergas (a flood fill of where he walks and drops,
  `tests/world167z.mjs`); Otringal's high town checked by a second fill from the clinic's door.
- The landing spot and the pad are unchanged on every isle (the Platform's and Knartas's planner would otherwise have
  chosen another pad: `S.w167.pad` keeps the old one).
- The Platform tower's door (platform-27--38) stays on its south face.

## Tests

- `tests/module-parse.mjs`
- `tests/world167z.mjs` (new, short: both worlds in one run)
- `tests/zislands.mjs` (Zeelich's isles: every isle loads, the shuttle there and back, walking, edges, traps, save)
