# LOOK-158: the v239 candidate on the real GPU (pictures and notes only)

ORDER-158 (15.12, `cloud_orders_1612.md`). Pictures in `captures/look-158/`. No code was changed; no frame-time, fps or
performance number was taken.

## How it was run

- Served from the branch head of `ccr-c1c2c4b9-dep6ed`, commit `d82e1b55a`. That contains the v239 candidate
  (`b3f294329`) and v240 (`78109e25a`) and what came after, so these are not v239's exact bytes.
- `setup/serve.mjs` on `127.0.0.1:8158`, Playwright 1.64.1's Chromium, headless, `--use-angle=d3d11`, a fresh
  browser profile each run (nothing of `%APPDATA%\LBA3 The Awakening` touched), 1920x1080, device scale 1, High
  (`quality high`, auto off).
- Renderer string, read from the page and from the game's own context, before every run (abort otherwise):
  `ANGLE (NVIDIA, NVIDIA GeForce RTX 4060 (0x00002808) Direct3D11 vs_5_0 ps_5_0, D3D11)`.
- A new game each run (`?nocine`), so chapter 1 only ("Check the well"); the Citadel only. Default Follow camera
  (distance Far), and Near for some views. The time of day was not pinned.
- **The controller was SIMULATED, not a real one.** There is no gamepad on this machine. `navigator.getGamepads` was
  overridden in the page with a standard-mapping "Xbox 360 Controller (XInput STANDARD GAMEPAD)" object (the way the
  game's own tests do), and its sticks and buttons were driven in real time while the game ran at its own pace. The
  game then showed the pad hints (B Read, B Talk, A Next). This says nothing about a real Xbox pad over Bluetooth
  (reading its id, the rumble, the dead zones).

## 1. The ground and the stone (pictures)

| What | Result | Pictures |
|---|---|---|
| Grass has visible texture | Fine. Fine tufts, patches of lighter and darker green, blades standing up, at Far and at Near. Reads as grass, not a flat field. | `1-owner-spot-far-north`, `1-fountain-lawn-near`, `1-crop-owner-grass`, `1-crop-grass-and-earth-patches`, `1-lighthouse-foot-near` |
| No polka dots in the earth | Fine. The earth by the advert column and by the fountain is smooth brown with faint soft blotches and a scatter of small grey pebbles (stones, a few px). No round tan dots. | `1-crop-owner-earth`, `1-crop-fountain`, `1-lighthouse-east-grass-earth` |
| Paving-edge kerb is one line | Fine. One continuous kerb stone line, no loose white blocks, no gap, hairline joints; its lit and shadowed halves are one line. Seen along the owner's spot, the square's edge and the fountain. | `1-crop-owner-kerb`, `1-owner-spot-far-east-kerb`, `1-crop-fountain` |
| Rocks warm grey | Fine. No lilac or violet left in the rocks I saw (south edge, the cliffs above the square, the lighthouse). | `1-owner-spot-far-north`, `1-owner-spot-far-ne`, `1-lighthouse-foot-far` |
| Rocks out of the camera | Fine. At the south edge by the advert column, 4 places x 8 headings with the Near camera (32 views): the camera is never inside a rock and no rock fills the view. At the owner's own spot the Near camera stands where Far does (it is held out). Rock edges sometimes sit in the bottom corner of a frame, never more. | `1-camera-vs-rocks-sweep-A`, `-B` (tile numbers = sweep index), `1-owner-spot-near-nw` |

Places photographed: the owner's spot (-52.6, -17) and four more headings along the edge; the lighthouse's foot (-102.2,
93), its cliff and its east side; the fountain (see below).

### Things in item 1 that still look wrong

1. **The rocks still read as layered sheets, up close.** At the owner's spot the big rocks are warm grey and
   textured, but the faces are made of curved plates with different strata directions. A pale, almost flat plate
   (washed-out pattern) lies over or beside a dark, busy facet, with a sharp curved edge between them. It reads like two
   textures pasted over each other. Not stretched or blurry any more, so the owner's v238 complaint (stretched and
   blurry) is gone, but this "two textures" look is there at the nearest the camera is allowed. Pictures:
   `1-crop-owner-rock`, `1-crop-owner-rock-seams`, `1-crop-owner-near-rock`. At the lighthouse foot the rock lump by the
   grass has a dark rectangular slab that looks pasted on: `1-crop-lighthouse-grass-rock`.
2. **Polka dots in the lighthouse's flat rock.** The earth is clean, but the flat stone ground by the lighthouse and the
   hoist (the cliff top) is covered in round pale and dark ovals about 20-40 cm across, with light and dark specks. That
   is what the owner said about the earth. Picture: `1-crop-lighthouse-rockpatch-dots`, in context
   `1-lighthouse-foot-cliff-near`.
3. **Small bare-earth ovals inside the grass.** Smooth, soft-edged brown ovals, a few per lawn (fountain lawn,
   lighthouse). They are the earth patches that STONE-1512 puts through the grass; seen alone they look like holes or
   dots. Minor. `1-crop-grass-and-earth-patches`.

## 2. Walking past a sign, a notice board and a locked door; B reads (simulated pad)

Behaviour Normal (the new game's default). Left stick held up, Twinsen walking, A tapped once as he passed (the hop,
not a read), then standing in front of it and B tapped.

| Thing | Walking past | B | Dino-Fly's voice |
|---|---|---|---|
| Town signpost `w_sign_town` | Passed at 1.4 m, offered ("B Read") the whole way, **nothing opened** (0 dialog frames, state `play`) | Opens "Town Square · Citadel Island" | The game's own state: voice `dinofly`, `narr` on, heard line `n_dinofly` (file key `w_sign_town`) |
| Square notice board `cs_board` | Passed at 1.3 m, "B Read" shown, **nothing opened**. (An old man with a bag stands at the board; at one earlier pass his "B Talk" took the prompt, still nothing opened.) | Opens the NOTICES text | `dinofly`, `narr` on, `n_dinofly` (`cs_board_square_dry`) |
| Locked pink door (`pink`) | Passed at 1.2 m in front of the door, A tapped, **nothing opened** | Opens "SEWER WORKS, says the plate. Locked. A note: ..." | `dinofly`, `narr` on, `n_dinofly` (`w_door_pink`) |

After each box one more B tap returned to play. Pictures: `2-sign-walk-past`, `2-sign-B-reads`, `2-board-walk-past`,
`2-board-B-reads`, `2-locked-door-walk-past`, `2-locked-door-B-reads`. The prompt on the pad says B in all three.

- Honest limit: the voice is from the game's own state and sound log (voice id, `narr`, the line's file key; the audio
  context was `running`). The page was headless: **I did not hear it.**
- Oddity: at the locked door the prompt says "B Open" and the result is a "Locked" line (the picture
  `2-locked-door-walk-past`). Wording only.
- A dialogue box ("(The wind whispers in the rock. And something under the edge grinds.)") opened by itself the first
  time I placed Twinsen at the south edge by the advert column; I closed it with Enter. I placed him there by script,
  so I cannot say whether walking up to it does the same.

## 3. The ball and the jump (simulated pad, Athletic, the ball given by script)

The ball was given to Twinsen by script (`hasBall`), not taken from the cupboard. Behaviour Athletic. Real time.

| Check | Result | Pictures |
|---|---|---|
| Aim line only while aiming | Fine. Walking with the ball (stick held 2.6 s): no dots, no ring. Standing: none. **Y held** 1.8 s: 9 dots and the landing ring show; they are thin and faint but visible. Released: the ball flies, the dots and ring are gone at once, and stay off while it returns and rests. | `3-ball-walking-no-guide`, `3-ball-aiming-guide`, `3-crop-aim-guide`, `3-ball-thrown-no-guide` |
| Holding A is one jump | Fine. A held 3.2 s: **1** take-off, apex 1.14 m, lands, stands for the rest of the hold. A second run (strip) 1 take-off. Release and press again: a second jump (2 in total), so it still jumps. | `3-jump-A-held-strip` (6 frames over the hold: air, air, air, landed, landed, landed) |

Not checked here (the cloud's test did it in the dev arena): the aim line while locked on (R3) and a quick double tap.
No enemy stood near in chapter 1 of the Citadel and I did not use the arena, so those are not photographed.

## 4. Anything else that looks wrong on the RTX

- **Camera over a roof.** At the south edge, x -57 and -54, with the Near camera heading roughly north-west to west,
  the camera ends up right above the pharmacy house's roof: roof tiles fill the view and Twinsen is drawn as a blue
  see-through ghost (sweep tiles A 0, A 6, A 7, and B 6 = `1-camera-vs-rocks-sweep-A` and `-B`). Not a rock, and the ghost
  is the game's occlusion look, but those frames are poor. I did not compare against v238.
- With the camera behind a tree canopy (sweep tile B 11) the tree covers the lower frame and Twinsen is not ghosted.
  Harmless.
- Nothing else seen: no black or pink faces, no missing textures, no z-fighting, no shadow acne, no gap in the
  paving or the kerb in any of the frames I looked at; no page error or console error in any run. I looked at single
  frames only, **no frame-to-frame comparison**, so "no flicker" is not established (FLICKER-156's job).

## Not checked

- **The fountain on Principal Island.** Principal Island is chapters 17-18 and the order for this run allowed only the
  Citadel up to the end of chapter 2. I photographed the Citadel's own drinking fountain (-43.4, 37.4) at the paving's
  edge instead (`1-fountain-a`, `1-fountain-b`, `1-fountain-lawn-near`, `1-crop-fountain`). The grass, earth and kerb
  look fine there, but it is **not** the Principal Island fountain and Principal Island's own grass, earth and relief
  were not looked at.
- A **real** Xbox controller (simulated pad only, see above), and anything about its feel.
- The Dino-Fly's voice **heard** (only the game's own state).
- The aim line while locked on, the dev arena, and the ball taken from the cupboard.
- A before/after against `?stone1512=old`, `?rockdepth=old` and v238 on the RTX (not asked, not done).
- Other times of day and weather; other areas; Low and Balanced quality.
- Whether the rocks facets' look (item 1, point 1) is better or worse than v239 exactly: the served commit is later.
