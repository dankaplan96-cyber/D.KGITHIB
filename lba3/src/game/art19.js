// CH19 (docs/lba-maturity/CH19.md): every piece of chapter 19 by name, the one place to swap the art.
// ch19Piece(name): the local agent's PART-B batch 2 export, assets/poly/partb19.json, read by piece name when PARTB19 is
// on; until then each name has a stand-in built here from the game's own shapes and materials. PARTB19 is off until the
// file is in assets/poly (then set ON below to true): nothing is fetched before, so no missing file is ever asked for;
// `?partb19=1` tries it early. The ember glow is the materials' emissive colour only: no light, no extra pass.
// A leaf module (three, props, kitpack): tools.js (the flask in hand) and ember19.js (the ember-born) read it.
import * as THREE from 'three';
import { makeKit } from './kitpack.js';
import { Kit, toyBoat, cyl, torus, sphere, MAT } from './props.js';

const ON = false;
// The names the export is asked for (CH19.md lists them for the local agent): spark, sparkGlass, sparkShards,
// furnaceBody, furnaceVent, heatColumn, coldFlask, sprayCone, couplingRing, keshStamp, ledger, toyBoat19.
export const PARTB19 = ON || (typeof location !== 'undefined' && /[?&]partb19=1\b/.test(location.search));
const KIT19 = makeKit('assets/poly/partb19.json', 'partb19');
let LOADED = false;
export function loadPartB19() { if (!PARTB19 || LOADED) return Promise.resolve(null); LOADED = true; return KIT19.load().catch(() => null); }
const std = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.6, ...o });
const mesh = (geo, mat, x = 0, y = 0, z = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.castShadow = false; m.receiveShadow = false; return m; };
const STAND = {
  // the heat column: a fat heat post (the town's teal and brass), its cup lit
  heatColumn() {
    const g = new THREE.Group(), teal = std('#2c7f86', { metalness: 0.35, roughness: 0.45 }), brass = std('#c89a3c', { metalness: 0.6, roughness: 0.35 });
    g.add(mesh(cyl(0.42, 0.5, 0.3, 12), teal, 0, 0.15, 0), mesh(cyl(0.22, 0.22, 2.4, 12), teal, 0, 1.5, 0));
    for (const y of [0.45, 1.4, 2.4]) g.add(mesh(cyl(0.29, 0.29, 0.12, 14), brass, 0, y, 0));
    const cup = mesh(cyl(0.4, 0.22, 0.3, 12, true), brass, 0, 2.82, 0); cup.material.side = THREE.DoubleSide; g.add(cup);
    const glow = mesh(sphere(0.2, 10, 8), std('#6a4a3a', { emissive: '#ff9a3c', emissiveIntensity: 1.2, roughness: 0.25 }), 0, 2.85, 0); g.add(glow);
    g.userData.glow = glow.material;
    return g;
  },
  // the Furnace's body: a squat, cracked kiln of dark slag round the column's foot; its cracks glow (one emissive)
  furnaceBody() {
    const g = new THREE.Group();
    const slag = std('#3a2a26', { emissive: '#ff4a10', emissiveIntensity: 0.35, roughness: 0.85, flatShading: true });
    const pts = [[0.0, 0], [1.0, 0], [1.12, 0.35], [1.05, 0.95], [0.82, 1.5], [0.42, 1.85], [0.24, 1.95]].map(([x, y]) => new THREE.Vector2(x, y));
    g.add(mesh(new THREE.LatheGeometry(pts, 9), slag));
    g.userData.mat = slag;
    return g;
  },
  // one vent plate: an iron ring round a grille that glows with the vent's heat (its own material: each vent its state)
  furnaceVent() {
    const g = new THREE.Group(), core = std('#4a2a1a', { emissive: '#ff7a2a', emissiveIntensity: 0.6, roughness: 0.3 });
    const plate = mesh(cyl(0.3, 0.3, 0.1, 14), core); plate.rotation.x = Math.PI / 2; g.add(plate);
    const rim = mesh(torus(0.31, 0.045, 6, 16), std('#2a2a2e', { metalness: 0.6, roughness: 0.4 })); g.add(rim);
    g.userData.mat = core;
    return g;
  },
  // the cargo coupling ring: a heavy iron ring with two small stamped plates (the same stamp twice)
  couplingRing() {
    const g = new THREE.Group(), iron = MAT.iron();
    const r = mesh(torus(0.16, 0.035, 6, 18), iron); r.rotation.x = Math.PI / 2; r.position.y = 0.035; g.add(r);
    const brass = std('#c89a3c', { metalness: 0.6, roughness: 0.35 });
    for (const a of [0.4, 2.2]) { const p = mesh(new THREE.BoxGeometry(0.06, 0.012, 0.045), brass, Math.sin(a) * 0.16, 0.075, Math.cos(a) * 0.16); p.rotation.y = a; g.add(p); }
    return g;
  },
  // the Cold Flask in hand: a pale enamel bottle (the water office's sample flask), a brass pump head and nozzle, a
  // frosted window that shows the charges left (userData.cell: its emissive, tools.js). Hand space: -y along the forearm
  coldFlask() {
    const g = new THREE.Group();
    const enamel = std('#d8ecf2', { roughness: 0.35, metalness: 0.1 }), brass = std('#e0b25a', { metalness: 0.7, roughness: 0.32 }), band = std('#2f7a84', { roughness: 0.6 });
    const prof = [[0.001, 0], [0.052, 0.006], [0.062, 0.05], [0.06, 0.12], [0.036, 0.155], [0.016, 0.168], [0.001, 0.17]].map(([r, y]) => new THREE.Vector2(r, y));
    const add = (geo, mat, x, y, z, rx = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.rotation.x = rx; m.castShadow = true; g.add(m); return m; };
    add(cyl(0.016, 0.016, 0.05, 8), brass, 0, 0.01, 0);
    add(new THREE.LatheGeometry(prof, 14), enamel, 0, -0.024, 0, Math.PI);
    add(cyl(0.064, 0.064, 0.026, 14), band, 0, -0.1, 0);
    add(cyl(0.012, 0.018, 0.07, 8), brass, 0, -0.225, 0);
    add(cyl(0.006, 0.006, 0.06, 6), brass, 0, -0.25, 0.03, Math.PI / 2);
    const cell = add(new THREE.BoxGeometry(0.034, 0.05, 0.01), std('#bfeaff', { emissive: '#4ab8e8', emissiveIntensity: 0, roughness: 0.15 }), 0, -0.06, 0.06);
    g.userData.cell = cell;
    g.rotation.x = -0.1;
    return g;
  },
  // Arthur's sail boat (the game's own toy boat, props.js)
  toyBoat19() { const g = new THREE.Group(), k = new Kit(g); k.at(0, 0, 0, 0, () => toyBoat(k)); k.flush(); return g; },
};
export function ch19Piece(name) {
  if (PARTB19) { const p = KIT19.piece(name); if (p) { p.userData.partb19 = true; return p; } }
  return STAND[name] ? STAND[name]() : null;
}

