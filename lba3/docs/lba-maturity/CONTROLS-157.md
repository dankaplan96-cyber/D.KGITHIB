# CONTROLS-157: controls per device (P157, with P125's mode hint)

The user (28.11): with a gamepad in use, the HUD's behaviour-mode markers and every on-screen key hint must show the
pad's buttons, not keys. Keyboard + mouse and the gamepad also need separate, tuned camera settings, and the screen
must make clear what each device does.

Platforms checked: a PC browser or the desktop app, with keyboard + mouse or a standard-mapping gamepad. Touch (phone)
already had its own labels and is unchanged.

## What changed

**One source for hint labels (`src/engine/input.js`).**
- `PAD_CTRL` maps every action a hint can name to a pad control. Before, a pad fell back to keyboard keys for
  up/down/left/right, Z/C, Enter and Tab. So on a pad, the lift handle's and the shutter's toasts said `A`/`D`.
  - The movement keys now show the left stick's directions.
  - Z/C show the right stick's directions.
  - Recenter shows R3.
  - Next behaviour shows the d-pad.
- `padName(ctrl, style)` gives the button name in two styles:
  - `xbox`: A B X Y, LB RB LT RT, View Menu.
  - `ps`: ✕ ○ □ △, L1 R1 L2 R2, Create Options.
- `Input.style()` picks the style from Settings, or under *Auto* from the pad's id (Sony vendor id or name → shapes;
  anything else, including no id, → letters).
- `Input.hintOf(a)` returns `{ text, ctrl }`. `label(a)` is unchanged in shape, so the prompt still reads `A`.

**Glyphs (`src/game/padglyph.js`, CSS block "CONTROLS-157" in `css/style.css`).**
- A glyph is a `<kbd class="pg">`. Its text is the plain name, which tests, the toast log and screen readers use.
- The shapes are our own CSS/SVG, sized in em so they follow Text Size:
  - Face buttons: a round button with a four-dot diamond beside it, the button's own position filled. The position
    reads without the colour.
  - Bumpers: a tab. Triggers: a taller tab.
  - View/Menu: a pill.
  - L3/R3: a ringed stick top.
  - Sticks: a stick top with the stick's name.
  - D-pad: a cross with the pressed arm lit.
- No console logos.
- `keyHtml(input, a)` builds HTML hints. `Glyphs` (tokens, then `fill()` after escaping) handles lines that are
  escaped plain text, such as `hintLine` lines and toasts.
- On the keyboard, every line is exactly what it was before.

**Where the pad's buttons now show, switching live with the last device used.**

| Where | Change |
|---|---|
| Interact prompt | |
| Mode caption (P125 marker) | Redrawn on a device switch, keeping its clock |
| Behaviour bar badges, behaviour menu (new `.bk` badges) | Keyboard: 1–4 as before. Pad: the d-pad arm |
| Tutorial tip panel, yard steps, dialogue advance key | P125: the mode-switch tips show the d-pad arm. `tut_move_pad`/`tut_cam_pad` take `{k}` (EN+HE) |
| Toasts | Every key in a toast is `hud.kref(a)` now (21 call sites). Toasts still on screen are named again when the device changes |
| Inventory | Its line, More/Use, the LB/RB tab hint. Redrawn on a switch while open |
| Holomap line | `map_hint_pad` takes placeholders (EN+HE) |
| Shop buy line | |
| Cut-scene skip key | |
| Settings tab-bar line | |
| Story key lines in Years Late and One Place | |

`main.js deviceHints()` sets `body[data-dev]` and calls `hud.deviceChanged()` when the device or the button style
changes.

**Per-device settings (Settings → Controls → Advanced).**
- A heading per device. The device in use is marked "IN USE" in words, not by colour alone.
- Keyboard + mouse:
  - *Mouse Camera Speed*: 25–200%. It also scales the Z/C keys.
  - *Mouse Invert*: Off / Up-Down / Left-Right / Both.
- Gamepad:
  - *Stick Camera Speed*.
  - *Stick Invert*.
  - *Stick Dead Zone*: 5–40%, default 18%.
  - *Button Names*: Auto / A B X Y / ✕ ○ □ △.
- These act on the Free camera only, the one camera that takes look input (`camera.js`). Each row's hint says so.
- A touch drag has its own path and is not scaled by the mouse tuning.
- A dead zone is a stick property, so the keyboard has none.
- Defaults reproduce the old rates exactly.
- The pad becomes the device in use past a fixed 0.18 stick travel, whatever dead zone is chosen. A drifting stick
  with a small dead zone does not flip the hints or the Controls-by-device scheme.
- What the code already had per device stays as it was, unchanged: *Controls by device* (pad → Modern + Free camera,
  keyboard → Classic + Follow). A hand pick still turns it off.

**Controls page.**
- Two tabs: *Keyboard + mouse* (the rebindable key list, unchanged) and *Gamepad*.
- The Gamepad tab lists 19 rows, each glyph beside what it does, in the style in use.
- The page opens on the device in use. Tab, LB/RB or a click turns the tab. A device change never flips it.
- Reset to Defaults shows on the keyboard tab only.
- The pad tab has nothing to pick, so Back is selected and B goes back.

**Saves.** Settings stay in `sunshard_settings_v1`. Old settings load with the defaults for the new fields
(`CAM_TUNE_DEFAULTS`). `checkCamTune` clamps or replaces bad values. Game saves are untouched.

**Text.** New lines are in `src/game/text/controls157.js` with Hebrew in `text/he/controls157.js` (bundled by
`node tools/he-bundle.mjs`). In Hebrew only the text runs right to left: glyphs are `dir=ltr` isolates. The language
row and `LBA_EN_ONLY` are untouched.

## Evidence (automated runtime only: SwiftShader, headless Chromium)

**`node tests/dialogue-check.mjs`: PASS.** Hebrew covers 6891 of 6891 keys.

**`node tests/uipass.mjs`, run once: 31 passed, 2 failed, with no page errors.**
- The 2 failures were my new P157 checks expecting `Athletic (2)`. Classic's first key for Athletic is F2, and the
  game correctly showed `Athletic (F2), then Space to jump`.
- The expectation was corrected afterwards and checked against the recorded output. The suite was not re-run, by the
  rule of one run.

New checks in that suite:
- Keyboard badges 1–4 and keys in the toast and caption.
- A pad touched turns the badges into d-pad arms, the already-shown toast into `dr,a` glyphs, and the caption into `a`.
- With ✕ ○ □ △, the labels read `✕`/`L1`.
- A key pressed brings back plain keys at once.
- The pad's speed and invert act on the right stick only and are stored.
- Dead zone 0.3 holds a 0.25 push. Dead zone 0.05 passes 0.1 drift without taking the device.
- The controls page opened with a pad shows 19 rows and no keys or Reset. RB turns to the keys with Up selected. B
  goes back.
- Settings stored before CONTROLS-157 load with the defaults.

All the earlier UI-PASS checks passed: Controls first key, two columns, rebinding, pad A/B, Esc paths and the phone.

`tests/menus.mjs` `KEYS` now lists the six new settings. It was not run.

**Pictures.** `captures/controls-157/sheet.png`, from `SERVE=1 node tools/controls157-shots.mjs` then
`python3 tools/controls157-sheet.py`. It shows:
- The HUD with keyboard, pad (letters) and pad (shapes).
- The inventory with a pad.
- Hebrew with a pad.
- Settings → Controls → Advanced.
- Both controls-page tabs.
- The Advanced fold's line in English and Hebrew. The nine labels wrap to two lines and clear Back.
- The behaviour menu in the default HUD: keyboard (Ctrl held, 1–4) and pad (LT held, d-pad arms clear of the portraits).

## Known limits

- Item descriptions in the inventory (`itd_*`) name a pad button as plain text (`Y`), not a glyph.
- The behaviour bar keeps the digits 1–4 on the keyboard. They work in both schemes, but Classic's own first key for
  them is F1–F4, which the toasts name.
- Pad buttons are not rebindable. That was so before, and the page says so.
- The weapon pill's swap hint and the Settings row lines name pad buttons as plain text (`LB`, `RB`), not glyphs.
- On a pad, the keyboard tab's line still says "Esc cancels". On the pad, B cancels a key being awaited.
- The controls page's tab bar is outside arrow navigation. If Tab is rebound to another action, only LB/RB or a click
  turns it.
- With a pad in use, Settings → Keys → "Change" opens the Gamepad tab. LB/RB turns to the keys.
- `ct_pad` and `ct_pad_text`, the old one-line pad summary, are unused now.
- Suites touched or affected but not run (the one-suite rule):
  - `menus.mjs`: `KEYS` updated.
  - `inventory-calm.mjs`: the tab key is now read as two glyphs, `LB / RB`.
  - `controls.mjs`, `opening-tutorial.mjs`, `ui-p92.mjs`: read only. Their pad expectations hold, because a glyph's
    text is the old label and toasts built from plain strings keep the same text.
- No real gamepad hardware was tested. The pad is simulated with a standard mapping and no id. The Auto style's
  Sony detection is by id string only.
