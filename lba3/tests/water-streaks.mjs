// Guard for FEEDBACK-REGISTRY row 78 (the user, 1.12: the deep water's painted streaks). WATER-265 (src/engine/water260.js):
// the old painted sea texture (uSea) only in a storm's sea, mixed in by uStorm; a clear sea reads no painted texture, and
// the colour deepens smoothly with the depth (an exp, no step). Here, node only: in the clear sea's shader the painted
// texture is read only inside `if (uStorm > 0.001)` and mixed by uStorm, and the depth tint is the smooth exp.
//   node tests/water-streaks.mjs
// Evidence: the shader's source read, not a rendered sea (tests/water260.mjs renders it).
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const src = fs.readFileSync(new URL('../src/engine/water260.js', import.meta.url), 'utf8');
const glsl = src.replace(/\/\/[^\n]*/g, '');
const reads = [...glsl.matchAll(/texture2D\(uSea\b/g)].map((m) => m.index);
const block = /if \(uStorm > 0\.001\) \{([\s\S]*?)\n\s*\}/.exec(glsl);
const inside = block ? [block.index, block.index + block[0].length] : null;
check('1. the painted sea texture is read only inside the storm\'s block', reads.length > 0 && !!inside && reads.every((i) => i > inside[0] && i < inside[1]), { reads: reads.length, inside: !!inside });
check('2. and mixed in by the storm\'s strength', !!block && /col = mix\(tint, tint \* \(s1 \+ s2\) \* [\d.]+, uStorm\)/.test(block[1]));
check('3. the colour deepens smoothly with the depth (no band)', /vec3 tint = mix\(uShallow, uDeep, 1\.0 - exp\(-depth \* [\d.]+\)\)/.test(glsl));
process.exit(done());
