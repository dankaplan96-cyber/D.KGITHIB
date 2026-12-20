// ISLES-1912 I1a (docs/lba-maturity/ISLES-1912-I1A.md): Otringal's town paving, as the original's town lies.
// The original's Otringal is a paved town: a pale floor over each terrace, cream avenues between kerb lines, a rim course
// round each terrace's edge, metal-grey yards (the high town's square, the walled yard's ring, the plaza's grid), white
// piers on the west side and a few warm beds. PAVE1912 is that plan on the original's own ground grid (0.856 m, half our
// terrain's cell, its lines on our terrain's): one letter a cell, f floor, a avenue, k kerb, r rim, y yard, p pier,
// o bed, '.' none (there its rock and its coast stay ours); a row is run-length coded (a letter, then its count).
// Measured from the original's ground (numbers only, island-centred metres, as assets/lba2/islands/; no graphics).
// paving1912() draws it as one mesh over our ground: each cell's corners on the terrain's own walked height 1.5 cm up,
// a cell across the terrain's diagonal split in four from its middle, so the paving lies on the ground he stands on
// (tests/feet-on-surface.mjs); no collider (the ground is the terrain's, as before). The game's poured-stone tile under
// a tone per letter in the island's palette (OTR_LBA2: pale lavender-grey floor, cream lanes, grey yards); not on the
// shuttle pad's round (its own paving and rings stay), not on a steep face (a cliff between two terraces stays rock).
import * as THREE from 'three';
import { tm } from '../kit.js';

export const PAVE1912 = {
  x0: -77.90423, z0: -76.19205, step: 0.856090, n: 174,
  rows: [
    '.108k5y.60',
    '.107y2o4y2.59',
    '.106y2oy4oy2.58',
    '.105kyo3yo2yok.58',
    '.105koyo2yo2yok.58',
    '.105koy7ok.58',
    '.105koyo2yo2yok.58',
    '.105kyo3yo2yok.58',
    '.106y2oy4oy2.58',
    '.107y2o4y2.59',
    '.108kofoky.60',
    '.109ofoy8.p2.51',
    '.109ofoy8.p2.51',
    '.109ofoy8.54',
    '.85y19.5ofoy8.54',
    '.84y20.5ofoy8.p2.51',
    '.97y7.5ofoy8.p.52',
    '.97y7.5ofo11.52',
    '.81o3.13y7.5of12.52',
    '.80o4.13y7.5of12.52',
    '.74o10.13o3y4.5o13.52',
    '.73o11.13o4y3.8y8.p.52',
    '.72o12.13o4y3.8y8.p2.51',
    '.72o3.2o7.13o4y3.8y8.p2.51',
    '.72o2.6o4f.12o3y4.8y8p3.51',
    '.72o.8o3f.12o3y4.8y8p3.51',
    '.81o3f2.11o3y4.8y8p3.51',
    '.82o2f2.11o3y4.70',
    '.83of2.13k5.70',
    '.83of2.12fa4k.70',
    '.83o3.2o8.a6k.70',
    '.82o14ka6k.70',
    '.82yo2yo10ka6k.70',
    '.81y6o4y2oy2ka6k.70',
    '.80y8o2y6ka6k.70',
    '.79y17ka2k5.70',
    '.96ka2k.74',
    '.96ka2k.74',
    '.96ka2k.74',
    '.96ka2k.74',
    '.78r18ka2kr9.65',
    '.78rf17ka2kf8r.65',
    '.78rf17ka2kf8r.65',
    '.78rf9k9a2k8fr.65',
    '.78rf9ka17kfr.65',
    '.78rf9ka17kfr.65',
    '.78rf3y6ka2k13a2kfr.65',
    '.78rf3yo4yka2kf11ka2kfr.65',
    '.78rf3yo4yka2kf11ka2kfr.65',
    '.78rf3yo4yka2kf11ka2kfr.65',
    '.78rf3yo4yka2kf11ka2kfr.65',
    '.78rf3y6ka2kf11ka2kfr.65',
    '.78rf9ka2kf11ka2kfr.65',
    '.78rf9ka2k3f2kfkf2k3a2kfr.65',
    '.78rf9ka4f8a5kfr.65',
    '.78rf9ka4kf7a5kfr.65',
    '.79f9k6f7k6fr.65',
    '.79f29r.65',
    '.79f29r.65',
    '.79f29r.65',
    '.79f29r.65',
    '.79f29r.65',
    '.79f17a3f9r.65',
    '.79f16ka3kf8r.65',
    '.78rf16ka3kf8r.65',
    '.78rf16ka3kf8r.65',
    '.62r17f16ka3kf8r.65',
    '.22k8.26f4k36a3kf8r.65',
    '.22kp8frf3.20f4ka38kf8r.65',
    '.22kp8frf4.7f3.8f5ka38kf8r.65',
    '.22kp8frf7.2f10.f7ka2k18a2k17f8r.65',
    '.22kp8frf21k7a2kf16ka2kf24r.65',
    '.22kp8frf21ka8kf16ka2kf24r.65',
    '.22kp8frf21ka8kf17a2f25r.65',
    '.22kp8frf21ka8kf17a2f25r.65',
    '.22kp8fr14f8kak8f17a2f25r.65',
    '.22k7p16rk6f2kakf24a2f25r.65',
    '.28kp16ra5kf2kakf24a2f25r.65',
    '.28kp16ra5kf2kakf24a2f10ka3f11r.65',
    '.28kp16rk3a2kf2kakf9ka6kf7a2f10ka3kf10r.65',
    '.28kp2fr14f2ka2kf2kakf9ka6kf7a2f10ka3kf10r.65',
    '.28kp2frf15ka2kf2kakf9ka6kf7a2f10ka3kf10r.65',
    '.28kp2frf15ka2kf2kakf9ka6kf7a2f10ka3kf10r.65',
    '.28kp2frf15ka2kf2kakf9ka6kf6ka2kf9ka3kf10r.65',
    '.28kp2frf15ka2kf2kakf9ka6kf6ka2kf9ka3kf10r.65',
    '.28kp2frf15ka2kf2kakf9ka6k8a2k11a3kf10r.65',
    '.28kp2frf15ka2kf2kakf9ka30kf10r.65',
    '.28p3frf15ka2kf2kakf9ka30kf10r.65',
    '.28p3frf15ka2kf2kakf9ka30kf10r.65',
    '.28p3frf15ka2kf2kakf9k8a3k17a3kf10r.65',
    '.28p3frf15ka2kf2kakf3.13ka3kf15ka3kf3k7r.65',
    '.28kp2frf15ka2kf2kakf3.p11.ka3kf15ka3kf3ky6r.65',
    '.28kp2frf15ka2kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp2frf15ka2kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp2frf15ka2kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp2frf15ka2kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp2fr14f2ka2kf2kakf3.p8f2p.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp16rk3a2kf2kakf3.p8f2p.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp16ra5kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp16ra5kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    '.28kp16rk3a2kf2kakf3.p11.ka3kf2y11f2ka3kf3ky6r.65',
    'k29p2fr14f2ka2kf2kakf3.p11.ka3kf2y11f2ka3kf3k7r.65',
    'kp30frf15ka2kf2kakf3.p11.ka3kf15ka3kf10r.65',
    'kp30frf15ka2kf2kakf3.p2o9.ka3kf15ka3kf10r.65',
    'kp30frf15ka2k4akf3.po2r8.ka3k17a3kf10r.65',
    'kp30frf15ka7kf3.p2.10ka23kf10r.65',
    'kp30frf15ka7kf3.p11.ka23kf10r.65',
    'kp30frf15k9f3.p2.10ka23kf10r.65',
    'kp30frf5.7f2.5f8.po2r8.k21a3kf10r.65',
    'kp30frf3.17f7.p2o9.f20ka3kf10r.65',
    'k29.26f5.13f20ka3kf10r.65',
    '.61r18f14ka3kf10r.65',
    '.61f17rf7k8a3k8f3r.65',
    '.62f3.6f2.2f3rf7ka17kf3r.65',
    '.63f.11f3rf7ka17kf3r.65',
    '.76f2rf7ka2k13a2kf3r.65',
    '.77frf7ka2kf11ka2kf3r.65',
    '.77frf7ka2k3fkf3kfk3a2kf3r.65',
    '.78rf7ka4f8a5kf3r.65',
    '.79f7ka4f8a5kf3r.65',
    '.79f7k6f7k6f3r.65',
    '.79f29.66',
    '.79f29.66',
    '.78rf29.66',
    '.79f29.66',
    '.79f28.67',
    '.79f29.23k43',
    '.79fo12f2ka2kf10r.22k.41k',
    '.78rfo12f2ka2kf10r.22k.y39.k',
    '.78rfo2y6o4f2ka2kf10r.22k.yr37y.k',
    '.78rfoy7o4f2ka2kf10r.22k.yrf35ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.yrf35ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.yrf35ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.yr17f3r13f3ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.y2k15rf3r.11rf3ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.y2ky13r2f3r.4o4.3rf3ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.y2ky.14f3r.3oy4o.2rf3ry.k',
    '.78rfoy2o3y2o4f2ka2kf10r.22k.y2kyf17r.2ofoyfoyo.rf3ry.k',
    '.78rfoy2o3y5k4a2k5f6r.22k.y2kyf17r.oyofyf2yo.rf3ry.k',
    '.78rfoy2o4y4ka11f5r.22k.y2kyf17r.oy7o.rf3ry.k',
    '.78rfoy2o6y2k4a2k5f6r.22k.y2kyf17r.oyofyf2yo.rf3ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.y2kyf17r.2ofoyfoyo.rf3ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.y2ky.14f3r.3oy4o.2rf3ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.y2ky13r2f3r.4o4.3rf3ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.y2k15rf3r.11rf3ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.yr17f3r13f3ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.yrf35ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.yrf35ry.k',
    '.78rfoy2o6y2of2ka2kf10r.22k.yrf35ry.k',
    '.78rfoy10of2ka2kf10r.22k.yrf3r13f3r13f3ry.k',
    '.78rfo2y9of2ka2k10fr.22k.yrf3rf11rf3r.11rf3ry.k',
    '.78rfo12f2ka11kfr.22k.yrf3rfp9frf3r.4o4.3rf3ry.k',
    '.78rfo12f2ka11kfr.22k.yrf3rfpk7pfrf3r.3oy4o.2rf3ry.k',
    '.78rf16a11kfr.22k.yrf3rfpk2p3k2pfrf3r.2ofoyfoyo.rf3ry.k',
    '.78rf17k3a2f3a2kfr.22k.yrf3rfpkp5kpfrf3r.oyofyf2yo.rf3ry.k',
    '.78rf19ka2f3a2kfr.22k.yrf3rfpkp5kpfrf3r.oy7o.rf3ry.k',
    '.78rfp2f16ka2f3a2kfr.22k.yrf3rfpkp5kpfrf3r.oyofyf2yo.rf3ry.k',
    '.78rfpf17ka2f3a2kfr.22k.yrf3rfpk2p3k2pfrf3r.2ofoyfoyo.rf3ry.k',
    '.78rfpf17ka2f3a2kfr.22k.yrf3rfpk7pfrf3r.3oy4o.2rf3ry.k',
    '.78rfpf3k6f8ka2f3a2kfr.22k.yrf3rfprf5rpfrf3r.4o4.3rf3ry.k',
    '.78rfpf3k6f8ka2f3a2kfr.22k.yrf3rf2rpf3prf2rf3r.11rf3ry.k',
    '.78rfpf3k2ofk2f8ka2f3a2kfr.22k.yrf3r4pf3pr4f3r13f3ry.k',
    '.78rfpf3k2ofk2f8ka2f3a2kfr.22k.yrf35ry.k',
    '.78rfpf3k6f8ka2f3a2kfr.22k.yrf35ry.k',
    '.78rfpf3k6f8ka2f3a2kfr.22k.yrf35ry.k',
    '.78rfpf17ka2f3a2kfr.22k.yr37y.k',
    '.78rfpf17ka7kfr.22k.y39.k',
    '.78rfpf11pf5ka7kfr.22k.41k',
    '.78rfp13f5k9fr.22k43',
    '.78rf29r.65',
    '.78r31.65',
  ],
};

// the tones (sRGB, as lit by Otringal's grey day), drawn over the poured-stone tile's mean so a cell shows its tone
export const PAVE_TONE = { f: '#d8d2de', a: '#e8dec8', k: '#a6a2ae', r: '#bcb6c4', y: '#c4c4ca', p: '#e6e2dc', o: '#c8b6a6' };
const TILE_MEAN = '#a9a39a';   // (textures.js T.concrete's base)
// LEVEL (the owner, 20.12: paved ground is always level; on a slope a straight ramp or steps, never wavy paving):
// a cell is paved where the ground under it is level (its corners within LEVEL m), or a straight ramp: one plane, no
// steeper than RAMP, the same slope as the cells before and after it along its fall (within RAMP_SAME). Elsewhere (a
// fold, a bank between two terraces) the ground stays as it was.
export const PAVE_LIFT = 0.015, PAD_CLEAR = 5.5, LEVEL = 0.02, RAMP = 0.3, RAMP_SAME = 0.02;
// the cell's kind from the ground: 'level', 'ramp', or null (not paved); g: its slope (x, z)
export function cellKind(heightAt, x0, z0, s) {
  const h = (x, z) => heightAt(x, z), c = [h(x0, z0), h(x0 + s, z0), h(x0 + s, z0 + s), h(x0, z0 + s)], m = h(x0 + s / 2, z0 + s / 2);
  if (Math.max(...c) - Math.min(...c) <= LEVEL && Math.abs(m - c[0]) <= LEVEL) return { kind: 'level' };
  const gOf = (px, pz) => { const a = [h(px, pz), h(px + s, pz), h(px + s, pz + s), h(px, pz + s)], mm = h(px + s / 2, pz + s / 2); if (Math.abs(a[0] + a[2] - a[1] - a[3]) > 0.01 || Math.abs((a[0] + a[2]) / 2 - mm) > 0.01) return null; return [(a[1] + a[2] - a[0] - a[3]) / (2 * s), (a[2] + a[3] - a[0] - a[1]) / (2 * s)]; };
  const g = gOf(x0, z0); if (!g || Math.hypot(g[0], g[1]) > RAMP) return null;
  const ax = Math.abs(g[0]) >= Math.abs(g[1]), same = (q) => q && Math.abs(q[0] - g[0]) <= RAMP_SAME && Math.abs(q[1] - g[1]) <= RAMP_SAME;
  return same(gOf(x0 + (ax ? s : 0), z0 + (ax ? 0 : s))) && same(gOf(x0 - (ax ? s : 0), z0 - (ax ? 0 : s))) ? { kind: 'ramp', g } : null;
}
// the plan as rows of letters (j: z from z0, i: x from x0)
export const paveRows = () => PAVE1912.rows.map((r) => { let o = ''; for (const m of r.matchAll(/([a-z.])(\d*)/g)) o += m[1].repeat(m[2] ? +m[2] : 1); return o; });
// the letter at island-local x, z ('.' off the plan)
export function paveAt(x, z, rows = paveRows()) {
  const P = PAVE1912, i = Math.floor((x - P.x0) / P.step), j = Math.floor((z - P.z0) / P.step);
  return rows[j]?.[i] ?? '.';
}
export function paving1912({ group, heightAt, land, pad }) {
  const P = PAVE1912, s = P.step, rows = paveRows(), H = (x, z) => heightAt(x, z) + PAVE_LIFT;
  const mean = new THREE.Color(TILE_MEAN), tone = {};
  for (const [k, v] of Object.entries(PAVE_TONE)) { const c = new THREE.Color(v); tone[k] = [c.r / mean.r, c.g / mean.g, c.b / mean.b]; }
  const pos = [], col = [], uv = [], idx = [], U = 4 * s;   // (a slab of the tile: four cells, its joints on the cells' lines)
  const vtx = (x, z, c) => { pos.push(x, H(x, z), z); col.push(...c); uv.push((x - P.x0) / U, (z - P.z0) / U); return pos.length / 3 - 1; };
  let cells = 0, split = 0, ramps = 0, skipped = 0;
  for (let j = 0; j < rows.length; j++) for (let i = 0; i < rows[j].length; i++) {
    const L = rows[j][i]; if (L === '.') continue;
    const x0 = P.x0 + i * s, z0 = P.z0 + j * s, x1 = x0 + s, z1 = z0 + s, xm = x0 + s / 2, zm = z0 + s / 2;
    if (Math.hypot(xm - pad.x, zm - pad.z) < PAD_CLEAR) continue;
    if (![[x0, z0], [x1, z0], [x1, z1], [x0, z1], [xm, zm]].every(([x, z]) => land(x, z))) continue;
    const hs = [heightAt(x0, z0), heightAt(x1, z0), heightAt(x1, z1), heightAt(x0, z1)];
    const K = cellKind(heightAt, x0, z0, s); if (!K) { skipped++; continue; } if (K.kind === 'ramp') ramps++;
    const c = tone[L], a = vtx(x0, z0, c), b = vtx(x1, z0, c), d = vtx(x1, z1, c), e = vtx(x0, z1, c);
    if (Math.abs((hs[0] + hs[2]) / 2 - heightAt(xm, zm)) > 0.004 || Math.abs((hs[1] + hs[3]) / 2 - heightAt(xm, zm)) > 0.004) { const m = vtx(xm, zm, c); idx.push(a, m, b, b, m, d, d, m, e, e, m, a); split++; }
    else idx.push(a, e, d, a, d, b);
    cells++;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setIndex(idx); g.computeVertexNormals(); g.computeBoundingSphere();
  const m = tm('concrete', { vc: true, rough: 0.9 }).clone();   // (a clone: the kit's cached material is shared)
  m.polygonOffset = true; m.polygonOffsetFactor = -1; m.polygonOffsetUnits = -2;
  const mesh = new THREE.Mesh(g, m); mesh.name = 'otringal paving'; mesh.receiveShadow = true;
  group.add(mesh);
  return { mesh, cells, split, ramps, skipped, m2: Math.round(cells * s * s) };
}
