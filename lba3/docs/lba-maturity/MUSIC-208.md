# MUSIC-208: a "mysterious" pass on the music, behind a switch

A new tester said the music is "too bright, like Nintendo / Harvest Moon / Pokémon; Twinsen's music is positive but in a
mysterious way". The user agreed to a pass: minor or modal colour in some pieces, more space (fewer busy bouncy figures, a
bass that moves less, pads and held notes, softer attacks), still positive and adventurous. The user listens before
anything changes.

**Status: built, off by default.** `?music208=1` plays the variants. Without the switch, or with `?music208=old`, the game
plays exactly the files it played before. **Evidence: automated runtime only (SwiftShader) plus offline measurement.
Nobody has listened to the variants or to the clips.** They were written, rendered and measured in an environment with no
audio output.

**Sources:** our own music only. No melody, recording, MIDI, chord progression or arrangement from LBA1's or LBA2's
soundtracks was used, auditioned or imitated. "Mysterious adventure" was taken in general terms only: modal colour,
space, held harmony, soft attacks. Every note of the variants is in `tools/music/tracks/*_m.py`.

## Which pieces, and why these

The pieces a player hears most in the first hours (src/engine/music.js `MOODS`, `PLAYLISTS`; src/main.js `ROOM_MUSIC`):
the title (`main_theme`), Citadel's town and harbour (the `citadel` playlist: `village` ↔ `village_b`), the open island
(the `island` playlist: `island` ↔ `island_b`), Desert Island (`desert_isle` ↔ `island_b`) and Zeelich's street and isles
(`zeelich` ↔ `zeelich_b`). Each playlist's first piece has a variant. **Not changed:** the second pieces of the playlists
(`village_b`, `island_b`, `zeelich_b`), so outdoors the moodier piece still alternates with an unchanged brighter one;
and Home (`home`), the family's house, deliberately warm and heard mostly under dialogue. Either can be added the same way
if the user likes the direction.

## The switch

- `index.html` sets `window.LBA_MUSIC208 = /[?&]music208=1\b/.test(location.search)` and preloads the title's file
  (`main_theme_m.mp3` with the switch, `main_theme.mp3` without). The preload used to be a static `<link>`; it is now
  written by that script, the same request at the same point of the page.
- `src/engine/music.js` `MUSIC208`: with the switch, the manifest's entries of the five tracks are replaced by their
  variants' (`<track>_m`) as the manifest arrives, so every mood, playlist, prefetch and resume point works on the same
  names. Without it nothing is remapped and the `_m` entries are never played.
- **To make it the default:** in `index.html`, the `LBA_MUSIC208` line becomes `= !/[?&]music208=old\b/.test(location.search);`
  (the expression is in that line's comment). `?music208=old` then plays today's music.

## What changed, per piece

Each variant keeps the original's tempo, meter, intro and body bars, so its length, loop points, bar lines (the
playlists' phrase starts and bar-line crossfades) and file size are the original's exactly (checked: `samples`, `bars`,
`loopStartSample`, `loopEndSample`, `bodyStart`, `bodyEnd`, `bytes` equal). Each keeps its tunes **at the same bars**:
the **first statement of each tune note for note** (the tune strings are imported from the original score, so they
cannot drift), and some **repeats in long notes**: the tune's skeleton, its first note of each half-bar (or beat) held,
so the tune is still recognisable but the piece is not in busy eighths throughout. What changes is the harmony under the
tunes, the repeats and the arrangement.

| Piece | Where the main motif is | What changed |
|---|---|---|
| **Title** (`main_theme_m`) | Twinsen's theme at bars 5, 13, 37; its B strain at 21 | The D-major theme over B minor and G lydian (Bm9, Gadd9, F#m7, Gmaj7#11, Em9), each phrase still ending on D. Pan flute, marimba, kalimba, walking bass and kit go; flute, low clarinet, English horn and horn take the theme over a warm pad, slow strings, a soft choir and a harp in quarter notes (eighths in the second and last statements). The theme itself is unchanged in every statement (the title has the fewest repeats). The busy adventure episode (bars 29-36) becomes a slow passage: the hook stretched on the clarinet (its C# the lydian colour, then a C natural), the celesta answering. A soft bass drum and a shaker on the beat. |
| **Citadel Village** (`village_m`) | the town tune at bars 5, 13, 53, 69; the B strain with Twinsen's hook at 21 (hook bar 25), 29, 61; the E-minor strain at 37, 45 | The jig becomes a barcarolle: no oom-pah or off-beat accordion; a nylon guitar rocks in broken chords, the bass holds each bar, a bass drum and a shaker on the two big beats only. The town tune leans to E minor (Em7, Cmaj7, Bm7, Am7, Em9 under the same G-major notes) and comes home to G at each phrase end. The staccato xylophone, bouncing bassoon and wood block become a legato flute over the harp. The repeats of the town tune (bars 13 and 69) and of the B strain (bar 29) are in long notes; the guitar plays one note a beat (six in the original); one chord a bar throughout. The E-minor strain keeps its chords, on the English horn, then clarinet and violas. A bandoneon and a choir hold the chords in the tutti; the tin whistle's last statement goes to the pan flute. |
| **Island Exploration** (`island_m`) | the walking tune at bars 3, 11, 35; the A-minor strain at 19; Twinsen's theme at 27 | The tune over A minor (Am7, Fmaj7, Em7, Dm7, landing on Cadd9); the bridge ends on G7 into Am7 instead of home. The strum, bouncing bass, marimba and congas go: a fingerpicked nylon guitar and the harp move in eighths, the bass holds, a pad and a choir sustain, a bass drum and a shaker on the beat. Clarinet, flute and English horn lead; the flute's repeat (bar 11) is in long notes; Twinsen's theme is on a soft horn with the title variant's modal chords; a timpani roll instead of hits. The recorder, the island's colour, returns for the last statement. |
| **Desert Island** (`desert_isle_m`) | the desert tune at bars 3, 11, 35; the B-minor strain at 19; Twinsen's theme (flat seventh) at 27 | Heat haze instead of noon: a D and A drone (a sitar plucked once a bar, a held pad), a nylon guitar picking quarters instead of the strum, a fretless bass that holds, a low conga and a shaker (no kick, side stick, guiro or cowbell). The chords stay in D mixolydian but lean on its minor chords (Bm7, Am7, Em7), home to D at each phrase end. The harmonica plays softer; the flute's repeat (bar 11) is in long notes over the harp's whole tune an octave down; the fiddle's strain goes to a solo violin, the tin whistle's Twinsen theme to the pan flute, with a soft choir. |
| **Zeelich** (`zeelich_m`) | the cloud tune at bars 5, 13, 53; the koto's strain at 21, 29; the hook at 37, 45 | Already strange; this gives it room. The kit groove becomes a hand drum on the bar's first and last group; the kalimba plays its ostinato with rests and only where the tune is quiet; the bass holds instead of sliding; glass, a halo pad and a choir hold the chords. The cloud tune leans on F# minor (F#m9 in its third bar), Dadd9 replaces Dmaj7 under the koto's held D. The steel drum's statement of the hook goes to the vibraphone and a low flute. The vibraphone's repeat of the cloud tune (bar 13) and the violins under the last (bar 53) are in long notes. |

A scratch script (not committed) checked every score: no held note of a melodic part (any part but the pads, the
basses and the guitars' chords) sounds a minor second or minor ninth against another part's note for more than half a
beat. The first drafts had 8 to 21 such rubs per piece (mostly a major-seventh chord under its own root in the tune, and
lines doubled an octave down into the pads' register). What remains after the fixes: the harps' own arpeggios of
major-seventh and added-ninth chords (the same notes the pads hold), a harp or guitar note ringing half a beat into the
next chord, the town's passing B over C in its E-minor strain (as in the original), and in Zeelich the koto's and
violins' passing notes over the E and A chords, half a beat each.

## Measurements (offline)

**Loudness, peaks, loops** (`build.py`, then `check.py` on the decoded MP3s). Each variant is mastered to its original's
loudness target over its loop body: title −16.5, village −17.0, island −17.0, desert −17.5, Zeelich −17.0 LUFS. Decoded,
the variants measure within 0.3 LU of their originals over the loop (title −17.0 vs −16.9, village −17.5 vs −17.5,
island −17.5 vs −17.4, desert −17.9 vs −18.1, Zeelich −18.0 vs −17.7). True peak −2.8 to −5.5 dBTP, no limiting on any
(0.0 dB). The loop seam: the master's jump error is 1.6e-7 to 5.3e-5 (−85 dB or lower; the originals' range is 1e-13
to 1.2e-4). On the decoded MP3 the seam error is below the MP3's own coding error on every piece, and no click is
detected (click ratio 0.17 to 0.57, under 1). Spectrum (share of energy below 250 Hz): title 32 % (17 % before), town
36 % (26 %), island 37 % (17 %); the desert 11 % (17 %) and Zeelich 5 % (12 %) went the other way. The title, town and island
variants are darker and may sound muddy on big speakers; a listening point.

Two seam problems were found and fixed before shipping. The Desert variant's drone shared a synth with the other mid
parts and changed their voice order between the two passes (seam 1.3e-4); it renders on a stem of its own now (1.6e-7).
Zeelich's harp renders slightly differently on the two passes at the seam (bar 11), as in the original (1.2e-4 raw, in
both); the variant's quieter mix made it 6.1e-4, so the vibraphone plays there instead of the harp (5.4e-6).

**Musical numbers** (`tools/music/analyse.py`, over the loop body):

| Track | top-line moves/s | bass moves/bar | all notes/s | drum strokes/bar | chord changes/bar | pad % | tune % |
|---|---|---|---|---|---|---|---|
| main_theme → _m | 2.23 → 1.48 | 4.2 → 1.0 | 13.8 → 7.3 | 17.3 → 2.7 | 1.15 → 1.10 | 7 → 38 | 96 → 96 |
| village → _m | 3.52 → 2.77 | 4.0 → 1.9 | 19.2 → 9.7 | 9.8 → 2.5 | 0.93 → 0.97 | 2 → 27 | 78 → 75 |
| island → _m | 2.40 → 2.00 | 4.7 → 1.0 | 20.4 → 8.7 | 16.6 → 4.5 | 1.02 → 1.00 | 0 → 29 | 69 → 72 |
| desert_isle → _m | 2.01 → 1.83 | 4.7 → 1.9 | 17.6 → 9.1 | 18.6 → 6.8 | 0.93 → 1.00 | 9 → 12 | 94 → 95 |
| zeelich → _m | 3.02 → 2.55 | 4.7 → 2.2 | 16.5 → 10.5 | 14.5 → 3.0 | 1.02 → 0.98 | 8 → 30 | 87 → 87 |

What the numbers say: a tune still plays most of the time, and it moves a little less (9 to 34 % fewer top-line
changes a second: the title's busy middle episode and the long-note repeats). The accompaniment is much calmer: about
half the notes, a bass that changes once or twice a bar instead of four or five times, a pulse of 2.5 to 7 strokes a
bar instead of 10 to 19, and a quarter to a third of the time in held notes. **The chords still change about once a
bar**, as in the originals: the first statements keep their notes, and those notes set where a chord must change (the
two-chord bars that the tunes allowed were merged; a few held chords over two bars count as changes when their colour
changes, e.g. Am to Am7). So "slower harmonic rhythm" is met in the bass and the accompaniment, not in the chord count;
halving the chord rate would need the tunes themselves changed, which the brief's "keep the main motif" argued against. **Caution:** before MUSIC-LBA (17.11) the user called the
slower, drumless versions "boring" (docs/lba-maturity/MUSIC-LBA.md: 0 to 0.2 strokes a bar, tunes moving about once a
second). The variants keep the tunes' motion and a soft pulse; the title's variant is the sparsest (7.3 notes/s, against
10.3 in the old slow title). If it reads as boring again, the pulse and the harp's eighths are the places to add back.

**Build size:** five MP3s at the originals' 112 kb/s, each exactly its original's size: **+7.04 MB** (7,036,848 bytes;
the MIDI files add 0.41 MB to the repository, not to the game). The game files list (`tools/game-files.mjs`) and the
single-file offline build (`tools/offline-build.py`, base64) take every MP3 in `assets/music`, so they grow by the
same 7.04 MB (about 9.4 MB in the offline file) even while the switch is off. Memory at runtime: unchanged (the same
names, the same three decoded buffers at most).

## For the user to listen

Before/after clips, not in git: `/tmp/claude-0/-home-user-D-KGITHIB/ee8386c5-a577-5abe-b3f0-c10324e7c3bd/scratchpad/music208/`,
one MP3 per piece (`main_theme-`, `village-`, `island-`, `desert_isle-`, `zeelich-before-after.mp3`) and a `README.txt`.
Each is the original then the variant, the same bars (36 to 37 s each, from the shipped MP3s), 1 s of silence between.
Over those 36 s the title's and the town's variants are 1.0 and 1.3 LU louder than their originals (the variants are
matched over the whole loop, and their openings are fuller); the others are within 0.5 LU. A louder half tends to sound
better, so compare those two with that in mind. In the game: `index.html?music208=1`.

## Tests

Automated runtime only (headless Chromium, SwiftShader, `SERVE=1`), one suite at a time:
- `tests/title-music.mjs` takes `MUSIC208=1|old`. A to D (the title's track asked for first, decoded before the title,
  on at the first key, a slow track) run on the variant's file with the switch; a new E checks the switch: with it, the
  manifest's five entries are the `_m` files and `main_theme.mp3` is never asked for; without it or with `=old`, the
  five entries are the originals' and no `_m` file is asked for.
- Runs on 2df28dfd (before the variants were re-rendered with the long-note repeats; these suites check file names,
  requests and playback state, not the audio, and the file names and sizes did not change), one at a time, each once (the 1-minute load 8.6, 14.2 and 5.8 at their starts; the second ran
  above the agreed ~10): **no switch: VERDICT PASS (8/8)**; **`MUSIC208=1`: VERDICT PASS (8/8)** (`main_theme_m.mp3`
  asked for second, after the manifest, before the geometry; decoded before the title; full level 0.1 s after the
  key; the five entries remapped); **`MUSIC208=old`: VERDICT PASS (8/8)**. No console error in any.
  Observed: the manifest is now asked for a few ms before the title's MP3 (206 and 210 ms in the default run). The
  MP3's preload was a static `<link>` above the manifest's, so it probably came first before; that was not measured.
  Both are still the first two requests, long before the geometry (2.7 s).
- After the re-render (01c1ace5), `MUSIC208=1` once more (load 9.3): **VERDICT FAIL, 7/8**: D's second check found
  the music "heard" 1.3 s after the key but before the held file was let through (130.7 against 136.1 s). That is the
  test's own clock: it added the in-page time since the poll began to the moment *before* the key's press, while the
  file's release is timed after the press returns, and under load the press took seconds. The check now reads both on
  the wall clock (`heardWall`, the page's `Date.now()`, as `mp3At`). With that: **`MUSIC208=1` VERDICT PASS (8/8)**
  (load 9.0; released at 77.25 s, heard at 78.15 s) and **no switch VERDICT PASS (8/8)** (load 6.3; 93.48 / 94.67 s).
  `=old` was not run again after that change (it ran 8/8 on 2df28dfd).
- Module parse: import of src/engine/music.js in Node; `tools/music/lint.py` on every score (all ok).

Not tested: a playlist piece of the variants actually played in a place (tests/music.mjs and tests/music-places.mjs do
not take the switch; the remap is generic, and the E check reads the remapped manifest the player uses). Not listened to:
anything.
