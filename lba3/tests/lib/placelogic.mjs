// PLACE-324 (the user, 3.12: "Things stand in odd places ... the tap at the entrance to Twinsen's house is in a strange
// spot. Is there a way to know where the logical place of each thing is?"): each placed piece checked against a small
// rule for its purpose, by kind. Pure (Node side): reads what tests/lib/placecollect.js and placeout.js gathered (the
// same collection as tests/place-scan.mjs; tests/place-logic.mjs runs it). Report only: nothing here fails.
//
// Kinds (by the piece's name, its maker or its instance's name; the story's fixtures by their source constants):
//   tap      tap, spigot, standpipe, faucet, hydrant, hand pump; story/hometap.js's garden standpipe (YARD)
//   bench    bench, seat, pew, log seat, deck chair
//   lamp     a standing lamp post or lantern post (its foot on the ground, ≥ 1.5 m tall)
//   storage  crates, barrels, sacks, kegs, drums, boxes, chests
//   sign     sign, signpost, board, easel, poster (a sign hung on a wall is not judged for its approach)
//   notice   mailbox, letterbox, notice board
//   pot      bin, pot, planter, flower box, urn, basket
// Rules (each finding: the rule, its measure, a suggested spot). Severity orders the list (progression first):
//   doorside  (30) within 1 m of a door whose facing is not recorded, but against a wall (most likely beside it)
//   door      (100) any standing piece in front of a door: its parts in the 1.2 m wide, 1 m deep area before a house's
//             door (outdoors, Citadel's houses: the door's facing is known), or in the lane 1 m into a room from its
//             exit (indoors, toward the landing spot); a door whose facing is not recorded: within 1 m of its trigger
//   narrow    (90) a standing piece on a walkway or bridge narrower than 1.6 m
//   path      (70) a standing piece with its footprint within 0.6 m of a path's centre line (Citadel: world.js PATHS),
//             or in the middle of a walkway (its width less 0.4 m each side)
//   tapfree   (60, +10 on a path) a tap ≥ 0.4 m from every wall, post or tall piece (free-standing)
//   tapalone  (25) a tap with no door within 4 m and no bed, trough or basin within 2.5 m
//   benchwall (50) a bench whose seat faces a wall, building or tall piece < 0.8 m before its front edge
//   signaway  (50) a sign whose text side faces a wall < 0.6 m off, or faces away (> 120°) from its approach (the
//             nearest path point within 6 m, else the nearest door within 8 m)
//   alone     (40) storage ≥ 1.2 m from every wall and ≥ 0.8 m from any other standing piece (alone in the open)
//   noticeoff (35) a mailbox or notice board with no door within 3 m and no path within 3 m (Citadel)
//   benchback (20) a bench with nothing behind it within 1.2 m: no wall, building, hedge, tall piece or drop
//   lampopen  (15) a standing lamp ≥ 2 m from every wall and ≥ 4 m from every path centre line (Citadel only)
//   potaway   (10) a bin, pot or planter ≥ 0.6 m from every wall and with no door within 2.5 m
// A wall here: a building's tall thin part, a solid building collider (≥ 1.9 m), a tall piece (≥ 1.2 m, not a lamp
// or a hung thing), the room's edge and tall colliders (indoors). Rays: 16 directions from the piece's edge, 5 cm steps.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { pieces, pen2, OUT_DRESS } from './placejudge.mjs';

const ROOT = (f) => fileURLToPath(new URL('../../' + f, import.meta.url));
const r2 = (v) => Math.round(v * 100) / 100;

// --- the kinds
const KINDS = [
  ['tap', /^(tap|taps|spigot|standpipe|faucet|hydrant|handPump|waterPump|gardenTap|waterTap|pumpHandle)$/i],
  ['notice', /^(mailbox|mailBox|letterbox|letterBox|postbox|postBox|noticeBoard|notice)$/i],
  ['bench', /^(bench|benches|waitingBench|parkBench|seat|seatRow|pew|pews|logSeat|yardBench|luggageBench|deckChair)$/i],
  ['lamp', /^(lamp|lantern|postLamp|lampPost|lanternPost|globePost|tierLamp|cageLamp|gateLantern|hutLantern|liftLantern|floodMast|streetLamp)$/i],
  ['storage', /^(crates?|bigcrates|cargoCrate|crateStack|crateMesh|mkCrate|techCrates|jarCrate|yardCrates|barrels?|kegs?|drums?|sacks?|sackPile|boxes|box|boxStack|chest|trunk|powderChest|strongbox|gasBottles)$/i],
  ['sign', /^(sign|signpost|signPost|warnSign|bladeSign|boardSign|signAt|globeSign|shuttleBoard|chalkboard|easel|menuBoard|poster|hangingSign|signLanding|signGorge|signLift|signTop|signGate|signObs)$/i],
  ['pot', /^(bin|bins|pot|pots|planter|herbPot|flowerBox|boxPlanter|pottedPlant|bushUrn|ballastPot|flowerTub|tub|umbrellaStand|basket)$/i],
];
const NOT_IN_WAY = /crystal|rock|boulder|stalag|door|gate|step|stair|mat|rug|frame|porch|awning|arch|threshold|signPlate|kerb|sill|lintel|ladder|hatch|mouth|rail|fence|wall|coping|drift|column|pillar|beam|post$|pole|cable|pipe|line|laundry|banner|canopy|tent|stall|cart|mast|crane|tower|house|well/i;
const HUNG = /hang|sconce|chandelier|bell|wire|cable|washing|awning|canopy|sail|kite|bird|cloud|light|glow|mist|spark|beam|net|rope|flag|bunting/i;
const BED = /flowerBed|tulipBed|trough|basin|bucket|garden|vegBed|herbBed|planter|well/i;

// the story's fixtures built outside any named maker (their position is a constant in their source file)
function storyFixtures() {
  const out = [];
  try {
    const src = fs.readFileSync(ROOT('src/game/story/hometap.js'), 'utf8');
    const m = /const YARD = \{ x: (-?[\d.]+), z: (-?[\d.]+) \}/.exec(src);
    if (m) out.push({ area: 'citadel', at: [+m[1], +m[2]], kind: 'tap', label: "the garden standpipe at Twinsen's door (story/hometap.js YARD, built by Prologue.decorate)", moves: 'story/hometap.js YARD: the standpipe group, its collider, its stream, the hand spot (touch) and the pipe running to it from the lane all key off YARD' });
  } catch { /* no fixture */ }
  return out;
}

// Citadel's path centre lines (world.js PATHS, read from the source: world.js imports three)
function citadelPaths() {
  try {
    const src = fs.readFileSync(ROOT('src/game/world.js'), 'utf8');
    const i = src.indexOf('export const PATHS = ['), j = src.indexOf('\n];', i);
    const body = src.slice(i + 'export const PATHS = '.length, j + 2).replace(/\/\/[^\n]*/g, '');
    return Function('return ' + body)();
  } catch { return null; }
}
function segNearest(x, z, a, b) {
  const ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez; let t = L2 ? ((x - a[0]) * ex + (z - a[1]) * ez) / L2 : 0; t = Math.max(0, Math.min(1, t));
  const q = [a[0] + ex * t, a[1] + ez * t]; return { d: Math.hypot(x - q[0], z - q[1]), q, dir: L2 ? [ex / Math.sqrt(L2), ez / Math.sqrt(L2)] : [1, 0] };
}
function pathNear(paths, x, z) {
  let best = { d: 1e9 };
  for (const p of paths) for (let i = 0; i < p.length - 1; i++) { const r = segNearest(x, z, p[i], p[i + 1]); if (r.d < best.d) best = r; }
  return best;
}

// --- geometry
function inside(h, p) {
  if (h.length < 3) return false; let s = 0;
  for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(c) < 1e-12) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; }
  return true;
}
function distToHull(h, p) {
  if (inside(h, p)) return 0; let best = 1e9;
  for (let i = 0; i < h.length; i++) { const r = segNearest(p[0], p[1], h[i], h[(i + 1) % h.length]); if (r.d < best) best = r.d; }
  return best;
}
const hullDist = (A, B) => (pen2(A, B) > 0 ? 0 : Math.min(...A.map((p) => distToHull(B, p)), ...B.map((p) => distToHull(A, p))));
function colHull(c) {
  if (c.t === 'cyl') { const h = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; h.push([c.x + Math.cos(a) * c.r, c.z + Math.sin(a) * c.r]); } return h; }
  const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), out = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = sx * c.hw, lz = sz * c.hd; out.push([c.x + lx * cs + lz * sn, c.z - lx * sn + lz * cs]); }
  return out;
}
const bbox = (h) => { let x0 = 1e9, z0 = 1e9, x1 = -1e9, z1 = -1e9; for (const [x, z] of h) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); z0 = Math.min(z0, z); z1 = Math.max(z1, z); } return [x0, z0, x1, z1]; };
const COMPASS = ['+z', '+x+z', '+x', '+x-z', '-z', '-x-z', '-x', '-x+z'];
const towards = (d) => COMPASS[(Math.round(Math.atan2(d[0], d[1]) / (Math.PI / 4)) + 8) % 8];

function kindOf(P) {
  const names = [P.name, (P.inst || '').split('#')[0].split(':')[0], (P.maker || '').split('@')[0].split('.').pop()];
  for (const [k, re] of KINDS) if (names.some((n) => n && re.test(n))) return k;
  return null;
}

// the pieces of one area (as tests/lib/placejudge.mjs judgeOut builds them: the Kit's and those built outside it)
function areaPieces(A) {
  const pj = pieces(A);
  const kit = pj.list.map((P) => ({ name: P.name, maker: 'Kit', src: P.f.src, parts: P.parts, hull: P.hull, y0: P.y0, y1: P.y1, mid: P.mid, g: P.f.g ?? P.y0, i: P.f.i, fwd: P.f.fwd, kit: true }));
  const own = (A.out?.pieces || []).map((P) => ({ ...P, i: 100000 + P.i, g: P.g?.[0] ?? P.y0, kit: false }));
  return { list: [...kit, ...own], structure: pj.structure };
}

export function judgeLogic(id, A, opts = {}) {
  const { paths = null, fixtures = [] } = opts;
  const O = A.out || null, outdoor = !!A.outdoor;
  const { list, structure } = areaPieces(A);
  const find = [];
  const C = A.c || [0, 0];
  const at = (p) => [r2(p[0] - C[0]), r2(p[1] - C[1])];
  for (const P of list) {
    P.kind = kindOf(P);
    const fx = fixtures.find((f) => f.area === id && Math.hypot(f.at[0] - P.mid[0], f.at[1] - P.mid[1]) < 0.35 && P.y1 - P.g >= 0.5 && P.y0 - P.g < 0.3);   // (not its water stream)
    if (fx) { P.kind = fx.kind; P.fixture = fx; }
    P.h = P.y1 - P.y0; P.lift = P.y0 - P.g;
    P.flat = P.h < 0.05;
    P.stands = !P.flat && P.lift < 0.2 && P.h >= 0.25 && !P.veg;
    P.rad = Math.max(...P.hull.map((h) => Math.hypot(h[0] - P.mid[0], h[1] - P.mid[1])));
  }
  // obstacles (a wall for the rules): [hull, y0, y1, what, self?]
  const obs = [];
  if (O) {
    for (const w of O.walls || []) obs.push([w[0], w[1], w[2], 'a wall']);
    for (const c of O.solid || []) obs.push([colHull(c), c.bottom ?? -50, c.top, 'a building']);
  }
  for (const s of structure) if (s[2] - s[1] >= 1.2) obs.push([s[0], s[1], s[2], 'a wall']);
  if (!outdoor) for (const c of A.cols || []) if (c.top - (c.bottom || 0) >= 1.9 && !c.ns && !c.st) obs.push([colHull(c), c.bottom || 0, c.top, 'a wall']);
  for (const P of list) if (!P.veg && P.h >= 1.2 && P.lift < 0.5 && !HUNG.test(P.name) && P.kind !== 'lamp' && P.kind !== 'tap' && P.kind !== 'sign' && P.kind !== 'notice' && !/lamp|lantern|pole|post$|mast|sign|fence|rail/i.test(P.name)) obs.push([P.hull, P.y0, P.y1, `a tall piece (${P.name})`, P]);
  const hedges = list.filter((P) => P.veg && P.h >= 0.6).map((P) => [P.hull, P.y0, P.y1, `a hedge or tree (${P.name})`, P]);
  const grid = new Map(), CELL = 1;
  const index = (o) => { const [x0, z0, x1, z1] = bbox(o[0]); for (let gx = Math.floor(x0 / CELL); gx <= Math.floor(x1 / CELL); gx++) for (let gz = Math.floor(z0 / CELL); gz <= Math.floor(z1 / CELL); gz++) { const k = gx + ',' + gz; let L = grid.get(k); if (!L) grid.set(k, (L = [])); L.push(o); } };
  obs.forEach(index);
  const hgrid = new Map(); for (const o of hedges) { const [x0, z0, x1, z1] = bbox(o[0]); for (let gx = Math.floor(x0); gx <= Math.floor(x1); gx++) for (let gz = Math.floor(z0); gz <= Math.floor(z1); gz++) { const k = gx + ',' + gz; let L = hgrid.get(k); if (!L) hgrid.set(k, (L = [])); L.push(o); } }
  const inFloor = (q) => outdoor || !A.bounds?.length || A.bounds.some((b) => q[0] >= b.x0 - 0.02 && q[0] <= b.x1 + 0.02 && q[1] >= b.z0 - 0.02 && q[1] <= b.z1 + 0.02);
  const blockAt = (q, gy, self, withHedge) => {
    if (!inFloor(q)) return "the room's wall";
    const k = Math.floor(q[0] / CELL) + ',' + Math.floor(q[1] / CELL);
    for (const o of grid.get(k) || []) if (o[4] !== self && o[1] < gy + 1.3 && o[2] > gy + 0.3 && inside(o[0], q) && !(o[3] === 'a building' && inside(o[0], self.mid))) return o[3];
    if (withHedge) for (const o of hgrid.get(Math.floor(q[0]) + ',' + Math.floor(q[1])) || []) if (o[4] !== self && inside(o[0], q)) return o[3];
    return null;
  };
  const extent = (P, d) => Math.max(...P.hull.map((h) => (h[0] - P.mid[0]) * d[0] + (h[1] - P.mid[1]) * d[1]));
  // free distance from the piece's edge along d to a wall (max: none within it)
  const ray = (P, d, max, withHedge = false, self = P) => {
    const e = extent(P, d);
    for (let t = 0.02; t <= max; t += 0.05) { const q = [P.mid[0] + d[0] * (e + t), P.mid[1] + d[1] * (e + t)]; const b = blockAt(q, P.g, self, withHedge); if (b) return { d: t, what: b, q }; }
    return { d: max, what: null };
  };
  const clear = (P, max = 4) => {
    let best = { d: max, what: null, dir: null };
    for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, d = [Math.sin(a), Math.cos(a)]; const r = ray(P, d, max); if (r.d < best.d) best = { ...r, dir: d }; }
    return best;
  };
  // doors: outdoors the story's and the houses' (deduped), indoors the room's exits (their way in: toward the landing spot)
  const doors = [];
  if (outdoor) {
    for (const d of O?.doors || []) {
      const twin = doors.find((e) => Math.hypot(e.x - d.x, e.z - d.z) < 0.3);
      if (twin) { if (d.ry != null && twin.ry == null) twin.ry = d.ry; if (/:/.test(d.to)) twin.to = d.to; continue; }
      doors.push({ x: d.x, z: d.z, to: d.to || '?', ry: d.ry ?? null, u: null });
    }
    for (const d of doors) if (d.ry != null) d.u = [Math.sin(d.ry), Math.cos(d.ry)];
  } else {
    for (const e of A.exits || []) {
      const to = A.spawn && Math.hypot(A.spawn[0] - e.x, A.spawn[1] - e.z) > 0.5 ? A.spawn : A.c;
      let u = [to[0] - e.x, to[1] - e.z]; const L = Math.hypot(u[0], u[1]) || 1; u = [u[0] / L, u[1] / L];
      doors.push({ x: e.x, z: e.z, to: e.to || '?', u, inside: true });
    }
  }
  const doorDist = (P) => { let best = { d: 1e9, door: null }; for (const d of doors) { const v = distToHull(P.hull, [d.x, d.z]); if (v < best.d) best = { d: v, door: d }; } return best; };
  const add = (rule, sev, P, what, measure, spot, extra = {}) => find.push({ area: id, rule, sev, item: P.fixture ? 'tap (garden standpipe)' : P.name, kind: P.kind, maker: P.maker, frame: P.i, at: at(P.mid), world: [r2(P.mid[0]), r2(P.mid[1])], y: r2(P.y0), h: r2(P.h), what, measure, spot, fixture: P.fixture?.label || null, moves: P.fixture?.moves || null, hull: P.hull, y0: P.y0, y1: P.y1, ...extra });
  const spotAt = (p) => `(${r2(p[0] - C[0])}, ${r2(p[1] - C[1])})`;
  const wallSpot = (P, c, extra = '') => (c.what ? `against ${c.what} ${r2(c.d)} m toward ${towards(c.dir)}, at about ${spotAt([P.mid[0] + c.dir[0] * (c.d + P.rad * 0.5), P.mid[1] + c.dir[1] * (c.d + P.rad * 0.5)])}${extra}` : `no wall within reach: by the nearest building's wall or door instead${extra}`);
  const dressy = (P) => P.kind || (!P.kit && OUT_DRESS.test(P.name)) || (P.kit && !NOT_IN_WAY.test(P.name));
  const pathOf = (P) => (paths && id === 'citadel' ? [P.mid, ...P.hull].map((h) => pathNear(paths, h[0], h[1])).reduce((a, b) => (b.d < a.d ? b : a)) : null);

  for (const P of list) {
    if (P.veg || P.flat) continue;
    const inWay = P.stands && dressy(P) && !NOT_IN_WAY.test(P.name);
    // 1. door
    if (inWay) for (const d of doors) {
      if (Math.hypot(P.mid[0] - d.x, P.mid[1] - d.z) > P.rad + 2.5) continue;
      // (a piece on the door's point itself is the door's own frame, arch or porch, not something before it)
      if (distToHull(P.hull, [d.x, d.z]) < 0.15) continue;
      if (d.u) {
        const n = [-d.u[1], d.u[0]], a0 = -0.2, a1 = d.inside ? 1.0 : 1.0, hw = d.inside ? 0.5 : 0.6;
        const lane = [[d.x + n[0] * hw + d.u[0] * a0, d.z + n[1] * hw + d.u[1] * a0], [d.x - n[0] * hw + d.u[0] * a0, d.z - n[1] * hw + d.u[1] * a0], [d.x - n[0] * hw + d.u[0] * a1, d.z - n[1] * hw + d.u[1] * a1], [d.x + n[0] * hw + d.u[0] * a1, d.z + n[1] * hw + d.u[1] * a1]];
        const pe = Math.max(0, ...P.parts.filter((q) => q[0].length >= 3 && q[1] < P.g + 1.9 && q[2] > P.g + 0.1).map((q) => pen2(q[0], lane)));
        if (pe >= 0.05) {
          const side = Math.sign((P.mid[0] - d.x) * n[0] + (P.mid[1] - d.z) * n[1]) || 1;
          const tgt = [d.x + n[0] * side * (hw + P.rad + 0.5) + d.u[0] * (P.rad + 0.1), d.z + n[1] * side * (hw + P.rad + 0.5) + d.u[1] * (P.rad + 0.1)];
          add('door', 100 + pe * 10, P, `stands in front of the door to ${d.to}`, `${Math.round(pe * 100)} cm into the ${hw * 2} m wide, 1 m deep area ${d.inside ? 'inside the room from its exit' : 'before the door'}`, `beside the door, not before it: against the wall ${r2(hw + P.rad + 0.5)} m to its side, at about ${spotAt(tgt)}`, { door: d.to });
          break;
        }
      } else {
        const dd = distToHull(P.hull, [d.x, d.z]);
        // (a piece on the trigger point itself is the door's own frame or porch, not something before it)
        // (the facing unknown: a piece against a wall there most likely stands beside the door, not before it)
        if (dd < 1.0 && clear(P, 0.3).d < 0.3) { add('doorside', 30, P, `stands within 1 m of the door to ${d.to}, against the wall (most likely beside it; the door's facing is not recorded)`, `${r2(dd)} m from the door's trigger point; a wall within 0.3 m`, 'check in play: if it is before the door, at least 1 m to its side against the wall', { door: d.to }); break; }
        if (dd >= 0.15 && dd < 1.0) { add('door', 95 + (1 - dd) * 10, P, `stands within 1 m of the door to ${d.to} (its facing is not recorded)`, `${r2(dd)} m from the door's trigger point`, `at least 1 m to the side of the door, against its wall`, { door: d.to }); break; }
      }
    }
    // 2. narrow walkway / 3. path or walkway middle
    if (inWay && O) for (const s of O.walks || []) {
      if (Math.abs(P.y0 - s.top) > 0.3) continue;
      const w = 2 * Math.min(s.hw, s.hd);
      const h = colHull(w < 1.6 ? s : (s.hw < s.hd ? { ...s, hw: Math.max(0.05, s.hw - 0.4) } : { ...s, hd: Math.max(0.05, s.hd - 0.4) }));
      const pe = Math.max(0, ...P.parts.filter((q) => q[0].length >= 3).map((q) => pen2(q[0], h)));
      if (pe < 0.06) continue;
      if (w < 1.6) add('narrow', 90 + pe * 10, P, `stands on a walkway ${r2(w)} m wide (narrower than 1.6 m)`, `${Math.round(pe * 100)} cm into the walkway's brick at ${spotAt([s.x, s.z])}`, 'off the walkway: on the landing at its end or the wider deck beside it');
      else add('path', 70 + pe * 10, P, `stands in the middle of a walkway or bridge (${r2(w)} m wide)`, `${Math.round(pe * 100)} cm into its middle (its width less 0.4 m each side)`, 'at the walkway\'s edge, along its rail');
      break;
    }
    const pn = pathOf(P);
    P.pathD = pn ? pn.d : null;
    if (inWay && pn && pn.d < 0.6 && P.kind !== 'lamp' || inWay && pn && pn.d < 0.6 && P.kind === 'lamp') {
      const away = [P.mid[0] - pn.q[0], P.mid[1] - pn.q[1]], L = Math.hypot(...away) || 1, ad = L < 0.05 ? [-pn.dir[1], pn.dir[0]] : [away[0] / L, away[1] / L];
      const tgt = [pn.q[0] + ad[0] * (2.2 + P.rad), pn.q[1] + ad[1] * (2.2 + P.rad)];
      add('path', 70 + (0.6 - pn.d) * 10, P, `stands in the middle of a path`, `its footprint ${r2(pn.d)} m from the path's centre line (world.js PATHS)`, `at the path's edge, ${r2(2.2 + P.rad)} m from its centre line, at about ${spotAt(tgt)}`);
    }
    if (!P.kind) continue;
    // 4. purpose rules
    if (P.kind === 'tap') {
      const c = clear(P, 4), dn = doorDist(P);
      const near = (re, r) => list.some((Q) => Q !== P && re.test(Q.name + ' ' + (Q.maker || '')) && hullDist(P.hull, Q.hull) < r);
      const under = list.some((Q) => Q !== P && /basin|bucket|drain|trough|sink/i.test(Q.name) && hullDist(P.hull, Q.hull) < 0.3) || !!P.fixture;   // (hometap.js: a bucket under it)
      let spot;
      if (dn.door && dn.d < 5 && dn.door.u) {
        const d = dn.door, n = [-d.u[1], d.u[0]], side = Math.sign((P.mid[0] - d.x) * n[0] + (P.mid[1] - d.z) * n[1]) || 1;
        // (onto the wall's face: from 1.2 m beside the door's point, back toward the house until a wall)
        let q = [d.x + n[0] * side * 1.2 + d.u[0] * 0.5, d.z + n[1] * side * 1.2 + d.u[1] * 0.5], hit = false;
        for (let t = 0; t <= 2.5; t += 0.05) { const r = [q[0] - d.u[0] * t, q[1] - d.u[1] * t]; if (blockAt(r, P.g, P)) { q = [r[0] + d.u[0] * 0.15, r[1] + d.u[1] * 0.15]; hit = true; break; } }
        spot = `on the ${hit ? 'wall' : 'front'} beside the door to ${d.to}, 1.2 m to its side${hit ? ', against the wall\'s face' : ''}, at about ${spotAt(q)}; spout at hand height (~0.8 m), a bucket under it`;
      } else spot = wallSpot(P, c, ', spout at hand height (~0.8 m), a basin or bucket under it');
      const onPath = P.pathD != null && P.pathD < 1.6;
      if (c.d >= 0.4) add('tapfree', 60 + (onPath ? 10 : 0) + Math.min(c.d, 4), P, `stands free${onPath ? ' at the side of a path' : ''}, not on a wall or post`, `${c.what ? r2(c.d) + ' m to the nearest wall (' + c.what + ')' : 'no wall within 4 m'}${P.pathD != null ? `; ${r2(P.pathD)} m from the path's centre line` : ''}; door ${dn.door ? r2(dn.d) + ' m (' + dn.door.to + ')' : 'none'}; ${under ? 'a bucket or basin under it' : 'nothing under it'}`, spot);
      if (!(dn.d < 4) && !near(BED, 2.5)) add('tapalone', 25, P, 'no door, garden bed or trough near it', `door ${dn.door ? r2(dn.d) : '—'} m; no bed, trough or basin within 2.5 m`, spot);
    }
    if (P.kind === 'bench' && P.parts.length) {
      let f = null;
      if (!P.kit) {
        const top = P.parts.reduce((a, p) => (p[2] > a[2] ? p : a));
        const tm = top[0].reduce((a, q) => [a[0] + q[0] / top[0].length, a[1] + q[1] / top[0].length], [0, 0]);
        const v = [P.mid[0] - tm[0], P.mid[1] - tm[1]], L = Math.hypot(...v); if (L >= 0.05) f = [v[0] / L, v[1] / L];
      } else if (P.fwd && Math.hypot(...P.fwd) > 0.5) f = P.fwd;
      if (!f) { P.unjudged = 'bench facing not known (no back higher than its seat)'; }
      else {
        const fr = ray(P, f, 0.8), bk = ray(P, [-f[0], -f[1]], 1.2, true);
        if (fr.what) add('benchwall', 50 + (0.8 - fr.d) * 10, P, `its seat faces ${fr.what} ${r2(fr.d)} m off`, `a ray from the seat's front edge along its facing meets ${fr.what} at ${r2(fr.d)} m (< 0.8 m)`, `turned round: its back to that ${fr.what.replace(/^a /, '')}, facing ${towards([-f[0], -f[1]])}`);
        else if (!bk.what && outdoor) {
          // (an edge: the ground drops ≥ 0.5 m behind it — read from the pieces' recorded ground is not possible: the
          //  terrain is not in the dump, so an edge is only a wall, hedge or tall piece here)
          const c = clear(P, 4);
          add('benchback', 20, P, 'nothing behind it: free-standing, its back to the open', `no wall, building, hedge or tall piece within 1.2 m behind it (facing ${towards(f)})`, c.what ? `back onto ${c.what} ${r2(c.d)} m toward ${towards(c.dir)}, facing away from it` : 'at the path\'s or square\'s edge, its back to the verge or a hedge');
        }
      }
    }
    if (P.kind === 'storage' && P.stands) {
      const c = clear(P, 4);
      const nb = list.some((Q) => Q !== P && !Q.veg && !Q.flat && Q.h >= 0.3 && Q.lift < 0.5 && hullDist(P.hull, Q.hull) < 0.8);
      if (c.d >= 1.2 && !nb) add('alone', 40 + Math.min(c.d, 4), P, 'stands alone in the open', `${c.what ? r2(c.d) + ' m to the nearest wall (' + c.what + ')' : 'no wall within 4 m'}; no other piece within 0.8 m`, wallSpot(P, c, ', with the other goods'));
    }
    if ((P.kind === 'sign' || P.kind === 'notice') && !P.kit) {
      const faces = P.parts.filter((p) => p[3] && p[3][2] === 1);
      if (!faces.length) P.unjudged = 'sign: no painted text plane recorded';
      for (const p of faces) {
        const n = p[3]; if (faces.some((m) => m[3][0] * n[0] + m[3][1] * n[1] < -0.7)) { P.twoSided = true; break; }
        const cpt = p[0].reduce((a, q) => [a[0] + q[0] / p[0].length, a[1] + q[1] / p[0].length], [0, 0]);
        const pseudo = { ...P, mid: cpt, hull: [cpt] };
        const fr = ray(pseudo, [n[0], n[1]], 0.6, false, P);
        if (fr.what) { add('signaway', 50 + (0.6 - fr.d) * 10, P, `its text faces ${fr.what} ${r2(fr.d)} m off`, `a ray from the text plane along its normal meets ${fr.what} at ${r2(fr.d)} m`, `turned round, its text toward ${towards([-n[0], -n[1]])}, the open side`); break; }
        let ap = null, from = '';
        if (pn && pn.d > 0.5 && pn.d < 6) { ap = [pn.q[0] - P.mid[0], pn.q[1] - P.mid[1]]; from = `the path ${r2(pn.d)} m off`; }
        else { const dn = doorDist(P); if (dn.d < 8 && dn.d > 0.5) { ap = [dn.door.x - P.mid[0], dn.door.z - P.mid[1]]; from = `the door to ${dn.door.to} ${r2(dn.d)} m off`; } }
        if (!ap) { P.unjudged = 'sign: no path or door within reach to face'; break; }
        const L = Math.hypot(...ap), cosA = (n[0] * ap[0] + n[1] * ap[1]) / L;
        if (cosA < -0.5) add(P.kind === 'notice' ? 'noticeoff' : 'signaway', 50 + (-cosA) * 5, P, `shows its back to the approach (${from})`, `text faces ${towards(n)}, the approach is toward ${towards([ap[0] / L, ap[1] / L])} (${Math.round(Math.acos(cosA) * 180 / Math.PI)}° away)`, `turned to face ${towards([ap[0] / L, ap[1] / L])}, toward ${from.replace(/ [\d.]+ m off$/, '')}`);
        break;
      }
    }
    if (P.kind === 'notice') {
      const dn = doorDist(P);
      if (!(dn.d < 3) && !(P.pathD != null && P.pathD < 3)) add('noticeoff', 35, P, 'not by a door or a path', `door ${dn.door ? r2(dn.d) + ' m' : 'none'}${P.pathD != null ? `, path ${r2(P.pathD)} m` : ''}`, dn.door ? `beside the door to ${dn.door.to}, facing its approach` : 'at the path\'s edge, facing it');
    }
    if (P.kind === 'lamp' && P.stands && P.h >= 1.5 && outdoor) {
      const c = clear(P, 2);
      if (P.pathD != null && P.pathD >= 4 && c.d >= 2) add('lampopen', 15, P, 'stands in the open, lighting no path or wall', `${r2(P.pathD)} m from the nearest path's centre line; no wall within 2 m`, 'at the edge of the nearest path or square, 2-2.5 m from its centre line');
    }
    if (P.kind === 'pot' && P.stands) {
      const c = clear(P, 3), dn = doorDist(P);
      if (c.d >= 0.6 && !(dn.d < 2.5)) add('potaway', 10 + Math.min(c.d, 3), P, 'stands away from every wall and door', `${c.what ? r2(c.d) + ' m to the nearest wall (' + c.what + ')' : 'no wall within 3 m'}; door ${dn.door ? r2(dn.d) + ' m' : 'none'}`, wallSpot(P, c, ''));
    }
  }
  // lamps' spacing along Citadel's paths (an area note, not a finding per lamp)
  let lampNote = null;
  if (paths && id === 'citadel') {
    const L = list.filter((P) => P.kind === 'lamp' && P.stands && P.h >= 1.5 && P.pathD != null && P.pathD < 4);
    const nn = L.map((P) => Math.min(...L.filter((Q) => Q !== P).map((Q) => Math.hypot(P.mid[0] - Q.mid[0], P.mid[1] - Q.mid[1])))).filter(Number.isFinite).sort((a, b) => a - b);
    if (nn.length) lampNote = { lamps: L.length, nnMin: r2(nn[0]), nnMed: r2(nn[nn.length >> 1]), nnMax: r2(nn[nn.length - 1]), close: nn.filter((v) => v < 3).length };
  }
  const kinds = {}; for (const P of list) if (P.kind) kinds[P.kind] = (kinds[P.kind] || 0) + 1;
  const unjudged = list.filter((P) => P.unjudged).map((P) => P.unjudged).reduce((a, w) => (a[w] = (a[w] || 0) + 1, a), {});
  return { id, pieces: list.length, kinds, doors: doors.length, doorsFacing: doors.filter((d) => d.u).length, walks: O?.walks?.length || 0, paths: !!(paths && id === 'citadel'), unjudged, lampNote, find };
}

export function runAll(D, { only = null } = {}) {
  const paths = citadelPaths(), fixtures = storyFixtures();
  const res = [];
  for (const [id, A] of Object.entries(D)) { if (only && !only.includes(id)) continue; res.push(judgeLogic(id, A, { paths, fixtures })); }
  // fixtures not found among the pieces (so the user's example is never silently missing)
  const missing = fixtures.filter((f) => !res.some((r) => r.find.some((x) => x.fixture === f.label)) && !res.some((r) => r.id === f.area && r.kinds));
  return { res, fixtures, missing, paths: !!paths };
}
