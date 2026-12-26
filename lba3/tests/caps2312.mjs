// CHARROUND-2312, the caps (src/game/caps2312.js; the owner, 23.12, sent back Rhun's picture: "problem"). On the models themselves, no browser, half a minute: every person's file in assets/poly.
//   C1  nothing added: triangles, corners, colours, bones, weights, eyes and mouths as in the file, the file's own arrays untouched
//       (KIRAHAT-2412, STRAWHATS-2412: the straw hats are halved, their crown on their brim: lighter, all their corners in step, nothing else of the person gone)
//   C2  the eyes of every capped shape are clear, all of them, from the front, both talk shots, the street and above
//   C3  so are their brows from the front and in a talk
//   C4  nobody else's eyes are covered by what they wear on the head (the visors and heavy lids that are meant to be are named)
//   C5  no scalp and no hair through a cap, from any side, from below its edge's height up
//       (a straw hat's brim is tipped: what lies under its own plane, brow and hair, is not through it)
//   C6  behind, the cap's edge is not higher than it was: no gap
//   C7  Ferdi's leather cap (npckit179.js) is off his eyes
//   node tests/caps2312.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import * as mod from 'node:module';
import { caps2312, CAPPED, CAPS2312 } from '../src/game/caps2312.js';
const ROOT = fileURLToPath(new URL('../', import.meta.url)).replace(/\\/g, '/'), DIR = ROOT + 'assets/poly/';
let bad = 0;
const check = (n, ok, info = '') => { if (!ok) bad++; console.log(`${ok ? 'PASS' : 'FAIL'}  ${n}${info ? '  [' + info + ']' : ''}`); };
const few = (l) => (l.length ? l.slice(0, 6).join('; ') + (l.length > 6 ? ` … ${l.length}` : '') : '');
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
const dir = (yaw, pitch) => [Math.sin(yaw) * Math.cos(pitch), Math.sin(pitch), Math.cos(yaw) * Math.cos(pitch)];
const hex = (P, v) => [0, 1, 2].map((i) => P.col[v * 3 + i].toString(16).padStart(2, '0')).join('');
const load = (n) => JSON.parse(readFileSync(DIR + n + '.json', 'utf8'));
// how far along d from o the triangle is, or null
function hit(o, d, T) {
  const a = sub(T[1], T[0]), b = sub(T[2], T[0]), p = cross(d, b), det = dot(a, p);
  if (Math.abs(det) < 1e-12) return null;
  const s = sub(o, T[0]), u = dot(s, p) / det; if (u < 0 || u > 1) return null;
  const r = cross(s, a), w = dot(d, r) / det; if (w < 0 || u + w > 1) return null;
  return dot(b, r) / det;
}
// the head's triangles (by place and colour), from a little under the eyes up
function headTris(P, y0) {
  const out = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) {
    const t = [0, 1, 2].map((k) => [P.pos[(v + k) * 3], P.pos[(v + k) * 3 + 1], P.pos[(v + k) * 3 + 2]]);
    if (Math.max(t[0][1], t[1][1], t[2][1]) > y0) out.push({ t, c: hex(P, v), v });
  }
  return out;
}
// the talk's own shot (camera.js FV_ANG, FV_Q), the two-shot (CH_TALK_ANG, CH_TALK_P), the street's (CH_DIST), a little above
const VIEWS = { front: [[0, 0]], talk: [[0.62, 0.2], [-0.62, 0.2], [0.5, 0.3], [-0.5, 0.3]], two: [[0.75, 0.32], [-0.75, 0.32]], street: [[0, 0.42], [0.5, 0.42], [-0.5, 0.42]], above: [[0, 0.5], [0.4, 0.5], [-0.4, 0.5]] };
const far = (c, skin) => { const f = (h) => [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16)); return skin.every((s) => Math.hypot(...sub(f(c), f(s))) > 40); };
// the most of an eye that is hidden by something that is not the face's own skin, in a view (%)
function hidden(parts, T, skin, view) {
  let most = 0, by = '';
  for (const [yaw, pitch] of VIEWS[view]) {
    const d = dir(yaw, pitch);
    for (const e of parts) {
      let tot = 0, hid = 0;
      for (const t of e) {
        const ar = dot(cross(sub(t[1], t[0]), sub(t[2], t[0])), d); if (ar <= 0) continue;
        const o = [0, 1, 2].map((i) => (t[0][i] + t[1][i] + t[2][i]) / 3 + d[i] * 0.004);
        tot += ar;
        const h = T.find((q) => { if (!far(q.c, skin)) return false; const k = hit(o, d, q.t); return k !== null && k > 0.0005 && k < 0.8; });
        if (h) { hid += ar; if ((100 * hid) / Math.max(tot, 1e-12) > most) by = h.c; }
      }
      if (tot) most = Math.max(most, (100 * hid) / tot);
    }
  }
  return [Math.round(most), by];
}
const eyesOf = (P) => P.eyes.map((e) => { const out = []; for (let i = 0; i < e.pos.length; i += 9) out.push([0, 1, 2].map((k) => [0, 1, 2].map((j) => e.pos[i + k * 3 + j] + e.pivot[j]))); return out; });
// the face's skin: the commonest colour on the head bone's front below the eyes' height
function skinOf(P) {
  const hb = P.bones.indexOf('head'), y = P.eyes[0].pivot[1], m = new Map();
  for (let v = 0, n = P.pos.length / 3; v < n; v += 3) if (P.si[v * 4] === hb && P.pos[v * 3 + 1] < y && P.pos[v * 3 + 1] > y - 0.25) { const c = hex(P, v); m.set(c, (m.get(c) || 0) + 1); }
  return [...m].sort((a, b) => b[1] - a[1])[0]?.[0] || '808080';
}

const F = { C1: [], C2: [], C3: [], C4: [], C5: [], C6: [] };
// (meant to be: the project's guards' visors over their eyes; a Sphero's and an old Wannie's heavy lids and a Mosquibee's brow
//  ridges, part of their faces. The hard hats' brims and Odile's cap touch the upper lid from the street's height, and there only)
const MEANT = ['guard', 'vguard', 'vguardG', 'sphero2', 'zmole2', 'zbee1'], EDGE = 10, STREET = 20;
const base = {};
for (const f of readdirSync(DIR).filter((f) => f.endsWith('.json') && f !== 'index.json' && !/_(f0|o120|act0|a175)\.json$|^twinsen-/.test(f))) {
  const n = f.slice(0, -5), J = load(n);
  if (!J.pos || !J.bones || !J.eyes?.length) continue;
  const was = JSON.stringify([J.pos, J.nrm, J.col, J.si, J.sw]), P = caps2312(J, n), o = CAPPED[n];
  if (JSON.stringify([J.pos, J.nrm, J.col, J.si, J.sw]) !== was) F.C1.push(n + ' (the file changed)');
  if (!o !== (P === J)) F.C1.push(n + (o ? ' not changed' : ' changed'));
  const y = J.eyes[0].pivot[1], T = headTris(P, y - 0.08), eyes = eyesOf(P);
  if (!o) {
    if (MEANT.includes(n)) continue;
    const skin = [skinOf(J)];
    for (const w of ['front', 'talk', 'street']) { const [p, by] = hidden(eyes, T, skin, w); if (p > (w === 'street' ? STREET : EDGE)) F.C4.push(`${n} ${w} ${p} % by #${by}`); }
    continue;
  }
  const T0 = headTris(J, y - 0.08);
  if (o.straw) {
    const N = P.pos.length / 9, body = (Q) => { let n = 0; for (let v = 0; v < Q.pos.length / 3; v += 3) if (Q.pos[v * 3 + 1] < y - 0.08 || !o.cap.includes(hex(Q, v))) n++; return n; };
    if (!(P.tris < J.tris && J.tris - P.tris === J.pos.length / 9 - N) || !['pos', 'nrm', 'col'].every((k) => P[k].length === N * 9) || !['si', 'sw'].every((k) => P[k].length === N * 12) || ![...P.pos, ...P.nrm].every(Number.isFinite) || ['bones', 'eyes', 'mouths'].some((k) => P[k] !== J[k])) F.C1.push(`${n} not in step (${J.tris} → ${P.tris}, ${N})`);
    if (body(P) !== body(J)) F.C1.push(`${n} lost more than its hat: ${body(J)} → ${body(P)}`);
  } else {
  for (const k of ['pos', 'nrm']) if (P[k].length !== J[k].length || !P[k].every(Number.isFinite)) F.C1.push(`${n} ${k}`);
  for (const k of ['col', 'si', 'sw', 'bones', 'eyes', 'mouths', 'tris']) if (P[k] !== J[k]) F.C1.push(`${n} ${k}`);
  }
  for (const w of Object.keys(VIEWS)) {
    const [p] = hidden(eyes, T, o.skin, w), [p0] = hidden(eyes, T0, o.skin, w);
    (base[n] ??= []).push(`${w} ${p0}→${p}`);
    if (p > 0) F.C2.push(`${n} ${w} ${p} %`);
  }
  // the brows: the small dark patches on the face over the eyes (neither skin, cap nor the hair's big pieces)
  const brow = T.filter((q) => !o.cap.includes(q.c) && !o.skin.includes(q.c) && q.t.every((p) => p[2] > 0.08 && p[1] > y - 0.01 && p[1] < y + 0.13 && Math.abs(p[0]) < 0.14));
  if (!brow.length) F.C3.push(n + ' none found');
  const cap = T.filter((q) => o.cap.includes(q.c));
  for (const w of ['front', 'talk']) { const [p] = hidden([brow.map((q) => q.t)], cap, o.skin, w); if (p > 5) F.C3.push(`${n} ${w} ${p} %`); }
  // the head under the cap: a ray in from every side (and down from above): skin or hair with the cap right behind it has come through
  const pts = cap.flatMap((q) => q.t), zc = (Math.max(...pts.map((p) => p[2])) + Math.min(...pts.map((p) => p[2]))) / 2 - (o.peak || o.helmet ? 0.03 : 0), top = Math.max(...pts.map((p) => p[1]));
  let through = 0, rays = 0; const where = [];
  for (let i = 0; i < 72; i++) for (const pitch of [0, 0.3, 0.6, 1.0]) for (let s = 0; s < 14; s++) {
    const d = dir((i * Math.PI) / 36, pitch), aim = [0, y + 0.06 + ((top - y - 0.06) * s) / 13, zc], from = [0, 1, 2].map((k) => aim[k] + d[k] * 1.2), back = d.map((x) => -x);
    let near = null; const caps = [];
    for (const q of T) { const k = hit(from, back, q.t); if (k === null || k < 0) continue; const isCap = o.cap.includes(q.c); if (isCap) caps.push(k); if (!near || k < near.k) near = { k, isCap, c: q.c }; }
    if (!near) continue;
    rays++;
    if (near.isCap || !caps.length || Math.min(...caps) - near.k > 0.025) continue;
    const p = [0, 1, 2].map((k) => from[k] + back[k] * near.k);
    if (o.straw && p[1] < o.brim + (p[2] + o.back) * Math.tan(o.tilt)) continue;
    if (o.turn && p[2] < 0.06 && Math.abs(p[0]) > 0.02) continue;   // (a Rabbibunny's ears come up through the cap)
    through++; where.push(`${p.map((x) => x.toFixed(3)).join('/')} #${near.c}`);
  }
  if (through) F.C5.push(`${n} ${through} of ${rays}: ${where.slice(0, 2).join(', ')}`);
  const low = (q) => Math.min(...q.flatMap((x) => x.t).filter((p) => p[2] < zc - 0.08 && Math.abs(p[0]) < 0.12).map((p) => p[1]));
  const a = low(T0.filter((q) => o.cap.includes(q.c))), b = low(cap);
  if (b > a + 0.002) F.C6.push(`${n} ${((b - a) * 100).toFixed(1)} cm higher`);
}
console.log('eyes hidden, % of the worst eye, before → after:'); for (const [n, l] of Object.entries(base)) console.log('  ' + n.padEnd(12) + l.join('   '));
check('C1  nothing added, the files untouched, only the named shapes changed', !F.C1.length, few(F.C1));
check('C2  the eyes under every cap are clear from every camera', !F.C2.length, few(F.C2));
check('C3  the brows show from the front and in a talk', !F.C3.length, few(F.C3));
check(`C4  nobody else's eyes are covered (over ${EDGE} % in a talk, ${STREET} % from the street)`, !F.C4.length, few(F.C4));
check('C5  no scalp and no hair through a cap', !F.C5.length, few(F.C5));
check('C6  the cap is no higher behind than it was', !F.C6.length, few(F.C6));

// C7 (needs three: found by node's own hooks, where this node has them)
if (mod.registerHooks) {
  const V = new URL('../vendor/three/', import.meta.url).href;
  mod.registerHooks({ resolve: (s, c, next) => (s === 'three' ? { url: V + 'build/three.module.min.js', shortCircuit: true } : s.startsWith('three/addons/') ? { url: V + 'addons/' + s.slice(13), shortCircuit: true } : next(s, c)) });
  globalThis.fetch = async (u) => ({ ok: true, json: async () => JSON.parse(readFileSync(ROOT + String(u).split('?')[0], 'utf8')) });
  const CH = await import('../src/game/characters.js'), { attachKit } = await import('../src/game/npckit179.js');
  await CH.loadPolys(['farmerC_b']);
  const rig = CH.createCharacter('farmerC_b'); attachKit(rig, ['pilotCap'], 'test'); rig.root.scale.setScalar(1); rig.root.updateMatrixWorld(true);
  const tris = (o) => { const g = o.geometry, p = g.attributes.position, I = g.index?.array, M = o.matrixWorld.elements, out = []; for (let i = 0, n = I ? I.length : p.count; i < n; i += 3) out.push([0, 1, 2].map((k) => { const v = I ? I[i + k] : i + k, x = p.getX(v), y = p.getY(v), z = p.getZ(v); return [M[0] * x + M[4] * y + M[8] * z + M[12], M[1] * x + M[5] * y + M[9] * z + M[13], M[2] * x + M[6] * y + M[10] * z + M[14]]; })); return out; };
  const cap = [], eyes = []; rig.root.traverse((o) => { if (o.name === 'kit179') cap.push(...tris(o).map((t) => ({ t, c: '7a4a2a' }))); }); for (const e of rig.j.eyes) e.traverse((o) => { if (o.isMesh) eyes.push(tris(o)); });
  const r = Object.keys(VIEWS).map((w) => [w, hidden(eyes, cap, ['ffffff'], w)[0]]);
  check('C7  Ferdi\'s leather cap is off his eyes', cap.length > 50 && eyes.length > 0 && r.every(([, p]) => p === 0), r.map(([w, p]) => `${w} ${p} %`).join(', '));
} else console.log('SKIP  C7 (this node has no module hooks)');
console.log(`the step: ${CAPS2312.ms.toFixed(0)} ms for ${Object.keys(CAPS2312.stats).length} shapes`);
console.log(bad ? `caps2312: ${bad} FAIL` : 'caps2312: PASS'); process.exit(bad ? 1 : 0);
