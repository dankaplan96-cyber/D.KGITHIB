// DOM-based HUD: stats, behaviour selector, prompts, toasts, dialogue,
// shop, minimap and the full-screen Holomap.
import { t, getLang, keyHints, hintLine, STR } from './i18n.js';
import { BEHAVIOURS } from './actors.js';
import { Color, Vector3 } from 'three';
import { WEAPON_INFO } from './combat.js';
import { SPELLS613 } from './spells613.js';
import { ballIcon, SWORD_ICON } from './equiplook.js';
import { SPELLSUNIQUE, LIGHTNING_ICON, WIND_ICON } from './spellsunique.js';   // (SPELLS-UNIQUE-2112: the spells' own drawn icons)
import { keyFor, keyLabel, keysFor, PAD_CTRL, PAD1412 } from '../engine/input.js';
import { keyHtml, Glyphs, padGlyph } from './padglyph.js';   // (CONTROLS-157: the pad's buttons as glyphs)
import { regionOf, planetOf, PLANETS } from './travel.js';
import { mapBuilder, regionPlaces, roomName, palOf, HOLONAMES, NAMED_DOORS } from './mapdraw.js';
import { stage, lookOf, TURN } from './itemlook.js';
import { splitLead } from './inventory.js';   // (ANSWERS-269: openShow's line, the inventory's first sentence)
import { TOOL_IDS, LANCE } from './tools.js';
import { ITEMS, coldLance, forkHears } from './items2312.js';   // (ITEMS-2312: the joined tools)
import './text/wswitch.js';   // (WEAPON-SWITCH: the pill's key hint)
import './text/modes.js';   // (BEHAVIOUR-MODES: the mode caption)
import { narrOf } from '../engine/voice.js';   // (NAMETAG-1812: a sign the Dino-Fly reads in Twinsen's box shows no name)
import { FLOW613A } from './hint613.js';   // (FLOW-613 wave 1b: the arrow and the panel's timed return off)
import { HUD2412, quickToast } from './quickbar2412.js';
import { HUD310 } from './hud310.js';   // (HUD-310: the goal panel over dark rooms: css/style.css body.hud310)
import { UI613, UI613B, saysAlready } from './ui613.js';   // (UI-613: nothing said twice, nothing overlapping: ui613.js)

const $ = (s) => document.querySelector(s);
// DPAD-278 (P249, the user's photo of the pad HUD 30.11: "design it like the controller itself"): with a pad in use the
// Always-on HUD's behaviour bar is the d-pad's cross, each behaviour on the arm that picks it (input.js PAD_CTRL b1–b4),
// the d-pad drawn as on the controls page's pad drawing (ORDER-90), the arm of the one in use lit and its name under
// the cross; the hold-LT behaviour menu's four boxes the same way (behmenu.js). The keyboard keeps the row with 1–4,
// touch its own. ?dpad278=old: the rows on a pad too, as before.
const DPAD_OLD = typeof location !== 'undefined' && new URLSearchParams(location.search).get('dpad278') === 'old';
// WEAPON-SWITCH / POCKET-SET: the weapon pill's strip and the pocket set's dial (their own rules, added once)
let hudStyled = false;
function addHudStyle() {
  if (hudStyled || typeof document === 'undefined') return;
  hudStyled = true;
  const st = document.createElement('style');
  st.textContent = `
#weapon .strip { display: inline-flex; gap: 3px; align-items: center; padding-inline-end: 6px; margin-inline-end: 2px; border-inline-end: 1px solid rgba(255,255,255,0.25); }
#weapon .strip i { font-style: normal; font-size: 13px; width: 18px; height: 18px; display: inline-flex; align-items: center; justify-content: center; border-radius: 50%; opacity: 0.45; }
#weapon .strip i svg { width: 14px; height: 14px; }
#weapon .strip i.on { opacity: 1; background: rgba(255, 210, 58, 0.25); box-shadow: 0 0 0 1px #ffd23a; }
#weapon .strip i.nx { opacity: 0.8; box-shadow: 0 0 0 1px rgba(255,255,255,0.55); }
#weapon .alt { background: linear-gradient(90deg, rgba(255,210,58,0.35) calc(var(--hold, 0) * 100%), transparent 0); border-radius: 4px; padding: 0 3px; }
#weapon .meter { display: inline-flex; align-items: center; gap: 4px; }
#weapon .meter svg { display: block; }
#weapon .meter .face { stroke: rgba(240, 230, 200, 0.35); }
#weapon .meter .hot { stroke: rgba(255, 120, 70, 0.55); }
#weapon .meter .ndl { stroke: #ff5a3a; }
#weapon .meter circle { fill: #ffe8a0; }
#weapon .meter.lit .face { stroke: rgba(255, 232, 160, 0.95); }
#weapon .meter b { font-size: 12px; font-weight: 800; color: #ffe8a0; min-width: 4ch; }
#modecap { position: absolute; bottom: 104px; left: 16px; display: flex; align-items: center; gap: 8px; padding-block: 4px; padding-inline: 6px 12px; background: var(--panel); border: 1px solid var(--line); border-radius: 10px; font-weight: 500; color: #fff; text-shadow: 0 1px 2px #000; pointer-events: none; opacity: 0; transform: translateY(6px); transition: opacity 0.3s, transform 0.3s; white-space: nowrap; }
#modecap.show { opacity: 1; transform: none; transition: opacity 0.12s, transform 0.12s; }
#modecap .ico { display: block; width: 28px; height: 28px; background-size: contain; background-repeat: no-repeat; background-position: center; }
#modecap b { font-size: 16px; color: var(--accent); letter-spacing: 0.02em; }
#modecap .mk { font-size: 14px; opacity: 0.95; }
#modecap .mk kbd { margin-inline-end: 3px; }
body.hud-lba #modecap { bottom: 18px; border-radius: 0; background: rgba(0, 0, 0, 0.72); border: 1px solid rgba(255, 255, 255, 0.85); }
#hud.busy #modecap, body.found-on #modecap { opacity: 0; transition: none; }
body.big-text #modecap b { font-size: 19px; } body.big-text #modecap .mk { font-size: 17px; }`;
  document.head.appendChild(st);
}

// the Holomap's regions and planets (CONNECT, VP-9)
const MODE_COLOR = { ferry: '#5ab0ff', glider: '#ffd860', shuttle: '#ff9ad0', ship: '#ffffff' };
// where each place sits on the planet's little globe before PLANETS-2412 (unit radius; Zeelich's islands round its spaceport island)
const PLANET_POS = { citadel: [-0.38, 0.22], desert: [0.42, 0.42], hamalayi: [0.08, -0.56], zeelich: [0, 0], ballastra: [-0.2, 0.42], bl_arches: [0.05, -0.02], bl_gardens: [0.3, -0.42], p68: [-0.62, -0.3] };   // (#68: Principal Island, drawn only with ?principal68=1: travel.js PLANETS)   // (EXP-2: Ballastra's three areas)
PLANETS.zeelich.slice(1).forEach((id, i, a) => { const ang = (i / a.length) * Math.PI * 2 - Math.PI / 2; PLANET_POS[id] = [Math.cos(ang) * 0.66, Math.sin(ang) * 0.66]; });
// PLANETS-2412 (row 509; the owner 24.12: "and the game's Holomap by it too"): the planets as in LBA, [latitude, longitude,
// how high: 1 on the ball]: the same table as the star map's (src/boot/globe2412.js PLACES, which says why; tests/title2412.mjs
// holds the two together). The small globe is glass, turned to where he is; what lies behind shows through it, fainter
const PLANETS2412 = typeof location === 'undefined' || !/[?&]planets2412=old\b/.test(location.search);
export const PLANET_AT = {
  citadel: [-52, 218], desert: [-90, 188], hamalayi: [4, 172], p68: [-31, 122], ballastra: [-35, 10], bl_arches: [0, -8], bl_gardens: [34, 12], zeelich: [-3, 196], isle_otringal: [34, 256], isle_knartas: [-47, 155],
  isle_mosquibee: [-35, 74, 0.87], isle_celebration: [-54, 319], isle_undergas: [-20, 332, 0.87], isle_platform: [62, 58, 0.87], isle_liftdock: [29, 40], isle_orchard: [36, 172], isle_oldwatch: [-16, 236],
};
const PLANET_LOOK = { twinsun: ['#1f6d99', '#0a2a44', '#8fdcff'], zeelich: ['#9a6a9c', '#3c2044', '#f0c0ee'], ballastra: ['#8a7a42', '#352c14', '#ffe6a0'] };
const globe2412 = (region) => {   // the turn that brings the region near the middle (not quite: what lies about it stays in sight)
  const [a, b] = PLANET_AT[region] || [0, 0], x = (a * 0.62 * Math.PI) / 180, y = (b * Math.PI) / 180, sx = Math.sin(x), cx = Math.cos(x);
  return (la, lo, r = 1) => { const p = (la * Math.PI) / 180, q = (lo * Math.PI) / 180 - y, X = Math.cos(p) * Math.sin(q), Y = Math.sin(p), Z = Math.cos(p) * Math.cos(q); return [X * r, -(Y * cx - Z * sx) * r, (Y * sx + Z * cx) * r]; };
};
const REGION_NAME = (r) => ({ citadel: 'map_citadel', desert: 'map_desert', hamalayi: 'map_hamalayi', zeelich: 'isle_zeelich', ballastra: 'map_bl_harbor', bl_arches: 'map_bl_arches', bl_gardens: 'map_bl_gardens', p68: 'map_p68' }[r] || r);   // (EXP-2: Ballastra's areas)
const SHORT_NAME = (r) => ({ p68: 'map_p68_s', citadel: 'map_citadel_s', desert: 'map_desert_s', hamalayi: 'map_hamalayi_s', zeelich: 'map_zeelich_s', ballastra: 'map_bl_harbor', bl_arches: 'map_bl_arches', bl_gardens: 'map_bl_gardens' }[r] || r);

// CLAR-2 (the user: "still a lot of unnecessary text on screen"; LBA2 shows almost none). The objective panel comes up
// for a few seconds when the goal changes, then steps aside; it stays in the pause menu, the Holomap and the journal.
// A count in the goal ("(2/3)") is progress, told by its own short toast: it does not bring the panel back.
const OBJ_SHOW = 5;          // seconds of play the panel stays up after a new goal
export const OBJ613 = !/[?&]obj613=old\b/.test(location.search);
const OBJ_IDLE = 20, OBJ_AGAIN = 45;   // (OBJ-613) s of play without progress before the panel comes back, and between its returns after that
const MODE_SHOW = 2.0;       // BEHAVIOUR-MODES: s of play the mode caption stays up after a switch
const PROMPT_DWELL = 0.15;   // a target must stay in reach this long before its prompt shows (no flicker walking past)
const RUN_SPEED = 3.6;       // (Hero: faster than this is the run) running past things shows no prompt
const goalOf = (html) => {
  const d = document.createElement('div'); d.innerHTML = html || '';
  const b = d.querySelector('b');
  return (b || d).textContent.replace(/\s*\(\d+\s*\/\s*\d+\)/g, '').replace(/\s+/g, ' ').trim();
};

// CONTROLS-157: a key named in a toast (hud.kref): reads as the key's name in the device in use
class KeyRef {
  constructor(hud, a) { this.hud = hud; this.a = a; }
  toString() { return this.hud.key(this.a); }
}

const NT1812 = typeof location === 'undefined' || !/[?&]nametag1812=old\b/.test(location.search);

export class HUD {
  constructor(game) {
    this.game = game;
    this.el = $('#hud');
    document.body.classList.toggle('hud310', HUD310);
    this.toastEl = $('#toast');
    this.promptEl = $('#prompt');
    this.toasts = [];
    this.mini = $('#minimap');
    this.miniCtx = this.mini.getContext('2d');
    this.holo = $('#holomap canvas');
    this.holoCtx = this.holo.getContext('2d');
    this.dialog = { el: $('#dialog'), name: $('#dialog .name'), text: $('#dialog .text'), lines: [], i: 0, shown: 0, done: null, full: '' };
    this.dialog.el.addEventListener('click', () => this.advance());
    this._buildBehaviourBar();
    this._wireMaps();
  }

  _buildBehaviourBar() {
    const bar = $('#behaviour');
    bar.innerHTML = '';
    BEHAVIOURS.forEach((b, i) => {
      const d = document.createElement('div');
      d.className = 'beh beh-' + b;
      d.dataset.b = b;
      d.dataset.arm = PAD_CTRL['b' + (i + 1)];   // (DPAD-278: the d-pad arm that picks it; its place in the cross)
      d.innerHTML = `<span class="ico"></span><span class="k" data-n="${i}">${i + 1}</span><span class="lbl"></span>`;
      d.addEventListener('click', () => this.game.hero?.setBehaviour(b));
      bar.appendChild(d);
    });
    // (DPAD-278: the d-pad itself, behind the four arms; shown only in the cross)
    const dp = document.createElement('span'); dp.className = 'dpx'; dp.setAttribute('aria-hidden', 'true'); bar.appendChild(dp);
    this._devHints = null;
  }

  // CONTROLS-157: the device in use changed (main.js frame): the hints that stay up follow it at once — the behaviour
  // bar's and the behaviour menu's badges (the keyboard's 1–4, the pad's d-pad arms), the toasts still up, the mode
  // caption; the prompt, the tip panel, the Holomap's line and the menus redraw from the labels on their next frame.
  deviceChanged() {
    this.menuBtn();
    const I = this.game.input, pad = I?.lastDevice === 'pad', st = I?.style?.() || 'xbox', key = (pad ? 'pad:' + st : 'kbd');
    if (this._devHints === key) return;
    this._devHints = key;
    const cross = pad && !DPAD_OLD;   // (DPAD-278: the pad's cross; the keyboard's and touch's row)
    $('#behaviour')?.classList.toggle('cross', cross);
    $('#behmenu')?.classList.toggle('cross', cross);   // (the hold-LT behaviour menu's four boxes too)
    document.body.classList.toggle('beh-cross', cross);
    const ARM = [1, 2, 3, 4].map((n) => PAD_CTRL['b' + n]);
    document.querySelectorAll('#behaviour .beh .k, #behmenu .bbox .bk').forEach((k) => {
      const i = +(k.dataset.n ?? [...k.parentElement.parentElement.children].indexOf(k.parentElement));
      k.dataset.n = i;
      if (pad) k.innerHTML = padGlyph(ARM[i], I.padLabel(ARM[i]), st);
      else k.textContent = String(i + 1);
    });
    for (const d of this.toastEl?.children || []) if (d._tw) this._toastFill(d);
    if (this.modeUntil != null && $('#modecap')?.dataset.b) { this.modeWant = $('#modecap').dataset.b; this._modeRedraw = true; this._modeTick(); this._modeRedraw = false; }
  }

  refreshText() {
    document.querySelectorAll('#behaviour .beh').forEach((d) => { d.querySelector('.lbl').textContent = t('beh_' + d.dataset.b); });
    $('#bossbar span').textContent = t(this._bossName || 'boss_name');
    $('#holomap .title').textContent = t('map_title'); this._holoTitle = null;
    const cl = $('#holomap .close'); cl.textContent = t('map_close_btn'); cl.title = `${keyLabel(keyFor('map'))} / ${keyLabel(keyFor('pause'))}`;
    const lg = $('#holomap .legend'); if (lg) lg.innerHTML = `<span class="lk star">★</span>${t('map_key_goal')} <span class="lk dia">◆</span>${t('map_key_travel')} <span class="lk door">▮</span>${t('map_key_door')}`;
    this._hintTxt = null;
    this._alt = null; this._mTxt = null; this._strip = null;   // (WEAPON-SWITCH: the pill's key hint and names, in the new language / keys)
    this._mbKey = null; this.menuBtn();
  }

  // MENU-BTN (the user, 30.11: a new tester on itch.io "couldn't find the menu in play": there Esc leaves the embedded
  // fullscreen, the browser keeps it). The play HUD's menu button (#pausebtn, top right, both HUD styles) names the menu
  // key that works everywhere: the pause binding that is not Esc (P, or the key it was rebound to; Esc when no other is
  // left), the pad's Menu button on a pad, nothing on touch. Its tooltip and accessible name say the same in the language
  // in use. Called on a device change, a language change and every applySettings (a rebind); writes only on a change.
  menuKeyLabel() {
    const code = keysFor('pause').find((c) => c !== 'Escape') || keysFor('pause')[0] || 'KeyP';
    return keyLabel(code);
  }
  menuBtn() {
    const b = typeof document !== 'undefined' && document.getElementById('pausebtn');
    if (!b) return;
    const I = this.game.input, dev = I?.lastDevice || 'kbd', name = dev === 'pad' ? this.key('pause') : this.menuKeyLabel();
    const key = dev + '|' + name + '|' + getLang();
    if (key === this._mbKey) return;
    this._mbKey = key;
    const k = b.querySelector('.mb-key');
    if (k) {
      if (dev === 'pad') k.innerHTML = keyHtml(I, 'pause');
      else { const kb = document.createElement('kbd'); kb.textContent = name; k.replaceChildren(kb); }
      k.classList.toggle('hidden', dev === 'touch');
    }
    const tip = dev === 'touch' ? t('menu_btn_touch') : t('menu_btn', { k: name });
    b.title = tip; b.setAttribute('aria-label', tip);
  }

  show(on) { this.el.classList.toggle('hidden', !on); }

  behaviour(b) {
    // (the Always-on bar: icons and keys for all four, the name only under the one in use)
    document.querySelectorAll('#behaviour .beh').forEach((d) => { const on = d.dataset.b === b; d.classList.toggle('on', on); d.querySelector('.lbl').style.visibility = on ? '' : 'hidden'; });
  }
  wheel(on) { $('#behaviour').classList.toggle('wheel', on); }
  // BEHAVIOUR-MODES (P125, the user's pick 24.11, proposals 1+2): after the player switches behaviour, for MODE_SHOW s of
  // play, small at the bottom corner: the behaviour's picture and name (always) and what the action key does in it, in
  // the key in use (Show control tips: Off leaves the key line out). Its clock starts in play: a switch made in the Ctrl
  // menu shows once the menu closes (stats() below). Story-set behaviours (Zoé's search, the escorts) show nothing.
  modeCap(b) { this.modeWant = b; }
  _modeTick() {
    const now = this.game.time ?? 0;
    if (this.modeWant) {
      const b = this.modeWant; this.modeWant = null;
      let el = $('#modecap');
      if (!el) { addHudStyle(); el = document.createElement('div'); el.id = 'modecap'; el.setAttribute('role', 'status'); this.el.appendChild(el); }
      const tips = this.game.settings?.tips !== 'off';
      // (CONTROLS-157: the key's cap, or the pad's button as a glyph; PAD-1412: on a pad Normal's talk and search are B's)
      const I = this.game.input, k = keyHtml(I, PAD1412 && b === 'normal' && I?.lastDevice === 'pad' ? 'interact' : 'action');
      el.innerHTML = `<span class="beh-${b}"><span class="ico"></span></span><b>${t('beh_' + b)}</b>${tips ? `<span class="mk">${keyHints(t('bm_' + b, { k }))}</span>` : ''}`;
      el.dataset.b = b;
      el.dir = getLang() === 'he' ? 'rtl' : 'ltr';   // (ORDER-70: in Hebrew the box reads from the right — picture, name, then what the key does — in the same corner)
      el.classList.add('show');
      if (!this._modeRedraw) this.modeUntil = now + MODE_SHOW;
      return;
    }
    if (this.modeUntil != null && now >= this.modeUntil) { this.modeUntil = null; $('#modecap')?.classList.remove('show'); }
  }
  // the caption up now (tests): { b, text } or null
  get modeShown() { const el = typeof document !== 'undefined' && document.querySelector('#modecap.show'); return el ? { b: el.dataset.b, text: el.textContent, key: !!el.querySelector('kbd') } : null; }

  setStyle(lba) { this.lba = lba; document.body.classList.toggle('hud-lba', lba); }

  // In the LBA HUD the panel only "incrusts" for a few seconds when a value changes
  // (InitIncrustDisp(..., timeout) in the original), or while life is low.
  _incrust(h) {
    const key = [Math.ceil(h.hp), h.coins, h.clovers, h.hasKey, h.smallKeys, h.magicLevel, h.shards.join()].join('|');
    if (this._last !== undefined && key !== this._last) this.incrustT = 3;
    this._last = key;
    this.incrustT = Math.max(0, (this.incrustT || 0) - 1 / 60);
    const show = this.incrustT > 0 || h.hp <= h.maxHp * 0.3 || this.forceStats;
    $('#stats').classList.toggle('show', !!show);
  }

  stats(h) {
    this._incrust(h);
    this._objTick();
    if (this.modeWant || this.modeUntil != null) this._modeTick();
    // (PERF-CPU: the panel is written only when a value it shows changed: a text set every frame, even to the same
    //  value, made the browser recompute the HUD's style and layout every frame)
    const L = (this._sv ??= {}), sh = h.shards;
    let shards = 0; for (let i = 0; i < sh.length; i++) if (sh[i]) shards |= 1 << i;
    if (L.hp === h.hp && L.maxHp === h.maxHp && L.mp === h.mp && L.mpMax === h.mpMax && L.lv === h.magicLevel && L.cl === h.clovers && L.co === h.coins && L.key === h.hasKey && L.sk === h.smallKeys && L.sh === shards) return;
    L.hp = h.hp; L.maxHp = h.maxHp; L.mp = h.mp; L.mpMax = h.mpMax; L.lv = h.magicLevel; L.cl = h.clovers; L.co = h.coins; L.key = h.hasKey; L.sk = h.smallKeys; L.sh = shards;
    $('#lifebar i').style.width = (100 * h.hp) / h.maxHp + '%';
    $('#magicbar i').style.width = (100 * h.mp) / h.mpMax + '%';
    $('#magicbar').dataset.level = h.magicLevel;
    $('#clovers b').textContent = h.clovers;
    $('#coins b').textContent = h.coins;
    $('#keyicon').classList.toggle('hidden', !h.hasKey);
    // (KEYS-CLOVER: the small keys he holds, a round-bowed brass key and their count beside the kashes; a story key keeps
    //  its own icon. The count shows with the panel, as the clovers' and the kashes' do: story/keysclover.js h.smallKeys)
    { const sk = $('#smallkeys'); if (sk) { sk.classList.toggle('hidden', !(h.smallKeys > 0)); sk.querySelector('b').textContent = h.smallKeys | 0; } }
    document.querySelectorAll('#shards i').forEach((e, i) => e.classList.toggle('got', h.shards[i]));
  }

  // the weapon in hand (and the ball's readiness / the pulse tool's recharge)
  weapon(h) {
    const el = $('#weapon'); if (!el) return;
    const c = h.combat, w = c.weapon, g = this.game;
    const wn = this.wpName(h, w);
    // (shown for a moment when the weapon changes; not for the one he already held when play starts or loads)
    if (this._w !== w || this._wn !== wn) { const first = this._w === undefined; this._w = w; this._wn = wn; el.querySelector('.ico').innerHTML = this.wpIcon(h, w); el.querySelector('.name').textContent = wn; if (!first) this.weaponShowT = 2.5; }
    // (the ball's icon in the colour of his level: redrawn when the level changes)
    if (w === 'ball' && this._wl !== h.magicLevel) { this._wl = h.magicLevel; el.querySelector('.ico').innerHTML = this.wpIcon(h, w); }
    // ammunition: darts, the pistol's crystal charge (or its magic cost), the spell's magic cost
    const a = h.arms || {};
    // (EQUIP-2b: the heat flask's carried heat, the seconds it has left; '—' cold)
    const ammo = w === 'blowgun' ? `${a.darts}` : w === 'laser' ? (a.charge > 0 ? `◆${a.charge}` : '✦2') : w === 'lightning' ? '✦3' : w === 'wind' ? '✦2' : w === 'lance' ? `${a.water}/${LANCE.tank}` : w === 'heatflask' ? (a.heat > 0 ? `${Math.ceil(a.heat)}s` : '—') : w === 'coldflask' ? `${a.cold}/6` : '';
    let ae = el.querySelector('.ammo');
    if (!ae) { ae = document.createElement('span'); ae.className = 'ammo'; ae.style.cssText = 'font-weight:800;color:#ffe35a;font-size:13px;min-width:1ch'; el.querySelector('.name').after(ae); }
    if (this._ammo !== ammo) { this._ammo = ammo; ae.textContent = ammo; ae.style.display = ammo ? '' : 'none'; }
    // WEAPON-SWITCH: the swap key and what it gives next ("R ▸ Sword"; held: "R ▸ Magic Ball"), and the hold that goes
    // back to the ball when that is not the next one anyway; in the key in use (LB on a pad, ⇄ on touch, a rebound key
    // by its name). While the pill shows (a change, a fight, the key held, a tool that reads out), never through a
    // whole walk. The strip: what he owns, in the cycle's order, the one in hand lit (a change, or the key held).
    const held = this.swapHeld || 0, nx = c.nextOf(w), GL = new Glyphs(g.input), K = GL.k('swap');   // (ORDER-90: on a pad, the bumper's glyph, not the letters 'LB')
    const showing = (this.weaponShowT || 0) > 0 || held > 0;
    let altTxt = '';
    if (nx && (showing || c.busy || g.targeting?.lock)) {
      if (held > 0 && w !== 'ball') altTxt = t('ws_next', { k: K, w: t('wp_ball') });
      else { altTxt = t('ws_next', { k: K, w: this.wpName(h, nx) }); if (w !== 'ball' && nx !== 'ball' && c.has('ball')) altTxt += ' · ' + t('ws_hold', { k: K, w: t('wp_ball') }); }
    }
    if (this._alt !== altTxt) { this._alt = altTxt; const A = el.querySelector('.alt'); if (GL.list.length) A.innerHTML = GL.fill(altTxt.replace(/[&<>]/g, (ch) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' })[ch])); else A.textContent = altTxt; }
    this.weaponStrip(el, h, showing && !!nx);
    // (HUD-2412: the key that changes what he holds stays on the pill; '' in the old look, by its css)
    if (HUD2412) {
      const dev = g.input?.lastDevice, cap = nx && dev !== 'touch' && !this.lba ? keyHtml(g.input, 'swap') : '';
      if (this._cap !== cap) { this._cap = cap; let ce = el.querySelector('.cap'); if (!ce) { ce = document.createElement('span'); ce.className = 'cap'; el.appendChild(ce); } ce.innerHTML = cap; }
    }
    if (el.style.getPropertyValue('--hold') !== (held > 0 ? held.toFixed(2) : '')) el.style.setProperty('--hold', held > 0 ? held.toFixed(2) : '');
    const r = el.querySelector('.ready');
    const ballOut = h.hasBall && !g.ball.ready;
    r.classList.toggle('out', w === 'ball' && ballOut);
    const shoot = w === 'blowgun' || w === 'laser' || w === 'lightning' || w === 'wind';
    const tool = TOOL_IDS.includes(w) && g.gadgets?.tools;   // (EQUIP-2a/2b: a recharge, an empty tank, a cold flask)
    r.classList.toggle('cool', w === 'pulse' && c.pulseCool > 0 || shoot && (c.shotCool > 0 || !!g.weapons?.short(w)) || !!tool && (tool.cool(w) > 0 || !!tool.short(w)));
    if (w === 'pulse') r.style.setProperty('--k', `${100 * (1 - c.pulseCool / 5)}%`);
    else if (shoot) r.style.setProperty('--k', g.weapons?.short(w) ? '0%' : `${100 * (1 - c.shotCool / (g.weapons?.def(w)?.cool || 1))}%`);
    else if (tool) r.style.setProperty('--k', tool.short(w) ? '0%' : `${100 * (1 - tool.cool(w))}%`);
    r.style.display = w === 'ball' || w === 'pulse' || shoot || tool ? '' : 'none';
    this.weaponShowT = Math.max(0, (this.weaponShowT || 0) - 1 / 60);
    const engaged = c.busy || g.targeting?.lock || g.combat > 0.3;
    // POCKET-SET: the set held out reads out on the pill: its dial (nearness of a hidden hum), lit on each pip
    const reads = this.pocketMeter(el, w === 'pocketset' || (w === 'fork' && forkHears(a)) ? g.gadgets?.tools : null);
    el.classList.toggle('show', this.weaponShowT > 0 || !!engaged || held > 0 || reads);
    if (this.flashT > 0) { this.flashT -= 1 / 60; if (this.flashT <= 0) el.classList.remove('flash'); }
  }
  // WEAPON-SWITCH: the strip of what he owns in the cycle's order (combat.js CYCLE), the one in hand lit, the next one
  // ringed; rebuilt only when what he owns or holds changes
  weaponStrip(el, h, on) {
    let st = el.querySelector('.strip');
    if (!st) { addHudStyle(); st = document.createElement('span'); st.className = 'strip'; el.prepend(st); }
    const c = h.combat, list = c.cycleList(), w = c.weapon, nx = c.nextOf(w), key = on ? list.join() + '|' + w + '|' + h.magicLevel : '';
    if (this._strip === key) return;
    this._strip = key;
    st.style.display = on ? '' : 'none';
    if (!on) return;
    st.innerHTML = list.map((x) => `<i class="${x === w ? 'on' : x === nx ? 'nx' : ''}" title="${this.wpName(h, x)}">${this.wpIcon(h, x)}</i>`).join('');
  }
  // FIGHTLABEL-2312: a copy of the pill with its strip open and every sign in it, for the one painting under the loading
  // screen (hudwarm.js); nothing of the pill itself is touched
  weaponCopy(icons) {
    addHudStyle();
    const el = $('#weapon').cloneNode(true);
    el.classList.add('show'); el.querySelector('.strip')?.remove(); el.querySelector('.ico').innerHTML = ballIcon(1); el.querySelector('.name').textContent = t('wp_ball');
    const st = document.createElement('span'); st.className = 'strip';
    st.innerHTML = icons.map((x, i) => `<i class="${['on', 'nx', ''][i % 3]}">${x}</i>`).join('');
    const cool = el.querySelector('.ready').cloneNode(); cool.className = 'ready cool'; cool.style.setProperty('--k', '40%');
    el.prepend(st); el.querySelector('.ready').after(cool);
    return el;
  }
  // and of the selector ring, with a sign, a picked and an empty slot
  selectorCopy() {
    const el = $('#wsel')?.cloneNode(true); if (!el) return null;
    el.classList.remove('hidden');
    [...el.querySelectorAll('.slot')].forEach((s, i) => { const w = ['fists', 'ball', 'sword', 'lightning'][i % 4]; s.className = ['slot sel', 'slot', 'slot', 'slot empty'][i % 4]; s.innerHTML = `${this.wpIcon({ magicLevel: 1 }, w)}<small>${this.wpName({}, w)}</small>`; });
    return el;
  }
  // POCKET-SET: the pocket set's dial on the weapon pill while it is held out: the needle swings from rest (nothing
  // that hums within POCKET.sense) to the far end (right on top of it), the face lights with each pip of the whistle —
  // the same reading as the sound, for a player with the sound off. Returns whether it shows.
  pocketMeter(el, T) {
    let m = el.querySelector('.meter');
    if (!T) { if (m && this._mOn) { this._mOn = false; m.style.display = 'none'; } return false; }
    if (!m) {
      addHudStyle();
      m = document.createElement('span'); m.className = 'meter';
      m.innerHTML = '<svg viewBox="0 0 48 28" width="48" height="28" aria-hidden="true"><path class="face" d="M4 25 A20 20 0 0 1 44 25" fill="none" stroke-width="5"/><path class="hot" d="M32.5 6.9 A20 20 0 0 1 44 25" fill="none" stroke-width="5"/><line class="ndl" x1="24" y1="25" x2="24" y2="8" stroke-width="2.4" stroke-linecap="round"/><circle cx="24" cy="25" r="2.6"/></svg><b></b>';
      el.querySelector('.ready').after(m);
    }
    if (!this._mOn) { this._mOn = true; m.style.display = ''; }
    const s = T.sense, k = s ? s.k : 0, g = this.game;
    // (at rest it trembles a little, as the set's own needle does: listening, nothing yet)
    const deg = Math.round(-70 + 140 * k + (s ? 0 : Math.sin((g.time || 0) * 7) * 3));
    if (this._mDeg !== deg) { this._mDeg = deg; m.querySelector('.ndl').setAttribute('transform', `rotate(${deg} 24 25)`); }
    const lit = !!s && (g.time || 0) - (T.pipAt ?? -9) < 0.12;
    if (this._mLit !== lit) { this._mLit = lit; m.classList.toggle('lit', lit); }
    const txt = s ? (s.d < 1.2 ? t('ps_here') : `${Math.max(1, Math.round(s.d))} m`) : t('ps_quiet');
    if (this._mTxt !== txt) { this._mTxt = txt; m.lastChild.textContent = txt; m.setAttribute('aria-label', t('wp_pocketset') + ': ' + txt); }
    return true;
  }
  // Baldino's hop-pack (jetpack.js): a slim charge gauge beside Twinsen while it is in use or refilling (blue; amber
  // when low; red and shaking when empty; a cross when it can't fire here). Out of play it steps aside (busy).
  jet(s) {
    let el = this._jetEl;
    if (!el) {
      el = this._jetEl = document.createElement('div');
      el.id = 'jetgauge';
      el.style.cssText = 'position:fixed;width:9px;height:46px;border:2px solid #2a1e10;border-radius:5px;background:rgba(20,16,10,.55);box-shadow:0 0 0 1px rgba(255,230,170,.5);pointer-events:none;opacity:0;transition:opacity .25s;z-index:5';
      el.innerHTML = '<i style="position:absolute;left:0;right:0;bottom:0;border-radius:3px;background:#4ab8ff"></i><b style="position:absolute;left:-14px;top:-18px;width:37px;text-align:center;font:800 13px sans-serif;color:#ff6a4a;text-shadow:0 1px 2px #000"></b>';
      this.el.appendChild(el);
    }
    const on = !!s?.show && !this.el.classList.contains('busy');
    if (on !== this._jetOn) { this._jetOn = on; el.style.opacity = on ? '1' : '0'; }
    if (!on) return;
    const v = (this._jv ??= new Vector3()).set(s.pos.x, s.pos.y + 1.1, s.pos.z).project(this.game.camera);
    el.style.left = Math.round(((v.x + 1) / 2) * innerWidth + 34) + 'px';
    el.style.top = Math.round(((1 - v.y) / 2) * innerHeight - 23) + 'px';
    const fill = el.firstChild, k = Math.max(0, Math.min(1, s.fuel));
    fill.style.height = (k * 100).toFixed(1) + '%';
    fill.style.background = k < 0.02 ? '#ff3a2a' : s.low ? '#ffa030' : '#4ab8ff';
    const shake = k < 0.02 && s.why === 'empty' ? Math.sin(performance.now() / 30) * 1.5 : 0;
    el.style.transform = shake ? 'translateX(' + shake.toFixed(1) + 'px)' : '';
    const mark = s.why === 'roof' || s.why === 'ground' ? '✕' : '';
    if (el.lastChild.textContent !== mark) el.lastChild.textContent = mark;
  }
  // a weapon's icon (markup: EQUIP-1's drawn ball and sword, equiplook.js; the others their glyph)
  wpIcon(h, w) { return w === 'ball' ? ballIcon(h.magicLevel) : w === 'sword' ? SWORD_ICON : SPELLSUNIQUE && w === 'lightning' ? LIGHTNING_ICON : SPELLSUNIQUE && w === 'wind' ? WIND_ICON : WEAPON_INFO[w]?.icon || ''; }
  wpName(h, w) { return t(w === 'blowgun' && h.arms?.blowtron ? 'wp_blowtron' : w === 'lance' && coldLance(h.arms) ? 'wp_coldlance' : 'wp_' + w); }
  weaponFlash() { const el = $('#weapon'); el?.classList.add('flash'); this.flashT = 0.25; this.weaponShowT = 1.5; }
  // the selector ring: open while held; returns the chosen weapon when it closes
  weaponSelect(open, h, input) {
    const el = $('#wsel'); if (!el) return null;
    // eight slots: the four first weapons on the axes, the arsenal's four (weapons.js) on the diagonals; EQUIP-2a's two
    // tools (tools.js) in small slots either side of the pulse tool, a sixteenth of a turn off it (ds, dt): the stick
    // reaches them between down and a lower diagonal (when they are owned); the keys' eight directions keep their old
    // slots; the mouse wheel, the swap key and the inventory reach every one. EQUIP-2b's three take small slots the same
    // way: the line between the blowgun and the sword (ru), the fork between the sword and the laser (rd), the flask
    // between the glove and the fists (ld). The ball keeps the top to itself.
    const DIRS = { up: 'ball', right: 'sword', down: 'pulse', left: 'fists', ur: 'blowgun', dr: 'laser', dl: 'glove', ul: 'lightning', ds: 'pocketset', dt: 'lance', ru: 'line', rd: 'fork', ld: 'heatflask', lu: 'wind' };
    // (ITEMS-2312: the pistol's big slot holds Arthur's set, then the fork it joins; the small slots they had, and the heat flask's, are gone)
    if (ITEMS) { DIRS.dr = h.combat.has('fork') ? 'fork' : 'pocketset'; delete DIRS.ds; delete DIRS.rd; delete DIRS.ld; }
    const ANG = { up: 0, ur: 2, ru: 3, right: 4, rd: 5, dr: 6, ds: 7, down: 8, dt: 9, dl: 10, ld: 11, left: 12, lu: 13, ul: 14 };   // (sixteenths of a turn, clockwise from up)
    const SMALL = new Set(['ds', 'dt', 'ru', 'rd', 'ld', 'lu']);   // (lu: SPELLS-613's wind gust, beside the lightning)
    if (open) {
      if (!this.wselOpen) {
        this.wselOpen = true; this.wselPick = h.combat.weapon; el.classList.remove('hidden');
        if (!el.querySelector('.slot[data-dir="dt"]')) {
          // a wider ring (the four axis slots are re-placed on it too): eight round slots, the small ones further out
          for (const d of ['ur', 'dr', 'dl', 'ul', 'ds', 'dt', 'ru', 'rd', 'ld', ...(SPELLS613 ? ['lu'] : [])]) if (DIRS[d] && !el.querySelector(`.slot[data-dir="${d}"]`)) { const s = document.createElement('div'); s.className = 'slot'; s.dataset.dir = d; el.insertBefore(s, el.querySelector('.mid')); }
          Object.assign(el.style, { width: '330px', height: '330px', margin: '-165px 0 0 -165px' });
          for (const s of el.querySelectorAll('.slot')) {
            const k = ANG[s.dataset.dir] * Math.PI / 8, sm = SMALL.has(s.dataset.dir), sz = sm ? 46 : 66, r = sm ? 148 : 108, c = 165 - sz / 2;
            Object.assign(s.style, { width: `${sz}px`, height: `${sz}px`, right: 'auto', bottom: 'auto', left: `${c + Math.sin(k) * r}px`, top: `${c - Math.cos(k) * r}px`, fontSize: sm ? '18px' : '22px' });
          }
          Object.assign(el.querySelector('.mid').style, { left: '145px', top: '145px' });
        }
        for (const s of el.querySelectorAll('.slot')) { const w = DIRS[s.dataset.dir], has = h.combat.has(w); s.classList.toggle('empty', !has); s.innerHTML = has ? `${this.wpIcon(h, w)}<small>${this.wpName(h, w)}</small>` : ''; }
      }
      const mv = input.move();
      if (Math.hypot(mv.x, mv.y) > 0.5) {
        const a = Math.atan2(mv.x, mv.y), e16 = (Math.round(a / (Math.PI / 8)) + 16) % 16;
        // a small slot only when it holds a tool; otherwise the nearest of the eight
        let dir = Object.keys(ANG).find((k) => SMALL.has(k) && ANG[k] === e16 && h.combat.has(DIRS[k]));
        if (!dir) { const e8 = (Math.round(a / (Math.PI / 4)) + 8) % 8; dir = Object.keys(ANG).find((k) => !SMALL.has(k) && ANG[k] === e8 * 2); }
        if (h.combat.has(DIRS[dir]) && this.wselPick !== DIRS[dir]) { this.wselPick = DIRS[dir]; this.game.audio.play('blip'); }
      }
      if (input.pressed?.('swap')) { const n = h.combat.nextOf(this.wselPick); if (n) { this.wselPick = n; this.game.audio.play('blip'); } }   // (WEAPON-SWITCH: the swap key steps it, in the cycle's order)
      if (input.wheelSteps) { const own = h.combat.owned(); const i = own.indexOf(this.wselPick); this.wselPick = own[(i + (input.wheelSteps > 0 ? 1 : own.length - 1)) % own.length]; }
      for (const s of el.querySelectorAll('.slot')) s.classList.toggle('sel', DIRS[s.dataset.dir] === this.wselPick);
      return null;
    }
    this.wselOpen = false; el.classList.add('hidden');
    return this.wselPick;
  }

  objective(html) {
    // (the brief panel names the goal only; its steps, the "where" and "who" for a stuck player, wait in the
    //  pause menu, the Holomap and the journal: HINTS-LESS)
    const d = document.createElement('div'); d.innerHTML = html || '';
    const b = d.querySelector('b');
    // OBJ-613 (the user, 8.12: "not clear what to do"; approved): the panel names the goal and the first step still open
    // ("Next: …"); a new open step brings it back as a new goal does; it comes back after OBJ_IDLE s of play with no
    // progress (then every OBJ_AGAIN s); a small arrow by it points at the goal's star. `?obj613=old`: the goal only.
    // (FLOW-613: a list done in any order (its rows marked .any) has no "Next:": the panel would pick one for him)
    const step = OBJ613 && b ? [...d.querySelectorAll('.s')].find((e) => !e.classList.contains('ok') && !e.classList.contains('any')) : null;
    const stepText = step ? step.textContent.replace(/^[\s◆•·-]+/, '').trim() : '';
    // UI-613: the step is not said twice — not while the opening's step panel names it, not when the headline has its words
    const tutStep = UI613 && !!this.game.story?.cur?.steps?.panelStep?.();
    const showStep = stepText && !(UI613 && (tutStep || saysAlready(b.textContent, stepText)));
    const bare = showStep && /^\d+\s*\/\s*\d+$/.test(stepText);   // (a count alone is no step: it goes with the goal, "Wake the three dark crystals 2/3")
    $('#objective').innerHTML = b ? (bare ? b.outerHTML.replace(/<\/b>$/, ` <span style="white-space:nowrap">${stepText}</span></b>`) : b.outerHTML) + (showStep && !bare ? `<span class="s next">${t('obj_next')} ${step.innerHTML.replace(/^[\s◆•·-]+/, '')}</span>` : '') : html;
    $('#pause-objective').innerHTML = html;
    $('#holomap .objective').innerHTML = html;
    const goal = goalOf(html) + (stepText && !tutStep ? ' | ' + stepText.replace(/\s*\(\d+\s*\/\s*\d+\)/g, '') : '');   // (UI-613: the opening's steps do not bring the goal panel back: their own panel shows them)
    if (goal !== this._goal) { this._goal = goal; this.objT = goal ? OBJ_SHOW : 0; this.objIdle = 0; this.objNext = OBJ_IDLE; }
  }
  // OBJ-613: the arrow by the panel, turned to the nearest goal star as the camera sees it; hidden with no star in this
  // place (a star over 600 m off is another room's or island's), within 6 m of it, and whenever the HUD is busy
  _compassTick() {
    const el = (this._cmp ||= $('#obj-compass')); if (!el) return;
    let show = false;
    const g = this.game, h = g.hero;
    if (OBJ613 && !FLOW613A && g.state === 'play' && h && g.camera) {   // (FLOW-613 1b, the owner: no pointer by default)
      let best = null, bd = 600;
      for (const m of g.story.markers()) { if (m.kind !== 'star' || m.quiet) continue; const dd = Math.hypot(m.x - h.pos.x, m.z - h.pos.z); if (dd < bd) { bd = dd; best = m; } }
      if (best && bd > 6 && !(UI613 && g.tutorial?.markAt)) {   // (UI-613: one pointer at a time: the opening's marker has the way)
        const f = (this._cmpV ||= g.camera.position.clone()); g.camera.getWorldDirection(f);
        const fl = Math.hypot(f.x, f.z) || 1, fx = f.x / fl, fz = f.z / fl, dx = best.x - h.pos.x, dz = best.z - h.pos.z;
        const a = Math.atan2(dx * -fz + dz * fx, dx * fx + dz * fz);
        el.style.transform = `rotate(${a.toFixed(3)}rad)`; show = true;
      }
    }
    if (show !== this._cmpOn) { this._cmpOn = show; el.classList.toggle('show', show); }
  }
  // the panel's few seconds, counted in play only (dialogue, menus and cut-scenes hold it: #hud.busy hides it)
  _objTick() {
    const now = this.game.time ?? 0, dt = Math.min(0.1, Math.max(0, now - (this._objAt ?? now)));
    this._objAt = now;
    if (this.objT > 0) this.objT = Math.max(0, this.objT - dt);
    // (FLOW-613 1b, the owner: nothing on a timer: the panel does not come back by itself)
    else if (OBJ613 && !FLOW613A && this._goal && this.game.state === 'play') { this.objIdle = (this.objIdle || 0) + dt; if (this.objIdle >= (this.objNext || OBJ_IDLE)) { this.objIdle = 0; this.objNext = OBJ_AGAIN; this.objT = OBJ_SHOW; } }
    this._compassTick();
    const on = this.objT > 0;
    if (on !== this.objShown) { this.objShown = on; $('#objective').classList.toggle('show', on); this._toastPlace(); }
  }
  // UI-613: a message never lies over the goal panel — while the panel is up and a message would meet it, the
  // messages sit under it (read only when a message comes or the panel comes and goes, never per frame)
  _toastPlace() {
    if (!UI613) return;
    const T = this.toastEl, O = $('#objective');
    let top = '';
    if (this.objShown && T.children.length && O) {
      T.style.top = '';
      const o = O.getBoundingClientRect(), h = this.el.getBoundingClientRect();
      for (const d of T.children) { const r = d.getBoundingClientRect(); if (r.width && r.right > o.left - 8 && r.left < o.right + 8 && r.top < o.bottom + 8) { top = Math.round(o.bottom - h.top + 8) + 'px'; break; } }
    }
    if (T.style.top !== top) T.style.top = top;
  }
  // the key (or pad button) the player uses for an action, for hints (the behaviours b1–b4: the d-pad on a pad)
  key(a) {
    const I = this.game.input;
    return I.label(a) || keyLabel(keyFor(a));
  }
  // CONTROLS-157: a key named in a toast — kref(a) in its vars (it reads as key(a) wherever a string is wanted); the
  // toast draws it as the pad's glyph on a pad and names it again when the device in use changes while it is up
  kref(a) { return new KeyRef(this, a); }

  // Floating numbers at pickups (INCRUST_NUM in the original)
  float(text, pos, color = '#ffe35a') {
    const d = document.createElement('div');
    d.className = 'float';
    d.textContent = text;
    d.style.color = color;
    $('#floats').appendChild(d);
    (this.floats ??= []).push({ d, p: new Vector3(pos.x, pos.y, pos.z), t: 0 });
  }
  updateFloats(dt, camera) {
    if (!this.floats) return;
    const v = this._v ??= new camera.position.constructor();
    for (let i = this.floats.length - 1; i >= 0; i--) {
      const f = this.floats[i];
      f.t += dt;
      v.copy(f.p); v.y += 0.6 + f.t * 1.2;
      v.project(camera);
      f.d.style.left = ((v.x + 1) / 2) * innerWidth + 'px';
      f.d.style.top = ((1 - v.y) / 2) * innerHeight + 'px';
      f.d.style.opacity = String(Math.min(1, 2.2 - f.t * 1.8));
      if (f.t > 1.2 || v.z > 1) { f.d.remove(); this.floats.splice(i, 1); }
    }
  }

  // out of play (dialogue, shop, inventory, holomap, pause, cut-scenes): the play-only overlays step aside — the
  // interaction prompt and the weapon pill would otherwise stay frozen under the dialogue box and the menus. Back in
  // play, updatePlay sets the prompt again on its first frame.
  busy(on) {
    this.el.classList.toggle('busy', on);
    document.body.classList.toggle('hud-busy', on);   // (UI-PASS: the touch buttons step aside too: css)
    if (!on) return;
    this.prompt(null);
    if (this._jetOn) this.jet({ show: false });
    if (this.wselOpen) { this.wselOpen = false; $('#wsel')?.classList.add('hidden'); }
  }

  prompt(text) {
    const hide = () => { if (this._prompt) { this.promptEl.classList.remove('show'); this._prompt = ''; } };
    if (!text) { this._pFor = null; hide(); return; }
    // a target he only passes (in reach for a blink, or while he runs) gets no prompt
    const now = this.game.time ?? 0;
    if (this._pFor !== text) { this._pFor = text; this._pSince = now; }
    if (now - this._pSince < PROMPT_DWELL || (this.game.hero?.speed || 0) > RUN_SPEED) { hide(); return; }
    const html = keyHints(`${keyHtml(this.game.input, 'interact')} ${text}`);   // (HE-LTR: the key on the left in Hebrew too; CONTROLS-157: a pad's glyph)
    if (html !== this._prompt) { this.promptEl.innerHTML = html; this._prompt = html; }
    this.promptEl.classList.add('show');
  }

  // big chapter title that fades in and out over the game
  // (BIGCH-2412: `sub`, the first part's name under a big chapter's; `part`, a part's own small card)
  chapterCard(small, title, sub = '', part = false) {
    const el = document.querySelector('#chapter');
    el.querySelector('small').textContent = small;
    el.querySelector('h2').textContent = title;
    const p = el.querySelector('p'); if (p) p.textContent = sub;
    el.classList.toggle('part', part); this.cardPart = part;
    el.classList.add('show');
    clearTimeout(this._chT);
    this._chT = setTimeout(() => el.classList.remove('show'), part ? 2800 : 3800);
  }
  // (the story times the card in game time when a first line waits for it: Story.holdForCard)
  chapterCardHold() { clearTimeout(this._chT); }
  chapterCardHide() {
    clearTimeout(this._chT);
    document.querySelector('#chapter').classList.remove('show');
  }

  toast(key, vars, ms = 2300) {
    [key, vars] = quickToast(this, key, vars);   // (HUD-2412: how a spell or an item is used: its own key)
    // {e} in any message is the talk / use key in use (UI-PASS); CONTROLS-157: a key given as kref(a) is drawn as the
    // pad's button on a pad, and named again if the device in use changes while the toast is up
    const tw = { key, vars: { e: new KeyRef(this, 'interact'), ...vars } };
    const msg = this._toastText(tw);
    // the same words already up (a repeated action), or the goal the objective panel shows: not again
    const up = [...this.toastEl.children].find((e) => (e.dataset.msg ?? e.textContent) === msg && !e.classList.contains('out'));
    if (up || (this.objShown && msg === this._goal)) return;
    const d = document.createElement('div');
    d.className = 'toast';
    d._tw = tw;
    this._toastFill(d, msg);
    this.toastEl.appendChild(d);
    (this.toastLog ||= []).push(msg); if (this.toastLog.length > 12) this.toastLog.shift();   // (recent toasts, for tests: they fade after 2.8 s of real time)
    while (this.toastEl.children.length > 3) this.toastEl.firstChild.remove();
    this._toastPlace();
    setTimeout(() => d.classList.add('out'), ms);
    setTimeout(() => d.remove(), ms + 500);
  }
  // a toast's words as plain text (the keys by their names in the device in use)
  _toastText(tw) {
    const v = {};
    for (const [k, x] of Object.entries(tw.vars || {})) v[k] = x instanceof KeyRef ? this.key(x.a) : x;
    return t(tw.key, v);
  }
  // its content: the plain words on the keyboard and on touch (as always); on a pad the keys as glyphs
  _toastFill(d, msg = this._toastText(d._tw)) {
    d.dataset.msg = msg;
    if (this.game.input?.lastDevice !== 'pad' || !Object.values(d._tw.vars || {}).some((x) => x instanceof KeyRef)) { if (d.textContent !== msg || d.children.length) d.textContent = msg; return; }
    const G = new Glyphs(this.game.input), v = {};
    for (const [k, x] of Object.entries(d._tw.vars || {})) v[k] = x instanceof KeyRef ? G.k(x.a) : x;
    let s = t(d._tw.key, v);
    if (msg.startsWith('\u200e') && !s.startsWith('\u200e')) s = '\u200e' + s;   // (a Hebrew line led by its key keeps it on the left: i18n bidiHe)
    d.innerHTML = G.fill(s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]));
  }

  // the red edge of a blow: a fade of its opacity only (css #vignette), run on the compositor; restarted by a new blow
  // without the forced layout the class toggle needed (PACE-SIM)
  hurt() {
    const v = $('#vignette'); if (!v) return;
    if (v.animate) { this._hurtA?.cancel(); this._hurtA = v.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 600, easing: 'ease-out' }); return; }
    v.classList.remove('hit'); void v.offsetWidth; v.classList.add('hit');
  }

  // the boss bar: frac 0..1, or null to hide it; nameKey: whose it is (WELL-71: the strainer tick's; default the Warden's)
  boss(frac, nameKey = 'boss_name') {
    const b = $('#bossbar');
    if (frac == null) { b.classList.add('hidden'); return; }
    if (this._bossName !== nameKey) { this._bossName = nameKey; b.querySelector('span').textContent = t(nameKey); }
    b.classList.remove('hidden');
    b.querySelector('i').style.width = Math.max(0, frac * 100) + '%';
  }

  // ---------------- dialogue ----------------
  say(nameKey, lines, done, color = '#ffffff') {
    const D = this.dialog;
    D.lines = lines; D.i = 0; D.done = done; D.nameKey = nameKey;
    D.name.textContent = t(nameKey);
    // speaker colour gradient, like LBA2's per-actor dialogue colours
    const c = new Color(color);
    D.el.style.setProperty('--spk', '#' + c.getHexString());
    D.el.style.setProperty('--spk-hi', '#' + c.clone().lerp(new Color('#ffffff'), 0.55).getHexString());
    D.el.style.setProperty('--spk-lo', '#' + c.clone().multiplyScalar(0.6).getHexString());
    D.el.classList.remove('hidden');
    this.game.audio.babble?.start(nameKey);
    this.game.audio.babble?.prepareLines?.(nameKey, lines);   // (P170: the box's dubbed lines fetched and decoded now)
    this._line();
  }
  _line() {
    const D = this.dialog;
    D.full = D.lines[D.i];
    // NAMETAG-1812 (the owner, 18.12, a door plate on Zeelich: "a line of Twinsen's but in the narrator's voice, that's odd:
    // don't write that it's Twinsen"): a line of Twinsen's box that the Dino-Fly reads aloud (a sign, a board, a note, a
    // locked door: voice.js narrOf) shows no name, as narration does; his own lines keep his. `?nametag1812=old`: his name
    if (NT1812 && D.nameKey === 'n_hero') D.name.textContent = narrOf('n_hero', D.full) ? '' : t('n_hero');
    D.shown = 0; D.readT = 0;
    D.text.textContent = '';
    this.game.faceLine?.(D.full);   // (FACE-1: the speaker's face for this line)
  }
  get talking() { return !this.dialog.el.classList.contains('hidden'); }
  advance(auto = false) {
    const D = this.dialog;
    if (!this.talking) return;
    if (D.shown < D.full.length) { D.shown = D.full.length; D.text.textContent = D.full; this.game.audio.babble?.reveal?.(); return; } // (the gibberish stops with the skipped text; P170: a dubbed line says its words to the end, the next key releases it)
    D.i++;
    if (!auto) this.game.audio.play('select');
    if (D.i >= D.lines.length) {
      D.el.classList.add('hidden');
      this.game.audio.babble?.stop();
      const cb = D.done; D.done = null;
      cb?.();
    } else this._line();
  }
  updateDialog(dt) {
    const D = this.dialog;
    if (this.talking) this.game.audio.babble?.pump?.();
    if (!this.talking) return;
    if (D.shown >= D.full.length) {
      // AUTO-TALK: the line typed out, it waits the time to read it (1.6 s and a word's worth a word, at most 7 s;
      // the slower text speeds a little longer) and moves on, as a key would
      if (!this.autoTalk || !D.full) return;
      const words = D.full.split(/\s+/).length, slow = (this.textRate ?? 50) < 40 ? 1.3 : 1;
      D.readT = (D.readT || 0) + dt;
      // (P170: a dubbed line is not cut by the reading time: the box moves on half a second after its words end)
      // (TALKDELAY-268: nor while its voice is still coming, DUB_WAIT at most)
      if (this.game.audio.babble?.dubbing || this.game.audio.babble?.dubPending) D.readT = Math.min(D.readT, Math.min(7, 1.6 + words * 0.28) * slow - 0.5);
      if (D.readT >= Math.min(7, 1.6 + words * 0.28) * slow) { D.readT = 0; this.advance(true); }
      return;
    }
    const before = Math.floor(D.shown);
    D.shown = Math.min(D.full.length, D.shown + dt * (this.textRate ?? 50));
    const now = Math.floor(D.shown);
    if (now !== before) {
      D.text.textContent = D.full.slice(0, now);
      // the speaker babbles along (voice.js); narration, signs and notes keep the typing blip
      if (!this.game.audio.babble?.chars(D.full, before, now) && now % 3 === 0) this.game.audio.play('blip');
    }
  }

  // ---------------- shop ----------------
  // SHOPS-ITEMS: the goods with their look (itemlook.js): each row shows the item's model, its name and price; the
  // selected one turns large beside the list with what it does and whether he can have it. The purse shows a Kash.
  openShop(items, onBuy, onClose, titleKey = 'shop_title') {
    const el = $('#shop');
    el.classList.add('goods'); el.classList.remove('show');
    this.shopForced = false;
    const coin = (cls = 'kc') => { const u = stage.thumb('coin', 64); return u ? `<img class="${cls}" src="${u}" alt="">` : '◆'; };
    const render = () => {
      const list = items(), h = this.game.hero;
      this.shopSel = Math.min(this.shopSel ?? 0, list.length);
      const sel = list[this.shopSel];
      const rows = list.map((it, i) => { const u = stage.thumb(lookOf(it.id, it.id)); return `<button class="item${h.coins < it.price && !it.disabled ? ' poor' : ''}" data-i="${i}" ${it.disabled ? 'disabled' : ''}>${u ? `<img class="pic" src="${u}" alt="">` : ''}<span>${t(it.key)}</span><b>${coin()}${it.price}</b></button>`; }).join('');
      const why = !sel ? '' : sel.disabled ? t(sel.why || 'shop_max') : h.coins < sel.price ? t('shop_need', { n: sel.price - h.coins }) : (this.game.input?.lastDevice === 'pad' ? t('shop_buy_key', { k: keyHtml(this.game.input, PAD1412 ? 'm_ok' : 'interact') }) : t('shop_buy_key', { k: this.key('interact') }));   // (PAD-1412: a menu's A; B is Back)
      // SHOP-UI (the user, 22.11): the title and the purse share one header row, the purse at its end, so a title of
      // any length or language wraps beside the purse instead of running under it (it was placed over the panel's corner)
      const what = sel ? this.shopWhat(sel) : '';
      el.innerHTML = `<div class="shop-head"><h2>${t(titleKey)}</h2><div class="coins" aria-label="${t('it_kashes')}">${coin()}${h.coins}</div></div>` +
        `<div class="shop-body"><div class="shop-list">${rows}<button class="leave">${t('shop_leave')}</button></div>` +
        `<div class="shop-look${sel ? '' : ' none'}"><div class="shop-big lba-frame"><canvas width="320" height="320"></canvas></div>` +
        (sel ? `<div class="shop-info"><div class="shop-name">${t(sel.key)}</div><div class="shop-price">${coin()}${sel.price}</div>` +
          (what ? `<div class="shop-what">${t(what)}</div>` : '') +
          `<div class="shop-why${sel.disabled || h.coins < sel.price ? ' no' : ''}">${why}</div></div>` : '<div class="shop-info"></div>') + '</div></div>';   // (P110: the Leave row keeps the info block's room: the panel never changes size)
      el.querySelectorAll('.item').forEach((b) => {
        b.addEventListener('click', () => { this.shopSel = +b.dataset.i; onBuy(items()[+b.dataset.i]); if (this.shopOpen) render(); });
        b.addEventListener('mousemove', (e) => hover(e, +b.dataset.i));
      });
      el.querySelector('.leave').addEventListener('click', close);
      el.querySelector('.leave').addEventListener('mousemove', (e) => hover(e, list.length));
      this._shopFocus();
      // (the selected item turns as the inventory's does; the Leave row shows nothing)
      stage.spin(sel ? [{ look: lookOf(sel.id, sel.id), rate: TURN.inventory, canvas: el.querySelector('.shop-big canvas') }] : null);
    };
    const close = () => { el.classList.add('hidden'); el.classList.remove('goods'); this.shopOpen = false; stage.spin(null); onClose(); };
    // the mouse selects what it is moved onto (a still cursor never takes the selection from the keys: the browser's
    // own move events after the list is redrawn under it carry no movement)
    const hover = (e, i) => { if ((e.movementX || e.movementY) && this.shopSel !== i) { this.shopSel = i; render(); } };
    this.shopRender = render;
    this.shopClose = close;
    this.shopSel = 0;
    this.shopOpen = true;
    el.classList.remove('hidden');
    render();
  }
  // SHOP-UI: the key of the line saying what a good does and how it is used (text/shops.js): the item's own `desc`, or
  // shd_<id>; '' when there is none (nothing is shown then)
  shopWhat(it) { const k = it?.desc || (it?.id ? 'shd_' + it.id : ''); return k && STR.en[k] ? k : ''; }
  // ANSWERS-269 (the user 1.12: "like every shop's list"): a choice among the things he carries, to show someone
  // (PUZZLES-207: Nara's "Show Nara"), in the shops' own panel: each row the thing's look and name, the selected one
  // turning large beside the list with its name, what it is (the first sentence of the inventory's text) and the key that
  // shows it. No purse, no prices. items [{key, id, icon?, desc?}]; the Leave row reads `leaveKey` (Back / Esc the same).
  openShow(titleKey, items, onPick, onClose, leaveKey = 'menu_cancel') {
    const el = $('#shop');
    el.classList.add('goods', 'show');
    this.shopForced = false;
    const look = (it) => lookOf(it.id, it.icon || it.id);
    const render = () => {
      this.shopSel = Math.min(this.shopSel ?? 0, items.length);
      const sel = items[this.shopSel], inp = this.game.input;
      const k = inp?.lastDevice === 'pad' ? keyHtml(inp, 'interact') : this.key('interact');   // (the descriptions' {e}: the world's interact, B on a pad since PAD-1412)
      const rows = items.map((it, i) => { const u = stage.thumb(look(it)); return `<button class="item" data-i="${i}">${u ? `<img class="pic" src="${u}" alt="">` : ''}<span>${t(it.key)}</span></button>`; }).join('');
      const dk = sel && (sel.desc || 'itd_' + sel.id), what = dk && STR.en[dk] ? splitLead(t(dk, { k: this.key('ball'), e: k }))[0] : '';   // (as shopWhat: none, nothing shown)
      el.innerHTML = `<div class="shop-head"><h2>${t(titleKey)}</h2></div>` +
        `<div class="shop-body"><div class="shop-list">${rows}<button class="leave">${t(leaveKey)}</button></div>` +
        `<div class="shop-look${sel ? '' : ' none'}"><div class="shop-big lba-frame"><canvas width="320" height="320"></canvas></div>` +
        (sel ? `<div class="shop-info"><div class="shop-name">${t(sel.key)}</div>` + (what ? `<div class="shop-what">${what}</div>` : '') +
          `<div class="shop-why">${t('show_key', { k: inp?.lastDevice === 'pad' && PAD1412 ? keyHtml(inp, 'm_ok') : k })}</div></div>` : '<div class="shop-info"></div>') + '</div></div>';
      el.querySelectorAll('.item').forEach((b) => {
        b.addEventListener('click', () => { const it = items[+b.dataset.i]; done(); onPick(it); });
        b.addEventListener('mousemove', (e) => hover(e, +b.dataset.i));
      });
      el.querySelector('.leave').addEventListener('click', close);
      el.querySelector('.leave').addEventListener('mousemove', (e) => hover(e, items.length));
      this._shopFocus();
      stage.spin(sel ? [{ look: look(sel), rate: TURN.inventory, canvas: el.querySelector('.shop-big canvas') }] : null);
    };
    const done = () => { el.classList.add('hidden'); el.classList.remove('goods', 'show'); this.shopOpen = false; stage.spin(null); };
    const close = () => { done(); onClose(); };
    const hover = (e, i) => { if ((e.movementX || e.movementY) && this.shopSel !== i) { this.shopSel = i; render(); } };
    this.shopRender = render;
    this.shopClose = close;
    this.shopSel = 0;
    this.shopOpen = true;
    el.classList.remove('hidden');
    render();
  }
  // a list of choices in the shop's panel (Hesk's glider): items [{key, note?, disabled?}]
  // opts.forced (UI-PASS): a choice that must be made — no Cancel button, and Back (Esc, B) does nothing
  openMenu(titleKey, items, onPick, onClose, opts = {}) {
    const el = $('#shop');
    el.classList.remove('goods', 'show');
    const np = opts.pics?.filter(Boolean).length || 0; el.classList.toggle('three', np === 3); el.classList.toggle('four', np > 3);
    el.classList.toggle('choice', !!opts.pics);   // (CHOICE-2412: a story's choice, each answer a picture: choice2412.js)
    this.shopForced = !!opts.forced;
    const shut = () => { el.classList.add('hidden'); el.classList.remove('choice', 'three', 'four'); this.shopOpen = false; };
    const close = () => { shut(); onClose(); };
    const render = () => {
      const purse = opts.purse ? `<div class="coins purse" aria-label="${t('it_kashes')}">${stage.thumb('coin', 64) ? `<img class="kc" src="${stage.thumb('coin', 64)}" alt="">` : '◆'}${this.game.hero.coins}</div>` : '';   // (BUTTONS-2612: a list with prices shows his purse, as a shop does)
      el.innerHTML = `<h2>${t(titleKey)}</h2>${purse}` +
        items.map((it, i) => `<button class="item" data-i="${i}" ${it.disabled ? 'disabled' : ''}><span>${t(it.key)}</span><b>${it.note ? t(it.note) : ''}</b></button>`).join('') +
        (this.shopForced || opts.pics?.some((p) => !p) ? '' : `<button class="leave">${t('menu_cancel')}</button>`);   // (an answer without a picture, "not now", stands in Cancel's place)
      el.querySelectorAll('.item').forEach((b) => b.addEventListener('click', () => { const it = items[+b.dataset.i]; if (it.disabled) return; shut(); onPick(it); }));
      el.querySelector('.leave')?.addEventListener('click', close);
      if (opts.pics) el.querySelectorAll('.item').forEach((b, i) => {
        if (opts.pics[i]) { const f = document.createElement('div'); f.className = 'shot'; f.append(opts.pics[i]); b.prepend(f); } else b.classList.add('plain');
        b.addEventListener('mousemove', (e) => { if ((e.movementX || e.movementY) && this.shopSel !== i) { this.shopSel = i; this._shopFocus(); } });
      });
      this._shopFocus();
    };
    this.shopRender = render;
    this.shopClose = close;
    this.shopSel = 0;
    this.shopOpen = true;
    el.classList.remove('hidden');
    render();
  }
  _shopFocus() {
    const btns = [...document.querySelectorAll('#shop button')];
    btns.forEach((b, i) => b.classList.toggle('sel', i === this.shopSel));
    btns[this.shopSel]?.scrollIntoView?.({ block: 'nearest' });   // (a long list on a short screen scrolls to the selection)
  }
  shopNav(input) {
    const btns = [...document.querySelectorAll('#shop button')];
    const move = (d) => { this.shopSel = (this.shopSel + d + btns.length) % btns.length; if ($('#shop').classList.contains('goods')) this.shopRender(); else this._shopFocus(); this.game.audio.play('blip'); };
    const row = $('#shop').classList.contains('choice');   // (CHOICE-2412: the answers stand side by side)
    if (input.menu('down') || (row && input.menu('right'))) move(1);
    if (input.menu('up') || (row && input.menu('left'))) move(-1);
    if (input.menu('ok')) btns[this.shopSel]?.click();
    // Back: Esc (pause), the ball key as before, and B on a pad (as the menus' Back: main.js menuNav)
    else if ((input.menu('back') || input.pressed('ball')) && !this.shopForced) this.shopClose();
  }

  // ---------------- maps (MAP-1) ----------------
  // The base maps are drawn from the built world by src/game/mapdraw.js, once per region (and per room) into an
  // offscreen canvas, a few ms a frame in the background (mapTick), so the minimap's frame is one clipped drawImage
  // and a few markers. The Holomap draws the same base with zoom and pan.
  buildMapImage() {}   // (main.js's start-up call: nothing to do any more, the maps are built when first needed)

  _wireMaps() {
    this._bases = new Map(); this._views = {}; this._ptr = new Map(); this._wheel = null; this._drag = [0, 0]; this._pinch = 1; this._listeners = 0;
    this._places = {};
    this._rm = matchMedia?.('(prefers-reduced-motion: reduce)');
    const c = this.holo, on = (el, ev, f, o) => { if (!el) return; el.addEventListener(ev, f, o); this._listeners++; };
    on(c, 'wheel', (e) => { e.preventDefault(); const r = c.getBoundingClientRect(); const w = (this._wheel ||= { n: 0 }); w.n += Math.sign(e.deltaY); w.x = (e.clientX - r.left) / r.width; w.y = (e.clientY - r.top) / r.height; }, { passive: false });
    on(c, 'pointerdown', (e) => {
      try { c.setPointerCapture(e.pointerId); } catch { /* (a synthetic pointer) */ }
      this._ptr.set(e.pointerId, { x: e.clientX, y: e.clientY });
      this.game.input.lastDevice = e.pointerType === 'touch' ? 'touch' : 'kbd';
    });
    on(c, 'pointermove', (e) => {
      const p = this._ptr.get(e.pointerId); if (!p) return;
      if (this._ptr.size >= 2) {   // a pinch: the distance between the first two fingers
        const [a, b] = [...this._ptr.values()], d0 = Math.hypot(a.x - b.x, a.y - b.y);
        p.x = e.clientX; p.y = e.clientY;
        const d1 = Math.hypot(a.x - b.x, a.y - b.y);
        if (d0 > 4) this._pinch *= d1 / d0;
        return;
      }
      this._drag[0] += e.clientX - p.x; this._drag[1] += e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    });
    const up = (e) => this._ptr.delete(e.pointerId);
    on(c, 'pointerup', up); on(c, 'pointercancel', up);
    on($('#holomap .close'), 'click', () => { this._closeReq = true; });
    on(window, 'resize', () => { this._miniSized = false; });
  }
  _still() { return !!this._rm?.matches || this.game.settings?.shake === 'off'; }

  // the base map of a region (or of a room), built in full now
  mapBase(region, room = null) { const B = this._base(region, room); B.finish(); return B; }
  _base(region, room = null) {
    const key = room ? 'room:' + room.id : region;
    let B = this._bases.get(key);
    if (B) { this._bases.delete(key); this._bases.set(key, B); return B; }
    B = room ? mapBuilder(this.game, null, room) : mapBuilder(this.game, region);
    this._bases.set(key, B);
    while (this._bases.size > 6) this._bases.delete(this._bases.keys().next().value);   // (about 2.4 MB each)
    return B;
  }

  // Each frame of play: where he is (outdoors), the door he went in by (kept in the save: flags.mapDoors), the
  // region's base map built a little further, and the minimap when the HUD shows it.
  mapTick() {
    const g = this.game, R = g.room, region = regionOf(g);   // (regionOf also keeps travel.js's last region current)
    if (!R || R.outdoor) this._out = { region, x: g.hero.pos.x, z: g.hero.pos.z };
    else if (!this._in && this._out && R.id !== 'arena') (g.flags.mapDoors ||= {})[R.id] = [this._out.region, +this._out.x.toFixed(1), +this._out.z.toFixed(1)];
    this._in = R && !R.outdoor ? R.id : null;
    // (PERF-HIGH: the slice is what the last frame's own work left of the frame (Game.spareMs, 0.5–2.5 ms): a map built
    //  after an arrival took a fixed 2.5 ms of every frame for 1–4 s (5.5 ms with the minimap's own 3 ms slice on top), which a
    //  frame already bound by the processor (the laptop on battery) paid in full; it now takes longer to finish there)
    if (!this._in) { const B = this._base(region); if (!B.done) { const t0 = performance.now(); B.step(g.spareMs ? g.spareMs(2.5) : 2.5); g._bgMs = (g._bgMs || 0) + performance.now() - t0; } }
    if (!this.lba && g.settings?.minimap !== 'off' && !this.el.classList.contains('hidden') && !(UI613B && g.touch)) this.drawMinimap();   // (UI-613 part 2: no minimap on touch, css)
  }

  // where he is for the maps: the region, and his place on its map (indoors: the door he went in by)
  _where() {
    const g = this.game, R = g.room, region = regionOf(g), h = g.hero;
    if (!R || R.outdoor) return { region, x: h.pos.x, z: h.pos.z, inside: null };
    const d = g.flags.mapDoors?.[R.id];
    let p = d && d[0] === region ? { x: d[1], z: d[2] } : this._out?.region === region ? this._out : null;
    if (!p && region === 'citadel') p = g.mapHero().pos;
    return { region, x: p ? p.x : null, z: p ? p.z : null, inside: R };
  }
  _markers() { return this.game.mapMarkers().filter((m) => !m.quiet); }   // (FLOW-613: a quiet star is the step's place for E's pick, drawn only once asked for)
  _doors(region) {
    const g = this.game, out = [], used = g.flags.mapDoors || {};
    for (const d of g.story.doors()) if ((d.region || 'citadel') === region) out.push({ x: d.x, z: d.z, room: d.room, used: !!used[d.room] });
    for (const [room, v] of Object.entries(used)) if (v[0] === region && !out.some((o) => o.room === room || Math.hypot(o.x - v[1], o.z - v[2]) < 3)) out.push({ x: v[1], z: v[2], room, used: true });
    return out;
  }
  _door(ctx, x, y, used, s) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = used ? '#ffb347' : 'rgba(10,20,30,0.85)'; ctx.strokeStyle = used ? '#2a1606' : '#ffffff'; ctx.lineWidth = 1.4 * s;
    ctx.beginPath(); ctx.moveTo(-3.5 * s, 4.5 * s); ctx.lineTo(-3.5 * s, -1.5 * s); ctx.arc(0, -1.5 * s, 3.5 * s, Math.PI, 0); ctx.lineTo(3.5 * s, 4.5 * s); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
  _diamond(ctx, x, y, color, s) {
    ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 4); ctx.fillStyle = color; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.5 * s;
    ctx.fillRect(-4.5 * s, -4.5 * s, 9 * s, 9 * s); ctx.strokeRect(-4.5 * s, -4.5 * s, 9 * s, 9 * s); ctx.restore();
  }
  _arrow(ctx, x, y, a, s, fill = '#ffffff', stroke = '#1b4fb5') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(a);
    ctx.fillStyle = fill; ctx.strokeStyle = stroke; ctx.lineWidth = 2 * s; ctx.lineJoin = 'round';
    ctx.beginPath(); ctx.moveTo(0, -8 * s); ctx.lineTo(6 * s, 6 * s); ctx.lineTo(0, 3 * s); ctx.lineTo(-6 * s, 6 * s); ctx.closePath(); ctx.stroke(); ctx.fill();
    ctx.restore();
  }

  // ---- the minimap: north-up, or turning with the camera (Settings → Minimap); his arrow in the middle
  miniToCanvas(x, z) {
    const M = this._mini; if (!M) return [0, 0];
    const dx = (x - M.cx) * M.k, dz = (z - M.cz) * M.k, c = Math.cos(M.phi), s = Math.sin(M.phi);
    return [M.W / 2 + dx * c - dz * s, M.W / 2 + dx * s + dz * c];
  }
  drawMinimap() {
    const g = this.game, ctx = this.miniCtx, h = g.hero, R = g.room;
    if (!this._miniSized) { const css = this.mini.clientWidth || 170, w = Math.max(190, Math.round(css * Math.min(2, devicePixelRatio || 1))); if (this.mini.width !== w) this.mini.width = this.mini.height = w; this._miniSized = true; }
    const W = this.mini.width, indoor = R && !R.outdoor, region = indoor ? null : regionOf(g);
    const B = indoor ? this.mapBase(null, R) : this._base(region);
    // (outdoors its base map is built by mapTick, which runs right before: PERF-HIGH)
    this.miniRoom = indoor ? R.id : null;
    const mode = this.miniMode = g.settings?.minimap === 'camera' ? 'camera' : 'north';
    const y = g.camRig?.yaw ?? 0, phi = mode === 'camera' ? -Math.PI / 2 - Math.atan2(-Math.cos(y), -Math.sin(y)) : 0;
    const view = indoor ? 24 : 70, k = W / view, sc = W / 190;
    // (PERF-CPU: the same picture is not drawn again: unless he moved, turned, the map turned, the base map or the room
    //  changed, it is redrawn 4 times a second at most — for the markers. A canvas drawn every frame is GPU-process work.)
    const now = performance.now(), Q = (this._miniQ ??= {});
    if (Q.x === h.pos.x && Q.z === h.pos.z && Q.a === h.angle && Q.phi === phi && Q.done === B.done && Q.B === B && Q.room === this.miniRoom && Q.W === W && now - Q.t < 250) return;
    Q.x = h.pos.x; Q.z = h.pos.z; Q.a = h.angle; Q.phi = phi; Q.done = B.done; Q.B = B; Q.room = this.miniRoom; Q.W = W; Q.t = now;
    this._mini = { cx: h.pos.x, cz: h.pos.z, k, phi, W };
    ctx.save();
    ctx.clearRect(0, 0, W, W);
    ctx.beginPath(); ctx.arc(W / 2, W / 2, W / 2 - 2, 0, Math.PI * 2); ctx.clip();
    const pal = indoor ? null : palOf(region);
    ctx.fillStyle = indoor ? '#161e28' : `rgb(${pal.deep.join(',')})`; ctx.fillRect(0, 0, W, W);
    if (B.done) {
      // only the part of the base around him (its corners reach out to the circle's when turned)
      const half = view * 0.72, s = B.N / B.s;
      const x0 = Math.max(B.X0, h.pos.x - half), z0 = Math.max(B.Z0, h.pos.z - half), x1 = Math.min(B.X0 + B.s, h.pos.x + half), z1 = Math.min(B.Z0 + B.s, h.pos.z + half);
      if (x1 > x0 && z1 > z0) {
        ctx.save(); ctx.translate(W / 2, W / 2); ctx.rotate(phi); ctx.scale(k, k); ctx.translate(-h.pos.x, -h.pos.z);
        ctx.imageSmoothingEnabled = true;
        ctx.drawImage(B.canvas, (x0 - B.X0) * s, (z0 - B.Z0) * s, (x1 - x0) * s, (z1 - z0) * s, x0, z0, x1 - x0, z1 - z0);
        ctx.restore();
      }
    } else {
      ctx.fillStyle = '#cfefff'; ctx.font = `600 ${Math.round(13 * sc)}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(t('map_loading'), W / 2, W / 2 + 22 * sc);
    }
    const inB = (x, z) => x >= B.X0 && z >= B.Z0 && x <= B.X0 + B.s && z <= B.Z0 + B.s;
    const rim = (mx, my, edge) => { const off = Math.hypot(mx - W / 2, my - W / 2) > W / 2 - 8 * sc; if (!off) return [mx, my]; if (!edge) return null; const a = Math.atan2(my - W / 2, mx - W / 2); return [W / 2 + Math.cos(a) * (W / 2 - 10 * sc), W / 2 + Math.sin(a) * (W / 2 - 10 * sc)]; };
    if (indoor) {
      for (const e of R.exits || []) { const p = rim(...this.miniToCanvas(e.x, e.z), true); if (p) this._door(ctx, p[0], p[1], true, sc); }
    } else {
      for (const p of Object.values(g.travel?.points || {})) { if (p.region !== region) continue; const q = rim(...this.miniToCanvas(p.x, p.z), false); if (q) this._diamond(ctx, q[0], q[1], MODE_COLOR[p.mode], sc * 0.8); }
      for (const d of this._doors(region)) { const q = rim(...this.miniToCanvas(d.x, d.z), false); if (q) this._door(ctx, q[0], q[1], d.used, sc * 0.9); }
      for (const m of this._markers()) {
        if (!inB(m.x, m.z)) continue;
        const q = rim(...this.miniToCanvas(m.x, m.z), m.edge); if (!q) continue;
        this._marker(ctx, q[0], q[1], m, sc);
      }
    }
    this._arrow(ctx, W / 2, W / 2, -h.angle + Math.PI + phi, sc);
    if (indoor) {
      const name = roomName(R.id);
      ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, W - 40 * sc, W, 40 * sc);
      ctx.fillStyle = '#e8fbff'; ctx.font = `600 ${Math.round(13 * sc)}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText(name, W / 2, W - 24 * sc, W * 0.62);
    }
    ctx.restore();
    ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 2 * sc;
    ctx.beginPath(); ctx.arc(W / 2, W / 2, W / 2 - 2, 0, Math.PI * 2); ctx.stroke();
    // north on the rim (it turns with the map in "Turns with camera")
    const nx = W / 2 + Math.sin(phi) * (W / 2 - 11 * sc), ny = W / 2 - Math.cos(phi) * (W / 2 - 11 * sc);
    ctx.fillStyle = '#0b1a26'; ctx.strokeStyle = 'rgba(255,255,255,0.85)'; ctx.lineWidth = 1.5 * sc;
    ctx.beginPath(); ctx.arc(nx, ny, 8 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe35a'; ctx.font = `800 ${Math.round(11 * sc)}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t('map_north'), nx, ny + 0.5);
    ctx.textBaseline = 'alphabetic';
  }

  _marker(ctx, x, y, m, scale) {
    ctx.save();
    ctx.translate(x, y);
    const r = (m.r || 4) * scale;
    if (m.kind === 'star') {
      ctx.fillStyle = m.color; ctx.strokeStyle = '#222'; ctx.lineWidth = 1.5 * Math.max(1, scale / 1.5);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2 - Math.PI / 2; const rr = i % 2 ? r * 0.45 : r; ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr); }
      ctx.closePath(); ctx.fill(); ctx.stroke();
    } else {
      ctx.fillStyle = m.color; ctx.strokeStyle = '#111'; ctx.lineWidth = 1.2 * Math.max(1, scale / 1.5);
      ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    }
    ctx.restore();
  }

  // ---- the Holomap: the planet he is on (VP-9, CONNECT), the region he is in drawn from the world, zoom and pan
  openHolomap() {
    $('#holomap').classList.remove('hidden');
    this._closeReq = false; this._ptr.clear(); this._wheel = null; this._drag = [0, 0]; this._pinch = 1;
    this._holoSize();
    this._findHim = true;   // (the view is kept between openings; if he is out of it, it moves to him)
  }
  closeHolomap() { $('#holomap').classList.add('hidden'); this._ptr.clear(); this.holoRoom = null; }
  _holoSize() {
    const c = this.holo, r = c.getBoundingClientRect(), dpr = Math.min(2, devicePixelRatio || 1);
    const w = Math.max(160, Math.min(2400, Math.round(r.width * dpr))), h = Math.max(120, Math.min(1600, Math.round(r.height * dpr)));
    if (c.width !== w || c.height !== h) { c.width = w; c.height = h; }
    this._holoCss = r.width || w;
  }
  // input and drawing, each frame the map is open; true when it closes
  holomapUpdate(input, dt) {
    if (this._closeReq) { this._closeReq = false; return true; }
    if ((input.pressed('map') && input.lastDevice !== 'pad') || input.menu('back')) return true;   // (on a pad LT opens it and zooms out in it: B or Menu close)
    const c = this.holo;
    if (Math.abs(c.getBoundingClientRect().width - this._holoCss) > 1) this._holoSize();
    const w = this._where(), region = w.region, B = this.mapBase(region), W = c.width, H = c.height;
    const ct = B.content, cw = ct[2] - ct[0] + 12, ch = ct[3] - ct[1] + 12, inset = this._insetSize(W, H);
    // zoom 1 fits the region's land (beside the planet's inset when the map is wide)
    const wide = W > H * 1.25, fit = Math.min((W - (wide ? inset : 0)) / cw, H / ch);
    let V = this._views[region];
    if (V && (input.pressed('view') || input.keys.has('Home'))) V = null;   // the whole map again
    if (!V) V = this._views[region] = { zoom: 1, cx: (ct[0] + ct[2]) / 2 - (wide ? inset / 2 / fit : 0), cz: (ct[1] + ct[3]) / 2 };
    const K = input.keys;
    let z = V.zoom, anchor = null;
    if (K.has('Equal') || K.has('NumpadAdd') || K.has('PageUp') || input.down('weapons')) z *= Math.exp(1.8 * dt);
    if (K.has('Minus') || K.has('NumpadSubtract') || K.has('PageDown') || input.down('wheel') || input.down('padmap')) z *= Math.exp(-1.8 * dt);   // (a pad: LT, at once: input.js)
    if (input.pressed('focus') || (PAD1412 && input.pressed('p_rb'))) z *= 1.5;   // (PAD-1412: the physical RB; Focus is R3's, the centre here)
    if (input.pressed('swap') || (PAD1412 && input.pressed('p_lb'))) z /= 1.5;
    if (this._wheel) { z *= Math.pow(1.25, -this._wheel.n); anchor = [this._wheel.x * W, this._wheel.y * H]; this._wheel = null; }
    if (this._pinch !== 1) { z *= this._pinch; this._pinch = 1; }
    z = Math.min(6, Math.max(0.6, z));
    if (anchor) {   // the point under the cursor stays put
      const p0 = fit * V.zoom, p1 = fit * z, wx = V.cx + (anchor[0] - W / 2) / p0, wz = V.cz + (anchor[1] - H / 2) / p0;
      V.cx = wx - (anchor[0] - W / 2) / p1; V.cz = wz - (anchor[1] - H / 2) / p1;
    }
    V.zoom = z;
    const ppm = fit * z;
    const mv = input.move(), sp = (Math.min(W, H) * 0.8 / ppm) * dt;
    V.cx += mv.x * sp; V.cz -= mv.y * sp;
    if (this._drag[0] || this._drag[1]) { const r = W / (this._holoCss || W); V.cx -= this._drag[0] * r / ppm; V.cz -= this._drag[1] * r / ppm; this._drag = [0, 0]; }
    if ((input.pressed('recenter') || input.pressed('recenterPad') || input.pressed('action')) && w.x != null) { V.cx = w.x; V.cz = w.z; V.zoom = Math.max(V.zoom, 2.5); }
    if (this._findHim && w.x != null) {
      const x = W / 2 + (w.x - V.cx) * ppm, y = H / 2 + (w.z - V.cz) * ppm;
      if (x < W * 0.1 || y < H * 0.1 || x > W * 0.9 || y > H * 0.9) { V.cx = w.x; V.cz = w.z; }
    }
    this._findHim = false;
    V.cx = Math.min(B.X0 + B.s, Math.max(B.X0, V.cx)); V.cz = Math.min(B.Z0 + B.s, Math.max(B.Z0, V.cz));
    this.holoView = { cx: V.cx, cz: V.cz, ppm: fit * V.zoom, W, H, zoom: V.zoom, region };
    this._hint(input);
    this._drawHolo(w, B, this.game.time);
    return false;
  }
  // (kept for callers that only want the picture: the current view, no input)
  drawHolomap(time) { if (!this.holoView) return; this._drawHolo(this._where(), this.mapBase(this._where().region), time); }
  _insetSize(W, H) { return Math.round(Math.min(W, H) * 0.27); }

  // the controls line: the keys in use (rebound keys by their names), the pad's buttons, or touch
  _hint(input) {
    const L = (a) => keyLabel(keyFor(a)), dev = input.lastDevice;
    const move = ['up', 'left', 'down', 'right'].map(L), mv = move.every((s) => s.length === 1) ? move.join('') : move.join('/');
    const G = new Glyphs(input), pad = dev === 'pad';   // (CONTROLS-157: on a pad its buttons, as glyphs in the style in use)
    const zoom = pad ? G.c('lt') + ' / ' + G.c('rt') : '';
    const txt = pad ? t('map_hint_pad', { move: G.c('ls'), zoom, centre: G.c('r3'), whole: G.c('l3'), close: G.c('b') }) : dev === 'touch' ? t('map_hint_touch') : t('map_hint_kbd', { move: mv, zoom: '+/−', centre: L('recenter'), whole: L('view'), close: `${L('map')}/${L('pause')}` });
    const key = txt + '|' + (dev === 'pad' ? input.style() : '');
    if (key !== this._hintTxt) { this._hintTxt = key; $('#holomap .hint').innerHTML = G.fill(hintLine(txt)); }   // (HE-LTR: each key beside its word, in English's order)
  }

  _drawHolo(w, B, time) {
    const g = this.game, ctx = this.holoCtx, V = this.holoView, { W, H, ppm } = V, region = w.region, planet = planetOf(region);
    const R = w.inside, key = region + '|' + (R?.id || '');
    if (this._holoTitle !== key) {
      this._holoTitle = key;
      $('#holomap .title').textContent = t('map_holo') + ' · ' + t('map_' + planet) + ' · ' + t(REGION_NAME(region)) + (R ? ` · ${t('map_inside')}: ${roomName(R.id)}` : '');
    }
    const sc = W / (this._holoCss || W), big = document.body.classList.contains('big-text') ? 1.2 : 1, still = this._still();
    const px = (x) => W / 2 + (x - V.cx) * ppm, pz = (z) => H / 2 + (z - V.cz) * ppm;
    const pal = palOf(region);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = `rgb(${pal.deep.join(',')})`; ctx.fillRect(0, 0, W, H);
    ctx.imageSmoothingEnabled = true;
    if (B.done) ctx.drawImage(B.canvas, px(B.X0), pz(B.Z0), B.s * ppm, B.s * ppm);
    // the hologram: a faint tint and scanlines (still with reduced motion)
    ctx.fillStyle = planet === 'zeelich' ? 'rgba(255,120,220,0.05)' : 'rgba(40,200,255,0.06)'; ctx.fillRect(0, 0, W, H);
    ctx.fillStyle = 'rgba(0,0,0,0.07)';
    const step = Math.max(3, Math.round(3 * sc));
    for (let y = still ? 0 : (time * 24 * sc) % step; y < H; y += step) ctx.fillRect(0, y, W, Math.max(1, sc * 0.7));
    const inV = (x, y, m = 0) => x >= -m && y >= -m && x <= W + m && y <= H + m;
    const pts = [];   // markers, for the labels to keep clear of
    const ms = sc * 1.5, ppc = ppm / sc;   // (screen px per metre: the smaller places are named once there is room)
    const minor = ppc >= (HOLONAMES ? 2.2 : 2.6) || V.zoom >= 1.7, doors = ppc >= 7;   // (HOLONAMES: on a 1280 × 720 window too)
    // places: a small dot where each is (the minor ones once zoomed in)
    const places = (this._places[region] ||= regionPlaces(g, region));
    for (const p of places) {
      if (p.prio > 1 && !minor) continue;
      const x = px(p.x), y = pz(p.z); if (!inV(x, y)) continue;
      ctx.fillStyle = '#ffffff'; ctx.strokeStyle = '#102030'; ctx.lineWidth = 1.5 * sc;
      ctx.beginPath(); ctx.arc(x, y, 3 * sc, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
      pts.push({ m: { label: p.label }, prio: p.prio, x, y, r: 4 * sc });
    }
    // doors (filled: one he went in by), travel points
    for (const d of this._doors(region)) {
      const x = px(d.x), y = pz(d.z); if (!inV(x, y)) continue;
      this._door(ctx, x, y, d.used, ms);
      const named = HOLONAMES && minor && (d.used || NAMED_DOORS.has(d.room));   // (HOLONAMES: as in LBA2, the places it names, and those he has been in)
      pts.push({ m: { label: doors || named ? roomName(d.room) : null }, prio: named ? 2 : 3, x, y, r: 6 * ms });
    }
    for (const p of Object.values(g.travel?.points || {})) {
      if (p.region !== region) continue;
      const x = px(p.x), y = pz(p.z); if (!inV(x, y)) continue;
      this._diamond(ctx, x, y, MODE_COLOR[p.mode], ms);
      pts.push({ m: { label: minor ? t('p_' + p.mode) : null }, prio: 2, x, y, r: 7 * ms });
    }
    // the story's markers (objective stars; people on Citadel); a star off the view gets an arrow at the edge
    const inB = (x, z) => x >= B.X0 && z >= B.Z0 && x <= B.X0 + B.s && z <= B.Z0 + B.s;
    for (const m of this._markers()) {
      if (m.minimapOnly || !inB(m.x, m.z)) continue;
      const x = px(m.x), y = pz(m.z);
      if (!inV(x, y)) { if (m.kind === 'star') this._edgeArrow(ctx, x, y, W, H, sc, m.color); continue; }
      const s = m.kind === 'star' ? ms * 1.3 : ms * 0.7;
      this._marker(ctx, x, y, m, s);
      pts.push({ m, prio: m.kind === 'star' ? 0 : 3, x, y, r: (m.r || 4) * s, soft: HOLONAMES && !m.label && m.kind !== 'star' });   // (soft: a person's dot, which walks about, doesn't take a place's name off the map)
    }
    // Twinsen: his arrow shows his facing (indoors: a ring at the door he went in by)
    let hx = null, hy = null;
    if (w.x != null) {
      hx = px(w.x); hy = pz(w.z);
      const pulse = still ? 13 * sc : (12 + Math.sin(time * 5) * 3) * sc;
      ctx.strokeStyle = '#7ff'; ctx.lineWidth = 2.2 * sc;
      ctx.beginPath(); ctx.arc(hx, hy, pulse, 0, Math.PI * 2); ctx.stroke();
      if (R) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.arc(hx, hy, 4.5 * sc, 0, Math.PI * 2); ctx.fill(); }
      else this._arrow(ctx, hx, hy, -g.hero.angle + Math.PI, sc * 1.25);
      if (!inV(hx, hy)) this._edgeArrow(ctx, hx, hy, W, H, sc, '#7ff');
    }
    this.holoHero = { x: hx, y: hy, region, planet, angle: g.hero.angle, inside: R?.id || null };
    // the corners: the planet (top-left), the compass (top-right), the scale (bottom-left), the room (bottom-right)
    const IN = this._insetSize(W, H), mg = Math.round(8 * sc);
    const rects = [{ x: 0, y: 0, w: IN + mg, h: IN + mg }];
    ctx.save(); ctx.translate(mg, mg); this._planetInset(ctx, IN, planet, region, still ? 0 : time); ctx.restore();
    const cr = 18 * sc, cxp = W - mg - cr, cyp = mg + 14 * sc + cr;
    this._compass(ctx, cxp, cyp, cr, sc);
    rects.push({ x: cxp - cr - 2, y: 0, w: W - (cxp - cr - 2), h: cyp + cr + 4 });
    rects.push(this._scaleBar(ctx, mg, H - mg, ppm, sc, big));
    this.holoRoom = null;
    if (R) rects.push(this._roomInset(ctx, R, W, H, mg, sc, big));
    if (hx != null) pts.push({ m: {}, prio: 9, x: hx, y: hy, r: 14 * sc });
    this.holoLabels = this._placeLabels(ctx, pts, W, H, rects, sc * big);
  }
  _edgeArrow(ctx, x, y, W, H, sc, color) {
    const a = Math.atan2(y - H / 2, x - W / 2), m = 18 * sc;
    const t0 = Math.min(Math.abs((W / 2 - m) / (Math.cos(a) || 1e-6)), Math.abs((H / 2 - m) / (Math.sin(a) || 1e-6)));
    const ex = W / 2 + Math.cos(a) * t0, ey = H / 2 + Math.sin(a) * t0;
    this._arrow(ctx, ex, ey, a + Math.PI / 2, sc * 1.1, color, '#111');
  }
  _compass(ctx, x, y, r, sc) {
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(2,10,20,0.78)'; ctx.strokeStyle = 'rgba(160,240,255,0.8)'; ctx.lineWidth = 1.5 * sc;
    ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#ffe35a'; ctx.beginPath(); ctx.moveTo(0, -r * 0.62); ctx.lineTo(r * 0.24, 0); ctx.lineTo(-r * 0.24, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#9ab'; ctx.beginPath(); ctx.moveTo(0, r * 0.62); ctx.lineTo(r * 0.24, 0); ctx.lineTo(-r * 0.24, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#ffffff'; ctx.font = `800 ${Math.round(11 * sc)}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(t('map_north'), 0, -r - 7 * sc);   // (above the dial)
    ctx.restore();
  }
  _scaleBar(ctx, x, y, ppm, sc, big) {
    const want = 110 * sc / ppm, nice = [5, 10, 20, 25, 50, 100, 200].find((v) => v >= want * 0.6) || 200, len = nice * ppm;
    const fs = Math.round(12 * sc * big), h = fs + 14 * sc;
    ctx.save();
    ctx.fillStyle = 'rgba(2,10,20,0.7)'; ctx.fillRect(x, y - h, len + 16 * sc, h);
    ctx.strokeStyle = '#e8fbff'; ctx.lineWidth = 2 * sc;
    ctx.beginPath(); ctx.moveTo(x + 8 * sc, y - 8 * sc - 4 * sc); ctx.lineTo(x + 8 * sc, y - 8 * sc); ctx.lineTo(x + 8 * sc + len, y - 8 * sc); ctx.lineTo(x + 8 * sc + len, y - 12 * sc); ctx.stroke();
    ctx.fillStyle = '#e8fbff'; ctx.font = `600 ${fs}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    ctx.fillText(`${nice} m`, x + 8 * sc + len / 2, y - 11 * sc);
    ctx.restore();
    return { x, y: y - h, w: len + 16 * sc, h };
  }
  // indoors: the room's plan, his arrow in it, its doors
  _roomInset(ctx, R, W, H, mg, sc, big) {
    const B = this.mapBase(null, R), S = Math.round(Math.min(W, H) * 0.36), x0 = W - mg - S, fs = Math.round(13 * sc * big), th = fs + 10 * sc, y0 = H - mg - S - th;
    ctx.save();
    ctx.fillStyle = 'rgba(2,10,20,0.88)'; ctx.fillRect(x0, y0, S, S + th);
    ctx.strokeStyle = 'rgba(160,240,255,0.8)'; ctx.lineWidth = 2 * sc; ctx.strokeRect(x0 + 1, y0 + 1, S - 2, S + th - 2);
    ctx.fillStyle = '#ffe35a'; ctx.font = `700 ${fs}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(roomName(R.id), x0 + S / 2, y0 + th / 2 + 1, S - 12 * sc);
    const ct = B.content, cw = ct[2] - ct[0] + 2, ch = ct[3] - ct[1] + 2, k = (S - 16 * sc) / Math.max(cw, ch);
    const ox = x0 + S / 2 - ((ct[0] + ct[2]) / 2) * k, oz = y0 + th + S / 2 - ((ct[1] + ct[3]) / 2) * k;
    ctx.beginPath(); ctx.rect(x0 + 2, y0 + th, S - 4, S - 2); ctx.clip();
    ctx.drawImage(B.canvas, ox + B.X0 * k, oz + B.Z0 * k, B.s * k, B.s * k);
    for (const e of R.exits || []) this._door(ctx, ox + e.x * k, oz + e.z * k, true, sc * 1.3);
    const h = this.game.hero;
    this._arrow(ctx, ox + h.pos.x * k, oz + h.pos.z * k, -h.angle + Math.PI, sc * 1.2);
    ctx.restore();
    this.holoRoom = R.id;
    return { x: x0, y: y0, w: S, h: S + th };
  }

  // (PLANETS-2412) the small globe's own shape: a few of its lines, and what makes each planet itself: Twinsun's mountains round
  // its equator and the white desert on its south pole, the core that glows in Zeelich, Ballastra's one canal
  _glassGlobe(ctx, G, tilt, planet, R0) {
    const line = (f, n, color, w, far = 0.3) => { ctx.strokeStyle = color; ctx.lineWidth = w; const base = ctx.globalAlpha; let was = null, a = tilt(f(0)); for (let i = 1; i <= n; i++) { const b = tilt(f(i / n)), front = b[2] >= 0; if (front !== was) { if (was !== null) ctx.stroke(); ctx.globalAlpha = base * (front ? 1 : far); ctx.beginPath(); ctx.moveTo(a[0], a[1]); was = front; } ctx.lineTo(b[0], b[1]); a = b; } ctx.stroke(); ctx.globalAlpha = base; };
    const c = PLANET_LOOK[planet][2], k = Math.max(1, R0 / 60); ctx.save(); ctx.lineJoin = 'round'; ctx.globalAlpha = 0.3;
    for (const la of [-60, -30, 0, 30, 60]) line((q) => G(la, q * 360), 48, c, 0.8 * k); for (let lo = 0; lo < 180; lo += 30) line((q) => G(q * 360, lo), 48, c, 0.8 * k);
    ctx.globalAlpha = 1;
    if (planet === 'twinsun') { line((q) => { const i = Math.round(q * 72); return G(i % 2 ? 6 + 2.5 * Math.sin(i * 1.7) : -3 + 1.5 * Math.sin(i * 2.3), i * 5, i % 2 ? 1.045 : 1.01); }, 72, 'rgba(214,228,240,0.72)', 1.15 * k, 0.2);   // (calmer than the dot that says where he is)
      const P = []; for (let i = 0; i < 28; i++) P.push(G(-71 + 3 * Math.sin(i * 1.9), (i * 360) / 28)); ctx.beginPath(); P.map(tilt).forEach((p, i) => (i ? ctx.lineTo(p[0], p[1]) : ctx.moveTo(p[0], p[1]))); ctx.closePath(); ctx.globalAlpha = G(-90, 0)[2] > 0 ? 0.75 : 0.25; ctx.fillStyle = '#e2b87a'; ctx.fill(); }
    if (planet === 'zeelich') { const o = tilt([0, 0, 0]), g = ctx.createRadialGradient(o[0], o[1], 0, o[0], o[1], R0 * 0.62); g.addColorStop(0, 'rgba(255,120,70,0.6)'); g.addColorStop(1, 'rgba(255,90,60,0)'); ctx.fillStyle = g; ctx.beginPath(); ctx.arc(o[0], o[1], R0 * 0.62, 0, Math.PI * 2); ctx.fill(); }
    if (planet === 'ballastra') line((q) => G(34 - 69 * q, 12 - 40 * q + 38 * q * q), 24, '#7fe0ea', 2.4 * k);
    ctx.restore();
  }

  _globeLink(ctx, G, tilt, A, B, color, dashed) {   // an open way, over the ball from place to place
    const xyz = ([a, b]) => { const p = (a * Math.PI) / 180, q = (b * Math.PI) / 180; return [Math.cos(p) * Math.sin(q), Math.sin(p), Math.cos(p) * Math.cos(q)]; }, u = xyz(A), v = xyz(B), w = Math.acos(Math.max(-1, Math.min(1, u[0] * v[0] + u[1] * v[1] + u[2] * v[2]))), s = Math.sin(w) || 1; let a = null;
    ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = 2;
    for (let i = 0; i <= 20; i++) { const k = i / 20, m = Math.sin((1 - k) * w) / s, n = Math.sin(k * w) / s, d = [0, 1, 2].map((q) => (w < 1e-3 ? u[q] : u[q] * m + v[q] * n)), h = (A[2] || 1) * (1 - k) + (B[2] || 1) * k + 0.1 * Math.sin(k * Math.PI), b = tilt(G((Math.asin(Math.max(-1, Math.min(1, d[1]))) * 180) / Math.PI, (Math.atan2(d[0], d[2]) * 180) / Math.PI, h));
      if (a && !(dashed && i % 2)) { ctx.globalAlpha = b[2] < 0 ? 0.3 : 1; ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke(); } a = b; }
    ctx.restore();
  }

  // the planet: its places at their places on a schematic globe, the open travel links between them
  _planetInset(ctx, S, planet, region, time) {
    const g = this.game, T = g.travel;
    ctx.save();
    ctx.fillStyle = 'rgba(2,10,20,0.82)'; ctx.fillRect(0, 0, S, S);
    ctx.strokeStyle = 'rgba(160,240,255,0.7)'; ctx.lineWidth = 2; ctx.strokeRect(1, 1, S - 2, S - 2);
    const cx = S / 2, cy = S / 2 + 8, R0 = S * 0.36;
    const grd = ctx.createRadialGradient(cx - R0 * 0.3, cy - R0 * 0.3, R0 * 0.1, cx, cy, R0);
    if (PLANETS2412) { const c = PLANET_LOOK[planet]; grd.addColorStop(0, c[0]); grd.addColorStop(1, c[1]); } else if (planet === 'zeelich') { grd.addColorStop(0, '#f8d8ec'); grd.addColorStop(1, '#8a5a8a'); } else { grd.addColorStop(0, '#7ad0ff'); grd.addColorStop(1, '#1a4a7a'); }
    ctx.fillStyle = grd; ctx.beginPath(); ctx.arc(cx, cy, R0, 0, Math.PI * 2); ctx.fill();
    const G = PLANETS2412 ? globe2412(region) : null, tilt = (v) => [cx + v[0] * R0, cy + v[1] * R0, v[2]];
    if (G) this._glassGlobe(ctx, G, tilt, planet, R0);
    const at = (id) => { if (G) { const a = PLANET_AT[id]; return a ? tilt(G(a[0], a[1], a[2])) : null; }  const p = PLANET_POS[id]; return p ? [cx + p[0] * R0, cy + p[1] * R0] : null; };
    // the open links
    const fs = Math.max(10, Math.round(S / 20));
    ctx.font = `600 ${fs}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    let shipN = 0; const flights = new Set();
    for (const r of T?.routes || []) {
      if (!r.gate(g.story)) continue;
      const A = T.points[r.a], Bp = T.points[r.b];
      if (r.mode === 'ship') {   // off the planet
        const here = planetOf(A.region) === planet ? A : Bp, p = at(here.region); if (!p) continue;
        ctx.strokeStyle = MODE_COLOR.ship; ctx.setLineDash([4, 4]); ctx.lineWidth = 2;
        const other = planetOf((here === A ? Bp : A).region);
        if (G) { flights.add(other); ctx.globalAlpha = p[2] < 0 ? 0.35 : 1; }   // (PLANETS-2412: each planet is named once, over the globe, not across it)
        ctx.beginPath(); ctx.moveTo(p[0], p[1]); ctx.lineTo(S - 14, G ? 22 + 2 * fs : 16); ctx.stroke(); ctx.setLineDash([]); ctx.globalAlpha = 1;
        if (G) continue;
        const ly = 30 + (shipN++) * (fs + 3);   // (EXP-2: one line a destination planet, under each other)
        ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; ctx.fillText(t('map_to_' + other), S - 8, ly); ctx.textAlign = 'center';
        continue;
      }
      if (planetOf(A.region) !== planet) continue;
      if (r.mode === 'shuttle' && A.id !== 'zeelich_shuttle' && Bp.id !== 'zeelich_shuttle') continue;   // (drawn as a star from the spaceport island)
      const a = at(A.region), b = at(Bp.region); if (!a || !b) continue;
      if (G) { this._globeLink(ctx, G, tilt, PLANET_AT[A.region], PLANET_AT[Bp.region], MODE_COLOR[r.mode], r.mode === 'glider'); continue; }
      ctx.strokeStyle = MODE_COLOR[r.mode]; ctx.lineWidth = 2; ctx.setLineDash(r.mode === 'glider' ? [5, 3] : []);
      ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.quadraticCurveTo((a[0] + b[0]) / 2 + (b[1] - a[1]) * 0.2, (a[1] + b[1]) / 2 - (b[0] - a[0]) * 0.2, b[0], b[1]); ctx.stroke(); ctx.setLineDash([]);
    }
    ctx.fillStyle = '#fff'; ctx.textAlign = 'right'; [...flights].forEach((o, i) => ctx.fillText(t('map_to_' + o), S - 8, 13 + i * (fs + 3))); ctx.textAlign = 'center';
    // the places
    for (const id of PLANETS[planet]) {
      const p = at(id); if (!p || !g.regions.has(id) && id !== 'citadel') continue;
      ctx.globalAlpha = p[2] < 0 ? 0.45 : 1; ctx.fillStyle = id === region ? '#fff' : '#cfeeff'; ctx.strokeStyle = '#111'; ctx.lineWidth = 1;
      ctx.beginPath(); ctx.arc(p[0], p[1], id === region ? 4.5 : 3, 0, Math.PI * 2); ctx.fill(); ctx.stroke(); ctx.globalAlpha = 1;
      if (id === region) { ctx.strokeStyle = '#7ff'; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(p[0], p[1], 7 + Math.sin(time * 5) * 2, 0, Math.PI * 2); ctx.stroke(); }
      if (id === region || (S >= 120 * (this.holo.width / (this._holoCss || this.holo.width)) && planet === 'twinsun')) { ctx.fillStyle = '#e8fbff'; ctx.strokeStyle = 'rgba(0,0,0,0.8)'; ctx.lineWidth = 3; const ly = p[1] + ((G ? p[1] < cy : PLANET_POS[id][1] < 0) ? -10 : 11); const tx = t(SHORT_NAME(id)); ctx.strokeText(tx, p[0], ly); ctx.fillText(tx, p[0], ly); }
    }
    // (WAVE5 H-14: Ilka's warm-ground map, once copied: a violet ring round each place where a singing crystal still hums)
    const hums = g.story?.depth?.w5?.humRegions?.();
    if (hums?.size) {
      let any = false;
      for (const id of PLANETS[planet]) {
        const p = at(id); if (!p || !hums.has(id)) continue;
        any = true; ctx.strokeStyle = '#d090ff'; ctx.lineWidth = 2; ctx.setLineDash([3, 2]);
        ctx.beginPath(); ctx.arc(p[0], p[1], 10 + (time ? Math.sin(time * 3) * 1.5 : 0), 0, Math.PI * 2); ctx.stroke(); ctx.setLineDash([]);
      }
      if (any) { ctx.fillStyle = '#e0b8ff'; ctx.font = `600 ${fs}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.textBaseline = 'bottom'; ctx.fillText('◌ ' + t('map_hums'), 8, S - 6); ctx.textBaseline = 'middle'; }
    }
    ctx.fillStyle = '#f0c040'; ctx.font = `700 ${fs + 2}px Rubik, system-ui, sans-serif`; ctx.textAlign = 'left'; ctx.fillText(t('map_' + planet).toUpperCase(), 8, 12);
    ctx.textBaseline = 'alphabetic';
    ctx.restore();
  }

  // Holomap labels, drawn after every marker and placed so that none overprints another label, a marker or a corner
  // panel (two places close together read "ToThe wellre" when both were centred above their points; VP-6). The
  // objective's star chooses first, then the main places, then the rest; each label tries above its marker, then
  // below, right, left, then further out, kept inside the map; a label that finds no free spot is left out rather
  // than drawn over another (a star's always shows). The font reads at about 13 px on screen however large the
  // canvas is (sc: canvas px per CSS px; × 1.2 with large text).
  _placeLabels(ctx, pts, W, H, rects, sc) {
    const fs = Math.round(Math.max(12, 13 * sc));
    const hit = (a, b) => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;
    const box = (o) => ({ x: o.x - o.r - 1, y: o.y - o.r - 1, w: 2 * o.r + 2, h: 2 * o.r + 2 });
    const blocks = pts.map(box).concat(rects), hard = pts.filter((o) => !o.soft).map(box).concat(rects);
    const placed = [], seen = new Set();
    const order = pts.filter((o) => o.m.label).sort((a, b) => (a.prio ?? 3) - (b.prio ?? 3));
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const o of order) {
      const text = o.m.label;
      if (seen.has(text)) continue;
      seen.add(text);
      const f = o.prio <= 1 ? Math.round(fs * 1.08) : fs;
      ctx.font = `${o.prio <= 1 ? 700 : 600} ${f}px Rubik, system-ui, sans-serif`;
      const w = ctx.measureText(text).width + 8 * sc, h = f + 4 * sc, gx = o.r + 4 * sc + w / 2, gy = o.r + 3 * sc + h / 2;
      const tries = [[0, -gy], [0, gy], [gx, 0], [-gx, 0], [gx, -h], [-gx, -h], [gx, h], [-gx, h], [0, -gy - h], [0, gy + h]];
      let at = null;
      // (HOLONAMES: a main place's name looks further out too, then over the people's dots, before it is left out)
      const more = HOLONAMES && o.prio <= 1 ? [...tries, [gx, -2 * h], [-gx, -2 * h], [gx, 2 * h], [-gx, 2 * h], [0, -gy - 2 * h], [0, gy + 2 * h]] : tries;
      for (const [B, T] of HOLONAMES && o.prio <= 2 ? [[blocks, tries], [hard, more]] : [[blocks, tries]]) {
      if (at) break;
      for (const [dx, dy] of T) {
        const cx = Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, o.x + dx)), cy = Math.min(H - h / 2 - 2, Math.max(h / 2 + 2, o.y + dy));
        const b = { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy };
        if (!placed.some((p) => hit(p, b)) && !B.some((p) => hit(p, b))) { at = b; break; }
      }
      }
      if (!at) {
        if (o.m.kind !== 'star') continue;
        const cx = Math.min(W - w / 2 - 2, Math.max(w / 2 + 2, o.x)), cy = Math.min(H - h / 2 - 2, Math.max(h / 2 + 2, o.y - gy));
        at = { x: cx - w / 2, y: cy - h / 2, w, h, cx, cy };
      }
      placed.push(at);
      ctx.fillStyle = o.m.kind === 'star' ? '#ffe35a' : '#f2fcff'; ctx.strokeStyle = 'rgba(0,10,20,0.88)'; ctx.lineWidth = 4 * sc; ctx.lineJoin = 'round';
      ctx.strokeText(text, at.cx, at.cy); ctx.fillText(text, at.cx, at.cy);
      at.text = text; at.font = f;
    }
    ctx.textBaseline = 'alphabetic';
    return placed;
  }
}
