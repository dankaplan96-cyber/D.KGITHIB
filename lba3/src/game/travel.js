// Travel between the regions (CONNECT). Two planets, kept apart:
//   Twinsun  — Citadel, Desert Island, the Hamalayi: the ferry (Citadel's harbour ⇄ Desert Island's pier) and the
//              glider (the fields on Citadel's plateau, by Desert Island's beach and in the Hamalayi foothills).
//   Zeelich  — the terminal island (Zeelich's spaceport) and its islands (src/game/zislands.js): Esmer shuttles
//              between them only.
//   Between the planets only the spaceship: Citadel Spaceport ⇄ Zeelich Spaceport. No Twinsun stop on Zeelich, no
//              Zeelich island in Citadel's menu.
// Every travel point is a place: a dressed dock, pad or field with a board naming where it goes. A route opens with
// its chapter and everything is open after the main story. The story's own crossings between the planets are by
// spaceship too (PLANET-1: chapters 2→3, 3→4, 8→9 by the project's ships, chapter 10 by this network's spaceship).
//
// CONTRACT
//   buildTravel(game) → game.travel = { points, routes }   (props and colliders added to the regions)
//   travelPointAt(game, consider, dist)                    interactables (story/islands.js)
//   destinations(game, point) → [{ point, mode }] open from a point; travelTo(game, point, from) (from: the point he
//                                                          took the craft at: its journey film, src/game/travelfilm.js)
//   game.travel.vehicles[pointId]                          the craft parked at a point (the films fly its twin)
//   regionOf(game) → 'citadel' | 'desert' | 'hamalayi' | 'zeelich' | 'isle_<name>' (indoors: the region outside)
//   planetOf(region) → 'twinsun' | 'zeelich';  PLANETS {twinsun: [...], zeelich: [...]}
import * as THREE from 'three';
import { esmerShuttle } from './shuttle.js';
import { buildGlider } from './valveroom.js';
import { ISLES, BOARD_NAME, hasIsland } from './zislands.js';
import { DESERT, DESERT_DOCK } from './desert.js';
import { DOCK, FERRY_STOP, D5, FERRY_D5 } from './desert1812/harbour.js';   // (DESERT-1812 D0: the island's ferry and glider points from their places)
import { GLIDER, GLIDER_LINE } from './desert1812/glider.js';
import { HAMALAYI_FIELD } from './hamalayi.js';
import { ZEELICH } from './zeelich.js';
import { buildZTerminalOutside, ZPORT_TERMINAL, zportSaneSpot, PORT312, PORT312_DZ } from './zterminal.js';
import { ORDER } from './story/index.js';
import { ctex, cached, bbox, cyl, lathe, pm, tm, brassM, Batch, compose } from './kit.js';
import { SIGNFACE512_OLD, POLE512_OLD } from './signface512.js';   // (SIGNFACE-512: a board on its posts reads from both sides; POLE-512: its posts end in its roof)
import { SWEEP318 } from '../engine/sweep318.js';
import { t } from './i18n.js';
import { playJourney, FILMS } from './travelfilm.js';
import './text/islands.js';
import { doorOf, regionOf as homeRegionOf } from './ihomes.js';
import { HARBOR_PAD } from './ballastra/harbor.js';
import { P68, P68_ANY, P68_PIER } from './principal68.js';   // (#68, ORDER-89: Principal Island's blockout, ?principal68=1)
import { repaintSmallFerry } from './ferrylivery.js';   // (FERRYTICKET-2112: the moored ferry in the harbour line's paint; ?ferryticket=old)

// (EXP-2: Ballastra, the expansion's world: Float Harbor, the Arch District and the Water Gardens; by spaceship only)
export const PLANETS = { twinsun: ['citadel', 'desert', 'hamalayi'], zeelich: ['zeelich', ...ISLES.map((n) => 'isle_' + n)], ballastra: ['ballastra', 'bl_arches', 'bl_gardens'] };
export const planetOf = (region) => (PLANETS.zeelich.includes(region) ? 'zeelich' : PLANETS.ballastra.includes(region) ? 'ballastra' : 'twinsun');
// interiors and the regions they open from (the rest of the interiors are on Citadel)
const INSIDE = { workshop: 'zeelich', upper: 'zeelich', council: 'zeelich', archive: 'zeelich', zterminal: 'zeelich', condA: 'desert', condB: 'desert', butemple: 'desert', bumaze: 'desert', bu_ship: 'desert', bu_craft: 'desert', bu_well: 'desert', school: 'desert', esmerbase: 'desert', esmerdorm: 'desert', esmerlobby: 'desert', esmerhangar: 'desert', obsv: 'hamalayi' };
INSIDE.ham_hall = 'hamalayi';
INSIDE.zcell = 'zeelich';   // (VESK-CELL: the council house's holding room, after the ending)   // (HAMALAYI-LIFE: the monastery's hall, hamrooms.js)
Object.assign(INSIDE, { wm_landing: 'isle_platform', wm_gallery: 'isle_platform', wm_blow: 'isle_platform' });   // (WAVE6 H-16: the deep seam, under the Platform)
Object.assign(INSIDE, { bl_shed: 'ballastra', bl_oren: 'bl_arches', bl_mags: 'bl_arches', bl_pump: 'bl_arches', bl_tunnel: 'bl_gardens', bl_kiln: 'bl_gardens' });   // (EXP-2: Ballastra's rooms)
// (WAVE6 second round: every interior whose door stands outside Citadel answers its own region, not 'citadel': Otringal's
//  bar and hotel, the Dark Monk's temple on Celebration, Zeelich's homes, EXP-3's two Ballastra rooms)
Object.assign(INSIDE, { otrbar: 'isle_otringal', otrhotel: 'isle_otringal', celtemple: 'isle_celebration', zh_pelleck: 'zeelich', zh_nara: 'zeelich', zh_oku: 'zeelich', zh_bakery: 'zeelich', bl_cradles: 'bl_arches', bl_house: 'bl_gardens' });
Object.assign(INSIDE, { p68_tavern: 'p68', p68_library: 'p68', p68_lock: 'p68', p68_embassy: 'p68', p68_hq: 'p68' });   // (#68: Principal Island's two rooms)
if (P68) PLANETS.twinsun.push('p68');   // (only with the switch: the island is on Twinsun's globe)
Object.assign(INSIDE, { kc_pump: 'isle_otringal', kc_goats: 'hamalayi', kc_mill: 'zeelich' });   // (KEYS-CLOVER: the small-key rooms; FunFrock's passage is Citadel's)
let lastOut = 'citadel', lastPos = null;
export function regionOf(game) {
  const R = game.room;
  if (!R) { lastOut = 'citadel'; lastPos = { x: game.hero.pos.x, z: game.hero.pos.z }; return 'citadel'; }
  if (R.outdoor) { lastOut = R.id; lastPos = { x: game.hero.pos.x, z: game.hero.pos.z }; return R.id; }
  if (R.id.startsWith('c3')) return lastOut;   // (under the shell: the map shows where he went down)
  if (R.id.startsWith('ih_') && doorOf(R.id)) return homeRegionOf(doorOf(R.id));   // (ISLE-HOMES: a house's room is in its door's region, not on Citadel)
  return INSIDE[R.id] || (R.id in INSIDE ? lastOut : 'citadel');
}
export const lastOutdoorPos = () => lastPos;

// ================================================================== the travel points
// (world coordinates; Zeelich's spaceport is ours: a deck over the clouds off the terminal island's south shore)
// (P83: the terminal stands across the bridge's end, zterminal.js ZPORT_TERMINAL: the bridge runs into its north face at
//  z 31, its gate opens on the deck at z 36; he steps off a ship 1.4 m before the gate, facing it: `land`)
const ZPORT_OLD = { x0: -14, x1: 6, z0: 33, z1: 51, bridge: { x: -4, z0: 26.0, z1: 33, hw: 1.8 }, pad: { x: -4, z: 44 }, land: 37.4, shipR: 4.4 };
// (PORT-312: the pad and the deck's south end 4 m further out, so the strip from the gate to the hull is about 7 m wide,
//  Citadel's; he still lands 1.4 m before the gate, facing it. ?port312=old: ZPORT_OLD)
const ZPORT = PORT312 ? { ...ZPORT_OLD, z1: ZPORT_OLD.z1 + PORT312_DZ, pad: { x: -4, z: ZPORT_OLD.pad.z + PORT312_DZ } } : ZPORT_OLD;
// (PORT-312: the arrival film's step-off starts 5.1 m from the pad's middle, at the drawn hull's rim, as it did with the
//  pad at z 44 (1.5 m behind the landing): travelfilm.js arriveFilm, the point's stepOff. ?port312=old: none, 1.5 m)
const ZPORT_STEPOFF = PORT312 ? +(ZPORT.pad.z - ZPORT.land - 5.1).toFixed(2) : undefined;
// (HARBOUR-ONE: the Citadel ferry board faces east, toward the quay and the way from town, where the play camera looks
// from: facing the pier, only its blank back was ever seen; same place, same collider (an unturned box))
const CIT = { ferry: { x: -115.5, z: 43, board: [-112.2, 40.6, Math.PI / 2], land: { x: -113.6, z: 44.2, a: -Math.PI / 2 } },
  glider: { x: -107, z: -64, plane: [-111.5, -62.5, 0.2], board: [-102.6, -61.4, -2.2], sock: [-103.5, -67.5], land: { x: -105.2, z: -64.6, a: -Math.PI / 2 } } };
// (DESERT-1812 D0: the island's, from its places (world coordinates): the ferry's point and board from the pier's dock
//  (desert1812/harbour.js FERRY_STOP), the glider's from its field (desert1812/glider.js GLIDER_LINE))
const DES = (() => {
  const fx = DESERT.x + DOCK.x, fz = DESERT.z + DOCK.z, F = FERRY_STOP, gx = DESERT.x + GLIDER.x, gz = DESERT.z + GLIDER.z, G = GLIDER_LINE;
  return {
    ferry: D5 ? { x: DESERT.x + FERRY_D5.x, z: DESERT.z + FERRY_D5.z, board: [DESERT.x + FERRY_D5.board[0], DESERT.z + FERRY_D5.board[1], FERRY_D5.board[2]], land: null }   // (DESERT-1812 D5: at the inner quay's root, where the way from town comes onto it)
      : { x: fx + F.dx, z: fz + F.dz, board: [fx + F.board[0], fz + F.board[1], F.board[2]], land: null },
    glider: { x: gx + G.dx, z: gz + G.dz, plane: [gx + G.plane[0], gz + G.plane[1], G.plane[2]], board: [gx + G.board[0], gz + G.board[1], G.board[2]], sock: [gx + G.sock[0], gz + G.sock[1]],
      land: { x: gx + G.land.dx, z: gz + G.land.dz, a: G.land.a } },
  };
})();

function boardMesh(parent, x, y, z, ry, { title, lines, frame = '#2f6a9a', bg = '#1e3550', ink = '#e8c040' }) {
  const key = 'tboard|' + title + '|' + lines.join('|');
  const tex = ctex(key, 512, 352, (c, W, H) => {
    c.fillStyle = bg; c.fillRect(0, 0, W, H); c.strokeStyle = ink; c.lineWidth = 8; c.strokeRect(6, 6, W - 12, H - 12);
    c.fillStyle = ink; c.font = 'bold 38px sans-serif'; c.textAlign = 'center'; c.fillText(title, W / 2, 56);
    c.fillStyle = 'rgba(232,192,64,0.5)'; c.fillRect(30, 76, W - 60, 3);
    c.font = 'bold 30px monospace'; c.textAlign = 'left';
    lines.forEach((l, i) => { c.fillStyle = i % 2 ? '#bfe9ff' : '#f4efe2'; c.fillText(l, 34, 124 + i * 46); });
  }, false);
  const g = new THREE.Group(); g.position.set(x, y, z); g.rotation.y = ry; parent.add(g);
  const add = (geo, m, px, py, pz, rx = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.rotation.x = rx; o.castShadow = true; g.add(o); return o; };
  const post = pm(frame, 0.5);
  // (POLE-512: the roof below is tipped 0.22 at 2.62 m, 7 cm thick; over the posts (z -0.09 to 0.03) its underside is at
  //  2.582-2.609 m and its top at 2.65-2.677 m. The posts ran to 2.8 m, 13 cm up through it, bare; they now end at 2.61 m,
  //  inside the roof all round. ?pole512=old: 2.8 m)
  const PH = POLE512_OLD ? 2.8 : 2.61;
  for (const s of [-1, 1]) add(cached('tbpost' + PH, () => bbox(0.12, PH, 0.12, 0.02)), post, s * 0.95, PH / 2, -0.03);
  // (SWEEP-318: the frame's back was in the posts' back plane where it crosses them (seen flickering at the Kesh pier);
  //  4 mm forward, its front still behind the face)
  add(cached('tbframe', () => bbox(2.05, 1.45, 0.08, 0.02)), pm('#5a3a22', 0.7), 0, 1.75, SWEEP318 ? -0.046 : -0.05);
  // (SIGNFACE-512: every one of these boards stands free on its two posts with ways in on both sides — the Citadel ferry
  //  board between the quay and the way from town, Zeelich's port board between the terminal's door and the shore —, so
  //  the face is painted on its back too: one geometry, the same material, no draw call more. The back face is 1 cm off
  //  the frame's back and between the posts. ?signface512=old: the front alone)
  const faceGeo = SIGNFACE512_OLD ? cached('tbface', () => new THREE.PlaneGeometry(1.9, 1.3))
    : cached('tbface2', () => compose([[new THREE.PlaneGeometry(1.9, 1.3), 0, 0, 0], [new THREE.PlaneGeometry(1.76, 1.3), 0, 0, (SWEEP318 ? -0.086 : -0.09) - 0.01, 0, Math.PI, 0]]));
  add(faceGeo, new THREE.MeshStandardMaterial({ map: tex, emissive: '#ffffff', emissiveMap: tex, emissiveIntensity: 0.12, roughness: 0.75 }), 0, 1.75, 0.0);
  add(cached('tbroof', () => bbox(2.4, 0.07, 0.55, 0.02)), pm('#c8643a', 0.8), 0, 2.62, 0.02, 0.22);
  return g;
}
function windsock(parent, x, y, z) {
  const g = new THREE.Group(); g.position.set(x, y, z); parent.add(g);
  const mk = (geo, m, px, py, pz) => { const o = new THREE.Mesh(geo, m); o.position.set(px, py, pz); o.castShadow = true; g.add(o); return o; };
  mk(cached('tsockpole', () => cyl(0.06, 0.08, 4.2, 8)), pm('#e8e0d0', 0.5), 0, 2.1, 0);
  const sock = new THREE.Group(); sock.position.set(0, 4.05, 0); g.add(sock);
  const cone = new THREE.Mesh(cached('tsock', () => lathe([[0.32, 0], [0.24, 0.6], [0.17, 1.2], [0.12, 1.7]], 10).rotateZ(-Math.PI / 2)), new THREE.MeshStandardMaterial({ color: '#e8602a', roughness: 0.8, side: THREE.DoubleSide }));
  sock.add(cone);
  return (dt, tm2) => { sock.rotation.y = 0.6 + Math.sin(tm2 * 0.3) * 0.35; cone.rotation.z = -0.15 + Math.sin(tm2 * 1.7) * 0.06; };
}
// a ring of painted stones marking a landing field
// (OVERLAP-SWEEP: gy, the ground in the parent's frame: each stone on the lowest ground under its corners, 2 cm into it; at
//  one height for the ring they stood up to 18 cm over the plateau's slope and sank into it on the other side)
function fieldRing(parent, x, y, z, r, gy = null) {
  const B = new Batch(parent), m = pm('#f4efe2', 0.85);
  for (let k = 0; k < 14; k++) {
    const a = (k / 14) * Math.PI * 2, sx = x + Math.sin(a) * r, sz = z + Math.cos(a) * r;
    let sy = y + 0.06;
    if (gy) { let lo = Infinity; for (const [u, v] of [[-0.25, -0.16], [0.25, -0.16], [-0.25, 0.16], [0.25, 0.16]]) lo = Math.min(lo, gy(sx + Math.cos(a) * u + Math.sin(a) * v, sz - Math.sin(a) * u + Math.cos(a) * v)); if (Number.isFinite(lo)) sy = lo + 0.07; }
    B.add(cached('tring', () => bbox(0.5, 0.18, 0.32, 0.06)), m, sx, sy, sz, 0, a);
  }
  B.build();
}

export function buildTravel(game) {
  const G = game, W = G.world, P = G.physics, points = {}, routes = [];
  G.travel = { points, routes, done: new Set(), vehicles: {}, films: FILMS };   // (vehicles: the craft parked at a point, for the journey films)
  const updaters = W.updaters;
  const gy = (x, z) => P.groundAt(x, z, 60);
  const pt = (id, o) => (points[id] = { id, ...o });

  // ---- Twinsun: Citadel's harbour (the ferry), its glider field on the plateau, the spaceport
  if (W.spaceport) pt('citadel_port', { region: 'citadel', mode: 'ship', x: W.spaceport.pad.x, z: W.spaceport.pad.z, r: 5.0, landing: W.spaceport.landing, name: 'tr_citadel_port' });
  {
    const f = CIT.ferry; pt('citadel_ferry', { region: 'citadel', mode: 'ferry', x: f.x, z: f.z, r: 3.2, landing: f.land, name: 'tr_citadel_harbour' });
    boardMesh(W.root, f.board[0], gy(f.board[0], f.board[1]), f.board[1], f.board[2], { title: 'FERRY', lines: ['DESERT ISLAND', 'FROM THIS QUAY'], frame: '#6e5238' });   // (HARBOUR-ONE: timber posts, as the quay's; they were blue)
    P.add({ type: 'box', x: f.board[0], z: f.board[1], hw: 0.15, hd: 1.1, top: gy(f.board[0], f.board[1]) + 2.7, noStand: true });
    const g = CIT.glider; pt('citadel_glider', { region: 'citadel', mode: 'glider', x: g.x, z: g.z, r: 4.0, landing: g.land, name: 'tr_citadel_field' });
    const pl = buildGlider(); pl.position.set(g.plane[0], gy(g.plane[0], g.plane[1]), g.plane[1]); pl.rotation.y = g.plane[2]; W.root.add(pl); G.travel.vehicles.citadel_glider = pl;
    P.add({ type: 'box', x: g.plane[0], z: g.plane[1], hw: 0.9, hd: 2.9, rot: g.plane[2], top: gy(g.plane[0], g.plane[1]) + 1.7, noStand: true });
    boardMesh(W.root, g.board[0], gy(g.board[0], g.board[1]), g.board[1], g.board[2], { title: 'GLIDER FIELD', lines: ['DESERT ISLAND', 'THE HAMALAYI'] });
    P.add({ type: 'box', x: g.board[0], z: g.board[1], hw: 1.1, hd: 0.15, rot: g.board[2], top: gy(g.board[0], g.board[1]) + 2.7, noStand: true });
    updaters.push(windsock(W.root, g.sock[0], gy(g.sock[0], g.sock[1]), g.sock[1]));
    P.add({ type: 'cyl', x: g.sock[0], z: g.sock[1], r: 0.15, top: gy(g.sock[0], g.sock[1]) + 4, noStand: true });
    fieldRing(W.root, g.x, gy(g.x, g.z), g.z, 5.2, (x, z) => P.terrain.heightAt(x, z));
  }
  // ---- the other regions' points (LAZY-REGIONS: the regions are built when first needed, src/game/regions.js). Each
  // point is here from the start, in the same order; what is known before its region is built is filled in now (the
  // ferry and glider stops, Zeelich's spaceport); the rest (Zeelich's shuttle pad, the islands' pads) is read from the
  // built region, so reading it builds the region. travelRegion() dresses a region and fills its points once built.
  const later = (p) => { for (const k of ['x', 'z', 'landing']) if (!(k in p)) Object.defineProperty(p, k, { configurable: true, enumerable: true, get() { G.rooms[p.region]; return Object.getOwnPropertyDescriptor(p, k)?.get ? undefined : p[k]; } }); return p; };
  { const f = DES.ferry; pt('desert_ferry', { region: 'desert', mode: 'ferry', x: f.x, z: f.z, r: 3.4, landing: { ...DESERT_DOCK }, name: D5 ? 'tr_desert_quay' : 'tr_desert_pier' }); }
  { const g = DES.glider; pt('desert_glider', { region: 'desert', mode: 'glider', x: g.x, z: g.z, r: 4.0, landing: g.land, name: 'tr_desert_field' }); }
  { const F = HAMALAYI_FIELD; pt('hamalayi_glider', { region: 'hamalayi', mode: 'glider', x: F.glider.x, z: F.glider.z, r: 4.5, landing: { ...F.landing }, name: 'tr_hamalayi_field' }); }
  { const o = ZEELICH, p = ZPORT.pad; pt('zeelich_port', { region: 'zeelich', mode: 'ship', x: o.x + p.x, z: o.z + p.z, r: 6.4, landing: { x: o.x + p.x, z: o.z + ZPORT.land, a: Math.PI }, ...(ZPORT_STEPOFF ? { stepOff: ZPORT_STEPOFF } : {}), name: 'tr_zeelich_port' }); }
  later(pt('zeelich_shuttle', { region: 'zeelich', mode: 'shuttle', r: 5.0, name: 'isle_zeelich' }));
  // (EXP-2: Float Harbor's pad on Ballastra, the freighter's stop; its region is built when he first lands there)
  if (P68) pt('p68_pier', { region: 'p68', mode: 'ferry', x: P68_PIER.x, z: P68_PIER.z, r: 3.4, landing: { ...P68_PIER.landing }, name: 'tr_p68_pier' });   // (#68: Port-Belooga's pier)
  pt('ballastra_port', { region: 'ballastra', mode: 'ship', x: HARBOR_PAD.x, z: HARBOR_PAD.z, r: 6.4, landing: { ...HARBOR_PAD.landing }, name: 'tr_ballastra_port' });
  for (const n of ISLES) if (hasIsland(n)) later(pt('isle_' + n, { region: 'isle_' + n, mode: 'shuttle', r: 5.0, name: 'isle_' + n }));
  for (const id of ['desert', 'hamalayi', 'zeelich', ...ISLES.map((n) => 'isle_' + n)]) if (G.regions?.built(id)) travelRegion(G, id);

  // ---- the routes and their gates
  const reached = (key) => (story) => story.index >= ORDER.indexOf(key);
  const edge = (a, b, mode, gate) => { if (points[a] && points[b]) routes.push({ a, b, mode, gate }); };
  const story = G.story;
  edge('citadel_ferry', 'desert_ferry', 'ferry', (s) => reached('dig')(s) && s.cur.key !== 'steam');   // (in ch. 5 the project has taken the ferry)
  if (P68) edge('citadel_ferry', 'p68_pier', 'ferry', (s) => P68_ANY || reached('evacuation')(s) || String(s.game?.room?.id || '').startsWith('p68'));   // (and always back from the island: no one is stranded there)   // (#68, ORDER-91: from chapter 8 on, the families' refuge; ?principal68=any: any chapter, for a review)
  edge('desert_glider', 'hamalayi_glider', 'glider', reached('pass'));
  edge('hamalayi_glider', 'citadel_glider', 'glider', reached('evacuation'));
  edge('desert_glider', 'citadel_glider', 'glider', reached('evacuation'));
  edge('citadel_port', 'zeelich_port', 'ship', reached('dig'));
  // (EXP-2: Ballastra by spaceship, in the expanded campaign, once the story's freighter has landed there)
  const ballastra = (s) => s.inCampaign('ballastra') && reached('ballastra')(s) && !!s.f.bl_arrived;
  edge('citadel_port', 'ballastra_port', 'ship', ballastra);
  edge('zeelich_port', 'ballastra_port', 'ship', ballastra);
  const shuttles = Object.values(points).filter((q) => q.mode === 'shuttle').map((q) => q.id);
  for (let i = 0; i < shuttles.length; i++) for (let j = i + 1; j < shuttles.length; j++) edge(shuttles[i], shuttles[j], 'shuttle', reached('dig'));
  void story;
  return G.travel;
}

// LAZY-REGIONS: a region's travel stops (boards, the glider, the windsock, Zeelich's spaceport deck) once it is built,
// and its points' positions read from it; a stop the region turned out not to have is taken off the network
export function travelRegion(game, id) {
  const G = game, T = G.travel, P = G.physics, R = G.regions ? { [id]: G.regions.built(id) } : G.rooms;
  if (!T || T.done.has(id) || !R[id]) return;
  T.done.add(id);
  if ((id === 'desert' || id === 'p68') && R[id].ferry?.group) repaintSmallFerry(R[id].ferry.group, id);   // (FERRYTICKET-2112: Desert Island's and Port-Belooga's moored ferry, the line's paint)
  const points = T.points, gy = (x, z) => P.groundAt(x, z, 60);
  const local = (room, x, z) => ({ x: x - room.group.position.x, z: z - room.group.position.z });
  const set = (pid, o) => { const p = points[pid]; if (!p) return; for (const [k, v] of Object.entries(o)) Object.defineProperty(p, k, { value: v, writable: true, enumerable: true, configurable: true }); };
  const drop = (pid) => { delete points[pid]; for (let i = T.routes.length - 1; i >= 0; i--) if (T.routes[i].a === pid || T.routes[i].b === pid) T.routes.splice(i, 1); };
  const pt = (pid, o) => set(pid, o);
  // ---- Desert Island: the ferry stop at the pier's foot, the glider field on the beach south of it
  const D = R.desert;
  if (D) {
    const f = DES.ferry, put = (obj, x, z, ry = 0) => { const l = local(D, x, z); obj.position.set(l.x, gy(x, z) - D.group.position.y, l.z); obj.rotation.y = ry; D.group.add(obj); return obj; };
    pt('desert_ferry', { region: 'desert', mode: 'ferry', x: f.x, z: f.z, r: 3.4, landing: D.dock, name: D5 ? 'tr_desert_quay' : 'tr_desert_pier' });
    put(boardMesh(new THREE.Group(), 0, 0, 0, 0, { title: 'FERRY', lines: ['CITADEL HARBOUR', D5 ? 'FROM THE QUAY' : 'FROM THE PIER'], frame: '#a86a3a' }).parent, f.board[0], f.board[1], f.board[2]);
    P.add({ type: 'box', x: f.board[0], z: f.board[1], hw: 1.1, hd: 0.15, ...(D5 ? { rot: f.board[2] } : {}), top: gy(f.board[0], f.board[1]) + 2.7, noStand: true });   // (DESERT-1812 D5: turned with the board, along the quay)
    const g = DES.glider; pt('desert_glider', { region: 'desert', mode: 'glider', x: g.x, z: g.z, r: 4.0, landing: g.land, name: 'tr_desert_field' });
    T.vehicles.desert_glider = put(buildGlider(), g.plane[0], g.plane[1], g.plane[2]);
    P.add({ type: 'box', x: g.plane[0], z: g.plane[1], hw: 0.9, hd: 2.9, rot: g.plane[2], top: gy(g.plane[0], g.plane[1]) + 1.7, noStand: true });
    put(boardMesh(new THREE.Group(), 0, 0, 0, 0, { title: 'GLIDER FIELD', lines: ['CITADEL', 'THE HAMALAYI'], frame: '#a86a3a' }).parent, g.board[0], g.board[1], g.board[2]);
    P.add({ type: 'box', x: g.board[0], z: g.board[1], hw: 1.1, hd: 0.15, rot: g.board[2], top: gy(g.board[0], g.board[1]) + 2.7, noStand: true });
    const sk = new THREE.Group(); put(sk, g.sock[0], g.sock[1]); D.updaters.push(windsock(sk, 0, 0, 0));
    P.add({ type: 'cyl', x: g.sock[0], z: g.sock[1], r: 0.15, top: gy(g.sock[0], g.sock[1]) + 4, noStand: true });
    const fr = new THREE.Group(); put(fr, g.x, g.z); fieldRing(fr, 0, 0, 0, 5.2);
  }
  // ---- the Hamalayi: the foothills' landing (its glider stands there already)
  const M = R.hamalayi;
  if (M) {
    const gl = M.glider, l = M.landing;
    pt('hamalayi_glider', { region: 'hamalayi', mode: 'glider', x: gl.x, z: gl.z, r: 4.5, landing: { x: l.x, z: l.z, a: l.a ?? Math.PI }, name: 'tr_hamalayi_field' });
    // (REV-HAM: beside the glider, east of the trodden way north: it stood on that way, 0.8 m off its middle, and the
    //  Follow camera behind Twinsen drew in to 4 m as he passed it)
    const bx = gl.x - 2.0, bz = gl.z - 5.4, b = boardMesh(new THREE.Group(), 0, 0, 0, 0, { title: 'GLIDER FIELD', lines: ['CITADEL', 'DESERT ISLAND'], frame: '#6a5a4a' }).parent;
    const lp = local(M, bx, bz); b.position.set(lp.x, gy(bx, bz), lp.z); b.rotation.y = Math.atan2(l.x - bx, l.z - bz); M.group.add(b);
    P.add({ type: 'box', x: bx, z: bz, hw: 1.1, hd: 0.15, rot: b.rotation.y, top: gy(bx, bz) + 2.7, noStand: true });
    const sx = gl.x + 4.5, sz = gl.z + 4.5, sk = new THREE.Group(), ls = local(M, sx, sz); sk.position.set(ls.x, gy(sx, sz), ls.z); M.group.add(sk); M.updaters.push(windsock(sk, 0, 0, 0));
    P.add({ type: 'cyl', x: sx, z: sz, r: 0.15, top: gy(sx, sz) + 4, noStand: true });
  }
  // ---- Zeelich: its spaceport (ours) and the shuttle pad by the dock; each island's pad (zislands.js)
  const Z = R.zeelich;
  if (Z) {
    // (ZSTYLE-1: LBA2's space port deck plate, lavender-grey (LBA2_VISUAL_NOTES #60–61), a shade paler; LBA2's teal metal
    // rails (Otringal's body 5), grey stone stilts; they were brass rails and rose stone)
    const o = Z.group.position, Y = 6.0, B = new Batch(Z.group), deck = tm('deck', { color: '#e4e2e8', rough: 0.65, metal: 0.25 }), brass = tm('teal', { rough: 0.55, metal: 0.3 }), stone = tm('stone', { color: '#d6d2cc' });
    const p = ZPORT, br = p.bridge;
    const wbox = (x0, x1, z0, z1, top, extra = {}) => P.add({ type: 'box', x: o.x + (x0 + x1) / 2, z: o.z + (z0 + z1) / 2, hw: (x1 - x0) / 2, hd: (z1 - z0) / 2, top, ...extra });
    // the deck on stilts into the clouds, the footbridge from the shore; P83: the terminal's floor out over the clouds to
    // the bridge (TB: zterminal.js), on stilts of its own; the bridge from the shore to its door
    const TB = ZPORT_TERMINAL;
    B.add(bbox(p.x1 - p.x0, 0.45, p.z1 - p.z0, 0.06, 2), deck, (p.x0 + p.x1) / 2, Y - 0.225, (p.z0 + p.z1) / 2);
    wbox(p.x0, p.x1, p.z0, p.z1, Y, { bottom: Y - 0.6 });
    B.add(bbox(TB.x1 - TB.x0 + 0.3, 0.45, p.z0 - TB.z0 + 0.3, 0.06, 2), deck, (TB.x0 + TB.x1) / 2, Y - 0.23, (TB.z0 - 0.3 + p.z0) / 2);
    B.add(bbox(br.hw * 2, 0.35, TB.z0 - br.z0 + 0.4, 0.05, 2), deck, br.x, Y - 0.165, (br.z0 + TB.z0) / 2);   // (WORLD-FIX: 1 cm proud of the turf and the deck, whose planes it shared)
    wbox(br.x - br.hw, br.x + br.hw, br.z0, TB.z0 + 0.3, Y, { bottom: Y - 0.6 });
    // (PORT-312: the longer deck keeps the old deck's count of stilts and rail posts, spaced out: no added geometry)
    const sz = p === ZPORT_OLD ? 5.6 : 5.6 * (p.z1 - p.z0) / (ZPORT_OLD.z1 - ZPORT_OLD.z0), nSide = Math.round((ZPORT_OLD.z1 - ZPORT_OLD.z0) / 1.6);
    for (let x = p.x0 + 1; x <= p.x1 - 1; x += 6) for (let z = p.z0 + 1; z <= p.z1 - 1; z += sz) B.add(cyl(0.25, 0.32, 14, 8), stone, x, Y - 7.4, z);
    for (const x of [TB.x0 + 0.6, TB.x1 - 0.6]) B.add(cyl(0.25, 0.32, 14, 8), stone, x, Y - 7.4, TB.z0 + 0.6);
    // rails all round; along the north edge from the deck's corners to the terminal's walls (P83: the deck is airside, shut
    // from the bridge: SPACEPORT-2's rule), along the bridge into the terminal's north face. Each rail's collider runs
    // 0.1 m past its ends: into the wall it meets
    const rail = (ax, az, bx2, bz2, n0) => {
      const len = Math.hypot(bx2 - ax, bz2 - az), n = n0 ?? Math.max(1, Math.round(len / 1.6)), ry = Math.atan2(-(bz2 - az), bx2 - ax);
      for (let i = 0; i <= n; i++) B.add(cached('zprail', () => cyl(0.05, 0.06, 1.1, 6)), brass, ax + (bx2 - ax) * i / n, Y + 0.55, az + (bz2 - az) * i / n);
      for (const h of [0.55, 1.1]) B.add(cyl(0.035, 0.035, len, 6).rotateZ(Math.PI / 2), brass, (ax + bx2) / 2, Y + h, (az + bz2) / 2, 0, ry);
      P.add({ type: 'box', x: o.x + (ax + bx2) / 2, z: o.z + (az + bz2) / 2, hw: len / 2 + 0.1, hd: 0.12, rot: ry, top: Y + 1.1, bottom: Y - 1.5, noStand: true, seeThrough: true });
    };
    rail(p.x0, p.z1, p.x1, p.z1); rail(p.x0, p.z0, p.x0, p.z1, nSide); rail(p.x1, p.z0, p.x1, p.z1, nSide);
    rail(p.x0, p.z0, TB.x0 - 0.06, p.z0); rail(TB.x1 + 0.06, p.z0, p.x1, p.z0);
    rail(br.x - br.hw, br.z0 + 1.2, br.x - br.hw, TB.z0 - 0.06); rail(br.x + br.hw, br.z0 + 1.2, br.x + br.hw, TB.z0 - 0.06);
    // (the terminal's floor out over the clouds: its rims either side of the block, where the deck's edge was)
    for (const [x0, x1] of [[TB.x0 - 0.15, TB.x0], [TB.x1, TB.x1 + 0.15]]) wbox(x0, x1, TB.z0, p.z0, Y + 1.1, { noStand: true, seeThrough: true });
    // the pad and the starship (a bigger Esmer craft, for the long crossing), lamps, the board
    const pd = new THREE.Mesh(cached('zppad', () => new THREE.CylinderGeometry(5.6, 5.8, 0.14, 32)), pm('#8a8f9a', 0.7, { metalness: 0.2 })); pd.position.set(p.pad.x, Y + 0.07, p.pad.z); pd.receiveShadow = true; Z.group.add(pd);
    // (FEET-66: the pad is walked on: a floor at its top, Y + 0.14; he stood 14 cm in it; its ring 1.5 cm over it, was 9)
    const ring = new THREE.Mesh(cached('zpring', () => new THREE.TorusGeometry(5.1, 0.08, 6, 40)), pm('#e8c040', 0.5)); ring.rotation.x = Math.PI / 2; ring.position.set(p.pad.x, Y + 0.075, p.pad.z); Z.group.add(ring);
    P.add({ type: 'cyl', x: o.x + p.pad.x, z: o.z + p.pad.z, r: 5.68, top: Y + 0.14, seeThrough: true });   // (to 5.63 under him: the cap's edge 5.6, its side 2 cm under there)
    const ship = esmerShuttle({ landed: true, scale: 1.4 }); ship.position.set(p.pad.x, Y + 0.14, p.pad.z); ship.rotation.y = Math.PI; Z.group.add(ship); T.vehicles.zeelich_port = ship;
    P.add({ type: 'cyl', x: o.x + p.pad.x, z: o.z + p.pad.z, r: p.shipR, top: Y + 6, noStand: true });
    for (const [lx, lz] of [[p.x0 + 0.6, p.z0 + 0.6], [p.x1 - 0.6, p.z0 + 0.6], [p.x0 + 0.6, p.z1 - 0.6], [p.x1 - 0.6, p.z1 - 0.6]]) {
      B.add(cached('zplamp', () => cyl(0.06, 0.08, 3.2, 8)), brass, lx, Y + 1.6, lz);
      B.add(cached('zplampglobe', () => new THREE.SphereGeometry(0.22, 12, 8)), pm('#fff4d8', 0.3, { emissive: '#ffd890', emissiveIntensity: 1.2 }), lx, Y + 3.3, lz);
    }
    B.build();
    // (P83: the port's board went landside with the terminal's door: on the shore by the bridge's foot, read from the
    //  way down to it; it stood on the deck where the terminal stands now)
    const bdx = br.x + 3.2, bdz = br.z0 - 1.6, bry = Math.PI * 0.85;
    const b = boardMesh(Z.group, bdx, gy(o.x + bdx, o.z + bdz), bdz, bry, { title: 'ZEELICH SPACEPORT', lines: ['TWINSUN: CITADEL', 'BY SPACESHIP'], frame: '#2f6f78', bg: '#1c2a30', ink: '#f0c040' });
    void b; P.add({ type: 'box', x: o.x + bdx, z: o.z + bdz, hw: 1.1, hd: 0.15, rot: bry, top: gy(o.x + bdx, o.z + bdz) + 2.7, noStand: true });
    buildZTerminalOutside(Z.group, P, Y);   // (SPACEPORT-1, P83: the terminal across the bridge's end; its hall is zterminal.js)
    const inBlock = (x, z, m = 0) => x > TB.x0 - m && x < TB.x1 + m && z > TB.z0 - m && z < TB.z1 + m;
    Z.spaceport = { pad: { x: o.x + p.pad.x, z: o.z + p.pad.z, y: Y }, landing: { x: o.x + p.pad.x, z: o.z + p.land, a: Math.PI }, deck: { x0: o.x + p.x0, x1: o.x + p.x1, z0: o.z + p.z0, z1: o.z + p.z1, y: Y },
      // P83 (SPACEPORT-2's contract on Zeelich): the terminal's block, its door (north face) and gate (south face), the
      // bridge; airside(x, z): on the deck past the terminal; saneSpot(at): a spot of an older build inside its walls ->
      // before the door on the bridge or before the gate on the deck (world coordinates)
      terminal: { x0: o.x + TB.x0, x1: o.x + TB.x1, z0: o.z + TB.z0, z1: o.z + TB.z1 }, door: { x: o.x + br.x, z: o.z + TB.z0 }, gate: { x: o.x + br.x, z: o.z + TB.z1 },
      bridge: { x: o.x + br.x, z0: o.z + br.z0, z1: o.z + TB.z0, hw: br.hw },
      // (PORT-312: chapter 2's arrival, story/chapter2.js place: Doran and the guard who meets the ship stand a step
      //  before him either side, between him and the gate, facing him: the play and talk views from the deck behind him
      //  see all three faces, none of them in front of him; beside him on the strip they hid him from the talk shots
      //  and stood in the way of the camera. 2.1 m either side, not 1.7: at 1.7 the view held after the talks stood 2.9
      //  to 4.2 m from him (which shot it held depends on how the lines are stepped); at 2.1 it is a two-shot from
      //  behind him, 5.6 to 6.2 m at 16:9 and 4:3, 4.8 m at 21:9 (staged sweep and the suite, PORT-312.md §5). null: their
      //  old places beside him)
      flank: p === ZPORT_OLD ? null : { doran: { dx: -2.1, dz: -0.6 }, guard: { dx: 2.1, dz: -0.6 } },
      airside: (x, z) => x > o.x + p.x0 && x < o.x + p.x1 && z > o.z + p.z0 - 0.5 && z < o.z + p.z1 + 0.5 && !inBlock(x - o.x, z - o.z),
      saneSpot: (at) => {
        if (!at || !Number.isFinite(at.x) || !Number.isFinite(at.z)) return at;
        // (PORT-312: a save of the old deck's south end where the ship stands now: out of its hull, on the pad's ring)
        const qx = at.x - o.x - p.pad.x, qz = at.z - o.z - p.pad.z, qd = Math.hypot(qx, qz);
        if (p !== ZPORT_OLD && qd < p.shipR + 0.5) { const k = qd > 0.01 ? (p.shipR + 0.9) / qd : 0; return { x: o.x + p.pad.x + (k ? qx * k : 0), z: o.z + p.pad.z + (k ? qz * k : -(p.shipR + 0.9)), a: k ? Math.atan2(-qx, -qz) : 0 }; }
        if (!inBlock(at.x - o.x, at.z - o.z, 0.5)) return at;
        const q = zportSaneSpot({ x: at.x - o.x, z: at.z - o.z }); return { x: q.x + o.x, z: q.z + o.z, a: q.a };
      } };
    pt('zeelich_port', { region: 'zeelich', mode: 'ship', x: Z.spaceport.pad.x, z: Z.spaceport.pad.z, r: 6.4, landing: Z.spaceport.landing, ...(ZPORT_STEPOFF ? { stepOff: ZPORT_STEPOFF } : {}), name: 'tr_zeelich_port' });
    if (!Z.shuttlePad) drop('zeelich_shuttle');
    if (Z.shuttlePad) {
      const sp = Z.shuttlePad, cx = o.x, cz = o.z, a = Math.atan2(cx - sp.x, cz - sp.z);
      pt('zeelich_shuttle', { region: 'zeelich', mode: 'shuttle', x: sp.x, z: sp.z, r: 5.0, landing: { x: sp.x + Math.sin(a) * 5.4, z: sp.z + Math.cos(a) * 5.4, a }, name: 'isle_zeelich' });
      // its departures board: Zeelich's places only
      // (PLACE-2: at a + 1.1 it stood in the plaza's market stall, its roof through the canopy's corner: round to the
      //  open ground west of the pad, 2.9 m from the stall)
      const bx = sp.x + Math.sin(a + 1.7) * 6.0, bz = sp.z + Math.cos(a + 1.7) * 6.0;
      boardMesh(Z.group, bx - cx, gy(bx, bz), bz - cz, Math.atan2(sp.x + Math.sin(a) * 5.4 - bx, sp.z + Math.cos(a) * 5.4 - bz), { title: 'ESMER SHUTTLE', lines: ISLES.slice(0, 5).map((n) => BOARD_NAME[n]).concat(['… AND ' + (ISLES.length - 5) + ' MORE']), frame: '#7a3a8a', bg: '#2a1e34', ink: '#f0c040' });
      P.add({ type: 'box', x: bx, z: bz, hw: 1.1, hd: 0.15, rot: Math.atan2(sp.x + Math.sin(a) * 5.4 - bx, sp.z + Math.cos(a) * 5.4 - bz), top: gy(bx, bz) + 2.7, noStand: true });
    }
  }
  if (id.startsWith('isle_')) { const I = R[id]; if (I?.pad) set(id, { x: I.pad.x, z: I.pad.z, landing: I.spawn }); else drop(id); }

}

// what one can reach from a point now: [{ point, mode }]
export function destinations(game, p) {
  const T = game.travel, s = game.story, out = [];
  if (!T || !p) return out;
  for (const r of T.routes) {
    if (r.a !== p.id && r.b !== p.id) continue;
    if (!r.gate(s)) continue;
    out.push({ point: T.points[r.a === p.id ? r.b : r.a], mode: r.mode });
  }
  // (the menus list Zeelich's spaceport first, then the islands in their order)
  const order = (q) => (q.point.id === 'zeelich_shuttle' ? -1 : PLANETS.twinsun.indexOf(q.point.region) >= 0 ? PLANETS.twinsun.indexOf(q.point.region) : ISLES.indexOf(q.point.id.replace('isle_', '')));
  return out.sort((a, b) => order(a) - order(b));
}
// the travel point he stands at (in the region he is in), or null
export function pointHere(game) {
  const T = game.travel, region = game.room ? (game.room.outdoor ? game.room.id : null) : 'citadel';
  if (!T || !region) return null;
  let best = null, bd = 1e9;
  for (const p of Object.values(T.points)) { if (p.region !== region) continue; const d = Math.hypot(p.x - game.hero.pos.x, p.z - game.hero.pos.z); if (d < p.r && d < bd) { bd = d; best = p; } }
  return best;
}
export const TITLE = { ship: 'tr_title_ship', shuttle: 'isle_title', ferry: 'tr_title_ferry', glider: 'tr_title_glider', cart: 'tc_title', yacht: 'yl_title', boat: 'bt_title' };   // (cart: TOWN-CART, story/towncart.js; yacht, boat: VEHICLES-2, story/vehicles2.js; their stops are not in points/routes)
export const LABEL = { ship: 'p_ship', shuttle: 'p_shuttle', ferry: 'p_ferry', glider: 'p_glider', cart: 'p_towncart', yacht: 'p_yachtline', boat: 'p_doranboat' };

// go: under the fade, to the destination's landing; the story is told (cast, objective). No arrival toast: he picked the place in the menu (CLAR-2)
// TRAVEL-1: around the scene change, the journey's film (src/game/travelfilm.js): the craft leaving `from` (the point he
// took it at), the cabin on the ship, the craft arriving. The swap under the black is the same with or without it.
export function travelTo(game, p, from = null) {
  const g = game;
  // (VEHICLES-2, P191: a stop of a line inside the area he is in — Hesk's yacht on Desert Island — moves him within it, as
  //  Citadel's branch does: no entering the area again, which would run its arrival's story hooks, the givers' refill)
  const within = !!p.local && p.region !== 'citadel' && g.room?.id === p.region;
  const swap = () => {
    const l = p.landing || { x: p.x, z: p.z, a: 0 };
    if (p.region === 'citadel') {
      if (g.room) g.exitRoom(l, true);
      else { g.hero.pos.set(l.x, g.physics.groundAt(l.x, l.z), l.z); g.hero.angle = l.a ?? 0; g.lastSafe = { x: l.x, z: l.z }; g.save(false); }
    } else if (within) { g.hero.pos.set(l.x, g.physics.groundAt(l.x, l.z), l.z); g.hero.angle = l.a ?? 0; g.lastSafe = { x: l.x, z: l.z }; g.save(false); }
    else g.enterRoom(p.region, l, true);
    g.story.refreshCast();
    g.audio.play('door');
    g.updateObjective();
  };
  const need = p.region === 'citadel' || within ? null : [p.region];   // (LAZY-REGIONS: a region not built yet is built behind the black, under its card)
  playJourney(g, { from: from && from !== p ? from : null, to: p, mode: from?.mode || p.mode }, (then) => g.startTransition(swap, need, then));
}
export const label = (p) => t(p.name);
