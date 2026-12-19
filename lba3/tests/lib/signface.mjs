// SIGNFACE-512, the judgement (Node side, pure): does a one-sided sign show its back to the way players come?
// tests/signface512.mjs gathers each sign (its face's normal on the ground plane) and a polar grid of the ground round it
// (NDIR ways × RADII m: 0 nothing he stands on, or behind a wall from the sign; 1 ground he stands on in sight of it;
// 2 the same on a footpath). `node tests/lib/signface.mjs <dump.json>` judges a dump again (DUMP= of the test).
//   wall   the face looks at no ground he stands on within 3 m while its back has some (it faces a wall, a drop, the sea)
//   ways   the nearest way in of each kind, in sight (a footpath within 6 m; a person at home or a thing E answers
//          within 5 m; a door or exit 5-10 m off; a travel landing within 12 m) is more than LIMIT° from the face
//   open   the ground in sight behind it outweighs the ground before it OPEN times over (each spot weighs its radius, a
//          footpath spot three times): most of the place round it sees its back
// Margins on the two dumps (SIGNFACE-512.md): the four hits under ?signface512=old stand 108-178° off; row 101's old
// easel (?easel304=old) is caught by Nell 3.5 m behind it at 134°; the turned easel has her at 89°.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
export const NDIR = 32, RADII = [1.2, 2, 3, 4.5, 6, 8, 10];
export const LIMIT = 100, OPEN = 2.5, OWN = 5;
// (how far each kind of way in is looked for: a person or a thing within arm's reach of reading it, a door or a landing
//  further, as he walks up from them)
export const REACH = { npc: 5, thing: 5, door: 10, landing: 12 };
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
  // each kind of way in, its nearest in sight (people at home, travel landings, what E answers, doors and exits past
  // OWN m: a door nearer than that is the board's own house, which it stands before with its back to it)
  const near = {};
  const cosTo = (dx, dz) => (dx * nx + dz * nz) / (Math.hypot(dx, dz) || 1);
  if (best) near.path = { d: best.r, c: best.d, kind: 'footpath' };
  for (const [dx, dz, kind] of G0.poi || []) {
    const d = Math.hypot(dx, dz), g = /^(door|house|exit):/.test(kind) ? 'door' : /^npc:/.test(kind) ? 'npc' : /^landing:/.test(kind) ? 'landing' : 'thing';
    if (g === 'door' && (d < OWN || d > 10)) continue;
    if (d > REACH[g]) continue;
    if (!near[g] || d < near[g].d) near[g] = { d, c: cosTo(dx, dz), kind };
  }
  const ang = (q) => deg(Math.acos(Math.max(-1, Math.min(1, q.c))));
  const away = Object.values(near).filter((q) => ang(q) > LIMIT).sort((p, q) => p.d - q.d);
  if (nearF === 0 && nearB >= 3) why = `faces no ground he stands on (behind it ${nearB} spots within 3 m)`;
  else if (away.length) why = `its back to the nearest ${away[0].kind} ${away[0].d.toFixed(1)} m off (${ang(away[0])} deg)` + (away.length > 1 ? ` and ${away.length - 1} more way(s) in` : '');
  else if (B > OPEN * F && B > 8) why = `its back to the ground round it (behind ${B.toFixed(0)}, before ${F.toFixed(0)})`;
  const ways = Object.entries(near).map(([g, q]) => `${g}:${q.kind.replace(/^\w+:/, '')}@${q.d.toFixed(1)}/${ang(q)}`).join(' ');
  const w0 = G0.ways?.[0];
  return { area: s.area, name: s.name, maker: s.maker || '', at: s.mid.map((v) => +v.toFixed(2)), face: [nx, nz], ry: +Math.atan2(nx, nz).toFixed(3),
    F: +F.toFixed(1), B: +B.toFixed(1), ways, nearF, nearB, path: best ? `${best.r}m@${deg(Math.acos(best.d))}°` : '-',
    way: w0 ? `${w0.kind}${w0.to ? ':' + w0.to : ''}@${w0.d.toFixed(1)}/${deg(Math.acos(Math.max(-1, Math.min(1, ((w0.x - s.mid[0]) * nx + (w0.z - s.mid[1]) * nz) / (w0.d || 1)))))}°` : '-', why };
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const D = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
  const one = D.signs.filter((s) => s.oneSided);
  one.forEach((s, i) => { const r = judgeSign(s, D.ground[i]); console.log((r.why ? 'HIT ' : 'ok  ') + `${r.area} ${r.name} (${r.at.join(', ')}) ry ${r.ry} F ${r.F} B ${r.B} near ${r.nearF}/${r.nearB} [${r.ways}]${r.why ? ' :: ' + r.why : ''}`); });
}
