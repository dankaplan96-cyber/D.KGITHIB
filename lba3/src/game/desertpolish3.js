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
import * as THREE from 'three';
import { tm, pm, ctex, cached, bbox, cyl, rod } from './kit.js';
import './text/desertpolish3.js';
import { IHOMES } from './ihomes.js';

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
export const PARK_KIOSK = { x: 49.0, z: -50.2 };
export const PARK_GATE = { x0: 51.4, x1: 55.7, z: -54.3 };
export const PARK_WELL = { x: 52.4, z: -66.6 };


// ------------------------------------------------------------------ painted boards (one texture, one merged mesh)
const BOARDS = [['#6a3a2a', '#f4e2b0', 'TEMPLE PARK'], ['#5a5248', '#f2e6c8', 'TRACK TO THE DIG'], ['#8a8478', '#2a2620', 'SHAFT UNSAFE · NO DESCENT']];
const boardsTex = () => ctex('dp3-boards', 512, 96 * BOARDS.length, (x, W, H) => {
  const h = H / BOARDS.length;
  BOARDS.forEach(([bg, fg, text], i) => { const y = i * h; x.fillStyle = bg; x.fillRect(0, y, W, h);
    x.fillStyle = 'rgba(240,230,210,0.22)'; for (let k = 0; k < 40; k++) x.fillRect((k * 97) % W, y + (k * 31) % h, 7 + (k % 5) * 4, 2);   // (sun-bleached streaks)
    x.strokeStyle = fg; x.globalAlpha = 0.6; x.lineWidth = 4; x.strokeRect(6, y + 6, W - 12, h - 12); x.globalAlpha = 1;
    x.fillStyle = fg; x.font = `bold ${text.length > 16 ? 34 : 46}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, y + h / 2 + 2); });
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
    for (let k = -1; k <= 1; k++) B.add(bbox(2.0, 0.06, 0.34, 0.01, 1), M.plank, x, g + 0.79 + (k === 0 ? 0.02 : 0), z + k * 0.36, 0, 0.12 * k, 0);
    for (const s of [-1, 1]) { rod(B, [x - 0.95, g + 0.84, z + s * 0.55], [x + 0.95, g + 0.84, z - s * 0.55], 0.025, M.iron); rod(B, [x + s * 0.96, g + 0.84, z + 0.55 * -s], [x + s * 0.96, g + 0.2, z + 0.55 * -s], 0.025, M.iron); }
    B.add(bbox(0.12, 0.14, 0.06, 0.01, 1), M.iron, x, g + 0.86, z);   // (the padlock where the chains cross)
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

  boards(group, spots);
  R.reads.push(...reads);
  R.dp3 = { solids, opens, reads, well: reads.find((q) => q.id === 'well'), gate: W(53.55, -54.3), kiosk: W(PARK_KIOSK.x, PARK_KIOSK.z) };
}
