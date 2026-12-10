// #68 stage 7: writes src/game/principal68s7cols.js, the colliders and spots of the few pieces stage 7 takes from ORDER-130's,
// ORDER-133's, ORDER-134's, NATURE-142's and ORDER-146's kits (assets/poly/props130.json, props133.json, props134.json, nature142.json, kit146.json),
// as tools/p68-s3-cols.mjs does for PROPS-138 and DRESS-139 (run again when a kit is re-exported):   node tools/p68-s7-cols.mjs
// A piece's name in the island's placer is its kit's number and its own name (k130sack: props130's sack).
import fs from 'node:fs';
const WANT = { 130: ['props130', ['sack', 'barrel', 'bucket', 'trough']], 133: ['props133', ['washingLine', 'blossomTree', 'hive']], 134: ['props134', ['rake', 'broom', 'wateringCan', 'basket']],
  142: ['nature142', ['flowers0', 'flowers1', 'herbPot0', 'shrub0', 'shrub1', 'shrub2']],   // (stage 7b: the trough, the blossom tree, the hive, two shrubs, kit 146's walls and garden gate)
  146: ['kit146', ['stallSmall', 'stallLarge', 'fishCrate0', 'fishCrate1', 'fishCrate2', 'breadBasket0', 'breadBasket1', 'breadBasket2', 'flowerBasket0', 'flowerBasket1', 'flowerBasket2',
    'greenFountain', 'drinkingWell', 'signpost', 'noticeBoard', 'lampPost', 'flowerCart', 'flowerCartWheel', 'handCart', 'handCartWheel', 'benchBack', 'wall0', 'wall1', 'wall2', 'wallCorner', 'gardenGatePosts', 'gardenGateLeaf', 'flagTile0', 'flagTile1', 'flagTile2', 'cobbleTile0', 'cobbleTile1', 'cobbleTile2']] };
const out = {};
for (const [k, [f, names]] of Object.entries(WANT)) {
  const d = JSON.parse(fs.readFileSync(`assets/poly/${f}.json`, 'utf8'));
  for (const n of names) { const p = d.pieces[n]; if (!p) throw new Error(`${f}: no ${n}`);
    out['k' + k + n] = { k: +k, c: (p.colliders || []).map((c) => [c.x, c.y, c.z, c.w, c.h, c.d, c.ry || 0].map((v) => +(+v).toFixed(3))),
      s: Object.fromEntries(Object.entries(p.spots || {}).map(([a, s]) => [a, [...s.p.map((v) => +v.toFixed(3)), ...(s.dir || [])]])) }; }
}
let s = "// #68 stage 7 (principal68s7.js): the colliders and spots of the pieces stage 7 takes from ORDER-130's, ORDER-133's, ORDER-134's,\n// NATURE-142's and ORDER-146's (the island's own) kits, copied from their exports by tools/p68-s7-cols.mjs (as principal68s3cols.js).\n// k: the kit; c: boxes [x, y, z, w, h, d, ry]; s: spots [x, y, z, (dir)]. The name: k + the kit + the piece's own name.\nexport const KCOL7 = {\n";
for (const [n, v] of Object.entries(out)) s += '  ' + n + ': ' + JSON.stringify(v).replace(/"/g, '') + ',\n';
fs.writeFileSync('src/game/principal68s7cols.js', s + '};\n');
console.log(Object.keys(out).join(' '));
