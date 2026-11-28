# LIGHTING-SPEC: what is built (stage by stage)

The user's spec: `LIGHTING-SPEC.md`. Branch `light-spec`. Everything below is behind `?light=new` until the user
approves; without the switch the game is exactly as before (see "Switch off" below).

Automated runtime only (SwiftShader, headless Chromium, 1280×720, one shared machine): the pictures show the look, the
numbers are counts (draw calls, triangles, programs, lights). None is a GPU time or a frame time on the user's GTX 1050 or
UHD 620/630; those are listed under "For the Acer" at the end.

| Stage | What | State |
|---|---|---|
| 0 | P166: Zoé's mini-mission (the Project office) darker, after hours | built, sheet-1, waiting for the user's look |
| 1 | Citadel (open air) and Twinsen's house | built, sheet-1, waiting for the user's look |
| 2 | the well and Zeelich | not started (identity profile) |
| 3 | everything else | not started (identity profile) |

## §1 The renderer as it is (read from the running game, not from preset labels)

- Tone mapping: three's Neutral, exposure 1.0 (`renderer.js`). Output pass: WA-13's chroma grade (one uniform), an
  area's grade/tint (`setGrade`) and the weather's frame tint (`setLightTint`).
- Bloom: High only (UnrealBloom strength 0.22, radius 0.35, threshold 0.92, its input made finite: P155).
- Pixel ratio in these runs: High 1.0 (1280×720), Low 0.85 (1088×612). MSAA/FXAA per preset as before.
- Lights in the scene, always: one HemisphereLight (sky fill), one DirectionalLight (the island sun; the one shadow
  caster: High 4096 map over ±48 m, Medium/Low 1024 over ±36 m), and the light pool's fixed point lights (High 8,
  Medium 4, Low 2, battery 2; `lightpool.js`). The builders' own lamps are invisible markers the pool copies from; a
  room's markers hide with its group, so no old light survives an area change and the count never changes.
- Who writes the light each frame: `environment.js` (palette, storm, a room's `R.indoor` multipliers, a region's env),
  `weather.js` (outdoor modifiers and its morning → noon → golden-hour day, no night), DEPTH-LOOK (`?depth=light`, off),
  the rooms' updaters (their lamps' flicker), the light pool (nearest lamps, with fades).
- **Finding: the people ignored every scene light.** `characters.js LbaMaterial` (LBA2's colour ramp: every person, the
  dogs, gulls, the Dino-Fly, the laundry) throws three's lighting away and shades from one fixed direction; only the
  sun's shadow darkens it (×0.62). `LBA_LEVEL` was exported but never set. So in a dark room Zoé and the guard stayed
  fully lit, no lamp reached a face, and a second sun could never show on Twinsen. Adding lights would not have
  changed that; the ramp shader has to read them (below).

## The controller (`src/engine/lightspec.js`)

One module, one call a frame (`main.js`, after `Environment.update`), nothing saved:

- **Profile** = world × place (`PLACES`, e.g. `twinsun:exterior`) → the area's own (`AREAS`, by room id) → story
  conditions (`STORY`: `when(game)` + a patch; empty in stages 0–1, the slot for e.g. a power cut). A missing field is
  the identity (today's picture), so an area not yet staged looks exactly as before.
- Fields a level designer sets: `sunK`, `hemiK` (× what the palette, weather and `R.indoor` set), `hemiTo/hemiMix`,
  `groundTo/groundMix` (the fill's colour), `sun2` (`'sky'` or a room's own `{ dir, col, k, wrap }`), `discs`,
  `char: { level, lamp, sun2 }` (the people's light), `pools` (authored light pools' strength). No shader per area.
- **Who owns what:** the palette, weather and `R.indoor` stay the owners of the base values; the controller multiplies
  them. A cutscene, a skipped scene or a load needs nothing: the profile is a function of the room, the flags and the
  weather, evaluated every frame. Values blend with a ~0.17 s time constant and snap when the area changes (behind the
  black).
- **Twinsun's second sun:** a directional, diffuse-only term appended to three's lights chunk (one `vec4[2]` uniform
  shared by every lit program; strength 0 = no term). The first sun stays the one shadow-casting light with its fixed
  direction (the static shadow cache is keyed on it: no rebuild). Its sky state follows the weather's own day (no new
  clock): noon both suns up (the second opposite the first, 22° high, pale, 0.26 of the first), golden hour one low warm
  sun (6°, amber, 0.6) from the east over the sea while the first stays high, morning low and rose-white. Weather's cover
  (rain, storm, haze) eases it out (muted overcast); it fades out as it reaches the horizon. Weather off (the tests,
  the setting off): noon.
- **Sun discs** in the sky dome (two soft discs with a small halo, dimmed under cloud). The dome is drawn behind
  everything with the depth test on, so a roof or a ridge hides a disc. At the play camera's pitch they are rarely in
  frame (none of sheet-1's pictures shows one).
- **The people:** `LbaMaterial` under the switch reads the area's level, the light pool's lamps (a soft half-Lambert so
  a face turned from the lamp is not black) and the second sun, on top of its ramp (its cache key gets `-ls`; the
  identity values give exactly the old ramp). **Shared material: for the character artist to review** (`characters.js`
  2 lines, the shader text in `lightspec.js CHAR`).
- **Authored light pools** (`lightPools`): soft pools of lamplight or window light, one merged additive mesh per room,
  1.2 cm over the floor, no depth write (no z-fighting), never casting. One shared material, made in the warm-up. They
  keep lamps reading as lit on Low's 2 real lights; the rung sets their strength (High 0.6, Medium 0.78, Low 1.0: the
  more real lamps draw the pool, the fainter the authored one).
- **Light pool priority** (`lightpool.js`, 1 line): a marker with `userData.lsPri` (the guard's torch) keeps a light
  before the nearer lamps, also with Low's 2 slots.

## Stage 0: P166, Zoé's mini-mission after hours

- The office's profile: the sun's leftover fill ×0.18, the sky fill ×0.56 and drawn to a cool blue (#7f95c8), the
  bounce to near black; the people at 0.66 of their ramp, lit by the lamps (gain 0.3).
- `interiors.js buildProjOffice` (under the switch): the two overhead lamps turned down to a night glow (22 → 3.5), the
  wall sconces' cyan 2.4 → 1.4, the hologram 5 → 6; `officeAfterHours`: a desk lamp on each of the four desks (prop +
  a warm lamp marker), warm floor pools before them, the hologram's cyan round the table, the open door's daylight
  square, faint pools under the overheads. The dark between the desks is where she sneaks.
- **The guard's light:** his torch now lights the floor where its beam ends (a lamp marker the controller moves there
  each frame, first in the pool), on top of the existing beam and sight fan. The fan itself reads strongly in the dark
  room (it was faint on the bright tiles before); its code is untouched.
- **Not changed:** detection (Watcher's range, angle, notice, cool, cover rules: the user's tuning of 17.11), colliders,
  lockers, givers, prompts, the exit, the patrol. Chapter 10's office part (`throttle.js`) uses the same room, so it
  gets the same light by state (no picture: chapter 10). No light affects being seen (a possible follow-up, a gameplay
  change: the user's call).

## Stage 1: Citadel and Twinsen's house

- **Citadel's open air** (`twinsun:exterior`): the second sun as above, the sky fill ×0.88 (the second sun's directional
  light replaces part of the even fill: shaded sides get a direction, not an overall lift), the people take the second
  sun (gain 0.55). At noon the change is small by design (luma +2…+5 %): the cast shadows keep their depth and the
  street testers loved (P174) keeps its look. At the golden hour the low sun picks out the faces turned east: the
  lighthouse's front, the rocks, Twinsen's back (sheet rows lighthouse / turn).
- **Twinsen's house:** the island's full sun no longer lights it as if it had no roof (sun ×0.5, fill ×0.72, warmed a
  little); the daylight comes in from the north and west windows' side (the second-sun term as a soft window light), with
  a square of daylight on the floor before each window; the stove's and lamps' light reaches the people (gain 0.22).
  Modest on purpose (luma −6 %): the house is one of the places testers loved.

## Numbers (sheet-1's spots; High chosen by hand, then Medium, then Low; before = no switch, after = `?light=new`; both `?weather=1`, pinned clear, noon unless the spot says golden)

Programs in all: 239 → 243 once the tool had switched High → Medium → Low by hand (the 4: the light pools' material,
one variant per rung); 93 → 95 after load at High. **Programs first made at a spot: 0 in both runs, everywhere** (the
house's Medium/Low lines made 81/82 and 65/66: that is the tool's own hand switch of the preset, +1 each for the pools).

| spot | preset | draws before → after | triangles | lights lit: pool lamps/slots (+ sun + sky fill in both) | textures | mean luma before → after |
|---|---|---|---|---|---|---|
| office (Zoé crouched) | high | 134 → 137 | 263k → 266k | 8/8 → 8/8 | 482 → 483 | 27.8 → 16.5 |
| office | medium | 121 → 124 | 263k → 266k | 4/4 → 4/4 | 482 → 483 | 24.6 → 14.1 |
| office | low | 78 → 81 | 145k → 147k | 2/2 → 2/2 | +1 | 23.6 → 13.4 |
| office2 (torch at her) | high | 135 → 138 | 263k → 266k | 8/8 → 8/8 | +1 | 24.2 → 14.9 |
| office2 | low | 79 → 82 | 145k → 147k | 2/2 → 2/2 | +1 | 18.7 → 10.8 |
| house | high | 73 → 74 | 230k → 230k | 8/8 → 8/8 | 455 → 456 | 66.3 → 61.8 |
| house | low | 59 → 60 | 230k → 230k | 2/2 → 2/2 | +1 | 62.3 → 57.6 |
| house2 (north windows) | high | 85 → 86 | 230k → 230k | 8/8 → 8/8 | +1 | 63.4 → 59.0 |
| cellar (not staged: identity) | high | 124 → 124 | 108k → 108k | 2/8 → 2/8 | +1 | 48.4 → 48.4 |
| street | high | 353 → 353 | 1090k → 1090k | 1/8 → 1/8 | +1 | 81.8 → 84.6 |
| street | medium | 328 → 329 | 1035k → 1035k | 1/4 → 1/4 | +1 | 81.8 → 84.7 |
| street | low | 258 → 259 | 799k → 800k | 1/2 → 1/2 | +1 | 85.9 → 88.6 |
| street2 | high | 164 → 164 | 449k → 449k | 1/8 → 1/8 | +1 | 81.4 → 85.6 |
| square | high | 238 → 238 | 603k → 603k | 2/8 → 2/8 | +1 | 99.9 → 101.6 |
| square | medium | 200 → 200 | 555k → 555k | 2/4 → 2/4 | +1 | 99.6 → 101.3 |
| harbour | high | 254 → 253 | 423k → 423k | 1/8 → 1/8 | +1 | 100.4 → 103.1 |
| lighthouse (golden) | high | 235 → 235 | 397k → 397k | 0/8 → 0/8 | +1 | 98.2 → 104.4 |
| lighthouse (golden) | low | 149 → 149 | 322k → 322k | 0/2 → 0/2 | +1 | 99.1 → 105.3 |
| turn (golden, towards the low sun) | high | 177 → 177 | 391k → 391k | 0/8 → 0/8 | +1 | 100.9 → 102.3 |

- **Lights per view:** unchanged everywhere: the sun, the sky fill and the pool's slots (8/4/2). No light is added or
  removed at run time; the second sun is a uniform, not a light.
- **Draws:** +3 in the office (the pools mesh, the desk lamps' new materials), +1 in the house (its pools), outdoors
  0 (±1 is walkers' noise). **Textures:** +1 (the pools' 128×64 gradient). **Triangles:** +2.6k in the office (four
  desk lamps).
- **CPU:** the controller's frame ≤ 0.1 ms in these runs (JS only, no allocation a frame; SwiftShader machine).
- **GPU (not measured):** per lit pixel the second sun adds one normalize and one dot (diffuse only, no specular, no
  shadow; skipped where its strength is 0: interiors other than the house, unstaged areas); per character pixel a loop
  over the pool's 2–8 lamps where `char.lamp > 0` (the office and the house); the pools are a few small additive quads.
- **Unstaged area check:** the cellar entered straight from the house: the controller reads the identity
  (`char [1,0,0,0]`, sun ×1, fill ×1) and the mean luma is the same (48.4 / 48.2 / 54.0 → 48.4 / 48.2 / 54.1).
- **Moving check:** `STRIP=1` (4 pictures 10 frames apart walking) in the street and the office: no light popping between
  them (the office has 13 lamp markers over 8 / 4 / 2 slots; the pool hands them over with its fades, the torch first).
  Pictures only, no video; a doorway exposure check in motion was not made.
- **Sun discs:** not seen in any capture (the play camera's pitch, and the title's view, show no sky near either sun).
  They are in the code; the user should look up with the free camera.
- **Chapter 10's office part** (entered by its own `startZoe`, Low, not on the sheet): the same room light; Zoé, the
  guard, the desks, the door and the objective read.
- **Medium** measured at the office, the house, the street, the square, the harbour, the lighthouse; office2's Medium
  picture was lost to a browser crash (three SwiftShader browsers at once on the shared machine), its Low re-run alone.

## Test (one suite for stages 0–1, run once, not rerun)

`SERVE=1 QUERY=light=new node tests/programs-in-view.mjs` (High by hand, on commit 66b488cc; the later fixes — the
identity bug below, the desk lamps moved off the monitors — change no program):

| part | result |
|---|---|
| after load + New Game | 95 programs (93 without the switch: +2, the light pools) |
| out of the house (the game's scene change) | 1 made behind the black, **0 in view** |
| lane, plateau ×2, depot yard, station yard (8 headings each) | **0 in view** |
| depot fight (11 throws, "!" on 63 frames, 4 of 10 knocked out; 0 bolts fired at him) | **0 in view** |
| Auto rung change (High → Medium at a scene change, Medium → lean at the pause menu) | **not reached**: the run hit its 50-minute limit first (the shared machine also ran three capture browsers). No verdict line. Not rerun (one suite per stage). |

- 0 bolts fired is the same as PERF-167AB's after run (pre-existing, the throws knock the drones out first).
- Open: the Auto rung part under the switch. Its risk is small (the switch adds no light and no rung-dependent
  program besides the pools' material, which is registered in the warm-up like the other late materials), but it is
  unverified: the next stage's suite run, or the Acer, should cover it.
- Bug found and fixed after the captures' first round: `profileFor` wrote the staged areas' people values into the
  shared identity object, so an unstaged room entered straight after the office or the house kept their people light.
  Fixed (own object, identity frozen); verified by the cellar row above.

## Switch off

Without `?light=new`: `install()` is not run (no shader text or uniform added), `LS.apply`/`attach`/`charShader` return
at once, the office and the house builders take their old values (no desk lamps, no pools), the ramp's cache key is the
old one, and the light pool's priority test reads a flag no light has. Old saves: nothing is saved by this system.

## Coverage (stage 1)

| Area | Profile | Note |
|---|---|---|
| Citadel open air | `twinsun:exterior` | stage 1 |
| Twinsen's house | `house` | stage 1 |
| the Project office | `projoffice` | stage 0 (chapter 1's and chapter 10's office parts) |
| every other room and region | identity (today's look) | stages 2–3; the regional fallback (`PLACES`) is ready for Twinsun's exteriors; interiors, underground and Zeelich need their artistic decision in their stage |

Deferred, data slots only: wet ground (where water collects, from the weather's rain), story conditions (power cut),
Zeelich's own sky, Desert Island and the Hamalayi.

## Files

`src/engine/lightspec.js` (new), `src/main.js` (2 hooks), `src/engine/lightpool.js` (1 line), `src/game/characters.js`
(2 lines), `src/game/interiors.js` (the office's after-hours lamps and pools, the house's window pools: under the switch),
`tools/lightspec-shots.mjs`, `tools/lightspec-sheet.py`, `captures/light-spec/sheet-1.png`.

## For the Acer (GTX 1050 / UHD 630): re-measure

1. `?light=new` and without, High then Auto, same spots: the office during Zoé's part, the street out of the house, the
   square, the harbour: frame time p50/p95 and missed refreshes over 30 s each (the game's own Frame Rates benchmark
   or `game.perf.buf`), and `renderer.info.render.calls`.
2. The UHD 630 at Medium: the office (most lamps on characters) and the street (the second sun on every lit pixel).
