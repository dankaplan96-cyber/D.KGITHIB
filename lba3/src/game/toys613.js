// MAGIC-2 (MAGIC-613 proposal 2, the user's pick, 10.12; docs/lba-maturity/MAGIC-613-TOYS.md): things in the four busy
// hubs that answer the magic ball just for fun. ORDER-147's toys (assets/poly/kit147.json, KIT-147.md), four a hub, each
// against a house wall on a street the player walks, never in a door's way:
//   Citadel's town   a stack of tin cans on a crate, a cooking pot, a cockerel weathervane, a bell on a post
//   Zeelich's street wind chimes on a post, a cooking pot, a stack of tin cans, a bell on a post
//   Kesh             a fish weathervane, a cooking pot, three clay pots on a slab, a bell on a post
//   Lhar             the fish-drying rack, a cooking pot, a cockerel weathervane, the ice lantern on a house wall
// A ball that meets one (main.js ballHitTest, before a room's own targets) is answered as a crate answers it: the hit's
// knock and sparks, and the ball comes home. The toy moves its parts (the pot, the tubes, the fish and the lantern swing,
// the bell swings and its clapper with it, the vane spins and turns back into the wind, the cans tumble off the crate and
// hop back, the clay pots rock on their front feet) and plays one short sound of the game's own. No text, no reward,
// nothing saved, no flag; never a ball target (no aim marker, no throw bent toward one).
// The two low ones (the cans, the clay pots) also answer the ball's bounce on the wall over them or the ground beside
// them (knock(); the ball's contacts carry where they were, actors.js bounce).
// PLACING: each toy has a place to look round (PLAN); it stands within 2.5 m of it, shut against a drawn wall as goods
// are (containers.js goodsSpots), on level ground, out of every door's way and off the area's kept places (people, exits,
// zones, searches, signs, story targets; Citadel: the house door lanes, the town's life places, the promenade). What finds
// no such place is left out and listed (toys.placed / toys.skipped per area).
// DRAWING: the fixed pieces of an area are one merged static mesh (the draw batches take it in); the moving parts at rest
// are one more merged mesh (userData.keep). Only while a toy moves are the parts drawn one by one (a mesh a part, the
// rest mesh hidden), until every toy of the area is still again.
// `?magic613b=old`: kit147 is never fetched, nothing is placed, ballHitTest is as before.
import * as THREE from 'three';
import { mergeGeos } from './kit.js';
import { MAGIC2, KEY147, geo613, piece613, mat613, ready613, load613 } from './props613.js';
import { goodsSpots, regionKeep } from './containers.js';
import { wallNear, isFace } from './place325.js';
import { lifeClear } from './townlife.js';
import { flatKeep } from './citadel-layout.js';
import { pathDist } from './world.js';

export { MAGIC2 };
const HUBS = new Set(['citadel', 'zeelich', 'desert', 'hamalayi']);
// the toys: the fixed piece, the hit's material (main.js impact: its knock and sparks), the toy's own sound, how it moves,
// its footprint for the wall (half widths: along the wall, out from it; room for what swings or spins), a collider or none
const TOY = {
  pot: { piece: 'potTripod', mat: 'armor', sfx: 'pipeKnock', move: 'swing', amp: 0.38, fp: [0.64, 0.64], col: true },
  cans: { piece: 'canStack', mat: 'armor', sfx: 'rattle', move: 'cans', fp: [0.34, 0.26], col: true, low: true },
  vane0: { piece: 'weathervane0', mat: 'machine', sfx: 'gearClack', move: 'spin', fp: [0.58, 0.58], col: true },
  vane1: { piece: 'weathervane1', mat: 'machine', sfx: 'gearClack', move: 'spin', fp: [0.58, 0.58], col: true },
  bell: { piece: 'bellPost', mat: 'armor', sfx: 'tRing', move: 'bell', amp: 0.5, fp: [0.7, 0.5], col: true },
  chimes: { piece: 'bellPost', hang: 'windChimes', mat: 'crystal', sfx: 'tRing', move: 'swing', amp: 0.6, fp: [0.7, 0.5], col: true },
  potRow: { piece: 'potRow', mat: 'stone', sfx: 'put', move: 'tip', fp: [0.62, 0.26], col: false, low: true },
  fish: { piece: 'fishRack', mat: 'wood', sfx: 'ropeCreak', move: 'swing', amp: 0.5, fp: [0.92, 0.47], col: true },
  lantern: { piece: 'iceLantern', mat: 'crystal', sfx: 'ropeCreak', move: 'swing', amp: 0.3, fp: [0.16, 0.12], col: false, wall: 1.75 },
};
// [toy, dx, dz] per hub: where it is looked for, in metres from the hub's anchor (Citadel: the well; Zeelich: the
// street's middle; Kesh: the middle of its house doors; Lhar: the village's middle). Each spot was chosen from the scan
// of every wall spot that passes the rules (candidates() below) and checked in a picture: against a house wall beside
// the way people walk, never in it
const PLAN = {
  citadel: [['cans', 9.6, -17], ['pot', -11.4, 26.4], ['vane0', -25, 11.2], ['bell', 10.3, 28.8]],
  zeelich: [['chimes', -6.3, -13.5], ['pot', 7.6, 8.6], ['cans', -10.5, 11], ['bell', 10, 16]],
  desert: [['vane1', 0, -11.7], ['pot', -11.9, 4.2], ['potRow', -2.4, 12.5], ['bell', 13, 10.6]],
  // (Lhar's eaves come down to 2.3 m: no bell post under them; the cockerel vane, 1.5 m, stands there)
  hamalayi: [['fish', 15.5, 10.4], ['pot', -14.5, 4.5], ['vane0', 12.6, 2.4], ['lantern', -1.8, -13.5]],
};
const _m = new THREE.Matrix4(), _q = new THREE.Quaternion(), _v = new THREE.Vector3(), _s = new THREE.Vector3(1, 1, 1), UP = new THREE.Vector3(0, 1, 0);

// a toy's pieces in its own frame: fixed [[name, offset]], parts [{ name, p, axis, also, kids }] (a part's own parts
// hang from it: the bell's clapper)
function layout(kind) {
  const T = TOY[kind], fixed = [], parts = [];
  const partsOf = (name, off, into) => {
    for (const [sk, s] of Object.entries(piece613(KEY147, name)?.spots || {})) {
      if (!s.piece || !piece613(KEY147, s.piece)) continue;
      const P = { key: sk, name: s.piece, p: new THREE.Vector3(off.x + s.p[0], off.y + s.p[1], off.z + s.p[2]), axis: s.axis || 'x', also: s.also || null, kids: [] };
      into.push(P);
      partsOf(s.piece, new THREE.Vector3(), P.kids);   // (its own parts: in its frame)
    }
  };
  fixed.push([T.piece, new THREE.Vector3()]);
  if (T.hang) {   // (the chimes hang from the post's arm, where its bell would)
    const at = piece613(KEY147, T.piece)?.spots?.bell?.p || [0.55, 1.98, 0], o = new THREE.Vector3(at[0], at[1] - 0.02, at[2]);
    fixed.push([T.hang, o]); partsOf(T.hang, o, parts);
  } else partsOf(T.piece, new THREE.Vector3(), parts);
  return { fixed, parts };
}
// the toy's box in its frame, from its pieces' bounds and colliders, grown by the ball's radius and a little
function boxOf(L) {
  const b = [Infinity, Infinity, Infinity, -Infinity, -Infinity, -Infinity];
  const grow = (x0, y0, z0, x1, y1, z1) => { b[0] = Math.min(b[0], x0); b[1] = Math.min(b[1], y0); b[2] = Math.min(b[2], z0); b[3] = Math.max(b[3], x1); b[4] = Math.max(b[4], y1); b[5] = Math.max(b[5], z1); };
  const add = (name, o) => { const E = piece613(KEY147, name); if (!E) return; const B = E.bounds; grow(o.x + B[0], o.y + B[1], o.z + B[2], o.x + B[3], o.y + B[4], o.z + B[5]);
    for (const c of E.colliders || []) grow(o.x + c.x - c.w / 2, o.y + c.y, o.z + c.z - c.d / 2, o.x + c.x + c.w / 2, o.y + c.y + c.h, o.z + c.z + c.d / 2); };
  for (const [n, o] of L.fixed) add(n, o);
  const walk = (list, o) => { for (const P of list) { const q = o.clone().add(P.p); add(P.name, q); walk(P.kids, q); } };
  walk(L.parts, new THREE.Vector3());
  const g = 0.16;
  return { x0: b[0] - g, y0: Math.max(-0.05, b[1] - g), z0: b[2] - g, x1: b[3] + g, y1: b[4] + g, z1: b[5] + g };
}

export class Toys613 {
  constructor(game) {
    this.game = game;
    this.areas = {};   // area id → { toys, placed, skipped, rest, live, group }
    this.on = MAGIC2;
  }
  // the hubs among `rooms` (and Citadel once, with citadel true); a hub built before the kit came is placed when it comes
  build(rooms, citadel = false) {
    if (!this.on) return;
    const ids = [...(citadel ? ['citadel'] : []), ...Object.keys(rooms || {}).filter((id) => HUBS.has(id))];
    for (const id of ids) {
      if (this.areas[id]) continue;
      if (!ready613(KEY147)) { if (!this._wait) { this._wait = true; load613(KEY147).then((d) => { this._wait = false; if (d) this.build(this.game.regions?.rooms_ || {}, true); }); } continue; }
      try { this.place(id); } catch (e) { console.warn('toys613:', id, e); }
    }
  }
  // what placing in area `id` reads: its ground, doors, kept places and the anchor its plan is written from
  ctx(id) {
    const G = this.game, P = G.physics, W = G.world, R = id === 'citadel' ? null : G.rooms?.[id] || G.regions?.rooms_?.[id];
    if (id !== 'citadel' && !R?.group) return null;
    const o = R ? R.group.position : new THREE.Vector3();
    const anchor = id === 'citadel' ? W.well : id === 'zeelich' ? R.street : id === 'hamalayi' ? R.lhar
      : (() => { const D = R.houseDoors || []; return D.length ? { x: D.reduce((s, d) => s + d.x, 0) / D.length, z: D.reduce((s, d) => s + d.z, 0) / D.length } : null; })();
    if (!anchor) return null;
    // the doors and what each one's wall faces (out of it)
    const doors = [];
    if (R) for (const d of R.shutDoors || []) { if (!Number.isFinite(d.x)) continue; const gy = P.groundAt(d.x, d.z), w = wallNear(P, d.x, d.z, 0, { r: 0.3 }, gy, 2.5, isFace); doors.push({ id: d.id, x: d.x, z: d.z, nx: w ? w.nx : Math.sin(d.ry ?? 0), nz: w ? w.nz : Math.cos(d.ry ?? 0) }); }
    else for (const h of W.houses || []) { if (!h.door) continue; const dx = h.door.x - h.x, dz = h.door.z - h.z, L = Math.hypot(dx, dz) || 1; doors.push({ id: h.id, x: h.door.x, z: h.door.z, nx: dx / L, nz: dz / L }); }
    const doorWay = (x, z, r) => doors.some((d) => { const dx = x - d.x, dz = z - d.z, al = dx * d.nx + dz * d.nz, ac = Math.abs(dx * d.nz - dz * d.nx);
      return (al > -1.6 && al < 3.2 && ac < 1.3 + r) || Math.hypot(dx, dz) < 2.0 + r; });
    // what is kept clear: people (where they stand now and their places), story and room targets, signs, givers, crates;
    // in Citadel also the trodden ways (world.js PATHS, 1.6 m from the line: the pot and the cans stood on two of them)
    const pts = [];
    for (const n of G.npcs || []) { if (n.pos) pts.push([n.pos.x, n.pos.z, 2.2]); if (Number.isFinite(n.def?.x)) pts.push([n.def.x, n.def.z, 2.2]); }
    for (const t of [...(G.story?.ballTargets?.() || []), ...(R?.ballTargets || [])]) if (Number.isFinite(t?.x)) pts.push([t.x, t.z, 2.5]);
    for (const v of R?.givers || []) if (Number.isFinite(v?.x)) pts.push([v.x, v.z, 1.8]);   // (a chest or barrel to search)
    { let sd = []; try { sd = G.story?.doors?.() || []; } catch { /* (a story not up yet) */ } for (const d of sd) if (Number.isFinite(d?.x)) pts.push([d.x, d.z, 2.4 + (d.r || 0.9)]); }   // (every door the story offers now)
    // (and the town's own dressing, citydress.js W.cityDress.items: the cans' crate stood in the well's flower buckets)
    if (!R) for (const it of W.cityDress?.items || []) if (Number.isFinite(it?.x)) pts.push([it.x, it.z, (it.r ?? Math.hypot(it.hw || 0.5, it.hd || 0.5)) + 0.15]);
    if (!R) { for (const s of W.signs || []) pts.push([s.x, s.z, 1.6]); for (const v of W.givers || []) pts.push([v.x, v.z, 2.0]); for (const c of W.crates || []) pts.push([c.x, c.z, 1.4]); if (W.target) pts.push([W.target.x, W.target.z, 3]); }
    const keepR = R ? (R._keep ||= regionKeep(R)) : null, toys = this.areas[id]?.toys || [];
    const kept = (x, z, r) => (keepR && keepR(x, z)) || pts.some(([px, pz, pr]) => Math.hypot(x - px, z - pz) < pr + r)
      || (!R && (lifeClear(x, z) || flatKeep(x, z, r) || pathDist(x, z) < 1.6 + r || (W.dogs || []).some((d) => { const B = d.area; return B && x > B.x0 - r && x < B.x1 + r && z > B.z0 - r && z < B.z1 + r; })))
      || toys.some((t) => Math.hypot(t.x - x, t.z - z) < t.r + r + 1.5);
    const Rq = R ? { ...R, clearOf: (x, z) => !kept(x, z, 0) } : { clearOf: (x, z) => !kept(x, z, 0), smallThings: [] };
    return { G, P, W, R, o, anchor, doorWay, kept, Rq };
  }
  // where a toy of `kind` stands round (sx, sz): shut against a drawn wall, level, off the kept places; or { why }
  spotFor(C, kind, sx, sz, reach = 2.5) {
    const T = TOY[kind], { P, Rq, kept, doorWay } = C, fp = { hw: T.fp[0], hd: T.fp[1] }, r = Math.hypot(fp.hw, fp.hd);
    let why = 'no wall within reach';
    for (let d = 0; d <= reach + 1e-6; d += 0.5) for (let q = 0; q < (d ? 12 : 1); q++) {
      const a = (q * Math.PI) / 6, sp = goodsSpots(P, Rq, sx + Math.sin(a) * d, sz + Math.cos(a) * d, r, fp, 0.6)[0];
      if (!sp || sp.ry == null) continue;
      if (doorWay(sp.x, sp.z, r)) { why = 'in a door\'s way'; continue; }
      if (kept(sp.x, sp.z, r)) { why = 'a kept place'; continue; }
      const gy = P.groundAt(sp.x, sp.z), co = Math.cos(sp.ry), sn = Math.sin(sp.ry);
      if (!Number.isFinite(gy) || [[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([u, v]) => Math.abs(P.groundAt(sp.x + u * fp.hw * co + v * fp.hd * sn, sp.z - u * fp.hw * sn + v * fp.hd * co, gy + 1) - gy) > 0.1)) { why = 'not level'; continue; }
      const w = wallNear(P, sp.x, sp.z, sp.ry, fp, gy, 0.9, isFace);
      if (!w || w.c.top - gy < (T.wall ? T.wall + 0.6 : 1.2)) { why = 'wall too low'; continue; }
      return { x: sp.x, z: sp.z, ry: sp.ry, gy, r, fp };
    }
    return { why };
  }
  // (probes) every spot round the anchor a toy of `kind` could take, `step` m apart
  candidates(id, kind = 'pot', rad = 30, step = 2) {
    const C = this.ctx(id); if (!C) return [];
    const out = [];
    for (let dx = -rad; dx <= rad; dx += step) for (let dz = -rad; dz <= rad; dz += step) {
      if (Math.hypot(dx, dz) > rad) continue;
      const s = this.spotFor(C, kind, C.anchor.x + dx, C.anchor.z + dz, 0.5);
      if (s.why || out.some((q) => Math.hypot(q.x - s.x, q.z - s.z) < 2.5)) continue;
      out.push({ dx: +(s.x - C.anchor.x).toFixed(1), dz: +(s.z - C.anchor.z).toFixed(1), x: +s.x.toFixed(2), z: +s.z.toFixed(2), ry: +s.ry.toFixed(2), gy: +s.gy.toFixed(2) });
    }
    return out;
  }
  place(id) {
    const C = this.ctx(id);
    if (!C) return;
    const { P, W, R, o, anchor } = C;
    const A = (this.areas[id] = { toys: [], placed: [], skipped: [], rest: null, live: null, group: R ? R.group : W.root });
    const fixedGeos = [], restGeos = [];
    for (const [kind, dx, dz] of PLAN[id]) {
      const T = TOY[kind], at = this.spotFor(C, kind, anchor.x + dx, anchor.z + dz);
      if (at.why) { A.skipped.push(`${kind} at (${dx}, ${dz}): ${at.why}`); continue; }
      const fp = at.fp, r = at.r;
      // (a piece on the wall: its origin on the wall's face, at its height)
      let x = at.x, z = at.z, y = at.gy;
      if (T.wall) { const nx = Math.sin(at.ry), nz = Math.cos(at.ry); x -= nx * (fp.hd + 0.035); z -= nz * (fp.hd + 0.035); y += T.wall; }
      const L = layout(kind), box = boxOf(L);
      // (where the ball counts as striking it, as a crate counts it: up to 1.3 m over the ground, and a low toy a little
      //  wider; the lantern also when the ball knocks the wall under it (run 1: the cans, the clay pots and the lantern
      //  were thrown over or under every time))
      if (T.wall) { box.y0 -= 0.9; box.x0 -= 0.25; box.x1 += 0.25; box.z1 += 0.3; }
      else { if (box.y1 < 1) { box.x0 -= 0.15; box.x1 += 0.15; box.z1 += 0.15; } box.y1 = Math.max(box.y1, 1.3); }
      const toy = { kind, T, x, y, z, ry: at.ry, r, co: Math.cos(at.ry), sn: Math.sin(at.ry), box, L, t: -1, cool: 0, parts: [], root: null };
      A.toys.push(toy);
      const M0 = new THREE.Matrix4().compose(_v.set(x - o.x, y - 0.01 - o.y, z - o.z), _q.setFromAxisAngle(UP, at.ry), _s);
      toy.M0 = M0;
      for (const [n, off] of L.fixed) { const g = geo613(KEY147, n); if (g) fixedGeos.push([g, M0.clone().multiply(new THREE.Matrix4().makeTranslation(off.x, off.y, off.z))]); }
      const restOf = (list, M) => { for (const Pt of list) { const Mp = M.clone().multiply(new THREE.Matrix4().makeTranslation(Pt.p.x, Pt.p.y, Pt.p.z)), g = geo613(KEY147, Pt.name); if (g) restGeos.push([g, Mp]); restOf(Pt.kids, Mp); } };
      restOf(L.parts, M0);
      // (a small collider for what stands on the ground: the kit's own box, as one block)
      const E = piece613(KEY147, T.piece);
      if (T.col && E?.colliders?.[0]) { const c = E.colliders[0], cx = x + c.x * toy.co + c.z * toy.sn, cz = z - c.x * toy.sn + c.z * toy.co;
        P.add({ type: 'box', x: cx, z: cz, hw: c.w / 2, hd: c.d / 2, rot: at.ry, top: at.gy + c.y + c.h, noStand: true, block: true, seeThrough: true }); }
      if (R && !T.wall) (R.smallThings ||= []).push({ x, z, r, top: at.gy + (box.y1 - 0.16) });
      A.placed.push({ kind, x: +x.toFixed(2), y: +y.toFixed(2), z: +z.toFixed(2), ry: +at.ry.toFixed(2) });
    }
    if (fixedGeos.length) { const m = new THREE.Mesh(mergeGeos(fixedGeos, true), mat613()); m.name = 'toys613'; m.castShadow = true; m.receiveShadow = true; m.userData.static = true; A.group.add(m); A.fixed = m; }
    if (restGeos.length) { const m = new THREE.Mesh(mergeGeos(restGeos, true), mat613()); m.name = 'toys613-rest'; m.castShadow = true; m.receiveShadow = true; m.userData.keep = true; A.group.add(m); A.rest = m; }
  }
  // the parts one by one, made the first time a toy of the area moves
  liveOf(A) {
    if (A.live) return A.live;
    const g = (A.live = new THREE.Group()); g.name = 'toys613-live'; g.userData.keep = true; g.visible = false; A.group.add(g);
    const mk = (Pt, into, toy) => {
      const piv = new THREE.Object3D(); piv.position.copy(Pt.p);
      const geo = geo613(KEY147, Pt.name, { count: false }), m = new THREE.Mesh(geo, mat613());
      m.castShadow = true; m.receiveShadow = true; m.userData.keep = true;
      // (a can turns about its middle, not its foot)
      if (toy.T.move === 'cans') { piv.position.y += 0.06; m.position.y = -0.06; }
      piv.add(m); into.add(piv);
      const part = { key: Pt.key, name: Pt.name, axis: Pt.axis, also: Pt.also, piv, home: piv.position.clone(), len: Math.max(0.15, -(piece613(KEY147, Pt.name)?.bounds?.[1] ?? -0.3)), kids: [] };
      for (const K of Pt.kids) part.kids.push(mk(K, piv, toy));
      return part;
    };
    for (const toy of A.toys) {
      const root = new THREE.Group(); root.matrixAutoUpdate = false; root.matrix.copy(toy.M0); root.matrixWorldNeedsUpdate = true; g.add(root);
      toy.root = root; toy.parts = toy.L.parts.map((Pt) => mk(Pt, root, toy));
    }
    return g;
  }
  // the ball at world point p: a toy of this area struck? → main.js ballHitTest's answer, as a crate's
  ballHit(p, ball) {
    if (!this.on) return null;
    const G = this.game, A = this.areas[G.room?.id || 'citadel'];
    if (!A?.toys.length) return null;
    for (const toy of A.toys) {
      if (toy.cool > 0) continue;
      const dx = p.x - toy.x, dz = p.z - toy.z;
      if (dx * dx + dz * dz > (toy.r + 2) ** 2) continue;
      const lx = dx * toy.co - dz * toy.sn, lz = dx * toy.sn + dz * toy.co, ly = p.y - toy.y, B = toy.box;
      if (lx < B.x0 || lx > B.x1 || ly < B.y0 || ly > B.y1 || lz < B.z0 || lz > B.z1) continue;
      const v = ball?.vel || { x: 0, z: 0 };
      this.kick(A, toy, { x: v.x * toy.co - v.z * toy.sn, z: v.x * toy.sn + v.z * toy.co }, { x: lx, y: ly, z: lz });
      G.audio?.play(toy.T.sfx, { x: toy.x, z: toy.z });
      return { material: toy.T.mat, result: 'hit', toy: toy.kind };
    }
    return null;
  }
  // a bounce of the ball at c ({x,y,z}): a low toy within 0.6 m of it (and under 0.9 m below it) is knocked
  knock(c, ball) {
    const A = this.areas[this.game.room?.id || 'citadel'];
    if (!A?.toys.length) return;
    for (const toy of A.toys) {
      if (toy.cool > 0 || !toy.T.low) continue;
      const dx = c.x - toy.x, dz = c.z - toy.z, lx = dx * toy.co - dz * toy.sn, lz = dx * toy.sn + dz * toy.co, ly = c.y - toy.y, Bx = toy.box;
      if (lx < Bx.x0 - 0.6 || lx > Bx.x1 + 0.6 || lz < Bx.z0 - 0.6 || lz > Bx.z1 + 0.6 || ly < Bx.y0 - 0.2 || ly > Bx.y1 + 0.9) continue;
      const v = ball?.vel || { x: 0, z: 0 };
      this.kick(A, toy, { x: v.x * toy.co - v.z * toy.sn, z: v.x * toy.sn + v.z * toy.co }, { x: lx, y: Math.min(ly, Bx.y1 - 0.3), z: lz });
      this.game.audio?.play(toy.T.sfx, { x: toy.x, z: toy.z });
      return;
    }
  }
  kick(A, toy, v, at) {
    this.liveOf(A);
    toy.cool = 0.35;
    const T = toy.T, sp = Math.hypot(v.x, v.z) || 1, k = Math.min(1, sp / 9);
    const swing = (amp) => ({ ax: -Math.sign(v.z || 1) * amp * (0.45 + 0.55 * Math.min(1, Math.abs(v.z) / sp)), az: Math.sign(v.x || 1) * amp * (0.25 + 0.6 * Math.min(1, Math.abs(v.x) / sp)) });
    toy.hits = (toy.hits || 0) + 1;
    if (T.move === 'cans' && toy.cans === 'out') return;   // (still on the ground: nothing left to knock over; the knock alone)
    toy.t = 0;
    if (T.move === 'swing' || T.move === 'bell') {
      const s = swing(T.amp * (0.7 + 0.3 * k));
      toy.parts.forEach((Pt, i) => { const f = T.move === 'swing' && toy.parts.length > 1 ? 0.75 + 0.5 * ((i * 0.37) % 1) : 1; Pt.ax = s.ax * f; Pt.az = Pt.also ? s.az * f : 0; Pt.ph = T.move === 'swing' && toy.parts.length > 1 ? i * 0.45 : 0; Pt.w = Math.sqrt(9.8 / Pt.len); });
    } else if (T.move === 'spin') {
      const P0 = toy.parts[0]; if (P0) { P0.ang ??= 0; P0.spin = (at.x >= 0 ? 1 : -1) * Math.sign(v.z || 1) * (9 + 5 * k); }
    } else if (T.move === 'tip') {
      toy.parts.forEach((Pt) => { const d = Math.abs(Pt.home.x - at.x); Pt.ax = Math.max(0.12, 0.42 - d * 0.35); Pt.w = 9 + Math.abs(Pt.home.x) * 3; });
    } else if (T.move === 'cans') {
      toy.cans = 'out';
      toy.parts.forEach((Pt, i) => {
        const h = Pt.home, up = h.y - 0.5;
        Pt.pos = h.clone(); Pt.vel = new THREE.Vector3(h.x * 5 + v.x / sp * (0.8 + up * 2) + (i % 2 ? 0.25 : -0.25), 1.4 + up * 4 + (i % 3) * 0.3, 1.0 + (v.z > 0 ? 1.2 : 0.6) + up * 2 + (i % 2) * 0.4);
        Pt.rot = new THREE.Vector3(0, 0, 0); Pt.rv = new THREE.Vector3((i % 2 ? 7 : -6) + i, 0, (i % 3 - 1) * 8); Pt.rest = false;
      });
    }
  }
  update(dt) {
    if (!this.on) return;
    // (a low toy, the cans and the clay pots, also answers the ball's bounce on the wall over it or the ground beside it:
    //  a thrown ball rises past knee height for its first metres (BALL_THROW), so from close it would only ever fly over)
    const B = this.game.ball, Cs = B?.contacts;
    if (Cs !== this._cs) { this._cs = Cs; this._cn = 0; }
    while (Cs && this._cn < Cs.length) { const c = Cs[this._cn++]; if (c.x != null) this.knock(c, B); }
    for (const A of Object.values(this.areas)) {
      if (!A.live) continue;
      let any = false;
      for (const toy of A.toys) {
        if (toy.cool > 0) toy.cool -= dt;
        if (toy.t < 0) continue;
        toy.t += dt;
        if (this.step(toy, dt)) any = true; else toy.t = -1;
      }
      // (the parts drawn one by one only while something moves)
      A.live.visible = any; if (A.rest) A.rest.visible = !any;
    }
  }
  // one toy's frame: false once it is still (its parts back at rest)
  step(toy, dt) {
    const T = toy.T, t = toy.t;
    if (T.move === 'swing' || T.move === 'bell') {
      const e = Math.exp(-t / 1.5);
      for (const Pt of toy.parts) {
        const s = Math.sin(Pt.w * t + (Pt.ph || 0) * (1 - e)) * e;
        Pt.piv.rotation.set(0, 0, 0);
        if (Pt.axis === 'z') Pt.piv.rotation.z = Pt.ax * s; else { Pt.piv.rotation.x = Pt.ax * s; Pt.piv.rotation.z = Pt.az * Math.sin(Pt.w * 0.93 * t + 1.1) * e; }
        for (const K of Pt.kids) K.piv.rotation.x = -Pt.ax * 0.8 * Math.sin(Pt.w * t - 0.9) * e;   // (the clapper lags the bell)
      }
      if (e < 0.012) { for (const Pt of toy.parts) { Pt.piv.rotation.set(0, 0, 0); for (const K of Pt.kids) K.piv.rotation.set(0, 0, 0); } return false; }
      return true;
    }
    if (T.move === 'spin') {
      const Pt = toy.parts[0]; if (!Pt) return false;
      Pt.spin *= Math.exp(-dt / 1.1);
      Pt.ang += Pt.spin * dt;
      if (Math.abs(Pt.spin) < 1.2) {   // (the wind takes it back: round to its old heading)
        const home = Math.round(Pt.ang / (Math.PI * 2)) * Math.PI * 2, d = home - Pt.ang;
        Pt.spin += d * 14 * dt; Pt.spin *= Math.exp(-dt * 2.2);
        if (Math.abs(d) < 0.004 && Math.abs(Pt.spin) < 0.03) { Pt.ang = 0; Pt.spin = 0; Pt.piv.rotation.y = 0; return false; }
      }
      Pt.piv.rotation.y = Pt.ang;
      return true;
    }
    if (T.move === 'tip') {
      const e = Math.exp(-t / 0.55);
      for (const Pt of toy.parts) Pt.piv.rotation.x = Pt.ax * Math.abs(Math.sin(Pt.w * t)) * e;
      if (e < 0.01) { for (const Pt of toy.parts) Pt.piv.rotation.x = 0; return false; }
      return true;
    }
    if (T.move === 'cans') {
      const back = t > 4.2, k = back ? Math.min(1, (t - 4.2) / 0.7) : 0;
      for (const Pt of toy.parts) {
        if (!back) {
          if (!Pt.rest) {
            Pt.vel.y -= 9.8 * dt; Pt.pos.addScaledVector(Pt.vel, dt); Pt.rot.addScaledVector(Pt.rv, dt);
            const onCrate = Math.abs(Pt.pos.x) < 0.31 && Math.abs(Pt.pos.z) < 0.21, floor = (onCrate ? 0.5 : 0) + 0.055;
            if (Pt.pos.z > 1.4) { Pt.pos.z = 1.4; Pt.vel.z *= -0.3; }
            if (Pt.pos.y < floor) {
              Pt.pos.y = floor;
              if (Math.abs(Pt.vel.y) > 1.2) { Pt.vel.y *= -0.3; Pt.vel.x *= 0.6; Pt.vel.z *= 0.6; Pt.rv.multiplyScalar(0.5); }
              else {   // (down: it lies on its side and rolls to a stop)
                Pt.vel.y = 0; Pt.vel.x *= Math.exp(-dt * 3); Pt.vel.z *= Math.exp(-dt * 3);
                Pt.rot.x += (Math.PI / 2 - Pt.rot.x) * Math.min(1, dt * 10); Pt.rot.z *= Math.exp(-dt * 6);
                Pt.rot.y += Math.hypot(Pt.vel.x, Pt.vel.z) * dt * 3;
                if (Math.hypot(Pt.vel.x, Pt.vel.z) < 0.03) Pt.rest = true;
              }
            }
            Pt.from = Pt.pos.clone(); Pt.fromR = Pt.rot.clone();
          }
          Pt.piv.position.copy(Pt.pos); Pt.piv.rotation.set(Pt.rot.x, Pt.rot.y, Pt.rot.z);
        } else {   // (hop back onto the crate, one arc)
          const H = Pt.home, F = Pt.from || Pt.pos, s = k * k * (3 - 2 * k);
          Pt.piv.position.set(F.x + (H.x - F.x) * s, F.y + (H.y - F.y) * s + Math.sin(Math.PI * k) * 0.6, F.z + (H.z - F.z) * s);
          const R0 = Pt.fromR || Pt.rot; Pt.piv.rotation.set(R0.x * (1 - s), R0.y * (1 - s), R0.z * (1 - s));
        }
      }
      if (k >= 1) { for (const Pt of toy.parts) { Pt.piv.position.copy(Pt.home); Pt.piv.rotation.set(0, 0, 0); } toy.cans = null; return false; }
      return true;
    }
    return false;
  }
  // (probes) what was placed, by area
  report() { return Object.fromEntries(Object.entries(this.areas).map(([id, A]) => [id, { placed: A.placed, skipped: A.skipped }])); }
}
