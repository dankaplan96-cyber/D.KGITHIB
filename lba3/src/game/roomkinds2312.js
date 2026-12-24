// TEXROUND-2312 step 1 (row 454; the owner, 23.12: "start with … the surfaces that repeat in the rooms, and improve all
// the textures while keeping the game's performance"): each KIND of place wears its own wall and floor.
//
// Before: the tavern, the pharmacy, the shop, the ticket office, the baggage hall and the school all wore one white
// block wall; Twinsen's house, the neighbours' and Nell's one paper and one brown tile. Now a home, a store, a tavern,
// a shop, a pharmacy, an office, a public hall and a school differ by surface, scale and tone. A room keeps the KIND of
// surface it has had since LBA2 (its own file's head says which); no two rooms with a door between them wear both the
// same wall and the same floor.
//
// How it stays free: the surfaces are painted light and neutral, once each, and coloured and scaled by the material (one
// picture of square tiles is the neighbours' 67 cm, the tavern's 50 and the pharmacy's 33). The draw batches fold
// materials that differ only in colour into one draw (drawbatch.js). So they take the place of the one-per-room floors,
// with no draw and no triangle more and nothing to download.
//
// ?texround2312=old: every part as before; ?texround2312=old-rooms (parts joined by commas): this step only.
import * as THREE from 'three';
import { M, MAT, canvasTex } from './props.js';
import { texround, NEXT2312 } from '../engine/texround2312.js';

export const ROOMS2312 = texround('rooms');
// the rooms the owner has said yes to (23.12); the others wear theirs with ?texround2312=next until he has
const SHOWN = new Set(['house', 'cellar', 'nbrhouse', 'tavern', 'pharmacy', 'ticket', 'bazoo', 'baggage', 'bagdown', 'tavcellar', 'cschool', 'nellhouse', 'school', 'schoolfoyer', 'schoolpractice']);
// the last ten, and the temple's other rooms with it (?texround2312=old-rooms2: these as before)
const ROOMS2 = texround('rooms2'), SHOWN2 = new Set(['well', 'pumproom', 'office', 'terminal', 'sewer', 'hc_court', 'hc_wbath', 'hc_mbath', 'hc_secret', 'butemple']);
export const ours = (room) => ROOMS2312 && (NEXT2312 || SHOWN.has(room) || (ROOMS2 && SHOWN2.has(room)));

// ---------------------------------------------------------------- the painters: light and neutral, drawn in 512 units
const rng = (seed) => () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
const S = 512;
// a grey of `v` (0..1) leaning warm by `w`: one factor for the whole colour, so nothing drifts to pink or green
const grey = (v, w = 0, a = 1) => { const q = (f) => Math.max(0, Math.min(255, Math.round(255 * v * f))); return `rgba(${q(1 + w)},${q(1)},${q(1 - w)},${a})`; };
const cache = new Map();
// `px`: 256 gives these plain stones 100–190 px a metre, what the rooms' camera shows; the flagstones (3 m) have 512. PAINTED: key → ms (tests/texround2312.mjs)
export const PAINTED = {};
const paint = (key, draw, px = S) => { let t = cache.get(key); if (!t) { const t0 = performance.now(); t = canvasTex(S, S, (x) => draw(x, rng(key.length * 97 + key.charCodeAt(0) * 13 + key.charCodeAt(key.length - 1))), px / S); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.name = 'k2312:' + key; cache.set(key, t); PAINTED[key] = +(performance.now() - t0).toFixed(1); } return t; };
// soft clouds of wear, wrapped round the edges
const wear = (x, r, n, r0, r1, a) => {
  for (let i = 0; i < n; i++) {
    const px = r() * S, py = r() * S, rr = r0 + r() * (r1 - r0), c = r() < 0.55 ? '70,64,56' : '255,252,246';
    for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) {
      const X = px + ox, Y = py + oy; if (X + rr < 0 || X - rr > S || Y + rr < 0 || Y - rr > S) continue;
      const g = x.createRadialGradient(X, Y, 0, X, Y, rr); g.addColorStop(0, `rgba(${c},${a})`); g.addColorStop(1, `rgba(${c},0)`);
      x.fillStyle = g; x.fillRect(X - rr, Y - rr, rr * 2, rr * 2);
    }
  }
};
const grain = (x, r, n, a) => { const p = 1 / x.getTransform().a; for (let i = 0; i < n; i++) { x.fillStyle = r() < 0.5 ? `rgba(60,54,46,${a})` : `rgba(255,255,255,${a})`; x.fillRect(r() * S, r() * S, p * (1 + r()), p * (1 + r())); } };
// one stone: its face, a lit top and left edge, a shaded foot; (x0, y0) … (w, h) in px, wrapped sideways
const block = (x, x0, y0, w, h, v, warm, { rad = 4, gap = 2, lit = 0.35, foot = 0.86, edge = 2 } = {}) => {
  for (const ox of [-S, 0, S]) {
    const X = x0 + ox + gap, Y = y0 + gap, ww = w - gap * 2, hh = h - gap * 2; if (X > S || X + ww < 0) continue;
    const g = x.createLinearGradient(0, Y, 0, Y + hh); g.addColorStop(0, grey(v * 1.03, warm)); g.addColorStop(1, grey(v * foot, warm));
    x.fillStyle = g; x.beginPath(); x.roundRect(X, Y, ww, hh, rad); x.fill();
    x.lineWidth = edge; x.strokeStyle = `rgba(255,255,255,${lit})`; x.beginPath(); x.moveTo(X + rad, Y + edge / 2); x.lineTo(X + ww - rad, Y + edge / 2); x.stroke();
    x.beginPath(); x.moveTo(X + edge / 2, Y + rad); x.lineTo(X + edge / 2, Y + hh - rad); x.stroke();
    x.strokeStyle = 'rgba(50,44,38,0.22)'; x.beginPath(); x.moveTo(X + rad, Y + hh - edge / 2); x.lineTo(X + ww - rad, Y + hh - edge / 2); x.stroke();
  }
};
const TEXT = {
  // square floor tiles, 4 × 4 to the repeat: joints a little darker than the tiles, not black (calm under furniture)
  square: () => paint('square', (x, r) => {
    const t = S / 4; x.fillStyle = grey(0.5, 0.03); x.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) block(x, i * t, j * t, t, t, 0.86 + r() * 0.09, (r() - 0.4) * 0.03, { rad: 5, gap: 2, lit: 0.28, foot: 0.95 });
    wear(x, r, 26, 30, 90, 0.07); grain(x, r, 1100, 0.09);
  }, 256),
  // the same with every other tile dark: LBA2's ticket office, a step quieter
  check: (n) => paint('check' + n, (x, r) => {
    const t = S / n; x.fillStyle = grey(0.46, 0.02); x.fillRect(0, 0, S, S);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) block(x, i * t, j * t, t, t, ((i + j) % 2 ? 0.62 : 0.9) + r() * 0.04, 0.01, { rad: 4, gap: 1.5, lit: 0.22, foot: 0.95 });
    wear(x, r, 26, 30, 90, 0.07); grain(x, r, 1100, 0.09);
  }, 256),
  // the old museum's checkered floor, brick red and cream (4 × 4 to the repeat)
  museum: () => paint('museum', (x, r) => {
    const t = S / 4; x.fillStyle = grey(0.5, 0.03); x.fillRect(0, 0, S, S);
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) block(x, i * t, j * t, t, t, 0.86 + r() * 0.09, 0.01, { rad: 4, gap: 2, lit: 0.25, foot: 0.95 });
    x.globalCompositeOperation = 'multiply'; for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { x.fillStyle = (i + j) % 2 ? '#ead0a6' : '#cc8862'; x.fillRect(i * t, j * t, t, t); } x.globalCompositeOperation = 'source-over';
    wear(x, r, 26, 30, 90, 0.07); grain(x, r, 1100, 0.09);
  }, 256),
  // big worn flagstones in courses, 3 m to the repeat: a store's floor
  flags: () => paint('flags', (x, r) => {
    x.fillStyle = grey(0.44, 0.05); x.fillRect(0, 0, S, S);
    const rows = [0, 118, 262, 384, 512];
    for (let k = 0; k < 4; k++) { let a = -Math.floor(r() * 120); const end = a + S; while (a < end - 1) { let w = 130 + Math.floor(r() * 100); if (end - a - w < 90) w = end - a; block(x, a, rows[k], w, rows[k + 1] - rows[k], 0.8 + r() * 0.13, 0.02 + r() * 0.03, { rad: 11, gap: 2.5, lit: 0.2, foot: 0.93 }); a += w; } }
    wear(x, r, 40, 24, 110, 0.10); grain(x, r, 2600, 0.14);
  }),
  // sawn slabs in half bond, 0.67 m high and 1.33 m long at 2 m, joints a hair wide: a clean, dressed wall
  slabs: () => paint('slabs', (x, r) => {
    x.fillStyle = grey(0.7, 0.01); x.fillRect(0, 0, S, S);
    const h = S / 3;
    for (let j = 0; j < 3; j++) for (let i = 0; i < 2; i++) block(x, i * S / 2 + (j % 2) * S / 4, j * h, S / 2, h, 0.9 + r() * 0.05, 0.008, { rad: 3, gap: 1.5, lit: 0.4, foot: 0.96 });
    wear(x, r, 20, 40, 120, 0.05); grain(x, r, 700, 0.06);
  }, 256),
  // dressed blocks in courses, a tone or two apart: stone walls without the light-and-dark patchwork
  ashlar: () => paint('ashlar', (x, r) => {
    x.fillStyle = grey(0.5, 0.03); x.fillRect(0, 0, S, S);
    const rows = [0, 84, 172, 256, 344, 428, 512];
    for (let k = 0; k < 6; k++) { let a = -Math.floor(r() * 110) - (k % 2) * 50; const end = a + S; while (a < end - 1) { let w = 118 + Math.floor(r() * 80); if (end - a - w < 80) w = end - a; block(x, a, rows[k], w, rows[k + 1] - rows[k], 0.8 + r() * 0.12, 0.012 + r() * 0.02, { rad: 7, gap: 2.5, lit: 0.26, foot: 0.88 }); a += w; } }
    wear(x, r, 34, 20, 80, 0.09); grain(x, r, 1300, 0.10);
  }, 256),
  // blocks under many coats of limewash: soft swells, joints hardly there
  lime: () => paint('lime', (x, r) => {
    x.fillStyle = grey(0.83, 0.012); x.fillRect(0, 0, S, S);
    const rows = [0, 98, 206, 306, 412, 512];
    for (let k = 0; k < 5; k++) { let a = -Math.floor(r() * 140) - (k % 2) * 60; const end = a + S; while (a < end - 1) { let w = 130 + Math.floor(r() * 90); if (end - a - w < 90) w = end - a; block(x, a, rows[k], w, rows[k + 1] - rows[k], 0.91 + r() * 0.03, 0.012, { rad: 22, gap: 4, lit: 0.3, foot: 0.965, edge: 3 }); a += w; } }
    wear(x, r, 34, 30, 110, 0.06); grain(x, r, 900, 0.06);
  }, 256),
  // smooth plaster: broad soft clouds, no pattern
  plaster: () => paint('plaster', (x, r) => {
    x.fillStyle = grey(0.92, 0.012); x.fillRect(0, 0, S, S); wear(x, r, 60, 40, 150, 0.07); wear(x, r, 26, 24, 70, 0.10);
    // the trowel's passes: long, level, a little curved, a lit and a shaded edge
    for (let i = 0; i < 26; i++) { const px = r() * S, py = r() * S, R = 150 + r() * 190, a = 4.3 + r() * 0.8, b = a + 0.22 + r() * 0.35, w = 2.5 + r() * 2.5;
      for (const ox of [-S, 0, S]) for (const oy of [-S, 0, S]) for (const [d, c] of [[0, 'rgba(70,64,56,0.13)'], [w, 'rgba(255,252,246,0.20)']]) { x.lineWidth = w; x.strokeStyle = c; x.beginPath(); x.arc(px + ox, py + oy + d + R, R, a, b); x.stroke(); } }
    grain(x, r, 1400, 0.07);
  }, 256),
  // a coping course: plain dressed stones a metre long whichever way the wall runs, 2 × 2 of them to the 2 m repeat. The
  // joints lie a quarter of a repeat from the piece's middle (its uv starts there), so a wall top narrower than a stone
  // never shows one along its length. Joints and grain sized for the rooms' camera (~100 px a metre)
  coping: () => paint('coping', (x, r) => {
    x.fillStyle = grey(0.5, 0.02); x.fillRect(0, 0, S, S);
    const q = S / 4, h = S / 2;
    for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) {
      const v = 0.84 + ((i + j) % 2) * 0.07 + r() * 0.04, w = 0.01 + r() * 0.02;
      for (const oy of [0, -S]) block(x, i * h + q, j * h + q + oy, h, h, v, w, { rad: 9, gap: 3, lit: 0.42, foot: 0.97, edge: 5 });
    }
    wear(x, r, 30, 24, 80, 0.10);
    for (let i = 0; i < 420; i++) { x.fillStyle = r() < 0.6 ? 'rgba(60,54,46,0.13)' : 'rgba(255,255,255,0.16)'; const px = r() * S, py = r() * S, a = 2 + r() * 5; x.beginPath(); x.ellipse(px, py, a, a * 0.6, r() * 3, 0, 7); x.fill(); }
    grain(x, r, 1600, 0.14);
  }, 256),
};

// ---------------------------------------------------------------- the materials: a texture, a colour, metres to the repeat
// lift: a little light of its own for a wall that faces away from every lamp (a colour, not a map: it folds)
// all but the coping are laid in the room's own frame (roomUV, props.js): what is drawn in several pieces has its joints meet
const mat = (key, map, color, tile, rough = 0.9, lift = 0, room = true) => M('k2312' + key + color + tile + lift, () => {
  const m = new THREE.MeshStandardMaterial({ map, color, roughness: rough, metalness: 0 });
  if (lift) { m.emissive.set(color).multiplyScalar(lift); m.userData.lsNoLamp = true; }   // (a lifted wall is no lamp: the lamp scan gave it a light and a pool on the floor)
  m.userData.tile = tile; if (room) m.userData.roomUV = true;
  return m;
});
export const SURF = {
  square: (size, color, rough = 0.55) => mat('sq', TEXT.square(), color, size * 4, rough),   // (size: a tile's side, m)
  check: (color) => mat('ck', TEXT.check(6), color, 2, 0.55),
  museum: () => mat('mu', TEXT.museum(), '#ffffff', 2, 0.55),
  flags: (color) => mat('fl', TEXT.flags(), color, 3, 0.9),
  slabs: (color, tile = 2, lift = 0.2, rough = 0.85) => mat('sl', TEXT.slabs(), color, tile, rough, lift),
  ashlar: (color, lift = 0) => mat('as', TEXT.ashlar(), color, 2, 0.9, lift),
  lime: (color, lift = 0.16) => mat('li', TEXT.lime(), color, 2, 0.95, lift),
  plaster: (color, lift = 0.12) => mat('pl', TEXT.plaster(), color, 2.5, 0.95, lift),
  coping: (color, lift = 0) => mat('co', TEXT.coping(), color, 2, 0.9, lift, false),   // (from its own middle: see its painter)
};
// one of the game's own materials, laid in the room's frame (its texture and look as they are), in a colour if given
const roomy = (m, color = '') => M('k2312room' + m.uuid + color, () => { const c = m.clone(); c.userData = { ...m.userData, roomUV: true }; if (color) c.color.set(color); return c; });
const paper = (a, b, motif) => roomy(MAT.paper(a, b, motif)), TILE0 = () => MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4);

// the same material, drawn beside another one: a batch is a run of the draw order (drawbatch.js), so a piece placed next to
// its like shares their draw; at its own place it cost the house one more on High
const beside = (m, by) => M('k2312by' + m.uuid + by.id, () => { const c = m.clone(); c.userData = { ...m.userData, ordOf: by.id }; return c; });

// ---------------------------------------------------------------- the rooms
// room → what it wears. Every value is a thunk: nothing is painted before the room is built.
const GREY = '#8f8c86', SAND = '#d2bb94';   // (the copings: Citadel's one grey; the sills' sandstone)
const homeStone = () => beside(SURF.coping(SAND), MAT.wood('red'));   // (with the hall's red wood and the slab under the floor)
const cellarCap = () => beside(SURF.coping(GREY), MAT.rubble('grey'));   // (the room under the Hacienda: its wall tops, its band's edge and its sill, one piece)
export const slateRockMat = () => M('slaterockmat', () => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.92 }));   // (the well's rocks)
export const WEAR = {
  // a home: patterned paper over the wainscot (LBA2's scenes 0, 7, 9). Twinsen's own paper and warm tile stay his; the
  // neighbours have a sage leaf paper and bigger, redder tiles; Nell an ochre star paper and worn boards, a workshop now
  house: { wall: () => paper('#4f6b6b', '#9cc4bc', 'diamond'), floor: () => roomy(TILE0()), rim: () => homeStone(), stone: () => homeStone(), stoneG: () => SURF.coping(GREY) },
  nbrhouse: { wall: () => paper('#7b8a62', '#c2c99c', 'leaf'), floor: () => SURF.square(2 / 3, '#b5714f') },
  nellhouse: { wall: () => paper('#a07c48', '#cfae72', 'star'), floor: () => roomy(MAT.planks('honey'), '#eed0bc') },
  // a store or a cellar: worn flagstones
  cellar: { floor: () => SURF.flags('#bba68b'), rim: () => SURF.coping('#b4aa9b'), stone: () => SURF.coping(SAND), stoneG: () => SURF.coping(GREY) },
  tavcellar: { wall: () => SURF.ashlar('#b5afa2', 0.1), floor: () => SURF.flags('#a79f92'), cap: () => SURF.coping(GREY) },
  bagdown: { wall: (was) => roomy(was()), floor: () => SURF.flags('#d2d1cc'), cap: () => SURF.coping(GREY) },
  // a tavern: LBA2's pale rounded blocks and grey square tiles, the tiles bigger and their joints softer
  tavern: { wall: (was) => roomy(was()), floor: () => SURF.square(0.5, '#a3a29d'), cap: () => SURF.coping(GREY) },
  // a pharmacy: clean sawn slabs, small pale tiles (the scattered black ones stay)
  pharmacy: { wall: () => SURF.slabs('#dfe6e4'), floor: () => SURF.square(1 / 3, '#cfd3cf'), cap: () => SURF.coping(GREY) },
  // a shop: stone under old limewash, warm; big square tiles of a darker grey
  bazoo: { wall: () => SURF.lime('#efe3cb', 0.2), floor: () => SURF.square(2 / 3, '#aaa49b'), cap: () => SURF.coping(GREY) },
  // an office: smooth plaster in the harbour's pale green; LBA2's checkered floor, quieter
  ticket: { wall: () => SURF.plaster('#e0ecdd', 0.2), dado: () => SURF.plaster('#a3bfaa', 0.12), floor: () => SURF.check('#dcd8cf'), cap: () => SURF.coping(GREY) },
  // a public hall: great sawn slabs, a floor of the same stone in darker ones
  baggage: { wall: () => SURF.slabs('#dedbd2', 3, 0.24), floor: () => SURF.slabs('#9a9d9f', 3, 0, 0.6), cap: () => SURF.coping(GREY) },
  terminal: { wall: () => SURF.slabs('#e8dabb', 3, 0.24), cap: () => SURF.coping(SAND) },
  // the desert hotel's yard and its two baths: the fountain, the benches, the pools' rims
  hc_court: { stone: () => SURF.coping(SAND) }, hc_wbath: { stone: () => SURF.coping(SAND) }, hc_mbath: { stone: () => SURF.coping(SAND) },
  // the town's Water Office in the old museum: the museum's checkered floor, the red and the cream nearer each other
  office: { floor: () => SURF.museum() },
  // the sewers and the two rooms under them: one building, its old grey blocks, lit a little (every lamp is far)
  sewer: { wall: () => SURF.ashlar('#98917f', 0.13), cap: () => SURF.coping('#a49c8d', 0.05) },
  // the cisterns and works under the ground: a store's flagstones, the rock's own colour. The flagstones are 512 px, the
  // rest 256: drawn in the middle of the rest they would cut its run in two, so the well's stand with its rocks, after them,
  // the cellar's where its walls' old grey stone stood, before them
  well: { floor: () => beside(SURF.flags('#6c727b'), slateRockMat()), cap: () => beside(SURF.coping('#7d838c'), slateRockMat()) },
  pumproom: { floor: () => beside(SURF.flags('#77716a'), MAT.stone('sand', 1.7)), cap: () => beside(SURF.coping('#7d838c'), MAT.rubble('slate')) },
  hc_secret: { wall: () => beside(SURF.ashlar('#74716c', 0.05), MAT.rubble('grey')), floor: () => beside(SURF.flags('#cebd9f'), MAT.stone('grey')), cap: () => cellarCap() },
  // the temple under the park (scenes 100–102): its walls and paving stay, the tops of its walls plain long stones
  temple: { cap: () => SURF.coping('#c3ab82') },
  // the School of Magic: one building, one grey stone (LBA2's scenes 27, 28, 33), calmer; the entrance hall paved in great
  // slabs, the study hall in squares, the practice room in metre slabs
  schoolfoyer: { wall: () => SURF.ashlar('#bab6ae', 0.04), floor: () => SURF.flags('#aaa399'), pave: () => SURF.flags('#b5afa2'), cap: () => SURF.coping(GREY) },
  school: { wall: () => SURF.ashlar('#aeaba4', 0.12), floor: () => SURF.square(2 / 3, '#97948e', 0.7), checks: () => SURF.square(2 / 3, '#a39f97', 0.7), cap: () => SURF.coping(GREY) },
  schoolpractice: { wall: () => SURF.ashlar('#bab6ae', 0.04), floor: () => SURF.square(1, '#aca597', 0.7), cap: () => SURF.coping(GREY) },
  // a school: cream plaster over its wainscot and honey boards
  cschool: { wall: () => SURF.plaster('#fbeecb', 0.2) },
};
// the sill of every room's door: one pale slab, not a dozen small bricks
export const doorSill = (room) => (!ours(room) ? MAT.stone('sand', 1) : room === 'house' ? homeStone() : room === 'hc_secret' ? cellarCap() : SURF.coping(SAND));
// the well's loose slate: its pillars, posts, kerbs and blocks, at the size of stone they have had since the floor's own
// big slate set it for them (tex1712.js scales a piece to the most of its texture round it, and the floor is flagstones now)
export const wellSlate = (tile) => (ours('well') ? beside(MAT.stone('slate', 3.6), slateRockMat()) : MAT.stone('slate', tile));
// what `room` wears as its `role` (wall, floor, cap, rim; stone, stoneG: its hearth, worktop, plinths); `was`: what it wore, a thunk, drawn with the switch old
// or while the room has nothing of its own here
const OF = { temple: 'butemple' };
export const wears = (room, role, was) => { const f = ours(OF[room] || room) && WEAR[room]?.[role]; return f ? f(was) : was(); };
