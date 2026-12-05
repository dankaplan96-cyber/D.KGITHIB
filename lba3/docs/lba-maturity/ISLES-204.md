# ISLES-204: a weather mix for each Zeelich isle; day and night on Ballastra

Checklist line: "מזג אוויר שונה לכל אי בזיליך; שעות יום ולילה לבלסטרה" (different weather for each Zeelich isle; day
and night hours for Ballastra).

**Switch:** `?isles204=1` turns it on. Without it, or with `?isles204=old`, the game is exactly as before. The flag
lives in `src/engine/isles204.js`. To make it the default, change that one line to
`!/[?&]isles204=old\b/.test(Q)`.

Evidence is **automated runtime only (SwiftShader)**: headless Chromium at 1280×720, High (and Low where marked), with
`?weather=1` and the weather pinned to a state and an hour, as the lighting docs do. The pictures show the look. The
counts are draw calls and resources, not GPU or frame times on the user's machines.

Sheet: `captures/isles-204/sheet.jpg` (780 KB). Full-size shots are not committed. To rebuild them:
`SERVE=1 TAG=before QUERY=weather=1 Q=high,low node tools/isles204-shots.mjs <dir>`, then the same with `TAG=after`
and `QUERY='weather=1&isles204=1'`, then `python3 tools/isles204-sheet.py <dir> captures/isles-204/sheet.jpg`.

## 1. A weather mix for each Zeelich isle

Before this, the street and every isle shared one table of Zeelich's four states: clear, mist, gusts and overcast.
Each isle's character came only from its light signature (`lightspec.js SIG`). With the switch on, each isle has its
own weights and hold times for the **same four states** (`weather.js ZMIX`). No new effect, particle system or colour
is added. Missing entries fall back to the planet's tables.

When he lands on a different Zeelich place (an isle or the street), the weather is drawn at once from that place's
`arrive` weights, behind the travel's fade. Without that, a 5–10 minute clear spell carried over from the last place
would hide the isle's character on a short visit. Exceptions:
- **A black hold on landing** (the loading screen while an isle is built, a film): the draw waits for its first free
  frame.
- **A hold in view** (a cutscene, a story beat) over the landing: no draw. The weather's existing rule stands: clear
  for a while after the hold is released.
- **The first Zeelich place** after a new game, a load or the weather being turned on: no draw, so a load starts clear
  at noon, as before.
- **A pinned state** (the tests' `force()`) is left alone.

Interiors keep the last outdoor place's mix.

The time shares below come from `node tools/isles204-mix.mjs 200`: the game's own `Weather` class, 200 hours of
clock on each place.

| Place | Identity (code and docs) | Mix: share of time (on landing) | Why |
|---|---|---|---|
| Zeelich street | lavender, a touch of rose | clear 66 %, mist 12, gusts 9, overcast 12 (landing: the same shares) | unchanged; the landing draw uses today's shares |
| Otringal | warm glow off the cloud sea, the big town | clear 72 %, mist 16, gusts 7, overcast 5 | mostly fine weather, with the cloud sea's mist now and then |
| Knartas | the Francos' industry, smoke | overcast 49 %, mist 25, clear 24, gusts 3 | a smoky grey sky most of the time |
| Mosquibee | humid and golden | mist 47 %, clear 40, overcast 13, no gusts | long spells of warm haze, still air |
| Celebration | embers, the volcano | clear 49 %, overcast 27, gusts 24, no mist | the volcano's breath (gusts) and its smoke (grey spells); no cloud-sea mist |
| Under Celebration | cave mist | mist 68 %, clear 20, overcast 13, no gusts | sheltered under the figure, misty almost always |
| The Platform | the gas's haze | mist 38 %, clear 37, overcast 24, no gusts | haze and grey spells over the Wannies' terraces |
| The Lift Dock | steel and cable at the cloud line | clear 43 %, mist 32, gusts 25, no overcast | cloud mist rolling over the deck, wind through the cables |
| Nectar Orchard | fresh, green-gold | clear 74 %, gusts 23 (petals), mist 3, no overcast | clear, with blossom on the wind (the gusts' petals) |
| The Old Watch | wind-swept, cool | gusts 54 %, clear 28, overcast 17, mist 1 | a windy ridge |

Pictures (sheet, lower part): each isle at noon. The before shot is clear, the commonest state under the shared table.
The after shot is the isle's typical state under its own mix. The states themselves are unchanged, so an
isle's after picture is what the before game could also show, just less often. On SwiftShader, Knartas's overcast
and the gusts' petals are subtle at this camera.

## 2. Ballastra's hours

Ballastra used to be left out of the weather and the sky states (`lightspec.js`: "its hours: an artistic decision for
later"). With the switch on, it follows the path Desert Island already uses:

- **Clock** (`weather.js REGIONS.ballastra`): Ballastra's three open areas (the harbour, the Arch District and the
  Water Gardens) run on Twinsun's clock. Every Twinsun state shows as **clear** there, so this adds hours only and no
  weather. A sea haze would be a one-line change (see the questions). Its light sea air is kept: the `SIG` fog tint is
  laid as before.
- **Sky** (`lightsky.js BA`): Twinsun's states and keys: dawn, morning, noon, golden hour, sunset, the blue hour
  (dusk), night and back to dawn. The only difference is that **noon has no second sun**, so noon is Ballastra's light
  exactly as before. From the golden hour on there is the low sun, then sunset, dusk, the night with stars and the
  moon, then dawn.
- **Sky dome** (`'eve'` mode): Ballastra had a flat sea-air sky with no dome. The dome now fades in with the evening's
  weight, starting from the fog's own colour so nothing pops. It is hidden by day, and it is set visible or hidden
  every frame.
- **Lamps** (`lightlamps.js`, as everywhere outdoors): the harbour's lanterns, the district's lanterns and the gardens'
  lamps are found from the drawn world: 29, 11 and 14 sites. At dusk and night their pools and halos fade in and the
  lamps' gain rises (2.4 at night), so no lamp is left without light. No light is added.
- **Sea** (`ballastra/sea.js`, one call): its water is unlit with fixed colours. Those colours now follow the hour as
  the Citadel sea does: darker and bluer at night, warmer at sunset. Its uniforms are walked by index, with nothing
  allocated per frame.
- **People**: outdoors at night they dim with the world and take the lamps' light, through the existing
  `LbaMaterial` ramp read by the lighting controller. Nothing new on the characters.
- **Rooms** (`bl_*`): only the night's fade at the windows (Oren's room at night: sun 2.6 → 0.78, sky fill
  1.42 → 0.82), the lamps' gain of 1.3 and the glow of Twinsun's rooms at night. There is no change by day, and no room
  pools are added. The service tunnel is underground (the lighting's `UNDER` rule) and has no window to fade, so it
  stays exactly as before. Every room was captured at night: Tessa's shed, Oren's, Mags's, the pump room, the Cradle
  Hall, the kiln, the House of Balances and the tunnel. All read clearly; the kiln's mouth and the cradles' lamps glow
  a little brighter. The rooms' painted window views stay daylit at night, as Twinsun's rooms' windows do.
- **Mechanisms at night** (captured standing at them): the harbour's crank and crane, the Arch District's bell tower,
  and the Water Gardens' upper gauge. They are darker but readable, with the nearest lantern's pool on the ground.
  `nightK` (on Ballastra's `SIG`) is the knob if the user wants more light. The canal's spill wheel shot was dropped:
  the tool's placement there left him off the walkway in both runs.

Phases on the sheet (Twinsun's day): 0.15 morning, 0.3 noon, 0.74 golden hour, 0.8 sunset, 0.865 the blue hour,
0.93 night. The night lasts about 1.5 of the day's 20 minutes, as on Twinsun.

**Noon identity:** at noon and clear with the switch on, Ballastra's harbour, Arch District, Water Gardens and Oren's
room have the same sun, sky fill, fog, background, shadow strength and sea colours as with the switch off. That is
the same values, field by field (`tools/isles204-shots.mjs` info). Draws, triangles and textures are equal too.

## Draws (main + shadow), High and Low

three.js `renderBufferDirect` calls by pass, the mean of 6 frames at the play camera (Near), people included. Before
is `?weather=1`, after is `?weather=1&isles204=1`, both pinned at the same state and hour (isles: clear before, the
typical state after).

| Spot | Before | After | Programs (before / after) | First made at the spot | Note |
|---|---|---|---|---|---|
| Ballastra harbour, noon, High | 116+105 | 116+105 | 98 / 98 | 0 / 0 | identical |
| Ballastra harbour, golden, High | 116+105 | 117+105 | 171 / 171 | 1 / 1 (the same in both) | +1: the dome |
| Ballastra harbour, night, High | 116+105 | 119+105 | 171 / 171 | 0 / 0 | +3: the dome, lamp pools, halos |
| Ballastra harbour, night, Low | 103+0 | 106+0 | 171 / 171 | 0 / 0 | +3 |
| Arch District, noon, High / Low | 101+72 / 88+0 | 101+72 / 88+0 | 171 / 171 | 0 / 0 | identical |
| Arch District, night, High / Low | 101+72 / 88+0 | 104+72 / 91+0 | 171 / 171 | 0 / 0 | +3 |
| Water Gardens, noon, High / Low | 135+64 / 122+0 | 135+64 / 122+0 | 173 / 173 | 2 / 2 (both) | identical |
| Water Gardens, night, High / Low | 135+64 / 122+0 | 138+64 / 125+0 | 175 / 175 | 0 / 0 | +3 |
| Oren's room, noon / night, High | 47+25 / 47+25 | 47+25 / 47+25 | 175 / 175 | 0 / 0 | identical |
| Harbour crank, night, High | 92+96 | 95+96 | 98 / 98 | 0 / 0 | +3 |
| Bell tower, night, High | 52+46 | 55+46 | 98 / 98 | 0 / 0 | +3 |
| Garden gauge, night, High | 56+42 | 59+42 | 99 / 99 | 0 / 0 | +3 |
| Rooms at night: shed, Mags, pump, Cradle Hall, tunnel, kiln, House of Balances | 55+32, 47+25, 55+18, 55+24, 78+19, 71+18, 49+22 | the same | 100 / 100 | 0 / 0 | identical |
| Zeelich street, High / Low | 717+454 / 705+0 | 717+454 / 705+0 | 184, 193 | the same | identical |
| Knartas (overcast), High / Low | 72+76 / 59+0 | 72+76 / 59+0 | 198, 201 | the same | identical |
| Mosquibee (mist), High | 97+51 | 97+50 | 201 | 0 | −1 (the mist's closer fog) |
| Under Celebration (mist), High | 52+49 | 49+46 | 201 | 0 | −3 / −3 (closer fog) |
| The Platform (mist), High | 76+56 | 77+56 | 201 | 0 | +1: the mist's motes |
| Nectar Orchard (gusts), High / Low | 35+35 / 22+0 | 36+35 / 22+0 | 201 | 0 | +1 on High: the petals (Low has no motes) |
| The Old Watch (gusts), High / Low | 33+28 / 20+0 | 34+28 / 20+0 | 201 | 0 | +1 on High |

- **Within ±3 everywhere.** No new shader program (the program counts are equal spot for spot), no new shadow map,
  no new light (the light pool's slots are unchanged), no texture added. Shadow draws are unchanged everywhere on
  Ballastra.
- On an isle, the motes and fog are the existing weather's cost, which the shared table already incurred whenever
  that state came up. The mix changes how often they appear, not what they cost.
- Geometry in memory: +2 per Ballastra open area (its lamp pools and halos, built once on the first frame there,
  behind the black, and hidden by day). The isles' +6 is the same Ballastra pools, built earlier in the run.
- Per-frame cost: a few dozen numbers, three sea uniforms, one dome flag, and no allocation. The lighting
  controller's measured time per frame was 0–0.1 ms on SwiftShader.
- Characters are no heavier: same draws and same programs, with no character file touched.

## Gameplay, saves, text

- Weather and hours are visual only: no collider, path, trigger, interaction range or puzzle reads them. On Ballastra
  at night he walks the harbour as by day (test below).
- Saves: no flags added. The weather is not saved (a load starts clear at noon, as before, including on an isle: the
  first Zeelich place draws nothing), and old saves load as before.
- No player-visible text was added.

## Tests (each once; the switch on where the suite takes URL params)

Under an automated browser the weather is **off** unless `?weather=1`, so the regression suites below run with
`QUERY=isles204=1` and only prove that nothing regresses with the switch on. The new behaviour is checked by
`tests/isles204.mjs` (with `?weather=1`) and by the shots tool's counts.

| Test | Query | Result |
|---|---|---|
| `node tests/module-parse.mjs` (`--experimental-vm-modules` parse of every module under src/) | – | PASS (459 files) |
| `tests/isles204.mjs` (new) | `weather=1` (off), then `weather=1&isles204=1` | **13 passed, 0 failed**, PASS (the first run found two faults, both fixed: a landing during the loading screen never drew; the test reused part 1's profile) |
| `tests/exp-ballastra.mjs` | `isles204=1` | 36 passed, 0 failed, PASS |
| `tests/worldfit.mjs` | `isles204=1` | 1 passed, 0 failed, PASS |
| `tests/zeelich-life.mjs` | `isles204=1` | 44 passed, 0 failed, PASS (first run; the guards' stair held) |
| `tests/weather.mjs` (the weather director, its own `weather=1`) | `isles204=1` | 20 passed, 3 failed. **The same 3 fail without the switch** (20/3; the baseline was run on this tree with the switch off, not at 5ae77a4e). The causes are not in this change: Citadel's default boot reads fog 42.75 = 45 × 0.95 and sky fill 1.2496 = 1.42 × 0.88, the existing Citadel `SIG` and `twinsun:exterior` values of the lighting controller, which the test predates. Same for the two light-floor checks. Not touched here |

`tests/isles204.mjs` checks the following. With the switch off, Ballastra has no weather region and no hours, and
an isle draws nothing. With it on: landing on Knartas and the Orchard (12 landings, plus 6 under a hold that lifts
after landing) always gives a state of that isle's mix, and not all clear (this run: Knartas 3 clear, 2 overcast,
1 mist; the Orchard 2 clear, 4 gusts); a landing under a hold in view gives no draw (clear stands); a story hold still pins clear and a forced state stays pinned; noon is identical to the area's own env; at night
the harbour, Arch District and Water Gardens show the night sky, the dome and their lamps (pools, halos, gain);
the sea is darker; Oren's room gets the fade only, with no pools; re-entering twice adds no programs and no
geometries; a High → Low → High quality switch keeps the night lamps; he walks at night.

The `exp-ballastra`, `worldfit` and `zeelich-life` runs came before the last fixes (the landing draw's hold rules, the
tunnel left as before, the seas' list uncapped). The landing code only runs with the weather on, which these suites do
not turn on; the tunnel is back to exactly the old path. `module-parse`, `isles204` and `weather` were run again after
the fixes (results above). The "before" pictures and counts are this tree with the switch off.

## Open questions for the user

1. `docs/future/EXPANSION_WORLD_SPEC.md` says "no night on Ballastra". This change gives it a night because the
   checklist asks for one. Keep the night, or keep the hours with no night?
2. Ballastra's sky: one sun or two, and which moon? It now uses Twinsun's evening and night (the low setting sun, the
   green-white moon), with no second sun at noon.
3. Should Ballastra get a sea haze in the mornings? It would be one line in `weather.js`: Twinsun's existing haze
   state is ready, and with the switch on every state currently shows as clear.
4. Should landing on an isle draw its weather at once (as built), or only change the weights for the next change?
5. The Ballastra rooms' painted window views stay daylit at night, as Twinsun's rooms' windows do. Should they be
   darkened at night? That would need a small shader change, so it was not made.

## Files

`src/engine/isles204.js` (new, the switch), `src/game/weather.js` (ZMIX, REGIONS.ballastra, the landing draw),
`src/engine/lightsky.js` (BA, the evening dome, the seas' tint, rooms' night fade), `src/engine/lightspec.js` (Ballastra's
profile), `src/game/ballastra/sea.js` (one call), `tools/isles204-shots.mjs`, `tools/isles204-sheet.py`,
`tools/isles204-mix.mjs`, `tests/isles204.mjs`, `captures/isles-204/sheet.jpg`.

Not seen at night, and so unchecked: the arch's painted picture mirrored in the harbour water (a fixed daytime
picture in the sea shader, darkened only through the sea's colours) and the distant skyline scenery seen from the
harbour. Changing the mirrored picture would take new shader text, so it was not made.

Noticed, not changed: in `lightsky.js LSKY.apply`, the line `Wt[0] = …` ends in a comment that swallows
`Wt[1] = …; Wt[2] = …; Wt[3] = …`. The wet ground's puddles, time and reflection uniforms are therefore never set.
