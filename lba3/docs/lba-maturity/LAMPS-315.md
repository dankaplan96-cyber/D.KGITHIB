# LAMPS-315: street lamps off by day, warm globes at dusk and night

**The report (3.12):** a phone photo of Citadel's square in daylight. Two street lamps with blue globes, each with a
pale ring round the globe. The user: "again a lamp lit in the morning. And I want the lamps' globes to really light
up — yellow is fine too."

**The switch:** on by default. **`?lamps315=old`** restores the exact old behaviour. `?lampday289=old` turns this off
too, because this work builds on LAMPDAY-289. Saves are not touched.

## Why a lamp was lit by day

LAMPDAY-289 dimmed the lamps' glowing glass by the hour. Real lights were not covered.

**The pale ring was a real light.** Two of the square's four lamps carry a builder's point light inside the globe
(`src/game/town.js:642`, `'#ffd9a0'`, intensity 6). Nothing tied a builder's light to the hour:
- `term252` (`src/engine/lightlamps.js`) scales only the lamp markers it makes itself by the night's share `k`.
- A builder's light got its pool gain `lk = 2.4 × hk` on High and Medium, or none on Low.
- The light pool (`src/engine/lightpool.js` `update`) lights any source with intensity above 0.

At noon on the square the pool lit both lights, at 14.4 and 6, in the globes at (-37, 5.8, -0.7) and (-37, 5.8, -8.4).
Each sits 0.2 to 0.35 m from its lamp's lyre arms, which burnt pale. That is the ring under and round each globe in the
photo.

**Not every globe made a lamp site.** The lamp's own collider top (post, 3 m) is where the ground lookup lands, 12 cm
under the globe. So some globes (the square's lamp at -8.4, the harbour's lamp at (-116, 37.4)) made no lamp site. Their
builder's light then counted as "no bulb by it", like a fire, and kept its full strength at all hours.

**The same fault elsewhere:**
- **Principal Island:** all twelve lamps carry a builder's light (`src/game/principal68.js:209`, base 1.4). At noon the
  pool lit them at 3.3 each.
- **The island's street lamps:** the first one (`src/game/island.js:410`, at (-44, 52.2)) and the harbour's carry a
  builder's light; both were lit at noon (12 and 5).

**The glass:**
- LAMPDAY-289 kept 12 % of the glass's glow by day.
- The island's low lanterns (glass 0.67 m up, `src/game/island.js:3549`) sit below the lamp sites' 1.2 m floor. No rule
  saw them, so they glowed at full strength day and night.

**The hour curve, at dawn.** The lamps' share is LAMPDAY-289's `kLamp = smooth((lamps − 1.15) / 1)`
(`src/engine/lightspec.js:285`). It is 0 from morning through golden hour, but dawn's `lamps` is 1.5, so at dawn the
share was 0.28: the lamps were still a quarter lit while dawn's light already lies on the square (the sheet's dawn
row). In the running day it reached 0 only at phase ≈ 0.077, about 1.5 minutes into the 20-minute day.

## The fix (`src/engine/lightlamps.js`, `src/engine/lightpool.js`, `src/engine/lightsky.js`, `src/engine/lightspec.js`, builders' tags)

**0. Dawn counts as day for the lamps.** `lightsky.js` `blend` gives `F.lamps315`: the sky's `lamps` with dawn's value
held at 1 (day). `lightspec.js` reads it for `kLamp` under the switch. So the lamps fade out over the night-to-dawn
blend and are out once dawn is reached. The evening side (sunset 1.9, dusk 2.1, night 2.4) is unchanged. `F.lamps`
itself (the pool's gain, the glow gain) is untouched.

**1. Builder lights follow the hour.**
- A builder's light at an outdoor lamp's bulb takes the lamps' night share `k`, on every preset: its pool gain becomes
  `lk × k`.
- This includes a light by a bulb that made no site (`day315`: a bulb position within 1.8 m of the light, from the scan's
  new `bulbAt` list).
- At `k ≤ 0.003` the light is marked `off315` and the light pool skips it (`lightpool.js update`), so by day it takes no
  slot.
- At night `k` is 1, so every value is as before.
- Builders' animations are untouched: only the pool's gain changes, never `intensity`.
- A light with no bulb near it (a fire, a sign, a boat's deck glow, the lighthouse) is left as it was.

**2. The glass goes out by day.**
- The glowing glass of the open air's lamps is now `e289 × k`, so it is 0 by day (it was 12 %).
- A lamp's glass that a builder names (`material.userData.lamp315`) is included at any height: the island's low lanterns
  (`island.js`).
- Only a lamp's colour follows the hour (`hourly315` in `lightlamps.js`): warm white, amber, yellow, a paper lantern's
  pink, and the blue street globes. The scan also finds, up a post or a wall, glows that are a state or a machine, not a
  lamp. Those keep the glow their builder gives them, day and night, and a builder's light by them keeps its old rule:
  - by colour: console screens and the cyan tech glows, green and red indicators (the depot's motor lamp, the lock
    LEDs, the oven lamp), red beacons, the desert's red tell-tale flags, the mine's blue shell, a knob's dull tint
    (lightness under 0.4), the ferry emblem;
  - by tag (`material.userData.keep315`), for the outdoor glows a builder switches with a state in a lamp's colour:
    - the shuttle's running lights (`shuttle.js`);
    - the relay stations' state lamp (`story/relays.js`);
    - the desert dig's seal glows, and the buried hall's trim, inner glow and warm vents (`desert.js`);
    - the shelter door lamp (`story/shelters.js`);
    - the depot store's motor lamp (`story/depth.js`);
    - the island's signal lenses and beacon (`islandlife.js`);
    - the building's beacon (`bu70.js`);
    - the masthead lamp (`wave4world.js`);
    - the quiet channel's call and count lamps (`quietchannel.js`);
    - the mine's vent glow (`wanniemine.js`).
  Under LAMPDAY-289 these were dimmed to 12 % by day, and its per-frame write also overrode a builder's state changes
  (for example the relay lamp's 2.6). With the switch off that stays as it was.
- A lamp's glass that its builder switches (Lhar's house windows, dimmed while the village is away; the mine's lamps)
  still follows the hour. Under the switch the rule now takes the builder's latest value as the glass's strength:
  `dayBulbs` notes what it wrote (`w315`), and a different value found next frame becomes the new `e289`. Before, the
  value found at the scan was written back every frame. One limit: a builder writing exactly the value the rule last
  wrote (0 by day) is not seen as a change.
- Hamalayi's lantern glow `mm-glow` is shared with house windows, so those windows also go to 0 by day (12 % before).
  The paper lanterns' pink `glowVC` material is shared with the Esmer plant orbs, which also go out by day.

**3. Warm globes when lit.**
- The blue street-lamp globes (`town.js:275`, `island.js:405`, `props.js:2710` `sf-globe`) glow warm when lit:
  - emissive `#ffd23c` × `max(0.5, own) × k`;
  - the glass blends to `#ffe080` by `0.9 k`.
- Chosen from six candidates rendered on the square at night:
  - a warm white (`#ffc04e`, glass `#fff2cc`) read cream, at about (246, 221, 193);
  - an amber (`#ffb440`) read salmon under the tone curve;
  - this yellow reads yellow, at about (243, 219, 162), with the globe's shading kept and no channel clipped.
- The night's glow gain (`lsGlow`, ×3.2 at night) lifts the emissive again, so the globe reads lit on Low, where there is
  no bloom. On High the bloom (threshold 0.92) adds a little halo.
- By day the glass is its own blue, unlit.
- Which globes count is decided by colour: emissive blue well over green and red, and faint (colour sum × intensity under
  1). So the cyan tech glows, the red lamps and the bright blue beacons (2.4) keep their own colour.
- Their halo points (the existing glow sprite, on every preset) are warm too.
- The light they throw is as approved before: the term, the pool's real lights and the far pools keep their colour
  (APPROVALS-1).

**4. Safety.**
- The original glass colour and glow are kept on each material (`ec315`, `c315`, `e289`). A later scan reads those, not
  the dimmed or warmed values, so an area scanned by day finds every bulb.
- Entering a room restores colour and glow (`restoreBulbs`), as LAMPDAY-289 did for the glow.

**No new lights, no new programs, no new draws.** Only per-frame material uniforms and pool gains change.

## Lamp kinds covered (probe over every outdoor area)

| Kind | Where | By day before | By day now |
|---|---|---|---|
| Blue-globe lyre lamp | Citadel square (`town.js:262`) | glass 12 %; two real lights 14.4 and 6 | off |
| Blue-globe lyre lamp | island streets and harbour (`island.js:406`) | glass 12 %; real lights 12 and 5 | off |
| Blue-globe kit lamp | spaceport (`props.js:2711`) | glass 12 % | off |
| Warm-globe lamp | Principal Island (`principal68.js:203`, light `:209`) | glass 12 %; 12 real lights 3.3 | off |
| Low lantern | island (`island.js:3537`) | glass 100 % (never dimmed) | off |
| Zeelich lanterns and lamps; the isles' lamps; Hamalayi lantern posts; Ballastra lanterns | their regions | glass 12 % | off |

The hamalayi lantern posts and Ballastra's lanterns go through the same glass rule.

**What the noon probe still lists as glowing, and why each stays:**
- windows, signs and screens (emissive maps);
- the sea's glow;
- valve and keypad indicator lamps (state lamps);
- red aviation beacons on towers;
- crystals and pick-ups on the ground;
- fires and braziers;
- Zeelich's shaft core and beacon;
- the lighthouse (story-driven);
- a boat's cyan deck glow (`island.js:1414`).

**The shop's globe sign** by the square (`town.js:474`: iron post and ring, blue ball, gold band) is a shop sign. It
has no glow, then or now. It is left for a decision: it could be made to light at night like the lamps.

**The winch line's hanging lamps** in Hamalayi (`winchline.js:169`, 12 m down a shaft) set their own glow every frame
(they flicker as the cable swings), so they stay lit by day, as before. They hang in a shaft, not a street.

## Tests and evidence (automated runtime only, SwiftShader)

- **`node tests/module-parse.mjs`:** PASS (514 files), with the final code.
- **`?lamps315=old`:** Citadel and Principal Island at noon and night reproduce the old run: the same real lights
  (14.4 and 6 at noon on the square, 3 × 3.3 on Principal Island), and the globe glass at 12 % by day.
- **`tests/lamp-fade.mjs`** (the existing lamp test: the hand-overs, the term, the far pools at night): PASS, 20 of 20
  functional checks, no errors, with the final code.
- **`tools/lamps315-probe.mjs`**:
  - Every outdoor area (17) at noon and at night, after the colour exemptions (before the tags and the adoption of
    builder writes).
  - Citadel, Principal Island, Zeelich and Ballastra at dawn, morning, noon, golden, sunset, dusk and night, with the
    final code except the last tags and the adoption of builder writes.
  - Dawn, morning, noon and golden: no lamp glass lit, no lamp light in the pool, no halos, no term, no far pools, in all
    four.
  - Sunset, dusk and night: the same lights lit as before (sunset's strengths are the hour's share; Citadel 23.1 / 9.6 /
    16.8, against 34.56 / 14.4 / 25.2 at night).
  - Citadel at dawn has one more source than at noon: the lighthouse at (-107.5, 90.5), lit by its own night logic
    (`sky261.js`), not by the lamp rule.
  - **Noon:** real lights lit in the pool are 0 everywhere except the boat's deck glow and the lighthouse.
  - **Before:** Citadel 6, Principal Island 12.
  - **Halos, term and far pools by day:** none.
  - **Night:** every light's strength equals the old values. Citadel's pool reads 34.56 / 14.4 / 25.2, Principal
    Island's 7.9 × 3. Every area's count of lit sources at night equals the previous run's.
  - **Glass at noon:** every lamp-coloured glass reads 0. What still glows is the exempt list above, at its own value,
    and the winch line's lamps.
- **The sheet:** `captures/lamps-315/sheet.jpg`.
  - Citadel's square (the photo's lamps) and Principal Island, at dawn, morning, noon, dusk and night, old against new,
    each with a close-up of a globe.
  - Two rows of the square on Low (no bloom), at noon and night.
  - Made with `tools/lamps315-shots.mjs` and `tools/lamps315-sheet.py`.
- **Draw calls in the same frames:** old 214–220 and new 213–219 on the square, 54–56 on Principal Island, 140–142 on
  Low. There are no extra lights or programs. These are SwiftShader counts: no frame time is claimed.
- **Triangles:** on the square the new frames draw 11,297 fewer in the main pass, with one draw fewer. A per-draw record
  at noon (`renderBufferDirect`, old against new) traces it to one draw batch:
  - `drawbatch.js` takes a piece out of its batch when its glow changes;
  - under the old path the exempt glows (for example the ferry emblem at (-124.9, 50.8)) were rewritten to 12 %, so they
    left their batches;
  - under the new path they keep their own value and stay batched, so the town's cells are batched differently;
  - one batch of the old frame (11,297 triangles) is culled in the new one because its bounds now fall outside the view.
  No mesh is missing from the main pass. The shadow pass draws the same pieces in a different order.

## Not verified
- A real GPU: no frame times here, and the bloom's exact look on a real screen.
- The user's own device and exact time of day.
- Unpinned dawn phases: by the formula only.
- The isles, the desert, Hamalayi and the Ballastra gardens between noon and night (dawn, golden, sunset, dusk): by the
  shared hour curve only.
- The Medium preset was not shot (High and Low were).
- Old saves: `tests/save-migration.mjs` was started but had not finished after 25 minutes on SwiftShader, so there is no verdict. Nothing is saved or read from a save by this change.
- Rooms: unchanged by design, restored on entering. The room probe was not re-run.
- Collision and interaction: nothing in them changed (only materials, light gains and the hour's share); not re-walked.
