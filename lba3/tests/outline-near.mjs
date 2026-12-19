// Guard for FEEDBACK-REGISTRY row 74 (the user, 1.12: stripes round Twinsen's head in close talk shots). VISUAL-266
// (src/game/charsharp.js, u2): the people's outline fades out as a person grows on screen: full up to u2[0] frame heights
// a metre at their depth, gone by u2[1]. Here, node only: the fade read from the source and run as the shader runs it
// (smoothstep of frame heights a metre), at the Follow camera's lens (CH_FOV): a head 1.5 m from the lens (a close talk
// shot) has no outline; a person at the play camera's distances (7–11 m) keeps it in full; `?outline266=old` never fades.
//   node tests/outline-near.mjs
// Evidence: the shader's fade computed from its constants, not a rendered frame.
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const cs = fs.readFileSync(new URL('../src/game/charsharp.js', import.meta.url), 'utf8');
const cam = fs.readFileSync(new URL('../src/engine/camera.js', import.meta.url), 'utf8');
const m = /u2: \{ value: \/\[\?&\]outline266=old\\b\/\.test\(Q\) \? \[([^\]]+)\] : \[([\d.]+), ([\d.]+),/.exec(cs);
const fov = +(/CH_FOV = (\d+)/.exec(cam)?.[1] ?? NaN);
const ss = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const fhpm = (z) => 1 / (2 * z * Math.tan((fov * Math.PI) / 360));   // frame heights a metre at depth z
const keep = (z, s, e) => 1 - ss(s, e, fhpm(z));
const r = m ? { start: +m[2], end: +m[3], fov, talk15: +keep(1.5, +m[2], +m[3]).toFixed(3), talk25: +keep(2.5, +m[2], +m[3]).toFixed(3), play7: +keep(7, +m[2], +m[3]).toFixed(3), play11: +keep(10.75, +m[2], +m[3]).toFixed(3) } : null;
check('1. the fade is in the shader (the outline times the near fade)', /csNear = smoothstep\( uCs1\.y, uCs1\.x, csPx \) \* \( 1\.0 - smoothstep\( uCs2\.x, uCs2\.y, csPx \* uCs2\.z \) \)/.test(cs) && /\* csNear \* csKeep/.test(cs));
check('2. a close talk shot (a head 1.5 m from the lens): no outline', !!r && r.talk15 === 0, r);
check('3. the play camera (7–11 m): the outline in full', !!r && r.play7 === 1 && r.play11 === 1, r);
const old = m ? m[1].split(',').map(Number) : [];
check('4. ?outline266=old never fades (its start beyond any frame)', old[0] >= 1e5, { old });
process.exit(done());
