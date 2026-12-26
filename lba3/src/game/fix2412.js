// The owner on v251 (24.12), Desert Island (docs/lba-maturity/FEEDBACK-REGISTRY.md rows 543-545):
//   palms   "the tree stands oddly and I don't like its texture": every Blender palm's trunk was stored inside out (its faces
//           looked inward, so only its far inner side was drawn, dark and with no foot). Turned outward, lighter, each course
//           a little different (desertblend2212.js); the one on the town's paving stands in a planted square. ?palm2412=old
//   pour    "when it is repaired the water should come from the pump, not the other way": the pipe's stream was drawn only
//           once the pool was four fifths full. It runs now from the moment the pump does, down to the water as it rises,
//           its streaks and its splash moving the way it flows (desert.js). ?pour2412=old
//   spare   "the wire and the sign are needless, there are no mines here"; "three lamps side by side and one in the middle of
//           the way": the wire coils and the skull signs south of the town, and our two lamp posts beside the original's
//           double lamp at the plaza's north-west, gone (desert1812/kesh.js). ?spare2412=old
import * as THREE from 'three';
const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || ''); } catch { return new URLSearchParams(); } })();
export const PALM2412 = Q.get('palm2412') !== 'old', POUR2412 = Q.get('pour2412') !== 'old';

// a trunk's geometry turned outward, in place (a clone of the kit's); its colours: the kit's own, a course lighter or darker
// than the next, darkest under each course's lip; the shading baked on the inward faces is not used
export function palmTrunkOut(g) {
  const I = g.index, N = g.attributes.normal, P = g.attributes.position, C = g.attributes.color;
  for (let i = 0; i < I.count; i += 3) { const a = I.getX(i); I.setX(i, I.getX(i + 1)); I.setX(i + 1, a); }
  for (let i = 0; i < N.count; i++) {
    N.setXYZ(i, -N.getX(i), -N.getY(i), -N.getZ(i));
    const y = P.getY(i), course = Math.floor((y + 0.05) / 0.42), k = 1.18 * (0.93 + 0.14 * ((course * 0.618) % 1)) * (N.getY(i) < -0.4 ? 0.55 : 1);
    C.setXYZ(i, C.getX(i) * k, C.getY(i) * k, C.getZ(i) * k);
  }
  return g;
}

// the pump's stream: from the pipe's mouth (x, y, z), thrown (dx, dz) ahead, down to the water at level(). update(dt, on)
export function pumpPour(group, x, y, z, dx, dz, level) {
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const c = cv.getContext('2d');
  c.fillStyle = '#7cc6ec'; c.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 22; i++) { const w = 3 + (i * 7) % 6, h = 22 + (i * 13) % 40; c.fillStyle = i % 3 ? 'rgba(235,250,255,0.85)' : 'rgba(60,140,200,0.55)'; const px = (i * 23) % 64, py = (i * 47) % 128; for (const o of [0, -128]) c.fillRect(px, py + o, w, h); }
  const map = new THREE.CanvasTexture(cv); map.wrapS = map.wrapT = THREE.RepeatWrapping; map.colorSpace = THREE.SRGBColorSpace; map.repeat.set(1, 1);
  const G = new THREE.Group(); G.position.set(x, y, z); G.rotation.y = Math.atan2(dx, dz); G.visible = false; group.add(G);
  const reach = 0.62, wm = new THREE.MeshStandardMaterial({ map, roughness: 0.25, transparent: true, opacity: 0.88, emissive: '#2a5a78', emissiveIntensity: 0.35 });
  // (a parabola of 1 m fall, laid out along +z; the group's y scale sets its foot on the water)
  const curve = new THREE.QuadraticBezierCurve3(new THREE.Vector3(0, 0, -0.1), new THREE.Vector3(0, 0.02, reach * 0.62), new THREE.Vector3(0, -1, reach));
  const stream = new THREE.Mesh(new THREE.TubeGeometry(curve, 10, 0.1, 8), wm); stream.name = 'pour2412'; G.add(stream);
  const uv = stream.geometry.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, uv.getY(i) * 2, uv.getX(i) * 1.2);   // (its length down the picture)
  const rm = new THREE.MeshBasicMaterial({ color: '#e6f8ff', transparent: true, opacity: 0.6, depthWrite: false });
  const rings = [0, 1].map(() => { const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 24), rm); r.rotation.x = -Math.PI / 2; G.add(r); return r; });
  const K = 18, sp = new Float32Array(K * 3), sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  const splash = new THREE.Points(sg, new THREE.PointsMaterial({ color: '#f2fcff', size: 0.09, transparent: true, opacity: 0.9, depthWrite: false })); splash.frustumCulled = false; G.add(splash);
  let run = 0;
  return { stream, ring: rings[0], group: G, update(dt, t, on, wet = true) {
    if (!on) { G.visible = false; run = 0; return; }
    G.visible = true; run = Math.min(1, run + dt / 0.5);   // (it comes out of the pipe and falls)
    const fall = Math.max(0.15, y - level()) * run; stream.scale.set(1, fall, 0.4 + 0.6 * run);
    map.offset.y = (map.offset.y - dt * 1.6) % 1;   // (the streaks run from the mouth down)
    rings.forEach((r, i) => { const u = (t * 0.7 + i / 2) % 1; r.position.set(0, -fall + 0.03, reach); r.scale.setScalar(0.12 + 0.75 * u); r.visible = wet && run >= 1 && u < 0.92; });
    splash.visible = run >= 1;
    for (let k = 0; k < K; k++) { const u = (t * 1.7 + k * 0.381) % 1, a = k * 2.4, q = u * 0.34; sp[k * 3] = Math.cos(a) * q; sp[k * 3 + 1] = -fall + 0.02 + u * 0.75 - u * u * 0.8; sp[k * 3 + 2] = reach + Math.sin(a) * q; }
    sg.attributes.position.needsUpdate = true;
  } };
}
