// Character designs, sculpted from signed-distance shapes (engine/sculpt.js).
//
// Reference: LBA2 character art supplied by the user (Twinsen in his wide
// bell-shaped blue tunic with Sendell's medallion; the LBA2 cast line-up;
// a Citadel Island street). From those we keep: small oval Quetch heads on
// long thin necks, big ball noses and big round eyes, a high hooked
// ponytail, broad kimono sleeves, round shoes, and strongly varied
// silhouettes between races. Bodies are one skinned surface; hands with
// separate fingers and shoes are finer rigid sculpts attached to bones.
import * as THREE from 'three';
import { buildSculpted, sculptRigid, makeSDF, assemble } from '../engine/sculpt.js';
import { Rig, surfAt } from '../engine/rig.js';
import { LS } from '../engine/lightspec.js';
import { C168, classify, shader168, RAMP168, register } from './chars168.js';   // (CHARS-168: ?chars168=new; off, nothing)
import { CS, shaderCS, eyeTone, formFor } from './charsharp.js';   // (CHAR-SHARP: ?charsharp=1; off, nothing)
import { H276, neck246, seatMouth247, hood276 } from './heads276.js';   // (CHARS-276: the Francos' neck, Twinsen's mouth, the Wannies' hood; ?neck246=old, ?mouth247=old, ?hood276=old)
import { H292, hands292All, hands292, LATER_2312 } from './hands292.js';   // (HANDS-292: the Rabbibunnies' hands where their arms end, a size for the fuller arm; ?hands292=old, as loaded)
import { S2312, sleeve2312, hollowTone } from './sleeve2312.js';   // (CHARROUND-2312: a sleeve that reaches the wrist reads as an opening, not a plate; ?charround2312=old-sleeve, as loaded)
import { CAPS2312, caps2312 } from './caps2312.js';   // (CHARROUND-2312: a cap sits over the brows, not over the eyes; ?charround2312=old-caps, as loaded)
import { fit2312, eyeMark, shaderEyes } from './fit2312.js';   // (CHARROUND-2312: belts, aprons, pockets and glasses lie on what they are worn on; the eyes' light; ?charround2312=old-belts, -aprons, -pockets, -glasses, -eyes, as before)
import { HATS, eyes2312, wear2312, hatless, hatOn, TWIN_POLYS } from './twins2312.js';   // (CHARROUND-2312: the look-alikes' new shapes; ?charround2312=old-twins)
import { CLOTH2312 } from './cloth2312.js';
import { childEyes } from './childeyes2412.js';   // (CHILDEYES-2412, row 499: no skin through the white of an eye, no collar through the nape of a shirt; ?childeyes=old)
import { people2412 } from './people2412.js';   // (PEOPLE4-2412: the hair at the nape and behind the fringe, the spikes, the plaits, glasses, straps, the collar; ?people4=old)
import { beards2412, lipOf, outlined2412 } from './beards2412.js';   // (BEARDS-2412: beards and moustaches that grow out of the face; ?beards=old)
import { handjoint2412 } from './handjoint2412.js';   // (HANDJOINT-2412, row 533: five bodies' hands at the ends of their own arms; ?handjoint=old)
import { shape2312 } from './shape2312.js';   // (CHARROUND-2312: the shapes the owner chose: short hair for the tufts, one beard for the wizards, a robe that goes with the legs; ?charround2312=old-hair, -beard, -robe, as loaded)
import { POPIN } from './popin240.js';
import { LOADLIMIT, untilQuiet } from './loadlimit2312.js';   // (LOADLIMIT-2312, row 462: ?loadlimit=old)
import { POLY_RETRY, jsonRetry, jsonNeeded } from './fetchretry.js';   // (POLY-RETRY, row 356: a failed model request asked again; ?polyretry=old, once)   // (POPIN-240: the fade-in's dissolve in the people's material; ?popin240=old, nothing)

const add = (a, b) => [a[0] + b[0], a[1] + b[1], a[2] + b[2]];
const lerp3 = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t];

// TRUNK-1: a Grobo's trunk curve [(y, z, r)] in its skeleton's units (root in the muzzle, the three trunk bones' pivots,
// the tip's two points): the same numbers as tools/blender/cast_poly.py grobo_trunk(), which builds the mesh on it.
// Change both together and re-dump the skeleton (art/characters/skeletons.json) before rebuilding the models.
export function groboTrunk(headY, hipsY, shY, neckY, kneeY, belly, slim = 1) {
  const R = 0.3 * slim, cy = headY - 0.02, cz = 0.1, GAP = 0.085;
  const F = [[kneeY + 0.02, 0.2], [kneeY + 0.1, 0.34], [hipsY - 0.12, 0.44], [hipsY + 0.05, 0.48], [hipsY + 0.3, 0.45], [shY - 0.08, 0.38], [shY + 0.06, 0.29], [neckY + 0.04, 0.18]];
  const front = (y) => {
    if (y <= F[0][0]) return F[0][1] + belly;
    for (let i = 0; i + 1 < F.length; i++) if (y <= F[i + 1][0]) return F[i][1] + (F[i + 1][1] - F[i][1]) * (y - F[i][0]) / (F[i + 1][0] - F[i][0]) + belly;
    return F[F.length - 1][1] + belly;
  };
  const rad = [0.125, 0.112, 0.096, 0.083, 0.074, 0.064].map((r) => r * slim);
  const y1 = cy - 1.2 * R, yT = hipsY - 0.03, y2 = y1 + (yT - y1) * 0.55;
  const p0 = [cy - 0.25 * R, cz + 0.8 * R + belly * 0.4], p1 = [cy - 0.5 * R, cz + 1.32 * R + belly * 0.9];   // (a belly pushes the chest out under the chin: the trunk leaves the face over it)
  const p2 = [y1, Math.max(front(y1) + rad[2] + GAP, p1[1] + 0.05)];
  const p3 = [y2, Math.max(front(y2) + rad[3] + GAP, p2[1])];
  const p4 = [yT + 0.07, Math.max(front(yT + 0.07) + rad[4] + GAP, p3[1] - 0.02)];
  const p5 = [yT - 0.01, p4[1] + 0.05];
  return [p0, p1, p2, p3, p4, p5].map(([y, z], i) => [+y.toFixed(4), +z.toFixed(4), +rad[i].toFixed(4)]);
}

// ------------------------------------------------------------------ cast
export const LOOKS = {
  twinsen: {
    // LBA2's in-game Twinsen, measured on the original model (docs/character-review.md §11–12): cape-like robe
    // with flat shoulders and broad sleeves, thin orange belt, a nearly straight robe to the ankles, small
    // orange shoes, ball hands; a narrow egg head at the original's size on a long thin neck, small pale eyes,
    // no hair on the skull: a dark crown knot and a tuft arching back (LBA2 draws them as three flat unlit spheres; ours is one constant-shade mass, VP-1b);
    // the bare skull round the knot IS LBA2's look, also from behind (G1-ART's hair over the crown was reverted, the user 29.10:
    // "not like LBA2"); a pale gold medallion. Colours from its palette.
    poly: 'twinsen', // the low-poly model (tools/blender/twinsen_poly.py); the sculpt below is the fallback
    race: 'quetch', outfit: 'lba', hem: 0.1, hemW: 0.92, skirtDepth: 0.8, neckR: 0.05, shoulders: 0.95, armLen: 1.12, armSpread: 0.3, // (LBA2: the hands hang clear of the robe, ±0.18 H)
    tunic: '#2a86ad', tunicTrim: '#2a86ad', belt: '#d36b4b', pants: '#2a86ad', shoes: '#d36b4b', slippers: true, cord: '#f7bb57', handBall: 0.075,
    hair: '#634327', skin: '#e2bc90', hairStyle: 'bun', hairFront: 0.62, hairBack: 0.3, noEars: true, skull: 'egg', skullY: 0.96, skullW: 1.04, jaw: 0.9, chin: 0.9, cheeks: 0.3,
    eyeScale: 0.82, eyeOval: 0.5, eyeGap: 1.12, eyeUp: 0.03, eyes: '#1b4b67', eyeWhite: '#c8c0d4', noLid: true, noBrow: true, nose: 'ball', noseS: 0.72,
    mouth: 'line', medallion: true, medalR: 0.085, medalY: 0.24, medalSides: 8, headS: 1.4, neck: 0.17,
  },
  zoe: {
    // LBA2's Zoé (BODY.HQR body 26, identified and measured in the user's own files; SRC-1, tools/blender/zoe_poly.py,
    // docs/character-review.md §15): as tall as Twinsen, narrow shoulders and a slim waist over an A-line flare, a red
    // halter top with a shallow V in front and an open back (a strap up the spine forking to the shoulders), red
    // trousers, long pointed green shoes, bare arms ending in pointed hands; her own narrow head carried forward with
    // a pointed nose, wide red lips, small dark slanted eyes, blue earrings and necklace; golden hair in a bun of three
    // balls, drawn flat as LBA2 draws its spheres. Colours: the original's palette ramps (skin 32, red 64, shoes 128,
    // hair 106). Twelve years on: she is no longer expecting (LBA2's Zoé is pregnant; Arthur is their son): SRC-2 took the
    // belly out and gave her a natural waist (tools/blender/zoe_poly.py ZOE_BODY; the measured figure is ZOE_BODY_LBA2).
    // ZOE-OPEN (CHAR-2): her head from designed sections at the measured size (brow, cheekbones, a rounded chin, a nose
    // of its own), a smaller smiling mouth, white almond eyes with iris and pupil under lid lines and brows, teardrop
    // hoops for the triangle earrings, and curled mitten hands with a thumb (docs/character-review.md §18).
    // ZOE-LOOK-38 (the user, 9.11, a candidate): bigger lidded eyes with lashes, a smaller nose, fuller lips; her hair
    // swept up into a tall ponytail in a green band (on the skeleton's tail bones), its tip curled; green trims at the
    // top's neck and armholes, a black belt with a square silver buckle (belt: its baked hex), a green cord with a round
    // dark pendant, green bangles, gold hoops. The sculpt below is the fallback.
    race: 'quetch', outfit: 'gown', hem: 0.06, tunic: '#b32b27', tunicTrim: '#8b1712', belt: '#2a2426', pants: '#b32b27', shoes: '#3f7b47',
    hair: '#e3af53', skin: '#d9a679', hairStyle: 'bun', nose: 'button', eyes: '#2f474b', lashes: true, headS: 1.15, neck: 0.07, height: 1.0,
    // CHAR-OPEN (OPEN-3 #28): her arms hang at her sides (0.08 rad out from the skeleton's rest; 0.3 held the hands
    // 0.45 m out, the "rods standing off her sides"); the opening's pose layer was brought in by the same 0.22
    armSpread: 0.08, armLen: 1.1,
  },
  arthur: {
    // ARTHUR-12 (WORKLIST #30): Arthur is twelve (born at the end of LBA2). A preteen, not the small-child template:
    // about 0.83 of his father's height (to Zoé's eyes), long legs and arms, a head near an adult's size on a longer
    // body, a narrower egg-shaped face like his father's (the same head sections, tools/blender/cast_poly.py), lid
    // lines like his father's and thin brows. An older cut: a shorter tunic in his father's blue over long trousers,
    // sleeves rolled to the elbow (he works on his boats), a tool pouch on the orange belt, the forelock swept back
    // with a little tuft at the crown that answers his father's knot. Palette: tunic #2a66d9, trousers #f2ead6,
    // hair #6a3a1a.
    race: 'quetch', teen: true, outfit: 'tunic', hem: 0.46, tunic: '#2a66d9', tunicTrim: '#1d4c9e', belt: '#f07a28', pants: '#f2ead6', shoes: '#d9653a',
    hair: '#6a3a1a', skin: '#f2c49a', hairStyle: 'tuft', tuftSwept: true, hairCuts: [0.0, 0.035, 0.072, 0.092, 0.11], nose: 'ball', noseS: 0.85, eyes: '#2a4a8a', eyeScale: 1.06, lids: true, brows: true,
    skull: 'egg', skullY: 1.05, skullW: 0.93, headS: 0.92, neck: 0.1, handS: 0.9, rolled: true, pouch: '#8a5a2a', hemW: 0.84, legLen: 0.82, height: 1,
  },
  gilbert: {
    race: 'quetch', outfit: 'tunic', hem: 0.62, belly: 0.1, stoop: 0.1, tunic: '#b8483b', tunicTrim: '#7a2a20', belt: '#3a2a1a', pants: '#4a5a6a', shoes: '#3a2a1a',
    hair: '#cfcfcf', skin: '#e6b993', hairStyle: 'bald', nose: 'long', eyes: '#4a3a2a', moustache: true, headS: 1.0, neck: 0.08, height: 0.95,
  },
  tim: {
    race: 'quetch', kid: true, outfit: 'tunic', hem: 0.66, tunic: '#e0b03a', tunicTrim: '#a07a20', belt: '#5a3a20', pants: '#3a5a9a', shoes: '#5a3a20',
    hair: '#c06a2a', skin: '#f2c49a', hairStyle: 'tail', nose: 'button', eyes: '#3a2a1a', height: 0.64, neck: 0.08,
  },
  lulu: {
    race: 'quetch', kid: true, slim: true, outfit: 'dress', hem: 0.36, tunic: '#e05a9a', tunicTrim: '#a03a6a', belt: '#ffffff', pants: '#e05a9a', shoes: '#5a2a3a',
    hair: '#2a1a10', skin: '#e8b88a', hairStyle: 'pigtails', nose: 'button', eyes: '#2a1a10', lashes: true, height: 0.6, neck: 0.08,
  },
  mira: {
    race: 'bunny', outfit: 'tunic', hem: 0.45, slim: true, fur: '#f4ece0', furDark: '#d8c8b0', tunic: '#3b5bb8', tunicTrim: '#24397a', belt: '#24397a', pants: '#3b5bb8', shoes: '#f4ece0',
    eyes: '#3a2a1a', glasses: true, height: 0.92,
  },
  pippa: {
    race: 'bunny', outfit: 'tunic', hem: 0.5, belly: 0.11, fur: '#f8f0e4', furDark: '#e0c8a8', tunic: '#e58a3a', tunicTrim: '#a85a20', belt: '#6a3a1a', pants: '#6a4a8a', shoes: '#f8f0e4',
    eyes: '#5a3a1a', apron: '#ffffff', height: 0.86,
  },
  doran: {
    race: 'grobo', outfit: 'tunic', hem: 0.62, skin: '#8fa3be', tunic: '#2f6fb0', tunicTrim: '#1f4a7a', belt: '#4a3a2a', pants: '#3a4a6a', shoes: '#8fa3be',
    eyes: '#2a2a2a', hat: '#d8b94a', height: 1.05,
  },
  vesk: {
    // the villain (tools/blender/cast_poly.py build_vesk): the project's chief engineer, tall and stooped, in a
    // near-black greatcoat to the floor with a tall stiff collar behind his head, brass pauldrons, the project's
    // violet emblem on his chest; a narrow grey-violet egg of a head, a swept crest, a violet monocle, a brass gauntlet
    race: 'quetch', outfit: 'tunic', hem: 0.24, slim: true, stoop: 0.06, skull: 'egg', skullY: 1.22, crest: '#5a4a8a', skin: '#a99cc6',
    tunic: '#1f5a62', tunicTrim: '#2f7a84', belt: '#3a2a20', buckle: '#d8b04a', pants: '#2a2a34', shoes: '#2a2026', collar: true, buttons: true, brace: true, goggles: true,
    hairStyle: 'bald', hair: '#5a4a8a', nose: 'long', eyes: '#e0a020', eyeScale: 0.75, mouth: 'smile', brow: 1.1, headS: 0.95, neck: 0.12, height: 1.12, longCoat: true,
  },
  worker: {
    // project worker: stocky, orange-yellow work overalls with a tool belt, a hi-vis vest, a yellow hard hat
    // P127 (the user 24.11: "why is Twinsen at the harbour in the film?"): the crew wore teal overalls on Twinsen's build and
    // read as him in the opening's harbour shots. Now the crew's own look, nothing blue on the body: orange-yellow
    // overalls, a lime hi-vis vest with two reflective bands and shoulder straps (cast_poly.py `vest`), the hard hat.
    // `crew`: DRESS-1's other dresses of this look stay in the overalls' orange (dressVariant), the hard hat's colour varies.
    race: 'quetch', outfit: 'tunic', hem: 0.6, belly: 0.05, tunic: '#f2901c', tunicTrim: '#a85a16', belt: '#5a3a1a', pants: '#d97c18', shoes: '#3a2a1a',
    vest: '#c4e23a', vestBand: '#ecebe4', crew: true,
    hair: '#3a2a1a', skin: '#e8b88a', hairStyle: 'bald', nose: 'ball', eyes: '#3a2a1a', mouth: 'smile', hardhat: '#e8c030', headS: 0.95, neck: 0.07, height: 0.97,
  },
  worker_b: {
    // CAST-POLISH-UNDERGROUND (order 24, worker's shape variant): the project's maintenance hand, a heavier man in the same
    // crew overalls, bare-headed with short dark hair, a moustache, brass goggles pushed up on his brow and the sleeves
    // rolled (cast_poly.py CAST worker_b). Taken by Tolli (dp_tolli, the deep installation), Surveyor Anko (dg_surv, the dig)
    // and Fennick (zr_fennick, Zeelich); the yard's worker, Teo (dg_porter), Kasp (dg_dig) and Brann keep worker (the hard hat)
    // P127: the crew's orange-yellow overalls and hi-vis vest, as worker's; still bare-headed (the goggles sit where a hat's
    // brim would, and the bare head with the goggles is what tells the maintenance hand from the hatted crew)
    race: 'quetch', outfit: 'tunic', hem: 0.6, belly: 0.1, tunic: '#f2901c', tunicTrim: '#a85a16', belt: '#5a3a1a', pants: '#d97c18', shoes: '#3a2a1a',
    vest: '#c4e23a', vestBand: '#ecebe4', crew: true,
    hair: '#3a2a1a', skin: '#e8b88a', hairStyle: 'cap', nose: 'ball', eyes: '#3a2a1a', mouth: 'smile', moustache: true, goggles: true, headS: 0.95, neck: 0.07, height: 0.97,
  },
  guard: {
    // project security: broad Grobo in a teal-and-brass uniform, rounded helmet with a visor
    race: 'grobo', outfit: 'tunic', hem: 0.58, skin: '#9aa8b8', tunic: '#245a6a', tunicTrim: '#c8a050', belt: '#2a2a2a', buckle: '#d8b04a', pants: '#203a48', shoes: '#2a2a2a',
    eyes: '#2a2a2a', helmet: '#2f7a84', buttons: true, height: 1.05,
  },
  baldino: {
    // LBA2's Baldino, an old Grobo inventor (BODY.HQR body 139, File3D 93; identified and measured in the user's own
    // files: SRC-2, tools/blender/baldino_poly.py, docs/character-review.md §16): short and broad, 1.78 m to the top of
    // a big grey-violet head carried low on the shoulders, a trunk that curls out and down to the belt, great flat
    // triangular ears that swing as he talks and walks, goggles with blue lenses worn over the eyes, a white stand-up
    // collar, a pear-shaped olive-green smock open at the chest, brown trousers on short square legs set wide apart,
    // thin arms (green sleeves, grey forearms) ending in round grey hands, a small tail. Colours: the original's ramps
    // (grey 13, green 7, brown 1, goggles 10/12). Twelve years on: no change of look (STORY_BIBLE names none). The
    // skeleton is his own (the original's joints: legs ±0.32 m, knee 0.22, shoulder 0.97, head pivot 1.40 m), with an
    // ear bone each side and three trunk bones that rig.js swings; the sculpt below is the fallback.
    race: 'grobo', outfit: 'tunic', hem: 0.56, skin: '#7f7787', tunic: '#67734b', tunicTrim: '#67734b', belt: '#6b472b', pants: '#6b472b', shoes: '#6b472b',
    eyes: '#abffff', goggles: true, collar: true, collarColor: '#bbbbb7', height: 1,
    legLen: 0.485, legX: 0.32, torsoLen: 0.98, shoulders: 0.985, shZ: 0.1, armLen: 1.115, armSpread: 0.3, neck: 0.345, stoop: 0.118, headS: 1.105,
    earBones: [0.357, 1.619, 0.106], trunkBones: [[0, 1.404, 0.646], [0, 0.973, 0.971], [0, 0.756, 0.971]],
    radius: 0.6, walkCycle: 1.3, idlePeriod: 1.6, talkStyle: 'baldino',   // (radius: his soft contact, the shared 0.45 m → 0.6 m)
  },
  nara: {
    // Esmer stall-keeper on the Zeelich street: tall and slim, a coral robe with a gold trim
    race: 'esmer', outfit: 'robe', hem: 0.08, slim: true, skin: '#f2a582', ridge: '#4a8a72', tunic: '#e0704a', tunicTrim: '#f2c45a', belt: '#f2c45a', pants: '#7a3a2a', shoes: '#3a2a20',
    eyes: '#e8a040', height: 1.06,
  },
  nara_c: {
    // CAST-VARIANTS-2 (nara's second shape variant: nara still dressed 9 people after nara_b): an Esmer woman at work on the
    // isles, broader, a wrapped headcloth and a belt over the short robe (cast_poly.py CAST nara_c). Taken by Knartas's
    // net-mender (kn_nets), the orchard's picker (or_pick1) and the sketcher (ow_sketch); Nara, Neska (sefa), Ulla, the
    // dancer, Lissa and Liwa keep nara
    race: 'esmer', outfit: 'robe', hem: 0.08, skin: '#f2a582', ridge: '#4a8a72', tunic: '#e0704a', tunicTrim: '#f2c45a', belt: '#f2c45a', pants: '#7a3a2a', shoes: '#3a2a20',
    eyes: '#e8a040', hat: '#f2c45a', height: 1.04,
  },
  nara_b: {
    // CAST-POLISH-UNDERGROUND (order 24, nara's shape variant: nara dresses more people than any other look): an Esmer woman
    // in a long dress flared to the boots with a belt at the waist, in place of the short robe over trousers (cast_poly.py
    // CAST nara_b; LBA2's Esmers share one body and differ by dress). Taken by Sala (dp_sala, the core), Wenna (zh_wenna),
    // Mila of Knartas (kn_mother; il_mila at home takes hers) and Sister Ione (il_ione); Nara, Neska (sefa) and the rest keep nara
    race: 'esmer', outfit: 'robe', hem: 0.06, slim: true, skin: '#eaa07e', ridge: '#4a7a8a', tunic: '#3a6a9a', tunicTrim: '#e8d8a8', belt: '#5a3a2a', buckle: '#e8c870', pants: '#2a3a5a', shoes: '#2a2420',
    eyes: '#d89a40', height: 1.04,
  },
  oku: {
    // an old Esmer who remembers the Zeelich of before: stooped, a deep-teal robe, a white sash
    race: 'esmer', outfit: 'robe', hem: 0.06, stoop: 0.14, belly: 0.05, skin: '#e0957a', ridge: '#3a6a5a', tunic: '#2a6a72', tunicTrim: '#e8e0d0', belt: '#e8e0d0', pants: '#1a3a40', shoes: '#2a2020',
    eyes: '#d8c060', hat: '#e8d8b0', height: 0.94,
  },
  oku_b: {
    // CAST-POLISH-ZEELICH-2 (order 24, oku's shape variant): a working Esmer, upright, in a long robe flared to the boots and
    // a wrapped headcloth (cast_poly.py CAST oku_b). Taken by Pask, Ennu and the hostel's fourth worker; Oku and Old Ossa keep oku
    race: 'esmer', outfit: 'robe', hem: 0.06, belly: 0.05, skin: '#e0957a', ridge: '#3a6a5a', tunic: '#2a6a72', tunicTrim: '#e8e0d0', belt: '#e8e0d0', pants: '#1a3a40', shoes: '#2a2020',
    eyes: '#d8c060', hat: '#e8d8b0', height: 0.97,
  },
  xil: {
    race: 'esmer', outfit: 'robe', hem: 0.08, slim: true, skin: '#f0b08a', ridge: '#3e7a62', tunic: '#5a3a8a', tunicTrim: '#c8a0ff', belt: '#c8a0ff', pants: '#3a2a5a', shoes: '#2a2040',
    eyes: '#e8c040', height: 1.1,
  },
  // ---- Zeelich's street life, after LBA2's races there (tools/blender/cast_poly.py build_bee / build_mole)
  zbee1: {
    // a Mosquibee porter: a gold abdomen with brown bands, green eyes
    race: 'bee', outfit: 'tunic', tunic: '#e0a83a', tunicTrim: '#5a3a1a', skin: '#5a4a4a', eyes: '#3a9a4a', wing: '#8ac8b0', height: 1.0,
  },
  zbee1_b: {
    // CAST-VARIANTS-2 (zbee1's shape variant): a heavier Mosquibee porter, a fuller abdomen, a satchel on a strap across it
    // (cast_poly.py build_bee `pouch`). Taken by the first tender (mb_tend1) and the second loader (ld_load2); the other
    // tender, the flier and Zuzz keep zbee1
    race: 'bee', outfit: 'tunic', tunic: '#e0a83a', tunicTrim: '#5a3a1a', skin: '#5a4a4a', eyes: '#3a9a4a', wing: '#8ac8b0', belly: 0.1, pouch: '#8a5a2a', height: 1.0,
  },
  zbee2: {
    // a Mosquibee matron: a red abdomen, plain, a little gold crown
    race: 'bee', outfit: 'tunic', tunic: '#c83a2a', tunicTrim: '#c83a2a', stripes: false, skin: '#3a5a7a', eyes: '#c83030', wing: '#e08a6a', crown: '#f2c45a', belly: 0.06, height: 1.0,
  },
  zbee2_b: {
    // CAST-VARIANTS-2 (zbee2's shape variant): a working Mosquibee in the matron's red, without her crown, slimmer, a satchel
    // on a strap (cast_poly.py build_bee `pouch`). Taken by the orchard's carter (or_carter) and the lantern-lighter
    // (ce_lanterns); Bzzra, Zett and Otringal's guest keep zbee2
    race: 'bee', outfit: 'tunic', tunic: '#c83a2a', tunicTrim: '#c83a2a', stripes: false, skin: '#3a5a7a', eyes: '#c83030', wing: '#e08a6a', pouch: '#7a4a2a', height: 1.0,
  },
  // ORDER-143 (docs/lba-maturity/SUPS-143.md): the Sups, Zeelich's city people, rebuilt to the user's picture: bald, a large
  // head shaped as an inverted triangle (wide and high at the crown, tapering to a long pointed chin, about a third of the
  // height), a small narrow body with thin limbs, smooth pale or greenish skin, small ears close to the head; city clothes
  // (a suit, a shirt and tie, a long coat) or Zeelich's robes. Models: tools/blender/sups143_poly.py (ztri1-ztri9). The head
  // pivots inside the lower head behind the chin (neckAt), so a nod turns the face about its jaw. The proportions follow
  // LBA2's Sups as measured (7.12): short legs, a long narrow torso, high shoulders with the chin hanging to their line,
  // long thin arms. ztri1/ztri2 keep their ids (in index.json); ztri3-ztri9 load on demand (ONDEMAND_POLYS).
  ztri1: {
    // a clerk: a green three-piece suit, a cream shirt, a red tie
    race: 'tri', outfit: 'tunic', hem: 0.62, skin: '#cfd8b2', tunic: '#2f6a3a', tunicTrim: '#24502c', shirt: '#efe6cc', pants: '#2c5c34', shoes: '#2a221a', tie: '#c83a2a', eyes: '#2a3a2a', belt: '#24502c',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.9, height: 1.0,
  },
  ztri2: {
    // in shirtsleeves: a cream shirt with the sleeves rolled, a blue tie, braces, blue trousers
    race: 'tri', outfit: 'tunic', hem: 0.62, skin: '#e0d6bc', tunic: '#ece0b8', shirt: '#ece0b8', pants: '#2a6a98', shoes: '#3a2a1e', tie: '#2a4a7a', braces: '#7a3a2a', eyes: '#3a2a1a', belt: '#3a2a1e',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.92, height: 0.99,
  },
  ztri3: {
    // a woman: a long plum skirt, a fitted jacket over a pale blouse, gold earrings
    race: 'tri', fem: true, outfit: 'dress', hem: 0.12, skin: '#d8dcba', tunic: '#8a4a6a', tunicTrim: '#6a3450', skirt: '#5a3048', shirt: '#f0e6d4', pants: '#5a3048', shoes: '#3a2228', earring: '#e8c040', eyes: '#3a2a3a', belt: '#5a3048',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.85, legX: 0.07, height: 0.97,
  },
  ztri4: {
    // a woman at work: grey-blue trousers, a mustard shirt, a brown work apron, a red headscarf
    race: 'tri', fem: true, outfit: 'tunic', hem: 0.62, skin: '#c6d2a2', tunic: '#c8a850', shirt: '#c8a850', pants: '#4a5a6a', shoes: '#3a2a1e', apron: '#8a6a44', scarf: '#c84a3a', eyes: '#2a2a1a', belt: '#5a4a30',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.86, legX: 0.072, height: 0.96,
  },
  ztri5: {
    // an elder: a long dark coat to the shin, a grey scarf, a slight stoop
    race: 'tri', outfit: 'robe', hem: 0.3, skin: '#d6d4ba', tunic: '#4a4a5c', tunicTrim: '#36364a', shirt: '#d8d0c0', pants: '#3a3a42', shoes: '#2a2220', scarf: '#9a9488', eyes: '#3a3a3a', belt: '#36364a',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.89, stoop: 0.07, height: 0.95,
  },
  ztri6: {
    // a boy: a mustard cap, a blue shirt, brown shorts
    race: 'tri', kid: true, outfit: 'tunic', hem: 0.5, skin: '#d2dcaa', tunic: '#4a8ac8', shirt: '#4a8ac8', pants: '#6a5a40', shoes: '#5a3a24', cap: '#d8a030', eyes: '#2a2a1a', belt: '#5a4a30',
    legLen: 0.6, torsoLen: 1.1, neck: 0.04, headS: 0.85, neckAt: [1.12, 1.17], legX: 0.07, armLen: 1.48, armSpread: 0.06, radius: 0.26, shoulders: 0.9, height: 0.66,
  },
  ztri7: {
    // a worker: blue overalls over a tan shirt, the sleeves rolled, a grey cap
    race: 'tri', outfit: 'tunic', hem: 0.62, skin: '#bec99c', tunic: '#3a5a8a', shirt: '#c8a878', pants: '#3a5a8a', shoes: '#3a2a1e', cap: '#5a5a4e', eyes: '#2a2a1a', belt: '#2c4670',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.95, height: 1.0,
  },
  ztri8: {
    // a Zeelich merchant: a rust robe to the ankle, a gold sash, a satchel on a strap
    race: 'tri', outfit: 'robe', hem: 0.1, skin: '#cad2aa', tunic: '#a85a2a', tunicTrim: '#7a3e1c', shirt: '#a85a2a', pants: '#7a3e1c', shoes: '#4a2a18', sash: '#e0b040', satchel: '#6a4a2a', eyes: '#2a2a1a', belt: '#e0b040',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.91, height: 0.99,
  },
  ztri9: {
    // a girl: a rose dress with a white collar, small earrings
    race: 'tri', kid: true, fem: true, outfit: 'dress', hem: 0.4, skin: '#dcdcb6', tunic: '#e07a8a', tunicTrim: '#f4ece0', shirt: '#e07a8a', pants: '#e07a8a', shoes: '#7a3a3a', earring: '#e8d070', eyes: '#2a2a1a', belt: '#c05a6a',
    legLen: 0.6, torsoLen: 1.1, neck: 0.04, headS: 0.85, neckAt: [1.12, 1.17], legX: 0.07, armLen: 1.48, armSpread: 0.06, radius: 0.26, shoulders: 0.86, height: 0.64,
  },
  ztri10: {
    // ORDER-144: a woman in a Zeelich robe: a teal robe to the ankle with a crossed front, wide sleeves, a gold sash, gold
    // drop earrings
    race: 'tri', fem: true, outfit: 'robe', hem: 0.1, skin: '#d4dcb4', tunic: '#2a7a7a', tunicTrim: '#1c5656', shirt: '#2a7a7a', pants: '#1c5656', shoes: '#3a2a24', sash: '#e0b040', earring: '#e8c040', eyes: '#2a2a3a', belt: '#e0b040',
    legLen: 0.7, torsoLen: 1.33, neck: 0.05, headS: 1.13, neckAt: [1.3, 1.36], legX: 0.075, armLen: 1.45, armSpread: 0.06, radius: 0.3, shoulders: 0.86, height: 0.97,
  },
  zmole1: {
    // one of Zeelich's moles: a dark grey-violet robe, the long pale snout, pale arms and big feet
    race: 'mole', outfit: 'robe', tunic: '#5a5068', skin: '#e8e0d8', lip: '#f0c060', eyes: '#2a1a1a', height: 0.95,
  },
  zmole1_b: {
    // CAST-POLISH-ISLES (order 24, zmole1's shape variant): a Wannie at work, the miners' and fitters' dress: a miner's cap
    // with a lamp and a peak, a leather apron with a bib over the robe (cast_poly.py CAST zmole1_b). Taken by Burr and Delve
    // (pf_miner1, pf_miner2) and Dunt (ug_fitter); Old Grumm, the foremen, the chaplain and the hostel's third worker keep zmole1
    race: 'mole', outfit: 'robe', tunic: '#5a5068', apron: '#7a5a3a', hat: '#d8a838', skin: '#e8e0d8', lip: '#f0c060', eyes: '#2a1a1a', height: 0.95,
  },
  zmole2: {
    // a smaller mole in a white smock with a red apron (the original's homemaker)
    race: 'mole', outfit: 'robe', tunic: '#ecebe6', apron: '#c85a3a', skin: '#e8e2da', lip: '#f0c060', eyes: '#2a6a4a', height: 0.74,
  },
  zmole2_b: {
    // CAST-VARIANTS-2 (zmole2's shape variant): a small Wannie at work: no apron (the belt and buckle show), a miner's cap
    // with its lamp (cast_poly.py CAST zmole2_b). Taken by the underground's carrier and gauge-reader (ug_carrier, ug_gauge);
    // the two villagers keep zmole2
    race: 'mole', outfit: 'robe', tunic: '#ecebe6', hat: '#d8a838', skin: '#e8e2da', lip: '#f0c060', eyes: '#2a6a4a', height: 0.74,
  },
  joe: {
    // Joe the Elf, Twinsen's old friend from LBA2 (tools/blender/cast_poly.py build_elf): a green pointed hat with a
    // yellow pompom, great pointed ears, a long nose, a white beard, a green tunic, pointed shoes
    race: 'elf', kid: true, outfit: 'tunic', tunic: '#3a8a3a', tunicTrim: '#2a5a2a', belt: '#5a3a1a', pants: '#2a6a6a', shoes: '#4a9a4a',
    skin: '#e8b890', hat: '#2f7a3a', pompom: '#f2d860', beard: '#f2f0ea', eyes: '#7a2a2a', height: 0.74,
  },
  // ---- Vesk's guards (enemies: src/game/guards.js), the project's uniform: near-black, brass, the violet emblem
  // ---- LBA1's FunFrock troopers, reactivated by Vesk's project (cast_poly.py build_fclone, after bodies 18–20)
  fclone: {
    race: 'fclone', tunic: '#576743', tunicTrim: '#4a5a3a', belt: '#872f1f', skin: '#f3af53', helmet: '#576743', pack: '#872f1f', roll: '#4f9bbf',
    shoes: '#872f1f', hands: '#e3a34f', armLen: 1.7, neck: 0.08,
  },
  // ORDER-91 (#68): one of those troopers twelve years on, still keeping Principal Island's old headquarters: the same
  // body (cast_poly.py build_fclone with `old`), his coat faded and patched, the pack long gone, a tin medal, a knitted
  // scarf. His model is not in assets/poly/index.json: it is fetched only for Principal Island (story/p68.js loadPolys)
  fcloneOld: {
    race: 'fclone', old: true, tunic: '#7d8668', tunicTrim: '#5e6a4c', belt: '#7a3a2a', skin: '#f0b060', helmet: '#6c745a', pack: '#7a3a2a', roll: '#4f9bbf',
    shoes: '#6a3424', hands: '#e3a34f', armLen: 1.7, neck: 0.08, patch: '#a89c74', medal: '#d8b048', scarf: '#b84a3a',
  },
  // ORDER-119 (#68, docs/lba-maturity/P68-PEOPLE-119.md): Principal Island's people, each a look of their own (they wore
  // recoloured Citadel and Desert looks): built by cast_poly.py (CAST p68*: a bundle on the back, a key ring), fetched only
  // for the island (story/p68.js loadPolys). `?people119=old`: the looks they wore before.
  // Hessa: a Quetch mother off Doran's boats, travel-worn: a long faded dress, a shawl knotted at the neck, a blanket roll on her back
  p68Hessa: {
    race: 'quetch', outfit: 'dress', hem: 0.4, hemW: 0.9, slim: true, tunic: '#8a5a4a', tunicTrim: '#d8c8a0', belt: '#6a4a2a', pants: '#5a4a3a', shoes: '#4a3424',
    hair: '#5a3a2a', skin: '#e0b088', hairStyle: 'bun', nose: 'button', eyes: '#3a2a1a', height: 0.9, neck: 0.08,
  },
  // Lio: her son, a Quetch boy: a patched short tunic, his own small roll on his back
  p68Lio: {
    race: 'quetch', kid: true, outfit: 'tunic', hem: 0.66, tunic: '#5a7ab0', tunicTrim: '#e2d2a0', belt: '#6a4a2a', pants: '#6a5a4a', shoes: '#4a3424',
    hair: '#3a2a1a', skin: '#f0c098', hairStyle: 'tuft', nose: 'button', eyes: '#3a2a1a', height: 0.62, neck: 0.08,
  },
  // Brannoc: the island's locksmith, a stout older Quetch with a moustache, a leather apron, sleeves rolled, his keys on a ring
  p68Brannoc: {
    race: 'quetch', outfit: 'tunic', hem: 0.55, stout: true, belly: 0.06, tunic: '#6a5a8a', tunicTrim: '#d8c080', belt: '#3a2a1a', buckle: '#b8a060', pants: '#4a4038', shoes: '#2a1e16',
    hair: '#8a8a88', skin: '#d8a478', hairStyle: 'tuft', nose: 'ball', eyes: '#2a2a2a', moustache: '#8a8a88', apron: '#7a4a2a', height: 0.96, neck: 0.08,
  },
  // Merrow: the Library's keeper, an old Rabbibunny in a buttoned cardigan with patch pockets, spectacles, a little stooped
  p68Merrow: {
    race: 'bunny', outfit: 'tunic', hem: 0.45, stoop: 0.12, fur: '#d8d0c8', furDark: '#a89c90', tunic: '#4a6a6a', tunicTrim: '#e8d8a8', belt: '#3a4a4a', pants: '#2a3a42', shoes: '#4a3a2a',
    eyes: '#2a2a3a', glasses: true, buttons: true, height: 0.84,
  },
  // ORDER-122 (#68, docs/lba-maturity/P68-KIT-122.md): Edrin, Brannoc's apprentice from chapter 11, a young Quetch: a leather
  // apron too small for him (his master's old one: CAST apronK / apronLen), sleeves rolled, the key on a cord round his neck
  p68Edrin: {
    race: 'quetch', outfit: 'tunic', hem: 0.58, slim: true, tunic: '#5f8a5a', tunicTrim: '#d8c890', belt: '#4a3424', pants: '#4a4a5a', shoes: '#3a2a1e',
    hair: '#c0703a', skin: '#f0c098', hairStyle: 'tuft', nose: 'button', eyes: '#3a5a2a', apron: '#7a4a2a', height: 0.84, neck: 0.08,
  },
  // Corvel, the ferry captain, an old Rabbibunny weathered by the crossing: a heavy navy coat to the shin with a high collar
  // and brass buttons, a peaked cap, a coil of rope at his belt (CAST ropeCoil)
  p68Corvel: {
    race: 'bunny', outfit: 'tunic', hem: 0.3, fur: '#a8927a', furDark: '#7a6450', tunic: '#26344e', tunicTrim: '#c8a050', belt: '#3a2a1a', buckle: '#c8a050',
    pants: '#2a2a32', shoes: '#3a2a1a', eyes: '#2a2a2a', hat: '#1e2a40', collar: true, collarColor: '#26344e', buttons: true, bulk: 1.1, height: 0.92,
  },
  // ORDER-122 (#68 stage 2, docs/lba-maturity/P68-KIT-122.md): Pember, the island's tavern keeper, a Grobo: a red shirt
  // with the sleeves rolled, a long linen apron on the round body, a cloth over his left shoulder (cast_poly.py CAST
  // p68Pember: apronG, towelG). Fetched only for the island with the others (story/p68.js loadPolys); not placed yet.
  p68Pember: {
    race: 'grobo', outfit: 'tunic', hem: 0.62, skin: '#a39cb0', tunic: '#8e3c30', tunicTrim: '#5e2820', belt: '#4a3424', pants: '#4c4a3e', shoes: '#a39cb0',
    eyes: '#2a2a2a', rolled: true, height: 1.0,
  },
  // ORDER-125 (chapter 17's council, docs/lba-maturity/COUNCIL-125.md): three new people for the council on Principal Island,
  // fetched on demand with the island's others (story/p68.js loadPolys); not placed yet.
  // The mayor of Citadel, an older Quetch: a long plum coat to the shin with a collar and buttons, the town's chain of office
  // over it (cast_poly.py CAST p68Mayor mayorChain: plates and a hexagonal badge, not a pendant like Twinsen's medallion),
  // grey hair swept back, tired brows; a mayor of a town that waited twelve years for its heat. CHARS-175's proportions for
  // a Quetch man (his head as big as Sela's: he sits at her table)
  p68Mayor: {
    race: 'quetch', outfit: 'tunic', hem: 0.28, hemW: 0.92, coatLegs: 0.5, tunic: '#5c2a42', tunicTrim: '#3e1c2c', belt: '#2a1a1e', buckle: '#d8b050', pants: '#33303a', shoes: '#22181a',
    hair: '#c8c4bc', skin: '#e2b088', hairStyle: 'tuft', tuftSwept: true, nose: 'long', eyes: '#4a3a2a', collar: true, collarColor: '#3e1c2c', buttons: true,
    headS: 1.3, bulk: 1.16, limbS: 1.25, neckS: 1.22, shoulders: 1.08, height: 1.0, neck: 0.08,
  },
  // The envoy of Zeelich's embassy, a Mosquibee in formal dress in Zeelich's colours: a violet coat over the abdomen with a gold
  // stand-up collar and a gold front edge, a rose sash across it to a rosette at the hip, a document case (a sealed tube) hung
  // from the sash (CAST p68Envoy envoyCoat, sash, docCase); pale lilac wings, teal eyes; courteous, careful
  p68Envoy: {
    race: 'bee', outfit: 'tunic', tunic: '#5a2a7a', tunicTrim: '#5a2a7a', stripes: false, skin: '#3a2e4a', eyes: '#3aa8a0', wing: '#c8b4e4', proboscis: '#2a2030', height: 1.02,
  },
  // The Esmer workers' representative, a Franco from the Project: a dark work jacket (the capsule's cloth), a heat-proof bib
  // apron of silvered cloth from the chest to the knee, goggles pushed up on his brow, the workers' union badge on his chest,
  // his heavy gloves hung at his side from the apron's tie (CAST p68Esmer heatApron, gogglesE, unionBadge, glovesBelt);
  // bare-handed, broad, plain-spoken. A Franco of CHARS-175 (face175, as Amaru), not slim
  p68Esmer: {
    race: 'esmer', outfit: 'robe', hem: 0.08, skin: '#ec8a3e', ridge: '#4a6a5a', tunic: '#2e4650', tunicTrim: '#7a5236', belt: '#5a3a22', pants: '#3a3430', shoes: '#5a3a22',
    eyes: '#e8b030', face175: true, neckAt: [1.36, 1.42], height: 1.06,
  },
  // ---- LBA1's Spheros, back on Citadel (tools/blender/cast_poly.py build_sphero, after bodies 69 and 70)
  sphero1: {
    race: 'sphero', tunic: '#5b9f63', tunicTrim: '#4f8f57', skin: '#d3af87', hair: '#ef7b53', eyes: '#2787a7', brows: '#732717', shoes: '#1f4a27', armLen: 0.92,
  },
  sphero2: {
    race: 'sphero', tunic: '#ab7b37', tunicTrim: '#8a6a3a', skin: '#d3af87', hair: '#ef7b53', eyes: '#2787a7', brows: '#732717', shoes: '#4a3a1a', armLen: 0.92,
  },
  bersimon: {
    // Bersimon the Weather Wizard (LBA2 body 111): a tall Rabbibunny in a knee-length teal robe with a tan belt,
    // a grey beard, a tall pointed teal hat between the ears
    race: 'bunny', outfit: 'robe', hem: 0.3, fur: '#e2825c', furDark: '#b85a3a', tunic: '#2f939b', tunicTrim: '#1f6a72', belt: '#9b773f',
    pants: '#e2825c', shoes: '#0d5a66', eyes: '#2a1a10', beard: '#8a8a82', wizHat: '#2f939b', height: 1.24,
  },
  keraooc: {
    // Ker'aooc the healing wizard (after LBA2 body 188, tools/blender/cast_poly.py build_elf): a small brown-faced
    // gnome of a wizard in blue, star-pointed shoulders, a long pointed white beard, a tall straight blue hat with a
    // white pompom, curled shoes with brass bells
    race: 'elf', kid: true, outfit: 'tunic', tunic: '#236787', tunicTrim: '#1f5777', belt: '#634327', pants: '#1f5777', shoes: '#1f5777',
    skin: '#936b4f', noseC: '#7a5640', hat: '#236787', pompom: '#f0eef8', beard: '#ebdfd7', eyes: '#2a1a10', height: 0.92,
    noEars: true, beardLong: true, pads: true, bells: '#d8b048', hatStraight: true, stout: 1.45,
  },
  magus: {
    // a master of the School of Magic (LBA2 body 123): a Rabbibunny in a long blue robe, a white beard, a blue pointed hat
    race: 'bunny', outfit: 'robe', hem: 0.12, fur: '#b85a40', furDark: '#8a3a28', tunic: '#1f5777', tunicTrim: '#f2f2f2', belt: '#f2f2f2',
    pants: '#b85a40', shoes: '#6b472b', eyes: '#2a1a10', beard: '#f4f2ee', wizHat: '#1f5777', height: 1.24,
  },
  vguard: {
    // a Quetch guard: a round helmet with a violet visor, a knee-length uniform coat, a stun rifle (a prop)
    race: 'quetch', outfit: 'tunic', hem: 0.42, tunic: '#1a2a33', tunicTrim: '#1a2a33', belt: '#c8a050', buckle: '#e8c870', pants: '#16141a', shoes: '#16141a',
    skin: '#e0b48c', hairStyle: 'bald', helmetQ: '#2a3a44', visor: '#c070ff', emblem: '#e090ff', eyes: '#2a2a2a', height: 1.02,
    coatLegs: 0.5, hemW: 0.9, // (CHAR-OPEN: toward the hem half the coat's skirt rides the thighs (cast_poly.py w_skirt), a little less flare)
  },
  vguardG: {
    // a Grobo guard: the great body in the uniform, a helmet with a dark visor; armoured (light hits only shake it)
    race: 'grobo', outfit: 'tunic', hem: 0.6, skin: '#8a94a8', tunic: '#1a2a33', tunicTrim: '#1a2a33', belt: '#c8a050', pants: '#16141a', shoes: '#16141a',
    helmet: '#2a3a44', emblem: '#e090ff', eyes: '#2a2a2a', height: 1.04,
  },
  // ---- Zeelich's council (chapter 9)
  councilChair: {
    // Councillor Amaru, who chairs the council: a tall Esmer in a violet robe with a gold collar and a tall hat
    race: 'esmer', outfit: 'robe', hem: 0.05, slim: true, skin: '#f4a07e', ridge: '#4a7a6a', tunic: '#5a2a7a', tunicTrim: '#f2c45a', belt: '#f2c45a', pants: '#3a1a4a', shoes: '#2a1a2a',
    eyes: '#f0c040', hat: '#f2c45a', collar: true, collarColor: '#f2c45a', height: 1.12,
  },
  councilB: {
    // Councillor Sela: a brisk Quetch merchant-councillor in a rose dress with a gold sash
    // ORDER-96 (P177): a councillor's everyday dress to the knee over dark tights (it was to the floor)
    race: 'quetch', outfit: 'dress', hem: 0.45, hemW: 0.85, slim: true, tunic: '#c84a7a', tunicTrim: '#f2d070', belt: '#f2d070', pants: '#3a2a32', shoes: '#4a2a2a',
    hair: '#2a1a2a', skin: '#e8b890', hairStyle: 'bun', nose: 'button', eyes: '#3a2a1a', glasses: true, height: 0.92, neck: 0.08,
  },
  councilC: {
    // Councillor Brum: a heavy Grobo in a slate-blue robe, cautious, fond of the cold project heat
    race: 'grobo', outfit: 'robe', hem: 0.1, belly: 0.14, skin: '#98a0b8', tunic: '#3a4a7a', tunicTrim: '#e8e0d0', belt: '#e8e0d0', pants: '#2a2a4a', shoes: '#2a2a2a',
    eyes: '#2a2a2a', hat: '#5a2a7a', height: 1.04,
  },
  clerk: {
    // the council's clerk: a slim Esmer in a pale robe, ink-stained sleeves, spectacles
    race: 'esmer', outfit: 'robe', hem: 0.08, slim: true, stoop: 0.05, skin: '#eeab8c', ridge: '#4a7a7a', tunic: '#d8d0e8', tunicTrim: '#5a4a8a', belt: '#5a4a8a', pants: '#4a4a6a', shoes: '#2a2a3a',
    eyes: '#d8b040', glasses: true, height: 1.0,
  },
  clerk_b: {
    // CAST-VARIANTS-1 (clerk's shape variant): a broader Esmer in a wrapped headcloth and a belted robe, no spectacles
    // (cast_poly.py CAST clerk_b). Taken by Otringal's keeper (ot_keep), Aven (aven) and Dobb (ih_dobb); the council clerks,
    // Corla and Otringal's clerk keep clerk
    race: 'esmer', outfit: 'robe', hem: 0.08, stoop: 0.03, skin: '#eeab8c', ridge: '#4a7a7a', tunic: '#d8d0e8', tunicTrim: '#5a4a8a', belt: '#5a4a8a', pants: '#4a4a6a', shoes: '#2a2a3a',
    eyes: '#d8b040', hat: '#5a4a8a', height: 1.02,
  },
  archivist: {
    // the project's archivist: a wary Quetch in a long grey-teal coat with brass buttons
    race: 'quetch', outfit: 'tunic', hem: 0.28, slim: true, tunic: '#4a6a6a', tunicTrim: '#c8a050', belt: '#2a2a2a', buckle: '#c8a050', pants: '#2a3a3a', shoes: '#2a2026',
    hair: '#6a5a4a', skin: '#e0b090', hairStyle: 'tuft', nose: 'long', eyes: '#3a2a1a', glasses: true, collar: true, buttons: true, height: 0.98, neck: 0.08,
  },
  archivist_b: {
    // CAST-VARIANTS-3 (archivist's shape variant, order 28 queue 7's last): a field archivist for the desert: a wide straw sun
    // hat, no spectacles and no collar, the coat cut shorter, sleeves rolled, a leather satchel strap across the chest, a broader
    // build and a round nose (cast_poly.py CAST archivist_b). Taken by Bashir (Kesh) and the dig's site clerk (dg_clerk); the
    // archivist, Kip (the tavern) and Bern (the terminal) keep archivist
    race: 'quetch', outfit: 'tunic', hem: 0.4, tunic: '#4a6a6a', tunicTrim: '#c8a050', belt: '#2a2a2a', buckle: '#c8a050', pants: '#2a3a3a', shoes: '#2a2026',
    hair: '#6a5a4a', skin: '#e0b090', hairStyle: 'tuft', nose: 'ball', eyes: '#3a2a1a', hat: '#d8c490', height: 0.98, neck: 0.08,
  },
  // ---- Citadel's hill farms (chapter 8)
  farmerA: {
    race: 'quetch', outfit: 'tunic', hem: 0.6, belly: 0.08, tunic: '#6a8a3a', tunicTrim: '#3a5a1a', belt: '#5a3a1a', pants: '#8a6a4a', shoes: '#3a2a1a',
    hair: '#8a5a2a', skin: '#e0a878', hairStyle: 'tuft', nose: 'ball', eyes: '#3a2a1a', hat: '#e8d090', height: 0.97, neck: 0.08,
  },
  farmerA_b: {
    // CAST-VARIANTS-1 (order 28 queue 7, farmerA's shape variant): a heavier Quetch hand, bare-headed (the tuft shows), a
    // longer smock with the sleeves down, a swept moustache (cast_poly.py CAST farmerA_b). Taken by Rod (dg_rod, the dig),
    // Tam (lh_tam, the Hamalayi) and Wim (wim); Jorr, Garrick, Tibbo and the farm evacuees keep farmerA
    race: 'quetch', outfit: 'tunic', hem: 0.45, belly: 0.14, tunic: '#6a8a3a', tunicTrim: '#3a5a1a', belt: '#5a3a1a', pants: '#8a6a4a', shoes: '#3a2a1a',
    hair: '#8a5a2a', skin: '#e0a878', hairStyle: 'tuft', nose: 'ball', eyes: '#3a2a1a', moustache: true, height: 0.99, neck: 0.08,
  },
  farmerB_b: {
    // CAST-VARIANTS-1 (farmerB's shape variant): a Rabbibunny without the apron, patch pockets, both ears folded over (cast_poly.py
    // CAST farmerB_b). Taken by Maro (maro, the plaza) and the counter's waiting man (up_wait) and Tavi (the terminal's café; order 41.5);
    // Hedda, the dig's cook, Mira of the Hamalayi and the farm evacuees keep farmerB
    race: 'bunny', outfit: 'tunic', hem: 0.5, fur: '#e8d0b8', furDark: '#b89878', tunic: '#d8a03a', tunicTrim: '#8a5a1a', belt: '#5a3a1a', pants: '#5a6a3a', shoes: '#e8d0b8',
    eyes: '#3a2a1a', height: 0.9,
  },
  farmerB: {
    race: 'bunny', outfit: 'tunic', hem: 0.5, fur: '#e8d0b8', furDark: '#b89878', tunic: '#d8a03a', tunicTrim: '#8a5a1a', belt: '#5a3a1a', pants: '#5a6a3a', shoes: '#e8d0b8',
    eyes: '#3a2a1a', apron: '#f4ecd8', height: 0.88,
  },
  // (the user, 5.11: Tobb and Marda, both Grobos in red, "these two are too similar": Tobb's smock is a plum violet
  //  with ochre trim and green-grey trousers, a dark straw hat; Marda keeps Yorna's red robe)
  farmerC: {
    race: 'grobo', outfit: 'tunic', hem: 0.62, belly: 0.12, skin: '#98a6b4', tunic: '#5e4a8a', tunicTrim: '#d8a040', belt: '#3a2a1a', pants: '#4f5f4a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', hat: '#6a5a3a', height: 1.04,
  },
  farmerC_b: {
    // CAST-POLISH-DESERT (order 24, farmerC's shape variant): a working Grobo, bare-headed (no hat: the ears and the crown
    // show), a lighter build (cast_poly.py CAST farmerC_b). Taken by Gorrum (dg_haul, the dig) and Bodo (lh_grum, the
    // Hamalayi) and, since CAST-POLISH-UNDERGROUND, Fosse (fosse, the sewer man: no sun hat down there); Grull (farmer3) and
    // Tobb keep farmerC
    race: 'grobo', outfit: 'tunic', hem: 0.62, belly: 0.05, skin: '#98a6b4', tunic: '#5e4a8a', tunicTrim: '#d8a040', belt: '#3a2a1a', pants: '#4f5f4a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', height: 1.04,
  },
  // ---- the Hamalayi (chapters 6–7)
  yorna: {
    // Yorna: an old Grobo mountain guide; a thick felt coat in red and ochre, a fur hat
    race: 'grobo', outfit: 'robe', hem: 0.12, stoop: 0.1, belly: 0.08, skin: '#a8a0b0', tunic: '#a83a2a', tunicTrim: '#e8b84a', belt: '#5a3a1a', pants: '#5a3a2a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', hat: '#8a6a4a', height: 1.0,
  },
  pim: {
    race: 'grobo', kid: true, outfit: 'tunic', hem: 0.6, skin: '#b0a8bc', tunic: '#2f7ad8', tunicTrim: '#e8c040', belt: '#5a3a1a', pants: '#8a3a2a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', hat: '#d8302a', height: 0.62,
  },
  lharMan: {
    race: 'quetch', outfit: 'tunic', hem: 0.6, belly: 0.06, tunic: '#7a4a2a', tunicTrim: '#e8c060', belt: '#3a2a1a', pants: '#4a3a3a', shoes: '#2a1a10',
    hair: '#2a1a10', skin: '#d8a880', hairStyle: 'tuft', nose: 'long', eyes: '#2a1a10', moustache: true, height: 0.98, neck: 0.08,
  },
  lharMan_b: {
    // CAST-POLISH-HAMALAYI (order 24, lharMan's shape variant): a heavier Lhar man, bald, in a longer coat (cast_poly.py CAST
    // lharMan_b). Taken by Fitter Ludo (dg_mech), Ollo and Dov; Tashi (lhar1), Bero (lh_bero) and Luc keep lharMan
    race: 'quetch', outfit: 'tunic', hem: 0.45, belly: 0.14, tunic: '#7a4a2a', tunicTrim: '#e8c060', belt: '#3a2a1a', pants: '#4a3a3a', shoes: '#2a1a10',
    hair: '#2a1a10', skin: '#d8a880', hairStyle: 'bald', nose: 'long', eyes: '#2a1a10', moustache: true, height: 0.98, neck: 0.08,
  },
  lharWoman: {
    // ORDER-96 (P177: everyday clothes, not medieval): her dress to the knee over dark tights (it was to the floor)
    race: 'quetch', outfit: 'dress', hem: 0.48, hemW: 0.85, slim: true, tunic: '#2f6a5a', tunicTrim: '#f2d8a0', belt: '#d8302a', pants: '#3e3438', shoes: '#3a2a1a',
    hair: '#1a1210', skin: '#e0b090', hairStyle: 'longtail', nose: 'button', eyes: '#2a1a10', lashes: true, height: 0.9, neck: 0.08,
  },
  kira: {
    // CAST-VARIANTS-2: Kira, Zeelich's plaza gardener, her own look (she shared lharWoman with Dawa, Sana and Oda): a wide straw
    // hat, sleeves rolled to the elbow, a gardener's apron and leather gloves, her dress in a warmer green (cast_poly.py CAST kira)
    // ORDER-96 (P177): her dress to the knee over brown work tights, the apron over it
    race: 'quetch', outfit: 'dress', hem: 0.48, hemW: 0.85, slim: true, tunic: '#3a7a4a', tunicTrim: '#f2d8a0', belt: '#8a5a2a', pants: '#4a3a2e', shoes: '#3a2a1a',
    hair: '#5a3a1a', skin: '#e0b090', hairStyle: 'longtail', nose: 'button', eyes: '#2a1a10', lashes: true, hat: '#e8d090', apron: '#d8c8a0', height: 0.9, neck: 0.08,
  },
  lharWoman_b: {
    // CAST-POLISH-HAMALAYI (order 24, lharWoman's shape variant): an older Lhar woman, the hair up in a bun, a fuller figure
    // (cast_poly.py CAST lharWoman_b). Taken by Mrs Pell (pell, pell_q) and Mrs Ardo (zc_petit); Dawa (lhar2), Sana (lh_sana),
    // Oda and Kira keep lharWoman
    // ORDER-96 (P177): her dress to mid-calf over dark tights (it was to the floor)
    race: 'quetch', outfit: 'dress', hem: 0.4, hemW: 0.9, belly: 0.06, tunic: '#2f6a5a', tunicTrim: '#f2d8a0', belt: '#d8302a', pants: '#3a3236', shoes: '#3a2a1a',
    hair: '#1a1210', skin: '#e0b090', hairStyle: 'bun', nose: 'button', eyes: '#2a1a10', height: 0.9, neck: 0.08,
  },
  lharElder: {
    // ORDER-96 (P177): his long coat to the knee over his trousers (it was a robe to the floor)
    race: 'bunny', outfit: 'robe', hem: 0.42, stoop: 0.14, fur: '#f0ece8', furDark: '#c8c0b8', tunic: '#5a3a7a', tunicTrim: '#e8c060', belt: '#e8c060', pants: '#3a2a4a', shoes: '#f0ece8',
    eyes: '#2a2a3a', glasses: true, height: 0.82,
  },
  keeper: {
    // Sefa, keeper of the observatory: a tall Esmer in a star-blue robe
    race: 'esmer', outfit: 'robe', hem: 0.06, slim: true, skin: '#f2a888', ridge: '#3a6a8a', tunic: '#2a3a7a', tunicTrim: '#e8e0b0', belt: '#e8e0b0', pants: '#1a2a4a', shoes: '#2a2040',
    eyes: '#f0d060', height: 1.08,
  },
  keeper_b: {
    // CAST-POLISH-ZEELICH-2 (order 24, keeper's shape variant): Zeelich's council guard after LBA2's helmeted Esmer (body 80):
    // a heavier build, a helmet with a peak and a neck guard, a belt with a buckle (cast_poly.py CAST keeper_b). Taken by
    // zc_guard, up_guard, zt_guard and zt_guard2; Sefa (keeper), Ilo, Marl and Esren keep keeper
    race: 'esmer', outfit: 'robe', hem: 0.06, skin: '#f2a888', ridge: '#3a6a8a', tunic: '#2a3a7a', tunicTrim: '#e8e0b0', belt: '#6a4a2a', pants: '#1a2a4a', shoes: '#2a2040',
    helmet: '#4a6a5a', buckle: '#e8c870', eyes: '#f0d060', height: 1.08,
  },
  // ---- Desert Island (chapters 4–5)
  ilka: {
    // Professor Ilka: the Rabbibunny geologist who dug up the first crystals; dusty khaki field clothes, glasses
    race: 'bunny', outfit: 'tunic', hem: 0.5, slim: true, fur: '#efe4d4', furDark: '#c8b49a', tunic: '#c8a86a', tunicTrim: '#7a5a2a', belt: '#5a3a1a', buckle: '#d8b04a', pants: '#8a6a3a', shoes: '#5a3a1a',
    eyes: '#2a3a5a', glasses: true, collar: true, collarColor: '#e8dcc0', height: 0.9,
  },
  hesk: {
    // Hesk: caravan driver and sand-yacht pilot. ORDER-93 / P208 (the user: he looked like Doran): a Rabbibunny now, sandy fur,
    // his orange driving jacket with a collar and pockets, goggles pushed up between the ears; his voice stays
    race: 'bunny', outfit: 'tunic', hem: 0.55, fur: '#dcc4a0', furDark: '#b8986e', tunic: '#d0703a', tunicTrim: '#7a3a1a', belt: '#3a2a1a', buckle: '#c8a050', pants: '#5a4a3a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', goggles: true, collar: true, collarColor: '#7a3a1a', height: 0.96,
  },
  hesk_g: {
    // the Grobo body Hesk had before P208 (an orange driving coat, goggles up), kept for the walkers who wear it with their own
    // tint (roomlife.js Hobb and Gurt, walkrounds.js Zed), so they stay Grobos
    race: 'grobo', outfit: 'tunic', hem: 0.6, belly: 0.08, skin: '#b0a08a', tunic: '#d0703a', tunicTrim: '#7a3a1a', belt: '#3a2a1a', buckle: '#c8a050', pants: '#5a4a3a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', goggles: true, height: 1.06,
  },
  tarra: {
    // Mother Tarra: the village elder of Kesh; long plum robe, gold trim, white hair in a bun, a little stooped
    // ORDER-96 (P177): an old woman's dress to mid-calf over dark stockings (it was a robe to the floor)
    race: 'quetch', outfit: 'dress', hem: 0.3, hemW: 0.9, stoop: 0.12, slim: true, tunic: '#7a3a5a', tunicTrim: '#e8c060', belt: '#e8c060', pants: '#4a3a3a', shoes: '#4a2a1a',
    hair: '#ece8e0', skin: '#d8a880', hairStyle: 'bun', nose: 'long', eyes: '#3a2a1a', height: 0.9, neck: 0.08,
  },
  dallan: {
    // Dallan: the project foreman (the guard from the Zeelich dock); teal uniform, brass buttons, a hard hat
    race: 'quetch', outfit: 'tunic', hem: 0.58, tunic: '#245a6a', tunicTrim: '#c8a050', belt: '#2a2a2a', buckle: '#d8b04a', pants: '#203a48', shoes: '#2a2a2a',
    hair: '#3a2a1a', skin: '#e0b088', hairStyle: 'tuft', nose: 'long', eyes: '#2a2a1a', moustache: true, buttons: true, hardhat: '#e8e8e0', height: 1.0, neck: 0.08,
  },
  desertkid: {
    race: 'quetch', kid: true, outfit: 'tunic', hem: 0.62, tunic: '#e8d8b0', tunicTrim: '#c86a3a', belt: '#c86a3a', pants: '#8a6a4a', shoes: '#6a4a2a',
    hair: '#2a1a10', skin: '#d8a070', hairStyle: 'tuft', nose: 'button', eyes: '#2a1a10', height: 0.62, neck: 0.08,
  },
  desertkid_b: {
    // CAST-POLISH-DESERT (order 24, desertkid's shape variant): a child in a wide straw sun hat, the hair in a short tail
    // (cast_poly.py CAST desertkid_b). Taken by Pico (Citadel's walker) and Rafi (sc_pupc, the School's plaza); Sani (dkid),
    // Oni, Oona (sc_in3) and Little Kel (lh_kid1) keep desertkid
    race: 'quetch', kid: true, outfit: 'tunic', hem: 0.62, tunic: '#e8d8b0', tunicTrim: '#c86a3a', belt: '#c86a3a', pants: '#8a6a4a', shoes: '#6a4a2a',
    hair: '#2a1a10', skin: '#d8a070', hairStyle: 'tail', nose: 'button', eyes: '#2a1a10', hat: '#d8b860', height: 0.62, neck: 0.08,
  },
  desertTrader: {
    // (GROBO-GREY, the user 11.11: "why are there green elephants, it makes no sense": the skin was a sage green-grey
    //  (#9aa898), and Brix's green tint on top made a green elephant in Citadel's village; a Grobo is grey, as in LBA2)
    race: 'grobo', outfit: 'tunic', hem: 0.6, belly: 0.12, skin: '#a6a2a8', tunic: '#2f7a9a', tunicTrim: '#e8c060', belt: '#5a3a1a', pants: '#3a4a5a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', hat: '#e8d8b0', height: 1.02,
  },
  weaver: {
    race: 'bunny', outfit: 'tunic', hem: 0.48, belly: 0.06, fur: '#f2e2cc', furDark: '#d0b090', tunic: '#c84a6a', tunicTrim: '#f2d8a0', belt: '#7a2a3a', pants: '#5a3a5a', shoes: '#f2e2cc',
    eyes: '#4a2a1a', apron: '#e8d8b0', height: 0.86,
  },
  // ---- Citadel twelve years on (src/game/story/life.js)
  bram: {
    // Bram: an old Grobo who has kept the lane's hand pump going for fifty years; a moss-green cardigan, a flat cap
    race: 'grobo', outfit: 'tunic', hem: 0.6, stoop: 0.14, belly: 0.1, skin: '#a4a8b4', tunic: '#5a7a4a', tunicTrim: '#3a5a2a', belt: '#4a3a2a', pants: '#5a4a3a', shoes: '#3a2a1a',
    eyes: '#2a2a2a', hat: '#6a5a4a', buttons: true, height: 0.98,
  },
  odile: {
    // Officer Odile: the harbour's customs officer, a Rabbibunny in a navy uniform with brass buttons and a cap
    race: 'bunny', outfit: 'tunic', hem: 0.5, slim: true, fur: '#e8dcd0', furDark: '#b8a090', tunic: '#2a3a6a', tunicTrim: '#d8b04a', belt: '#1a2240', buckle: '#d8b04a', pants: '#2a3a6a', shoes: '#1a1a24',
    eyes: '#2a2a3a', buttons: true, collar: true, collarColor: '#e8e0d0', hat: '#2a3a6a', height: 0.9,
  },
  nell: {
    // Nell: the young Quetch who runs the harbour's repair shop; rust-orange work coat, a leather apron, goggles up
    race: 'quetch', outfit: 'tunic', hem: 0.58, slim: true, tunic: '#c8602a', tunicTrim: '#7a3a1a', belt: '#4a3a2a', buckle: '#b8b8c0', pants: '#3a4a5a', shoes: '#2a2a2a',
    hair: '#2a1a3a', skin: '#e8b890', hairStyle: 'tail', nose: 'button', eyes: '#3a2a1a', apron: '#8a5a3a', goggles: true, height: 0.92, neck: 0.08,
  },
  // ---- Ballastra (the expansion, W-1 Float Harbor; tools/blender/ballastra_poly.py, EXPANSION_ART_DECISIONS.md D4/D9)
  // The canal dwellers, Ballastra's own people (D4): shoulder-high to Twinsen (about 1.45 m), compact and broad, a big
  // round face (wide cheeks, a short broad nose, a soft jaw), fan ears that stand out from the head and waft (an ear bone
  // each side, the rig's Grobo ear swing), short sturdy legs set wide on broad feet. The skeleton is the shared one (same
  // names and hierarchy) with these proportions: short legs and torso, a short neck, broad shoulders, short arms.
  // Tessa (D9): a compact mechanic, a little narrower than the dockers, carried forward (stoop) as she works: a mustard
  // shirt with the sleeves rolled above the elbow, a short teal canvas apron with a wrench and a screwdriver in its
  // pocket, a hammer hung at her right hip, a rust headband over short dark hair, broad work boots.
  tessa: {
    race: 'canal', outfit: 'tunic', hem: 0.36, tunic: '#d4a03c', tunicTrim: '#a87a26', belt: '#4a3020', buckle: '#a8acb4', pants: '#6a4a34', shoes: '#5a3a24',
    skin: '#c8946a', hair: '#6a3020', eyes: '#2a3a2e', apron: '#2f5a6a', headband: '#b8402a',
    legLen: 0.6, torsoLen: 0.76, neck: 0.05, headS: 1.3, shoulders: 1.05, legX: 0.11, armLen: 0.88, armSpread: 0.14, stoop: 0.11,
    earBones: [0.152, 1.216, 0.079], height: 0.95, radius: 0.4,
  },
  // The dockers: ONE body (the same skeleton and base mesh, built by the same function) in three outfits, each with its own
  // face settings (brows, nose, mouth, ear set), skin tone and height. 1: a sea-green oilskin smock, a knit cap, tall
  // rubber boots. 2: a leather vest over a sleeveless undershirt, knee shorts, a straw cone hat, a rope coil on the
  // shoulder, bare broad feet. 3 (older: grey hair and sideburns, heavier brows): a leather tabard over a slate shirt,
  // work gloves, a headband, rolled trousers and sandals, a cargo hook at the belt.
  docker1: {
    race: 'canal', outfit: 'tunic', hem: 0.34, tunic: '#4f8a6a', tunicTrim: '#3a6a50', belt: '#3a2a20', pants: '#3a4a5a', shoes: '#2a3434',
    skin: '#b9875f', hair: '#2a1c14', eyes: '#2a2a22', cap: '#c8502a',
    legLen: 0.6, torsoLen: 0.78, neck: 0.05, headS: 1.35, shoulders: 1.15, legX: 0.12, armLen: 0.86, armSpread: 0.16,
    earBones: [0.158, 1.232, -0.02], height: 0.97, radius: 0.42,
  },
  docker2: {
    race: 'canal', outfit: 'tunic', hem: 0.5, tunic: '#e4d6b4', tunicTrim: '#8a5a3a', belt: '#5a3a1a', pants: '#3a6a8a', shoes: '#d1a27a',
    skin: '#d1a27a', hair: '#3a2416', eyes: '#2a2a1a', vest: '#8a5a3a', strawHat: '#d8c080', rope: '#c8b080',
    legLen: 0.6, torsoLen: 0.78, neck: 0.05, headS: 1.35, shoulders: 1.15, legX: 0.12, armLen: 0.86, armSpread: 0.16,
    earBones: [0.158, 1.232, -0.02], height: 0.93, radius: 0.42,
  },
  docker3: {
    race: 'canal', outfit: 'tunic', hem: 0.3, tunic: '#56687a', tunicTrim: '#3e4e5e', belt: '#3a2a1a', buckle: '#9a9aa0', pants: '#4a4038', shoes: '#6a4a2a',
    skin: '#a87a58', hair: '#c8c4b8', eyes: '#2a2018', tabard: '#7a4a2a', glove: '#5a4030', headband: '#e8e0c8',
    legLen: 0.6, torsoLen: 0.78, neck: 0.05, headS: 1.35, shoulders: 1.15, legX: 0.12, armLen: 0.86, armSpread: 0.16,
    earBones: [0.158, 1.232, -0.02], height: 1.0, radius: 0.42,
  },
  // ORDER-121 (the user, 5.12: "Ballastra only the peoples built for it, a diversity of at least 2-3"): Ballastra's two
  // more peoples, each one body in three cuts (tools/blender/ballastra_peoples.py), loaded on demand with the canal
  // dwellers. The arch dwellers (D4's option B; D9: "in the upper districts, a little taller and narrower"): the Arch
  // District's upper terrace, away from the water; tall and narrow, upright, a long neck, long limbs, a tall oval head with
  // small ears laid flat, a long straight nose, heavy-lidded calm eyes, a cool blue-grey or grey-lilac skin; long coats to
  // the shin from the central-network years, high collars, glazed buttons in the House of Balances' celadon and cobalt,
  // worn and mended. arch1: an older scholar, a slate tablet at the belt; arch2: a woman, a high collar and a ceramic
  // pendant; arch3: a younger one, the sleeves rolled, a satchel.
  arch1: {
    race: 'arch', outfit: 'tunic', hem: 0.2, tunic: '#4a5a6e', tunicTrim: '#2f3d52', belt: '#3a2e2a', pants: '#55505a', shoes: '#2a2422',
    skin: '#a8acc0', hair: '#bebcc8', eyes: '#3a4458', glaze: '#6fa89a', cobalt: '#2c4f8f', slate: '#4a5058',
    legLen: 1.06, torsoLen: 1.04, neck: 0.16, headS: 1.14, shoulders: 0.9, legX: 0.095, armLen: 1.1, armSpread: 0.1,
    height: 1.0, radius: 0.34,
  },
  arch2: {
    race: 'arch', outfit: 'tunic', hem: 0.18, tunic: '#5a4a68', tunicTrim: '#3a2e4a', belt: '#3a2a30', pants: '#524a5c', shoes: '#2a2228',
    skin: '#b4aac4', hair: '#2a2438', eyes: '#3a3450', glaze: '#7ab0a2', cobalt: '#2e528f',
    legLen: 1.06, torsoLen: 1.02, neck: 0.17, headS: 1.12, shoulders: 0.84, legX: 0.09, armLen: 1.08, armSpread: 0.1,
    height: 0.98, radius: 0.32,
  },
  arch3: {
    race: 'arch', outfit: 'tunic', hem: 0.24, tunic: '#3e6a6a', tunicTrim: '#2a4a4c', belt: '#4a3a2a', pants: '#5c5e66', shoes: '#3a2e26',
    skin: '#9eb0bc', hair: '#1e2a34', eyes: '#2e3e4a', glaze: '#6aa496', cobalt: '#2a4c88', satchel: '#7a5a3a',
    legLen: 1.08, torsoLen: 1.02, neck: 0.16, headS: 1.12, shoulders: 0.9, legX: 0.095, armLen: 1.1, armSpread: 0.1,
    height: 0.99, radius: 0.33,
  },
  // The reed people of the Water Gardens (ORDER-121): they tend the flooded terraces and the gauges. Light and wiry, a short
  // body on long thin legs with big flat splayed feet for wet ground (a wader's silhouette); a wide flat head, large round
  // eyes set high, a small mouth, no outer ears, a crest of soft frond plumes for hair; a green-olive skin speckled darker
  // on the crown and shoulders; woven-reed wraps and a short cape, a pole or a rake across the back, a seed pouch.
  // reed1: a gauge reader with a satchel of slates; reed2: a gardener with the rake; reed3: an elder, a longer cape, the
  // plumes gone pale.
  reed1: {
    race: 'reed', outfit: 'tunic', hem: 0.62, tunic: '#b8a46a', tunicTrim: '#8a7646', belt: '#6a5232', pants: '#7a8a4a', shoes: '#6a7a3a',
    skin: '#7f9a4e', speck: '#566e34', plume: '#c8a050', eyes: '#d8a030', cape: '#8a7a4a', satchel: '#6a4a2a', slate: '#4a5058',
    legLen: 0.98, torsoLen: 0.6, neck: 0.04, headS: 1.22, shoulders: 0.82, legX: 0.11, armLen: 0.92, armSpread: 0.12,
    height: 0.86, radius: 0.3,
  },
  reed2: {
    race: 'reed', outfit: 'tunic', hem: 0.6, tunic: '#a8a060', tunicTrim: '#7a7240', belt: '#5a4a2a', pants: '#6a7a40', shoes: '#5a6a34',
    skin: '#8a9e52', speck: '#5e7238', plume: '#d2783a', eyes: '#e0b030', cape: '#7a8a4a', pouch: '#7a5a3a', rake: '#8a6a40',
    legLen: 1.0, torsoLen: 0.6, neck: 0.04, headS: 1.22, shoulders: 0.84, legX: 0.115, armLen: 0.94, armSpread: 0.12,
    height: 0.88, radius: 0.3,
  },
  reed3: {
    race: 'reed', outfit: 'tunic', hem: 0.58, tunic: '#9a9070', tunicTrim: '#6e6648', belt: '#5a4a32', pants: '#6a6e4a', shoes: '#5a5e3a',
    skin: '#7a8e56', speck: '#56663c', plume: '#e4e0cc', eyes: '#c8a040', cape: '#6a6a4e', pouch: '#6a4a2a', staff: '#7a6040',
    legLen: 0.95, torsoLen: 0.6, neck: 0.04, headS: 1.2, shoulders: 0.8, legX: 0.11, armLen: 0.92, armSpread: 0.12, stoop: 0.06,
    height: 0.84, radius: 0.3,
  },
};
// A Twinsun trader at the harbour (W-1): the Desert Island trader's existing body as it is (a visitor reads by its own
// silhouette, D4); the same look, so the same skeleton the model was built on
LOOKS.blTrader = { ...LOOKS.desertTrader, poly: 'desertTrader' };

LOOKS.twinsenSculpt = { ...LOOKS.twinsen, poly: null };

// ------------------------------------------------------------------ CHARS-175: the character pass (the user's picks, 28.11)
// (P175, P176, P177, P183; keep P174 and P184; docs/lba-maturity/CHARS-175.md, the before/after sheet captures/chars-175/).
// Applied to LOOKS here, once, at load: every row the user approved, and Arthur's option C. The models in assets/poly/ are built
// on these looks (tools/dump-skeletons.mjs, then tools/blender/cast_poly.py under tools/blender/nobpy), so a rebuild keeps them.
// The guards and Baldino follow in height only (their scale; the same models). Twinsen, Zoé, the Spheros, the Mosquibees, the
// Sups and Vesk are not changed; the looks as they were are in git (before this commit) and in the doc.
const r3 = (x) => Math.round(x * 1000) / 1000;
const Q175_MEN = ['gilbert', 'worker', 'worker_b', 'archivist', 'archivist_b', 'farmerA', 'farmerA_b', 'lharMan', 'lharMan_b', 'dallan'];
const Q175_WOMEN = ['councilB', 'lharWoman', 'kira', 'lharWoman_b', 'tarra', 'nell'];
const B175 = ['mira', 'pippa', 'odile', 'farmerB', 'farmerB_b', 'weaver', 'ilka', 'lharElder', 'bersimon', 'magus', 'hesk'];
const G175 = ['doran', 'bram', 'hesk_g', 'yorna', 'councilC', 'farmerC', 'farmerC_b', 'desertTrader'];
const F175 = { nara: '#f28a3c', nara_c: '#f28a3c', nara_b: '#e8843a', oku: '#d97c38', oku_b: '#d97c38', xil: '#f4964a', keeper: '#f0903e', keeper_b: '#f0903e', clerk: '#ee9446', clerk_b: '#ee9446', councilChair: '#f2883a' };
const W175 = { zmole1: 1.06, zmole1_b: 1.06, zmole2: 0.9, zmole2_b: 0.9 };
const HOOD175 = '#1e1a24';
const C175_ROWS = {
  // 1 + 3: adult Quetches nearer Twinsen's and Zoé's build: a head 30 % bigger, fuller body and limbs, broader shoulders,
  // a sturdier neck; the women 0.95, the men 1.0 of the shared skeleton (children, Arthur, Vesk and the guards unchanged)
  quetch: () => Object.fromEntries([...Q175_MEN, ...Q175_WOMEN].map((n) => {
    const L = LOOKS[n], woman = Q175_WOMEN.includes(n);
    return [n, { headS: r3((L.headS || 1) * 1.3), bulk: L.slim ? 1.24 : 1.16, limbS: 1.25, neckS: 1.22, shoulders: r3((L.shoulders || 1) * 1.08), height: Math.max(L.height || 1, n === 'gilbert' ? 0.97 : woman ? 0.95 : 1.0) }];
  })),
  // 2 + 3: Rabbibunnies with LBA2's big round heads (×1.7, the ears kept near their length) and full bodies on shorter legs; the wizards
  // stay taller than Twinsen (their scale trimmed as the bigger head lifts them)
  bunny: () => Object.fromEntries(B175.map((n) => {
    const L = LOOKS[n], wiz = n === 'bersimon' || n === 'magus';
    return [n, { headS: r3((L.headS || 1) * 1.7), headN: [14, 10], eyeScale: r3((L.eyeScale || 1) * 0.75), ...(n === 'pippa' ? { cp: { cheekS: 1.1, mouthLift: 1.0, mouthW: 1.0 } } : {}), earK: 0.72, bulk: L.slim ? 1.5 : 1.42, limbS: 1.55, neckS: 1.6, shoulders: 1.2, legLen: 0.9, height: wiz ? 1.18 : n === 'lharElder' ? 0.9 : Math.max(L.height || 1, 0.96) }];
  })),
  // 4: Grobos taller on longer legs (the body no longer sits on the ground), bigger, friendlier eyes, the mouth wider each
  // side of the trunk (read under it from the front)
  grobo: () => Object.fromEntries(G175.map((n) => [n, { legLen: 1.0, height: r3((LOOKS[n].height || 1) * 1.07), eyeS: 1.5, browK: 0.75, cp: { mouthH: 1.25 } }])),
  // 5: Joe the Elf a little smaller (his height only: the same model)
  joe: () => ({ joe: { height: 0.66 } }),
  // 7: Wannies taller, orange-brown fur; the hooded ones (below: *_h) for Zeelich's sunny surface
  wannie: () => Object.fromEntries(Object.entries(W175).map(([n, h]) => [n, { height: h, skin: '#c4763c', lip: '#f2c46a' }])),
  // 8: Francos (our `esmer`) more orange, with big long eyes and a bigger mouth, the face rigid on the head (no sinking)
  franco: () => Object.fromEntries(Object.entries(F175).map(([n, c]) => [n, { skin: c, face175: true, neckAt: [1.36, 1.42] }])),
  // 9: Citadel's Rabbibunnies in LBA's everyday clothes: shirts and jackets to the hips over trousers, a knee dress, aprons,
  // bright colours (Ilka, the desert's scientist the tester loved, keeps hers)
  citadel: () => ({
    mira: { hem: 0.8, tunic: '#2f8ad8', tunicTrim: '#1f5aa0', belt: '#1f2a40', buckle: '#f4f2ea', pants: '#2a3350', collar: true, collarColor: '#f4f2ea', buttons: true, cp: { pockets: true, pocketY: 0.06 } },
    pippa: { hem: 0.8, tunic: '#e8483a', tunicTrim: '#a82a20', pants: '#3a5aa8', cp: { rolled: true } },
    odile: { hem: 0.8, pants: '#2a3a6a' },
    farmerB: { hem: 0.8, tunic: '#f2c230', tunicTrim: '#b88a10', pants: '#3a8a4a', cp: { rolled: true } },
    farmerB_b: { hem: 0.8, tunic: '#d8503a', tunicTrim: '#8a2a1a', pants: '#3a5a9a', cp: { pockets: true, pocketY: 0.06, earBend: [1.1, 0.95], earLen: 0.92, earInCol: '#e8a8a0' } },
    weaver: { outfit: 'dress', hem: 0.42, tunic: '#e04a8a', tunicTrim: '#f2d8a0', pants: '#f2e2cc' },
  }),
  // 10: Ker'aooc the healing wizard a Sphero (the user 28.11): his blue robe, his tall blue hat with the white pompom, a long
  // white beard; a light brown face, pale blue-grey eyes and white brows (dark eyes read as dark glasses on a Sphero's)
  keraooc: () => ({ keraooc: { race: 'sphero', kid: false, outfit: undefined, stout: undefined, noEars: undefined, beardLong: undefined, pads: undefined, bells: undefined, hatStraight: undefined,
    tunic: '#236787', tunicTrim: '#1f5777', skin: '#cfa47e', eyes: '#6a9ab0', brows: '#ebdfd7', hair: '#236787', shoes: '#1f5777', hat: '#236787', pompom: '#f0eef8', beard: '#ebdfd7', robe175: true, armLen: 0.92, height: 1.0 } }),
};
// 6: Arthur, Twinsen's heir (the user's pick, option C of three on the sheet): his father's blue and orange belt, a little
// ponytail, a red scarf in his mother's colour, a satchel strap; his head a little bigger (0.92 → 1.04)
const ARTHUR175 = { hem: 0.5, tunic: '#2a86ad', tunicTrim: '#1d5e7a', belt: '#d36b4b', pants: '#f2ead6', shoes: '#d36b4b', hairStyle: 'tail', collar: true, collarColor: '#b32b27', pouch: undefined, cp: { strap: '#7a4a2a' } };
// the guards and Baldino: their height only, beside the taller townsfolk (Grobos ×1.18 as the civilians' height grew, the
// Quetch guard ×1.05 as the Quetch men's)
const HEIGHT175 = { guard: 1.24, vguardG: 1.23, baldino: 1.2, vguard: 1.07 };
for (const r of Object.values(C175_ROWS)) for (const [n, o] of Object.entries(r())) Object.assign(LOOKS[n], o, o.cp ? { cp: { ...(LOOKS[n].cp || {}), ...o.cp } } : {});
for (const [n, h] of Object.entries(HEIGHT175)) LOOKS[n].height = h;
// ONDINE-FACE (registry row 349; the owner on chapter 17's stall: "the girl's face is scary"): Principal Island's four in looks
// of their own (ORDER-119) wear their models in play (story/p68.js npcDefs waits for them: they had worn the sculpted
// stand-in). `?ondineface=old`: as before.
export const ONDINE349 = !(typeof location !== 'undefined' && /[?&]ondineface=old\b/.test(location.search));
// Their models, made after CHARS-175, had kept the old small Quetch head (0.77 of the adult Quetches' across, a 13.5 cm eye
// span against 17.5) on a long thin neck: Ondine, Brannoc and Edrin get the adult Quetches' head (×1.3) and a neck to carry
// it (×1.15; CHARS-175's ×1.22 with its fuller body); never a fuller body or limbs (no bulk, no limbS). Ondine, a grown woman
// and a mother, stands as tall as the other Quetch women (0.9 -> 0.95, CHARS-175's 0.95). The bones are the same (headS and
// neckS draw the head and neck; height is the rig's scale). Their models before: assets/poly/<name>_f0.json (loadPolys).
const P349 = { p68Hessa: { headS: 1.3, neckS: 1.15, height: 0.95 }, p68Brannoc: { headS: 1.3, neckS: 1.15 }, p68Edrin: { headS: 1.3, neckS: 1.15 } };
if (ONDINE349) for (const [n, o] of Object.entries(P349)) Object.assign(LOOKS[n], o);
// ISLAND-FACES (registry row 353; the owner after row 349: the same fix wherever else it applies; docs/world-polish/
// VISUAL-SPREAD.md, Principal Island's faces): the island's other three people of their own whose models predate CHARS-175's
// rows. Merrow (the Library's keeper) and Corvel (the ferry captain), Rabbibunnies, had the small head (1 against the adult
// Rabbibunnies' 1.7): they get CHARS-175's round head (×1.7, drawn rounder: headN), its eyes (×0.75, as the big head's)
// and ears (earK, their length kept), and a neck to carry it (1.45: CHARS-175's 1.6 goes with its fuller body, which they
// do not get: no bulk, limbS, shoulders, girth or shorter legs). Corvel stands as the adult Rabbibunnies do (0.92 -> 0.96:
// his head bone 1.59 m, theirs 1.59 m); Merrow, old and stooped, is left as tall as the old Lhar elder already (1.39 m
// against 1.41 m). Pember (the tavern keeper), a Grobo built after ORDER-120 (his eyes are already the calm ones), never had
// CHARS-175's Grobo row: its longer legs (0.8 -> 1: the body off the ground; the hips', knees' and trunk's bind places move,
// names and hierarchy unchanged), its bigger friendlier eyes (eyeS 1.5, browK 0.75) and wider mouth (mouthH 1.25), and he
// stood at 1.0 against 1.1-1.25 for the adult Grobos: 1.15 (no girth). Their models before: assets/poly/<name>_f0.json
// (loadPolys). `?islandfaces=old`: the looks and models as before. (Merrow's look stays as before under `?ondineface=old`,
// where he wears the sculpted stand-in drawn from it, so that switch still gives row 349's before.)
export const ISLAND353 = !(typeof location !== 'undefined' && /[?&]islandfaces=old\b/.test(location.search));
const BUNNY353 = { headS: 1.7, headN: [14, 10], eyeScale: 0.75, earK: 0.72, neckS: 1.45 };
const P353 = { p68Merrow: { ...BUNNY353 }, p68Corvel: { ...BUNNY353, height: 0.96 }, p68Pember: { legLen: 1.0, height: 1.15, eyeS: 1.5, browK: 0.75, cp: { mouthH: 1.25 } } };
const ON353 = new Set(ISLAND353 ? Object.keys(P353).filter((n) => n !== 'p68Merrow' || ONDINE349) : []);
for (const n of ON353) { const o = P353[n]; Object.assign(LOOKS[n], o, o.cp ? { cp: { ...(LOOKS[n].cp || {}), ...o.cp } } : {}); }
// ORDER-103 (P175, P183: "Quetches and Rabbibunnies read too small, thin and narrow next to Twinsen and Zoé; Grobos could be
// definitely taller"): on top of CHARS-175's rows (the adult Quetches already have Twinsen's build and are left as they are),
// a gentle step by scale on the same models, rigs and animations: the Rabbibunnies 6 % taller and 10 % fuller across (the
// wizards, already taller, only 5 % fuller; the old Lhar elder, stooped, fuller only), the Grobos 10 % taller and 4 % fuller
// across, the guards and Baldino with them. `girth` scales the model across (x, z) on top of its height (finishRig).
// `?species103=old`: as before.
const S103 = !(typeof location !== 'undefined' && /[?&]species103=old\b/.test(location.search));
if (S103) {
  for (const n of B175) { const wiz = n === 'bersimon' || n === 'magus', elder = n === 'lharElder'; LOOKS[n].height = r3(LOOKS[n].height * (wiz || elder ? 1 : 1.06)); LOOKS[n].girth = wiz ? 1.05 : 1.1; }
  for (const n of [...G175, 'guard', 'vguardG', 'baldino']) { LOOKS[n].height = r3(LOOKS[n].height * 1.1); LOOKS[n].girth = 1.04; }
}
for (const n of ['zmole1', 'zmole2']) LOOKS[n + '_h'] = { ...LOOKS[n], hood: HOOD175 };
// ORDER-124 (the user, 6.12: "first we make sure the first 16 chapters are perfect"; the cloud's census of chapters 2, 5, 8, 9,
// 11 and 14): where two or three people of one place wore the same body in other colours only, a SHAPE variant of that body:
// the same people and rig, another silhouette (build or height, headwear, the cut of the clothes), so two of them side by
// side read as two people even in one colour. Each is its base look as the game builds it (after CHARS-175 and ORDER-103
// above) with its own changes; its own cast_poly.py / ballastra_poly.py settings (CAST, PEOPLE: `cp` cleared so they apply).
// Not given to anyone here: the cloud assigns them (behind a switch) once the user approves the pictures (SHAPES-124.md).
const V124 = {
  // the crew: tall and lean, a knit cap over short hair, a leather tool apron instead of the hi-vis vest, sleeves rolled
  worker_c: ['worker', { vest: undefined, vestBand: undefined, hardhat: undefined, hairStyle: 'cap', cap: '#b8442a', apron: '#7a4a2a', slim: true, belly: 0, height: 1.04 }],
  // a slim farmhand: a flat cap, a brown waistcoat over a shorter smock, sleeves rolled
  farmerA_c: ['farmerA', { hat: undefined, hairStyle: 'cap', cap: '#7a6a52', vest: '#6a4a2a', slim: true, belly: 0, hem: 0.66, height: 0.97 }],
  // a taller, leaner Rabbibunny: a long smock coat to the knee, a soft peaked cap the ears come through, a neckerchief, no apron
  farmerB_c: ['farmerB', { apron: undefined, hat: '#8a6a4a', hem: 0.42, slim: true, height: r3(LOOKS.farmerB.height * 1.05) }],
  // a rounder child: a white headcloth knotted behind, a satchel strap
  desertkid_c: ['desertkid', { hairStyle: 'cap', cap: '#ece4d0', bulk: 1.12, belly: 0.03, height: 0.6 }],
  // in Lulu's body (Lulu herself stays one of a kind): a taller girl in a tunic and trousers, her hair in a bun, no bow
  lulu_b: ['lulu', { outfit: 'tunic', hem: 0.55, hairStyle: 'bun', height: 0.64 }],
  // a smaller, rounder girl: short hair under a cloth band, a pinafore over the dress, no bow
  lulu_c: ['lulu', { hairStyle: 'cap', cap: '#f2c040', apron: '#f4ecd8', slim: undefined, bulk: 1.08, height: 0.57 }],
  // a Franco: broader, the long robe to the boots, a cloth wrapped round the head, gloves
  keeper_c: ['keeper', { slim: undefined, hat: '#e8e0b0', gloves: '#3a3050', height: 1.05 }],
  // the courier: broader, shorter, a headcloth, gloves, a belt and a satchel across the robe
  xil_b: ['xil', { slim: undefined, gloves: '#5a4a3a', height: 1.03 }],
  // the sweeper: bare-headed (the ridge shows), upright, rounder, gloves, a belt and a work apron
  oku_c: ['oku', { hat: undefined, stoop: 0, belly: 0.1, gloves: '#7a6a4a', height: 0.91 }],
  // a Mosquibee flier: slimmer and taller, a scarf wound round the neck over the ruff, its ends behind
  zbee1_c: ['zbee1', { belly: -0.08, height: 1.06 }],
  // a Wannie: slimmer and taller, a stole down the robe's front, a round cap on the crown, no tufts
  zmole1_c: ['zmole1', { height: (LOOKS.zmole1.height || 1) * 1.04 }],
  // the dockers (ballastra_poly.py PEOPLE): _b heavier in the vest and shorts with a flat cap; _c slimmer in a long smock, a sou'wester
  docker1_b: ['docker1', { cap: '#5a5a62', vest: '#7a5030', pants: '#4a5a6a', hem: 0.5, height: 0.95 }],
  docker1_c: ['docker1', { cap: undefined, sou: '#d8b030', hem: 0.2, height: 1.0 }],
};
for (const [n, [base, o]] of Object.entries(V124)) LOOKS[n] = { ...LOOKS[base], cp: undefined, castAs: undefined, ...o };
// ORDER-144 (the user, 6.12: "more kinds of people, women and children too, throughout the game"; docs/lba-maturity/
// PEOPLES-144.md): for every people with fewer than three women and two children in LOOKS, the missing ones, each its own
// person in its people's look, on V124's pattern (a base look as the game builds it, with its own changes; its own
// cast_poly.py settings). The children of the Grobos and Francos are `kid` (a child's skeleton); a Rabbibunny's (its
// big head already a child's look; on a child's skeleton the mouth stood off the face), a Wannie's, a Mosquibee's and a Sphero's children are their people's body smaller (their wings and star are built to the adult's).
// Not given to anyone here: the cloud places them; they load on demand (ONDEMAND_POLYS).
const V144 = {
  // Rabbibunnies: a boy in a blue shirt and red trousers, the sleeves rolled; a girl in a marigold dress with a white trim
  bunnyKid1: ['farmerB', { apron: undefined, hem: 0.72, tunic: '#3a8ad8', tunicTrim: '#1f5aa0', pants: '#c8503a', girth: 1.0, height: 0.64 }],
  bunnyKid2: ['weaver', { outfit: 'dress', hem: 0.45, tunic: '#f2a030', tunicTrim: '#ffffff', pants: '#f2e2cc', apron: undefined, lashes: true, girth: 1.0, height: 0.62 }],
  // Grobos (the skirts: cast_poly.py coatLong; the apron: apronG): a farmer's wife in a long skirt and an apron; an official
  // in a long coat and spectacles; a market woman in a long skirt and a headscarf; a girl in a pink dress
  groboW1: ['farmerC', { tunic: '#d8603a', tunicTrim: '#f2d8a0', belt: '#8a4a2a', hat: undefined, lashes: true, belly: 0.1, height: r3(LOOKS.farmerC.height * 0.96) }],
  groboW2: ['councilC', { tunic: '#3a7a6a', tunicTrim: '#e8c060', belt: '#e8c060', hat: undefined, glasses: true, lashes: true, height: r3(LOOKS.councilC.height * 0.95) }],
  groboW3: ['bram', { tunic: '#7a4a8a', tunicTrim: '#f0c060', belt: '#f0c060', hat: '#e8d8b0', lashes: true, height: r3(LOOKS.bram.height * 0.95) }],
  groboKid2: ['pim', { tunic: '#e8508a', tunicTrim: '#ffffff', belt: '#ffffff', hat: undefined, lashes: true, height: 0.58 }],
  // Francos (esmer): a stall-keeper in a sea-green robe and a headcloth; a scholar in a wine robe, spectacles and a satchel;
  // a boy and a girl (neckAt: the face's pivots on a child's skeleton, set from its own neck)
  esmerW1: ['nara', { tunic: '#3aa88a', tunicTrim: '#f2e2a0', belt: '#f2e2a0', hat: '#f2e2a0', lashes: true, height: r3((LOOKS.nara.height || 1) * 0.97) }],
  esmerW2: ['keeper', { tunic: '#a83a5a', tunicTrim: '#f0c060', belt: '#f0c060', glasses: true, satchel: '#6a4a2a', lashes: true, height: 1.04 }],
  esmerKid1: ['xil', { kid: true, tunic: '#e8a030', tunicTrim: '#ffffff', belt: '#ffffff', neckAt: undefined, height: 0.62 }],
  esmerKid2: ['nara', { kid: true, tunic: '#5a8ae0', tunicTrim: '#ffffff', belt: '#ffffff', lashes: true, neckAt: undefined, height: 0.6 }],
  // Mosquibees: a worker in amber with a white scarf; two young ones, smaller
  zbeeW1: ['zbee2', { crown: undefined, tunic: '#e0a030', tunicTrim: '#e0a030', scarf: '#f4f0e8', lashes: true, height: 0.98 }],
  zbeeKid1: ['zbee1', { belly: -0.06, height: 0.6 }],
  zbeeKid2: ['zbee2', { crown: undefined, tunic: '#e85a8a', tunicTrim: '#e85a8a', lashes: true, height: 0.58 }],
  // Wannies: a woman in a blue smock and a cream apron; a boy in an ochre robe and a girl in a rose smock, small
  zmoleW1: ['zmole2', { tunic: '#5a8ac8', apron: '#f2e2a0', height: 0.88 }],
  zmoleKid1: ['zmole1', { tunic: '#c8a040', hat: undefined, height: 0.6 }],
  zmoleKid2: ['zmole2', { tunic: '#e86a8a', apron: '#ffffff', height: 0.58 }],
  // Spheros: three women (a skirt to the knee, a bow at the crest, lashes, finer arched brows: cast_poly.py build_sphero),
  // a boy and a girl
  spheroW1: ['sphero1', { tunic: '#d86a9a', tunicTrim: '#b84a7a', skirt: '#8a3a6a', bow: '#f2e040', lashes: true, browSoft: true }],
  spheroW2: ['sphero1', { tunic: '#4a9ad8', tunicTrim: '#2a7ab8', skirt: '#2a4a8a', bow: '#ffffff', hair: '#f2c040', lashes: true, browSoft: true }],
  spheroW3: ['sphero2', { tunic: '#e8a030', tunicTrim: '#c88010', skirt: '#7a4a2a', bow: '#3a8a4a', hair: '#d8d0c8', brows: '#c8c0b8', lashes: true, height: 0.97, browSoft: true }],
  spheroKid1: ['sphero1', { tunic: '#5ab4e0', tunicTrim: '#3a94c0', height: 0.62, browSoft: true }],
  spheroKid2: ['sphero2', { tunic: '#f2a0c0', tunicTrim: '#d280a0', bow: '#ffffff', lashes: true, height: 0.6, browSoft: true }],
  // Ballastra (ORDER-121's peoples; tools/blender/ballastra_poly.py and ballastra_peoples.py, PEOPLE): the canal dwellers'
  // two women and two children, the arch dwellers' two women and two children, the reed people's three women and two
  // children. The children: their people's skeleton shorter in the legs and body, the head kept, drawn smaller (height)
  canalW1: ['docker2', { tunic: '#ecd8aa', tunicTrim: '#9a6a3a', vest: '#6a3a5a', pants: '#4a5a7a', shoes: '#5a3a24', skin: '#c89a70', hair: '#3a2014', headband: '#2f6a8a', rope: undefined, strawHat: undefined, height: 0.92 }],
  canalW2: ['docker1', { tunic: '#7a5a8a', tunicTrim: '#5a3e6a', pants: '#4a4038', skin: '#b58a64', hair: '#8a8480', headband: '#e8c040', cap: undefined, height: 0.9 }],
  canalKid1: ['docker1', { tunic: '#3a7ac8', tunicTrim: '#2a5a98', pants: '#5a4a3a', cap: '#e8b030', skin: '#c49470', earBones: [0.158, 1.017, -0.02], legLen: 0.48, torsoLen: 0.6, shoulders: 0.95, armLen: 0.8, height: 0.68 }],
  canalKid2: ['docker2', { tunic: '#f0e0b0', tunicTrim: '#c8503a', vest: '#c8503a', pants: '#3a6a8a', shoes: '#6a4a2a', skin: '#d0a07a', hair: '#4a2a18', headband: '#e85a6a', rope: undefined, strawHat: undefined,
    earBones: [0.158, 1.017, -0.02], legLen: 0.48, torsoLen: 0.6, shoulders: 0.92, armLen: 0.8, height: 0.66 }],
  archW1: ['arch2', { tunic: '#3a5a7a', tunicTrim: '#26405a', skin: '#b0b4c8', hair: '#8a4a2a', height: 0.97 }],
  archW2: ['arch3', { tunic: '#6a4a4a', tunicTrim: '#4a3232', skin: '#aab4c4', hair: '#1a1a26', satchel: '#5a6a3a', height: 0.96 }],
  archKid1: ['arch3', { tunic: '#4a7a5a', tunicTrim: '#2e5a40', legLen: 0.8, torsoLen: 0.78, neck: 0.12, shoulders: 0.85, armLen: 0.9, height: 0.7 }],
  archKid2: ['arch2', { tunic: '#7a5a8a', tunicTrim: '#5a3e6a', hair: '#3a2a22', legLen: 0.8, torsoLen: 0.78, neck: 0.12, shoulders: 0.82, armLen: 0.9, height: 0.68 }],
  reedW1: ['reed1', { tunic: '#c8b880', tunicTrim: '#9a8a58', skin: '#88a456', plume: '#e87aa0', height: 0.84 }],
  reedW2: ['reed2', { tunic: '#9ab070', tunicTrim: '#6a8048', skin: '#8ea452', plume: '#f0d040', height: 0.85 }],
  reedW3: ['reed3', { tunic: '#a89888', tunicTrim: '#7a6a5a', skin: '#82905e', plume: '#d8d8f0', height: 0.82 }],
  reedKid1: ['reed1', { tunic: '#d0b870', tunicTrim: '#a08a48', plume: '#f0a040', legLen: 0.78, torsoLen: 0.5, armLen: 0.85, height: 0.66 }],
  reedKid2: ['reed2', { tunic: '#b0c070', tunicTrim: '#80904a', plume: '#e870a0', legLen: 0.78, torsoLen: 0.5, armLen: 0.85, height: 0.64 }],
};
for (const [n, [base, o]] of Object.entries(V144)) LOOKS[n] = { ...LOOKS[base], cp: undefined, castAs: undefined, ...o };
// ORDER-137 (the cloud's table, chapters 1, 3, 4, 6, 7, 10, 12, 13, 15, 16): a new shape for each resident who wore the same
// body as another in the same place (V124's pattern; their faces: cast_poly.py V137, ballastra_peoples.py PEOPLE). Where a
// V144 woman or child fits a row, it serves (docs/lba-maturity/SHAPES-137.md has the table). Loaded on demand.
const V137 = {
  // Citadel: bu_odo, a short broad farmer, his hair in a short tail, a cream apron over a brown smock, no hat
  farmerA_d: ['farmerA', { hat: '#e8d090', hairStyle: 'tail', hair: '#5a3a1c', belt: '#5a3a18', tunic: '#8a5a3a', tunicTrim: '#5a3a1a', pants: '#5a6a7a', apron: '#e8dcc0', bulk: 1.3, belly: 0.14, hem: 0.66, height: 0.93 }],
  // gurt: a shorter, heavier Grobo than Hesk's body, bare-headed, no goggles, a long blue coat
  hesk_g_c: ['hesk_g', { goggles: undefined, tunic: '#3a5a7a', tunicTrim: '#1e3a52', belt: '#2a2a2a', buckle: '#b8b8b0', pants: '#4a4a52', girth: 1.12, height: r3(LOOKS.hesk_g.height * 0.9) }],
  // tilde: a rounder Rabbibunny woman in a long green dress, no spectacles, no collar
  ilka_c: ['ilka', { outfit: 'dress', hem: 0.38, slim: undefined, glasses: undefined, collar: undefined, tunic: '#4a8a6a', tunicTrim: '#2a5a42', belt: '#2a5a42', lashes: true, height: 0.9 }],
  // the wise man: a long pale robe to the boots, a blue sash, bent further, no spectacles, the ears up
  lharElder_c: ['lharElder', { hem: 0.16, tunic: '#e8e2d0', tunicTrim: '#3a6a9a', belt: '#3a6a9a', pants: '#8a8478', shoes: '#6a5a4a', glasses: undefined, stoop: 0.22, height: r3(LOOKS.lharElder.height * 1.04) }],
  // carlo: tall and lean, no moustache, his hair in a short tail, a dark green waistcoat over a cream shirt
  lharMan_c: ['lharMan', { moustache: undefined, hairStyle: 'tail', hair: '#4a2a1a', tunic: '#e0d2a8', tunicTrim: '#8a7a4a', vest: '#2a4a3a', pants: '#5a4a3a', slim: true, belly: 0, hem: 0.68, height: 1.06 }],
  // kesa: shorter and rounder, a red headscarf, a long violet dress and an apron
  lharWoman_c: ['lharWoman', { hairStyle: 'cap', cap: '#c84a3a', tunic: '#7a5a8a', tunicTrim: '#f2d8a0', belt: '#5a3a5a', apron: '#ece4d0', slim: undefined, bulk: 1.34, belly: 0.06, hem: 0.36, height: 0.9 }],
  // bu_dunya: tall, a blue knit cap, an ochre tunic over trousers
  lharWoman_d: ['lharWoman', { outfit: 'tunic', hem: 0.55, hemW: undefined, hairStyle: 'cap', cap: '#3a6a8a', hair: '#6a4a2a', tunic: '#d8a040', tunicTrim: '#8a5a20', belt: '#5a3a1a', pants: '#4a4a5a', height: 1.01 }],
  // Spheros: anatole, a long brown coat to the ankles, the crest grey; the colonel (kroptman), taller, a peaked cap, a dark
  // green coat with a gold trim, tall black boots (in place of the knee balls); gleb, shorter, a flat cap, a blue jacket, brown boots
  sphero1_c: ['sphero1', { robe175: true, tunic: '#7a4a2a', tunicTrim: '#5a321a', hair: '#c8c0b8', brows: '#8a8480', shoes: '#3a2a1a', height: 1.04 }],
  sphero1_d: ['sphero1', { kepi: 'peaked', capCol: '#2a3a24', tunic: '#3a4a2a', tunicTrim: '#d8b040', shoes: '#1a1a1a', boots: '#1a1a1a', height: 1.1 }],
  sphero2_c: ['sphero2', { kepi: 'flat', capCol: '#5a4a3a', tunic: '#3a6a9a', tunicTrim: '#2a4a72', shoes: '#4a2a1a', boots: '#6a3a1a', height: 0.9 }],
  // zp_tosk: the Spaceport's ground crew, broader, an orange short robe, gloves, a satchel
  xil_c: ['xil', { slim: undefined, hem: 0.42, belly: 0.06, tunic: '#d0702a', tunicTrim: '#2a2a2a', belt: '#2a2a2a', gloves: '#3a3a3a', height: 1.02 }],
  // dg_clerk: a bald, round desert clerk, spectacles, a cream shirt and a waistcoat, no hat
  archivist_c: ['archivist_b', { hat: '#d8c490', hairStyle: 'bald', glasses: true, tunic: '#e8dcc0', tunicTrim: '#8a7a5a', vest: '#6a5a3a', belly: 0.12, hem: 0.5, height: 0.93 }],
  // sc_pupb: a rounder, shorter pupil, a school cap, a white shirt, dark trousers
  tim_c: ['tim', { hairStyle: 'cap', cap: '#3a5a9a', tunic: '#eae6dc', tunicTrim: '#3a5a9a', belt: '#3a3a4a', pants: '#3a3a4a', bulk: 1.1, height: 0.58 }],
  // ow_tali: a taller girl, two plaits, a green dress, no bow
  lulu_d: ['lulu', { tunic: '#4a9a6a', tunicTrim: '#2a6a4a', pants: '#4a9a6a', hair: '#6a3a1a', hem: 0.42, height: 0.67 }],
  // Zeelich street: zr_yarra, an older Franco woman, broader and bent, the long robe in plum, gloves; zr_brask, tall and
  // lean, bare-headed (the ridge shows), a short belted robe, gloves, a satchel
  nara_d: ['nara_b', { slim: undefined, stoop: 0.14, tunic: '#8a4a7a', tunicTrim: '#e8d8a8', gloves: '#5a3a4a', height: 0.98 }],
  oku_d: ['oku_b', { slim: true, belly: 0, hem: 0.3, hat: undefined, tunic: '#4a4a5a', tunicTrim: '#c8b080', belt: '#c8b080', gloves: '#6a5a4a', height: 1.06 }],
  // zr_tuppa: a Wannie in the open (the dark hood), taller and slimmer, a blue belted robe, no apron
  zmole2_c: ['zmole2_h', { tunic: '#4a6a9a', apron: undefined, height: 0.97 }],
  // mb_astrid: a rounder Mosquibee, no crown, striped, a violet robe
  zbee2_c: ['zbee2', { crown: undefined, stripes: true, tunic: '#5a3a8a', tunicTrim: '#5a3a8a', belly: 0.12, height: 0.94 }],
  // pf_miner2: a broader miner, bare-headed but for a brass skullcap, a leather apron
  zmole1_d: ['zmole1_b', { hat: undefined, apron: '#4a3a2a', tunic: '#6a6a5a', height: 1.0 }],
  // pf_vill2 (and ug_gauge on the Undergas isle): a stouter, shorter Wannie woman, a green belted robe, no apron
  zmole2_d: ['zmole2', { apron: undefined, tunic: '#5a8a5a', height: 0.86 }],
  // Ballastra: bl_dunn, the scholar's long coat on a younger, shorter, broader man; bl_jory, a stockier reed man, blue plumes
  arch1_c: ['arch1', { tunic: '#6a5a3a', tunicTrim: '#4a3e28', hair: '#2a2a30', skin: '#a4b0bc', shoulders: 1.06, torsoLen: 1.08, height: 0.92 }],
  reed1_c: ['reed1', { tunic: '#8aa070', tunicTrim: '#5a7048', plume: '#5a8ac8', skin: '#7a9450', shoulders: 0.96, height: 0.88 }],
};
for (const [n, [base, o]] of Object.entries(V137)) LOOKS[n] = { ...LOOKS[base], cp: undefined, castAs: undefined, ...o };
LOOKS.arthur = { ...LOOKS.arthur, headS: 1.04, ...ARTHUR175, castAs: 'arthur' };
// ORDER-104 (P176, the pilot tester: "Arthur could have a more interesting design, the hero's son"): his own things, read
// from the play camera: a sailor's knotted neckerchief in place of the collar (the boat-builder's boy), and a brass
// spyglass in a loop at his left hip (cast_poly.py `neckerchief`, `spyglass`). `?arthur104=old`: as before
// (assets/poly/arthur_a175.json).
export const A104_OLD = typeof location !== 'undefined' && /[?&]arthur104=old\b/.test(location.search);
// ORDER-120 (testers 5.12): six CHARS-175 Grobos rebuilt on the game's skeleton (their hands came out 19 cm under the cuff) with a
// bigger hand, and every speaking Grobo with calmer eyes (a larger iris and pupil, the lid lower, the brows relaxed: cast_poly.py
// G120). `?grobo120=old`: the models before (assets/poly/<name>_o120.json)
export const G120_OLD = typeof location !== 'undefined' && /[?&]grobo120=old\b/.test(location.search);
// FACE-ACT (the user's facial-acting brief, 5.12): Twinsen's and Zoé's faces fixed where they failed to read (tools/blender/
// face_act1.py: Zoé's brows wider and darker, her talking mouth opening further; the inside of both mouths shaded). With
// `?acting=old` the models before (assets/poly/<name>_act0.json), and the acting's runtime parts as they were (rig.js ACT)
// EYES-BONE (the local agent's ORDER-136 follow-up): an eye group sits on its own bone's place, as the mouth does (a Sphero's
// face is on its torso; Gleb's eyes sat 0.66 m low). Models whose eyes are on the head bone are unchanged. `?eyesbone=old`: as before.
// EYE-NRM (the local agent's ORDER-145): an eye part that carries the model's own normals (`nrm`, Gleb's) is lit with them,
// smooth as the body drew it, not faceted per triangle. Parts without `nrm` as before. `?eyenrm=old`: per-triangle as before.
export const EYENRM_OLD = typeof location !== 'undefined' && /[?&]eyenrm=old\b/.test(location.search);
export const EYESBONE_OLD = typeof location !== 'undefined' && /[?&]eyesbone=old\b/.test(location.search);
export const ACT_OLD = typeof location !== 'undefined' && /[?&]acting=old\b/.test(location.search);
const ACT_SET = new Set(['zoe', 'twinsen', 'vesk']);   // (vesk: FACE-ACT-2's one-piece head, tools/blender/vesk_head_act2.py)
const G120_SET = new Set(['bram', 'desertTrader', 'doran', 'farmerC', 'farmerC_b', 'hesk_g', 'councilC', 'yorna', 'pim']);
if (!A104_OLD) LOOKS.arthur = { ...LOOKS.arthur, collar: false, cp: { ...(LOOKS.arthur.cp || {}), neckerchief: '#b32b27', spyglass: true } };
LOOKS.blTrader = { ...LOOKS.desertTrader, poly: 'desertTrader' };
// P177: a Wannie in the open on Zeelich's surface wears the dark hood: the placements ask for it by this (story/chapter2.js)
export const outdoorWannie = (look) => (look === 'zmole1' || look === 'zmole2' ? look + '_h' : look);

// ------------------------------------------------------------------ CLOTHES-177: the townspeople's everyday colours (P177, 30.11)
// (docs/lba-maturity/CLOTHES-177.md; behind `?clothes177=1` until the user approves; `?clothes177=old` or no switch: as today)
// The models' colours are baked per vertex (cast_poly.py), so these reach the screen only through DRESS-1's recolour (dressMap:
// every baked shade of a clothing role mapped to the role's new colour): colours only, no shape, no model rebuilt (a rebuild
// without Blender would lose CHARS-SOFT's normals and AO). Keys are DRESS_ROLES only. A look's own wearer (dress 0) takes these;
// DRESS-1's other dresses of the look are turned from them (dressVariant); a person with colours of their own keeps those.
// Brighter, plainer everyday cloth (no gold regalia, fewer muddy browns); hair, skin, fur and the shapes as they are.
// To make it the default: `on: !/[?&]clothes177=old\b/.test(Q177)`.
const Q177 = typeof location !== 'undefined' ? location.search : '';
export const CLOTHES177 = { on: !/[?&]clothes177=old\b/.test(Q177) };   // (the user approved 30.11: the default)
if (typeof window !== 'undefined') window.__clothes177 = CLOTHES177;
export const C177 = {
  // Citadel: Gilbert at the well keeps his red, a clearer one, cream piping for the maroon, navy trousers
  gilbert: { tunic: '#c8503a', tunicTrim: '#f0dcb0', pants: '#34507a' },
  // Bram, the lane's pump keeper: his moss-green cardigan a fresher green, grey-blue trousers
  // (his cap, belt and shoes are shades of the old trousers' brown: each given its own colour, one step off, so the trousers'
  //  change does not take them along: tools/clothes177-check.mjs)
  bram: { tunic: '#5f904a', tunicTrim: '#3a6a2a', pants: '#4a5068', hat: '#6b5b4b', belt: '#4b3b2b', shoes: '#3b2b1b' },
  // the hill farmers (Citadel's lanes and farms): a green work shirt over denim; the heavier hand a mustard one
  farmerA: { tunic: '#58a040', tunicTrim: '#2f6a22', pants: '#3f5a85' },
  farmerA_b: { tunic: '#e0aa30', tunicTrim: '#a8761a', pants: '#34507a' },
  // the Lhar men (the Hamalayi): a red mountain jacket, a spruce-green one, cream piping, grey trousers
  lharMan: { tunic: '#c0402e', tunicTrim: '#f0e0b8', pants: '#4a5670' },
  lharMan_b: { tunic: '#3f7f4a', tunicTrim: '#f0e0b8', pants: '#4a4a58' },
  // the Lhar women: a jade dress, a lilac one (the shape is ORDER-96's); Kira the gardener a fresher leaf green
  lharWoman: { tunic: '#2f9a82', pants: '#3e3438' },   // (ORDER-96: dark tights under the knee-length dress)
  lharWoman_b: { tunic: '#8a6ab8', pants: '#3a3236' },   // (ORDER-96: dark tights under the shorter dress)
  kira: { tunic: '#4a9a58', pants: '#4a3a2e', apron: '#efe4c4' },   // (ORDER-96: work tights under the knee-length dress)
  // Mother Tarra (Kesh): her plum a brighter berry, cream for the gold trim and belt
  tarra: { tunic: '#a84a7a', pants: '#4a3a3a', tunicTrim: '#f2e6cc', belt: '#f2e6cc' },   // (ORDER-96: dark stockings under the shorter dress)
  // the Lhar elder: a softer violet, cream for the gold
  lharElder: { tunic: '#6e5aa8', tunicTrim: '#f0e6d0', belt: '#f0e6d0', pants: '#4a3e6a' },
  // Kesh's children: a sunny shirt, a mint one, over blue trousers (the cream smocks and brown trousers were the desert's dust)
  desertkid: { tunic: '#f0c840', tunicTrim: '#d8503a', belt: '#d8503a', pants: '#3f5f95' },
  desertkid_b: { tunic: '#5ab4a0', tunicTrim: '#f2e2b0', belt: '#f2e2b0', pants: '#4a5a7a' },
};

// ------------------------------------------------------------------ body design
function design(L) {
  const kid = !!L.kid;
  // a preteen (ARTHUR-12: Arthur at twelve): not the small-child template scaled up — longer legs and arms, a head
  // nearer an adult's size on a longer body, narrower shoulders and a slimmer build than an adult's; the skeleton is
  // the same (names, hierarchy), drawn at full scale (root scale = height, no kid divisor)
  const teen = !kid && !!L.teen;
  const slim = L.slim ? 0.86 : 1;
  const grobo = L.race === 'grobo', bunny = L.race === 'bunny', esmer = L.race === 'esmer', quetch = L.race === 'quetch';
  // (LBA1's Spheros, bodies 68–70: short legs, the shoulders at the tips of a star-shaped body, 0.67 of Twinsen's height)
  const sphero = L.race === 'sphero';
  // (LBA1's FunFrock troopers, bodies 18–20: a fat greatcoat to the ankles, the shoulders high, long arms)
  const fclone = L.race === 'fclone';
  const legLen = L.legLen ?? (fclone ? 0.5 : sphero ? 0.62 : kid ? 0.74 : teen ? 0.8 : grobo ? 0.8 : esmer ? 1.08 : 1);
  const torsoLen = L.torsoLen ?? (fclone ? 1.95 : kid ? 0.82 : teen ? 0.8 : grobo ? 1.05 : 1);
  const hs = (L.headS || 1) * (kid ? 1.3 : 1) * (grobo ? 1.1 : 1);
  const wide = (grobo ? 1.5 : 1) * slim * (kid ? 0.92 : teen ? 0.9 : 1) * (L.bulk || 1);   // (CHARS-175 bulk: a fuller body; cast_poly.py the same)
  const belly = L.belly || 0;
  const neckLen = L.neck ?? 0.1;

  // ---- skeleton (rest pose: arms hanging slightly away from the body)
  const B = {};
  const bone = (name, pos, parent, extra = {}) => { B[name] = { pos, parent, ...extra }; return pos; };
  const hipsY = 0.95 * legLen;
  bone('body', [0, 0, 0], null, { tip: [0, 0.1, 0] });
  bone('hips', [0, hipsY, 0], 'body');
  const torso = bone('torso', [0, hipsY + 0.05, 0], 'hips');
  const ty = torso[1];
  const neckP = bone('neck', [0, ty + 0.56 * torsoLen, 0.0 + (L.stoop || 0) * 0.5], 'torso');
  const headP = bone('head', [0, neckP[1] + neckLen, neckP[2] + (L.stoop || 0) * 0.4], 'neck');
  const Hc = add(headP, [0, 0.13 * hs, 0]);
  B.head.tip = add(Hc, [0, 0.18 * hs, 0]);
  // (CHARS-175, the Francos' face175: the neck and head pivots set down to just under the face (neckAt: [neck y, head y]), so a
  //  nod turns the face about its own chin and not about a point 25 cm over it, which swung the face back into the capsule;
  //  the head's tip, the names and the clips as before)
  if (L.neckAt) { neckP[1] = L.neckAt[0]; headP[1] = L.neckAt[1]; }
  const shX = (fclone ? 0.49 : sphero ? 0.676 : grobo ? 0.33 : 0.2) * slim * (kid ? 0.95 : teen ? 0.88 : 1) * (L.shoulders || 1), shY = ty + 0.47 * torsoLen;
  const armLen = (esmer ? 1.15 : kid ? 0.78 : teen ? 0.9 : 1) * (L.armLen || 1);
  const legX = L.legX ?? (fclone ? 0.16 : sphero ? 0.29 : grobo ? 0.15 : teen ? 0.092 : 0.1) * slim * Math.sqrt(L.bulk || 1);   // (CHARS-175: the legs a little apart under fuller hips)
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const sh = bone('sh' + s, [sx * shX, shY, L.shZ || 0], 'torso');
    const el = bone('el' + s, add(sh, [sx * 0.05, -0.29 * armLen, 0.0]), 'sh' + s);
    bone('hand' + s, add(el, [sx * 0.02, -0.27 * armLen, 0.03]), 'el' + s, { tip: add(el, [sx * 0.025, -0.4 * armLen, 0.04]) });
    const hp = bone('hip' + s, [sx * legX, hipsY - 0.03, 0], 'hips');
    const kn = bone('knee' + s, add(hp, [0, -0.43 * legLen, 0.01]), 'hip' + s);
    bone('foot' + s, [sx * legX, 0.1, 0], 'knee' + s, { tip: [sx * legX, 0.03, 0.15] });
  }
  // a Grobo's own bones (Baldino, SRC-2): an ear each side on the head, and a trunk of three segments hanging from it
  if (L.earBones) for (const [s, sx] of [['L', 1], ['R', -1]]) bone('ear' + s, [sx * L.earBones[0], L.earBones[1], L.earBones[2]], 'head', { noSeg: true });
  // POPULATION (tools/blender/bee_wings.py): a Mosquibee's two wings on bones of their own, rooted on the back, so they beat
  // (rig.js); the models' wing triangles are skinned to them. Without the switch (?pop=old) the bones are there and still
  if (L.race === 'bee') for (const [s, sx] of [['L', 1], ['R', -1]]) bone('wing' + s, [sx * 0.065, 1.33, -0.186], 'torso', { noSeg: true });
  if (L.trunkBones) L.trunkBones.forEach((p, i) => bone('trunk' + i, p, i ? 'trunk' + (i - 1) : 'head', { noSeg: true }));
  // TRUNK-1: every other Grobo's trunk gets the same three bones (it hung rigid from the head), on its own curve (groboTrunk)
  else if (grobo) groboTrunk(headP[1], hipsY, shY, neckP[1], B.kneeL.pos[1], belly, slim).slice(1, 4)
    .forEach(([y, z], i) => bone('trunk' + i, [0, y, z], i ? 'trunk' + (i - 1) : 'head', { noSeg: true }));
  const hemY = Math.max(0.06, L.hem ?? 0.5);
  const hemR = (L.hemW ?? 1) * (L.outfit === 'robe2' || L.outfit === 'tw' || L.outfit === 'lba' ? 0.36 : L.outfit === 'bell' ? 0.43 : L.outfit === 'dress' ? 0.34 : L.outfit === 'robe' ? 0.32 : 0.27) * wide * (kid || teen ? 0.92 : 1) + belly * 0.4;
  for (const [nm, dx, dz] of [['skirtF', 0, 1], ['skirtB', 0, -1], ['skirtL', 1, 0], ['skirtR', -1, 0]]) {
    bone(nm, [dx * 0.08, ty - 0.04, dz * 0.06], 'hips', { tip: [dx * hemR * 0.9, hemY, dz * hemR * 0.75], noSeg: true });
  }

  const P = [];
  const G = {};
  const e = (c, r, bone_, mat, group, extra = {}) => P.push({ type: 'ell', c, r, bone: bone_, mat, group, ...extra });
  const cone = (a, b, r1, r2, bone_, mat, group, extra = {}) => P.push({ type: 'cone', a, b, r1, r2, bone: bone_, mat, group, ...extra });
  const torus = (c, R, r, bone_, mat, group, extra = {}) => P.push({ type: 'torus', c, R, r, bone: bone_, mat, group, ...extra });
  const ccone = (top, bot, rt, rb, bone_, mat, group, extra = {}) => P.push({ type: 'ccone', c: [0, (top + bot) / 2, extra.cz || 0], h: (top - bot) / 2, rt, rb, bone: bone_, mat, group, round: 0.016, ...extra });

  // ================================================================= HEAD
  G.head = 0.045;
  const face = { eyeX: 0.05, eyeY: 0.045, eyeZ: 0.1, eyeR: 0.034, mouthY: -0.085, mouthZ: 0.11 };
  if (bunny) {
    e(add(Hc, [0, 0.02, -0.01]), [0.15 * hs, 0.16 * hs, 0.15 * hs], 'head', 'fur', 'head');
    e(add(Hc, [0, -0.07 * hs, 0.09 * hs]), [0.1 * hs, 0.075 * hs, 0.085 * hs], 'head', 'muzzle', 'head');
    for (const sx of [1, -1]) e(add(Hc, [sx * 0.045 * hs, -0.06 * hs, 0.15 * hs]), [0.048 * hs, 0.042 * hs, 0.038 * hs], 'head', 'muzzle', 'head');
    e(add(Hc, [0, -0.02 * hs, 0.19 * hs]), [0.03, 0.022, 0.02], 'head', 'nosePink', 'head');
    P.push({ type: 'box', c: add(Hc, [0, -0.12 * hs, 0.155 * hs]), h: [0.026, 0.03, 0.011], round: 0.008, bone: 'head', mat: 'teeth', group: 'teeth' });
    for (const sx of [1, -1]) {
      const a = add(Hc, [sx * 0.065, 0.13 * hs, -0.04]), b = add(Hc, [sx * 0.1, 0.42 * hs, -0.09]), c = add(Hc, [sx * 0.16, 0.58 * hs, -0.03]);
      cone(a, b, 0.048, 0.042, 'head', 'fur', 'ears', { sz: 0.42 });
      cone(b, c, 0.042, 0.02, 'head', 'fur', 'ears', { sz: 0.42 });
    }
    G.ears = 0.04; G.teeth = 0;
    Object.assign(face, { eyeX: 0.065, eyeY: 0.035, eyeZ: 0.115, eyeR: 0.032, mouthY: -0.1, mouthZ: 0.15 });
  } else if (grobo) {
    e(add(Hc, [0, 0.03, -0.02]), [0.19, 0.18, 0.18], 'head', 'skin', 'head');
    e(add(Hc, [0, -0.07, 0.08]), [0.14, 0.12, 0.13], 'head', 'skin', 'head');
    const t0 = add(Hc, [0, -0.03, 0.19]), t1 = add(Hc, [0, -0.17, 0.27]), t2 = add(Hc, [0, -0.33, 0.27]), t3 = add(Hc, [0, -0.45, 0.2]);
    cone(t0, t1, 0.072, 0.056, 'head', 'skin', 'head');
    cone(t1, t2, 0.056, 0.043, 'head', 'skin', 'head');
    cone(t2, t3, 0.043, 0.036, 'head', 'skin', 'head');
    for (const sx of [1, -1]) e(add(Hc, [sx * 0.24, 0.0, -0.05]), [0.045, 0.2, 0.18], 'head', 'skinDark', 'ears', { wobble: (x, y) => Math.sin(y * 40) * 0.004 });
    for (const sx of [1, -1]) cone(add(Hc, [sx * 0.06, -0.12, 0.15]), add(Hc, [sx * 0.1, -0.18, 0.24]), 0.02, 0.008, 'head', 'teeth', 'tusks');
    G.ears = 0.03; G.tusks = 0;
    Object.assign(face, { eyeX: 0.075, eyeY: 0.05, eyeZ: 0.15, eyeR: 0.024, mouthY: -0.16, mouthZ: 0.13 });
  } else if (esmer) {
    e(add(Hc, [0, 0.08, -0.03]), [0.14, 0.24, 0.16], 'head', 'skin', 'head');
    e(add(Hc, [0, -0.07, 0.05]), [0.11, 0.12, 0.12], 'head', 'skin', 'head');
    e(add(Hc, [0, -0.15, 0.09]), [0.05, 0.04, 0.05], 'head', 'skin', 'head');
    cone(add(Hc, [0, 0.29, -0.08]), add(Hc, [0, 0.0, -0.2]), 0.018, 0.012, 'head', 'ridge', 'ridge', { sz: 2 });
    for (const sx of [1, -1]) cone(add(Hc, [sx * 0.12, -0.04, -0.02]), add(Hc, [sx * 0.24, -0.1, -0.06]), 0.03, 0.006, 'head', 'ridge', 'ridge');
    G.ridge = 0.02;
    Object.assign(face, { eyeX: 0.055, eyeY: 0.0, eyeZ: 0.12, eyeR: 0.03, mouthY: -0.1, mouthZ: 0.15 });
  } else {
    // Quetch: tall oval skull, narrow jaw, small chin, big nose, small ears
    const egg = L.skull === 'egg' ? (L.skullY || 1.13) : 1; // a taller skull with a high forehead
    e(add(Hc, [0, 0.03 * hs + (egg - 1) * 0.1, -0.015]), [0.115 * hs * (L.skullW || 1), 0.165 * hs * egg, 0.128 * hs], 'head', 'skin', 'head');
    const jw = L.jaw || 1;
    e(add(Hc, [0, -0.065 * hs - (jw - 1) * 0.04, 0.02 * hs]), [0.098 * hs * jw, 0.1 * hs * jw, 0.1 * hs], 'head', 'skin', 'head');
    e(add(Hc, [0, -0.135 * hs, 0.045 * hs]), [0.048 * hs * (L.chin || 1), 0.04 * hs * (L.chin || 1), 0.048 * hs * (L.chin || 1)], 'head', 'skin', 'head');
    const ck = L.cheeks ?? 1;
    if (ck > 0) for (const sx of [1, -1]) e(add(Hc, [sx * 0.06 * hs, -0.04 * hs, 0.065 * hs]), [0.04 * hs * ck, 0.035 * hs * ck, 0.04 * hs * ck], 'head', 'cheek', 'head');
    if (!L.noEars) for (const sx of [1, -1]) e(add(Hc, [sx * 0.118 * hs, -0.005, -0.005]), [0.016, 0.038, 0.028], 'head', 'skin', 'head');
    const nz = 0.12 * hs;
    const ns = L.noseS || 1;
    if (L.nose === 'round') e(add(Hc, [0, -0.022 * hs, nz + 0.028 * ns]), [0.036 * hs * ns, 0.034 * hs * ns, 0.034 * hs * ns], 'head', 'nose', 'head');
    else if (L.nose === 'ball') { e(add(Hc, [0, -0.02 * hs, nz + 0.03 * ns]), [0.044 * hs * ns, 0.04 * hs * ns, 0.048 * hs * ns], 'head', 'nose', 'head'); if (L.noseBridge !== false) cone(add(Hc, [0, 0.03 * hs, nz - 0.01]), add(Hc, [0, -0.012 * hs, nz + 0.03 * ns]), 0.016 * hs, 0.03 * hs * ns, 'head', 'skin', 'head'); }
    else if (L.nose === 'long') { cone(add(Hc, [0, 0.03, nz - 0.02]), add(Hc, [0, -0.055 * hs, nz + 0.075]), 0.022, 0.03, 'head', 'nose', 'head'); }
    else e(add(Hc, [0, -0.025 * hs, nz + 0.012]), [0.026 * hs, 0.024 * hs, 0.028 * hs], 'head', 'nose', 'head');
    const es = L.eyeScale || 1;
    Object.assign(face, { eyeX: 0.048 * hs * (L.eyeGap || 1), eyeY: 0.045 * hs + (1 - es) * 0.02 + (L.eyeUp || 0) * hs, eyeZ: 0.102 * hs + (1 - es) * 0.012 - (L.eyeIn || 0) * hs, eyeR: 0.034 * hs * es, mouthY: -0.095 * hs + (L.mouthUp || 0) * hs, mouthZ: 0.112 * hs });
  }
  if (!L.noSocket) for (const sx of [1, -1]) P.push({ type: 'ell', c: add(Hc, [sx * face.eyeX, face.eyeY, face.eyeZ + 0.006]), r: [face.eyeR * 1.05, face.eyeR * 1.1, face.eyeR * 0.8], sub: true, k: 0.012 });

  // neck: long and thin for Quetches
  const neckR = L.neckR ?? (grobo ? 0.1 : bunny ? 0.05 : esmer ? 0.045 : 0.034 * (kid ? 1.1 : 1));
  cone(add(neckP, [0, -0.06, 0]), add(headP, [0, 0.05, 0.005]), neckR * 1.08, neckR, 'neck', bunny ? 'fur' : 'skin', 'head');

  // ================================================================= HAIR
  const hairBits = [];
  if (quetch) {
    G.hair = 0.03;
    const hairline = (front, back) => (x, y, z) => {
      const ly = y - Hc[1], lz = z - Hc[2];
      const k = (front - back) / 0.26;
      return (back + k * (lz + 0.13) - ly) * 0.8;
    };
    if (L.hairStyle === 'bald') {
      e(add(Hc, [0, 0.0, -0.02]), [0.124 * hs, 0.15 * hs, 0.136 * hs], 'head', 'hair', 'hair', {
        clip: (x, y, z) => Math.max(hairline(0.02, -0.12)(x, y, z), (y - Hc[1] - 0.08) * 0.8),
        wobble: (x, y, z) => Math.sin(Math.atan2(x - Hc[0], z - Hc[2]) * 18) * 0.003,
      });
    } else {
      e(add(Hc, [0, 0.045 * hs, -0.02]), [0.125 * hs * Math.max(1, (L.skullW || 1) * 0.93), 0.17 * hs, 0.138 * hs], 'head', 'hair', 'hair', {
        clip: (L.hairStyle === 'twinsen' || (L.hairStyle === 'bun' || L.hairStyle === 'longtail'))
          // (LBA2 #23, back view: besides the cap, the hair runs as a dark strip down the back of the head)
          ? (L.hairStrip ? ((x, y, z) => Math.min(hairline((L.hairFront ?? 0.2) * hs, (L.hairBack ?? -0.035) * hs)(x, y, z), Math.max(Math.abs(x - Hc[0]) - 0.055 * hs, z - (Hc[2] - 0.06 * hs), Hc[1] - 0.06 * hs - y) * 0.8))
            : hairline((L.hairFront ?? 0.2) * hs, (L.hairBack ?? -0.035) * hs))
          : hairline(0.11 * hs, -0.1 * hs),
        wobble: (x, y, z) => Math.sin(Math.atan2(x - Hc[0], z - Hc[2]) * 16 + y * 20) * 0.003,
      });
      // a small swept fringe (Twinsen combs his hair back)
      if (L.hairStyle !== 'twinsen' && L.hairStyle !== 'bun' && L.hairStyle !== 'longtail') e(add(Hc, [0.025 * hs, 0.125 * hs, 0.07 * hs]), [0.075 * hs, 0.035 * hs, 0.06 * hs], 'head', 'hair', 'hair');
    }
    const chain = (pts, radii, mat = 'hair') => {
      // a bone per segment so the hair swings
      pts.forEach((p, i) => { if (i < pts.length - 1) bone('tail' + i, p, i === 0 ? 'head' : 'tail' + (i - 1)); });
      B['tail' + (pts.length - 2)].tip = pts[pts.length - 1];
      for (let i = 0; i < pts.length - 1; i++) {
        cone(pts[i], pts[i + 1], radii[i], radii[i + 1], 'tail' + i, mat, 'tail', { wobble: (x, y, z) => Math.sin(Math.atan2(x - pts[i][0], y - pts[i][1]) * 9) * 0.003 });
        hairBits.push('tail' + i);
      }
      G.tail = 0.035;
    };
    if ((L.hairStyle === 'bun' || L.hairStyle === 'longtail')) {
      // LBA2 Twinsen: a little cap of hair on the back of the crown and a bun of three balls behind the head
      const HH = 2.1;
      const balls = [[0.044, 0.125, -0.07], [0.034, 0.09, -0.12], [0.025, 0.055, -0.148]].map(([r, y, z]) => [r * HH, y * HH, z * HH]);
      let parent = 'head';
      balls.forEach(([r, y, z], i) => {
        const c = add(Hc, [0, y, z]);
        bone('tail' + i, c, parent); parent = 'tail' + i; hairBits.push('tail' + i);
        e(c, [r, r, r], 'tail' + i, 'hair', 'tail');
      });
      B['tail' + (balls.length - 1)].tip = add(Hc, [0, balls[2][1] - 0.05, balls[2][2] - 0.02]);
      G.tail = 0.03;
    } else if (L.hairStyle === 'twinsen') {
      // high, hooked ponytail swept back from the crown
      // (it leaves the back of the crown almost level, so from the front it reads as a tuft, not a bun)
      const p0 = add(Hc, [0, (L.skull === 'egg' ? 0.14 : 0.115) * hs, (L.skull === 'egg' ? -0.12 : -0.11) * hs]);
      if (L.skull === 'egg' && L.tail !== 'classic') {
        // LBA2: a compact knot on top of the crown that curls back
        // tied at the back of the crown, sticking out backwards and hooking down
        chain([p0, add(p0, [0, 0.03 * hs, -0.07 * hs]), add(p0, [0, 0.025 * hs, -0.14 * hs]), add(p0, [0, -0.02 * hs, -0.18 * hs]), add(p0, [0, -0.075 * hs, -0.17 * hs])],
          [0.04 * hs, 0.046 * hs, 0.038 * hs, 0.027 * hs, 0.011 * hs]);
      } else {
        // classic Twinsen: a thick ponytail tied at the back of the crown; it lifts a little, arcs
        // backwards and its weight bends the end down (a hook, not an upright spike)
        // (LBA2 #38/#23: a compact tuft rising from the back of the crown and arching back; the render
        // shows the same gesture, longer — the length here is the in-game one, a reconstruction choice)
        const tl = L.tailLen || 1;
        chain([p0, add(p0, [0, 0.085 * hs * tl, -0.03 * hs]), add(p0, [0, 0.15 * hs * tl, -0.085 * hs]), add(p0, [0, 0.16 * hs * tl, -0.16 * hs * tl]), add(p0, [0, 0.11 * hs * tl, -0.215 * hs * tl])],
          [0.056 * hs, 0.06 * hs, 0.05 * hs, 0.036 * hs, 0.022 * hs]);
      }
    } else if (L.hairStyle === 'tail') {
      const p0 = add(Hc, [0, 0.04 * hs, -0.13 * hs]);
      chain([p0, add(p0, [0, -0.08, -0.04]), add(p0, [0, -0.17, -0.05]), add(p0, [0, -0.25, -0.04])], [0.045, 0.042, 0.032, 0.014]);
      e(p0, [0.048, 0.022, 0.044], 'tail0', 'tie', 'tie');
    } else if ((L.hairStyle === 'bun' || L.hairStyle === 'longtail')) {
      const p0 = add(Hc, [0, 0.09 * hs, -0.12 * hs]);
      e(add(p0, [0, 0.03, -0.03]), [0.075, 0.07, 0.07], 'head', 'hair', 'hair', { wobble: (x, y, z) => Math.sin(Math.atan2(x, y) * 12) * 0.004 });
      chain([add(p0, [0, -0.01, -0.06]), add(p0, [0, -0.12, -0.1]), add(p0, [0, -0.26, -0.09]), add(p0, [0, -0.38, -0.06])], [0.042, 0.04, 0.03, 0.012]);
      e(add(p0, [0, -0.0, -0.065]), [0.044, 0.02, 0.04], 'tail0', 'tie', 'tie');
    } else if (L.hairStyle === 'pigtails') {
      for (const sx of [1, -1]) {
        const a = add(Hc, [sx * 0.12 * hs, 0.05 * hs, -0.06]);
        e(a, [0.03, 0.03, 0.03], 'head', 'tie', 'tie');
        cone(add(a, [sx * 0.02, 0, 0]), add(a, [sx * 0.07, -0.16, -0.03]), 0.04, 0.018, 'head', 'hair', 'hair');
      }
    }
    G.tie = 0.01;
  }
  if (L.moustache) for (const sx of [1, -1]) cone(add(Hc, [sx * 0.005, -0.065 * hs, 0.135 * hs]), add(Hc, [sx * 0.065, -0.095 * hs, 0.1 * hs]), 0.019, 0.01, 'head', 'hair', 'beard');
  if (L.crest) {
    // a swept crest from the brow over the crown (Vesk)
    cone(add(Hc, [0, 0.12 * hs, 0.06 * hs]), add(Hc, [0, 0.2 * hs, -0.06 * hs]), 0.02, 0.03, 'head', 'crest', 'crest', { sz: 2.2 });
    cone(add(Hc, [0, 0.2 * hs, -0.06 * hs]), add(Hc, [0, 0.12 * hs, -0.2 * hs]), 0.03, 0.008, 'head', 'crest', 'crest', { sz: 2.2 });
    G.crest = 0.02;
  }
  if (L.hardhat) {
    e(add(Hc, [0, 0.13 * hs, -0.01]), [0.15 * hs, 0.12 * hs, 0.16 * hs], 'head', 'hardhat', 'hat', { cutBelow: Hc[1] + 0.09 * hs });
    e(add(Hc, [0, 0.09 * hs, 0.0]), [0.18 * hs, 0.014, 0.2 * hs], 'head', 'hardhat', 'hat');
    G.hat = 0.015;
  }
  if (L.helmet) {
    e(add(Hc, [0, 0.07, -0.02]), [0.21, 0.19, 0.2], 'head', 'helmet', 'hat', { cutBelow: Hc[1] + 0.02 });
    P.push({ type: 'box', c: add(Hc, [0, 0.06, 0.17]), h: [0.13, 0.03, 0.03], round: 0.02, bone: 'head', mat: 'visor', group: 'visor' });
    G.hat = 0.02; G.visor = 0;
  }
  if (L.hat) {
    e(add(Hc, [0, 0.17, -0.01]), [0.25, 0.022, 0.24], 'head', 'hat', 'hat');
    e(add(Hc, [0, 0.23, -0.01]), [0.15, 0.08, 0.15], 'head', 'hat', 'hat', { cutBelow: Hc[1] + 0.17 });
    G.hat = 0.02;
  }

  // ================================================================= GARMENT
  G.tunic = 0.07;
  const folds = (top, amp) => (x, y, z) => {
    if (y > top) return 0;
    const t = Math.min(1, (top - y) / Math.max(0.15, top - hemY));
    return Math.sin(Math.atan2(x, z) * 9 + t * 1.5) * amp * t;
  };
  if (L.outfit === 'lba') {
    // LBA2's in-game Twinsen (measured on the original model, fractions of the height H ≈ 2.1): a cape-like
    // upper robe from flat shoulders (±0.12 H at 0.74 H) whose sides are the sleeves (they hang from the
    // shoulders to 0.41 H, out to ±0.21 H); a thin orange belt at 0.41–0.48 H; a nearly straight robe from the
    // belt to the ankles (±0.16 H wide, ±0.13 H deep); the neck shows above the collar.
    const HH = 2.1, f = (v) => v * HH;
    e([0, f(0.725), f(0.012)], [f(0.118), f(0.03), f(0.07)], 'torso', 'tunic', 'tunic');
    // the yoke: shoulders rounding out from the collar (±0.12 H at 0.74 H, ±0.16 at 0.70, ±0.18 at 0.66 —
    // the measured outline) and meeting the sleeves' outer edge, so cape and sleeves read as one shape
    e([0, f(0.62), f(0.015)], [f(0.205), f(0.15), f(0.088)], 'torso', 'tunic', 'tunic');
    // (the robe under the cape and the belt ignore the shoulders when skinning: the arm hangs right beside
    // them, and a raised arm would drag the belt up into a diagonal streak)
    const still = ['torso', 'hips', 'neck'];
    ccone(f(0.735), f(0.47), f(0.112), f(0.1), 'torso', 'tunic', 'tunic', { sz: 0.66, cz: f(0.03), chain: still });
    ccone(f(0.47), hemY, f(0.112), hemR, 'skirt', 'tunic', 'tunic', { sz: L.skirtDepth || 0.8, cz: f(0.015), wobble: folds(f(0.44), 0.01) });
    ccone(hemY + 0.035, hemY, hemR * 0.995, hemR + 0.004, 'skirt', 'tunicTrim', 'hem', { sz: L.skirtDepth || 0.8, cz: f(0.015), round: 0.006 });
    G.hem = 0.006;
    P.push({ type: 'ccone', c: [0, f(0.445), f(0.03)], h: f(0.033), rt: f(0.108), rb: f(0.11), round: 0.008, sz: 0.74, bone: 'torso', mat: 'belt', group: 'belt', chain: still });
    G.belt = 0.004;
  } else if (L.outfit === 'tw') {
    // Twinsen (LBA2 in-game model + the classic render): ONE continuous tunic. A soft upper body whose
    // width mostly comes from the bell sleeves hanging over it (no ball shoulders: a sloped yoke runs from
    // the collar to the shoulder points), a clear waist with a thin orange belt, and a skirt that flares
    // from the waist to the ankle with a few big soft folds and a thin hem.
    const top = neckP[1] - 0.025;
    const waistY = ty - 0.06;
    const chestR = 0.15 * wide;
    if (L.sleeve === 'puff') {
      // the classic render: the upper tunic is ONE big soft mass from the collar to the hips that the puffed
      // sleeves sink into; the medallion lies on its top. Below it a wide, nearly straight skirt.
      const mb = ty - 0.12;
      // (full in front as well, so from the front it reads as one dome with the puffs at its sides — not as
      // two lobes either side of a narrow chest)
      e([0, ty + 0.2, 0.02], [0.29 * wide, 0.33, 0.215], 'torso', 'tunic', 'tunic', { wobble: (x, y, z) => Math.sin(Math.atan2(x, z) * 7 + y * 4) * 0.004 });
      e([0, top, 0.0], [0.056, 0.03, 0.054], 'torso', 'tunicTrim', 'tunic');
      ccone(mb + 0.08, hemY, 0.22 * wide, hemR, 'skirt', 'tunic', 'tunic', { sz: 0.8, wobble: folds(mb, 0.012) });
    } else {
    e([0, shY - 0.03, -0.005], [shX * 1.02, 0.065, 0.105], 'torso', 'tunic', 'tunic');
    e([0, ty + 0.27, 0.012], [chestR, 0.235, 0.135], 'torso', 'tunic', 'tunic');
    e([0, top, 0.0], [0.056, 0.03, 0.054], 'torso', 'tunicTrim', 'tunic');
    ccone(ty + 0.2, waistY, chestR * 0.96, 0.122 * wide, 'torso', 'tunic', 'tunic', { sz: 0.82 });
    ccone(waistY + 0.012, hemY, 0.126 * wide, hemR, 'skirt', 'tunic', 'tunic', { sz: 0.84, wobble: folds(waistY - 0.03, 0.013) });
    }
    ccone(hemY + 0.03, hemY, hemR * 0.995, hemR + 0.004, 'skirt', 'tunicTrim', 'hem', { sz: 0.84, round: 0.006 });
    G.hem = 0.008;
    if (!L.noBelt) { P.push({ type: 'ccone', c: [0, waistY, 0.0], h: 0.013, rt: 0.13 * wide, rb: 0.132 * wide, round: 0.006, sz: 0.83, bone: 'torso', mat: 'belt', group: 'belt' }); G.belt = 0.003; }
  } else if (L.outfit === 'robe2') {
    // LBA2 Twinsen: a long robe. Broad rounded shoulders under a wide yoke, the robe
    // falls straight to the ankles with a little flare and a few big folds; an orange
    // belt with a knot at the waist; a darker hem band; a round collar.
    const top = neckP[1] - 0.03;
    const waistY = ty - 0.06;
    const chestR = 0.19 * wide * (L.shoulders || 1);
    for (const sx of [1, -1]) e([sx * shX * 0.78, shY - 0.025, 0], [0.11 * wide, 0.085, 0.11], 'torso', 'tunic', 'tunic');
    e([0, ty + 0.28, 0.012], [chestR, 0.25, 0.15], 'torso', 'tunic', 'tunic');
    e([0, top - 0.01, 0.0], [0.07, 0.035, 0.065], 'torso', 'tunicTrim', 'tunic');
    ccone(ty + 0.24, waistY, chestR * 0.97, 0.168 * wide, 'torso', 'tunic', 'tunic', { sz: 0.78 });
    ccone(waistY + 0.02, hemY, 0.17 * wide, hemR, 'skirt', 'tunic', 'tunic', { sz: 0.8, wobble: folds(waistY - 0.05, 0.012) });
    ccone(hemY + 0.05, hemY, hemR * 0.99, hemR + 0.006, 'skirt', 'tunicTrim', 'hem', { sz: 0.8, round: 0.008 });
    G.hem = 0.006;
    // the belt is its own hard-edged band sitting on the robe (no colour bleeding)
    if (!L.noBelt) {
      P.push({ type: 'ccone', c: [0, waistY, 0], h: 0.028, rt: 0.205 * wide, rb: 0.208 * wide, round: 0.01, sz: 0.8, bone: 'torso', mat: 'belt', group: 'belt' });
      e([0.06, waistY - 0.005, 0.208 * wide * 0.8 + 0.01], [0.032, 0.026, 0.02], 'torso', 'belt', 'belt');
      cone([0.06, waistY - 0.015, 0.208 * wide * 0.8 + 0.014], [0.08, waistY - 0.13, 0.208 * wide * 0.8 + 0.03], 0.013, 0.009, 'skirt', 'belt', 'belt');
      G.belt = 0.004;
    }
  } else if (L.outfit === 'bell') {
    // Twinsen's tunic (after the LBA2 model): broad rounded shoulders and a
    // deep chest, a straight-cut smock that flares only a little and stops at
    // the knee so the trousers show, a darker hem band and a round collar
    const top = neckP[1] - 0.03;
    const chestR = 0.2 * wide * (L.shoulders || 1);
    for (const sx of [1, -1]) e([sx * shX * 0.78, shY - 0.03, 0], [0.12 * wide, 0.095, 0.115], 'torso', 'tunic', 'tunic');
    e([0, ty + 0.3, 0.012], [chestR, 0.24, 0.155], 'torso', 'tunic', 'tunic');
    e([0, top - 0.01, 0.0], [0.085, 0.04, 0.075], 'torso', 'tunicTrim', 'tunic');
    ccone(ty + 0.3, hemY, chestR * 0.99, hemR, 'skirt', 'tunic', 'tunic', { sz: 0.7, wobble: folds(ty + 0.05, 0.006) });
    ccone(hemY + 0.04, hemY, hemR * 0.985, hemR + 0.006, 'skirt', 'tunicTrim', 'hem', { sz: 0.7, round: 0.006 });
    G.hem = 0.006;
  } else {
    // fitted tunic / dress / robe with a belt
    const waistK = L.slim ? 0.84 : 1.05;
    e([0, ty + 0.32 * torsoLen, 0.0], [(L.slim ? 0.17 : 0.19) * wide, 0.18 * torsoLen, 0.13 * (grobo ? 1.3 : 1)], 'torso', 'tunic', 'tunic');
    e([0, ty + 0.1, belly * 0.5], [0.15 * wide * waistK + belly * 0.45, 0.17, 0.115 * (grobo ? 1.4 : 1) + belly], 'torso', 'tunic', 'tunic');
    for (const sx of [1, -1]) e([sx * shX * 0.85, shY - 0.03, 0], [0.075 * slim * (grobo ? 1.3 : 1), 0.055, 0.07], 'torso', 'tunic', 'tunic');
    e([0, neckP[1] - 0.06, 0], [0.08 * wide, 0.05, 0.07], 'torso', 'tunic', 'tunic');
    const rt = (0.15 * wide * waistK + belly * 0.4) * 1.05;
    ccone(ty + 0.06, hemY, rt, hemR, 'skirt', 'tunic', 'tunic', { sz: 0.78, cz: belly * 0.3, wobble: folds(ty, 0.01) });
    torus([0, hemY + 0.012, belly * 0.2], hemR - 0.004, 0.014, 'skirt', 'tunicTrim', 'tunic', { sz: 0.78 });
    const beltR = rt + 0.01;
    torus([0, ty + 0.04, belly * 0.35], beltR, 0.022, 'torso', 'belt', 'trim', { sz: 0.78 + belly });
    e([0, ty + 0.04, belly * 0.35 + beltR * (0.78 + belly) + 0.016], [0.034, 0.027, 0.012], 'torso', 'buckle', 'trim');
    G.trim = 0;
    if (L.collar) ccone(neckP[1] + 0.05, neckP[1] - 0.05, 0.072, 0.1, 'torso', 'tunicTrim', 'trim', { sz: 0.85, round: 0.01 });
    if (L.buttons) for (let i = 0; i < 4; i++) e([0, ty + 0.4 - i * 0.12, 0.165 + belly * 0.4 - Math.abs(i - 1.5) * 0.004], [0.016, 0.016, 0.01], 'torso', 'buckle', 'trim');
    if (L.apron) { P.push({ type: 'box', c: [0, ty - 0.04, 0.155 + belly * 1.05], h: [0.15, 0.25, 0.01], round: 0.008, bone: 'skirt', mat: 'apron', group: 'apron' }); G.apron = 0; }
  }
  if (L.medallion) {
    // Sendell's medallion on a red cord (the medal itself is a separate metal mesh)
    // (the cord is a tube mesh, see addMedallion: too thin for the body's voxel size)
  }

  // ================================================================= ARMS (sleeves; hands are rigid parts)
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    const sh = B['sh' + s].pos, el = B['el' + s].pos, hd = B['hand' + s].pos;
    const g = 'arm' + s;
    G[g] = 0.03;
    const thick = (grobo ? 1.35 : 1) * slim * (kid ? 0.95 : teen ? 0.88 : 1);
    if (L.outfit === 'lba') {
      // the cape's sides: a broad, flat sleeve hanging from the shoulder, its hem cut level at 0.41 H
      const HH = 2.1;
      // (a slanted wedge from the neck line out to the hem's outer corner, cut level at the hem: with the torso
      // it makes the original's trapezoid — a straight shoulder slope from ±0.12 H at 0.74 H to ±0.21 H at 0.41 H)
      cone([sx * 0.115 * HH, 0.6 * HH, 0.02 * HH], [sx * 0.135 * HH, 0.43 * HH, 0.025 * HH], 0.07 * HH, 0.075 * HH, 'sh' + s, 'tunic', g, { sz: 1.45, cutBelow: 0.41 * HH });
      cone(el, add(hd, [0, 0.01, 0]), 0.03, 0.026, 'el' + s, 'skin', g + 'f');
      G[g] = 0.03; G[g + 'f'] = 0.02;
    } else if (L.outfit === 'tw' && L.sleeve === 'puff') {
      // the classic render: a huge rounded puff hanging from the shoulder — narrow at the top, widest around
      // the elbow, closing again at the wrist where the hand comes out (no shoulder pads: the volume is cloth)
      const sw = L.sleeveW || 1;
      const wr = lerp3(el, hd, 0.86);
      // (starts close to the neck so its top flows into the dome of the upper tunic — no notch at the shoulder)
      cone(add(sh, [-sx * 0.09, 0.02, -0.02]), add(el, [0, 0, -0.03]), 0.1 * thick, 0.19 * thick * sw, 'sh' + s, 'tunic', g);
      cone(add(el, [0, 0, -0.03]), wr, 0.19 * thick * sw, 0.065 * thick, 'el' + s, 'tunic', g);
      torus(wr, 0.058 * thick, 0.012, 'el' + s, 'tunicTrim', 'cuff' + s);
      cone(el, add(hd, [0, 0.01, 0]), 0.036 * thick, 0.03 * thick, 'el' + s, 'skin', g + 'f');
      G[g] = 0.06; G[g + 'f'] = 0.02; G['cuff' + s] = 0.008;
    } else if (L.outfit === 'tw') {
      // a bell: narrow at the shoulder, opening wide below the elbow; the open end is cut flat with a thin
      // wall (sdBell) so it reads as cloth with a hole the hand comes out of, not a balloon
      const sw = L.sleeveW || 1;
      // (the sleeve already widens from the shoulder, so with the arms down the two sleeves and the chest
      // read as one cape-like trapezoid, as in LBA2 — not a narrow torso with flared cuffs)
      cone(add(sh, [-sx * 0.02, 0.0, 0]), el, 0.085 * thick, 0.155 * thick * sw, 'sh' + s, 'tunic', g);
      const end = lerp3(el, hd, L.sleeveEnd ?? 0.78);
      P.push({ type: 'bell', a: el, b: end, r1: 0.155 * thick * sw, r2: 0.205 * thick * sw, wall: 0.022, bone: 'el' + s, mat: 'tunic', group: g });
      cone(el, add(hd, [0, 0.01, 0]), 0.036 * thick, 0.03 * thick, 'el' + s, 'skin', g + 'f');
      G[g + 'f'] = 0.02;
    } else if (L.outfit === 'robe2') {
      // wide kimono sleeve: from the shoulder it opens into a bell that hangs past the elbow,
      // so with the arms down it reads like a short cape (LBA2 Twinsen)
      // a straight-sided funnel (no puff): narrow at the shoulder, widest at the cuff
      const sw = L.sleeveW || 1;
      cone(add(sh, [-sx * 0.015, -0.01, 0]), el, 0.07 * thick * Math.min(sw, 1.12), 0.095 * thick * sw, 'sh' + s, 'tunic', g);
      const end = lerp3(el, hd, 0.8);
      cone(el, end, 0.095 * thick * sw, 0.14 * thick * sw, 'el' + s, 'tunic', g, { sz: 0.75 });
      torus(end, 0.133 * thick * sw, 0.011, 'el' + s, 'tunicTrim', 'cuff' + s, { sz: 0.75 });
      cone(el, add(hd, [0, 0.01, 0]), 0.04 * thick, 0.033 * thick, 'el' + s, 'skin', g + 'f');
      G[g + 'f'] = 0.025;
      G['cuff' + s] = 0.01;
    } else if (L.outfit === 'bell') {
      // wide straight sleeve, slightly flared, ending above the wrist
      cone(add(sh, [-sx * 0.02, -0.02, 0]), el, 0.078 * thick, 0.074 * thick, 'sh' + s, 'tunic', g);
      const end = lerp3(el, hd, 0.7);
      cone(el, end, 0.074 * thick, 0.088 * thick, 'el' + s, 'tunic', g, { sz: 0.9 });
      torus(end, 0.08 * thick, 0.012, 'el' + s, 'tunicTrim', 'cuff' + s, { sz: 0.9 });
      cone(el, add(hd, [0, 0.01, 0]), 0.042 * thick, 0.034 * thick, 'el' + s, 'skin', g + 'f');
      G[g + 'f'] = 0.025;
      G['cuff' + s] = 0.01;
    } else {
      const sleeve = L.outfit === 'robe' || L.outfit === 'dress' ? 0.92 : 0.5;
      cone(add(sh, [0, -0.02, 0]), el, 0.06 * thick, 0.052 * thick, 'sh' + s, 'tunic', g);
      cone(el, lerp3(el, hd, sleeve), 0.054 * thick, 0.06 * thick, 'el' + s, 'tunic', g);
      torus(lerp3(el, hd, sleeve), 0.055 * thick, 0.013, 'el' + s, 'tunicTrim', 'cuff' + s);
      G['cuff' + s] = 0.006;
      cone(el, add(hd, [0, 0.01, 0]), 0.045 * thick, 0.034 * thick, 'el' + s, bunny ? 'fur' : 'skin', g + 'f');
      G[g + 'f'] = 0.025;
    }
  }

  if (L.brace) {
    // brass forearm brace with two rings
    const el = B.elR.pos, hd = B.handR.pos;
    cone(lerp3(el, hd, 0.15), lerp3(el, hd, 0.75), 0.06, 0.052, 'elR', 'brass', 'brace');
    for (const k of [0.2, 0.68]) torus(lerp3(el, hd, k), 0.06, 0.012, 'elR', 'brassDark', 'brace');
    G.brace = 0.005;
  }

  // ================================================================= LEGS (shoes are rigid parts)
  for (const s of ['L', 'R']) {
    const hp = B['hip' + s].pos, kn = B['knee' + s].pos, ft = B['foot' + s].pos;
    const g = 'leg' + s;
    G[g] = 0.03;
    const thick = (grobo ? 1.5 : 1) * slim * (kid ? 0.92 : teen ? 0.86 : 1) * (L.outfit === 'bell' ? 1.12 : 1);
    cone(hp, kn, 0.075 * thick, 0.058 * thick, 'hip' + s, 'pants', g);
    cone(kn, add(ft, [0, 0.0, 0]), 0.056 * thick, 0.046 * thick, 'knee' + s, 'pants', g);
  }

  // ---- skinning chains (candidate bones per owning primitive)
  const chains = {
    head: ['head', 'neck'], neck: ['neck', 'head', 'torso'], torso: ['torso', 'hips', 'neck', 'shL', 'shR'],
    skirt: ['torso', 'hips', 'skirtF', 'skirtB', 'skirtL', 'skirtR'],
  };
  for (const s of ['L', 'R']) {
    chains['sh' + s] = ['sh' + s, 'el' + s, 'torso'];
    chains['el' + s] = ['el' + s, 'sh' + s, 'hand' + s];
    chains['hip' + s] = ['hip' + s, 'knee' + s, 'hips'];
    chains['knee' + s] = ['knee' + s, 'hip' + s, 'foot' + s];
  }
  hairBits.forEach((b, i) => { chains[b] = [b, hairBits[i - 1] || 'head', hairBits[i + 1] || b]; });

  const sk = L.skin || '#f0c49b';
  const colors = {
    skin: sk, cheek: mixHex(sk, '#ff8a7a', 0.14), nose: mixHex(sk, '#ff9a8a', 0.12), hair: L.hair || '#3b2414', tie: L.tie || '#c8452f',
    tunic: L.tunic, tunicTrim: L.tunicTrim || L.tunic, belt: L.belt || '#6b4423', buckle: '#d8b04a', pants: L.pants, cord: '#c0302a',
    fur: L.fur, furDark: L.furDark, muzzle: L.fur ? mixHex(L.fur, '#ffffff', 0.4) : '#fff', nosePink: '#ff8fb0', teeth: '#fffdf0', skinDark: mixHex(sk, '#000000', 0.15),
    ridge: L.ridge || '#3e7a62', hat: L.hat || '#d8b94a', apron: L.apron || '#fff',
    crest: L.crest || '#5a4a8a', hardhat: L.hardhat || '#e8c030', helmet: L.helmet || '#2f7a84', visor: '#1a2830', brass: '#c89a48', brassDark: '#8a6428',
  };
  const waistY = ty - 0.06;
  const paint = (p, m, col) => {
    // LBA2 robe: the lower robe reads darker than the top
    if ((L.outfit === 'robe2' || L.outfit === 'tw' || L.outfit === 'lba') && m === 'tunic' && p.y < waistY) col.multiplyScalar(0.8 + 0.12 * Math.min(1, p.y / waistY));
    if (m === 'fur' && L.furDark && p.y > Hc[1] + 0.1 * hs) col.lerp(new THREE.Color(L.furDark), Math.min(1, (p.y - Hc[1] - 0.1) * 4));
  };
  const top = B.head.tip[1] + (bunny ? 0.5 : L.hairStyle === 'twinsen' ? 0.34 : 0.2);
  const halfW = L.outfit === 'bell' || L.outfit === 'robe2' || L.outfit === 'tw' || L.outfit === 'lba' ? 0.62 : grobo ? 0.72 : 0.55;
  return {
    prims: P, groups: G, joinK: 0.012, bones: B, chains, colors, paint, hard: ['belt', 'buckle', 'visor', 'brassDark', 'hardhat'],
    bounds: { min: [-halfW, 0.0, -0.55], max: [halfW, top, 0.5] },
    cell: kid || teen ? 0.012 : 0.014,
    face, Hc, hs, hipsY,
  };
}

function mixHex(a, b, t) { return '#' + new THREE.Color(a).lerp(new THREE.Color(b), t).getHexString(); }

// ------------------------------------------------------------------ rigid parts
// Hands: palm, four long fingers and a thumb (hand-bone space, fingers down)
function handDef(L, sx) {
  const kid = !!L.kid, grobo = L.race === 'grobo';
  const k = (kid ? 0.85 : 1.1) * (grobo ? 1.3 : 1) * (L.handS || 1);
  const m = L.race === 'bunny' ? 'fur' : 'skin';
  const P = [];
  const add2 = (o) => P.push({ bone: 'h', mat: m, group: 'h', ...o });
  if (L.handBall) {
    // LBA2: the hands are plain balls
    add2({ type: 'ell', c: [0, -0.045, 0.012], r: [L.handBall, L.handBall, L.handBall] });
    return { key: `handball-${L.handBall}-${L.skin}`, prims: P, groups: { h: 0.01 }, colors: { skin: L.skin || '#f0c49b', fur: L.fur || '#fff' },
      bounds: { min: [-0.1, -0.15, -0.09], max: [0.1, 0.06, 0.11] }, cell: 0.004 };
  }
  add2({ type: 'cone', a: [0, 0.035 * k, 0], b: [0, -0.02 * k, 0.004], r1: 0.022 * k, r2: 0.025 * k });
  add2({ type: 'ell', c: [0, -0.055 * k, 0.008 * k], r: [0.022 * k, 0.048 * k, 0.04 * k] });
  for (let i = 0; i < 4; i++) {
    const z = (-0.022 + i * 0.0145) * k;
    const len = (0.07 - Math.abs(i - 1.4) * 0.008) * k;
    add2({ type: 'cone', a: [0, -0.09 * k, z], b: [-sx * 0.012 * k, -0.09 * k - len, z + 0.006], r1: 0.0105 * k, r2: 0.009 * k });
  }
  add2({ type: 'cone', a: [-sx * 0.01 * k, -0.035 * k, 0.03 * k], b: [-sx * 0.03 * k, -0.075 * k, 0.055 * k], r1: 0.013 * k, r2: 0.011 * k });
  return {
    key: `hand-${L.race}-${kid}-${sx}-${L.skin || L.fur}-${L.handS || 1}`, prims: P, groups: { h: 0.012 }, colors: { skin: L.skin || '#f0c49b', fur: L.fur || '#fff' },
    bounds: { min: [-0.06 * k, -0.2 * k, -0.05 * k], max: [0.06 * k, 0.06 * k, 0.09 * k] }, cell: 0.0035,
  };
}
// Shoes: rounded clogs for Quetches, long feet for Rabbibunnies, round stumps for Grobos
function shoeDef(L) {
  const kid = !!L.kid, k = kid ? 0.85 : 1;
  const P = [];
  const s = (o) => P.push({ bone: 'f', mat: 'shoe', group: 'f', cutBelow: -0.099, ...o });
  if (L.race === 'bunny') {
    s({ type: 'ell', c: [0, -0.06, 0.08], r: [0.055, 0.04, 0.16] });
    s({ type: 'ell', c: [0, -0.04, -0.02], r: [0.05, 0.06, 0.06] });
  } else if (L.race === 'grobo') {
    s({ type: 'cone', a: [0, 0.06, 0], b: [0, -0.06, 0.01], r1: 0.085, r2: 0.1 });
    for (let i = -1; i <= 1; i++) P.push({ type: 'ell', c: [i * 0.045, -0.075, 0.095], r: [0.022, 0.02, 0.015], bone: 'f', mat: 'nail', group: 'n' });
  } else if (L.slippers) {
    // LBA2 Twinsen's slippers: low, long, the toe narrows to a slightly upturned point
    s({ type: 'ell', c: [0, -0.07, 0.05 * k], r: [0.062 * k, 0.034, 0.13 * k] });
    s({ type: 'cone', a: [0, -0.07, 0.12 * k], b: [0, -0.058, 0.215 * k], r1: 0.045 * k, r2: 0.012 * k });
    s({ type: 'ell', c: [0, -0.065, -0.035], r: [0.055 * k, 0.04, 0.06] });
    P.push({ type: 'cone', a: [0, 0.06, 0], b: [0, -0.04, 0.01], r1: 0.04 * k, r2: 0.046 * k, bone: 'f', mat: 'sock', group: 'f' });
  } else if (L.shoeBall) {
    // the classic render's shoes: big round domes, a little longer than wide, flat underneath
    const q = k * (L.shoeS || 1);
    s({ type: 'ell', c: [0, -0.04, 0.055 * q], r: [0.075 * q, 0.062 * q, 0.11 * q] });
    P.push({ type: 'cone', a: [0, 0.06, 0], b: [0, -0.02, 0.01], r1: 0.04 * k, r2: 0.048 * k, bone: 'f', mat: 'sock', group: 'f' });
  } else if (L.shoeToe) {
    // rounded shoe with a clear toe and direction: a full rounded toe box, a lower vamp, a heel
    const q = k * (L.shoeS || 1);
    s({ type: 'ell', c: [0, -0.055, 0.05 * q], r: [0.066 * q, 0.05, 0.13 * q] });
    s({ type: 'ell', c: [0, -0.05, 0.15 * q], r: [0.07 * q, 0.052, 0.07 * q] });
    s({ type: 'ell', c: [0, -0.055, -0.04 * q], r: [0.058 * q, 0.05, 0.058 * q] });
    P.push({ type: 'cone', a: [0, 0.06, 0], b: [0, -0.02, 0.01], r1: 0.04 * k, r2: 0.048 * k, bone: 'f', mat: 'sock', group: 'f' });
  } else {
    s({ type: 'ell', c: [0, -0.05, 0.045 * k], r: [0.07 * k, 0.055, 0.125 * k] });
    s({ type: 'ell', c: [0, -0.042, 0.13 * k], r: [0.074 * k, 0.06, 0.075 * k] });
    s({ type: 'ell', c: [0, -0.05, -0.035], r: [0.058 * k, 0.05, 0.06] });
    P.push({ type: 'cone', a: [0, 0.06, 0], b: [0, -0.02, 0.01], r1: 0.042 * k, r2: 0.05 * k, bone: 'f', mat: 'sock', group: 'f' });
  }
  return {
    key: `shoe-${L.race}-${kid}-${L.shoes}-${!!L.slippers}-${L.shoeToe ? 't' + (L.shoeS || 1) : ''}${L.shoeBall ? 'b' + (L.shoeS || 1) : ''}`, prims: P, groups: { f: 0.03, n: 0 }, colors: { shoe: L.shoes || '#6b4423', sock: L.pants || '#e8dcc0', nail: '#f4f0e0' },
    paint: (p, m, col) => { if (m === 'shoe' && p.y < -0.085) col.multiplyScalar(0.55); },
    bounds: { min: [-0.13, -0.11, -0.13], max: [0.13, 0.08, 0.3] }, cell: 0.0055,
  };
}
const rigidMat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.75 });
function rigid(def, parent, pos = [0, 0, 0]) {
  const m = new THREE.Mesh(sculptRigid(def), rigidMat);
  m.position.set(...pos);
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

// ------------------------------------------------------------------ eyes & mouth
const matWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 });
const matPupil = new THREE.MeshStandardMaterial({ color: '#101014', roughness: 0.2 });
const matHi = new THREE.MeshBasicMaterial({ color: '#ffffff' });
const matMouth = new THREE.MeshStandardMaterial({ color: '#5a1a14', roughness: 0.6 });
function addFace(def, bones, L) {
  const F = def.face, head = bones.head, hp = def.bones.head.pos, Hc = def.Hc;
  const eyes = [];
  for (const sx of [1, -1]) {
    const g = new THREE.Group();
    g.position.set(sx * F.eyeX, Hc[1] - hp[1] + F.eyeY, Hc[2] - hp[2] + F.eyeZ);
    const r = F.eyeR;
    const w = new THREE.Mesh(new THREE.SphereGeometry(r, 16, 12), L.eyeWhite ? new THREE.MeshStandardMaterial({ color: L.eyeWhite, roughness: 0.35 }) : matWhite);
    w.scale.set(1, 1.12 * (L.eyeOval || 1), 0.78);
    g.add(w);
    const iris = new THREE.Mesh(new THREE.SphereGeometry(r * 0.5, 12, 8), new THREE.MeshStandardMaterial({ color: L.eyes || '#3a2a1a', roughness: 0.25 }));
    iris.position.set(-sx * r * 0.12 + sx * r * (L.lookOut || 0), -r * 0.02 + r * (L.lookUp || 0), r * 0.58);
    iris.scale.set(1, 1.1, 0.45);
    g.add(iris);
    const pupil = new THREE.Mesh(new THREE.SphereGeometry(r * 0.27, 10, 6), matPupil);
    pupil.position.set(-sx * r * 0.12 + sx * r * (L.lookOut || 0), -r * 0.02 + r * (L.lookUp || 0), r * 0.7);
    pupil.scale.set(1, 1.1, 0.4);
    g.add(pupil);
    const hi = new THREE.Mesh(new THREE.SphereGeometry(r * 0.1, 6, 4), matHi);
    hi.position.set(-sx * r * 0.12 + r * 0.16, r * 0.2, r * 0.74);
    g.add(hi);
    // thin upper lid rim gives the eye a shape without making it sleepy
    const lid = new THREE.Mesh(new THREE.SphereGeometry(r * 1.08, 16, 6, 0, Math.PI * 2, 0, Math.PI * 0.26), new THREE.MeshStandardMaterial({ color: L.skin || L.fur || '#f0c49b', roughness: 0.7 }));
    lid.scale.set(1.02, 1.14, 0.84);
    lid.rotation.x = 0.4;
    if (!L.noLid) g.add(lid);
    if (L.lashes) {
      const l = new THREE.Mesh(new THREE.TorusGeometry(r * 1.02, r * 0.1, 4, 12, Math.PI), matPupil);
      l.position.z = r * 0.2; l.rotation.x = -0.4; l.scale.set(1, 1.1, 1);
      g.add(l);
    }
    head.add(g);
    eyes.push(g);
    if (L.noBrow) continue;
    const brow = new THREE.Mesh(new THREE.CapsuleGeometry(0.009 * def.hs * (L.brow || 1), 0.05 * def.hs, 2, 6), new THREE.MeshStandardMaterial({ color: L.hair || L.furDark || '#3a2a1a', roughness: 0.9 }));
    brow.rotation.z = Math.PI / 2 - sx * (L.browFlat ? -0.05 : L.brow ? 0.08 : 0.2);
    brow.position.set(sx * F.eyeX * 1.05, Hc[1] - hp[1] + F.eyeY + F.eyeR * 1.55, Hc[2] - hp[2] + F.eyeZ + 0.004);
    head.add(brow);
  }
  // mouth: Twinsen's little open "o", a gentle smile for others
  const my = Hc[1] - hp[1] + F.mouthY, mz = Hc[2] - hp[2] + F.mouthZ;
  if (L.mouth === 'open') {
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.022 * def.hs * (L.mouthS || 1), 12, 8), L.mouthDark ? new THREE.MeshStandardMaterial({ color: L.mouthDark, roughness: 0.7 }) : matMouth);
    m.scale.set(1.25, L.mouthS ? 0.5 : 0.62, L.mouthS ? 0.18 : 0.35);
    m.position.set(0, my, mz);
    head.add(m);
  } else if (L.mouth === 'wide') {
    // the classic render: a wide open mouth — flat along the top, round underneath, dark inside — with a thin
    // lower lip; about as wide as the two eyes together
    const w = 0.05 * def.hs * (L.mouthW || 1);
    const m = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), new THREE.MeshStandardMaterial({ color: L.mouthDark || '#2a0e08', roughness: 0.8, side: THREE.DoubleSide }));
    m.scale.set(w, w * (L.mouthH || 0.6), w * 0.32);
    m.position.set(0, my, mz - 0.004);
    head.add(m);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(1, 0.085, 6, 24, Math.PI), new THREE.MeshStandardMaterial({ color: L.lip || '#d07a48', roughness: 0.7 }));
    lip.rotation.z = Math.PI; lip.scale.set(w * 1.02, w * ((L.mouthH || 0.6) + 0.02), w * 0.5);
    lip.position.set(0, my, mz - 0.002);
    head.add(lip);
  } else if (L.mouth === 'grin') {
    // an open, friendly smile: a dark half-moon with the corners turned up
    const m = new THREE.Mesh(new THREE.SphereGeometry(0.03 * def.hs, 16, 10, 0, Math.PI * 2, Math.PI * 0.5, Math.PI * 0.5), matMouth);
    m.scale.set(1.45, 0.95, 0.4);
    m.position.set(0, my + 0.012 * def.hs, mz + 0.002);
    head.add(m);
    const lip = new THREE.Mesh(new THREE.TorusGeometry(0.034 * def.hs, 0.0045, 6, 16, Math.PI), new THREE.MeshStandardMaterial({ color: '#c8705a', roughness: 0.6 }));
    lip.rotation.set(0, 0, Math.PI); lip.scale.set(1.28, 0.85, 1);
    lip.position.set(0, my + 0.012 * def.hs, mz + 0.004);
    head.add(lip);
  } else if (L.mouth === 'line') {
    // a straight, slightly downturned mouth: calm and grown-up
    const m = new THREE.Mesh(new THREE.CapsuleGeometry(0.0065, 0.042 * def.hs, 2, 6), matMouth);
    m.rotation.z = Math.PI / 2;
    m.position.set(0, my, mz + 0.004);
    head.add(m);
  } else if (L.race !== 'grobo') {
    const m = new THREE.Mesh(new THREE.TorusGeometry(0.024 * def.hs, 0.005, 6, 12, Math.PI * 0.8), matMouth);
    m.rotation.set(-0.3, 0, Math.PI * 1.1);
    m.position.set(0, my, mz);
    head.add(m);
  }
  if (L.glasses) {
    const gm = new THREE.MeshStandardMaterial({ color: '#2a2a2a', metalness: 0.5, roughness: 0.4 });
    for (const sx of [1, -1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(F.eyeR * 1.35, 0.005, 6, 16), gm);
      ring.position.set(sx * F.eyeX, Hc[1] - hp[1] + F.eyeY, Hc[2] - hp[2] + F.eyeZ + 0.03);
      head.add(ring);
    }
  }
  if (L.goggles) {
    // engineer's goggles pushed up on the forehead: brass rims, dark lenses, a strap
    const brass = new THREE.MeshStandardMaterial({ color: '#c89a48', metalness: 0.6, roughness: 0.35 });
    const lens = new THREE.MeshStandardMaterial({ color: '#203840', metalness: 0.3, roughness: 0.15 });
    const gy = Hc[1] - hp[1] + 0.13 * def.hs, gz = Hc[2] - hp[2] + 0.085 * def.hs;
    for (const sx of [1, -1]) {
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.03, 0.009, 8, 18), brass);
      ring.position.set(sx * 0.042, gy, gz); ring.rotation.x = -0.5; head.add(ring);
      const l = new THREE.Mesh(new THREE.CircleGeometry(0.028, 16), lens);
      l.position.set(sx * 0.042, gy, gz + 0.004); l.rotation.x = -0.5; head.add(l);
    }
    const strap = new THREE.Mesh(new THREE.TorusGeometry(0.118 * def.hs, 0.008, 6, 28), new THREE.MeshStandardMaterial({ color: '#3a2a20', roughness: 0.8 }));
    strap.position.set(0, gy - 0.005, Hc[2] - hp[2] - 0.01); strap.rotation.x = Math.PI / 2 - 0.45; strap.scale.set(1, 1.12, 1); head.add(strap);
  }
  return eyes;
}

function addMedallion(def, bones, L = {}) {
  const torso = bones.torso, tp = def.bones.torso.pos;
  const gold = new THREE.MeshStandardMaterial({ color: '#e0b030', metalness: 0.65, roughness: 0.35 });
  const g = new THREE.Group();
  const my = L.medalY ?? (L.chain ? 0.3 : 0.35);
  // rest it on the chest: march the body's distance field from the front to the cloth surface
  const sdf = makeSDF(def.prims, def.groups, def.joinK);
  const surfZ = (y, x = 0) => { for (let z = 0.4; z > -0.1; z -= 0.004) if (sdf(x, tp[1] + y, z) < 0) return z; return 0.18; };
  const mz = surfZ(my) + 0.009;
  g.position.set(0, my, mz);
  g.rotation.x = -0.2;
  const R0 = L.medalR ?? (L.chain ? 0.06 : 0.045);
  const disc = new THREE.Mesh(new THREE.CylinderGeometry(R0, R0, 0.012, L.medalSides || 24), gold);
  disc.rotation.x = Math.PI / 2;
  g.add(disc);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(R0 - 0.002, 0.0055, 6, 24), gold);
  rim.position.z = 0.006;
  g.add(rim);
  const sym = new THREE.Mesh(new THREE.TorusGeometry(R0 * 0.45, 0.005, 6, 16, Math.PI * 1.5), gold);
  sym.position.z = 0.007;
  g.add(sym);
  torso.add(g);
  // red cord: tube around the neck down to the medal, in torso space
  const ny = def.bones.neck.pos[1] - tp[1];
  const yb = (L.medalY ?? (L.chain ? 0.3 : 0.35)) + (L.medalR ?? 0.045) * 0.7;
  // the strap runs over the cloth: each point is pushed out to the surface along its direction from the neck
  const zr = (y) => surfZ(y) + 0.006;
  const pts = [[0.012, yb, zr(yb)], [0.045, ny - 0.07, Math.max(0.13, zr(ny - 0.07))], [0.05, ny - 0.03, 0.02], [0.03, ny - 0.02, -0.045], [0, ny - 0.02, -0.055],
    [-0.03, ny - 0.02, -0.045], [-0.05, ny - 0.03, 0.02], [-0.045, ny - 0.07, Math.max(0.13, zr(ny - 0.07))], [-0.012, yb, zr(yb)]].map((p) => new THREE.Vector3(...p));
  const cord = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts), 40, L.chain ? 0.005 : 0.006, 6), L.chain ? gold : new THREE.MeshStandardMaterial({ color: L.cord || '#c0302a', roughness: 0.6 }));
  torso.add(cord);
}

// ------------------------------------------------------------------ public API
// Split a body design into body + arms (sleeves, forearms, cuffs), sculpted separately.
const ARM = /^((arm|cuff)[LR]|brace)/;
function splitArms(def) {
  const B = def.bones;
  const ys = ['shL', 'shR', 'handL', 'handR'].map((b) => B[b].pos[1]);
  const arms = {
    ...def, key: def.key + '#arms',
    prims: def.prims.filter((p) => p.sub || ARM.test(p.group)),
    cell: def.prims.some((p) => p.type === 'bell') ? def.cell * 0.7 : def.cell,
    // a sleeve moves with its own arm only: blending its top with the torso stretches the cloth into streaks
    // when the arm is raised (the top of a big sleeve sits close to the neck)
    chains: { ...def.chains, shL: ['shL', 'elL'], shR: ['shR', 'elR'] },
    bounds: { min: [def.bounds.min[0], Math.max(0, Math.min(...ys) - 0.14), def.bounds.min[2]], max: [def.bounds.max[0], Math.max(...ys) + 0.16, def.bounds.max[2]] },
  };
  return { ...def, prims: def.prims.filter((p) => p.sub || !ARM.test(p.group)), arms };
}

const defs = {};
export function createCharacter(lookName, overrides = {}) {
  const lip2412 = lipOf(overrides);   // (BEARDS-2412: this person's own moustache)
  if (CLOTHES177.on && C177[lookName] && !Object.keys(overrides).length) overrides = C177[lookName];   // (CLOTHES-177: the look's own wearer)
  const L = { ...(LOOKS[lookName] || LOOKS.twinsen), ...overrides };
  const polyName = 'poly' in L ? L.poly : lookName; // (every look has a Blender model unless poly: null)
  const poly = polyName && POLY[polyName];
  // DRESS-1: a change of colours only gives a poly model the same body: the base look's skeleton, its own recoloured mesh
  const onlyColours = poly && Object.keys(overrides).every((k) => DRESS_ROLES.includes(k));
  const key = lookName + JSON.stringify(onlyColours ? {} : overrides);
  const def = defs[key] ??= splitArms({ ...design(onlyColours ? { ...(LOOKS[lookName] || LOOKS.twinsen) } : L), key });
  const recolor = onlyColours && Object.keys(overrides).length ? dressMap(LOOKS[lookName] || LOOKS.twinsen, overrides) : null;
  // (CLOTHES-177: a changed look's recoloured model reads its materials (CHARS-168 classify) from the colours it was baked in,
  //  not the new ones; so do the look-alikes' shapes, twins2312.js: Dunya's was baked in a gold that reads as brass; every other look as before,
  //  but for the people cloth2312.js names)
  const baked = recolor && ((CLOTHES177.on && C177[lookName]) || TWIN_POLYS.includes(lookName)), cloth2312 = !!recolor && !baked && CLOTH2312.worn.has(overrides);
  if (poly) { const r = polyCharacter({ ...L, poly: polyName, recolor, lip2412, ...(baked || cloth2312 ? { bakedLook: LOOKS[lookName], cloth2312 } : {}) }, def, poly); r.faceKind = polyName.split('_')[0]; if (BARE2312.has(polyName)) r.standIn = polyName; return r; }   // (FACE-ACT: the face's own versions of the expressions, rig.js FACES_BY)
  const { mesh, bones } = buildSculpted(def);
  const root = new THREE.Group();
  root.add(mesh);
  // the arms are a second skinned surface on the same skeleton: a sleeve that touches the robe at rest
  // would otherwise be fused into it and tear the robe open (stretched strips) when the arm swings
  const arms = new THREE.SkinnedMesh(buildSculpted(def.arms).mesh.geometry, mesh.material);
  arms.frustumCulled = false;
  mesh.add(arms);
  arms.bind(mesh.skeleton, mesh.bindMatrix);
  const eyes = addFace(def, bones, L);
  if (L.medallion) addMedallion(def, bones, L);
  for (const [s, sx] of [['L', 1], ['R', -1]]) {
    rigid(handDef(L, sx), bones['hand' + s]);
    rigid(shoeDef(L), bones['foot' + s]);
  }
  const rig = finishRig(L, def, root, mesh, bones, eyes);
  if (POLY_RETRY && polyName) rig.standIn = polyName;   // (POLY-RETRY: the stand-in for a model not loaded (yet): Game rebodyLate)
  return rig;
}

function finishRig(L, def, root, mesh, bones, eyes) {
  const tailSegs = Object.keys(bones).filter((k) => /^tail\d/.test(k)).sort().map((k) => bones[k]);
  const tail = tailSegs.length ? Object.assign(bones.tail0, { segs: tailSegs }) : null;
  const j = {
    body: bones.body, hips: bones.hips, torso: bones.torso, neck: bones.neck, head: bones.head, tail, eyes,
    armL: { sh: bones.shL, el: bones.elL, hand: bones.handL }, armR: { sh: bones.shR, el: bones.elR, hand: bones.handR },
    legL: { hip: bones.hipL, knee: bones.kneeL, foot: bones.footL }, legR: { hip: bones.hipR, knee: bones.kneeR, foot: bones.footR },
    skirt: { F: bones.skirtF, B: bones.skirtB, L: bones.skirtL, R: bones.skirtR },
    ears: bones.earL ? { L: bones.earL, R: bones.earR } : null,                                    // (a Grobo's: Baldino)
    trunk: bones.trunk0 ? Object.keys(bones).filter((k) => /^trunk\d/.test(k)).sort().map((k) => bones[k]) : null,
    wings: bones.wingL ? { L: bones.wingL, R: bones.wingR } : null,   // (POPULATION: a Mosquibee's)
  };
  const rig = new Rig(root, j);
  rig.mesh = mesh;
  rig.height = def.bones.head.tip[1];
  if (L.armSpread != null) rig.armSpread = L.armSpread;
  if (L.outfit === 'lba') rig.capeArms = true;   // (JUMP-CAPE: the cape's sides are tied to the arms: rig.js keeps them in)
  // his own timing where the original's clips give it (Baldino, ANIM.HQR 715/717/718: SRC-2)
  if (L.walkCycle) rig.walkCycle = L.walkCycle;
  if (L.idlePeriod) rig.idlePeriod = L.idlePeriod;
  if (L.talkStyle) rig.talkStyle = L.talkStyle;
  // the robe below the belt (Twinsen) or the outfit's legs (Zoé) are carried by the legs: strides need no limit
  if (L.outfit === 'lba' || L.outfit === 'gown') rig.legCloth = true;
  if (L.outfit === 'lba' || L.race === 'esmer' || L.longCoat) rig.robeLegs = true; // (one robe, or an Esmer's capsule, over both legs: a shorter stride)
  rig.bell = L.outfit === 'bell';
  root.scale.setScalar(L.height ? (L.kid ? L.height / 0.78 : L.height) : 1);   // (a teen look is drawn at full scale: height 1)
  if (L.girth) { root.scale.x *= L.girth; root.scale.z *= L.girth; }   // (ORDER-103: fuller across)
  if (L.girth512) rig.girth512 = L.girth512;   // (GIRTH512: the fullness in the model, not the root: the body's contact circle as before, actors.js contactRadius)
  return rig;
}

// ------------------------------------------------------------------ polygon models (made in Blender)
// A look with `poly: name` uses assets/poly/<name>.json (tools/blender/*.py): unindexed triangles with
// normals, vertex colours and skin weights by bone name, rigged to the same skeleton as the sculpted body
// so every animation drives it; eyes are separate small meshes on the head (they blink).
const POLY = {};
const polyGeo = {};
function polyColors(list, rec = null) {
  const out = new Float32Array(list.length), c = new THREE.Color(), seen = new Map();
  for (let i = 0; i < list.length; i += 3) {
    const k = (list[i] << 16) | (list[i + 1] << 8) | list[i + 2];
    if (!seen.has(k)) {
      const [r, g, b] = rec ? dressColour(rec, [list[i], list[i + 1], list[i + 2]]) : [list[i], list[i + 1], list[i + 2]];
      c.setRGB(r / 255, g / 255, b / 255, THREE.SRGBColorSpace); seen.set(k, [c.r, c.g, c.b]);
    }
    out.set(seen.get(k), i);
  }
  return out;
}

// ------------------------------------------------------------------ DRESS-1: no two people the same
// (the user, 6.11: "there are duplicate characters in Citadel, and I suppose elsewhere too: make sure no character is
//  a copy of another"). 147 people share 51 models. The models' colours are baked per vertex from their look's colour
// roles (tools/blender/cast_poly.py), so a person who shares a model gets their own clothes and hair here: every vertex
// whose colour is a clothing role's (or a shade of it: the baked darker folds) is mapped to that role's new colour.
// Skin, fur, eyes and the rest keep theirs: the same kind of person in other clothes, never another person's look.
export const DRESS_ROLES = ['tunic', 'tunicTrim', 'pants', 'belt', 'apron', 'hat', 'collarColor', 'buckle', 'hair', 'beard', 'shoes', 'helmet', 'hardhat', 'tie', 'pouch', 'pack', 'cord', 'roll', 'wizHat', 'pompom', 'emblem', 'visor', 'helmetQ', 'crest'];
const hex3 = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
function dressMap(base, over) {
  const keep = Object.entries(base).filter(([k, v]) => k !== 'eyes' && typeof v === 'string' && /^#[0-9a-f]{6}$/i.test(v) && !DRESS_ROLES.includes(k))   /* (the eyes are their own meshes) */.map(([, v]) => hex3(v));
  const pairs = [];
  for (const k of DRESS_ROLES) {
    if (!over[k] || typeof base[k] !== 'string' || !/^#[0-9a-f]{6}$/i.test(base[k]) || over[k].toLowerCase() === base[k].toLowerCase()) continue;
    const from = hex3(base[k]);
    if (keep.some((q) => q[0] === from[0] && q[1] === from[1] && q[2] === from[2])) continue;   // (shoes the colour of the fur: the fur stays)
    pairs.push({ from, to: hex3(over[k]) });
  }
  return { pairs, keep, key: '~' + pairs.map((p) => p.to.join('.')).join('|') };
}
// how far a baked colour is from being `k` times a role's colour (a shade of it), and that k
function shadeOf(c, b) {
  const k = (c[0] + c[1] + c[2] + 1) / (b[0] + b[1] + b[2] + 1);
  const e = Math.hypot(c[0] - b[0] * k, c[1] - b[1] * k, c[2] - b[2] * k);
  return { k, e };
}
function dressColour(rec, c) {
  let best = null;
  for (const p of rec.pairs) {
    const s = shadeOf(c, p.from);
    if (s.k < 0.55 || s.k > 1.3 || s.e > 9) continue;
    if (!best || s.e + Math.abs(1 - s.k) * 4 < best.s.e + Math.abs(1 - best.s.k) * 4) best = { p, s };
  }
  if (!best) return c;
  // a kept colour (skin, fur, eyes) that matches as well or better wins: never recolour a face
  for (const q of rec.keep) { const s = shadeOf(c, q); if (s.k >= 0.55 && s.k <= 1.3 && s.e + Math.abs(1 - s.k) * 4 <= best.s.e + Math.abs(1 - best.s.k) * 4) return c; }
  return best.p.to.map((v) => Math.max(0, Math.min(255, Math.round(v * best.s.k))));
}
// the n-th other dress of a look (n ≥ 1): its clothing hues turned round the colour wheel by the golden angle and its
// shades stepped, grey cloth tinted; hair from natural colours. The same n gives the same dress on every load.
const TRIMS = ['tunicTrim', 'belt', 'buckle', 'collarColor', 'emblem', 'cord'];
const HAIRS = ['#2a1a12', '#5a3a1a', '#8a4a20', '#c89a50', '#9a9a98', '#e8e2d8', '#3a2a2a', '#6a4a2a'];
const CREW_HATS = ['#e8c030', '#eeece4', '#c8402a', '#e8c030', '#eeece4'];   // (P127: the crew's hard hats, yellow, white or red)
export function dressVariant(lookName, n) {
  // (CLOTHES-177: turned from the new colours; trousers that are not the dress's own cloth stay the look's new everyday ones,
  //  denim or grey: turned round the wheel, blue trousers came out maroon. To turn the other dresses from the old colours as
  //  before, while the wearers keep C177: `const c177 = false`)
  const c177 = CLOTHES177.on && C177[lookName] && LOOKS[lookName];
  const base = c177 ? { ...LOOKS[lookName], ...C177[lookName] } : LOOKS[lookName];
  if (!base || !n) return {};
  const out = {}, c = new THREE.Color(), hsl = {};
  const turn = (n * 0.382) % 1, light = [1, 0.78, 1.18, 0.9, 1.08][n % 5];
  for (const k of DRESS_ROLES) {
    const v = base[k];
    if (typeof v !== 'string' || !/^#[0-9a-f]{6}$/i.test(v)) continue;
    if (k === 'hair' || k === 'beard') { out[k] = HAIRS[(HAIRS.indexOf(v) + 1 + n * 3) % HAIRS.length]; continue; }
    if (base.crew && k === 'hardhat') { out[k] = CREW_HATS[n % CREW_HATS.length]; continue; }
    if (c177 && k === 'pants' && base.pants !== base.tunic) { out[k] = v; continue; }
    c.set(v).getHSL(hsl, THREE.SRGBColorSpace);
    if (base.crew) {
      // P127: the Joint Project's crew stay in their orange-yellow overalls (a turn round the wheel made blue and teal ones:
      // the colour that read as Twinsen); each dress a little warmer or more golden, a little lighter or darker (half the
      // other looks' steps: a full step down turned the orange to khaki)
      c.setHSL(hsl.h + (((n * 0.618) % 1) - 0.5) * 0.05, hsl.s, Math.max(0.06, Math.min(0.88, hsl.l * (1 + (light - 1) * 0.5))), THREE.SRGBColorSpace);
      out[k] = '#' + c.getHexString();
      continue;
    }
    // gold and cream trim (braid, a belt, a buckle) stays: turned round the wheel it came out as neon cyan and pink
    if (TRIMS.includes(k) && hsl.h > 0.07 && hsl.h < 0.19 && hsl.l > 0.45) { out[k] = v; continue; }
    const s = hsl.s < 0.12 ? (hsl.l > 0.85 || hsl.l < 0.1 ? hsl.s : 0.28) : Math.min(0.7, hsl.s * 0.9);   // (white and black stay; greys take a tint; no brighter than the cast's own cloth)
    c.setHSL((hsl.h + turn) % 1, s, Math.max(0.06, Math.min(0.88, hsl.l * light)), THREE.SRGBColorSpace);
    out[k] = '#' + c.getHexString();
  }
  return out;
}

// P151 (the user, 27.11: "a character's face sank into his head for a moment" — in a talk on the pier): the face's parts —
// the eyes, the talking mouth, each a small rigid mesh on its bone — must move with the skin they sit on. On the Esmers'
// capsule (Nara, the keepers, Xil, the clerks, Oku, the council's chair) the face lies below the head bone, on skin weighted
// 93 % to the torso, while the eyes, the mouth, the nose and the ears go with the head: an expression's nod (FACE-2:
// concerned, 0.2 rad) or a talk's took the whole face back into the capsule. Here, once per model, the skin round the face's
// parts (within FACE_SKIN_R of an eye's or the mouth's pivot, fading out from half of it) is weighted to the parts' own bone:
// the face and the skin under it move as one, the capsule bending below it. A model whose face skin is on that bone already
// (every head but the Esmers') is not changed — Twinsen's and Zoé's included.
// Only skin shared with the bones the head hangs from (the neck, the torso, the hips) is taken: a Grobo's trunk, an ear, a
// ponytail keep their own swing.
const FACE_SKIN_R = 0.13, FACE_SKIN_UP = ['neck', 'torso', 'hips', 'body'];
function faceSkin(P) {
  if (P._faceSkin !== undefined) return P._faceSkin;
  // (the mouth's shapes share one place: each place once; and a box round them all first, for this runs over every model at the start)
  const anchors = [...(P.eyes || []), ...(P.mouths || [])].map((e) => ({ p: e.pivot, b: P.bones.indexOf(e.bone) })).filter((a, i, A) => a.b >= 0 && A.findIndex((o) => o.b === a.b && o.p[0] === a.p[0] && o.p[1] === a.p[1] && o.p[2] === a.p[2]) === i);
  const [x0, y0, z0] = [0, 1, 2].map((i) => Math.min(...anchors.map((a) => a.p[i])) - FACE_SKIN_R * 1.001), [x1, y1, z1] = [0, 1, 2].map((i) => Math.max(...anchors.map((a) => a.p[i])) + FACE_SKIN_R * 1.001);
  const up = new Set(FACE_SKIN_UP.map((n) => P.bones.indexOf(n)).filter((i) => i >= 0));
  let si = null, sw = null, n = 0;
  const pos = P.pos;
  if (anchors.length) for (let v = 0, nv = pos.length / 3; v < nv; v++) {
    const x = pos[v * 3], y = pos[v * 3 + 1], z = pos[v * 3 + 2]; if (y < y0 || y > y1 || z < z0 || z > z1 || x < x0 || x > x1) continue;
    let k = 0, b = -1;
    for (const a of anchors) {
      const dx = x - a.p[0], dy = y - a.p[1], dz = z - a.p[2]; if (dx * dx + dy * dy + dz * dz > FACE_SKIN_R * FACE_SKIN_R * 1.001) continue;   // (most of the body: far)
      const d = Math.hypot(dx, dy, dz);
      const kk = d >= FACE_SKIN_R ? 0 : d <= FACE_SKIN_R * 0.5 ? 1 : (FACE_SKIN_R - d) / (FACE_SKIN_R * 0.5);
      if (kk > k) { k = kk; b = a.b; }
    }
    if (k <= 0) continue;
    let wb = 0, other = false;
    for (let q = 0; q < 4; q++) { const bi = (si || P.si)[v * 4 + q], w = (sw || P.sw)[v * 4 + q]; if (bi === b) wb += w; else if (w > 0 && !up.has(bi)) other = true; }
    if (wb > 0.999 || other || P.fsKeep?.has(v)) continue;   // (CHARS-276: a Franco's collar stays the body's)
    if (!si) { si = P.si.slice(); sw = P.sw.slice(); }
    const W = new Map();
    for (let q = 0; q < 4; q++) { const w = sw[v * 4 + q]; if (w > 0) W.set(si[v * 4 + q], (W.get(si[v * 4 + q]) || 0) + w * (1 - k)); }
    W.set(b, (W.get(b) || 0) + k);
    const top = [...W].sort((x, y) => y[1] - x[1]).slice(0, 4), tot = top.reduce((t, [, w]) => t + w, 0);
    for (let q = 0; q < 4; q++) { si[v * 4 + q] = top[q] ? top[q][0] : 0; sw[v * 4 + q] = top[q] ? top[q][1] / tot : 0; }
    n++;
  }
  return (P._faceSkin = si ? { si, sw, n } : null);
}
// CHARS-SOFT 3 (the user 29.11: "plastic"): each model's ambient occlusion, baked in Blender (tools/blender/charlook.py):
// a factor per place in the model's own coordinates (aoP: x, y, z as in pos; aoV: 0-255). A vertex found at such a place
// is darkened by it (under a chin, in an armpit, inside a sleeve, under a brim); one not found (a lock built at runtime, a
// head rebuilt) stays as it was, and no colour in the file is changed (the brows' and the hair's colours are keys).
// ?charsoft=old: none (as CHARS-168).
const aoKey = (x, y, z) => x + ',' + y + ',' + z;
function aoMapOf(J) {
  if (!J?.aoP || !J.aoV) return null;
  const m = new Map(), p = J.aoP, v = J.aoV;
  for (let i = 0; i < v.length; i++) m.set(aoKey(p[3 * i], p[3 * i + 1], p[3 * i + 2]), Math.pow(v[i] / 255, 2.2));   // (a factor as seen: linear)
  return m;
}
function applyAO(geo, P) {
  if (!C168.soft || !(P.aoMap || P.aoAt)) return;
  const c = geo.attributes.color.array, pos = P.pos, F = P.packed && (P.aoAt ??= aoAt2312(P));   // (CHARROUND-2312: looked up once a model, not once a dress)
  for (let v = 0, n = pos.length / 3; v < n; v++) {
    const f = F ? F[v] : P.aoMap.get(aoKey(pos[3 * v], pos[3 * v + 1], pos[3 * v + 2]));
    if (F ? f !== 1 : f !== undefined) { c[3 * v] *= f; c[3 * v + 1] *= f; c[3 * v + 2] *= f; }
  }
}
// CHARROUND-2312 (?charround2312=old-pack): a model as it is kept once its steps are done. What the file's text gives is a list of
// eight-byte numbers for each thing; kept as they go to the graphics card instead (a colour or a bone one byte, a weight or a
// normal four; the places stay eight, the dresses' and the faces' steps compare them), and the occlusion as one factor a corner,
// found once, instead of a table by the places' text that every dress of the model searched again. The bodies built from it are the
// same to the byte (tests/pack2312.mjs); it pays for the fifteen look-alikes' models at the start.
const PACK2312 = !/(^|,)old(-pack)?(,|$)/.test(S2312.q);
const KEPT2312 = new WeakSet();   // (the lists a kept model holds)
const BARE2312 = new Map();   // (a look-alike's shape made while the model its hat is taken from had not come: as it stood then; lateModel puts the hat on)
function pack2312(P, n) {
  if (hatless(n, POLY)) { BARE2312.set(n, { ...P }); return P; }
  if (!PACK2312 || !P?.si || P.packed || HATS[n]) return P;   // (a hat's model is read once more by whoever takes the hat over)
  const F = faceSkin(P); if (F) { F.si = Uint8Array.from(F.si); F.sw = new Float32Array(F.sw); }   // (worked out from the file's own weights)
  // (what the steps left in the form it is kept in is kept as it is, unless another model has it already: no list belongs to two)
  const keep = (a, T) => (a instanceof T && !KEPT2312.has(a) ? (KEPT2312.add(a), a) : new T(a));
  P.pos = keep(P.pos, Float64Array); P.nrm = keep(P.nrm, Float32Array); P.col = keep(P.col, Uint8Array); P.si = keep(P.si, Uint8Array); P.sw = keep(P.sw, Float32Array);
  delete P.aoP; delete P.aoV; delete P.own; P.packed = true;
  return P;
}
function aoAt2312(P) {
  const p = P.pos, A = new Float64Array(p.length / 3).fill(1), at = new Map();   // (about six corners meet at a place: its text is made once)
  for (let v = 0; v < A.length; v++) {
    const x = p[3 * v], y = p[3 * v + 1], z = p[3 * v + 2], h = x * 73856.093 + y * 19349.663 + z * 83492.791, o = at.get(h);
    if (o !== undefined && p[3 * o] === x && p[3 * o + 1] === y && p[3 * o + 2] === z) { A[v] = A[o]; continue; }
    const f = P.aoMap.get(aoKey(x, y, z)); if (f !== undefined) A[v] = f; at.set(h, v);
  }
  P.aoMap = null;
  return A;
}
function polyGeometry(def, P, rec = null, L = null) {
  const names = Object.keys(def.bones);
  const map = P.bones.map((b) => names.indexOf(b));
  const FS = faceSkin(P);
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(P.nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(polyColors(P.col, rec), 3));
  applyAO(geo, P);   // (CHARS-SOFT 3)
  if (P.hollow) hollowTone(geo.attributes.color.array, P);   // (CHARROUND-2312: the inside of a sleeve, a dark tone of its cloth as worn)
  { const si = FS?.si || P.si, to = map.map((i) => Math.max(0, i)), out = new Uint16Array(si.length); for (let i = 0; i < out.length; i++) out[i] = to[si[i]]; geo.setAttribute('skinIndex', new THREE.BufferAttribute(out, 4)); }
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(FS?.sw || P.sw, 4));
  if (C168.on && L) geo.setAttribute('lbaMat', new THREE.BufferAttribute(classify(L.bakedLook || L, P, L.poly), 1));   // (CHARS-168: skin, cloth, fur; CLOTHES-177: by the baked colours)
  geo.computeBoundingSphere();
  return geo;
}
// LBA2's look: each colour is a ramp of shades (near-black → the colour → pale), picked by how much the surface
// faces one fixed light — intensity = clamp(N·L, 0.1, 1), as in the original's shading — instead of scene lighting.
// (a MeshStandardMaterial subclass so clones keep the shader and the hurt flash still works through emissive)
export const LBA_LIGHT = { value: new THREE.Vector3(-0.45, 1, 0.6).normalize() };
export const LBA_LEVEL = { value: 1 };
// GFX-LOOK: a person standing in the sun's shadow (a house's, a stall's) is darkened like the ground round them (×0.62)
// instead of staying fully lit by the fixed ramp light; it reads the sun's hardware-filtered shadow map (renderer.js
// getShadowHW), so it is off with `?oldshadow`
const LBA_SUN_SHADOW = typeof location === 'undefined' || !/[?&]oldshadow\b/.test(location.search);
export class LbaMaterial extends THREE.MeshStandardMaterial {
  constructor(params) {
    super({ vertexColors: true, roughness: 1, metalness: 0, ...params });
    this.csForm = { value: 1 };   // (CHAR-SHARP: this person's form term, 0 for Twinsen and Zoé; a uniform: the same program)
    this.fade240 = { value: 1 };  // (POPIN-240: this person's fade-in level, popin240.js; 1 draws as before; a uniform: the same program)
    if (LS.on) this.defines = { ...this.defines, LS_NO_SUN2: '' };   // (CHARS-168 review: the ramp throws three's lighting away: no second sun, no wet ground in it)
    this.onBeforeCompile = (sh) => {
      sh.uniforms.uLbaLight = LBA_LIGHT;
      sh.uniforms.uLbaLevel = LBA_LEVEL;
      if (POPIN.on) sh.uniforms.uFade240 = this.fade240;
      sh.fragmentShader = sh.fragmentShader
        .replace('#include <common>', `#include <common>
uniform vec3 uLbaLight;
uniform float uLbaLevel;` + (POPIN.on ? `
uniform float uFade240;` : '') + (this.c168 ? RAMP168 : `
vec3 lbaRamp(vec3 base, vec3 n) {
  float t = clamp(dot(n, uLbaLight), 0.1, 1.0);
  vec3 lo = base * 0.12;
  vec3 hi = mix(base * 1.5, vec3(1.0), 0.3); // (the top of a ramp stays the colour's hue: pale blue, not white)
  return (t < 0.6 ? mix(lo, base, t / 0.6) : mix(base, hi, (t - 0.6) / 0.4)) * uLbaLevel;
}`))
        .replace('vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;',
          (LBA_SUN_SHADOW ? `float lbaSun = 1.0;
#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0 && !defined( SHADOWMAP_TYPE_VSM )
lbaSun = getShadowHW( directionalShadowMap[ 0 ], directionalLightShadows[ 0 ].shadowMapSize, directionalLightShadows[ 0 ].shadowIntensity, directionalLightShadows[ 0 ].shadowBias, directionalLightShadows[ 0 ].shadowRadius, vDirectionalShadowCoord[ 0 ] );
#endif
vec3 outgoingLight = mix( 0.62, 1.0, lbaSun ) * lbaRamp(diffuseColor.rgb, inverseTransformDirection(normal, viewMatrix)) + totalEmissiveRadiance;` : 'vec3 outgoingLight = lbaRamp(diffuseColor.rgb, inverseTransformDirection(normal, viewMatrix)) + totalEmissiveRadiance;'));
      // (POPIN-240: a person appearing in sight fades in: an ordered 4x4 dissolve by the level, 1 = every pixel, as before;
      //  ?popin240=old: not in the shader at all)
      if (POPIN.on) sh.fragmentShader = sh.fragmentShader.replace('#include <clipping_planes_fragment>', `#include <clipping_planes_fragment>
if (uFade240 < 1.0) { vec2 q240 = floor(gl_FragCoord.xy); vec2 h240 = floor(q240 * 0.5); float b240 = fract(h240.x * 0.5 + h240.y * h240.y * 0.75) * 0.25 + fract(q240.x * 0.5 + q240.y * q240.y * 0.75); if (b240 >= uFade240) discard; }`);
      if (!this.c168) shaderEyes(sh);   // (CHARROUND-2312: the eyes' own light, by a mark on their corners; nothing else changes)
      if (this.c168) shader168(sh);   // (CHARS-168 ?chars168=new: a polygon model's materials and High's grain: chars168.js)
      LS.charShader(sh);   // (LIGHTING-SPEC ?light=new: the area's level, the lamps and the second sun on the ramp; off, nothing)
      if (this.c168 && CS.on) shaderCS(sh, this);   // (CHAR-SHARP ?charsharp=1: the contour and the form on a polygon person, last: charsharp.js)
    };
    this.customProgramCacheKey = () => (LBA_SUN_SHADOW ? 'lba-ramp-sun' : 'lba-ramp') + (LS.on ? '-ls' : '') + (this.c168 ? '-c168' : '') + (this.c168 && CS.on ? '-cs' : '');
  }
  // (CHARS-168: a clone — a hit flash's own material — keeps the model's materials)
  copy(src) { super.copy(src); this.c168 = !!src.c168; this.csForm = { value: src.csForm ? src.csForm.value : 1 }; this.fade240 = { value: 1 }; if (LS.on) this.defines = { ...this.defines, LS_NO_SUN2: '' }; return this; }   // (three's copy resets the defines: a clone keeps the switch's define, one program as before)
}
const polyEyeMat = new LbaMaterial();
// FACE-1 (P67 phase 4, the user 18.11: "the characters lack even basic facial expressions"): the brows that are part of
// a model's body (Twinsen's and Zoé's: their own colour, on the head, just over the eyes) get three morph targets the rig
// mixes for an expression (rig.js setFace): raised (curious, pleased), drawn down and in (determined, annoyed), the inner
// ends up (concerned). Relative deltas on 48 vertices; every other vertex is zero. Sized by the brows' own span (Zoé's
// head is smaller than his). A model without such brows still gets the eyes' and the mouth's part of an expression.
const BROW_COLS = { twinsen: [0x4a3014, 0x5a3a1e], twinsen_fig: [0x5a3a1e], zoe: [0x5a3a22, 0x3e2616] };   // (FACE-ACT: her brows darker, #3e2616)
// BROWS-613 (the local agent's ORDER-136 follow-up, 7.12): the brows the auto-finder misses, by colour and a band of their
// own: Snuff's lie back along his snout (8 cm behind the eye's middle), Bzizz's reach 16 cm over his eyes, Gleb's 14 cm
// over his and 9 cm out past them. `?brows613=old`: these three keep no moving brows, as before.
const BROWS613 = typeof location === 'undefined' || !/[?&]brows613=old\b/.test(location.search);
if (BROWS613) Object.assign(BROW_COLS, { zmole2: [0x985c2e], zbee1: [0x3e3333], sphero2: [0x732717] });
const BROW_BAND = BROWS613 ? { zmole2: { dz: 0.08 }, zbee1: { dy: 0.17 }, sphero2: { dy: 0.145, x: 0.09 } } : {};
// FACE-1b (the brief: "then extend the proven approach to recurring characters"): the other models' brows found by
// themselves. A model's brows are pieces of their own (cast_poly.py brow_strips: a strip over each eye), often in the
// hair's colour, so colour alone can't tell them from a fringe: the triangles round the brows are joined into pieces by
// shared corners, and the brows are a pair of small pieces (one each side, alike in size and colour) lying wholly in
// the band just over the eyes. Returns their vertex indices, or [] (that model keeps the eyes', the mouth's and the
// gaze's part of an expression).
function autoBrowIdx(P) {
  const E = P.eyes[0].pivot, ex = Math.abs(E[0]), pos = P.pos, col = P.col;
  const eys = P.eyes[0].pos.filter((_, i) => i % 3 === 1), eTop = Math.max(...eys);
  const inBand = (i) => { const dy = pos[i + 1] - E[1]; return dy >= Math.max(0.008, eTop * 0.5) && dy <= 0.095 && Math.abs(pos[i]) <= ex + 0.085 && pos[i + 2] >= E[2] - 0.075; };
  const near = (i) => { const dy = pos[i + 1] - E[1]; return dy > -0.02 && dy < 0.13 && Math.abs(pos[i]) < ex + 0.12 && pos[i + 2] > E[2] - 0.1; };
  const tris = [], parent = [], key = new Map();
  const find = (t) => { while (parent[t] !== t) t = parent[t] = parent[parent[t]]; return t; };
  for (let i = 0; i < pos.length; i += 9) if (near(i) || near(i + 3) || near(i + 6)) { parent.push(tris.length); tris.push(i); }
  tris.forEach((i, t) => {
    for (let q = 0; q < 9; q += 3) {
      const k = `${Math.round(pos[i + q] * 2000)},${Math.round(pos[i + q + 1] * 2000)},${Math.round(pos[i + q + 2] * 2000)},${col[i + q]},${col[i + q + 1]},${col[i + q + 2]}`;
      const o = key.get(k);
      if (o === undefined) key.set(k, t); else { const ra = find(t), rb = find(o); if (ra !== rb) parent[ra] = rb; }
    }
  });
  const comps = new Map();
  tris.forEach((i, t) => { const r = find(t); let c = comps.get(r); if (!c) comps.set(r, (c = { tris: [], ok: true, x: 0 })); c.tris.push(i); });
  const cand = [];
  for (const c of comps.values()) {
    if (c.tris.length < 2 || c.tris.length > 40) continue;
    let ok = true, sx = 0, n = 0;
    for (const i of c.tris) for (let q = 0; q < 9; q += 3) { if (!inBand(i + q)) ok = false; sx += pos[i + q]; n++; }
    if (!ok) continue;
    c.x = sx / n; c.col = (col[c.tris[0]] << 16) | (col[c.tris[0] + 1] << 8) | col[c.tris[0] + 2];
    if (Math.abs(c.x) < ex * 0.3) continue;   // (one side, not across the middle)
    cand.push(c);
  }
  for (const L of cand) for (const R of cand) {
    if (L.x >= 0 || R.x <= 0 || L.col !== R.col || L.tris.length !== R.tris.length || Math.abs(L.x + R.x) > ex * 0.25) continue;
    const idx = [];
    for (const i of [...L.tris, ...R.tris]) idx.push(i / 3, i / 3 + 1, i / 3 + 2);
    return { idx, col: L.col };
  }
  return null;
}
// FACE-CAST (the user, 5.12: the Grobos' expressions do not read): their brows are thin strokes far up a big head; they
// move further (`?acting=old`: as before)
const BROW_GAIN = { doran: 2.1, yorna: 2.1, bram: 2.1 };
// (ORDER-143b, the user: the Sups' emotions read too alike: their brows are short strokes on a big head; they move 1.6× further)
for (let i = 1; i <= 10; i++) BROW_GAIN['ztri' + i] = 1.6;
function addBrowMorphs(geo, P, name) {
  if (geo.morphAttributes.position || P.eyes?.length !== 2) return;
  const E = P.eyes[0].pivot, ex = Math.abs(E[0]), pos = P.pos, col = P.col;
  let cols = BROW_COLS[name], idx = [];
  if (cols) {
    for (let i = 0, v = 0; i < pos.length; i += 3, v++) {
      const c = (col[i] << 16) | (col[i + 1] << 8) | col[i + 2];
      if (!cols.includes(c)) continue;
      const dy = pos[i + 1] - E[1], B = BROW_BAND[name];
      if (dy < 0.01 || dy > (B?.dy ?? 0.09) || Math.abs(pos[i]) > ex + (B?.x ?? 0.08) || pos[i + 2] < E[2] - (B?.dz ?? 0.07)) continue;
      idx.push(v);
    }
  } else {
    const A = autoBrowIdx(P);
    if (!A) return;
    idx = A.idx; cols = [A.col];
  }
  if (idx.length < 6) return;
  let lo = Infinity, hi = 0;
  for (const v of idx) { const a = Math.abs(pos[v * 3]); lo = Math.min(lo, a); hi = Math.max(hi, a); }
  const k = hi / 0.114 * (G120_OLD ? 1 : 1.5) * (!ACT_OLD && BROW_GAIN[name] || 1), span = Math.max(1e-3, hi - lo), n = pos.length;   // (ORDER-120: the brows move 1.5× as far)
  // the skin under the brows: the front-most surface of the face's own triangles (the most common colour round the
  // brows) at a point (x, y); a moved brow keeps its height over it (moved down or in on a curved forehead it would
  // sink into the skin, moved up it would float)
  const cnt = new Map();
  for (let i = 0; i < pos.length; i += 3) {
    const dy = pos[i + 1] - E[1];
    if (dy < -0.02 || dy > (BROW_BAND[name]?.dy ?? 0.09) + 0.03 || Math.abs(pos[i]) > ex + (BROW_BAND[name]?.x ?? 0.08) + 0.02 || pos[i + 2] < E[2] - (BROW_BAND[name]?.dz ?? 0.07) - 0.03) continue;
    const c = (col[i] << 16) | (col[i + 1] << 8) | col[i + 2];
    if (!cols.includes(c)) cnt.set(c, (cnt.get(c) || 0) + 1);
  }
  const skinC = [...cnt].sort((a, b) => b[1] - a[1])[0]?.[0], tri = [];
  for (let i = 0; i < pos.length; i += 9) {
    if (((col[i] << 16) | (col[i + 1] << 8) | col[i + 2]) !== skinC) continue;
    let ok = true;
    for (let q = 0; q < 9; q += 3) { const dy = pos[i + q + 1] - E[1]; if (dy < -0.03 || dy > Math.max(0.14, (BROW_BAND[name]?.dy ?? 0) + 0.05) || Math.abs(pos[i + q]) > ex + Math.max(0.12, (BROW_BAND[name]?.x ?? 0) + 0.04)) ok = false; }
    if (ok) tri.push(i);
  }
  const skinZ = (x, y) => {
    let best = -Infinity;
    for (const i of tri) {
      const ax = pos[i], ay = pos[i + 1], bx = pos[i + 3], by = pos[i + 4], cx = pos[i + 6], cy = pos[i + 7];
      const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(d) < 1e-12) continue;
      const w1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, w2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d, w3 = 1 - w1 - w2;
      if (w1 < -1e-4 || w2 < -1e-4 || w3 < -1e-4) continue;
      best = Math.max(best, w1 * pos[i + 2] + w2 * pos[i + 5] + w3 * pos[i + 8]);
    }
    return best;
  };
  const up = new Float32Array(n), cross = new Float32Array(n), sad = new Float32Array(n);
  const put = (A, i, dx, dy) => {
    const x = pos[i], y = pos[i + 1], z = pos[i + 2], s0 = skinZ(x, y), s1 = skinZ(x + dx, y + dy);
    A[i] = dx; A[i + 1] = dy; A[i + 2] = s0 > -Infinity && s1 > -Infinity ? s1 - s0 : 0;
  };
  for (const v of idx) {
    const x = pos[v * 3], u = (Math.abs(x) - lo) / span, side = Math.sign(x) || 1, i = v * 3;
    put(up, i, 0, 0.018 * k);
    put(cross, i, -side * 0.006 * (1 - u) * k, (-0.012 * (1 - u) + 0.003 * u) * k);
    put(sad, i, side * 0.002 * (1 - u) * k, (0.016 * (1 - u) - 0.004 * u) * k);
  }
  geo.morphAttributes.position = [up, cross, sad].map((a) => new THREE.Float32BufferAttribute(a, 3));
  geo.morphTargetsRelative = true;
  geo.userData.browMorphs = ['up', 'cross', 'sad'];
}
// FACE-1: the eye's iris and pupil (and a catch-light) for the gaze: the eye's colours that are bluer than red and not
// near white or the lid's skin; their vertices move a little across the white (rig.js). [] when nothing qualifies.
function irisOf(cols) {
  const out = [];
  for (let i = 0; i < cols.length; i += 3) {
    const r = cols[i], g = cols[i + 1], b = cols[i + 2];
    if (b > r + 8 && (r + g + b) / 3 < 200) out.push(i / 3);
  }
  return out;
}
// EYES-304 (a tester, 2.12: Twinsen's pupils showed over his eyelids as he talked with the harbour's Grobo): the gaze
// (rig.js _gazeStep) slides the iris and pupil straight up the eye by up to 5 % of its width, with no change in depth;
// on an eye whose upper lid is part of its own mesh (Twinsen's: a skin cap over the top half), the iris met the lid's
// curve past a third of that and stood in front of it, which a tall speaker's head (a Grobo's, ~0.5 m over his) asks
// for. The largest upward slide (m) at which no iris vertex that the lid hides, or that lies clear of it, at rest comes
// out in front of it; Infinity where nothing does (every other model's eyes: their pupils on their iris, nothing over
// them). Read from the eye's own triangles once per model: the "lid" is any triangle neither iris nor the eye's white.
// ?eyes304=old: the full slide, as before.
const EYES304_OLD = typeof location !== 'undefined' && /[?&]eyes304=old\b/.test(location.search);
function irisUpOf(pos, col, idx, w) {
  const n = pos.length / 3, iris = new Uint8Array(n);
  for (const i of idx) iris[i] = 1;
  const lum = (i) => (col[i * 3] + col[i * 3 + 1] + col[i * 3 + 2]) / 3;
  let white = 0;
  for (let i = 0; i < n; i++) if (!iris[i]) white = Math.max(white, lum(i));
  const lid = [];
  for (let t = 0; t + 2 < n; t += 3) if (!iris[t] && !iris[t + 1] && !iris[t + 2] && lum(t) < white - 20) lid.push(t);
  if (!lid.length) return Infinity;
  const zAt = (x, y) => {   // the lid's front-most depth over (x, y); -Infinity where no lid triangle covers it
    let best = -Infinity;
    for (const t of lid) {
      const ax = pos[t * 3], ay = pos[t * 3 + 1], bx = pos[t * 3 + 3], by = pos[t * 3 + 4], cx = pos[t * 3 + 6], cy = pos[t * 3 + 7];
      const d = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy);
      if (Math.abs(d) < 1e-12) continue;
      const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / d, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / d, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const z = l1 * pos[t * 3 + 2] + l2 * pos[t * 3 + 5] + l3 * pos[t * 3 + 8];
      if (z > best) best = z;
    }
    return best;
  };
  const watch = idx.filter((i) => { const z0 = zAt(pos[i * 3], pos[i * 3 + 1]); return z0 === -Infinity || pos[i * 3 + 2] - z0 < -1e-4; });
  const full = w * 0.05, STEPS = 20;
  for (let s = 1; s <= STEPS; s++) {
    const dy = full * s / STEPS;
    if (watch.some((i) => { const z = zAt(pos[i * 3], pos[i * 3 + 1] + dy); return z > -Infinity && pos[i * 3 + 2] > z + 1e-4; })) return full * (s - 1) / STEPS;
  }
  return Infinity;
}
// GIRTH512 (the user, 4.12, row 20: "widen only below the neck"): ORDER-103 made the Rabbibunnies 10 % fuller by scaling
// the whole model across (finishRig: root.scale x, z), head and face too, and their open mouths sank 31 % into the head
// (tests/face-attach.mjs, from ORDER-103 on). Now, for them, the fullness is in the model below the neck only: every
// vertex across by girth where it rides the body, 1 where it rides the head (its ears, eyes and mouth with it), in
// between by the head's share of its weights (the neck's skin eases from one to the other); the bones that are not the
// head or under it put out across with the body (the shoulders, the arms and legs where the fuller body carries them),
// so the skin stays on its bones; the root no longer scaled across. The same width below the neck as ORDER-103's, the
// head as before it. ?girth512=old: as before.
const GIRTH512 = !(typeof location !== 'undefined' && /[?&]girth512=old\b/.test(location.search));
const g512On = (L) => GIRTH512 && L.race === 'bunny' && L.girth && L.girth !== 1;
function headSet512(def) {
  const out = new Set(['head']);
  let grew = true;
  while (grew) { grew = false; for (const [n, b] of Object.entries(def.bones)) if (!out.has(n) && out.has(b.parent)) { out.add(n); grew = true; } }
  return out;
}
function girthDef512(def, k) {
  const H = headSet512(def), hp = def.bones.head.pos, bones = {};
  for (const [n, b] of Object.entries(def.bones)) {
    // (the head's tree as it was, about the head; every other bone across by k)
    const p = H.has(n) ? b.pos : [b.pos[0] * k, b.pos[1], b.pos[2] * k];
    bones[n] = { ...b, pos: p };
  }
  void hp;
  return { ...def, bones };
}
function girthGeo512(geo, def, k) {
  const H = headSet512(def), names = Object.keys(def.bones), inHead = names.map((n) => H.has(n));
  const pos = geo.attributes.position.array.slice(), nrm = geo.attributes.normal.array.slice();
  const si = geo.attributes.skinIndex.array, sw = geo.attributes.skinWeight.array;
  for (let v = 0, n = pos.length / 3; v < n; v++) {
    let h = 0; for (let j = 0; j < 4; j++) if (inHead[si[v * 4 + j]]) h += sw[v * 4 + j];
    const f = k + (1 - k) * Math.min(1, h);
    pos[v * 3] *= f; pos[v * 3 + 2] *= f;
    const a = nrm[v * 3] / f, c = nrm[v * 3 + 2] / f, b = nrm[v * 3 + 1], l = Math.hypot(a, b, c) || 1;
    nrm[v * 3] = a / l; nrm[v * 3 + 1] = b / l; nrm[v * 3 + 2] = c / l;
  }
  const g = new THREE.BufferGeometry();
  for (const key in geo.attributes) g.setAttribute(key, geo.attributes[key]);
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.Float32BufferAttribute(nrm, 3));
  g.computeBoundingSphere();
  return g;
}
// MOLEARM-2412 (row 532; Garrick at the well held his bucket in the air). A Wannie's arms are drawn hanging well out from his
// round robe (tools/blender/cast_poly.py build_mole: the shoulder at ±0.16 H, the elbow and the hand 0.12 and 0.14 H out
// from their joints, all 0.06 H forward, H 1.85), but the joints stayed where everybody's are, inside the robe. The skin
// turned about a point 25 cm beside it: an arm raised came apart at the elbow and the wrist, and the claw was drawn 27 to
// 40 cm from the hand the game holds things in and puts on them. The three joints of each arm now sit where the arm is
// drawn. Rest places only: the model's file, its triangles and its skin's weights are as they were; the stand-in without
// a model (design's own arms, round its own joints) as before. `?molearm=old`: as before
const MOLEARM = !(typeof location !== 'undefined' && /[?&]molearm=old\b/.test(location.search));
const MOLE_ARM = { sh: [0.296, 1.369, 0.111], el: [0.472, 1.18, 0.111], hand: [0.529, 0.91, 0.141] };
function moleDef(def) {
  if (def.moleArm) return def.moleArm;
  const bones = { ...def.bones };
  for (const [s, sx] of [['L', 1], ['R', -1]]) for (const k in MOLE_ARM) {
    const b = bones[k + s], p = MOLE_ARM[k], q = [sx * p[0], p[1], p[2]];
    bones[k + s] = { ...b, pos: q, ...(b.tip ? { tip: b.tip.map((v, i) => v + q[i] - b.pos[i]) } : {}) };
  }
  return (def.moleArm = { ...def, bones });
}
function polyCharacter(L, def, P) {
  if (MOLEARM && L.race === 'mole') def = moleDef(def);
  const G512 = g512On(L);
  if (G512) { def = girthDef512(def, L.girth); L = { ...L, girth512: L.girth, girth: 0 }; }
  const gk = (L.recolor ? L.poly + L.recolor.key : L.poly) + (G512 ? '|g512:' + L.girth512 : '') + (L.cloth2312 ? '|cloth' : '') + (L.lip2412 ? '|lip:' + L.lip2412 : '');   // (cloth2312.js: another may wear the same dye as before)
  const PL = polyGeo[gk] ? P : outlined2412(P, L.poly, L.lip2412), pg = (polyGeo[gk] ??= G512 ? girthGeo512(polyGeometry(def, PL, L.recolor, L), def, L.girth512) : polyGeometry(def, PL, L.recolor, L));
  addBrowMorphs(pg, P, L.poly);
  const { mesh, bones } = assemble(def, pg);
  mesh.material = new LbaMaterial({ side: THREE.DoubleSide }); // (the cape and robe are open shells)
  if (C168.on) mesh.material.c168 = true;   // (CHARS-168: before its first compile)
  mesh.material.csForm.value = formFor(L.poly);   // (CHAR-SHARP: Twinsen and Zoé the contour only)
  const root = new THREE.Group();
  root.add(mesh);
  const hp = def.bones.head.pos;
  // PERF-CALLS: both eyes in one mesh when they sit at the same height and depth on the same bone (every model but the
  // dinofly): the blink scales y about that height for both together, exactly as each one about its own centre; one
  // draw a person instead of two (the street at Medium: 16 people in view)
  const E2 = P.eyes;
  if (E2.length === 2 && E2[0].bone === E2[1].bone && E2[0].pivot[1] === E2[1].pivot[1] && E2[0].pivot[2] === E2[1].pivot[2]) {
    const cx = (E2[0].pivot[0] + E2[1].pivot[0]) / 2, pos = [], col = [];
    for (const e of E2) { const dx = e.pivot[0] - cx; for (let i = 0; i < e.pos.length; i += 3) pos.push(e.pos[i] + dx, e.pos[i + 1], e.pos[i + 2]); col.push(...e.col); }
    var irisIdx = irisOf(col), eyeW = Math.max(...E2[0].pos.filter((_, i) => i % 3 === 0)) - Math.min(...E2[0].pos.filter((_, i) => i % 3 === 0));
    const g = new THREE.Group();
    const eb = (!EYESBONE_OLD && def.bones[E2[0].bone]?.pos) || hp;   // (EYES-BONE)
    g.position.set(cx - eb[0], E2[0].pivot[1] - eb[1], E2[0].pivot[2] - eb[2]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(polyColors(eyeTone(col, L.poly)), 3));   // (CHAR-SHARP: the eyes' tones; off, as they are; the gaze's iris from the model's own)
    if (!EYENRM_OLD && E2.every((e) => e.nrm?.length === e.pos.length)) geo.setAttribute('normal', new THREE.Float32BufferAttribute([...E2[0].nrm, ...E2[1].nrm], 3));   // (EYE-NRM)
    else geo.computeVertexNormals();
    eyeMark(geo, L.poly);
    g.add(new THREE.Mesh(geo, polyEyeMat));
    bones[E2[0].bone].add(g);
    if (irisIdx.length && irisIdx.length < pos.length / 3) {
      g.userData.iris = { idx: irisIdx, base: Float32Array.from(pos), w: eyeW };
      if (!EYES304_OLD) g.userData.iris.up = P._irisUp304 ??= irisUpOf(pos, col, irisIdx, eyeW);   // (EYES-304: once per model)
    }
    var eyes = [g];
  } else var eyes = P.eyes.map((e) => {
    const g = new THREE.Group();
    const eb = (!EYESBONE_OLD && def.bones[e.bone]?.pos) || hp;   // (EYES-BONE)
    g.position.set(e.pivot[0] - eb[0], e.pivot[1] - eb[1], e.pivot[2] - eb[2]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(e.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(polyColors(eyeTone(e.col, L.poly)), 3));   // (CHAR-SHARP: the eyes' tones; off, as they are)
    if (!EYENRM_OLD && e.nrm?.length === e.pos.length) geo.setAttribute('normal', new THREE.Float32BufferAttribute(e.nrm, 3));   // (EYE-NRM)
    else geo.computeVertexNormals();
    eyeMark(geo, L.poly);
    g.add(new THREE.Mesh(geo, polyEyeMat));
    bones[e.bone].add(g);
    const ii = irisOf(e.col), xs = e.pos.filter((_, i) => i % 3 === 0);
    if (ii.length && ii.length < e.pos.length / 3) {
      g.userData.iris = { idx: ii, base: Float32Array.from(e.pos), w: Math.max(...xs) - Math.min(...xs) };
      if (!EYES304_OLD) g.userData.iris.up = ((P._irisUp304e ||= {})[P.eyes.indexOf(e)] ??= irisUpOf(e.pos, e.col, ii, g.userData.iris.w));   // (EYES-304)
    }
    return g;
  });
  const rig = finishRig(L, def, root, mesh, bones, eyes);
  register(mesh, pg, gk, P, rig);   // (CHARS-168: the close-up geometry in dialogues and cinematics; off, nothing)
  // FACES-HANDS: the talking mouth, drawn open and scaled down to a thin closed line (rest); the rig opens it with the voice
  // (rig.speakMouth). One more small mesh on the head with the eyes' shared material: no new program.
  let m = trunkMouth(P, def) || P.mouths?.[0];
  // GROBO-613 (the local agent's FACES-127: under a Grobo's trunk the head is sunk in its coat, so the talking mouth lay on
  // the coat, a red line on the cloth, and sank into it or left it as the head nodded; no seat or model change cured it.
  // The user, 6.12: "you choose"). A Grobo's trunk covers its mouth, as LBA's Grobos talk: no mouth mesh; its feelings stay in
  // the brows and lids (rig.js TRUNK_FACE), its voice and trunk as before. `?grobo613=old`: the mouth under the trunk, as before.
  if (m && GROBO613 && def.bones.trunk0 && m.bone === 'head') m = null;
  // (CHARS-276 P247: Twinsen's mouth set back onto his face, depth only: from the side it no longer slides past the face's edge)
  if (m && H276.mouth && L.poly === 'twinsen') { const S0 = mouthSurf(P, m); if (S0) m = P._m247 ??= seatMouth247(m, S0.grid, surfAt); }
  if (m) {
    const g = new THREE.Group();
    const mb = def.bones[m.bone]?.pos || hp;   // (CAST-POLISH: the mouth's own bone: a Sphero's face is on its torso)
    g.position.set(m.pivot[0] - mb[0], m.pivot[1] - mb[1], m.pivot[2] - mb[2]);
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(m.pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(polyColors(m.col), 3));
    geo.computeVertexNormals();
    g.add(new THREE.Mesh(geo, polyEyeMat));
    g.scale.y = m.rest;
    const mx = m.pos.filter((_, i) => i % 3 === 0);
    g.userData = { rest: m.rest, drop: m.drop, tilt: m.tilt || 0, y0: g.position.y, base: Float32Array.from(m.pos), hw: (Math.max(...mx) - Math.min(...mx)) / 2 || 0.04 };   // (FACE-1: base, hw: the smile's bend)
    // (P151: the face's surface under the mouth, for rig.js _mouthShape to keep it on the face as it opens, widens, purses
    //  and smiles; and the mouth set on the face at rest — mouthSurf)
    const S = mouthSurf(P, m);
    if (S) { g.userData.surf = S.grid; if (S.seat && !SEAT_KEEP.has(L.poly) && m.bone === 'head') g.position.z -= S.seat; }   // (a Sphero's mouth, on its round body, is not set back)
    bones[m.bone].add(g);
    rig.mouth = g;
  }
  return rig;
}
// P175 d (a pilot tester, 28.11: the sailor Grobo talked with his mouth ABOVE his trunk): the cast's Grobos (Bram, Hesk,
// Doran, the guards, the council's Grobo, the traders, the farmers, Yorna, Pim) had their talking mouth laid at the height
// of the trunk's root or over it (y 1.43 against the root's 1.33); LBA's Grobo talks under the trunk, as Baldino does. A
// model with a trunk whose mouth is not under it has the mouth set just under the trunk's root (TRUNK_MOUTH m below it), on
// the face there (the head's own skin read straight on from the front; the trunk's, the body's and a collar's left out). Once per model (P._trunkMouth).
const TRUNK_MOUTH = 0.05;
const GROBO613 = !(typeof location !== 'undefined' && /[?&]grobo613=old\b/.test(location.search));
function trunkMouth(P, def) {
  if (P._trunkMouth !== undefined) return P._trunkMouth;
  const m = P.mouths?.[0], root = def.bones.trunk0?.pos;
  P._trunkMouth = null;
  if (!m || !root || m.bone !== 'head' || m.pivot[1] < root[1] - 0.04) return null;
  const tb = new Set(P.bones.map((b, i) => (/^trunk/.test(b) ? i : -1)).filter((i) => i >= 0)), A = P.pos;
  const hi = P.bones.indexOf('head');
  // (the face: the head's own skin, not the trunk's, the body's or a collar's)
  const faceV = (v) => { let w = 0, wt = 0; for (let k = 0; k < 4; k++) { if (P.si[v * 4 + k] === hi) w += P.sw[v * 4 + k]; if (tb.has(P.si[v * 4 + k])) wt += P.sw[v * 4 + k]; } return w > 0.6 && wt < 0.3; };
  const x = m.pivot[0], y = root[1] - TRUNK_MOUTH;
  let z = -Infinity;
  for (let i = 0; i < A.length; i += 9) {
    const v0 = i / 3; if (!faceV(v0) || !faceV(v0 + 1) || !faceV(v0 + 2)) continue;
    const ax = A[i], ay = A[i + 1], bx = A[i + 3], by = A[i + 4], cx = A[i + 6], cy = A[i + 7];
    const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) continue;
    const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den, l3 = 1 - l1 - l2;
    if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
    const zz = l1 * A[i + 2] + l2 * A[i + 5] + l3 * A[i + 8]; if (zz > z && zz < root[2] + 0.05) z = zz;
  }
  if (!Number.isFinite(z)) return null;
  // (the lens as it was, about its pivot; the pivot on the face there, 4 mm proud as cast_poly.py lays a lens; mouthSurf
  //  seats it after)
  return (P._trunkMouth = { ...m, pivot: [x, y, z + 0.004] });
}
// P151: the face's surface under a talking mouth, from the model's own triangles in its rest pose (the mouth's bone has no
// turn there): a grid round the mouth's pivot of the skin's depth along the face (z, relative to the pivot): the front-most
// skin no more than 1.5 cm in front of the pivot (a Grobo's trunk, a visor, further out, is not the face). rig.js
// _mouthShape reads it to keep each of the mouth's points as far off the face as it is at rest while the mouth opens,
// widens, purses and smiles: a pursed, frowning mouth sank its corners into the chin (Gilbert 44 %, Zoé 31 % of it), a wide
// smile lifted them off a round face. And `seat`: how far the closed mouth stands off the face more than SEAT_GAP — laid on
// the face's ideal curve in Blender, it stood up to 9 mm off the faceted face (from the side a plate in front of it: Vesk,
// the moles, the Quetch traders); the mouth is set back by that. Twinsen's and Zoé's, the user's approved faces, are kept
// as they are (SEAT_KEEP). Once per model (P._mouthSurf).
const SEAT_GAP = 0.0015, SEAT_KEEP = new Set(['twinsen', 'zoe']);
function mouthSurf(P, m) {
  if (P._mouthSurf !== undefined) return P._mouthSurf;
  const piv = m.pivot, mp = m.pos;
  let hw = 0, hh = 0; for (let i = 0; i < mp.length; i += 3) { hw = Math.max(hw, Math.abs(mp[i])); hh = Math.max(hh, Math.abs(mp[i + 1])); }
  const nx = 13, ny = 11, x0 = -1.6 * hw, y0 = -1.6 * hh + Math.min(0, m.drop || 0), dx = (3.2 * hw) / (nx - 1), dy = (3.2 * hh - Math.min(0, m.drop || 0)) / (ny - 1);
  // the skin's triangles over the grid's box
  const T = [], X0 = piv[0] + x0, X1 = piv[0] - x0, Y0 = piv[1] + y0, Y1 = piv[1] + y0 + dy * (ny - 1), A = P.pos;
  for (let i = 0; i < A.length; i += 9) {
    if (Math.max(A[i], A[i + 3], A[i + 6]) < X0 || Math.min(A[i], A[i + 3], A[i + 6]) > X1 || Math.max(A[i + 1], A[i + 4], A[i + 7]) < Y0 || Math.min(A[i + 1], A[i + 4], A[i + 7]) > Y1) continue;
    if (Math.max(A[i + 2], A[i + 5], A[i + 8]) < piv[2] - 0.08) continue;
    T.push(i);
  }
  const zAt = (x, y) => {
    let best = NaN;
    for (const i of T) {
      const ax = A[i], ay = A[i + 1], bx = A[i + 3], by = A[i + 4], cx = A[i + 6], cy = A[i + 7];
      const den = (by - cy) * (ax - cx) + (cx - bx) * (ay - cy); if (Math.abs(den) < 1e-12) continue;
      const l1 = ((by - cy) * (x - cx) + (cx - bx) * (y - cy)) / den, l2 = ((cy - ay) * (x - cx) + (ax - cx) * (y - cy)) / den, l3 = 1 - l1 - l2;
      if (l1 < -1e-6 || l2 < -1e-6 || l3 < -1e-6) continue;
      const z = l1 * A[i + 2] + l2 * A[i + 5] + l3 * A[i + 8] - piv[2];
      if (z <= 0.015 && !(z <= best)) best = z;
    }
    return best;
  };
  const z = new Float32Array(nx * ny);
  for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) z[j * nx + i] = zAt(piv[0] + x0 + i * dx, piv[1] + y0 + j * dy);
  const grid = { x0, y0, dx, dy, nx, ny, z };
  // the closed mouth's gap to the face: its nearest point (each point at its rest place: y × rest)
  let gap = Infinity;
  for (let i = 0; i < mp.length; i += 3) { const s = surfAt(grid, mp[i], mp[i + 1] * m.rest); if (s === s) gap = Math.min(gap, mp[i + 2] - s); }
  return (P._mouthSurf = { grid, gap, seat: gap < 0.05 && gap > SEAT_GAP + 0.001 ? gap - SEAT_GAP : 0 });
}
// The player's character stays readable behind trees, walls and hills: where something hides the body, a faint
// flat silhouette shows through. The body writes 1 into the stencil where it is visible; the silhouette is drawn
// only where the depth test fails (something is in front) and the stencil is not 1, so the body never ghosts
// through itself. (Needs the stencil buffer on the composer's target, see renderer.js.) VP-10: a bright sky cyan at
// half strength (was a mid blue at 0.38, which all but vanished over the blue-slate roofs and dark stone): it now
// reads over blue and orange roofs, white plaster, grey stone and grass alike.
// everything that belongs to the hero's body (and what he holds) marks itself in the stencil where it is seen
// It must be drawn after the opaque scenery that can hide it, or it marks the stencil before a wall drawn later covers
// it, and no silhouette shows there: renderOrder 2 puts it after everything opaque (scenery 0, the terrain 1: renderer
// draws opaque things by renderOrder first). PERF-BATTERY made that order matter: merged draw batches are sorted by a
// cell's centre, often beyond him, and the terrain is drawn last (occluders.mjs: his head behind the stone house).
export function writeBodyStencil(obj) {
  obj.traverse((o) => {
    if (!o.isMesh || o.material === silMat) return;
    if (o.renderOrder < 2) o.renderOrder = 2;
    for (const m of [o.material].flat()) { m.stencilWrite = true; m.stencilRef = 1; m.stencilFunc = THREE.AlwaysStencilFunc; m.stencilZPass = THREE.ReplaceStencilOp; }
  });
}
// SIL-2312 (the owner, 23.12, row 449): "behind something he has a blue shadow, and part of the legs' anatomy shows in it: I
// would like it more even, more modern". The figure was drawn at half strength with every layer of the body blended over the
// last (the far leg through the near one, the legs through the tunic). Now each pixel is filled once (the stencil is set as
// it is drawn), so it is one flat shape, and a thin bright line runs round it: the same body a little out along its normals,
// where the shape has not been drawn, and only behind something at least SIL_EDGE_GAP m nearer (or the ground at his feet
// would get a line). `?sil2312=old`: as before
const SIL2312 = typeof location === 'undefined' || !/[?&]sil2312=old\b/.test(location.search);
const SIL_EDGE_PX = 2.4, SIL_EDGE_GAP = 0.25;   // px at 1080 lines; m
let silMat = null, silEdgeMat = null;
function silEdge() {
  if (silEdgeMat) return silEdgeMat;
  const U = { uSilPx: { value: new THREE.Vector2(0.004, 0.004) } };
  silEdgeMat = new THREE.MeshBasicMaterial({
    color: '#c8f0ff', transparent: true, opacity: 0.85, depthWrite: false, depthFunc: THREE.GreaterDepth, fog: false,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc,
    stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: THREE.ReplaceStencilOp,
  });
  silEdgeMat.name = 'silEdge'; silEdgeMat.userData.U = U;
  silEdgeMat.onBeforeCompile = (sh) => {
    sh.uniforms.uSilPx = U.uSilPx;
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nuniform vec2 uSilPx;')
      .replace('#include <project_vertex>', `#include <project_vertex>
      { vec2 sd = transformedNormal.xy; float sl = length( sd );
        if ( sl > 1e-4 ) gl_Position.xy += sd / sl * uSilPx * gl_Position.w;
        vec4 sn = projectionMatrix * vec4( mvPosition.xy, mvPosition.z + ${SIL_EDGE_GAP.toFixed(2)}, 1.0 );
        gl_Position.z = sn.z / sn.w * gl_Position.w; }`);
  };
  silEdgeMat.customProgramCacheKey = () => 'silEdge2312';
  return silEdgeMat;
}
const _silSize = new THREE.Vector2();
export function addSilhouette(rig, color = SIL2312 ? '#52c4ff' : '#40c8ff') {
  const mesh = rig?.mesh;
  if (!mesh?.isSkinnedMesh || rig.silhouette) return;
  // the eyes share one material with every character: the hero's get their own copy before it writes the stencil
  for (const e of [...(rig.j?.eyes || []), ...(rig.mouth ? [rig.mouth] : [])]) e.traverse((o) => { if (o.isMesh) o.material = o.material.clone(); });
  writeBodyStencil(rig.root);
  silMat ??= new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: SIL2312 ? 0.46 : 0.5, depthWrite: false, depthFunc: THREE.GreaterDepth, fog: false,
    stencilWrite: true, stencilRef: 1, stencilFunc: THREE.NotEqualStencilFunc,
    stencilFail: THREE.KeepStencilOp, stencilZFail: THREE.KeepStencilOp, stencilZPass: SIL2312 ? THREE.ReplaceStencilOp : THREE.KeepStencilOp,
  });
  const sil = new THREE.SkinnedMesh(mesh.geometry, silMat);
  sil.frustumCulled = false; sil.castShadow = false; sil.receiveShadow = false;
  sil.renderOrder = 10;
  mesh.add(sil);
  sil.bind(mesh.skeleton, mesh.bindMatrix);
  if (SIL2312) {
    const edge = new THREE.SkinnedMesh(mesh.geometry, silEdge());
    edge.name = 'silEdge'; edge.frustumCulled = false; edge.castShadow = false; edge.receiveShadow = false; edge.renderOrder = 11;
    edge.onBeforeRender = (r) => {
      const t = r.getRenderTarget(), z = t ? _silSize.set(t.width, t.height) : r.getDrawingBufferSize(_silSize), k = 2 * SIL_EDGE_PX * Math.max(0.6, z.y / 1080);
      silEdgeMat.userData.U.uSilPx.value.set(k / z.x, k / z.y);
    };
    sil.add(edge);   // (its child: hidden with it by the films, rides and close-ups that hide it)
    edge.bind(mesh.skeleton, mesh.bindMatrix);
  }
  rig.silhouette = sil;
}
// EXP-1: the people of a place a save may never reach (the expansion's Ballastra cast: tessa, docker1-3, ~0.9 MB each)
// are not in assets/poly/index.json, so startup never fetches them; a chapter that needs them asks first and waits
// (loadPolys) before its people are built. A model already here, or one that will not load, costs nothing more.
export const ONDEMAND_POLYS = ['tessa', 'docker1', 'docker2', 'docker3', 'docker1_b', 'docker1_c', 'arch1', 'arch2', 'arch3', 'reed1', 'reed2', 'reed3',   // (ORDER-121: the arch dwellers and the reed people)
  'ztri3', 'ztri4', 'ztri5', 'ztri6', 'ztri7', 'ztri8', 'ztri9', 'ztri10',   // (ORDER-143: the Sups beyond ztri1/ztri2)
  ...Object.keys(V144), ...Object.keys(V137)];   // (ORDER-144: the women and children; ORDER-137: the second round of shapes)
// The file's text gives lists of numbers: every step read them slowly and copied them slowly. In the form they are kept in from the
// first step on (the normals and weights in full until pack2312); `own`: its occlusion table is this start's own, and no step copies it again.
const typed2312 = (P) => (P?.si && Array.isArray(P.pos) ? { ...P, pos: new Float64Array(P.pos), nrm: new Float64Array(P.nrm), col: new Uint8Array(P.col), si: new Uint8Array(P.si), sw: new Float64Array(P.sw), own: true } : P);
// (CHARROUND-2312: the steps of the characters' round on a model as loaded: the shapes, the sleeve's end, the cap off the eyes, belts, aprons, glasses)
function round2312(j, n) {
  if (PACK2312) j = typed2312(j);
  j = handjoint2412(j, n, (m) => design({ ...LOOKS[m] }).bones);
  j = shape2312(eyes2312(j, n), n, LOOKS[n]);
  if (S2312.on) j = sleeve2312(j, n);
  if (CAPS2312.on) j = caps2312(j, n);
  return beards2412(people2412(childEyes(wear2312(fit2312(j, n, LOOKS[n]), n, POLY), n), n, LOOKS[n]), n, LOOKS[n]);
}
// (a model fetched on demand takes them too, and a later Rabbibunny's hands at the family's size)
function fetched2312(j, n) {
  if (H292.on && LATER_2312.includes(n) && LOOKS[n]) j = hands292(j, n, design({ ...LOOKS[n] }).bones);
  return pack2312(round2312(j, n), n);
}
// DUSA-2312 (CHARROUND-2312; the owner, 23.12, sent back Dusa's picture: "problem"): the on-demand looks worn by someone whose
// body is built at the game's start (story.npcDefs: everybody, in every chapter, hidden until their place is built). Dusa of
// Zeelich's old mill (PLACES-164) was given ztri4, but the call that fetches it (SUPS-143: "needs their loadPolys call") was
// never added: she wore the sculpted stand-in, 85,988 triangles for her model's 3,220, and it was sculpted again at every
// start (the bake is older than her look). They are fetched with the startup's list: there before anyone sees them.
// `?charround2312=old-dusa`: as before.
export const WORN_EARLY = ['ztri4', ...TWIN_POLYS];   // (and the look-alikes' shapes, twins2312.js)
const DUSA2312 = !/(^|,)old(-dusa)?(,|$)/.test(S2312.q);
// (these can arrive in play, chapter 17 on: the 1-3 ms a model takes are spent in a frame's spare time, one model at a time)
// CONTWAIT-2312 (registry row 472): not under a load's picture: there is no play to keep smooth, and he waits for exactly these. And
// in play each waits 1.5 s at most in all: a frame that had some time to spare, but under 4 ms, used to start the 1.5 s again, so where
// every frame is like that (the picture's own movement, a fast screen) a model was not taken in at all. `?contwait=old`: as before.
const CONTWAIT = typeof location === 'undefined' || !/[?&]contwait=old\b/.test(location.search), SPARE_MS = 1500;
const spare2312 = () => new Promise((done) => {
  if (!S2312.on || typeof requestIdleCallback !== 'function' || (CONTWAIT && globalThis.game?._loadingAreas)) return done();
  const t0 = performance.now(), left = () => (CONTWAIT ? Math.max(1, SPARE_MS - (performance.now() - t0)) : SPARE_MS);
  const go = (d) => (d.didTimeout || d.timeRemaining() > 4 || (CONTWAIT && performance.now() - t0 >= SPARE_MS) ? done() : requestIdleCallback(go, { timeout: left() }));
  requestIdleCallback(go, { timeout: SPARE_MS });
});
export async function loadPolys(names = ONDEMAND_POLYS) {
  // (ONDINE-FACE: ?ondineface=old fetches the models of P349 as they were before row 349, <name>_f0.json)
  // (ISLAND-FACES: the models of P353 not in use, ?islandfaces=old, likewise: <name>_f0.json)
  const all = Promise.all(names.filter((n) => !POLY[n]).map(async (n) => {
    const url = `assets/poly/${n}${(!ONDINE349 && n in P349) || (n in P353 && !ON353.has(n)) ? '_f0' : ''}.json`;
    if (POLY_RETRY) {
      if (POLY[n]) return;
      const j = await jsonRetry(url, { late: (j) => lateModel(n, j, false) });
      if (j && !LEFT.has(n) && !POLY[n]) { j.aoMap = aoMapOf(j); await spare2312(); }
      if (j && LEFT.has(n)) lateModel(n, j, false); else if (j) POLY[n] ??= fetched2312(j, n);   // (row 462: the wait went on without it)
      return;
    }
    try { const r = await fetch(url); if (r.ok) { const j = await r.json(); j.aoMap = aoMapOf(j); await spare2312(); POLY[n] ??= fetched2312(j, n); } } catch { /* falls back to the sculpt */ }
  }));
  if (LOADLIMIT) { await untilQuiet(all); leave(names); } else await all;
}
// (LOADLIMIT-2312, row 462: the models a wait went on without; each still on its way, for POLY-RETRY's late steps below)
const LEFT = new Set(), leave = (names) => { for (const n of names) if (!POLY[n]) LEFT.add(n); };
// POLY-RETRY (registry row 356; VISUAL-SPREAD.md item 5): a model whose request failed at startup (preloadCharacters) or
// on demand (loadPolys) is asked for again (fetchretry.js: three more tries within 5 s, which the callers wait for, so
// the people are built in their models; then in the background). One that comes after its people were built in the
// stand-in is given the steps its kind of load gives (as preloadCharacters' for its own list, as loadPolys' otherwise)
// and named in LATE_POLYS: the game builds every person wearing the stand-in for it again, in the model (Game
// rebodyLate). Twinsen's own model is not rebuilt on him (his equipment): his file has three more tries at startup.
export const LATE_POLYS = [];
let STEPPED = false;   // (the start has given its models their steps)
function lateModel(n, j, pre) {
  if (POLY[n]) return;
  if (pre && LOADLIMIT && !STEPPED) { POLY[n] = j; return; }   // (LOADLIMIT-2312: here while the start still waits for another: it takes its steps with them, once)
  const ao = aoMapOf(j);
  if (pre) {
    if (n !== 'twinsen' && (LOOK.size || ZOE_HAIR !== 'old')) j = lookModel(n, j, POLY.twinsen);
    if (ao) j.aoMap = ao;
    if (H276.hood && ['zmole1_h', 'zmole2_h', 'zmole2_c'].includes(n)) j = hood276(j, n, hex3(HOOD175));
    if (H276.neck && Object.entries(LOOKS).some(([k, L]) => L.face175 && ('poly' in L ? L.poly : k) === n)) j = neck246(j, n);
    if (H292.on && LOOKS[n]) j = hands292(j, n, design({ ...LOOKS[n] }).bones);
    j = pack2312(round2312(j, n), n);
  } else { j.aoMap = ao; j = fetched2312(j, n); }
  POLY[n] = j;
  LATE_POLYS.push(n);
  // (CHARROUND-2312: whoever stands without the hat that is taken from this model is built again with it)
  for (const [m, P] of BARE2312) if (!hatless(m, POLY)) {
    BARE2312.delete(m); POLY[m] = pack2312(hatOn(P, m, POLY), m); LATE_POLYS.push(m);
    for (const k of Object.keys(polyGeo)) if (k.startsWith(m) && !/^\w/.test(k.slice(m.length))) delete polyGeo[k];
  }
}
// TUNIC-SLEEVE (P123, the user 24.11: Twinsen's tunic "looks like a sleeve inside the tunic"). The default model's sleeve
// is the tunic's side to its end, the hand straight out of it (tools/blender/twinsen_poly.py TUNIC_SLEEVE). For the
// user's comparison: ?sleeve=old (or the settings' `charSleeve`) loads v156's sleeve with the cuff band under it, and
// ?sleeve=hem the new sleeve with a rolled hem of the tunic's blue round its edge. Each is a small delta of triangles
// against twinsen.json (assets/poly/twinsen-sleeve<name>.json, tools/blender/polydelta.py), fetched only when asked.
function sleeveVariant() {
  let s = '';
  try { s = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('sleeve')) || JSON.parse(localStorage.getItem('sunshard_settings_v1'))?.charSleeve || ''; } catch { /* no storage */ }
  return /^(old|hem)$/.test(s) ? s : '';
}
const DELTA_PER = { pos: 9, nrm: 9, col: 9, si: 12, sw: 12 };
function applyPolyDelta(base, d) {
  const out = { ...base };
  for (const k in DELTA_PER) out[k] = base[k].slice();
  for (const [at, n, ins] of [...d.ops].sort((a, b) => b[0] - a[0])) for (const k in DELTA_PER) out[k].splice(at * DELTA_PER[k], n * DELTA_PER[k], ...ins[k]);
  out.tris = d.tris;
  return out;
}
export async function preloadCharacters() {
  let names = ['twinsen'];
  if (LOADLIMIT) names = (await jsonNeeded('assets/poly/index.json', true)) || names;   // (row 462: asked for until it comes)
  else if (POLY_RETRY) names = (await jsonRetry('assets/poly/index.json')) || names;   // (POLY-RETRY: the list too: without it everyone but him is a stand-in)
  else try { const r = await fetch('assets/poly/index.json'); if (r.ok) names = await r.json(); } catch { /* twinsen only */ }
  names = [...new Set([...names, ...(DUSA2312 ? WORN_EARLY : TWIN_POLYS)])];
  const all = names.map(async (n) => {
    const url = `assets/poly/${n}${A104_OLD && n === 'arthur' ? '_a175' : G120_OLD && G120_SET.has(n) ? '_o120' : ACT_OLD && ACT_SET.has(n) ? '_act0' : ''}.json`;
    if (LOADLIMIT && n === 'twinsen') { const j = await jsonNeeded(url, true); if (j) POLY[n] = j; return; }   // (row 462: he is not built again later)
    if (POLY_RETRY) { const j = await jsonRetry(url, { late: (j) => lateModel(n, j, true) }); if (j) { if (LEFT.has(n)) lateModel(n, j, true); else POLY[n] = j; } return; }
    try { const r = await fetch(url); if (r.ok) POLY[n] = await r.json(); } catch { /* falls back to the sculpt */ }
  });
  if (LOADLIMIT) { await untilQuiet(Promise.all(all)); await all[names.indexOf('twinsen')]; leave(names); } else await Promise.all(all);
  const sv = sleeveVariant();
  if (sv && POLY.twinsen) {
    if (LOADLIMIT) { let d = null; await untilQuiet(jsonRetry(`assets/poly/twinsen-sleeve${sv}.json`).then((j) => { d = j; })); if (d) POLY.twinsen = applyPolyDelta(POLY.twinsen, d); }   // (row 462)
    else try { const r = await fetch(`assets/poly/twinsen-sleeve${sv}.json`); if (r.ok) POLY.twinsen = applyPolyDelta(POLY.twinsen, await r.json()); } catch { /* the default sleeve */ }
  }
  STEPPED = true;
  const tw = POLY.twinsen;
  const ao = Object.fromEntries(names.map((n) => [n, aoMapOf(POLY[n])]));   // (CHARS-SOFT 3: from the files as loaded, before the looks' model steps)
  if (LOOK.size || ZOE_HAIR !== 'old') for (const n of names) if (POLY[n]) POLY[n] = lookModel(n, POLY[n], tw);
  for (const n of names) if (POLY[n] && ao[n]) POLY[n].aoMap = ao[n];
  // (CHARS-276 P246: every Franco look's model, the neck joined to the collar)
  // (CHARS-276: the hooded Wannies' hood, a cloth hood opened round the face instead of the black ball)
  if (H276.hood) for (const n of ['zmole1_h', 'zmole2_h', 'zmole2_c']) if (POLY[n]) POLY[n] = hood276(POLY[n], n, hex3(HOOD175));
  if (H276.neck) for (const n of new Set(Object.entries(LOOKS).filter(([, L]) => L.face175).map(([k, L]) => ('poly' in L ? L.poly : k)))) if (POLY[n]) POLY[n] = neck246(POLY[n], n);
  // (HANDS-292: the Rabbibunnies' hands on the current skeleton, design()'s, at a size for their arms; ?hands292=old: as loaded)
  if (H292.on) hands292All(POLY, (n) => design({ ...LOOKS[n] }).bones);
  // (CHARROUND-2312: after the hands, whose size the openings are drawn to)
  for (const n of names) if (POLY[n]) POLY[n] = round2312(POLY[n], n);
  for (const n of names) if (POLY[n]) pack2312(POLY[n], n);
}
// TWINSEN-ZOE-LOOK (the user, 22.11: Twinsen and Zoé "more like the original … keep the current one and we'll compare";
// then the focus: Twinsen from behind under the Follow camera, "the hair is a bit too pixelated, but I'm not sure"; then
// "the problem is the hair"; then "maybe not 3 balls: try to turn the 3 balls more into hair";
// docs/lba-maturity/TWINSEN-ZOE-LOOK.md). Options in small steps, each its own switch, for the user to take or leave
// one by one. The shipped look is the default: nothing changes without a switch. ?look=hairtone,haircap (a comma list)
// turns those on; ?look=v2 is the first candidate (hairtone); ?look=v2,-hairtone all of it but those. The same text in
// the settings' `charLook` (no menu entry; read once at start) does the same where a URL cannot be given. A step changes
// only the model it names, as loaded; the skeleton, the other weights, the eyes, the mouth and the brows are untouched.
//   hairtone  Twinsen's three hair balls in three flat tones, darkest at the crown and lighter toward the tip (LBA2's
//             order, palette 17 → 19), each lighter than now: from behind at play distance the hair reads as a brown bun
//             of three balls instead of one near-black keyhole, and its edge on the skull has less contrast to
//             stair-step. Still one flat shade a ball from every side (the normals still point down); the shapes as approved.
//   haircap   HAIR-EDGE (P106): the scalp right round the hair (all of it within 2 cm, fading out by 6.5 cm; behind the
//             crown only: the forehead and the face are not touched) painted in the hair's own flat shade: the hair meets
//             the skin in a soft painted hairline on the skull, not only in the balls' hard outline over the pale scalp,
//             the edge that stair-stepped and flickered. Vertex colours and normals only (the hair's flat shade is its
//             normal pointing down); no triangle added.
//   hairline  HAIR-EDGE: a softer step than the cap: the skin round the hair (fading out by 11 cm, as far forward as the
//             top of the crown) shaded toward a darker skin, like the hair's shadow on the scalp, so the edge goes mid skin
//             → hair instead of near-white → hair. Colours and normals only.
//   hairform  HAIR-EDGE (the user, 22.11: "maybe not 3 balls … turn the 3 balls more into hair"): the three balls made
//             one lock of hair in their place and outline: rooted on the crown, it sweeps back and down through the
//             balls' centres and tapers to a point (no waists, no beads), a few broad strands along it that twist a
//             little toward the tip, brown tones from the root to the tip with a soft painted sheen; still flat shaded
//             (normals down, so the same from every heading under the fixed light). Its weights pass from the head to
//             tail0–tail2 along it, as the balls' did, so the follow-through sways it. With the cap's painted hairline.
//             720 triangles where the balls had 672.
//   hairspline  HAIR-SPLINE (the user, 22.11: "make the hair with splines"): the lock built from splines: a smooth
//             Catmull-Rom spine rising from a root under the scalp in front of the crown ball, back and down through the
//             balls' centres to a soft point with a slight outward flick (the crown ball's dome from the front, as
//             before); a section swept along it whose width follows a spline profile (wider at the root, tapering to
//             the tip), round at the root and flattening toward the tip, with five soft strand ridges that twist a
//             little; smooth normals, levelled for LBA's ramp (no grey top); browns from the root to the tip with a
//             painted sheen; the cap's painted hairline round it; and the band (below). 1,536 triangles for the lock.
//   hairsmooth  the same lock without the strand ridges.
//   hairband  HAIR-BAND (the user, 22.11: "the hair tie is missing at the edge of the scalp, where it joins the hair"): a
//             slim brass cuff round the line where the lock comes out of the scalp, on the head bone. 240 triangles.
//             On with hairspline and hairsmooth (`hairspline,-hairband` takes it off); it needs a lock rooted under the
//             scalp, so it does nothing for the balls or hairform (whose root sits on the skull).
export const LOOK_STEPS = { hairspline: ['twinsen'], hairsmooth: ['twinsen'], hairform: ['twinsen'], hairband: ['twinsen'], hairtone: ['twinsen'], haircap: ['twinsen'], hairline: ['twinsen'] };
const LOOK_V2 = ['hairtone'];   // (?look=v2: the first candidate as proposed; the hair-edge options are named one by one)
export const LOOK = (() => {
  let s = '';
  try { s = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('look')) || JSON.parse(localStorage.getItem('sunshard_settings_v1'))?.charLook || ''; } catch { /* no storage */ }
  // (the user, 23.11: the spline lock with its tie is Twinsen's hair; ?look=old (or the setting) shows the three balls)
  if (!String(s).trim()) s = 'hairspline';
  const on = new Set();
  for (const w of String(s).toLowerCase().split(',').map((x) => x.trim()).filter(Boolean)) {
    if (w === 'old') on.clear();
    else if (w === 'v2') LOOK_V2.forEach((k) => on.add(k));
    else if (w[0] === '-') on.delete(w.slice(1));
    else if (LOOK_STEPS[w]) { on.add(w); if (w === 'hairspline' || w === 'hairsmooth') on.add('hairband'); }   // (the band comes with the spline lock: -hairband after it takes it off)
  }
  return on;
})();
function lookModel(name, P, tw = null) {
  if (name === 'zoe') return ZOE_HAIR === 'old' ? P : zoeHair(P, ZOE_HAIRS[ZOE_HAIR], tw);   // (P120: her hair, below; ZOE-HEAD-3: tw, Twinsen's model as loaded)
  const steps = Object.keys(LOOK_STEPS).filter((s) => LOOK.has(s) && LOOK_STEPS[s].includes(name));
  if (!steps.length) return P;
  const Q = { ...P, pos: P.pos.slice(), nrm: P.nrm.slice(), col: P.col.slice(), si: P.si.slice(), sw: P.sw.slice() };
  const ctx = { balls: hairBalls(P) };
  for (const s of steps) LOOK_MODEL[s](Q, ctx);
  if (ctx.cap || ctx.line) paintScalp(Q, ctx);
  return Q;
}
// the vertices of a colour [r, g, b] that a bone carries at least `min` of
function lookVerts(P, rgb, bone, min = 0.99) {
  const bi = P.bones.indexOf(bone), out = [];
  for (let v = 0, n = P.pos.length / 3; v < n; v++) {
    if (P.col[v * 3] !== rgb[0] || P.col[v * 3 + 1] !== rgb[1] || P.col[v * 3 + 2] !== rgb[2]) continue;
    let w = 0;
    for (let k = 0; k < 4; k++) if (P.si[v * 4 + k] === bi) w += P.sw[v * 4 + k];
    if (w >= min) out.push(v);
  }
  return out;
}
// (baked colour, the ball's bone, its least weight there, new colour): the crown ball on the head, the tuft's two on
// tail0 (0.74, with tail1) and tail2 (tools/blender/twinsen_poly.py w_hair; COL hair #553916, hairTuft #6a4722)
const HAIRTONE = [[[0x55, 0x39, 0x16], 'head', 0.99, [0x7a, 0x52, 0x26]], [[0x6a, 0x47, 0x22], 'tail0', 0.7, [0x8a, 0x5e, 0x2e]], [[0x6a, 0x47, 0x22], 'tail2', 0.99, [0x98, 0x6a, 0x36]]];
const SKIN_RGB = [0xe2, 0xbc, 0x90];
const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const mixc = (a, b, t) => a.map((v, k) => Math.round(v + (b[k] - v) * t));
// the three balls as built, from their own vertices: centre, radius, vertex list (crown, tuft 1, tuft 2)
function hairBalls(P) {
  return HAIRTONE.map(([c, b, m]) => {
    const vs = lookVerts(P, c, b, m), lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
    for (const v of vs) for (let k = 0; k < 3; k++) { lo[k] = Math.min(lo[k], P.pos[v * 3 + k]); hi[k] = Math.max(hi[k], P.pos[v * 3 + k]); }
    return { c: lo.map((l, k) => (l + hi[k]) / 2), r: (hi[1] - lo[1]) / 2, vs };
  });
}
// how far p lies outside the hair (the lock's stations once hairform has built it, else the balls); and the hair's own
// flat colour nearest p
const hairDist = (ctx, p) => {
  let d = 1e9, col = null;
  for (const s of ctx.sdf || ctx.balls) { const e = Math.hypot(p[0] - s.c[0], p[1] - s.c[1], p[2] - s.c[2]) - s.r; if (e < d) { d = e; col = s.col; } }
  return [d, col];
};
// a normal turned toward straight down by t (0 … 1) along the great circle (the hair's normal is down: its flat shade)
function towardDown(n, t) {
  const c = Math.max(-1, Math.min(1, -n[1])), th = Math.acos(c), s = Math.sin(th);
  if (s < 0.05) return t > 0.5 || c > 0 ? [0, -1, 0] : n;
  const a = Math.sin((1 - t) * th) / s, b = Math.sin(t * th) / s;
  const r = [n[0] * a, n[1] * a - b, n[2] * a], l = Math.hypot(...r);
  return r.map((x) => x / l);
}
// the scalp round the hair (skin on the head bone): haircap paints the hair's own shade on it near the hair, hairline a
// warm shadow further out; both only behind the crown (the front of the skull, the forehead and the face keep theirs)
function paintScalp(P, ctx) {
  const hb = P.bones.indexOf('head'), c0 = ctx.balls[0].c, hair = ctx.cap ? ctx.sdf || ctx.balls.map((b, i) => ({ ...b, col: P.col.slice(b.vs[0] * 3, b.vs[0] * 3 + 3) })) : null;
  for (let v = 0, n = P.pos.length / 3; v < n; v++) {
    if (P.col[v * 3] !== SKIN_RGB[0] || P.col[v * 3 + 1] !== SKIN_RGB[1] || P.col[v * 3 + 2] !== SKIN_RGB[2]) continue;
    let w = 0;
    for (let k = 0; k < 4; k++) if (P.si[v * 4 + k] === hb) w += P.sw[v * 4 + k];
    if (w < 0.99) continue;
    const p = [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]];
    const back = 1 - sstep(c0[2] + ctx.front[0], c0[2] + ctx.front[1], p[2]), backL = ctx.line ? 1 - sstep(c0[2] + ctx.line.front[0], c0[2] + ctx.line.front[1], p[2]) : 0;
    if (back <= 0 && backL <= 0) continue;
    const [d, hc] = hairDist(hair ? { sdf: hair } : ctx, p);
    const wc = ctx.cap ? (1 - sstep(ctx.cap[0], ctx.cap[1], d)) * back : 0;
    const wl = ctx.line ? (1 - sstep(0, ctx.line.w, d)) * backL : 0;
    if (wc <= 0 && wl <= 0) continue;
    let col = mixc(SKIN_RGB, ctx.line?.col || SKIN_RGB, wl * (ctx.line?.k || 0));
    if (wc > 0) col = mixc(col, hc, wc);
    const n0 = [P.nrm[v * 3], P.nrm[v * 3 + 1], P.nrm[v * 3 + 2]], nv = ctx.capLevel && new THREE.Vector3(...n0);
    const nrm = nv ? nv.clone().lerp(hsLevel(nv, nv), wc).normalize().toArray() : towardDown(n0, Math.max(wc, wl * (ctx.line?.tilt || 0)));
    P.col.splice(v * 3, 3, ...col);
    P.nrm.splice(v * 3, 3, ...nrm);
    (P.c168paint ||= new Set()).add(v);   // (CHARS-168: the painted scalp keeps its look)
  }
}
// hairform's lock: stations along the balls' centre line (y, z; x 0), each a ring of HF_M points
const HF_M = 24, HF_RIDGES = 6, HF_TONE = [[-1, [0x6c, 0x46, 0x20]], [0.3, [0x7a, 0x52, 0x26]], [1, [0x8a, 0x5e, 0x2e]], [2.4, [0x9c, 0x6e, 0x3a]]];
const HF_SHEEN = [0xc4, 0x92, 0x58];
const hfTone = (u) => {
  for (let i = 1; i < HF_TONE.length; i++) if (u <= HF_TONE[i][0]) return mixc(HF_TONE[i - 1][1], HF_TONE[i][1], Math.max(0, (u - HF_TONE[i - 1][0]) / (HF_TONE[i][0] - HF_TONE[i - 1][0])));
  return HF_TONE[HF_TONE.length - 1][1];
};
// the balls' weights along the lock (tools/blender/twinsen_poly.py w_hair): u 0 the crown ball's centre, 1 tuft 1, 2 tuft 2
const hfWeights = (u) => { const a = sstep(0.2, 0.8, u), b = sstep(0.8, 1.4, u), c = sstep(1.4, 2.0, u); return [['head', 1 - a], ['tail0', a - b], ['tail1', b - c], ['tail2', c]].filter((e) => e[1] > 1e-4); };
function hairLock(ctx) {
  const C = ctx.balls.map((b) => [b.c[1], b.c[2]]), R = ctx.balls.map((b) => b.r);
  const unit = (a) => { const l = Math.hypot(a[0], a[1]); return [a[0] / l, a[1] / l]; };
  const d0 = unit([C[1][0] - C[0][0], C[1][1] - C[0][1]]);
  const st = [];   // [centre (y, z), tangent, radius, u]
  // the root: the front of the crown, as the crown ball's (a dome over the top of the skull, as seen from the front)
  for (let k = 1; k <= 4; k++) { const ph = (Math.PI / 2) * k / 4; st.push([[C[0][0] - d0[0] * R[0] * Math.cos(ph), C[0][1] - d0[1] * R[0] * Math.cos(ph)], d0, R[0] * Math.sin(ph), -Math.cos(ph)]); }
  // through the centres: a Catmull-Rom curve; the radius the hull of the balls there (no waists), tapering
  const Pp = [[2 * C[0][0] - C[1][0], 2 * C[0][1] - C[1][1]], ...C, [2 * C[2][0] - C[1][0], 2 * C[2][1] - C[1][1]]];
  const cr = (i, t) => [0, 1].map((k) => { const [a, b, c, d] = [Pp[i][k], Pp[i + 1][k], Pp[i + 2][k], Pp[i + 3][k]]; return 0.5 * (2 * b + (-a + c) * t + (2 * a - 5 * b + 4 * c - d) * t * t + (-a + 3 * b - 3 * c + d) * t ** 3); });
  for (let seg = 0; seg < 2; seg++) for (let k = 1; k <= 4; k++) { const t = k / 4; st.push([cr(seg, t), null, R[seg] + (R[seg + 1] - R[seg]) * t, seg + t]); }
  // the tip: on along the end of the curve, curling a little under, to a point
  const e = unit([C[2][0] - C[1][0], C[2][1] - C[1][1]]);
  for (let k = 1; k <= 3; k++) { const s = k / 4, curl = -0.25 * s * s; const dir = unit([e[0] + curl * -e[1] * -1, e[1] + curl * e[0] * -1]); st.push([[C[2][0] + dir[0] * R[2] * 1.9 * s, C[2][1] + dir[1] * R[2] * 1.3 * s], null, R[2] * Math.pow(1 - s, 0.55), 2 + 0.6 * s]); }
  const tipC = (() => { const dir = unit([e[0] - 0.25 * e[1], e[1] + 0.25 * e[0]]); return [C[2][0] + dir[0] * R[2] * 1.3, C[2][1] + dir[1] * R[2] * 1.3]; })();
  // ring planes turned gradually (smoothed tangents, as hair_sweep: square to a sharp bend they would cross)
  let tg = st.map((s, j) => s[1] || unit([(st[j + 1] ? st[j + 1][0][0] : tipC[0]) - st[j - 1][0][0], (st[j + 1] ? st[j + 1][0][1] : tipC[1]) - st[j - 1][0][1]]));
  for (let i = 0; i < 3; i++) tg = tg.map((t, j) => (j < 4 ? t : unit([tg[j - 1][0] + 2 * t[0] + (tg[j + 1] || t)[0], tg[j - 1][1] + 2 * t[1] + (tg[j + 1] || t)[1]])));
  const verts = [], ring = [];   // verts: [pos, col, u]
  st.forEach(([c, , r, u], j) => {
    const [ty, tz] = tg[j], ny = -tz, nz = ty;
    const g = (0.06 + 0.04 * sstep(1.6, 2.6, u)) * sstep(-0.6, 0.4, u), twist = 0.45 * Math.max(0, u);
    const row = [];
    for (let i = 0; i < HF_M; i++) {
      const a = (2 * Math.PI * i) / HF_M, rid = Math.cos(HF_RIDGES * a + twist), rr = r * (1 + g * rid);
      const p = [rr * Math.sin(a), c[0] + ny * rr * 0.94 * Math.cos(a), c[1] + nz * rr * 0.94 * Math.cos(a)];
      // strands: crests lighter, grooves darker; a soft sheen where the lock faces up and back
      const o = [Math.sin(a), ny * Math.cos(a), nz * Math.cos(a)], sh = sstep(0.4, 0.95, o[1] * 0.8 - o[2] * 0.6);
      let col = hfTone(u).map((x) => x * (1 + 0.16 * rid * sstep(-0.6, 0.4, u)));
      col = mixc(col, HF_SHEEN, 0.26 * sh * (0.75 + 0.25 * rid));
      row.push(verts.push([p, col.map((x) => Math.max(0, Math.min(255, Math.round(x)))), u]) - 1);
    }
    ring.push(row);
  });
  const front = [[0, C[0][0] - d0[0] * R[0], C[0][1] - d0[1] * R[0]], hfTone(-1), -1];
  const tip = [[0, tipC[0], tipC[1]], hfTone(2.6), 2.6];
  const fi = verts.push(front) - 1, ti = verts.push(tip) - 1;
  const tris = [];
  for (let j = 0; j + 1 < ring.length; j++) for (let i = 0; i < HF_M; i++) { const a = ring[j][i], b = ring[j][(i + 1) % HF_M], c = ring[j + 1][(i + 1) % HF_M], d = ring[j + 1][i]; tris.push([a, b, c], [a, c, d]); }
  for (let i = 0; i < HF_M; i++) { tris.push([fi, ring[0][(i + 1) % HF_M], ring[0][i]]); const L = ring[ring.length - 1]; tris.push([ti, L[i], L[(i + 1) % HF_M]]); }
  ctx.sdf = st.map(([c, , r, u]) => ({ c: [0, c[0], c[1]], r, col: hfTone(u) }));
  return { verts, tris };
}
// HAIR-SPLINE (hairspline, hairsmooth, hairband): a lock swept along a spline in the balls' place. A 1-D spline through
// knots [x, v, slope?] (cubic Hermite with Catmull-Rom slopes; an end's slope 0 unless given): the lock's profile
function hsProfile(K, x) {
  if (x <= K[0][0]) return K[0][1];
  let i = 0;
  while (i < K.length - 2 && x > K[i + 1][0]) i++;
  const sl = (j) => K[j][2] ?? (j <= 0 || j >= K.length - 1 ? 0 : (K[j + 1][1] - K[j - 1][1]) / (K[j + 1][0] - K[j - 1][0]));
  const h = K[i + 1][0] - K[i][0], t = Math.min(1, (x - K[i][0]) / h), t2 = t * t, t3 = t2 * t;
  return (2 * t3 - 3 * t2 + 1) * K[i][1] + (t3 - 2 * t2 + t) * sl(i) * h + (-2 * t3 + 3 * t2) * K[i + 1][1] + (t3 - t2) * sl(i + 1) * h;
}
// the main lock: HS_M points round; HS_ROOT rings from its root (under the scalp, in front of the crown ball) to the crown
// ball's centre, HS_NB along the body after it. q along it: -1 the root … 0 the crown ball's centre … 1 the tip
const HS_M = 32, HS_ROOT = 5, HS_NB = 18, HS_RIDGES = 5, HS_FLAT = 0.35, HS_UP = 0.15;
const HS_ROOT_AT = [-0.055, 0.11], HS_ROOT_W = 0.6, HS_WIN = 90;   // the root: (y, z) from the crown ball's centre; its width × R0
const HS_TONE = [[-1, [0x6a, 0x44, 0x1e]], [0.3, [0x78, 0x50, 0x25]], [1.2, [0x88, 0x5c, 0x2d]], [2.7, [0x9c, 0x6e, 0x3a]]];
const HS_SHEEN = [0xc8, 0x96, 0x5a];
const hsTone = (u) => {
  for (let i = 1; i < HS_TONE.length; i++) if (u <= HS_TONE[i][0]) return mixc(HS_TONE[i - 1][1], HS_TONE[i][1], Math.max(0, (u - HS_TONE[i - 1][0]) / (HS_TONE[i][0] - HS_TONE[i - 1][0])));
  return HS_TONE[HS_TONE.length - 1][1];
};
// A lock's own parameters (P120: Twinsen's below; Zoé's, ZOE_HAIRS, from the same sweep): points(ctx) its spine's control
// points (the root under the scalp first, then q 0's point) and R0, its width's unit; u(S) the coordinate its weights and
// tones read at arc length s; width(S) its width profile (knots [q, × R0, slope?]); flat(q) its section's depth across
// (× the width); tone(u) and sheen its colours; m, root, nb, ridges, win, band: the section's points round, the rings
// before q 0 and after it, the strand ridges, the tangent's window (samples), the painted sheen band [q, spread, strength]
// Twinsen's (P106, the user's pick 23.11): the spine (x 0) from the root under the scalp, out and back through the three
// balls' centres to a soft point with a slight outward flick; u the balls' weight coordinate (hfWeights: 0 the crown
// ball's centre, 1 tuft 1, 2 tuft 2)
const HS_TWINSEN = {
  points(ctx) {
    const V = (y, z) => new THREE.Vector3(0, y, z);
    const C = ctx.balls.map((b) => V(b.c[1], b.c[2])), R = ctx.balls.map((b) => b.r);
    const e = C[2].clone().sub(C[1]).normalize(), eo = V(-e.z, e.y);   // (eo: square to e, up and back)
    const A = C[0].clone().add(V(...HS_ROOT_AT));
    const E1 = C[2].clone().addScaledVector(e, R[2] * 1.25);
    const T = E1.clone().addScaledVector(e.clone().multiplyScalar(0.75).addScaledVector(eo, 0.6).normalize(), R[2] * 0.95);   // the flick
    return { pts: [A, C[0], C[1], C[2], E1, T], R0: R[0] };
  },
  u: ({ sK: [, sB, sC, sD], R0 }) => (s) => (s < sB ? (s - sB) / R0 : s < sC ? (s - sB) / (sC - sB) : s < sD ? 1 + (s - sC) / (sD - sC) : 2 + (s - sD) / (sD - sC)),
  width: ({ sK: [, sB, sC, sD], sE }) => [[-1, HS_ROOT_W, 0.5], [0, 1, 0], [(sC - sB) / (sE - sB), 0.8], [(sD - sB) / (sE - sB), 0.56], [0.82, 0.32], [1, 0, -1.1]],
  flat: (q) => 0.95 - 0.33 * sstep(0, 0.7, q),
  tone: (u) => hsTone(u), sheen: HS_SHEEN, m: HS_M, root: HS_ROOT, nb: HS_NB, ridges: HS_RIDGES, win: HS_WIN, band: [0.3, 0.22, 0.24],
};
// the spine sampled densely by arc length (control point k at sample 100 k): point and tangent at s, the lock's u at s
function hsSpine(ctx, H) {
  const { pts: K, R0 } = H.points(ctx), V = (y, z) => new THREE.Vector3(0, y, z);
  const curve = new THREE.CatmullRomCurve3(K, false, 'centripetal');
  const NS = 100 * (K.length - 1), pts = [], L = [0];
  for (let i = 0; i <= NS; i++) { pts.push(curve.getPoint(i / NS)); if (i) L.push(L[i - 1] + pts[i].distanceTo(pts[i - 1])); }
  const sK = K.map((_, k) => L[100 * k]), sB = sK[1], sE = L[NS];
  const at = (s) => {
    let i = 0;
    while (i < NS - 1 && L[i + 1] < s) i++;
    const f = Math.min(1, Math.max(0, (s - L[i]) / (L[i + 1] - L[i] || 1)));
    // (the section's plane square to the tangent taken over ±win of the curve: square to the curve itself, the rings
    //  would cross on the inside of the bend over the crown, where it turns tighter than the lock is thick)
    const ia = Math.max(0, i - H.win), ib = Math.min(NS, i + 1 + H.win), tan = pts[ib].clone().sub(pts[ia]).normalize();
    return { p: pts[i].clone().lerp(pts[i + 1], f), t: tan, n: V(-tan.z, tan.y) };   // n: the section's up-and-back axis
  };
  const sOf = (q) => (q < 0 ? sB * (1 + q) : sB + q * (sE - sB));
  const S = { at, sOf, sK, sE, R0, A: K[0], T: K[K.length - 1] };
  S.u = H.u(S);
  return S;
}
// a normal levelled for LBA's ramp: it turns a dark colour grey where a surface faces the fixed light (mostly from above:
// N·L past 0.6 mixes in white), so the normal keeps its sideways part and loses most of its upward one (`up`); one
// turned up leans toward its own outward side o (or back). Lit from a side the hair is shaded round, from 0.27× its
// colour (the flat shade's, the darkest it gets) to its colour, never grey
function hsLevel(n, o, up = HS_UP) {
  n = n.clone().normalize();
  const h = Math.hypot(n.x, n.z);
  if (h < HS_FLAT) {
    const ol = Math.hypot(o.x, o.z), [ox, oz] = ol > 0.2 ? [o.x / ol, o.z / ol] : [0, -1];
    n.x += ox * (HS_FLAT - h) * 2; n.z += oz * (HS_FLAT - h) * 2;
  }
  if (n.y > 0) n.y *= up;
  return n.normalize();
}
// smooth normals of an indexed mesh (area-weighted), levelled; each triangle first wound to face outward (the material
// is double-sided: a triangle seen from its back would be shaded with its normal turned over)
function hsNormals(V, tris) {
  const N = V.map(() => new THREE.Vector3()), a = new THREE.Vector3(), b = new THREE.Vector3();
  for (const t of tris) {
    const [i, j, k] = t;
    a.subVectors(V[j].p, V[i].p); b.subVectors(V[k].p, V[i].p); a.cross(b);
    if (a.dot(V[i].out) + a.dot(V[j].out) + a.dot(V[k].out) < 0) { a.negate(); t[1] = k; t[2] = j; }
    N[i].add(a); N[j].add(a); N[k].add(a);
  }
  return N.map((n, i) => hsLevel(n, V[i].out));
}
// one swept tube: rings[] of points round a centre, closed by a point at each end given (null: left open, hidden)
function hsTube(V, tris, rings, poles) {
  const M = rings[0].length, base = V.length;
  rings.forEach((r) => V.push(...r));
  const id = (j, i) => base + j * M + (i % M);
  for (let j = 0; j + 1 < rings.length; j++) for (let i = 0; i < M; i++) tris.push([id(j, i), id(j + 1, i), id(j + 1, i + 1)], [id(j, i), id(j + 1, i + 1), id(j, i + 1)]);
  if (poles[0]) { const f = V.push(poles[0]) - 1; for (let i = 0; i < M; i++) tris.push([f, id(0, i + 1), id(0, i)]); }
  if (poles[1]) { const t = V.push(poles[1]) - 1, j = rings.length - 1; for (let i = 0; i < M; i++) tris.push([t, id(j, i), id(j, i + 1)]); }
}
function splineLock(ctx, strands, H = HS_TWINSEN) {
  const S = hsSpine(ctx, H), X = new THREE.Vector3(1, 0, 0), V = [], tris = [], M = H.m, [bq, bs, bk] = H.band;
  const W = H.width(S);   // the width (× R0)
  const width = (q) => S.R0 * hsProfile(W, q), flat = H.flat, G = strands ? 0.09 : 0;
  const ring = (q) => {
    const s = S.sOf(q), w = width(q), k = flat(q), { p: c, n } = S.at(s), u = S.u(s), row = [];
    const g = G * sstep(0.02, 0.3, q) * (1 + 0.4 * q) * (1 - 0.5 * sstep(0.8, 1, q)), tw = 0.9 * Math.max(0, q);
    const band = Math.exp(-(((q - bq) / bs) ** 2));
    for (let i = 0; i < M; i++) {
      const a = (2 * Math.PI * i) / M, rid = Math.cos(H.ridges * a + tw), rr = 1 + g * rid;
      const out = X.clone().multiplyScalar(Math.sin(a)).addScaledVector(n, Math.cos(a) * k);
      const p = c.clone().addScaledVector(X, w * rr * Math.sin(a)).addScaledVector(n, w * k * rr * Math.cos(a));
      // the strands: crests a little lighter, grooves darker; the painted sheen up and back, a band along the lock
      let col = H.tone(u).map((x) => x * (1 + (G ? 2.2 * g * rid : 0)));
      col = mixc(col, H.sheen, bk * sstep(0.3, 0.95, Math.cos(a)) * band * (0.75 + 0.25 * rid));
      row.push({ p, out, u, q, col: col.map((x) => Math.max(0, Math.min(255, Math.round(x)))) });
    }
    return row;
  };
  const rings = [];
  for (let j = 0; j < H.root; j++) rings.push(ring(-1 + j / H.root));
  for (let j = 0; j <= H.nb; j++) rings.push(ring(1 - (1 - j / (H.nb + 1)) ** 1.2));
  const t0 = S.at(0).t, t1 = S.at(S.sOf(1)).t, uE = S.u(S.sOf(1));
  hsTube(V, tris, rings, [{ p: S.A.clone().addScaledVector(t0, -0.01), out: t0.clone().negate(), u: -2, q: -1, col: H.tone(-2) }, { p: S.T.clone(), out: t1, u: uE, q: 1, col: H.tone(uE) }]);
  const cen = rings.map((r) => r.reduce((a, v) => a.add(v.p), new THREE.Vector3()).multiplyScalar(1 / M));
  ctx.sdf = rings.map((r, j) => ({ c: cen[j].toArray(), r: r[0].p.distanceTo(cen[j]), col: H.tone(r[0].u) }));
  ctx.lockRings = { rings: rings.map((r) => r.map((v) => v.p)), cen };
  const N = hsNormals(V, tris);
  return { verts: V.map((v, i) => [[v.p.x, v.p.y, v.p.z], v.col, v.u, [N[i].x, N[i].y, N[i].z]]), tris };
}
// HAIR-BAND (the user, 22.11: "the hair tie is missing at the edge of the scalp, where it joins the hair"; the box art's
// gold ring round the root): a slim brass cuff swept round the line where the lock comes out of the scalp, found on the
// model itself (the lock's surface against the skull's triangles), so it sits on the scalp and round the hair with no
// gap. On the head bone (it does not sway). HB_N round it × HB_S round its section.
const HB_N = 20, HB_S = 6, HB_RO = 0.0075, HB_RL = 0.012, HB_OFF = 0.0035, HB_LIFT = 0.0095;
const HB_COL = [0xb8, 0x8a, 0x34], HB_HI = [0xe8, 0xc4, 0x6c], HB_LO = [0x7a, 0x58, 0x1c];
// (a band's own: n × s segments, its section's half depth ro and half length rl, how far off the hair (off) and up from
//  the scalp (lift), its colours, the scalp's colour it sits on, and where the scalp is looked for: above minY, within reach)
const HB_TWINSEN = { n: HB_N, s: HB_S, ro: HB_RO, rl: HB_RL, off: HB_OFF, lift: HB_LIFT, col: HB_COL, hi: HB_HI, lo: HB_LO, scalp: SKIN_RGB, minY: 1.8, reach: 0.25 };
function hairBand(P, ctx, B = HB_TWINSEN) {
  const L = ctx.lockRings;
  if (!L) return;
  // the skull: the head's skin triangles near the crown (centroid, outward normal); a point's signed distance is taken
  // from the plane of the nearest
  const hb = P.bones.indexOf('head'), sk = [], v3 = (i) => new THREE.Vector3(P.pos[i * 3], P.pos[i * 3 + 1], P.pos[i * 3 + 2]);
  const skin = (v) => { if (P.col[v * 3] !== B.scalp[0] || P.col[v * 3 + 1] !== B.scalp[1] || P.col[v * 3 + 2] !== B.scalp[2]) return false; let w = 0; for (let k = 0; k < 4; k++) if (P.si[v * 4 + k] === hb) w += P.sw[v * 4 + k]; return w >= 0.99; };
  for (let t = 0, n = P.pos.length / 9; t < n; t++) {
    const i = t * 3;
    if (!skin(i) || !skin(i + 1) || !skin(i + 2)) continue;
    const a = v3(i), c = a.clone().add(v3(i + 1)).add(v3(i + 2)).multiplyScalar(1 / 3);
    if (c.y < B.minY || c.distanceTo(L.cen[0]) > B.reach) continue;
    const nf = v3(i + 1).sub(a).cross(v3(i + 2).sub(a)).normalize(), nv = new THREE.Vector3(P.nrm[i * 3], P.nrm[i * 3 + 1], P.nrm[i * 3 + 2]);
    sk.push([c, nf.dot(nv) < 0 ? nf.negate() : nf]);
  }
  const sdf = (p) => { let best = 1e9, d = 1; for (const [c, nf] of sk) { const e = p.distanceToSquared(c); if (e < best) { best = e; d = p.clone().sub(c).dot(nf); } } return d; };
  // where each line along the lock's surface comes out of the skull (every other one round it)
  const R = L.rings, M = R[0].length, E = [], O = [], T = [];
  for (let i = 0; i < M; i += 2) {
    if (sdf(R[0][i]) >= 0) return;   // (the lock's root is not under the scalp all round: no band)
    let j = 1;
    while (j < R.length && sdf(R[j][i]) < 0) j++;
    if (j >= R.length) return;
    const a = R[j - 1][i], b = R[j][i], da = sdf(a), db = sdf(b), f = da / (da - db);
    const e = a.clone().lerp(b, f), tl = b.clone().sub(a).normalize(), c = L.cen[j - 1].clone().lerp(L.cen[j], f);
    const o = e.clone().sub(c); o.addScaledVector(tl, -o.dot(tl)).normalize();
    E.push(e); O.push(o); T.push(tl);
  }
  for (let k = 0; k < 2; k++) { const e0 = E.map((p) => p.clone()); E.forEach((p, i) => p.copy(e0[i]).multiplyScalar(0.5).addScaledVector(e0[(i + 1) % E.length], 0.25).addScaledVector(e0[(i + E.length - 1) % E.length], 0.25)); }
  const cE = new THREE.CatmullRomCurve3(E, true), cO = new THREE.CatmullRomCurve3(E.map((p, i) => p.clone().add(O[i])), true), cT = new THREE.CatmullRomCurve3(E.map((p, i) => p.clone().add(T[i])), true);
  const grid = [];
  for (let k = 0; k < B.n; k++) {
    const e = cE.getPoint(k / B.n), tl = cT.getPoint(k / B.n).sub(e).normalize(), o = cO.getPoint(k / B.n).sub(e);
    o.addScaledVector(tl, -o.dot(tl)).normalize();
    const row = [];
    for (let m = 0; m < B.s; m++) {
      const b = (2 * Math.PI * m) / B.s, cb = Math.cos(b), sb = Math.sin(b);
      const p = e.clone().addScaledVector(o, B.off + B.ro * cb).addScaledVector(tl, B.lift + B.rl * sb);
      const n = hsLevel(o.clone().multiplyScalar(cb / B.ro).addScaledVector(tl, sb / B.rl), o, 0.5);
      // brass: lighter on its outer face, darker where it turns under toward the scalp
      const col = cb > 0 ? mixc(B.col, B.hi, 0.55 * cb * (0.6 + 0.4 * Math.max(0, sb))) : mixc(B.col, B.lo, -cb * 0.6);
      row.push([p, n, col]);
    }
    grid.push(row);
  }
  const put = ([p, n, col]) => { P.pos.push(p.x, p.y, p.z); P.nrm.push(n.x, n.y, n.z); P.col.push(...col); P.si.push(hb, 0, 0, 0); P.sw.push(1, 0, 0, 0); };
  for (let k = 0; k < B.n; k++) for (let m = 0; m < B.s; m++) {
    const a = grid[k][m], b = grid[(k + 1) % B.n][m], c = grid[(k + 1) % B.n][(m + 1) % B.s], d = grid[k][(m + 1) % B.s];
    const f = b[0].clone().sub(a[0]).cross(c[0].clone().sub(a[0]));   // (wound to face outward: the material is double-sided)
    (f.dot(a[1]) + f.dot(c[1]) >= 0 ? [a, b, c, a, c, d] : [a, c, b, a, d, c]).forEach(put);
  }
  ctx.bandTris = B.n * B.s * 2;
}
// the balls' vertices dropped and a lock's triangles added in their place (verts: [position, colour, u, normal?]; no
// normal: the flat shade's, down), with the balls' weights along it; the cap's painted hairline round it
function swapHair(P, ctx, { verts, tris }) {
  const drop = ctx.drop || new Set(ctx.balls.flatMap((b) => b.vs)), weights = ctx.weights || hfWeights;   // (P120: Zoé's lock names its own)
  const out = { pos: [], nrm: [], col: [], si: [], sw: [] };
  for (let v = 0, n = P.pos.length / 3; v < n; v++) {
    if (drop.has(v)) continue;
    out.pos.push(P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]); out.nrm.push(P.nrm[v * 3], P.nrm[v * 3 + 1], P.nrm[v * 3 + 2]);
    out.col.push(P.col[v * 3], P.col[v * 3 + 1], P.col[v * 3 + 2]);
    for (let k = 0; k < 4; k++) { out.si.push(P.si[v * 4 + k]); out.sw.push(P.sw[v * 4 + k]); }
  }
  const keepFrom = out.pos.length / 3;   // (CHARS-168: the lock and its tie from here on keep their look)
  for (const t of tris) for (const i of t) {
    const [p, col, u, nr] = verts[i], w = weights(u), tot = w.reduce((a, e) => a + e[1], 0);
    out.pos.push(...p); out.nrm.push(...(nr || [0, -1, 0])); out.col.push(...col);
    for (let k = 0; k < 4; k++) { out.si.push(w[k] ? P.bones.indexOf(w[k][0]) : 0); out.sw.push(w[k] ? w[k][1] / tot : 0); }
  }
  Object.assign(P, out);
  P.c168keep = keepFrom; P.c168paint = null;
  ctx.cap = [0.02, 0.065]; ctx.front ??= [0.06, 0.12];
}
const LOOK_MODEL = {
  hairtone(P) { for (const [from, bone, min, to] of HAIRTONE) for (const v of lookVerts(P, from, bone, min)) P.col.splice(v * 3, 3, ...to); },
  haircap(P, ctx) { ctx.cap = [0.02, 0.065]; ctx.front = [0.06, 0.12]; },
  hairline(P, ctx) { ctx.line = { w: 0.11, col: [0xb0, 0x93, 0x70], k: 0.7, tilt: 0.3, front: [0.1, 0.17] }; ctx.front ??= [0.06, 0.12]; },
  hairform(P, ctx) { if (!ctx.sdf) swapHair(P, ctx, hairLock(ctx)); },
  // (the scalp painted round a spline lock gets the lock's levelled normals, not the flat shade's)
  hairspline(P, ctx) { if (!ctx.sdf) { swapHair(P, ctx, splineLock(ctx, true)); ctx.capLevel = true; } },
  hairsmooth(P, ctx) { if (!ctx.sdf) { swapHair(P, ctx, splineLock(ctx, false)); ctx.capLevel = true; } },
  hairband: hairBand,
};
// P120 ZOE-HAIR (the user, 24.11, a photo of the screen and LBA2's box art: "Zoé's hair should be like Twinsen's"; the
// pale cap, the pale little ponytail and the thin band read bald; docs/lba-maturity/P120.md): her ponytail and its tie
// rebuilt with Twinsen's spline lock and band (splineLock, hairBand) on her own parameters, golden blonde (warmer and more
// saturated than the model's #e3af53, which the ramp's lit top turned to near-white cream), a chunky green tie at its
// root, rising from the crown and sweeping up and back like the box art's; the swept-up hair over the skull (the model's
// own surface, cut along the hairline) the same gold, combed toward the tie in soft streaks, its normals levelled like
// Twinsen's lock so the top of the head is no longer washed pale. Her face, body and outfit are not touched (the model's
// other vertices pass through unchanged). Applied to the loaded model (lookModel) so every Zoé — the yard, the film, the
// chapters, the hero's own Zoé body, the statue — gets it. ?zoehair=a|b|c picks the variant (the setting `zoeHair` the
// same), ?zoehair=old the model's own hair. The ponytail's weights pass from the head (to just past the tie) to tail0–2
// along it, as the old ponytail's did, so the rig's follow-through still sways it. ZOE-HAIR-2 (the user after v153): the
// gold over the skull is gone by default: her scalp bare skin like Twinsen's, only the lock and the tie (zoeBare below).
const ZH_HAIR = [0xe3, 0xaf, 0x53], ZH_TRIM = [0x3f, 0x7b, 0x47];   // (the model's hair and trim colours: tools/blender/zoe_poly.py)
const ZH_TONE = [[-2, [0xa0, 0x64, 0x10]], [0, [0xbc, 0x7c, 0x14]], [0.45, [0xd2, 0x94, 0x1c]], [1, [0xe2, 0xaa, 0x30]]];
const zhTone = (u) => {
  for (let i = 1; i < ZH_TONE.length; i++) if (u <= ZH_TONE[i][0]) return mixc(ZH_TONE[i - 1][1], ZH_TONE[i][1], Math.max(0, (u - ZH_TONE[i - 1][0]) / (ZH_TONE[i][0] - ZH_TONE[i - 1][0])));
  return ZH_TONE[ZH_TONE.length - 1][1];
};
// her lock: control points [x, y, z] (m, on the model; the root under the scalp at the back of the crown, then the tie),
// widths [q, × 3 cm, slope?] (gathered at the tie, full over the top, tapering to the tip); u is q (-1 the root … 0 the tie
// … 1 the tip); weights along q
const zhLock = ({ pts, w, flat = 0.12 }) => ({
  points: () => ({ pts: pts.map((p) => new THREE.Vector3(...p)), R0: 0.03 }),
  u: ({ sK: [, sB], sE }) => (s) => (s < sB ? s / sB - 1 : (s - sB) / (sE - sB)),
  width: () => w, flat: (q) => 0.95 - flat * sstep(0, 0.8, q),
  tone: zhTone, sheen: [0xf0, 0xc8, 0x58], m: 28, root: 5, nb: 26, ridges: 6, win: 90, band: [0.32, 0.3, 0.3],
});
const ZH_PLAN = [['head', 0.04], ['tail0', 0.22], ['tail1', 0.5], ['tail2', 0.82]];
const zhWeights = (q) => {
  if (q <= ZH_PLAN[0][1]) return [['head', 1]];
  for (let i = 0; i + 1 < ZH_PLAN.length; i++) {
    if (q > ZH_PLAN[i + 1][1]) continue;
    const t = sstep(ZH_PLAN[i][1], ZH_PLAN[i + 1][1], q);
    return [[ZH_PLAN[i][0], 1 - t], [ZH_PLAN[i + 1][0], t]].filter((e) => e[1] > 1e-4);
  }
  return [['tail2', 1]];
};
const ZH_W = [[-1, 0.95, 0.3], [0, 0.95, 0], [0.12, 1.4], [0.32, 2.2], [0.55, 2.1], [0.78, 1.4], [0.92, 0.7], [1, 0, -1.1]];
// the variants: a, the box art's (tall, swept up from the crown, over and back, falling behind her head to a tip that flicks
// out); b, calmer (it rises less and falls closer behind, the tip turned in); c, a's sweep with the tip curled under and
// forward into a C
export const ZOE_HAIRS = {
  a: zhLock({ pts: [[0, 1.905, -0.112], [0, 1.985, -0.125], [0.002, 2.06, -0.145], [0.006, 2.105, -0.215], [0.01, 2.09, -0.305], [0.014, 2.03, -0.365], [0.016, 1.945, -0.39], [0.016, 1.885, -0.385], [0.014, 1.845, -0.41]], w: ZH_W }),
  b: zhLock({ pts: [[0, 1.905, -0.112], [0, 1.98, -0.13], [0.002, 2.025, -0.17], [0.006, 2.04, -0.245], [0.01, 2.02, -0.32], [0.013, 1.95, -0.355], [0.014, 1.875, -0.36], [0.013, 1.815, -0.345], [0.011, 1.78, -0.32]], w: ZH_W }),
  c: zhLock({ pts: [[0, 1.905, -0.112], [0, 1.985, -0.122], [0.002, 2.07, -0.135], [0.006, 2.12, -0.205], [0.01, 2.11, -0.3], [0.014, 2.04, -0.365], [0.016, 1.95, -0.385], [0.016, 1.89, -0.35], [0.014, 1.895, -0.295]], w: ZH_W }),
};
// her tie: chunkier than his brass cuff (the box art's round green tie), in her trims' green; found on her hair over the
// skull (the model's hair colour on the head bone) where his is found on his scalp
const ZH_BAND = { n: 24, s: 8, ro: 0.0095, rl: 0.014, off: 0.005, lift: 0.011, col: ZH_TRIM, hi: [0x74, 0xb0, 0x78], lo: [0x24, 0x4c, 0x2c], scalp: ZH_HAIR, minY: 1.85, reach: 0.12 };
// the hair over the skull: its gold, combed toward the tie (k streaks round it, ± amp), darker by the tie; normals levelled
const ZH_CAP = { col: [0xc6, 0x88, 0x18], root: [0xa8, 0x6c, 0x12], k: 13, amp: 0.1, up: 0.2 };
// ZOE-HAIR-2 (the user, 24.11 after v153: "in the box art she has no hair around the ponytail — like Twinsen's: there is
// the tie, and the hair comes out of it; apart from that there is no hair on the head"): by default her skull is bare
// skin like his (zoeBare, below), only the lock and the tie; `-cap` after the variant (?zoehair=a-cap) keeps v153's gold
// hair over the skull, for the comparison; `-bigtie` a rounder, chunkier tie (the box art's green knob) on the bare scalp
const ZOE_HAIR_RAW = (() => {
  let s = '';
  try { s = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('zoehair')) || JSON.parse(localStorage.getItem('sunshard_settings_v1'))?.zoeHair || ''; } catch { /* no storage */ }
  return String(s).trim().toLowerCase();
})();
const ZOE_HAIR_OPT = ZOE_HAIR_RAW.split('-').slice(1);
export const ZOE_SCALP = ZOE_HAIR_OPT.includes('cap') ? 'cap' : 'bare';
const ZOE_BIGTIE = ZOE_HAIR_OPT.includes('bigtie');
export const ZOE_HAIR = (() => {
  const s = ZOE_HAIR_RAW.split('-')[0];
  return s === 'old' || ZOE_HAIRS[s] ? s : 'a';
})();
// the bare scalp. The model's hair over the skull is the head's own surface cut along a hairline and raised 3.5–5.5 mm off
// the skull (tools/blender/zoe_poly.py, ZOE-LOOK-38: HAIRLINE, HC, the lift; ZH 1.95 m per H): that lift is taken off
// again (each point moved back toward HC along the same line: the designed skull's dome, no step at the old hairline),
// the surface painted her own skin, and its normals made smooth over the skull and the forehead it now runs into (the
// skin's, not levelled: lit as skin). Then the tie is found on that skin as Twinsen's is on his, and the skin right round
// the tie shaded a little darker (the tie's and the lock's shadow on the scalp, as his scalp by his tie).
const ZH_SKIN = [0xd9, 0xa6, 0x79], ZH_SEAT = { col: [0xb2, 0x80, 0x58], k: 0.5, d: [0.004, 0.035] };
const ZH_M = 1.95, ZH_HC = [0, 0.935 * 1.95, -0.03 * 1.95];
const ZH_LINE = [[0, 0.958], [30, 0.956], [60, 0.949], [85, 0.937], [100, 0.925], [120, 0.905], [145, 0.889], [180, 0.881]];
const zhLift = (p) => {
  const x = p[0] / ZH_M, z = p[2] / ZH_M, th = (Math.atan2(Math.abs(x), z + 0.025) * 180) / Math.PI;
  let line = ZH_LINE[ZH_LINE.length - 1][1];
  for (let i = 0; i + 1 < ZH_LINE.length; i++) if (th <= ZH_LINE[i + 1][0]) { const [a0, y0] = ZH_LINE[i], [a1, y1] = ZH_LINE[i + 1]; line = y0 + ((y1 - y0) * (th - a0)) / (a1 - a0); break; }
  return (0.0035 + 0.002 * sstep(0.95 * ZH_M, 0.99 * ZH_M, p[1])) * sstep(-0.003, 0.012, p[1] / ZH_M - line);
};
const ZH_BAND_BARE = { ...ZH_BAND, scalp: ZH_SKIN };
const ZH_BAND_BIG = { ...ZH_BAND_BARE, ro: 0.014, rl: 0.019, off: 0.004, lift: 0.015 };
// ZOE-HEAD (the user, 24.11, on the bare scalp: "that's excellent, but her head shape is strange"; then "try to match the
// shape of Twinsen's head"): with the hair gone her cranium read as a tall egg reaching far up and back. Twinsen's cranium
// as built (assets/poly/twinsen.json, his skin above his eyes) is very nearly an ellipsoid (rms 0.3 mm): x semi-axis
// 15.2 cm; in the side plane 13.9 cm along a line tipped 25° from straight down toward the back and 15.1 cm square to it;
// its centre 1.4 cm above his eyes' pivot and 14.9 cm behind it. ZH_TW holds it. Her new cranium is that ellipsoid
// scaled to her head (k: her eyes' spacing and eye-to-chin against his, 0.69 / 0.73 → 0.71; across, kx 0.69: she is
// narrower) and placed by her eyes as his by his (her eye pivot + k × his offset). Her points move toward it along the
// line from its centre by a weight that is 0 below a line round the head (above the brows in front, above the earrings
// at the sides, down to the nape behind) and 1 a few centimetres above it, so the face, brows, lashes, earrings, neck
// and body are not touched and the reshaped skull runs into the kept skin without a step. Behind and below, the target
// keeps clear of the neck (a soft union with a cylinder round it), so the nape still covers the neck's top.
// ?zoehead=almond-m (default since P134, 25.11) | almond-s (P131's, v168–v169) | twinsen (the default before) | round (a little fuller: k 0.77) | current (the bare skull as v154: the comparison) | ZOE-HEAD-2's
// tall | tall-long | egg (below, ZOE_HEADS). The
// lock and the tie move with the crown (zoeHair).
const ZH_TW = { ax: 0.15192, a: [0.13867, 0.15100], ang: [-155.41, -65.41], off: [0.01433, -0.14902] };
const ZH_EGG = {
  tall: { c: [0.015, -0.086], tip: 8, up: 0.15, down: 0.115, x: 0.1, z: 0.096, zb: 0.1, taper: 0.16, tp: 2 },
  egg: { c: [0.02, -0.086], tip: 6, up: 0.17, down: 0.115, x: 0.096, z: 0.094, zb: 0.096, taper: 0.24, tp: 2 },
  // ZOE-HEAD-4 (P131): the same form fitted to LBA2's in-game Zoé (lba2remake's render of the original data; looked at and
  // measured only, nothing of it stored): her cranium scaled to our standing height and set at our eyes and forehead,
  // sampled over the part of the head the reshape moves (rms 4.7 mm). An almond lying back: its long axis tipped 64° from
  // straight up, reaching 16.5 cm back and up from a centre 12 cm behind the eyes, narrowing a little toward that end
  almond: { c: [0.0071, -0.1219], tip: 64.4, up: 0.1651, down: 0.0965, x: 0.1042, z: 0.089, zb: 0.1523, taper: 0.1061, tp: 2 },
};
const ZH_CHIN = { L: 0.02, pt: 0.3, fw: 0.6 };
const ZOE_HEADS = {
  twinsen: { k: 0.71, kx: 0.69 }, round: { k: 0.77, kx: 0.69, dz: -0.008 },
  // ZOE-HEAD-2 (P126, the user 24.11: "too round — not like the original, and not like Twinsen's head"; an LBA2 render of
  // the two of them, looked at only): her head a tall narrow egg, the cranium rising and narrowing up into the tie, the
  // tie on its top. egg: its centre [up, forward] of her eye pivot (m), the long axis tipped `tip`° back from straight up,
  // semi-axes up / down that axis (m), across (x) and front-back square to it (z in front, zb behind), `taper` the
  // narrowing toward the top (the cross-section × 1 − taper·(s/up)^tp); tie: the tie set on the egg `tie`° back from its top
  // (the lock carried with it). chin: the face below the lips drawn down L m, forward fw·L and in to a point (× 1 − pt)
  tall: { egg: ZH_EGG.tall, tie: 4 },
  'tall-long': { egg: ZH_EGG.tall, tie: 4, chin: ZH_CHIN },
  egg: { egg: ZH_EGG.egg, tie: 4, chin: ZH_CHIN },
  // ZOE-HEAD-3 (P126, the user 24.11 after the tall heads: "all terrible — try to copy Twinsen's head"): Twinsen's own head
  // shell put on her (zoeTwinHead, below). twin: g his head's size (1 = his, as big as on him), nose hers or his
  'twin-head': { twin: { g: 1, nose: 'hers' } },
  'twin-head-s': { twin: { g: 0.92, nose: 'hers' } },
  'twin-head-nose': { twin: { g: 1, nose: 'his' } },
  // ZOE-HEAD-4 (P131, the user 25.11: "still very strange … maybe more like an almond"; "check LBA2's model of Zoé"):
  // LBA2's head is as wide as hers and 8 % taller, but 39 % deeper — a long almond lying back from the face, its far end
  // the back-top of the head, where LBA2's ponytail springs. almond: that cranium (ZH_EGG.almond), the tie on its far end
  // (`tie`° past the long axis); almond-s: half of the way there from today's head (mix: each point a share `a` of the way
  // from where today's `twinsen` puts it); almond-chin: almond + LBA2's longer face (its chin 2 cm lower under the eyes
  // than hers: ZH_CHIN, as ZOE-HEAD-2's tall-long)
  almond: { egg: ZH_EGG.almond, tie: 0 },
  'almond-s': { egg: ZH_EGG.almond, tie: 0, mix: { of: { k: 0.71, kx: 0.69 }, a: 0.5 } },
  // (almond-m: three quarters of the way — the user's pick 25.11 on the desktop: almond-s "too round", the full almond and
  //  almond-chin "not wow")
  'almond-m': { egg: ZH_EGG.almond, tie: 0, mix: { of: { k: 0.71, kx: 0.69 }, a: 0.75 } },
  'almond-chin': { egg: ZH_EGG.almond, tie: 0, chin: ZH_CHIN },
};
export const ZOE_HEAD = (() => {
  let s = '';
  try { s = (typeof location !== 'undefined' && new URLSearchParams(location.search).get('zoehead')) || JSON.parse(localStorage.getItem('sunshard_settings_v1'))?.zoeHead || ''; } catch { /* no storage */ }
  s = String(s).trim().toLowerCase();
  return s === 'current' || ZOE_HEADS[s] ? s : 'almond-m';   // (P134, the user 25.11 on the desktop: almond-m, three quarters to the almond; ?zoehead=almond-s is v168's, twinsen the head before)
})();
// the band the weight rises over (y from, y to, m) by the angle round the head from the front (as the hairline's)
// (the brows end at 50°, the earrings hang at 100–111° below 1.77 m; behind them it reaches down to the head's underside:
//  the old egg's lower back goes too, no ledge under it)
const ZHD_BAND = [[0, 1.866, 1.94], [50, 1.866, 1.935], [70, 1.835, 1.91], [90, 1.80, 1.88], [100, 1.785, 1.86], [118, 1.745, 1.85], [135, 1.68, 1.83], [155, 1.66, 1.81], [180, 1.66, 1.80]];
const ZHD_NECK = { z: -0.03, r: 0.056, k: 0.03 };
const zhdLerp = (th, j) => {
  for (let i = 0; i + 1 < ZHD_BAND.length; i++) if (th <= ZHD_BAND[i + 1][0]) { const a = ZHD_BAND[i], b = ZHD_BAND[i + 1]; return a[j] + ((b[j] - a[j]) * (th - a[0])) / (b[0] - a[0]); }
  return ZHD_BAND[ZHD_BAND.length - 1][j];
};
// ZOE-HEAD-2's egg: the distance from its centre along a unit direction u to its surface (a march out, then halved)
function zhEggR(E, u) {
  const t = (E.tip * Math.PI) / 180, ay = [Math.cos(t), -Math.sin(t)], az = [Math.sin(t), Math.cos(t)];   // ([y, z]: the long axis, up and back; square to it, forward)
  const F = (r) => {
    const s = r * (u[1] * ay[0] + u[2] * ay[1]), b = r * (u[1] * az[0] + u[2] * az[1]), a = r * u[0];
    const g = Math.max(0.05, 1 - E.taper * (Math.max(0, s) / E.up) ** (E.tp || 1));
    return (s / (s > 0 ? E.up : E.down)) ** 2 + ((a / E.x) ** 2 + (b / (b > 0 ? E.z : E.zb ?? E.z)) ** 2) / (g * g);
  };
  let lo = 0, hi = 0.004;
  while (F(hi) < 1 && hi < 0.4) { lo = hi; hi += 0.004; }
  for (let i = 0; i < 20; i++) { const m = (lo + hi) / 2; if (F(m) < 1) lo = m; else hi = m; }
  return (lo + hi) / 2;
}
// ZOE-HEAD-2 tall-long: the chin drawn down and in to a soft point — the skin below her lower lip (it ends 9.6 cm under the
// eyes) in front of the neck, more the lower and the further forward; the lips, the mouth and everything above them kept
function zhChin(eye, C) {
  return (p) => {
    const w = sstep(eye[1] - 0.1, eye[1] - 0.14, p[1]) * sstep(eye[2] - 0.066, eye[2] - 0.022, p[2]);
    if (w <= 0) return null;
    return [p[0] * (1 - C.pt * w), p[1] - C.L * w, p[2] + C.fw * C.L * w];
  };
}
function zoeHeadShape(eye, S) {
  const k = S.k || 0.71, c = S.egg ? [0, eye[1] + S.egg.c[0], eye[2] + S.egg.c[1]] : [0, eye[1] + k * ZH_TW.off[0], eye[2] + k * ZH_TW.off[1] + (S.dz || 0)];
  const e = ZH_TW.ang.map((g) => [Math.cos((g * Math.PI) / 180), Math.sin((g * Math.PI) / 180)]), a = ZH_TW.a.map((x) => x * k), ax = ZH_TW.ax * (S.kx || 0.69);
  const chin = S.chin && zhChin(eye, S.chin), other = S.mix && zoeHeadShape(eye, S.mix.of);
  const f = (p0) => {
    const pc = chin && chin(p0), p = pc || p0;
    const th = (Math.atan2(Math.abs(p[0]), p[2] + 0.025) * 180) / Math.PI, w = sstep(zhdLerp(th, 1), zhdLerp(th, 2), p[1]);
    if (w <= 0) { if (pc) pc.chin = true; return pc; }   // (the chin alone: it keeps the face's own normals, zoeBare)
    const d = p.map((x, i) => x - c[i]), r = Math.hypot(...d), u = d.map((x) => x / r);
    let rt = S.egg ? zhEggR(S.egg, u) : 1 / Math.sqrt((u[0] / ax) ** 2 + ((u[1] * e[0][0] + u[2] * e[0][1]) / a[0]) ** 2 + ((u[1] * e[1][0] + u[2] * e[1][1]) / a[1]) ** 2);
    if (u[1] < 0) {   // (below the centre: not inside the cylinder round the neck, joined softly; never pushed out past
      //  where it was or the ellipsoid: a line steeply down meets the cylinder far below)
      const A = u[0] * u[0] + u[2] * u[2], oz = ZHD_NECK.z - c[2], B = -2 * u[2] * oz, C = oz * oz - ZHD_NECK.r ** 2;
      const rn = A > 1e-6 ? (-B + Math.sqrt(Math.max(0, B * B - 4 * A * C))) / (2 * A) : 0;
      const h = Math.min(1, Math.max(0, 0.5 + (0.5 * (rn - rt)) / ZHD_NECK.k));
      rt = Math.min(rt * (1 - h) + rn * h + ZHD_NECK.k * h * (1 - h), Math.max(r, rt));
    }
    const rr = r + w * (rt - r), q = c.map((x, i) => x + u[i] * rr);
    if (!other) return q;
    // (ZOE-HEAD-4 almond-s: the point a share `mix.a` of the way from where today's head puts it to where this one does)
    const q0 = other(p0);
    return q0 ? q0.map((x, i) => x + S.mix.a * (q[i] - x)) : q;
  };
  f.c = c;
  if (S.tie != null) { const t = ((S.egg.tip + S.tie) * Math.PI) / 180; f.tie = [0, Math.cos(t), -Math.sin(t)]; }
  return f;
}
// the lock (its spline's control points) moved as the skull right under its tie moved: the reshaped point nearest the line
// from the new dome's centre through the tie gives the move, so the lock still rises from the tie on the crown, as far
// out of the scalp as before, its shape above the tie as it was. Its root (under the scalp) is turned to point from the
// tie toward the dome's centre, as far as before: on the rounder, shorter skull the old root would come out behind
function zoeLockOnCrown(H, c, disp, tie = null) {
  const { pts } = H.points(), t = pts[1].toArray(), dt = t.map((x, i) => x - c[i]), lt = Math.hypot(...dt);
  let best = null, bc = -2, at = null;
  for (const [p, q] of disp) {
    const d = p.map((x, i) => x - c[i]), cs = (d[0] * dt[0] + d[1] * dt[1] + d[2] * dt[2]) / (Math.hypot(...d) * lt);
    if (cs > bc) { bc = cs; best = q.map((x, i) => x - p[i]); at = p; }
  }
  if (!best) return H;
  // (ZOE-HEAD-2: the tie set on the new skull at a chosen place — `tie`, a direction from the egg's centre — and the lock
  //  carried there whole: the move from the old scalp under the tie to the new scalp point nearest that direction)
  if (tie) {
    let bt = -2;
    for (const [, q] of disp) {
      const d = q.map((x, i) => x - c[i]), cs = (d[0] * tie[0] + d[1] * tie[1] + d[2] * tie[2]) / Math.hypot(...d);
      if (cs > bt) { bt = cs; best = q.map((x, i) => x - at[i]); }
    }
  }
  const mv = new THREE.Vector3(...best);
  const C = new THREE.Vector3(...c);
  return { ...H, moved: mv, points: () => {
    const o = H.points(), q = o.pts.map((p) => p.clone().add(mv));
    q[0] = q[1].clone().addScaledVector(C.clone().sub(q[1]).normalize(), o.pts[0].distanceTo(o.pts[1]));
    return { ...o, pts: q };
  } };
}
// ZOE-HEAD-3 (P126; docs/lba-maturity/ZOE-HEAD-3.md): Twinsen's head on her. Every head so far kept her own narrow face
// and jaw and only reshaped the skull, so it read as a small bulb on a long neck; his head (assets/poly/twinsen.json, the
// head bone's skin shell: 31 cm across, the face filling it, broad smooth cheeks, a rounded jaw) is taken whole instead.
//  - her skull, face skin and hair cap (and her nose, for nose 'his') are taken out; his shell (and his nose pieces, for
//    'his') put in, painted her skin, rigid on her head bone. It sits on her neck as it sits on his: g × his offsets from
//    the foot of the neck and from the neck's axis (ZT_NECK), so her eyes stand where his stand, the head in front of the
//    neck as his is.
//  - her features are carried onto it: a similarity F (her eyes' mid-point → the new one, × f) and then each point set
//    back onto the new surface as far out (× f) as it stood off her old one, along the same ray from a centre inside both
//    heads (c → F(c)): brows, lid lines, lips (and her nose, 'hers') point by point, so they lie on his rounder face; the
//    eyes, the mouth and the earrings whole (their pivots set so, their shapes × f), so the blink, the gaze, the talk and
//    the mouth's drop work as before. f = g × fs: her eyes' spacing, eye-to-mouth and eye-to-chin are 0.65–0.73 of his,
//    so fs 1.38 puts them where his features are and the face fills the head as his does.
//  - her neck is drawn up into the bigger head (its top to where his neck enters his) and widened toward the top, so the
//    nape runs into the head with no step and no thin stalk under it.
//  - the lock and its tie: carried whole to the new crown, `tie`° back from straight up from the new centre (P120 a: the
//    tie high, as the user picked), as far out of the scalp as before; its root aimed at the centre.
const ZT_NECK = { her: [1.51, -0.03, 0.042, 1.706], his: [1.539, 0.0955, 0.0755, 1.785] };   // (foot of the neck y, axis z, radius at the top, top y: measured on the models)
const ZT_EAR = [0xd6, 0xa2, 0x3a], ZT_LIP = [0xb3, 0x2b, 0x27], ZT_FS = 1.38, ZT_FM = 0.85, ZT_FN = 0.8, ZT_KE = 1.1, ZT_TIE = 30;
function ztPieces(P) {
  const n = P.pos.length / 3, par = new Int32Array(n).map((_, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; }, seen = new Map();
  for (let v = 0; v < n; v++) {
    const k = `${P.pos[v * 3].toFixed(5)},${P.pos[v * 3 + 1].toFixed(5)},${P.pos[v * 3 + 2].toFixed(5)},${P.col[v * 3]},${P.col[v * 3 + 1]},${P.col[v * 3 + 2]}`;
    if (seen.has(k)) join(v, seen.get(k)); else seen.set(k, v);
    if (v % 3 === 2) { join(v, v - 1); join(v, v - 2); }
  }
  const m = new Map();
  for (let v = 0; v < n; v++) { const r = find(v); if (!m.has(r)) m.set(r, []); m.get(r).push(v); }
  return [...m.values()];
}
// the farthest crossing of a ray (o + t·u, t > 0) with a list of triangles (9 numbers each); -1 for none
function ztRay(tri, o, u) {
  let best = -1;
  for (let i = 0; i < tri.length; i += 9) {
    const ax = tri[i], ay = tri[i + 1], az = tri[i + 2];
    const e1x = tri[i + 3] - ax, e1y = tri[i + 4] - ay, e1z = tri[i + 5] - az, e2x = tri[i + 6] - ax, e2y = tri[i + 7] - ay, e2z = tri[i + 8] - az;
    const px = u[1] * e2z - u[2] * e2y, py = u[2] * e2x - u[0] * e2z, pz = u[0] * e2y - u[1] * e2x, det = e1x * px + e1y * py + e1z * pz;
    if (Math.abs(det) < 1e-12) continue;
    const id = 1 / det, tx = o[0] - ax, ty = o[1] - ay, tz = o[2] - az, b1 = (tx * px + ty * py + tz * pz) * id;
    if (b1 < -1e-6 || b1 > 1 + 1e-6) continue;
    const qx = ty * e1z - tz * e1y, qy = tz * e1x - tx * e1z, qz = tx * e1y - ty * e1x, b2 = (u[0] * qx + u[1] * qy + u[2] * qz) * id;
    if (b2 < -1e-6 || b1 + b2 > 1 + 1e-6) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * id;
    if (t > best) best = t;
  }
  return best;
}
// the surface's distance from o along u; where a ray slips through a gap (an eye's or the nose's hole), the mean of a
// ring of rays round it
function ztR(tri, o, u) {
  const r = ztRay(tri, o, u);
  if (r > 0) return r;
  const a = Math.abs(u[1]) < 0.9 ? [0, 1, 0] : [1, 0, 0];
  const e1 = [u[1] * a[2] - u[2] * a[1], u[2] * a[0] - u[0] * a[2], u[0] * a[1] - u[1] * a[0]], l1 = Math.hypot(...e1);
  const e1n = e1.map((x) => x / l1), e2 = [u[1] * e1n[2] - u[2] * e1n[1], u[2] * e1n[0] - u[0] * e1n[2], u[0] * e1n[1] - u[1] * e1n[0]];
  for (const s of [0.06, 0.12, 0.2]) {
    let sum = 0, k = 0;
    for (let j = 0; j < 8; j++) {
      const c = Math.cos((j * Math.PI) / 4) * s, d = Math.sin((j * Math.PI) / 4) * s;
      const w = u.map((x, i) => x + c * e1n[i] + d * e2[i]), lw = Math.hypot(...w), t = ztRay(tri, o, w.map((x) => x / lw));
      if (t > 0) { sum += t; k++; }
    }
    if (k >= 4) return sum / k;
  }
  return -1;
}
function zoeTwinHead(P, T, S, pieces, drop, hb) {
  const is = (Q, v, c) => Q.col[v * 3] === c[0] && Q.col[v * 3 + 1] === c[1] && Q.col[v * 3 + 2] === c[2];
  const onHead = (Q, b, v) => { let w = 0; for (let k = 0; k < 4; k++) if (Q.si[v * 4 + k] === b) w += Q.sw[v * 4 + k]; return w; };
  // her pieces: the skull/face shell (the largest skin piece all on the head), the nose (the other skin piece(s) there),
  // the hair cap; her features (every other piece all on the head); her neck (skin, partly on the head)
  const all = pieces.filter((vs) => !drop.has(vs[0]) && vs.every((v) => onHead(P, hb, v) >= 0.99));
  const skin = all.filter((vs) => is(P, vs[0], ZH_SKIN)).sort((a, b) => b.length - a.length);
  const shell = skin[0], nose = skin.slice(1).flat(), cap = all.filter((vs) => is(P, vs[0], ZH_HAIR)).flat();
  const feats = all.filter((vs) => vs !== shell && !is(P, vs[0], ZH_SKIN) && !is(P, vs[0], ZH_HAIR));
  const neck = pieces.filter((vs) => is(P, vs[0], ZH_SKIN) && vs.some((v) => onHead(P, hb, v) > 0.01) && vs.some((v) => onHead(P, hb, v) < 0.99)).flat();
  // his: the shell and the nose pieces (skin, all on his head)
  const tb = T.bones.indexOf('head');
  const tsk = ztPieces(T).filter((vs) => is(T, vs[0], SKIN_RGB) && vs.every((v) => onHead(T, tb, v) >= 0.99)).sort((a, b) => b.length - a.length);
  if (!shell || !tsk.length || !P.eyes?.length || !T.eyes?.length) return null;
  const tShell = tsk[0], tNose = tsk.slice(1).flat();
  const g = S.g, f = g * (S.fs || ZT_FS), Eh = [0, T.eyes[0].pivot[1], T.eyes[0].pivot[2]], Eo = [0, P.eyes[0].pivot[1], P.eyes[0].pivot[2]];
  let lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9];
  for (const v of tShell) for (let i = 0; i < 3; i++) { lo[i] = Math.min(lo[i], T.pos[v * 3 + i]); hi[i] = Math.max(hi[i], T.pos[v * 3 + i]); }
  const Ch = [0, (lo[1] + hi[1]) / 2, (lo[2] + hi[2]) / 2];
  const Y = [0, ZT_NECK.her[0] + g * (Eh[1] - ZT_NECK.his[0]) + (S.dy || 0), ZT_NECK.her[1] + g * (Eh[2] - ZT_NECK.his[1])];
  const G = (p) => p.map((x, i) => Y[i] + g * (x - Eh[i])), F = (p) => p.map((x, i) => Y[i] + f * (x - Eo[i]));
  const co = Eo.map((x, i) => x + (g / f) * (Ch[i] - Eh[i])), cn = G(Ch);
  const tris = (Q, vs, M) => { const out = new Float64Array(vs.length * 3); vs.forEach((v, k) => { const p = M([Q.pos[v * 3], Q.pos[v * 3 + 1], Q.pos[v * 3 + 2]]); out[k * 3] = p[0]; out[k * 3 + 1] = p[1]; out[k * 3 + 2] = p[2]; }); return out; };
  const triOld = tris(P, [...shell, ...cap], (p) => p), triNew = tris(T, tShell, G);
  // a point of her face set on the new head: along its ray from the old centre, as far off the new surface (× f) as it
  // stood off the old one
  const snap = (p) => {
    const d = p.map((x, i) => x - co[i]), r = Math.hypot(...d), u = d.map((x) => x / r);
    const ro = ztR(triOld, co, u), rn = ztR(triNew, cn, u);
    if (ro < 0 || rn < 0) return F(p);
    return cn.map((x, i) => x + u[i] * (rn + f * (r - ro)));
  };
  const out = { pos: [], nrm: [], col: [], si: [], sw: [] }, gone = new Set([...shell, ...cap, ...(S.nose === 'his' ? nose : [])]);
  const moveTo = new Map();   // (feature vertex → its new place)
  // (the lips and her nose a little smaller than × f, so the face keeps her small nose and her mouth not too wide on
  //  the broader face: the lips about the mouth's pivot × fm, the nose about its root × fn, before they are set on)
  const M0 = P.mouths?.[0]?.pivot || Eo, fm = S.fm ?? ZT_FM, fn = S.fn ?? ZT_FN;
  let nz = 1e9; for (const v of nose) nz = Math.min(nz, P.pos[v * 3 + 2]);
  const nr0 = [0, 0, 0]; let nk = 0;
  for (const v of nose) if (P.pos[v * 3 + 2] < nz + 0.008) { nr0[1] += P.pos[v * 3 + 1]; nr0[2] += P.pos[v * 3 + 2]; nk++; }
  const N0 = [0, nr0[1] / (nk || 1), nr0[2] / (nk || 1)];
  const pre = (v, A, k) => [0, 1, 2].map((i) => A[i] + k * (P.pos[v * 3 + i] - A[i]));
  for (const vs of feats.concat(S.nose === 'his' ? [] : [nose])) {
    if (!vs.length) continue;
    if (vs === nose || is(P, vs[0], ZT_LIP)) { const [A, k] = vs === nose ? [N0, fn] : [M0, fm]; for (const v of vs) moveTo.set(v, snap(pre(v, A, k))); continue; }
    if (is(P, vs[0], ZT_EAR)) {
      // (an earring whole, her own size × ke: its top, where it hangs from the head, set just into the new surface, and the
      //  hoop turned about it to lie along the head's side below, as it hung along hers: with no ear to hang from, a hoop
      //  hanging straight down off the side of the bigger head would stand off its jaw)
      let top = vs[0], bot = vs[0];
      for (const v of vs) { if (P.pos[v * 3 + 1] > P.pos[top * 3 + 1]) top = v; if (P.pos[v * 3 + 1] < P.pos[bot * 3 + 1]) bot = v; }
      const at = (v) => [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], a = at(top), ke = S.ke ?? ZT_KE, h = (a[1] - P.pos[bot * 3 + 1]) * ke;
      const onNew = (d) => { const l = Math.hypot(...d), u = d.map((x) => x / l); return cn.map((x, i) => x + u[i] * ztR(triNew, cn, u)); };
      const da = a.map((x, i) => x - co[i]), A = onNew(da), n0 = Math.hypot(...da), B = onNew([A[0] - cn[0], A[1] - h - cn[1], A[2] - cn[2]]);
      const Ap = A.map((x, i) => x + (da[i] / n0) * 0.001);
      // the turn: about the horizontal line square to the outward direction, by the angle between straight down and A → B
      const ab = B.map((x, i) => x - A[i]), out = [A[0] - cn[0], 0, A[2] - cn[2]], lo = Math.hypot(...out), o = out.map((x) => x / lo);
      const th = Math.atan2(-(ab[0] * o[0] + ab[2] * o[2]), -ab[1]), ax = [o[2], 0, -o[0]], c = Math.cos(th), sn = Math.sin(th);
      const rot = (q) => { const d = ax[0] * q[0] + ax[2] * q[2], x = [ax[1] * q[2] - ax[2] * q[1], ax[2] * q[0] - ax[0] * q[2], ax[0] * q[1] - ax[1] * q[0]]; return q.map((y, i) => y * c + x[i] * sn + ax[i] * d * (1 - c)); };
      // (first turned about the upright so the hoop's plane, square to x on her, is square to the head's outward line)
      const sg = Math.sign(a[0]) || 1, ps = Math.atan2(-sg * o[2], sg * o[0]), cp = Math.cos(ps), sp = Math.sin(ps);
      const yaw = (q) => [q[0] * cp + q[2] * sp, q[1], -q[0] * sp + q[2] * cp];
      for (const v of vs) { const r = rot(yaw(at(v).map((x, i) => (x - a[i]) * ke))); moveTo.set(v, Ap.map((x, i) => x + r[i])); }
    } else for (const v of vs) moveTo.set(v, snap([P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]]));
  }
  // her neck drawn up to where his enters his head (× g) and widened toward its top
  const ya = ZT_NECK.her[0] + 0.105, top0 = ZT_NECK.her[3], top1 = Y[1] - g * (Eh[1] - ZT_NECK.his[3]), rk = (S.neckR || g * 0.064) / ZT_NECK.her[2];
  const neckSet = new Set(neck);
  const map = new Int32Array(P.pos.length / 3).fill(-1);
  for (let v = 0, k = 0, n = P.pos.length / 3; v < n; v++) {
    if (gone.has(v)) continue;
    map[v] = k++;
    let p = moveTo.get(v) || [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], nr = [P.nrm[v * 3], P.nrm[v * 3 + 1], P.nrm[v * 3 + 2]];
    if (neckSet.has(v) && p[1] > ya) {
      const t = Math.min(1, (p[1] - ya) / (top0 - ya)), w = (sstep(-0.4, 1, t) - sstep(-0.4, 1, 0)) / (1 - sstep(-0.4, 1, 0)), s = 1 + (rk - 1) * w;
      p = [p[0] * s, ya + (p[1] - ya) * (top1 - ya) / (top0 - ya), ZT_NECK.her[1] + (p[2] - ZT_NECK.her[1]) * s];
      // (the normal of a cylinder widening upward tips down a little)
      const rr = Math.hypot(nr[0], nr[2]), dr = ((rk - 1) * ZT_NECK.her[2] * 0.9) / (top1 - ya);
      if (rr > 0.3) { const ny = nr[1] - dr * rr, l = Math.hypot(nr[0], ny, nr[2]); nr = [nr[0] / l, ny / l, nr[2] / l]; }
    }
    out.pos.push(...p); out.nrm.push(...nr); out.col.push(P.col[v * 3], P.col[v * 3 + 1], P.col[v * 3 + 2]);
    for (let j = 0; j < 4; j++) { out.si.push(P.si[v * 4 + j]); out.sw.push(P.sw[v * 4 + j]); }
  }
  const start = out.pos.length / 3;
  for (const v of tShell.concat(S.nose === 'his' ? tNose : [])) {
    out.pos.push(...G([T.pos[v * 3], T.pos[v * 3 + 1], T.pos[v * 3 + 2]])); out.nrm.push(T.nrm[v * 3], T.nrm[v * 3 + 1], T.nrm[v * 3 + 2]);
    out.col.push(...ZH_SKIN); out.si.push(hb, 0, 0, 0); out.sw.push(1, 0, 0, 0);
  }
  const end = out.pos.length / 3;
  // the eyes and the mouth whole: the pivot set on the new face, the shape × f (the eyes mirrored: one mesh, one blink)
  const ep = snap(P.eyes[0].pivot), fe = f * (S.fe || 1);
  P.eyes = P.eyes.map((e) => ({ ...e, pivot: [Math.sign(e.pivot[0]) * Math.abs(ep[0]), ep[1], ep[2]], pos: e.pos.map((x) => x * fe) }));
  // (the mouth: its pivot set on, and each of its points too, about the mouth's pivot × fm like the lips, so its corners
  //  bend back with the broader face's curve and do not stand out past the lips' corners)
  P.mouths = P.mouths?.map((m) => {
    const pv = snap(m.pivot.map((x, i) => M0[i] + fm * (x - M0[i]))).map((x, i) => (i === 0 ? 0 : x)), pos = [];
    for (let i = 0; i < m.pos.length; i += 3) { const q = snap([0, 1, 2].map((j) => M0[j] + fm * (m.pivot[j] + m.pos[i + j] - M0[j]))); pos.push(q[0] - pv[0], q[1] - pv[1], q[2] - pv[2]); }
    return { ...m, pivot: pv, pos, drop: m.drop * f * fm };
  });
  Object.assign(P, out);
  const nd = new Set([...drop].map((v) => map[v]).filter((v) => v >= 0));
  // the lock: the tie set on the new crown `tie`° back from straight up from the new centre, as far out of the scalp as it
  // stood out of her bare scalp
  const lock = (H) => {
    const { pts } = H.points(), t1 = pts[1].toArray(), d = t1.map((x, i) => x - co[i]), r = Math.hypot(...d), u = d.map((x) => x / r);
    const so = ztR(triOld, co, u), sOld = co.map((x, i) => x + u[i] * so), bare = so - zhLift(sOld);
    const a = ((S.tie ?? ZT_TIE) * Math.PI) / 180, w = [0, Math.cos(a), -Math.sin(a)], rn = ztR(triNew, cn, w);
    const tNew = cn.map((x, i) => x + w[i] * rn + u[i] * (r - bare));
    const mv = new THREE.Vector3(...tNew.map((x, i) => x - t1[i])), C = new THREE.Vector3(...cn);
    return { ...H, moved: mv, points: () => {
      const o = H.points(), q = o.pts.map((p) => p.clone().add(mv));
      q[0] = q[1].clone().addScaledVector(C.clone().sub(q[1]).normalize(), o.pts[0].distanceTo(o.pts[1]));
      return { ...o, pts: q };
    } };
  };
  return { drop: nd, shell: [start - nd.size, end - nd.size], lock, info: { g, f, Y, co, cn, top1 } };
}
function zoeBare(P, hb, shape = null) {
  const n = P.pos.length / 3, is = (v, c) => P.col[v * 3] === c[0] && P.col[v * 3 + 1] === c[1] && P.col[v * 3 + 2] === c[2];
  const scalp = (v) => { if (!is(v, ZH_HAIR) && !is(v, ZH_SKIN)) return false; let w = 0; for (let k = 0; k < 4; k++) if (P.si[v * 4 + k] === hb) w += P.sw[v * 4 + k]; return w >= 0.99; };
  const key = (v) => `${P.pos[v * 3].toFixed(5)},${P.pos[v * 3 + 1].toFixed(5)},${P.pos[v * 3 + 2].toFixed(5)}`;
  // the lift off: r' = r + lift(r) along the line from HC, solved for r (converges to 1e-10 m in a few steps); then
  // (ZOE-HEAD) the cranium reshaped. The moved points' keys are taken where they end up (the same place → the same move),
  // so the normals below are made smooth over the new surface. (v154's bare skull took them where they started, which
  // missed every moved point: its scalp kept the model's own normals. ?zoehead=current keeps that, as the user saw it.)
  const moved = new Set(), keys = new Set();
  moved.disp = [];   // ([before, after] of each reshaped point: the lock follows the crown, zoeHair)
  for (let v = 0; v < n; v++) {
    if (!scalp(v)) continue;
    let p = [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]], m = false;
    if (!shape && zhLift(p) > 0) keys.add(key(v));
    if (zhLift(p) > 0) {
      const d = p.map((x, i) => x - ZH_HC[i]), rp = Math.hypot(...d), u = d.map((x) => x / rp);
      let r = rp;
      for (let it = 0; it < 8; it++) r = rp - zhLift(u.map((x, i) => ZH_HC[i] + x * r));
      p = ZH_HC.map((x, i) => x + u[i] * r); m = true;
    }
    const q = shape && shape(p);
    if (q) { if (!q.chin) moved.disp.push([p, q]); p = q; m = true; }
    if (!m) continue;
    for (let i = 0; i < 3; i++) P.pos[v * 3 + i] = p[i];
    if (is(v, ZH_HAIR)) P.col.splice(v * 3, 3, ...ZH_SKIN);
    moved.add(v);
    if (shape && !q?.chin) keys.add(key(v));
  }
  // smooth normals where it moved: area-weighted over every skin triangle of the head at those points. (ZOE-HEAD: and over
  // the two rings of kept skin round them, so the kept skin's own normals meet the new ones without a line)
  const acc = new Map(), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
  for (let ring = 0; shape && ring < 2; ring++) {
    const add = [];
    for (let t = 0; t < n / 3; t++) {
      const i = t * 3;
      if (!scalp(i) || !scalp(i + 1) || !scalp(i + 2)) continue;
      const ks = [key(i), key(i + 1), key(i + 2)];
      if (ks.some((k) => keys.has(k))) add.push(...ks);
    }
    add.forEach((k) => keys.add(k));
  }
  for (let t = 0; t < n / 3; t++) {
    const i = t * 3;
    if (!scalp(i) || !scalp(i + 1) || !scalp(i + 2)) continue;
    const ks = [key(i), key(i + 1), key(i + 2)];
    if (!ks.some((k) => keys.has(k))) continue;
    a.fromArray(P.pos, i * 3); b.fromArray(P.pos, (i + 1) * 3).sub(a); c.fromArray(P.pos, (i + 2) * 3).sub(a); b.cross(c);
    if (b.x * P.nrm[i * 3] + b.y * P.nrm[i * 3 + 1] + b.z * P.nrm[i * 3 + 2] < 0) b.negate();
    for (const k of ks) { if (!acc.has(k)) acc.set(k, new THREE.Vector3()); acc.get(k).add(b); }
  }
  for (let v = 0; v < n; v++) {
    if (!scalp(v)) continue;
    const k = key(v);
    if (!keys.has(k) || !acc.has(k)) continue;
    const nn = acc.get(k).clone().normalize();
    P.nrm[v * 3] = nn.x; P.nrm[v * 3 + 1] = nn.y; P.nrm[v * 3 + 2] = nn.z;
  }
  return moved;
}
// the skin round the tie a little darker (the scalp it sits on, as by Twinsen's tie): by the distance to the lock's
// surface, the old hair area only
function zoeSeat(P, ctx, moved) {
  for (const v of moved) {
    const [d] = hairDist(ctx, [P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]]);
    const w = ZH_SEAT.k * (1 - sstep(ZH_SEAT.d[0], ZH_SEAT.d[1], d));
    if (w > 0) P.col.splice(v * 3, 3, ...mixc(ZH_SKIN, ZH_SEAT.col, w));
  }
}
function zoeHair(P0, H, tw = null) {
  const P = { ...P0, pos: P0.pos.slice(), nrm: P0.nrm.slice(), col: P0.col.slice(), si: P0.si.slice(), sw: P0.sw.slice() };
  const n = P.pos.length / 3, hb = P.bones.indexOf('head'), tails = ['tail0', 'tail1', 'tail2'].map((b) => P.bones.indexOf(b));
  const is = (v, c) => P.col[v * 3] === c[0] && P.col[v * 3 + 1] === c[1] && P.col[v * 3 + 2] === c[2];
  // the model's pieces: vertices welded where they share a place and a colour, joined by their triangles
  const par = new Int32Array(n).map((_, i) => i), find = (i) => { while (par[i] !== i) i = par[i] = par[par[i]]; return i; };
  const join = (a, b) => { a = find(a); b = find(b); if (a !== b) par[a] = b; }, seen = new Map();
  for (let v = 0; v < n; v++) {
    const k = `${P.pos[v * 3].toFixed(5)},${P.pos[v * 3 + 1].toFixed(5)},${P.pos[v * 3 + 2].toFixed(5)},${P.col[v * 3]},${P.col[v * 3 + 1]},${P.col[v * 3 + 2]}`;
    if (seen.has(k)) join(v, seen.get(k)); else seen.set(k, v);
    if (v % 3 === 2) { join(v, v - 1); join(v, v - 2); }
  }
  const pieces = new Map();
  for (let v = 0; v < n; v++) { const r = find(v); if (!pieces.has(r)) pieces.set(r, []); pieces.get(r).push(v); }
  // the old ponytail (hair carried by the tail bones) and its band (trim on the head and the tail): out
  const onHead = (v) => { for (let k = 0; k < 4; k++) if (P.sw[v * 4 + k] > 0 && P.si[v * 4 + k] !== hb && !tails.includes(P.si[v * 4 + k])) return false; return true; };
  const tailed = (v) => { for (let k = 0; k < 4; k++) if (P.sw[v * 4 + k] > 0.01 && tails.includes(P.si[v * 4 + k])) return true; return false; };
  const drop = new Set();
  for (const vs of pieces.values()) if ((is(vs[0], ZH_HAIR) || is(vs[0], ZH_TRIM)) && vs.every(onHead) && vs.some(tailed)) vs.forEach((v) => drop.add(v));
  if (!drop.size) return P0;   // (not the model this was made for: leave it)
  const ctx = { drop, weights: zhWeights };
  // (ZOE-HEAD-3: Twinsen's head on her, the lock and tie on its crown; the scalp bare skin as hers)
  const TW = ZOE_HEADS[ZOE_HEAD]?.twin;
  const R = TW && tw && zoeTwinHead(P, tw, TW, [...pieces.values()], drop, hb);
  if (R) {
    ctx.drop = R.drop;
    swapHair(P, ctx, splineLock(ctx, true, R.lock(H)));
    hairBand(P, ctx, ZOE_BIGTIE ? ZH_BAND_BIG : ZH_BAND_BARE);
    const shell = [];
    for (let v = R.shell[0]; v < R.shell[1]; v++) shell.push(v);
    zoeSeat(P, ctx, shell);
    return P;
  }
  if (ZOE_SCALP === 'bare') {
    // (ZOE-HAIR-2: the skull bare first, so the tie is found on her skin; the moved points' indices past the dropped ponytail)
    // (ZOE-HEAD: the cranium reshaped in the same pass, ZOE_HEAD; the lock then moved as the skull under its tie moved)
    const shape = ZOE_HEAD === 'current' ? null : zoeHeadShape(P.eyes[0].pivot, ZOE_HEADS[ZOE_HEAD]);
    const moved = zoeBare(P, hb, shape), keep = [];
    let k = 0;
    for (let v = 0; v < n; v++) if (!drop.has(v)) { if (moved.has(v)) keep.push(k); k++; }
    if (shape) H = zoeLockOnCrown(H, shape.c, moved.disp, shape.tie);
    swapHair(P, ctx, splineLock(ctx, true, H));
    hairBand(P, ctx, ZOE_BIGTIE ? ZH_BAND_BIG : ZH_BAND_BARE);
    zoeSeat(P, ctx, keep);
    return P;
  }
  swapHair(P, ctx, splineLock(ctx, true, H));
  hairBand(P, ctx, ZH_BAND);
  // the hair over the skull: gold, combed toward the tie, levelled
  const tie = H.points().pts[1], ax = tie.clone().sub(new THREE.Vector3(0, 1.8, -0.06)).normalize();
  const e1 = new THREE.Vector3(1, 0, 0).addScaledVector(ax, -ax.x).normalize(), e2 = ax.clone().cross(e1);
  const p = new THREE.Vector3(), nv = new THREE.Vector3();
  for (let v = 0, m = P.pos.length / 3; v < m; v++) {
    if (!is(v, ZH_HAIR)) continue;
    let w = 0; for (let k = 0; k < 4; k++) if (P.si[v * 4 + k] === hb) w += P.sw[v * 4 + k];
    if (w < 0.99) continue;
    p.set(P.pos[v * 3], P.pos[v * 3 + 1], P.pos[v * 3 + 2]).sub(tie);
    const r = p.length(), ph = Math.atan2(p.dot(e1), p.dot(e2));
    const col = mixc(ZH_CAP.col, ZH_CAP.root, sstep(0.08, 0.02, r)).map((x) => Math.max(0, Math.min(255, Math.round(x * (1 + ZH_CAP.amp * Math.cos(ZH_CAP.k * ph + 6 * r))))));
    nv.set(P.nrm[v * 3], P.nrm[v * 3 + 1], P.nrm[v * 3 + 2]);
    const nl = hsLevel(nv, nv, ZH_CAP.up);
    P.col.splice(v * 3, 3, ...col);
    P.nrm.splice(v * 3, 3, nl.x, nl.y, nl.z);
  }
  return P;
}
