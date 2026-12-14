// CH18-FEST (docs/lba-maturity/CH18-FEST.md; CH17-18-PLAN.he.md chapter 18, "the end: a celebration of the two planets
// on the island"): what the celebration is seen by, built with the island and its Library (principal68.js), only under
// chapter 18's switch (?ch18=old, ?ch1718=old, ?principal68=old: none of it). The story is story/ch18fest.js.
//   fest18({ group, col, physics, gy, ox, oz, stall })   the old grounds' market, extended: two more stalls beside the one
//                         Grumm and Ondine built (restore17.js stall17), each the built stall's own mesh shown again (its
//                         geometry and material: one draw each), and a line of little flags from stall to stall over the
//                         counters. Hidden, their colliders off, until set(true).
//                         → { set(on), on, site, stalls: [{ x, z, a }], spots: { id: { x, z, a } } } (world)
//   festLib18(B, R, W, D) the Library's hall: the heat the old headquarters' line brings (CH17-EVIDENCE's press) runs
//                         along the front wall, either side of the door, in kit 126's copper pipe; the hall's lamps a
//                         warmer light. Hidden, colliders off, until set(true). R.fest18lib = { set(on), on }
// The lanterns themselves are stage 2's (principal68s2.js lanterns.set: the flames lit by day too).
// Cost: the two stalls' meshes (two draws, near the old grounds), the flags one vertex-coloured mesh; in the Library one
// merged group (the kit's shared materials). No light added, no texture, nothing animated. Colliders: one box a stall;
// the Library's pipe runs one box each.
// Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { mergeGeos, VC } from './kit.js';
import { loadKit126, kit126 } from './kit126.js';
import { mergeStatic } from '../engine/merge.js';
import { STALL_SPREAD, awningFade } from './awningfade.js';   // (STALL-SPREAD, row 355: below; ?stallspread=old none of it)

const STALL_HW = 1.4, STALL_HD = 0.62;
const FLAGS = ['#e8433a', '#f4c430', '#3a8fd8', '#f6efe0', '#58b04a', '#8f4fc1'];
// where the two new stalls may stand, in the built stall's frame (its counter's front to -z): the first one of each list
// that is clear of everything already standing and nearly level
const WEST = [[-6.0, 0.4], [-6.0, 1.4], [-6.6, -0.6], [-5.4, 2.2], [-7.4, 0.6], [-4.0, 3.4]];
const EAST = [[6.0, 0.2], [6.0, 1.3], [6.6, -0.8], [5.4, 2.2], [7.4, 0.4], [4.2, 3.4]];

export function fest18({ group, col, physics, gy, ox, oz, stall, updaters = null }) {
  const M = stall?.meshes; if (!M) return null;
  const cx = M.at.x, cz = M.at.z, y0 = M.y;
  // clear: no solid collider within the stall's footprint (and 0.5 m round it); the ground level to 0.3 m
  const clear = (x, z) => {
    const wx = x + ox, wz = z + oz;
    for (let i = -2; i <= 2; i++) for (let k = -1; k <= 1; k++) {
      const px = wx + i * STALL_HW / 2, pz = wz + k * STALL_HD;
      for (const c of physics.near(px, pz)) {
        if (!c.enabled || c.tread || c.fill || c.top < gy(x, z) + 0.3) continue;
        if (physics._inside(c, px, pz, 0.55)) return false;
      }
    }
    const h = [[-STALL_HW, -STALL_HD], [STALL_HW, -STALL_HD], [-STALL_HW, STALL_HD], [STALL_HW, STALL_HD]].map(([a, b]) => gy(x + a, z + b));
    return Math.max(...h) - Math.min(...h) < 0.3;
  };
  const pick = (list) => { for (const [dx, dz] of list) if (clear(cx + dx, cz + dz)) return [cx + dx, cz + dz]; return null; };
  const at = [pick(WEST), pick(EAST)];
  const G = new THREE.Group(); G.name = 'fest18'; G.visible = false; group.add(G);
  const stalls = [], cols = [], spots = {};
  // the built stall's meshes are island-local about (cx, y0, cz): each new stall a group at its own spot, the mesh moved back
  at.forEach((p, i) => {
    if (!p) return;
    const [x, z] = p, y = gy(x, z), holder = new THREE.Group();
    holder.position.set(x, y, z);
    const m = new THREE.Mesh((i ? M.b : M.a).geometry, (i ? M.b : M.a).material);
    m.position.set(-cx, -y0, -cz); m.castShadow = true; m.receiveShadow = true; holder.add(m); G.add(holder);
    // (STALL-SPREAD: the built stall's canvas is a mesh apart now (restore17.js): shown again here too, with a material of
    //  its own, faded as the built stall's; the counter's box to just under it, as there)
    const aw = M.awnings?.[i ? 'b' : 'a'];
    if (STALL_SPREAD && aw) {
      const a = new THREE.Mesh(aw.geometry, aw.material.clone()); a.name = aw.name + '_fest'; a.position.copy(m.position); a.castShadow = true; a.receiveShadow = true; holder.add(a);
      if (updaters) awningFade(a, updaters, { room: 'p68', head: true, mid: true });
    }
    const c = col({ type: 'box', x, z, hw: 1.33, hd: 0.5, top: y + 0.97, noStand: true, ...(STALL_SPREAD ? { seeThrough: true } : {}) }); c.enabled = false; cols.push(c);
    // (STALL-SPREAD: as the built stall's: its front half to just under the canvas, 6 cm out more, under the valance, and
    //  its two ends (a jump along it from either side went over the 0.97 m back half); the keeper's side between them as it was)
    if (STALL_SPREAD) for (const [bx, bz, hw, hd] of [[x, z - 0.28, 1.33, 0.28], [x - 1.13, z, 0.2, 0.5], [x + 1.13, z, 0.2, 0.5]]) {
      const f = col({ type: 'box', x: bx, z: bz, hw, hd, top: y + 2.05, noStand: true, seeThrough: true }); f.enabled = false; cols.push(f);
    }
    stalls.push({ x: x + ox, z: z + oz, a: 0, y });
  });
  // the flags: from each new stall's back post to the built stall's nearer back post (both stand in every state of it)
  const posts = (x, z, y) => [[x - 1.25, y + 2.3, z + 0.45], [x + 1.25, y + 2.3, z + 0.45]];
  const mid = posts(cx, cz, y0), list = [];
  const line = (a, b, seed) => {
    const len = Math.hypot(b[0] - a[0], b[2] - a[2]), sag = 0.2 + len * 0.04, n = Math.max(3, Math.floor(len / 0.42));
    const pt = (u) => [a[0] + (b[0] - a[0]) * u, a[1] + (b[1] - a[1]) * u - Math.sin(u * Math.PI) * sag, a[2] + (b[2] - a[2]) * u];
    const ry = Math.atan2(-(b[2] - a[2]), b[0] - a[0]);
    for (let k = 0; k < n; k++) {
      const p = pt((k + 0.5) / n), seg = new THREE.BoxGeometry(len / n + 0.01, 0.018, 0.018);
      list.push(colorize(seg, '#d8c8a0', new THREE.Matrix4().compose(new THREE.Vector3(...p), new THREE.Quaternion().setFromEuler(new THREE.Euler(0, ry, Math.atan2(pt((k + 1) / n)[1] - pt(k / n)[1], len / n))), new THREE.Vector3(1, 1, 1))));
      if (!k) continue;
      const q = pt(k / n), tri = new THREE.BufferGeometry();
      const w = 0.15, s = Math.cos(ry), c = -Math.sin(ry);
      tri.setAttribute('position', new THREE.Float32BufferAttribute([q[0] - s * w, q[1], q[2] - c * w, q[0] + s * w, q[1], q[2] + c * w, q[0], q[1] - 0.3, q[2]], 3));
      tri.computeVertexNormals();
      list.push(colorize(tri, FLAGS[(k + seed) % FLAGS.length], new THREE.Matrix4()));
    }
  };
  if (at[0]) { const [x, z] = at[0]; line(posts(x, z, gy(x, z))[1], mid[0], 0); }
  if (at[1]) { const [x, z] = at[1]; line(mid[1], posts(x, z, gy(x, z))[0], 3); }
  if (list.length) {
    const mat = VC(); mat.side = THREE.DoubleSide;
    const fl = new THREE.Mesh(mergeGeos(list, true), mat); fl.name = 'fest18flags'; fl.castShadow = false; fl.receiveShadow = false; G.add(fl);
  }
  // who stands where (world): behind each new stall's counter, facing out; Zoé and Arthur before the west one; the
  // crews' delegate between the stalls
  const W = (x, z, a) => ({ x: x + ox, z: z + oz, a });
  const face = (fx, fz, tx, tz) => Math.atan2(tx - fx, tz - fz);
  if (at[0]) { const [x, z] = at[0]; spots.zbee1 = W(x, z + 0.95, Math.PI); spots.zoe = W(x - 0.45, z - 1.5, face(x - 0.45, z - 1.5, x - 0.2, z)); spots.arthur = W(x + 0.4, z - 1.4, face(x + 0.4, z - 1.4, x + 0.1, z)); }
  if (at[1]) { const [x, z] = at[1]; spots.ztri1 = W(x, z + 0.95, Math.PI); }
  { const x = cx + (at[1] ? 3.0 : -3.0), z = cz - 1.9; spots.c17_esmer = W(x, z, face(x, z, cx, cz)); }
  spots.zmole1 = stall.spots.after.zmole1; spots.p68_hessa = stall.spots.after.p68_hessa;
  let on = false;
  return {
    set(b) { b = !!b; if (b === on) return; on = b; G.visible = b; for (const c of cols) c.enabled = b; },
    get on() { return on; },
    site: { x: cx + ox, z: cz + oz, y: y0 },
    stalls, spots,
  };
}
function colorize(g, color, m) {
  const n = g.attributes.position.count, c = new THREE.Color(color), a = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) { a[i * 3] = c.r; a[i * 3 + 1] = c.g; a[i * 3 + 2] = c.b; }
  g.setAttribute('color', new THREE.BufferAttribute(a, 3));
  return [g, m];
}

// ---------------------------------------------------------------- the Library warmed
// (the hall's frame: 14 x 10 m, the door in the middle of the front wall at z = D/2; the bedrolls and blankets keep
//  0.4 m from the runs: principal68s2.js libraryS2)
const RUN_Y = 0.34, RUN_Z = 0.2, RUNS = [[-6.4, -1.4], [1.4, 6.4]];
export function festLib18(B, R, W, D) {
  const z = D / 2 - RUN_Z, cols = [];
  const G = new THREE.Group(); G.name = 'fest18lib'; G.visible = false; B.group.add(G);
  for (const [a, b] of RUNS) {
    const c = B.col((a + b) / 2, z, (b - a) / 2, 0.14, RUN_Y + 0.14, { noStand: true }); c.enabled = false; cols.push(c);
  }
  loadKit126().then(() => {
    for (const [a, b] of RUNS) for (let x = a + 0.5; x <= b - 0.49; x += 1) { const m = kit126('pipeStraight'); if (!m) continue; m.position.set(x, RUN_Y, z); G.add(m); }
    mergeStatic(G, {});
  }).catch(() => {});
  // the hall's own lamps a warmer light (their strengths are the light pool's: userData.base, interiors.js light)
  const lamps = (R.lights || []).filter((l) => l.isPointLight).map((l) => ({ l, c: l.color.clone(), b: l.userData.base }));
  const warm = new THREE.Color('#ffc890');
  let on = false;
  R.fest18lib = {
    set(v) {
      v = !!v; if (v === on) return; on = v; G.visible = v; for (const c of cols) c.enabled = v;
      for (const s of lamps) { s.l.color.copy(v ? s.c.clone().lerp(warm, 0.55) : s.c); if (s.b != null) s.l.userData.base = v ? s.b * 1.15 : s.b; }
    },
    get on() { return on; },
  };
  void W;
  return R.fest18lib;
}
