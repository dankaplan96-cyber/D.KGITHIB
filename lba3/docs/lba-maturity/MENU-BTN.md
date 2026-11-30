# MENU-BTN: a menu button, the menu on itch.io, and "I'm Stuck" (v184; P242; P172 re-checked)

The user, 30.11: on itch.io a new tester "couldn't find the menu in play". In itch.io's embedded fullscreen the browser
takes Esc and leaves fullscreen, so the game never sees the key. Separately, a new player got wedged in a crystal room
and had to clip out (P242: "make sure nobody gets stuck"). Both are on by default.

Evidence is **automated runtime only (SwiftShader)**. Headless Chromium, the game stepped by the test. Nobody has
clicked the button on itch.io itself yet.

## 1. The menu button (play HUD)

- **Where.** `#pausebtn`, the top-right corner of the play HUD, in both HUD styles (Minimal LBA2, the default, and
  Always on). It is 38 × 38 px with a ≡ icon (44 × 44 on a touch screen), 14 px from the edges (the safe-area inset
  when larger). The goal panel, when it fades in, now stands 64 px from the right edge, beside the button. On a phone
  width (≤ 640 px) with the Always-on HUD the minimap has that corner, so the button sits to the minimap's left.
- **Look.** It takes the HUD style's own frame: a square white frame on black in Minimal, the round dark panel in Always
  on. It sits at 80 % opacity and goes to full with a gold edge on hover; pressed, it shrinks slightly.
- **Its key.** A small key cap in its lower-left corner names the menu key that works everywhere: the **pause binding
  that is not Esc** (P by default; the new key after a rebind of Pause; Esc only if no other is left). On a pad it
  shows the pad's Menu glyph; on touch, no key. Tooltip and accessible name: "Menu (P)" / "תפריט (P)". (`hud.js`
  `menuKeyLabel()` / `menuBtn()`, refreshed on a device change, a language change and every `applySettings`; it
  writes only on a change.)
- **When.** In play only. `#hud.busy` hides it in dialogue, story scenes, the found box, the inventory, the Holomap and
  every menu, and the whole HUD is hidden on the title screen. During a door's fade a click queues the menu until the
  new room is there (P172's rule).
- **Input.** A mouse click or a tap opens the pause menu (`main.js`: `this.pause()` when `state === 'play'`). The
  button never takes keyboard focus (`tabindex="-1"`, `mousedown` prevented, blurred on click). Without that, Enter
  (Recenter) or Space would press it again during play. The canvas under it never receives the click, so there is no
  attack.
- **Hebrew.** The tooltip and accessible name are Hebrew, and the key cap stays left to right. **The corner is not
  mirrored.** That is a deliberate deviation from the brief's "Hebrew RTL mirrored". The repo's standing rule HE-LTR
  (the user, 17.11: "in Hebrew the ONLY thing that should be RTL is the text; everything else as in the English
  version") keeps every box where English has it, and `tests/menus.mjs` asserts the page stays `dir="ltr"`. The top-left
  corner also holds the life bars. If the coordinator wants it mirrored anyway, that is a one-line CSS change
  (`:root[lang=he] #pausebtn { right: auto; left: … }`), and the life bars would have to move.

## 2. Leaving fullscreen pauses

- On `fullscreenchange` / `webkitfullscreenchange` with no fullscreen element left, `Game.leftFullscreen()` opens the
  pause menu. That happens only when `state === 'play'`, no screen is up, there is a hero and no story film is running.
  It never fires over a menu, a talk, a scene, the inventory or the title.
- **itch.io caveat.** itch.io's own fullscreen button makes the iframe fullscreen from the page around it. In that
  case the game's document may receive **no** `fullscreenchange` of its own. This was not verified on itch.io. As a
  fallback, a page running inside a frame (`window.top !== window`) also counts a resize from the screen's full size to
  a smaller one as leaving fullscreen. The fallback is off outside a frame, so the test suites' window resizes never
  pause. The button remains the real fix either way.

## 3. The tip

There is one optional tip in the opening's tip panel (`tutorial.js` lesson `menu`): **"P or the ≡ button: Menu"**.
- The Hebrew is "P או הכפתור ≡: תפריט".
- On a pad it shows the Menu glyph. On touch it reads "≡ (top right): Menu".

It shows once, in town after the yard's steps (chapter 1 before the well). That is the first open play, because the
opening's steps own the panel in the house and the yard. It disappears after 10 s, or as soon as the menu is opened
in any way (`main.js` `pause()` completes the lesson). Saves from before the tips (no `tut`) count it as done.

## 4. "I'm Stuck" (pause menu, below Resume)

`src/game/unstick.js` (new). It closes the menu the way Resume does and puts Twinsen on ground he can walk away from,
near where he is or back where he came in. It writes no save and costs no life (`respawnFromFall(false)`'s rule; a hop
lands with `hopFall`). The toast reads "Back on solid ground" / "שוב על קרקע יציבה".

**The rule.** Every target must be **free**. A bounded walk probe from the spot uses the real `physics.move` with his
radius, in 0.5 m steps in eight directions. It allows step-ups, the slope limit and drops up to 3 m. It never enters
the sea or a face too steep to stand on, and indoors it stays inside the room's shell. The spot is free if the probe
reaches ground 6 m away, or, in a room, the room's spawn. The targets, in order:

0. **wedge.** If he overlaps something solid, `Game.unwedge()` runs first (DEPOT-CORNER: within 3 m, the same floor,
   through nothing but what he already stands in).
1. **here.** His spot is free, so he was snagged rather than shut in. He hops to the nearest open footing 1–6 m away
   on that same walkable ground.
2. **hop.** He is shut in a pocket. He hops to the nearest footing outside the pocket within 6 m, under
   SLIDE-RESCUE's `findFooting` rule: up to 1.2 m higher or 3 m lower, nothing solid and no rising ground across the
   straight line, and on the room's floor indoors. The target must also be free. The 2.6 m bank scramble is used only
   while he is sliding, as in SLIDE-RESCUE; from flat ground it could lift him onto a ledge above a gate.
3. **safe.** The area's last safe spot (`lastSafe`), if it is free and not inside the pocket.
4. **spawn.** The room's or region's own spawn (`R.spawn`); on the island, the game's start (`POI.start`). After a
   reload `lastSafe` is the loaded, stuck spot, so the last tier relies on nothing from the session.

A second press within 90 s, near where the first one put him, moves one step further down the list.

**Never skipping a gate.** A hop needs a clear straight line and stays within jump heights. The fallbacks are places
he has already been, or where the area is entered. No door, gate or locked place is crossed.

**Offered** only over play. It is hidden and disabled, not dimmed, over a talk, a story scene, a lift ride or a
flight (the Dino-Fly's flight is a film, `game.cine`), during a door's fade, while he is down, and in a boss's arena
or under a boss bar (`stuckBlocked`). It works indoors and outdoors. The availability is checked again on press.

**Cost.** One press runs a few thousand probe moves, measured at 1–7 ms in the house (two probes for the ring of
posts). Nothing runs per frame.

## 5. P172 (the main tester, 28.11: Esc in the cellar, "the menu didn't open properly and nothing worked")

The fix is commit fb7fd810 (28.11), which is in this build. The pause menu opens from play, a talk or a scene. Resume
returns to where it came from. A press during a door's fade is queued until the new room is there. While the menu is
up, only its own actions change the state.

Re-checked here, with **no failure reproduced** in the cellar or anywhere tried:
- **Ways in.** Esc, P, the new button and the pad's Menu each open the menu in the cellar (shown, a button selected)
  and close it, and he walks afterwards.
- **Door's fade.** The button clicked during the fade from the cellar to the house opens the menu once the house is
  there.
- **Talk and scene.** P / P over a talk and the pad's Menu twice over a story scene both work. The scene waits under
  the menu.
- **Rapid use.** 12 alternating button / Esc presses, then pause → Settings → Controls → Esc ×3: back in play with an
  empty menu stack.
- **Other rooms and timers.** `tests/pause-anywhere.mjs` (ten rooms, a story timer under the menu) still passes.

On itch.io the tester's Esc probably left fullscreen instead of reaching the game. That fits "didn't open properly";
it is an inference, not confirmed. The button and the fullscreen pause address it.

## Files

`index.html` (the button's markup, I'm Stuck in the pause menu), `css/style.css` (MENU-BTN block),
`src/game/hud.js` (`menuKeyLabel`, `menuBtn`), `src/engine/input.js` (`keysFor`), `src/main.js` (button wiring,
fullscreen, `leftFullscreen`, `act('unstick')`, the pause screen's availability), `src/game/unstick.js` (new),
`src/game/tutorial.js` (lesson `menu`), text: `i18n.js`, `text/he/i18n.js`, `text/opening.js`, `text/he/opening.js`,
`he-text.js` (`node tools/he-bundle.mjs`). Tests: `tests/menus.mjs` (MENU-BTN and P172 blocks). Captures:
`captures/menu-btn/`.

## Tests

Automated runtime only (SwiftShader, headless Chromium, `SERVE=1`). Each suite was run one at a time, with the load
checked first.

| Suite | Result |
| --- | --- |
| `tests/menus.mjs` (`SHOTS=1`) | **PASS 55/55**. It was 40 before; it adds 15: the button (corner, key, tooltip, clear of the bars and the goal panel), a click opens the menu with I'm Stuck below Resume, no focus leak (Enter/Space after Resume), the rebind label (O), fullscreenchange + webkitfullscreenchange in play (not over the inventory or the settings), I'm Stuck hidden over a talk, wedged between two colliders → free + walking + same hp + no save + toast, shut in a ring of 18 posts → out of it on the room's floor, P172 ×4 (the cellar by Esc / P / button / pad Menu; a door's fade; a talk and a scene; rapid use with the menu stack), geometry at 1366×768 EN/HE in both HUD styles and at 390×844, the town tip |
| `tests/ui-p92.mjs` | **PASS 29/29** |
| `tests/pause-anywhere.mjs` (P172) | **PASS 5/5** |
| `tests/uipass.mjs` (phone part: a local server, `GAME_URL`) | 31 passed, 2 failed. Both failures are **pre-existing**: the base (`1d057b2b~1`) gives the same two, "Controls: … ↑ … wrapping" and "P157: the controls page … RB the keys". Both predate ORDER-90's tab and reset rules. The phone checks pass, including "the pause button clears the life bar" |
| `tests/display.mjs` | 30/31 before the fix, with the one failure **caused by this change**: at 800×600 the pause menu, one entry longer, ended at 638 px. Two of the three runs before the fix reached it (one passed: the goal text differs). Fixed in `css/style.css`: tighter spacing between 441 and 680 px high. After the fix, display.mjs timed out on its own first screenshot **on the base too** (machine load 10–17, other workers' browsers). So its measure was re-run without screenshots in a probe: the pause menu fits at 1920×1080, 1366×768, 1280×720, 1024×768, 800×600 (bottom 541 of 600) and 640×360. **A full display.mjs run after the fix is still owed** |
| `node --experimental-vm-modules tests/module-parse.mjs` | **PASS** (473 files) |
| `node tests/dialogue-check.mjs` | **PASS** (Hebrew 7198 of 7198) |

The wedge and ring fixtures in the house measured 1–7 ms per press (one or two probes). Outcomes: `wedge` for the
wedge; `safe` (the room's entry) for the ring.

**Captures** (`captures/menu-btn/`, about 300 KB in all, 1366×768):
- `hud-en-1366.jpg` and `hud-he-1366.jpg`: the default HUD with the life bars and the goal panel forced on, the button
  top right with its P.
- `pause-en-1366.jpg`: the pause menu with I'm Stuck.
