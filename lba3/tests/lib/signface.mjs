// SIGNFACE-512, the judgement (Node side, pure): does a one-sided sign show its back to the way players come?
// tests/signface512.mjs gathers each sign (its face's normal on the ground plane) and a polar grid of the ground round it
// (NDIR ways × RADII m: 0 nothing he stands on, or behind a wall from the sign; 1 ground he stands on in sight of it;
// 2 the same on a footpath). `node tests/lib/signface.mjs <dump.json>` judges a dump again (DUMP= of the test).
//   wall   the face looks at no ground he stands on within 3 m while its back has some (it faces a wall, a drop, the sea)
//   path   (where the area has footpaths) the nearest footpath within 6 m is more than LIMIT° from the face, and no
//          footpath spot lies before the face: he walks the path behind it
//   open   the ground in sight behind it outweighs the ground before it OPEN times over (each spot weighs its radius, a
//          footpath spot three times): most of the place round it sees its back
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
export const NDIR = 32, RADII = [1.2, 2, 3, 4.5, 6, 8, 10];
export const LIMIT = 100, OPEN = 2.5, POI = 2;
const deg = (v) => Math.round(v * 180 / Math.PI);
export function judgeSign(s, G0) {
  const [nx, nz] = s.sides[0];
  let F = 0, B = 0, nearF = 0, nearB = 0, pathF = 0, best = null;
  G0.grid.forEach((row, k) => {
    const a = k / NDIR * Math.PI * 2, dx = Math.sin(a), dz = Math.cos(a), d = dx * nx + dz * nz;
    row.forEach((v, j) => {
      if (!v) return;
      const r = RADII[j], w = r * (v === 2 ? 3 : 1);
      if (d > 0.17) F += w; else if (d < -0.17) B += w;
      if (r <= 3) { if (d > 0.34) nearF++; else if (d < -0.34) nearB++; }
      if (v === 2) { if (d > 0.17) pathF++; if (r <= 6 && (!best || r < best.r)) best = { r, d }; }
    });
  });
  let why = null;
  if (nearF === 0 && nearB >= 3) why = `faces no ground he stands on (behind it ${nearB} spots within 3 m)`;
  else if (best && deg(Math.acos(Math.max(-1, Math.min(1, best.d)))) > LIMIT && pathF === 0) why = `its back to the footpath ${best.r} m off (${deg(Math.acos(best.d))}°)`;
  else if (B > OPEN * F && B > 8) why = `its back to the ground round it (behind ${B.toFixed(0)}, before ${F.toFixed(0)})`;
  // things: people and what E answers round it, in sight (weight 1 / their distance, 2 m at least)
  let PF = 0, PB = 0; const pb = [];
  // (doors and exits are left out: a board stands before its own house's door, its back to it, and is read from the
  //  street; a door is where he leaves the street, not where he stops)
  for (const [dx, dz, kind] of G0.poi || []) { if (/^(door|house|exit):/.test(kind)) continue; const d = Math.hypot(dx, dz), c = (dx * nx + dz * nz) / d, w = 1 / Math.max(2, d); if (c > 0.17) PF += w; else if (c < -0.17) { PB += w; pb.push(kind); } }
  if (!why && PB > POI * PF && PB >= 0.25) why = `its back to the things round it (behind ${PB.toFixed(2)}: ${[...new Set(pb)].slice(0, 5).join(', ')}; before ${PF.toFixed(2)})`;
  const w0 = G0.ways?.[0];
  return { area: s.area, name: s.name, maker: s.maker || '', at: s.mid.map((v) => +v.toFixed(2)), face: [nx, nz], ry: +Math.atan2(nx, nz).toFixed(3),
    F: +F.toFixed(1), B: +B.toFixed(1), PF: +PF.toFixed(2), PB: +PB.toFixed(2), nearF, nearB, path: best ? `${best.r}m@${deg(Math.acos(best.d))}°` : '-',
    way: w0 ? `${w0.kind}${w0.to ? ':' + w0.to : ''}@${w0.d.toFixed(1)}/${deg(Math.acos(Math.max(-1, Math.min(1, ((w0.x - s.mid[0]) * nx + (w0.z - s.mid[1]) * nz) / (w0.d || 1)))))}°` : '-', why };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const one = D.signs.filter((s) => s.oneSided);
  one.forEach((s, i) => { const r = judgeSign(s, D.ground[i]); console.log((r.why ? 'HIT ' : 'ok  ') + `${r.area} ${r.name} (${r.at.join(', ')}) ry ${r.ry} F ${r.F} B ${r.B} PF ${r.PF} PB ${r.PB} near ${r.nearF}/${r.nearB} path ${r.path} way ${r.way}${r.why ? ' :: ' + r.why : ''}`); });
}
