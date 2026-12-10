# TRAILER-1: the game's new trailer, first cut (the user's request of 2.12)

**What the user asked for (2.12):** a new, up-to-date trailer, "with the new textures, the dubbing, the new skies and the
water: show people how much has changed". It was to come after the cloud's tasks.

**The cut:** `captures/trailer/trailer-1-small.webm`, 86 s, 1280 × 720, VP9 and Opus, 18 MB. The full-quality copy (55 MB) is
on the desktop machine.

**The build:** `ccr-c1c2c4b9-dep6ed` at d5deba5c1 (with 106, 110 and 115 merged), on the GTX 1050 in Chrome, at High.

## What is in it
Citadel only, chapter 1. The user's rule is that pictures past chapter 2 stay on the machine, so Zeelich, the Desert, the
strider and the Dino-Fly's flight are not in it.

| Time | Shot |
|---|---|
| 0–8 s | Over the sea onto the harbour and the town, golden light; the title |
| 8–15 s | The square from above ("Citadel, twelve years later") |
| 15–22 s | Twinsen's house and garden, morning ("Home") |
| 22–36 s | Gilbert and Mira by the well, voiced, with subtitles ("Every line voiced") |
| 36–43 s | A low pass over the harbour's water ("New water") |
| 43–50 s | The lighthouse at sunset ("New skies") |
| 50–57 s | Rain in the street by the square ("Weather") |
| 57–66 s | Down the well, the crystals ("The well, and what sleeps below") |
| 66–72 s | Twinsen down the lane, the play camera |
| 72–86 s | The island from the sea at sunset; the closing card |

**The sound:** recorded from the game's own output (music, effects, voices). Decoded in Chrome, it is there all the way:
−32 to −25 dB, and −17 dB in the voiced talk.

## How it is made (`tools/trailer/`)
- **`trailer.mjs`:** starts a new game in Chrome (the GPU, autoplay allowed) and runs the shots by name. Usage:
  `node tools/trailer/trailer.mjs <lba3 root> <out dir> [shot,shot…]`.
- **`rec.js`** (in the page): draws the game's WebGL canvas onto a 2D canvas each frame, with the titles, the captions and
  the subtitles (read from `#dialog`). It records that canvas with the game's audio (`game.audio.out` → a
  MediaStreamDestination) through MediaRecorder, then saves the file by a download.
- **`cam.js`:** moves the game's camera in cine mode (`CAM.move`, `CAM.orbit`, `CAM.free`).
- **`vol.mjs`:** the sound level per 5 s.
- **Making the file usable:**
  - MediaRecorder's file needs `ffmpeg -c copy` for its duration.
  - The small copy: `-r 30 -pix_fmt yuv420p -c:v libvpx-vp9 -crf 38 -b:v 0 -c:a copy` (Playwright's ffmpeg).

## The user's notes (3.12), for the next cut
- **The name:** not "LBA3", which reads too formal; "LBA: The Awakening" (the user wrote "lba the awakenings"). The title
  cards of this cut still say LBA3.
- **The characters:** other characters should reach about 85% of Twinsen's and Zoé's finish.
