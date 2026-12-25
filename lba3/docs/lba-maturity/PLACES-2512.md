# PLACES-2512: things that stand in an odd place, and fences he walks through

The owner, 25.12: check the fences that were left (registry row 550), and lamps or things standing in an odd place, in
the middle of a path or a corridor. Listed first; then the owner's "yes" to all 12, and
they are mended (below). One switch, on by default: `?places2512=old` is the game before it.

## How

- `place-scan` over every room and outdoor area (float, sunk, door lanes, paths, facing), on becce96f.
- All solid things of 186 areas: small ones with a wall or a large piece on two opposite sides and the way running on
  past them; near a door's landing; within 1 m of a Citadel path. About 460 spots photographed and looked at; the
  suspects again from further off and from the side.
- Every drawn railing and fence compared with the colliders; those without were walked at, first by the physics' own
  step, then by keys (ArrowUp) at 13 places.
- Thin railing ends in the rooms (58 spots): all end at a stair, a gate or a post. Nothing to mend.

## Found

| # | Place | What | Measured |
|---|---|---|---|
| 1 | Otringal, the terraces' green railings (x 1873, z 1782 to 1818; z 1772, x 1890 to 1914; z 1827, x 1890 to 1914; single lengths at 1914, 1778 / 1834 / 1868) | he walks through them and falls | by keys: 13.0 to 7.7 at (1873, 1810); 12.7 to 7.9 at (1894, 1827) and (1911, 1827); 18.9 to 13.5 at (1897, 1772) |
| 2 | Knartas, the flag fences (2272.4, 1788 to 1790; 2233.8, 1765 to 1767) and lengths by the harbour steps (2204 to 2207, 1781) | he walks through | by keys at the first two; by the physics' step at the steps |
| 3 | Ballastra, the rails on both sides of the quay's stair (3006.5 and 3009.8, -2989.2) | he walks through, onto the steps | by keys |
| 4 | Celebration, the lamp between the house and the tower (2886.3, 1800.9) | in the middle of the way | 1.48 m and 1.68 m free beside it |
| 5 | Desert Island, two bare poles on the quay behind the house (3337, -20.6 and -16.4) | in the middle of the way. It is a washing line by Old Hanna's lodging; its cord was too thin to see | 2.19 m and 1.69 m free |
| 6 | Citadel, the rock before the little jetty (-86.0, 92.3) | on the path's line, at the jetty's foot | 1.26 m across |
| 7 | Otringal, a flower tub on the bare cliff (1899.8, 1878.3) | alone on a slope, nobody's; one side 24 cm in the air | place-scan |
| 8 | Esmer hangar (13407, 3.2) | a sheet standing on its corner, leaning on nothing | |
| 9 | Office, the map table's two chairs (1202.1 and 1203.8, 8.8) | their backs to the table | 179° and 163° away |
| 10 | Office, the standard lamp (1199.5, 10.9) | in the middle of the floor | 2.98 m and 1.98 m free |
| 11 | Wizard's tent, a candle stand (5399.6, 5.6) and a cupboard on the corner of the carpet's step (5404.1, -3) | in the middle of the floor | 1.28 m and 1.88 m free by the candle |
| 12 | School, a candle stand (5608.5, -15.6), the yard's lantern (5584.6, 4.9) and three sacks (5590.4, 6.9) | in the middle of the floor and the yard | 1.98 / 1.88, 2.78 / 2.18, 1.85 / 1.75 m free |

Cause of 1 and 2: `zislands.js`, `small()`: a small thing beside a steep cell gets no collider, because a slide was once
held against one. A terrace's edge is always beside a steep cell. A mend must keep the slide free from below and must not
shut the Platform house's door (3906.9, 1757.2; SMALLFIX-27-11).

## Mended

| # | Now |
|---|---|
| 1, 2 | the railings are solid beside a steep cell too, from their own foot up, on Otringal and Knartas only (`places2512.js` railSolid) |
| 3 | the two rails are solid |
| 4 | the lamp stands at the tower's foot |
| 5 | the line is 1 m nearer the quay's wall, its cord thicker with pegs on it; the washerwoman's marks go with it |
| 6 | no boulder at the jetty's foot |
| 7 | no tub on the cliff |
| 8 | the hull panel leans on the crates, as it was meant to |
| 9 | the chairs face the table |
| 10 | the lamp stands at the wall, by the plant and the map |
| 11 | the candle stands at the south wall, the cupboard at the north wall |
| 12 | the two stands behind the masters' table are at the back wall; the lantern is at the yard's west wall; the sacks are beside the deliveries |

`tests/places2512.mjs`: he walks at 11 railings by keys and is held; the ten ways are clear. `OLD=1` finds every fault
as it was.

The neighbours' suites (24): 20 pass. The other four (desert1812d2 6, life165g stepping off the line, stuck-sweep's seven
wedges, place-scan) fail the same without this change. stuck-sweep: nobody trapped; five new narrow spots by Otringal's
railings, each walked out of by keys from every side.

## Looked at and left

The Citadel garden's four corner lamps (a set, 0.7 m off the garden's wall, 3.8 m free); signs that speak of the way (the
temple's, the asylum's, the baths'); braziers and lamps in pairs by a door or a throne; the old sewers' lamps, 0.4 m off
the wall; the bar's cactuses round the dance floor; the terminals' plants at the ends of the seats; Platform's sunk
fences (footed below the paving on purpose, FENCES-2412). The pillar box with a red light in the temple's ship hall
(12877.9, -1723; 0.96 m free on both sides): what it is for was not found.
