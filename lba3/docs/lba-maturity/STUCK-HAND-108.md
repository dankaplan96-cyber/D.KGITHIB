# STUCK-HAND-108: the v202–v204 stuck fixes, walked by keys (ORDER-108 part 2)

Branch `local/order-108` (the cloud head plus the URGENT load fix), GTX 1050, Chrome, 1366 × 768. Classic controls, Normal
difficulty. Each place had 3 minutes: 90 s in Athletic behaviour, then 90 s in Normal. No code changes.

## How
**The tool:** `lba3-bench/hw82/stuck108.mjs`. Twinsen is put beside the spot. Then come held arrows (0.3–1.4 s, Up most
often, half the turns with Up held too), and in Athletic a jump in 45 % of the holds. Every third hold or so he is aimed
back at the spot.

**Measures:**
- His position every 100 ms.
- **A stop:** ≥ 2 s with a move key held and under 5 cm moved, spanning holds. The first run counted only inside one hold,
  which can never reach 2 s, so its "0 stops" meant nothing; this is the second run.
- **Not out:** a stop he had not left by 0.5 m within the next 6 s of keys.
- At the end: walk out of a 1.5 m circle, in 4 headings.
- Then a save there, loaded, and 5 s of keys.

**Each suspect spot,** then: `pier108.mjs`. Twinsen is put exactly there and tries 8 headings, walking and jumping, in
both behaviours, with screenshots (`captures/stuck-108/`).

## Results
| Place | Athletic: stops / not out | Normal: stops / not out | Save, load, walk out |
|---|---|---|---|
| The toe wall by the cliff edge (-124.5, -75.5) | 2 / 2 (a crevice below, see 1) | 1 / 0 | 6.6 m |
| The pier crates (-125.9, 50.9) | 2 / 0 | 7 / 1 (a corner, see 3) | 1.4 m |
| The plateau's rim over the trough (-61, -83.3) | 3 / 0 | 2 / 0 | 8.3 m |
| The lower rock east of it | 0 / 0 | 1 / 0 | 20.6 m |
| The square's crate (-52.5, -1.9) | 0 / 0 | 1 / 0 | 7.3 m |
| The warehouse/depot crates (-72.5, -77.7) | 1 / 1 | 2 / 1 (the fence's lane, see 4) | 0.2 m (see 4) |
| Hamalayi's goat ledge (4286.4, -22.6) | 1 / 0 | 0 / 0 | 13.3 m |

**Falling into the sea:** at the toe wall and the lower rock, Twinsen walked off the edge into the sea twice. The game
handles it as it should: he is set back on land (a life lost), so these are not stuck places.

## What holds him
1. **A crevice under the toe wall, (-122.33, 7.6, -63.87): stuck.**
   - **Where:** about 12 m north of the toe wall and 8 m below it. Twinsen drops into a slot between rock blocks.
   - **Normal:** none of the 16 tries (8 headings, walking and jumping) moved him more than 0.2 m.
   - **Athletic:** jumps north take him over the lip and into the sea (a life lost). Every other heading holds him.
   - **The camera** looks straight down into the rock (`captures/stuck-108/crevice-stop.jpg`).
   - **Proposed fix (for the cloud):** fill the slot (a collider top level with its rim), or give it a walkable floor
     with a way out.
2. **The pier's outer edge, beyond the rail, (-127.14, 1.82, 49.44): stuck in Normal.**
   - **What holds him:** a 0.4 m strip of the pier's edge strip (top 1.82) outside the rail, closed by:
     - the crate stack's thin side box (x -126.65, top 2.8);
     - the two posts at z 48.35 and 50.57 (top 2.85);
     - the edge, where the rail's collider is off (`gap`).
   - **How he gets in:** jumping off the crates toward the rail, as the order asked to try.
   - **Normal:** he can't leave; the furthest of the 16 tries moved 0.49 m.
   - **Athletic:** he gets out only by jumping (3.4–8.2 m), never by walking.
   - **Pictures:** `captures/stuck-108/pier-pocket-top.jpg` and `-side.jpg`.
   - **For the cloud:** this is STUCK-288's area (the pier's outer edge), which the cloud is on: left untouched here.
3. **A corner on the pier crates, (-125.95, 1.82, 53.9): not stuck.** Most headings hold him, but walking south gets out
   (1.8 m).
4. **The lane between the depot's crate stack and the cliff fence, (-71.2, 15.98, -77.43) to (-74.5, 15.98, -72.9): not
   stuck, but sticky.**
   - **What it is:** a dead end. In Normal, 10 of 16 tries hold him, but heading back (0°, 45°, 315°) walks out 1–4 m.
   - **The save/load result:** "walked 0.2 m" after loading came from the heading he was loaded facing (into the crates),
     not a trap.
   - **Picture:** `captures/stuck-108/depot-fence.jpg`.
   - **For the cloud:** worth widening the lane or closing it with a crate, so he doesn't wander in.

**Not seen:**
- No invisible wall that felt wrong at the seven places.
- The camera fought only in the crevice (1).

**Not covered by these runs:**
- The square's stairs bench (only its crate).
- A save/load test at the square's crate itself. In the first run he had walked into a house before the save, and the
  second run's save was made 4 m away.
