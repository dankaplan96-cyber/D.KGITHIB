// Unified keyboard / gamepad / touch input with edge detection.
import { NO_BEHMENU } from '../game/screens2612.js';   // (SCREENS-2612: no behaviour menu; ?behmenu=old)
import { PAD_DEAD } from './padcam2312.js';

const KEYMAP = {
  up: ['KeyW', 'ArrowUp'],
  down: ['KeyS', 'ArrowDown'],
  left: ['KeyA', 'ArrowLeft'],
  right: ['KeyD', 'ArrowRight'],
  action: ['Space'],
  interact: ['KeyE'],
  recenter: ['Enter', 'NumpadEnter'],
  view: ['KeyQ'],
  ball: ['KeyF'],
  b1: ['Digit1', 'F1'], b2: ['Digit2', 'F2'], b3: ['Digit3', 'F3'], b4: ['Digit4', 'F4'],
  cycle: ['Tab'],
  wheel: ['ControlLeft', 'ControlRight'],
  map: ['KeyM'],
  inventory: ['KeyI', 'KeyJ'],
  pause: ['Escape', 'KeyP'],
  camL: ['KeyZ'], camR: ['KeyC'],
  // (no in-game key for the Retro 1997 look: V sat beside C and X and flipped it mid-dialogue; Settings only)
  // combat (the mouse adds: left button attack, right button focus, wheel switches target)
  attack: ['KeyK'],
  dodge: ['ShiftLeft', 'ShiftRight'],
  focus: ['KeyL'],
  swap: ['KeyR'],
  weapons: ['KeyX'],
  tswitch: ['KeyT'],
  // (HUD-2412, game/quickbar2412.js: the six places for spells and items)
  q1: ['Digit5'], q2: ['Digit6'], q3: ['Digit7'], q4: ['Digit8'], q5: ['Digit9'], q6: ['Digit0'],
};

// Rebinding: an action's first key can be replaced (the arrows / F-keys alternatives stay)
const MODERN_KEYS = JSON.parse(JSON.stringify(KEYMAP));
// Classic: LBA2's own keyboard (the PC original) — the arrows walk and turn, Space is the behaviour's action, W
// talks and searches, Alt throws the magic ball, X dodges, Ctrl holds the behaviour menu, F1–F4 pick one, Shift
// opens the inventory, H the holomap, Enter recentres the camera, Esc the menu. (Our extras keep a key each.)
const CLASSIC_KEYS = { ...JSON.parse(JSON.stringify(KEYMAP)),
  up: ['ArrowUp'], down: ['ArrowDown'], left: ['ArrowLeft'], right: ['ArrowRight'],
  action: ['Space'], interact: ['KeyW', 'KeyE'], ball: ['AltLeft', 'AltRight', 'KeyF'], dodge: ['KeyX'],
  inventory: ['ShiftLeft', 'ShiftRight', 'KeyI'], map: ['KeyH', 'KeyM'], weapons: ['KeyG'],
  camL: ['KeyA'], camR: ['KeyD'], b1: ['F1', 'Digit1'], b2: ['F2', 'Digit2'], b3: ['F3', 'Digit3'], b4: ['F4', 'Digit4'],
};
let DEFAULT_KEYS = MODERN_KEYS;
export function setKeyScheme(scheme) { DEFAULT_KEYS = scheme === 'classic' ? CLASSIC_KEYS : MODERN_KEYS; }
// a right-button hold must stay still this long (ms) before it counts as focus (a drag before it turns the camera)
const FOCUS_HOLD = 180;
export const REBINDABLE = ['up', 'down', 'left', 'right', 'action', 'interact', 'attack', 'ball', 'dodge', 'focus', 'tswitch', 'swap', 'weapons', 'view', 'recenter', 'map', 'inventory', 'pause'];
export function keyFor(action) { return KEYMAP[action]?.[0]; }
// MENU-BTN: every key an action is bound to now (the menu button names the pause key that is not Esc: on itch.io in
// fullscreen the browser takes Esc)
export function keysFor(action) { return KEYMAP[action] ? [...KEYMAP[action]] : []; }
export function applyBindings(over = {}) {
  for (const a of Object.keys(DEFAULT_KEYS)) KEYMAP[a] = [...DEFAULT_KEYS[a]];
  for (const [a, code] of Object.entries(over)) {
    if (!KEYMAP[a] || !code) continue;
    // a key does one thing: take it away from any other action first
    for (const b of Object.keys(KEYMAP)) if (b !== a) KEYMAP[b] = KEYMAP[b].filter((c) => c !== code);
    KEYMAP[a] = [code, ...KEYMAP[a].slice(1).filter((c) => c !== code)];
  }
}
export function keyLabel(code) {
  if (!code) return '—';
  const named = { Space: 'Space', ArrowUp: '↑', ArrowDown: '↓', ArrowLeft: '←', ArrowRight: '→', Enter: 'Enter', NumpadEnter: 'Enter', Escape: 'Esc', Tab: 'Tab', ControlLeft: 'Ctrl', ControlRight: 'Ctrl', ShiftLeft: 'Shift', ShiftRight: 'Shift', Mouse0: 'Left Click', Mouse2: 'Right Click', AltLeft: 'Alt', AltRight: 'Alt' };
  return named[code] ?? code.replace(/^Key/, '').replace(/^Digit/, '').replace(/^Numpad/, 'Num ');
}

// Standard gamepad mapping (Xbox names; a PS5 pad: Cross/Circle/Square/Triangle, L1/R1/L2/R2, Create, Options).
// Sticks: move and camera. D-pad in play: Twinsen's four behaviours, as F1–F4 (the user, 31.10): ↑ Normal ·
// → Athletic · ↓ Aggressive · ← Discreet; in menus it moves the selection. A: behaviour action (talks when something
// is in reach) · B: dodge · X: attack (hold: charge / heavy) · Y: magic ball (again: recall) · LB: quick weapon swap ·
// RB: focus · LT: a tap, the holomap; held, the behaviour menu (in the holomap: zoom out) · RT: weapon selector ·
// View: inventory · Menu: pause · L3: camera distance · R3: switch target (recenter when nothing is focused)
// PAD-1412 (the owner, 14.12, an Xbox pad, mostly in Athletic: "A is jump but also interaction, and there are places I
// want to jump but there is only interaction. Y throws the ball but X also throws the ball. B should be interaction
// and A jump, separately"; then his choices): A is the behaviour action only (Athletic: jump, Aggressive: the strike,
// Discreet: hide; it never talks, opens or searches) · B interacts (talk, open, search, use: the keyboard's E) · RB
// dodges · R3 locks on (toggle or hold, Settings' lockMode) and switches target, a press with nothing to lock recentres
// the camera (main.js padLock) · X attacks with the weapon in hand, with the ball in hand the fists (combat.js) · Y
// is always the ball. Menus keep the physical A (OK) and B (back); LB / RB still turn their tabs (p_lb / p_rb, the
// physical bumpers). `?pad1412=old`: the layout above it, exactly.
// BACKDOOR-2312 (registry row 466): Classic, Back held through a door did not stop: he is set down facing away from it, so he
// backed straight into it again, up to four scene changes in five seconds. Back still held after a scene change now does
// nothing until it is let go or another movement key is pressed (Input.moveN counts the presses; main.js updateTransition
// notes the one held, actors.js Classic's walk leaves it out). ?backdoor=old: as before
export const BACKDOOR = typeof location === 'undefined' || !/[?&]backdoor=old\b/.test(location.search);
export const PAD1412 = typeof location === 'undefined' || !/[?&]pad1412=old\b/.test(location.search);
const PADMAP = { p_ok: [0], p_back: [1], p_menu: [9], action: [0], dodge: [1], attack: [2], ball: [3], swap: [4], focus: [5], padmap: [6], weapons: [7], inventory: [8], pause: [9], view: [10], r3: [11], up: [12], down: [13], left: [14], right: [15], b1: [12], b2: [15], b3: [13], b4: [14] };
export const PAD_LABELS = { action: 'A', dodge: 'B', attack: 'X', ball: 'Y', swap: 'LB', focus: 'RB', wheel: 'LT', weapons: 'RT', map: 'LT', inventory: 'View', pause: 'Menu', view: 'L3', tswitch: 'R3', interact: 'A', b1: 'D-pad ↑', b2: 'D-pad →', b3: 'D-pad ↓', b4: 'D-pad ←' };
if (PAD1412) {
  delete PADMAP.focus; Object.assign(PADMAP, { interact: [1], dodge: [5], p_lb: [4], p_rb: [5] });
  Object.assign(PAD_LABELS, { interact: 'B', dodge: 'RB', focus: 'R3' });
}
// CONTROLS-157: every action a hint can name has a pad control (the keyboard's key never stands in for one on a pad):
// the movement keys are the left stick's directions, Z / C the right stick's, Enter (recentre) R3, Tab (next behaviour)
// the d-pad. A control's name in the two button styles (generic face positions: bottom / right / left / top); the
// sticks' and the d-pad's names are the same in both. The glyphs drawn for them: src/game/padglyph.js.
export const PAD_CTRL = { action: 'a', interact: 'a', dodge: 'b', attack: 'x', ball: 'y', swap: 'lb', focus: 'rb', wheel: 'lt', map: 'lt', weapons: 'rt', inventory: 'view', pause: 'menu', view: 'l3', tswitch: 'r3', recenter: 'r3', recenterPad: 'r3', b1: 'du', b2: 'dr', b3: 'dd', b4: 'dl', cycle: 'dpad', up: 'lsu', down: 'lsd', left: 'lsl', right: 'lsr', camL: 'rsl', camR: 'rsr', move: 'ls', cam: 'rs', m_ok: 'a', m_back: 'b' };
for (let i = 1; i < 7; i++) PAD_CTRL['q' + i] = 'q' + i;
if (PAD1412) Object.assign(PAD_CTRL, { interact: 'b', dodge: 'rb', focus: 'r3' });
const PAD_NAMES = {   // (q1 … q6: HUD-2412's places, the wheel's button held and one more)
  xbox: { a: 'A', b: 'B', x: 'X', y: 'Y', lb: 'LB', rb: 'RB', lt: 'LT', rt: 'RT', view: 'View', menu: 'Menu', l3: 'L3', r3: 'R3', q1: 'RT + ↑', q2: 'RT + →', q3: 'RT + ↓', q4: 'RT + ←', q5: 'RT + X', q6: 'RT + Y' },
  ps: { a: '✕', b: '○', x: '□', y: '△', lb: 'L1', rb: 'R1', lt: 'L2', rt: 'R2', view: 'Create', menu: 'Options', l3: 'L3', r3: 'R3', q1: 'R2 + ↑', q2: 'R2 + →', q3: 'R2 + ↓', q4: 'R2 + ←', q5: 'R2 + □', q6: 'R2 + △' },
};
const PAD_SHARED = { du: 'D-pad ↑', dr: 'D-pad →', dd: 'D-pad ↓', dl: 'D-pad ←', dpad: 'D-pad', ls: 'L stick', rs: 'R stick', lsu: 'L ↑', lsd: 'L ↓', lsl: 'L ←', lsr: 'L →', rsl: 'R ←', rsr: 'R →' };
// a control's name in a button style ('xbox' letters, 'ps' shapes)
export function padName(ctrl, style = 'xbox') { return PAD_NAMES[style === 'ps' ? 'ps' : 'xbox'][ctrl] ?? PAD_SHARED[ctrl] ?? ''; }
// the button style a pad's own name suggests (Sony's vendor id or its pads' names: shapes; anything else, or no name, letters)
// (PAD-1412: an Xbox pad over Bluetooth names itself "Xbox Wireless Controller (… Vendor: 045e …)", and "wireless
//  controller" — the DualShock 4's own name — gave it the PlayStation shapes: Microsoft's vendor id or "Xbox" first)
const XBOX_ID = /045e|xbox|xinput/i;
export function padStyleOf(pad) { const id = pad?.id || ''; if (PAD1412 && XBOX_ID.test(id)) return 'xbox'; return /054c|playstation|dualsense|dualshock|wireless controller/i.test(id) ? 'ps' : 'xbox'; }
// how far a stick must move to make the pad the device in use, whatever dead zone is chosen (the old dead zone's 0.18:
// a small dead zone and a drifting stick must not flip the hints and the controls scheme back and forth)
const DEVICE_STICK = 0.18;
const DIRS = ['up', 'down', 'left', 'right'];
// UI-PASS: the menus' own keys, never rebound: the arrows move, Enter confirms, Esc goes back, whatever the bindings
// (Classic's Up rebound to another key keeps the arrow working in menus; Pause rebound away from Esc keeps Esc as Back)
// ORDER-90: the pad's buttons can be rebound (Settings → Controls → Gamepad). The sticks and the d-pad stay fixed; the
// twelve buttons (the standard mapping's 0..11) can each take one action, and giving an action a button another action
// had swaps the two (a button does one thing; no action is left without one). Menus keep the physical A (OK) and B
// (back), whatever is bound, so a rebinding never locks anyone out of a menu; the Gamepad tab is left by the physical
// Menu (p_menu), whatever Pause is bound to (the user, 30.11). Defaults: exactly the old layout.
export const PAD_BTN = ['a', 'b', 'x', 'y', 'lb', 'rb', 'lt', 'rt', 'view', 'menu', 'l3', 'r3'];   // (index: the button's number)
// (PAD-1412: twelve buttons, so Interact's row takes Focus's: lock-on lives on R3's row, 'r3', with the switch; the
//  list in the order of the buttons. An old saved choice for 'focus' is R3's row's now: padRecord)
const PAD_REB_OLD = ['action', 'dodge', 'attack', 'ball', 'swap', 'focus', 'map', 'weapons', 'inventory', 'pause', 'view', 'r3'];
const PAD_REB_NEW = ['action', 'interact', 'attack', 'ball', 'swap', 'dodge', 'map', 'weapons', 'inventory', 'pause', 'view', 'r3'];
export const PAD_REBINDABLE = PAD1412 ? PAD_REB_NEW : PAD_REB_OLD;
// (the names a saved choice may carry, in either layout: a save keeps them all, each layout reads its own; Settings)
export const PAD_KNOWN = [...new Set([...PAD_REB_OLD, ...PAD_REB_NEW])];
const PAD_DEFAULT = PAD1412 ? { action: 0, interact: 1, attack: 2, ball: 3, swap: 4, dodge: 5, map: 6, weapons: 7, inventory: 8, pause: 9, view: 10, r3: 11 }
  : { action: 0, dodge: 1, attack: 2, ball: 3, swap: 4, focus: 5, map: 6, weapons: 7, inventory: 8, pause: 9, view: 10, r3: 11 };
let PADB = { ...PAD_DEFAULT };
export const padButtonOf = (a) => PADB[a];
export const padDefaultOf = (a) => PAD_DEFAULT[a];
// PAD-1412: a saved record of choices as this layout reads it, in order ([[action, button], …]). Old layout: as saved.
// New: a record that has 'focus' was made in the old layout, where Focus (lock-on) and R3's row (the switch) were two
// rows: lock-on is R3's row now, so 'focus' becomes 'r3' and the old switch's own choice gives way to it; the other
// choices are applied over the new defaults as before (a button taken swaps), so a player's choice is kept wherever it
// differs from the new layout.
export function padRecord(over = {}) {
  const e = Object.entries(over || {});
  if (!PAD1412 || !e.some(([a]) => a === 'focus')) return e;
  return e.filter(([a]) => a !== 'r3').map(([a, i]) => [a === 'focus' ? 'r3' : a, i]);
}
// over: { action: button number } (the player's choices, in order); returns the swaps made [[a, b], …]
export function applyPadBindings(over = {}) {
  PADB = { ...PAD_DEFAULT }; const swaps = [];
  for (const [a, i] of padRecord(over)) {
    if (!(a in PADB) || !Number.isInteger(i) || i < 0 || i >= PAD_BTN.length || PADB[a] === i) continue;
    const other = Object.keys(PADB).find((b) => b !== a && PADB[b] === i);
    if (other) { PADB[other] = PADB[a]; swaps.push([a, other]); }
    PADB[a] = i;
  }
  for (const a of PAD_REBINDABLE) if (a !== 'map') PADMAP[a] = [PADB[a]];
  PADMAP.padmap = [PADB.map];   // (the map's button itself: a tap is the holomap, a hold the behaviour menu, Input.update)
  for (const a of PAD_REBINDABLE) if (a !== 'r3') PAD_CTRL[a] = PAD_BTN[PADB[a]];
  if (!PAD1412) PAD_CTRL.interact = PAD_CTRL.action;
  PAD_CTRL.wheel = PAD_CTRL.map; PAD_CTRL.tswitch = PAD_CTRL.recenter = PAD_CTRL.recenterPad = PAD_BTN[PADB.r3];
  if (PAD1412) PAD_CTRL.focus = PAD_BTN[PADB.r3];   // (lock-on: R3's row)
  return swaps;
}
// a pad's name for people (the browser's id without its vendor/product numbers) and its family: Xbox, PlayStation or
// another (whose glyphs are the letters)
export function padInfo(pad) {
  const id = pad?.id || '', name = id.replace(/\s*\((?:STANDARD GAMEPAD|Vendor|vendor)[^)]*\)\s*/g, ' ').replace(/^[0-9a-f]{4}-[0-9a-f]{4}-/i, '').replace(/\s+/g, ' ').trim() || 'Controller';
  const family = PAD1412 && XBOX_ID.test(id) ? 'xbox' : /054c|playstation|dualsense|dualshock|wireless controller/i.test(id) ? 'ps' : /045e|xbox|xinput/i.test(id) ? 'xbox' : 'generic';
  return { name, family, mapping: pad?.mapping || '', rumble: !!pad?.vibrationActuator };
}
// (the user, 30.11: LT opens the holomap from the start of the game, before the ball too; the behaviour menu, LT's before
//  the ball, stays on it: held this long (s of game frames) it is the behaviour menu's hold, as Ctrl on the keyboard)
export const PAD_MAP_HOLD = 0.3;
const MENU_KEYS = { m_up: ['ArrowUp'], m_down: ['ArrowDown'], m_left: ['ArrowLeft'], m_right: ['ArrowRight'], m_ok: ['Enter', 'NumpadEnter'], m_back: ['Escape'] };

export class Input {
  constructor(canvas) {
    this.keys = new Set();
    this.taps = new Set(); // keys pressed since last frame (so quick taps on slow frames aren't lost)
    // (FPS30: the same for a pad's buttons and the touch buttons: a press that began and ended between two frames — at
    //  a 30 fps limit a frame is two refreshes — still counts once. Pads are read on the skipped refreshes too: poll())
    this.padTaps = new Set(); this.padHeld = new Set(); this.touchTaps = new Set();
    this.now = new Set();
    this.prev = new Set();
    this.touch = { x: 0, y: 0, active: false, buttons: new Set() };
    this.mouse = { dx: 0, dy: 0, down: false, clicked: false, moved: 0, x: 0, y: 0, lastMove: -1e9, left: false, leftTap: false, right: false, rightDrag: false, rightTap: false, rightAt: 0, wheel: 0, inside: false };
    this.pad = null;
    this.padAxes = [0, 0, 0, 0];
    this.touchCam = { dx: 0, dy: 0 };
    this.lastDevice = 'kbd';
    this.moveN = this.moveX = this.moveY = 0;   // (BACKDOOR-2312: _moves)
    this.mapT = -1; this.padMapTap = false;   // (the pad's map button: how long it is held, s; a tap this frame)
    // CONTROLS-157: each device's own camera tuning (Settings → Controls → Advanced; main.js applySettings). The defaults
    // are the rates the game always had: sens 1, nothing inverted, the sticks' dead zone 0.18.
    this.tune = { kbd: { sens: 1, invX: false, invY: false }, pad: { sens: 1, invX: false, invY: false, dead: 0.18 } };
    this.padStyle = 'auto';   // 'auto' (by the pad's name) | 'xbox' | 'ps'
    this.rumbleOn = false;   // (ORDER-90: Settings → Controls → Gamepad → Vibration; off: as the game always was)

    addEventListener('keydown', (e) => {
      if (e.target && (e.target.tagName === 'INPUT' || e.target.tagName === 'SELECT')) return;
      this.keys.add(e.code);
      if (!e.repeat) { this.taps.add(e.code); this.lastKey = e.code; if (DIRS.some((d) => KEYMAP[d].includes(e.code))) this.moveX = this.moveY = 0; }   // (lastKey: J opens the journal tab: inventory.js)
      this.lastDevice = 'kbd';
      if (['Space', 'Tab', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'F1', 'F2', 'F3', 'F4', 'AltLeft', 'AltRight'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); if (e.code === 'AltLeft' || e.code === 'AltRight') e.preventDefault(); }); // (a lone Alt must not reach the window menu)
    addEventListener('blur', () => this.keys.clear());

    // mouse: left = attack (and a click advances dialogue), right = focus (a right or middle drag turns the
    // free camera instead), wheel = switch target; the cursor is the aim
    const M = this.mouse;
    canvas.addEventListener('pointerdown', (e) => {
      if (e.pointerType === 'touch') return;
      this.lastDevice = 'kbd';
      if (e.button === 0) { M.left = true; M.leftTap = true; M.moved = 0; M.down = true; }
      if (e.button === 2) { M.right = true; M.rightDrag = false; M.moved = 0; M.rightAt = performance.now(); }
      if (e.button === 1) { M.mid = true; e.preventDefault(); }
      canvas.setPointerCapture(e.pointerId);
    });
    canvas.addEventListener('pointermove', (e) => {
      if (e.pointerType === 'touch') return;
      M.x = e.clientX; M.y = e.clientY; M.lastMove = performance.now(); M.inside = true;
      // moving the mouse is a deliberate switch back to mouse + keyboard (a stick or a touch switches away)
      if (Math.abs(e.movementX) + Math.abs(e.movementY) > 2) this.lastDevice = 'kbd';
      if (M.right || M.mid) {
        M.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
        if (M.mid || M.moved > 8) { M.rightDrag = M.right; M.dx += e.movementX; M.dy += e.movementY; }
      } else if (M.left) M.moved += Math.abs(e.movementX) + Math.abs(e.movementY);
    });
    canvas.addEventListener('pointerleave', () => { M.inside = false; });
    canvas.addEventListener('pointerup', (e) => {
      if (e.pointerType === 'touch') return;
      if (e.button === 0) { if (M.left && M.moved < 6) M.clicked = true; M.left = false; M.down = false; }
      // a short right click without a drag is a focus tap; a drag turns the camera and never focuses
      if (e.button === 2) { if (M.right && !M.rightDrag && performance.now() - M.rightAt < FOCUS_HOLD) M.rightTap = true; M.right = false; M.rightDrag = false; }
      if (e.button === 1) M.mid = false;
    });
    canvas.addEventListener('wheel', (e) => { M.wheel += Math.sign(e.deltaY); e.preventDefault(); }, { passive: false });
    canvas.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('blur', () => { M.left = M.right = M.mid = false; });
    this._setupTouch();
  }

  _setupTouch() {
    const stick = document.getElementById('stick');
    const knob = stick?.querySelector('i');
    if (!stick) return;
    let id = null, cx = 0, cy = 0;
    const R = 50;
    stick.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0];
      id = t.identifier;
      const r = stick.getBoundingClientRect();
      cx = r.left + r.width / 2; cy = r.top + r.height / 2;
      this.touch.active = true;
      this.lastDevice = 'touch';
      e.preventDefault();
    }, { passive: false });
    stick.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier !== id) continue;
        let dx = t.clientX - cx, dy = t.clientY - cy;
        const d = Math.hypot(dx, dy);
        if (d > R) { dx *= R / d; dy *= R / d; }
        this.touch.x = dx / R; this.touch.y = -dy / R;
        knob.style.transform = `translate(${dx}px, ${dy}px)`;
      }
      e.preventDefault();
    }, { passive: false });
    const end = (e) => {
      for (const t of e.changedTouches) if (t.identifier === id) {
        id = null; this.touch.x = this.touch.y = 0; this.touch.active = false;
        knob.style.transform = '';
      }
    };
    stick.addEventListener('touchend', end);
    stick.addEventListener('touchcancel', end);
    document.querySelectorAll('[data-touch]').forEach((b) => {
      const a = b.dataset.touch;
      b.addEventListener('touchstart', (e) => { this.touchDown(a); e.preventDefault(); }, { passive: false });
      b.addEventListener('touchend', () => this.touch.buttons.delete(a));
      b.addEventListener('touchcancel', () => this.touch.buttons.delete(a));
    });
    // camera drag on the canvas with a second finger / free finger
    let camId = null, lx = 0, ly = 0;
    const cv = document.querySelector('#game');
    cv.addEventListener('touchstart', (e) => {
      const t = e.changedTouches[0];
      camId = t.identifier; lx = t.clientX; ly = t.clientY;
    }, { passive: true });
    cv.addEventListener('touchmove', (e) => {
      for (const t of e.changedTouches) if (t.identifier === camId) {
        this.touchCam.dx += (t.clientX - lx) * 1.5; this.touchCam.dy += (t.clientY - ly) * 1.5;   // (CONTROLS-157: its own, untouched by the mouse's tuning)
        lx = t.clientX; ly = t.clientY;
      }
    }, { passive: true });
  }

  // a touch button goes down (kept for the next frame even if it is lifted before)
  touchDown(a) { this.touch.buttons.add(a); this.touchTaps.add(a); this.lastDevice = 'touch'; }
  // FPS30: between frames (a refresh the frame-rate limit skips): a pad button that went down since the last read is
  // kept for the next frame, so a press shorter than a frame is not lost. Nothing else is read or changed.
  poll() {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    let p = null; for (const x of pads) if (x && x.connected) { p = x; break; }
    if (!p) return;
    for (let i = 0; i < p.buttons.length; i++) {
      const on = !!p.buttons[i]?.pressed;
      if (on && !this.padHeld.has(i)) this.padTaps.add(i);
      if (on) this.padHeld.add(i); else this.padHeld.delete(i);
    }
  }

  // Call once per frame before reading (dt: the frame's time, for the pad's map button: a tap or a hold).
  update(dt = 1 / 60) {
    this.prev = this.now;
    this.now = new Set();
    for (const [a, codes] of Object.entries(KEYMAP)) if (codes.some((c) => this.keys.has(c) || this.taps.has(c))) this.now.add(a);
    for (const [a, codes] of Object.entries(MENU_KEYS)) if (codes.some((c) => this.keys.has(c) || this.taps.has(c))) this.now.add(a);
    this.rawTap = this.taps.size > 0;   // (any key at all this frame, bound or not: anyPressed)
    this.taps.clear();
    for (const b of this.touch.buttons) this.now.add(b);
    for (const b of this.touchTaps) this.now.add(b);
    this.touchTaps.clear();
    const M = this.mouse;
    // a tap shorter than one frame still counts (leftTap/rightTap remember it)
    if (M.left || M.leftTap) this.now.add('attack');
    M.leftTap = false;
    // focus from the right button: a tap, or a hold that stays still for FOCUS_HOLD (never a camera drag)
    if (M.rightTap || (M.right && !M.rightDrag && performance.now() - M.rightAt >= FOCUS_HOLD)) this.now.add('focus');
    M.rightTap = false;
    this.wheelSteps = M.wheel; M.wheel = 0;
    if (this.wheelSteps) this.now.add('tswitch');
    this.padAction = false; this.padMapTap = false;

    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    this.pad = null;
    for (const p of pads) if (p && p.connected) { this.pad = p; break; }
    this.padAxes = [0, 0, 0, 0];
    // (directions that only the pad gives — its d-pad, or the left stick past its menu threshold — steer menus, not
    //  Twinsen: he walks with the stick itself; the d-pad picks behaviours in play)
    const kbd = DIRS.filter((d) => this.now.has(d));
    if (this.pad) {
      const dead = this.tune.pad.dead, dz = (v) => (Math.abs(v) < dead ? 0 : v);   // (CONTROLS-157: the dead zone chosen; 0.18 as before)
      this.padAxes = [0, 1, 2, 3].map((i) => dz(this.pad.axes[i] || 0));
      if (PAD_DEAD && DEFAULT_KEYS === MODERN_KEYS && (this.padAxes[0] || this.padAxes[1])) { this.padAxes[0] = this.pad.axes[0] || 0; this.padAxes[1] = this.pad.axes[1] || 0; }   // (PADCAM-2312: Modern's left stick past it: the way it points)
      this.padId = this.pad.id || '';
      for (const [a, idx] of Object.entries(PADMAP)) {
        if (idx.some((i) => this.pad.buttons[i]?.pressed || this.padTaps.has(i))) { this.now.add(a); this.lastDevice = 'pad'; }
      }
      // (MUSIC-274: a button newly down — the game's audio asks the browser for sound on it, as on a key: main.js onPadPress)
      if (this.onPadPress && (this.padTaps.size || this.pad.buttons.some((b, i) => b?.pressed && !this.padHeld.has(i)))) this.onPadPress();
      this.padHeld.clear(); for (let i = 0; i < this.pad.buttons.length; i++) if (this.pad.buttons[i]?.pressed) this.padHeld.add(i);
      if (this.now.has('action') && this.lastDevice === 'pad') this.padAction = true;
      // the map's button (LT unless rebound; 'padmap' while it is down: the holomap zooms out with it): let go within
      // PAD_MAP_HOLD s it is the holomap's press ('map', on the release); held longer, the behaviour menu's ('wheel')
      if (this.now.has('padmap')) {
        this.mapT = this.mapT >= 0 ? this.mapT + dt : 0;
        if (!NO_BEHMENU && this.mapT >= PAD_MAP_HOLD) this.now.add('wheel');
      } else if (this.mapT >= 0) {
        if (NO_BEHMENU || this.mapT < PAD_MAP_HOLD) { this.now.add('map'); this.padMapTap = true; }
        this.mapT = -1;
      }
      // R3: switch target when something is focused, otherwise recenter (the game decides; both are offered)
      // (PAD-1412: R3 is lock-on and the switch, one decision a press: main.js padLock reads 'r3' itself; 'recenterPad'
      //  stays for the holomap's centre and the camera tip)
      if (this.now.has('r3')) { if (!PAD1412) this.now.add('tswitch'); this.now.add('recenterPad'); }
      // the left stick also drives menus and the behaviour menu (as the d-pad does)
      const [ax, ay] = this.padAxes;
      if (ax < -0.6) this.now.add('left'); if (ax > 0.6) this.now.add('right');
      if (ay < -0.6) this.now.add('up'); if (ay > 0.6) this.now.add('down');
      // (CONTROLS-157: the pad becomes the device in use past a fixed stick travel, not the dead zone chosen: 0.18 before)
      if ([0, 1, 2, 3].some((i) => Math.abs(this.pad.axes[i] || 0) >= DEVICE_STICK)) this.lastDevice = 'pad';
    } else this.mapT = -1;
    this.padTaps.clear();
    this.padDirs = DIRS.filter((d) => this.now.has(d) && !kbd.includes(d));
    if (this.mouse.clicked) { this.now.add('click'); this.mouse.clicked = false; }
    this._moves();
  }
  // BACKDOOR-2312: moveN goes up with each new press of a direction (a key down again between two frames counts: keydown above;
  // a stick pushed over, sideways past 0.6 so a thumb's tremble is none), so what is still held is told from what is pressed anew
  _moves() {
    const m = this.move(), y = Math.abs(m.y) > 0.3 ? Math.sign(m.y) : 0, x = Math.abs(m.x) > 0.6 ? Math.sign(m.x) : 0;
    if ((y && y !== this.moveY) || (x && x !== this.moveX)) this.moveN++;
    this.moveY = y; this.moveX = x;
  }

  // what to show for an action on the device in use: the pad button, the touch button's glyph, or the (rebound) key.
  // The one place prompts get their labels from.
  label(a) {
    if (this.lastDevice === 'pad') return padName(PAD_CTRL[a], this.style());
    if (this.lastDevice === 'touch') { const b = document.querySelector(`[data-touch="${a}"]`); if (b) return b.textContent; }
    return keyLabel(keyFor(a));
  }
  // CONTROLS-157: the pad's button style in use ('xbox' letters or 'ps' shapes): the setting, or by the pad's name
  style() {
    if (this.padStyle === 'xbox' || this.padStyle === 'ps') return this.padStyle;
    return padStyleOf({ id: this.padId });
  }
  // ORDER-90: a short rumble on the pad in use, when Vibration is on and the browser can (Chrome: vibrationActuator)
  rumble(ms = 160, strong = 0.6, weak = 0.35) {
    const v = this.rumbleOn && this.lastDevice === 'pad' && this.pad?.vibrationActuator;
    if (!v) return false;
    try { v.playEffect('dual-rumble', { duration: ms, strongMagnitude: strong, weakMagnitude: weak }); return true; } catch { return false; }
  }
  // a pad control's name in the style in use (the controls page names every pad control, whatever the device)
  padLabel(ctrl) { return padName(ctrl, this.style()); }
  // what a hint shows for an action: { text, ctrl } — ctrl is the pad control when the pad is in use (its glyph), else null
  hintOf(a) {
    if (this.lastDevice === 'pad' && PAD_CTRL[a]) return { text: padName(PAD_CTRL[a], this.style()), ctrl: PAD_CTRL[a] };
    return { text: this.label(a) || keyLabel(keyFor(a)), ctrl: null };
  }
  down(a) { return this.now.has(a); }
  pressed(a) { return this.now.has(a) && !this.prev.has(a); }
  // menus (UI-PASS): a direction ('up' …), 'ok' or 'back' by the bound keys, the fixed menu keys, or the pad (A / B)
  menu(d) {
    // (ORDER-90: on a pad, the physical A and B, whatever the actions are bound to)
    if (this.lastDevice === 'pad' && (d === 'ok' || d === 'back')) return d === 'ok' ? this.pressed('p_ok') : this.pressed('p_back') || this.pressed('pause');
    if (d === 'ok') return this.pressed('interact') || this.pressed('action') || this.pressed('recenter') || this.pressed('m_ok');
    if (d === 'back') return this.pressed('pause') || this.pressed('m_back');
    return this.pressed(d) || this.pressed('m_' + d);
  }
  menuHeld(d) { return this.now.has(d) || this.now.has('m_' + d); }
  // any key, button, click or tap pressed this frame ("press any key": the found-object box, found.js)
  anyPressed() { if (this.rawTap) return true; for (const a of this.now) if (!this.prev.has(a)) return true; return false; }

  // Movement vector: x = right, y = forward. Magnitude 0..1.
  move() {
    let x = 0, y = 0;
    const stick = this.padAxes[0] !== 0 || this.padAxes[1] !== 0;
    if (!stick) {
      const k = (d) => this.down(d) && !this.padDirs?.includes(d);
      if (k('left')) x -= 1;
      if (k('right')) x += 1;
      if (k('up')) y += 1;
      if (k('down')) y -= 1;
    }
    x += this.padAxes[0] + this.touch.x;
    y += -this.padAxes[1] + this.touch.y;
    const m = Math.hypot(x, y);
    if (m > 1) { x /= m; y /= m; }
    return { x, y, analog: this.lastDevice !== 'kbd' };
  }

  // Camera delta (consumed).
  // (CAM-2: the stick and the keys turn it at a rate per second — 2.7 / 1.8 rad/s and 2.1 rad/s, what they did per frame
  // at 60 fps — so the same at any frame rate; the mouse by how far it moved)
  // (CONTROLS-157: each device's sensitivity and invert — the mouse and the Z / C keys by the keyboard + mouse's, the
  //  right stick by the pad's; a touch drag by neither. At sens 1, nothing inverted, the rates are the ones above)
  camera(dt = 1 / 60) {
    const k = dt * 60, K = this.tune.kbd, P = this.tune.pad;
    const kx = K.sens * (K.invX ? -1 : 1), ky = K.sens * (K.invY ? -1 : 1), px = P.sens * (P.invX ? -1 : 1), py = P.sens * (P.invY ? -1 : 1);
    let dx = this.mouse.dx * 0.005 * kx + this.padAxes[2] * 0.045 * k * px + this.touchCam.dx * 0.005;
    let dy = this.mouse.dy * 0.004 * ky + this.padAxes[3] * 0.03 * k * py + this.touchCam.dy * 0.004;
    if (this.down('camL')) dx -= 0.035 * k * kx;
    if (this.down('camR')) dx += 0.035 * k * kx;
    this.mouse.dx = this.mouse.dy = 0; this.touchCam.dx = this.touchCam.dy = 0;
    return { dx, dy };
  }

  clearEdges() { this.prev = new Set(this.now); }
  // the mouse cursor is the aim while it is over the canvas and mouse + keyboard is the device in use; a still
  // cursor stays a valid aim (only another device, leaving the canvas, or the game state changes that)
  mouseAiming() { const M = this.mouse; return M.inside && this.lastDevice === 'kbd' && M.lastMove > 0; }
}
