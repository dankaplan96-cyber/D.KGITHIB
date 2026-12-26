// Interior scenes. LBA2 shows interiors ("cubes intérieurs") with a fixed
// isometric camera, rotated 45°, where only the two far walls are drawn so
// you can see inside. Rooms live far from the island in the same world and
// the outdoor scenery is hidden while you are inside.
import * as THREE from 'three';
import { mat } from '../engine/rig.js';
import { textures, stepMat } from '../engine/textures.js';
import { Kit, MAT, M, rbox, plane, cyl, sphere, torus, lathe, pipe, slab, soft, softMat, canvasTex } from './props.js';
import { wears, doorSill, wellSlate, slateRockMat } from './roomkinds2312.js';   // (TEXROUND-2312)
import * as P from './props.js';
import { dressHomeLife } from './homelife.js';
import { mergeStatic } from '../engine/merge.js';
import { STUCK320_OLD } from '../engine/physics.js';
import { PLACES164 } from './places164.js';   // (PLACES-164 §5: the lamp room's signal by the dials, Arthur's slip)
import { NOTCH613 } from './notch613.js';
import { CP16 } from './ch1416polish.js';   // (CH1416-POLISH: the water office's hatch to the valve room; the lamp room's lit relay lamp)
import { LS, lightPools } from '../engine/lightspec.js';
import { crystalShell, crystalCore, growCrystal, crystalCluster } from './crystallook.js';
import { WL, buildWellWorks, CH1291_OLD } from './wellworks.js';
import { dressWorkshop } from './workshoplife.js';
import { windowViewMaterial, windowViewPlane, viewPlaneGeo, TILES as VIEW_TILES } from './windowviews.js';
import { FARDOORS2312, farDoor, plainView, finishFarDoors, nearGap } from './fardoors2312.js';   // (DOORS-2312: what stands behind a far wall's doorway)
import { P207 } from './puzzles207.js';
import { ROOMS161, buildOffice161 } from './rooms161b.js';   // (ROOMS-161b: the Water Office in LBA2's museum, at its size; ?rooms161=old this one)
import { DIALS613, logSpreadTexture } from './dials613.js';   // (DIALS-613: the keeper's windows readable; Zoé's spot clear of the way round)   // (PUZZLES-207, ?puzzles207=1: the old keeper's marks in the lamp room)
const BRIX512_IN = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('brix512') !== 'old'; } catch { return true; } })();   // (oneplace.js BRIX512)

// CUT-1812 (after FIGHT-1812c's Door2): a low piece on the camera's side — a divider (partition), a counter, a rail,
// 0.9–1.4 m — hid his legs from the room's view where he stood just behind it, and the silhouette drew them. Such a piece
// is drawn from the room's CutSet and cut down to the rim's height while it stands between the camera and his feet,
// whole again when he walks on; its collider stays as it was. `?cut1812=old`: never cut, as before.
export const CUT1812 = typeof location === 'undefined' || !/[?&]cut1812=old\b/.test(location.search);
// BEHIND-2412: so does a tall piece standing free in a room (RoomBuilder.behind). `?behind=old`: it stays whole
export const BEHIND2412 = typeof location === 'undefined' || !/[?&]behind=old\b/.test(location.search);
// One CutSet a room: every cut piece's two looks (whole, cut) in one mesh per material, the index buffer holding the look
// each piece has now (rewritten only when one changes): a room's cut pieces cost one draw per material between them.
class CutSet {
  constructor(B) {
    this.B = B; this.pieces = []; this.meshes = new Map();   // material → { mesh, ranges: [[start, count], …] by look }
    this.g = new THREE.Group(); this.g.name = 'cut1812'; this.g.userData.keep = true; B.group.add(this.g);
    this.acc = new Map();   // material → { pos, nor, uv, col, idx, nv, looks: Map(look → [start, count]) }
    const R = B.room;
    R.updaters.push(() => this.update());
    const prev = R.resetCut; R.resetCut = () => { for (const p of this.pieces) p.cut = false; this.write(); prev?.(); };
    R.cut1812 = this.pieces;   // (tests/cut1812.mjs, rooms161b.mjs: which piece is cut)
  }
  // build(kit) draws the whole piece, stub(kit) the cut one (both at the builder's current place); the box it hides from
  // is the whole piece's (measured), its top the height the view must clear
  add(build, stub, name = '') {
    const B = this.B, i = this.pieces.length, top0 = B.k.top;
    const look = (fn, n) => {
      const grp = new THREE.Group(), kk = new Kit(grp); kk.stack = [top0.clone()];
      const k0 = B.k; B.k = kk; try { fn(kk); } finally { B.k = k0; }
      kk.flush();
      for (const m of grp.children) this.merge(m, i * 2 + n);
      return grp;
    };
    const full = look(build, 0); look(stub, 1);
    const bb = new THREE.Box3().setFromObject(full);
    this.pieces.push({ name, x0: B.cx + bb.min.x, x1: B.cx + bb.max.x, z0: B.cz + bb.min.z, z1: B.cz + bb.max.z, y0: bb.min.y, top: bb.max.y, cut: false });
    this.write();
    return this.pieces[i];
  }
  merge(mesh, look) {
    const g = mesh.geometry, mat = mesh.material, n = g.attributes.position.count;
    let a = this.acc.get(mat);
    if (!a) { a = { pos: [], nor: [], uv: [], col: g.attributes.color ? [] : null, idx: [], nv: 0, looks: new Map(), cast: mesh.castShadow && g.index.count > 6 }; this.acc.set(mat, a); }
    const cat = (to, from) => { for (let j = 0; j < from.length; j++) to.push(from[j]); };
    cat(a.pos, g.attributes.position.array); cat(a.nor, g.attributes.normal.array); cat(a.uv, g.attributes.uv.array);
    if (a.col) cat(a.col, g.attributes.color?.array || new Float32Array(n * 3).fill(1));
    const I = g.index.array, s = a.idx.length; for (let j = 0; j < I.length; j++) a.idx.push(I[j] + a.nv);
    a.nv += n; a.looks.set(look, [s, I.length]);
    g.dispose();
    // (the mesh is made again with what is in it now)
    const old = this.meshes.get(mat); if (old) { this.g.remove(old.mesh); old.mesh.geometry.dispose(); }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(a.pos), 3));
    geo.setAttribute('normal', new THREE.BufferAttribute(new Float32Array(a.nor), 3));
    geo.setAttribute('uv', new THREE.BufferAttribute(new Float32Array(a.uv), 2));
    if (a.col) geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array(a.col), 3));
    geo.setIndex(new THREE.BufferAttribute(new Uint32Array(a.idx.length), 1));
    geo.computeBoundingSphere(); geo.computeBoundingBox();
    const m = new THREE.Mesh(geo, mat); m.castShadow = a.cast; m.receiveShadow = true; this.g.add(m);
    m.userData.cutSet = { a, pieces: this.pieces };   // (tests/cut1812.mjs: each look's triangles, and which is drawn)
    this.meshes.set(mat, { mesh: m, a });
  }
  // the index buffers: each piece's look now
  write() {
    for (const p of this.pieces) p.look?.(p.cut);   // (BEHIND-2412: a door leaf, a curtain: no part of these meshes)
    for (const { mesh, a } of this.meshes.values()) {
      const ix = mesh.geometry.index, out = ix.array; let o = 0;
      this.pieces.forEach((p, i) => { const r = a.looks.get(i * 2 + (p.cut ? 1 : 0)); if (r) { for (let j = 0; j < r[1]; j++) out[o + j] = a.idx[r[0] + j]; o += r[1]; } });
      ix.needsUpdate = true; mesh.geometry.setDrawRange(0, o); mesh.visible = o > 0;
    }
  }
  // cut while it hides his feet: the line from his feet (0.1 m up) to the camera, over the ground, meets the piece's
  // box (0.3 m round it; 0.6 m once cut, so it does not flicker at the edge) before it has risen above the piece's top
  update() {
    const G = globalThis.game, R = this.B.room; if (!G || G.room !== R || !G.camera) return;
    const h = G.hero.pos, cp = G.camera.position, fy = h.y + 0.1;
    let dx = cp.x - h.x, dz = cp.z - h.z; const d = Math.hypot(dx, dz) || 1; dx /= d; dz /= d;
    const k = (cp.y - fy) / d;
    let ch = false;
    for (const p of this.pieces) {
      const m = p.cut ? 0.6 : 0.3, reach = k > 0.05 ? (p.top - fy) / k + (p.cut ? 0.3 : 0) : 0;
      let on = false;
      if (reach > 0 && fy > p.y0 - 0.5) {
        // (the slab test of the ground line [0, reach] against the box)
        let t0 = 0, t1 = reach;
        for (const [o, u, lo, hi] of [[h.x, dx, p.x0 - m, p.x1 + m], [h.z, dz, p.z0 - m, p.z1 + m]]) {
          if (Math.abs(u) < 1e-6) { if (o < lo || o > hi) { t0 = 1; t1 = 0; } continue; }
          let a = (lo - o) / u, b = (hi - o) / u; if (a > b) [a, b] = [b, a];
          t0 = Math.max(t0, a); t1 = Math.min(t1, b);
        }
        on = t0 <= t1;
      }
      if (on !== p.cut) { p.cut = on; ch = true; }
    }
    if (ch) this.write();
  }
}

export const texMat = (tex, rx, ry, extra = {}) => {
  const t = tex.clone(); t.needsUpdate = true; t.repeat.set(rx, ry);
  return new THREE.MeshStandardMaterial({ map: t, roughness: 0.9, ...extra });
};

export class RoomBuilder {
  constructor(scene, physics, id, cx, cz) {
    this.physics = physics;
    this.cx = cx; this.cz = cz;
    this.group = new THREE.Group();
    this.group.position.set(cx, 0, cz);
    this.group.visible = false;
    scene.add(this.group);
    this.k = this.k0 = new Kit(this.group);
    this.room = { id, center: new THREE.Vector3(cx, 0, cz), group: this.group, exits: [], zones: [], searches: [], givers: [], ballTargets: [], lights: [], updaters: [], colliders: [] };
  }
  box(w, h, d, material, x, y, z, ry = 0, shadow = true) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material);
    m.position.set(x, y, z); m.rotation.y = ry;
    m.castShadow = shadow; m.receiveShadow = true;
    this.group.add(m);
    return m;
  }
  mesh(geo, material, x, y, z) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z); m.castShadow = true; m.receiveShadow = true;
    this.group.add(m);
    return m;
  }
  // solid brick (local coords)
  col(x, z, hw, hd, top, extra = {}) {
    const c = this.physics.add({ type: 'box', x: this.cx + x, z: this.cz + z, hw, hd, rot: extra.rot || 0, top, ...extra });
    this.room.colliders.push(c);
    return c;
  }
  ccol(x, z, r, top, extra = {}) {
    const c = this.physics.add({ type: 'cyl', x: this.cx + x, z: this.cz + z, r, top, ...extra });
    this.room.colliders.push(c);
    return c;
  }
  // place a prop builder at (x, z) turned by ry and give it a collider from its footprint
  put(x, z, ry, fn, opts = {}, colExtra = { noStand: true }) {
    if (globalThis.__PLACE_REC) globalThis.__PLACE_REC.next = fn;   // (PLACE-1: the piece's name for tests/place-scan.mjs)
    const fp = this.k.at(x, opts.y || 0, z, ry, () => fn(this.k, opts));
    if (fp && !opts.noCol) {
      // (a piece stood on a raised floor, opts.y: its collider's top is up there with it, else it was walked through)
      const top = fp.top + (opts.y || 0);
      if (fp.r) this.ccol(x, z, fp.r, top, colExtra);
      else if (fp.hw) this.col(x, z, fp.hw, fp.hd, top, { rot: ry, ...colExtra });
    }
    return fp;
  }
  // a giver (LBA2's zone giver): hop next to it in Normal mode and a bonus pops out, once (Game.giverHop).
  // kinds: of 'money', 'life', 'magic', 'clover'; n kashes for money; top: where the bonus leaves from
  giver(id, x, z, kinds, n = 1, { r = 1.1, top = 1 } = {}) {
    this.room.givers.push({ id, ...this.world(x, z), y: 0, r, top, kinds, n });
  }
  floor(w, d, material) {
    this.box(w, 0.2, d, material, 0, -0.1, 0, 0, false);
    this.col(0, 0, w / 2, d / 2, 0, { seeThrough: true, bottom: -1 });
  }
  // the two far walls are drawn; the two near ones are only a low skirting
  walls(w, d, h, material, skirtMat) {
    this.box(0.3, h, d + 0.3, material, -w / 2 - 0.15, h / 2, 0);
    this.box(w + 0.3, h, 0.3, material, 0, h / 2, -d / 2 - 0.15);
    this.box(0.3, 0.35, d + 0.3, skirtMat, w / 2 + 0.15, 0.175, 0);
    this.box(w + 0.3, 0.35, 0.3, skirtMat, 0, 0.175, d / 2 + 0.15);
    // (NEARWALLS-2412: the near walls and a ceiling, drawn for a lens inside the room only: nearwalls2412.js)
    this.room.nearSet = { x0: -w / 2, x1: w / 2, z0: -d / 2, z1: d / 2, H: h, run: (k) => {
      k.add(new THREE.BoxGeometry(0.1, h, d + 0.3), material, w / 2 + 0.04, h / 2, 0); k.add(new THREE.BoxGeometry(w + 0.3, h, 0.1), material, 0, h / 2, d / 2 + 0.04);
      k.add(new THREE.BoxGeometry(0.04, 0.35, d), skirtMat, w / 2 - 0.02, 0.175, 0); k.add(new THREE.BoxGeometry(w, 0.35, 0.04), skirtMat, 0, 0.175, d / 2 - 0.02);
      k.add(new THREE.BoxGeometry(w + 0.3, 0.1, d + 0.3), material, 0, h + 0.05, 0);
    } };
    this.wallCols(w, d, h, 0.3);
  }
  wallCols(w, d, h, t, ox = 0, oz = 0) {
    this.col(ox - w / 2 - t / 2, oz, t / 2, d / 2 + t, h);
    this.col(ox + w / 2 + t / 2, oz, t / 2, d / 2 + t, h);
    this.col(ox, oz - d / 2 - t / 2, w / 2 + t, t / 2, h);
    this.col(ox, oz + d / 2 + t / 2, w / 2 + t, t / 2, h);
  }
  // LBA2-style cut-away room: a floor slab with a visible section, two tall far
  // walls (-x, -z) with real thickness and a rounded cap, and low near rims.
  // o: {W, D, H, t, floor, slab, body, low, dado, rail, cap, rimH, rimMat, beam, posts, back:[openings], left:[openings], outside}
  // o.ox, o.oz: the room's centre in the builder's frame (a house laid out around an existing room)
  shell(o) {
    const ox = o.ox ?? 0, oz = o.oz ?? 0;
    if (ox || oz) { this.k.at(ox, 0, oz, 0, () => this.shell({ ...o, ox: 0, oz: 0, _off: [ox, oz] })); return; }
    const [cx0, cz0] = o._off || [0, 0];
    const k = this.k, { W, D, H } = o, t = o.t ?? 0.4;
    this.W = W; this.D = D; this.H = H; this.t = t;
    // (ROOMS-FULL: the floor's extent in the world, R.bounds: a saved spot no longer on it — a room drawn smaller since —
    //  is put back at the room's spawn on load: Game.onRoomFloor)
    (this.room.bounds ??= []).push({ x0: this.cx + cx0 - W / 2, x1: this.cx + cx0 + W / 2, z0: this.cz + cz0 - D / 2, z1: this.cz + cz0 + D / 2 });
    const sh = o.slabH ?? 0.7;
    // floor and slab, around a stairwell (o.hole: [x0, z0, x1, z1] in the builder's frame) if there is one
    const slabs = (x0, z0, x1, z1) => {
      if (!o.hole) return [[x0, z0, x1, z1]];
      const [a, b, c, d] = [o.hole[0] - cx0, o.hole[1] - cz0, o.hole[2] - cx0, o.hole[3] - cz0];
      return [[x0, z0, x1, b], [x0, d, x1, z1], [x0, b, a, d], [c, b, x1, d]].filter(([p, q, r, u]) => r - p > 1e-3 && u - q > 1e-3);
    };
    for (const [x0, z0, x1, z1] of slabs(-W / 2, -D / 2, W / 2, D / 2)) k.add(new THREE.BoxGeometry(x1 - x0, 0.1, z1 - z0), o.floor, (x0 + x1) / 2, -0.05, (z0 + z1) / 2);
    for (const [x0, z0, x1, z1] of slabs(-W / 2 - t, -D / 2 - t, W / 2 + t, D / 2 + t)) k.add(new THREE.BoxGeometry(x1 - x0, sh, z1 - z0), o.slab, (x0 + x1) / 2, -0.1 - sh / 2, (z0 + z1) / 2);
    k.add(rbox(W + 2 * t + 0.04, 0.08, 0.1, 0.03), o.cap, 0, -0.08, D / 2 + t + 0.0);
    k.add(rbox(0.1, 0.08, D + 2 * t + 0.04, 0.03), o.cap, W / 2 + t, -0.08, 0);
    // the floor to stand on (around a stairwell, whose steps the room adds)
    for (const [x0, z0, x1, z1] of slabs(-W / 2, -D / 2, W / 2, D / 2)) this.col(cx0 + (x0 + x1) / 2, cz0 + (z0 + z1) / 2, (x1 - x0) / 2, (z1 - z0) / 2, 0, { seeThrough: true, bottom: -1 });
    // far walls
    // (FLICKER-142: each far wall's near end stops 1 cm short of the rim's outer face: the end face and the rim's face
    //  stood in one plane, two materials over the rim's height, and flickered at the room camera's 90 m)
    const E = 0.01;
    k.at(-W / 2 - t, 0, -D / 2, 0, () => this.wallRun(W + 2 * t - E, o, (o.back || []).map((p) => ({ ...p, at: p.at + W / 2 + t })), t, t - E, -1));
    k.at(-W / 2, 0, D / 2 + t - E, Math.PI / 2, () => this.wallRun(D + t - E, o, (o.left || []).map((p) => ({ ...p, at: D / 2 + t - E - p.at })), t - E, 0, 1));
    // (NEARWALLS-2412: the near walls and a ceiling, drawn for a lens inside the room only: nearwalls2412.js. A house of
    //  several shells has walls between them: none there)
    this.room.nearSet = this.room.bounds.length > 1 ? null : { x0: cx0 - W / 2, x1: cx0 + W / 2, z0: cz0 - D / 2, z1: cz0 + D / 2, H, run: (kn) => {
      const own = this.k; this.k = kn;
      try {
        kn.at(cx0 + W / 2 + t, 0, cz0 + D / 2 - 0.012, Math.PI, () => this.wallRun(W + 2 * t, o, [], t, t));
        kn.at(cx0 + W / 2 - 0.012, 0, cz0 - D / 2 - t, -Math.PI / 2, () => this.wallRun(D + 2 * t, o, [], t, t));
        kn.add(new THREE.BoxGeometry(W + 2 * t, 0.1, D + 2 * t), o.body, cx0, H + 0.05, cz0);
      } finally { this.k = own; }
    } };
    // near rims
    const rh = o.rimH ?? 0.45, rm = o.rimMat || o.slab;
    this.rimH ??= rh > 0 ? rh : 0.45;   // (CUT-1812: a cut divider stands this high)
    if (rh > 0) {
      // the south rim, open where a door goes through it (o.rimGaps: [{ x, w }], x in the builder's frame)
      const gaps = (o.rimGaps || []).map((g) => [g.x - cx0 - g.w / 2, g.x - cx0 + g.w / 2]).sort((p, q) => p[0] - q[0]);
      let x0 = -W / 2 - t;
      for (const [g0, g1] of [...gaps, [W / 2 + t, W / 2 + t]]) {
        if (g0 - x0 > 0.02) {
          k.add(new THREE.BoxGeometry(g0 - x0, rh, t), rm, (x0 + g0) / 2, rh / 2, D / 2 + t / 2);
          k.add(rbox(g0 - x0 + (gaps.length ? 0 : 0.06), 0.12, t + 0.1, 0.055), o.cap, (x0 + g0) / 2, rh + 0.04, D / 2 + t / 2);
        }
        x0 = g1;
      }
      // (DOORS-2312: the east rim opens too, o.rimGapsE: [{ z, w }]; the look only, the colliders are wallCols' as ever)
      const gE = (FARDOORS2312 && o.rimGapsE || []).map((g) => [g.z - cz0 - g.w / 2, g.z - cz0 + g.w / 2]).sort((p, q) => p[0] - q[0]);
      let z0 = -D / 2 - t;
      for (const [g0, g1] of [...gE, [D / 2, D / 2]]) {
        if (g0 - z0 > 0.02) {
          k.add(new THREE.BoxGeometry(t, rh, g0 - z0), rm, W / 2 + t / 2, rh / 2, (z0 + g0) / 2);
          k.add(rbox(t + 0.1, 0.12, g0 - z0 + (gE.length ? 0 : 0.04), 0.055), o.cap, W / 2 + t / 2, rh + 0.04, (z0 + g0) / 2 + (gE.length ? 0 : 0.02));
        }
        z0 = g1;
      }
      for (const g of o.rimGaps || []) nearGap(this, g.x, cz0 + D / 2 + t, 0, g.w);
      for (const g of (FARDOORS2312 && o.rimGapsE) || []) nearGap(this, cx0 + W / 2 + t, g.z, Math.PI / 2, g.w);
    }
    this.wallCols(W, D, H, t, cx0, cz0);
  }
  // (BEHIND-2412) a tall piece in the room's CutSet: draw(kit, cut) gives its two looks; it gives way from its far side only
  behind(draw, name) {
    if (!BEHIND2412) { draw(this.k, false); return null; }
    this.cutSet ??= new CutSet(this);
    const p = this.cutSet.add((kk) => draw(kk, false), (kk) => draw(kk, true), name);
    p.x1 -= 0.3; p.z1 -= 0.3;
    return p;
  }
  // an inside partition from (x0, z0) to (x1, z1) (axis-aligned), h high (LBA2's interiors: low dividers with a
  // wooden cap and rounded ends, or full walls), with doorways [{ at, w }] measured from (x0, z0)
  // (CUT-1812: a divider 0.9–1.4 m high is drawn from the room's CutSet, cut to the rims' height while it hides his feet
  //  — at most 0.45 m: the Library's 0.75 m rims, as a stub, still hid his shins where he stood against it —; `cut`
  //  false: drawn as it always was — a cut-away's own stub, a piece the room cuts itself)
  partition(x0, z0, x1, z1, { h = 1.15, t = 0.22, body, cap, rail, low, dado = 1.0, doors = [], col = true, cut = true, rim = this.rimH ?? 0.45 } = {}) {
    if (CUT1812 && cut && h > 0.9 && h < 1.4 && rim < h - 0.2) {
      const o = { t, body, cap, rail, low, dado, doors: [], cut: false };   // (each run drawn on its own: no door inside it)
      // (each run between two doors its own piece: only the run in the way is cut)
      const L = Math.hypot(x1 - x0, z1 - z0), ux = (x1 - x0) / L, uz = (z1 - z0) / L, ds = doors.slice().sort((a, b) => a.at - b.at);
      const runs = []; let a = 0; for (const d of ds) { runs.push([a, d.at - d.w / 2]); a = d.at + d.w / 2; } runs.push([a, L]);
      this.cutSet ??= new CutSet(this);
      for (const [s0, s1] of runs) {
        if (s1 - s0 < 0.05) continue;
        const p0 = [x0 + ux * s0, z0 + uz * s0], p1 = [x0 + ux * s1, z0 + uz * s1];
        this.cutSet.add(() => this.partition(...p0, ...p1, { ...o, h, col: false }), () => this.partition(...p0, ...p1, { ...o, h: Math.min(rim, 0.45), rail: null, low: null, col: false }), 'partition');
        if (col) { const sx = Math.abs(ux) > Math.abs(uz) ? s1 - s0 : t, sz = Math.abs(ux) > Math.abs(uz) ? t : s1 - s0; this.col((p0[0] + p1[0]) / 2, (p0[1] + p1[1]) / 2, sx / 2, sz / 2, h + 0.1); }
      }
      return;
    }
    const k = this.k, L = Math.hypot(x1 - x0, z1 - z0), alongX = Math.abs(x1 - x0) > Math.abs(z1 - z0);
    const ux = (x1 - x0) / L, uz = (z1 - z0) / L;
    const ds = doors.slice().sort((a, b) => a.at - b.at);
    let a = 0;
    const piece = (s0, s1) => {
      const l = s1 - s0; if (l < 0.05) return;
      const cx = x0 + ux * (s0 + s1) / 2, cz = z0 + uz * (s0 + s1) / 2;
      const sx = alongX ? l : t, sz = alongX ? t : l;
      k.add(new THREE.BoxGeometry(sx, h, sz), body, cx, h / 2, cz);
      if (low && h > dado + 0.2) for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(alongX ? l : 0.02, dado, alongX ? 0.02 : l), low, cx + (alongX ? 0 : s * (t / 2 + 0.01)), dado / 2, cz + (alongX ? s * (t / 2 + 0.01) : 0));
      if (rail) for (const s of [-1, 1]) k.add(rbox(alongX ? l : 0.05, 0.14, alongX ? 0.05 : l, 0.015), rail, cx + (alongX ? 0 : s * (t / 2 + 0.02)), 0.07, cz + (alongX ? s * (t / 2 + 0.02) : 0));
      // (FLICKER-142: a wall running along z has its cap 6 mm higher: where two meet, the caps' tops lay in one plane)
      k.add(rbox(sx + 0.1, 0.1, sz + 0.1, 0.045), cap, cx, h + 0.04 + (alongX ? 0 : 0.006), cz);
      // rounded ends where the wall stops (a doorway or a free end)
      // (FLICKER-142: their tops 1 cm under the cap's: the two lay in one plane, the grain crossing, and flickered)
      for (const e of [s0, s1]) k.add(cyl(t / 2 + 0.05, t / 2 + 0.05, h + 0.08, 14), cap, x0 + ux * e, (h + 0.08) / 2, z0 + uz * e);
      if (col) this.col(cx, cz, sx / 2, sz / 2, h + 0.1);   // (col false: a cut-away's stub, the full wall keeps its collider)
    };
    for (const d of ds) { piece(a, d.at - d.w / 2); a = d.at + d.w / 2; }
    piece(a, L);
  }
  // one far wall in its own frame: x along the run 0..L, inner face at z=0 facing +z
  wallRun(L, o, openings, cutStart, cutEnd, side = -1) {
    const k = this.k, H = o.H, t = o.t ?? 0.4, dado = o.dado ?? 1.0;
    const ops = openings.slice().sort((a, b) => a.at - b.at);
    // wall body: full-height columns between openings, lintels and sills
    let x = 0;
    const body = (x0, x1, y0, y1) => { if (x1 - x0 > 0.001 && y1 - y0 > 0.001) k.add(new THREE.BoxGeometry(x1 - x0, y1 - y0, t), o.body, (x0 + x1) / 2, (y0 + y1) / 2, -t / 2); };
    for (const p of ops) {
      const a = p.at - p.w / 2, b = p.at + p.w / 2;
      body(x, a, 0, H);
      body(a, b, p.y0 + p.h, H);
      if (p.y0 > 0) body(a, b, 0, p.y0);
      x = b;
    }
    body(x, L, 0, H);
    // panelling, rails, skirting (broken by doors)
    const solid = [];
    x = cutStart;
    for (const p of ops) if (p.y0 < 0.05) { solid.push([x, p.at - p.w / 2 - 0.1]); x = p.at + p.w / 2 + 0.1; }
    solid.push([x, L - cutEnd]);
    for (const [a, b] of solid) {
      if (b - a < 0.05) continue;
      const c = (a + b) / 2, l = b - a;
      if (o.low) k.add(new THREE.BoxGeometry(l, dado, 0.03), o.low, c, dado / 2, 0.015);
      if (o.low) k.add(rbox(l, 0.07, 0.07, 0.025), o.rail, c, dado, 0.03);
      k.add(rbox(l, 0.16, 0.05, 0.015), o.rail, c, 0.08, 0.025);
    }
    // cornice / beam along the top, and the rounded cap
    if (o.beam) k.add(rbox(L - cutStart - cutEnd, 0.22, 0.16, 0.03), o.beam, (cutStart + L - cutEnd) / 2, H - 0.11, 0.08, 0, { swap: true });
    else k.add(rbox(L - cutStart - cutEnd, 0.1, 0.09, 0.03), o.rail, (cutStart + L - cutEnd) / 2, H - 0.06, 0.04);
    k.add(rbox(L + 0.04, 0.14, t + 0.12, 0.06), o.cap, L / 2, H + 0.05, -t / 2);
    // timber posts
    if (o.posts) for (const px of o.postsAt?.(L) || []) k.add(rbox(0.16, H - 0.05, 0.08, 0.02), o.posts, px, (H - 0.05) / 2, 0.04);
    // openings
    for (const p of ops) this.opening(p, o, t, side, L);
  }
  // side: which way the room camera's line of sight drifts along this wall's x going out through it (windowviews.js)
  opening(p, o, t, side = -1, L = Infinity) {
    const k = this.k, fm = p.frame || o.rail;
    const a = p.at, w = p.w, h = p.h, y0 = p.y0;
    // outside view behind the opening
    // (HOUSE-WINDOWS: a painted tile of the shared window atlas, set where the fixed camera's line of sight lands)
    if (FARDOORS2312 && (p.kind === 'door' || p.kind === 'arch') && k === this.k0 && plainView(p)) farDoor(this, p, t, side, L);   // (drawn in finish(), once the room's exits say where it leads)
    else if (p.view?.tile) { const vp = windowViewPlane(p.view.tile, p, t, side); k.add(vp.geo, windowViewMaterial(), vp.x, vp.y, vp.z); }
    else if (p.view) k.add(plane(w + 0.3, h + 0.3), p.view, a, y0 + h / 2, -t - 0.05);
    if (p.kind === 'door') {
      const yf = FARDOORS2312 && !p.dressed ? y0 : 0;   // (DOORS-2312: the frame of a doorway up on a gallery stood on the floor under it)
      for (const s of [-1, 1]) k.add(rbox(0.13, h + 0.07, 0.07, 0.02), fm, a + s * (w / 2 + 0.05), yf + (h + 0.07) / 2, 0.025);
      k.add(rbox(w + 0.34, 0.16, 0.09, 0.03), fm, a, yf + h + 0.12, 0.03);
      k.add(rbox(w + 0.44, 0.05, 0.13, 0.02), fm, a, yf + h + 0.22, 0.04);
      k.add(rbox(w + 0.06, 0.05, t + 0.12, 0.02), p.sill || doorSill(this.room.id), a, yf, -t / 2);
      // reveal lining
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.03, h, t), fm, a + s * (w / 2 - 0.015), yf + h / 2, -t / 2);
      k.add(new THREE.BoxGeometry(w, 0.03, t), fm, a, yf + h - 0.015, -t / 2);
      if (p.leaf) {
        // the door leaf stands open into the room, hinged on the +x side
        k.at(a + w / 2 - 0.04, 0, 0.02, p.leafAngle ?? 1.9, () => {
          const lw = w - 0.06, lm = p.leaf;
          k.add(rbox(lw, h - 0.04, 0.06, 0.015), lm, -lw / 2, (h - 0.04) / 2 + 0.01, 0);
          for (const [yy, hh] of [[h * 0.66, h * 0.42], [h * 0.22, h * 0.3]]) { k.add(rbox(lw - 0.2, hh, 0.03, 0.02), MAT.wood('dark'), -lw / 2, yy, 0.03); k.add(rbox(lw - 0.2, hh, 0.03, 0.02), MAT.wood('dark'), -lw / 2, yy, -0.03); }
          k.add(sphere(0.03, 8, 6), MAT.brass(), -lw + 0.08, h * 0.47, 0.05);
          k.add(sphere(0.03, 8, 6), MAT.brass(), -lw + 0.08, h * 0.47, -0.05);
          for (const yy of [0.25, h - 0.3]) k.add(rbox(0.04, 0.12, 0.08, 0.01), MAT.iron(), -0.01, yy, 0);
        });
      }
    } else if (p.kind === 'round') {
      this.roundWindow(p, o, t);
    } else if (p.kind === 'window') {
      const fw = 0.1;
      k.add(rbox(w + 0.24, 0.06, 0.24, 0.02), p.sill || fm, a, y0 - 0.01, 0.06);
      k.add(rbox(w + 0.12, 0.08, 0.06, 0.02), fm, a, y0 - 0.08, 0.03);
      for (const s of [-1, 1]) k.add(rbox(fw, h + 0.1, 0.06, 0.02), fm, a + s * (w / 2 + fw / 2 - 0.02), y0 + h / 2, 0.03);
      k.add(rbox(w + 0.2, fw, 0.06, 0.02), fm, a, y0 + h + fw / 2 - 0.02, 0.03);
      // casement: frame, mullions, glass
      const gz = -t * 0.45, gm = p.glass || (p.view ? MAT.glass('#e4f4ff', 0.18) : MAT.glow('#d8eeff', '#a8d4ff', 0.9)); // (HOUSE-WIN: see-through glass over the outside view)
      k.add(plane(w, h), gm, a, y0 + h / 2, gz - 0.01);
      const mm = p.mullion || MAT.paint('#f4efe2', 0.5);
      k.add(rbox(w, 0.05, 0.05, 0.012), mm, a, y0 + h * 0.62, gz);
      k.add(rbox(0.05, h, 0.05, 0.012), mm, a, y0 + h / 2, gz);
      // the reveal through the wall: pale plaster jambs and head, a wooden window board
      const lin = p.lining || MAT.paint('#efe4cc', 0.85);
      // (FLICKER-142: the lining stops 1 cm inside the wall's face: its front lay in the frame's, the wall's plane)
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.02, h, t - 0.01), lin, a + s * (w / 2 - 0.01), y0 + h / 2, -t / 2 - 0.005);
      k.add(new THREE.BoxGeometry(w, 0.02, t - 0.01), lin, a, y0 + h - 0.01, -t / 2 - 0.005);
      k.add(rbox(w + 0.04, 0.05, t + 0.02, 0.012), p.sill || fm, a, y0 + 0.01, -t / 2);
      // (FLICKER-142: the frame 6 mm under the reveal's head: their tops lay in one plane)
      for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.05, h - 0.006, t * 0.5), fm, a + s * (w / 2 - 0.025), y0 + (h - 0.006) / 2, -t * 0.25);
      k.add(new THREE.BoxGeometry(w, 0.05, t * 0.5), fm, a, y0 + h - 0.031, -t * 0.25);
      if (p.curtain) {
        k.add(cyl(0.015, 0.015, w + 0.7, 8), MAT.brass(), a, y0 + h + 0.18, 0.12, 0, { rz: Math.PI / 2 });
        for (const s of [-1, 1]) k.add(sphere(0.035, 8, 6), MAT.brass(), a + s * (w / 2 + 0.36), y0 + h + 0.18, 0.12);
        const cg = curtainGeo(0.42, h + 0.42, p.curtain);
        for (const s of [-1, 1]) k.add(cg, softMat, a + s * (w / 2 + 0.12), y0 - 0.2, 0.12, 0, { sx: s });
      }
    }
  }
  // round (Esmer) window: a plaster plate with a circular hole fills the opening, brass ring, glazing bars
  roundWindow(p, o, t) {
    const k = this.k, fm = p.frame || MAT.brass(), a = p.at, w = p.w, h = p.h, rr = p.r, cy = p.y0 + h / 2;
    k.add(slab(`rwin${w}|${h}|${rr}|${t}`, (s) => { s.moveTo(-w / 2, -h / 2); s.lineTo(w / 2, -h / 2); s.lineTo(w / 2, h / 2); s.lineTo(-w / 2, h / 2); s.lineTo(-w / 2, -h / 2); const hp = new THREE.Path(); hp.absarc(0, 0, rr, 0, Math.PI * 2, true); s.holes.push(hp); }, t, 0), o.body, a, cy, -t / 2);
    // (FLICKER-142: the reveal 1 cm inside the plate's hole: the two curves, of different segments, crossed 3 mm apart)
    k.add(cyl(rr - 0.01, rr - 0.01, t, 28, true), MAT.flat(p.reveal || '#d8cce4', 0.9, { side: THREE.DoubleSide }), a, cy, -t / 2, 0, { rx: Math.PI / 2 });
    k.add(torus(rr + 0.035, 0.045, 8, 32), fm, a, cy, 0.015);
    k.add(torus(rr + 0.1, 0.018, 5, 32), fm, a, cy, 0.01);
    for (let i = 0; i < 4; i++) { const b = (i / 4) * Math.PI * 2 + Math.PI / 4; k.add(sphere(0.022, 6, 4), fm, a + Math.cos(b) * (rr + 0.1), cy + Math.sin(b) * (rr + 0.1), 0.03); }
    const gz = -t * 0.5;
    k.add(P.disc(rr, 28), p.glass || MAT.glass('#f0e6ff', 0.28), a, cy, gz);
    k.add(torus(rr * 0.42, 0.016, 4, 20), fm, a, cy, gz + 0.02);
    for (let i = 0; i < 4; i++) k.add(rbox(0.03, rr * 2, 0.03, 0.008), fm, a, cy, gz + 0.02, 0, { rz: (i * Math.PI) / 4 });
  }
  light(color, intensity, dist, x, y, z) {
    const l = new THREE.PointLight(color, 0, dist, 2);
    l.position.set(x, y, z);
    l.userData.base = intensity;
    this.group.add(l);
    this.room.lights.push(l);
    return l;
  }
  world(x, z) { return { x: this.cx + x, z: this.cz + z }; }
  // (ORDER-140: rooms140.js's preview dresses a named room's corners here; unset in play: one property read)
  finish() { globalThis.__ROOMS140?.finish(this); if (this.farDoors || this.nearDoors) finishFarDoors(this); this.k.flush(); return this.room; }
}

// gathered curtain hanging from y=h down to 0 (local), folds along x
function curtainGeo(w, h, col) {
  return soft({
    key: 'curtain' + w + h + col,
    prims: [{ type: 'box', c: [0, h / 2, 0], h: [w / 2, h / 2, 0.035], round: 0.03, group: 'c', mat: 'c', wobble: (x, y, z) => Math.sin(x * 48 + Math.sin(y * 3) * 0.6) * 0.022 * (0.6 + 0.4 * Math.abs(Math.sin(y * 1.4))) }],
    groups: { c: 0.02 }, colors: { c: col },
    paint: (p, m, c) => { c.multiplyScalar(0.82 + 0.22 * Math.sin(p.x * 48)); if (p.y > h - 0.12) c.multiplyScalar(0.85); },
    bounds: { min: [-w / 2 - 0.05, -0.05, -0.08], max: [w / 2 + 0.05, h + 0.05, 0.08] }, cell: 0.036, // (a dozen of them in the house: keep them light)
  });
}

// painted views through doors and windows (unlit so they read as daylight)
function outsideView(kind) {
  // (HOUSE-WINDOWS: the daylight views are tiles of one painted atlas, src/game/windowviews.js)
  const tile = VIEW_TILES[kind] != null ? kind : ({ citadel: 'street', sky: 'village' })[kind];
  if (tile) return { tile };
  const t = canvasTex(256, 256, (x, W, H) => {
    const g = x.createLinearGradient(0, 0, 0, H);
    if (kind === 'mist') {
      g.addColorStop(0, '#c8c4d8'); g.addColorStop(1, '#eeeaf4'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(255,255,255,0.7)'; for (let i = 0; i < 8; i++) { x.beginPath(); x.ellipse(Math.random() * W, Math.random() * H, 60, 14, 0, 0, 7); x.fill(); }
    } else if (kind === 'fort') {
      // a stone corridor of the old fortress, lit by a project lamp
      x.fillStyle = '#2a2e38'; x.fillRect(0, 0, W, H);
      for (let y = 0; y < H; y += 22) for (let xx = (y / 22) % 2 * 20; xx < W; xx += 40) { x.fillStyle = `rgba(${90 + (xx * 7 + y) % 30},${96 + (xx * 3) % 26},${110 + (y * 5) % 30},0.55)`; x.fillRect(xx + 2, y + 2, 36, 18); }
      const gl = x.createRadialGradient(128, 70, 4, 128, 70, 140); gl.addColorStop(0, 'rgba(120,240,255,0.55)'); gl.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = gl; x.fillRect(0, 0, W, H);
      x.fillStyle = '#7a7890'; x.fillRect(0, 196, W, 60); x.fillStyle = 'rgba(0,0,0,0.35)'; for (let xx = 0; xx < W; xx += 32) x.fillRect(xx, 196, 2, 60);
      x.fillStyle = '#c8f8ff'; x.beginPath(); x.arc(128, 66, 9, 0, 7); x.fill();
    } else if (kind === 'zeelich') {
      // Zeelich: violet sky, pink cloud banks, Esmer domes
      g.addColorStop(0, '#b89ae0'); g.addColorStop(0.6, '#f0d8f0'); g.addColorStop(1, '#f8e8ec'); x.fillStyle = g; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(255,240,250,0.85)'; for (const [cx, cy, rw] of [[60, 70, 60], [190, 50, 50], [130, 120, 70]]) { x.beginPath(); x.ellipse(cx, cy, rw, 13, 0, 0, 7); x.fill(); }
      x.fillStyle = '#8a6aa8'; for (const [cx, rw] of [[50, 46], [150, 60], [235, 40]]) { x.beginPath(); x.ellipse(cx, 200, rw, rw * 0.8, 0, Math.PI, 0); x.fill(); x.fillRect(cx - rw, 200, rw * 2, 60); }
      x.fillStyle = '#e8c8f0'; for (const cx of [50, 150, 235]) { x.beginPath(); x.arc(cx, 150, 5, 0, 7); x.fill(); }
      x.fillStyle = '#6a5088'; x.fillRect(0, 236, W, 20);
    } else if (kind === 'night') {
      g.addColorStop(0, '#1a2a4a'); g.addColorStop(1, '#3a5a8a'); x.fillStyle = g; x.fillRect(0, 0, W, H);
    }
  });
  return M('view' + kind, () => { const m = new THREE.MeshBasicMaterial({ map: t }); m.userData.noShadow = true; return m; });
}

// ------------------------------------------------------------------ Twinsen's house
// the stairwell down to the cellar, in the hall against the west divider (house frame)
const HOUSE_STAIRS = { sx0: -4.15, sx1: -2.75, sz0: 7.6, sz1: 10.4 };
function buildHouse(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'house', 1000, 0);
  const R = B.room, k = B.k;
  // The plan follows the original's (LBA2 scene 0, measured from its grid; 1 brick ≈ 0.75 m here): the family room
  // in the north-east (the original's living room, bricks x 16–28 × z 1–11; this room, 9 × 7 m, its own frame), the
  // parents' bedroom in the north-west (the original's, x 5–14 × z 1–11, the double bed against the north wall, a
  // doorway to the living room in the middle of the divider), Arthur's room in the south-west (the original's
  // nursery, x 5–14 × z 13–20, its only door into the bedroom; on the left of the view, as in the original), and a
  // hall with the front door to the south-east (the original's lower hall with the door in its south wall, the
  // reading corner and the stairs). One long low divider across the house between the north and south rooms, as in
  // the original (its z 12). Low dividers with rounded wooden caps.
  // Twelve years on (HOUSE-LBA2): a kitchen corner in the living room; Arthur's room has its own door to the hall
  // too; the reading room's bookcases and Zoé's work corner are in the bedroom.
  const W = 9, D = 7, H = 3.0;
  const HX0 = -13.5, HX1 = 4.5, HZ0 = -3.5, HZ1 = 11.5; // the whole house
  R.view = 10.8;
  R.follow = 0.8; // (a big house: the camera keeps Twinsen in the middle)
  const doorX = 1.2; // the front door, in the hall's south wall
  // (WORLD-ART-8: LBA2's house (scene 0) has teal patterned wallpaper over the wainscot and a terracotta tile floor)
  const rail = MAT.wood('dark'), capM = MAT.wood('dark'), bodyM = MAT.paper('#4f6b6b', '#9cc4bc', 'diamond');
  const hcx = (HX0 + HX1) / 2, hcz = (HZ0 + HZ1) / 2;
  B.shell({
    W: HX1 - HX0, D: HZ1 - HZ0, H, t: 0.4, ox: hcx, oz: hcz,
    hole: [HOUSE_STAIRS.sx0, HOUSE_STAIRS.sz0, HOUSE_STAIRS.sx1, HOUSE_STAIRS.sz1],
    rimGaps: [{ x: 1.2, w: 1.3 }], // (the front door: doorX below)
    floor: MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4), slab: MAT.rubble('grey'), rimMat: MAT.stone('sand', 1.4),
    body: bodyM, low: MAT.wainscot('honey'), dado: 1.05, rail, cap: capM, beam: MAT.wood('dark'),
    posts: MAT.wood('dark'), postsAt: (L) => [0.48, L - 0.48, L / 2],
    back: [
      // (HOUSE-FIX: 0.3 → 0.6 and 2.6 → 2.8: the sea window's left curtain hung through the dresser's plate rack,
      //  and the island picture between the two windows sat behind a curtain)
      { kind: 'window', at: 0.6 - hcx, w: 1.0, h: 1.15, y0: 1.1, curtain: '#c8452f', view: outsideView('garden') },
      { kind: 'window', at: 2.8 - hcx, w: 1.0, h: 1.15, y0: 1.1, curtain: '#c8452f', view: outsideView('village') },
      // (HOUSE-LBA2: -9.5 → -10.8, west of the parents' bed as the original's window is; the headboard stood under it)
      { kind: 'window', at: -10.8 - hcx, w: 1.1, h: 1.15, y0: 1.1, curtain: '#e9d8a6', view: outsideView('orchard') },
    ],
    left: [
      { kind: 'window', at: 0.6 - hcz, w: 1.0, h: 1.15, y0: 1.1, curtain: '#e9d8a6', view: outsideView('sea') },
      { kind: 'window', at: 9.3 - hcz, w: 1.0, h: 1.15, y0: 1.1, curtain: '#c8452f', view: outsideView('harbour') },
    ],
  });
  const BZ = -D / 2, LX = -W / 2;
  // inside walls: low dividers (the camera sees over them, as in LBA2's interiors)
  const divider = (x0, z0, x1, z1, doors = []) => B.partition(x0, z0, x1, z1, { h: 1.15, body: bodyM, cap: capM, rail, low: MAT.wainscot('honey'), dado: 0.9, doors });
  // family room and hall | the bedroom and Arthur's room: the bedroom's doorway in the middle of the family room's
  // side (the original's, its z 6–7), Arthur's own door to the hall north of the stairwell (HOUSE-LBA2: the reading
  // room's doorway at the hall's south end, at 14.4, went with the reading room)
  divider(LX, BZ, LX, HZ1, [{ at: 4.5, w: 1.2 }, { at: 8.5, w: 1.3 }]);
  // the bedroom | Arthur's room, on the family room | hall line (the original's one divider across the house), the
  // doorway in its middle (the original's, its x 10–11)
  divider(HX0, -BZ, LX, -BZ, [{ at: 4.5, w: 1.2 }]);
  divider(LX, -BZ, 0.2, -BZ);                                               // family room | hall
  // the front door, cut away like the rest of the near wall (as LBA2 draws a door in a near wall): the low wall
  // opens, a jamb with a rounded cap on each side, a stone threshold and a step outside, daylight on the floor
  for (const sx of [-1, 1]) {
    k.add(rbox(0.22, 0.62, 0.48, 0.04), capM, doorX + sx * 0.75, 0.31, HZ1 + 0.2);   // (FLICKER-142: 1 cm past the rim's cut end: their faces lay in one plane)
    k.add(rbox(0.26, 0.1, 0.54, 0.045), capM, doorX + sx * 0.75, 0.66, HZ1 + 0.2);
  }
  k.add(rbox(1.3, 0.06, 0.46, 0.02), MAT.stone('sand', 1.0), doorX, 0.02, HZ1 + 0.2);
  k.add(rbox(1.5, 0.1, 0.5, 0.03), MAT.stone('sand', 1.0), doorX, -0.06, HZ1 + 0.68);
  // (G1-QUEST #17: the way out was hard to find — a faint patch under the rug and a gap in the low wall onto black. Now
  //  the low sun through the open door lies on the hall floor, brightest at the threshold and out over the step, and a
  //  haze of daylight stands in the doorway, so the door reads from the family room across the house)
  const sunTex = (soft) => M('doorSunTex' + soft, () => canvasTex(64, 128, (x, w, h) => {
    const g = x.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, 'rgba(255,232,184,0)'); g.addColorStop(0.45, 'rgba(255,232,184,0.42)'); g.addColorStop(1, 'rgba(255,240,206,1)');
    x.fillStyle = g; x.fillRect(0, 0, w, h);
    x.globalCompositeOperation = 'destination-in';   // (soft sides)
    const s = x.createLinearGradient(0, 0, w, 0);
    s.addColorStop(0, 'rgba(0,0,0,0)'); s.addColorStop(soft, 'rgba(0,0,0,1)'); s.addColorStop(1 - soft, 'rgba(0,0,0,1)'); s.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = s; x.fillRect(0, 0, w, h);
  }));
  const sunM = (soft, opacity) => M('doorSun' + soft + opacity, () => new THREE.MeshBasicMaterial({ map: sunTex(soft), transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
  k.add(plane(1.25, 4.0), sunM(0.18, 0.8), doorX, 0.03, HZ1 - 1.95, 0, { rx: -Math.PI / 2 });          // on the floor (over the rug), far into the hall
  k.add(plane(1.4, 0.5), sunM(0.12, 0.8), doorX, 0.06, HZ1 + 0.2, 0, { rx: -Math.PI / 2 });           // the threshold
  k.add(plane(1.6, 0.6), sunM(0.12, 0.85), doorX, 0.0, HZ1 + 0.68, 0, { rx: -Math.PI / 2 });            // the step outside
  k.add(plane(1.3, 1.5), sunM(0.25, 0.45), doorX, 0.75, HZ1 + 0.22);                                    // daylight in the doorway
  // (LIGHTING-SPEC ?light=new: the room no longer takes the island's full sun as if it had no roof; its daylight comes in
  //  at the windows: a soft square of it on the floor before each one, the north row's and the west row's)
  if (LS.on) lightPools(B.group, [[0.6, HZ0], [2.8, HZ0], [-10.8, HZ0]].map(([x, z]) => ({ x: x + 0.35, z: z + 1.05, w: 1.25, d: 1.35, rect: true, col: '#ffe6c0', k: 0.3 }))
    .concat([[HX0, 0.6], [HX0, 9.3]].map(([x, z]) => ({ x: x + 1.05, z: z + 0.3, w: 1.35, d: 1.25, rect: true, col: '#ffe6c0', k: 0.3 }))));
  R.exits.push({ ...B.world(doorX, HZ1 - 0.15), r: 0.75, to: 'outdoor' });
  R.spawn = { ...B.world(doorX, HZ1 - 1.6), a: Math.PI };
  k.at(doorX, 0, HZ1 - 0.75, 0, () => P.rug(k, 1.3, 0.8, ['#8a3a2a', '#5a2418', '#d8a040', '#e8d0a0', '#2a140c'], 4));

  // --- kitchen corner: range with tiled splashback and stovepipe
  const stX = -3.35;
  k.at(stX, 0, BZ + 0.36, 0, () => P.stove(k));
  B.col(stX, BZ + 0.36, 0.66, 0.38, 0.9, { noStand: true });
  // (FLICKER-142, the user: the wall behind Zoé flickered: the tiles' face lay in the wainscot's face, BZ + 0.03, over the
  //  wainscot's top 15 cm. Now 1.5 cm in front of it, still behind the dado rail)
  k.add(rbox(1.5, 0.75, 0.03, 0.01), MAT.tiles('#3a78b8', '#f2ecdc', '#d8d0c0', true, 8), stX, 1.27, BZ + 0.03);
  k.add(rbox(1.56, 0.05, 0.06, 0.015), rail, stX, 1.66, BZ + 0.03);
  k.add(pipe([[stX - 0.4, 0.9, BZ + 0.18], [stX - 0.4, 2.35, BZ + 0.18], [stX - 0.4, 2.55, BZ - 0.1]], 0.075, 0.2, 12), MAT.iron(), 0, 0, 0);
  k.add(torus(0.085, 0.015, 5, 14), MAT.iron(), stX - 0.4, 1.6, BZ + 0.18, 0, { rx: Math.PI / 2 });
  P.pot(k, stX + 0.28, 0.87, BZ + 0.36, { r: 0.13, h: 0.16 });
  P.kettle(k, stX - 0.25, 0.87, BZ + 0.38);
  k.at(stX + 0.2, 1.9, BZ + 0.15, 0, () => { P.wallShelf(k, { w: 0.9, d: 0.26 }); });
  P.jar(k, stX - 0.05, 1.92, BZ + 0.14, 'crock', '#3a6fb0');
  P.jar(k, stX + 0.15, 1.92, BZ + 0.14, 'jar', '#d8a13b');
  P.jar(k, stX + 0.35, 1.92, BZ + 0.14, 'jar', '#b8483b', 0.8);
  P.jar(k, stX + 0.52, 1.92, BZ + 0.14, 'bottle', '#3f8a5a');
  // hanging ladles / pans under the shelf
  for (const [i, c] of [[0, '#d58a5a'], [1, '#8a8a92'], [2, '#d58a5a']]) {
    const x = stX - 0.05 + i * 0.25;
    k.add(lathe([[0.001, 0], [0.07, 0], [0.08, 0.03], [0.075, 0.035], [0.001, 0.012]], 12), MAT.flat(c, 0.35, { metalness: 0.6 }), x, 1.45, BZ + 0.07, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.01, 0.01, 0.25, 5), MAT.flat(c, 0.35, { metalness: 0.6 }), x, 1.62, BZ + 0.07);
  }
  // firewood basket in the corner (PLACE-1: a narrow one, the logs standing in it, between the divider and the range:
  //  the wide one and its lying logs stood 19 cm into the range)
  k.at(-4.17, 0, BZ + 0.5, 0, () => {
    k.add(lathe([[0.001, 0], [0.24, 0], [0.28, 0.32], [0.3, 0.34], [0.27, 0.34], [0.25, 0.04], [0.001, 0.04]], 14), MAT.wood('pale'), 0, 0, 0, 0, { sx: 0.6, sz: 0.6 });
    for (let i = 0; i < 6; i++) k.add(cyl(0.04, 0.045, 0.6, 7), MAT.wood(i % 2 ? 'honey' : 'grey'), Math.cos(i * 1.05) * 0.075, 0.33 + (i % 2) * 0.04, Math.sin(i * 1.05) * 0.075, i, { rz: Math.cos(i * 1.05) * 0.12, rx: -Math.sin(i * 1.05) * 0.12 });
  });
  B.ccol(-4.17, BZ + 0.5, 0.19, 0.6, { noStand: true });
  B.giver('firewood', -4.17, BZ + 0.5, ['life', 'magic'], 1, { r: 1.0, top: 0.6 });
  const stoveLight = B.light('#ff8a3a', 3.2, 4.5, stX, 0.6, BZ + 1.0);

  // --- dresser with plates
  const drX = -0.87;   // (HOUSE-FIX: clear of the sea window's curtain, clear of the sink)
  B.put(drX, BZ + 0.28, 0, P.dresser, { w: 1.1 });
  B.giver('dresser', drX, BZ + 0.28, ['money'], 5, { r: 1.3, top: 1.2 });

  // --- the sink: a stone basin on a cupboard, a brass tap from the wall (the opening: it coughs and runs warm),
  // Zoé's tray of seedlings and her watering can
  const skX = -2.06, skW = 1.18, skZ = BZ + 0.29, top = 0.88, bX = skX - 0.24;
  k.add(rbox(skW, 0.82, 0.52, 0.02), MAT.wood('honey'), skX, 0.41, skZ);
  for (const dx of [-0.29, 0.29]) k.add(rbox(0.5, 0.62, 0.02, 0.01), MAT.wood('dark'), skX + dx, 0.43, skZ + 0.26);
  for (const dx of [-0.08, 0.08]) k.add(sphere(0.018, 8, 6), MAT.brass(), skX + dx, 0.6, skZ + 0.28);
  const worktop = MAT.stone('sand', 1.4);
  k.add(rbox(skW + 0.04, 0.05, 0.56, 0.012), worktop, skX + 0.29, top - 0.025, skZ, 0, { sx: 0.5 });
  // the basin: four stone walls and a floor, set into the worktop
  const bw = 0.56, bd = 0.42, bh = 0.17, wt = 0.045;
  k.add(rbox(bw, 0.04, bd, 0.01), worktop, bX, top - 0.12, skZ);
  for (const s2 of [-1, 1]) {
    k.add(rbox(bw, bh, wt, 0.012), worktop, bX, top - 0.12 + bh / 2, skZ + s2 * (bd / 2 - wt / 2));
    k.add(rbox(wt, bh, bd, 0.012), worktop, bX + s2 * (bw / 2 - wt / 2), top - 0.12 + bh / 2, skZ);
  }
  k.add(rbox(0.08, 0.05, 0.56, 0.012), worktop, skX - 0.555, top - 0.025, skZ);
  for (const s2 of [-1, 1]) k.add(rbox(0.56, 0.05, 0.075, 0.012), worktop, bX, top - 0.025, skZ + s2 * 0.245);
  B.col(skX, skZ, skW / 2, 0.29, 0.9, { noStand: true });
  k.add(P.disc(0.03, 10), MAT.iron(), bX, top - 0.099, skZ, 0, { rx: -Math.PI / 2 }); // drain
  // the tap: a pipe out of the wall, a curved spout, a cross handle on a stem (animated)
  const brass = MAT.brass(), tapY = 1.3, spX = bX, spZ = skZ - 0.02;
  k.add(pipe([[spX, tapY, BZ + 0.01], [spX, tapY, BZ + 0.2], [spX, tapY - 0.1, BZ + 0.27]], 0.018, 0.04, 10), brass, 0, 0, 0);
  k.add(torus(0.03, 0.012, 6, 14), brass, spX, tapY, BZ + 0.03, 0, { rx: 0 });
  k.add(cyl(0.012, 0.012, 0.09, 8), brass, spX, tapY + 0.05, BZ + 0.15);
  const handle = k.pivot(spX, tapY + 0.1, BZ + 0.15, 0);
  for (const r of [0, Math.PI / 2]) { const bar = new THREE.Mesh(cyl(0.008, 0.008, 0.13, 6), brass); bar.rotation.set(0, r, Math.PI / 2); handle.add(bar); }
  for (let i = 0; i < 4; i++) { const knob = new THREE.Mesh(sphere(0.014, 8, 6), MAT.paint('#f2ecdc', 0.4)); knob.position.set(Math.cos(i * Math.PI / 2) * 0.065, 0, Math.sin(i * Math.PI / 2) * 0.065); handle.add(knob); }
  // water: a thin stream under the spout (scaled while it runs) and a little steam (shown when it runs warm)
  const spout = { x: spX, y: tapY - 0.13, z: BZ + 0.27 };
  const streamMat = new THREE.MeshStandardMaterial({ color: '#cfe8ff', roughness: 0.05, metalness: 0.1, transparent: true, opacity: 0.75, emissive: '#5a8ab0', emissiveIntensity: 0.2 });
  const streamH = spout.y - (top - 0.1);
  const stream = new THREE.Mesh(cyl(0.012, 0.016, streamH, 8, true), streamMat);
  stream.geometry = stream.geometry.clone().translate(0, -streamH / 2, 0);
  stream.position.set(spout.x, spout.y, spout.z);
  stream.visible = false; stream.castShadow = false;
  B.group.add(stream);
  // the watering can stands in the basin under the spout
  k.at(bX + 0.06, top - 0.1, skZ + 0.05, -0.5, () => {
    const can = MAT.paint('#3f8a6a', 0.45);
    k.add(lathe([[0.001, 0], [0.08, 0], [0.085, 0.02], [0.085, 0.15], [0.07, 0.17], [0.001, 0.17]], 14), can, 0, 0, 0);
    k.add(pipe([[0.07, 0.04, 0], [0.16, 0.13, 0], [0.2, 0.19, 0]], 0.012, 0.03, 6), can, 0, 0, 0);
    k.add(torus(0.07, 0.01, 5, 12, Math.PI), can, -0.01, 0.17, 0, 0, { rx: 0 });
  });
  // seedlings in a wooden tray: eight small pots, two still empty, a trowel
  k.at(skX + 0.3, top, skZ + 0.02, 0.05, () => {
    k.add(rbox(0.44, 0.05, 0.3, 0.01), MAT.wood('pale'), 0, 0.025, 0);
    for (let i = 0; i < 8; i++) {
      const x = -0.15 + (i % 4) * 0.1, z = -0.07 + Math.floor(i / 4) * 0.14;
      k.add(lathe([[0.001, 0], [0.03, 0], [0.04, 0.06], [0.001, 0.06]], 8), MAT.flat('#b8623a', 0.8), x, 0.05, z);
      k.add(P.disc(0.034, 8), MAT.flat('#4a3220', 1), x, 0.105, z, 0, { rx: -Math.PI / 2 });
      if (i < 6) for (let j = 0; j < 2; j++) k.add(sphere(0.016, 6, 4), MAT.flat('#6aa83a', 0.7), x + (j - 0.5) * 0.02, 0.125 + j * 0.01, z, 0, { sy: 0.5 });
    }
    k.add(rbox(0.12, 0.012, 0.035, 0.004), MAT.steel(), 0.3, 0.007, 0.08, 0.6);
    k.add(cyl(0.012, 0.012, 0.08, 6), MAT.wood('dark'), 0.25, 0.012, 0.13, 0.6, { rz: Math.PI / 2 });
  });
  // PLACES-164 §3 (the owner's brief): Arthur's little sail boat left in the dry basin, beside the can. The knocking pipe
  // rocks it (hometap.js: toyBoat.rock); four days after the end, the tap run clean fills the basin and it floats, heeled
  // by a nut on one side until the nut slides to the middle (epilogue.js: setFill, setLevel). Nothing collides with it
  let toyBoat = null;
  if (PLACES164) {
    const bt = new THREE.Group(), floorY = top - 0.1, bx0 = bX - 0.13, bz0 = skZ - 0.06;
    bt.position.set(bx0, floorY, bz0); bt.rotation.y = 0.35; B.group.add(bt);
    const hullM = MAT.paint('#c8452f', 0.5), deckM = MAT.wood('pale'), sailM = MAT.flat('#f4efe0', 0.8);
    const hull = new THREE.Mesh(lathe([[0.001, 0], [0.03, 0.004], [0.042, 0.022], [0.045, 0.036], [0.001, 0.036]], 10), hullM);
    hull.scale.set(1, 1, 2.3); bt.add(hull);
    const deck = new THREE.Mesh(rbox(0.07, 0.006, 0.17, 0.003), deckM); deck.position.y = 0.036; bt.add(deck);
    const mast = new THREE.Mesh(cyl(0.004, 0.004, 0.17, 5), MAT.wood('dark')); mast.position.set(0, 0.12, 0.01); bt.add(mast);
    const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.Float32BufferAttribute([0, 0.05, 0.015, 0, 0.2, 0.015, 0, 0.05, -0.08], 3)); sg.computeVertexNormals();
    const sail = new THREE.Mesh(sg, sailM); sail.material.side = THREE.DoubleSide; bt.add(sail);
    const nut = new THREE.Mesh(cyl(0.012, 0.012, 0.01, 6), MAT.iron()); nut.position.set(0.024, 0.044, -0.03); bt.add(nut);
    const waterM = new THREE.MeshStandardMaterial({ color: '#a8d4f0', roughness: 0.08, metalness: 0.05, transparent: true, opacity: 0.55 });
    const water = new THREE.Mesh(plane(bw - 2 * wt - 0.004, bd - 2 * wt - 0.004), waterM); water.rotation.x = -Math.PI / 2; water.position.set(bX, floorY + 0.002, skZ); water.visible = false; B.group.add(water);
    toyBoat = { g: bt, nut, water, fill: 0, fillTo: 0, level: 0, levelTo: 0, rockA: 0,
      rock(a) { this.rockA = Math.max(this.rockA, a); },
      setFill(b) { this.fillTo = b ? 1 : 0; }, setLevel(b) { this.levelTo = b ? 1 : 0; },
      reset() { this.fill = this.fillTo = this.level = this.levelTo = 0; this.rockA = 0; } };
    R.updaters.push((dt, t) => {
      const T = toyBoat; T.fill += Math.sign(T.fillTo - T.fill) * Math.min(Math.abs(T.fillTo - T.fill), dt * 0.4); T.level += Math.sign(T.levelTo - T.level) * Math.min(Math.abs(T.levelTo - T.level), dt * 1.5);
      const depth = T.fill * 0.11, afloat = Math.max(0, depth - 0.02);
      T.water.visible = T.fill > 0.01; T.water.position.y = floorY + 0.002 + depth;
      T.nut.position.x = 0.024 * (1 - T.level);
      const heel = afloat > 0 ? 0.22 * (1 - T.level) : 0;   // (the nut's side down once it floats)
      T.rockA = Math.max(0, T.rockA - dt * 0.9);
      T.g.position.y = floorY + afloat + (afloat > 0 ? Math.sin(t * 2.1) * 0.003 : 0);
      T.g.rotation.z = -heel + Math.sin(t * 31) * 0.1 * T.rockA + (afloat > 0 ? Math.sin(t * 1.7) * 0.02 : 0);
    });
  }
  R.kitchen = { toyBoat, handle, stream, spout: { ...B.world(spout.x, spout.z), y: spout.y }, basin: { ...B.world(bX, skZ), y: top - 0.1 }, tray: { ...B.world(skX + 0.3, skZ), y: top + 0.1 }, tapY,
    // (NO-AIR: the two pots she is filling, the tray's near row's east end: where her palms press the soil; y: the soil)
    pots: [0.05, 0.15].map((px) => ({ ...B.world(skX + 0.3 + Math.cos(0.05) * px + Math.sin(0.05) * 0.07, skZ + 0.02 - Math.sin(0.05) * px + Math.cos(0.05) * 0.07), y: top + 0.105 })) };
  // --- the cupboard (the magic ball is in here, like LBA2's opening)
  const cupZ = -1.6;
  B.put(LX + 0.34, cupZ, Math.PI / 2, P.wardrobe, { w: 1.4, d: 0.62, h: 2.15 });
  R.searches.push({ id: 'cupboard', ...B.world(LX + 1.3, cupZ), r: 1.4 });
  R.cupboard = { ...B.world(LX + 0.34, cupZ), h: 2.15 };   // (TUTOR-TARGETS: the wardrobe itself, where the step's marker stands)

  // the Dino-Fly painting over the sink, between the stove's shelf and the dresser (it hung behind the shelf's jars)
  k.at(-2.05, 1.97, BZ + 0.02, 0, () => P.frame(k, 0.78, 0.58, P.painting('dinofly')));
  // (HOUSE-LBA2: the parents' bed, its nightstand and the floor lamp at its foot stood here, by the kitchen; they are
  //  in the bedroom now, through the doorway at z 1.0 — buildHouseWings)
  // by the bedroom's doorway: a low chest with a plant
  B.put(LX + 0.32, 2.65, Math.PI / 2, P.chest, { w: 0.8, d: 0.46, h: 0.44, pal: 'honey' });
  B.giver('chest', LX + 0.32, 2.65, ['money', 'life', 'magic'], 3, { r: 1.1, top: 0.6 });
  k.at(LX + 0.32, 0.6, 2.5, 0, () => P.pottedPlant(k, { s: 0.6 }));

  // --- table, chairs, rug, lamp
  const tX = -0.45, tZ = 0.55;
  k.at(tX, 0, tZ, 0, () => P.rug(k, 3.3, 2.4, ['#a8382a', '#2a4a7a', '#e0b050', '#f0e0b8', '#3a1a12'], 1));
  B.put(tX, tZ, 0, P.table, { w: 1.5, d: 0.9 }, { noStand: true, seeThrough: true });
  B.put(tX - 1.05, tZ, Math.PI / 2, P.chair, { cushion: '#c8452f' }, { noStand: true, seeThrough: true });
  B.put(tX + 1.05, tZ + 0.05, -Math.PI / 2 + 0.15, P.chair, { cushion: '#c8452f' }, { noStand: true, seeThrough: true });
  B.put(tX + 0.2, tZ + 0.82, Math.PI - 0.1, P.chair, { cushion: '#3b6fc4' }, { noStand: true, seeThrough: true });
  // table dressing: bread, bowl, jug, mugs — pushed to the front half: Twinsen is mending the reading lamp
  k.add(lathe([[0.001, 0], [0.14, 0], [0.16, 0.06], [0.17, 0.08], [0.001, 0.06]], 16), MAT.flat('#f2ead6', 0.3), tX - 0.5, 0.78, tZ + 0.2);
  for (let i = 0; i < 4; i++) k.add(sphere(0.045, 8, 6), MAT.flat(['#e03a3a', '#e8c040', '#e03a3a', '#7ab040'][i], 0.4), tX - 0.5 + Math.cos(i * 1.6) * 0.06, 0.86, tZ + 0.2 + Math.sin(i * 1.6) * 0.06);
  P.jar(k, tX + 0.15, 0.78, tZ + 0.28, 'vase', '#3a6fb0', 0.9);
  // the lamp under repair: its base, the shade set aside, a cloth with screws, a spare bulb
  const lmX = tX - 0.05, lmZ = tZ - 0.16;
  // (HANDS-2, the user's pick 24.11: the lamp is its own group, not folded into the room's batches, so a shot can hide it:
  //  the opening's close-up of Twinsen over his notebook had its green shade in the frame's corner for 2.8 s. +2 draws, here)
  const lampBody = new THREE.Group(); lampBody.name = 'lampBody'; lampBody.userData.keep = true;
  { const lk = new Kit(lampBody); lk.at(lmX, 0.78, lmZ, 0.4, () => P.deskLamp(lk, { shade: '#2f8a4a' }));
    // (NO-AIR, the user 10.11: Twinsen "mended the lamp" with a screwdriver held in the air above it. What he mends: the
    //  stem's loose collar, held by one screw on the side he stands at; the opening's screwdriver turns it in: opening.js)
    lk.add(cyl(0.022, 0.024, 0.05, 10), MAT.brass(), lmX, 0.78 + 0.2, lmZ); lk.flush(); }
  B.group.add(lampBody);
  const lampScrew = new THREE.Group(); lampScrew.name = 'lampScrew';
  { const sn = new THREE.Vector3(-0.75, 0, -0.66).normalize(), sat = new THREE.Vector3(lmX + sn.x * 0.022, 0.78 + 0.2, lmZ + sn.z * 0.022);
    const hd = new THREE.Mesh(cyl(0.0085, 0.0085, 0.012, 6), MAT.steel()); hd.rotation.x = Math.PI / 2; hd.position.z = 0.006; lampScrew.add(hd);
    const sl = new THREE.Mesh(rbox(0.017, 0.003, 0.003, 0.001), MAT.iron()); sl.position.z = 0.012; lampScrew.add(sl);
    mergeStatic(lampScrew, { recolor: true, retex: true });
    lampScrew.traverse((o) => { if (o.isMesh) { o.castShadow = false; o.receiveShadow = true; } });
    lampScrew.position.copy(sat); lampScrew.rotation.y = Math.atan2(sn.x, sn.z); lampScrew.userData.keep = true;
    B.group.add(lampScrew);
    // (screw: its seat on the collar, room frame, and the way it points — out toward the mender; head: how far its
    //  head stands out when it is home; out: how far it is backed out before the mending; shade: the top of the lamp's
    //  shade on his side, where his other hand steadies it)
    lampScrew.userData.at = sat; lampScrew.userData.n = sn;
  }
  k.add(rbox(0.3, 0.004, 0.22, 0.002), MAT.cloth('#e8dcc0', '#c8b890'), tX + 0.32, 0.782, tZ - 0.18, 0.2);
  for (let i = 0; i < 4; i++) k.add(cyl(0.006, 0.006, 0.025, 5), MAT.steel(), tX + 0.26 + i * 0.035, 0.79, tZ - 0.2 + (i % 2) * 0.03, 0, { rz: Math.PI / 2 });
  k.add(sphere(0.035, 10, 8), MAT.glass('#fff6d8', 0.6), tX + 0.42, 0.815, tZ - 0.1);
  // the screwdriver he works with (picked up / put down in the opening)
  const screwdriver = new THREE.Group();
  { const sk = new Kit(screwdriver); P.screwdriver(sk, 0, 0, 0, 0, '#c8452f'); sk.flush(); }
  const sdRest = { x: tX + 0.18, y: 0.775, z: tZ - 0.3, ry: 0.3 };
  screwdriver.position.set(sdRest.x, sdRest.y, sdRest.z); screwdriver.rotation.y = sdRest.ry;
  B.group.add(screwdriver);
  R.table = { screwdriver, sdRest, ...B.world(tX, tZ), top: 0.78,
    lamp: { body: lampBody, screw: lampScrew, at: lampScrew.userData.at, n: lampScrew.userData.n, head: 0.0135, out: 0.006, shade: new THREE.Vector3(lmX + Math.sin(0.4) * -0.08, 0.78 + 0.415, lmZ + Math.cos(0.4) * -0.08), shadeDir: new THREE.Vector3(Math.sin(0.4), 0, Math.cos(0.4)) } };
  k.add(soft({ key: 'bread', prims: [{ type: 'ell', c: [0, 0.05, 0], r: [0.16, 0.07, 0.09], group: 'b', mat: 'b', wobble: (x, y, z) => (y > 0.08 ? Math.abs(Math.sin(x * 40)) * -0.008 : 0) }], groups: { b: 0.02 }, colors: { b: '#c88a40' }, paint: (p, m, c) => { if (p.y < 0.03) c.multiplyScalar(0.8); }, bounds: { min: [-0.2, -0.02, -0.12], max: [0.2, 0.14, 0.12] }, cell: 0.015 }), softMat, tX + 0.45, 0.78, tZ - 0.15, 0.4);
  for (const [mx, mz] of [[0.0, 0.25], [0.55, 0.2]]) k.add(lathe([[0.001, 0], [0.04, 0], [0.045, 0.09], [0.04, 0.09], [0.035, 0.01], [0.001, 0.01]], 10), MAT.flat('#e8d8b0', 0.4), tX + mx, 0.78, tZ + mz);
  // (BRIX512: the lamp over the table its own group, as the desk lamp's, so the meal's scene can hide it: its shade hung
  //  across Brix's face for the whole scene, a tester 5.12. +1 draw, here)
  let hangLamp = null;
  if (BRIX512_IN) { hangLamp = new THREE.Group(); hangLamp.name = 'hangLamp'; hangLamp.userData.keep = true; const hk = new Kit(hangLamp); hk.at(tX, 0, tZ, 0, () => P.hangingLamp(hk, 2.15, H + 0.2, { shade: '#3f7a5a' })); hk.flush(); B.group.add(hangLamp); R.table.hang = hangLamp; }
  else k.at(tX, 0, tZ, 0, () => P.hangingLamp(k, 2.15, H + 0.2, { shade: '#3f7a5a' }));
  B.light('#ffd6a0', 9, 11, tX, 2.0, tZ);

  // --- the family portrait in the corner, the island picture between the windows (the coat stand that stood in
  //     front of the portrait is by the front door now: buildHouseWings)
  k.at(4.02, 1.75, BZ + 0.0, 0, () => P.frame(k, 0.7, 0.85, P.painting('portrait'), { mat: MAT.wood('dark') }));
  k.at(1.7, 2.0, BZ + 0.0, 0, () => P.frame(k, 0.42, 0.36, P.painting('island')));

  // --- Arthur's toy corner: rug, toy chest, blocks, boat, plush Dino-Fly, and the radio
  k.at(2.55, 0, 2.25, 0.08, () => P.rug(k, 2.4, 1.7, ['#3b78d8', '#e9c46a', '#e0503a', '#f8f0d8', '#1a3a6a'], 7));
  B.put(3.85, 2.85, -Math.PI / 2, P.chest, { w: 0.85, d: 0.5, h: 0.46, pal: 'red', band: MAT.paint('#e9c46a', 0.5) });
  B.giver('toychest', 3.85, 2.85, ['money'], 3, { r: 1.1, top: 0.6 });
  k.at(1.95, 0.0, 2.75, 0.3, () => P.toyBlocks(k));
  k.at(3.05, 0.0, 1.75, 0.6, () => P.toyBoat(k));
  // Arthur's model boat in progress: a carved hull, the mast and sail not fitted yet, a pot of paint, shavings
  // (NO-AIR, the user 10.11: Arthur's hands "worked" half a metre above a hull lying on the floor: kneeling, a boy's
  //  hands are at 0.5 m. The boat now stands on a low crate, his building stand, its deck where his hands are)
  const abX = 1.8, abZ = 1.82, abH = 0.42;
  B.put(abX, abZ, 0.75, (kk) => P.crate(kk, 0.46, { pal: 'honey', h: abH }), {}, { noStand: true, seeThrough: true });
  B.col(abX + 0.02 * Math.cos(0.75), abZ - 0.02 * Math.sin(0.75), 0.21, 0.055, abH + 0.0895, { rot: 0.75, noStand: true, seeThrough: true });   // (the hull's deck: what his hands work on, workhands.js)
  k.at(abX, abH, abZ, 0.75, () => {
    const hull = MAT.paint('#3b78d8', 0.55), wood = MAT.wood('pale');
    k.add(slab('mhull', (s2) => { s2.moveTo(-0.2, 0.07); s2.quadraticCurveTo(-0.19, 0, -0.08, 0); s2.lineTo(0.12, 0); s2.quadraticCurveTo(0.21, 0.02, 0.24, 0.08); s2.lineTo(-0.2, 0.08); }, 0.11, 0.01), hull, 0, 0, 0);
    k.add(rbox(0.33, 0.015, 0.09, 0.005), wood, 0, 0.082, 0);
    k.add(cyl(0.013, 0.015, 0.012, 8), wood, 0, 0.095, 0.02);   // (the mast's step)
    k.add(lathe([[0.001, 0], [0.035, 0], [0.035, 0.05], [0.001, 0.05]], 10), MAT.paint('#f2ecdc', 0.5), 0.13, 0, 0.17);
    k.add(P.disc(0.03, 10), MAT.paint('#e0503a', 0.3), 0.13, 0.052, 0.17, 0, { rx: -Math.PI / 2 });
    for (let i = 0; i < 6; i++) k.add(rbox(0.03, 0.004, 0.012, 0.002), wood, -0.12 + i * 0.05, 0.002, -0.17 + (i % 3) * 0.03, i);
  });
  // the mast with its paper sail (in Arthur's hand during the opening, then fitted)
  const mast = new THREE.Group();
  { const m1 = new THREE.Mesh(cyl(0.006, 0.007, 0.3, 6), MAT.wood('pale')); m1.position.y = 0.15; mast.add(m1);
    const sail = new THREE.Mesh(new THREE.BufferGeometry().setFromPoints([new THREE.Vector3(0.005, 0.27, 0), new THREE.Vector3(0.005, 0.06, 0), new THREE.Vector3(0.15, 0.08, 0)]), MAT.flat('#f8f2e2', 0.8, { side: THREE.DoubleSide }));
    sail.geometry.computeVertexNormals(); mast.add(sail); }
  const mastRest = { ...{ x: abX + Math.sin(0.75) * 0.02, z: abZ + Math.cos(0.75) * 0.02 }, y: abH + 0.08, ry: 0.75 };
  mast.position.set(mastRest.x, mastRest.y, mastRest.z); mast.rotation.y = mastRest.ry;
  B.group.add(mast);
  R.boat = { mast, mastRest, ...B.world(abX, abZ), ry: 0.75, deck: abH + 0.0895 };   // (deck: the deck plank's top)
  k.at(3.27, 0.0, 2.95, -1.3, () => P.plushDino(k));   // (HOUSE-FIX: sitting against the toy chest; it floated in front of it; PLACE-1: not 11 cm into it)
  P.spinningTop(k, 2.6, 2.95);
  k.add(sphere(0.1, 12, 8), MAT.paint('#e03a3a', 0.4), 1.42, 0.1, 1.5);   // (clear of the boat's stand)
  B.put(3.9, 1.35, 0, P.sideTable, {});
  k.at(3.9, 0.62, 1.35, -0.7, () => P.radio(k, { s: 0.8 }));
  // daylight through door and windows
  B.light('#e8f4ff', 3, 5, doorX, 1.6, BZ + 1.0);
  B.light('#e8f4ff', 2.5, 4.5, LX + 1.0, 1.8, 0.1);

  buildHouseWings(B, R, { HX0, HX1, HZ0, HZ1, LX, BZ, doorX });
  dressHomeLife(B, R);   // (twelve years of family life: src/game/homelife.js)

  R.updaters.push((dt, t) => { stoveLight.intensity = stoveLight.userData.base * (0.85 + Math.sin(t * 11) * 0.1 + Math.sin(t * 7) * 0.05); });
  R.npcSpots = { zoe: { ...B.world(-2.32, -2.62), a: 0.6 }, arthur: { ...B.world(2.15, 2.15), a: -2.4 }, twinsen: { ...B.world(-0.45, -0.25), a: 0 } };
  return B.finish();
}

// The rest of the house after the original's plan: the parents' bedroom (north-west; with the reading room's bookcases
// and armchair and Zoé's work corner now), Arthur's room (south-west: the nursery in LBA2, with its blue wallpaper of
// gold stars), the hall with armchairs, the family portrait and the stairs down to the cellar. The original's six
// givers: Arthur's toy chest (15 kashes), the bookcase (magic) and armchair, the hall's armchair, the family room's
// dresser, the bed.
function buildHouseWings(B, R, { HX0, HX1, HZ0, HZ1, LX, BZ, doorX }) {
  const k = B.k, H = 3.0;
  const paper = MAT.paper('#2e6f88', '#e8c86a', 'star');
  // (HOUSE-WINDOWS: the paper stopped at the windows' edges — it hung across the glass and hid the view; the pieces
  //  keep the wall's one-sheet mapping, so the pattern is the same as before)
  const paperRun = (len, holes) => {
    const y0 = 1.12, hh = H - 1.12;
    const piece = (a, b, ya, yb) => {
      if (b - a < 0.01 || yb - ya < 0.01) return;
      const g = new THREE.PlaneGeometry(b - a, yb - ya); g.userData.keepUV = true;
      const uv = g.attributes.uv; for (let i = 0; i < uv.count; i++) uv.setXY(i, (a + uv.getX(i) * (b - a)) / len, (ya - y0 + uv.getY(i) * (yb - ya)) / hh);
      k.add(g, paper, (a + b) / 2 - len / 2, (ya + yb) / 2, 0);
    };
    let x = 0;
    for (const w of holes.slice().sort((p, q) => p.at - q.at)) {
      const a = Math.max(0, w.at - w.w / 2 + 0.01), b = Math.min(len, w.at + w.w / 2 - 0.01), ya = Math.max(y0, w.y0 + 0.01), yb = Math.min(H, w.y0 + w.h - 0.01);
      piece(x, a, y0, H); piece(a, b, yb, H); piece(a, b, y0, ya); x = b;
    }
    piece(x, len, y0, H);
  };
  // Arthur's room (the original's nursery, on the left of the view): x HX0..LX, z -BZ..HZ1. The star paper on its
  // far (west) wall, from the divider to the front corner (the window at z 9.3); the bedroom's walls are plaster
  const az0 = -BZ, aTop = HZ1 - 0.025, aLen = aTop - az0;
  k.at(HX0 + 0.012, 0, (az0 + aTop) / 2, Math.PI / 2, () => paperRun(aLen, [{ at: aTop - 9.3, w: 1.0, y0: 1.1, h: 1.15 }]));
  // his bed's headboard to the west wall by the divider, the nightstand at its foot side, his workbench next
  // (homelife.js), the toy chest under the window; the desk against the divider west of the doorway
  const abZ = 4.75;
  B.put(HX0 + 1.0, abZ, Math.PI / 2, P.bed, { w: 1.05, l: 1.95, quilt: ['#3b78d8', '#e9c46a', '#e0503a', '#f2ead6', '#3a8a5a'], key: 'arthur' });
  B.put(HX0 + 0.3, abZ + 1.2, Math.PI / 2, P.nightstand, {});
  P.candle(k, HX0 + 0.3, 0.62, abZ + 1.15);
  k.at(HX0 + 0.15, 1.75, abZ, Math.PI / 2, () => P.wallShelf(k, { w: 1.4, d: 0.24 }));
  for (const [dz, c] of [[0.45, '#e0503a'], [0, '#3b78d8'], [-0.5, '#e9c46a']]) k.at(HX0 + 0.17, 1.77, abZ + dz, Math.PI / 2 + 0.2, () => P.spinningTop(k, 0, 0, c));
  const adX = -10.55, adZ = -BZ + 0.45;
  B.put(adX, adZ, 0, P.desk, { w: 1.4, d: 0.65, pal: 'honey', leather: '#3b6fc4' });
  B.put(adX, adZ + 0.78, Math.PI, P.chair, { cushion: '#3b78d8' }, { noStand: true, seeThrough: true });
  k.at(adX - 0.5, 0.78, adZ - 0.07, 0.3, () => P.deskLamp(k, { shade: '#e0503a' }));
  k.at(adX + 0.5, 0.78, adZ - 0.02, -0.4, () => P.toyBoat(k));
  R.artDesk163 = { ...B.world(adX, adZ), y: 0.78 };   // (TEMPLE-163 phase 2: the middle of his desk, where his rail model stands once made)
  B.put(HX0 + 0.42, 9.3, Math.PI / 2, P.chest, { w: 0.85, d: 0.5, h: 0.46, pal: 'red', band: MAT.paint('#e9c46a', 0.5) });
  B.giver('arthurchest', HX0 + 0.42, 9.3, ['money'], 15, { r: 1.2, top: 0.6 });
  k.at(-8.8, 0, 7.3, 0.1, () => P.rug(k, 2.6, 1.9, ['#3b78d8', '#e9c46a', '#e0503a', '#f8f0d8', '#1a3a6a'], 9));
  k.at(-8.4, 0, 7.6, 0.4, () => P.toyBlocks(k));
  k.at(-9.4, 0, HZ1 - 0.6, 0, () => P.pottedPlant(k, { s: 0.9 }));   // (HOME-BATH: it stood where the bathroom is)
  B.giver('arthurbed', HX0 + 1.0, abZ, ['life'], 1, { r: 1.4, top: 0.6 });
  B.light('#ffe0b0', 6, 9, -9.0, 2.3, 7.5);
  // the parents' bedroom (the original's, north-west): x HX0..LX, z HZ0..-BZ. The double bed's headboard against the
  // north wall east of the window (the original's bed, its x 9–11), the nightstand on its east side, the floor lamp
  // on its west; the reading corner moved in from the old reading room against the west wall round the sea window
  // (two bookcases flank it, the reading chair under it facing the room, its lamp and a side table beside it);
  // Zoé's work corner in the north-west corner (homelife.js)
  const pbX = -8.4, pbZ = HZ0 + 1.155;
  B.put(pbX, pbZ, 0, P.bed, { w: 1.45, l: 2.15 });
  B.put(pbX + 1.0, HZ0 + 0.3, 0, P.nightstand, {});
  B.giver('nightstand', pbX + 1.0, HZ0 + 0.3, ['life', 'magic'], 1, { r: 1.0, top: 0.7 });
  P.candle(k, pbX + 1.05, 0.62, HZ0 + 0.25);
  P.bookStack(k, pbX + 0.88, 0.62, HZ0 + 0.35, 2, 5);
  B.put(pbX - 1.2, HZ0 + 0.35, 0, P.floorLamp, {});
  B.light('#ffcf90', 2.5, 4, pbX - 1.2, 1.4, HZ0 + 0.35);
  for (const [z, sd] of [[-0.85, 2], [2.05, 5]]) B.put(HX0 + 0.22, z, Math.PI / 2, P.bookcase, { w: 1.1, h: 2.1, pal: 'dark', seed: sd });
  B.giver('bookcase', HX0 + 0.22, 2.05, ['magic'], 10, { r: 1.3, top: 1.8 });
  B.put(HX0 + 0.85, 0.6, Math.PI / 2, P.armchair, {});
  B.put(HX0 + 0.75, -0.35, 0, P.floorLamp, {});
  B.light('#ffcf90', 3, 5, HX0 + 0.75, 1.5, -0.35);
  B.put(HX0 + 0.9, 1.5, 0, P.sideTable, {});
  P.bookStack(k, HX0 + 0.9, 0.62, 1.5, 1, 4);
  B.giver('readchair', HX0 + 0.85, 0.6, ['money', 'life', 'magic'], 5, { r: 1.2, top: 0.7 });
  k.at(-11.2, 0, 0.6, 0, () => P.rug(k, 2.4, 2.0, ['#a8382a', '#2a4a7a', '#e0b050', '#f0e0b8', '#3a1a12'], 3));
  B.light('#ffe0b0', 4, 7, -9.0, 2.3, 0.0);
  // ---- HOME-BATH (CLOUD_ORDERS 42; the user: "why don't they have a toilet and a shower"; of the versions before: "at least
  //      against the walls", "in the corner here makes sense", "too small", "there is no door, and it looks odd: low walls
  //      like a booth, the shower with its curtain, both a tub and a shower"): the house's bathroom in the south-east
  //      corner of Arthur's room, 4.3 × 2.9 m, against the house's south wall and the hall's divider (a plant stood
  //      there; his rug and blocks 0.8 m north for it; the hall's own south-east corner holds the story's R.life spots).
  //      Its walls low like the house's dividers (the user, of a 2.6 m version: "half height is better, like the rest of
  //      the game"). Its door, from Arthur's room, a leaf as high as the walls, opens by itself as he comes to it and
  //      closes behind him (no collider: it is open before he reaches it). Inside: tiles, a glass shower in the south-west corner, the
  //      washbasin and its mirror on the west wall, the toilet on the north wall, a towel cupboard and a laundry basket on
  //      the south wall, towels on a rail, a mat. Taps art only (the opening's water is off): R.bath gives their places.
  {
    const X0 = -8.8, X1 = LX, Z0 = 8.6, ZS = HZ1 - 0.2, DL = -5.525, DR = -4.675;
    const woodD = MAT.wood('dark'), paperM = MAT.paper('#4f6b6b', '#9cc4bc', 'diamond');
    const div = (x0, z0, x1, z1, doors = []) => B.partition(x0, z0, x1, z1, { h: 1.15, body: paperM, cap: woodD, rail: woodD, low: MAT.wainscot('honey'), dado: 0.9, doors });
    div(X0, Z0, X1, Z0, [{ at: DL + 0.425 - X0, w: DR - DL }]);   // the north wall, its doorway at x −5.5 to −4.7
    div(X0, Z0, X0, HZ1);                                          // the west wall
    const tileM = MAT.tiles('#e9e2d2', '#d8cdb6', '#8a7a62', true, 6), white = MAT.flat('#f4f2ec', 0.3), brass = MAT.brass();
    const ix0 = X0 + 0.11, ix1 = X1 - 0.11, iz0 = Z0 + 0.11;
    k.add(plane(ix1 - ix0, ZS - iz0), tileM, (ix0 + ix1) / 2, 0.012, (iz0 + ZS) / 2, 0, { rx: -Math.PI / 2 });
    // (FLICKER-142: 1 cm off the walls, not 2 mm: they flickered with the wallpaper; still behind the wainscot, 2 cm out)
    k.add(plane(ZS - iz0, 1.15), tileM, ix0 + 0.01, 0.575, (iz0 + ZS) / 2, Math.PI / 2);                     // tiles to the low walls' height
    k.add(plane(DL - ix0, 1.15), tileM, (ix0 + DL) / 2, 0.575, iz0 + 0.01, 0);
    // the door: a wooden leaf as high as the walls, on a hinge at the doorway's east side, swinging in
    const pivot = new THREE.Group(); pivot.position.set(DR, 0, Z0); B.group.add(pivot);
    const leafLo = new THREE.Mesh(rbox(DR - DL - 0.04, 1.15, 0.05, 0.01), MAT.planks('honey')); leafLo.position.set(-(DR - DL) / 2, 0.575, 0); pivot.add(leafLo);
    leafLo.castShadow = false; leafLo.receiveShadow = true;   // (it moves: no shadow cache rebuilds)
    // the glass shower in the south-west corner: a tray, two glass sides in a brass frame, the riser up the corner to its head
    { const SW = 1.0, SX = ix0 + SW / 2, SZ = ZS - SW / 2, glass = MAT.glass('#cfeaf2', 0.28), cu = MAT.copper();
      k.add(rbox(SW, 0.08, SW, 0.03), white, SX, 0.04, SZ);
      k.add(P.disc(0.04, 10), MAT.iron(), SX, 0.082, SZ, 0, { rx: -Math.PI / 2 });
      k.add(plane(SW - 0.35, 1.9), glass, ix0 + (SW - 0.35) / 2, 1.03, ZS - SW);                               // its north side, the way in at its east end
      k.add(plane(SW, 1.9), glass, ix0 + SW, 1.03, ZS - SW / 2, Math.PI / 2);                                   // its east side
      for (const [x, z, l, ry2] of [[ix0 + (SW - 0.35) / 2, ZS - SW, SW - 0.35, 0], [ix0 + SW, ZS - SW / 2, SW, Math.PI / 2]]) k.add(rbox(l, 0.03, 0.03, 0), brass, x, 1.98, z, ry2);
      for (const [x, z] of [[ix0 + SW, ZS - SW], [ix0 + SW - 0.35, ZS - SW]]) k.add(cyl(0.015, 0.015, 1.98, 6), brass, x, 0.99, z);
      k.add(cyl(0.02, 0.02, 2.05, 8), cu, ix0 + 0.06, 1.03, ZS - 0.06);
      k.add(cyl(0.015, 0.015, 0.36, 8), cu, ix0 + 0.18, 2.03, ZS - 0.18, Math.PI / 4, { rz: Math.PI / 2 });
      k.add(cyl(0.09, 0.05, 0.05, 14), brass, ix0 + 0.32, 1.98, ZS - 0.32);
      k.add(torus(0.04, 0.012, 6, 12), MAT.paint('#c0302a', 0.45), ix0 + 0.06, 1.05, ZS - 0.12, 0, { rx: Math.PI / 2 });   // its tap
      B.col(ix0 + (SW - 0.35) / 2, ZS - SW, (SW - 0.35) / 2, 0.03, 2.0, { noStand: true, seeThrough: true });
      B.col(ix0 + SW, ZS - SW / 2, 0.03, SW / 2, 2.0, { noStand: true, seeThrough: true }); }
    // the washbasin on a cupboard against the west wall, facing in, its mirror on the wall over it
    k.at(ix0 + 0.25, 0, 9.5, Math.PI / 2, () => {
      k.add(rbox(0.82, 0.78, 0.44, 0.02), MAT.wood('honey'), 0, 0.39, 0);
      k.add(lathe([[0.001, 0], [0.18, 0.0], [0.24, 0.08], [0.26, 0.11], [0.001, 0.11]], 16), white, 0, 0.78, 0.02, 0, { sz: 0.8 });
      k.add(cyl(0.02, 0.02, 0.18, 8), brass, 0, 0.95, -0.15);
      k.add(cyl(0.015, 0.015, 0.12, 8), brass, 0, 1.03, -0.09, 0, { rx: Math.PI / 2 });
      k.add(rbox(0.06, 0.62, 0.05, 0.01), woodD, 0, 1.2, -0.2);                                        // the mirror's stand
      k.at(0, 1.42, -0.17, 0, () => { k.add(rbox(0.56, 0.66, 0.03, 0.02), woodD, 0, 0, 0); k.add(plane(0.48, 0.58), MAT.flat('#c8dde6', 0.08, { metalness: 0.6 }), 0, 0, 0.025); });   // (FLICKER-142: the glass 1 cm off its board, not 2 mm)
    });
    B.col(ix0 + 0.25, 9.5, 0.24, 0.42, 0.9, { noStand: true });
    // the toilet against the north wall, facing into the room: its pan, a wooden seat, the lid up, the cistern
    k.at(-6.15, 0, iz0 + 0.3, 0, () => {
      k.add(lathe([[0.001, 0], [0.13, 0], [0.12, 0.2], [0.19, 0.36], [0.2, 0.4], [0.001, 0.4]], 14), white, 0, 0, 0.05, 0, { sz: 1.3 });
      k.add(torus(0.17, 0.03, 6, 16), woodD, 0, 0.42, 0.07, 0, { rx: Math.PI / 2, sz: 1.25 });
      k.add(rbox(0.36, 0.42, 0.04, 0.02), woodD, 0, 0.62, -0.18, 0, { rx: -0.12 });
      k.add(rbox(0.42, 0.34, 0.18, 0.03), white, 0, 0.82, -0.25);
      k.add(cyl(0.012, 0.012, 0.14, 6), brass, 0.12, 1.02, -0.24);
    });
    B.ccol(-6.15, iz0 + 0.32, 0.28, 0.8, { noStand: true });
    // the towel cupboard and the laundry basket on the south wall; towels on a rail on the north wall; a mat
    const red = MAT.cloth('#e0503a', '#c83e2c'), blue = MAT.cloth('#3b78d8', '#2f62b0');
    k.at(-6.9, 0, ZS - 0.22, Math.PI, () => {
      k.add(rbox(0.9, 0.86, 0.42, 0.02), MAT.wood('honey'), 0, 0.43, 0);
      for (const s2 of [-1, 1]) k.add(sphere(0.02, 6, 5), brass, s2 * 0.08, 0.6, 0.22);
      [[red, 0.88], [blue, 0.93], [red, 0.98]].forEach(([m, y]) => k.add(rbox(0.36, 0.05, 0.28, 0.02), m, -0.18, y, 0));   // (the towels' two cloths)
    });
    B.col(-6.9, ZS - 0.22, 0.45, 0.21, 0.9, { noStand: true });
    k.add(lathe([[0.001, 0], [0.2, 0], [0.22, 0.45], [0.23, 0.48], [0.001, 0.48]], 12), MAT.wood('honey'), -5.95, 0, ZS - 0.25);   // the laundry basket
    k.add(sphere(0.12, 8, 6), blue, -5.95, 0.47, ZS - 0.25, 0, { sy: 0.5 });
    B.ccol(-5.95, ZS - 0.25, 0.23, 0.5, { noStand: true });
    k.at(-7.35, 0, iz0 + 0.05, 0, () => {
      k.add(cyl(0.015, 0.015, 0.7, 8), brass, 0, 0.98, 0.02, 0, { rz: Math.PI / 2 });
      k.add(rbox(0.3, 0.6, 0.03, 0.01), red, -0.16, 0.7, 0.04);
      k.add(rbox(0.28, 0.5, 0.03, 0.01), blue, 0.16, 0.74, 0.04);
    });
    // (P32, the user 15.11: "a problem in the shower with a rug, weirdly pixelated": the mat lay at 0.012 m, the tiles' own
    //  height, and the two fought for every pixel. On the tiles, 12 mm up, as every rug lies on its floor)
    k.at(-6.5, 0.012, 9.95, 0, () => P.rug(k, 1.2, 0.7, ['#3b78d8', '#e9c46a', '#e0503a', '#f8f0d8', '#1a3a6a'], 9));   // (Arthur's rug's own weave: no new texture)
    // the door, each frame
    const dw = B.world((DL + DR) / 2, Z0); let open = 0;
    R.updaters.push((dt) => {
      const h = globalThis.game?.hero; if (!h) return;
            const near = Math.hypot(h.pos.x - dw.x, h.pos.z - dw.z) < 1.5;
      open += ((near ? 1 : 0) - open) * Math.min(1, dt * 6);
      pivot.rotation.y = (Math.PI / 2) * open;
    });
    R.bath = { room: 'house', basin: B.world(ix0 + 0.7, 9.5), shower: B.world(ix0 + 1.2, ZS - 0.5), toilet: B.world(-6.15, iz0 + 0.8), door: dw };
  }
  // the hall: x LX..HX1, z -BZ..HZ1 — armchairs round a rug, the family portrait, the stairs down
  k.at(-0.8, 0, 6.3, 0, () => P.rug(k, 3.2, 2.4, ['#2a4a7a', '#a8382a', '#e9c46a', '#f2ead6', '#1a2a3a'], 5));
  B.put(-1.9, 5.6, Math.PI / 2 + 0.35, P.armchair, {});
  B.put(0.4, 5.6, -Math.PI / 2 - 0.35, P.armchair, {});
  B.put(-0.75, 5.1, 0, P.sideTable, {});
  P.candle(k, -0.75, 0.62, 5.1);
  B.giver('hallchair', -1.9, 5.6, ['life', 'magic'], 7, { r: 1.2, top: 0.7 });
  // (HOUSE-FIX: a low sideboard against the cut-away east wall, the family photo standing on it; a tall dresser
  //  stood there with its back to the camera, the portrait hanging in the air behind it with no wall)
  B.put(HX1 - 0.32, 6.5, -Math.PI / 2, P.dresser, { w: 1.1, rack: false });
  k.at(HX1 - 0.4, 0.92, 6.35, -Math.PI / 2, () => {
    k.at(0, 0.26, 0, 0, () => P.frame(k, 0.4, 0.48, P.painting('portrait'), { mat: MAT.wood('dark'), prof: 0.045 }));
    k.add(rbox(0.04, 0.42, 0.02, 0.008), MAT.wood('dark'), 0, 0.2, -0.1, 0, { rx: 0.35 });
  });
  P.candle(k, HX1 - 0.4, 0.92, 6.95);
  // the coat stand by the front door (it stood in the family room, in front of the portrait)
  k.at(0.05, 0, HZ1 - 0.45, 0, () => P.coatStand(k));
  B.ccol(0.05, HZ1 - 0.45, 0.25, 1.8, { noStand: true });
  k.at(3.4, 0, HZ1 - 0.5, 0, () => P.pottedPlant(k, { kind: 'spiky', s: 1.1, potColor: '#3a6fb0' }));
  // the stairs down: a stairwell cut in the floor against the west divider (shell hole), a railing, and the
  // steps going down from its north edge into the dark
  const { sx0, sx1, sz0, sz1 } = HOUSE_STAIRS;
  for (let i = 0; i < 6; i++) {
    const top = -0.13 * (i + 1), z = sz0 + 0.235 + i * 0.45;
    k.add(rbox(sx1 - sx0 - 0.04, top + 0.82, 0.47, 0.012), stepMat(MAT.wood('honey')), (sx0 + sx1) / 2, (top - 0.82) / 2, z);
    B.col((sx0 + sx1) / 2, z, (sx1 - sx0) / 2, 0.35, top, { stair: true, bottom: -3 }); // (overlapping: no gap between treads)
  }
  P.railing(k, [[sx1 + 0.06, sz0 - 0.06], [sx1 + 0.06, sz1], [sx0, sz1]], { h: 0.95, mat: MAT.wood('dark'), step: 0.7 });
  B.col(sx1 + 0.06, (sz0 + sz1) / 2, 0.06, (sz1 - sz0) / 2 + 0.06, 1.0, { seeThrough: true, noStand: true });
  B.col((sx0 + sx1) / 2, sz1 + 0.04, (sx1 - sx0) / 2 + 0.06, 0.06, 1.0, { seeThrough: true, noStand: true });
  R.exits.push({ ...B.world((sx0 + sx1) / 2, sz0 + 1.3), r: 0.7, room: 'cellar' });
  R.entries = { cellar: { ...B.world((sx0 + sx1) / 2 + 1.4, sz0 + 1.2), a: Math.PI / 2 } }; // coming up the stairs
  B.light('#ffe0b0', 5, 8, 0.5, 2.3, 7.5);
  B.light('#e8f4ff', 3, 5, doorX, 1.6, HZ1 - 1.0);
}

// The cellar under Twinsen's house (LBA2 scene 1): Twinsen's training room — a target on the wall, a straw
// dummy, bookshelves, the radio set on a sideboard, a barrel and crates, the Dino-Fly poster, a bench.
function buildCellar(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'cellar', 1700, 0);
  const R = B.room, k = B.k;
  const W = 11, D = 9, H = 2.8;
  R.view = 9.6; R.follow = 0.22;
  B.shell({
    W, D, H, t: 0.4,
    floor: MAT.tiles('#b8784a', '#a86a40', '#5a3a28', true, 6), slab: MAT.rubble('grey'), rimMat: MAT.stone('grey', 1.4),
    body: MAT.rubble('grey'), low: null, rail: MAT.wood('dark'), cap: MAT.wood('honey'),
    // (HOUSE-WINDOWS: a cellar light high in the north wall, looking out at the yard at ground level)
    back: [{ kind: 'window', at: 0.3, w: 1.1, h: 0.85, y0: 1.5, view: outsideView('yard'), mullion: MAT.paint('#e8dcc0', 0.5) }],
  });
  const BZ = -D / 2, LX = -W / 2;
  // the stairs up: along the south end of the west wall, climbing west to the wall (where the hall's stairwell is
  // above); you walk up them and leave at the top
  const sz = D / 2 - 0.95, sw = 1.25, N = 6, run = 0.4;
  for (let i = 0; i < N; i++) {
    const hgt = 0.2 * (i + 1), x = LX + 0.4 + (N - 1 - i) * run + run / 2;
    k.add(rbox(run + 0.02, hgt, sw, 0.015), stepMat(MAT.wood('honey')), x, hgt / 2, sz);
    B.col(x, sz, run / 2 + 0.06, sw / 2, hgt, { stair: true });
  }
  R.exits.push({ ...B.world(LX + 0.65, sz), r: 0.6, room: 'house', back: true });
  R.spawn = { ...B.world(LX + 0.4 + N * run + 0.9, sz), a: Math.PI / 2 };
  // the target on the north wall, the dummy before it
  // (HOME-CELLAR, CLOUD_ORDERS 42: the training room as a training room. Each in a group of its own: the ball or a punch
  //  sets it rocking (a spring that dies away), with the game's own wood knock and burst (Game.impact); the ball leaves a
  //  scorch on the target that fades. Both are things the thrown ball curves toward here (R.ballTargets, never done).
  //  No story flag: nothing is kept)
  const TGT = { x: -1.5, y: 1.55, z: BZ + 0.05 }, DUM = { x: -1.5, z: BZ + 2.4 };
  const tg = new THREE.Group(); tg.position.set(TGT.x, TGT.y + 0.5, TGT.z); B.group.add(tg);   // (hung from its top: it swings out from the wall)
  { const tk = new Kit(tg);
    // (FLICKER-142: the rings side by side in one plane, each its own band — five discs stacked 1 mm apart flickered)
    for (const [r, c] of [[0.5, '#f2ead6'], [0.4, '#2a2420'], [0.3, '#f2ead6'], [0.2, '#2a2420'], [0.1, '#e03a3a']]) tk.add(r > 0.1 ? new THREE.RingGeometry(r - 0.1, r, 28) : P.disc(r, 28), MAT.paint(c, 0.7), 0, -0.5, 0.012);
    tk.add(torus(0.51, 0.04, 6, 28), MAT.wood('dark'), 0, -0.5, 0.02);
    tk.add(cyl(0.012, 0.012, 0.12, 6), MAT.iron(), 0, 0.03, 0.02, 0, { rx: Math.PI / 2 });   // (its peg)
    tk.flush(); }
  const marks = [0, 1, 2].map(() => { const m = new THREE.Mesh(P.disc(0.07, 14), new THREE.MeshBasicMaterial({ color: '#2a1608', transparent: true, opacity: 0, depthWrite: false })); m.position.set(0, -0.5, 0.032); m.visible = false; tg.add(m); return m; });
  const dg = new THREE.Group(); dg.position.set(DUM.x, 0, DUM.z); B.group.add(dg);
  { const dk = new Kit(dg), straw = MAT.flat('#d8b860', 0.95), sack = MAT.cloth('#c8b890', '#8a7a58');
    dk.add(cyl(0.04, 0.05, 1.0, 8), MAT.wood('dark'), 0, 0.5, 0);
    dk.add(rbox(0.6, 0.14, 0.6, 0.04), MAT.wood('dark'), 0, 0.07, 0);
    dk.add(lathe([[0.001, 0], [0.22, 0.02], [0.26, 0.3], [0.24, 0.55], [0.12, 0.62], [0.001, 0.64]], 12), sack, 0, 0.75, 0);
    dk.add(sphere(0.17, 12, 10), sack, 0, 1.55, 0);
    for (const s2 of [-1, 1]) dk.add(cyl(0.06, 0.06, 0.5, 8), straw, s2 * 0.32, 1.15, 0, 0, { rz: s2 * 1.2 });
    dk.add(P.disc(0.06, 12), MAT.paint('#e03a3a', 0.6), 0, 1.58, 0.17);
    dk.flush(); }
  B.ccol(DUM.x, DUM.z, 0.32, 1.7);
  k.add(rbox(2.2, 0.03, 2.6, 0.01), MAT.cloth('#2f6f78', '#24585f'), DUM.x, 0.015, DUM.z - 0.4);   // (the training mat between the dummy and the target)
  // the rocking: a damped spring per thing (its tilt toward where the blow came from)
  const rock = { t: { ax: 0, az: 0, vx: 0, vz: 0 }, d: { ax: 0, az: 0, vx: 0, vz: 0 } };
  const knock = (S, dx, dz, k) => { const l = Math.hypot(dx, dz) || 1; S.vx += (dz / l) * k; S.vz -= (dx / l) * k; };
  let mi = 0;
  const tw = B.world(TGT.x, TGT.z), dw = B.world(DUM.x, DUM.z), game = () => globalThis.game;
  const hitTarget = (p) => {
    const h = game()?.hero; knock(rock.t, 0, -1, 2.2);
    if (p) { const m = marks[mi++ % marks.length]; m.position.x = THREE.MathUtils.clamp(p.x - tw.x, -0.4, 0.4); m.position.y = THREE.MathUtils.clamp(p.y - (TGT.y + 0.5), -0.9, -0.1); m.material.opacity = 0.75; m.visible = true; }
    void h;
  };
  const hitDummy = (from) => { knock(rock.d, dw.x - from.x, dw.z - from.z, 3.2); };
  R.ballTargets.push({ x: tw.x, y: TGT.y, z: tw.z + 0.1, r: 0.55, material: 'wood', result: 'hit', onHit(p) { hitTarget(p); } });
  R.ballTargets.push({ x: dw.x, y: 1.2, z: dw.z, r: 0.5, material: 'wood', result: 'hit', onHit() { hitDummy(game()?.hero.pos || tw); } });
  // the fist (and the sword): Game.meleeWorld asks the room (R.meleeHit)
  R.meleeHit = ({ hero, inArc, hitSet }) => {
    const g = game(); let any = false;
    if (!hitSet.has(rock.d) && inArc(dw.x, dw.z, 0.35) && hero.pos.y < 0.8) { hitSet.add(rock.d); hitDummy(hero.pos); g?.impact(dw.x, 1.2, dw.z, 'wood', 'hit'); any = true; }
    if (!hitSet.has(rock.t) && inArc(tw.x, tw.z + 0.1, 0.45) && hero.pos.y < 0.8) { hitSet.add(rock.t); hitTarget(null); g?.impact(tw.x, TGT.y, tw.z + 0.1, 'wood', 'hit'); any = true; }
    return any;
  };
  R.updaters.push((dt) => {
    for (const [S, G, stiff] of [[rock.t, tg, 60], [rock.d, dg, 40]]) {
      S.vx += (-stiff * S.ax - 3.2 * S.vx) * dt; S.vz += (-stiff * S.az - 3.2 * S.vz) * dt;
      S.ax = THREE.MathUtils.clamp(S.ax + S.vx * dt, -0.35, 0.35); S.az = THREE.MathUtils.clamp(S.az + S.vz * dt, -0.35, 0.35);
      if (Math.abs(S.ax) + Math.abs(S.az) + Math.abs(S.vx) + Math.abs(S.vz) < 1e-3) { S.ax = S.az = S.vx = S.vz = 0; }
      G.rotation.x = S.ax; G.rotation.z = G === tg ? 0 : S.az;   // (the target hangs on the wall: it only swings out)
      if (G === tg) G.rotation.x = Math.min(0, -Math.abs(S.ax));
    }
    for (const m of marks) if (m.visible) { m.material.opacity -= dt * 0.25; if (m.material.opacity <= 0) { m.material.opacity = 0; m.visible = false; } }
  });
  // bookshelves and a chair on the west wall, the radio set on a sideboard on the north wall
  for (const [z, sd] of [[-2.2, 4], [-1.0, 8]]) B.put(LX + 0.22, z, Math.PI / 2, P.bookcase, { w: 1.1, h: 1.9, pal: 'honey', seed: sd });
  B.put(LX + 0.9, 0.6, Math.PI / 2, P.chair, { cushion: '#2f6f78' }, { noStand: true, seeThrough: true });
  // (HOUSE-FIX: a sideboard without the plate rack — the radio stood inside the rack's shelves, 10 cm above the top)
  B.put(2.2, BZ + 0.36, 0, P.dresser, { w: 1.6, rack: false });
  k.at(2.2, 0.92, BZ + 0.36, 0, () => P.radio(k, { s: 1.1 }));
  B.put(4.6, BZ + 0.5, 0, P.barrel, { r: 0.34, h: 0.9, pal: 'honey' });
  B.giver('barrel', 4.6, BZ + 0.5, ['money', 'life', 'magic'], 3, { r: 1.1, top: 1.0 });
  for (const [x, z, s] of [[3.8, BZ + 0.45, 0.6], [4.0, BZ + 1.2, 0.5]]) B.put(x, z, 0.2, P.crate, s);
  B.giver('crates', 3.9, BZ + 0.8, ['life', 'magic'], 2, { r: 1.2, top: 0.7 });
  // the Dino-Fly poster on the west wall over the chair (HOUSE-FIX: it hung in the air over the cut-away east wall)
  k.at(LX + 0.02, 1.6, 1.25, Math.PI / 2, () => P.frame(k, 0.8, 1.0, P.painting('dinofly')));
  B.put(W / 2 - 0.6, 0.6, -Math.PI / 2, P.bench, { w: 1.4 });
  B.put(-1.4, 1.3, 0.5, P.armchair, {});
  B.put(0.6, 1.8, -0.3, P.armchair, {});
  B.put(-0.4, 0.6, 0, P.floorLamp, {});
  // ---- HOME-CELLAR: his own corner, twelve years on (drawn here, nothing of the original's): over the sideboard a cork
  //      board — the old map of the islands pinned up with its route, three snapshots of the old adventures in frames;
  //      two cups kept on the bookcases; his old tunic on a peg by the stairs
  const mem = (w, h, draw) => MAT.map(canvasTex(w, h, draw), 0.85);
  k.at(2.2, 1.95, BZ + 0.03, 0, () => {
    k.add(rbox(1.36, 0.84, 0.04, 0.01), MAT.wood('dark'), 0, 0, 0);
    k.add(plane(1.26, 0.74), MAT.flat('#b8885a', 0.95), 0, 0, 0.032);   // (FLICKER-142: the cork 1.2 cm off the board, the map and photos 1 cm on the cork)
    k.add(plane(0.56, 0.42), mem(224, 168, (x, W2, H2) => {   // the map: two islands in a blue sea, a red route between them
      x.fillStyle = '#e8dcb8'; x.fillRect(0, 0, W2, H2); x.fillStyle = '#8fb8c8'; x.fillRect(6, 6, W2 - 12, H2 - 12);
      x.fillStyle = '#d8c08a'; x.beginPath(); x.ellipse(64, 70, 42, 30, 0.3, 0, 7); x.fill(); x.beginPath(); x.ellipse(168, 112, 30, 22, -0.4, 0, 7); x.fill();
      x.fillStyle = '#6a9a58'; x.beginPath(); x.ellipse(58, 66, 18, 12, 0.3, 0, 7); x.fill();
      x.strokeStyle = '#c0302a'; x.lineWidth = 3; x.setLineDash([6, 5]); x.beginPath(); x.moveTo(78, 82); x.quadraticCurveTo(120, 140, 152, 108); x.stroke();
      x.setLineDash([]); x.font = 'bold 22px serif'; x.fillStyle = '#c0302a'; x.fillText('X', 160, 118);
    }), -0.3, 0.05, 0.042, 0, { rz: -0.04 });
    const shots = [['#f6d27a', '#4a7aa8', 'tower'], ['#a8d8f0', '#e8e4dc', 'sail'], ['#2a3050', '#f2e8c0', 'moon']];
    shots.forEach(([sky, fg, kind], i) => {
      k.add(plane(0.24, 0.19), mem(96, 76, (x, W2, H2) => {
        x.fillStyle = '#f4efe2'; x.fillRect(0, 0, W2, H2); x.fillStyle = sky; x.fillRect(6, 6, W2 - 12, H2 - 12); x.fillStyle = fg;
        if (kind === 'tower') { x.fillRect(40, 22, 14, 44); x.fillStyle = '#c0302a'; x.fillRect(38, 16, 18, 8); }
        else if (kind === 'sail') { x.beginPath(); x.moveTo(30, 60); x.lineTo(70, 60); x.lineTo(50, 18); x.closePath(); x.fill(); x.fillStyle = '#6a4a2a'; x.fillRect(24, 60, 50, 6); }
        else { x.beginPath(); x.arc(48, 36, 16, 0, 7); x.fill(); x.fillStyle = sky; x.beginPath(); x.arc(56, 32, 14, 0, 7); x.fill(); }
      }), 0.2 + (i % 2) * 0.26, 0.17 - Math.floor(i / 2) * 0.25, 0.042 + i * 0.002, 0, { rz: (i - 1) * 0.06 });
    });
    for (const [px, py] of [[-0.55, 0.24], [-0.05, 0.24], [0.2, 0.26], [0.46, 0.26], [0.2, 0.01]]) k.add(sphere(0.012, 6, 5), MAT.paint('#c0302a', 0.5), px, py, 0.05);
  });
  for (const [z, h] of [[-2.2, 0.26], [-1.0, 0.2]]) k.at(LX + 0.3, 1.92, z, Math.PI / 2, () => {   // the cups on the bookcases
    k.add(lathe([[0.001, 0], [0.07, 0], [0.07, 0.025], [0.022, 0.04], [0.018, h * 0.45], [0.075, h * 0.62], [0.085, h], [0.07, h], [0.001, h * 0.66]], 14), MAT.brass(), 0, 0, 0);
    for (const s2 of [-1, 1]) k.add(torus(0.035, 0.008, 5, 10), MAT.brass(), s2 * 0.085, h * 0.78, 0, 0, { rz: Math.PI / 2 });
  });
  k.at(LX + 0.03, 0, 2.72, Math.PI / 2, () => {   // his old tunic on a peg, between the poster and the stairs
    k.add(cyl(0.015, 0.015, 0.12, 6), MAT.wood('dark'), 0, 1.72, 0.06, 0, { rx: Math.PI / 2 });
    const tunic = MAT.cloth('#3a78c0', '#2a5a98');
    k.add(lathe([[0.001, 0], [0.22, 0], [0.2, 0.45], [0.17, 0.62], [0.06, 0.7], [0.001, 0.7]], 10), tunic, 0, 0.98, 0.12, 0, { sz: 0.45 });
    for (const s2 of [-1, 1]) k.add(cyl(0.05, 0.06, 0.34, 8), tunic, s2 * 0.2, 1.48, 0.12, 0, { rz: s2 * 0.35 });
  });
  // ---- HOME-CELLAR: the house's works in the north-west corner: the water comes down from the house in a copper pipe, past
  //      the meter and the main stopcock (shut: the opening's dry tap has its other end here), to a tank. Art only
  { const cu = MAT.copper(), tx = LX + 0.55, tz = BZ + 0.6;
    k.add(cyl(0.035, 0.035, H - 0.3, 8), cu, LX + 0.12, 0.3 + (H - 0.3) / 2, BZ + 1.25);                                   // down from the house
    k.add(cyl(0.035, 0.035, 1.1, 8), cu, LX + 0.12, 0.85, BZ + 0.7, 0, { rx: Math.PI / 2 });                                   // along the wall to the tank
    k.add(cyl(0.035, 0.035, 0.45, 8), cu, LX + 0.34, 0.85 + 0.0, tz, 0, { rz: Math.PI / 2 });
    k.at(LX + 0.06, 1.35, BZ + 1.25, Math.PI / 2, () => {   // the meter on the wall beside the pipe
      k.add(rbox(0.26, 0.26, 0.1, 0.02), MAT.iron(), 0.0, 0, 0.05);
      k.add(P.disc(0.095, 20), MAT.flat('#f2ead6', 0.6), 0, 0, 0.112);   // (FLICKER-142: its face 1.2 cm off the box, not 2 mm)
      k.add(rbox(0.012, 0.08, 0.004, 0), MAT.flat('#1a1a1a'), 0.01, 0.025, 0.116, 0, { rz: -0.6 });
    });
    k.add(cyl(0.07, 0.07, 0.12, 10), MAT.brass(), LX + 0.12, 1.0, BZ + 1.25);                                                  // the stopcock's body
    k.add(torus(0.11, 0.018, 6, 16), MAT.paint('#c0302a', 0.45), LX + 0.24, 1.0, BZ + 1.25, 0, { rz: Math.PI / 2 });          // its wheel
    k.add(cyl(0.012, 0.012, 0.14, 6), MAT.iron(), LX + 0.18, 1.0, BZ + 1.25, 0, { rz: Math.PI / 2 });
    k.add(cyl(0.36, 0.36, 1.3, 18), MAT.paint('#9aa8a0', 0.5), tx, 0.67, tz);                                                 // the tank
    k.add(sphere(0.36, 18, 8), MAT.paint('#9aa8a0', 0.5), tx, 1.32, tz);
    for (const y of [0.25, 1.05]) k.add(torus(0.365, 0.025, 5, 22), MAT.copper(), tx, y, tz, 0, { rx: Math.PI / 2 });
    k.add(cyl(0.08, 0.08, 0.03, 10), MAT.brass(), tx + 0.2, 0.9, tz + 0.29, 0, { rx: Math.PI / 2 });                       // its gauge
    B.ccol(tx, tz, 0.4, 1.6);
  }
  B.light('#ffd8a0', 6, 10, 0, 2.2, -0.5);
  B.light('#ffcf90', 3, 5, -0.4, 1.5, 0.6);
  return B.finish();
}

// ------------------------------------------------------------------ the well
// LBA2's caves (#34–36): dressed slate blocks, rough slate outcrops, clusters of
// onion-shaped stalagmites, round blue rocks, iron railings between stone posts.
const stalTex = () => P.canvasTex(16, 256, (x, W, H) => {
  const g = x.createLinearGradient(0, 0, 0, H);
  g.addColorStop(0, '#d8c0a8'); g.addColorStop(0.45, '#b89880'); g.addColorStop(0.85, '#6a5048'); g.addColorStop(1, '#3a2a28');
  x.fillStyle = g; x.fillRect(0, 0, W, H);
  for (let y = 10; y < H; y += 22) { x.fillStyle = 'rgba(60,40,30,0.35)'; x.fillRect(0, y, W, 4); x.fillStyle = 'rgba(255,240,220,0.3)'; x.fillRect(0, y + 4, W, 3); }
});
function stalagmites(k, n, s, seed, mat) {
  for (let i = 0; i < n; i++) {
    const a = i * 2.4 + seed, rr = i === 0 ? 0 : 0.18 + ((i * 37 + seed * 11) % 10) / 10 * 0.32 * s, h = s * (1.25 - (rr / s) * 1.1) * (0.75 + ((i * 53 + seed) % 7) / 14);
    const prof = [[0.001, 0], [0.13, 0], [0.15, 0.07], [0.1, 0.18], [0.12, 0.28], [0.075, 0.42], [0.09, 0.52], [0.05, 0.66], [0.06, 0.74], [0.025, 0.88], [0.001, 1.0]].map(([px, py]) => [px * Math.max(0.6, h) * 0.9, py * h]);
    k.add(lathe(prof, 10), mat, Math.cos(a) * rr, 0, Math.sin(a) * rr, a, { rx: (Math.cos(a * 3) * 0.08), rz: Math.sin(a * 2) * 0.08 });
  }
}
function slateRock(seed, colors = ['#5c626a', '#464b52']) {
  return soft({
    key: 'slaterock' + seed + colors[0],
    prims: [0, 1, 2, 3].map((i) => { const a = i * 1.9 + seed; return { type: 'ell', c: i ? [Math.cos(a) * 0.45, 0.2 + (i % 2) * 0.2, Math.sin(a) * 0.4] : [0, 0.3, 0], r: i ? [0.45, 0.4, 0.42] : [0.75, 0.55, 0.65], group: 'r', mat: 'r', wobble: (x, y, z) => (Math.abs(Math.sin(x * 6.1 + y * 2.3 + seed)) + Math.abs(Math.sin(z * 5.3 - x * 1.7)) + Math.abs(Math.sin(y * 7.1 + z * 2.9))) * 0.04 - 0.06 }; }),
    groups: { r: 0.15 }, colors: { r: colors[0] },
    paint: (p, m, c) => { c.lerp(new THREE.Color(colors[1]), 0.5 + Math.sin(p.x * 9 + p.z * 7) * Math.sin(p.y * 11) * 0.5); c.offsetHSL(0, 0, (p.y - 0.3) * 0.12); },
    bounds: { min: [-1.3, -0.4, -1.2], max: [1.3, 1.1, 1.2] }, cell: 0.07,
  });
}
export function blueRocks() {
  return soft({
    key: 'bluerocks',
    prims: [[0, 0.2, 0, 0.24], [0.33, 0.15, 0.1, 0.18], [-0.28, 0.16, 0.16, 0.19], [0.1, 0.13, -0.3, 0.16], [-0.12, 0.42, 0.02, 0.15], [0.2, 0.1, 0.36, 0.12]].map(([x, y, z, r], i) => ({ type: 'ell', c: [x, y, z], r: [r, r * 0.9, r], group: 'b' + i, mat: 'b', wobble: (a, b, c) => Math.sin(a * 30 + c * 20) * 0.006 })),
    groups: { b0: 0.01, b1: 0.01, b2: 0.01, b3: 0.01, b4: 0.01, b5: 0.01 }, joinK: 0.015, colors: { b: '#2f5f96' },
    paint: (p, m, c) => { c.offsetHSL(0, 0, (p.y - 0.15) * 0.5 + Math.sin(p.x * 40) * 0.02); },
    bounds: { min: [-0.6, -0.1, -0.6], max: [0.6, 0.65, 0.6] }, cell: 0.025,
  });
}
// (the well's faceted crystals — crystalGeo, crystalShell, crystalCore, growCrystal, crystalCluster — are the whole game's
//  crystals now: src/game/crystallook.js, CRYSTALS-ONE-LOOK)

// WELL-71 (the user's spec, docs/lba-maturity/WELL-71-SPEC.md): the well's bottom as one long cave along the water's way
// west to east: the ladder's foot (A), the wash room (B), the strainer pool and the recess with the vein (C). The works
// themselves (water, wheel, gate, bridge, grate, bucket, the leaning growth) are wellworks.js; the story moves them
// (story/well71.js). The recess keeps the vein where it stood (local x 5.9..10.1 on the back wall: the opening film's
// shot 10 looks at it from the pool).
function buildWell(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'well', 1100, 0);
  const R = B.room, k = B.k;
  const S = WL.shell, W = S.W, D = S.D, H = S.H;
  R.view = 15;
  R.follow = 0.8;   // (a long cave: the camera keeps him near the middle)
  R.cave = true;
  const slate = MAT.stone('slate', 2), slate1 = wellSlate(1.2), iron = MAT.iron();
  B.shell({
    ox: S.ox, W, D, H, t: 0.5, slabH: 0.9, hole: [WL.cleft.x0, -D / 2, WL.cleft.x1, D / 2],   // (the sump: a real cleft)
    floor: wears('well', 'floor', () => MAT.stone('slate', 3.6)), slab: MAT.rubble('slate'), rimMat: MAT.rubble('slate'),
    body: slate, rail: MAT.stone('slate', 1), cap: wears('well', 'cap', () => MAT.stone('slate', 1.4)), rimH: 0.55,
  });
  const rockMat = slateRockMat();
  const stalMat = M('stalmat', () => new THREE.MeshStandardMaterial({ map: stalTex(), roughness: 0.6 }));
  // dressed slate blocks and rough outcrops along the far walls (clear of the pipe, the shaft, the crack and the vein)
  const block = (x, z, w, d, h, ry = 0, y = 0) => {
    k.add(rbox(w, h, d, 0.07), slate1, x, y + h / 2, z, ry, { jit: true });
    k.add(rbox(w - 0.22, 0.05, d - 0.22, 0.02), MAT.rubble('slate'), x, y + h + 0.01, z, ry);
    B.col(x, z, w / 2, d / 2, y + h, { rot: ry });
  };
  [[-19.4, -6.5, 1.4, 1.0, 1.0], [-13.4, -6.5, 1.6, 1.0, 1.9], [-11.9, -6.55, 1.2, 0.9, 1.0], [0.0, -6.5, 1.4, 1.0, 0.85]].forEach(([x, z, w, d, h]) => block(x, z, w, d, h));
  // (NOTCH-613: the ledge's two blocks stood 0.65 m off the north wall and 0.64 m off the stalagmites by the ledge's
  //  south end: slots narrower than him that held him (1078.3, -6.75; 1078.05, 4.45, also dropped into off the block's
  //  top). Each stands in its corner of the ledge now, against the west wall and the north or south one. ?notch613=old)
  [[-21.9, NOTCH613 ? -6.25 : -5.6, 1.1, 1.5, 1.4], [-21.95, NOTCH613 ? 6.35 : 5.4, 1.0, 1.3, 0.9]].forEach(([x, z, w, d, h]) => block(x, z, w, d, h, 0, WL.ledge.top));
  // (STUCK-320: the far wall's rocks (z > 0, open in chapter 1's save: the bridge and the arch) each leave a wall or the
  //  rock beside it either no gap or room for Twinsen. The rock by the cleft stood 0.03 m off its east edge: he was pushed
  //  into the rock there, every push out over the cleft refused (1098.7, 6.0); it stands 0.9 m clear of the edge now,
  //  against the back wall. ?stuck320=old: as they were)
  const S320 = !STUCK320_OLD;
  for (const [x, z, s, ry, sd] of [[-22.0, 0.4, 1.0, 0.4, 1], [-13.8, 6.1, 1.1, 1.2, 2], [10.0, 6.2, 1.0, 2.6, 2], S320 ? [0.0, 6.3, 0.9, 0.3, 3] : [-0.9, 6.2, 0.9, 0.3, 3], [-7.0, -6.6, 0.9, 2.0, 3]]) {
    k.add(slateRock(sd), rockMat, x, 0, z, ry, { sx: s, sy: s * 1.3, sz: s });
    B.ccol(x, z, 0.75 * s, 1.1 * s * 1.3);
  }
  // pillars of stacked slate drums on a plinth (by the back wall; a broken one in the wash room)
  for (const [px, pz, pr, top] of [[-17.4, -5.6, 0.7, H], [1.0, -5.0, 0.6, H], [-11.6, 2.6, 0.6, 1.3]]) {
    k.add(rbox(pr * 2.3, 0.35, pr * 2.3, 0.06), slate1, px, 0.175, pz, 0.2);
    let y = 0.35;
    for (let i = 0; y < top - 0.1; i++) { const h = Math.min(0.9 + (i % 2) * 0.25, top - y); k.add(lathe([[pr * 0.82, 0], [pr * 0.86, 0.04], [pr * 0.86, h - 0.04], [pr * 0.82, h]], 12), slate1, px, y, pz, i * 0.7); y += h; }
    if (top >= H) k.add(rbox(pr * 2.2, 0.3, pr * 2.2, 0.06), slate1, px, H - 0.15, pz, 0.2);
    B.ccol(px, pz, pr, top);
  }
  // stalagmite clusters and blue rocks
  for (const [x, z, n, s, sd, y] of [[-21.7, 3.4, 4, 0.8, 1, WL.ledge.top], [-16.3, 6.3, 5, 0.9, 2, 0], [-9.4, 6.2, 5, 1.0, 3, 0], [-5.0, 6.0, 4, 0.8, 4, 0], [9.6, 4.2, 6, 1.0, 5, 0], [3.4, 6.3, 4, 0.8, 6, 0], [2.0, -6.4, 4, 0.75, 7, 0], [-14.0, -1.4, 3, 0.7, 8, 0]]) {
    k.at(x, y, z, 0, () => stalagmites(k, n + 2, s * 1.45, sd, stalMat));
    B.ccol(x, z, 0.35 + s * 0.45, y + s * 1.6);
  }
  // (STUCK-320: the first into the slate rock west of it, its centre 1.1 m from the rock's: they were 0.44 m apart with
  //  the railing behind, a pocket he was held in (1087.1, 6.3). Merely touching (1.37 m) still left a sliver between the
  //  two and the railing that he was squeezed into; at 1.1 m the two meet behind the railing's face. The second 0.92 m
  //  off the slate rock east of it and against the back wall: they were 0.77 m apart, a slot he was squeezed into and
  //  held against the wall (1108.8, 6.8))
  for (const [x, z, s, ry] of [S320 ? [-12.7, 6.2, 1.2, 0] : [-12.0, 6.2, 1.2, 0], S320 ? [7.75, 6.38, 1.3, 1] : [7.9, 6.3, 1.3, 1], [-0.6, -6.3, 1.0, 2], [-20.2, 6.3, 1.1, 0.5]]) { k.add(blueRocks(), softMat, x, 0, z, ry, { sx: s, sy: s, sz: s }); B.ccol(x, z, 0.45 * s, 0.6 * s); }
  // iron railing between stone posts along the wash room's near edge
  const rz = D / 2 - 0.35, posts = [-13.4, -10.8, -8.2, -5.6];
  for (const x of posts) {
    k.add(rbox(0.36, 1.25, 0.36, 0.05), slate1, x, 0.625, rz);
    k.add(rbox(0.46, 0.12, 0.46, 0.04), slate1, x, 1.3, rz);
    k.add(torus(0.13, 0.02, 4, 12), iron, x, 1.4, rz, 0, { rx: Math.PI / 2 });
  }
  for (let i = 1; i < posts.length; i++) {
    const a = posts[i - 1] + 0.2, b = posts[i] - 0.2;
    for (const y of [0.15, 0.95]) k.add(cyl(0.018, 0.018, b - a, 6), iron, (a + b) / 2, y, rz, 0, { rz: Math.PI / 2 });
    for (let x = a + 0.12; x < b; x += 0.16) { k.add(cyl(0.012, 0.012, 1.0, 5), iron, x, 0.55, rz); k.add(lathe([[0.001, 0], [0.022, 0.02], [0.001, 0.08]], 5), iron, x, 1.05, rz); }
  }
  B.col((posts[0] + posts[posts.length - 1]) / 2, rz, (posts[posts.length - 1] - posts[0]) / 2 + 0.2, 0.2, 1.3, { seeThrough: true });
  // blue-globe lantern posts
  const lantern = (x, z) => {
    k.add(lathe([[0.12, 0], [0.12, 0.12], [0.05, 0.2], [0.04, 1.6], [0.07, 1.65], [0.06, 1.7]], 10), iron, x, 0, z);
    k.add(sphere(0.14, 12, 10), MAT.glow('#bfe4ff', '#4a9aff', 1.6), x, 1.84, z);
    k.add(lathe([[0.001, 0.0], [0.1, 0.0], [0.04, 0.05], [0.001, 0.06]], 10), iron, x, 1.96, z);
    B.ccol(x, z, 0.14, 2.0);
    B.light('#8ac4ff', 3.5, 6, x, 1.9, z);
  };
  lantern(-12.5, -6.0); lantern(2.0, -5.9); lantern(-5.3, 3.2);

  // steam off the warm water at the ladder's foot: soft round wisps that fade in over the water and out as they rise
  // (G1-QUEST #8: soft points, never hard squares)
  const puddles = [[-18.6, 3.2, 1.4], [-17.2, -2.2, 1.2], [-19.2, -4.8, 1.0], [-16.4, 1.0, 1.0]];
  const NS = 40, TOP = 2.6;
  const sp = new Float32Array(NS * 3), sc = new Float32Array(NS * 4), sd = [];
  for (let i = 0; i < NS; i++) {
    const p = puddles[i % puddles.length];
    sd.push({ x: p[0] + (Math.random() - 0.5) * p[2] * 1.1, z: p[1] + (Math.random() - 0.5) * p[2] * 1.1, y: Math.random() * TOP, v: 0.22 + Math.random() * 0.22, ph: Math.random() * 6.28 });
    sc[i * 4] = 0.91; sc[i * 4 + 1] = 0.96; sc[i * 4 + 2] = 1;
  }
  const sg = new THREE.BufferGeometry();
  sg.setAttribute('position', new THREE.BufferAttribute(sp, 3));
  sg.setAttribute('color', new THREE.BufferAttribute(sc, 4));
  const wispTex = M('steamWispTex', () => canvasTex(64, 64, (x, w) => { const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,0.85)'); g.addColorStop(0.45, 'rgba(255,255,255,0.35)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, w, w); }));
  const steam = new THREE.Points(sg, new THREE.PointsMaterial({ map: wispTex, vertexColors: true, size: 13, transparent: true, opacity: 0.3, depthWrite: false }));
  steam.frustumCulled = false;
  steam.onBeforeRender = (r, s, cam) => { steam.material.size = 1.1 / Math.tan(((cam.fov || 45) * Math.PI) / 360); };
  B.group.add(steam);
  R.updaters.push((dt) => {
    for (let i = 0; i < NS; i++) {
      const s = sd[i]; s.y += s.v * dt; if (s.y > TOP) s.y = 0;
      const k2 = s.y / TOP;
      sp[i * 3] = s.x + Math.sin(s.y * 1.6 + s.ph) * 0.12 * (0.4 + k2); sp[i * 3 + 1] = s.y; sp[i * 3 + 2] = s.z + Math.cos(s.y * 1.3 + s.ph) * 0.08 * (0.4 + k2);
      sc[i * 4 + 3] = Math.min(1, s.y / 0.35) * (1 - k2) * (1 - k2);
    }
    sg.attributes.position.needsUpdate = true;
    sg.attributes.color.needsUpdate = true;
  });

  // crystals that "weren't there before" (WELL-POLISH: faceted prisms in clusters, a translucent shell over a glowing core)
  const cyanS = crystalShell('#7fe0ff', '#1096d0', 0.4), violetS = crystalShell('#c8a0ff', '#6a2ad8', 0.4);
  const cyanC = crystalCore('#7ff0ff'), violetC = crystalCore('#b78aff');
  const tips = []; // (where a crystal points: the glints twinkle there)
  [[-22.35, 1.9, -3.4, Math.PI / 2, 0], [-22.35, 2.5, 3.0, Math.PI / 2, 1], [-15.0, 1.9, -6.85, 0, 1], [-11.0, 2.2, -6.85, 0, 0],
    [-22.3, WL.ledge.top, -4.2, Math.PI / 2, 1], [2.6, 1.5, -6.85, 0, 1], [-1.0, 0, -6.8, 0, 0], [4.95, 1.8, -4.4, Math.PI / 2, 0]].forEach(([x, y, z, heading, c], i) => {
    crystalCluster(k, c ? violetS : cyanS, c ? violetC : cyanC, x, y, z, { n: y > 1 ? 7 : 5, s: y > 1 ? 1.1 : 0.85, heading, spread: 0.9, lean: 0.5, seed: i * 3 + 1, tips });
  });

  // the three dark crystals on carved slate pedestals, in the recess behind the strainer: woken when the vein takes the
  // ball (story/prologue.js updateSendell). Dull and dim until then: then each flashes, a ring runs out over the floor,
  // and it goes on glowing and lighting its surroundings with a slight pulse. (Not targets for the ball any more.)
  R.nodes = [];
  const smooth = (x) => x * x * (3 - 2 * x);
  const dimShell = new THREE.Color('#6f8696'), litShell = new THREE.Color('#bff8ff'), dimEm = new THREE.Color('#0e3c52'), litEm = new THREE.Color('#40e0ff');
  const dimCore = new THREE.Color('#2f7f98'), litCore = new THREE.Color('#e4ffff'), tmpC = new THREE.Color();
  const haloGeo = new THREE.BufferGeometry(); haloGeo.setAttribute('position', new THREE.Float32BufferAttribute([0, 0, 0], 3));
  for (const [nx, nz] of WL.nodes) {
    k.add(lathe([[0.001, 0], [0.66, 0], [0.68, 0.1], [0.56, 0.18], [0.44, 0.3], [0.4, 0.62], [0.5, 0.72], [0.58, 0.84], [0.56, 0.9], [0.001, 0.9]], 14), slate1, nx, 0, nz);
    k.add(torus(0.5, 0.03, 5, 20), iron, nx, 0.86, nz, 0, { rx: Math.PI / 2 });
    physics.add({ type: 'cyl', x: B.cx + nx, z: B.cz + nz, r: 0.6, top: 0.9 });
    // (STUCK-SWEEP: a plinth 0.7 m from the vein's wall and one 0.1 m from the recess's west wall left slots narrower than
    //  Twinsen (0.8 m) that he walked into and stood wedged in, the strainer tick across the way out; the rest of the gap
    //  to the wall is solid too, as the eye reads it: nothing changes on screen)
    // (the east plinth: its slot to the vein's wall and the cranny behind it to the riser's corner, which the tick's push
    //  could shove him into, one block from the plinth to the east wall, the vein's wall to the riser box)
    const toWall = nz < -3.8 && nz > -4.5 ? { x: (nx - 0.5 + 10.5) / 2, z: (-5.25 + -3.2) / 2, hw: (10.5 - (nx - 0.5)) / 2, hd: (-3.2 - -5.25) / 2 } : nx < 5.7 && nz > -4.5 ? { x: (4.9 + nx) / 2, z: nz, hw: (nx - 4.9) / 2 + 0.05, hd: 0.5 } : null;
    if (toWall) physics.add({ type: 'box', x: B.cx + toWall.x, z: B.cz + toWall.z, hw: toWall.hw, hd: toWall.hd, top: 0.9, seeThrough: true, noBall: true });
    const m = crystalShell('#6f8696', '#0e3c52', 0.5, 0.82), core = crystalCore('#2f7f98');
    const grp = new THREE.Group(); grp.position.set(nx, 1.55, nz); B.group.add(grp);
    const nk = new Kit(grp);
    growCrystal(nk, m, core, 0, -0.7, 0, 0, 0, 1.5, 0.3, 0);
    for (let s = 0; s < 4; s++) { const a = s * 1.57 + 0.5; growCrystal(nk, m, core, Math.sin(a) * 0.14, -0.62, Math.cos(a) * 0.14, a, 0.62, 0.55 + (s % 2) * 0.16, 0.095, s + 1); }
    nk.flush();
    const halo = new THREE.Points(haloGeo, new THREE.PointsMaterial({ map: glowTex(), color: '#7fefff', size: 2.2, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    halo.frustumCulled = false; grp.add(halo);
    const ring = new THREE.Mesh(new THREE.RingGeometry(0.9, 1.0, 40), new THREE.MeshBasicMaterial({ color: '#8ff4ff', transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false }));
    ring.rotation.x = -Math.PI / 2; ring.position.set(nx, 0.96, nz); ring.visible = false; B.group.add(ring);
    const light = B.light('#5fe8ff', 6, 9, nx, 2.1, nz); light.userData.base = 0;
    R.nodes.push({ mesh: grp, mat: m, core, halo, ring, light, lit: false, quiet: false, t0: null, spin: 0, ...B.world(nx, nz), y: 1.55 });
  }
  R.updaters.push((dt, t) => {
    let lit = 0;
    R.nodes.forEach((n, i) => {
      if (n.lit) lit++;
      if (n.lit && n.t0 == null) n.t0 = n.quiet ? t - 9 : t;
      if (!n.lit) n.t0 = null;
      const age = n.lit ? t - n.t0 : 0, wake = n.lit ? smooth(Math.min(1, age / 0.45)) : 0, flash = n.lit ? Math.max(0, 1 - age / 0.55) : 0;
      const breathe = 0.5 + 0.5 * Math.sin(t * (n.lit ? 3.1 : 1.2) + i * 2.1);
      n.spin += dt * (0.3 + 1.6 * wake);
      n.mesh.rotation.y = n.spin + i;
      n.mesh.position.y = 1.55 + Math.sin(t * 1.5 + i * 2) * 0.05 * (0.4 + wake);
      n.mat.color.copy(dimShell).lerp(litShell, wake);
      n.mat.emissive.copy(dimEm).lerp(litEm, wake);
      n.mat.emissiveIntensity = 0.5 + wake * (0.7 + 0.15 * breathe) + flash * 2.2;
      tmpC.copy(dimCore).lerp(litCore, wake); n.core.color.copy(tmpC).multiplyScalar(0.5 + 0.2 * breathe + wake * (0.45 + 0.1 * breathe) + flash * 1.2);
      n.halo.material.opacity = wake * (0.4 + 0.12 * breathe) + flash * 0.5;
      n.halo.material.size = 2.0 + flash * 1.3;
      n.ring.visible = flash > 0.01 && !n.quiet;
      if (n.ring.visible) { n.ring.scale.setScalar(0.4 + (1 - flash) * 2.6); n.ring.material.opacity = flash * flash * 0.8; }
      n.light.userData.base = 0; n.light.intensity = wake * (4.2 + 0.7 * Math.sin(t * 3.1 + i * 1.7)) + flash * 6;
    });
    R.nodesLit = lit;
  });

  // the vein: something under the island is calling the magic ball. A great fan of crystals out of the recess's back wall.
  const veinS = crystalShell('#b8f0ff', '#28c8f8', 0.45, 0.74), veinC = crystalCore('#a8f4ff');
  for (let i = 0; i < 16; i++) {
    const hh = (n) => { const s = Math.sin(i * 3.3 + n * 91.7) * 43758.5453; return s - Math.floor(s); };
    const v = i % 4 === 0;
    growCrystal(k, v ? violetS : veinS, v ? violetC : veinC, 5.9 + (i / 15) * 4.2 + (hh(1) - 0.5) * 0.4, (i % 4) * 0.55 * (0.5 + hh(2)), -D / 2 + 0.25, (hh(3) - 0.5) * 0.7, 0.18 + hh(4) * 0.4, 1.7 + hh(5) * 2.3, 0.3 + hh(6) * 0.2, i, tips);
  }
  for (const [x, s, sd] of [[5.9, 1.0, 1], [10.0, 1.1, 3]]) k.add(slateRock(sd), rockMat, x, 0, -D / 2 + 0.55, x, { sx: s, sy: s * 1.6, sz: s * 0.8 });
  // (CH1-291: the block that keeps him off the vein (z -7 to -5.2) reached 0.5 m in front of the west crystal's middle
  //  (5.4, -5.7): a ball thrown at that crystal from inside the recess met the block's front and bounced back short of
  //  it, so the third crystal could not be woken from where he stands to throw (0 of 12 throws from the recess's middle).
  //  The block's front half-metre, the crystals' tips, now stops only him (the ball and the eye pass); the ball meets
  //  stone from z -5.7 back; he is held where he was. ?ch1291=old: one block, as before)
  if (CH1291_OLD) B.col(8, -D / 2 + 0.9, 2.3, 0.9, H);
  else { B.col(8, -D / 2 + 0.65, 2.3, 0.65, H); B.col(8, -5.45, 2.3, 0.25, H, { seeThrough: true, noBall: true }); }
  const veinLight = B.light('#40d8ff', 22, 16, 8, 2.2, -D / 2 + 3);
  R.vein = { ...B.world(WL.vein.x, WL.vein.z), y: 1.7, mat: veinS, core: veinC, light: veinLight, power: 0 };
  R.updaters.push((dt, t) => {
    const p = 0.75 + Math.sin(t * 2.2) * 0.25 + R.vein.power;
    veinS.emissiveIntensity = 0.45 * Math.min(p, 1.8);
    veinC.color.copy(veinC.userData.base).multiplyScalar(0.55 + 0.45 * Math.min(p, 1.8));
    veinLight.intensity = veinLight.userData.base * p;
    cyanC.color.copy(cyanC.userData.base).multiplyScalar(0.8 + 0.2 * Math.sin(t * 1.7));
    violetC.color.copy(violetC.userData.base).multiplyScalar(0.8 + 0.2 * Math.sin(t * 1.3 + 2));
  });
  // the works: the water on the pump clock, the wheel, the gate, the bridge, the grate, the bucket (wellworks.js)
  buildWellWorks(B, R, { slate1, iron, rockTip: tips });
  // glints: a few small stars that twinkle on the crystals' points, each group hopping to other points as it fades
  const glintGroups = [];
  for (let g = 0; g < 3; g++) {
    const gp = new Float32Array(5 * 3), gg = new THREE.BufferGeometry(); gg.setAttribute('position', new THREE.BufferAttribute(gp, 3));
    const gm = new THREE.PointsMaterial({ map: glowTex(), color: '#dffcff', size: 0.6, transparent: true, opacity: 0, blending: THREE.AdditiveBlending, depthWrite: false });
    const pts = new THREE.Points(gg, gm); pts.frustumCulled = false; B.group.add(pts);
    glintGroups.push({ gp, gg, gm, cyc: -1, ph: g * 2.1 });
  }
  R.updaters.push((dt, t) => {
    for (const G of glintGroups) {
      const u = t * 0.9 + G.ph, cyc = Math.floor(u / Math.PI), tw = Math.max(0, Math.sin(u));
      if (cyc !== G.cyc && tips.length) {
        G.cyc = cyc;
        for (let j = 0; j < 5; j++) { const tp = tips[(cyc * 7 + j * 5 + glintGroups.indexOf(G) * 3 + 11) % tips.length]; G.gp[j * 3] = tp[0]; G.gp[j * 3 + 1] = tp[1]; G.gp[j * 3 + 2] = tp[2]; }
        G.gg.attributes.position.needsUpdate = true;
      }
      G.gm.opacity = Math.pow(tw, 3) * 0.95;
      G.gm.size = 0.35 + tw * 0.4;
    }
  });
  R.chamberX = B.cx + WL.recess.x0; // (the recess's threshold: old tests read it)
  R.zones.push({ id: 'vein', ...B.world(WL.vein.x, WL.vein.z + 2.6), r: 2.4 });

  // the rope Twinsen came down on, under a shaft of daylight (it hangs into the warm water at the ladder's foot)
  const ropeX = WL.rope.x, ropeZ = WL.rope.z;
  k.add(cyl(0.045, 0.045, 6, 6), MAT.cloth('#c9a66b', '#7a5a30'), ropeX, 3, ropeZ);
  for (let i = 0; i < 3; i++) k.add(torus(0.18 - i * 0.03, 0.04, 5, 14), MAT.cloth('#c9a66b', '#7a5a30'), ropeX + 0.1, 0.05 + i * 0.07, ropeZ + 0.05, 0, { rx: Math.PI / 2 });
  const SH = 7.2;
  const shaftMat = new THREE.ShaderMaterial({
    uniforms: { color: { value: new THREE.Color('#ffe7b0') }, power: { value: 0.3 }, t: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vN = mat3(modelMatrix) * normal;
        vV = cameraPosition - wp.xyz;
        vUv = uv;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }`,
    fragmentShader: `uniform vec3 color; uniform float power; uniform float t;
      varying vec3 vN; varying vec3 vV; varying vec2 vUv;
      void main() {
        float face = max(dot(normalize(vN.xz), normalize(vV.xz)), 0.0);
        float body = face * face;
        float y = vUv.y;
        float fall = smoothstep(0.0, 0.07, y) * (1.0 - smoothstep(0.42, 0.8, y)) * mix(0.7, 1.0, y);
        float streak = 0.8 + 0.2 * sin(vUv.x * 43.98 + y * 3.0 + t * 0.35) * sin(vUv.x * 18.85 - t * 0.2);
        gl_FragColor = vec4(color * (power * body * fall * streak), 1.0);
      }`,
    transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
  });
  const shaft = new THREE.Mesh(new THREE.CylinderGeometry(0.85, 1.45, SH, 24, 1, true), shaftMat);
  shaft.position.set(ropeX, SH / 2, ropeZ); shaft.renderOrder = 2; B.group.add(shaft);
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(3.6, 3.6), new THREE.MeshBasicMaterial({ map: glowTex(), color: '#ffd89a', transparent: true, opacity: 0.3, blending: THREE.AdditiveBlending, depthWrite: false }));
  pool.rotation.x = -Math.PI / 2; pool.position.set(ropeX, 0.42, ropeZ); pool.renderOrder = 1; B.group.add(pool);
  const NM = 36, mp = new Float32Array(NM * 3), md = [];
  for (let i = 0; i < NM; i++) { const h = (n) => { const s = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return s - Math.floor(s); }; md.push({ a: h(1) * 6.283, r: Math.sqrt(h(2)), y: h(3) * 4.2, v: 0.08 + h(4) * 0.12 }); }
  const mg = new THREE.BufferGeometry(); mg.setAttribute('position', new THREE.BufferAttribute(mp, 3));
  const motes = new THREE.Points(mg, new THREE.PointsMaterial({ map: glowTex(), color: '#ffe2a8', size: 0.3, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false }));
  motes.position.set(ropeX, 0, ropeZ); motes.frustumCulled = false; B.group.add(motes);
  R.updaters.push((dt, t) => {
    shaftMat.uniforms.t.value = t;
    for (let i = 0; i < NM; i++) {
      const m = md[i]; m.y -= m.v * dt; if (m.y < 0.2) m.y += 4.0;
      const rr = m.r * (1.4 - m.y * 0.12), a = m.a + t * 0.05;
      mp[i * 3] = Math.cos(a) * rr + Math.sin(t * 0.4 + i) * 0.05; mp[i * 3 + 1] = m.y; mp[i * 3 + 2] = Math.sin(a) * rr;
    }
    mg.attributes.position.needsUpdate = true;
  });
  B.light('#fff1d0', 8, 8, ropeX, 3.5, ropeZ);
  const midLight = B.light('#9a6aff', 4, 10, -8, 2.5, 0);
  R.updaters.push((dt, t) => { midLight.intensity = midLight.userData.base * (0.92 + 0.08 * Math.sin(t * 1.4)); });
  B.light('#7fd8ff', 4, 9, 5.5, 2.2, 3.0);   // (the strainer pool)
  R.exits.push({ ...B.world(ropeX, ropeZ), r: 0.7, to: 'outdoor-well' });
  R.spawn = { ...B.world(WL.ledge.x1 - 0.75, ropeZ - 0.4), a: 2.36 };   // (on the dry ledge by the rope's foot, facing the arch across the water; the user, 28.11)
  R.mites = [];   // (WELL-71: no fights by the ladder or in the wash room; the strainer tick is the well's creature)
  return B.finish();
}

// ------------------------------------------------------------------ Citadel's Water Office (Gilbert & Mira)
function buildOffice(scene, physics) {
  if (ROOMS161) return buildOffice161(scene, physics);
  const B = new RoomBuilder(scene, physics, 'office', 1200, 0);
  const R = B.room, k = B.k;
  const W = 8, D = 7, H = 3.0;
  R.view = 10.2;
  R.follow = 0.22;
  const doorX = 2.7, rail = MAT.wood('dark');
  B.shell({
    W, D, H, t: 0.4,
    floor: MAT.tiles('#b8643c', '#e6d6ae', '#7a5a40', true, 4), slab: MAT.rubble('grey'), rimMat: MAT.stone('sand', 1.4),
    body: MAT.paper('#dde4cc', '#3f6f62', 'diamond'), low: MAT.wainscot('dark'), dado: 1.1, rail, cap: rail, beam: rail,
    posts: rail, postsAt: (L) => [0.48, L - 0.48],
    back: [{ kind: 'door', at: doorX, w: 1.15, h: 2.2, y0: 0, leaf: MAT.wood('honey'), leafAngle: 1.95, view: outsideView('citadel') }],
    left: [{ kind: 'window', at: 1.25, w: 0.95, h: 1.1, y0: 1.15, curtain: '#3f6f8a', view: outsideView('village') }],
  });
  const BZ = -D / 2, LX = -W / 2;
  R.exits.push({ ...B.world(doorX, BZ + 0.45), r: 0.75, to: 'outdoor-office' });
  R.spawn = { ...B.world(doorX, BZ + 1.9), a: 0 };

  // --- public side: runner rug, bench, plants, water cooler, notice board
  k.at(2.45, 0, -0.5, Math.PI / 2, () => P.rug(k, 3.6, 1.3, ['#2a5a6a', '#8a3a2a', '#e0b050', '#f0e0b8', '#1a2a30'], 11));
  B.put(3.62, 0.95, -Math.PI / 2, P.bench, { w: 1.5, noCol: true });
  B.col(3.62, 0.95, 0.75, 0.2, 0.7, { rot: -Math.PI / 2, noStand: true, seeThrough: true });
  B.put(3.6, BZ + 0.42, 0, P.pottedPlant, { s: 1.05 });
  B.put(3.5, 3.0, 0, P.pottedPlant, { kind: 'spiky', s: 1.15, potColor: '#3a6fb0' });
  B.put(1.55, BZ + 0.3, 0, P.waterCooler, { empty: true });
  B.giver('cooler', 1.55, BZ + 0.3, ['life'], 1, { r: 1.0, top: 1.2 });
  k.at(1.0, 1.72, BZ, 0, () => P.noticeBoard(k, 0.72, 0.52, 3));
  k.at(1.05, 2.42, BZ, 0, () => P.wallClock(k, 0.17));
  // umbrella stand by the door
  k.at(3.55, 0, -2.35, 0, () => {
    k.add(lathe([[0.001, 0], [0.14, 0], [0.15, 0.04], [0.13, 0.5], [0.15, 0.52], [0.13, 0.53], [0.12, 0.06], [0.001, 0.06]], 14), MAT.brass(), 0, 0, 0);
    for (const [a, c] of [[0.2, '#2a2a3a'], [-0.25, '#8a2a22']]) { k.add(lathe([[0.001, 0], [0.06, 0.25], [0.035, 0.6], [0.001, 0.7]], 8), MAT.cloth(c, '#000'), Math.sin(a) * 0.05, 0.25, Math.cos(a) * 0.05, 0, { rz: a }); k.add(torus(0.04, 0.008, 4, 10, Math.PI), MAT.wood('dark'), Math.sin(a) * 0.3, 1.0, 0, 0, { rz: a }); }
  });
  B.ccol(3.55, -2.35, 0.17, 0.6, { noStand: true });

  // --- the service counter (public side faces +x), bell, register, sign
  const cX = 0.9, cZ = 0.65;
  B.put(cX, cZ, Math.PI / 2, P.counter, { w: 3.1, pal: 'honey', top: MAT.wood('dark') });
  const cy = 1.05;
  P.deskBell(k, cX + 0.12, cy, -0.1);
  P.ledger(k, cX - 0.02, cy, 1.25, Math.PI / 2 + 0.1, '#2a4a7a');
  P.papers(k, cX + 0.05, cy, 1.85, 3, 4);
  k.at(cX - 0.15, cy, -0.6, Math.PI / 2 + 0.4, () => P.telephone(k));
  k.add(lathe([[0.001, 0], [0.035, 0], [0.04, 0.03], [0.02, 0.05], [0.022, 0.06], [0.001, 0.06]], 10), MAT.glass('#1a2a5a', 0.85), cX - 0.15, cy, 0.5);
  k.add(cyl(0.004, 0.002, 0.24, 4), MAT.flat('#f4efe2', 0.7), cX - 0.13, cy + 0.12, 0.5, 0, { rz: -0.35 });
  k.at(cX + 0.05, cy, 0.55, Math.PI / 2, () => { k.add(rbox(0.26, 0.04, 0.08, 0.01), MAT.wood('dark'), 0, 0.02, 0); k.add(rbox(0.24, 0.07, 0.01, 0.003), MAT.brass(), 0, 0.07, 0.0, 0, { rx: -0.3 }); });
  k.at(cX, 2.3, cZ, Math.PI / 2, () => P.hangingSign(k, 1.1, 0.28, P.CANV.sign('WATER'), H - 2.3));
  // Gilbert's stool behind the counter
  k.at(0.05, 0, 1.55, 0, () => { k.add(lathe([[0.001, 0.66], [0.19, 0.66], [0.2, 0.7], [0.001, 0.72]], 16), MAT.wood('honey'), 0, 0, 0); for (let i = 0; i < 3; i++) k.add(cyl(0.02, 0.025, 0.68, 6), MAT.wood('dark'), Math.sin(i * 2.09) * 0.12, 0.33, Math.cos(i * 2.09) * 0.12, 0, { rx: Math.cos(i * 2.09) * 0.12, rz: -Math.sin(i * 2.09) * 0.12 }); k.add(torus(0.12, 0.01, 4, 14), MAT.brass(), 0, 0.25, 0, 0, { rx: Math.PI / 2 }); });
  B.ccol(0.05, 1.55, 0.2, 0.72, { noStand: true, seeThrough: true });

  // --- the filing wall: three cabinets, box files, rolled plans
  for (let i = 0; i < 3; i++) B.put(-3.62 + i * 0.5, BZ + 0.33, 0, P.filingCabinet, { color: ['#6f7f6a', '#6a7a70', '#6f7f6a'][i], open: i === 1 ? 1 : -1 });
  const ft = 1.335;
  for (let i = 0; i < 6; i++) k.add(rbox(0.07, 0.3, 0.26, 0.008), MAT.cloth(['#7a2a22', '#2a4a7a', '#2f5e3a', '#8a6a2a'][i % 4], '#000'), -3.25 + i * 0.08, ft + 0.15, BZ + 0.32, 0, { rz: i === 5 ? -0.25 : 0 });
  for (let i = 0; i < 4; i++) k.add(cyl(0.035, 0.035, 0.55, 10), MAT.flat(['#efe6cc', '#e2d4a8'][i % 2], 0.9), -2.6 + (i % 2) * 0.08, ft + 0.04 + Math.floor(i / 2) * 0.07, BZ + 0.3 + (i % 2) * 0.03, 0.2, { rz: Math.PI / 2 });
  k.at(-3.68, ft, BZ + 0.3, 0, () => P.pottedPlant(k, { kind: 'spiky', s: 0.42, potColor: '#c8a040' }));

  // --- the mains: pipe along the walls, drop with a valve wheel, gauge board
  const pz = BZ + 0.13;
  P.pipeline(k, [[LX + 0.13, 2.62, -2.35], [LX + 0.13, 2.62, pz], [0.2, 2.62, pz], [0.2, 0.0, pz]], 0.065, MAT.copper());
  k.add(lathe([[0.15, 0], [0.15, 0.04], [0.09, 0.07], [0.08, 0.09]], 14), MAT.brass(), 0.2, 0, pz);
  for (const x of [-3.4, -2.2, -1.0]) k.add(rbox(0.06, 0.16, 0.14, 0.01), MAT.iron(), x, 2.62, BZ + 0.06);
  k.at(0.2, 1.15, pz + 0.075, 0, () => P.valveWheel(k, { r: 0.17 }));
  B.col(0.2, pz, 0.1, 0.1, 2.7);
  k.add(rbox(1.45, 0.6, 0.04, 0.02), MAT.wood('dark'), -1.0, 1.62, BZ + 0.02);
  k.add(rbox(1.35, 0.5, 0.01, 0.01), MAT.wainscot('dark'), -1.0, 1.62, BZ + 0.045);   // (FLICKER-142: 1 cm proud of its board, not 7 mm)
  [[-1.45, 0.12, '#c8452f'], [-1.0, 0.08, '#c8452f'], [-0.55, 0.15, '#3a6fb0']].forEach(([x, v, z], i) => {
    k.at(x, 1.66, BZ + 0.04, 0, () => P.gauge(k, { r: 0.13, v, zone: z, stem: false }));
    k.add(pipe([[x, 2.62, pz], [x, 2.2, pz], [x, 1.82, BZ + 0.1]], 0.022, 0.08, 6), MAT.copper(), 0, 0, 0);
    k.add(rbox(0.16, 0.05, 0.01, 0.004), MAT.brass(), x, 1.42, BZ + 0.06);
  });

  // --- the big painted map of the island's pipes, with its picture lamp
  const mapZ = -1.05;
  k.at(LX, 1.88, mapZ, Math.PI / 2, () => {
    P.frame(k, 2.5, 1.55, P.CANV.pipemap(), { mat: MAT.wood('dark'), prof: 0.08 });
    for (const [px, py] of [[-1.13, 0.66], [1.13, 0.66], [-1.13, -0.66], [1.13, -0.66]]) k.add(sphere(0.022, 8, 6), MAT.brass(), px, py, 0.06);
    k.add(rbox(0.5, 0.08, 0.015, 0.006), MAT.brass(), 0, -0.86, 0.045);   // (FLICKER-142: its plate stood in the wainscot's face)
    k.add(pipe([[0, 0.92, 0.02], [0, 1.0, 0.18], [0, 0.98, 0.3]], 0.012, 0.05, 6), MAT.brass(), 0, 0, 0);
    k.add(rbox(0.62, 0.07, 0.12, 0.03), MAT.brass(), 0, 0.99, 0.32, 0, { rx: 0.4 });
    k.add(rbox(0.56, 0.02, 0.05, 0.006), MAT.glow('#fff4d8', '#ffd890', 2.2), 0, 0.95, 0.32);
  });
  R.searches.push({ id: 'pipemap', ...B.world(LX + 1.05, mapZ), r: 1.3 });

  // --- Mira's desk under the side window, chair, bookcase, waste basket
  const dX = -2.25, dZ = 1.75;
  B.put(dX, dZ, Math.PI / 2, P.desk, { w: 1.6, d: 0.75, pal: 'dark', leather: '#2f5a3a' });
  k.at(dX - 0.2, 0.78, 1.15, Math.PI / 2, () => P.deskLamp(k));
  P.ledger(k, dX + 0.05, 0.78, 1.85, Math.PI / 2 - 0.15, '#7a2a22');
  P.bookStack(k, dX - 0.22, 0.78, 2.35, 3, 8);
  P.papers(k, dX + 0.12, 0.78, 1.3, 4, 9);
  k.add(lathe([[0.001, 0], [0.03, 0], [0.035, 0.02], [0.025, 0.035], [0.001, 0.035]], 10), MAT.glass('#1a2a5a', 0.85), dX + 0.15, 0.78, 2.3);
  k.at(dX + 0.12, 0.78, 2.1, 0.4, () => { k.add(rbox(0.06, 0.03, 0.04, 0.008), MAT.wood('red'), 0, 0.015, 0); k.add(lathe([[0.001, 0], [0.012, 0], [0.01, 0.06], [0.02, 0.08], [0.001, 0.09]], 8), MAT.wood('dark'), 0, 0.03, 0); });
  B.put(-1.4, 2.05, -Math.PI / 2 + 0.5, P.officeChair, { color: '#7a2a22' }, { noStand: true, seeThrough: true });
  B.put(LX + 0.2, 2.75, Math.PI / 2, P.bookcase, { w: 1.0, h: 2.0, pal: 'dark', seed: 3 });
  B.giver('bookcase', LX + 0.2, 2.75, ['money', 'life', 'magic'], 3, { r: 1.2, top: 1.6 });
  k.at(-1.55, 0, 2.95, 0, () => {
    k.add(lathe([[0.001, 0], [0.13, 0], [0.17, 0.34], [0.18, 0.35], [0.16, 0.35], [0.12, 0.02], [0.001, 0.02]], 14), MAT.wood('pale'), 0, 0, 0);
    for (let i = 0; i < 3; i++) k.add(soft({ key: 'crumple' + i, prims: [{ type: 'ell', c: [0, 0, 0], r: [0.06, 0.05, 0.055], group: 'p', mat: 'p', wobble: (x, y, z) => Math.sin(x * 90 + i) * Math.sin(y * 80) * 0.012 }], groups: { p: 0.01 }, colors: { p: '#f2ead6' }, bounds: { min: [-0.09, -0.08, -0.08], max: [0.09, 0.08, 0.08] }, cell: 0.012 }), softMat, Math.cos(i * 2) * 0.06, 0.32 + i * 0.03, Math.sin(i * 2) * 0.06);
  });
  B.ccol(-1.55, 2.95, 0.18, 0.4, { noStand: true, seeThrough: true });

  // --- lamps and light
  k.at(cX, 0, -0.35, 0, () => P.hangingLamp(k, 2.2, H + 0.2, { shade: '#3f6f62' }));
  k.at(2.4, 0, 1.2, 0, () => P.hangingLamp(k, 2.2, H + 0.2, { shade: '#3f6f62' }));
  B.light('#ffd6a0', 7, 10, 1.6, 2.0, 0.4);
  B.light('#ffe2b0', 2.4, 3.5, dX + 0.2, 1.2, 1.2);
  B.light('#ffe8c0', 3.2, 4.2, LX + 0.8, 2.6, mapZ);
  B.light('#e8f4ff', 3, 5, doorX, 1.6, BZ + 1.0);
  B.light('#e8f4ff', 2.2, 4, LX + 1.0, 1.8, 1.25);

  R.npcSpots = { gilbert: { ...B.world(0.12, 0.35), a: Math.PI / 2 }, mira: { ...B.world(-1.2, 0.95), a: -Math.PI / 2 - 0.35 } };

  // CH1416-POLISH (the coordinator, 13.12): the way down to the mains' valve room, seen. It was a scene change out of
  // Mira's talk with nothing in the office to show for it. A trapdoor in the floor on the staff side, under the gauge
  // board: shut and unmarked (walked over) until the story opens it (story/network.js: from Mira's word in chapter 14);
  // open, its leaf stands against the wall over a dark well with a ladder's head, solid so he does not walk across the
  // hole, and E there goes down. Shut again on every entry (resetCut), so no other chapter finds it open.
  if (CP16) {
    const hx = -0.44, hz = BZ + 1.1, s = 0.9, xw = hx - s / 2 - 0.06, xe = 0.1;   // (its frame against the mains' drop, x 0.1: 0.65 m between them was a slot that held him)
    const g = new THREE.Group(); g.name = 'valveHatch'; g.position.set(hx, 0, hz); g.userData.keep = true; B.group.add(g);
    const wood = MAT.wood('dark'), iron = MAT.iron(), brass = MAT.brass();
    const put = (parent, geo, m, x, y, z, rx = 0, rz = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.rotation.set(rx, 0, rz); o.castShadow = true; o.receiveShadow = true; parent.add(o); return o; };
    for (const [x, z, w, d] of [[0, -s / 2 - 0.03, s + 0.12, 0.06], [0, s / 2 + 0.03, s + 0.12, 0.06], [-s / 2 - 0.03, 0, 0.06, s], [s / 2 + 0.03, 0, 0.06, s]]) put(g, new THREE.BoxGeometry(w, 0.03, d), iron, x, 0.015, z);
    const leaf = new THREE.Group(); leaf.position.set(0, 0.012, -s / 2); g.add(leaf);   // (hinged on its wall side)
    put(leaf, new THREE.BoxGeometry(s, 0.035, s), wood, 0, 0.0175, s / 2);
    for (const x of [-0.28, 0.28]) put(leaf, new THREE.BoxGeometry(0.07, 0.012, s - 0.06), iron, x, 0.041, s / 2);
    put(leaf, new THREE.TorusGeometry(0.06, 0.012, 5, 12), brass, 0, 0.045, s - 0.16, Math.PI / 2);
    const well = new THREE.Group(); well.visible = false; g.add(well);
    put(well, new THREE.PlaneGeometry(s, s), MAT.flat('#07090c', 0.95), 0, 0.006, 0, -Math.PI / 2).castShadow = false;
    for (const x of [-0.2, 0.2]) put(well, new THREE.CylinderGeometry(0.02, 0.02, 0.8, 6), iron, x, 0.4, s / 2 - 0.1);
    for (const y of [0.12, 0.42, 0.72]) put(well, new THREE.CylinderGeometry(0.014, 0.014, 0.4, 6), iron, 0, y, s / 2 - 0.1, 0, Math.PI / 2);
    // (solid from the wall to its near edge: the leaf stands in the 0.65 m between the well and the wall)
    const c = B.col((xw + xe) / 2, (BZ + hz + s / 2) / 2, (xe - xw) / 2, (hz + s / 2 - BZ) / 2, 1.0, { noStand: true, seeThrough: true }); c.enabled = false;
    const H = { ...B.world(hx, hz), out: { ...B.world(hx, hz + 1.25), a: 0 }, open: false,
      setOpen(on) { on = !!on; if (on === H.open) return; H.open = on; leaf.rotation.x = on ? -1.75 : 0; well.visible = on; c.enabled = on; } };
    R.valveHatch = H;
    const prevReset = R.resetCut; R.resetCut = () => { H.setOpen(false); prevReset?.(); };
  }
  return B.finish();
}

// ------------------------------------------------------------------ the Joint Project's office (Zoe's stealth segment)
function buildProjOffice(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'projoffice', 1300, 0);
  const R = B.room, k = B.k;
  const W = 13, D = 10, H = 3.4, t = 0.5;
  R.view = 14.6;
  R.follow = 0.3;
  const doorX = 4.8;
  const brass = MAT.brass(), teal = '#3f8a86';
  const L = W + 2 * t, LL = D + t;
  B.shell({
    W, D, H, t, slabH: 0.8,
    // (WORLD-ART-7: an office floor in terracotta and cream checker, warm against the old blue fort stone)
    floor: MAT.tiles('#b0684a', '#d8c09a', '#5a3a2a', true, 4), slab: MAT.rubble('slate'), rimMat: MAT.stone('blue', 1.4),
    body: MAT.stone('blue', 2), low: MAT.plates(teal, 1), dado: 1.15, rail: brass, cap: MAT.stone('slate', 1.4), beam: MAT.iron(),
    posts: MAT.iron(), postsAt: (len) => (len === L ? [-4.75, -1.92, 0.58, 3.2, 6.42].map((x) => x + W / 2 + t) : [-4.92, -1.2, 0.55, 3.0].map((z) => D / 2 + t - z)),
    back: [{ kind: 'door', at: doorX, w: 1.3, h: 2.4, y0: 0, view: outsideView('station'), sill: MAT.stone('slate', 1) }],   // (DOOR-VIEW: the door out to the yard shows the yard, no longer a painted wall)
  });
  const BZ = -D / 2, LX = -W / 2;
  R.exits.push({ ...B.world(doorX, BZ + 0.45), r: 0.75, to: 'outdoor-projoffice' });
  R.spawn = { ...B.world(doorX, BZ + 1.3), a: 0 };
  R.bounds = { x0: B.cx - W / 2, x1: B.cx + W / 2, z0: B.cz - D / 2, z1: B.cz + D / 2 };   // (the floor's inside: the guard's sight stops there, chapter1.js updateCone)
  R.cover = [];
  const cover = (x, z, r) => R.cover.push({ ...B.world(x, z), r });
  const glowC = MAT.glow('#9ff4ff', '#22d4ff', 1.8);

  // --- project fittings on the old stone: cyan strip on the brass dado rail, conduits, sconces
  k.add(rbox(doorX - 0.75 - LX, 0.025, 0.02, 0.006), glowC, (LX + doorX - 0.75) / 2, 1.2, BZ + 0.065);
  k.add(rbox(W / 2 - doorX - 0.75, 0.025, 0.02, 0.006), glowC, (W / 2 + doorX + 0.75) / 2, 1.2, BZ + 0.065);
  k.add(rbox(0.02, 0.025, D, 0.006), glowC, LX + 0.065, 1.2, 0);
  P.pipeline(k, [[LX + 0.12, 2.95, D / 2], [LX + 0.12, 2.95, BZ + 0.12], [W / 2, 2.95, BZ + 0.12]], 0.06, MAT.paint(teal, 0.45), brass);
  k.add(pipe([[LX + 0.1, 3.12, D / 2], [LX + 0.1, 3.12, BZ + 0.1], [W / 2, 3.12, BZ + 0.1]], 0.035, 0.15, 8), brass, 0, 0, 0);
  for (const x of [-1.92, 3.2]) k.at(x, 2.25, BZ, 0, () => P.wallSconce(k, { glow: '#5ff4ff' }));
  for (const z of [-1.2, 3.0]) k.at(LX, 2.25, z, Math.PI / 2, () => P.wallSconce(k, { glow: '#5ff4ff' }));
  // Funfrock's legacy: the pale patch where his portrait hung, its hooks still there
  k.at(LX + 0.005, 2.25, -3.3, Math.PI / 2, () => {
    k.add(plane(0.95, 1.15), MAT.flat('#b8c2cc', 0.95, { transparent: true, opacity: 0.35, depthWrite: false }), 0, 0, 0.004);
    for (const sx of [-0.3, 0.3]) k.add(torus(0.025, 0.007, 4, 8), MAT.iron(), sx, 0.6, 0.02);
  });
  // the project's banner over the first desk
  k.at(-3.6, 2.35, BZ, 0, () => {
    k.add(cyl(0.018, 0.018, 1.3, 8), brass, 0, 0.82, 0.1, 0, { rz: Math.PI / 2 });
    for (const s of [-1, 1]) k.add(sphere(0.035, 8, 6), brass, s * 0.67, 0.82, 0.1);
    k.add(plane(1.05, 1.58), MAT.map(P.CANV.banner(), 0.9, { side: THREE.DoubleSide, alphaTest: 0.5 }), 0, 0.02, 0.09);
  });

  // --- back wall: archive shelving, desk 1, locker 2 (with cover), crates, desk 2
  B.put(-5.65, BZ + 0.22, 0, P.bookcase, { w: 1.0, h: 2.1, pal: 'grey', seed: 6 });
  const deskAt = (x, z, ry, kinds, seed, chair = null) => {
    B.put(x, z, ry, P.desk, { w: 1.5, d: 0.75, metal: MAT.plates(teal, 0.7), leather: '#1e3a38' });
    k.at(x, 0.78, z, ry, () => {
      kinds.forEach((kd, i) => k.at((i - (kinds.length - 1) / 2) * 0.62, 0, -0.12, 0, () => P.monitor(k, { kind: kd, w: 0.44, h: 0.32 })));
      P.papers(k, 0.45, 0, 0.18, 3, seed, 'project');
      P.papers(k, -0.5, 0, 0.2, 2, seed + 1, 'form');
      k.add(lathe([[0.001, 0], [0.04, 0], [0.045, 0.1], [0.04, 0.1], [0.035, 0.01], [0.001, 0.01]], 10), MAT.flat('#e8d8b0', 0.4), -0.15, 0, 0.22);
    });
    if (chair) B.put(chair[0], chair[1], chair[2], P.officeChair, { color: '#2e4a48' }, { noStand: true });
    cover(x, z, 0.8);
  };
  deskAt(-3.6, BZ + 0.45, 0, ['text', 'wave'], 1, [-3.5, BZ + 1.28, Math.PI - 0.3]);
  B.put(-2.38, BZ + 0.4, 0, P.pottedPlant, { s: 1.15, potColor: '#4a5a6a' });
  const lk2 = -1.25;
  B.put(lk2, BZ + 0.28, 0, P.locker, { w: 0.9, d: 0.5, h: 1.95 });
  R.searches.push({ id: 'locker2', ...B.world(lk2, BZ + 1.15), r: 1.3 });
  B.put(-0.05, BZ + 0.45, 0.1, P.cargoCrate, { w: 0.8, h: 0.75, d: 0.8 });
  k.at(-0.05, 0.75, BZ + 0.45, -0.15, () => P.cargoCrate(k, { w: 0.62, h: 0.6, d: 0.62, color: '#5f8068' }));
  B.col(-0.05, BZ + 0.45, 0.42, 0.42, 1.35, { noStand: true });
  cover(-0.05, BZ + 0.45, 0.6);
  deskAt(1.65, BZ + 0.45, 0, ['bars', 'radar'], 3, [1.75, BZ + 1.28, Math.PI + 0.25]);

  // --- crate stack inside the door: hides the entrance from the room
  const c2x = 3.4, c2z = BZ + 1.65;
  B.put(c2x, c2z, 0.05, P.cargoCrate, { w: 0.95, h: 0.85, d: 0.85 });
  k.at(c2x + 0.05, 0.85, c2z, -0.1, () => P.cargoCrate(k, { w: 0.75, h: 0.7, d: 0.75, color: '#5f8068' }));
  B.col(c2x, c2z, 0.48, 0.44, 1.55, { noStand: true });
  B.put(c2x + 0.35, c2z + 0.85, 0, P.barrel, { r: 0.28, h: 0.8, pal: 'grey' });
  B.giver('barrel', c2x + 0.35, c2z + 0.85, ['life', 'magic'], 1, { r: 1.0, top: 0.9 });
  cover(c2x, c2z, 0.7);
  B.put(6.0, BZ + 0.45, 0, P.pottedPlant, { kind: 'spiky', s: 1.2, potColor: '#4a5a6a' });

  // --- left wall: filing cabinets, crates, locker 1, desk 3, plant
  for (let i = 0; i < 2; i++) B.put(LX + 0.33, -3.55 + i * 0.5, Math.PI / 2, P.filingCabinet, { color: '#5a7a76', h: 1.32 });
  cover(LX + 0.4, -3.3, 0.6);
  B.put(LX + 0.5, -1.95, 0.08, P.cargoCrate, { w: 0.85, h: 0.8, d: 0.85 });
  k.at(LX + 0.48, 0.8, -1.95, 0.25, () => P.cargoCrate(k, { w: 0.65, h: 0.62, d: 0.65, color: '#5f8068' }));
  B.col(LX + 0.5, -1.95, 0.45, 0.45, 1.42, { noStand: true });
  cover(LX + 0.5, -1.95, 0.6);
  const lk1 = -0.35;
  B.put(LX + 0.28, lk1, Math.PI / 2, P.locker, { w: 0.9, d: 0.5, h: 1.95 });
  R.searches.push({ id: 'locker1', ...B.world(LX + 1.15, lk1), r: 1.3 });
  deskAt(LX + 0.42, 1.75, Math.PI / 2, ['map'], 5, [LX + 1.25, 1.65, -Math.PI / 2 + 0.3]);
  B.put(LX + 0.45, 3.35, 0, P.pottedPlant, { s: 1.2, potColor: '#4a5a6a' });
  B.put(LX + 0.55, 4.4, 0.2, P.cargoCrate, { w: 0.8, h: 0.7, d: 0.8 });
  B.giver('crate', LX + 0.55, 4.4, ['money', 'life', 'magic'], 4, { r: 1.1, top: 0.8 });

  // --- centre: the blueprint table with the hologram of the planet's shell
  const tX = -1.0, tZ = 0.2;
  const fp = B.put(tX, tZ, 0, P.holoTable, { w: 2.2, d: 1.3 });
  for (let i = 0; i < 3; i++) k.add(cyl(0.035, 0.035, 0.7, 10), MAT.flat(['#d8e4f0', '#c8d8ec'][i % 2], 0.9), tX + 0.75, 0.95 + i * 0.07, tZ + 0.45 - i * 0.04, 0.3 + i * 0.2, { rz: Math.PI / 2 });
  cover(tX, tZ, 1.1);
  B.put(1.25, -1.45, 0, P.pottedPlant, { kind: 'spiky', s: 1.1, potColor: '#4a5a6a' });
  B.put(-2.8, 1.95, 0, P.pottedPlant, { s: 1.15, potColor: '#4a5a6a' });
  B.put(1.3, 1.95, 0.3, P.cargoCrate, { w: 0.65, h: 0.6, d: 0.65 });
  cover(1.25, -1.45, 0.45); cover(-2.8, 1.95, 0.45); cover(1.3, 1.95, 0.45);

  // --- east strip: a double desk island, locker 3 with crate cover
  B.put(3.82, 0, -Math.PI / 2, P.desk, { w: 1.3, d: 0.7, metal: MAT.plates(teal, 0.7), leather: '#1e3a38' });
  B.put(4.52, 0, Math.PI / 2, P.desk, { w: 1.3, d: 0.7, metal: MAT.plates(teal, 0.7), leather: '#1e3a38' });
  k.at(3.95, 0.78, 0.25, -Math.PI / 2, () => P.monitor(k, { kind: 'shaft', w: 0.44, h: 0.32 }));
  k.at(4.4, 0.78, -0.25, Math.PI / 2, () => P.monitor(k, { kind: 'text', w: 0.44, h: 0.32 }));
  P.papers(k, 3.85, 0.78, -0.35, 3, 11, 'project');
  P.ledger(k, 4.5, 0.78, 0.35, 0.3, '#1e3a38');
  B.put(3.05, -0.2, Math.PI / 2 + 0.3, P.officeChair, { color: '#2e4a48' }, { noStand: true });
  cover(4.17, 0, 0.9);
  const lk3x = 4.75, lk3z = 2.5;
  B.put(lk3x, lk3z, 0, P.locker, { w: 0.9, d: 0.5, h: 1.95 });
  R.searches.push({ id: 'locker3', ...B.world(lk3x, lk3z + 0.9), r: 1.3 });
  B.put(3.55, 2.3, 0.15, P.cargoCrate, { w: 0.75, h: 0.75, d: 0.75 });
  k.at(3.55, 0.75, 2.3, -0.2, () => P.cargoCrate(k, { w: 0.58, h: 0.55, d: 0.58, color: '#5f8068' }));
  B.col(3.55, 2.3, 0.4, 0.4, 1.3, { noStand: true });
  B.put(3.5, 3.5, -0.1, P.cargoCrate, { w: 0.8, h: 0.8, d: 0.8 });
  k.at(3.5, 0.8, 3.5, 0.2, () => P.cargoCrate(k, { w: 0.6, h: 0.6, d: 0.6, color: '#5f8068' }));
  B.col(3.5, 3.5, 0.42, 0.42, 1.4, { noStand: true });
  cover(3.55, 2.3, 0.55); cover(3.5, 3.5, 0.6);

  // --- the near side: low crates and a plant
  B.put(-2.2, 4.35, 0.1, P.cargoCrate, { w: 0.9, h: 0.75, d: 0.8 });
  B.put(0.7, 4.45, 0, P.pottedPlant, { s: 1.1, potColor: '#4a5a6a' });
  B.put(5.9, 4.4, 0, P.barrel, { r: 0.3, h: 0.85, pal: 'grey' });
  B.giver('barrel2', 5.9, 4.4, ['money'], 3, { r: 1.0, top: 0.95 });
  cover(-2.2, 4.35, 0.6);

  k.at(tX, 0, tZ, 0, () => P.rug(k, 4.4, 3.0, ['#2e5e5a', '#d9a94a', '#5fb8b0', '#e8f0e0', '#14302e'], 21));
  B.put(-4.5, 4.5, Math.PI, P.bench, { w: 1.4, pal: 'grey', noCol: true });
  B.col(-4.5, 4.5, 0.7, 0.2, 0.7, { noStand: true, seeThrough: true });
  // --- hanging industrial lamps and light
  // (ROOM-LIGHT, the user 5.11: "the room is too bright, it doesn't make sense with a lamp". No window: the island's
  //  daylight fill is cut to about a third (R.indoor, environment.js setInterior), so the light is the room's own: a pool under
  //  each hanging lamp, the hologram's cyan over the table, a small cyan wash round each of the four sconces, and the
  //  daylight that comes in at the open door. Every lamp now hangs where a light is; the corner light with no lamp is gone.
  //  It also answers the cloud's own note of 5.11, "Zoé's scene is too brightly lit": the office after hours.)
  R.indoor = { sun: 0.22, hemi: 0.42 };
  // (LIGHTING-SPEC, P166 ?light=new: after hours the overhead lamps are turned down to a night glow; the desk lamps,
  //  the hologram, the screens, the dado's cyan strip and the guard's torch light the room: officeAfterHours below)
  const AH = LS.on;
  for (const [x, z] of [[-3.4, -2.2], [2.4, 1.2]]) {
    k.at(x, 0, z, 0, () => P.hangingLamp(k, 2.55, H + 0.2, { shade: '#3f8a86' }));
    B.light('#f4ecdc', AH ? 3.5 : 22, AH ? 5 : 6.5, x, 2.45, z);
  }
  const holoLight = B.light('#5ff4ff', AH ? 6 : 5, 6, tX, 1.9, tZ);
  B.light('#fff2dc', 3.2, 4.5, doorX, 1.7, BZ + 0.7);   // (daylight in at the door)
  for (const x of [-1.92, 3.2]) B.light('#bff6ff', AH ? 1.4 : 2.4, 3.4, x, 2.2, BZ + 0.35);
  for (const z of [-1.2, 3.0]) B.light('#bff6ff', AH ? 1.4 : 2.4, 3.4, LX + 0.35, 2.2, z);
  if (AH) officeAfterHours(B, { H, LX, BZ, doorX, tX, tZ });
  R.updaters.push((dt, tt) => {
    fp.holo.rotation.y = tt * 0.4;
    fp.shell.rotation.x = Math.sin(tt * 0.3) * 0.15;
    fp.core.scale.setScalar(1 + Math.sin(tt * 3) * 0.12);
    holoLight.intensity = holoLight.userData.base * (0.85 + Math.sin(tt * 3) * 0.15);
  });

  // the guard's loop around the blueprint table (world coords)
  R.patrol = [[-3.6, -2.5], [2.3, -2.5], [2.3, 2.9], [-0.6, 3.1], [-3.6, 2.9]].map(([x, z]) => [B.cx + x, B.cz + z]);
  return B.finish();
}

// LIGHTING-SPEC (P166, the user 28.11: "Zoé's MINI-MISSION … darker: after hours"; ?light=new only): a lamp on each
// desk (a warm pool on the desk and the floor before it: where she can be seen), soft authored pools under them, the
// hologram's cyan round the table and the open door's daylight on the tiles, so the room reads at Low's 2 real lamps
// too; the dark between the desks is where she sneaks. The guard's torch: a lamp marker the lighting controller moves to
// where his beam ends (engine/lightspec.js torch), first in the light pool (lsPri). No collider or prompt changes.
function officeAfterHours(B, { LX, BZ, doorX, tX, tZ }) {
  const k = B.k, R = B.room, pools = [];
  // (each clear of its desk's monitors: their cases are 0.52 m wide round x = ±0.31 on the two-screen desks; iry turns
  //  the lamp so its shade runs front to back where the desk's end is narrow)
  const lamp = (x, z, ry, lx, lz, iry = 0) => {
    k.at(x, 0.78, z, ry, () => k.at(lx, 0, lz, iry, () => P.deskLamp(k, { shade: '#2f8a6a' })));
    const c = Math.cos(ry), s = Math.sin(ry), wx = x + lx * c + (lz + 0.12) * s, wz = z - lx * s + (lz + 0.12) * c;
    B.light('#ffcf8c', 4.2, 3.6, wx, 1.25, wz);
    // the floor's pool: before the desk (where the chair stands), a little off the lamp's side
    const fx = x + (lx * 0.5) * c + 0.75 * s, fz = z - (lx * 0.5) * s + 0.75 * c;
    pools.push({ x: fx, z: fz, w: 2.3, d: 1.9, rot: ry, col: '#ffc884', k: 0.42 });
  };
  lamp(-3.6, BZ + 0.45, 0, 0.655, 0.1, Math.PI / 2);    // desk 1 (back wall)
  lamp(1.65, BZ + 0.45, 0, -0.655, 0.1, Math.PI / 2);   // desk 2 (back wall), the lamp towards locker 2
  lamp(LX + 0.42, 1.75, Math.PI / 2, -0.55, -0.2);       // desk 3 (west wall)
  lamp(3.82, 0, -Math.PI / 2, -0.55, -0.18, Math.PI / 2);   // the east desk island (clear of its shaft monitor)
  pools.push({ x: tX, z: tZ, y: 0.02, w: 4.0, d: 3.2, col: '#5fe8f0', k: 0.3 });               // the hologram's cyan round the table (over the rug)
  pools.push({ x: doorX, z: BZ + 1.2, w: 1.5, d: 2.0, rect: true, col: '#fff0d8', k: 0.32 });    // the yard's daylight in at the open door
  for (const [x, z] of [[-3.4, -2.2], [2.4, 1.2]]) pools.push({ x, z, w: 2.0, col: '#f4e2c0', k: 0.12 });   // the overheads' night glow
  lightPools(B.group, pools);
  const torch = B.light('#ffe2a0', 0, 3.8, 0, 1, 0);
  torch.userData.lsOn = 4.5; torch.userData.lsPri = true;
  R.lsTorch = torch;
}

// ------------------------------------------------------------------ the station's control room
function buildControl(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'control', 1400, 0);
  const R = B.room, k = B.k;
  const W = 12, D = 9, H = 3.6, t = 0.5;
  R.view = 11.8;   // (G1-QUEST #21: 13.6 showed the whole room small in the middle of the screen; closer, the camera follows him more)
  R.follow = 0.5;
  const doorX = 4.3, winX = -1.6, winW = 3.8, winY = 0.8, winH = 2.2;
  const brass = MAT.brass(), teal = '#3f8a86';
  B.shell({
    W, D, H, t, slabH: 0.8,
    // (WORLD-ART-7: a pale sand-and-umber checker floor, so the lavender plate walls and teal dado stand off it)
    floor: MAT.tiles('#c8bca0', '#8a7a60', '#4a4234', true, 4), slab: MAT.rubble('slate'), rimMat: MAT.stone('blue', 1.4),
    body: MAT.plates('#8d8a9c', 1), low: MAT.plates(teal, 1), dado: 1.1, rail: brass, cap: MAT.iron(), beam: brass,
    posts: MAT.iron(), postsAt: (len) => (len === W + 2 * t ? [-5.9, 1.15, 3.3, 5.92].map((x) => x + W / 2 + t) : [-4.42, -1.9, 1.2, 3.0].map((z) => D / 2 + t - z)),
    back: [
      { kind: 'hatch', at: winX, w: winW, h: winH, y0: winY },
      { kind: 'door', at: doorX, w: 1.3, h: 2.4, y0: 0, frame: MAT.iron(), view: outsideView('station'), sill: MAT.stone('slate', 1) },   // (DOOR-VIEW)
    ],
  });
  const BZ = -D / 2, LX = -W / 2;
  R.exits.push({ ...B.world(doorX, BZ + 0.45), r: 0.75, to: 'outdoor-control' });
  R.spawn = { ...B.world(doorX, BZ + 1.5), a: 0 };

  // --- the viewport onto the bore shaft: riveted brass frame, mullions, glass
  const fw = 0.2;
  k.at(winX, 0, BZ, 0, () => {
    const x0 = -winW / 2, x1 = winW / 2, y0 = winY, y1 = winY + winH;
    k.add(rbox(winW + 2 * fw, fw, 0.16, 0.05), brass, 0, y1 + fw / 2 - 0.02, 0.06);
    k.add(rbox(winW + 2 * fw + 0.1, fw + 0.04, 0.2, 0.05), brass, 0, y0 - fw / 2 + 0.02, 0.08);
    for (const x of [x0 - fw / 2 + 0.02, x1 + fw / 2 - 0.02]) k.add(rbox(fw, winH + 2 * fw, 0.16, 0.05), brass, x, (y0 + y1) / 2, 0.06);
    for (let i = 0; i <= 12; i++) { const x = x0 - 0.1 + i * ((winW + 0.2) / 12); for (const y of [y0 - 0.1, y1 + 0.1]) k.add(sphere(0.022, 6, 4), MAT.iron(), x, y, 0.15); }
    for (let i = 0; i <= 6; i++) for (const x of [x0 - 0.1, x1 + 0.1]) k.add(sphere(0.022, 6, 4), MAT.iron(), x, y0 + i * (winH / 6), 0.15);
    for (const x of [-winW / 6, winW / 6]) { k.add(rbox(0.08, winH, 0.1, 0.02), MAT.iron(), x * 1.5, (y0 + y1) / 2, -0.12); }
    k.add(rbox(winW, 0.07, 0.1, 0.02), MAT.iron(), 0, y0 + winH * 0.62, -0.12);
    for (const s of [-1, 1]) k.add(new THREE.BoxGeometry(0.04, winH, t), MAT.iron(), s * (winW / 2 - 0.02), (y0 + y1) / 2, -t / 2);
    k.add(new THREE.BoxGeometry(winW, 0.04, t), MAT.iron(), 0, y1 - 0.02, -t / 2);
    k.add(new THREE.BoxGeometry(winW, 0.04, t), MAT.iron(), 0, y0 + 0.02, -t / 2);
    k.add(plane(winW, winH), MAT.glass('#a8f4ff', 0.1), 0, (y0 + y1) / 2, -0.17);
  });
  // the shaft itself, built behind the wall and trimmed to what the iso camera
  // can see through the glass (the camera looks down ~0.93 m per metre of depth)
  const shaftTex = P.canvasTex(256, 512, (x, Wd, Hd) => {
    const g = x.createLinearGradient(0, 0, 0, Hd); g.addColorStop(0, '#0e2e36'); g.addColorStop(1, '#0a4a58'); x.fillStyle = g; x.fillRect(0, 0, Wd, Hd);
    for (let i = 0; i < 260; i++) { x.fillStyle = `rgba(${20 + (i * 37) % 40},${70 + (i * 13) % 60},${90 + (i * 7) % 60},0.5)`; x.fillRect((i * 97) % Wd, (i * 61) % Hd, 18 + (i % 5) * 6, 10 + (i % 3) * 5); }
    for (let y = 16; y < Hd; y += 64) { const gg = x.createLinearGradient(0, y - 8, 0, y + 8); gg.addColorStop(0, 'rgba(95,244,255,0)'); gg.addColorStop(0.5, 'rgba(180,255,255,0.95)'); gg.addColorStop(1, 'rgba(95,244,255,0)'); x.fillStyle = gg; x.fillRect(0, y - 8, Wd, 16); }
    for (let xx = 0; xx < Wd; xx += 64) { x.fillStyle = 'rgba(95,244,255,0.35)'; x.fillRect(xx, 0, 3, Hd); x.fillStyle = 'rgba(0,0,0,0.4)'; x.fillRect(xx + 3, 0, 4, Hd); }
  });
  shaftTex.wrapS = shaftTex.wrapT = THREE.RepeatWrapping; shaftTex.repeat.set(5, 4);
  const shaftMat = new THREE.MeshStandardMaterial({ map: shaftTex, emissive: '#ffffff', emissiveMap: shaftTex, emissiveIntensity: 1.0, roughness: 0.6, side: THREE.BackSide });
  const sx = winX - 3.0, sz = BZ - t - 3.1, sr = 3.1, outer = BZ - t;
  // keep every vertex inside the band seen through the glass: above it the wall
  // would not hide it, below it the camera would see it under the room's slab
  const clampTop = (geo, cap) => { const p = geo.attributes.position; for (let i = 0; i < p.count; i++) { const d = outer - (p.getZ(i) + sz), hi = Math.min(cap, 3.05 - 0.93 * d), lo = -0.75 - 0.93 * d; p.setY(i, Math.max(lo, Math.min(hi, p.getY(i)))); } p.needsUpdate = true; geo.computeVertexNormals(); };
  const shaftGeo = new THREE.CylinderGeometry(sr, sr, 18, 40, 24, true); shaftGeo.translate(0, -7, 0); clampTop(shaftGeo, 2.6);
  const shaft = new THREE.Mesh(shaftGeo, shaftMat); shaft.position.set(sx, 0, sz); B.group.add(shaft);
  const beamMat = new THREE.MeshBasicMaterial({ color: '#7ff8ff', transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  const beamGeo = new THREE.CylinderGeometry(0.55, 0.9, 16, 20, 16, true); beamGeo.translate(0, -7, 0); clampTop(beamGeo, 2);
  const beam = new THREE.Mesh(beamGeo, beamMat); beam.position.set(sx, 0, sz); B.group.add(beam);
  const coreGeo = new THREE.CylinderGeometry(0.16, 0.16, 16, 10, 16, true); coreGeo.translate(0, -7, 0); clampTop(coreGeo, 2);
  const core = new THREE.Mesh(coreGeo, new THREE.MeshBasicMaterial({ color: '#e8ffff' })); core.position.set(sx, 0, sz); B.group.add(core);
  const shaftLight = B.light('#5ff4ff', 14, 11, winX, 1.9, BZ + 0.9);

  // --- brass railing and hazard strip before the viewport
  const rz = BZ + 0.75, rx0 = winX - winW / 2 - 0.1, rx1 = winX + winW / 2 + 0.1;
  P.railing(k, [[rx0, BZ + 0.05], [rx0, rz], [rx1, rz], [rx1, BZ + 0.05]], { h: 1.0 });
  B.col((rx0 + rx1) / 2, BZ + 0.4, (rx1 - rx0) / 2 + 0.05, 0.4, 1.0, { noStand: true, seeThrough: true });
  k.add(plane(rx1 - rx0 + 0.4, 0.28), MAT.hazard(), (rx0 + rx1) / 2, 0.006, rz + 0.25, 0, { rx: -Math.PI / 2 });
  k.add(plane(rx1 - rx0 - 0.1, 0.62), MAT.tread('#8d8a9c'), (rx0 + rx1) / 2, 0.005, BZ + 0.38, 0, { rx: -Math.PI / 2 });

  // --- Vesk's main console: a curved bank facing the viewport
  const cz = BZ + 1.85;
  B.put(winX, cz, 0, P.console_, { w: 2.0, kinds: ['shaft', 'wave'], levers: 3 });
  const wing = 1.2, wa = 0.45;
  B.put(winX - 1.0 - Math.cos(wa) * wing / 2, cz + Math.sin(wa) * wing / 2, wa, P.console_, { w: wing, kinds: ['bars'], levers: 2 });
  B.put(winX + 1.0 + Math.cos(wa) * wing / 2, cz + Math.sin(wa) * wing / 2, -wa, P.console_, { w: wing, kinds: ['radar'], levers: 1 });
  k.add(pipe([[winX - 0.6, 0.02, cz - 0.42], [winX - 0.6, 0.02, BZ + 0.85], [winX - 2.4, 0.02, BZ + 0.85]], 0.03, 0.15, 6), MAT.flat('#1a1a1a', 0.6), 0, 0, 0);

  // --- left wall: the worker's console, an instrument rack, a big valve
  B.put(LX + 0.45, -0.4, Math.PI / 2, P.console_, { w: 2.0, kinds: ['text', 'map'], levers: 2 });
  k.add(pipe([[LX + 0.12, 3.1, -0.9], [LX + 0.12, 1.7, -0.9], [LX + 0.2, 1.62, -0.9]], 0.035, 0.1, 6), MAT.flat('#1a1a1a', 0.6), 0, 0, 0);
  k.add(pipe([[LX + 0.12, 3.1, 0.1], [LX + 0.12, 1.7, 0.1], [LX + 0.2, 1.62, 0.1]], 0.03, 0.1, 6), MAT.flat('#a8302a', 0.6), 0, 0, 0);
  B.put(LX + 0.27, 2.2, Math.PI / 2, P.instrumentRack, { w: 1.3, kind: 'bars' });
  P.pipeline(k, [[LX + 0.25, 0, 3.75], [LX + 0.25, 2.3, 3.75], [LX, 2.3, 3.75]], 0.1, MAT.paint(teal, 0.45), brass);
  k.at(LX + 0.37, 1.25, 3.75, Math.PI / 2, () => P.valveWheel(k, { r: 0.24, color: '#c8302a' }));
  k.at(LX + 0.05, 1.8, 3.2, Math.PI / 2, () => P.gauge(k, { r: 0.14, v: 0.82 }));
  B.ccol(LX + 0.25, 3.75, 0.2, 2.4);

  // --- back wall right of the viewport: instrument rack and fuse cabinet
  B.put(1.35, BZ + 0.27, 0, P.instrumentRack, { w: 1.2, kind: 'shaft' });
  B.put(2.75, BZ + 0.25, 0, P.locker, { w: 0.85, d: 0.45, h: 2.0, color: '#5a5a6e', doors: 1 });

  // --- cable trays along the top of both walls
  k.at(0, 3.12, BZ, 0, () => P.cableTray(k, W - 0.2));
  k.at(LX, 3.12, 0.1, Math.PI / 2, () => P.cableTray(k, D - 0.4));

  // --- the map table and the rest of the floor
  B.put(1.9, 1.3, -0.15, P.mapTable, { w: 1.7, d: 1.05 });
  k.at(1.9, 0, 1.3, 0, () => P.hangingLamp(k, 2.4, H + 0.2, { shade: '#3f8a86' }));
  k.at(-3.0, 0, 2.3, 0, () => P.rug(k, 2.4, 1.6, ['#2e4a48', '#d9a94a', '#5ff4ff', '#e8f4ff', '#14201e'], 13));
  B.put(-3.0, 2.1, 0, P.desk, { w: 1.4, d: 0.72, metal: MAT.plates(teal, 0.7), leather: '#1e3a38' });
  k.at(-3.0, 0.78, 2.1, 0, () => { k.at(-0.3, 0, -0.1, 0, () => P.monitor(k, { kind: 'wave', w: 0.42, h: 0.3 })); P.papers(k, 0.35, 0, 0.1, 4, 21, 'project'); P.ledger(k, 0.3, 0.01, -0.12, 0.2, '#1e3a38'); });
  B.put(-2.85, 2.85, Math.PI - 0.4, P.officeChair, { color: '#2e4a48' }, { noStand: true });
  k.at(-1.75, 0, 0.1, 0, () => P.glowGrate(k, 4.3, 0.55));
  B.put(3.4, 3.5, 0, P.pressureTank, { l: 1.6, r: 0.42 });
  for (const [x, z, s] of [[5.45, 2.6, 0.85], [5.5, 3.65, 0.7]]) B.put(x, z, 0.2 + x, P.cargoCrate, { w: s, h: s * 0.9, d: s });
  B.put(4.85, 4.25, 0, P.barrel, { r: 0.3, h: 0.85, pal: 'grey' });
  B.giver('barrel', 4.85, 4.25, ['money', 'life', 'magic'], 2, { r: 1.0, top: 0.95 });
  k.at(winX, 0, cz + 0.4, 0, () => P.hangingLamp(k, 2.6, H + 0.2, { shade: '#3f8a86' }));
  // cable spool lying on its side, toolbox
  k.at(-4.6, 0, 3.6, 0.6, () => {
    for (const s of [-1, 1]) k.add(cyl(0.42, 0.42, 0.05, 20), MAT.wood('grey'), s * 0.22, 0.42, 0, 0, { rz: Math.PI / 2 });
    k.add(cyl(0.3, 0.3, 0.42, 16), MAT.flat('#1a1a1a', 0.6), 0, 0.42, 0, 0, { rz: Math.PI / 2 });
  });
  B.ccol(-4.6, 3.6, 0.45, 0.85, { noStand: true });
  k.at(-0.8, 0, 3.7, -0.3, () => { k.add(rbox(0.5, 0.22, 0.24, 0.02), MAT.paint('#c8302a', 0.45), 0, 0.11, 0); k.add(pipe([[-0.15, 0.22, 0], [-0.12, 0.3, 0], [0.12, 0.3, 0], [0.15, 0.22, 0]], 0.012, 0.03, 5), MAT.iron(), 0, 0, 0); });
  B.col(-0.8, 3.7, 0.28, 0.16, 0.3, { noStand: true, seeThrough: true, rot: -0.3 });

  B.light('#ffe8c8', 7, 10, 1.6, 2.6, 1.0);
  B.light('#9ff4ff', 2.5, 4.5, LX + 1.2, 1.6, -0.4);
  B.light('#fff2dc', 2.6, 4.5, doorX, 1.7, BZ + 0.7);   // (DOOR-VIEW: daylight in at the door, out to the yard)
  // (ROOM-LIGHT: no window on daylight, the big hatch looks into the shaft: the island's sun and sky fill brought down so
  //  the shaft's cyan and the hanging lamps light the room, as in the project office; a little more fill kept than there)
  R.indoor = { sun: 0.4, hemi: 0.6 };
  const screens = ['shaft', 'wave', 'bars', 'radar', 'text', 'map'].map((kd) => MAT.screen(P.CANV.screen(kd)));
  R.updaters.push((dt, tt) => {
    shaftTex.offset.y = (tt * 0.12) % 1;
    const p = 0.85 + Math.sin(tt * 2.2) * 0.12 + Math.sin(tt * 7.3) * 0.04;
    shaftMat.emissiveIntensity = p;
    beamMat.opacity = 0.28 + Math.sin(tt * 3.1) * 0.08;
    shaftLight.intensity = shaftLight.userData.base * p;
    screens.forEach((m, i) => { m.emissiveIntensity = 1.3 * (0.92 + Math.sin(tt * (5 + i) + i) * 0.06); });
  });

  R.npcSpots = { vesk: { ...B.world(winX, cz + 0.85), a: Math.PI }, worker: { ...B.world(LX + 1.35, -0.4), a: -Math.PI / 2 } };
  return B.finish();
}

// sagging cable between two points (a little catenary), as pipe points
export const sag = (a, b, s, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n; return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t - s * 4 * t * (1 - t), a[2] + (b[2] - a[2]) * t]; });
// same material, drawn from both sides (thin shells seen from inside and out)
export const twoSided = (m) => M('ds' + m.uuid, () => { const c = m.clone(); c.side = THREE.DoubleSide; return c; });
// soft additive glow sprite
const glowTex = () => M('glowtex', () => canvasTex(128, 128, (x, W) => { const g = x.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,240,200,0.6)'); g.addColorStop(1, 'rgba(255,220,160,0)'); x.fillStyle = g; x.fillRect(0, 0, W, W); }));
export function glowSprite(color, size, opacity = 0.8) {
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(), color, transparent: true, opacity, blending: THREE.AdditiveBlending, depthWrite: false }));
  s.scale.setScalar(size);
  return s;
}

// ------------------------------------------------------------------ Baldino's workshop (Zeelich)
// Esmer house: lilac plaster under a vaulted ceiling springing from the walls, round windows, brass and
// wood; crammed with the old inventor's projects. The override key is assembled at the workbench. Years of
// his work (the relay table, the old hoist, the mended fan, the tea experiment, Ilo's perch): workshoplife.js.
function buildWorkshop(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'workshop', 1500, 0);
  const R = B.room, k = B.k;
  const W = 8, D = 7, H = 3.4, t = 0.4;
  R.view = 10.9;
  R.follow = 0.22;
  const doorX = 2.75, benchX = -0.9;
  const wood = MAT.wood('dark'), brass = MAT.brass(), lilac = MAT.plaster('#e4d8ee'), capM = MAT.plaster('#cbb6df');
  const zv = outsideView('zeelich');
  const round = (at, yc, r) => ({ kind: 'round', at, r, w: 2 * r + 0.12, h: 2 * r + 0.12, y0: yc - r - 0.06, view: zv });
  B.shell({
    W, D, H, t,
    floor: MAT.planks('dark'), slab: MAT.rubble('grey'), rimMat: MAT.stone('sand', 1.4),
    body: lilac, low: MAT.wainscot('lav'), dado: 0.95, rail: wood, cap: capM, beam: wood,
    posts: wood, postsAt: (L) => [0.48, L - 0.48],
    back: [
      { kind: 'door', at: doorX, w: 1.2, h: 2.3, y0: 0, leaf: MAT.wood('red'), leafAngle: 1.95, view: zv, frame: wood },
      round(benchX, 2.58, 0.38),
    ],
    left: [round(-1.25, 2.86, 0.28), round(2.45, 2.02, 0.46)],
  });
  const BZ = -D / 2, LX = -W / 2;
  R.exits.push({ ...B.world(doorX, BZ + 0.45), r: 0.75, to: 'zeelich-workshop' });
  R.spawn = { ...B.world(doorX, BZ + 1.55), a: 0 };

  // --- the vault springing from the two far walls: a curved cove, brass ribs, a plaster rim
  const c = 0.95, T = 0.9, th = 0.08, vault = twoSided(MAT.plaster('#efe7f6'));
  const cove = (sx) => (s) => {
    const N = 10;
    for (let i = 0; i <= N; i++) { const a = (T * i) / N, px = sx * (c - c * Math.cos(a)), py = c * Math.sin(a); if (i) s.lineTo(px, py); else s.moveTo(px, py); }
    for (let i = N; i >= 0; i--) { const a = (T * i) / N; s.lineTo(sx * (c - (c + th) * Math.cos(a)), (c + th) * Math.sin(a)); }
  };
  k.add(slab('wcoveL', cove(1), D, 0), vault, LX, H, 0);
  k.add(slab('wcoveB', cove(-1), W, 0), vault, 0, H, BZ, Math.PI / 2);
  const ci = c * (1 - Math.cos(T)), cyT = H + c * Math.sin(T);
  k.add(rbox(0.16, 0.09, D, 0.035), capM, LX + ci + 0.03, cyT + 0.02, 0);
  k.add(rbox(W, 0.09, 0.16, 0.035), capM, 0, cyT + 0.02, BZ + ci + 0.03);
  for (const x of [-2.6, 0.75, 2.0, 3.55]) k.add(torus(c - 0.02, 0.03, 5, 12, T), brass, x, H, BZ + c, -Math.PI / 2, { rz: Math.PI - T });
  for (const z of [-2.45, 0.0, 1.35, 3.3]) k.add(torus(c - 0.02, 0.03, 5, 12, T), brass, LX + c, H, z, 0, { rz: Math.PI - T });

  // --- the pot-bellied stove in the corner, tiled heat shield, stovepipe into the wall, coal scuttle
  const stX = -3.25, stZ = -2.75;
  B.put(stX, stZ, Math.PI / 4, P.potStove, {});
  const tiles = MAT.tiles('#7a5aa0', '#efe6d6', '#cfc4b4', true, 6);
  k.add(rbox(1.3, 1.6, 0.04, 0.01), tiles, -3.35, 0.9, BZ + 0.05);
  k.add(rbox(0.04, 1.6, 1.25, 0.01), tiles, LX + 0.05, 0.9, -2.88);
  k.add(rbox(1.36, 0.05, 0.08, 0.015), brass, -3.35, 1.72, BZ + 0.06);
  k.add(rbox(0.08, 0.05, 1.3, 0.015), brass, LX + 0.06, 1.72, -2.88);
  k.add(pipe([[stX, 1.2, stZ], [stX, 2.45, stZ], [stX, 2.75, BZ - 0.1]], 0.08, 0.25, 12), MAT.iron(), 0, 0, 0);
  k.add(torus(0.1, 0.015, 5, 16), brass, stX, 1.9, stZ, 0, { rx: Math.PI / 2 });
  k.add(torus(0.12, 0.02, 5, 16), MAT.iron(), stX, 2.74, BZ + 0.02);
  k.add(cyl(0.008, 0.008, 0.2, 4), brass, stX, 1.7, stZ, 0, { rz: Math.PI / 2 });
  k.at(-2.5, 0, BZ + 0.35, 0.4, () => {
    k.add(lathe([[0.001, 0], [0.15, 0], [0.17, 0.26], [0.2, 0.3], [0.14, 0.33], [0.001, 0.05]], 14), MAT.copper(), 0, 0, 0);
    for (let i = 0; i < 6; i++) k.add(sphere(0.05, 6, 4), MAT.flat('#1e1e22', 0.9), Math.cos(i * 1.1) * 0.08, 0.27 + (i % 2) * 0.03, Math.sin(i * 1.1) * 0.08);
  });
  B.ccol(-2.5, BZ + 0.35, 0.2, 0.35, { noStand: true });
  const stoveLight = B.light('#ff8a3a', 3.2, 4.5, stX + 0.6, 0.6, stZ + 0.6);

  // --- the workbench: pegboard of tools above, the round window over it, parts laid out on top
  const bZ = BZ + 0.45;
  B.put(benchX, bZ, 0, P.workbench, { w: 2.4, d: 0.78 });
  k.at(benchX, 1.58, BZ, 0, () => P.toolBoard(k, 2.1, 0.74));
  const by = 0.9;
  k.at(benchX - 0.95, by, bZ - 0.15, 0.5, () => P.deskLamp(k, { shade: '#7a5aa0' }));
  P.hammer(k, benchX - 0.5, by, bZ + 0.2, 0.3);
  P.wrench(k, benchX - 0.15, by, bZ + 0.25, -0.6);
  P.screwdriver(k, benchX + 0.25, by, bZ + 0.22, 1.2);
  P.oilCan(k, benchX + 0.95, by, bZ - 0.2, 0.4);
  for (const [x, z, r, n] of [[0.05, 0.05, 0.09, 14], [0.32, -0.08, 0.06, 10], [0.48, 0.12, 0.045, 8], [-0.35, -0.12, 0.07, 12]]) k.add(P.gearGeo(r, n, 0.016), brass, benchX + x, by + 0.01, bZ + z, 0, { rx: -Math.PI / 2 });
  k.add(plane(0.42, 0.56), MAT.map(P.CANV.plan('key'), 0.9), benchX - 0.15, by + 0.004, bZ - 0.12, 0.15, { rx: -Math.PI / 2 });
  P.bulb(k, benchX + 0.6, by, bZ + 0.18, 1.1);
  k.add(P.helixGeo(0.03, 0.12, 9, 0.005), MAT.copper(), benchX + 0.72, by + 0.03, bZ + 0.05, 0, { rz: Math.PI / 2 });
  k.add(lathe([[0.001, 0], [0.05, 0], [0.055, 0.08], [0.045, 0.1], [0.001, 0.1]], 12), MAT.flat('#f2ead6', 0.35), benchX + 0.5, by, bZ - 0.2);
  // Baldino's stool
  k.at(benchX - 1.35, 0, BZ + 1.05, 0, () => { k.add(lathe([[0.001, 0.6], [0.18, 0.6], [0.19, 0.64], [0.001, 0.66]], 16), MAT.wood('honey'), 0, 0, 0); for (let i = 0; i < 3; i++) k.add(cyl(0.02, 0.025, 0.62, 6), wood, Math.sin(i * 2.09) * 0.12, 0.31, Math.cos(i * 2.09) * 0.12, 0, { rx: Math.cos(i * 2.09) * 0.12, rz: -Math.sin(i * 2.09) * 0.12 }); });
  B.ccol(benchX - 1.35, BZ + 1.05, 0.2, 0.66, { noStand: true, seeThrough: true });

  // --- the radio he talks to Arthur on, its aerial lead up into the vault, plans pinned around it
  const rX = 1.38;
  B.put(rX, BZ + 0.32, 0, P.radioDesk, {});
  B.put(rX - 0.05, BZ + 1.0, Math.PI + 0.15, P.chair, { pal: 'dark', cushion: '#7a5aa0' }, { noStand: true, seeThrough: true });
  k.add(pipe([[rX + 0.2, 1.2, BZ + 0.05], [rX + 0.2, 2.75, BZ + 0.05], [rX + 0.4, H + 0.4, BZ + 0.45]], 0.012, 0.15, 5), MAT.flat('#1a1a1a', 0.6), 0, 0, 0);
  for (const y of [1.6, 2.2]) k.add(torus(0.02, 0.006, 4, 8), MAT.flat('#efe6d6', 0.4), rX + 0.2, y, BZ + 0.04, Math.PI / 2);
  k.at(rX, 1.9, BZ, 0, () => P.pinnedSheet(k, 0.48, 0.64, P.CANV.plan('radio'), 0.04));
  // a spare propeller hung by the door
  k.at(3.68, 1.95, BZ + 0.08, -Math.PI / 2, () => P.propeller(k, 0.55));

  // --- left wall: curio shelves, chalkboard, drafting table under the big round window
  B.put(LX + 0.22, -1.25, Math.PI / 2, P.curioShelf, { w: 1.4, h: 2.2, d: 0.4, seed: 4 });
  k.at(LX, 1.66, 0.62, Math.PI / 2, () => P.chalkboard(k, 1.7, 1.0));
  k.at(LX, 2.62, 0.62, Math.PI / 2, () => P.pinnedSheet(k, 0.42, 0.52, P.CANV.plan('mill'), 0.06));
  B.put(LX + 0.55, 2.45, Math.PI / 2, P.draftingTable, P.CANV.plan('flyer'));

  // --- the floor: the half-built flying machine, the planet model, a coil, crates
  const fX = 1.0, fZ = 1.0;
  const fm = B.put(fX, fZ, 0, P.flyingMachine, {});
  const pk = new Kit(fm.prop); P.propeller(pk, 0.62); pk.flush();
  P.oilCan(k, 2.78, 0, 1.0, 1.2);   // (by the hoist's foot)
  k.at(2.75, 0, 2.95, 0.3, () => { k.add(rbox(0.55, 0.24, 0.26, 0.02), MAT.paint('#3f6a8a', 0.45), 0, 0.12, 0); k.add(pipe([[-0.17, 0.24, 0], [-0.14, 0.33, 0], [0.14, 0.33, 0], [0.17, 0.24, 0]], 0.012, 0.03, 5), MAT.iron(), 0, 0, 0); });
  B.col(2.75, 2.95, 0.3, 0.16, 0.34, { noStand: true, seeThrough: true, rot: 0.3 });
  const gX = -2.35, gZ = 1.05;
  k.at(-1.75, 0, 0.75, 0, () => P.rug(k, 3.0, 2.1, ['#5a3a7a', '#c8a050', '#e0b8e8', '#f4ece0', '#2a1a3a'], 17));
  const globe = B.put(gX, gZ, 0.3, P.shellGlobe, { r: 0.34 });
  B.light('#c8a8ff', 1.6, 2.6, gX + 0.3, globe.cy, gZ + 0.3);
  // a spark coil in the near corner
  const coilX = -3.4, coilZ = 3.0;
  k.at(coilX, 0, coilZ, 0, () => {
    k.add(rbox(0.5, 0.3, 0.5, 0.03), wood, 0, 0.15, 0);
    k.add(rbox(0.54, 0.04, 0.54, 0.015), brass, 0, 0.31, 0);
    k.add(cyl(0.1, 0.1, 0.8, 16), MAT.flat('#e8dcc0', 0.6), 0, 0.73, 0);
    k.add(P.helixGeo(0.105, 0.72, 30, 0.006, 4), MAT.copper(), 0, 0.36, 0);
    k.add(torus(0.13, 0.05, 8, 20), MAT.steel(), 0, 1.18, 0, 0, { rx: Math.PI / 2 });
    k.add(sphere(0.06, 12, 8), MAT.glow('#e0d0ff', '#9a6aff', 1.6), 0, 1.25, 0);
  });
  B.ccol(coilX, coilZ, 0.32, 1.3, { noStand: true });
  const spark = glowSprite('#c8a0ff', 0.7, 0.6); spark.position.set(coilX, 1.26, coilZ); B.group.add(spark);
  B.put(3.55, 2.95, 0, P.barrel, { r: 0.28, h: 0.78, pal: 'red' });
  B.put(3.5, 2.0, 0.2, P.crate, 0.6);
  B.giver('barrel', 3.55, 2.95, ['money'], 4, { r: 1.0, top: 0.9 });
  B.giver('crate', 3.5, 2.0, ['life', 'magic'], 1, { r: 1.0, top: 0.7 });
  k.at(3.5, 0.6, 2.0, -0.3, () => { k.add(P.gearGeo(0.16, 18, 0.03), brass, 0, 0.02, 0, 0, { rx: -Math.PI / 2 }); k.add(P.gearGeo(0.09, 12, 0.025), MAT.copper(), 0.12, 0.05, 0.12, 0, { rx: -Math.PI / 2 }); });

  // --- festoon cables along the walls and the hanging lamps
  k.add(pipe(sag([-3.7, 3.02, BZ + 0.12], [0.2, 3.02, BZ + 0.12], 0.22, 12), 0.012, 0.1, 5), MAT.flat('#1a1a1a', 0.6), 0, 0, 0);
  k.add(pipe(sag([LX + 0.12, 3.0, -3.2], [LX + 0.12, 3.0, 1.0], 0.25, 12), 0.012, 0.1, 5), MAT.flat('#1a1a1a', 0.6), 0, 0, 0);
  for (const [x, z, y] of [[benchX, -2.4, 2.6], [fX, fZ - 0.2, 2.65], [-2.3, 0.4, 2.6]]) k.at(x, 0, z, 0, () => P.hangingLamp(k, y, H + 0.6, { shade: '#8a6a3a' }));
  B.light('#ffcf8a', 7.5, 10, fX, 2.3, fZ - 0.2);
  B.light('#ffd090', 5, 6.5, benchX, 2.1, -2.4);
  B.light('#ffd8a0', 4, 6, -2.3, 2.2, 0.5);
  B.light('#ffdca8', 2.2, 3, benchX - 0.95, 1.2, bZ + 0.1);
  B.light('#eadcff', 2.5, 4.5, LX + 0.9, 2.0, 2.45);
  B.light('#eadcff', 2.2, 4, doorX, 1.7, BZ + 0.9);

  R.updaters.push((dt, tt) => {
    stoveLight.intensity = stoveLight.userData.base * (0.85 + Math.sin(tt * 11) * 0.1 + Math.sin(tt * 7) * 0.05);
    globe.spin.rotation.y = tt * 0.25;
    fm.prop.rotation.x = tt * 0.35;
    spark.material.opacity = 0.35 + 0.3 * Math.max(0, Math.sin(tt * 13) * Math.sin(tt * 3.7));
  });
  const face = (x, z, tx, tz) => ({ ...B.world(x, z), a: Math.atan2(tx - x, tz - z) });
  const bal = [benchX - 0.5, BZ + 1.2];
  R.npcSpots = { baldino: { ...B.world(bal[0], bal[1]), a: 0.3 }, zoe: face(0.15, -1.25, bal[0], bal[1]), twinsen: face(-1.1, -0.45, bal[0], bal[1]) };
  R.searches.push({ id: 'bench', ...B.world(benchX + 0.55, BZ + 1.15), r: 1.0 });
  R.searches.push({ id: 'globe', ...B.world(gX + 0.7, gZ + 0.45), r: 1.1 });
  dressWorkshop(B, R, { glowSprite, H });
  return B.finish();
}

// ------------------------------------------------------------------ the Citadel lighthouse's lamp room
// Round room: the far half is glazed all the way round between an iron dado and a plaster band (sky and
// sea behind, the gallery railing outside), the near half is cut down to a low rim like every interior.
// The big Fresnel lens turns in the middle; the old transmitter Zoe uses stands against the glazing.
function buildLightTop(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'lighttop', 1600, 0);
  const R = B.room, k = B.k;
  const Rr = 3.0, t = 0.3, H = 3.2, sill = 0.95, gTop = 2.62, rimH = 0.5;
  R.view = 9.8;
  R.follow = 0.15;
  const brass = MAT.brass(), ironP = MAT.paint('#2e3a40', 0.45), white = twoSided(MAT.plaster('#eef0ee'));
  const dado = twoSided(MAT.plates('#3f6670', 1)), stone = MAT.stone('sand', 1.4);
  const pol = (phi, r) => [Math.sin(phi) * r, Math.cos(phi) * r];
  const face2 = (a, b, p0, pl, segs = 64) => new THREE.LatheGeometry([new THREE.Vector2(a[0], a[1]), new THREE.Vector2(b[0], b[1])], segs, p0, pl);
  // horizontal ring arc (radius rad) from phi0 to phi1 at height y, around (cx, cz)
  const arc = (rad, tube, phi0, phi1, y, m, cx = 0, cz = 0, o = {}) => k.add(torus(rad, tube, o.rs || 5, o.ts || Math.max(8, Math.round((phi1 - phi0) * 12)), phi1 - phi0), m, cx, y, cz, 0, { rx: Math.PI / 2, rz: Math.PI / 2 - phi1, ...(o.sz ? { sz: o.sz } : {}) });
  const F0 = (3 * Math.PI) / 4, F1 = (7 * Math.PI) / 4; // far (tall, glazed) half
  const N0 = -Math.PI / 4, N1 = (3 * Math.PI) / 4; // near (cut-down) half

  // --- floor with the stair well cut out, the tower masonry under it, the gallery deck outside
  const hx = Math.sin(F0) * 2.0, hz = Math.cos(F0) * 2.0, hr = 0.62;
  const ringShape = (ro) => { const s = new THREE.Shape(); s.absarc(0, 0, ro, 0, Math.PI * 2, false); const h = new THREE.Path(); h.absarc(hx, -hz, hr, 0, Math.PI * 2, true); s.holes.push(h); return s; };
  const fg = new THREE.ExtrudeGeometry(ringShape(Rr + 0.02), { depth: 0.1, bevelEnabled: false, curveSegments: 24 });
  k.add(fg, MAT.tread('#7e8a90'), 0, -0.1, 0, 0, { rx: -Math.PI / 2 });
  const sg = new THREE.ExtrudeGeometry(ringShape(Rr + t), { depth: 1.3, bevelEnabled: false, curveSegments: 24 });
  k.add(sg, stone, 0, -1.42, 0, 0, { rx: -Math.PI / 2 });
  B.ccol(0, 0, Rr, 0, { seeThrough: true, bottom: -1 });
  const go = Rr + t + 0.72;
  const deck = new THREE.RingGeometry(Rr + t - 0.02, go, 72, 1); deck.userData.keepUV = true;
  k.add(deck, MAT.tread('#5a6468'), 0, -0.04, 0, 0, { rx: -Math.PI / 2 });
  k.add(face2([go, -0.04], [go, -0.16], 0, Math.PI * 2, 72), twoSided(ironP), 0, 0, 0);
  for (let i = 0; i < 24; i++) { const ph = (i / 24) * Math.PI * 2, [x, z] = pol(ph, Rr + t + 0.3); k.add(rbox(0.62, 0.34, 0.16, 0.03), stone, x, -0.33, z, ph - Math.PI / 2, { rz: 0 }); }
  // the gallery railing (only the near half can be seen past the rim)
  const gr = go - 0.08;
  for (let ph = N0 - 0.15; ph <= N1 + 0.16; ph += Math.PI / 14) { const [x, z] = pol(ph, gr); k.add(cyl(0.02, 0.025, 1.0, 6), ironP, x, 0.46, z); k.add(sphere(0.03, 6, 4), ironP, x, 0.98, z); }
  arc(gr, 0.025, N0 - 0.15, N1 + 0.16, 0.95, ironP); arc(gr, 0.014, N0 - 0.15, N1 + 0.16, 0.5, ironP); arc(gr, 0.014, N0 - 0.15, N1 + 0.16, 0.08, ironP);

  // --- far half: iron dado, sill, glazing with diagonal astragals, plaster band, the vault springing
  k.add(face2([Rr, sill], [Rr, 0], F0, Math.PI), dado, 0, 0, 0);
  k.add(face2([Rr - 0.09, sill], [Rr + t, sill], F0, Math.PI), white, 0, 0, 0);
  k.add(face2([Rr - 0.09, sill - 0.06], [Rr - 0.09, sill], F0, Math.PI), brass, 0, 0, 0);
  arc(Rr - 0.02, 0.03, F0, F1, 0.1, brass);
  arc(Rr - 0.02, 0.025, F0, F1, sill - 0.12, brass);
  const pano = M('lamppanoMat', () => { const m = new THREE.MeshBasicMaterial({ map: P.CANV.pano(), side: THREE.BackSide }); m.userData.noShadow = true; return m; });
  const glz = new THREE.CylinderGeometry(Rr + 0.12, Rr + 0.12, gTop - sill, 64, 1, true, F0, Math.PI);
  k.add(glz, pano, 0, (sill + gTop) / 2, 0);
  k.add(face2([Rr, gTop], [Rr + 0.12, gTop], F0, Math.PI), white, 0, 0, 0);
  k.add(face2([Rr, H], [Rr, gTop], F0, Math.PI), white, 0, 0, 0);
  arc(Rr - 0.015, 0.03, F0, F1, sill + 0.02, brass); arc(Rr - 0.015, 0.03, F0, F1, gTop - 0.02, brass); arc(Rr - 0.02, 0.04, F0, F1, H - 0.08, MAT.wood('dark'));
  const bays = 8, bw = Math.PI / bays, aR = Rr + 0.03;
  const helix = (p0, p1) => Array.from({ length: 7 }, (_, i) => { const u = i / 6, ph = p0 + (p1 - p0) * u; return [Math.sin(ph) * aR, sill + (gTop - sill) * u, Math.cos(ph) * aR]; });
  for (let i = 0; i <= bays; i++) {
    const ph = F0 + i * bw, [x, z] = pol(ph, Rr + 0.03);
    k.add(rbox(0.06, gTop - sill, 0.07, 0.015), ironP, x, (sill + gTop) / 2, z, ph);
    if (i < bays) { k.add(pipe(helix(ph, ph + bw), 0.016, 0.05, 5), ironP, 0, 0, 0); k.add(pipe(helix(ph + bw, ph), 0.016, 0.05, 5), ironP, 0, 0, 0); }
  }
  const cR = 0.9, cT = 0.85, coveProf = Array.from({ length: 9 }, (_, i) => { const a = (cT * i) / 8; return new THREE.Vector2(Rr - cR * (1 - Math.cos(a)), H + cR * Math.sin(a)); });
  k.add(new THREE.LatheGeometry(coveProf, 64, F0, Math.PI), white, 0, 0, 0);
  const cTopR = Rr - cR * (1 - Math.cos(cT)), cTopY = H + cR * Math.sin(cT);
  arc(cTopR, 0.06, F0, F1, cTopY + 0.02, MAT.plaster('#d8dcd8'), 0, 0, { sz: 0.6 });
  for (let i = 0; i <= 4; i++) { const ph = F0 + i * (Math.PI / 4); k.add(pipe(coveProf.map((v) => [Math.sin(ph) * (v.x - 0.02), v.y, Math.cos(ph) * (v.x - 0.02)]), 0.028, 0.1, 5), brass, 0, 0, 0); }
  // piers where the cut-away begins
  for (const ph of [F0, F1]) { const [x, z] = pol(ph, Rr + t / 2 - 0.05); k.add(rbox(t + 0.2, H + 0.1, 0.16, 0.04), white, x, (H + 0.1) / 2, z, ph - Math.PI / 2); k.add(rbox(t + 0.3, 0.1, 0.22, 0.03), MAT.wood('dark'), x, rimH + 0.02, z, ph - Math.PI / 2); }

  // --- near half: the low rim
  k.add(face2([Rr, rimH], [Rr, 0], N0, Math.PI), dado, 0, 0, 0);
  k.add(face2([Rr + t, -0.05], [Rr + t, rimH], N0, Math.PI), twoSided(stone), 0, 0, 0);
  arc(Rr + t / 2, t / 2 + 0.05, N0, N1, rimH + 0.02, MAT.wood('dark'), 0, 0, { rs: 6, sz: 0.4 });
  arc(Rr - 0.02, 0.03, N0, N1, 0.1, brass);
  // wall colliders all the way round
  const NC = 28;
  for (let i = 0; i < NC; i++) { const ph = ((i + 0.5) / NC) * Math.PI * 2, [x, z] = pol(ph, Rr + t / 2); B.col(x, z, (Rr + t / 2) * Math.tan(Math.PI / NC) + 0.03, t / 2, H, { rot: ph }); }

  // --- the spiral stair down the tower: well, newel, wedge steps, a railing round the opening
  k.add(face2([hr, 0], [hr, -1.42], 0, Math.PI * 2, 28), twoSided(MAT.stone('slate', 1)), hx, 0, hz);
  k.add(P.disc(hr, 28), MAT.flat('#0a0a0c', 1), hx, -1.4, hz, 0, { rx: -Math.PI / 2 });
  k.add(torus(hr, 0.035, 5, 32), brass, hx, 0.0, hz, 0, { rx: Math.PI / 2 });
  k.add(cyl(0.06, 0.06, 2.3, 10), ironP, hx, -0.4, hz);
  k.add(lathe([[0.001, 0], [0.08, 0], [0.09, 0.04], [0.05, 0.08], [0.06, 0.12], [0.001, 0.16]], 12), brass, hx, 0.75, hz);
  const stepGeo = slab('lhstep', (s) => { const a = 0.32, r0 = 0.06, r1 = hr - 0.03; s.moveTo(Math.cos(-a) * r0, Math.sin(-a) * r0); s.lineTo(Math.cos(-a) * r1, Math.sin(-a) * r1); s.absarc(0, 0, r1, -a, a, false); s.lineTo(Math.cos(a) * r0, Math.sin(a) * r0); s.lineTo(Math.cos(-a) * r0, Math.sin(-a) * r0); }, 0.05, 0.008);
  for (let i = 0; i < 8; i++) { const ph = -i * 0.6, y = -0.035 - i * 0.18; k.add(stepGeo, MAT.tread('#7e8a90'), hx, y, hz, ph - Math.PI / 2, { rx: -Math.PI / 2 }); }
  const gap = 0.75, rr0 = gap, rr1 = Math.PI * 2 - gap, rRad = hr + 0.08;
  for (let i = 0; i <= 6; i++) { const ph = rr0 + ((rr1 - rr0) * i) / 6, [x, z] = pol(ph, rRad); k.add(cyl(0.02, 0.026, 0.95, 6), brass, hx + x, 0.475, hz + z); }
  arc(rRad, 0.024, rr0, rr1, 0.95, brass, hx, hz); arc(rRad, 0.014, rr0, rr1, 0.5, brass, hx, hz);
  for (let i = 0; i < 7; i++) { const ph = rr0 + ((rr1 - rr0) * (i + 0.5)) / 7, [x, z] = pol(ph, rRad); B.col(hx + x, hz + z, rRad * Math.tan((rr1 - rr0) / 14) + 0.04, 0.07, 1.0, { rot: ph, noStand: true, seeThrough: true }); }
  R.exits.push({ ...B.world(hx, hz + 0.3), r: 0.6, to: 'outdoor-lighthouse' });
  R.spawn = { ...B.world(hx, hz + 1.25), a: -Math.PI / 2 };

  // --- the lens on its pedestal, turning; the lamp's glow
  B.put(0, 0, 0, P.lensPedestal, {}, { noStand: true });
  const lensPivot = new THREE.Group(); lensPivot.position.set(0, 0.78, 0); B.group.add(lensPivot);
  const lk = new Kit(lensPivot); const lens = P.fresnelLens(lk); lk.flush();
  B.ccol(0, 0, 0.7, 0.78 + lens.height, { noStand: true });
  const lampY = 0.78 + 0.83;
  const glow = glowSprite('#ffe2a0', 1.9, 0.75); glow.position.set(0, lampY, 0); B.group.add(glow);
  const lampLight = B.light('#ffe2a8', 7, 7.5, 0, lampY, 0);

  // --- the transmitter cabinet: three big dials, valves and a signal lamp on top
  const loc = (cx, cz, ry, lx, lz) => [cx + lx * Math.cos(ry) + lz * Math.sin(ry), cz - lx * Math.sin(ry) + lz * Math.cos(ry)];
  const phC = (200 * Math.PI) / 180, [cX, cZ] = pol(phC, 2.42), cRy = phC + Math.PI;
  const tc = B.put(cX, cZ, cRy, P.transmitterCabinet, {});
  { const [x, z] = loc(cX, cZ, cRy, 0, tc.shelfZ); B.col(x, z, tc.hw, 0.16, tc.shelfY, { rot: cRy, noStand: true, seeThrough: true }); }
  // logbook of frequencies and a pencil on the writing shelf
  k.at(cX, tc.shelfY, cZ, cRy, () => { P.ledger(k, 0.55, 0, tc.shelfZ, 0.1, '#2a4a3a'); P.papers(k, -0.55, 0, tc.shelfZ, 2, 31, 'ledger'); k.add(cyl(0.005, 0.005, 0.16, 5), MAT.paint('#d8a13b', 0.5), 0.1, 0.008, tc.shelfZ + 0.05, 0.5, { rz: Math.PI / 2 }); });
  const txLight = new THREE.PointLight('#ff9a50', 0, 4, 2);
  { const [x, z] = loc(cX, cZ, cRy, 0.75, 0.2); txLight.position.set(x, tc.top + 0.3, z); } B.group.add(txLight);
  // glows over the valves and the signal lamp, shown while transmitting
  const txGlows = [];
  for (let i = 0; i < 5; i++) { const [x, z] = loc(cX, cZ, cRy, -0.6 + i * 0.3, -0.04); const g = glowSprite('#ffb060', 0.32, 0.8); g.position.set(x, 1.7 + 0.21, z); g.visible = false; B.group.add(g); txGlows.push(g); }
  { const [x, z] = loc(cX, cZ, cRy, 1.9 / 2 - 0.2, 0.08); const g = glowSprite('#ff5030', 0.6, 0.9); g.position.set(x, 1.7 + 0.2, z); g.visible = false; B.group.add(g); txGlows.push(g); }
  const dialSet = tc.dials.map((pv, i) => {
    const d = { id: 'dial' + (i + 1), mesh: pv, value: 1, target: 0, set(v) { this.value = ((v % 3) + 3) % 3; this.target = -(this.value - 1) * (Math.PI / 3); } };
    d.set(1); pv.rotation.z = d.target;
    return d;
  });
  R.dials = dialSet;
  // PLACES-164 §5 (the owner's brief): while it is off, each dial set right steadies part of the signal: the valves' glows
  // come up a share at a time (setPartial(n): n of the three right), a flicker that settles as more are right. And the
  // paper slip Arthur tapes over the dial bank in the network chapter, Zoé's three marks from chapter 2 in pencil
  // (R.noteSlip: shown by network.js)
  if (PLACES164) {
    const slipTex = canvasTex(160, 200, (x, W, H) => {
      x.fillStyle = '#f2e8c8'; x.fillRect(0, 0, W, H);
      x.fillStyle = 'rgba(220,200,120,0.55)'; x.fillRect(W * 0.3, 0, W * 0.4, 18);   // (the tape)
      x.strokeStyle = '#3a3a44'; x.lineWidth = 4; x.lineCap = 'round';
      const cy = [55, 105, 155];
      x.beginPath(); x.arc(52, cy[0], 13, 0, 7); x.stroke();   // (the sun)
      for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; x.beginPath(); x.moveTo(52 + Math.cos(a) * 18, cy[0] + Math.sin(a) * 18); x.lineTo(52 + Math.cos(a) * 25, cy[0] + Math.sin(a) * 25); x.stroke(); }
      x.beginPath(); for (let i = 0; i <= 40; i++) { const xx = 26 + i * 1.3, yy = cy[1] + Math.sin(i / 40 * Math.PI * 3) * 8; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();   // (the wave)
      x.beginPath(); for (let i = 0; i <= 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9 : 22; const xx = 52 + Math.cos(a) * r, yy = cy[2] + Math.sin(a) * r; i ? x.lineTo(xx, yy) : x.moveTo(xx, yy); } x.stroke();   // (the star)
      x.font = 'bold 30px Georgia, serif'; x.fillStyle = '#3a3a44'; x.textAlign = 'center'; x.textBaseline = 'middle';
      cy.forEach((y, i) => x.fillText(String(i + 1), 120, y));
    });
    const slip = new THREE.Mesh(plane(0.15, 0.19), MAT.map(slipTex, 0.8));
    const [x, z] = loc(cX, cZ, cRy, 0.3, 0.52 / 2 + 0.014); slip.position.set(x, 1.63, z); slip.rotation.set(0, cRy, 0.07);
    slip.visible = false; B.group.add(slip); R.noteSlip = slip;
  }
  R.transmitter = {
    on: false, partial: 0, glows: txGlows,
    setPartial(n) { this.partial = Math.max(0, Math.min(3, n | 0)); },
    setOn(b) { this.on = !!b; tc.tubeMat.emissiveIntensity = b ? 3.2 : 0.05; tc.lampMat.emissiveIntensity = b ? 3 : 0; tc.faceMat.emissiveIntensity = b ? 1.6 : 0; txLight.intensity = b ? 3 : 0; txGlows.forEach((g) => { g.visible = !!b; if (g.userData.s0) g.scale.setScalar(g.userData.s0); }); },
  };
  tc.dx.forEach((dx, i) => { const [x, z] = loc(cX, cZ, cRy, dx, tc.shelfZ + 0.62); R.searches.push({ id: 'dial' + (i + 1), ...B.world(x, z), r: 0.45 }); });

  // --- the microphone on its little table, its cable to the cabinet
  const phM = (250 * Math.PI) / 180, [mX, mZ] = pol(phM, 2.35), mRy = phM + Math.PI;
  B.put(mX, mZ, mRy, P.sideTable, {});
  k.at(mX, 0.62, mZ, mRy, () => P.microphone(k));
  { const [ex, ez] = loc(cX, cZ, cRy, -tc.hw + 0.05, 0.0); k.add(pipe([[mX, 0.62, mZ], [mX, 0.02, mZ + 0.0], [(mX + ex) / 2, 0.02, (mZ + ez) / 2 + 0.1], [ex, 0.02, ez], [ex, 0.4, ez]], 0.012, 0.12, 5), MAT.flat('#1a1a1a', 0.6), 0, 0, 0); }
  { const [x, z] = pol(phM, 1.62); R.searches.push({ id: 'mic', ...B.world(x, z), r: 0.45 }); R.npcSpots = { zoe: { ...B.world(x, z), a: Math.atan2(mX - x, mZ - z) } };
    // (DIALS-613: at the microphone she stood in the one-person gap between the lens and the desk, the only way from the
    //  stair top to the dials: now by the stair top's east side, as chapter 14's (network.js LIGHT_CAST, GATE-FIX B-1))
    if (DIALS613) { const [zx, zz] = pol((64 * Math.PI) / 180, 2.3); R.npcSpots.zoe = { ...B.world(zx, zz), a: Math.atan2(cX - zx, cZ - zz) }; } }

  // --- the keeper's desk with the logbook, chair, oil lamp; paraffin drums; near-rim odds and ends
  const phD = (282 * Math.PI) / 180, [dX, dZ] = pol(phD, 2.45), dRy = phD + Math.PI;
  B.put(dX, dZ, dRy, P.desk, { w: 1.2, d: 0.6, pal: 'dark', leather: '#2a4a3a' });
  // (LOGBOOK-613, the owner, 11.12: the keeper's order is in his open log on this desk, not on the windows: a bigger open
  //  book, propped on a closed one so it faces the room, its right page the three numbered pictures; R.keeperLog its
  //  prompt. ?dials613=old, or without PUZZLES-207: the small ledger as before)
  const LOG = P207 && DIALS613;
  k.at(dX, 0.78, dZ, dRy, () => {
    if (!LOG) P.ledger(k, 0.05, 0, 0.05, -0.1, '#5a2a1a');
    k.at(-0.42, 0, -0.1, 0, () => { k.add(lathe([[0.001, 0], [0.07, 0], [0.075, 0.02], [0.03, 0.04], [0.06, 0.1], [0.05, 0.14], [0.02, 0.16], [0.001, 0.16]], 12), brass, 0, 0, 0); k.add(lathe([[0.04, 0], [0.05, 0.06], [0.04, 0.14], [0.025, 0.2], [0.03, 0.22]], 12), MAT.glass('#fff4d8', 0.45), 0, 0.16, 0); k.add(cyl(0.008, 0.008, 0.03, 5), MAT.glow('#fff0b0', '#ffb030', 3), 0, 0.2, 0); });
    k.add(cyl(0.03, 0.035, 0.42, 10), brass, 0.42, 0.04, -0.12, 0.6, { rz: Math.PI / 2 });
    P.bookStack(k, -0.4, 0, 0.15, 2, 9);
  });
  R.keeperLog = null;
  if (LOG) {
    const bx = -0.01, bz = 0.03, by = 0.78, tilt = 0.2, ry = dRy - 0.1, bw = 0.56, bd = 0.37;
    const [lx, lz] = loc(dX, dZ, dRy, bx, bz);
    const book = new THREE.Group(); book.position.set(lx, by, lz); book.rotation.y = ry; B.group.add(book);
    const rest = new THREE.Mesh(new THREE.BoxGeometry(0.34, 0.05, 0.2), MAT.cloth('#3a2a4a', '#000000')); rest.position.set(0, 0.025, -0.1); book.add(rest);   // (a closed book under its top edge)
    const lean = new THREE.Group(); lean.position.set(0, 0.012, bd / 2 - 0.02); lean.rotation.x = tilt; book.add(lean);
    const cover = new THREE.Mesh(new THREE.BoxGeometry(bw + 0.03, 0.014, bd + 0.02), MAT.cloth('#5a2a1a', '#000000')); cover.position.set(0, 0.007, -bd / 2); lean.add(cover);
    const block = new THREE.Mesh(new THREE.BoxGeometry(bw, 0.016, bd), MAT.flat('#efe6cc', 0.9)); block.position.set(0, 0.022, -bd / 2); lean.add(block);
    const pageM = new THREE.MeshStandardMaterial({ map: logSpreadTexture(), roughness: 0.9 });
    const pages = new THREE.Mesh(new THREE.PlaneGeometry(bw - 0.01, bd - 0.01), pageM); pages.rotation.x = -Math.PI / 2; pages.position.set(0, 0.031, -bd / 2); lean.add(pages);
    for (const m of [rest, cover, block, pages]) { m.castShadow = m !== pages; m.receiveShadow = true; }
    // the prompt's point: the desk's front edge, the chair's side of it (reached from the way past the microphone); the
    // stand point beside the chair, for the tests
    const [px, pz] = loc(dX, dZ, dRy, bx, 0.42), [sx, sz] = pol(phD - 0.16, 1.8), w = B.world(lx, lz), st = B.world(sx, sz);
    R.keeperLog = { ...B.world(px, pz), r: 1.05, mx: w.x, my: by + 0.1, mz: w.z, sx: st.x, sz: st.z };
  }
  { const [x, z] = pol(phD, 1.72); B.put(x, z, phD, P.chair, { pal: 'dark', cushion: '#3f6670' }, { noStand: true, seeThrough: true }); }
  { const [x, z] = pol(phD - 0.05, Rr - 0.02); k.at(x, 1.75, z, phD + Math.PI, () => P.wallClock(k, 0.16)); }
  for (const [deg, r] of [[318, 2.55], [329, 2.6]]) { const [x, z] = pol((deg * Math.PI) / 180, r); B.put(x, z, deg, P.barrel, { r: 0.21, h: 0.6, pal: 'grey' }); k.add(cyl(0.03, 0.03, 0.04, 8), brass, x + 0.06, 0.6, z); }
  { const [x, z] = pol((15 * Math.PI) / 180, 2.55); k.at(x, 0, z, 0.3, () => { k.add(lathe([[0.001, 0], [0.13, 0], [0.16, 0.3], [0.001, 0.3]], 14), MAT.paint('#c8302a', 0.45), 0, 0, 0); k.add(torus(0.15, 0.01, 4, 10, Math.PI), MAT.iron(), 0, 0.3, 0, 0); k.add(cyl(0.14, 0.14, 0.01, 12), MAT.flat('#d8c890', 0.9), 0, 0.27, 0); }); B.ccol(x, z, 0.18, 0.32, { noStand: true }); }
  { const [x, z] = pol((50 * Math.PI) / 180, 2.55); k.at(x, 0, z, 0, () => { for (let i = 0; i < 4; i++) k.add(torus(0.22 - i * 0.03, 0.035, 5, 16), MAT.cloth('#c9a66b', '#7a5a30'), 0, 0.035 + i * 0.06, 0, 0, { rx: Math.PI / 2 }); }); B.ccol(x, z, 0.26, 0.3, { noStand: true, seeThrough: true }); }
  { const [x, z] = pol((-15 * Math.PI) / 180, 2.5); B.put(x, z, 0.4, P.crate, 0.5);   // (PLACE-1: -15°, not -20°: it stood 9 cm into the second barrel)
    B.giver('crate', x, z, ['money', 'life', 'magic'], 3, { r: 1.0, top: 0.6 }); }

  // --- PUZZLES-207 (?puzzles207=1): the old keeper's marks, white strokes painted on the glass of three windows: one, two,
  //     three, his order of the dials; what each window looks out on says which dial (story/chapter2.js). At eye height on
  //     the panes the room camera sees face on (measured: 170-280 degrees, the transmitter covering 180-225); not in order
  //     round the room: three left of the transmitter, one over the microphone's table, two over the keeper's desk, by the
  //     clock (the panes right of the transmitter are behind it: nowhere to stand). Built
  //     only with the switch on; one painted colour, merged with the room's own painted parts.
  //     R.keeperMarks [{i, x, z, r, mx, my, mz, sx, sz}]: i the order (0..2); x/z/r the prompt's point, near the glass, so
  //     the mark is nearer than the dials or the microphone where she stands to read it (the desk's: past its far end,
  //     where nothing else is in reach); mx/my/mz the mark itself; sx/sz a place to stand to read it (the tests').
  //     LOGBOOK-613 (the owner rejected the window clue, 11.12): with DIALS-613 on, nothing on the windows and no marks;
  //     the order is in the keeper's log on his desk (above). ?dials613=old: the strokes as before.
  R.keeperMarks = [];
  if (P207 && !DIALS613) {
    const paintW = MAT.paint('#f4f0e2', 0.75), stroke = new THREE.BoxGeometry(0.085, 0.42, 0.012), my = 1.36, rr = Rr + 0.07;
    for (const [n, deg, pDeg, pR, sDeg, sR] of [[1, 263, 263, 2.5, 267, 2.0], [2, 284, 288, 2.6, 305, 2.2], [3, 236.25, 236.25, 2.3, 236, 1.8]]) {
      const ph = (deg * Math.PI) / 180;
      for (let j = 0; j < n; j++) {
        const off = (j - (n - 1) / 2) * 0.13;   // (along the glass: the tangent (cos, -sin))
        k.add(stroke, paintW, Math.sin(ph) * rr + Math.cos(ph) * off, my, Math.cos(ph) * rr - Math.sin(ph) * off, ph, { rz: (j % 2 ? -0.06 : 0.05) });
      }
      const [px, pz] = pol((pDeg * Math.PI) / 180, pR), [mx, mz] = pol(ph, rr), [sx, sz] = pol((sDeg * Math.PI) / 180, sR);
      const w = B.world(mx, mz), st = B.world(sx, sz);
      R.keeperMarks.push({ i: n - 1, ...B.world(px, pz), r: 1.0, mx: w.x, my, mz: w.z, sx: st.x, sz: st.z });
    }
  }

  // --- light: cool daylight from the glazing, the lamp's warm glow
  B.light('#dceeff', 5, 8, -1.6, 2.3, -1.6);
  B.light('#e4f2ff', 3.5, 7, 1.4, 2.4, 0.9);
  B.light('#d0e4ff', 2.5, 6, -2.0, 1.6, 1.2);
  R.updaters.push((dt, tt) => {
    lensPivot.rotation.y = tt * 0.3;
    const p = 0.9 + Math.sin(tt * 2.3) * 0.06;
    lampLight.intensity = lampLight.userData.base * p; lens.glowMat.emissiveIntensity = 3 * p; glow.material.opacity = 0.7 * p;
    for (const d of R.dials) { const e = d.target - d.mesh.rotation.z; d.mesh.rotation.z += Math.abs(e) < 0.002 ? e : e * Math.min(1, dt * 10); }
    if (R.transmitter.on) { const b = 0.75 + 0.25 * Math.sin(tt * 6); tc.lampMat.emissiveIntensity = 3 * b; txLight.intensity = 3 * b; txGlows[5].material.opacity = 0.9 * b; }
    else if (PLACES164) {   // (PLACES-164 §5: n of three right: that share of the valves lit, flickering less as more are right)
      const n = R.transmitter.partial, lit = Math.round(n * 5 / 3), jit = (3 - n) * 0.12;
      for (let i = 0; i < 5; i++) { const gl = txGlows[i]; gl.visible = i < lit; if (gl.visible) { gl.material.opacity = 0.85 + 0.15 * Math.max(-1, Math.min(1, Math.sin(tt * (9 + i * 3.7)) * (1 + jit * 6))) * (0.2 + jit * 2.5); gl.scale.setScalar(gl.userData.s0 ??= gl.scale.x); gl.scale.multiplyScalar(1.5); } }
      tc.faceMat.emissiveIntensity = n * 0.35; txLight.intensity = n * 0.5 * (1 - jit * 0.4 * (0.5 + 0.5 * Math.sin(tt * 11)));   // (a warm cast on the cabinet, steadier as more are right; the light is there already)
    }
  });
  return B.finish();
}

// LAZY-REGIONS: each interior on its own, built the first time it is needed (src/game/regions.js)
export const INTERIOR_BUILDERS = { house: buildHouse, well: buildWell, office: buildOffice, projoffice: buildProjOffice, control: buildControl, workshop: buildWorkshop, lighttop: buildLightTop, cellar: buildCellar };
export function buildInteriors(scene, physics) {
  const rooms = {
    house: buildHouse(scene, physics), well: buildWell(scene, physics),
    office: buildOffice(scene, physics), projoffice: buildProjOffice(scene, physics), control: buildControl(scene, physics),
    workshop: buildWorkshop(scene, physics), lighttop: buildLightTop(scene, physics),
    cellar: buildCellar(scene, physics),
  };
  // rooms' colliders are always active but far from the island, so they never interfere
  return rooms;
}
