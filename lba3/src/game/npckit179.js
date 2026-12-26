// NPCS-179 (docs/lba-maturity/NPCS-179.md): the small things that tell LBA2's returning people apart on the shared race
// bodies: a hat, a crown, dark glasses, a scarf, a bow tie, a rosette, a fishing rod, a walking stick, a closed umbrella,
// a tray, a bag of cough drops. Our own shapes, nothing from the original games.
//
// A person's def carries `kit: ['strawHat', 'basket', …]` (and `colors`: their clothes, characters.js DRESS_ROLES only,
// so the shared model is recoloured and never rebuilt). attachKit(rig, kit) fits each piece to the body it is given:
// a hat to the top of that head, glasses to its eyes, a scarf round its neck, a rod in its right hand. The places are
// read once from the rig at bind (the bones' rest offsets and the skinned mesh's own vertices), so the same piece fits a
// Grobo, a Quetch, a Sphero or a Sup.
//
// Cost: the pieces on one bone are one merged mesh on the game's shared vertex-colour material (no new program, no
// texture): a person with a hat and a rod is two more draws, none in the shadow pass. Geometry is built once per piece
// and body (cached by the model and the scale), shared by everyone who wears it.
import * as THREE from 'three';
import { part, merge, M4, MATL } from './gulls.js';
import { CAPS2312 } from './caps2312.js';   // (CHARROUND-2312: Ferdi's cap off his eyes; ?charround2312=old-caps)

import { S2312 } from './sleeve2312.js';
import { SOFT2512, peak2512 } from './soft2512.js';

// CHARROUND-2312 (registry row 453; `?charround2312=old` or `old-kit`: as it was). A Sphero is one body, face and all, with no
// head of its own to measure: its cap was fitted to a guessed box and hung 13 cm over the crest; its "chest" was the tip of the
// beak, so the Colonel's medals and Gleb's strap hung in the air before the face. A cap goes on the crest now, the medals and
// the strap lie on the coat (as many triangles as before). The same measure, a round
// chest's furthest point, held old Tim's bow tie and Miss Bloop's rosette off their chests: they lie where they are pinned. Odo's
// body has a hat already: no second one (story/bu70.js).
export const KIT2312 = !/(^|,)old(-kit)?(,|$)/.test(S2312.q);

const PI = Math.PI;
const cache = new Map();
const V = new THREE.Vector3();

// the rest position of a bone in the model's frame (bones carry no rotation at bind: characters.js assemble)
function restPos(bone, stop) { const p = new THREE.Vector3(); for (let b = bone; b && b !== stop && b.isBone; b = b.parent) p.add(b.position); return p; }
// the box of the vertices a bone carries most of (bind pose, the model's frame), or null
function boneBox(mesh, name) {
  const g = mesh?.geometry, bones = mesh?.skeleton?.bones; if (!g || !bones) return null;
  const k = bones.findIndex((b) => b.name === name); if (k < 0) return null;
  const pos = g.attributes.position, si = g.attributes.skinIndex, sw = g.attributes.skinWeight; if (!si || !sw) return null;
  const box = new THREE.Box3();
  for (let i = 0; i < pos.count; i++) {
    let best = -1, w = 0;
    for (let c = 0; c < 4; c++) { const wc = sw.getComponent(i, c); if (wc > w) { w = wc; best = si.getComponent(i, c); } }
    if (best === k && w > 0.5) box.expandByPoint(V.fromBufferAttribute(pos, i));
  }
  return box.isEmpty() ? null : box;
}
// where a ray from outside meets the coat at bind (the triangles the torso and the hips carry, no arm): { p, n, t }, or null. Only while
// a piece is built: once for each body
function caster(mesh, names) {
  const g = mesh.geometry, X = g.attributes.position, S = g.attributes.skinIndex, W = g.attributes.skinWeight, I = g.index, n = I ? I.count : X.count, on = mesh.skeleton.bones.map((b) => names.includes(b.name)), T = [];
  const mine = (v) => { let s = 0; for (let c = 0; c < 4; c++) if (on[S.getComponent(v, c)]) s += W.getComponent(v, c); return s > 0.5; };
  for (let i = 0; i < n; i += 3) { const v = [0, 1, 2].map((c) => (I ? I.getX(i + c) : i + c)); if (v.every(mine)) T.push(v.map((u) => new THREE.Vector3().fromBufferAttribute(X, u))); }
  const ray = new THREE.Ray(), q = new THREE.Vector3();
  return (o, d) => {
    ray.set(o, d); let best = null;
    for (const [a, b, c] of T) { if (!ray.intersectTriangle(a, b, c, false, q)) continue; const t = q.distanceTo(o); if (!best || t < best.t) best = { t, p: q.clone(), n: b.clone().sub(a).cross(c.clone().sub(a)).normalize() }; }
    if (best && best.n.dot(d) > 0) best.n.negate();
    return best;
  };
}
// what a body gives its pieces: the head's top and size, the eyes, the neck's height and front, the right hand
function measure(rig) {
  const j = rig.j, mesh = rig.mesh, top = j.body?.parent || null;
  const head = j.head, hp = head ? restPos(head, top) : new THREE.Vector3(0, rig.height * 0.9, 0);
  const hb0 = boneBox(mesh, head?.name), hb = hb0 || new THREE.Box3(new THREE.Vector3(-0.12, hp.y - 0.1, -0.12), new THREE.Vector3(0.12, rig.height, 0.12));
  const tb = boneBox(mesh, j.torso?.name);
  const eye = j.eyes?.[0] ? j.eyes[0].position.clone() : new THREE.Vector3(0, (hb.max.y - hp.y) * 0.45, hb.max.z - hp.z);
  // (the eyes' mesh: how far it stands out before its group's point, and how wide the pair is: the glasses' size)
  let ez = 0.01, ew = 0.2;
  const em = j.eyes?.[0]?.children?.[0]?.geometry; if (em) { em.computeBoundingBox(); ez = em.boundingBox.max.z; ew = em.boundingBox.max.x - em.boundingBox.min.x; }
  const np = j.neck ? restPos(j.neck, top) : hp.clone();
  const tp = j.torso ? restPos(j.torso, top) : np.clone();
  const hand = j.armR?.hand ? restPos(j.armR.hand, top) : new THREE.Vector3(-0.3, rig.height * 0.45, 0);
  const one = KIT2312 && !hb0 && !!tb, wide = one ? (tb.max.x - tb.min.x) * 0.33 : 0;   // (one body, no head: a Sphero; its cap goes by its breadth)
  return {
    one, cast: KIT2312 && tb ? caster(mesh, [j.torso.name, j.hips?.name]) : null, tp,
    // the head in its own bone's frame
    top: (one ? tb : hb).max.y - hp.y, w: one ? wide : hb.max.x - hb.min.x, d: one ? wide : hb.max.z - hb.min.z, cx: (hb.max.x + hb.min.x) / 2 - hp.x, cz: (hb.max.z + hb.min.z) / 2 - hp.z,
    front: hb.max.z - hp.z, eye, ez, es: Math.min(0.4, Math.max(0.16, ew * 0.9)),
    // the neck in the torso's frame: its height and how far forward the chest stands under it
    neckY: np.y - tp.y, chest: tb ? tb.max.z - tp.z : 0.15, chestW: tb ? tb.max.x - tb.min.x : 0.4, chestTop: tb ? tb.max.y - tp.y : np.y - tp.y,
    handY: hand.y,
  };
}

// ------------------------------------------------------------------ the pieces: { bone, build(m) → [parts] }
const cyl = (r0, r1, h, n = 10) => new THREE.CylinderGeometry(r0, r1, h, n);
const ball = (r, w = 10, h = 7) => new THREE.SphereGeometry(r, w, h);
const box = (x, y, z) => new THREE.BoxGeometry(x, y, z);
const ring = (r, t, n = 14) => new THREE.TorusGeometry(r, t, 5, n);
const hatAt = (m, sink) => ({ x: m.cx, y: m.top - sink, z: m.cz });
// a matrix that lays a piece on a spot p with the normal n: its z out along n, its y up (`up`: moved along that; `tip`: turned on its side)
const lay = (p, n, up = 0, tip = 0, out = 0) => {
  const z = n.clone(), x = new THREE.Vector3(0, 1, 0).cross(z).normalize(), y = z.clone().cross(x), q = p.clone().addScaledVector(y, up).addScaledVector(z, out);
  return new THREE.Matrix4().makeBasis(x, y, z).setPosition(q).multiply(new THREE.Matrix4().makeRotationX(tip));
};
// the frame of a piece pinned on the chest at (x, y): on the coat there and leaning as it does (or upright at the chest's front)
const pin = (m, x, y, out) => {
  const k = m.cast?.(new THREE.Vector3(m.tp.x + x, m.tp.y + y, 3), new THREE.Vector3(0, 0, -1));
  const F = k ? lay(k.p.sub(m.tp), k.n, 0, 0, out) : M4(x, y, m.chest + out);
  return (...a) => F.clone().multiply(M4(...a));
};
const PIECES = {
  // Zed's straw hat: a low crown and a wide frayed brim, a red band
  // (CHARROUND-2312: on Dunya's thick hair it stood like on a shelf. There the crown takes the hair in, the brim a hand lower on it
  // and a little back, tipped as the hair falls; as many triangles)
  strawHat: { bone: 'head', build: (m) => { const s = Math.min(m.w, m.d); if (m.bob) { const q = hatAt(m, s * 0.2), t = -0.06, up = (y) => M4(q.x, q.y + s * y * Math.cos(t), q.z + s * (y * Math.sin(t) - 0.06), t); return [
    part(cyl(s * 0.375, s * 0.43, s * 0.22, 12), '#e8cf7a', up(0.11)),
    part(cyl(s * 0.63, s * 0.65, s * 0.025, 16), '#dcbf62', up(0.01)),
    part(cyl(s * 0.433, s * 0.433, s * 0.05, 12), '#b8402a', up(0.045)),
  ]; } const p = hatAt(m, s * 0.1); return [
    part(cyl(s * 0.26, s * 0.3, s * 0.2, 12), '#e8cf7a', M4(p.x, p.y + s * 0.1, p.z)),
    part(cyl(s * 0.56, s * 0.58, s * 0.025, 16), '#dcbf62', M4(p.x, p.y + s * 0.01, p.z)),
    part(cyl(s * 0.305, s * 0.305, s * 0.05, 12), '#b8402a', M4(p.x, p.y + s * 0.04, p.z)),
  ]; } },
  // Carlo's flat cap and Anatole's: a soft crown, a short peak
  // (on a Sphero deeper, down over the crest: its tip just inside)
  flatCap: { bone: 'head', build: (m, c = '#6a5a48') => { const s = Math.min(m.w, m.d), k = m.one ? 0.51 : 0.34, p = hatAt(m, m.one ? s * (0.36 * k - 0.005) : s * 0.12); return [
    SOFT2512.peak && !m.one ? part(ball(s * 0.42, 10, 6), c, M4(p.x, p.y + s * 0.03, p.z - s * 0.05, 0, 0, 0, 1, 0.42, 1.05)) : part(ball(s * 0.36, SOFT2512.peak ? 10 : 12, 6), c, M4(p.x, p.y + s * 0.02, p.z - s * 0.02, 0, 0, 0, 1, k, 1.05)),
    part(SOFT2512.peak ? peak2512(s * 0.5, s * 0.024, s * 0.24) : box(s * 0.44, s * 0.03, s * 0.2), c, M4(p.x, p.y - s * 0.01, p.z + s * 0.36, 0.18)),   // (SOFTBODY-2512: a curved peak for the box, the crown as wide as the head; ?soft2512=old-peak)
  ]; } },
  sailorCap: { bone: 'head', build: (m) => PIECES.flatCap.build(m, '#2a3a5a') },
  // Ferdi's pilot cap: a leather dome with ear flaps' edge and goggles pushed up on its front
  // (CHARROUND-2312: it sat so low on a Grobo's head that its edge hid both his eyes, and the dome cut the goggles' glass:
  //  higher on the crown now, the goggles on its surface)
  pilotCap: { bone: 'head', build: (m) => { const s = Math.min(m.w, m.d), up = CAPS2312.on, p = hatAt(m, s * (up ? 0.05 : 0.16)), gy = s * (up ? 0.07 : 0.05), gz = p.z + s * (up ? 0.385 : 0.33), ga = up ? -0.45 : -0.3; return [
    part(ball(s * 0.4, 12, 7), '#7a4a2a', M4(p.x, p.y, p.z, 0, 0, 0, 1, 0.5, 1)),
    part(ring(s * 0.1, s * 0.025, 10), '#c8a050', M4(p.x - s * 0.13, p.y + gy, gz, ga)),
    part(ring(s * 0.1, s * 0.025, 10), '#c8a050', M4(p.x + s * 0.13, p.y + gy, gz, ga)),
    part(cyl(s * 0.09, s * 0.09, s * 0.02, 10), '#5a8ab0', M4(p.x - s * 0.13, p.y + gy, gz, PI / 2 + ga)),
    part(cyl(s * 0.09, s * 0.09, s * 0.02, 10), '#5a8ab0', M4(p.x + s * 0.13, p.y + gy, gz, PI / 2 + ga)),
  ]; } },
  // Tabata's wizard hat: tall, a little crooked, deep blue with gold stars, a wide brim
  starHat: { bone: 'head', build: (m) => { const s = Math.min(m.w, m.d), p = hatAt(m, s * 0.14), h = s * 1.15, out = [
    part(cyl(s * 0.6, s * 0.62, s * 0.03, 16), '#2a3a8a', M4(p.x, p.y, p.z)),
    part(new THREE.ConeGeometry(s * 0.34, h, 12), '#2a3a8a', M4(p.x, p.y + h / 2, p.z, -0.1, 0, 0.12)),
  ];
  for (let i = 0; i < 5; i++) { const a = i * 2.4, y = 0.2 + i * 0.15, r = s * 0.34 * (1 - y) + 0.004; out.push(part(new THREE.OctahedronGeometry(s * 0.06), '#f2d060', M4(p.x + Math.sin(a) * r + y * h * 0.12, p.y + y * h, p.z + Math.cos(a) * r - y * h * 0.1))); }
  return out; } },
  // the Colonel's faded beret, tilted, with its little badge
  beret: { bone: 'head', build: (m) => { const s = Math.min(m.w, m.d), p = hatAt(m, s * 0.1);
  if (m.one) {   // (over the crest, the badge on its front)
    const k = 0.44, r = s * 0.4, c = new THREE.Vector3(p.x + s * 0.06, m.top - r * k + s * 0.015, p.z), R = new THREE.Matrix4().makeRotationZ(-0.25), u = -0.45, e = 0.45;
    const at = new THREE.Vector3(Math.sin(u) * Math.cos(e) * r, Math.sin(e) * r * k, Math.cos(u) * Math.cos(e) * r), n = new THREE.Vector3(at.x, at.y / (k * k), at.z).normalize();
    return [part(ball(r, 12, 6), '#7a7a52', M4(c.x, c.y, c.z, 0, 0, -0.25, 1, k, 1)), part(cyl(s * 0.05, s * 0.05, s * 0.02, 8), '#d8b04a', lay(at.applyMatrix4(R).add(c), n.transformDirection(R), 0, PI / 2))];
  }
  return [
    part(ball(s * 0.4, 12, 6), '#7a7a52', M4(p.x + s * 0.06, p.y + s * 0.02, p.z, 0, 0, -0.25, 1, 0.26, 1)),
    part(cyl(s * 0.05, s * 0.05, s * 0.02, 8), '#d8b04a', M4(p.x - s * 0.18, p.y + s * 0.05, p.z + s * 0.32, PI / 2 - 0.2)),
  ]; } },
  // Queen Astrid's crown: a gold band, five points, a red stone at the front
  bigCrown: { bone: 'head', build: (m) => { const s = Math.min(m.w, m.d), p = hatAt(m, s * 0.06), r = s * 0.3, out = [part(cyl(r, r * 1.05, s * 0.12, 14), '#f2c45a', M4(p.x, p.y + s * 0.06, p.z))];
    for (let i = 0; i < 5; i++) { const a = i * 2 * PI / 5; out.push(part(new THREE.ConeGeometry(s * 0.06, s * 0.18, 5), '#f2c45a', M4(p.x + Math.sin(a) * r, p.y + s * 0.2, p.z + Math.cos(a) * r))); }
    out.push(part(ball(s * 0.045, 8, 6), '#c8302a', M4(p.x, p.y + s * 0.07, p.z + r * 1.02)));
    return out; } },
  // Johnny Rocket's dark glasses: two round black lenses and a gold bar, before the eyes
  shades: { bone: 'eyes', build: (m) => { const e = m.eye, s = m.es, r = s * 0.12, z = e.z + m.ez + s * 0.04, dx = Math.max(s * 0.16, r * 1.3); return [
    part(cyl(r, r, s * 0.02, 12), '#16161c', M4(e.x - dx, e.y, z, PI / 2)),
    part(cyl(r, r, s * 0.02, 12), '#16161c', M4(e.x + dx, e.y, z, PI / 2)),
    part(box(dx * 2 - r * 1.6, s * 0.02, s * 0.02), '#d8b04a', M4(e.x, e.y + r * 0.3, z)),
  ]; } },
  // Miss Bloop's half-moon reading glasses, low on her face
  halfMoons: { bone: 'eyes', build: (m) => { const e = m.eye, s = m.es, r = s * 0.11, z = e.z + m.ez + s * 0.05, dx = s * 0.17; return [
    part(new THREE.TorusGeometry(r, s * 0.012, 4, 10, PI), '#d8b04a', M4(e.x - dx, e.y - r * 0.6, z, 0, 0, PI)),
    part(new THREE.TorusGeometry(r, s * 0.012, 4, 10, PI), '#d8b04a', M4(e.x + dx, e.y - r * 0.6, z, 0, 0, PI)),
    part(box(dx * 2 - r * 2, s * 0.015, s * 0.015), '#d8b04a', M4(e.x, e.y - r * 0.6, z)),
  ]; } },
  // a silk scarf round the neck, one end down the chest (Johnny's white, Ferdi's pilot's cream)
  scarf: { bone: 'torso', build: (m, c = '#f4f0e6') => { const r = Math.max(0.08, m.chestW * 0.3), y = m.neckY - 0.01; return [
    part(new THREE.TorusGeometry(r, r * 0.28, 6, 14), c, M4(0, y, (m.chest - r) * 0.5, PI / 2, 0, 0, 1, 1, 0.7)),
    part(box(r * 0.5, r * 1.6, r * 0.2), c, M4(r * 0.4, y - r * 0.85, m.chest * 0.9 + r * 0.1, -0.15, 0, 0.15)),
  ]; } },
  pilotScarf: { bone: 'torso', build: (m) => PIECES.scarf.build(m, '#efe2c4') },
  // Old Tim's bow tie
  bowTie: { bone: 'torso', build: (m) => { const s = Math.max(0.06, m.chestW * 0.12), y = Math.min(m.neckY, m.chestTop) - s * 0.6, B = pin(m, 0, y, 0.01); return [
    part(new THREE.ConeGeometry(s * 0.5, s, 4), '#1a1a22', B(-s * 0.5, 0, 0, 0, 0, PI / 2)),
    part(new THREE.ConeGeometry(s * 0.5, s, 4), '#1a1a22', B(s * 0.5, 0, 0, 0, 0, -PI / 2)),
    part(ball(s * 0.22, 6, 5), '#1a1a22', B(0, 0, 0.005)),
  ]; } },
  // Miss Bloop's curator's rosette, pinned on the chest
  rosette: { bone: 'torso', build: (m) => { const s = Math.max(0.07, m.chestW * 0.13), B = pin(m, -m.chestW * 0.2, m.neckY * 0.55, 0.005); return [
    part(cyl(s * 0.6, s * 0.6, 0.012, 12), '#8a3aa8', B(0, 0, 0, PI / 2)),
    part(cyl(s * 0.32, s * 0.32, 0.016, 10), '#f2d060', B(0, 0, 0.006, PI / 2)),
    part(box(s * 0.22, s * 0.9, 0.01), '#8a3aa8', B(-s * 0.15, -s * 0.8, 0, 0, 0, 0.2)),
    part(box(s * 0.22, s * 0.9, 0.01), '#8a3aa8', B(s * 0.15, -s * 0.8, 0, 0, 0, -0.2)),
  ]; } },
  // the Colonel's medals: three small discs on ribbons
  medals: { bone: 'torso', build: (m) => { const s = Math.max(0.05, m.chestW * 0.08), y = m.neckY * 0.5, z = m.chest + 0.005, out = [];
    if (m.one) {   // (beside the face, on the coat: each lies as the coat does there)
      const col = ['#c83a2a', '#2a5aa8', '#e8c040'], w = m.chestW;
      const down = new THREE.Vector3(0, 0, -1), on = (x, y) => m.cast(new THREE.Vector3(x, y, 3), down);
      for (let i = 0; i < 3; i++) {
        const x = w * 0.237 + i * s * 0.95, k = on(x, 1.05), d = on(x, 1.05 - s * 0.7); if (!k || !d) continue;
        out.push(part(box(s * 0.7, s * 0.8, 0.01), col[i], lay(k.p.sub(m.tp), k.n, 0, 0, 0.004)), part(cyl(s * 0.35, s * 0.35, 0.012, 8), '#d8b04a', lay(d.p.sub(m.tp), k.n.clone().add(d.n).normalize(), 0, PI / 2, 0.018)));
      }
      return out;
    }
    for (let i = 0; i < 3; i++) { const x = m.chestW * 0.12 + i * s * 1.1; out.push(part(box(s * 0.7, s * 0.8, 0.01), ['#c83a2a', '#2a5aa8', '#e8c040'][i], M4(x, y, z))); out.push(part(cyl(s * 0.35, s * 0.35, 0.012, 8), '#d8b04a', M4(x, y - s * 0.7, z + 0.004, PI / 2))); }
    return out; } },
  // in the right hand (the hand's frame: down its −y when the arm hangs)
  // Felix's rod: out forward and up, a reel, the line's first metre hanging
  rod: { bone: 'hand', build: () => { const L = 2.1, a = 0.95; return [
    part(cyl(0.008, 0.02, L, 6), '#8a6a3a', M4(0, -0.05 + Math.cos(a) * L / 2, Math.sin(a) * L / 2, a)),
    part(cyl(0.035, 0.035, 0.03, 10), '#3a3a44', M4(0.03, -0.03, 0.06, 0, 0, PI / 2)),
    part(cyl(0.003, 0.003, 0.9, 3), '#e8e8e8', M4(0, -0.05 + Math.cos(a) * L - 0.45, Math.sin(a) * L)),
  ]; } },
  // a walking stick to the ground (the Colonel's)
  stick: { bone: 'hand', build: (m) => { const L = Math.max(0.5, m.handY - 0.02); return [
    part(cyl(0.018, 0.016, L, 6), '#5a3a22', M4(0, -L / 2, 0.04)),
    part(ball(0.03, 6, 5), '#d8b04a', M4(0, 0.01, 0.04)),
  ]; } },
  // Leone's umbrella, furled, carried like a cane (the one that was stolen once)
  umbrella: { bone: 'hand', build: (m) => { const L = Math.max(0.5, m.handY - 0.03); return [
    part(cyl(0.012, 0.012, L, 6), '#3a2a22', M4(0, -L / 2, 0.05)),
    part(new THREE.ConeGeometry(0.06, L * 0.62, 8), '#b8405a', M4(0, -L * 0.52, 0.05, PI)),
    part(new THREE.TorusGeometry(0.045, 0.012, 4, 8, PI), '#3a2a22', M4(0, 0.03, 0.005, 0, PI / 2, 0)),
  ]; } },
  // Old Tim's tray, flat in the hand, two glasses on it
  tray: { bone: 'hand', build: () => [
    part(cyl(0.2, 0.2, 0.015, 14), '#c8c4cc', M4(-0.12, -0.06, 0.06)),
    part(cyl(0.03, 0.025, 0.09, 8), '#bfe0e8', M4(-0.16, 0.0, 0.02)),
    part(cyl(0.03, 0.025, 0.09, 8), '#e8c060', M4(-0.07, 0.0, 0.11)),
  ] },
  // Amos's paper bag of cough drops
  drops: { bone: 'hand', build: () => [
    part(box(0.09, 0.12, 0.06), '#f2ece0', M4(0, -0.09, 0.03)),
    part(box(0.092, 0.03, 0.062), '#c8302a', M4(0, -0.06, 0.03)),
  ] },
};
// a Sphero's satchel: at its side under the arm, the strap a flat band round the shoulder, lying on the coat
function bagOf(m) {
  const X = m.chestW * 0.222, W = 0.02, side = m.cast(new THREE.Vector3(3, 0.76, 0.02), new THREE.Vector3(-1, 0, 0)), x = (side ? side.p.x : X) + 0.055, y = 0.76 - m.tp.y, N = 6, c = new THREE.Vector3(X, 0.98, 0), P = [];
  const from = -0.45, to = PI + 0.45, at = (e, a) => X + e * W + 0.07 * Math.min(1, Math.max(0, 0.35 - Math.sin(a)) / 0.8);   // (its ends go out to the bag)
  const r = (e, a) => { const d = new THREE.Vector3(0, Math.sin(a), Math.cos(a)), k = m.cast(new THREE.Vector3(at(e, a), c.y, 0).addScaledVector(d, 3), d.clone().negate()); return k ? Math.max(0, 3 - k.t) : 0; };
  for (let i = 0; i <= N; i++) { const a = from + ((to - from) * i) / N; P.push([-1, 1].map((e) => ({ a, r: r(e, a) }))); }
  // (between two joints the coat stands out: they go out by that)
  for (let pass = 0; pass < 6; pass++) for (let i = 0; i < N; i++) for (let k = 1; k < 6; k++) for (const e of [0, 1]) {
    const A = P[i][e], B = P[i + 1][e], t = k / 6, qy = Math.sin(A.a) * A.r * (1 - t) + Math.sin(B.a) * B.r * t, qz = Math.cos(A.a) * A.r * (1 - t) + Math.cos(B.a) * B.r * t, a = Math.atan2(qy, qz), d = r(e ? 1 : -1, a) - Math.hypot(qy, qz);
    if (d > 1e-4) { const w = (1 - t) * (1 - t) + t * t; A.r += (d * (1 - t)) / w; B.r += (d * t) / w; }
  }
  const v = P.map((l) => l.map((q, e) => [at(e ? 1 : -1, q.a), c.y + Math.sin(q.a) * (q.r + 0.006) - m.tp.y, Math.cos(q.a) * (q.r + 0.006)])), pos = [];
  for (let i = 0; i < N; i++) for (const t of [v[i][0], v[i][1], v[i + 1][1], v[i][0], v[i + 1][1], v[i + 1][0]]) pos.push(...t);
  const band = new THREE.BufferGeometry(); band.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); band.computeVertexNormals();
  return [part(box(0.12, 0.26, 0.3), '#8a5a2a', M4(x, y, 0.02)), part(box(0.125, 0.1, 0.305), '#6a4220', M4(x, y + 0.09, 0.02)), part(box(0.03, 0.2, 0.22), '#f2ead6', M4(x - 0.02, y + 0.06, 0.0)), part(band, '#5a3a1a')];
}
// Gleb the Chronicler: round glasses, his big notebook and pencil in hand, a satchel of notebooks
Object.assign(PIECES, {
  roundSpecs: { bone: 'eyes', build: (m) => { const e = m.eye, s = m.es, r = s * 0.13, z = e.z + m.ez + s * 0.035, dx = Math.max(s * 0.17, r * 1.25); return [
    part(new THREE.TorusGeometry(r, s * 0.014, 4, 14), '#3a2a1a', M4(e.x - dx, e.y, z)),
    part(new THREE.TorusGeometry(r, s * 0.014, 4, 14), '#3a2a1a', M4(e.x + dx, e.y, z)),
    part(box(dx * 2 - r * 2, s * 0.016, s * 0.016), '#3a2a1a', M4(e.x, e.y + r * 0.2, z)),
  ]; } },
  notebook: { bone: 'hand', build: () => [
    part(box(0.035, 0.3, 0.22), '#7a2a2a', M4(0.0, -0.12, 0.05)),
    part(box(0.03, 0.29, 0.2), '#f2ead6', M4(0.004, -0.12, 0.05)),
    part(cyl(0.008, 0.008, 0.16, 6), '#f2c43a', M4(-0.025, -0.06, 0.05, 0.3)),   // (his pencil, held with it)
  ] },
  satchel: { bone: 'torso', build: (m) => { if (m.one) return bagOf(m); const x = m.chestW * 0.5 + 0.04, y = -Math.max(0.12, m.neckY * 0.45); return [
    part(box(0.12, 0.26, 0.3), '#8a5a2a', M4(x, y, 0.02)),
    part(box(0.125, 0.1, 0.305), '#6a4220', M4(x, y + 0.09, 0.02)),
    part(box(0.03, 0.2, 0.22), '#f2ead6', M4(x - 0.02, y + 0.16, 0.0)),
    part(box(0.02, m.neckY + 0.3, 0.04), '#5a3a1a', M4(x * 0.3, y * 0.2 + m.neckY * 0.3, m.chest * 0.85, 0, 0, -0.75)),
  ]; } },
});
// PEOPLE-162: Old Fenn's broom (the Hacienda's courtyard): held like the stick, leant forward so its straw stands on the
// ground before him (clear of a long coat's hem); u: along the handle from the fist, down is negative
Object.assign(PIECES, {
  broom: { bone: 'hand', build: (m) => { const L = Math.max(0.5, m.handY - 0.02), t = 0.42, c = Math.cos(t), s = Math.sin(t), S = 0.3, up = 0.3, D = L / c - S;
    const at = (u) => [0, u * c, 0.04 - u * s];
    return [
      part(cyl(0.016, 0.016, up + D, 6), '#8a6a3a', M4(...at((up - D) / 2), -t)),
      part(new THREE.ConeGeometry(0.15, S, 8), '#c8963c', M4(...at(-D - S / 2), -t, 0, 0, 1, 1, 0.45)),
      part(cyl(0.03, 0.03, 0.05, 8), '#8a3a2a', M4(...at(-D + 0.02), -t)),
    ]; } },
});
export const KIT_PIECES = Object.keys(PIECES);

const BONE = (rig, b) => (b === 'hand' ? rig.j?.armR?.hand : b === 'handL' ? rig.j?.armL?.hand : b === 'eyes' ? (rig.j?.eyes?.[0]?.parent || rig.j?.head) : rig.j?.[b]);
// put a person's pieces on their rig (once); returns the meshes added
export function attachKit(rig, kit, key = '') {
  if (!rig || !kit?.length) return [];
  const m = measure(rig), byBone = new Map(); m.bob = /^lharWoman_d/.test(key);   // (a thick cap of hair: Dunya's, twins2312.js)
  // (one mesh a bone: pieces whose bones are the same one are merged, a Sphero's glasses with its satchel on its body)
  for (const name of kit) { const P = PIECES[name]; if (!P) continue; const b = BONE(rig, P.bone); if (!b) continue; if (!byBone.has(b)) byBone.set(b, []); byBone.get(b).push(name); }
  const out = [];
  for (const [bone, names] of byBone) {
    const k = key + '|' + bone.name + '|' + names.join(',');
    let geo = cache.get(k);
    if (!geo) { geo = merge(names.flatMap((n) => PIECES[n].build(m))); geo.computeBoundingSphere(); cache.set(k, geo); }
    const mesh = new THREE.Mesh(geo, MATL);
    mesh.castShadow = false; mesh.receiveShadow = false; mesh.name = 'kit179';
    bone.add(mesh);
    out.push(mesh);
  }
  return out;
}
