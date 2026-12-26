# STONES-152: Citadel's stones, a picture survey and one proposed stone family

ORDER-152 (14.12). The owner's photo of the promenade steps (`captures/owner-play/1412-citadel-stones.jpg`): "many kinds
and shades of stone, no uniformity". This is a survey only: pictures, what is seen in them, and a proposed family table
for STONE-1412 / ORDER-153. No Blender pieces, no code.

## How the pictures were taken

- Commit `e4d42a9a1` (the worktree's checkout), the game's page served from the checkout by request routing, a new game
  (chapter 1, no save loaded), a fresh Playwright browser context (not the owner's profile, not the installed game).
- **Renderer (read from `WEBGL_debug_renderer_info` on the page):**
  `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002808) Direct3D11 vs_5_0 ps_5_0, D3D11)`.
  Chromium headless with `--use-angle=d3d11 --enable-gpu --ignore-gpu-blocklist`; not SwiftShader.
- 1920 × 1080, device pixel ratio 1. Quality set by hand to **High** (`settings.quality = 'high'`, Auto off,
  `applyGraphics()`; the renderer reported `high` at every shot).
- Daylight: the weather and light cycle are off in an automated browser (`weather.info().on === false`), which is the
  game's noon look. Every picture shows a blue sky and sun shadows.
- `*-cam.jpg`: the game's own camera as a fresh profile has it (the camera rig reported mode `follow`), Twinsen placed at
  the spot and the camera left to settle 3.5 s. `*-high.jpg`: the same spot, the camera lifted 4 m and pulled back 3 m
  along its own line, aimed at Twinsen.
- Twinsen was placed by teleport (the art scenarios' way: `exitRoom`, `hero.pos`, `camRig.recenter`), not walked.

## The pictures (`tools/testlab/captures/stones-152/`)

| Place | Follow camera | A little higher | Twinsen at (x, z) |
|---|---|---|---|
| Harbour quay, looking north | `harbour-quay-north-cam.jpg` | `harbour-quay-north-high.jpg` | −111.5, 39.6 |
| Harbour quay, looking south | `harbour-quay-south-cam.jpg` | `harbour-quay-south-high.jpg` | −111.5, 39.6 |
| Promenade steps (the owner's photo's spot) | `promenade-steps-cam.jpg` | `promenade-steps-high.jpg` | −68.5, −4.2 |
| Promenade top (the sea wall's walk) | `promenade-top-cam.jpg` | `promenade-top-high.jpg` | −73.6, 2 |
| The square, from the south | `square-cam.jpg` | `square-high.jpg` | −42, 6 |
| The square, from the west | `square-east-cam.jpg` | `square-east-high.jpg` | −46, 2 |
| Lighthouse path, the headland | `lighthouse-path-cam.jpg` | `lighthouse-path-high.jpg` | −97.5, 89.4 |
| Lighthouse path, the tower's foot | `lighthouse-foot-cam.jpg` | `lighthouse-foot-high.jpg` | −102.2, 93 |
| Lighthouse path, the bay rocks | `lighthouse-path-bay-rocks-cam.jpg` | `lighthouse-path-bay-rocks-high.jpg` | −70, 95 |
| Lane: the shop south of the square | `lane-south-house-cam.jpg` | `lane-south-house-high.jpg` | −48.2, 31.5 |
| Lane: the stone house north of the square | `lane-stone-house-cam.jpg` | `lane-stone-house-high.jpg` | −28.6, −15 |
| Lane: Twinsen's house | `lane-twinsen-house-cam.jpg` | `lane-twinsen-house-high.jpg` | −41.5, 79.8 |

24 jpg files, 10.4 MB.

**About the hex values below.** They are the median of a hand-picked patch of the `-high` picture: the colour on screen
(lit, shaded, tone-mapped, JPEG), not the material's base colour. A patch on a sunlit top reads lighter than the same
stone on a shaded face. Where a patch fell in shadow it is said so. Treat them as on-screen targets, not as albedo.

## What is seen, picture by picture

**CLASH** marks a surface that does not sit with its neighbours in that picture.

### Promenade steps (`promenade-steps-*`) — the owner's photo

Five stone surfaces meet within a few metres, in four different hues.

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| Promenade paving (top, behind the rail) | warm mid grey, ≈ `#76746e` | rectangular slabs in rows, darker joints, a faint mottle | the reference: fine |
| Coping of the inland wall | warm beige-grey, ≈ `#857d72` | a row of narrow upright blocks, strongly bevelled | fine with the paving |
| Inland retaining wall's face | **slate blue**, ≈ `#3d4350` | very large smooth blocks with dark blue joints and a few speckles | **CLASH**: the only blue stone in the view, under a warm coping; block size about four times the paving's |
| The flight of steps | brown-grey, darker than the paving, ≈ `#554e44` | small squarish cobbles alternating light and dark: reads as a checkerboard, the treads hard to tell apart | **CLASH**: a third pattern and a third tone between two grey pavings; the busiest surface in the picture |
| Paving at the steps' foot | light cool grey, ≈ `#7c7973` | long slabs laid lengthwise, lighter and smoother than the promenade's | mild clash: a different slab size and direction from the paving 4 m above |
| Rock outcrop right of the steps | **violet grey**, ≈ `#454350` | deep carved cracks and polygon chips, a relief much coarser than any masonry | **CLASH**: violet beside the warm steps |
| Roof in the foreground (the water office) | warm grey stone tiles | slabs like the paving's | reads as paving seen from above; noted, not a ground stone |
| Lantern bases on the promenade | pale beige block | plain | fine |

### Promenade top (`promenade-top-*`)

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| Promenade walk | warm mid grey, ≈ `#787671` | slabs in rows, as above | fine |
| Copings, sea side and inland side | warm beige-grey, ≈ `#837f74` / `#867e72` | wide bevelled blocks laid across | fine: the best-matched pair in Citadel |
| The steps' side wall (seen from above) | dark brown, ≈ `#403a2f` (in shade) | small cobble courses, the same checker as the treads | **CLASH**: brown under a grey coping |
| Sea cliff beyond the bay | dark violet grey with darker pits | horizontal strata with pock marks | a different rock texture from the outcrops' carved cracks |
| Outcrops on the lawn and behind the houses | violet grey | carved cracks | **CLASH** with the warm masonry, as above |
| Water office walls (right) | cream plaster, grey block quoins and plinth | swirled plaster; small grey bricks | fine: the quoins are near the paving's grey |
| Street paving (far right) | warm mid grey | slabs | fine |

### Harbour quay (`harbour-quay-north-*`, `harbour-quay-south-*`)

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| Quay paving | warm mid grey, ≈ `#71736a` to `#827e77` | the town's slabs, with strong bevels that catch the light | fine |
| Quay edge / coping along the water and the basin | pale beige-grey | wide bevelled blocks | fine |
| Basin wall and the pier's side wall | **dark navy blue**, ≈ `#40444a` lit, ≈ `#1e2633` in shade | large smooth blocks | **CLASH**: the same blue as the promenade's inland wall; under the beige coping it reads as another material, almost painted |
| Pier deck | grey-olive, ≈ `#676459` | smaller slabs than the quay's | mild clash: darker and greener than the quay it continues |
| Pier and quay posts | pale beige-grey | squared blocks with a pyramid cap | fine |
| Harbour house and Nell's Repairs walls | **black and white**: pale rounded cobbles in near-black mortar | river cobbles, very high contrast | **CLASH**: the highest-contrast surface on the quay; no other stone here is rounded |
| Those houses' corners and door surrounds | grey dressed blocks | small bricks | fine |
| Flower-bed kerbs | grey-brown blocks | rounded bevel | fine |
| Flat patch on the cargo ground (under the flags; another by the south rock) | **lilac grey**, ≈ `#837a81` | flagstone outlines with speckles | **CLASH**: lilac flags lying in brown earth beside grey paving |
| Rock at the picture's foot and behind the customs booth | violet grey, ≈ `#585764` | carved cracks | **CLASH**, as elsewhere |
| Far cliffs and islets | dark violet grey | strata and pits | background |

### The square (`square-*`, `square-east-*`)

The calmest of the views: one paving, used everywhere.

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| Plaza and street paving | warm mid grey, ≈ `#868076` on the plaza, ≈ `#7c776d` on the street | slabs in rows | fine: one family |
| The plaza's ring (two steps) | grey-brown, a little darker and browner than the paving | curved bevelled blocks | fine; the brown cast is slight |
| Street kerbs | pale grey strip | plain long blocks | fine |
| The well's wall | **pale, nearly white** grey | smooth faceted ring, no blocks drawn on it | mild clash: the lightest and only untextured stone in the square |
| Statue plinth | grey block with a green (moss or copper) tint | small bricks | fine |
| House on the east side (red roof, striped awning) | brown-grey, ≈ `#524d43` | medium blocks, darker joints, pale quoins | fine with the ring |
| Houses on the west side | cream plaster with grey quoins and plinths; one grey-block wall behind | plaster swirls; bricks | fine |
| House north-east (seen in `square-east`) | grey-brown blocks under timber framing | medium blocks | fine |
| Outcrops behind the north side | violet grey | carved cracks | **CLASH** with the warm square, kept at a distance here |
| Paved ramp going up north | warm grey slabs with pale stepped edge stones | slabs | fine |

### Lane: the shop south of the square (`lane-south-house-*`)

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| Street paving and kerbs | warm mid grey, ≈ `#78746d`; pale kerbs | slabs | fine |
| The shop's walls | **charcoal, nearly black** with a blue cast (≈ `#2c2824` where sampled, in shade) | large smooth blocks | **CLASH**: the darkest wall in town, between light paving and a warm wooden roof |
| Its plinth and step | small pale grey bricks | bricks | fine |
| Low wall in the foreground (the lawn's masonry) | warm beige-grey, ≈ `#7c766a` | wide slabs with a slab coping | fine |
| House top-left (blue roof) | dark grey blocks, pale quoins | medium blocks | same dark family as the shop |
| House right (timber frame) | cream-pink plaster, grey quoins | plaster | fine |
| Small boulders on the lawns | olive grey, ≈ `#7b7e62` | smooth, no drawn texture | mild clash: greenish beside grey masonry |
| Outcrop top-left | violet grey | carved cracks | **CLASH** |

### Lane: the stone house north of the square (`lane-stone-house-*`)

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| The house's walls | grey with an olive cast, ≈ `#5f5a54` | medium dressed blocks, pale brick quoins, a small-brick stair wall at its side | fine |
| Street paving, kerbs, the paved ramp | warm grey, ≈ `#7f796d` / `#7d786b`; pale kerbs and stepped edge stones | slabs | fine |
| Wall behind the house (the ramp's retaining wall) | **near black** olive-brown (≈ `#1e1d1a`, in shade) | medium blocks; a pale smooth parapet on top | **CLASH**: black under a nearly white parapet |
| Outcrops (left, and beside the house) | light violet grey where lit, ≈ `#756c6e` | carved cracks and chips | **CLASH** |
| Sea cliff (top right) | dark violet, ≈ `#2e2a35` | strata with pits | differs from the outcrops in both tone and pattern |

### Lane: Twinsen's house (`lane-twinsen-house-*`)

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| House walls | pale cobbles in black mortar (≈ `#605a54` averaged) | rounded river cobbles, high contrast | **CLASH** with the rest of the town's dressed blocks (the same wall as the harbour's two houses) |
| House corners | grey dressed blocks | bricks | fine |
| Cliff on the left | dark violet grey, ≈ `#3f3b42` | carved cracks, very busy at this size | **CLASH**: large, dark and violet over brown earth |
| Pump room (right) | tan-yellow brick on a dark plinth | small bricks | a fourth wall colour in one view |
| Flat patch on the path (top right) | lilac grey | flagstone outlines | **CLASH**, as on the quay |
| Small boulders | olive grey, ≈ `#7a7d63` | smooth | mild clash |

No paving here: the lane is brown earth.

### Lighthouse path (`lighthouse-path-*`, `lighthouse-foot-*`, `lighthouse-path-bay-rocks-*`)

| Surface | Colour as seen | Texture as seen | |
|---|---|---|---|
| Headland rock, outcrops and shore rock | violet grey, ≈ `#42404e` to `#4f4e5c` | carved cracks; on the flat top by the tower a smoother pitted version | among themselves fine; no warm masonry near, so the violet reads as the place's own rock here |
| Lighthouse tower | light grey plaster, ≈ `#7b7973` | swirled plaster | fine |
| The tower's quoins and base course | **near black**, ≈ `#383838` | large blocks | **CLASH**: black on pale plaster, harder than any quoin in town (the town's are pale on dark or grey on cream) |
| The lean-to's wall | dark grey blocks | medium blocks | same dark family |
| Steps to the tower's door | dark brown, ≈ `#463d30` | small rounded pebbles, a mosaic | **CLASH**: a pebble texture seen nowhere else, a different step from the promenade's |
| Flat patch on the path | lilac grey, ≈ `#7a727a` | flagstone outlines | mild clash on the earth path |
| The three bay rocks (stepping boulders) | **taupe-tan**, light on top, ≈ `#4f4c47` on the shaded side | flat-shaded facets, no texture at all | **CLASH**: untextured tan boulders directly against textured violet rock |
| Small boulders on the sand | olive grey, ≈ `#6c6c5a` | smooth | a third boulder kind in the same picture |

## Summary of the survey

What already works: **the paving**. One warm grey slab (≈ `#76746e` to `#868076` on screen) covers the square, the
streets, the quay and the promenade, and the beige-grey copings and kerbs (≈ `#857d72`) sit well on it.

What breaks the uniformity, in the order it shows:

1. **Blue walls.** The promenade's inland wall and the harbour's basin and pier walls are slate/navy blue (≈ `#3d4350`)
   under warm copings.
2. **Violet natural rock** (outcrops, cliffs, shore) against warm masonry, and in two different patterns (carved cracks
   on outcrops, strata with pits on the sea cliffs).
3. **Three kinds of steps**: the promenade's brown checker cobbles, the lighthouse's pebble mosaic, the square's
   bevelled ring blocks.
4. **Three kinds of boulders**: textured violet rock, untextured tan stepping boulders, smooth olive small boulders.
5. **House walls at the extremes**: black-and-white river cobbles (three houses) and near-black blocks (the south
   shop, the ramp's retaining wall, the lighthouse's quoins), beside mid-grey and brown-grey block houses.
6. **Lilac flagstone patches** lying in earth.

## Proposed stone family (one family, three tones)

Built on what already works: the paving's warm grey stays, everything else moves to it. Tones are chosen from the
samples above (on-screen targets).

| Tone | Hex | Where it comes from |
|---|---|---|
| **A, light** (dressed stone) | `#8A8376` | chosen between the copings (`#857d72`) and the sunlit plaza (`#868076`) |
| **B, mid** (the body) | `#77736B` | the middle of the paving samples (`#71736a` … `#7f796d`) |
| **C, dark** (faces, joints, shade) | `#55504A` | a warm dark grey at the luminance of today's steps (`#554e44`), the hue of the paving; replaces the blue `#3d4350` and the violet `#454350` |

| Role | Main tone | Accent / second tone | Block and texture | Replaces |
|---|---|---|---|---|
| **Paving** (streets, square, quay deck, promenade walk, pier deck) | **B** `#77736B` | kerbs and the plaza's ring in **A** `#8A8376`; joints **C** | today's slabs in rows, one slab size family; the pier deck and the steps' foot on the same slab | the greener pier deck, the lighter lengthwise slabs at the steps' foot, the lilac flag patches |
| **Walls** (retaining walls, sea wall face, house plinths and quoins, the well, the statue plinth) | **C** `#55504A` | coping / cap stones and quoins in **A** `#8A8376` | medium dressed blocks (about two paving slabs long), joints modelled or darkened, never black | the blue promenade wall, the near-black ramp wall, the black lighthouse quoins, the white untextured well |
| **Quay** (edge blocks, basin and pier faces, bollard bases, posts) | face **C** `#55504A` | the edge lip, posts and bollard bases in **A** `#8A8376`; the deck is paving, **B** | the walls' block on the face; the lip a wide rounded block as today's coping | the navy basin and pier walls |
| **Steps** (promenade flight, lighthouse door, the square's ring, house doorsteps) | treads **B** `#77736B` | nosing in **A** `#8A8376`; risers and side walls **C** `#55504A` | one long block per tread (the tread's edge must read from the follow camera); no checker, no pebbles | the brown checker cobbles, the pebble mosaic |
| **Boulders and outcrops** (bay rocks, lawn boulders, outcrops in town) | **B** `#77736B` | crevices and undersides **C** `#55504A`; sunlit tops may reach **A**; moss as the only colour accent | one rock texture, coarser than the masonry but the same stone; the same on the stepping boulders | untextured tan boulders, olive boulders, violet outcrops inside the town |

Notes for the cloud's decision (not decided here):

- **The big cliffs and the headland.** They are violet in every picture. Inside the town the violet clashes; out on the
  lighthouse headland it reads as the island's own rock. Two options seen from the pictures: (a) move all natural rock
  to the family (B body, C crevices), or (b) keep the far cliffs a cooler, darker relative and bring only the outcrops
  that touch masonry into the family. This survey cannot say which looks better; it needs a look after the change.
- **House walls** are outside the order's four roles except their plinths. If they are touched: the river-cobble walls
  would sit better with the mortar at C instead of black, and the near-black block walls lifted to C.
- Tone C is close to today's promenade steps in brightness, so the steps' side walls would barely change in value; what
  changes there is the pattern.

## What was not done or not checked

- One time of day (noon look) and one weather (clear). No dusk, rain or night pictures.
- High preset only; no other preset compared.
- A new game's chapter 1 only. Nothing from later chapters was loaded; if chapter 2 changes any of these places, it is
  not in the pictures.
- The hex values are medians of hand-placed patches on JPEG screenshots; they were not read from the materials or the
  texture code. No source file was read to name a material; every description is from the pictures.
- The north end of the promenade, the sea wall's sea face (seen from the water), the spaceport deck, the fort and the
  terraces were not photographed.
- The follow-camera pictures of eight views come from a first pass and their `-high` partners from a second pass with
  the same placement and settings; walking characters stand in slightly different places between the two.
- No frame-time or performance numbers were taken (out of scope).
