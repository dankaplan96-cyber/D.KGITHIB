// Guard for FEEDBACK-REGISTRY row 39, its lines (the pilot tester, 29.11: asked again IN the hangar, Hesk still said
// "Meet me in the hangar" and gave no help). story/steam.js: once the glider is promised (c5_glider), talking to Hesk
// gives the step in hand: the roof hatch (the red switch over the glider, a throw of the ball) until it is open, then the
// glider's cover and boarding. Here, node only: that branch in the source, "Meet me in the hangar" (c5_hesk_k2) said only
// before the promise, and the two lines' words, English and Hebrew.
//   node tests/hesk-hangar.mjs
// Evidence: the source and the text read, not a talk played (tests/chapter5.mjs plays the hangar).
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const rd = (p) => fs.readFileSync(new URL('../src/game/' + p, import.meta.url), 'utf8');
const s = rd('story/steam.js');
const hesk = s;   // (the whole file: the talk's branch is matched exactly below)
check('1. after the promise, Hesk answers the step in hand: the hatch, then boarding', /if \(f\.c5_glider\) return c\(\[\['hesk', f\.c5_hatch \? 'p207_hesk_board' : 'p207_hesk_hatch'\]\]\)/.test(hesk));
check('2. "Meet me in the hangar" (c5_hesk_k2) only before the promise (it sets c5_glider)', /if \(f\.c5_radio && !f\.c5_glider\) return c\(\[\['hesk', 'c5_hesk_k1'\], \['hesk', 'c5_hesk_k2'\]\], \(\) => \{ f\.c5_glider = true/.test(hesk) && (hesk.match(/c5_hesk_k2/g) || []).length === 1);
const all = (dir) => fs.readdirSync(new URL('../src/game/' + dir, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => rd(dir + f)).join('\n');
const v = (T, k) => new RegExp(`\\b${k}:\\s*(['"])((?:\\\\.|(?!\\1).)*)\\1`).exec(T)?.[2] ?? '';
const EN = all('text/'), HE = all('text/he/');
const hE = v(EN, 'p207_hesk_hatch'), bE = v(EN, 'p207_hesk_board'), hH = v(HE, 'p207_hesk_hatch'), bH = v(HE, 'p207_hesk_board');
check('3. the hatch line: the roof hatch, the red switch over the glider, the ball (English and Hebrew)', /hatch/i.test(hE) && /switch/i.test(hE) && /ball/i.test(hE) && /פתח הגג/.test(hH) && /מתג/.test(hH) && /כדור/.test(hH), { hE, hH });
check('4. the boarding line: the cover off the glider, climb aboard (English and Hebrew)', /cover/i.test(bE) && /aboard/i.test(bE) && /כיסוי/.test(bH) && /תעלה/.test(bH), { bE, bH });
process.exit(done());
