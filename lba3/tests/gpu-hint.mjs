// Guard for FEEDBACK-REGISTRY row 93 (Peto, 2.12: a two-GPU laptop, the browser on the built-in graphics). GPUHINT-297
// (src/game/gpuhint297.js): the game can't pick the GPU (it already asks for the fast one), so on a Windows or Linux
// browser drawing on built-in graphics a note says where to change it, once per GPU. Here, node only: the rule
// (gpuHintDue) gives the note's short name for Intel UHD 620 and an AMD APU on Windows, and none on a Mac, for a
// dedicated card, for the software renderer or under automation; the renderer still asks for 'high-performance'; the
// note's text exists in English and Hebrew. `?gpuhint297=old` (no note) is checked from the source.
//   node tests/gpu-hint.mjs
// Evidence: the rule run on GPU strings; no real two-GPU laptop.
import fs from 'node:fs';
import { checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const { gpuHintDue } = await import('../src/game/gpuhint297.js');
const win = { userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/120' }, mac = { userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)' };
const UHD = 'ANGLE (Intel, Intel(R) UHD Graphics 620 (0x00003EA0) Direct3D11 vs_5_0 ps_5_0, D3D11)';
const APU = 'ANGLE (AMD, AMD Radeon(TM) Graphics (0x00001638) Direct3D11 vs_5_0 ps_5_0, D3D11)';
const RTX = 'ANGLE (NVIDIA, NVIDIA GeForce RTX 3060 Direct3D11 vs_5_0 ps_5_0, D3D11)';
const r = { uhd: gpuHintDue(UHD, win), apu: gpuHintDue(APU, win), mac: gpuHintDue(UHD, mac), rtx: gpuHintDue(RTX, win), sw: gpuHintDue('Google SwiftShader', win), bot: gpuHintDue(UHD, { ...win, webdriver: true }) };
check('1. built-in graphics on Windows: the note, with a short name (Intel UHD 620, an AMD APU)', r.uhd === 'Intel UHD Graphics 620' && r.apu === 'AMD Radeon Graphics', r);
check('2. no note on a Mac, a dedicated card, the software renderer or under automation', r.mac === null && r.rtx === null && r.sw === null && r.bot === null, r);
const rd = (p) => fs.readFileSync(new URL('../src/' + p, import.meta.url), 'utf8');
check('3. the renderer asks for the fast GPU', /new THREE\.WebGLRenderer\(\{[^}]*powerPreference: 'high-performance'/.test(rd('engine/renderer.js')));
const en = /gh297_igpu:\s*(['"])((?:\\.|(?!\1).)*)\1/.exec(rd('game/text/gpuhint297.js'))?.[2] ?? '';
const heAll = fs.readdirSync(new URL('../src/game/text/he/', import.meta.url)).map((f) => rd('game/text/he/' + f)).join('\n') + rd('game/he-text.js');
const he = /gh297_igpu:\s*(['"])((?:\\.|(?!\1).)*)\1/.exec(heAll)?.[2] ?? '';
check('4. the note in English and Hebrew, naming the GPU', /\{gpu\}/.test(en) && /\{gpu\}/.test(he), { en: en.slice(0, 120), he: he.slice(0, 80) });
check('5. ?gpuhint297=old turns the note off (the switch read in the rule)', /GPUHINT297 = !\/\[\?&\]gpuhint297=old/.test(rd('game/gpuhint297.js')) && /if \(!GPUHINT297 \|\|/.test(rd('game/gpuhint297.js')));
process.exit(done());
