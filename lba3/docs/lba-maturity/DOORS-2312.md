# DOORS-2312: every passage and door, looked at from the play camera

The owner, 23.12, playing v250: "We need an agent to go over all the passages and doors, because right now most of them
don't look good."

Stage 1 looks at each one and changes nothing in the game. Pictures: `tests/lib/doors2312-shots.mjs`, the game's own play
camera, Twinsen put on walkable floor in front of the passage. Evidence: automated runtime only (SwiftShader); the look
judged by eye from the pictures. He was placed there, not walked there. Whether a leaf moves is read in the source.

Grades: **good**, **small fix**, **rebuild**.

## The Temple of Bù

The game at `aab0f7f5c`, just after v250. 30 pictures (some doors shown both open and shut), three sheets: `temple-1.jpg` to `temple-3.jpg`.
6 good, 6 small fix, 16 rebuild, 2 (the maze) wait for the owner's decision.
Still to be photographed again: three of the temple's outside doors (the dig's gate, the ridge front, the park's low
door). The first pictures saw them from the side, so they are not judged here.

| # | room | the passage | leads to | grade | what is wrong | group |
|---|---|---|---|---|---|---|
| T01 | bu_well | pit in the floor | buhall (he falls) | small fix | the pit is a pale stone tray; nothing shows a drop | D |
| T02 | bu_well | rope up | the park | good | | |
| T03 | buhall | west door | the park | rebuild | flat black panel, though it is day outside; the lintel stands proud of the wall; a block hides its left half | A |
| T04 | buhall | north-east door | the ridge | rebuild | flat black panel, no daylight | A |
| T05 | buhall | stair down | butemple | small fix | the steps end at a wall; no opening at their foot | D |
| T06 | butemple | the cut | the dig | rebuild | the black panel stands free in the dark, half the lintel is missing | A |
| T07 | butemple | stair up, north-east | buhall | rebuild | seen edge-on: one post, no doorway, no steps | B |
| T08 | butemple | stair down, the court | bu_old | rebuild | steps and hole are hidden; a stub pillar in a square is all there is | D |
| T09 | butemple | steel doors, open | bu_ship | rebuild | near post cut to half its height, lintel hanging from one side; the leaves vanish instead of moving | C |
| T10 | butemple | steel doors, shut | | small fix | reads as a door; it hides him when he stands before it | C |
| T11 | butemple | service door | bu_cata | good | a leaf on a hinge; painted over on purpose (a puzzle) | |
| T12 | butemple | hatch in the floor | bu_cata, by ladder | rebuild | hidden behind the near wall, open or shut | D |
| T13 | bu_ship | steel doors, open | butemple | small fix | the hall's painted wall shows right behind the opening; the leaves vanish | C |
| T14 | bu_ship | steel doors, shut | | good | | |
| T15 | bu_ship | the craft's hatch | bu_craft | rebuild | a flat black slab leaning out of the hull; no ramp. **Off limits: the owner decides** | |
| T16 | bu_ship | water arch, a grille | shut | rebuild | the arch is cut away; the grille stands alone on the floor | B |
| T17 | bu_craft | the way out | bu_ship | rebuild | the frame is sliced lengthwise by the cutaway and opens on a wall | B |
| T18 | bu_craft | the crystal door | nowhere (a thing to read) | rebuild | **the owner's white rectangle**: a glowing sheet with two posts, the brightest thing in the room, and not a way | E |
| T19 | bu_craft | opening into the cabin | same room | small fix | a gap in a low wall, no frame | B |
| T20 | bu_cata | west door | butemple | rebuild | flat black panel; outside it is an iron door, inside a bare hole | A |
| T21 | bu_cata | east door | bu_old | rebuild | cut down to two stubs: no doorway to see | B |
| T22 | bu_cata | ladder up | butemple's hatch | small fix | open, the hatch is a flat white disc on the wall's top | E |
| T23 | bu_cata | keepers' door | same room | good | a plank leaf on a hinge | |
| T24 | bu_cata | painted hatch | same room | good | hidden on purpose; turns | |
| T25 | bu_old | west door | bu_cata | rebuild | flat black panel, lintel proud of the wall | A |
| T26 | bu_old | stair up, north | butemple | rebuild | black panel; the tour's sign covers it and the steps cannot be seen | A |
| T27 | bu_old | east door | the maze | rebuild | cut down to two stubs | B |
| T28, T29 | bumaze | both ways out | butemple | waits | photographed only | |
| T30 | the park | the well | bu_well | good | | |

### The causes

- **A. A black sheet for a doorway** (T03, T04, T06, T20, T25, T26). `T.portal` in `src/game/temple161.js` draws two posts, a
  lintel and one flat dark plane 25 cm behind them. No depth, no floor going on, no light, the same picture whether it
  leads to the desert at noon or to a catacomb. The lintel is higher and thicker than the wall it stands in.
  *Fix, in `T.portal`:* a real passage 1.5 m deep behind the frame (side walls, roof, the floor running on into it, darker
  inward), and one word for where it goes: `out` (daylight on the floor and in the passage), `up` or `down` (steps in the
  passage), `in` (dim lamp light). The lintel sits in the wall's own height.
- **B. The cutaway cuts the doorway too** (T07, T16, T17, T19, T21, T27). A doorway in a near wall is drawn in the wall's own
  cut material, so the camera's cutaway slices posts and lintel at knee height, cell by cell.
  *Fix, in `T.portal`:* a doorway in a near wall keeps its whole frame, thin enough to see him through, with a clear gap in the
  low wall, a threshold and the floor running on past it.
- **C. The steel doors** (T09, T10, T13). `T.steel` hides its leaves when opened. *Fix:* the two leaves slide into the wall
  beside them, the way behind is group A's passage, the frame is kept whole on S11's side.
- **D. Holes and stairs that do not show** (T01, T05, T08, T12). *Fix:* the pit goes dark with depth; the stairs get a dark opening
  at their end, a kerb and a lamp; the near wall by the hatch and the court's stair is lower there.
- **E. Glowing sheets** (T18, T22). *Fix:* the crystal door becomes a shut door: a dull, faceted crystal slab with depth, in a heavy
  hull frame with its lock, a faint light inside the crystal; so nobody takes it for the way out. T17, the real way out, gets the light.

One observation for the owner, no decision taken: the crystal door (T18) leads nowhere and is only read.
