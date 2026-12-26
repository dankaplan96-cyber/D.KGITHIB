# MENU-296: one Settings page, More settings, device rows on Controls, a three-question Quick Setup

Task MENU-296, 2.12. Builds the user's decisions on MENU-295 (its section 6: 1a, 2a, 3a, 4a). On by default.
**Escape: `?menu296=old`** brings back the four-tab Settings page, Controls by Device, the seven-row Quick Setup and
F9 for everyone, as they were (index.html keeps that page's markup unchanged; the new page is made from the same rows
at startup by `src/game/menu296.js`).

## What moved where

- **Settings** is one page with no tabs and seven rows: Language, Text Size, Difficulty, Movement, Camera, Graphics,
  Volume. Under them are two links: **Keys and buttons** (the Controls screen) and **More settings**, a fold that opens in
  place (it stays open for the session) with every other row in three groups: Dialogue and sound, Comfort, Picture.
  Quick Setup and Back stay under the panel. The line under the panel still explains the selected row.
- **Mouse and stick rows** moved to the Controls screen. Each one sits under its own device's tab, below that device's
  keys or buttons, and its line shows under it when selected.
- **Movement and Camera** each have an **Auto** chip (first, as on Graphics). It replaces the Controls by Device row.
  On Auto the row follows the device in use (keyboard: Classic and Follow; gamepad: Modern and Free, the old rule), each
  row on its own. Picking another chip keeps that choice. The row's line says what Auto runs now.
- **Graphics**: Auto · Low · Balanced · High (QUALITY-294's chips, unchanged). Auto's line now reads in plain words:
  "Auto: chosen for this computer … Now: high / medium / low detail." It never shows profile names such as
  Medium-lean, CPU-eco or "65 % resolution" (they stay in the benchmark report and `autoQ.label()`).
- **Volume** is new: one slider that scales music, voices and effects together (the audio's master bus). The three
  separate sliders are in More settings → Dialogue and sound.
- **Quick Setup** asks three things: Camera (with the small camera drawing), Movement, Text size. Language is a small
  English | עברית switch in the top-right corner (English stays the default; the screen still opens on Start, so a quick
  Enter never changes it). The Device, Button Names and Camera Distance rows are gone from it: the device is the one in
  use, Button Names stays Auto, the distance stays Far (all three are still in Settings or Controls). Use Defaults resets
  only what the screen asks (camera, movement with both Auto chips, text size).
- **F9 performance overlay**: chosen option, a switch. F9 now answers only when More settings → Picture →
  **Performance Overlay** is On (turning it On also shows the overlay at once; Off hides it), or with `?perf`, `?dev` or
  `?bench` in the address, or in the desktop app's developer mode. itch.io testers cannot add `?perf` to the embedded
  page, so the switch is their way in. Stored On, the overlay is up from the start; F9 hides or shows it and the switch
  stays On (the switch means "F9 works, shown now", not "always shown").

## Old row → new place

| Old place (tab → row) | New place |
|---|---|
| Game → Language | Settings (row 1) |
| Game → Difficulty | Settings (row 3) |
| Game → Text Speed | More settings → Dialogue and sound |
| Game → Dialogue Advances | More settings → Dialogue and sound (first row) |
| Game → Text Size | Settings (row 2) |
| Game → Advanced → Camera Shake | More settings → Comfort |
| Controls → Movement | Settings (row 4), now with Auto |
| Controls → Camera | Settings (row 5), now with Auto |
| Controls → Controls by Device | replaced by the Auto chips on Movement and Camera |
| Controls → Show control tips | More settings → Comfort |
| Controls → Keys → Change | Settings → Keys and buttons |
| Controls → Advanced → Camera Distance | More settings → Comfort |
| Controls → Advanced → Aim Assist | More settings → Comfort |
| Controls → Advanced → Focus Button | More settings → Comfort |
| Controls → Advanced → Mouse Camera Speed, Mouse Invert | Controls screen → Keyboard + mouse tab |
| Controls → Advanced → Stick Camera Speed, Stick Invert, Stick Dead Zone, Vibration, Button Names | Controls screen → Gamepad tab (with Camera returns behind you since PADCAM-2312, only while the pad has the Free camera) |
| Display → Graphics | Settings (row 6) |
| Display → Frame Rate | More settings → Picture |
| Display → Look | More settings → Picture |
| Display → HUD | More settings → Picture |
| Display → Weather and Light | More settings → Picture |
| Display → Advanced → Minimap | More settings → Picture (kept: nothing is deleted) |
| Sound → Music, Sound Effects, Voice | More settings → Dialogue and sound |
| Sound → Voice Style | More settings → Dialogue and sound |
| (new) Volume | Settings (row 7) |
| (new) Performance Overlay | More settings → Picture |
| F9 (anyone) | F9 only with Performance Overlay On, or `?perf` / `?dev` / `?bench` |

Quick Setup: Language → corner switch; Text Size, Movement, Camera → kept (Camera first); Device, Button Names,
Camera Distance → off the screen (automatic / Settings).

## Stored settings (`sunshard_settings_v1`, its `v` unchanged)

A feature flag `menuV: 1` marks the migration, like `camDistV3` and `rumbleV`. Settings saved before it take
`moveAuto` and `camAuto` from `autoControls` (on → both Auto; off → the stored Movement and Camera, by hand; missing →
Auto, the old default). `volume` starts at 1 (the sound as before) and `perf` at Off. `autoControls` is kept in step
(on only when both rows are Auto), and a change on the old page sets both flags, so a profile that moves between the
new page and `?menu296=old` keeps one meaning. Code that writes `autoControls` itself (older tests, tools) still moves
both rows, as the old switch did; whichever of the switch and the two flags was written last wins
(`syncAutoFlags` in `src/game/menu296.js`). Under the escape the master Volume is not applied.

## Navigation

Every new row, the fold and both links are in the menu's one list: ↑ / ↓ (d-pad, stick) move, ← / → change a chip or
a slider (held: repeats), Enter / A presses a link or opens and closes the fold; the mouse selects what it moves onto.
Back / Esc / B leaves the Controls screen for Settings with **Keys and buttons** selected, and Settings for where it was
opened from. Tab no longer changes anything on Settings (there are no tabs); on Controls it still swaps the device.
Settings opens at its top; More settings stays open or shut for the session.

## Sizes and Hebrew

At 1280×720 and 800×600, English and Hebrew, Normal / Large / Extra large text: no chip, label or button is cut, and
the closed page (seven rows and both links) fits without scrolling (rows are a little tighter in windows under 700 px
high). With More settings open the page's own list scrolls, the selected row kept in view. At 640×360 the closed page
scrolls too (tests/display.mjs allows this under 440 px). Hebrew keeps HE-LTR: the layout and the chips' order are
English's; each Hebrew label reads right to left, right-aligned in its column (in a picture this can look mirrored; the
measured positions are English's).

## Notes

- Under automation (Playwright) Dialogue Advances defaults to **On a Key** (a test rule in `main.js`), so the pictures
  show that instead of the real default, Automatically; Graphics' Auto line describes the software renderer.
- The Vibration row's On chip still reads "Full" (it shares Camera Shake's word; unchanged copy).
- On the Controls screen the gamepad's list is long: its device rows are under it and the screen scrolls to the
  selected one (as the list did before).
- `tests/setup248.mjs` checks the old seven-row Quick Setup, so it now runs under `?menu296=old`; the new screen is
  checked in `tests/menus.mjs`. `tools/controls157-shots.mjs` also runs under the escape (it documents the tabbed
  page). Small fixes for the missing tab bar in `tests/crosssystem.mjs`, `opening-tutorial.mjs`, `display.mjs`,
  `uipass.mjs`, `hebrew.mjs` and `weather.mjs` (Weather is under More settings), and `audit.mjs` opens with `?perf`
  for its F9 check (results under Checks).
- Volume writes the master bus only when it changes (and at the first apply), so a test or tool that sets the master
  level itself is not undone by a later apply.

## Checks

Run one at a time with `SERVE=1` (automated runtime only, SwiftShader):

- `tests/menus.mjs`: VERDICT: PASS (67 checks, including the new page by keys, mouse and a pad, More settings, the
  Controls screen's device rows, F9 and the overlay's switch, Quick Setup, the stored-settings migration and the escape).
  One earlier run timed out clicking the pause menu's Settings after the 20-Esc check (cause not found); it passed in
  the next two runs.
- `tests/autoquality-game.mjs`: VERDICT: PASS. `tools/quality294-chips.mjs`: VERDICT: PASS (0 failed).
- `tests/setup248.mjs` (under the escape): VERDICT: PASS.
- `node tests/dialogue-check.mjs`: PASS. Scratch probes: no text cut and the closed page fits at 1280×720 and 800×600
  (English, Hebrew; Normal, Large, Extra large); each device row on Controls in view with its line (both sizes, both
  languages).
- The other suites edited for the missing tab bar: `tests/display.mjs` PASS and `crosssystem.mjs` PASS.
  `opening-tutorial.mjs` passes its Settings check (B0) but fails two tutorial checks (A8, A13c). `weather.mjs` passes
  its Settings check but fails four lighting checks. `uipass.mjs` fails two Controls-screen checks (Up wraps to the
  device tabs, not Back; the pad's page keeps Reset), and `hebrew.mjs` fails one (the title read after Settings' first
  menu button, now Quick Setup). Copies of `uipass.mjs` and `hebrew.mjs` run under `?menu296=old` fail the same checks,
  so those failures came before this task. None of the failing checks is about the new page.
- Not run: `tests/audit.mjs` (it needs a server on port 8123 and does not take `SERVE=1`) and
  `tools/controls157-shots.mjs`.

See the task report for the runs. Pictures (automated runtime only, SwiftShader): `captures/menu-296/`, combined in
`captures/menu-296/sheet.jpg`.
