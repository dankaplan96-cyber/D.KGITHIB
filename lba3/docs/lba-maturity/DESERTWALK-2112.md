# DESERTWALK-2112: walking Desert Island for faults

21.12, after HARBOURFLAT-2012 and DESERTFIX-2012. The owner found faults by eye (ferry quay pavings meeting badly, a
too-basic boat, pale steps half-buried in flat paving, open crate frames with brick pillars through them). DESERTOWN-2112
fixes those four; this pass looked for more of the same kind over the rest of the island. Chapter 4, the island built
as in play (`regions.buildAsync`, so the temple kit is in). Switch: `?desertwalk2112=old` (all), `?desertwalk2112=old-lid`,
`?desertwalk2112=old-kerbs` (src/game/desertwalk2112.js).

How: an overlap, float, sink and buried-piece scan of every drawn piece (tests/lib/sweep.js, with a new `allPairs`
option for clashes inside one merged batch), a scan of every tread collider against the ground, and screenshots at each
place (Kesh square, café, bazaar, quay, oasis, pump, post, camp, crater, park, Hacienda, Baldino's, Bald Mountain, the
islet). Evidence: Automated runtime (headless Chromium) and screenshots; not played by hand.

## Part 1: desert-polish2 1e and 2c "stuck" at the cove east of the Hacienda

(Corrected by DESERTPOOLS-2112, 22.12: this was wrong about the original. LBA2 has no cove there: (57, −104) is its dry
sand path, at height 0, which our coast took for sea. The ground is dry now; the route is the same.)

Test route, not the world. The point (57, −104) is in the cove we had there (LBA2 height 0, our ground −0.8, 0.6 m of
water). The hero wades there (wade floor 0.75 m) and walks out of it in every direction, and from the hall's south door
to the Hacienda he arrives. The harness planner's step probe has no wade floor (physics stops at 0.35 m), so from water
deeper than that it found no step and gave up; 1e also hit the steep ridge at (53.3, −87). Fix: tests/desert-polish2.mjs
goes to (54, −106) on the cove's shore and walks round the yard from the kiosk by the hall's south door.

## Fixed

| Where (desert-local) | Fault | Cause | Fix | Pictures |
|---|---|---|---|---|
| Bald Mountain's top, the X lid (−12.6, −79.9) | Rock rose through the lid's steel plates along the rim (0.64 m over them) and covered the ramp down into it; a bare rock strip in the concrete past the ramp's head; standing on a plate seam he sank to the ground | The island's 1 m ground grid: its last points before the concrete held the top, so the ground sloped up across the lid's outer metre | esmer202.js `esmerGround`: every grid point within a metre of the pit or the ramp's cut lies under the plates or on the ramp's line (the climb happens under the concrete); two concrete cheeks close the ramp's cut; the strip is concrete; one tread over the whole lid at the plates' top | captures/desertwalk-2112/stack-lid1.jpg, before/after-lid1, before/after-lid2 |
| The crater flight below the cemetery's gate (−1 … 5, −34.3 … −31) | Four stone step lines on level ground that ran into the rising sand at both ends (one end 0.35 m under it) and stood 9 cm proud: steps half-sunk, leading nowhere | Each kerb drawn the flight's full width at one height | desertpolish1.js: each runs only where the ground under it is level (within 1.5 cm), 5 cm short of the rise, 2 cm proud | stack-kerb1.jpg, before/after-kerb1 |

## Left (questionable, for the owner)

| Where | What | Why left | Picture |
|---|---|---|---|
| The KESH / PORT LUDO arch (−60.5, −1.6 … 3.4) | Its red kerb of eight tiles lies in the sand about 2 m past where the quay street's paving ends; the kerb's read says "Port Ludo's paving ends here" | Moving it changes desertpolish4's tested kerb and read; the owner may prefer the paving brought to the kerb | left-arch-kerb.jpg |
| The oasis (−71.6, 46.1) | The dry pool's mud is one flat untextured brown over the original's outline, running out to the shore | Story state (dry until the pump runs) and the original's outline; a texture needs UVs on the pool mesh | left-oasis-mud.jpg |
| The Hacienda's well (46.3, −119.6) | Its base 7 cm over the yard's ground | Small; not seen at play distance | (scan only) |
| The hand cart by S40 (−28.4, −40.6) | Handles 0.8 m up | By design: a cart on its legs and wheel | (scan only) |

## Other agents' areas (reported, not touched)

- The crates-and-pillars cluster by the white house: HARBOUR_CRATES (desertd5) stand on the same spots as desertold's
  three fallen 1.67 m cubes ((−71.6, −75.6), (−68.2, −77.0), (−69.8, −78.7)), so the cubes show through the crates.
- The half-buried steps by the blue-coped wall: desertold's plaza stair at the PLAZA's south-east corner, now on level paving.
- Ferry quay: a coplanar pale stone and ground at (−79.4, −63.8); the FERRY board 0.15 m over the ground at (−83.7, −69.9).

## Checked, by design

Breakwater rocks below the sea; the cones on stands at the water (−70.2, −21.6), (−82.7, −16.9) float on the water; the
crater's pale stones and the arch's red tiles set 0.1 m into the ground; rocks, doors in walls, crate lids and
architecture overlapping in the same build. The portal grille free-standing at (49.7, −93.4) is only a synchronous-build
artefact (the kit's temple front is there in play).

## Tests

tests/desertwalk2112.mjs (9 checks: the lid's ground under the plates and the ramp, the strip, the seam, the walk up and
down the ramp; the kerbs 2 cm proud with their ends over the ground, the walk over them; the old switch bringing each back).

Runs (Automated runtime, headless Chromium, 21.12): desertwalk2112 9/9; desert-polish2 17/17 (15/17 before the route
fix); desert-polish1-break 16/16; desert1812d4 15/15; desert1812d5 16/16; harbourflat2012 6/6; breakwater2012 7/7;
bwrock2012 5/5; feedback-guard chapter 4 12/12; module-parse PASS.
