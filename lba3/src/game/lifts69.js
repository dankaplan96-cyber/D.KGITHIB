// LIFTS-69 (the user, 27.11; docs/lba-maturity/LIFTS-69.md): more lifts, as LBA2 has them, behind
// the URL switch ?lifts69=new until the user approves. Without it nothing here is built: no mesh, no collider, no
// prompt, no updater, and Citadel's street furniture is as before.
// Ours (no original layout to match): a deck you stand on, a lever on it and a call lever at each stop, the frame and
// its wheel in view, a winch's clank on the way and a bell at the stop (the game's own sounds: lever, liftWinch,
// rattle, clunk, clang). Each stop is a place Twinsen can already walk to whenever the area is open: a lift only
// saves the walk round, it opens nothing.
//   harbour   Citadel: the harbour yard (2.3 m) ↔ the promenade's south end on the sea wall (6.06 m). LBA2's bollard
//             run across the promenade's end (citadel-layout.js PROPS.bollards [-72.8, 18.7]) gives way to the lift's
//             landing gate (the walk round: east into the street and up the promenade's flight, ~58 m)
//   headland  Citadel: the beach under the lighthouse's headland (2.4 m) ↔ the headland's top (6.06 m), its stop a
//             gangway onto the headland (~35 m round by the path)
// A deck is carried by the game, not by the physics: while it moves with him aboard the game is in a scene of its own
// (no input; the pause menu still opens, the ride waits under it), and he moves with the deck by its own step, so he
// never slides, falls behind or through it; the camera is held and carried with the deck. Gates close every open edge the deck is not at.
// Save: Game.rideSafe (main.js snapshot) is the landing he boarded from while he stands on a deck, so a save made
// mid-ride (Save & quit from the pause menu) loads him at that landing, the deck at its rest stop.
// CONTRACT
//   LIFTS69                      the switch (read once, at load)
//   Lifts69(game)                .interactables(consider, dist) .interact(it) .update(dt) (story/index.js)
//                                .list (built lifts), .lift(id), .debug() (tests/lifts-69.mjs)
import * as THREE from 'three';
import { Batch, tm, pm, bbox, cyl, member } from './kit.js';
import { PROPS, PROM_H } from './citadel-layout.js';
import './text/lifts69.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('lifts69') || ''; } catch { return ''; } })();
export const LIFTS69 = Q !== 'old';   // (approved 29.11: the default; ?lifts69=old)
// MOSQLIFT-812: Mosquibee's honey lift in place of MOSQ-812's plank steps (?mosqlift=old: the steps; ?mosq812=old: neither)
const QS = (() => { try { return String(globalThis.location?.search || ''); } catch { return ''; } })();
export const MOSQLIFT = !/[?&]mosqlift=old\b/.test(QS) && !/[?&]mosq812=old\b/.test(QS);
// PERF-RESEARCH-613 §12 (the main pass's draws from up top): Citadel's two lifts were built on his first frame outdoors,
// after the town's draw and shadow batches were made (Game.init), so every one of their parts was drawn on its own.
// Now Citadel's are built with the story, before those batches: the fixed frame and the boards (and the bell, unless
// it is alone in its 48 m cell) join them as the town's own pieces do (High, the plateau with both lifts in view:
// 470 → 460 main-pass draws, Balanced 417 → 408; the same frame in one boot: 0 differing pixels);
// the parts that move or toggle (the deck and what is on it, the rope, the wheel, the landing gates, the call levers'
// handles) are marked to keep (userData.keep) and drawn on their own as before. The same meshes in the same places.
// `?perf613lift=old`: built on his first frame there, as before.
export const LIFT613 = !/[?&]perf613lift=old\b/.test(QS);

// the harbour lift's landing takes the place of LBA2's bollard run across the promenade's south end (only with the
// switch: island.js lays PROPS when Citadel is built, after this module is loaded)
if (LIFTS69) {
  const i = PROPS.bollards.findIndex((b) => b[0] === -72.8 && b[1] === 18.7);
  if (i >= 0) PROPS.bollards.splice(i, 1);
}

const SIDE = { n: [0, -1], s: [0, 1], e: [1, 0], w: [-1, 0] };
// (every guard's collider stands this far over its floor though drawn at 1 m: a jump, 1.19 m, cleared 1 m rails — island.js C66)
const JUMP = 1.9;
const smooth = (k) => k * k * (3 - 2 * k);
// the sites (world metres). deck: its centre in plan and half sizes; stops: the deck's top at each stop ({x, y, z};
// x/z default to the deck's); open: the deck's side that opens at each stop; rails: the deck's sides that never open
const SITES = [
  { id: 'harbour', area: null, kind: 'lift', deck: { x: -73.6, z: 21.8, hw: 1.15, hd: 1.05 }, stops: [{ y: 2.4 }, { y: PROM_H + 0.02 }], open: ['s', 'n'], rails: ['e', 'w'],
    apron: { z0: 19.76, z1: 20.75 }, speed: 1.1, sign: ['CARGO LIFT', 'HARBOUR · PROMENADE'], paint: '#2a7a72', levers: [null, [-72.55, 18.3]], fence: [[-75.2, -74.75, 18.7], [-72.45, -70.4, 18.7]] },
  { id: 'headland', area: null, kind: 'lift', deck: { x: -99.6, z: 85.0, hw: 1.1, hd: 1.1 }, stops: [{ y: 2.42 }, { y: 6.05 }], open: ['e', 'w'], rails: ['n', 's'],
    apron: { x0: -104.0, x1: -100.7 }, speed: 1.1, sign: ['HEADLAND HOIST', 'BEACH · LIGHTHOUSE'], paint: '#7a3a2a', levers: [null, [-103.6, 86.4]] },
  // MOSQLIFT-812 (the user, 8.12, on the plank steps up the cliff: "it looks crooked, unripe, a mistake"; chose a
  // honey lift): Mosquibee's plank bridge ends at the foot of the hill's cliff; the bridge runs straight into the deck,
  // and at the top a railed walk on posts leads onto the hilltop. Wood and honey paint, no hazard stripes.
  ...(MOSQLIFT ? [{ id: 'mosquibee', area: 'isle_mosquibee', kind: 'lift', deck: { x: 2571.5, z: 1828.2, hw: 0.85, hd: 0.95 }, stops: [{ y: 11.15 }, { y: 17.3 }], open: ['w', 'e'], rails: ['n', 's'],
    apron: { x0: 2572.35, x1: 2579.8 }, posts: true, look: 'honey', speed: 1.1, sign: ['HONEY LIFT', 'BRIDGE · HILLTOP'], paint: '#c8862a', levers: [[2569.8, 1827.7], [2573.4, 1828.95]] }] : []),
];

// a sign board's texture (Zeelich's and the Project's boards are English canvas text, as every sign in the game)
const signTex = (lines, bg, ink) => {
  const c = document.createElement('canvas'); c.width = 512; c.height = 160; const x = c.getContext('2d');
  x.fillStyle = bg; x.fillRect(0, 0, 512, 160); x.strokeStyle = ink; x.lineWidth = 8; x.strokeRect(6, 6, 500, 148);
  x.fillStyle = ink; x.textAlign = 'center';
  lines.forEach((l, i) => { let f = 46; do { x.font = `bold ${f}px sans-serif`; f -= 2; } while (x.measureText(l).width > 470 && f > 20); x.fillText(l, 256, 80 + 16 + (i - (lines.length - 1) / 2) * 54); });
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t;
};

class Lift {
  constructor(game, S, parent) {
    this.game = game; this.S = S; this.id = S.id; this.area = S.area;
    const P = game.physics, D = S.deck;
    this.cols = []; this.gates = [];
    const col = (c) => { const k = P.add(c); this.cols.push(k); return k; };
    const gy = (x, z, y = 60) => P.groundAt(x, z, y);
    // ---- where the stops are
    const A = { x: D.x, y: S.stops[0].y, z: D.z }, B = { x: D.x, y: S.stops[1].y, z: D.z };
    this.stops = [A, B];
    this.pos = { ...A }; this.at = 0; this.move = null;
    // ---- the landings: where he stands off the deck at each stop (a save on the deck loads him there), the call levers
    this.landing = S.open.map((sd, i) => { const [ux, uz] = SIDE[sd], st = this.stops[i]; return { x: st.x + ux * (D.hw + 1.1), z: st.z + uz * (D.hd + 1.1), y: st.y }; });
    const paint = S.look === 'honey' ? pm(S.paint, 0.7) : pm(S.paint, 0.55, { metalness: 0.35 }), steel = pm('#3a4048', 0.5, { metalness: 0.55 });
    const plate = S.look === 'honey' ? tm('planks', { color: '#c89a5a' }) : tm('metal', { color: '#9aa0a4', rough: 0.6, metal: 0.4 });
    const honey = S.look === 'honey';
    const hazard = honey ? tm('planks', { color: '#8a5a2a' }) : tm('hazard'), wood = tm('planks', { color: '#b88a5a' }), brass = pm('#c8a050', 0.35, { metalness: 0.75 });
    this.mats = { paint, steel, plate, hazard, wood, brass };
    const FB = new Batch(parent);
    // ---- the fixed frame
    {
      const top = B.y + 3.2, foot = A.y - 0.6;
      const cx = [D.x - D.hw - 0.14, D.x + D.hw + 0.14], cz = [D.z - D.hd - 0.14, D.z + D.hd + 0.14];
      for (const x of cx) for (const z of cz) {
        member(FB, [x, foot, z], [x, top, z], 0.16, paint);
        col({ type: 'cyl', x, z, r: 0.12, top, bottom: foot - 1, noStand: true, seeThrough: true });
      }
      // ties across every 1.6 m on the two sides that never open, the head beam and the wheel over the deck
      const closed = ['n', 's', 'e', 'w'].filter((sd) => !S.open.includes(sd));
      for (const sd of closed) {
        const [ux, uz] = SIDE[sd], ex = D.x + ux * (D.hw + 0.14), ez = D.z + uz * (D.hd + 0.14);
        for (let y = A.y + 1.6; y < top - 0.3; y += 1.6) {
          if (ux) member(FB, [ex, y, cz[0]], [ex, y, cz[1]], 0.08, paint); else member(FB, [cx[0], y, ez], [cx[1], y, ez], 0.08, paint);
        }
      }
      member(FB, [cx[0], top, D.z], [cx[1], top, D.z], 0.22, paint);
      member(FB, [D.x, top, cz[0]], [D.x, top, cz[1]], 0.22, paint);
      this.wheel = new THREE.Mesh(new THREE.TorusGeometry(0.42, 0.06, 6, 18), steel); this.wheel.position.set(D.x, top - 0.45, D.z); parent.add(this.wheel);
      if (LIFT613) this.wheel.userData.keep = true;   // (it turns with the deck)
      this.bellAt = { x: cx[1], y: top - 0.6, z: cz[1] };
      const bell = new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 6, 0, Math.PI * 2, 0, Math.PI / 2), brass); bell.position.set(cx[1] + 0.22, top - 0.42, cz[1] + 0.22); bell.rotation.x = Math.PI; parent.add(bell);
      this.bell = bell;
      this.rope = new THREE.Mesh(cyl(0.025, 0.025, 1, 5, 0), steel); parent.add(this.rope); this.ropeTop = top - 0.45;
      if (LIFT613) this.rope.userData.keep = true;   // (it follows the deck)
      // the top landing's apron over the bank or the wall's face, railed on its flanks
      const ap = S.apron, alongX = ap.x0 != null, a0 = alongX ? ap.x0 : ap.z0, a1 = alongX ? ap.x1 : ap.z1, am = (a0 + a1) / 2, ah = (a1 - a0) / 2;
      const AP = (u, v) => (alongX ? [u, v] : [v, u]);   // (along the apron u, across it v → x, z)
      { const [ax, az] = AP(am, alongX ? D.z : D.x); FB.add(bbox(alongX ? a1 - a0 : D.hw * 2, 0.12, alongX ? D.hd * 2 : a1 - a0, 0.02, 1), plate, ax, B.y - 0.06, az);
        col({ type: 'box', x: ax, z: az, hw: alongX ? ah : D.hw, hd: alongX ? D.hd : ah, top: B.y, bottom: B.y - 0.3 }); }
      for (const s of [-1, 1]) {
        const v = alongX ? D.z + s * (D.hd - 0.04) : D.x + s * (D.hw - 0.04), [p0x, p0z] = AP(a0, v), [p1x, p1z] = AP(a1, v), [mx, mz] = AP(am, v);
        member(FB, [p0x, B.y + 1.0, p0z], [p1x, B.y + 1.0, p1z], 0.06, paint);
        for (const u of [a0 + 0.06, a1 - 0.06]) { const [qx, qz] = AP(u, v); member(FB, [qx, B.y, qz], [qx, B.y + 1.0, qz], 0.06, paint); }
        col({ type: 'box', x: mx, z: mz, hw: alongX ? ah : 0.08, hd: alongX ? 0.08 : ah, top: B.y + JUMP, bottom: B.y - 0.3, noStand: true, seeThrough: true, noBall: true });
      }
      // (MOSQLIFT-812: the top walk stands on posts down to the slope, every 1.8 m on both flanks)
      if (S.posts) for (let u = a0 + 0.9; u < a1 - 0.3; u += 1.8) for (const s of [-1, 1]) {
        const v = alongX ? D.z + s * (D.hd - 0.1) : D.x + s * (D.hw - 0.1), [qx, qz] = AP(u, v), g0 = gy(qx, qz, B.y - 0.4);
        if (g0 < B.y - 0.5) member(FB, [qx, g0 - 0.3, qz], [qx, B.y - 0.08, qz], 0.11, paint);
      }
      // (MOSQLIFT-812: the island's edge guard where the walk meets the ground gives way to the walk, railed itself)
      if (S.posts) {
        const ours = new Set(this.cols), lo = Math.min(a0, a1), hi = Math.max(a0, a1), v0 = alongX ? D.z : D.x, vh = alongX ? D.hd : D.hw;
        this.cleared = [];
        for (const c of P.colliders) {
          if (ours.has(c) || c.enabled === false || !c.noStand || c.type !== 'box' || c.top > B.y + 2.5 || c.top < B.y - 0.5) continue;
          const u = alongX ? c.x : c.z, v = alongX ? c.z : c.x, uh = c.bound, inside = Math.abs(v - v0) + Math.min(alongX ? c.hd : c.hw, uh) <= vh + 0.1;
          if (inside && u + uh > hi - 0.6 && u - uh < hi + 1.2) { c.enabled = false; this.cleared.push(c); }
        }
      }
      // (the harbour: the rest of the bollard run's line, either side of the apron, as a rail of the lift's own)
      for (const [x0, x1, z] of S.fence || []) {
        member(FB, [x0, B.y + 1.0, z], [x1, B.y + 1.0, z], 0.06, paint); member(FB, [x0, B.y + 0.5, z], [x1, B.y + 0.5, z], 0.04, paint);
        for (let x = x0 + 0.03; x <= x1 + 1e-6; x += Math.max(0.4, (x1 - x0) / Math.ceil((x1 - x0) / 1.2))) member(FB, [x, gy(x, z, B.y + 0.5) - 0.05, z], [x, B.y + 1.0, z], 0.06, paint);
        col({ type: 'box', x: (x0 + x1) / 2, z, hw: (x1 - x0) / 2 + 0.05, hd: 0.1, top: B.y + JUMP, bottom: B.y - 2, noStand: true, seeThrough: true, noBall: true });
      }
      // the bottom landing's guard rails round the shaft on the sides he cannot walk in from
      for (const sd of ['n', 's', 'e', 'w'].filter((q) => q !== S.open[0])) {
        const [ux, uz] = SIDE[sd], x = D.x + ux * (D.hw + 0.14), z = D.z + uz * (D.hd + 0.14);
        const hw = ux ? 0.06 : D.hw + 0.14, hd = ux ? D.hd + 0.14 : 0.06;
        if (ux) member(FB, [x, A.y + 0.95, z - hd], [x, A.y + 0.95, z + hd], 0.07, paint); else member(FB, [x - hw, A.y + 0.95, z], [x + hw, A.y + 0.95, z], 0.07, paint);
        col({ type: 'box', x, z, hw: hw + 0.04, hd: hd + 0.04, top: A.y + JUMP, bottom: A.y - 1, noStand: true, seeThrough: true, noBall: true });
      }
      { const sd = S.open[0], [ux, uz] = SIDE[sd]; this.sign(parent, ux ? (ux < 0 ? cx[0] - 0.03 : cx[1] + 0.03) : D.x, A.y + 2.3, uz ? (uz < 0 ? cz[0] - 0.03 : cz[1] + 0.03) : D.z, S, sd); }
    }
    // ---- landing gates: a striped bar across each landing's opening while the deck is not there
    S.open.forEach((sd, i) => {
      const [ux, uz] = SIDE[sd], st = this.stops[i], g = new THREE.Group(), GB = new Batch(g);
      const along = ux ? 'z' : 'x', len = (ux ? D.hd : D.hw) * 2;
      const x = st.x + ux * (D.hw + 0.24), z = st.z + uz * (D.hd + 0.24);
      GB.add(bbox(along === 'x' ? len : 0.08, 0.08, along === 'z' ? len : 0.08, 0.01, 0.5), hazard, 0, 0.9, 0);
      GB.add(bbox(along === 'x' ? len : 0.05, 0.05, along === 'z' ? len : 0.05, 0.01, 0.5), hazard, 0, 0.45, 0);
      GB.build(); g.position.set(x, st.y, z); parent.add(g);
      if (LIFT613) g.userData.keep = true;   // (shown while the deck is away)
      const c = col({ type: 'box', x, z, hw: along === 'x' ? len / 2 : 0.06, hd: along === 'z' ? len / 2 : 0.06, top: st.y + JUMP, bottom: st.y - 1.2, noStand: true, seeThrough: true, noBall: true });
      this.gates.push({ g, c, stop: i });
    });
    // ---- the call levers: a post beside each landing's opening
    this.levers = S.open.map((sd, i) => {
      const [ux, uz] = SIDE[sd], st = this.stops[i];
      let px = ux ? st.x + ux * (D.hw + 0.45) : st.x + D.hw + 0.35, pz = ux ? st.z + D.hd + 0.35 : st.z + uz * (D.hd + 0.45);
      if (S.levers?.[i]) [px, pz] = S.levers[i];
      const py = gy(px, pz, st.y + 0.6);
      member(FB, [px, py, pz], [px, py + 1.05, pz], 0.12, paint);
      FB.add(bbox(0.2, 0.26, 0.16, 0.02, 1), steel, px, py + 1.12, pz);
      col({ type: 'cyl', x: px, z: pz, r: 0.12, top: py + 1.25, bottom: py - 1, noStand: true, seeThrough: true });
      const h = new THREE.Mesh(cyl(0.025, 0.025, 0.42, 5, 0), steel); h.position.set(px, py + 1.3, pz); parent.add(h);
      if (LIFT613) h.userData.keep = true;   // (pulled)
      return { x: px, z: pz, y: py, handle: h, stop: i };
    });
    FB.build();
    // ---- the deck: a plate in a frame, rails on its closed sides, bars on the sides that open, its own lever
    const deck = (this.deck = new THREE.Group()); parent.add(deck);
    if (LIFT613) deck.userData.keep = true;   // (it rides)
    const DB = new Batch(deck);
    DB.add(bbox(D.hw * 2, 0.16, D.hd * 2, 0.02, 1), plate, 0, -0.08, 0);
    DB.add(bbox(D.hw * 2 + 0.08, 0.1, 0.1, 0.01, 1), paint, 0, -0.1, D.hd); DB.add(bbox(D.hw * 2 + 0.08, 0.1, 0.1, 0.01, 1), paint, 0, -0.1, -D.hd);
    this.deckCols = [];
    this.deckCol = col({ type: 'box', x: this.pos.x, z: this.pos.z, hw: D.hw, hd: D.hd, top: this.pos.y, bottom: this.pos.y - 0.3 });
    for (const sd of S.rails) {
      const [ux, uz] = SIDE[sd], x = ux * (D.hw - 0.04), z = uz * (D.hd - 0.04);
      if (ux) { member(DB, [x, 1.0, -D.hd], [x, 1.0, D.hd], 0.06, paint); for (const zz of [-D.hd + 0.05, 0, D.hd - 0.05]) member(DB, [x, 0, zz], [x, 1.0, zz], 0.05, paint); }
      else { member(DB, [-D.hw, 1.0, z], [D.hw, 1.0, z], 0.06, paint); for (const xx of [-D.hw + 0.05, 0, D.hw - 0.05]) member(DB, [xx, 0, z], [xx, 1.0, z], 0.05, paint); }
      this.deckCols.push({ dx: x, dz: z, c: col({ type: 'box', x: this.pos.x + x, z: this.pos.z + z, hw: ux ? 0.07 : D.hw, hd: ux ? D.hd : 0.07, top: this.pos.y + JUMP, bottom: this.pos.y - 0.2, noStand: true, seeThrough: true, noBall: true }) });
    }
    // (the bars on the deck's open sides: closed while it is away from the stop that side opens to)
    this.bars = S.open.map((sd, i) => {
      const [ux, uz] = SIDE[sd], x = ux * (D.hw - 0.03), z = uz * (D.hd - 0.03), m = new THREE.Group(), BB = new Batch(m);
      BB.add(bbox(ux ? 0.06 : D.hw * 2, 0.06, ux ? D.hd * 2 : 0.06, 0.01, 0.5), hazard, 0, 0.95, 0); BB.build();
      m.position.set(x, 0, z); deck.add(m);
      const c = col({ type: 'box', x: this.pos.x + x, z: this.pos.z + z, hw: ux ? 0.06 : D.hw, hd: ux ? D.hd : 0.06, top: this.pos.y + JUMP, bottom: this.pos.y - 0.2, noStand: true, seeThrough: true, noBall: true });
      this.deckCols.push({ dx: x, dz: z, c });
      return { m, c, stop: i };
    });
    // the deck's own lever, at the corner by its first closed side
    const [rx, rz] = SIDE[S.rails[0]], lx = rx ? rx * (D.hw - 0.22) : D.hw - 0.3, lz = rz ? rz * (D.hd - 0.22) : D.hd - 0.3;
    member(DB, [lx, 0, lz], [lx, 1.0, lz], 0.1, paint);
    DB.add(bbox(0.18, 0.22, 0.14, 0.02, 1), steel, lx, 1.08, lz);
    this.deckLever = { dx: lx, dz: lz };
    this.deckHandle = new THREE.Mesh(cyl(0.022, 0.022, 0.4, 5, 0), steel); this.deckHandle.position.set(lx, 1.25, lz); deck.add(this.deckHandle);
    DB.build();
    this.place();
  }
  sign(parent, x, y, z, S, face) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.47), new THREE.MeshStandardMaterial({ map: signTex(S.sign, '#f2ead8', '#1e2a30'), roughness: 0.8 }));
    m.position.set(x, y, z); m.rotation.y = { w: -Math.PI / 2, e: Math.PI / 2, s: 0, n: Math.PI }[face];
    const back = m.clone(); back.rotation.y += Math.PI; back.position.x += face === 'w' ? 0.01 : face === 'e' ? -0.01 : 0; back.position.z += face === 's' ? -0.01 : face === 'n' ? 0.01 : 0;
    parent.add(m, back);
  }
  // where the deck is drawn and collides; whoever rides is moved by the caller
  place() {
    const p = this.pos, D = this.S.deck;
    this.deck.position.set(p.x, p.y, p.z);
    const c = this.deckCol;
    c.top = p.y; c.bottom = p.y - 0.3;
    for (const k of this.deckCols) {
      k.c.top = p.y + JUMP; k.c.bottom = p.y - 0.2;
    }
    const rest = this.move ? -1 : this.at;
    for (const b of this.bars) { const shut = b.stop !== rest; b.c.enabled = shut; b.m.visible = shut; }
    for (const g of this.gates) { const shut = g.stop !== rest; g.c.enabled = shut; g.g.visible = shut; }
    if (this.rope) { const y0 = p.y + 0.0, y1 = this.ropeTop; this.rope.position.set(p.x, (y0 + y1) / 2, p.z); this.rope.scale.y = Math.max(0.1, y1 - y0); }
    void D;
  }
  // is (x, y, z) standing on the deck (inside it by `m`)
  onDeck(p, m = 0.05) {
    const D = this.S.deck;
    return Math.abs(p.x - this.pos.x) < D.hw - m && Math.abs(p.z - this.pos.z) < D.hd - m && Math.abs(p.y - this.pos.y) < 0.35;
  }
  // send the deck to stop i over its length; riders (actors) move with it; done() at the stop
  go(i, riders = [], done = null) {
    if (this.move || i === this.at) { done?.(); return; }
    const a = { ...this.pos }, b = this.stops[i], d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z);
    this.move = { a, b, i, t: 0, secs: Math.max(1.5, d / this.S.speed + 0.6), riders, done, rattle: 0.5, from: this.at };
    const g = this.game, at = this.bellAt;
    g.audio.play('lever', this.levers[this.at]); g.audio.play('liftWinch', at);
    this.place();
  }
  // a step of the deck's motion (the ride's scene calls it; otherwise Lifts69.update)
  step(dt) {
    const M = this.move; if (!M) return;
    M.t = Math.min(M.secs, M.t + dt);
    const k = smooth(M.t / M.secs), ox = this.pos.x, oy = this.pos.y, oz = this.pos.z;
    this.pos.x = M.a.x + (M.b.x - M.a.x) * k; this.pos.y = M.a.y + (M.b.y - M.a.y) * k; this.pos.z = M.a.z + (M.b.z - M.a.z) * k;
    const dx = this.pos.x - ox, dy = this.pos.y - oy, dz = this.pos.z - oz;
    for (const r of M.riders) { r.pos.x += dx; r.pos.z += dz; r.pos.y = this.pos.y; r.vy = 0; r.onGround = true; r.vel?.set(0, 0); r.sync?.(); }
    if (this.wheel) this.wheel.rotation.z -= dy * 2.4;
    if ((M.rattle -= dt) <= 0 && M.t < M.secs - 0.4) { M.rattle = 0.5; this.game.audio.play('rattle', this.pos); }
    if (M.t >= M.secs) {
      this.move = null; this.at = M.i;
      this.game.audio.play('clunk', this.pos); this.game.audio.play('clang', this.bellAt);
      this.place(); M.done?.();
      return;
    }
    this.place();
  }
}

export class Lifts69 {
  constructor(game) { this.game = game; this.list = []; this.built = new Set(); this.ride = null; }
  // (PERF-RESEARCH-613 §12: Citadel's lifts with the town, before its batches: Story's constructor, Game.init)
  prebuild() { if (LIFTS69 && LIFT613 && this.game.world?.root) this.ensure(null); }
  lift(id) { return this.list.find((L) => L.id === id); }
  here() { const id = this.game.room?.id ?? null; return this.list.filter((L) => L.area === id); }
  // build an area's lifts the first time he is there (Citadel's: outdoors; an isle's: once its region is built)
  ensure(at) {
    if (!LIFTS69) return;
    const g = this.game, id = at !== undefined ? at : (g.room?.id ?? null);
    if (this.built.has(id)) return;
    const sites = SITES.filter((S) => S.area === id);
    this.built.add(id);
    if (!sites.length) return;
    let parent = id === null ? g.world.root : g.room?.group;
    if (!parent) return;
    // (MOSQLIFT-812: an isle's group stands at its origin; a site is in world metres, so its pieces go in a child
    // group that takes the origin back off)
    if (id !== null) { parent.updateMatrixWorld(true); const sub = new THREE.Group(); sub.name = 'lifts69'; sub.matrix.copy(parent.matrixWorld).invert(); sub.matrix.decompose(sub.position, sub.quaternion, sub.scale); parent.add(sub); parent = sub; }
    for (const S of sites) {
      const n0 = parent.children.length, L = new Lift(g, S, parent); L.objs = parent.children.slice(n0); this.list.push(L);   // (objs: what it added)
      // (PERF-RESEARCH-613 §12: built before the area's shadow batches now, its pieces keep the old build's look: never
      //  hidden by the distance detail, and a part that moves casts as built — shadowcull.js `fullDetail`)
      if (LIFT613 && id === null) for (const o of L.objs) o.traverse((m) => { if (m.isMesh) m.userData.fullDetail = true; });   // (Citadel's only: an isle's are built as before)
    }
  }
  able() { const g = this.game; return LIFTS69 && g.state === 'play' && !g.cine && !g.cutscene && !g.trans && !this.ride; }
  interactables(consider, dist) {
    if (!LIFTS69 || !this.able()) return;
    const h = this.game.hero;
    for (const L of this.here()) {
      if (L.move) continue;
      if (L.onDeck(h.pos, 0)) {
        const x = L.pos.x + L.deckLever.dx, z = L.pos.z + L.deckLever.dz, to = 1 - L.at;
        const label = L.stops[to].y > L.pos.y ? 'p_l69_up' : 'p_l69_down';
        consider(dist(x, z), 2.4, { kind: 'l69', lift: L, act: 'ride', label });
        continue;
      }
      for (const v of L.levers) {
        if (v.stop === L.at || Math.abs(v.y - h.pos.y) > 1.2) continue;
        consider(dist(v.x, v.z), 1.6, { kind: 'l69', lift: L, act: 'call', stop: v.stop, label: 'p_l69_call' });
      }
    }
  }
  interact(it) {
    if (it.kind !== 'l69') return false;
    const g = this.game, h = g.hero, L = it.lift;
    if (it.act === 'call') {
      const v = L.levers[it.stop];
      h.actAt(v.x, v.z, 'use', 0.45, () => { v.handle.rotation.x = 0.5; L.go(it.stop, [], () => { v.handle.rotation.x = 0; }); }, 0.2);
      return true;
    }
    // ride: he pulls the deck's lever; the game holds him on the deck until the stop
    const x = L.pos.x + L.deckLever.dx, z = L.pos.z + L.deckLever.dz;
    h.actAt(x, z, 'use', 0.45, () => this.startRide(L), 0.2);
    return true;
  }
  startRide(L) {
    const g = this.game, h = g.hero;
    if (this.ride || L.move || !L.onDeck(h.pos, -0.1) || h.dead) return;
    const from = L.at, R = (this.ride = { L, from, t: 0 });
    L.deckHandle.rotation.x = 0.5;
    h.actT = 0; h.actCb = null; h.actNext = null; h.steer = null; h.vel?.set(0, 0); h.vy = 0; h.onGround = true;
    g.rideSafe = { room: g.room?.id ?? null, x: L.landing[from].x, z: L.landing[from].z, by: 'l69' };
    // (off the deck's bars and rails: eased to at least 0.45 m inside its edges over the ride's first 0.3 s)
    const D = L.S.deck, cl = (v, c, m) => Math.max(c - m, Math.min(c + m, v));
    R.off = { x: cl(h.pos.x, L.pos.x, D.hw - 0.45) - h.pos.x, z: cl(h.pos.z, L.pos.z, D.hd - 0.45) - h.pos.z };
    // (the camera held where it is and carried with the deck, as LBA2's lifts keep the view: no swing round behind him
    //  for the turn to the lever, no follow lag; it looks where it looked)
    const cam = g.camera.position, fwd = g.camera.getWorldDirection(new THREE.Vector3());
    g.camRig.look.copy(cam).addScaledVector(fwd, Math.max(2, cam.distanceTo(h.pos)));
    R.cam = g.camRig.override = { pos: cam.clone(), look: g.camRig.look.clone() };
    R.fn = (dt) => {
      if (R.t < 0.3) { const k = Math.min(dt, 0.3 - R.t) / 0.3; h.pos.x += R.off.x * k; h.pos.z += R.off.z * k; }
      R.t += dt;
      const ox = L.pos.x, oy = L.pos.y, oz = L.pos.z;
      L.step(dt);
      const dx = L.pos.x - ox, dy = L.pos.y - oy, dz = L.pos.z - oz;
      R.cam.pos.x += dx; R.cam.pos.y += dy; R.cam.pos.z += dz; R.cam.look.x += dx; R.cam.look.y += dy; R.cam.look.z += dz;
      // (the rig eases toward the override: carried with the deck the same step, the view moves with him exactly)
      cam.x += dx; cam.y += dy; cam.z += dz; g.camRig.look.x += dx; g.camRig.look.y += dy; g.camRig.look.z += dz;
      h.rig.play('idle'); h.rig.update(dt, 0); h.sync();
    };
    g.setState('cutscene'); g.cutscene = R.fn;
    L.go(1 - from, [h], () => {
      L.deckHandle.rotation.x = 0;
      // (LIFTCAM-244: the held view eased back to the camera's own over 0.4–0.6 s, not cut to it: camera.js handBack)
      g.camRig.handBack(R.cam);
      if (g.cutscene === R.fn) { g.cutscene = null; g.setState('play'); }
      this.ride = null;
    });
  }
  update(dt) {
    if (!LIFTS69) return;
    this.ensure();
    const g = this.game, h = g.hero;
    for (const L of this.here()) if (L.move && !this.ride) L.step(dt);
    // (a save on a deck, at rest or riding: the landing of the stop it rests at, or the one he boarded from)
    let safe = null;
    for (const L of this.here()) if (L.onDeck(h.pos, 0)) { const i = this.ride?.L === L ? this.ride.from : L.at; safe = { room: g.room?.id ?? null, x: L.landing[i].x, z: L.landing[i].z, by: 'l69' }; }
    if (safe) g.rideSafe = safe; else if (g.rideSafe?.by === 'l69' && !this.ride) g.rideSafe = null;
  }
  // (tests) every built lift's state
  debug() { return this.list.map((L) => ({ id: L.id, area: L.area, at: L.at, moving: !!L.move, pos: { ...L.pos }, stops: L.stops.map((s) => ({ ...s })), landing: L.landing.map((s) => ({ ...s })), levers: L.levers.map((v) => ({ x: v.x, y: v.y, z: v.z })), deckLever: { ...L.deckLever }, hw: L.S.deck.hw, hd: L.S.deck.hd})); }
}
