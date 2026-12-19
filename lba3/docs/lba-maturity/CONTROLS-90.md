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
  - On this tab B lights the strip, and **only Menu** goes back (the user, 30.11: the hold of B for 0.6 s is gone; the
    page's line says "on this page Menu goes back"). It is the physical Menu button (`p_menu`), as A and B are fixed
    for menus, so a Pause rebound on this very page does not move the way out. LB/RB light the strip there instead of turning the tab. The tab bar is reached with the arrows: it is last in the list, and Up from the first
    row reaches it.
- **Settings → Controls → Gamepad → Vibration (new):**
  - **On by default** (the user, 30.11). Settings are stored whole, so every settings saved before hold the old default,
    Off, chosen or not: a marker (`rumbleV`) moves a stored Off to On once; a choice made after that stays. (A player who
    chose Off on purpose before 30.11 gets On once and can turn it off again.)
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
- **Not done:** a play-through of chapters 1–2 by hand.

## LT: the holomap from the start (the user, 30.11)
- **The rule:** a **tap** of LT (let go within 0.3 s) opens the holomap, from the start of the game, before the ball
  too. **Held** 0.3 s, LT is the behaviour menu (as Ctrl on the keyboard) until let go; let go then, no map opens.
  Nothing was removed: every button and the d-pad were taken, so the one button carries both, by tap and hold.
- **What changes in feel:** the map opens on LT's release, not its press. In the holomap LT still zooms out at once.
  The d-pad still picks each behaviour directly.
- **A rebound map button** carries both the same way (`input.js`: `padmap`, `PAD_MAP_HOLD`).
- **The keyboard is unchanged:** H / M open the holomap only once the ball (and the holomap with it) is found, as
  before; Ctrl holds the behaviour menu. (A question for the user: should H / M open it from the start too?)
- **Text:** the list's row reads "Holomap (hold: the behaviour menu)"; the drawing's LT is "Holomap", its bottom line
  "D-pad: behaviours · hold LT: the behaviour menu"; the Controls page's pad line and the help table say "LT: holomap
  (hold: the behaviour menu)". Hebrew for each.
- **Checks** (`tests/controls.mjs` 1b, automated runtime only, SwiftShader): in the house before the ball, a one-frame
  LT tap opens the holomap on the release and B closes it without a dodge; LT held: the behaviour menu after 0.3 s (not
  at 0.15 s), → in it takes Athletic, let go it closes and no map opens; Vibration On in fresh settings; the Gamepad
  tab: B held 1 s stays, Menu goes back; the drawing's lines.
- **Runs (30.11, each once, automated runtime only, SwiftShader):** `tests/controls.mjs` 95/97 (the five new checks
  pass; the 2 FAILs are the Follow camera's smoothness at 60 fps, failing before this change); `tests/menus.mjs`
  **PASS** 40/40; `tests/ui-p92.mjs` A and B 22/22, then its section C did not boot within 300 s on the loaded machine
  (a timeout, no check failed); C rerun alone (`ONLY=C`, `BOOT_TIMEOUT=900000`) **PASS** 7/7. `node tools/he-bundle.mjs`,
  `node tests/dialogue-check.mjs` **PASS**. The holomap opened in the house before the ball shows Citadel, no page error.
  Not seen with a real pad.
- **After a review (same day):** the tab's way out became the physical Menu (above); `tests/controls.mjs` rerun 95/97,
  the same two camera f60 FAILs ("Twinsen stays well inside LBA2's frame box", "smooth — no lurch"). A probe
  (SwiftShader): a stored record with `padRumble: 'off'` and no `rumbleV` loads On (`rumbleV` 1); Off chosen and
  stored, then reloaded, stays Off; with Pause rebound to X, X does not leave the Gamepad tab and Menu does.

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
- **Tests:** `tests/menus.mjs` (its KEYS list gains `padRumble`); `tests/controls.mjs` 1b (30.11: Vibration, LT, the tab's Back).
- **Saves:** old settings load. `padKeys` defaults to `{}` and `padRumble` to `on` (30.11; `rumbleV` above), and
  unknown values are dropped.
  Game saves are untouched.
