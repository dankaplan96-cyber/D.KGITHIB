# MENU-295: settings and menus, research and a proposal

<div dir="rtl">

## סיכום קצר (לאישור שלך)

**מה יש היום:** מסך ההגדרות מחולק ל־4 לשוניות עם **30 הגדרות**: 18 גלויות ועוד 12 תחת "מתקדם". יחד יש בהן 65 בחירות ו־6 מחוונים. בנוסף יש מסך "הגדרה מהירה" עם 7 שורות, ומסך מקשים עם 18 מקשים במקלדת ו־12 כפתורים בשלט.

**מה מבלבל היום:**
- "שליטה" מופיע פעמיים: גם כלשונית בהגדרות וגם כמסך המקשים, ואלה שני דברים שונים.
- "שליטה לפי ההתקן" מכבה את עצמה בשקט כשבוחרים תנועה או מצלמה.
- ההסבר של "גרפיקה אוטומטית" מציג שמות פנימיים כמו "Medium-lean" ו־"CPU-eco".
- מרחק המצלמה: בהגדרות יש לו 3 אפשרויות, ובהגדרה המהירה רק 2.
- 7 הגדרות של עכבר ושלט יושבות בהגדרות במקום במסך המקשים.

**ההצעה:**
1. **עמוד הגדרות אחד בלי לשוניות, עם 7 שורות:** שפה, גודל טקסט, רמת קושי, תנועה, מצלמה, גרפיקה, ועוצמת שמע אחת. מתחתן שני קישורים: "מקשים וכפתורים" ו־"עוד הגדרות".
2. **"עוד הגדרות" נפתח במקום עם 15 שורות בשלוש קבוצות:** דיאלוג וקול, נוחות, תמונה. שום דבר לא נמחק משם, הכול נשאר נגיש.
3. **הגדרות העכבר והשלט עוברות למסך המקשים**, כל אחת ללשונית של ההתקן שלה.
4. **"אוטומטי" בתנועה ובמצלמה**, כמו שכבר יש בגרפיקה. הוא מחליף את השורה "שליטה לפי ההתקן".
5. **גרפיקה:** אוטומטי, ועוד 4 רמות: נמוכה, בינונית, מאוזנת, גבוהה. "מאוזנת" היא מה שביקשת, בין בינונית לגבוהה. השמות הפנימיים של מצב אוטומטי לא יוצגו יותר.
6. **הגדרה מהירה עם 3 שאלות בלבד:** מצלמה, תנועה וגודל טקסט. השפה תהיה מתג קטן בפינה, ואנגלית נשארת ברירת המחדל. מקלדת או שלט יזוהו לבד. כך יוצאות השורות של ההתקן ושל המרחק (קרוב/רחוק) שאישרת, ולכן זו אחת השאלות אליך.
7. **מה שעלול לפגוע בנגישות** (למשל קצב הדיאלוג, רעידות מצלמה, סיוע בכיוון ושטח מת) **לא יימחק.** כל אלה עוברים ל"עוד הגדרות" או למסך המקשים, וסימנתי כל אחד מהם במסמך.

**במספרים:** היום יש 18 שורות גלויות, מפוזרות על 4 לשוניות. בהצעה יהיו 7 שורות בעמוד אחד. בכל המשחק יהיו 29 הגדרות במקום 30. רוב השינוי הוא סידור מחדש ולא מחיקה: שתי הגדרות יוצאות, "שליטה לפי ההתקן" וכיוון המפה הקטנה, ונכנסת עוצמה כללית אחת חדשה.

**תמונות:** לא צולמו הפעם. המחשב המשותף היה עמוס מדי (עומס 8 עד 12, והגבול 4) גם אחרי 45 דקות המתנה.

**ארבע החלטות שלך:** הן בסוף המסמך, בסעיף 6.

</div>

---

Task MENU-295, 2.12. A research note and proposal only: no game code changed. The user (2.12): "Do research on
settings and menus. I don't want too many choices; it's confusing and inefficient." Related requests on the same
days: a quality preset between Medium and High (2.12, being built as QUALITY-294), a short start-of-game setup with
a line per choice (P248, 30.11; built as SETUP-248), and the behaviour modes laid out like the pad's d-pad (P249,
30.11; a HUD change, not part of this proposal and not affected by it).

Pictures of today's screens: not taken this pass because the machine was too loaded (section 7).

## 1. Inventory of today's menus

Platforms actually supported: the browser (desktop Chrome/Edge/Firefox, the itch.io page, its English-only pilot
build `LBA_EN_ONLY`), the Windows desktop app (`desktop/`, opens fullscreen, F11 / Alt+Enter remembered), a gamepad
(Xbox / PlayStation names), and touch (on-screen stick and 9 buttons, `#touch`). Fullscreen is not a setting (the
browser's F11 or the app's own); there is no window-size or resolution setting (both automatic since SETTINGS-FEW).

Counts below were taken by a script over `index.html`, `src/game/setup248.js` and `src/engine/input.js` (not by eye).

### 1.1 Screens and menus

| Screen | Entries today | Notes |
|---|---|---|
| Loading | none (MEA logo, art, progress bar, step text) | |
| Title | Continue, Load Game, New Game, Settings, Controls, Quit Game (desktop app only) | Continue / Load hidden with no save |
| New game confirm | Back, Overwrite | |
| Quick Setup (SETUP-248) | 7 rows + Use Defaults, Start/Done | first New Game of a new profile, before the film; again from Settings |
| Pause | Resume, Journal, Save Game, Load Game, Settings, Controls, Save & Quit | + Benchmark ×3 only with `?dev` / `?bench` |
| Save Game | 6 slots | Load Game: Autosave + 6 slots, Delete per slot, "Expanded campaign: start at chapter 10" under a finished base save |
| Slot confirm | Back, Yes (overwrite / load / delete) | |
| Settings | 4 tabs, 30 settings (below), Quick Setup, Back | |
| Controls | 2 tabs: Keyboard + mouse (18 rebindable keys + 3 fixed rows), Gamepad (12 rebindable buttons, a drawing, a test strip); Reset to Defaults, Back | |
| Game Over | Retry | the only way on |
| Ending | Keep Exploring, To Title | |
| In play | Inventory + Journal (Shift / I), Holomap (H / M), behaviour menu (hold Ctrl), weapon wheel (hold), shop, dialogue, found item, chapter card, film skip (hold) | not settings; unchanged here |
| Dev only | F9 frame-time overlay; Benchmark results screen; many `?…=old` URL switches | **F9 is bound for everyone** (`main.js` keydown, no dev check): a player can open it. Recommend gating it like Benchmark |

### 1.2 Settings, row by row (storage `sunshard_settings_v1`)

Choices = the chips on the row; sliders give their step count. A date marks a user decision on that row.

| Page | Row (stored key) | Choices | Where | User decisions |
|---|---|---|---|---|
| Game | Language (`lang`) | English / עברית (2) | shown (hidden in the pilot) | Hebrew added 16.11; English default |
| Game | Difficulty (`difficulty`) | Gentle / Normal / Hard (3) | shown | |
| Game | Text Speed (`textSpeed`) | Slow / Normal / Fast / Instant (4) | shown | |
| Game | Dialogue Advances (`autoTalk`) | Automatically / On a Key (2) | shown | |
| Game | Text Size (`textSize`) | Normal / Large / Extra large (3) | shown | the user 16.11 "make sizes" |
| Game | Camera Shake (`shake`) | Full / Reduced / Off (3) | Advanced | |
| Controls | Movement (`controls`) | Classic (LBA2) / Modern (2) | shown | Classic default (settings v2) |
| Controls | Camera (`camera`) | Fixed (LBA2) / Follow / Free (3) | shown | Follow default |
| Controls | Controls by Device (`autoControls`) | Auto / Off (2) | shown | the user 31.10 (on by default) |
| Controls | Show control tips (`tips`) | On / Off (2) | shown | |
| Controls | Keys → Change | a link to the Controls screen | shown | |
| Controls | Camera Distance (`camDist`) | Near / Medium / Far (3) | Advanced | Far default 22.11; "Medium stays" 2.12 (the morning question was whether to drop Medium from Settings too, after the Quick Setup kept only Near/Far; read here as the camera distance) |
| Controls | Aim Assist (`aimAssist`) | Off / Low / Normal / High (4) | Advanced | |
| Controls | Focus Button (`lockMode`) | Toggle / Hold (2) | Advanced | |
| Controls | Mouse Camera Speed (`kbCamSens`) | slider 0.25–2 (36 steps) | Advanced | CONTROLS-157 |
| Controls | Mouse Invert (`kbInvert`) | Off / Up-Down / Left-Right / Both (4) | Advanced | |
| Controls | Stick Camera Speed (`padCamSens`) | slider (36 steps) | Advanced | |
| Controls | Stick Invert (`padInvert`) | 4 | Advanced | |
| Controls | Stick Dead Zone (`padDead`) | slider 0.05–0.4 (36 steps) | Advanced | |
| Controls | Vibration (`padRumble`) | Off / On (2) | Advanced | on by default, the user 30.11 |
| Controls | Button Names (`padGlyphs`) | Auto / A B X Y / ✕ ○ □ △ (3) | Advanced | |
| Display | Graphics (`quality`) | Auto / Low / Medium / High (4) | shown | Auto for everyone, the user 28.10; Balanced coming (2.12, QUALITY-294) |
| Display | Frame Rate (`fps`) | 30 / 60 / Unlimited (3) | shown | the steady 30 asked 18.11 (it had left Settings on 30.10 and came back) |
| Display | Look (`visual`) | LBA3 / Retro 1997 (2) | shown | |
| Display | HUD (`hud`) | Minimal (LBA2) / Always on (2) | shown | |
| Display | Weather and Light (`weather`) | On / Off (2) | shown | |
| Display | Minimap (`minimap`) | North up / Camera up (2) | Advanced | only matters with HUD Always on |
| Sound | Music (`music`) | slider 0–1 (21 steps) | shown | |
| Sound | Sound Effects (`sfx`) | slider (21 steps) | shown | |
| Sound | Voices (`voice`) | slider (21 steps) | shown | |
| Sound | Voice Style (`voiceMode`) | English / Twinsunian (2) | shown | two styles, the user 30.11 (DUB-ALL) |

There is no Accessibility page today: the accessibility rows (Text Size, Dialogue Advances, Camera Shake, Aim
Assist, Focus Button, dead zone, invert, vibration) are spread over Game and Controls → Advanced.

**Totals today:** 30 settings on 4 tabs; 18 shown before any Advanced fold, 12 under Advanced; 65 discrete choices
and 6 sliders (171 slider positions); plus the Keys link and the Quick Setup button. Stored but not shown: `res`,
`aa` (fixed since SETTINGS-FEW, 30.10: "too many settings, and that can cause problems"), the migration flags, and
the dev look switches `charSleeve` / `charLook` / `zoeHair` / `zoeHead` (URL or storage only).

### 1.3 Quick Setup today (SETUP-248)

7 rows: Language (2), Text Size (3), Device (Keyboard + mouse / Gamepad / Touch, a preview, not stored), Button Names
(3, gamepad only), Movement (2 cards with a line each), Camera (Follow / Fixed / Free cards; Free only with a pad or
touch), Camera Distance (Near / Far, with a drawing). Then Use Defaults and Start. The user's P248 list was: camera,
its distance, Classic/Modern, keyboard or pad, the menu key, text size and language, each with a line (30.11);
"before the film" approved 1.12; two distances there, Medium kept in Settings (ANSWERS-269, 1.12).

### 1.4 What is duplicated, unneeded, dev-only or confusingly named

Duplicates and overlaps
- **"Controls" means two things.** The Settings tab "Controls" holds movement and camera; the title/pause entry
  "Controls" is the keys screen, which the Settings tab also links to ("Keys → Change"). Two names for two places,
  and one name for both.
- **Controls by Device vs Movement and Camera.** Three rows for one idea. Picking Movement or Camera by hand silently
  switches Controls by Device off (`main.js` click handler); nothing on screen says so except that row's hint.
- **Camera Distance**: 3 choices in Settings, 2 in Quick Setup (deliberate, ANSWERS-269), plus a Q key in play that
  toggles a near view without touching the setting. Three different "distance" controls.
- **Device tuning in two places.** Mouse/stick speed, invert, dead zone, vibration and button names live in
  Settings → Controls → Advanced, while the keys and buttons for the same devices live on the Controls screen (whose
  pad tab even says "Stick speed, invert and dead zone: Settings, Controls, Advanced").
- **Minimap** orientation only does anything when HUD is Always on (its hint says so).
- **Text Speed and Dialogue Advances** both set dialogue pacing, on two rows.

Rarely needed (good defaults, keep reachable but out of sight)
- Mouse/Stick Invert (4 each), camera speeds, dead zone, button names (Auto already reads the pad), Look (Retro 1997
  is a fun mode), Weather and Light, Minimap, Focus Button, Aim Assist (Normal is fine for most).

Technical words shown to players
- The Graphics hint under Auto names internal profiles: "Auto (Medium-lean): chosen for this computer and power
  source in the first minute or so of play to hold 60 fps, then kept." `q_prof_*` also includes "CPU-eco",
  "Low, 65 % resolution".
- The Frame Rate hint can say "On this 144 Hz screen the game can't fill every refresh here, so it draws an even 48
  a second; it goes back to every refresh when there is room."
- "Unlimited" is not unlimited: it is the screen's refresh ("Draws as often as the screen allows").
- Dead copy: `fit_res` ("Try Resolution: Auto in Settings") points at a removed row; it can no longer fire
  (`res` is forced to Auto), but it should go.

Confusing names (copy for the clarity editor)
- "Look: LBA3 / Retro 1997" (a mode, not a quality level); "HUD: Minimal (LBA2) / Always on"; "Focus Button: Toggle /
  Hold"; "Voice Style: English" next to "Language: English"; "Weather and Light"; two different "Auto" chips with
  different meanings (Graphics, Controls by Device).

Dev / test items a player can reach
- F9 overlay (any build). Benchmark ×3 is correctly hidden without `?dev`. No other test row is visible.

What is already good and should stay
- One click handler and one store for Settings and Quick Setup; every row has a one-line hint; mouse, keys and pad
  all drive the same selection; Back returns to the entry that opened a child; sliders keep no DOM focus; the
  selected chip is marked by shape and lightness, not colour alone; pages scroll inside the frame at 540 px.

## 2. Research: how good games keep settings small

### 2.1 The original games

**LBA2 (1997)**, from the released source (`SOURCES/GAMEMENU.CPP` in
[2point21/lba2-classic](https://github.com/2point21/lba2-classic); I read the first ~100k characters, which hold
the menu tables; the tail is slideshow/logo code). The in-game options menu is **one short column of 7 entries**
after "previous menu":
1. Volume settings: a sub-menu of 5 sliders (samples, voices, music/jingles, CD, master; 4 without voices)
2. Reverse stereo on/off
3. **Detail level: one slider.** `SetDetailLevel()` maps it to the sea's polygons, shadows, rain and the horizon,
   so there is no separate shadow or rain toggle
4. Scenario cameras on/off
5. Keyboard configuration
6. Video full screen / reduced
7. Display texts (subtitles) on/off, only offered when voices are installed

**LBA1 (1994)**, from ScummVM's reimplementation
([engines/twine/menu/menu.cpp](https://github.com/scummvm/scummvm/blob/master/engines/twine/menu/menu.cpp)), so
treat it as a reconstruction: Options = Volume, Save management, Advanced. Advanced = Aggressive mode (Auto /
Manual), Polygon detail (3), Shadows (3), Scenery zoom (2). ScummVM's own additions are named `kCustom…` (high
resolution, wall collision, voice language) and are not original. I could not confirm the original LBA1 volume list
from this source.

Lessons: about seven entries; the picture is one control, not many; volumes go one level down; subtitles were a
single toggle. Settings-UI (25.10) already copied LBA2's look; it did not copy its size.

### 2.2 Guidelines worth following

[Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/full-list/) (the levels are theirs):
- Basic: "Ensure that all settings are saved/remembered."
- Basic: "Allow controls to be remapped / reconfigured"; "Include an option to adjust the sensitivity of controls."
- Basic: "Provide separate volume controls or mutes for effects, speech and background / music."
- Basic: "Allow players to progress through text prompts at their own pace."
- Basic: "Include toggle/slider for any haptics."
- Basic: "Offer a wide choice of difficulty levels."
- Basic: "Ensure no essential information is conveyed by a fixed colour alone."
- Basic: "Allow the game to be started without the need to navigate through multiple levels of menus."
- Intermediate: "Ensure subtitles/captions are or can be turned on before any sound is played" (here: the words are
  always on screen, so nothing to set).
- Advanced: "Allow the font size to be adjusted" (here: Text Size).

So the guidelines ask that some options **exist and are reachable**, not that they sit on the first screen. That is
what makes an "Advanced"/"More" fold safe, as long as nothing in it is removed.

[Xbox Accessibility Guideline 112](https://learn.microsoft.com/en-us/gaming/accessibility/xbox-accessibility-guidelines/112)
(UI navigation): prompt players to set accessibility options "as the first screen that appears when the game
launches", after which later launches only reflect them; Minecraft Dungeons is its example of a short first-launch
settings screen. It also asks for consistent navigation (same confirm/back everywhere, LB/RB for tabs), full
keyboard-only and controller-only navigation, and that "Text/UI scaling shouldn't result in having to scroll in two
directions". Our Quick Setup already meets the first-screen idea; the proposal keeps it and makes it shorter.

[Nielsen Norman Group, "Progressive Disclosure"](https://www.nngroup.com/articles/progressive-disclosure/): it
"defers advanced or rarely used features to a secondary screen"; "the very fact that something appears on the
initial display tells users that it's important"; "You must get the right split between initial and secondary
features" and "It must be obvious how users progress from the primary to the secondary disclosure levels." That is the case for a single "More settings" fold with a label saying what it holds.

[Game Developer, "Create better game settings options (handy checklist)"](https://www.gamedeveloper.com/design/create-better-game-settings-options-handy-checklist-)
(Giguere, 2018): one overall quality option with "at least 4 tiers"; "being able to see the results immediately
when toggling can save a lot of hassle"; the pause menu should include settings; settings before starting a game.

### 2.3 Presets and automatic choices

- Presets for a whole group, not many toggles: The Last of Us Part II offers three accessibility presets (vision,
  hearing, motor) that each "configure all the recommended settings" for that need, and players "can always go
  through and tweak individual options, even after selecting a preset"
  ([Naughty Dog](https://www.naughtydog.com/blog/THE_LAST_OF_US_PART_II_ACCESSIBILITY_FEATURES_DETAILED)).
- Auto-detect once, keep a hand pick: World of Tanks detects graphics on first launch or when the player presses
  "Recommended" ([Wargaming support](https://wargaming.net/support/en/products/wot/article/16379/)). Our Auto already
  does the same (detected in the first minute of play, kept; a hand pick turns it off, `qPicked`); a "Recommended"
  chip is not needed because the Auto chip is that button.
- Naming a level between two others: "Balanced" is the familiar word for "between image quality and speed" from
  NVIDIA DLSS's Quality / Balanced / Performance modes
  ([Engadget](https://engadget.com/2281734/what-is-nvidia-dlss-how-works/)), so players will read it correctly.

### 2.4 Adventure and indie examples

- Tunic keeps its help to a few clear switches: No Fail mode (no damage) and reduced stamina limits, adjustable at
  any time; lock-on as toggle or hold; vibration optional; no screen shake; gamepad buttons not remappable
  ([Family Gaming Database](https://www.familygamingdatabase.com/accessibility/Tunic)).
- Celeste puts all its rule changes on one separate Assist Mode screen (game speed, infinite stamina, air dashes,
  invincibility) instead of mixing them into Settings
  ([Game Accessibility Guidelines example](https://gameaccessibilityguidelines.com/celeste-assist-mode)).
- Pattern across both: the everyday screen stays short; rarely used but important help lives on one clearly named
  second screen, never removed.

(PCGamingWiki pages for these games refused automated access, so I did not use them. I found no browser game with a
documented settings list worth citing; the browser-specific lessons here come from our own platform: no window or
resolution settings, fullscreen left to the browser or the app, Auto quality instead of technical rows.)

## 3. The proposal

### 3.1 The menu tree

```
Title ─ Continue · Load Game · New Game · Settings · Controls · (Quit Game)          unchanged
Pause ─ Resume · Journal · Save Game · Load Game · Settings · Controls · Save & Quit  unchanged

Settings (one page, no tabs)
├─ Language            English | עברית                       (hidden in the pilot)
├─ Text Size           Normal | Large | Extra large
├─ Difficulty          Gentle | Normal | Hard
├─ Movement            Auto | Classic | Modern               NEW: Auto chip
├─ Camera              Auto | Follow | Fixed | Free          NEW: Auto chip
├─ Graphics            Auto | Low | Medium | Balanced | High  Balanced from QUALITY-294
├─ Volume              one slider                             NEW: master volume
├─ Keys and buttons ›  (opens Controls)
├─ More settings ▾     (opens in place)
│   ├─ Dialogue and sound
│   │   ├─ Dialogue Advances   Automatically | On a Key       ⚑
│   │   ├─ Text Speed          Slow | Normal | Fast | Instant
│   │   ├─ Voices              English | Twinsunian
│   │   ├─ Music · Sound Effects · Voice volume (3 sliders)   ⚑
│   ├─ Comfort
│   │   ├─ Camera Shake        Full | Reduced | Off           ⚑
│   │   ├─ Camera Distance     Near | Medium | Far
│   │   ├─ Aim Assist          Off | Low | Normal | High      ⚑
│   │   ├─ Lock-on             Press to toggle | Hold         ⚑
│   │   └─ Control Tips        On | Off
│   └─ Picture
│       ├─ Frame Rate          30 | 60 | Max
│       ├─ Status Bars (HUD)   When they change | Always
│       ├─ Weather and Light   On | Off
│       └─ Retro 1997 Look     Off | On
├─ Quick Setup   (button beside Back, as now)
└─ Back

Controls (Keys and buttons): two tabs, as now, each now holding its device's tuning
├─ Keyboard + mouse: 18 keys (rebindable) · Mouse Camera Speed · Mouse Invert          ⚑
└─ Gamepad:          12 buttons (rebindable) · Stick Camera Speed · Stick Invert ·
                     Dead Zone · Vibration · Button Names                              ⚑
```

⚑ = moving it could hurt someone who needs it (section 3.5).

Wording in the tree (Voices, Lock-on, Status Bars, Max, Retro 1997 Look) is a suggestion for the clarity editor,
not final copy.

### 3.2 What stays on the first screen, and why these seven

| Row | Why it is on the first screen |
|---|---|
| Language | a Hebrew player must find it without reading English |
| Text Size | the most common reading need; also in Quick Setup |
| Difficulty | the main "this is too hard" fix (a basic guideline) |
| Movement | the biggest feel difference (Classic tank vs Modern) |
| Camera | the user's own priority (P248) |
| Graphics | the speed fix; one row as LBA2 had one detail slider |
| Volume | the one sound change most people make |

### 3.3 What moves, what goes, what becomes automatic

Moves (still there, one level down or on the Controls screen):

| Row | To | Reason |
|---|---|---|
| Dialogue Advances, Text Speed, Voice Style | More → Dialogue and sound | good defaults; changed once |
| Music, Sound Effects, Voices | More → Dialogue and sound | the master Volume covers the usual case; separate levels stay (basic guideline) |
| Camera Shake, Camera Distance, Aim Assist, Focus Button, Control Tips | More → Comfort | set once, by those who need them |
| Frame Rate, HUD, Weather and Light, Look | More → Picture | Frame Rate is the user's steady-30 option (18.11): kept, one level down |
| Mouse speed and invert | Controls → Keyboard + mouse | next to the keys they belong with |
| Stick speed, invert, dead zone, Vibration, Button Names | Controls → Gamepad | next to the buttons; ends "Settings, Controls, Advanced" |

Removed:

| Row | Instead | Risk |
|---|---|---|
| Controls by Device | the Auto chip on Movement and on Camera (Auto = keyboard: Classic + Follow; pad: Modern + Free, today's rule). Picking another chip is visibly a hand pick, with no hidden switch | small, and it re-presents the user's 31.10 decision (on by default stays). Today one switch covers both rows and a hand pick on either turns it off for both; with two chips each row follows the device on its own. Mixed case: Movement Auto + Camera Follow on a pad gives Modern movement with the Follow camera. Stored settings map as: `autoControls` on → both chips Auto; off → both show the stored Movement and Camera. Needs a test of the device switch with each mix |
| Minimap orientation | always north up, like the Holomap | small: some players prefer camera-up maps; keep it under Picture if the user wants |
| The "Controls" tab name | gone with the tabs; the keys screen keeps the name "Controls" | none |
| `fit_res` copy | deleted | none (cannot fire) |

New automatic behaviour (each is small code, for a later task):
- (Not proposed without asking: pre-selecting the language from the browser. English as the default is the user's
  decision of 16.11; a Hebrew browser could be offered עברית only if the user wants that.)
- **Camera Shake** starts at Reduced when the system asks for reduced motion (`prefers-reduced-motion`); a hand pick
  wins.
- **Graphics Auto names only public levels.** The line under Graphics says "Auto: Medium on this computer" (the
  nearest of Low / Medium / Balanced / High), never "Medium-lean", "CPU-eco" or "65 % resolution". Details stay in
  the benchmark report.
- **Frame Rate hint** in one short sentence; the refresh arithmetic goes to the benchmark report.

Already automatic, kept: Graphics Auto (28.10), the battery profile, Button Names Auto, the device shown in Quick
Setup, resolution and edge smoothing (30.10).

### 3.4 Graphics presets: show four, plus Auto

**Recommendation: Auto · Low · Medium · Balanced · High** (Auto first and the default).

- The user asked for a level between Medium and High (2.12). Auto's cost model puts Medium at about 0.56 of
  High's GPU time (`autoquality.js` PROFILES), the largest step on its ladder (the next steps are 0.10–0.14), so a
  level between them is a real choice, not a label.
- Medium stays: it is the level most measured on the user's laptops (GTX 1050, UHD 630 notes in CLOUD_ORDERS), and
  removing a level someone picked by hand would move their setting.
- Low stays: weak integrated GPUs need it, and it is the way out when Auto guesses wrong.
- Four tiers plus Auto is the common shape (the Game Developer checklist asks for at least four). Five chips on one
  row is not yet checked: it needs a look at 960×540 and 640×360, in Hebrew, and at Extra large text (today's row
  holds four).
- "Balanced" reads correctly to players: DLSS uses it for "a middle ground between image quality and a higher frame
  rate" (Engadget, above). Its hint should still say what it is here: "Most of High's look, lighter on the graphics
  card."
- The in-between profiles Auto uses (Medium-lean, CPU-eco, Low 75 %/65 %) stay Auto's own and are never shown by name.

Contract assumed from QUALITY-294, whose branch I could not see from here (`git ls-remote` showed no branch with
294 / quality / balanced in its name): a preset id `balanced`, ordered low < medium < balanced < high, a chip in the
same `.seg[data-setting="quality"]`, and a hand pick of it stored as for the others (`qPicked`). If 294 shows only
three, this proposal works unchanged with one chip fewer.

### 3.5 Removals that could hurt someone, and how they stay reachable

| Setting | Who needs it | How it stays reachable |
|---|---|---|
| Dialogue Advances (default Automatically) | slow readers, dyslexia, second-language players: lines move on before they finish (basic guideline: own pace) | **The riskiest move**, because the default is the hard case. First group in More; the More fold's label names it; Quick Setup question 3's line says "Dialogue moves on by itself; change it in Settings, More" |
| Text Size | low vision | stays on the first screen and in Quick Setup |
| Camera Shake | motion sickness | More → Comfort; Reduced automatically with the system's reduced-motion setting |
| Aim Assist, Lock-on hold/toggle | limited dexterity | More → Comfort |
| Gentle difficulty | anyone stuck | stays on the first screen |
| Separate volumes | hard of hearing (voices louder than music) | More → Dialogue and sound (basic guideline: separate controls) |
| Mouse / stick speed, invert | motor and orientation needs | Controls screen, next to the keys |
| Dead zone | worn sticks, tremor | Controls → Gamepad |
| Vibration | sensory sensitivity (basic guideline: haptics toggle) | Controls → Gamepad |
| Remapping | one-handed play, non-standard keyboards | unchanged (Controls) |

Nothing on this list is deleted; each is at most one press further away than today.

### 3.6 Quick Setup: three questions

```
1. Camera     Follow | Fixed (LBA2) | Free        a drawing + one line each
2. Movement   Classic | Modern                    one line each + the keys that move him now
3. Text size  Normal | Large | Extra large        the sample is this screen's own text
   (Language: a small English | עברית switch in the corner; English by default, as decided 16.11)
```

Automatic instead of asked: the device (detected from the last input, as today; the keys shown follow it), Button
Names (Auto), Camera Distance (Far, the user's default from 22.11; Near/Medium/Far in More, Q in play). Use
Defaults and Start stay, and Start is selected on opening, as now.

This shortens what the user listed in P248 (30.11: distance, device, language as rows) and drops the Near/Far
distance row the user settled on 1.12 (ANSWERS-269), so it is question 3 in section 6.

### 3.7 Behaviour on every screen (unchanged rules, kept)

Up/Down move between rows, Left/Right change the selected row, Enter / A picks the next value, Esc / B back,
LB/RB no longer needed on Settings (no tabs) but kept on Controls' two tabs. Back returns to the entry that opened
the child. Changes apply at once and are stored at once (no Apply button): Graphics and Camera can be seen behind
the pause menu. The fold remembers being open for the session only.

## 4. ASCII mocks

### 4.1 Settings, first screen

```
                              SETTINGS
  ┌──────────────────────────────────────────────────────────────┐
  │ Language      [ English ] [ עברית ]                         │
  │ Text Size     [ Normal ] [ Large ] [ Extra large ]           │
  │ Difficulty    [ Gentle ] [ Normal ] [ Hard ]                 │
  │ Movement      [ Auto ] [ Classic ] [ Modern ]                │
  │ Camera        [ Auto ] [ Follow ] [ Fixed ] [ Free ]         │
  │▓Graphics      [ Auto ] [ Low ] [ Medium ] [ Balanced ] [ High ]▓│
  │ Volume        ■■■■■■■■■■■■■■□□□□□□  70%                      │
  │ Keys and buttons                                       ›     │
  │ More settings                                          ▾     │
  └──────────────────────────────────────────────────────────────┘
   Auto: Medium on this computer. Lower runs faster.
                     [ Quick Setup ]   [ Back ]
```

### 4.2 Settings, More settings open (scrolls inside the frame)

```
                              SETTINGS
  ┌──────────────────────────────────────────────────────────────┐
  │▓More settings                                          ▴    ▓│
  │  DIALOGUE AND SOUND                                          │
  │ Dialogue Advances  [ Automatically ] [ On a Key ]            │
  │ Text Speed         [ Slow ] [ Normal ] [ Fast ] [ Instant ]  │
  │ Voices             [ English ] [ Twinsunian ]                │
  │ Music              ■■■■■■■■■■■□□□□□□□□□  55%                  │
  │ Sound Effects      ■■■■■■■■■■■■■■■■□□□□  80%                  │
  │ Voice volume       ■■■■■■■■■■■■■■■■□□□□  80%                  │
  │  COMFORT                                                     │
  │ Camera Shake       [ Full ] [ Reduced ] [ Off ]              │
  │ ...                                                          │
  └──────────────────────────────────────────────────────────────┘
   More: dialogue, sound levels, camera shake, aim assist, picture.
                     [ Quick Setup ]   [ Back ]
```

### 4.3 Controls, Gamepad tab

```
                              CONTROLS
            [ Keyboard + mouse ]  [▓Gamepad▓]
  ┌─────────────── pad drawing ───────────────┐ ┌──────────────────────────┐
  │   LT holomap          RT weapon wheel     │ │ A   Action / talk        │
  │   LB next weapon      RB focus            │ │ B   Dodge                │
  │   (D-pad: the four behaviours)            │ │ X   Attack       ...     │
  └───────────────────────────────────────────┘ └──────────────────────────┘
  ┌──────────────────────────────────────────────────────────────┐
  │ Stick Camera Speed  ■■■■■■■■■■□□□□□□□□□□  100%                │
  │ Stick Invert        [ Off ] [ Up/Down ] [ Left/Right ] [ Both ]│
  │ Dead Zone           ■■■■□□□□□□□□□□□□□□□□  18%                 │
  │ Vibration           [ Off ] [ On ]                           │
  │ Button Names        [ Auto ] [ A B X Y ] [ ✕ ○ □ △ ]         │
  └──────────────────────────────────────────────────────────────┘
                  [ Reset to Defaults ]   [ Back ]
```

The Keyboard + mouse tab is the same: the 18 keys in two columns, then Mouse Camera Speed and Mouse Invert.

### 4.4 Quick Setup (first New Game)

```
                              QUICK SETUP                      [ English | עברית ]
        Choose how you want to play. You can change all of this later in Settings.
  ┌──────────────────────────────────────────────────────────────┐
  │ Camera    ┌ Follow ──────┐ ┌ Fixed (LBA2) ┐ ┌ Free ────────┐  ┌─────┐ │
  │           │ Stays behind │ │ Set views for│ │ You turn it  │  │ cam │ │
  │           │ Twinsen.     │ │ each place.  │ │ with RS.     │  │ draw│ │
  │           └──────────────┘ └──────────────┘ └──────────────┘  └─────┘ │
  │ Movement  ┌ Classic ─────────────┐ ┌ Modern ──────────────┐           │
  │           │ Up walks where he    │ │ He walks the way you │           │
  │           │ faces; left/right    │ │ push.                │           │
  │           └──────────────────────┘ └──────────────────────┘           │
  │           Move: ↑ ← ↓ →                                               │
  │ Text size [ Normal ] [ Large ] [ Extra large ]                        │
  │           Dialogue moves on by itself; change it in Settings, More.   │
  └──────────────────────────────────────────────────────────────┘
                   [ Use Defaults ]   [▓Start▓]
```

### 4.5 Title and pause

Unchanged (already 5–7 entries, close to LBA2's own size).

## 5. Counts: today and proposed

| Measure | Today | Proposed |
|---|---|---|
| Tabs in Settings | 4 | 0 (one page) |
| Rows on the first Settings screen | 18 across 4 tabs (5 on the first tab) | **7** (+ 2 links) |
| Rows in Settings in total | 30 | 22 (7 + 15 in More) |
| Device-tuning rows on the Controls screen | 0 | 7 (moved from Settings) |
| Settings reachable in total | 30 | **29** (2 removed, 1 new: master Volume) |
| Discrete choices | 65 | 64 (−4 with the two removed rows; +3: two Auto chips, Balanced) |
| Sliders | 6 | 7 (+ master Volume) |
| Quick Setup rows | 7 | 3 (+ the language switch) |
| Rebindable keys / pad buttons | 18 / 12 | 18 / 12 |

Plainly: the proposal is mostly **relocation**. What the player meets first drops from 18 rows on four tabs to
seven on one page, and the device rows join the keys they belong with. Only two rows actually go, and one is
added.

## 6. Decisions for the user (four)

1. **Graphics presets.**
   (a) Auto + Low · Medium · Balanced · High (recommended);
   (b) Auto + Low · Medium · High, with Balanced used by Auto only (no new chip);
   (c) Auto + Low · Balanced · High (Medium leaves the menu; Auto still uses it). Caveat: on 2.12 the user answered
   "Medium stays" to "remove Medium from Settings too?". I read that as the camera distance (the Quick Setup had just
   dropped it), but it is not confirmed; if it meant the graphics preset, (c) is already answered no.
2. **Settings layout.**
   (a) one page of 7 rows + a "More settings" fold (recommended);
   (b) keep the 4 tabs, each cut to 2–3 rows, with device tuning moved to Controls;
   (c) one page of 7 rows and no fold: everything else fixed at its default (not recommended: it removes the
   accessibility rows in 3.5).
3. **Quick Setup.**
   (a) 3 questions: Camera, Movement, Text size; language as a corner switch; device and distance automatic
   (recommended);
   (b) keep today's 7 rows;
   (c) 3 questions: Camera, Movement, Difficulty (text size and language as corner switches).
   (a) and (c) drop the device and distance rows from P248 (30.11) and the Near/Far choice settled on 1.12.
4. **Sound on the first screen.**
   (a) one new Volume slider; Music / Effects / Voices in More (recommended);
   (b) the three sliders on the first screen (no new code; 9 rows there);
   (c) no sound row on the first screen; the three in More.

## 7. Pictures of today's menus

**Not taken this pass.** The brief allowed a headless run only while the shared 4-core machine's 1-minute load was
under 4. It was 12.7 at the start (10:30) and still 7.8 after a 45-minute wait (11:28; checked every 2 minutes), with
other agents' browsers running, so the pictures were skipped rather than adding a fifth browser.

A ready one-pass script (not committed: a scratch tool) opens a fresh profile at 960×540 with `?nocine` and
`SERVE=1`, and takes: the title, each Settings tab, Controls with Advanced open (top and bottom), Quick Setup from its
Settings button, and the Controls screen's two tabs, into `captures/menu-295/`. Caveats for when it runs: under
automation `autoTalk` defaults to "On a Key" (a test rule in `main.js`), so the Game page will show that instead of
the real default Automatically; the Graphics line under Auto will describe the software renderer, not a real GPU.
Older pictures of the Settings screen's look exist from SETTINGS-UI (`docs/lba3-production/reviews/SETTINGS-UI/`),
but they show the 25.10 row set, before about ten rows were added (Language, Dialogue Advances, Text Size, Controls
by Device, tips, Frame Rate's return, Weather, the device tuning, Voice Style); they are not today's screen.
