// DESERT-1812 b (docs/lba-maturity/DESERT-1812-TEMPLE.md; the owner approved the sheet, 18.12): the Temple of Bù's way
// in from Temple-Park as the park's head piece. Built by desert.js last, just before the island's batch is merged:
//   - what stood there goes (desert1812plan.js CLEAR1812): the island batch's parts and the colliders in those boxes
//     (today's corner front is not built at all: bu70.js; its rocks, scree and shrubs never placed: desert.js placeClear);
//   - the kit's pieces (assets/poly/desert1812.json: the temple front, its forecourt, two obelisks) into the island's
//     batch, their box colliders into physics, the big ones the camera's volumes too;
//   - the hooks the old front carried, at the kit's named spots: the door's ring (temple161plan.js PARK_DOOR, read by
//     story/bu70.js doors() and exitTo('bu161-park')), the grille across the way in until chapter 4 (setParkOpen), the
//     board and its read (bu_parkgate), Odo's lamp on the east newel's shelf with its offering, his broom by the west
//     jamb (park170.js's corner; its swept flags and ramp retired), his spot outdoors (guide);
//   - an old save standing inside the new stone: out onto the forecourt or the terrace (R.saneSpot, as DESERT-BREAK's).
// `?desert1812=old`: none of this, and the island exactly as before.
import * as THREE from 'three';
import { pm, tm, bbox, cyl, lathe, cached } from './kit.js';
import { kitMaterial } from './kitpack.js';
import { roomOcc, occCollider } from './roomocc.js';
import { glowSprite } from './interiors.js';
import { canvasTex } from './props.js';
import { D1812, DESERT1812_KIT, SITE, TERRACE_Y, DOOR1812, CLEAR1812, in1812 } from './desert1812plan.js';

const rod = (B, a, b, r, mat, seg = 6) => {   // (a round bar from a to b, in the island's batch)
  const A = new THREE.Vector3(...a), Bv = new THREE.Vector3(...b), d = Bv.clone().sub(A), len = d.length();
  const m = new THREE.Matrix4().compose(A.clone().add(Bv).multiplyScalar(0.5), new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), d.normalize()), new THREE.Vector3(1, 1, 1));
  B.addM(cyl(r, r, len, seg), mat, m);
};

// C: { R, B, col, H, W, group, physics, ox, oz } (desert.js's, before B.build)
export function buildDesert1812(C) {
  if (!D1812) return null;
  const { R, B, col, H, W, group, physics, ox, oz } = C;
  const out = (R.d1812 = { cleared: { parts: 0, meshes: 0, colliders: 0 }, cols: [], kit: false });

  // ---------------------------------------------------------------- 1 what stood there goes
  for (const [mat, list] of B.items) {
    const keep = list.filter(([, m]) => !in1812(m.elements[12], m.elements[14]));
    out.cleared.parts += list.length - keep.length;
    if (keep.length) B.items.set(mat, keep); else B.items.delete(mat);
  }
  for (const o of [...group.children]) {
    if (!(o.isMesh || o.isSprite) || o.isInstancedMesh || o.isBatchedMesh || o.name === 'terrain') continue;
    if (in1812(o.position.x, o.position.z)) { group.remove(o); out.cleared.meshes++; }
  }
  for (const c of physics.colliders) if (c.enabled && in1812(c.x - ox, c.z - oz)) { c.enabled = false; out.cleared.colliders++; }

  // ---------------------------------------------------------------- 2 the kit's pieces
  const D = DESERT1812_KIT.data();
  const camVol = (c, name) => occCollider(roomOcc(R, physics.terrain), c, { name });
  const place = (name, x, y, z) => {
    const E = D?.pieces?.[name]; if (!E) return null;
    for (const kind of Object.keys(E.slots)) B.add(DESERT1812_KIT.geometry(name, kind), kitMaterial(kind), x, y, z);
    for (const k of E.colliders) {
      // (the flight's bricks, 10 m wide, a stair as the island's others are: they never push, the height under the feet
      //  decides; each runs on 12 cm under the next one up, so there is no seam under groundAt's 5 cm shrink)
      const flight = name === 'buTemple' && k.tread && Math.abs(k.w - 10) < 0.01 && k.h <= 2.5 + 1e-6, run = flight ? 0.12 : 0;
      const c = col({ type: 'box', x: x + k.x, z: z + k.z - run / 2, hw: Math.abs(k.w) / 2, hd: Math.abs(k.d) / 2 + run / 2, rot: k.ry || 0, top: y + k.y + k.h, bottom: y + k.y,
        ...(flight ? { stair: true } : k.tread ? { tread: true } : {}), ...(k.noStand ? { noStand: true } : {}) });
      out.cols.push(c);
      if (k.noStand && k.h >= 4) camVol(c, 'desert1812 ' + name);   // (the pylons, the walls, the columns, the entablature)
    }
    return E;
  };
  const T = place('buTemple', SITE.x, SITE.y, SITE.z);
  place('buForecourt', SITE.x, SITE.y, SITE.z);
  const sp = (k) => { const s = T?.spots?.[k]; return s ? { x: SITE.x + s.p[0], y: SITE.y + s.p[1], z: SITE.z + s.p[2], a: s.a ?? 0, r: s.r } : null; };
  for (const k of ['obeliskW', 'obeliskE']) { const s = sp(k); if (s) place('buObelisk', s.x, SITE.y, s.z); }
  out.kit = !!T;
  // the way in's own floor, from the wall's face back to the dark (the kit's terrace stops at the face; the cut sand
  // under it showed in the doorway): flags in the reveal's shade, a tread he stands on to the door's ring
  { const z0 = SITE.z - 9.0, z1 = DOOR1812.z - 2.3, zc = (z0 + z1) / 2, d = z0 - z1;
    B.add(bbox(3.0, 0.12, d, 0.01, 1), pm('#9c8a74', 0.9), SITE.x, TERRACE_Y - 0.06, zc);
    out.cols.push(col({ type: 'box', x: SITE.x, z: zc, hw: 1.5, hd: d / 2, top: TERRACE_Y, bottom: TERRACE_Y - 0.3, tread: true })); }
  if (!T) console.warn('desert1812: the kit did not come; the ground and the hooks are laid, the stone is not');

  const M = {
    iron: pm('#4a4440', 0.55, { metalness: 0.5 }), darkWood: tm('wood', { color: '#6a4528' }), kerb: pm('#b9ab94', 0.9, { flatShading: true }),
    clay: pm('#c4724a', 0.85), date: pm('#5a2e1a', 0.6), wood: tm('wood', { color: '#9a6a40' }), straw: pm('#d4b264', 0.95, { flatShading: true }),
    cord: pm('#8a5a3a', 0.9), stem: pm('#4a7a34', 0.9), pink: pm('#e2708a', 0.7), yellow: pm('#f0c03a', 0.7),
  };
  const bead = () => cached('p170-bead', () => new THREE.IcosahedronGeometry(1, 0));

  // ---------------------------------------------------------------- 3 the grille across the way in (until chapter 4)
  const grille = new THREE.Group(); grille.name = 'desert1812 grille'; group.add(grille);
  const gz = DOOR1812.z + 0.8, gy = TERRACE_Y, GW = 1.5;
  for (let k = 0; k <= 10; k++) { const m = new THREE.Mesh(cyl(0.035, 0.035, 4.2, 6, 0), M.iron); m.position.set(SITE.x - GW + 0.1 + k * (2 * GW - 0.2) / 10, gy + 2.1, gz); grille.add(m); }
  for (const yy of [0.35, 2.0, 3.7]) { const m = new THREE.Mesh(bbox(2 * GW, 0.09, 0.07, 0.01, 1), M.iron); m.position.set(SITE.x, gy + yy, gz + 0.03); grille.add(m); }
  { const m = new THREE.Mesh(bbox(0.16, 0.2, 0.09, 0.01, 1), M.iron); m.position.set(SITE.x + 0.15, gy + 1.3, gz + 0.08); grille.add(m); }   // (its lock)
  grille.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  const gcol = col({ type: 'box', x: SITE.x, z: gz, hw: GW, hd: 0.12, top: gy + 4.2, bottom: gy - 0.1, noStand: true, seeThrough: true });

  // ---------------------------------------------------------------- 4 the board by the way up, its read
  const S = sp('sign') || { x: SITE.x - 8.1, z: SITE.z + 1.8, a: 0.25 };
  { const sx = S.x, sz = S.z, ry = S.a, g = SITE.y + 0.1;
    const t = canvasTex(512, 160, (c, w, h) => {
      c.fillStyle = '#7a4434'; c.fillRect(0, 0, w, h); c.strokeStyle = 'rgba(250,236,210,0.7)'; c.lineWidth = 6; c.strokeRect(8, 8, w - 16, h - 16);
      c.fillStyle = 'rgba(252,240,216,0.95)'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.font = 'bold 64px sans-serif'; c.fillText('TEMPLE OF BÙ', w / 2, h / 2 - 14); c.font = 'bold 28px sans-serif'; c.fillText('▼  THE OLD WAY DOWN', w / 2, h / 2 + 44);
    });
    const board = new THREE.Mesh(new THREE.PlaneGeometry(1.9, 0.6), new THREE.MeshStandardMaterial({ map: t, roughness: 0.9 }));
    board.position.set(sx, g + 1.55, sz); board.rotation.y = ry; board.receiveShadow = true; board.name = 'desert1812 board'; group.add(board);
    B.add(bbox(2.0, 0.7, 0.06, 0.01, 1), M.darkWood, sx - Math.sin(ry) * 0.04, g + 1.55, sz - Math.cos(ry) * 0.04, 0, ry, 0);
    for (const s of [-1, 1]) { const px = sx + Math.cos(ry) * s * 0.85, pz = sz - Math.sin(ry) * s * 0.85;
      B.add(cyl(0.06, 0.07, 1.9, 6, 0), M.darkWood, px - Math.sin(ry) * 0.08, g + 0.95, pz - Math.cos(ry) * 0.08);
      out.cols.push(col({ type: 'cyl', x: px - Math.sin(ry) * 0.08, z: pz - Math.cos(ry) * 0.08, r: 0.08, top: g + 1.9, noStand: true, seeThrough: true })); }
    out.read = { id: 'bu_parkgate', ...W(sx + Math.sin(ry) * 1.2, sz + Math.cos(ry) * 1.2), r: 1.1 };
    R.reads.push(out.read);
  }

  // ---------------------------------------------------------------- 5 Odo's corner, here now: the lamp, the offering, the broom
  const pieces = [];
  const L = sp('shelfE') || { x: SITE.x + 5.6, y: SITE.y + 1.06, z: SITE.z + 1.63 };
  { const nx = L.x, sy = L.y, fz = L.z;
    B.add(lathe([[0.001, 0], [0.06, 0.004], [0.075, 0.025], [0.05, 0.045], [0.02, 0.05], [0.025, 0.062]], 12), M.clay, nx, sy, fz + 0.1);   // the oil lamp
    B.add(bbox(0.05, 0.015, 0.035, 0.005, 1), M.clay, nx + 0.08, sy + 0.035, fz + 0.1);                   // its spout
    const flameM = new THREE.MeshStandardMaterial({ color: '#fff0b0', emissive: '#ffb040', emissiveIntensity: 2.2, roughness: 0.5 }); flameM.userData.keep315 = true;   // (LAMPS-315: Odo keeps it lit)
    const flame = new THREE.Mesh(cached('p170-flame', () => new THREE.SphereGeometry(0.022, 8, 6).scale(1, 1.9, 1)), flameM);
    flame.position.set(nx + 0.1, sy + 0.08, fz + 0.1); flame.castShadow = false; flame.name = 'park170 flame'; group.add(flame);
    const halo = glowSprite('#ffc070', 0.3, 0.55); halo.position.set(nx + 0.1, sy + 0.09, fz + 0.13); halo.name = 'park170 glow'; group.add(halo);
    pieces.push({ name: 'lamp', x: nx, z: fz + 0.1, y: sy });
    // the offering below it on the forecourt's flags: a clay bowl of dates, a flower laid across them
    const bx = nx + 0.1, bz = fz + 0.75, by = SITE.y + 0.1;
    B.add(lathe([[0.001, 0], [0.07, 0.005], [0.15, 0.05], [0.17, 0.09], [0.155, 0.095]], 14), M.clay, bx, by, bz);
    for (let k = 0; k < 7; k++) { const a = k * 2.4, rr = k ? 0.07 : 0; B.add(bead(), M.date, bx + Math.cos(a) * rr, by + 0.085 + (k ? 0 : 0.02), bz + Math.sin(a) * rr, 0, a, 0.3, 0.022, 0.02, 0.04); }
    rod(B, [bx - 0.18, by + 0.1, bz + 0.02], [bx + 0.05, by + 0.13, bz - 0.04], 0.006, M.stem, 5);
    for (let k = 0; k < 5; k++) { const a = k * Math.PI * 0.4; B.add(bead(), M.pink, bx + 0.07 + Math.cos(a) * 0.03, by + 0.14, bz - 0.05 + Math.sin(a) * 0.03, 0, a, 0, 0.028, 0.01, 0.016); }
    B.add(bead(), M.yellow, bx + 0.07, by + 0.148, bz - 0.05, 0, 0, 0, 0.014, 0.01, 0.014);
    pieces.push({ name: 'offering', x: bx, z: bz, y: by });
  }
  const Bm = sp('broom') || { x: SITE.x - 1.85, y: TERRACE_Y, z: SITE.z - 8.5 };
  { const hx = Bm.x, hz = Bm.z + 0.2, g = TERRACE_Y, tx = Bm.x, tz = DOOR1812.z + 0.72, ty = g + 1.3, lean = Math.atan2(hz - tz, ty - g);   // (against the west jamb's face)
    B.add(cyl(0.035, 0.11, 0.34, 8), M.straw, hx, g + 0.16, hz - 0.02, -lean, 0, 0, 1, 1, 0.55);
    for (const yy of [0.22, 0.29]) B.add(cyl(0.05, 0.06, 0.03, 8), M.cord, hx - 0.002, g + yy, hz - 0.02 - (yy - 0.16) * Math.tan(lean), -lean, 0, 0, 1, 1, 0.6);
    rod(B, [hx, g + 0.3, hz - 0.02 - 0.14 * Math.tan(lean)], [tx, ty, tz], 0.018, M.wood, 6);
    pieces.push({ name: 'broom', x: hx, z: hz, y: g });
  }
  if (R.park170) { R.park170.lamp = W(L.x, L.z + 0.1); R.park170.door = W(DOOR1812.x, DOOR1812.z); R.park170.apron = null; R.park170.at1812 = pieces; }

  // ---------------------------------------------------------------- 6 the hooks the story reads (bu70.js's, the old front's)
  const P = (R.bu70 ||= {});
  P.park = W(DOOR1812.x, DOOR1812.z); P.parkY = TERRACE_Y;
  P.parkReads = [out.read];
  P.setParkOpen = (b) => { grille.visible = !b; gcol.enabled = !b; P.parkOpen = !!b; };
  P.setParkOpen(false);
  const G = sp('guide') || { x: SITE.x + 7.4, z: SITE.z + 2.4, a: -0.35 };
  Object.assign(out, { site: W(SITE.x, SITE.z), siteY: SITE.y, terraceY: TERRACE_Y, door: P.park, out: sp('out') && { ...W(sp('out').x, sp('out').z), a: 0 },
    guide: { ...W(G.x, G.z), a: G.a }, pieces, grille, gcol, clear: CLEAR1812 });

  // ---------------------------------------------------------------- 7 an old save inside the new stone
  const solid = out.cols.filter((c) => c.noStand && c.type === 'box' && c.top > SITE.y + 1.0 && c.bottom <= TERRACE_Y + 0.1);   // (standing stone: not the lintel or the entablature over the terrace)
  const inside = (x, z, m) => solid.some((c) => { const dx = x - c.x, dz = z - c.z, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
    return Math.abs(dx * cs - dz * sn) < c.hw + m && Math.abs(dx * sn + dz * cs) < c.hd + m; });
  out.saneSpot = (at) => {
    if (!inside(at.x, at.z, 0.45)) return null;
    const lx = at.x - ox, lz = at.z - oz, up = lz < SITE.z - 4.62 && Math.abs(lx - SITE.x) < 8.2;
    // (on the terrace if he was behind the stair's top, between the columns' line and the wall; else the forecourt's front)
    const cand = up ? [-4.3, -1.6, 1.6, 4.3].map((dx) => [SITE.x + dx, SITE.z - 5.6]) : [];
    for (let dx = -9.5; dx <= 9.5; dx += 1.0) cand.push([SITE.x + dx, SITE.z + 5.2]);
    let best = null, bd = Infinity;
    for (const [x, z] of cand) { const w = W(x, z); if (inside(w.x, w.z, 0.55)) continue; const d = Math.hypot(w.x - at.x, w.z - at.z); if (d < bd) { bd = d; best = { ...w, a: at.a }; } }
    return best;
  };
  { const s0 = R.saneSpot; R.saneSpot = (at) => out.saneSpot(at) || (s0 ? s0(at) : null); }
  return out;
}
