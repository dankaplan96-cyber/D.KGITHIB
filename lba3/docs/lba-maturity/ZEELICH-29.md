# ZEELICH-29 (#29, OPEN-TASKS.he.md: "Zeelich looks simpler than the Citadel")

Evidence: **automated runtime only (SwiftShader, headless Chromium)**. Nobody played it. Nothing was checked on a real
GPU, so there are no GPU, frame-time or load-time numbers.

**The user picked it on 27.11 (relayed by the coordinator): it is the default now, with a second pass on top (§7) and a third, the east street's people (§8, 29.11).**
`?zeelich29=old` gives the street as it was. With `old`:
- `buildZeelich29` is never called;
- `z29Clear` answers false;
- the paving, kerb and granite textures and the lamps are the originals.

The island is then exactly as before. §1–§4 describe the first pass, when it was still the candidate
`?zeelich29=new`. The "before" numbers (`b2`) were taken on the committed tree with the switch off; they are the
original street.

## 1. What the Citadel has that Zeelich lacks (measured)
**Method.**
- The play camera (Follow, Far), Medium, 1366×768, chapter 3 on Zeelich.
- Five Zeelich spots: the dock, the gate, the plaza, the main street east of the plaza, the council house.
- Two Citadel spots: the square, Bug Street from the square.
- Probe: `captures/zeelich-29/z29shots.mjs`.
- Pixel measure: `detail.py`. "Fine detail" is the mean |L − its 9×9 mean|; "edges" is the share of pixels with a Sobel
  edge over 24 levels. Both are measured below the sky band, without the HUD strip.

| | fine detail | edges | furniture /100 m² | people /100 m² |
|---|---|---|---|---|
| Citadel square | 14.6 | 32 % | 5.75 | 2.43 |
| Citadel, Bug Street | 13.2 | 28 % | 2.65 | 0.22 |
| Zeelich dock | 7.2 | 12 % | 7.52 | 0.44 |
| Zeelich gate | 7.6 | 14 % | 7.52 | 0.44 |
| Zeelich plaza | 8.3 | 15 % | 6.19 | 1.55 |
| Zeelich main street | 7.3 | 15 % | 4.86 | 0.22 |
| Zeelich council house | 7.7 | 15 % | 5.31 | 0.88 |

Census: the colliders and people within 12 m of the point 7 m ahead of him.

What this says, and what the pictures show:
1. **Not the furniture count.** Zeelich has as many lamps, benches and planters per area as the Citadel square, or
   more. They stand in one regular line along the street.
2. **The ground carries most of the gap: about half the fine detail and half the edges.**
   - The Citadel's cobbles and flags have dark joints and painted relief, and its ground changes from cobble to grass,
     dirt, beds and kerbs.
   - Zeelich's street is one pale lilac flag edge to edge (a joint barely darker than the flag).
   - Its houses stand on bare granite with nothing between kerb and wall.
   - Zeelich's own textures (`ctex` in zeelich.js) never got DEPTH-LOOK's painted relief.
3. **Empty lots and a flat skyline.**
   - East of the plaza the street runs between granite on both sides: one house (the watch house) north and the depot
     fence south.
   - Every house wall is 3.6–4.3 m. Nothing in view stands taller than the council house's cap except the mills.
4. **People.** In the frames at the dock, the gate, the main street and the council house there are fewer people than
   on the Citadel square (2.43 per 100 m²). The plaza reaches 1.55.
5. **Facades: not the gap** (source only).
   - Zeelich's houses already have: recessed doors with dark reveals, an alfiz and a lintel; window frames, sills and
     flower boxes; glass-block feet; a tiled frieze, a cornice and corner piers; caps on drums.
   - Citadel's have: quoins, eaves, gutters, shutters, chimneys.
   - Both read as built at the Far camera.
6. **Lighting accents.** Both towns have lamps at a similar spacing, and their glass glows (emissive). The Citadel has
   no extra lights either.

## 2. The candidate (`src/game/zeelich29.js`, a few lines in zeelich.js)
Everything is in Zeelich's own Esmer style, LBA2's look (`props-esmer.js` with `setLook`). Every piece is an original,
from the shared kit.

**Buildings: five Esmer buildings on the empty lots.**
- A two-storey house with a balcony east of the north mill lane.
- A two-storey house behind the plaza (it fills the council house's right in view 5).
- A domed tower at the street's east end (walls 5.4 m, 9.4 m to the cap).
- A low hall past the depot's east corner.
- A small domed house between the south mill's lane and the depot.

Each has a solid collider and is registered with worldfit. The camera's shapes come from regions.js `occAuto`.
**They have no doors**, so no door leads nowhere.

**Ground.**
- The street's flags, kerbs and the island's granite are redrawn (`zeelich.js` `pave29Tex`, `kerb29Tex`,
  `granite29Tex`), at the same sizes, 128–512 px:
  - the flags' tones spread wider, some of them warmer;
  - darker joints, a hairline crack here and there;
  - the painted relief at 0.35–0.6.
- Forecourts: each house's front is paved from the street to its wall in square warm flags of their own (`fore29Tex`,
  256 px). This is visual only; his floor stays the island's bricks, with the top 0.85 cm over the slab, between the
  gravel and the street.
- Glazed-tile bands cross the street at each lamp pair.
- Flower beds stand by the depot fence, the stall's back and the north house.

**Life and furniture.**
- A bin at each bench.
- Banner poles at the gate.
- Pennant festoons along the street's edges, from post to post. A first try hung them across the street, between the
  camera and him; that was dropped.
- Jars and barrels by the stall, the workshop and the hall.
- A cage lantern (emissive, no light) at each new building's street corner.

**Fitting.** Each piece is placed only where nothing stands:
- clear of every collider, the walking lane and every door;
- clear of the residents' stops (`walkrounds.js`) and the story's stops (`storylife.js`, `npcSpots`);
- clear of the life places (`zlClear`), the Cistern Rise (`liftClear`) and the depot's yard.

`R.z29.skipped` lists what was left out: a bin at the plaza bench (street) and one bed (crowded).

**Tried and dropped** (`R.z29.cost` tallies triangles by kind):
- Crate stacks: 0.9k triangles a crate, 11k for two.
- A third bed.
- A stair tower beside Mr Pelleck's house: his minaret already stands there.
- A lantern line over the plaza: it crossed the council house's front.

## 3. Cost: `renderer.info` at the five spots, switch off → on
These are one frame's counts, all passes.

| spot | draw calls | triangles |
|---|---|---|
| dock | 306 → 316 (+3.3 %) | 519 688 → 567 907 (+9.3 %) |
| gate | 116 → 120 (+3.4 %) | 232 657 → 257 767 (+10.8 %) |
| plaza | 194 → 201 (+3.6 %) | 333 599 → 379 226 (+13.7 %) |
| main street | 164 → 174 (+6.1 %) | 419 128 → 472 450 (+12.7 %) |
| council house | 126 → 128 (+1.6 %) | 209 969 → 231 128 (+10.1 %) |

**Every spot is within the +15 % budget.**

**What the candidate adds:** about 51k triangles island-wide.

| kind | triangles |
|---|---|
| buildings | 32.7k |
| beds | 6.3k |
| cage lanterns | 3.5k |
| bins | 2.8k |
| festoons | 1.6k |
| forecourts | 1.4k |
| barrels | 1.2k |
| tile bands | 0.8k |
| jars | 1.0k |
| banners | 0.5k |

- Zeelich's Batch is one mesh per material island-wide, so most of the added triangles are drawn wherever their
  material is in view. That is why the plaza pays for the east end.
- Draws stay low: the pieces join the island's draw batches. 21 materials are used, most of them already the island's
  or the kit's.

**Textures.** Five new canvas textures:
- 512 px: the granite;
- 256 px: the street flags and the forecourt flags;
- 128 px: the kerb and the band tiles.

Three of them replace their originals when the switch is on. `renderer.info.memory.textures` was the same at every spot
(509–517). No texture is larger than 512 px.

**Not added:** no light, no shader, nothing per frame.

**Not measured:** build time and memory, on a real machine.

## 4. Results after (the same spots and settings)

| | fine detail before → after | edges before → after | furniture /100 m² before → after |
|---|---|---|---|
| dock | 7.2 → 8.0 | 12 → 14 % | 7.52 → 7.96 |
| gate | 7.6 → 12.1 | 14 → 25 % | 7.52 → 7.96 |
| plaza | 8.3 → 13.7 | 15 → 28 % | 6.19 → 7.07 |
| main street | 7.3 → 12.6 | 15 → 27 % | 4.86 → 5.97 |
| council house | 7.7 → 12.1 | 15 → 24 % | 5.31 → 5.53 |
| *Citadel square / Bug Street* | *14.6 / 13.2* | *32 / 28 %* | *5.75 / 2.65* |

**Heights in view:**
- before: walls 3.6–4.3 m (the mills apart);
- after: the new buildings' walls reach 6.4 m, and the tower 9.4 m to its cap. They show in the main-street and
  council-house frames.

**Sheet:** `captures/zeelich-29/sheet.png` (1296×2392): five rows of before | after, then a Citadel reference row.

## 5. Tests (once each, SERVE=1)
**First pass**, with `QUERY="zeelich29=new&fortstairs=calm"`:
- `walkers` PASS (37/0); `residents` PASS (182/0).
- `worldfit` FAIL, 1 visual. #29's tile bands ran under the street's kerb stones 2.5 mm apart: six coplanar overlaps
  of 0.18–0.25 m². Fixed: the bands are 5.4 m long and lie between the kerbs.
- `zeelich-doors` 21/3. The three fail the same with both switches off. That A/B ran on this worktree's tree, not on
  the base; the few edits that are not behind a switch only wrap materials, a no-op when off (source only). The
  three:
  - the terminal's door leads out 7.84 m from it, in chapters 3 and 5;
  - Lissa's and Wenna's lines are not caught (`tl` empty).

**The final tree** (both on by default, no query):
- `walkers` PASS (37/0). It booted on `27928197`, just before the last commit, which only puts the east stall in a
  batch of its own.
- `worldfit` PASS (every check).
- `zeelich-doors` 21/3: the same three pre-existing failures as above.

## 6. Open: visual gaps toward the rubric (for the user)
- **People.** Neither pass adds residents. A resident is a cast member with a name and lines (English and Hebrew), and
  `tests/walkers.mjs` pins the cast count (47 in all, 35 waiting), so adding one is a change of its own. The life the
  second pass adds is two gull flocks (6 birds). The street stays at 0.2–1.6 people per 100 m², against the Citadel
  square's 2.4.
- **Doorless houses.** The five new buildings have no door on any side. Doors that open would need rooms; doors kept
  shut would need their lines and the Hebrew for them.
- **The dock view barely changes** (detail 7.2 → 8.0). It sees the gate wall and the pier. A landmark seen over the
  gate from the ferry was tried and dropped (§2).
- **The paving's relief.** At the Far camera the plaza frame comes close to the Citadel's (13.7 against 14.6). If the
  user finds it busy, the paint weights in `zeelich.js` `pave29Tex` (0.4) and `granite29Tex` (0.5) are the knobs.
- **Budget headroom.** The final default adds 8–14 % triangles, against a limit of 15 %. Anything more needs geometry
  taken out first; §7 lists what was taken out and what was dropped.
- **Not checked on a real GPU.** One look on the GTX 1050 or UHD 620 with F9, at these five spots, would confirm the
  cost.

## 7. The second pass (the user's request of 27.11, now the default)
Everything is again in the Esmer style, from the shared kit or painted here. There are no words on any sign. Every
piece goes through the same fitting as §2.

**Shop fronts and signs.**
- Blade signs on brass brackets: seven of them.
  - On three old houses, beside the door: Mr Pelleck's, the south-west house, Baldino's workshop.
  - On the four new buildings' street corners.
  - Each carries a painted emblem: a loaf, a jar, a cog, a flower, a cup or a fish. They come from one 256×172 atlas,
    `sign29Tex`.
- Striped awnings, with brass struts, over the new buildings' street-side ground windows.
- Two notice boards with pinned papers and no words (`notice29Tex`, 128 px): at the plaza's west mouth and by the gate.

**A market stall with goods.**
- The kit's fruit stall, on the east street's north side.
- It is a batch of its own: inside the island's per-material meshes it made the plaza frame draw 32k more triangles.
- Its canopy is a camera volume, as the plaza stall's is (`roomOcc`, the API only).
- A cloth stall across from the workshop was tried and dropped for the budget.

**Landmarks and cloth.**
- Two 7.2 m flag masts at the street's east end, either side of the platform's gate, in view down the main street with
  the domed tower.
- A laundry line with hanging cloth before the south house.

**Life.** Two small gull flocks (`gulls.js`, 3 birds each) perch on the plaza's lamps, the fountain's rim, the stall's
canopy and the east street's new roofs and lamps. They take off when he comes close. Their cost:
- 2 instanced draws a flock;
- no shadow;
- simulated only while he is on Zeelich.

**Geometry taken out to pay for it.** Under the default, the street's 18 lamps use 6-sided turnings and slimmer rings.
That is about half of their 0.9k triangles a lamp, and they read the same at the Far camera.

**`renderer.info` at the five spots, the original → the final default** (one frame, all passes):

| spot | draw calls | triangles |
|---|---|---|
| dock | 306 → 324 (+5.9 %) | 519 688 → 571 369 (+9.9 %) |
| gate | 116 → 120 (+3.4 %) | 232 657 → 252 185 (+8.4 %) |
| plaza | 194 → 205 (+5.7 %) | 333 599 → 376 671 (+12.9 %) |
| main street | 164 → 183 (+11.6 %) | 419 128 → 476 724 (+13.7 %) |
| council house | 126 → 133 (+5.6 %) | 209 969 → 231 415 (+10.2 %) |

**Every spot is within +15 %.**

What the numbers above leave out:
- **Added geometry:** 61k triangles in all, island-wide (`R.z29.cost`). The largest parts:
  - buildings 32.7k;
  - beds 6.3k;
  - the stall 5.9k;
  - cage lanterns 3.5k;
  - bins 2.8k;
  - signs 1.5k.
- **Materials:** 30 in use.
- **Textures:** `renderer.info.memory.textures` rose by 5–6 at each spot. All are canvas textures of 512 px or less.

**Frames** (fine detail, before → after): dock 7.2 → 8.0, gate 7.6 → 12.2, plaza 8.3 → 13.7, main street 7.3 → 12.7,
council house 7.7 → 12.3. The Citadel square is 14.6.

**Furniture per 100 m²:** gate 7.5 → 8.2, plaza 6.2 → 7.1, main street 4.9 → 6.4, council house 5.3 → 5.8.

**Sheet:** `captures/zeelich-29/sheet-2.png` (1296×2392). Before is the original street, after is the final default;
the same five spots, and the Citadel reference row.

## 8. The third pass (29.11, branch `zeelich29b`): people on the east street
The paused patch (`wip/zeelich29-fortstairs.patch`) was applied on the current branch, after CHARS-175, NPCS-179,
LIGHT-SPEC (`?light=new`) and PERF-167AB. It applied cleanly; nothing in the newer work had to change. Both switches
are the default (`?zeelich29=old`, `?fortstairs=old` give the looks before).

**Who** (`story/zeelife.js` `streetFolk`, residents on rounds like Garn, Rezz and Oma; lines by phase, English and Hebrew):

| | body | round | what is at stake for them |
|---|---|---|---|
| **Yarra**, fruit seller | `nara_b`, green dress (her own colours, `dress: 0`) | the east fruit stall; calling out on the street; a basket to the depot gate | Twinsun fruit comes by shuttle: grounded in chapter 3 (pears going soft), flying again in 4–8, every crate stamped at the council |
| **Tuppa**, a Wannie | `zmole2_h`: hooded, as every Wannie outdoors in Zeelich's sun (CHARS-175) | her washing line; the front of the small domed house (her home; it has no door, §6); buying at Yarra's stall | moved up from the burrows when the Sunbridge Project's heat made them sweat (Old Grumm's complaint); after the network the burrows cool, half her family goes back down, she keeps the house |
| **Brask**, sign painter | `oku_b`, cream and teal | the blade signs on the north house, the tower and the hall | explains the street's wordless signs (half the street reads Esmer, half Twinsun's script); the Project pays for the brackets |

- **Gleb the Chronicler** (NPCS-179) stands by the plaza from chapter 6. His place is now in `zeelich29.js` `STOPS`,
  so no #29 piece can be fitted onto it. On Zeelich he has one more note (`gl_zee2`: the Wannie by the washing line),
  and once he is there Yarra says once that he wrote her prices down in pencil (`zl_yarGleb`).
- The three are part of #29: with `?zeelich29=old` they are away (`folkHere`: `R.z29` is set only when #29 is built).
- Their stops: none inside a collider, none in a life place (`zlClear`, `liftClear`), none before a door (`clearOfDoors`).
  The stops beside a piece (the stall, the washing line, a sign) are not in `STOPS`, so no piece moved: the #29 layout is
  the same 30 pieces as before (probe: `placed`, `skipped` identical). Tuppa's first roll stop by Snuff's hatch was moved
  to Yarra's stall: it stood in the Second Bake's working area.
- Dress numbers: with `dress: 0` on Yarra and Brask (they wear their own colours), nobody else on `nara_b` or `oku_b`
  changes dress (cast dump before/after). Tuppa takes `zmole2_h` dress 1; Mother Snuff keeps 0.
- **Saves:** one new flag (`zl_yarGleb`); residents are not saved. An old save loads as before.

**Paid for** (to keep the cost flat):
- The five awning stripes are one material now (teal and cream): the island's batch draws each material wherever any
  of its pieces is in view, so five draws became one in most frames. `R.z29.materials` 30 → 26.
- The east street's gull flock is gone (two instanced draws); the plaza's flock stays. The people are that street's life.
- No kit pieces on the three (a hat would be one more draw each).

**Cost: `renderer.info`, chapter 3, Medium, 1366×768, the play camera; draw calls and triangles per frame, all passes,
the mean of 24 frames** (`tools/zeelich29-probe.mjs`). "Original" is `?zeelich29=old&fortstairs=old`; "patch" is the
patch as applied (commit `3bf27395`, run from a frozen copy); "third pass" is now. These spots are not §3's or §7's
(different hero places, a different frame count), so compare within this table only.

| spot | original | patch | third pass | third pass vs patch | the three people alone |
|---|---|---|---|---|---|
| dock | 313 / 525.8k | 333 / 578.8k | 341 / 585.8k | +8 (+2.4 %) / +1.2 % | 9 calls, 8k |
| gate | 265 / 460.1k | 289 / 515.0k | 290 / 520.1k | +1 (+0.3 %) / +1.0 % | 12 calls, 9k |
| plaza | 169 / 382.8k | 197 / 447.1k | 207 / 454.5k | +10 (+5.1 %) / +1.6 % | 6 calls, 7k |
| council house | 122 / 240.5k | 137 / 299.6k | 132 / 296.5k | −5 / −1.0 % | 0 |
| main street | 183 / 427.7k | 203 / 486.6k | 211 / 493.5k | +8 (+3.9 %) / +1.4 % | 3 calls |
| east street | 163 / 412.4k | 181 / 464.8k | 189 / 471.7k | +8 (+4.4 %) / +1.5 % | 10 calls, 9k |

- **The busiest spot is the dock** (the most draw calls): 333 → 341 calls (+2.4 %), 578.8k → 585.8k triangles (+1.2 %).
  By triangles the busiest is the main street: 486.6k → 493.5k (+1.4 %).
- "The three people alone": the same page and frames with their rigs hidden. They are drawn wherever they are in view,
  even far down the street (the camera culls by view, FarCull only beyond the fog).
- **Noise:** with nothing changed, the same page's two counts differed by up to 6 calls and 34k triangles (the
  residents walk between counts). So the third pass is flat within the noise at the gate and the council house, and
  +8–10 calls (2–5 %) where the east street is in view. That is the people; the savings above pay part of it.
- Textures: `renderer.info.memory.textures` 533–541 (patch) → 535–542; nothing new is painted.

**Sheet:** `captures/zeelich-29/sheet.png` (1270×2362): the original street | the default now, six spots in chapter 3
(no later chapter shown), the counts on each frame. The §4 and §7 sheets named there were never committed (the patch
held no pictures); this one replaces the name. Made with `tools/zeelich29-probe.mjs` and `tools/zeelich29-sheet.py`.

**Tests** (the user's rule: one suite once, and `dialogue-check`):
- `node tests/dialogue-check.mjs`: **PASS** (6906 keys; Hebrew 6911 of 6911). `node tools/he-bundle.mjs` run.
- `SERVE=1 node tests/zeelich-life.mjs`, run once (on `2d09cfa0`): **FAIL, 5 functional**; every other check PASS,
  among them: the street's routes, the whole Second Bake both ways with Save & quit → Continue, chapters 4–8 and 9's
  lines, and the new ones: **the east street's people out in chapter 3, Tuppa hooded, all nine stops on open ground and
  reached by walking (INPUT)**, and **in chapter 9 none of the six residents stands or walks before a house door
  (300 s)**. The five:
  1. *The three talked to:* all three answered (`talked`), but only Brask's line reached the check. Yarra's and Tuppa's
     lines are short, so P116 says them over the head, not through `game.say`, which the check listened to. Test-side.
  2. *Gleb in chapter 9:* he was at his place and talked to, Yarra's notebook line came once, but (a) the ground 0.9 m
     before him is not open: the plaza's own planter (`zeelich.js` `planters`, PLAZA + (6.6, −4), from before #29) and the
     kerb, so NPCS-179's placement, not #29's; (b) Tuppa's line was over her head (as 1).
  3. *Mill Lane, chapter 9:* every state was right (the deck, the cart, the feed, the water, Kell's brake, Brel's "Air");
     Brel's last line, "Full jug.", was not heard: with the isolator's flags set by hand the game goes to **game over**
     (`P.talk` → `no-dialog:state:gameover`), after the network's call lines (Baldino, Mira) play.
  4–5. *Chapter 10:* follows from 3: the chapter starts in Baldino's workshop, its exit answers `stuck`, every talk
     `cannot reach citadel: no door to citadel from workshop`, so Oku's errand is never asked.
  **3–5 are not the third pass's, nor #29's:** a scratch diagnostic doing the suite's chapter-9 and chapter-10 steps
  gave the same game over and the same stuck workshop on the final tree, on the patch tree (`3bf27395`) and on the final
  tree with `?zeelich29=old&fortstairs=old`. They are open on the branch (§ For the user).
  **Changed in the suite after the run, not run again (the user's rule):** the new checks also hear P116's over-the-head
  lines (1, 2b); the "open ground before Gleb" part is dropped (the Gleb check stays in chapter 9, before Mill Lane); the
  Mill Lane and chapter-10 checks now print the talk results and the game state, so the next run says why.
  Scratch diagnostics (not suites; `scratchpad`, not kept): Yarra's and Tuppa's chapter-3 lines go over their heads
  (P116), Brask's longer one in the box; in chapter 9 Tuppa's council line over her head and Yarra's notebook line in the
  box, once. Gleb's place and the colliders before him are the same on the patch tree; the planter is older than #29
  (source).
  The diagnostic's chapter-9 talks (Gleb, Yarra, Tuppa) are exactly what the edited Gleb check asks for.
- Edited, not run: `tests/walkers.mjs` (the street cast 46 → 49, waiting 35 → 38) and `tests/interior-life.mjs` (the
  street 46 → 49). 49 is the probe's cast dump; 38 waiting is from the source (the three wait hidden until Zeelich is
  built, as Garn, Rezz and Oma do).
- Not run: `worldfit`, `zeelich-doors`, `walkers`, `residents` (the user's rule). The third pass adds no geometry, so
  worldfit's last PASS (§5) still describes the pieces; the people are checked by the suite above.

## 9. Path gaps (ZEELICH-GAPS, 29.11: RELEASE-179's blocker 2)
Evidence: **automated runtime only (SwiftShader)**. Nobody played it.

**What path-ends found.** Five gaps on Zeelich, there only with #29 on. Each was a forecourt (§2, `fore29Tex`, read as
paving: its texture is named `zpave`) stopping 1–4.5 m short of other paving, across a strip of bare granite that read
as a path cut off. World x − 2400 = island-local.

| # | path-ends' place | what was between | what changed |
|---|---|---|---|
| 1 | (2378.3, −9.0) | the council's arcade floor and the court of the new house behind the plaza (`z29-mid`): 1.7 m, the alley between the two houses | the court runs west to the arcade floor, 10 cm under it; the alley's mouth is paved to the house fronts |
| 2 | (2405.5, −7.1) | the new north house's court (`z29-north`) and the watch house's: 2.7 m, the foot of the guards' stair on bare granite | one court from the north house to the watch house (their fronts line up); the stair's foot stands on it |
| 3 | (2384.8, −5.8) | `z29-mid`'s court and the octagonal hall's (house 2): 1.0 m, the alley between them | the deeper court (`z29-mid`) runs east to the hall's; the two are one slab, stepped at the hall's front |
| 4 | (2382.4, 4.9) | the plaza's ring and Baldino's workshop court (house 4): a wedge of 0.4–4.5 m | the court is splayed to the plaza: from its west front corner toward the plaza's middle down to the ring, then under the ring back to the street |
| 5 | (2364.8, 5.0) | the vaulted house's court (house 3, Oku's) and the plaza's ring: 3.6–6 m | the same splay from its east front corner |

**How** (`zeelich29.js`, the forecourts; `zeelich.js` passes `PLAZA`). A rule, not five patches:
- two courts on one side of the street less than 3.2 m apart are joined: one court where their fronts line up, else the
  deeper one runs on to the other's edge; the council's arcade floor counts as a neighbour and never moves;
- a court whose side sees the plaza's ring within 6 m over 1 m or more of its length is splayed. The splay's edge points
  at the plaza's middle, so no line square to it meets the ring again; the ring's part runs under the ring stone at
  r − 0.04, as the arcade's floor does (P136);
- each run of joined courts is one slab in island coordinates (kit.js `slabGeo`): no faces on faces, the flags run on
  without a seam. The courts not joined are the same rectangles as before, now as slabs too (their flags' phase moves).
- `R.z29.joins` lists what fired: `z29-mid → house1 arcade floor`, `z29-mid ↔ house2`, `z29-north + watch house (one
  court)`, `house3 splayed`, `house4 splayed`. Mr Pelleck's court (house 0) sees the ring over 0.5 m only: not splayed.

Still visual only: no collider, no prop and no stop moved (`placed`/`skipped` and every collider near the five spots
the same before and after: `captures/zeelich-gaps/{before,after}/info.json`). Nothing new to walk into, so nothing to get
stuck on. `?zeelich29=old` is untouched (the courts are #29's). The courts stay 0.85 cm over the slab, under every other
paving there; worldfit was not run (the user's test budget): the heights are from the source.

**Tests** (once each, SERVE=1, at `21ac6c84`):
- `SERVE=1 SHOTS=0 ONLY=zeelich node tests/path-ends.mjs`: **PASS 5/5**, 0 dead ends, 0 gaps, 8 open gap rays in no
  cluster (`captures/zeelich-gaps/path-ends-zeelich/`).
- `SERVE=1 SHOTS=0 node tests/path-ends.mjs` (every area): **PASS 5/5** (`captures/zeelich-gaps/path-ends-full.log`).
  SHOTS=0: the checks are the same; only the per-end pictures are left out.
- `SERVE=1 node tests/zeelich-life.mjs`: **PASS 44/44** (`captures/zeelich-gaps/zeelich-life.log`), among them the
  street's routes walked by input, the guards' stair at gap 2 climbed by walking, and the east street's people's stops
  reached by walking. The three chapter 9–10 failures of §8 pass on this run too; nothing here touched them.

**Pictures** (deviceScaleFactor 2, chapter 3, Medium; `tools/zeelich-gaps-shots.mjs`): `captures/zeelich-gaps/before/`,
`after/`, and the sheet `captures/zeelich-gaps/sheet.png` (`tools/zeelich-gaps-sheet.py`): per spot, the play camera
before | after, then the view from above before | after.

## For the user
It is the default (your pick). `?zeelich29=old` shows the street as it was, for comparison.

Still open:
- **zeelich-life's chapter 9–10 steps** (§8 tests 3–5): setting the isolator's flags by hand in chapter 9 ends in game
  over, and chapter 10 then starts in a workshop whose exit is stuck. The same before #29. Not fixed here (another
  owner's thread: CAMPAIGN-7, `story/zeelift.js`, and the suite's flag-setting);
- doors for the new buildings (Tuppa's house has her stop at its front, but no door: none leads nowhere);
- a real-GPU look at the dock and the plaza with F9;
- nobody has played the east street's people; their lines were read only by the suite's talks.
