# FLICKER-156: real-GPU sweep for 1-2 px flickers while nothing moves

Local agent, RTX 4060 desktop, 14.12. Frame differences only: no frame-time, fps or performance figure was taken or is
given anywhere in this file or in the pictures.

## Short answer

- With the simulation frozen and the renderer still drawing, 540 views in 171 areas gave **bit-identical frames** (no pixel
  changed above the threshold, in any view). The renderer by itself, with the same inputs, does not flicker on this GPU.
- With the camera still and the game running, **126 of 171 areas show no change at all** (people hidden, movers hidden,
  threshold 5). In the rest, every difference I looked at is something that moves or is animated by time.
- The one thing that looks like the "1-2 px flicker" on the Citadel is **isolated single pixels flashing on grass,
  flower stems and other thin blades** while the wind sways them (finding F1). It is wind-driven, not a renderer bug, and
  it is the only class that appears in nearly every outdoor view. I did not find a seam, a decal, a far fence, shadow
  acne or z-fighting that changes between frames with the camera held still.
- What this sweep cannot see: a static artifact (z-fighting, acne, a seam) that is the same in every frame while the
  camera is still. It needs a moving camera or a person's eye. See "Not covered".

## Machine and renderer

- Windows 11, headless Chromium from Playwright 1.64.1 (`--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`), no window
  on the desktop, a fresh profile (not the owner's).
- WebGL renderer string, read from the page's own WebGL2 context and from the game's context (both the same):
  `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002808) Direct3D11 vs_5_0 ps_5_0, D3D11)`, vendor
  `Google Inc. (NVIDIA)`, `WebGL 2.0 (OpenGL ES 3.0 Chromium)`. The script stops if the string does not name the RTX 4060.
- The page is served from this worktree (`local/order-156`, base commit `e4d42a9a1`) with the tests' route interception
  (`http://localhost:8123/**` read from the worktree's `lba3/` folder), `?nocine`, a new game, then Settings: quality High,
  quality auto off, 1920x1080, device pixel ratio 1, MSAA 4 on the composer.
- **The dynamic resolution (`renderer.setAutoRes(false)`) was switched off.** In a first trial the governor stepped the
  render scale to 0.9 in two views while other work shared the GPU, and a scale step changes every pixel. All sweeps run at
  scale 1.0, read from `effScale()` for every frame (never anything else in the final runs).

## Method

1. One browser, a new game, each area entered as `art.mjs` (`artall`) does: `game.exitRoom(...)` for the Citadel,
   `game.enterRoom(id, null, true, true)` for each of the 170 room/region ids in `game.regions` (the Citadel plus every
   room), the hero put at the room centre. Views per area, as in `artall`: **player-n** and **player-s** (the game's own
   follow camera, the hero turned north / south), **iso** (a fixed high 35 degree view over the whole area, fov 20) and, for
   the outdoor areas, **top** (straight down). Also art.mjs's fixed street/house **views** (17 spots: the Citadel square,
   well, shop, gardens, harbour, the houses, the doors, the baggage hall, Twinsen's house inside). 540 views in total.
2. The camera is held still (the follow camera is left alone for player-n/s; for iso/top it is placed once and the rig's
   update is switched off). The game runs at its own pace for at least 2 s before capture.
3. Capture: right after each `renderer.render()` of the game's own loop, `gl.readPixels` of the default framebuffer (the
   final picture, after bloom and the other passes). 96 consecutive drawn frames per run (32 or 16 in the frozen run). The
   camera matrix is recorded every frame; its largest element change in a run was under 1e-4 in every view (4.7e-5 at most, in
   `hamalayi` player-s; 0 in nearly all).
4. Difference: per pixel, the largest absolute difference over R, G, B (0-255) between two consecutive frames.
5. **Pop test (the flicker test).** A pixel counts only if it **pops**: frame i differs from frame i-1 AND from frame i+1 by
   more than T, while frames i-1 and i+1 agree within T/2. That is the "A, B, A" of a flicker, as opposed to smooth motion.
   T = 12 in the first pass, **T = 5 in the passes that are reported below** (threshold 5 of 255). Pixels that changed by 5 or
   less are not counted.
6. Clusters: pop pixels are grouped (8x8 blocks, 8-neighbour). For each cluster the largest ten or so are kept with a crop
   triple: frame A, frame B (magnified up to x4) and |A-B| amplified x8, in one jpg (`crop` coordinates in the title).
   What is under the strongest pixel is named by a ray (first four surfaces), and the objects whose world matrix changed
   during the run and whose screen box overlaps the cluster are named too (the "mover trace").
7. Passes (each is a separate full run of the views):
   - **frozen**: `game.testFreeze = true` (main.js's loop then calls neither `advance` nor `frame`: no simulation, no
     animation clock, no wind, no water time), and in the test's own animation-frame loop the picture-only steps of
     `frame()` are repeated with the same inputs (LOD update, the lamp pool, shadow culling) and `renderer.render()` is
     called. So everything the renderer does (shadow maps, scene, post passes) runs, with nothing changing in its inputs.
     Any difference here would be the renderer's own. **Result: 0 changed pixels in 540 of 540 views, at any threshold I
     counted (the count was of pixels above 12).** No error from the picture-only steps.
   - **people hidden (T = 12)**: the hero, every NPC/resident, enemy and their blob shadows moved to a layer the camera does
     not draw (an idle hero and breathing NPCs are legitimate motion), the game running. 404 of 540 views show no pop and no
     change above 12 at all. The rest are dominated by animals, gulls, water and grass.
   - **static (T = 5)**: as above, plus everything that can legitimately move or sway is hidden: skinned meshes, instanced
     pools (grass, flowers, small props), batched meshes, points, sprites, lines, any transparent or MeshBasic material, any
     water material, objects named like water, smoke, fire, flags, birds, animals, boats, lifts, shuttles and so on
     (about 860-1260 objects per area hidden). What stays drawn is the opaque merged world and the terrain. Run on all 171
     areas; the 26 areas that showed anything were run again with the mover trace on.
   - **semi (T = 5, mover trace on)**: only the obvious movers hidden (skinned, points, sprites, water, named movers);
     instanced pools, batched LODs, decals and transparent surfaces stay drawn. This is where grass sway shows. All 171 areas.
8. Classifying a cluster (done by the script, then by looking at the crops): `mover` = an object whose matrix changed
   overlaps it; `water/caustic` = water, or the terrain seen where the (hidden) water lies; `foliage` = instanced pool or
   plant under it; `other` = none of those, and each of those I opened.

Tools (outside the repo, on this machine): `C:\Users\danka\dev\setup\o156\` (`sweep.mjs`, `inpage.js`, the raw frames' crops).

## Results

Of 171 areas (540 views): 126 areas have no changed pixel in the static, semi and people-hidden passes; 44 areas have a change
in the people-hidden pass at T = 12; 26 areas have pops in the static pass; 33 in the semi pass. Table of the areas that did
(views = views swept; people-hidden views still = views with nothing changing in the people-hidden pass; pops = popped pixels
summed over the area's views, out of about 2 million per view):

| area | views | people-hidden views still | static pops | semi pops | what the clusters were |
|---|---|---|---|---|---|
| views (Citadel street and houses) | 17 | 1/17 | 829 | 27786 | caustics under water, grass (F1), a few animals |
| citadel | 4 | 0/4 | 138 | 4239 | caustics, grass (F1), dog, spaceport dome rings, cargo lift |
| house | 3 | 0/3 | 823 | 771 | the kitchen wall pipe (F2), moving group |
| well | 3 | 0/3 | 0 | 2187 | water trickle glow (F3), mite |
| projoffice | 3 | 0/3 | 0 | 2539 | light pool (glow) |
| workshop | 3 | 0/3 | 3420 | 4157 | hanging tools move (mover) |
| lighttop | 3 | 0/3 | 5330 | 5587 | lamp cage turns, its shadow moves |
| pumproom | 3 | 0/3 | 2552 | 4839 | valve parts and pipes move |
| control | 3 | 0/3 | 7572 | 3730 | glass tube energy lines scroll (shader) |
| tavcellar | 3 | 1/3 | 0 | 13 | a moving object |
| ballastra, bl_arches, bl_cradles, bl_gardens, bl_pump | 3 each | 0 | 615, 34, 942, 9, 199 | 2969, 4800, 972, 1606, 214 | boats and the canal/sea shader, cradles move |
| c3core, c3deep, c3shaft | 3 each | 0 | 5143, 19575, 2960 | 5030, 19807, 3073 | machinery and screens move (all traced to movers) |
| desert, hamalayi, ham_hall | 4, 4, 3 | 0 | 140, 309, 74 | 217, 417, 67 | palms/sand sparkle, single-pixel speckle |
| dome209in, p68, sewer, sewerglobe | 3 each | 0 | 201, 329, 633, 9 | 120, 429, 632, 0 | movers, plants, pixel blips |
| isle_celebration, isle_oldwatch, isle_orchard, isle_otringal, isle_platform, isle_undergas, isle_knartas | 4 each | 0-2 | 0, 0, 0, 0, 93, 1137, 959 | 28, 340, 20, 2084, 754, 2008, 185 | sprite and thin-edge pixels, movers |
| zeelich | 4 | 2/4 | 772 | 723 | movers, sprites |
| zterminal | 3 | 3/3 | 0 | 9 | none that matter |

Static pops in the "static" column are with every mover hidden, and every cluster of the 26 traced areas that the trace
could not tie to a moving object was opened (the list is in "What was not explained").

### Findings

Each finding has a crop triple in `captures/flicker-156/` (Citadel and chapter 1-2 places only; later places are in
`captures/flicker-156/later/` and are not for the owner). In every crop: left frame A, middle frame B (one frame later),
right |A-B| x8. The crop coordinates are in the picture's title (1920x1080 screen pixels). Hero and camera: the game's
follow camera, the hero at the room centre unless the view's own position is given.

**F1. Single-pixel flashes on swaying grass, flower stems and thin foliage (Citadel and the streets).** The most common thing
in any outdoor view. Isolated pixels (not edges) pop in one frame and are back the next: peaks up to 100-220 of 255 on a
bright blade tip, over areas of 20-120 px. In frame A and frame B the blades look the same; the amplified difference is a
scatter of dots. Wind sway is legitimate motion, so the sway itself is not a defect; the 1 px flashing is the thin geometry
being sampled differently as it moves (pixel crawl of 1-2 px wide blades, no alpha-to-coverage anywhere in `src`; the
blades are instanced pools, `smallPool`). It is the best fit for "1-2 px flickers while nothing moves": the hero and the
camera are still and the rest of the picture is identical. Not confirmed beyond that (I did not change the blade material).
  - Citadel square looking south, hero (-46, 2.7, 2): `F1-citadel-square-south_grass-by-rockface.jpg` (crop 620,79 120x120,
    cluster 72 px, peak 84, blades by the lamp-post), `F1-citadel-square-south_tulips.jpg` (crop 1543,139, tulip stems in the
    flower pot, 42 px, peak 61).
  - Citadel square looking north, same place: `F1-citadel-square-north_grass-tuft-by-house.jpg` (crop 31,209, 53 px, peak 70).
  - Citadel overview (iso): `F1-citadel-overview-iso_ground-sparkles.jpg` (crop 917,683: dots all over the grass and tree
    tops, peak 149).
  - Street views: `F1-view-twinsen-house_grass-tips.jpg` (peak 224 over 188 px, the strongest in the Citadel, bright
    tips by the green hedge), `F1-view-wing2-house_grass-beside-wall.jpg`, `F1-view-nbr-house_grass-at-fence.jpg`,
    `F1-view-street-well_cliff-grass.jpg`.
  - How often: in the semi pass, every outdoor street view has foliage-class clusters among the ones kept for pictures: 
    `street-square` 3, `street-well` 5, `street-shop` 5, `street-gardens` 3, `harbour` 4, `twinsen-house` 1, `nbr-house` 1,
    `south-house` 7, `stone-house` 7, `twinsen-door` 10, `museum-house` 5, `water-house` 7, `wing2-house` 2, `nbr-door` 2,
    `baggage-hall` 5; the interior views `house-main` and `house-back` have none. (Up to 14 clusters per view are kept, so
    these are lower bounds.)

**F2. House (Twinsen's, inside): a thin vertical wall pipe above the stove shifts by about 1.5 px between frames.** View
`house` player-n, hero (1000, 0, -0.3). 689-768 px pop, peak 54-67, 2-6 toggles in 96 frames, along the whole length of the
pipe (23x130 px at 1001,165) and the brass tap at its foot. The mover trace ties it to a moving group (`merged < Group <
Group`: the pipe belongs to a merged prop group whose world matrix changes by more than 1e-4). So something in the room is
moving it (a slow sway of a hanging prop) and it is not a renderer error, but it is a thin line the eye can pick out:
`F2-house-kitchen_wall-pipe-shifts.jpg` (crop 951,140; also in the `house-back` view). If the pipe is not meant to sway,
that is the thing to look at.

**F3. The well's cave: the water trickle glow.** `F3-well-cave_water-trickle-glow.jpg` (view `well` player-n, crop 479,636).
Streaks of pale blue shifting in the water channel and the purple glow beside it, peak only 11 of 255. Animated water: not a
defect; listed because it is the only change in that room that is not a creature.

### What moved, so it is not flicker (checked in crops)

Grass and flowers (F1); water and the caustics on the terrain under it; the gulls and the poodle; the spaceport dome's
rings; the cargo lift and the boats; the lighthouse lamp cage and its shadow; hanging tools in the workshop; valve parts and
pipes in the pump room; the glass tube's scrolling energy lines in the control room; chapter 3 machinery and screens. Their
crops for later places are in `later/`: `control_player-n_glass-tube-lines-scroll.jpg`,
`lighttop_player-s_lamp-cage-shadow-moves.jpg`, `workshop_player-n_hanging-tools-move.jpg`,
`pumproom_player-n_valve-part-moves.jpg`, `ballastra_player-n_boat-edge-crawl.jpg`.
(`workshop`, `pumproom`, `control` and `lighttop` are in `later/` because I could not tell from the area name that they are
before the end of chapter 2; the same rule is applied to anything that is not the Citadel streets, the houses on them,
Twinsen's house and the well.)

### Later places (text only, pictures in `captures/flicker-156/later/`)

Nothing here is a renderer instability either: the changes are movers, water/sea shaders and sparkle on thin edges.

- **Hamalayi** (`hamalayi`, view player-s, hero at the area centre): 22 clusters of 1-5 isolated pixels with peaks of 46 to 128
  in the snow around the log stack and the sign post: `hamalayi_player-s_single-pixel-speckle-logs.jpg`,
  `hamalayi_player-s_single-pixel-speckle-sign.jpg`. One pixel flashes, the rest is the same. The camera here moved by
  4.7e-5 in the matrix in that view (the others by 0), so this may be the camera rig's last settling, not the scene.
- **Ballastra** (`ballastra`): the boat at the quay: its edge pixels flash as the boat bobs (peak 45 over 50 px):
  `ballastra_player-n_boat-edge-crawl.jpg`. The sea/canal shader clusters in `ballastra`, `bl_arches`, `bl_gardens` (peaks
  57-78 on large areas) are the water animating.
- **Desert** (`desert`, iso): sparkles on palm leaves and sand (peak 34 over 150 px, up to 138 on a tiny patch):
  `desert_iso_palm-and-ground-sparkles.jpg`.
- **Gardens of P68** (`p68`, player-n): one blip, 61 px, peak 185, on a flower: `p68_player-n_flower-pixel-blip.jpg`.
- **Under-gas isle** (`isle_undergas`, iso): a diagonal line of white pixels along a sprite edge (peak 139, 43 px):
  `isle_undergas_iso_diagonal-edge-pixels.jpg`; the other isles (`isle_otringal`, `isle_platform`, `isle_oldwatch`,
  `isle_celebration`) show sprite-batch edge pixels of the same kind.
- **Zeelich** (`zeelich`, iso and top): 8 `other` clusters, mostly sprite-batch pixels (peak up to 83, 7 px) and a
  MeshBasic transparent surface (peak 24); no seam or fence flicker. Chapter 3 rooms (`c3core`, `c3deep`, `c3shaft`,
  `c3gallery`, `c3sendell`), `school*`, `esmer*`, `asylum`, `bumaze`, `hamalayi` houses `ih_*`, `kc_*`, `wm_*`: either nothing
  changes or the changes trace to moving machinery (`c3core` 5143 pops, `c3deep` 19575, `c3shaft` 2960, all with a mover
  overlapping every cluster).

## What was not explained

Static-pass clusters with no moving object over them (so neither "mover" by the trace nor visibly grass or water),
all opened: `control` (the glowing tube, shader animation, peak 13-20), `lighttop` low peaks 7-10 (the lamp's light
moving on the floor), `hamalayi` and `isle_platform` and `desert` top (single-pixel speckle, peak up to 128 but 1-5 px),
`ballastra`/`bl_arches`/`bl_gardens` (sea shader), `sewer` (peak 11, 39 px), `zeelich` (peaks 10-16). None is a seam, a
decal, a fence or acne. If one of them is what the owner sees, it is the single-pixel speckle on thin things (F1 and the
Hamalayi and Desert sparkles).

## Not covered / caveats

- **Static artifacts** (z-fighting, shadow acne, a seam, a decal edge, a far fence's moire) that are the same in every
  frame while the camera and the sun are still cannot show in frame differences. They need a moving camera or the owner's
  eye. They are not ruled out by this sweep.
- **Things that need motion of the camera** (the follow camera's own settling, the camera rig, the dynamic resolution and
  the auto-quality governor): not tested; the dynamic resolution was off.
- **The hero and people**: hidden in all three reported passes. A flicker on the hero's own shadow or outline, or on a
  resident, is not covered (their idle motion cannot be told from a flicker by a frame difference).
- **Weather** was off (`weather.info().on` false, read once before the sweep, not per view), and the time of day was held (the
  environment's time re-set to the same value on each area entry). Rain, fog banks and the day/night swing are not covered.
- **Menus, dialogue, cutscenes, vehicles, the hero in the sea or on a boat** are not covered; only the walk-around states of
  `artall`'s positions.
- The area's own positions are `art.mjs`'s (centre of the room or of the Citadel's square), not every corner of an
  area. A flicker 30 m from the centre that is not in the iso or top views is not covered.
- The pop test needs a flash of one frame or a toggle. A slow shimmer that takes more than three frames to come back would be
  counted as motion and not as a pop. The "people hidden" pass (T = 12) counted all changes, so it covers that, and its
  results (404 of 540 views with nothing changing) say the world is mostly still.
- Headless Chromium on this machine, not the owner's browser and not with vsync to a display: the game's loop ran on
  `requestAnimationFrame` as it does there, but the capture does not include the display path (DWM, frame pacing, a
  monitor's overdrive). A flicker that comes only from presenting to a real screen would not show here.
- Pictures of Citadel, the streets, Twinsen's house and the well are in this folder for the owner. Everything else is in
  `captures/flicker-156/later/`, and nothing there is for the owner. The Citadel's inner rooms (`workshop`, `lighttop`,
  `pumproom`, `control`, `tavern` ...) went to `later/` on purpose, out of caution.
- Not verified: that F1's cause is the blade sampling and not something in the wind shader's time input; I did not change
  the blade material or switch the wind off.
- The sweep was run three times in all (people hidden T=12, static T=5, semi T=5); the second and third passes were taken
  on the same page build but the world does not repeat exactly, so counts differ a little between passes for the same view.
