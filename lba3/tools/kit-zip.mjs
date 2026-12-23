// KITZIP-2312: writes a kit's JSON (assets/poly/*.json as the Blender scripts leave it: base64 arrays) small, as
// src/game/kitzip.js reads it, and back. Nothing is rounded: the kit the game gets is the same to the last byte.
//   node tools/kit-zip.mjs assets/poly/x.json ...        packs in place (a packed one is left alone)
//   node tools/kit-zip.mjs -d assets/poly/x.json ...     back to plain: before a Blender script reads the kit again
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { deflateRawSync } from 'node:zlib';
import { unzipKit } from '../src/game/kitzip.js';
export const sha = (d) => createHash('sha256').update(JSON.stringify(d)).digest('hex').slice(0, 16);
const fold = (v) => (v << 1) ^ (v >> 31);
const arr = (s, T) => { const b = Uint8Array.from(Buffer.from(s, 'base64')); return new T(b.buffer); };
export function zipKit(d0) {
  const d = structuredClone(d0), out = [], one = (L) => out.push(Uint8Array.from(L, (v) => v & 255)), two = (L) => { one(L); one(L.map((v) => v >> 8)); };
  const line = (n, f) => Array.from({ length: n }, (_, i) => f(i)), steps = (n, f) => line(n, (i) => fold(((f(i) - (i ? f(i - 1) : 0)) << 16) >> 16)), wrap8 = (n, f) => line(n, (i) => fold(((f(i) - (i ? f(i - 1) : 0)) << 24) >> 24));
  const S = []; for (const P of Object.values(d.pieces)) for (const k of Object.keys(P.slots)) { const s = P.slots[k], odd = Object.keys(s).filter((q) => !'npqciau'.includes(q)); if (odd.length) throw new Error('a slot with ' + odd); S.push(s); }
  const D = S.map((s) => ({ n: s.n, p: arr(s.p, Int16Array), q: arr(s.q, Int8Array), c: arr(s.c, Uint8Array), i: arr(s.i, Uint16Array), a: s.a && arr(s.a, Uint8Array), u: s.u && arr(s.u, Int16Array) }));
  for (const s of D) { const at = new Map(), U = [], R = []; for (let i = 0; i < s.n; i++) { const t = [s.p[i * 3], s.p[i * 3 + 1], s.p[i * 3 + 2]], q = t.join(); if (at.has(q)) R.push(U.length - at.get(q)); else { at.set(q, U.length); U.push(t); R.push(0); } } s.U = U; s.R = R; }
  for (const s of D) for (let a = 0; a < 3; a++) two(steps(s.U.length, (i) => s.U[i][a]));
  for (const s of D) two(s.R);
  for (const s of D) for (let a = 0; a < 3; a++) one(wrap8(s.n, (i) => s.q[i * 3 + a]));
  for (const s of D) { const c = s.c; one(wrap8(s.n, (i) => c[i * 3 + 1])); one(wrap8(s.n, (i) => c[i * 3] - c[i * 3 + 1])); one(wrap8(s.n, (i) => c[i * 3 + 2] - c[i * 3 + 1])); }
  for (const s of D) { let top = 0; two(Array.from(s.i, (v) => { const w = fold(top - v); if (v >= top) top = v + 1; return w; })); }
  for (const s of D) if (s.u) for (let a = 0; a < 2; a++) two(steps(s.n, (i) => s.u[i * 2 + a]));
  for (const s of D) if (s.a) one(wrap8(s.n, (i) => s.a[i]));
  S.forEach((s, j) => { const m = D[j].i.length, e = (s.a ? 'a' : '') + (s.u ? 'u' : ''); for (const k of Object.keys(s)) if (k !== 'n') delete s[k]; Object.assign(s, { k: D[j].U.length, m }, e ? { e } : {}); });
  const zr = d.ring?.[0]?.findIndex?.((v) => typeof v === 'string' && v.length > 40) ?? -1;
  if (zr >= 0) for (const r of d.ring) { const A = arr(r[zr], Uint8Array); one(wrap8(A.length, (i) => A[i])); r[zr] = A.length; }
  return { z: deflateRawSync(Buffer.concat(out), { level: 9, memLevel: 9 }).toString('base64'), ...(zr >= 0 ? { zr } : {}), sha: sha(d0), ...d };
}
if (process.argv[1]?.replace(/\\/g, '/').endsWith('tools/kit-zip.mjs')) {
  const back = process.argv[2] === '-d';
  for (const f of process.argv.slice(back ? 3 : 2)) {
    const text = readFileSync(f, 'utf8'), d = JSON.parse(text); let out;
    if (back) { if (!d.z) { console.log(f, 'is plain already'); continue; } const h = d.sha; out = JSON.stringify(await unzipKit(d, true)); if (sha(JSON.parse(out)) !== h) throw new Error(f + ': not the kit it was made from'); }
    else { if (d.z) { console.log(f, 'is packed already'); continue; } const z = zipKit(d); out = JSON.stringify(z); if (JSON.stringify(await unzipKit(JSON.parse(out), true)) !== JSON.stringify(d)) throw new Error(f + ': does not come back the same; left as it was'); }
    writeFileSync(f, out); console.log(`${f}: ${(text.length / 1024).toFixed(1)} → ${(out.length / 1024).toFixed(1)} KB`);
  }
}
