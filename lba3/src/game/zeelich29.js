// #29 (OPEN-TASKS.he.md, the user: "Zeelich looks simpler than the Citadel"): the candidate `?zeelich29=new`, picked by
// the user 27.11 and ON by default since. `?zeelich29=old` turns it off: then nothing here runs (zeelich.js calls
// buildZeelich29 only under Z29.on, and z29Clear answers false) and the island is exactly as before.
//
// Measured against the Citadel from the play camera (docs/lba-maturity/ZEELICH-29.md): Zeelich's street is one row of
// five low houses (3.6–4.3 m walls) with long empty stretches east of the plaza and by the gate, its furniture only
// lamps, benches and planters in a regular line, its paving one flat colour edge to edge, nothing in the air over the
// street, and no building taller than the council house's cap in view. What this adds, in Zeelich's own Esmer language
// (props-esmer.js, LBA2's look: setLook), all original pieces from the shared kit:
//   - six Esmer buildings on the empty lots, so the street reads as a town and its skyline steps: a two-storey house
//     with a balcony east of the north mill lane, another behind the plaza, a domed tower at the east end (the landmark
//     down the street from the plaza), a low hall by the depot's east corner, and a small domed house between the south
//     mill's lane and the depot. (A slim stair tower beside Mr Pelleck's house was planned for the view from the gate:
//     his house's minaret already stands there.) They have no doors at all (door: false: no door that leads nowhere; a gap listed for the user); each
//     registered with worldfit; solid colliders; the camera's own tall-solid shapes (regions.js occAuto);
//   - pennant festoons along the street's edges, lamp post to lamp post;
//   - forecourts: each house's front paved from the street to its wall in square flags of their own (zeelich.js fore29Tex);
//   - the street's flags, kerbs and the island's granite with more contrast and the painted relief (zeelich.js *29Tex);
//   - on the ground: glazed-tile bands across the street at each lamp pair (the paving's rhythm), flower beds before
//     the depot's fence and the new houses;
//   - street life: a bin at each bench, goods by the new houses and the stall (crates, jars, barrels), banner poles at
//     the gate, a cage lantern at each new house's street corner.
// Every piece is fitted where nothing stands (fit below): clear of every collider built before it, the street's
// walking lane, every door, the story's and the residents' stops (walkrounds.js, storylife.js, zeelich.js npcSpots), the
// street's life places (zeelife.js zlClear), the Cistern Rise (zlift.js liftClear), the depot's yard (its fence and the
// beats inside it: DEPOT below); a piece that does not fit is left out (R.z29.skipped lists it). Colliders for everything he can
// walk into (low pieces see-through for the camera, the buildings solid). Static parts go into the island's Batch (one
// mesh per material, as the rest of the street); the props' materials are the shared kit's (kit.js/props-esmer.js).
import * as THREE from 'three';
import { Place, esmerBuilding, setLook, capM, bin, barrel, jars, flowerBed, bannerPole, cageLamp, hangingLine, stall, flagPole, laundry, EM, cm, tileTex } from './props-esmer.js';
import { Gulls } from './gulls.js';
import { roomOcc } from './roomocc.js';
import { bbox, cyl, compose, cached, ctex, slabGeo, Batch as KitBatch } from './kit.js';
import { zlClear } from './zeelife.js';
import { liftClear } from './zlift.js';
import { LF } from './skyferry.js';   // (KIOSK-613: the sky-ferry's hut at the gate, kept clear of the board by it)
const KIOSK613 = typeof location === 'undefined' || !/[?&]kiosk613=old\b/.test(location.search);
import { POLE512_OLD } from './signface512.js';   // (POLE-512: the awnings' struts end under the cloth)
import { cut203 } from './clutter203.js';   // (CLUTTER-203's second pass, the user 30.11: the plaza's two bench bins)
import { geo613, piece613, mat613 } from './props613.js';   // (PROPS-613: ORDER-135's blade sign; ?props135=old: the square board)
import { DOORS613, quiet613 } from './doors613.js';   // (DEADENDS67: the five buildings' shut doors answer E)

const Q = typeof location !== 'undefined' ? location.search : '';
export const Z29 = { on: !/[?&]zeelich29=old\b/.test(Q) };   // (the user's pick 27.11: on by default; `?zeelich29=old` the street before)
// DEADENDS67 (docs/lba-maturity/DEADENDS-613.md C6, the user's pick 8.12 "Locked door with sign"): each of the five
// buildings' paved forecourt led up to a blank wall. Now the forecourt's wall (the building's back: the fronts face away
// from the street) has a shut door in its middle where its one ground window was (props-esmer.js doorSide 'back'), a
// stone step before it, a small painted plate beside it at eye height (its word below), the window's striped awning over
// the door where it fits under the frieze, and an E prompt with one line from Twinsen (doors613.js quiet613, the line's
// key in text/zeelife.js). The tower's jars stand 0.85 m further east, off the door's step. Data and drawing only: no
// flag, no room. Under ?doors613=old (no marks anywhere) the doors are not drawn either. ?zdoors613=old: as before
export const ZDOORS = typeof location === 'undefined' || (!/[?&]zdoors613=old\b/.test(location.search) && DOORS613);
// what each door says: the plate's word, Twinsen's line (fits what the street already says: the north house's loaf
// sign, the tower's fish, the hall's cup; the small domed house is Tuppa's, ZEELICH-29.md §8)
const DOOR67 = {
  'z29-north': { word: 'NEXT DOOR', key: 'zd67_north' },   // (Brask: shuttle people ask for the bakery, he points at the loaf)
  'z29-tower': { word: 'STORES', key: 'zd67_tower' },
  'z29-hall': { word: 'CLOSED TODAY', key: 'zd67_hall' },   // (Brask: "a cup for the hall. Tea, mostly")
  'z29-mid': { word: 'NO CALLERS', key: 'zd67_mid' },
  'z29-south': { word: 'TUPPA', key: 'zd67_south' },
};
const WORDS67 = Object.values(DOOR67).map((d) => d.word);
// the plates' words: one small atlas, a row each, cream letters on teal (the street's trim) in a gold rim
const plate67Tex = () => ctex('z29plates67', 256, 64 * WORDS67.length, (x, W, H) => {
  const rh = H / WORDS67.length;
  WORDS67.forEach((w, i) => {
    const y = i * rh;
    x.fillStyle = '#2f7a84'; x.fillRect(0, y, W, rh);
    x.strokeStyle = '#e8b84a'; x.lineWidth = 5; x.strokeRect(5, y + 5, W - 10, rh - 10);
    let size = 34; x.font = `bold ${size}px sans-serif`;
    while (x.measureText(w).width > W - 34 && size > 14) { size--; x.font = `bold ${size}px sans-serif`; }
    x.fillStyle = '#f4eee0'; x.textAlign = 'center'; x.textBaseline = 'middle'; x.fillText(w, W / 2, y + rh / 2 + 1);
  });
}, false);
const plate67Geo = (i, w, h) => cached('z29plate67_' + i + '_' + w, () => {
  const g = new THREE.PlaneGeometry(w, h), uv = g.attributes.uv, v0 = 1 - (i + 1) / WORDS67.length, v1 = 1 - i / WORDS67.length;
  for (let k = 0; k < uv.count; k++) uv.setY(k, uv.getY(k) > 0.5 ? v1 - 0.004 : v0 + 0.004);
  return g;
});

// ---- the new buildings (island-local; ry: the way the front faces, +z of its frame; the fronts face away from the street)
const BUILDINGS = [
  // east of the north mill lane, before the watch house's stair: two storeys, a balcony, a hipped roof
  { id: 'z29-north', x: 3.2, z: -11.4, ry: Math.PI, w: 4.6, d: 4.4, h: 6.4, wall: '#e8dcd0', dome: ['#78a8ae', '#b4d8d8'], trim: '#2f7a84', seed: 291, domed: false, balconyP: 1 },
  // the east end, north side: a domed tower, the landmark down the street
  { id: 'z29-tower', x: 28.6, z: -10.8, ry: Math.PI, w: 5.0, d: 5.0, h: 9.4, wallH: 5.4, wall: '#dcd0c8', dome: ['#5f98a4', '#a6d4d8'], trim: '#3a6a80', seed: 292 },
  // the east end, south side, past the depot's fence: a low hall under a hipped roof
  { id: 'z29-hall', x: 29.8, z: 11.4, ry: 0, w: 5.4, d: 4.4, h: 4.9, wall: '#e6dacc', dome: ['#b0824a', '#e6c47e'], trim: '#a87838', seed: 293, domed: false },
  // behind the plaza, between the council house and the octagonal hall: a two-storey house under a hipped roof
  { id: 'z29-mid', x: -17.5, z: -13.0, ry: Math.PI, w: 4.2, d: 4.0, h: 6.2, wall: '#e6d8cc', dome: ['#6c9ea8', '#a8d0d4'], trim: '#3a6a80', seed: 296, domed: false },
  // south side, between the south mill's lane and the depot's fence (the bare ground the east street opens on): a small
  // domed house
  { id: 'z29-south', x: 0.9, z: 11.8, ry: 0, w: 4.4, d: 4.0, h: 6.0, wallH: 3.7, wall: '#e4d6cc', dome: ['#82b0b4', '#c0e0de'], trim: '#2f7a84', seed: 295 },
];
// places kept clear: the residents' and the story's stops (walkrounds.js zeelichRoster, storylife.js ZEELICH_PEOPLE,
// zeelich.js npcSpots), island-local
const STOPS = [[-38.5, 7.2], [-26.6, 7.2], [-21.2, 1.4], [-31, 2.2], [-44.5, -1.6], [-4.0, -3.0], [3, -4.6], [-20.6, -3.4], [-24, 3.6], [-6, 3.4], [-12.5, 1.6],
  [-34.0, -16.3], [-20.4, -16.4], [-29.4, -6.6], [-23.0, -6.3], [-26.8, 2.6], [-5.5, 22.5], [0.5, 25.5], [-54.0, 0.5], [-28.4, -2.4], [-26.6, 2.9],
  [-34.5, -3.2], [-24, 7.0], [-15.5, -2.6], [-29.0, 5.6], [-12.0, 3.0], [-60.5, 0.9], [35.2, 3.6], [46.5, -4.5],
  // (the third pass: Gleb the Chronicler's place from chapter 6, npcs179world.js GLEB_SPOTS; the east street's people,
  //  story/zeelife.js streetFolk: only the stops away from the pieces placed here — the others stand beside a house, the
  //  stall, the washing line or a sign on purpose, off its collider; kept here they would push those pieces out)
  [-16.5, -4.4], [18.0, -4.2], [13.6, 5.4]];
// the blade signs' emblems (#29 second pass): a 3 × 2 atlas, 256 × 172 — a loaf, a jar, a cog, a flower, a cup, a fish,
// cream on teal, plum or gold boards with a gold rim (painted here: no words, no original art)
const sign29Tex = () => ctex('z29signs', 256, 172, (x, W, H) => {
  const cw = W / 3, ch = H / 2, boards = ['#2f7a84', '#5a2e52', '#a87838', '#2f6a80', '#5a2e52', '#2f7a84'];
  for (let e = 0; e < 6; e++) {
    const x0 = (e % 3) * cw, y0 = Math.floor(e / 3) * ch, cx = x0 + cw / 2, cy = y0 + ch / 2;
    x.fillStyle = boards[e]; x.fillRect(x0, y0, cw, ch);
    x.strokeStyle = '#e8b84a'; x.lineWidth = 5; x.strokeRect(x0 + 5, y0 + 5, cw - 10, ch - 10);
    x.fillStyle = '#f4e6c8'; x.strokeStyle = '#f4e6c8'; x.lineWidth = 4;
    x.beginPath();
    if (e === 0) { x.ellipse(cx, cy + 4, 26, 16, 0, 0, 7); x.fill(); x.strokeStyle = boards[e]; for (const d of [-10, 0, 10]) { x.beginPath(); x.moveTo(cx + d - 4, cy - 6); x.lineTo(cx + d + 4, cy + 10); x.stroke(); } }
    else if (e === 1) { x.moveTo(cx - 14, cy - 22); x.lineTo(cx + 14, cy - 22); x.lineTo(cx + 10, cy - 14); x.quadraticCurveTo(cx + 26, cy, cx + 14, cy + 22); x.lineTo(cx - 14, cy + 22); x.quadraticCurveTo(cx - 26, cy, cx - 10, cy - 14); x.closePath(); x.fill(); }
    else if (e === 2) { for (let k = 0; k < 8; k++) { const a = k * Math.PI / 4; x.fillRect(cx + Math.cos(a) * 20 - 5, cy + Math.sin(a) * 20 - 5, 10, 10); } x.arc(cx, cy, 18, 0, 7); x.fill(); x.fillStyle = boards[e]; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); }
    else if (e === 3) { for (let k = 0; k < 5; k++) { const a = k * 1.2566; x.beginPath(); x.ellipse(cx + Math.cos(a) * 12, cy + Math.sin(a) * 12, 10, 6, a, 0, 7); x.fill(); } x.fillStyle = '#e8b84a'; x.beginPath(); x.arc(cx, cy, 7, 0, 7); x.fill(); }
    else if (e === 4) { x.moveTo(cx - 20, cy - 12); x.lineTo(cx + 14, cy - 12); x.lineTo(cx + 10, cy + 18); x.lineTo(cx - 16, cy + 18); x.closePath(); x.fill(); x.beginPath(); x.arc(cx + 18, cy, 8, -1.4, 1.4); x.stroke(); }
    else { x.ellipse(cx - 4, cy, 22, 11, 0, 0, 7); x.fill(); x.beginPath(); x.moveTo(cx + 14, cy); x.lineTo(cx + 28, cy - 12); x.lineTo(cx + 28, cy + 12); x.closePath(); x.fill(); x.fillStyle = boards[e]; x.beginPath(); x.arc(cx - 16, cy - 3, 3, 0, 7); x.fill(); }
  }
}, false);
// a notice board's face (its front in the texture's top half, its plain back in the bottom half): pinned papers, lines
// for writing, no words
const notice29Tex = () => ctex('z29notice', 128, 128, (x, W, H) => {
  for (const [y0, papers] of [[0, true], [H / 2, false]]) {
    x.fillStyle = '#6a4a32'; x.fillRect(0, y0, W, H / 2); x.fillStyle = '#8a6444'; x.fillRect(4, y0 + 4, W - 8, H / 2 - 8);
    if (!papers) continue;
    const P = [[8, 8, 34, 40, '#f4eee0'], [46, 6, 30, 26, '#f0e0b8'], [82, 10, 36, 32, '#e8f0ee'], [44, 36, 38, 22, '#f4e6d8'], [12, 50, 26, 10, '#f0c8c0']];
    for (const [px, py, w, h, c] of P) { x.fillStyle = c; x.fillRect(px, y0 + py, w, h); x.fillStyle = 'rgba(80,70,90,0.45)'; for (let l = py + 6; l < py + h - 3; l += 5) x.fillRect(px + 4, y0 + l, w - 8 - ((l * 7) % 9), 1.5); x.fillStyle = '#c84a3a'; x.beginPath(); x.arc(px + w / 2, y0 + py + 2.5, 2, 0, 7); x.fill(); }
  }
}, false);
const DEPOT = [3.5, 8.5, 24.5, 25.7];   // (zeelich.js DEPOT, its fence and yard, +0.5 m)
const FOOT = [];   // the buildings' footprints (+ their goods' strip): z29Clear
export function z29Clear(x, z, pad = 0) {
  if (!Z29.on) return false;
  return FOOT.some(([x0, z0, x1, z1]) => x > x0 - pad && x < x1 + pad && z > z0 - pad && z < z1 + pad);
}
// TUFT-613 (the user, 10.12, a picture in chapter 3: "the leaves coming out of the path aren't relevant or logical"): the
// island's grass tufts and wild flowers grew through the forecourts' flags (their scatter asked z29Clear, the buildings'
// footprints only). The courts' outlines (island-local), so the scatter keeps off them; `?tuft613=old`: as before
export const TUFT613 = typeof location === 'undefined' || !/[?&]tuft613=old\b/.test(location.search);
const COURTS = [];
export function z29Paved(x, z, pad = 0) {
  if (!Z29.on || !TUFT613) return false;
  for (const Q of COURTS) {
    let inside = false;
    for (let i = 0, j = Q.length - 1; i < Q.length; j = i++) {
      const [xi, zi] = Q[i], [xj, zj] = Q[j];
      if ((zi > z) !== (zj > z) && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) inside = !inside;
      if (pad > 0) { const dx = xj - xi, dz = zj - zi, L = dx * dx + dz * dz, t = L ? Math.max(0, Math.min(1, ((x - xi) * dx + (z - zi) * dz) / L)) : 0; if (Math.hypot(x - xi - t * dx, z - zi - t * dz) < pad) return true; }
    }
    if (inside) return true;
  }
  return false;
}

// ctx: { group, B (zeelich.js's Batch), col (island-local collider → physics), physics, ox, oz, Y0, R, tm, houses, doors }
export function buildZeelich29(ctx) {
  const { col, physics, ox, oz, Y0, R, tm } = ctx;
  // (the budget: every part added counted by kind — triangles as drawn, the materials it uses — R.z29.cost)
  const cost = {}, mats = new Set();
  let kind = 'other';
  let B = { add: (geo, mat, ...a) => { tally(geo, mat); return ctx.B.add(geo, mat, ...a); }, addM: (geo, mat, m) => { tally(geo, mat); return ctx.B.addM(geo, mat, m); } };
  function tally(geo, mat) { const n = (geo.index ? geo.index.count : geo.attributes.position.count) / 3; (cost[kind] ||= { tris: 0, parts: 0 }); cost[kind].tris += n; cost[kind].parts++; mats.add(mat); }
  const placed = [], skipped = [], cut = [];
  let plateM = null; const doorOf = {};   // (DEADENDS67: the plates' one material; each door's size and the plinth under it)
  const doors = (ctx.doors || []).map(([x, z]) => [x, z]);
  // ---------------------------------------------------------------- where a piece may stand
  const blockers = (x, z, rad) => {
    for (const c of physics.near(x + ox, z + oz)) {
      if (c.enabled === false || c.top < Y0 + 0.06) continue;   // (the island's floor bricks, the paving)
      if (physics._inside(c, x + ox, z + oz, rad)) return c;
    }
    return null;
  };
  const why = (x, z, rad, { lane = 4.2, stop = 1.4, door = 2.0 } = {}) => {
    if (KIOSK613 && x > LF.hut.x0 - rad && x < LF.hut.x1 + rad && z > LF.hut.z0 - rad && z < LF.hut.z1 + rad) return 'hut';   // (KIOSK-613: the user's photo 10.12: the gate's notice board stood into the ferry hut; ?kiosk613=old)
    if (x > -50 && x < 37 && Math.abs(z) < lane + rad) return 'street';
    if (x > DEPOT[0] - rad && x < DEPOT[2] + rad && z > DEPOT[1] - rad && z < DEPOT[3] + rad) return 'depot';
    if (zlClear(x, z, rad) || liftClear(x, z, rad)) return 'life';
    for (const [dx, dz] of doors) if (Math.hypot(x - dx, z - dz) < door + rad) return 'door';
    for (const [sx, sz] of STOPS) if (Math.hypot(x - sx, z - sz) < stop + rad) return 'stop';
    for (const p of placed) if (Math.hypot(x - p.x, z - p.z) < p.r + rad) return 'placed';
    const c = blockers(x, z, rad);
    return c ? `collider ${c.type} (${(c.x - ox).toFixed(1)}, ${(c.z - oz).toFixed(1)}) top ${(c.top - Y0).toFixed(1)}` : null;
  };
  // a footprint (hw × hd turned ry) sampled at its corners, edges and middle
  const fpWhy = (x, z, ry, hw, hd, o) => {
    const c = Math.cos(ry), s = Math.sin(ry), rr = Math.min(hw, hd, 0.6);
    const nx = Math.max(1, Math.ceil((hw - rr) / rr)), nz = Math.max(1, Math.ceil((hd - rr) / rr));
    for (let i = -nx; i <= nx; i++) for (let j = -nz; j <= nz; j++) {
      const u = (i / nx) * (hw - rr), v = (j / nz) * (hd - rr), px = x + c * u + s * v, pz = z - s * u + c * v;
      const w = why(px, pz, rr, o); if (w) return w;
    }
    return null;
  };
  const addCols = (P) => { for (const c of P.cols) col({ ...c, x: c.x, z: c.z }); };
  // a prop: tries (x, z), then a metre round it; draws it and adds its colliders, or lists why not
  const prop = (name, x, z, ry, r, draw, o = {}) => {
    for (const [dx, dz] of [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5], [0.9, 0], [-0.9, 0], [0, 0.9], [0, -0.9]]) {
      if (o.fixed && (dx || dz)) break;
      const w = why(x + dx, z + dz, r, o); if (w) { if (dx === 0 && dz === 0) o.first = w; continue; }
      // (CLUTTER-203's second pass: a piece left out where it would stand: its ground stays reserved, as drawn (cutR: the
      //  piece's own radius), so every later piece fits exactly as before; listed in R.z29.cut)
      if (o.cut) { placed.push({ name, x: x + dx, z: z + dz, r: Math.max(r, o.cutR || 0), cut: true }); cut.push(`${name} (${(x + dx).toFixed(2)}, ${(z + dz).toFixed(2)})`); return { cut: true }; }
      const P = new Place(B, x + dx, Y0, z + dz, ry);
      const k0 = kind; kind = name.replace(/^z29-\w+ /, ''); draw(P); kind = k0; addCols(P);
      placed.push({ name, x: x + dx, z: z + dz, r: Math.max(r, P.r || 0) });
      return P;
    }
    skipped.push(`${name} (${x.toFixed(1)}, ${z.toFixed(1)}): ${o.first || 'blocked'}`);
    return null;
  };

  // ---------------------------------------------------------------- the buildings
  kind = 'buildings';
  setLook(true);   // (LBA2's look, as the street: zeelich.js ZEELICH-2)
  try {
    for (const b of BUILDINGS) {
      const w = fpWhy(b.x, b.z, b.ry, b.w / 2 + 0.25, b.d / 2 + 0.25, { lane: 4.6, stop: 1.0, door: 2.4 });
      if (w) { skipped.push(`${b.id} (${b.x}, ${b.z}): ${w}`); continue; }
      const P = new Place(B, b.x, Y0, b.z, b.ry);
      const eb = esmerBuilding(P, { w: b.w, d: b.d, h: b.h, wallH: b.wallH, wall: tm('plasterWall', { color: b.wall }), domeM: capM(b.dome), trim: b.trim, accent: '#e8b84a', seed: b.seed,
        door: ZDOORS && !!DOOR67[b.id], ...(ZDOORS && DOOR67[b.id] ? { doorSide: 'back' } : {}), domed: b.domed, balconyP: b.balconyP, bury: 0.35, fit: { region: 'zeelich', name: b.id, ox, oz } });
      col({ type: 'box', x: b.x, z: b.z, hw: b.w / 2 - 0.02, hd: b.d / 2 - 0.02, rot: b.ry, top: Y0 + b.h, noStand: true });
      if (ZDOORS && eb?.door) shut67(P, b, eb);
      const c = Math.cos(b.ry), s = Math.sin(b.ry), hw = b.w / 2, hd = b.d / 2;
      const ex = Math.abs(c) * hw + Math.abs(s) * hd, ez = Math.abs(s) * hw + Math.abs(c) * hd;
      FOOT.push([b.x - ex - 0.6, b.z - ez - 0.6, b.x + ex + 0.6, b.z + ez + 0.6]);
      placed.push({ name: b.id, x: b.x, z: b.z, r: 0 });   // (the props test the building's collider itself)
    }
  } finally { setLook(null); }
  const built = new Set(placed.map((p) => p.name));
  kind = 'building goods';
  // DEADENDS67: before the forecourt's door, a stone step (the sill stands on the plinth, base m up); beside it, the plate;
  // the E mark half a metre out on the court (island-local → world for quiet613)
  function shut67(P, b, eb) {
    const D = eb.door, dd = DOOR67[b.id], i = Object.keys(DOOR67).indexOf(b.id), base = eb.base, back = b.d / 2, kk = kind; kind = 'doors';
    const sw = D.w + 0.6, sd = 0.34;
    P.add(cached('z29step67_' + sw.toFixed(2), () => bbox(sw, 0.21, sd, 0.03, 1.8)), EM.stone(), 0, 0.085, -(back + sd / 2));
    const [sx, sz] = P.pt(0, -(back + sd / 2));
    col({ type: 'box', x: sx, z: sz, hw: sw / 2, hd: sd / 2, rot: b.ry, top: Y0 + 0.19 });
    // the plate on the wall east of the door (world +x: local -x for a building turned round), its back on the battered wall
    const pw = 0.6, ph = 0.22, py = 1.17, side = Math.round(Math.cos(b.ry)), lx = side * (D.w / 2 + (D.alfiz ? 0.41 : 0.2) + 0.12 + pw / 2);
    const wz = D.z + py * D.lean;   // (the wall's face at the plate's height: it leans in)
    P.add(cached('z29plateboard67', () => bbox(pw + 0.06, ph + 0.06, 0.04, 0.01, 1)), EM.wood(), lx, base + py, wz - 0.02);
    P.add(plate67Geo(i, pw, ph), (plateM ||= cm(plate67Tex(), { rough: 0.7 })), lx, base + py, wz - 0.05, 0, Math.PI);   // (1 cm before the board: worldfit z-fighting)
    doorOf[b.id] = { base, D };
    const [qx, qz] = P.pt(0, -(back + 0.5));
    quiet613(R, b.id, qx + ox, qz + oz, Y0, { key: dd.key, hero: true });
    (R.zdoors67 ||= []).push({ id: b.id, word: dd.word, key: dd.key, at: { x: qx + ox, z: qz + oz, y: Y0 }, face: b.ry + Math.PI, alfiz: D.alfiz, w: D.w, h: D.h, balcony: eb.balcony });
    kind = kk;
  }
  // a cage lantern at each new building's street corner, goods along its street side (island-local)
  const streetSide = (b) => (b.z < 0 ? 1 : -1);   // (toward the street: +z for a north-side building)
  for (const b of BUILDINGS) {
    if (!built.has(b.id)) continue;
    const sz = b.z + streetSide(b) * (b.d / 2 + 0.75), ry = b.z < 0 ? 0 : Math.PI;
    prop(b.id + ' lantern', b.x - b.w / 2 + 0.2, sz, ry, 0.45, (P) => cageLamp(P, { h: 2.5 }));
    // (crate stacks were tried here: 0.9k triangles a crate — their bevelled battens — 11k for two stacks, over the budget)
    if (b.id === 'z29-hall') prop(b.id + ' barrels', b.x + b.w / 2 - 0.9, sz, ry, 0.8, (P) => { barrel(P, { lx: -0.35 }); barrel(P, { lx: 0.38, lz: 0.2, color: '#9a6a48' }); });
    if (b.id === 'z29-tower') prop(b.id + ' jars', b.x + (doorOf[b.id] ? 1.75 : 0.9), sz - streetSide(b) * 0.1, ry, 0.75, (P) => jars(P, { n: 4, seed: 7 }));   // (DEADENDS67: off the door's step)
    if (b.id === 'z29-north') prop(b.id + ' bed', b.x - 0.6, sz + streetSide(b) * 0.35, ry, 1.45, (P) => flowerBed(P, { w: 2.2, d: 0.9, colors: ['#f0c030', '#e8608a', '#f4eee0', '#3fa8b8'] }));
  }

  // ---------------------------------------------------------------- along the street: pennant festoons
  // the lamps (zeelich.js buildStreetFurniture): north at x = −44 + 10.5k (z −4.1), south 5 m on (z 4.1). A festoon from a
  // post's ring to the next post on the same side, every other span, none in the plaza: along the street's edges, never
  // across it (lines across the street hung between the Follow camera and him in the first pictures). (A lantern line
  // over the plaza was tried and left out: it crossed the council house's front at its middle.)
  kind = 'lines';
  const PEN = ['#3a8a9a', '#e8b84a', '#f4eee0', '#c86a8a', '#5aa8a0'];
  const post = (x, z) => [x, Y0 + 3.05, z];
  let lines = 0;
  for (const [x0, z] of [[-44, -4.1], [-39, 4.1]]) for (let k = 0; k < 7; k++) {
    const xa = x0 + 10.5 * k, xb = xa + 10.5;
    if ((k + (z > 0 ? 1 : 0)) % 2 || xb > 36 || (xb > -36 && xa < -14)) continue;   // (every other span; the plaza)
    hangingLine(B, post(xa + 0.1, z), post(xb - 0.1, z), { kind: 'pennants', colors: PEN, sag: 0.4, step: 0.55, seed: k + (z > 0 ? 7 : 0) });
    lines++;
  }

  // ---------------------------------------------------------------- the ground: forecourts
  // each house's front (the old five but the council house, whose arcade floor runs to the plaza already; the watch house;
  // the new ones) paved from the street to its wall in square warm flags of their own (zeelich.js fore29Tex; the Citadel's
  // houses stand on paved fronts, here they stood on bare granite). The court runs in under the street's edge and its
  // border stones, to |z| 3.15 (the street's edge is at 3.3–3.6, its kerb stones 0.5 m inside it): no strip of bare
  // granite between them (P136: paving that stops short of other paving). Visual only (his floor is the island's
  // bricks): the top 0.85 cm over the slab, between the mill tracks' gravel (0.4) and the street (1.4), 4.5 mm or more
  // from each (worldfit's 3 mm)
  // (ZEELICH-GAPS, RELEASE-179's path-ends blocker: five courts stopped 1–4.5 m short of the paving beside them — the
  //  arcade's floor, the next house's court, the plaza's ring — across a strip of bare granite that read as a path cut
  //  off. Now: two courts on one side of the street less than JOIN apart are joined, one court where their fronts line
  //  up, else the deeper one runs on to the other's edge, paving the alley's mouth between their houses; the council's
  //  arcade floor is such a neighbour (never moved: the court runs in 10 cm under it). A court whose side faces the
  //  plaza across less than 6 m of bare granite (path-ends' gap) is splayed to the plaza: from its house-front corner
  //  toward the plaza's middle down to the ring, then under the ring's stone (as the arcade's floor, P136) back to the
  //  street. The splay's diagonal points at the plaza's middle, so no line out of it meets the ring again. Each run of
  //  joined courts is one slab in island coordinates: no faces on faces, the flags run on without a seam. Visual only,
  //  as before: no collider, nothing he can walk into)
  kind = 'forecourts';
  const JOIN = 3.2, ZA = 3.15, PL = ctx.plaza;
  const fronts = [];
  (ctx.houses || []).forEach((h, i) => {
    const zf = h.ry === 0 ? h.z + h.d / 2 : h.z - h.d / 2;
    if (h.arcade) { const hw = (h.w - 0.2) / 2; fronts.push({ id: 'house' + i + ' arcade floor', x0: h.x - hw, x1: h.x + hw, zf, fixed: true }); return; }   // (zeelich.js buildPaths: its floor, the house's width less 0.2 m)
    fronts.push({ id: 'house' + i, x0: h.x - h.w / 2 - 0.2, x1: h.x + h.w / 2 + 0.2, zf });
  });
  fronts.push({ id: 'watch house', x0: 8.4, x1: 13.6, zf: -9.2 });   // (zeelife.js WH)
  for (const b of BUILDINGS) if (built.has(b.id)) fronts.push({ id: b.id, x0: b.x - b.w / 2 - 0.2, x1: b.x + b.w / 2 + 0.2, zf: b.z < 0 ? b.z + b.d / 2 : b.z - b.d / 2 });
  const joins = [], runs = [];
  for (const s of [-1, 1]) {
    const row = fronts.filter((f) => Math.sign(f.zf) === s && (f.fixed || Math.abs(f.zf - s * ZA) >= 0.58)).sort((a, b) => a.x0 - b.x0);
    let run = null;
    for (let i = 0; i < row.length; i++) {
      const c = row[i], p = row[i - 1], g = p ? c.x0 - p.x1 : Infinity;
      if (c.fixed) { if (run && g > 0 && g <= JOIN) { run[run.length - 1].x1 = c.x0 + 0.1; joins.push(`${p.id} → ${c.id}`); } run = null; continue; }
      if (p && g > 0 && g <= JOIN) {
        if (p.fixed) { c.x0 = p.x1 - 0.1; joins.push(`${c.id} → ${p.id}`); run = [c]; runs.push(run); continue; }
        const q = run[run.length - 1];
        if (Math.abs(q.zf - c.zf) < 0.05) { q.x1 = c.x1; q.id += ' + ' + c.id; joins.push(`${q.id} (one court)`); continue; }
        if (Math.abs(q.zf) > Math.abs(c.zf)) q.x1 = c.x0; else c.x0 = q.x1;
        joins.push(`${q.id} ↔ ${c.id}`); run.push(c); continue;
      }
      run = [c]; runs.push(run);
    }
  }
  // the splay: the points from the street's line round the ring to the house-front corner K (side −1: the court's west
  // edge faces the plaza, +1 its east edge), or null where less than 1 m of that edge sees the ring within 6 m
  const splay = (c, side, s) => {
    if (!PL) return null;
    const X = side < 0 ? c.x0 : c.x1, R = PL.r - 0.04;
    let seen = 0;
    for (let z = s * 3.6; Math.abs(z) <= Math.abs(c.zf); z += s * 0.25) {
      const dz = z - PL.z; if (Math.abs(dz) >= PL.r) continue;
      const d = side * (PL.x - side * Math.sqrt(PL.r * PL.r - dz * dz) - X);
      if (d > 0 && d < 6) seen += 0.25;
    }
    const zb = s * ZA - PL.z; if (seen < 1 || Math.abs(zb) >= R) return null;
    const ba = Math.atan2(zb, -side * Math.sqrt(R * R - zb * zb)), ta = Math.atan2(c.zf - PL.z, X - PL.x);
    let da = ta - ba; while (da > Math.PI) da -= 2 * Math.PI; while (da < -Math.PI) da += 2 * Math.PI;
    const n = Math.max(2, Math.ceil(Math.abs(da) / 0.1)), P = [];
    for (let k = 0; k <= n; k++) { const a = ba + (da * k) / n; P.push([PL.x + Math.cos(a) * R, PL.z + Math.sin(a) * R]); }
    P.push([X, c.zf]);
    joins.push(`${c.id} splayed to the plaza (${seen.toFixed(2)} m of its side within 6 m of the ring)`);
    return P;
  };
  let courts = 0;
  for (const run of runs) {
    if (!ctx.foreM) break;
    const s = Math.sign(run[0].zf), a = run[0], b = run[run.length - 1], e = 0.01, zs = s * (ZA - e), back = (c) => c.zf + s * e;
    const west = PL && a.x0 > PL.x ? splay({ ...a, zf: back(a) }, -1, s) : null, east = PL && b.x1 < PL.x ? splay({ ...b, zf: back(b) }, 1, s) : null;
    const P = [];
    // (the street's line west → east, up the east end, the backs east → west, down the west end)
    if (west) P.push(west[0]); else P.push([a.x0, zs]);
    if (east) P.push(...east); else P.push([b.x1, zs], [b.x1, back(b)]);
    for (let i = run.length - 1; i >= 0; i--) { const c = run[i]; if (i < run.length - 1 || !east) P.push([c.x1, back(c)]); P.push([c.x0, back(c)]); }
    if (west) P.push(...west.slice(1, -1).reverse());
    // (drop repeated points: a court's corner where the next court's starts)
    const Q = P.filter((p, i) => { const q = P[(i + P.length - 1) % P.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-3; });
    B.add(slabGeo(Q, 0.03, ctx.foreTile || 3.2), ctx.foreM, 0, Y0 + 0.0085 - 0.03, 0);
    COURTS.push(Q);   // (TUFT-613: z29Paved)
    courts += run.length;
  }

  // ---------------------------------------------------------------- the ground: tile bands across the street
  // a band of glazed tiles (props-esmer's diamond tiles) across the paving at each lamp pair, 0.5 m wide, its top 4.5 mm
  // over the street's (zeelich.js PV: the street's top 1.4 cm over the slab, the kerbs' 2.1: under the kerbs)
  kind = 'tile bands';
  const tiles = cm(tileTex('#2f8a9a', '#e8b84a', '#e2d6cc'), { rough: 0.5 });
  let bands = 0;
  for (let k = 0; k <= 7; k++) {
    const x = -44 + 10.5 * k + 2.5;
    if (x > -33 && x < -15) continue;   // (the plaza's own paving)
    B.add(bbox(0.5, 0.01, 5.4, 0.002, 0.5), tiles, x, Y0 + 0.0185 - 0.005, 0);   // (0.5 m a tile repeat: kit.js boxUV; between the borders' kerb stones, which lie on the street's edges 0.5 m in (worldfit: the first try ran under them, 2.5 mm apart))
    bands++;
  }

  // ---------------------------------------------------------------- street furniture
  kind = 'furniture';
  // a bin at each bench's end (zeelich.js ZEELICH_SEATS: [x, z, ry]), on the side away from the lamp
  for (const [x, z, ry] of ctx.seats || []) {
    const c = Math.cos(ry), s = Math.sin(ry);
    const cutBin = cut203('zlBenchBin', x, z);   // (CLUTTER-203's second pass: the plaza's two bench bins; bin() sets P.r 0.45)
    for (const side of [1, -1]) { const lx = side * 1.45, bx = x + c * lx, bz = z - s * lx; if (prop('bin', bx, bz, ry, 0.42, (P) => bin(P, { color: '#2f7f86' }), { lane: 3.75, stop: 1.0, door: 1.6, cut: cutBin, cutR: 0.45 })) break; }
  }
  // banner poles either side of the gate's street end (zeelich.js buildGateway: x −47.2, the arch's piers at z ±4.1)
  for (const s of [-1, 1]) prop('gate banner', -45.6, s * 5.0, 0, 0.45, (P) => bannerPole(P, { h: 5.0, colors: ['#2f7a84', '#e8b84a', '#f4eee0'] }), { lane: 4.4 });
  // flower beds along the depot's fence (its street side, either side of its spur) and by the stall's back
  for (const [x, z] of [[7.0, 6.6], [-19.6, 9.6]]) prop('bed', x, z, 0, 1.4, (P) => flowerBed(P, { w: 2.4, d: 1.0, colors: ['#f0c030', '#e8608a', '#f4eee0', '#c050d0'] }), { lane: 4.6 });
  // goods: barrels by the workshop's yard side, jars by the stall, a cargo stack at the depot spur
  prop('barrels', -6.6, 8.4, 0, 0.8, (P) => { barrel(P, { lx: -0.35 }); barrel(P, { lx: 0.38, lz: 0.2, color: '#9a6a48' }); }, { lane: 4.6 });
  prop('stall jars', -27.0, 10.2, 0, 0.7, (P) => jars(P, { n: 3, seed: 5 }), { lane: 4.6 });

  // ================================================================ the second pass (the user, 27.11: "continue enriching
  // Zeelich toward the Citadel": street life, stalls and shop fronts with goods, signs and notice boards, facade detail,
  // landmarks down the main street)
  // ---------------------------------------------------------------- shop fronts: blade signs, awnings, a notice board
  // a blade sign on a brass bracket beside a door or a street corner: a painted emblem (no words: a loaf, a jar, a cog, a
  // flower, a cup, a fish) on a board in the trims' teal, plum or gold, one small atlas (sign29Tex)
  kind = 'signs';
  const signM = cm(sign29Tex(), { rough: 0.7 });
  const bladeSign = (x, y, z, ry, e) => {
    const P = new Place(B, x, y, z, ry);
    // (PROPS-613: ORDER-135's medallion, teal rim and cream face, on the brass bracket with its brace and knob; the emblem
    //  (the same atlas cell, sign29Tex) a disc on its `face` spot both sides; ?props135=old: the square board)
    const kb = geo613(135, 'bladeSign');
    if (kb) {
      const fc = piece613(135, 'bladeSign').spots.face, r = fc.w / 2;
      P.add(kb, mat613());
      const disc = cached('z29disc' + e + r, () => { const g = new THREE.CircleGeometry(r, 16), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (e % 3) / 3 + (q.getX(i) / fc.w + 0.5) / 3, 1 - (Math.floor(e / 3) + 1) / 2 + (q.getY(i) / fc.h + 0.5) / 2); return g; });
      P.add(disc, signM, fc.p[0], fc.p[1], fc.p[2]);
      P.add(disc, signM, fc.p[0], fc.p[1], -fc.p[2], 0, Math.PI);
      return;
    }
    P.add(cached('z29bracket', () => compose([[cyl(0.025, 0.025, 0.72, 6).rotateZ(Math.PI / 2), 0.36, 0, 0], [cyl(0.02, 0.02, 0.5, 5).rotateZ(Math.PI / 4), 0.18, -0.18, 0], [new THREE.SphereGeometry(0.05, 6, 4), 0.74, 0, 0]])), EM.brass());
    P.add(cached('z29sign' + e, () => { const g = bbox(0.52, 0.52, 0.05, 0.015, 1).clone(), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, (e % 3) / 3 + (q.getX(i) / 0.52 + 0.5) / 3, 1 - (Math.floor(e / 3) + 1) / 2 + (q.getY(i) / 0.52 + 0.5) / 2); return g; }), signM, 0.42, -0.34, 0);
  };
  // (on the old houses' street fronts beside the door, at 2.75 m: clear of the door's alfiz, under the frieze; e the emblem)
  for (const [i, e, dx] of [[0, 3, 1.45], [3, 4, -1.45], [4, 2, 1.25]]) {
    const h = (ctx.houses || [])[i]; if (!h) continue;
    const sg = h.ry === 0 ? 1 : -1, fz = h.z + sg * (h.d / 2 + 0.02), x = h.x + sg * ((h.doorX ?? 0) + dx);
    bladeSign(x, Y0 + 2.75, fz, h.ry === 0 ? -Math.PI / 2 : Math.PI / 2, e);
  }
  // (on the new buildings' street corners: a loaf on the north house, a jar on the south one, a cup on the hall, a fish on
  //  the tower)
  for (const [id, e] of [['z29-north', 0], ['z29-hall', 4], ['z29-tower', 5], ['z29-south', 1]]) {
    const b = BUILDINGS.find((q) => q.id === id); if (!b || !built.has(id)) continue;
    const sg = b.z < 0 ? 1 : -1, fz = b.z + sg * (b.d / 2 + 0.02);
    bladeSign(b.x + b.w / 2 - 0.35, Y0 + 2.6, fz, b.z < 0 ? -Math.PI / 2 : Math.PI / 2, e);
  }
  // striped awnings over the new buildings' street-side ground windows (their window row: props-esmer.js esmerBuilding,
  // 2.1 m apart, the first row's top at the plinth + 2.07 m)
  kind = 'awnings';
  const awn = (x, y, z, ry, w, ca, cb) => {
    const P = new Place(B, x, y, z, ry);
    P.add(cached('z29awn' + w, () => { const g = bbox(w, 0.025, 0.78, 0.01, 1).clone(); g.translate(0, 0, 0.39); g.rotateX(0.42); const uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / 0.9, q.getZ(i) / 0.9); return g; }), EM.canvas(ca, cb));
    // (POLE-512: the cloth is tipped 0.42 from the wall, its underside 0.447 m lower for each metre out. The struts, from
    //  the wall 0.42 m under it, ran 0.62 m at 0.95 rad and came out 17 cm over the cloth, 0.52 m out. Now each runs from
    //  the same foot to the underside 0.45 m out, 6 mm under it: 0.475 m at 1.138 rad. ?pole512=old: as before)
    if (POLE512_OLD) for (const sx of [-1, 1]) P.add(cached('z29awnstrut', () => cyl(0.012, 0.012, 0.62, 4).rotateX(0.95)), EM.brass(), sx * (w / 2 - 0.05), -0.24, 0.27);
    else for (const sx of [-1, 1]) P.add(cached('z29awnstrut512', () => cyl(0.012, 0.012, 0.475, 4).rotateX(1.138)), EM.brass(), sx * (w / 2 - 0.05), -0.3206, 0.2335);
  };
  // (the third pass: one stripe for all five, the street's teal and cream. Each pair was a material of its own, and the
  //  island's batch draws a material wherever any of its pieces is in view: five draws in most frames, one now — paid
  //  toward the east street's people, docs/lba-maturity/ZEELICH-29.md §8)
  const AWN1 = ['#2f7a84', '#f4eee0'], AWN = { 'z29-north': AWN1, 'z29-mid': AWN1, 'z29-tower': AWN1, 'z29-hall': AWN1, 'z29-south': AWN1 };
  for (const b of BUILDINGS) {
    if (!built.has(b.id)) continue;
    const W2 = b.w - 0.32, n = Math.max(0, Math.floor((W2 - 0.9) / 2.1)), base = Math.min(0.38, (b.wallH ?? b.h - 0.46) * 0.15);
    const sg = b.z < 0 ? 1 : -1, fz = b.z + sg * (b.d / 2 - 0.12);
    // (DEADENDS67: where the door took the window's place, its awning over the door, wider, just over the frame or the
    //  alfiz, where that leaves it under the frieze and the string course; else none)
    const dr = doorOf[b.id];
    if (dr) { const D = dr.D, y = (D.alfiz ? D.h + 0.54 : D.h + 0.2) + 0.08; if (y <= D.head - 0.05) awn(b.x, Y0 + dr.base + y, fz, b.z < 0 ? 0 : Math.PI, D.w + 0.5, ...AWN[b.id]); continue; }
    for (let q = 0; q < n; q++) { const u = (q - (n - 1) / 2) * 2.1; awn(b.x + u, Y0 + base + 2.2, fz, b.z < 0 ? 0 : Math.PI, 1.05, ...AWN[b.id]); }
  }
  // notice boards at the plaza's west mouth and by the gate (pinned papers, no words)
  kind = 'notice boards';
  const board = (P) => {
    P.add(cached('z29nbposts', () => compose([[cyl(0.05, 0.06, 2.0, 6), -0.62, 1.0, 0], [cyl(0.05, 0.06, 2.0, 6), 0.62, 1.0, 0], [bbox(1.5, 0.1, 0.16, 0.02, 1), 0, 2.02, 0]])), EM.brass());
    P.add(cached('z29nb', () => { const g = bbox(1.3, 0.9, 0.06, 0.02, 1).clone(), uv = g.attributes.uv, q = g.attributes.position; for (let i = 0; i < uv.count; i++) uv.setXY(i, q.getX(i) / 1.3 + 0.5, (q.getY(i) / 0.9 + 0.5) * 0.5 + (q.getZ(i) > 0 ? 0.5 : 0)); return g; }), cm(notice29Tex(), { rough: 0.85 }), 0, 1.45, 0);
    P.box(0, 0, 0.75, 0.12, 2.05, { seeThrough: false }); P.r = 0.85;
  };
  prop('notice board', -33.2, -6.2, 0.35, 0.9, board, { lane: 4.6 });
  prop('notice board', -44.6, 6.4, Math.PI - 0.3, 0.9, board, { lane: 4.6 });

  // ---------------------------------------------------------------- market stalls with goods
  // one more of the kit's stalls (props-esmer.js stall): fruit on the east street's north side, past the bakehouse's
  // yard, facing the street. (A cloth stall across from the workshop was tried: 4.5k triangles, over the budget at the
  // plaza, which already has Oku's stall.)
  kind = 'stalls';
  // (its own small batch, its meshes bounded round the stall: merged into the island's per-material meshes, their bounds
  //  grew across the island and the plaza's frame drew 32k more triangles for a 5.9k stall)
  const SB = ctx.group ? new KitBatch(ctx.group) : null, B0 = B;
  if (SB) B = { add: (geo, mat, ...q) => { tally(geo, mat); return SB.add(geo, mat, ...q); }, addM: (geo, mat, m) => { tally(geo, mat); return SB.addM(geo, mat, m); } };
  const st = prop('stall fruit', 19.8, -7.6, 0, 2.0, (P) => stall(P, { a: '#2f7a84', b: '#f4eee0', goods: 'fruit', seed: 3 }), { lane: 4.4 });
  if (SB) { SB.build(); B = B0; }
  // (its canopy a scenery volume for the play camera, as the plaza's stall's: zeelich.js buildPlaza, CAM-COVER)
  if (st) roomOcc(R, physics.terrain).add({ kind: 'box', x: ox + st.x, z: oz + st.z, hw: 2.0, hd: 1.25, y0: Y0 + 1.85, y1: Y0 + 2.75, walkUnder: true, name: 'z29 stall canopy' });

  // ---------------------------------------------------------------- landmarks down the main street, hanging cloth
  // two flag masts at the street's east end, either side of the platform's gate; a laundry line before the south house
  kind = 'landmarks';
  for (const sg of [-1, 1]) prop('east flag', 33.6, sg * 6.6, sg < 0 ? 0 : Math.PI, 0.45, (P) => flagPole(P, { h: 7.2, colors: ['#2f7a84', '#e8b84a'] }), { lane: 4.4 });
  kind = 'laundry';
  prop('laundry', -1.6, 7.6, 0.08, 1.9, (P) => laundry(P, { w: 3.0 }), { lane: 4.6 });

  // ---------------------------------------------------------------- street life: birds
  // a small flock of the town's gulls (gulls.js: two instanced draws, no shadow, simulated only near him): the plaza's
  // lamps, the fountain's rim and the stall's canopy. They sit, peck and
  // lift off when he comes close, as on Citadel's square.
  const birds = [];
  if (ctx.group && ctx.updaters) {
    const bg = new THREE.Group(); bg.name = 'z29 gulls'; bg.position.set(-ox, 0, -oz); ctx.group.add(bg);
    const W = (x, z, y) => ({ x: x + ox, z: z + oz, y });
    const flocks = [
      { name: 'z29 gulls plaza', n: 3, seed: 29, perches: [W(-29.8, -5.8, Y0 + 3.66), W(-18.2, 5.4, Y0 + 3.66), W(-22.1, 0, Y0 + 0.74), W(-25.4, 1.3, Y0 + 0.74), W(-24, 9.2, Y0 + 2.62), W(-22, 2.6, Y0)] },
      // (the east street's flock — the north house's and the hall's roofs, two lamps — was left out in the third pass: its
      //  two draws went to the east street's three people, who are that street's life now)
    ];
    for (const f of flocks) birds.push(new Gulls({ parent: bg, physics, name: f.name, perches: f.perches, n: f.n, seed: f.seed }));
    ctx.updaters.push((dt) => {
      const G = globalThis.game; if (!G || !G.hero) return;
      const live = G.room === R && G.state === 'play', h = G.hero;
      const c = { outdoors: live, hero: { x: h.pos.x, y: h.pos.y, z: h.pos.z, speed: h.speed || 0 }, near: [] };
      for (const f of birds) f.update(live ? dt : 0, c);
    });
  }

  for (const k in cost) cost[k].tris = Math.round(cost[k].tris);
  R.z29 = { placed: placed.filter((p) => !p.cut).map((p) => p.name), skipped, cut, lines, bands, courts, joins, birds: birds.reduce((t, f) => t + f.n, 0), cost, materials: mats.size };
  return R.z29;
}
