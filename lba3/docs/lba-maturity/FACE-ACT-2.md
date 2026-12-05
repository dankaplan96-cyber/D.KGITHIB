# FACE-ACT-2: facial acting, stage 2 (the beats, the checks, the cast)

**What this is:** the second stage of the user's facial-acting brief of 5.12 (`lba-facial-acting`). Stage 1 (FACE-ACT-1.md)
fixed Twinsen's and Zoé's faces and gave them their beats. This stage covers:
- the brief's two other directed beats;
- the skip, interrupt, menu and reload checks;
- the cast: Arthur, Baldino, Vesk, Gilbert and Mira.

- **The build:** `local/face-acting` (stage 1, on `local/order-120` and `ccr-c1c2c4b9-dep6ed` at 0cfdb1a2a), plus this
  stage.
- **The machine:** the desktop machine's GTX 1050, Chrome, 1920 × 1080 for the scenes. Nobody was playing on it during the
  runs.
- **The switch:** everything here is on by default; `?acting=old` turns all of it off, as for stage 1. Nothing new is saved,
  so old saves load as before.

## 1. A beat inside a line (`main.js`)
- **Before:** a face could change only when a line began.
- **Now a scene can direct one line in time** (who looks where, and when, within the line):
  - it sets `game.lineBeat` just before the line;
  - the line's face code runs it, after choosing the faces as before;
  - its steps are timed with `game.beatAt(seconds, fn)`.
- **Game time:** a menu or the pause holds the steps; they resume after it.
- **When a beat is dropped:**
  - A line skipped before its beat is over: the rest of it is dropped when the next line starts.
  - A step that must survive that (a head turned back to the work) is marked to stay.
  - A load or a change of scene drops them all.
- **A line said by someone who isn't there** (a voice off): its beat is dropped. Before this fix, Vesk's beat (in a test
  where he was absent) ran on the next line, Twinsen's.
- **Whom the speaker looks at:** the one he answers (the last to speak, if near), instead of the nearest. Vesk answering
  Twinsen ("There is something under the shell, Twinsen") looked at Zoé, who stood nearer.

## 2. Vesk and the evidence (chapter 1, `story/chapter1.js confBeat`)
**The brief:** "let him finish listening. His smile settles, his eyes go to the evidence, and only then does he answer. Avoid
the obvious villain scowl".

**The scene:** at the beam pad, Zoé confronts him with the evacuation plan: "Vesk! 'Ship capacity: 30%'? What about everyone
else?"
- **While she speaks:**
  - 0 s: his public smile as she calls his name (pleased, at 0.6);
  - 1.3 s: it settles into listening as he hears what she read;
  - 2.0 s: his eyes drop to her hands, where she quotes the plan from;
  - 2.25 s: his head follows a little;
  - 3.3 s: his head and eyes come back up to her face.
- **Only then does he answer** ("Ah. Zoé, isn't it? You weren't meant to read that. Still, perhaps it's better this way"):
  - calm at first;
  - a little tight on "You weren't meant to read that";
  - measured regret on "perhaps it's better this way".
- **His own faces** (`rig.js VERSIONS.vesk`). His displeasure is a slight tightening with the head level, never the drawn
  brows and dropped mouth of the shared "annoyed". His regret is measured, his smile polite, his conviction calm. So his
  later lines in the scene, which the written feelings mark annoyed, stay composed too.
- **The head:** at the talk camera his face is small, and in this scene he is often in profile. So, as the brief allows,
  the glance is carried by his head as well as his eyes.
- **There is no paper in anyone's hand.** The plan is in Twinsen's inventory, so the glance goes to Zoé's hands. A visible
  paper would make it literal, but it is not added (no clutter without asking).

**Seen in the game** (`vesk-evidence-before-after.jpg`; the same camera, at 0.5 s, 2.5 s and 6.5 s, before on top):
- **Before:** while Zoé speaks he wears a worried face (an echo of her urgency) and stands still. On his answer, the scowl.
- **After:**
  - at 0.5 s, the smile;
  - at 2.5 s, his head and eyes down on her hands;
  - at 6.5 s, the composed face.
- `vesk-beat-frames.jpg` has more frames of the scene.

## 3. A resident and something absurd (the prologue, `story/prologue.js kickBeat`)
**The brief:** "after hearing something absurd, let them hold Twinsen's gaze for a beat and return to their work".

**The scene:** by the well, Gilbert says "Stuck? Give it a good kick. That's how I fix everything." Mira, who was chatting
with him, answers "That explains his pipes." This happens when the lid sticks, and when he is asked again.
- **During Gilbert's line:** as he gets to "that's how I fix everything", her eyes go to Twinsen (2.3 s), her head after them
  (2.75 s), and she goes dry (her own skeptical, low-lidded and lopsided).
- **Her line** is said to Twinsen, not to Gilbert, and Gilbert takes it as agreement (pleased).
- **After the talk:**
  - she holds Twinsen's gaze a beat more (1.2 s);
  - her eyes go back to Gilbert first, then her head, with a flicker of amusement;
  - she is back at her chat with him.

**Seen in the game** (`mira-beat.jpg`: frames from the talk camera and after it):
- In her line she is turned to Twinsen, and afterwards she turns back to Gilbert.
- **Not visible:** during Gilbert's line the talk camera has her behind Twinsen's head, so her first glance does not show
  from there. The log shows it at the right moment.

## 4. Skip, interrupt, menu, reload (checked in the game, the well scene, logged every 0.25 s)
- **The mouths:**
  - After every skipped line the speaker's mouth was shut within a quarter of a second.
  - No listener ever opened a mouth: each one's opening stayed 0 while the others spoke.
  - The mouth is driven only for the one speaking, and closes by itself when nothing drives it.
- **Skipping fast, and talking again at once** (pressing on into Gilbert's next talk):
  - **Found:** Mira stayed turned to Twinsen. The next line had dropped the step that turns her back.
  - **Fixed:** her turn back is marked to stay. Checked again: back to Gilbert 1.5 s after.
- **The pause menu in the middle of a line:** the game, the faces and the pending beat stop; after the menu the beat goes on
  where it was (logged: her glance came after the menu, at its time).
- **A reload half-way through Mira's after-beat:**
  - **Found:** a load would leave her turned to Twinsen forever. The step that turns her back was dropped with the load.
  - **Fixed:** a load lets go of every listener (`resetFaces(true)`).
  - **Checked:** after the load the faces were neutral, nobody was turned to anyone, and nothing was pending.
- **Faces that never let go:** none of the directed faces holds for ever any more (at most 12 s), so a face cannot freeze if
  a scene stops early.
- **Not checked:** walking away during a talk. The game holds Twinsen still while a dialogue box is up. The remarks over a
  resident's head, which he can walk away from, set no face.

## 5. The cast (`rig.js VERSIONS`)
**The brief:** "apply the working approach to Arthur, Baldino, Vesk and the recurring cast". Each one's version uses the
features that carry his face:
- **Arthur:** older and warm. A softer smile with the lids down; worry that shows in the brows more than in the mouth.
- **Baldino:** his eyes are dots behind his goggles and he has no brows to read (GROBO-120). So his feelings are in his head
  and his mouth: bigger nods, tilts and bows, and the mouth's curve and width.
- **Vesk:** composed, as above. Also a thin amusement, a restrained surprise and a measured skepticism.
- **Gilbert:** the town's loud one: broad, proud, a big surprise.
- **Mira:** dry. Her skepticism and her amusement are both lopsided, with the lids low.
- **For everyone, the shared concerned drops the head less** (nod 0.12, was 0.2). At the talk's size the cast's faces went
  out of view (Gilbert and Mira showed their crowns), as Twinsen's and Zoé's own versions had already found.
- **A model loaded under another name** (Arthur's older `arthur_a175`) keeps his own faces.
- **Ordinary inhabitants: the lighter version is what they have.** In a talk they take the shared set and the listener's
  echo. Out of a talk, nobody's face is touched. Past 30 m from the camera, a face writes nothing (stage 1).

**Seen in the game** (`cast-before.jpg`, `cast-after.jpg`):
- **The setup:** each character made from his shipped model in the Citadel square at noon, with a fixed close camera per
  character. The faces: neutral, attentive, amused, concerned, surprised, skeptical, determined and annoyed.
- **Before:** attentive, amused and skeptical were blank (they did not exist); concerned dropped the face out of view; Vesk's
  annoyed was a scowl.
- **After:** they read: Arthur's and Gilbert's amused, Mira's dry skeptical, Vesk's composed annoyed. Baldino's feelings are
  in his head (bowed, thrown back, tilted); his mouth is mostly hidden under his trunk.

## 6. Vesk's face, one piece (`tools/blender/vesk_head_act2.py`)
**The user, 5.12, on his close-up:** the join of Vesk's face needs work; he is a main character.
- **The cause:** his head was two shapes, a coarse egg (12 sides) and the long sharp chin, a cone (8 sides) pushed into
  it. Where their facets crossed, a saw-toothed ridge ran across his face under the nose and read as a broken plate. P151
  (27.11, "the face sits as a separate plate") had only pushed the cone further into the egg, so the crossing stayed.
- **The fix:** one surface from the chin's tip to the crown (14 sides, smooth-shaded), with no crossing anywhere.
  - The egg above the cheeks is the same ellipsoid, so the eyes, the brows, the monocle, the nose and the ears sit where
    they did.
  - Below, the rings narrow and come forward into the chin along the old silhouette; its underside is rounded where the
    cone stood out of the egg's bottom.
  - The talking mouth is set onto the new surface (it moved 0.6 mm).
- **Run on the shipped model**, as `face_act1.py` and `tools/vesk-face.mjs` did; nothing else of him is touched.
- **Triangles:** 1890 → 2084 (+10 %, within the +15 % rule). Still one mesh, no new draw.
- **The switch:** `?acting=old` loads `vesk_act0.json`, the old head.
- **Seen in the game** (`vesk-head-before-after.jpg`, before on top; `vesk-face-close.jpg`): from the front, at
  three-quarters, from the side and three-quarters from the other side, talking, and three faces. The ridge is gone in
  every view; he is still the narrow egg with the long chin.

## 7. The rest of the recurring cast (`rig.js VERSIONS`, branch `local/face-cast`)
**The brief's step 6, continued:** the recurring cast with the most lines (Dallan, Tessa, Doran, Kell, Tali, Ilka, Yorna,
Bram, Nara). Each was looked at with the same close camera as section 5, at the talk's distance. Each one's version, if any,
uses what can be seen of that face.
- **Tessa, Kell, Nara and Tali keep the shared faces.** Their brows and mouths are both in view and all eight faces read.
  (Tessa's model loads only on demand, in Ballastra; the bench now loads it the same way. Before that it showed a stand-in.)
- **Dallan:** the hat's brim hides his brows and the moustache hides his mouth's corners. His version moves the lids
  further (amused 0.7, annoyed 0.66, surprised 1.36) and uses the head; his determined throws the chin up less.
- **Ilka and Mira (bunnies):** a long head. The shared nods swung the snout down until the face was gone (both concerned
  faces showed the crown and the nose). Their head moves less (concerned nod 0.03); the brows and the small mouth do more.
- **The Grobos (Doran, Yorna, Bram):** one set for all three. In a close-up the trunk hides the mouth, so the feelings are in
  the thin brows, the lids and the big head: brows and lids further than the shared faces, the head as much as Baldino's.
- **The Grobos, second pass** (the user, 5.12, after the sheet: their expressions do not read). The trunk and the ears are
  the biggest things on a Grobo's face, so they act too (`rig.js trunkFace`, Doran, Yorna and Bram only; Baldino's
  approved acting is untouched):
  - the trunk lifts with a surprise or attention and curls at the tip with a smile; it hangs still with worry and is held
    stiff and a little forward when cross;
  - the ears spread with surprise and lie back with worry;
  - their thin brows move 2.1× as far as before (`characters.js BROW_GAIN`).
  - Seen in the game (`grobo-before-after.jpg`, wide frames): surprise, worry and annoyance now read; amusement only a
    little (narrowed lids, the tilt). No model change; `?acting=old` turns it all off.
- **Seen in the game** (`cast2-before-after.jpg`, each character's before row above the after row):
  - **before:** attentive, amused and skeptical blank; the bunnies' concerned without a face; the Grobos' faces nearly alike;
  - **after:** every face in view; the Grobos' amused, skeptical and annoyed differ by lids and head; Dallan's by lids.
- **Nothing on the models,** no triangle and no draw call added: numbers in a table only. `?acting=old` turns them off.
- **Not looked at:** Wenna and Oren (Ballastra) and the council; the ordinary inhabitants keep the lighter shared set.
- **Checked:** `tests/faces.mjs` PASS. The suites were not run.

## Performance (measured 5.12, after the user said to)
- **The setup:**
  - the desktop machine's GTX 1050, Chrome (ANGLE D3D11), 1366 × 768, High, quality fixed, full resolution;
  - the same build, `?acting=old` against the default;
  - each scene twice, old and new alternating, a 20 s window each (1200 frames), from the game's own instruments.
- **Not available:** Chrome gives no GPU timer on this machine (`EXT_disjoint_timer_query` is off, even with the flags). The
  GPU's load is from `nvidia-smi`, once a second.
- **The two scenes:**
  - the crowded street: the Citadel square at the start of a new game, its residents about, the camera still;
  - the talk: Vesk's confrontation (Zoé, Vesk, Twinsen), during the dialogue.
- **This run was before Vesk's new head.** His head adds 194 triangles, on one character.

| Scene | | Frame p50 / p95 (ms) | CPU sim p50 / p95 | CPU render p50 / p95 | CPU work p50 / p95 | GPU load mean / p95 | Draw calls |
|---|---|---|---|---|---|---|---|
| Street | before (2 runs) | 16.7 / 16.9 | 3.2 / 4.5 · 2.9 / 4.1 | 4.9 / 7.5 · 5.0 / 7.5 | 8.1 / 12.1 · 7.9 / 11.5 | 32 % / 33–34 % | 228 |
| Street | after (2 runs) | 16.7 / 16.9 | 2.8 / 4.1 · 2.8 / 4.2 | 4.9 / 7.5 · 5.1 / 8.0 | 7.7 / 11.4 · 7.9 / 12.0 | 32 % / 34–35 % | 228–229 |
| Talk | before (2 runs) | 16.7 / 16.8–16.9 | 2.2 / 3.3 · 2.4 / 3.6 | 4.1 / 6.6 · 5.2 / 7.5 | 6.3 / 9.7 · 7.6 / 10.9 | 30 % / 34–37 % | 182–184 |
| Talk | after (2 runs) | 16.7 / 16.8–16.9 | 2.1 / 3.3 · 2.5 / 4.0 | 4.1 / 6.3 · 4.2 / 7.8 | 6.2 / 9.5 · 6.8 / 11.7 | 30 % / 34–36 % | 184 |

- **What it shows:**
  - Every run held a locked 60 fps.
  - The CPU per frame and the GPU's load are the same before and after, within the runs' own spread (the two "before"
    talks differ by 1.3 ms between themselves).
  - Nothing new is drawn: no new draw call, light or texture.
  - The beat runner costs nothing when no beat is pending.
- **Not measured:** Vega 8 and the UHD 630.

## Not done
- **GPU time per frame:** no timer in Chrome here (above: the GPU's load instead).
- **A visible paper** for the evidence: not added; it can be, if wanted.
- **A before/after clip of these two scenes:** these were checked with frames and logs. The kitchen clips are stage 1's.
- **Of the recurring cast:** Wenna, Oren, the council and the Zeelich people keep the shared set (section 7 has the rest).
- **Not run:** the suites, the UHD 630.
