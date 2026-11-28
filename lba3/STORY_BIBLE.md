# STORY BIBLE — LBA3: The Awakening

> **Renamed 28.11 (P181, the user):** the organization is now **the Sunbridge Project**, "the Project" (capital P) in
> everyday talk; it was "the Joint Project". Code keys, flags and save fields keep their old names (the chapter key
> `project`, `projoffice`, …). docs/lba-maturity/DIALOGUE-181.md lists the change.

Unofficial fan continuation of Little Big Adventure 1–2. English only. Twelve years after LBA2.
Twinsen lives on Citadel Island with Zoé and their son Arthur. Twinsun and Zeelich trade and share research;
trust is still fragile. FunFrock is dead (his old fortress and pipeline remain). Sendell is good. Two suns:
no Earth-style night. **Twinsun and Zeelich are two separate planets: the crossing between them is always by
spaceship** (Citadel Spaceport ⇄ Zeelich Spaceport; the user's decision). No ferry, boat, glider or beam crosses;
the ferry and Hesk's glider work on Twinsun only, the Esmer shuttles between Zeelich's islands only.

**The core conflict.** The Sunbridge Project drills into Twinsun for heat. It really helps people (warm water,
light, a ferry that runs on light around Twinsun, jobs on Zeelich). It is also cracking the shell around a being Sendell
protects ("her"), which is waking too early. Vesk, the Project's chief engineer and the story's villain, learns
what lies under the shell and wants its power for the Project: he hides the danger and plans a selective
evacuation (the thirty percent he chose) instead of stopping. The bore's rule (decided 20.11, P83): a stop holds the drill, and the shell
survives it for days but stays strained; backing the drill out halfway cracks it; only running the bore in reverse heals it.
The solution: turn the Project's own installations into a stabilising shield, using parts and people the
player already knows.

Tension curve: familiar routine → strange fault → contradiction in the official explanation → personal
discovery → wider danger → confrontation → coordinated rescue → home.

## Chapters (12, about 10 hours)

Target: about 10 hours for a first-time player who talks to people and does some optional things (about
50 minutes per chapter; the epilogue is a short coda after chapter 12). Each chapter: what Twinsen wants ·
what the player knows / doesn't know · the turn · what the player does · the result. Status: ✅ playable ·
🔧 partial · ⬜ to build. Budget = target minutes for a first-time player.

| # | Chapter | Region | Budget | Status |
|---|---|---|---|---|
| 1 | The Well | Citadel Island | 35 | ✅ (was the prologue) |
| 2 | The Sunbridge Project | Citadel Island | 55 | ✅ |
| 3 | Zeelich | Zeelich | 55 | ✅ (ending: Vesk flies home and seals the shaft at Citadel's station) |
| 4 | The Dig | Desert Island | 55 | ✅ (first version; tests/chapter4.mjs) |
| 5 | Steam and Sand | Desert Island | 50 | ✅ (first version; tests/chapter5.mjs) |
| 6 | The Pass | Hamalayi | 55 | ✅ (first version; tests/chapter6.mjs) |
| 7 | The Observatory | Hamalayi | 50 | ✅ (first version; tests/chapter7.mjs) |
| 8 | Evacuation | Citadel Island (changed) | 55 | ✅ (first version; tests/chapter8.mjs) |
| 9 | The Council | Zeelich upper districts | 50 | ✅ (first version; tests/chapter9.mjs) |
| 10 | Baldino's Network | all regions | 55 | ✅ (first version: five relays, the mill, the valve room, the lighthouse, the bore, the dome; tests/chapter10.mjs) |
| 11 | The Shell | the shaft, deep installation, galleries, Sendell | 45 | ✅ (ends at the door to the core) |
| 12 | The Core | the core | 40 | ✅ (own chapter since the split; same class as 11, chapter3.js) |
| — | Epilogue: Home | Citadel Island | 10 | ✅ |

Tension curve: familiar routine (1–2) → contradiction and a new world (3) → the danger is everywhere (4–7) →
the plan becomes real at home (8) → the other world's choice (9) → building the answer from everything learned
(10) → descent and resolution (11–12) → home.

### 1 — The Well ✅
- **Opening (in-engine scene, ~85 s, skippable):** the harbour in the morning: water against the pier, Doran's
  bow line pulling tight, the Sunbridge Project's cargo lift unloading a crate from the Project barge while a
  resident walks on to the ferry; one faint vibration ripples a puddle and shakes the lift's lantern — the lift
  keeps working. Home: Twinsen mends the reading lamp, Arthur fits the mast of his model boat, Zoé pots
  seedlings. Zoé's tap coughs and stops ("I fixed that yesterday." / "It worked yesterday."); Arthur: "Try the
  well. My boat needs water." The second try is a warm trickle. Twinsen: "I'll check the well." Zoé: "I'll ask
  next door." — she goes to the water office herself. Title, then control in the house. No exposition card, no
  Sendell, no Vesk; the warmth is the only hint.
- **Wants:** fix the well and be home for dinner. **Knows:** the tap stopped and ran warm; nothing about the
  Project.
- **Does:** magic ball from the cupboard; Gilbert and Mira's row: Mira won't unlock the town well for what she calls a
  pipe fault, until Zoé's proof from next door (their kettle furred with warm crystals since breakfast: "pipes don't grow
  those") gets him the lid key; the lid is rusted to the rim (Gilbert: "give it a good kick": Aggressive); Doran stamps
  Xil's permit for a rope ladder once the harbour bell wakes him (out of reach: the magic ball; Arthur knows the trick);
  (optional) overhears Tim and Lulu about the warm stone, and finds more on top of the bay rocks (Athletic jumps); wakes
  three crystals. (CH1-LONGER; docs/lba3-team/ADVENTURE_DESIGN.md ADV-3.)
- **Turn / result:** warm water, crystals, crystal mites, then Sendell: "Someone has reached her."

### 2 — The Sunbridge Project ✅
- **Wants:** the town's water back. **Vesk is useful first:** the three bypass valves bring the water back
  (hot); the Project's heat posts light every door. **Contradiction:** crystals in the station's pipes, "shell"
  readings called noise. **Zoé (playable):** finds the evacuation plan (30%). **Result:** Vesk leaves: the
  beam lifts him to his ship; Arthur's radio reaches Baldino, who has radioed Doran the start code of the Project's
  ship at Citadel Spaceport (passenger flights are grounded; a Project flight is the exception); Doran meets
  Twinsen at the spaceport and flies him to Zeelich.

### 3 — Zeelich ✅ (ending changes)
- **Wants:** reach Baldino, stop Vesk. **The other side:** Zeelich lives on the Project. **Setback:** the plan
  is confiscated by a Project guard who meets the ship on Zeelich Spaceport, recovered in the depot. **Revelation (Baldino):** the shell
  around Twinsun; Vesk's bore at Citadel's station is drilling through it, backing it out halfway cracks it (a stop only holds it), and Vesk steers
  the whole bore from his platform on Zeelich. **Does:** mill cog, code cylinder, three mill brakes; Zoé tunes the lighthouse.
- **Ending (SHAFT-CITADEL, the user's decision of 2.11.2026: the planets are joined by spaceship only):** the shield
  drops; Vesk will not listen, takes the platform's lift down to his ship's berth under the deck and **flies home to
  Twinsun** (his ship is seen leaving over the clouds). Hours later the platform console reads the shaft at Citadel's
  station **sealed from below** (blast doors, a code only the bore's own network can open); Arthur, on the Project's
  channel, heard the ship land inside the old fort ("Seal it behind me"), and Zoé saw it come down from the lighthouse.
  Baldino: we can't open it yet, so learn what the shell is; the first crystals were dug up on Desert Island. Doran
  flies Twinsen home to Citadel Spaceport and takes the Project's ferry south from there (chapter 4 opens at Kesh's pier).

### 4 — The Dig ✅ (Desert Island)
- **Wants:** learn what the shell is. **Knows:** crystals came from a dig. **Doesn't know:** that the heat
  is leaking out of the whole planet, not only under Citadel.
- **Place:** a dry island of mesas and wind; a village around a dying oasis; the Project's research post at an
  old excavation; FunFrock-era ruins half buried in sand.
- **People:** Professor Ilka (Rabbibunny geologist, found the first crystals, sacked by the Project for asking
  questions); Hesk (Grobo caravan driver, sand-yacht); Mother Tarra (village elder); Project foreman Dallan (Project
  security who has guarded the dig for a year and runs the post: follows rules, hard but not cruel; he is not the
  unnamed guard who took the plan on Zeelich, though he wears the same uniform — STORY-FIX 19.11).
- **Does:** gets the oasis pump running again (ADV-2: Brosk blames the test bore's tremors, Sani hears from the roof
  that two gears clack and one grinds; at the tower a gust shows which, the ball knocks it loose, and the pipe joint
  the tremors shook apart is pushed home), then rides Hesk's sand-yacht; enters the dig's gate code himself (the
  keypad's worn keys, the order from Ilka's notebook);
  sneaks into the fenced dig at the time of the sandstorm (cover moves with the wind); in the dig's lowest
  trench finds carvings older than FunFrock: a map of the shell with **vents**, places where the planet
  breathes out heat.
- **Turn:** Ilka reads the carvings: the vents are closing because the Project draws the heat to one point.
- **Result:** the shell needs its vents open. One is under this island, blocked by the Project's test bore.

### 5 — Steam and Sand ✅ (Desert Island)
- **Wants:** open the desert vent. **Setback:** the test bore is pressurised; opening it badly would boil the
  oasis. Dallan seizes the ferry and orders everyone onto the Project's evacuation list — the village is not on
  it.
- **Does:** reroutes steam through the old FunFrock condensers (a valve-and-pressure puzzle that grows from
  chapter 2's valves); a fight with Project drones in the steam halls; the vent opens in a set piece (geysers,
  sand-yacht escape). Zoé (radio) reads the shell map Ilka sent to Citadel and finds the second vent: in the
  Hamalayi ice.
- **Result:** the oasis is saved and the village owes Twinsen; Dallan, stranded with them, starts to doubt.
  Hesk flies Twinsen north in an old FunFrock cargo glider (Baldino's spare parts; it can glide, not climb).

### 6 — The Pass ✅ (Hamalayi)
- **Wants:** reach the ice vent. **The world changes:** the ice is melting from below; villages are cut off
  by slides; meltwater floods the lower paths.
- **People:** Yorna (old Grobo mountain guide), Pim (her grandson, Arthur's age, wants to be useful); the
  village of Lhar.
- **Does:** the evacuation the plan ignores, made playable: guides villagers across the pass (escort, ice
  bridges raised with the ball, a rope-and-pulley lift); thaws a frozen winch with the Project's own heat post;
  defends the column from ice mites.
- **Result:** Lhar is safe in the old monastery; Yorna knows the way to the vent, past the Observatory.

### 7 — The Observatory ✅ (Hamalayi)
- **Wants:** open the ice vent. **Revelation part 1:** the Observatory is an old Sendell shrine; Sendell speaks
  plainly for the first time — she has been holding the shell with her own light and is fading. "I cannot do
  this alone any more."
- **Does:** restores the Observatory's mirror array (light puzzle with the ball and rotating mirrors, sun
  positions — two suns); opens the ice vent in a race against the melt; a duel with a Project heavy drone.
- **Result:** two vents open; the quakes ease for a while. Arthur's radio: Citadel is evacuating — the
  Project's way.

### 8 — Evacuation ✅ (Citadel Island, changed)
- **Wants:** get everyone out, not 30%. **The familiar island changed:** queues for the Project ships at the spaceport,
  the heat posts dark, the square fenced, the well steaming, people packing.
- **Does:** Zoé (playable) and Twinsen split up: Zoé gets the hill families to the lighthouse cliffs with Doran's
  fishing boats; Twinsen opens the old FunFrock tunnels as shelters (the fortress, the depot), deals with the
  Project's crowd-control drones, and convinces Gilbert, Mira and Pippa to help (each one's local problem pays
  off). Vesk's message from below: he will finish the bore in three days.
- **Result:** the island is safe without the Project's list. Mira finds the old valve-control room; Zoé finds
  that the lighthouse signal reaches Zeelich's council chamber. Twinsen boards a Project ship at Citadel
  Spaceport; it sets him down on Zeelich Spaceport (chapter 9).

### 9 — The Council ✅ (Zeelich upper districts; as built: docs/lba3-production/STORY_MAP.md)
- **Wants:** Zeelich's council to order the bore reversed. **The other world's choice:** the council fears
  the cold if the Project stops; Nara and Oku speak for Twinsen; Dallan arrives with Ilka's proof.
- **Does:** reaches the upper districts (cloud lifts, Esmer bureaucracy as comedy and puzzle); gets into the
  Project HQ archive for the bore's master plans (stealth, disguise as a technician); presents the proof.
- **Turn:** the council agrees, but only Vesk's console in the core can switch the bore; and the shaft code
  must come from all the Project's stations at once — Baldino's network.
- **Result:** permission and the plans; Baldino starts building.

### 10 — Baldino's Network ✅ (all regions; as built: docs/lba3-production/STORY_MAP.md)
- **Wants:** build the network from parts and people the player knows. **Does:** a chapter of five tasks in
  any order, each in a region already visited and each using a mechanic learned there: Citadel (Mira's valves,
  water to cool the emitter), Zeelich (Oku's mills released), the lighthouse (Zoé's sun–wave–star signal),
  Desert Island (Ilka and Dallan hold the vent open), Hamalayi (Yorna and Pim keep the mirror array aimed).
  Baldino's inventions have limits: the relay radio needs line of sight, the coupler overheats. Hesk's glider
  flies between Twinsun's regions only; between Zeelich and Twinsun Twinsen takes the spaceship.
- **Result:** all stations online. Baldino takes a ship to Citadel and waits at the bore in the station's yard (the
  shaft's top); his code box on the Project's own code line sends the code, and the blast doors over the collar open.
  Twinsen reaches the station by Twinsun's own routes (Hesk's glider, then on foot).

### 11 — The Shell 🔧 (rooms built)
- **Wants:** reach the core. **Does:** the shaft from Citadel's station (its lift comes back up beside the collar), the
  deep installation (cooling valves, ladder, drone), the crystal galleries (pillars, stones). **Result:** Sendell's chamber.

### 12 — The Core 🔧
- **Revelation part 2 (Sendell):** "She" is young and not ready; turning off is not enough; push the other way.
- **Does:** the core: three pylons by bank shots from their throw plates while the guardian fights; Zoé, Mira and Oku answer by
  radio in turn. **Vesk will not let go:** he overloads the guardian and raises a coil over his console;
  Twinsen breaks it with the ball (three hits), the console bursts, Twinsen switches the bore to shield mode
  himself, and the council's guards come down for Vesk.
- **Result:** the shell holds. → Epilogue: dinner at home, free roam.

## Cast (for writing; not shown to the player)

| Character | Wants | Fears / avoids | Knows | Helps / obstructs | Changes |
|---|---|---|---|---|---|
| **Twinsen** | a quiet life; to help | being a legend people wait for | the world's history; not the science | the player | from fixing a well to saving two worlds, still practical |
| **Zoé** | the truth; family safe | being told to stay home | town gossip, how to sneak | finds the plan, broadcasts the warning, playable twice | from worried to the one who moves the island |
| **Arthur** | to be included | being treated as a baby | radios, kids' secrets | fixes the radio, hears Vesk's ship land in the old fort on the Project's channel (ch. 3), relays in the finale | gets his real job, not a chosen-one moment |
| **Baldino** | to build the thing that works | being ignored | the shell, machines | inventions with limits (override key; the network) | proves the reversal works |
| **Vesk** (villain) | the power under the shell, for the Project and Zeelich's upper districts | losing control, being made small | the readings, and what they mean | charming and useful at first (valves, water, the Project's ferry round Twinsun), then obstructs (link cut, guards, the evacuation he chose) | believes only he should decide who gets the heat: overloads the guardian in the core when the field would give every station a say; when Irsa reports Mill Lane running without him he turns his key and shows the lock — but does not repent, and is handed to the joint council with the falsified records and the excluded residents on his account (VESK.md, 20.11) |
| **Sendell** | to protect "her" | waking her too soon | everything below | warnings, then the plain truth | asks for help instead of saving everyone |
| **Doran** | to sleep, to sail | fuss | the sea, the ferry | stamp; flies the Project's ship to Zeelich with Baldino's start code, then the ferry to Desert Island | sails, then flies, into the unknown |
| **Mira** | rules followed, credit for the office | blame | every pipe on the island | lid key, valve map, opens the valves in the finale | from bureaucrat to hero of the report |
| **Gilbert** | his water and his refund | being cheated | old FunFrock days | grumbles, local history | gets his water (and refund) |
| **Xil** | his cargo moved | missing business | the Project's cargo | rope ladder, gossip about Vesk | — |
| **Pippa** | to sell | running out of stock | what people are buying | shop; stock changes with events (clovers before the evacuation) | — |
| **Bram** (new) | his pump kept working | being made obsolete | fifty years of the lane's water | The Old Pump; the lane's water in the evacuation | — |
| **Officer Odile** (new) | forms filled in properly | the wrong category | what crosses the quay | holds the "soup pot" Xil shipped; clears its papers once it is shown to be machinery | — |
| **Nell** (new) | her engine running; spare parts | waiting three weeks for a shuttle | imported machines; the posts that trip | the heat coupler Xil ordered for her (couplers overheat: cool them in water); pays Twinsen part of Xil's fee | — |
| **Tim / Lulu** | adventure without trouble | Tim's mum | the glowing stones on the beach | the crystal clue | — |
| **Nara** | business is good | the Project leaving | street gossip | directions; changes her mind when she sees the plan | — |
| **Oku** | the old wind back | forgetting | mills and old Zeelich | mill brakes; releases them in the finale | — |

## Twelve years on (docs/TWELVE_YEARS.md)
What separates the originals' history from this sequel's inventions is recorded there. Proposed developments for
the twelve-year gap (this sequel's inventions, not the originals' canon; implemented in that pass):
- **Zoé's work**: she keeps the Water Office's connection register (which houses get the Project's heat next).
  Her board at home shows Bug Street connected and the harbour row waiting — the same houses Vesk's plan leaves
  out, which is how she knows what she is looking at in chapter 2.
- **Arthur**: boats are his own interest (the model boat, a paddle boat to beat Lulu's); he borrows Twinsen's
  pliers and leaves them in his boat box.
- **Citadel's harbour** trades with Zeelich: a customs booth, Esmer cargo, Nell's repair shop for imported machines.
- **Side stories** (src/game/story/life.js): The Old Pump (Bram) and The Mislabelled Shipment (Odile, Nell, Xil).
- **Baldino's workshop** (second set; src/game/workshoplife.js, story/workshop.js): years of his work in the room;
  he works with Ilo, an Esmer engineer at the shuttle yard (mentioned, not seen). The Test Pair (optional, ch. 3):
  two bench relays and a coupler teach the network's limits early (relays talk by sight; couplers overheat); his
  thunder box on the shelf is the pulse tool of chapter 10 before it was ready.
- **Kesh, Desert Island** (third set; src/game/keshlife.js, story/kesh.js): the village keeps its water, Brosk's dates
  and Lumi's wool in one of FunFrock's old blockhouses, dug out of a dune, with a wind-catcher Kesh built on its roof.
  The Wind-Catcher (optional, from ch. 4): turn its cowl into the wind with Lumi's new screen. Lumi weaves the sails,
  screens and curtains; Hesk marks the yacht routes with flag poles; NO FERRY is chalked on his yacht stop in ch. 5.
- **Zeelich's street** (fourth set; src/game/zeelife.js, story/zeelife.js): Mother Snuff bakes the street's bread in
  the old watch house (older than the council, its crest chiselled off), on the Project's heat; Bzizz lands his nectar
  crates on its roof. The Project's heat posts are lit at the bakery, the council house and the depot, and dark (next
  quarter) at the west end and over the Wannies' burrow; Mr Pelleck re-tiles his dome with his wages from the depot's
  books. The Second Bake (optional, from ch. 3): a crate on the flue trips the oven's heat box; shove it off on the roof
  or knock it off with the ball. The street argues about the Project in every chapter it is visited.

## Peoples of Zeelich (after LBA2's models)
- **Esmers:** a single capsule for body and head, the face high on it; thin arms with cone hands; salmon skin.
  Nara, Oku, Xil, the clerk, the observatory keeper and Councillor Amaru are Esmers.
- **Mosquibees:** upright insects with a big banded abdomen, great eyes, a long proboscis and wings. They fly
  cargo and keep hives, and they know when the ground is wrong.
- **Wannies ("moles" in older notes):** a robed, pear-shaped people with a long pale snout and pale arms and feet. They live in burrows
  below the streets (cosy homes with green stone furniture) and feel the bore's heat in the old tunnels.
- **Triangle-headed townsfolk:** tall and thin, in suits and shirtsleeves, with a big inverted-triangle head,
  pointed ears and a flat top. Clerks, shopkeepers, passers-by.
- **Grobos** live on both worlds (Councillor Brum, the guard).

## Vesk's look (the villain's silhouette)
A figure of his own, as FunFrock had: a near-black greatcoat to the floor, a tall stiff collar standing up behind
his head (violet inside), angular brass pauldrons, a broad brass belt, the Project's violet emblem on his chest;
a narrow grey-violet egg of a head with a swept crest, a violet monocle, a sharp chin; a brass gauntlet with
claws on his right forearm (tools/blender/cast_poly.py build_vesk).
**He carries both worlds (P176, the user 28.11; docs/lba-maturity/VESK-176.md):** his mother was a Quetch from Citadel
who reached Zeelich long before the shuttles (she never said how; nobody believed her), his father a docker on Mill
Lane. He grew up on that lane, swept Irsa's floor and learnt pumps at her bench, and came to Citadel because he swore
to see his mother's harbour. That is why he looks half Quetch, why he never leaves Mill Lane dry, and why he wants the
one thing neither world can let go of, held in his own hand. Not said on screen before chapter 9 except as hints.

## Vesk's guards
His troopers in the Project's uniform (near-black coat, brass belt, the violet emblem), as FunFrock had his
clones: Quetch guards with a round helmet and a violet visor, and big armoured Grobo guards. They patrol the
Project's sites with the drones, carry stun rifles and batons, and are knocked out, not killed.

## Old friends and the Esmers' shuttles (the game is a love song to LBA1 and LBA2)
- **Joe the Elf** (LBA2): still in town by the square, still having trouble with his magic; he once hid in an
  Esmer shuttle and ended up on the wrong planet.
- **The Esmers' shuttles** (LBA2's round craft: red base, gold hull, blue canopy, landing legs): Zeelich's
  ordinary traffic twelve years on. One stands on its pad by Zeelich's dock (for Zeelich's islands only); others cross the skies of Citadel,
  Zeelich and Desert Island, coming and going through Bald Mountain as they always did.
- **Citadel Spaceport**: twelve years on, Citadel has a port for the shuttles, a platform on stilts in the bay
  east of the town. While the Sunbridge Project runs things (chapters 1–3) a note on the ship's hatch says passenger flights are
  grounded by its order (Project crews only: Doran flies the Project's ship across in chapter 2); from chapter 4
  the spaceship flies again — to Zeelich Spaceport only; Zeelich's other islands (Otringal, Knartas, Mosquibee
  Island, Celebration Island, Under Celebration, the CX Islet, the Platform and the rest) are reached from there by
  Esmer shuttle, places to explore with no story of their own.
- **The Temple of Bù** (LBA2, Temple-Park by Bald Mountain): the Project dug down to it; its great relief shows
  Sendell, her well and the shell's vents.
- **The guard dogs** (LBA2's, bodies 51–53): Zeelich's big-mouthed guard dogs (a round blob of head and body, a
  huge fanged mouth, bulging eyes, a collar). Vesk's Project keeps them at its depots beside his guards, and trains
  them in a yard behind Zeelich's north houses, where they bark at Twinsen from behind the palisade. A pampered
  poodle with a pink bow (LBA2's too) wanders Citadel's square, friendly.
- **The wizards** (LBA2): Bersimon the Weather Wizard still keeps his tent on Citadel's plateau (bigger inside, a
  stone room with his cauldron); he senses the warm air rising and tops up Twinsen's magic. The School of Magic on
  Desert Island, behind its great stone face: Rector Hougo (once on the honour roll with Twinsen, Aril van Koow and
  Carnogeel) and Ker'aooc the healing wizard, who "treats everybody for everything", the Project's diggers lately
  too, and heals Twinsen. Their doors are open in every chapter.
- **FunFrock's old troopers** (LBA1's fat clone soldiers in greatcoats, helmets and packs): the Project found a
  store of them in FunFrock's buried condenser hall on Desert Island and put them back to work under Vesk's
  orders. They guard the hall (ch. 5), the crowd-control yard (ch. 8) and the bore (ch. 10). FunFrock stays dead;
  his clones just never got the message.
- **The Spheros** (LBA1's round people, bodies 68–70): most went south after FunFrock fell; a few are back on
  Citadel. Pom came back for the fish; Madam Rondo walks her poodle Fifi by the square (her grandmother kept her
  striped asylum uniform from FunFrock's day).
- **FunFrock's asylum** (LBA1, where it all began): its halls under Citadel's old fort, rebuilt from LBA1's layout.
  The Council sealed it after FunFrock fell (a plaque: "NEVER AGAIN.") and everyone was glad to forget it, until the
  Project's diggers broke back in. ASYLUM-2: officially the Sunbridge Project's hostel for its Esmer workers (Foreman Ordo,
  Mama Pufa the cook, four workers off shift, a sleeper), with a front door on the fort's terrace and the block-house
  as the side door; behind it Vesk's store in the old boiler room (crates of warm crystals stamped ZEELICH, "pipe
  fittings" to the workers; one that hums, found with Arthur's pocket set, holds his office key) and his locked office
  (his notebook: he chose the sealed asylum from FunFrock's plans because no one would look there). Two of his guards
  on the store in chapters 1–2; from chapter 3 the store is cleared and the workers stay, uneasy; in chapter 8 the
  hostel takes people in. The old register is the workers' relic (its last page: Twinsen, cell 2); his cell is roped
  off as their curiosity.
- **The Temple of Bù's lower levels** (LBA1): under the LBA2 temple the Project dug into, a stair goes down to the
  old spiked maze and the dark halls past it, as Twinsen found them the first time; the crystal mites have moved
  in. The halls' far end comes back up into the temple.
- Still to come: more of LBA1's places and people.

## Writing rules
Natural English, one or two sentences per turn, longer only for big moments. Concrete details, requests and
reactions; humour from character, bureaucracy and everyday trouble. No "your destiny awaits", "an ancient
darkness awakens", "the journey has only begun". Mystery is not vagueness: the player always knows the current
goal. Important scenes are played, not narrated.

## Established facts (do not contradict)
- The well dried up because the Project diverted the groundwater; three FunFrock-era bypass valves restore it.
- Twinsun ⇄ Zeelich only by spaceship (Citadel Spaceport ⇄ Zeelich Spaceport). The Project's ferry runs on light
  on Twinsun's seas (Citadel ⇄ Desert Island); Doran can sail it, and fly the Project's ship; Baldino sent him the
  start code.
- The Project's vehicles (P83): the ferry on light runs between Twinsun's islands only; Vesk's own ship waits above
  Citadel, reached by the beam pad at the station; the Project keeps a ship at Citadel Spaceport, which Doran flies
  (Doran tells them apart in chapter 2, `c1_doran_ships`). The Sunbridge Project has run on Zeelich for ten years (its
  mills, pumps and platform); its Citadel half (the bore, the ferry, the heat posts) is new (Nara, `c2_nara_2`).
- The evacuation plan: Citadel town centre and Zeelich upper districts; ship capacity 30%.
- Zoé's lighthouse dials: sun, wave, star.
- The platform shield is fed by Zeelich's three mills; the override key = old mill cog + Project code cylinder.
- Vesk left from the beam pad at the station: the beam lifted him to his ship, which took him to Zeelich; he
  cut the link.
- The only shaft through Twinsun's shell starts at Citadel's station: the bore's collar under the derrick in the old
  fort's yard (SHAFT-CITADEL). Vesk sealed it at the end of chapter 3, after flying home from Zeelich; the network's
  code opens it in chapter 10. Zeelich's drill platform is the Project's command post: its console steers and hears
  the bore on Twinsun by the Project's channel, its shield is fed by the three mills, and its lift goes down only to
  the ship berth under the deck. No shaft, lift or passage joins the two planets.

## Open questions
- The being's name (Sendell only says "her"). Keep it unnamed unless a scene needs a name.
- Desert Island and the Hamalayi carry chapters 4–7 (decided for the 12-chapter version).

### The Dino-Fly
Twinsen's friend from LBA2, twelve years older. Too old now to carry the family over the sea (so they take the
ferry), he naps on the grass above and south-west of Twinsen's house, the spot where he lay after the storm at the start of LBA2
(DINOFLY-POS: the user's files, scene 49), follows Twinsen with his eyes, stretches his wings now
and then, and rumbles when Twinsen talks to him. Nobody flies in this game; the one exception is a hop, not a flight:
Baldino's hop-pack (below).

### Baldino's hop-pack (EQ-1; this sequel's invention, not LBA2's jetpack)
A short-hop jetpack Baldino built in his workshop: a copper tank between two brass cylinders, a lilac cap, a glass bead
that shows the charge, his bent little antenna ("makes it look finished"). Its limits are the story's, not only the
code's (src/game/jetpack.js; tests/jetpack.mjs):
- **When:** chapter 10 (Baldino's Network), after his briefing, from its peg by his workshop door; every later chapter
  too. Never before: chapters 1–9 are built on walking and jumping (the cliffs' stones, the gorge, the lift, the fences).
- **What it does:** one storey. In Athletic mode, jump and keep holding the jump: it lifts Twinsen at most 2.5 m above
  the ground he took off from (a jump: about 1.8 m), for about 2.2 s of thrust, at a walking pace; it refills by itself on
  solid ground. Held near the ground it brakes a fall (a soft landing).
- **What it can't do:** it pushes against the ground, so it needs ground within about three metres under it: over a
  drop, a gap or a cliff edge it gives up and he falls as from any jump; it never carries him over the sea or the cloud
  sea, so it can't leave an island or reach another one. It won't light indoors, underground (chapters 11–12) or under
  anything solid overhead; it can't lift him over a fence his feet don't clear, onto a roof, or up a cliff more than one
  storey at a time. Zoé never wears it. No doors while he is in the air on it.
- **Gates:** no story gate is physical from chapter 10 on except the old mill's climb, and the mill's relay still needs
  the brake (the pack only shortens the climb). Fences built against a jump (about 2.4 m and more) hold against it.
- **Uses:** Baldino's test step behind his workshop (a clover and kashes on a deck a jump can't reach), the old mill's
  stair-stones (every other stone), soft landings.
