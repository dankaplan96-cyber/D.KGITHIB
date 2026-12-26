# BLACKSQUARE-97: the black square's source, found and fixed (ORDER-97, P155/P234)

- **The report:** a new tester, 30.11: "a black square jumped on the screen now and then, about once a minute, for a
  frame".
- **What we knew:** ORDER-82/85 had found a NaN in the half-float scene target, spread by the bloom. The bloom's input
  is made finite (renderer.js), so the NaN shows as black, but its source was never found.
- **Branch** `local/order-97`, from `ccr-c1c2c4b9-dep6ed` at a9e4ad66. Run on the real GPUs (GTX 1050, Chrome; UHD 630,
  Edge), High, 1366 × 768.

## How it was found
- **A probe on the scene target, before the bloom.** The bloom's `render` is wrapped. Every 2nd frame the whole target
  is read (`readRenderTargetPixels`, halves: 11–17 ms a read on the GTX, ~40 on the UHD), and every half whose exponent
  is all ones (NaN or Inf) is counted.
- **The first finds keep:** the pixel, the raw halves, the place, and the objects a ray from the camera meets there.
- **The tool:** `lba3-bench/hw82/scan97.mjs` (`NANPROBE=1`, `HIDE=<name>`). It is ORDER-82's scan, extended. The camera
  turns slowly and fast both ways.

| Where (rain on) | GTX noon | GTX dusk | UHD noon | UHD dusk |
|---|---|---|---|---|
| Citadel's square | 0 | 0 | 0 | 0 |
| The lighthouse | 0 | 0 | 0 | 0 |
| Kesh (Desert Island) | 0 | 0 | 0 | 0 |
| **Ballastra** | 0 | **5 in 180 s** | 0 | **1 in 180 s** |

Each number is the count of frames with a non-finite value, out of 1,400–4,700 reads a run.

**Every find is the same:**
- one pixel, R, G and B NaN (0x7FFF);
- at the horizon, near the screen's top;
- at Ballastra at dusk;
- about once in 36 s on the GTX: the tester's "about once a minute, for a frame".

**Under it:** Ballastra's sea (`bl_sea`, transparent) at about 100 m, and behind it the sky mesh at about 890 m.

**Which one:**

| Run (GTX, Ballastra, dusk) | Reads | NaN frames |
|---|---|---|
| as it is | 3,552 | 5 |
| `?sky261=old` (the old sky) | 6,359 | **0** |
| the sea hidden (`bl_sea` off) | 5,775 | **6**, the pixel on the sky itself |

**The sky (SKY-261) writes it.**

## The cause (`src/engine/sky261.js`)
- **The low sun's glow along the horizon** takes `sa`: the dot of two unit vectors (the view's and the sun's bearings),
  mapped to 0..1. It is then raised to powers: `pow(sa, 3/4/14/16/20)` and `pow(1.0 - sa, 2.5)`.
- **The dot can come out a hair past ±1.** That leaves `sa` a hair under 0 or over 1, and the base of the power negative.
- **On D3D (ANGLE) `pow(x, y)` is `exp2(y · log2(x))`,** so a negative base gives NaN. This happens only at the sun's
  exact bearing or its opposite: one pixel, now and then, while the camera turns.
- **The glow only has weight at the low sun,** which is why it shows at dusk.

## The fix (no visible change)
- **`sa` is clamped to 0..1.** It is the same value everywhere else.
- **The light beams' `pow(1.0 - vX, 1.7)`** had the same kind of risk past the beam's tip. Its base is now
  `max(1.0 - vX, 0.0)`.

**After, the same run (GTX, Ballastra, dusk, 300 s): 7,409 reads, 0 NaN frames** (before: 5 in 180 s).

**Not done here:** a long run on the UHD after the fix. Its rate before was 1 in 180 s, so a short run there proves
little; the GTX run is the evidence. The scan itself is in the reply.

## What is left
- **The bloom's NaN guard stays** (renderer.js): a safety net.
- **Zeelich's street was not scanned:** the probe's region entry there did not finish within its timeout, in the batch.
  The other four places were scanned on both GPUs.

## ORDER-108: after (the fix merged; probe as above, 600 s each, sunset, rain pinned, High)
| Place | GTX 1050 (Chrome) | UHD 630 (Edge) |
|---|---|---|
| Ballastra's horizon at dusk | **0** NaN frames in 12,603 reads | **0** in 4,546 reads |
| Citadel's square at dusk (SKY-279's clouds) | **0** in 9,667 reads | **0** in 3,806 reads |
| Zeelich at dusk | not run (see below) | not run |

- **Near-black squares:** none flagged in any run. The darkest frames had 4–29 of 5,184 samples near black: the dusk sky's
  dark edges, not a square.
- **Zeelich:** the order's "with rain" does not exist there. Zeelich's weather is clear, mist, gusts or overcast, and
  forcing rain stops the probe ("no weather state rain on zeelich").
  - **The rerun:** with mist, `batch108z.sh` in `lba3-bench/hw82`.
  - **When:** it waits at the end of the queue, after the user's other tasks, by the user's order (2.12: measurements last).
