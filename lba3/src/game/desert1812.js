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
import { WAYSIN2312, putWayIn } from './waysin2312.js';   // (DOORS-2312: a passage to see into, no flat dark sheet)
import * as THREE from 'three';
import { pm, tm, bbox, cyl, lathe, cached } from './kit.js';
import { kitMaterial } from './kitpack.js';
import { roomOcc, occCollider } from './roomocc.js';
import { glowSprite } from './interiors.js';
import { canvasTex } from './props.js';
import { buFront2612 } from './butex2612.js';   // (TEX-2612: the front's cut stone; ?tex2612=old)
import { D1812, DESERT1812_KIT, SITE, TERRACE_Y, DOOR1812, PORTAL1812, FOOTDOOR, CLEAR1812, in1812 } from './desert1812plan.js';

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
  const D = DESERT1812_KIT.data(), T26 = buFront2612(group, 'front');
  const camVol = (c, name) => occCollider(roomOcc(R, physics.terrain), c, { name });
  const place = (name, x, y, z) => {
    const E = D?.pieces?.[name]; if (!E) return null;
    for (const kind of Object.keys(E.slots)) if (!T26?.add(kind, DESERT1812_KIT.geometry(name, kind), x, y, z)) B.add(DESERT1812_KIT.geometry(name, kind), kitMaterial(kind), x, y, z);
    for (const k of E.colliders) {
      // (the flight's bricks, 10 m wide, a stair as the island's others are: they never push, the height under the feet
      //  decides; each runs on 12 cm under the next one up, so there is no seam under groundAt's 5 cm shrink)
      const flight = name === 'buTemple' && k.tread && Math.abs(k.w - 10) < 0.01 && k.h <= 2.5 + 1e-6, run = flight ? 0.12 : 0;
      // (D6: the flight in two, west and east of the low door's block: FOOTDOOR.hw either side of the axis is stone)
      const parts = flight ? [-1, 1].map((sg) => [sg * (FOOTDOOR.hw + Math.abs(k.w) / 2) / 2, (Math.abs(k.w) / 2 - FOOTDOOR.hw) / 2]) : [[0, Math.abs(k.w) / 2]];
      for (const [px, hw] of parts) {
        const c = col({ type: 'box', x: x + k.x + px, z: z + k.z - run / 2, hw, hd: Math.abs(k.d) / 2 + run / 2, rot: k.ry || 0, top: y + k.y + k.h, bottom: y + k.y,
          ...(flight ? { stair: true } : k.tread ? { tread: true } : {}), ...(k.noStand ? { noStand: true } : {}) });
        out.cols.push(c);
        if (k.noStand && k.h >= 4) camVol(c, 'desert1812 ' + name);   // (the pylons, the walls, the columns, the entablature)
      }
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
  //  (D6: keyed to the portal, which the door was until 19.12; the door at the stair's foot made its depth negative)
  { const z0 = SITE.z - 9.0, z1 = PORTAL1812.z - 2.3, zc = (z0 + z1) / 2, d = z0 - z1;
    B.add(bbox(3.0, 0.12, d, 0.01, 1), pm('#9c8a74', 0.9), SITE.x, TERRACE_Y - 0.06, zc);
    out.cols.push(col({ type: 'box', x: SITE.x, z: zc, hw: 1.5, hd: d / 2, top: TERRACE_Y, bottom: TERRACE_Y - 0.3, tread: true })); }
  if (!T) console.warn('desert1812: the kit did not come; the ground and the hooks are laid, the stone is not');

  const M = {
    iron: pm('#4a4440', 0.55, { metalness: 0.5 }), darkWood: tm('wood', { color: '#6a4528' }), kerb: pm('#b9ab94', 0.9, { flatShading: true }),
    clay: pm('#c4724a', 0.85), date: pm('#5a2e1a', 0.6), wood: tm('wood', { color: '#9a6a40' }), straw: pm('#d4b264', 0.95, { flatShading: true }),
    cord: pm('#8a5a3a', 0.9), stem: pm('#4a7a34', 0.9), pink: pm('#e2708a', 0.7), yellow: pm('#f0c03a', 0.7),
  };
  const bead = () => cached('p170-bead', () => new THREE.IcosahedronGeometry(1, 0));

  // ---------------------------------------------------------------- 3 the low door under the stair (D6: LBA2's door)
  // (the owner, 19.12: the temple's outside door where LBA2 has it, at the stair's foot on the well's line. The stair's
  //  middle is a stone block now, the flights go up either side of it, and in its face the low door into the old way
  //  down: a dark opening over a sill, a lintel stone and two jamb facings in the portal's pale stone. The portal on the
  //  terrace stays as the front's face, sealed by its grille.)
  const F = FOOTDOOR, y0 = SITE.y, yT = TERRACE_Y + 0.02, sillY = SITE.y + F.sill, front = SITE.z + 0.06;
  const MS = { body: tm('concrete', { color: '#c19a80' }), pale: tm('concrete', { color: '#eae2d4' }), dark: pm('#14110e', 1), sill: pm('#b9ab94', 0.9) };
  const box = (x0, x1, ya, yb, z0, z1, m) => T26 && (m === MS.body || m === MS.pale) ? T26.box(x1 - x0, yb - ya, z0 - z1, m === MS.body ? '#eab898' : '#f7f0e2', SITE.x + (x0 + x1) / 2, (ya + yb) / 2, (z0 + z1) / 2) : B.add(bbox(x1 - x0, yb - ya, z0 - z1, 0.02, 1), m, SITE.x + (x0 + x1) / 2, (ya + yb) / 2, (z0 + z1) / 2);
  box(-F.hw, F.hw, y0 - 0.1, yT, front - F.od, SITE.z - 4.62, MS.body);                       // the block behind the opening
  for (const sg of [-1, 1]) box(sg < 0 ? -F.hw : F.ow, sg < 0 ? -F.ow : F.hw, y0 - 0.1, yT, front, front - F.od - 0.02, MS.body);   // the jambs
  box(-F.ow, F.ow, sillY + F.oh, yT, front, front - F.od - 0.02, MS.body);                     // over the opening
  box(-F.ow, F.ow, y0 - 0.1, sillY + 0.02, front, front - F.od, MS.sill);                      // the sill (over the first tread)
  if (WAYSIN2312) putWayIn(group, { w: F.ow * 2, h: F.oh - 0.02, wall: '#a58a70', floor: '#b8a27c', lamp: '#ffb060', ...T26?.way }, SITE.x, sillY + 0.02, front - F.od + 0.012, 0);
  else box(-F.ow, F.ow, sillY + 0.02, sillY + F.oh, front - F.od + 0.01, front - F.od - 0.03, MS.dark);   // the dark of the way down
  box(-F.ow - 0.42, F.ow + 0.42, sillY + F.oh, sillY + F.oh + 0.34, front + 0.14, front - 0.02, MS.pale);   // the lintel stone
  for (const sg of [-1, 1]) box(sg * F.ow + (sg < 0 ? -0.24 : 0), sg * F.ow + (sg < 0 ? 0 : 0.24), y0 - 0.05, sillY + F.oh, front + 0.06, front - 0.02, MS.pale);   // its jamb facings
  box(-F.hw - 0.06, F.hw + 0.06, yT - 0.02, yT + 0.06, front + 0.06, SITE.z - 4.62, MS.pale);   // the coping, at the terrace's edge level
  T26?.build();
  const foot = col({ type: 'box', x: SITE.x, z: (front + 0.06 + SITE.z - 4.62) / 2, hw: F.hw + 0.06, hd: (front + 0.06 - (SITE.z - 4.62)) / 2, top: yT + 0.06, bottom: y0 - 0.1 });
  out.cols.push(foot); out.foot = foot;

  // ---------------------------------------------------------------- 3b the grilles: the low door's until chapter 4, the portal's for good
  const grilleAt = (name, cx, gz, gy, GW, GH) => {
    const g = new THREE.Group(); g.name = name; group.add(g);
    const n = Math.max(4, Math.round(GW * 20 / 3));
    for (let k = 0; k <= n; k++) { const m = new THREE.Mesh(cyl(0.035, 0.035, GH, 6, 0), M.iron); m.position.set(cx - GW + 0.1 + k * (2 * GW - 0.2) / n, gy + GH / 2, gz); g.add(m); }
    for (const yy of [0.35, GH * 0.48, GH - 0.5]) { const m = new THREE.Mesh(bbox(2 * GW, 0.09, 0.07, 0.01, 1), M.iron); m.position.set(cx, gy + yy, gz + 0.03); g.add(m); }
    { const m = new THREE.Mesh(bbox(0.16, 0.2, 0.09, 0.01, 1), M.iron); m.position.set(cx + 0.15, gy + Math.min(1.3, GH * 0.45), gz + 0.08); g.add(m); }   // (its lock)
    g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
    return { g, c: col({ type: 'box', x: cx, z: gz, hw: GW, hd: 0.12, top: gy + GH, bottom: gy - 0.1, noStand: true, seeThrough: true }) };
  };
  const sealed = grilleAt('desert1812 portal grille', PORTAL1812.x, PORTAL1812.z + 0.8, TERRACE_Y, 1.5, 4.2);
  out.sealed = sealed.g;
  const low = grilleAt('desert1812 grille', SITE.x, front + 0.2, sillY, F.ow + 0.12, F.oh + 0.05);
  const grille = low.g, gcol = low.c;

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
  // (his broom against the low door's west jamb facing, on the forecourt's flags)
  { const hx = SITE.x - F.ow - 0.5, hz = front + 0.5, g = physics.groundAt(ox + hx, oz + hz, y0 + 1.5), tx = SITE.x - F.ow - 0.45, tz = front + 0.08, ty = g + 1.3, lean = Math.atan2(hz - tz, ty - g);
    B.add(cyl(0.035, 0.11, 0.34, 8), M.straw, hx, g + 0.16, hz - 0.02, -lean, 0, 0, 1, 1, 0.55);
    for (const yy of [0.22, 0.29]) B.add(cyl(0.05, 0.06, 0.03, 8), M.cord, hx - 0.002, g + yy, hz - 0.02 - (yy - 0.16) * Math.tan(lean), -lean, 0, 0, 1, 1, 0.6);
    rod(B, [hx, g + 0.3, hz - 0.02 - 0.14 * Math.tan(lean)], [tx, ty, tz], 0.018, M.wood, 6);
    pieces.push({ name: 'broom', x: hx, z: hz, y: g });
  }
  if (R.park170) { R.park170.lamp = W(L.x, L.z + 0.1); R.park170.door = W(DOOR1812.x, DOOR1812.z); R.park170.apron = null; R.park170.at1812 = pieces; }

  // ---------------------------------------------------------------- 6 the hooks the story reads (bu70.js's, the old front's)
  const P = (R.bu70 ||= {});
  P.park = W(DOOR1812.x, DOOR1812.z); P.parkY = +physics.groundAt(ox + DOOR1812.x, oz + DOOR1812.z + 0.9, y0 + 1.5).toFixed(3);   // (D6: the forecourt before the low door)
  P.parkReads = [out.read];
  P.setParkOpen = (b) => { grille.visible = !b; gcol.enabled = !b; P.parkOpen = !!b; };
  P.setParkOpen(false);
  const G = sp('guide') || { x: SITE.x + 7.4, z: SITE.z + 2.4, a: -0.35 };
  Object.assign(out, { site: W(SITE.x, SITE.z), siteY: SITE.y, terraceY: TERRACE_Y, door: P.park, out: { ...W(DOOR1812.out.x, DOOR1812.out.z), a: 0 }, portal: W(PORTAL1812.x, PORTAL1812.z),
    guide: { ...W(G.x, G.z), a: G.a }, pieces, grille, gcol, clear: CLEAR1812 });

  // ---------------------------------------------------------------- 7 an old save inside the new stone
  const solid = out.cols.filter((c) => (c.noStand || c === foot) && c.type === 'box' && c.top > SITE.y + 1.0 && c.bottom <= TERRACE_Y + 0.1);   // (standing stone: not the lintel or the entablature over the terrace)
  const inside = (x, z, m) => solid.some((c) => { const dx = x - c.x, dz = z - c.z, cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0);
    return Math.abs(dx * cs - dz * sn) < c.hw + m && Math.abs(dx * sn + dz * cs) < c.hd + m; });
  out.saneSpot = (at) => {
    if (!inside(at.x, at.z, 0.45)) return null;
    const lx = at.x - ox, lz = at.z - oz, up = lz < SITE.z - 4.62 && Math.abs(lx - SITE.x) < 8.2;
    // (on the terrace if he was behind the stair's top, between the columns' line and the wall; else the forecourt's front)
    const cand = up ? [-4.3, -1.6, 1.6, 4.3].map((dx) => [SITE.x + dx, SITE.z - 5.6]) : [];
    for (const dx of [0, -1, 1]) cand.push([SITE.x + dx, SITE.z + 1.0]);   // (D6: before the low door's block)
    if (lz < SITE.z + 0.1 && lz > SITE.z - 4.62) for (const sg of [-1, 1]) cand.push([SITE.x + sg * (F.hw + 0.75), lz]);   // (inside it: onto a flight beside it)
    for (let dx = -9.5; dx <= 9.5; dx += 1.0) cand.push([SITE.x + dx, SITE.z + 5.2]);
    let best = null, bd = Infinity;
    for (const [x, z] of cand) { const w = W(x, z); if (inside(w.x, w.z, 0.55)) continue; const d = Math.hypot(w.x - at.x, w.z - at.z); if (d < bd) { bd = d; best = { ...w, a: at.a }; } }
    return best;
  };
  { const s0 = R.saneSpot; R.saneSpot = (at) => out.saneSpot(at) || (s0 ? s0(at) : null); }
  return out;
}
