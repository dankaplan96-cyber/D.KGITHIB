// ORDER-117: packs props117_poly.py's export into the game's data module (src/game/props117data.js): per kind, per slot,
// the corners made shared vertices (same place, normal and colour), positions as Int16 (0.5 mm), normals as Int8, colours
// as sRGB bytes (vertex-coloured slots only), the triangles as Uint16 indices; base64. The UVs are the game's (metres,
// box-projected: props117.js), so they are not stored.
//   node tools/blender/props117_pack.mjs art/blender/props117/export/props117.json src/game/props117data.js
import fs from 'node:fs';
const [IN, OUT] = process.argv.slice(2);
const J = JSON.parse(fs.readFileSync(IN, 'utf8'));
const b64 = (ta) => Buffer.from(ta.buffer, ta.byteOffset, ta.byteLength).toString('base64');
const out = {}; let bytes = 0, tris = 0;
for (const [kind, K] of Object.entries(J.kinds)) {
  out[kind] = K.slots.map((S) => {
    const n = S.pos.length / 3, map = new Map(), P = [], N = [], C = [], I = [];
    for (let i = 0; i < n; i++) {
      const p = [0, 1, 2].map((k) => Math.round(S.pos[3 * i + k] * 2000)), q = [0, 1, 2].map((k) => Math.round(S.nrm[3 * i + k] * 127));
      const c = S.col ? S.col.slice(3 * i, 3 * i + 3) : [];
      const key = p.join(',') + '|' + q.join(',') + '|' + c.join(',');
      let j = map.get(key);
      if (j === undefined) { j = P.length / 3; map.set(key, j); P.push(...p); N.push(...q); C.push(...c); }
      I.push(j);
    }
    if (P.length / 3 > 65535) throw new Error(`${kind}/${S.slot}: too many vertices`);
    const e = { slot: S.slot, n: P.length / 3, p: b64(Int16Array.from(P)), q: b64(Int8Array.from(N)), i: b64(Uint16Array.from(I)) };
    if (S.col) e.c = b64(Uint8Array.from(C));
    bytes += e.p.length + e.q.length + e.i.length + (e.c?.length || 0); tris += I.length / 3;
    return e;
  });
}
const head = `// ORDER-117 (generated: tools/blender/props117_poly.py → tools/blender/props117_pack.mjs; do not edit): the first hour's\n// props rebuilt in Blender, per kind and slot (src/game/props117.js reads it). ${tris} triangles.\n`;
fs.writeFileSync(OUT, head + 'export default ' + JSON.stringify(out) + ';\n');
console.log('props117data', tris, 'tris', Math.round(bytes / 1024), 'KB of base64');
