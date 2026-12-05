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

## Performance
- **Nothing new is drawn:** no new draw call, light, texture or model.
- **The beat runner** costs nothing when no beat is pending, and a beat is a handful of steps.
- **Frame times:** not measured yet. The user's rule is measurements last, never while they play. The crowded street and the
  two-person talk, before and after, are still to be timed.

## Not done
- **Frame times** (above).
- **A visible paper** for the evidence: not added; it can be, if wanted.
- **A before/after clip of these two scenes:** these were checked with frames and logs. The kitchen clips are stage 1's.
- **The rest of the recurring cast** (Doran, the council, the Zeelich people): the shared set and the stage-1 strengthening
  only.
- **Not run:** the suites, the UHD 630.
