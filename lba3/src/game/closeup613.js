// CLOSEUP-613 (FLOW-613 wave 6, the owner, 11.12: "everything in the lamp room is so small I can't aim at the right
// dial"): a close-up screen for a small device. Pressing the device's prompt opens an enlarged view of it; the player
// picks a part with left / right (it is highlighted), turns it with the action button, and closes with Back. Keyboard
// (arrows, the interact key, Esc), pad (d-pad or stick, A, B) and touch (tap a part to pick and turn it; the X closes).
// Nothing is timed and nothing is saved here: each turn goes through the device's own turn(), which changes the world
// (and its saved flags) exactly as the old prompt did. A 2D canvas over the game; no 3D pass. ?dials613=old: no close-up.
//
// A device (def) is data in, an overlay out:
//   title     a line (text key or [key, vars]): the goal, one line on top; note: a smaller line under it (optional)
//   parts()   [{ value, ring, num }]: each rotary part now (value 0..steps-1), its rim colour and the number painted over it
//   steps     positions a part has (default 3); the needle points at -60, 0, +60 degrees for 0, 1, 2 (dials613.js)
//   face(ring) a canvas of the part's face (dials613.js dialFaceCanvas)
//   turn(i)   turns part i one step in the world; returns a caption ([speakerKey|null, key, vars]) or { close, then } to
//             close the close-up and hand over (a scene the turn starts), or nothing
//   clues()   [{ canvas, text }]: small pictures beside the parts (shown only once the player has found them)
//   ready()   true when the setting is right: the action (below) is offered and selected
//   action    { label, run() }: run after the close-up closes (the device's own way, e.g. the microphone's broadcast)
//   onClose() after a close by the player
//   angle(v)  optional: the needle's angle (radians from the top) for value v, for a part that is not a 3-way dial
//   tick(dt)  optional (CU-1912): called each frame while open, for a device that moves on its own (the story does not
//             update outside play)
//   ctrl      optional: the controls line's key prefix (default 'cu613_ctrl_'; the device's own '<prefix>kbd|pad|touch'
//             with {k}, e.g. "pick a valve" in place of "pick a dial")
//   page(x, x0, y0, w, h)  LOGBOOK-613, a page to read instead of parts: no parts(), turn() or clues(); the page is drawn
//             in the box given; the action, Back, the X or a tap all close it (onClose runs). ctrl default 'cu613_ctrl_page_'
//   CLOSEUP-613 wave 1 (?closeup613w1=old: these devices keep their old prompts; CLOSEUP_W1 below), all optional:
//   paint(x, part, R, ang, on)  draws the part itself at (0, 0), radius R, in place of face() and the needle (a valve's
//             wheel, a key); ang is its animated angle, on whether it is picked
//   part.label  a line under the part (its state: "open", "STEADY"); part.lamp a colour for a small lamp beside it
//   offer     true or a function: the action is offered even before ready() (a crank, a Broadcast to try)
//   display() a big line under the panel (a keypad's entry so far)
// Reuse (the audit across the game): build a def in the device's story file and call openCloseup(game, def, part) from
// its interact case behind the device's own ?…=old switch; the picture helpers are in dials613.js.
// The game state is 'closeup' while it is open (main.js: update(dt, input)); back to 'play' when it closes.
import { BUTTONS } from './screens2612.js';   // (BUTTONS-2612: the menus' letters, gold and chosen line; ?buttons2612=old)
import { t } from './i18n.js';
import './text/dials613.js';

// CLOSEUP-613 wave 1 (CLOSEUP-INVENTORY.he.md): chapters 1-6's small devices open this screen; ?closeup613w1=old: as before
export const CLOSEUP_W1 = typeof location === 'undefined' || !/[?&]closeup613w1=old\b/.test(location.search);
// CLOSEUP-613 wave 2 (chapters 10, 15, 16, 17: closeup613w2.js); ?closeup613w2=old: those devices keep their old prompts
export const CLOSEUP_W2 = typeof location === 'undefined' || !/[?&]closeup613w2=old\b/.test(location.search);
// CLOSEUP-613 wave 3 (chapter 8's cistern, chapter 14's valve room and lamp room: closeup613w3.js); ?closeup613w3=old: as before
export const CLOSEUP_W3 = typeof location === 'undefined' || !/[?&]closeup613w3=old\b/.test(location.search);
const line = (l) => (l == null ? '' : Array.isArray(l) ? t(l[0], l[1]) : t(l));
let CU = null;   // (one at a time)
export const closeupOpen = () => !!CU;

export function openCloseup(game, def, sel = 0) {
  if (CU) CU.close(false);
  CU = new Closeup(game, def, sel);
  game.closeup613 = CU;
  game.setState('closeup');
  CU.draw();
  return CU;
}

const GOLD = BUTTONS ? '#ffd28a' : '#ffcf4a', CREAM = BUTTONS ? '#eaf8ff' : '#efe6cc';
class Closeup {
  constructor(game, def, sel) {
    this.game = game; this.def = def; this.steps = def.steps || 3;
    const parts = def.page ? [] : def.parts();   // (LOGBOOK-613: a page has no parts)
    this.sel = Math.max(0, Math.min(parts.length - 1, sel | 0));
    this.ang = parts.map((p) => this.target(p.value));
    this.faces = new Map(); this.caption = null; this.wasReady = !!def.ready?.();
    if (this.wasReady && def.action) this.sel = parts.length;
    this.opened = this.sel;   // (what is picked as it opens: the part whose prompt opened it, or the action when right; the tests' player uses it)
    const root = (this.root = document.createElement('div'));
    root.id = 'closeup613';
    root.style.cssText = 'position:fixed;inset:0;z-index:60;background:rgba(8,10,16,0.82);touch-action:none;';
    const cv = (this.cv = document.createElement('canvas'));
    cv.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;';
    root.appendChild(cv);
    const x = (this.xBtn = document.createElement('button'));
    x.type = 'button'; x.textContent = '✕'; x.setAttribute('aria-label', t('cu613_close'));
    x.style.cssText = 'position:absolute;top:14px;inset-inline-end:16px;width:48px;height:48px;font-size:26px;font-weight:800;color:#fff;background:rgba(0,0,0,0.55);border:1px solid rgba(255,255,255,0.8);cursor:pointer;';
    x.addEventListener('click', (e) => { e.stopPropagation(); this.close(true); });
    root.appendChild(x);
    cv.addEventListener('pointerdown', (e) => {
      e.preventDefault(); e.stopPropagation();
      this.game.input && (this.game.input.lastDevice = e.pointerType === 'touch' ? 'touch' : this.game.input.lastDevice);
      const r = cv.getBoundingClientRect(), px = (e.clientX - r.left) * (cv.width / r.width), py = (e.clientY - r.top) * (cv.height / r.height);
      const hit = this.hits?.find((h) => Math.hypot(px - h.x, py - h.y) < h.r || (h.w && Math.abs(px - h.x) < h.w / 2 && Math.abs(py - h.y) < h.h / 2));
      if (!hit) return;
      this.sel = hit.i;
      this.press();
    });
    document.body.appendChild(root);
  }
  target(v) { return this.def.angle ? this.def.angle(v) : ((v - (this.steps - 1) / 2) * Math.PI) / 3; }   // (the needle from the top: -60, 0, +60 degrees)
  offered(ready) { const o = this.def.offer; return !!this.def.action && (ready || (typeof o === 'function' ? !!o() : !!o)); }
  face(ring) { let c = this.faces.get(ring); if (!c) { c = this.def.face(ring); this.faces.set(ring, c); } return c; }
  // ---------------------------------------------------------------- input (main.js, state 'closeup')
  update(dt, input) {
    if (!this.root) return;
    if (this.def.page) { if (input.menu('back') || input.pressed('inventory') || input.menu('ok')) this.close(true); else this.draw(); return; }   // (LOGBOOK-613)
    this.def.tick?.(dt);   // (CU-1912: a device that moves while it is open, the bore test's needle climbing)
    if (!this.root) return;
    const n = this.def.parts().length, ready = !!this.def.ready?.(), items = n + (this.offered(ready) ? 1 : 0);
    if (ready && !this.wasReady && this.def.action) this.sel = n;   // (right: the action comes forward)
    this.wasReady = ready;
    if (this.sel >= items) this.sel = items - 1;
    if (input.menu('back') || input.pressed('inventory')) { this.close(true); return; }
    if (input.menu('left') || input.pressed('left')) { this.sel = (this.sel - 1 + items) % items; this.game.audio?.play('blip'); }
    else if (input.menu('right') || input.pressed('right')) { this.sel = (this.sel + 1) % items; this.game.audio?.play('blip'); }
    else if (input.menu('ok')) this.press();
    if (!this.root) return;
    const parts = this.def.parts();
    parts.forEach((p, i) => { const e = this.target(p.value) - this.ang[i]; this.ang[i] += Math.abs(e) < 0.002 ? e : e * Math.min(1, dt * 10); });
    this.draw();
  }
  press() {
    if (this.def.page) { this.close(true); return; }   // (LOGBOOK-613: a tap on the page closes it)
    const n = this.def.parts().length;
    if (this.sel >= n) { if (this.offered(!!this.def.ready?.())) { const a = this.def.action; this.close(false); a.run(); } return; }
    const r = this.def.turn(this.sel);
    if (r && r.close) { this.close(false); r.then?.(); return; }
    this.caption = r || null;
  }
  close(byPlayer) {
    if (!this.root) return;
    this.root.remove(); this.root = null;
    if (CU === this) { CU = null; this.game.closeup613 = null; }
    if (this.game.state === 'closeup') this.game.setState('play');
    if (byPlayer) this.def.onClose?.();
  }
  // ---------------------------------------------------------------- the picture
  draw() {
    const cv = this.cv, W = (cv.width = Math.round(innerWidth * Math.min(2, devicePixelRatio || 1))), H = (cv.height = Math.round(innerHeight * Math.min(2, devicePixelRatio || 1)));
    if (this.def.page) { this.drawPage(cv, W, H); return; }   // (LOGBOOK-613)
    const x = cv.getContext('2d'), u = Math.min(W / 1280, H / 720), parts = this.def.parts(), n = parts.length;
    const ready = !!this.def.ready?.(), clues = this.def.clues?.() || [];
    x.clearRect(0, 0, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = document.documentElement.lang === 'he' ? 'rtl' : 'ltr';
    const font = (px, w = 700) => `${BUTTONS ? Math.min(500, w) : w} ${Math.round(px * u)}px ${BUTTONS ? 'Rubik, ' : ''}system-ui, sans-serif`;
    // the goal
    x.fillStyle = GOLD; x.font = font(30, 800); x.fillText(line(this.def.title), W / 2, 62 * u);
    if (this.def.note) { x.fillStyle = CREAM; x.font = font(20, 600); x.fillText(line(this.def.note), W / 2, 104 * u); }
    // the cabinet's panel and its dials
    // (a side column kept for the clues, so they never run off the screen; the panel kept under the note)
    const side = this.def.clues ? 150 * u : 0, cy = H * 0.47;
    const R = Math.min(150 * u, ((W - 2 * side) * 0.8) / n / 2.4, (cy - 150 * u) / 1.5), gap = R * 2.5, cx0 = W / 2 - ((n - 1) * gap) / 2;
    x.fillStyle = '#17191c'; x.strokeStyle = '#8a6a30'; x.lineWidth = 6 * u;
    const foot = parts.some((p) => p.label != null || p.lamp) ? 34 * u : 0;   // (wave 1: room under the parts for their state lines)
    const pw = (n - 1) * gap + R * 2.9, ph = R * 3.0;
    x.beginPath(); x.roundRect?.(W / 2 - pw / 2, cy - ph / 2 - 18 * u, pw, ph + foot, 18 * u); x.fill(); x.stroke();
    this.hits = [];
    parts.forEach((p, i) => {
      const cx = cx0 + i * gap, on = this.sel === i;
      // the number painted over it (the window strokes' order)
      x.fillStyle = on ? GOLD : CREAM; x.font = font(36, 900); x.fillText(String(p.num ?? i + 1), cx, cy - R - 34 * u);
      x.save(); x.translate(cx, cy);
      if (on) { x.strokeStyle = GOLD; x.lineWidth = 9 * u; x.beginPath(); x.arc(0, 0, R + 16 * u, 0, Math.PI * 2); x.stroke(); }
      if (this.def.paint) { this.def.paint(x, p, R, this.ang[i], on); x.restore(); this.partFoot(x, p, cx, cy, R, u, on, font); this.hits.push({ i, x: cx, y: cy, r: R + 16 * u }); return; }   // (wave 1: the device draws its own part)
      x.fillStyle = '#b08a3a'; x.beginPath(); x.arc(0, 0, R + 6 * u, 0, Math.PI * 2); x.fill();
      x.save(); x.beginPath(); x.arc(0, 0, R, 0, Math.PI * 2); x.clip(); x.drawImage(this.face(p.ring), -R, -R, R * 2, R * 2); x.restore();
      // the needle (short: the picture it points at shows)
      x.rotate(this.ang[i]);
      x.fillStyle = '#1c1c1c'; x.fillRect(-R * 0.07, -R * 0.42, R * 0.14, R * 0.42);
      x.fillStyle = '#e8402a'; x.beginPath(); x.moveTo(0, -R * 0.56); x.lineTo(-R * 0.08, -R * 0.4); x.lineTo(R * 0.08, -R * 0.4); x.fill();
      x.fillStyle = '#2a2a2a'; x.beginPath(); x.arc(0, 0, R * 0.2, 0, Math.PI * 2); x.fill();
      x.strokeStyle = '#c9a050'; x.lineWidth = 3 * u; x.beginPath(); x.arc(0, 0, R * 0.2, 0, Math.PI * 2); x.stroke();
      x.restore();
      this.partFoot(x, p, cx, cy, R, u, on, font);
      this.hits.push({ i, x: cx, y: cy, r: R + 16 * u });
    });
    // the clues found, small, beside the dials
    if (clues.length) {
      const cw = 86 * u, chh = cw * 1.25, x0 = W / 2 + pw / 2 + 24 * u + cw / 2;
      const left = x0 + cw / 2 > W - 8 * u, bx = left ? W / 2 - pw / 2 - 24 * u - cw / 2 : x0;
      clues.forEach((c, k) => {
        const y = cy - ((clues.length - 1) * (chh + 34 * u)) / 2 + k * (chh + 34 * u);
        if (c.canvas) { x.fillStyle = '#5d7c94'; x.fillRect(bx - cw / 2, y - chh / 2, cw, chh); x.drawImage(c.canvas, bx - cw / 2, y - chh / 2, cw, chh); x.strokeStyle = '#c9a050'; x.lineWidth = 3 * u; x.strokeRect(bx - cw / 2, y - chh / 2, cw, chh); }
        x.fillStyle = CREAM; x.font = font(16, 700); x.fillText(line(c.text), bx, y + chh / 2 + 16 * u);
      });
    }
    // the turn's word, and the state
    let yb = cy + ph / 2 + 10 * u + foot;
    const disp = this.def.display?.();
    if (disp != null) { x.fillStyle = GOLD; x.font = `900 ${Math.round(52 * u)}px Georgia, 'Times New Roman', serif`; x.fillText(line(disp), W / 2, yb + 22 * u); yb += 66 * u; }
    if (ready) { x.fillStyle = '#8ef08e'; x.font = font(24, 800); x.fillText(t(this.def.readyText || 'cu613_ready'), W / 2, yb + 10 * u); yb += 46 * u; }
    else if (this.caption) {
      const c = this.caption, who = c[0] ? t('n_' + c[0]) + ': ' : '';
      x.fillStyle = '#ffffff'; x.font = font(22, 600);
      // (wave 3: a caption wider than the screen breaks at the word nearest its middle, two lines)
      const s = who + t(c[1], c[2]), rows = [s];
      if (x.measureText(s).width > W - 80 * u) { const sp = [...s.matchAll(/ /g)].map((m) => m.index), mid = sp.length ? sp.reduce((b, i) => (Math.abs(i - s.length / 2) < Math.abs(b - s.length / 2) ? i : b)) : -1; if (mid > 0) rows.splice(0, 1, s.slice(0, mid), s.slice(mid + 1)); }
      this.capText = s; this.capRows = rows.map((r) => x.measureText(r).width / W);   // (the tests: the caption as shown, each row's width a fraction of the screen)
      rows.forEach((r, k) => x.fillText(r, W / 2, yb + 10 * u + k * 30 * u)); yb += 46 * u + (rows.length - 1) * 30 * u;
    }
    // the action, offered when right
    if (this.offered(ready)) {
      const on = this.sel === n, bw = 300 * u, bh = 58 * u, by = yb + 20 * u;
      if (BUTTONS) {   // (as a menu's chosen line: the two suns, the words, the gold line)
        const s = line(this.def.action.label); x.font = font(on ? 30 : 26, 500); const w = x.measureText(s).width;
        x.fillStyle = on ? '#eaf8ff' : '#a9c9d6'; x.fillText(s, W / 2, by);
        if (on) { x.fillStyle = GOLD; x.beginPath(); x.arc(W / 2 - w / 2 - 24 * u, by - 2 * u, 7 * u, 0, Math.PI * 2); x.arc(W / 2 - w / 2 - 14 * u, by + 7 * u, 3.4 * u, 0, Math.PI * 2); x.fill(); x.fillRect(W / 2 - w / 2 - 30 * u, by + 21 * u, w + 30 * u, 3 * u); }
      } else {
        x.fillStyle = on ? GOLD : 'rgba(0,0,0,0.6)'; x.strokeStyle = GOLD; x.lineWidth = 3 * u;
        x.beginPath(); x.roundRect?.(W / 2 - bw / 2, by - bh / 2, bw, bh, 8 * u); x.fill(); x.stroke();
        x.fillStyle = on ? '#1a1206' : GOLD; x.font = font(26, 800); x.fillText(line(this.def.action.label), W / 2, by);
      }
      this.hits.push({ i: n, x: W / 2, y: by, w: bw, h: bh });
    }
    // the controls
    const I = this.game.input, dev = I?.lastDevice === 'pad' ? 'pad' : I?.lastDevice === 'touch' ? 'touch' : 'kbd';
    x.fillStyle = 'rgba(255,255,255,0.85)'; x.font = font(19, 600);
    x.fillText(t((this.def.ctrl || 'cu613_ctrl_') + dev, { k: this.game.hud?.key?.('interact') ?? 'E' }), W / 2, H - 34 * u);
  }
  // wave 1: a part's state line under it, and its lamp
  partFoot(x, p, cx, cy, R, u, on, font) {
    if (p.label == null && !p.lamp) return;
    const y = cy + R + 30 * u, s = p.label == null ? '' : line(p.label);
    x.font = font(22, 800); const w = s ? x.measureText(s).width : 0;
    if (p.lamp) { const lx = cx - w / 2 - (s ? 18 * u : 0); x.fillStyle = p.lamp; x.beginPath(); x.arc(lx, y, 9 * u, 0, Math.PI * 2); x.fill(); x.strokeStyle = '#1a1206'; x.lineWidth = 2 * u; x.stroke(); }
    if (s) { x.fillStyle = on ? GOLD : CREAM; x.fillText(s, cx + (p.lamp ? 6 * u : 0), y); }
  }
  // LOGBOOK-613: a page to read (def.page draws it), the title over it, the controls under it; the whole page taps shut
  drawPage(cv, W, H) {
    const x = cv.getContext('2d'), u = Math.min(W / 1280, H / 720);
    x.clearRect(0, 0, W, H);
    x.textAlign = 'center'; x.textBaseline = 'middle'; x.direction = document.documentElement.lang === 'he' ? 'rtl' : 'ltr';
    const font = (px, w = 700) => `${BUTTONS ? Math.min(500, w) : w} ${Math.round(px * u)}px ${BUTTONS ? 'Rubik, ' : ''}system-ui, sans-serif`;
    if (this.def.title) { x.fillStyle = GOLD; x.font = font(30, 800); x.fillText(line(this.def.title), W / 2, 52 * u); }
    const ph = 560 * u, pw = ph * 0.93, py = 90 * u;
    this.def.page(x, W / 2 - pw / 2, py, pw, ph);
    this.hits = [{ i: 0, x: W / 2, y: py + ph / 2, w: pw, h: ph }];
    const I = this.game.input, dev = I?.lastDevice === 'pad' ? 'pad' : I?.lastDevice === 'touch' ? 'touch' : 'kbd';
    x.textAlign = 'center'; x.fillStyle = 'rgba(255,255,255,0.85)'; x.font = font(19, 600);
    x.fillText(t((this.def.ctrl || 'cu613_ctrl_page_') + dev, { k: this.game.hud?.key?.('interact') ?? 'E' }), W / 2, H - 30 * u);
  }
}
