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

RESULTS_PLACEHOLDER
