// MENU-296 (the user, 2.12, deciding MENU-295, docs/lba-maturity/MENU-295.md and MENU-296.md):
//  1. Settings is one page with no tabs: Language, Text Size, Difficulty, Movement, Camera, Graphics, Volume; under them
//     two links, Keys and buttons (the Controls screen) and More settings, a fold that opens in place with every other
//     row in three groups (Dialogue and sound, Comfort, Picture). Nothing that was there is gone.
//  2. The mouse's and the stick's rows move to the Controls screen, each under its own device's tab.
//  3. Movement and Camera each have an Auto chip (they follow the device in use, as "Controls by Device" did for both at
//     once); it replaces that row. Stored settings keep their meaning: the old switch on → both chips Auto (main.js, the
//     settings' menuV migration; `autoControls` is kept in step for the escape).
//  4. Graphics: Auto · Low · Balanced · High (quality294.js MENU_QUALITIES); Auto's line names a level in plain words.
//  5. One Volume slider scales music, voices and effects together (the audio's master bus); the three levels sit in More.
//  6. Quick Setup asks three things: camera, movement, text size; the language is a small switch in its corner; the
//     device is read from the input in use.
//  7. The F9 performance overlay answers only after Settings → More settings → Picture → Performance Overlay is On (or
//     with ?perf / ?dev / ?bench in the address, or the desktop app's developer mode), so a player can't open it by a
//     stray key.
// `?menu296=old`: the game before it — the four tabbed pages, Controls by Device, the seven-row Quick Setup, F9 for
// everyone. index.html keeps that page's markup as it was; with this on, buildSettings296 re-parents its rows once at
// startup (before wireUI binds the sliders and before the first applySettings fills the words).
import './text/menu296.js';
import { PAD_RETURN } from '../engine/padcam2312.js';

const SEARCH = typeof location !== 'undefined' ? location.search : '';
export const MENU296 = !/[?&]menu296=old\b/.test(SEARCH);
// what each device gets on Auto (the rule Controls by Device had: main.js controlsByDevice)
export const DEVICE_PAIR = { kbd: { controls: 'classic', camera: 'follow' }, pad: { controls: 'modern', camera: 'free' } };
// a row's Auto flag, by the setting its chips set
export const AUTO_OF = { controls: 'moveAuto', camera: 'camAuto' };
// the order of the first page, and of More settings' groups (rows found by their data-hint, as index.html has them)
const MAIN = ['lang', 'textSize', 'difficulty', 'controls', 'camera', 'quality'];
const MORE = [['m296_g_dialogue', ['autoTalk', 'textSpeed', 'voiceMode', 'music', 'sfx', 'voice']],
  ['m296_g_comfort', ['shake', 'camDist', 'aimAssist', 'lockMode', 'tips']],
  ['m296_g_picture', ['fps', 'hud', 'weather', 'visual', 'minimap', 'perf', 'bench', 'stutter', 'stuttersave']]];   // (BENCH-613: the benchmark, last)
const KBD = ['kbCamSens', 'kbInvert'], PAD = ['padCamSens', 'padInvert', 'camReturn', 'padDead', 'padRumble', 'padGlyphs'];

// Settings saved before MENU-296 (menuV < 1) take their two Auto flags from Controls by Device; the master Volume starts
// at full (the sound as it was); the overlay's switch off. Called by main.js's constructor on the settings as loaded.
export function migrateSettings(s) {
  const onOff = (v) => (v === 'on' || v === 'off' ? v : null);
  if (!(s.menuV >= 1)) {
    const a = onOff(s.autoControls) || 'on';
    s.moveAuto = onOff(s.moveAuto) || a; s.camAuto = onOff(s.camAuto) || a;
    s.menuV = 1;
  }
  s.moveAuto = onOff(s.moveAuto) || 'on'; s.camAuto = onOff(s.camAuto) || 'on';
  const v = +s.volume; s.volume = Number.isFinite(v) ? Math.min(1, Math.max(0, Math.round(v * 100) / 100)) : 1;
  if (s.perf !== 'on') s.perf = 'off';
  if (s.stutter !== 'on') s.stutter = 'off';   // (STUTTER-2212: the stutter recorder)
}
// the escape's single switch, from the two flags (both Auto: on), and back (the old page's switch sets both)
export const autoControlsOf = (s) => (s.moveAuto === 'on' && s.camAuto === 'on' ? 'on' : 'off');
// Keeps the old switch and the two flags in step. Whichever was written since the last call wins: the old switch set
// directly (by code or a test, not through the page) moves both flags, as the old page's switch did; a flag set
// directly makes the switch follow the flags. At the first call (the settings as loaded) the flags win.
const seenAC = new WeakMap();
export function syncAutoFlags(s) {
  const ac = s.autoControls, seen = seenAC.get(s);
  if (seen !== undefined && ac !== seen && (ac === 'on' || ac === 'off')) s.moveAuto = s.camAuto = ac;
  s.autoControls = autoControlsOf(s);
  seenAC.set(s, s.autoControls);
}

const el = (tag, cls, html) => { const e = document.createElement(tag); if (cls) e.className = cls; if (html != null) e.innerHTML = html; return e; };

// PADCAM-2312: "Camera returns behind you" is there only while a pad has the Free camera with Modern (on Auto it does)
const CR = { row: null, before: null };
export function camReturnRow(s) {
  if (!CR.row) return;
  CR.before ??= CR.row.previousElementSibling;
  const on = (s.camAuto === 'on' || s.camera === 'free') && (s.moveAuto === 'on' || s.controls === 'modern');
  if (on === CR.row.isConnected) return;
  if (on) CR.before?.after(CR.row); else CR.row.remove();
}

export function buildSettings296() {
  if (!MENU296 || typeof document === 'undefined') return;
  const S = document.querySelector('#settings'); if (!S || S.dataset.m296) return;
  S.dataset.m296 = '1';
  document.body.classList.add('m296');
  const row = (k) => S.querySelector(`.set-row[data-hint="${k}"]`);
  // the Auto chips: first on Movement and Camera, as on Graphics
  for (const k of ['controls', 'camera']) {
    const seg = S.querySelector(`.seg[data-setting="${k}"]`);
    if (seg && !seg.querySelector('[data-v="auto"]')) { const b = el('button'); b.dataset.v = 'auto'; b.dataset.i18n = 'q_auto'; seg.prepend(b); }
  }
  // the new rows: the master Volume, the performance overlay's switch
  const vol = el('div', 'set-row', '<span class="set-label" data-i18n="m296_volume"></span><div class="set-slider"><input type="range" min="0" max="1" step="0.05" tabindex="-1" data-range="volume"><output></output></div><p class="set-hint"></p>');
  vol.dataset.hint = 'volume';
  const perf = el('div', 'set-row', '<span class="set-label" data-i18n="m296_perf"></span><div class="seg" data-setting="perf"><button data-v="off" data-i18n="m296_perf_off"></button><button data-v="on" data-i18n="m296_perf_on"></button></div><p class="set-hint"></p>');
  perf.dataset.hint = 'perf';
  // (STUTTER-2212: the stutter recorder's switch, and its Save)
  const stut = el('div', 'set-row', '<span class="set-label" data-i18n="st_label"></span><div class="seg" data-setting="stutter"><button data-v="off" data-i18n="m296_perf_off"></button><button data-v="on" data-i18n="m296_perf_on"></button></div><p class="set-hint"></p>');
  stut.dataset.hint = 'stutter';
  const stSave = el('button', 'set-row set-link', '<span class="set-label" data-i18n="st_savelabel"></span><span class="set-go" data-i18n="st_go"></span>');
  stSave.dataset.act = 'stuttersave'; stSave.dataset.hint = 'stuttersave';
  // (PADCAM-2312: Free comes round behind him by itself: under the stick's camera rows; camReturnRow)
  if (PAD_RETURN) {
    const cr = (CR.row = el('div', 'set-row', '<span class="set-label" data-i18n="m296_camret"></span><div class="seg" data-setting="camReturn"><button data-v="off" data-i18n="m296_perf_off"></button><button data-v="on" data-i18n="m296_perf_on"></button></div><p class="set-hint"></p>'));
    cr.dataset.hint = 'camReturn';
    S.querySelector('.set-panel').append(cr);
  }
  S.querySelector('.set-panel').append(perf, stut, stSave);   // (found below with the others)
  // one page: the seven rows, the two links, the fold
  const page = el('section', 'set-page on');
  page.dataset.page = 'all';
  for (const k of MAIN) { const r = row(k); if (r) page.append(r); }
  page.append(vol);
  const keys = S.querySelector('.set-link[data-act="controls"]');
  if (keys) { keys.querySelector('.set-label').dataset.i18n = 'm296_keys'; page.append(keys); }
  const fold = el('button', 'set-fold m296-more', '<span class="set-label" data-i18n="m296_more"></span>');
  fold.setAttribute('aria-expanded', 'false');
  const adv = el('div', 'set-adv');
  for (const [g, ks] of MORE) {
    const h = el('h3', 'set-group'); h.dataset.i18n = g; adv.append(h);
    for (const k of ks) { const r = row(k); if (r) adv.append(r); }
  }
  page.append(fold, adv);
  // the device rows: to the Controls screen (beside the lists of their keys and buttons)
  const C = document.querySelector('#controls');
  const tune = (dev, ks, after) => {
    const box = el('div', `ct-tune lba-frame ct-${dev}`);
    for (const k of ks) { const r = row(k); if (r) box.append(r); }
    after?.after(box);
    return box;
  };
  if (C) {
    tune('kbd', KBD, C.querySelector('#rebind'));
    tune('pad', PAD, C.querySelector('.padwrap'));
    // the selected device row's line (the Settings page's own, under its panel)
    const d = el('p', 'set-desc ct-desc'); d.setAttribute('role', 'status'); d.setAttribute('aria-live', 'polite');
    C.querySelector('.kpad')?.before(d);
  }
  // what is left of the four pages goes: their tab bar, folds, headings, the Controls by Device row
  S.querySelector('.set-tabs')?.remove();
  const panel = S.querySelector('.set-panel');
  for (const p of [...panel.querySelectorAll('.set-page')]) if (p !== page) p.remove();
  panel.prepend(page);
  const st = el('style'); st.id = 'menu296-css'; st.textContent = CSS; document.head.append(st);
}

// Quick Setup (src/game/setup248.js): three questions — camera, movement, text size, in that order — and the language as
// a small switch in the corner (still a row for the keys and the pad, first in the list; the screen opens on Start).
// The device, the button names and the distance rows go: the device is the one in use, the names Auto, the distance Far.
export function quickSetup296(setup) {
  if (!MENU296 || !setup?.el || setup.el.dataset.m296) return;
  const E = setup.el, sc = E.querySelector('.su-scroll'), r = (k) => E.querySelector(`.su-row[data-su="${k}"]`);
  E.dataset.m296 = '1';
  // (the camera's drawing goes beside the camera's cards: it showed the distance, Far now unless chosen in Settings)
  const cam = r('camera')?.querySelector('.su-body'), draw = E.querySelector('.su-cam');
  if (cam && draw) { const col = document.createElement('div'); col.className = 'su-col'; col.append(...cam.childNodes); cam.classList.add('su-split'); cam.append(col, draw); }
  for (const k of ['dev', 'padGlyphs', 'camDist']) r(k)?.remove();
  for (const k of ['camera', 'controls', 'textSize']) { const x = r(k); if (x) sc.append(x); }
  const lang = r('lang');
  if (lang) { lang.classList.add('su-corner'); E.querySelector('.su-panel')?.before(lang); lang.querySelector('.su-x')?.remove(); }
}
export const SU_DEFAULTS_296 = { camera: 'follow', controls: 'classic', moveAuto: 'on', camAuto: 'on', autoControls: 'on', textSize: 'normal' };

// Graphics on Auto, in plain words: the level Auto runs now (its tier: High, Medium or Low) and whether it is still settling
export function qualityAutoLine(t, tier, settling, fps) {
  const now = t('m296_q_now_' + (tier === 'high' || tier === 'medium' ? tier : 'low'));
  return [t('m296_q_auto', { f: fps }), now, settling ? t('m296_q_settling') : ''].filter(Boolean).join(' ');
}

const CSS = `
/* MENU-296: one Settings page (no tabs): the two links and the More settings fold read as rows */
body.m296 #settings .set-page { max-height: none; }
body.m296 .set-fold.m296-more { min-height: 52px; padding: 9px 16px; font-size: inherit; font-weight: inherit; letter-spacing: normal; text-transform: none; color: var(--ink); }
body.m296 .set-fold.m296-more::before { order: 2; flex: none; border: 0 solid transparent; border-width: 8px 6px 0; border-top-color: currentColor; }
body.m296 .set-page.adv-open .set-fold.m296-more::before { transform: rotate(180deg); }
body.m296 .set-fold.m296-more .set-label { flex: 1 1 auto; }
body.m296 .set-adv .set-group:first-child { border-top: 1px solid rgba(255, 255, 255, 0.18); }
body.m296 .set-adv .set-group { padding-top: 14px; }
/* a short window (800 x 600): the seven rows and both links stay in view without scrolling; rows a little tighter */
@media (max-height: 700px) {
  body.m296 #settings .set-row, body.m296 .set-fold.m296-more { min-height: 40px; padding-block: 3px; }
  body.m296 #settings .seg button, body.m296 #settings .set-go { min-height: 30px; padding-block: 4px; }
}
/* the Controls screen's device rows: Settings' rows, chips and sliders, under the device's list */
#controls .ct-tune { display: grid; grid-template-columns: 1fr; width: min(1120px, 100%); flex: none; text-align: start; background: rgba(0, 0, 0, 0.6); }
@media (min-width: 1000px) { #controls .ct-tune { grid-template-columns: 1fr 1fr; } #controls .ct-tune .set-row { border-top: 0; } }
#controls .ct-tune .set-row { min-height: 46px; padding: 6px 14px; grid-template-columns: minmax(120px, 40%) 1fr; }
#controls .ct-tune .set-hint { display: none; }
#controls .ct-tune .seg { display: flex; gap: 6px; flex-wrap: nowrap; min-width: 0; }
#controls .ct-tune .seg button { flex: 1 1 0; min-width: 0; min-height: 32px; padding: 6px 6px; font-size: 14px; font-weight: 600; color: var(--ink); background: rgba(0, 0, 0, 0.45); border: 1px solid rgba(255, 255, 255, 0.32); border-radius: 0; white-space: nowrap; cursor: pointer; text-shadow: 1px 1px 0 #000; }
#controls .ct-tune .seg button:hover { border-color: #fff; }
#controls .ct-tune .seg button.on { background: #fff3d1; color: #1d0e00; border-color: #fff; font-weight: 800; text-shadow: none; }
#controls .ct-tune input[type=range] { -webkit-appearance: none; appearance: none; flex: 1; min-width: 0; height: 18px; margin: 0; border: 1px solid rgba(255, 255, 255, 0.85); border-radius: 0; cursor: pointer;
  background: linear-gradient(0deg, #6a0c00, #d24a00 55%, #ffb43a) 0 0 / var(--v, 50%) 100% no-repeat, rgba(0, 0, 0, 0.55); }
#controls .ct-tune input[type=range]::-webkit-slider-thumb { -webkit-appearance: none; width: 10px; height: 24px; background: #fff; border: 1px solid #000; border-radius: 0; }
#controls .ct-tune input[type=range]::-moz-range-thumb { width: 10px; height: 24px; background: #fff; border: 1px solid #000; border-radius: 0; }
#controls .ct-tune .set-row.sel input[type=range] { background: linear-gradient(#fff3d1, #fff3d1) 0 0 / var(--v, 50%) 100% no-repeat, rgba(0, 0, 0, 0.75); }
#controls .ct-desc { width: min(1120px, 100%); min-height: 1.4em; margin: 0; padding: 0 14px; font-size: 14px !important; line-height: 1.4 !important; color: var(--ink); text-align: start; text-shadow: 1px 1px 0 #000, 0 0 6px #000; }
#controls .ct-desc:empty { visibility: hidden; }
body.big-text #controls .ct-desc { font-size: 16px !important; }
@media (max-height: 760px) { #controls .ct-tune .set-row { min-height: 38px; padding: 3px 12px; } #controls .ct-tune .seg button { min-height: 28px; padding: 3px 6px; font-size: 13px; } }
@media (max-width: 520px) { #controls .ct-tune .set-row { grid-template-columns: 1fr; row-gap: 6px; } }
/* Quick Setup: the language switch, small, in the screen's top corner (end side: right in both languages, HE-LTR) */
#setup .su-row.su-corner { position: absolute; top: 10px; right: 14px; display: flex; align-items: center; gap: 8px; padding: 4px 8px; border: 0; background: rgba(0, 0, 0, 0.45); z-index: 1; }
#setup .su-row.su-corner .su-label { font-size: 13px; color: var(--ink-dim); }
#setup .su-row.su-corner .su-body { gap: 0; }
#setup .su-row.su-corner .seg button { flex: none; min-height: 28px; padding: 3px 10px; font-size: 13px; }
@media (max-height: 600px) { #setup .su-row.su-corner { top: 4px; right: 8px; } }
@media (prefers-reduced-motion: reduce) { #setup .su-row.su-corner.sel { animation: none; } }`;
