# STUCK-320: the three corners GUARD-319 found (registry rows 110-112, plan P-G)

The user's rule: players never get stuck. `tests/feedback-guard.mjs` (GUARD-319) found three places where Twinsen is held
(none traps him for good). Each is fixed where it is made, behind `?stuck320=old` (or any older STUCK switch), which
puts back the old placement exactly. Built on `ccr-c1c2c4b9-dep6ed` at 0e94d468 (the GUARD-319 merge).

Evidence: **automated runtime only (SwiftShader)**: headless Chromium, the stuck sweep's flood fill and walk-out
(`tests/lib/stucksweep.js`, the hero's own `Hero.update`, then held keys), on 4 shared cores. Nobody played these
spots by hand. The pictures were not judged by eye beyond a check that they show what the captions say.

## 1. Citadel (chapters 2 and 10), the house at (-68.7, 11): row 110

**Cause (traced, corrects the registry).** The cylinder in the wedge (r 0.82, 0.63 m high, at -65.89, 15.27) is not a
street tub. It is a boulder of the island's random scatter (`world.js`, the rocks' colliders). The scatter dropped a
boulder within 0.2 m of a house (`blockDist(...) < r + 0.2`). This one stood 0.36 m off the house's north-east corner,
a 20° inner corner he was held in, and a 30° turn did not free him. The two NOTCHES-275 chamfers there did not clear it.
The street tub beside it (`citydress.js`, -65.05, 12.65) was not part of the wedge.

**Fix at the cause, for both placers.** One rule (`physics.js` `WALL_SHUT` 0.1, `WALL_OPEN` 0.9 m: his 0.4 m radius
twice, plus 0.1): a placed piece leaves a wall either no gap or room for him.

- **Boulders** (`world.js`, the rock filter): a boulder is left out within `WALL_OPEN` of a house, not 0.2 m. It is
  left out the way the filter already leaves rocks out (scale 1e-4, no collider), so the instance order, the three
  variants and the colour draws are unchanged. **3 of 65 boulders left out**: (-65.89, 15.27) (row 110),
  (-25.22, 24.53) (0.37 m off a house), (-56.24, 75.86) (0.83 m off a house).
- **Street pieces** (`citydress.js` `place()`, plan P-G). A wall: a solid that stops him on the ground there, a metre
  or more along a side (a house, a shed, a terrace edge, a stall, the copper pipe), not a chamfer. Against a wall a
  piece may now stand 0.01 m off (it kept 0.1 m, which itself left a gap). A spot whose gap to a wall is 0.1-0.9 m is
  moved the shorter way: shut against the wall (at most 0.6 m) or out to 0.92 m, square to the wall or with a step of
  up to 0.3 m along it, if the new spot passes every other rule of the dresser. Else the dresser's next try, else the
  piece is skipped. `W.cityDress.wallMoved` and `wallLog` say what the rule did.
  - **0 street pieces dropped; 15 of 30 moved** (14 by the gap rule, `wallMoved` 14 at HEAD, and 1 by the smaller
    pad). 9 door tubs by 0.03-0.05 m out (invisible); the info stand 0.12 m out (barely); 5 visibly: the lane's bench
    0.27 m back to the south house's wall, the quay's bench 0.37 m back to the harbour master's shed, a door tub 0.34 m
    to its house's corner (-57.7, -10.8), the lighthouse junction's signpost 0.24 m north (0.9 m off the copper pipe),
    and a door tub 0.30 m (-24.4, -19.8), which now takes its designed spot against the terrace edge (the 0.1 m pad had
    pushed it off; the pad change, not the gap rule). Bins stay where BENCHES-1 put them
    relative to their benches (they follow the bench). `W.seats` follow the benches (walkrounds' `seatAt` finds them).
  - The signpost's STUCK-SWEEP stretch collider (it closed the 0.68 m to the pipe) is not added when the post stands
    0.9 m off; it would have left a 0.2 m gap to the post.
- **A crate found on the way** (`island.js` `CRATES`, the ninth, -27, -27). With the pieces refitted, the full
  Citadel sweep reached a 17° held wedge between this crate (askew, 0.35 m off the stone house's south wall) and the
  wall, at (-27.27, -26.12). The colliders there are the same old and new; the old sweep did not reach that spot.
  It now stands square against the wall, 3 cm off (-27, -26.56, turned as the house). Its place in the list is kept
  (saves store broken crates by index).

## 2. Hamalayi, the monastery's gate (chapter 7): row 111 and its listed twin

**Cause.** The two lantern posts inside the gate (`hamalayi.js`, `gateLantern`, r 0.2) stood 0.70 m off their gate
pillar's inner corner and 0.75 m off the front wall: both narrower than him. One twin (4331.24, -34.8) was on the known
list as "measured, not yet fixed"; the other (4336.73, -34.83) was row 111.

**Fix.** Both posts 0.25 m further into the yard (`mz + 8.45`, was 8.7): 0.94 m off the pillar, 1.0 m off the wall,
0.95 m off the open gate leaf. The known entry (hamalayi 4331.24, -34.8) is **removed** from
`tests/fixtures/stuck-sweep-known.json`, so the guard now fails if either twin comes back.

## 3. The well, chapter 1's save (far wall, z > 0): row 112

**Cause.** Not a terrain bank: the floor is flat there. The far wall's dressing rocks (`interiors.js`):
- (1087.06, 6.28): a slate rock and a blue rock 0.44 m apart with the railing behind: a pocket. Merely touching (my
  first try) still left a sliver between the two and the railing that he was squeezed into (held, 32°).
- (1108.75, 6.8): a blue rock and a slate rock 0.77 m apart, 0.05-0.12 m off the back wall: a slot he was squeezed
  into and held against the wall.
- (1098.66, 6.01): a slate rock 0.03 m off the cleft's east edge (its collider). At that cusp every push out of the
  rock ended over the cleft and was refused (`physics.js` `move`), so he stood in the rock.

**Fix (positions only, nothing new drawn):** the west blue rock 0.7 m west, its centre 1.1 m from the slate rock's
(they meet behind the railing's face); the cleft's slate rock 0.9 m east and 0.1 m back, 0.9 m clear of the edge and
against the back wall; the east blue rock 0.15 m west and 0.08 m back, 0.92 m off its slate rock and against the wall.
The near bank's known notches (z -5.6 to -6.8) are left as they are (listed, not part of this task).

## 4. Runs (automated runtime only, SwiftShader)

| What | `?stuck320=old` | default |
|---|---|---|
| `CHAPTERS=1,2,7,10 SERVE=1 [QUERY=stuck320=old ONLY=STUCK] node tests/feedback-guard.mjs`, STUCK | ch1 FAIL (the 3 row-112 wedges), ch2 FAIL (-66.31, 14.11), ch7 FAIL (4336.73 and 4331.24), ch10 FAIL (-66.31, 14.11) | PASS in all four |
| the same, every other check (default only) | not run | ch1, 2, 7 all PASS or N/A as before; ch10 WALK FAIL once (Brix, 12°, see below), other checks PASS |
| Full Citadel sweep, `ONLY=citadel SAMPLESMAX=20000 MAXMS=1500000 node tests/stuck-sweep.mjs` | PASS: 38,379 cells, 12,526 samples, 10 notches listed (0 new) | PASS: 38,538 cells, 12,598 samples, the same 10 notches (0 new) |
| A 5 m patch round each of the 18 pieces moved or dropped and row 110's spot (one page) | 2 judged wedges (row 110, from two patches) | 0 |
| The well, `SAVE=base-01 ONLY=well SAMPLESMAX=20000` | FAIL: 3 new (rows 112) | PASS: 9 notches, 0 new |
| The well, a new game | not run | PASS: 0 new |
| Hamalayi, `SAVE=base-10 ONLY=hamalayi AT=4334,-38,21.84 MAXR=7` | (guard) both twins | PASS: 0 notches |
| `node tests/module-parse.mjs` | | PASS |

**ch10 WALK.** The default run's WALK check failed once in chapter 10 (Brix, one 12° swing back and forth near
another resident at 15.4 s). Brix's round includes the lane's bench, which moved 0.27 m, so it was re-run alone
(`CHAPTERS=10 ONLY=WALK`), twice each way: default PASS, PASS; `QUERY=stuck320=old` FAIL (Pico, 13° at 9.3 s), PASS.
The check is flaky in chapter 10 with or without this change; nothing here points at the moved bench.

**Not counted as moved:** the Hamalayi lanterns (2), the well's rocks (3) and the crate (1) are hand-placed and listed
above. Citadel total: **3 boulders left out, 15 street pieces moved (5 visibly), 0 street pieces dropped, 1 crate
moved, 1 stretch collider no longer added.**

## 5. Cost

No mesh is added. The boulders keep their instances (scaled to nothing, as the filter already does); the street pieces
stay in the same 40 m kit cells; the hand-placed rocks, lanterns and crate move within their own kits. Colliders at
Citadel: 5,722 old, 5,711 new (3 boulders, the stretch, and the chamfers that went with them). Draw calls: the same
old and new in all 14 picture views (e.g. 153, 158, 99 at the tub, the quay's bench and the crate); triangles in view
the same or a few hundred fewer where a boulder is left out. Placement runs once at load; nothing runs per frame.

## 6. Pictures

`captures/stuck-320/sheet.jpg`, before (`?stuck320=old`) | after, from `tools/awning317-shots.mjs` with the views in
`tools/stuck320-views.json`, made by `tools/stuck320-sheet.py`. Automated runtime only (SwiftShader).

## 7. Not verified

- Nobody played these spots by hand, on a real GPU, or with a gamepad.
- The pictures show the moves; nobody judged the composition by eye beyond the captions.
- Other areas' placers (rooms, other towns) were not given the wall rule; only the Citadel dresser and scatter, the
  Hamalayi gate and the well's far wall changed.
- Narrow gaps between two small props (a tub and a door's lamp post, 0.28-0.33 m) are left: the rule is about walls,
  and no sweep found them holding him.
- The boulders' rule measures against the scatter's own blocks (`blockDist`: the houses, the asylum's block and the
  sewer hatches), not against sheds, stalls, terrace edges or other props; the full Citadel sweep found no boulder
  wedge against those.
- "`?stuck320=old` puts back the old placement exactly" is **source only** (each change is a ternary on the switch),
  backed by the old runs failing at exactly the old wedges and the old full sweep matching. No collider dump of the
  switch was diffed against 0e94d468.

## 8. Retest

```
SERVE=1 ONLY=citadel AT=-62.6,11.0 MAXR=7 SAMPLESMAX=20000 node tests/stuck-sweep.mjs          (row 110; QS='&stuck320=old' fails)
SERVE=1 SAVE=base-10 ONLY=hamalayi AT=4334,-38,21.84 MAXR=7 SAMPLESMAX=20000 node tests/stuck-sweep.mjs
SERVE=1 SAVE=base-01 ONLY=well SAMPLESMAX=20000 node tests/stuck-sweep.mjs
SERVE=1 ONLY=citadel SAMPLESMAX=20000 MAXMS=1500000 node tests/stuck-sweep.mjs
CHAPTERS=1,2,7,10 SERVE=1 node tests/feedback-guard.mjs                         (QUERY=stuck320=old ONLY=STUCK: FAIL x4)
```
