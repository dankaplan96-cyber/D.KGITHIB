// BU-70 (#70, P144b; docs/lba-maturity/BU-70.md): two of Desert Island's LBA2 places as whole places, twelve years on.
// Behind the URL switch ?bu70=new until the user approves; without it the island is exactly as before. Read once, at load.
//
//   The Temple of Bù's upper hall   The temple's old way in, cut into the north face of the ridge south of the dig, under
//               the original's stone gate on the ridge's brow (bodies 68–70, our reading: the numbers do not name it).
//               After LBA2 Port Ludo ran tours through it; the tours stopped when the Project fenced Temple-Park and dug
//               its own cut down to the lower gate. Now the Project keeps its drill cores in the hall's cool (the "core
//               store", room 'buhall'); Odo, the old guide, still sits at his ticket window. At the hall's far end a stair
//               that always ended in rock; once chapter 4 is behind us it is cleared from below, and the hall and the
//               lower temple (temple.js, its maze beyond: lba1places.js) are one place.
//   The old landing pad   A round pad on a low rise by the east shore (our place: the original's pad is not identified
//               from the numbers). Ships landed here once; nobody has for twelve years. A family from Port Ludo dries
//               dates on it and lives in a lean-to against the old billboard; the pad's beacon is dark (story/bu70.js:
//               the boy's wish, a light favour).
// Our own geometry and words. The island's own materials (kit.js caches by name), so the pieces go into the island's
// batch (desert.js B); the boards and the pad's paint are one texture, one mesh per place.
import { WAYSIN2312, putWayIn } from './waysin2312.js';   // (DOORS-2312: a passage to see into, no flat dark sheet)
import * as THREE from 'three';
import { tm, pm, ctex, bbox, cyl, lathe, cached } from './kit.js';
import { roomOcc, occCollider } from './roomocc.js';
import { AWNING317, blockGeo, site } from './fittings.js';   // (AWNING-317: the lean-to's post heads)
import { smoothstep } from '../engine/math.js';
import { RoomBuilder, glowSprite } from './interiors.js';
import { MAT, rbox, plane, cyl as pcyl, sphere, canvasTex } from './props.js';
import { friezeTex } from './temple.js';
import { WEDGE613 } from './wedge613.js';   // (WEDGE-613: the slot behind the lean-to's board)
import { E202, EB, DESFEET1712 } from './esmer202.js';   // (ESMERBASE-202, the default; ?esmer202=old: the family lives on the top of the mesa over the Esmers' old base. DESFEET-1712: the mats, the plinth, the threshold and the stepping stones hold his feet at their tops; ?desfeet1712=old)
import './text/bu70.js';
import { ROOMS161 } from './rooms161.js';   // (ROOMS-161 step 2: the temple's way in from Temple-Park)
import { PARK_DOOR } from './temple161plan.js';
import { D1812 } from './desert1812plan.js';   // (DESERT-1812 b: the park's front is desert1812.js's temple now; ?desert1812=old this one)
import { FIX2312, storeCut } from './desertfix2312.js';
import { P170, P170_SWEPT } from './park170.js';   // (PARK-170: Odo's swept flags before the park's front)

export const BU70 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('bu70') !== 'old'; } catch { return true; } })();   // (approved 29.11: the default; ?bu70=old)

// ------------------------------------------------------------------ the places (desert.js's local frame)
// The ridge's north face between x 30 and 40 rises from about 3.3 m (z 56) to 9 m (z 58); the original's stone gate
// (pillars 69 and 70, the block 68 on them) stands on its brow at (36.6, 57.8–63.6). The hall's front is set into the
// face below it, facing north toward the dig; the sand before it is held level with its sill (P113's door-level rule).
export const BUT = { x: 35.0, z: 56.4, sill: 3.3, w: 7.4 };            // the front's centre, its face (z), the sill
export const BUT_DOOR = { x: 35.0, z: 55.3, r: 1.0 };                   // where he stands to go in
const APRON = { x0: 31.0, x1: 39.0, z0: 52.0, z1: 56.8 };               // the level sand before the front
// the pad: a low rise by the east shore (the ground there tops out at 3.2 m)
// (ESMERBASE-202, the default; ?esmer202=old: the family's place is the top of the mesa over the Esmers' old base instead: esmer202.js
//  draws the top; this file keeps the family's things on it, without the round disc, its star, the stage billboard and the
//  crowd rails)
export const PAD = E202 ? { x: EB.mound.x + EB.family.pad[0], z: EB.mound.z + EB.family.pad[1], r: 4.6, y: EB.top.y - 0.08 } : { x: 92.0, z: -20.0, r: 4.6, y: 3.2 };
// (ESMERBASE-202: the beacon's mast, the washing line's post and the lean-to round the mesa's top, off the X lid)
const FAM = E202 ? { mast: [EB.mound.x + EB.family.mast[0], EB.mound.z + EB.family.mast[1]], post: [EB.mound.x + EB.family.post[0], EB.mound.z + EB.family.post[1]], leanto: [EB.mound.x + EB.family.leanto[0], EB.mound.z + EB.family.leanto[1]] } : null;
const PAD_TOP = PAD.y + 0.1;

const rectD = (R, x, z) => Math.hypot(Math.max(R.x0 - x, 0, x - R.x1), Math.max(R.z0 - z, 0, z - R.z1));
// the ground (desert.js heightFn, last): the pad's rise held level, the sand before the hall's front at its sill
export function bu70Ground(x, z, h) {
  if (!BU70) return h;
  const pd = Math.hypot(x - PAD.x, z - PAD.z);
  if (!E202 && pd < PAD.r + 4.5) { const k = smoothstep(PAD.r + 4.5, PAD.r + 0.3, pd); h += (PAD.y - h) * k; }
  if (storeCut(x, z)) return Math.min(h, BUT.sill);
  const ad = rectD(APRON, x, z);
  if (ad < 2.2) { const k = smoothstep(2.2, 0, ad); if (z < APRON.z1 + 0.2 || h < BUT.sill) h += (BUT.sill - h) * k; }
  return h;
}
// no stone, shrub or cactus of the island's scatter on either place (filtered after the draws: the others keep theirs)
export function bu70Clear(x, z, r = 0) {
  if (!BU70) return false;
  return Math.hypot(x - PAD.x, z - PAD.z) < PAD.r + 3.5 + r || rectD(APRON, x, z) < 1.5 + r;
}

// ------------------------------------------------------------------ the painted pieces: one texture
// rows: 0 the tours board, 1 the core store's plate, 2 the ticket window, 3 the pad's painted ring and star (square, right)
const boardsTex = () => ctex('bu70-boards', 512, 512, (x, W, Hh) => {
  const row = (i, bg, text, size = 30) => {
    const y = i * 64; x.fillStyle = bg; x.fillRect(0, y, 256, 64);
    x.fillStyle = 'rgba(245,235,215,0.35)'; for (let k = 0; k < 30; k++) x.fillRect((k * 47) % 256, y + (k * 23) % 64, 5 + (k % 4) * 3, 2);
    x.strokeStyle = 'rgba(250,240,220,0.6)'; x.lineWidth = 3; x.strokeRect(4, y + 4, 248, 56);
    x.fillStyle = 'rgba(250,240,220,0.92)'; x.font = `bold ${size}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle';
    if (FIX2312('tours')) for (let s = size; s > 10 && x.measureText(text).width > 198; s--) x.font = `bold ${s}px sans-serif`;   // (DESERTFIX-2312: clear of the posts and the painted frame)
    x.fillText(text, 128, y + 33);
  };
  x.clearRect(0, 0, W, Hh);
  row(0, '#8a4a3a', 'TEMPLE OF BÙ · TOURS', 22);
  row(1, '#2a5a6a', 'CORE STORE', 30);
  row(2, '#7a5a3a', 'TICKETS', 30);
  row(3, '#4a6a7a', 'NO LANDING', 28);
  // the pad's paint: a ring and a five-pointed star, sun-bleached, on the right half
  const cx = 384, cy = 128, R = 120;
  x.clearRect(256, 0, 256, 256);
  x.save(); x.beginPath(); x.arc(cx, cy, 124, 0, 7); x.clip();
  x.fillStyle = '#d8d0c0'; x.fillRect(256, 0, 256, 256);
  for (let k = 0; k < 400; k++) { x.fillStyle = `rgba(120,100,80,${0.05 + (k % 7) * 0.01})`; x.fillRect(256 + (k * 97) % 256, (k * 61) % 256, 3, 3); }
  x.restore();
  x.strokeStyle = 'rgba(200,70,50,0.55)'; x.lineWidth = 12; x.beginPath(); x.arc(cx, cy, R - 10, 0, 7); x.stroke();
  x.fillStyle = 'rgba(230,180,60,0.5)'; x.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 34 : 86; x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); }
  x.closePath(); x.fill();
  // the bottom half: a faded billboard: a figure, arms up, on a stage; light rays; no words left
  x.fillStyle = '#c89a78'; x.fillRect(0, 256, 512, 256);
  for (let i = 0; i < 9; i++) { x.fillStyle = `rgba(255,240,200,${0.18 + (i % 2) * 0.1})`; x.beginPath(); x.moveTo(256, 470); x.lineTo(i * 64, 256); x.lineTo(i * 64 + 30, 256); x.fill(); }
  x.fillStyle = 'rgba(70,50,80,0.55)';
  x.beginPath(); x.arc(256, 330, 22, 0, 7); x.fill();
  x.fillRect(240, 350, 32, 70);
  x.save(); x.translate(256, 360); for (const s of [-1, 1]) { x.save(); x.rotate(s * 0.7); x.fillRect(-6, -60, 12, 60); x.restore(); } x.restore();
  x.fillStyle = 'rgba(90,60,50,0.5)'; x.fillRect(120, 420, 272, 22);
  for (let k = 0; k < 900; k++) { x.fillStyle = `rgba(255,250,235,${0.08 + (k % 5) * 0.03})`; x.fillRect((k * 131) % 512, 256 + (k * 71) % 256, 4, 2); }
}, false);
const boardsMat = () => cached('bu70-boardsM', () => new THREE.MeshStandardMaterial({ map: boardsTex(), roughness: 0.9, alphaTest: 0.5 }));   // (the pad's paint is a disc: its square's corners clear)
// a quad over a part of the texture: [u0, v0, u1, v1] in the canvas's pixels (y down)
function quad(w, h, [u0, v0, u1, v1], m4) {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv;
  for (let k = 0; k < uv.count; k++) uv.setXY(k, (u0 + uv.getX(k) * (u1 - u0)) / 512, 1 - (v1 - uv.getY(k) * (v1 - v0)) / 512);
  g.applyMatrix4(m4); return g;
}
const rowUV = (i) => [0, i * 64, 256, i * 64 + 64];
function paintMesh(group, parts, name) {
  const pos = [], uvs = [], nor = [], idx = []; let base = 0;
  for (const g of parts) {
    pos.push(...g.attributes.position.array); uvs.push(...g.attributes.uv.array); nor.push(...g.attributes.normal.array);
    for (const v of g.index.array) idx.push(v + base); base += g.attributes.position.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, boardsMat()); m.name = name; m.receiveShadow = true; group.add(m);
  return m;
}
const M4 = (x, y, z, ry = 0, rx = 0) => new THREE.Matrix4().compose(new THREE.Vector3(x, y, z), new THREE.Quaternion().setFromEuler(new THREE.Euler(rx, ry, 0, 'YXZ')), new THREE.Vector3(1, 1, 1));

// ------------------------------------------------------------------ outdoors: both places (desert.js calls it with the switch)
export function buildBu70Places(C) {
  const { R, B, col, W, group, terrain } = C;
  const M = {
    stone: tm('stone', { color: '#d6c9b2' }), pale: tm('plaster', { color: '#f2eee4' }), red: pm('#c4584a', 0.8), dark: pm('#2a1c14', 0.95),
    wood: tm('wood', { color: '#9a6a40' }), darkWood: tm('wood', { color: '#6a4528' }), plank: tm('planks', { color: '#d8b080' }),
    iron: pm('#4a4440', 0.55, { metalness: 0.5 }), concrete: tm('concrete', { color: '#d8d0c0' }), teal: pm('#3f7e8a', 0.55),
    roof: tm('plaster', { color: '#d8a878' }), rope: pm('#c8b08a', 0.9), jar: tm('plasterWall', { color: '#eab496', rough: 0.95 }),
  };
  const camVol = (c, name) => occCollider(roomOcc(R, terrain), c, { name });
  const out = (R.bu70 = {});

  // ---------------------------------------------------------------- the temple's upper hall: its front in the ridge
  {
    const { x, z, sill: y } = BUT, f = z;   // (the front faces −z: north, toward the dig)
    B.add(bbox(BUT.w, 7.6, 2.0, 0.08, 2.2), M.stone, x, y + 2.6, f + 1.0);                 // the body, its back in the hill
    B.add(bbox(BUT.w + 0.6, 0.35, 1.2, 0.05, 1.8), M.stone, x, y - 0.12, f - 0.1);          // the plinth
    if (DESFEET1712) col({ type: 'box', x, z: f - 0.1, hw: BUT.w / 2 + 0.3, hd: 0.6, top: y + 0.055, bottom: y - 0.3, tread: true });   // (DESFEET-1712: its top, 5.5 cm over the sill's sand)
    B.add(bbox(5.2, 0.5, 2.3, 0.06, 1.8), M.pale, x, y + 6.55, f + 0.9);                   // the stepped crest
    B.add(bbox(3.0, 0.4, 2.0, 0.05, 1.8), M.pale, x, y + 7.0, f + 1.0);
    for (const s of [-1, 1]) {                                                               // two pillars and their caps
      B.add(bbox(0.9, 6.2, 0.9, 0.08, 1.8), M.pale, x + s * 2.75, y + 3.1, f - 0.3);
      B.add(bbox(1.2, 0.35, 1.2, 0.06, 1.8), M.stone, x + s * 2.75, y + 6.35, f - 0.3);
      B.add(bbox(1.1, 0.3, 1.1, 0.05, 1.8), M.stone, x + s * 2.75, y + 0.15, f - 0.3);
    }
    B.add(bbox(4.8, 0.55, 0.4, 0.04, 1.8), M.red, x, y + 3.55, f - 0.15);                  // the terracotta band over the door
    B.add(cyl(0.9, 0.9, 0.16, 24, 1.8), M.pale, x, y + 4.9, f - 0.08, Math.PI / 2, 0, 0);    // the sun disc, worn smooth
    B.add(cyl(0.55, 0.55, 0.12, 20, 1.8), M.stone, x, y + 4.9, f - 0.16, Math.PI / 2, 0, 0);
    for (let k = 0; k < 5; k++) { const a = Math.PI / 2 + (k - 2) * 0.5; B.add(bbox(0.14, 0.42, 0.08, 0.02, 1), M.red, x + Math.cos(a) * 1.15, y + 4.9 + Math.sin(a) * 1.15, f - 0.1, 0, 0, a - Math.PI / 2); }
    // the doorway: jambs, a dark passage behind (the hall is down a few steps inside)
    for (const s of [-1, 1]) B.add(bbox(0.35, 3.0, 0.5, 0.04, 1.8), M.stone, x + s * 1.18, y + 1.5, f - 0.05);
    if (WAYSIN2312) putWayIn(group, { w: 2.02, h: 2.94, wall: '#a8926e', floor: '#b8a27c', lamp: '#ffb060' }, x, y + 0.02, f - 0.05, Math.PI);
    else B.add(bbox(2.0, 2.9, 0.06, 0.01, 1), M.dark, x, y + 1.45, f - 0.04);   // (the dark way in, just proud of the front)
    // twelve years: the Project's steel brace under the lintel and its lamp; a bench and a jar by the door (Odo's)
    B.add(bbox(2.5, 0.18, 0.22, 0.02, 1), M.iron, x, y + 3.05, f - 0.18);
    B.add(bbox(0.28, 0.2, 0.28, 0.03, 1), M.pale, x, y + 3.3, f - 0.4);
    B.add(bbox(1.6, 0.12, 0.42, 0.03, 1), M.wood, x - 2.4, y + 0.45, f - 1.0);
    for (const s of [-1, 1]) B.add(bbox(0.12, 0.42, 0.36, 0.02, 1), M.darkWood, x - 2.4 + s * 0.65, y + 0.21, f - 1.0);
    B.add(lathe([[0.01, 0], [0.18, 0.02], [0.24, 0.25], [0.18, 0.5], [0.1, 0.56], [0.12, 0.62]], 12, 0), M.jar, x + 2.3, y, f - 1.0);
    // the tours board on its post to the west, the core store's plate on the front by the door
    const bx = x - 3.9, bz = f - 1.6;
    B.add(cyl(0.06, 0.06, 2.0, 6, 0), M.darkWood, bx - 0.8, y + 1.0, bz); B.add(cyl(0.06, 0.06, 2.0, 6, 0), M.darkWood, bx + 0.8, y + 1.0, bz);
    paintMesh(group, [quad(1.9, 0.48, rowUV(0), M4(bx, y + 1.75, bz - 0.05, Math.PI)), quad(1.9, 0.48, rowUV(0), M4(bx, y + 1.75, bz + 0.05, 0)),
      quad(0.9, 0.24, rowUV(1), M4(x + 1.8, y + 2.0, f - 0.32, Math.PI))], 'bu70 temple boards');
    // solids: the body, the pillars, the bench, the jar; the front is a camera volume (the next shot rises over it)
    const body = col({ type: 'box', x, z: f + 1.0, hw: BUT.w / 2, hd: 1.0, top: y + 7.2, noStand: true });
    camVol(body, 'bu70 temple front');
    for (const s of [-1, 1]) col({ type: 'box', x: x + s * 2.75, z: f - 0.3, hw: 0.5, hd: 0.5, top: y + 6.5, noStand: true });
    col({ type: 'box', x: x - 2.4, z: f - 1.0, hw: 0.8, hd: 0.22, top: y + 0.5, noStand: true });
    col({ type: 'cyl', x: x + 2.3, z: f - 1.0, r: 0.26, top: y + 0.62, noStand: true });
    for (const s of [-1, 1]) col({ type: 'cyl', x: bx + s * 0.8, z: bz, r: 0.08, top: y + 2.0, noStand: true, seeThrough: true });
    out.door = W(BUT_DOOR.x, BUT_DOOR.z);
    out.doorY = y;
    out.reads = [{ id: 'bu_tours', ...W(bx, bz - 1.1), r: 1.1 }, { id: 'bu_plate', ...W(x + 1.8, f - 1.0), r: 0.8 }];
  }

  // ---------------------------------------------------------------- ROOMS-161 step 2: the temple's way in from Temple-Park
  // (REF-160: LBA2's at our (49.7, −83.8), 17 m south of the park's well; ?rooms161=old: none). A stone front with the
  // hall's crest, its back in a low mound, facing north to the well; an iron grille across it until chapter 4 (the hall
  // open: story/bu70.js setParkOpen)
  if (ROOMS161 && !D1812) {
    const { x, z: dz } = PARK_DOOR, f = dz - 0.8, y = Math.min(C.H(x, f), C.H(x - 2.5, f), C.H(x + 2.5, f)) - 0.05;
    B.add(bbox(6.4, 5.4, 4.0, 0.08, 2.2), M.stone, x, y + 2.0, f - 2.0);                       // the body, sunk a little
    B.add(cyl(3.5, 4.6, 2.0, 16, 2.6), M.stone, x, y + 0.6, f - 4.8);                          // the mound round its back
    col({ type: 'cyl', x, z: f - 4.8, r: 4.5, top: y + 1.6, noStand: true });
    B.add(bbox(4.4, 0.5, 2.6, 0.06, 1.8), M.pale, x, y + 4.95, f - 1.6);                       // the stepped crest
    B.add(bbox(2.6, 0.4, 2.0, 0.05, 1.8), M.pale, x, y + 5.35, f - 1.6);
    for (const s of [-1, 1]) {
      B.add(bbox(0.8, 4.6, 0.8, 0.08, 1.8), M.pale, x + s * 2.3, y + 2.3, f + 0.2);
      B.add(bbox(1.1, 0.3, 1.1, 0.06, 1.8), M.stone, x + s * 2.3, y + 4.7, f + 0.2);
      col({ type: 'box', x: x + s * 2.3, z: f + 0.2, hw: 0.45, hd: 0.45, top: y + 4.9, noStand: true });
    }
    B.add(bbox(4.0, 0.45, 0.35, 0.04, 1.8), M.red, x, y + 3.25, f + 0.05);
    B.add(cyl(0.6, 0.6, 0.14, 20, 1.8), M.pale, x, y + 4.15, f + 0.02, Math.PI / 2, 0, 0);
    for (const s of [-1, 1]) B.add(bbox(0.32, 2.9, 0.45, 0.04, 1.8), M.stone, x + s * 1.12, y + 1.45, f + 0.02);
    B.add(bbox(1.95, 2.85, 0.06, 0.01, 1), M.dark, x, y + 1.42, f + 0.01);
    for (let k = 0; k < 3; k++) B.add(bbox(2.4, 0.16, 0.5, 0.03, 1), M.stone, x, y + 0.02 - k * 0.0, f + 0.3 + k * 0.5);   // (the threshold stones)
    if (DESFEET1712) col({ type: 'box', x, z: f + 0.8, hw: 1.2, hd: 0.75, top: y + 0.1, bottom: y - 0.06, tread: true });   // (DESFEET-1712: their tops, 6 cm over the swept sand)
    const body = col({ type: 'box', x, z: f - 2.0, hw: 3.2, hd: 2.0, top: y + 5.4, noStand: true });
    camVol(body, 'rooms161 park temple front');
    // the grille, its own meshes (shown until the hall is open)
    const grille = new THREE.Group(); grille.name = 'rooms161 park grille'; group.add(grille);
    for (let k = 0; k < 8; k++) { const m = new THREE.Mesh(cyl(0.03, 0.03, 2.8, 6, 0), M.iron); m.position.set(x - 0.88 + k * 0.25, y + 1.4, f + 0.12); grille.add(m); }
    for (const yy of [0.4, 1.5, 2.6]) { const m = new THREE.Mesh(bbox(2.0, 0.08, 0.06, 0.01, 1), M.iron); m.position.set(x, y + yy, f + 0.14); grille.add(m); }
    { const m = new THREE.Mesh(bbox(0.14, 0.18, 0.08, 0.01, 1), M.iron); m.position.set(x + 0.1, y + 1.3, f + 0.2); grille.add(m); }
    const gcol = col({ type: 'box', x, z: f + 0.15, hw: 1.0, hd: 0.12, top: y + 2.8, noStand: true, seeThrough: true });
    // (the review, 17.12: the door did not read at play distance) two lanterns on brackets either side of the lintel, a
    // painted board on two posts by the way in, and a path of flat stones from the threshold north toward the well
    const lampM = new THREE.MeshStandardMaterial({ color: '#ffe0a0', emissive: '#ffb050', emissiveIntensity: 1.6, roughness: 0.5 }); lampM.userData.keep315 = true;
    for (const s of [-1, 1]) {
      B.add(bbox(0.08, 0.08, 0.5, 0.01, 1), M.iron, x + s * 1.55, y + 3.0, f + 0.25);
      B.add(cyl(0.001, 0.2, 0.16, 6, 0), M.iron, x + s * 1.55, y + 2.96, f + 0.5);
      const l = new THREE.Mesh(cached('bu161-lantern', () => new THREE.SphereGeometry(0.13, 10, 7)), lampM); l.position.set(x + s * 1.55, y + 2.8, f + 0.5); l.castShadow = false; group.add(l);
      const h = glowSprite('#ffc878', 1.4, 0.75); h.position.set(x + s * 1.55, y + 2.8, f + 0.55); group.add(h);
    }
    B.add(bbox(2.6, 0.32, 0.5, 0.04, 1.8), M.pale, x, y + 2.98, f + 0.16);   // (a pale lintel over the opening, under the lanterns)
    {
      const sx = x - 2.6, sz = f + 3.4, gy = C.H(sx, sz), ry = 0.45;
      const t = canvasTex(512, 160, (g, w, h) => {
        g.fillStyle = '#7a4434'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(250,236,210,0.7)'; g.lineWidth = 6; g.strokeRect(8, 8, w - 16, h - 16);
        g.fillStyle = 'rgba(252,240,216,0.95)'; g.textAlign = 'center'; g.textBaseline = 'middle';
        g.font = 'bold 64px sans-serif'; g.fillText('TEMPLE OF BÙ', w / 2, h / 2 - 14); g.font = 'bold 28px sans-serif'; g.fillText('▼  THE OLD WAY DOWN', w / 2, h / 2 + 44);
      });
      const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
      board.position.set(sx, gy + 1.55, sz); board.rotation.y = ry; board.receiveShadow = true; group.add(board);
      B.add(bbox(2.0, 0.7, 0.06, 0.01, 1), M.darkWood, sx - Math.sin(ry) * 0.04, gy + 1.55, sz - Math.cos(ry) * 0.04, 0, ry, 0);
      for (const s of [-1, 1]) { const px = sx + Math.cos(ry) * s * 0.85, pz = sz - Math.sin(ry) * s * 0.85; B.add(cyl(0.06, 0.07, 1.9, 6, 0), M.darkWood, px - Math.sin(ry) * 0.08, gy + 0.95, pz - Math.cos(ry) * 0.08); col({ type: 'cyl', x: px, z: pz, r: 0.1, top: gy + 1.9, noStand: true, seeThrough: true }); }
    }
    for (let n = 0; n < 12; n++) {
      if (P170 && n < P170_SWEPT) continue;   // (PARK-170: the first ones under Odo's swept flags, park170.js; ?park170=old all twelve)
      const pz = f + 1.85 + n * 0.82, px = x + Math.sin(n * 2.3) * 0.18, gy = C.H(px, pz), sw = 1.25 - (n % 3) * 0.12, ry = Math.sin(n * 1.7) * 0.12;
      // (DESFEET-1712: past the swept flags they lie on the dune's own slope, up to 0.28 m across one: level, one end
      //  stood in the air and the other deep in the sand. Each now laid on the sand under its four edges, tilted with it
      //  and bedded to 2 cm proud of it)
      if (DESFEET1712) {
        const c = Math.cos(ry), s2 = Math.sin(ry), at = (u, v) => C.H(px + u * c + v * s2, pz - u * s2 + v * c);
        const hW = at(-sw / 2, 0), hE = at(sw / 2, 0), hS = at(0, -0.33), hN = at(0, 0.33), g = (hW + hE + hS + hN) / 4;
        const rx = -Math.asin(Math.max(-0.4, Math.min(0.4, (hN - hS) / 0.66))), rz = Math.asin(Math.max(-0.4, Math.min(0.4, (hE - hW) / sw)));
        B.add(bbox(sw, 0.12, 0.66, 0.04, 1), M.stone, px, g - 0.04, pz, rx, ry, rz);
        continue;
      }
      B.add(bbox(sw, 0.12, 0.66, 0.04, 1), M.stone, px, gy + 0.01, pz, 0, ry, 0);
    }
    out.park = W(x, dz); out.parkY = y;
    out.setParkOpen = (b) => { grille.visible = !b; gcol.enabled = !b; out.parkOpen = !!b; };
    out.setParkOpen(false);
    out.parkReads = [{ id: 'bu_parkgate', ...W(x - 2.6, dz + 0.6), r: 1.1 }];
  }

  // ---------------------------------------------------------------- the old landing pad
  {
    const { x, z, r } = PAD, y = PAD_TOP;
    if (!E202) B.add(cyl(r, r + 0.15, 0.5, 40, 2.6), M.concrete, x, y - 0.25, z);          // the pad, a hand's breadth over the sand
    if (!E202) B.add(new THREE.TorusGeometry(r + 0.02, 0.06, 5, 48), M.iron, x, y - 0.02, z, Math.PI / 2, 0, 0);
    // eight landing lights round the edge, dark; their glass cracked
    if (!E202) for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2 + 0.2, lx = x + Math.cos(a) * (r - 0.3), lz = z + Math.sin(a) * (r - 0.3); B.add(cyl(0.12, 0.14, 0.12, 8, 0), M.iron, lx, y + 0.06, lz); B.add(cyl(0.08, 0.08, 0.05, 8, 0), M.pale, lx, y + 0.14, lz); }
    // the beacon: a mast at the pad's north-east edge, its lamp dark (story/bu70.js lights it)
    const [mx, mz] = FAM ? FAM.mast : [x + 3.2, z - 3.0], mTop = y + 3.6;
    B.add(cyl(0.09, 0.13, 3.6, 8, 0), M.iron, mx, y + 1.8, mz);
    B.add(bbox(0.04, 0.34, 1.16, 0.01, 1), M.plank, mx - 0.09, y + 1.6, mz);
    B.add(bbox(0.5, 0.1, 0.5, 0.02, 1), M.iron, mx, mTop + 0.05, mz);
    const lampM = new THREE.MeshStandardMaterial({ color: '#6a5a48', roughness: 0.4, emissive: '#000000' }); lampM.userData.keep315 = true;   // (LAMPS-315: a state shown by its glow, not a lamp: not put out by day)
    const lamp = new THREE.Mesh(cached('bu70-lamp', () => new THREE.SphereGeometry(0.26, 12, 8)), lampM); lamp.position.set(mx, mTop + 0.35, mz); lamp.castShadow = false; group.add(lamp);
    const halo = glowSprite('#ffd890', 2.2, 0.7); halo.position.set(mx, mTop + 0.35, mz); halo.visible = false; group.add(halo);
    col({ type: 'cyl', x: mx, z: mz, r: 0.2, top: mTop, noStand: true, seeThrough: true });
    // the washing line from the mast to a post at the lean-to: the old loudspeaker brackets hold it
    const [px, pz] = FAM ? FAM.post : [x - 3.6, z - 3.2];
    B.add(cyl(0.07, 0.08, 2.7, 6, 0), M.darkWood, px, y + 1.35, pz);
    col({ type: 'cyl', x: px, z: pz, r: 0.1, top: y + 2.7, noStand: true, seeThrough: true });
    const lx0 = px, lz0 = pz, lx1 = mx, lz1 = mz, L = Math.hypot(lx1 - lx0, lz1 - lz0), la = Math.atan2(lx1 - lx0, lz1 - lz0);
    B.add(cyl(0.012, 0.012, L, 4, 0), M.rope, (lx0 + lx1) / 2, y + 2.55, (lz0 + lz1) / 2, Math.PI / 2, la, 0);
    for (let k = 1; k < 6; k++) { const u = k / 6; B.add(bbox(0.55, 0.6, 0.02, 0.01, 1), k % 2 ? M.pale : M.teal, lx0 + (lx1 - lx0) * u, y + 2.22, lz0 + (lz1 - lz0) * u, 0, la - Math.PI / 2, 0); }
    // the lean-to on the pad's west edge, against the old billboard: posts, a canvas roof, a mat, a pot, two jars
    const [bwx, bwz] = FAM ? FAM.leanto : [x - 4.2, z + 1.0];   // (the billboard, facing east onto the pad)
    for (const s of [-1, 1]) B.add(cyl(0.08, 0.09, 3.4, 6, 0), M.darkWood, bwx - 0.3, y + 1.7, bwz + s * 1.6);
    B.add(bbox(0.12, 1.7, 3.4, 0.02, 1), M.plank, bwx - 0.3, y + 2.15, bwz);
    // (AWNING-317: the canvas roof (tipped 0.2 toward the front) is 1.852 m over the front posts at its underside: they ran
    //  4 cm up through it. Each now ends 2 cm into a bolster set to the roof's slope, its top 6 mm under it)
    if (AWNING317) for (const s of [-1, 1]) {
      const yt = 2.05 - 0.9 * Math.sin(0.2) - 0.02 / Math.cos(0.2) - 0.006, bh = 0.06, ph = yt - 0.02;
      B.add(cyl(0.06, 0.06, ph, 6, 0), M.darkWood, bwx + 1.6, y + ph / 2, bwz + s * 1.4);
      B.add(blockGeo(0.18, bh), M.darkWood, bwx + 1.6 - bh * Math.sin(0.2), y + yt - bh * Math.cos(0.2), bwz + s * 1.4, 0, 0, -0.2);
      site('desert', 'family lean-to post', [bwx + 1.6, y + yt, bwz + s * 1.4], group);
    }
    else for (const s of [-1, 1]) B.add(cyl(0.06, 0.06, 1.9, 6, 0), M.darkWood, bwx + 1.6, y + 0.95, bwz + s * 1.4);
    B.add(bbox(2.0, 0.04, 3.2, 0.01, 1), M.roof, bwx + 0.7, y + 2.05, bwz, 0, 0, -0.2);
    B.add(bbox(1.2, 0.03, 1.9, 0.01, 1), M.red, bwx + 0.6, y + 0.02, bwz + 0.2);
    if (DESFEET1712 && E202) col({ type: 'box', x: bwx + 0.6, z: bwz + 0.2, hw: 0.6, hd: 0.95, top: y + 0.035, bottom: y - 0.1, tread: true });
    B.add(cyl(0.22, 0.18, 0.3, 10, 0), M.iron, bwx + 0.4, y + 0.15, bwz - 1.1);
    for (const [jx, jz] of [[bwx + 0.2, bwz + 1.3], [bwx + 0.55, bwz + 1.45]]) B.add(lathe([[0.01, 0], [0.16, 0.02], [0.2, 0.22], [0.15, 0.42], [0.08, 0.46], [0.1, 0.5]], 10, 0), M.jar, jx, y, jz);
    col({ type: 'box', x: bwx - 0.3, z: bwz, hw: 0.12, hd: 1.75, top: y + 3.0, noStand: true });
    // (WEDGE-613: on the mesa the board's back stands 0.25 m from the corner of the base's door surround: a slot
    //  narrower than him that held him at its mouth (3381.4, -76.5). The board's collider is carried back to the
    //  surround there; nothing drawn. ?wedge613=old)
    if (WEDGE613 && FAM) col({ type: 'box', x: bwx - 0.67, z: bwz - 0.52, hw: 0.25, hd: 1.23, top: y + 3.0, noStand: true, seeThrough: true });
    for (const s of [-1, 1]) col({ type: 'cyl', x: bwx + 1.6, z: bwz + s * 1.4, r: 0.1, top: y + 1.9, noStand: true, seeThrough: true });
    // drying mats on the painted star, dates spread on them (one merged batch of small spheres)
    const dates = new THREE.SphereGeometry(0.045, 5, 4);
    const mats = [[x + 0.6, z - 0.3, 0.3], [x + 1.8, z + 1.5, -0.4], [x - 0.6, z + 2.1, 0.1]];
    for (const [mx2, mz2, a] of mats) {
      B.add(bbox(1.1, 0.03, 1.6, 0.01, 1), M.plank, mx2, y + 0.016, mz2, 0, a, 0);
      if (DESFEET1712 && E202) col({ type: 'box', x: mx2, z: mz2, hw: 0.55, hd: 0.8, rot: a, top: y + 0.031, bottom: y - 0.1, tread: true });   // (DESFEET-1712: the mat's top, 3 cm over the concrete)
      for (let k = 0; k < 26; k++) { const u = ((k * 37) % 13) / 13 - 0.5, v = ((k * 53) % 17) / 17 - 0.5, c = Math.cos(a), s = Math.sin(a); B.add(dates, M.dark, mx2 + u * 0.9 * c + v * 1.4 * s, y + 0.06, mz2 - u * 0.9 * s + v * 1.4 * c); }
    }
    // the old crowd rails along the south edge, a sun hat and a blanket over them
    if (!E202) for (let k = 0; k < 4; k++) { const a = Math.PI * 0.25 + k * 0.32, rx = x + Math.cos(a) * (r + 0.9), rz = z + Math.sin(a) * (r + 0.9); B.add(bbox(1.3, 0.06, 0.06, 0.01, 1), M.iron, rx, y + 0.95, rz, 0, -a + Math.PI / 2, 0); B.add(cyl(0.035, 0.035, 1.0, 5, 0), M.iron, rx, y + 0.45, rz); col({ type: 'box', x: rx, z: rz, hw: 0.65, hd: 0.08, rot: -(a + Math.PI / 2), top: y + 1.0, noStand: true, seeThrough: true }); }
    // the paint and the billboard and the NO LANDING board (one mesh)
    paintMesh(group, [
      ...(E202 ? [] : [quad(r * 2.05, r * 2.05, [256, 0, 512, 256], M4(x, y + 0.012, z, 0, -Math.PI / 2)),
        quad(3.2, 1.6, [0, 256, 512, 512], M4(bwx - 0.23, y + 2.3, bwz, Math.PI / 2))]),
      quad(1.1, 0.28, rowUV(3), M4(mx - 0.12, y + 1.6, mz, -Math.PI / 2)),
    ], 'bu70 pad paint');
    // the pad and the billboard hold him up as drawn; the pad's top is the ground there (ESMERBASE-202: the square slab's)
    if (!E202) col({ type: 'cyl', x, z, r: r + 0.1, top: y });
    out.pad = W(x, z); out.padY = y;
    out.beacon = { ...W(mx, mz), y0: y + 0.9, y1: mTop + 0.35 };   // (the ball lights it striking the mast anywhere above head height: story/bu70.js)
    out.setBeacon = (on) => { lampM.emissive.set(on ? '#ffc860' : '#000000'); lampM.emissiveIntensity = on ? 2.2 : 0; lampM.color.set(on ? '#fff0c8' : '#6a5a48'); halo.visible = !!on; out.beaconOn = !!on; };
    out.reads.push(...(E202 ? [] : [{ id: 'bu_billboard', ...W(bwx + 1.0, bwz - 1.8), r: 0.9 }]), { id: 'bu_nolanding', ...W(mx - 1.0, mz), r: 0.9 }, ...(out.parkReads || []));
    // spots: the mother by the mats, the boy by the beacon
    out.spots = { dunya: { ...W(x + 0.6, z - 1.6), a: 0.1 }, tobi: { ...W(mx - 1.6, mz + 1.9), a: -2.4 } };
  }
  return out;
}

// ------------------------------------------------------------------ the hall inside (its own room, far away)
export const BUHALL_AT = { x: 12900, z: 0 };
export function buildBuHall(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'buhall', BUHALL_AT.x, BUHALL_AT.z);
  const R = B.room, k = B.k;
  const W = 16, D = 11, H = 6, BZ = -D / 2, LX = -W / 2;
  R.view = 17.5; R.follow = 0.3; R.music = 'cave'; R.cave = true;
  const slate = MAT.stone('slate', 2), rough = MAT.rubble('slate'), dark = MAT.flat('#0a0a10');
  B.shell({ floor: MAT.stone('grey', 3), slab: rough, body: slate, low: rough, rail: MAT.stone('sand', 1), cap: MAT.iron(), H, t: 0.6, dado: 1.2, rimH: 0.55, rimMat: rough, W, D,
    back: [{ at: -5, w: 2.0, h: 3.0, y0: 0, kind: 'door', view: dark }] });
  // the way in: steps down from the front
  for (let i = 0; i < 3; i++) k.add(rbox(2.0, 0.2, 0.5, 0.03), MAT.stone('sand', 1), -5, 0.1 + i * 0.1, BZ - 0.5 - i * 0.35);
  R.exits.push({ ...B.world(-5, BZ + 0.6), r: 0.9, to: 'bu70-out' });
  R.spawn = { ...B.world(-5, BZ + 2.2), a: 0 };
  // the temple's friezes along both far walls, over the racks
  const fz = MAT.map(friezeTex(), 0.9);
  for (let i = 0; i < 3; i++) k.add(plane(4.2, 1.05), fz, -0.6 + i * 4.6, 4.4, BZ + 0.04);
  for (let i = 0; i < 2; i++) k.add(plane(4.2, 1.05), fz, LX + 0.04, 4.4, -2.4 + i * 4.6, Math.PI / 2);
  // ---- twelve years on: the Project's core store. Racks of core boxes along the west wall, a sorting table, a chalk board
  const wood = MAT.wood('dark'), iron = MAT.iron(), core = MAT.stone('grey', 1), crate = MAT.planks('honey');
  const rack = (cz) => {
    for (const s of [-1, 1]) for (const t of [-1, 1]) k.add(rbox(0.07, 2.3, 0.07, 0.01), iron, LX + 0.5 + t * 0.3, 1.15, cz + s * 1.45);
    for (let sh = 0; sh < 4; sh++) {
      const y = 0.25 + sh * 0.6;
      k.add(rbox(0.7, 0.05, 3.0, 0.01), wood, LX + 0.5, y, cz);
      for (let b = 0; b < 3; b++) {
        if ((sh * 3 + b + Math.round(cz)) % 5 === 4) continue;   // (a gap here and there: boxes out on the table)
        const bz = cz - 1.0 + b * 1.0;
        k.add(rbox(0.6, 0.14, 0.9, 0.01), crate, LX + 0.5, y + 0.1, bz);
        for (let c = 0; c < 3; c++) k.add(pcyl(0.045, 0.045, 0.82, 7), core, LX + 0.32 + c * 0.18, y + 0.19, bz, 0, { rx: Math.PI / 2 });
      }
    }
    B.col(LX + 0.5, cz, 0.38, 1.52, 2.3, { noStand: true });
  };
  rack(-2.0); rack(1.6);
  // the sorting table: a core laid out in its tray, a lamp, a notebook
  {
    const tx = 2.0, tz = 0.2;
    k.add(rbox(2.6, 0.08, 1.0, 0.02), wood, tx, 0.88, tz);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) k.add(rbox(0.07, 0.86, 0.07, 0.01), wood, tx + sx * 1.2, 0.43, tz + sz * 0.42);
    k.add(rbox(2.0, 0.08, 0.26, 0.01), crate, tx, 0.96, tz);
    for (let c = 0; c < 4; c++) k.add(pcyl(0.05, 0.05, 0.45, 8), c === 3 ? MAT.flat('#a8d8e8', 0.4, { emissive: '#3a8aa8', emissiveIntensity: 0.4 }) : core, tx - 0.75 + c * 0.5, 1.02, tz, 0, { rz: Math.PI / 2 });
    k.add(rbox(0.3, 0.02, 0.22, 0.01), MAT.paper('#f2ead2', '#4a4a5a', 'lines'), tx + 0.9, 0.93, tz + 0.25);
    k.add(pcyl(0.02, 0.02, 0.45, 6), iron, tx - 1.05, 1.15, tz - 0.3);
    k.add(sphere(0.09, 10, 8), MAT.glow('#fff2c8', '#ffd890', 1.6), tx - 1.05, 1.4, tz - 0.3);
    B.col(tx, tz, 1.32, 0.52, 0.92, { noStand: true });
    R.table = B.world(tx, tz);
  }
  // the chalk board on the back wall: the bore's metres and the boxes (drawn: no words that matter)
  const chalk = MAT.map(canvasTex(512, 256, (x, w, h) => {
    x.fillStyle = '#2a3430'; x.fillRect(0, 0, w, h); x.strokeStyle = '#8a6a4a'; x.lineWidth = 12; x.strokeRect(0, 0, w, h);
    x.fillStyle = 'rgba(240,240,230,0.85)'; x.font = 'bold 34px sans-serif'; x.fillText('CORE STORE', 24, 50);
    x.font = '22px sans-serif'; for (let i = 0; i < 6; i++) x.fillText(`BOX ${12 + i * 3}   ${40 + i * 15} m   ${['✓', '✓', '✓', '–', '✓', '?'][i]}`, 30, 90 + i * 26);
    x.strokeStyle = 'rgba(240,240,230,0.6)'; x.lineWidth = 3; x.beginPath(); x.moveTo(330, 80); for (let i = 0; i < 8; i++) x.lineTo(330 + i * 20, 80 + i * 18 + (i % 2) * 10); x.stroke();
  }), 0.95);
  k.add(plane(2.4, 1.2), chalk, 4.2, 2.2, BZ + 0.05);
  // ---- the tour era: the ticket window by the door (Odo's seat), brass posts and the faded red rope down the aisle, the
  // painted tour map on the back wall (its route ends at the stair, as it always did)
  {
    const cx = -1.6, cz = BZ + 1.4;
    k.add(rbox(2.0, 1.05, 0.5, 0.03), MAT.wood('honey'), cx, 0.52, cz);
    k.add(rbox(2.2, 0.06, 0.62, 0.02), wood, cx, 1.07, cz);
    for (const s of [-1, 1]) k.add(rbox(0.08, 1.4, 0.08, 0.01), wood, cx + s * 1.0, 1.75, cz);
    k.add(rbox(2.3, 0.08, 0.7, 0.02), wood, cx, 2.48, cz - 0.08);
    const tick = paintRoomBoard(2);
    k.add(plane(1.2, 0.3), tick, cx, 2.25, cz + 0.05);
    B.col(cx, cz, 1.05, 0.28, 1.1, { noStand: true });
    R.npcSpots = { odo: { ...B.world(cx, BZ + 0.75), a: 0 }, vera: { ...B.world(2.0, -0.85), a: 0 } };
    const brass = MAT.brass(), ropeM = MAT.flat('#a83a32', 0.9);
    const posts = [[-3.6, -2.2], [-1.4, -1.3], [0.8, 1.6], [2.8, 2.6]];
    for (const [px, pz] of posts) { k.add(pcyl(0.04, 0.05, 0.95, 8), brass, px, 0.48, pz); k.add(sphere(0.06, 8, 6), brass, px, 0.98, pz); k.add(pcyl(0.16, 0.18, 0.04, 10), brass, px, 0.02, pz); B.ccol(px, pz, 0.12, 0.98, { noStand: true }); }
    for (let i = 0; i < posts.length - 1; i++) {
      if (i === 1) continue;   // (one span down, its rope coiled at the post: the aisle is open there)
      const [a0, b0] = posts[i], [a1, b1] = posts[i + 1], L = Math.hypot(a1 - a0, b1 - b0);
      k.add(pcyl(0.018, 0.018, L, 5), ropeM, (a0 + a1) / 2, 0.82, (b0 + b1) / 2, Math.atan2(a1 - a0, b1 - b0), { rx: Math.PI / 2 });
      B.col((a0 + a1) / 2, (b0 + b1) / 2, L / 2, 0.05, 0.85, { rot: -Math.atan2(b1 - b0, a1 - a0), noStand: true, seeThrough: true });
    }
    k.add(cached('bu70-coil', () => new THREE.TorusGeometry(0.14, 0.03, 5, 14)), ropeM, -1.2, 0.04, -1.0, 0, { rx: Math.PI / 2 });
    const map = MAT.map(canvasTex(512, 320, (x, w, h) => {
      x.fillStyle = '#d8c8a8'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 500; i++) { x.fillStyle = `rgba(120,90,60,${(i % 6) * 0.02})`; x.fillRect((i * 97) % w, (i * 61) % h, 6, 3); }
      x.strokeStyle = '#6a4a3a'; x.lineWidth = 8; x.strokeRect(60, 60, 260, 180); x.strokeRect(320, 120, 120, 120);
      x.fillStyle = '#6a4a3a'; x.font = 'bold 30px serif'; x.fillText('TEMPLE OF BÙ', 120, 40);
      x.setLineDash([12, 10]); x.strokeStyle = '#b8402a'; x.lineWidth = 6; x.beginPath(); x.moveTo(90, 220); x.lineTo(180, 150); x.lineTo(280, 200); x.lineTo(380, 180); x.stroke(); x.setLineDash([]);
      x.fillStyle = '#b8402a'; x.beginPath(); x.arc(380, 180, 12, 0, 7); x.fill();
      x.fillStyle = '#6a4a3a'; x.font = 'bold 40px serif'; x.fillText('?', 400, 300);
      x.fillStyle = 'rgba(240,230,200,0.5)'; for (let i = 0; i < 40; i++) x.fillRect((i * 131) % w, (i * 37) % h, 30, 8);
    }), 0.95);
    k.add(plane(2.6, 1.6), map, 0.9, 2.3, BZ + 0.05);
  }
  // urns, as in the halls below
  const urnM = MAT.flat('#d8d0c4', 0.6);
  for (const [x, z] of [[6.9, BZ + 0.8], [7.2, BZ + 1.7], [-3.4, 4.6]]) { k.add(lathe2(), urnM, x, 0, z); B.ccol(x, z, 0.36, 1.5, { noStand: true }); }
  B.giver('bu70_urns', 7.0, BZ + 1.25, ['money', 'life'], 2, { r: 1.0 });
  // ---- the stair at the far end. It ended in rock; the Project's planks and rubble on it. Once chapter 4 is behind us it
  // is cleared from below and leads down into the lower temple (story/bu70.js setDown)
  const SX = 5.6, SZ = 3.2;
  k.add(rbox(1.9, 0.04, 2.6, 0.01), dark, SX, 0.01, SZ);
  for (let i = 0; i < 5; i++) k.add(rbox(1.5, 0.05, 0.3, 0.02), MAT.stone('sand', 1), SX, 0.07 - i * 0.008, SZ - 0.9 + i * 0.42);   // (pale treads going down into the dark)
  for (const s of [-1, 1]) k.add(rbox(0.25, 0.5, 2.7, 0.04), rough, SX + s * 1.05, 0.25, SZ);
  k.add(rbox(2.3, 0.3, 0.25, 0.04), rough, SX, 0.15, SZ + 1.35);
  for (const s of [-1, 1]) B.col(SX + s * 1.05, SZ, 0.13, 1.35, 0.5, { noStand: true });
  const plug = new THREE.Group(); B.group.add(plug); plug.position.set(SX, 0, SZ);
  {
    const P = { add: (geo, mat, x, y, z, ry = 0, rz = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(0, ry, rz); m.castShadow = true; m.receiveShadow = true; plug.add(m); } };
    for (let i = 0; i < 4; i++) P.add(rbox(2.0, 0.06, 0.3, 0.01), MAT.planks('honey'), 0, 0.14, -0.9 + i * 0.6, 0.08 * (i - 1.5));
    for (let i = 0; i < 6; i++) P.add(rbox(0.45 + (i % 3) * 0.12, 0.3 + (i % 2) * 0.15, 0.5, 0.08), rough, -0.5 + (i % 3) * 0.5, 0.35, -0.5 + Math.floor(i / 3) * 0.8, i * 0.7);
  }
  const plugCol = B.col(SX, SZ, 0.95, 1.3, 0.6, { noStand: true });
  const downExit = { ...B.world(SX, SZ + 0.3), r: 0.7, room: 'butemple' };
  R.down = {
    open: false, ...B.world(SX, SZ - 1.8),
    setOpen(b) {
      this.open = !!b; plug.visible = !b; plugCol.enabled = !b;
      const i = R.exits.indexOf(downExit);
      if (b && i < 0) R.exits.push(downExit); else if (!b && i >= 0) R.exits.splice(i, 1);
    },
  };
  R.entries = { butemple: { ...B.world(SX - 1.9, SZ - 1.6), a: -Math.PI / 2 } };
  R.down.setOpen(false);
  // reads (story/bu70.js): the tour map, the chalk board, the stair
  R.reads = [{ id: 'bu_map', ...B.world(0.9, BZ + 1.1), r: 1.1 }, { id: 'bu_chalk', ...B.world(4.2, BZ + 1.1), r: 1.1 }, { id: 'bu_stair', ...B.world(SX - 1.6, SZ - 0.4), r: 1.0 }, { id: 'bu_table', ...B.world(2.0, 1.15), r: 0.8 }];
  // light: cool from the stair's end, warm from the lamps
  B.light('#9fc8ff', 5, 11, -4, 4.2, 0); B.light('#ffd8a8', 6, 11, 3, 3.8, 1); B.light('#ffc890', 3, 7, -1.6, 2.6, BZ + 1.6);
  const lampS = glowSprite('#ffd890', 0.9, 0.5); lampS.position.set(B.cx + 2.0 - 1.05, 1.4, B.cz + 0.2 - 0.3); B.group.add(lampS);
  return { buhall: B.finish() };
}
export function lathe2() {
  return cached('bu70-urn', () => new THREE.LatheGeometry([[0.001, 0], [0.18, 0.02], [0.32, 0.35], [0.36, 0.7], [0.28, 1.05], [0.12, 1.25], [0.1, 1.42], [0.16, 1.5], [0.001, 1.5]].map(([a, b]) => new THREE.Vector2(a, b)), 14));
}
// a room board from the shared texture's rows (its own material: rooms are separate scenes)
export function paintRoomBoard(row) {
  const t = boardsTex().clone(); t.needsUpdate = true;
  t.repeat.set(0.5, 1 / 8); t.offset.set(0, 1 - (row + 1) / 8);
  return MAT.map(t, 0.9);
}
