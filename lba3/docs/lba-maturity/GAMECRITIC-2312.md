# The Awakening, played from A to Z by a critic (23.12.2026)

*Work in progress: chapters are added as they are played.*

How to read this. **Played** = done with real inputs by a scripted player. **Seen** = judged from a picture.
**Read** = from the source only. Picture numbers (A5, B3...) are in `critic-2312/`. Sizes: S = an hour, M = a day,
L = more. The cloud draws in software, so nothing here is about speed.

## 2. By chapter and place

### Title, Quick Setup, opening film
Played and seen. The film lasts 122 seconds.

**Strengths.** The notebook drawings tell twelve years of history in twenty seconds. The crystals are a strong
image. The film goes from sea to harbour to drill to kitchen without a cut that confuses. The family at breakfast is warm.

| # | What the player sees | Why it matters | Fix | How sure |
|---|---|---|---|---|
| O1 | Quick Setup has **Classic** (tank turning) already chosen (A2). | Most itch players have never used tank controls. "He walks badly" is decided in the first minute. | Preselect Modern; keep Classic one click away, named "as in LBA2". Setup screen and its defaults. **S** | seen, every time |
| O2 | The title has two credits that disagree: English voices "made with ElevenLabs", then "generated with Piper". Both are tiny and pale over a busy town (A1). | It is the first text he meets. It looks unfinished, and one of the two is wrong. | One true line, moved to a Credits button; a darker band behind the menu. **S** | seen |
| O3 | A mast stands in front of SUNBRIDGE on the banner, and a lamp in front of sleeping Doran (A3). | This shot introduces the Project's name. | Move the camera 1.5 m to the side. `opening` film. **S** | seen |
| O4 | Close-ups of Arthur and Zoé are against a bare beige wall. | The rest of the kitchen is rich, so the empty wall stands out. | Turn the camera to the dresser, or hang two pictures. **S** | seen |
| O5 | "Twelve years after Twinsen's last adventure" is a very small line. | It is the one fact a new player needs. | Twice the size, one second longer. **S** | seen |

### Chapter 1: The Well (house, town, harbour, well)
Played from a new game, with 60 pictures. The script knows the way and needs about 6 minutes to reach the well; a
person will need 12 to 20.

**Strengths.** The town is the game's best shop window: dense, colourful, full of people with an opinion. Lines are
short and dry, and each voice is its own. The knocking pipe pulls the player outside before anybody gives an order.
Petting the Dino-Fly (A15) is pure LBA. The outline that shows Twinsen through a tree works (A8).

| # | What the player sees | Why it matters | Fix | How sure |
|---|---|---|---|---|
| W1 | **In a talk, the camera stands right behind Twinsen.** His cape covers the middle of the picture (A5). Lulu is completely hidden (A6). A signpost takes a third of the first talk with Zoé (A4). | People are this game's best thing, and the talk is where they should be seen. This is met many times an hour. | Go over his shoulder: put him in the outer fifth. With two speakers, frame both and leave him out. Reject a spot when a prop fills more than about 15 % of the picture. Talk camera. **M** | played, almost every outdoor talk |
| W2 | The goal reads **"Next: Optional: what did Tim throw in the well?"** (A9). | He goes after an optional thing thinking it is the way on. The owner's rule is that optional tasks stay secret. | Add `pr_obj_tim` to `OPTIONAL_SUBS` in `src/game/journal613.js`. **S** | played, every time |
| W3 | A counter is shown as a step: "Next: 0/3", "Next: 3/3" (A10). | It reads as a bug. | In `src/game/hud.js` (about line 440) join a bare counter to the goal: "Wake the three dark crystals 2/3". **S** | played |
| W4 | **"Stuck? The journal (J) has a hint."** appears exactly when he succeeds (A10), and again after the yard. | The game says he failed at the moment he won. | Reset the timer on any progress, and hold it back for 20 s after any toast. `hint613.js`. **S** | played, twice |
| W5 | "Get the lid key from Mira at the water office", while Mira stands beside the well. | A walk to an empty office. | Change `oh_pr_key` to "from Mira, by the well". **S** | played |
| W6 | Treetops, awnings, a statue's head and roofs fill the front of the picture (A7). | He walks blind for a second or two in the most visited place. | Fade whatever stands between the camera and him within 4 m, not only what covers him. **M** | played, about 9 of 60 pictures |
| W7 | The goal says how to do it: "Kick the lid open: Aggressive (F3), then W by the lid's weak spot". | The first small puzzle solves itself. | Goal: "The lid is rusted shut". Move the keys to a hint after 30 s. **S** | played |
| W8 | The house and the water office are very wide. One floor tile runs through the whole place, and furniture stands in islands (A11). | He is small and reading is hard. A home that size does not feel like a home. | Bring the room camera 25 % nearer. Give each part its own floor: kitchen stone, wood by the fire, office carpet. **M** | seen |

### Under the well (first cave, first boss)
Played four times.

**Strengths.** The crystal recess is handsome. "Things that hum wake up" is a clear rule, and the whole game uses it later.

| # | What the player sees | Why it matters | Fix | How sure |
|---|---|---|---|---|
| C1 | The strainer tick is the first real fight, about ten minutes in. A script that knows the trick lost 9 to 40 health, and three clovers in one run. | A new player may leave here. | Third failure: the tell gets longer and a line names the trick. Try it with two people who have never played. **S** | played by a script; **needs people** |
| C2 | Three messages pile up over the picture at once (A10). | Nobody reads three boxes during action. | One at a time. A newer message of the same kind replaces the older one. **S** | played |
| C3 | "Find the source of the heat" says nothing about this room. The third crystal hides behind a wall corner. | He circles a dark room. | When he sees the first dark crystal, change the goal to "Wake the dark crystals". A faint glow on the third. **S** | played |
| C4 | The camera is far, and props are the same grey-brown as the floor. | He misses the chest and the valve. | Camera 20 % nearer; a warm rim light on things that can be used. **M** | seen |

### Chapter 2: The Project (three valves)
Orchard, depot and cliffs played with real inputs.

**Strengths.** **The Whispering Cliffs are the model for the rest of the game**: three targets, a hint in a
grandfather's words, wind to listen to, one taut rope to notice, and then the ground itself moves (A13). The reward
is a changed town, not only a number (A14). "Vesk sent me." "Nobody told me." is a joke that also builds the world.

| # | What the player sees | Why it matters | Fix | How sure |
|---|---|---|---|---|
| P1 | "Next:" names the depot first. It is the hardest of the three (health 10 to 5 in one visit). | New players do lists in order. | List the orchard first, then the cliffs, then the depot. **S** | played |
| P2 | At the depot the valve and Twinsen are behind a fat pipe and a mast while drones shoot (A12). | He is hit by things he can't see. | Move the mast; give the yard a camera from the open side. **S** | played |
| P3 | At the pipe map Mira speaks from another desk and nobody is in the frame (A11). | He doesn't know who speaks. The cliffs' only clue is in this line. | Cut to Mira for her line. **S** | played |
| P4 | Rock patches on the grass have straight cut edges. | They look like missing ground. | Blend the edges, or ring them with small stones. **S** | seen |
