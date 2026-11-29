// DESERT-73 (#73, P180; docs/lba-maturity/DESERT-73.md): Desert Island twelve years on, closer to LBA2. Behind the URL
// switch ?desert73=new until the user approves; without it the island is exactly as before. Read once, at load.
//
//   Port Ludo   LBA2's harbour town keeps its name: the old quarter on the original's ground, north and west of Kesh's
//               plaza (the beach bar's house S39, Leone's house S35, the ticket office S40, the quay street to the pier).
//               Kesh is the newer quarter that grew up beside it (the plaza and market, Tarra's domed house, the pump,
//               the south houses). Map labels, the pier's sign, two faded boards on the old houses, the room names, and
//               Anatole's and Carlo's bowls moved from Kesh's yacht stop to Port Ludo's square.
//   Hacienda    LBA2's Hacienda (scene 24) back at the original's place on the north-east terrace (desertold.js): the
//               bar house (body 95) open, its owner behind the counter (ihomes.js 'hacienda'); the guest house (body 94)
//               shut; the yard with its well between them; the old wise man on the bar's roof (story/npcs179.js).
// Our own geometry and words; the places, sizes and doors come from the original's numbers only
// (tools/worldscore/ref/desert.json, turned into our frame by desert.js DESERT_FIT).
import * as THREE from 'three';
import { ctex } from './kit.js';
import './text/desert73.js';   // (its names, signs and people's lines)

export const D73 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desert73') !== 'old'; } catch { return true; } })();   // (approved 29.11: the default; ?desert73=old)

// ------------------------------------------------------------------ Port Ludo (desert.js's local frame)
// The original's village centre (its doors S35, S36, S38, S39 round it) is (−52.4, −12.9) in our frame, 15 m north of
// Kesh's plaza. Its square is the flat ground between S39 (our kesh0) and S35 (our kesh4), west of the oasis basin.
export const PORT_LUDO = { x: -56.5, z: -12.8 };
// the bowls pitch on that square: along x, between kesh0's north wall (z ≈ −11.0) and kesh4's corner (−55.3, −14.55);
// the two players at its ends (our layout: the original's pitch is not in the numbers)
export const PITCH73 = { jack: { x: -56.5, z: -12.6 },
  people: { anatole: { x: -59.4, z: -12.4, a: Math.PI / 2 - 0.1 }, carlo: { x: -53.6, z: -12.8, a: -Math.PI / 2 - 0.1 } } };
export const GLEB73 = { x: -55.0, z: -9.9, a: -2.62 };   // (Gleb watching the bowls from the square's north-east corner, by kesh0)

// S38, Baldino's tall house (the user's pick, 29.11: in Kesh's plaza's north-west corner; built in desert.js). The
// original's body 19 is 6.3 m square and 7.9 m tall with a telescope on its roof, at (−47.8, −4.6) in our frame, on
// the market. Ours is 6.2 m square (the most that clears kesh0's roof stair to the west and the track north to the
// east by 1.5 m each; about 3 m west and 1 m north of the original's place), its walls 6.3 m, the telescope's tube
// up to 7.9 m. Its door faces the plaza and stays shut (ihomes.js EXCEPT 'kesh-baldino'): Baldino works on Zeelich.
// To make room: the stall (and Brosk with it) 5 m east, Sani's look at the pump, Bashir's stop by the oasis 2.4 m
// north, the oasis palm that stood on the track by its east wall left out (desert.js, castrounds.js, walkrounds.js).
export const BALDINO = { x: -50.8, z: -5.55, w: 6.2, h: 6.3, ry: 0.03 };

// the pier's sign: the old town's name, Kesh's under it
export const pierSignTex = () => ctex('d73-pier', 256, 96, (x, W, H) => {
  x.fillStyle = '#2f6a7a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#f2e6c8'; x.lineWidth = 6; x.strokeRect(6, 6, W - 12, H - 12);
  x.fillStyle = '#f2e6c8'; x.textAlign = 'center'; x.textBaseline = 'middle';
  x.font = 'bold 34px sans-serif'; x.fillText('PORT LUDO', W / 2, H * 0.4);
  x.font = 'bold 18px sans-serif'; x.fillText('KESH  →', W / 2, H * 0.74);
}, false);

// the faded painted boards, one texture and one merged mesh (one draw): LBA2's beach bar (S39, now Brosk's store), its
// ferry ticket office (S40, now Bashir's home) and the Hacienda's name. Each board: [cx, cy, cz, ry, width, row] in the
// group's frame (row: 0 the bar, 1 the tickets, 2 the Hacienda).
const ROWS = [['#8a5a3a', 'BAR'], ['#4a6a7a', 'FERRY TICKETS'], ['#7a3a2a', 'HACIENDA']];
const boardsTex = () => ctex('d73-boards', 256, 192, (x, W, H) => {
  const h = H / ROWS.length;
  ROWS.forEach(([bg, text], i) => {
    const y = i * h;
    x.fillStyle = bg; x.fillRect(0, y, W, h);
    x.fillStyle = 'rgba(240,230,210,0.35)'; for (let k = 0; k < 40; k++) x.fillRect((k * 53) % W, y + (k * 29) % h, 6 + (k % 5) * 3, 2);   // (sun-bleached streaks)
    x.strokeStyle = 'rgba(250,240,220,0.6)'; x.lineWidth = 3; x.strokeRect(4, y + 4, W - 8, h - 8);
    x.fillStyle = 'rgba(250,240,220,0.92)'; x.font = 'bold 26px sans-serif'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, y + h / 2 + 2);
  });
}, false);
export function oldBoards(group, spots) {
  const pos = [], uvs = [], nor = [], idx = []; let base = 0;
  for (const [cx, cy, cz, ry, w, row] of spots) {
    const g = new THREE.PlaneGeometry(w, 0.5), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setY(k, (ROWS.length - 1 - row + uv.getY(k)) / ROWS.length);   // (canvas row 0 is the texture's top)
    g.rotateY(ry); g.translate(cx, cy, cz);
    pos.push(...g.attributes.position.array); uvs.push(...g.attributes.uv.array); nor.push(...g.attributes.normal.array);
    for (const v of g.index.array) idx.push(v + base); base += g.attributes.position.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: boardsTex(), roughness: 0.9 }));
  m.name = 'd73 old boards'; group.add(m);
  return m;
}

// ------------------------------------------------------------------ the Hacienda (desert.js's local frame)
// The original's bodies, turned into our frame: the bar house 95 at (52.4, −118.2), 4.46 m along x and 7.43 along z,
// 3.72 m tall on the 1.71 m terrace (its roof 5.42: the roof door zone's height); the guest house 94 at (40.2, −119.3),
// 6.69 × 7.43, 4.64 m tall; the yard walls 98 and 99 along x at z −122.2 and −115.2, the well 100 at (45.9, −119.0).
// Scene 24's three door zones are all the bar's: east (55.6, −119.7), north (53.9, −122.1) and its roof (50.5, −115.9).
export const HACIENDA = {
  bar: { x: 52.4, z: -118.2, w: 4.46, d: 7.43, h: 3.72 },
  guest: { x: 40.2, z: -119.3, w: 6.69, d: 7.43, h: 4.64 },
  yard: { x0: 43.5, x1: 50.2, z0: -122.2, z1: -115.2 },
  well: { x: 45.9, z: -119.0 },
  sage: { x: 53.95, z: -121.0 },   // the old wise man on the bar's roof, by its east parapet's north end (talked to from the path below)
};
