# DENSE-512: signs side by side, and the empty plaza in Ballastra

Asked by the user, 4.12: "No area should be too crowded or too empty. For example, several signs right next to each
other makes no sense. And there was a picture of a very empty place in Ballastra, also not good; things need to be
added, but in good taste."

Branch: the worktree's, reset to `ccr-c1c2c4b9-dep6ed` before the work. Evidence: **automated runtime only
(SwiftShader)**. Nobody played this. The pictures were looked at by the agent only.

Switch: everything is on by default. `?dense512=old` restores the layout from before exactly. Proof: a dump of every
street piece, readable sign, seat, collider and island item, taken with the switch, matches the dump of the head before
the work. The one difference is a moving collider at (-43.2, -10.4), whose top is 6.65-6.68 from run to run on either
head. Nothing is saved, so an old save loads into either layout. Code: `src/game/dense512.js` (`DENSE512`, `SIGN_GAP`).

## How the signs were found

Three censuses, because no single list holds every sign:

1. **Builders' lists, Citadel and the Zeelich islands** (`tests/dense512.mjs` part 1). Citadel: the street dressing's
   posts, boards and town map, the readable signs (`W.signs`), the cart stops' posts, the lane landing's sign, the
   spaceport's post and ticket kiosk. Each island: its posts, departures board, warning signs and boards. Prints every
   pair under 6 m (PAIR) and fails on a pair under 4 m not on its known list.
2. **Every built area, by the signs' own colliders** (part 1b). A post's arms and a low board carry a `sign` collider
   (`signcol.js`). 50 signs in 10 areas: Citadel, the desert, Hamalayi, the Zeelich islands, two interiors. It does not
   see a board whose collider is a plain box (the notice boards, the departures boards); part 1 lists those.
3. **Every area, by the placement recorder** (`tests/world-sense.mjs` `DUMP=`, then `node tools/dense512-pairs.mjs`).
   87 signs in 20 areas (Citadel, Zeelich, the desert, Hamalayi, the islands, interiors). After the change, its
   only pairs under 6 m are the island warning signs below.

Not surveyed by a census: the three Ballastra areas and the p68 area. Their builders merge meshes into batches, so no
census names a sign there. Source only: the Arch District has one notice board, on its south quay; no pair.

Before (`QUERY='&dense512=old'`), pairs under 6 m:

| Area | Pair | Distance |
|---|---|---|
| Citadel, harbour path / lane | four-arm junction post · the lane's HARBOUR notice board | **3.72 m** |
| | the same board · the BRIDGE cart stop's post | 4.14 m |
| | junction post · BRIDGE cart stop | 5.46 m |
| | the HARBOUR pictogram post (`w_sign_harbour`), 7 m west | said what the board says |
| Citadel, harbour | harbour junction post (-105.6, 41.6) · HARBOUR cart stop | 4.90 m |
| Citadel, spaceport bridge | BRIDGE cart stop · ticket kiosk | 3.89 m |
| | ticket kiosk · bridge-foot post | 3.22 m |
| Celebration, shuttle landing | departures board · direction post | **3.29 m** |
| Under Celebration | warning sign · post | 5.54 m |
| The Lift Dock | warning sign · post | 4.72 m |

## Changes

| # | Place | What | Why |
|---|---|---|---|
| 1 | Citadel, where the harbour path leaves the lane (-43, 31) | The lane's HARBOUR notice board moved from (-42.8, 34.6) to the harbour path's start, its north side at (-53.0, 29.6), turned to face the path and the lane. It is still the second board, so `story/stands.js` still reads it as 'lane' and E still gives its HARBOUR notices. `citydress.js` | It stood 3.7 m from the junction post and 4.1 m from the cart stop: three signs in one spot. The path's mouth itself is a resident's place (2 m) and the path's own width, so `place()` refused (-50.5, 29.9) and (-50, 29.6) |
| 2 | Citadel, 7 m west of the same junction (-50.5, 30) | The HARBOUR pictogram post (`w_sign_harbour`, "Harbour · Ferry to Desert Island") and its two colliders are gone. `island.js` | It said what the board now standing there says: every one of the board's notices begins "HARBOUR · Ferry to Desert Island". No quest or tutorial line names the post (grep of `w_sign_harbour`: the sign's own text only) |
| 3 | Every Zeelich island's landing (`zislands.js` `api.signs`) | The landing's direction post is looked for at least `SIGN_GAP` (5 m) from the departures board: right or left, a step further on, then round the landing out to 12 m. Where nothing fits, the landing keeps the board alone. Only Celebration changes: its post (FESTIVAL / THE FIGURE / SHUTTLE) stood 3.3 m from the board, and now stands 6.9 m from it, 4.4 m from where it stood. Every other island's post already stood 6.8 m or more from its board | Board and post side by side, the post's SHUTTLE arm pointing at the shuttle next to both. Fixed in the placer, so a future island gets the same rule |
| 4 | Ballastra, the Water Gardens' west plaza: 21 × 49 m of bare paving, the first view from the Arch District gate | Added: a planted bed (3.2 m, a stone kerb 0.45 m high) with a small tree at the head of the upper basin (-41.5, 6); two benches facing the water east of it; a ballast pot and a terracotta pot past the north bench; two herb pots at the bed's west corners; a stone herb trough either side of the gate, against the west parapet (6 m off the gate's axis). `ballastra/gardens.js` | The user's "very empty place". Existing kits and materials only: the gardens' cap stone, timber, the bank's grass, vertex colours. The tree, bed and trough meshes are cached and merged into the gardens' batches, so no new draw-call kind (source only: not measured) |

Placement rules for change 4:

- Every piece stands on the plaza floor (UP 6.4). The bed's tree stands in the bed's soil.
- Each piece has a collider: block, `noStand` where he should not climb, `seeThrough` so the camera does not jump.
- Nothing is on the way from the gate to the paths, the gauges, the hatch or the House of Balances causeway. The test
  checks every stand, spot, spawn and safe point on the plaza against the colliders (0.5 m).
- The STUCK-320 rule holds: no gap under 0.9 m between a piece and a wall or another piece.

## Left as found (measured, with why)

- **Citadel, spaceport bridge (open decision for the user)**: the BRIDGE cart stop, the ticket kiosk 3.9 m from it, and
  the bridge-foot post 3.2 m from the kiosk. The kiosk is the port's ticket booth, a 2.1 × 1.4 m counter; TICKETS ·
  INFO is its fascia. The test's known list treats it as a booth, not a sign. The cart stop and the post are 7.1 m apart.
  From the bridge the three still read as a group; moving the kiosk or the post is a spaceport layout change, not made
  here.
- **Citadel, harbour**: the harbour junction post and the HARBOUR cart stop, 4.9 m apart. They do different jobs (a
  direction, a stop he calls the cart at), and CLUTTER-203 approved the quay's layout.
- **Bug St. sign** (`town.js`, by Twinsen's garden path): its board is 4.1 m from the junction post at (-43.3, 73.2).
  It names the street; it is not a direction. Over the 4 m line, so no test flags it. For the user to decide.
- **Under Celebration and the Lift Dock**: a warning sign 5.5 and 4.7 m from the direction post. A danger notice by a
  drop does a different job from the post.
- No other pair under 4 m in any census above.

## Pictures

`captures/dense-512/sheet.jpg`: eight rows, left `?dense512=old`, right the default; the frames are in
`captures/dense-512/before/` and `after/`. Play camera, 960 × 540, Balanced, noon. Automated runtime only (SwiftShader).
Made with `SERVE=1 node tools/dense512-shots.mjs <dir>/after` (and `<dir>/before '&dense512=old'`), then
`python3 tools/dense512-sheet.py <dir> captures/dense-512/sheet.jpg`.

## Tests (automated runtime only, SwiftShader; one browser at a time)

| Test | Default | `?dense512=old` |
|---|---|---|
| `SERVE=1 node tests/dense512.mjs` | **PASS** 9/9: no pair under 4 m (lists, 53 signs; colliders, 50 signs); lane board read ("HARBOUR · Ferry to Desert Island: …"); plaza marks clear (8); bed built; put inside each of the 11 new pieces at floor level (the ground under each, 6.4 on the plaza, 2.3 at the board, read through the pieces, which are not floors), he gets out (0.0 overlap, 1.9-5.0 m off) | **FAIL**, as meant: junction post · lane board 3.72 m, Celebration board · post 3.29 m. The collider census alone passes there (those boards have plain colliders) |
| Layout dump, every piece, sign, seat, collider, island item | only the listed changes: the board moved, `w_sign_harbour` and its 2 colliders gone, Celebration's post moved (its pole and arm colliders, plus one slot fill that physics builds by itself between an arm and a neighbour: `physics.js` slotFill, its bottom 12.22 over its top 10.89, so it stops nothing), 11 plaza colliders added | identical to the head before the work (one moving collider apart) |
| `SERVE=1 SHOTS=0 node tests/interact-pick.mjs` | **PASS** 22/22 | not run |
| `SERVE=1 node tests/ballastra-gardens.mjs` (walks the plaza, the gauges, the hatch, the paths by input) | **PASS** 22/22 | not run |
| `SERVE=1 node tests/world-sense.mjs` (signs blocked, walk-by) | **PASS** 15/15 | not run |
| `stuck-sweep ONLY=bl_gardens AT=2952,-4597,6.4 MAXR=16` | **PASS**: 2157 cells, 334 samples, 0 trapped, 0 notches | not run |
| `stuck-sweep ONLY=citadel AT=-50,31 MAXR=8` (the board's new spot) | **PASS**: 590 cells, 179 samples, 0 trapped, 0 notches | not run |
| `stuck-sweep ONLY=isle_celebration` (whole isle) | **PASS**: 4305 cells, 2131 samples, 0 trapped; 1 known notch at (2878.1, 1803.3), 11 m from the post | not run |
| `SERVE=1 CHAPTERS=2,3,13 node tests/feedback-guard.mjs` (Citadel; Zeelich; the gardens) | **PASS** 25/0 (N/A: EPICK ch3 and ch13, TROUGH ch3 and ch13, WALK ch13, each with its reason) | not run |
| `SERVE=1 CHAPTERS=1,4,5,6,7,8,9,10,11,12,14,15,16 node tests/feedback-guard.mjs` (one page, chapter after chapter) | 102 passed, 2 failed: ch10 STUCK (two wedges at (-37.6, -8.4), 40 m from any change) and ch16 SCENE (the opening's check, a story check) | see the next two rows |
| `CHAPTERS=10 ONLY=STUCK`, alone | **PASS** (447 + 403 cells, no wedge) | **PASS** (447 + 403 cells, no wedge) |
| `CHAPTERS=16 ONLY=SCENE`, alone | **PASS** | **PASS** |

Old saves: nothing of this is saved, and feedback-guard loads the campaign fixtures (chapters 1-9, 14-16) and staged
saves (10-13) into the changed layout. The probe above covers a saved position that falls inside a new piece.

Celebration's post now stands on the grass bank by the landing (terrain 10.63, the paving 9.79 below it), 0.8 m higher
than before; the picture shows it standing on the bank.

So every chapter, 1 to 16, passes feedback-guard with this change. The two failures happened only in the long one-page
run, where each chapter loads into the page the chapter before left; run alone, both pass with and without the switch.
Their static colliders round (-37.6, -8.4) are the same in both layouts (the dumps). They are not from this change,
and not fixed here.

A first Celebration sweep with `AT=2891,1810` found 0 cells (the patch seed was not on a floor). It proved nothing and
is not counted; the whole-isle sweep above replaces it.

No new text, so the Hebrew bundle and dialogue-check are not affected.

## Not done

- No one played this. The pictures are SwiftShader frames looked at by the agent.
- Draw calls and frame time were not measured.
- The spaceport bridge's three pieces and the Bug St. sign are left for the user (above).
