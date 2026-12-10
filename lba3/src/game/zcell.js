// VESK-CELL (status P259, the main tester: "can we find Vesk after the ending and talk to him somewhere?"): the Twin
// Council's holding room on the ground floor of Zeelich's council house, where Vesk waits for its judgement (the end
// card, text/ch3.js ep_vesk_*). Reached after the ending only: its door is the council house's street door
// (story/epilogue.js doors; in chapter 9 that door is the cloud lift's, council.js). One compact Esmer room in the
// street houses' shell (zhomes.js esmerRoom) with the game's own props: the guard's desk in the corner, a barred cell
// along the back with a cot, a stool and a small table. No new models.
//
// CONTRACT (world coordinates)
//   ZCELL_AT {x, z}; buildZCell(scene, physics) → { zcell: R }   (regions.js group 'zcell')
//   R.npcSpots { vesk, guard } {x, z, a}: Vesk behind the bars facing them, the guard at the bars' end facing the door
//   R.setReadings(b): the shield's daily readings pinned up inside the cell (pulled clear at the core: c3_veskHelped)
//   exit 'zcell-out' (esmerRoom: the door in the left wall), worked out by story/epilogue.js exitTo
import * as THREE from 'three';
import { esmerRoom } from './zhomes.js';
import { Kit, MAT, rbox, plane, cyl, canvasTex, bed, table, chair, desk, ledger, papers, pinnedSheet, wallSconce } from './props.js';

export const ZCELL_AT = { x: 10200, z: -600 };
export const ZC = {};

const label = (text) => MAT.map(canvasTex(160, 48, (x, W, H) => { x.fillStyle = '#e8dcc0'; x.fillRect(0, 0, W, H); x.fillStyle = '#2a2a2a'; x.font = 'bold 22px sans-serif'; x.textAlign = 'center'; x.fillText(text, W / 2, H / 2 + 8); }));
// a readings sheet: two traces, flat and steady, a few lines of figures, his red tick in the corner
const readingsTex = (seed) => canvasTex(96, 128, (x, W, H) => {
  x.fillStyle = '#f4efe0'; x.fillRect(0, 0, W, H); x.fillStyle = '#1e2a3a'; x.font = 'bold 10px sans-serif'; x.fillText('SHIELD FIELD', 8, 14);
  x.strokeStyle = '#2a4a8a'; x.lineWidth = 1.5;
  for (const y0 of [42, 82]) { x.beginPath(); for (let i = 0; i < W - 12; i++) x.lineTo(6 + i, y0 + Math.sin(i * 0.3 + seed) * 1.2); x.stroke(); }
  x.fillStyle = '#5a5a5a'; for (let i = 0; i < 3; i++) x.fillRect(8, 100 + i * 7, 50 - i * 9, 2);
  x.strokeStyle = '#b02a2a'; x.lineWidth = 2; x.beginPath(); x.moveTo(W - 22, H - 16); x.lineTo(W - 16, H - 10); x.lineTo(W - 6, H - 24); x.stroke();
});

export function buildZCell(scene, physics) {
  const o = esmerRoom('zcell', { W: 7.2, D: 6.0, H: 3.3, doorZ: 1.5, at: ZCELL_AT, reg: ZC, view: 10.0, wall: '#e2dad6', dado: '#4a5a7a', floor: ['#cfc4b4', '#b8aa98', '#4a5a7a'], frame: '#4a5a7a', light: '#fff0dc' }, scene, physics);
  const { B, R, k, LX, BZ, W, H } = o;
  const RX = W / 2;
  // the cell: the back of the room behind a row of bars, from a short plastered partition (x CX0) to the right wall
  const CX0 = -0.4, CZ = -1.0, iron = MAT.iron();
  k.add(rbox(0.3, H, CZ - BZ, 0.04), MAT.plaster('#e2dad6'), CX0 - 0.15, H / 2, (BZ + CZ) / 2);
  k.add(rbox(0.32, 0.9, CZ - BZ + 0.02, 0.02), MAT.paint('#4a5a7a', 0.55), CX0 - 0.15, 0.45, (BZ + CZ) / 2);
  B.col(CX0 - 0.15, (BZ + CZ) / 2, 0.15, (CZ - BZ) / 2, H);
  const n = Math.round((RX - CX0) / 0.17);
  for (let i = 1; i < n; i++) k.add(cyl(0.022, 0.022, 2.5, 6), iron, CX0 + (i * (RX - CX0)) / n, 1.25, CZ);
  for (const y of [0.06, 1.15, 2.5]) k.add(rbox(RX - CX0, 0.06, 0.07, 0.015), iron, (CX0 + RX) / 2, y, CZ);
  // the barred door in the middle: its frame, hinges and a lock box (shut: the council keeps the key)
  const DX = 1.1;
  for (const s of [-1, 1]) k.add(rbox(0.06, 2.4, 0.09, 0.015), iron, DX + s * 0.45, 1.2, CZ);
  k.add(rbox(0.2, 0.26, 0.12, 0.02), MAT.brass(), DX + 0.33, 1.15, CZ + 0.02);
  for (const y of [0.4, 2.0]) k.add(rbox(0.05, 0.14, 0.12, 0.01), iron, DX - 0.48, y, CZ);
  B.col((CX0 + RX) / 2, CZ, (RX - CX0) / 2, 0.06, 2.6, { noStand: true, seeThrough: true });
  k.add(plane(0.9, 0.28), label('HOLDING'), CX0 - 0.15, 2.75, CZ + 0.02);
  // inside: a narrow cot along the back wall (clear of the shell's pilasters at x 0 and x W/2 - 0.3), a small table and
  // a stool at its foot, papers, a notebook and a pencil on it
  B.put(1.26, BZ + 0.5, Math.PI / 2, (kk) => bed(kk, { w: 0.85, l: 1.9, pal: 'dark', quilt: ['#6a7a8a', '#d8d0c4', '#6a7a8a', '#d8d0c4', '#6a7a8a'], key: 'zc' }));
  B.put(2.75, BZ + 0.45, 0, (kk) => table(kk, { w: 0.55, d: 0.5, pal: 'dark' }));
  papers(k, 2.68, 0.79, BZ + 0.42, 4, 13, 'form');
  k.add(rbox(0.14, 0.02, 0.2, 0.004), MAT.paint('#3a4a6a', 0.5), 2.88, 0.79, BZ + 0.5);   // (a notebook)
  k.add(cyl(0.006, 0.006, 0.15, 5), MAT.paint('#d8a840', 0.5), 2.86, 0.805, BZ + 0.32, 0, { rz: Math.PI / 2 });   // (the pencil)
  B.put(2.75, BZ + 1.1, Math.PI, (kk) => chair(kk, { pal: 'dark', cushion: null }));
  // the shield's readings, pinned on the partition's inner face in two rows (shown in the pulled-clear branch)
  const sheets = new THREE.Group(); B.group.add(sheets);
  { const sk = new Kit(sheets);
    for (let i = 0; i < 4; i++) sk.at(CX0 + 0.005, 1.35 + (i % 2) * 0.36, BZ + 0.6 + Math.floor(i / 2) * 0.32 + (i % 2) * 0.05, Math.PI / 2, () => pinnedSheet(sk, 0.24, 0.32, readingsTex(i), (i % 3 - 1) * 0.05));
    sk.flush(); }
  sheets.visible = false;
  // the guard's side: his desk in the back corner with the visitors' book, a lamp on the wall
  B.put(LX + 1.3, BZ + 0.5, 0, (kk) => desk(kk, { w: 1.3, d: 0.6, pal: 'dark', leather: '#4a5a7a' }));
  ledger(k, LX + 1.1, 0.78, BZ + 0.5, 0.15, '#4a5a7a');
  papers(k, LX + 1.65, 0.78, BZ + 0.55, 2, 7, 'form');
  B.put(LX + 0.24, -0.4, Math.PI / 2, (kk) => wallSconce(kk), { y: 2.2, noCol: true });
  B.light('#ffe2c0', 2.6, 6, 1.6, 2.6, BZ + 1.0);
  R.npcSpots = {
    vesk: { x: o.X(DX + 0.5), z: o.Z(CZ - 0.55), a: 0 },
    guard: { x: o.X(-1.0), z: o.Z(-0.4), a: Math.atan2(LX + 1.4 + 1.0, 1.5 + 0.4) },   // (by the bars' end, facing whoever comes in)
  };
  ZC.zcell.npcSpots = R.npcSpots;
  R.setReadings = (b) => { sheets.visible = !!b; };
  Object.defineProperty(R, 'readingsShown', { get: () => sheets.visible });
  B.finish();
  return { zcell: R };
}
