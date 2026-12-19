# STATE (production checkpoint)

Update before a handoff or a session limit. Do not mark a task done twice after resuming: check BACKLOG.md first.

## Build
- Game version 0.30.0 (desktop/package.json; 0.30.0 = EQ-1 Baldino's hop-pack; 0.26.1 = TY-3-FIX, 0.27.0 = TY-4 Zeelich twelve years on, 0.28.0 = WPN-1 weapons and gadgets, 0.28.1 = TY-5-FIX; was 0.24.0 when this section was written) on branch `ccr-adf00ea7-37ebl3`: the stabilization pass (0.22.1,
  D1–D18, see QA.md), then Zeelich's islands and Citadel Spaceport.
- Milestone (PRODUCTION.md): 1 — Stabilize.

## Completed and tested (this pass)
- D1–D9 fixed with regression tests (QA.md "Defects"): house floor seam (blocker), refused-exit loop, waterline
  slide trap, death timer in game time, Zoé's save resume (blocker), cliff-brink death loop, menus at 640×360,
  unbounded music log, LBA1 room layouts missing from the desktop/published build.
- Automated: tests/menus, stability, zoe-resume, crosssystem, longsession, display, audio, transitions,
  shipfiles; opening; chapter LOGIC tests 2–10 (see QA.md for the last results and dates).
- Packaged app: Linux unpacked build from desktop/ (`node copy-game.mjs && npx electron-builder --linux dir`),
  `xvfb-run -a node desktop/test-desktop.mjs release/linux-unpacked/lba3-the-awakening` ALL PASSED (window,
  app://, bundled font, new game + opening + save, relaunch → Continue, Quit) after D9; no 404s.
- Player-input playthrough (tests/playthrough/, tests/lib/seg.mjs): prologue (01–02), chapter 2 (03–05) and
  chapter 3 (06, to chapter 4) pass by input, each segment continuing from the previous one's real save.
  One exception, logged: the Zeelich depot fight (2 drones, an armour-2 Grobo guard, a dog, entered with 6/10 HP)
  — the bot can't win it; below 3 HP it stops and an ISO assist beats the rest (QA.md).

- HIDDEN-TRIS (P85, 20.11): hidden triangles around Twinsen's house measured (docs/lba3-performance/HIDDEN-TRIS.md):
  60 % of the walk's submitted triangles never seen, ~20 % never visible from anywhere; ≲ 1 ms on the laptop (INFERRED);
  no game change. Next only with the laptop's interior GPU ms: the house shell per room, furniture inside furniture.

- STRIPES-314 (3.12): the user's striped flicker in Twinsen's house (reading corner, Balanced). A real z-fight found and
  fixed game-wide: authored light pools lay in the rugs' plane (house, project office); now 9 mm over the floor, under
  rugs (`?stripes314=old` as before; no other visible change, no cost). The photo's stripes most likely the wood grain
  running across the boards (INFERRED, unchanged: a look decision for the user). Real GPU NOT VERIFIED.
  docs/lba-maturity/STRIPES-314.md.

## Unfinished
- Playthrough chapters 4–12 + epilogue (07–14): running/next (see QA.md "Story and progression").
- Final run of the whole automated suite on the final state; QA.md results table refresh.
- PROGRESS.md / TASKS.md / NEXT_ACTION.md entries for the pass.

## Blockers (need the user or hardware)
- GPU frame rate / 60 FPS gate: no GPU here (software rendering only). Needs the in-game benchmark from the
  user's PC (pause → Benchmark).
- Audio by ear, gamepad and touch feel: human checks.
- Combat balance of the Zeelich depot fight at low HP: a human playtest (the bot's combat is weaker than a
  player's; not changed).
- Windows/Mac installers: built by the GitHub Actions workflow on push; not run here.

## Tools
- `python3 -m http.server 8123` in lba3 (run detached: `setsid nohup ... &`).
- Playwright + SwiftShader from /opt/node-tools; xvfb-run + electron for the desktop test.
- tests/lib/player.js (input harness), tests/lib/seg.mjs (segment runner; LOAD/KEEP/NORETRY/SHOT env),
  tests/lib/try.mjs (scratch page scripts).

## Open from the stabilization pass
- Final end-to-end rerun on the last code reached chapter 2's last segment (05) and stopped: Zoé died after finding the
  plan (cause not identified) and, after the game-over Retry, talking to Zoé at the gate gave a 2-line reply instead of
  restarting her segment. Not reproduced or diagnosed yet (the user moved the work to the Zeelich islands). The same
  resume through Esc → Save & quit → Continue passes (tests/zoe-resume.mjs).

## Done after the pass (0.23.0)
- Zeelich's seven islands as new regions (src/game/zislands.js; assets/lba2/islands, numbers only) and Citadel
  Spaceport (src/game/spaceport.js, the user's request); Esmer shuttle flights from chapter 4
  (src/game/story/islands.js). tests/zislands.mjs and tests/spaceport.mjs pass; regression set rerun (QA.md).

## Done after the pass (0.24.0–0.27.0)
- Twelve years on (docs/TWELVE_YEARS.md): the first set (house, The Old Pump, the harbour; 0.24.0), Baldino's workshop
  (0.25.0), the reviews' fixes (0.25.1), Desert Island's Kesh and The Wind-Catcher (0.26.0, TY-3: tests/desert-life.mjs,
  captures/desert-ty/; status REVIEW), Zeelich's street and The Second Bake (0.27.0, TY-4: tests/zeelich-life.mjs,
  captures/zeelich-ty/; status REVIEW).

## Done after the pass (0.28.0)
- WPN-1 weapons and gadgets (the user's request): blowgun → Blowtron, the Esmer laser pistol, the Wannie glove, the
  lightning spell; the meca-penguin, the protection ward, Arthur's conch, the lantern; earned at Pippa's stall, Nara's
  case on Zeelich, from Arthur, the School of Magic and Bersimon, in the old Wannie mine on Under Celebration and in
  the house cellar (src/game/weapons.js, gadgets.js, story/arsenal.js). Save format 4 (hero.arms; format 3 migrates).
  tests/arsenal.mjs; QA.md "Weapons and gadgets (WPN-1)"; status REVIEW. No jetpack (no flight in the story bible).
## Done after (ZL-ALL + CONNECT; status REVIEW)
- All of Zeelich: the original's remaining island files identified from numbers (tools/lba2-islands.py: ASCENCE → the
  Lift Dock, a new deck region; CELEBRA2 → Celebration's risen figure; CITABAU = Citadel again; EMERAUDE/MOON = the
  Emerald Moon, not wanted); three places of our own (src/game/zplaces.js: Tralu Rock, the Nectar Orchard, the Old
  Watch), each with a landmark, dressing and a giver.
- Travel (src/game/travel.js): Zeelich separate — Citadel Spaceport ⇄ Zeelich Spaceport (ours) by spaceship only;
  Esmer shuttles between Zeelich's 12 places only; on Twinsun the ferry and three glider fields; gates by chapter.
  The Holomap per planet with his dot (VP-9). tests/travel.mjs, tests/zislands.mjs, tests/spaceport.mjs.
## Done after (PLANET-1, 0.29.2; status REVIEW)
- The story's crossings to Zeelich are spaceship flights (the user's decision): chapter 2 → 3 the project's ship from
  Citadel Spaceport (Doran, Baldino's start code; arrival on Zeelich Spaceport's deck), chapter 3 → 4 home by ship
  then the ferry south, chapter 8 → 9 the project ships board at the spaceport, chapter 10 the spaceship between the
  planets and Hesk's glider on Twinsun only. The harbour's timetable and sign: Twinsun sailings only. Vesk's beam lifts
  him to his ship. tests/travel.mjs PLANET-1 checks; evidence docs/lba3-visual/evidence/PLANET-1/.

## Done after the pass (0.28.1)
- TY-5-FIX (REV-TY-5's items): the ball way keeps street lines (also after a Continue from a mid-fall save); Snuff is
  not offered from her roof (a generic talk limit: nobody more than 1.8 m below Twinsen, src/main.js TALK_ABOVE);
  asked again, Snuff and Bzizz follow the phase; a room search under his feet no longer takes the prompt from
  a person he faces (the lighthouse dial vs Zoé), and chapter10.mjs no longer depends on Zoé's facing (DONE ×3, forced
  ASSISTED exit 2). N2 (the pump's camera) left open: no camera zones exist. QA.md "REV-TY-5 fixes"; status REVIEW.

## PERF-IGPU (status REVIEW, branch worktree-agent-a079faebfb0eeef59)
- Black frames from the automatic resolution fixed (fixed canvas and targets; tests/dynres.mjs). Precompile into the
  composer's target, shadow depth programs warmed, preset changes wait for their shaders; Low preset reworked and
  auto-picked on Vega/Intel HD-UHD; trees/rocks batched, static shadow casters batched per cell, Kit colour merge.
  Numbers: QA.md "Performance"; VISUAL_REMASTER "Performance on integrated GPUs".
- Open: town.js/island.js merges (VP-10's files; VISUAL_REMASTER "Remaining" 3) for Medium street ≤ 300; the
  user's benchmark on the laptop (GPU frame rate, startup on D3D11) is the judge.

## PERF-2 (status REVIEW; worktree commit on 533d0b5)
- Why the laptop's bench said 542 calls where perfbudget said ~290: the user plays with the free camera, and the
  0.31.0 street route turned only the free orbit — a different view per camera setting (reproduced here: Low 478 /
  Medium 527 calls, 693k / 1086k triangles vs the laptop's 477 / 542, 697k / 1091k). The bench now uses the free orbit
  from a fixed heading on every route (the player's camera is restored) and reports p95 calls, shadow-pass calls and
  GPU-level draws (multi-draw sub-draws).
- Street calls Low/Medium/High 478/527/602 → 292/350/438 (p95 640/732/837 → 347/444/550); triangles +5–7 %.
  World matrices only for shown objects (7 000 of 9 500 sat under hidden rooms/regions), actors of other areas and
  sub-pixel actor parts out of the frame, blob shadows instanced, the town merged across houses with colours,
  textures and roughness/metalness folded into vertex attributes (merge.js retex), harbour/original props/heat posts/
  city dressing folded, terrain tiles 70 cells, buried rising stones hidden until they rise.
- Transitions: Game.warmScene compiled the whole scene at every door (70–130 ms main thread); once per scene/light state now.
- Door parts: nothing within 16 m of Twinsen is culled for size (a brass part by his own door was, at Low/Medium);
  tests/doorcull.mjs.
- Open: Low ≤ 200 / Medium ≤ 250 not reached (left: grass/flower tiles, the harbour's instanced props, NPC bodies and
  eyes — one draw per distinct texture or instanced kind). GPU time and real stalls: the user's benchmark.
- For the frame-pacing engineer (block 6): Renderer.render() now runs `pre` (FarCull + BlobBatch hide), the
  shown-only world-matrix update (engine/drawcull.js updateShownWorld; `renderer.shownOnly = false` turns it off for
  A/B), the composer, then `post` (restore). The bench's per-frame counters live in Perf (renderBufferDirect is
  wrapped once). warmScene's cache key: room, quality, visual, shadow type, visible lights by type; it re-warms when
  any new program was compiled since. The transition route's outdoor view is now heavier (free orbit over the town).

## Done after (0.30.0, EQ-1; status REVIEW)
- Baldino's hop-pack (src/game/jetpack.js): from chapter 10 on its peg by his workshop door; Athletic, jump and hold;
  one storey (2.4 m over the take-off ground and the ground under him), 2.2 s of thrust refilled on firm ground, needs
  ground within ~3 m under it (never over a drop or the sea), open sky only, feet must clear a fence, no rising into
  anything overhead, doors wait until he lands, a soft-landing cushion. Baldino's test step behind his workshop (a tin:
  a clover and 10 kashes); the old mill's stones two at a time (its relay still needs the brake). Saves never hold a
  position in the air; a save over the sea or inside something loads at the region's spawn. tests/jetpack.mjs; QA.md
  "Baldino's hop-pack (EQ-1)"; STORY_BIBLE.md "Baldino's hop-pack".

## Done after (MAP-1; status REVIEW)
- The Holomap and the minimap drawn from the built world (src/game/mapdraw.js; the user: "the map isn't detailed enough and it's
  hard to find your way with it"): terrain look and heights, coast, cliffs, paths and streets from the splats, every brick as floor or
  building, trees, place names from each region's own fields, Twinsen's facing, objective stars, doors used (flags.mapDoors), travel
  points, compass and scale; zoom/pan by mouse, keys, pad and touch; indoors the room's name and plan; a minimap setting (north-up /
  turns with camera). tests/holomap.mjs; evidence docs/lba3-production/reviews/MAP-1/. The map follows WORLD-SHAPE's changes by itself.
- Hooks for others: chapters 2–12 give no objective markers (story/*.js markers()), so the map can mark an objective only in the prologue
  and chapter 1; invisible blockers are not flagged on colliders, so a long invisible wall reads as a wall/floor on the map.

## Done after (VP-10; status REVIEW, branch worktree-agent-a9f2b2a9c69e4dcf2)
- Scenery between the camera and Twinsen as in LBA2 (the user: "like the original game"): nothing fades; the houses, the
  fortress, the project buildings, the spaceport terminal/dome and Nell's lean-to give the camera their shapes
  (src/engine/occlude.js) and LBA2's SearchCameraPos lifts the view over them (1997 look: on each cut; remaster: on top
  of CTRL-1's follow, eased). The silhouette now reads over every roof (sky cyan at 0.5). tests/occluders.mjs: a house
  he stands at never vanishes; behind one he is always in view or drawn by the silhouette. PERF-IGPU's open item done:
  town.js/island.js merges, Medium street 324 → 274. Evidence docs/lba3-visual/evidence/VP-10/.

## Done after (VOICE-1; status REVIEW)
- Character voices (the user: "the voices are too similar, and the gibberish isn't pleasant"): src/engine/voice.js rewritten. Each race has
  its own colour and each of the 56 named speakers a fixed seed and own pitch, range, formants, roll-off, breath, nasality, rate, legato,
  swing, contour and vibrato; a soft harmonic source through three vowel formants with soft attacks and releases, no saw/square; the same
  line always gets the same melody. Two filter chains pooled per audio context (4 nodes a line after the first, was 108); the text skip
  (hud.js) and a cinematic pause (cinematic.js) hush the voice. tests/voices.mjs (offline renders + in-game analyser), tools/voice-render.mjs
  (WAV A/B and measurements), evidence docs/lba3-production/reviews/VOICE-1/, QA.md "Character voices (VOICE-1)".
- Open: the voices by ear (pleasantness, recognisability) — nobody can listen here. With OPEN-2 merged, the opening's subtitle voices use
  the same Babble API (start/chars/stop), unchanged. Baldino's voice already has a Grobo colour (PRODUCTION.md block 4: Baldino as a Grobo).
## Done after (WORLD-SHAPE; status REVIEW)
- The user: "the map still doesn't look like the original game (LBA2) in structure and size". A measured audit of
  every region against the original islands (docs/lba3-production/reviews/WORLD-SHAPE/AUDIT.md): Citadel's coast and
  houses are the original's (land IoU 0.92) but its terraces stand 1–2 m low; Zeelich's islands are faithful
  (0.89–0.95); Desert Island was an invented round island (IoU 0.52, 71 % of the original's land) and the Hamalayi a
  square box (93 % of its cliff edge axis-aligned).
- Fixed: Desert Island's coast and high ground now follow the original (src/game/desert-layout.js, numbers only;
  IoU 0.93, 33,057 of 34,394 m²; places and tracks unmoved; soft-lock flood fill); the Hamalayi's ring of peaks,
  terraces and gorge made organic (38 % of the cliff edge axis-aligned, was 93 %), its levels and story spots unchanged.
- Open (AUDIT.md): Citadel's terraces to the original's shelves — built and measured in block 3 (plateau-top IoU
  0.21 → 0.71) but reverted: tests/travel.mjs (chapter 10, the walk to Hesk) and tests/occluders.mjs (b) failed with
  it; the exact change is in AUDIT.md. The harbour basin's straight cut. Walking speed is LBA2's since CTRL-1; MAP-1's
  map follows the new Desert outline by itself.
## Done after (SRC-2; status REVIEW)
- **Baldino as in LBA2 (the user).** He is identified in the user's files with certainty: body 139, File3D 93.
  - Its scene objects give Twinsen the car part, the portable radio and the Proto-Pack news, and ask for gazogem for
    "our vessel".
  - Measured (character-review §16): a short, broad Grobo, 1.78 m. A big grey-violet head carried low, a trunk curling
    out to the belt, great flat ears, goggles over the eyes, a white chevron collar, an olive pear-shaped smock over a
    grey chest, brown trousers on square legs set wide apart, thin arms with round grey hands.
- **Rebuilt as Zoé was** (`tools/blender/baldino_poly.py` → `assets/poly/baldino.json`), on his own skeleton (LOOKS.baldino:
  the original's joints, ear and trunk bones).
  - rig.js uses his walk's cycle length (1.3 m), his idle's 1.6 s and a talk loop keyed to ANIM 718: fists on the hips,
    arms wide, arms forward with a nod.
  - The ears waft, flap and swing, and the trunk sways.
  - His soft-contact radius is 0.6 m.
  - Twelve years on: no change (STORY_BIBLE names none).
  - `cast_poly.py` no longer rebuilds him.
- **Every scene he is in was checked from the play camera, before and after, with the Talk/Take prompts:** chapter 3's
  workshop, chapter 9's council, chapter 10's workshop and EQ-1's peg. Chapter 1 has only his radio voice; the opening
  has no Baldino.
- **The Dino-Fly (REV-V-1 D1/D2 again):**
  - The wings fold along the flanks (each membrane panel in the flank's slope, the forearm's turned over).
  - He looks at Twinsen with one eye and the head bowed, so the play camera sees the head's length, not a tube.
  - The muzzle's grey is subtler and its tip rounder.
- **Zoé (the user's extra item):** no longer pregnant. LBA2's body 26 is expecting. `zoe_poly.py` now builds her without
  the belly and with a natural waist (the measured figure kept as `ZOE_BODY_LBA2`, `ZOE_LBA2=1`). She was checked in
  the opening, at home and as the player.
- **Evidence:** docs/lba3-visual/evidence/SRC-2/.
- **Regressions** (on the tree merged with a1ff730; one browser at a time, its own server): workshop, chapter1,
  chapter2, chapter10 (CHAPTER 10 DONE), jetpack, house, stability and opening ALL PASSED.
  - zoe-resume failed once (Zoé caught while sneaking out, under a machine load average of ~20), then passed on a
    rerun. It also passes on the same tree with the old Zoé, so the failure was a timing flake, not the new mesh.
- **Open:**
  - An independent visual review of SRC-2.
  - His own clips could replace the keyed talk/idle if the animator wants exact curves.
  - The trunk can brush Twinsen's front when he presses straight into him.
  - Next candidates for SRC: Bersimon (body 111) and the School of Magic master (123), moderate gaps; Joe the Elf (110?)
    needs identification first.

## Done after (ANIM-DEATH; status REVIEW)
- The user: "when a character dies the animation doesn't work well." Every enemy's knock-out now runs through one controller
  (src/game/death.js; humanoid keys KO_HUMAN in src/engine/rig.js; rules and timings in docs/COMBAT.md "Knock-outs"): a hit
  reaction, a fall with weight (gravity in the air, on slopes and stairs), impact and a small bounce, a short rest, LBA's blink and a
  puff of stars, then out of the scene; the bonus leaves the body at the impact and lands on the ground; the enemy leaves every target
  list on the blow (CTRL-1's auto-aim unchanged). Before: guards lay with arms and rifle sticking up and vanished in a frame, mites
  flipped through the floor, drones and the guardian sank half into it, a sentry dropped 20 cm in a frame, a dog's legs snapped,
  nothing fell when killed in the air (it floated), and the bonus popped out before the fall.
- tests/deaths.mjs (160 checks): per type pose continuity, ground contact, removal, the bonus, listeners; 30/60/20 fps; mid-air; slope;
  stairs; walls; pause, dialogue, scene change, cast change, reload; a real auto-aimed ball kill. Evidence:
  docs/lba3-visual/evidence/ANIM-DEATH/. Open for the character artist: the long-coat guard's hem stays flared when he lies down
  (his feet ~0.35 m off the ground; CHAR-OPEN: the coat now lies on the legs; the lift is the back fall's keys, see below)
  and the fat trooper's standing pose sinks 0.2 m into the ground.

## Done after (CHAR-OPEN, block 6; status REVIEW)
- OPEN-3's model leftovers, each fixed, re-captured and committed on its own (character artist; evidence and capture
  scripts in docs/lba3-production/reviews/CHAR-OPEN/, QA.md "CHAR-OPEN", character-review §17):
  - #11 Zoé's bun seated on the skull and carried by the head bone (it rode tail0..2 and floated in profile).
  - #28a Twinsen's tunic: a body with flat shoulders and two wide sleeves of its own instead of LBA2's one-shell cape;
    his arms and the opening's shrug (53.0) read, the windup/charge no longer tear the cloth. Blue tunic, ponytail,
    medallion, robe kept; armSpread 0.3 unchanged.
  - #28b Zoé's arms shaped and slim (were 6 → 4 cm tubes); armSpread 0.3 → 0.08 (they hang at her sides); opening.js's
    three bends on her arms brought in by the same 0.22 (her hand at the tap and in the stream within 1 cm of before).
  - #4 the guard's (vguard) coat stays on his legs when knocked out: half its skirt rides the thighs toward the hem
    (cast_poly.py `coatLegs`), and rig.js's knock-out cloth lays the top panel and the sides on the legs.
- Counts: Twinsen 2372 → 2572 triangles, Zoé 4434 → 4646, the guard 1954; one material each, no textures. Skeletons,
  bone names, hierarchy, bind transforms and sockets unchanged.
- Tests (own server, one browser at a time): opening ALL PASSED (24), deaths ALL PASSED (160), stability ALL PASSED (16), prologue to its end into chapter 1 (no errors), house ALL PASSED, jetpack ALL PASSED (48; Twinsen with the pack on the new tunic), combat ALL PASSED (59), zoe-resume ALL PASSED (5; Zoé as the player); reviews/CHAR-OPEN/tests.log.
- Open:
  - Independent visual review of CHAR-OPEN; a look by hand on a real GPU.
  - For the animator: KO_HUMAN.back (rig.js) holds a lying body 0.36 m off the floor on its heels (legR −0.25 with kneeR
    0.75 puts the right shin into the floor, so death.js rests it on the heel): a straighter right leg or a deeper hip
    flexion would let the back lie on the floor. The shrug (rig.js doGesture) has no shoulder lift (no clavicle bone):
    armOut + elbows + head tilt only; it now reads, a shoulder raise would be the animator's addition.
  - The fat trooper's standing pose sinking 0.2 m (ANIM-DEATH) was not in this block.

## Done after (ADV-2; status REVIEW)
- Chapter 4's first half (docs/lba3-team/ADVENTURE_DESIGN.md "ADV-2"): the wind-pump's fault is found, not told. Brosk blames
  the test bore's tremors; Sani hears two gears clack and one grind; at the tower each gust (3.4 s, Listen brings one at once)
  shows the jammed gear holding, shuddering and spitting sand while the sound ones rock. The ball frees it (a sound gear only
  rings; Sani's hint grows), then the water sprays from a pipe joint the tremors shook apart: push it home. Any order (the
  pump before Tarra asks). The dig's gate code is entered by the player on the keypad (1, 4, 7 worn; the notebook's order).
- Layout (desert.js, chapter 4's pump only): the gears are a gearbox across the tower's west face at 1.7 m (a thrown ball
  reaches ~2 m there: the old 3.6/5 m gears were out of reach), the tank moved south-east, one palm in the line left out.
- Small changes outside the owned files: story/kesh.js (Brosk and Sani take the pump lines from dig.js keshLines), engine/
  audio.js (two sounds: gearClack, grind), tests/playthrough/07-dig.mjs (the pump and keypad steps).
- Saves: same format; c4_gear1 keeps meaning the jammed gear; new flags c4_joint, c4_gearMiss, c4_brosk, c4_sani,
  c4_listened, c4_worn, c4_codeTries. Old format-3 saves from REV-TY-4 load and complete (tests/chapter4.mjs).
- Open: a first-time player's read of the gust and the keypad; sounds by ear; an independent review. Next adaptation: the
  research post's storm wait (ADVENTURE_DESIGN.md).

## Done after (FRAME-1, block 6; status REVIEW)
- Frame delivery measured per frame (CPU proxy on SwiftShader, loaded machine; uploads/garbage exact): QA.md "FRAME-1",
  evidence docs/lba3-visual/evidence/FRAME-1/ (framelog.mjs and the other probes are re-runnable).
- The door fade: #fade's stylesheet 0.6 s transition eased every per-frame write, so at 60 fps the screen was ~14 % dark
  when the room swapped; now drawn frame by frame and black at the swap (t clamped to 0.35). BUG-WALL-T fixed by the same.
- Geometry goes to the GPU behind the loading screen (Citadel) and in each scene's first black swap frame
  (Game.uploadGeometry: a render with the draw step off; nothing compiles); Doran's mooring line no longer makes a new
  geometry 30×/s. Settings → Frame rate limit (Off/60/30). Benchmark: stalls behind black, > 33 ms, longest frames.
- For others: per-frame garbage 200–630 KB (island.js materials shared by instanced + plain meshes make three switch
  programs every frame — no measured CPU gain from splitting; camera clearance, shadowcull, rig, physics); shadowcull
  rebuilds a 24 m cell when a batched piece first moves (shuttle, dogs).
- Not verifiable here: the laptop's GPU frame rate, real hitch sizes, input feel, the 30 fps limit's feel, fullscreen.
  The user's benchmark (pause → Benchmark → Copy) is the judge; what to send: the FRAME-1 report.

## Done after (RENDER-INV, block 7a; status REVIEW)
- The user's hypothesis checked: only the current area is drawn (main and shadow pass; every situation measured, three's
  source); every area is built at startup and kept in memory (not changed; plan R1 in the audit). The laptop (build
  122, plugged in) is GPU-bound: Medium street 18.6 ms GPU, High 25–36 ms.
- Fixed, look unchanged (pixel-exact in one-page checks): the map's background build in short slices once per displayed
  frame (F1/F2: no stutter after arriving somewhere); draw batches for every area (F8, src/engine/drawbatch.js:
  static pieces merged per 48 m cell and material, watched every frame); lamps skip their lighting where they give no
  light (F9); the MSAA target resolves colour only (F10). Folding colours into the batches is kept switchable, off
  (it would save another 20–40 calls on Citadel but changes up to 0.3 % of pixels).
- Laptop build 127 (interim): MSAA 2× is ~10 ms of Medium's 19 ms GPU on the street. Build 127 still resolved depth
  and stencil every frame (F10 came after); Settings → Edges (Smooth = MSAA default / Fast = FXAA) lets the user choose.
- The benchmark reports GPU time per pass, lamps lit, an arrival route and a breakdown that prices every option
  (shadow map kept, no MSAA, 8-bit target, depth resolve on, draw batches off, shadow filter basic, shadow map 512,
  FXAA instead of MSAA).
- Evidence: docs/lba3-performance/PERFORMANCE_AUDIT.md (RENDERING_AUDIT.md points to it), docs/lba3-visual/evidence/
  RENDER-INV/ (probes, results, suite logs). QA.md "RENDER-INV".
- Not verified: the laptop's GPU saving and whether Medium now holds 60 on the street (the next benchmark: pause →
  Benchmark → Copy, plugged in).

## Done after (CHAR-2, block 8: NECK-TW + ZOE-OPEN; status REVIEW)
- Character artist; each item captured before/after and committed on its own; evidence and capture scripts in
  docs/lba3-production/reviews/CHAR-2/, docs/character-review.md §18 (with the animator handoff), QA.md "CHAR-2".
  - NECK-TW (the user's photos reviews/USER-111/twinsen-neck-*.jpg): the neck and cape top were ring()s whose back
    point lay forward of the sides (a creased nape, a notched flat cape top round a stick). Now round sections, LBA2's
    thin neck with a wider base and a nape leaning into the skull, the cape's shoulders sloping into a rolled collar
    with a dark inside; the head's turn spread over the neck. One-shell cape, medallion, belt, colours kept.
    Twinsen 2372 → 2724 triangles.
  - ZOE-OPEN (reviews/USER-111/zoe-opening.jpg, BUILD109_REVIEW §4): her head from designed sections at the measured
    size (brow, cheekbones, rounded chin), a small rounded pointed nose, a smaller smiling mouth with a mouth line,
    white almond eyes with iris and pupil, lid lines and brows, teardrop hoops; arms 12-sided with an elbow, forearm
    swell and flatter wrist; curled mitten hands with a thumb. Zoé 4646 → 5382 triangles (+15.8 %).
  - Skeletons, bone names, bind transforms, sockets, armSpread and opening.js unchanged; one material each.
- Open: an independent visual review and a look on a real GPU; mouth poses and gaze need rig support (handoff in
  character-review §18, a proposed contract change, not made).

## Done after (CLAR-2 + HINTS-LESS, block 7a; status REVIEW)
- The stopped CLAR-2 WIP patch applied (its i18n conflicts resolved for R3's key-free hints), reviewed and finished.
  The objective panel shows the goal line only, ~5 s of play when the goal changes, in both HUDs; its steps (the
  "where"/"who" nudges) live in the pause menu, the Holomap and the journal. 28 toast call sites gone (110 → 82): every
  toast that restated a line, the objective or the world; "Game saved" at checkpoints; the place name after travel.
  Key hints follow the player's bindings. Prompts are verbs. Settings options 1–3 words (RENDER-INV's Edges row kept).
- HINTS-LESS: objectives and lines point to where/whom; methods come from a character, the world or asking again
  (ch1 bars/target, ch2 Baldino → Oku, the lighthouse dials and ch10's channel as riddles with the plain answer after a
  wrong try / when asked again, ch8 Gilbert's shelters); the core fight's instructions are a nudge after 40 s stuck
  (ChapterBase.nudge). No puzzle logic changed; ADV-2's chapter 4 kept.
- Evidence: tests/clarity.mjs (5 routes, base vs build: 91/1119 → 85/915 texts/chars put up, toasts 12/317 → 6/148),
  reviews/CLAR-2/ jpgs, json, logs; QA.md "CLAR-2 + HINTS-LESS". Tests that read #objective now read
  #pause-objective (the full objective).
- Note for the coordinator: port 8175 was held by another agent's server (a copy of the base in the shared scratchpad);
  this work was served on :8191 (build) and :8192 (base copy).
- Open (UI): inventory.js prints fixed keys ("I / J to close", "E: use"); needs input.label like the toasts.

## Done after (CAM-2, block 7a; status REVIEW)
- The play camera measured on 10 routes × both cameras (tests/camsteady.mjs, tests/lib/camrec.js; budgets) and calmed:
  the LBA view's rise over houses stops at 48° and turns round instead of looking straight down (was up to 80°),
  holds its need 2 s and comes down at 22°/s; out of a door it starts at the normal 26° (was 67°, BUILD109 §6); the
  look-ahead moves only once he keeps to a way (shuffles, steps back and turns on the spot leave the view still); the
  height has a 0.35 m dead band; the hard floor lets go gently; a shake is a smooth tremor. The free orbit no longer
  turns by itself under Modern controls nor pumps in and out past posts (jolts 22–710/min → 0–13).
- Started from docs/lba3-production/wip/CAM-2.wip.patch (kept: lead by distance, rise hold/band, the free orbit's
  auto-turn rules, input.camera(dt), the recorder); finished, measured and fixed beyond it.
- main.js: one line (camRig.relative, next to the camera's creation). Merged origin (RENDER-INV, then CLAR-2 and the loading screen) with no code conflicts.
- Evidence: QA.md "CAM-2", docs/lba3-production/reviews/CAM-2/ (side-by-side clips, before/after table, logs).
- Not verified: the feel on a real GPU/display, pad and touch on the free orbit. Open: the free orbit by house eaves
  (13 jolts/min, can look down 60–70°); the 1997 cuts unchanged.

## Done after (ANIM-COMBAT, block 9; status REVIEW)
- The user: "in combat Twinsen's movements feel unnatural and weird." Animator; src/engine/rig.js (THROW, STRIKES, GUARD,
  HURT, foot planting `Rig._plant`), Hero hooks in src/game/actors.js, src/game/combat.js (the layer cleared on reset).
  No gameplay number changed (COMBAT, MOVES); the ball's auto-aim untouched.
  - Throw: cocked behind the head → whip → the ball leaves from the hand high in front at the same clock (0.16) →
    follow-through; the wind-up's chest turn had the wrong sign. On the move the same arm over the walk.
  - Strikes keyed in phase units (contact in the active frames at any timing); jab shoulder sign fixed; the kick returns.
  - Feet: the hero's planted feet stay put and step when the pose moves away (throw's back foot 77 → 0 cm).
  - Hit reaction keyed; a combat stance per weapon while engaged; the head on a locked target.
- tests/anim-combat.mjs (new; 30/60/120 fps, interruptions). Evidence: reviews/ANIM-COMBAT/ (strips, clips, tools,
  tests.log); QA.md "ANIM-COMBAT"; docs/COMBAT.md "Twinsen's combat animation".
- Open: an independent visual review and a look on a GPU with a pad; the moving throw releases over the head rather than
  in front; the kick is mostly hidden by the robe; the shrug's shoulder lift (no clavicle bone) and Zoé's hand reach
  (CHAR-2 §18) were not in this block; the death/KO keys untouched.
- Note: port 8180 was held by another agent's server (a base copy) at the start of this block; the "before" captures
  were redone from a copy of this branch's base served on 8188.

## Done after (R5-OPENING, block 9; status REVIEW)
- Opening animator; the real-time opening (opening.js on cinematic.js). Evidence docs/lba3-production/reviews/R5-OPENING/
  (before-after.mp4 at normal speed, 01–05 jpgs per item, SHOTS.md, realtime/), QA.md "R5-OPENING", CINEMATICS.md.
  - Zoé at the tap: the arm solved for the palm (grip): on the cross handle turning with it, palm up under the stream
    (the stream ends on her palm); eyes to the tap first, glances at the pipe/water/spout, a breath, the release.
  - Kitchen: from the west end ¾ front, one shot with a push in (ceiling 19.5/12.4 % → 11.2 %), a cut to her face for
    her line (1.3 %); shot 7 now shows Twinsen's face.
  - Feet: foot planting in the scene's pose layer, pivots that step, walks that settle; contact travel in Zoé's turns
    160/144 → 7/22 cm; her walk-end snap gone.
  - Subtitles measured on the wall clock (5–7 fps here): on time, fades in 2–3 frames, the voice ends ~1 s before each
    line goes, so talk gestures now end with the voice.
  - The dips' fade-ups are on the scene clock: tests/opening.mjs's per-frame checks now cover the whole scene.
- Tests: opening ALL PASSED (27), prologue to its end, house, stability (16), transitions (6) ALL PASSED.
- Open: sound by ear; a real GPU and normal-speed real-time viewing; the walk cycle's stance slide (rig); the scene
  falls behind its music cue below 7.5 fps (frame pacing); an independent review.

## Done after (WORLD-FIX + R6 + DINOFLY-POS + STATUE, block 9; status REVIEW)
- tests/worldfit.mjs (new) with src/game/worldfit.js (the builders register every building): footprint vs ground,
  doors, windows, openings with their frames/shutters/sills/lamps/signs, buildings cutting into each other, and
  z-fighting over every drawn static triangle. Before → after: fit findings Citadel 19 → 0, Zeelich 8 → 0, islands
  385 → 0; visible z-fighting ≥ 0.15 m² 528 → 0 (smaller 924 → 180, listed in QA.md). Fixed at the builders: each
  Citadel house on its own level floor (world.js houseFlats), the stone house moved out of the plateau ramp,
  openings re-laid; Zeelich doors under the frieze, lamps/alfiz only where they fit, roofs off the shared planes;
  the islands' Esmer buildings with free-face doors, buried plinths, banked blind walls, duplicates merged.
- R6: calmer grass texture and tufts, no tufts/wild flowers on the path edges, deeper foliage (Low and High captures).
- DINOFLY-POS: at LBA2's spot from the user's files (scenes 49/195): our (-58.0, 95.3), was (-50.5, 68.5).
- STATUE: src/game/statue.js (new): Twinsen and Zoé in weathered bronze on a stone plinth with a plaque, 5 m north of
  the well (the original's stood where the well is, CITADEL.OBL body 24).
- Citadel's vegetation lies differently (the scatter samples the levelled terrain); same rules and density.
- Evidence: QA.md "WORLD-FIX + R6 + DINOFLY-POS + STATUE", docs/lba3-production/reviews/WORLD-FIX/.
- Not verified: a real GPU/display, an independent visual review; the unregistered big buildings (castle, lighthouse,
  desert, Hamalayi, Lift Dock) are listed by the test, not checked.

## Done after (CONTAINERS + R10, status REVIEW)
- The user's decision (2026-10-25): bonuses from bins, barrels, crates and suitcases as in LBA2; a heart/flask at a
  full bar stays on the ground; kept in the save. LBA2's behaviour read from the user's files and the GPL source
  (QA.md "CONTAINERS + R10"; docs/LBA2_MEASUREMENTS.md "Givers and bonuses").
- Game: a container's bonus has no timeout and is saved as `loot` until taken (no save-format bump); full bars refuse
  hearts/flasks (they hop aside); bonuses are kept per area; the interact key searches in any behaviour; a "Search"
  prompt; a small glint on unsearched containers. src/game/containers.js: 9 on Citadel (the original's 8 outdoor giver
  spots + a luggage trolley on the quay), 3 on Zeelich, 9 on Zeelich's islands (the original's spots).
- tests/containers.mjs (new, 29 checks) ALL PASSED; tests/givers.mjs updated (a container's bonus stays; others still
  time out). Regression runs: QA.md.
- Open: an independent review; a real GPU look at the glint and the pieces; the desert's original spots (our desert
  is remapped; none placed). (Once-ever giving and the desert gap are superseded by CONTAINERS-2 below.)
## Done after (CONTAINERS-2, status REVIEW)
- The user (2026-10-25): "We need more containers, and yes, they should refill every time." A container (and an
  interior giver) now gives once per visit, as in LBA2: leaving the area (a door, a region change, a shuttle) and
  coming back fills it again; a timer never does. Clover/key givers still give once ever. Bonuses on the ground stay
  as before (`loot`). No save-format change: `searched` keeps only the current area's giver keys; an older save's
  other-area keys are dropped on load.
- Outdoor containers 21 → 52: Citadel 19, Zeelich 7, its islands 18 (more of the original's spots), Desert Island 8
  (Kesh's houses, Ilka's camp, the way to the dig and its rim; drawn in the island's own materials).
- tests/containers.mjs extended (refill and placement checks); results and the regression runs: QA.md "CONTAINERS-2".
- Open: an independent review; a real GPU; the feel by hand.
## Done after (SETTINGS-UI, WORKLIST #28; status REVIEW)
- The settings screen after LBA2's options menu, calmer: four pages (Game · Controls · Display · Sound) with ≤ 4 rows,
  Advanced folds on Controls (Aim Assist, Focus Button) and Display (Resolution, Edges, Frame Rate Limit, Minimap),
  the selection burning as in LBA2, chosen values as filled chips, hints only under Movement, Camera, Resolution,
  Edges and Minimap. Same stored keys and values; Esc unchanged.
- Keys/pad reach every row (←/→ change, Enter cycles, LB/RB or Tab turn pages, pad B backs out); Back returns the
  selection to the entry that opened the child; the controls screen's key buttons are reachable; one pending rebinding
  at a time, cancelled on leaving. Inventory's key line and gadget "use" follow the bindings (CLAR-2's open item).
- Evidence: QA.md "SETTINGS-UI", docs/lba3-production/reviews/SETTINGS-UI/. Not verified: a real pad/touch screen by
  hand, an independent review.

## Done after (R7-VERDICTS, BUILD109_REVIEW §7; status REVIEW)
- One result policy for every test in tests/lib/boot.mjs (how to read it: tests/README.md "Reading a verdict"): page and
  console errors, crashed pages, 404s on the game's own files and undeclared outside requests FAIL; declared optional
  resources are OPTIONAL and listed (none today); provoked errors EXPECTED; navigation-cancelled requests NOTE; functional,
  error, resource and visual results printed apart; exit code non-zero on any FAIL (also a late one). All tests and
  seg/try/shots use it; the story tests (prologue, chapter1–10) judge every step; tests/verdicts.mjs is its self-test.
- Every test run once under it (QA.md "R7-VERDICTS"): no page/console error or missing file anywhere. Found: shipfiles
  (Rubik's local files not in tools/game-files.mjs since R8: fixed, one line), perfbudget's shader compiles on the
  routes (known, open), controls' 30 fps ball landing flaky at its 0.3 m tolerance, prologue's mite fight leaving the
  well (test fixed).
- A test that fails now fails loudly: a run that printed "ALL PASSED" with errors before can turn red without any game
  change. tests/containers.mjs (CONTAINERS) already used launch()/done(), so the policy applies to it as is.

## Done after (ARTHUR-12, WORKLIST #30; status REVIEW)
- Arthur is twelve and looks it: a preteen build (`teen: true`) instead of the small-child template scaled to 0.62. Eyes
  0.835 of Twinsen's and 0.87 of Zoé's (top of the hair 0.83 / 0.86); legs 0.82, arms 0.9, the head near an adult's
  size; his father's egg face slimmer, lid lines and brows; a swept quiff and a crown tuft; a shorter tunic (#2a66d9)
  over long trousers (#f2ead6), rolled sleeves, a tool pouch; knee balls for his kneeling pose. Same 20 bones and names
  (bind positions moved); only Arthur rebuilt (1888 → 2210 triangles, one material). The opening's two close-ups and the
  looks at him follow his height; the prologue entry lost its unused 0.62 / 'hide'.
- Evidence: docs/character-review.md §19 (with the animator handoff), QA.md "ARTHUR-12",
  docs/lba3-production/reviews/ARTHUR-12/. Not verified: a real GPU, an independent review, the user's eye. Pim
  (STORY_BIBLE: "Arthur's age") and Tim/Lulu still use the small-child template: a follow-up, not changed here.
## Done after (CAM-FOLLOW; status REVIEW)
- CAM-FOLLOW-2: Settings → Camera distance (Near 7 m / Medium 8.75 m, the default / Far 10.75 m, each higher), and the
  Follow camera's corner handling along Bug Street's pair (camsteady's town routes); QA.md "CAM-FOLLOW".
- Follow (Settings → Camera) is a chase camera at his back: turns with him (settled ~0.25 s after a turn, no
  overshoot), still when he stands, keeps its heading when he walks backwards, draws in along the line to him at
  walls (never inside anything, never over a roof; over his shoulder with his back to a wall), frames him and a locked
  target from behind his shoulder; iso rooms and LBA2's view (the default) unchanged.
- Evidence: QA.md "CAM-FOLLOW", docs/lba3-production/reviews/CAM-FOLLOW/ (run, turn, wall, lock strips). Not verified:
  the feel by hand (the user); a GPU.

## Done after (CONTROL-FEEL, WORKLIST #31; status REVIEW)
- The jump at LBA2's measured height and length (anim 71: 0.577 H up, 1.55 H along → 1.19 m, 3.2 m; 0.72 s in the air
  through its own gravity), the dodge at LBA2's distances by direction (2.41 / 2.03 / 1.45 m; was 3.1), a third camera
  "Follow" (Settings → Camera; "עוקבת"), LBA2's view still the default. The cliffs' first stone and the old mill's
  stair-stones adjusted so the lower jump still climbs them.
- Evidence: QA.md "CONTROL-FEEL", docs/lba3-production/reviews/CONTROL-FEEL/. Not verified: the feel by hand, the
  playthrough segments 04/06/13/14 (they use the jumps); prologue's well-mite step flaky (2 of 3 runs FAIL here).

## Done after (PERF-ARRIVAL; status REVIEW, laptop NOT VERIFIED)
- No shader program compiles in play on any benchmark route at Low, Medium or High (was 19 in real play; perfbudget's
  check now passes unchanged): the shadow pass's depth programs warmed for every kind of caster (also those the shadow
  culling has switched off or merged, instance colours, every side × map: three's shared depth material re-picks its
  program only on a kind change), the warm-up frame lit first (three draws shadows with the previous frame's light
  count); the post passes (bloom, FXAA) and the behaviour menu warmed; a preset change warms under the tests' stepping
  too (engine/warmup.js, main.js warmShadows/warmMenus/warmGraphics/prepare).
- High arrival: no spike after arriving; its p95 was Zeelich's steady view (651 calls). Zeelich's and its islands'
  cloud puffs drawn in one call (engine/spritebatch.js): Zeelich 649 → 498 calls, arrival p95 652 → 501 (Medium 539 → 388).
- Startup: material cache keys no longer PNG-encode textures (engine/textures.js keyJSON): build 32–44 s → 18–20 s
  here; the benchmark prints the preparation's parts, the programs ready, parallel shader compile, and per route the
  programs compiled while measured.
- Evidence: docs/lba3-performance/PERF_ARRIVAL.md, results/perf-arrival.json, QA.md "PERF-ARRIVAL". Needs the
  laptop's benchmark (PERF_ARRIVAL.md §6).

## Done after (WORLD-80 step 1, WORKLIST #19; status REVIEW; measurement only, no world code)
- `tools/worldscore.mjs`: a similarity score per island out of 100 against the original's numbers (coast IoU 30,
  height 20, landmarks 30, objects per area 20; the twelve years' additions excluded), re-runnable after each fix
  (about 3 min here; `--from` rescores a kept dump). References as numbers: tools/worldscore/ref/ (`tools/lba2-islands.py
  --ref / --hamalayi`).
- Now: Citadel 77.5, Desert Island 39.6, the Hamalayi 27.4 (partial), Zeelich's islands 84.5–94.7, the Lift Dock 37.7
  (partial), Zeelich's terminal island n/a. Plan, ranked differences and batches: docs/WORLD_SIMILARITY.md; overlays
  and scores: docs/lba3-production/reviews/WORLD-80/.
- Next for WORLD-80: step 2, the Citadel batch (the west islet's dome, figure and ground; Bug Street's pair; the
  plateau's and the stone house's doors) → ≈ 85; then Desert batches A and B. Open for the user: should the Hamalayi
  follow LBA1's ledges; is the original's high façade (Desert, body 43) the School of Magic's face.
## Done after (SAVE-SLOTS, WORKLIST #29; status REVIEW)
- Six manual save slots beside the Autosave (`lba3_save_v1`, so old saves show as the Autosave; slots
  `lba3_slot_1`–`6`, the same snapshot plus time, play time and a small picture): Save Game in the pause menu
  (asks before overwriting; refused with a reason in a story scene, a fight or while he is down), Load Game on the
  title (Delete with a confirmation), Continue loads the newest, New Game replaces only the autosave, a full storage
  is said in words. No save-format bump; version not bumped.
- Evidence: QA.md "SAVE-SLOTS", docs/lba3-production/reviews/SAVE-SLOTS/. tests/saveslots.mjs PASS; save-migration,
  resume, menus, opening, chapter1, deaths, longsession, stability, controls PASS; zoe-resume PASS on rerun (one
  caught-sneaking FAIL); prologue 3 of 5 (the known well-mite step; base 1 of 2). Not verified: a real GPU, the
  desktop app (the picture's worker), pad/touch by hand, an independent review.

## Done after (MUSIC-2, WORKLIST #20; status REVIEW; needs the user's ears)
- The long-stay places play a playlist instead of one looping track (src/engine/music.js PLAYLISTS): town
  village ↔ Market Day, the open island island ↔ Sea Wind, Zeelich zeelich ↔ Cloud Gardens, the Desert Sea Wind ↔
  island, the Hamalayi the well alone. Each piece once to its end; outdoors a 20–60 s silence, indoors the next piece
  at once; arrivals at a random phrase start; a change of place crossfades from the old track's next bar line. Combat
  and cues unchanged. The same music now returns after 6–7 min outdoors (was 2:06–2:13).
- Three new pieces (tools/music/tracks/{village_b,island_b,zeelich_b}.py; 2:47–3:00; +7.3 MB), rendered with
  MuseScore_General_HQ from Ubuntu's archive (the osuosl download fails TLS here; see docs/MUSIC.md "Sources").
- Ducking: `AudioEngine.duck` was defined twice; VOICE-MIX's 0.5 never applied (0.55 was). Fixed: 0.5.
- Evidence: docs/MUSIC.md "MUSIC-2", QA.md "MUSIC-2", tests/music.mjs, excerpts docs/lba3-production/reviews/MUSIC-2/.
- To rebuild the new pieces: `apt-get download musescore-general-soundfont-lossless`, `dpkg-deb -x`, then
  `MUSIC_SF2=<…>/MuseScore_General_Full.sf2 tools/music/.venv/bin/python tools/music/build.py village_b island_b zeelich_b`.
## Done after (VALVE-STUCK; status REVIEW; harness only, no game code)
- Segment 04 stopped at the depot step. Cause: in the harness's `P.fight`, a throw aimed by the game at a different
  enemy than the one faced was never counted as a miss. Both enemies were behind the depot's fence, so the bot threw
  into the fence forever. A player was not stuck. Fixed in tests/lib/player.js.
- Evidence: QA.md "VALVE-STUCK", docs/lba3-production/reviews/VALVE-STUCK/. Segments 01–06 PASS in one chain;
  combat, containers, chapter2, chapter3, stability and worldfit PASS. Segments 07–14 not re-run here.

## Done after (LAZY-REGIONS + AUTO-FIT; status REVIEW; the user's two computers NOT VERIFIED)
- Startup builds Citadel (21 labelled steps with a paint between: world.js buildWorldSteps), the house, the well and the
  newest save's room and chapter areas; every other area (33 groups: interiors one by one, Zeelich, the underground,
  Desert Island, the Hamalayi, each island…) is built the first time it is needed — a door, an exit, travel, a chapter's
  start, a load, the benchmark — behind the black under a loading card ("Arriving at Zeelich…"), warmed there, and kept
  (src/game/regions.js; `game.rooms` builds on access as a safety net, recorded; `?allregions` builds all at startup).
- Story, travel, cast, containers, crystals, refill keys, doors and exits take their part of an area when it is built
  (decorations made once, NPCs placed from `pending`, the cast placement probed, a load's flags applied per area).
- The bake was stale since WORLD-FIX (the trees re-sculpted on every start): re-baked; tools/bake.mjs builds every area.
- AUTO-FIT: on an integrated GPU with devicePixelRatio > 1, Medium 1.0 and High 1.25 (MSAA 2×); one suggestion per
  preset when play stays under ~50 fps with the automatic resolution at its lowest (src/engine/autofit.js); the first-
  start pick and the player's choices kept. The benchmark's startup line lists the areas built at startup and since.
- Measured here (SwiftShader, interleaved): page load → title 46–48 → 24–25 s, build 10.7–10.9 → 4.0 s, shader
  preparation 34–36 → 19 s, JS heap after GC 128 → 60 MB (122 MB with every area built); first entry 0.2–0.9 s per area.
- Tests (one at a time): the listed set and playthrough 01–06 (one chain) PASS; first-run FAILs, each fixed or a known
  flake and passed on rerun: prologue (the well's mites), chapter4 (the cold-disc check made relative; the base failed
  it too), chapter8, timing, lazyregions (QA.md).
- Evidence: docs/lba3-performance/LAZY_REGIONS.md, results/lazy-regions.json, QA.md "LAZY-REGIONS + AUTO-FIT".
  Needs: the Intel UHD's and the Vega laptop's benchmark and startup (LAZY_REGIONS.md §8).

## Done after (HOUSE-FIX; status REVIEW; the user's report on build 169)
- Twinsen's house and the cellar audited room by room (play camera, overhead, wall elevations, a collider/walk audit);
  14 findings fixed in src/game/interiors.js (+ `dresser({ rack: false })` in props.js): the reading room's bookcases
  across its window, both beds the wrong way round, the reading chair facing the shelves, a curtain through the dresser,
  pictures behind a shelf and a curtain, the coat stand before the portrait, the hall's portrait in the air, the plush in
  the air, Arthur's desk under a curtain, the reading room's doorway onto the stairwell (moved to the divider's south end),
  the cellar's radio in the plate rack and its poster in the air.
- Spots, givers, the opening's marks and the camera kept; the opening's shots frame the same. Tests PASS one at a time
  (house, opening, prologue, givers, containers, zoe-resume, chapter1, camclear, stability, perfbudget); worldfit FAILs
  on the base too (LAZY-REGIONS). Evidence: QA.md "HOUSE-FIX", docs/lba3-production/reviews/HOUSE-FIX/.
  Not verified: a real GPU, an independent review, the user's eye.
## Done after (WORLD-80 step 2, the Citadel batch; status REVIEW)
- Citadel 77.5 → 84.9 (tools/worldscore.mjs, `--only citadel`; coast 90.9 unchanged, height 75.2 → 76.6, landmarks
  75.7 → 98.9, objects 62.3 → 63.4). Built in our kit from the original's numbers: the west islet's 19 m dome (the
  town's stone, blue tiles) and the 4.4 m robed figure, the islet's top at the original's height; Bug Street's pair
  (the north house S5 and a new south house S22, the old one house between them gone), the west street going round
  them; the plateau's door S2 and the passage's north door S51 as tunnel mouths in the north face, the passage's
  south door as a cellar hatch in the fort's yard, the stone house's upper door as a porch on the terrace: all shut
  ("Locked."). Nothing else on the island moved: the scatter decides on the ground, paths and houses of before.
- Evidence: docs/WORLD_SIMILARITY.md ("Citadel Island: 77.5 → 84.9"), docs/lba3-production/reviews/WORLD-80/citadel/,
  QA.md "WORLD-80 step 2". Not verified: a real GPU and the look on the user's screen; the optional coast pull (#6)
  and the terraces (#7) are not done. Next for WORLD-80: Desert batch A (the ground and the beach).

## Done after (WORLD-80 step 3, the Desert batches; status REVIEW)
- Desert Island 39.4 → 85.0 (tools/worldscore.mjs `--only desert`, now booting with ?allregions; coast 90.0 → 97.7,
  height 0.0 → 78.2, landmarks 15.9 → 88.1, objects 38.0 → 68.3). The ground is the original island's heightfield
  outside our places (the mesas gone, the beaches above the sea; Kesh, the oasis, the pump, the pier road and the dig
  on the old 5 m level, the camp, the glider field, the condenser hall and the post's pad at the original's ground).
  Built from the original's numbers in our kit (src/game/desertold.js): the School of Magic as the user settled it
  (the north-west stone mask with the door in its chin, the great hall in its pool with the Moorish arch, the plaza,
  bridge, pillars and blocks), S40 with its stoop and garden wall, the S28 tower, body 49's house, the two figures,
  the twin pillars and the old corral's fences, the walled compound, the gateway over the track to the dig, the S113
  hut, the islet's door and figure; every door that leads nowhere shut ("Locked."). Kesh's village not moved.
- Evidence: docs/WORLD_SIMILARITY.md ("Desert Island: 39.4 → 85.0"), docs/lba3-production/reviews/WORLD-80/desert/,
  QA.md "WORLD-80 step 3". Not verified: a real GPU and the look on the user's screen. Next for WORLD-80: the scorer's
  two steps for Zeelich's islands and the Lift Dock; the Hamalayi's 3–4 LBA1 spots (the user's decision).

## Done after (HEADING-LOAD; status REVIEW; the laptop's GPU ms NOT VERIFIED)
- What it does: the street's heavy Follow-camera headings draw less hidden work.
  - The grass, flower and tulip pools, and the tulip rows (`engine/viewinst.js`), are culled to the view in 8–9 m
    squares at the render.
  - The quay's and the original props' repeated props are merged with their quarter.
  - The cargo lift's static group is no longer `keep`. The boat, the ferry and the lift's parts are folded by texture.
- Counts at 225°: 213/921k → 189/854k. At 135°: 117/584k → 103/430k. Pixel A/B: 0 px in a turn; 1–58 px for the
  build changes.
- Tests: the 10 listed tests PASS.
- Trade-offs (far grass thinning, grass distance, tree detail distance) are priced in benchgpu and not applied: they
  need the user's decision.
- Evidence: docs/lba3-performance/STABILIZATION.md "HEADING-LOAD", docs/lba3-performance/HEADING-LOAD/,
  QA.md "HEADING-LOAD".

## Done after (HEADING-LOAD-2; status REVIEW; the laptop's GPU ms NOT VERIFIED)
- What it does: Zeelich, Desert Island, the Hamalayi and the Zeelich islands draw only what the view can show.
  - The islands' trees, bushes, plants and rocks, Zeelich's puff trees, rocks and crates, and the desert's shrubs are
    culled per instance in each pass (`kit.js cullInstances`). Zeelich's grass and flowers and the Hamalayi's
    backdrop peaks are culled per square (`viewinst.js`).
  - A region's terrain is drawn in 25-cell squares culled to the view (`terrain.js squares`). Citadel is unchanged.
- Mean main-pass triangles over a Follow-camera turn: Otringal 1201.5k → 480.1k, Knartas 466.1k → 283.0k,
  the desert 213.6k → 142.6k, Zeelich 310.5k → 247.9k, the Hamalayi 234.5k → 200.6k.
- Pixel A/B: 0 px on the same frame and over a turn in all five areas. Base vs build: inside the base's own
  run-to-run noise.
- Tests: 12 of the 13 listed PASS. zeelich-life fails 2 dialogue checks (Pelleck), on the base too.
- Trade-offs priced in benchgpu and not applied: the islands' trees coarse beyond 34 m; the Hamalayi's pines to 22 m.
  They need the user's decision.
- Evidence: docs/lba3-performance/STABILIZATION.md "HEADING-LOAD-2", docs/lba3-performance/HEADING-LOAD-2/,
  QA.md "HEADING-LOAD-2".

## Done after (SHADE-COST; status REVIEW; the laptop's GPU ms NOT VERIFIED)
- What it does: the street's per-pixel material work, with the same image.
  - Terrain: the grass tile read only where its colour is used (58–60 % of the street's terrain pixels are paving
    alone); the rock's world normal from three's view-space normal (3 fewer interpolated values).
  - Every lit material: a lamp is set up only where it can light the pixel; no indirect specular without an env map;
    the sun's shadow read only on faces toward the sun.
  - Output pass: the pixel itself read by index at full resolution; 2 square roots for the edge test instead of 5.
- Pixel A/B: 0 px for six of them on the same frame and over 72 frames of motion; the output pass's own pixel 15–40 px
  at 1 level (still), 8–36 px a frame, max 5 levels (motion).
- benchgpu: an "as before" line per change, 3 terrain diagnostics, 2 trade-offs (terrain sun without specular, opaque
  front to back) priced and off.
- Tests: drawcalls, perfbudget, display, chapter1, transitions, camfollow, worldfit, well-town, travel, zislands, desert-life, opening, house and combat all PASS (one at a time, this branch); perfbudget 0 new programs on every route.
- Evidence: docs/lba3-performance/STABILIZATION.md "SHADE-COST", docs/lba3-performance/SHADE-COST/, QA.md "SHADE-COST".

## Next exact task
Independent review of EQ-1 (tests/jetpack.mjs, the feel by hand with a pad and touch); then: Independent reviews of TY-3 (Desert Island) and TY-4 (Zeelich's street); then twelve years on for the Hamalayi.

## Resume
Saves made through the game's own Save & quit live in the session scratchpad (not in the repo; regenerate by
running the segments in order from a new game: 01 → 14, each with KEEP=<file> and the next with LOAD=<file>).
