# ROOMS-161: the rooms of ORDER-161, built on the RTX agent's desktop, with before/after pictures

## First three pictures (RTX 4060, 16.12)

The cloud's SwiftShader frames could not show CLUMPNF-1612, EDGELIP-1612 and WELLDARK-1612, so they were taken on
the real GPU. Renderer string read in the page: `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 ... Direct3D11)`. High,
1920x1080, a new game (`?nocine`), noon pinned, the page served from the `local/order-161` worktree. Each picture twice:
as it is (`...-new.png`) and with `?clumpnf=old&edgelip=old&welldark=old` (`...-old.png`), the same spot, the same camera,
the same clock. Stills only; nothing here measures time. Files in `captures/order-161/`.

How the cameras were set: the hero stands on the square's south bed (the rock wall's foot, x -53, z -16, game
coordinates: Citadel's "south" there is the -z side), the follow camera settles behind him as in play, and then it is
moved in along that same line of sight (a: 4.2 m from the clump, b: 6.5 m from the lips) with the game's follow update held
still, so the angle is the play camera's but the distance is closer than play. In (c) the camera is not the play camera's
angle: it looks into the well from the north-west, about 50 degrees down, 5.5 m out, because from the play camera's side
the open lid's front half stands up in front of the shaft. In (a) and (b) the residents were hidden so old and new differ
only by the switches; in (c) the lid was opened with the prologue's own `setLid('open')` (a picture state, no flag set).

### (a) the grass bed by the south wall, close: `check-a-grass-bed-new.png` / `-old.png`
- Defect gone: in the old picture every clump of the world's grass has a black heart where its blades cross; in the new
  one the same clumps have none, their blades read light green from foot to tip.
- Looks right: the lawn is a little brighter, as the change says (about a quarter on the grass's mask), and the green
  of the clumps now matches the lawn under them. The blades lose a touch of the old contrast (they are flatter in tone),
  which I think is the honest price of lighting both sides alike and reads fine at this distance.
- Nothing else moved: the flower, the earth patch and the wall are the same in both frames.

### (b) the edge of the bed where the grass meets the earth and the paving: `check-b-bed-edge-new.png` / `-old.png`
- Defect gone: the old picture shows three raised green-topped strips with an earth face, laid in straight runs along the
  line where the earth ends and the grass begins (the "rectangle" of the owner's photo); the new one has none, and the
  earth and the grass meet in the terrain's own soft traced edge.
- Looks right: no step, no straight line, no stray gap where a strip used to end; the barrel and the house's teal eave in
  the corner are as before. The join is softer and plainer than with the strips, which is what was asked.
- Note: the strips lie where the earth meets the grass, 3-4 m back from the paving's kerb, not on the kerb itself. That
  is where this island's lips were placed (the run at x -56 to -62, z -19 to -21); a second run of them stands south of the
  square (x -43 to -45, z 15 to 18) and was not photographed.

### (c) the dry well, lid open, looking in: `check-c-well-new.png` / `-old.png`
- Defect gone: the old picture shows a brown mud floor with the roof's shadow across it, a shallow dish; the new one shows
  a flat black shaft foot with no shadow on it, and the bucket hangs over it.
- Looks right: it reads as a deep hole, and the lid, the post, the rim and the bucket are unchanged. The black is
  perfectly flat (an unlit disc): from this angle it fills the whole opening, so there is no gradient down the shaft's
  inner wall, only the grey ring of the upper wall above the black. I would call it acceptable, not rich.
- The shaft is dry in both, as in a new game; the wet state (chapter 2's water) was not looked at.

### Not checked
- Balanced and Low, other islands, other times of day, moving frames (flicker in motion), the water-filled well.
- The second lip run south of the square, and the bed's east end by the stair ramp (the "bed-wall" frame of FLICKER-F1).
- No page error or console error in the final new-side run; the old-side run's console was not captured.
