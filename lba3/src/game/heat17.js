// CH17-HEAT (docs/lba-maturity/CH17-HEAT.md; CH17-30-PLAN.he.md chapter 17, A.1 "the heat to the harbour row"): the copper
// heat line from the Library's heat column down to Port-Belooga's harbour row, broken in three places, as the island's
// water project left it. Built with the island (principal68.js, stage 2 and the switch ?ch1718: none of it under
// ?ch1718=old or ?principal68=old, where the kit's broken joint stays in stage 2's merge as before).
//   1  the column's joint (kit 126's jointBroken, beside the Library's east wall): knocked out of line. Lined up it is the
//      kit's jointMended (the two share one frame); both are this file's own meshes, out of stage 2's merge.
//   2  the junction below the old town's upper terrace: a teal box where the line comes up, a tall vent with a red
//      wheel (the relief the fitters left open when the line broke) and the line on to the harbour with a brass wheel
//      (shut). Heat that reaches it goes up the vent while the vent is open (a plume and a hiss); with both shut it has
//      nowhere to go (the gauge in the red, the pipes knock); vent shut and harbour line open, it runs on.
//   3  by the harbour row: the line comes up beside the west row's end wall and runs along it into the end house; a
//      metre of it is missing (two open flanges), the length itself lying on the quay at the end house's corner.
// Between them the line is buried: round iron covers in the ground every few metres along it. The heat's way shows as
// the covers' slots warming in turn, from the column down (the front runs at ~14 m/s), steam where it gets out.
// At the end: a heat post (ORDER-138's cast post, the game's crystal) by each harbour-row door glows, and the row's
// windows light warm, by day too.
// Cost: the junction, the run by the row and the posts are each one vertex-coloured mesh (one draw each, near their place
// only); the two valve wheels, the gauge's needle and the loose length one draw each; the covers one instanced draw for
// the whole line; the posts' crystals one, the warm panes one (hidden until the heat comes); the joint two kit pieces,
// one shown at a time. No light is added.
// Colliders: the junction (one box), the run along the end wall (boxes to the fence), each post (a cylinder).
//   dressHeat17({ group, col, gy, physics, ox, oz, joint, rows }) → the line's handle (local metres; at(): world)
//     .sites { joint, vent, harbour, gap, length, junction }   world spots for the story (story/ch17heat.js)
//     .set(st)   st: { on, h1, vent, harb, h3, taken }   the story's state, read from its flags; the visuals follow
//     .update(dt, hero)
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { part, merge, M4 } from './gulls.js';
import { VC } from './kit.js';
import { loadKit126, kit126 } from './kit126.js';
import { loadProps138, props138 } from './props138.js';
import { LSKY } from '../engine/lightsky.js';

// the junction (its box's centre), the run by the row (its line along x, from its riser to the end wall), the gap, the
// lying length (local metres)
const JN = { x: -16.4, z: 16.8 };
const RUN = { x: -11.75, z0: 50.2, z1: 56.9, gap0: 52.9, gap1: 53.9, wall: -12.5, fence: -12.6 };
const LEN = { x: -10.5, z: 64.3, ry: 0.35 };
// the buried line: from the column's joint to the junction, from the junction to the riser by the row
const ROUTE_A = [[-79.7, -39.3], [-77.2, -33], [-75.5, -25.5], [-72.5, -18.5], [-68, -12.5], [-60, -7.6], [-45, -1.5], [-32, 3.8], [-26.5, 10], [-21.5, 15.2], [JN.x - 1.0, JN.z]];
const ROUTE_B = [[JN.x + 0.2, JN.z + 1.0], [-15.2, 22.5], [-12.2, 31.5], [-10.2, 41], [-10.6, 46.5], [RUN.x, RUN.z0 - 0.4]];
const STEP = 4.5, SPEED = 14;
const COPPER = '#c8743a', COPPER_D = '#9a5428', TEAL = '#2c7f86', BRASS = '#c89a3c', IRON = '#3c3a38', RED = '#b8302a', WHITE = '#f2ecdc';
const COLD = new THREE.Color('#8a8a90'), WARM = new THREE.Color('#ffa040');

// a polyline's points every `step` m (from `off` m in), with each one's distance along it
function along(pts, step, off = 1.5) {
  const out = [];
  let d0 = 0, next = off;
  for (let i = 1; i < pts.length; i++) {
    const [ax, az] = pts[i - 1], [bx, bz] = pts[i], L = Math.hypot(bx - ax, bz - az);
    while (next <= d0 + L) { const k = (next - d0) / L; out.push({ x: ax + (bx - ax) * k, z: az + (bz - az) * k, d: next }); next += step; }
    d0 += L;
  }
  return { pts: out, len: d0 };
}

export function dressHeat17({ group, col, gy, physics, ox, oz, joint, rows = [] }) {
  if (!joint) return null;
  const W = (x, z, y) => ({ x: x + ox, z: z + oz, ...(y != null ? { y } : {}) });
  const vc = VC();
  // is (x, z) (local) clear of what stands, by r? (the island's colliders as built so far)
  const clear = (x, z, r, y) => {
    const wx = x + ox, wz = z + oz;
    for (const c of physics.near(wx, wz)) if (c.enabled !== false && (c.top ?? 99) > y + 0.2 && physics._inside(c, wx, wz, r)) return false;
    return true;
  };
  const mesh = (geo, mat, name) => { const m = new THREE.Mesh(geo, mat); m.name = name; m.castShadow = true; m.receiveShadow = true; group.add(m); return m; };

  // ---------------------------------------------------------------- 1. the column's joint: the two kit pieces, swapped
  const J = { broken: null, mended: null };
  loadKit126().then(() => {
    for (const k of ['broken', 'mended']) {
      const m = kit126(k === 'broken' ? 'jointBroken' : 'jointMended'); if (!m) continue;
      m.position.set(joint.x, joint.y, joint.z); m.rotation.set(0, Math.PI, 0); m.name = 'heat17joint_' + k; group.add(m); J[k] = m;
    }
    show();
  }).catch(() => {});

  // ---------------------------------------------------------------- 2. the junction
  const jy = Math.min(gy(JN.x - 0.6, JN.z - 0.5), gy(JN.x + 0.6, JN.z + 0.5), gy(JN.x, JN.z));
  const jp = [];
  const box = (w, h, d, c, x, y, z, ry = 0) => jp.push(part(new THREE.BoxGeometry(w, h, d), c, M4(x, y, z, 0, ry)));
  const cy = (r, h, c, x, y, z, rx = 0, rz = 0, n = 10) => jp.push(part(new THREE.CylinderGeometry(r, r, h, n), c, M4(x, y, z, rx, 0, rz)));
  box(1.0, 0.72, 0.7, TEAL, JN.x, jy + 0.36, JN.z);                         // the box
  box(1.06, 0.06, 0.76, BRASS, JN.x, jy + 0.74, JN.z);                      // its lid's rim
  for (const s of [-1, 1]) box(0.08, 0.7, 0.08, BRASS, JN.x + s * 0.47, jy + 0.36, JN.z + 0.32);
  // the line in, from the ground on the west side (the column's side)
  cy(0.075, 0.5, COPPER, JN.x - 0.62, jy + 0.12, JN.z, 0, Math.PI / 2); cy(0.1, 0.06, BRASS, JN.x - 0.52, jy + 0.12, JN.z, 0, Math.PI / 2);
  // the vent: a tall pipe up from the lid's north corner, a cap; the red wheel on its stem, facing west
  const VX = JN.x - 0.25, VZ = JN.z - 0.18;
  cy(0.07, 1.5, COPPER, VX, jy + 1.5, VZ); cy(0.1, 0.05, BRASS, VX, jy + 0.8, VZ); cy(0.1, 0.05, BRASS, VX, jy + 1.6, VZ);
  jp.push(part(new THREE.ConeGeometry(0.16, 0.16, 10), COPPER_D, M4(VX, jy + 2.36, VZ)));
  cy(0.025, 0.22, BRASS, VX - 0.13, jy + 1.3, VZ, 0, Math.PI / 2);   // (the wheel's stem)
  // the line on to the harbour: out of the box's south face, along, and down into the ground; the brass wheel's stem on top
  const HX = JN.x + 0.15, HZ = JN.z + 0.62;
  cy(0.075, 0.5, COPPER, HX, jy + 0.3, JN.z + 0.5, Math.PI / 2); cy(0.1, 0.06, BRASS, HX, jy + 0.3, JN.z + 0.38, Math.PI / 2);
  cy(0.075, 0.42, COPPER, HX, jy + 0.12, HZ + 0.12);
  cy(0.025, 0.4, BRASS, HX, jy + 0.55, HZ - 0.05);
  // the gauge on the west face: its dial, a green band at the middle, a red at the top
  const GX = JN.x - 0.505, GY = jy + 0.5, GZ = JN.z + 0.12;
  cy(0.13, 0.02, WHITE, GX, GY, GZ, 0, Math.PI / 2, 16); cy(0.145, 0.015, BRASS, GX + 0.004, GY, GZ, 0, Math.PI / 2, 16);
  box(0.012, 0.05, 0.1, '#3aa04a', GX - 0.012, GY + 0.08, GZ);
  box(0.012, 0.09, 0.05, '#c8452f', GX - 0.012, GY + 0.02, GZ - 0.1);
  const jmesh = mesh(merge(jp), vc, 'heat17junction');
  col({ type: 'box', x: JN.x, z: JN.z + 0.12, hw: 0.68, hd: 0.62, top: jy + 0.8, noStand: true });
  col({ type: 'cyl', x: VX, z: VZ, r: 0.12, top: jy + 2.4, noStand: true });
  // the wheels (each its own mesh, to turn) and the needle
  const wheelGeo = (c) => { const p = [part(new THREE.TorusGeometry(0.17, 0.022, 6, 20), c), part(new THREE.CylinderGeometry(0.04, 0.04, 0.06, 8), BRASS, M4(0, 0, 0, Math.PI / 2))]; for (let i = 0; i < 4; i++) p.push(part(new THREE.BoxGeometry(0.32, 0.02, 0.018), c, M4(0, 0, 0, 0, 0, (i * Math.PI) / 4))); return merge(p); };
  const vWheel = mesh(wheelGeo(RED), vc, 'heat17vent'); vWheel.position.set(VX - 0.25, jy + 1.3, VZ); vWheel.rotation.set(0, Math.PI / 2, 0);
  const hWheel = mesh(wheelGeo(BRASS), vc, 'heat17harbour'); hWheel.position.set(HX, jy + 0.76, HZ - 0.05); hWheel.rotation.set(Math.PI / 2, 0, 0);
  const needle = mesh(merge([part(new THREE.BoxGeometry(0.01, 0.11, 0.014), '#1a1a1a', M4(0, 0.045, 0))]), vc, 'heat17needle');
  needle.position.set(GX - 0.016, GY, GZ);

  // ---------------------------------------------------------------- 3. the run by the harbour row, its gap, the length
  const ry0 = (z) => gy(RUN.x, z) + 0.32;
  const rp = [];
  const seg = (z0, z1) => { const y0 = ry0(z0), y1 = ry0(z1), L = Math.hypot(z1 - z0, y1 - y0), a = Math.atan2(y1 - y0, z1 - z0);
    rp.push(part(new THREE.CylinderGeometry(0.07, 0.07, L, 10), COPPER, M4(RUN.x, (y0 + y1) / 2, (z0 + z1) / 2, Math.PI / 2 - a))); };
  const flange = (z) => rp.push(part(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), BRASS, M4(RUN.x, ry0(z), z, Math.PI / 2)));
  // up out of the ground at the riser, along, the gap, along, and into the end house's wall
  { const z = RUN.z0, y = ry0(z); rp.push(part(new THREE.CylinderGeometry(0.07, 0.07, 0.6, 10), COPPER, M4(RUN.x, y - 0.22, z))); rp.push(part(new THREE.SphereGeometry(0.085, 10, 6), COPPER, M4(RUN.x, y, z))); }
  seg(RUN.z0, RUN.gap0); flange(RUN.gap0 - 0.02); flange(RUN.gap1 + 0.02); seg(RUN.gap1, RUN.z1);
  { const z = RUN.z1, y = ry0(z); rp.push(part(new THREE.SphereGeometry(0.085, 10, 6), COPPER, M4(RUN.x, y, z))); rp.push(part(new THREE.CylinderGeometry(0.07, 0.07, RUN.x - RUN.wall + 0.1, 10), COPPER, M4((RUN.x + RUN.wall) / 2 - 0.05, y, z, 0, 0, Math.PI / 2)));
    rp.push(part(new THREE.CylinderGeometry(0.12, 0.12, 0.04, 12), BRASS, M4(RUN.wall + 0.03, y, z, 0, 0, Math.PI / 2))); }
  // its brackets: a little iron post under it every metre and a half
  for (let z = RUN.z0 + 0.9; z < RUN.z1 - 0.3; z += 1.5) if (z < RUN.gap0 - 0.2 || z > RUN.gap1 + 0.2) { const y = ry0(z); rp.push(part(new THREE.BoxGeometry(0.06, y - gy(RUN.x, z), 0.06), IRON, M4(RUN.x, (y + gy(RUN.x, z)) / 2 - 0.07, z))); }
  mesh(merge(rp), vc, 'heat17run');
  // (the colliders: the run to the fence in short boxes, each to its own ground, so no pocket is left between them)
  for (let z = RUN.z0 - 0.2; z < RUN.z1; z += 1.7) { const z1 = Math.min(RUN.z1 + 0.15, z + 1.7), zc = (z + z1) / 2, g = Math.max(gy(RUN.x, z), gy(RUN.x, z1));
    col({ type: 'box', x: (RUN.fence + RUN.x + 0.12) / 2, z: zc, hw: (RUN.x + 0.12 - RUN.fence) / 2, hd: (z1 - z) / 2, top: g + 0.48, noStand: true }); }
  // the loose length: a metre of pipe with its two flanges, lying (or fitted)
  const lenGeo = merge([part(new THREE.CylinderGeometry(0.07, 0.07, 0.96, 10), COPPER), part(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), BRASS, M4(0, 0.47, 0)), part(new THREE.CylinderGeometry(0.11, 0.11, 0.05, 12), BRASS, M4(0, -0.47, 0))]);
  const length = mesh(lenGeo, vc, 'heat17length');
  const lenLie = { x: LEN.x, y: gy(LEN.x, LEN.z) + 0.11, z: LEN.z };
  const lenFit = { x: RUN.x, y: (ry0(RUN.gap0) + ry0(RUN.gap1)) / 2, z: (RUN.gap0 + RUN.gap1) / 2, rx: Math.PI / 2 - Math.atan2(ry0(RUN.gap1) - ry0(RUN.gap0), RUN.gap1 - RUN.gap0) };

  // ---------------------------------------------------------------- the row: heat posts by the doors, the warm panes
  const posts = [], pp = [];
  const POST = 0.45, SIDES = [1.45, 1.85, -1.45, -1.85];
  for (const b of rows) {
    const { o, x, z, g } = b, fz = z + o.d / 2 + POST, dx = x + (o.door?.x || 0);
    const s = SIDES.find((s) => clear(dx + s, fz, 0.32, g)) ?? null;
    if (s == null) continue;
    posts.push({ x: dx + s, z: fz, y: g - 0.04 });
  }
  const crystalM = new THREE.MeshStandardMaterial({ color: '#6a4a3a', roughness: 0.25, emissive: '#ff9a3c', emissiveIntensity: 0 });
  const gemG = new THREE.OctahedronGeometry(0.11, 0); gemG.scale(1, 1.7, 1);
  const gems = new THREE.Mesh(merge(posts.map((p) => part(gemG.clone(), '#ffffff', M4(p.x, p.y + 1.82, p.z)))), crystalM); gems.name = 'heat17gems'; gems.castShadow = false; if (posts.length) group.add(gems);
  for (const p of posts) col({ type: 'cyl', x: p.x, z: p.z, r: 0.2, top: p.y + 1.95, noStand: true, seeThrough: true });
  // (the post's cast body when ORDER-138's citadel export is in: one merged mesh; until then nothing but the crystal)
  if (posts.length) loadProps138('citadel').then(() => {
    const src = props138('citadel', 'heatPost'); if (!src) return;
    src.updateMatrixWorld(true);
    // (the kit's geometry keeps its own vertex colours; one without them takes its material's colour)
    for (const p of posts) src.traverse((m) => {
      if (!m.isMesh) return;
      const gg = m.geometry.index ? m.geometry.toNonIndexed() : m.geometry.clone();
      gg.applyMatrix4(new THREE.Matrix4().multiplyMatrices(M4(p.x, p.y, p.z), m.matrixWorld));
      if (!gg.attributes.normal) gg.computeVertexNormals();
      if (!gg.attributes.color || gg.attributes.color.itemSize !== 3) { const c = new THREE.Color(m.material?.color ?? TEAL), n = gg.attributes.position.count, a = new Float32Array(n * 3); for (let i = 0; i < n; i++) a.set([c.r, c.g, c.b], i * 3); gg.setAttribute('color', new THREE.BufferAttribute(a, 3)); }
      pp.push(gg);
    });
    if (pp.length) mesh(merge(pp), vc, 'heat17posts');
  }).catch(() => {});
  // the row's windows, front and back (as stage 2's night panes, 3 mm further out, so both never share a plane)
  const paneM = new THREE.MeshStandardMaterial({ color: '#2a1c10', emissive: '#ffb860', emissiveIntensity: 0, roughness: 0.4 });
  const quad = new THREE.PlaneGeometry(1, 1), T = 0.26, panes = [];
  for (const b of rows) {
    const { o, x, z, rot, g } = b, cs = Math.cos(rot), sn = Math.sin(rot);
    const side = { front: [0, o.d / 2 - T, 0], back: [0, -o.d / 2 + T, Math.PI], left: [-o.w / 2 + T, 0, -Math.PI / 2], right: [o.w / 2 - T, 0, Math.PI / 2] };
    for (const w of o.windows || []) {
      const [sx, sz, pr] = side[w.side], ww = (w.w ?? 0.8) - 0.1, hh = (w.h ?? 1.0) - 0.1, py = (w.y ?? 1.25) + (w.h ?? 1.0) / 2, pz = 0.095;
      const hx = sx + w.x * Math.cos(pr) + pz * Math.sin(pr), hz = sz - w.x * Math.sin(pr) + pz * Math.cos(pr);
      const q = quad.clone(); q.applyMatrix4(M4(x + cs * hx + sn * hz, g - 0.05 + py, z - sn * hx + cs * hz, 0, rot + pr, 0, ww, hh, 1)); panes.push(q);
    }
  }
  let paneMesh = null;
  if (panes.length) { const p = panes.map((q) => part(q, '#ffffff')); paneMesh = new THREE.Mesh(merge(p), paneM); paneMesh.name = 'heat17panes'; paneMesh.visible = false; group.add(paneMesh); }

  // ---------------------------------------------------------------- the covers along the buried line
  const A = along(ROUTE_A, STEP), B = along(ROUTE_B, STEP, 2.0);
  const covers = [];
  const keep = (list, segId) => { for (const p of list) { const y = gy(p.x, p.z); if (!clear(p.x, p.z, 0.05, y - 0.1)) continue; covers.push({ ...p, y, seg: segId }); } };
  keep(A.pts, 0); keep(B.pts, 1);
  const cg = merge([part(new THREE.CylinderGeometry(0.27, 0.29, 0.04, 14), '#303034', M4(0, 0.02, 0)), part(new THREE.CylinderGeometry(0.16, 0.16, 0.012, 14), '#ffffff', M4(0, 0.044, 0)),
    ...[-0.075, 0, 0.075].map((dx) => part(new THREE.BoxGeometry(0.03, 0.014, 0.2), '#202024', M4(dx, 0.05, 0)))]);
  const coverM = new THREE.MeshBasicMaterial({ vertexColors: true });
  const cov = new THREE.InstancedMesh(cg, coverM, Math.max(1, covers.length)); cov.name = 'heat17covers'; cov.castShadow = false; cov.receiveShadow = false;
  const dm = new THREE.Object3D(), tmpC = new THREE.Color();
  covers.forEach((c, i) => {
    const e = 0.4, nx = gy(c.x - e, c.z) - gy(c.x + e, c.z), nz = gy(c.x, c.z - e) - gy(c.x, c.z + e);
    dm.position.set(c.x, c.y - 0.005, c.z); dm.rotation.set(Math.atan2(nz, 2 * e), 0, Math.atan2(-nx, 2 * e)); dm.updateMatrix(); cov.setMatrixAt(i, dm.matrix); cov.setColorAt(i, COLD);
  });
  cov.count = covers.length; cov.instanceMatrix.needsUpdate = true; if (cov.instanceColor) cov.instanceColor.needsUpdate = true;
  cov.computeBoundingSphere?.();
  if (covers.length) group.add(cov);

  // ---------------------------------------------------------------- the state and its look
  let st = { on: false, h1: false, vent: true, harb: false, h3: false, taken: false };
  const front = [0, 0], want = [0, 0], LEN_S = [A.len, B.len];
  let row = 0, rowWant = 0, steamT = 0, knockT = 0, hissT = 0, wheelV = 0, wheelH = 0, needleA = -1.0, needleWant = -1.0;
  const reach = () => (!st.on ? 0 : !st.h1 ? 1 : !(st.harb && !st.vent) ? 2 : !st.h3 ? 3 : 4);
  function show() {
    const r = reach();
    if (J.broken) J.broken.visible = !st.h1;
    if (J.mended) J.mended.visible = !!st.h1;
    const lie = !st.taken && !st.h3;
    length.visible = lie || st.h3;
    if (st.h3) { length.position.set(lenFit.x, lenFit.y, lenFit.z); length.rotation.set(lenFit.rx, 0, 0); }
    else { length.position.set(lenLie.x, lenLie.y, lenLie.z); length.rotation.set(0, LEN.ry, Math.PI / 2); }
    want[0] = r >= 2 ? LEN_S[0] + 4 : 0; want[1] = r >= 3 ? LEN_S[1] + 4 : 0; rowWant = r >= 4 ? 1 : 0;
    needleWant = r < 2 ? -1.0 : st.vent ? -0.75 : st.harb ? 0.0 : 0.95;
    wheelV = st.vent ? 0 : Math.PI * 1.5; wheelH = st.harb ? Math.PI * 1.5 : 0;
  }
  show();
  const api = {
    sites: {
      joint: W(joint.x, joint.z + 1.1, joint.y), jointAt: W(joint.x, joint.z, joint.y),
      vent: W(VX - 0.95, VZ, jy + 1.3), ventAt: W(VX - 0.25, VZ, jy + 1.3),
      harbour: W(HX + 0.1, HZ + 0.75, jy + 0.76), harbourAt: W(HX, HZ, jy + 0.76),
      junction: W(JN.x, JN.z), gap: W(RUN.x + 0.6, (RUN.gap0 + RUN.gap1) / 2), gapAt: W(RUN.x, (RUN.gap0 + RUN.gap1) / 2, ry0(RUN.gap0)),
      length: W(LEN.x, LEN.z), row: W(-6, 62),
    },
    posts: posts.map((p) => W(p.x, p.z, p.y)), covers: covers.length, meshes: { jmesh, vWheel, hWheel, needle, length, gems, cov, get panes() { return paneMesh; } },
    state: () => ({ ...st, reach: reach(), front: [...front], row }),
    set(s, now = false) {
      st = { ...st, ...s }; show();
      if (now) { front[0] = want[0]; front[1] = want[1]; row = rowWant; needleA = needleWant; vWheel.rotation.z = wheelV; hWheel.rotation.z = wheelH; paint(); }
    },
    update(dt, hero) {
      // the front runs down the line; it drops back at once when the heat is sent away
      for (let s = 0; s < 2; s++) { if (want[s] > front[s]) front[s] = Math.min(want[s], front[s] + (s === 1 && front[0] < LEN_S[0] ? 0 : SPEED * dt)); else front[s] = want[s]; }
      row += (((front[1] >= LEN_S[1] || rowWant === 0) ? rowWant : 0) - row) * Math.min(1, dt * 1.2);
      needleA += (needleWant - needleA) * Math.min(1, dt * 3);
      needle.rotation.x = -needleA * 1.2 + Math.sin(performance.now() * 0.006) * (reach() >= 2 ? 0.03 : 0);
      vWheel.rotation.z += (wheelV - vWheel.rotation.z) * Math.min(1, dt * 6); hWheel.rotation.z += (wheelH - hWheel.rotation.z) * Math.min(1, dt * 6);
      paint();
      // steam where the heat gets out, near him only; the vent's hiss and the dammed line's knock
      const g = globalThis.game, P = g?.particles, h = hero?.pos;
      if (!h || !st.on) return;
      const near = (p, r) => Math.hypot(h.x - p.x, h.z - p.z) < r, r = reach();
      if ((steamT -= dt) <= 0) {
        steamT = 0.3;
        if (P && r === 1 && near(api.sites.jointAt, 45)) P.burst(joint.x + ox, joint.y + 0.15, joint.z + oz - 0.05, '#f2f2f2', 2, 0.6);
        if (P && r >= 2 && st.vent && near(api.sites.junction, 60)) { P.burst(VX + ox, jy + 2.45, VZ + oz, '#f4f4f4', 4, 1.1); }
        if (P && r === 3 && near(api.sites.gap, 50)) P.burst(RUN.x + ox, ry0(RUN.gap0) + 0.05, RUN.gap0 + oz + 0.08, '#f2f2f2', 3, 0.8);
      }
      if (r >= 2 && st.vent && near(api.sites.junction, 18) && (hissT -= dt) <= 0) { hissT = 2.2; g.audio?.play?.('steam', api.sites.junction); }
      if (r >= 2 && !st.vent && !st.harb && near(api.sites.junction, 18) && (knockT -= dt) <= 0) { knockT = 2.6; g.audio?.play?.('pipeKnock', api.sites.junction); }
    },
  };
  function paint() {
    if (covers.length) {
      const t = performance.now() * 0.002;
      covers.forEach((c, i) => { const k = Math.max(0, Math.min(1, (front[c.seg] - c.d) / 2.5)); tmpC.copy(COLD).lerp(WARM, k * (0.88 + 0.12 * Math.sin(t + c.d * 0.4))); cov.setColorAt(i, tmpC); });
      if (cov.instanceColor) cov.instanceColor.needsUpdate = true;
    }
    const n = LSKY.night || 0;
    crystalM.emissiveIntensity = row * (1.4 + 0.25 * Math.sin(performance.now() * 0.0022));
    crystalM.color.setRGB(0.42 + row * 0.5, 0.29 + row * 0.3, 0.23);
    if (paneMesh) { paneMesh.visible = row > 0.02; paneM.emissiveIntensity = row * (1.1 + 0.6 * n); }
  }
  paint();
  return api;
}
