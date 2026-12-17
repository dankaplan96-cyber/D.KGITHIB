# BUILD-169: buildings that stand in a logical way (17.12)

The owner (17.12): an agent that makes sure every building stands in a logical way: where the door faces, columns, and so on.

**Scope:** every building and structure in the open world of chapters 1 to 4. That covers the Citadel, Desert Island, the
Zeelich hub and the Zeelich isles Otringal, Knartas, Mosquibee, Undergas, Platform, Lift Dock, Orchard and Oldwatch.
Left out: the Celebration figure and temple (branch `local/celeb-166`) and everything first reached in chapter 5 or later.
Not redone: `local/world-167t` (Citadel and Desert), `local/world-167z` (Zeelich) and `local/edges-168` (in progress).

**Switch:** `?build169=old` gives today's world exactly. The code is `src/game/build169.js`, plus a guarded line each in
`zislands.js`, `island.js` and `containers.js`. Every door keeps its id, place, facing, trigger and destination.

## How the survey was done
The survey scripts are outside the repo, in `setup/build169/` (`survey.mjs`, `analyze.mjs`, `sides.mjs`, `mosq.mjs`).
- Every door was checked: 236 entries, 145 after merging the same door listed twice. That includes live doors, shut doors,
  quiet613 marks, Zeelich's closed doors and the house doors. For each one the survey recorded the side it faces, the
  ground at 0.8, 1.6, 2.5 and 3.5 m out and ±0.6 rad, steepness, water, blocking colliders and the threshold height.
  It also flooded the walkable ground from 1.2 m out to see where the door can be reached from.
- Every building with a shut door was checked on all four sides, to see which side has walkable ground.
- Stair colliders were grouped into flights, and both ends of each flight were checked against the ground.
- Columns, posts and stilts were checked from the drawn parts (via placerec): any that float, carry nothing or pass
  through something.
- Then every flagged place was looked at (the contact sheets are in `setup/build169/shots/`), from above and from low.
  Most column flags turned out to be noise: pier piles standing in water, roof parts, the lift dock's stilts that go
  down into the clouds, the depot fence on its deck.

## Findings (sev 3 = makes no sense, 2 = clearly wrong to the eye, 1 = odd but it reads)
| # | where | what | sev | done |
|---|-------|------|-----|------|
| 1 | Mosquibee, the two HONEY curing cells (`mosquibee-37-38`, `mosquibee-32-26`) | The cells stand on a ledge 7 m above the hive terrace. Their sealed doors face the slope: 1.6 m of level ground, then a drop nobody could climb. You could not walk to either door from anywhere. | 3 | **fixed** |
| 2 | Otringal, the harbour store's arched door (`ih_otringal_m55_m15`, 1849.6, 1785.3) | Four stone planters with frond trees (a 2.3 m square) stood 1.7 to 3.5 m in front of the door. The way in was a 1.5 m slot. | 2–3 | **fixed** |
| 3 | Otringal, door `ih_otringal_m49_55` (1853.8, 1854.8) | A stone slab on brass posts, 1.9 m up (a ledge off the slope), covered half the doorway. Its edge and two posts stood 1 m in front of the door. | 2 | **fixed** |
| 4 | Citadel, the barred door at the north mouth of the fort passage (`passageN`, the KEYS-CLOVER gate) | The step off the landing's front led into a 2 to 4 m drop down the sea cliff. | 2 | **fixed** |
| 5 | Zeelich hub, `depot-shed` "PROJECT STORES" | A red container stands 2 m in front of the closed door. It reads as a delivery waiting to be unloaded, and 2 m stays clear. | 1 | left |
| 6 | Otringal `ih_otringal_4_26` | A shuttle pad about 2 m in front of the house door. Pads are routes. | 1 | left |
| 7 | Platform `platform-27--31` (BUILDING COMPANY) | Seen from inside the lift tower, the tower's frame seems to cross the door. The tower actually stands 2.4 m out and the door is clear. | 1 | left |
| 8 | Desert `buhall`, `monsterroom` | The threshold sits 0.5 m above or below the ground, but the steps around it work. | 1 | left |
| 9 | Platform `platform-50-46` | The door is at the edge of a terrace, but reachable. | 1 | left |
| 10 | Knartas, the houses on brick plinths over the cliff (2250, 1842) | The plinths hang down the cliff, but they read as foundations. | 1 | left |
| 11 | Mosquibee `ih_mosquibee_26_15` (the keepers' hall) | The door's yard is a small ledge (about 4 m). By design it is reached only by the honey hoist (ISLES-BAR). | — | as designed |

Counts per area, sev ≥ 2 / sev 1:
- Citadel: 1 / 0. Desert: 0 / 2.
- Zeelich hub: 0 / 1. Otringal: 2 / 1. Mosquibee: 1 / 0. Platform: 0 / 2. Knartas: 0 / 1.
- Undergas, Lift Dock, Orchard, Oldwatch: 0 / 0.

The stairs check flagged 2 Citadel flights, at (-42, -4) with 2 steps and at (-107.5, 94) with 5 steps. Their tops did
not meet the floor the check read. Both looked fine when viewed.

## What changed
1. **Mosquibee HONEY cells:** a flight of dressed steps from each door down to the hive terrace. It is the same stair
   the Knartas office got (KNARTAS-LEDGE, `zislands.js` doorStair): a landing at the sill, then 0.23 m risers on
   0.26 m treads, each step solid down to the ground. The cells are still sealed with wax, and you can now walk up to
   their doors.
2. **Otringal harbour store:** the four planters moved 3.3 m east and 4 m north, onto the upper terrace above the house
   front, which is the height they stood at. The original's search spot there was the planters (containers.js
   `otringal-c3`), so it moves with them. Without that, the giver set a new crate of its own against the store's wall,
   back in the doorway.
3. **Otringal slab:** the door-side half of the slab is gone. It is now 1 m deep instead of 2, with its south edge still
   against the slope it is reached from. The rock and bush on it stay where they were.
4. **Citadel passage north door:** the step off the front is gone. A 0.7 m parapet with a coping now runs along the
   landing's front edge, and its collider blocks the way over. You still reach the landing from the slope to the west,
   along the fort wall.

## Compared with LBA2
- All four places keep the original's layout. The pieces are the original's own (Otringal's planters and slab, the
  Mosquibee cells) or our tunnel mouth.
- The doors are on the sides our builder gives them. These are the sides the boardwalks, lanes and terrace arrive from.
- Nothing was added that the original doesn't already have in kind. Otringal and Knartas both have dressed stone stairs.

## Twelve years later
- The honey keepers cut steps down to their curing cells, which they can't do without.
- The harbour store's planters were set back when the barges' cargo started coming through that door.
- The slab ledge lost the half that was in the way.
- The cliff under the passage's north mouth crumbled and took the old step with it, so a parapet went up.
- All of these are small works by the people who live there, on top of the original.

## Tests (short)
- `tests/module-parse.mjs`: PASS (709 files).
- `tests/build169.mjs`: PASS, 10/10. It checks each door is reached by walking, keeps its ids, places and
  destinations, and that `?build169=old` gives the old state.
- `tests/zislands.mjs`: PASS, 13/13.

## Pictures
`captures/build-169/`: before | after, RTX 4060, High, 1920×1080, by day, on a fresh profile.
- `build169-1-mosquibee-honey-steps.jpg` and `-b.jpg`
- `build169-2-otringal-planters.jpg`
- `build169-3-otringal-slab.jpg`
- `build169-4-citadel-passage-parapet.jpg`

## What's left
- The sev 1 rows above. Fixing them would mean moving the depot's container, which may be a story object near the moles.
- Containers on the isles keep clear of the region's kept places, but not of shut doors (`containers.js` regionKeep).
  A giver whose piece is gone can still land in a doorway. Only `otringal-c3` was found doing this.
- Mosquibee's cell 37-38 has a few house parts on its downhill (east) side that float 2.5 to 3 m above the falling
  ground. They are not visible from the terrace or the meadow.
