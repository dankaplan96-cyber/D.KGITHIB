// #68 stage 2: writes src/game/principal68s2cols.js, the kits' colliders and spots copied from assets/poly/kit122.json and
// kit126.json (run again when a kit is re-exported):   node tools/p68-s2-cols.mjs
import fs from 'node:fs';
const out = {};
for (const k of ['kit122', 'kit126']) {
  const d = JSON.parse(fs.readFileSync(`assets/poly/${k}.json`, 'utf8'));
  for (const [n, p] of Object.entries(d.pieces)) out[n] = { k: +k.slice(3), c: (p.colliders || []).map((c) => [c.x, c.y, c.z, c.w, c.h, c.d, c.ry || 0].map((v) => +(+v).toFixed(3))),
    s: Object.fromEntries(Object.entries(p.spots || {}).map(([a, s]) => [a, [...s.p.map((v) => +v.toFixed(3)), ...(s.dir || [])]])) };
}
let s = "// #68 stage 2 (principal68s2.js): the kits' colliders and spots, copied from assets/poly/kit122.json and kit126.json by\n// tools/p68-s2-cols.mjs, so the island's colliders are in place the moment it is built (the kits' meshes come a moment\n// later, when their export has been fetched). k: the kit; c: boxes [x, y, z, w, h, d, ry]; s: spots [x, y, z, (dir)].\nexport const KCOL = {\n";
for (const [n, v] of Object.entries(out)) s += '  ' + n + ': ' + JSON.stringify(v).replace(/"/g, '') + ',\n';
fs.writeFileSync('src/game/principal68s2cols.js', s + '};\n');
