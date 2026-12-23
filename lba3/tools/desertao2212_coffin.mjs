// DESERTAO-2212, the School's stone coffins: the soft shade on the points the coffin already has (no new triangle), worked
// out here with rays, without Blender: the bake's own rule (tools/blender/desertao2212_bake.py: strength 0.5, gamma 0.85,
// what is within 0.8 m), the ground a plane at the coffin's foot. Writes src/game/coffinao2212.js: a byte a point.
//   node tools/desertao2212_coffin.mjs
// Run it again when the coffin's model changes (desertbits2112build.js COFFIN): until then it is built without the shade.
import fs from 'node:fs';
import { registerHooks } from 'node:module';
const ROOT = new URL('../', import.meta.url), T3 = new URL('vendor/three/build/three.module.min.js', ROOT).href;
registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: T3, shortCircuit: true } : next(s, c)) });
const { COFFIN, coffinPrint } = await import(new URL('src/game/desertbits2112build.js', ROOT).href);
const STRENGTH = 0.5, GAMMA = 0.85, REACH = 0.8, RAYS = 512;
// a point under another part (the robe's hem in the lid, the ground's edge) would be black, and darken all its triangle: no
// point is taken as more shut in than a corner of two faces and a bit
const SHUT = 0.35;
const g = COFFIN.geo(true), P = g.attributes.position.array, N = g.attributes.normal.array, I = g.index.array, n = P.length / 3;
const D = Array.from({ length: RAYS }, (_, i) => { const u = (i + 0.5) / RAYS, a = i * 2.399963229, r = Math.sqrt(u); return [r * Math.cos(a), Math.sqrt(1 - u), r * Math.sin(a)]; });
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], unit = (a) => { const l = Math.hypot(...a) || 1; return a.map((v) => v / l); };
const at = (i) => [P[i * 3], P[i * 3 + 1], P[i * 3 + 2]], F = []; for (let i = 0; i < I.length; i += 3) { const a = at(I[i]); F.push([a, sub(at(I[i + 1]), a), sub(at(I[i + 2]), a)]); }
const hit = (o, d) => { if (d[1] < 0 && o[1] / -d[1] < REACH) return true; for (const [a, e1, e2] of F) { const p = cross(d, e2), det = dot(e1, p); if (Math.abs(det) < 1e-10) continue; const s = sub(o, a), u = dot(s, p) / det; if (u < 0 || u > 1) continue; const q = cross(s, e1), v = dot(d, q) / det; if (v < 0 || u + v > 1) continue; const t = dot(e2, q) / det; if (t > 1e-4 && t < REACH) return true; } return false; };
const seen = new Map(), out = new Uint8Array(n);
for (let i = 0; i < n; i++) {
  const p = at(i), m = unit([N[i * 3], N[i * 3 + 1], N[i * 3 + 2]]), k = [...p, ...m].map((v) => Math.round(v * 200)).join();
  if (!seen.has(k)) { const t = unit(cross(Math.abs(m[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0], m)), b = cross(m, t), o = p.map((v, j) => v + m[j] * 0.008); let free = 0;
    if (o[1] > 0) for (const q of D) if (!hit(o, [0, 1, 2].map((j) => t[j] * q[0] + m[j] * q[1] + b[j] * q[2]))) free++;
    seen.set(k, Math.round(255 * (1 - STRENGTH * (1 - Math.max(SHUT, free / RAYS)) ** GAMMA))); }
  out[i] = seen.get(k);
}
const pr = coffinPrint(g);
fs.writeFileSync(new URL('src/game/coffinao2212.js', ROOT), `// Written by tools/desertao2212_coffin.mjs (DESERTAO-2212): the coffin's soft shade, a byte a point (sRGB factor / 255), and\n// the print of the model it was worked out for.\nexport const COFFINAO = { print: ${JSON.stringify(pr)}, f: '${Buffer.from(out).toString('base64')}' };\n`);
const s = [...out].sort((a, b) => a - b); console.log(`${n} points, ${I.length / 3} triangles; factor ${(s[0] / 255).toFixed(2)} to ${(s[n - 1] / 255).toFixed(2)}, middle ${(s[n >> 1] / 255).toFixed(2)}`);
