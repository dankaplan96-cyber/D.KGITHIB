// ROOMS-161m (ORDER-161; the cloud's 17.12 answers, "LBA2 rooms we don't have": build two, as mini-boss caves): two of
// LBA2's rooms we did not have, each at 90–100 % of LBA2's size per side, each optional and off a place the player already
// reaches, each with a clear arena in its middle (14 × 14 m, nothing on it) and a reward alcove at its far end. No people,
// no enemies, no story, no rewards here: the cloud adds the fights and the rewards (LIFE-165, mini-bosses B6/B7). From
// REF-160's plans (captures/ref-160/plan_51.png, plan_184.png: a grid square 0.87 m, Twinsen 2.1 m), ~80 % alike. Our own
// geometry; nothing of LBA2's meshes, pictures, sounds or words. Docs: docs/lba-maturity/ROOMS-161m.md.
//   spidercave   S51, the spider cave (LBA2 16.5 × 37.3 m; ours 15.2 × 35.9, 92 % × 96 %), on Citadel. S51's own two doors
//                are KEYS-CLOVER's now (FunFrock's passage, island.js OLD_DOORS.passageN/S), so its mouth is the next rock
//                along: a low cave mouth on the headland east of the fort, over the sea. S51's three parts in a chain, the
//                plan turned half round so its door is on the near side: the entrance chamber (S51's upper room, its
//                door) south-west, the gallery (here the arena, as wide as the cave) in the middle, a flight down into
//                the end chamber (S51's lower room) north-east, the alcove in its north wall
//   monsterroom  S184, the monster room (LBA2 29.5 × 36.5 m; ours 28.6 × 36.0, 97 % × 99 %), on Desert Island. S183 (the
//                Protection Spell cave, the islet's) is not ours, so its mouth is in the hollow on the dome rock behind
//                the Hacienda, the side facing the open dunes. S184's plan as it stands: the way in from the south up the
//                east corridor, the low cavern (bats in LBA2), the raised west ledge (a skeleton), the monster room on its
//                step (here the arena) with the statue's niche and the spell's alcove (the reward's) in its north wall,
//                the skeletons' corner north-east; a flight into it from the corridor and one out of it to the cavern
// Rock, not brick: tralucave.js's faceted rock faces with courses of rock masses on the far walls, rock between two floors
// cut low with a dark uneven top (never a big flat bright shelf), the near sides low rock rims (the cut-away's edge: they
// never hide him); the light baked into the rock (darker at the walls' feet and up the vault), lamps on iron fixed in
// the rock. Twelve years later (docs/TWELVE_YEARS.md): see each builder.
//
// `?rooms161=old` (ORDER-161's one switch): no mouth is drawn and no door leads in (today's islands exactly); the rooms
// are registered either way (regions.js), so a save made inside loads, and their ways out land where the mouths would be.
//
// CONTRACT
//   CAVE161M.spidercave / .monsterroom: { AT, plan, region, mouth }; plan in plan metres (x east, z south), L(px, pz) → room frame
//   buildSpiderCave161(scene, physics) → { spidercave }; buildMonsterRoom161(scene, physics) → { monsterroom } (regions.js groups)
//   cave161mDoors(game) → the mouths' doors (story/index.js doors()); draws each mouth the first time its island is there
//   cave161mExit(to, game) → where 'cave51-out' / 'cave184-out' land (story/index.js exitTo())
//   R.spots161m: { arena: { x, z, y, hw, hd } (the 14 × 14 m kept clear), alcove: { x, z, y, shelf } } in world metres:
//     where the cloud puts the fight and the reward (LIFE-165)
import { DOORSCIT2412 } from './doorscit2412.js';
import { nearWay } from './fardoors2312.js';   // (DOORS-2312: the day at a cave's way out)
import { WAYSIN2312, putWayIn } from './waysin2312.js';   // (DOORS-2312: a passage to see into, no flat dark sheet)
import { FIX2312 } from './desertfix2312.js';
import * as THREE from 'three';
import { Kit, MAT, M, rbox, plane, cyl, sphere, torus, canvasTex } from './props.js';
import { RoomBuilder } from './interiors.js';
import { ROOMS161 } from './rooms161.js';
import { L165G_ON } from './life165g.js';
import { rockFace, rk, fbm, vn2, hash2, capM, caveRock, caveFloor } from './tralucave.js';
import { rockMat, floorTex } from './underground.js';
import { smoothstep } from '../engine/math.js';

const R_ = (x0, z0, x1, z1, y = 0) => ({ x0, z0, x1, z1, y });

// LIFE-165 B6/B7 (the owner, 18.12: the monster room "a cacophony" of textures): each cave one stone family and one tone,
// calm but not flat, as STONE-1412 did for Citadel. Its rock and its floor are the same stone (the floor the rock worn
// smooth): the rock's texture soft bands of its own tone only (no violet band, few cracks), the floor broad soft patches
// and grit, no outlined slabs. Our own textures, drawn once each. The same material settings as the old ones (vertex
// colours, flat shading, the tile), so the same shader programs and the same draw calls; the monster room's statue is
// cut from the same rock (one material fewer). `?life165g=old` (src/game/life165g.js): the stone as before.
function calmStone(key, { rock, rockCol, floor, floorCol }) {
  const lcg = (s) => () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const shade = (hex, k, a) => { const c = new THREE.Color(hex).multiplyScalar(k); return `rgba(${Math.round(Math.min(1, c.r) * 255)},${Math.round(Math.min(1, c.g) * 255)},${Math.round(Math.min(1, c.b) * 255)},${a})`; };
  const wrap = (t) => { t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; };
  const rockTex = () => wrap(canvasTex(256, 256, (x, W, H) => {
    const r = lcg(key.length * 31 + 7);
    x.fillStyle = rock; x.fillRect(0, 0, W, H);
    // soft bands of the same stone, a little lighter or darker, gently wavy (the rock's bedding)
    for (let y = 0; y < H; y += 14 + r() * 20) {
      x.fillStyle = r() < 0.5 ? shade(rock, 1.16, 0.2) : shade(rock, 0.8, 0.2); x.beginPath(); x.moveTo(0, y);
      for (let xx = 0; xx <= W; xx += 16) x.lineTo(xx, y + Math.sin(xx * 0.045 + y) * 2.5);
      const h = 4 + r() * 9; for (let xx = W; xx >= 0; xx -= 16) x.lineTo(xx, y + h + Math.sin(xx * 0.045 + y) * 2.5);
      x.fill();
    }
    for (let i = 0; i < 9; i++) { const px = r() * W, py = r() * H; x.strokeStyle = shade(rock, 0.45, 0.28); x.lineWidth = 1; x.beginPath(); x.moveTo(px, py); let cx = px, cy = py; for (let j = 0; j < 4; j++) { cx += (r() - 0.5) * 18; cy += r() * 12; x.lineTo(cx, cy); } x.stroke(); }
    for (let i = 0; i < 500; i++) { x.fillStyle = r() < 0.5 ? shade(rock, 1.35, 0.14) : shade(rock, 0.55, 0.16); x.fillRect(r() * W, r() * H, 1.5, 1.5); }
  }));
  const floorTex = () => wrap(canvasTex(512, 512, (x, W, H) => {
    const r = lcg(key.length * 13 + 5);
    x.fillStyle = floor; x.fillRect(0, 0, W, H);
    // the floor worn smooth: broad soft patches, lighter and darker, never a dark blot
    for (let i = 0; i < 46; i++) {
      const px = r() * W, py = r() * H, rr = 40 + r() * 90, g = x.createRadialGradient(px, py, 0, px, py, rr);
      g.addColorStop(0, r() < 0.5 ? shade(floor, 0.8, 0.22) : shade(floor, 1.18, 0.18)); g.addColorStop(1, shade(floor, 1, 0));
      for (const ox of [-W, 0, W]) for (const oy of [-H, 0, H]) { x.save(); x.translate(ox, oy); x.fillStyle = g; x.fillRect(px - rr, py - rr, rr * 2, rr * 2); x.restore(); }
    }
    // a few faint hairline cracks, and grit
    for (let i = 0; i < 10; i++) { const px = r() * W, py = r() * H; x.strokeStyle = shade(floor, 0.5, 0.22); x.lineWidth = 1.1; x.beginPath(); x.moveTo(px, py); let cx = px, cy = py; for (let j = 0; j < 5; j++) { cx += (r() - 0.5) * 30; cy += (r() - 0.5) * 30; x.lineTo(cx, cy); } x.stroke(); }
    for (let i = 0; i < 2200; i++) { x.fillStyle = r() < 0.5 ? shade(floor, 1.4, 0.12) : shade(floor, 0.5, 0.14); const s = 1 + r() * 1.6; x.fillRect(r() * W, r() * H, s, s); }
  }));
  return {
    rock: M('r161m_calmrock_' + key, () => { const m = new THREE.MeshStandardMaterial({ roughness: 0.93, metalness: 0, map: rockTex(), color: rockCol, vertexColors: true, flatShading: true }); m.name = 'r161m_calmrock_' + key; m.userData.tile = 2.2; return m; }),
    floor: M('r161m_calmfloor_' + key, () => { const m = new THREE.MeshStandardMaterial({ map: floorTex(), color: floorCol, vertexColors: true, flatShading: true, roughness: 0.93 }); m.name = 'r161m_calmfloor_' + key; m.userData.tile = 4.5; m.userData.rockSet = true; return m; }),
  };
}
// the two caves' stones: the spider cave a cool grey limestone, the monster room a warm sandstone
const STONE51 = { rock: '#8a837c', rockCol: '#c6beb4', floor: '#7d766f', floorCol: '#e8e4de' };
const STONE184 = { rock: '#8f8474', rockCol: '#d2c6b2', floor: '#8a7b68', floorCol: '#efe8dc' };

// ================================================================ the plans (plan metres: x east, z south)
// S51 turned half round (REF-160's plan_51: x' = 16.5 − x, z' = 37.3 − z): E the entrance chamber (S51's upper room with its
// door), A the arena (S51's gallery, widened to the cave's width), ST the flight down, L the end chamber (S51's lower
// room), K the alcove in its north wall. EB: the rock east of the entrance chamber (S51's east wall), low.
const S51 = (() => {
  const OX = 8.4, OZ = 18.45, UP = 1.3;
  const floors = { K: R_(7.4, 0.5, 11.4, 2.6, 0), L: R_(1.8, 2.6, 16.0, 10.4, 0), A: R_(0.8, 12.6, 16.0, 27.4, UP), E: R_(0.8, 27.4, 10.6, 36.4, UP) };
  return { id: 'spidercave', AT: { x: 11000, z: 2600 }, OX, OZ, UP, floors,
    flights: [{ x0: 11.6, z0: 10.4, x1: 16.0, z1: 12.6, lo: 0, hi: UP, up: 'z+' }],
    masses: [{ ...R_(1.8, 10.4, 11.6, 12.6), top: 2.0, faces: [['s', UP], ['e', 0]] }, { ...R_(10.6, 27.4, 16.7, 37.1), top: UP + 0.55, faces: [], low: true }],
    // the far walls: [kind, at, s0, s1, floor y, seed, top]; back: north of a floor (along x at z = at), left: west of it,
    // right: east of it (the alcove's east side, seen from inside it)
    far: [['back', 0.5, 7.4, 11.4, 0, 11, 5.0], ['left', 7.4, 0.5, 2.6, 0, 13, 5.0], ['right', 11.4, 0.5, 2.6, 0, 15, 5.0],
      ['back', 2.6, 1.8 - 0.7, 7.4 + 0.1, 0, 17, 5.2], ['back', 2.6, 11.4 - 0.1, 16.0 + 0.7, 0, 19, 5.2],
      ['left', 1.8, 2.6 - 0.1, 12.6, 0, 21, 5.4], ['back', 12.6, 0.8 - 0.7, 1.8 + 0.2, UP, 23, 6.4], ['left', 0.8, 12.6, 36.4 + 0.7, UP, 25, 6.4]],
    rims: [['e', 16.0, 2.6 - 0.7, 12.6, 0], ['e', 16.0, 12.6, 27.4, UP], ['s', 36.4, 0.8 - 0.7, 10.6, UP, [[5.0, 6.6]]]],
    door: { x: 5.8, z: 36.4, w: 1.6, y: UP }, H: 5.4,
    arena: { x: 8.45, z: 19.95, y: UP, hw: 7.0, hd: 7.0 }, alcove: { x: 9.4, z: 1.75, y: 0, shelf: { x: 9.4, z: 0.85, y: 0.5 } } };
})();

// S184 as REF-160's plan_184 stands: M the monster room (the arena) on its step, N the spell's alcove (the reward's) and the
// statue's niche in its north wall; SK the skeletons' corner, CP the passage by the flight FL, C the east corridor; K the
// low cavern; S the way in from the south; W1/W2 the raised west ledge, WS its steps up from M; FS the flight from M down
// to the cavern. MK/MC: the rock between M and the cavern / the corridor, cut low.
const S184 = (() => {
  const OX = 14.9, OZ = 18.4, UP = 1.3, WL = 2.2;
  const floors = { N: R_(10.0, 0.4, 13.6, 2.4, UP), M: R_(9.1, 2.4, 24.0, 16.8, UP), SK: R_(24.8, 0.4, 29.2, 5.0, 0), CP: R_(27.0, 5.0, 29.2, 8.0, 0),
    C: R_(24.8, 8.0, 29.2, 19.0, 0), K: R_(9.4, 19.0, 29.2, 30.4, 0), S: R_(22.6, 30.4, 27.4, 36.4, 0), W1: R_(0.6, 13.4, 7.2, 16.8, WL), W2: R_(0.6, 16.8, 8.7, 27.6, WL) };
  return { id: 'monsterroom', AT: { x: 11100, z: 2600 }, OX, OZ, UP, WL, floors,
    flights: [{ x0: 24.0, z0: 5.0, x1: 27.0, z1: 8.0, lo: 0, hi: UP, up: 'x-' }, { x0: 20.0, z0: 16.8, x1: 24.0, z1: 19.0, lo: 0, hi: UP, up: 'z-' },
      { x0: 7.2, z0: 13.4, x1: 9.1, z1: 16.8, lo: UP, hi: WL, up: 'x-', n: 3 }],
    masses: [{ ...R_(9.1, 16.8, 20.0, 19.0), top: 2.0, faces: [['s', 0]] }, { ...R_(24.0, 2.4, 24.8, 5.0), top: 2.0, faces: [['e', 0]] }, { ...R_(24.0, 8.0, 24.8, 19.0), top: 2.0, faces: [['e', 0]] }],
    far: [['back', 0.4, 10.0, 13.6, UP, 31, 6.4], ['left', 10.0, 0.4, 2.4, UP, 33, 6.4], ['right', 13.6, 0.4, 2.4, UP, 35, 6.4],
      ['back', 0.6, 15.4, 19.0, UP, 37, 6.4], ['left', 15.4, 0.6, 2.4, UP, 39, 6.4], ['right', 19.0, 0.6, 2.4, UP, 41, 6.4],
      ['back', 2.4, 9.1 - 0.7, 10.0 + 0.1, UP, 43, 6.4], ['back', 2.4, 13.6 - 0.1, 15.4 + 0.1, UP, 45, 6.4], ['back', 2.4, 19.0 - 0.1, 24.8, UP, 47, 6.4],
      ['back', 0.4, 24.8 - 0.1, 29.2 + 0.7, 0, 49, 5.6], ['left', 24.8, 0.4, 2.4, 0, 51, 5.6],
      ['left', 9.1, 2.4 - 0.1, 13.4, UP, 53, 6.4], ['back', 13.4, 0.6 - 0.7, 9.2, WL, 55, 6.6], ['left', 0.6, 13.4, 27.6, WL, 57, 6.6],
      ['left', 9.4, 27.6, 30.4, 0, 59, 2.9], ['left', 22.6, 30.4, 36.4 + 0.7, 0, 61, 3.4]],
    rims: [['e', 29.2, 0.4 - 0.7, 30.4, 0], ['e', 27.4, 30.4, 36.4, 0], ['s', 30.4, 9.4, 22.6, 0], ['s', 30.4, 27.4, 29.2 + 0.7, 0],
      ['s', 36.4, 22.6 - 0.7, 27.4 + 0.7, 0, [[24.15, 25.85]]], ['s', 27.6, 0.6 - 0.7, 8.7, WL], ['e', 8.7, 16.8, 27.6, WL, { cliff: 9.4 }]],
    door: { x: 25.0, z: 36.4, w: 1.7, y: 0 }, H: 5.6,
    arena: { x: 16.6, z: 9.65, y: UP, hw: 7.0, hd: 7.0 }, alcove: { x: 11.8, z: 1.5, y: UP, shelf: { x: 11.8, z: 0.75, y: UP + 0.45 } } };
})();

export const CAVE161M = { spidercave: S51, monsterroom: S184 };
// (the caves' own grey web, for the weaver's lair: story/life165g.js)
export const caveWebMat = () => webM();
const L = (C, px, pz) => ({ x: +(px - C.OX).toFixed(3), z: +(pz - C.OZ).toFixed(3) });

// a builder drawing in another frame of the same room (rooms161g.js's)
function framed(B, dx, dz, name) {
  const S = Object.create(B);
  const sub = new THREE.Group(); sub.name = name; sub.position.set(dx, 0, dz); B.group.add(sub);
  S.cx = B.cx + dx; S.cz = B.cz + dz; S.group = sub;
  S.k = new Kit(B.group); S.k.buckets = B.k.buckets; S.k.stack = [new THREE.Matrix4().makeTranslation(dx, 0, dz)];
  return S;
}

// ================================================================ the pieces (our own)
// a spider's web gone grey: radial threads and a spiral, torn in places, dust caught on it (one texture, drawn once)
const webTex = () => canvasTex(256, 256, (x, W, H) => {
  x.clearRect(0, 0, W, H);
  const cx = W / 2, cy = H / 2, n = 11, rot = 0.3;
  const spoke = (i) => rot + (i / n) * Math.PI * 2 + Math.sin(i * 7.3) * 0.12;
  x.lineCap = 'round';
  x.strokeStyle = 'rgba(232,228,218,0.78)'; x.lineWidth = 1.6;
  for (let i = 0; i < n; i++) { if (i === 3) continue; const a = spoke(i), r = 118 - (i % 3) * 6; x.beginPath(); x.moveTo(cx, cy); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.stroke(); }
  x.lineWidth = 1.2; x.strokeStyle = 'rgba(226,222,212,0.7)';
  for (let ring = 0; ring < 13; ring++) {
    const r0 = 12 + ring * 8.2;
    for (let i = 0; i < n; i++) {
      if ((ring * 5 + i * 3) % 11 === 0 || i === 2 || i === 3 || (ring > 9 && i > 6)) continue;   // (torn: whole sectors gone, the outer turns frayed)
      const a0 = spoke(i), a1 = spoke(i + 1), sag = 0.9 + 0.05 * Math.sin(ring + i);
      x.beginPath(); x.moveTo(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0);
      x.quadraticCurveTo(cx + Math.cos((a0 + a1) / 2) * r0 * sag, cy + Math.sin((a0 + a1) / 2) * r0 * sag, cx + Math.cos(a1) * (r0 + 1.5), cy + Math.sin(a1) * (r0 + 1.5));
      x.stroke();
    }
  }
  // loose strands hanging from the torn sector, dust caught at the hub
  x.strokeStyle = 'rgba(220,216,206,0.6)'; x.lineWidth = 1;
  for (let i = 0; i < 5; i++) { const a = spoke(2) + i * 0.15, r = 30 + i * 14; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r); x.lineTo(cx + Math.cos(a) * r + 6, cy + Math.sin(a) * r + 30 + i * 6); x.stroke(); }
  const g = x.createRadialGradient(cx, cy, 0, cx, cy, 26); g.addColorStop(0, 'rgba(200,194,182,0.55)'); g.addColorStop(1, 'rgba(200,194,182,0)');
  x.fillStyle = g; x.fillRect(cx - 26, cy - 26, 52, 52);
});
const webM = () => M('r161m_web', () => { const m = new THREE.MeshStandardMaterial({ map: webTex(), color: '#a9a59c', roughness: 1, transparent: true, alphaTest: 0.04, depthWrite: false, side: THREE.DoubleSide }); m.userData.noShadow = true; return m; });
// a sheet of web: a square of the texture, its centre at (x, y, z), turned ry, tilted rx
const web = (k, x, y, z, ry, s = 1.4, rx = 0) => k.add(new THREE.PlaneGeometry(s, s), webM(), x, y, z, ry, { rx });
const boneM = () => MAT.paint('#cdbfa2', 0.85), darkM = () => MAT.flat('#1d1a17', 0.95);
// a long bone lying on the floor (its knuckles at both ends)
function bone(k, x, y, z, ry, len = 0.42) {
  k.add(cyl(0.028, 0.024, len, 6), boneM(), x, y + 0.035, z, ry, { rz: Math.PI / 2 });
  for (const s of [-1, 1]) k.add(sphere(0.048, 7, 5), boneM(), x + Math.cos(ry) * s * len / 2, y + 0.04, z - Math.sin(ry) * s * len / 2);
}
function skull(k, x, y, z, ry) {
  k.at(x, y, z, ry, () => {
    k.add(sphere(0.12, 10, 8), boneM(), 0, 0.11, 0, 0, { sx: 0.95, sy: 0.85, sz: 1.15 });
    k.add(rbox(0.15, 0.06, 0.12, 0.02), boneM(), 0, 0.04, 0.1);
    for (const s of [-1, 1]) k.add(sphere(0.032, 6, 4), darkM(), s * 0.045, 0.13, 0.115);
  });
}
// a few bones and ribs, as they fell (old: pale, half sunk in the grit)
function bones(k, x, y, z, seed, n = 5, withSkull = true) {
  for (let i = 0; i < n; i++) bone(k, x + (hash2(i, 1, seed) - 0.5) * 1.1, y, z + (hash2(i, 2, seed) - 0.5) * 0.9, hash2(i, 3, seed) * 6.3, 0.3 + hash2(i, 4, seed) * 0.25);
  for (let i = 0; i < 3; i++) k.add(new THREE.TorusGeometry(0.2 - i * 0.02, 0.016, 4, 10, Math.PI * 0.8), boneM(), x + 0.25 + i * 0.1, y + 0.02, z - 0.2, hash2(seed, 5, i), { rx: -Math.PI / 2 + 0.25 });
  if (withSkull) skull(k, x - 0.35, y, z + 0.25, hash2(seed, 6, 1) * 6);
}
// pale cave mushrooms in a clump at a wall's foot
function mushrooms(k, x, y, z, seed, n = 5) {
  const capG = new THREE.SphereGeometry(0.1, 9, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, r = i ? 0.1 + (i % 3) * 0.08 : 0, h = 0.08 + hash2(i, seed, 3) * 0.16, s = 0.6 + hash2(i, seed, 4) * 0.7;
    const px = x + Math.sin(a) * r, pz = z + Math.cos(a) * r;
    k.add(cyl(0.022 * s, 0.03 * s, h, 6), MAT.paint('#d6ccb6', 0.8), px, y + h / 2, pz);
    k.add(capG, MAT.paint(i % 2 ? '#a3906f' : '#b8a888', 0.75), px, y + h - 0.01, pz, a, { sx: s, sy: s * 0.75, sz: s });
  }
}
// an egg sac of the spider's, dry and split open long ago (a husk on a pad of web)
function husk(k, x, y, z, ry, s = 1) {
  const half = new THREE.SphereGeometry(0.2, 10, 7, 0, Math.PI, 0, Math.PI);
  k.add(new THREE.CircleGeometry(0.42 * s, 10), webM(), x, y + 0.012, z, ry, { rx: -Math.PI / 2 });
  k.add(half, MAT.paint('#bab3a2', 0.9), x - 0.05 * s, y + 0.14 * s, z, ry, { sx: s, sy: s * 1.3, sz: s, rz: 0.5 });
  k.add(half, MAT.paint('#aaa392', 0.9), x + 0.07 * s, y + 0.12 * s, z, ry + Math.PI, { sx: s, sy: s * 1.2, sz: s, rz: 0.9 });
}

// ================================================================ the shell: floors, flights, far walls, masses, rims, the door
// (tralucave.js's rock as rooms161g.js's Tralü's cave draws it; per room: its own look { rock, floor })
function caveShell(B0, B, C, look) {
  const k = B.k, FL = C.floors, T = 0.7, H = C.H, R = B0.room, crock = look.rock, cfloor = look.floor;
  const box = (x0, y0, z0, x1, y1, z1, m = crock) => k.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, z1 - z0), m, (x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2);
  const grid = (x0, z0, x1, z1, y, step = 0.75) => { const g = new THREE.PlaneGeometry(x1 - x0, z1 - z0, Math.max(1, Math.round((x1 - x0) / step)), Math.max(1, Math.round((z1 - z0) / step))); g.rotateX(-Math.PI / 2); k.add(g, cfloor, (x0 + x1) / 2, y, (z0 + z1) / 2); };
  const strip = (x0, z0, x1, z1, top, extra = {}) => B.col((x0 + x1) / 2, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, top, { noStand: true, ...extra });
  // (the floors, the flights, and a strip over each seam between two of them: a spot on a seam or a step is on the floor,
  //  for a save made there; the box of them all is the room's size)
  const rects = [...Object.values(FL), ...C.flights], seams = [];
  for (const a of rects) for (const b of rects) {
    if (a === b) continue;
    const ox0 = Math.max(a.x0, b.x0), ox1 = Math.min(a.x1, b.x1), oz0 = Math.max(a.z0, b.z0), oz1 = Math.min(a.z1, b.z1);
    if (Math.abs(a.z1 - b.z0) < 0.01 && ox1 - ox0 > 0.8) seams.push(R_(ox0, a.z1 - 0.8, ox1, a.z1 + 0.8));
    if (Math.abs(a.x1 - b.x0) < 0.01 && oz1 - oz0 > 0.8) seams.push(R_(a.x1 - 0.8, oz0, a.x1 + 0.8, oz1));
  }
  R.bounds = [...rects, ...seams].map((r) => ({ x0: B.cx + r.x0, x1: B.cx + r.x1, z0: B.cz + r.z0, z1: B.cz + r.z1 }));

  // ---- the floors: the rock floor, its section under it (seen past the near rims), the floor to stand on
  for (const r of Object.values(FL)) {
    grid(r.x0, r.z0, r.x1, r.z1, r.y);
    box(r.x0, -0.8, r.z0, r.x1, r.y - 0.02, r.z1);
    if (r.y > 0) B.col((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, (r.x1 - r.x0) / 2, (r.z1 - r.z0) / 2, r.y);
    else B.col((r.x0 + r.x1) / 2, (r.z0 + r.z1) / 2, (r.x1 - r.x0) / 2, (r.z1 - r.z0) / 2, 0, { seeThrough: true, bottom: -1 });
  }
  // ---- the flights: rock steps cut between two masses (up: the way they climb)
  for (const F of C.flights) {
    const N = F.n || 5, alongX = F.up[0] === 'x', a0 = alongX ? F.x0 : F.z0, a1 = alongX ? F.x1 : F.z1, run = (a1 - a0) / N, rise = (F.hi - F.lo) / N, neg = F.up[1] === '-';
    const w0 = alongX ? F.z0 : F.x0, w1 = alongX ? F.z1 : F.x1;
    for (let i = 0; i < N; i++) {
      const top = F.lo + rise * (neg ? N - i : i + 1), c = a0 + (i + 0.5) * run, wc = (w0 + w1) / 2, ww = w1 - w0;
      const [x, z, sx, sz] = alongX ? [c, wc, run + 0.02, ww] : [wc, c, ww, run + 0.02];
      k.add(rbox(sx, top + 0.78, sz, 0.04), crock, x, (top - 0.8) / 2 - 0.02, z);
      k.add(new THREE.BoxGeometry(sx - 0.04, 0.05, sz - 0.04), cfloor, x, top - 0.02, z);
      B.col(x, z, alongX ? run / 2 + 0.12 : ww / 2, alongX ? ww / 2 : run / 2 + 0.12, top, { stair: true });
    }
  }

  // ---- the faceted far walls (tralucave.js's rockFace and courses of rock masses)
  const wallOut = (seed, y0) => (s, y) => {
    let d = 0.1 + 0.42 * fbm(s * 0.42, y * 0.62, seed) + 0.16 * (vn2(s * 0.16, y * 1.9, seed + 3) - 0.5);
    d += 0.8 * smoothstep(y0 + (H - y0) * 0.5, H + 0.3, y) * fbm(s * 0.27, 3.1, seed + 5);
    if (y < y0 + 1.7) d = Math.min(d, 0.34);
    return Math.max(0.04, d);
  };
  const crest = (seed) => (s) => -0.2 + 0.85 * fbm(s * 0.33, 7.7, seed);
  const face = (o) => { const [f, l] = rockFace({ ds: 0.6, dy: 0.55, lip: 0.55, ...o }); k.add(f, crock); if (l) k.add(l, cfloor); };
  const masses = (s0, s1, y0, y1, seed, to, rot) => {
    const tiers = Math.max(1, Math.round((y1 - y0) / 1.75)), band = (y1 - y0) / tiers;
    for (let t = 0; t < tiers; t++) {
      const top = t === tiers - 1, foot = t === 0;
      for (let s = s0 + (t % 2 ? 0.7 : 0.2) + hash2(t, seed, 1) * 0.5, i = 0; s < s1 - 0.2; s += 1.15 + hash2(i, t, seed) * 0.9, i++) {
        const h = (n) => hash2(i * 7 + n, t * 13, seed);
        const sx = 0.62 + h(1) * 0.5, sy = band * (0.42 + h(2) * 0.2) * (top ? 1.25 : 1), sz = 0.42 + h(3) * 0.3;
        const reach = (foot ? 0.34 : top ? 0.85 : 0.6) * (0.75 + h(4) * 0.25), y = y0 + t * band * 0.94 - (t ? 0.25 : 0.02);
        const [x, , z] = to(s, y, reach - sz * 1.22);
        k.add(rk(Math.floor(h(5) * 40)), crock, x, y, z, (h(6) - 0.5) * 0.8 + rot, { sx, sy, sz });
      }
    }
  };
  const walls = [];
  for (const [kind, at, s0, s1, y0, seed, top = H] of C.far) {
    const to = kind === 'back' ? (s, y, d) => [s, y, at + d] : kind === 'left' ? (s, y, d) => [at + d, y, s] : (s, y, d) => [at - d, y, s];
    const facing = kind === 'back' ? [0, 1] : kind === 'left' ? [1, 0] : [-1, 0];
    const out = wallOut(seed, y0);
    face({ s0, s1, y0: y0 - 0.05, y1: top, out, top: crest(seed), to, facing, seed });
    if (kind === 'back') box(s0, -0.8, at - T, s1, top - 0.25, at); else if (kind === 'left') box(at - T, -0.8, s0, at, top - 0.25, s1); else box(at, -0.8, s0, at + T, top - 0.25, s1);
    masses(s0, s1, y0 - 0.05, top, seed + 50, to, kind === 'back' ? 0 : Math.PI / 2);
    // its foot: he stops at the rock (0.15 m out of the wall: the rock's foot stands 0.1–0.34 m out)
    if (kind === 'back') strip(s0, at - T, s1, at + 0.15, top + 1); else if (kind === 'left') strip(at - T, s0, at + 0.15, s1, top + 1); else strip(at - 0.15, s0, at + T, s1, top + 1);
    walls.push({ kind, at, s0, s1, y0, top, out, to });
  }

  // ---- rock between two floors: a body, an uneven dark top with stones on it, rock faces on its seen sides
  const ledgeOut = (top, seed) => (s, y) => (0.07 + 0.3 * fbm(s * 0.7, y * 0.9, seed)) * (1 - 0.86 * smoothstep(top - 0.5, top, y));
  let ms = 70;
  for (const m of C.masses) {
    ms += 7;
    box(m.x0, -0.8, m.z0, m.x1, m.top - 0.04, m.z1);
    const nx = Math.max(2, Math.round((m.x1 - m.x0) / 0.6)), nz = Math.max(2, Math.round((m.z1 - m.z0) / 0.6));
    const g = new THREE.PlaneGeometry(m.x1 - m.x0, m.z1 - m.z0, nx, nz).toNonIndexed(); g.rotateX(-Math.PI / 2);
    const p = g.attributes.position.array;
    for (let i = 0; i < p.length; i += 3) { const x = p[i] + (m.x0 + m.x1) / 2, z = p[i + 2] + (m.z0 + m.z1) / 2, e = Math.min(x - m.x0, m.x1 - x, z - m.z0, m.z1 - z); p[i + 1] = e < 0.05 ? -0.03 : (fbm(x * 0.8, z * 0.8, ms) - 0.35) * 0.3 * smoothstep(0, 0.6, e); }
    g.computeVertexNormals(); k.add(g, cfloor, (m.x0 + m.x1) / 2, m.top, (m.z0 + m.z1) / 2);
    for (let i = 0, n = Math.round((m.x1 - m.x0) * (m.z1 - m.z0) / 2.2); i < n; i++) {
      const x = m.x0 + 0.35 + hash2(i, 1, ms) * (m.x1 - m.x0 - 0.7), z = m.z0 + 0.35 + hash2(i, 2, ms) * (m.z1 - m.z0 - 0.7), s = 0.25 + hash2(i, 3, ms) ** 2 * 0.55;
      k.add(rk(Math.floor(hash2(i, 4, ms) * 30), true), crock, x, m.top - 0.08, z, hash2(i, 5, ms) * 6, { sx: s * (1 + hash2(i, 6, ms)), sy: s * 0.7, sz: s });
    }
    for (const [side, y0] of m.faces) {
      if (side === 's') face({ s0: m.x0, s1: m.x1, y0, y1: m.top, ds: 0.5, dy: 0.45, lip: 0, out: ledgeOut(m.top, ms), to: (s, y, d) => [s, y, m.z1 + d], facing: [0, 1], seed: ms });
      else face({ s0: m.z0, s1: m.z1, y0, y1: m.top, ds: 0.5, dy: 0.45, lip: 0, out: ledgeOut(m.top, ms + 1), to: (s, y, d) => [m.x1 + d, y, s], facing: [1, 0], seed: ms + 1 });
    }
    B.col((m.x0 + m.x1) / 2, (m.z0 + m.z1) / 2, (m.x1 - m.x0) / 2 + 0.05, (m.z1 - m.z0) / 2 + 0.05, m.top + 0.4, { noStand: true });
  }

  // ---- the near rims: low rock with stones along them (the cut-away's edge); the way out in the south one
  const rimS = (z, x0, x1, y, gaps = []) => {
    let a = x0;
    for (const [g0, g1] of [...gaps, [x1, x1]]) {
      if (g0 - a > 0.02) {
        box(a, y - 0.8, z, g0, y + 0.5, z + T, cfloor); strip(a, z, g0, z + T, y + 1.2);
        for (let x = a + 0.35, i = 0; x < g0 - 0.2; x += 0.9 + hash2(i, z, 77) * 0.7, i++) k.add(rk(i, true), crock, x, y + 0.05, z + T * 0.45, hash2(i + 50, z, 77) * 6, { sx: 0.45 + hash2(i + 9, z, 77) * 0.3, sy: 0.3 + hash2(i + 19, z, 77) * 0.25, sz: T * 0.62 });
      }
      a = g1;
    }
  };
  const rimE = (x, z0, z1, y, o = {}) => {
    box(x, y - 0.8, z0, x + T, y + 0.5, z1, cfloor); strip(x, z0, x + T, z1, y + 1.2);
    for (let z = z0 + 0.35, i = 0; z < z1 - 0.2; z += 0.9 + hash2(i + 3, x, 77) * 0.7, i++) k.add(rk(i + 7, true), crock, x + T * 0.45, y + 0.05, z, hash2(i + 60, x, 77) * 6, { sx: T * 0.62, sy: 0.3 + hash2(i + 29, x, 77) * 0.25, sz: 0.45 + hash2(i + 39, x, 77) * 0.3 });
    // (over a drop: a rock cliff from the floor below up under the rim, its body down to the section)
    if (o.cliff) {
      const at = o.cliff, ledge = (s, yy) => (0.07 + 0.34 * fbm(s * 0.7, yy * 0.9, 61)) * (1 - 0.86 * smoothstep(y - 0.4, y, yy));
      const [f] = rockFace({ s0: z0, s1: z1, y0: -0.05, y1: y - 0.75, ds: 0.5, dy: 0.45, lip: 0, out: ledge, to: (s, yy, d) => [at + d, yy, s], facing: [1, 0], seed: 61 }); k.add(f, crock);
      box(x, -0.8, z0, at, y - 0.8, z1);
    }
  };
  for (const [kind, at, a0, a1, y, extra] of C.rims) {
    if (kind === 's') rimS(at, a0, a1, y, extra || []);
    else rimE(at, a0, a1, y, extra || {});
  }
  // the low rock block at a near corner: a rim's body across it, its uneven dark top
  // (C.masses with low: the same as the masses, drawn above; nothing more here)

  // the way out: a worn sill through the rim, rough jambs
  const D0 = C.door;
  box(D0.x - D0.w / 2, D0.y - 0.8, D0.z, D0.x + D0.w / 2, D0.y, D0.z + T + 0.9, cfloor);
  for (const [x, sd] of [[D0.x - D0.w / 2 - 0.25, 5], [D0.x + D0.w / 2 + 0.25, 9]]) k.add(rk(sd), crock, x, D0.y, D0.z + 0.35, sd, { sx: 0.42, sy: 0.9, sz: 0.42 });
  R.exits.push({ ...B.world(D0.x, D0.z - 0.45), r: 0.8, to: C.id === 'spidercave' ? 'cave51-out' : 'cave184-out' });
  R.spawn = { ...B.world(D0.x, D0.z - 1.7), a: Math.PI };
  R.surface = 'stone';

  // where on a far wall's face a fixture is pinned: the face's point at (s, y), 0.06 m into the rock
  const wallPin = (w, s, y) => { const d = w.out(s, y) - 0.06; return w.to(s, y, d); };
  return { k, box, walls, wallPin, T };
}

// the baked light (tralucave.js's CAVE-LOOK on this plan): darker toward the walls' feet and up the vault, the floors in
// broad patches, the masses' tops dark (thick rock, never a bright shelf), a soft warm tint round each lamp on the rock it
// is fixed to (no pool of light painted on the floor)
function bakeCave(B0, C, look, lamps, extra = null) {
  const FL = C.floors, crock = look.rock, cfloor = look.floor, H = C.H, OX = C.OX, OZ = C.OZ;
  const W = Math.max(...Object.values(FL).map((r) => r.x1)) + 2, D = Math.max(...Object.values(FL).map((r) => r.z1)) + 2;
  const NX = Math.ceil(W / 0.5), NZ = Math.ceil(D / 0.5), dist = new Float32Array(NX * NZ).fill(1e9), q = [];
  const isFloor = (x, z) => Object.values(FL).some((r) => x > r.x0 && x < r.x1 && z > r.z0 && z < r.z1) || C.flights.some((f) => x > f.x0 && x < f.x1 && z > f.z0 && z < f.z1);
  for (let j = 0; j < NZ; j++) for (let i = 0; i < NX; i++) if (!isFloor(i * 0.5 + 0.25, j * 0.5 + 0.25)) { dist[j * NX + i] = 0; q.push(j * NX + i); }
  for (let h = 0; h < q.length; h++) { const c = q[h], i = c % NX, j = (c - i) / NX; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= NX || jj >= NZ) continue; const n = jj * NX + ii; if (dist[n] > dist[c] + 0.5) { dist[n] = dist[c] + 0.5; q.push(n); } } }
  const edge = (x, z) => { const i = Math.min(NX - 1, Math.max(0, Math.floor(x / 0.5))), j = Math.min(NZ - 1, Math.max(0, Math.floor(z / 0.5))); return dist[j * NX + i]; };
  const floorY = (x, z, y) => { let best = 0; for (const r of Object.values(FL)) if (x > r.x0 - 1.0 && x < r.x1 + 1.0 && z > r.z0 - 1.0 && z < r.z1 + 1.0 && r.y <= y + 0.25) best = Math.max(best, r.y); return best; };
  const MV = C.masses, G = lamps.flat(2), nG = lamps.length;
  for (const o of B0.group.children) {
    if (!o.isMesh || (o.material !== crock && o.material !== cfloor)) continue;
    const Pa = o.geometry.attributes.position.array, Ca = o.geometry.attributes.color?.array, onFloor = o.material !== crock;
    if (!Ca) continue;
    for (let i = 0; i < Pa.length; i += 3) {
      const x = Pa[i] + OX, y = Pa[i + 1], z = Pa[i + 2] + OZ, d = edge(x, z), up = floorY(x, z, y);
      let m;
      const top = MV.find((M2) => x > M2.x0 - 0.15 && x < M2.x1 + 0.15 && z > M2.z0 - 0.15 && z < M2.z1 + 0.15 && y > M2.top - 0.35);
      if (top) m = 0.4 * (0.85 + 0.3 * vn2(x * 0.5, z * 0.5, 9));
      else if (onFloor && y < up + 0.2 && y > up - 0.2) m = (0.62 + 0.4 * smoothstep(0, 2.6, d)) * (0.87 + 0.3 * vn2(x * 0.24, z * 0.24, 3));
      else m = (1.08 - 0.5 * smoothstep(up + 0.6, H + up * 0.6, y)) * (0.82 + 0.34 * vn2(x * 0.4 + z * 0.4, y * 0.55, 5)) * (0.74 + 0.26 * smoothstep(0, 1.2, y - up));
      if (y < up - 0.25 && !top) m *= 0.55;   // (a floor's section under the cut-away: dark)
      let r = m, g = m, b = m;
      for (let qi = 0; qi < nG * 8; qi += 8) {
        const dx = x - G[qi], dy = (y - G[qi + 1]) * 0.8, dz = z - G[qi + 2], d2 = dx * dx + dy * dy + dz * dz, RR = G[qi + 3];
        if (d2 >= RR * RR) continue;
        const f = (1 - Math.sqrt(d2) / RR) ** 2 * G[qi + 4]; r += G[qi + 5] * f; g += G[qi + 6] * f; b += G[qi + 7] * f;
      }
      if (extra) { const e = extra(x, y, z); r *= e[0]; g *= e[1]; b *= e[2]; }
      Ca[i] *= r; Ca[i + 1] *= g; Ca[i + 2] *= b;
    }
  }
}

// ================================================================ fixtures on the rock
// the Project's survey line (S51): a rubber cable along the wall on iron pins, a caged bulb hanging off a short arm at
// each lamp. pts: the wall's points (room frame), lampAt: which of them hold a lamp, n: [nx, nz] the wall's way out
function surveyLine(k, pts, lampAt, n) {
  const cableM = MAT.paint('#26231f', 0.7), iron = MAT.iron();
  for (let i = 0; i < pts.length; i++) {
    const [x, y, z] = pts[i];
    k.add(rbox(0.1, 0.1, 0.05, 0.01), iron, x, y, z, Math.atan2(n[0], n[1]));
    if (i + 1 < pts.length) {
      // the cable hangs between two pins (three straight runs, a little slack)
      const [x2, y2, z2] = pts[i + 1], sag = 0.12, P0 = [x + n[0] * 0.05, y - 0.02, z + n[1] * 0.05], P3 = [x2 + n[0] * 0.05, y2 - 0.02, z2 + n[1] * 0.05];
      const P1 = P0.map((v, j) => v + (P3[j] - v) / 3 - (j === 1 ? sag : 0)), P2 = P0.map((v, j) => v + (P3[j] - v) * 2 / 3 - (j === 1 ? sag : 0));
      for (const [a, b] of [[P0, P1], [P1, P2], [P2, P3]]) {
        const v = new THREE.Vector3(b[0] - a[0], b[1] - a[1], b[2] - a[2]), len = v.length(), mid = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2];
        const g = new THREE.CylinderGeometry(0.014, 0.014, len, 5); g.applyQuaternion(new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), v.normalize()));
        k.add(g, cableM, ...mid);
      }
    }
    if (lampAt.includes(i)) {
      const ax = x + n[0] * 0.42, az = z + n[1] * 0.42;
      const arm = new THREE.CylinderGeometry(0.018, 0.018, 0.44, 5); arm.rotateX(Math.PI / 2);
      k.add(arm, iron, x + n[0] * 0.22, y + 0.02, z + n[1] * 0.22, Math.atan2(n[0], n[1]));
      k.add(cyl(0.008, 0.008, 0.22, 4), cableM, ax, y - 0.1, az);
      k.add(cyl(0.05, 0.05, 0.06, 8), MAT.paint('#3f7e8a', 0.5), ax, y - 0.23, az);   // (the Project's teal holder)
      k.add(sphere(0.07, 10, 8), MAT.glow('#fff1cf', '#ffc060', 1.6), ax, y - 0.31, az);
      for (const yy of [-0.26, -0.38]) k.add(torus(0.085, 0.006, 4, 12), iron, ax, y + yy, az, 0, { rx: Math.PI / 2 });
      for (let j = 0; j < 4; j++) k.add(cyl(0.005, 0.005, 0.14, 3), iron, ax + Math.cos(j * 1.57) * 0.085, y - 0.32, az + Math.sin(j * 1.57) * 0.085);
    }
  }
}
// a survey lamp knocked over long ago: its tripod on its side, one leg snapped, the glass broken, its cable coiled by it
function fallenLamp(k, x, y, z, ry) {
  k.at(x, y, z, ry, () => {
    const iron = MAT.iron(), teal = MAT.paint('#3f7e8a', 0.55);
    k.add(rbox(0.36, 0.28, 0.24, 0.03), teal, 0, 0.15, 0, 0, { rz: 1.35 });
    k.add(cyl(0.11, 0.11, 0.03, 12), MAT.flat('#2a2c2e', 0.3), 0.06, 0.17, 0.13, 0, { rx: Math.PI / 2 });
    for (let i = 0; i < 4; i++) k.add(rbox(0.05, 0.004, 0.03, 0.002), MAT.glass('#d8e8f0', 0.6), 0.3 + i * 0.07, 0.006, 0.25 - i * 0.05, i * 1.3);
    for (const [len, a] of [[1.25, 0.25], [1.25, -0.2], [0.55, 0.05]]) { const g = cyl(0.016, 0.016, len, 5); k.add(g, iron, -0.2 - Math.cos(a) * len / 2, 0.04, Math.sin(a) * len / 2, a, { rz: Math.PI / 2 }); }
    for (let i = 0; i < 4; i++) k.add(torus(0.2 - i * 0.012, 0.014, 4, 16), MAT.paint('#26231f', 0.7), 0.35, 0.015 + i * 0.026, -0.45, 0, { rx: Math.PI / 2 });
  });
  return { r: 0.55, top: 0.35 };
}
// a hanging lantern on an iron spike driven into the rock (S184): the spike, a hook, the lantern's frame, its warm glass
function spikeLantern(k, x, y, z, n) {
  const iron = MAT.iron(), ry = Math.atan2(n[0], n[1]);
  const spike = new THREE.CylinderGeometry(0.025, 0.012, 0.6, 5); spike.rotateX(Math.PI / 2);
  k.add(spike, iron, x + n[0] * 0.22, y, z + n[1] * 0.22, ry);
  hangLantern(k, x + n[0] * 0.5, y, z + n[1] * 0.5, ry);
}
// the lantern itself, hanging from a hook at (ax, y, az)
function hangLantern(k, ax, y, az, ry) {
  const iron = MAT.iron();
  k.add(torus(0.035, 0.008, 4, 8), iron, ax, y - 0.03, az, ry);
  k.at(ax, y - 0.36, az, ry, () => {
    k.add(rbox(0.2, 0.03, 0.2, 0.01), iron, 0, 0.24, 0); k.add(rbox(0.22, 0.03, 0.22, 0.01), iron, 0, -0.03, 0);
    k.add(cyl(0.001, 0.12, 0.1, 4), iron, 0, 0.3, 0, Math.PI / 4);
    for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) k.add(rbox(0.018, 0.26, 0.018, 0.004), iron, sx * 0.09, 0.11, sz * 0.09);
    k.add(rbox(0.15, 0.2, 0.15, 0.01), MAT.glow('#ffe2b0', '#ff9a3c', 1.25), 0, 0.11, 0);
  });
}

// ================================================================ S51: the spider cave
// Twelve years later: the spider is long gone (the cloud's fight brings what lives here now); its webs hang grey and torn
// in the corners and up the walls, its egg sacs in the end chamber split open and dry, the bones of what it ate lie at the
// walls with pale mushrooms grown over them. The Project's survey came down since the headland's mouth opened: a cable on
// iron pins along the west wall with caged bulbs (lit: the Project's line), its marks chalked on the rock (SB 7), one of its
// tripod lamps knocked over in the entrance chamber, the glass broken.
export function buildSpiderCave161(scene, physics) {
  const C = S51, { OX, OZ, UP } = C, FL = C.floors;
  const B0 = new RoomBuilder(scene, physics, C.id, C.AT.x, C.AT.z);
  const R = B0.room, B = framed(B0, -OX, -OZ, 'spidercave161');
  R.view = 12.5; R.follow = 0.65; R.music = 'cave';
  R.indoor = { sunDir: [0.42, 0.78, 0.46], sun: 0.5, hemi: 0.8 };
  const look = L165G_ON ? calmStone('s51', STONE51) : { rock: caveRock(), floor: caveFloor() };
  const S = caveShell(B0, B, C, look), k = S.k, crock = look.rock;
  const wall = (kind, at) => S.walls.find((w) => w.kind === kind && Math.abs(w.at - at) < 0.01 && true);
  const wW = S.walls.filter((w) => w.kind === 'left' && w.at === 0.8)[0], wL = wall('left', 1.8), wN = S.walls.find((w) => w.kind === 'back' && w.at === 2.6 && w.s0 > 10);

  // ---- the Project's survey line: along the west wall from the entrance chamber to the end chamber, lamps at three
  const pts = [], lampAt = [];
  for (const [s, lamp] of [[34.6, 0], [31.2, 1], [27.6, 0], [24.4, 1], [20.0, 0], [15.4, 1], [13.0, 0]]) { if (lamp) lampAt.push(pts.length); pts.push(S.wallPin(wW, s, UP + 2.55)); }
  surveyLine(k, pts, lampAt, [1, 0]);
  const pts2 = []; for (const s of [11.8, 9.0, 6.2, 3.6]) pts2.push(S.wallPin(wL, s, 2.4));
  surveyLine(k, pts2, [2], [1, 0]);
  const pts3 = []; for (const s of [12.4, 14.4]) pts3.push(S.wallPin(wN, s, 2.5));
  surveyLine(k, pts3, [0], [0, 1]);
  const lampPos = [...lampAt.map((i) => pts[i]), pts2[2], pts3[0]].map(([x, y, z], i) => [x + (i < 4 ? 0.42 : 0), y - 0.31, z + (i === 4 ? 0.42 : 0)]);
  // the chalk marks: SB 7 and an arrow on the rock by the flight, a tick by the alcove
  const chalk = (txt, w = 0.9) => MAT.map(canvasTex(160, 64, (c, W, H) => { c.clearRect(0, 0, W, H); c.strokeStyle = 'rgba(236,232,220,0.85)'; c.fillStyle = 'rgba(236,232,220,0.85)'; c.lineWidth = 4; c.font = 'bold 34px sans-serif'; c.fillText(txt, 8, 44); c.beginPath(); c.moveTo(112, 46); c.lineTo(150, 46); c.lineTo(138, 34); c.moveTo(150, 46); c.lineTo(138, 58); c.stroke(); }), 0.95, { transparent: true, depthWrite: false });
  { const [x, y, z] = S.wallPin(wL, 9.6, 1.6); k.add(plane(0.9, 0.36), chalk('SB 7'), x + 0.08, y, z, Math.PI / 2); }

  // ---- the entrance chamber: the fallen survey lamp, a web over the west wall, mushrooms and bones at its feet
  B.put(7.6, 32.6, 0.4, (kk) => fallenLamp(kk, 0, 0, 0, 0), { y: UP });
  for (const [x, z, sd] of [[1.35, 34.6, 3], [1.3, 28.4, 7], [9.9, 27.6, 11]]) mushrooms(k, x, UP, z, sd, 5);
  bones(k, 2.2, UP, 30.8, 5, 4, false);
  web(k, 1.0, UP + 3.4, 33.2, Math.PI / 2, 2.0, 0.1); web(k, 1.05, UP + 4.1, 29.6, Math.PI / 2, 1.6, -0.2);
  web(k, 1.5, UP + 1.0, 36.0, Math.PI / 4, 1.0, 0.3);
  // ---- the arena: nothing on its 14 × 14 m; webs high on the walls round it, bones and husks at the walls' feet only
  web(k, 1.1, UP + 4.4, 14.2, Math.PI / 4, 2.4, 0.2); web(k, 0.95, UP + 3.6, 18.4, Math.PI / 2, 1.8, 0.15); web(k, 0.95, UP + 4.6, 22.6, Math.PI / 2, 2.2, -0.1);
  web(k, 1.0, UP + 3.2, 25.9, Math.PI / 2, 1.3, 0.25);
  for (const [z, sd] of [[16.2, 21], [21.4, 23], [25.2, 25]]) { bone(k, 1.15, UP, z, Math.PI / 2 + hash2(z, 1, sd), 0.36); bone(k, 1.2, UP, z + 0.4, Math.PI / 2 + 0.6, 0.28); }
  // the mass's top over the end chamber: webs strung from it down to the flight's cheek
  web(k, 11.3, 2.3, 11.3, 0.3, 1.2, 0.9);
  // ---- the end chamber: the spider's lair: the split egg sacs on their pads, webs on the north wall and over the
  // alcove's shoulders, bones and a skull, mushrooms over them
  for (const [x, z, ry, s] of [[3.2, 4.2, 0.4, 1.1], [3.9, 4.9, 1.9, 0.9], [2.8, 5.4, 3.0, 1.0], [14.8, 4.2, 0.9, 1.0], [14.0, 3.6, 2.2, 0.85]]) husk(k, x, 0, z, ry, s);
  for (const [x, y, z, ry, s, rx] of [[2.6, 3.2, 3.2, Math.PI / 4, 2.6, 0.15], [4.6, 3.8, 2.75, 0, 2.2, 0.05], [15.0, 3.4, 3.4, -Math.PI / 4, 2.4, 0.2], [13.0, 4.2, 2.8, 0, 2.0, 0],
    [7.0, 2.4, 2.7, 0.3, 1.4, 0], [11.8, 2.6, 2.7, -0.3, 1.4, 0], [2.0, 2.6, 8.0, Math.PI / 2, 1.8, -0.1], [9.4, 4.0, 0.6, 0, 2.0, 0.05]]) web(k, x, y, z, ry, s, rx);
  bones(k, 6.2, 0, 4.0, 31, 6, true); bones(k, 13.0, 0, 7.4, 37, 4, false);
  // (LIFE-165 B6; ?life165g=old none) the old weaver's lair on the mass's top, out of his reach: a funnel of web, its
  // mouth to the gallery, a sheet over it, bones and a skull round it. This room's own pieces, merged with it (story/life165g.js)
  if (L165G_ON) { const x = 5.0, y = 2.0, z = 11.5;
    for (const [dx, dz, ry, s, rx, dy] of [[-1.2, 0.2, 0.9, 2.2, -0.2, 0.9], [1.3, 0.2, -0.9, 2.2, -0.2, 0.9], [0, -0.7, 0, 2.6, 0.1, 1.1], [-0.4, 0.4, 0.3, 1.6, -1.2, 0.35], [0.5, 0.4, -0.3, 1.6, -1.25, 0.35], [0, 1.05, 0, 1.6, 0.25, -0.15]])
      web(k, x + dx, y + dy, z + dz, ry, s, rx);
    k.add(new THREE.CircleGeometry(1.5, 12).rotateX(-Math.PI / 2), webM(), x, y + 0.03, z);
    for (const [dx, dz, ry] of [[-1.8, 0.1, 0.4], [1.9, -0.2, 2.1], [-0.9, -0.6, 1.2]]) bone(k, x + dx, y, z + dz, ry);
    skull(k, x + 1.4, y, z + 0.3, 2.2); }
  for (const [x, z, sd] of [[2.3, 9.6, 41], [5.6, 3.1, 43], [15.4, 8.8, 47], [12.6, 3.2, 49]]) mushrooms(k, x, 0, z, sd, 6);
  // ---- the alcove: a low ledge of rock across its back (the reward's place), its floor clear
  { const A = C.alcove.shelf;
    S.box(7.6, -0.8, 0.5, 11.2, A.y - 0.06, 1.2, crock);
    k.add(new THREE.BoxGeometry(3.5, 0.08, 0.75), look.floor, A.x, A.y - 0.04, 0.85);
    B.col(A.x, 0.85, 1.8, 0.38, A.y, { noStand: false }); }
  // rubble on the floors, off the paths and outside the arena (small enough to walk over)
  rubble(k, C, crock, 91, 110);

  // (DOORS-2412: nothing showed where the way out was: the ground goes on past its sill, and the day lies on the floor)
  if (DOORSCIT2412) nearWay(B0, { x: C.door.x - OX, y: C.door.y, z: C.door.z + 0.05 - OZ, w: C.door.w + 0.1, to: ['out', 'isle'], day: 0.62, reach: 4.2, along: 2.2 });
  // light: the survey's bulbs (warm), the mouth's day at the door
  for (const [x, y, z] of lampPos) B.light('#ffd9a0', 2.2, 10, x + 0.5, y - 0.2, z + 0.5);
  B.light('#fff0d8', 2.6, 8, C.door.x, UP + 2.4, C.door.z - 1.6);
  B.light('#cfd8e6', 1.6, 18, 8.4, 6.5, 19.6);   // (a cold fill high over the arena: the room reads end to end)
  B0.finish();
  bakeCave(B0, C, look, [...lampPos.map(([x, y, z]) => [x, y, z, 2.6, 0.2, [1.0, 0.72, 0.38]]), [C.door.x, UP + 1.0, C.door.z + 0.4, 3.2, 0.4, [1.0, 0.93, 0.8]]]);
  spotsOf(R, B, C);
  return { spidercave: R };
}

// rubble on the floors, off the paths (small enough to walk over), never in the arena or the alcove
function rubble(k, C, crock, seed, n0) {
  const FL = C.floors, A = C.arena, K = C.alcove, ax0 = A.x - A.hw, ax1 = A.x + A.hw, az0 = A.z - A.hd, az1 = A.z + A.hd;
  const W = Math.max(...Object.values(FL).map((r) => r.x1)), D = Math.max(...Object.values(FL).map((r) => r.z1));
  for (let i = 0, n = 0; i < 1200 && n < n0; i++) {
    const x = hash2(i, 4, seed) * W, z = hash2(i, 6, seed) * D;
    const r = Object.values(FL).find((q) => x > q.x0 + 0.35 && x < q.x1 - 0.35 && z > q.z0 + 0.35 && z < q.z1 - 0.35); if (!r) continue;
    if (x > ax0 - 0.2 && x < ax1 + 0.2 && z > az0 - 0.2 && z < az1 + 0.2) continue;
    if (Math.hypot(x - K.x, z - K.z) < 1.8 || Math.hypot(x - C.door.x, z - C.door.z) < 2.2) continue;
    const e = Math.min(x - r.x0, r.x1 - x, z - r.z0, r.z1 - z); if (e > 1.4 && hash2(i, 11, seed) < 0.8) continue;
    const sz = 0.06 + hash2(i, 7, seed) ** 2 * (e < 1.4 ? 0.22 : 0.1);
    k.add(rk(Math.floor(hash2(i, 8, seed) * 30), true), crock, x, r.y - 0.01, z, hash2(i, 9, seed) * 6, { sx: sz * (1 + hash2(i, 10, seed)), sy: sz * 0.75, sz }); n++;
  }
}
// the arena and the alcove in world metres, for the cloud (LIFE-165)
function spotsOf(R, B, C) {
  const A = C.arena, K = C.alcove;
  R.spots161m = { arena: { ...B.world(A.x, A.z), y: A.y, hw: A.hw, hd: A.hd }, alcove: { ...B.world(K.x, K.z), y: K.y, shelf: { ...B.world(K.shelf.x, K.shelf.z), y: K.shelf.y } } };
}

// ================================================================ the mouths outdoors
// MOUTHS: where each cave opens (x, z: the mouth's sill, world metres on Citadel, Desert Island's own metres for the
// desert; ry: the way it faces, 0 = +z). The spider cave: on the headland east of the fort, facing west back toward the
// fort's east wall (the strip from the asylum hut round the inlet leads to it). The monster room: in the dome rock behind
// the Hacienda, facing west over the sandy hollow at its foot.
export const MOUTHS = {
  spidercave: { x: -7.75, z: -78.5, ry: -1.309, region: undefined, room: 'spidercave', out: 'cave51-out', tone: '#aaa59d', sand: false },
  monsterroom: { x: 29.0, z: -97.0, ry: -Math.PI / 2, region: 'desert', room: 'monsterroom', out: 'cave184-out', tone: '#d3b894', sand: true },
};
// local (u across, v out of the mouth) → world
const mouthAt = (m, u, v, o = { x: 0, z: 0 }) => ({ x: o.x + m.x + u * Math.cos(m.ry) + v * Math.sin(m.ry), z: o.z + m.z - u * Math.sin(m.ry) + v * Math.cos(m.ry) });

// a crag of the island's own rock (cliffs.js's way: each piece a chunk between a bottom ring and a narrower top ring,
// flat facets, each its own few per cent of tone; drawn with the island's cliff material where there is one, so its
// stone runs on from the rock faces round it). P: pieces in the mouth's frame { u, v, a (half-width across), b (half-
// depth), yt (top over the sill), yb (foot; default under the ground), sc (the top ring's scale), lean, rot, n }
function cragGeo(P, m, o, y0, physics, seed) {
  const pos = [], uv = [], col = [];
  let s = seed >>> 0; const hr = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const W = (u, v, y) => { const p = mouthAt(m, u, v, o); return [p.x, y, p.z]; };
  const gAt = (x, z, y) => physics.groundAt(x, z, y + 4);
  for (const p of P) {
    const tone = 0.88 + hr() * 0.12, nS = p.n || 6, turn = (p.rot || 0) + (hr() - 0.5) * 0.5;
    const ring = (n, a, b) => {
      const R = [];
      for (let k = 0; k < n; k++) {
        const th = (2 * Math.PI * k) / n + (hr() - 0.5) * (2 * Math.PI / n) * 0.4, rr = 1 + (hr() - 0.5) * 0.12;
        const su = Math.cos(th) * a * rr, sv = Math.sin(th) * b * rr;
        R.push([su * Math.cos(turn) - sv * Math.sin(turn), su * Math.sin(turn) + sv * Math.cos(turn)]);
      }
      return R;
    };
    const RB = ring(Math.max(5, nS - 1), p.a, p.b), RT = ring(nS, p.a * (p.sc ?? 0.78), p.b * (p.sc ?? 0.78));
    const [lu, lv] = p.lean || [0, 0];
    let yb = p.yb;
    if (yb == null) { yb = 1e9; for (const [a, b] of RB) { const q = W(p.u + a, p.v + b, 0); yb = Math.min(yb, gAt(q[0], q[2], y0 + 6) - y0); } yb = Math.max(yb - 0.35, p.deep ? -7 : -1.6); }
    const peak = Math.floor(hr() * nS);
    // (on a slope each foot corner sits just under the ground where it is, not all at the lowest: no wedge of rock
    //  standing out of the slope below a piece; a jamb in a cliff's face goes down level to the foot of the cliff)
    const B = RB.map(([a, b]) => { if (p.yb != null || p.deep) return W(p.u + a, p.v + b, y0 + yb); const q = W(p.u + a, p.v + b, 0); return W(p.u + a, p.v + b, Math.max(y0 + yb, gAt(q[0], q[2], y0 + 6) - 0.35)); });
    const T = RT.map(([a, b], k) => W(p.u + lu + a, p.v + lv + b, y0 + p.yt - (k === peak ? -0.12 : hr() * (p.flat ? 0.05 : 0.3))));
    const cx = B.concat(T).reduce((q, w) => [q[0] + w[0], q[1] + w[1], q[2] + w[2]], [0, 0, 0]).map((v) => v / (B.length + T.length));
    const tri = (A, Bv, C) => {
      const ux = Bv[0] - A[0], uy = Bv[1] - A[1], uz = Bv[2] - A[2], vx = C[0] - A[0], vy = C[1] - A[1], vz = C[2] - A[2];
      let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz); if (l < 1e-6) return;
      nx /= l; ny /= l; nz /= l;
      const mx = (A[0] + Bv[0] + C[0]) / 3 - cx[0], my = (A[1] + Bv[1] + C[1]) / 3 - cx[1], mz = (A[2] + Bv[2] + C[2]) / 3 - cx[2];
      if (nx * mx + ny * my + nz * mz < 0) { [Bv, C] = [C, Bv]; ny = -ny; }
      const sh = Math.min(1.1, Math.max(0.78, 0.94 + ny * 0.14)) * tone * (0.96 + hr() * 0.08);
      for (const q of [A, Bv, C]) { pos.push(q[0], q[1], q[2]); uv.push(Math.max(0, q[1] - gAt(q[0], q[2], q[1])), 0); col.push(sh, sh * 0.99, sh * 1.01); }
    };
    // the sides: each bottom corner to the nearest top corners round the ring (both rings run the same way round)
    const nB = B.length, nT = T.length, ang = (q, c) => Math.atan2(q[2] - c[2], q[0] - c[0]);
    const cB = B.reduce((q, w) => [q[0] + w[0] / nB, 0, q[2] + w[2] / nB], [0, 0, 0]), cT = T.reduce((q, w) => [q[0] + w[0] / nT, 0, q[2] + w[2] / nT], [0, 0, 0]);
    const a0 = ang(B[0], cB), rel = (q, c) => (ang(q, c) - a0 + 4 * Math.PI) % (2 * Math.PI);
    const SB = B.map((q) => [q, rel(q, cB)]).sort((x, y) => x[1] - y[1]), ST = T.map((q) => [q, rel(q, cT)]).sort((x, y) => x[1] - y[1]);
    const aB = (i) => SB[i % nB][1] + (i >= nB ? 2 * Math.PI : 0), aT = (j) => ST[j % nT][1] + (j >= nT ? 2 * Math.PI : 0);
    for (let i = 0, j = 0; i < nB || j < nT;) {
      if (j >= nT || (i < nB && aB(i + 1) <= aT(j + 1))) { tri(SB[i % nB][0], ST[j % nT][0], SB[(i + 1) % nB][0]); i++; }
      else { tri(SB[i % nB][0], ST[j % nT][0], ST[(j + 1) % nT][0]); j++; }
    }
    for (let k = 1; k < nT - 1; k++) tri(ST[0][0], ST[k][0], ST[k + 1][0]);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  g.computeVertexNormals();
  // (the normals smoothed over each corner, as rockdepth.js's rockFoot does for the cliffs: the stone's projections
  //  blend across an edge; the light keeps the flat facets)
  const Pa = g.attributes.position, N = g.attributes.normal, key = (i) => Math.round(Pa.getX(i) * 1000) + ',' + Math.round(Pa.getY(i) * 1000) + ',' + Math.round(Pa.getZ(i) * 1000), S = new Map();
  for (let i = 0; i < Pa.count; i++) { const q = key(i), e = S.get(q) || [0, 0, 0]; e[0] += N.getX(i); e[1] += N.getY(i); e[2] += N.getZ(i); S.set(q, e); }
  for (let i = 0; i < Pa.count; i++) { const e = S.get(key(i)), l = Math.hypot(...e) || 1; N.setXYZ(i, e[0] / l, e[1] / l, e[2] / l); }
  return g;
}

// the island's cliff rocks' material (world.js: the cliffs' tile, its depth shader), found once; else our own rock
function islandRock(game, tone) {
  const R = game.world?.root;
  if (R && game.world._c161mRock === undefined) {
    let mat = null; R.traverse((o) => { if (!mat && o.isMesh && o.name === 'cliffRocks') mat = o.material; });
    if (!mat) R.traverse((o) => { if (!mat && o.isMesh && o.material?.userData?.rd1612) mat = o.material; });
    game.world._c161mRock = mat;
  }
  return game.world?._c161mRock || rockMat(tone);
}

// the mouth: a crag of the island's rock with a dark way in at its foot, rough jambs and a lintel round it, a worn sill
// and the first steps going down into the dark; a survey stake by the spider cave's (the Project's, as inside), a cairn
// by the monster room's
function buildMouth(parent, physics, m, o, rock) {
  const grp = new THREE.Group(); grp.name = 'cave161m-' + m.room; parent.add(grp);
  // (the sill's height: the ground just before the mouth)
  const c = mouthAt(m, 0, 0, o), f = mouthAt(m, 0, 0.9, o), y0 = physics.groundAt(f.x, f.z, 60);
  const gnd = (u, v) => { const p = mouthAt(m, u, v, o); return physics.groundAt(p.x, p.z, y0 + 8) - y0; };
  // (in a slope rising into the rock, the dark starts where the slope meets it: the opening and the rock round it stand
  //  that much higher, the slope its floor going in)
  const rise = Math.max(0, gnd(0, -0.6));
  const k = new Kit(grp), dark = MAT.flat('#0a0908', 0.95), dim = MAT.flat('#25221f', 0.95);
  const cols = [];
  k.at(c.x, y0, c.z, m.ry, () => {
    // the throat: the dark just inside the jambs, the first step going down into it
    if (WAYSIN2312) { const w = putWayIn(grp, { w: 2.5, h: 2.5 + Math.min(0.5, rise), head: 'cave', cave: true, lamp: null, wall: m.sand ? '#8d7d68' : '#77726c', floor: m.sand ? '#c9a468' : '#6f6a62', depth: 4.5 }, c.x, y0 + rise - 0.06, c.z, m.ry); w.translateZ(-0.5); }
    else k.add(new THREE.PlaneGeometry(2.0, 3.0), dark, 0, 1.0 + rise, -0.55);
    if (m.sand || !DOORSCIT2412) k.add(rbox(1.8, 0.5, 0.32, 0.04), dim, 0, -0.5, -0.38);   // (DOORS-2412: before the passage it lay across the way in like a dark plank)
    if (!m.sand) {
      // the Project's survey stake: a post with a teal band and a white tag, its cable running into the mouth
      const g = gnd(1.5, 1.35);
      k.add(cyl(0.04, 0.045, 1.25, 6), MAT.wood('dark'), 1.5, g + 0.5, 1.35, 0, { rz: 0.06 });
      k.add(cyl(0.048, 0.048, 0.12, 6), MAT.paint('#3f7e8a', 0.5), 1.53, g + 1.02, 1.35);
      k.add(rbox(0.16, 0.1, 0.01, 0.004), MAT.paint('#e8e4d8', 0.8), 1.53, g + 0.85, 1.4, 0, { rz: 0.1 });
      for (let i = 0; i < 3; i++) { const u = 1.3 - i * 0.4, v = 1.05 - i * 0.42; k.add(cyl(0.014, 0.014, 0.62, 5), MAT.paint('#26231f', 0.7), u, Math.max(0.03, gnd(u, v) + 0.03), v, Math.atan2(-0.4, -0.42), { rx: Math.PI / 2 }); }
    }
  });
  k.flush();
  // the crag: the jambs, the lintel over them, the mass behind and its shoulders, a crown; the sill; stones at its foot
  const P = [
    { u: -1.62, v: -0.3, a: 0.62, b: 0.85, yt: 2.75, sc: 0.8, lean: [0.12, 0], rot: 0.15, deep: true },
    { u: 1.67, v: -0.25, a: 0.66, b: 0.9, yt: 2.85, sc: 0.8, lean: [-0.1, 0], rot: -0.2, deep: true },
    { u: 0.05, v: -0.45, a: 2.25, b: 0.62, yb: 2.3, yt: 3.15, sc: 0.88, rot: 0.05, n: 7 },
    { u: 0.2, v: -2.7, a: 3.1, b: 1.9, yt: 3.7, sc: 0.66, rot: 0.1, n: 7, deep: true },
    { u: -2.55, v: -1.4, a: 0.95, b: 1.15, yt: 2.3, sc: 0.7, rot: 0.5 },
    { u: 2.65, v: -1.5, a: 1.0, b: 1.1, yt: 2.1, sc: 0.7, rot: -0.4 },
    { u: 0.7, v: -1.9, a: 1.35, b: 1.0, yb: 2.9, yt: 3.95, sc: 0.68, rot: 0.7 },
    { u: -2.4, v: -3.4, a: 1.0, b: 1.1, yt: 2.6, sc: 0.7, rot: 0.9 },
    { u: 2.6, v: -3.5, a: 1.1, b: 1.0, yt: 2.4, sc: 0.7, rot: -0.7 },
    { u: 0, v: 0.25, a: 1.15, b: 0.5, yb: -0.6, yt: 0.0, sc: 0.96, flat: true, rot: 0, n: 6 },
    { u: -2.35, v: 0.45, a: 0.4, b: 0.35, yt: 0.4, sc: 0.65 }, { u: 2.5, v: 0.55, a: 0.33, b: 0.3, yt: 0.3, sc: 0.6 },
    { u: -2.9, v: -0.3, a: 0.45, b: 0.42, yt: 0.55, sc: 0.65 }, { u: 3.0, v: -0.4, a: 0.42, b: 0.45, yt: 0.5, sc: 0.6 },
  ];
  for (const p of P) if (!p.flat && p.v < 0.2 && p.a > 0.6) { p.yt += rise; if (p.yb != null) p.yb += rise; }
  if (m.sand) for (const p of P) { if (p.deep) p.deep = false; if (p === P[0] || p === P[1]) { p.v -= 0.3; p.b = 0.62; } }
  if (m.sand) for (let i = 0; i < 3; i++) P.push({ u: -1.8, v: 1.7, a: 0.36 - i * 0.07, b: 0.3 - i * 0.05, yb: gnd(-1.8, 1.7) - 0.05 + i * 0.17, yt: gnd(-1.8, 1.7) + 0.12 + i * 0.17, sc: 0.85, flat: true, rot: i * 1.1 });
  if (!m.sand && DOORSCIT2412) P.push({ u: 0, v: -0.42, a: 1.25, b: 0.34, yb: -0.8, yt: rise + 0.02, sc: 0.97, flat: true, rot: 0, n: 6 });   // (DOORS-2412: the sill goes on to the passage's own floor, no strip of grass between)
  // (a piece whose ground falls away under it, over a cliff's edge or the sea, is left out: no rock hangs in the air; the
  //  jambs and the mass behind go down to the ground however far it falls, a mouth in a cliff's face)
  const keep = P.filter((p) => p.yb != null || p.deep || (gnd(p.u, p.v) > -1.2 && (p.yt > 0.6 || Math.abs(gnd(p.u, p.v)) < 0.45)));
  for (const p of keep) if (p.yb == null && !p.flat) p.yt = Math.max(p.yt, gnd(p.u, p.v) + Math.min(0.6, p.yt));
  const mesh = new THREE.Mesh(cragGeo(keep, m, o, y0, physics, m.room === 'spidercave' ? 51 : 184), rock);
  mesh.name = 'cave161m-crag'; mesh.castShadow = true; mesh.receiveShadow = true; grp.add(mesh);
  // colliders: the jambs, the crag; the opening and the sill free, the dark beyond a wall
  const up = m.region === 'desert' && FIX2312('crag') ? rise + 0.3 : 0;   // (DESERTFIX-2312: as high as the rock is drawn)
  const box = (u, v, hw, hd, top) => { const p = mouthAt(m, u, v, o); cols.push(physics.add({ type: 'box', x: p.x, z: p.z, hw, hd, rot: m.ry, top: y0 + top, noStand: true })); };
  const cyl_ = (u, v, r, top) => { const p = mouthAt(m, u, v, o); cols.push(physics.add({ type: 'cyl', x: p.x, z: p.z, r, top: y0 + top, noStand: true })); };
  cyl_(-1.62, -0.3, 0.7, 2.7 + up); cyl_(1.67, -0.25, 0.72, 2.8 + up);
  box(0.2, -2.9, 3.6, 1.6, 3.6 + up); box(-2.55, -1.4, 0.9, 1.0, 2.2 + up); box(2.65, -1.5, 0.95, 1.0, 2.0 + up);
  box(0, -0.75, 1.1, 0.12, 3.0 + up);
  if (up) box(0.05, -1.1, 1.8, 0.35, 3.0 + up);   // (the lintel's mass between the dark and the crag: no pocket)
  { const p = mouthAt(m, 0, 0.25, o); cols.push(physics.add({ type: 'box', x: p.x, z: p.z, hw: 1.1, hd: 0.45, rot: m.ry, top: y0 })); }
  if (m.sand) cyl_(-1.8, 1.7, 0.35, 0.7); else cyl_(1.5, 1.35, 0.1, 1.2);
  return { grp, y0, cols };
}

// the island's small scattered pieces (its batched stones and scrub) standing in the mouth's way in or in its rock: left
// out, as world.js's cut leaves the cliff rocks out where masonry stands
function clearScatter(root, m, o) {
  const M4 = new THREE.Matrix4(), v = new THREE.Vector3(), c = Math.cos(m.ry), s = Math.sin(m.ry);
  root.updateMatrixWorld(true);
  root.traverse((ob) => {
    if (!ob.isBatchedMesh || ob.name !== 'lodBatch') return;
    const n = ob.instanceCount ?? 0;
    for (let i = 0; i < n; i++) {
      try { ob.getMatrixAt(i, M4); } catch { continue; }
      v.setFromMatrixPosition(M4).applyMatrix4(ob.matrixWorld);
      const dx = v.x - o.x - m.x, dz = v.z - o.z - m.z, u = dx * c - dz * s, w = dx * s + dz * c;
      if (u > -3 && u < 3 && w > -2.2 && w < 2.4) { try { ob.setVisibleAt(i, false); } catch { /* (an id the batch no longer holds) */ } }
    }
  });
}

// the doors into the two caves (story/index.js doors()): each mouth drawn the first time its island is there
export function cave161mDoors(game) {
  if (!ROOMS161) return [];
  const out = [], P = game.physics;
  const W = game.world;
  if (W?.root) {
    if (!W._c161m) { W._c161m = buildMouth(W.root, P, MOUTHS.spidercave, { x: 0, z: 0 }, islandRock(game, MOUTHS.spidercave.tone)); clearScatter(W.root, MOUTHS.spidercave, { x: 0, z: 0 }); }
    const m = MOUTHS.spidercave, d = mouthAt(m, 0, -0.35);
    out.push({ x: d.x, z: d.z, r: 0.85, room: m.room, y: W._c161m.y0, yTol: 1.6 });
  }
  const D = game.regions?.built?.('desert');
  if (D?.group) {
    const o = D.group.position, m = MOUTHS.monsterroom;
    if (!D._c161m) { const g = new THREE.Group(); g.name = 'cave161m-desert'; g.position.set(-o.x, -o.y, -o.z); D.group.add(g); D._c161m = buildMouth(g, P, m, o, islandRock(game, m.tone)); clearScatter(D.group, m, o); }
    const d = mouthAt(m, 0, -0.35, o);
    out.push({ region: 'desert', x: d.x, z: d.z, r: 0.85, room: m.room, y: D._c161m.y0, yTol: 1.6 });
  }
  return out;
}
// where the caves' ways out land: before the mouth, facing away from it (answered with or without the switch: a save
// made inside comes out where the mouth would be)
export function cave161mExit(to, game) {
  if (to === 'cave51-out') { const m = MOUTHS.spidercave, p = mouthAt(m, 0, 1.6); return { x: p.x, z: p.z, a: m.ry }; }
  if (to === 'cave184-out') { const m = MOUTHS.monsterroom, o = game.rooms.desert.group.position, p = mouthAt(m, 0, 2.2, o); return { room: 'desert', x: p.x, z: p.z, a: m.ry }; }
  return null;
}

// ================================================================ S184: the monster room
// Twelve years later: the spell was learnt here twelve years ago; the ice that barred the way to it melted long ago, and
// its pale glassy stubs still stand where the barriers stood, round the alcove and the statue's niche (a cold glimmer left
// in them); the statue in its niche has lost its head (it lies on the plinth at its feet); the two skeletons of S184 have
// fallen apart, one in the corner north-east, one on the west ledge with a burnt-out lantern; sand has blown in down the
// way in and lies in drifts along its walls; the Project's survey came this far too and left lanterns on iron spikes in the
// rock (lit), a coil of rope by the way in.
export function buildMonsterRoom161(scene, physics) {
  const C = S184, { OX, OZ, UP, WL } = C, FL = C.floors;
  const B0 = new RoomBuilder(scene, physics, C.id, C.AT.x, C.AT.z);
  const R = B0.room, B = framed(B0, -OX, -OZ, 'monsterroom161');
  R.view = 13; R.follow = 0.65; R.music = 'cave';
  R.indoor = { sunDir: [0.42, 0.78, 0.46], sun: 0.5, hemi: 0.8 };
  const look = L165G_ON ? calmStone('s184', STONE184) : { rock: rockMat('#cabfae'), floor: M('r161m_floor184', () => { const m = new THREE.MeshStandardMaterial({ map: floorTex('#857664', 'rgba(60,42,26,0.4)', 'r161m184'), color: '#efe8dc', vertexColors: true, flatShading: true, roughness: 0.93 }); m.userData.tile = 4.5; m.userData.rockSet = true; return m; }) };
  const S = caveShell(B0, B, C, look), k = S.k, crock = look.rock;
  const wallBy = (kind, at, s) => S.walls.find((w) => w.kind === kind && Math.abs(w.at - at) < 0.01 && s >= w.s0 && s <= w.s1);

  // ---- the statue in its niche: a crouched horned beast of stone on a plinth, its head broken off at its feet
  { const st = L165G_ON ? crock : rockMat('#d6ccbc'), x0 = 15.4, x1 = 19.0, z0 = 0.6, z1 = 2.4, cx = (x0 + x1) / 2, top = UP + 0.5;
    S.box(x0, UP - 0.1, z0, x1, top, z1, crock); k.add(new THREE.BoxGeometry(x1 - x0 + 0.1, 0.08, z1 - z0 + 0.1), look.floor, cx, top - 0.02, (z0 + z1) / 2);
    B.col(cx, (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2 + 0.05, top + 2.6, { noStand: true });
    k.at(cx, top, 1.35, 0, () => {
      k.add(sphere(0.8, 12, 9), st, 0, 0.75, -0.15, 0, { sx: 1.05, sy: 0.85, sz: 0.85 });           // the haunches
      k.add(sphere(0.62, 12, 9), st, 0, 1.45, 0.15, 0, { sx: 1.0, sy: 1.05, sz: 0.8 });             // the chest
      for (const s of [-1, 1]) { k.add(rbox(0.26, 1.0, 0.3, 0.06), st, s * 0.42, 0.5, 0.45, 0, { rx: -0.08 }); k.add(rbox(0.34, 0.14, 0.42, 0.04), st, s * 0.42, 0.07, 0.55); }   // the forelegs, the paws
      k.add(cyl(0.3, 0.36, 0.3, 9), st, 0, 2.05, 0.2);                                               // the neck, broken off
      for (let i = 0; i < 5; i++) k.add(rk(i + 3, true), crock, (hash2(i, 1, 7) - 0.5) * 0.4, 2.2, 0.2 + (hash2(i, 2, 7) - 0.5) * 0.3, i, { sx: 0.08, sy: 0.05, sz: 0.08 });
    });
    // the head on the plinth by the paws, on its side: a heavy snout, two horns
    k.at(cx + 1.1, top, 1.95, 0.7, () => {
      k.add(rbox(0.62, 0.55, 0.7, 0.1), st, 0, 0.3, 0, 0, { rz: 1.2 });
      k.add(rbox(0.4, 0.36, 0.36, 0.08), st, 0.18, 0.22, 0.45, 0, { rz: 1.2 });
      for (const s of [-1, 1]) k.add(cyl(0.001, 0.08, 0.5, 6), st, -0.2 + s * 0.05, 0.3 + s * 0.22, -0.2, 0, { rz: 1.2 + s * 0.5, rx: -0.4 });
    }); }

  // ---- the spell's ice, melted twelve years ago: pale glassy stubs where its barriers stood (round the alcove's mouth
  // and the niche), a cold glimmer in them
  const iceM = MAT.glow('#bcd8e2', '#4f8fa8', 0.35);
  const stubs = [[10.3, 2.15], [10.3, 1.45], [13.3, 2.1], [13.3, 1.4], [15.15, 2.25], [19.25, 2.25], [9.75, 2.1]];
  for (const [i, [x, z]] of stubs.entries()) for (let j = 0; j < 3; j++) {
    const h = 0.18 + hash2(i, j, 5) * 0.42, r = 0.06 + hash2(i, j, 6) * 0.06;
    k.add(cyl(r * 0.7, r, h, 6), iceM, x + (j - 1) * 0.12, UP + h / 2, z + (hash2(i, j, 7) - 0.5) * 0.14, i + j);
  }
  // ---- the alcove: a ledge of rock across its back (the reward's place), its floor clear
  { const A = C.alcove.shelf;
    S.box(10.2, UP - 0.1, 0.4, 13.4, A.y - 0.06, 1.1, crock);
    k.add(new THREE.BoxGeometry(3.1, 0.08, 0.72), look.floor, A.x, A.y - 0.04, 0.75);
    B.col(A.x, 0.75, 1.6, 0.36, A.y); }

  // ---- the lanterns on iron spikes: M's west wall, its north wall, the corridor, the ledge, the way in
  const wM = wallBy('left', 9.1, 6), wMN = wallBy('back', 2.4, 21), wSK = wallBy('back', 0.4, 26), wW = wallBy('left', 0.6, 20), wS = wallBy('left', 22.6, 33);
  const lan = [[wM, 4.6, UP + 2.6], [wM, 11.2, UP + 2.6], [wMN, 21.6, UP + 2.6], [wSK, 27.0, 2.6], [wW, 21.0, WL + 2.4], [wS, 33.4, 2.4]];
  const lampPos = [];
  for (const [w, s, y] of lan) {
    const p = S.wallPin(w, s, y), n = w.kind === 'back' ? [0, 1] : [1, 0];
    spikeLantern(k, p[0], p[1], p[2], n);
    lampPos.push([p[0] + n[0] * 0.5, p[1] - 0.25, p[2] + n[1] * 0.5]);
  }
  // the cavern's middle has no wall near: a lantern on a crook post driven into the floor by the flight from the arena
  { const x = 19.4, z = 19.6, iron = MAT.iron();
    k.add(cyl(0.035, 0.05, 2.6, 6), iron, x, 1.3, z); k.add(cyl(0.12, 0.16, 0.12, 8), crock, x, 0.05, z);
    const arm = new THREE.CylinderGeometry(0.025, 0.025, 0.5, 5); arm.rotateZ(Math.PI / 2); k.add(arm, iron, x + 0.25, 2.6, z);
    hangLantern(k, x + 0.48, 2.62, z, Math.PI / 2);
    B.ccol(x, z, 0.12, 2.7, { noStand: true }); lampPos.push([x + 0.5, 2.36, z]); }

  // ---- the skeletons' corner (north-east): one fallen apart; the west ledge: the other, a burnt-out lantern by it
  bones(k, 27.4, 0, 2.2, 61, 6, true); bones(k, 3.2, WL, 24.6, 67, 5, true);
  k.at(4.4, WL, 23.6, 0.6, () => { const iron = MAT.iron(); k.add(rbox(0.2, 0.26, 0.2, 0.01), iron, 0, 0.1, 0, 0, { rz: 1.5 }); k.add(rbox(0.15, 0.2, 0.15, 0.01), MAT.flat('#3a3530', 0.4), 0, 0.1, 0, 0, { rz: 1.5 }); });
  for (const [x, z, sd] of [[1.6, 15.4, 3], [2.0, 20.4, 5]]) { bone(k, x, WL, z, sd, 0.4); bone(k, x + 0.3, WL, z + 0.2, sd + 1, 0.3); }
  // the cavern: bat-bones and droppings (LBA2's bats), a few bones at the rock's feet
  for (const [x, z, sd] of [[12.0, 20.0, 71], [28.4, 24.0, 73], [10.2, 28.6, 77]]) { bone(k, x, 0, z, sd, 0.34); bone(k, x + 0.25, 0, z + 0.3, sd * 2, 0.26); }
  // ---- the way in: sand blown down it in drifts along the walls, a coil of rope on an iron ring
  // (the drifts: the floor's own worn stone texture under a sand tint, one family with it; ?life165g=old the old sand)
  const sandM = L165G_ON ? M('r161m_calmsand', () => { const m = new THREE.MeshStandardMaterial({ map: look.floor.map, color: '#e9d6b0', roughness: 1, flatShading: true }); m.name = 'r161m_calmsand'; m.userData.tile = 3; return m; }) : M('r161m_sand', () => { const m = new THREE.MeshStandardMaterial({ map: floorTex('#c2a67c', 'rgba(110,84,52,0.22)', 'r161msand'), color: '#bfae92', roughness: 1, flatShading: true }); m.userData.tile = 3; return m; });
  const DRIFT = [[23.2, 35.0, 0.8, 2.2, 0.22], [26.8, 34.2, 0.7, 2.6, 0.2], [23.4, 31.6, 0.7, 1.6, 0.14], [25.0, 36.0, 1.6, 0.6, 0.12], [27.0, 30.9, 0.9, 1.2, 0.12]];
  // (DOORS-2312: nothing showed where the way out was: the sand goes on past it into the day, and the day lies on the floor)
  { const over = (x, z) => { let y = 0; for (const [a, b, sx, sz, h] of DRIFT) { const q = hash2(a, b, 1) * 2, dx = x + OX - a, dz = z + OZ - b, u = (dx * Math.cos(q) - dz * Math.sin(q)) / sx, v = (dx * Math.sin(q) + dz * Math.cos(q)) / sz, e = 1 - u * u - v * v; if (e > 0) y = Math.max(y, -0.03 + h * 0.8 * Math.sqrt(e)); } return y; };
    nearWay(B0, { x: C.door.x - OX, z: C.door.z + 0.05 - OZ, w: C.door.w + 0.1, to: ['out', 'desert'], day: 0.62, reach: 4.2, along: 2.2, floor: over }); }
  for (const [x, z, sx, sz, h] of DRIFT)
    k.add(new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), sandM, x, -0.03, z, hash2(x, z, 1) * 2, { sx, sy: h * 0.8, sz });
  // (LIFE-165 B7; ?life165g=old none) the sand-horn's crater in the low cavern: a rim of drifts round a dark hollow,
  // bones in it, a shed horn tip by it. This room's own pieces, merged with it (story/life165g.js)
  if (L165G_ON) { const x = 13.2, z = 23.6;
    for (let i = 0; i < 7; i++) { const a = i / 7 * Math.PI * 2; k.add(new THREE.SphereGeometry(1, 14, 5, 0, Math.PI * 2, 0, Math.PI / 2), sandM, x + Math.cos(a) * 1.25, -0.03, z + Math.sin(a) * 1.25, a, { sx: 0.55, sy: 0.22, sz: 0.4 }); }
    k.add(new THREE.CircleGeometry(1.15, 14).rotateX(-Math.PI / 2), MAT.paint('#8f7658', 0.85), x, 0.015, z);
    for (const [dx, dz, ry] of [[-0.5, 0.3, 0.5], [0.4, -0.4, 1.9], [0.2, 0.6, 2.8]]) bone(k, x + dx, 0, z + dz, ry, 0.4);
    k.add(cyl(0.001, 0.09, 0.62, 6), MAT.paint('#e4d6bc', 0.85), x + 1.9, 0.1, z - 0.9, 0.6, { rz: 1.45 }); }
  { const p = S.wallPin(wS, 34.4, 1.2); k.add(torus(0.07, 0.014, 5, 10), MAT.iron(), p[0] + 0.05, p[1], p[2], Math.PI / 2);
    for (let i = 0; i < 4; i++) k.add(torus(0.22 - i * 0.015, 0.025, 5, 16), MAT.paint('#a8875a', 0.95), p[0] + 0.45, 0.03 + i * 0.045, p[2] + 0.2, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.022, 0.022, 1.2, 5), MAT.paint('#a8875a', 0.95), p[0] + 0.25, 0.62, p[2] + 0.1, 0, { rz: 0.35 }); }
  // the corridor and the cavern: rubble (off the paths, never in the arena or the alcove)
  rubble(k, C, crock, 93, 160);

  // light: the lanterns (warm), the stubs' cold glimmer by the alcove, the day at the way in
  for (const [x, y, z] of lampPos) B.light('#ffcf8a', 2.1, 10, x + 0.45, y - 0.2, z + 0.45);
  B.light('#bfe2ef', 1.4, 6, 11.8, UP + 1.2, 1.6);
  B.light('#fff0d8', 2.6, 8, C.door.x, 2.4, C.door.z - 1.6);
  B.light('#d8dce6', 1.5, 22, 16.7, 7.0, 10.0);   // (a cold fill high over the arena)
  B0.finish();
  bakeCave(B0, C, look, [...lampPos.map(([x, y, z]) => [x, y, z, 2.6, 0.2, [1.0, 0.7, 0.36]]), [C.door.x, 1.0, C.door.z + 0.4, 3.2, 0.4, [1.0, 0.93, 0.8]], [11.8, UP + 0.4, 1.4, 2.4, 0.25, [0.5, 0.85, 1.0]]]);
  spotsOf(R, B, C);
  return { monsterroom: R };
}

// (WARDCAVE-2212, wardcave2212.js: the islet's cave uses this helper)
export { framed };
