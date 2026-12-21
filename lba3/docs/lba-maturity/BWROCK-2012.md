# BWROCK-2012: the breakwater's sides in rock (20.12)

The owner, on Desert Island's breakwater: "make the sides rock, not sand". Under HARBOURFLAT the kit's rubble flanks lie under the ground, so the slopes from the paved crest down to the water were the island's orange sand with a few dark shards. On by default; `?bwrock2012=old` gives the sand slopes exactly as before (also off with `?breakwater2012=old`).

**What changed** (`src/game/breakwater2012.js` `bwRevetment`, added by `src/game/desertd5.js` after the breakwater's pieces)
- **A rock revetment on every side.** One strip round the whole breakwater: the arm's south side (up to the root's sand ramp, its end a slant), the corner, the leg's west side, round the green lighthouse's pad, the leg's east side, the inner corner (to its centre, no shallow sand wedge), the arm's north side and round its east end down to the beach. Each row runs from under the slabs' edge (up to 4 cm under their underside, so the gap under the paving shows rock, not sand) to where the ground goes under −0.45 m (the sea is at −0.2), or flattens on a dry beach.
- **Its shape.** It follows the drawn ground (`terrain.heightAt`) 5 cm up, lifted where the ground bulges between its vertices, with rounded boulders up to 0.18 m (world-space Voronoi cells, 1.4 m), flat facets. 297 rays, 6512 triangles.
- **Its look.** The island's own cliff texture (laid from above, 4.5 m) in the breakwater's dark grey-brown rock: six close tones, darker joints, darker wet rock at the waterline. Calm, no brick pattern. The sand elsewhere is unchanged.
- **Its cost.** It is drawn with the rubble's material (`bwRockMat`): no new material, no new texture, no new draw call. The breakwater's meshes stay as they were.
- **Unchanged.** The crest paving, its height (2.64, the pad 2.88), the colliders, the ground and the water. He walks the same slopes as before; on them his feet can be up to 0.23 m into a boulder's top.

**Draw calls** (one render, every pass, `renderer.info`):
- Headed Chromium, this machine's RTX 4060, High, 1920x1080, `tools/bwrock2012_shots.mjs`:
  - lagoon camera: 34 → 34 calls (85,653 → 92,165 triangles);
  - harbour camera: 62 → 62 calls (160,114 → 166,626 triangles).
- Headless (the test): 50 → 50 calls.

**Tests** (Automated runtime, headless Chromium; nobody played it):
- `tests/bwrock2012.mjs`. Rays straight down at 488 points across every side, from 0.15 m past the slabs' edge to the water. New build: 488 rock, 0 sand. `?bwrock2012=old`: 469 sand. The crest's 10 colliders are the same. The walked ground (`groundAt`) is the same at 375 points over the crest and both sides (max difference 0). Draw calls are equal.
- Rerun: `breakwater2012`, `harbourflat2012`, `desert1812d5`, `module-parse`.

**Pictures** (headed Chromium, RTX 4060, High, 1920x1080, chapter 4, fixed cameras), in `captures/bwrock-2012/`:
- `before-lagoon.jpg` and `after-lagoon.jpg`: the owner's view, above the lagoon along the arm to the corner;
- `before-harbour.jpg` and `after-harbour.jpg`: the whole harbour;
- `stack-lagoon.jpg` and `stack-harbour.jpg`: each with old over new.

**Open**
- Up close, the flat facets and the kit's shards still read low-poly. The sand ramp at the root stays sand: it is the way up from the beach.
