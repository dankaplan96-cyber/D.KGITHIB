# FACE-ACT-1: facial acting, stage 1 (Twinsen and Zoé)

**What this is:** the user's facial-acting brief of 5.12 (`lba-facial-acting`). The brief asks that "a player should be able
to tell what a character has just noticed, how they feel about it, and whom they are looking at". It starts with Twinsen
and Zoé; this is that first stage. The cast comes later.

- **The build:** `local/order-120` (ORDER-120's stronger faces) plus `ccr-c1c2c4b9-dep6ed` at 0cfdb1a2a, plus this branch
  (`local/face-acting`).
- **The machine:** the desktop machine's GTX 1050, Chrome. Nobody was playing on it during the runs.
- **The switch:** on by default. `?acting=old` gives the models, the faces, the beats and the dialogue's faces as they were.
  ORDER-120's own switch (`?grobo120=old`) is separate.

## 1. Why the faces were hard to read (found, per model)
Each face was looked at close in the game:
- from the front, at three-quarters and in profile;
- in daylight (noon), in low side light (golden), and in the house's dim interior.

The live talk and the play camera were also looked at, at 960 × 720 and at 1920 × 1080.

**Twinsen:**
- **Close up, his face reads:** blue irises with dark pupils, bold brows, and the mouth's curve. Profile and three-quarters
  are fine, and so is the interior light.
- **His open mouth was a hole:** one flat dark red lens. Talking wide, it read as a hole in the face.
- **His upward gaze is very small** (EYES-304's limit, 1.2 mm). It is left as is: his lid allows no more.

**Zoé:**
- **Her brows were nearly invisible.** They were 4 mm bands of a mid brown on a tanned face, and at noon they vanished. So
  her brows' morphs (raised, drawn, sad) changed nothing a player could see, and her expressions looked almost the same.
- **Her talking mouth hardly opened.** Its opening was a lens 1.4 cm tall (Twinsen's is 4.7 cm). Talking, her lips barely
  parted.
- **Her eyes are fine:** blue irises with lashes. They do not vanish in shade.

**The camera (both):**
- In the talk two-shot at 1920 × 1080, the speaker's head is about 200 px, with Zoé's face about 75 px from brow to chin.
  At 960 × 720 it is about half that.
- I tried bringing the talk camera closer (the speaker's head 0.23 of the frame instead of 0.18). The search's shot hardly
  changed (its clearances kept it back), so I took it out again. The faces are made to read at the size they have.

**The dialogue's faces:** each line already set the speaker's face (`main.js faceLine`, FACE-1). Where nobody had written
a feeling for a line, the face was guessed from its punctuation (a question looked curious, an exclamation determined). The
brief says not to do that.

## 2. The changes
**On the models** (`tools/blender/face_act1.py`, run on the shipped models, as `twinsen_mouth113.py` did; never his hair or
ponytail; the same triangles, draws and material):
- **Zoé's brows:** each band 1.7× as wide about its own middle (each pair of points moved apart along its own line, so it
  stays on the face's curve), and a darker brown.
- **Zoé's talking mouth:** drawn 1.8× as tall, and its closed scale divided by 1.8. Closed she looks exactly as before; open,
  her lips part visibly. It drops a little more with the jaw.
- **The inside of both mouths:** shaded from a dark top (the shadow under the upper lip) to a warmer bottom (the tongue). An
  open mouth now has depth, not a flat hole. Closed, the line is the same colour.
- **The old models** are kept as `assets/poly/zoe_act0.json` and `twinsen_act0.json` for the switch.

**The poses** (`rig.js FACES`, `FACES_BY`): the brief's set is attentive, amused, concerned, surprised, skeptical and
determined.
- **Three new ones:**
  - attentive: alert and open, a small lift;
  - amused: the lids a little down, a lopsided smile, the head aside;
  - skeptical: one corner of the mouth up, the brows drawn, the lids narrowed, the head back and aside.
- **The lopsided mouth:** a new `skew` (one corner of the mouth lifted) in the mouth's shape. It is the same mesh, bent.
- **Each one's own version:**
  - Zoé's skeptical and amused are drier and more lopsided than Twinsen's, and her determined is firmer.
  - Twinsen's surprise is bigger and more open.
  - Both have their own concerned, with the head dropped less than the shared one (his big head hid his face from the talk
    camera).

**The dialogue's faces** (`main.js faceLine`):
- **No more guessing from punctuation.** A line nobody wrote a feeling for keeps the face the speaker already has, held on
  through it. The others' faces are kept too.
- **The written feelings** (`text/voicemeta.js`, for the scenes that matter) still set the face, as before.

**Directed beats:**
- **Zoé and the tap** (the opening, `story/opening.js`):
  - "The tap's stopped again": tired of it (her skeptical, at half).
  - "I fixed that yesterday" (him, a little unsure): she watches the tap, not him, while he says it.
  - "It worked yesterday": back to him, dry (her skeptical).
  - "That's warm. It's never warm.": surprised as her palm feels it, a blink, then concern, which stays.
  - "I'll check the square's well" (him: determined): her eyes go to the hall first, her head after them.
  - "I'll ask next door": her own decision (determined).
- **Twinsen at the well** (`story/prologue.js`, the first time he lands at the bottom; `rig.js touchPool`, 3.3 s, then his
  lines):
  - he goes down into a crouch, his right hand going to the water, his eyes on it (attentive);
  - at the touch he flinches: the hand snaps back, the chest and the head jerk back, a blink (surprised);
  - after a breath he leans in over the water and looks again; the second look is where it turns to concern;
  - he stands up, and his lines follow with the concern held.

**Performance** (`rig.js FACE_VIEW`): a face more than 30 m from the camera, or hidden, still eases its expression (numbers
only) but writes no eye or mouth vertices. Seen again, it picks up where the face is then. Nothing new is drawn: no new draw
call, light or texture.

## 3. Verified in the game (pictures in `captures/face-act/`)
- **`diagnosis-close.jpg`, `diagnosis-mouths.jpg`, `diagnosis-play-talk.jpg`:** the findings above (before the changes).
- **`poses-before-after.jpg`:** the pose set on Twinsen (the interior) and on Zoé (noon and golden light), each before and
  after:
  - neutral, attentive, amused, concerned, surprised, skeptical, determined;
  - the mouth half and fully open;
  - concerned while talking.

  What shows:
  - Zoé's brows now carry concerned, determined and skeptical;
  - her mouth opens when she talks;
  - the lopsided smile reads on both;
  - Twinsen's open mouth has depth.
- **`talk-zoe-1080p.jpg`:** Zoé's face at its real size in her talk (1920 × 1080), before (top) and after. Her brows read
  now; before they were gone.
- **`kitchen-before.webm`, `kitchen-after.webm`:** the opening's kitchen, from "The tap's stopped again" to "Take your magic
  ball", from the film's own camera, recorded twice (the film's subtitles hidden). Stills: `kitchen-frames.jpg`, and
  `kitchen-zoe.jpg` close.
  - **Visible at a glance:** at 1.2 s her tired, skeptical face on "The tap's stopped again", where before she was blank;
    and her determined face as she turns on "I'll ask next door".
  - **Not visible:** the film's camera is on Twinsen while he says "I fixed that yesterday", and behind her when her eyes
    go to the hall. So her watching the tap and her eyes leading her head are there, but this cut does not show them.
- **`well-beat.jpg`:** the well. Its camera is the room's far fixed view, where his face is a few pixels, so the beat is
  carried by the body (the crouch, the flinch, the second look, standing up), as the brief allows. His face changes with it
  (logged: attentive, then surprised, then concerned, into his lines). The dialogue starts as the beat ends (logged at 4 s).
- **Errors:** none in the page in any run.

## Not done yet (the next stages)
- **The brief's other two beats:**
  - Vesk with the evidence;
  - an ordinary resident holding Twinsen's gaze after something absurd.
- **Skip, interrupt, reload:** the mouth settling and the right face after a skipped line, a walk-away, a menu and a
  reloaded save are not yet checked.
- **The cast:** Arthur, Baldino, Vesk and the recurring people (a lighter version for ordinary inhabitants).
- **Frame times:** none measured yet. The user's rule is measurements last, and never while they play. The crowded street
  and the two-person talk, before and after, will be timed at the end.
- **Not run:** the suites, the UHD 630.
