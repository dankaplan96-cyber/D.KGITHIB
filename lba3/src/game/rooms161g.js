// ROOMS-161g (ORDER-161 step 4, the owner 16.12: "every room that was in LBA2 at the same size"; REF-160 §1): the next
// batch of LBA2's rooms at their size and layout, from REF-160's plans (captures/ref-160/plan_N.png, a grid square
// 0.87 m, Twinsen 2.1 m). Our own geometry, each room's own kit; nothing of LBA2's meshes, pictures, sounds or words.
//   house  Twinsen's house (S0), 23.0 × 17.4 m wall to wall (ours was 18 × 15; S0's box is 25.2 × 17.4 counting the
//          window niche outside its west wall, its floor 352 m², ours now 400). S0's four rooms round one long low wall
//          across the house and one down it: the family room north-east (the largest, with the hearth on its north
//          wall), the parents' bedroom north-west, Arthur's room south-west (S0's nursery), the hall south-east with
//          the front door in its south wall and a doorway to the family room at its west end. The opening's stage (the
//          family room's west part: the kitchen corner, the table, the cupboard, Arthur's toy corner) stands exactly
//          where it stood: the house grew east (5.0 m) and the long wall moved 2.4 m south, the south rooms with it whole
//   tralucave  Tralü's cave (S2), 55.6 × 44.3 m (ours was 27 × 21): S2's halls and passages on the plan, below
//
// `?rooms161=old` (ORDER-161's one switch): the house is interiors.js's buildHouse again, the cave tralucave.js's room,
// exactly
//
// CONTRACT
//   buildHouse161(scene, physics) → the house room (interiors.js buildHouse's, with its story places: R.kitchen, R.table,
//     R.boat, R.cupboard, R.npcSpots, R.life, R.bath, R.entries.cellar, R.spawn and the front door's exit)
//   HOUSE161: its frame (house metres): HX0…HX1 × HZ0…HZ1, the long wall at DZ; SH: how far the south rooms moved
//   house161Rounds(rounds, floors): roomlife.js's household rounds on the larger plan (no-op with ?rooms161=old)
//   R.spots161.tube: where Arthur's valve hides in Twinsen's coat (story/kit2.js reads it before its own)
//   buildTraluCave161(scene, physics) → { tralucave } (regions.js with ?rooms161 on; tralucave.js's door and exit, its
//     R.cache { case, egg, crate, setCase } for story/wave4.js and story/sewers.js, its gate's quiet613 line)
//   CAVE161: the cave's plan (plan metres; L(px, pz) → the room's frame); R.spots161.cave: the hollow of shell dust
//     (story/temple613.js reads it before its own CAVE_L)
import * as THREE from 'three';
import { Kit, MAT, M, rbox, plane, cyl, sphere, torus, lathe, pipe, slab, soft, softMat, canvasTex } from './props.js';
import * as P from './props.js';
import { stepMat } from '../engine/textures.js';
import { mergeStatic } from '../engine/merge.js';
import { LS, lightPools } from '../engine/lightspec.js';
import { RoomBuilder } from './interiors.js';
import { dressHomeLife } from './homelife.js';
import { ROOMS161 } from './rooms161.js';
import { railing, table, bench, barrel, plate, jar } from './props.js';
import { TRALUCAVE_AT, rockFace, flags, spikes, eggs, wholeEgg, globePost, candleStand, boulder, rk, fbm, vn2, hash2, blockM, capM, waterM, rustM, caveRock, caveFloor } from './tralucave.js';
import { smoothstep } from '../engine/math.js';
import { quiet613 } from './doors613.js';

const BRIX512_IN = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('brix512') !== 'old'; } catch { return true; } })();   // (oneplace.js BRIX512, as interiors.js)
const outsideView = (kind) => ({ tile: kind });   // (interiors.js outsideView: the house's five views are tiles of windowviews.js's atlas)

export const HOUSE161 = (() => {
  const SH = 2.4, HX0 = -13.5, HX1 = 9.5, HZ0 = -3.5, HZ1 = 13.9, OHZ1 = 11.5, DZ = 3.5 + SH, t = 0.4;
  return { SH, HX0, HX1, HZ0, HZ1, OHZ1, DZ, W: HX1 - HX0, D: HZ1 - HZ0,
    eastDiv: 3.2,   // (the hall | family room wall's east part, from here to the east rim: the doorway is 0.2…3.2)
    hearth: { x: 7.0, w: 2.1 },
    spots: { tube: { x: 0.05, z: 11.05 + SH } },   // (story/kit2.js: in Twinsen's coat on the stand by the front door)
    // the far walls' timber posts: at each end and where the long inside walls meet them
    postsAt: (L) => L > 20 ? [0.48, L - 0.48, -4.5 - HX0 + t] : [0.48, L - 0.48, HZ1 + t - 0.01 - DZ] };
})();

// the south rooms (Arthur's room, the bathroom, the hall and the front door) are drawn in their old frame, 2.4 m south:
// a builder that is the house's own (its room, its physics, its kit's batches) with its frame moved
function southOf(B, dz) {
  const S = Object.create(B);
  const sub = new THREE.Group(); sub.name = 'house161 south'; sub.position.z = dz; B.group.add(sub);
  S.cz = B.cz + dz; S.group = sub;
  S.k = new Kit(B.group); S.k.buckets = B.k.buckets; S.k.stack = [new THREE.Matrix4().makeTranslation(0, 0, dz)];   // (one set of batches: B.k.flush draws both)
  return S;
}

// ================================================================ Twinsen's house (S0)
// interiors.js's buildHouse and buildHouseWings, on the larger plan (HOUSE161). What is new is marked ROOMS-161g; the
// rest is theirs as it was. The stairwell down to the cellar, in the hall against the west divider (the south frame)
const HOUSE_STAIRS = { sx0: -4.15, sx1: -2.75, sz0: 7.6, sz1: 10.4 };
export function buildHouse161(scene, physics) {
  const B = new RoomBuilder(scene, physics, 'house', 1000, 0);
  const R = B.room, k = B.k, B0 = B;
  const { SH, OHZ1, DZ } = HOUSE161, S = southOf(B, SH);   // (ROOMS-161g: the south rooms' builder)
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
  const { HX0, HX1, HZ0, HZ1 } = HOUSE161; // the whole house (ROOMS-161g: 23.0 × 17.4 m; it was x −13.5…4.5, z −3.5…11.5)
  R.view = 10.8;
  R.follow = 0.8; // (a big house: the camera keeps Twinsen in the middle)
  const doorX = 1.2; // the front door, in the hall's south wall
  // (WORLD-ART-8: LBA2's house (scene 0) has teal patterned wallpaper over the wainscot and a terracotta tile floor)
  const rail = MAT.wood('dark'), capM = MAT.wood('dark'), bodyM = MAT.paper('#4f6b6b', '#9cc4bc', 'diamond');
  const hcx = (HX0 + HX1) / 2, hcz = (HZ0 + HZ1) / 2;
  B.shell({
    W: HX1 - HX0, D: HZ1 - HZ0, H, t: 0.4, ox: hcx, oz: hcz,
    hole: [HOUSE_STAIRS.sx0, HOUSE_STAIRS.sz0 + SH, HOUSE_STAIRS.sx1, HOUSE_STAIRS.sz1 + SH],
    rimGaps: [{ x: 1.2, w: 1.3 }], // (the front door: doorX below)
    floor: MAT.tiles('#ac866a', '#9a6e52', '#5e4232', false, 4), slab: MAT.rubble('grey'), rimMat: MAT.stone('sand', 1.4),
    body: bodyM, low: MAT.wainscot('honey'), dado: 1.05, rail, cap: capM, beam: MAT.wood('dark'),
    posts: MAT.wood('dark'), postsAt: HOUSE161.postsAt,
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
      { kind: 'window', at: 9.3 + SH - hcz, w: 1.0, h: 1.15, y0: 1.1, curtain: '#c8452f', view: outsideView('harbour') },
    ],
  });
  const BZ = -D / 2, LX = -W / 2;
  // inside walls: low dividers (the camera sees over them, as in LBA2's interiors)
  const divider = (x0, z0, x1, z1, doors = []) => B.partition(x0, z0, x1, z1, { h: 1.15, body: bodyM, cap: capM, rail, low: MAT.wainscot('honey'), dado: 0.9, doors });
  // family room and hall | the bedroom and Arthur's room: the bedroom's doorway in the middle of the family room's
  // side (the original's, its z 6–7), Arthur's own door to the hall north of the stairwell (HOUSE-LBA2: the reading
  // room's doorway at the hall's south end, at 14.4, went with the reading room)
  divider(LX, BZ, LX, HZ1, [{ at: 4.5, w: 1.2 }, { at: 8.5 + SH, w: 1.3 }]);
  // the bedroom | Arthur's room, on the family room | hall line (the original's one divider across the house), the
  // doorway in its middle (the original's, its x 10–11)
  divider(HX0, DZ, LX, DZ, [{ at: 4.5, w: 1.2 }]);
  divider(LX, DZ, 0.2, DZ);                                                 // family room | hall
  divider(HOUSE161.eastDiv, DZ, HX1, DZ);                                   // (ROOMS-161g: S0's wall goes on east of the hall's doorway)
  // the front door, cut away like the rest of the near wall (as LBA2 draws a door in a near wall): the low wall
  // opens, a jamb with a rounded cap on each side, a stone threshold and a step outside, daylight on the floor
  { const B = S, k = S.k, HZ1 = OHZ1;   // (ROOMS-161g: the front door with the south rooms, its old frame)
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
  if (LS.on) lightPools(B0.group, [[0.6, HZ0], [2.8, HZ0], [-10.8, HZ0]].map(([x, z]) => ({ x: x + 0.35, z: z + 1.05, w: 1.25, d: 1.35, rect: true, col: '#ffe6c0', k: 0.3 }))
    .concat([[HX0, 0.6], [HX0, 9.3 + SH]].map(([x, z]) => ({ x: x + 1.05, z: z + 0.3, w: 1.35, d: 1.25, rect: true, col: '#ffe6c0', k: 0.3 }))));
  R.exits.push({ ...B.world(doorX, HZ1 - 0.15), r: 0.75, to: 'outdoor' });
  R.spawn = { ...B.world(doorX, HZ1 - 1.6), a: Math.PI };
  k.at(doorX, 0, HZ1 - 0.75, 0, () => P.rug(k, 1.3, 0.8, ['#8a3a2a', '#5a2418', '#d8a040', '#e8d0a0', '#2a140c'], 4));
  }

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
  R.kitchen = { handle, stream, spout: { ...B.world(spout.x, spout.z), y: spout.y }, basin: { ...B.world(bX, skZ), y: top - 0.1 }, tray: { ...B.world(skX + 0.3, skZ), y: top + 0.1 }, tapY,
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

  buildHouseWings161(B, S, R, { HX0, HX1, HZ0, HZ1: OHZ1, LX, BZ, doorX });
  dressHomeLife(B, R, S);   // (twelve years of family life: src/game/homelife.js; its south pieces with the south rooms)
  dressHouse161(B, R);      // (ROOMS-161g: the new parts' pieces)
  R.spots161 = HOUSE161.spots;

  R.updaters.push((dt, t) => { stoveLight.intensity = stoveLight.userData.base * (0.85 + Math.sin(t * 11) * 0.1 + Math.sin(t * 7) * 0.05); });
  R.npcSpots = { zoe: { ...B.world(-2.32, -2.62), a: 0.6 }, arthur: { ...B.world(2.15, 2.15), a: -2.4 }, twinsen: { ...B.world(-0.45, -0.25), a: 0 } };
  return B.finish();   // (the south builder's pieces are in B.k's batches)
}

// The rest of the house after the original's plan: the parents' bedroom (north-west; with the reading room's bookcases
// and armchair and Zoé's work corner now), Arthur's room (south-west: the nursery in LBA2, with its blue wallpaper of
// gold stars), the hall with armchairs, the family portrait and the stairs down to the cellar. The original's six
// givers: Arthur's toy chest (15 kashes), the bookcase (magic) and armchair, the hall's armchair, the family room's
// dresser, the bed.
// (ROOMS-161g: B the house's builder, S the south rooms' (Arthur's room, the bathroom, the hall: their old frame, HZ1 the
//  old 11.5); the parents' bedroom is B's)
function buildHouseWings161(B0, S, R, { HX0, HX1, HZ0, HZ1, LX, BZ, doorX }) {
  const H = 3.0;
  { const B = S, k = S.k;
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
  B.put(HX0 + 0.42, 9.3, Math.PI / 2, P.chest, { w: 0.85, d: 0.5, h: 0.46, pal: 'red', band: MAT.paint('#e9c46a', 0.5) });
  B.giver('arthurchest', HX0 + 0.42, 9.3, ['money'], 15, { r: 1.2, top: 0.6 });
  k.at(-8.8, 0, 7.3, 0.1, () => P.rug(k, 2.6, 1.9, ['#3b78d8', '#e9c46a', '#e0503a', '#f8f0d8', '#1a3a6a'], 9));
  k.at(-8.4, 0, 7.6, 0.4, () => P.toyBlocks(k));
  k.at(-9.4, 0, HZ1 - 0.6, 0, () => P.pottedPlant(k, { s: 0.9 }));   // (HOME-BATH: it stood where the bathroom is)
  B.giver('arthurbed', HX0 + 1.0, abZ, ['life'], 1, { r: 1.4, top: 0.6 });
  B.light('#ffe0b0', 6, 9, -9.0, 2.3, 7.5);
  }
  { const B = B0, k = B0.k;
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
  }
  { const B = S, k = S.k;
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
  k.at(HX1 - 0.4, 0.92, 6.35, 0.35, () => {   // (ROOMS-161g: the photo turned to the room: its back was to the camera)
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
}

// ROOMS-161g: the new parts of the house, in its own frame (house metres; B the house's builder)
// - the family room's east part (S0's living room is the largest, with the hearth on its north wall): the hearth, two
//   armchairs and a rug before it, the firewood, a round table by the hall's wall with a board game left mid-game
//   (twelve years on: Arthur's height marked on the wall by the hearth each birthday, six to twelve; his drawings
//   pinned over the mantel)
// - the hall's east part (S0's hall is the wide room with the front door): the boot bench along the wall to the
//   family room with three pairs of boots (twelve years on: Arthur's nearly his mother's size), the umbrella stand, a
//   runner, a plant in the corner
// - the parents' bedroom's south part (S0's bedroom is as deep as the family room): their wardrobe on the west wall,
//   Zoé's mending chair and basket (twelve years on: one of Arthur's tunics, let down again)
function dressHouse161(B, R) {
  const k = B.k, { HX0, HX1, HZ0, DZ } = HOUSE161, Hh = HOUSE161.hearth, H = 3.0;
  const stone = MAT.stone('sand', 1.2), stoneG = MAT.stone('grey', 1.2), dark = MAT.wood('dark'), honey = MAT.wood('honey'), iron = MAT.iron();
  // ---- the hearth on the family room's north wall: a stone breast to the ceiling beam, the firebox, the mantel
  { const x = Hh.x, w = Hh.w, z0 = HZ0, ow = 0.95, oh = 0.8, d = 0.42, cw = (w - ow) / 2, du = 0.34, wu = w - 0.3;
    for (const s of [-1, 1]) k.add(rbox(cw, 1.05, d, 0.03), stone, x + s * (ow / 2 + cw / 2), 0.525, z0 + d / 2);   // the cheeks
    k.add(rbox(ow + 0.04, 0.25, d - 0.02, 0.02), stoneG, x, oh + 0.125, z0 + d / 2);                             // the lintel
    k.add(rbox(wu, H - 1.13, du, 0.03), stone, x, 1.13 + (H - 1.13) / 2, z0 + du / 2);                           // the breast above
    k.add(rbox(wu + 0.08, 0.08, du + 0.06, 0.03), dark, x, H + 0.02, z0 + du / 2);                               // its cap
    k.add(rbox(w + 0.22, 0.08, d + 0.14, 0.025), dark, x, 1.09, z0 + (d + 0.14) / 2);                           // the mantel shelf
    k.add(rbox(w + 0.5, 0.07, 0.78, 0.02), stoneG, x, 0.035, z0 + 0.39);                                         // the hearth stone
    k.add(new THREE.BoxGeometry(ow, oh, 0.02), MAT.flat('#2a1e18', 0.95), x, oh / 2, z0 + 0.03);                 // the firebox's sooty back
    k.add(rbox(ow - 0.04, 0.02, d - 0.06, 0.005), MAT.flat('#3a2a22', 0.95), x, 0.08, z0 + d / 2);              // its floor
    // two fire-dogs, the logs on them, the embers
    for (const s of [-1, 1]) { k.add(rbox(0.04, 0.2, 0.3, 0.01), iron, x + s * 0.28, 0.17, z0 + 0.22); k.add(sphere(0.03, 8, 6), MAT.brass(), x + s * 0.28, 0.29, z0 + 0.37); }
    const charred = MAT.flat('#2e1c12', 0.9);
    k.add(cyl(0.065, 0.07, 0.66, 9), charred, x, 0.16, z0 + 0.15, 0, { rz: Math.PI / 2 });
    k.add(cyl(0.055, 0.06, 0.58, 9), dark, x - 0.03, 0.27, z0 + 0.13, 0.12, { rz: Math.PI / 2 });
    k.add(rbox(0.62, 0.04, 0.26, 0.02), MAT.glow('#ff7a28', '#ff4a00', 1.5), x, 0.1, z0 + 0.22);
    for (const [dx, dz] of [[-0.2, 0.3], [0.05, 0.33], [0.22, 0.29]]) k.add(new THREE.DodecahedronGeometry(0.04), MAT.glow('#ff9a40', '#ff5a10', 1.8), x + dx, 0.12, z0 + dz);   // (coals)
    // the flames, in front of the logs: their own meshes, so they can flicker
    const fl = new THREE.Group(); fl.name = 'hearthFlames'; fl.userData.keep = true; fl.position.set(x, 0.12, z0 + 0.25); B.group.add(fl);
    const fm = [MAT.glow('#ffb040', '#ff7a00', 1.3), MAT.glow('#ff8a30', '#ff4a00', 1.3)];
    const flames = [[-0.19, 0.3, 1], [-0.07, 0.42, 0], [0.04, 0.5, 0], [0.15, 0.36, 1], [0.24, 0.24, 1]].map(([dx, h, m]) => {
      const f = new THREE.Mesh(lathe([[0.001, 0], [0.065, 0.04], [0.055, h * 0.45], [0.025, h * 0.8], [0.001, h]], 8), fm[m]); f.position.x = dx; f.castShadow = false; fl.add(f); return { f, h, p: Math.random() * 6 };
    });
    const fire = B.light('#ff8a3a', 3.4, 6, x, 0.7, z0 + 0.9);
    R.updaters.push((dt, tt) => {
      for (const F of flames) { const s = 0.8 + 0.25 * Math.sin(tt * 9 + F.p) + 0.1 * Math.sin(tt * 23 + F.p * 2); F.f.scale.set(1, s, 1); }
      fire.intensity = fire.userData.base * (0.85 + Math.sin(tt * 10) * 0.1 + Math.sin(tt * 6.3) * 0.06);
    });
    B.col(x, z0 + 0.25, w / 2 + 0.1, 0.27, 1.1, { noStand: true });
    // on the mantel: two candlesticks, a jar of spills, Arthur's first boat (the one in his drawing)
    for (const s of [-1, 1]) P.candle(k, x + s * 0.85, 1.13, z0 + 0.3);
    P.jar(k, x - 0.45, 1.13, z0 + 0.28, 'crock', '#3a6fb0', 0.8);
    k.at(x + 0.4, 1.13, z0 + 0.3, 0.3, () => P.toyBoat(k));
    // over it, pinned to the breast: three of Arthur's drawings (our own: a boat with a paddle wheel, the Dino-Fly, the
    // house with its three people)
    const draw = (kind) => canvasTex(96, 72, (c, W2, H2) => {
      c.fillStyle = '#f6f0dc'; c.fillRect(0, 0, W2, H2); c.lineWidth = 3; c.lineCap = 'round';
      if (kind === 'boat') { c.fillStyle = '#3b78d8'; c.beginPath(); c.moveTo(14, 44); c.lineTo(82, 44); c.lineTo(72, 58); c.lineTo(24, 58); c.fill(); c.strokeStyle = '#e0503a'; c.beginPath(); c.arc(70, 40, 10, 0, 7); c.stroke(); c.strokeStyle = '#6a4a2a'; c.beginPath(); c.moveTo(40, 44); c.lineTo(40, 14); c.stroke(); c.fillStyle = '#e9c46a'; c.beginPath(); c.moveTo(42, 16); c.lineTo(62, 36); c.lineTo(42, 36); c.fill(); c.fillStyle = '#7ab0d8'; c.fillRect(0, 60, W2, 12); }
      else if (kind === 'dino') { c.fillStyle = '#3f9a6a'; c.beginPath(); c.ellipse(48, 40, 22, 12, 0, 0, 7); c.fill(); c.beginPath(); c.moveTo(30, 36); c.lineTo(10, 16); c.lineTo(36, 30); c.fill(); c.beginPath(); c.moveTo(66, 36); c.lineTo(86, 16); c.lineTo(60, 30); c.fill(); c.fillStyle = '#e9c46a'; c.beginPath(); c.arc(68, 34, 6, 0, 7); c.fill(); c.fillStyle = '#1a1a1a'; c.beginPath(); c.arc(70, 33, 2, 0, 7); c.fill(); }
      else { c.fillStyle = '#e8d8b0'; c.fillRect(24, 30, 48, 30); c.fillStyle = '#c8452f'; c.beginPath(); c.moveTo(18, 32); c.lineTo(48, 10); c.lineTo(78, 32); c.fill(); c.fillStyle = '#3b78d8'; c.fillRect(42, 44, 12, 16); for (const [px, cl, hh] of [[12, '#3b78d8', 26], [86, '#3f9a6a', 24], [80, '#e9c46a', 16]]) { c.strokeStyle = cl; c.beginPath(); c.moveTo(px, 64); c.lineTo(px, 64 - hh); c.stroke(); c.beginPath(); c.arc(px, 60 - hh, 4, 0, 7); c.stroke(); } }
    });
    [['boat', -0.48, 1.62, -0.05], ['dino', 0.02, 1.72, 0.04], ['house', 0.5, 1.6, 0.06]].forEach(([kind, dx, y, tilt]) => k.at(x + dx, y, z0 + du + 0.002, 0, () => P.pinnedSheet(k, 0.36, 0.27, draw(kind), tilt)));
    k.at(x, 2.35, z0 + du + 0.01, 0, () => P.wallClock(k, 0.2));
    // the fire irons on the hearth stone, the firewood stacked east of the breast
    k.at(x + w / 2 + 0.12, 0.07, z0 + 0.55, 0, () => { k.add(rbox(0.2, 0.03, 0.2, 0.01), iron, 0, 0.015, 0); k.add(cyl(0.012, 0.012, 0.7, 6), iron, 0, 0.36, 0); k.add(torus(0.05, 0.01, 5, 12), MAT.brass(), 0, 0.72, 0); for (const a of [0.5, 2.6, 4.4]) k.add(cyl(0.009, 0.009, 0.62, 5), iron, Math.sin(a) * 0.05, 0.36, Math.cos(a) * 0.05, 0, { rz: Math.sin(a) * 0.08, rx: -Math.cos(a) * 0.08 }); });
    { const lx = HX1 - 0.42, lz = z0 + 0.42;
      for (let r = 0; r < 3; r++) for (let i = 0; i < 4 - r; i++) k.add(cyl(0.075, 0.08, 0.55, 8), MAT.wood(i % 2 ? 'honey' : 'grey'), lx, 0.08 + r * 0.14, lz - 0.24 + (i + r / 2) * 0.16, 0, { rx: Math.PI / 2 });
      B.col(lx, lz, 0.3, 0.36, 0.5, { noStand: true }); }
    // Arthur's heights chalked on the breast's side by the firewood, a line each birthday from six to twelve (twelve
    // years on: the last, 1.74 m, nearly his mother's)
    k.add(plane(0.3, 0.8), MAT.map(canvasTex(48, 128, (c, W2, H2) => {
      c.clearRect(0, 0, W2, H2); c.strokeStyle = 'rgba(246,238,218,0.95)'; c.fillStyle = 'rgba(246,238,218,0.95)'; c.lineWidth = 4; c.font = 'bold 12px sans-serif';
      [[6, 1.16], [7, 1.24], [8, 1.32], [9, 1.4], [10, 1.5], [11, 1.62], [12, 1.74]].forEach(([n, y]) => { const py = H2 - (y - 1.12) / 0.8 * H2; c.beginPath(); c.moveTo(3, py); c.lineTo(24, py); c.stroke(); c.fillText(String(n), 28, py + 4); });
    }), 0.9, { transparent: true }), x + wu / 2 + 0.006, 1.52, z0 + du / 2, Math.PI / 2);
  }
  // ---- before the hearth: the rug, two armchairs turned to the fire, a footstool, the floor lamp
  k.at(6.95, 0, -1.35, 0, () => P.rug(k, 2.8, 2.0, ['#a8382a', '#2a4a7a', '#e0b050', '#f0e0b8', '#3a1a12'], 6));
  B.put(5.75, -1.25, Math.atan2(1.25, -1.65), P.armchair, {});
  B.put(8.1, -1.05, Math.atan2(-1.1, -1.85), P.armchair, { fabric: '#c8452f' });
  B.put(6.95, -1.6, 0, (kk) => { kk.add(rbox(0.6, 0.26, 0.42, 0.08), MAT.cloth('#2f6f78', '#24585f'), 0, 0.28, 0); for (const [sx, sz] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) kk.add(cyl(0.025, 0.02, 0.16, 6), dark, sx * 0.24, 0.08, sz * 0.16); return { hw: 0.3, hd: 0.21, top: 0.42 }; });
  B.put(8.75, 0.05, 0, P.floorLamp, {});
  B.light('#ffcf90', 3, 5, 8.75, 1.5, 0.05);
  // ---- by the hall's wall: the round table, two chairs, a game of draughts left mid-game, a bowl of fruit
  { const tx = 6.9, tz = 3.1;
    B.put(tx, tz, 0, P.table, { w: 1.1, d: 1.1, round: true }, { noStand: true, seeThrough: true });
    B.put(tx - 0.85, tz, Math.PI / 2, P.chair, { cushion: '#3b6fc4' }, { noStand: true, seeThrough: true });
    B.put(tx + 0.85, tz + 0.1, -Math.PI / 2 - 0.2, P.chair, { cushion: '#e9c46a' }, { noStand: true, seeThrough: true });
    k.add(rbox(0.4, 0.015, 0.4, 0.004), MAT.map(canvasTex(64, 64, (c, W2) => { for (let i = 0; i < 8; i++) for (let j = 0; j < 8; j++) { c.fillStyle = (i + j) % 2 ? '#6a4a2a' : '#e8d8b0'; c.fillRect(i * 8, j * 8, 8, 8); } }), 0.6), tx - 0.1, 0.787, tz + 0.05, 0.3);
    const pc = (px, pz, w) => k.add(cyl(0.02, 0.02, 0.012, 10), MAT.paint(w ? '#f2ead6' : '#2a2420', 0.4), tx - 0.1 + px, 0.8, tz + 0.05 + pz);
    for (const [px, pz, w] of [[-0.12, -0.14, 1], [0.03, -0.11, 1], [0.12, 0.02, 0], [-0.06, 0.06, 0], [0.09, 0.15, 0], [-0.15, 0.1, 1], [0.24, 0.24, 0]]) pc(px, pz, w);
    k.add(lathe([[0.001, 0], [0.12, 0], [0.14, 0.05], [0.15, 0.07], [0.001, 0.05]], 14), MAT.flat('#f2ead6', 0.3), tx + 0.3, 0.78, tz - 0.25);
    for (let i = 0; i < 3; i++) k.add(sphere(0.045, 8, 6), MAT.flat(['#e03a3a', '#e8c040', '#7ab040'][i], 0.4), tx + 0.3 + Math.cos(i * 2.1) * 0.05, 0.85, tz - 0.25 + Math.sin(i * 2.1) * 0.05);
  }
  B.light('#ffd6a0', 4, 7, 6.9, 2.3, 2.2);
  // ---- the hall's east part: the boot bench along the wall, three pairs of boots, the umbrella stand, a runner, a plant
  { const bx = 6.2, bz = DZ + 0.36;
    B.put(bx, bz, 0, (kk) => P.bench(kk, { w: 1.7, pal: 'dark' }));
    k.at(bx - 0.4, 0.47, bz, 0.2, () => { k.add(rbox(0.36, 0.05, 0.26, 0.02), MAT.cloth('#c8452f', '#a03826'), 0, 0.025, 0); k.add(rbox(0.32, 0.04, 0.22, 0.02), MAT.cloth('#e9c46a', '#c8a050'), 0.02, 0.07, 0, 0.2); });   // (a folded scarf, a cap)
    const boot = (x, z, s, c) => { const m = MAT.paint(c, 0.6); k.at(x, 0, z, 0.08, () => { k.add(rbox(0.11 * s, 0.05, 0.27 * s, 0.02), MAT.flat('#2a2018', 0.8), 0, 0.025, 0.02 * s); k.add(cyl(0.055 * s, 0.06 * s, 0.26 * s, 10), m, 0, 0.05 + 0.13 * s, -0.04 * s); k.add(rbox(0.1 * s, 0.07 * s, 0.14 * s, 0.03), m, 0, 0.08, 0.06 * s); }); };
    for (const [x0, s, c] of [[5.6, 1.12, '#5a3a22'], [6.15, 0.98, '#8a3a2a'], [6.65, 0.95, '#2f5a8a']]) for (const d of [-0.07, 0.07]) boot(x0 + d * s, bz + 0.5, s, c);   // (Twinsen's, Zoé's, Arthur's: nearly hers)
    k.at(HX1 - 0.4, 0, DZ + 0.45, 0, () => { k.add(cyl(0.14, 0.12, 0.5, 14, true), MAT.paint('#3a6fb0', 0.5), 0, 0.25, 0); k.add(cyl(0.12, 0.12, 0.02, 14), MAT.paint('#3a6fb0', 0.5), 0, 0.01, 0); for (const [dx, dz, c] of [[-0.04, 0.02, '#2a2420'], [0.05, -0.03, '#c8452f']]) { k.add(cyl(0.012, 0.012, 0.85, 6), MAT.flat('#2a2420', 0.5), dx, 0.45, dz, 0, { rz: dx * 0.6 }); k.add(lathe([[0.001, 0], [0.06, 0.02], [0.03, 0.32], [0.001, 0.34]], 8), MAT.cloth(c, c), dx, 0.42, dz); } });
    B.ccol(HX1 - 0.4, DZ + 0.45, 0.15, 0.9, { noStand: true });
  }
  k.at(6.5, 0, 11.1, Math.PI / 2, () => P.rug(k, 4.4, 1.1, ['#2a4a7a', '#a8382a', '#e9c46a', '#f2ead6', '#1a2a3a'], 8));
  k.at(HX1 - 0.5, 0, HOUSE161.HZ1 - 0.5, 0, () => P.pottedPlant(k, { s: 1.0 })); B.ccol(HX1 - 0.5, HOUSE161.HZ1 - 0.5, 0.24, 0.9, { noStand: true });
  B.light('#ffe0b0', 3.5, 7, 5.8, 2.3, 10.4);
  // ---- the parents' bedroom's south part: their wardrobe on the west wall, Zoé's mending chair, its basket, a rug
  B.put(HX0 + 0.34, 4.55, Math.PI / 2, P.wardrobe, { w: 1.4, d: 0.62, h: 2.15, pal: 'dark' });
  k.at(-11.0, 0, 4.25, 0.2, () => P.rug(k, 2.2, 1.5, ['#2f6f78', '#e8dcc0', '#c8a050', '#1f4a50', '#f2ead6'], 2));
  B.put(-11.3, 4.05, Math.PI / 2 + 0.4, P.chair, { cushion: '#3f9a6a' }, { noStand: true, seeThrough: true });
  B.put(-10.55, 4.6, 0.3, (kk) => {
    kk.add(lathe([[0.001, 0], [0.2, 0], [0.24, 0.26], [0.26, 0.28], [0.24, 0.29], [0.001, 0.04]], 14), MAT.wood('pale'), 0, 0, 0);
    kk.add(torus(0.18, 0.012, 5, 14, Math.PI), MAT.wood('pale'), 0, 0.28, 0);
    kk.add(rbox(0.32, 0.05, 0.22, 0.03), MAT.cloth('#2a66d9', '#1f52b0'), 0, 0.3, 0, 0.3);   // (his tunic, its hem let down again)
    kk.add(sphere(0.05, 8, 6), MAT.cloth('#e8dcc0', '#c8b890'), 0.1, 0.34, 0.06);
    return { r: 0.27, top: 0.4 };
  });
  B.light('#ffe0b0', 3, 6, -10.5, 2.3, 4.4);
}

// roomlife.js's household rounds on the larger plan: the stops in the south rooms moved with them, the rounds' floor
export function house161Rounds(rounds, floors) {
  if (!ROOMS161) return;
  const { SH, HX0, HX1, HZ0, HZ1 } = HOUSE161;
  for (const r of rounds) if (r.room === 'house') r.stops = r.stops.map((s) => (s.z != null && s.z > 3.5 ? { ...s, z: +(s.z + SH).toFixed(2) } : s));
  floors.house = { x0: HX0, x1: HX1, z0: HZ0, z1: HZ1, y: 0 };
}
