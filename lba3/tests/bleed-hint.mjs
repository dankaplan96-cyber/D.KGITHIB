// Guard for FEEDBACK-REGISTRY row 69 (P258, the tester: "is the drone boss immortal?"). Chapter 3's core: once the guardian
// is overloaded and the bleed valve not yet turned, the hint (c3_toast_bleed: it can't be destroyed, step out of the red
// ring, turn the red bleed valve) comes after 10 s of play stuck there (it was 30 s). Here, node only: the nudge rule
// (story/base.js, its text run on a stand-in) gives its toast at `after` s of being stuck and not before, once, and starts again when
// the player gets unstuck; the chapter's call asks for the bleed hint at 10 s in the core while overloaded; the hint's
// words say so in English and Hebrew.
//   node tests/bleed-hint.mjs
// Evidence: automated runtime only; the rule on a stand-in and the source, not a played fight.
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const src = (p) => fs.readFileSync(new URL('../src/game/' + p, import.meta.url), 'utf8');
let rule = null;
try {
  // (base.js pulls in three.js, which node can't load here: the method's own text, read from the file and run as it is)
  const m = /\n  nudge\(dt, id, stuck, after, key, vars\) \{\n([\s\S]*?)\n  \}\n/.exec(src('story/base.js'));
  if (!m) throw new Error('nudge() not found in story/base.js');
  // (FLOW-613: nudge() reads its policy from hint613.js and gives the Hint its live line through story.h613: the bleed's
  //  policy is null (kept on its timer), and a story with no Hint)
  const ChapterBase = { prototype: { nudge: new Function('nudgePolicy', 'return function (dt, id, stuck, after, key, vars) {\n' + m[1] + '\n};')(() => null) } };
  const run = (pattern) => { const toasts = []; const self = { story: {}, game: { state: 'play', trans: false, hud: { toast: (k) => toasts.push(k) } } }; let t = 0; const at = []; for (const [stuck, secs] of pattern) for (let s = 0; s < secs; s += 0.5) { ChapterBase.prototype.nudge.call(self, 0.5, 'bleed', stuck, 10, 'c3_toast_bleed'); t += 0.5; at.push([t, toasts.length]); } return { toasts, at }; };
  const a = run([[true, 9.5]]), b = run([[true, 10.5]]), c = run([[true, 6], [false, 1], [true, 6]]), d = run([[true, 30]]);
  rule = { before10: a.toasts.length, at10: b.toasts.length, reset: c.toasts.length, once: d.toasts.length };
} catch (e) { rule = { err: String(e).slice(0, 160) }; }
check('1. the nudge rule: none before 10 s stuck, one at 10 s, the count restarts when unstuck, once only', !rule.err && rule.before10 === 0 && rule.at10 === 1 && rule.reset === 0 && rule.once === 1, rule);
const c3 = src('story/chapter3.js');
check('2. chapter 3 asks for the bleed hint after 10 s in the core while overloaded and the valve unturned', /this\.nudge\(dt, 'bleed', core && f\.c3_overload && !f\.c3_bleed && !f\.c3_turned[^,]*, 10, 'c3_toast_bleed'\)/.test(c3));
const en = /c3_toast_bleed:\s*"([^"]+)"/.exec(src('text/ch3.js'))?.[1] || '', he = /c3_toast_bleed:\s*'([^']+)'/.exec(src('text/he/ch3.js'))?.[1] || '';
check('3. the hint says it can\'t be destroyed and names the valve, in English and Hebrew', /can't be destroyed/i.test(en) && /valve/i.test(en) && /אי אפשר להשמיד/.test(he) && /שסתום/.test(he), { en, he });
process.exit(done());
