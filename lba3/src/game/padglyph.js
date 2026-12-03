// CONTROLS-157 (P157, docs/lba-maturity/CONTROLS-157.md): the gamepad's buttons as drawn glyphs of our own, wherever a
// hint names a control. A glyph is a <kbd> like a key cap, with the control's plain name as its text (what the tests,
// the toast log and screen readers read: "A", "LB", "D-pad →") and its shape from css/style.css (CONTROLS-157 block):
//   face buttons (a / b / x / y: bottom / right / left / top) a round button with a small four-dot diamond beside it,
//     its own position filled — the position reads even without the colours; in the PlayStation style the shapes
//     ✕ ○ □ △ (drawn as text), in the Xbox style the letters;
//   bumpers (lb / rb) a tab, triggers (lt / rt) a taller tab, View / Menu a small pill, L3 / R3 a ringed stick top,
//   the sticks a stick top with their direction, the d-pad a cross with the arm pressed lit (its text kept, hidden).
// No console maker's logo or artwork: generic shapes and letters.
import { t } from './i18n.js';

const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
const KIND = { a: 'face', b: 'face', x: 'face', y: 'face', lb: 'bump', rb: 'bump', lt: 'trig', rt: 'trig', view: 'pill', menu: 'pill', l3: 'click', r3: 'click', ls: 'stick', rs: 'stick', lsu: 'stick', lsd: 'stick', lsl: 'stick', lsr: 'stick', rsl: 'stick', rsr: 'stick', du: 'dpad', dr: 'dpad', dd: 'dpad', dl: 'dpad', dpad: 'dpad' };

// the words for the two sticks, in the language shown (the other names are the same in every language)
function ctrlText(ctrl, text) {
  if (ctrl === 'ls') return t('pad_ls');
  if (ctrl === 'rs') return t('pad_rs');
  return text;
}

// a pad control's glyph as HTML: ctrl (input.js PAD_CTRL's ids), its name (input.padName), the style ('xbox' | 'ps')
export function padGlyph(ctrl, text, style = 'xbox') {
  const kind = KIND[ctrl] || 'pill';
  return `<kbd class="pg pg-${kind}" data-pg="${ctrl}" data-pgs="${style === 'ps' ? 'ps' : 'xbox'}" dir="ltr">${esc(ctrlText(ctrl, text))}</kbd>`;
}
// the same as an element (for a <kbd> already on the page: the cut-scene's skip line)
export function setGlyph(el, ctrl, text, style = 'xbox') {
  if (!el) return;
  const name = ctrl ? ctrlText(ctrl, text) : text;
  if (el.textContent !== name) el.textContent = name;
  if (ctrl) { el.className = `pg pg-${KIND[ctrl] || 'pill'}`; el.dataset.pg = ctrl; el.dataset.pgs = style === 'ps' ? 'ps' : 'xbox'; el.dir = 'ltr'; }
  else if (el.dataset.pg) { el.className = ''; delete el.dataset.pg; delete el.dataset.pgs; el.removeAttribute('dir'); }
}
// an action's hint for the device in use: the pad's glyph, or the key's cap (<kbd>) as before
export function keyHtml(input, a) {
  if (!input?.hintOf) return `<kbd>${esc(a)}</kbd>`;
  const h = input.hintOf(a);
  return h.ctrl ? padGlyph(h.ctrl, h.text, input.style()) : `<kbd>${esc(h.text)}</kbd>`;
}
// a pad control by its id, whatever the device in use (the controls page's gamepad list)
export function ctrlHtml(input, ctrl) { return padGlyph(ctrl, input.padLabel(ctrl), input.style()); }

// For a line built as plain text and escaped later (i18n hintLine, a toast): k(action) / c(ctrl) give the plain key name
// on the keyboard (the line as it always was), and on a pad a token that fill() turns into the glyph once the text is
// escaped. The tokens are private-use characters: no letters, so the Hebrew line's own ordering (i18n bidiHe) and the
// escaping leave them be.
const TOK = /(\d+)/g;
export class Glyphs {
  constructor(input) { this.I = input; this.list = []; }
  _tok(html) { this.list.push(html); return `${this.list.length - 1}`; }
  k(a) {
    const h = this.I?.hintOf ? this.I.hintOf(a) : { text: a, ctrl: null };
    return h.ctrl ? this._tok(padGlyph(h.ctrl, h.text, this.I.style())) : h.text;
  }
  c(ctrl) { return this._tok(padGlyph(ctrl, this.I.padLabel(ctrl), this.I.style())); }
  fill(html) { return this.list.length ? String(html).replace(TOK, (m, i) => this.list[+i] ?? '') : html; }
  // the plain text of a line with tokens (the glyphs' names)
  plain(s) { return this.list.length ? String(s).replace(TOK, (m, i) => (this.list[+i] || '').replace(/<[^>]*>/g, '')) : s; }
}
