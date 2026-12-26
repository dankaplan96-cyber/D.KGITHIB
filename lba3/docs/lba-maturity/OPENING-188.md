# OPENING-188: the opening film rebuilt (the user approved the script 28.11; not urgent: start when a worker slot is free)

Pilot tester (P188): the first cutscene should be special: more complex, cinematic, interesting, memorable.
The user picked "rebuild with a cold open" and approved this script (28.11). Real-time, in-engine (story/opening.js on
engine/cinematic.js), ~100 s; keep the already-dubbed family lines (op_*) wherever possible; at most 2–3 new lines.

1. **Cold open, something is waking (0–14 s):** darkness and dripping water deep under Citadel; a dark crystal vein,
   a pulse of light running along it like a heartbeat; three crystals flicker, small crystal mites scatter into the
   cracks; one crystal cracks with an orange glow, a deep boom, black. No words; nothing explained (an open question).
2. **Dawn over Twinsun (14–26 s):** the two suns rise over the sea; the camera rushes low over the waves toward
   Citadel; the theme enters. Captions op_cap_place, op_cap_time.
3. **The Sunbridge Project arrives (26–42 s):** a large Project ship docks; a banner "THE SUNBRIDGE PROJECT – Warmth
   and water for every home"; heat posts glow along the quay; Esmers and Twinsunians unload together; the existing
   exchange op_res_1, op_wk_1, op_res_2, op_wk_2. (The Project introduced by showing: P181b.)
4. **The drill (42–48 s):** the derrick in the fortress, the hum going down; a match cut to the glowing vein of shot 1.
5. **The family (48–90 s):** the existing scene tightened (Arthur's boat, Zoé and the tap, the joke, the house hums,
   the warm water), better camera moves and light.
6. **The title (90–100 s):** Zoé goes out; the camera rises over the house to the whole island; the ground shivers;
   THE AWAKENING with a musical hit.

Needs: a new music cue for the new length (tools/music/tracks/opening.py); the opening's tests updated; before/after
frames for the user; the dubbed lines kept (DUB-170 manifest). Our own art only; no spoilers.

## Built (28.11, branch `opening188`; not the default until the user approves)

**What plays:** on this branch the rebuilt film is the default new-game opening; `?opening=old` (or `notebook`) plays the
notebook cut, the default before it; `?opening=classic` the classic film. Real-time, in-engine (src/game/story/opening.js, the
`188` cut, on src/engine/cinematic.js; its scene-only props in src/game/story/opening188.js). 106.4 s from the first frame to
control: the title is gone by 100.6 s, and the last 5.4 s are the kept "inside: the ball" shot and the camera easing into the
game's. The kept beats are the classic film's, written on its clock and laid on the new one by one table, `OP188_SEG` in
opening.js (old 13.0–19.6 → new 29.5, 23.8–28.62 → 36.1, 29.0–63.3 → 48.0, 66.5–81.25 → 82.3, 81.6–87.0 → 101.0); the test and
the cue are written from it. `finish()` is the old one plus the new props' clean-up: the same end state whether played or
skipped (flags, objective, save, the ferry hidden at her berth, the cave's crystals and lights, the frame's tint).

**Status: automated runtime only (SwiftShader).** Every picture comes from headless Chromium on SwiftShader, 960×540, Medium,
the scene stepped on its own clock at 1/30 s. Nobody watched it at speed on a real GPU and nobody listened: sound times are
the times the scene asks for each sound.

| # | Scene s | Shot | Purpose | Actors / action | Camera | Sound / line | Out |
|---|---|---|---|---|---|---|---|
| 1a | 0–5.0 | the chamber under the well, dark | something under the island, unexplained | the vein beats (a double beat every 1.5 s, on the cue's timpani) | low over the floor toward the vein, a slow push | drips; the hum on each beat | cut |
| 1b | 5.0–9.25 | the three dark crystals | they answer it | the crystals flicker; three crystal mites rear and bolt into the cracks | from the pool's side | crystal ticks, skitter | cut |
| 1c | 9.25–14.0 | one crystal | the event | it flickers, then glows orange from inside (11.55); a fine tremble; a boom (12.5) | a slow push in | crack; the boom on the cue's hit (bar 6) | black 13.0 |
| 2 | 14.0–26.0 | dawn over Twinsun | where, when | two suns come up out of the haze either side of the island; the Project's ship comes in | from 290 m out at sea, low, then skimming the waves toward the harbour, faster and faster | the sea; a far horn (24.6); caption *Citadel Island, Twinsun / Twelve years after Twinsen's last adventure* 15.7–21.1 | cut |
| 3a | 26.0–29.5 | the quay | what the Project is (P181b) | its banner THE SUNBRIDGE PROJECT – Warmth and water for every home, two of its heat posts glowing; an Esmer and a harbourman lift a crate off a stack together; the ship stops at her berth (28.6) | from the quay over the banner to the pier | the winch; horn and steam | cut |
| 3b | 29.5–36.1 | the lift (classic shot 2) | the promise | the resident asks; the worker answers, his hand on the lever as the hoist ends and the boom swings; the hum shakes the lantern | low on the pier, the ship at her berth behind | op_res_1, op_wk_1 | cut |
| 3c | 36.1–40.92 | the crate (classic shot 4) | "Just the drill" | the crate comes down under both his hands | from the pier's side | op_res_2, op_wk_2 | cut |
| 4a | 40.92–44.6 | the drill | the hum is the drill | the derrick in the fortress, the station working | rises over the derrick and looks down the bore | the hum, a rumble | match cut |
| 4b | 44.6–48.0 | the vein | it reaches something | the vein pulses with the hum | the glow where the bore's was | the hum ×2 | dip |
| 5 | 48.0–91.0 | the family (classic shots 5–11) | the household, the tap, the warm water, the decision | as the classic film after its OPEN-FILM pass: the mast, the tap, the joke, the house hums, "That's warm." (held to the end of its voice, then a dip: no cut to the well), the screwdriver laid down, Zoé out of the room | the classic framings; "That's warm." reframed so her whole face is in it | all the family's lines | door dip |
| 6 | 91.0–100.6 | outside: the rise, the title | the hook, the title | Zoé comes out and along the lane; the camera rises over the house to the island; the ground shivers (94.9–96.6: a fine tremble, a rumble, dust off the roofs); THE AWAKENING 96.2–100.3 | from the lane up and back to a high view over the island | rumble, the hum; the cue's hit on the title (bar 44) | dip |
| 7 | 101.0–106.4 | inside: the ball, the handoff | to play | Twinsen turns to the cupboard | then eases into the game's camera | room tone | control |

**Lines:** no new spoken line. The 13 kept lines are the dubbed `op_*` lines with their words unchanged (DUB-170 manifest).
Two moved on the clock: `op_wk_1` 0.2 s sooner and `op_res_2` 0.15 s later, so "Vesk promised." (3.1 s of voice) ends before
the next question now that the drill's cutaway no longer parts them. New **text**, not spoken: the banner's `op_banner`
"THE SUNBRIDGE PROJECT" and `op_banner_sub` "Warmth and water for every home" (English and Hebrew); the title is the existing
`logo_top`, set in capitals for this film.

**Music:** a new cue, `opening188` (tools/music/tracks/opening188.py; 110.95 s with its tail, −19.0 LUFS), F major 3/4 like the
two before it, with the same three themes: the Entity cell and a timpani heartbeat under the cold open, the Adventure head on
horn and flute for the dawn, the pizzicato and oboe of people at work for the harbour, the cell low for the drill and the vein,
the Home theme, room for the lines, the decision on violins, a climb with the rise and the hit on the title. Each section's
tempo puts its first bar on its shot (the bars are in assets/music/manifest.json); the cue starts at 0.5 s. Rendered with the
existing tool (render.py, the MuseScore General soundfont); not listened to.

**Performance:** no new file asset: the banner is a canvas, the posts, crates and the suns' discs primitives and canvases; the
ship is the game's own ferry, the mites the game's own crystal mites. Everything new is in the scene and visible during
prepare's compile under the black; at 14.0 s (still black) the scene is compiled again for the outdoor lights and drawn,
unseen, from three points of the dawn's way in. (A per-frame program log found the one program made on screen: a world draw
batch, `merged-arr 256x256|4`, made only as it comes into range, at 18.8 s; the unseen draws make it under the black. The log
run after that fix: see Test.) The suite checks that no shader program or texture is made while the picture is up, to the
handoff. The dawn's colour is one multiplier on the output pass (renderer.js
`setCineTint`, the uniform the light cycle's tint already uses: no new program) and the environment's own sky, haze and sun
colours eased after its update each frame; the sun's direction is not moved (the shadow cache keys on it). Not measured: frame
times on real hardware.

**Decisions left to the user:** the ship is the Project's ferry (the only Project ship in the game) arriving without Vesk; after
the film she is hidden again, so chapter 1's arrival with Vesk is unchanged (the 5.11 note). The banner and the two heat posts
on the quay are scene-only (the quay has no posts in play; "When does the harbour row get the heat?" still stands: the posts
are the Project's display at its landing).

**Test (the user's rule: one suite, once).** `SERVE=1 node tests/opening.mjs` (updated: item 13 in its header; the new skip
points 3, 11.8, 20, 27.5, 38.5, 44.7, 60, 82, 97, 104.5 s), run once on b72619b0, SwiftShader, 960×540:
- **Section 1 (the full playback): 27 PASS, 4 FAIL.** PASS: the cut, nothing saved mid-scene, nobody vanishes, walks through a
  solid or through anybody, Zoé's hand on the tap and in the stream, feet, the title never with a subtitle, the subtitles in
  order, every line voiced, every speaker's mouth, no talk loop, the new cold-open / caption check, the ship comes in and stops
  at her berth, the title on the cue's hit (96.233 s for 96.2), all the NO-AIR contacts (the lever now thrown under his hand,
  0.0115 m max), played through to the end state. FAIL: (1) a skinned mesh of 3 672 vertices not in the poly list on screen
  outside at 91.0–91.2 s (in the lane shot, which the notebook cut had cut); (2) the dawn's least speed 1.38 m/s at 14.63 s,
  under the old aerial's 1.5 (the picture is still coming up from black there); (3) a shader program made on screen at 19.7 s
  (the others under black, or after the handoff); (4) one "step" sound off a footfall at 6.23 s: the cold open's mite skitter
  used `step-sneak`, which the footstep check counts.
- **Sections 2–6 did not run**: the first skip's boot timed out (the suite's 180 s `page.goto`) while a frame capture was
  running beside it. So **skipping (at every point), pause / resume, focus loss, Continue after the opening, a second new game
  and the first objective are not verified** for this film.
- Fixed after the run, **the suite not re-run**: the skitter is `gearClack`; the dawn starts already drifting (exponent 1.55)
  and the check's window starts at 15.0 s, once the black has lifted; the on-screen program (the draw batch above: the unseen
  draws under the black); `finish()` also clears the fade's `instant` class (a skip between 13.0 and 14.55 s would have left
  it); the 3 672-vertex mesh is the Dino-Fly asleep in the yard (`dinofly-mesh`, found by a scratch log), now counted as his in
  the poly-cast check (only that mesh, by name).
- The scratch program log (not a suite: every frame drawn from 13.9 to 30 s and 40.8 to 48.2 s, one in ten otherwise, to 50 s)
  after the warm-up fix: the batch's program is made at 14.0 s under the black, and no other program is made to 50 s. The
  rest of the film was logged before that fix only: nothing else was made on screen to 92 s (sampled: one frame in ten outside those
  windows). One more program is made on screen at 103.0 s, in the handoff; the old films made one at the same beat (87.0 s);
  its cause is not identified and it is not fixed.
- Not run either: `?opening=old` and `?opening=classic` (their code paths are unchanged but for guards), and the other suites
  that start a new game, which now meet a 106.4 s default film.
- `node tests/dialogue-check.mjs`: PASS (after `node tools/he-bundle.mjs` for the two Hebrew strings).

**Evidence** (in the repo): captures/opening-188/sheet.png (a frame from every shot, before above after) and
captures/opening-188/film.mp4 (the new film, every frame stepped at 1/30 s, with the cue and the dubbed lines muxed in at their
scene times; the synthesized sound effects are not in it), both labelled "automated runtime only (SwiftShader)". The page's
overlays (subtitles, caption, title, dips) are redrawn on the canvas frames from the page's state each frame (a page screenshot
took 43 s a frame under SwiftShader), so their type is close to, not exactly, the game's.
The mp4 (960×540, 30 fps, 106.4 s, H.264 + AAC, 7.0 MB) was captured in two runs because the first hit the 2-hour limit at
95.9 s: frames 0–2875 from a run on a7df9d3e, frames 2876–3191 and the whole overlay log from a run on 6b50c7c8. Between the two,
only the unseen warm-up draws under the black and the ferry's emblem light changed (the first run had that light off; the two
were not compared frame by frame). The
before row of the sheet is the notebook cut on this branch's base, captured the same way.

**Not done / not verified:**
- Script item 5 asked for "better camera and light" in the family scene: the light is unchanged, and the camera work is the
  classic film's but for one reframe ("That's warm."). The scene is tightened only by dropping its cut to the well.
- The unloading pair (3a) is staged (both palms solved onto the crate's ends, the knees and back straightening as it lifts), but
  in the frames it reads only as the harbourman at the crates, his back to the camera, the Esmer hidden behind him; their hands'
  contact was not measured.
- The match cut (44.6 s) changes room (to the well) on a visible frame; that `enterRoom` was not timed, so no hitch is claimed
  or ruled out there (its programs were warm: the log made none on screen).
- The dawn: the script and brief ask for one; the strings' rule (dialogue-check: "two suns, no time of day") is about words, but
  the picture now shows a sunrise. Left to the user with the decisions above.

**Seen in the frames, not fixed:** in the quay shot (26–29.5 s) one of the quay's own flagpoles crosses the banner's lettering
("SUNBRIDGE") and the camera's push crops its right end by 29 s; the ship is seen coming in during the dawn but at her berth only behind the exchange (the quay shot looks past
her); the vein's match-cut shot is a near view of the crystal fan rather than an exact match of the bore's composition; the
suns are small discs at this resolution. Lip-sync: none (mouths follow the dubbed lines' syllables, as before).

