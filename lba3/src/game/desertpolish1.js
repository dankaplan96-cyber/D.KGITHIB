// DESERT-POLISH-1 (docs/world-polish.md, "אי המדבר"; the owner's brief docs/world-polish/AWAKENING-WORLD-POLISH.he.md §1
// and appendix A): Desert Island's first sample, on by default; `?desertpolish1=old` brings the old layout back. Read
// once, at load.
//
//   The face     one stone face on the island: the School's at S28. The face by the pool (the School's place until
//                15.11, kept when the School moved, its door taken out) is a plain dressed-stone wall now, the
//                dormitory yard's back; its footprint, colliders, camera volume and worldfit entry are unchanged.
//                Every face built registers in R.faces (one per face: tests/desert-polish1.mjs counts them).
//   The School   reached through the old cemetery at the valley's mouth: a side path between the rocks, the pupils'
//                hats drying on the wall, worn steps. Three rooms: the entrance hall (the graduates' board), the study
//                hall (the room 'school' as it was: Rector Hougo, Ker'aooc) and the practice room (targets, a reset
//                lever). The dormitory by the pool stays its own branch (ihomes 'hall').
//   Port Ludo    the harbour square at the top of the quay street, before Kesh's plaza: old warm paving, the fountain,
//                the café's counter and terrace, the bazaar's shaded stalls, an old arch where Kesh's grey paving starts.
// Our own geometry and words; places from desert.js's frame (desert-local metres). Nothing of LBA2's graphics.
export const DP1 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpolish1') !== 'old'; } catch { return true; } })();
// DP1-BREAK (the breaker's fixes to this sample, docs/world-polish.md "Desert Island"; FEEDBACK-REGISTRY row 332), on by
// default, `?dp1fix=old` for the sample as first merged:
//   the black strip   rectW with no soft edge (the cemetery's walk, dp1Pave) gave 0/0 = NaN on the cemetery's east wall
//                     line (x −3.0, a whole metre: a row of the terrain's points): NaN splat weights, the ground drawn
//                     black over a metre each side. A hard edge now; terrain.js drops a NaN weight anywhere.
//   the steps         their top at the plateau's real height (4.95: the first riser was 0.47 m, its tread under sand),
//                     the sand cut under every tread's own line, the top landing held level (a 0.5 m lip at its corner)
//   the flagged path  a bed held under it (it crossed a rock hump on a slope over 1: the flat flags floated 0.2–0.3 m
//                     on one side, buried on the other)
//   low walls         the cemetery's walls, its gate posts (they had no collider) and the steps' cheek walls stop him as
//                     walls (physics block): on higher ground beside them they stood under a step up and were walked through
//   the camera        the café's, the bazaar's and the arch's shapes for the play camera, as drawn (roomocc.js)
//   the old signpost  1.6 m south of the cemetery's back wall (a 0.75 m slot between them)
//   the café          its solid to the counter's front (he stood 0.3 m into it); the terrace's stools solid
export const DP1FIX = DP1 && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('dp1fix') !== 'old'; } catch { return true; } })();
// DESERT-POLISH-4 (desertpolish4.js DP4, read here on its own: that module imports this one): the café's owner works
// behind its counter (its walls and counter solid, the room behind them open to her), its awning fades while it stands
// between the camera and him (desert.js's AWNING-1212) and is walked under; the bazaar's pump gears their own mesh, gone
// while the pump first runs (dl_bazaar_wet: "the gears have sold"). `?desertpolish4=old`: as before
const DP4 = DP1FIX && (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('desertpolish4') !== 'old'; } catch { return true; } })();

// the School's three rooms (regions.js AT): the study hall keeps the room id 'school' (saves, Hougo, Ker'aooc)
export const SCHOOL_FOYER_AT = { x: 5660, z: 0 };
export const SCHOOL_PRACTICE_AT = { x: 5720, z: 0 };

import { DBRK } from './desertbreak.js';
// (DESERT-1812 D0: the square, the fountain, the café, the bazaar and the arch are desert1812/kesh.js's; the cemetery,
//  its steps and the path to the School desert1812/crater.js's; the names here as before)
import { SQUARE, FOUNTAIN, CAFE, BAZAAR, BAZAAR24, ARCH } from './desert1812/kesh.js';
import { buildBazaar } from './bazaar2412.js';   // (BAZAAR-2412; ?bazaar2412=old)
import { KB2412, KB_TABLE, KB_SIGN } from './keshbeach2412.js';   // (KESHBEACH-2412: the café's table in the open, a small sign for the arch)
import { CEMETERY, STEPS_AT, CEMETERY_PATH, D4, HALL, hallAt, C19, CRATER_STONES, CRATER_GRAVES_READ, CRATER_FLIGHT } from './desert1812/crater.js';   // (CRATER-1912: C19, the crater as the original's: none of the cemetery's walls, rows, steps or path; its four stones, the flight's kerbs)
export { SQUARE, FOUNTAIN, CAFE, BAZAAR, ARCH, CEMETERY };
import * as THREE from 'three';
import { tm, pm, ctex, cached, bbox, cyl, lathe, frame, rod } from './kit.js';
import { smoothstep } from '../engine/math.js';
import { roomOcc } from './roomocc.js';
import { PLACES164 } from './places164.js';
import { DF2012 } from './desertfix2012.js';   // (DESERTFIX-2012: the bazaar's back wall a wall, not a floor; ?desertfix2012=old)
import { W1812, stillWater, stillDisc, stillRect } from './oldwater.js';   // (WATER-1812: the fountain's and the trough's water; ?water1812=old)   // (PLACES-164 §9: the trough first, then the fountain; the bowls lifted out)
import { DESFEET1712 } from './esmer202.js';
import { DW2112 } from './desertwalk2112.js';   // (DESERTWALK-2112 kerbs: the crater flight's step lines; ?desertwalk2112=old)
import { STAIR1812, stair1812 } from './stair1812.js';   // (STAIR-1812b: the cemetery's steps drawn as one built stair; ?stair1812=old)   // (DESFEET-1712: the grave slabs and the path's flags hold his feet at their tops; ?desfeet1712=old)

// ------------------------------------------------------------------ places (desert.js's local frame, metres)
// Port Ludo's harbour square at the top of the quay street, where the climb from the pier levels out on the old plain
// (5.0): a pocket on the street's north side, between the shore rock (x −84) and the sand banked on Kesh's cool room
// (keshlife.js BANK, x −74); the ferry's board (travel.js, (−76.6, 8.2)) on the street's other side. The café's counter
// and its terrace, the bazaar's two stalls, the fountain between them. The old arch over the street just east of it,
// where Kesh's plaza begins.
// (SQUARE, FOUNTAIN, CAFE (the house; its counter along z1, open to the square), BAZAAR (two stalls facing south),
//  ARCH: desert1812/kesh.js)
// the old cemetery on the School valley's floor, where the way down from the north track comes in (the valley's floor
// lies at 0.3–0.9 m; the plateau with the track at 4.5–5.3 m): a flight of worn steps down from the plateau's edge to its
// west gate, the graves inside a low wall, a gate on its east side and a flagged path on along the rocks to the School's
// face (desertold.js SCHOOL_DOOR (4.1, −0.2))
// (CEMETERY: desert1812/crater.js; south of it the School's old signpost, (−7.2, −21.0))
export const STEPS = { ...STEPS_AT, top: DP1FIX ? 4.95 : 4.85 };
const PATH = CEMETERY_PATH;
// (DP1-BREAK: the path's bed, one height per node: the cemetery's floor, the valley floor, over the hump's foot, down to
//  the School's sill (desert.js schoolSill, 0.3); held within BED_R m of the path, blended back to the ground over BED_R
//  more)
const PATH_BED = D4 ? [0.45, 0.4, 0.42, 0.38, 0.3, 0.3] : [0.45, 0.38, 0.5, 0.32, 0.3], BED_R = 0.9;   // (DESERT-1812 D4: one per node of its route through the inner gate, the original's floor there)
const CEMETERY_APRON = { x0: CEMETERY.x0 - 0.6, x1: CEMETERY.x1 + 0.6, z0: CEMETERY.z0 - 0.6, z1: CEMETERY.z1 + 0.6 };
const LANDING = { x0: STEPS.x0 - 1.4, x1: STEPS.x0, z0: STEPS.z - STEPS.w / 2 - 0.6, z1: STEPS.z + STEPS.w / 2 + 0.6 };

const inRect = (r, x, z, pad = 0) => x > r.x0 - pad && x < r.x1 + pad && z > r.z0 - pad && z < r.z1 + pad;
const rectW = (r, x, z, soft) => { const d = Math.max(r.x0 - x, x - r.x1, r.z0 - z, z - r.z1); return DP1FIX && !(soft > 0) ? (d <= 0 ? 1 : 0) : 1 - smoothstep(0, soft, d); };   // (DP1-BREAK: soft 0 is a hard edge; smoothstep(0, 0, 0) was NaN)
const segD = (x, z, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz); };
const pathD = (x, z) => { let m = Infinity; for (let i = 0; i < PATH.length - 1; i++) m = Math.min(m, segD(x, z, PATH[i], PATH[i + 1])); return m; };
// (DP1-BREAK) the nearest point of the path: its distance and the bed's height there
const pathBed = (x, z) => { let m = Infinity, y = 0;
  for (let i = 0; i < PATH.length - 1; i++) { const a = PATH[i], b = PATH[i + 1], dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((x - a[0]) * dx + (z - a[1]) * dz) / (dx * dx + dz * dz))), d = Math.hypot(x - a[0] - t * dx, z - a[1] - t * dz);
    if (d < m) { m = d; y = PATH_BED[i] + (PATH_BED[i + 1] - PATH_BED[i]) * t; } }
  return [m, y]; };

// the square's paving weight (0..1): Kesh's grey street paving gives way to it (desert.js keshPave)
export function dp1Square(x, z) { return DP1 ? rectW(SQUARE, x, z, 0.8) : 0; }
// paved here (desertold.js pavedAt): the square, the cemetery's paths and the flagged way on to the School
export function dp1Pave(x, z) {
  if (!DP1) return 0;
  if (C19) return rectW(SQUARE, x, z, 0.8);   // (CRATER-1912: no cemetery walk nor flagged path: the crater's cobbles are crater1912.js's)
  return Math.max(rectW(SQUARE, x, z, 0.8), 0.85 * (1 - smoothstep(0.7, 1.3, pathD(x, z))), 0.85 * (1 - smoothstep(0.6, 1.1, Math.abs(z - (CEMETERY.z0 + CEMETERY.z1) / 2))) * rectW(CEMETERY, x, z, 0));
}
// the ground (desert.js heightFn, after everything else): the square level, the cemetery's floor level, the steps' cut
export function dp1Height(x, z, h) {
  if (!DP1) return h;
  const sq = rectW(SQUARE, x, z, 1.5);
  if (sq > 0) h += (SQUARE.y - h) * sq;
  if (C19) return h;   // (CRATER-1912: the crater's ground is the original's: no level floor, steps' cut, landing or path bed)
  const cm = DP1FIX ? rectW(CEMETERY_APRON, x, z, 1.5) : rectW(CEMETERY, x, z, 1.5);   // (DP1-BREAK: level 0.6 m past the walls: the dune banked on the north wall left 0.25 m of it standing, the west's slope buried it. North of it the
  //  dune stays a steep bank 0.6 m off the wall: the hollow is dug into it; a longer blend (2.4 m) left a stuck corner at
  //  the north-west instead)
  if (cm > 0) h += (CEMETERY.y - h) * cm;
  // (DP1-BREAK) the top landing held level at the steps' top, 1.4 m back from the first tread, as wide as the cut (before
  //  the cut, which keeps the sand under the treads): it sloped into the cut on the 1 m grid, a 0.5 m lip at its south
  //  corner where he stuck by the cheek wall's end
  if (DP1FIX) { const lw = rectW(LANDING, x, z, 0.8); if (lw > 0) h += (STEPS.top - h) * lw; }
  // the steps' run: the sand held under each tread (never raised), and level at the top landing
  // (DP1-BREAK: under each tread's own line: tread i (x0 + i·dep … x0 + (i+1)·dep) stands at top + (low − top)(i + 1)/(n + 1);
  //  the old straight line from top to low ran over the first treads by up to 9 cm; the landing at the top level, the
  //  cemetery's floor past the foot)
  if (Math.abs(z - STEPS.z) < STEPS.w / 2 + 0.6 && x > STEPS.x0 - 0.3 && x < STEPS.x1 + 0.6) {
    const run = STEPS.x1 - STEPS.x0, t = Math.max(0, Math.min(1, (x - STEPS.x0) / run));
    const lim = DP1FIX ? (x >= STEPS.x1 ? CEMETERY.y : x <= STEPS.x0 ? STEPS.top : STEPS.top + (CEMETERY.y - STEPS.top) * Math.min(1, (t * STEPS.n + 1) / (STEPS.n + 1)) - 0.08) : STEPS.top + (CEMETERY.y - STEPS.top) * t - 0.08;
    if (h > lim) h = lim;
  }
  // (DP1-BREAK) the flagged path's bed
  if (DP1FIX) { const [d, y] = pathBed(x, z); if (d < 2 * BED_R) h += (y - h) * (1 - smoothstep(BED_R, 2 * BED_R, d)); }
  return h;
}
// the island's scatter (rocks, shrubs, cacti) kept off these places (desert.js placeClear)
export function dp1Clear(x, z, r = 0) {
  if (!DP1) return false;
  if (C19) return inRect(SQUARE, x, z, r + 0.6);   // (CRATER-1912: the crater's floor is crater1912.js craterClear's)
  return inRect(SQUARE, x, z, r + 0.6) || inRect(CEMETERY, x, z, r + 1.0) || pathD(x, z) < r + 1.4
    || (Math.abs(z - STEPS.z) < STEPS.w / 2 + r + 0.8 && x > STEPS.x0 - 1.5 - r && x < STEPS.x1 + 0.5 + r);
}
// an old save standing where one of these now stands: the nearest open spot of the square or the path (Game.applySave)
export function dp1SaneSpot(R, at, ox, oz) {
  if (!DP1 || !R?.dp1) return null;
  const x = at.x - ox, z = at.z - oz;
  for (const s of R.dp1.solids) if (Math.abs(x - s.x) < s.hw + 0.5 && Math.abs(z - s.z) < s.hd + 0.5) {
    let best = null, bd = Infinity;
    for (const o of R.dp1.opens) { const d = Math.hypot(o.x - x, o.z - z); if (d < bd) { bd = d; best = o; } }
    return { x: ox + best.x, z: oz + best.z, a: at.a };
  }
  return null;
}

// ------------------------------------------------------------------ painted boards (one texture, one merged mesh)
const AW1812 = typeof location === 'undefined' || !/[?&]awning1812=old\b/.test(location.search);   // (AWNING-1812: the café's canvas on its posts)
const BOARDS = [['#6a4a2a', '#f4e2b0', 'PORT LUDO'], ['#4a5a6a', '#e8eef2', 'KESH'], ['#7a3a2a', '#f8e8c8', 'CAFÉ'], ['#2f5a6a', '#f2ead0', 'BAZAAR'], ['#5a5248', '#ece4d4', 'IN MEMORY'], ['#2f4a6a', '#f0e8d0', 'SCHOOL OF MAGIC'], ['#3a5a7a', '#f2ecd8', "PUPILS' DORMITORY"]];
const boardsTex = () => ctex('dp1-boards', 256, 64 * BOARDS.length, (x, W, H) => {
  const h = H / BOARDS.length;
  BOARDS.forEach(([bg, fg, text], i) => { const y = i * h; x.fillStyle = bg; x.fillRect(0, y, W, h);
    x.strokeStyle = fg; x.globalAlpha = 0.6; x.lineWidth = 3; x.strokeRect(4, y + 4, W - 8, h - 8); x.globalAlpha = 1;
    x.fillStyle = fg; x.font = `bold ${text.length > 10 ? 22 : 28}px sans-serif`; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(text, W / 2, y + h / 2 + 1); });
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
  m.name = 'dp1 boards'; m.receiveShadow = true; group.add(m);
  return m;
}

// ------------------------------------------------------------------ build (desert.js, after the old places)
// C: { R, B, col, H, W, palm, signAt, group } as desertold.js's; everything in the island's batch B but the boards and
// the fountain's water (two draws)
export function buildPolish1(C) {
  if (!DP1) return;
  const { R, B, col, H, W, group } = C;
  const M = {
    pave: tm('stone', { color: '#d9c7a6' }), stone: tm('stone', { color: '#cfc2aa' }), grey: tm('stone', { color: '#c8c2b8' }),
    plaster: tm('plasterWall', { color: '#ead6b4', rough: 0.95 }), wood: tm('wood', { color: '#9a6a40' }), dark: tm('wood', { color: '#6a4528' }),
    plank: tm('planks', { color: '#d8b080' }), roof: tm('plaster', { color: '#d8a878' }), iron: pm('#4a4440', 0.55, { metalness: 0.5 }),
    red: pm('#c84a3a', 0.85, { side: THREE.DoubleSide }), cream: pm('#f2e6c8', 0.85, { side: THREE.DoubleSide }), teal: pm('#2f7a9a', 0.85, { side: THREE.DoubleSide }),
    clay: pm('#c86a3a', 0.85), clay2: pm('#d8a050', 0.85), brass: pm('#c8a050', 0.4, { metalness: 0.6 }), cloth: pm('#8a3a5a', 0.9), cloth2: pm('#3a6a8a', 0.9),
    leaf: pm('#b2473a', 0.85, { flatShading: true }), bark: pm('#6a4a34', 0.9), hat: pm('#3a4a9a', 0.8), hat2: pm('#7a3a8a', 0.8), moss: pm('#7a8a5a', 0.95),
  };
  const solids = [];
  const solid = (c) => { col(c); solids.push(c.type === 'box' ? { x: c.x, z: c.z, hw: c.hw, hd: c.hd } : { x: c.x, z: c.z, hw: c.r, hd: c.r }); };
  // (DP1-BREAK: the camera's shapes for the café, the bazaar and the arch, as drawn (roomocc.js): the café's volume was its
  //  collider's, 0.5 m short of its roof's front and 0.6 m under its parapet and board, so from behind it the camera
  //  rose over the volume and the roof hid him at the counter; the bazaar's back wall and awnings, the arch's lintel had
  //  none. Not passed through while he stands under them (walkUnder): the cloth cannot fade, and the camera read him as
  //  seen through it at the café's counter, so no outline was drawn)
  const occ = DP1FIX ? roomOcc(R, C.terrain) : null;
  // (walkUnder: true, or DESERT-BREAK's area { x0, x1, z0, z1 } in this file's frame: passed through while he stands in it)
  const occBox = (name, x0, x1, z0, z1, y0, y1, walkUnder = false) => { if (!occ) return; const a = W((x0 + x1) / 2, (z0 + z1) / 2);
    const wu = walkUnder === true ? true : walkUnder ? (() => { const p = W(walkUnder.x0, walkUnder.z0), q = W(walkUnder.x1, walkUnder.z1); return { x0: Math.min(p.x, q.x), x1: Math.max(p.x, q.x), z0: Math.min(p.z, q.z), z1: Math.max(p.z, q.z) }; })() : null;
    occ.add({ kind: 'box', x: a.x, z: a.z, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, y0, y1, ...(wu ? { walkUnder: wu } : {}), name }); };
  // DESERT-BREAK (?desertbreak=old; the owner's open item from DP1-BREAK, "in front of the café the camera comes in close
  // under the awning"): walked by input, the follow camera fell to 3.1-3.4 m at the café's front and the bazaar's: walking
  // east out from under the café's awning, the awning's camera volume (passed through only on its own footprint) came
  // back between the camera, still behind him, and his head; the bazaar's awnings had no way under at all. Each canvas is
  // passed through while he is within a few metres of it, and fades itself while it stands across the camera's line to
  // him (desert.js AWNING-1212, as the café's and Brosk's do), so nothing is hidden either way
  const near = (x0, x1, z0, z1) => (DBRK && C.awningFade ? { x0: x0 - 3, x1: x1 + 3, z0: z0 - 0.6, z1: z1 + 3.5 } : null);
  const spots = [];   // painted boards
  const reads = (R.dp1Reads = []);
  const y0 = SQUARE.y;

  // ================================================================ Port Ludo's square
  // the fountain: an eight-sided basin, a column with a shallow bowl, a spout; its water only when Kesh has water again
  {
    const F = FOUNTAIN, g = y0;
    B.add(cached('dp1-basin', () => lathe([[0.01, 0], [F.r, 0], [F.r, 0.5], [F.r - 0.22, 0.56], [F.r - 0.26, 0.2], [0.01, 0.2]], 8, 1)), M.stone, F.x, g, F.z, 0, Math.PI / 8, 0);
    B.add(cached('dp1-col', () => lathe([[0.01, 0], [0.32, 0], [0.26, 0.3], [0.2, 1.1], [0.3, 1.2], [0.75, 1.35], [0.7, 1.45], [0.2, 1.4], [0.12, 1.75], [0.01, 1.8]], 10, 1)), M.grey, F.x, g + 0.2, F.z);
    // (WATER-1812: the basin's and the trough's water Citadel's still water, the same shapes; the spill over the rim, falling,
    //  keeps the old material. `?water1812=old`: both flat discs on that material)
    const oldWM = new THREE.MeshStandardMaterial({ color: '#5ab8c8', roughness: 0.15, metalness: 0.1, emissive: '#1a5a6a', emissiveIntensity: 0.4 });
    const water = W1812 ? new THREE.Mesh(stillDisc(F.r - 0.25, 16), stillWater('fountain')) : new THREE.Mesh(cached('dp1-water', () => new THREE.CircleGeometry(F.r - 0.25, 16).rotateX(-Math.PI / 2)), oldWM);
    water.position.set(F.x, g + 0.42, F.z); water.name = 'dp1 fountain water'; water.receiveShadow = true; group.add(water);
    solid({ type: 'cyl', x: F.x, z: F.z, r: F.r, top: g + 0.56, noStand: true });
    R.dp1Fountain = { ...W(F.x, F.z), y: g + 0.56, setWet(b) { water.visible = !!b; } };
    // PLACES-164 §9 (the owner's brief): a stone trough against the basin's west side, its lip over the rim. When the pump
    // runs again (seen happen: story/desertpolish1.js) the trough fills first and spills over into the basin (its water a
    // film on the floor until then), and the
    // children's bowls are gone from the dry basin. Loaded into a later phase it is simply full. In the steam chapter a
    // clay jar waits a step back from the trough (the water is hot); after it, the jar stands on the rim, filled
    if (PLACES164) {
      const tx = F.x - F.r - 0.36, tz = F.z, tl = 1.1, tw = 0.5, th = 0.45, tg = g;
      const stoneM = M.stone, rimM = M.grey;
      B.add(bbox(tw, 0.08, tl, 0.02, 1), stoneM, tx, tg + 0.04, tz);
      for (const s of [-1, 1]) { B.add(bbox(0.07, th, tl, 0.02, 1), rimM, tx + s * (tw / 2 - 0.035), tg + th / 2, tz); B.add(bbox(tw, th, 0.07, 0.02, 1), rimM, tx, tg + th / 2, tz + s * (tl / 2 - 0.035)); }
      B.add(bbox(0.34, 0.05, 0.16, 0.01, 1), rimM, tx + tw / 2 + 0.1, tg + th - 0.02, tz);   // (the lip over the basin's rim)
      solid({ type: 'box', x: tx, z: tz, hw: tw / 2, hd: tl / 2, top: tg + th, noStand: true });
      const tWater = W1812 ? new THREE.Mesh(stillRect(tw - 0.14, tl - 0.14), water.material) : new THREE.Mesh(new THREE.PlaneGeometry(tw - 0.14, tl - 0.14).rotateX(-Math.PI / 2), water.material); tWater.position.set(tx, tg + 0.1, tz); tWater.visible = false; tWater.name = 'dp1 trough water'; group.add(tWater);
      const spill = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.3), oldWM); spill.position.set(tx + tw / 2 + 0.25, tg + th - 0.17, tz); spill.rotation.y = Math.PI / 2; spill.visible = false; group.add(spill);
      // the children's bowls in the dry basin: three balls and the little jack
      const bowls = new THREE.Group(); group.add(bowls);
      [[0.5, 0.3, '#3a6ad8'], [-0.3, 0.55, '#d84a3a'], [0.1, -0.5, '#3a6ad8']].forEach(([dx, dz, c]) => { const b = new THREE.Mesh(new THREE.SphereGeometry(0.09, 10, 8), pm(c, 0.5)); b.position.set(F.x + dx, g + 0.29, F.z + dz); bowls.add(b); });
      { const j = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), pm('#f2e6c8', 0.6)); j.position.set(F.x + 0.25, g + 0.245, F.z - 0.1); bowls.add(j); }
      const jar = new THREE.Mesh(cached('dp1-jug', () => lathe([[0.01, 0], [0.14, 0.02], [0.2, 0.2], [0.12, 0.42], [0.09, 0.5], [0.11, 0.55]], 10, 0)), M.clay); group.add(jar);
      const fy = g + 0.42;
      const T = { t: 1, run: false, ph: null,
        set(ph, live) {
          this.ph = ph; const wet = ph && ph !== 'dry';
          if (wet && live && !this.run && this.t >= 1 && !water.visible) { this.t = 0; this.run = true; } else if (!this.run) this.t = 1;
          if (!wet) { this.run = false; this.t = 1; }
          jar.visible = ph === 'steam' || (wet && ph !== 'wet');
          if (ph === 'steam') { jar.position.set(tx - 0.9, g, tz + 0.5); jar.scale.setScalar(0.9); } else { jar.position.set(tx, g + th, tz + tl / 2 - 0.18); jar.scale.setScalar(0.6); }
          this.show();
        },
        show() {
          const wet = this.ph && this.ph !== 'dry', a = this.run ? this.t : 1;
          tWater.visible = wet; tWater.position.y = tg + 0.1 + (th - 0.2) * Math.min(1, a / 0.45);
          spill.visible = wet && this.run && a > 0.4 && a < 0.98;
          water.visible = wet; water.position.y = fy - 0.2 * (1 - Math.min(1, Math.max(0, (a - 0.45) / 0.55)));
          bowls.visible = !wet || (this.run && a < 0.15);   // (scooped out in a hurry as the trough starts to fill)
        },
        step(dt) { if (!this.run) return; this.t = Math.min(1, this.t + dt / 5); if (this.t >= 1) this.run = false; this.show(); } };
      R.dp1Fountain.p164 = T;
      R.dp1Fountain.setWet = (b) => { water.visible = !!b; };
    }
    reads.push({ id: 'fountain', ...W(F.x + F.r + 0.7, F.z + 0.9), r: 1.4 });
    // a chalked slate on the rim (the bowls players' score while it is dry)
    B.add(bbox(0.6, 0.04, 0.4, 0.01, 1), pm('#2a2c2a', 0.9), F.x + 0.9, g + 0.58, F.z + 1.05, 0, 0.3, 0);
  }
  // the café: a small plastered house in the square's north-west corner, open to the square over its counter (south);
  // a striped awning on two posts, one table with its stools on the terrace
  {
    const K = CAFE, cx = (K.x0 + K.x1) / 2, cz = (K.z0 + K.z1) / 2, w = K.x1 - K.x0, d = K.z1 - K.z0, h = 3.1, g = K.y ?? y0;   // (DESERT-1812 D2: on the beach, its own level)
    B.add(bbox(w, h, 0.3, 0.05, 2), M.plaster, cx, g + h / 2 - 0.2, K.z0 + 0.15);   // back wall
    for (const s of [-1, 1]) B.add(bbox(0.3, h, d, 0.05, 2), M.plaster, cx + s * (w / 2 - 0.15), g + h / 2 - 0.2, cz);
    B.add(bbox(w + 0.2, 0.25, d + 0.2, 0.04, 2), M.roof, cx, g + h - 0.1, cz);
    for (const s of [-1, 1]) B.add(bbox(0.45, 0.45, 0.45, 0.05, 1), M.plaster, cx + s * (w / 2 - 0.22), g + h + 0.2, K.z1 - 0.22);   // the parapet's corners
    B.add(bbox(w - 0.6, 1.05, 0.5, 0.04, 1), M.dark, cx, g + 0.52, K.z1 - 0.35);   // the counter
    B.add(bbox(w - 0.4, 0.06, 0.62, 0.02, 1), M.plank, cx, g + 1.07, K.z1 - 0.35);
    for (let i = 0; i < 5; i++) B.add(cached('dp1-cup', () => cyl(0.06, 0.05, 0.1, 8)), i % 2 ? M.cream : M.clay2, K.x0 + 0.8 + i * 0.42, g + 1.15, K.z1 - 0.3);
    B.add(cached('dp1-jug', () => lathe([[0.01, 0], [0.14, 0.02], [0.2, 0.2], [0.12, 0.42], [0.09, 0.5], [0.11, 0.55]], 10, 0)), M.clay, K.x1 - 0.7, g + 1.1, K.z1 - 0.35);
    for (const y of [1.4, 2.0]) B.add(bbox(w - 0.9, 0.05, 0.3, 0.01, 1), M.wood, cx, g + y, K.z0 + 0.45);   // shelves on the back wall
    for (let i = 0; i < 6; i++) B.add(cached('dp1-jar', () => lathe([[0.01, 0], [0.1, 0.02], [0.13, 0.14], [0.08, 0.28], [0.09, 0.32]], 8, 0)), [M.clay, M.clay2][i % 2], K.x0 + 0.8 + i * 0.45, g + 1.43 + (i % 2) * 0.6, K.z0 + 0.45);
    // the awning over the terrace, on two posts (stripes along x, sloping down to the square)
    const aw = cached('dp1-awning', () => new THREE.PlaneGeometry(1, 1));
    if (DP4) {
      // (DESERT-POLISH-4: one canvas with its stripes painted, its own mesh, faded while it stands between the camera and
      //  him (C.awningFade, desert.js AWNING-1212); the camera's volume for it is walked under below)
      const tex = ctex('dp4-cafe-awning', 192, 32, (x, Wd, Ht) => { for (let i = 0; i < 6; i++) { x.fillStyle = i % 2 ? '#f2e6c8' : '#c84a3a'; x.fillRect(i * Wd / 6, 0, Wd / 6 + 1, Ht); } }, false);
      const cv = new THREE.Mesh(aw, new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, side: THREE.DoubleSide }));
      // (AWNING-1812, the owner's photo 18.12 "a strange floating awning": its slope was the wrong way round, the canvas
      //  rising toward the square: its front edge 0.45 m over the two posts' tops (2.35 m) and its back 0.6 m under the
      //  roof's eave, nowhere touching either. Now it hangs from under the eave down onto the posts' tops: 2.85 m at the
      //  counter, 2.35 m over the posts. ?awning1812=old: as it was)
      if (AW1812) { cv.position.set(cx, g + 2.6, K.z1 + 0.8); cv.rotation.x = -Math.PI / 2 + 0.3; } else { cv.position.set(cx, g + 2.55, K.z1 + 0.8); cv.rotation.x = -Math.PI / 2 - 0.3; } 
      cv.scale.set(w, 1.7, 1); cv.castShadow = true; cv.name = 'café awning'; group.add(cv);
      if (C.awningFade) { cv.userData.keep = true; C.awningFade(cv); }
    } else for (let i = 0; i < 6; i++) B.add(aw, i % 2 ? M.cream : M.red, K.x0 + (i + 0.5) * w / 6, g + 2.55, K.z1 + 0.8, -Math.PI / 2 - 0.3, 0, 0, w / 6, 1.7, 1);
    for (const s of [-1, 1]) { const px = cx + s * (w / 2 - 0.2), pz = K.z1 + 1.55; B.add(cyl(0.06, 0.06, 2.35, 6), M.dark, px, g + 1.17, pz); solid({ type: 'cyl', x: px, z: pz, r: 0.1, top: g + 2.3, seeThrough: true, noStand: true }); }
    // one table with two stools on the terrace, west of the fountain
    if (KB2412) {   // (KESHBEACH-2412: the table was half under the awning's post: now clear of it, west of the stall, its seats keshbeach2412build.js's)
      const { x: tx, z: tz } = KB_TABLE, ty = H(tx, tz);
      B.add(cyl(0.42, 0.42, 0.05, 12), M.plank, tx, ty + 0.62, tz); B.add(cyl(0.05, 0.08, 0.6, 6), M.dark, tx, ty + 0.3, tz);
      solid({ type: 'cyl', x: tx, z: tz, r: 0.48, top: ty + 0.65, noStand: true });
    } else { const tx = K.x0 + 0.95, tz = K.z1 + 1.35;
      B.add(cyl(0.42, 0.42, 0.05, 12), M.plank, tx, g + 0.74, tz); B.add(cyl(0.05, 0.08, 0.72, 6), M.dark, tx, g + 0.36, tz);
      for (const s of [-1, 1]) B.add(cyl(0.17, 0.15, 0.42, 8), M.wood, tx, g + 0.21, tz + s * 0.72);
      solid({ type: 'cyl', x: tx, z: tz, r: 0.48, top: g + 0.77, noStand: true });
      if (DP1FIX) for (const s of [-1, 1]) solid({ type: 'cyl', x: tx, z: tz + s * 0.72, r: 0.17, top: g + 0.42, noStand: true, seeThrough: true }); }   // (DP1-BREAK: the stools had none)
    // the house behind its counter (DP1-BREAK: to the counter's front: it stopped 0.3 m short, and he stood in the counter)
    if (DP4) {
      // (DESERT-POLISH-4: the back wall, the side walls and the counter solid, each as drawn; the room behind the counter
      //  open, where the café's owner works (storylife.js pl_cafe). The counter stands to 2.2 m, as Brosk's stall does
      //  (desert.js STALL-1212): no jump lands behind it. An old save anywhere in the house still lands outside: its
      //  whole footprint stays in the square's list for dp1SaneSpot)
      const wall = (x, z, hw, hd, top, o = {}) => col({ type: 'box', x, z, hw, hd, top, camSkip: true, ...o });
      wall(cx, K.z0 + 0.15, w / 2, 0.15, g + h);
      for (const s of [-1, 1]) wall(cx + s * (w / 2 - 0.15), (K.z0 + K.z1 - 0.1) / 2, 0.15, (d - 0.1) / 2, g + h);
      wall(cx, K.z1 - 0.35, (w - 0.6) / 2, 0.3, g + 2.2, { noStand: true, seeThrough: true });
      solids.push({ x: cx, z: (K.z0 + K.z1 - 0.1) / 2, hw: w / 2, hd: (d - 0.1) / 2 });
    } else if (DP1FIX) solid({ type: 'box', x: cx, z: (K.z0 + K.z1 - 0.1) / 2, hw: w / 2, hd: (d - 0.1) / 2, top: g + h, camSkip: true });
    else solid({ type: 'box', x: cx, z: cz - 0.2, hw: w / 2, hd: d / 2 - 0.2, top: g + h });
    occBox('café', K.x0 - 0.1, K.x1 + 0.1, K.z0 - 0.1, K.z1 + 0.1, g - 0.2, g + h + 0.65);   // (to its board's top)
    occBox('café awning', K.x0, K.x1, K.z1 - 0.05, K.z1 + 1.65, g + 2.2, g + 2.9, (DP4 && near(K.x0, K.x1, K.z1 - 0.05, K.z1 + 1.65)) || DP4);   // (DESERT-POLISH-4: walked under, the canvas fading)
    spots.push([cx, g + h + 0.45, K.z1 + 0.02, 0, 1.5, 2]);   // (its board faces the square: south, +z)
    reads.push({ id: 'cafe', ...W(cx + 0.3, K.z1 + 0.7), r: 1.2 });
    R.dp1Cafe = { keeper: W(cx, K.z0 + 1.2), front: W(cx + 0.3, K.z1 + 0.9) };
  }
  if (BAZAAR24) buildBazaar({ R, B, W, M, Z: BAZAAR, g: BAZAAR.y ?? y0, group, solid, solids, occBox, near, fade: DBRK ? C.awningFade : null, spots, reads });
  // the bazaar: two stalls against the sand banked on the cool room, shaded, their goods on trestles: pump parts (since
  // the pump seized everyone wants spares), and pots
  else {
    const Z = BAZAAR, g = Z.y ?? y0, n = 2, sw = (Z.x1 - Z.x0) / n, d = Z.z1 - Z.z0;
    B.add(bbox(Z.x1 - Z.x0, 2.2, 0.25, 0.04, 2), M.plaster, (Z.x0 + Z.x1) / 2, g + 1.0, Z.z0 + 0.12);   // the back wall
    for (let i = 0; i <= n; i++) B.add(cyl(0.07, 0.07, 2.45, 6), M.dark, Z.x0 + i * sw, g + 1.22, Z.z1 - 0.1);
    const jar = cached('dp1-jar', () => lathe([[0.01, 0], [0.1, 0.02], [0.13, 0.14], [0.08, 0.28], [0.09, 0.32]], 8, 0));
    for (let i = 0; i < n; i++) {
      const sx = Z.x0 + (i + 0.5) * sw;
      if (near(0, 0, 0, 0)) {   // (DESERT-BREAK: each stall's canvas its own mesh, faded while it hides him: AWNING-1212)
        const cv = new THREE.Mesh(cached('dp1-stall-aw', () => new THREE.PlaneGeometry(1, 1)), [M.teal, M.cream][i].clone());
        cv.position.set(sx, g + 2.35, (Z.z0 + Z.z1) / 2 + 0.1); cv.rotation.x = -Math.PI / 2 + 0.22; cv.scale.set(sw - 0.05, d + 0.4, 1); cv.castShadow = true; cv.name = 'bazaar awning ' + i; group.add(cv);
        cv.userData.keep = true; C.awningFade(cv);
      } else B.add(cached('dp1-stall-aw', () => new THREE.PlaneGeometry(1, 1)), [M.teal, M.cream][i], sx, g + 2.35, (Z.z0 + Z.z1) / 2 + 0.1, -Math.PI / 2 + 0.22, 0, 0, sw - 0.05, d + 0.4, 1);
      B.add(bbox(sw - 0.4, 0.8, 0.8, 0.03, 1), M.wood, sx, g + 0.4, Z.z1 - 0.6);   // the trestle table
      if (i === 0 && DP4) {
        // (DESERT-POLISH-4: the gears and the shaft their own small group, R.dp1Gears: sold while the pump first runs)
        const G4 = new THREE.Group(); G4.name = 'dp1 gears'; group.add(G4);
        for (let k = 0; k < 3; k++) { const m = new THREE.Mesh(cached('dp1-gear', () => new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10)), M.iron); m.position.set(sx - 0.4 + k * 0.4, g + 0.84, Z.z1 - 0.55); m.castShadow = true; G4.add(m); }
        const sh = new THREE.Mesh(cyl(0.05, 0.05, 1.0, 6), M.brass); sh.position.set(sx, g + 0.86, Z.z1 - 0.85); sh.rotation.z = Math.PI / 2; G4.add(sh);
        R.dp1Gears = G4;
      } else if (i === 0) { for (let k = 0; k < 3; k++) B.add(cached('dp1-gear', () => new THREE.CylinderGeometry(0.2, 0.2, 0.06, 10)), M.iron, sx - 0.4 + k * 0.4, g + 0.84, Z.z1 - 0.55); B.add(cyl(0.05, 0.05, 1.0, 6), M.brass, sx, g + 0.86, Z.z1 - 0.85, 0, 0, Math.PI / 2); }
      else { for (let k = 0; k < 3; k++) B.add(jar, [M.clay, M.clay2][k % 2], sx - 0.4 + k * 0.4, g + 0.8, Z.z1 - 0.6); B.add(bbox(0.5, 0.12, 0.5, 0.02, 1), M.cloth, sx + 0.1, g + 0.86, Z.z1 - 1.0); }
      if (!DP4) solid({ type: 'box', x: sx, z: Z.z1 - 0.6, hw: (sw - 0.4) / 2, hd: 0.42, top: g + 0.85, noStand: true });
    }
    if (DP4) {
      // (DESERT-POLISH-4: the stalls are the trader's (storylife.js pl_trader works behind the trestles). Their 0.4 m gaps,
      //  between the tables, at the east end and between the café and the bazaar, let the planner walk him in behind them,
      //  where the trader pinned him. Closed as drawn: a crate in each gap, a plank screen at the east end, a sack stack
      //  behind the café's corner; one solid along the trestles from the café's wall to the east end, to 2 m (under the
      //  awnings: no jump lands behind it, as Brosk's stall), and the screen's and the back corner's own)
      const tz = Z.z1 - 0.6, crate = cached('dp4-stall-crate', () => bbox(0.38, 0.55, 0.5, 0.03, 1));
      B.add(crate, M.wood, Z.x0 + sw, g + 0.275, tz);                       // (between the two tables)
      // (DESERT-1812 D2: the bazaar stands alone on the plaza, away from the café: its west end closed as its east, a
      //  screen, not the gap to the café's wall)
      const lone = !!Z.alone, wx = lone ? Z.x0 + 0.03 : (CAFE.x1 + Z.x0) / 2;
      if (lone) B.add(bbox(0.06, 1.0, Z.z1 - 0.2 - (Z.z0 + 0.25), 0.01, 1), M.wood, Z.x0 + 0.03, g + 0.5, (Z.z1 - 0.2 + Z.z0 + 0.25) / 2);   // (the west end's screen)
      else B.add(crate, M.wood, (CAFE.x1 + Z.x0) / 2 + 0.05, g + 0.275, tz);     // (between the café and the bazaar)
      B.add(bbox(0.06, 1.0, Z.z1 - 0.2 - (Z.z0 + 0.25), 0.01, 1), M.wood, Z.x1 - 0.03, g + 0.5, (Z.z1 - 0.2 + Z.z0 + 0.25) / 2);   // (the east end's screen)
      B.add(bbox(0.36, 0.7, 0.3, 0.06, 1), M.cloth, lone ? Z.x0 + 0.3 : (CAFE.x1 + Z.x0) / 2, g + 0.35, Z.z0 + 0.15 + (lone ? 0.25 : 0));   // (sacks in the back corner)
      const x0 = lone ? Z.x0 - 0.03 : CAFE.x1 - 0.05, x1 = Z.x1 + 0.03;
      solid({ type: 'box', x: (x0 + x1) / 2, z: tz, hw: (x1 - x0) / 2, hd: 0.42, top: g + 2.0, noStand: true, seeThrough: true, camSkip: true });
      solid({ type: 'box', x: Z.x1 - 0.03, z: (tz + Z.z0 + 0.25) / 2, hw: 0.06, hd: (tz - (Z.z0 + 0.25)) / 2, top: g + 2.0, noStand: true, seeThrough: true, camSkip: true });
      if (lone) solid({ type: 'box', x: Z.x0 + 0.03, z: (tz + Z.z0 + 0.25) / 2, hw: 0.06, hd: (tz - (Z.z0 + 0.25)) / 2, top: g + 2.0, noStand: true, seeThrough: true, camSkip: true });
      else solid({ type: 'box', x: wx, z: Z.z0 + 0.12, hw: (Z.x0 - CAFE.x1) / 2 + 0.05, hd: 0.13, top: g + 2.1 });
      solids.push({ x: (x0 + x1) / 2, z: (Z.z0 + tz + 0.42) / 2, hw: (x1 - x0) / 2, hd: (tz + 0.42 - Z.z0) / 2 });   // (an old save behind the trestles loads in the square: dp1SaneSpot)
    }
    // (DESERTFIX-2012, ?desertfix2012=old: a floor. The back wall's 25 cm top, 2.1 m up, was a floor under the canvases,
    //  0.53 m under them (feet-on-surface class B, both awnings): a wall, never stood on, as the stalls' screens are)
    solid({ type: 'box', x: (Z.x0 + Z.x1) / 2, z: Z.z0 + 0.12, hw: (Z.x1 - Z.x0) / 2, hd: 0.13, top: g + 2.1, ...(DF2012 ? { block: true } : {}) });
    occBox('bazaar wall', Z.x0, Z.x1, Z.z0, Z.z0 + 0.25, g - 0.2, g + 2.1);
    occBox('bazaar awnings', Z.x0 - 0.05, Z.x1 + 0.05, Z.z0, Z.z1 + 0.45, g + 2.0, g + 2.7, near(Z.x0 - 0.05, Z.x1 + 0.05, Z.z1 - 0.6, Z.z1 + 0.45));
    for (let i = 0; i <= n; i++) solid({ type: 'cyl', x: Z.x0 + i * sw, z: Z.z1 - 0.1, r: 0.09, top: g + 2.4, seeThrough: true, noStand: true });
    spots.push([(Z.x0 + Z.x1) / 2, g + 1.75, Z.z0 + 0.26, 0, 1.4, 3]);
    reads.push({ id: 'bazaar', ...W(Z.x0 + sw * 0.5, Z.z1 + 0.6), r: 1.2, look: { ...W(Z.x0 + sw * 0.75, Z.z1 - 0.7), y: g } });   // (READVIEW-2312: what the line is about, its goods)
    R.dp1Bazaar = { trader: W(Z.x0 + sw * 1.5, Z.z0 + 0.9) };
  }
  // the old arch over the street where the harbour ends and Kesh begins: KESH on its west face (read on the way up
  // from the pier), PORT LUDO on its east face (on the way down to it)
  if (KB2412) {
    // (KESHBEACH-2412: no arch: the original's lane ends on the sand in the open. The two names on a small board on a
    //  post beside the lane's end: KESH to the beach, PORT LUDO to the town)
    const { x, z } = KB_SIGN, g = H(x, z);
    B.add(cyl(0.06, 0.07, 1.7, 6), M.dark, x, g + 0.6, z);
    B.add(bbox(0.08, 0.36, 1.24, 0.01, 1), M.wood, x, g + 1.62, z);
    solid({ type: 'cyl', x, z, r: 0.12, top: g + 1.8, seeThrough: true, noStand: true });
    spots.push([x - 0.046, g + 1.62, z, -Math.PI / 2, 1.16, 1], [x + 0.046, g + 1.62, z, Math.PI / 2, 1.16, 0]);
  } else {
    const A = ARCH, g = Math.min(H(A.x, A.z0), H(A.x, A.z1)), top = 4.0;
    for (const z of [A.z0, A.z1]) { const gz = H(A.x, z); B.add(bbox(0.7, top + g - gz + 0.4, 0.7, 0.06, 1.5), M.stone, A.x, (g + top + gz - 0.4) / 2, z); solid({ type: 'box', x: A.x, z, hw: 0.35, hd: 0.35, top: g + top }); }
    B.add(bbox(0.8, 0.55, A.z1 - A.z0 + 0.7, 0.06, 1.5), M.stone, A.x, g + top + 0.27, (A.z0 + A.z1) / 2);
    occBox('arch', A.x - 0.4, A.x + 0.4, A.z0 - 0.35, A.z1 + 0.35, g + top, g + top + 0.55 + 0.4);   // (to its boards' tops)
    spots.push([A.x - 0.41, g + top + 0.27, (A.z0 + A.z1) / 2, -Math.PI / 2, 1.6, 1], [A.x + 0.41, g + top + 0.27, (A.z0 + A.z1) / 2, Math.PI / 2, 2.0, 0]);
  }

  // ================================================================ the old cemetery and the School's side path
  // CRATER-1912: the original's cemetery, an open sandy floor with four pale stones (three tall slabs, one low), no wall;
  // the grave read before the first (the same line: the pupils keep the stones); the flight's four stone kerbs across the
  // cobbles below the south gate (level ground, as the original's: its step lines). The stones are the cemetery's own
  // round-topped headstone (dp1-grave) at the original's sizes
  if (C19) {
    // (the tall three round-topped at their own size, not the small headstone scaled: a scaled batch piece keeps its
    //  normals unscaled and reads dark; the low one a plain slab)
    const tallG = (w, h, t) => cached(`c19-stone-${w}-${h}-${t}`, () => { const r = w / 2, s = new THREE.Shape(); s.moveTo(-r, 0); s.lineTo(-r, h - r * 0.5); s.quadraticCurveTo(-r, h, 0, h); s.quadraticCurveTo(r, h, r, h - r * 0.5); s.lineTo(r, 0); s.closePath();
      return new THREE.ExtrudeGeometry(s, { depth: t, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 1, curveSegments: 6 }).translate(0, 0, -t / 2); });
    const calm = tm('concrete', { color: '#f4f0ea' });   // (calm pale stone, no block courses: the original's stones are plain pale slabs)
    for (const [x, z, ry, w, h, t] of CRATER_STONES) {
      const c = Math.cos(ry), s = Math.sin(ry); let g = Infinity;
      for (const u of [-0.5, 0, 0.5]) for (const v of [-0.5, 0.5]) g = Math.min(g, H(x + c * u * w + s * v * t, z - s * u * w + c * v * t));
      if (h > 1) B.add(tallG(w, h + 0.1, t), calm, x, g - 0.1, z, 0, ry, 0);
      else B.add(bbox(w, h + 0.1, t, 0.04, 1), calm, x, g - 0.1 + (h + 0.1) / 2, z, 0, ry, 0);   // (bbox: centred)
      const ac = Math.abs(c), as = Math.abs(s);   // (the stones stand square to the grid: their box unturned)
      solid({ type: 'box', x, z, hw: ac * w / 2 + as * t / 2 + 0.04, hd: as * w / 2 + ac * t / 2 + 0.04, top: g + h, noStand: h > 1, seeThrough: true, block: true });
    }
    reads.push({ id: 'graves', ...W(CRATER_GRAVES_READ.x, CRATER_GRAVES_READ.z), r: CRATER_GRAVES_READ.r });
    const F = CRATER_FLIGHT;
    if (!DW2112.kerbs) for (const kz of F.kerbs) { const x = (F.x0 + F.x1) / 2, L = F.x1 - F.x0 - 0.2, g = Math.min(H(F.x0 + 0.3, kz), H(x, kz), H(F.x1 - 0.3, kz));
      B.add(bbox(L, 0.16, 0.32, 0.03, 1), calm, x, g + 0.01, kz);
      col({ type: 'box', x, z: kz, hw: L / 2, hd: 0.16, top: g + 0.09, bottom: g - 0.1, tread: true }); }
    // (DESERTWALK-2112 kerbs: each line only where the ground under it is level, out from the flight's middle in 10 cm
    //  steps while both its edges stay within 1.5 cm of the middle's height, 5 cm short of where it rises; 2 cm proud, a
    //  line in the paving he walks over, not a step)
    if (DW2112.kerbs) for (const kz of F.kerbs) {
      const xm = (F.x0 + F.x1) / 2, g = H(xm, kz), lv = (x) => Math.abs(H(x, kz - 0.16) - g) <= 0.015 && Math.abs(H(x, kz + 0.16) - g) <= 0.015;
      let xa = xm, xb = xm;
      while (xa - 0.1 > F.x0 && lv(xa - 0.1)) xa -= 0.1;
      while (xb + 0.1 < F.x1 && lv(xb + 0.1)) xb += 0.1;
      xa += 0.05; xb -= 0.05;
      if (xb - xa < 0.6) continue;
      const x = (xa + xb) / 2, L = xb - xa;
      B.add(bbox(L, 0.16, 0.32, 0.03, 1), calm, x, g - 0.06, kz);
      col({ type: 'box', x, z: kz, hw: L / 2, hd: 0.16, top: g + 0.02, bottom: g - 0.1, tread: true });
    }
  }
  if (!C19) {
    const K = CEMETERY, g = K.y, wallH = 0.8;
    const wallRun = (x0, z0, x1, z1) => { const L = Math.hypot(x1 - x0, z1 - z0), cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
      if (L < 0.1) return; B.add(bbox(alongX ? L : 0.4, wallH, alongX ? 0.4 : L, 0.08, 1.2), M.grey, cx, g + wallH / 2 - 0.05, cz); solid({ type: 'box', x: cx, z: cz, hw: alongX ? L / 2 : 0.2, hd: alongX ? 0.2 : L / 2, top: g + wallH, noStand: true, seeThrough: true, block: DP1FIX }); };   // (DP1-BREAK: block: from outside, on ground 0.3–0.45 m higher, the 0.8 m wall was under a step up and walked through)
    const gz = STEPS.z, ez = -15.2;   // the west gate (the steps' foot) and the east gate (the path on)
    wallRun(K.x0, K.z0, K.x1, K.z0); wallRun(K.x0, K.z1, K.x1, K.z1);
    wallRun(K.x0, K.z0, K.x0, gz - 1.0); wallRun(K.x0, gz + 1.0, K.x0, K.z1);
    wallRun(K.x1, K.z0, K.x1, ez - 1.0); wallRun(K.x1, ez + 1.0, K.x1, K.z1);
    for (const [x, z] of [[K.x0, gz - 1.0], [K.x0, gz + 1.0], [K.x1, ez - 1.0], [K.x1, ez + 1.0]]) {   // gate posts
      B.add(bbox(0.55, 1.25, 0.55, 0.06, 1), M.stone, x, g + 0.55, z);
      if (DP1FIX) solid({ type: 'box', x, z, hw: 0.275, hd: 0.275, top: g + 1.17, noStand: true, seeThrough: true, block: true });   // (DP1-BREAK: they had none)
    }
    // the graves: three rows of three, rounded stones, two leaning, a slab before each
    const stoneG = cached('dp1-grave', () => { const s = new THREE.Shape(); s.moveTo(-0.3, 0); s.lineTo(-0.3, 0.55); s.absarc(0, 0.55, 0.3, Math.PI, 0, true); s.lineTo(0.3, 0); s.closePath(); return new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: 8 }).translate(0, 0, -0.07); });
    let k = 0;
    for (const z of [-19.0, -17.4]) for (const x of [-7.9, -6.3, -4.7]) {
      const lean = k === 2 ? 0.16 : k === 4 ? -0.12 : 0;
      B.add(stoneG, M.grey, x, g - 0.05, z, lean, 0, 0);
      B.add(bbox(0.7, 0.12, 1.1, 0.03, 1), k % 2 ? M.moss : M.stone, x, g + 0.03, z + 0.75);
      if (DESFEET1712) col({ type: 'box', x, z: z + 0.75, hw: 0.35, hd: 0.55, top: g + 0.09, bottom: g - 0.1, tread: true });   // (DESFEET-1712: the slab's top, 9 cm over the floor)
      solid({ type: 'box', x, z, hw: 0.32, hd: 0.12, top: g + 0.85, noStand: true, seeThrough: true });
      k++;
    }
    for (const x of [-7.9, -4.7]) { B.add(stoneG, M.grey, x, g - 0.05, -13.6, 0, Math.PI, 0); B.add(bbox(0.7, 0.12, 1.1, 0.03, 1), M.stone, x, g + 0.03, -14.35); if (DESFEET1712) col({ type: 'box', x, z: -14.35, hw: 0.35, hd: 0.55, top: g + 0.09, bottom: g - 0.1, tread: true }); solid({ type: 'box', x, z: -13.6, hw: 0.32, hd: 0.12, top: g + 0.85, noStand: true, seeThrough: true }); }
    // the two red-leaved trees by the west gate
    // (DESERT-1812 D4: cut: the crater's red trees are the kit's dead trees on the original's four spots, desertd4.js)
    for (const [tx, tz, s] of D4 ? [] : [[-10.6, gz - 2.2, 1.0], [-10.4, gz + 2.3, 0.85]]) {
      const ty = (DP1FIX ? Math.min(...[[0, 0], [0.22, 0], [-0.22, 0], [0, 0.22], [0, -0.22]].map(([dx, dz]) => H(tx + dx, tz + dz))) : H(tx, tz)) - 0.1;   // (DP1-BREAK: the trunk's lowest side on the slope, not its centre)
      B.add(cyl(0.12 * s, 0.2 * s, 2.6 * s, 7), M.bark, tx, ty + 1.3 * s, tz, 0.05, 0, -0.06);
      for (const [lx, ly, lz, r] of [[0, 3.0, 0, 1.0], [0.6, 2.7, 0.3, 0.75], [-0.5, 2.8, -0.3, 0.8], [0.1, 3.5, -0.2, 0.65]]) B.add(cached('dp1-crown', () => new THREE.IcosahedronGeometry(1, 0)), M.leaf, tx + lx * s, ty + ly * s, tz + lz * s, lx, ly, 0, r * s);
      solid({ type: 'cyl', x: tx, z: tz, r: 0.25 * s, top: ty + 2.4 * s, seeThrough: true, noStand: true });
    }
    // the pupils' hats drying on the south wall, on pegs
    for (let i = 0; i < 4; i++) { const hx = K.x0 + 1.3 + i * 1.5; B.add(cached('dp1-hat', () => new THREE.ConeGeometry(0.2, 0.55, 8)), i % 2 ? M.hat2 : M.hat, hx, g + wallH + 0.25, K.z1 + 0.05, 0.25, 0, i % 2 ? 0.2 : -0.15); }
    spots.push([K.x0 - 0.04, g + 1.0, gz + 1.3, -Math.PI / 2, 0.9, 4]);   // (by the west gate, facing the steps)
    reads.push({ id: 'graves', ...W(-6.3, -16.2), r: 1.4 });
  }
  // the worn steps down from the track's plateau to the west gate, between low cheek walls
  // (CRATER-1912: none: the original's crater has its ledge path along the west wall, crater1912.js)
  if (!C19) {
    const S = STEPS, run = S.x1 - S.x0, dep = run / S.n, low = CEMETERY.y;
    // (STAIR-1812b, the owner 18.12: "no textures of this kind in the whole game": a brick per step in the small dressed
    //  stone, its courses never in line, between cheeks stepped every three treads (a saw-tooth top); now one built stair,
    //  in the cemetery's sandstone, its cheeks one wall each side under a straight coping 0.55 m and a riser over the
    //  nosing line: the old blocks' tops on average (they stood 0.36-1.49 m over it, level over three treads each; a
    //  coping over the highest stood 1.5 m over the treads, a wall to his chest). The colliders as they were: their tops
    //  step every three treads, within 0.57 m of the coping either way. ?stair1812=old: the bricks)
    const S1812 = STAIR1812 ? [] : null;
    for (let i = 0; i < S.n; i++) {
      const topY = S.top + (low - S.top) * (i + 1) / (S.n + 1), x = S.x0 + (i + 0.5) * dep, bot = Math.min(topY - 0.3, H(x, S.z) - 0.4);
      if (S1812) S1812.push({ k: i, va: i * dep, vb: (i + 1) * dep, top: topY, bot: Math.min(topY - 0.3, H(x, S.z - S.w / 2 - 0.4) - 0.4, H(x, S.z + S.w / 2 + 0.4) - 0.4, bot), ul: -S.w / 2, ur: S.w / 2 });
      else B.add(bbox(dep + 0.04, topY - bot, S.w, 0.03, 1), M.stone, x, (topY + bot) / 2, S.z);
      col({ type: 'box', x, z: S.z, hw: dep / 2 + 0.12, hd: S.w / 2, top: topY, stair: true });
    }
    if (S1812) { const at = (v, u) => [S.x0 + v, S.z + u];
      stair1812(B, { at, ground: (v, u) => H(...at(v, u)), dir: [1, 0], pieces: S1812, cheek: true, landing: false, cw: 0.38, cup: 0.55 + (S.top - low) / (S.n + 1), seed: 1812, world: (x, z) => { const w = W(x, z); return [w.x, w.z]; }, island: 'desert-cemetery', stone: '#cfc2aa', shade: 0.7 }); }
    for (const s of [-1, 1]) for (let i = 0; i < S.n; i += 3) {
      const x0 = S.x0 + i * dep, x1 = Math.min(S.x1, x0 + 3 * dep), topY = S.top + (low - S.top) * (i + 0.5) / (S.n + 1) + 0.55, z = S.z + s * (S.w / 2 + 0.2), bot = Math.min(low, H((x0 + x1) / 2, z)) - 0.4;
      if (!S1812) B.add(bbox(x1 - x0, topY - bot, 0.36, 0.05, 1), M.grey, (x0 + x1) / 2, (topY + bot) / 2, z);
      // (DP1-BREAK: block: 0.36 m over the landing and the plateau beside the top flight, under a step up, it was walked
      //  through and he dropped onto the steps through a wall)
      col({ type: 'box', x: (x0 + x1) / 2, z, hw: (x1 - x0) / 2, hd: 0.18, top: topY, noStand: true, seeThrough: true, block: DP1FIX });
    }
    // the School's board at the top of the steps, by the track
    if (!D4) C.signAt('SCHOOL OF MAGIC', -14.6, S.z - 2.8, Math.PI / 2, '#6a4a2a');   // (2.4 m and more off the yacht's lines; DESERT-1812 D4: cut, the one board is at the mask)
  }
  // the flagged path on from the east gate along the rocks to the School's face: stones set in the sand (paving)
  // (CRATER-1912: none: the original's cobbled lane from the inner gate to the mask, crater1912.js)
  if (!C19) {
    for (let i = 0; i < PATH.length - 1; i++) {
      const [ax, az] = PATH[i], [bx, bz] = PATH[i + 1], L = Math.hypot(bx - ax, bz - az), n = Math.floor(L / 0.9);
      for (let k = 0; k < n; k++) { const t = (k + 0.5) / n, x = ax + (bx - ax) * t, z = az + (bz - az) * t; B.add(bbox(0.7, 0.08, 0.55, 0.03, 1), M.stone, x + ((k * 7) % 3 - 1) * 0.12, H(x, z) + 0.01, z, 0, Math.atan2(bx - ax, bz - az) + ((k * 5) % 3 - 1) * 0.15, 0);
        if (DESFEET1712) col({ type: 'box', x: x + ((k * 7) % 3 - 1) * 0.12, z, hw: 0.35, hd: 0.275, rot: Math.atan2(bx - ax, bz - az) + ((k * 5) % 3 - 1) * 0.15, top: H(x, z) + 0.05, bottom: H(x, z) - 0.1, tread: true }); }   // (DESFEET-1712: each flag's top, 5 cm over the bed)
    }
  }
  // the great hall in the pool is the pupils' dormitory (the owner, 12.12: the one face is the School's; the hall reads as
  // the dorms, not a second school): its painted name on the front wall, west of the shut door (desertold.js HALL)
  // (DESERT-1812 D4: on the hall's door face at its new site, as before beside the door; the sill the hall's own)
  if (D4) { const [bx, bz] = hallAt(-3.1, -HALL.d / 2 - 0.03), dg = R.dormSill ?? H(...hallAt(0, -HALL.d / 2 - 1.2)) + 0.05; spots.push([bx, dg + 2.3, bz, Math.PI + HALL.ry, 2.4, 6]); }
  else { const hx = -67.8, fz = -61.7 - 7.02 / 2, sill = H(hx, fz - 1.2) + 0.05; spots.push([hx - 3.1, sill + 2.3, fz - 0.03, Math.PI, 2.4, 6]); }
  boards(group, spots);
  // (DESERT-1812 D2: the square's open spot and its middle from the fountain, as they were from it: (−77.0, 3.6) and
  //  (−78.6, 1.0) beside the old one)
  const opens = [{ x: FOUNTAIN.x + 1.6, z: FOUNTAIN.z + 4.9 }, { x: -6.3, z: -16.2 }, D4 ? { x: -2.66, z: -12.6 } : { x: -2.0, z: -11.0 }, { x: STEPS.x0 - 1.0, z: STEPS.z }];   // (DESERT-1812 D4: before the inner gate's way, not on its pillar)
  R.dp1 = { solids, opens, square: W(FOUNTAIN.x, FOUNTAIN.z + 2.3), fountain: W(FOUNTAIN.x, FOUNTAIN.z), cafe: W((CAFE.x0 + CAFE.x1) / 2 + 0.3, CAFE.z1 + 0.9), bazaar: W((BAZAAR.x0 + BAZAAR.x1) / 2, BAZAAR.z1 + 1.0), arch: W(ARCH.x, (ARCH.z0 + ARCH.z1) / 2), cemetery: W(-6.3, -16.2), ...(C19 ? {
    // (CRATER-1912: the way in as the original's: from the dunes up the cobbled flight, through the south gate, over the
    //  cemetery's floor, through the inner gate's rock gap and down the lane to the mask's door)
    route: [[1.9, -37.5], [1.9, -32.0], [1.7, -27.6], [-1.0, -22.5], [-2.66, -13.4], [-2.66, -9.6], [1.0, -7.0], [3.6, -3.4]].map(([x, z]) => W(x, z)) }
    : { stepsTop: W(STEPS.x0 - 1.0, STEPS.z), stepsFoot: W(STEPS.x1 + 0.6, STEPS.z), westGate: W(CEMETERY.x0 + 0.8, STEPS.z), eastGate: W(CEMETERY.x1 + 0.9, -15.2), pathEnd: W(...PATH[PATH.length - 1]) }) };
}
