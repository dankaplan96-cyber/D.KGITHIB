// NPCS-179 (docs/lba-maturity/NPCS-179.md): where LBA2's returning people do what they do, and the few small things they
// do it with. Data and low-poly props only; their story is src/game/story/npcs179.js, their walks walkrounds.js and
// roomlife.js. Our own shapes, nothing from the original games.
//   Citadel: Zed's two warm mushroom rings on the lawns (one by the lane's top, one by the pink house's heat post),
//            Felix's crab pot on the quay's south edge, Amos's stone under the plateau's tree.
//   Mr Bazoo's shop: Miss Bloop's corner (the Hero's tunic, COPY, on a stand; a plaster bust; her new case, THE PROJECT
//            YEARS, with the bulb under its glass once she has it).
//   Kesh: Anatole's and Carlo's bowls pitch beside the yacht stop (three balls each and the jack, on raked sand).
// Each place is one merged Kit (a handful of draws) in the area's own group; what is walked round gets a low collider.
import * as THREE from 'three';
import { Kit, MAT, rbox, cyl, sphere } from './props.js';
import { D73, PITCH73, GLEB73 } from './desert73.js';   // (DESERT-73, ?desert73=new: the bowls on Port Ludo's square)
import { SWEEP318 } from '../engine/sweep318.js';
import { geo142b, ready613, mat613 } from './props613.js';   // (NATURE-142 part 2: Zed's mushroom rings; ?nature142b=old)
import { N142B, KEY142 } from './nature142.js';

// ------------------------------------------------------------------ the people's colours (characters.js DRESS_ROLES only)
export const ZED_COLORS = { tunic: '#c8783a', tunicTrim: '#8a4a20', pants: '#5a6a3a', belt: '#4a3a2a', shoes: '#3a2a1a' };   // (a rust work shirt, olive trousers)
export const FELIX_COLORS = { tunic: '#e8c030', tunicTrim: '#a8861a', belt: '#3a3a44', pants: '#2a3a5a' };             // (a yellow oilskin over navy)

// ------------------------------------------------------------------ Citadel (world coordinates)
export const ZED_RINGS = [{ x: -39.4, z: 46.6 }, { x: -36.6, z: 23.2 }];   // (lawns: over 5 m from every path; the second 6 m from the pink house's post)
export const ZED_DOOR = { x: -31.8, z: 21.6 };                             // (the pink house, which the story sends nobody into)
export const CRAB_POT = { x: -113.4, z: 34.25 };                           // (the quay's south edge, south of the cargo pile, off the way to the pier)
export const FELIX_FISH = { x: -115.4, z: 34.4 };                          // (at the same edge, the rod out over the water)
export const FELIX_SELL = { x: -88.7, z: 41.3, tx: -86.5, tz: 42.9 };       // (at the trading house, facing Neska by her jars)
export const AMOS_ROCK = { x: -58.0, z: -41.6, a: 0.9 };                    // (the plateau: under the tree by its north rim, looking out)

const done = new WeakSet();
function mushroomRing(k, x, y, z, seed) {
  const cap = MAT.flat('#d8a868', 0.8), stem = MAT.flat('#f2ead6', 0.8);
  for (let i = 0; i < 9; i++) {
    const a = i / 9 * Math.PI * 2 + seed, r = 0.42 + ((i * 37 + seed * 11) % 7) * 0.02, s = 0.7 + ((i * 13) % 5) * 0.12;
    const mx = x + Math.sin(a) * r, mz = z + Math.cos(a) * r;
    k.add(cyl(0.018 * s, 0.022 * s, 0.07 * s, 5, 0), stem, mx, y + 0.035 * s, mz);
    k.add(sphere(0.05 * s, 6, 4), cap, mx, y + 0.075 * s, mz, 0, { sy: 0.5 });
  }
}
// NATURE-142 part 2: Zed's rings are ORDER-142's mushroomRing0-2 (nine gilled mushrooms, tan / red with flecks / pale, the
// same 0.42-0.54 m ring, the same turn). Citadel fetches no nature kit: a ring built before the kit came (on the way to the
// desert, the Hamalayi, Zeelich, an isle or Ballastra) is the old one in a kit of its own, swapped when the area that
// brought the kit is built (story/npcs179.js ensure). `?nature142b=old`: the old rings in the place's kit, as before.
const lateRings = new WeakMap();   // world → the old rings' group, waiting for the kit
const ring142 = (i) => (ready613(KEY142) ? geo142b('mushroomRing' + (i % 3)) : null);
function zedRings(k, P, late) {
  for (const [i, r] of ZED_RINGS.entries()) { const y = P.groundAt(r.x, r.z), g = !late && ring142(i); if (g) k.add(g, mat613(), r.x, y, r.z, i * 1.7); else mushroomRing(k, r.x, y, r.z, i * 1.7); }
}
function swapRings(W, P) {
  const rg = lateRings.get(W); if (!rg || !ready613(KEY142)) return;
  lateRings.delete(W);
  for (const m of [...rg.children]) { rg.remove(m); m.geometry?.dispose?.(); }
  const k = new Kit(rg); zedRings(k, P, false); k.flush();
}
export function buildCitadelBits(game) {
  const W = game.world, P = game.physics; if (!W?.root) return;
  if (done.has(W)) { swapRings(W, P); return; }
  done.add(W);
  const g = new THREE.Group(); g.name = 'npcs179'; W.root.add(g);
  const k = new Kit(g);
  if (N142B && !ready613(KEY142)) { const rg = new THREE.Group(); rg.name = 'npcs179rings'; g.add(rg); const rk = new Kit(rg); zedRings(rk, P, true); rk.flush(); lateRings.set(W, rg); }
  else zedRings(k, P, false);
  // the crab pot: a slatted drum with a rope, knee-high
  { const { x, z } = CRAB_POT, y = P.groundAt(x, z), wood = MAT.wood('honey'), rope = MAT.flat('#c8b080', 0.9);
    k.add(cyl(0.26, 0.28, 0.04, 10, 0), MAT.wood('dark'), x, y + 0.02, z);
    for (let i = 0; i < 8; i++) { const a = i / 8 * Math.PI * 2; k.add(rbox(0.05, 0.34, 0.02, 0), wood, x + Math.sin(a) * 0.25, y + 0.19, z + Math.cos(a) * 0.25, a); }
    k.add(cyl(0.27, 0.27, 0.03, 10, 0), MAT.wood('dark'), x, y + 0.36, z);
    k.add(cyl(0.012, 0.012, 0.9, 4, 0), rope, x, y + 0.12, z - 0.62, 0, { rx: Math.PI / 2 - 0.25 });
    P.add({ type: 'cyl', x, z, r: 0.3, top: y + 0.38, noStand: true, block: true }); }
  // Amos's stone under the tree: a low flat boulder he sits on, and three pebbles at its foot
  { const { x, z, a } = AMOS_ROCK, y = P.groundAt(x, z, 40), stone = MAT.flat('#9a948a', 0.95);
    k.add(sphere(0.42, 8, 5), stone, x, y + 0.2, z, a, { sx: 1.1, sy: 0.62, sz: 0.85 });
    for (let i = 0; i < 3; i++) k.add(sphere(0.05, 5, 4), MAT.flat('#b8b2a6', 0.95), x + Math.sin(a) * (0.7 + i * 0.12) + i * 0.1, y + 0.03, z + Math.cos(a) * (0.7 + i * 0.12));
    P.add({ type: 'cyl', x, z, r: 0.4, top: y + 0.46, noStand: true, block: true }); }
  k.flush();
}

// ------------------------------------------------------------------ the other places (each in its area's own frame)
// Mr Bazoo's shop (bazoo.js BAZOO_PLAN, its frame: the walls at x ±5.25, z ±3.75; the door in the west wall at z 2.25;
// the counter in the middle; the display tables along the walls): Miss Bloop's corner along the front wall, west of the
// counter's line, 1.5 m and more off the door's way in
export const BLOOP = { case: { x: -2.2, z: 3.32 }, bust: { x: -3.2, z: 3.4 }, setBulb: null, caseAt: null };   // (the bust 1.3 m and the case 2 m off the door's arrival point (−3.85, 2.25))
// Kesh (desert.js's frame): the pitch south-east of the yacht stop's board (−21.6, 15.2), 8 m off the yacht's lines
export const PITCH = D73 ? PITCH73 : { jack: { x: -18.3, z: 19.0 },
  people: { anatole: { x: -20.2, z: 19.3, a: Math.PI / 2 - 0.15 }, carlo: { x: -16.4, z: 18.7, a: -Math.PI / 2 - 0.15 } } };
// Gleb the Chronicler: Citadel's square by its notice board (citydress.js, (−36.4, −15.2)), off its reading place;
// Kesh beside the yacht stop's board, watching the bowls; Zeelich's street by the plaza (zeelich.js's frame, x + 2400)
export const GLEB_SPOTS = { citadel: { x: -34.6, z: -14.9, a: -0.6 }, kesh: D73 ? GLEB73 : { x: -23.4, z: 17.4, a: Math.PI / 2 }, zeelich: { x: -16.5, z: -4.4, a: -1.04 } };
// Leone beside Ker'aooc in the School's hall (from his spot: wizards.js npcSpots.keraooc), between him and the benches
export const LEONE_AT = { dx: -1.35, dz: -1.2, da: 0 };
// Colonel Kroptman (hamalayi.js's frame): by Lhar's shrine (−8, 13), then west of the monastery camp's fire (50, −40)
export const KROPT = { lhar: { x: -10.6, z: 11.2, a: 0.96 }, camp: { x: 47.8, z: -38.0, a: 2.31 } };

export function buildBazooBits(game) {
  const R = game.regions?.built?.('bazoo'); if (!R?.group || done.has(R)) return; done.add(R);
  const P = game.physics, o = R.group.position, g = new THREE.Group(); g.name = 'npcs179 bloop'; R.group.add(g);
  const k = new Kit(g), wood = MAT.wood('dark'), plaster = MAT.flat('#ece6da', 0.9), glass = MAT.glass('#d8f0ff', 0.25);
  // the case: a dark plinth, a glass box on it, the label on its front; the Hero's tunic, a copy, hung flat on the wall
  { const { x, z } = BLOOP.case;
    k.add(rbox(0.8, 0.8, 0.42, 0.02), wood, x, 0.4, z);
    k.add(rbox(0.82, 0.04, 0.44, 0.01), MAT.brass(), x, 0.81, z);
    k.add(rbox(0.78, 0.5, 0.4, 0.01), glass, x, 1.08, z);
    k.add(rbox(0.3, 0.12, 0.01, 0.004), MAT.flat('#f4ecd0', 0.8), x, 0.6, z - 0.215);
    k.add(rbox(0.5, 0.7, 0.03, 0.02), MAT.flat('#3b78c8', 0.8), x, 1.95, z + 0.36);
    // (SWEEP-318: the belt's wall-side face stood 2.5 mm inside the tunic's, the two fighting; its outer face is kept and
    // it is 1 cm thinner, its wall-side face 1.25 cm in)
    if (SWEEP318) k.add(rbox(0.52, 0.08, 0.025, 0.01), MAT.flat('#e8a030', 0.8), x, 1.78, z + 0.35);
    else k.add(rbox(0.52, 0.08, 0.035, 0.01), MAT.flat('#e8a030', 0.8), x, 1.78, z + 0.355);
    for (const sx of [-1, 1]) k.add(rbox(0.22, 0.14, 0.03, 0.02), MAT.flat('#3b78c8', 0.8), x + sx * 0.33, 2.22, z + 0.36, 0, { rz: sx * 0.5 });
    P.add({ type: 'box', x: o.x + x, z: o.z + z, hw: 0.42, hd: 0.23, rot: 0, top: o.y + 1.35, noStand: true, block: true }); }
  // the bust: a plaster head on a plinth, which looks like nobody
  { const { x, z } = BLOOP.bust;
    k.add(cyl(0.16, 0.19, 1.05, 10, 0), plaster, x, 0.525, z);
    k.add(sphere(0.13, 10, 8), plaster, x, 1.27, z, 0, { sy: 1.2 });
    k.add(sphere(0.045, 6, 5), plaster, x, 1.27, z - 0.13);
    k.add(cyl(0.11, 0.15, 0.12, 10, 0), plaster, x, 1.1, z);
    P.add({ type: 'cyl', x: o.x + x, z: o.z + z, r: 0.22, top: o.y + 1.4, noStand: true, block: true }); }
  k.flush();
  // the bulb in the case, once she has it (its own small group, shown by the flag)
  const bulb = new THREE.Group(), bk = new Kit(bulb);
  bk.add(sphere(0.07, 10, 8), MAT.glass('#e8e4c8', 0.7), BLOOP.case.x, 0.98, BLOOP.case.z, 0, { sy: 1.25 });
  bk.add(cyl(0.035, 0.035, 0.06, 8, 0), MAT.brass(), BLOOP.case.x, 0.88, BLOOP.case.z);
  bk.add(cyl(0.09, 0.1, 0.03, 10, 0), wood, BLOOP.case.x, 0.845, BLOOP.case.z);
  bk.flush(); g.add(bulb); bulb.visible = false;
  BLOOP.setBulb = (on) => { bulb.visible = !!on; };
  BLOOP.caseAt = { x: o.x + BLOOP.case.x, z: o.z + BLOOP.case.z - 0.6 };
}

export function buildKeshBits(game) {
  const R = game.regions?.built?.('desert'); if (!R?.group || done.has(R)) return; done.add(R);
  const P = game.physics, o = R.group.position, g = new THREE.Group(); g.name = 'npcs179 bowls'; R.group.add(g);
  const k = new Kit(g), j = PITCH.jack, at = (x, z) => P.groundAt(o.x + x, o.z + z) - o.y;
  // the raked strip of the pitch (a shade darker than the sand), the jack and the six balls lying round it
  k.add(rbox(4.6, 0.012, 1.3, 0), MAT.flat('#c8a878', 0.95), j.x - 0.1, at(j.x, j.z) + 0.006, j.z, -0.15);
  k.add(sphere(0.022, 6, 5), MAT.flat('#e8d040', 0.6), j.x, at(j.x, j.z) + 0.022, j.z);
  const balls = [[0.25, 0.12, '#9aa0a8'], [-0.32, -0.2, '#9aa0a8'], [0.6, -0.35, '#9aa0a8'], [0.15, 0.42, '#b89068'], [-0.55, 0.3, '#b89068'], [-0.1, -0.5, '#b89068']];
  for (const [dx, dz, c] of balls) { const x = j.x + dx, z = j.z + dz; k.add(sphere(0.04, 8, 6), MAT.flat(c, 0.35, { metalness: 0.5 }), x, at(x, z) + 0.04, z); }
  k.flush();
}
