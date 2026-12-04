> **1.12 evening: the weekly usage limit hit (resets 5.12, 14:00 UTC).** Three visual workers stopped mid-work, their work in local worktrees (not pushed): SKY-261 `worktree-agent-a5f8f1bb6bcb2cd47`, WATER-265 `worktree-agent-a03ea45dec93f8b8c`, VISUAL-266 `worktree-agent-aa9c9f11ab015a587` (lamps in rooms, the outline at close range, the Dino-Fly harness, cluttered talk shots). After the reset: SendMessage each agent id to continue (if the session survives), else re-create from their briefs; minimal tests (the user: save cost), then merge, release.

> **The stripes are the OUTLINE (the user confirmed):** CHAR-SHARP's outline shows as stripes round Twinsen's head at close range (talk shots): fade the outline out near the camera (by screen size/distance), or fix its shell offset at close range. Also the user asks: the water everywhere (other islands, and Zeelich with its own colours per planet) and the lamp light in rooms too.

> **Correction to the photo above (the user):** what is strange is the STRIPES AROUND TWINSEN'S HEAD in the close talk shot (the camera right behind him). Suspects: POPIN-240's ordered dissolve (discard pattern) left part-way on him at a near camera, the CHAR-SHARP outline shell at close range, or near-plane/depth fighting. Bisect with ?popin240=old and ?charsharp=0.

> **v193, the user's photo ("something strange"; the garden, a Worker talking):** the Dino-Fly's saddle/harness reads as loose flat pieces (a brown saddle flap, yellow-green plates) floating off its body near the head and back. Check which build of the harness is shown (DINOFLY-206's placeholder harness vs ORDER-94's harness model, polyrig94/dinoflight94) and attach it to the rig properly, or hide it outside the flight. Also the talk camera sits right behind Twinsen's head, filling a third of the frame.

> **The water (the user's photo, v191, a Citadel beach):** the clear shallows look fairly good; the deep part doesn't match: the old painted white wave streaks over flat blue. Make the deep water uniform with the shallows (the same caustic/sparkle family, softer and fewer streaks, a smooth depth gradient, no hard band where shallow meets deep). Also the shore line follows the terrain's polygon edges (stepped corners): soften it.

> **BUG (the user, 1.12, v191, chapter 2):** talking to Lulu in the square plays the boats scene: she talks as if beside Arthur, Arthur answers (off-screen, by the boats), and Twinsen speaks as if at the boats. The scene's talk is picked by the speaker, not by where they stand: gate it on Lulu's/Arthur's place (both present and near, or the harbour room/spot), else Lulu's own square line. Find in story/chapter2.js (or ch2 text c2_lulu*/c2_ar*), check Lulu's cast spot in the square in chapter 2 (maybe POPIN-240/giveBack or a cast round put her in the square while her talk stayed the boats one).

> **Kids sound 40 (the user, 1.12):** Lulu ('sarah'), Tim ('jessica') and other children's dubbed lines sound adult. Now, no credits: a playback pitch/formant lift for child speakers (voice.js, per speaker: e.g. +3–4 semitones with a shorter duration, tested by ear-proxy and the mouth timing). Next month (credits renew): re-cast the children with young voices and re-render their lines.

> **The user's answers (1.12 afternoon):** (1) the lid's misses before it opens: no matter (keep 3) · (2) the weak hinge's orange: no matter (keep) · (3) the cliffs' look line: keep · (4) Nara's menu: like every shop's list · (5) the lighthouse windows' views: no · (6) Quick Setup distance: 2 choices (Near/Far) · (7) rename Subtitle Size → Text Size: yes · (8) the water's wet line: keep it · (9) the sharpen-at-125% option: no · (10) the 443 notches: yes, do them. **And: "in the new versions the water isn't much better"** (on his real GPU): the clear look shows mainly at the bay; raise the harbour floor (approved), make the shallows/colour/transparency read much more strongly, and judge from his usual views (the harbour, the quay, the beaches); compare with the remix screenshots he sent (clear turquoise over a visible seabed).

> **v191, the user's photo (Citadel, the archery wall walk, Athletic):** the figure in the middle (Twinsen?) wears a floor-length blue robe whose hem fades into a see-through blue glow, the feet gone. Suspects: POPIN-240's dissolve stuck part-way on a character, ORDER-96's clothes touching a look they shouldn't, or the water/lamp terms on a character material. Bisect with ?popin240=old / ?lamp252=old / ?water260=old. (4.12 night, after v220: POPIN-240's fade is an ordered pixel discard (characters.js uFade240), holes not a glow, so an unlikely cause; no speed/after-image trail on Athletic in the source. Next: reproduce on the archery wall walk in Citadel with a robed figure, then the bisect above.)

> **Talks start with a delay with some characters (the user, 1.12, on itch):** likely the dubbed line waiting for its voice pack (assets/voice-el packs fetched on first use; engine/voice.js dubOf/packBytes) before the box shows. Fix: show the text at once and let the voice join, and prefetch the packs of nearby speakers / the chapter's pack on arrival; measure which speakers lag on a cold cache.

> **Vesk's harbour speech shot (the user's photo, 1.12: "look how cluttered this shot is"):** Vesk is tiny in the middle, behind a signpost pole, the ferry board, a lamp, a luggage cart, a bench, and a townsperson's head fills the right foreground. Reframe that talk's camera (closer on Vesk, a clear line of sight, the foreground listener out of frame or behind), and check the other speech/cutscene shots in crowded places the same way.

> **The well lid (the user, photo, v188, not urgent):** the two halves standing up on both sides look odd and leave no side to climb in from. His idea: the two halves hinged together, folding like an accordion to ONE side (the far side, away from where Twinsen stands), leaving the near side open. Fold this into APPROVALS-1's lid work (its WIP 6aa21ceb has the back half lifting away, the front hanging under it).

> **CRITICAL FIRST (P264):** fullscreen → exit → fullscreen again = black screen and crash (v187). Suspect MENU-BTN's fullscreen pause or the resize/context-lost path; reproduce, fix, release.

> **1.12 afternoon (tokens nearly out): where things stand.** v187 live on itch (RELEASE-187.md). Merged after it, not yet published: the local agent's clothes (ORDER-96) and strider/harness models (ORDER-94, not wired), WATER-260 (off; approved ON, then the harbour floor raised, then Desert/Zeelich water), status P260–P263. Running in worktrees (merge each when it reports; their branches are local only): APPROVALS-1 `worktree-agent-ac19305d93dd879f9` (lamps ON with a hint of blue, puzzles 206/207 ON, the lid opens AWAY from Twinsen; WIP 6aa21ceb), APPROVALS-2 `worktree-agent-a52ee1cd448eb8807` (Quick Setup ON before the film, opening on Start; sewers quest ON and 20–30 min), CRIT-263 `worktree-agent-aa1598aae8550626d` (chapter3 cock kick-back regression, the valve heart on a solid, ui-p92 resident by the tap). Then: water ON + harbour floor, the sky P261/P245, Desert/Zeelich water, the sharpen-at-125%-Scaling option, wire the strider/harness; a release round and v188. The user pastes ORDER-97 (black square) to the local agent. Memory: one browser per worker at a time.

# Next session — where we stand and what comes next (written 17.11.2026, updated 18.11)

> **Publishing cadence (the user, 26.11):** publish a new version only after 10 small fixes or 5 big ones have been approved, or when the user asks. Don't publish after every approval (it wastes tokens). Keep a running count in OPEN-TASKS.he.md.

> **Every fault found is fixed across the whole game (the user, 26.11, repeating 23.11):** a reported spot is only the example; sweep every region, chapter and object of that kind, and list the sweep.

> **Twinsen's hair: do not touch (the user, 26.11).** The spline ponytail with its brass tie (default since 23.11) stays as it is; no hair candidates, no questions about it.

> **The user's main checklist is `docs/lba-maturity/CHECKLIST.he.md` (26.11: "that's what matters to me")**: the app's side panel has no task section, so the file is turned into `CHECKLIST.html` (`python3 tools/checklist-html.py docs/lba-maturity/CHECKLIST.he.md docs/lba-maturity/CHECKLIST.html`) and the HTML is sent with SendUserFile **with display: 'render'** (an .md does not open in the panel) (the user wants it shown open, 26.11) and shows under Outputs there. Update it (and re-send it) whenever something opens, finishes or waits for the user; keep the TaskCreate list in step too. **PUBLISH TO itch.io ONLY (the user, 29.11 evening: "itch.io matters most … let it be only there, the rest is duplication"): no more game publishes to the artifact; an approved release = the full round, then the `[itch]` commit; check the run with actions_list. The game artifact stays at v180 (1795977105-a087).** **Always keep 2 workers running (the user, 29.11: "add another agent so there are always 2"): when one finishes, start the next queue item.** **The artifact page is NOT secondary (the user, 29.11: "where is the updated checklist, it isn't in the artifact"): after every checklist change, republish `CHECKLIST.html` as index.html to the artifact "LBA3 צ'ק ליסט" (slug 98d80407-2559-4868-8915-406317b81b85, https://claude.ai/artifact/KsgUvrHqD21dbJrMarozzx; base_version from get_artifact) with publish_files.**

> **The user's checklist page (26.11):** `docs/lba-maturity/checklist/index.html`, published as artifact slug `98d80407-2559-4868-8915-406317b81b85` (https://claude.ai/artifact/KsgUvrHqD21dbJrMarozzx, version 1795682265-bf5c). Update its data array (and the 'since version' counters) whenever OPEN-TASKS changes, with a cheap edit_version / publish_files of that one file.

> **Start here: `docs/lba-maturity/HANDOFF.md`** (25.11, after v170; updated 26.11 after v171): the ordered handoff (state, next tasks, the local agent, how we work). The worker preamble is `docs/lba-maturity/AGENT-PREAMBLE.md`.
- **29.11: v179 published (artifact 1795946818-dd18 = next base_version; 238 own files) + itch via [itch]**: the night's work (well #71, real voices ch1-2 in 18 packs, Vesk, Sunbridge, dialogue 1-4, STUCK-190, FIX-195, puzzles 182, CHARS-175, NPCS-179 + Gleb, run, controls, PERF-167AB, the user's approvals: new light 0-1, new opening, chars168, lifts69, citadel72, desert73, bu70, zeelich29). Test round RELEASE-179.md: 16/18 PASS (path-ends: 5 Zeelich gaps from zeelich29's east street, not on the main path; programs-in-view: 2 known). ElevenLabs + Piper credited (disclaimer, THIRD-PARTY-NOTICES). Not in it: perf200, light-spec P201 skies + stage 2.
- **Working mode (the user, 28.11 afternoon):** several fixes in parallel, then ONE new version with all of them (web page + [itch] together). Running: VOICES-161, PERF-167 (read-only analysis), FIXES-28-11 (faces P151, reach P162, Zoé's room P166, title music P156, the lamp corner P149).
- **v178 published 1795877889-ba61 (28.11) = next base_version** (+ itch): P155 the bloom's NaN guard (the local agent's fix-p155).
- **v177 published 1795877145-b521 (28.11) = next base_version** (+ itch [itch]): P154/P164 Arthur's radio in chapter 2 (the local agent's fix-p154). Unmerged: the cloud worker's own P154 branch (pendingTalk, keepsHome, a game-wide one-place guard) — review later; the voices worker (VOICES-161) was lost to a restart: restart it. wave4 suite to rerun.
- **v176 published 1795821012-3d16 (27.11 night) = next base_version** (+ itch via [itch]): P152 (chapter 2's morning at the well, the absent-speaker guard), P150 statue (arm at his side), the itch stamp fix. URGENT next: P154 (chapter1 suite's Arthur radio talk never starts; check whether players hit it).
- **Pilot auto-upload (27.11):** a commit message with `[itch]` on this branch pushes the English-only pilot to itch.io (.github/workflows/itch-pilot.yml, secret BUTLER_API_KEY). Add `[itch]` whenever the web page is published (the user's rule: always up to date). Never `[build]`.
- **RULE (the user, 27.11): always keep the artifact up to date** — publish after every merge of approved work (this replaces the 10-small / 5-big cadence). **v175 published 1795784924-04be (27.11) = next publish base_version**: v174 + the night's work (P142 room flicker, PATHS-140B + P141, CPU-RELIEF/CPU-eco, FEET-66B), SMALLFIX-27-11 (79 inside-out parts, isle feet, #67 tests), the title "The Awakening – a fan-made LBA tribute". Known in it: 4 isle slides now end against new isle obstacles (2 cost a life) — the fix is in wip/smallfix-27b.patch.
- 27.11 midday: STOPPED for the user's token limit (resume after the reset). Four workers' unfinished work saved as patches in docs/lba-maturity/wip/ (README there): Zeelich #29 + stairs P139a (both picked by the user: default, keep enriching Zeelich), #30 camera, P145 lighting, SMALLFIX-27B. Merged today: night work, SMALLFIX-27-11, the title "The Awakening – a fan-made LBA tribute" (#21), the itch.io pilot kit (PILOT.md, tools/itch-build.mjs, cover image). Counter: 4/5 big since v174. Deferred by the user: #68 Twinsun islands (ORDER-81 first), #69 lifts/platforms, #70 Temple of Bu + singer's pad. Rerun inside-out after merge (crashed under load).
- Night 26–27.11 (the user: "מצב לילה"): after v174. Running: PATHS-140B (isles + P141 + 5 questions), CPU-RELIEF (P137, keep shadows), FLICKER-142 (interiors). Next when a slot frees: #66's 122 remaining (approved). Already-approved fixes are merged; anything with a visible choice waits for the user's pick in the morning (sheets ready). No publish at night unless only approved fixes reach the counter. End of night: ONE full test, a morning summary. DONE 27.11: all four merged (FLICKER-142, PATHS-140B, CPU-RELIEF, FEET-66B); 14 suites PASS on the merged head; MORNING-27-11.he.md; picks pending.
- **RELEASE TARGET (the user, 24.11): full public release 31.5.2027, 30 years after LBA2.** Content complete 31.12.2026, content freeze 15.3.2027, 1.0 RC 1.5.2027, final freeze 17.5.2027. The private-tester exe is a step on the way. See RELEASE-2027.he.md.

- 24.11: **v150 published (artifact 1795502470-33c4), 214 own files**: the code is BUNDLED for the artifact (tools/bundle-artifact.mjs, rollup, three.js external via the import map) and published as src/main.js; the other 298 src files were removed from the artifact. New src files are fine again (the bundle absorbs them). PUBLISH NOW = `sh tools/stamp-build.sh`, `python3 tools/artifact-page.py <page>`, `npm i --no-save --prefix tools rollup@4` (once), `node tools/bundle-artifact.mjs <out.js>` → send src/main.js = the bundle + changed assets/css/build-stamp/index.html, and `remove` any newly bundled src path (≤256 paths per call). Bake check: fingerprints/voice worker strip the bundle's name$1 renames (sculpt.js unsuffix); all regions + all characters gave the same 81 hits / 43 misses as the modules (the 43 are a stale bake — rebake with tools/bake.mjs some time). Tests that import modules by URL need the module tree served (test with GAME_URL on the module server). v161 1795546972-079a (wall relief). v162 1795558216-0c50. v163 1795596380-7a3c. v164 1795596908-006b (wave 6). v165 1795598523-531d. v166 1795607248-689e (wave 3). v167 1795611120-b9f6 (wave 7 + keys/clover). v168 1795612830-95ce (Zoé almond-s, wave 7 in the ending). v169 1795615462-23a5 (walkable plank bridges). **v174 published 1795724538-0620 (26.11, evening) = next publish base_version**: v173 + P136 paths (12), P137 Auto never paces to 30 (seven quality rungs), P138 Hebrew speaker name on the right (subtitles, radio, dialogue tag), smooth rock/paving edges default + Knartas earth patches, P140 Citadel paving and lawns (+ the isles' patch kerbs, gated on the rock edge), #66 feet on drawn surfaces (173 places), #24 flags.ch_t chapter start times. Checks: worldfit PASS after the last merge, path-ends PASS (P136 merge), autoquality PASS, + each doc's suites. v173 1795698735-32af: v172 + chapter 7's vent ring (default), the ending film (#13), Knartas's huts + zeppelin + palette + quiet granite, the quiet rock game-wide, P135 paths (6), smooth lawn edges (default), the guards' rifle charge sound, Knartas hut floors' z-fight fixed. Checks: worldfit PASS, opening-tutorial 48/48, walkers 37/37 (+ the suites in each doc). v172 1795681304-c03b (26.11): v171 + the drone's charge-up sound (DRONE-CHARGE-SOUND.md, the user approved after listening) + the soundfont notices file. v171 1795680746-f8e8 (26.11): v170 + the small fixes (#59 crystal, #62 plate over lock, #64 lettering + Hamalayi arch steps, #45 room names), #65 wave 4 gaps, #58 a + c + the Citadel depot heart on by default (`?fight58=none` = old), all picked by the user 26.11. v170 1795635920-1400 (25.11): v169 + H-15 the Francos' dig, CLOVER-BALANCE option A (Mila/Arthur/Pippa kashes too), wave 5, wave 8, DEPTH-LOOK e+f on by default (painted relief, wall normals on all five), Zoé almond-m, the ORDER-70 small fixes (Hebrew mode caption, stronger "?", the lane line waits for the pipe jump). All approved; the branch head = what is published. Nothing being built now. v165: v164 + wave 4 (the user approved; Raph outside the bar, no timed gust, random signal). v163: the user approved P127, P128, the School sill, waves 1–2 and v162's changes; v163 = branch f98766f5 + the P130 opening fix. (Earlier:: TESTER-FIXES only, built from f58bfd95 (v161) + the tester branch 63247483, NOT from the branch head.) **The branch head holds unpublished work waiting for the user's pick: waves 1–2 (#38, #39), P127 crew + Arthur (#36), P128 crystals (#37).** Until the user approves them, publish from a scratch worktree of the last published tree plus the approved merges only. assets/bake.bin is published as assets/bake.wasm when it changes.
- 24.11 morning: v149 published (artifact 1795499284-7f8e, **512 of 512 files — the limit; fold before adding any file**): LBA3-RUN waves 1–4, the Second Shift 1+2, P112 lawn edges, ARM-NAN. The user kept P112 and all Second Shift part 2 picks (A); Kell/Irsa later lines to be wired. Next publish base_version 1795499284-7f8e.
- Night 23–24.11 (the user: "night mode until 08:00 Israel time" = 06:00 UTC): LBA3-RUN wave 3 (controls with P115, sound) running, then waves 4–5 and FINAL.md; the Second Shift part 2 running; queued P112 straight kerbed lawn edges game-wide, P116 overhead remarks for minor residents. Visible changes built tonight stay behind switches / listed for the user's morning picks. Not published (LBA3-RUN).
- Night 22–23.11 (the user: "מצב לילה"): v144 east shore reverted. Running: HAIR-BACK (options for the user), WALL-TEX (options for the user), CAMERA-NIGHT-2 (the yard talk shot behind the LIGHTHOUSE signpost; Follow entry jumps). Visible world/character changes wait for the user's pick (P107). End of night: ONE full test, a morning summary. v145–v148 published (v148: the user's picks — spline hair with tie, the fort's stone walls, JOINTS-BLENDER 8). Next publish base_version 1795409254-77a7.
- 22.11: v138 Far camera default (P100), v139 P101 whole-refresh limits + GC-STREET, v140 PACE-ALL (new file src/engine/pace.js: **511 of 512 files — one left**; fold a small module into a neighbour before adding another). Running: FLAT-TOWN (P103, the town flat + edges as walls), SHOP-UI (P104). Next publish base_version 1795360563-d9e1.
- 22.11 day (v129–v137, fixes only; P97/P98: local agent paused, no test per version): v129 FIX-WORLD, v130 CAM-FIX, v131 FIX-PASS 2, v132 P42 streets/walls (harbour kept by the user), v133 PLOT-CONSISTENCY (16), v134 CAM-FIXTOP, v135 NAMES-1, v136 STREET-CPU (preStep), v137 FIX-PASS 3 (Ferro's coins, arrival units in steps; arrival-steps Zeelich shadow 105 ms under load). Running: GC garbage on the street. Then ONE full test. Next publish base_version 1795350099-7152.
- Night 22.11 (v124–v128): v124 P90 follow-ups (ch14 B-8s, Ballastra end card, Wenna); v125 OVERLAP-3 (Ballastra 128 → 0, Corla talkAhead, P58 arch 8.2 → 3.8 s, harbour bollards); v126 HARBOUR-BRINK (slidetraps 5/5); v127 CAMERA-NIGHT (camclear 47/47, camfollow 31/31, CAM-EASE); v128 GPU-TIMER-KA (Auto guarded against the keep-alive's GPU reading; desktop order 65). QUAY-HP: the 2 life on the quay was a probe on a roof, no change. The full test (FULL-TEST-22-11.md) running at the end of the night. Next publish base_version 1795313215-7613.
- Night: TEST-DEBT merged (well-town 32/32, world-consistency 37/37, 06-zeelich from base-05 PASS, slidetraps Citadel house corner fixed via world.js rocks; harbour strip + camclear ch10 filed). world.js awaits the next publish. Running: WORLD-POLISH-3 (+ harbour strip), COMBAT-30 (dodge at 30, follow-through), CAMERA-NIGHT (after-talk Follow, camfollow, single-frame steps).
- Night 21–22.11: running P94 (30 FPS feel), TEST-DEBT (well-town, slidetraps, world-consistency, 06-zeelich fixture, fps30 D), WORLD-POLISH-3 (Ballastra coplanar 128, Corla talk reach, P58 leftovers). v120 = P92 UI + HE infinitive prompts, after hebrew + ui-p92 rerun. Full test at the end of the night.
- v118 (21.11): P93 depot, P90/P91 story and dialogue, P58-HW station occluders published (opening-tutorial 43/43, dialogue-check PASS). Running: P94, P92, P95.
- v116 (21.11): P65-2 overlap fixes (Hamalayi, desert, isles) published. P90+P91 narrative worker started; P94 (30 FPS feel) queued after SMOOTH-1, local order 62.
- v115 (21.11): FACE-3 (sign/Corla/Fixed-Free talk shots) + the P91 four dialogue lines + P92 Kell lift labels published. fps30 D fails only in the full run (also before the merge: order-dependent). P93 depot worker running.
**21.11 09:58: v114 published** (artifact 1795255077-5964): P88 — 30 FPS counted in refreshes (the 33.33 ms grid drifted on the user's 59.9 Hz screen). Running: P65-2 overlaps, FACE-3 (both cloud workers; FACE-3 also edits main.js — merge with care). Local: order 60 (60.0 FPS30-PRESENT first).

**21.11 08:54: v113 published** (artifact 1795251266-3bea): P87c — the off-the-wall slate/sand repaint only when their content changes. Night queue empty; waiting on the user (GTX 1050 runs, play judgements) and the local agent (order 57 JOINTS-BLENDER).

**21.11 07:01: v112 published** (artifact 1795244501-57a8): P87b — textures.js cloneTex at 13 first-visit clone sites; 4 canvases (2.5 MB) no longer re-sent on revisits. Next candidate: offwall.js repaints Desert Island slate/sand (2 MB) after almost every area build.

**21.11 05:05: v111 published** (artifact 1795237541-4549): P87 ARRIVAL-2 — draw-batch units yield after 4 ms, texture array without a copy, the twin clone no longer re-uploads Citadel (first frame back 91→48 ms, 5.7 MB→536 KB). arrival-steps 12/12 on a quiet machine. Open: other texture clones (interiors, architecture, props-esmer) unprobed; real-GPU numbers.

**21.11 04:07: v110 published** (artifact 1795234031-30ec): P86 FACE-2 — the dialogue camera favours the speaker (head 73→131–134 px), Twinsen's face seen, expressions carried by head and chest (FACE-2.md). P87 ARRIVAL-2 still running.

**21.11 night: v106–v109 published** (v109 = artifact 1795226187-b9be, 510 files): P80 puzzles phases 1–2 (8 puzzles reworked), the dialogue pass on the new text, JOINTS-BLENDER 5–7 (the local agent), P83 9–10 (Tali's court behind the School, Zeelich Spaceport through a terminal), travel.mjs 27/27. POLISH-SWEEP: no defect; HIDDEN-TRIS (cloud + GTX 1050): no fix. Next: P86 FACE-2, P87 ARRIVAL-2.

**20.11 evening: v105 published (artifact 1795204218-822c, 510 files)**: FULL-TEST done (FULL-TEST.md: every suite and the chain 01→14 green or known); fixed: Sefa's empty dome after chapter 13 (balances.js cast), Pema and the ship's Board prompt, Copy diagnostics; P83's story decisions 1–6 (the bore's rule, "What we know" in the journal, the stop's days, the vehicles, the opening caption, Gilbert's charts). Next in order: P80 puzzles, then P83 9–10 (the School with Tali's court, Zeelich Spaceport), FACE-2 proposed. Local agent: orders 57 JOINTS-BLENDER, 58 POLISH-SWEEP, 59 HIDDEN-TRIS-HW.

**20.11: v104 published (artifact 1795169723-2ded, 510 files)**: REVIEW-TASKS 2–6 (EXP-3 chapters 12–13, VESK, TUT-MYSTERY,
MILLS, MIDDLE-VARIETY), P81 (all four scenes, campaign pass, revisits), JOINTS-BLENDER steps 1–4 (the local agent).
Next: THE FULL TEST (FULL-TEST.md: REPAIR-PASS phase 6 + P79), then PUZZLES (P80). The local agent continues
JOINTS-BLENDER (sword, landing, walk-to-stop, pickup).

**20.11: v103 published (artifact 1795160743-bd29, 509 files)**: STORY-FIX, DIALOGUE-2 (with FRESH-EYES), FACE-1 gaps
and brows for 41 characters, BOOT-FAIL (P73), FPS30-SMOOTH (P70: footsteps, two 60 Hz steps at the 30 limit, blur off),
PERF-ARRIVAL (P67 phase 5: arrival preparation in slices). Next: REPAIR-PASS phase 6 = the one full test at the end (the
user, 20.11: minimal tests while working); then the paused REVIEW-TASKS 2–7 (EXP-3.md has task 2's design). Waiting on
the user: Frame Rates benchmark (GTX 1050, AC and battery), the story issues S-1…S-9 (DIALOGUE-2.md).

**19.11: STORY-FIX merged** (plan item 4; STORY-FIX.md, story-fix.mjs 15/15): Dallan/the dock guard, chapter 8's
shelters vs the cart, Gilbert "Grandpa" (Arthur's name for him), the hostel cook and foreman, Kesh's after-vent lines.
Open for the user: Vesk's "three days" in chapter 8 vs chapters 9–10; dl_carving's "second tick" (left). Not yet
published (with PERF-ARRIVAL, then phase 6).

**19.11: v102 published (artifact 1795068384-abbc)**: CAVE-LOOK (P69: Tralu's cave reads as a cave — rock walls, ledge,
light pools). No worker running. Waiting on the user: the Frame Rates benchmark, play at 30 with F9, a look at the cave,
faces and the tutorial's markers. Open from CAVE-LOOK: the floor busy/dark, the guard house olive under the key light.

**19.11: v101 published (artifact 1795066979-494f, 509 files)**: FPS30 (P70: the 30 cap holds — a grid of due times,
Frame Rate 30/60/Unlimited, Auto on the chosen budget, Pause → Benchmark: Frame Rates), CAVE-STAIR (P69: the rock, the
stairs, the landing, the cave's defects), BAKE-URL (the artifact now loads its baked geometry, bake.wasm). Waiting: the
user's Frame Rates benchmark (plugged in / battery) and play at 30 with F9; CAVE-LOOK (the cave's interior) running.

**18.11 (evening): v100 published (artifact 1795025443-0d2c, 509 of 512 files)**: TUTOR-TARGETS (P67 ph. 2), HE-FONT
(P68: Rubik's Hebrew, the minimap stays right), FACE-1 (P67 ph. 4: expressions, gaze), CHAR-FORM (P67 ph. 3: Twinsen's
and Zoé's body form). Running on worker branches: CAVE-STAIR (P69, Tralu's cave and its stairs: the user — "a rock at the
entrance, the stairs in the air, inside everything is weird") and FPS30 (P70, phase 5: FPS30-BRIEF.md). Merge each when
it reports, then v101.

**18.11 (later): TUTOR-TARGETS done** (REPAIR-PASS phase 2, TUTOR-TARGETS.md; tests/tutor-targets.mjs 14/14): the
opening's things marked in the world (gold marker, edge arrow, where line, Zoé's reminder). Not yet published (v100 with
the next batch). Next in REPAIR-PASS: CHAR-FORM + FACE (phases 3–4), then performance (phase 5).

**18.11: v99 published (artifact 1795020976-8069): MUSIC-LBA (P56) and OVERLAP-SWEEP (P65, the user's Mill Lane landing
and the sweep's fixes; its remainder listed in OVERLAP-SWEEP.md) merged — both stopped early by the spend limit, merged as
committed; the music needs the user's ear (A/B clips in captures/music-lba/ if made). Next: the repair pass of 18.11.**

**18.11: v98 published (artifact 1795019513-c498, 508 of 512 files).** Merged and in it: everything listed below under
"Merged since v97", plus HE-LTR (P54), WEAPON-SWITCH (P60–P61), SPACEPORT-3 (P62–P64) and the 30 FPS option (P66).
Still open from 17.11: OVERLAP-SWEEP (P65, branch worktree-agent-a85740641e227748f, unfinished) and MUSIC-LBA (P56, branch
worktree-agent-a801f1aa8c8b49a35, unfinished) — resume them by message (SendMessage) or read their branches. Then the
repair pass of 18.11 (REPAIR-PASS-18-11.md; TUTOR-TARGETS paused on worktree-agent-a97564ea1b7a0bbe5). The user (18.11):
low on credits — keep tests minimal; artifact only.

The user, 17.11: "let's do all the fixes I wrote so far, I think the tokens are running out, and then a plan to continue".
Read this first, then `status.md` (the playtest inbox P1–P65), `WORKPLAN-2026-11-09.md` and `tools/testlab/CLOUD_ORDERS.md`.

## Standing rules (unchanged)
- **The user, 28.11: messages written for the user to send (testers, posts) are in the FIRST PERSON SINGULAR ("I"), never "we"/"us"/"our team": it is one person making the game (with Claude), not a team.**
- **The user, 28.11: "when I send notes, don't put them at the top of the list; what already started and is running — finish it."** New notes go to the END of the queue (logged as P-rows, in the checklist). Never pause a running or started worker for a new note. A paused worker resumes before any new job starts.
- **The user, 28.11 (story): "not every question needs an answer; some things are better left as an open question."** Keep some mysteries unexplained on purpose (e.g. how Vesk's mother crossed to Zeelich before the shuttles; his father's people stay unnamed). Workers don't fill every gap or over-explain; list a gap for the user only when it blocks play.
- **The user, 28.11 (again): "keep all the rules we agreed; don't test every small thing; save tokens."** At most 2–3 workers at once; each worker runs ONE suite that covers its change, once (plus dialogue-check when text changed); one full test round before a release, not per worker. Every worker prompt says so.
- **OPEN-TASKS.he.md (the user, 24.11):** the open-tasks table for the user. Update it whenever a task opens, finishes or waits for the user.
- **PC only (the user, 24.11):** the game is for a desktop PC. The user opens it on a phone only to look at visuals, not to play. Do not spend work on phone/portrait framing or touch controls.
- **The user, 20.11: keep tests to a minimum while working; one full test of everything at the end.**
- **The user, 22.11: "don't test every version, it's unnecessary."** Publish fixes without a test round per version; a worker runs only the suite its fix touches; one full test at the very end, after the fixes are done.
- **The user's machines (as of 22.11):** the home desktop — GTX 1050 (the local agent's machine, paused); a laptop with Intel UHD 620 (59.9 Hz); **the work computer** — Intel UHD Graphics (0xA7A8, D3D11), a **100 Hz** screen, 1745×937 at dpr 1.1, Chrome 157 (the user, 22.11: "it's a computer at work"; its benchmark is P101). Name the machine when quoting a result.
- **The user, 22.11 (P107): visible world changes are shown to the user change by change (before/after pictures) and kept or brought back by their choice.** Don't ship a batch of world changes unasked.
- **The user, 23.11: "ask me about every big decision" (כל החלטה גדולה תשאל אותי).** Workers stop at big choices (a new place/mechanic, restaging a key scene, the finale, replacing content, a new default) and list them as "Decisions for the user" with options and a recommendation; the coordinator asks the user before anything is kept.
- **The user, 23.11: "every fix must hold across the whole game, not at one spot — e.g. the elephant…" (כל תיקון… על כל המשחק ולא נקודתי).** A reported fault is fixed at its cause for every case of it: all bodies/variants that share it (all Grobos, every NPC with that pose), every region with the same construction, every shop/panel of that kind; the report lists the sweep (how all cases were found and checked).
- **The user, 23.11: "why so many tests? reduce the tests" (למה כל כך הרבה בדיקות? תנסה לצמצם).** One targeted test per change (the suite that covers it), run once; no re-running a suite a worker already ran on the same code; no both-cuts / both-orders / twice runs unless a result is in doubt; broad sweeps only in the one full test at the end.
- **The user, 22.11: the end goal is an installable game (an .exe); the artifact is for trying it live now.** Until the user asks for the exe, the artifact-only rule stands (no downloadable builds). The exe = the same game in the Electron wrapper (the earlier desktop build, 0.49.0-win): no 512-file limit, saves to a file, its own Chromium flags; the WebGL frame pacing behaves the same (P96 was seen in Electron too). The 512-file limit is the artifact's only: when it binds, bundle the modules at publish (a build step), not cut features.
- Replies to the user in Hebrew (their app may show them translated: if they paste English back, that is why).
- The artifact only: **no downloadable/desktop builds** until the user asks (no `[build]` in commit messages).
- Every user report or wish → a P-row in status.md the same day; the user is told where it went.
- Every new English player line gets its Hebrew the same day (`src/game/text/he/<file>.js`, then `node tools/he-bundle.mjs`;
  dialogue-check fails otherwise). Only the TEXT is right-to-left in Hebrew (HE-LTR).
- The artifact holds at most 512 files (~507 used after v97 + chapter 11): pack new modules; Hebrew costs nothing.
- No spoilers past chapter 2 in replies or pictures; expansion pictures are team-only.
- Never commit LBA1/LBA2 files; label results "Automated runtime only"; old saves must load.
- The machine is shared: at most 2–3 workers at once (5 at once crashed every test run on 17.11).

## Merged since v97 (not yet published — publish v98 after a test round)
Zoé's office eased (P51) · the gauge strip's own look (P53) · HOSTEL-CUT-2 (P50) · the sound hint on the title (P55) ·
the dialogue box narrower and centred (P57) · the cut home after "Let's go home, Zoé" (P59) · EXP-2: the expansion's
chapter 11 · AUDIT-FIX-v96 (P49 quay paving, P52 the bore's grating, z-fighting 38 → 0, the chain runs 15/15 unaided,
camera crowns, Hebrew wording, KNOWN-FAILING.md).

## Workers that were running at the end of 17.11 (their branches: worktree-agent-*; merge each when it reports)
| Job | What | Doc |
|---|---|---|
| HE-LTR (P54) | Hebrew: only the text RTL; layout, order and arrows as in English | HE-LTR.md |
| MUSIC-LBA (P56) | original pieces in the spirit of LBA1/2, a recurring theme; A/B clips for the user | MUSIC-LBA.md |
| WEAPON-SWITCH (P60, P61) | comfortable weapon switching; Arthur's Pocket Set understandable | WEAPON-SWITCH.md |
| OVERLAP-SWEEP (P65) | every region and room: interpenetration, z-fighting, sunk/floating, decks into terrain | OVERLAP-SWEEP.md |
| SPACEPORT-3 (P62–P64) | Doran's errand before the spaceport and reliably at the ship; the terminal gate on the right side; the pad alive | SPACEPORT-3.md |
If a worker's branch exists without a report (the session ended), read its last commits and its doc's resume point.

## Open with the user
- P58 "Twinsen hidden" at the station: not reproduced — needs the spot (F9 shows the numbers) or a picture of where he stands.
- F-7: a note on data derived from the originals (assets/lba1, assets/lba2/islands, desert-layout.js) before any public
  release — the user's decision.
- The user's own play of the whole game (none yet) and their ear on the music (MUSIC-LBA's clips).

## The plan to continue (in order)
0. **Queued by the user (20.11), not to be forgotten: PUZZLES-BRIEF.md (P80)** — after REVIEW-TASKS-19-11 and the full test.
1. **Finish the five jobs above, test together, publish v98** (artifact only).
2. **Expansion**: EXP-3 = W-4 (the harbour warehouse, the House of Balances) and chapter 12 `balances` (EXP-PLAN-2.md §3,
   resume points in its report); then chapter 13 `survey` (the way home, the parked OG-2); then the network's expansion
   steps (bring OG-6/NW-1 back to `tests/playthrough/13-network.mjs`, parked in `tools/expansion-parked/`).
3. **Second release audit** on the next frozen version (same method as RELEASE-AUDIT-v96.md).
4. **Story**: the three contradictions DIALOGUE-EDIT flagged (Dallan/the guard, chapter 8 shelters vs the cart, Gilbert
   "Grandpa"); the residents' lines heard in the wrong state (deeplife, hostel, sewers, Kesh).
5. **World**: Citadel's north cross streets, the harbour 7 m wider than LBA2's, Twinsen's house walls darker; the other
   regions toward 85 % resemblance (MAP-ORIG.md for the method; lba2remake.net works from the cloud).
6. **Depth**: the first wave's eight side-quest proposals (DEPTH-PLAN.md: UND-1, ISL-3, ZEE-1, DES-1, HAM-2, HAM-3, C11-1,
   C12-1), each re-checked against "three chapters later, what is new?".
7. **Camera**: the clear-view swing on the pier / Modern controls (a design call for the user), awnings and sails for the
   camera's sight test.
8. **Length**: the 15-hour target — chapter-balance.md's ledger; the user's own first-play time is the real measure.

## Night of 29–30.11 (the user: "night mode, we meet tomorrow, continue by the plan")
- When the v181 round says GO: publish to itch.io only (`[itch]` commit on the head that was tested + check the run). No artifact.
- Keep 2 workers on the queue in order (CHECKLIST.he.md "בתור"): after CHAR-SHARP and the opening frame → P203 clutter pass (Citadel's harbour first, before/after for the user), the per-isle weather mixes, P80 puzzles (more interesting, not only clearer). Things that need the user's eye are built OFF by default with pictures for the morning.
- Merge only what is approved or invisible (fixes, tests). New text: Hebrew + dub (credits ~52k left).
- Morning: a short Hebrew summary MORNING-30-11.he.md + the checklist artifact updated.


## 30.11 evening: the order (the user: "we are near the end of the tokens; order the tasks from urgent to not")
v183 is on itch (run 284). Running workers (worktrees under .claude/worktrees): MENU-BTN (the on-screen menu button,
P shown, the menu on leaving fullscreen, "I'm stuck" in the pause menu), DINOFLY-STUCK + STUCK-SWEEP (the whole game's
trapped pockets), PIPE-CAM. Start nothing new until they report; then a short round and **v184**.
1. 🔴 MENU-BTN (P235, P241) · 2. 🔴 DINOFLY-STUCK + STUCK-SWEEP (P234-1, P242; with P239 the wall walk) · 3. 🔴 hearts
   on Gentle (P243)
4. 🟠 people popping in near the camera (P240) · 5. 🟠 PIPE-CAM (P228) · 6. 🟠 world sense: the jukebox, signs, overlaps,
   edge-to-edge steps (P229, P233) · 7. 🟠 the Hamalayi lift from the bottom (P238)
8. 🟢 puzzles round 2 + the well's two half-lids (PUZZLES-206A/207, P232; paused worktrees ac4f7406…, abe96776…) ·
   9. 🟢 the Dome islet (P209, DOME-209; paused worktree aa6413fc…) · 10. 🟢 the sewers' quest (P231)
Local agent (no cloud tokens): CLOUD_ORDERS 97, 96, 98, 99, 94, 95, 92 (the user pastes the line in the checklist).
Disk: ~5 GB free with five worktrees; delete a worker's worktree once merged.
