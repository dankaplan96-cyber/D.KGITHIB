# VESK-176 · Vesk carries both worlds (P176, the user's decision of 28.11)

A pilot tester saw that Vesk looks like a mix of a Quetch and one of Zeelich's tall people. The user decided to make
that part of the story: Vesk carries both worlds, which suits the Joint Project, a company joining Zeelich and Twinsun.
This pass adds seven light beats in chapters 2, 3 and 9. It adds no quest, and one small saved flag (`vk_pic`). The plot's events, the ending
and Sendell's lines are unchanged. Nothing is in chapters 15–16 or the epilogue.

Labels: **new invention** (this sequel's, not LBA1/LBA2 canon) for everything below. Evidence: **Automated runtime
only** (headless Chromium, SwiftShader). Nobody has played or heard these lines.

## The backstory (new invention)
- **His mother** was a Quetch from Citadel. She reached Zeelich *long before the shuttles*. She never said how, and
  nobody "up top" (the upper districts) believed her about the two suns. She kept one picture of her harbour, and her
  son swore he would go and see it.
- **His father** worked the dock on Mill Lane, Zeelich's dockside quarter under the cistern lift.
- **He grew up on Mill Lane.** As a boy he ran errands there, swept Irsa's floor and learnt pumps at her bench. He still
  buys every pump from her: the pump in Citadel's lane pump room is IRSA'S PUMP WORKS No. 14.
- **The motive it sharpens:** "two worlds that could each do without my mother, and without me". The bore is the first
  thing neither world can let go of, and he means to hold it himself. This is the same belief he already shows in
  `th_vesk_2` ("I keep the whole line, or nobody keeps any of it") and in his standing order ("I will not have one
  ordered off a fright"). It explains him without excusing him: the same man keeps his lane's water running, and his
  ships still stop at the upper districts.

**The decision behind it (the timeline):**
- `ip_ot_ulla_1` ("Twelve years ago nobody here had tasted a Twinsun apple") dates open contact to LBA2. An adult of mixed
  birth therefore needs one crossing before then.
- The text owns that oddity instead of hiding it. Kell says she was "here long before the shuttles", "never said how
  she came", and nobody believed her.
- No mechanism is invented. There is no link to FunFrock, the palace or any LBA2 event. Her crossing stays an open,
  unexplained fact.
- **Handed to the user:** keep it unexplained, or later choose a cause.

**Names:**
- No player line says "Sup". The game's text never uses it, and the identification is uncertain
  (`docs/future/ZEELICH_GAP.md`).
- His father is "a docker" with no people named. His mother is "a Quetch", the word the game already uses (`idle_zbee1`).
- Looks are described as they appear on screen: "a Quetch's ears", a grey-violet portrait. Nothing is said about his
  accent, because his ElevenLabs voice is already chosen.

**What it reframes (already in the game, unchanged):**
- `zt_kell_feed` "Never left this quarter dry, not once."
- `ct_vesk_strip` "Irsa's pumps always knock for a month."
- The standing order and the cut log, both about Mill Lane's water.
- `c2_vesk_2`, whose ships leave out "the people down by the docks".
- `c2_vesk_3` "I'm going home to finish the bore", said on Zeelich.
- His notebook's "their Council" and "Twinsun's people", written on Twinsun.

He calls each world "home" from the other side, and "theirs" from inside it.

## The beats, in the order a player meets them

### 1. Chapter 2, Citadel harbour: Xil sees his face (an early hint, optional)
After the ferry has come in (`c1_arrived`), Xil's usual line is followed by this one, before and after the water is back.

- `vk_xil` (Xil): "And the project's chief engineer: a Quetch's ears, but he haggles like a boy from Zeelich's docks. He
  had my best tea at half price before he'd finished waving."
- HE: "ותראה את המהנדס הראשי של המיזם: אוזניים של קווץ', אבל הוא מתמקח כמו נער מהרציפים של זיליך. הוא קיבל את התה הכי טוב
  שלי בחצי מחיר עוד לפני שגמר לנופף לקהל."

**Why it fits:** Xil is the bible's "gossip about Vesk" and a Zeelich trader, so he can place the docks. The humour
comes from Xil's grievance about his tea. "Docks" is the first pointer to Mill Lane.

### 2. Chapter 2 to chapter 7, the square's notice board: the project poster (optional)
On the square's board (not the harbour's), in the 'hot' and 'mid' town states, this note follows the board's own notices.

- `vk_poster`: "(Pinned beside them, a project poster: ONE WARMTH, TWO WORLDS, over a portrait of the chief engineer.
  Someone has pencilled an arrow at his face: WHICH ONE IS HE FROM?)"
- HE: "(לידן נעוצה כרזה של המיזם: חום אחד, שני עולמות, מעל דיוקן של המהנדס הראשי. מישהו צייר בעיפרון חץ אל הפנים שלו: מאיזה
  מהם הוא?)"

**Why it fits:**
- It is the project's own slogan, and the town answers it with a pencil.
- It says aloud the question the tester asked.
- It is gone in the evacuation and after (the 'evac', 'late' and 'home' states).
- Wave 8's news sheet still follows the board's text in its own box.

### 3. Chapter 2, Vesk's office under the fort: the old picture (a document, optional)
This is the desk in the asylum office, found with Vesk's key. On the first read, the picture follows the three notebook
pages and Twinsen's line.

- `vk_hs_pic` (narrator): "(Tucked in the back cover: an old picture of Citadel's harbour, soft from handling, with no
  project lift on the quay. On the back, in another hand: 'Go and see it for me.')"
  - HE: "(תחובה בכריכה האחורית: תמונה ישנה של נמל סיטדל, רכה ממגע ידיים, בלי מעלית של המיזם על הרציף. מאחור, בכתב יד אחר:
    "לך תראה אותו בשבילי.")"
- `vk_hs_pic_tw` (Twinsen): "Our harbour, before the project ever came. Who asked him to come and see it?"
  - HE: "הנמל שלנו, לפני שהמיזם בכלל הגיע. מי ביקש ממנו לבוא לראות אותו?"
- `vk_hs_pic2` (narrator, read again once the strongbox is empty, after "Empty."): "(The old picture of Citadel's harbour
  is still in the back of the notebook. 'Go and see it for me.')"
  - HE: "(התמונה הישנה של נמל סיטדל עדיין בסוף הפנקס. "לך תראה אותו בשבילי.")"

**Why it fits:**
- The desk was already a readable prop.
- A question is planted that chapter 9 answers.
- **The flag:** `vk_pic` (new, saved) is set when the picture has been shown.
- **An old save** that read the notebook before this pass (`hs_notes`, no `vk_pic`) gets the picture and Twinsen's line
  on its next read, then the short re-look after that.

### 4. Chapter 3, Mill Lane: Kell's thanks (a hint, on the main path)
Kell thanks Twinsen for the water cart once (`zt_kellThanks`), and this line now follows `zt_kell_done`.

- `vk_kell_lane` (Kell): "The chief ran errands on this lane before he ran anything else. He never forgets it."
- HE: "הבוס עשה שליחויות בסמטה הזאת לפני שהוא ניהל משהו. הוא אף פעם לא שוכח את זה."
- Nothing in it goes stale after Vesk has flown home: the thanks stay open for the rest of chapter 3.

**Why it fits:**
- It comes right after Vesk gave the lane the mill line on the speaking tube, and Kell said "Never left this quarter dry".
- The player learns he is a Mill Lane boy, and nothing more yet.

### 5. Chapter 9, Mill Lane: Kell's reveal (the mid-game reveal, on the main path)
- **Trigger:** Twinsen has read Vesk's standing order on the archive door, which is all about Mill Lane's water, and asks
  Kell for his lift.
- **Placement:** between `cn_kell_2`/`cn_kell_2b` and `cn_kell_3`.
- **Twinsen's last line** depends on `vk_pic`. If he has seen the picture on the desk, he remembers it.

- `vk_tw_kell9` (Twinsen): "His order is all about your lane. Why does Vesk care so much about Mill Lane?"
  - HE: "כל ההוראה שלו היא על הסמטה שלך. למה לוסק כל כך אכפת מסמטת הטחנה?"
- `vk_kell9a` (Kell): "Because he grew up on it. His father worked this dock, and his mother was a Quetch from your
  Citadel, here long before the shuttles."
  - HE: "כי הוא גדל בה. אבא שלו עבד ברציף הזה, ואמא שלו הייתה קווץ' מסיטדל שלכם, שהגיעה לכאן הרבה לפני המעבורות האסמריות."
- `vk_kell9b` (Kell): "She never said how she came, and nobody up top believed her about the two suns. She kept one
  picture of her harbour, and he swore he'd go and see it."
  - HE: "היא אף פעם לא סיפרה איך הגיעה, ואף אחד למעלה לא האמין לה על שתי השמשות. היא שמרה תמונה אחת של הנמל שלה, והוא נשבע
    שילך לראות אותו."
- `vk_tw_kell9b` (Twinsen, the picture not seen): "He went. And now he's drilling under it."
  - HE: "הוא הלך. ועכשיו הוא קודח מתחתיו."
- `vk_tw_kell9_pic` (Twinsen, the picture seen, `vk_pic`): "I've seen that picture, in his desk under the fort. And now he's drilling
  under that harbour."
  - HE: "ראיתי את התמונה הזאת, בשולחן שלו מתחת למבצר. ועכשיו הוא קודח מתחת לנמל הזה."

**Why Kell:**
- He knew Vesk. Vesk calls him by name on the speaking tube in chapter 3.
- He has carried the project's paper for ten years.
- The order Twinsen has just read raises the question.

**The emotional turn:** the man drilling under Citadel came to see his mother's harbour. That makes the threat personal
without softening it.

### 6. Chapter 9, Mill Lane while it is dry: Irsa (optional)
- **When:** between the stop and the isolator on Kell's feed box (`KellThread.dry()`).
- **Placement:** after `cn_lane_irsa` ("The chief warned us, in writing. I hate that he was right.").

- `vk_irsa9` (Irsa): "He swept this floor as a boy, and he heard a bad valve before I did. He still buys every pump from
  me, and his ships still stop at the upper districts."
- HE: "הוא טאטא את הרצפה הזאת כשהיה ילד, והוא שמע שסתום מקולקל לפני ששמעתי אני. הוא עדיין קונה ממני כל משאבה, והספינות
  שלו עדיין עוצרות רק ברובעים העליונים."

**Why it fits:**
- It pays off her pump No. 14 on Citadel and Vesk's "Irsa's pumps always knock for a month".
- It names the contradiction plainly, as in `zt_irsa_later` ("Both are true. I do not like it either."): he kept the
  lane's water, and his ships stop at the upper districts (`c2_tw_vesk1`, "Your plan picks up Zeelich's upper
  districts").
- It does not say that the lane itself is off the list. `co_guard_1` once said "the lane you left off" and was widened to
  "the people" (VESK.md), so this line keeps to what the plan's text establishes.

### 7. Chapter 9, the platform after the stop: Vesk says why (the motive, on the main path)
On the wire, after Twinsen's "You knew both, and you cut one out of the log." (`cn_tw_vesk`), and before Baldino's
`cn_bal_stop2`.

- `vk_vesk_wire` (Vesk, on the wire): "Of course I cut it. I grew up between two worlds that could each do without my
  mother, and without me. This bore is the first thing neither of them can let go of."
- HE: "ברור שחתכתי. גדלתי בין שני עולמות שכל אחד מהם יכול היה להסתדר בלי אמא שלי, ובלעדיי. המקדחה הזאת היא הדבר הראשון
  ששניהם לא יכולים להרפות ממנו."

**Why it fits:**
- **He owns the decision.** "Of course I cut it" is his, not an excuse.
- **The project's purpose turns personal.** It is no longer "warmth for two worlds": it is a thing that ties the two
  worlds together, and he holds it.
- **It comes at the right moment.** He has just been overruled by a vote, and his childhood lane has just gone dry
  because of that vote.
- **It stands without the reveal.** An old save that took Kell's lift before this pass (`cn_kell: 'past'`) still
  understands "my mother" here.
- Baldino's next line, "He's right about one thing", still refers to the knocking ground.

## Checked against P183d (a pilot tester: Vesk is nuanced and morally grey, keep him so)
I re-read each beat. None makes him a cartoon villain, and none makes him simply good:
- Xil's and the poster's beats are curiosity and humour. They do not judge him.
- The picture humanises him. Twinsen's question ("Who asked him to come and see it?") leaves it open.
- Kell's hint in chapter 3 is affection, and it is true: he never left the lane dry.
- Kell's reveal ends on Twinsen's "And now he's drilling under it." The reason and the harm sit side by side.
- Irsa holds both at once: the boy who swept her floor, and the ships that stop at the upper districts.
- Vesk's own line owns the cut ("Of course I cut it"). His motive is personal, but it is not offered as an excuse: he
  still wants to be the one holding the line.

No line says what to think of him. No existing line was softened.

## New keys (13, for ElevenLabs dubbing)

| Key | Speaker | File (EN / HE) |
|---|---|---|
| `vk_xil` | Xil | text/ch1.js / text/he/ch1.js |
| `vk_poster` | narrator (board, unvoiced) | text/stands.js / text/he/stands.js |
| `vk_hs_pic` | narrator | text/hostel.js / text/he/hostel.js |
| `vk_hs_pic_tw` | Twinsen | text/hostel.js / text/he/hostel.js |
| `vk_hs_pic2` | narrator | text/hostel.js / text/he/hostel.js |
| `vk_kell_lane` | Kell | text/thread.js / text/he/thread.js |
| `vk_tw_kell9` | Twinsen | text/cnline.js / text/he/cnline.js |
| `vk_kell9a` | Kell | text/cnline.js / text/he/cnline.js |
| `vk_kell9b` | Kell | text/cnline.js / text/he/cnline.js |
| `vk_tw_kell9b` | Twinsen | text/cnline.js / text/he/cnline.js |
| `vk_tw_kell9_pic` | Twinsen | text/cnline.js / text/he/cnline.js |
| `vk_irsa9` | Irsa | text/cnline.js / text/he/cnline.js |
| `vk_vesk_wire` | Vesk (on the wire, `veskwire`) | text/cnline.js / text/he/cnline.js |

No existing line was changed. `voicemeta.js` has an intention for every spoken new key; Vesk's line has a 0.4 s pause
before "I grew up".

## Code hooks (small; one new flag; save format 6 unchanged)
- `story/chapter1.js`: Xil adds `vk_xil` when `c1_arrived` is set.
- `story/stands.js`: the square's board adds `vk_poster` in the town states 'hot' and 'mid'.
- `story/hostel.js`: the desk's first read gets the picture and Twinsen's line, and sets `vk_pic`. A read with
  `hs_notes` but no `vk_pic` (an old save) gets the picture. A read after that, with the box empty, gets `vk_hs_pic2`.
- `story/zeelift.js`: Kell's thanks in chapter 3 gets `vk_kell_lane`. Kell's ask in chapter 9 gets the reveal, with the
  Twinsen line chosen by `vk_pic`. Irsa on the dry lane gets `vk_irsa9`.
- `story/cnline.js`: the wire chain gets `vk_vesk_wire`.

**Old saves:**
- Every beat reads flags that already exist, except the picture's own `vk_pic`. An old save has none, so its next read
  of the desk shows the picture.
- A save past a one-time beat (Kell's thanks, Kell's ask) does not get it again.
- That save still gets the later beats, which stand alone.

## Knowledge timeline (who knows what, when)
- **Chapter 2:**
  - Citadel sees a stranger with a Quetch's ears (Xil, the poster).
  - Twinsen finds a picture of his own harbour in Vesk's notebook. He does not know who wrote on it.
- **Chapter 3:** Kell says the chief grew up on Mill Lane. Nobody on Zeelich mentions his mother.
- **Chapters 4–8:** nothing new. The poster stays on the board until the evacuation.
- **Chapter 9:**
  - Kell tells Twinsen about the mother and the picture.
  - Irsa, if asked while the lane is dry, says she taught him.
  - Vesk himself, on the wire, says why the bore must tie both worlds.
- **Later:** no line in this pass. No later line contradicts it.

## Verification (Automated runtime only)
- `node tools/he-bundle.mjs`, then `node tests/dialogue-check.mjs`: PASS. Hebrew is 6655/6655, and no new key warns.
- **Probe** (scratchpad, not a suite): it captures `game.say` in the running game, in English. Each beat was said in
  order:
  - Xil, only after the ferry.
  - The square's board in 'hot' with the poster; the harbour's board without it.
  - The desk's first read, then the read again with "Empty." and the picture.
  - Kell's thanks plus his hint in chapter 3, said once.
  - Kell's ask in chapter 9, both variants (desk read and not read).
  - Irsa on the dry lane.
  - No page errors.
- Suites, one run each: see the report at the end of this pass (chapter2, opening-tutorial, chapter1, chapter9,
  campaign-thread).

## Not done / for the user
- **Her crossing before the shuttles is left unexplained** (a continuity decision, above).
- **Played and heard: none.** A person should judge:
  - whether Kell's two lines read well in the middle of a practical errand;
  - whether "Of course I cut it" lands as a reply to "you cut one out of the log".
- **The character pass (P175/P176) may change Vesk's model.** These lines name only "a Quetch's ears" and a portrait,
  so they survive any design that keeps him visibly half Quetch.
