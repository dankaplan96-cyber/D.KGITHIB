// TEX-2612 (row 548; src/engine/tex2612.js): the relief tiles from Blender. No browser, a few seconds.
//   T1  every tile has its picture, small (30 KB each, 80 KB together), and the builds take it along (tools/game-files.mjs)
//   T2  a piece dressed by clad2612 is the same piece: its triangles, corners, normals and colours, and the tile lies on every
//       face in metres, laid from the nearest of its three sides (a corner's slant, 1.73 by its area, is the most that can stretch)
//   T3  lay2612 changes nothing but the tile's place; shade2612 nothing but the colour; a material's colour is lifted by the
//       tiles' mean, so a piece is as bright as it was
//   T4  the School's face, its door's frame and its cracks (src/game/mask2612.js) keep the shapes they are given
//   node tests/tex2612.mjs
import * as mod from 'node:module';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
const ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: pathToFileURL(ROOT + 'vendor/three/build/three.module.min.js').href, shortCircuit: true } : next(s, c)) });
const THREE = await import('three'), X = await import('../src/engine/tex2612.js'), K = await import('../src/game/mask2612.js'), { gameFiles } = await import('../tools/game-files.mjs');
let bad = 0;
const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
{ const src = readFileSync(ROOT + 'src/engine/tex2612.js', 'utf8'), names = [...src.matchAll(/\['([a-z]+)', (?:256|512)\]/g)].map((m) => m[1]), F = gameFiles(), at = (n) => `assets/tex2612/${n}.webp`, kb = names.map((n) => (existsSync(ROOT + at(n)) ? statSync(ROOT + at(n)).size / 1024 : 1e9)), sum = kb.reduce((a, b) => a + b, 0);
  check('T1 every tile is there, small, and in the builds', names.length > 0 && kb.every((k) => k < 30) && sum < 80 && names.every((n) => F[at(n)]), `${names.length} tiles, ${sum.toFixed(1)} KB`); }
const soup = (g) => { const p = g.attributes.position, n = g.attributes.normal, c = g.attributes.color, I = g.index, out = []; for (let i = 0, N = I ? I.count : p.count; i < N; i++) { const v = I ? I.getX(i) : i; out.push([p.getX(v), p.getY(v), p.getZ(v), n.getX(v), n.getY(v), n.getZ(v), ...(c ? [c.getX(v), c.getY(v), c.getZ(v)] : [])].map((q) => q.toFixed(4)).join()); } return out.join('|'); };
const uvOk = (g) => [...g.attributes.uv.array].every(Number.isFinite);
const tinted = new THREE.SphereGeometry(1.3, 18, 12); tinted.setAttribute('color', new THREE.Float32BufferAttribute([...Array(tinted.attributes.position.count * 3).keys()].map((i) => (i % 7) / 7), 3));
{ let worst = 1, same = true;
  for (const g of [tinted, new THREE.BoxGeometry(2, 0.3, 1.4).toNonIndexed(), new THREE.ConeGeometry(0.6, 2, 5), new THREE.IcosahedronGeometry(1, 1)]) {
    const m = 2.4, o = X.clad2612(g, m), p = o.attributes.position, u = o.attributes.uv; same &&= soup(g) === soup(o) && uvOk(o) && o === X.clad2612(g, m);
    const A = new THREE.Vector3(), B = new THREE.Vector3(), C = new THREE.Vector3();
    for (let t = 0; t < o.index.count; t += 3) { const [a, b, c] = [0, 1, 2].map((k) => o.index.getX(t + k)); A.fromBufferAttribute(p, a); B.fromBufferAttribute(p, b).sub(A); C.fromBufferAttribute(p, c).sub(A); const s = B.clone().cross(C).length(); if (s < 1e-6) continue;
      const e = Math.abs((u.getX(b) - u.getX(a)) * (u.getY(c) - u.getY(a)) - (u.getX(c) - u.getX(a)) * (u.getY(b) - u.getY(a))) * m * m; worst = Math.max(worst, s / e); } }
  check('T2 clad2612: the same piece, the tile in metres', same && worst < 1.8, `the most stretched face ${worst.toFixed(2)} by its area`); }
{ const o = X.lay2612(tinted, (x, y, z) => [x + z, y]), s = X.shade2612(tinted, () => 0.5), c = X.up2612('#cdc6da'), d = new THREE.Color('#cdc6da');
  check('T3 lay2612, shade2612, up2612', soup(o) === soup(tinted) && uvOk(o) && soup(s) !== soup(tinted) && soup(tinted) === soup(tinted.clone()) && Math.abs(c.r * X.MEAN - d.r) < 1e-6 && Math.abs(c.b * X.MEAN - d.b) < 1e-6); }
{ const bare = (g) => soup(g).split('|').map((q) => q.split(',').slice(0, 6).join()).join('|'), added = [], S = { w: 7 }, B = { add: (g) => added.push(g) }, cut = K.maskCut(S, B, null, (u, v) => [u, v], 0); let ok = true;
  for (const [n, a] of [['face', [2.8, 4, 1.45]], ['brow', [3.6, 1.7, 1.3]], ['cheek', [0.9, 1.25, 0.55, 1]], ['ridge', []], ['nose', []], ['tip', []], ['chin', []]]) { const g = tinted.clone(); g.deleteAttribute('color'); const o = cut.form(n, g, ...a); ok &&= bare(g) === bare(o) && uvOk(o) && [...o.attributes.color.array].every((v) => v > 0.2 && v < 1.4); }
  cut.cracks(); const g = new THREE.BoxGeometry(0.26, 2.4, 0.46), C = added[0], front = C && [...C.attributes.position.array].every(Number.isFinite) && uvOk(C);
  check('T4 the face, its cracks and the frame keep their shapes', ok && added.length === 1 && front && bare(K.bigStones(g)) === bare(g) && bare(K.bigStones(g, true)) === bare(g) && bare(K.doorLeaf(g)) === bare(g), `${C?.index.count / 3} triangles of cracks`); }
console.log(bad ? 'VERDICT: FAIL' : 'VERDICT: PASS'); process.exit(bad ? 1 : 0);
