// CLOTHES-177 (P177; docs/lba-maturity/CLOTHES-177.md): what the run-time recolour does to each changed look's baked model.
//   SERVE=1 node tools/clothes177-check.mjs [look ...]          (no look: every look in characters.js C177)
// For each look: its model's distinct baked vertex colours (assets/poly/<look>.json `col`) with their vertex counts, the
// look's colour keys that name each exactly, and the colour each one comes out as in the game with `?clothes177=1` (the
// model built by the game's own createCharacter with the switch on and off, the colour attributes compared vertex by
// vertex: the AO factor is the same in both, so on / off × baked is the new colour). Flags:
//   CROSS  a baked colour named by a key the look does NOT change (or by skin, fur, hair, eyes ...) came out changed
//   MISS   a key the look changes kept a baked colour of exactly its old hex
// Also each body's cost with the switch off and on (meshes, triangles, material kinds: must be the same), and the dresses DRESS-1 turns from the new colours (dressVariant 1..3), as a list of hexes. Automated runtime only.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
const URL0 = process.env.GAME_URL || 'http://localhost:8123/';
const ONLY = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage();
if (process.env.SERVE) await (await import('../tests/lib/serve.mjs')).serveLocal(p, URL0);
await p.goto(URL0 + 'lookdev.html?c=twinsen&views=0&labels=0&props=0', { timeout: 180000 });
await p.waitForFunction(() => window.lookdev, null, { timeout: 180000 });
const out = await p.evaluate(async (only) => {
  const CH = await import('./src/game/characters.js'); const THREE = await import('three');
  const names = only.length ? only : Object.keys(CH.C177);
  await CH.loadPolys(names);
  const hx = (r, g, b) => '#' + [r, g, b].map((v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0')).join('');
  const toLin = (v) => new THREE.Color().setRGB(v / 255, 0, 0, THREE.SRGBColorSpace).r;
  const lin2s = (l) => Math.round(new THREE.Color().setRGB(Math.max(0, l), 0, 0).convertLinearToSRGB().r * 255);
  const res = {};
  for (const n of names) {
    const L = CH.LOOKS[n], C = CH.C177[n] || {};
    const P = await (await fetch(`assets/poly/${n}.json`)).json();
    const was = CH.CLOTHES177.on;
    // (the cost of a body: its meshes (a draw each), triangles, distinct materials' programs keys)
    const cost = (rig) => { let m = 0, t = 0; const k = new Set(); rig.root.traverse((o) => { if (!o.isMesh) return; m++; const g = o.geometry; t += (g.index ? g.index.count : g.attributes.position.count) / 3; k.add(o.material.type + (o.material.customProgramCacheKey?.() || '')); }); return `${m} meshes, ${t} tris, ${k.size} material kinds`; };
    CH.CLOTHES177.on = false; const rOff = CH.createCharacter(n), off = rOff.mesh.geometry.attributes.color.array;
    CH.CLOTHES177.on = true; const rOn = CH.createCharacter(n), on = rOn.mesh.geometry.attributes.color.array;
    const costs = { off: cost(rOff), on: cost(rOn) };
    const first = new Map(), count = new Map();
    for (let v = 0; v < P.col.length / 3; v++) {
      const k = hx(P.col[3 * v], P.col[3 * v + 1], P.col[3 * v + 2]);
      if (!first.has(k)) first.set(k, v);
      count.set(k, (count.get(k) || 0) + 1);
    }
    const keysOf = (h) => Object.entries(L).filter(([k, v]) => typeof v === 'string' && v.toLowerCase() === h).map(([k]) => k);
    const rows = [];
    for (const [k, v] of first) {
      const c = [P.col[3 * v], P.col[3 * v + 1], P.col[3 * v + 2]];
      const nw = [0, 1, 2].map((q) => { const o = off[3 * v + q], a = on[3 * v + q]; const base = toLin(c[q]); const l = o > 1e-6 ? (a / o) * base : a; return lin2s(l); });
      const nh = hx(...nw), ch = Math.abs(nw[0] - c[0]) + Math.abs(nw[1] - c[1]) + Math.abs(nw[2] - c[2]) > 3;
      const ks = keysOf(k);
      const far = (h) => { const a = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); return Math.abs(a[0] - c[0]) + Math.abs(a[1] - c[1]) + Math.abs(a[2] - c[2]) > 6; };   // (a one-step nudge is not a change)
      const changedKeys = ks.filter((q) => C[q] && far(C[q].toLowerCase()));
      const flag = ch && ks.length && !changedKeys.length ? 'CROSS' : !ch && changedKeys.length ? 'MISS' : '';
      rows.push({ baked: k, n: count.get(k), keys: ks.join(' '), now: ch ? nh : '=', flag });
    }
    rows.sort((a, b) => b.n - a.n);
    res[n] = { rows, costs, variants: [1, 2, 3].map((d) => { const o = CH.dressVariant(n, d); return ['tunic', 'tunicTrim', 'pants', 'belt'].map((q) => o[q] || '-').join(' '); }) };
    CH.CLOTHES177.on = was;
  }
  return res;
}, ONLY);
await b.close();
let bad = 0;
for (const [n, r] of Object.entries(out)) {
  console.log(`\n== ${n}`);
  for (const w of r.rows) { if (w.flag) bad++; console.log(`  ${w.baked} ×${String(w.n).padStart(5)}  ${w.now.padEnd(8)} ${w.flag.padEnd(5)} ${w.keys}`); }
  console.log(`  cost: as today ${r.costs.off}; ?clothes177=1 ${r.costs.on}${r.costs.off === r.costs.on ? ' (same)' : '  DIFFERENT'}`);
  if (r.costs.off !== r.costs.on) bad++;
  console.log('  dressVariant 1..3 (tunic trim pants belt):', r.variants.join(' | '));
}
console.log(`\nflags: ${bad}`);
