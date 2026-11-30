# MENU-BTN: a menu button, the menu on itch.io, and P172 re-checked (v184)

The user, 30.11: on itch.io a new tester "couldn't find the menu in play". In itch.io's embedded fullscreen the browser
takes Esc to leave fullscreen, so the game never sees the key. The button is on by default.

(An "I'm Stuck" entry for the pause menu was built in the same task and then **removed at the user's request** on
30.11: no code, text or test of it remains.)

Evidence is **automated runtime only (SwiftShader)**: headless Chromium, with the game stepped by the test. Nobody has
clicked the button on itch.io itself yet.

## 1. The menu button (play HUD)

- **Where.** `#pausebtn` sits in the top-right corner of the play HUD in both HUD styles (Minimal LBA2, the default,
  and Always on). It is a 38 × 38 px ≡ (44 × 44 on a touch screen), 14 px from the edges, or the safe-area inset when
  that is larger. The goal panel, when it fades in, now stands 64 px from the right edge, beside the button. On a phone
  width (≤ 640 px) with the Always-on HUD, the minimap has that corner, so the button sits to the minimap's left.
- **Look.** It uses each HUD style's own frame: a square white frame on black in Minimal, the round dark panel in
  Always on. It rests at 80 % opacity. On hover it goes to full opacity with a gold edge; pressed, it shrinks slightly.
- **Its key.** A small key cap in its lower-left corner names the menu key that works everywhere: the **pause binding
  that is not Esc**. That is P by default, or the new key after Pause is rebound; it shows Esc only if no other key is
  left. On a pad it shows the pad's Menu glyph; on touch, no key. The tooltip and accessible name are "Menu (P)" /
  "תפריט (P)". (`hud.js` `menuKeyLabel()` / `menuBtn()` refresh on a device change, a language change and every
  `applySettings`, and write only when something changed.)
- **When.** In play only. `#hud.busy` hides it in dialogue, story scenes, the found box, the inventory, the Holomap and
  every menu, and the whole HUD is hidden on the title screen. A click during a door's fade queues the menu until the
  new room is there (P172's rule).
- **Input.** A mouse click or a tap opens the pause menu (`main.js`: `this.pause()` when `state === 'play'`). The
  button never takes keyboard focus (`tabindex="-1"`, `mousedown` prevented, blurred on click). Otherwise Enter
  (Recenter) or Space would press it again during play. The canvas under it never receives the click, so there is no
  attack.
- **Hebrew.** The tooltip and accessible name are in Hebrew; the key cap stays left to right. **The corner is not
  mirrored.** That deviates from the brief's "Hebrew RTL mirrored" on purpose:
  - The repo's standing rule HE-LTR (the user, 17.11: "in Hebrew the ONLY thing that should be RTL is the text;
    everything else as in the English version") keeps every box where English has it.
  - `tests/menus.mjs` asserts that the page stays `dir="ltr"`.
  - The top-left corner holds the life bars.

  If it should be mirrored anyway, that is one CSS rule (`:root[lang=he] #pausebtn { right: auto; left: … }`), and the
  life bars would have to move.

## 2. Leaving fullscreen pauses

- On `fullscreenchange` or `webkitfullscreenchange` with no fullscreen element left, `Game.leftFullscreen()` opens
  the pause menu. It does so only when `state === 'play'`, no screen is up, there is a hero and no story film is
  running. So it never opens over a menu, a talk, a scene, the inventory or the title.
- A browser that also hands the page the Esc that left fullscreen, just before or just after the event, does not close
  the menu again. For `FS_ESC_MS` (400 ms) the pause menu's Back ignores an Esc.
- **itch.io caveat.** itch.io's own fullscreen button makes the iframe fullscreen from the page around it. In that
  case the game's document may receive **no** `fullscreenchange` of its own. This has not been checked on itch.io.
  As a fallback, a page running inside a frame (`window.top !== window`) also counts a resize from the screen's full
  size to a smaller one as leaving fullscreen. Outside a frame the fallback is off, so the test suites' window resizes
  never pause. The button remains the real fix either way.

## 3. The tip

The opening's tip panel has one optional tip (`tutorial.js`, lesson `menu`): **"P or the ≡ button: Menu"**.
- In Hebrew: "P או הכפתור ≡: תפריט".
- On a pad it shows the pad's Menu glyph; on touch it reads "≡ (top right): Menu".

It shows once, in town after the yard's steps (chapter 1, before the well). That is the first open play, because the
opening's steps own the panel in the house and the yard. It disappears after 10 s, or as soon as the menu is opened
by any means (`main.js` `pause()` completes the lesson). Saves from before the tips existed (no `tut`) count it as done.

## 4. P172 (the main tester, 28.11: Esc in the cellar, "the menu didn't open properly and nothing worked")

The fix is commit fb7fd810 (28.11), and it is in this build:
- The pause menu opens from play, a talk or a story scene, and Resume returns to where it came from.
- A press during a door's fade is queued until the new room is there.
- While the menu is up, only its own actions change the state.

Re-checked here, with **no failure reproduced**:
- **The cellar.** Esc, P, the new button and the pad's Menu each open the menu (shown, with a button selected) and
  close it; he walks afterwards.
- **The tester's own path.** A chapter 2 save (fixture new-04) is loaded by Continue, he enters the house by its door,
  then takes the **real stairs** down to the cellar and up again, twice each way:
  - The menu is asked for under each door's fade (by Esc, P, the button and the pad's Menu in turn). It opens once the
    room is there, never under the black, and closes.
  - Over an arrival talk, the menu opens and closes back to the talk.
  - He walks after each leg.
- **A door's fade (cellar → house)** by the button, a talk (P / P) and a story scene (the pad's Menu twice): the menu
  opens, the scene waits under it, and the menu closes back to the talk or scene.
- **Rapid use.** 12 alternating button / Esc presses, then pause → Settings → Controls → Esc ×3: back in play with an
  empty menu stack.
- **Other rooms.** `tests/pause-anywhere.mjs` (ten rooms, a story timer under the menu) still passes.

**Not exercised:** a real `game.cine` film, the found box (Esc there dismisses the box: it is not a pause state), a
ladder, a tutorial prompt.

On itch.io the tester's Esc probably left fullscreen instead of reaching the game. That fits "didn't open properly",
but it is an inference, not confirmed. The button and the fullscreen pause address it.

## Files

- `index.html`: the button's markup.
- `css/style.css`: the MENU-BTN block.
- `src/game/hud.js`: `menuKeyLabel`, `menuBtn`.
- `src/engine/input.js`: `keysFor`.
- `src/main.js`: the button's wiring, the fullscreen handling, `leftFullscreen`, `FS_ESC_MS`, the tip's completion in
  `pause()`.
- `src/game/tutorial.js`: lesson `menu`.
- Text: `i18n.js` (`menu_btn`, `menu_btn_touch`), `text/he/i18n.js`, `text/opening.js` (`tut_menu`,
  `tut_menu_touch`), `text/he/opening.js`, and `he-text.js` (from `node tools/he-bundle.mjs`).
- Tests: `tests/menus.mjs` (the MENU-BTN and P172 blocks).
- Captures: `captures/menu-btn/`.

## Tests

RESULTS_PLACEHOLDER
