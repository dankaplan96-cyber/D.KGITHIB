// VEHICLES-2212 (registry row 426; docs/lba-maturity/VEHICLES-2212.md): each craft reads as whose it is, and is one craft
// wherever it is met. Six items of the vehicles survey, approved by the owner from its pictures. `?vehicles2212=old`
// brings back every one, `=old-<name>` (several joined by commas) only that one. Read once, at load.
//   ferry        The harbour ferry wore the Project's teal and brass, and Vesk comes in on her: she read as his. A cream
//                hull with a red band, navy trim, and her name on boards round the cabin's roof: CITADEL FERRY
//                (ferry2112.js; one model for every berth, film and scene; ?ferryticket=old keeps the Project's paint).
//   hamglider    The Hamalayi's glider was another craft and flew tail first. It is Hesk's (valveroom.js buildGlider), on
//                its skids on the slope; its collider the fuselage, as at Citadel and the Desert (hamalayi.js).
//   basinboat    The second boat in the Desert's basin had the ferry's colours. A local fishing boat now: ochre and brown
//                planks (desertd5.js; the kit's geometry as it was).
//   dorans       Doran's old boat at Port-Belooga was three boxes. The kit's oldBoat, with floorboards (principal68.js).
//   patience     Captain Ossel's sky ferry carried the Project's emblem. Her name instead: PATIENCE (zeelich.js).
//   twogliders   In the network chapter the story's glider and the field's stood in each region at once. There is one: the
//                field's is away meanwhile, and the field's board flies him with Hesk's (story/index.js, story/kesh.js,
//                story/network.js fieldFlight, travel.js).
// (imports nothing of the game: read by ferry2112.js, desertd5.js, story/*)
import * as THREE from 'three';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('vehicles2212') || ''; } catch { return ''; } })();
const on = (name) => Q !== 'old' && !Q.split(',').includes('old-' + name);
export const V2212 = { ferry: on('ferry'), hamglider: on('hamglider'), basinboat: on('basinboat'), dorans: on('dorans'), patience: on('patience'), twogliders: on('twogliders') };

// ---------------------------------------------------------------- painted names
// a sign's texture and material: capitals in `ink` on `bg`, a thin rule inside its edge. `rows`: [{ w, h, text }] one under the
// other in one texture; returns the material and each row's uv box
export function nameSign(rows, { bg, ink, rule, font = 'bold', glow = 0.16, W = 1024 }) {
  const H = 256, c = document.createElement('canvas'); c.width = W; c.height = H;
  const x = c.getContext('2d'); x.fillStyle = bg; x.fillRect(0, 0, W, H);
  let y = 0; const uv = [];
  for (const { w, h, text } of rows) {
    const k = Math.min(W / w, (H / rows.length) / h), pw = Math.floor(w * k), ph = Math.floor(h * k), b = ph * 0.045;
    x.strokeStyle = rule; x.lineWidth = b; x.strokeRect(b * 1.6, y + b * 1.6, pw - b * 3.2, ph - b * 3.2);
    x.fillStyle = ink; x.textAlign = 'center'; x.textBaseline = 'alphabetic';
    let fs = ph * 0.92; x.font = `${font} ${fs}px sans-serif`;
    const m = x.measureText(text), room = pw - ph * 0.55, sx = Math.min(1.15, room / m.width);
    x.save(); x.translate(pw / 2, y + ph / 2 + fs * 0.36); x.scale(sx, 1); x.fillText(text, 0, 0); x.restore();
    uv.push([0, 1 - (y + ph) / H, pw / W, 1 - y / H]); y += Math.ceil(H / rows.length);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return { uv, mat: new THREE.MeshStandardMaterial({ map: t, roughness: 0.6, emissive: '#ffffff', emissiveMap: t, emissiveIntensity: glow }) };
}
// quads (each: a w × h plane under a matrix, its uv box) in one geometry
export function signFaces(list) {
  const P = [], N = [], U = [], I = [], v = new THREE.Vector3(), nm = new THREE.Matrix3();
  for (const { w, h, m, uv: [u0, v0, u1, v1] } of list) {
    const o = P.length / 3; nm.getNormalMatrix(m);
    for (const [a, b] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      v.set(a * w / 2, b * h / 2, 0).applyMatrix4(m); P.push(v.x, v.y, v.z);
      v.set(0, 0, 1).applyMatrix3(nm).normalize(); N.push(v.x, v.y, v.z);
      U.push(a < 0 ? u0 : u1, b < 0 ? v0 : v1);
    }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  return geo(P, N, U, I);
}
function geo(P, N, U, I, C = null) {
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3));
  if (U) g.setAttribute('uv', new THREE.Float32BufferAttribute(U, 2));
  if (C) g.setAttribute('color', new THREE.Float32BufferAttribute(C, 3));
  if (I) g.setIndex(I);
  g.computeBoundingSphere(); g.computeBoundingBox();
  return g;
}

// ---------------------------------------------------------------- patience: her name on both sides of the envelope
// The envelope's outline (zeelich.js: a lathe turned along x, 1.6 times as long): [radius, along]. The panel lies on it, 3 cm
// off, forward of its brass band.
const ENV = [[0, -2.0], [0.9, -1.85], [1.6, -1.3], [1.95, -0.4], [2.0, 0.4], [1.8, 1.4], [1.3, 2.3], [0.7, 2.9], [0, 3.2]], LONG = 1.6;
const envR = (x) => { const a = x / LONG; for (let i = 1; i < ENV.length; i++) if (a <= ENV[i][1]) { const [r0, a0] = ENV[i - 1], [r1, a1] = ENV[i]; return r0 + (r1 - r0) * (a - a0) / (a1 - a0); } return 0; };
export function patienceName() {
  const X0 = 0.2, X1 = 3.7, H = 0.95, nx = 14, ny = 4, S = nameSign([{ w: X1 - X0, h: H, text: 'PATIENCE' }], { bg: '#f4ece4', ink: '#5a2c4a', rule: '#5a2c4a', W: 768 });
  const [u0, v0, u1, v1] = S.uv[0], P = [], N = [], U = [], I = [];
  for (const s of [-1, 1]) {
    const o = P.length / 3;
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= ny; j++) {
      const x = X0 + ((X1 - X0) * i) / nx, r = envR(x) + 0.03, th = (j / ny - 0.5) * (H / r), sl = (envR(x + 0.05) - envR(x - 0.05)) / 0.1, k = 1 / Math.hypot(1, sl);
      P.push(x, r * Math.sin(th), s * r * Math.cos(th)); N.push(-sl * k, Math.sin(th) * k, s * Math.cos(th) * k);
      const f = i / nx; U.push(u0 + (u1 - u0) * (s > 0 ? f : 1 - f), v0 + (v1 - v0) * (j / ny));
    }
    for (let i = 0; i < nx; i++) for (let j = 0; j < ny; j++) { const a = o + i * (ny + 1) + j, b = a + ny + 1; if (s > 0) I.push(a, b, b + 1, a, b + 1, a + 1); else I.push(a, b + 1, b, a, a + 1, b + 1); }
  }
  return { geo: geo(P, N, U, I), mat: S.mat };
}

// ---------------------------------------------------------------- basinboat: the kit's harbourBoat in a fishing boat's paint
// Its pieces told apart by where they are and their hue; each one's light and dark (the plates' jitter, the baked shade) kept
const FISH = { hull: '#dda24a', keel: '#4a3426', plank: '#80573a', inside: '#b08a5e', cabin: '#b08a5e', roof: '#5e4836', funnel: '#3c342e', top: '#dda24a' };
const boats = new Map();
export function basinBoatPaint(name, kind, g) {
  if (!V2212.basinboat || name !== 'harbourBoat' || !g || (kind !== 'metal' && kind !== 'stone')) return g;
  if (boats.has(g)) return boats.get(g);
  const t = g.clone(), p = g.attributes.position, n = g.attributes.normal, C = g.attributes.color, out = new Float32Array(C.array), c = new THREE.Color(), h = {}, to = new THREE.Color();
  for (let i = 0; i < p.count; i++) {
    c.fromBufferAttribute(C, i).getHSL(h, THREE.SRGBColorSpace);
    const hue = h.h * 360, y = p.getY(i), x = p.getX(i), z = p.getZ(i), teal = hue > 165 && hue < 215 && h.s > 0.2, red = (hue < 16 || hue > 350) && h.s > 0.3;
    let key = null, base = 0.5;
    if (kind === 'metal') {
      if (y > 3.6 && y < 5.2 && Math.abs(z + 1.7) < 0.6 && (teal || red)) { key = teal ? 'funnel' : 'top'; base = teal ? 0.39 : 0.5; }
      else if (teal) { key = 'hull'; base = 0.39; } else if (red) { key = 'keel'; base = 0.5; }
    } else if (y > 3.49) { key = 'roof'; base = 0.5; }   // (the roof, all of it)
    else if (Math.abs(x) < 1.76 && z > -2.46 && z < 1.47 && y > 1.39) {   // (the cabin: its walls and the band; the windows' glass and the door as they are)
      if (teal) { if (y > 2.33 && y < 2.47) { key = 'plank'; base = 0.39; } } else if (h.l > 0.42) { key = 'cabin'; base = 0.8; }
    } else if (z < -4.97 && n.getZ(i) < -0.5) { key = 'hull'; base = 0.93; }   // (the transom)
    else { const outside = n.getX(i) * x > 0; key = outside ? 'plank' : 'inside'; base = 0.9; }
    if (!key) continue;
    const k = Math.max(0.45, Math.min(1.15, h.l / base)); to.set(FISH[key]).multiplyScalar(k ** 1.6);   // (the shade is light in sRGB, the colour linear)
    out.set([to.r, to.g, to.b], i * 3);
  }
  t.setAttribute('color', new THREE.BufferAttribute(out, 3)); t.userData = { ...g.userData }; boats.set(g, t);
  return t;
}

// ---------------------------------------------------------------- dorans: the kit's oldBoat floated as the boxes were, with a floor
// The boxes' gunwale stood 0.7 m over the sea; the piece's is at 0.2 of its own frame. RIDE lifts it to the same; the
// floorboards lie 0.2 m over the sea, under the rope coil: the hull's inside half-breadth there, every 0.25 m along it.
export const DORAN2212 = { ride: 0.5, floor: -0.3 };
const HALF = [[-3.2, 0.15], [-2.95, 0.37], [-2.7, 0.5], [-2.45, 0.61], [-2.2, 0.71], [-1.95, 0.78], [-1.7, 0.86], [-1.45, 0.92], [-1.2, 0.96], [-0.95, 0.99], [-0.7, 1.02], [-0.45, 1.02], [-0.2, 1.03], [0.05, 1.03], [0.3, 1.0], [0.55, 0.98], [0.8, 0.95], [1.05, 0.9], [1.3, 0.85], [1.55, 0.78], [1.8, 0.69], [2.05, 0.6], [2.3, 0.5], [2.55, 0.37], [2.8, 0.23], [3.05, 0.08]];
export function doranFloor() {
  const P = [], N = [], I = [], C = [], c = new THREE.Color(), y = DORAN2212.floor;
  for (let i = 1; i < HALF.length; i++) {
    const [x0, w0] = HALF[i - 1], [x1, w1] = HALF[i], o = P.length / 3; c.set(i % 2 ? '#7a5a3a' : '#6a4a32');
    for (const [x, z] of [[x0, -w0], [x0, w0], [x1, w1], [x1, -w1]]) { P.push(x, y, z); N.push(0, 1, 0); C.push(c.r, c.g, c.b); }
    I.push(o, o + 1, o + 2, o, o + 2, o + 3);
  }
  return geo(P, N, null, I, C);
}

// ---------------------------------------------------------------- hamglider: on its skids on a slope
// the pose of a glider (its skids 1.2 m apart, z -1.1 to 1.5, their foot 2 cm up its frame) at (x, z) turned yaw on the ground
// H(x, z): its skids' plane laid on the ground under their four ends, `sink` m into the snow
export function onSkids(g, H, x, z, yaw, sink = 0.03) {
  const c = Math.cos(yaw), s = Math.sin(yaw), at = (lx, lz) => H(x + c * lx + s * lz, z - s * lx + c * lz);
  const [bl, br, fl, fr] = [at(-0.6, -1.1), at(0.6, -1.1), at(-0.6, 1.5), at(0.6, 1.5)];
  g.rotation.set(-Math.atan((fl + fr - bl - br) / 2 / 2.6), yaw, Math.atan((br + fr - bl - fl) / 2 / 1.2), 'YXZ');
  g.position.set(x, 0, z); g.updateMatrix();
  const v = new THREE.Vector3(); let d = 0;
  for (const [lx, lz] of [[-0.6, -1.1], [0.6, -1.1], [-0.6, 1.5], [0.6, 1.5]]) { v.set(lx, 0.02, lz).applyMatrix4(g.matrix); d += H(v.x, v.z) - v.y; }
  g.position.y = d / 4 - sink; g.updateMatrix();
}

// a stone of radius r at (dx, dz) from a glider turned yaw: under its body or its skids, or on the 6 m it slides forward
export const gliderRun = (dx, dz, yaw, r) => { const c = Math.cos(yaw), s = Math.sin(yaw), l = dx * s + dz * c; return Math.abs(dx * c - dz * s) < 1.1 + r && l > -3 - r && l < 9 + r; };

// ---------------------------------------------------------------- twogliders: the field's glider away while the story's stands
// true while the network chapter's own glider stands in region r (network.js decorate, showProps)
export const storyGlider = (story, r) => V2212.twogliders && story.cur?.key === 'network' && !!story.cur.gliderAt?.[r];
// a parked glider back in its place: not while he stands in it (its box and 0.6 m round it): then as soon as he is off it
export function gliderFree(game, v, hw = 0.9, hd = 2.9) {
  const h = game.hero?.pos; if (!h || !V2212.twogliders) return true;
  const p = v.getWorldPosition(new THREE.Vector3()); if (Math.hypot(h.x - p.x, h.z - p.z) > 4.5) return true;
  const f = new THREE.Vector3(0, 0, 1).transformDirection(v.matrixWorld), a = Math.atan2(f.x, f.z), dx = h.x - p.x, dz = h.z - p.z;
  return Math.abs(dx * Math.cos(a) - dz * Math.sin(a)) > hw + 0.6 || Math.abs(dx * Math.sin(a) + dz * Math.cos(a)) > hd + 0.6;
}
