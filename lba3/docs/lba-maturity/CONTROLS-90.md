# CONTROLS-90: connecting a gamepad, rebinding it, the HUD pass (ORDER-90)

The user, 29.11: "give it the UI/UX, HUD and the keyboard and wireless controller settings, so connecting it is easy to
understand and to map". Built on CONTROLS-157. Branch `ui/controls-90`; nothing is merged before the user approves.

## Real hardware
- **Pad:** the user's wireless pad. Chrome reports it as "Xbox 360 Controller for Windows (STANDARD GAMEPAD)": the
  standard mapping, 17 buttons, 4 axes, `vibrationActuator` with `dual-rumble`.
- **Where:** the desktop (Acer Nitro, Windows 11), Chrome with ANGLE D3D11 on the GTX 1050.
- **What the real pad showed:** it appeared only after its first button press, as the line on the page now explains.
  Every press arrived (A B X Y, the stick click, the sticks).
- **What it did not reach:** the in-game run. The pad switched itself off before that run, so the flows below were run
  with a simulated pad carrying the same id. They were not seen with the real pad in the game.
- **Not available here:** no PlayStation pad, no other wireless pad, and the desktop build was not run.

## What changed
**(a) Connecting**
- **A pad connects:** a toast names it: "Controller connected: Xbox 360 Controller for Windows". The browser's
  vendor/product numbers are dropped from the name.
- **Before any pad is seen**, the Gamepad tab says how to make one show up: "press any button on it: the browser shows
  a controller only after its first press".
- **Once one is seen**, the line names it and its family: "Connected: … (Xbox buttons)".
- **A pad lost in play while it was in use:**
  - The game pauses.
  - The pause screen says "Controller disconnected: reconnect it, or press a key to go on with the keyboard."
  - Reconnecting it resumes play.
  - A key resumes too, on the keyboard.
  - Elsewhere, a toast says it was disconnected.
- **Family:**
  - Xbox (045e, xbox, xinput) and PlayStation (054c, DualSense…) by the id.
  - Any other pad gets the letters.
  - The glyphs follow it, as CONTROLS-157 set up.
- **Battery:** Chrome does not report a pad's battery, so nothing is shown.

**(b) Mapping**
- **The Gamepad tab:**
  - A drawing of the pad (our own line art): every button's name, and at the sides what it does now.
  - The list.
  - A test strip: every action's chip lights while its button is held, the sticks and the d-pad too.
- **Pad rebinding (new):**
  - The twelve buttons can be rebound. The sticks and the d-pad stay fixed.
  - Pick a row (A or a click), then press the new button. The d-pad or Esc cancels, and so do 8 s with no press.
  - A button already taken swaps with it, and the line says so: "Attack and Next Weapon swapped buttons". No action is
    left without a button.
  - Rebound rows are outlined.
  - **Reset to Defaults** now acts on the tab it is on.
  - Every hint follows the new buttons (`PAD_CTRL` is updated).
  - Menus keep the physical A (OK) and B (back) whatever is bound, so nobody is locked out of a menu.
  - On this tab a short B lights the strip, and **holding B for 0.6 s** (or Menu) goes back. LB/RB light the strip there
    instead of turning the tab. The tab bar is reached with the arrows: it is last in the list, and Up from the first
    row reaches it.
- **Settings → Controls → Gamepad → Vibration (new):**
  - Off by default, as the game always was.
  - On: a short rumble on the pad in use when Twinsen is hit, longer for a heavy hit.
- **Keyboard:** the page is unchanged (rebinding, conflicts and Reset as before).
- **CONTROLS-157's known limits closed:**
  - The weapon pill's swap hint shows the bumper's glyph.
  - Item descriptions show the button's glyph on a pad.
  - "Esc cancels" is no longer the pad tab's line; the pad tab has its own.
  - The tab bar is in arrow navigation.

**(c) The HUD and menus (a screenshot pass)**
- **What was covered:**
  - Five states: the play HUD at the start, the inventory, LT pressed (the holomap after the ball), the pause menu, and
    a Zeelich isle (Otringal).
  - Four set-ups: keyboard EN 1366×768; pad EN 1366×768; pad HE 1366×768; pad EN 1920×1080.
- **Found:**
  - Nothing overlapping or naming the wrong device.
  - The Hebrew pages mirror correctly.
  - The 1920 text reads at full size.
  - The inventory's LB/RB and View/B show as glyphs.
- **Not done:** a play-through of chapters 1–2 by hand. LT before the ball opens the behaviour menu, not the holomap; a
  player looking for the map that early may hunt for it (left as is: a proposal).

## Files
- **Code:**
  - `src/engine/input.js`: `PAD_BTN`, `PAD_REBINDABLE`, `applyPadBindings`, `padInfo`, `rumble`, and the menus' fixed
    A/B (`p_ok`, `p_back`).
  - `src/main.js`: the settings `padKeys` and `padRumble`, the connect/lost handlers, and the Gamepad tab (drawing, list,
    status, test strip, the wait).
  - `src/game/hud.js`: the weapon pill. `src/game/inventory.js`: item descriptions. `src/game/actors.js`: the rumble on
    a hit.
  - `index.html`, `css/style.css`.
- **Text:** `text/controls90.js` and `text/he/controls90.js`.
- **Tests:** `tests/menus.mjs` (its KEYS list gains `padRumble`).
- **Saves:** old settings load. `padKeys` defaults to `{}` and `padRumble` to `off`, and unknown values are dropped.
  Game saves are untouched.
