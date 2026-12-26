// #68 stages 1–2 (docs/lba-maturity/PRINCIPAL-68-PLAN.he.md; PRINCIPAL-68.md "Stages 1–2: the kits placed, details and
// night"): Principal Island dressed with the two Blender kits (ORDER-122's 29 pieces, ORDER-126's embassy, the link to
// Sunbridge, the water project and the warm lanterns), its streets, gardens, interiors and its night. Only behind
// ?principal68=1; `&p68s2=old` leaves the island as stage 1 built it (the A/B).
//   outside   the kits' lanterns in place of the blockout's lamp posts, and more of them (street and wall); Zeelich's
//             embassy at the quay's east end (a house of the kit's own language, its forecourt fenced, the gate sign, the
//             fountain, the flag); the Sunbridge boards and the Project's crates on the quay; the fish stall, the net rack,
//             life rings, a sailing boat and rowing boats; benches, a table outside the tavern, a dry tap in the square;
//             the heat column and its pipe run (a broken joint) at the Library; the valve panel, the hatch and the
//             chimney pipes at FunFrock's headquarters; trees, hedged beds and flowers in the Library's gardens; crop
//             beds, a market corner and trees on the old grounds; washing lines between the houses
//   inside    the tavern, the Library's hall and the locksmith's shop furnished from the kits; the embassy's hall (new)
//   night     the lanterns' flames and a share of the windows glow with the lighting stage (lightsky.js LSKY.night); the
//             lanterns' lights are markers for the fixed light pool (no light is added to the shaders)
// Performance: the hand-built parts are added to stage 1's group before its merge (the same materials: no draw of their
// own); the kits' pieces are merged into one mesh per kit material (four); the flames one mesh, the lit windows one mesh
// (drawn at dusk and night only). The colliders are in place when the island is built (principal68s2cols.js); the kits'
// meshes arrive when their two exports have been fetched (only when the island is built: nothing at the game's start).
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { KCOL as KCOL0 } from './principal68s2cols.js';
const KCOL = KCOL0;   // (the rooms' pieces; the island's placer adds stage 3's tables to it)
import { loadKit122, kit122 } from './kit122.js';
import { loadKit126, kit126 } from './kit126.js';
import { pm, tm, bbox, cyl, cached, VC, Batch } from './kit.js';
import { mergeStatic } from '../engine/merge.js';
import { treeGeometry } from './vegetation.js';
import { P68S6 } from './principal68s6.js';   // (stage 6: the trees' coarse variant, as stage 4's groves)
import { S7_KITCELL, S7_ON } from './principal68s7.js';   // (stage 7: the kits' pieces merged in cells)
import { P68S7B, mergeKits7b, conformPiece } from './principal68s7b.js';   // (stage 7b: the cells' kit materials folded into one)
import { LSKY } from '../engine/lightsky.js';
import { CLUTTER613 } from './clutter613.js';   // (CLUTTER-613: the library's sixth bedroll out of the doorway)
import { quiet613 } from './doors613.js';   // (DOORS-613: the drawn doors that said nothing get a prompt and a line)
import { CH1718 } from './ch1718.js';   // (CH17-HEAT: the column's joint and the harbour row's houses for heat17.js; ?ch1718=old as before)
import { STALL_SPREAD } from './awningfade.js';   // (STALL-SPREAD, row 355: the second stall's box)
import { POSTS } from './posts2612.js';   // (POSTS-2612; ?posts2612=old)


export const EMB = { x: 46.5, z: 57, w: 10, d: 7, h: 4.2 };   // Zeelich's embassy (local metres; its door to the south)
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

// ------------------------------------------------------------------ placing the kits' pieces
// place(name, x, z, ry, { y, dy, col, rz, bake }) notes the piece (its mesh is made when the kits are in) and adds its colliders
// now (bake, BAKE-68: a function given the piece's meshes once made, bake68.js shadeKitPiece). addBox(x, z, hw, hd, rot, top, bottom) is the caller's (the island's col, or a room's). Returns the piece's frame:
// spot(name) → [x, y, z] in the caller's frame.
function placer(yAt, addBox, ext = null) {   // (ext, stage 3: more kits' tables and readers: principal68s3.js)
  const list = [], KC = ext ? { ...KCOL0, ...ext.cols } : KCOL0;
  const place = (name, x, z, ry = 0, o = {}) => {
    const K = KC[name], y = o.y ?? yAt(x, z) + (o.dy || 0), cs = Math.cos(ry), sn = Math.sin(ry);
    list.push({ name, x, y, z, ry, rz: o.rz || 0, kit: K.k, flat: !!o.flat, ...(o.conform ? { conform: o.conform } : {}), ...(o.s ? { s: o.s } : {}), ...(o.bake ? { bake: o.bake } : {}) });   // (flat, stage 7: paving, no shadow of its own; conform, stage 7b: laid on the ground's shape)
    const at = (lx, lz) => [x + cs * lx + sn * lz, z - sn * lx + cs * lz];
    // (a collider under a head's height only; a plate lower than a step is walked over. o.s, stage 7b: the piece scaled, its colliders not: give col false and one's own)
    if (o.col !== false) for (const [cx, cy, cz, w, h, d, cr] of K.c) { if (cy >= 1.6 || cy + h < 0.25) continue; const [wx, wz] = at(cx, cz); addBox(wx, wz, w / 2, d / 2, ry + cr, y + cy + h); }
    return { x, y, z, ry, spot: (n) => { const s = K.s[n], [wx, wz] = at(s[0], s[2]); return [wx, y + s[1], wz]; } };
  };
  // the meshes, once both kits are fetched: one mesh per kit material under `parent`
  const build = (parent) => Promise.all([loadKit122(), loadKit126(), ...(ext ? ext.load() : [])]).then(() => {
    const G = new THREE.Group(); G.name = 'p68kits'; parent.add(G);
    for (const p of list) {
      const pf = p.kit === 122 ? kit122 : p.kit === 126 ? kit126 : ext.piece[p.kit];
      if (p.conform) { const c = conformPiece(p, pf, yAt); if (c) G.add(c); continue; }   // (stage 7b: paving, principal68s7b.js)
      const m = pf(p.name); if (!m) continue;
      m.position.set(p.x, p.y, p.z); m.rotation.set(0, p.ry, p.rz, 'YXZ'); if (p.s) m.scale.setScalar(p.s); if (p.flat) m.traverse((c) => { c.castShadow = false; }); p.bake?.(m); G.add(m);
    }
    if (S7_ON && P68S7B && S7_KITCELL) mergeKits7b(G, S7_KITCELL); else mergeStatic(G, S7_KITCELL ? { cell: S7_KITCELL } : {});
    return G;
  }).catch(() => null);
  return { place, build, list };
}

// the flames: one small warm body at each lantern's `lampFlame`, a single mesh; it brightens with the night
function flames(parent, pts) {
  const mat = new THREE.MeshStandardMaterial({ color: '#ffd9a0', emissive: '#ffa040', emissiveIntensity: 0.7, roughness: 0.5 });
  const B = new Batch(parent, { cast: false, receive: false }), g = cached('p68flame', () => new THREE.OctahedronGeometry(0.085, 1));
  for (const [x, y, z] of pts) B.add(g, mat, x, y, z, 0, 0, 0, 1, 1.5, 1);
  B.build();
  return (n) => { mat.emissiveIntensity = 0.7 + 2.1 * n; };
}
// CH18-POLISH (CH18-FEST "lanterns by day"): the flame sits behind the lantern's opaque pane, so by day a lit lantern
// read as an unlit one. A warm glow, one Points draw for every lantern (no light, no shadow, no new mesh per lantern),
// drawn a little in front of its flame (pulled 0.3 m toward the camera, so the pane does not hide it while a person
// or a wall in front still does). Shown only by day at the celebration's level (fest18.js lanterns.set), and made only once
// that level is set: under `?ch18=old` it never is.
const HALO_PULL = 0.3;
function flameHalos(parent, pts) {
  const tex = cached('p68flameHaloTex', () => {
    const S = 64, cv = document.createElement('canvas'); cv.width = cv.height = S;
    const x = cv.getContext('2d'), gr = x.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
    gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.2, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.5, 'rgba(255,255,255,0.25)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
    x.fillStyle = gr; x.fillRect(0, 0, S, S);
    const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
  });
  const mat = new THREE.PointsMaterial({ map: tex, color: '#ffa040', size: 0.9, sizeAttenuation: true, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
  mat.onBeforeCompile = (s) => { s.vertexShader = s.vertexShader.replace('#include <project_vertex>', `#include <project_vertex>\n{ vec4 hp = mvPosition; hp.xyz += normalize( - hp.xyz ) * ${HALO_PULL.toFixed(2)}; gl_Position = projectionMatrix * hp; }`); };
  mat.customProgramCacheKey = () => 'p68flameHalo';
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pts.flatMap(([x, y, z]) => [x, y, z]), 3));
  const p = new THREE.Points(geo, mat); p.name = 'p68flameHalos'; p.visible = false; p.castShadow = p.receiveShadow = false;
  parent.add(p);
  return (k) => { mat.opacity = k; p.visible = k > 0.01; };
}

// ------------------------------------------------------------------ outside
// The hook stage 1 calls before its merge (principal68s1.js dressS1 `more`): `put`, `houseAt`, `MS` and `built` (every
// house stage 1 made: { o, x, z, rot, g }) are its own.
export function dressS2({ group, col, gy, lights, updaters, LIB, HQ, TAV, LOCK, QUAY, LAMPS, paths, pathD, FENCE68, seaY = 0, s3 = null }) {
  const addBox = (x, z, hw, hd, rot, top) => col({ type: 'box', x, z, hw, hd, rot, top, noStand: true });
  const P = placer(gy, addBox, s3?.ext), place = P.place, flame = [];
  let fest = 0;   // (CH18-FEST, fest18.js: the celebration lights the lanterns' flames by day too; 0 as before)
  const lamp = (x, y, z, base = 1.4) => { const l = new THREE.PointLight('#ffb060', 0, 11, 2); l.position.set(x, y, z); l.userData.base = base; group.add(l); lights.push(l); };
  const street = (x, z, lit = true) => { const f = place('streetLantern', x, z).spot('lampFlame'); flame.push(f); if (lit) lamp(...f); };
  const wall = (x, y, z, ry = 0, lit = false) => { const f = place('wallLantern', x, z, ry, { y, col: false }).spot('lampFlame'); flame.push(f); if (lit) lamp(...f, 1.1); };

  // --- the lanterns: the blockout's twelve posts (their lights as before), and five more
  for (const [x, z] of LAMPS) street(x, z);
  for (const [x, z] of [[56, 68], [-100, -22], [-84, -30], [46.5, 18.5], [-104, 50]]) street(x, z);

  // --- Port-Belooga's quay
  place('fishStall', -17, 67.2);
  place('netRack', -34, 75.6);
  place('lifeRing', -60, 77.3, Math.PI); place('lifeRing', 48, 77.3, Math.PI);
  place('crates', 27.5, 70.6, 0.3);
  place('crateStack', 2.6, 75.9, -0.2);                         // the Project's crates, off the ferry
  place('sunbridgeBoard', -12.2, 69.2, 0.35);                   // the link to Sunbridge: the board the ferry's people pass
  place('sunbridgeBoardWall', -48.4, 65.02, 0, { y: gy(-48.4, 65.9) + 1.35, col: false });   // and one on the harbour office
  wall(-45.35, gy(-45.35, 65.9) + 2.9, 65.02);
  for (const x of [-25.5, 17, 31]) wall(x, gy(x, 62.4) + 2.95, 61.52, 0, x !== 17);   // the harbour front's row houses
  place('sailboat', -58, 81.3, Math.PI / 2, { y: seaY + 0.1, col: false });
  place('rowboat', -21.5, 80.0, Math.PI / 2, { y: seaY + 0.05, col: false });
  place('rowboat', -122, 46, 0.5);                              // pulled up on the west landing's sand

  // --- Zeelich's embassy: the forecourt (the house itself in `more`, below)
  {
    const { x: ex } = EMB, fz = EMB.z + EMB.d / 2, H = Math.PI / 2;
    for (const z of [61.9, 64.46, 67.02]) place('fence', ex - 4.2, z, H);
    place('fence', ex + 4.2, 61.7, -H); place('fence', ex + 4.2, 67.3, -H);
    place('gatePost', ex + 4.2, 63.4, -H); place('gatePost', ex + 4.2, 65.52, H);   // the side gate to the shore path, open
    place('gateLeaf', ex + 4.2, 63.76, -0.37);
    place('fence', ex - 2.78, 68.5); place('fence', ex + 2.78, 68.5, Math.PI);
    place('gateSign', ex, 68.9);
    place('fountain', ex, 65.7);
    const pole = place('flagpole', ex - 3.1, 61.6), hoist = pole.spot('flagHoist');
    place('flag', hoist[0], hoist[2], 0, { y: hoist[1], col: false });
    place('sunbridgeStand', ex + 3.1, 61.6);
    place('bench', ex - 3.3, 65.0, H); place('bench', ex + 3.3, 67.0, -H);
    for (const s of [-1.3, 1.3]) wall(ex + s, gy(ex + s, fz + 0.9) + 3.1, fz + 0.02, 0, s > 0);
  }

  // --- the old town
  place('tapDry', -5, 28);                                       // the square's tap: the water has not come yet
  place('bench', TAV.x - 2.9, TAV.z + TAV.d / 2 + 0.45);
  place('roundTable', 9.8, 24.6); place('stool', 10.6, 24.9, 0.4); place('stool', 9.2, 25.3, -0.6);
  wall(TAV.x - 1.4, gy(TAV.x, TAV.z + TAV.d / 2 + 0.9) + 3.1, TAV.z + TAV.d / 2 + 0.02, 0, true);
  wall(LOCK.x + 1.1, gy(LOCK.x, LOCK.z + LOCK.d / 2 + 0.9) + 3.0, LOCK.z + LOCK.d / 2 + 0.02, 0, true);

  // --- the Library: the lanterns by its door, benches by the pond, the Project's heat column and its pipe (a broken joint)
  let joint = null;
  {
    const fz = LIB.z + LIB.d / 2, y = gy(LIB.x, fz + 0.9);
    for (const s of [-2.1, 2.1]) wall(LIB.x + s, y + 3.75, fz + 0.02, 0, true);
    place('bench', LIB.x - 6.5, LIB.z + 15, Math.PI / 2); place('bench', LIB.x + 6.5, LIB.z + 15, -Math.PI / 2);
    const wx = LIB.x + LIB.w / 2, cz = LIB.z + 4, c = place('heatColumn', wx + 3.0, cz, Math.PI), o = c.spot('pipeOut'), py = o[1];
    place('pipeTee', o[0] - 0.5, o[2], Math.PI, { y: py });                              // its branch to the north
    if (!CH1718) place('jointBroken', o[0] - 1.6, o[2], Math.PI, { y: py });             // … and on into the wall (CH17-HEAT: heat17.js's own, to be mended)
    joint = { x: o[0] - 1.6, z: o[2], y: py };   // (CH17-COUNCIL: the copper pipe's first break, chapter 17's star)
    place('pipeElbow', o[0] - 0.5, o[2] - 1.0, Math.PI / 2, { y: py });
    place('pipeStraight', o[0] + 0.5, o[2] - 1.0, 0, { y: py }); place('pipeStraight', o[0] + 1.5, o[2] - 1.0, 0, { y: py });
    place('tapDry', o[0] + 2.35, o[2] - 1.0, Math.PI / 2);
  }

  // --- FunFrock's headquarters (behind its railing: seen, not reached): the valve panel by the pipe, the hatch, pipes
  {
    const wx = HQ.x + HQ.w / 2, y = gy(wx + 1, -57.5), H = Math.PI / 2;
    const pn = place('valvePanel', wx + 0.02, -57.5, H, { y, col: false });
    [0.3, 1.0, -0.5].forEach((a, i) => {
      const w = pn.spot('wheel' + i), n = pn.spot('needle' + i);
      place('valveWheel', w[0], w[2], H, { y: w[1], col: false, rz: a * 2 }); place('gaugeNeedle', n[0], n[2], H, { y: n[1], col: false, rz: a });
    });
    place('hatch', 78, -56.5, 0.2, { col: false });
    place('pipeRun', wx + 0.45, -64, H, { y, col: false }); place('pipeRun', wx + 0.45, -66.6, H, { y, col: false });
    for (const x of [81.4, 84, 86.6]) place('fence', x, -56.6, 0, { col: false });
  }

  // --- the old grounds: the market corner and a tap
  place('fishStall', 39, 15); place('crates', 54.9, 15.5, -0.2);
  place('tapDry', 60, 12.5); place('bench', 64, 14);

  P.build(group);
  const glow = flames(group, flame);
  let halo = null;   // (CH18-POLISH: made the first time the celebration lights the lanterns; never under `?ch18=old`)

  // --- what joins stage 1's merge: the embassy, trees, beds, flowers, crops, washing lines; and the lit windows
  const rows = [];   // (CH17-HEAT: the harbour row's houses, as stage 1 built them, for heat17.js's warm panes and heat posts)
  const more = ({ S, put, houseAt, MS, built }) => {
    if (CH1718) rows.push(...built.filter((b) => b.z === 58.5 && !b.rot && b.x < 0));   // (the west row: the line ends at its end house)
    houseAt({ w: EMB.w, d: EMB.d, h: EMB.h, wall: 'plaster', tint: '#f4f0e6', roof: 'slate', hip: { pitch: 0.42, tile: '#b4bac4', coping: '#5a6068' }, overhang: 0.5, shutters: '#6a3a8a', chimney: false, seed: 76,
      door: { x: 0, w: 1.5, h: 2.5, arch: true, carved: true }, doorColor: '#5a3a6a',
      windows: [{ side: 'front', x: -3.0, w: 1.1, h: 1.5, arch: true }, { side: 'front', x: 3.0, w: 1.1, h: 1.5, arch: true }, { side: 'left', x: 0, h: 1.5 }, { side: 'right', x: 0, h: 1.5 }, { side: 'back', x: -2.5, h: 1.5 }, { side: 'back', x: 2.5, h: 1.5 }] }, EMB.x, EMB.z, 0);
    const leaf = pm('#4f7f3a', 0.95), leaf2 = pm('#6a9a44', 0.95), soil = tm('dirt', { color: '#7a5a3e' }), vc = VC();
    const ico = cached('p68shrub', () => new THREE.IcosahedronGeometry(0.42, 0)), bloom = cached('p68bloom', () => new THREE.IcosahedronGeometry(0.11, 0));
    const PET = ['#e8343a', '#f2c94c', '#f4f0e6', '#8f4fc1', '#e8608a'].map((c) => pm(c, 0.8));
    const tree = (kind, seed, x, z, s = 1, r = 0.4, h = 3, lod = 0) => { const y = gy(x, z); put(treeGeometry(kind, seed, P68S6 && kind !== 'bush' ? 1 : lod), vc, x, y - 0.05, z, seed * 1.7, { sx: s, sy: s, sz: s }); col({ type: 'cyl', x, z, r, top: y + h, noStand: true }); };
    // the Library's gardens: trees at the corners, bushes by the portico's ends, flowers over stage 1's beds, two more beds
    tree('round', 1, LIB.x - 15, LIB.z + 18); tree('round', 2, LIB.x + 15, LIB.z + 18); tree('tall', 2, LIB.x - 18, LIB.z + 5); tree('tall', 1, LIB.x - 18, LIB.z - 7);
    for (const [x, z, k] of [[LIB.x - 11.6, LIB.z + 9.6, 1], [LIB.x + 11.6, LIB.z + 9.6, 2], [LIB.x - 14, LIB.z + 11.5, 3], [LIB.x - 20, LIB.z + 14, 2]]) tree('bush', k, x, z, 1, 0.55, 1.2);
    const bed = (x, z, w, d, n, seed) => {
      const y = gy(x, z), r = rng(seed);
      put(bbox(w, 0.4, d, 0.03, 1.8), MS.stone, x, y + 0.2, z); put(bbox(w - 0.3, 0.06, d - 0.3, 0.01, 1.5), soil, x, y + 0.39, z);
      for (let k = 0; k < n; k++) put(ico, k % 2 ? leaf : leaf2, x - w / 2 + 0.55 + k * ((w - 1.1) / Math.max(1, n - 1)), y + 0.55, z + (k % 2 ? 0.2 : -0.2), k, { sy: 0.75 });
      for (let k = 0; k < n * 3; k++) put(bloom, PET[Math.floor(r() * PET.length)], x - w / 2 + 0.35 + r() * (w - 0.7), y + 0.62 + r() * 0.22, z + (r() - 0.5) * (d - 0.5), k);
      col({ type: 'box', x, z, hw: w / 2, hd: d / 2, top: y + 0.5, noStand: true });
    };
    bed(LIB.x - 14, LIB.z + 21, 3.4, 1.6, 4, 11); bed(LIB.x + 14, LIB.z + 17, 3.4, 1.6, 4, 12);
    { const r = rng(13); for (const [x, z] of [[LIB.x - 7, LIB.z + 18], [LIB.x + 7, LIB.z + 18], [LIB.x - 9, LIB.z + 12], [LIB.x + 9, LIB.z + 12]]) { const y = gy(x, z); for (let k = 0; k < 12; k++) put(bloom, PET[Math.floor(r() * PET.length)], x - 1.35 + r() * 2.7, y + 0.66 + r() * 0.2, z + (r() - 0.5) * 1.0, k); } }
    // the island's green: trees and bushes scattered on the open ground, each kept only on level ground clear of the
    // paths, the houses, the lamps, the quay, the fenced hill, the crops and what stands above (seeded: the same every time)
    {
      const r = rng(6802), taken = [[-9, 20, 4], [-5, 28, 3], [9.8, 24.6, 3.5], [39, 15, 4], [54, 15, 5], [60, 12.5, 3], [64, 14, 3], [46.5, 18.5, 2.5], [-122, 46, 4], [-104, 50, 2.5], [-97.5, 54, 9],
        ...LAMPS.map(([x, z]) => [x, z, 2.5]), ...built.map((b) => [b.x, b.z, Math.hypot(b.o.w, b.o.d) / 2 + 2.6]), [-51.5, 37, 5], [-40.6, -15.4, 4], [-24, 50.5, 5], [115.5, 19.5, 6], [111, 9, 5], [105, 33, 5], [118.5, 27, 4], [123, 15, 3], [87, 9, 4]];
      const free = (x, z, pad) => {
        const y = gy(x, z); if (y < 1.6) return false;
        for (const [a, b] of [[2.5, 0], [-2.5, 0], [0, 2.5], [0, -2.5], [1.8, 1.8], [-1.8, -1.8], [1.8, -1.8], [-1.8, 1.8]]) if (Math.abs(gy(x + a, z + b) - y) > 0.22) return false;
        if (pathD(x, z) < 2.6 + pad) return false;
        if (x > 40 && x < 92 && z > -31 && z < 9) return false;                                    // the crops and the tank traps
        if (x > FENCE68.FX0 - 2 && x < FENCE68.FX1 + 2 && z > FENCE68.FZ0 - 2 && z < FENCE68.FZ1 + 2) return false;
        if (x > LIB.x - 22 && x < LIB.x + 22 && z > LIB.z - 10 && z < LIB.z + 26) return false;   // the Library and its gardens (set by hand)
        if (x > QUAY.x0 - 4 && x < QUAY.x1 + 8 && z > 62) return false;
        return taken.every(([a, b, d]) => Math.hypot(a - x, b - z) > d + pad);
      };
      let nt = 0, nb = 0;
      for (let k = 0; k < 900 && (nt < 26 || nb < 22); k++) {
        const x = -125 + r() * 250, z = -100 + r() * 165, bush = nt >= 26 || (nb < 22 && r() < 0.4);
        if (!free(x, z, bush ? 0.6 : 1.4)) continue;
        if (bush) { tree('bush', 1 + (nb % 3), x, z, 0.9 + r() * 0.3, 0.55, 1.2, 1); nb++; taken.push([x, z, 2.2]); }
        else { tree(r() < 0.72 ? 'round' : 'tall', 1 + (nt % 3), x, z, 0.9 + r() * 0.35, 0.4, 3, 1); nt++; /* (the coarser sculpt: a sixth of the triangles) */ taken.push([x, z, 5.5]); }
      }
      // a bed of flowers along a side wall of the town's free-standing houses (where the side is clear)
      built.forEach((b, i) => {
        const { o, x, z, rot } = b; if ([71, 72, 74, 75, 76].includes(o.seed) || b.row || i >= 14) return;
        const sd = i % 2 ? 1 : -1, cs = Math.cos(rot), sn = Math.sin(rot), lx = sd * (o.w / 2 + 0.75), bx = x + cs * lx, bz = z - sn * lx;
        if (pathD(bx, bz) < 3.2 || Math.abs(gy(bx, bz) - gy(x + sn * (o.d / 2 + 0.9), z + cs * (o.d / 2 + 0.9))) > 0.25) return;
        if (!taken.every(([a, c, d], j) => (a === x && c === z) || Math.hypot(a - bx, c - bz) > (d > 5 ? d - 1.4 : Math.min(d, 2.5)))) return;
        const w = o.d - 1.6, y = gy(bx, bz), q = rng(40 + i);
        put(bbox(0.9, 0.34, w, 0.03, 1.8), MS.stone, bx, y + 0.17, bz, rot); put(bbox(0.66, 0.06, w - 0.24, 0.01, 1.5), soil, bx, y + 0.33, bz, rot);
        for (let k = 0; k < 9; k++) { const t = (q() - 0.5) * (w - 0.5), u = (q() - 0.5) * 0.45; put(k % 3 ? bloom : ico, k % 3 ? PET[Math.floor(q() * PET.length)] : (k % 2 ? leaf : leaf2), bx + cs * u + sn * t, y + (k % 3 ? 0.52 + q() * 0.16 : 0.45), bz - sn * u + cs * t, k, k % 3 ? {} : { sx: 0.6, sy: 0.5, sz: 0.6 }); }
        col({ type: 'box', x: bx, z: bz, hw: 0.45, hd: w / 2, rot, top: y + 0.45, noStand: true });
        taken.push([bx, bz, 2.5]);
      });
    }
    // the old town: a tree in the square, beds against two houses
    tree('round', 3, -9, 20); bed(13.5, 53.8, 4.0, 1.2, 4, 14); bed(-22, 53.8, 4.0, 1.2, 4, 15);
    // the old grounds: rows of crops where the clones drilled, soil and shrubs in the tank traps, fruit trees, an awning
    const crop = cached('p68crop', () => new THREE.ConeGeometry(0.2, 0.42, 5)), cropM = [pm('#5f9a3c', 0.95), pm('#7aa83e', 0.95), pm('#3f7a3a', 0.95)];
    [[67.5, -26], [76.5, -26], [67.5, -16], [76.5, -16], [85, -16], [67.5, -6], [76.5, -6], [85, -6], [67.5, 4], [76.5, 4]].forEach(([x, z], i) => {
      const y = gy(x, z);
      put(bbox(6, 0.24, 1.4, 0.06, 1.5), soil, x, y + 0.08, z);
      for (let k = 0; k < 11; k++) for (const s of [-0.32, 0.32]) put(crop, cropM[i % 3], x - 2.6 + k * 0.52, y + 0.38, z + s, k + i, { sy: 0.8 + ((k * 7 + i) % 5) * 0.1 });
      col({ type: 'box', x, z, hw: 3, hd: 0.7, top: y + 0.45, noStand: true });
    });
    for (let i = 0; i < 4; i++) for (let j = 0; j < 3; j++) {
      const x = 45 + i * 9, z = -21 + j * 10, y = gy(x, z);
      put(cyl(0.78, 0.8, 0.5, 12, 1.5), soil, x, y + 1.15, z);
      for (let k = 0; k < 3; k++) put(ico, (i + j + k) % 2 ? leaf : leaf2, x + Math.cos(k * 2.1 + i) * 0.34, y + 1.5, z + Math.sin(k * 2.1 + i) * 0.34, k, { sx: 0.8, sy: 0.7, sz: 0.8 });
    }
    tree('round', 2, 36, -26); tree('round', 1, 92, -22); tree('round', 3, 93, 14);
    { // the second stall: an awning on four posts over a trestle of crates and two barrels
      const x = 54, z = 15, y = gy(x, z);
      for (const [a, b] of [[-1.8, -1], [1.8, -1], [-1.8, 1], [1.8, 1]]) put(bbox(0.1, 2.3, 0.1, 0.01, 1), MS.plankDark, x + a, y + 1.15, z + b);
      for (let k = 0; k < 6; k++) put(bbox(0.64, 0.05, 2.5, 0.01), k % 2 ? MS.white : MS.red, x - 1.6 + k * 0.64, y + 2.36, z, 0, { rx: 0.12 });
      put(bbox(3.2, 0.08, 1.0, 0.02, 1.2), MS.planks, x - 0.3, y + 0.86, z - 0.3); for (const a of [-1.6, 1.0]) put(bbox(0.1, 0.84, 0.9, 0.02, 1), MS.plankDark, x + a, y + 0.42, z - 0.3);
      const r = rng(21); for (let k = 0; k < 14; k++) put(bloom, [PET[0], PET[1], cropM[0]][k % 3], x - 1.6 + r() * 2.5, y + 0.98, z - 0.6 + r() * 0.6, k, { sx: 1.3, sy: 1.1, sz: 1.3 });
      // (STALL-SPREAD, row 355: as Brosk's, STALL-1212: a running jump carried him over the 0.95 m trestle, his head
      //  through the canvas over it; the box now reaches to just under the canvas (2.3 m over the trestle's south edge).
      //  ?stallspread=old: as before)
      col({ type: 'box', x: x - 0.3, z: z - 0.3, hw: 1.7, hd: 0.6, top: y + (STALL_SPREAD ? 2.15 : 0.95), noStand: true, ...(STALL_SPREAD ? { seeThrough: true } : {}) });
    }
    // the west landing: rails on its fence posts
    if (!POSTS) for (const hy of [0.45, 0.9]) put(bbox(15.4, 0.08, 0.06, 0.01, 1), MS.plankDark, -97.5, gy(-97.5, 54) + hy, 54);
    else for (const [x0, x1] of [[-105.2, -102], [-102, -98.9], [-93.1, -89.8]]) {   // (POSTS-2612: it lay across the path and held nobody: open where the path goes through, solid beside it)
      const x = (x0 + x1) / 2, L = x1 - x0, a = Math.atan2(gy(x1, 54) - gy(x0, 54), L), y = (gy(x0, 54) + gy(x1, 54)) / 2;
      for (const hy of [0.45, 0.9]) put(bbox(L, 0.08, 0.06, 0.01, 1), MS.plankDark, x, y + hy, 54, 0, { rz: a });
      col({ type: 'box', x, z: 54, hw: L / 2, hd: 0.1, rot: 0, top: y + 1.1, noStand: true, seeThrough: true });
    }
    // washing lines: two posts, a line, cloths
    const CL = ['#f4eee0', '#3a7ac8', '#e8608a', '#f0c040', '#9ad0b0'].map((c) => pm(c, 0.95));
    for (const [x0, z0, x1, z1, sd] of [[-54.5, 35.5, -48.5, 38.5, 3], [-42.4, -13.6, -38.9, -17.2, 4], [-27, 50.5, -21, 50.5, 5]]) {
      const L = Math.hypot(x1 - x0, z1 - z0), a = Math.atan2(-(z1 - z0), x1 - x0), y = Math.max(gy(x0, z0), gy(x1, z1)), r = rng(sd);
      for (const [x, z] of [[x0, z0], [x1, z1]]) { put(bbox(0.09, 2.5, 0.09, 0.01, 1), MS.plankDark, x, gy(x, z) + 1.25, z); col({ type: 'cyl', x, z, r: 0.1, top: gy(x, z) + 2.5, noStand: true }); }
      put(bbox(L, 0.025, 0.025, 0.005), MS.rope, (x0 + x1) / 2, y + 2.38, (z0 + z1) / 2, a);
      const n = Math.floor((L - 0.6) / 0.75);
      for (let k = 0; k < n; k++) { const t = (0.5 + k * 0.75 + 0.1) / L, w = 0.45 + r() * 0.2, h = 0.5 + r() * 0.4; put(bbox(w, h, 0.02, 0.005), CL[Math.floor(r() * CL.length)], x0 + (x1 - x0) * t, y + 2.37 - h / 2, z0 + (z1 - z0) * t, a); }
    }

    // --- the night's windows: a warm pane before a share of the houses' windows, one mesh, drawn from dusk
    const mat = new THREE.MeshStandardMaterial({ color: '#2a1c10', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.4 });
    const WB = new Batch(group, { cast: false, receive: false }), quad = cached('p68pane', () => new THREE.PlaneGeometry(1, 1)), T = 0.26;
    for (const b of built) {
      const { o, x, z, rot, g } = b, r = rng(900 + (o.seed || 0) * 13), cs = Math.cos(rot), sn = Math.sin(rot);
      if (o.seed === 74) continue;                                     // (the harbour office: shut, dark)
      const share = o.seed === 75 ? 1 : 0.62;                         // (the Library keeps its lamps in)
      const side = { front: [0, o.d / 2 - T, 0], back: [0, -o.d / 2 + T, Math.PI], left: [-o.w / 2 + T, 0, -Math.PI / 2], right: [o.w / 2 - T, 0, Math.PI / 2] };
      for (const w of o.windows || []) {
        if (r() > share || (o.seed === 75 && (w.y ?? 1.25) > 3)) continue;
        const [sx, sz, pr] = side[w.side], ww = (w.w ?? 0.8) - 0.1, hh = (w.h ?? 1.0) - 0.1, py = (w.y ?? 1.25) + (w.h ?? 1.0) / 2, pz = 0.092;
        const hx = sx + w.x * Math.cos(pr) + pz * Math.sin(pr), hz = sz - w.x * Math.sin(pr) + pz * Math.cos(pr);
        WB.add(quad, mat, x + cs * hx + sn * hz, g - 0.05 + py, z - sn * hx + cs * hz, 0, rot + pr, 0, ww, hh, 1);
      }
    }
    const panes = WB.build();
    updaters.push(() => { const n = LSKY.night || 0; glow(Math.max(n, fest)); if (fest > 0 && !halo) halo = flameHalos(group, flame); halo?.(fest * (1 - Math.min(1, n * 2))); mat.emissiveIntensity = 1.5 * n; for (const m of panes) m.visible = n > 0.03; });   // (CH18-FEST: the flames at least at the celebration's level; the windows keep the night's)
    // (stage 3: the lawns and the west pier, with this hook's own materials and makers: principal68s3.js. The kit pieces it
    //  places join the list above before the kits are in: one merge, no draw of its own)
    s3?.more({ S, put, MS, built, place, tree, bed, leaf, leaf2, soil, ico, bloom, PET, crop, cropM });
    void S;
  };
  return { more, door: { x: EMB.x, z: EMB.z + EMB.d / 2 + 0.5 }, joint, rows, lanterns: { set(k) { fest = Math.max(0, Math.min(1, +k || 0)); }, get level() { return fest; } } };
}

// ------------------------------------------------------------------ inside
// a room's kit pieces: place(name, x, z, ry, o) in the room's frame; done() fetches and merges them (four meshes), and
// its flames glow steadily (a room has no night)
function roomKit(B, parent = B.group) {
  const P = placer(() => 0, (x, z, hw, hd, rot, top) => B.col(x, z, hw, hd, top, { rot, noStand: true }));
  const flame = [];
  return { place: P.place, flame, done: () => { P.build(parent); if (flame.length) flames(parent, flame)(0.6); } };
}
const wallLamp = (K, B, x, y, z, ry = 0, lit = true) => { const f = K.place('wallLantern', x, z, ry, { y, col: false }).spot('lampFlame'); K.flame.push(f); if (lit) B.light('#ffb868', 0.9, 7, f[0], f[1], f[2] ); };

// the tavern (9 x 7 m): the bar and its shelves of bottles on the back wall, the hearth on the left wall, the barrel on
// tap, three round tables with their stools; the keeper's place behind the bar (stage 3)
export function tavernS2(B, R, W, D) {
  const K = roomKit(B), z0 = -D / 2;
  const bar = K.place('bar', -1.85, z0 + 1.35); K.place('bar', 0.63, z0 + 1.35);
  K.place('backbar', -2.2, z0 + 0.22); K.place('backbar', 0.0, z0 + 0.22);
  K.place('barrelTap', 3.5, z0 + 0.62);
  const h = K.place('hearth', -W / 2 + 0.38, 0.9, Math.PI / 2), f = h.spot('fire');
  B.light('#ff9a48', 1.3, 7, f[0] + 0.5, 0.7, f[2]);
  for (const [x, z, st] of [[-2.1, 2.2, [[0.75, 0.1], [-0.2, 0.75]]], [1.9, 0.5, [[0.7, 0.3], [-0.7, 0.2], [0.1, -0.75]]], [3.2, 2.4, [[-0.75, 0], [0.2, -0.75]]]]) {
    K.place('roundTable', x, z); for (const [a, b] of st) K.place('stool', x + a, z + b, a * 2);
  }
  wallLamp(K, B, -3.6, 2.7, z0 + 0.02); wallLamp(K, B, 2.2, 2.7, z0 + 0.02, 0, false);
  const kp = bar.spot('keeper'); R.npcSpots = { ...(R.npcSpots || {}), keeper: { ...B.world(kp[0] + 1.2, kp[2]), a: 0 } };
  K.done();
}
// the Library's hall (14 x 10 m): full shelves along the back and the left walls, the ladder, two reading tables with
// their lamps and chairs, the librarian's table and the catalogue; `beds`: the families' bedrolls and blankets (chapter 8)
export function libraryS2(B, R, W, D, beds) {
  const K = roomKit(B), z0 = -D / 2, x0 = -W / 2;
  for (let i = -2; i <= 2; i++) K.place('shelf160', i * 2.6, z0 + 0.24);
  for (const i of [-1.5, -0.5, 0.5, 1.5]) K.place('shelf90', i * 2.6, z0 + 0.24, 0, { col: false });   // (the 0.9 m bays between: one unbroken wall of books)
  B.col(0, z0 + 0.24, 6.1, 0.24, 2.2, { noStand: true });
  for (let j = -1; j <= 1; j++) K.place('shelf160', x0 + 0.24, j * 2.8 - 0.4, Math.PI / 2);
  K.place('ladder', 2.6, z0 + 0.5);
  for (const [x, z] of [[-1.8, 0.6], [2.2, 0.6]]) {
    const t = K.place('readingTable', x, z), f = t.spot('lampFlame'); K.flame.push(f); B.light('#ffc878', 0.8, 6, f[0], f[1] + 0.2, f[2]);
    K.place('readingChair', x - 0.35, z + 0.8, Math.PI); K.place('readingChair', x + 0.35, z - 0.8, 0);
  }
  K.place('readingTable', 4.6, -1.6); K.place('catalogue', 6.65, -3.2, -Math.PI / 2);
  K.done();
  const KB = roomKit(B, beds);   // (no colliders under the bedrolls: 14 cm; the blankets' are small: none either)
  // (CLUTTER-613: the sixth bedroll lay in the doorway, its end 0.28 m from the exit and Twinsen put down on it on
  // entering; it lies between the reading tables and the back shelves instead)
  [[-4.6, 2.6], [-2.6, 3.4], [3.4, 3.2], [5.4, 2.4], [-5.2, -1.2], CLUTTER613 ? [0.4, -2.5] : [0.4, 3.6]].forEach(([x, z], i) => KB.place('bedroll', x, z, i % 2 ? 0.2 : -0.15, { col: false }));
  for (const [x, z] of [[-5.6, 3.6], [4.4, 3.9], [-5.9, 0.2]]) KB.place('blankets', x, z, x, { col: false });
  KB.done();
}
// the locksmith's shop: a lantern over the key board, a stool at the bench, a stack of crates by the door
export function lockS2(B, R, W, D) {
  const K = roomKit(B);
  wallLamp(K, B, 2.6, 2.75, -D / 2 + 0.02); K.place('stool', W / 2 - 1.1, 1.35, 0.3); K.place('crates', -W / 2 + 0.9, -1.6, Math.PI / 2);
  K.done();
}
// the embassy's hall (12 x 9 m; a room of its own, p68_embassy): the curved council table and its six chairs under
// Zeelich's flag, the lectern before it, two public benches either side of the aisle, the Sunbridge stand, the water
// counter with its open ledger, the envoy's office door (shut)
export function embassyRoom(B, R, W, D) {
  const K = roomKit(B), z0 = -D / 2, x0 = -W / 2;
  const t = K.place('councilTable', 0, -1.4);
  const seats = {};
  for (let i = 0; i < 6; i++) { const s = KCOL.councilTable.s['seat' + i], ry = [1.09, 0.65, 0.22, -0.22, -0.65, -1.09][i]; K.place('councilChair', s[0], -1.4 + s[2], ry); seats['seat' + i] = { ...B.world(s[0], -1.4 + s[2]), a: ry }; }
  void t;
  // (CH17-COUNCIL: the council's six chairs, where its members sit (facing the hall, a = the chair's turn), and the
  //  speaker's place behind the lectern, facing the table)
  R.npcSpots = { ...(R.npcSpots || {}), ...seats, speaker: { ...B.world(0, 1.3 + 0.55), a: Math.PI } };
  K.place('lectern', 0, 1.3, Math.PI);
  K.place('bench', -2.7, 2.9, Math.PI); K.place('bench', 2.7, 2.9, Math.PI);
  K.place('sunbridgeStand', x0 + 0.7, z0 + 0.7);
  K.place('waterCounter', W / 2 - 1.1, 0.6, -Math.PI / 2);
  K.place('officeDoor', 3.4, z0 + 0.04, 0, { col: false });
  { const q = B.world(3.4 + 0.475, z0 + 0.4); quiet613(R, 'p68_envoy_door', q.x, q.z); }   // (DOORS-613 D7; the leaf hangs from its hinge at x 3.4)
  K.place('sunbridgeBoardWall', -3.6, z0 + 0.02, 0, { y: 1.5, col: false });
  K.place('flag', x0 + 0.03, -0.75, Math.PI / 2, { y: 3.3, col: false });
  wallLamp(K, B, -1.9, 3.1, z0 + 0.02); wallLamp(K, B, 1.9, 3.1, z0 + 0.02);
  K.done();
}
