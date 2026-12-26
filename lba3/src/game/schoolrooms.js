// DESERT-POLISH-1 (the owner's first sample, docs/world-polish.md "Desert Island"): the School of Magic gets two more
// spaces around its study hall (wizards.js buildSchoolRoom, room id 'school', kept: Rector Hougo, the pearl, Ker'aooc):
//   schoolfoyer     the stone entrance hall behind the face's chin door: the graduates' board on its back wall (read),
//                   benches, the pupils' hat pegs; its back door into the study hall, its side door into the practice
//                   room, its front door out to the valley
//   schoolpractice  the practice room: a worn line on the floor, three clay targets on stone posts at the back (the
//                   ball breaks them: the room's ballTargets), a lever by the door that sets them up again, chalk tallies
// With ?desertpolish1=old the outer door leads straight into the study hall again (wizards.js); the two rooms are still
// registered (regions.js), so a save made inside one loads.
// Our own geometry and words, from the project's props and textures; nothing of LBA2's graphics.
import * as THREE from 'three';
import { RoomBuilder } from './interiors.js';
import { MAT, rbox, plane, cyl, sphere, lathe, canvasTex, bench, jar, candle, rug, M, TEX } from './props.js';
import { SCHOOL_FOYER_AT, SCHOOL_PRACTICE_AT } from './desertpolish1.js';
import { PLACES164 } from './places164.js';   // (PLACES-164 §8: the draught, the shutter, Tiko's practice sheet)
import { ROOMS161 } from './rooms161.js';
import { buildFoyer161 } from './rooms161e.js';   // (ROOMS-161e: the entrance hall at LBA2's size)
import { buildSchoolPractice161 } from './rooms161d.js';   // (ROOMS-161d: the practice room at LBA2's size)

const stoneM = () => M('dp1_stone', () => { const t = TEX.stone('grey'); const m = new THREE.MeshStandardMaterial({ map: t, color: '#dcdad6', roughness: 0.9, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: 0.2 }); m.userData.tile = 2; return m; });
const pillarG = () => lathe([[0.001, 0], [0.3, 0], [0.28, 0.15], [0.22, 0.26], [0.22, 3.6], [0.29, 3.75], [0.3, 3.9], [0.001, 3.9]], 12);
const doorView = () => MAT.flat('#1a1816', 0.95);

// the graduates' board: names in columns, the oldest faded; near the bottom TWINSEN with a small chalk star
const boardTex = () => canvasTex(512, 320, (x, W, H) => {
  x.fillStyle = '#3a2a1c'; x.fillRect(0, 0, W, H);
  x.strokeStyle = '#c8a050'; x.lineWidth = 8; x.strokeRect(10, 10, W - 20, H - 20);
  x.fillStyle = '#e8d8a8'; x.font = 'bold 26px serif'; x.textAlign = 'center'; x.fillText('GRADUATES', W / 2, 52);
  x.font = '15px serif'; x.fillText('SCHOOL OF MAGIC', W / 2, 74);
  const names = ['ALDEROS', 'MIRREN', 'OSKO', 'VELLA', 'JORUND', 'PIM', 'SAIRA', 'TOBEN', 'KESSALY', 'ORLO', 'BRAMEL', 'IDRA', 'TWINSEN', 'NUALA', 'FENN'];
  x.font = '17px serif'; x.textAlign = 'left';
  names.forEach((n, i) => { const col = Math.floor(i / 5), row = i % 5; x.globalAlpha = 0.45 + 0.04 * i; x.fillText(n, 46 + col * 150, 112 + row * 38); });
  x.globalAlpha = 1;
  // the chalk star by TWINSEN (col 2, row 2)
  x.strokeStyle = '#f4f4f0'; x.lineWidth = 2; x.beginPath();
  for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; x.lineTo(46 + 300 + 118 + Math.cos(a) * 9, 112 + 2 * 38 - 6 + Math.sin(a) * 9); }
  x.stroke();
});
// chalk tallies on the practice room's wall
const tallyTex = () => canvasTex(256, 128, (x, W, H) => {
  x.clearRect(0, 0, W, H); x.strokeStyle = 'rgba(244,244,236,0.85)'; x.lineWidth = 3;
  for (let g = 0; g < 6; g++) { const bx = 14 + g * 40, by = 20 + (g % 2) * 46; for (let i = 0; i < 4; i++) { x.beginPath(); x.moveTo(bx + i * 7, by); x.lineTo(bx + i * 7, by + 30); x.stroke(); } x.beginPath(); x.moveTo(bx - 4, by + 26); x.lineTo(bx + 26, by + 4); x.stroke(); }
});
// the star inlaid in the foyer's floor
const starTex = () => canvasTex(256, 256, (x, W) => {
  x.clearRect(0, 0, W, W); x.strokeStyle = 'rgba(200,160,80,0.9)'; x.lineWidth = 7;
  x.beginPath(); x.arc(W / 2, W / 2, 112, 0, 7); x.stroke();
  x.beginPath(); for (let i = 0; i <= 5; i++) { const a = -Math.PI / 2 + i * Math.PI * 4 / 5; x.lineTo(W / 2 + Math.cos(a) * 112, W / 2 + Math.sin(a) * 112); } x.stroke();
});

// ------------------------------------------------------------------ the entrance hall
export function buildSchoolFoyer(scene, physics) {
  // (ROOMS-161e: LBA2's scene 28 at its size, rooms161e.js, in this room's kit; ?rooms161=old: the hall below)
  if (ROOMS161) return buildFoyer161(scene, physics, { at: SCHOOL_FOYER_AT, stone: stoneM(), boardTex, starTex });
  const B = new RoomBuilder(scene, physics, 'schoolfoyer', SCHOOL_FOYER_AT.x, SCHOOL_FOYER_AT.z);
  const R = B.room, k = B.k;
  const W = 11, D = 8, H = 6.5, stone = stoneM(), cap = MAT.stone('grey', 1.2), iron = MAT.iron(), rough = MAT.rubble('grey');
  const flags = MAT.tiles('#8e8c88', '#827f7a', '#3a3a3c', false, 3);
  R.view = 10; R.follow = 0.7; R.music = 'school';
  const HALL = { x: 2.4, w: 1.7, h: 3.0 }, PRAC = { z: -0.6, w: 1.5, h: 2.7 }, OUT = { x: 0, w: 2.2 };
  B.shell({ floor: flags, slab: rough, body: stone, low: stone, rail: iron, cap, H, t: 0.6, dado: 0.8, rimH: 0.5, rimMat: rough, W, D,
    rimGaps: [{ x: OUT.x, w: OUT.w }],
    back: [{ kind: 'door', at: HALL.x, w: HALL.w, h: HALL.h, y0: 0, frame: cap, view: doorView(), sill: cap },
      { kind: 'window', at: -3.6, w: 1.1, h: 2.2, y0: 3.4, frame: cap, sill: cap, mullion: iron, lining: stone, glass: MAT.glow('#9fe8e0', '#3fb8a8', 0.8) }],
    left: [{ kind: 'door', at: PRAC.z, w: PRAC.w, h: PRAC.h, y0: 0, frame: cap, view: doorView(), sill: cap }] });
  // the outer door's stone frame in the front rim
  for (const sx of [-1, 1]) { k.add(rbox(0.5, 3.4, 0.7, 0.03), cap, OUT.x + sx * (OUT.w / 2 + 0.25), 1.7, D / 2 + 0.3); B.col(OUT.x + sx * (OUT.w / 2 + 0.25), D / 2 + 0.3, 0.26, 0.36, 3.4); }
  k.add(rbox(OUT.w + 1.0, 0.45, 0.7, 0.03), cap, OUT.x, 3.6, D / 2 + 0.3);
  // the graduates' board on the back wall, left of the hall's door, a candle shelf under it
  const board = { x: -2.0, y: 2.1, w: 2.8, h: 1.75 };
  k.add(rbox(board.w + 0.2, board.h + 0.2, 0.1, 0.02), MAT.wood('dark'), board.x, board.y, -D / 2 + 0.06);
  k.add(plane(board.w, board.h), MAT.map(boardTex(), 0.85), board.x, board.y, -D / 2 + 0.12);
  k.add(rbox(board.w, 0.06, 0.26, 0.01), cap, board.x, 1.0, -D / 2 + 0.14);
  for (const dx of [-1.0, 0, 1.0]) candle(k, board.x + dx, 1.03, -D / 2 + 0.16);
  // the star in the floor before it; a runner from the front door to the hall's door
  k.add(plane(2.4, 2.4), MAT.map(starTex(), 0.8, { transparent: true }), -1.8, 0.015, -1.2, 0, { rx: -Math.PI / 2 });
  k.at(1.2, 0, 0.6, 0, () => rug(k, 1.4, 5.6, ['#7a2a2a', '#c8a050', '#2a5a6a', '#e8d8b0', '#3a1a14'], 3));
  // four pillars, the two benches along the right side, the hat pegs on the left wall by the practice door
  const pil = pillarG();
  for (const [px, pz] of [[-4.6, -3.1], [4.6, -3.1], [-4.6, 2.9], [4.6, 2.9]]) { k.add(pil, cap, px, 0, pz); B.ccol(px, pz, 0.3, 3.9); }
  for (const pz of [-1.6, 1.2]) B.put(4.7, pz, -Math.PI / 2, (kk) => bench(kk, { w: 1.6, pal: 'dark' }));
  k.add(rbox(0.08, 0.1, 2.2, 0.02), MAT.wood('dark'), -W / 2 + 0.06, 1.75, 2.0);
  for (let i = 0; i < 4; i++) { k.add(cyl(0.02, 0.02, 0.16, 6), iron, -W / 2 + 0.14, 1.75, 1.15 + i * 0.55, 0, { rz: Math.PI / 2 }); k.add(new THREE.ConeGeometry(0.17, 0.48, 8), MAT.flat(i % 2 ? '#7a3a8a' : '#3a4a9a', 0.8), -W / 2 + 0.24, 1.9, 1.15 + i * 0.55, 0, { rz: -0.2 }); }
  // a stone basin by the front door (the pupils wash the sand off before class)
  k.add(lathe([[0.001, 0], [0.32, 0], [0.24, 0.5], [0.42, 0.8], [0.46, 0.9], [0.36, 0.92], [0.001, 0.78]], 12), cap, -3.6, 0, 2.8);
  k.add(new THREE.CircleGeometry(0.34, 16), MAT.flat('#4a9ab0', 0.2), -3.6, 0.86, 2.8, 0, { rx: -Math.PI / 2 });
  B.ccol(-3.6, 2.8, 0.46, 0.92, { noStand: true });
  // lamps
  for (const lx of [-2.6, 2.6]) { k.add(sphere(0.22, 12, 10), MAT.glow('#ffe8c0', '#ffb860', 1.4), lx, 4.6, 0.2); k.add(cyl(0.015, 0.015, 1.9, 4), iron, lx, 5.55, 0.2); }
  B.light('#ffe0b0', 5, 14, 0, 4.4, 0.4); B.light('#9ff0f0', 2, 10, -2.0, 2.6, -2.6);
  // ways through
  R.exits.push({ x: B.cx + OUT.x, z: B.cz + D / 2 - 0.3, r: 0.9, to: 'school-out' });
  R.exits.push({ x: B.cx + HALL.x, z: B.cz - D / 2 + 0.3, r: 0.8, room: 'school' });
  R.exits.push({ x: B.cx - W / 2 + 0.3, z: B.cz + PRAC.z, r: 0.8, room: 'schoolpractice' });
  R.spawn = { x: B.cx + OUT.x, z: B.cz + D / 2 - 1.5, a: Math.PI };
  R.entries = { school: { x: B.cx + HALL.x, z: B.cz - D / 2 + 1.5, a: 0 }, schoolpractice: { x: B.cx - W / 2 + 1.5, z: B.cz + PRAC.z, a: Math.PI / 2 } };
  R.dp1Board = { x: B.cx + board.x, z: B.cz - D / 2 + 1.1, r: 1.3 };
  return B.finish();
}

// ------------------------------------------------------------------ the practice room
export function buildSchoolPractice(scene, physics) {
  // (ROOMS-161d: LBA2's scene 33 at its size, rooms161d.js, with this room's stone and tallies; ?rooms161=old: below)
  if (ROOMS161) return buildSchoolPractice161(scene, physics, { at: SCHOOL_PRACTICE_AT, stone: stoneM(), tallyTex, draught: PLACES164 ? buildDraught : null });
  const B = new RoomBuilder(scene, physics, 'schoolpractice', SCHOOL_PRACTICE_AT.x, SCHOOL_PRACTICE_AT.z);
  const R = B.room, k = B.k;
  const W = 10, D = 9, H = 6, stone = stoneM(), cap = MAT.stone('grey', 1.2), iron = MAT.iron(), rough = MAT.rubble('grey');
  const floorM = MAT.tiles('#9a958c', '#8a857c', '#3a3a3c', false, 2);
  R.view = 10; R.follow = 0.7; R.music = 'school';
  const OUT = { x: 3.0, w: 1.8 };
  B.shell({ floor: floorM, slab: rough, body: stone, low: stone, rail: iron, cap, H, t: 0.6, dado: 0.8, rimH: 0.5, rimMat: rough, W, D,
    rimGaps: [{ x: OUT.x, w: OUT.w }],
    back: [-2.8, 2.8].map((at) => ({ kind: 'window', at, w: 1.0, h: 2.0, y0: 3.4, frame: cap, sill: cap, mullion: iron, lining: stone, glass: MAT.glow('#9fe8e0', '#3fb8a8', 0.8) })) });
  for (const sx of [-1, 1]) { k.add(rbox(0.45, 3.2, 0.7, 0.03), cap, OUT.x + sx * (OUT.w / 2 + 0.22), 1.6, D / 2 + 0.3); B.col(OUT.x + sx * (OUT.w / 2 + 0.22), D / 2 + 0.3, 0.24, 0.36, 3.2); }
  k.add(rbox(OUT.w + 0.9, 0.4, 0.7, 0.03), cap, OUT.x, 3.4, D / 2 + 0.3);
  // the worn line on the floor, where the pupils stand to throw
  const LINE_Z = 1.6;
  k.add(plane(W - 2.4, 0.14), MAT.flat('#e8e0c8', 0.9), -0.6, 0.012, LINE_Z, 0, { rx: -Math.PI / 2 });
  k.add(plane(1.6, 0.5), MAT.flat('#7a746a', 0.95, { transparent: true, opacity: 0.35 }), -0.6, 0.011, LINE_Z + 0.35, 0, { rx: -Math.PI / 2 });
  // three stone posts at the back, a clay target on each; shards on the floor once it is broken
  const vaseG = lathe([[0.001, 0], [0.12, 0], [0.16, 0.08], [0.22, 0.24], [0.18, 0.4], [0.1, 0.48], [0.13, 0.54], [0.001, 0.54]], 14);
  const clay = MAT.flat('#c8703a', 0.8), clay2 = MAT.flat('#d89a50', 0.8);
  const targets = [];
  [-3.2, -0.6, 2.0].forEach((tx, i) => {
    const tz = -D / 2 + 1.3, top = 1.05;
    k.add(rbox(0.6, top, 0.6, 0.04), cap, tx, top / 2, tz); B.col(tx, tz, 0.32, 0.32, top, { noStand: true });
    const v = B.mesh(vaseG, i === 1 ? clay2 : clay, tx, top, tz);
    const shards = new THREE.Group();
    for (let s = 0; s < 5; s++) { const sh = new THREE.Mesh(new THREE.TetrahedronGeometry(0.07 + (s % 3) * 0.02), i === 1 ? clay2 : clay); sh.position.set(tx + Math.cos(s * 1.9) * 0.45, 0.04, tz + 0.5 + Math.sin(s * 1.9) * 0.3); sh.rotation.set(s, s * 2, 0); shards.add(sh); }
    shards.visible = false; B.group.add(shards);
    const T = { x: B.cx + tx, y: top + 0.3, z: B.cz + tz, r: 0.6, done: false, material: 'stone', result: 'break',
      onHit() { if (T.done) return; T.done = true; v.visible = false; shards.visible = true; R.practice.onBreak?.(i); },
      reset() { T.done = false; v.visible = true; shards.visible = false; } };
    targets.push(T); R.ballTargets.push(T);
  });
  // the lever by the door that stands the targets up again (a rope over a pulley to a rack of spares: the story's)
  const lever = { x: 4.4, z: 2.2 };
  k.add(rbox(0.36, 1.0, 0.24, 0.03), cap, lever.x, 0.5, lever.z); B.col(lever.x, lever.z, 0.2, 0.14, 1.0, { noStand: true });
  const arm = new THREE.Group(); arm.position.set(lever.x, 0.95, lever.z);
  const rod = new THREE.Mesh(new THREE.CylinderGeometry(0.03, 0.03, 0.7, 6), iron); rod.position.y = 0.33; arm.add(rod);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), MAT.flat('#a01818', 0.6)); knob.position.y = 0.7; arm.add(knob);
  arm.rotation.x = -0.5; B.group.add(arm);
  // chalk tallies on the left wall, a rack of spare targets, a bench for those waiting their turn
  k.add(plane(2.4, 1.2), MAT.map(tallyTex(), 0.9, { transparent: true }), -W / 2 + 0.03, 2.0, -0.6, Math.PI / 2);
  k.add(rbox(0.5, 1.4, 1.6, 0.03), MAT.wood('dark'), -W / 2 + 0.3, 0.7, 2.4); B.col(-W / 2 + 0.3, 2.4, 0.28, 0.82, 1.4, { noStand: true });
  for (let i = 0; i < 3; i++) for (const y of [0.5, 1.05]) k.add(vaseG, i % 2 ? clay2 : clay, -W / 2 + 0.3, y, 1.85 + i * 0.55, 0, { sx: 0.7, sy: 0.7, sz: 0.7 });
  B.put(-1.2, 3.4, 0, (kk) => bench(kk, { w: 1.8, pal: 'dark' }));
  k.add(sphere(0.22, 12, 10), MAT.glow('#ffe8c0', '#ffb860', 1.4), 0, 4.4, 0); k.add(cyl(0.015, 0.015, 1.5, 4), iron, 0, 5.2, 0);
  B.light('#ffe0b0', 5, 14, 0, 4.2, 0.2);
  R.exits.push({ x: B.cx + OUT.x, z: B.cz + D / 2 - 0.3, r: 0.9, room: 'schoolfoyer' });
  R.spawn = { x: B.cx + OUT.x, z: B.cz + D / 2 - 1.5, a: Math.PI };
  R.entries = { schoolfoyer: { ...R.spawn } };
  R.practice = { targets, lever: { x: B.cx + lever.x, z: B.cz + lever.z, r: 1.2, arm }, line: { x: B.cx - 0.6, z: B.cz + LINE_Z },
    broken() { return targets.filter((t) => t.done).length; },
    reset() { for (const t of targets) t.reset(); arm.rotation.x = -arm.rotation.x; } };
  if (PLACES164) R.p164 = buildDraught(B, R, { W, D, iron, cap });
  return B.finish();
}

// PLACES-164 §8 (the owner's brief; the owner chose the practice sheet): the west back window's shutter stands propped
// open and the draught through it keeps a practice sheet pinned high on the back wall, lifting it each gust; a string
// of pennants across the room shows the air's way. The shutter's cord by the wall: pulled, the shutter drops, the
// pennants hang still, the sheet slides down to the floor. Picked up (story/desertpolish1.js): the official way to
// break the three targets in ink, and a quicker one in pencil on the back: Tiko's. After that his chalk sketch of it
// shows on the left wall. Nothing collides; nothing is saved (the room's own state, each visit as it was left)
export function buildDraught(B, R, { W, D, iron, cap, wx = -2.8, top = 5.45 }) {   // (ROOMS-161d's practice room calls it too: its window and height)
  const k = B.k, wz = -D / 2 + 0.31;   // (the west back window, its inner face)
  const wood = MAT.wood('dark');
  const shutter = new THREE.Group(); shutter.position.set(wx, top, wz + 0.04); B.group.add(shutter);
  { const p = new THREE.Mesh(rbox(1.1, 2.1, 0.05, 0.01), wood); p.position.y = -1.05; shutter.add(p);
    for (const y of [-0.4, -1.7]) { const b = new THREE.Mesh(rbox(1.12, 0.09, 0.07, 0.01), iron); b.position.set(0, y, 0.02); shutter.add(b); } }
  const cord = new THREE.Mesh(cyl(0.008, 0.008, 1, 4), MAT.flat('#c8b080', 0.9)); B.group.add(cord);
  const knob = new THREE.Mesh(sphere(0.045, 8, 6), wood); B.group.add(knob);
  const cordFoot = { x: wx + 0.62, y: 1.15, z: wz + 0.12 };
  // the pennants: a string across the room under the windows
  const flags = [], pm = [MAT.flat('#d84a3a', 0.8), MAT.flat('#f2d060', 0.8), MAT.flat('#3a6ad8', 0.8)];
  const pz = -D / 2 + 1.4, py = 3.3;
  k.add(cyl(0.006, 0.006, W - 1.2, 4), iron, 0, py, pz, 0, { rz: Math.PI / 2 });
  const tg = new THREE.BufferGeometry(); tg.setAttribute('position', new THREE.Float32BufferAttribute([-0.11, 0, 0, 0.11, 0, 0, 0, -0.3, 0], 3)); tg.computeVertexNormals();
  for (let i = 0; i < 11; i++) { const f = new THREE.Mesh(tg, pm[i % 3]); f.material.side = THREE.DoubleSide; f.position.set(-W / 2 + 0.9 + i * ((W - 1.8) / 10), py, pz); B.group.add(f); flags.push(f); }
  // the sheet: ruled paper, a diagram in ink; pinned high by the draught
  const sheetTex = canvasTex(128, 176, (c, Ww, Hh) => {
    c.fillStyle = '#f4efe0'; c.fillRect(0, 0, Ww, Hh); c.strokeStyle = '#a8b8d0'; c.lineWidth = 1; for (let y = 24; y < Hh; y += 12) { c.beginPath(); c.moveTo(6, y); c.lineTo(Ww - 6, y); c.stroke(); }
    c.strokeStyle = '#2a2a3a'; c.lineWidth = 2; for (const x of [28, 64, 100]) { c.beginPath(); c.arc(x, 44, 7, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(64, 150); c.lineTo(28, 54); c.moveTo(64, 150); c.lineTo(64, 54); c.moveTo(64, 150); c.lineTo(100, 54); c.stroke();
  });
  const sheet = new THREE.Mesh(plane(0.22, 0.3), MAT.map(sheetTex, 0.85)); sheet.material.side = THREE.DoubleSide; B.group.add(sheet);
  const HI = { x: wx + 1.1, y: 3.0, z: -D / 2 + 0.34 }, LO = { x: wx + 1.25, y: 0.012, z: -D / 2 + 1.25 };
  // Tiko's chalk on the left wall by the tallies: a ball off the wall into two, then the third
  const sketch = new THREE.Mesh(plane(1.1, 0.7), new THREE.MeshBasicMaterial({ transparent: true, depthWrite: false, map: canvasTex(220, 140, (c, Ww, Hh) => {
    c.clearRect(0, 0, Ww, Hh); c.strokeStyle = c.fillStyle = 'rgba(240,236,224,0.9)'; c.lineWidth = 4; c.lineCap = 'round';
    for (const x of [40, 110, 180]) { c.beginPath(); c.arc(x, 24, 10, 0, 7); c.stroke(); }
    c.beginPath(); c.moveTo(110, 130); c.lineTo(8, 70); c.lineTo(40, 34); c.lineTo(110, 34); c.stroke(); c.beginPath(); c.moveTo(110, 130); c.lineTo(180, 36); c.stroke();
    c.font = 'bold 20px sans-serif'; c.fillText('T.', 190, 130);
  }) }));
  sketch.material.userData.noShadow = true;
  sketch.position.set(-W / 2 + 0.032, 2.0, 1.2); sketch.rotation.y = Math.PI / 2; sketch.visible = false; B.group.add(sketch);
  const S = { open: true, shut: 0, drop: 0, down: false, taken: false,
    cord: { x: B.cx + cordFoot.x, z: B.cz + cordFoot.z, r: 1.1 }, sheetAt: { x: B.cx + LO.x, z: B.cz + LO.z, r: 1.1 }, sketch,
    pull() { this.open = false; }, take() { this.taken = true; sheet.visible = false; sketch.visible = true; },
    reset() { if (this.taken) return; this.open = true; this.shut = 0; this.drop = 0; this.down = false; sheet.visible = true; } };
  R.updaters.push((dt, t) => {
    S.shut = Math.max(0, Math.min(1, S.shut + (S.open ? -dt : dt) * 2.5));
    shutter.rotation.x = -1.35 * (1 - S.shut);
    const sy = top - (S.shut > 0.5 ? 2.1 : 0.6 + S.shut * 1.0);   // (the cord's top: at the shutter's foot)
    const ct = { x: wx + 0.5, y: sy, z: wz + 0.12 }, foot = { ...cordFoot, y: S.open ? cordFoot.y : cordFoot.y + 0.35 };
    cord.position.set((ct.x + foot.x) / 2, (ct.y + foot.y) / 2, (ct.z + foot.z) / 2); cord.scale.y = Math.max(0.1, ct.y - foot.y); knob.position.set(foot.x, foot.y - 0.02, foot.z);
    const wind = 1 - S.shut;
    flags.forEach((f, i) => { f.rotation.x = wind * (0.9 + 0.25 * Math.sin(t * 7 + i * 1.3)); f.rotation.y = wind * 0.2 * Math.sin(t * 5 + i); });
    if (!S.open) S.drop = Math.min(1, S.drop + dt * 0.9);
    if (S.drop >= 1) S.down = true;
    const e = S.drop * S.drop, gust = wind * (0.5 + 0.5 * Math.sin(t * 2.3));
    sheet.position.set(HI.x + (LO.x - HI.x) * S.drop + Math.sin(S.drop * 9) * 0.12 * (1 - S.drop), HI.y + (LO.y - HI.y) * e + gust * 0.18, HI.z + (LO.z - HI.z) * S.drop);
    sheet.rotation.set(S.down ? -Math.PI / 2 : -0.25 * gust - S.drop * 1.3, 0, Math.sin(t * 3) * 0.15 * wind);
  });
  return S;
}
