# STUCK-SWEEP: nobody gets stuck, the whole game

**The report.** On 30.11 a second new player was wedged at the well's bottom. The photo shows a stone room with blue
crystals, a dark post, a low block, and a blue creature in a nest. He "finally clipped through". The user: "make sure
nobody gets stuck in places like this in the WHOLE game!!"

The first case of the day was the Dino-Fly: [DINOFLY-STUCK.md](DINOFLY-STUCK.md).

Evidence: **automated runtime only (SwiftShader)**, headless Chromium, `game.step`. No hands-on play.

- Baseline: `a5cc6029`. Fixes: `9666c232` and after (branch of `ccr-c1c2c4b9-dep6ed`).
- State swept: a new game's (chapter 1). Story states change some colliders (doors, gates, the well's bridge and arch).
  Other states are not swept yet; see section 4.

## 1. The method (`tests/stuck-sweep.mjs`, `tests/lib/stucksweep.js`)

For each area the game builds (Citadel outdoors, every outdoor area and every room in `regions.js`: 147 rooms):

1. **Reach.** A flood fill over a grid (0.35 m in rooms, 0.5 m outdoors) uses the moves a player has:
   - a walk, using the hero's own `physics.move` in 0.1 m sub-steps (up a step, never up a slope too steep to stand);
   - a drop of up to 3 m (one way);
   - an Athletic jump onto something up to 1.1 m higher, 0.7–1.05 m on (one way).

   The fill starts where a player comes in: the area's spawn, a step inside each exit, and, outdoors, a step out of each
   house door. In rooms it also starts on open floor (1 m clear), so parts a story state opens are swept too. Door and
   exit triggers are not crossed.
2. **Samples.** Every reached cell within 0.85 m of a solid, or where a walk on to a neighbour failed.
3. **Trapped.** Each sample runs the game's own `Hero.update` with a Classic stick held forward. The hero is turned to
   each of 8 ways for 0.7 s, then tries an Athletic jump each way. He is free if any try takes him over 1 m.
   - A control spot on open floor must pass first, or the area is reported as an error. A held hero state once made
     every room after the School "trapped".
   - Spots left over are tried again with real keys in the running game (`P.face`, Up; F2 and Space). Spots that still
     fail are **trapped**.
4. **Wedges.** From each free sample he walks each of 8 ways for 0.6 s. Where he stops dead against solids that push
   him out more than 105° apart, the stop is a sharp inner corner (under 75°; a room's corner is 90°). Each stop is
   then classified:
   - **HELD**: a 30° turn either way and Up for 0.8 s move him under 0.3 m.
   - **THROUGH-GAP**: the corner is under 40° (a gap narrower than him) and reached floor lies beyond it. This is the
     Dino-Fly's boulder-gap class.
5. **Judged.** These fail the test unless they are in `tests/fixtures/stuck-sweep-known.json`:
   - trapped spots;
   - through-gaps;
   - held corners under 60° (v182's Dino-Fly pocket was 51°).

   Corners of 60–75° are listed only.

**Validation.** `V182=1 ONLY=citadel AT=-50.5,72.0 MAXR=9` puts v182's Dino-Fly shape and the boulder back into the
running game:

| | v182's shape | the fix |
|---|---|---|
| the Dino-Fly's pocket, -54.65, 68.91 | HELD at 51° | gone |
| the garden's two other notches (below) | found | found |

The v182 boulder gap itself was not sampled by the grid. `tests/dinofly-stuck.mjs` measures it.

**Dynamic pushers.** Characters that push Twinsen through code are not colliders. The strainer tick is one; story
people are handled by `Hero.keepApart`. The sweep's fast stage does not see them. The tick was measured by its own probe
in the tester's state (section 2).

Options:
- `ONLY=a,b`, `KIND=rooms|outdoor`, `PART=i/n`: run in pieces.
- `SAVE=<fixture>`: another story state.
- `MAXMS` per area. A capped area is reported as `capped` (partial).
- `REPORT=`, `TAG=`.
- `BASELINE=1`: adds new findings to the known list as "open".

## 2. The well's bottom (the tester's room)

**The cause.** The room is the strainer pool and recess (`wellworks.js` WL: the crystal plinths `nodes`, the riser post,
the low block, the tick's "rusty bowl" at `feed`). It was measured in the tester's state: bridge down, tick met, tick
guarding.

- The tick's body is solid through code (`story/well71.js`: Twinsen pushed out radially to 1.4 m). The tick parks on
  him: guard, plant, recover.
- Against a wall, a plinth or the riser, the push could not move him. The tick then held him pinned until it charged
  somewhere else. That is the tester's "stuck, then clipped through".

`tests/_well_pin.mjs`, a probe removed after use, put him at each of 74 spots in the recess and on the far bank. He
stood 4 s with the tick, then tried 8 ways of 1 s each. **30 of 74 spots were held** (no way out over 1.2 m); many
moved 0.00 m.

**The static part.**
- The east crystal plinth (r 0.6) stood 0.7 m from the vein's wall, a slot narrower than Twinsen (0.8 m). Behind it a
  closed cranny ran to the riser's corner, and the tick's push could shove him in there.
- The west plinth stood 0.1 m from the recess wall.

**The fix.**
- `story/well71.js`:
  - What the push cannot do, the tick does: it gives way by the rest, through the room's physics, so it never parks on
    him against a wall.
  - Held by the current at the grate (swept, pinned), it cannot give way. Then he is not pushed into the wall at all.
  - Pressing on it while hardly moving for 0.4 s, he shoves it aside at a walking pace for as long as he walks into it.
  - Where it cannot go either, he squeezes past it until clear of its body.
- `interiors.js` (the plinths): the slot and the cranny are solid.
  - One block runs from the east plinth to the east wall, between the vein's wall and the riser box.
  - One block fills the west plinth's sliver to the wall.
  - Both are invisible, `seeThrough` and `noBall`, top 0.9 m like the plinth. Nothing changes on screen.

**After.** The same probe, with 2 s per try: **11 of 74 held**. Before, with 1 s per try, it was 30; the two runs are
not like for like. The probe was a scratch file and is not committed: no test covers the tick fix beyond
`tests/well-71.mjs`. The 11 that remain:
- Five are at the recess's south-west corner. That corner is a pocket between two plinths and two walls, with the tick
  across its mouth. He presses on the tick, shoves it, and gets 0.6–0.9 m in 2 s, not over the 1.2 m bar.
- The rest are on the far bank at the east wall, with the tick at 1.4 m.

These were not fixed further in this pass; see section 4.

`tests/well-71.mjs` on the fix: **29 / 29 PASS**. That covers the whole encounter: the charges, the pin at the grate,
the clasp, the death and retry.

## 3. Counts and the last net

Swept in the new-game state. "Judged" is through-gaps plus held corners under 60°.

| | areas | trapped | sharp corners (< 75°) | judged |
|---|---|---|---|---|
| rooms (`KIND=rooms`) | 147, none capped | 1 | 595: 360 HELD, 85 THROUGH-GAP (80 of these in `bumaze`) | 301 |
| outdoors (`KIND=outdoor`) | 17 | 3 | 338: 305 HELD, 38 THROUGH-GAP | 165 |

- Rooms with the most notches: bumaze 184, asylum 53, well 34, otrhotel 15, condA 14, sewer 13, school 12. Every other
  room has under 12.
- Outdoor judged counts by area: Citadel 55, isle_knartas 24, isle_otringal 16, isle_platform 15, bl_gardens 14,
  desert 13, hamalayi 9, zeelich 6, bl_arches 4, the rest 0–2.
- The first outdoor run had an error in 12 areas, a missing room centre in the sweep; it was fixed and those 12 were
  run again. Reports: `captures/stuck-sweep/*.json`, not committed.

**The trapped spots.**
- **Three on the Zeelich isles' rims.** isle_platform (3886.21, 1809.04); isle_oldwatch (5186.79, 1806.3) and
  (5204.29, 1819.8). Each is a dip in the slope beside the brink blocks, steep all round, dropped into from above. No
  walk or jump gets out.
- **One in the asylum, not real.** (7003.76, -15.55) at y -6 came from a seed: a step in from an exit landed on the
  sea bed under the LBA1 floor. Exit seeds now keep to the spawn's level (within 3 m), and the asylum has 0 trapped.

**The last net** (`src/game/actors.js` `Hero.update`, `boxedIn`). This is the cause-level guard for pockets like the
isles' dips.
- Trigger: 2 s of trying to walk without getting 0.8 m from where he was. A turn on the spot does not count, and nothing
  fires outside play or in a film.
- He is then checked for a way out on foot: 8 ways, 1.2 m, the walk's own rules.
- Water a step away counts as a way out (a stepping stone, a rock in the sea: the way off is his jump), except over the
  isles' clouds.
- A jump up out of a hollow is not counted: boxed in he has no run-up, and a standing jump goes straight up. The
  sweep's own Athletic jumps failed at all three spots.
- Boxed in, he hops out as SLIDE-RESCUE does: onto standable ground within 6 m, a scramble up to 2.6 m, no wall or rock
  across the hop.
- With no such footing (a closed cell, a story's cage) nothing happens. Nothing happens against a wall, a person, or
  anything with a way out.
- Cost: one 8-way probe per 2 s held, nothing in passing.
- With it, the three isle spots pass the sweep's confirmation by keys, each way held 2.6 s: 0 trapped on isle_platform
  and isle_oldwatch.

**After this pass**, the final runs with the known list written (`BASELINE=1`):

| | trapped | sharp corners | judged, now in the known list as "open" |
|---|---|---|---|
| rooms | 0 (the asylum's spot was the seed, above) | 594 | 288 |
| outdoors | 0 | 338 | 155 |

- The known list holds 0 trapped spots and 443 notches.
- Repeat runs are not identical: under load the time cap per area (`MAXMS`) and the sampling shift. Outdoor judged
  counts were 165, then 155. The guard run against the list is reported below.
- In the well, judged notches went from 16 to 14 (all notches 34 to 33). The static sweep runs with the tick asleep, so
  the tick fix shows in section 2's probe, not here.

**SLIDE-RESCUE regression** (`tests/slidekeys.mjs`, steep spots by keys): Citadel and the Hamalayi fail, the Desert
passes. The same two fail with the last net switched off (an A/B of the same build): the net does not cause them. The
other changes of this pass (the Dino-Fly, the well) are elsewhere; this A/B does not clear them. Citadel (13.17, -89.21): 2 life lost and a respawn. The Hamalayi (4226.7, 86.2): a 3 s slide.

**The garden** (the tester's first minutes).
- The end of the project's copper pipe and the LIGHTHOUSE / SQUARE signpost were 0.68 m apart: a 54° notch. That
  stretch is now solid at the pipe's height (`citydress.js`), so he jumps it or slides off it as at the pipe. Nothing
  drawn changes.
- In the patch sweep after the fix, only the house's west corner and the barrel by it (72°) remain, listed and not
  judged.

**Regression on the final code** (`b8ba07c3`):

| suite | result |
|---|---|
| `tests/well-71.mjs` | 29 / 29 PASS |
| `tests/well-town.mjs` (the bay rocks), `tests/lifts-69.mjs`, the rooms guard run against the known list | **blocked** |

The blocked runs crashed at boot, from a browser closed under load. The shared disk was then full (33 MB free of 252
GB) and the load average was 17. They were not run again. The net is not regression-tested on the stepping stones and
the lifts; the water rule and the lift's own hold (`heroHold` returns before it) are reasoned from the source only.

## 4. Still open (the work list)

- **Known findings.** `tests/fixtures/stuck-sweep-known.json` lists every judged finding not fixed in this pass, each
  marked "open". It is a guard against new ones, not an acceptance of these.
- **The LBA1 rooms.** bumaze's 0.74 m corridors and the asylum's cell seams are the bulk. They need a look in play: the
  corridors may be meant to be walked on top, as LBA1 does.
- **The well's south-west corner.** It stays a pocket with the tick across it. Fill the corner, or let the tick give way
  sooner.
- **Coverage.**
  - Only the new-game state has been swept. Run `SAVE=` with chapter fixtures, for example base-05, base-09 and
    base-13-cit.
  - Pits wider than 1 m (reached cells that cannot get back to an entry) are not detected yet.
  - Story people and other code pushers are only checked by their own probes.
- **Not done.** No hands-on play. No change to character models.

## 4b. NOTCHES-275 (1.12): the sharp corners smoothed, every area

Evidence: **automated runtime only** (SwiftShader, headless, a shared 4-core machine at load 5-13). No hands-on play.

**The fix, at build time** (`physics.js smoothNotches`, beside `bridgeTreads`: Citadel in `main.js`, each area in
`regions.js finish`, solids the story adds in play at the next frame: `smoothFresh`).
- Where two solids meet so that Twinsen (r 0.4) touches both with their faces over 100° apart, an unseen **chamfer** goes
  across the tip, square to the corner's bisector, through his two touch points, pushed out until he rests 7 cm clear of
  both. Kept only if it takes nothing but the tip from where he can stand (sampled every 5 cm), and if, all round it, no
  spot he can stand on is sharper than 115° by the sweep's own measure (5 cm slack). Otherwise the face is tried turned
  15° and 30° either way, then dropped.
- A gap narrower than him with sharp mouths is **filled along its length** (a drop into it from a crate's top wedged
  him), whole or not at all.
- Fills: the lower solid's top and `block`, never stood on, `seeThrough`, `noBall`, off the camera and the map. A fill is
  switched off when either solid is switched off, moves, turns or changes height (doors, gates, lifts, rising stones).
- None by a door the story offers or a room's exit (within its trigger + 0.4 m; `unfillNear`).
- LBA1's maze keeps its 0.74 m corridors (the user): no gap fill there. The sweep lists its corridor stops (under 25°)
  as designed and still judges its corners: in the final run 173 stops were exempted, 55 of them HELD (a player in one
  is held there; how he gets in is not checked). Not fixed: the user asked to leave the corridors.
- The rocks' toe cells (`cliffs.js rockFootColliders`): a gap narrower than him between two rock cells is rock as high
  as the lower of the two (empty or lower cells on the line between).
- `physics.js _ground`: a seam between two bricks is bridged from a step's depth (0.55 m), not 0.6: rock cells' 0.55-0.6 m
  seams took him down between them.
- Cost, final build, this shared machine at load 8-13: Citadel's pass 459-988 ms (its whole build's reference is 5,200
  ms; an earlier, simpler version took 144 ms at load 5), every other area together 1.2-2.0 s (~10 ms each); ~1,240 fills
  in all. Per frame: a length check, and every 5 s the story's door list (~275) against the fills near each door.
  60 s of play from a new game called the in-play pass 0 times.

**The sweep's measure** (`tests/lib/stucksweep.js freeAngle`): a solid counts as touching by true distance (≤ r + 4 cm).
`_inside` had widened a box square, so a box's corner up to 0.18 m away counted, and its radial normal read a square
corner as 50°. New: `PROBE=1` (each known spot walked at from 16 places, fills off and on), `PROBEPTS`, `NOFILLS=1`.

**Counts.** The rooms row is like for like (`NOFILLS=1` on the build with the new measure, before the seam and rock
changes). The Citadel, Zeelich and Hamalayi "before" are `NOFILLS=1` runs on earlier builds of this pass (old measure,
Zeelich and the Hamalayi capped at 60 s): indicative only. Outdoors has no like-for-like "before"; the known list (443,
from the 30.11 baseline) is the other reference.

| | notches | judged | judged, not on the list |
|---|---|---|---|
| rooms (148), before → after | 529 → 255 | 182 → 46 | 15 → 18 (8 of them found before too) |
| Citadel, before (old measure, uncapped) → after | 100 → 30 | 58 → 19 | 24 → 11 |
| Zeelich, before (old measure) → after | 23 → 2 | 6 → 0 | 0 |
| the Hamalayi, before (old measure) → after | 21 → 3 | 10 → 2 | 4 → 2 |
| outdoors, 17 areas, after | 60 | 33 | 17 |
| baseline doc (30.11), all | 933 | 443 listed | — |

Trapped: 0 everywhere. The fills take 0.01-0.2 % of the reached cells (Citadel 38,435 → 38,406).

**The known list**: 443 → 166. An entry went when its area was swept in full, nothing at all was found within 0.6 m,
the probe found nothing with the fills on, and a fill stands within 1.2 m of it (or, in a room, the probe did not find it
with the fills off and the rooms' `NOFILLS` run did not either: the measure's fix). Left: bumaze 89, Citadel 34, well 6,
isle_knartas 5, asylum 4, the rest 1-3.

**Checks**: `tests/well-71.mjs` 30/30 PASS on the final build. No fill within a door's trigger + 0.4 m or a room's exit
(275 doors and exits, new-game state). In the house (the only room whose interactables the story lists at a new game's
start) the nearest spot Twinsen can stand to each of the six is the same with the fills on and off. Other states and
other rooms' interactables: not checked.

**Still open** (the guard still FAILs on these; none trapped):
- Citadel's rock toe fields (south-west of the plateau, y 12-15): stops between cells 0.55-0.9 m over him; and the depot
  fence with a crate 0.48 m from it (-72.5, -77.7).
- Drops into a pocket among low solids from a wall's or crate's top (well, condA, sewer, asylum): the fills are not stood
  on, so a drop off a 1.4 m wall into such a pocket can still wedge him (the last net acts after 2 s). Eight judged stops
  name a fill in the pair (well ×2, condA, asylum, sewer ×2, Citadel's pier -125.9, 50.9, isle_knartas 2194.4, 1763.9);
  walked at with `PROBEPTS` none is reproduced with the fills off or on (they are reached from above), so whether a fill
  makes them worse is not shown either way.
- Not run: `feet-on-surface` (the rock toe cells change where he stands on Citadel's rocky edges), `slidekeys`, the
  lifts, door suites other than the check above.
- The Hamalayi's frozen winch (a story prop) and the building behind it: a 0.52 m slot.
- Sampling varies run to run: a spot found in one run and not the next is not counted as fixed unless the rules above
  hold.

**Retest**: `SERVE=1 KIND=rooms node tests/stuck-sweep.mjs`; `SERVE=1 KIND=outdoor MAXMS=150000 node
tests/stuck-sweep.mjs`; `SERVE=1 PROBE=1 node tests/stuck-sweep.mjs` (2 min); add `NOFILLS=1` for the A/B.

## 4c. STUCK-282 (2.12): what NOTCHES-275 left open

Evidence: **automated runtime only (SwiftShader)**, headless, one browser at a time on a shared 4-core machine (load 3-12).
No hands-on play. Base `30ddacd7`. Escape: `?stuck282=old` (also `?notches275=old`) puts every change below back.

| item | state | what |
|---|---|---|
| Drops into pockets (well, condA, sewer, asylum) | **fixed** (the last net) | see below |
| The Hamalayi "frozen winch" slot | **fixed** | it is the goats' way, not the winch (below) |
| The depot crate by the fence (-72.5, -77.7) | **fixed** | both crates square against the fence, 8 cm off it |
| Nell's chalk list "71 cm up" | **fixed** (a measuring fault) | it stands on the ground (holder y 2.308 = ground) |
| The four pieces on the square's outer ring | **2 fixed, 2 left** | below |
| Citadel's rocky edges | **partial** | below |

**Drops into pockets.** Reproduced: Twinsen walked off every solid top 0.7-2.2 m round each of the eight stops that name
a fill (real keys, the running game), then tried the 8 ways out by keys. Before: from the well's back wall or its
crates, condA's crate and the sewer's wall he landed in a slot narrower than him, 0.2-0.35 m into the solids, and no
key moved him, ever: well (1087.06, 6.28), (1078.05, 4.45), (1108.75, 6.8), condA (3697.94, 4.93), sewer (5813.93,
-11.07). The cause: `actors.js boxedIn()` counted the sea under a room's back wall, 0.9 m off, as a way off (a room
stands over the sea), so the last net's hop never came; and at two of them no footing had a clear way. Now water
counts only with no solid between him and it, and when he is wedged (overlap over 5 cm) a third search lets the hop
go up to 0.6 m over what is across its way, within 3 m. After: out of all eight in 2.5-2.7 s by the last net (the
asylum's two and the sewer's first were out before). No route changes: nothing moves unless he is boxed in.

**The "frozen winch".** The lift's winch has no solid within 2.5 m. The 0.52 m slot is the goats' way's first ledge
(`depth.js buildGoat`, a story prop: cylinder r 0.68 at 4286.4, -22.61) and the house east of it. `Physics.closeSlot`
puts an unseen fill (0.9 of the ledge's width, under its top, only where both stop him on the slot's floor) across it.
The stop at (4287.2, -23.15) is gone; the Hamalayi's reached cells are unchanged (80,389). Filling the ledges' own
waists too was tried and taken back: a run at ledge 1 from the west missed it. By keys after: onto ledge 1 from three
sides, then on to ledge 2. Left: the waist stop between ledges 1 and 2 (4286, -23.25, 49°, known).

**Depot.** Before (patch, `?stuck282=old`): HELD through-gap 15° at (-72.48, -77.7); after: none; reached cells 309 → 316.

**The ring pieces** (`town.js`, `island.js`; place-scan's measure is the footprint's overlap with the ring's band):
- the crate (-52, -2) was sunk 20 cm in the outer step's brick: out on the ground at (-52.5, -1.9);
- the east bench's feet were 22 cm in the upper step's brick: 0.62 m in, on the paving (its walkers and bin follow it);
- the heat post and the barrel stand on the shop's terrace (ground 2.745 at their middle and all round their foot):
  left in place-scan with why.

**Nell's list.** The scan read the chalk face plane alone (hung 72 cm up the board) as the piece. Legs, board and face
are one Kit piece now; the scan measures it whole (Citadel's Kit pieces 89 → 90) and finds nothing.

**Citadel's rocky edges (partial).** The gap fill between toe cells kept the lowest ask, so a cell at the floor's level
across a gap left it low between two walls 0.55-0.9 m over him. Now, where both cells of a pair stand over a step above
the gap's floor, the highest such ask wins (`cliffs.js`). Five 14 m patches (`SW.area` at -87,-50.5; -60.5,-83;
-120.5,-61.5; -13.3,-43; -69.6,-82.8): judged stops 22 → 20, reached cells +0.1-2 %; the hostel slope's stop (-13.24,
-42.85) is gone (taken off the known list). Tried and dropped: a grey closing of the cell heights at his radius (more
notches: raised cells make new corners), and the game's own chamfers between toe cells (42 kept, no change). Left: the
grid's stepped corners (cells 0.33 m) and the steep troughs at a rock row's foot, where the slope slides him into it;
none is trapped (the sweep's walk-out frees each).

**Tests** (automated runtime only, SwiftShader):
- `PROBE=1 PROBEPTS=<the 22 touched spots>`: Citadel 3 of 12 still found (two rock corners 55-58°, one 0°), the depot
  and the hostel slope not; the Hamalayi slot gone with the fills on; the room stops are reached from above (not by
  the probe's walks).
- `place-scan ONLY=citadel`: 52 → 48 findings, 6 open → 0, PASS.
- `chapter1.mjs`: 36/36 PASS.

**Retest**: `SERVE=1 PROBE=1 ONLY=citadel,hamalayi,well,condA,sewer,asylum PROBEPTS='[...]' node tests/stuck-sweep.mjs`;
`SERVE=1 ONLY=citadel node tests/place-scan.mjs`; the drop test is an in-page script (not in the repo): walk off each
top round the stop with Up held, then 8 ways out by keys for 3.5 s.

## 4d. STUCK-285 (2.12): Citadel's rock stops

Evidence: **automated runtime only (SwiftShader)**, headless, one browser at a time on a shared 4-core machine (load
1-12). No hands-on play, no visual review. Escape: `?stuck285=old` (also `?stuck282=old`, `?notches275=old`) puts every
change below back.

**Method.** A full Citadel sweep needs `SAMPLESMAX=20000`: the default (6,000) walks about half of Citadel's ~12,600
samples, and the first baseline missed a target that way. `QS='&stuck285=old'` appends a query to the page, for the
A/B. Like for like: "before" is this build's base (`?stuck285=old` gives the same rock and crate geometry).

**Causes** (traced frame by frame):
- 51-58° stops: walking over the rock's top, he crossed a meeting point of toe cells; `_ground` shrinks a brick by 5 cm,
  so there it read the terrain 0.5 m down, he dropped into that "crack" and the cells round him became walls.
- 0° stops: a steep trough between two toe rows; the gap fill skipped steep cells.
- Troughs at a rock row's foot: he slid off the rock's edge beside a wall and the push-out uphill was refused (too steep).
- Depot (-76.55, -62.27; -78.56, -62.51) and harbour (-116.96, 38.76): crates askew round a slot narrower than him.

**Fixes.**
- `physics.js _ground`: a toe cell is ground to its very edge (no 5 cm shrink): the cells are seamless underfoot.
- `cliffs.js rockFootColliders`: steep cells on the line between a pair are filled to the pair's height (walls); a
  second pass runs from those cells only; the trough beyond one of them (a bank within a step, under 0.8 m) is filled
  once. A steep or trough fill is never under the rock drawn over its cell: it takes the highest drawn point (centre,
  corners, vertices), else feet-on-surface found his feet 0.1-0.3 m in the rock (-62.17, -52.67).
- `island.js`: the depot's two teal crates square against the north fence, 8 cm off it, emblem to the yard; the harbour's
  Esmer cargo square, side by side 8 cm apart (the gull perch stays on the stack). The random draws are still made.
- Fills are invisible colliders; no drawn rock moved.

**Counts** (full Citadel, all samples):

| | notches | judged | judged, not on the list | trapped | reached cells |
|---|---|---|---|---|---|
| before (base) | 43 | 30 | 17 | 0 | 38,504 |
| after | 16 | 9 | 3 → 0 with the list below | 0 | 38,549 |

21 judged stops of the base run have nothing within 0.6 m after. The reach change is a net figure (no cell-level diff).

**The three targets:** (-52.25, -79.5) 58°, (-55.21, -84.82) 55°, (-120.09, -58.46) 0°: **fixed** (the full sweep and
`PROBE` find none; `PROBE` with the escape finds all three: 7, 2 and 5 stops).

**PROBE** over the 52 touched spots: 4 found after, 17 with the escape. The 4 are all on the known list:
(-66.55, 43.99) 65°, (-46.81, 12.66), and the rock trough (-60.79, -83.5), (-59.83, -83.43) (below).

**Left** (trapped 0 by the sweep's pocket test; a jump out was not tried by hand):
- (-61.39, -83.39), with the known -60.79 and -59.83: from the cell grid (not replayed), a steep trough 1 m wide (three
  cells) at the foot of a continuous toe wall. The trough fill reaches only troughs beside cells filled over steep ground. A trough fill everywhere was tried:
  more reach (+208 cells), more tall fills (cells over 0.55 m above the rock or ground 354 → 843) and new stops; dropped.
- (-124.5, -75.5), HELD: by a toe wall (0.7-1.2 m) near the cliff's edge. Not reproduced by level walks (they stop at
  the wall's face, 0.33 m off); cause not measured. Open against "players must never get stuck".
- (-125.91, 50.91): the pier's cargo-lift crates beside the known (-126.02, 50), a fill in the pair, reached from above.
  For the mechanics owner (a moving prop).
- (-119.06, -62.99), a 0.66 m slot between toe cells found in two interim runs: on the final build one of its two empty
  cells is filled (cell grid), so it is 0.33 m wide, under his radius; not found by the final sweep; `PROBE` reproduces
  it in neither mode. Not listed.

**Known list** (Citadel 33 → 27). Dropped by 4b's rule adapted (full sweep, nothing within 0.6 m, `PROBE` finds nothing
with the change, and a toe cell in the pair in place of "a fill within 1.2 m"): (-69.61, -83.3), (-120.5, -61.81), (-55.21, -84.82), (-52.25, -79.5) (`PROBE` found
them with the escape), and (-21.93, -41.32), (-99.07, -90.77), (-86.84, -50.67), (-121, -57.5), (-121.48, -55) (found by
the base sweep, not after; `PROBE` does not reproduce them either way; -21.93 and -121 came back in an interim run that
skipped the cells under higher drawn rock and are gone again in the final one). Kept: (-59.27, -83.77), 0.66 m from the -59.83
stop still found. Added with reasons: the three above.

**Cost.** Toe cells 4,401 → 5,144. Cells over 0.55 m above the drawn rock (centre) or ground: 354 → 572; against the
highest point drawn over the cell, 89 after (30 over 1 m; the base not measured that way). `rockFootColliders`, once at
build, three calls each: base 164/102/48 ms, after 124/121/51 and 139/171/102 ms (noisy, shared machine; not shown
faster or slower). Nothing per frame.

**Scope.** Toe cells exist only on Citadel (the cliff rocks, `world.js rocksOutOfMasonry`), so other areas are unchanged;
they were not swept.

**Tried and dropped:** three passes over every fill (reach about +180 cells, new stops); a second pass from every fill
(reach +206, new stops);
a trough fill everywhere (above); skipping cells under higher drawn rock (the 0° target came back).

**Tests** (automated runtime only, SwiftShader):
- the full Citadel sweep, above; guard verdict PASS on that report with the new list (re-classified, not re-run);
- `PROBE`, above;
- `feet-on-surface ONLY=citadel`: PASS (it FAILed at -62.17, -52.67 before the drawn-height rule; PASS with the escape);
- `chapter1.mjs`: 36/36 PASS (6 captures written, not reviewed);
- module parse: bad = 0.

**Retest**: `SERVE=1 ONLY=citadel SAMPLESMAX=20000 MAXMS=1500000 node tests/stuck-sweep.mjs` (~3 min; add
`QS='&stuck285=old'` for the A/B); `SERVE=1 PROBE=1 ONLY=citadel PROBEPTS='[["citadel",-52.25,-79.5],["citadel",-55.21,
-84.82],["citadel",-120.09,-58.46]]' node tests/stuck-sweep.mjs`; `SERVE=1 ONLY=citadel node tests/feet-on-surface.mjs`.

## 4e. STUCK-287 (2.12): the three spots STUCK-285 left

Evidence: **automated runtime only (SwiftShader)**, headless, one browser at a time on a shared 4-core machine (load
2-7). No hands-on play, no visual review. Escape: `?stuck287=old` (also `?stuck285=old` and the older ones) puts every
change below back.

**Method.** Each spot was reached the way the sweep reaches it: an `SW.area` patch seeded on the full sweep's lattice
(`AT`, radius 8 m; the pier's from the deck, 9 m), run in this build and with the escape. Stops were traced frame by
frame. Jumps and walks out were driven by keys (Athletic + Space, Up held or not, 8 ways).

**Causes.**
- (-124.5, -75.5), toe wall near the cliff's edge: he came down off a toe top 0.07 m from its face, 0.33 m into it, on
  ground of slope 1.2 (walkable across, not up; not steep enough to slide). Every push out went up that slope and
  `move()` refused it, so he stood in the rock and no key moved him.
- (-125.91, 50.91) and (-126.02, 50), the pier's crates: the three stand across the leg 0.05-0.5 m apart. Off their tops
  he dropped into the gaps (a seam between two tops let him down too, `_ground` reads a box 5 cm in), and pushed out of
  both he ended inside one. The corner behind the small crate by the rail had a never-stood-on fill, so he fell
  through it and stood in it. Not the cargo lift: its moving crate has no collider (below).
- (-61.39, -83.39), (-60.79, -83.34), (-59.83, -83.43), the trough: three rows of ground too steep to stand on run from
  the plateau's rim (15.8) down 1-2.5 m under a rock drawn as a shelf at 15.6 that falls to the lower rock (14.4). He
  stepped off the rim, slid under the shelf to the lower rock's foot and stopped there at 22-50°.
- (-41.5, -85.5), a known spot not asked for (HELD at 27° between two toe cells): cause not traced. Only the `move()`
  change below acts there (source), and the patch A/B goes 1 → 0.

**Fixes.**
- `physics.js move()`: when the push is refused and he stands more than 5 cm inside a solid that stops him, the push
  out is taken if it ends on ground he can stand on (no sea, at most a step up, not too steep). On the ground only;
  asked only on a refusal, so nothing per frame otherwise.
- `prologue.js decorate()`: unseen colliders at the crates. A standable top at the lowest crate's height over the gaps
  and seams, 15 cm into each crate. The rail beside them and the corner behind the small one are walls 1.9 m over the
  tallest top, so a jump off a top cannot clear them.
- `cliffs.js rockFootColliders`: in that one rect, each steep cell without rock is an invisible wall 1.9 m over the
  highest ground round it (rim 15.92, top 17.82): three boxes, 3.30, 2.97 and 2.64 m by 0.33 m. Never stood on.
- `main.js unwedge`: a save inside that wall loads him onto any floor round it (above).
- All fills are invisible colliders (`seeThrough`, `noBall`, `camSkip`, `noCamOcc`); no rock or prop moved.

**Counts** (full Citadel, `SAMPLESMAX=20000`, all 12,617-12,619 samples):

| | notches | judged | judged, not on the new list | trapped | reached cells |
|---|---|---|---|---|---|
| before (`?stuck287=old`) | 16 | 9 | 7 | 0 | 38,549 |
| after | 9 | 2 | 0 | 0 | 38,545 |

The 7 judged stops gone are the six above and (-41.5, -85.5). The 2 left are known: (-82.8, -81.34) and (-46.81, 12.66).
Four cells fewer: the trough patch's steep bank (588 → 581), the pier patch +3 (162 → 165).

**Patch A/B** (escape → this build): toe wall `AT=-122.5,-73.5` 1 judged → 0 (493 cells each); trough `AT=-60.5,-82`
3 → 0; pier deck 2 → 0; `AT=-41.5,-84` 1 → 0 (479 cells each).

**PROBE** on the 10 touched known spots: none found in this build. With the escape: (-60.79, -83.5) 1 and (-59.83,
-83.43) 2 (and the pier pair with the chamfers off). `PROBE` does not reproduce -124.5 or -61.39 in either mode (it walks
in from 0.4-0.8 m); the full sweep and the patches do.

**Jumps.** Trough: 258 Athletic jumps from the rim and the lower rock; none came down in the trough. 24 ended touching a
wall's corner (contact only); the 7 tried walked out on the first key. Pier: 96 jumps off the three tops (8 ways, Up held
or not, two run-ups); 34 distinct ends, all walked out by keys. None crossed the rail guard or entered the corner.

**Old saves and drops from above.** A save is the last safe spot: one made at each old stop (the spot set as that, then
the load path, `snapshot` and `applySave`) loaded him at the pier, the toe wall and -41.5 clear, and walked out. In the
trough it first loaded him inside the new wall (no floor within 0.3 m of his height round it, `unwedge` kept him, and
`jetpack.js afterLoad` skips see-through solids): held, or out only by a jump. Now `main.js unwedge` takes any floor
round a wall marked `outAnyFloor` (the trough's only): the five trough stops load 1-2 m east or west on the rock and
walk out on the first key. Dropped from just over the walls' tops (a hop-pack's way in, `JET.cap` 2.4 m), at 25 points
over the trough walls and their seams and 7 over the pier's rail and corner: he always came down outside them, and
every end walked out (one at the pier, outside the rail on the coping's lip, only by an Athletic jump: the pier-wide
lip below).

**Tried and dropped** (the trough):
- the steep cells filled to the rock's highest drawn point: `feet-on-surface` FAILed, a 1.32 × 0.33 m top floating
  0.54 m over the sloping face (-60.735, -83.34);
- the flat shelf as a floor, only the face walled: he stood 0.2 m under the rim's steep lip and could not walk back up
  it (0.00-0.06 m moved north, x -61.95 to -60.5);
- walls 0.7 m over the shelf: Athletic jumps cleared them (landings 2 m beyond, at 12.75); now 1.9 m over the rim.

**Cost and trade-off.** The trough wall is an invisible obstacle at the rim, 3.3 m wide: he can no longer step onto the
drawn shelf there (before, its steep ground slid him into the trough) or jump off the rim to the south there. The
lower rock stays reachable from the east. `rockFootColliders` adds three boxes; nothing per frame.

**Left** (reported, not fixed):
- Pier-wide: from a deck post's top, a walk off the outer side lands on the coping's 0.4 m lip outside the rail, held
  by a bollard; out only by an Athletic jump. The plain rail (2.80) is within a jump's reach from the deck (from the
  numbers; not tried). `boxedIn` counts the water as a way out. For the building owner.
- The cargo lift's crate has no collider (about -125.10, 46.19; source and measured mast). For the mechanics owner.
- Xil stands by the crates and pushes him (`keepApart`); her dialog interrupted some key tries.
- Other areas were not swept: the push-out change is in `move()` for every area, but no other area was run.

**Known list** (Citadel 27 → 19), by 4b/4d's rule (full sweep: nothing within 0.6 m; `PROBE`: nothing with the change;
a fill within 1.2 m, or a toe cell in the pair as in 4d; here also the escape sweep or patch finds it): dropped
(-61.39, -83.39), (-60.79, -83.5), (-59.83, -83.43), (-124.5, -75.5),
(-125.91, 50.91), (-126.11, 49.95) (the -126.02 stop), (-41.5, -85.5), and (-59.27, -83.77) (0.66 m from the -59.83 stop;
neither full sweep nor `PROBE` finds it, in either mode; the new wall stands 0.31 m off: 4b's own clause). None added.
The after report re-classified against the new list: no new stop.

**Tests** (automated runtime only, SwiftShader):
- the two full Citadel sweeps, above: PASS (the escape run against the new list shows exactly the 7 dropped);
- `PROBE` both modes, the patches and key tries, above;
- `feet-on-surface ONLY=citadel`: run twice: FAIL on the first trough fill (above), PASS on the wall (the `outAnyFloor`
  flag added after it changes no geometry);
- `chapter1.mjs`: 36/36 PASS (6 captures written, not reviewed), run before the `unwedge` change (load path only, and
  only inside the trough wall);
- module parse: bad = 0.

**Retest**: `SERVE=1 ONLY=citadel SAMPLESMAX=20000 MAXMS=1500000 node tests/stuck-sweep.mjs` (add
`QS='&stuck287=old'` for the A/B); `SERVE=1 ONLY=citadel AT=-60.5,-82 MAXR=8 SAMPLESMAX=20000 node tests/stuck-sweep.mjs`
(also `AT=-122.5,-73.5`, `AT=-41.5,-84`); `SERVE=1 ONLY=citadel node tests/feet-on-surface.mjs`.

## 4f. STUCK-288 (2.12): STUCK-287 outside Citadel, the harbour's lips, the cargo lift's crate

Evidence: **automated runtime only (SwiftShader)**, headless, one browser at a time on a shared machine. No hands-on
play, no visual review. Escape: `?stuck288=old` (also `?stuck287=old` and the older ones) puts every change below back.
It takes up three of 4e's items left: the pier-wide lip, the cargo lift's crate, and the other areas not swept.

### Item 1: STUCK-287's push out of a solid (`physics.js _outOfSolid`) in the other areas

**Method.** Every room (`KIND=rooms`) and every outdoor area (`KIND=outdoor`) swept in this build and with
`?stuck287=old`. Default sample cap (6,000 tried per area); desert, hamalayi and isle_otringal again with
`SAMPLESMAX=20000` in both modes (all samples tried). The outdoor run of this build started before the guards' `pushX`
existed; `_outOfSolid` was the same.

**Rooms** (148 rooms): identical in both modes, area by area. Total 93,045 cells, 255 notches, 45 judged, 0 trapped.
Not on the known list, in both modes alike: well 3, condA 3, asylum 5, sewer 3, c3gallery 1, butemple 1, wtent 1.

**Outdoor** (17 areas, 6,000 tried):

| area | cells | notches | judged | trapped | judged not on list |
|---|---|---|---|---|---|
| citadel | 38,545 / 38,549 | 7 / 8 | 2 / 3 | 0 / 0 | 0 / 2 |
| desert | 113,960 both | 6 / 6 | 2 / 2 | 0 | 1 / 1 |
| hamalayi | 80,389 both | 2 / 2 | 2 / 2 | 0 | 1 / 1 |
| isle_knartas | 12,366 both | 3 / 3 | 2 / 2 | 0 | 1 / 1 |
| isle_undergas | 17,559 both | 1 / 1 | 1 / 0 | 0 | 1 / 0 |
| isle_platform | 12,678 both | 4 / 4 | 3 / 2 | 0 | 2 / 1 |
| isle_liftdock | 1,027 both | 3 / 3 | 1 / 1 | 0 | 1 / 1 |
| zeelich, ballastra, bl_arches, bl_gardens, p68, isle_otringal, isle_mosquibee, isle_celebration, isle_orchard, isle_oldwatch | same | same | same | 0 | 0 |

(this build / `?stuck287=old`). Total 447,462 / 447,466 cells, 36 / 37 notches, 15 / 14 judged, 0 trapped.

**All samples** (`SAMPLESMAX=20000`: desert 17,563, hamalayi 10,692, isle_otringal 11,179, every one tried), this build
and `?stuck287=old`: identical. desert 113,960 cells, 12 notches, 4 judged (3 not on the list); hamalayi 80,389, 5, 4
(2); isle_otringal 31,852, 4, 0. 0 trapped.

**The two stops only this build judged.** isle_undergas (3252.54, 1746.9) and isle_platform (3926.33, 1803.35): the
same spot each time, a 0.1 m seam between two sunk crates (0.86 m boxes, never stood on, tops 0.6-0.7 m over his feet).
Walked at as the sweep walks (8 ways, both modes): the same stop, the same frames, in both modes; `_outOfSolid` is
asked there and refuses (the push out ends a step up at isle_undergas, on steep ground at isle_platform). He is free by an 8-way walk in both. Inside a crate, the stops
that end in one were fewer with STUCK-287 (86 against 189 at isle_undergas); the two are a change in which of the
sweep's samples ends where, not a new stop. Both are added to the known list as open.

**Result.** No new stop from `_outOfSolid` outside Citadel. Nothing changed in `move()`.

### Item 2: the harbour's sea-wall lips

**Cause.** Every railed sea wall of the harbour (the pier's arm and leg, the quay's face and corners, the platform's
faces) has a coping floor 0.4-0.5 m wide between the rail (1.05 m over the deck) and the sea, the posts standing across
it. He came down on it walking off a post's top, or by an Athletic jump over the plain rail from the deck (the jump
clears 1.19 m). There the rail is on one side, the sea on the other, a post at each end. A push off a post ends over the
sea and is refused, so he could not walk along it past one. Out only by an Athletic jump back, or into the sea
(`boxedIn` counts the sea a step away as a way off, so the last net does not catch it).

Measured with `?stuck288=old` (real keys, `G.step`): walking off the outer side of the posts' tops landed on the lip
from 22 posts. Athletic jumps from the deck at the rail (3 run-ups, 3 headings, 2 take-off times): 69 of 186 ended on
the lip, 14 in the sea. Seven lip spots tried by keys: walked out 0 of 8 at each, Athletic jump out 1-4 of 8. Saves made
there (set by hand: `snapshot` only keeps a spot with ground all round) loaded on the lip, 0 walks out.

**Fix.** `island.js lipGuards`, run once as the harbour is built: each rail with that lip (floor at its level 0.4 m
out, none 0.8 and 1.0 m out, the sea bed 1.0 m out) gets an unseen box from the rail's inner face to 0.3 m past the
wall's face, from 0.3 to 4.2 m over the deck (over a jump off the pier's crates and the hop-pack's 2.4 m cap; nothing
at the wall's foot is in it), along the rail and 0.35 m past its ends over the posts. Never stood on (`noStand`), not
seen, not hit by the ball, skipped by the camera (`seeThrough`, `noBall`, `camSkip`, `noCamOcc`). 19 of the 22 rails
get one; the quay's three short corner rails with the beach beyond (ground 1.3-1.8 m) keep their lip. The guard's only
way out is landward (`physics.js _push` `pushX`): someone found inside it goes back over the rail, never onto the lip.

Three follow-ups the guards needed:
- **Load path.** A save's spot inside a guard's footprint (height ignored) is moved landward onto the deck before he is
  grounded (`W.lipSpot`, called in `main.js applySave` as `promSpot` and `shoreSpot` are). Without it, a spot at the
  coping's very edge reads the sea bed at the wall's foot as its top ground (the floor is read 5 cm in): he loaded
  there, his last safe spot was set there, and each fall into the sea put him back on it. `main.js unwedge` also takes
  the guard's push first for a hero found inside one.
- **The rescue hop.** At the quay's south corner the beach below the arc's chord can be walked into from the land
  beside it (sea on one side, the steep bank on the other). He slides down the bank into it, and the slide rescue's
  scramble hops him back up (`actors.js findFooting(2.6, 4)`, to -118.36, 1.35, 33.37; the last net does not fire
  there: `boxedIn` is false). The chord's guard reached over that bank and blocked the hop's way, so he went on into
  the sea. The hop's way no longer counts the guards (`physics.js blockedAt`, `noGuard`); its landing still does
  (`footingAt`), so it never lands on a lip.
- **Guard ends at the corners.** A guard stops at its rail's end where that end meets a rail without a guard (2 of the
  19: an arc chord at each of the quay's corners), instead of 0.35 m past it. Before, the south chord's guard stood
  over the bank beside the corner: walking west down the bank from the beach top, he was turned south past the beach
  and his slide ended where no hop was found (put back on his last safe spot; hp unchanged in the probe), and walking north-west
  he stood pressed against nothing seen.

**Counts** (this build):
- posts walked off (placed on the tops by hand): lip landings from 3 posts (before: 22), every one walked out
  (3-7 of 8 ways; below); one walk off the south corner post's top ends in the sea;
- the same 186 Athletic jumps: 0 on the lip, 179 back on the deck, 7 at the quay's corner ends down to the water's
  edge beside it (-0.35 to -0.23). Repeated with keys and stepped on: at the south corner he came to rest on the bank
  at 1.64 and walked out 6 of 8 ways, 0 falls (escape: 7 of 8; the eighth here was still moving at 6 s); at the north
  corner he landed in the sea and was put back where he jumped from, then walked out 6 of 8 (the same with the escape);
- the three rails without a guard (both modes, the same): the north arc chord (-119.06, 53.06) has the bank, not the
  sea, beyond it (0.93 m, over `WATER_FLOOR`). From its lip, 8 ways for 6 s: 1 ended on the pier's deck, 5 by a fall
  into the sea (put back on the deck; hp unchanged in the probe), 2 went down onto the bank (0.9-1.06) and stopped
  there; the same row for row with the escape. From two of those bank spots, 8 ways each: 1-3 ended on a deck (the
  pier's, or the bank's top to the east), 4 in the sea and put back, the rest stood against the wall; no hop is found
  there (`findFooting(2.6, 4)`); identical in both modes. Of 6 jumps from the deck at that chord, 5 came back down on
  the deck and 1 in the sea. The two short corner rails: 5 and 8 of 8 out from their lips, the jumps beyond them walked
  out (3-6 of 8);
- 72 jumps and walks off the three pier crates' tops: 0 on the lip, 0 in the sea, 15 still on a top, 57 on the deck,
  none held;
- seven lip spots, placed by hand: walked out 5-8 of 8 each, jumped out 6-8 of 8;
- saves on the lip, set by hand (`snapshot` itself keeps a spot with ground all round, never a lip), loaded and then
  8 ways by keys for 6 s with every fall counted:
  - pier leg and platform face (6): with the escape they load on the lip, walk out 0 of 8, jump out 0-1; now 0.99-1.35
    m in on the deck, walk out 3-7 of 8 (3: Xil's talk started on load);
  - the quay's face at the coping's edge (-119.97, 39.95) and (-119.97, 51.5): with the escape, and in this build
    before the load-path change, on the sea bed at the wall's foot, 0 of 8, 7 falls in 6 s each way, every one back to
    the same spot; now on the deck 1-1.9 m in, 5 of 8 out, 0 falls (the other 3 ways face the rail);
  - the arc chord (-119.36, 34.64): with the escape, on the beach below, 6 of 8 out by the rescue hop; in this build
    before the follow-ups, 0 of 8 and 5-7 falls each way; now on the deck, 6 of 8, 0 falls;
  - the quay's lip further in (-119.85, 39.95) and (-119.85, 50): on the deck, 5 of 8, 0 falls (with the escape: 0 of 8
    each, one on the lip, one moved by `unwedge` onto the pier arm's lip 2.6 m off).

**Full Citadel sweep** (`SAMPLESMAX=20000`, 12,618 samples):

| | cells | notches | judged | trapped |
|---|---|---|---|---|
| `?stuck288=old` | 38,545 | 9 | 2 | 0 |
| this build | 38,527 | 9 | 2 | 0 |

The two judged are the known (-82.8, -81.34) and (-46.81, 12.66). 18 cells fewer: the lip.

**The posts' tops.** With the guards a post's top cannot be reached: his middle is kept 0.4 m landward of the guard,
which starts at the rail's inner face, beyond the post's inner edge. Placed on a top by hand, he is pushed back to the
deck at once, except at two posts. (-126.65, 50.57) by the ferry's gangway: the push off both guards ends on the post's
own top, a step up, and is refused; walked off, he lands on the lip inside the guards and walks out 3 of 8 ways, jumps
out 5 of 8. (-119.55, 45.1): Doran dozes 1.55 m inland (his body 0.70 m): the guard's push puts him 1.02 m from Doran,
and `keepApart` puts him back where he stood. Walk 0 of 8, jump 7 of 8; with Doran moved off, 6 of 8 and 6 of 8.
Neither top can be reached in play (no jump from the deck ended on a post, and a save is never made there: `snapshot`
keeps a spot with ground all round). Not fixed.

**Camera.** Beside three guarded rails, facing inland and out to sea, after 1.5 s: the same camera position in both
modes (8.8-9.7 m off). The guards are skipped by the camera.

**The beach below the quay's south corner.** Walked into from the land beside it (two starts, Up held 4 s): he reaches
it, the rescue hop takes him back up the bank, 0 falls (both modes; in this build before the hop's change, 1 fall
each). Placed there: the hop is found in both modes (`findFooting(2.6, 4)`). Walked west and north-west down the bank
from a jump's rest spot (-117.97, 33.72), frame by frame: slide into the beach, hop out, on along the shore, 0 falls,
as with the escape (before the guard ends were trimmed: one put back on the last safe spot, one pressed on the guard).

### Item 3: the cargo lift's crate

**Cause.** The crate the lift swings off the barge and sets down on the pier (about -125.10, 46.19) was drawn only. He
walked through it, and it was set down on him.

**Fix.** `island.js cargoLift`: one box collider, 0.8 m, follows the crate's world position, height and turn each frame
the crate moves (`W.updaters`; nothing happens while it is still), and is switched off while the crate is hidden. Never
stood on (`noStand`), see-through. A crate set down on him is the case `move()` pushes him out of.

**Counts:** walked at from three sides: stops 0.8 m from its middle (before: through it). Set down on him: 0 overlap
after, 8 of 8 walks out and 8 of 8 jumps out. Athletic jumps at it from 1.5 m (8 ways, two take-off times, 10 run-ups
clear): none on its top, none inside it, none held. Hidden: the collider is off; shown: on.

### Trade-offs

- The guards are invisible walls over railed sea walls: the plain rail cannot be jumped over there any more, and the
  posts' tops along them cannot be stood on (his middle stays 0.4 m from the guard, short of a post). Near the ferry's
  gangway the guard stops 0.3 m past the wall's face, short of her side.
- The rescue hop may now pass where a guard stands (never land in one): it can cross the air over a lip's edge.
- The crate is now solid but never a floor.
- No per-frame cost from the guards; the crate's collider is re-indexed only when the crate moves.

### Left

- Pre-existing judged stops not on the known list, the same in both modes (rooms and outdoor, above).
- The two post tops above (unreachable in play).
- The north arc chord's lip and the bank below it: not held, but most ways off end in the sea (put back); the same in
  both modes (above), not changed here.
- Elsewhere, a saved spot at a floor's very edge over the sea may still load on the sea bed below (the load grounds him
  on the top ground read 5 cm in); only the harbour's guarded lips are handled.

**Known list**: isle_undergas (3252.54, 1746.9) and isle_platform (3926.33, 1803.35) added (open, pre-existing seam
between two sunk crates, the same in both modes). None dropped.

**Tests** (automated runtime only, SwiftShader):
- rooms and outdoor sweeps, both modes, above;
- full Citadel sweep, both modes: PASS (this build run again after each later change: the guard's foot, the load
  path and the hop, the guard ends; the same counts each time);
- the harbour and crate probes, both modes, above;
- `chapter1.mjs`: 36/36 PASS, run twice, the second after the last `physics.js` change (before the guard ends,
  `island.js` only) (6 captures written, not reviewed);
- not rerun after the load path, the hop and the guard ends: the rooms and outdoor sweeps and the escape mode (by
  source they act only where a lip guard exists, the Citadel harbour).
- module parse: bad = 0.

**Retest**: `SERVE=1 ONLY=citadel SAMPLESMAX=20000 MAXMS=1500000 node tests/stuck-sweep.mjs` (add
`QS='&stuck288=old'` for the A/B); `SERVE=1 KIND=rooms node tests/stuck-sweep.mjs`; `SERVE=1 KIND=outdoor node
tests/stuck-sweep.mjs` (add `QS='&stuck287=old'` for item 1's A/B).

## 4g. ORDER-111 (2.12): the two spots the desktop's walk by keys found (STUCK-HAND-108)

**Evidence:** real GPU (GTX 1050, Chrome), on the desktop; the 8-heading probe (`lba3-bench/hw82/pier108.mjs`: put there,
then Up held 2 s per heading, walking and jumping, Athletic and Normal); the Citadel patches and the full sweep below.
**Escape:** `?stuck111=old` (chained after STUCK288's: any older escape sets it too) puts both changes back.

### 1. The ravine under the plateau's rim, north of the toe wall (Citadel -122.33, 7.6, -63.87)

**Cause** (a 0.33 m map of the ground and colliders, `grid111.mjs`):
- Off the rim (11.1–11.4), the ground drops 3–4 m in slopes too steep to stand on.
- They end in a pocket of three flat cells at 7.5–7.9 (-122.6..-122.3, -63.9..-63.2).
- Round the pocket: those slopes on two sides, the toe rock to the west (9.7–11.9), and on the last side a steep fall to
  the sea.
- He slid in from the rim. In Normal no key moved him (16 tries, under 0.2 m each). In Athletic only a jump took him out,
  into the sea. The camera looked down into the rock.
- The sweep never reached the pocket (0 trapped in both modes): it walks in from the rim and stops at the slope.

**Fix** (`cliffs.js rockFootColliders`, `RAVINE111`):
- As STUCK-287's trough: every steep cell in x -122.8..-119.85, z -64.95..-62.7 is an invisible wall 1.9 m over the
  highest ground round it (top 15.2).
- With `pit` (PIT111 = 3 m), so are the pocket's flat cells, the ones more than 3 m under that ground. The plateau's
  edge cells at 11.1 stay walkable.
- The walls are `noStand`, `seeThrough`, `noBall`, `camSkip`, `noCamOcc`, `outAnyFloor`. He walks along the rim now.

**Counts and probes:**
- **Patch** (`AT=-121.5,-65.5 MAXR=8`):
  - before: 458 cells, 1 notch, 0 trapped;
  - after: 441 cells, 2 notches, 0 trapped;
  - PASS both.
- **The new notch, (-120.45, 12.61, -62.48), 68°:** a toe top between the new wall and a 0.67 m higher toe cell, listed
  and not judged. The 8-heading probe walks out of it at 0°, 45° and 90°, both behaviours.
- **The old pocket, probed after:** put inside the new wall he stays (a probe only: no walk, drop or jump reaches it now).
- **A save made there:** it loads him in the square, in both modes alike: the game's own safe spot.

### 2. The depot's lane along the south fence (Citadel -71.2, -77.43)

**Cause:**
- The fifth breakable crate (`island.js CRATES`, at -70, -76) stood askew 1.3 m off the fence, east of the two stacks
  STUCK-282 squared.
- It made a lane along the fence, a dead end whose corners held him: 10 of 16 tries, out only by heading back.

**Fix:**
- That crate is square against the fence now (-71.1, -77.3, 8 cm off its collider), against the east stack. The lane's
  mouth is shut, and the fence beyond it is open yard.
- Its place in the list is kept (saves store broken crates by index). The stacks' walkable tops are unchanged.

**Counts and probes:**
- **Patch** (`AT=-71,-76 MAXR=6`): after, 226 cells, 0 notches, 0 trapped, PASS. The patch's "before" run seeded no cell
  (0 reached), so it is not a comparison.
- **Probe after,** at the old corner (-74.54, -72.86): out in 10 of 16 tries, as before (a corner of the yard, not the
  lane). At (-71.2, -77.43), the new crate stands where he was put; the probe pushed him out past the fence (a teleport
  only, not a path).

### 3. The pier pocket (-127.14, 1.82, 49.44), re-checked on this head (with STUCK-288's guards): it still holds him

- **Normal:** 0 m in 16 of 16 tries.
- **Athletic:** out by a jump in 7 of 8 headings, and by walking to the south-east (1.6–3.6 m).
- **What holds him:** the 0.4 m strip of the pier's edge (top 1.82) outside the rail, between the crate stack's thin side
  box (x -126.65, top 2.8), the posts at z 48.35 and 50.57 (top 2.85) and the edge, where the rail's collider is off
  (`gap`).
- **Also seen:** Xil stands right by it during her talk.
- Not fixed here (STUCK-288's area).

### The full sweep after (`SAMPLESMAX=20000`)
- Citadel: 38,515 cells, 12,594 samples, 0 trapped, 9 notches (0 new).
- PASS on all three checks.
- The known list is unchanged. Neither spot was on it: the sweep found neither.

**Retest:**
- `SERVE=1 ONLY=citadel AT=-121.5,-65.5 MAXR=8 SAMPLESMAX=20000 node tests/stuck-sweep.mjs` (add `QS='&stuck111=old'`).
- The full one: `SERVE=1 ONLY=citadel SAMPLESMAX=20000 MAXMS=1500000 node tests/stuck-sweep.mjs`.
- On Windows, `stuck-sweep.mjs` line 64 needs `fileURLToPath` in place of `.pathname`: run-only here, not committed.

### 4h. PIER-301: the pier pocket (-127.14, 1.82, 49.44), closed (v213)

- **Where it is:** inside STUCK-288's lip guard over the leg's west lip (x -127.40..-126.54, z 48.0..50.92, 2.05–5.95 m).
  Nothing reaches it in play: the sweep's flood fill (walks, drops, Athletic jumps) never gets there (0 trapped). Only a
  probe that puts him there does, and a save made there already loads on the deck (`W.lipSpot`, `game.unwedge`).
- **Why it held him when put there:** move() pushes him landward out of the guard, into the rail; the last net
  (actors.js) did not fire because the sea a step west reads as a way off (`boxedIn` is false).
- **Fix:** in the last net, after 2 s of trying to walk without moving 0.8 m, a hero inside a lip guard gets
  `game.unwedge()`: over the rail onto the deck (-126.13, 1.75, 49.44). Nothing else changes; no per-frame cost (the
  check runs once per 2 s held, as the net does).
- **Counts** (`tools/pier-pocket-probe.mjs`, 8 headings, 3.2 s each): Normal before 5 of 8 held (0.17 m), after 0 of 8
  (1.0–4.2 m); Athletic unchanged (out every way). Patch sweep `AT=-126.5,49.5 MAXR=8`: PASS.
- Escape `?stuck301=old` (chained to `STUCK111_OLD`). Evidence: automated runtime only (SwiftShader).

## 5. Retest

```bash
cd lba3
SERVE=1 KIND=rooms node tests/stuck-sweep.mjs                    # ~6 min
SERVE=1 KIND=outdoor MAXMS=90000 node tests/stuck-sweep.mjs     # long; PART=1/3 … to split
SERVE=1 V182=1 ONLY=citadel AT=-50.5,72.0 MAXR=9 node tests/stuck-sweep.mjs   # the method's own check
SERVE=1 node tests/well-71.mjs
```

## 4h. 4.12 night (after v220): every outdoor area on chapter 10's save (`SAVE=base-13`)

`SERVE=1 KIND=outdoor SAVE=base-13 TAG=ch10-outdoor node tests/stuck-sweep.mjs` (captures/stuck-sweep/ch10-outdoor.json):
17 areas, **0 trapped**, 50 notches (16 not on the known list). Compared with `QUERY=place325=old` on citadel, zeelich,
desert, hamalayi (ch10-old.json): most of the new notches are there without PLACE-325 too (chapter 10's own state). Four
are PLACE-325's, every one walked out of (esc ≤ 0.01, not trapped), left open:
- citadel (-48.07, 60.61), 0°: a low 3 m wall's end and the moved Bug St. sign's post (cyl r0.08 @-48.07,61.09). **Fixed by SIGNS-613** (8.12): the post was the lane landing's sign, lanegate.js; it stands against the railing now (docs/lba-maturity/SIGNS-613.md).
- citadel (-37.11, -7.83), 49°: a post (cyl r0.2 @-37.00,-8.40) and a 1.35 m bench-like box beside it.
- desert (3381.38, -76.54), 13°: a thin wall and a 2.3 m low crate row put against it.
- desert (3451.52, -122.21), 11°: a 0.4 m crate put by a building.
Next: move each item flush or 0.6 m clear (STUCK-320's rule), then `ONLY=citadel,desert SAVE=base-13` again.
Evidence: automated runtime only (SwiftShader).

Rooms, same save (`KIND=rooms SAVE=base-13 TAG=ch10-rooms MAXMS=30000`, captures/stuck-sweep/ch10-rooms.json): 148 rooms,
**0 trapped**, 242 notches (10 not on the known list: c3gallery, condA ×3, butemple, wtent, asylum, sewer, …), every one
walked out of. Left open with the four above. Automated runtime only (SwiftShader).

Correction (same night): the four "PLACE-325" notches above were the full sweep's sampling (6000 of ~14,000/18,000
samples, chosen evenly over a cell grid that differed by a few dozen cells between the two runs). Swept densely from
each spot (`AT=x,z MAXR=5 SAVE=base-13`), with and without `place325=old`: **0 notches, 0 trapped at all four**. Closed.

## 4i. NOTCH-613 (10.12): the known list outside bumaze judged

Every open entry outside bumaze swept again on this build and judged; the real ones fixed (`src/game/notch613.js`, a
few props moved flush; `?notch613=old`), the fixed and the stale ones (not found by a full sweep of their area) taken
off the list: 143 → 93 entries. Table and results: docs/lba-maturity/NOTCH-613.md. Kept, with their reason:
- condB (3753, 4.2): a flat 0° seam between two crates, not held (the walk-out frees him, 1.74 m).
- isle_undergas (3252.54, 1746.9) and isle_platform (3926.33, 1803.35): flat seams between two sunk crates, the same
  stop in both modes, out by an 8-way walk (STUCK-288).
- isle_celebration (2893.51, 1809.32): found only on chapter 10's save (`SAVE=base-13`); not swept again.
- bumaze (89): the maze's corridor stops, kept as designed (all under 25°; none of 25-60° held).
Evidence: automated runtime only (SwiftShader).
