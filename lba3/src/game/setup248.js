// SETUP-248 (P248, the user 30.11: "at the start of the game, as part of the tutorial, let the player choose the camera,
// its distance, and clear customization of what controls the game — with an explanation of what each choice does").
//
// Quick Setup: one screen on the first New Game of a new profile, shown BEFORE the opening film (the user, 1.12:
// "approved, before the film"), so the language and the text size it sets are the film's subtitles' too. Skippable (Use
// Defaults), shown once, and reachable again from Settings (a button beside Back). On by default; ?setup248=old: the
// game before it (never shown, no Settings button).
//
// One source of truth: every choice but Device is the very setting Settings edits (`.seg[data-setting]` chips, set by
// main.js's one click handler and lit by syncSettingsUI). Device is not a stored setting: it is a preview of the keys or
// the pad's buttons this screen names (it follows the device really used, and a pick by hand); with Controls by Device on,
// picking it sets Movement and Camera to what that device gets in play (main.js controlsByDevice), as picking up that
// device would. With a pad, the pad's Button Names setting (padGlyphs) is offered too.
//
// Who sees it: a profile with no stored settings when the game first starts (settings.setupDue, set in main.js before
// anything is stored), on its first New Game; it is marked seen (settings.setupSeen) as it opens. A player with settings
// from before, an old save, Continue and Load never see it unless they open it from Settings.
//
// The first run (main.js startNew → firstRun): New Game on the title (or its confirmation, or a reload into a new game)
// opens it over the title's backdrop, its music still playing; nothing of the new game has started (the autosave is
// untouched). It opens on Start, so a quick Enter / A goes straight on with the defaults and never changes the language.
// Start or Use Defaults: the screen goes and the new game starts (the opening film, or ?nocine's house). Back / Esc /
// the pad's B or Menu: back to the title menu, the choices kept (New Game again starts the game; the screen is seen).
// From Settings: Back / Done return to Settings, as Settings' own pages do.
// Keys: ↑ ↓ (d-pad, stick) move between rows, ← → change the row's choice, Enter / A picks the next one; the mouse or a
// touch picks directly. The camera rows have a small drawing of where the camera sits (an illustration, not the game's
// view). HE-LTR: in Hebrew only the words turn (css/style.css's plaintext rule); rows, the choices' order and buttons as
// in English.
//
// Tests: the harness (tests/lib/boot.mjs launch, tests/README.md) sets window.__setup248 = 'skip' before the page loads,
// so a fresh test profile's New Game goes straight to the game as before; the Settings button stays. Only the Quick
// Setup's own suites (and opening.mjs's one case) ask for it.
import { t } from './i18n.js';
import { keyFor, keyLabel, padName } from '../engine/input.js';
import { padGlyph, Glyphs } from './padglyph.js';
import './text/setup248.js';
// MENU-296 (the user, 2.12): three questions — camera, movement, text size — and the language as a small switch in the
// corner; the device, the button names and the distance rows go (menu296.js quickSetup296 re-parents the rows once).
// `?menu296=old`: the seven rows above.
import { MENU296, SU_DEFAULTS_296 } from './menu296.js';
import { HUD310 } from './hud310.js';
// CTRLPICK-2412 (row 524; the owner 24.12: "nothing marked beforehand"): on the first run with the keyboard neither
// Classic nor Modern is lit; the screen opens on Movement, and Start goes there until one is picked (a pad gets its own
// pair as before). Use Defaults still starts at once. Classic picked here is what the keyboard gets by itself, so a pad
// taken up later still gets its own. Back without a pick: the next New Game asks again. ?ctrlpick=old: Classic lit, as before.
export const CTRLPICK = MENU296 && (typeof location === 'undefined' || !/[?&]ctrlpick=old\b/.test(location.search));

export const SETUP248 = typeof location === 'undefined' || !/[?&]setup248=old\b/.test(location.search);
// (the test harness's request: no first run on a fresh profile; the screen and its Settings button are still there)
export const SETUP248_FIRST = SETUP248 && !(typeof window !== 'undefined' && window.__setup248 === 'skip');
// the defaults Use Defaults restores (main.js's own defaults for these settings; the language is left as chosen)
export const SU_DEFAULTS = { camera: 'follow', camDist: 'far', controls: 'classic', autoControls: 'on', textSize: 'normal', padGlyphs: 'auto' };
// what Controls by Device gives each device in play (main.js controlsByDevice)
const PAIR = { kbd: { controls: 'classic', camera: 'follow' }, pad: { controls: 'modern', camera: 'free' } };
const GRACE = 0.3;   // s after opening when menu presses are ignored (a key still down from skipping the film)
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const kbd = (s) => `<kbd>${esc(s)}</kbd>`;
// key caps side by side as one left-to-right group (HE-LTR: inside a Hebrew sentence they keep English's order)
const grp = (html) => `<span class="su-keys" dir="ltr">${html}</span>`;
// the device a screen shows: a pad, the touch screen (on a touch device only), else the keyboard and mouse
const devOf = (g, d) => (d === 'pad' ? 'pad' : d === 'touch' && g.touch ? 'touch' : 'kbd');

const ROWS = `
  <div class="su-row" data-su="lang"><span class="su-label"></span><div class="su-body"><div class="seg" data-setting="lang"><button data-v="en" lang="en" dir="ltr">English</button><button data-v="he" lang="he" dir="rtl">עברית</button></div><p class="su-x"></p></div></div>
  <div class="su-row" data-su="textSize"><span class="su-label"></span><div class="su-body"><div class="seg" data-setting="textSize"><button data-v="normal"></button><button data-v="large"></button><button data-v="xl"></button></div><p class="su-x"></p></div></div>
  <div class="su-row" data-su="dev"><span class="su-label"></span><div class="su-body"><div class="su-dev cards"><button data-dev="kbd"><b></b><small></small></button><button data-dev="pad"><b></b><small></small></button><button data-dev="touch" class="hidden"><b></b><small></small></button></div></div></div>
  <div class="su-row" data-su="padGlyphs"><span class="su-label"></span><div class="su-body"><div class="seg" data-setting="padGlyphs"><button data-v="auto"></button><button data-v="xbox"></button><button data-v="ps"></button></div><p class="su-x"></p></div></div>
  <div class="su-row" data-su="controls"><span class="su-label"></span><div class="su-body"><div class="seg cards" data-setting="controls"><button data-v="classic"><b></b><small></small></button><button data-v="modern"><b></b><small></small></button></div><p class="su-x"></p></div></div>
  <div class="su-row" data-su="camera"><span class="su-label"></span><div class="su-body"><div class="seg cards" data-setting="camera"><button data-v="follow"><b></b><small></small></button><button data-v="lba"><b></b><small></small></button><button data-v="free"><b></b><small></small></button></div></div></div>
  <div class="su-row" data-su="camDist"><span class="su-label"></span><div class="su-body su-split"><div class="su-col"><div class="seg" data-setting="camDist"><button data-v="near"></button><button data-v="far"></button></div><p class="su-x"></p></div><svg class="su-cam" viewBox="0 0 120 80" aria-hidden="true"></svg></div></div>`;

const CSS = `
#setup { gap: 10px; }
#setup h1 { font-size: clamp(24px, 3.6vw, 36px); }
#setup p.su-sub { max-width: 760px; font-size: 15px; line-height: 1.4; text-shadow: 1px 1px 0 #000, 0 0 6px #000; }
#setup .su-panel { display: flex; flex-direction: column; width: min(780px, 100%); flex: 0 1 auto; min-height: 0; text-align: start; background: rgba(0, 0, 0, 0.6); }
/* (the rows scroll inside the frame, as Settings' pages do: the frame's corner marks stay outside the scroller) */
#setup .su-scroll { flex: 0 1 auto; min-height: 0; overflow-y: auto; overscroll-behavior: contain; scrollbar-width: thin; scrollbar-color: rgba(255, 255, 255, 0.5) transparent; }
#setup .su-row { position: relative; display: grid; grid-template-columns: minmax(104px, 22%) 1fr; align-items: center; column-gap: 14px; padding: 7px 14px; border-top: 1px solid rgba(255, 255, 255, 0.1); }
#setup .su-row:first-child { border-top: 0; }
#setup .su-label { font-size: 16px; font-weight: 700; color: var(--ink); text-shadow: 1px 1px 0 #000; }
#setup .su-body { display: flex; flex-direction: column; gap: 4px; min-width: 0; }
#setup .su-split { flex-direction: row; align-items: center; gap: 12px; }
#setup .su-col { display: flex; flex-direction: column; gap: 4px; flex: 1 1 auto; min-width: 0; }
#setup .seg, #setup .su-dev { display: flex; gap: 6px; flex-wrap: nowrap; min-width: 0; }
#setup .seg button, #setup .su-dev button { flex: 1 1 0; min-width: 0; min-height: 32px; padding: 6px 8px; font: inherit; font-size: 14px; font-weight: 600; color: var(--ink); background: rgba(0, 0, 0, 0.45); border: 1px solid rgba(255, 255, 255, 0.32); border-radius: 0; cursor: pointer; text-shadow: 1px 1px 0 #000; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; }
#setup .cards button { display: flex; flex-direction: column; align-items: stretch; gap: 2px; padding: 6px 10px; text-align: start; white-space: normal; }
#setup .cards b { font-size: 14px; font-weight: 800; }
#setup .cards small { font-size: 12.5px; font-weight: 500; line-height: 1.3; }
#setup .seg button:hover, #setup .su-dev button:hover { border-color: #fff; }
#setup .seg button.on, #setup .su-dev button.on { background: #fff3d1; color: #1d0e00; border-color: #fff; text-shadow: none; }
#setup .seg button.on, #setup .su-dev button.on b { font-weight: 800; }
#setup .cards button.on b::before { content: '\\2713\\00a0'; }
#setup p.su-x { margin: 0; max-width: none; font-size: 13px; line-height: 1.35; color: var(--ink); text-shadow: 1px 1px 0 #000, 0 0 4px #000; }
#setup p.su-x:empty { display: none; }
#setup kbd { font-size: 0.92em; margin-inline: 2px; }
#setup .su-keys { display: inline-block; unicode-bidi: isolate; white-space: nowrap; }
#setup .su-keys kbd { margin-inline-end: 4px; }
#setup .su-cam { flex: none; width: 120px; height: 80px; }
#setup .su-cam .g { fill: rgba(70, 110, 60, 0.35); stroke: rgba(255, 255, 255, 0.45); }
#setup .su-cam .tw { fill: #7fc4ff; stroke: #fff; stroke-width: 1.2; }
#setup .su-cam .cam { fill: #fff3d1; stroke: #1d0e00; stroke-width: 0.8; }
#setup .su-cam .ln { fill: none; stroke: #fff3d1; stroke-width: 1.6; stroke-dasharray: 4 3; }
#setup .su-row.sel { color: #fff; background: linear-gradient(0deg, #2a0300 0%, #8e1600 40%, #d85400 75%, #f39a20 100%); background-size: 100% 300%; animation: fire 0.9s linear infinite alternate; }
#setup .su-row.sel::before, #setup .su-row.sel::after { content: ''; position: absolute; width: 10px; height: 10px; border: 0 solid #fff; pointer-events: none; }
#setup .su-row.sel::before { top: 3px; left: 3px; border-width: 2px 0 0 2px; }
#setup .su-row.sel::after { bottom: 3px; right: 3px; border-width: 0 2px 2px 0; }
#setup .su-menu { flex: none; flex-direction: row; justify-content: center; flex-wrap: wrap; }
#setup .su-menu button { min-width: 170px; }
#settings .menu.su-two { flex-direction: row; justify-content: center; }
body.big-text #setup .su-label { font-size: 18px; }
body.big-text #setup .seg button, body.big-text #setup .su-dev button, body.big-text #setup .cards b { font-size: 16px; }
body.big-text #setup .cards small, body.big-text #setup p.su-x { font-size: 14.5px; }
body.big-text #setup p.su-sub { font-size: 17px; }
body.xl-text #setup .su-label { font-size: 20px; }
body.xl-text #setup .seg button, body.xl-text #setup .su-dev button, body.xl-text #setup .cards b { font-size: 18px; }
body.xl-text #setup .cards small, body.xl-text #setup p.su-x { font-size: 16.5px; }
body.xl-text #setup p.su-sub { font-size: 19px; }
@media (max-height: 600px) { #setup { padding-top: 8px; padding-bottom: 8px; gap: 5px; } #setup h1 { font-size: 22px; } #setup p.su-sub { font-size: 13px; } #setup .su-row { padding: 2px 12px; } #setup .cards button { padding: 3px 9px; } #setup .su-cam { width: 78px; height: 52px; } #setup p.su-x, #setup .cards small { line-height: 1.22; } #setup .su-menu button { padding: 6px 18px; font-size: 16px; } }
@media (max-height: 600px) { #setup.su-tall .su-row[data-su="padGlyphs"] p.su-x { display: none; } #setup.su-tall .cards small { font-size: 11.5px; line-height: 1.25; } }
@media (max-height: 440px) { #setup h1 { display: none; } #setup .seg button, #setup .su-dev button { min-height: 26px; padding: 3px 6px; font-size: 13px; } #setup .cards small, #setup p.su-x { font-size: 11.5px; } }
@media (max-width: 600px) { #setup .su-row { grid-template-columns: 1fr; row-gap: 4px; } #setup .cards { flex-wrap: wrap; } #setup .cards button { flex-basis: 40%; } }
#setup.su-ask [data-act="su_start"] { opacity: 0.55; }
@media (prefers-reduced-motion: reduce) { #setup .su-row.sel { animation: none; background-position: 0 50%; } }`;

export class Setup248 {
  constructor(game) {
    this.g = game;
    this.el = null;
    this.first = false;    // opened for the first run (closing returns to play), not from Settings
    this.dev = 'kbd';      // the device this screen names keys for ('kbd' | 'pad')
    this.openT = -1e9;
    if (!SETUP248 || typeof document === 'undefined') return;
    // Settings: the way back here, a button beside Back (the pages keep their rows: SETTINGS-FEW's five per page)
    const m = document.querySelector('#settings .menu');
    if (m && !m.querySelector('[data-act="su_open"]')) {
      const b = document.createElement('button'); b.dataset.act = 'su_open'; b.dataset.hint = 'setup248'; b.dataset.i18n = 'su_set'; b.textContent = t('su_set');
      m.prepend(b); m.classList.add('su-two');
    }
    this.build();
  }
  on() { return !!this.el; }
  build() {
    if (this.el) return;
    const st = document.createElement('style'); st.id = 'setup248-css'; st.textContent = CSS; document.head.append(st);
    const el = document.createElement('div');
    el.id = 'setup'; el.className = 'screen hidden'; el.setAttribute('role', 'dialog'); el.setAttribute('aria-labelledby', 'su-h');
    el.innerHTML = `<h1 id="su-h"></h1><p class="su-sub"></p><div class="su-panel lba-frame"><div class="su-scroll">${ROWS}</div></div>
      <div class="menu su-menu"><button data-act="su_defaults"></button><button data-act="su_start"></button></div>`;
    document.querySelector('#settings')?.after(el);
    this.el = el;
    // the device picked by hand (not a stored setting: main.js's click handler leaves it to here)
    el.addEventListener('click', (e) => { const b = e.target.closest('.su-dev button[data-dev]'); if (b) {   // (not body[data-dev]: main.js deviceHints marks the page with the device in use)
      this.pickDev(b.dataset.dev); this.g.audio?.play?.('blip'); } });
    // the row (or the button) under the mouse, or touched, is the selected one: one highlight
    const pick = (e) => {
      const g = this.g;
      if (g.screen !== 'setup' || (e.type === 'pointermove' && (e.pointerType !== 'mouse' || !g.mouseMoved(e)))) return;
      const it = e.target.closest('.su-row, .menu button'); if (!it) return;
      // (HUD-310: the language switch in the corner is a toggle, not a question: the pointer on it leaves the selection
      //  where it was, so Start / Done stays lit after a switch of language. The keys and the pad still reach it)
      if (HUD310 && it.classList.contains('su-corner')) return;
      const k = this.items().indexOf(it);
      if (k >= 0 && k !== g.menuSel) { g.menuSel = k; g.focusMenu(); }
    };
    el.addEventListener('pointermove', pick);
    el.addEventListener('pointerdown', pick);
  }
  // what ↑ ↓ move between: the rows shown, then Use Defaults and Start / Done
  items() { return this.el ? [...this.el.querySelectorAll('.su-row, .menu button')].filter((e) => !e.classList.contains('hidden')) : []; }

  // ---- open / close
  // the first run: main.js startNew asks before anything of a new game starts; `go` starts it (once the screen closes
  // with Start or Use Defaults). True: the screen is up, the new game waits for it
  firstRun(go) {
    const s = this.g.settings;
    if (!this.el || !s.setupDue || s.setupSeen) return false;
    this.go = go;
    this.open(true);
    return true;
  }
  open(first) {
    const g = this.g, s = g.settings;
    if (!this.el) return;
    this.ask = CTRLPICK && first;   // (CTRLPICK-2412: no movement picked yet)
    if (!this.ask) this.seen();   // (shown once: marked as it opens; with the question, once it is answered)
    this.first = first;
    this.dev = devOf(g, g.input.lastDevice); this._ld = g.input.lastDevice;
    if (first) {
      // (over the title's backdrop, before the film: the state stays the title's — its camera and music go on, menuNav
      //  drives this screen — and the title's menu goes; selected: Start)
      g.menuStack = [];
      g.showScreen('setup');
    } else g.openChild('setup');
    this.openT = g.time;
    this.el.querySelector('.su-scroll').scrollTop = 0;
    g.input.clearEdges?.();
    g.syncSettingsUI();   // (the chips lit from the settings in use; it calls sync)
    // (selected: Start, counted once sync has hidden the rows this device does not show)
    if (first) { if (this.pending()) this.toMovement(); else { g.menuSel = Math.max(0, this.items().findIndex((e) => e.dataset.act === 'su_start')); g.focusMenu(true); } }
  }
  seen() { const g = this.g, s = g.settings; s.setupSeen = 1; delete s.setupDue; g.saveSettings(); }
  pending() { return !!this.ask && this.first && this.dev === 'kbd'; }
  toMovement() { const g = this.g, k = this.items().findIndex((e) => e.dataset.su === 'controls'); if (k >= 0) { g.menuSel = k; g.focusMenu(true); } }
  // main.js: a movement card picked (its click handler has stored the choice)
  picked(v) {
    if (!CTRLPICK || !this.first || this.dev !== 'kbd') return;
    this.ask = false;
    this.g.settings.moveAuto = v === PAIR.kbd.controls ? 'on' : 'off';
  }
  // Start / Done / Use Defaults (go: the first run's new game starts); `back`: Back / Esc / B (the first run: the title)
  close(back = false) {
    const g = this.g;
    g.input.clearEdges?.();
    if (!this.first) { g.closeChild(); return; }   // (from Settings: back to it, its Quick Setup button selected)
    this.first = false;
    if (!back && this.ask) { this.ask = false; this.seen(); }
    const go = this.go; this.go = null;
    if (back || !go) {
      g.showScreen('title');
      g.menuSel = Math.max(0, g.menuButtons().findIndex((b) => b.dataset.act === 'new'));
      g.focusMenu();
      return;
    }
    g.hideScreens();
    go();
    g.input.clearEdges?.();   // (the key that closed it does nothing in the film or in play)
  }
  defaults() {
    const g = this.g;
    Object.assign(g.settings, MENU296 ? SU_DEFAULTS_296 : SU_DEFAULTS);   // (MENU-296: only what this screen asks)
    g._ctrlDev = null;   // (Controls by Device on again: the device in use gets its pair, as Settings' Auto does)
    g.applySettings(); g.syncSettingsUI();
    this.close();
  }
  act(a) {
    if (a === 'su_open') this.open(false);
    else if (a === 'su_start') { if (this.pending()) this.toMovement(); else this.close(); }
    else if (a === 'su_defaults') this.defaults();
  }
  // the device picked by hand: the keys named here follow it; with Controls by Device on, Movement and Camera become that
  // device's (what picking it up in play gives); the device in use counts as handled, so the automatic switch does not
  // undo the pick on the next frame
  pickDev(d) {
    const g = this.g, s = g.settings, I = g.input;
    this.dev = devOf(g, d);
    this._ld = I.lastDevice;
    if (I.lastDevice === 'pad' || I.lastDevice === 'kbd') g._ctrlDev = I.lastDevice;
    if (s.autoControls === 'on' && PAIR[this.dev]) { const p = PAIR[this.dev]; if (s.controls !== p.controls || s.camera !== p.camera) { Object.assign(s, p); g.applySettings(); } }
    g.syncSettingsUI();   // (it calls sync)
  }

  // ---- input (main.js menuNav, every frame while the screen is up); true when it used the Back press
  nav(btns) {
    const g = this.g, i = g.input;
    // the device really used changed (a pad's button, the keyboard): the keys named follow it, and Controls by Device's
    // pair (main.js controlsByDevice ran before this) shows in the rows
    if (i.lastDevice !== this._ld) { this._ld = i.lastDevice; this.dev = devOf(g, i.lastDevice); this.sync(); }
    if (g.time - this.openT < GRACE) { i.clearEdges?.(); return false; }
    if (i.menu('back')) { g.audio?.play?.('select'); this.close(true); return true; }
    if (!btns.length) return false;
    const it = btns[g.menuSel], ok = i.menu('ok');
    const dir = i.menu('right') ? 1 : i.menu('left') ? -1 : 0;
    const grp = it?.querySelector?.('.seg, .su-dev');
    if (grp && (dir || ok)) {
      const opts = [...grp.querySelectorAll('button')].filter((b) => !b.classList.contains('hidden'));
      const lit = opts.findIndex((b) => b.classList.contains('on')), cur = Math.max(0, lit);
      if (lit < 0) { opts[dir > 0 ? 1 : 0].click(); g.audio?.play?.('blip'); return false; }   // (CTRLPICK-2412: nothing lit: → the second, ← or Enter the first)
      const k = ok ? (cur + 1) % opts.length : Math.max(0, Math.min(opts.length - 1, cur + dir));
      if (k !== cur || ok) { opts[k].click(); g.audio?.play?.('blip'); }
      return false;
    }
    if (dir && it?.closest('.menu')) {   // (Use Defaults and Start side by side: ← → between them)
      const row = [...it.parentElement.children], k = btns.indexOf(row[row.indexOf(it) + dir]);
      if (k >= 0) { g.menuSel = k; g.focusMenu(true); g.audio?.play?.('blip'); }
    }
    if (i.menu('down')) { g.menuSel = (g.menuSel + 1) % btns.length; g.focusMenu(true); g.audio?.play?.('blip'); }
    if (i.menu('up')) { g.menuSel = (g.menuSel + btns.length - 1) % btns.length; g.focusMenu(true); g.audio?.play?.('blip'); }
    if (ok && it && !grp) { g.audio?.init?.(); it.click(); }
    return false;
  }

  // ---- the words, the keys and the drawing, from the settings in use (main.js syncSettingsUI calls this)
  // a line with key caps or pad glyphs in it: the words escaped, the caps as HTML (padglyph.js Glyphs' tokens)
  line(key, vars = {}) {
    const G = new Glyphs(this.g.input), v = {};
    for (const [k, html] of Object.entries(vars)) v[k] = G._tok(html);
    return G.fill(esc(t(key, v)));
  }
  sync() {
    const el = this.el; if (!el) return;
    const g = this.g, s = g.settings, I = g.input, pad = this.dev === 'pad', touch = this.dev === 'touch', style = I.style();
    const q = (sel) => el.querySelector(sel), row = (k) => q(`.su-row[data-su="${k}"]`);
    const txt = (e, s2) => { if (e && e.textContent !== s2) e.textContent = s2; };
    const html = (e, h) => { if (e && e._h !== h) { e._h = h; e.innerHTML = h; } };
    const pg = (ctrl) => padGlyph(ctrl, padName(ctrl, style), style);
    txt(q('h1'), t('su_title'));
    txt(q('.su-sub'), t(this.first ? 'su_sub_first' : 'su_sub'));
    txt(q('[data-act="su_defaults"]'), t('su_defaults'));
    txt(q('[data-act="su_start"]'), t(this.first ? 'su_start' : 'su_done'));
    // labels: Settings' own names for the same settings
    const LAB = { lang: 'language', textSize: 'text_size', dev: 'su_dev', padGlyphs: 'pad_glyphs', controls: 'control_scheme', camera: 'camera', camDist: 'cam_dist' };
    for (const [k, key] of Object.entries(LAB)) txt(row(k)?.querySelector('.su-label'), t(key));
    row('lang').classList.toggle('hidden', !!window.LBA_EN_ONLY);
    html(row('lang').querySelector('.su-x'), esc(t('su_lang_h')));
    row('textSize').querySelectorAll('button').forEach((b) => txt(b, t('tsz_' + b.dataset.v)));
    html(row('textSize').querySelector('.su-x'), esc(t(MENU296 ? 'm296_su_tsz_h' : 'su_tsz_h')));   // (MENU-296: where the dialogue's pace is set)
    // the device: its two cards, the menu key or button on each
    const menuKey = kbd(g.hud?.menuKeyLabel?.() || keyLabel(keyFor('pause')));
    for (const b of row('dev')?.querySelectorAll('button') || []) {   // (MENU-296: no device row; the device in use)
      const d = b.dataset.dev, on = d === this.dev;
      b.classList.toggle('on', on); b.setAttribute('aria-pressed', on);
      if (d === 'touch') b.classList.toggle('hidden', !g.touch);
      txt(b.querySelector('b'), t('su_dev_' + d));
      html(b.querySelector('small'), this.line('su_dev_' + d + '_h', { k: d === 'pad' ? pg('menu') : menuKey }));
    }
    row('padGlyphs')?.classList.toggle('hidden', !pad);
    el.classList.toggle('su-tall', pad && !MENU296);   // (the pad's extra row: the rows a little tighter on a short screen)
    row('padGlyphs')?.querySelectorAll('button').forEach((b) => txt(b, t('pg_' + b.dataset.v)));
    html(row('padGlyphs')?.querySelector('.su-x'), esc(t('set_h_pg_' + (s.padGlyphs === 'xbox' || s.padGlyphs === 'ps' ? s.padGlyphs : 'auto'))));
    // movement: each card says what it means; under them, the keys that move him now (the scheme's, rebound ones included)
    const ask = this.pending();
    el.classList.toggle('su-ask', ask);
    for (const b of row('controls').querySelectorAll('button')) { txt(b.querySelector('b'), t('ctrl_' + b.dataset.v)); html(b.querySelector('small'), esc(t('su_mv_' + b.dataset.v + (CTRLPICK ? '_p' : '_h')))); if (ask) { b.classList.remove('on'); b.setAttribute('aria-pressed', false); } }
    const mv = pad ? pg('ls') : grp(['up', 'left', 'down', 'right'].map((a) => kbd(keyLabel(keyFor(a)))).join(' '));
    html(row('controls').querySelector('.su-x'), ask ? esc(t('su_pick')) : touch ? esc(t('su_move_touch')) : this.line('su_move_keys', { k: mv }));
    // camera: Free is offered with a pad (or when it is the camera already)
    for (const b of row('camera').querySelectorAll('button')) {
      const v = b.dataset.v;
      txt(b.querySelector('b'), t('cam_' + v));
      if (v === 'free') {
        b.classList.toggle('hidden', !pad && !touch && s.camera !== 'free');
        html(b.querySelector('small'), pad ? this.line('su_cam_free_pad_h', { k: pg('rs') }) : touch ? esc(t('su_cam_free_touch_h')) : this.line('su_cam_free_kbd_h', { k: grp(`${kbd(keyLabel(keyFor('camL')))} / ${kbd(keyLabel(keyFor('camR')))}`) }));
      } else html(b.querySelector('small'), esc(t('su_cam_' + v + '_h')));
    }
    // (ANSWERS-269, the user 1.12: two distances here, Near and Far; Settings keeps Medium too. A Medium chosen there
    //  stays stored as it is and is lit here as Far, the side of it this screen's two stand for; a pick here stores one of
    //  the two)
    const cdOn = s.camDist === 'near' ? 'near' : 'far';
    row('camDist')?.querySelectorAll('button').forEach((b) => { txt(b, t('cd_' + b.dataset.v)); const on = b.dataset.v === cdOn; b.classList.toggle('on', on); b.setAttribute('aria-pressed', on); });
    html(row('camDist')?.querySelector('.su-x'), esc(t('su_cd_h')));   // (MENU-296: no distance row: Far, the default; the drawing sits by the camera's cards)
    html(q('.su-cam'), camDrawing(s.camera, s.camDist));
  }
}

// a small drawing seen from above: Twinsen (facing up), where the camera sits and how it moves
function camDrawing(mode, dist) {
  const d = { near: 17, medium: 23, far: 29 }[dist] ?? 29, X = 60, Y = 38;
  const cam = (x, y) => { const a = Math.atan2(Y - y, X - x) * 180 / Math.PI; return `<g transform="translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a.toFixed(1)})"><rect class="cam" x="-9" y="-6" width="11" height="12"/><path class="cam" d="M2 -3.5 L9 -7 L9 7 L2 3.5 Z"/></g>`; };
  const tw = `<path class="tw" d="M${X - 5} ${Y - 4} L${X} ${Y - 15} L${X + 5} ${Y - 4} Z"/><circle class="tw" cx="${X}" cy="${Y}" r="7"/>`;
  let body;
  if (mode === 'lba') body = `<rect class="ln" x="34" y="16" width="52" height="46"/>${cam(14, 70)}`;
  else if (mode === 'free') {
    const a = 2.4, cx = X + Math.cos(a) * d, cy = Y + Math.sin(a) * d;
    body = `<circle class="ln" cx="${X}" cy="${Y}" r="${d}"/><path class="cam" d="M${X + d - 3} ${Y - 2} L${X + d} ${Y + 3} L${X + d + 3} ${Y - 2} Z"/><path class="cam" d="M${X - d - 3} ${Y + 2} L${X - d} ${Y - 3} L${X - d + 3} ${Y + 2} Z"/>${cam(cx, cy)}`;
  } else {
    const y = Math.min(72, Y + d);
    body = `<path class="ln" d="M${X} ${Y + 6} L${X} ${y - 5}"/><path class="ln" d="M${X - d * 0.7} ${Y + d * 0.7} A ${d} ${d} 0 0 0 ${X + d * 0.7} ${Y + d * 0.7}"/>${cam(X, y)}`;
  }
  return `<rect class="g" x="1" y="1" width="118" height="78" rx="4"/>${body}${tw}`;
}
