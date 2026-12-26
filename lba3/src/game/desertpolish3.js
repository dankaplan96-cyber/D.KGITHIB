// DESERT-POLISH-3 (docs/world-polish.md "Desert Island", docs/world-polish/DESERT-ANCHORS.he.md): the island read as a
// few clear masses (the town's waterfront, the sandy ridges, the rock masses, the coast) instead of noise, then moved
// toward the original's relations. On by default; `?desertpolish3=old` gives the build before it exactly. Read once.
//
//   Step 2, the clean-up (desert.js, behind DP3):
//     - grey outcrop colour only on the original's high ground and on real slopes: on flat sand the sine noise's
//       single-point blobs drew grey diamonds and triangles (rockAt); its finest term (one-metre blobs) is dropped;
//     - the ridge tops' warm colour fades in over 1.5 m of height instead of switching at 10.5 m (a hard line);
//     - loose rocks dropped where no ridge or slope is (on open sand: noise, not a rock mass);
//     - the dry shrubs gathered into patches (by places, under ridges, in a few broad drifts), not sprinkled evenly.
//   Nothing is changed in the places another agent owns (offLimits): Port Ludo, the harbour square and the pier, Kesh and
//   Baldino's house, the cemetery and the School's approach, S40, and the dorm pool.
//   Step 3, Temple Park's identity in section 67, by the original's pillars 80/81 (buildPolish3; the owner's answer B):
//     - a beam and the park's name between the pillars; DESERT-POLISH-2's kiosk and queue moved there (desertpolish2.js);
//     - the park's old well (the original's body 75) boarded and chained shut, read, solid: no descent, no false door;
//     - the old southern gate a board for the track to the dig, not a second park. The dig and Bù's hall stay;
//     - the kiosk's line by the Project's presence (dl_kiosk3_<phase>), the guest wing's as it looks (dl_guestwing).
//   Step 4, the west coast and the islet (the owner's answers): the lighthouse on the spit north of the quay, barred,
//     its keeper's card; the jetty (the board end) and the bell at its sea end; the Pearl cave's mouth barred in the rock; the islet's cave a low dark
//     mouth (view only). Reads dl_lighthouse, dl_bell, dl_pearl; solids; old saves inside them land outside (dp3SaneSpot).
import { WAYSIN2312, putWayIn } from './waysin2312.js';   // (DOORS-2312: a passage to see into, no flat dark sheet)
import * as THREE from 'three';
import { tm, pm, ctex, cached, bbox, cyl, rod } from './kit.js';
import './text/desertpolish3.js';
import { COVE2212, CAVE_SILL } from './desertcove2212.js';   // (DESERTCOVE-2212)
import { IHOMES } from './ihomes.js';
import { ROOMS161 } from './rooms161.js';   // (ROOMS-161 step 2: the park's well opens into the temple's shaft)
// (DESERT-1812 D0: the park's kiosk, gate and well are desert1812/park.js's; the lighthouse and the jetty
//  desert1812/harbour.js's; the names here as before)
import { PARK_KIOSK, PARK_GATE, PARK_WELL } from './desert1812/park.js';
import { LIGHTHOUSE, JETTY, D5, GREEN_LH } from './desert1812/harbour.js';
import { DECK } from './desertbits2112.js';
import { buildDeck } from './desertbits2112build.js';   // (DESERTBITS-2112: the original's wide deck, its gate and the bell in it)
import { HOLES, opening, ring } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)
export { PARK_KIOSK, PARK_GATE, PARK_WELL, LIGHTHOUSE, JETTY };

// a batch-like adder (kit.js's B.add / addM) whose pieces are meshes in one group (shown and hidden together)
function groupBatch(g) {
  const mk = (geo, mat) => { const m = new THREE.Mesh(geo, mat); m.castShadow = true; m.receiveShadow = true; g.add(m); return m; };
  return {
    add(geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = mk(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz, 'YXZ'); return this; },
    addM(geo, mat, M4) { const m = mk(geo, mat); M4.decompose(m.position, m.quaternion, m.scale); return this; },
  };
}

export const DP3 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpolish3') !== 'old'; } catch { return true; } })();
// the Hacienda's guest wing read as it looks since DESERT-POLISH-2 (a ladder at its window, new planks, lime): its rooms
// under repair, the bar next door open. ?desertpolish2=old (no ladder) and ?desertpolish3=old keep the old line, d73_guest
{ const dp2Old = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpolish2') === 'old'; } catch { return false; } })();
  if (DP3 && !dp2Old && IHOMES['hacienda guest']) IHOMES['hacienda guest'] = { ...IHOMES['hacienda guest'], ex: 'dl_guestwing' }; }

const inR = (x, z, x0, x1, z0, z1) => x > x0 && x < x1 && z > z0 && z < z1;
// the places left as they are (desert.js's local frame, metres)
export function offLimits(x, z) {
  return inR(x, z, -130, -66, -16, 16)          // the pier, Port Ludo's square and the arch
    || Math.hypot(x + 50, z - 2) < 32           // Kesh, Baldino's house
    || inR(x, z, -18, 9, -25, 5)                // the cemetery, its steps and the path to the School's door
    || Math.hypot(x + 38, z + 39) < 12          // S40 (Bashir's house) and its yard
    || inR(x, z, -84, -46, -84, -46);           // the dorm pool, its hall and the garden
}

// the dry shrubs' patches: a broad, slow field (whole patches tens of metres across), plus the ground by places
export const shrubPatch = (x, z) => Math.sin(x * 0.045 + 1.1) * Math.sin(z * 0.052 - 0.7) + 0.5 * Math.sin((x - z) * 0.031 + 0.4);

// ------------------------------------------------------------------ step 3: Temple Park's identity in section 67
// (the owner's answer B) the original's park is its section 67, between the research post and the Hacienda: its gate the
// two pillars (bodies 80/81, desertold.js, at (55.7, −54.1) and (51.4, −54.5)) with the walled way in south of them, its
// well (body 75) at (49.6, −67.5) where the corral's trough stands now. The kiosk (DESERT-POLISH-2) stands west of the way
// (PARK_KIOSK, PARK_GATE, PARK_WELL)

// ------------------------------------------------------------------ step 4: the west coast and the islet
// (DESERT-ANCHORS.he.md; the owner's answers) the original's sections 59/64/69 are our north-west shore: the lighthouse
// on the spit north of the quay (section 59, beside the hooded figure, body 0), the board end (body 7, 3.4 × 5.8 m at 1.0)
// a jetty with a bell at its sea end, the Pearl cave's mouth (the door to scene 113) in the rock face north of it; the islet's cave
// (the door to scene 183) a low mouth seen from the Hacienda. Scenery with honest closures: no door that opens, no new step
// (LIGHTHOUSE)
// (the board end: a narrow jetty from the beach at the original's body 7 out over the water, railed, its T-head 9 m
//  out with the bell on a frame at its sea end; the first follow-up of DESERT-POLISH-3 (a flat slab on the sand, its
//  bell up in the dunes, did not read as a walkway)
// (JETTY)
export const PEARL = { x: -113.6, z: -99.0 };
export const ISLET_CAVE = { x: 118.0, z: -120.8 };


// ------------------------------------------------------------------ painted boards (one texture, one merged mesh)
const BOARDS = [['#6a3a2a', '#f4e2b0', 'TEMPLE PARK'], ['#5a5248', '#f2e6c8', 'TRACK TO THE DIG'], ['#8a8478', '#2a2620', 'SHAFT UNSAFE · NO DESCENT'],
  ['#e8e2d4', '#7a2a22', 'NO ENTRY · LAMP REPAIR'], ['#4a5a5a', '#e8e0c8', 'PEARL BEDS · NO DIVING']];
const boardsTex = () => ctex('dp3-boards', 512, 96 * BOARDS.length, (x, W, H) => {
  const h = H / BOARDS.length;
  BOARDS.forEach(([bg, fg, text], i) => { const y = i * h; x.fillStyle = bg; x.fillRect(0, y, W, h);
    x.fillStyle = 'rgba(240,230,210,0.22)'; for (let k = 0; k < 40; k++) x.fillRect((k * 97) % W, y + (k * 31) % h, 7 + (k % 5) * 4, 2);   // (sun-bleached streaks)
    x.strokeStyle = fg; x.globalAlpha = 0.6; x.lineWidth = 4; x.strokeRect(6, y + 6, W - 12, h - 12); x.globalAlpha = 1;
    x.fillStyle = fg; x.font = `bold ${text.length > 22 ? 30 : text.length > 16 ? 34 : 46}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, y + h / 2 + 2); });
}, false);
// spots: [x, y, z, ry, w, row]: a board w × w/4 m, its face toward (sin ry, cos ry)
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
  m.name = 'dp3 boards'; m.receiveShadow = true; group.add(m);
  return m;
}

const inBox = (b, x, z, r = 0) => Math.abs(x - b.x) < b.hw + r && Math.abs(z - b.z) < b.hd + r;
// an old save standing where one of these things stands now: the nearest open spot (desert.js saneSpot)
export function dp3SaneSpot(R, at, ox, oz) {
  if (!DP3 || !R?.dp3) return null;
  const x = at.x - ox, z = at.z - oz;
  for (const s of R.dp3.solids) if (inBox(s, x, z, 0.45)) {
    let best = null, bd = Infinity;
    for (const o of R.dp3.opens) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
    return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  return null;
}

// ------------------------------------------------------------------ build (desert.js, after DESERT-POLISH-2's)
// C: { R, B, col, H, W, group } as desertold.js's; everything in the island's batch B (kit.js caches its materials by
// their arguments) but the boards (one draw)
export function buildPolish3(C) {
  if (!DP3) return;
  const { R, B, col, H, W, group } = C;
  const M = { stone: tm('stone', { color: '#cfc2aa' }), grey: tm('stone', { color: '#c8c2b8' }), wood: tm('wood', { color: '#9a6a40' }), dark: tm('wood', { color: '#6a4528' }),
    plank: tm('planks', { color: '#d8b080' }), iron: pm('#4a4440', 0.55, { metalness: 0.5 }) };
  const solids = [], opens = [], reads = [], spots = [];
  const solid = (c) => { col(c); solids.push(c.type === 'box' ? { x: c.x, z: c.z, hw: c.hw, hd: c.hd } : { x: c.x, z: c.z, hw: c.r, hd: c.r }); };

  // ================================================================ Temple Park's gate: a beam and the park's name between the pillars
  { const a = [51.4, -54.5], b = [55.7, -54.1], g = Math.max(H(...a), H(...b)), y = g + 4.05;
    rod(B, [a[0], y, a[1]], [b[0], y, b[1]], 0.1, M.dark);
    const ry = -Math.atan2(b[1] - a[1], b[0] - a[0]), mx = (a[0] + b[0]) / 2, mz = (a[1] + b[1]) / 2, nx = Math.sin(ry), nz = Math.cos(ry);
    for (const s of [-1, 1]) rod(B, [mx + (b[0] - a[0]) * 0.32 * s, y, mz + (b[1] - a[1]) * 0.32 * s], [mx + (b[0] - a[0]) * 0.32 * s, y - 0.3, mz + (b[1] - a[1]) * 0.32 * s], 0.02, M.iron);
    B.add(bbox(3.3, 0.86, 0.08, 0.01, 1), M.dark, mx, y - 0.72, mz, 0, ry, 0);
    spots.push([mx + nx * 0.05, y - 0.72, mz + nz * 0.05, ry, 3.2, 0], [mx - nx * 0.05, y - 0.72, mz - nz * 0.05, ry + Math.PI, 3.2, 0]); }

  // ================================================================ the park's old well: boarded and chained shut
  { const { x, z } = PARK_WELL, g = H(x, z);
    B.add(cyl(0.88, 0.95, 0.8, 14), M.stone, x, g + 0.3, z);
    B.add(cyl(0.95, 0.95, 0.08, 14), M.grey, x, g + 0.72, z);
    // (ROOMS-161 step 2: the planks, chains and padlock their own meshes, taken off once chapter 4 opens the temple, a
    //  rope ladder over the rim then: story/bu70.js setWellOpen, the door down into the shaft (temple161.js bu_well).
    //  ?rooms161=old: in the island's batch as before)
    const shut = ROOMS161 ? new THREE.Group() : null, SB = shut ? groupBatch(shut) : B;
    for (let k = -1; k <= 1; k++) SB.add(bbox(2.0, 0.06, 0.34, 0.01, 1), M.plank, x, g + 0.79 + (k === 0 ? 0.02 : 0), z + k * 0.36, 0, 0.12 * k, 0);
    for (const s of [-1, 1]) { rod(SB, [x - 0.95, g + 0.84, z + s * 0.55], [x + 0.95, g + 0.84, z - s * 0.55], 0.025, M.iron); rod(SB, [x + s * 0.96, g + 0.84, z + 0.55 * -s], [x + s * 0.96, g + 0.2, z + 0.55 * -s], 0.025, M.iron); }
    SB.add(bbox(0.12, 0.14, 0.06, 0.01, 1), M.iron, x, g + 0.86, z);   // (the padlock where the chains cross)
    if (shut) {
      shut.name = 'dp3 well shut'; group.add(shut);
      const open = new THREE.Group(); open.name = 'dp3 well open'; group.add(open); const OB = groupBatch(open);
      // (HOLES-2512: the well's lined shaft with the rope ladder going down it; it was a dark disc on the ring's top)
      if (HOLES) { const o = opening(open, { pts: ring(0.7, 18), depth: 4, dark: 2.6, wall: 'stone', color: '#e0c8a8', ladder: { w: 0.5, up: 0.05, hooks: true, color: '#b08850' }, name: 'parkwell' }).g; o.position.set(x, g + 0.768, z); o.rotation.y = Math.PI; }   // (the ladder over the south rim, where he climbs in)
      else OB.add(cyl(0.8, 0.8, 0.02, 14), pm('#0c0a08', 1), x, g + 0.775, z);   // (the dark of the shaft)
      for (let k = 0; k < 2; k++) OB.add(bbox(2.0, 0.06, 0.34, 0.01, 1), M.plank, x - 1.5 - k * 0.12, g + 0.05 + k * 0.07, z - 0.6 + k * 0.4, 0, 0.4 + k * 0.3, 0);
      if (!HOLES) for (const s of [-1, 1]) rod(OB, [x + s * 0.25, g + 0.86, z + 0.95], [x + s * 0.25, g + 0.1, z + 0.2], 0.02, M.wood);
      if (!HOLES) for (let k = 0; k < 3; k++) OB.add(bbox(0.56, 0.04, 0.06, 0.01, 1), M.dark, x, g + 0.75 - k * 0.24, z + 0.82 - k * 0.22, 0.75, 0, 0);
      R.dp3well = { setOpen(b) { shut.visible = !b; open.visible = !!b; } };
      R.dp3well.setOpen(false);
    }
    spots.push([x, g + 0.56, z + 0.97, 0, 0.8, 2]);   // (the tin plate on the ring's south face)
    solid({ type: 'cyl', x, z, r: 0.95, top: g + 0.86, noStand: true });
    reads.push({ id: 'well', ...W(x, z + 1.55), r: 1.2 });
    opens.push({ x, z: z + 1.8 }); }

  // ================================================================ the old southern gate: the track's gate to the dig
  // (desertold.js body 64, centred on the track's last leg (36, 22) → (44, 25)): a board on its north post, facing the
  // track as it comes from the post, so the gate reads as the dig's, not a second park
  { const ax = 36, az = 22, bx = 44, bz = 25, L = Math.hypot(bx - ax, bz - az), ux = (bx - ax) / L, uz = (bz - az) / L;
    const t = (43.0 - ax) * ux + (26.3 - az) * uz, cx = ax + ux * t, cz = az + uz * t;
    const px = cx + uz * 4.5, pz = cz - ux * 4.5, pg = H(px, pz), ry = Math.atan2(-ux, -uz);
    spots.push([px - ux * 0.57, pg + 2.3, pz - uz * 0.57, ry, 1.8, 1]); }

  // ================================================================ step 4: the lighthouse on the spit north of the quay
  // (a white tower with two red bands, a gallery and a dark lantern; its door south toward the quay, padlocked, the
  //  keeper's card beside it. Not enterable: its line says why)
  const C4 = { white: pm('#ece6d6', 0.9), black: pm('#15120f', 1.0), glass: pm('#2a3a40', 0.25, { metalness: 0.3 }), red: pm('#b2473a', 0.85, { flatShading: true }), brass: pm('#c8a050', 0.4, { metalness: 0.6 }) };
  // (DESERT-1812 D5: the breakwater's own green lighthouse stands on its tip (desertd5.js, the kit's): this tower, 6 m
  //  from it on the leg's line, goes; the keeper's card stays, on the kit tower's shaft beside its door, the read before
  //  it (desertd5.js))
  if (D5) { const L = GREEN_LH, a = L.ry + Math.PI / 4, r = 0.87; spots.push([L.x + Math.sin(a) * r, L.y + 1.25, L.z + Math.cos(a) * r, a, 0.66, 3]); }   // (on the shaft's face beside the door's, 0.66 m: a face is 0.7 m wide)
  else { const { x, z } = LIGHTHOUSE, g = Math.min(H(x, z), H(x + 1.5, z), H(x - 1.5, z), H(x, z + 1.5), H(x, z - 1.5)), T = 8.2, r0 = 1.75, r1 = 1.2;
    const rAt = (y) => r0 + (r1 - r0) * (y / T);
    B.add(cyl(2.15, 2.3, 1.6, 16), M.grey, x, g - 0.3, z);   // (the footing, sunk on the spit's slope)
    B.add(cyl(r1, r0, T, 16, 1.5), C4.white, x, g + 0.5 + T / 2, z);
    for (const y of [2.6, 5.6]) B.add(cyl(rAt(y + 0.35) + 0.02, rAt(y - 0.35) + 0.02, 0.7, 16), C4.red, x, g + 0.5 + y, z);
    const top = g + 0.5 + T;
    B.add(cyl(1.75, 1.6, 0.18, 16), M.dark, x, top + 0.09, z);   // (the gallery)
    for (let k = 0; k < 12; k++) { const a = k * Math.PI / 6, a2 = (k + 1) * Math.PI / 6, px = x + Math.sin(a) * 1.68, pz = z + Math.cos(a) * 1.68;
      rod(B, [px, top + 0.18, pz], [px, top + 1.0, pz], 0.025, M.iron, 6);
      rod(B, [px, top + 1.0, pz], [x + Math.sin(a2) * 1.68, top + 1.0, z + Math.cos(a2) * 1.68], 0.025, M.iron, 6); }
    B.add(cyl(0.85, 0.85, 1.3, 12), C4.glass, x, top + 0.83, z);   // (the lantern, its lamp dark)
    for (let k = 0; k < 6; k++) { const a = k * Math.PI / 3; rod(B, [x + Math.sin(a) * 0.87, top + 0.18, z + Math.cos(a) * 0.87], [x + Math.sin(a) * 0.87, top + 1.48, z + Math.cos(a) * 0.87], 0.04, M.dark, 6); }
    B.add(cyl(0.12, 1.05, 0.85, 12), C4.red, x, top + 1.9, z);
    B.add(cyl(0.05, 0.05, 0.5, 6), M.iron, x, top + 2.5, z);
    // the door, south: planks in a stone frame, a bar across with a padlock; the keeper's card on the tower beside it
    const dr = rAt(1.0) + 0.04, dz = z + dr, dg = g + 0.5;
    B.add(bbox(1.2, 2.3, 0.25, 0.02, 1), M.grey, x, dg + 1.15, dz - 0.08);
    B.add(bbox(0.9, 2.0, 0.12, 0.01, 1), M.dark, x, dg + 1.0, dz + 0.02);
    B.add(bbox(1.15, 0.1, 0.06, 0.01, 1), M.iron, x, dg + 1.05, dz + 0.1, 0, 0, 0.06);
    B.add(bbox(0.1, 0.14, 0.06, 0.01, 1), M.iron, x + 0.05, dg + 0.95, dz + 0.14);
    B.add(bbox(0.5, 0.2, 0.3, 0.01, 1), M.grey, x, g + 0.4, dz + 0.35);   // (the step)
    { const a = 0.55, sx = x + Math.sin(a) * (rAt(1.6) + 0.03), sz = z + Math.cos(a) * (rAt(1.6) + 0.03); spots.push([sx, dg + 1.6, sz, a, 1.3, 3]); }
    solid({ type: 'cyl', x, z, r: 2.15, top: top + 2.6, noStand: true });
    reads.push({ id: 'lighthouse', ...W(x, dz + 1.25), r: 1.3 });
    opens.push({ x, z: dz + 1.6 }); }

  // ================================================================ the jetty and its bell (the original's body 7)
  // (planks on posts from the beach out over the water, rails along both sides from where the sand ends and round its
  //  T-head, so nobody steps off into the deep (the root's last metres are over the sand: off there is onto the beach);
  //  the bell on a frame at the sea end, hung above head height. Into the water from the beach beside it, and back)
  if (DECK) buildDeck({ B, col, H, W }, M, { solid, reads, opens });   // (?desertbits2112=old-deck: the narrow jetty)
  else { const { x0, x1, z, w, top, headW, headL } = JETTY, xh = x1 + headL, len = x0 - xh, cx = (x0 + xh) / 2, rail = top + 0.9;
    B.add(bbox(len, 0.16, w, 0.02, 1), M.plank, cx, top - 0.08, z);
    B.add(bbox(headL, 0.16, headW, 0.02, 1), M.plank, x1 + headL / 2, top - 0.08, z);
    for (const s of [-1, 1]) B.add(bbox(len, 0.12, 0.12, 0.01, 1), M.dark, cx, top - 0.22, z + s * (w / 2 - 0.08));
    col({ type: 'box', x: cx, z, hw: len / 2, hd: w / 2, top });
    col({ type: 'box', x: x1 + headL / 2, z, hw: headL / 2, hd: headW / 2, top });
    const post = (px, pz, up = true) => rod(B, [px, up ? rail : top - 0.16, pz], [px, Math.min(H(px, pz), top - 0.3) - 0.5, pz], 0.1, M.dark, 8);
    const rr = (a, b) => { rod(B, [a[0], rail, a[1]], [b[0], rail, b[1]], 0.045, M.wood, 6); rod(B, [a[0], top + 0.45, a[1]], [b[0], top + 0.45, b[1]], 0.035, M.wood, 6); };
    const wall = (xa, za, xb, zb) => solid({ type: 'box', x: (xa + xb) / 2, z: (za + zb) / 2, hw: Math.max(0.08, Math.abs(xb - xa) / 2), hd: Math.max(0.08, Math.abs(zb - za) / 2), top: rail + 0.05, noStand: true, seeThrough: true });
    // the walkway: posts every 1.8 m; its rails from 2 m out (over the water's edge) to the head
    const xr = x0 - 2.0;
    post(x0 - 0.3, z - (w / 2 - 0.08), false); post(x0 - 0.3, z + (w / 2 - 0.08), false);
    const xs = []; for (let px = xr; px > xh + 0.05; px -= 1.8) xs.push(px); xs.push(xh);
    for (const sgn of [-1, 1]) { const pz = z + sgn * (w / 2 - 0.08);
      for (const px of xs) post(px, pz);
      for (let k = 0; k < xs.length - 1; k++) rr([xs[k], pz], [xs[k + 1], pz]);
      wall(xr, z + sgn * (w / 2), xh, z + sgn * (w / 2)); }
    // the head: rails on its three sea sides and on the short ends by the walkway
    const hn = z - headW / 2 + 0.08, hs = z + headW / 2 - 0.08, hw2 = z - w / 2 + 0.08, hs2 = z + w / 2 - 0.08, xw = x1 + 0.08;
    for (const p of [[xh, hn], [xw, hn], [xw, hs], [xh, hs], [(xh + xw) / 2, hn], [(xh + xw) / 2, hs]]) post(p[0], p[1]);
    rr([xh, hn], [xw, hn]); rr([xw, hn], [xw, hs]); rr([xw, hs], [xh, hs]); rr([xh, hn], [xh, hw2]); rr([xh, hs], [xh, hs2]);
    wall(xh, z - headW / 2, x1, z - headW / 2); wall(xh, z + headW / 2, x1, z + headW / 2); wall(x1, z - headW / 2, x1, z + headW / 2);
    wall(xh, z - headW / 2, xh, z - w / 2); wall(xh, z + headW / 2, xh, z + w / 2);
    // the bell: a frame across the head's sea end, the bell hung above head height
    const bx = x1 + 0.45, y = top + 3.0;
    for (const sgn of [-1, 1]) { rod(B, [bx, top - 0.1, z + sgn * 1.2], [bx, y + 0.1, z + sgn * 1.2], 0.09, M.dark); solid({ type: 'cyl', x: bx, z: z + sgn * 1.2, r: 0.13, top: y, noStand: true }); }
    rod(B, [bx, y, z - 1.35], [bx, y, z + 1.35], 0.08, M.dark);
    for (const sgn of [-1, 1]) rod(B, [bx, y - 0.6, z + sgn * 1.2], [bx, y, z + sgn * 0.6], 0.04, M.dark, 6);   // (the braces)
    B.add(cyl(0.22, 0.38, 0.5, 14), C4.brass, bx, y - 0.38, z);
    B.add(cyl(0.08, 0.08, 0.1, 8), C4.brass, bx, y - 0.08, z);
    rod(B, [bx, y - 0.62, z], [bx, y - 0.9, z + 0.05], 0.018, M.iron, 6);   // (the clapper, wrapped)
    B.add(cyl(0.07, 0.07, 0.16, 8), M.plank, bx, y - 0.93, z + 0.05);
    rod(B, [bx, y - 0.3, z + 0.3], [bx, rail, z + 1.2], 0.015, M.wood, 6);   // (the rope, tied short to the post)
    reads.push({ id: 'bell', ...W(x1 + 1.5, z), r: 1.3 });
    opens.push({ x: x1 + 1.6, z }); }

  // ================================================================ the Pearl cave's mouth in the rock face, barred
  { const { x, z } = PEARL, g = H(x - 1.0, z) + 0.05, cx = x + 1.2;
    B.add(bbox(2.6, 2.2, 1.8, 0.05, 1), C4.black, cx, g + 1.1, z);   // (the dark of the cave, set into the face)
    for (const s of [-1, 1]) B.add(bbox(0.7, 2.8, 0.55, 0.06, 1), M.grey, x + 0.05, g + 1.2, z + s * 1.15, 0, 0.1 * s, 0);
    B.add(bbox(1.0, 0.6, 3.0, 0.06, 1), M.grey, x + 0.1, g + 2.55, z, 0.04, 0, 0);
    for (let k = -3; k <= 3; k++) rod(B, [x - 0.3, g - 0.1, z + k * 0.26], [x - 0.3, g + 2.25, z + k * 0.26], 0.03, M.iron, 6);
    for (const y of [0.35, 1.25, 2.1]) rod(B, [x - 0.3, g + y, z - 0.85], [x - 0.3, g + y, z + 0.85], 0.03, M.iron, 6);
    B.add(bbox(0.12, 0.16, 0.08, 0.01, 1), M.iron, x - 0.36, g + 1.2, z + 0.1);
    spots.push([x - 0.29, g + 1.55, z - 1.15, -Math.PI / 2, 1.0, 4]);
    solid({ type: 'box', x: x + 0.3, z, hw: 0.7, hd: 1.45, top: g + 2.9, noStand: true });
    reads.push({ id: 'pearl', ...W(x - 1.4, z), r: 1.4 });
    opens.push({ x: x - 1.6, z }); }

  // ================================================================ the islet's cave: a low dark mouth, seen from the Hacienda
  { const { x, z } = ISLET_CAVE, g = COVE2212 ? CAVE_SILL : H(x - 1.2, z) + 0.05;
    if (COVE2212) {   // (DESERTCOVE-2212: the sill at the waterline, the dark and the jambs down to the bed; its front solid)
      B.add(bbox(2.4, 0.9, 3.0, 0.02, 1), C4.black, x + 0.9, g - 0.4, z); for (const s of [-1, 1]) B.add(bbox(0.9, 1.0, 0.7, 0.1, 1), M.grey, x - 0.05, g - 0.5, z + s * 1.45, 0, 0.35 * s, 0);
      col({ type: 'box', x: x + 0.95, z, hw: 1.2, hd: 1.85, top: g + 2.3, seeThrough: true, noStand: true });
    }
    B.add(bbox(2.4, 2.0, 3.0, 0.08, 1), C4.black, x + 0.9, g + 0.9, z);
    if (WAYSIN2312) putWayIn(group, { w: 2.9, h: 2.35, head: 'cave', cave: true, water: COVE2212, lamp: null, wall: '#83807c', floor: COVE2212 ? '#3f97a6' : '#b89a6c', depth: 4.5 }, x - 0.32, g - (COVE2212 ? 0.02 : 0.05), z, -Math.PI / 2);
    B.add(bbox(0.9, 0.6, 3.8, 0.1, 1), M.grey, x + 0.1, g + 2.1, z, 0.05, 0, 0.08);
    for (const s of [-1, 1]) B.add(bbox(0.9, 2.2, 0.7, 0.12, 1), M.grey, x - 0.05, g + 0.9, z + s * 1.45, 0.1 * s, 0.35 * s, 0.06); }   // (rough jambs: not a doorway)

  boards(group, spots);
  R.reads.push(...reads);
  R.dp3 = { solids, opens, reads, well: reads.find((q) => q.id === 'well'), gate: W(53.55, -54.3), kiosk: W(PARK_KIOSK.x, PARK_KIOSK.z) };
  // (ROOMS-161 step 2: the well open from chapter 4: its door is the rope over the south rim; the read says so)
  if (R.dp3well) {
    const D3 = R.dp3, wd = { ...W(PARK_WELL.x, PARK_WELL.z + 1.2), r: 0.6 };
    D3.setWellOpen = (b) => { R.dp3well.setOpen(b); D3.wellOpen = !!b; D3.wellDoor = b ? wd : null; };
    D3.setWellOpen(false);
  }
}
