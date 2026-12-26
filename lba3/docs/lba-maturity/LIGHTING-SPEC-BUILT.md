# LIGHTING-SPEC: what is built (stage by stage)

The user's spec: `LIGHTING-SPEC.md`. Branch `light-spec`. Stages 0–1 were behind `?light=new` until the user approved them (29.11);
the new light is now the default and `?light=old` gives the previous light exactly (see "Switch off" below).

Automated runtime only (SwiftShader, headless Chromium, 1280×720, one shared machine): the pictures show the look, the
numbers are counts (draw calls, triangles, programs, lights). None is a GPU time or a frame time on the user's GTX 1050 or
UHD 620/630; those are listed under "For the Acer" at the end.

| Stage | What | State |
|---|---|---|
| 0 | P166: Zoé's mini-mission (the Project office) darker, after hours | approved 29.11, default (`?light=old`: the previous light) |
| 1 | Citadel (open air) and Twinsen's house | approved 29.11, default |
| P201 | realistic skies (the user, 29.11) | approved 29.11 ("the lighting is lovely"), default; sheet-2 |
| 2 | the well and Zeelich | approved 29.11, default; sheet-2 |
| night lamps | every lamp lights its surroundings at night (the user, 29.11) | built, default; sheet-3 |
| 3 | everything else | built, default since sheet-3 (`?light=nos3`: stages 0–2 only) |
| sheet-3 notes | every lamp, not too dark, twilight, weather; v179's cold open | approved 29.11 ("lovely"); sheet-4 |
| every area | the desert's night, each area's own air | built, default; sheet-5 |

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

## P201: realistic skies (`src/engine/lightsky.js`)

The user (29.11): "for the lighting I want realistic skies like the picture I sent" (a fan's LBA2 editor shots: a deep
red misty sunset with a big soft sun low behind the lighthouse, a starry night with a moon, glowing lamps, wet ground).
Those pictures are another person's work: only the look was taken; nothing of them is in the repository.

- **Sky states**, per world, keyed on the weather's own day (no clock of its own):
  - Twinsun: day (today's noon, exactly), morning, golden hour, **sunset** (the second sun low and big behind the
    lighthouse seen from the harbour, a red haze, a red-purple sky, the island sun dimmed and reddened, mist), a **short
    night** (about 1.5 of the day's 20 minutes: both suns down, stars, the Emerald Moon low in the north-east where the
    title fly-over sees it, the ground lit by moonlight and the lamps, still readable), **dawn**.
  - Zeelich: one sun, its lavender day now under a dome (it had only a flat fog-coloured background), a rose sunset, an
    indigo night with a lilac moon; its sea of clouds and puffs take the state's tint.
- **Lore note for the user:** the project's rule was "no Earth-style night on Twinsun". P201 asks for a starry night,
  so the night is built short and readable (Twinsun's two suns both set only briefly). If the user prefers no night in
  the day's cycle, one line (`DAY` in lightsky.js) stops the evening at sunset; the night stays available to the story
  (`LS.sky.pin('night')`).
- **The dome's shader:** a gradient (horizon = the fog colour, so the land and sea meet it), the low sun's glow along the
  horizon, the cloud ceiling lit from the sun's side, stars, the moon (a disc with darker seas and a halo), the suns'
  soft discs with halos, a haze band. Drawn behind everything with the depth test on (a roof hides a sun). One draw, as
  before. The films that draw their own suns (the opening's dawn: opening188.js) keep theirs.
- **Atmosphere over the frame:** sun, sky fill, fog (colour and distance: the mist), the sea's tint and reflection, the
  clouds, all by the state's weight (0 at noon).
- **Wet ground where it rains** (Citadel's rain and storm; it dries slowly after): up-facing surfaces darker and glossy,
  puddles in the low noise (High and Medium), the sky reflected; the lamps' highlights come from the ordinary lighting
  on the wet, smooth surfaces. People are never wet (their ramp). Low: darker and glossy only.
- **Lamps at dusk and night:** the light pool's gain (×1.9 at sunset, ×2.4 at night) and the emissive glow (lamp globes,
  windows, screens: ×3.2 at night). People outdoors at night dim with the world (×0.66) and take the lamps' light.
- **Cost:** no light added, no program added by the skies (the uniforms default to identity). Programs after load
  (High): 94 → 96, the +2 being the light pools as in stage 0–1. A bug found here: three's `copy` reset the people's
  `LS_NO_SUN2` define on cloned materials (one extra program); fixed. The wet ground is one uniform test a pixel when dry.
- Pin a state: `?sky=noon|morning|golden|sunset|night|dawn`, `?wet=1`; in play `LS.sky.pin(name)`.
- Where the sky shows: the title fly-over (its top reaches about 8° over the horizon), the play camera at Camera
  distance Near (about 5°), the free camera and the films. At the default Far play camera the horizon is out of frame
  (its top looks about 4° under it): there the sky's light, mist, lamps and wet ground carry the look.

## Stage 2: the well and Zeelich

- **The well** (`well`, underground): the island's sun, which lit it as if there were no ground over it, down to 0.4,
  the fill to 0.75 and cooled; the shaft of daylight down the rope as a light from straight above (the second-sun term)
  on the landing's floor and the ladder; the crystals' and lamps' light on the people (level 0.86). The puzzle objects
  (valves, strainer, crystals) keep their own glow.
- **Zeelich** (its street and islands: `zeelich:exterior`): its own sky as above; the setting sun's low light at sunset;
  the people take the lamps a little (gain 0.12, more at night). Zeelich's houses take the night from Zeelich's sky (the
  world of the last open air).

## CHARS-168's three review notes (done)

1. `LbaMaterial` defines `LS_NO_SUN2` and keeps it through `copy`: the second sun's and the wet ground's code no longer
   runs in the people's shader only to be thrown away. The picture does not change.
2. The lamps' light on people: a 0.5 m floor in the distance falloff and a soft knee (`x / (1 + 0.5 x)`): no face
   flares by a desk lamp.
3. The second sun on people uses the materials' wrap.

## Numbers for P201 and stage 2 (sheet-2)

Sheet: `captures/light-spec/sheet-2.png` (automated runtime only, SwiftShader). Before = `?light=old`, after = the new
light; both `?weather=1` at the same hour of the weather's day (sunset 0.835, night 0.92, golden 0.74, noon 0.3),
High then Low; the rain spots with the weather's rain forced and the ground as after a while of rain. Counts only.
The film frame (`tools/lightspec-film.mjs`): the opening at 34 s; at the game's own noon the film is unchanged (it
draws its own dawn and suns), so the after frame pins `?sky=sunset` to show a film camera under the new sky.

| spot | preset | draws before → after | triangles | programs in all | made at the spot (before / after) | lamps lit | mean luma |
|---|---|---|---|---|---|---|---|
| title, sunset | – | – | – | – | – | – | 114 → 72 |
| title, night | – | – | – | – | – | – | 116 → 33 |
| harbour, sunset (Near camera) | high | 227 → 227 | 622k → 622k | 94 → 96 | 0 / 0 | 1/8 → 1/8 | 90 → 52 |
| harbour, sunset | low | 168 → 168 | 340k → 340k | 162 → 165 | 68 / 69 (the tool's switch to Low) | 1/2 → 1/2 | 91 → 53 |
| harbour, night | high | 298 → 298 | 432k → 432k | 162 → 165 | 0 / 0 | 1/8 → 1/8 | 89 → 33 |
| square, rain, night | high | 274 → 272 | 711k → 711k | 162 → 165 | 0 / 0 | 2/8 → 2/8 | 68 → 21 |
| square, rain, night | low | 169 → 171 | 522k → 522k | 162 → 165 | 0 / 0 | 2/2 → 2/2 | 69 → 21 |
| square, rain, noon | high | 272 → 274 | 711k → 711k | 162 → 165 | 0 / 0 | 2/8 → 2/8 | 73 → 58 |
| street, noon (Near) | high | 309 → 311 | 784k → 784k | 162 → 165 | 0 / 0 | 2/8 → 2/8 | 109 → 112 |
| lighthouse, golden | high | 253 → 253 | 413k → 413k | 162 → 165 | 0 / 0 | 0/8 → 0/8 | 96 → 103 |
| the well | high | 107 → 107 | 212k → 212k | 162 → 165 | 0 / 0 | 7/8 → 7/8 | 34 → 33 |
| the well | low | 57 → 57 | 113k → 113k | 162 → 165 | 0 / 0 | 2/2 → 2/2 | 37 → 33 |
| Zeelich, day | high | 1169 → 1170 | 780k → 781k | 171 → 174 | 9 / 9 (the tool enters without the scene change's warm-up) | 0/8 → 0/8 | 113 → 113 |
| Zeelich, sunset | high | 1170 → 1170 | 780k → 781k | 182 → 185 | 2 / 2 | 0/8 → 0/8 | 110 → 63 |
| Zeelich, night | high | 1169 → 1170 | 780k → 781k | 182 → 185 | 0 / 0 | 0/8 → 0/8 | 109 → 25 |
| Zeelich, night | low | 703 → 705 | 456k → 457k | 182 → 185 | 0 / 0 | 0/2 → 0/2 | 111 → 24 |

- Draws equal within ±2 (walkers); no light added; programs +2 at load (the light pools; +3 once the tool has switched
  to Low by hand); the skies, the wet ground and the people's changes add none. The controller's frame ≤ 0.1 ms.
- GPU (not measured): the sky's per-pixel work grew (stars, moon, discs) on sky pixels only; the wet ground adds one
  uniform test a lit pixel when dry and a few noise reads where wet; the people's lamp loop as in stage 0.

## The lamps at night (the user, 29.11: "the lamps should light up and affect their surroundings with their light at night")

`src/engine/lightlamps.js`. The real lights are few (the light pool's 8 / 4 / 2 slots: the nearest lamps), so every
outdoor lamp also gets the cheap part of its light, which never runs out:
- a soft pool of its light on the ground under it (one merged additive mesh per area, the rooms' pool program);
- a halo round its bulb (one batch of camera-facing points per area, additive, depth-tested: a wall hides it);
- both fade in at dusk and out by day (the sky state's lamp gain), so by day nothing shows and nothing is drawn.
- The lamps are found from the drawn world (no builder lists them): meshes whose material glows (not a window pane),
  clustered into bulb-sized sites, 1.2–9 m over the ground; 64 in Citadel, 26–30 on Desert Island, 22 in the Hamalayi.
  Scanned once per area, the first frame it is shown (behind the scene change's black).
- The nearest lamps still take the real slots: walls, doors and people passing lit (the soft-capped lamp term), their
  highlights on wet ground. Windows, lamp globes and screens glow more at night (the glow gain).
- Halos' program: made at load by a hidden stand-in shaped like the halos (three makes points with a uv attribute a
  different program, so the generic stand-in would not do).
- Ballastra is left out (as it is).

## Stage 3: everything else (the default since sheet-3; `?light=nos3` gives stages 0–2 only)

- **Desert Island:** Twinsun's open air (two suns, the sky states) with a slightly cooler fill in the shade, the sand's
  colour kept (noon luma 127 → 127). Its sea, lit by its own glow, now follows the sky's hour (it glowed day-bright at
  night) and is kept out of the night's glow gain (`LS_NO_GLOW`, `skyTinted(…, { emissive: true })`).
- **The Hamalayi:** a cool sky fill and the low second sun across the snow (noon 184 → 180), its own sunset and night.
- **The rooms fallback** (a home, a shop, an office with no `R.indoor` of its own): the island sun ×0.68, the fill ×0.84,
  the people take the lamps a little (0.18): no longer lit as if the roof were missing (luma 6–17 % lower).
- **The underground** (sewers, cellars, mines, caves, the deep installation, by name, without their own `R.indoor`):
  sun ×0.45, fill ×0.74 and cooler, the people 0.88 and lit by the lamps (luma 20–29 % lower).
- Rooms with their own tuned `R.indoor` (the mines' "too dark" rounds, the pump room, the office, Tralu's cave) are left
  alone. Ballastra (the expansion's world) is left exactly as it is: no sky state, no lamps' pools, no profile.

## Numbers for the lamps and stage 3 (sheet-3)

Before = `?light=old`, after = the new light with stage 3; both `?weather=1`, High then Low; night = the weather's 0.92.

| spot | preset | draws before → after | programs in all | made at the spot (before / after) | lamps lit | mean luma |
|---|---|---|---|---|---|---|
| Citadel square, night | high | 246 → 250 | 94 → 96 | 0 / 0 | 2/8 → 2/8 | 88 → 34 |
| Citadel square, night | low | 168 → 170 | 162 → 166 | 68 / 70 (the tool's switch to Low) | 2/2 → 2/2 | 91 → 35 |
| harbour, night | high | 291 → 293 | 162 → 166 | 0 / 0 | 1/8 → 1/8 | 90 → 36 |
| street of lamps, night | high | 260 → 262 | 162 → 166 | 0 / 0 | 1/8 → 1/8 | 107 → 45 |
| street of lamps, night | low | 140 → 142 | 162 → 166 | 0 / 0 | 1/2 → 1/2 | 108 → 44 |
| Port Ludo, night | high | 526 → 528 | 169 → 174 | 7 / 8 (first visit, the tool's entry without the warm-up) | 0/8 → 0/8 | 131 → 34 |
| Zeelich's street, night | high | 1169 → 1172 | 187 → 193 | 10 / 10 (first visit) | 0/8 → 0/8 | 108 → 25 |
| Zeelich's street, night | low | 704 → 706 | 196 → 202 | 9 / 9 | 0/2 → 0/2 | 110 → 24 |
| the Hamalayi, night | high | 352 → 354 | 201 → 207 | 5 / 5 (first visit) | 0/8 → 0/8 | 168 → 67 |
| Desert Island, noon | high | 519 → 519 | 204 → 210 | 0 / 0 | 0/8 → 0/8 | 127 → 127 |
| Desert Island, night | high | 519 → 521 | 204 → 210 | 0 / 0 | 0/8 → 0/8 | 121 → 30 |
| the Hamalayi, noon / sunset | high | 355 → 355 / 351 → 353 | 204 → 210 | 0 / 0 | 0/8 | 184 → 180 / 166 → 75 |
| Water Office (fallback) | high | 135 → 135 | 204 → 210 | 0 / 0 | 5/8 → 5/8 | 35 → 32 |
| tavern (fallback) | high | 128 → 128 | 204 → 210 | 0 / 0 | 5/8 → 5/8 | 74 → 67 |
| the Bù hall (fallback) | high | 76 → 76 | 204 → 210 | 0 / 0 | 3/8 → 3/8 | 30 → 25 |
| cellar (underground) | high | 121 → 121 | 204 → 210 | 0 / 0 | 2/8 → 2/8 | 48 → 34 |
| sewer (underground) | high | 60 → 60 | 204 → 210 | 0 / 0 | 7/8 → 7/8 | 60 → 48 |
| the deep shaft (underground) | high | 162 → 162 | 207 → 213 | 2 / 2 | 8/8 → 8/8 | 35 → 25 |
| Zeelich's workshop (fallback) | high | 264 → 264 | 219 → 225 | 6 / 6 | 8/8 → 8/8 | 36 → 34 |

- Draws: +2 where lamps show at night (one pool mesh, one halo batch per area), 0 by day. Lights: unchanged.
- Programs: at load 94 → 96; the lamps' pools and halos add their programs to the warm-up (made at the tool's switch
  to Low in this run, never at a spot). Port Ludo's first visit made one more than before (8 vs 7): the tool enters
  the region without the scene change's warm-up; not yet identified.
- Triangles: Desert Island at night 579k → 558k (after), the same by day: not from the lamps (they add 2 quads each);
  something of the region's is hidden at night (not identified).

## The user's sheet-3 notes and v179's dark cold open (sheet-4)

The user (29.11): "make sure ALL the lamps work and give light, so it's not too dark; there should be twilight too, and
weather; in short, make it really beautiful". And, from the published v179: "too dark" (the crystals on black).

- **The cold open** (OPENING-188 shot 1, the well's deep chamber): the film's own darkening (×0.14) multiplied with stage
  2's well light. Now a story condition (`STORY` in lightspec.js, while a film runs in the well): a cool fill, a soft
  cool rim from the vein's side, a floor of light; the film's darkening eased (opening.js 0.86 → 0.55); the crystals'
  glow lights the floor round them (their pools). Mean luma against the published v179 frames: 29 → 43, 34 → 45,
  30 → 36: the pedestals, the floor and the walls read, the chamber stays cool and strange.
- **No near-black room or cave:** every room and the underground has a floor of light (`floor`: under it the sky fill
  is raised to meet it); the underground's dimming eased (sun ×0.66, fill ×0.96). The approved dark office keeps its own.
- **The night not too dark:** the moon and the sky fill raised; the people at night ×0.78 (was ×0.66). Citadel's square
  88 → 50 (High) / 91 → 51 (Low), Zeelich 108 → 45, the title 118 → 40; the lamps' pools clearly brighter round them.
- **Twilight:** the evening is now golden hour → sunset → the blue hour (`dusk`: a warm-to-blue sky, the second sun's
  glow low on the horizon, the first stars, the lamps fading in) → a short night → dawn; sunset to night about 3 of the
  weather's 20 minutes. Shadows soften at dusk and night (the shadow's strength; its direction stays: no cache rebuild).
- **The weather over the hours** (the weather's own blends, no clock of ours): cloud cover, rain and storm mute the low
  sun's glow and disc and keep more of the storm's grey sky; rain at dusk with the lamps on wet ground; a misty morning
  (the morning's fog a little closer); Desert Island's haze; the Hamalayi's snow under a sunset.
- **Every lamp works** (`tools/lightspec-lamps.mjs`, the audit): 143 areas, 819 glowing bulbs, 382 real lights. Found and
  fixed: 146 lights with no visible bulb (a pool of their light now), 140 dim bulbs (a halo and a pool), every room's
  lamps (a pool each, at the rung's strength: High 0.4, Medium 0.6, Low 0.85). 0 left without their light: PASS. The
  house and the office keep their authored pools (stages 0–1).

| spot | preset | draws before → after | programs in all | made at the spot (before / after) | lamps lit | mean luma |
|---|---|---|---|---|---|---|
| the cold open, 3 s / 7 s / 11 s (v179 → now) | high | – | – | – | – | 29 → 43 / 34 → 45 / 30 → 36 |
| title, dusk / night | – | – | – | – | – | 115 → 78 / 118 → 40 |
| Citadel square, night | high | 248 → 248 | 94 → 96 | 0 / 0 | 2/8 → 2/8 | 88 → 50 |
| Citadel square, night | low | 166 → 170 | 162 → 166 | 68 / 70 (the tool's switch to Low) | 2/2 → 2/2 | 91 → 51 |
| Zeelich, night | high | 1169 → 1172 | – | 9 / 9 (first entry, the tool) | 0/8 → 0/8 | 108 → 45 |
| harbour, dusk | high | 287 → 289 | 182 → 186 | 2 / 2 | 1/8 → 1/8 | 91 → 63 |
| street, dusk | high | 260 → 262 | 182 → 186 | 0 / 0 | 1/8 → 1/8 | 107 → 65 |
| square, rain at dusk | high | 270 → 272 | 182 → 186 | 0 / 0 | 2/8 → 2/8 | 68 → 46 |
| harbour, storm at sunset | high | 287 → 289 | 182 → 186 | 0 / 0 | 1/8 → 1/8 | 55 → 53 |
| harbour, misty morning | high | 287 → 287 | 182 → 186 | 0 / 0 | 1/8 → 1/8 | 100 → 98 |
| Desert Island, haze | high | 510 → 510 | 189 → 194 | 7 / 8 (first entry) | 0/8 → 0/8 | 126 → 126 |
| the Hamalayi, snow at sunset | high | 354 → 356 | 201 → 207 | 4 / 4 (first entry) | 0/8 → 0/8 | 158 → 76 |
| cellar (underground) | high | 121 → 126 | – | 0 / 0 | 2/8 → 2/8 | 48 → 41 |
| the deep shaft (underground) | high | 162 → 164 | – | 0 / 1 (a re-shot after a Low switch) | 8/8 → 8/8 | 35 → 31 |

- Draws +2 where lamps show (pools, halos), +2 to +5 in rooms with lamps (their pools and halos); lights unchanged;
  programs at load 94 → 96.

## Every area its own air (the user, 29.11; sheet-5)

"In the desert, darkness is possible too" and "every area in the game should have its own unique weather, atmosphere and
lighting". `SIG` in lightspec.js: per area (an id, or a pattern for rooms by what they are for), laid over its world's
hours and the weather's own states:
- `fogTo`/`fogMix`/`fogK`: its haze's colour and reach (laid before the sky, so the horizon meets it);
- `sunTo`/`sunMix`, `hemiTo`/`hemiMix`: its colour of light, near as well as far;
- `tint`: its grade on the frame, a few per cent (one uniform in the output pass: `Renderer.setLsTint`);
- `nightK`: its night's light (the desert's moonlit sand, the snow); `glowAdd`: its own glow (embers, candles, crystals).

| area | its air |
|---|---|
| Citadel | temperate: sea mist off the bay; rain showers (the weather's) |
| Desert Island | dry heat haze; a real night, cold and starry, Kesh's and Port Ludo's lamps and windows lit (129 → 66) |
| the Hamalayi | crisp cold light, the weather's storm as a blizzard, moonlit snow |
| Zeelich's street | its lavender, a touch of rose |
| Otringal / Knartas / Mosquibee / Celebration | the cloud sea's warm glow / industrial smoke / humid and golden / embers, the volcano's glow |
| Under Celebration / the Platform / the Orchard / Old Watch / the lift dock | cave mist / the gas's haze / fresh, green-gold / wind-swept, cool / steel and cable |
| Ballastra | a light sea air only; its own hours stay an artistic decision |
| rooms | the workshop's forge light, the tavern's warmth, an office's cool light, the temple's candles and crystals, a bright school, the asylum's cold ward, a home's warmth |

The weather's states stay per planet (Zeelich's isles share clear, mist, gusts, overcast); each isle's character comes
from its signature. A per-isle mix of states would be a change to weather.js's tables (not made).
Numbers (High, sheet-5's 22 spots): draws equal within ±3, lights unchanged, no program added, 0 made in view at the
spots (the regions' first entries the same in both runs: the tool enters without the warm-up).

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

## Tests after stage 0–1 (one suite per stage, each run once)

All are `SERVE=1 node tests/programs-in-view.mjs` (High by hand; out of the house, the lane, the plateau ×2, the depot
yard and the station yard at 8 headings each, the depot fight, two Auto rung changes). Each verdict is FAIL with the
same two failures, both recorded in PERF-167AB.md before the lighting work: no bolt fired in the fight (the throws knock
the drones out first), and 2 programs made at the menu commit (behind the pause screen; 0 in view after it).

| stage | run | programs after load | made in view, everywhere | verdict |
|---|---|---|---|---|
| P201 + stage 2 | the new light (noon) | 96 | 0 | 10 passed, 2 failed (the two above) |
| stage 3 + the lamps + sheet-4 | `?sky=night` (the lamps' pools and halos on the whole route) | 96 | 0 | 10 passed, 2 failed (the two above) |
| sheet-5 (every area's air) | `?sky=dusk` (the blue hour, the lamps fading in) | 96 | 0 | 10 passed, 2 failed (the two above) |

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
