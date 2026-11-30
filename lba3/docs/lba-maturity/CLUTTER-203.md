# CLUTTER-203 (P203): a calmer, more readable world

The user (29.11, status.md P203): "check the world isn't cluttered with objects — e.g. Citadel's harbour has too much
stuff": too many props (crates, barrels, signs, stalls) and too many people crowded together. The goal: LBA2's clear
spaces. **Remove or thin, never add.** Seven areas, in the user's order.

Evidence for everything below: **automated runtime only (SwiftShader, headless Chromium)**. Nobody played it. No real-GPU
timings.

## The switch
- `?clutter203=1` turns the pass on. **Off by default** until the user approves the pictures; the default (also
  `?clutter203=old`) is the world exactly as before. `src/game/clutter203.js` (`CL203`, `cut203`, `AREAS203`).
- Nothing is saved and no flag is added: an old save loads into either world.
- How a piece is left out, so nothing else moves:
  - island.js `crateStack` and `barrels` still take the random draws of a left-out piece (the island's random stream
    feeds everything built after the harbour).
  - citydress.js keeps a left-out piece's ground reserved in its fit, so every later piece is fitted exactly as before
    (no piece shifts, none that was skipped appears). The left-out ones are listed in `W.clutter203`.
  - Each left-out piece's collider goes with it. None was a step or a foothold (below, per piece).

## Method
- **Census** (`SERVE=1 node tools/clutter203-census.mjs <out.json> [clutter203=1]`): the game's own placed-piece
  recorder (PLACE-1/PLACE-2: tests/lib/placerec.js, placeout.js, placecollect.js) names every outdoor piece by its
  builder; the tool keeps those inside each area's boxes (`AREAS203`), with every collider there and citydress's items.
- **People**: present and shown inside the area's boxes, after a minute of the residents' rounds, at the area's chapter
  (Citadel: chapter 1 with the water back; Kesh and Port Ludo: chapter 4; Zeelich: its first visit; Ballastra:
  chapter 11 by flags).
- **Pictures and draws** (`SERVE=1 node tools/clutter203-shots.mjs <dir> before|after`): 1280×720 at
  deviceScaleFactor 2, Medium, the Follow camera at a play spot, then a high view; draws are three.js
  renderBufferDirect calls (main + shadow), the mean of 6 drawn frames at the play camera, people included.
- **Sheet**: `python3 tools/clutter203-sheet.py <dir> captures/clutter-203/sheet.png`.

## 1. Citadel's harbour (chapter 1, the water back)
Census (the quay, the pier's root, the customs block, Nell's lean-to, the path's end; buildings and kerbs aside): 3 lamps
on the quay; 3 flower beds; 2 benches, one with a street bin; 1 sign post (PIER / SQUARE / SPACEPORT) and the ferry
board; 2 flag poles at the pier's root, the harbour bell; 3 crate stacks (4 crates) in the quay's corner, the 3-crate
Esmer cargo (the story's), Tobb's pile (6 crates), the held Esmer crate roped off, 3 spare Esmer crates beside it, the
honey jars' pallet; 4 barrels and a net heap by the harbour master's shed, the shed's own barrel and crates, Nell's
water barrel, the container barrel at the quay's end; the searchable luggage on the quay; 1 street mooring bollard
(the fit skips the other two), 2 mooring bitts; Felix's crab pot; LBA2's bollard runs and lanterns; 156 colliders. **People: 6** (Doran,
Odile, Nell; Felix, Marda, Sefa), spread over the quay; none stands in another's way in the pictures.

| | What | Why |
|---|---|---|
| **Removed** | 2 of the 3 crate stacks in the quay's north-west corner (the 2-high stack and the small one; 3 crates) | three stacks where one tells it, beside the story's Esmer cargo and Tobb's pile: the corner read as a crate yard. Nothing stands on them: no find, no giver, no step to anything (the bell is on its own post; the corner has no fight). The 1-crate stack stays |
| **Removed** | 2 of the 4 barrels by the harbour master's shed (the lying one on the quay's south edge, one standing) | four for two. The two inside the `quay-barrels` giver's circle stay, so the search there is unchanged |
| **Removed (not visible)** | the 3 spare Esmer crates (one collider) by the held crate | a buried leftover: they stand on the ground below the sea wall's edge (their collider's top 0.76 m, the quay at 2.47), out of sight from the quay (the booth's corner looks the same in the before and after pictures). Not a visible change; it takes away 3 meshes nobody sees |
| **Removed** | the street bin at the quay's bench (citydress; the second, at the bench by the harbour master's shed, never stood: the fit skips it) | dressing with no use; the bench stays |
| **Kept (people)** | all 6, every stop | the heat post where Marda and Felix warm stands 1.1 m behind the back wall of Nell's lean-to, not before it: nobody blocks her. Marda came back by the user's wish (29.11). A first try left that stop out; it was taken back after measuring |
| **Kept** | the held crate, the Esmer cargo (the story toggles it), Tobb's pile (his round), Felix's crab pot, the cargo lift's crates | quest and story objects, a resident's work |
| **Kept** | the ferry board, the sign post, the 2 flag poles (each has a look prompt, wave 4), the bell | they name places or have a prompt |
| **Kept** | the quay's luggage, the container barrel at the quay's end | searchable (containers.js) |
| **Kept** | the sheds, the customs booth, Nell's lean-to, the lamps, the beds, the benches, LBA2's bollard runs and lanterns, the mooring bitts and bollards | the harbour's layout stays as the user asked (22.11: "the harbour stays as it is"); LBA2's own furniture |

## 2. The plaza / well square (chapter 1)
Census: the well (and its lid), the statue, LBA2's 4 lamps and 2 benches, Pippa's stall with its goods, 3 heat posts,
the shop's globe sign and 2 barrels (a giver), the info stand, a notice board, a sign post, the breakable crates (saved
by index), the container crate behind the stall and the container bin west of it, door tubs; 40 colliders. (The street
bins planned at LBA2's two benches never stood: citydress's fit skips them.) **People: 11** (Gilbert, Pippa, Tim, Lulu,
Joe, two Spheros, Gleb; Brix, Garrick, Tibbo).

**Nothing removed.** The square is already LBA2's open stone round the well; what stands has a use:

| | What | Why |
|---|---|---|
| **Kept** | the info stand, the notice board, the sign post | each has a prompt (story/stands.js) or names the ways out |
| **Kept** | the breakable crates, the container crate and bin, the shop's barrels | breakable (saved by index), searchable, a giver |
| **Kept** | all 11 people | 8 are the story's, with lines; the 3 residents each work a spot (the bed, the shop's counter, the benches). The crowding here is people at the well in chapter 1's story: a question for the user below |

## 3. The lane (chapter 1)
Census: from the square's south edge to the lighthouse junction: LBA2's 2 benches, 2 lamps, 3 tulip beds, trees; our
2 resting benches (each with a bin, the second with a tub), the junction's sign post, notice board, bin and drinking
fountain, LBA2's harbour sign, a planter; the pump and its kiosk, the lane gate, the hopscotch chalk; the containers
(the corner bin, the lane bin and barrel); 123 colliders. **People: 7–8** (by the moment) (Bram, Corla; Zed, Maro, Tilde, Pico, Dot, Tobb).

| | What | Why |
|---|---|---|
| **Removed** | 3 street bins (the first resting bench's, the junction's between LBA2's benches, the second resting bench's) and the flower tub past the second bench | dressing with no use, at the benches residents sit on |
| **Kept** | both resting benches, both of LBA2's | residents sit there (Brix, Zed, Ume, Maro, Tilde); a bench is also where a path ends |
| **Kept** | the notice board, the fountain, both signs, the planter | prompts (the board, the fountain), the ways named |
| **Kept** | the containers, the pump, the lane gate | searchable; The Old Pump; the lane's thread |
| **Kept** | all 8 people | spread along 60 m; nobody crowds |

## 4. Kesh's plaza (chapter 4)
Census: the market stall and Brosk, the loom and its screens, Tarra's domed house, Baldino's tall house with its
board, the oasis, a container barrel, two jars; 20 colliders. **People: 5** (Tarra, the kid, the trader, the weaver;
Safi). The plaza is open paving. **Nothing removed**: nothing crowds a path, a door or another piece.

## 5. Port Ludo (chapter 4)
Census: the pier and its PORT LUDO sign, the quay street, the old BAR and FERRY TICKETS boards, the bowls pitch on the
square, the cool room's dressing (keshlife), the glider field ring; 41 colliders. **People: 5** (Anatole, Carlo,
Gleb; Tamu, Bashir). Sand and paving with houses round it. **Nothing removed**: nothing crowds.

## 6. Zeelich's street (the first visit)
Census (the gate to the depot): 13 street lamps, 8 bench pieces (4 benches), 7 planters, 4 bins (ZEELICH-29: one at
each bench), 6 barrels, 2 banner poles, 5 blade signs, 3 awnings, 3 cage lamps, 2 notice boards, the laundry lines,
the stall and its jars, the workshop's yard clutter, the fountain; 172 colliders. **People: 13** (Nara, Oku, a
Mosquibee, a Wannie, two Twinkies, Ossel; Ilo, Aven, Kira, Fennick, Rezz, Oma).

**Nothing removed.** ZEELICH-29 is the user's pick of 27.11, made because the street read as bare; its furniture was
placed to clear every door, lane and stop. The plaza round the fountain is the busiest spot (4 lamps, 2 benches with a
bin each, 2 planters, a notice board, people). Thinning it is a question for the user (below), not a cut made here.

## 7. Ballastra's harbour (chapter 11)
Census: the pad and its ship, the pontoon row, the cargo quay (2 cranes, the lift's gantry, the customs hut, the
balance), Tessa's float; 15 lanterns, 11 bollards, 4 crate stacks on the quay (12 crates) and 2 elsewhere, 3 jar
crates, 2 net piles, 2 net racks, a barrow, sacks, 4 ballast pots, 11 herb pots, the washing line; 170 colliders.
**People: 5** (Doran, Tessa, Hobb, Ferro, Quill).

| | What | Why |
|---|---|---|
| **Removed** | 2 of the cargo quay's 4 crate stacks: the 2-crate stack between crane B and the rest of the quay (15.4, −1.6) and the 3-crate stack by the net racks (18.2, −6.4) | four stacks on one quay; the two left (by crane A's barge, by crane B's load) say "cargo". Neither is a step to anything (the latch is hit by the ball; nothing stands on a stack's top); each stack draws its own seeded randoms, nothing else moves |
| **Kept** | the jar crates (waiting for customs), the ballast pots (the lift's puzzle), the nets, the barrow and sacks, the herbs and washing on Tessa's float, the lanterns and bollards | each belongs to a part of the place the spec names; lanterns light it |


## Tests (switch on, once each; `QUERY=clutter203=1`)
Run on the code as committed (path-ends, worldfit, chapter2 before the two resident stops were taken back, which only restores the default rounds; walkers again after), each once, `SERVE=1 QUERY=clutter203=1`, the 1-minute load
checked under 9 before each:

| Suite | Result |
|---|---|
| `tests/path-ends.mjs` (`SHOTS=0`) | **PASS** 5/5 (no dead end or gap; areas built: Citadel, Zeelich, the desert, the Hamalayi, Ballastra's three, the nine isles) |
| `tests/walkers.mjs` | **PASS** 37/37, run twice: with the two heat-post stops left out, then again after they were taken back (13 residents on Citadel; no stop given up) |
| `tests/worldfit.mjs` | **PASS** 1/1 functional, 8/8 visual |
| `tests/chapter2.mjs` | **PASS** 21/21, no page errors |
| `tests/module-parse.mjs` | **PASS** (458 files) |

**The switch off changes nothing in the seven areas** (the census, `census-off` against the census taken before any edit): every piece,
Kit piece and collider in all seven areas identical, but the statue's top on the square (6.656 / 6.676 / 6.664 m over
three runs of the same build: the statue varies from run to run by itself; nothing here touches it).

**The switch on only removes** (the census, `census-on` against `census-off`, the seven areas' boxes): no piece or
collider added or moved; in the whole world 12 colliders fewer (6027 → 6015), the 12 below. Outside the boxes the kept
random draws are source-reviewed only; citydress's fit and its skipped list unchanged, its items 5 fewer (4 bins, 1 tub).
Removed colliders and why none was relied on:

| Collider (world / region frame) | Standable before? | Why it is not a step, cover or foothold |
|---|---|---|
| harbour 2-high crate stack (−117.1, 35.4), top 3.75 | yes | nothing up there (no find, no giver, no ledge, no fight in the corner); the bell's post stands apart |
| harbour 0.8 m crate (−118.1, 36.4), top 2.56 | yes (see-through) | only led onto the 2-high stack, gone with it |
| harbour barrels (−117.8, 53.1), (−115.8, 53.2) | no (`noStand`) | — |
| spare Esmer crates (−108.15, 31.9), top 0.76 | — | its top lay under the quay's level (the bank by the sea wall): it held nothing |
| quay bench's bin (−109.06, 40.4); lane bins (−46.36, 19.5), (−50.8, 34.4), (−43.3, 41.96); lane tub (−43.3, 45.23) | no (`block`) | — |
| Ballastra stacks (15.4, −1.6), (18.2, −6.4) | no (`noStand`) | — |

## Draw calls (main + shadow at the play camera; the high view's main pass)
Mean of 6 drawn frames, people included (their rounds differ a little between runs). The removed props were merged
into their area's material batches, so the draw calls stay where they were: the pass removes clutter, not draws.
Triangles were not measured.

| Area | Before (main + shadow) | After | High view before -> after | People before -> after |
|---|---|---|---|---|
| Citadel's harbour | 148 + 35 | 148 + 35 | 181 -> 181 | 6 -> 6 |
| The plaza / well square | 152 + 31 | 152 + 31 | 163 -> 163 | 11 -> 11 |
| The lane | 196 + 26 | 195 + 26 | 218 -> 219 | 7 -> 7 |
| Kesh's plaza | 125 + 25 | 125 + 25 | 110 -> 110 | 5 -> 5 |
| Port Ludo | 221 + 17 | 221 + 17 | 112 -> 112 | 5 -> 5 |
| Zeelich's street | 215 + 20 | 215 + 20 | 223 -> 223 | 13 -> 13 |
| Ballastra's harbour | 64 + 39 | 64 + 39 | 139 -> 139 | 5 -> 5 |

Flat everywhere, within one draw: the lane's play view and high view differ by one each way, cause not isolated (no recount with people hidden; the census shows only removals there, and residents move between runs). No measurable change in draws either way (triangles not measured). 
## Questions for the user
1. **People on the well square.** Chapter 1's square holds 11 people (8 of the story's, with lines, and 3 residents).
   No resident was moved off it here. Should Brix's and Tibbo's stops at the well (two residents at the rim beside
   Gilbert's place) go?
2. **Zeelich's plaza** (ZEELICH-29, your pick of 27.11). Nothing was cut there. If it reads busy to you: the two bins at
   the plaza's benches and one of the four lamps round the fountain's star would be the first to go. Say which.
3. **The harbour's Tobb's pile** (6 crates beside the 3-crate Esmer cargo) belongs to Tobb's round; it could be kept
   at 4 instead of 6 if the corner still reads heavy in the pictures.
4. **Approve or not:** with your yes, `CL203.on` becomes the default (one line in `src/game/clutter203.js`), with
   `?clutter203=old` the world before.

## Saves
Source only, plus chapter2's own save → Continue (PASS, switch on). No save field, no flag. A save taken anywhere loads
into either world. A save made standing where a removed piece
stood loads him on the open ground there (the pieces were not floors). The breakable crates' list (saved by index) is
untouched.

## Files
`src/game/clutter203.js` (new: the switch, the areas, the cut list), `src/game/island.js` (crateStack, barrels: a cut
keeps its draws), `src/game/townlife.js` (the spare Esmer crates), `src/game/citydress.js` (a cut piece keeps its
fit), `src/game/ballastra/harbor.js` (two stacks); tools
`clutter203-census.mjs`, `clutter203-shots.mjs`, `clutter203-sheet.py`; pictures `captures/clutter-203/`
(`sheet.png` only; the per-area 2560×1440 JPEGs are regenerated with `tools/clutter203-shots.mjs`, not kept in the repo).

## Not done
- No person played it; no real GPU. The opening film passes the harbour (13–29 s): with the switch its corner shows
  one crate where three stacks stood; not looked at frame by frame.
- Triangles per area not measured.
