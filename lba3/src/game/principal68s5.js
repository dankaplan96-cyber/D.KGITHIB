// #68 stage 5 (docs/lba-maturity/PRINCIPAL-68.md "Stage 5"): the user, 7.12, after stage 4: "the world feels empty" —
// nothing to do, few people and little movement, the land flat and the same everywhere, few buildings and details.
// Only behind ?principal68=1 with stages 2–4; `&p68s5=old` leaves the island as stage 4 built it.
//   to do     searchable things all over the island (the game's givers: hop by one and a bonus pops out): barrels and
//             crates, the haystacks, the beehives, the wood piles, the boats on the beaches; a can shy by the bandstand
//             (the magic ball knocks the cans down: a kash each, once); a standing-stone ring and a ruined watch tower
//             to find on the hills, each with something in it
//   people    nine more residents on rounds (the miller, a fisherman on the west beach, a fiddler and a listener at the
//             bandstand, a girl at the swing, a walker up the lookout, the north farm's farmer and a boy at the stones,
//             a woman of the east houses); hens in two yards; smoke from the chimneys
//   land      three hills on the lowland (principal68.js HILLS5): the lookout over the west landing (a bench, a flag, a
//             telescope), the stone ring north of the town, the ruined tower on the east shore
//   built     nine more houses (principal68s1.js S5_HOUSES): three west of the green, four along the east shore path,
//             a farm of two north of the town; pots by the doors, lanterns along the shore paths, a second fish stall
// Performance: the fixed parts join stage 1's merge or stage 2's kit list; what moves: the cans (four small meshes),
// the hens (one instanced draw), the smoke (one instanced draw). Evidence: automated runtime only (SwiftShader).
import * as THREE from 'three';
import { cached, pm } from './kit.js';
import { P68S6 } from './principal68s6.js';

export const P68S5 = (() => { try { const q = new URLSearchParams(globalThis.location?.search || ''); return q.get('principal68') !== 'old' && !['p68s1', 'p68s2', 'p68s3', 'p68s4', 'p68s5'].some((k) => q.get(k) === 'old'); } catch { return false; } })();
// the hills: [x, z, radius, height] (a smooth mound; its steepest slope under 25 degrees: walked up from any side)
export const HILLS5 = [[-112, 8, 16, 4.5], [-10, -72, 22, 5.0], [118, -5, 14, 3.5]];
export const hills5 = (x, z) => { let a = 0; for (const [hx, hz, r, h] of HILLS5) { const d = Math.hypot(x - hx, z - hz); if (d < r) a += h * (0.5 + 0.5 * Math.cos(Math.PI * d / r)); } return a; };
// the new houses [x, z, w, d, h, rot] (door toward local +z)
export const S5_HOUSES = [
  [-74, 30, 6, 6, 3.0, 0.2], [-88, 30, 7, 6, 3.2, 0.6], [-72, 47, 6, 6, 3.2, 0.4],
  [70, 40, 7, 6, 3.2, -0.6], [88, 30, 6, 6, 3.0, -0.7], [60, 30, 6, 7, 3.2, 0.1], [110, 34, 6, 6, 3.0, -1.0],
  [-20, -50, 7, 6, 3.2, 0], [10, -48, 6, 6, 3.0, -0.3],
];
const PI = Math.PI;
const rng = (seed) => { let s = seed >>> 0; return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); };

export function dressS5({ gy, col, clear, offPath, stops = [] }) {
  const state = { warn: [], count: {}, givers: [], cans: [], places: {}, chimneys: [], hens: [] };
  const add = (k) => { state.count[k] = (state.count[k] || 0) + 1; };
  const giver = (id, x, z, r, top, kinds = ['money', 'life', 'magic'], n = 1, kind = 'crate') => state.givers.push({ id: 'p68-' + id, x, z, r, top, kinds, n, kind });

  const more = ({ put, MS, built, place, kit, box, POST, ico, bloom, PET }) => {
    const taken = [], near = (list, x, z, r) => list.some(([a, b]) => Math.hypot(a - x, b - z) < r);
    const free = (x, z, r) => !taken.some(([a, b, q]) => Math.hypot(a - x, b - z) < q + r), take = (x, z, r) => taken.push([x, z, r]);
    const doorsAt = built.map((b) => { const k = b.o.d / 2 + 2.2, dx = b.o.door?.x || 0, cs = Math.cos(b.rot), sn = Math.sin(b.rot); return [b.x + cs * dx + sn * k, b.z - sn * dx + cs * k]; });
    const room = (x, z, r, o = {}) => gy(x, z) > 0.985 && !(z > 63 && x > -73.5 && x < 58.5 && !o.quay) && (o.path || offPath(x, z, o.pad ?? r * 0.6 + 0.3)) && clear(x, z, r) && free(x, z, r) && !near(doorsAt, x, z, o.door ?? r + 2.2) && !near(stops, x, z, o.stop ?? r + 2);
    const find = (x, z, r, o = {}, reach = 10) => {
      if (room(x, z, r, o)) return [x, z];
      for (let d = 1; d <= reach; d += 1) for (let k = 0; k < 16; k++) { const a = (k / 16) * PI * 2 + d, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d; if (room(px, pz, r, o)) return [px, pz]; }
      if (!o.quiet) state.warn.push(`no room near ${x}, ${z} (r ${r})`); return null;
    };
    const C = (hex, rough = 0.9) => pm(hex, rough), CYL = (seg) => cached('p68s4cyl' + seg, () => new THREE.CylinderGeometry(1, 1, 1, seg)), CONE = (seg) => cached('p68s4cone' + seg, () => new THREE.ConeGeometry(1, 1, seg));
    const pole = (mat, x, y0, z, h, r = 0.07) => put(POST, mat, x, y0 + h / 2, z, 0, { sx: r, sy: h, sz: r });
    state.houses = built.length;

    // ---- the lookout on the west hill: a bench, a flag on a pole, a telescope on a post
    { const [hx, hz] = HILLS5[0], y = gy(hx, hz); state.places.lookout = [hx, hz];
      if (kit('bench', hx, hz + 1.2, 0, { free: true })) take(hx, hz + 1.2, 1.4);
      pole(MS.plankDark, hx - 2.6, y - 0.2, hz - 0.6, 6.2, 0.07); put(bloom, MS.brass, hx - 2.6, y + 6.05, hz - 0.6, 0, { sx: 1.4, sy: 1.4, sz: 1.4 });
      box(MS.red, hx - 1.9, y + 5.45, hz - 0.6, 1.4, 0.85, 0.03, 0.2); box(MS.white, hx - 1.9, y + 5.45, hz - 0.6, 1.42, 0.2, 0.035, 0.2);
      col({ type: 'cyl', x: hx - 2.6, z: hz - 0.6, r: 0.14, top: y + 6, noStand: true });
      pole(MS.plankDark, hx + 2.2, y - 0.2, hz - 0.4, 1.5, 0.06); put(CYL(8), MS.brass, hx + 2.2, y + 1.42, hz - 0.4, -2.2, { rx: PI / 2 - 0.15, sx: 0.07, sy: 0.9, sz: 0.07 });
      col({ type: 'cyl', x: hx + 2.2, z: hz - 0.4, r: 0.2, top: y + 1.5, noStand: true }); take(hx, hz, 3.4); add('lookout'); }
    // ---- the stone ring on the north hill: seven standing stones round a flat one (something lies under it)
    { const [hx, hz] = HILLS5[1], r = rng(77); state.places.stones = [hx, hz];
      for (let k = 0; k < 7; k++) { const a = k * (PI * 2 / 7) + 0.3, x = hx + Math.sin(a) * 4.4, z = hz + Math.cos(a) * 4.4, y = gy(x, z), h = 1.7 + r() * 1.2, w = 0.7 + r() * 0.35;
        box(k % 2 ? MS.stone : MS.stoneQuay, x, y + h / 2 - 0.15, z, w, h, 0.42, a + (r() - 0.5) * 0.4, { rz: (r() - 0.5) * 0.14, rx: (r() - 0.5) * 0.1 });
        col({ type: 'cyl', x, z, r: 0.45, top: y + h, noStand: true }); }
      const y = gy(hx, hz); box(MS.stoneQuay, hx, y + 0.22, hz, 1.9, 0.5, 1.2, 0.5); col({ type: 'box', x: hx, z: hz, hw: 0.95, hd: 0.6, rot: 0.5, top: y + 0.47, noStand: true });
      giver('stones', hx, hz, 2.2, 0.6, ['money'], 5, 'crate'); take(hx, hz, 5.6); add('stone ring'); }
    // ---- the ruined watch tower on the east hill: a broken ring of wall, fallen blocks, a chest's worth inside
    { const [hx, hz] = HILLS5[2], r = rng(78), R0 = 2.6; state.places.tower = [hx, hz];
      for (let k = 0; k < 12; k++) { if (k === 0 || k === 11) continue;   // (the gap: the way in, toward the town)
        const a = k * (PI * 2 / 12) + PI * 1.5 + PI / 12, x = hx + Math.sin(a) * R0, z = hz + Math.cos(a) * R0, y = gy(x, z), h = (k > 3 && k < 9 ? 3.4 : 1.2) + r() * 1.3;
        box(k % 2 ? MS.fort : MS.stone, x, y + h / 2 - 0.2, z, 1.45, h, 0.6, a);
        col({ type: 'box', x, z, hw: 0.72, hd: 0.3, rot: a, top: y + h, noStand: true }); }
      for (let k = 0; k < 5; k++) { const a = r() * 6.28, d = 3.8 + r() * 2.2, x = hx + Math.sin(a) * d, z = hz + Math.cos(a) * d; if (!clear(x, z, 0.6)) continue; box(MS.stone, x, gy(x, z) + 0.2, z, 0.9, 0.5, 0.6, a, { rz: 0.2 }); col({ type: 'cyl', x, z, r: 0.5, top: gy(x, z) + 0.45, noStand: true }); }
      const y = gy(hx, hz); box(MS.plankDark, hx, y + 0.3, hz - 0.6, 0.9, 0.6, 0.6, 0.3); box(MS.brass, hx, y + 0.62, hz - 0.6, 0.94, 0.06, 0.64, 0.3);
      col({ type: 'box', x: hx, z: hz - 0.6, hw: 0.45, hd: 0.3, rot: 0.3, top: y + 0.65, noStand: true });
      giver('tower', hx, hz - 0.6, 1.9, 0.7, ['money', 'life', 'magic'], 5, 'crate'); take(hx, hz, 6.5); add('ruined tower'); }
    // ---- the can shy by the bandstand: a striped booth, a shelf of four cans (the ball knocks them down)
    { const p = find(52, 44, 2.2, { stop: 3 }, 14);
      if (p) { const [x, z] = p, y = gy(x, z), ry = 0; take(x, z, 3);
        for (const [a, b] of [[-1.5, -0.6], [1.5, -0.6], [-1.5, 0.6], [1.5, 0.6]]) pole(MS.plankDark, x + a, y - 0.1, z + b, 2.5, 0.05);
        for (let k = 0; k < 6; k++) box(k % 2 ? MS.white : C('#3f6fb0', 0.8), x - 1.35 + k * 0.54, y + 2.42, z, 0.54, 0.05, 1.5, ry, { rx: 0.1 });
        box(MS.planks, x, y + 1.25, z - 0.45, 2.9, 0.07, 0.34, ry); box(MS.plankDark, x, y + 0.5, z + 0.55, 3.0, 1.0, 0.1, ry);
        box(MS.planks, x, y + 1.02, z + 0.55, 3.1, 0.06, 0.3, ry);
        col({ type: 'box', x, z, hw: 1.6, hd: 0.75, rot: ry, top: y + 1.05, noStand: true });
        for (let k = 0; k < 4; k++) state.cans.push({ x: x - 1.05 + k * 0.7, y: y + 1.29, z: z - 0.45, i: k });
        state.places.shy = [x, z]; add('can shy'); } }
    // ---- barrels and crates to search: the quay's ends, the windmill, the market, the farms, the east houses
    for (const [id, name, bx, bz, o] of [['quay-w', 'crateStack', -62, 70, { quay: true, path: true }], ['quay-e', 'crates', 50, 71, { quay: true, path: true }], ['mill', 'crates', -91, 50, {}], ['market', 'crateStack', 49.5, 20.5, {}],
      ['farm-n', 'crates', -25, -45, {}], ['east', 'crates', 82, 34, {}], ['green', 'crates', -68, 25, {}], ['terrace', 'crates', -30, -8, {}], ['libgate', 'crateStack', -70, -2, {}], ['west', 'crates', -104, 40, {}]]) {
      const p = find(bx, bz, 1.0, { ...o, quiet: true }, 9); if (!p) continue;
      if (place(name, p[0], p[1], id.length)) { take(p[0], p[1], 1.2); giver(id, p[0], p[1], 2.1, 0.9); add('crates'); } }
    // ---- a second fish stall on the quay; pots by the doors; lanterns along the shore paths
    { const p = find(24, 68, 1.6, { quay: true, path: true, stop: 3 }, 8); if (p && place('fishStall', p[0], p[1], PI)) { take(p[0], p[1], 2); add('stall'); } }
    built.forEach((b, i) => { const cs = Math.cos(b.rot), sn = Math.sin(b.rot), k = b.o.d / 2 + 0.45, dx = (b.o.door?.x || 0) + (i % 2 ? 1.25 : -1.25), x = b.x + cs * dx + sn * k, z = b.z - sn * dx + cs * k;
      if (gy(x, z) > 0.985 && clear(x, z, 0.3) && free(x, z, 0.35) && !near(stops, x, z, 1.2) && offPath(x, z, 0.3)) { if (kit('flowerPot', x, z, b.rot, { free: true })) { take(x, z, 0.4); add('door pot'); } } });
    for (const [lx, lz] of [[-84, 57], [-97, 49.5], [-110, 42], [-122, 35], [70, 54], [82, 44], [94, 34], [106, 24], [52, 2], [58, -20]]) {
      const p = find(lx, lz, 0.3, { pad: 0.5, door: 1, stop: 1.2, quiet: true }, 4); if (p && place('streetLantern', p[0], p[1], 0)) { take(p[0], p[1], 0.4); add('lantern'); } }
    // ---- where the smoke rises (every other house's chimney) and where the hens keep
    built.forEach((b, i) => { if (i % 2 || b.o.chimney === false) return; const cs = Math.cos(b.rot), sn = Math.sin(b.rot), cx = (b.o.chimneyX ?? 0.28) * b.o.w, cz = -b.o.d * 0.18;
      state.chimneys.push([b.x + cs * cx + sn * cz, b.g + b.o.h + 0.62 * Math.min(b.o.w, b.o.d) * 0.28 + 1.9, b.z - sn * cx + cs * cz]); });
    for (const [hx, hz] of [[-22, 51.6], [-22, -43], [84, 37]]) { const p = find(hx, hz, 1.4, { quiet: true, stop: 1.5, door: 1.5 }, 6); if (p) { state.hens.push(p); add('hen yard'); } }
    void ico; void PET;
  };

  // nine more residents (principal68s3.js roster: L and DOOR as there; D: the doors by house)
  const roster = (L, P) => {
    const [lx, lz] = HILLS5[0], [sx, sz] = HILLS5[1], [tx, tz] = HILLS5[2], W = P.windmill || [-96, 46], B = P.bandstand || [46, 50], SW = P.swing || [-57.6, 27], BT = (P.boats || [[-98, 74]])[0], SH = state.places.shy || [52, 44];
    return [
      { id: 'p68_miller', char: 'farmerC', speed: 1.0, color: '#e8d8b8', rounds: [L('ml_door', W[0] + 2.4, W[1] + 4.6, W[0], W[1], 'tend', [16, 24]), L('ml_hay', -82, 53.5, -84, 56, 'put', [8, 12]), L('ml_path', -88, 58, -90, 62, 'rest', [6, 9])] },
      { id: 'p68_fisher', char: 'farmerB_b', speed: 1.0, color: '#a8c8d8', start: 1, rounds: [L('fi_boat', BT[0] + 2.6, BT[1] - 2.4, BT[0], BT[1], 'tend', [18, 26]), L('fi_shore', -90, 66, -96, 76, 'stand', [10, 14], { gest: ['sigh'] }), L('fi_mill', W[0] + 6, W[1] + 7, W[0], W[1], 'stand', [5, 8])] },
      { id: 'p68_fiddler', char: 'sphero2', speed: 0.95, color: '#f0c0c0', rounds: [L('fd_band', B[0], B[1] - 4.4, B[0], B[1] + 4, 'stand', [30, 44], { gest: ['nod'] }), L('fd_shy', SH[0] + 0.6, SH[1] + 2.4, SH[0], SH[1], 'browse', [6, 9])] },
      { id: 'p68_listener', char: 'groboW2', speed: 0.95, color: '#c8e0c0', start: 1, rounds: [L('ls_band', B[0] - 2.2, B[1] - 5.2, B[0], B[1], 'stand', [24, 34], { gest: ['nod', 'shrug'] }), L('ls_lawn', 38, 40, 33.5, 43.6, 'rest', [8, 12])] },
      { id: 'p68_swing', char: 'bunnyKid2', speed: 1.3, color: '#ffd0e0', rounds: [L('sw_swing', SW[0], SW[1] + 2.2, SW[0], SW[1], 'stand', [8, 12]), L('sw_house', -70, 34.5, -74, 30, 'stand', [3, 5]), L('sw_well', -48, 24.6, -50, 22, 'stand', [4, 6])] },
      { id: 'p68_walker', char: 'spheroW2', speed: 1.0, color: '#d0c8f0', start: 1, rounds: [L('wk_top', lx + 0.8, lz - 1.6, lx - 20, lz, 'stand', [14, 20], { gest: ['sigh'] }), L('wk_foot', lx + 13, lz + 12, lx, lz, 'rest', [6, 9]), L('wk_house', -84, 35, -88, 30, 'stand', [5, 8])] },
      { id: 'p68_northfarm', char: 'farmerA', speed: 1.0, color: '#d8e0a8', rounds: [L('nf_door', -20, -44.6, -20, -50, 'tend', [12, 18]), L('nf_yard', -11, -44, -14, -48, 'put', [5, 8]), L('nf_stones', sx + 7, sz + 10, sx, sz, 'stand', [8, 12], { gest: ['shrug'] }), L('nf_house', 8, -42, 10, -48, 'put', [6, 9])] },
      { id: 'p68_stonekid', char: 'spheroKid1', speed: 1.3, color: '#b8e8d0', start: 1, rounds: [L('sk_ring', sx + 1.6, sz + 2.2, sx, sz, 'stand', [6, 9]), L('sk_farm', -14, -44, -20, -50, 'stand', [3, 5]), L('sk_slope', sx - 8, sz + 14, sx, sz, 'stand', [3, 5])] },
      { id: 'p68_eastwife', char: 'groboW3', speed: 1.0, color: '#f0d0b0', rounds: [L('ew_door', 67.6, 44.6, 70, 40, 'tend', [12, 18]), L('ew_lantern', 80, 46.5, 82, 44, 'stand', [5, 8]), L('ew_tower', tx - 8, tz + 9, tx, tz, 'stand', [6, 10], { gest: ['sigh'] })] },
    ];
  };

  // what the island gives and what moves (principal68s3.js people → the region's tick)
  const life = ({ R, ox, oz, s4 }) => {
    let made = false, t = 0, smoke = null, hens = null;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler(0, 0, 0, 'YXZ'), p = new THREE.Vector3(), s = new THREE.Vector3();
    const make = (G) => {
      made = true;
      const g = R.group, have = (x, z) => R.givers.some((v) => Math.hypot(v.x - x - ox, v.z - z - oz) < 2.2);
      // stage 4's haystacks, beehives, wood piles and beached boats are searched too
      const P4 = s4?.places || {};
      (P4.haystacks || []).forEach(([x, z], i) => giver('hay-' + i, x, z, 2.4, 1.2, ['money', 'life', 'magic'], 1, 'crate'));
      (P4.beehives || []).forEach(([x, z], i) => { if (i % 2 === 0) giver('hive-' + i, x, z, 1.7, 1.0, ['life'], 1, 'crate'); });
      (P4.woodpiles || []).forEach(([x, z], i) => giver('wood-' + i, x, z, 1.9, 0.8, ['money', 'magic'], 1, 'crate'));
      (P4.boats || []).forEach(([x, z], i) => giver('boat-' + i, x, z, 2.6, 0.6, ['money', 'life', 'magic'], 2, 'crate'));
      for (const v of state.givers) if (!have(v.x, v.z)) R.givers.push({ ...v, x: v.x + ox, z: v.z + oz });
      // the cans: a ball target each; knocked down, a kash, once (kept with the searched things)
      const CG = cached('p68s5can', () => new THREE.CylinderGeometry(0.09, 0.09, 0.24, 10).translate(0, 0.12, 0)), CM = [pm('#c8452f', 0.5, { metalness: 0.4 }), pm('#d8d2c4', 0.45, { metalness: 0.5 })];
      for (const c of state.cans) { const m = new THREE.Mesh(CG, CM[c.i % 2]); m.position.set(c.x, c.y, c.z); m.castShadow = true; g.add(m); c.m = m; const key = 'p68-can-' + c.i;
        const tg = { x: c.x + ox, y: c.y + 0.12, z: c.z + oz, r: 0.45, done: false, material: 'metal', result: 'switch', onHit() { this.done = true; c.fall = 0.001;
          if (!G.searched?.includes(key)) { G.searched?.push(key); try { G.giveBonus(['money'], 1, tg.x, tg.y + 0.3, tg.z + 1.2, G.hero.pos, {}); } catch { /* the bonus is the game's own */ } } } };
        c.tg = tg; R.ballTargets.push(tg); }
      // smoke: four puffs a chimney, one instanced draw
      if (state.chimneys.length) { const n = state.chimneys.length * 4;
        smoke = new THREE.InstancedMesh(cached('p68s5puff', () => new THREE.IcosahedronGeometry(0.34, 1)), new THREE.MeshLambertMaterial({ color: P68S6 ? '#d6d4d0' : '#e8e6e0', transparent: true, opacity: P68S6 ? 0.26 : 0.42, depthWrite: false }), n);
        smoke.name = 'p68smoke'; smoke.castShadow = false; smoke.receiveShadow = false; smoke.frustumCulled = false; smoke.instanceMatrix.setUsage(THREE.DynamicDrawUsage); smoke.renderOrder = 2; g.add(smoke); }
      // hens: a body, a head, a comb and a tail in one geometry; five to a yard, one instanced draw
      if (state.hens.length) {
        const HG = cached('p68s5hen', () => { const parts = [[new THREE.IcosahedronGeometry(0.17, 1).scale(1, 0.85, 1.25).translate(0, 0.24, 0), '#e8dcc4'], [new THREE.IcosahedronGeometry(0.085, 0).translate(0, 0.42, 0.17), '#f0e6d0'], [new THREE.ConeGeometry(0.03, 0.08, 4).rotateX(PI / 2).translate(0, 0.41, 0.27), '#e8a030'],
          [new THREE.BoxGeometry(0.03, 0.07, 0.09).translate(0, 0.51, 0.16), '#d83a2a'], [new THREE.ConeGeometry(0.09, 0.2, 4).rotateX(-PI / 2 - 0.7).translate(0, 0.36, -0.2), '#cfc0a0'], [new THREE.CylinderGeometry(0.012, 0.012, 0.14, 4).translate(0.05, 0.07, 0), '#e8a030'], [new THREE.CylinderGeometry(0.012, 0.012, 0.14, 4).translate(-0.05, 0.07, 0), '#e8a030']];
          const P = [], N = [], K = []; for (const [g0, hex] of parts) { const g1 = g0.index ? g0.toNonIndexed() : g0; g1.computeVertexNormals(); const k = new THREE.Color(hex); P.push(...g1.attributes.position.array); N.push(...g1.attributes.normal.array); for (let i = 0; i < g1.attributes.position.count; i++) K.push(k.r, k.g, k.b); }
          const o = new THREE.BufferGeometry(); o.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); o.setAttribute('normal', new THREE.Float32BufferAttribute(N, 3)); o.setAttribute('color', new THREE.Float32BufferAttribute(K, 3)); return o; });
        const n = state.hens.length * 5, r = rng(55), M = new THREE.InstancedMesh(HG, new THREE.MeshLambertMaterial({ vertexColors: true }), n);
        M.name = 'p68hens'; M.castShadow = true; M.frustumCulled = false; M.instanceMatrix.setUsage(THREE.DynamicDrawUsage); g.add(M);
        hens = { M, list: [] }; state.hens.forEach(([hx, hz]) => { for (let k = 0; k < 5; k++) hens.list.push({ cx: hx, cz: hz, x: hx + (r() - 0.5) * 2, z: hz + (r() - 0.5) * 2, a: r() * 6.28, tx: hx, tz: hz, wait: r() * 3, peck: 0, s: 0.85 + r() * 0.3 }); }); hens.r = r;
      }
      R.p68s5 = { count: state.count, warn: state.warn, places: state.places, givers: R.givers.filter((v) => /^p68-/.test(v.id)).map((v) => v.id), cans: state.cans.map((c) => c.tg), hens: hens?.list.length || 0, puffs: smoke?.count || 0, houses: state.houses };
    };
    return (dt = 0) => {
      const G = globalThis.game; if (!G?.hero || !G.physics) return;
      if (!made) make(G);
      if (G.room !== R || G.state !== 'play') return;
      t += dt;
      for (const c of state.cans) if (c.fall && c.fall < 1) { c.fall = Math.min(1, c.fall + dt * 3.2); c.m.rotation.x = -c.fall * 1.5; c.m.position.z = c.z - c.fall * 0.3; c.m.position.y = c.y - c.fall * c.fall * 0.2; }
      if (smoke) { state.chimneys.forEach(([x, y, z], i) => { for (let k = 0; k < 4; k++) { const u = ((t * 0.16 + k / 4 + i * 0.37) % 1), sc = P68S6 ? 0.35 + u * 1.5 + 0.2 * Math.sin(i * 3 + k * 1.7) : 0.5 + u * 1.9; p.set(x + u * u * 1.6 + Math.sin(t * 0.7 + i + k) * 0.12 * u, y + u * 3.4, z + Math.sin(i * 1.7) * u * 0.5); s.setScalar(sc * (u > 0.8 ? (1 - u) * 5 : 1)); q.identity(); m4.compose(p, q, s); smoke.setMatrixAt(i * 4 + k, m4); } }); smoke.instanceMatrix.needsUpdate = true; }
      if (hens) { const h = G.hero.pos; hens.list.forEach((b, i) => {
        const dh = Math.hypot(h.x - ox - b.x, h.z - oz - b.z), run = dh < 1.6;
        if (run) { const a = Math.atan2(b.x - (h.x - ox), b.z - (h.z - oz)); b.tx = b.x + Math.sin(a) * 2; b.tz = b.z + Math.cos(a) * 2; b.wait = 0; }
        if (b.wait > 0) { b.wait -= dt; b.peck = (b.wait % 1.4) < 0.35 ? 1 : 0; } else { const dx = b.tx - b.x, dz = b.tz - b.z, d = Math.hypot(dx, dz);
          if (d < 0.08) { b.wait = 1.5 + hens.r() * 4; const a = hens.r() * 6.28, rr = hens.r() * 1.9; b.tx = b.cx + Math.sin(a) * rr; b.tz = b.cz + Math.cos(a) * rr; }
          else { const v = (run ? 2.4 : 0.55) * dt; b.a = Math.atan2(dx, dz); b.x += dx / d * Math.min(v, d); b.z += dz / d * Math.min(v, d); b.peck = 0; if (Math.hypot(b.x - b.cx, b.z - b.cz) > 3.2) { b.tx = b.cx; b.tz = b.cz; } } }
        p.set(b.x, gy(b.x, b.z), b.z); e.set(b.peck ? 0.7 : Math.sin(t * 9 + i) * (b.wait > 0 ? 0 : 0.08), b.a, 0); q.setFromEuler(e); s.setScalar(b.s); m4.compose(p, q, s); hens.M.setMatrixAt(i, m4); });
        hens.M.instanceMatrix.needsUpdate = true; }
    };
  };
  return { more, roster, life, state };
}
