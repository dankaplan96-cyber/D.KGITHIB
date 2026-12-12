// #68 stage 3: writes src/game/principal68s3cols.js, the colliders and spots of the Citadel kits of PROPS-138 and
// DRESS-139 (assets/poly/props138_citadel.json, dress139_citadel.json), as tools/p68-s2-cols.mjs does for kits 122/126
// (run again when a kit is re-exported):   node tools/p68-s3-cols.mjs
import fs from 'node:fs';
const out = {};
for (const [k, f] of [[138, 'props138_citadel'], [139, 'dress139_citadel']]) {
  const d = JSON.parse(fs.readFileSync(`assets/poly/${f}.json`, 'utf8'));
  for (const [n, p] of Object.entries(d.pieces)) out[n] = { k, c: (p.colliders || []).map((c) => [c.x, c.y, c.z, c.w, c.h, c.d, c.ry || 0].map((v) => +(+v).toFixed(3))),
    s: Object.fromEntries(Object.entries(p.spots || {}).map(([a, s]) => [a, [...s.p.map((v) => +v.toFixed(3)), ...(s.dir || [])]])) };
}
let s = "// #68 stage 3 (principal68s3.js): the colliders and spots of PROPS-138's and DRESS-139's Citadel kits, copied from\n// assets/poly/props138_citadel.json and dress139_citadel.json by tools/p68-s3-cols.mjs (as principal68s2cols.js).\n// k: the kit; c: boxes [x, y, z, w, h, d, ry]; s: spots [x, y, z, (dir)].\nexport const KCOL3 = {\n";
for (const [n, v] of Object.entries(out)) s += '  ' + n + ': ' + JSON.stringify(v).replace(/"/g, '') + ',\n';
fs.writeFileSync('src/game/principal68s3cols.js', s + '};\n');
