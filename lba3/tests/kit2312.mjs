// CHARROUND-2312, the small pieces people wear (src/game/npckit179.js; ?charround2312=old-kit). In node, built as the game builds them, no browser, ten seconds.
//   K1  nobody gets heavier: every wearer's pieces have the triangles and the draws they had, or fewer
//   K2  nobody else's piece moved: all but the Spheros' caps, medals and satchel, a bow tie and a rosette are byte for byte as before
//   K3  Anatole's cap and Kroptman's beret sit on the crest: no gap under them, the crest's tip inside
//   K4  the Colonel's medals, Gleb's strap, old Tim's bow tie and Miss Bloop's rosette lie on the coat (4 cm at most, at a joint of the strap)
//   K5  Odo wears one hat, his body's own
//   node tests/kit2312.mjs
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import * as mod from 'node:module';
const OLD = process.argv[2] === 'old', ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/');
if (!mod.registerHooks) { console.log('SKIP  this node has no module hooks'); process.exit(0); }
const V = new URL('../vendor/three/', import.meta.url).href;
mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(readFileSync(ROOT + String(u).split('?')[0], 'utf8')) });
if (OLD) globalThis.location = { search: '?charround2312=old-kit', href: 'http://localhost/', hostname: 'localhost', pathname: '/' };
const CH = await import('../src/game/characters.js'), { attachKit } = await import('../src/game/npckit179.js');
// (Odo as story/bu70.js gives him: read from the file, that module needs the game round it)
const bu = readFileSync(ROOT + 'src/game/story/bu70.js', 'utf8'), odoLine = /id: 'bu_odo'.*/.exec(bu)[0], odoKit = OLD ? ['strawHat'] : /kit: KIT2312 \? \[\] : \['strawHat'\]/.test(odoLine) ? [] : ['strawHat'];
const WHO = {
  anatole: ['sphero1', ['sailorCap']], kroptman: ['sphero1', ['beret', 'medals', 'stick']], gleb: ['sphero2', ['roundSpecs', 'notebook', 'satchel']], leone: ['sphero2', ['umbrella']], odo: ['farmerA', odoKit],
  dunya: ['lharWoman', ['strawHat']], carlo: ['lharMan_b', ['flatCap']], zed: ['hesk_g', ['strawHat']], tabata: ['nell', ['starHat']], ferdi: ['farmerC_b', ['pilotCap', 'pilotScarf']],
  bloop: ['yorna', ['halfMoons', 'rosette']], astrid: ['zbee2', ['bigCrown']], oldtim: ['lharElder', ['tray', 'bowTie']], johnny: ['ztri1', ['shades', 'scarf']], amos: ['lharMan', ['drops']], felix: ['ilka', ['rod']], fenn: ['lharElder', ['broom']],
};
await CH.loadPolys([...new Set(Object.values(WHO).map((w) => w[0]))]);
const rest = (o) => { const p = [0, 0, 0]; for (let b = o; b && b.isBone; b = b.parent) { p[0] += b.position.x; p[1] += b.position.y; p[2] += b.position.z; } return p; };
const res = {}, rigs = {};
for (const [id, [look, kit]] of Object.entries(WHO)) {
  const rig = CH.createCharacter(look), at = rest(rig.j.head), out = attachKit(rig, kit, 't' + id); rigs[id] = rig;
  res[id] = { draws: out.length, tris: 0, sum: 0, parts: [] };
  for (const m of out) { const X = m.geometry.attributes.position.array, o = rest(m.parent); res[id].tris += X.length / 9; res[id].parts.push({ bone: m.parent.name, o, X: Array.from(X), C: Array.from(m.geometry.attributes.color.array) }); for (let i = 0; i < X.length; i++) res[id].sum = (res[id].sum * 31 + Math.round(X[i] * 1e5)) % 2147483647; }
  void at;
}
if (OLD) { console.log(JSON.stringify(Object.fromEntries(Object.entries(res).map(([k, r]) => [k, { draws: r.draws, tris: r.tris, sum: r.sum, ...(['anatole', 'kroptman', 'gleb', 'oldtim', 'bloop'].includes(k) ? { parts: r.parts } : {}) }])))); process.exit(0); }
const was = JSON.parse(execFileSync(process.execPath, ['--no-warnings', fileURLToPath(import.meta.url), 'old'], { encoding: 'utf8', maxBuffer: 1e8 }).trim().split('\n').pop());
let bad = 0; const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const ids = Object.keys(WHO), changed = ids.filter((i) => res[i].sum !== was[i].sum);
check('K1  no more triangles and no more draws for anybody', ids.every((i) => res[i].tris <= was[i].tris && res[i].draws <= was[i].draws), ids.filter((i) => res[i].tris !== was[i].tris || res[i].draws !== was[i].draws).map((i) => `${i} ${was[i].tris}/${was[i].draws} -> ${res[i].tris}/${res[i].draws}`).join(', '));
check('K2  only the six changed', changed.sort().join() === 'anatole,bloop,gleb,kroptman,odo,oldtim', changed.join(' '));
// the body's coat at bind, and how far a point is from it
const coat = (id) => { const g = rigs[id].mesh.geometry, X = g.attributes.position, I = g.index, n = I ? I.count : X.count, T = []; for (let i = 0; i < n; i += 3) T.push([0, 1, 2].map((k) => { const v = I ? I.getX(i + k) : i + k; return [X.getX(v), X.getY(v), X.getZ(v)]; })); return T; };
const far = (p, T) => { let m = 9; for (const [a, b, c] of T) { if (Math.abs(a[0] - p[0]) > 0.4 || Math.abs(a[1] - p[1]) > 0.4 || Math.abs(a[2] - p[2]) > 0.4) continue; for (let i = 0; i <= 6; i++) for (let j = 0; j <= 6 - i; j++) { const u = i / 6, v = j / 6, w = 1 - u - v; m = Math.min(m, Math.hypot(a[0] * w + b[0] * u + c[0] * v - p[0], a[1] * w + b[1] * u + c[1] * v - p[1], a[2] * w + b[2] * u + c[2] * v - p[2])); } } return m; };
const pts = (id, bone, from = res) => from[id].parts.filter((q) => q.bone === bone).flatMap((q) => { const l = []; for (let i = 0; i < q.X.length; i += 3) l.push([q.X[i] + q.o[0], q.X[i + 1] + q.o[1], q.X[i + 2] + q.o[2]]); return l; });
const cap = [];
for (const id of ['anatole', 'kroptman']) {
  const T = coat(id), H = pts(id, rigs[id].j.head.name), top = Math.max(...T.flat().map((p) => p[1])), tip = T.flat().find((p) => p[1] === top), low = Math.min(...H.map((p) => p[1]));
  const over = H.filter((p) => Math.hypot(p[0] - tip[0], p[2] - tip[2]) < 0.1), gap = Math.min(...H.map((p) => far(p, T)));
  cap.push([id, Math.max(...over.map((p) => p[1])) - top, low - top, gap, Math.min(...pts(id, rigs[id].j.head.name, was).map((p) => far(p, T)))]);
}
check('K3  the cap and the beret sit on the crest', cap.every(([, up, low, gap]) => up > 0 && up < 0.06 && low < -0.1 && gap < 0.02), cap.map(([i, u, l, g, w]) => `${i}: ${(w * 100).toFixed(0)} cm over the coat before; now its top ${(u * 100).toFixed(1)} cm over the tip, lowest ${(-l * 100).toFixed(1)} under it, ${(g * 100).toFixed(1)} from the coat`).join('; '));
const med = pts('kroptman', rigs.kroptman.j.torso.name), kC = coat('kroptman'), off = (l, T) => Math.max(...l.map((p) => far(p, T))), mFar = off(med, kC), mWas = off(pts('kroptman', rigs.kroptman.j.torso.name, was), kC);
const strap = (from) => { const gl = from.gleb.parts.find((q) => q.bone === rigs.gleb.j.torso.name), n = gl.X.length / 3, l = []; for (let i = n - 36; i < n; i++) l.push([gl.X[i * 3] + gl.o[0], gl.X[i * 3 + 1] + gl.o[1], gl.X[i * 3 + 2] + gl.o[2]]); return l; };
const gC = coat('gleb'), sFar = off(strap(res), gC), sWas = off(strap(was), gC);
check('K4  the medals and the strap lie on the coat', med.length > 100 && mFar < 0.04 && sFar < 0.04, `medals ${(mWas * 100).toFixed(0)} cm off before, now ${(mFar * 100).toFixed(1)}; strap ${(sWas * 100).toFixed(0)} before, now ${(sFar * 100).toFixed(1)}`);
// (how far the middle of a piece stands before the coat, straight behind it)
const before = (id, from) => { const l = pts(id, rigs[id].j.torso.name, from), c = [0, 1, 2].map((k) => (Math.min(...l.map((p) => p[k])) + Math.max(...l.map((p) => p[k]))) / 2); return far(c, coat(id)); };
const small = ['oldtim', 'bloop'].map((id) => [id, before(id, was), before(id, res)]);
check('K4  so do the bow tie and the rosette', small.every(([, , n]) => n < 0.025), small.map(([i, w, n]) => `${i} ${(w * 100).toFixed(1)} -> ${(n * 100).toFixed(1)} cm`).join(', '));
check('K5  Odo wears one hat', odoKit.length === 0 && !!CH.LOOKS.farmerA.hat && /hat: '#e8cf7a'/.test(odoLine));
console.log(`VERDICT: ${bad ? 'FAIL' : 'PASS'}`); process.exit(bad ? 1 : 0);
