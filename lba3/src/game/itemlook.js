// SHOPS-ITEMS: the look of every carried or sold item, as a small 3D model, and the one place they are drawn for the
// interface (the inventory's slots, the shop's goods, the found-object box: found.js).
//
// Models: the game's own where it has one (the bonuses: actors.js pickupModel; the arsenal: weapons.js, gadgets.js,
// jetpack.js), otherwise a small one built here in the same procedural style (lathes, bevelled boxes, flat colours,
// painted paper). Nothing is copied from the original games.
//
// Drawing: one small offscreen WebGL canvas, made the first time an item is shown (never during play). A slot's picture
// is rendered once per look and kept as an image; a turning item (the one selected, the found object) is rendered into
// its 2D canvas only while a screen that pauses the world is open, at most 30 times a second (ItemStage.tick).
// Numbers measured from the original (LBA2 INVENT.CPP, DrawObjInventory / DoFoundObj): the object is seen from 21°
// above (camera alpha 60 x MUL_ANGLE 4 = 240 of 4096); the selected inventory object turns one unit a millisecond (a
// turn in 4.1 s), the found object two (a turn in 2.05 s).
import * as THREE from 'three';
import { gemGeo, coreOfGem, linkedCore, asShell } from './crystallook.js';
import { pickupModel } from './actors.js';
import { ballLookMesh, swordMeshes } from './equiplook.js';
import { blowgunModel, pistolModel, gloveModel, pulseModel } from './weapons.js';
import { penguinModel, lanternModel } from './gadgets.js';
import { jetpackModel } from './jetpack.js';
import { pocketSetModel, lanceModel, forkModel, lineModel, flaskModel, lensModel, coldFlaskModel, coldLanceModel, forkSetModel } from './tools.js';
import { clockModel } from './francosworld.js';
import { paintIcon } from './inventory.js';
import { ITEMLOOKS, LOOKS2212 } from './itemlooks2212.js';   // (ITEMLOOKS-2212: every carried thing its own model; ?itemlooks=old)

// PROPS-300: the pliers made one tool (on by default; ?props300=old: the old model)
const PROPS300 = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('props300') !== 'old'; } catch { return true; } })();
export const TURN = { inventory: (Math.PI * 2) / 4.096, found: (Math.PI * 2) / 2.048 };   // rad/s
const PITCH = (240 / 4096) * Math.PI * 2;   // 21.1°
const SIZE = 320;   // the offscreen canvas (px): the largest picture drawn (the found box at 27 % of a 1080p screen is ~290 px)

// ------------------------------------------------------------------ materials and parts
const M = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.55, ...o });
const brass = () => M('#e0b25a', { metalness: 0.7, roughness: 0.33 });
function put(g, geo, mat, x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0) { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.set(rx, ry, rz); g.add(m); return m; }
const lathe = (pts, seg = 16) => new THREE.LatheGeometry(pts.map(([r, y]) => new THREE.Vector2(r, y)), seg);
// a sheet of paper (or card) with a painted face: the inventory's own painting, 128 px (inventory.js paintIcon)
function paper(kind, w = 0.3, h = 0.36, bend = 0.04, back = '#e8dcc0') {
  const c = document.createElement('canvas'); c.width = c.height = 128;
  const x = c.getContext('2d'); x.fillStyle = back; x.fillRect(0, 0, 128, 128); x.scale(128 / 72, 128 / 72); x.lineJoin = x.lineCap = 'round';
  paintIcon(kind, x);
  const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
  const geo = new THREE.PlaneGeometry(w, h, 6, 1), p = geo.attributes.position;
  for (let i = 0; i < p.count; i++) { const u = p.getX(i) / (w / 2); p.setZ(i, -bend * u * u); }   // (curled a little at the sides)
  geo.computeVertexNormals();
  const g = new THREE.Group();
  put(g, geo, M('#ffffff', { map: tex, roughness: 0.9, side: THREE.DoubleSide }));
  return g;
}
// (CRYSTALS-ONE-LOOK: the well's faceted crystal, a translucent shell over a core that glows with it: crystallook.js)
function crystal(g, mat, x, y, z, s, rx = 0, rz = 0, v = 0) {
  if (!mat.userData.crystal) { asShell(mat, 0.82); mat.userData.core = linkedCore(mat); }
  const m = put(g, gemGeo(v, s, s * 0.62), mat, x, y, z, rx, 0, rz); m.add(coreOfGem(mat, mat.userData.core, { v, hs: s, rr: s * 0.62 })); m.scale.y = 1.7; return m;
}
function cogGeo(r = 0.12, teeth = 10, th = 0.04) {
  const s = new THREE.Shape();
  for (let i = 0; i < teeth * 2; i++) { const a0 = (i / (teeth * 2)) * Math.PI * 2, a1 = ((i + 1) / (teeth * 2)) * Math.PI * 2, rr = i % 2 ? r * 0.8 : r; s.lineTo(Math.cos(a0) * rr, Math.sin(a0) * rr); s.lineTo(Math.cos(a1) * rr, Math.sin(a1) * rr); }
  const hole = new THREE.Path(); hole.absarc(0, 0, r * 0.28, 0, Math.PI * 2, true); s.holes.push(hole);
  const geo = new THREE.ExtrudeGeometry(s, { depth: th, bevelEnabled: true, bevelThickness: 0.006, bevelSize: 0.006, bevelSegments: 1, curveSegments: 8 });
  geo.translate(0, 0, -th / 2);
  return geo;
}

// ------------------------------------------------------------------ the looks
// look id → () => Object3D. `tilt` lays a long thing across the view so it is seen turning, not spun on its own axis.
const LOOKS = {
  // the magic ball (EQUIP-1: the game's marble, equiplook.js, in the colour of his level: ball, ball2..ball4 (inventory.js))
  ball: () => { const g = new THREE.Group(); g.add(ballLookMesh(1)); return g; },
  ball2: () => { const g = new THREE.Group(); g.add(ballLookMesh(2)); return g; },
  ball3: () => { const g = new THREE.Group(); g.add(ballLookMesh(3)); return g; },
  ball4: () => { const g = new THREE.Group(); g.add(ballLookMesh(4)); return g; },
  // the holomap: a glass globe of the island on a brass foot
  holomap: () => {
    const g = new THREE.Group();
    put(g, lathe([[0, 0], [0.11, 0], [0.12, 0.02], [0.07, 0.04], [0.04, 0.07], [0, 0.08]]), brass(), 0, -0.16);
    put(g, new THREE.SphereGeometry(0.12, 24, 16), M('#9fe2ff', { emissive: '#2a78c8', emissiveIntensity: 0.6, transparent: true, opacity: 0.72, roughness: 0.1 }), 0, 0.02);
    const land = M('#7fd06a', { emissive: '#2f7a2a', emissiveIntensity: 0.4 });
    put(g, new THREE.SphereGeometry(0.045, 10, 6), land, -0.03, 0.03, 0.075).scale.set(1.4, 0.45, 0.9);
    put(g, new THREE.SphereGeometry(0.03, 10, 6), land, 0.06, -0.02, 0.06).scale.set(1.2, 0.45, 0.9);
    for (const y of [-0.05, 0.02, 0.09]) put(g, new THREE.TorusGeometry(Math.sqrt(0.0145 - y * y), 0.0025, 4, 32), M('#ffffff', { emissive: '#bff4ff', emissiveIntensity: 0.8 }), 0, y + 0.02, 0, Math.PI / 2);
    return g;
  },
  // Sendell's medallion (as he wears it, tools/blender/twinsen_poly.py: a pale gold medal of eight sides on a gold cord, HERO-LOOK I-23)
  medallion: () => {
    const g = new THREE.Group(), gold = M('#f0d27a', { metalness: 0.75, roughness: 0.3 });
    put(g, new THREE.CylinderGeometry(0.1, 0.1, 0.022, 8), gold, 0, 0, 0, Math.PI / 2, Math.PI / 8, 0);
    put(g, new THREE.TorusGeometry(0.055, 0.008, 6, 24), M('#c89a2a', { metalness: 0.8, roughness: 0.35 }), 0, 0, 0.012);
    put(g, new THREE.SphereGeometry(0.02, 10, 8), M('#8fe8ff', { emissive: '#2a9aff', emissiveIntensity: 0.6, roughness: 0.15 }), 0, 0, 0.014).scale.z = 0.5;
    put(g, new THREE.TorusGeometry(0.045, 0.006, 5, 20), M('#e8b04c', { metalness: 0.6, roughness: 0.45 }), 0, 0.135, 0);   // (the loop of its gold cord)
    return g;
  },
  // a key: a brass bow, a shaft, two teeth
  key: () => {
    const g = new THREE.Group(), b = brass();
    put(g, new THREE.TorusGeometry(0.05, 0.014, 8, 20), b, 0, 0.12);
    put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.22, 10), b, 0, -0.02);
    put(g, new THREE.BoxGeometry(0.05, 0.02, 0.014), b, 0.028, -0.09);
    put(g, new THREE.BoxGeometry(0.036, 0.02, 0.014), b, 0.022, -0.05);
    return g;
  },
  // KEYS-CLOVER: a small key (LBA's): a round, filled bow with a hole, a short stout shaft, two square teeth; darker,
  // older brass than a story key's ring-bowed one
  kc_key: () => {
    const g = new THREE.Group(), b = M('#c8923a', { metalness: 0.7, roughness: 0.4 });
    put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.022, 18), b, 0, 0.1, 0, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.022, 0.022, 0.026, 12), M('#3a2a10', { roughness: 0.8 }), 0, 0.1, 0, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.016, 0.016, 0.16, 10), b, 0, -0.02);
    put(g, new THREE.BoxGeometry(0.04, 0.026, 0.018), b, 0.024, -0.085);
    put(g, new THREE.BoxGeometry(0.04, 0.026, 0.018), b, 0.024, -0.045);
    return g;
  },
  // TEMPLE-613: a quarter of the Dark Monk's door seal (dark stone, a turquoise line), and the fifth panel's medallion
  t6_frag: () => {
    const g = new THREE.Group();
    put(g, new THREE.CylinderGeometry(0.17, 0.17, 0.03, 16, 1, false, 0, Math.PI / 2), M('#3a3c44', { roughness: 0.5 }), -0.07, -0.07, 0, Math.PI / 2);
    put(g, new THREE.TorusGeometry(0.11, 0.012, 4, 10, Math.PI / 2), new THREE.MeshBasicMaterial({ color: '#4fe0d8' }), -0.07, -0.07, 0.017);
    return g;
  },
  t6_medal: () => {
    const g = new THREE.Group();
    put(g, new THREE.CylinderGeometry(0.11, 0.11, 0.025, 20), M('#5fd8d0', { roughness: 0.25, emissive: '#1a6a66', emissiveIntensity: 0.8 }), 0, 0, 0, Math.PI / 2);
    put(g, new THREE.TorusGeometry(0.11, 0.014, 6, 20), M('#1a3a3a', { roughness: 0.5 }));
    put(g, new THREE.CylinderGeometry(0.035, 0.035, 0.03, 12), M('#e8fffc', { emissive: '#bff4f0', emissiveIntensity: 0.9 }), 0, 0, 0, Math.PI / 2);
    return g;
  },
  // a rope ladder, rolled up: the coil, its two cords and the wooden rungs
  rope: () => {
    const g = new THREE.Group(), rope = M('#b08850', { roughness: 0.95 }), wood = M('#8a5a30', { roughness: 0.8 });
    for (let i = 0; i < 4; i++) put(g, new THREE.TorusGeometry(0.11 - i * 0.004, 0.016, 6, 24), rope, 0, -0.06 + i * 0.03, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.2, 6), wood, 0, 0.05 + i * 0.035, 0, 0, i * 0.7, Math.PI / 2);
    return g;
  },
  // (a recorder's paper strip — the gauge strip, the carbon of Test 14: not the leaflet, the user, 16.11)
  strip: () => {
    const c = document.createElement('canvas'); c.width = 64; c.height = 256;
    const x = c.getContext('2d'); x.fillStyle = '#efe8d2'; x.fillRect(0, 0, 64, 256);
    x.strokeStyle = 'rgba(80,120,160,0.35)'; x.lineWidth = 1.5; for (let y = 8; y < 256; y += 14) { x.beginPath(); x.moveTo(0, y); x.lineTo(64, y); x.stroke(); }
    x.strokeStyle = '#c42a2a'; x.lineWidth = 3; x.lineJoin = 'round'; x.beginPath(); x.moveTo(32, 0);
    for (let k = 0; k < 2; k++) { const y0 = 30 + k * 120; x.lineTo(32, y0); for (let i = 0; i < 3; i++) { x.lineTo(50, y0 + 10 + i * 20); x.lineTo(22, y0 + 20 + i * 20); } x.lineTo(32, y0 + 70); }
    x.lineTo(32, 256); x.stroke();
    const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    const w = 0.1, h = 0.42, geo = new THREE.PlaneGeometry(w, h, 1, 12), p = geo.attributes.position;
    for (let i = 0; i < p.count; i++) { const v = (p.getY(i) + h / 2) / h; p.setZ(i, v < 0.25 ? -0.05 * Math.pow((0.25 - v) / 0.25, 2) : 0); }   // (its end curled, as torn off the drum)
    geo.computeVertexNormals();
    const g = new THREE.Group(); put(g, geo, M('#ffffff', { map: tex, roughness: 0.9, side: THREE.DoubleSide })); return g;
  },
  // (chapter 4's coil of rope for Hesk: the ladder's coil without its rungs)
  ropecoil: () => {
    const g = new THREE.Group(), rope = M('#b08850', { roughness: 0.95 });
    for (let i = 0; i < 5; i++) put(g, new THREE.TorusGeometry(0.11 - i * 0.004, 0.016, 6, 24), rope, 0, -0.07 + i * 0.03, 0, Math.PI / 2);
    return g;
  },
  // Doran's unloading permit: a card with the harbour's stamp on it
  permit: () => paper('stamp', 0.3, 0.3, 0.02, '#f2e8cc'),
  pipemap: () => paper('map', 0.36, 0.36, 0.05, '#e8d8b0'),
  leaflet: () => paper('leaflet', 0.28, 0.36, 0.03, '#f4f0e0'),
  plan: () => paper('plan', 0.36, 0.3, 0.04, '#2a5a9a'),
  // the kettle crystals: three warm-white crystals on a flake of scale
  kettle: () => {
    const g = new THREE.Group(), glow = M('#e8fbff', { emissive: '#56d8ff', emissiveIntensity: 0.55, roughness: 0.25, flatShading: true });
    put(g, new THREE.CylinderGeometry(0.11, 0.12, 0.03, 9), M('#c8c0b0', { roughness: 0.95, flatShading: true }), 0, -0.07);
    crystal(g, glow, 0, 0.02, 0, 0.06, 0.1, 0.1, 0); crystal(g, glow, 0.06, -0.01, 0.03, 0.04, 0.3, -0.4, 1); crystal(g, glow, -0.055, -0.02, -0.02, 0.035, -0.2, 0.45, 2);
    return g;
  },
  // a warm stone from the bay (prologue.js: a pale crystal glowing cyan)
  warmstone: () => { const g = new THREE.Group(); crystal(g, M('#d8fbff', { emissive: '#56d8ff', emissiveIntensity: 0.8, roughness: 0.25, flatShading: true }), 0, 0, 0, 0.1, 0.1, 0.15); return g; },
  // Twinsen's pliers (from Arthur's boat box; Fen's spanner borrows the look: icon 'pliers')
  // (PROPS-300, the tester: "the pliers seem to miss some connecting element": the handles leaned out at the top, 4 cm
  //  off the jaws, and the jaws parted at the tip. Now each half is one piece crossing at the rivet: a jaw on one side,
  //  a steel shank through the joint to the grip on the other; the two jaws meet at the tip; ?props300=old: as before)
  pliers: () => {
    const g = new THREE.Group(), steel = M('#9aa4ae', { metalness: 0.75, roughness: 0.35 }), grip = M('#c03a2a', { roughness: 0.6 });
    if (PROPS300) {
      const rivet = M('#dde2e6', { metalness: 0.6, roughness: 0.28 });
      for (const s of [-1, 1]) {
        // the jaw (on the -s side): 1 mm off the middle line, narrowing to its tip (the outer top edge drawn in)
        const jaw = new THREE.BoxGeometry(0.022, 0.12, 0.016), p = jaw.attributes.position;
        for (let i = 0; i < p.count; i++) if (p.getY(i) > 0 && p.getX(i) * s < 0) p.setX(i, s * 0.002);   // (inner face: local x = s·0.011)
        jaw.computeVertexNormals();
        put(g, jaw, steel, -s * 0.012, 0.09, 0);
        // the shank: from the jaw's foot through the joint to the grip on the +s side (the two cross in two layers)
        put(g, new THREE.BoxGeometry(0.024, 0.0969, 0.009), steel, s * 0.008, 0, s * 0.005, 0, 0, s * 0.3805);
        // the grip, over the shank's end
        put(g, new THREE.CylinderGeometry(0.015, 0.018, 0.1428, 8), grip, s * 0.038, -0.105, 0, 0, 0, s * 0.1974);
      }
      put(g, new THREE.CylinderGeometry(0.017, 0.017, 0.026, 10), rivet, 0, 0.04, 0, Math.PI / 2);   // (the rivet, both faces)
      return g;
    }
    for (const s of [-1, 1]) {
      put(g, new THREE.BoxGeometry(0.022, 0.12, 0.016), steel, s * 0.011, 0.1, 0, 0, 0, -s * 0.06);
      put(g, new THREE.CylinderGeometry(0.016, 0.013, 0.2, 8), grip, s * 0.04, -0.06, 0, 0, 0, -s * 0.22);
    }
    put(g, new THREE.CylinderGeometry(0.022, 0.022, 0.03, 12), steel, 0, 0.04, 0, Math.PI / 2);
    return g;
  },
  // the heat coupler (townlife.js: a brass drum with fins)
  coupler: () => {
    const g = new THREE.Group(), b = brass();
    put(g, new THREE.CylinderGeometry(0.09, 0.09, 0.18, 20), b);
    for (let i = 0; i < 5; i++) put(g, new THREE.CylinderGeometry(0.12, 0.12, 0.012, 20), M('#c8743a', { metalness: 0.6, roughness: 0.35 }), 0, -0.07 + i * 0.035);
    for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.025, 0.025, 0.05, 10), M('#3a3632', { metalness: 0.4, roughness: 0.5 }), 0, s * 0.11);
    return g;
  },
  cog: () => { const g = new THREE.Group(); put(g, cogGeo(), M('#c8a050', { metalness: 0.7, roughness: 0.35 })); return g; },
  // cloth: a folded length of striped cloth
  cloth: () => {
    const g = new THREE.Group(), c = ['#c8452f', '#f2e2c0', '#2f7a9a', '#f2e2c0'];
    for (let i = 0; i < 4; i++) put(g, new THREE.BoxGeometry(0.3, 0.035, 0.2), M(c[i], { roughness: 0.95 }), 0, -0.06 + i * 0.036, 0, 0, i * 0.06, 0);
    return g;
  },
  // bonuses and the shop's goods (actors.js PICK; the heart potion is Pippa's own bottle)
  coin: () => pickupModel('coin'),
  clover: () => pickupModel('clover'),
  crystal: () => pickupModel('crystal'),
  flask: () => pickupModel('flask'),
  potion: () => {
    const g = new THREE.Group();
    put(g, lathe([[0, 0], [0.08, 0.005], [0.1, 0.05], [0.095, 0.12], [0.05, 0.16], [0.03, 0.19], [0.03, 0.22]], 18), M('#ff6a78', { emissive: '#c0102a', emissiveIntensity: 0.55, transparent: true, opacity: 0.88, roughness: 0.15 }), 0, -0.11);
    put(g, new THREE.CylinderGeometry(0.034, 0.03, 0.05, 10), M('#a8703a', { roughness: 0.9 }), 0, 0.13);
    return g;
  },
  pearl: () => { const g = new THREE.Group(); put(g, new THREE.SphereGeometry(0.09, 20, 14), M('#fff4e0', { emissive: '#ff9a3a', emissiveIntensity: 0.7, roughness: 0.2 })); return g; },
  // the arsenal (its own models)
  blowgun: () => blowgunModel(false),
  blowtron: () => blowgunModel(true),
  laser: () => pistolModel(),
  glove: () => gloveModel(),
  penguin: () => penguinModel(),
  lantern: () => lanternModel(),
  jetpack: () => jetpackModel(),
  pocketset: () => pocketSetModel(),   // (EQUIP-2a: tools.js)
  lance: () => lanceModel(),
  fork: () => forkModel(), line: () => lineModel(), heatflask: () => flaskModel(),   // (EQUIP-2b: tools.js)
  rlens: () => lensModel(),
  coldlance: () => coldLanceModel(), forkset: () => forkSetModel(),   // (ITEMS-2312)
  coldflask: () => coldFlaskModel(),   // (CH19: tools.js, art19.js)   // (TEMPLE-163: tools.js)
  darts: () => {
    const g = new THREE.Group();
    for (let i = -1; i <= 1; i++) {
      put(g, new THREE.CylinderGeometry(0.006, 0.006, 0.26, 6), M('#d8c8a0'), i * 0.03, 0, 0, 0, 0, i * 0.12);
      put(g, new THREE.ConeGeometry(0.02, 0.05, 6), M('#c83a2a', { roughness: 0.7 }), i * 0.03 + i * 0.016, -0.13, 0, 0, 0, i * 0.12);
    }
    return g;
  },
  cell: () => {
    const g = new THREE.Group();
    crystal(g, M('#bff4ff', { emissive: '#2a9aff', emissiveIntensity: 0.9, roughness: 0.15, flatShading: true }), 0, 0, 0, 0.08).scale.y = 1.4;
    for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.03, 12), brass(), 0, s * 0.12);
    return g;
  },
  conch: () => {
    const g = new THREE.Group(), shell = M('#f6dccb', { roughness: 0.45 });
    put(g, new THREE.ConeGeometry(0.08, 0.26, 14), shell, 0, 0, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) put(g, new THREE.TorusGeometry(0.075 - i * 0.02, 0.018, 6, 16), M('#e0907a', { roughness: 0.5 }), 0.1 - i * 0.05, 0, 0, 0, Math.PI / 2);
    return g;
  },
  protect: () => { const g = new THREE.Group(); put(g, new THREE.SphereGeometry(0.13, 20, 12, 0, Math.PI * 2, 0, Math.PI / 2), M('#cfefff', { emissive: '#2a78c8', emissiveIntensity: 0.5, transparent: true, opacity: 0.6, side: THREE.DoubleSide }), 0, -0.04); return g; },
  lightning: () => {
    const s = new THREE.Shape(); [[0.03, 0.16], [-0.07, -0.01], [0, -0.01], [-0.04, -0.16], [0.08, 0.04], [0.01, 0.04]].forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y)));
    const g = new THREE.Group(); put(g, new THREE.ExtrudeGeometry(s, { depth: 0.03, bevelEnabled: false }), M('#fff6a0', { emissive: '#ffd23a', emissiveIntensity: 0.8 }), 0, 0, -0.015); return g;
  },
  // (SPELLS-613: the wind gust, three pale bands curling round one another)
  wind: () => {
    const g = new THREE.Group(), m = M('#eef8ff', { emissive: '#7ac0ff', emissiveIntensity: 0.6, transparent: true, opacity: 0.85 });
    for (let i = 0; i < 3; i++) { const r = put(g, new THREE.TorusGeometry(0.1 - i * 0.025, 0.013, 6, 24, Math.PI * 1.4), m, (i - 1) * 0.05, (i - 1) * 0.03); r.rotation.set(0.3, 0, i * 2.1); }
    return g;
  },
  // story things of later chapters (a look each, in the same style)
  sword: () => { const g = swordMeshes(new THREE.Group()); g.rotation.x = -0.25; return g; },   // (its flat to the view; in his hand: actors.js buildSword)
  pulse: () => pulseModel(false),   // (the one in his hand: weapons.js)
  jar: () => {
    const g = new THREE.Group();
    put(g, lathe([[0, 0], [0.08, 0], [0.09, 0.03], [0.09, 0.16], [0.065, 0.19], [0.065, 0.21]], 18), M('#d8f0ff', { transparent: true, opacity: 0.5, roughness: 0.1, side: THREE.DoubleSide }), 0, -0.1);
    put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.025, 16), M('#8a5a30', { roughness: 0.8 }), 0, 0.12);
    return g;
  },
  shovel: () => {
    const g = new THREE.Group();
    put(g, new THREE.CylinderGeometry(0.014, 0.016, 0.5, 8), M('#a8783a', { roughness: 0.8 }), 0, 0.08);
    put(g, new THREE.BoxGeometry(0.1, 0.02, 0.025), M('#a8783a', { roughness: 0.8 }), 0, 0.34);
    put(g, new THREE.BoxGeometry(0.14, 0.17, 0.012), M('#8a929a', { metalness: 0.7, roughness: 0.4 }), 0, -0.24);
    return g;
  },
  fuse: () => {
    const g = new THREE.Group(), b = brass();
    put(g, new THREE.CylinderGeometry(0.04, 0.04, 0.2, 14), M('#e8f8ff', { transparent: true, opacity: 0.55, roughness: 0.1 }));
    put(g, new THREE.CylinderGeometry(0.004, 0.004, 0.2, 5), M('#ffd090', { emissive: '#ff8a3a', emissiveIntensity: 0.6 }));
    for (const y of [-0.11, 0.11]) put(g, new THREE.CylinderGeometry(0.046, 0.046, 0.04, 14), b, 0, y);
    return g;
  },
  cyl: () => {
    const g = new THREE.Group();
    put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.22, 16), M('#c8a050', { metalness: 0.7, roughness: 0.35 }));
    for (let i = 0; i < 4; i++) put(g, new THREE.CylinderGeometry(0.065, 0.065, 0.025, 8), M(i % 2 ? '#2f7a9a' : '#3a3632', { metalness: 0.5, roughness: 0.4 }), 0, -0.07 + i * 0.045, 0, 0, i * 0.4, 0);
    return g;
  },
  notebook: () => {
    const g = new THREE.Group();
    put(g, new THREE.BoxGeometry(0.22, 0.28, 0.03), M('#7a4a2a', { roughness: 0.8 }));
    put(g, new THREE.BoxGeometry(0.2, 0.27, 0.024), M('#f2ead6', { roughness: 0.9 }), 0.012, 0, 0);
    put(g, new THREE.BoxGeometry(0.03, 0.28, 0.032), M('#5a3420', { roughness: 0.8 }), -0.11, 0, 0);
    put(g, new THREE.BoxGeometry(0.12, 0.05, 0.004), M('#e8d8b0', { roughness: 0.9 }), 0.02, 0.06, 0.017);   // (its label)
    return g;
  },
  // SHOPS-1: the town's goods (story/shops.js)
  honey: () => {
    const g = new THREE.Group();
    put(g, lathe([[0, 0], [0.075, 0.004], [0.095, 0.05], [0.09, 0.13], [0.06, 0.16], [0.06, 0.18]], 18), M('#e8a030', { emissive: '#7a4008', emissiveIntensity: 0.25, roughness: 0.2 }), 0, -0.1);
    put(g, new THREE.CylinderGeometry(0.096, 0.096, 0.025, 18), M('#2f8a9a', { roughness: 0.3 }), 0, -0.02);   // (the glaze's teal band)
    put(g, new THREE.CylinderGeometry(0.07, 0.07, 0.03, 16), M('#f2e8cc', { roughness: 0.9 }), 0, 0.095);       // (the cloth cap)
    put(g, new THREE.TorusGeometry(0.066, 0.006, 5, 16), M('#8a5a30'), 0, 0.085, 0, Math.PI / 2);
    return g;
  },
  tea: () => {
    const g = new THREE.Group(), glaze = M('#2f8a9a', { roughness: 0.18, metalness: 0.1 });
    put(g, lathe([[0, 0], [0.06, 0.004], [0.1, 0.07], [0.085, 0.14], [0.045, 0.17], [0.05, 0.19]], 18), glaze, 0, -0.1);
    put(g, new THREE.CylinderGeometry(0.103, 0.103, 0.02, 18), M('#e8b84a', { metalness: 0.6, roughness: 0.35 }), 0, -0.03);
    put(g, new THREE.SphereGeometry(0.05, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2), M('#f4eee0', { roughness: 0.4 }), 0, 0.09);
    put(g, new THREE.SphereGeometry(0.015, 8, 6), M('#e8b84a', { metalness: 0.6, roughness: 0.35 }), 0, 0.145);
    return g;
  },
  ticket: () => paper('ticket', 0.36, 0.2, 0.02, '#f2e8cc'),
  fticket: () => paper('fticket', 0.36, 0.2, 0.02, '#f4eed8'),   // (FERRYTICKET-2112: the harbour ferry's ticket)
  // (TEMPLE-163 phase 2: the souvenir kiosk's wind-up tour cart: a red tin tub, a brass rail round its front, four
  //  wheels, the key in its side)
  t163toy: () => {
    const g = new THREE.Group(), red = M('#c8452f', { metalness: 0.4, roughness: 0.4 }), br = M('#d8b060', { metalness: 0.7, roughness: 0.3 }), ir = M('#3a3a40', { metalness: 0.6 });
    put(g, new THREE.BoxGeometry(0.5, 0.18, 0.28), red, 0, 0.12, 0);
    put(g, new THREE.BoxGeometry(0.52, 0.03, 0.3), M('#f2e6c8'), 0, 0.2, 0);
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.03, 12), ir, sx * 0.17, 0.05, sz * 0.15, Math.PI / 2);
    put(g, new THREE.TorusGeometry(0.12, 0.012, 6, 16, Math.PI), br, 0.22, 0.24, 0, 0, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.1, 6), br, 0, 0.12, -0.19, Math.PI / 2);
    put(g, new THREE.BoxGeometry(0.1, 0.05, 0.015), br, 0, 0.12, -0.25);
    g.rotation.x = 0.3; return g;
  },
  parcel: () => {
    const g = new THREE.Group(), band = brass();
    put(g, new THREE.BoxGeometry(0.26, 0.17, 0.2), M('#2f7a84', { roughness: 0.6 }));
    for (const x of [-0.08, 0.08]) put(g, new THREE.BoxGeometry(0.02, 0.175, 0.205), band, x, 0, 0);
    put(g, new THREE.CylinderGeometry(0.035, 0.035, 0.004, 14), M('#c03030', { roughness: 0.7 }), 0, 0.087, 0.04);   // (Odile's two stamps)
    put(g, new THREE.CylinderGeometry(0.03, 0.03, 0.004, 14), M('#3a5ab0', { roughness: 0.7 }), 0.02, 0.087, -0.05);
    return g;
  },
  clock: () => clockModel(1),   // (H-15: the Francos' Great Waker, francosworld.js)
  radio: () => {
    const g = new THREE.Group();
    put(g, new THREE.BoxGeometry(0.26, 0.17, 0.1), M('#8a3a2a', { roughness: 0.6 }));
    put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.012, 16), M('#e8d8b0'), -0.05, 0, 0.052, Math.PI / 2);
    for (const y of [0.03, -0.03]) put(g, new THREE.CylinderGeometry(0.015, 0.015, 0.02, 10), brass(), 0.08, y, 0.055, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.004, 0.004, 0.2, 5), M('#cccccc', { metalness: 0.8 }), 0.1, 0.17, 0, 0, 0, -0.35);
    return g;
  },
};
// INVLOOK-1612 (the owner, 16.12: "the rope ladders' picture in the inventory looks bad; make sure everything in the
// inventory looks good, makes sense and is pretty"): the rope ladder shown as a ladder (two cords, wooden rungs, the rest
// rolled at the top), and a look of its own for each carried thing that fell back to a cog, a crystal or a stand-in
// (a lens, bulbs, a clapper, a crank, a pipe, a relay, an isolator, the B-7 regulator, a spanner, a sack, a case, tins,
// a sleeve, the Fifth Medallion). `?invlook=old`: the old pictures
const INVLOOK = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('invlook') !== 'old'; } catch { return true; } })();
const copper = () => M('#c8743a', { metalness: 0.65, roughness: 0.32 });
const steel = () => M('#a8b0b8', { metalness: 0.75, roughness: 0.3 });
const glassM = (c = '#e8f8ff', o = 0.5) => M(c, { transparent: true, opacity: o, roughness: 0.08, metalness: 0.1, depthWrite: false });
const bulbGeo = () => lathe([[0.001, 0.2], [0.05, 0.19], [0.085, 0.15], [0.09, 0.11], [0.07, 0.07], [0.04, 0.045], [0.035, 0.03]], 20);
if (INVLOOK) Object.assign(LOOKS, {
  rope: () => {
    const g = new THREE.Group(), rope = M('#b08850', { roughness: 0.95 }), wood = M('#9a6634', { roughness: 0.8 });
    // the hanging part: two cords and five rungs, a little slack between the rungs
    for (const x of [-0.075, 0.075]) put(g, new THREE.CylinderGeometry(0.009, 0.009, 0.34, 6), rope, x, -0.05, 0);
    for (let i = 0; i < 5; i++) { const y = 0.08 - i * 0.065; put(g, new THREE.CylinderGeometry(0.013, 0.013, 0.19, 8), wood, 0, y, 0, 0, 0, Math.PI / 2);
      for (const x of [-0.075, 0.075]) put(g, new THREE.TorusGeometry(0.014, 0.005, 5, 10), rope, x, y, 0, Math.PI / 2); }
    // the rolled-up rest at the top
    put(g, new THREE.CylinderGeometry(0.045, 0.045, 0.2, 14), wood, 0, 0.165, 0, 0, 0, Math.PI / 2);
    for (let i = 0; i < 3; i++) put(g, new THREE.TorusGeometry(0.05 + i * 0.008, 0.008, 6, 18), rope, -0.06 + i * 0.06, 0.165, 0, 0, Math.PI / 2);
    g.rotation.z = 0.12; return g;
  },
  lens: () => {
    const g = new THREE.Group(), b = brass();
    put(g, new THREE.TorusGeometry(0.13, 0.022, 8, 32), b);
    const l = put(g, new THREE.SphereGeometry(0.13, 24, 12), glassM('#dff6ff', 0.55)); l.scale.z = 0.22;
    for (let i = 0; i < 3; i++) put(g, new THREE.TorusGeometry(0.04 + i * 0.03, 0.003, 4, 28), glassM('#ffffff', 0.35), 0, 0, 0.025);
    put(g, new THREE.BoxGeometry(0.05, 0.03, 0.03), b, 0, -0.15, 0);
    return g;
  },
  n179_bulb: () => {
    const g = new THREE.Group();
    put(g, bulbGeo(), glassM('#d8d4c8', 0.6), 0, -0.02);
    put(g, new THREE.CylinderGeometry(0.004, 0.004, 0.07, 5), M('#3a3632'), 0, 0.09);   // (the burnt filament, dark)
    put(g, new THREE.SphereGeometry(0.05, 12, 8), M('#5a5048', { transparent: true, opacity: 0.35 }), 0, 0.12);   // (soot inside the glass)
    for (let i = 0; i < 4; i++) put(g, new THREE.CylinderGeometry(0.036, 0.036, 0.012, 14), steel(), 0, -0.005 - i * 0.016);
    put(g, new THREE.SphereGeometry(0.015, 8, 6), M('#3a3632'), 0, -0.07);
    return g;
  },
  w5n_bulb: () => {
    const g = new THREE.Group(), b = brass();
    const r = put(g, new THREE.SphereGeometry(0.09, 18, 12), M('#b8402a', { roughness: 0.6 }), 0, -0.02); r.scale.y = 1.2;   // (the rubber bulb)
    put(g, new THREE.CylinderGeometry(0.035, 0.05, 0.05, 14), b, 0, 0.1);
    put(g, new THREE.CylinderGeometry(0.014, 0.014, 0.1, 8), b, 0, 0.17);
    put(g, new THREE.CylinderGeometry(0.035, 0.035, 0.015, 16), b, 0, 0.23);
    return g;
  },
  clapper: () => {
    const g = new THREE.Group(), iron = M('#8a8a90', { metalness: 0.55, roughness: 0.4 });
    put(g, new THREE.CylinderGeometry(0.014, 0.018, 0.28, 10), iron, 0, 0.02);
    put(g, new THREE.SphereGeometry(0.055, 16, 12), iron, 0, -0.14);
    put(g, new THREE.TorusGeometry(0.03, 0.009, 6, 16), iron, 0, 0.18);
    g.rotation.z = 0.5; return g;
  },
  s231_crank: () => {
    const g = new THREE.Group(), iron = M('#8a8a90', { metalness: 0.55, roughness: 0.4 }), wood = M('#8a5a30', { roughness: 0.8 });
    put(g, new THREE.BoxGeometry(0.04, 0.04, 0.08), iron, -0.1, 0.06, 0);   // (the square socket)
    put(g, new THREE.BoxGeometry(0.22, 0.028, 0.03), iron, 0, 0.06, 0);   // (the arm)
    put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), iron, 0.1, 0.06, 0.04, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.022, 0.022, 0.09, 12), wood, 0.1, 0.06, 0.1, Math.PI / 2);   // (the handle)
    return g;
  },
  c17pipe: () => {
    const g = new THREE.Group(), c = copper();
    put(g, new THREE.CylinderGeometry(0.03, 0.03, 0.36, 16, 1, true), c);
    put(g, new THREE.CylinderGeometry(0.024, 0.024, 0.361, 16, 1, true), M('#3a2418', { side: THREE.BackSide }));
    for (const y of [-0.17, 0.17]) put(g, new THREE.TorusGeometry(0.03, 0.008, 6, 18), c, 0, y, 0, Math.PI / 2);
    g.rotation.z = 0.9; return g;
  },
  relay: () => {
    const g = new THREE.Group();
    put(g, new THREE.BoxGeometry(0.2, 0.03, 0.14), M('#2a2a2e', { roughness: 0.6 }), 0, -0.07);   // (the base)
    const coil = put(g, new THREE.CylinderGeometry(0.045, 0.045, 0.1, 18), copper(), -0.04, -0.005); coil.rotation.z = Math.PI / 2;
    for (let i = 0; i < 5; i++) put(g, new THREE.TorusGeometry(0.046, 0.004, 4, 18), M('#a85a28', { metalness: 0.6 }), -0.08 + i * 0.02, -0.005, 0, 0, Math.PI / 2);
    put(g, new THREE.BoxGeometry(0.09, 0.01, 0.03), steel(), 0.04, 0.05, 0, 0, 0, -0.25);   // (the armature)
    for (const x of [0.06, 0.085]) put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.04, 10), brass(), x, -0.04, 0.045);
    return g;
  },
  iso: () => {
    const g = new THREE.Group(), por = M('#f2ece0', { roughness: 0.25 });
    for (let i = 0; i < 4; i++) put(g, new THREE.CylinderGeometry(0.075 - i * 0.008, 0.08 - i * 0.008, 0.028, 18), por, 0, -0.07 + i * 0.05);
    put(g, new THREE.CylinderGeometry(0.03, 0.035, 0.22, 14), por, 0, 0);
    for (const y of [-0.13, 0.13]) put(g, new THREE.CylinderGeometry(0.02, 0.02, 0.04, 10), steel(), 0, y);
    return g;
  },
  b7: () => {
    const g = new THREE.Group(), b = brass();
    put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.12, 16), b);   // (the body)
    for (const s of [-1, 1]) put(g, new THREE.CylinderGeometry(0.025, 0.025, 0.08, 12), b, s * 0.09, -0.02, 0, 0, 0, Math.PI / 2);
    put(g, new THREE.CylinderGeometry(0.012, 0.012, 0.06, 8), b, 0, 0.09);
    put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.02, 20), b, 0, 0.13, 0, Math.PI / 2);   // (the gauge)
    put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.003, 20), M('#f4f0e0'), 0, 0.13, 0.011, Math.PI / 2);
    put(g, new THREE.BoxGeometry(0.004, 0.04, 0.002), M('#c8202a'), 0.01, 0.135, 0.014, 0, 0, -0.6);
    put(g, new THREE.BoxGeometry(0.11, 0.018, 0.018), M('#c8302a', { roughness: 0.45 }), 0.05, 0.03, 0.07, 0, 0.5, 0.3);   // (its line: "a red hand lever")
    return g;
  },
  spanner: () => {
    const g = new THREE.Group(), st = M('#c8d0d8', { metalness: 0.6, roughness: 0.28 });
    put(g, new THREE.BoxGeometry(0.03, 0.26, 0.014), st);
    for (const [y, s] of [[0.15, 1], [-0.15, -1]]) { const h = put(g, new THREE.TorusGeometry(0.035, 0.014, 6, 16, Math.PI * 1.4), st, 0, y, 0, 0, 0, s > 0 ? -Math.PI * 0.2 : Math.PI * 0.8); h.scale.z = 0.6; }
    g.rotation.z = 0.7; return g;
  },
  w4l_sack: () => {
    const g = new THREE.Group(), cl = M('#c8b088', { roughness: 0.95, flatShading: true });
    const b = put(g, new THREE.SphereGeometry(0.12, 12, 10), cl, 0, -0.03); b.scale.set(1, 1.15, 0.8);
    put(g, new THREE.CylinderGeometry(0.03, 0.06, 0.08, 10), cl, 0, 0.13);
    put(g, new THREE.TorusGeometry(0.035, 0.008, 5, 14), M('#8a3a2a'), 0, 0.12, 0, Math.PI / 2);   // (the tie)
    put(g, new THREE.BoxGeometry(0.1, 0.06, 0.004), M('#2f5a9a'), 0, -0.02, 0.098);   // (the post's blue patch)
    return g;
  },
  // (its line: "an old guitar case with RAPH burned into the lid")
  w4r_case: () => {
    const g = new THREE.Group(), lea = M('#5a3a22', { roughness: 0.7 }), dark = M('#3a2418', { roughness: 0.8 });
    const lo = put(g, new THREE.CylinderGeometry(0.11, 0.11, 0.07, 22), lea, 0, -0.09, 0, Math.PI / 2); lo.scale.x = 0.95;
    put(g, new THREE.CylinderGeometry(0.085, 0.085, 0.07, 22), lea, 0, 0.04, 0, Math.PI / 2);
    put(g, new THREE.BoxGeometry(0.06, 0.16, 0.06), lea, 0, 0.18, 0);   // (the neck)
    put(g, new THREE.BoxGeometry(0.08, 0.06, 0.062), lea, 0, 0.28, 0);   // (the head)
    put(g, new THREE.TorusGeometry(0.11, 0.006, 4, 24), dark, 0, -0.09, 0.036); put(g, new THREE.TorusGeometry(0.085, 0.006, 4, 24), dark, 0, 0.04, 0.036);
    put(g, new THREE.TorusGeometry(0.025, 0.007, 6, 12, Math.PI), dark, 0.11, -0.02, 0, 0, 0, -Math.PI / 2);   // (the handle)
    g.rotation.z = -0.35; return g;
  },
  w5t_tins: () => {
    const g = new THREE.Group(), tin = steel(), lab = ['#b08ad8', '#c8a8e8', '#9a74c8'];   // (its line: "lilac tins")
    [[-0.07, 0, 0], [0.07, 0, 0.02], [0, 0.1, 0.01]].forEach(([x, y, z], i) => {
      put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.09, 18), tin, x, y - 0.05, z);
      put(g, new THREE.CylinderGeometry(0.061, 0.061, 0.05, 18), M(lab[i], { roughness: 0.6 }), x, y - 0.05, z); });
    return g;
  },
  w5n_sleeve: () => {
    const g = new THREE.Group(), c = copper();
    put(g, new THREE.CylinderGeometry(0.06, 0.06, 0.16, 20, 1, true), c);
    put(g, new THREE.CylinderGeometry(0.05, 0.05, 0.161, 20, 1, true), M('#5a3420', { side: THREE.BackSide, metalness: 0.5 }));
    for (const y of [-0.06, 0.06]) put(g, new THREE.TorusGeometry(0.06, 0.006, 6, 20), c, 0, y, 0, Math.PI / 2);
    g.rotation.x = 0.5; return g;
  },
  t6_medal: () => { const g = LOOKS.medallion(); g.traverse((o) => { if (o.isMesh && o.geometry.type === 'CylinderGeometry') o.material = M('#3ac8b8', { metalness: 0.5, roughness: 0.3 }); }); return g; },   // (its line: "the turquoise medallion")
});
const TILT = { t163lever: 0.6, l165_spanner: 0.5, fr_spade: 0.7, l165_token: 0.1, fticket: -0.2, lance: 1.0, pocketset: -0.2, fork: 0.5, line: 0.7, heatflask: 0.3, coldflask: 0.3, coldlance: 1.0, forkset: 0.5, ticket: -0.2, sword: 0.9, shovel: 0.8, pulse: 0.7, blowgun: 1.0, blowtron: 1.0, laser: 1.2, darts: 0.6, permit: -0.25, pipemap: -0.25, leaflet: -0.2, plan: -0.25, key: 0.5, pliers: 0.4 };
// an item's look: its own when it has one, otherwise its painted icon's (inventory.js icon kinds)
const BY_ID = { pstrip: 'strip', tstrip: 'strip', lidkey: 'key', okey: 'key', valvekey: 'key', stamp: 'permit', evacplan: 'plan', plans: 'plan', petition: 'permit', notebook: 'leaflet',
  kashes: 'coin', clovers: 'clover', crystals: 'crystal', kscreen: 'cloth', relay: 'cog', survey: 'pipemap', pcell: 'crystal', darts10: 'darts', t163ticket: 'ticket' };   // (darts10: the gadget shop's ten darts; without it the cog, a tester 5.12)
const BY_ICON = { map: 'pipemap', stamp: 'permit', part: 'cog', crystal: 'crystal' };
if (ITEMLOOKS) {
  Object.assign(LOOKS, LOOKS2212); TILT.laser = 0.3;   // (its own look lies on its side already)
  // the hop-pack without its unlit flames (they doubled its measure: it stood small and high in its frame), its back to the view
  LOOKS.jetpack = () => { const g = new THREE.Group(), p = jetpackModel(); for (const f of p.userData.flames) f.removeFromParent(); p.rotation.y = Math.PI; g.add(p); return g; };
}
export function lookOf(id, icon) { return LOOKS[id] ? id : BY_ID[id] || BY_ICON[icon] || (LOOKS[icon] ? icon : 'cog'); }
export const lookIds = () => Object.keys(LOOKS);   // (tests)
export const hasLook = (k) => !!LOOKS[k];

// ------------------------------------------------------------------ the stage
class ItemStage {
  constructor() { this.models = new Map(); this.thumbs = new Map(); this.r = null; this.failed = false; this.spins = []; this.acc = 1; }
  get live() { return !!this.r; }
  // the offscreen renderer, its little scene and lights (once, on first use)
  init() {
    if (this.r || this.failed) return !!this.r;
    try {
      const r = (this.r = new THREE.WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' }));
      r.setPixelRatio(1); r.setSize(SIZE, SIZE, false);
      r.outputColorSpace = THREE.SRGBColorSpace; r.toneMapping = THREE.NeutralToneMapping; r.setClearColor(0x000000, 0);
    } catch { this.r = null; this.failed = true; return false; }
    const s = (this.scene = new THREE.Scene());
    s.add(new THREE.HemisphereLight('#e8f0ff', '#5a4a3a', 1.5));
    const key = new THREE.DirectionalLight('#fff1dc', 2.6); key.position.set(-1.2, 2, 2); s.add(key);
    const rim = new THREE.DirectionalLight('#a8d4ff', 1.3); rim.position.set(1.5, 1, -2); s.add(rim);
    this.cam = new THREE.PerspectiveCamera(26, 1, 0.01, 20);
    this.pivot = new THREE.Group(); s.add(this.pivot);
    return true;
  }
  // a look's model, centred on the turning axis and scaled to a unit sphere
  model(look) {
    if (this.models.has(look)) return this.models.get(look);
    const inner = (LOOKS[look] || LOOKS.cog)();
    inner.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = false; } });
    const holder = new THREE.Group(); holder.rotation.z = TILT[look] || 0; holder.add(inner);
    holder.updateMatrixWorld(true);
    const box = new THREE.Box3().setFromObject(holder), c = box.getCenter(new THREE.Vector3());
    const r = Math.max(1e-3, box.getSize(new THREE.Vector3()).length() / 2);
    holder.position.set(-c.x / r, -c.y / r, -c.z / r); holder.scale.setScalar(1 / r);
    const m = new THREE.Group(); m.add(holder);
    this.models.set(look, m);
    return m;
  }
  // draws a look at an angle into a 2D canvas (its own size)
  draw(look, angle, canvas) {
    if (!this.init() || !canvas) return false;
    const m = this.model(look);
    if (this.pivot.children[0] !== m) { this.pivot.clear(); this.pivot.add(m); }
    m.rotation.y = angle;
    const d = 1.04 / Math.sin(THREE.MathUtils.degToRad(this.cam.fov / 2));
    this.cam.position.set(0, Math.sin(PITCH) * d, Math.cos(PITCH) * d); this.cam.lookAt(0, 0, 0);
    this.r.render(this.scene, this.cam);
    const x = canvas.getContext('2d');
    x.clearRect(0, 0, canvas.width, canvas.height);
    x.drawImage(this.r.domElement, 0, 0, canvas.width, canvas.height);
    return true;
  }
  // a still picture of a look (a three-quarter view), as an image URL; null when WebGL is unavailable
  thumb(look, px = 128) {
    const k = look + '@' + px;
    if (this.thumbs.has(k)) return this.thumbs.get(k);
    const c = document.createElement('canvas'); c.width = c.height = px;
    const url = this.draw(look, -0.6, c) ? c.toDataURL() : null;
    this.thumbs.set(k, url);
    return url;
  }
  // the turning pictures on screen now: [{ canvas, look, rate }] (set by the open screen; null when it closes). Each look
  // keeps its angle between screens (LBA2 keeps each object's own angle, BetaObj); the same look in two canvases (the
  // selected slot and the large view) is rendered once and copied.
  spin(list) { this.spins = list || []; this.acc = 1; this.tick(0); }
  // called by the game only in the screens that pause the world (inventory, shop, found object)
  tick(dt) {
    if (!this.spins.length) return;
    const A = (this.angles ||= {}), moved = new Set();
    for (const s of this.spins) if (!moved.has(s.look)) { moved.add(s.look); A[s.look] = (A[s.look] ?? -0.6) + (s.rate ?? TURN.inventory) * dt; }
    this.acc += dt;
    if (this.acc < 1 / 30) return;
    this.acc = 0;
    const done = new Map();
    for (const s of this.spins) {
      if (!s.canvas?.isConnected) continue;
      const src = done.get(s.look);
      if (src) { const x = s.canvas.getContext('2d'); x.clearRect(0, 0, s.canvas.width, s.canvas.height); x.drawImage(src, 0, 0, s.canvas.width, s.canvas.height); continue; }
      if (this.draw(s.look, A[s.look], s.canvas)) done.set(s.look, s.canvas);
    }
  }
}
export const stage = new ItemStage();
