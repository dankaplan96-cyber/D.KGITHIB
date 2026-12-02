# QUALITY-294: Balanced, a preset between Medium and High

The user (2.12): "Make a mode between Medium and High; maybe it will be more balanced." (Earlier the same day: Medium
stays as it is.) Settings → Display → Graphics now offers **Auto · Low · Medium · Balanced · High**. Hebrew: **מאוזנת**.
`?quality294=old` is the game before it: no Balanced chip, a saved Balanced runs as High.

**Evidence: automated runtime only (SwiftShader).** Counts (draw calls, triangles, programs, shadow map, render target,
lights) are exact. No GPU time is claimed. SwiftShader runs on this shared CPU and its timings are too noisy to compare.
The cost figures used to choose each knob come from the user's own real-GPU benchmarks (cited, dated, one machine) and
are not new measurements.

## 1. What differs between Medium and High today (before this change)

Each row was read from the code at `ccr-c1c2c4b9-dep6ed` 23d1784e. "Same" rows are listed so nobody looks for a
difference there.

| Knob | Where | Medium | High |
|---|---|---|---|
| Pixel ratio (dPR = the screen's, at most 2) | `renderer.js basePixelRatio` | min(dPR, 1.25); integrated GPU on a dPR>1 screen 1.0 | min(dPR, 2); integrated 1.25 |
| MSAA | `renderer.js resize` | 2×; none when the pixel ratio is above 1.05 | 4×; 2× at pixel ratio ≥ 1.5 or integrated on a dPR>1 screen |
| Bloom (UnrealBloom, 11 targets) | `renderer.js applyDerived` | off | on |
| Shadow filter | `renderer.js applyDerived` + GFX-LOOK | PCF: 9 hardware reads, 1.2 texels apart | PCF soft: 9 hardware reads, 1 texel apart (same cost) |
| Sun shadow map | `environment.js setShadowQuality` | 1024 over ±36 m (7.0 cm texels) | 4096 over ±48 m (2.3 cm texels) |
| Static shadow cache | `shadowcache.js` (maps ≤ 2048) | yes: static casters drawn into a cached map | no: the 4096 map is drawn live every frame |
| Shadow batch cells | `shadowcull.js cellFor` | 16 m | 32 m (fewer calls for the live map) |
| Cascades | | none (one sun map) | none |
| Small props' own shadows | `shadowcull.js SMALL_FAR` | to 18 m | to 24 m |
| Distance detail (static pieces under N px left out) | `shadowcull.js MIN_PX` | 4 px | 0 (all drawn) |
| Far draw batches | `main.js drawBatch.farOk` (= no MIN_PX) | off | on |
| Real point lights (light pool) | `lightpool.js POOL_SIZE` | 4 | 8 |
| Lamp term (LAMP-252) lamps, outdoors / room | `lightlamps.js LAMP_K / LAMP_KIN` | 8 / 4 | 16 / 6 |
| Far pools (LAMPS-272) | `lightlamps.js` | on | on (same; off only on Low) |
| Detailed trees / grass and flowers | `kit.js LOD_PRESETS` | 34 m / 46 m | 40 m / 58 m |
| Near-tree shadow stand-ins | `kit.js LOD_PRESETS.proxy` | no (the detailed trees cast: fewer calls) | yes (coarse stand-ins cast into the live map) |
| Sea: seabed detail | `water260.js uW1.x` | off | on |
| Sea: fish | `water260.js` | 60 % of each school | all |
| Weather motes | `weather.js moteCap` | half | all |
| Rain lines | `weather.js rainCap` | all | all (same) |
| Characters' grain (CHARS-168) | `chars168.js` | off | on |
| Characters' far parts / far animation | `drawcull.js FarCull` | full detail, full rate | same |
| Sky (SKY-261/279) | `sky261.js` | on | on (same; off on Low) |
| Fog, draw distance | `environment.js` | 45–190 m | same |
| Automatic resolution floor | `renderer.js minDyn` | ×0.6 | same |
| Battery profile | `renderer.js`, `lightpool.js` | 2 lamps, basic 4-read filter, no MSAA | same |
| AUTO-FIT suggestion when slow | `autofit.js` | "try Low" | "try Medium" |

## 2. Balanced: the values and why

The rule from the task: keep High's things that cost little but show a lot; take the expensive ones at Medium's level or
half way. Costs are from the user's Vega 8 laptop benchmarks (build 244, 28.10, 1366×768, pixel ratio 1, plugged in, the
High street; `docs/lba3-performance/results/laptop-build244-plugged.txt`), High street GPU 12.69 ms: no bloom −3.4 ms,
no lamps −1.45, MSAA 4×→2× −0.81, shadow map 4096→2048 −0.38 (on battery −2.3 of the shadow pass), Medium's vegetation
−0.03. One GPU, an old build: they rank the knobs, they do not predict Balanced's frame time.

| Knob | Balanced | Why |
|---|---|---|
| Pixel ratio | min(dPR, 1.5); integrated GPU 1.0 | Half way between Medium's 1.25 and High's 2 caps. Pixel count is the largest cost on a high-density screen (res ×0.6 −3.1 ms on the Vega 8). At dPR 2: 1.44× Medium's pixels, 0.56× High's. An integrated GPU keeps Medium's 1.0 because it is fill-bound. On a dPR-1 screen it makes no difference: every preset except Low draws at 1.0. |
| MSAA | 2× at any pixel ratio | Medium's at pixel ratio 1.0 and High's at 1.5 and above. 4× was −0.81 ms against 2× on the Vega 8. |
| Bloom | **off** (Medium's) | High's most expensive single knob: −3.4 ms of 12.7 on the Vega 8 plugged in, −3.9 on battery. The bloom is restrained (strength 0.22, threshold 0.92), so it shows on lamps and the sun's glare only. There is no half-way bloom without new render-target work in the renderer. Turn it back on here if the user misses the glow; the screenshot pair below shows the difference. |
| Shadow filter | soft (High's) | GFX-LOOK made both filters 9 hardware reads, so it costs the same. The 1-texel spacing suits a map finer than Medium's. |
| Shadow map | 2048 over ±48 m (4.7 cm texels) | Half way in size. It is the benchmark's own "shadow map 2048" variant (High's ±48 m box), so it has real-GPU numbers. At 2048 or less the map goes into the static shadow cache, as Medium's does, so the static casters are not drawn every frame. High's live 4096 map was what made High CPU-bound on the Vega 8 (PERF-HIGH). Shadows reach High's 48 m, and edges are 1.5× sharper than Medium's. |
| Shadow cells | 16 m (Medium's) | Follows the cached map. The 32 m cells exist for High's live map. |
| Small props' shadows | to 21 m | Half way. Costs shadow-pass draws (CPU). |
| Distance detail | 2 px | Half of Medium's 4 px. A piece under 2 px can hardly be seen. Because it is not zero, there are no far batches, as on Medium (CPU: fewer calls). |
| Light pool | 6 real lights | Half way. Every lit pixel pays for each one (8 lamps + term: −1.45 ms on the Vega 8). It is a new program set (numPointLights 6), compiled under the preset change's hold. |
| Lamp term | 12 outdoors, 5 in a room | Half way. A per-pixel loop step per lamp. |
| Trees / grass | 37 m / 52 m, no stand-ins | Half way. Grass area grows 28 % over Medium's (High +59 %). Medium's vegetation was −0.03 to −0.75 ms on the Vega 8 (cheap), but grass is many instances on a weak CPU. Casting without stand-ins follows Medium (one call fewer per near tile). |
| Seabed detail | on (High's) | One shader branch for shallow-water pixels only. It shows stones and the bed under the clear water. |
| Fish | all (High's) | Instanced, a few hundred triangles. |
| Motes | all (High's) | Points. |
| Characters' grain | on (High's) | A few operations on character pixels only. It shows in every close-up. |
| Sky, far pools, fog, rain, far people | as Medium and High (the same) | — |
| AUTO-FIT suggestion | "try Medium" | The next preset down. High's suggestion stays "try Medium", as `tests/autofit.mjs` asserts. |

## 3. Counts per preset

(filled in from `tools/quality294-probe.mjs`, below)

## 4. Saved settings, Auto, the escape

- `sunshard_settings_v1` stores `quality: 'balanced'`. No `qv` bump: nothing old is migrated, so a stored Low, Medium or
  High loads as it was (Medium stays Medium, High stays High). The existing qv 2–4 steps are untouched.
- **Auto is unchanged.** Its ladder (`autoquality.js PROFILES`: High, Medium, Medium-lean, CPU-eco, Low, Low 75 %,
  Low 65 %) and its `lba3_autoq_v5` cache are not touched. Auto never picks Balanced. The code has no hardware tier
  where Balanced obviously belongs: Auto's start is a GPU timer calibration and measured pressure, not a GPU-name tier,
  and adding a rung would shift the cache's indices. `perf.js gpuQuality` (the first-start pick from before Auto)
  returns Low, Medium or High only, as before.
- `?quality294=old`: the Balanced chip is removed from the page (not hidden, so the arrow keys and the pad's d-pad step
  over it). A saved Balanced runs as High from the constructor on (before the early shader warm-up). Storage keeps
  Balanced until a preset or Auto is picked under the escape (`main.js settingsToStore`), so one visit with the switch
  does not lose the choice.
- The F9 overlay and the benchmark name the preset from `settings.quality`, so they read `balanced` and list what it
  runs live (`autoapply.js live`: pixel ratio, MSAA, bloom, filter, map, lamps).
- An older build that loads a saved Balanced does not know it (most of its tables fall back to High's values, but its
  pixel ratio falls to Low's 0.85). This is only a downgrade concern.

## 5. If the menu shows only three

(The user, 2.12: "I don't want too many choices, it's confusing and inefficient." A settings and menu study follows.)
Which chips Settings shows is one list, `MENU_QUALITIES` in `src/engine/quality294.js` (after Auto, in that order).
`main.js wireUI` removes every other chip from the page, so keyboard and pad navigation see only the chips listed.
Changing the list changes no branch: every preset keeps its values, and a stored preset that is no longer listed
still runs as stored (no chip is lit for it until the player picks one).

**Recommendation: Low · Balanced · High** (with Auto in front), with Medium kept as a preset Auto uses but no longer
offered as a chip. Earlier today the user chose to keep Medium. This leaves Medium's values as they are and only hides
its chip, but that is still the user's decision to make.
- The four presets are not evenly spaced in cost. Medium → Balanced adds only cheap knobs and halves (no bloom, a cached
  2048 map, 6 lights, MSAA 2×). Balanced → High adds the three dearest knobs on the one measured GPU: bloom (~3.4 ms),
  the live 4096 map with its CPU-bound shadow pass, and 8 lights / 16 term lamps (together ~1.45 ms). Balanced
  therefore sits nearer Medium in cost and nearer High in look: seabed, fish, motes, grain, soft shadows to 48 m.
  That is the point of the preset, and it makes Medium the chip with the least reason to be picked by hand.
- Low stays. It is the only preset without shadows or MSAA, and the integrated laptops (UHD 620/630) need it.
- Auto already covers the in-between rungs (Medium, Medium-lean and the rest) on its own, so Medium loses nothing by
  leaving the chip row.
- The cost of this choice: a player who picked Medium by hand keeps it (stored), but sees no lit chip. Check that on
  the menu study's screenshots. A one-time move of a stored Medium to Balanced would need a `qv` step, which the user
  ruled out today ("Medium stays").
- If Medium must stay visible instead, **Low · Medium · Balanced** (dropping High) is the other three-chip option. It
  makes the picture with bloom and the live 4096 map reachable only through Auto.

## 6. Tests

(filled in below)
