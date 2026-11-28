// CHARS-175: build the character pass's models (docs/lba-maturity/CHARS-175.md), without Blender.
//   node tools/chars175-build.mjs [rows]        rows: as ?chars175= (default `new`: every row and Arthur's three options)
// 1. dumps the skeletons of the looks the rows change, with the switch on (src/game/characters.js C175_ROWS: the same
//    design() the game runs), into art/characters/skeletons175.json (merged: a subset updates only its looks);
// 2. builds their models with tools/blender/cast_poly.py (PYTHONPATH=tools/blender/nobpy) into assets/poly175/.
// The shipped models (assets/poly/) and skeletons (art/characters/skeletons.json) are not touched. The page is this
// checkout's files by request routing (tests/lib/serve.mjs): no server needed. SwiftShader, headless.
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from '../tests/lib/serve.mjs';
const ROOT = fileURLToPath(new URL('../', import.meta.url));
const ROWS = process.argv[2] || 'new';
const SKEL = path.join(ROOT, 'art/characters/skeletons175.json'), OUT = path.join(ROOT, 'assets/poly175');
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
await serveLocal(p, 'http://localhost:8123/');
p.on('pageerror', (e) => console.error('pageerror', e.message));
await p.goto(`http://localhost:8123/lookdev.html?c=twinsen&views=0&labels=0&props=0&chars175=${encodeURIComponent(ROWS)}`, { timeout: 300000 });
await p.waitForFunction(() => window.lookdev, null, { timeout: 300000 });
const dump = await p.evaluate(async () => {
  const CH = await import('./src/game/characters.js'), THREE = await import('three');
  const all = {};
  for (const [name, file] of Object.entries(CH.C175_POLY)) {
    if (all[file]) continue;
    const look = name === file ? name : file;   // (Arthur's pick is the look arthur_<x>: dumped under its own name)
    const rig = CH.createCharacter(look, { poly: null }); rig.root.updateMatrixWorld(true);
    const inv = new THREE.Matrix4().copy(rig.root.matrixWorld).invert(), out = {}, v = new THREE.Vector3();
    rig.root.traverse((o) => { if (o.isBone) { o.getWorldPosition(v); v.applyMatrix4(inv); out[o.name] = { p: [v.x, v.y, v.z].map((x) => +x.toFixed(4)), parent: o.parent?.isBone ? o.parent.name : null }; } });
    all[file] = { bones: out, armSpread: rig.armSpread, height: rig.height, look: CH.LOOKS[look] };
  }
  return all;
});
await b.close();
const names = Object.keys(dump);
if (!names.length) { console.log('no rows on: nothing to build'); process.exit(0); }
const have = fs.existsSync(SKEL) ? JSON.parse(fs.readFileSync(SKEL, 'utf8')) : {};
fs.writeFileSync(SKEL, JSON.stringify({ ...have, ...dump }));
fs.mkdirSync(OUT, { recursive: true });
console.log('skeletons:', names.length, '→', path.relative(ROOT, SKEL));
const log = execFileSync('python3', [path.join(ROOT, 'tools/blender/cast_poly.py'), SKEL, OUT, ...names],
  { cwd: ROOT, env: { ...process.env, PYTHONPATH: path.join(ROOT, 'tools/blender/nobpy') }, encoding: 'utf8', maxBuffer: 64 << 20 });
process.stdout.write(log.split('\n').filter((l) => / tris |WARNING|Error/.test(l)).join('\n') + '\n');
