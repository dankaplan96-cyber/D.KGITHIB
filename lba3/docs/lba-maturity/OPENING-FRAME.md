# OPENING-FRAME: the rebuilt film framed by Arthur's notebook (the user's decision, 29.11)

The user liked the notebook cut's opening and wants it back as a **frame** around the new film (OPENING-188):
- **Open:** Arthur opens the notebook: a few short pages of the past.
- **Middle:** the new film's scenes.
- **Close:** at the very end, at home, Arthur closes the notebook just before control is handed to the player.

**Status: built, behind `?opening=frame`** (or `localStorage lba3_opening = 'frame'`). **The default is unchanged**: the
rebuilt film (`188`). The frame becomes the default only after the user approves it. `?opening=old` (the notebook cut) and
`?opening=classic` are unchanged. **Evidence: automated runtime only (SwiftShader).** Nobody watched it at speed on a real
GPU and nobody listened to it; the sound times given here are the times the scene asks for each sound.

## What plays (121.4 s: 15.0 s longer than the rebuilt film's 106.4 s)

Real-time, in-engine, one clock (src/game/story/opening.js, the `frame` cut of `cutClock`; the table `OPF_SEG`). The rebuilt
film plays whole and unchanged, **F0 = 12.0 s later**; after its title the **close (3.0 s)** goes in, then its last two shots.

| # | Scene s | Shot | Action | Sound / line | Out |
|---|---|---|---|---|---|
| N1 | 0.0–1.3 | straight down on the table: the notebook, shut | the picture comes up; the cover lifts by itself and goes over to the left (0.3–1.3), the camera easing from the shut book to the whole spread | room tone; paper; the cover down (put); the cue enters (0.5): the notebook's harp | — |
| N2 | 1.3–8.25 | the first spread: FunFrock's teleporter stamp, his fortress and clones; Twinsun's two suns, Twinsen with the ball | the dashes run from the stamp to the clones (1.3–3.3), on to Twinsen (4.8–7.1); a slow push in | **Arthur** `op_nb_1` 0.4 "Dad's notebook. FunFrock ruled Twinsun with clones and teleporters." · `op_nb_2` 4.7 "My dad, Twinsen, stood up to him and set Twinsun free." (the flute's Adventure head with it) | — |
| N3 | 8.25–12.0 | the second spread: the storm and the Dino-Fly; Zeelich, an Esmer shuttle, the children home | the page turns by itself (8.25–9.1, its corner first) | paper ×2; **Arthur** `op_nb_4` 8.75 "He rescued Twinsun's children from Zeelich." (the oboe) | slow dip 11.35–11.95; the book put away |
| 1–6 | 12.0–112.6 | **the rebuilt film, every shot as in OPENING-188.md, +12.0 s** | cold open 12.0–26.0 (out of the notebook's black), dawn 26.0–38.0 (caption 27.7–33.1), the Project 38.0–52.9, the drill and the vein 52.9–60.0, the family 60.0–103.0, the rise and THE AWAKENING 103.0–112.6 (title 108.2–112.3) | its 13 dubbed lines, unchanged, each 12.0 s later | the title's dip |
| C | 113.0–116.05 | inside again, straight down on the notebook, open where the open left it | the picture up (113.04); the last page turns by itself to the island as it is now (113.35–114.2); the cover shuts over it (114.75–115.7), the camera easing back over the shut book | paper ×3; the cover down; **Arthur** `op_nb_end` 113.55 "Dad's going to need a new notebook." (new, not dubbed yet); the notebook's clarinet comes back (from 112.6) | cut |
| 7 | 116.05–121.4 | inside: the ball, the handoff (the rebuilt film's 101.05–106.4) | Twinsen turns to the cupboard; the camera eases into the game's | room tone | control |

The old clock (the classic film's, on which the kept beats are written) runs as in the rebuilt film, 12 s later; during the
close it holds at 81.65 s (the room is entered at 81.6, as in the rebuilt film's first frame inside), so nothing of the
family moves on while the book shuts. The whole film's `PRE` (how long the family's hands are already at their work) is 12 s
longer, so Zoé's and Arthur's grips cover the notebook too.

**Who opens and shuts it:** Arthur is heard, not seen. The book is shot straight down, and the cover and pages go over by
themselves, as the notebook cut's pages do (P122, the user 24.11: "make the notebook film without the hands"). That is a
decision for the user: a shot of Arthur at the book would need new staging and hand contacts on the cover.

**Where:** on the family table, a quarter turn from the notebook cut's book, read from the west chair, at the table's west
end (house-local −1.05, 0.35). The notebook cut's own spot lies under the screwdriver Twinsen lays down later (old 67.15 s),
so at the close its shaft lay across the page (seen in a probe), and the first spot tried lay under the fruit bowl. While the
book is read, Twinsen waits by the cupboard (in the rebuilt film he stood at the lamp, beside the book: his shoulder and the
screwdriver filled a third of the frame), and is back at the lamp under the black, at 12.0 s. The book is in the scene only
for its two passages: hidden under the black at 11.95 s, shown under the title's dip at 113.0 s, hidden on the cut to the
ball at 116.05 s (it is the film's: `finish()` removes it, played or skipped).

**The cover:** the book's left half (its board, its pages' edge, the first page, its dashes) is on a hinge along the spine,
11.8 mm over the table; shut, it lies turned over onto the right half, leather up. At the close the two turned leaves go onto
the hinge too, so the whole left half shuts as one. Nothing new is drawn: the book, its pages and their art are the notebook
cut's (`drawNotebook`), our own canvases.

## Lines

Three of the notebook cut's four dubbed lines are reused as they are (`op_nb_1`, `op_nb_2`, `op_nb_4`; the Dino-Fly's
`op_nb_3` is left out to keep the frame short; its page is still seen). **One new line**, to be dubbed (Arthur's voice):

| Key | English | Hebrew (src/game/text/he/opening.js) | Where |
|---|---|---|---|
| `op_nb_end` | Dad's going to need a new notebook. | אבא יצטרך מחברת חדשה. | the close, 113.55 s, 2.15 s on screen (`tools/voices/dub.mjs list --ch well` lists it under arthur) |

Until it is dubbed it is heard in Arthur's babble voice in the game, and it is silent in the film capture (its subtitle is
drawn).

**The brief's four subjects:** Twinsen and FunFrock: `op_nb_1`, `op_nb_2` and the first spread. The twelve years: the
rebuilt film's own caption over the dawn ("Twelve years after Twinsen's last adventure", 27.7 s), and the island's page as it
is now, at the close. **The Emerald Moon: not named.** No dubbed line or drawn page names it; the second spread's line and
page are Zeelich's. If the user wants it named, a changed line for `op_nb_4` (it would need dubbing, about 3.5 s, and 0.7 s
more in the open), for instance: "Then the Emerald Moon, and Zeelich. He brought Twinsun's children home."

## Music

A new cue, `opening_frame` (tools/music/tracks/opening_frame.py; 122.9 s with its tail, −19.0 LUFS, −1.5 dBTP): six bars of
the notebook cut's opening (opening_nb.py A, bars 1–6, at 2.0 s a bar: the harp as the cover opens, the flute's Adventure
head on "My dad, Twinsen", Dm7 as the page turns to the storm, the oboe for the children, its B♭ leading into the cold
open's D), then **opening188.py bar for bar**, six bars later, with one addition: over its tail (its bars 46–47, scene
112.6 s on) the notebook's clarinet with the Home motif, as the book shuts. The rebuilt cue's 48 bars land 12.0 s later
exactly (checked from the manifest: `bars[6 + k] − bars[6] = opening188.bars[k]` for every k, to 4e-15 s; bar 7 at 12.5 s),
so its hits (the crack, the title) are where they were. Rendered with the existing tool (render.py, the MuseScore General
soundfont); not listened to.

## Performance

No new file asset but the cue (1.7 MB mp3): the book and its art are the notebook cut's canvases, the hinge a group. Prepare
compiles the house (the notebook) with the cave, the outdoors and the film's props visible, as the rebuilt film's does; at
12.0 s, under the black, the scene enters the well, compiles again for the cave's lights and draws one frame unseen from the
cold open's first camera; the picture comes up 0.1 s later. A scratch program log (every frame drawn from 11 to 13.5 s and
from 112.5 to 118 s, one in ten otherwise, and every frame under a dip) found no program or texture made on screen but one
program at 118.03 s, in the handoff: the rebuilt film's own one at its 103.0 s, made there too (OPENING-188: cause not
identified). Not measured: frame times on real hardware.

## Tests

The suite `tests/opening.mjs` takes `OPENING=frame` (`?opening=frame`; item 14 in its header). With it, the rebuilt film's
own checks (item 13) run on its clock (every time in them `clock.f0` later; the handoff's program from 103 + F0 + close), and
the frame's own: Arthur's three lines first, in his voice, his last line the film's last; the cover shut, open, shut again;
the book never seen outside its two passages; nothing of Twinsen in the book's shots, and each page turning by itself with its
two paper sounds (P122's checks, over the open and the close); the whole film at most 15 s longer. Skip points for the frame:
0.9 (the cover opening), 8.6 (the page turning), 11.6 (the notebook's dip), 12.05 (just after the cold open comes up), 32,
50.5, 72, 109 (the title), 113.7 (the last page turning), 115.2 (the cover shutting), 117.5 (the ball, after the close).
With the default cut nothing in it changes (F0 = 0, the close 0).

Runs, each once, SwiftShader, 960×540, `SERVE=1 GOTO_MS=900000 BOOT_MS=900000`, the 1-minute load under 9 at each start:
- **`OPENING=frame`, on 2a4698a3: 55 PASS, 1 FAIL.** The failure was the new check's own indexing, not the film: the film's
  list of lines has the notebook's lines first, so the check read Zoé's last line as Arthur's last voice. The run's own data
  shows `op_nb_end` on screen last ("Arthur Dad's going to need a new notebook.") and voiced (`n_arthur`, 8 syllables; his
  mouth moving on 30 frames). Fixed in 928ccd5d (the line found by its words); **the suite was not run again** (the user's
  rule: one suite, once, unless a result is in doubt). Every other check passed: the playback (cast, no pops, no walking
  through solids or people, Zoé's hand on the tap and in the stream, feet, the title never with a subtitle, the subtitles in
  order, every line voiced, every mouth, no talk loop, the dawn never stops: least 3.34 m/s), the cold open (in the well,
  wordless, black at its 13.0 s, one caption), the ship, **no program or texture made on screen but the handoff's one at
  118.03 s**, the title on the cue's hit (108.233 s for 108.2), the cover (shut −π at 0.2 s, open 0 at 1.4 and 114.65, shut
  −π at 115.8), the book seen nowhere else, no hands (72 frames checked over the book), the pages (14 frames corner first,
  no bad frame, paper at 0.3, 8.267, 9.033, 113.367, 114.133, 114.767), 121.4 s, the footsteps, all the NO-AIR contacts, the
  end state; **every skip point ends in the same state as playing through**; a short press does not skip; pause, resume, focus
  loss; Continue after the opening (no replay); a second new game (nothing doubled); the first objective (the tap, the door
  without the ball, the cupboard, out).
- **The default (`188`), on 928ccd5d: VERDICT PASS** (51 PASS), every check, as before: the title at 96.233 s, the handoff's program at
  103.03 s, the ten skip points.
- **The notebook cut (`?opening=old`)**, whose code was re-indented into its own branch here: `OPENING=old SKIPS=19`
  (one boot, played to 19 s, past the notebook and its cut to the island, then skipped) on cc21945d: VERDICT PASS, no console
  error. Its full playback was not run.
- `node tools/voices/dub.mjs list --ch well`: one line to render, `op_nb_end` (35 characters); the notebook's four keep their
  slots but for `op_nb_4`'s room (102.8 s for 4.15: its voice ends at 2.55 s, so a re-render would be the same). The three
  reused lines go through `nbF`, which the scan does not read. **`op_nb_end`'s voice must end by the cut to the ball: about
  2.4 s at most**; the tool lists its room as 3.65 s (a film's last line gets its time + 1.5 s), which overstates it.
- `node tests/module-parse.mjs` PASS (456 files); `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs` PASS
  (7084 of 7084 keys in Hebrew).
- A scratch probe (not a suite) before the suite: it found the two placement faults above (Twinsen's shoulder in the frame;
  the screwdriver over the page at the close) and the fruit bowl, fixed before the suite ran.

## Evidence (automated runtime only, SwiftShader)

- `captures/opening-frame/film.mp4` (not kept in git: 18 MB; rebuilt with tools/opening-film.mjs + .py): the whole framed film, 121.4 s, 1280×720 (the drawing buffer 1280×720), 30 fps, H.264
  + AAC, 18.1 MB, labelled "automated runtime only (SwiftShader)" in its corner. Made as OPENING-188 made its film, with the
  tools now in the repo: `tools/opening-film.mjs` steps a new game's scene at 1/30 s in headless Chromium, draws every frame
  with the game's own render and paints the page's overlays (subtitle, caption, title, the dips) over it from the page's
  state, so their type is close to, not exactly, the game's; resumable by frame range (five runs here, frames 0–59, 60–959,
  960–1859, 1860–2759, 2760–3641, on 928ccd5d, whose film code is 2a4698a3's; the batch hit the background job's
  2-hour limit in the last range, which was run again whole). `tools/opening-film.py` lays the cue (from 0.5 s) and the
  17 dubbed lines (at their subtitles' times, the music ducked under them as the game ducks it) on the frames. **Not in it:**
  the game's synthesized sound effects and room tones (made in the page's audio graph), the skip prompt, and `op_nb_end`'s
  voice (not dubbed: its subtitle is drawn, the line is silent). Levels measured (about −21 dB mean in the open, −25 in the
  close), not listened to.
- `captures/opening-frame/sheet.png`: six stills from those frames: the cover opening (0.8 s), the first spread (3.0), the
  second (10.0), the dawn of the rebuilt film (28.5), its title (108.8), the cover shutting at the close (115.3).

## Not done / not verified

- Nobody has watched it at speed on a real GPU or listened to it; the capture is stepped at 1/30 s.
- Arthur is heard, not seen, opening and shutting the book (see above).
- The Emerald Moon is not named (see Lines).
- The book is hidden on the cut from the close to the ball; the table is in the corner of that wide shot, without it.
- `op_nb_end` is not dubbed.
- The rebuilt film's own open items stand as OPENING-188.md lists them (its middle is unchanged here).
- The Emerald Moon line, if wanted, adds about 0.7 s to the open: past the 15 s cap unless something else is trimmed.
- The cue `opening_frame.mp3` (1.7 MB) ships in every build (the build takes every mp3 in assets/music), even while the frame
  is not the default.
- Before: the rebuilt film's own capture, captures/opening-188/film.mp4 (960×540), is the "before" of the middle.
- The frame is not the default: making it so is the user's call (`openingCut` in opening.js: the fall-through `'188'`).
