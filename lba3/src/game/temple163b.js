// TEMPLE-163 phase 2 (ORDER-163b; docs/lba-maturity/TEMPLE-163-brief.he.md §3, TEMPLE-163.md "שלב 2"): the Temple of Bù's
// secrets and return visits, the places. The story: story/temple163b.js. Switches: `?temple163=old` (none of phase 1 or 2)
// and `?temple163b=old` (phase 1 only). Our own art only.
//
// The Broken Cart: the tour staff's hoist, which the Project took over to lift its cores to the store in the upper hall.
//   butemple: a siding off the tour cart's miss loop (row 12) north into the pocket under the hall's north wall, ending on
//     the hoist's platform under its frame; the Project's service cart lies on its side beside it (the tremor dropped
//     the cage, the cart rolled off it and tipped), its cores spilled
//   buhall: the hoist's head at the north end of the ride's west lane, at the foot of the stair from the entrance: the
//     frame, the shaft (shut by a chain until the platform is up), the brake lever rusted half-over
// The Silent Bells: bu_old, the tour's last room: the three end bells on their rail on the north wall east of the stair,
//   hung at three heights, each of its own size (its own note); the Project tied their clappers (TREMOR WATCH)
// CONTRACT (story/temple163b.js reads): R.t163b of butemple, buhall and bu_old
import * as THREE from 'three';
import { MAT, rbox, plane, cyl, sphere, torus, lathe, canvasTex } from './props.js';
import { glowSprite } from './interiors.js';
import { TEMPLE163B as T163B, TLEVER, NOLENS } from './temple161plan.js';
import { route, rails, plate2 } from './temple163.js';
import { HOLES, opening, rect } from './holes2512.js';   // (HOLES-2512: real openings; ?holes2512=old)

export const TEMPLE163B = T163B;   // (the switch lives in the plan: its wall gap is read there)

// the places, in cells (i east, j south)
export const P163B = {
  // butemple: the siding from the loop, the hoist's platform, the tipped cart, where he stands on arriving
  bare: [16.2, 13.0],
  sid: [[25.4, 12.15], [23.6, 11.95], [22.6, 11.3], [22.6, 10.9]], hoistD: [22.6, 10.95], tipped: [25.0, 10.85], cordD: [21.3, 11.7], standD: [23.9, 12.7],
  // buhall: the hoist's head at the west lane's north end (the lane's rails at i 42.5), its lever, his spot
  hoistU: [42.5, 10.93], leverU: [40.9, 11.9], cordU: [44.2, 10.6], standU: [42.5, 13.1],
  // bu_old: the end bells on the north wall, east of the stair: [i, height over the floor, size] (the size gives the
  // note: the big one low, the small one high); the order the tour rang them (the ticket's punched marks, Odo's tune):
  // the middle height, the top, the bottom
  bells: [[13.8, 2.45, 1.0], [15.1, 1.55, 1.25], [16.4, 2.0, 0.78]], tune: [2, 0, 1],
};

// the Project's service cart: a low steel tub on four small wheels, the Project's orange band, a crate of cores in it
export function svcCart() {
  const g = new THREE.Group(), add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); if (o.rx) me.rotation.x = o.rx; if (o.rz) me.rotation.z = o.rz; if (o.ry) me.rotation.y = o.ry; me.castShadow = true; me.receiveShadow = true; g.add(me); return me; };
  const tub = MAT.plates('#6a7078', 1), band = MAT.flat('#e8762a', 0.6), iron = MAT.iron();
  add(rbox(0.9, 0.46, 1.36, 0.05), tub, 0, 0.5, 0);
  add(rbox(0.94, 0.1, 1.4, 0.02), band, 0, 0.66, 0);
  add(rbox(0.8, 0.04, 1.26, 0.01), MAT.flat('#2a2624'), 0, 0.74, 0);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) add(cyl(0.14, 0.14, 0.08, 12), iron, sx * 0.42, 0.16, sz * 0.44, { rz: Math.PI / 2 });
  for (const sz of [-1, 1]) add(rbox(0.12, 0.08, 0.12, 0.01), iron, 0, 0.38, sz * 0.74);   // (the couplings)
  // its load: a core crate, three cores in it
  const crate = new THREE.Group(); crate.position.set(0, 0.74, 0.1); g.add(crate);
  { const c = new THREE.Mesh(rbox(0.62, 0.22, 0.9, 0.02), MAT.planks('honey')); c.position.y = 0.11; c.castShadow = true; crate.add(c);
    for (let n = 0; n < 3; n++) { const r = new THREE.Mesh(cyl(0.05, 0.05, 0.82, 7), MAT.stone('grey', 1)); r.rotation.x = Math.PI / 2; r.position.set(-0.18 + n * 0.18, 0.25, 0); crate.add(r); } }
  return { g, crate };
}

// a hoist's frame over a platform: two posts, a beam, the sheave; the platform (a pivot moved by the story) with its
// chains up to the beam. y0: the deck's height; ry: 0, the cart's way north-south
function hoist(B, k, x, z, y0, { rust, deckLen = 1.75, frameH = 2.6 }) {
  const dark = MAT.wood('dark'), iron = MAT.iron();
  for (const s of [-1, 1]) { k.add(rbox(0.18, frameH, 0.18, 0.02), dark, x + s * 0.88, y0 + frameH / 2 - 0.05, z); B.col(x + s * 0.88, z, 0.1, 0.1, y0 + frameH, { noStand: true }); }
  k.add(rbox(2.0, 0.2, 0.22, 0.02), dark, x, y0 + frameH, z);
  for (const s of [-1, 1]) k.add(rbox(0.1, 0.5, 0.1, 0.01), dark, x + s * 0.6, y0 + frameH - 0.3, z, 0, { rz: s * 0.7 });
  const sheave = k.pivot(x, y0 + frameH + 0.28, z, 0);
  { const w = new THREE.Mesh(torus(0.26, 0.05, 6, 18), iron); w.rotation.y = Math.PI / 2; sheave.add(w); const h = new THREE.Mesh(cyl(0.05, 0.05, 0.24, 8), MAT.brass()); h.rotation.z = Math.PI / 2; sheave.add(h); }
  // the platform: a timber deck in an iron frame, its rails, four chains up to the beam (they shorten as it rises)
  const plat = new THREE.Group(); plat.position.set(x, y0, z); B.group.add(plat);
  { const d = new THREE.Mesh(rbox(1.3, 0.1, deckLen, 0.02), MAT.planks('dark')); d.position.y = -0.05; d.receiveShadow = true; plat.add(d);
    for (const s of [-1, 1]) { const e = new THREE.Mesh(rbox(0.06, 0.12, deckLen, 0.01), iron); e.position.set(s * 0.66, -0.04, 0); plat.add(e); const r = new THREE.Mesh(rbox(0.07, 0.07, deckLen, 0.01), rust); r.position.set(s * 0.42, 0.035, 0); plat.add(r); } }
  const chains = [];
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const c = new THREE.Mesh(cyl(0.015, 0.015, 1, 4), iron); c.position.set(sx * 0.6, 0, sz * (deckLen / 2 - 0.1)); plat.add(c); chains.push(c); }
  const top = y0 + frameH;
  const H = { plat, sheave, chains, y0, top, x, z,
    // h: how far up (0: at the deck's floor); seen: the platform shown at all
    set(h, seen = true) {
      plat.visible = !!seen; plat.position.y = y0 + h;
      for (const c of chains) { const L = Math.max(0.05, top - (y0 + h)); c.scale.y = L; c.position.y = L / 2; }
      sheave.rotation.x = -h * 3;
    } };
  H.set(0);
  return H;
}

// ================================================================ butemple: the siding, the hoist's foot, the tipped cart
export function down163b({ B, T, k, R }) {
  const { X, Z, Y } = T, P = P163B, rust = T.rust;
  for (const c of [P.hoistD, P.tipped, P.cordD, P.standD, ...P.sid]) T.reserve(c[0], c[1], 1);
  const yT = Y(P.hoistD[0], P.hoistD[1]);
  const out = (R.t163b = {});
  // the siding: off the loop's west-going stretch, curving north into the pocket, onto the platform
  const sid = route(T, P.sid.map(([i, j]) => [i, j, yT]), 0.9);
  rails(k, sid, rust, 0, sid[sid.length - 1].s - 0.9);
  const hx = X(P.hoistD[0]), hz = Z(P.hoistD[1]);
  const H = hoist(B, k, hx, hz, yT + 0.1, { rust, deckLen: 1.65, frameH: 2.45 });
  out.hoist = H;
  // (the deck: stood on while it is down)
  out.deckCol = B.col(hx, hz, 0.65, 0.8, yT + 0.1, { seeThrough: true });
  // the tour staff's old sign on the wall behind it, the Project's stencil over it
  k.add(plane(1.5, 0.36), plate2('STAFF ONLY · HOIST', '#2f6a7a', '#f2e6c8', 384, 96), hx, yT + 2.0, Z(10) + 0.04);
  k.add(plane(1.0, 0.3), plate2('BU-70 CORES ▲ STORE', '#e8762a', '#2a1a10', 320, 96), hx + 0.15, yT + 1.55, Z(10) + 0.05, 0, { rz: -0.05 });
  // the bell-pull that calls the platform down (the staff's: a cord down the frame's west post, a red grip)
  k.add(cyl(0.012, 0.012, 1.4, 4), MAT.flat('#c8a878', 0.9), X(P.cordD[0]), yT + 1.5, Z(P.cordD[1]));
  k.add(cyl(0.04, 0.03, 0.14, 6), MAT.flat('#c83a2a', 0.6), X(P.cordD[0]), yT + 0.85, Z(P.cordD[1]));
  // the service cart: lying on its side east of the platform (moved by the story), its cores spilled
  const C = svcCart(); B.group.add(C.g);
  out.cart = C;
  out.tippedAt = { x: X(P.tipped[0]), z: Z(P.tipped[1]), y: yT };
  out.spill = new THREE.Group(); B.group.add(out.spill);
  for (let n = 0; n < 5; n++) { const m = new THREE.Mesh(cyl(0.05, 0.05, 0.8, 7), MAT.stone('grey', 1)); m.rotation.set(Math.PI / 2, 0, 0.4 + n * 0.55); m.position.set(X(P.tipped[0]) + 0.9 + (n % 3) * 0.28, yT + 0.05, Z(P.tipped[1]) - 0.35 + n * 0.2); m.castShadow = true; out.spill.add(m); }
  out.tipCol = B.col(X(P.tipped[0]), Z(P.tipped[1]), 0.8, 0.5, yT + 0.8, { noStand: true });
  out.world = (c) => ({ x: B.cx + X(c[0]), z: B.cz + Z(c[1]) });
  out.hoistW = out.world(P.hoistD); out.tipW = out.world(P.tipped);
  out.yT = yT;
  T.lamp(P.hoistD[0] + 1.2, 11.2, '#ffd8a0');
  // A Message for Arthur: the kiosk's last wind-up tour cart on the counter's south end, its key out, the spring gone
  {
    const c = [32.2, 5.0], yk = Y(c[0], c[1]) + 1.06, tx = X(c[0]) - 0.3, tz = Z(c[1]) - 0.37;   // (before the glass balls, between the first two)
    const toy = k.pivot(tx, yk, tz, Math.PI / 2 + 0.2);
    const red = MAT.flat('#c8452f', 0.5), br = MAT.brass();
    for (const [geo, m, x, y, z] of [[rbox(0.25, 0.09, 0.14, 0.02), red, 0, 0.06, 0], [rbox(0.26, 0.015, 0.15, 0.005), MAT.flat('#f2e6c8'), 0, 0.1, 0]]) { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); me.castShadow = true; toy.add(me); }
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = new THREE.Mesh(cyl(0.03, 0.03, 0.015, 10), MAT.iron()); w.rotation.x = Math.PI / 2; w.position.set(sx * 0.08, 0.025, sz * 0.075); toy.add(w); }
    { const kk = new THREE.Mesh(rbox(0.05, 0.025, 0.008, 0.003), br); kk.position.set(0.02, 0.02, 0.16); kk.rotation.z = 0.6; toy.add(kk); }
    out.toy = { g: toy, x: B.cx + X(c[0]) - 0.95, z: B.cz + Z(c[1]) - 0.37, y: yk - 1.06 };
  }
  // The Other Sky: under the tour map's paint, a cut engraving (the lens shows it): a ring of stars round two suns that
  // are not ours, a line from it down to the shell. And over the great relief, the stars it throws once the shell's
  // model is turned to it (hidden till then; the story fades them)
  {
    const tex = canvasTex(256, 160, (x, w, h) => {
      x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(190,240,255,0.95)'; x.fillStyle = 'rgba(190,240,255,0.95)'; x.lineWidth = 2;
      const S = [[70, 60, 9], [100, 74, 6]], R = [[30, 30], [128, 20], [170, 46], [190, 96], [150, 132], [90, 140], [40, 112]];
      for (const [px, py, r] of S) { x.beginPath(); x.arc(px, py, r, 0, Math.PI * 2); x.stroke(); }
      for (const [px, py] of R) { x.beginPath(); x.arc(px, py, 3, 0, Math.PI * 2); x.fill(); }
      x.beginPath(); R.forEach(([px, py], n) => (n ? x.lineTo(px, py) : x.moveTo(px, py))); x.closePath(); x.setLineDash([4, 5]); x.stroke(); x.setLineDash([]);
      x.beginPath(); x.moveTo(190, 96); x.lineTo(236, 150); x.stroke(); x.beginPath(); x.arc(236, 150, 7, Math.PI, 0); x.stroke();
    });
    const ym = Y(12.6, 13.6);
    const eng = new THREE.Mesh(plane(2.2, 1.375), new THREE.MeshBasicMaterial({ map: tex, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    eng.position.set(X(12.6), ym + 1.75, Z(13) + 0.07); B.group.add(eng);
    out.engraving = { mesh: eng, x: B.cx + X(12.6), z: B.cz + Z(13) + 0.6, y: ym + 1.75 };
    const yr = Y(21.5, 2.5), stars = new THREE.Group(); stars.visible = false; B.group.add(stars);
    const at = (i, y, c, sz) => { const sp = glowSprite(c, sz, 0.9); sp.position.set(X(i), yr + y, Z(1) + 0.4); stars.add(sp); };
    at(19.6, 4.2, '#ffd890', 1.2); at(20.8, 3.9, '#ffb070', 0.8);   // (two suns, not ours)
    for (const [i, y] of [[16.6, 5.0], [21.6, 5.3], [24.3, 4.8], [25.6, 3.6], [23.6, 2.7], [20.4, 2.5], [17.3, 3.1]]) at(i, y, '#bff4ff', 0.45);
    out.stars = stars;
  }
  // the world after chapter 4: the Project's crates on the platform's south edge, east of the stair down (gone once the
  // dig is done: pale squares where they stood). Their own group and colliders: the story shows the one or the other
  {
    const cr = new THREE.Group(), pale = new THREE.Group(); B.group.add(cr); B.group.add(pale);
    const cols = [];
    for (const [i, j, w, h, d, a, y] of [[26.6, 19.35, 0.9, 0.62, 0.62, 0.1, 0], [27.7, 19.4, 0.8, 0.55, 0.6, -0.08, 0], [27.1, 19.35, 0.7, 0.45, 0.5, 0.3, 0.62], [29.4, 19.4, 0.62, 0.62, 0.62, 0.0, 0]]) {
      const yy = Y(i, j) + y;
      const m = new THREE.Mesh(rbox(w, h, d, 0.02), MAT.planks('honey')); m.position.set(X(i), yy + h / 2, Z(j)); m.rotation.y = a; m.castShadow = m.receiveShadow = true; cr.add(m);
      const b = new THREE.Mesh(plane(w * 0.7, 0.16), MAT.flat('#e8762a', 0.7)); b.position.set(X(i) + Math.sin(a) * (d / 2 + 0.005), yy + h * 0.6, Z(j) + Math.cos(a) * (d / 2 + 0.005)); b.rotation.y = a; cr.add(b);
      if (!y) { cols.push(B.col(X(i), Z(j), w / 2, d / 2, yy + h, { noStand: true }));
        const q = new THREE.Mesh(plane(w, d), MAT.flat('#cdbb98', 0.95)); q.rotation.x = -Math.PI / 2; q.rotation.z = a; q.position.set(X(i), Y(i, j) + 0.012, Z(j)); pale.add(q); }
    }
    out.crates = { g: cr, pale, set(b) { cr.visible = !!b; pale.visible = !b; for (const c of cols) { c.enabled = !!b; B.physics.update(c); } } };
  }
  // The Last Tour: where the route board hung for years, before the Project carried it to the far platform: a paler
  // square on the trench's north wall, its two hooks empty (Odo's wrong stop)
  {
    const bx = X(P.bare[0]), bz = Z(13);
    k.add(plane(2.3, 1.55), TLEVER ? bareSquare() : MAT.flat('#b8a888', 0.95), bx, yT + 1.75, bz + 0.035);
    for (const s of [-1, 1]) k.add(cyl(0.025, 0.025, 0.14, 6), MAT.iron(), bx + s * 0.95, yT + 2.6, bz + 0.09, 0, { rx: Math.PI / 2 });
    T.reserve(P.bare[0], 14, 1);
  }
}

// (TEMPLELEVER-2212: the bare square, a plain tan panel, read as a missing picture: the board's old outline and a note)
const bareSquare = () => MAT.map(canvasTex(460, 310, (x, w, h) => {
  x.fillStyle = '#b8a888'; x.fillRect(0, 0, w, h);
  for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(90,70,45,${(i % 5) * 0.02})`; x.fillRect((i * 83) % w, (i * 47) % h, 9, 4); }
  x.strokeStyle = 'rgba(90,70,45,0.35)'; x.lineWidth = 10; x.strokeRect(16, 16, w - 32, h - 32);
  x.save(); x.translate(w / 2, h / 2); x.rotate(-0.04);
  x.fillStyle = '#f2e6c8'; x.fillRect(-165, -70, 330, 140); x.strokeStyle = '#e8762a'; x.lineWidth = 6; x.strokeRect(-165, -70, 330, 140);
  x.fillStyle = '#2a1a10'; x.textAlign = 'center'; x.font = 'bold 34px sans-serif'; x.fillText('ROUTE BOARD', 0, -20); x.fillText('MOVED TO THE', 0, 18); x.fillText('FAR PLATFORM', 0, 54); x.restore();
}), 0.95);
// ================================================================ buhall: the hoist's head
export function up163b({ B, T, k, R }) {
  const { X, Z, Y } = T, P = P163B, rust = T.rust || T.railM;
  for (const c of [P.hoistU, P.leverU, P.cordU, P.standU]) T.reserve(c[0], c[1], 1);
  const y6 = Y(P.hoistU[0], 11.5);          // (the lane's floor; the shaft's cell, row 10, is a layer lower)
  const out = (R.t163b = {});
  const hx = X(P.hoistU[0]), hz = Z(P.hoistU[1]);
  // the shaft: a dark square under the platform, a stone kerb round three sides
  if (HOLES) opening(B.group, { pts: rect(1.4, 1.8), depth: 3.4, wall: 'sand', name: 'hoist' }).g.position.set(hx, y6 - 0.18, hz);
  else k.add(rbox(1.4, 0.04, 1.8, 0.01), MAT.flat('#07060a'), hx, y6 - 0.2, hz);
  for (const s of [-1, 1]) k.add(rbox(0.16, 0.22, 1.85, 0.03), MAT.stone('sand', 1), hx + s * 0.78, y6 + 0.06, hz);
  const H = hoist(B, k, hx, hz, y6, { rust, deckLen: 1.65, frameH: 2.6 });
  out.hoist = H; if (HOLES) H.plat.traverse((o) => { if (o.isMesh) o.renderOrder = 1.6; });   // (seen going down the shaft)
  out.deckCol = B.col(hx, hz, 0.65, 0.8, y6, { seeThrough: true });
  // the chain across the shaft's open side while the platform is down below (he can't step into it)
  const chain = new THREE.Mesh(cyl(0.02, 0.02, 1.5, 4), MAT.iron()); chain.rotation.z = Math.PI / 2; chain.position.set(hx, y6 + 0.75, hz + 0.88); B.group.add(chain);
  for (const s of [-1, 1]) k.add(cyl(0.04, 0.05, 1.0, 6), MAT.brass(), hx + s * 0.78, y6 + 0.5, hz + 0.88);
  const bar = B.col(hx, hz + 0.88, 0.75, 0.08, y6 + 1.6, { noStand: true });
  out.setShut = (b) => { chain.visible = !!b; bar.enabled = !!b; out.deckCol.enabled = !b; };
  // the brake: a long lever on a quadrant, rusted half-over (the story pulls it)
  const lx = X(P.leverU[0]), lz = Z(P.leverU[1]);
  k.at(lx, y6, lz, 0, () => { k.add(rbox(0.3, 0.5, 0.3, 0.03), MAT.iron(), 0, 0.25, 0); k.add(torus(0.42, 0.03, 4, 12, Math.PI), MAT.iron(), 0, 0.5, 0, Math.PI / 2); });
  B.col(lx, lz, 0.18, 0.18, y6 + 1.2, { noStand: true });
  const lever = k.pivot(lx, y6 + 0.5, lz, Math.PI / 2);
  { const m = new THREE.Mesh(cyl(0.03, 0.03, 1.0, 6), MAT.steel()); m.position.y = 0.5; lever.add(m); const kn = new THREE.Mesh(sphere(0.06, 6, 5), MAT.flat('#c83a2a', 0.6)); kn.position.y = 1.0; lever.add(kn); }
  out.lever = { g: lever, x: B.cx + lx, z: B.cz + lz, y: y6, set(off) { lever.rotation.z = off ? -0.9 : 0.25; } };
  // The Missing Explorer: Vera's mug by her note on the sorting table, the tea long cold (shown while she is shut in below)
  {
    const cup = k.pivot(X(58.5) + 0.55, Y(58.5, 11.5) + 0.92, Z(11.5) + 0.22, 0);
    { const m = new THREE.Mesh(cyl(0.045, 0.04, 0.1, 10), MAT.flat('#e8e0d0', 0.5)); m.position.y = 0.05; cup.add(m); const t = new THREE.Mesh(cyl(0.038, 0.038, 0.004, 10), MAT.flat('#6a4020', 0.3)); t.position.y = 0.088; cup.add(t); }
    out.cup = cup;
  }
  out.lever.set(false);
  k.add(plane(1.2, 0.3), plate2('STAFF HOIST · DOWNSTAIRS', '#2f6a7a', '#f2e6c8', 384, 96), hx, y6 + 2.2, Z(10) + 0.04);
  k.add(plane(0.9, 0.28), plate2('BRAKE ON · BU-70', '#e8762a', '#2a1a10', 320, 96), lx, y6 + 1.35, lz + 0.2);
  k.add(cyl(0.012, 0.012, 1.4, 4), MAT.flat('#c8a878', 0.9), X(P.cordU[0]), y6 + 1.5, Z(P.cordU[1]));
  k.add(cyl(0.04, 0.03, 0.14, 6), MAT.flat('#c83a2a', 0.6), X(P.cordU[0]), y6 + 0.85, Z(P.cordU[1]));
  k.add(rbox(0.06, 0.06, 2.6, 0.01), MAT.wood('dark'), X(P.cordU[0]), y6 + 1.3, Z(P.cordU[1]) - 0.1);
  const C = svcCart(); B.group.add(C.g); C.g.visible = false;
  out.cart = C;
  out.world = (c) => ({ x: B.cx + X(c[0]), z: B.cz + Z(c[1]) });
  out.hoistW = out.world(P.hoistU);
  out.yT = y6;
  T.lamp(P.hoistU[0] - 1.2, 11.5, '#ffd8a0');
}

// ================================================================ bu_old: the end bells (The Silent Bells)
export function old163b({ B, T, k, R }) {
  const { X, Z, Y, W } = T, y0 = Y(9, 8), zW = Z(1);
  const bells = [];
  // the rail: a dark timber beam on two iron brackets, the length of the three, and a painted strip under it
  k.add(rbox(3.6, 0.14, 0.14, 0.02), MAT.wood('dark'), X(15.1), y0 + 2.95, zW + 0.2);
  for (const i of [13.3, 16.9]) k.add(rbox(0.06, 0.4, 0.26, 0.01), MAT.iron(), X(i), y0 + 2.8, zW + 0.13);
  k.add(plane(1.6, 0.3), plate2('THE END BELLS · RING ME', '#7a3a2a', '#f2e6c8', 512, 96), X(15.1), y0 + 3.3, zW + 0.02);
  for (const [i, h, sz] of P163B.bells) {
    // its cord from the rail, the bell, the clapper under it; the Project's wire from the clapper to the rim, a tag
    const top = y0 + 2.88, by = y0 + h, x = X(i), z = zW + 0.22;
    k.add(cyl(0.012, 0.012, top - by - 0.02, 4), MAT.flat('#8a6a4a'), x, (top + by) / 2, z);
    const g = k.pivot(x, by, z, 0);
    const m = new THREE.Mesh(lathe([[0.001, 0.0], [0.11, -0.02], [0.15, -0.22], [0.2, -0.3], [0.09, -0.28], [0.07, -0.03], [0.001, 0.0]].map(([r, y]) => [r * sz, y * sz]), 14), MAT.brass()); m.castShadow = true; g.add(m);
    const clap = new THREE.Mesh(sphere(0.035 * sz, 6, 5), MAT.iron()); clap.position.y = -0.27 * sz; g.add(clap);
    const wire = new THREE.Group(); g.add(wire);
    { const w = new THREE.Mesh(rbox(0.012, 0.012, 0.2 * sz, 0.002), MAT.flat('#3a3a40')); w.position.set(0, -0.27 * sz, 0.08 * sz); wire.add(w);
      const tag = new THREE.Mesh(plane(0.12, 0.07), MAT.flat('#e8762a', 0.7)); tag.position.set(0.04, -0.34 * sz, 0.2 * sz); wire.add(tag); }
    bells.push({ g, wire, ...W(i, 1.9), y: by - 0.15 * sz, h, sz, swing: 0 });
  }
  // the Project's notice tied to the right bracket
  k.add(plane(0.5, 0.34), plate2('TREMOR WATCH · DO NOT RING', '#e8762a', '#1a1a1a', 256, 96), X(17.2), y0 + 2.1, zW + 0.03);
  T.lamp(15.1, 2.6, '#ffd8a0');
  B.col(X(15.1), zW + 0.25, 1.75, 0.2, y0 + 3.0, { noStand: true });   // (he stands before them, not among them)
  T.reserve(15, 1.5, 2);
  R.t163b = { bells, setTied(b) { for (const q of bells) q.wire.visible = !!b; } };
}

// ================================================================ the house: Arthur's rail model (A Message for Arthur)
// Built by the story on his desk once he has made it (a runtime group in the house's room group: no change to the house
// before it): a board of green felt, the tour line in brass, an oval with its fork and the spur to a little platform, the
// tin cart (the kiosk's toy, its spring mended) and a matchstick lever; along its back five beads for the stabilization
// grid's five stations (they light as the network comes back). E: the cart goes round once, the lever flips the fork,
// it runs off on the spur and back. Local units: metres, its middle at the desk's top.
export function railModel() {
  const g = new THREE.Group(), add = (geo, m, x, y, z, o = {}) => { const me = new THREE.Mesh(geo, m); me.position.set(x, y, z); if (o.rx) me.rotation.x = o.rx; if (o.ry) me.rotation.y = o.ry; if (o.rz) me.rotation.z = o.rz; me.castShadow = !!o.sh; g.add(me); return me; };
  const br = MAT.brass(), felt = MAT.flat('#3a7a4a', 0.95), wood = MAT.wood('honey');
  add(rbox(0.66, 0.03, 0.4, 0.01), wood, 0, 0.015, 0);
  add(rbox(0.62, 0.006, 0.36, 0.002), felt, 0, 0.033, 0);
  const A = 0.2, Bz = 0.1, Y0 = 0.04;
  // the oval: short brass sticks round it
  for (let n = 0; n < 40; n++) { const a = (n / 40) * Math.PI * 2, a2 = ((n + 1) / 40) * Math.PI * 2; const x0 = Math.cos(a) * A, z0 = Math.sin(a) * Bz, x1 = Math.cos(a2) * A, z1 = Math.sin(a2) * Bz;
    add(rbox(Math.hypot(x1 - x0, z1 - z0) + 0.002, 0.006, 0.012, 0.001), br, (x0 + x1) / 2, Y0, (z0 + z1) / 2, { ry: -Math.atan2(z1 - z0, x1 - x0) }); }
  // the spur: from the oval's east end out to a little platform
  const SP = [[A, 0], [0.27, 0.07], [0.29, 0.14]];
  for (let n = 0; n < SP.length - 1; n++) { const [x0, z0] = SP[n], [x1, z1] = SP[n + 1]; add(rbox(Math.hypot(x1 - x0, z1 - z0), 0.006, 0.012, 0.001), br, (x0 + x1) / 2, Y0, (z0 + z1) / 2, { ry: -Math.atan2(z1 - z0, x1 - x0) }); }
  add(rbox(0.08, 0.02, 0.05, 0.005), MAT.stone('sand', 1), 0.29, 0.045, 0.165);
  // the fork's blade and the matchstick lever
  const blade = new THREE.Group(); blade.position.set(A, Y0 + 0.004, 0); g.add(blade);
  { const m = new THREE.Mesh(rbox(0.05, 0.004, 0.008, 0.001), MAT.flat('#e0503a')); m.position.x = 0.02; blade.add(m); }
  const lever = new THREE.Group(); lever.position.set(0.25, 0.036, -0.06); g.add(lever);
  { const m = new THREE.Mesh(cyl(0.003, 0.003, 0.06, 4), MAT.wood('pale')); m.position.y = 0.03; lever.add(m); const h = new THREE.Mesh(sphere(0.007, 6, 4), MAT.flat('#e0503a')); h.position.y = 0.06; lever.add(h); }
  // the cart: the kiosk's toy, sized to the line
  const cart = new THREE.Group(); g.add(cart);
  { const c = new THREE.Mesh(rbox(0.06, 0.025, 0.035, 0.004), MAT.flat('#c8452f', 0.5)); c.position.y = 0.055; c.castShadow = true; cart.add(c); }
  // the label and the five beads of the grid along the back
  add(plane(0.2, 0.04), plate2('THE TEMPLE LINE · A.', '#f2e6c8', '#2a2a3a', 256, 48), -0.15, 0.036, -0.16, { rx: -Math.PI / 2 });
  const beadOff = MAT.flat('#3a3a40', 0.6), beadOn = MAT.glow('#9fe8ff', '#40c8ff', 1.2);
  const beads = [];
  for (let n = 0; n < 5; n++) beads.push(add(sphere(0.011, 8, 6), beadOff, 0.06 + n * 0.05, 0.045, -0.165));
  const setGrid = (k) => { beads.forEach((b, n) => { b.material = n < k ? beadOn : beadOff; }); };
  const onOval = (a) => ({ x: Math.cos(a) * A, z: Math.sin(a) * Bz, ry: -Math.atan2(Math.cos(a) * Bz, -Math.sin(a) * A) });
  const place = (p) => { cart.position.set(p.x, 0, p.z); cart.rotation.y = p.ry; };
  place(onOval(0));
  // one run, t 0..1: round once from the fork (0..0.6), the fork flips (0.6..0.66), out on the spur (..0.82), back
  const run = (t) => {
    const flip = t > 0.6 && t < 0.97;
    blade.rotation.y = flip ? -0.5 : 0; lever.rotation.z = flip ? 0.6 : -0.3;
    if (t <= 0.6) { place(onOval((t / 0.6) * Math.PI * 2)); return; }
    let s = t < 0.66 ? 0 : t < 0.82 ? (t - 0.66) / 0.16 : t < 0.88 ? 1 : 1 - (t - 0.88) / 0.12;
    s = Math.max(0, Math.min(1, s));
    const seg = s * (SP.length - 1), n = Math.min(SP.length - 2, Math.floor(seg)), u = seg - n, [x0, z0] = SP[n], [x1, z1] = SP[n + 1];
    cart.position.set(x0 + (x1 - x0) * u, 0, z0 + (z1 - z0) * u); cart.rotation.y = -Math.atan2(z1 - z0, x1 - x0);
  };
  return { g, run, setGrid, rest() { run(0); } };
}

// ================================================================ bu_cata: the keepers' little room (The Missing Explorer)
// North of the burial room: a small room of the old keepers (cells i 24-29, j 2-4), its door south into the burial room
// at (26, 5): a plank door whose latch is on the inside only; the service way east (j 3, i 30-31) to the landing, behind
// an iron hatch painted over the colour of the stone (the lens shows it). Vera's things in it: her lamp, her satchel.
// After: chalk arrows on the hatch and the door (the Project's other way in; the passage stays the way).
export function cata163b({ B, T, k, R }) {
  const { X, Z, Y, W } = T, y0 = Y(26, 3);
  const out = (R.t163b = {});
  for (const c of [[26, 5], [30, 3], [31, 3], [26.5, 3], [25, 2.5]]) T.reserve(c[0], c[1], 1);
  // the door: its leaf on a hinge at the west side of the gap, the latch's bar on the inside
  const dz = Z(6) - 0.06, dw = 0.82, dh = 2.0;
  const door = k.pivot(X(26) + 0.03, y0, dz, 0);
  { const m = new THREE.Mesh(rbox(dw, dh, 0.07, 0.02), MAT.planks('dark')); m.position.set(dw / 2, dh / 2, 0); m.castShadow = true; door.add(m);
    for (const y of [0.4, 1.6]) { const b = new THREE.Mesh(rbox(dw - 0.06, 0.08, 0.03, 0.005), MAT.iron()); b.position.set(dw / 2, y, -0.05); door.add(b); }
    const bar = new THREE.Mesh(rbox(0.3, 0.05, 0.05, 0.005), MAT.iron()); bar.position.set(dw - 0.18, 1.0, -0.07); door.add(bar); }
  k.add(rbox(1.0, 0.18, 0.3, 0.02), MAT.stone('sand', 1), X(26.5), y0 + dh + 0.09, dz - 0.1);
  const dcol = B.col(X(26.5), Z(5.6), 0.44, 0.3, y0 + 2.4, { noStand: true });
  // the hatch at the landing's west wall: iron, painted the stone's grey, two hinges
  const hx = X(32) - 0.04;
  const hatch = k.pivot(hx, y0, Z(3) + 0.06, 0);
  { const m = new THREE.Mesh(rbox(0.06, 1.85, 0.76, 0.01), MAT.flat('#7a7670', 0.95)); m.position.set(0, 0.925, 0.38); hatch.add(m);
    for (const y of [0.3, 1.5]) { const h = new THREE.Mesh(rbox(0.04, 0.08, 0.12, 0.005), MAT.iron()); h.position.set(0.04, y, 0.06); hatch.add(h); } }
  // (NOLENS-2312: Vera's lamp shows under the hatch and down its edge: found by eye, not with the lens)
  const leak = new THREE.Group(); B.group.add(leak); leak.visible = false;
  if (NOLENS) for (const [w, hh, dz2, y] of [[0.7, 0.035, 0.38, 0.02], [0.03, 1.8, 0.76, 0.93]]) { const m = new THREE.Mesh(plane(w, hh), MAT.glow('#ffd8a0', '#ffb050', 1.8)); m.rotation.y = Math.PI / 2; m.position.set(hx + 0.045, y0 + y, Z(3) + 0.06 + dz2); leak.add(m); }
  k.add(rbox(0.16, 0.24, 0.9, 0.02), MAT.stone('slate', 1), hx + 0.04, y0 + 1.97, Z(3.5));   // (its lintel: low, a head over him)
  const hcol = B.col(X(31.5), Z(3.5), 0.43, 0.43, y0 + 2.4, { noStand: true });
  // the little room: a lamp of the Project's on the floor, her satchel, a stool, the keepers' niches in the north wall
  T.worklamp(24.8, 2.6, 0.4);
  k.add(rbox(0.35, 0.25, 0.14, 0.03), MAT.flat('#6a4a2a', 0.8), X(28.6), y0 + 0.125, Z(2.4), 0.3);
  k.add(cyl(0.18, 0.18, 0.42, 8), MAT.wood('honey'), X(27.6), y0 + 0.21, Z(2.6));
  for (const i of [25.0, 26.5, 28.0]) k.add(plane(0.6, 0.45), MAT.flat('#0e0b0a'), X(i), y0 + 1.3, Z(2) + 0.01);
  T.lamp(26.5, 3.2, '#ffd8a0');
  // the chalk: an arrow and a ring on the hatch's face (landing side) and on the door's (burial room side), once she is out
  const chalk = new THREE.Group(); chalk.visible = false; B.group.add(chalk);
  const ct = canvasTex(96, 96, (x, w, h) => { x.clearRect(0, 0, w, h); x.strokeStyle = 'rgba(245,245,235,0.9)'; x.lineWidth = 5; x.lineCap = 'round';
    x.beginPath(); x.arc(48, 30, 16, 0, Math.PI * 2); x.stroke(); x.beginPath(); x.moveTo(20, 72); x.lineTo(76, 72); x.lineTo(62, 60); x.moveTo(76, 72); x.lineTo(62, 84); x.stroke(); });
  const cm = new THREE.MeshBasicMaterial({ map: ct, transparent: true, depthWrite: false });
  { const a = new THREE.Mesh(plane(0.5, 0.5), cm); a.position.set(hx + 0.08, y0 + 1.0, Z(3.5)); a.rotation.y = Math.PI / 2; chalk.add(a);
    const b = new THREE.Mesh(plane(0.5, 0.5), cm); b.position.set(X(26.5) + 0.62, y0 + 1.2, dz + 0.03); chalk.add(b); }
  out.door = { x: B.cx + X(26.5), z: B.cz + Z(5.0), y: y0, open: false, set(b) { this.open = !!b; door.rotation.y = b ? -1.7 : 0; dcol.enabled = !b; B.physics.update(dcol); } };
  out.hatch = { leak, x: B.cx + X(32.6), z: B.cz + Z(3.5), y: y0, mark: { x: B.cx + hx + 0.3, z: B.cz + Z(3.5), y: y0 + 0.9 }, open: false, set(b) { this.open = !!b; hatch.rotation.y = b ? 1.6 : 0; hcol.enabled = !b; B.physics.update(hcol); } };
  out.vera = { ...W(26.8, 3.0), a: Math.PI * 0.9 };
  out.veraOut = { ...W(25.4, 7.4), a: 0.6 };
  out.knock = { x: B.cx + X(26.5), z: B.cz + Z(5.6), y: y0 + 1.2 };
  out.setChalk = (b) => { chalk.visible = !!b; };
}
