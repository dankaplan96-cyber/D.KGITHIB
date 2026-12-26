# LOAD-613: the itch build downloads less before the title

**Automated runtime only (SwiftShader).** The download side was measured on a throttled connection against a local
server that sends files the way itch.io's CDN was seen to send other games' files. Nobody has tried it on a real phone
hotspot yet, and the itch CDN's own compressed sizes for this game are not known (INFERRED, below).

## The report
The user played v233 on itch over a phone hotspot: minutes on the MEA logo. SPLASH-613 (v234) shows "Downloading the
game… N s" while it waits. This task cuts what has to arrive before the title and before New Game / Continue plays,
without changing the game.

## How it was measured
- `node tools/itch-build.mjs out.zip`, unzipped, served by `tools/load613/itch-serve.mjs`, loaded by
  `tools/load613/measure.mjs`: Chromium + SwiftShader at 1280×720, without the webdriver flag (the logo, the loading
  screen and the music prefetch run as for a player), a fresh profile and an empty cache every run, one browser at a
  time. Every request's bytes on the wire (CDP `encodedDataLength`), start and end, until the title is ready
  (`#loading` hidden), then New Game (or Continue with a save) is clicked and recorded until play.
- Throttled runs: 4 Mbit/s down, 100 ms latency (CDP `Network.emulateNetworkConditions`).
- **Downloads in** (`tBuild`): when the loading screen first says "Building Citadel…": every download the start
  waits for has arrived (plus the logo's own 1.2 s pause). This is the network part of the wait and is stable between
  runs (±0.1 s).
- **Time to title** in these runs is mostly the world being built on SwiftShader (45–70 s of CPU after the downloads,
  on a machine shared with other jobs: load average ~4 on 4 cores). It is reported, but it measures SwiftShader, not
  this change.
- MB below are 2^20 bytes on the wire. Machine-readable results: `LOAD-613-results.json` (per run, per file group).

### What itch sends (INFERRED)
Probed 9.12.2026 on other games' HTML5 uploads (`html-classic.itch.zone`, Cloudflare): `.js`, `.json`, `.html`, Godot's
`.wasm` (application/wasm) and `.pck` (application/octet-stream) all came with `Content-Encoding: gzip`; Unity's
pre-compressed `.unityweb` came as stored. So itch already gzips the game's code, its JSON models and (very likely) the
bake, and pre-compressing files ourselves with a `Content-Encoding` header would have gained nothing. The local server
does the same (gzip for everything but mp3/ogg/jpg/png/woff2, Node's zlib level 6; the CDN's level is not known).
Files are cached for about a month, but every upload has a new `/html/<id>/` path, so **every update is a first load**:
the bytes below are what each player downloads again after each release.

## Before (v234, 41853f98f), New Game, 4 Mbit/s

| What | Before the title | Until play | Requests | Needed when |
|---|---:|---:|---:|---|
| Geometry bake `assets/bake.bin` (9.9 MB raw) | 6.93 | | 1 | the start waits for it |
| Character models `assets/poly/*.json` (73.9 MB raw) | 5.89 | | 99 | the start waits for them |
| Dubbed voices: the well's film and first pack | 4.23 | | 3 | the opening (prefetched while the title builds) |
| Code `src/main.js` (13.4 MB raw) | 4.11 | | 1 | the start waits for it |
| Expressive voice banks `assets/voice2` | 0.11 | 3.96 | 30 | play |
| Other music (home, the opening) | | 3.08 | 2 | play |
| Title music + music manifest | 1.37 | | 2 | the title (not waited for; P156) |
| Loading pictures `ui-load109-1…5.jpg` | 1.18 | | 5 | the loading screen only |
| Dubbed voices: manifest | 0.81 | | 1 | play (prefetched) |
| three.js `vendor/` | 0.19 | | 12 | the start waits for it |
| Page, style, fonts css, place layouts, build stamp | 0.08 | | 13 | the start waits for them |
| **Total** | **24.90** | **31.93** | 167 | |

What the start actually waits for: **17.20 MB** (code, bake, models, three.js, the small files). Arrived before
"Building": 19.64 MB (that plus the title music and the five pictures, which competed for the same connection).

## What was cut

| # | Change | Kind | Switch | On the wire |
|---|---|---|---|---|
| 1 | The itch bundle without comments between code, without the Hebrew text, without the voice audition view | build (itch only) | none (the dev, desktop and artifact builds are unchanged) | code 4.11 → 3.24 MB (13.44 → 10.78 MB raw) |
| 2 | The bake also shipped reordered as `assets/bake.pack`, tried first | runtime + build | `?load613=old` | bake 6.93 → 4.30 MB |
| 3 | three.js and the bake asked for as the page is read | runtime | `?load613=old` | none (no idle connection while the code parses) |
| 4 | Loading pictures 2–5 asked for once the start's downloads are in | runtime | `?load613=old` | 0.95 MB out of the start's way |

1. **Leaner bundle** (`tools/lean-bundle.mjs`, used by `tools/bundle-artifact.mjs --itch`, which only
   `tools/itch-build.mjs` passes).
   - Comments and indentation are dropped only *between* code, never inside a function, method, class, template or
     string. The bake's fingerprints hash model functions' source text (`engine/sculpt.js fingerprint`), and
     `water260.js` reads an `onBeforeCompile`'s text: every function and class keeps its text byte for byte.
   - Each module is checked after the cut: the same syntax tree (positions aside) and the same function and class
     texts, or it is kept as written. All 495 modules passed. The two whole bundles (this commit, with and without
     `--itch`) were also compared: of 21,800 function and class texts, the only 18 not found in the lean bundle are
     the left-out voice audition view's, once the `$N` suffixes Rollup gives clashing names are set aside (`unsuffix`
     strips them before fingerprinting).
   - Hebrew: `he-text.js`, `text/he/i18n.js` (an empty `HE_I18N`) and `text/he/ride106.js` become empty modules. The
     itch build is English only (`window.LBA_EN_ONLY`), and every Hebrew lookup sits behind `lang === 'he'`. What is
     left, 237 Hebrew characters, is the bidi regexes, the language button's label and one English file's inline
     Hebrew (`text/dinofly206.js`).
   - `engine/voicelab.js` (developer view, `?voicelab`) is replaced by a stub that warns.
   - Not done: minifying. A minifier would rewrite function bodies and break every bake fingerprint, so the world
     would be sculpted again at every start. None is installed in `tools/node_modules` either.
2. **Bake pack** (`src/engine/bakepack.js`).
   - Per entry, positions are stored as differences along each axis and indices as differences from the previous one,
     each split into low and high bytes. Normals, colours and skin weights are left as they are. The gzipped size
     drops by about 40 % (Node zlib: 7.26 → 4.50 MB).
   - `unpackBake` returns bake.bin's bytes exactly. `tools/itch-build.mjs` checks the round trip and stops the build
     if it fails.
   - The itch page sets `window.LBA_BAKE_PACK = 'assets/bake.pack'`. `loadBake` unpacks it (in about 70 ms in Node);
     a missing or damaged pack falls back to `bake.bin`, then `bake.wasm`, as before.
   - Checked on the source modules at the title: `bake.bin` and `bake.pack` both give 67 hits and 23 misses, the same
     23 keys.
   - `bake.bin` stays in the package for `?load613=old` and as the fallback.
3. **Early requests** (index.html, before the stylesheet). `modulepreload` for `three.module.min.js` and
   `three.core.min.js`, and `preload` (as fetch, the same request `loadBake` makes, which takes it over) for the bake
   (the pack on itch). They used to start only after the 13 MB code had arrived and been parsed. Skipped with
   `?nobake`. That `loadBake`'s fetch takes the preloaded response over (one request, no second download) is seen in
   Chromium only; Firefox and Safari: NOT VERIFIED (at worst the bake would be downloaded twice there).
4. **Loading pictures.** An inline script after `#load-art` points slides 2–5 at picture 1. `main.js slides613`, once
   the start's downloads are in, loads each real picture and swaps it in once it has loaded *and* its slide is faded
   out, so a slide never goes blank and never changes while it is on screen. At 4 Mbit/s: slides 3–5 swapped at
   35.6 s at opacity 0.002, slide 2 waited until it had faded (39.0 s); all five had their own picture by the title;
   no errors. On a fast connection the swap happens before slide 2's first turn (about 6.6 s), so nothing changes on
   screen. On a slow one the slideshow repeats picture 1 while the game downloads: that is the tradeoff. The title
   music was left first in line: a late title theme on itch was a user report (P156).

## After (this build)

| Run | Before (downloads in) | After (downloads in) | Waited-for bytes | In before "Building" |
|---|---:|---:|---:|---:|
| New Game, 4 Mbit/s, run 1 | 43.7 s | 34.2 s | 17.20 → 13.70 MB | 19.64 → 15.20 MB |
| New Game, 4 Mbit/s, run 2 | 43.6 s | 34.1 s | | |
| Continue (Zeelich save), 4 Mbit/s | 43.8 s | 34.0 s | 17.36 → 13.86 MB | 19.64 → 15.20 MB |
| `?load613=old` on the new build (the bundle cut alone) | | 42.2 s | 17.20 → 16.33 MB | 18.77 MB |

- Downloads in: **−9.5 s (−22 %) at 4 Mbit/s.** The waited-for bytes are **−3.5 MB (−20 %)**. The bundle cut alone
  accounts for −1.5 to −1.9 s (the new build under `?load613=old`: 41.8 / 41.9 / 42.2 s in three runs), the bake pack
  and the early requests for the rest.
- Everything requested before the title (voice prefetch included, which the longer SwiftShader build lets run): New
  Game 24.90 → 22.83 / 21.40 MB; to play 31.93 → 28.36 / 28.43 MB.
- Time to title at 4 Mbit/s: before 113.3 / 85.1 s, after 88.9 / 90.1 s. This is dominated by SwiftShader's build on a
  shared machine and is **not** a measurement of this change.
- Continue from other chapters, no throttle, no errors, play reached (Zeelich: `tests/fixtures/campaign/base-05`, in
  `zeelich`; Ballastra: a chapter-11 save made by tests/exp-balances.mjs's own steps, in `bl_arches`, its cast loaded
  on demand): to play, Zeelich 35.82 → 33.07 MB, Ballastra 40.12 → 37.53 MB.
- Package: 278.0 → 281.4 MB zipped; 446.5 → 453.5 MB unpacked (475.5 million bytes): under itch's 500 MB limit,
  whichever unit itch uses (24 million bytes to spare at worst). bake.pack adds 9.9 MB unpacked.

## Not cut, and why
- **Character models: 5.89 MB on the wire, 99 requests, all before the title.** They are the largest thing left.
  Deferring the ones the start's areas do not use would need a gate before every area build, story spawn and travel:
  a model that is missing falls back to the sculpt silently (a different look, which no test would report), and
  `preloadCharacters` runs its look, AO, hood, neck and hands steps only on models present at start. The on-demand
  path used for the Ballastra cast (`loadPolys` / `readyCast`) is the precedent for doing this later, area by area,
  with its own task and pictures.
- **Title music (1.37 MB)** stays first: P156 (title music late on itch) was a user report.
- **Voice prefetch on the title.** With a save, the title fetches the start packs of the new game's chapter and of
  the saved chapter (8.05 MB with the Zeelich save). It starts after the start's downloads and so does not delay the
  title, but a Continue player downloads the well's 4 MB for nothing. Left as VOICE-PACKS designed it. A candidate
  follow-up: the saved chapter's packs first, the new game's after a click on New Game.
- **Comments inside functions and class bodies.** Class bodies would save another 0.14 MB on the wire (measured);
  comments inside functions were not measured. Both would change function or class texts, which the bake's
  fingerprints hash.
- **Not about bytes:** at the title the bake misses 23 keys (bunny and quetch hands and shoes, the p68 islanders,
  rocks 31–33). These are sculpted at every start. A fresh `node tools/bake.mjs` would remove that CPU, but it is a
  separate task (it touches the art pipeline).
- Not tested: a real phone hotspot, itch's real CDN with this game (the probe was other games' files), and
  real hardware. The desktop build gets changes 3 and 4 (the switch works there too), but not the pack.

## Checks
- `node tests/module-parse.mjs`: PASS (589 modules). `node tests/dialogue-check.mjs`: PASS (no text file was touched).
- `SERVE=1 node tests/shipfiles.mjs` (673 files, bakepack.js among them), `boot-fail.mjs`, `en-only.mjs`: PASS.
- `SERVE=1 node tests/title-music.mjs`: FAIL on one check of D (with the track's file held back and a tap before it
  came, the music was heard 8.5 s after the bytes arrived; the check allows 5 s). The v234 code (index.html, main.js
  and sculpt.js checked out from 41853f98f; the bake then asked for at 1.5 s, after the code) fails the same check
  the same way (8.3 s), on a machine at load average 2–6. So it was failing before this change; it is not passing.
  Everything else in the suite passes, including "the title track and the manifest are the first music asked for,
  before the baked geometry and the cast's models" (the bake's early request now comes 4 ms after them).
- The rebuilt itch package, served as above: the title, New Game into the opening film, and Continue from a Zeelich
  and a Ballastra save, all with no page or console errors. `?load613=old` loads `bake.bin`, all five pictures at
  once and no preloads, as before.

## Benchmark (repeat)
```
cd lba3 && node tools/itch-build.mjs /tmp/itch.zip && rm -rf /tmp/itch && unzip -q /tmp/itch.zip -d /tmp/itch
node tools/load613/itch-serve.mjs /tmp/itch 8703 &
node tools/load613/measure.mjs http://127.0.0.1:8703/ /tmp/new.json --throttle=4 --latency=100 --after=3
node tools/load613/measure.mjs "http://127.0.0.1:8703/?load613=old" /tmp/old.json --throttle=4 --latency=100 --after=3
node tools/load613/measure.mjs http://127.0.0.1:8703/ /tmp/cont.json --save=tests/fixtures/campaign/base-05.save.json
```
Compare `tBuild` (downloads in) and the bytes per file group. Run one browser at a time and repeat each run.
