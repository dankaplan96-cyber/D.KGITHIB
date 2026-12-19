// Guard for FEEDBACK-REGISTRY row 87 (the user, 2.12: the Strainer Tick, why fight it and how to win). TICK-290
// (story/well71.js): as the tick first stands guard, once (its own flag, w71_tick), Twinsen says why he must get by and
// how: lure it into the current, then the ball while it's stuck. Here, node only: the trigger in the source (the tick on
// guard, across the bridge, the flag set, his line w71_tick said) and the line's words, English and Hebrew: the why
// (it won't let him by) and the how (the current, the ball).
//   node tests/tick-why.mjs
// Evidence: the source and the text read, not a played fight (tests/tick-hints.mjs covers the hints during it).
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const rd = (p) => fs.readFileSync(new URL('../src/game/' + p, import.meta.url), 'utf8');
const w = rd('story/well71.js');
check('1. the tick on guard, first met across the bridge: the flag set once and his line said', /B\.state === 'guard' && f\.w71_bridge && !f\.w71_boss && !f\.w71_tick[\s\S]{0,200}f\.w71_tick = true[\s\S]{0,120}this\.ch\.chain\(\[\['hero', 'w71_tick'\]\]/.test(w));
const all = (dir) => fs.readdirSync(new URL('../src/game/' + dir, import.meta.url)).filter((f) => f.endsWith('.js')).map((f) => rd(dir + f)).join('\n');
const EN = /w71_tick:\s*"([^"]+)"/.exec(all('text/'))?.[1] ?? '', HE = /w71_tick:\s*'([^']+)'/.exec(all('text/he/'))?.[1] ?? '';
check('2. the line says why (it won\'t let him by) and how (the current, then the ball), English and Hebrew', /won't let me by/i.test(EN) && /current/i.test(EN) && /ball/i.test(EN) && /לא נותנת לי לעבור/.test(HE) && /זרם/.test(HE) && /כדור/.test(HE), { EN, HE });
process.exit(done());
