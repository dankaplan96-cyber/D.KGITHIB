// SEWERS-231 (P231, the user: "the old sewers have no real role compared to LBA2"; docs/lba-maturity/SEWERS-231.md):
// Fosse's job, the sluice. On by default (the user, 1.12: "enable and extend"); `?sewers231=old`: the game before it,
// nothing here built, no target, collider, updater or flag.
//
// What it adds to the old water hall (sewers.js buildHall) and the treasure room (buildVault), in hall metres:
//   - the culvert in the north walkway's face (x 1.2): a sluice plate in iron guides, a pulley beam, and a rusted latch
//     on the east guide that holds the plate down (a ball target: it is across the water, nothing else reaches it)
//   - the sluice wheel on the island's railed platform (x 1.4, z -2.5), its chain over the water to the culvert's beam;
//     the Water Works' chain and padlock through its spokes, a tag on it ("KEY AT THE OFFICE"), off once unlocked
//   - water stairs down the west walkway's east face (z 2.2-3.8), the old footing under the water along it
//     (z -2.9...2.2, top -0.9: walkable only once the water is down), the Water Works' flood locker in the face (z -1.7,
//     its top shows above the water: rusted shut, a blow opens it), and the Project's discharge stub (z 0.6) that spurts
//     hot water across the footing once the water no longer covers it (the danger)
//   - the vault: the sluice crank leaning on the north wall under Arthur's chalk ("PIRATE SWORD")
// The water's surface drops from -0.55 to -1.25 when the sluice is wound open (6 s; instant from a save).
// Up in the lower town (world metres, built with the street hatch): the Water Works' key box on the south wall of
// Fosse's office (the pink house), facing the hatch: the sluice key and Ruddle's drawing inside (buildStreet231).
//
// CONTRACT (story/sewers.js plays it; flags s231_*)
//   S231                                   the switch (read once, at load)
//   buildHall231(ctx) -> R.s231 {wheel, latch, locker, stairTop, foot, jet (spots, world metres), jetPhase(t), setFit(b),
//     setChained(b), chained, setLatch(on, instant), latched, setLow(b, instant), low, draining, jolt(), setLocker(open, instant);
//     set by the story: onLatch(), onLocker(), lockerReach() (he stands on the footing by the locker)}
//   buildVault231(ctx) -> R.s231 {crank, setCrank(b)}
//   buildStreet231(physics, world) -> SEWER.s231s {box (where he stands, world), setBox(open, full, instant), update(dt)}
import * as THREE from 'three';
import { MAT, M, rbox, cyl, sphere, torus, plane, pipe } from './props.js';
import * as P from './props.js';
import { glowSprite } from './interiors.js';

const Q = typeof location !== 'undefined' ? location.search : '';
export const S231 = !/[?&]sewers231=old\b/.test(Q);
const LOADFOOT1712 = !/[?&]loadfoot1712=old\b/.test(Q);

export const WLOW = -1.25;   // the water's surface once the sluice is open (it is −0.55)
const CU0 = 1.2, CZ0 = -9.6;   // the culvert's middle (x) and the north walkway's south face (z)
const WHEEL0 = { x: 1.4, z: -2.5 };
const FOOT0 = { x0: -11.6, x1: -10.4, z0: -2.9, z1: 2.2, top: -0.9 };
const LOCKER0 = { z: -1.7, w: 0.8, y0: -0.9, y1: -0.2 };
const JET0 = { z: 0.6, y: -0.5 };
const ironM = () => MAT.iron();
const rustM = () => MAT.paint('#6e4532', 0.85);
const darkM = () => MAT.flat('#0c0f10', 1);
// the key box's brass plate: WATER WORKS · KEYS · F.
const plateM = () => M('s231_kbplate', () => new THREE.MeshStandardMaterial({ roughness: 0.4, metalness: 0.5, map: P.canvasTex(256, 86, (x, W, H) => {
  x.fillStyle = '#d6b46a'; x.fillRect(0, 0, W, H); x.strokeStyle = '#5a4520'; x.lineWidth = 5; x.strokeRect(4, 4, W - 8, H - 8);
  x.fillStyle = '#2a1c08'; x.textAlign = 'center'; x.font = 'bold 28px sans-serif'; x.fillText('WATER WORKS', W / 2, 38);
  x.font = 'bold 22px sans-serif'; x.fillText('KEYS \u00b7 F.', W / 2, 68);
}) }));

// a hanging chain (as sewers.js's), from a to b with a sag, into a Kit
function sagChain(k, a, b, sag) {
  const n = 18, pts = [];
  for (let i = 0; i <= n; i++) { const t = i / n; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - sag * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]); }
  k.add(pipe(pts, 0.026, 0.1, 5), ironM(), 0, 0, 0);
}

// ctx: { B, k, R, mass, stairs, water (the water mesh), PLAT, U, ISL, capM, rubbleM, paveM }
export function buildHall231(ctx) {
  const { B, k, R, mass, stairs, water, PLAT } = ctx;
  // (ROOMS-161j: the larger hall puts these on its own plan, ctx.L; the old hall: as above)
  const { CU, CZ, WHEEL, FOOT, LOCKER, JET } = { CU: CU0, CZ: CZ0, WHEEL: WHEEL0, FOOT: FOOT0, LOCKER: LOCKER0, JET: JET0, ...(ctx.L || {}) };
  const g0 = B.group;
  // ---- the culvert: a dark mouth under an arch in the walkway's face, the sluice plate before it in two guides
  k.add(new THREE.BoxGeometry(1.3, 1.6, 0.02), darkM(), CU, -0.8, CZ + 0.015);
  k.add(P.disc(0.65, 20), darkM(), CU, 0, CZ + 0.016);
  k.add(torus(0.72, 0.1, 5, 16, Math.PI), ctx.capM(), CU, 0, CZ + 0.05);
  for (const s of [-1, 1]) k.add(rbox(0.18, 1.6, 0.16, 0.03), ctx.capM(), CU + s * 0.73, -0.8, CZ + 0.05);
  // the guides (iron channels up the face) and the beam with its pulley
  for (const s of [-1, 1]) k.add(rbox(0.09, 3.1, 0.1, 0.01), ironM(), CU + s * 0.72, -0.05, CZ + 0.16);
  k.add(rbox(1.62, 0.12, 0.14, 0.01), ironM(), CU, 1.45, CZ + 0.16);
  k.add(torus(0.1, 0.025, 5, 12), ironM(), CU, 1.3, CZ + 0.28);
  // the plate (it rises 0.75 m when the wheel winds it)
  const plateG = new THREE.Group(); plateG.position.set(CU, 0, CZ + 0.12); g0.add(plateG);
  {
    const pk = new P.Kit(plateG);
    pk.add(rbox(1.32, 1.7, 0.06, 0.01), rustM(), 0, -0.75, 0);
    for (const y of [-1.3, -0.7, -0.1]) pk.add(rbox(1.36, 0.07, 0.09, 0.01), ironM(), 0, y, 0.02);
    for (const x of [-0.45, 0, 0.45]) pk.add(rbox(0.06, 1.7, 0.08, 0.01), ironM(), x, -0.75, 0.02);
    pk.add(torus(0.06, 0.016, 4, 10), ironM(), 0, 0.16, 0.03);
    pk.flush();
  }
  // the latch: a rusted pawl on the east guide, its bar across the plate's edge; knocked off, it swings down
  const latchG = new THREE.Group(); latchG.position.set(CU + 0.72, 0.75, CZ + 0.27); g0.add(latchG);
  {
    const lk = new P.Kit(latchG);
    lk.add(cyl(0.05, 0.05, 0.12, 10), ironM(), 0, 0, 0, 0, { rx: Math.PI / 2 });
    lk.add(rbox(0.42, 0.08, 0.07, 0.01), MAT.paint('#a0582c', 0.7), -0.2, 0, 0.02);
    lk.add(sphere(0.045, 8, 6), MAT.brass(), -0.4, 0, 0.03);
    lk.flush();
  }
  // the sluice wheel on the platform: a post and a gearbox, the wheel facing the platform's middle, its chain over the
  // railing and the water to the culvert's pulley
  const wy = PLAT + 1.05;
  k.add(rbox(0.16, 0.95, 0.16, 0.02), ironM(), WHEEL.x, PLAT + 0.475, WHEEL.z - 0.08);
  k.add(rbox(0.34, 0.3, 0.28, 0.03), MAT.paint('#3e4a4c', 0.6), WHEEL.x, wy, WHEEL.z - 0.12);
  k.add(cyl(0.035, 0.035, 0.18, 8), MAT.brass(), WHEEL.x, wy, WHEEL.z + 0.06, 0, { rx: Math.PI / 2 });
  B.ccol(WHEEL.x, WHEEL.z - 0.08, 0.24, PLAT + 1.3);
  sagChain(k, [WHEEL.x, wy + 0.1, WHEEL.z - 0.28], [CU, 1.3, CZ + 0.3], 0.55);
  const wheelG = new THREE.Group(); wheelG.position.set(WHEEL.x, wy, WHEEL.z + 0.12); g0.add(wheelG);
  { const wk = new P.Kit(wheelG); P.valveWheel(wk, { r: 0.3, color: '#7a3a2a' }); wk.flush(); }
  const handle = new THREE.Group(); wheelG.add(handle);
  { const hk = new P.Kit(handle); hk.add(rbox(0.07, 0.07, 0.05, 0.01), ironM(), 0, 0, 0.06); hk.add(rbox(0.05, 0.32, 0.05, 0.01), ironM(), 0, 0.16, 0.09); hk.add(cyl(0.03, 0.03, 0.16, 8), MAT.paint('#6a4a2a', 0.8), 0, 0.3, 0.17, 0, { rx: Math.PI / 2 }); hk.flush(); }
  // the Water Works' chain through the spokes, round the post, and its padlock with a tag (off once unlocked)
  const chainG = new THREE.Group(); chainG.position.set(WHEEL.x, wy, WHEEL.z + 0.12); g0.add(chainG);
  {
    const ck = new P.Kit(chainG), linkM = ironM();
    // links: a loop from the rim's lower spokes down and back round the post (in the wheel's frame: the post is behind it)
    const loop = [[-0.16, -0.18, 0.03], [-0.12, -0.3, -0.02], [-0.04, -0.38, -0.1], [0.06, -0.38, -0.18], [0.14, -0.3, -0.22], [0.17, -0.18, -0.16], [0.15, -0.08, -0.05], [0.12, 0.02, 0.03]];
    loop.forEach(([x, y, z], i) => ck.add(torus(0.032, 0.008, 4, 8), linkM, x, y, z, 0, { rx: i % 2 ? Math.PI / 2 : 0, rz: 0.4 * i }));
    // the padlock (a brass body, an iron shackle) hanging at the front, its pale tag on a string under it
    ck.add(rbox(0.09, 0.08, 0.035, 0.012), MAT.brass(), -0.12, -0.42, 0.06);
    ck.add(torus(0.03, 0.008, 4, 10, Math.PI), ironM(), -0.12, -0.38, 0.06);
    ck.add(rbox(0.1, 0.06, 0.004, 0.002), MAT.flat('#e8e0c8', 0.9), -0.12, -0.53, 0.07, 0, { rz: 0.12 });
    ck.flush();
  }

  // ---- the water stairs down the west walkway's face, and the old footing below the water (its collider off until low)
  stairs(FOOT.x0, FOOT.z1, FOOT.x1, FOOT.z1 + 1.6, '-z', 0, -0.69, 2);
  mass(FOOT.x0, FOOT.z0, FOOT.x1, FOOT.z1, FOOT.top, { col: false });
  const footCol = B.col((FOOT.x0 + FOOT.x1) / 2, (FOOT.z0 + FOOT.z1) / 2 + 0.06, (FOOT.x1 - FOOT.x0) / 2, (FOOT.z1 - FOOT.z0) / 2 + 0.06, FOOT.top, { stair: true });
  footCol.enabled = false;
  // the flood locker: an iron door in a stone frame, rusted (its top shows above the water); a dark inside behind it
  const lx = FOOT.x0 + 0.03, lz = LOCKER.z, lw = LOCKER.w, lh = LOCKER.y1 - LOCKER.y0;
  k.add(rbox(0.04, lh + 0.14, lw + 0.16, 0.015), ctx.capM(), lx - 0.01, LOCKER.y0 + lh / 2, lz);
  k.add(new THREE.BoxGeometry(0.01, lh - 0.04, lw - 0.04), darkM(), lx + 0.015, LOCKER.y0 + lh / 2, lz);
  const doorG = new THREE.Group(); doorG.position.set(lx + 0.045, LOCKER.y0 + 0.02, lz - lw / 2 + 0.02); g0.add(doorG);
  {
    const dk = new P.Kit(doorG), w = lw - 0.04, h = lh - 0.04;
    dk.add(rbox(0.04, h, w, 0.01), rustM(), 0, h / 2, w / 2);
    for (const y of [0.15, h - 0.15]) dk.add(rbox(0.05, 0.05, w + 0.02, 0.01), ironM(), 0.01, y, w / 2);
    dk.add(torus(0.06, 0.014, 4, 10), MAT.brass(), 0.04, h / 2, w - 0.12, Math.PI / 2);
    dk.flush();
  }
  // the Project's discharge stub (copper, out of the face) and its hot spurt across the footing
  k.add(cyl(0.07, 0.07, 0.36, 10), MAT.copper(), FOOT.x0 + 0.16, JET.y, JET.z, 0, { rz: Math.PI / 2 });
  k.add(cyl(0.1, 0.1, 0.05, 10), MAT.brass(), FOOT.x0 + 0.33, JET.y, JET.z, 0, { rz: Math.PI / 2 });
  const jetM = new THREE.MeshBasicMaterial({ color: '#f2fbff', transparent: true, opacity: 0, depthWrite: false });
  jetM.userData.noShadow = true;
  const jet = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.09, 1.3, 10, 1, true), jetM);
  jet.rotation.z = -Math.PI / 2; jet.position.set(FOOT.x0 + 0.36 + 0.65, JET.y + 0.08, JET.z); jet.visible = false; g0.add(jet);
  const puff = glowSprite('#f4f8ff', 0.6, 0); puff.position.set(FOOT.x0 + 0.5, JET.y + 0.2, JET.z); puff.visible = false; g0.add(puff);
  // (high water: the stub's warm water bubbles up through the surface, a ring now and then)
  const bub = new THREE.Mesh(new THREE.RingGeometry(0.15, 0.22, 20), new THREE.MeshBasicMaterial({ color: '#e8fbff', transparent: true, opacity: 0, depthWrite: false }));
  bub.rotation.x = -Math.PI / 2; bub.position.set(FOOT.x0 + 0.7, -0.53, JET.z); g0.add(bub);

  // ---- the states and their motion
  const WHI = water.position.y, sm = (t) => t * t * (3 - 2 * t);
  const S = { fit: false, latch: true, low: 0, lowing: false, locker: 0, opening: false, turn: 0, joltT: 0, bubT: 0 };
  const latchAt = (t) => { latchG.rotation.z = 1.4 * sm(t); };   // (on: across the plate; off: swung down on its pin)
  const applyLow = () => {
    const u = sm(S.low);
    water.position.y = WHI + (WLOW - WHI) * u;
    plateG.position.y = 0.75 * u;
    footCol.enabled = S.low >= 1;
  };
  let latchT = 1;
  R.updaters.push((dt, t) => {
    if (!S.latch && latchT > 0) { latchT = Math.max(0, latchT - dt / 0.35); latchAt(1 - latchT); }
    if (S.lowing && S.low < 1) { S.low = Math.min(1, S.low + dt / 6); applyLow(); }
    // the wheel: a jolt when it jams (a quarter turn and back), turning while the sluice opens
    if (S.joltT > 0) { S.joltT = Math.max(0, S.joltT - dt); wheelG.rotation.z = -S.turn - 0.35 * Math.sin((1 - S.joltT / 0.6) * Math.PI); }
    else if (S.lowing && S.low < 1) { S.turn += 2.2 * dt; wheelG.rotation.z = -S.turn; }
    if (S.opening && S.locker < 1) { S.locker = Math.min(1, S.locker + dt / 0.5); doorG.rotation.y = 1.7 * sm(S.locker); }
    // the spurt: shown by the story's clock (jetPhase), only once the water is off the stub
    const ph = S.low >= 1 ? H.jetPhase(t) : 'off';
    jet.visible = ph === 'spurt'; puff.visible = ph !== 'off' && ph !== 'rest';
    if (jet.visible) { jetM.opacity = 0.55 + 0.15 * Math.sin(t * 40); jet.scale.set(1, 1, 1 + 0.06 * Math.sin(t * 31)); }
    if (puff.visible) { puff.material.opacity = ph === 'warn' ? 0.25 + 0.2 * Math.sin(t * 30) : 0.5; puff.scale.setScalar(ph === 'warn' ? 0.35 : 0.8); }
    if (S.low <= 0) { S.bubT = (S.bubT + dt) % 2.2; const u = S.bubT / 1.2; bub.visible = u < 1; if (bub.visible) { bub.scale.setScalar(1 + u * 3); bub.material.opacity = 0.45 * (1 - u); } }
    else bub.visible = false;
  });
  const W = (x, z) => B.world(x, z);
  // (LOADFOOT-1712: the footing is a floor of the hall's: a save made standing on it loads him there, not at the hall's
  //  spawn — Game.onRoomFloor keeps a load's spot only inside the room's floor rectangles. ?loadfoot1712=old: as before)
  if (LOADFOOT1712 && Array.isArray(R.bounds)) { const a0 = W(FOOT.x0 - 0.25, FOOT.z0 - 0.25), a1 = W(FOOT.x1 + 0.25, FOOT.z1 + 0.25); R.bounds.push({ x0: Math.min(a0.x, a1.x), x1: Math.max(a0.x, a1.x), z0: Math.min(a0.z, a1.z), z1: Math.max(a0.z, a1.z) }); }
  const H = {
    // where he stands for each (hall metres → world)
    wheel: { ...W(WHEEL.x, WHEEL.z + 0.85), y: PLAT, face: Math.PI },
    latch: { ...W(CU + 0.72, CZ + 0.3), y: 0.75 },
    locker: { ...W(FOOT.x0 + 0.62, LOCKER.z), y: FOOT.top, face: -Math.PI / 2 },
    stairTop: { ...W(FOOT.x0 - 0.5, FOOT.z1 + 1.2), a: Math.PI / 2 },
    foot: { ...W((FOOT.x0 + FOOT.x1) / 2, (FOOT.z0 + FOOT.z1) / 2), x0: W(FOOT.x0, 0).x, x1: W(FOOT.x1, 0).x, z0: W(0, FOOT.z0).z, z1: W(0, FOOT.z1 + 1.6).z, y: FOOT.top },
    jet: { ...W(FOOT.x0 + 1.0, JET.z), z: W(0, JET.z).z, x1: W(FOOT.x1 + 0.1, 0).x, half: 0.5 },
    // the spurt's rhythm (4.4 s): 2.6 s quiet, 0.6 s hiss (the warning), 1.2 s spurt
    jetPhase(t) { const u = t % 4.4; return u < 2.6 ? 'rest' : u < 3.2 ? 'warn' : 'spurt'; },
    setFit(b) { S.fit = b; handle.visible = b; },
    setChained(b) { chainG.visible = b; },
    get chained() { return chainG.visible; },
    setLatch(on, instant = false) { S.latch = on; if (on || instant) { latchT = on ? 1 : 0; latchAt(on ? 0 : 1); } },
    get latched() { return S.latch; },
    setLow(b, instant = false) { if (!b) { S.low = 0; S.lowing = false; } else { S.lowing = true; if (instant) S.low = 1; } applyLow(); },
    get low() { return S.low >= 1; },
    get draining() { return S.lowing && S.low < 1; },
    jolt() { S.joltT = 0.6; },
    setLocker(open, instant = false) { S.opening = open; if (!open || instant) { S.locker = open ? 1 : 0; doorG.rotation.y = 1.7 * sm(S.locker); } },
  };
  // the latch: a target for the ball (it is across the water); the story's onLatch knocks it off
  R.ballTargets.push({ x: H.latch.x, y: 0.75, z: H.latch.z, r: 0.6, material: 'machine', result: 'switch', get done() { return !S.latch || !H.onLatch; }, onHit(p) { H.onLatch?.(p); } });
  // the locker: a blow (fist, sword, kick, or the ball thrown at it: the attack key throws it while it is the weapon in
  // hand) opens it once the water is off it (the story's onLocker)
  const LX = W(lx, lz);
  R.ballTargets.push({ x: LX.x + 0.1, y: LOCKER.y0 + lh / 2, z: LX.z, r: 0.7, material: 'machine', result: 'hit', get done() { return S.locker > 0 || S.low < 1 || !H.onLocker || !H.lockerReach?.(); }, onHit() { if (H.lockerReach?.()) H.onLocker?.(); } });   // (only from the footing: lockerReach, the story's)
  R.meleeHit = ({ hero, inArc, hitSet }) => {
    if (!H.onLocker || S.locker > 0 || S.low < 1 || hitSet.has(H) || Math.abs(hero.pos.y - FOOT.top) > 0.5 || !inArc(LX.x, LX.z, 0.45)) return false;
    hitSet.add(H); H.onLocker(); return true;
  };
  H.setFit(false); H.setChained(true); H.setLatch(true, true); H.setLow(false); H.setLocker(false, true);
  return H;
}

// the crank in the treasure room: leaning on the north wall under Arthur's chalk
export function buildVault231({ B, R, BZ }) {
  const g = new THREE.Group(); g.position.set(-0.75, 0, BZ + 0.2); g.rotation.x = -0.22; B.group.add(g);
  const ck = new P.Kit(g);
  ck.add(rbox(0.06, 0.78, 0.06, 0.01), MAT.iron(), 0, 0.4, 0);
  ck.add(rbox(0.12, 0.12, 0.12, 0.015), MAT.iron(), 0, 0.06, 0);
  ck.add(rbox(0.06, 0.06, 0.3, 0.01), MAT.iron(), 0, 0.78, 0.13);
  ck.add(cyl(0.03, 0.03, 0.18, 8), MAT.paint('#6a4a2a', 0.8), 0, 0.78, 0.33, 0, { rx: Math.PI / 2 });
  // the chalk on its handle: a pale band
  ck.add(rbox(0.065, 0.16, 0.065, 0.005), MAT.flat('#e8e8e0', 0.9), 0, 0.55, 0);
  ck.flush();
  B.ccol(-0.75, BZ + 0.2, 0.12, 0.9, { noStand: true });
  return {
    crank: { ...B.world(-0.75, BZ + 1.05), y: 0, face: Math.PI },
    setCrank(here) { g.visible = here; },
  };
}

// Up in the lower town: the Water Works' key box on Fosse's office (the pink house), on its south wall facing the street
// hatch, at hand height. Fosse's box key opens it: the sluice key on its tag and Ruddle's drawing rolled round it.
// (world metres; the house's own numbers from world.houses, so a move of the house carries it along)
export function buildStreet231(physics, world) {
  const hs = world?.houses?.find((h) => h.id === 'pink');
  if (!hs) return null;
  // local (lx along its width, lz out of its front) -> world, as the house's own rotation (ry) turns it
  const c = Math.cos(hs.ry), sn = Math.sin(hs.ry);
  const at = (lx, lz) => ({ x: hs.x + lx * c + lz * sn, z: hs.z - lx * sn + lz * c });
  const LZ = 0.35, face = hs.w / 2, B0 = at(face, LZ), out = at(face + 1, LZ);
  const nx = out.x - B0.x, nz = out.z - B0.z;   // (the wall's outward normal, a unit vector)
  const gy = physics.groundAt(B0.x + nx * 0.6, B0.z + nz * 0.6);
  const g = new THREE.Group(); g.name = 'sewers231-keybox';
  g.position.set(B0.x + nx * 0.075, gy + 1.15, B0.z + nz * 0.075); g.rotation.y = Math.atan2(nx, nz);   // (its front faces out)
  (world.root || world.scene)?.add(g);
  const k = new P.Kit(g), boxM = MAT.paint('#2f5a4a', 0.55);
  const BW = 0.44, BH = 0.52, BD = 0.13;
  // the body (open at the front), a little roof, the hinge side's two knuckles
  k.add(rbox(BW, BH, 0.02, 0.006), boxM, 0, BH / 2, -BD / 2 + 0.01);
  for (const s2 of [-1, 1]) k.add(rbox(0.02, BH, BD, 0.006), boxM, s2 * (BW / 2 - 0.01), BH / 2, 0);
  for (const y of [0.01, BH - 0.01]) k.add(rbox(BW, 0.02, BD, 0.006), boxM, 0, y, 0);
  k.add(rbox(BW + 0.06, 0.03, BD + 0.05, 0.01), boxM, 0, BH + 0.02, 0.01);
  k.add(new THREE.BoxGeometry(BW - 0.04, BH - 0.04, 0.005), MAT.flat('#141a18', 1), 0, BH / 2, -BD / 2 + 0.025);
  k.flush();
  // inside: two hooks, the sluice key on a pale tag and the drawing rolled round it (shown while they are there)
  const inside = new THREE.Group(); g.add(inside);
  {
    const ik = new P.Kit(inside);
    for (const x of [-0.1, 0.08]) ik.add(cyl(0.006, 0.006, 0.05, 5), MAT.brass(), x, BH - 0.12, -0.03, 0, { rx: Math.PI / 2 });
    ik.add(torus(0.022, 0.006, 4, 10), MAT.brass(), -0.1, BH - 0.15, -0.01);
    ik.add(rbox(0.016, 0.1, 0.008, 0.003), MAT.brass(), -0.1, BH - 0.22, -0.01);
    ik.add(rbox(0.07, 0.045, 0.004, 0.002), MAT.flat('#e8e0c8', 0.9), -0.1, BH - 0.3, -0.005);
    ik.add(cyl(0.028, 0.028, 0.3, 10), MAT.flat('#efe6cc', 0.85), 0.08, BH / 2 - 0.05, -0.02);
    ik.add(torus(0.03, 0.005, 4, 10), MAT.paint('#a03a2a', 0.7), 0.08, BH / 2 - 0.05, -0.02, 0, { rx: Math.PI / 2 });
    ik.flush();
  }
  // the door: a hinge on its left, a brass plate (WATER WORKS · KEYS), a small lock
  const door = new THREE.Group(); door.position.set(-BW / 2, 0, BD / 2); g.add(door);
  {
    const dk = new P.Kit(door);
    dk.add(rbox(BW, BH, 0.018, 0.006), boxM, BW / 2, BH / 2, 0);
    dk.add(plane(0.3, 0.1), plateM(), BW / 2, BH * 0.68, 0.011);
    dk.add(cyl(0.016, 0.016, 0.012, 10), MAT.brass(), BW - 0.06, BH * 0.4, 0.012, 0, { rx: Math.PI / 2 });
    dk.flush();
  }
  // a thin solid so he does not walk into it (above the knee: no floor)
  physics.add({ type: 'box', x: B0.x + nx * 0.075, z: B0.z + nz * 0.075, hw: Math.abs(nx) > 0.5 ? BD / 2 + 0.02 : BW / 2 + 0.02, hd: Math.abs(nx) > 0.5 ? BW / 2 + 0.02 : BD / 2 + 0.02, top: gy + 1.15 + BH + 0.05, bottom: gy + 1.0, noStand: true, seeThrough: true });
  let open = 0, want = 0;
  const S2 = {
    box: { x: B0.x + nx * 0.75, z: B0.z + nz * 0.75, y: gy, face: Math.atan2(-nx, -nz), at: { x: g.position.x, y: g.position.y + BH / 2, z: g.position.z } },
    setBox(isOpen, full, instant = false) { want = isOpen ? 1 : 0; inside.visible = full; if (instant) { open = want; door.rotation.y = -1.9 * open; } },
    update(dt) { if (open !== want) { open = want > open ? Math.min(want, open + dt / 0.35) : Math.max(want, open - dt / 0.35); door.rotation.y = -1.9 * open; } },
  };
  S2.setBox(false, true, true);
  return S2;
}
