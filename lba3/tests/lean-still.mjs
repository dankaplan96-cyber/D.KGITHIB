// Guard for FEEDBACK-REGISTRY row 10 (P119, the user 24.11: the opening film's hands and the rocking over the notebook).
// OPEN-HANDS: the notebook scene stands Twinsen on the still 'lean' pose (rig.js), not 'tinker', whose work went on under
// hands held flat on the table (the right arm pumping at 1 Hz, the chest swaying, the head bobbing 2 cm in the close-up).
// Here, node only: the 'lean' branch keeps the arms fixed (no time term in them) and only a breath on the chest (a sway of
// at most 0.005 rad), and the opening's notebook segment puts him on 'lean'.
//   node tests/lean-still.mjs
// Evidence: the source read, not the film watched.
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const rig = fs.readFileSync(new URL('../src/engine/rig.js', import.meta.url), 'utf8');
const op = fs.readFileSync(new URL('../src/game/story/opening.js', import.meta.url), 'utf8');
const lean = /\} else if \(a === 'lean'\) \{([\s\S]*?)\} else if/.exec(rig)?.[1]?.replace(/\/\/.*$/gm, '') ?? '';
const arms = lean.split('\n').filter((l) => /T\.(armL|armR|elL|elR)\s*=/.test(l)).join(' ');
const sway = /p\.torsoX = [\d.]+ \+ Math\.sin\(this\.t \* [\d.]+\) \* ([\d.]+)/.exec(lean);
check('1. the lean pose: the arms held (no time term in them)', !!arms && !/this\.t|\bw\b|w2|Math\.sin/.test(arms), { arms: arms.trim() });
check('2. the lean pose: only a breath on the chest (sway ≤ 0.005 rad)', !!sway && +sway[1] <= 0.005, { sway: sway?.[1] });
check('3. the notebook scene stands him on lean', /put\(tw, nbSpot\.x, nbSpot\.z, NB_A, 'lean'\)/.test(op));
process.exit(done());
