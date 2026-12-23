---
name: lba-style-3d-game
description: Design, build and judge 3D action-adventure games in the style of Little Big Adventure and of our own LBA3 The Awakening (three.js in the browser) - rooms, islands, quests, puzzles, enemies, camera, people, items, look, performance and tests. Use it for any work on LBA3's gameplay or places, for a new game or prototype in that style, and when the owner says a place feels empty, unclear, unfinished or messy, that they got stuck or do not know what to do, or in Hebrew משחק תלת ממד, חדר, מקדש, חידה, "ריק", "לא ברור", "לא אפוי", "נתקעתי", "מה עושים פה". For the models themselves use blender-mesh beside it.
---

# A 3D adventure in LBA's style

The feeling to protect: a small, odd, warm world seen from above like a toy theatre, where a gentle hero talks to
everyone, pokes at everything, and solves things by noticing. Every rule here came from a player's complaint, most of
them the owner's, so the reason matters more than the wording.

## 1. A place must have a reason

Before building a room, corridor or island part, answer in one line each:

- **What does the player do here** that he does nowhere else? (cross the rolling balls, read the two floors' map)
- **What does it give the game?** A step of the story, a skill, a prize worth the walk, a way through, a person.
- **How does he know?** What he sees from the doorway that tells him.

If the answers are weak, remove the space or close it off honestly (a rockfall, a wall), rather than fill it with
crates. "Empty" and "messy" are the same fault: things with no purpose. Give each part of a large room one purpose of
its own, a look of its own (floor tone, light), and a clear way between the parts. A connection the map promises must
really connect, or show why not.

A room that belongs to somebody answers *who lives here*, not only *what happened here*: a few traces of habits kept
for years (the chair pulled out, the bottle behind the books, what they tried and threw away) say more than a note.
What is on the floor and walls should also tell him which room he is in, so that a map on the wall is of use.

Think it through before building: write the plan by zones, mark them on a picture, and let the owner choose. He
decides from marked pictures, not from words.

## 2. The player always knows what to do

- **The next step is on screen** in a few plain words that say *what* and *where*, and the thing itself stands out:
  a light, a colour, a small glint near it. Clear, not shouting: one accent on one target.
- **Name things as the player sees them.** "The red lever on the platform", not "the mechanism".
- **Cause is visible.** He pulls a lever and sees what moved. If the effect is elsewhere, show it or say it.
- **The answer must be needed.** If the door opens without the code, the code is a joke. Test each puzzle by trying to
  skip it, and by trying it with another tool.
- **Each spell, tool and vehicle does something of its own.** Two that differ only in colour are one.
- **Nobody gets stuck.** Every pit, pocket and corner has a way out or puts him back on walked floor. Every item a
  quest needs can be got again. Every state survives save and load in the middle, and old saves still open.
- **Danger is announced.** A tell before each hit, a rhythm to learn, a small price for a mistake.

## 3. Look

- Caricatured proportions, strong silhouettes, saturated clothes against calmer ground. Everything reads at 13 m.
- Thick walls with recessed openings, frames, plinths, overhanging roofs. No bare primitives, no paper planes.
- **One material family per role in a region** (paving, cliff, house wall). Two stones doing one job look like a bug.
- Texture is painterly, scaled to the world, with no two neighbouring things in the same picture. Colour does not carry
  meaning alone.
- Indoors: a cutaway doll's house. Only the walls between the camera and the hero come down, enough to see his feet;
  the rest stays, so it feels like a room. Rock and walls in front of a lower floor are cut to the lower floor.
- Light tells the way: warm by what matters, dim where nothing is.
- Feet on the ground, nothing floating, nothing flickering, doors on their hinges, stairs he can really climb.

## 4. People

Each has a silhouette, a voice, a worry of their own, and something to say that changes after the story does. Short
lines, dry kindness, jokes from character. No line that only explains controls. Motives cause events: an enemy wants
something. Someone who left is gone from his old spot, and so is his boat.

## 5. How it is built (LBA3)

Three.js, plain ES modules, no build step; the code is in `lba3/src/`.

| Need | Where |
|---|---|
| Renderer, camera, physics, rig, sound, light | `src/engine/` |
| Places | `src/game/*.js` (an island or room each), `src/game/temple161plan.js` for grid rooms |
| Story steps and what can be used | `src/game/story/*.js`: apply, interactables, interact, update |
| Models | `blender-mesh` skill, loaded by `src/game/kitpack.js`; builders in `props.js`, `architecture.js` |
| Words | `src/game/text/`, with the Hebrew twin in `text/he/`, then `node tools/he-bundle.mjs` |
| What exists already | `docs/lba-maturity/FEEDBACK-REGISTRY.md`: search it before building, and add a row after |

- **A switch for each change:** `const X = typeof location === 'undefined' || !/[?&]name=old\b/.test(location.search);`
  On by default; `?name=old` is the game before it. It gives before/after pictures and a way back.
- **Reuse before adding.** A second system for a thing the game has (markers, dialogue, chests) will disagree with it.
- **Fix the kind, not the case.** When one crate floats, look for all of them.
- Balls, NPCs and hazards stand still in films, talks and rides. State lives in story flags, never only in a mesh.

A new game in this style: start with one room, one person, one puzzle and one enemy, finished to the look above, and
playable from start to end with saving. Widen only after somebody has played it without asking a question. Reuse
LBA3's engine folder rather than starting a new one; own names, characters and art, nothing copied from LBA.

## 6. Speed

The owner plays on a laptop. Draw calls and stalls hurt more than triangles. Merge by shared material, build regions
when needed, warm shaders before they are seen, allocate nothing per frame, search for things a few times a second and
not every frame. Keep a new place at or under the triangles and draw calls of what it replaces, and give the numbers.
A stall is measured on a real graphics card; a headless run says only whether it works.

Read a stall by its shape before changing anything. Report the middle frame, the 95th percentile and the worst, never
the average, and beside each stall the counts from `renderer.info`:

| What is seen | Likely cause | What to do |
|---|---|---|
| once, when a thing first appears; `programs` goes up | a shader compiles | warm it with its real lights and shadows; the shadow's own shader compiles separately |
| when a light goes on or off | every lit material compiles again | keep the number of lights; set the intensity to 0, or move a lamp from the pool |
| `textures` goes up | a large picture is sent to the card | send it earlier with `initTexture` |
| at a steady rhythm; the heap climbs and drops | garbage | reuse vectors and arrays |
| worse the longer he plays; `geometries` climbs | things never freed | dispose with the place; the count returns to the same number |
| always, better in a small window | pixels, transparent layers, shadows | the picture settings, before the models |

## 7. Prove it

1. Look at pictures from the game's camera at each spot the player will stand, before and after. In tests, render a
   frame before the screenshot or the picture is of another place.
2. Play the change by keys, not by setting flags: arrive, do it, do it wrong, leave, come back, save and load inside.
3. A test in `lba3/tests/` with one check per promise made to the player, `SERVE=1 node tests/x.mjs`, one browser at a
   time; then the suites of its neighbours, `dialogue-check`, `module-parse`, and `feedback-guard` for the chapters
   touched. Report failures as they are; never weaken a check to pass.
4. Show the owner the pictures and ask one clear question. Merging follows his yes, and a release needs its own yes.

Deeper reading when the work calls for it: `lba3/PROJECT_BRIEF.md` (story and rules), `lba3/docs/ART_KIT.md` (sizes and
palette), `lba3/docs/LBA2_VISUAL_NOTES.md`, `lba3/docs/lba-maturity/BEHAVIOUR-MODES.md`, `lba3/docs/COMBAT.md`,
`lba3/tests/README.md`, `lba3/docs/lba-maturity/AGENT-PREAMBLE.md`.
