// HUD-2412 (registry row 475; the owner, 23–24.12: "1. on by default 2. how it looks 3. the spells and the items easy to
// use"; the drawing he approved, 24.12). The play HUD:
//  - on from the start (Settings → Display → HUD: On screen / Clean; a profile that had the old default moves once);
//  - top left one small panel: life (a heart), magic (a star), kashes and clovers (and keys and crystals, as before);
//  - bottom right what he holds, with the key that changes it;
//  - bottom centre six fixed places for the spells and the items used by a press: lightning, wind, protection, the
//    conch, the lantern, the meca-penguin, on the keys 5–9 and 0. One press uses it and what he holds stays in his hand.
//    A place shows only what he has; on it: what is still recharging (a dark wedge), what is at work (a gold frame), how
//    many casts his magic is good for or how many he carries. A click or a tap on it uses it too.
//  - on a pad: hold the weapon wheel's button (RT); the places take the d-pad ↑ → ↓ ←, X and Y. A use shuts the wheel.
//  - the four behaviours show for a moment when one is switched (hud.js modeCap); the small map is a choice in Settings.
// (HUD-2512: v251's dark plates are gone: `?hud2412=first` draws them)
// `?hud2412=old`: the interface, the settings and the keys as before.
import { t, getLang } from './i18n.js';
import './text/hud2412.js';
import { keyFor, keyLabel } from '../engine/input.js';
import { keyHtml } from './padglyph.js';
import { LIGHTNING_ICON, WIND_ICON } from './spellsunique.js';
import { GADGET } from './gadgets.js';

export const HUD2412 = typeof location === 'undefined' || !/[?&]hud2412=old\b/.test(location.search);
export const LOOK = typeof location !== 'undefined' && /[?&]hud2412=first\b/.test(location.search) ? 'first' : 'between';
export const QUICK = ['lightning', 'wind', 'protect', 'conch', 'lantern', 'penguin'];
const SPELL = new Set(['lightning', 'wind']);
const PAD_ACT = ['b1', 'b2', 'b3', 'b4', 'attack', 'ball'];   // (with the wheel's button held: ↑ → ↓ ← X Y)
const KEEP = 0.35;        // s a press waits for him to be free (the end of a swing, of a step up)
const WARD_AGAIN = 3;     // s left of the ward from which it may be cast anew (a press before that costs nothing)

// a stored profile, once: the old default (almost nothing on screen) becomes the new one, the small map off with it; who
// had chosen "Always on" keeps the small map. What was there is kept beside it, for ?hud2412=old
export function hudSettings(s) {
  if (HUD2412) {
    if (s.hud24) return false;
    s.hud24 = { hud: s.hud, minimap: s.minimap };
    if (s.hud !== 'modern') s.minimap = 'off';
    s.hud = 'modern';
    return true;
  }
  if (!s.hud24) return false;
  s.hud = s.hud24.hud; s.minimap = s.hud24.minimap; delete s.hud24;
  return true;
}

const svg = (inner) => `<svg viewBox="0 0 24 24" aria-hidden="true">${inner}</svg>`;
const ICON = {
  lightning: LIGHTNING_ICON, wind: WIND_ICON,
  protect: svg('<path d="M12 2.2 L20 5 V11.4 C20 16.4 16.6 20 12 21.8 C7.4 20 4 16.4 4 11.4 V5 Z" fill="#2f7fe0" stroke="#d6efff" stroke-width="1.5" stroke-linejoin="round"/><path d="M12 4.6 L17.8 6.6 V11.4 C17.8 15 15.4 17.8 12 19.3 Z" fill="#8fd4ff" opacity="0.75"/>'),
  conch: svg('<path d="M2.6 15.4 C4.4 8 10 3.6 15.6 4.4 C20.4 5.2 22.4 9 21 12.8 C19.4 17.2 13.4 19.8 2.6 15.4 Z" fill="#f6d3bf" stroke="#8a4a3a" stroke-width="1.2" stroke-linejoin="round"/><path d="M12.6 13.4 C14.4 9.4 18 8.4 19.8 9.8 C19.6 13.6 16.6 15.8 12.6 13.4 Z" fill="#d9705c"/><path d="M7.2 9.8 C8.4 11.6 8.6 13.6 8 16.4 M10.8 6.6 C12 8.4 12.2 10.2 11.8 12" fill="none" stroke="#b9745f" stroke-width="1.1" stroke-linecap="round"/>'),
  lantern: svg('<path d="M9 5 C9 1.4 15 1.4 15 5" fill="none" stroke="#e0b25a" stroke-width="1.5"/><path d="M8 5 H16 L17.4 8 H6.6 Z" fill="#e0b25a" stroke="#5a3a10" stroke-width="0.9" stroke-linejoin="round"/><rect x="7.6" y="8" width="8.8" height="10.4" fill="#fff0b8" stroke="#5a3a10" stroke-width="0.9"/><path d="M12 10.2 C14 12.6 14 14 12 16.4 C10 14 10 12.6 12 10.2 Z" fill="#ff9a2a"/><rect x="6.4" y="18.4" width="11.2" height="3" rx="0.8" fill="#e0b25a" stroke="#5a3a10" stroke-width="0.9"/>'),
  penguin: svg('<ellipse cx="12" cy="13.6" rx="6.4" ry="7.6" fill="#2b313c" stroke="#aeb8c6" stroke-width="0.9"/><circle cx="12" cy="6.4" r="4.4" fill="#2b313c" stroke="#aeb8c6" stroke-width="0.9"/><ellipse cx="12" cy="15" rx="4" ry="5.4" fill="#f4f1e8"/><path d="M10 7.4 H14 L12 10 Z" fill="#f0902a"/><circle cx="10.4" cy="5.8" r="0.9" fill="#fff"/><circle cx="13.6" cy="5.8" r="0.9" fill="#fff"/><path d="M7.6 21.4 H11 M13 21.4 H16.4" stroke="#f0902a" stroke-width="1.8" stroke-linecap="round"/>'),
};
const uri = (s) => `url("data:image/svg+xml,${encodeURIComponent(s)}")`;
const HEART = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 21 C4 15 2 11 2 7.8 C2 4.6 4.4 2.6 7 2.6 C9.2 2.6 11 3.8 12 5.8 C13 3.8 14.8 2.6 17 2.6 C19.6 2.6 22 4.6 22 7.8 C22 11 20 15 12 21 Z" fill="#ff5a68" stroke="#4a0a12" stroke-width="1.4"/></svg>';
const STAR = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24"><path d="M12 1.6 L14.6 9.4 L22.4 12 L14.6 14.6 L12 22.4 L9.4 14.6 L1.6 12 L9.4 9.4 Z" fill="#6cc0ff" stroke="#0c2c56" stroke-width="1.3"/></svg>';

// v251's own look (?hud2412=first)
const FIRST = `
body.hud2412 #behaviour { display: none; }
body.hud2412 #stats { gap: 7px; padding: 10px 14px 8px 38px; background: rgba(8, 16, 26, 0.6); border-left: 3px solid var(--accent); border-radius: 4px 12px 12px 4px; }
body.hud2412 #stats::before, body.hud2412 #stats::after { content: ''; position: absolute; left: 11px; width: 17px; height: 17px; background: center / contain no-repeat; }
body.hud2412 #stats::before { top: 7px; background-image: ${uri(HEART)}; }
body.hud2412 #stats::after { top: 26px; background-image: ${uri(STAR)}; }
body.hud2412 .bar { width: min(176px, 34vw); height: 12px; border: 1px solid rgba(255, 255, 255, 0.28); }
body.hud2412 #magicbar { height: 11px; }
body.hud2412 .counters { gap: 12px; margin: 0; font-size: 16px; }
body.hud2412 .counters #coins { order: -1; }
body.hud2412 .ctr svg { width: 19px; height: 19px; }
body.hud2412 #weapon { height: 44px; padding: 0 14px 0 12px; border: 0; border-right: 3px solid var(--accent); border-radius: 12px 4px 4px 12px; background: rgba(8, 16, 26, 0.68); font-size: 15px; font-weight: 600; }
body.hud2412 #weapon .ico { font-size: 22px; width: 26px; }
body.hud2412 #weapon .cap kbd { margin: 0; font-size: 12px; min-width: 20px; padding: 0 5px; }
body.hud2412 #weapon .strip, body.hud2412 #weapon .alt { position: absolute; right: 0; bottom: calc(100% + 10px); height: 26px; margin: 0; padding: 0 7px; border: 0; border-radius: 8px; background-color: rgba(8, 16, 26, 0.68); white-space: nowrap; line-height: 26px; }
body.hud2412 #weapon .alt { bottom: calc(100% + 40px); display: block; opacity: 0.92; }
body.hud2412 #weapon .alt:empty { display: none; }
body.hud2412 #minimap { bottom: 142px; }
body.hud2412:not(.ui613b) #modecap, body.hud2412:not(.hud-lba) #modecap { bottom: 16px; }
`;
// HUD-2512 (row 547; the owner on v251: "I did not like the new HUD; something closer to the one before, something in
// between"): the look of the old HUD, smaller and without its names, with the six places beside it in the same dress
const BETWEEN = `
/* four quiet things in the corners, no dark plates: the bars and the counters stand free as they did */
body.hud2412 #stats { padding-left: 22px; }
body.hud2412 #stats::before, body.hud2412 #stats::after { content: ''; position: absolute; left: 0; width: 16px; height: 16px; background: center / contain no-repeat; filter: drop-shadow(0 1px 1px rgba(0, 0, 0, 0.8)); }
body.hud2412 #stats::before { top: 1px; background-image: ${uri(HEART)}; }
body.hud2412 #stats::after { top: 22px; background-image: ${uri(STAR)}; }
body.hud2412 .bar { width: min(210px, 38vw); height: 14px; box-sizing: content-box; }
body.hud2412 #magicbar { height: 10px; }
body.hud2412 .counters { margin-top: 3px; } body.hud2412 .counters #coins { order: -1; }
/* what he holds: the old pill, its key at the end; the swap's words above it */
body.hud2412 #weapon .cap kbd { margin: 0; font-size: 11px; min-width: 18px; padding: 0 4px; opacity: 0.85; }
body.hud2412 #weapon .alt { position: absolute; right: 4px; bottom: calc(100% + 8px); white-space: nowrap; opacity: 0.95; text-shadow: 0 1px 2px #000, 0 0 3px #000; } body.hud2412 #weapon .alt:empty { display: none; }
body.hud2412 #minimap { bottom: 86px; }
/* the behaviours: the old row, small, the name on the one in use */
body.hud2412 #hud.busy #behaviour, body.hud2412:has(.screen:not(.hidden)) #behaviour { visibility: hidden; }   /* (over the Holomap, in a talk, in the menus: aside, as the rest) */
body.hud2412:not(.beh-cross) #behaviour { gap: 5px; align-items: flex-end; }
body.hud2412:not(.beh-cross) .beh { width: 40px; height: 40px; box-sizing: border-box; padding: 0; border-width: 1px; border-radius: 10px; opacity: 0.72; display: flex; align-items: center; justify-content: center; }
body.hud2412:not(.beh-cross) .beh .ico { width: 24px; height: 24px; margin: 0; } body.hud2412:not(.beh-cross) .beh .lbl { display: none; }
body.hud2412:not(.beh-cross) .beh .k { top: 1px; inset-inline-start: 3px; font-size: 9px; }
body.hud2412:not(.beh-cross) .beh.on { opacity: 1; transform: none; box-shadow: 0 0 8px rgba(255, 207, 74, 0.35); }
body.hud2412:not(.beh-cross) #modecap { bottom: 66px; }
`;
const BETWEEN_BAR = `
/* the six places in the same small size: faint until one is used, at work, recharging, new, or a fight is on */
#quickbar { bottom: 16px; gap: 5px; opacity: 0.8; transition: opacity 0.4s; } #quickbar.awake, #quickbar:hover { opacity: 1; transition: opacity 0.12s; }
.qslot { width: 40px; height: 40px; border-width: 1px; border-color: var(--line); border-radius: 10px; background: var(--panel); }
.qslot .qi, .qslot .qi svg { width: 24px !important; height: 24px !important; }
.qslot .qk { left: 2px; top: 1px; } .qslot .qk kbd { min-width: 0; padding: 0; font-size: 10px; border: 0; background: none; box-shadow: none; color: #fff; text-shadow: 0 1px 2px #000, 0 0 2px #000; }
/* (a pad's signs, up while RT is held, over the places: inside them they hid the pictures) */
.qslot .qk:has(kbd.pg) { left: 50%; top: -31px; transform: translateX(-50%); } .qslot .qk kbd.pg { font-size: 19px; }
.qslot .qn { font-size: 11px; right: 3px; bottom: 1px; }
.qslot .qc { border-radius: 9px; }
.qslot.on { border-color: var(--accent); box-shadow: 0 0 8px rgba(255, 207, 74, 0.4); }
body.big-text .qslot .qn { font-size: 13px; } body.big-text .qslot .qk kbd { font-size: 11px; } body.big-text.hud2412 #weapon { font-size: 16px; }
@media (max-width: 760px) { body.hud2412 #behaviour { display: none; } body.hud2412:not(.beh-cross) #modecap { bottom: 66px; } }
@media (pointer: coarse) { body.hud2412 #behaviour { display: none; } #quickbar { opacity: 0.85; } .qslot { width: 44px; height: 44px; } }
@media (pointer: coarse) and (max-width: 640px) { .qslot { width: 42px; height: 42px; } }
`;

const CSS = `
body.mm-off #minimap { display: none; }
/* (out of play it steps aside, as the prompt and what he holds do; in a talk it comes up for a moment when a value changes) */
body.hud2412 #hud.busy #stats:not(.show), body.hud2412:has(.screen:not(.hidden)) #stats { visibility: hidden; }
#quickbar { position: absolute; left: 50%; bottom: 14px; transform: translateX(-50%); display: none; align-items: center; gap: 6px; direction: ltr; }
body.hud2412 #quickbar.any { display: flex; }
#hud.busy #quickbar, body.found-on #quickbar { opacity: 0; pointer-events: none; }
#quickbar .lead { min-width: 0; margin-right: 2px; } #quickbar .lead:empty { display: none; } #quickbar .lead kbd { margin: 0; }
.qslot { position: relative; width: 50px; height: 50px; padding: 0; border: 2px solid rgba(255, 255, 255, 0.24); border-radius: 11px; background: rgba(8, 16, 26, 0.68); color: #fff; pointer-events: auto; cursor: pointer; display: flex; align-items: center; justify-content: center; font-family: inherit; touch-action: none; overflow: visible; }
.qslot.none { display: none; }
.qslot .qi { width: 30px; height: 30px; display: block; }
.qslot .qi svg { width: 30px !important; height: 30px !important; display: block; vertical-align: 0 !important; }
.qslot .qk { position: absolute; left: -5px; top: -8px; line-height: 1; } .qslot .qk:empty { display: none; }
.qslot .qk kbd { margin: 0; min-width: 17px; padding: 1px 4px; font-size: 11px; line-height: 1.25; border-radius: 4px; box-shadow: 0 1px 3px rgba(0, 0, 0, 0.7); }
.qslot .qn { position: absolute; right: 2px; bottom: 0; font-size: 13px; font-weight: 800; line-height: 1.2; color: #a9dcff; text-shadow: 0 0 3px #000, 0 1px 2px #000, 1px 0 1px #000; } .qslot .qn:empty { display: none; }
.qslot[data-q="penguin"] .qn { color: #ffe9a8; }
.qslot .qc { position: absolute; inset: 0; border-radius: 9px; display: none; background: conic-gradient(rgba(0, 0, 0, 0.72) var(--k, 0%), transparent 0); }
.qslot.cool .qc { display: block; }
.qslot.on { border-color: var(--accent); box-shadow: 0 0 10px rgba(255, 207, 74, 0.45); }
.qslot.out .qi { opacity: 0.35; filter: grayscale(0.7); } .qslot.out .qn { color: #ff8a7a; }
.qslot.hit { animation: qhit 0.28s ease-out; } .qslot.no { animation: qno 0.28s linear; } .qslot.new { animation: qnew 0.9s ease-in-out 4; }
@keyframes qhit { 40% { transform: scale(1.16); border-color: #fff; } }
@keyframes qno { 25% { transform: translateX(-4px); } 75% { transform: translateX(4px); } }
@keyframes qnew { 50% { transform: translateY(-5px); border-color: var(--accent); box-shadow: 0 0 16px rgba(255, 207, 74, 0.8); } }
body.big-text .qslot .qn { font-size: 15px; } body.big-text .qslot .qk kbd { font-size: 13px; } body.big-text.hud2412 #weapon { font-size: 17px; } body.big-text.hud2412 .counters { font-size: 18px; }
@media (max-width: 1000px) { body.hud2412:not(.hud-lba) #modecap { bottom: 78px; } }
@media (pointer: coarse) {
  body.hud2412 #quickbar { bottom: 8px; } .qslot { width: 46px; height: 46px; }
  body.hud2412.ui613b:not(.hud-lba):not(.beh-cross) #modecap { left: 16px; bottom: 212px; }
}
@media (pointer: coarse) and (max-height: 480px) and (min-width: 641px) { body.hud2412.ui613 #tip { top: 100px; } }
@media (pointer: coarse) and (max-width: 640px) {
  .qslot { width: 42px; height: 42px; } #quickbar { gap: 5px; }
  body.hud2412 #weapon { bottom: 256px; height: 34px; font-size: 13px; }
  body.hud2412:not(.hud-lba) #prompt { bottom: 300px; }
  body.hud2412 #weapon .alt { display: none; }
}`;

// how each is used, wherever the game tells it: the old lines ("R until it is in your hand", "use it from the inventory")
// name the place's own key now. hud.js toast() asks here; inventory.js quickCard()
const HOW = { p190_how_lightning: 'lightning', sp_c4_toast_mites: 'lightning', sp_how_wind: 'wind', sp_l_toast_ridge: 'wind', p190_how_protect: 'protect', p190_how_conch: 'conch', p190_how_lantern: 'lantern', p190_how_penguin: 'penguin' };
export function quickToast(hud, key, vars) {
  const id = HUD2412 && HOW[key]; if (!id) return [key, vars];
  if (hud.game.input?.lastDevice === 'touch') return ['q24_touch', { n: t('it_' + id) }];
  if (!keyFor('q' + (QUICK.indexOf(id) + 1))) return [key, vars];   // (he gave that key to something else: the old way is told)
  return ['q24_' + key, { q: hud.kref('q' + (QUICK.indexOf(id) + 1)) }];
}
export function quickCard(id, KG, touch) {
  const i = HUD2412 ? QUICK.indexOf(id) : -1;
  return i < 0 || !touch && !keyFor('q' + (i + 1)) ? '' : touch ? t('q24_card_touch') : t('q24_card', { q: KG('q' + (i + 1)) });
}

const QKEY = QUICK.map((_, i) => 'q' + (i + 1));
export class QuickBar {
  constructor(game) {
    this.game = game; this.shut = false; this.pend = null; this.had = null;
    // Settings' rows: the new HUD first, under its new names; the small map's Off only with it
    if (typeof document !== 'undefined') {
      const seg = document.querySelector('[data-setting="hud"]'), off = document.querySelector('[data-setting="minimap"] [data-v="off"]');
      if (!HUD2412) off?.remove();
      else if (seg) { for (const v of ['modern', 'lba']) seg.querySelector(`[data-v="${v}"]`).dataset.i18n = 'hud24_' + v; seg.prepend(seg.querySelector('[data-v="modern"]')); }
    }
    if (!HUD2412 || typeof document === 'undefined') return;
    const st = document.createElement('style'); st.textContent = LOOK === 'first' ? FIRST + CSS : BETWEEN + CSS + BETWEEN_BAR; document.head.appendChild(st);
    const el = this.el = document.createElement('div'); el.id = 'quickbar';
    this.lead = document.createElement('span'); this.lead.className = 'lead'; el.appendChild(this.lead);
    this.slots = QUICK.map((id, i) => {
      const b = document.createElement('button'); b.type = 'button'; b.tabIndex = -1; b.className = 'qslot none'; b.dataset.q = id;
      b.innerHTML = `<span class="qi">${ICON[id]}</span><span class="qc"></span><span class="qn"></span><span class="qk"></span>`;
      // (a tap or a click uses it; the press never reaches the picture behind it, where it would strike)
      b.addEventListener('pointerdown', (e) => { e.preventDefault(); e.stopPropagation(); if (this.game.state === 'play') this.use(i); });
      b.addEventListener('animationend', () => b.classList.remove('hit', 'no', 'new'));
      el.appendChild(b);
      return { id, b, n: b.querySelector('.qn'), k: b.querySelector('.qk'), was: {} };
    });
    document.getElementById('hud').appendChild(el);
  }
  // Settings → HUD and Minimap (main.js applySettings)
  style(s) {
    const on = HUD2412 && s.hud !== 'lba';
    document.body.classList.toggle('hud2412', on);
    document.body.classList.toggle('mm-off', on && s.minimap === 'off');
  }

  has(id) {
    const h = this.game.hero, a = h?.arms;
    if (!a || h.body === 'zoe' || h.body === 'worker') return false;
    return SPELL.has(id) ? !!h.combat?.has(id) : id === 'penguin' ? a.penguins > 0 || !!this.game.gadgets.penguin : !!a[id];
  }
  // how many more: casts his magic is good for, penguins carried; null where nothing is spent
  left(id) {
    const g = this.game, h = g.hero;
    if (id === 'penguin') return h.arms.penguins | 0;
    const mp = id === 'protect' ? GADGET.protect.mp : SPELL.has(id) ? g.weapons.def(id).mp : 0;
    return mp ? Math.floor(h.mp / mp) : null;
  }
  // 0..1 still to recharge, and 0..1 of what is at work now
  cool(id) {
    const g = this.game;
    if (SPELL.has(id)) return g.hero.combat.shotCool / (g.weapons.def(id).cool || 1);
    return id === 'conch' ? g.gadgets.conchCool / GADGET.conch.cool : 0;
  }
  live(id) {
    const G = this.game.gadgets;
    return id === 'lantern' ? !!this.game.hero.arms.lanternOn : id === 'protect' ? G.protectT > 0 : id === 'penguin' ? !!G.penguin : id === 'conch' ? G.conchT > 0 : false;
  }

  // the keys of this step (main.js updatePlay, before the weapon wheel). True: the wheel stays shut (a place was used with
  // its button held, until the button is let go)
  keys(input) {
    if (!this.el) return false;
    const pad = input.lastDevice === 'pad', held = input.down('weapons');
    if (!held) this.shut = false;
    for (let i = 0; i < QUICK.length; i++) {
      let hit = input.pressed('q' + (i + 1));
      if (pad && held && !this.shut && this.has(QUICK[i]) && input.pressed(PAD_ACT[i])) { hit = true; this.shut = true; this.game.hud.wselPick = this.game.hero.combat.weapon; }
      if (hit) this.use(i);
    }
    // (with the wheel's button held those buttons are the places' alone: no behaviour, no blow, no ball)
    if (pad && held && this.any) for (const a of PAD_ACT) if (input.pressed(a)) input.prev.add(a);
    if (this.pend) this.tryPend();
    return this.shut;
  }

  use(i) {
    const id = QUICK[i], g = this.game, h = g.hero, C = h?.combat;
    if (!this.has(id) || h.dead) return false;
    const no = (snd) => { if (snd) g.audio.play(snd); this.mark(i, 'no'); return false; };
    if (SPELL.has(id)) {
      const short = g.weapons.short(id);
      if (short) { g.hud.toast(short); return no('deny'); }
      if (C.shotCool > KEEP) return no('notReady');
      this.mark(i, 'hit');
      // (the lightning with nobody in reach spends nothing: the place shakes and it is said, so that the press isn't lost on him)
      C.quickCast(id, KEEP, (late) => { this.mark(i, 'no'); if (id === 'lightning' && !late) g.hud.toast('q24_far'); });
      return true;
    }
    if (id === 'protect' && g.gadgets.protectT > WARD_AGAIN) return no('notReady');
    this.pend = { i, id, t: g.time + KEEP };
    return this.tryPend();
  }
  tryPend() {
    const P = this.pend, g = this.game, h = g.hero;
    if (g.time > P.t) { this.pend = null; this.mark(P.i, 'no'); return false; }
    if (h.dead || g.trans || h.actT > 0 || h.hurtT > 0.15 || h.hiding || h.steer || g.heroHold || h.combat.busy || !h.onGround && P.id !== 'lantern' && P.id !== 'protect') return false;
    this.pend = null;
    const ok = g.gadgets.use(P.id);
    this.mark(P.i, ok ? 'hit' : 'no');
    if (ok) g.dirty = true;
    return !!ok;
  }
  mark(i, cls) { const b = this.slots?.[i]?.b; if (!b) return; this.wake = this.game.time + (cls === 'new' ? 6 : 2.5); b.classList.remove('hit', 'no', 'new'); void b.offsetWidth; b.classList.add(cls); }

  // each step of play, after the panel's own values: written only where something changed
  draw() {
    if (!this.el || !document.body.classList.contains('hud2412')) return;
    const g = this.game, I = g.input, dev = I.lastDevice, held = dev === 'pad' && I.down('weapons') && !this.shut;
    let any = false; for (const id of QUICK) any = this.has(id) || any;
    this.any = any;
    if (this._any !== this.any) { this._any = this.any; this.el.classList.toggle('any', this.any); }
    // (nothing new made each step: the caps are drawn again only when the language, the device, the held button or a key changed)
    const C = this._cap ||= { q: [] }, lang = getLang(), sty = I.style?.() || '';
    let fresh = C.lang !== lang || C.dev !== dev || C.held !== held || C.sty !== sty;
    for (let i = 0; i < QKEY.length; i++) { const k = keyFor(QKEY[i]); if (C.q[i] !== k) { C.q[i] = k; fresh = true; } }
    if (fresh) {
      C.lang = lang; C.dev = dev; C.held = held; C.sty = sty;
      this.lead.innerHTML = dev === 'pad' ? keyHtml(I, 'weapons') : '';
      for (const s of this.slots) { const nm = t('it_' + s.id); s.b.title = nm; s.b.setAttribute('aria-label', nm); }
      this.slots.forEach((s, i) => { const c = keyFor('q' + (i + 1)); s.k.innerHTML = dev === 'pad' ? (held ? keyHtml(I, PAD_ACT[i]) : '') : dev === 'touch' || !c ? '' : `<kbd>${keyLabel(c)}</kbd>`; });
    }
    for (const s of this.slots) {
      const own = this.has(s.id), W = s.was;
      if (W.own !== own) {
        W.own = own; s.b.classList.toggle('none', !own);
        if (own && this.had && !this.had.has(s.id)) this.mark(this.slots.indexOf(s), 'new');
      }
      if (!own) continue;
      const left = this.left(s.id), k = Math.ceil(Math.max(0, Math.min(1, this.cool(s.id))) * 20) * 5, on = this.live(s.id);
      if (W.left !== left) { W.left = left; s.n.textContent = left === null ? '' : String(left); s.b.classList.toggle('out', left === 0); }
      if (W.k !== k) { W.k = k; s.b.classList.toggle('cool', k > 0); s.b.style.setProperty('--k', k + '%'); }
      if (W.on !== on) { W.on = on; s.b.classList.toggle('on', on); }
    }
    // (HUD-2512: faint while nothing happens)
    const C2 = g.hero.combat, now = g.time;
    if (held || C2?.busy || g.targeting?.lock || g.combat > 0.3 || this.slots.some((s) => s.was.own && (s.was.k > 0 || s.was.on))) this.wake = now + 2.5;
    const up = now < (this.wake || 0); if (this._up !== up) { this._up = up; this.el.classList.toggle('awake', up); }
    this.had ||= new Set(); for (const s of this.slots) if (s.was.own) this.had.add(s.id);
  }
  // another save, a new game: what he has now is no news
  reset() { this.wake = 0; this.had = null; this.pend = null; this.shut = false; }
}
