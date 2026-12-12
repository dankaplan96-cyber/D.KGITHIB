// CLUTTER-613, the judgement (Node side, pure): from what tests/lib/clutter613.js gathered in one area, the inventory of
// placed props and the spots a player could read as a mistake. tests/clutter613.mjs runs it; the pictures are judged by eye.
//   inventory(id, A)  → props: { k, kind, src (kit | out | citydress | giver | dress139 | nature142), x, z, size [w, d, h],
//                       y0, y1, g, hull, veg, flat, hung, arch, sign, stands, maker }
//   findings(id, A, props, { people, left }) → [{ type, sev, x, z, what, measure, ks: [prop k, ...] }]
//     pair     two props of one kind (the same name, or the same shape to 6 %) closer than max(1.2 m, 1.5 x their size),
//              not one on the other; `same builder` when one call placed both (a set: lower)
//     row      three or more of one kind in a line at even spacing (a copy-paste row)
//     overlap  two standing props whose footprints overlap by more than 25 % of the smaller, at the same height
//     near     outdoors, two props of different builders with less than 0.3 m between their footprints
//     inwall   a prop's middle more than 0.25 m inside a building's or wall's collider
//     door     a standing prop within 0.9 m of a door's or exit's trigger centre
//     path     a standing prop within 0.5 m of a path's centre line (Citadel)
//     dense    a 4 x 4 m cell holding more props than nearly every other cell of the area (the top few %)
//     float / sunk   a prop's base more than 0.12 m over / under the ground under it, nothing carrying it
//     person   a person's stop inside a standing prop
//     place:*  what tests/lib/placejudge.mjs's judge()/judgeOut() find (inside, wall, float, sunk, door, stair, walk),
//              less tests/place-scan.mjs's LEFT list
//   spots(findings, props) → the findings grouped by place (3 m), worst first, each with its outlines for the picture
// Sign against sign is SIGNS-613's (not listed here); a sign against another prop is.
import fs from 'node:fs';
import { pieces, judge, judgeOut, OUT_DRESS } from './placejudge.mjs';

const r2 = (v) => Math.round(v * 100) / 100;
const FLAT = /^(rug|mat|carpet|decal|papers|ledger|pinnedSheet|stain|puddle|shadow|tile|drift\w*|path|paving|patch|kerb\w*|curbs?|road|floor|ground|field\w*|lawn|sand\w*|shore\w*)s?$/i;
const WALLMOUNT = /^(frame|painting|wallShelf|wallSconce|wallClock|toolBoard|chalkboard|noticeBoard|hangingSign|pinnedSheet|gauge|cableTray|pipeline|valveWheel|hangingLamp|bulb|curtain|window\w*|sign|banner|poster|plaque|paperRun|map|chart|shelfRow|shutter\w*|awning\w*|wallLamp|sconce)$/i;
// what a place is made of or fenced with: rows and joints of these are meant
const ARCH = /^(cage|win|peek|cheek|cap|pipeRun|drawPipe|makeValve|ropeSeg|fieldRing|awningCorner|rockWallRun|column|ibeam|beam|pillar|post|posts|railing|railRun|rail|gargoylePost|postLamp|arch|crystals?|stalagmites?|wallLamp|signPlate|cableTray|pipeline|pipe|tilt|gatePillar|wallRun|wall\w*|fence\w*|meshFence|gateLeaf|gate|bollard\w*|kerb\w*|curbs?|step\w*|stair\w*|pier\w*|plank\w*|deck\w*|bridge\w*|quay\w*|jetty|dock\w*|pile|piles|piling\w*|mooring\w*|buttress\w*|battlement\w*|merlon\w*|window\w*|door\w*|roof\w*|chimney\w*|house\w*|hall|tower\w*|shell|floor\w*|ceiling\w*|lamp|lamps|lampPost|streetLamp|lantern\w*|pew|pews|track\w*|sleeper\w*|tie|ties|rails|cobble\w*|slab\w*|paving\w*|tile\w*|brick\w*|stone\w*|block\w*|plinth|pylon\w*|strut\w*|truss\w*|rafter\w*|joist\w*|girder\w*|hedge\w*|terrace\w*|ramp\w*|ledge\w*|shelf\w*|locker\w*|bunk\w*|cot|cots|stall\w*Post|tentPeg|peg|guy\w*|rope\w*|cable\w*|wire\w*|chain\w*|line|hangingLine|laundry|vine\w*|ivy)$/i;
const GENERIC = /^(custom|fn|pv|p|a\d*|k\d*|decorate|update|at|put|build\w*|make\w*|add\w*|dress\w*|place\w*|scatter\w*|_build|inst|batch|merged|mesh|part|piece|prop|thing|item|group|\?|anonymous|new|init|setup|create\w*|draw\w*|lay\w*|fill\w*|\w)$/i;
const SEAT = /^(chair|officeChair|armchair|stool|barStool|bench|waitingBench|parkBench|seat|sofa|deckChair|pew|pews|bed|cot|bunk|cushion|logSeat|hammock|throne|saddle)s?$/i;
const SIGN = /sign|notice|placard|plaque|poster|timetable|departure|^board|Board$|board-|warn|stopPost|CartStops|milestone|waymark|mailPost|mailbox|letterbox|^bin$|litterBin|trashBin/i;
const NOT_SIGN = /cupboard|sideboard|keyboard|boardwalk|floorboard|clipboard|signal|^design|assign|^boards$|surfboard|skateboard|dashboard|ironingBoard|boarding|toolBoard|chalkboard|blackboard/i;
const ROCK = /rock|boulder|stalag|crystal|stone|cliff|scree|rubble|drift|dune|mound|ice|snow/i;
const NOSUNK = /crystal|boulder|rock|stalag|egg|spike|root|stone|stump|pile|block|post|pole|laundry|line|lamp|mast|signpost|windsock|fence|rail|tree|bush|shrub|reed|grass|plant|cactus|palm|drift|tent|peg|anchor|buoy|boat|skiff|hull|wreck|drift|log/i;
const isSign = (n) => SIGN.test(n) && !NOT_SIGN.test(n);
// Part 6 (Principal Island, p68*): the island's pieces that are one thing drawn in parts, by kind ([a, b] either way): a
// lantern's or a lamp's flame, a stall's goods and its baskets or fish crates on the counter, a cart's wheels, a flag on
// its pole, the Library's ladder at its shelf, the council's chairs under the curved table's rim, the heat column's pipe
// run. And two hand-built parts of one builder's file (a pole and its finial, the bandstand's bars on its posts): one maker.
const SET68 = [[/^flames$/, /Lantern$|^readingTable$|^k146lampPost$/], [/^stall$/, /^k146stall/], [/^k146(breadBasket|fishCrate)\d$/, /^k146stall/],
  [/CartWheel$/, /^k146(hand|flower)Cart$/], [/^flag$/, /^flagpole$/], [/^ladder$/, /^shelf160$/], [/^councilChair$/, /^councilTable$/],
  [/^(pipeTee|jointBroken|pipeElbow|pipeStraight)$/, /^(heatColumn|pipeTee|jointBroken|pipeElbow|pipeStraight|tapDry)$/]];
const fileOf = (mk) => /@([\w.-]+\.m?js)/.exec(mk || '')?.[1] || null;
export const set68 = (id, a, b) => /^p68/.test(id || '') && (SET68.some(([x, y]) => (x.test(a.kind) && y.test(b.kind)) || (x.test(b.kind) && y.test(a.kind)))
  || (!a.kit68 && !b.kit68 && a.src === 'out' && b.src === 'out' && fileOf(a.maker) && fileOf(a.maker) === fileOf(b.maker)));
// (hung on a wall or carried at a height by design, not standing: the HQ's valve panel and its wheels and needles, the pipes)
const HUNG68 = /^(valvePanel|valveWheel|gaugeNeedle|pipeRun|pipeTee|jointBroken|pipeElbow|pipeStraight|sunbridgeBoardWall|wallLantern|flag)$/;
// outdoors a piece built outside the Kit is named by its builder's function: a prop is one whose name says so
// (placejudge.mjs OUT_DRESS, and these); the rest are a building's or a site's own parts (a platform's planks, a rail)
const DRESS_MORE = /heatPost|^pot|tub|churn|bottle|bucket|broom|^urn|vase|amphora|stack|coil|buoy|anchor|scooter|pump|loom|quern|oven|saddle|snowshoe|chime|basin|scales|statue|hay|woodpile|logs|machine|generator|^tank|drum|gasBottle|cask|hutch|kennel|trap|sledge|sled|anvil|forge|grindstone|sundial|birdbath|scarecrow|wheelbarrow|barrow|luggage|suitcase|trolley|pram/i;

// ---- convex polygons
const area = (h) => { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; s += a[0] * b[1] - a[1] * b[0]; } return Math.abs(s) / 2; };
function clip(A, B) {   // A ∩ B (Sutherland–Hodgman; both convex, any winding)
  const ccw = (h) => { let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; s += a[0] * b[1] - a[1] * b[0]; } return s > 0 ? h : h.slice().reverse(); };
  let out = ccw(A); const C = ccw(B);
  for (let i = 0; i < C.length && out.length; i++) {
    const a = C[i], b = C[(i + 1) % C.length], inp = out; out = [];
    const side = (p) => (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]);
    for (let j = 0; j < inp.length; j++) {
      const p = inp[j], q = inp[(j + 1) % inp.length], sp = side(p), sq = side(q);
      if (sp >= 0) out.push(p);
      if ((sp >= 0) !== (sq >= 0)) { const t = sp / (sp - sq); out.push([p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t]); }
    }
  }
  return out;
}
const inside = (h, p) => { if (h.length < 3) return false; let s = 0; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length]; const c = (b[0] - a[0]) * (p[1] - a[1]) - (b[1] - a[1]) * (p[0] - a[0]); if (Math.abs(c) < 1e-12) continue; if (!s) s = Math.sign(c); else if (Math.sign(c) !== s) return false; } return true; };
const distToHull = (h, p) => { if (inside(h, p)) return 0; let best = 1e9; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], ex = b[0] - a[0], ez = b[1] - a[1], L2 = ex * ex + ez * ez; let t = L2 ? ((p[0] - a[0]) * ex + (p[1] - a[1]) * ez) / L2 : 0; t = Math.max(0, Math.min(1, t)); best = Math.min(best, Math.hypot(p[0] - a[0] - ex * t, p[1] - a[1] - ez * t)); } return best; };
// how deep p is inside h (0 outside)
const depthIn = (h, p) => { if (!inside(h, p)) return 0; let best = 1e9; for (let i = 0; i < h.length; i++) { const a = h[i], b = h[(i + 1) % h.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez) || 1; best = Math.min(best, Math.abs((p[0] - a[0]) * ez - (p[1] - a[1]) * ex) / L); } return best; };
// the footprint's width and length (the narrowest span over its edges' normals, and the span along that edge) and its turn
function dims(h) {
  let w = 1e9, l = 0, ang = 0;
  for (let i = 0; i < h.length; i++) {
    const a = h[i], b = h[(i + 1) % h.length], ex = b[0] - a[0], ez = b[1] - a[1], L = Math.hypot(ex, ez); if (L < 1e-6) continue;
    const nx = -ez / L, nz = ex / L; let lo = 1e9, hi = -1e9, lo2 = 1e9, hi2 = -1e9;
    for (const q of h) { const d = q[0] * nx + q[1] * nz, e = q[0] * ex / L + q[1] * ez / L; lo = Math.min(lo, d); hi = Math.max(hi, d); lo2 = Math.min(lo2, e); hi2 = Math.max(hi2, e); }
    if (hi - lo < w) { w = hi - lo; l = hi2 - lo2; ang = Math.atan2(ex, ez); }
  }
  return { w: w === 1e9 ? 0 : w, l, ang };
}
const colHull = (c) => {
  if (c.t === 'cyl') { const h = []; for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; h.push([c.x + Math.cos(a) * c.r, c.z + Math.sin(a) * c.r]); } return h; }
  const cs = Math.cos(c.rot || 0), sn = Math.sin(c.rot || 0), out = [];
  for (const [sx, sz] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) { const lx = sx * c.hw, lz = sz * c.hd; out.push([c.x + lx * cs + lz * sn, c.z - lx * sn + lz * cs]); }
  return out;
};

// tests/place-scan.mjs's LEFT list (measured and left by PLACE-1/2/3, each with its reason), read from its source
export function leftList() {
  try {
    const src = fs.readFileSync(new URL('../place-scan.mjs', import.meta.url), 'utf8');
    const m = /const LEFT = (\[[\s\S]*?\n\]);/.exec(src);
    return m ? new Function('return ' + m[1])() : [];
  } catch { return []; }
}

export function inventory(id, A) {
  const props = [];
  const mk = (o) => {
    const d = dims(o.hull), h = o.y1 - o.y0, g = o.g;
    const flat = FLAT.test(o.kind) || h < 0.05;
    const hung = WALLMOUNT.test(o.kind) || (/^p68/.test(id) && HUNG68.test(o.kind)) || (g != null && o.y0 > g + 1.2) || /^(flowerBox|windowBox)$/.test(o.kind) && g != null && o.y0 > g + 0.4;
    const P = { k: props.length, ...o, x: r2(o.mid[0]), z: r2(o.mid[1]), size: [r2(d.w), r2(d.l), r2(h)], ang: d.ang, area: area(o.hull), flat, hung, arch: ARCH.test(o.kind), sign: isSign(o.kind), generic: GENERIC.test(o.kind) };
    P.stands = !flat && !hung && g != null && o.hull.length >= 3;
    props.push(P); return P;
  };
  for (const P of pieces(A).list) mk({ kind: P.name, src: 'kit', hull: P.hull, y0: P.y0, y1: P.y1, mid: P.mid, g: P.f.g, parts: P.parts, maker: 'kit#' + P.f.p, frame: P.f.i, ...(P.f.hid ? { hid: 1 } : {}) });
  for (const P of A.out?.pieces || []) {
    const gs = (P.g || []).filter((v) => v != null);
    mk({ kind: P.name || 'custom', src: 'out', hull: P.hull, y0: P.y0, y1: P.y1, mid: P.mid, g: P.g?.[0] ?? gs[0] ?? null, gAll: gs, parts: P.parts, maker: P.maker, ...(P.tagged && /^p68/.test(id) ? { kit68: true } : {}), veg: !!P.veg || /^(tulipFlush|flowers?|blooms?|petals?|leaves|tuft\w*)$/i.test(P.name || ''), inst: P.inst || null, path: P.path });
  }
  // what is placed from a list after the build: a piece the recorder already has (its point inside that piece's footprint,
  // at the ground) is that piece — it takes the list's name where its own is a builder's; the rest are pieces of their own
  for (const e of A.extra || []) {
    const host = props.find((P) => P.src !== e.src && P.stands && inside(P.hull, [e.x, e.z]) && Math.abs(P.y0 - e.g) < 0.6 && P.area < 12);
    if (host) { (host.tags ||= []).push(e.src + ':' + e.kind); if (host.generic && e.src !== 'giver') { host.kind = e.kind; host.generic = false; host.arch = ARCH.test(e.kind); host.sign = isSign(e.kind); } if (e.src === 'giver') host.giver = true; continue; }
    if (e.src === 'giver' && !e.col) { mk({ kind: e.kind, src: e.src, hull: e.hull, y0: e.g, y1: e.g + 0.02, mid: [e.x, e.z], g: e.g, marker: true, path: e.path }); continue; }
    mk({ kind: e.kind, src: e.src, hull: e.hull, y0: e.g, y1: e.top ?? e.g + 0.8, mid: [e.x, e.z], g: e.g, listed: true, flatList: e.solid === false, path: e.path, giver: e.src === 'giver' });
  }
  for (const P of props) if (P.flatList) { P.stands = false; P.flat = true; }
  // (part 6: on Principal Island a builder's unnamed part under 0.32 x 0.32 x 0.6 m is a flower of the ground cover, its
  //  head and stem: grown through a bench's or a wall's footprint it is not seen, so it is cover, not a prop)
  if (/^p68/.test(id)) for (const P of props) if (P.src === 'out' && !P.kit68 && /^(more|lawns7b|dressS1)$/.test(P.kind) && P.size[0] < 0.32 && P.size[1] < 0.32 && P.size[2] < 0.6) P.veg = true;
  return props;
}

export function findings(id, A, props, { people = [], left = [] } = {}) {
  const out = [];
  const add = (type, sev, P, what, measure, ks = [P.k]) => out.push({ type, sev, x: P.x, z: P.z, what, measure, ks });
  const cell = 4, grid = new Map();
  for (const P of props) { const key = Math.floor(P.x / cell) + ',' + Math.floor(P.z / cell); if (!grid.has(key)) grid.set(key, []); grid.get(key).push(P); }
  const nearby = (P, d) => { const o = [], gx = Math.floor(P.x / cell), gz = Math.floor(P.z / cell), n = Math.ceil(d / cell); for (let a = gx - n; a <= gx + n; a++) for (let b = gz - n; b <= gz + n; b++) for (const Q of grid.get(a + ',' + b) || []) if (Q !== P) o.push(Q); return o; };
  const diam = (P) => (P.size[0] + P.size[1]) / 2;
  const same = (a, b) => {
    if (!a.generic && !b.generic) return a.kind === b.kind && (a.kind !== 'custom');
    if (a.inst && b.inst) return a.inst.split('#')[0] === b.inst.split('#')[0] && Math.abs(a.size[2] - b.size[2]) < 0.06 * Math.max(a.size[2], 0.2);
    const eq = (u, v) => Math.abs(u - v) <= 0.06 * Math.max(u, v, 0.15);
    return a.maker === b.maker && eq(a.size[0], b.size[0]) && eq(a.size[1], b.size[1]) && eq(a.size[2], b.size[2]) && a.size[2] > 0.25;
  };
  const dress = (P) => P.stands && !P.arch && !P.veg && !P.marker && (P.src !== 'out' || P.listed || P.giver || P.kit68 || OUT_DRESS.test(P.kind) || DRESS_MORE.test(P.kind));
  const tag = (P) => `${P.kind}${P.src === 'kit' || P.src === 'out' ? '' : ' [' + P.src + ']'} (${P.x}, ${P.z})`;

  // ---- 1. pairs of one kind, and rows
  const paired = new Set(), byKind = new Map();
  for (const a of props) {
    if (!dress(a) || a.sign || ROCK.test(a.kind) || SEAT.test(a.kind) && a.src === 'kit') continue;
    for (const b of nearby(a, 6)) {
      if (b.k < a.k || !dress(b) || b.sign || !same(a, b)) continue;
      if (/^p68/.test(id) && /CartWheel$/.test(a.kind)) continue;   // (part 6: a cart's two wheels)
      const d = Math.hypot(a.x - b.x, a.z - b.z), lim = Math.max(1.2, 1.5 * (diam(a) + diam(b)) / 2);
      if (d >= lim) continue;
      if (Math.abs(a.y0 - b.y0) > 0.25 * Math.max(a.size[2], b.size[2], 0.3)) continue;   // (one on the other: a stack)
      const set = a.maker && a.maker === b.maker, turn = Math.abs(((a.ang - b.ang) % (Math.PI / 2) + Math.PI / 2) % (Math.PI / 2));
      const twin = Math.min(turn, Math.PI / 2 - turn) < 0.05;
      paired.add(a.k + ':' + b.k);
      add('pair', (set ? 25 : 62) + (twin ? 8 : 0), a, `two ${a.kind} ${r2(d)} m apart${set ? ' (same builder: a set)' : ''}${twin ? ', turned alike' : ''}: ${tag(a)} and ${tag(b)}`, `middles ${r2(d)} m apart, under ${r2(lim)} m`, [a.k, b.k]);
    }
    if (!a.generic) { if (!byKind.has(a.kind)) byKind.set(a.kind, []); byKind.get(a.kind).push(a); }
  }
  for (const [kind, L] of byKind) {
    if (L.length < 3 || L.length > 400) continue;
    const used = new Set();
    for (let i = 0; i < L.length; i++) for (let j = 0; j < L.length; j++) {
      if (i === j || used.has(L[i].k) || used.has(L[j].k)) continue;
      const a = L[i], b = L[j], dx = b.x - a.x, dz = b.z - a.z, d = Math.hypot(dx, dz);
      if (d < 0.3 || d > Math.max(4, 3 * diam(a))) continue;
      const row = [a, b];
      for (;;) { const t = row[row.length - 1], nx = t.x + dx, nz = t.z + dz; const c = L.find((q) => !row.includes(q) && Math.hypot(q.x - nx, q.z - nz) < 0.12 * d + 0.05); if (!c) break; row.push(c); }
      if (row.length < 3) continue;
      // (walked from its first: not the middle of a longer row already taken)
      if (L.some((q) => !row.includes(q) && Math.hypot(q.x - (a.x - dx), q.z - (a.z - dz)) < 0.12 * d + 0.05)) continue;
      for (const q of row) used.add(q.k);
      add('row', 30 + Math.min(20, row.length * 3), row[(row.length / 2) | 0], `${row.length} ${kind} in a line, ${r2(d)} m apart`, `even spacing ${r2(d)} m from ${tag(a)}`, row.map((q) => q.k));
    }
  }

  // ---- 2. footprints overlapping by more than a quarter
  for (const a of props) {
    if (!a.stands || a.marker) continue;
    for (const b of nearby(a, 8)) {
      if (b.k < a.k || !b.stands || b.marker) continue;
      if ((a.arch || a.veg && !a.listed) && (b.arch || b.veg && !b.listed)) continue;
      if (!dress(a) && !dress(b)) continue;
      if ((a.generic && a.src === 'out' && !a.listed) || (b.generic && b.src === 'out' && !b.listed)) continue;   // (a builder's own structure: not a prop)
      if (a.sign && b.sign) continue;
      if ((a.veg && !a.listed && a.size[2] <= 2.5) || (b.veg && !b.listed && b.size[2] <= 2.5)) continue;   // (flowers in their bed, a bush by a tub)
      if (ROCK.test(a.kind) && ROCK.test(b.kind)) continue;
      if (a.src === 'kit' && b.src === 'kit' && a.maker === b.maker && a.maker !== 'kit#-1') continue;   // (one recipe's pieces: a set)
      if (set68(id, a, b)) continue;   // (part 6: one thing in parts on Principal Island)
      const dy = Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0); if (dy < 0.1) continue;
      if (Math.hypot(a.x - b.x, a.z - b.z) > (a.size[1] + b.size[1]) / 2 + 0.6) continue;
      // (a tree: its trunk, not its crown)
      const ha = a.veg && a.size[2] > 2.5 ? [[a.x - 0.15, a.z - 0.15], [a.x + 0.15, a.z - 0.15], [a.x + 0.15, a.z + 0.15], [a.x - 0.15, a.z + 0.15]] : a.hull;
      const hb = b.veg && b.size[2] > 2.5 ? [[b.x - 0.15, b.z - 0.15], [b.x + 0.15, b.z - 0.15], [b.x + 0.15, b.z + 0.15], [b.x - 0.15, b.z + 0.15]] : b.hull;
      const I = clip(ha, hb); if (I.length < 3) continue;
      const ia = area(I), small = Math.min(area(ha), area(hb)); if (small < 0.01 || ia / small <= 0.25) continue;
      // (their drawn parts must meet too, where both have parts: a canopy over goods does not)
      if (a.parts && b.parts && !(a.veg || b.veg)) {
        let hit = false;
        for (const pa of a.parts) { for (const pb of b.parts) { if (Math.min(pa[2], pb[2]) - Math.max(pa[1], pb[1]) < 0.04) continue; const J = clip(pa[0], pb[0]); if (J.length >= 3 && area(J) > 0.25 * Math.min(area(pa[0]), area(pb[0]), small)) { hit = true; break; } } if (hit) break; }
        if (!hit) continue;
      }
      const S = a.area < b.area ? a : b, Bg = S === a ? b : a;
      add('overlap', 80, S, `${tag(S)} stands inside ${tag(Bg)}`, `footprints overlap ${Math.round(ia / small * 100)} % of the smaller, ${r2(dy)} m of height shared`, [S.k, Bg.k]);
    }
  }

  // ---- 2b. outdoors: props of different builders set against each other (a gap under 0.3 m between their footprints)
  if (A.outdoor) {
    const who = (P) => (P.src === 'out' ? (P.maker || '').replace(/:\d+/g, '').split(' < ')[0] : P.src === 'kit' ? 'kit:' + P.kind : P.src);
    const gap = (a, b) => { let d = 1e9; for (const p of a.hull) d = Math.min(d, distToHull(b.hull, p)); for (const p of b.hull) d = Math.min(d, distToHull(a.hull, p)); return d; };
    for (const a of props) {
      if (!dress(a) || ROCK.test(a.kind)) continue;
      for (const b of nearby(a, 8)) {
        if (b.k < a.k || !dress(b) || ROCK.test(b.kind) || a.sign && b.sign || who(a) === who(b)) continue;
        if (Math.min(a.y1, b.y1) - Math.max(a.y0, b.y0) < 0.1) continue;
        if (Math.hypot(a.x - b.x, a.z - b.z) > (a.size[1] + b.size[1]) / 2 + 0.9) continue;
        if (out.some((o) => (o.type === 'overlap' || o.type === 'pair') && o.ks.includes(a.k) && o.ks.includes(b.k))) continue;
        if (set68(id, a, b)) continue;
        const d = gap(a, b); if (d >= 0.3) continue;
        add('near', 45, a, `${tag(a)} and ${tag(b)} stand against each other (different builders)`, `${r2(d)} m between their footprints`, [a.k, b.k]);
      }
    }
  }

  // ---- 3. inside a wall / building
  const solids = A.outdoor
    ? (A.out?.solid || []).map((c) => ({ h: colHull(c), c }))
    : (A.cols || []).filter((c) => c.top - (c.bottom || 0) >= 1.9 && !c.ns && !c.st && (c.t === 'box' ? Math.max(c.hw, c.hd) >= 1.2 : c.r >= 1.4)).map((c) => ({ h: colHull(c), c }));
  for (const P of props) {
    if (!dress(P) || P.src === 'kit' && !A.outdoor) continue;   // (a room's furniture against its walls: place:wall below)
    for (const S of solids) {
      const d = depthIn(S.h, [P.x, P.z]); if (d < 0.25) continue;
      if (area(S.h) < 1.5 * P.area || S.c.top < P.y0 + 0.5) continue;
      add('inwall', 90, P, `${tag(P)} has its middle inside a building or wall`, `middle ${r2(d)} m inside a ${S.c.t} collider at ${r2(S.c.x)}, ${r2(S.c.z)} (${S.c.t === 'box' ? r2(S.c.hw * 2) + ' x ' + r2(S.c.hd * 2) : 'r ' + r2(S.c.r)} m, top ${r2(S.c.top)})`);
      break;
    }
  }

  // ---- 4. doors, exits, paths
  const doors = [...(A.exits || []).map((e) => ({ x: e.x, z: e.z, to: e.to })), ...(A.out?.doors || []).map((d) => ({ x: d.x, z: d.z, to: d.to }))];
  for (const P of props) {
    if (!P.stands || P.arch || P.veg && !P.listed) continue;
    if (P.src === 'kit' && !/crate|barrel|sack|box|chest|basket|pot|plant|jar|stool|chair|bench|table|cart|keg|trunk|case|rack|stand|bucket|bin/i.test(P.kind)) continue;
    if (P.src === 'out' && !dress(P)) continue;
    for (const d of doors) { const dd = distToHull(P.hull, [d.x, d.z]); if (dd < 0.9 && Math.hypot(P.x - d.x, P.z - d.z) < 0.9 + P.size[1]) { add('door', 85, P, `${tag(P)} stands ${r2(dd)} m from the door or exit${d.to ? ' to ' + d.to : ''}`, `footprint ${r2(dd)} m from the trigger's centre (${r2(d.x)}, ${r2(d.z)}), under 0.9 m`); break; } }
    if (P.path != null && P.path < 0.5 && !P.sign) add('path', 70, P, `${tag(P)} stands on a path`, `${P.path} m from the path's centre line`);
  }

  // ---- 5. density
  const counted = props.filter((P) => (dress(P) || P.marker) && !P.sign);
  const hot = [];
  for (const off of [0, 2]) {
    const cells = new Map();
    for (const P of counted) { const key = Math.floor((P.x + off) / 4) + ',' + Math.floor((P.z + off) / 4); if (!cells.has(key)) cells.set(key, []); cells.get(key).push(P); }
    const ns = [...cells.values()].map((c) => c.length).sort((a, b) => a - b);
    const p = ns.length ? ns[Math.min(ns.length - 1, Math.floor(ns.length * 0.96))] : 0, lim = Math.max(6, p);
    for (const c of cells.values()) if (c.length >= lim && c.length > 5) hot.push({ c, lim, n: c.length });
  }
  hot.sort((a, b) => b.n - a.n);
  const takenCells = [];
  for (const h of hot) {
    const cx = h.c.reduce((s, P) => s + P.x, 0) / h.n, cz = h.c.reduce((s, P) => s + P.z, 0) / h.n;
    if (takenCells.some((t) => Math.hypot(t[0] - cx, t[1] - cz) < 4)) continue;
    takenCells.push([cx, cz]); if (takenCells.length > 6) break;
    const kinds = {}; for (const P of h.c) kinds[P.kind] = (kinds[P.kind] || 0) + 1;
    out.push({ type: 'dense', sev: 40 + Math.min(25, h.n), x: r2(cx), z: r2(cz), what: `${h.n} props in a 4 x 4 m cell: ${Object.entries(kinds).map(([k, n]) => (n > 1 ? n + ' ' : '') + k).join(', ')}`, measure: `${h.n} props, the area's limit ${h.lim} (its 96th percentile, at least 6)`, ks: h.c.map((P) => P.k) });
  }

  // ---- 6. floating / sunk (outdoors; a room's: place:float / place:sunk below)
  for (const P of props) {
    if (P.src !== 'out' || !dress(P) || P.g == null) continue;
    const gs = P.gAll?.length ? P.gAll : [P.g], hi = Math.max(...gs), lo = Math.min(...gs);
    if (P.y0 - hi > 0.12 && P.y0 - P.g < 1.2) {
      const carried = props.some((Q) => Q !== P && inside(Q.hull, [P.x, P.z]) && Math.abs(Q.y1 - P.y0) < 0.18 || Q !== P && Q.parts?.some((q) => inside(q[0], [P.x, P.z]) && Math.abs(q[2] - P.y0) < 0.18))
        || (A.out?.floors || []).some((f) => inside(f[0], [P.x, P.z]) && Math.abs(f[2] - P.y0) < 0.18)
        || props.some((Q) => Q !== P && set68(id, P, Q) && inside(Q.hull, [P.x, P.z]) && Q.y0 < P.y0);   // (part 6: goods on their stall's counter)
      if (!carried) add('float', 60, P, `${tag(P)} floats`, `its base ${r2(P.y0 - hi)} m over the highest ground under it`);
    } else if (lo - P.y0 > 0.12 && P.g - P.y0 > 0.3 * P.size[2] && !NOSUNK.test(P.kind)) add('sunk', 55, P, `${tag(P)} is sunk in the ground`, `its base ${r2(P.g - P.y0)} m under the ground at its middle, ${Math.round((P.g - P.y0) / P.size[2] * 100)} % of its height`);
  }

  // ---- 7. a person's stop inside a prop
  for (const N of people) {
    for (const [x, z] of [[N.x, N.z], ...(N.stops || [])]) {
      const P = props.find((Q) => Q.stands && !Q.arch && !Q.veg && !SEAT.test(Q.kind) && Q.size[2] > 0.5 && Q.area < 20 && Math.hypot(Q.x - x, Q.z - z) < 4 && depthIn(Q.hull, [x, z]) > 0.12);
      if (P) add('person', 75, P, `${N.id}'s stop (${r2(x)}, ${r2(z)}) is inside ${tag(P)}`, `the stop ${r2(depthIn(P.hull, [x, z]))} m inside its footprint`);
    }
  }

  // ---- place:* (placejudge.mjs), less the LEFT list
  const isLeft = (f) => left.find(([r, k, it, , near, rad = 0.6]) => r === f.room && (k === '*' || k === f.kind) && (it === '*' || it === f.item) && (!near || Math.hypot(f.at[0] - near[0], f.at[1] - near[1]) < rad));
  let J = [];
  try { J = (A.outdoor ? judgeOut(id, A) : judge(id, A)).find || []; } catch (e) { out.push({ type: 'error', sev: 0, x: 0, z: 0, what: 'placejudge: ' + e.message, measure: '', ks: [] }); }
  const SEV = { inside: 78, wall: 88, float: 58, sunk: 52, door: 84, stair: 50, walk: 68, path: 0 };
  let leftN = 0, set68N = 0;
  for (const f of J) {
    if (!(f.kind in SEV) || !SEV[f.kind]) continue;
    if (isSign(f.item) && isSign(f.otherItem || '')) continue;
    if (isLeft(f)) { leftN++; continue; }
    if (f.kind === 'inside' && /^p68/.test(id)) {   // (part 6: one thing in parts, by the same rule)
      const me = props.find((Q) => Math.hypot(Q.x - f.world[0], Q.z - f.world[1]) < 0.06 && Q.kind === f.item), oth = (A.out?.pieces || []).find((P) => P.i === f.other - 100000);
      const O = oth && props.find((Q) => Q.src === 'out' && Math.hypot(Q.x - oth.mid[0], Q.z - oth.mid[1]) < 0.06 && Q.kind === (oth.name || 'custom'));
      if (me && O && set68(id, me, O)) { set68N++; continue; }
    }
    const [x, z] = f.world;
    if (out.some((o) => Math.hypot(o.x - x, o.z - z) < 0.5 && (o.type === f.kind || o.type === 'overlap' && f.kind === 'inside' || o.type === 'inwall' && f.kind === 'wall'))) continue;
    const P = props.find((Q) => Math.hypot(Q.x - x, Q.z - z) < 0.06 && Q.kind === f.item) || props.find((Q) => Math.hypot(Q.x - x, Q.z - z) < 0.06);
    out.push({ type: 'place:' + f.kind, sev: SEV[f.kind], x, z, what: f.what, measure: f.measure, ks: P ? [P.k] : [] });
  }
  out.leftN = leftN; out.set68N = set68N;
  return out;
}

export function spots(find, props, { join = 3 } = {}) {
  const S = [];
  for (const f of find.slice().sort((a, b) => b.sev - a.sev)) {
    if (f.type === 'error') continue;
    let s = S.find((q) => Math.hypot(q.x - f.x, q.z - f.z) < join);
    if (!s) S.push((s = { x: f.x, z: f.z, sev: f.sev, f: [], ks: [] }));
    s.f.push(f); for (const k of f.ks) if (!s.ks.includes(k)) s.ks.push(k);
  }
  S.forEach((s, i) => {
    s.n = i + 1;
    const ps = s.ks.map((k) => props[k]).filter(Boolean);
    let ext = 0; for (const P of ps) ext = Math.max(ext, Math.hypot(P.x - s.x, P.z - s.z) + P.size[1] / 2);
    s.span = Math.max(3.6, Math.min(14, ext * 2.2 + 1.6));
    const first = new Set(s.f[0].ks.slice(0, 1));
    s.outlines = ps.slice(0, 10).map((P) => ({ hull: P.hull.map((p) => [r2(p[0]), r2(p[1])]), y0: P.y0, y1: Math.max(P.y1, P.y0 + 0.1), color: first.has(P.k) ? 0xff2020 : 0xffd000 }));
    s.y = ps[0]?.g ?? null;
    s.ks = s.ks.slice();
  });
  return S;
}
