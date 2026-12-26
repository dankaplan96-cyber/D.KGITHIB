# Game-wide lighting system — the user's spec (28.11, verbatim)

Order agreed with the user: (1) PERF-167's hitch fixes first (first-sight shader compiles, quality-step recompiles), (2) then this system: Citadel and the house first, then the well and Zeelich, then everything; before/after images and measurements at every stage. The light count per area stays FIXED (intensities change, lights are not added/removed at run time) so no program recompiles. The earlier P145 work (wip/light145.patch: an Earth-style day/night with a moon) does NOT fit this spec (no night cycle on Twinsun): reuse only its lamp pools and wetness parts.

---

Implement a complete, game-wide lighting system for the existing LBA3: The Awakening project. Work in the actual repository. This is an implementation task, not a concept document or a single showcase scene.

ART DIRECTION

Make light explain the world. Twinsun should feel like a place shaped by two suns. Zeelich should have its own sky and atmosphere. A house, a well, a mountain pass and an industrial district should all feel different, while Twinsen still looks like the same character in each one.

Use the supplied LBA1/LBA2 references and fan-editor screenshots for their strongest qualities: readable silhouettes, pools of lamplight, cool distance against warm foregrounds, and selective reflections on wet stone. Preserve the painted colors, faces, costume details and slightly theatrical charm of LBA. Avoid a global orange filter, crushed shadows, glossy streets everywhere, or bloom around every bright object.

1. START WITH THE RENDERER THAT EXISTS

Inspect the renderer, materials, sky, fog, local lights, shadow cache, quality governor, area transitions, cutscenes and save system. Find where lights are created, who updates them, and whether old lights survive area changes. Identify which systems already do useful work and extend them.

Record the current effective settings and baseline before changing anything. The previous report described different MSAA and resolution settings in different sections. Read the settings actually used by the renderer. Do not assume preset labels describe the final state.

2. BUILD ONE LIGHTING SYSTEM FOR EVERY PLAYABLE AREA

Create a shared lighting controller using the project's existing conventions. Give every area a lighting profile, inherited from its region unless it needs an override. Keep the data simple enough that a level designer can tune a new area without writing a new shader.

The controller should combine:
- World: Twinsun, Zeelich, or another established location.
- Place: exposed exterior, sheltered exterior, interior, underground or deep installation.
- Sky state: the positions, colors and strengths of the relevant celestial lights.
- Local conditions: clear, clouded, misty or recently wet, where the story supports them.
- Story state: for example, a power failure can extinguish electric lamps without changing the sun.

Define who owns each setting. A cutscene or story event may temporarily override the profile; leaving it, skipping it or loading a save must restore the correct lighting. Avoid competing timers, duplicate lights and one-off fixes scattered through chapter scripts.

3. MAKE TWINSUN'S TWO SUNS MATTER

Give each sun a coherent direction, elevation, color and intensity. Render inexpensive sun discs in the sky. Make those directions agree with the light on characters, architecture and terrain. If a building hides the sun, its disc must not appear through the roof.

Use one dominant dynamic shadow source outdoors. Represent the second sun with a cheaper directional contribution, vertex lighting or another approach suited to the existing materials. Its effect should be directional: rotating Twinsen should reveal a change on his face or tunic. Simply raising ambient brightness does not count.

Support authored states such as clear twin daylight, one low warm sun with the other still high, and a muted overcast state. When the lower sun disappears behind the horizon or ridge, ease out its contribution while daylight from the other remains. Respect the project's established lore. Do not introduce an ordinary Earth-style night cycle on Twinsun.

Choose progression deliberately. If the game already tracks world time, integrate with it. Otherwise use chapter, weather and location states with smooth transitions. Do not add a real-time clock just to make the sky move. Do not let the shadow direction flicker or snap when the suns are similar in strength. If moving a sun continuously would invalidate the static shadow cache, use stable authored shadow directions and measure the transition cost.

4. MAKE THE SAME SYSTEM WORK INDOORS AND ON OTHER WORLDS

- Citadel: keep plaster, roof tiles and Twinsen's blue tunic readable. At the harbor, the low sun should pick out one face of the lighthouse while sea haze separates the distant shore.
- Desert Island: give exposed stone and shaded awnings different light. Preserve the color of the sand; avoid bleaching the whole scene.
- Hamalayi: use cool sky fill and directional light to reveal the shape of the snow. Paths, ledges and steps must remain visible.
- Zeelich: derive the sky and colors from the project's references and story. Let inhabited and industrial districts use distinct practical lights. Do not reuse Twinsun's two-sun sky by default.
- Homes and shops: let light appear to enter through actual doors and windows. Use baked or authored pools of light where practical. An exterior sun must not light a sealed room as if its roof were missing.
- The well and deep installation: give light a physical source. At the well entrance, daylight can reach the first landing; deeper down, a maintenance lamp can reveal the valve or ladder. Keep puzzle objects readable without making them glow all the time.

Apply profiles to every existing playable area. A regional fallback should cover future areas. Produce a short coverage list and identify any fallback that still needs an artistic decision.

5. GET THE LOOK WITHOUT PAYING FOR EVERY LIGHT

Prefer baked gradients, vertex colors, emissive lamp materials, existing lightmaps and shared material parameters where they preserve the look. A row of ten visible lamps does not need ten active point lights. Keep their bulbs and pools of light visible; reserve real lights for nearby subjects that benefit from them. When the active lights change, avoid visible popping.

Reuse the existing static shadow cache. Do not rebuild it every frame because the sky color changed. On the battery profile, start with no more simultaneous real lights or shadow casters than the current effective profile. Avoid adding a second full shadow map, mandatory volumetric fog, screen-space reflections or an extra full-screen pass without measured justification.

Wetness should appear where water would collect: puddles, low paving and the edge of a drain. Use a cheap material response or authored reflection tint. Keep dry stone, cloth and skin distinct. Do not make the entire scene shiny.

Keep the same art direction across presets. Reduce how an effect is calculated before removing the visual cue. Even on Low, both suns should still read, lamps should still look lit, and Twinsen's face should remain legible.

6. IMPLEMENT, MEASURE AND FINISH

Use one repeatable route to tune the system: leave Twinsen's house, walk into the street, turn him toward and away from each sun, pass under an awning, approach a lamp, then enter the well. Also test a Zeelich district, Hamalayi, combat and the existing arrival benchmark. Check both the benchmark orbit camera and the player's follow camera.

Capture matched before/after images at the same camera position, story state, effective render resolution and quality. Include a moving-camera check: screenshots alone will not reveal shadow jumps, flickering lamps or exposure changes at doorways.

Benchmark the old and new renderer on identical routes. Separate steady gameplay from loading. Report CPU and GPU frame times, p95 frame time, missed refreshes, shadow-cache rebuilds, active lights and effective resolution. Repeat comparisons where results vary. Do not conceal a regression by lowering resolution, removing scenery, moving the camera or changing the route.

Performance goal: preserve 60 FPS where the game already holds it, and improve or at least avoid a repeatable regression in the difficult outdoor routes. Aim for a 16.7 ms frame budget at 60 Hz. If the target laptop is unavailable, provide the exact local test command or procedure and clearly mark hardware results as unverified.

Do not stop after building the controller or polishing Citadel. Finish the migration across the game, remove superseded lighting work once verified, run the available tests, and deliver a short report: what changed, which areas were checked, what the images show, and what the measurements actually support.
