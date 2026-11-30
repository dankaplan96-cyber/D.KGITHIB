# PUZZLES-205 (P80, round 3): more interesting puzzles, not only clear ones

**Team-only. Spoilers.** The user's checklist line for P80: replace weak puzzles with stronger ones, in the spirit of
LBA1 and LBA2. Rounds 1 and 2 (`PUZZLES.md`) and P182/P190 (`PUZZLES-182.md`, STUCK-190) made the puzzles **clear and
fair**. This round is about **interest**: the player watches the world, carries a clue from one place to an action in
another, uses a tool or a behaviour mode cleverly, or reads a person. "Fetch it, deliver it" is not enough.

Base `ccr-c1c2c4b9-dep6ed` at `6a14ac31`. Labels as in `PROJECT_CONTRACT.md`: **Source-reviewed only** means read in the
code. **Automated runtime only (SwiftShader)** means a test bot drove it in headless Chromium. Nobody has played any of it.

Note: `status.md` already has a row named **P205**, about lighting (sheet-5). This doc keeps the name the task gave it.

## 1. Evidence used, and gaps

- **LBA1/LBA2 evidence**: `docs/lba3-team/ADVENTURE_DESIGN.md` (ADV-1). It cites lines from the user's own LBA1/LBA2
  text banks and draws five principles from them:
  - P1 teach a rule by showing it, then let the player apply it;
  - P2 a failure says what happened and costs only a retry;
  - P3 a recurring person helps more when asked again, in character;
  - P4 a puzzle's oddity can be the story's evidence;
  - P5 humour and small wants sit next to danger.

  The "pattern" named for each replacement below is one of these principles, or LBA's four behaviour modes, which are
  documented in `docs/LBA2_SOURCE_NOTES.md` (the behaviour menu). Each pattern is described in my own words; no original
  scene, line or solution is copied.
- **Not done this round**: no footage, manual or interview was consulted, no original was played, and no new historical
  review was made. Why players enjoyed these patterns is the ADV-1 note's interpretation, not something measured.
- **The sequel**: the puzzle audit (`PUZZLES.md` §1) dates from v105 and is out of date:
  - #12 (the cave's three crystals) is gone (WELL-71);
  - #34, #37 and #45 were redone in phase 2;
  - #44 was replaced by `ch7stage`.

  Each shortlist row below was re-read in today's code.

## 2. Shortlist: the weakest puzzles by interest, ranked

Ranked by how little the player has to notice or decide (a pure fetch is weakest). "Ch" is the chapter number of the
expanded campaign (`story/index.js` NUMBER).

| # | Ch · place · code | Why it is dull now | Stronger replacement (LBA pattern) | Hint ladder (never stuck) |
|---|---|---|---|---|
| 1 | 4 · Port Ludo's pier, Hesk's rope · `story/dig.js` `c4rope`, `talkHesk` | **Pure fetch.** Hesk says where the coil is, Twinsen walks there, presses E, walks back. Nothing is noticed or decided. | **BUILT (§3 A).** Doran, who waits on the pier, has dozed off with his back against the coil. A tug makes him grip it in his sleep. In Discreet it eases out from under him and he sleeps on; Aggressive wakes him. *Reading a person* (Doran sleeps through things, as in chapter 1) and *a behaviour mode used for what it means* (the opening teaches Discreet on a sleeping Dino-Fly). P3, P5. | (1) tug 1: Doran grips; Twinsen: "yank it and he wakes up grumpy". (2) tug 2: "Gently, then. On tiptoe" and the Discreet key shown. (3) tug 3, or Aggressive: Doran wakes, grumbles, lets go. |
| 2 | 5 · Kesh, Brosk's jar → the oasis → the shovel · `story/steam.js` `c5fill`, `dtrader` | **Fetch-fill-deliver.** Brosk says exactly what to do. The fill works anywhere on the rim. In the same chapter, the oasis drink line says the water is warm and sour (`dl_oasis_steam`), while the fill line calls it "cool, clean". | **BUILT (§3 B).** Brosk wants **cool** water. The pond is warmed from underneath, so a jar filled on its rim is warm. The water the pump's pipe pours in has not touched the warm bed yet, so it is caught cool from the pour. *A rule learned, then applied somewhere new* (heat comes up from below: the kitchen tap in chapter 1, the warm discs in chapter 4). *The oddity is the story's evidence*: the warm pond is the vent the chapter is about. P1, P2, P4. | (1) a warm fill: "something underneath is heating it… I'll pour it back". (2) Brosk, asked: "catch the water before it gets in". (3) a second warm fill: the bed is hot, the water coming in has not touched it; the star moves to the rim by the pipe. (4) a third: "the pump's pipe, then". |
| 3 | 2 · the Whispering Cliffs' valve · `chapter1.js` `stonesCue`, `world.js` `raiseStones`; Mira's `c1_mira_map` | **Told, one throw.** Mira says "hit the old target to raise the stones", then one ball hit and the jumps. | Mira gives only the legend ("the stones only stand up for those who knock"). On the cliff, a gust shows which old post still has its rope to the stones (it twitches as the stones grind). The ball at the wrong post rings; the right one raises the stones. P1 (watch it move, then act). | (1) at the cliff: "something under the edge grinds when the wind gets up"; (2) a wrong post rings, the right one's rope twitches with the next gust; (3) the marker on the right post. |
| 4 | 9 · Zeelich, Nara's stamp on the petition · `story/council.js` case `nara` | **Walk-to-ask.** Nara stamps at once. (Oku's half is fine: the mills.) | Nara is afraid for her customers' families on the drill crews (her own line). She stamps once Twinsen shows her something from the drill: the carbon strip from chapter 4 (`tstrip`), or Zoé's broadcast. *Earlier help matters*; the person is read. P3. | (1) Nara: "I can't put my flower on rumours"; (2) Twinsen thinks of what he carries from the test stand; (3) the item's prompt at her stall. |
| 5 | 3 · the Citadel lighthouse, Zoé's dials · `chapter2.js` `c2dial`/`c2mic`, `c2_radio_freq` | **The riddle gives the answer.** Baldino's radio line spells the order ("what wakes us, what the sea does, what twinkles"). | Baldino's call breaks up after "first". Zoé reads the order off the lighthouse: three faded keeper's marks by the window that face the sunrise, the bay and the night sky. Turning to each, she sees the matching thing outside. Zoé acts by her own wits. P1. | (1) Zoé: "the keeper must have written it down somewhere"; (2) the window marks glint; (3) Baldino comes back through: "sun… sea… stars". |
| 6 | 1 · the town well's lid · `prologue.js`, Gilbert's `pr_gil_kick` | **Told, one press.** Gilbert says to kick it, then one kick in Aggressive. | Keep Gilbert's character line, but make the rust show where it is weakest: one hinge flakes and squeaks when the lid is tugged. A kick there opens it; a kick on the solid side only thuds. P2. | (1) the tug squeaks at one hinge; (2) Gilbert: "kick the one that complains"; (3) the outline pulses on the hinge. |
| 7 | 16 · the core's bleed valve · `chapter3.js`, `c3_toast_bleed` | **The toast states every step** ("Hit the guardian… then turn the red bleed valve"). A fight beat with one press after. | Keep the fight. The valve's wheel is lashed by the project's tag chain. The guardian's own dive, dodged beside the valve, cuts the chain (its blade sweeps low), so the fight's rhythm becomes the key. P1 (the fight's rule, applied). | (1) Ilka: "it cuts anything it dives through"; (2) Twinsen: "if I stood by the valve when it dives…"; (3) the toast as today. |

Only rows 1 and 2 were built. Rows 3 to 7 are proposals for the user to pick from; none of them is in the build.

## 3. What was built (behind `?puzzles205=1`)

The switch is `src/game/puzzles205.js`. With nothing in the URL, or `?puzzles205=old`, the game is exactly as before.
To make it the default, change the one line the file names.

### A · Chapter 4, Hesk's rope: "Doran's pillow"

- **Player's goal**: Hesk's rope, from the pier. Unchanged: Hesk's lines and the objective still say "the coil on the pier".
- **What the player knows**: Doran sleeps through things (chapter 1: only the harbour bell woke him). The opening
  taught that you creep up on a sleeping creature in Discreet (the Dino-Fly).
- **What is visible**: once Hesk has asked, Doran is sitting on the pier planks, asleep, leaning back against the coil
  (his chapter-1 doze pose). Before Hesk asks, he stands at his usual place, awake.
- **Valid actions and feedback**:
  - **Talk** while he sleeps: he snores ("no boat… no business…"), and Twinsen sees he has dozed off against Hesk's rope.
  - **E in Normal or Athletic**:
    - tug 1: Doran grips the rope ("Five more minutes"); Twinsen: "yank it and he'll wake up grumpy";
    - tug 2: Doran mumbles of the bell; Twinsen: "Gently, then. On tiptoe", and the Discreet key is shown;
    - tug 3: Doran wakes and lets go ("I was only using it as a pillow").
  - **Discreet**: the prompt reads **Ease Out**. Twinsen works it out from under him and Doran sleeps on. Asked later,
    Doran says he "dreamt I was a sail".
  - **Aggressive**: one yank wakes him at once. He lets go and gets up. Asked later: "Next time, ask. Or bring me a pillow."
- **Completion**: `c4_rope`, the rope found box and Twinsen's "Hesk will be pleased", exactly as before. Then Hesk rides.
- **Flags** (new; they only count tries): `p205_tug`, `p205_woke`, `p205_sneak`.
- **Recovery**: the third tug is the floor; nobody can be stuck. A save at any step loads in either mode (§5).
- **Cost**: no new mesh. Doran moves 7 m along the pier and plays a pose he already has.
- **Files**: `story/dig.js` (`doranOnRope`, `doranDozing`, `doranAtRope`, `ropeUnderDoran`, `takeRope`; `place('doran')`,
  the coil's prompt, Doran's talk, Hesk's ask refreshes the cast).
- **Variety**: chapter 4 had no behaviour-mode step and no "read a person" step. Wave 8's optional dog on Zeelich's
  cellar hatch is also a Discreet lift; this one is on the main route and has a person who reacts.

### B · Chapter 5, Brosk's jar: "cool water"

- **Player's goal**: Brosk's shovel, for a jar of water, as before. He now asks for **cool** water ("Water first, and
  cool, mind, not soup"). The objective says "Fill the jar with cool water".
- **What the player knows**: warm water means something hot underneath. That was the story's first clue (the kitchen
  tap, chapter 1) and the dig's rule (chapter 4's warm discs). In this chapter the vent under the island is the whole
  problem, and the oasis drink line already says the water is warm.
- **What is visible**:
  - the pump's iron pipe runs from its tank down into the pond, the pipe Twinsen fixed in chapter 4;
  - with the switch on and the pump running, a short pour falls from its end, with a ring spreading on the water.
- **Valid actions and feedback**:
  - **Fill anywhere on the rim** (the old spot included): warm. Twinsen: "Warm, and a little sour. Something underneath
    is heating it. Brosk said cool. I'll pour it back." He pours it back on the spot: no walk to Brosk to find out.
  - **Brosk, asked meanwhile**: "That pond sits on something hot these days. Catch the water before it gets in."
  - **A second warm fill**: "It's the pond's bed that's hot. The water coming in hasn't touched it yet." The star moves
    to the rim by the pipe.
  - **A third**: "The pump's pipe, then."
  - **Fill within 3 m of the pipe's end** (about 5 m of rim), either side of it: "Straight from the pipe, before the pond gets to it.
    Cool." The jar is full.
- **Completion**: `c5_water`, then Brosk's shovel, as before.
- **Flag** (new): `p205_warm`, the warm fills so far.
- **Safety**: if the pump was never fixed (`c4_pump` unset, so nothing pours in), any fill counts, as before.
- **Cost**: the pour is two meshes with one material, drawn only with the switch on (measured: §4).
- **Files**: `story/steam.js` (`coolAsked`, `atPour`, `pourSpot`, `warmFill`, Brosk's lines, the star, the objective);
  `desert.js` (`R.oasisPipe`, the pour).
- **Story fit**: the chapter's stake ("opened too fast, the steam boils the oasis", `c5_ilka_1`) is now something the
  player touches before the condensers.
- **Chapter balance**: chapter 5 already has the condenser hall's watching and the hatch switches; this is the first
  "what is true about this water" step.

### New lines (all need dubbing)

All are in `text/puzzles205.js`, with Hebrew in `text/he/puzzles205.js`.

**A, Doran (6 lines):**
- `p205_doran_snore`
- `p205_doran_grip`
- `p205_doran_grip2`
- `p205_doran_woke`
- `p205_doran_dream`
- `p205_doran_after`

**A, Twinsen (4 lines):**
- `p205_tw_asleep`
- `p205_tw_tug1`
- `p205_tw_tug2`
- `p205_tw_sneak`

**B, Brosk (2 lines):**
- `p205_trader_1`
- `p205_trader_warm`

**B, Twinsen (4 lines):**
- `p205_fill_warm1`
- `p205_fill_warm2`
- `p205_fill_warm3`
- `p205_fill_cool`

**Not spoken (no dubbing):**
- the prompt `p205_p_ease`;
- the objective line `p205_sub_water`.

**Reused, already dubbed:** `dl_oasis_steam` (Twinsen's warm-water line) and the opening's `tut_discreet` toast.

No existing line was changed.

## 4. Tests

FILLED IN BELOW AFTER THE RUNS.

## 5. Saves

The outcome flags are the old ones: `c4_rope` (the rope taken) and `c5_water` (the jar filled). So a save from either
mode, from before, during or after either puzzle, loads in the other:

- **A solved in either mode**: the rope is taken. Doran stands at his place, or, if he was eased past, sleeps on that day.
- **A mid-puzzle, ON → OFF**: Hesk has asked, and tugs may be counted. Doran stands awake off the coil and the coil is
  picked up at once.
- **A mid-puzzle, OFF → ON**: Hesk has asked and the rope is not taken. Doran dozes against the coil and the new puzzle
  starts there.
- **B solved in either mode**: the jar is filled.
- **B mid-puzzle, ON → OFF**: the jar is given, warm fills may be counted. The old fill works at once.
- **B mid-puzzle, OFF → ON**: the jar is given. The new puzzle starts there.
- **The tries counters** (`p205_*`) are ignored when the switch is off.
