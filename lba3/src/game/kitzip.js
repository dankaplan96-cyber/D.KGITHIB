// KITZIP-2312: a packed kit (kitpack.js) whose arrays are written small, for the package's size. tools/kit-zip.mjs makes such
// a file of a kit as the Blender scripts write it, and checks that what comes out here is that kit to the last byte: the same
// points, normals, colours and triangles, in the same order.
//   { z: <base64 of one deflate-raw stream>, ...the kit's other keys }; a slot holds its counts only: { n: points, k: places
//   (points at one place written once), m: corners, e: its further arrays, 'a' the baked shade, 'u' the texture's place }
// The stream holds, over all slots in the file's order: the places (each axis as the step from the place before), each
// point's place, the normals and colours (as steps), the corners (as steps from the highest point so far), u, a, and last
// the `ring`'s shades (a number, its length, stands where each string was). Steps are folded (0, -1, 1, -2 → 0, 1, 2, 3); two
// bytes are written as all low ones, then all high ones.
// A browser without DecompressionStream: unzipKit rejects, and the kit counts as one that did not come (the code-built shapes).
const FLAT = (A) => { const b = new Uint8Array(A.buffer); let s = ''; for (let i = 0; i < b.length; i += 8192) s += String.fromCharCode.apply(null, b.subarray(i, i + 8192)); return btoa(s); };

// `text`: the arrays as the plain kit has them, base64 (the tool's check). The game takes them as they are (kitpack.js unb64)
export async function unzipKit(d, text = false) {
  const q = atob(d.z), Z = new Uint8Array(q.length); for (let i = 0; i < Z.length; i++) Z[i] = q.charCodeAt(i);
  const B = new Uint8Array(await new Response(new Blob([Z]).stream().pipeThrough(new DecompressionStream('deflate-raw'))).arrayBuffer()), give = text ? FLAT : (A) => A;
  let at = 0, t = performance.now();
  const rest = async () => { if (performance.now() - t > 4) { await new Promise((ok) => setTimeout(ok)); t = performance.now(); } };   // (never long in one frame: it may come while he plays)
  // n steps of one byte, or of two, summed into every w-th number of A from a
  const one = (A, n, w = 1, a = 0) => { let v = 0; for (let i = 0; i < n; i++) { const e = B[at + i]; v += (e >>> 1) ^ -(e & 1); A[i * w + a] = v; } at += n; return A; };
  const two = (A, n, w = 1, a = 0) => { let v = 0; for (let i = 0; i < n; i++) { const e = B[at + i] | (B[at + n + i] << 8); v += (e >>> 1) ^ -(e & 1); A[i * w + a] = v; } at += 2 * n; return A; };
  const S = []; for (const P of Object.values(d.pieces)) for (const k of Object.keys(P.slots)) { const s = P.slots[k]; S.push({ ...s, out: (P.slots[k] = { n: s.n }) }); }
  for (const s of S) { await rest(); s.at = new Int16Array(s.k * 3); for (let a = 0; a < 3; a++) two(s.at, s.k, 3, a); }
  for (const s of S) { await rest(); const n = s.n, U = s.at, p = new Int16Array(n * 3); let k = 0;
    for (let i = 0; i < n; i++) { const r = B[at + i] | (B[at + n + i] << 8), j = (r ? k - r : k++) * 3; p[i * 3] = U[j]; p[i * 3 + 1] = U[j + 1]; p[i * 3 + 2] = U[j + 2]; }
    at += 2 * n; s.out.p = give(p); }
  for (const s of S) { await rest(); const N = new Int8Array(s.n * 3); for (let a = 0; a < 3; a++) one(N, s.n, 3, a); s.out.q = give(N); }
  for (const s of S) { await rest(); const c = new Uint8Array(s.n * 3); for (let a = 0; a < 3; a++) one(c, s.n, 3, a); for (let i = 0; i < c.length; i += 3) { const g = c[i]; c[i] = c[i + 1] + g; c[i + 1] = g; c[i + 2] += g; } s.out.c = give(c); }   // (green, red over green, blue over green)
  for (const s of S) { await rest(); const n = s.m, I = new Uint16Array(n); let top = 0; for (let i = 0; i < n; i++) { const e = B[at + i] | (B[at + n + i] << 8), v = top - ((e >>> 1) ^ -(e & 1)); I[i] = v; if (v >= top) top = v + 1; } at += 2 * n; s.out.i = give(I); }
  for (const s of S) if (s.e?.includes('u')) { const u = new Int16Array(s.n * 2); for (let a = 0; a < 2; a++) two(u, s.n, 2, a); s.out.u = give(u); }
  for (const s of S) if (s.e?.includes('a')) s.out.a = give(one(new Uint8Array(s.n), s.n));
  if (d.zr != null) for (const r of d.ring) r[d.zr] = give(one(new Uint8Array(r[d.zr]), r[d.zr]));
  if (at !== B.length) throw new Error('kitzip: ' + at + ' of ' + B.length + ' bytes read');
  delete d.z; delete d.zr; delete d.sha;
  return d;
}
