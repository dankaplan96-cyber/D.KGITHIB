// DESERT-POLISH-2 (docs/world-polish.md "Desert Island"; the owner's brief docs/world-polish/AWAKENING-WORLD-POLISH.he.md
// §2-4 and appendix A §5): the rest of Desert Island after the first sample. On by default; `?desertpolish2=old` gives
// the build before it exactly. Read once, at load.
//
//   The dorm garden   (the owner, 12.12: "a small dorm garden behind the pool bridge") the bridge over the channel by
//                     the pupils' dormitory ended at a bare wall on a bare shelf. Now the shelf is the pupils' garden:
//                     two raised beds against the wall, a bench between them facing the bridge, two potted lemon trees,
//                     a watering can, a vine up the wall's blind arch and the garden's painted name. The wall's own
//                     collider is brought back to its face (it stood 0.5 m out, the old face's chin: desertold.js).
//   The Hacienda      the brief's "a reason to look toward the islet": the Hacienda's old telescope on the outlook east
//                     of the bar, trained on the islet across the strait (read). The guest wing is being redone (the
//                     brief: "lobby and dining open, the rooms wing under repair"): a ladder at its upper window, new
//                     planks and a lime bucket against its front. Its door stays shut, as before.
//   Temple-Park       the brief's "outside, what is left of the stall and the visitors' queue": by the old park gate on
//                     the track to the dig, Port Ludo's ticket kiosk, its window boarded, the queue's brass posts with
//                     their faded rope (one post down in the sand) (read).
// Our own geometry and words; places in desert.js's local frame (metres). Nothing of LBA2's graphics.
export const DP2 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpolish2') !== 'old'; } catch { return true; } })();

import * as THREE from 'three';
import { tm, pm, ctex, cached, bbox, cyl, lathe, rod } from './kit.js';
import './text/desertpolish2.js';
import { DP3, PARK_KIOSK } from './desertpolish3.js';   // (DESERT-POLISH-3: the kiosk and its queue at the park's gate in section 67)
import { PARK_QUEUE } from './desert1812/park.js';   // (DESERT-1812 D6: the kiosk on the original's spot, its queue with it)
import { MASK_SITE, GARDEN } from './desert1812/harbour.js';   // (DESERT-1812 D0)
import { D4 } from './desert1812/crater.js';   // (DESERT-1812 D4: the dorm garden goes with the dormitory wall)

// ------------------------------------------------------------------ places (desert.js's local frame, metres)
// the dorm garden: the stone shelf (desertold.js FORECOURT, its top 3 cm over the ground at the old face's centre) before
// the plain wall that stands where the pool's face stood (desertold.js MASK_SITE (−69.1, −72.7), facing east: its face
// 1.5 m east of that centre). The bridge (2.6 m wide, z −74.0…−71.4) lands on the shelf's east edge (x −65.0)
// (DESERT-1812 D0: the mask and the garden are desert1812/harbour.js's)
const MASK = { x: MASK_SITE.x, z: MASK_SITE.z };
export { GARDEN };
const BEDS = [[-76.05, -74.35], [-71.05, -69.35]];   // z ranges; each bed from the wall to x −66.45
// the Hacienda (desert73.js HACIENDA): the outlook east of the bar, between its door's way in and the crates; the guest
// house's front (z −115.59) and its upper west window (x 38.0)
const SCOPE = { x: 57.9, z: -116.7 };
const ISLET = { x: 118, z: -114 };   // (the islet across the strait: the rock's middle, desertold.js COVE west of it)
const GUEST_FRONT = -115.59;
// Temple-Park's old gate (desertold.js, body 64): on the track's last leg (36, 22) → (44, 25), its posts 4.5 m either side
const TRACK = { ax: 36, az: 22, bx: 44, bz: 25, at: [43.0, 26.3] };

// 0 inside the box padded by r, else > 0
const inBox = (b, x, z, r = 0) => Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r;

// ------------------------------------------------------------------ painted boards (one texture, one merged mesh)
const BOARDS = [['#3a6a3a', '#f2ecd0', "PUPILS' GARDEN"], ['#6a3a2a', '#f4e2b0', 'TEMPLE PARK'], ['#7a5a3a', '#f2e6c8', 'TOURS · CLOSED']];
const boardsTex = () => ctex('dp2-boards', 256, 64 * BOARDS.length, (x, W, H) => {
  const h = H / BOARDS.length;
  BOARDS.forEach(([bg, fg, text], i) => { const y = i * h; x.fillStyle = bg; x.fillRect(0, y, W, h);
    x.fillStyle = 'rgba(240,230,210,0.25)'; for (let k = 0; k < 30; k++) x.fillRect((k * 53) % W, y + (k * 29) % h, 5 + (k % 5) * 3, 2);   // (sun-bleached streaks)
    x.strokeStyle = fg; x.globalAlpha = 0.6; x.lineWidth = 3; x.strokeRect(4, y + 4, W - 8, h - 8); x.globalAlpha = 1;
    x.fillStyle = fg; x.font = `bold ${text.length > 12 ? 22 : 28}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, y + h / 2 + 1); });
}, false);
function boards(group, spots) {
  const pos = [], uvs = [], nor = [], idx = []; let base = 0;
  for (const [cx, cy, cz, ry, w, row] of spots) {
    const g = new THREE.PlaneGeometry(w, w / 4), uv = g.attributes.uv;
    for (let k = 0; k < uv.count; k++) uv.setY(k, (BOARDS.length - 1 - row + uv.getY(k)) / BOARDS.length);
    g.rotateY(ry); g.translate(cx, cy, cz);
    pos.push(...g.attributes.position.array); uvs.push(...g.attributes.uv.array); nor.push(...g.attributes.normal.array);
    for (const v of g.index.array) idx.push(v + base); base += g.attributes.position.count;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2)); geo.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); geo.setIndex(idx);
  const m = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ map: boardsTex(), roughness: 0.85 }));
  m.name = 'dp2 boards'; m.receiveShadow = true; group.add(m);
  return m;
}

// an old save standing where one of these things stands now: the nearest open spot (Game.applySave, desert.js saneSpot)
export function dp2SaneSpot(R, at, ox, oz) {
  if (!DP2 || !R?.dp2) return null;
  const x = at.x - ox, z = at.z - oz;
  for (const s of R.dp2.solids) if (inBox(s, x, z, 0.45)) {
    let best = null, bd = Infinity;
    for (const o of R.dp2.opens) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
    return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  return null;
}

// ------------------------------------------------------------------ build (desert.js, after the old places, BU-70's and the Esmers')
// C: { R, B, col, H, W, group } as desertold.js's; everything in the island's batch B (the island's and DESERT-POLISH-1's
// materials where they serve: kit.js caches them by their arguments) but the boards (one draw)
export function buildPolish2(C) {
  if (!DP2) return;
  const { R, B, col, H, W, group } = C;
  const M = {
    stone: tm('stone', { color: '#cfc2aa' }), grey: tm('stone', { color: '#c8c2b8' }), wood: tm('wood', { color: '#9a6a40' }), dark: tm('wood', { color: '#6a4528' }),
    plank: tm('planks', { color: '#d8b080' }), newPlank: tm('planks', { color: '#ecd2a6' }), iron: pm('#4a4440', 0.55, { metalness: 0.5 }), brass: pm('#c8a050', 0.4, { metalness: 0.6 }),
    clay: pm('#c86a3a', 0.85), clay2: pm('#d8a050', 0.85), bark: pm('#6a4a34', 0.9), moss: pm('#7a8a5a', 0.95), red: pm('#b2473a', 0.85, { flatShading: true }),
    green: pm('#5f8a3a', 0.9, { flatShading: true }), lemon: pm('#e8c840', 0.7), lime: pm('#ece8dc', 0.95), rope: pm('#a8443a', 0.9),
  };
  const solids = [], opens = [], reads = [], spots = [];
  const solid = (c) => { col(c); solids.push(c.type === 'box' ? { x: c.x, z: c.z, hw: c.hw, hd: c.hd } : { x: c.x, z: c.z, hw: c.r, hd: c.r }); };
  const ico = cached('dp1-crown', () => new THREE.IcosahedronGeometry(1, 0));
  const ball = cached('dp2-ball', () => new THREE.SphereGeometry(1, 8, 6));
  const herb = cached('dp2-herb', () => new THREE.ConeGeometry(1, 1, 6).translate(0, 0.5, 0));

  // ================================================================ the dorm garden on the shelf behind the bridge
  // (DESERT-1812 D4: cut with the dormitory wall it stood against; the shelf is the quay's paving, D5's)
  if (!D4) {
    const G = GARDEN, y = H(MASK.x, MASK.z) + 0.03, xf = G.face;
    // the strip of sand between the wall's foot and the shelf (0.2 m: the shelf began at x −67.4) paved and stood on
    B.add(bbox(0.26, 0.6, G.z1 - G.z0, 0.02, 1), M.stone, xf + 0.11, y - 0.3, (G.z0 + G.z1) / 2);
    col({ type: 'box', x: xf + 0.11, z: (G.z0 + G.z1) / 2, hw: 0.14, hd: (G.z1 - G.z0) / 2, top: y });
    // two raised beds against the wall: a stone kerb, dark soil, herbs in rows (the north bed all mint), a few flowers
    BEDS.forEach(([z0, z1], bi) => {
      const x0 = xf + 0.02, x1 = -66.45, cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, w = x1 - x0, d = z1 - z0, kh = 0.36;
      for (const s of [-1, 1]) B.add(bbox(0.12, kh, d, 0.02, 1), M.grey, s < 0 ? x0 + 0.06 : x1 - 0.06, y + kh / 2, cz);
      for (const s of [-1, 1]) B.add(bbox(w - 0.24, kh, 0.12, 0.02, 1), M.grey, cx, y + kh / 2, s < 0 ? z0 + 0.06 : z1 - 0.06);
      B.add(bbox(w - 0.2, 0.08, d - 0.2, 0.01, 1), M.bark, cx, y + kh - 0.08, cz);
      let k = 0;
      for (let i = 0; i < 2; i++) for (let j = 0; j < 4; j++) {
        const px = x0 + 0.3 + i * 0.5, pz = z0 + 0.3 + j * (d - 0.6) / 3, top = y + kh - 0.04;
        if (bi === 1) B.add(ico, M.green, px, top + 0.1, pz, k * 0.7, k * 1.3, 0, 0.17, 0.12, 0.17);   // (mint: low round tufts)
        else { B.add(herb, k % 2 ? M.moss : M.green, px, top, pz, 0, k, 0, 0.1, 0.26 + (k % 3) * 0.05, 0.1);
          if (k % 3 === 1) for (let f = 0; f < 3; f++) B.add(ball, f % 2 ? M.lemon : M.red, px + Math.cos(f * 2.1) * 0.09, top + 0.2 + f * 0.03, pz + Math.sin(f * 2.1) * 0.09, 0, 0, 0, 0.035, 0.035, 0.035); }
        k++;
      }
      solid({ type: 'box', x: cx, z: cz, hw: w / 2, hd: d / 2, top: y + kh, noStand: true, seeThrough: true });
    });
    // the bench between the beds, against the wall, facing the bridge (east)
    { const bx = xf + 0.27, bz = MASK.z;
      B.add(bbox(0.42, 0.07, 1.7, 0.02, 1), M.plank, bx, y + 0.45, bz);
      for (const s of [-1, 1]) B.add(bbox(0.36, 0.42, 0.14, 0.02, 1), M.stone, bx, y + 0.21, bz + s * 0.68);
      solid({ type: 'box', x: bx, z: bz, hw: 0.22, hd: 0.86, top: y + 0.48, noStand: true, seeThrough: true }); }
    // two lemon trees in big clay pots at the shelf's east corners, off the bridge's landing
    for (const tz of [G.z0 + 0.55, G.z1 - 0.55]) {
      const tx = G.x1 - 0.5;
      B.add(cached('dp2-pot', () => lathe([[0.01, 0], [0.22, 0], [0.32, 0.36], [0.34, 0.48], [0.3, 0.5], [0.01, 0.46]], 10, 1)), M.clay, tx, y, tz);
      B.add(cyl(0.04, 0.06, 1.05, 6), M.bark, tx, y + 0.95, tz);
      for (const [lx, ly, lz, r] of [[0, 1.6, 0, 0.42], [0.18, 1.45, 0.12, 0.3], [-0.16, 1.5, -0.1, 0.32]]) B.add(ico, M.green, tx + lx, y + ly, tz + lz, lx * 3, ly, 0, r, r * 0.85, r);
      for (let f = 0; f < 5; f++) { const a = f * 1.26; B.add(ball, M.lemon, tx + Math.cos(a) * 0.34, y + 1.42 + (f % 2) * 0.16, tz + Math.sin(a) * 0.34, 0, 0, 0, 0.055, 0.06, 0.055); }
      solid({ type: 'cyl', x: tx, z: tz, r: 0.34, top: y + 0.5, noStand: true, seeThrough: true });
    }
    // the watering can by the south bed
    { const cx = -66.2, cz = BEDS[0][1] - 0.2; B.add(cyl(0.11, 0.12, 0.24, 10), M.iron, cx, y + 0.12, cz); rod(B, [cx + 0.08, y + 0.12, cz], [cx + 0.3, y + 0.3, cz], 0.018, M.iron); rod(B, [cx - 0.1, y + 0.32, cz], [cx + 0.06, y + 0.32, cz], 0.015, M.iron); }
    // the vine up the wall's blind arch: leaves pressed to the stone, thicker at the foot
    for (let i = 0; i < 26; i++) {
      const s = i % 2 ? 1 : -1, t = Math.floor(i / 2) / 13, u = s * (1.05 - t * 0.6 + Math.sin(i * 1.7) * 0.12), vy = y + 0.3 + t * 3.3;
      B.add(ico, M.green, xf + 0.1, vy, MASK.z + u, 0, 0, i * 0.5, 0.05, 0.2 - t * 0.08, 0.2 - t * 0.08);
    }
    spots.push([xf + 0.1, y + 1.55, MASK.z, Math.PI / 2, 1.7, 0]);   // (the garden's name over the bench, facing the bridge)
    reads.push({ id: 'garden', ...W(G.x1 - 0.9, MASK.z), r: 1.3 });
    opens.push({ x: G.x1 - 0.6, z: MASK.z }, { x: -60.0, z: MASK.z });
  }

  // ================================================================ the Hacienda: its telescope; the guest wing under repair
  if (R.hacienda) {
    // the telescope on its tripod on the outlook, the tube trained on the islet across the strait
    { const { x, z } = SCOPE, g = H(x, z), apex = [x, g + 1.15, z];
      for (let k = 0; k < 3; k++) { const a = k * 2.09 + 0.4; rod(B, apex, [x + Math.cos(a) * 0.42, H(x + Math.cos(a) * 0.42, z + Math.sin(a) * 0.42) - 0.05, z + Math.sin(a) * 0.42], 0.025, M.dark); }
      const dx = ISLET.x - x, dz = ISLET.z - z, L = Math.hypot(dx, dz), ux = dx / L, uz = dz / L, up = 0.06;
      rod(B, [x - ux * 0.45, apex[1] + 0.12 - up * 0.45, z - uz * 0.45], [x + ux * 0.7, apex[1] + 0.12 + up * 0.7, z + uz * 0.7], 0.075, M.brass, 10);
      rod(B, [x + ux * 0.62, apex[1] + 0.12 + up * 0.62, z + uz * 0.62], [x + ux * 0.78, apex[1] + 0.12 + up * 0.78, z + uz * 0.78], 0.095, M.brass, 10);   // (the lens hood)
      rod(B, [x - ux * 0.6, apex[1] + 0.12 - up * 0.6, z - uz * 0.6], [x - ux * 0.42, apex[1] + 0.12 - up * 0.42, z - uz * 0.42], 0.035, M.iron);   // (the eyepiece)
      solid({ type: 'cyl', x, z, r: 0.45, top: g + 1.3, noStand: true, seeThrough: true });
      reads.push({ id: 'scope', ...W(x - ux * 1.1, z - uz * 1.1), r: 1.1 });
      opens.push({ x: x - ux * 1.3, z: z - uz * 1.3 }); }
    // the guest wing's repair: a ladder to its upper west window, new planks along its front, a lime bucket
    { const lx = 37.6, fz = GUEST_FRONT, g = H(lx, fz + 0.8);
      for (const s of [-1, 1]) rod(B, [lx + s * 0.22, g - 0.05, fz + 0.85], [lx + s * 0.22, g + 3.45, fz + 0.08], 0.035, M.wood);
      for (let k = 1; k < 10; k++) { const t = k / 10; rod(B, [lx - 0.22, g - 0.05 + 3.5 * t, fz + 0.85 - 0.77 * t], [lx + 0.22, g - 0.05 + 3.5 * t, fz + 0.85 - 0.77 * t], 0.02, M.wood); }
      solid({ type: 'box', x: lx, z: fz + 0.5, hw: 0.3, hd: 0.4, top: g + 1.6, noStand: true, seeThrough: true });
      const px = 42.1, pz = fz + 0.42, pg = H(px, pz);
      for (let k = 0; k < 4; k++) B.add(bbox(2.1, 0.05, 0.22, 0.01, 1), M.newPlank, px + (k % 2) * 0.08, pg + 0.03 + k * 0.05, pz + (k % 3 - 1) * 0.05, 0, (k % 2) * 0.03, 0);
      solid({ type: 'box', x: px, z: pz, hw: 1.1, hd: 0.2, top: pg + 0.22, seeThrough: true });
      const bx = 40.7, bz = fz + 0.5, bg = H(bx, bz);
      B.add(cyl(0.16, 0.13, 0.3, 10), M.iron, bx, bg + 0.15, bz); B.add(cyl(0.14, 0.14, 0.02, 10), M.lime, bx, bg + 0.28, bz);
      rod(B, [bx + 0.1, bg + 0.5, bz], [bx + 0.05, bg + 0.27, bz + 0.05], 0.02, M.dark);   // (a brush stood in it)
      opens.push({ x: 39.4, z: fz + 2.0 }); }
  }

  // ================================================================ Temple-Park: the old ticket kiosk and the visitors' queue
  // (DESERT-POLISH-3, the owner's answer B: the park's identity is in the original's section 67, between the research post
  //  and the Hacienda, at its gate pillars (bodies 80/81, desertold.js): the kiosk stands west of the walled way in, its
  //  window east to the way, the queue's posts south of it. ?desertpolish3=old: by the track's gate to the dig, as before)
  {
    let K, face, readAt, ps, fallen, fu;
    if (DP3) {
      K = PARK_KIOSK; face = Math.PI / 2; readAt = [K.x + 1.25, K.z];
      if (PARK_QUEUE) { const Q = PARK_QUEUE; ps = Q.posts.map(([dx, dz]) => [K.x + dx, K.z + dz]); fallen = [K.x + Q.fallen[0], K.z + Q.fallen[1]]; fu = Q.dir; }   // (DESERT-1812 D6: toward the gate along the way's edge)
      else { ps = [[50.4, -48.7], [50.4, -47.7], [50.4, -46.7]]; fallen = [50.5, -45.5]; fu = [0, 1]; }
    } else {
      const T = TRACK, L = Math.hypot(T.bx - T.ax, T.bz - T.az), ux = (T.bx - T.ax) / L, uz = (T.bz - T.az) / L;
      const t0 = (T.at[0] - T.ax) * ux + (T.at[1] - T.az) * uz, cx = T.ax + ux * t0, cz = T.az + uz * t0;
      const nx = -uz, nz = ux;   // (across the track, toward the gate's south post)
      const P = (a, c) => [cx + ux * a + nx * c, cz + uz * a + nz * c];
      face = Math.atan2(-nx, -nz);   // (the kiosk's window toward the track)
      const [kx, kz] = P(-3.2, 6.1); K = { x: kx, z: kz }; readAt = P(-3.2, 4.85);
      ps = [P(-2.2, 4.0), P(-1.2, 4.0), P(-0.2, 4.0)]; fallen = P(0.8, 4.2); fu = [ux, uz];
    }
    // the kiosk: a plank box on a stone footing, a flat roof with eaves, the service window boarded across
    { const { x: kx, z: kz } = K, g = H(kx, kz), w = 1.6, d = 1.3, h = 2.3;
      B.add(bbox(w + 0.1, 0.3, d + 0.1, 0.03, 1), M.grey, kx, g + 0.05, kz, 0, face, 0);
      B.add(bbox(w, h, d, 0.03, 1.5), M.plank, kx, g + 0.2 + h / 2, kz, 0, face, 0);
      B.add(bbox(w + 0.5, 0.12, d + 0.5, 0.02, 1), M.dark, kx, g + 0.2 + h + 0.06, kz, 0, face, 0);
      const fx = Math.sin(face), fz = Math.cos(face), sx = Math.cos(face), sz = -Math.sin(face);
      const wx = kx + fx * (d / 2 + 0.02), wz = kz + fz * (d / 2 + 0.02);
      B.add(bbox(1.1, 0.08, 0.3, 0.01, 1), M.wood, wx + fx * 0.12, g + 1.15, wz + fz * 0.12, 0, face, 0);   // (the sill)
      for (const [dy, tilt] of [[1.35, 0.12], [1.6, -0.08], [1.85, 0.05]]) B.add(bbox(1.2, 0.14, 0.04, 0.01, 1), M.dark, wx, g + dy, wz, 0, face, tilt);   // (the boards across it)
      spots.push([wx + fx * 0.03, g + 2.15, wz + fz * 0.03, face, 1.5, 1]);
      spots.push([kx + sx * (w / 2 + 0.02), g + 1.5, kz + sz * (w / 2 + 0.02), face + Math.PI / 2, 1.2, 2]);
      solid({ type: 'box', x: kx, z: kz, hw: w / 2 + 0.05, hd: d / 2 + 0.05, rot: face, top: g + 0.2 + h + 0.1 });
      const [rx, rz] = readAt;
      reads.push({ id: DP3 ? 'kiosk3' : 'kiosk', ...W(rx, rz), r: 1.2 });   // (DESERT-POLISH-3: its line by the Project's presence, dl_kiosk3_<phase>)
      opens.push({ x: rx, z: rz }); }
    // the queue: brass posts from the kiosk, the faded rope sagging between them; the last post down
    { const pq = ps.map(([x, z]) => [x, z, H(x, z)]), [ux, uz] = fu, nx = -uz, nz = ux;
      for (const [x, z, g] of pq) { B.add(cyl(0.035, 0.035, 0.95, 8), M.brass, x, g + 0.47, z); B.add(cyl(0.12, 0.14, 0.05, 10), M.brass, x, g + 0.02, z); B.add(ball, M.brass, x, g + 0.97, z, 0, 0, 0, 0.055, 0.055, 0.055);
        solid({ type: 'cyl', x, z, r: 0.12, top: g + 0.95, noStand: true, seeThrough: true }); }
      for (let i = 0; i < pq.length - 1; i++) { const [ax, az, ag] = pq[i], [bx, bz, bg] = pq[i + 1], mx = (ax + bx) / 2, mz = (az + bz) / 2, my = (ag + bg) / 2 + 0.68;
        rod(B, [ax, ag + 0.88, az], [mx, my, mz], 0.022, M.rope); rod(B, [mx, my, mz], [bx, bg + 0.88, bz], 0.022, M.rope); }
      const [fx, fz] = fallen, fg = H(fx, fz);   // (the fourth post, fallen, its rope trailing)
      rod(B, [fx - ux * 0.45, fg + 0.04, fz - uz * 0.45], [fx + ux * 0.5, fg + 0.06, fz + uz * 0.5], 0.035, M.brass);
      B.add(cyl(0.12, 0.14, 0.05, 10), M.brass, fx - ux * 0.5, fg + 0.12, fz - uz * 0.5, Math.PI / 2 * nz, 0, -Math.PI / 2 * nx);
      rod(B, [pq[2][0], pq[2][2] + 0.88, pq[2][1]], [fx - ux * 0.2, fg + 0.05, fz - uz * 0.2], 0.022, M.rope); }
  }

  boards(group, spots);
  R.reads.push(...reads);
  R.dp2 = { solids, opens, reads, garden: W(GARDEN.x1 - 0.9, MASK.z), scope: W(SCOPE.x, SCOPE.z), kiosk: reads.find((q) => q.id.startsWith('kiosk')) };
}
