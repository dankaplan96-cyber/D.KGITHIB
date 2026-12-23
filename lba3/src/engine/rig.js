// Procedural character models + pose-blending animator.
//
// Bodies are sculpted from lathe and tapered shapes (no boxes) with
// caricature proportions: big egg-shaped heads, large eyes, slim tapered
// limbs, mitten hands, rounded boots and a flared tunic. LBA2 drove
// hierarchical bodies with keyframed animations; here each animation is a
// function of time producing target joint angles that the joints ease
// toward, so states blend into each other.
import * as THREE from 'three';
import { damp, angleDiff, clamp } from './math.js';
import { textures } from './textures.js';
import { plain, twinOf } from './merge.js';
import { restoreJoints } from './handik.js';
const MOUTH613 = typeof location === 'undefined' || !/[?&]mouth613=old\b/.test(location.search);

// FACE-1 (P67 phase 4): the expressions. up/cross/sad: the brows' three morphs (raised; drawn down and in; inner ends up);
// lid: the eyes' opening (1 open; the blink is 0.12); smile: the mouth's corners (+ up, − down); wide: its width.
// The brief's five — neutral, curious, concerned, pleased, determined/annoyed — and the voice's other intentions
// (voicemeta.js) mapped onto them: uncertain (a softer concern), urgent (determined), relieved (pleased).
// FACE-2 (P86): the expression carried by the head and the chest as well, for the dialogue camera's ~120 px head (radians,
// added to the standing poses only — idle, talk, listen —, eased in and out with the face; Rig.update):
// nod: the head down (+) or the chin up (−); tilt: the head to one side; bow: the chest forward (+) or drawn up (−).
// Curious: a tilt; concerned: the head and the chest down; determined: the chin and the chest up; pleased: a small lift.
// And the brows, eyes and mouth a little stronger where curious and concerned were alike at that size.
// POPULATION's switch for the wings (game/pop.js reads the same URL)
const POP_WINGS = !(typeof location !== 'undefined' && /[?&]pop=old/.test(location.search));
export const FACES = {
  neutral: { up: 0, cross: 0, sad: 0, lid: 1, smile: 0, wide: 1, nod: 0, tilt: 0, bow: 0 },
  curious: { up: 1, cross: 0, sad: 0, lid: 1.16, smile: 0.18, wide: 0.92, nod: -0.04, tilt: 0.2, bow: 0.03 },
  concerned: { up: 0.25, cross: 0, sad: 1, lid: 0.9, smile: -0.95, wide: 0.92, nod: 0.2, tilt: -0.04, bow: 0.08 },
  uncertain: { up: 0.4, cross: 0, sad: 0.6, lid: 1, smile: -0.35, wide: 0.95, nod: 0.08, tilt: -0.12, bow: 0.03 },
  pleased: { up: 0.35, cross: 0, sad: 0, lid: 0.84, smile: 1, wide: 1.12, nod: -0.08, tilt: 0.06, bow: -0.04 },
  determined: { up: 0, cross: 0.85, sad: 0, lid: 0.82, smile: -0.2, wide: 0.92, nod: -0.13, tilt: 0, bow: -0.06 },
  annoyed: { up: 0, cross: 1, sad: 0, lid: 0.74, smile: -0.6, wide: 0.9, nod: -0.06, tilt: -0.07, bow: -0.03 },
};
FACES.urgent = FACES.determined; FACES.relieved = FACES.pleased;
// ORDER-120 (testers 5.12: "the facial expressions are not clear enough"): a surprise of its own (the brows high, the eyes wide, the
// mouth small), and the smile's and the frown's bend 1.45× (FACE120); the brows' morphs are 1.5× (characters.js addBrowMorphs).
// `?grobo120=old`: as before
export const FACE120 = !(typeof location !== 'undefined' && /[?&]grobo120=old\b/.test(location.search));
FACES.surprised = FACE120 ? { up: 1.25, cross: 0, sad: 0.15, lid: 1.24, smile: 0.05, wide: 0.82, nod: -0.12, tilt: 0.05, bow: -0.06 } : FACES.curious;
// FACE-ACT (the user's facial-acting brief, 5.12): the brief's set — attentive, amused, concerned, surprised, skeptical,
// determined —, the three it lacked added: attentive (alert, open, a small lift), amused (the lids down a little, a lopsided
// smile, the head aside) and skeptical (one corner of the mouth up, the brows drawn, the lids narrowed, the head back and
// aside). `skew` lifts one corner of the mouth (+ his right): a tenth key, 0 on every face that has none. And each important
// character's own version (FACES_BY, by the model's name, rig.faceKind): a skeptical Zoé is drier and more lopsided than a
// skeptical Twinsen; his surprise is bigger and more open. `?acting=old`: as before (no new faces, no versions, no skew)
export const ACT = !(typeof location !== 'undefined' && /[?&]acting=old\b/.test(location.search));
// MOLE-613 (the local agent's FACES-127: a Wannie's mouth is two lines along the sides of its snout, facing out; "e" and
// "wide" widened every mouth across (scale.x) and pushed both lines 5 cm off the snout). A mouth whose lines run front to
// back (longer in z than across in x, measured from its rest shape once) keeps its width: it opens (scale.y) and smiles
// as before. Every other mouth as before. `?mole613=old`: as before.
const MOLE613 = !(typeof location !== 'undefined' && /[?&]mole613=old\b/.test(location.search));
if (ACT) {
  FACES.attentive = { up: 0.4, cross: 0, sad: 0, lid: 1.1, smile: 0.06, wide: 0.97, nod: -0.06, tilt: 0.1, bow: -0.03 };
  FACES.amused = { up: 0.25, cross: 0, sad: 0, lid: 0.78, smile: 0.7, wide: 1.06, nod: 0.05, tilt: 0.15, bow: 0, skew: 0.35 };
  FACES.skeptical = { up: 0.2, cross: 0.55, sad: 0, lid: 0.85, smile: -0.12, wide: 0.94, nod: 0.08, tilt: -0.16, bow: -0.03, skew: 0.6 };
  // (FACE-ACT-2: the shared concerned dropped the head so far that the cast's faces went out of the talk's view — Gilbert's
  //  and Mira's showed their crowns — as Twinsen's and Zoé's own versions found: the head drops less, the brows say it)
  FACES.concerned = { ...FACES.concerned, nod: 0.12, bow: 0.05, up: 0.3 };
}
for (const k in FACES) if (FACES[k].skew == null) FACES[k].skew = 0;
const VERSIONS = {
  twinsen: {
    surprised: { up: 1.45, lid: 1.4, wide: 0.78, smile: 0, nod: -0.17, bow: -0.08 },
    concerned: { up: 0.35, sad: 1.15, smile: -0.8, nod: 0.13 },   // (the head down less than the shared 0.2: his big head hid his face from the talk camera)
    skeptical: { up: 0.45, cross: 0.35, lid: 0.88, skew: 0.45, tilt: -0.12 },
    amused: { smile: 0.9, skew: 0.15, lid: 0.82 },
  },
  zoe: {
    skeptical: { up: 0.5, cross: 0.4, lid: 0.72, smile: -0.05, skew: 0.8, tilt: -0.2, nod: 0.1 },
    amused: { smile: 0.8, skew: 0.45, lid: 0.7, tilt: 0.18 },
    determined: { cross: 0.7, lid: 0.78, smile: -0.1, nod: -0.16 },
    concerned: { up: 0.2, sad: 1.1, smile: -0.7, lid: 0.86, nod: 0.14 },
  },
  // (FACE-ACT-2, the brief: Vesk — "avoid the obvious villain scowl; the player should still understand why people trust
  //  him". His displeasure is composed (a slight tightening, the head level, never the drawn-brow glare), his regret is
  //  measured, his smile polite rather than warm, his conviction calm)
  vesk: {
    annoyed: { up: 0.1, cross: 0.35, lid: 0.86, smile: -0.08, wide: 0.97, nod: 0, tilt: 0.04, bow: -0.02 },
    uncertain: { up: 0.3, sad: 0.3, lid: 0.92, smile: -0.12, nod: 0.04, tilt: -0.06, bow: 0 },
    pleased: { up: 0.2, lid: 0.9, smile: 0.55, wide: 1.04, nod: -0.03, tilt: 0.04 },
    concerned: { up: 0.3, sad: 0.6, smile: -0.4, lid: 0.9, nod: 0.1 },
    determined: { cross: 0.45, lid: 0.86, smile: 0.05, nod: -0.05, bow: -0.03 },
    attentive: { up: 0.15, lid: 0.96, smile: 0, wide: 0.98, nod: -0.02, tilt: 0.04 },
    amused: { up: 0.1, lid: 0.86, smile: 0.35, skew: 0.3, tilt: 0.06 },
    skeptical: { up: 0.15, cross: 0.25, lid: 0.85, smile: 0, skew: 0.35, tilt: -0.06, nod: 0.03 },
    surprised: { up: 0.75, lid: 1.15, wide: 0.92, smile: 0, nod: -0.06, bow: -0.03 },
  },
  // (the cast, the brief's step 6: "apply the working approach to Arthur, Baldino, Vesk and the recurring cast"; each by
  //  the features that carry his face — "do not paste human eyebrows onto every species")
  //  Arthur: older and warm: a softer smile with the lids down, worry that shows in the brows more than the mouth
  arthur: {
    pleased: { up: 0.2, lid: 0.8, smile: 0.75, wide: 1.06, nod: -0.04 },
    concerned: { up: 0.4, sad: 1.1, smile: -0.6, lid: 0.92, nod: 0.12, bow: 0.05 },
    amused: { smile: 0.75, lid: 0.72, skew: 0.2, tilt: 0.1 },
    surprised: { up: 1.2, lid: 1.3, wide: 0.85, nod: -0.12 },
    determined: { cross: 0.6, lid: 0.86, smile: -0.1, nod: -0.08 },
    skeptical: { up: 0.35, cross: 0.3, lid: 0.82, skew: 0.35, tilt: -0.1 },
  },
  //  Baldino: his eyes are dots behind his goggles and he has no brows to read, so his feelings are in his head and his
  //  mouth: bigger nods, tilts and bows, the mouth's curve and width
  baldino: {
    attentive: { nod: -0.1, tilt: 0.16, wide: 0.95, smile: 0.1 },
    pleased: { smile: 0.85, wide: 1.0, nod: -0.1, tilt: 0.14 },   // (smile 1, wide 1.15: his mouth sank 41 % into the head under the open o of a talk; face-attach F1)
    amused: { smile: 0.85, skew: 0.4, tilt: 0.22, nod: 0.04 },
    concerned: { smile: -1, nod: 0.24, bow: 0.12, tilt: -0.08 },
    surprised: { up: 1, wide: 0.75, smile: 0, nod: -0.25, bow: -0.12 },
    skeptical: { smile: -0.2, skew: 0.7, tilt: -0.25, nod: 0.12 },
    determined: { smile: -0.3, nod: -0.18, bow: -0.1 },
    annoyed: { smile: -0.7, nod: 0.06, tilt: -0.14, bow: 0.05 },
  },
  //  Gilbert: the town's loud one: broad, proud, his surprise big
  gilbert: {
    pleased: { up: 0.5, lid: 0.86, smile: 1, wide: 1.15, nod: -0.12, bow: -0.06 },
    surprised: { up: 1.4, lid: 1.35, wide: 0.8, nod: -0.15, bow: -0.06 },
    annoyed: { cross: 1.1, lid: 0.72, smile: -0.7, nod: 0.06, tilt: -0.1 },
  },
  //  Mira: dry: her skepticism and her amusement both lopsided, the lids low
  mira: {
    skeptical: { up: 0.25, cross: 0.3, lid: 0.72, smile: -0.05, skew: 0.7, tilt: -0.15, nod: 0.08 },
    amused: { smile: 0.55, skew: 0.5, lid: 0.75, tilt: 0.12 },
    annoyed: { cross: 0.6, lid: 0.76, smile: -0.3, skew: 0.3, nod: 0.04 },
    concerned: { sad: 1.2, smile: -1.1, nod: 0.03, bow: 0.02, tilt: -0.08 },   // (FACE-CAST: as Ilka's; the shared nod hid her face behind her snout)
  },
  // (FACE-CAST, the rest of the recurring cast, each by what can be seen of the face at the talk's distance; Tessa, Kell,
  //  Nara and Tali read well with the shared faces — brows and mouth both in view — and keep them)
  //  Dallan: the hat's brim hides his brows and the moustache his mouth's corners: his lids and his head say it
  dallan: {
    amused: { lid: 0.7, smile: 0.8, tilt: 0.18, skew: 0.25 },
    concerned: { lid: 0.86, smile: -1, nod: 0.1, tilt: -0.08 },
    surprised: { lid: 1.36, nod: -0.1, bow: -0.05 },
    skeptical: { lid: 0.72, tilt: -0.12, nod: 0.06 },
    determined: { lid: 0.74, nod: -0.07, bow: -0.04 },
    annoyed: { lid: 0.66, smile: -0.8, nod: 0.05, tilt: -0.1 },
  },
  //  Ilka: a long bunny's head — the shared nods swing the snout down until the face is gone (her concerned showed the
  //  crown); the head moves less, the arched brows and the small mouth more
  ilka: {
    concerned: { sad: 1.2, smile: -1.1, nod: 0.03, bow: 0.02, tilt: -0.08 },
    surprised: { up: 1.35, nod: -0.05, bow: -0.03 },
    attentive: { up: 0.5, nod: -0.02 },
    amused: { smile: 0.85, nod: 0.02 },
    determined: { cross: 1, nod: -0.05, bow: -0.03 },
    skeptical: { cross: 0.65, nod: 0.03 },
  },
};
//  The Grobos (Doran, Yorna, Bram): the trunk hides the mouth in a close-up, so a Grobo's feelings are in the thin brows,
//  the lids and the big head: the brows and the lids further than the shared faces, the head as much as Baldino's
const GROBO = {
  attentive: { up: 0.6, lid: 1.12, nod: -0.08, tilt: 0.14 },
  pleased: { up: 0.5, lid: 0.76, nod: -0.1, tilt: 0.12 },
  amused: { up: 0.45, lid: 0.68, tilt: 0.2, nod: 0.06 },
  concerned: { up: 0.5, sad: 1.3, lid: 0.88, nod: 0.14, tilt: -0.1 },
  surprised: { up: 1.45, lid: 1.34, nod: -0.16, bow: -0.08 },
  skeptical: { up: 0.4, cross: 0.6, lid: 0.7, tilt: -0.22, nod: 0.1 },
  determined: { cross: 1.05, lid: 0.76, nod: -0.15, bow: -0.08 },
  annoyed: { cross: 1.2, lid: 0.66, nod: 0.05, tilt: -0.12 },
};
for (const g of ['doran', 'yorna', 'bram']) VERSIONS[g] = GROBO;
// ORDER-122: Pember, Principal Island's tavern keeper, a Grobo who has heard every story at his bar: warmer than the
// boatmen — the lids squeezed further and the head cocked when pleased or amused —, slow to annoy (less cross, more lid)
VERSIONS.p68Pember = { ...GROBO,
  pleased: { up: 0.6, lid: 0.7, nod: -0.12, tilt: 0.16 },
  amused: { up: 0.55, lid: 0.6, tilt: 0.26, nod: 0.08 },
  concerned: { up: 0.55, sad: 1.35, lid: 0.86, nod: 0.16, tilt: -0.16 },
  annoyed: { cross: 0.95, lid: 0.64, nod: 0.08, tilt: -0.08 },
};
const TRUNK_FACE = new Set(['doran', 'yorna', 'bram', 'p68Pember']);
// ORDER-122: Brannoc's apprentice, Edrin, young and eager: quick wide smiles, brows up, the head tilted, worry plain on his
// face; the ferry captain, Corvel, weathered and dry: heavy lids, a small smile that pulls to one side, the brows low
// when annoyed, surprise kept short (no wide eyes)
VERSIONS.p68Edrin = {
  pleased: { up: 0.5, smile: 1.25, lid: 0.82, wide: 1.1, tilt: 0.14 },
  amused: { up: 0.35, smile: 1.0, skew: 0.35, lid: 0.76, tilt: 0.2 },
  concerned: { up: 0.55, sad: 1.35, smile: -0.9, lid: 0.95, nod: 0.12, tilt: -0.12 },
  surprised: { up: 1.5, lid: 1.3, wide: 0.75, smile: 0, nod: -0.14 },
  annoyed: { cross: 0.9, lid: 0.78, smile: -0.6, tilt: -0.1 },
  curious: { up: 1.0, lid: 1.12, smile: 0.25, tilt: 0.26 },
};
VERSIONS.p68Corvel = {
  pleased: { smile: 0.55, skew: 0.45, lid: 0.72, nod: -0.05 },
  amused: { smile: 0.5, skew: 0.7, lid: 0.66, tilt: 0.1 },
  concerned: { up: 0.25, sad: 1.0, smile: -0.6, lid: 0.8, nod: 0.1 },
  surprised: { up: 1.1, lid: 1.05, smile: 0, nod: -0.08 },
  annoyed: { cross: 1.25, lid: 0.6, smile: -0.6, nod: -0.06, tilt: -0.06 },
  skeptical: { up: 0.3, cross: 0.55, lid: 0.62, skew: 0.75, tilt: -0.16 },
  determined: { cross: 1.0, lid: 0.68, smile: -0.2, nod: -0.12 },
};
// ISLAND-FACES (registry row 353, characters.js P353): Corvel's head is now the adult Rabbibunnies' (×1.7), and his own set,
// tuned on the small head, sank his mouth into the snout (tests/face-attach.mjs F1: 31 % at a pleased "e") and floated his
// squeezed eyes 5.5 mm off the face (F2: lids under 0.7). On the big head: the lids no lower than 0.74, his pleased smile full
// and straight (the lopsided corner stays in amused and skeptical), his concerned frown the shared one. Without the big head
// (`?islandfaces=old`) his set as before. (For the animator: values found by face-attach, not by eye.)
if (typeof location === 'undefined' || !/[?&]islandfaces=old\b/.test(location.search)) {
  for (const [k, o] of Object.entries({ annoyed: { lid: 0.74 }, skeptical: { lid: 0.74 }, amused: { lid: 0.74 }, determined: { lid: 0.74 }, pleased: { lid: 0.76, smile: 1.0, skew: 0 }, concerned: { smile: -0.95 } })) VERSIONS.p68Corvel[k] = { ...VERSIONS.p68Corvel[k], ...o };
}
// ORDER-121 (the user, 5.12 night: "add them the facial expressions"): Ballastra's two new peoples act in their own way.
// The arch dwellers are calm and unhurried: their heavy lids carry the face — lowered further when pleased, amused or
// annoyed, thrown open in surprise (their tell) —, the mouth restrained, the long head nodded less (it hid the face).
// The reed people are open and quick, like the birds of their gardens: big smiles, the round eyes squeezed when happy,
// the wide head tilted aside when curious or worried. Each cut a little its own: the old scholar drier and more
// skeptical, the woman controlled (annoyance in the lids more than the brows), the young one livelier; the gardener the
// broadest smile, the elder slower and smaller.
{
  const ARCH = {
    pleased: { up: 0.2, smile: 0.8, lid: 0.8, skew: 0.2, nod: -0.04 },
    amused: { smile: 0.6, skew: 0.5, lid: 0.68, tilt: 0.12 },
    surprised: { up: 1.5, lid: 1.45, wide: 0.75, smile: 0, nod: -0.14 },
    concerned: { up: 0.3, sad: 1.2, smile: -0.8, nod: 0.12, lid: 0.85 },
    annoyed: { cross: 1.15, lid: 0.66, smile: -0.5, nod: -0.08, tilt: -0.04 },
    skeptical: { up: 0.4, cross: 0.4, lid: 0.7, skew: 0.65, tilt: -0.18 },
    determined: { cross: 0.8, lid: 0.72, smile: -0.15, nod: -0.1 },
  };
  const REED = {
    pleased: { up: 0.45, smile: 1.2, lid: 0.8, wide: 1.2, tilt: 0.16 },
    amused: { up: 0.3, smile: 1.0, lid: 0.74, skew: 0.3, tilt: 0.22 },
    surprised: { up: 1.5, lid: 1.18, wide: 0.7, smile: 0, nod: -0.16, tilt: 0.1 },
    concerned: { up: 0.4, sad: 1.3, smile: -1.0, nod: 0.12, tilt: -0.14, lid: 0.92 },
    annoyed: { cross: 1.1, lid: 0.7, smile: -0.7, nod: -0.04, tilt: -0.1 },
    curious: { up: 1.1, lid: 1.1, smile: 0.2, tilt: 0.3 },
    attentive: { up: 0.5, lid: 1.08, tilt: 0.18 },
  };
  const CUT = {
    arch1: { pleased: { smile: 0.65 }, skeptical: { skew: 0.8, lid: 0.64, cross: 0.5 }, amused: { smile: 0.5, skew: 0.6 } },
    arch2: { pleased: { smile: 0.7 }, annoyed: { cross: 0.9, lid: 0.58 }, concerned: { sad: 1.05, nod: 0.1 } },
    arch3: { pleased: { smile: 1.05, lid: 0.86 }, surprised: { up: 1.6, lid: 1.5 }, amused: { smile: 0.85, skew: 0.35 } },
    reed1: {},
    reed2: { pleased: { smile: 1.35 }, amused: { smile: 1.15 } },
    reed3: { pleased: { smile: 0.9, tilt: 0.08 }, surprised: { up: 1.2, tilt: 0.05 }, concerned: { tilt: -0.07 }, curious: { tilt: 0.15 } },
  };
  // ORDER-143b (the user approved the Sups with: "the emotions read too alike"): the Sups act broadly, each emotion carried
  // by the brows and the mouth together — pleased: the corners well up; concerned: the inner brows up, the corners down;
  // surprised: the brows high, the eyes wide, the mouth rounded; annoyed: the brows down and in, the lids narrowed;
  // determined: the brows level and low, the mouth firm and a little narrow
  const SUP = {
    pleased: { up: 0.45, smile: 1.45, lid: 0.78, wide: 1.18, nod: -0.06 },
    concerned: { up: 0.35, sad: 1.05, smile: -1.2, lid: 0.9, wide: 0.9, nod: 0.1 },
    surprised: { up: 1.35, lid: 1.45, wide: 0.66, smile: 0, nod: -0.14 },
    annoyed: { cross: 1.2, lid: 0.6, smile: -0.95, wide: 0.88, nod: -0.06 },
    determined: { up: -0.2, cross: 0.75, lid: 0.7, smile: -0.35, wide: 0.86, nod: -0.12 },
  };
  for (let i = 1; i <= 10; i++) VERSIONS['ztri' + i] = SUP;
  for (const [who, own] of Object.entries(CUT)) {
    const base = who.startsWith('arch') ? ARCH : REED;
    VERSIONS[who] = Object.fromEntries(Object.entries(base).map(([n, o]) => [n, { ...o, ...(own[n] || {}) }]));
  }
}
// FACE-ACT (the brief's "stop facial updates for hidden or distant NPCs; restore the correct pose when they become visible
// again"): where the game's camera is (main.js sets it each frame). A face more than FACE_FAR m from it (a few pixels) or
// hidden keeps its expression's easing (numbers only) but writes no eye or mouth vertices; seen again, both pick up from
// where the face is then. `?acting=old`: every face updated as before
export const FACE_VIEW = { on: false, x: 0, y: 0, z: 0 };
const FACE_FAR2 = 30 * 30;
export const FACES_BY = {};
if (ACT) for (const [who, set] of Object.entries(VERSIONS)) FACES_BY[who] = Object.fromEntries(Object.entries(set).map(([n, o]) => [n, { ...FACES[n], ...o }]));

// P151: the face's depth under (x, y) in a talking mouth's surface grid (characters.js mouthSurf: the mouth's bone's frame,
// about its pivot): bilinear; NaN off the face
export function surfAt(G, x, y) {
  const fx = (x - G.x0) / G.dx, fy = (y - G.y0) / G.dy;
  if (!(fx >= 0 && fy >= 0 && fx <= G.nx - 1 && fy <= G.ny - 1)) return NaN;
  const i = Math.min(G.nx - 2, Math.floor(fx)), j = Math.min(G.ny - 2, Math.floor(fy)), u = fx - i, v = fy - j, Z = G.z;
  const a = Z[j * G.nx + i], b = Z[j * G.nx + i + 1], c = Z[(j + 1) * G.nx + i], d = Z[(j + 1) * G.nx + i + 1];
  if (!(a === a && b === b && c === c && d === d)) { const k = (v < 0.5 ? j : j + 1) * G.nx + (u < 0.5 ? i : i + 1); return Z[k]; }
  return (a * (1 - u) + b * u) * (1 - v) + (c * (1 - u) + d * u) * v;
}
// ------------------------------------------------------------------ blob shadow
// LBA2 draws a shaded quad under every actor (AfficheShadow / DrawShadow).
let blobGeo = null, blobMat = null;
const STRIKE = new Set(['slash1', 'slash2', 'slash3', 'heavy', 'throwQuick', 'dodge']);
// both hands on a handle that moves with them: the joints follow the pose closely (the handle follows the hands)
const PUMP = new Set(['pump', 'pumpGrip']);
// The pump stroke (Bram's pump, src/game/townlife.js): the handle's angle over the stroke (0 level, < 0 lifted,
// > 0 pushed down) and the pose at three of its angles (shoulders, elbows, lean). Lift 0.22 s, push 0.3 s, back 0.23 s.
export const PUMP_POSE = {
  lift: 0.22, push: 0.3, back: 0.23, out: -0.45,
  up: { th: -0.45, arm: -1.1, el: -1.1, torso: 0.06 },
  level: { th: 0, arm: -0.5, el: -1.05, torso: 0.14 },
  down: { th: 0.28, arm: -0.6, el: -0.7, torso: 0.36 },
};
export const PUMP_STROKE = PUMP_POSE.lift + PUMP_POSE.push + PUMP_POSE.back;
// (GC-STREET) how far a stepping foot is through its arc's lift (0 when it stands): Rig.update's stepping turns
const stepUp = (f) => (f?.stepping ? Math.sin(Math.PI * f.u) : 0);
const smooth = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
export function pumpAngle(t) {
  const Q = PUMP_POSE, up = Q.up.th, dn = Q.down.th;
  if (t < Q.lift) return up * smooth(t / Q.lift);
  if (t < Q.lift + Q.push) return up + (dn - up) * smooth((t - Q.lift) / Q.push);
  return dn * (1 - smooth((t - Q.lift - Q.push) / Q.back));
}
// CONCH-1812: the conch held to the right ear (the 'conch' craft pose); window.__conchPose overrides it for the fit
export const CONCH_POSE = { arm: -2.0, el: -1.8, out: -0.65, tw: 0.35, headZ: -0.18, headX: 0.05, headY: -0.1, torsoZ: -0.04 };
// HEROACT-2312 (the owner, 23.12: "Twinsen has odd animations, with the lens for instance"): the lens held before his right
// eye (the 'lensLook' craft pose; fitted: the ring at the eye, tests/heroact2312.mjs FIT=1)
export const LENS_POSE = { arm: -1.75, el: -1.9, out: -0.35, tw: 0.2, headX: 0.1, headZ: -0.05, torsoX: 0.1 };
const CRAFT = new Set(['lensLook', 'tinker', 'lean', 'kneelWork', 'kneelLook', 'kneelShow', 'reach', 'tapTurn', 'touchWater', 'setDown', 'potting', 'wipe', 'reachHigh', 'touchPool', 'conch']);   // (touchPool: FACE-ACT, the well's warm water)
const GESTURE_LEN = { nod: 0.8, shrug: 0.9, sigh: 1.1, start: 0.6 };
const FAST = new Set(['action', 'throw', 'throwQuick', 'punch', 'punch2', 'kick', 'slash1', 'slash2', 'slash3', 'heavy', 'dodge', 'pulse', 'charge', 'heavyCharge', 'castBolt', 'castWind', 'castWard']);
// the actions in which the player's character keeps his feet planted (Rig._plant)
const PLANT = new Set(['idle', 'talk', 'listen', 'found', 'turnL', 'turnR', 'throwQuick', 'charge', 'punch', 'punch2', 'kick', 'slash1', 'slash2', 'slash3', 'heavy', 'heavyCharge', 'pulse', 'castBolt', 'castWind', 'castWard', 'hurt', 'pickup', 'door', 'use', 'search', 'jumpPrep', 'action']);   // (ANIM-POLISH-2: the jump's crouch too: its soles slid and sank 4 cm; JOINTS-BLENDER: the Normal mode's hop too, LBA2's anim 17: its crouch and squat put the soles 6 cm into the ground and slid them up to 31 cm)
// (ANIM-POLISH-3) the other characters' planted actions (plantLite: the townsfolk, the story's people, Vesk's guards): standing,
// talking, listening, turning on the spot, searching and the guards' aim; their walk holds the stance foot too. Their strikes,
// hit reactions, story poses and everything else keep their own legs, as before
const PLANT_LITE = new Set(['idle', 'talk', 'listen', 'turnL', 'turnR', 'search', 'reach']);
const SETTLE = new Set(['idle', 'talk', 'listen']);
// (ANIM-POLISH-3) when their walk lets the held stance foot go: from 44 % of the cycle over 6 % (the hero's: from 38 % over 12 %). At the
// others' slower walks (0.8-1.6 m/s, his 2.0) the foot let go early was drawn back to its pose along the ground (0.1-0.15 m/s); held
// to the push-off, it leaves the ground first (0.04-0.07 m/s), the leg still reaching it (≤ 1.06 leg lengths but the Spheros' 1.13)
const PLANT_LITE_RELEASE = [0.44, 0.06];
// (ANIM-POLISH-3) a plantLite character is planted only within `r` m of the camera (`cam`: drawcull.js FarCull's camera position) and
// not out of the view (FarCull marks it each rendered frame: inView, at the game's frame `tick`; a mark older than the last frame — the
// frames tests step without drawing — is no longer read); elsewhere its feet go back to the unplanted walk over 0.1 s
export const PLANT_VIEW = { r: 30, cam: null, tick: 0 };
// the gaits and stances the hero's starts, stops and switches between them are blended across (Rig.play, Rig._xfade)
const LOCO = new Set(['walk', 'run', 'sneak', 'idle', 'talk', 'listen', 'turnL', 'turnR']);
const MOVING = new Set(['walk', 'run', 'sneak']);
const XF_KEYS = ['legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR', 'sideL', 'sideR', 'armL', 'elL', 'outL', 'twL', 'armR', 'elR', 'outR', 'twR'];
const XF_VARS = ['hipsY', 'torsoX', 'torsoY', 'torsoZ', 'headX', 'headY', 'headZ', 'armOut', 'hipsZ', 'bodyRotX'];
// (GC-STREET) a rig's reused targets (Rig.update's T): every XF_KEYS key, empty
const newTargets = () => { const T = {}; for (const k of XF_KEYS) T[k] = undefined; return T; };
const newFoot = () => ({ on: false, w: 0, yaw0: 0, dwell: 0, P: new THREE.Vector3(), from: new THREE.Vector3(), stepping: false, u: 0, dur: 0.1, lift: 0 });
const wrap = (x) => Math.atan2(Math.sin(x), Math.cos(x));
const _lift = new THREE.Vector3(), _fp = new THREE.Vector3(), _v3 = new THREE.Vector3(), _m4 = new THREE.Matrix4(), _hp = new THREE.Vector3(), _sp = new THREE.Vector3();
// the legs' animated pose, kept apart from the bones for foot planting
function fkLegs(j) {
  const h = (b) => ({ rotation: { x: b.rotation.x, y: b.rotation.y, z: b.rotation.z } });
  return { L: { hip: h(j.legL.hip), knee: h(j.legL.knee), foot: h(j.legL.foot) }, R: { hip: h(j.legR.hip), knee: h(j.legR.knee), foot: h(j.legR.foot) } };
}
// every blob shadow made (PERF-2: engine/drawcull.js BlobBatch draws the shown ones in one instanced call)
export const BLOBS = [];
export function createBlobShadow(radius) {
  blobGeo ??= new THREE.CircleGeometry(1, 20);
  blobMat ??= new THREE.MeshBasicMaterial({ map: textures().blob, transparent: true, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2, fog: true });
  const m = new THREE.Mesh(blobGeo, blobMat);
  m.scale.setScalar(radius);
  m.renderOrder = 1;
  m.userData.r = radius;
  BLOBS.push(m);
  return m;
}
const _n = new THREE.Vector3(), _z = new THREE.Vector3(0, 0, 1);
export function placeBlobShadow(m, physics, x, y, z) {
  const t = physics.terrain;
  const g = physics.groundAt(x, z, y + 0.1);
  const e = 0.5;
  _n.set(t.heightAt(x - e, z) - t.heightAt(x + e, z), 2 * e, t.heightAt(x, z - e) - t.heightAt(x, z + e)).normalize();
  if (g > t.heightAt(x, z) + 0.05) _n.set(0, 1, 0); // standing on a brick: flat
  m.quaternion.setFromUnitVectors(_z, _n);
  m.position.set(x, g + 0.05, z);
  // shrinks and fades with height so a jump's landing spot stays readable
  const k = Math.max(0.35, 1 - (y - g) * 0.15);
  m.scale.setScalar(m.userData.r * k);
}

// ------------------------------------------------------------------ materials & shapes
const matCache = new Map();
export function mat(color, opts = {}) {
  const key = color + JSON.stringify(opts);
  if (!matCache.has(key)) matCache.set(key, new THREE.MeshStandardMaterial({ color, roughness: 0.85, metalness: 0, ...opts }));
  return matCache.get(key);
}

const geoCache = new Map();
const cached = (key, make) => { if (!geoCache.has(key)) geoCache.set(key, make()); return geoCache.get(key); };
// profile: [[radius, y], ...] bottom to top
const lathe = (key, profile, segs = 12) => cached(key, () => new THREE.LatheGeometry(profile.map(([r, y]) => new THREE.Vector2(r, y)), segs));
const taper = (r0, r1, h, segs = 8) => cached(`t${r0}${r1}${h}${segs}`, () => { const g = new THREE.CylinderGeometry(r1, r0, h, segs); g.translate(0, -h / 2, 0); return g; });
const ball = (r, w = 10, h = 8) => cached(`b${r}${w}${h}`, () => new THREE.SphereGeometry(r, w, h));

function part(geo, material, parent, x = 0, y = 0, z = 0, sx = 1, sy = 1, sz = 1) {
  const m = new THREE.Mesh(geo, material);
  m.position.set(x, y, z);
  m.scale.set(sx, sy, sz);
  m.castShadow = false; // characters use LBA-style blob shadows
  m.receiveShadow = true;
  parent.add(m);
  return m;
}
function joint(parent, x, y, z) {
  const g = new THREE.Group();
  g.position.set(x, y, z);
  parent.add(g);
  return g;
}

// PERF-CPU: a procedural body (createHumanoid: the Sentinels, the people the story dresses by look) was ~45 small meshes,
// one draw each: every joint's rigid parts (a head's skull, nose, ears, brows, mouth, hair cap and fringe; a shoulder's
// ball and sleeve) drawn apart although they never move against their joint. Each joint's plain-colour parts are merged
// into ONE mesh in the joint's own space, the colours, roughness and metalness in its vertices (merge.js twinOf: the
// draw batches' vertex-coloured material, the same lighting), so the joint still carries them as before: the eye's
// joint still scales for the blink, a ponytail segment still swings. Parts of other kinds (emissive, textured, mirrored)
// stay as they were. On the combat route at Low: 104 draws, 72 of them the Sentinels' parts. The same pixels.
export const RIG_MERGE = { on: !(typeof location !== 'undefined' && /[?&]norigmerge/.test(location.search)) };   // (?norigmerge: the parts drawn apart, for A/B)
function mergeJointParts(root) {
  if (!RIG_MERGE.on) return;
  const joints = []; root.traverse((x) => { if (!x.isMesh) joints.push(x); });
  const _m = new THREE.Matrix4(), _n = new THREE.Matrix3(), _v = new THREE.Vector3();
  for (const J of joints) {
    const groups = new Map();
    for (const m of J.children) {
      if (!m.isMesh || m.isSkinnedMesh || m.children.length || Array.isArray(m.material) || !plain(m.material)) continue;
      const g = m.geometry; if (!g.attributes.position || !g.attributes.normal || g.attributes.color || (g.morphAttributes && Object.keys(g.morphAttributes).length)) continue;
      m.updateMatrix(); if (m.matrix.determinant() <= 0) continue;
      const tw = twinOf(m.material, true), key = [tw.uuid, m.castShadow, m.receiveShadow, m.renderOrder, m.visible, m.frustumCulled].join('|');
      let L = groups.get(key); if (!L) groups.set(key, (L = { tw, list: [] }));
      L.list.push(m);
    }
    for (const { tw, list } of groups.values()) {
      if (list.length < 2) continue;
      let nv = 0, ni = 0;
      for (const m of list) { const g = m.geometry, c = g.attributes.position.count; nv += c; ni += g.index ? g.index.count : c; }
      const pos = new Float32Array(nv * 3), nor = new Float32Array(nv * 3), col = new Float32Array(nv * 3), rm = new Float32Array(nv * 2), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
      let vo = 0, io = 0;
      for (const m of list) {
        const g = m.geometry, P = g.attributes.position, N = g.attributes.normal, I = g.index, c = P.count, M = m.material;
        _m.copy(m.matrix); _n.getNormalMatrix(_m);
        for (let i = 0; i < c; i++) {
          _v.fromBufferAttribute(P, i).applyMatrix4(_m); pos[(vo + i) * 3] = _v.x; pos[(vo + i) * 3 + 1] = _v.y; pos[(vo + i) * 3 + 2] = _v.z;
          _v.fromBufferAttribute(N, i).applyMatrix3(_n).normalize(); nor[(vo + i) * 3] = _v.x; nor[(vo + i) * 3 + 1] = _v.y; nor[(vo + i) * 3 + 2] = _v.z;
          col[(vo + i) * 3] = M.color.r; col[(vo + i) * 3 + 1] = M.color.g; col[(vo + i) * 3 + 2] = M.color.b;
          rm[(vo + i) * 2] = M.roughness; rm[(vo + i) * 2 + 1] = M.metalness;
        }
        if (I) for (let i = 0; i < I.count; i++) idx[io + i] = I.getX(i) + vo; else for (let i = 0; i < c; i++) idx[io + i] = vo + i;
        io += I ? I.count : c; vo += c;
      }
      const geo = new THREE.BufferGeometry();
      geo.setAttribute('position', new THREE.BufferAttribute(pos, 3)); geo.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
      geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('rm', new THREE.BufferAttribute(rm, 2));
      geo.setIndex(new THREE.BufferAttribute(idx, 1)); geo.computeBoundingSphere();
      const out = new THREE.Mesh(geo, tw), m0 = list[0];
      out.castShadow = m0.castShadow; out.receiveShadow = m0.receiveShadow; out.renderOrder = m0.renderOrder; out.visible = m0.visible; out.frustumCulled = m0.frustumCulled;
      out.name = 'rigParts'; out.userData.rigMerged = list.length;
      for (const m of list) J.remove(m);
      J.add(out);
    }
  }
}

/**
 * opts: skin, tunic, pants, hair, boots, eyes, scale, ponytail, bun, ears (rabbibunny),
 * trunk (grobo), esmer, beard, robe, apron, hat, staff, belt, collar, sleeves
 */
export function createHumanoid(opts = {}) {
  const o = { skin: '#f0c49b', tunic: '#2d6fdc', pants: '#efe6cf', hair: '#3b2414', boots: '#5a3b22', belt: '#6b4423', eyes: '#2a2018', scale: 1, ...opts };
  const root = new THREE.Group();
  const body = joint(root, 0, 0, 0);
  const hips = joint(body, 0, 0.95, 0);
  const skinMat = mat(o.skin, { roughness: 0.7 });
  const tunicMat = mat(o.tunic);
  const pantsMat = mat(o.pants);
  const hairMat = mat(o.hair, { roughness: 0.9 });
  const bootMat = mat(o.boots, { roughness: 0.7 });

  // ---- torso: lathe tunic with a flared hem
  const torso = joint(hips, 0, 0.05, 0);
  const hem = o.robe ? [[0.46, -0.98], [0.4, -0.6], [0.3, -0.25]] : [[0.31, -0.28], [0.29, -0.16]];
  const bodyShape = o.trunk
    ? [[0.36, -0.3], [0.42, -0.05], [0.44, 0.2], [0.38, 0.45], [0.24, 0.6], [0.12, 0.66]]
    : [...hem, [0.235, 0.05], [0.27, 0.28], [0.27, 0.42], [0.2, 0.56], [0.1, 0.63], [0.07, 0.66]];
  part(lathe(`torso${o.robe ? 'r' : ''}${o.trunk ? 'g' : ''}`, bodyShape, 14), tunicMat, torso, 0, 0, 0, 1, 1, 0.82);
  part(lathe('belt', [[0.245, 0.0], [0.25, 0.04], [0.25, 0.1], [0.245, 0.13]], 14), mat(o.belt), torso, 0, -0.02, 0, o.trunk ? 1.7 : 1, 1, o.trunk ? 1.4 : 0.84);
  part(ball(0.045, 6, 4), mat('#d8b04a', { metalness: 0.5, roughness: 0.4 }), torso, 0, 0.04, o.trunk ? 0.34 : 0.21, 1.3, 1, 0.6);
  if (o.collar) part(lathe('collar', [[0.16, 0.0], [0.2, 0.04], [0.15, 0.08]], 12), mat(o.collar), torso, 0, 0.56, 0, 1, 1, 0.85);
  if (o.apron) part(lathe('apron', [[0.27, -0.25], [0.25, 0.2], [0.0, 0.21]], 8), mat(o.apron), torso, 0, 0, 0.03, 1, 1, 0.82);

  // ---- head: egg shape, big eyes, rounded nose
  const neck = joint(torso, 0, 0.64, 0);
  part(taper(0.07, 0.065, 0.12, 8), skinMat, neck, 0, 0.12, 0);
  const head = joint(neck, 0, 0.3, 0);
  const headProfile = o.trunk
    ? [[0, -0.22], [0.16, -0.19], [0.26, -0.04], [0.27, 0.12], [0.2, 0.25], [0, 0.3]]
    : [[0, -0.24], [0.11, -0.21], [0.2, -0.08], [0.225, 0.08], [0.2, 0.22], [0.12, 0.3], [0, 0.32]];
  part(lathe(o.trunk ? 'headG' : 'head', headProfile, 14), skinMat, head, 0, 0, 0, 1, 1, 1.05);
  const eyeWhite = mat('#ffffff', { roughness: 0.3 });
  const pupil = mat(o.eyes, { roughness: 0.2 });
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = joint(head, sx * 0.085, 0.06, o.trunk ? 0.22 : 0.19);
    part(ball(0.06, 10, 8), eyeWhite, e, 0, 0, 0, 1, 1.25, 0.6);
    part(ball(0.032, 8, 6), pupil, e, sx * -0.005, -0.005, 0.03);
    eyes.push(e);
  }
  // brows
  for (const sx of [-1, 1]) {
    const b = part(cached('brow', () => new THREE.CapsuleGeometry(0.014, 0.07, 2, 4)), hairMat, head, sx * 0.09, 0.15, o.trunk ? 0.24 : 0.2);
    b.rotation.z = Math.PI / 2 + sx * 0.15;
  }
  if (!o.trunk && !o.ears) part(ball(0.055, 8, 6), skinMat, head, 0, -0.03, 0.225, 0.9, 0.8, 1.4); // nose
  part(cached('mouth', () => new THREE.CapsuleGeometry(0.012, 0.06, 2, 4)), mat('#5a2a20'), head, 0, -0.12, o.trunk ? 0.24 : 0.2).rotation.z = Math.PI / 2;
  if (!o.ears && !o.trunk) for (const sx of [-1, 1]) part(ball(0.045, 6, 5), skinMat, head, sx * 0.215, 0.0, -0.01, 0.5, 1, 0.8);

  // hair: cap + fringe; Quetches all wear a ponytail
  let tail = null;
  if (!o.hat && !o.trunk && !o.ears && !o.esmer) {
    const cap = part(cached('hcap', () => new THREE.SphereGeometry(0.235, 14, 8, 0, Math.PI * 2, 0, Math.PI * 0.52)), hairMat, head, 0, 0.06, -0.025, 1, 1.05, 1.08);
    cap.rotation.x = -0.32;
    for (let i = -2; i <= 2; i++) {
      const f = part(cached('fringe', () => new THREE.ConeGeometry(0.05, 0.12, 5)), hairMat, head, i * 0.055, 0.22, 0.17);
      f.rotation.set(2.7, 0, i * 0.2);
    }
  }
  if (o.ponytail !== false && !o.trunk && !o.ears && !o.esmer) {
    const tie = joint(head, 0, 0.1, -0.22);
    part(cached('tie', () => new THREE.TorusGeometry(0.045, 0.018, 6, 10)), mat(o.tie || '#c8452f'), tie, 0, 0, 0);
    tail = joint(tie, 0, 0, -0.02);
    let seg = tail;
    tail.segs = [];
    for (let i = 0; i < 5; i++) {
      const s = joint(seg, 0, i === 0 ? 0 : -0.1, 0);
      part(ball(0.06 - i * 0.008, 8, 6), hairMat, s, 0, -0.05, 0, 1, 1.4, 1);
      tail.segs.push(s);
      seg = s;
    }
  }
  if (o.bun) part(ball(0.1, 8, 6), hairMat, head, 0, 0.22, -0.16);
  if (o.ears) {
    // Rabbibunny: round muzzle, buck teeth, long ears
    const furMat = mat(o.ears, { roughness: 0.95 });
    part(ball(0.11, 8, 6), furMat, head, 0, -0.07, 0.15, 1.2, 0.9, 1);
    part(ball(0.035, 6, 4), mat('#ff8fb0'), head, 0, -0.02, 0.255);
    part(cached('teeth', () => new THREE.BoxGeometry(0.06, 0.05, 0.02)), mat('#ffffff'), head, 0, -0.14, 0.235);
    for (const sx of [-1, 1]) {
      const e = joint(head, sx * 0.09, 0.25, -0.02);
      e.rotation.z = -sx * 0.12;
      part(lathe('ear', [[0, 0], [0.06, 0.06], [0.07, 0.25], [0.045, 0.42], [0, 0.47]], 8), furMat, e, 0, 0, 0, 1, 1, 0.45);
      part(lathe('earin', [[0, 0.04], [0.035, 0.1], [0.04, 0.25], [0, 0.4]], 6), mat('#ffb6c8'), e, 0, 0, 0.02, 1, 1, 0.3);
    }
  }
  if (o.trunk) {
    // Grobo: trunk and big flapping ears
    let seg = joint(head, 0, -0.02, 0.24);
    for (let i = 0; i < 5; i++) {
      part(taper(0.08 - i * 0.011, 0.07 - i * 0.011, 0.14, 8), skinMat, seg, 0, 0, 0);
      seg.rotation.x = i === 0 ? 0.55 : 0.22;
      seg = joint(seg, 0, -0.13, 0);
    }
    for (const sx of [-1, 1]) {
      const e = part(ball(0.22, 10, 8), skinMat, head, sx * 0.28, 0.04, -0.02, 0.22, 1.05, 0.95);
      e.rotation.y = sx * 0.3;
    }
  }
  if (o.esmer) {
    // Xil the Esmer: our own design — tall domed skull with a ridge and gill fins
    part(lathe('dome', [[0.2, 0.12], [0.22, 0.22], [0.17, 0.36], [0, 0.42]], 12), skinMat, head, 0, 0.02, -0.02);
    part(cached('ridge', () => new THREE.BoxGeometry(0.03, 0.18, 0.3)), mat(o.ridge || '#4a8a70'), head, 0, 0.35, -0.04);
    for (const sx of [-1, 1]) { const f = part(cached('fin', () => new THREE.ConeGeometry(0.06, 0.2, 4)), mat(o.ridge || '#4a8a70'), head, sx * 0.22, -0.02, -0.03); f.rotation.z = sx * 1.9; }
  }
  if (o.hat) {
    part(cached('brim', () => new THREE.CylinderGeometry(0.4, 0.42, 0.04, 16)), mat(o.hat), head, 0, 0.2, 0);
    part(lathe('crown', [[0.21, 0], [0.2, 0.16], [0.15, 0.22], [0, 0.23]], 12), mat(o.hat), head, 0, 0.21, 0);
  }
  if (o.beard) {
    const b = part(lathe('beard', [[0, -0.32], [0.08, -0.22], [0.16, -0.05], [0.18, 0.03]], 10), mat(o.beard), head, 0, -0.1, 0.07, 1, 1, 0.75);
    b.rotation.x = 0.1;
  }

  // ---- arms: tapered upper/forearm, mitten hands
  const sleeve = o.sleeves ? mat(o.sleeves) : tunicMat;
  const shoulderX = o.trunk ? 0.42 : 0.3;
  const mkArm = (sx) => {
    const sh = joint(torso, sx * shoulderX, 0.5, 0);
    part(ball(0.085, 8, 6), sleeve, sh, 0, 0, 0);
    part(taper(0.08, 0.062, 0.32, 8), sleeve, sh, 0, 0, 0);
    const el = joint(sh, 0, -0.32, 0);
    part(taper(0.058, 0.048, 0.28, 8), skinMat, el, 0, 0, 0);
    const hand = joint(el, 0, -0.3, 0.01);
    part(ball(0.068, 8, 6), skinMat, hand, 0, -0.02, 0, 0.9, 1.2, 0.7);
    part(ball(0.03, 6, 4), skinMat, hand, sx * -0.05, 0.01, 0.03);
    return { sh, el, hand };
  };
  const armL = mkArm(1), armR = mkArm(-1);
  if (o.staff) {
    part(taper(0.035, 0.03, 2.0, 6), mat('#7a5230'), armL.hand, 0, 1.5, 0.02);
    const orb = part(ball(0.11, 12, 10), new THREE.MeshStandardMaterial({ color: '#bff', emissive: '#4cf', emissiveIntensity: 1.2 }), armL.hand, 0, 1.6, 0.02);
    orb.castShadow = false;
  }

  // ---- legs: tapered with rounded boots
  const mkLeg = (sx) => {
    const hip = joint(hips, sx * 0.12, 0, 0);
    part(taper(0.1, 0.075, 0.44, 8), pantsMat, hip, 0, 0, 0);
    const knee = joint(hip, 0, -0.44, 0);
    part(taper(0.072, 0.06, 0.4, 8), pantsMat, knee, 0, 0, 0);
    const foot = joint(knee, 0, -0.4, 0);
    part(ball(0.085, 10, 6), bootMat, foot, 0, -0.03, 0.07, 1, 0.75, 1.75);
    part(taper(0.075, 0.08, 0.14, 8), bootMat, foot, 0, 0.1, 0);
    return { hip, knee, foot };
  };
  const legL = mkLeg(1), legR = mkLeg(-1);
  if (o.robe) { legL.hip.visible = legR.hip.visible = false; }

  root.scale.setScalar(o.scale);
  mergeJointParts(root);
  return new Rig(root, { body, hips, torso, neck, head, tail, armL, armR, legL, legR, eyes });
}

// ------------------------------------------------------------------ animator
export class Rig {
  constructor(root, j) {
    this.root = root; root.userData.rig = true;   // (a body: not a thing a working hand rests on, workhands.js)
    this.j = j;
    this.phase = 0;
    this.t = Math.random() * 10;
    this.actionT = 0;
    this.anim = 'idle';
    this.flash = 0;
    this._mats = null;
    this.lookAt = null;       // world position to look toward
    this.lean = 0;            // forward lean from acceleration
    this.roll = 0;            // sideways lean from turning
    this.blinkT = 2 + Math.random() * 3;
    this.fidgetT = 4 + Math.random() * 6;
    this.fidget = 0;
    this.gesture = 0;
    this._xf = { t: 0, rate: 14, k: {} };
    this.landT = 0; this.landS = 0; this.landD = 0.2;
    this.accel = undefined;   // (ANIM-POLISH: the player's body acceleration along its facing, m/s²: the lean and the braking dip spring from it)
    this.groundGap = 0;       // (the height above the ground in the air: the legs reach for it as he comes down)
    this.hipsRest = j.hips.position.y;
    this.armSpread = j.skirt ? 0.03 : 0.1;
    this.skirtLag = 0;
    this.over = null;         // upper-body layer (overlay)
    this.moveRel = 0;         // direction of travel relative to facing, while aiming
    // (ANIM-COMBAT: an upper arm turns about its own length (tw*) before it is spread and raised, as LBA2 orders its
    // rotations (X·Z·Y); no pose turned the shoulders about y before, so every existing pose is unchanged)
    j.armL.sh.rotation.order = 'XZY'; j.armR.sh.rotation.order = 'XZY';
    this.guard = false;       // the player is engaged: the idle becomes his combat stance (GUARD[guardKind])
    this.aggro = false;       // the player in Aggressive: his walk is LBA2's strut, fists up (anim 83)
    this.guardKind = 'ball';
    this.combatLook = null;   // the player's locked target: the head and chest turn to it (when nothing else is looked at)
    this.mouth = null;        // (FACES-HANDS) a poly model's talking mouth: a small mesh on the head (characters.js polyCharacter)
    this.mOpen = 0; this.mRound = 0; this.mTarget = 0; this.mTargetRound = 0;
    // (FACE-1) the expression now (eased toward `faceTo`), how long it holds, where the eyes look (a world point or null)
    this.face = { ...FACES.neutral }; this.faceTo = FACES.neutral; this.faceName = 'neutral'; this.faceHold = 0;
    this.gazeAt = null; this.gazeT = 0; this.gx = 0; this.gy = 0; this.gxTo = 0; this.gyTo = 0; this.sacT = 1 + Math.random() * 2;
    // (ANIM-POLISH-3) the other characters' feet: plantLite plants the walk's stance foot, the stops and the turns on the spot through
    // the hero's own code (Rig._plant), in PLANT_LITE's actions, near the camera and in view (PLANT_VIEW)
    this.plantLite = false;
  }
  // the legs are planted by Rig._plant: the hero's (footPlant) or another character's (plantLite)
  get planting() { return this.footPlant || this.plantLite; }
  // (ANIM-POLISH-3) another character's feet planted as the hero's, where its legs can reach the stance foot its walk holds: every body
  // shares the skeleton's layout and reaches the ground standing, but where the legs (thigh + shin) are under 80 % of the hip's height
  // (a big boot, a short shin: Baldino 0.77, the FunFrock trooper 0.78; everyone else 0.82-0.90) the held foot is out of reach for most
  // of the stance (measured: reach 1.16-1.56 leg lengths, the foot still slid 0.4-0.6 m/s), so those keep the unplanted walk
  legReach() { const j = this.j; return (j.legL.knee.position.length() + j.legL.foot.position.length()) / (this.hipsRest + j.legL.hip.position.y); }
  plantIfFits() { this.plantLite = !this.footPlant && !!this.j?.legL?.knee && this.legReach() >= 0.8; return this.plantLite; }

  // FACES-HANDS: ask for the talking mouth this open (0 shut .. 1 wide) and this round (+ pursed, - spread) for this frame;
  // the voice's syllables drive it (voice.js driveMouth). A frame nobody asks, it eases shut.
  speakMouth(open, round = 0) { this.mTarget = MOUTH613 ? Math.min(1, open * 1.15) : open; this.mTargetRound = round; }   // (MOUTH-613, the owner 11.12: "the mouths hardly move": wider; then "a little smaller": 15 %)
  // FACE-1: an expression (FACES' names) at this strength (0..1) for `hold` seconds (Infinity: until asked again), then
  // it eases back to neutral. The talking mouth is separate: it opens with the voice over whatever shape this gives it.
  setFace(name, strength = 1, hold = Infinity) {
    const F = FACES_BY[this.faceKind]?.[name] || FACES[name] || FACES.neutral, N = FACES.neutral;   // (FACE-ACT: the face's own version first)
    this.faceName = FACES[name] ? name : 'neutral';
    this.faceTo = strength >= 1 ? F : Object.fromEntries(Object.keys(N).map((k) => [k, N[k] + (F[k] - N[k]) * strength]));
    this.faceHold = hold;
  }

  // FACE-1: the expression eased toward its target (about a third of a second), and back to neutral when its hold ends;
  // the brows' morphs (a model with them: characters.js addBrowMorphs) follow
  _faceStep(dt) {
    if (this.faceHold !== Infinity && (this.faceHold -= dt) <= 0 && this.faceName !== 'neutral') this.setFace('neutral');
    const F = this.face, T = this.faceTo, k = Math.min(1, dt * 7);
    let moved = false, d;
    // (GC-STREET: FACES' nine keys by name — every expression, and setFace's blends, have exactly these — not a for-in with
    //  keyed reads and writes, which boxed every number; a key a target lacked would read NaN and be left, as before)
    d = T.up - F.up; if (Math.abs(d) > 1e-4) { F.up += d * k; moved = true; }
    d = T.cross - F.cross; if (Math.abs(d) > 1e-4) { F.cross += d * k; moved = true; }
    d = T.sad - F.sad; if (Math.abs(d) > 1e-4) { F.sad += d * k; moved = true; }
    d = T.lid - F.lid; if (Math.abs(d) > 1e-4) { F.lid += d * k; moved = true; }
    d = T.smile - F.smile; if (Math.abs(d) > 1e-4) { F.smile += d * k; moved = true; }
    d = T.wide - F.wide; if (Math.abs(d) > 1e-4) { F.wide += d * k; moved = true; }
    d = T.nod - F.nod; if (Math.abs(d) > 1e-4) { F.nod += d * k; moved = true; }
    d = T.tilt - F.tilt; if (Math.abs(d) > 1e-4) { F.tilt += d * k; moved = true; }
    d = T.bow - F.bow; if (Math.abs(d) > 1e-4) { F.bow += d * k; moved = true; }
    d = (T.skew || 0) - (F.skew || 0); if (Math.abs(d) > 1e-4) { F.skew = (F.skew || 0) + d * k; moved = true; }   // (FACE-ACT: the mouth's lopsided corner)
    const m = this.mesh, inf = m?.morphTargetInfluences;
    if (inf && inf.length >= 3 && (moved || this._browSet !== true)) { inf[0] = F.up; inf[1] = F.cross; inf[2] = F.sad; this._browSet = true; }
  }
  // FACE-1: where the eyes look: at `gazeAt` (a world point: in a conversation, the one speaking or spoken to), else small
  // glances now and then about straight ahead. Only the iris and pupil move, a fraction of the eye's width
  _gazeStep(dt) {
    const eyes = this.j.eyes;
    if (!eyes?.length || !eyes[0].userData.iris) return;
    if (this.gazeAt && (this.gazeT -= dt) <= 0) this.gazeAt = null;
    if (this.gazeAt && this.j.head) {
      const v = (this._gv ||= new THREE.Vector3()).copy(this.gazeAt);
      this.j.head.worldToLocal(v);
      const z = Math.max(0.25, v.z);
      this.gxTo = Math.max(-1, Math.min(1, v.x / z * 1.6)); this.gyTo = Math.max(-1, Math.min(1, (v.y - 0.05) / z * 1.6));
    } else if ((this.sacT -= dt) <= 0) {
      this.sacT = 1.2 + Math.random() * 3;
      const r = Math.random();
      this.gxTo = r < 0.5 ? 0 : (Math.random() * 2 - 1) * 0.6; this.gyTo = r < 0.5 ? 0 : (Math.random() * 2 - 1) * 0.25;
    }
    const k = Math.min(1, dt * 18), gx0 = this.gx, gy0 = this.gy;
    this.gx += (this.gxTo - this.gx) * k; this.gy += (this.gyTo - this.gy) * k;
    if (Math.abs(this.gx - gx0) < 1e-4 && Math.abs(this.gy - gy0) < 1e-4 && this._gazeDone) return;
    this._gazeDone = true;
    for (let ei = 0; ei < eyes.length; ei++) {   // (GC-STREET: indexed loops)
      const e = eyes[ei], I = e.userData.iris, mesh = e.children[0];
      if (!I || !mesh) continue;
      // (EYES-304: no higher than the eye's own lid allows, characters.js irisUpOf; I.up is unset with ?eyes304=old)
      const P = mesh.geometry.attributes.position, a = P.array, dx = this.gx * I.w * 0.1, dy = Math.min(this.gy * I.w * 0.05, I.up ?? Infinity), idx = I.idx;
      for (let ii = 0; ii < idx.length; ii++) { const i = idx[ii]; a[i * 3] = I.base[i * 3] + dx; a[i * 3 + 1] = I.base[i * 3 + 1] + dy; }
      P.needsUpdate = true;
    }
  }
  // FACE-1: the mouth's shape under the expression: its corners turned up (a smile) or down, and a little wider or
  // narrower; drawn into the mouth's own vertices, the bend divided by the mouth's current height so a talking mouth
  // keeps the same curve. Rewritten only when the shape or the opening changes (48–96 vertices)
  // P151: and each point kept as far off the face as it is at rest, where the face's surface under the mouth is known
  // (u.surf, characters.js mouthSurf): opened, widened, pursed, smiling or frowning, the mouth follows the face's curve —
  // a pursed frown sank its corners into the chin, a wide smile lifted them off a round face. Its rest shape is unchanged.
  _mouthShape(mo) {
    const u = mo.userData, F = this.face;
    if (!u.base) return;
    const sm = F.smile, sk = ACT ? F.skew || 0 : 0, sy = mo.scale.y || 1;
    if (MOLE613 && u.side == null) { let x0 = Infinity, x1 = -Infinity, z0 = Infinity, z1 = -Infinity; for (let i = 0; i < u.base.length; i += 3) { const x = u.base[i], z = u.base[i + 2]; if (x < x0) x0 = x; if (x > x1) x1 = x; if (z < z0) z0 = z; if (z > z1) z1 = z; } u.side = z1 - z0 > x1 - x0; if (u.side) { u.zc = (z0 + z1) / 2; u.hz = Math.max(1e-4, (z1 - z0) / 2); } }
    mo.scale.x = MOLE613 && u.side ? 1 : (1 - 0.2 * this.mRound * this.mOpen) * F.wide;
    const sx = mo.scale.x, dp = mo.position.y - u.y0, th = mo.rotation.x;
    if (Math.abs(sm - (u.sm ?? 0)) < 2e-3 && Math.abs(sk - (u.sk ?? 0)) < 2e-3 && Math.abs(sy - (u.sy ?? sy)) < 2e-3 && (!u.surf || (Math.abs(sx - (u.sx ?? sx)) < 2e-3 && Math.abs(dp - (u.dp ?? dp)) < 2e-4 && Math.abs(th - (u.th ?? th)) < 2e-3)) && u.sm != null) return;
    u.sm = sm; u.sk = sk; u.sy = sy; u.sx = sx; u.dp = dp; u.th = th;
    const mesh = mo.children[0], P = mesh?.geometry.attributes.position;
    if (!P) return;
    const a = P.array, b = u.base, hw = u.hw, amp = hw * (FACE120 ? 0.41 : 0.28) * sm / sy, ska = hw * 0.34 * sk / sy, G = u.surf, r = u.rest, cs = Math.cos(th), sn = Math.sin(th);
    const side = MOLE613 && u.side, ampS = side ? amp * u.hz / hw : 0;
    for (let i = 0; i < a.length; i += 3) {
      // (MOLE-613: a mouth along the snout's sides bends along its own length, from its middle; it stays on the snout's
      //  side as drawn, not laid on a front face it does not have)
      if (side) { const zz = (b[i + 2] - u.zc) / u.hz; a[i + 1] = b[i + 1] + ampS * zz * zz; a[i + 2] = b[i + 2]; continue; }
      const x = b[i] / hw; a[i + 1] = b[i + 1] + amp * x * x + ska * (x + 1) * (x + 1) * 0.25;   // (FACE-ACT: skew lifts one corner, x = 1 (the other stays))
      if (!G) continue;
      // (where the point shows: scaled, tilted back as the mouth opens (rotation.x), dropped; there its own distance off the
      //  face at rest, s0 its face then: the local z that puts it so, through the tilt)
      const y = sy * a[i + 1], yz = y * cs - b[i + 2] * sn + dp, s1 = surfAt(G, sx * b[i], yz), s0 = surfAt(G, b[i], r * b[i + 1]);
      a[i + 2] = s1 === s1 && s0 === s0 ? (s1 + b[i + 2] - s0 - y * sn) / cs : b[i + 2];
    }
    P.needsUpdate = true;
  }

  play(anim) {
    // (NO-AIR: a hand action with nothing there to do it on — `standFor`, set by the game's hands-on-things layer,
    //  workhands.js — is not mimed: the person stands, until asked for anything else)
    if (this.standFor) { if (anim === this.standFor) anim = 'idle'; else this.standFor = null; }
    if (this.anim !== anim) {
      // leaving a quick action (a strike, a throw, a hop) or stopping from a walk/run: the body settles back
      // over a moment instead of snapping into the new pose in a frame
      const prev = this.anim;
      if (FAST.has(prev) && !FAST.has(anim)) this.blendT = 0.3;
      else if (!this.planting && (prev === 'walk' || prev === 'run' || prev === 'sneak') && (anim === 'idle' || anim === 'talk' || anim === 'listen')) this.blendT = 0.22;
      // (ANIM-POLISH, the player's body only) starts, stops and gait switches are blended on the targets themselves (Rig._xfade),
      // not left to the joints' own easing, which makes the first frame the biggest step
      if (this.planting && LOCO.has(prev) && LOCO.has(anim)) {
        const go = MOVING.has(anim), was = MOVING.has(prev);
        if (go && !was) {
          // a start: the first step is taken by one foot, the other planted under him (the weight on one leg), and the next start
          // by the other; the cycle begins at that pose instead of wherever the last walk stopped
          this._startFoot = !this._startFoot; this.phase = (this._startFoot ? 0.25 : 0.75) * Math.PI * 2;
          this._xf.t = 0.14; this._xf.rate = 24;
        } else if (was && !go) { this._xf.t = 0.22; this._xf.rate = 15; this._settleT = 0.7; this._settleAge = 0; this._settleId = (this._settleId || 0) + 1; }
        else if (was && go) { this._xf.t = 0.3; this._xf.rate = 12; }
        else { this._xf.t = 0.18; this._xf.rate = 16; }
      }
      this.anim = anim;
      this.actionT = 0;
      // (a throw or a charge keeps the back foot where it stood: its keys are taken relative to the leg as it was)
      if ((anim === 'throwQuick' || anim === 'charge') && prev !== 'throwQuick' && prev !== 'charge') this._backOff = null;
      if (anim === 'talk') { let gsel; do gsel = Math.floor(Math.random() * 5); while (gsel === this.gesture); this.gesture = gsel; }
    }
  }

  doGesture(kind) { this.gestureKind = kind; this.gestureT = GESTURE_LEN[kind] || 0.8; }

  // Upper-body layer: a throw or an aimed charge over whatever the legs are doing (walking, strafing, idle).
  // The combat controller feeds its clock every frame while the move runs (t: the same clock that releases the
  // ball); when it stops feeding, the layer runs on by itself through the follow-through and fades out, so the
  // recovery blends into the walk or the idle instead of cutting. A planted (standing) throw plays the full-body
  // animation of the same name and the layer only keeps the clock.
  overlay(kind, t) {
    // (throw → charge → throw keep the layer at full weight: the wind-up, the held coil and the whip are one motion)
    if (this.over?.kind !== kind) this.over = { kind, t, w: kind === 'throw' || this.over ? 1 : 0, fed: true };
    this.over.t = t; this.over.fed = true;
  }
  // the throw's / the charge's arms, chest and head (the same keys as the planted throwQuick / charge below)
  _upper(kind, t) {
    const U = {};
    if (kind === 'throw') for (const k of THROW_UPPER) U[k] = keyH(THROW.t, THROW[k], t);
    else if (kind === 'charge') { for (const k of THROW_UPPER) U[k] = COIL[k]; this._chargeLife(U); }
    return U;
  }
  // a strike's pose on the move's own clock: the keys sit on phase units (0-1 startup, 1-2 active, 2-3 recovery), so
  // whatever the move's timing (combat.js MOVES s/a/r: jab, glove, sword...), the blade or the fist crosses the middle
  // of its arc in the middle of the active frames, where the hit is swept
  _strikePose(a) {
    // (the move's timing; on the frame the controller has already let go of the move, the last one it gave)
    const K = STRIKES[a], G = GUARD[K.guard], A = this.atk?.s ? (this._atkT = this.atk) : this._atkT || K.time, t = this.actionT;
    const u = !A ? 0 : t < A.s ? t / A.s : t < A.s + A.a ? 1 + (t - A.s) / A.a : 2 + Math.min(1, (t - A.s - A.a) / Math.max(0.05, A.r));
    const P = {};
    // (ANIM-POLISH: the arms, chest and head are keyed on `u`; the legs and the pelvis, whose planted feet the drive of the step
    // carries, keep their own earlier `uLeg` where a move's `u` was retimed to put the blow on the hit)
    for (const k of POSE_CH) P[k] = K[k] ? keyH(K.uLeg && STANCE.has(k) ? K.uLeg : K.u, K[k], u) : G[k] ?? 0;
    if (a === 'heavyCharge') { const w = this.chargeFull ? Math.sin(this.t * 40) * 0.03 : Math.sin(this.t * 2.6) * 0.02; P.armR += w; P.torsoX += w * 0.5; }
    return P;
  }
  // hit: the blow snaps the chest and head away from where it came from and the arms fly up (0.05 s), the body sags,
  // rebounds forward and comes back to his stance by 0.42 (Hero.hurtT is 0.4); his feet stumble back with the push
  // (foot planting). After LBA2's damage1 (0.5 s: thrown back with the arms up, then upright), shortened to our hurtT.
  _hurtPose() {
    const hd = this.hitDir || 0, fx = Math.cos(hd), sx = Math.sin(hd), t = this.actionT, G = GUARD[this.guardKind] || GUARD.ball;
    const e1 = keyH(HURT.t, HURT.snap, t), e2 = keyH(HURT.t, HURT.sag, t), back = HURT.back(t);
    const P = { ...G };
    P.torsoX = G.torsoX * back + fx * (-0.6 * e1 + 0.32 * e2); P.headX = fx * (-0.38 * e1 + 0.18 * e2);
    P.torsoZ = sx * (0.5 * e1 + 0.1 * e2); P.headZ = sx * 0.32 * e1; P.torsoY = G.torsoY * back + sx * 0.3 * e1; P.headY = G.headY * back - sx * 0.2 * e1;
    P.armR = G.armR * back - 0.75 * e1; P.armL = G.armL * back - 0.75 * e1; P.elR = G.elR * back - 0.45 * e1 - 0.9 * e2; P.elL = G.elL * back - 0.45 * e1 - 0.9 * e2;
    P.outR = 0.45 * e1; P.outL = 0.45 * e1; P.twR = G.twR * back; P.twL = G.twL * back;
    P.kneeL = G.kneeL + 0.12 * e1 + 0.1 * e2; P.kneeR = G.kneeR + 0.12 * e1 + 0.1 * e2;
    P.hipsY = G.hipsY - 0.03 * e1 - 0.02 * e2; P.hipsZ = -0.09 * fx * e1;
    return P;
  }
  // a held charge stays alive without fidgeting: a slow breath in the chest and the cocked arm, and once full a fine
  // tremble of the throwing arm (the ball glows and grows; see MagicBall.setCharge)
  _chargeLife(U) {
    const b = Math.sin(this.t * 2.6), full = this.chargeFull ? Math.sin(this.t * 31) * 0.025 : 0;
    U.torsoY += b * 0.03; U.torsoX += b * 0.015; U.armR += b * 0.03 + full; U.elR += full * 0.6; U.headY -= b * 0.025;
  }

  // Everyday actions. Each returns the body values and fills the joint targets T; timing comes from actionT
  // (time since the action started), so an action played again starts from its beginning.
  _craft(a, T) {
    const t = this.actionT, p = { hipsY: 0.95, torsoX: 0, torsoY: 0, torsoZ: 0, headX: 0, headY: 0, headZ: 0, armOut: 0 };
    const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
    const b = Math.sin(this.t * 2.99) * 0.006; // the idle breath keeps working underneath
    if (a === 'tinker') {
      // standing at a table, working on something small with the right hand while the left steadies it
      const w = Math.sin(this.t * 6.5), w2 = Math.sin(this.t * 3.1 + 1);
      p.hipsY = 0.94 + b; p.torsoX = 0.28 + w2 * 0.015; p.headX = 0.3;
      T.armL = -0.62; T.elL = -1.25; T.armR = -0.7 + w * 0.06; T.elR = -1.15 + w * 0.12;
      T.legL = 0.02; T.legR = -0.04; T.kneeL = 0.06; T.kneeR = 0.04;
    } else if (a === 'lean') {
      // (P119) leaning over a table on both hands, looking at what lies there (a book, a map, a plan): still — no working
      // loop. 'tinker' was used for this (the opening's notebook) and its work went on under hands held flat on the table:
      // the right arm pumping at 1 Hz and the chest swaying at 0.5 Hz, the head bobbing 2 cm in the close-up — rocking.
      // Only a slower, smaller breath stays
      p.hipsY = 0.945 + b * 0.5; p.torsoX = 0.34 + Math.sin(this.t * 1.3) * 0.004; p.headX = 0.3;
      T.armL = -0.55; T.elL = -0.75; T.armR = -0.55; T.elR = -0.75;
      T.legL = 0.03; T.legR = -0.03; T.kneeL = 0.05; T.kneeR = 0.05;
    } else if (a === 'kneelWork' || a === 'kneelLook' || a === 'kneelShow') {
      // a child kneeling on the floor over a project
      p.hipsY = 0.52 + b; T.legL = -1.35; T.legR = -1.2; T.kneeL = 2.3; T.kneeR = 2.1; T.footL = 0.4; T.footR = 0.4;
      if (a === 'kneelWork') {
        const w = Math.sin(this.t * 5.5);
        p.torsoX = 0.42; p.headX = 0.22; T.armL = -0.75; T.elL = -1.1; T.armR = -0.85 + w * 0.08; T.elR = -0.95 + w * 0.15;
      } else if (a === 'kneelLook') {
        const k = ease(t / 0.4);
        p.torsoX = 0.42 - 0.3 * k; p.headX = 0.22 - 0.3 * k; T.armL = -0.75 + 0.2 * k; T.elL = -1.1; T.armR = -0.85 + 0.25 * k; T.elR = -1.0;
      } else {
        const k = ease(t / 0.45);
        p.torsoX = 0.15; p.headX = -0.1 * k; T.armL = -0.6; T.elL = -1.2; T.armR = -0.85 - 1.0 * k; T.elR = -0.9 + 0.4 * k;
      }
    } else if (a === 'reach' || a === 'tapTurn') {
      // reach out to a tap or a handle at chest height; tapTurn twists it (forearm rolls back and forth)
      // (JOINTS-BLENDER, order 57: Zoé's reach toward the tap. Every joint went on one curve over 0.35 s, the arm swinging up
      // stiff as a lever. Now the eyes go first, the chest leans after them, the shoulder lifts the arm with the elbow folded
      // in, and the forearm opens toward the tap last; the free hand eases back a little. The end pose is the one it was,
      // reached 0.03 s later, so the hand meets the tap where it did)
      const k = ease(t / 0.35), kh = ease(t / 0.2), kt = ease((t - 0.04) / 0.3), ka = ease((t - 0.05) / 0.3), ke = ease((t - 0.13) / 0.25);
      p.hipsY = 0.95 + b; p.torsoX = 0.1 * kt; p.headX = 0.12 * kh;
      T.armR = -1.35 * ka; T.elR = -0.55 * ke - 0.6 * Math.max(0, ka - ke); T.armL = 0.04 + 0.1 * kt; T.elL = -0.25 - 0.1 * kt;
      T.legL = -0.12 * k; T.legR = 0.08 * k; T.kneeL = 0.08; T.kneeR = 0.05;
      if (a === 'tapTurn') { const w = Math.sin(t * 9); T.elR += w * 0.12; p.torsoY = -0.06 * k + w * 0.02; }
    } else if (a === 'lensLook') {
      // HEROACT-2312: up to the eye (0–0.32 s), his chest leaning in after it; a slow look from the left to the right with
      // the whole upper body, so hand, lens and eye stay in one line; then down again (from 1.05 s)
      const Q = LENS_POSE, up = ease(t / 0.32) * (1 - ease((t - 1.05) / 0.32)), hd = ease((t - 0.08) / 0.3) * (1 - ease((t - 1.0) / 0.3)), look = Math.sin(Math.min(1, Math.max(0, (t - 0.34) / 0.7)) * Math.PI * 2) * -0.16 * up;
      p.hipsY = 0.945 + b; p.torsoX = Q.torsoX * hd; p.torsoY = look; p.headX = Q.headX * hd; p.headZ = Q.headZ * hd;
      T.armR = Q.arm * up; T.elR = -0.25 + (Q.el + 0.25) * up; T.outR = Q.out * up; T.twR = Q.tw * up;
      T.armL = 0.04 + 0.12 * hd; T.elL = -0.3 - 0.25 * hd; T.legL = 0.02 - 0.12 * hd; T.legR = -0.03 + 0.1 * hd; T.kneeL = 0.05 + 0.08 * hd; T.kneeR = 0.04;
    } else if (a === 'conch') {
      // CONCH-1812 (the owner, 18.12: "he does something odd with his hands and doesn't put the conch to his ear as he
      // should"): the right hand brings the conch up to his right ear (0–0.3 s), the head leans into it and he listens,
      // still, then lowers it (from 1.25 s). CONCH_POSE: the hold (fitted: the hand's palm at the ear, tests/conch1812.mjs)
      const Q = CONCH_POSE, up = ease(t / 0.3) * (1 - ease((t - 1.25) / 0.3));
      p.hipsY = 0.95 + b; p.headZ = Q.headZ * up; p.headX = Q.headX * up; p.headY = Q.headY * up; p.torsoZ = Q.torsoZ * up;
      T.armR = Q.arm * up; T.elR = Q.el * up; T.outR = Q.out * up; T.twR = Q.tw * up;
      T.armL = 0.04; T.elL = -0.3; T.legL = 0.02; T.legR = -0.03; T.kneeL = 0.05; T.kneeR = 0.04;
    } else if (a === 'touchWater') {
      // fingers held under the spout, looking at the water
      const k = ease(t / 0.5);
      p.hipsY = 0.94 + b; p.torsoX = 0.22 * k; p.headX = 0.32 * k; p.torsoY = -0.05;
      T.armR = -1.1 * k; T.elR = -0.85 * k; T.armL = -0.25 * k; T.elL = -0.9 * k;
      T.legL = -0.1; T.legR = 0.06; T.kneeL = 0.08; T.kneeR = 0.06;
    } else if (a === 'touchPool') {
      // FACE-ACT (the user's facial-acting brief: "Twinsen at the well: his eyes follow his hand toward the water. A brief
      // flinch when he touches it. Then he leans in and looks again. The second look is what turns surprise into concern"):
      // down into a crouch with the right hand going to the water at his feet, his eyes on it (0–0.7 s); the touch and the
      // flinch — the hand snaps back up, the chest and the head jerk back, a blink (0.7–1.0); a breath; then he leans in over
      // the water and looks again (1.25–2.6); and up (2.75–3.25). The face goes with it: attentive going down, surprised at the
      // touch, concerned from the second look on (held on into his lines)
      const dn = ease(t / 0.6) * (1 - ease((t - 2.75) / 0.5)), fl = t > 0.7 ? Math.sin(Math.min(1, (t - 0.7) / 0.3) * Math.PI) : 0;
      const rch = ease(t / 0.65) * (1 - ease((t - 0.72) / 0.12)), back = ease((t - 0.72) / 0.12) * (1 - ease((t - 1.1) / 0.5)), lean = ease((t - 1.25) / 0.55) * (1 - ease((t - 2.6) / 0.4));
      p.hipsY = 0.95 - 0.3 * dn + b; T.legL = -1.0 * dn; T.legR = -0.55 * dn; T.kneeL = 1.7 * dn; T.kneeR = 1.5 * dn; T.footL = 0.35 * dn; T.footR = 0.4 * dn;
      p.torsoX = (0.2 + 0.25 * rch + 0.35 * lean) * dn - 0.2 * fl; p.headX = (0.38 + 0.12 * lean) * dn - 0.28 * fl; p.torsoY = -0.08 * dn;
      T.armR = -0.55 * rch * dn - 0.95 * back; T.elR = -0.25 * rch - 1.35 * back; T.armL = -0.2 * dn; T.elL = -0.55 * dn;
      if (ACT) {
        const want = t < 0.7 ? 'attentive' : t < 1.3 ? 'surprised' : 'concerned';
        if (this.faceName !== want) this.setFace(want, 1, want === 'concerned' ? 8 : Infinity);
        if (t > 0.7 && !this._tpBlink) { this._tpBlink = true; this.blinkT = 0.1; }
        if (t < 0.1) this._tpBlink = false;
        const r = this.root, ry = r.rotation.y;   // (the eyes on the hand and the water at his feet, 0.6 m ahead)
        this.gazeAt = (this._tpV ||= new THREE.Vector3()).set(r.position.x + Math.sin(ry) * 0.6, r.position.y + 0.05, r.position.z + Math.cos(ry) * 0.6); this.gazeT = 0.4;
      }
    } else if (a === 'setDown') {
      // bend a little and put something down on a table with the right hand, then straighten
      const k = t < 0.45 ? ease(t / 0.45) : 1 - ease((t - 0.7) / 0.45);
      p.hipsY = 0.94 - 0.03 * k; p.torsoX = 0.38 * k; p.headX = 0.25 * k;
      T.armR = -0.95 * k; T.elR = -0.55 * k; T.armL = -0.1 * k; T.elL = -0.4;
      T.kneeL = 0.12 * k; T.kneeR = 0.12 * k; T.legL = -0.08 * k; T.legR = -0.08 * k;
    } else if (a === 'potting') {
      // both hands in a seed tray at counter height, pressing soil around the seedlings
      const w = Math.sin(this.t * 4.2);
      p.hipsY = 0.94 + b; p.torsoX = 0.3; p.headX = 0.3 + Math.sin(this.t * 0.7) * 0.04;
      T.armL = -0.95 - w * 0.06; T.armR = -0.95 + w * 0.06; T.elL = -0.85 + w * 0.12; T.elR = -0.85 - w * 0.12;
      T.legL = 0.02; T.legR = -0.03; T.kneeL = 0.08; T.kneeR = 0.08;
    } else if (a === 'wipe') {
      // drying the hands on an apron
      const w = Math.sin(this.t * 10);
      p.hipsY = 0.95 + b; p.torsoX = 0.08; p.headX = 0.16;
      T.armL = -0.42 + w * 0.05; T.armR = -0.42 - w * 0.05; T.elL = -1.25 - w * 0.1; T.elR = -1.25 + w * 0.1;
    } else if (a === 'reachHigh') {
      // reaching up to a hook (a coat stand, a shelf), then bringing the thing down
      const k = t < 0.5 ? ease(t / 0.5) : 1 - ease((t - 0.75) / 0.5);
      p.hipsY = 0.95 + 0.02 * k; p.headX = -0.25 * k; p.torsoX = -0.05 * k;
      T.armR = -2.45 * k; T.elR = -0.35 * k; T.armL = -0.3 * k; T.elL = -0.8 * k;
    }
    return p;
  }

  // ---- foot planting (the player's character: footPlant; ANIM-COMBAT). Standing, striking, throwing, hurt: a foot on
  // the ground stays where it was put down while the body turns, lunges, steps forward with a strike's drive or is
  // pushed back. Where the animated pose wants it (fk) drifts more than 12 cm from where it stands, the foot takes a
  // short step there (lifted in an arc, 0.1-0.2 s, one foot at a time); where the pose lifts a foot (a throw's front
  // knee, a kick) it follows the pose and is put down where the pose lands it. The leg is bent to reach the planted
  // point (two bones: the knee from the distance, the hip's swing and spread from the direction; the sole kept flat).
  // Only on frames the hero marks (plantFrame: grounded play) and in the actions of PLANT; elsewhere it lets go over
  // 0.1 s. Running, jumps and every story pose keep their own legs.
  // (ANIM-POLISH-2) Walking too: each foot is held where it struck the ground from its contact to its push-off (the walk's
  // stance half, read from the cycle's phase less the joints' easing lag), easing in over its first 5 % and out over its
  // last 12 %, so the foot under him no longer skates (it slid 0.5 m/s while the body walked at 2) and a stop keeps it where
  // it stands. Turning on the spot is a stepping turn: from the turn's first frames the feet step in turn, the one on the
  // side he turns to first, each lifted 7.5 cm and put down a little ahead of the body by the turn it makes meanwhile.
  _plant(dt, a) {
    // (DISCREET-WALK: the sneak's stance foot is held as the walk's, over its own longer stance, SNEAK.stance)
    const j = this.j, sneak = a === 'sneak', gait = this.plantFrame && (a === 'walk' || sneak), on = this.plantFrame && (this.footPlant ? PLANT : PLANT_LITE).has(a);
    this.plantFrame = false;
    // (ANIM-POLISH-3: another character moved more than 0.35 m since its last planted frame — posed coarsely while far or out of view,
    // or put somewhere by the story — starts its planting afresh instead of reaching back for where its feet stood)
    if (this.plantLite) { const p = this.root.position, q = this._plantAt ??= p.clone(); if (this._feet && (p.x - q.x) ** 2 + (p.z - q.z) ** 2 > 0.1225 * this.root.scale.y ** 2) this._feet = null; q.copy(p); }
    const F = this._feet ??= { w: 0, L: newFoot(), R: newFoot() };
    F.w = on || gait ? Math.min(1, F.w + dt / 0.06) : Math.max(0, F.w - dt / 0.1);
    if (F.w <= 0) { F.L.on = F.R.on = false; F.L.w = F.R.w = 0; F.L.stepping = F.R.stepping = false; F.L.locked = F.R.locked = false; return; }
    // (the hips turn first about the vertical, then swing and spread: the planted foot's turn no longer drags its ankle round)
    if (j.legL.hip.rotation.order !== 'YXZ') { j.legL.hip.rotation.order = 'YXZ'; j.legR.hip.rotation.order = 'YXZ'; }
    this.root.updateMatrixWorld(true);
    const sc = this.root.scale.y;
    this._ankle ??= this.hipsRest + j.legL.hip.position.y + j.legL.knee.position.y + j.legL.foot.position.y;
    const groundY = this.root.position.y + this._ankle * sc, settle = a === 'idle' || a === 'talk' || a === 'listen';
    // (STAIRS-1712, the owner 17.12: "going up and down stairs there are distortions": a planted foot stood at the height of the
    //  ground under the body, not of the tread under the foot — on a stair it sank up to 27 cm into the next tread or hung 29 cm
    //  over the last one (tests/stairs1712.mjs). Where the body's owner gives the ground under a point, `footGround` (the hero),
    //  each foot is put down on the ground under it, within 35 cm of the body's. ?stairs1712=old: as before)
    const fg = this.footGround, gy = fg ? (x, z) => { const g = fg(x, z); return g == null || !Number.isFinite(g) ? groundY : clamp(g + this._ankle * sc, groundY - 0.35, groundY + 0.35); } : null;
    // (STAIRS-1712 b: the close-up pictures showed the planted heights alone changed nothing that could be seen. Going down, the leg
    //  could not reach the lower tread from a pelvis held at the body's height — the knee straight, the sole in the air — so the
    //  pelvis comes down, smoothly, by as much as the lower planted foot needs (≤ 25 cm); and a swinging foot that the walk's pose
    //  carries through the next tread up is lifted onto it instead of through it)
    if (fg) {
      let need = 0;
      for (let si = 0; si < 2; si++) {
        const st = F[si === 0 ? 'L' : 'R'], leg = si === 0 ? j.legL : j.legR;
        if (!st.on || !(st.w > 0) || st.P.y > groundY - 0.03) continue;   // (only a foot on a lower tread than the body's ground)
        leg.hip.getWorldPosition(_hp);
        const L = 0.99 * (leg.knee.position.length() + leg.foot.position.length()) * sc, dh = Math.hypot(st.P.x - _hp.x, st.P.z - _hp.z);
        const vmax = Math.sqrt(Math.max(0, L * L - dh * dh)), hv = _hp.y - st.P.y;
        if (hv > vmax) need = Math.max(need, hv - vmax);
      }
      this._dropS = damp(this._dropS || 0, Math.min(0.25, need), need > (this._dropS || 0) ? 40 : 8, dt);
      if (this._dropS > 1e-4) { this._hipDrop = this._dropS / sc; j.hips.position.y -= this._hipDrop; this.root.updateMatrixWorld(true); }
    }
    // (ANIM-POLISH) a stop brings the feet together at once (settle: in the 0.7 s after stopping each foot 4 cm off its stance steps
    // in once, one at a time, instead of waiting 0.4 s and shuffling)
    this._settleAge = (this._settleAge || 0) + dt; this._settleT = Math.max(0, (this._settleT || 0) - dt);
    const yaw = this.root.rotation.y, pivot = a === 'turnL' || a === 'turnR' || this._autoPivot;
    // (STOP-ROBUST) the stop's window (0.7 s after a walk becomes a stance): every foot steps at most once, to the spot it will stand on
    // in the stance being blended to (Rig._stanceAt), not to where the blend has got its pose this frame. A step taken to the blend's
    // passing pose — early, or for another reason (the leg out of reach) — left the foot 4-20 cm off its stance once the blend was done,
    // and was not counted as its stop step: a third step at 0.4-0.8 s, by the gait's phase at the stop (tests/anim-polish.mjs and
    // tests/npc-feet.mjs sweep it)
    // (a foot within 4 cm of its spot is left there; the step to it is taken in the first 0.45 s, after which only the standing rules
    // move a foot: the slow weight shift drifts the spot by a few cm meanwhile)
    const stopWin = settle && this._settleT > 0;
    // the body's turn rate (rad/s, + = to his left), smoothed: the stepping turn's cadence and lead come from it
    const yr = this._yawPrev == null ? 0 : wrap(yaw - this._yawPrev) / dt; this._yawPrev = yaw;
    this._yawRate = damp(this._yawRate || 0, clamp(yr, -6, 6), 20, dt);
    F.pivotAge = pivot ? 0 : (F.pivotAge || 0) + dt; if (F.pivotAge > 0.3) F.next = null;
    const rate = this._yawRate, cx = this.root.position.x, cz = this.root.position.z;
    // (ANIM-POLISH-2) landing from a jump or a drop: both feet stand where they touched down on that frame (the knees took the
    // landing before the plant had come in, and the soles sank 2-3 cm into the ground)
    const touch = this._landPlant && on; if (touch) F.w = 1;
    this._landPlant = false;
    // (STOP-ROBUST: another character stopping with both feet in the air — their walk becomes their stance in a frame — puts the lower
    // one down where it is and steps the other: their heights on the pose this frame, before either is planted)
    let upL = 0, upR = 0;
    if (stopWin && this.plantLite && this._settleAge < 0.3 && !F.L.on && !F.R.on) { upL = j.legL.foot.getWorldPosition(_fp).y - groundY; upR = j.legR.foot.getWorldPosition(_fp).y - groundY; }
    // (GC-STREET: an indexed loop over the two feet and the release window as two numbers: no arrays made a frame)
    for (let si = 0; si < 2; si++) {
      const s = si === 0 ? 'L' : 'R', leg = s === 'L' ? j.legL : j.legR, st = F[s], other = F[s === 'L' ? 'R' : 'L'];
      leg.foot.getWorldPosition(_fp);
      if (touch) { st.on = true; st.w = 1; st.locked = false; st.stepping = false; st.landing = false; st.lead = 0; st.P.set(_fp.x, gy ? gy(_fp.x, _fp.z) : groundY, _fp.z); st.yaw0 = yaw; st.dwell = 0; }
      if (gait) {
        // the walk's stance: phase 0 (the heel strikes) .. 0.5 (push-off), on the pose the joints have reached (lagPhase behind)
        const ph = ((this.phase / (Math.PI * 2) - (this._lagPhase || 0) + (s === 'L' ? 0 : 0.5)) % 1 + 1) % 1;
        // (the sneak holds its foot to the end of its stance and lets it go over the next 3 % of the cycle, while the heel is already
        // peeling up: turning, the pose it goes back to stands a few cm off the held spot, and it slid there along the ground)
        const rel0 = sneak ? SNEAK.stance : this.plantLite ? PLANT_LITE_RELEASE[0] : 0.38, rel1 = sneak ? 0.03 : this.plantLite ? PLANT_LITE_RELEASE[1] : 0.12;
        // (GAIT-CADENCE: another character's stance foot stays down until the other foot has struck, to 62 % of its cycle at most: the
        // other's keyed contact comes down 0.1-0.15 of a cycle after its phase says, and the foot let go at 44-50 % left both in the
        // air meanwhile, the one just let go dragged forward along the ground at 1.2-1.5 m/s, a centimetre or two up). Only while the leg
        // still reaches it (1.05 leg lengths: the heel up a centimetre or two, as at a push-off); past that it goes as before, once in
        // its stance (waited: no second hold)
        let waitOther = this.plantLite && !sneak && st.on && !st.waited && (st.reach || 0) <= 1.05 && !other.on && ph >= rel0 && ph < 0.62;
        if (!waitOther && st.on && ph >= rel0 && ph < 0.62) st.waited = true;
        const stance = ph < (sneak ? SNEAK.stance + 0.03 : 0.5) || waitOther;
        let wgt = waitOther ? 1 : stance ? smooth(ph / 0.05) * (1 - smooth((ph - rel0) / rel1)) : 0;
        if (st.on && (this.accel ?? 0) < -4) wgt = Math.max(wgt, st.w);   // (braking to a stop: the foot it stands on is not let go)
        // (the heel strikes when the leg can reach the ground below the foot: where the pose puts it far ahead of a high hip it
        // would hang in the air, or be pulled back to the ground in a frame)
        leg.hip.getWorldPosition(_hp);
        const Lg = 0.98 * (leg.knee.position.length() + leg.foot.position.length()) * sc, hv = _hp.y - groundY;
        const reach = Math.hypot(_fp.x - _hp.x, _fp.z - _hp.z, hv) <= Lg || _fp.y - groundY < 0.03 * sc;
        if (stance && !st.on && reach && ph < 0.3) { st.waited = false; st.on = true; st.locked = true; st.stepping = false; st.landing = false; st.lead = 0; st.P.set(_fp.x, gy ? gy(_fp.x, _fp.z) : groundY, _fp.z); st.yaw0 = yaw; st.dwell = 0; }
        else if (!stance && st.on) { st.on = false; st.locked = false; st.stepping = false; }
        if (st.on && st.stepping) { st.stepping = false; st.landing = false; st.lead = 0; st.P.set(_fp.x, gy ? gy(_fp.x, _fp.z) : groundY, _fp.z); st.yaw0 = yaw; }   // (a step left over from standing: the walk takes it)
        if (st.on && Math.hypot(_fp.x - st.P.x, _fp.z - st.P.z) > 1.2 * sc) { st.P.set(_fp.x, gy ? gy(_fp.x, _fp.z) : groundY, _fp.z); st.yaw0 = yaw; }   // (ANIM-POLISH-3: put somewhere else mid-stride: the foot comes along)
        if (st.on) st.locked = true;
        // (GAIT-CADENCE: another character's held foot is never further from its hip than 1.15 leg lengths: where the body has been carried
        // on past it — a push out of someone's way, a sharp turn, a slope — it comes along the ground, instead of the leg drawn out
        // straight behind it to 1.2-1.5 of its length (measured in play at the harbour). Let go there, it slid back to its pose along the
        // ground at 1-2 m/s. A straight walk stays within 1.03-1.13 (the Spheros, short-legged and wide, the most))
        if (this.plantLite && st.on) {
          const hd = Math.hypot(st.P.x - _hp.x, st.P.z - _hp.z), Lr = 1.15 * Lg / 0.98, dMax = Math.sqrt(Math.max(0, Lr * Lr - hv * hv));
          if (hd > dMax && hd > 1e-6) { const k = dMax / hd; st.P.x = _hp.x + (st.P.x - _hp.x) * k; st.P.z = _hp.z + (st.P.z - _hp.z) * k; }
        }
        // (a foot still standing where the walk began keeps its place and eases into the walk's own weight)
        st.w = st.on ? (st.w >= wgt ? wgt + (st.w - wgt) * Math.exp(-dt / 0.04) : Math.min(wgt, st.w + dt / 0.06)) : Math.max(0, st.w - dt / 0.06);
      } else if (on) {
        const up = _fp.y - groundY;
        // (ANIM-POLISH-2) stopping from a walk, the foot that was swinging comes down in one step to where he will stand (it was put
        // down wherever the blend to the stance first brought it near the ground, slid there, then stepped again)
        // (one foot at a time: a foot that is nearly down already is put down where it is, the other waits for its turn)
        const stopping = !st.on && settle && this._settleT > 0 && this._settleAge < 0.3 && st.settleId !== this._settleId;
        // (ANIM-POLISH-3, the other characters, whose walk turns into their stance in a frame where his brakes over a few: a foot nearly
        // down but more than 10 cm off the spot it will stand on steps there at once, instead of being put down, stepped from there by
        // the blend and corrected once more — three steps)
        let offSpot = false;
        if (!stopping) st.waitHold = false;
        // (a foot waiting in the air for the other's step is held where it was, not glided along the blend: from there it steps)
        const hold = stopping && st.waitHold, sx = hold ? st.P.x : _fp.x, sz = hold ? st.P.z : _fp.z, upNow = hold ? st.P.y - groundY : up;
        // (STOP-ROBUST: only while the other foot stands on the ground; with both in the air — 30-40 % of their walk's cycle — the one
        // nearly down is put down where it is first, and takes its step to its spot after the other's: it was held in the air while the
        // other stepped, standing on neither foot for 0.1 s)
        if (stopping && this.plantLite && other.on && !other.stepping) { this._stanceAt(s, cx, cz, yaw, groundY, _sp); offSpot = Math.hypot(sx - _sp.x, sz - _sp.z) > 0.1 * sc; }
        const bothUp = stopping && this.plantLite && !other.on && !other.stepping && !hold && (upL || upR), lower = bothUp && (s === 'L' ? upL <= upR : upR < upL);
        if (stopping && ((upNow <= 0.06 * sc && !offSpot) || (lower && upNow <= 0.11 * sc))) { st.on = true; st.w = upNow > 0.06 * sc ? 0 : Math.max(st.w, 0.5); st.locked = true; st.stepping = false; st.P.set(sx, gy ? gy(sx, sz) : groundY, sz); st.yaw0 = yaw; st.dwell = 0; st.waitHold = false; }
        else if (bothUp && !lower && (s === 'L' ? upR : upL) <= 0.11 * sc) { /* the other, lower foot is put down first (this frame or the next): then this one steps */ }
        else if (stopping && (upNow > 0.06 * sc || offSpot) && !other.stepping) {
          st.on = true; st.w = 1; st.stepping = true; st.landing = true; st.u = 0; if (hold) st.from.copy(st.P); else st.from.copy(_fp); st.yawFrom = st.yaw0 = yaw; st.lead = 0;
          // (STOP-ROBUST: 0.1-0.15 s by the way to its spot, was 0.17: two steps after a 30 fps stop's braking frames fit in 0.45 s)
          this._stanceAt(s, cx, cz, yaw, groundY, _sp); st.dur = clamp(0.07 + Math.hypot(_sp.x - st.from.x, _sp.z - st.from.z) / sc * 0.2, 0.1, 0.15);
          st.lift = 0.015 * sc; st.settleId = this._settleId; st.dwell = 0; st.waitHold = false;
        } else if (stopping && this.plantLite && other.stepping && other.landing && !st.waitHold) { st.waitHold = true; st.P.copy(_fp); st.yaw0 = yaw; }
        if (st.stepping && st.landing) {
          st.u = Math.min(1, st.u + dt / st.dur);
          const e = st.u * st.u * (3 - 2 * st.u);
          // (to where he will stand in his standing pose, not where the blend to the stance has got to)
          this._stanceAt(s, cx, cz, yaw, groundY, _hp);
          { const gT = gy ? gy(_hp.x, _hp.z) : groundY; st.P.set(st.from.x + (_hp.x - st.from.x) * e, gT + (st.from.y - gT) * (1 - e) + Math.sin(Math.PI * st.u) * st.lift, st.from.z + (_hp.z - st.from.z) * e); }
          if (st.u >= 1) { st.stepping = false; st.landing = false; st.locked = false; st.yaw0 = yaw; st.dwell = 0; }
        } else if (st.waitHold) { /* held until the other foot is down */ }
        else if (up > (st.on ? 0.05 : 0.02) * sc && !(st.locked && up < 0.12 * sc)) { st.on = false; st.stepping = false; st.locked = false; }   // the pose lifts it
        else if (!st.on) { st.on = true; st.w = 0; st.P.set(_fp.x, gy ? gy(_fp.x, _fp.z) : groundY, _fp.z); st.yaw0 = yaw; st.dwell = 0; } // put down where the pose lands it
        else if (st.w < 1 && !st.stepping && !st.locked) { st.P.set(_fp.x, gy ? gy(_fp.x, _fp.z) : groundY, _fp.z); st.yaw0 = yaw; }   // (still settling as it lands; a foot the walk held stays put)
        else if (st.stepping) {
          st.u = Math.min(1, st.u + dt / st.dur);
          const e = st.u * st.u * (3 - 2 * st.u);
          // (a turning step lands ahead of the body by the turn it makes while the other foot steps; a stop's step on its stance spot)
          if (st.toStance) this._stanceAt(s, cx, cz, yaw, groundY, _sp);
          let tx = st.toStance ? _sp.x : _fp.x, tz = st.toStance ? _sp.z : _fp.z;
          if (st.lead) { const c = Math.cos(st.lead), sn = Math.sin(st.lead), dx = tx - cx, dz = tz - cz; tx = cx + dx * c + dz * sn; tz = cz - dx * sn + dz * c; }
          { const gT = gy ? Math.max(gy(tx, tz), gy(st.from.x + (tx - st.from.x) * e, st.from.z + (tz - st.from.z) * e)) : groundY; st.P.set(st.from.x + (tx - st.from.x) * e, gT + Math.sin(Math.PI * st.u) * st.lift, st.from.z + (tz - st.from.z) * e); }
          if (st.u >= 1) { st.stepping = false; st.locked = false; st.yaw0 = yaw + (st.lead || 0); st.dwell = 0; st.lead = 0; st.toStance = false; }
        } else {
          st.dwell += dt;
          // (in a stop's window the foot is measured against its stance spot)
          const ref = stopWin && !pivot ? this._stanceAt(s, cx, cz, yaw, groundY, _sp) : _fp;
          const d = Math.hypot(ref.x - st.P.x, ref.z - st.P.z);
          // turning on the spot: the feet step in turn, the lead foot (the side he turns to) first, from the turn's first frames
          const mine = F.next ? F.next === s : rate > 0 ? s === 'L' : s === 'R';
          const turnStep = pivot && Math.abs(rate) > 0.4 && mine && st.dwell > 0.03 && !other.stepping && (other.dwell >= 0.02 || !other.on);
          // (a foot the leg can no longer reach — the body carried on past it — steps up too)
          const far = (st.reach || 0) > (this.plantLite && settle ? 1.03 : 1.01) && d > 0.03 * sc;   // (a straight back leg in a lunge is fine; past its length it drags; ANIM-POLISH: a step that would not move the foot is no step: a standing fidget used to tap one foot every 0.13 s)
          // (standing about, a foot left more than 5 cm off its stance for 0.4 s shuffles back into it)
          st.off = settle && d > (this.plantLite ? 0.09 : 0.05) * sc ? (st.off || 0) + dt : 0;   // (ANIM-POLISH-3: the others' stops land under the hip, a few cm off their stance's pose: 9 cm)
          if (d > 1.2 * sc) st.P.set(ref.x, gy ? gy(ref.x, ref.z) : groundY, ref.z);                         // (placed somewhere else)
          else if (turnStep) {
            const dur = clamp(0.18 * 1.75 / Math.abs(rate), 0.13, 0.2);
            st.stepping = true; st.u = 0; st.from.copy(st.P); st.yawFrom = st.yaw0; st.dur = dur; st.lift = 0.075 * sc; st.toStance = false;
            // (ANIM-POLISH-3: the others turn faster where they stand, up to 6 rad/s at first: their steps lead by up to 0.8 rad, his 0.45)
            const lm = this.plantLite ? 0.8 : 0.45; st.lead = clamp(rate * dur, -lm, lm); F.next = s === 'L' ? 'R' : 'L';
          // (turning on the spot only the turn steps them, in turn: a foot also stepping because it fell 12 cm behind made two in a row)
          } else if ((pivot ? st.reach > 1.04 && (!this.plantLite || !F.next || F.next === s || st.reach > 1.15) : d > 0.12 * sc || far || st.off > 0.4 || (stopWin && this._settleAge < 0.45 && st.settleId !== this._settleId && d > 0.04 * sc) || (settle && st.dwell > 0.15 && Math.abs(wrap(yaw - st.yaw0)) > 0.35)) && ((!other.stepping && (other.on || !settle)) || (!settle && (d > 0.3 * sc || st.reach > 1.04)))) {   // (standing about, never while the other foot is off the ground: one foot at a time)
            st.stepping = true; st.u = 0; st.from.copy(st.P); st.yawFrom = st.yaw0; st.lead = 0;
            st.toStance = stopWin && !pivot; if (st.toStance) st.settleId = this._settleId;   // (whatever starts it, a stop's step is its one step)
            st.dur = st.toStance ? clamp(0.07 + d / sc * 0.2, 0.1, 0.14) : clamp(0.09 + d * 0.3, 0.1, 0.2); st.lift = Math.min(0.09, 0.03 + d * 0.15) * sc;   // (STOP-ROBUST: a stop's step 0.1-0.14 s, as above)
            // (ANIM-POLISH-3: another character's foot left out of reach by a fast turn while the other stepped takes its turn step now,
            // leading as one; else it stepped back under the hip and then again as its turn came: the same foot twice. A foot whose turn
            // it is not waits for it unless it is far out of reach, 1.15 leg lengths: the short-legged Spheros hopped on one foot)
            if (pivot && this.plantLite && Math.abs(rate) > 0.4) { st.dur = clamp(0.18 * 1.75 / Math.abs(rate), 0.13, 0.2); st.lift = 0.075 * sc; st.lead = clamp(rate * st.dur, -0.8, 0.8); F.next = s === 'L' ? 'R' : 'L'; }
          } else st.P.y = gy ? gy(st.P.x, st.P.z) : groundY;
        }
        st.w = st.on ? Math.min(1, st.w + dt / 0.05) : st.waitHold ? 1 : Math.max(0, st.w - dt / 0.08);
      } else {
        // (neither standing nor walking: the legs go back to their own pose; a foot off its plant for more than a moment is let go,
        // so a later plant never pulls it back to where it stood before)
        st.w = Math.max(0, st.w - dt / 0.08);
        if ((st.offT = (st.offT || 0) + dt) > 0.05) { st.on = false; st.locked = false; st.stepping = false; }
      }
      if (gait || on) st.offT = 0;
      let w = st.w * F.w, T = st.P;
      if (gy && w < 0.99 && (!st.on || st.stepping)) {   // (STAIRS-1712 b: lifted onto the tread — where the pose, eased toward its plant by w, would put it)
        const bx = _fp.x + (T.x - _fp.x) * w, bz = _fp.z + (T.z - _fp.z) * w, by = _fp.y + (T.y - _fp.y) * w;
        const g = Math.max(gy(bx, bz), gy(bx + Math.sin(yaw) * 0.12 * sc, bz + Math.cos(yaw) * 0.12 * sc));
        if (by < g - 0.005) { T = _lift.set(bx, g, bz); w = 1; }
      }
      if (w <= 0) { st.tw = 0; continue; }
      const hip = leg.hip, knee = leg.knee, foot = leg.foot, A = knee.position, B = foot.position;
      {
        // the foot keeps pointing the way it was put down while the body turns (a step turns it with the body, to where it lands)
        const e = st.stepping ? st.u * st.u * (3 - 2 * st.u) : 0, fy = st.stepping ? st.yawFrom + wrap(yaw + (st.lead || 0) - st.yawFrom) * e : st.yaw0;
        st.tw = damp(st.tw || 0, pivot || settle || st.locked ? clamp(wrap(fy - yaw), -0.8, 0.8) : 0, 14, dt);
      }
      const ty = st.tw * w;
      // the planted point in the hip's frame (its turn taken off first) → knee bend from its distance, hip spread (z) and swing (x)
      // from its direction
      _m4.copy(hip.parent.matrixWorld).invert();
      _v3.copy(T).applyMatrix4(_m4).sub(hip.position);
      if (ty) { const c = Math.cos(ty), sn = Math.sin(ty), x = _v3.x, z = _v3.z; _v3.x = x * c - z * sn; _v3.z = x * sn + z * c; }
      const c1 = A.y * B.y + A.z * B.z, c2 = A.z * B.y - A.y * B.z;
      const K = (_v3.lengthSq() - A.lengthSq() - B.lengthSq() - 2 * A.x * B.x) / 2;
      st.reach = _v3.length() / (A.length() + B.length());
      const phi = Math.atan2(c2, c1) + Math.acos(clamp(K / Math.hypot(c1, c2), -1, 0.9995));
      const cp = Math.cos(phi), sp = Math.sin(phi);
      const Lx = A.x + B.x, Ly = A.y + B.y * cp - B.z * sp, Lz = A.z + B.y * sp + B.z * cp;
      const R2 = Math.hypot(Lx, Ly), ph2 = Math.atan2(Ly, Lx), ac = Math.acos(clamp(_v3.x / R2, -1, 1));
      const fz = hip.rotation.z, s1 = ac - ph2, s2 = -ac - ph2;
      const side = Math.abs(wrap(s1 - fz)) < Math.abs(wrap(s2 - fz)) ? wrap(s1) : wrap(s2);
      const cs = Math.cos(side), ss = Math.sin(side), uy = Lx * ss + Ly * cs;
      const swing = wrap(Math.atan2(_v3.z, _v3.y) - Math.atan2(Lz, uy));
      const flat = -(j.body.rotation.x + swing + phi);
      hip.rotation.x += (swing - hip.rotation.x) * w; hip.rotation.z += (side - hip.rotation.z) * w;
      hip.rotation.y = ty;
      knee.rotation.x += (phi - knee.rotation.x) * w;
      foot.rotation.x += (flat - foot.rotation.x) * w;
    }
  }

  // (STOP-ROBUST) where foot `s` will stand in the stance being blended to: its leg's target angles this frame (_stanceT: the
  // thigh's swing and spread, the knee; before a landing's absorb or a stop's dip) from the pelvis at rest, tilted by the stance's
  // weight shift (the hips' z, as update eases them: up to 4.5 cm sideways at the foot), on the ground under the body's place and
  // facing this frame. The idle rock and the pelvis's own turn are left out (≤ 0.5 cm).
  _stanceAt(s, cx, cz, yaw, groundY, out) {
    const j = this.j, leg = s === 'L' ? j.legL : j.legR, S = this._stanceT, A = leg.knee.position, B = leg.foot.position, H = leg.hip.position;
    if (!S) return out.set(cx + Math.cos(yaw) * H.x * this.root.scale.y, groundY, cz - Math.sin(yaw) * H.x * this.root.scale.y);
    const kx = S[s === 'L' ? 0 : 3], hx = S[s === 'L' ? 1 : 4], hz = S[s === 'L' ? 2 : 5];
    // knee (x), then the hip: Rx(swing)·Rz(spread), its YXZ order with no turn
    let c = Math.cos(kx), n = Math.sin(kx), x = B.x + A.x, y = B.y * c - B.z * n + A.y, z = B.y * n + B.z * c + A.z;
    c = Math.cos(hz); n = Math.sin(hz); const x1 = x * c - y * n; y = x * n + y * c; x = x1;
    c = Math.cos(hx); n = Math.sin(hx); const y1 = y * c - z * n; z = y * n + z * c;
    const tz = -(this.hipShift || 0) * 0.05; c = Math.cos(tz); n = Math.sin(tz); x += H.x; y = y1 + H.y;
    x = x * c - y * n + j.hips.position.x; z += H.z + (this.hipsRestZ ?? j.hips.position.z);
    const sc = this.root.scale.y; c = Math.cos(yaw); n = Math.sin(yaw);
    return out.set(cx + (x * c + z * n) * sc, groundY, cz + (z * c - x * n) * sc);
  }

  // (DISCREET-WALK) the sneak's pose at its phase (SNEAK). Fills the legs' and arms' targets in T; returns the pelvis and the chest.
  // Lengths in the body's own units (before the root's scale); `speed` m/s. The planted leg is solved from where its foot stands: put
  // down ahead of the hip the way he travels, then carried back (and round, turning) by the body's own motion over the phase since.
  _sneak(T, speed) {
    const j = this.j, S = SNEAK, hr = this.hipsRest, k = hr / 0.95, sc = this.root.scale.y;
    const L1 = j.legL.knee.position.length(), L2 = j.legL.foot.position.length(), Lr = S.reach * (L1 + L2);
    const hip0 = hr + j.legL.hip.position.y, a0 = hip0 + j.legL.knee.position.y + j.legL.foot.position.y, hx = Math.abs(j.legL.hip.position.x);
    // the way he travels in his own frame (+x his left, +z ahead: aiming, Classic's back-step) and his turn (rad/s, + to his left)
    const fx = Math.cos(this.moveRel || 0), sx = Math.sin(this.moveRel || 0), w = this._yawRate || 0;
    // (the pelvis surges along his facing — not travelling sideways, where it cannot — and the step is shorter by that much)
    const C = S.cyc * hr / 0.46, A = S.surge * k * Math.abs(fx), st = S.stance, X0 = (st * C - 2 * A) / 2;
    const hz = (c) => sneakSurge(c) * S.surge * k * fx;
    // over one unit of phase the body travels `trav` and turns `turn` (rad): the whole cycle C going straight
    const v = speed / sc, den = Math.max(1e-4, v + S.turnStep * k * Math.abs(w)), trav = C * v / den, turn = w * C / den;
    const p = ((this.phase / (Math.PI * 2)) % 1 + 1) % 1;
    // a foot of side `s` (+1 left) at its phase c in [0, st] (clamped: just before it lands, where it will; just after it lifts, where it
    // stood): [left, ahead] of its hip. Put down X0 ahead of the hip along the travel; the body then moves along its arc and turns
    const at = (c, s) => {
      c = clamp(c, 0, st);
      const px = s * hx + sx * X0, pz = hz(0) + fx * X0, a = turn * c, ca = Math.cos(a), sa = Math.sin(a);
      // the body's displacement in the frame it had at the contact: ∫ R(ωt)·u dt
      const f1 = Math.abs(a) > 1e-5 ? sa / a : 1, f2 = Math.abs(a) > 1e-5 ? (1 - ca) / a : 0, d = trav * c;
      const dx = d * (sx * f1 + fx * f2), dz = d * (-sx * f2 + fx * f1);
      // the planted point in the body's frame now (turned back by the turn made), less the hip
      const qx = px - dx, qz = pz - dz;
      return [qx * ca - qz * sa - s * hx, qx * sa + qz * ca - hz(c)];
    };
    // the pelvis: the measured rise and dip, but never higher than both planted legs reach
    const hipAt = (c) => {
      let h = hip0 + keyP(S.hT, S.hips, c, 0.5) * k;
      for (const [cc, s] of [[c, 1], [c + 0.5, -1]]) {
        let u = ((cc % 1) + 1) % 1; if (u > 0.92) u -= 1;
        if (u > st + 0.04) continue;
        const [x, z] = at(u, s); h = Math.min(h, a0 + Math.sqrt(Math.max(0, Lr * Lr - x * x - z * z)));
      }
      return h;
    };
    // a leg whose ankle is [left, ahead, down] of its hip: [thigh swing (- forward), spread (+ out to his left), knee], the knee bent
    // forward in the leg's own plane (the hip spreads it, then swings it, as its rotation orders: XYZ / YXZ with no turn)
    const solve = (x, z, y) => {
      const d = clamp(Math.hypot(x, y, z), 0.05, 0.999 * (L1 + L2));
      const kn = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - d * d) / (2 * L1 * L2), -1, 1));
      const a = L1 + L2 * Math.cos(kn), b = L2 * Math.sin(kn), sd = Math.asin(clamp(x / a, -1, 1));
      return [wrap(Math.atan2(z, -y) - Math.atan2(-b, -a * Math.cos(sd))), sd, kn];
    };
    const hipP = hipAt(p); let hipH = hipP;
    // (where the feet really stand, the plant holding them: a turn faster or slower than the one read here, a push, a slope; the pelvis
    // comes down for the leg to reach, at most 0.15 m more. Going straight these sit just outside the reach above)
    const F = this._feet;
    if (F && this.planting && F.w > 0) for (const [sd, leg] of [['L', j.legL], ['R', j.legR]]) {
      const f = F[sd]; if (!f.on || f.stepping || f.w < 0.3) continue;
      leg.hip.getWorldPosition(_hp);
      const d = Math.hypot(f.P.x - _hp.x, f.P.z - _hp.z) / sc, Lp = (S.reach + 0.01) * (L1 + L2);
      hipH = Math.min(hipH, Math.max(hipP - 0.15 * k, a0 + Math.sqrt(Math.max(0, Lp * Lp - d * d))));
    }
    for (const [sd, c, s] of [['L', p, 1], ['R', (p + 0.5) % 1, -1]]) {
      let x, z, y, toe;
      if (c <= st) {
        [x, z] = at(c, s); y = hipH - a0;
        toe = c < 0.08 ? S.swToe[5] * (1 - smooth(c / 0.08)) : c > st - 0.15 ? S.swToe[0] * smooth((c - st + 0.15) / 0.15) : 0;
      } else {
        // the swing: the ankle from where it lifted to where it will land (both on the ground under the pelvis as it is now), through
        // the keyed poses (their reach ahead turned the way he travels); the first key peels the heel up behind before the knee comes
        // through, so the toe clears the ground
        const [x0, z0] = at(st, s), [x1, z1] = at(0, s), y0 = hipH - a0, y1 = hipH - a0, ts = [st, ...S.swT, 1];
        const X = [x0], Z = [z0], Y = [y0];
        S.swThigh.forEach((th, i) => {
          if (th == null) { X.push(x0 + sx * 0.05 * k); Z.push(z0 + fx * 0.05 * k); Y.push(y0 - 0.07 * k); return; }
          const kk = S.swKnee[i], h = -L1 * Math.sin(th) - L2 * Math.sin(th + kk);
          X.push(h * sx); Z.push(h * fx); Y.push(L1 * Math.cos(th) + L2 * Math.cos(th + kk));
        });
        X.push(x1); Z.push(z1); Y.push(y1);
        x = keyH(ts, X, c); z = keyH(ts, Z, c); y = keyH(ts, Y, c); toe = keyH(ts, S.swToe, c);
      }
      const [leg, side, kn] = solve(x, z, y);
      T['leg' + sd] = leg; T['side' + sd] = side; T['knee' + sd] = kn; T['foot' + sd] = -(leg + kn) + toe;
      T['arm' + sd] = keyP(S.aT, S.arm, c); T['el' + sd] = keyP(S.aT, S.elbow, c);   // (against its own leg: keyed from its contact)
    }
    return { hipsY: 0.95 + (hipH - hip0) / k, hipsZ: sneakSurge(p) * S.surge * fx, torsoX: keyP(S.hT, S.torso, p, 0.5), headX: keyP(S.hT, S.head, p, 0.5) };
  }

  // (RUN-186) Twinsen's new run (RUN186 above): the stance leg solved from its planted ankle, the rest keyed. Writes the legs' and
  // arms' targets into T and returns the pelvis, chest and head (the walk's scalar poses). Allocates nothing.
  _run186(T, speed) {
    const K = RUN186, j = this.j, hr = this.hipsRest, k = hr / 0.95;
    const L1 = j.legL.knee.position.length(), L2 = j.legL.foot.position.length(), Lr = K.reach * (L1 + L2);
    const hip0 = hr + j.legL.hip.position.y, a0 = hip0 + j.legL.knee.position.y + j.legL.foot.position.y, lt = K.toeLen * k;
    const C = K.cyc * hr / 0.46, d = K.duty, S = d * C, X0 = K.front * S;
    const p = ((this.phase / (Math.PI * 2)) % 1 + 1) % 1, u = (p * 2) % 1;
    const R = this._r186 ??= { q: [0, 0, 0], o: { th: [0], kn: [0], sd: 0 }, th: new Array(K.swT.length + 3).fill(0), kn: new Array(K.swT.length + 3).fill(0), ts: [0, d / 2, d, ...K.swT], toe: [0, 0, K.roll[1], ...K.swToe] };
    // a stance ankle at its own phase c (0 .. d): [ahead of the hip, raised, the toe roll]; rolling, the foot turns about the ball of
    // the foot on the ground (lt ahead of the ankle and a0 below it), which stays put: the ankle rises and comes a little forward
    const ankle = (c) => {
      const r = K.roll[1] * smooth((c / d - K.roll[0]) / (1 - K.roll[0])), z = X0 - c * C, cr = Math.cos(r), sr = Math.sin(r);
      R.q[0] = z + lt * (1 - cr) + a0 * sr; R.q[1] = lt * sr - a0 * (1 - cr); R.q[2] = r;
      return R.q;
    };
    // the pelvis's keyed height at step phase w, lowered as far as the standing leg needs to reach its ankle
    const hipAt = (w, c) => {
      let h = hip0 + keyP(K.hT, K.hips, w) * k;
      if (c != null) { const q = ankle(c), dn = Math.sqrt(Math.max(0, Lr * Lr - q[0] * q[0])); h = Math.min(h, a0 + q[1] + dn); }
      return h;
    };
    // two bones: the ankle `x` to the left of, `z` ahead of and `y` below the hip → [thigh, knee, spread] (the knee bends forward in
    // the leg's own plane, as Rig._sneak's)
    const solve = (z, y, out, i, x = 0) => {
      const dd = clamp(Math.hypot(x, z, y), 0.05, 0.999 * (L1 + L2));
      const kn = Math.PI - Math.acos(clamp((L1 * L1 + L2 * L2 - dd * dd) / (2 * L1 * L2), -1, 1));
      const aa = L1 + L2 * Math.cos(kn), sd = Math.asin(clamp(x / aa, -1, 1));
      out.th[i] = wrap(Math.atan2(z, -y) - Math.atan2(-L2 * Math.sin(kn), -aa * Math.cos(sd))); out.kn[i] = kn; out.sd = sd;
    };
    // (the pelvis turns against the chest with every arm swing, the legs with it: the standing foot is solved where it stands in the
    //  body's frame, turned into the pelvis's — without it the turn carried the planted foot 1-1.5 cm a frame)
    const yaw = j.hips.rotation.y, cy = Math.cos(yaw), sy = Math.sin(yaw), hx = Math.abs(j.legL.hip.position.x);
    const cl = p, cr = (p + 0.5) % 1, standL = cl < d, standR = cr < d;
    const hipH = hipAt(u, standL ? cl : standR ? cr : null);
    // the stance's own poses at its contact, middle and push-off (the swing's ends pass through them), each with the pelvis it has then
    for (let i = 0; i < 3; i++) { const c = R.ts[i], q = ankle(c); solve(q[0], hipAt(c * 2, c) - a0 - q[1], R, i); }
    for (let i = 0; i < K.swT.length; i++) { R.th[i + 3] = K.swThigh[i]; R.kn[i + 3] = K.swKnee[i]; }
    for (let si = 0; si < 2; si++) {
      const c = si === 0 ? cl : cr, sd = si === 0 ? 'L' : 'R';
      let th, kn, toe;
      let side = 0;
      if (c < d) {
        const q = ankle(c), bx = (si === 0 ? 1 : -1) * hx;
        solve(bx * sy + q[0] * cy, hipH - a0 - q[1], R.o, 0, bx * cy - q[0] * sy - bx); th = R.o.th[0]; kn = R.o.kn[0]; toe = q[2]; side = R.o.sd;
      } else { th = keyP(R.ts, R.th, c); kn = Math.max(0, keyP(R.ts, R.kn, c)); toe = keyP(R.ts, R.toe, c); }
      T['leg' + sd] = th; T['knee' + sd] = kn; T['foot' + sd] = -(th + kn) + toe; T['side' + sd] = side;
      T['arm' + sd] = keyP(K.aT, K.arm, c); T['el' + sd] = keyP(K.aT, K.elbow, c); T['out' + sd] = K.out;
    }
    const torsoX = (K.lean + keyP(K.hT, K.leanStep, u)) * Math.min(1, speed / 4), torsoY = -K.twist * Math.cos((p - K.twistAt) * Math.PI * 2);
    this._cycHz = speed / (C * this.root.scale.y);
    return { hipsY: 0.95 + (hipH - hip0) / k, torsoX, torsoY, headX: -torsoX * 0.6 + keyP(K.hT, K.nod, u), headY: -torsoY * 0.8 };
  }

  hitFlash() { this.flash = 1; }
  // a landing: `strength` 0.3 (a hop down a step) .. 1.2 (a long drop) sets how deep the knees take it and how long it lasts (0.22 s × strength, as before)
  // (Hero: from the height he fell, not only the speed). A quick compression, a hold and a rebound that rises a little past
  // standing, the arms out for balance. Kept as `landT` (the time left) for what read it before.
  land(strength = 1) { this.landS = strength; this.landD = Math.max(0.1, 0.22 * strength); this.landT = this.landD; this._landPlant = true; }

  _collectMats() {
    this._mats = [];
    this.root.traverse((m) => {
      if (m.isMesh && m.material && !this._mats.includes(m.material)) {
        const src = m.material;
        m.material = src.clone();
        // (PERF-CPU: a merged twin's per-vertex roughness / metalness lives in its onBeforeCompile, which clone() drops)
        if (src.userData?.twin) { m.material.onBeforeCompile = src.onBeforeCompile; m.material.customProgramCacheKey = src.customProgramCacheKey; }
        this._mats.push(m.material);
      }
    });
    this._baseEmissive = this._mats.map((m) => m.emissive.clone());
    this._baseIntensity = this._mats.map((m) => m.emissiveIntensity);
  }

  // (ANIM-POLISH) the body's weight, from the acceleration the controller gives (`accel`, m/s² along the facing): a lean that
  // builds with a start (a run's more than a walk's) and tips back with a stop, ringing out in about a third of a second
  // (ω 12 rad/s, ζ 0.55: one small overshoot), and a dip that takes the braking in the knees and rebounds a little past
  // standing. The impulse is Δv, so the same lean at 30, 60 and 120 fps; sub-stepped so a long frame stays stable.
  _leanSpring(dt) {
    const S = this._ls ??= { x: 0, v: 0, d: 0, dv: 0 }, a = this.accel, n = Math.max(1, Math.ceil(dt / 0.008)), h = dt / n, brake = Math.max(0, -a);
    for (let i = 0; i < n; i++) {
      S.v += (1.6 * a - 13.2 * S.v - 144 * S.x) * h; S.x += S.v * h;
      S.dv += (6 * brake - 16 * S.dv - 256 * S.d) * h; S.d += S.dv * h;
    }
    this.lean = clamp(S.x, -0.3, 0.3); this.dip = clamp(S.d, -0.35, 1);
  }

  // (ANIM-POLISH) the player's body only. While a start, a stop or a gait switch is being blended (play), every target runs
  // through a first filter before the joints' own easing: the two together start from rest, with no first-frame jump.
  // Outside a blend the filter just follows the targets. `v` holds the scalar poses.
  _xfade(dt, T, v) {
    const X = this._xf;
    if (X.t > 0) {
      X.t -= dt; const k = 1 - Math.exp(-X.rate * dt);
      for (const n of XF_KEYS) { const c = X.k[n] ?? T[n] ?? 0; T[n] = X.k[n] = c + ((T[n] ?? 0) - c) * k; }
      for (const n of XF_VARS) { const c = X.k[n] ?? v[n]; v[n] = X.k[n] = c + (v[n] - c) * k; }
    } else {
      for (const n of XF_KEYS) X.k[n] = T[n] ?? 0;
      for (const n of XF_VARS) X.k[n] = v[n];
    }
  }

  // speed is the real ground speed in m/s so the feet don't slide
  update(dt, speed = 0) {
    if (!(dt > 0)) return; // a negative step would make every damped joint diverge
    // PERF-CPU: a character nobody can see (out of the view, or far) is posed every lodN-th frame with the time of the
    // frames between (drawcull.js FarCull sets lodN from the last frame's view; never the hero, nobody in view within
    // ANIM_NEAR m, nobody during dialogue or a story scene, no enemy). Its joints ease toward the same targets
    // (exponential damping), so it arrives where it would have been; its root still moves every frame (the actor's own sync).
    const n = this.lodN | 0;
    if (n > 1) { this._lodDt = (this._lodDt || 0) + dt; if ((this._lodK = ((this._lodK ?? (this.root.id % n)) + 1) % n) !== 0) return; dt = this._lodDt; this._lodDt = 0; }
    else if (this._lodDt) { dt += this._lodDt; this._lodDt = 0; }
    // (NO-AIR: a hand held on a thing — `this.contact`, set by the game for the people who work, src/game/workhands.js — is
    //  a layer over the pose: what it turned last frame is put back before the pose eases on, so the easing never sees it.
    //  Nothing here for a rig without one: the hero's body, the enemies')
    if (this._ov && this._ov.length) restoreJoints(this._ov);
    const j = this.j;
    this.t += dt;
    this.actionT += dt;
    const a = this.anim;
    if (this.plantLite) {
      // (ANIM-POLISH-3) another character: planted on firm ground while near the camera and not out of view (PLANT_VIEW), and its turn on the spot read from its
      // facing (its controller only turns it): standing, talking or listening while it turns faster than ~45°/s, its feet step in
      // turn as the hero's do in his turn anims (Rig._plant `pivot`), until it has nearly stopped turning (20°/s)
      const V = PLANT_VIEW, c = V.cam, p = this.root.position;
      const near = !c || (p.x - c.x) ** 2 + (p.y - c.y) ** 2 + (p.z - c.z) ** 2 < V.r * V.r, seen = V.tick - (this.viewTick ?? -9) > 1 || this.inView !== false;
      this.plantFrame = near && seen && this.plantGround !== false;
      const yaw = this.root.rotation.y, yr = this._ayPrev == null ? 0 : wrap(yaw - this._ayPrev) / dt; this._ayPrev = yaw;
      this._ayRate = damp(this._ayRate || 0, clamp(yr, -6, 6), 12, dt);
      const r = Math.abs(this._ayRate);
      this._autoPivot = SETTLE.has(a) && this.plantFrame && (this._autoPivot ? r > 0.35 : r > 0.8);
    }
    // (GC-STREET: the joints' targets in one object per rig, every key emptied each update — the same as a new {} to every
    //  reader (`?? 0`, `|| 0`); every key update and its helpers set is one of XF_KEYS)
    const T = this._T ??= newTargets();
    for (let i = 0; i < XF_KEYS.length; i++) T[XF_KEYS[i]] = undefined;
    if (this.accel !== undefined) this._leanSpring(dt);
    let armOut = 0, hipsY = 0.95, bodyRotX = 0, torsoX = 0, torsoY = 0, torsoZ = 0, headX = 0, headY = 0, headZ = 0;
    // (ANIM-COMBAT: hipsZ carries the pelvis forward/back (× pelvis height / 0.95), hipsYaw turns it; T.outL / T.outR
    // spread one arm away from the body on top of armOut)
    let hipsZ = 0, hipsYaw = null;

    const walkLike = a === 'walk' || a === 'run' || a === 'sneak';
    if (walkLike) {
      // one full cycle = two steps; stride grows with speed
      // amplitude grows a little with speed; one cycle = two steps whose length matches
      // the swing of the planted leg (2·L·sin amp), so a planted foot doesn't slide
      const amp = a === 'run' ? 0.62 + Math.min(speed, 8) * 0.03 : a === 'sneak' ? 0.42 : 0.42 + Math.min(speed, 4) * 0.035;
      const legL = this.hipsRest * this.root.scale.y * 0.95;
      const stride = 4 * legL * Math.sin(amp) * (a === 'run' ? 1.55 : 1); // runs have a flight phase (LBA2: 1.9 H per cycle)
      const dph = (speed * dt / stride) * Math.PI * 2;
      this.phase += dph;
      const s = Math.sin(this.phase), c = Math.cos(this.phase);
      T.legL = s * amp; T.legR = -s * amp;
      T.kneeL = Math.max(0, -c) * amp * 1.6 + 0.08;
      T.kneeR = Math.max(0, c) * amp * 1.6 + 0.08;
      T.footL = -T.legL * 0.4 - T.kneeL * 0.3; T.footR = -T.legR * 0.4 - T.kneeR * 0.3;
      T.armL = -s * amp * 0.85; T.armR = s * amp * 0.85;
      T.elL = -0.25 - (a === 'run' ? 1.0 : 0.15) - Math.max(0, s) * 0.2; T.elR = -0.25 - (a === 'run' ? 1.0 : 0.15) - Math.max(0, -s) * 0.2;
      if (a === 'run') {
        // in a long robe the heel can't kick up high behind (it would poke through the cloth)
        if (this.j.skirt) {
          T.kneeL = Math.min(T.kneeL, 0.7); T.kneeR = Math.min(T.kneeR, 0.7);
          T.legL = Math.min(T.legL, 0.42); T.legR = Math.min(T.legR, 0.42);
          T.footL = -T.legL * 0.4 - T.kneeL * 0.3; T.footR = -T.legR * 0.4 - T.kneeR * 0.3;
        }
        // running arms pump close to the body: the swing sits behind the hip (forward arm stops at the
        // chest, it never reaches out) and the elbow folds more on the forward swing
        T.armL = 0.22 - s * amp * 0.7; T.armR = 0.22 + s * amp * 0.7;
        T.elL = -1.25 - Math.max(0, s) * 0.45; T.elR = -1.25 - Math.max(0, -s) * 0.45;
      }
      hipsY = 0.95 - 0.03 + Math.abs(c) * (a === 'run' ? 0.07 : 0.035);
      torsoY = s * (a === 'run' ? 0.12 : 0.07);
      headY = -torsoY * 0.8;
      torsoX = a === 'run' ? 0.12 + Math.min(speed, 8) * 0.018 : 0.03 + speed * 0.01;
      if (a === 'walk') {
        // LBA2's walk, from its key poses (measured on the original: contact, mid-stance, push-off, passing;
        // 0.78 body heights per cycle). The leg reaches far forward and little back, the passing knee folds,
        // the arms swing opposite and the torso counter-twists while the head keeps looking ahead.
        const H = this.hipsRest * this.root.scale.y / 0.46; // (LBA2: pelvis at 46% of the height)
        // (a look's own cycle length in metres where its original walk gives one: Baldino's short legs step
        // 800 units per 0.8 s cycle, 1.3 m — his pelvis is far below 46% of his height)
        const cyc0 = this.walkCycle ? this.walkCycle * this.root.scale.y : 0.78 * H;
        // (GAIT-CADENCE, the user, 7.11: "the characters walk in slow motion; there's a problem with the legs") LBA2's walk is
        // one cycle in 0.8 s at its own pace (0.97 H/s); everyone else here strolls slower (0.6-1.15 m/s: 0.25-0.6 H/s), and with
        // the cycle's length fixed their cadence fell with it to 0.43-0.75 cycles a second (LBA2 1.25): steps in slow motion,
        // a tall Esmer's legs spread 70 degrees at 0.8 m/s. A slower walk takes shorter steps, as people do: below 80 % of its pace
        // the stride is × √(speed / pace) / 0.9 (at least half), the thighs' and arms' swing with it, so the cadence stays lively
        // (1.15-1.9 steps a second at 0.25-0.65 H/s; it was 0.64-1.7) and the stance foot still travels what the body does. The hero keeps
        // his walk as it was (footPlant: his walk is at its own pace, the timing his feet and the tests are tuned to).
        const ks = this.footPlant ? 1 : clamp(Math.sqrt(speed * 0.8 / cyc0) / 0.9, 0.5, 1);
        this._stride = ks;
        const cyc = cyc0 * ks;
        this.phase += (speed * dt / cyc) * Math.PI * 2 - dph;
        this._cycHz = speed / cyc;   // (cycles a second: the planted stance reads the pose this far behind the phase, Rig._plant)
        const p = ((this.phase / (Math.PI * 2)) % 1 + 1) % 1, q = (p + 0.5) % 1;
        const W = WALK_KEYS;
        T.kneeL = key(W.knee, p); T.footL = key(W.foot, p); T.kneeR = key(W.knee, q); T.footR = key(W.foot, q);
        if (ks < 1) {
          // the thigh swings about the middle of its stance (contact -46, push-off +25 degrees), the arms with it; the knee folds
          // and the foot rolls as before (the passing foot still clears the ground: shortened with the thigh, it scraped along it)
          // (GC-STREET: written out, no closure: every walking resident passes here every step)
          T.legL = W.thighMid + (key(W.thigh, p) - W.thighMid) * ks; T.legR = W.thighMid + (key(W.thigh, q) - W.thighMid) * ks;
          T.armL = key(W.arm, p) * ks; T.armR = key(W.arm, q) * ks;
        } else {
          T.legL = key(W.thigh, p); T.legR = key(W.thigh, q);
          T.armL = key(W.arm, p); T.armR = key(W.arm, q);
        }
        T.elL = key(W.elbow, p); T.elR = key(W.elbow, q);
        hipsY = 0.95 + key(W.bob, p * 2 % 1) * ks;
        // (ANIM-POLISH-2, the player's walk, whose feet are held on the ground in their stance: the pelvis rides 3 cm lower, so
        // the standing leg reaches the ground at mid-stance — it hung 2 cm short — and a little lower again as the heel strikes)
        if (this.planting) hipsY += key(W.bobPlant, p * 2 % 1);
        torsoY = key(W.twist, p) * ks; headY = -torsoY;
        torsoX = 0.02 + key(W.lean, p * 2 % 1) * ks;
        if (this.aggro) {
          // ANIM-AGGR: LBA2's Aggressive walk (ANIM.HQR 83, measured: numbers only): a boxer's strut. The fists stay up
          // before the chest (shoulders 13-75 deg forward, elbows bent 50-72 deg), pumping a little with the steps;
          // the knees come up high (thigh to 90 deg, knee to 97 deg in the original; here a third more than the
          // walk's), the chest leans in and twists with each step (up to 45 deg there; ours less), the pelvis bobs.
          const G = GUARD.fists, sw = Math.sin(p * Math.PI * 2);
          T.armL = G.armL + sw * 0.14; T.armR = G.armR - sw * 0.14; T.elL = G.elL - Math.max(0, -sw) * 0.18; T.elR = G.elR - Math.max(0, sw) * 0.18;
          T.outL = G.outL; T.outR = G.outR; T.twL = G.twL; T.twR = G.twR;
          T.kneeL *= 1.35; T.kneeR *= 1.35;
          if (T.legL < 0) T.legL *= 1.3; if (T.legR < 0) T.legR *= 1.3;
          T.footL = Math.min(T.footL, 0.25); T.footR = Math.min(T.footR, 0.25);
          torsoY = torsoY * 2.2 + G.torsoY * 0.5; headY = -torsoY * 0.7;
          torsoX += 0.1; hipsY -= 0.012 - Math.abs(Math.cos(p * Math.PI * 4)) * 0.012;
        }
      } else if (a === 'sneak') {
        // (DISCREET-WALK) LBA2's discreet walk (SNEAK, Rig._sneak): one cycle per SNEAK.cyc body heights travelled, so the planted foot
        // keeps its place on the ground at any speed (2.6 s at Discreet's 0.67 m/s)
        // (turning as he goes, the feet step quicker, as the turn carries them round as well: at Discreet's 90°/s round a 0.4 m circle a
        // foot held for the straight stride's 1.5 s would end up out of the leg's reach beside him)
        const C = SNEAK.cyc * this.hipsRest * this.root.scale.y / 0.46, v = speed + SNEAK.turnStep * this.hipsRest / 0.95 * this.root.scale.y * Math.abs(this._yawRate || 0);
        this.phase += (v * dt / C) * Math.PI * 2 - dph;
        this._cycHz = v / C;
        const P = this._sneak(T, speed);
        hipsY = P.hipsY; hipsZ = P.hipsZ; torsoX = P.torsoX; headX = P.headX; torsoY = 0; headY = 0; armOut = 0.06;
      } else if (a === 'run' && this.run186) {
        // (RUN-186) Twinsen's new run, ?run186=new: one cycle per RUN186.cyc body heights travelled (Rig._run186)
        this.phase += (speed * dt / (RUN186.cyc * this.hipsRest * this.root.scale.y / 0.46)) * Math.PI * 2 - dph;
        const P = this._run186(T, speed);
        hipsY = P.hipsY; torsoX = P.torsoX; torsoY = P.torsoY; headX = P.headX; headY = P.headY;
      } else if (a === 'run' && (!this.j.skirt || this.legCloth)) {
        // LBA2's athletic run, from its six key poses (1.94 body heights per cycle): the body leans well into
        // it, the knee drives high in front, the heel kicks up behind on the pass, the arms pump bent
        const H = this.hipsRest * this.root.scale.y / 0.46;
        // (JOINTS-BLENDER: a robe's run swings the thighs × 0.75 (below), so its stride is shorter than LBA2's 1.94 H; at that cycle
        // the standing foot slid forward along the ground at ~0.7 m/s of his 5 (measured, the hero). The cycle is the shorter
        // stride's, ROBE_RUN_CYC × 1.94 H: more steps a second at the same speed, the foot keeping its place)
        this.phase += (speed * dt / (1.94 * H * (this.robeLegs ? (this.robeRunCyc ?? ROBE_RUN_CYC) : 1))) * Math.PI * 2 - dph;
        const p = ((this.phase / (Math.PI * 2)) % 1 + 1) % 1, q = (p + 0.5) % 1;
        const R = RUN_KEYS;
        T.legL = key(R.thigh, p); T.kneeL = key(R.knee, p); T.footL = key(R.foot, p);
        T.legR = key(R.thigh, q); T.kneeR = key(R.knee, q); T.footR = key(R.foot, q);
        T.armL = key(R.arm, p); T.elL = key(R.elbow, p); T.armR = key(R.arm, q); T.elR = key(R.elbow, q);
        hipsY = 0.95 + key(R.bob, p * 2 % 1);
        torsoY = key(R.twist, p); headY = -torsoY * 0.8;
        torsoX = R.lean * Math.min(1, speed / 4); headX = -torsoX * 0.55; // (the head stays up, looking ahead)
        if (this.robeLegs) {
          // one robe over both legs stretches flat past ~65° between them: a slightly shorter stride, a lower heel
          T.legL *= 0.75; T.legR *= 0.75; T.kneeL = Math.min(T.kneeL, 1.2); T.kneeR = Math.min(T.kneeR, 1.2);
        }
      }
      // aiming while moving: the body faces the aim and the legs step the way it travels (sideways: the swing
      // turns out to the side; backwards: the cycle runs in reverse), so the feet don't skate
      if (this.moveRel && a !== 'sneak') {   // (the sneak turns its legs itself: Rig._sneak)
        const fx = Math.cos(this.moveRel), sx = Math.sin(this.moveRel);
        for (const sd of ['L', 'R']) { const l = T['leg' + sd]; T['leg' + sd] = l * fx; T['side' + sd] = -l * sx; T['foot' + sd] *= Math.abs(fx); }
        torsoX *= Math.max(0, fx);
      }
    } else if (a === 'idle' || a === 'talk' || a === 'listen') {
      // LBA2's idle (measured): a slow rock forward and back on the ankles, 2.4 s, the pelvis tipping with it
      // and the arms trailing a little behind the body's swing
      const b = Math.sin(this.t * (Math.PI * 2 / (this.idlePeriod || 2.4)));   // (Baldino's idle, ANIM 715: 1.6 s)
      hipsY = 0.95 + b * 0.006;
      torsoX = -0.02 + b * 0.03;
      bodyRotX = b * 0.025;
      // slow weight shift from one leg to the other (every ~7 s)
      const ws = Math.sin(this.t * 0.9) * Math.max(0, Math.sin(this.t * 0.31)) ;
      torsoZ = ws * 0.03; this.hipShift = ws;
      // (STOP-ROBUST, another character planting its feet: the shift tilts the pelvis 0.05 rad at most (below), which lifts the hip on
      // the high side by tilt × the hip's half-width; the pelvis sits that much lower, so that leg still reaches the ground. A wide body
      // on short legs (the Spheros, hips 0.58 m wide: up to 1.5 cm) stood on a foot hanging in the air, its leg 1.02-1.04 of its length,
      // and took two closing steps after a turn on the spot (the same foot twice), by where the shift was when it turned (the idle clock
      // is random: tests/npc-feet.mjs sweeps it))
      if (this.plantLite) hipsY -= Math.abs(ws) * 0.05 * Math.abs(this.j.legL.hip.position.x) * 0.95 / this.hipsRest;
      T.armL = 0.06 + b * 0.06; T.armR = 0.06 + b * 0.05;
      T.elL = -0.18; T.elR = -0.18;
      T.legL = 0.02; T.legR = -0.02; T.kneeL = 0.03; T.kneeR = 0.03;
      // idle fidgets: look around, weight shift, scratch head
      if (a === 'idle' && !this.noFidget && !this.guard) { // (a story scene directs every movement itself; none in a fight)
        this.fidgetT -= dt;
        // (FIDGET-1, the user: "standing and raising their hands is not natural"): mostly the quiet ones (a look round,
        // the weight shifted, a glance up), a scratch now and then, the stretch only after half a minute stood still and
        // once in that wait; a little longer between them. idleFor: how long this rig has stood idle without a break.
        if (this._idleSeen == null || this.t - this._idleSeen > 0.5) { this._idleT0 = this.t; this._stretched = false; }
        this._idleSeen = this.t;
        if (this.fidgetT <= 0) {
          const r = Math.random(), idleFor = this.t - this._idleT0;
          this.fidget = r < 0.35 ? 1 : r < 0.65 ? 2 : r < 0.85 ? 5 : r < 0.97 ? 3 : 0;
          if (!this.fidget && idleFor > 30 && !this._stretched) { this.fidget = 4; this._stretched = true; }
          this.fidgetT = 7 + Math.random() * 7; this.fidgetStart = this.t;
        }
        const ft = this.t - (this.fidgetStart ?? -99);
        if (this.fidget && ft < 2.2) {
          const k = Math.sin((ft / 2.2) * Math.PI);
          if (this.fidget === 1) headY = Math.sin(ft * 2.5) * 0.6 * k;
          if (this.fidget === 2) { torsoZ = 0.06 * k; T.legL = 0.12 * k; T.kneeL = 0.2 * k; }
          if (this.fidget === 3) { T.armR = -2.1 * k; T.elR = -2.1 * k; headZ = 0.15 * k; }   // (the hand to the back of the head, the elbow out: FIDGET-1)
          if (this.fidget === 4) { T.armL = T.armR = -2.0 * k; T.elL = T.elR = -1.7 * k; torsoX = -0.08 * k; headX = -0.14 * k; hipsY = 0.95 + 0.01 * k; } // a stretch, the hands behind the head (FIDGET-1: no longer both arms straight up)
          if (this.fidget === 5) { headX = -0.42 * k; headY = Math.sin(ft * 1.4) * 0.25 * k; torsoX = -0.04 * k; } // a glance at the sky
        } else this.fidget = 0;
      }
      if (a === 'talk' && this.talkStyle === 'baldino') {
        // Baldino's own talk (ANIM.HQR 718, keys every 0.4 s, a 3.2 s loop): fists on his hips for four keys while
        // the ears flap twice, a beat with the arms down, both arms flung wide, then both forward with a nod
        const K = BALDINO_TALK, u = this.actionT % K.t[K.t.length - 1], at = (v) => keyLin(K.t, v, u);
        T.armL = T.armR = at(K.arm); T.elL = T.elR = at(K.el); armOut = at(K.out);
        torsoX = at(K.torso); headX = at(K.head);
      } else if (a === 'talk') {
        // a few different gestures while speaking
        const g = this.gesture, w = Math.sin(this.t * 5);
        headX = Math.sin(this.t * 7) * 0.05;
        if (g === 0) { T.armR = -0.6 + w * 0.25; T.elR = -1.0; }
        if (g === 1) { T.armL = -0.5 + w * 0.2; T.armR = -0.5 - w * 0.2; T.elL = -1.1; T.elR = -1.1; }
        if (g === 2) { T.armR = -0.3; T.elR = -1.6 + w * 0.3; torsoZ = 0.04; }
        if (g === 3) { T.armL = -0.9 + w * 0.15; T.elL = -0.4; T.armR = 0.1; headZ = 0.08; torsoY = 0.12; } // presenting an idea
        if (g === 4) { T.armL = -0.35; T.armR = -0.35; T.elL = -1.7; T.elR = -1.7; torsoX = 0.06; headX = 0.08 + w * 0.04; } // hands together, earnest
      }
      if (a === 'listen') { headX = 0.06; headZ = Math.sin(this.t * 0.8) * 0.05; }
      if (this._autoPivot) {
        // (ANIM-POLISH-3) another character turning where it stands: the weight over the standing foot while the other steps, as the
        // hero's stepping turn below (the chest over it, the pelvis hiked on the stepping side, the opposite arm a little forward)
        const F = this._feet, eL = stepUp(F?.L), eR = stepUp(F?.R);
        torsoZ += 0.06 * (eL - eR); this._stepTilt = 0.07 * (eL - eR); hipsY += 0.01 * (eL + eR);
        T.armL -= 0.16 * eR; T.armR -= 0.16 * eL; T.elL -= 0.12 * eR; T.elR -= 0.12 * eL;
      }
      // engaged (the player, Rig.guard): the idle eases into his combat stance for the weapon in hand and back out of
      // it a moment after the fight; the slow rock of the idle keeps going underneath
      this._guardW = damp(this._guardW || 0, a === 'idle' && this.guard ? 1 : 0, 5, dt);
      if (this._guardW > 0.002) {
        const G = GUARD[this.guardKind] || GUARD.ball, w = this._guardW, mix = (v, g) => (v ?? 0) + (g - (v ?? 0)) * w;
        for (const k of ['armR', 'elR', 'outR', 'twR', 'armL', 'elL', 'outL', 'twL', 'legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR']) T[k] = mix(T[k], G[k]);
        torsoX = mix(torsoX, G.torsoX + b * 0.025); torsoY = mix(torsoY, G.torsoY); headX = mix(headX, G.headX); headY = mix(headY, G.headY);
        // (ANIM-AGGR: in Aggressive with no fight on, he keeps looking round as LBA2's anim 82 does)
        if (this.aggro && !this.combatLook) headY += w * (Math.sin(this.t * 0.9) * 0.45 + Math.sin(this.t * 2.3) * 0.08);
        hipsY = mix(hipsY, G.hipsY + b * 0.006);
      }
    } else if (a === 'hide') {
      hipsY = 0.5; torsoX = 0.7; headX = -0.4;
      T.legL = -1.4; T.legR = -1.4; T.kneeL = 2.2; T.kneeR = 2.2;
      T.armL = -0.5; T.armR = -0.5; T.elL = -1.6; T.elR = -1.6;
    } else if (a === 'sit') {
      hipsY = 0.48; torsoX = 0.05;
      T.legL = -1.5; T.legR = -1.5; T.kneeL = 1.5; T.kneeR = 1.5;
      T.armL = -0.3; T.armR = -0.3; T.elL = -0.8; T.elR = -0.8;
      headX = 0.25 + Math.sin(this.t * 1.2) * 0.04; // dozing
    } else if (a === 'jump' || a === 'fall') {
      const up = a === 'jump';
      T.legL = up ? -0.9 : -0.4; T.legR = up ? 0.35 : 0.1; T.kneeL = up ? 1.4 : 0.6; T.kneeR = up ? 0.6 : 0.4;
      T.armL = up ? -2.3 : -1.2; T.armR = up ? -2.1 : -1.4; T.elL = -0.3; T.elR = -0.3;
      torsoX = up ? 0.15 : 0;
      if (this.j.skirt) {
        // robed: knees tucked together (split legs would flare the robe into a bell),
        // arms out to the sides for balance rather than both straight up
        T.legL = up ? -0.55 : -0.3; T.legR = up ? -0.4 : -0.2; T.kneeL = up ? 1.0 : 0.5; T.kneeR = up ? 0.85 : 0.45;
        T.armL = up ? -1.3 : -0.9; T.armR = up ? -1.1 : -1.0; T.elL = -0.5; T.elR = -0.5; armOut = 0.7;
        // (JUMP-CAPE, the user 4.11: "when Twinsen jumps the tunic looks strange at the arms": his cape's sides are
        //  tied to the arms, and arms out to the sides pulled them into flat wings. Arms in and a little forward,
        //  elbows bent: the cape keeps hanging, as LBA2's jump)
        if (this.capeArms) { T.armL = up ? -0.7 : -0.5; T.armR = up ? -0.6 : -0.5; T.elL = -1.0; T.elR = -1.0; armOut = 0.2; }
        // (the user, 5.11: "Twinsen's jump doesn't feel natural" — upright and set like a statue the whole way up and down.
        //  Now he leans into it and the knees come up in turn as he rises, the lead leg higher; at the top they open, and
        //  on the way down the legs reach and the arms come out a little for the landing; the arms swing against the legs)
        if (this.capeArms) {
          const r = clamp(this.actionT / 0.32, 0, 1), e = r * r * (3 - 2 * r);
          if (up) {
            torsoX = 0.18 + 0.2 * e; headX = -0.18 * e;
            T.legL = -0.6 - 0.55 * e; T.legR = -0.3 - 0.2 * e; T.kneeL = 0.9 + 0.8 * e; T.kneeR = 0.6 + 0.6 * e;
            T.armL = -0.4 - 0.35 * e; T.armR = -0.9 - 0.55 * e; T.elL = -0.8; T.elR = -1.0;
          } else {
            torsoX = 0.3 - 0.2 * e; headX = -0.1 + 0.15 * e;
            T.legL = -1.0 + 0.6 * e; T.legR = -0.45 + 0.25 * e; T.kneeL = 1.5 - 0.9 * e; T.kneeR = 1.1 - 0.7 * e;
            T.armL = -0.55 + 0.05 * e; T.armR = -0.75 + 0.2 * e; T.elL = -0.85; T.elR = -0.9; armOut = 0.2 + 0.15 * e;
          }
        }
      }
      if (this.footPlant && up) {
        // the push-off: the legs drive straight and the toes point for the first 0.12 s (the crouch's spring), then tuck
        const x = Math.max(0, 1 - this.actionT / 0.12), e = x * x * (3 - 2 * x), m = (v, t) => v + (t - v) * e;
        T.legL = m(T.legL, 0.05); T.legR = m(T.legR, -0.1); T.kneeL = m(T.kneeL, 0.08); T.kneeR = m(T.kneeR, 0.06);
        T.footL = 0.6 * e; T.footR = 0.6 * e; hipsY = 0.95 + 0.025 * e; torsoX = m(torsoX, -0.04);
      } else if (this.footPlant) {
        // the ground is coming: the arms come down and out, the legs straighten and reach (a foot ahead, the toes down) to meet it
        const r = clamp(1 - this.groundGap / 0.7, 0, 1), e = r * r * (3 - 2 * r), m = (v, t) => v + (t - v) * e;
        T.armL = m(T.armL, -0.6); T.armR = m(T.armR, -0.6); armOut = m(armOut, this.capeArms ? 0.25 : 0.75);
        T.legL = m(T.legL, -0.32); T.legR = m(T.legR, -0.12); T.kneeL = m(T.kneeL, 0.16); T.kneeR = m(T.kneeR, 0.12);
        T.footL = 0.4 * e; T.footR = 0.4 * e; torsoX = m(torsoX, 0.06);
      }
    } else if (a === 'jet') {
      // riding Baldino's hop-pack (src/game/jetpack.js): legs together and a little bent, toes down, hands on the
      // straps at the chest, a slight lean into the thrust; a small shiver from the jets
      const w = Math.sin(this.t * 31) * 0.015;
      T.legL = -0.28; T.legR = -0.12; T.kneeL = 0.5; T.kneeR = 0.35; T.footL = 0.45; T.footR = 0.4;
      T.armL = -0.55 + w; T.armR = -0.6 - w; T.elL = -1.75; T.elR = -1.7; armOut = 0.15;
      torsoX = 0.12; headX = -0.1; hipsY = 0.95 + w;
    } else if (this.footPlant && (STRIKES[a] || a === 'hurt')) {
      // the player's strikes and hit reaction (ANIM-COMBAT): keyed poses, see STRIKES / HURT below
      const P = a === 'hurt' ? this._hurtPose() : this._strikePose(a);
      for (const k of ['armR', 'elR', 'outR', 'twR', 'armL', 'elL', 'outL', 'twL', 'legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR']) T[k] = P[k];
      torsoX = P.torsoX; torsoY = P.torsoY; torsoZ = P.torsoZ || 0; headX = P.headX; headY = P.headY; headZ = P.headZ || 0;
      hipsY = P.hipsY; hipsZ = P.hipsZ; hipsYaw = torsoY * 0.25;
    } else if (a === 'punch' || a === 'punch2') {
      // a jab: the fist draws back a little (startup), snaps out straight with the shoulder turned into it
      // (active), then comes back to a guard (recovery); timing from the move, as the sword's
      const r = a === 'punch', A = this.atk || { s: 0.07, a: 0.08, r: 0.17 }, t = this.actionT;
      const ease = (x) => { x = Math.min(1, Math.max(0, x)); return x * x * (3 - 2 * x); };
      const out = t < A.s ? -0.25 * ease(t / A.s) : t < A.s + A.a ? -0.25 + 1.25 * ease((t - A.s) / (A.a * 0.6)) : 1 - 0.65 * ease((t - A.s - A.a) / Math.max(0.05, A.r));
      const sh = -0.35 - 1.2 * Math.max(0, out) + 0.3 * Math.min(0, out), el = -1.7 + 1.6 * Math.max(0, out);
      torsoY = (r ? -0.5 : 0.5) * Math.max(0, out); torsoX = 0.08 + 0.06 * Math.max(0, out);
      if (r) { T.armR = sh; T.elR = el; T.armL = -0.55; T.elL = -1.75; } else { T.armL = sh; T.elL = el; T.armR = -0.55; T.elR = -1.75; }
      T.legL = -0.35; T.legR = 0.35; T.kneeL = 0.35; T.kneeR = 0.25;
      hipsY = 0.9 - 0.03 * Math.max(0, out);
    } else if (a === 'kick') {
      const k = Math.min(1, this.actionT / 0.12);
      T.legR = -1.6 * k; T.kneeR = 0.15; T.legL = 0.2; T.kneeL = 0.35;
      T.armL = -0.8; T.armR = 0.6; T.elL = -1.2; T.elR = -1.0;
      torsoX = -0.3 * k;
      // in a long robe: a low front kick (the cloth can't follow a high one; the leg would tear through it)
      if (this.j.skirt) { T.legR = -0.85 * k; T.kneeR = 0.35 * (1 - k) + 0.05; T.kneeL = 0.45; torsoX = -0.4 * k; hipsY = 0.92; }
    } else if (a === 'slash1' || a === 'slash2' || a === 'slash3' || a === 'heavy') {
      // sword strikes: anticipation (wind back), contact (fast sweep), follow-through, settle. Timing comes
      // from the move (atk.s / atk.a / atk.r) so the blade crosses the target exactly in the active frames.
      const A = this.atk || { s: 0.12, a: 0.1, r: 0.25 }, t = this.actionT;
      const ph = t < A.s ? 0 : t < A.s + A.a ? 1 : 2;
      const k = ph === 0 ? t / A.s : ph === 1 ? (t - A.s) / A.a : Math.min(1, (t - A.s - A.a) / Math.max(0.05, A.r));
      const e = k * k * (3 - 2 * k);
      if (a === 'slash1' || a === 'slash2') {
        // horizontal sweeps: the chest carries the arm across; the hips and the back foot drive it
        const sg = a === 'slash1' ? 1 : -1;
        const tY = ph === 0 ? sg * 0.95 * e : ph === 1 ? sg * (0.95 - 2.0 * e) : sg * (-1.05 + 0.85 * e);
        torsoY = tY; headY = -tY * 0.45;
        const rec = ph === 2 ? e : 0;
        T.armR = ph === 0 ? -1.0 - 0.3 * e : -1.35 + 0.8 * rec; T.elR = ph === 0 ? -0.9 * e : -0.15 - 0.35 * rec;
        T.armL = -0.4; T.elL = -0.9; armOut = 0.25 * (1 - rec);
        T.legL = -0.45 + 0.2 * rec; T.legR = 0.35 - 0.15 * rec; T.kneeL = 0.4 - 0.15 * rec; T.kneeR = 0.2; hipsY = 0.88 + 0.04 * rec;
        torsoX = 0.12 + (ph === 1 ? 0.1 : 0) - 0.06 * rec;
      } else {
        // overhead (slash3) / heavy: blade high behind the head, then down through the target
        const big = a === 'heavy' ? 1.15 : 1;
        if (ph === 0) { T.armR = -2.9 * e * big; T.elR = -0.6 * e; torsoX = -0.18 * e; torsoY = 0.25 * e; hipsY = 0.93; }
        else if (ph === 1) { T.armR = -2.9 * big + 2.1 * e; T.elR = -0.6 + 0.5 * e; torsoX = -0.18 + 0.6 * e; torsoY = 0.25 - 0.3 * e; hipsY = 0.93 - 0.1 * e; }
        else { T.armR = -0.8 + 0.4 * e; T.elR = -0.15 - 0.3 * e; torsoX = 0.42 - 0.32 * e; torsoY = -0.05; hipsY = 0.83 + 0.1 * e; }
        const rec = ph === 2 ? e : 0;
        T.armL = ph === 0 ? -2.3 * e : -0.6 + 0.3 * rec; T.elL = -0.6;
        T.legL = -0.6 + 0.3 * rec; T.legR = 0.4 - 0.2 * rec; T.kneeL = 0.6 - 0.35 * rec; T.kneeR = 0.25 - 0.1 * rec;
      }
    } else if (a === 'heavyCharge') {
      // holding a heavy strike: blade raised, weight back, a slight tremble when ready
      const w = Math.sin(this.t * 40) * 0.03;
      T.armR = -2.95 + w; T.elR = -0.7; T.armL = -2.2; T.elL = -0.6; torsoX = -0.2; torsoY = 0.3;
      T.legL = -0.55; T.legR = 0.45; T.kneeL = 0.65; T.kneeR = 0.35; hipsY = 0.86;
    } else if (a === 'dodge') {
      // a quick low hop the asked way: the body leans into it, knees tuck, arms balance
      const A = this.atk || {}, rel = A.rel || 0, k = Math.min(1, this.actionT / 0.36);
      const hop = Math.sin(k * Math.PI);
      const side = Math.sin(rel), fwd = Math.cos(rel);
      torsoZ = -side * 0.45 * hop; torsoX = fwd * 0.35 * hop; headZ = side * 0.2 * hop;
      hipsY = 0.95 - 0.22 * hop;
      T.legL = -0.5 * hop - fwd * 0.3 * hop; T.legR = -0.3 * hop + fwd * 0.2 * hop; T.kneeL = 1.0 * hop; T.kneeR = 0.8 * hop;
      T.armL = -0.7 * hop; T.armR = -0.5 * hop; T.elL = -0.6; T.elR = -0.6; armOut = 0.6 * hop;
    } else if (a === 'throwQuick') {
      // the planted ball throw: THROW's keys on the combat controller's clock (actionT), see THROW below
      // (from his combat stance the first 0.06 s ease out of it instead of dropping the guard's arms to the rest pose first)
      const t = this.actionT, gw = (this._guardW || 0) * (1 - smooth(t / 0.06)), G = GUARD[this.guardKind] || GUARD.ball;
      const at = (k) => keyH(THROW.t, THROW[k], t) + (gw > 0 && G[k] != null ? (G[k] - THROW[k][0]) * gw : 0);
      T.armR = at('armR'); T.elR = at('elR'); T.outR = at('outR'); T.armL = at('armL'); T.elL = at('elL'); T.outL = at('outL');
      torsoX = at('torsoX'); torsoY = at('torsoY'); headX = at('headX'); headY = at('headY');
      this._backOff ??= this._fk ? this._fk.R.hip.rotation.x - at('legR') : 0;
      T.legL = at('legL'); T.kneeL = at('kneeL'); T.footL = at('footL'); T.legR = at('legR') + this._backOff; T.kneeR = at('kneeR'); T.footR = at('footR');
      hipsY = at('hipsY'); hipsZ = at('hipsZ'); hipsYaw = torsoY * 0.3;  // (the pelvis turns a little with the chest)
    } else if (a === 'charge') {
      // holding the ball to aim: the throw's loaded pose, held (the arm cocked behind the head, the chest turned away,
      // the free arm on the target, the eyes on it), the weight back over a planted stance; the release whips from it
      const C = COIL, U = {}; for (const k of THROW_UPPER) U[k] = C[k]; this._chargeLife(U);
      T.armR = U.armR; T.elR = U.elR; T.outR = U.outR; T.armL = U.armL; T.elL = U.elL; T.outL = U.outL;
      torsoX = U.torsoX; torsoY = U.torsoY; headX = U.headX; headY = U.headY;
      this._backOff ??= this._fk ? this._fk.R.hip.rotation.x - C.legR : 0;
      T.legL = -0.32; T.kneeL = 0.35; T.footL = 0.05; T.legR = C.legR + this._backOff; T.kneeR = 0.08; hipsY = 0.92; hipsZ = C.hipsZ; hipsYaw = torsoY * 0.3;
    } else if (a === 'castBolt') {
      // SPELLS-UNIQUE-2112 (spellsunique.js): the lightning. The right hand goes straight up (0-0.07 s: the bolt starts at
      // its fingers), then snaps down to point at the target (0.12-0.2 s); the left hand braced low, the chest back then over
      const t = this.actionT, up = smooth(t / 0.07), dn = smooth((t - 0.12) / 0.08), k = Math.max(0, 1 - (t - 0.42) / 0.2);
      T.armR = (-3.05 + 1.45 * dn) * up * k; T.elR = -0.05; T.outR = 0.25 * up * (1 - dn) * k; T.twR = -0.3 * up * k;
      T.armL = (0.35 - 0.55 * dn) * k; T.elL = -0.9 * k; T.outL = 0.35 * k;
      torsoX = (-0.18 * up * (1 - dn) + 0.2 * dn) * k; headX = (-0.25 * up * (1 - dn) + 0.08 * dn) * k; torsoY = 0.15 * dn * k;
      T.legL = -0.45; T.legR = 0.4; T.kneeL = 0.35; T.kneeR = 0.15; hipsY = 0.92 - 0.04 * dn * k;
    } else if (a === 'castWind') {
      // SPELLS-UNIQUE-2112: the wind gust. Both hands drawn back to the hips (0-0.06 s), then shoved out at chest height,
      // palms forward and spread, with a lunge (0.06-0.16 s), held while the air goes, then eased off
      const t = this.actionT, back = smooth(t / 0.06), push = smooth((t - 0.06) / 0.1), k = Math.max(0, 1 - (t - 0.4) / 0.2);
      const arm = (0.55 * back * (1 - push) - 1.5 * push) * k, el = (-1.5 * back * (1 - push) - 0.05 * push) * k;
      T.armR = arm; T.armL = arm; T.elR = el; T.elL = el; T.outR = 0.32 * push * k; T.outL = 0.32 * push * k; T.twR = 0.9 * push * k; T.twL = 0.9 * push * k;
      torsoX = (-0.12 * back * (1 - push) + 0.28 * push) * k; headX = -0.1 * push * k;
      T.legL = -0.75 * push * k - 0.1; T.legR = 0.55 * push * k + 0.1; T.kneeL = 0.5 * push * k + 0.15; T.kneeR = 0.1; hipsY = 0.93 - 0.08 * push * k;
    } else if (a === 'castWard') {
      // SPELLS-UNIQUE-2112: the protection. The forearms crossed before the chest (0-0.15 s), then flung open and up as
      // the shell blooms (0.15-0.32 s), the chest lifting; then down
      const t = this.actionT, cross = smooth(t / 0.15), open = smooth((t - 0.15) / 0.17), k = Math.max(0, 1 - (t - 0.55) / 0.25);
      T.armR = (-1.25 * cross * (1 - open) - 0.5 * open) * k; T.armL = T.armR; T.elR = (-1.7 * cross * (1 - open) - 0.15 * open) * k; T.elL = T.elR;
      T.outR = (-0.55 * cross * (1 - open) + 1.55 * open) * k; T.outL = T.outR; T.twR = -0.6 * open * k; T.twL = -0.6 * open * k;
      torsoX = (0.18 * cross * (1 - open) - 0.16 * open) * k; headX = (0.15 * cross * (1 - open) - 0.15 * open) * k;
      T.legL = -0.15; T.legR = 0.15; T.kneeL = 0.25 * cross * (1 - open) + 0.05; T.kneeR = T.kneeL; hipsY = 0.95 - 0.06 * cross * (1 - open);
    } else if (a === 'pulse') {
      // Baldino's pulse tool: both hands forward, a recoil
      const k = Math.min(1, this.actionT / 0.08), back = Math.max(0, 1 - (this.actionT - 0.08) / 0.24);
      T.armR = -1.45 * k; T.armL = -1.4 * k; T.elR = -0.2; T.elL = -0.2; torsoX = 0.1 - 0.25 * back * k; hipsY = 0.9;
      T.legL = -0.4; T.legR = 0.35; T.kneeL = 0.3; T.kneeR = 0.2;
    } else if (a === 'throw') {
      // LBA2's throw (1.22 s there, 1.0 s here): a slow windup with the ball held high behind the head →
      // the whip and release at the half → follow-through and settle
      const t = this.actionT;
      if (t < 0.5) {
        const k = Math.min(1, t / 0.4), e = k * k * (3 - 2 * k);
        T.armR = -3.0 * e; T.elR = -1.7 * e; T.armL = -0.9 * e; T.elL = -0.5;
        torsoY = 0.55 * e; torsoX = -0.12 * e; headY = -0.3 * e;
        T.legL = -0.15; T.legR = 0.2; T.kneeL = 0.15 + 0.1 * e; T.kneeR = 0.25; hipsY = 0.95 - 0.03 * e;
      } else if (t < 0.68) {
        T.armR = -1.25; T.elR = -0.05; T.armL = 0.45; T.elL = -0.7;
        torsoY = -0.5; torsoX = 0.22; headY = 0.25;
        T.legL = -0.5; T.legR = 0.4; T.kneeL = 0.35; T.kneeR = 0.15; hipsY = 0.9;
      } else {
        T.armR = -0.55; T.elR = -0.25; T.armL = 0.2; T.elL = -0.4;
        torsoY = -0.2; torsoX = 0.1;
        T.legL = -0.25; T.legR = 0.2; T.kneeL = 0.2; T.kneeR = 0.1; hipsY = 0.93;
      }
    } else if (a === 'jumpPrep') {
      // anticipation: sink into the knees, arms swing back
      hipsY = 0.78; torsoX = 0.3; T.legL = -0.6; T.legR = -0.6; T.kneeL = 1.1; T.kneeR = 1.1; T.footL = -0.5; T.footR = -0.5;
      T.armL = 0.6; T.armR = 0.6; T.elL = -0.3; T.elR = -0.3;
    } else if (a === 'fall') {
      // coming down: arms up and out for balance, legs reaching for the ground
      const w = Math.sin(this.t * 11) * 0.15;
      T.armL = -1.9 + w; T.armR = -1.7 - w; T.elL = -0.4; T.elR = -0.4;
      armOut = 0.5;
      T.legL = -0.35; T.legR = 0.15; T.kneeL = 0.45; T.kneeR = 0.3; torsoX = -0.05;
    } else if (a === 'pickup') {
      // bend the knees and reach down, then straighten up holding it
      const t = this.actionT, k = t < 0.35 ? t / 0.35 : t < 0.55 ? 1 : Math.max(0, 1 - (t - 0.55) / 0.35);
      hipsY = 0.95 - 0.36 * k; torsoX = 0.75 * k; headX = 0.2 * k;
      T.legL = -1.0 * k; T.legR = -0.6 * k; T.kneeL = 1.7 * k; T.kneeR = 1.2 * k; T.footL = -0.6 * k; T.footR = -0.5 * k;
      T.armR = -1.1 * k; T.elR = -0.2; T.armL = -0.4 * k; T.elL = -0.6;
    } else if (a === 'pump' || a === 'pumpGrip') {
      // both hands together on a pump handle's grip ('pumpGrip': taking hold of it, level): one stroke, the handle
      // lifted, pushed down past level, let back up. The pose is keyed by the handle's angle (fitted so his hands'
      // middle stays on the grip's circle: captures/townlife/ty3fix/fit-pump.mjs); the handle follows his hands.
      const Q = PUMP_POSE, th = a === 'pumpGrip' ? 0 : pumpAngle(this.actionT);
      const K = th < 0 ? Q.up : Q.down, w = th / K.th, L0 = Q.level, mix = (p) => L0[p] + (K[p] - L0[p]) * w;
      T.armL = T.armR = mix('arm'); T.elL = T.elR = mix('el');
      armOut = Q.out;
      torsoX = mix('torso'); hipsY = 0.93 - 0.05 * Math.max(0, th / Q.down.th);
      T.legL = -0.35; T.legR = 0.3; T.kneeL = 0.3 + Math.max(0, th) * 0.7; T.kneeR = 0.2 + Math.max(0, th) * 0.5;
    } else if (a === 'use') {
      // both hands on a wheel/lever, cranking
      const w = Math.sin(this.actionT * 7);
      T.armL = -1.35 + w * 0.25; T.armR = -1.35 - w * 0.25; T.elL = -0.9 + w * 0.2; T.elR = -0.9 - w * 0.2;
      torsoX = 0.18 + Math.abs(w) * 0.06; torsoY = w * 0.12; hipsY = 0.9;
      T.legL = -0.35; T.legR = 0.3; T.kneeL = 0.35; T.kneeR = 0.2;
    } else if (a === 'door') {
      // a step forward and a firm push with the right hand
      const k = Math.min(1, this.actionT / 0.25);
      T.armR = -1.45 * k; T.elR = -0.35 + k * 0.3; T.armL = 0.2; T.elL = -0.3;
      torsoX = 0.2 * k; torsoY = -0.15 * k;
      T.legL = -0.45 * k; T.legR = 0.3 * k; T.kneeL = 0.25; T.kneeR = 0.15; hipsY = 0.92;
    } else if (a === 'knockdown') {
      // thrown on the back: tip over the heels, arms flung, land and bounce
      const k = Math.min(1, this.actionT / 0.32);
      bodyRotX = -1.45 * k * k; hipsY = 0.95 - 0.7 * k;
      T.armL = -2.4 * k; T.armR = -2.2 * k; T.elL = -0.3; T.elR = -0.3;
      T.legL = -0.6 * k; T.legR = -0.3 * k; T.kneeL = 0.6; T.kneeR = 0.4; headX = 0.4 * k;
    } else if (a === 'getup') {
      // roll up from the ground: sit, knee, stand
      const k = Math.min(1, this.actionT / 0.8);
      const up = k * k * (3 - 2 * k);
      bodyRotX = -1.45 * (1 - up); hipsY = 0.25 + 0.7 * up;
      T.legL = -1.4 * (1 - up); T.legR = -0.5 * (1 - up); T.kneeL = 2.0 * (1 - up); T.kneeR = 1.1 * (1 - up);
      T.armL = -0.6 * (1 - up); T.armR = 0.5 * (1 - up); torsoX = 0.6 * Math.sin(up * Math.PI);
    } else if (a === 'turnL' || a === 'turnR') {
      // turning on the spot (the player: his feet stay where they stand and take a step each time the body is a third of a
      // quarter-turn past them, Rig._plant; the head leads and the chest follows, see `turn` below). Others: a small shuffle
      const sgn = a === 'turnL' ? 1 : -1, w = Math.sin(this.actionT * 14);
      if (!this.planting) {
        T.legL = Math.max(0, w) * -0.35; T.legR = Math.max(0, -w) * -0.35;
        T.kneeL = Math.max(0, w) * 0.6; T.kneeR = Math.max(0, -w) * 0.6;
        torsoY = sgn * 0.15; headY = sgn * 0.3;
      } else {
        const b = Math.sin(this.t * (Math.PI * 2 / (this.idlePeriod || 2.4)));
        hipsY = 0.95 - 0.008 + b * 0.004; torsoX = 0.03; T.legL = 0.02; T.legR = -0.02; T.kneeL = 0.1; T.kneeR = 0.1;
        T.armL = 0.1; T.armR = 0.1; T.elL = -0.3; T.elR = -0.3; armOut = 0.04;
        // (ANIM-POLISH-2) the weight goes over the standing foot while the other steps: the chest leans over it, the pelvis
        // hikes on the stepping side, the body rises a touch onto the standing leg and settles as the foot comes down, the
        // arm opposite the stepping leg swings a little forward (read from last frame's steps, Rig._plant)
        const F = this._feet, eL = stepUp(F?.L), eR = stepUp(F?.R);
        torsoZ = 0.06 * (eL - eR); this._stepTilt = 0.07 * (eL - eR); hipsY += 0.01 * (eL + eR);
        T.armL -= 0.16 * eR; T.armR -= 0.16 * eL; T.elL -= 0.12 * eR; T.elR -= 0.12 * eL;
      }
      T.armL ??= 0.05; T.armR ??= 0.05; T.elL ??= -0.2; T.elR ??= -0.2;
    } else if (a === 'hurt') {
      // recoil away from where the hit came from (hitDir: 0 = front, ±π/2 = sides, π = back)
      const hd = this.hitDir || 0, fx = Math.cos(hd), sx2 = Math.sin(hd);
      torsoX = -0.7 * fx; torsoZ = 0.55 * sx2; headX = 0.45 * fx; headZ = 0.35 * sx2;
      T.armL = 0.9 * fx - 0.6; T.armR = 0.9 * fx - 0.6; T.elL = -1.0; T.elR = -1.0; hipsY = 0.86; armOut = 0.5;
      T.legL = -0.25 * fx; T.legR = 0.2 * fx; T.kneeL = 0.25; T.kneeR = 0.25;
    } else if (a === 'dead') {
      bodyRotX = -Math.PI / 2; hipsY = 0.3;
      T.armL = -2.8; T.armR = -2.6;
    } else if (a === 'doze') {
      // (the user, 5.11, Doran asleep at the pier: "that's not how a sleeping person looks"): sat on the ground, legs out,
      // leaning back, the chin on the chest, hands folded on the belly, a slow deep breath
      const br = Math.sin(this.t * 1.3);
      hipsY = 0.16; torsoX = -0.18 + br * 0.025; headX = 0.85 + br * 0.04; headZ = 0.22;
      T.legL = -1.45; T.legR = -1.35; T.kneeL = 0.35; T.kneeR = 0.2;
      T.armL = 0.2; T.armR = 0.2; T.elL = -0.35; T.elR = -0.35;   // (the arms hang slack by his sides)
    } else if (a === 'sleep') {
      // (ASYLUM-2: asleep on the back in a bunk, arms by the sides, a slow breath)
      bodyRotX = -Math.PI / 2; hipsY = 0.3; torsoX = Math.sin(this.t * 1.1) * 0.02;
      T.armL = 0.1; T.armR = 0.1; T.elL = -0.25; T.elR = -0.25; headX = -0.1;
    } else if (a === 'ko') {
      // an enemy knocked out (src/game/death.js drives the clock, ko.t, and picks the fall): the hit's recoil,
      // the fall with weight onto the back or the front (or a slump where there is no room), the impact's bounce,
      // then still. Keys: KO_HUMAN below; the side (ko.side) mirrors which arm ends overhead and where the head rolls.
      const K = this.ko || { t: this.actionT, dir: 1, mode: 'fall', side: 1 }, t = K.t;
      let set0 = K.mode === 'slump' ? KO_HUMAN.slump : K.dir > 0 ? KO_HUMAN.back : KO_HUMAN.front;
      if (K.round && K.mode !== 'slump') set0 = { ...set0, ...(K.dir > 0 ? KO_HUMAN.roundBack : KO_HUMAN.roundFront) };
      const m = K.side < 0, at = (v) => koKey(v, t), L = (k) => at(set0[m ? k.replace('L', '#').replace('R', 'L').replace('#', 'R') : k]);
      hipsY = at(set0.hipsY); torsoX = at(set0.torso); headX = at(set0.head);
      headY = at(set0.headY) * (m ? -1 : 1); headZ = at(set0.headZ) * (m ? -1 : 1);
      T.legL = L('legL'); T.legR = L('legR'); T.kneeL = L('kneeL'); T.kneeR = L('kneeR'); T.footL = L('footL'); T.footR = L('footR');
      T.armL = L('armL'); T.armR = L('armR'); T.elL = L('elL'); T.elR = L('elR');
      this._koOut = [L('outL'), L('outR')];
      bodyRotX = K.mode === 'slump' ? 0 : -K.dir * koFall(t) * (Math.PI / 2);
      if (this.robeLegs) { T.kneeL = Math.min(T.kneeL, 1.2); T.kneeR = Math.min(T.kneeR, 1.2); }
      // (I-14: while the feet still carry it, the knees buckle over soles kept flat on the ground; the keys' own foot
      // angles come back as the body goes over. Unflattened, the buckled knee and the backward lean tipped the toes
      // into the ground — 6 cm on the Grobo guard, 29 cm on the FunFrock trooper's long boots and short shins)
      if (K.mode !== 'slump') {
        const w = clamp(1 - (koFall(t) - 0.06) / 0.4, 0, 1);
        T.footL += (-(bodyRotX + T.legL + T.kneeL) - T.footL) * w;
        T.footR += (-(bodyRotX + T.legR + T.kneeR) - T.footR) * w;
      }
    } else if (a === 'found') {
      // LBA2's found-object dance (FOUND below): a dip, then an arm thrown up on each side in turn, every 0.3 s
      const P = foundPose(this.actionT);
      hipsY = P.hipsY; torsoX = P.torsoX; torsoY = P.torsoY; torsoZ = P.torsoZ;
      T.armL = P.armL; T.armR = P.armR; T.elL = P.elL; T.elR = P.elR; T.outL = P.outL; T.outR = P.outR; T.twL = P.twL; T.twR = P.twR;
      T.legL = P.legL; T.legR = P.legR; T.kneeL = P.kneeL; T.kneeR = P.kneeR;
    } else if (a === 'cheer') {
      const b = Math.abs(Math.sin(this.t * 6));
      hipsY = 0.95 + b * 0.15;
      T.armL = -2.9; T.armR = -2.9; T.elL = -0.2; T.elR = -0.2;
    } else if (a === 'action') {
      // LBA2's action (anim 17, Normal mode): a crouch, a little hop with the arms up, a landing with the arms
      // out and a squat, 0.58 s (keys from the original, see ACTION_KEYS)
      const t = this.actionT, K = ACTION_KEYS, at = (v) => keyLin(K.t, v, t);
      hipsY = at(K.hipsY); torsoX = at(K.torso); headX = at(K.head); armOut = at(K.armOut);
      T.armL = at(K.armL); T.armR = at(K.armR); T.elL = at(K.elL); T.elR = at(K.elR);
      T.legL = at(K.legL); T.legR = at(K.legR); T.kneeL = at(K.kneeL); T.kneeR = at(K.kneeR); T.footL = at(K.footL); T.footR = at(K.footR);
      if (this.robeLegs) { T.kneeL = Math.min(T.kneeL, 1.6); T.kneeR = Math.min(T.kneeR, 1.6); }
    } else if (a === 'search') {
      // rummaging in a cupboard or a chest
      const w = Math.sin(this.t * 9);
      torsoX = 0.35; T.armL = -1.2 + w * 0.2; T.armR = -1.2 - w * 0.2; T.elL = -0.6; T.elR = -0.6; headX = 0.2;
    } else if (CRAFT.has(a)) {
      // small everyday actions (the opening scene and later story scenes), see _craft below
      const p = this._craft(a, T);
      hipsY = p.hipsY; torsoX = p.torsoX; torsoY = p.torsoY; torsoZ = p.torsoZ;
      headX = p.headX; headY = p.headY; headZ = p.headZ; armOut = p.armOut;
    }
    // additive gestures on top of any pose: a nod, a shrug, a breath out (story scenes)
    if (this.gestureT > 0) {
      const g = this.gestureKind, d = GESTURE_LEN[g] || 0.8, k = 1 - this.gestureT / d, s = Math.sin(k * Math.PI);
      this.gestureT -= dt;
      if (g === 'nod') headX += Math.sin(k * Math.PI * 2) * 0.16 * s + 0.05 * s;
      if (g === 'shrug') { armOut += 0.25 * s; T.elL = (T.elL ?? 0) - 0.5 * s; T.elR = (T.elR ?? 0) - 0.5 * s; headZ += 0.1 * s; hipsY += 0.012 * s; }
      if (g === 'sigh') { torsoX += 0.1 * s; headX += 0.12 * s; hipsY -= 0.012 * s; }
      if (g === 'start') { torsoX -= 0.08 * s; headX -= 0.1 * s; } // a small surprised straightening
    }

    // (STOP-ROBUST: the legs' pose before a landing's absorb and a stop's dip: where a stop's steps put the feet, Rig._stanceAt)
    if (this.planting) { const S = this._stanceT ??= [0, 0, 0, 0, 0, 0]; S[0] = T.kneeL ?? 0; S[1] = T.legL ?? 0; S[2] = T.sideL ?? 0; S[3] = T.kneeR ?? 0; S[4] = T.legR ?? 0; S[5] = T.sideR ?? 0; }
    // landing: the compression is quick, held a moment, and comes back with a small rebound past standing (landS: how deep, from
    // the height of the fall; landD: how long). Legs take it first, the chest folds over them, the arms spread for balance.
    if (this.landT > 0) {
      this.landT = Math.max(0, this.landT - dt);
      const u = 1 - this.landT / this.landD, ts = 0.3, k = u < ts ? Math.sin((u / ts) * Math.PI / 2) : (1 - smooth((u - ts) / (1 - ts))) - 0.12 * Math.sin(Math.PI * (u - ts) / (1 - ts)) * (1 - u), L = this.landS;
      hipsY -= 0.15 * L * k; T.kneeL = (T.kneeL || 0) + 0.65 * L * k; T.kneeR = (T.kneeR || 0) + 0.65 * L * k;
      T.legL = (T.legL || 0) - 0.3 * L * k; T.legR = (T.legR || 0) - 0.3 * L * k; T.footL = (T.footL || 0) + 0.25 * L * k; T.footR = (T.footR || 0) + 0.25 * L * k;
      torsoX += 0.2 * L * k; headX -= 0.08 * L * k; armOut += 0.3 * L * Math.max(0, k);
      T.armL = (T.armL || 0) - 0.35 * L * k; T.armR = (T.armR || 0) - 0.35 * L * k;
    }
    // braking: the weight goes down into the knees (and a little back over them), then rebounds
    if (this.dip && LOCO.has(a)) {
      const d = this.dip;
      hipsY -= 0.04 * d; T.kneeL = (T.kneeL || 0) + 0.3 * d; T.kneeR = (T.kneeR || 0) + 0.3 * d; T.legL = (T.legL || 0) - 0.12 * d; T.legR = (T.legR || 0) - 0.12 * d; torsoX += 0.05 * d;
    }
    if (this.planting && LOCO.has(a)) {
      // (GC-STREET: one holder per rig, filled and read back field by field: no object and no destructuring a frame)
      const v = this._xv ??= { hipsY: 0, torsoX: 0, torsoY: 0, torsoZ: 0, headX: 0, headY: 0, headZ: 0, armOut: 0, hipsZ: 0, bodyRotX: 0 };
      v.hipsY = hipsY; v.torsoX = torsoX; v.torsoY = torsoY; v.torsoZ = torsoZ; v.headX = headX; v.headY = headY; v.headZ = headZ; v.armOut = armOut; v.hipsZ = hipsZ; v.bodyRotX = bodyRotX;
      this._xfade(dt, T, v);
      hipsY = v.hipsY; torsoX = v.torsoX; torsoY = v.torsoY; torsoZ = v.torsoZ; headX = v.headX; headY = v.headY; headZ = v.headZ; armOut = v.armOut; hipsZ = v.hipsZ; bodyRotX = v.bodyRotX;
    }
    // the upper-body layer (see overlay)
    const O = this.over, walkTwist = torsoY;
    if (O) {
      if (!O.fed) O.t += dt;
      const full = (O.kind === 'throw' && a === 'throwQuick') || (O.kind === 'charge' && a === 'charge');
      let w;
      if (O.kind === 'throw') { const k = clamp((O.t - 0.3) / 0.32, 0, 1); w = 1 - k * k * (3 - 2 * k); if (O.t > 0.62) this.over = null; }
      else { O.w = damp(O.w, O.fed ? 1 : 0, 14, dt); w = O.w; if (!O.fed && w < 0.02) this.over = null; }
      O.fed = false;
      if (!full && w > 0) {
        const U = this._upper(O.kind, O.t), mix = (v, u) => (v ?? 0) + (u - (v ?? 0)) * w;
        // on the move: a shallower bow and less of the chest's turn (the legs keep walking under it); the throwing arm
        // keeps its whole arc, so the ball still leaves high in front
        const bow = walkLike ? 0.6 : 1, twist = walkLike ? 0.8 : 1;
        // (walking, the pelvis isn't carried forward under the throw: the arm reaches that much further forward at the release)
        const reach = walkLike && O.kind === 'throw' ? 0.65 * keyH(THROW_REACH.t, THROW_REACH.v, O.t) : 0;
        T.armL = mix(T.armL, U.armL); T.elL = mix(T.elL, U.elL); T.armR = mix(T.armR, U.armR + reach); T.elR = mix(T.elR, U.elR);
        T.outL = mix(T.outL, U.outL); T.outR = mix(T.outR, U.outR);
        torsoX = mix(torsoX, U.torsoX * bow); torsoY = mix(torsoY, U.torsoY * twist); headX = mix(headX, U.headX * bow); headY = mix(headY, U.headY * twist);
      }
    }
    // (a throw over a walk turns the pelvis a little with the chest instead of against it)
    const layerTwist = torsoY - walkTwist;
    // momentum leans
    torsoX += this.lean;
    torsoZ += this.roll;
    // turning: the head leads, the chest follows, the pelvis comes last
    if (this.turn) { const sp = a === 'turnL' || a === 'turnR' ? 1.6 : 1; headY += this.turn * 0.35 * sp; torsoY += this.turn * 0.12 * sp; }
    // (ANIM-POLISH-3: another character turning where it stands leads with the head, from its own turn rate)
    else if (this.plantLite && (SETTLE.has(a) || a === 'turnL' || a === 'turnR')) { const k = clamp((this._ayRate || 0) * 0.12, -0.35, 0.35); headY += k; torsoY += k * 0.3; }

    // head looks toward a point of interest (in body space)
    const look = this.lookAt || (a !== 'talk' && a !== 'listen' ? this.combatLook : null);   // (in a conversation he faces the speaker)
    let lookTwist = 0;
    if (look && a !== 'dead' && a !== 'ko') {
      const p = this.root.position, ry = this.root.rotation.y;
      const want = Math.atan2(look.x - p.x, look.z - p.z);
      const rel = clamp(angleDiff(ry, want), -1.1, 1.1);
      headY += rel * 0.75;
      torsoY += rel * 0.25; if (!this.lookAt) lookTwist = rel * 0.25;
      const dy = look.y - (p.y + 1.6 * this.root.scale.y);
      const dh = Math.hypot(look.x - p.x, look.z - p.z) || 1;
      headX += clamp(-Math.atan2(dy, dh), -0.5, 0.4);
    }

    // strikes track their poses tightly (lag ≈ 18 ms) so the blade crosses the target in the active frames
    this.blendT = Math.max(0, (this.blendT || 0) - dt);
    const ko = a === 'ko';
    // (RUN-186: the new run's body follows its keys almost exactly (1/90 s behind): its stance lasts only 0.11 s, and the joints' usual
    //  easing (1/16 s) never caught up with the solved leg inside it — the planted foot drifted 0.5 m/s and came down 0.06 s late.
    //  Its starts, stops and gait switches are still blended by Rig._xfade, a landing by the landing's own rate)
    const R = ko ? 24 : STRIKE.has(a) ? 55 : FAST.has(a) || a === 'found' ? 30 : PUMP.has(a) ? 26 : a === 'jumpPrep' || (a === 'jump' && this.actionT < 0.15) || (this.landT > 0 && this.footPlant) ? 28 : this.blendT > 0 ? 8 : a === 'run' && this.run186 ? 90 : 16;
    // (a throw or a charge on the upper-body layer: the arms and the chest follow its keys as closely as a planted throw,
    // so the hand is where the keys put it when the ball leaves; the legs keep the walk's own rate)
    const Ru = this.over ? Math.max(R, 55) : a === 'jumpPrep' || a === 'jump' ? Math.min(R, 18) : R;
    this._lagPhase = a === 'walk' || a === 'sneak' ? (this._cycHz || 0) / R : 0;   // (the legs ease toward their keys at R: their pose lags the phase by 1/R s)
    // (a knock-out follows its keys closely, but no joint ever turns faster than KO_HUMAN.maxRate: no pop from
    // whatever pose the blow interrupted)
    const lim = ko ? KO_HUMAN.maxRate * dt : Infinity;
    const set = (obj, v, axis = 'x', r = R) => { const o = obj.rotation[axis]; obj.rotation[axis] = o + clamp(damp(o, v ?? 0, ko ? Math.max(r, 24) : r, dt) - o, -lim, lim); };
    // (the player's character keeps the legs' animated pose apart from the bones: foot planting below bends the
    // bones from it each frame, and the animation keeps easing from its own pose, not from the planted one)
    // (ANIM-POLISH-3: planting switched back on — after a story scene that places its people's feet itself — takes the legs' pose from
    // the bones as they are, not from where it last left off)
    if (this.planting && !this._planted) { this._fk = null; this._feet = null; }
    this._planted = this.planting;
    const fk = this.planting ? (this._fk ??= fkLegs(j)) : null, LL = fk ? fk.L : j.legL, LR = fk ? fk.R : j.legR;
    set(LL.hip, T.legL); set(LR.hip, T.legR);
    set(LL.knee, T.kneeL); set(LR.knee, T.kneeR);
    set(LL.foot, T.footL); set(LR.foot, T.footR);
    set(LL.hip, T.sideL, 'z'); set(LR.hip, T.sideR, 'z');
    // (GC-STREET: written out, no arrays of pairs and names a frame)
    if (fk) {
      const L = fk.L, R2 = fk.R, BL = j.legL, BR = j.legR;
      BL.hip.rotation.set(L.hip.rotation.x, L.hip.rotation.y, L.hip.rotation.z); BL.knee.rotation.set(L.knee.rotation.x, L.knee.rotation.y, L.knee.rotation.z); BL.foot.rotation.set(L.foot.rotation.x, L.foot.rotation.y, L.foot.rotation.z);
      BR.hip.rotation.set(R2.hip.rotation.x, R2.hip.rotation.y, R2.hip.rotation.z); BR.knee.rotation.set(R2.knee.rotation.x, R2.knee.rotation.y, R2.knee.rotation.z); BR.foot.rotation.set(R2.foot.rotation.x, R2.foot.rotation.y, R2.foot.rotation.z);
    }
    // (ARM-CLEAR: last frame's forward turn off the arms is taken off first, so the joints ease from their own pose; not where
    //  something after the update has set the arm itself)
    const AW = this._ac?.wx;
    // (P119: "where it is" within a hair, not to the last bit — a story scene's pose layer added on top and taken off again
    //  (opening.js applyBend: a shoulder's bend, a line's beat) leaves (x + v) - v, which is x only nine frames in ten:
    //  the tenth kept last frame's turn in the joint and turned it again, the arm creeping forward under a beat)
    if (AW) { if (AW[0] !== null && Math.abs(j.armL.sh.rotation.x - AW[0]) < 1e-9) j.armL.sh.rotation.x += this._ac.L[1]; if (AW[1] !== null && Math.abs(j.armR.sh.rotation.x - AW[1]) < 1e-9) j.armR.sh.rotation.x += this._ac.R[1]; }
    set(j.armL.sh, T.armL, 'x', Ru); set(j.armR.sh, T.armR, 'x', Ru);
    set(j.armL.el, T.elL, 'x', Ru); set(j.armR.el, T.elR, 'x', Ru);
    set(j.armR.sh, T.twR, 'y', Ru); set(j.armL.sh, -(T.twL ?? 0), 'y', Ru);
    j.hips.position.y = damp(j.hips.position.y + (this._hipDrop || 0), this.hipsRest + (hipsY - 0.95) * (this.hipsRest / 0.95), R, dt);
    this._hipDrop = 0; this.hipsRestZ ??= j.hips.position.z;
    j.hips.position.z = damp(j.hips.position.z, this.hipsRestZ + hipsZ * (this.hipsRest / 0.95), R, dt);
    // (FACE-2: the expression's head and chest, standing only — idle, talk, listen; eased in and out as it stands or moves)
    this._faceW = damp(this._faceW || 0, a === 'idle' || a === 'talk' || a === 'listen' ? 1 : 0, 6, dt);
    if (this._faceW > 1e-3) { const F = this.face, w = this._faceW; headX += F.nod * w; headZ += F.tilt * w; torsoX += F.bow * w; }
    set(j.torso, torsoX, 'x', Ru); set(j.torso, torsoY, 'y', Ru); set(j.torso, torsoZ, 'z', 8);
    set(j.head, headX, 'x', 10); set(j.head, headY, 'y', 8); set(j.head, headZ, 'z', 8);
    set(j.body, bodyRotX, 'x', ko ? 40 : 8);
    this._armOut = damp(this._armOut || 0, armOut, PUMP.has(a) ? 26 : 8, dt);
    this._outL = damp(this._outL || 0, T.outL || 0, Ru, dt); this._outR = damp(this._outR || 0, T.outR || 0, Ru, dt);
    if (ko) { set(j.armL.sh, this.armSpread + this._koOut[0], 'z'); set(j.armR.sh, -this.armSpread - this._koOut[1], 'z'); this._armOut = j.armL.sh.rotation.z - this.armSpread; }
    else { j.armL.sh.rotation.z = this.armSpread + this._armOut + this._outL; j.armR.sh.rotation.z = -this.armSpread - this._armOut - this._outR; }
    this._armClear(dt, a);   // (ARM-CLEAR, P111: no forearm or hand inside the body)
    // pelvis counter-rotates against the shoulders while walking (a throw's turn on top of the walk turns it with them)
    // (the chest turning to a locked target leaves the pelvis and the legs on the way he walks)
    if (walkLike) j.hips.rotation.y = damp(j.hips.rotation.y, -(torsoY - layerTwist - lookTwist) * 0.8 + layerTwist * 0.35, R, dt);
    else j.hips.rotation.y = damp(j.hips.rotation.y, hipsYaw ?? 0, hipsYaw != null ? R : 8, dt);
    // idle weight shift tilts the pelvis toward the standing leg
    // (a stepping turn hikes the pelvis on the stepping side, Rig turn branch)
    const pivotT = this.planting && (a === 'turnL' || a === 'turnR' || this._autoPivot);
    j.hips.rotation.z = damp(j.hips.rotation.z, pivotT ? this._stepTilt || 0 : (a === 'idle' || a === 'talk' || a === 'listen') ? -(this.hipShift || 0) * 0.05 : 0, pivotT ? 14 : 4, dt);
    if (fk) this._plant(dt, a);

    // tunic panels follow the legs with a little drag (cloth follow-through)
    if (j.skirt) {
      const lL = j.legL.hip.rotation.x, lR = j.legR.hip.rotation.x;
      this.skirtLag = damp(this.skirtLag, Math.min(speed, 7) * 0.035 + this.lean * 0.6, 4, dt);
      const sp2 = 10;
      set(j.skirt.F, Math.min(lL, lR, 0) * 1.0 + this.skirtLag * 0.25, 'x', sp2);
      // the back panel also makes room for a heel folded up behind (runs, jumps)
      const kL = j.legL.knee.rotation.x, kR = j.legR.knee.rotation.x;
      // (RUN-186: the new run folds the knee to 100° at every pass: the full room flared the back panel out like a bustle twice a
      //  stride; it makes room for less of the fold, the heel showing under the hem as it flicks up — RUN186.heelRoom)
      const hk = a === 'run' && this.run186 ? RUN186.heelRoom : 0.6;
      set(j.skirt.B, Math.max(lL + Math.max(0, kL) * hk, lR + Math.max(0, kR) * hk, 0) * 1.0 + this.skirtLag, 'x', sp2);
      set(j.skirt.L, lL * 0.55 + this.skirtLag * 0.5, 'x', sp2);
      set(j.skirt.R, lR * 0.55 + this.skirtLag * 0.5, 'x', sp2);
      set(j.skirt.L, -this.roll * 0.5 + 0.02, 'z', 6);
      set(j.skirt.R, -this.roll * 0.5 - 0.02, 'z', 6);
      // knocked out, lying: the coat's hem under the body is pressed against the legs instead of standing out
      // (a stiff bell of cloth under a lying guard would hold his legs up off the ground)
      if (ko && this.ko?.mode !== 'slump') {
        const f = koFall(this.ko.t), back = this.ko.dir > 0, under = back ? j.skirt.B : j.skirt.F;
        set(under, (back ? -0.45 : 0.45) * f, 'x', 14);
        // CHAR-OPEN: the sides and the panel on top lie down on the legs as well: the sides turned out (+0.2, the coat
        // stood open like a bell's mouth round the legs) and the top followed the forward leg and stood over them like a
        // tent; now the sides come in a little and the top takes the thighs' mean, pressed in by about the coat's flare
        set(j.skirt.L, -0.12 * f, 'z', 10); set(j.skirt.R, 0.12 * f, 'z', 10);
        const top = back ? j.skirt.F : j.skirt.B, legs = (j.legL.hip.rotation.x + j.legR.hip.rotation.x) / 2;
        set(top, (legs + (back ? 0.4 : -0.4)) * f, 'x', 14);
      }
    }

    // blinking
    this.blinkT -= dt;
    const blink = this.blinkT < 0.12 || this.anim === 'doze' || this.anim === 'sleep';   // (asleep: the eyes shut)
    if (this.blinkT < 0) this.blinkT = 2 + Math.random() * 4;
    this._faceStep(dt);
    const lid = this.face.lid;
    for (let ei = 0; ei < j.eyes.length; ei++) j.eyes[ei].scale.y = blink ? 0.12 : lid;
    // (SUITE-SWEEP-612: the distance weighed by the camera's lens, FACE_VIEW.s, main.js; 1 with ?faceview612=old)
    const rp = this.root.position, faceOff = ACT && FACE_VIEW.on && (!this.root.visible || ((rp.x - FACE_VIEW.x) ** 2 + (rp.z - FACE_VIEW.z) ** 2) * (FACE_VIEW.s ?? 1) ** 2 > FACE_FAR2);   // (FACE-ACT: far or hidden)
    if (!faceOff) this._gazeStep(dt);

    // the talking mouth (FACES-HANDS): a thin closed line at rest; open, it is taller, a touch narrower when pursed (o, u) and
    // wider when spread (i, e), and drops a little with the jaw. Eased, so a syllable is a soft open-and-close, not a flicker.
    const mo = this.mouth;
    if (mo && (this.mOpen > 0 || this.mTarget > 0)) {
      const k = Math.min(1, dt * (this.mTarget > this.mOpen ? 42 : 26));
      this.mOpen += (this.mTarget - this.mOpen) * k; this.mRound += (this.mTargetRound - this.mRound) * k;
      if (this.mTarget === 0 && this.mOpen < 0.01) this.mOpen = 0;
      const u = mo.userData, o = this.mOpen;
      mo.scale.set(1 - 0.2 * this.mRound * o, u.rest + (1 - u.rest) * o, 1);
      mo.position.y = u.y0 + u.drop * o; mo.rotation.x = MOLE613 && u.side ? 0 : u.tilt * o;   // (MOLE-613: a mouth along the snout's sides does not tip its ends up and down)
    }
    this.mTarget = 0; this.mTargetRound = 0;
    if (mo && !faceOff) this._mouthShape(mo);

    // a Grobo's ears and trunk (Baldino; his clips 715/717/718 swing both): the ears turn on their roots — a slow
    // waft at rest (1.6 s), two flaps in each talk loop, a swing with every step — and the trunk sways from side to
    // side with the walk, lagging down its length
    // FACE-CAST (the user, 5.12: the Grobos' expressions do not read): in a close-up the trunk hides a Grobo's mouth, and
    // the thin brows are small; but the trunk and the ears are the biggest things on his face, so they act too, as
    // LBA's Grobos did: the trunk lifts and curls up with a smile or a surprise and hangs still with worry, held stiff and
    // forward when he is cross; the ears spread with surprise or attention and lie back with worry. Doran, Yorna and Bram
    // only (Baldino's own acting is left as approved); `?acting=old`: as before
    const trunkFace = ACT && TRUNK_FACE.has(this.faceKind) && this._faceW > 1e-3 ? (() => {
      const F = this.face, w = this._faceW, up = Math.max(0, F.up - 0.5), joy = Math.max(0, F.smile), sad = Math.max(0, F.sad);
      return { lift: (joy * 0.22 + up * 0.26 + F.cross * 0.07) * w, tip: joy * 0.75 * w, still: Math.min(1, sad * 0.7 + F.cross * 0.4) * w,
        ear: (-up * 0.55 + sad * 0.4 + F.cross * 0.12) * w };
    })() : null;
    if (j.ears) {
      let e;
      if (walkLike) e = Math.sin(this.phase * 2) * 0.22;
      else if (a === 'talk' && this.talkStyle === 'baldino') { const u = this.actionT % 3.2; e = u < 1.6 ? -0.45 * Math.abs(Math.sin(u * Math.PI / 0.4)) * (Math.floor(u / 0.4) % 2) : 0; }
      else e = -0.1 - 0.1 * Math.sin(this.t * (Math.PI * 2 / (this.idlePeriod || 2.4)));
      if (trunkFace) e += trunkFace.ear;
      set(j.ears.L, e, 'y', 10); set(j.ears.R, -e, 'y', 10);
    }
    if (j.trunk) {
      // TRUNK-1: the sway is the original's ±22–27° at the tip (it was up to ±42°: the trunk swung out past the head, seen
      // from behind), each segment a little later than the one above it, so it swings as one curve rather than a rod
      // hinged at the face. At rest it breathes with the idle (his clip 715 holds it curled −9°/+11°), and lifts a little
      // and settles while he talks (a gesture, not lip-sync). It never swings back into the belly (+x).
      const idleP = Math.PI * 2 / (this.idlePeriod || 2.4);
      const talkLift = a === 'talk' ? 0.5 - 0.5 * Math.cos(this.actionT * Math.PI * 2 / 1.6) : 0;
      for (let i = 0; i < j.trunk.length; i++) {
        const s = j.trunk[i];
        const sw = (walkLike ? Math.sin(this.phase - 0.45 * i) * 0.21 : Math.sin(this.t * 0.9 - 0.5 * i) * 0.035) * (trunkFace ? 1 - 0.7 * trunkFace.still : 1);
        set(s, sw * (0.55 + 0.25 * i) - this.roll * 0.3, 'z', 9 - 2 * i);
        const cx = (walkLike ? -Math.min(speed, 4) * 0.025 : -0.03 * (0.5 + 0.5 * Math.sin(this.t * idleP)) * i) - talkLift * 0.07 * i - (this.lean || 0) * 0.3 * (i + 1) - (trunkFace ? trunkFace.lift * (i + 1) + (i === j.trunk.length - 1 ? trunkFace.tip : 0) : 0);
        set(s, Math.min(0.02, cx), 'x', 8 - 2 * i);
      }
    }

    // POPULATION (the user's population pass, 5.12): a Mosquibee's wings (characters.js wing bones). At rest they lie back
    // along the body and now and then give a short buzz, as a resting insect's do; in flight (this.fly, 0..1, set by
    // whoever flies him: story/zeelife.js) they beat fast, raised. `?pop=old`: still, as before
    if (j.wings && POP_WINGS) {
      const fl = this.fly || 0;
      this._buzzT = (this._buzzT ?? 2 + Math.random() * 3) - dt;
      if (this._buzzT < -0.45) this._buzzT = 3 + Math.random() * 4;
      const buzz = this._buzzT < 0 ? Math.sin(this.t * 2 * Math.PI * 13) * 0.18 : 0;
      const beat = fl > 0 ? Math.sin(this.t * 2 * Math.PI * 11) * 0.62 * fl + 0.3 * fl : buzz;
      j.wings.L.rotation.z = beat; j.wings.R.rotation.z = -beat;
      j.wings.L.rotation.x = j.wings.R.rotation.x = -0.12 * fl;
    }

    // ponytail follows motion with lag
    if (j.tail) {
      // (+x lifts a backward-pointing tail) at rest its weight lets it hang a touch; moving, the air streams
      // it back a little and every footfall bounces it — never so much that it stands up like a spike
      const v = Math.min(speed, 7);
      const sway = -0.04 + v * 0.022 + Math.sin(this.phase * 2) * v * 0.012 - (this.lean || 0) * 0.2;
      for (let i = 0; i < j.tail.segs.length; i++) {
        const s = j.tail.segs[i];
        s.rotation.x = damp(s.rotation.x, sway * (i + 1) * 0.28 + Math.sin(this.t * 2 + i) * 0.02, 9 - i, dt);
        s.rotation.z = damp(s.rotation.z, -this.roll * (i + 1) * 0.6, 8, dt);
      }
    }

    if (this.flash > 0) {
      if (!this._mats) this._collectMats();
      this.flash = Math.max(0, this.flash - dt * 4);
      for (let i = 0; i < this._mats.length; i++) {
        const m = this._mats[i];
        m.emissive.copy(this._baseEmissive[i]).lerp(_white, this.flash);
        m.emissiveIntensity = Math.max(this._baseIntensity[i], this.flash * 1.2);
      }
    }
    if (this.contact) this.contact(this, dt);
  }
}
const _white = new THREE.Color(1, 1, 1);
// Key poses of the walk, four per cycle (phase 0: this leg's heel strike in front; 0.25: mid-stance;
// 0.5: push-off behind; 0.75: passing), in radians, measured on LBA2's walk (both legs averaged).
// Arms are keyed on their own side's leg (forward while that leg is behind); bob and lean repeat every step.
const D = Math.PI / 180;
const STANCE = new Set(['legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR', 'hipsY', 'hipsZ']);
// LBA2's action hop (ANIM.HQR 17, the hero's generic anim 11 in every behaviour): key times 0/160/320/440/520 ms,
// over at 580 ms. Body height +369/-134/-148 units of 1238 (hipsY: 0.484 H per unit); angles in radians.
const ACTION_KEYS = {
  t: [0, 0.16, 0.32, 0.44, 0.52, 0.58],
  hipsY: [0.95, 0.73, 1.57, 0.95, 0.7, 0.95],
  torso: [0, 0.61, 0.23, -0.1, 0.77, 0], head: [0, 0.6, 0.3, 0, -0.28, 0],
  armL: [0, 0, -1.62, 0, -0.23, 0], armR: [-0.05, -0.23, -1.64, 0, -0.23, 0], armOut: [0, 0.68, 0.42, 1.5, 0, 0],
  elL: [-0.1, -0.1, -0.1, -0.6, 0, -0.1], elR: [-0.1, -0.1, -0.1, -0.8, 0, -0.1],
  legL: [0, -1.33, -0.77, -0.89, -1.1, 0], legR: [0, -0.86, -1.33, 0, -0.72, 0],
  kneeL: [0, 1.59, 1.19, 1.27, 1.47, 0], kneeR: [0, 1.19, 2.46, 0, 1.41, 0],
  footL: [0, -0.42, 0.38, 0, -0.38, 0], footR: [0, -0.54, 0, 0, -0.63, 0],
};
// Baldino's talk (ANIM.HQR 718, File3D 93's PARLE), its eight keys of 0.4 s read on our joints (radians; arm < 0
// raises forward, out spreads both arms sideways, el < 0 bends): keys 0-3 fists on the hips (the upper arm back
// 29° and out 41°, the forearm folded 91°), key 4 down, key 5 both arms wide (out 69°, forward 53°), keys 6-7 forward
// (47°) with the head nodding 12° then -18°; the loop closes back to the hips
// I-24: LBA2's found-object animation (ANIM.HQR 23: generic anim 20, TROUVE, in each of Twinsen's behaviours' File3D,
// RESS.HQR entry 44), read on our joints. Three keys of 300 ms; the clip loops keys 1-2 until the box is dismissed.
//   key 0  a dip: the chest bowed 32° forward (twist -6°), the arms hanging
//   key 1  the chest 13° back, twisted -25°, tipped 17° to his right; the left arm thrown up sideways 129° (turned 76°
//          along its length), the right arm down
//   key 2  the mirror: the chest twisted +23°, tipped 15° to his left; the right arm up 110° (turned -38°), the left
//          down, the thighs 6-8° back
// (LBA2 group rotations: alpha about x = our torsoX / arm, beta about y = torsoY / tw, gamma about z = torsoZ / out;
// the same signs: both have +x on the model's left. Out is the angle above the rest spread, armSpread 0.1.)
const FOUND = {
  key: 0.3,
  dip: { hipsY: 0.93, torsoX: 0.56, torsoY: -0.1, torsoZ: 0, armL: 0.05, armR: -0.1, elL: -0.2, elR: -0.2, outL: 0, outR: 0, twL: 0, twR: 0, legL: 0, legR: 0, kneeL: 0.15, kneeR: 0.15 },
  left: { hipsY: 0.95, torsoX: -0.23, torsoY: -0.44, torsoZ: 0.3, armL: 0, armR: 0.05, elL: -0.1, elR: -0.2, outL: 2.15, outR: 0, twL: -1.33, twR: 0, legL: 0, legR: 0, kneeL: 0.05, kneeR: 0.05 },
  right: { hipsY: 0.94, torsoX: -0.23, torsoY: 0.4, torsoZ: -0.26, armL: 0.05, armR: -0.1, elL: -0.2, elR: -0.1, outL: 0, outR: 1.82, twL: 0, twR: -0.66, legL: 0.14, legR: 0.1, kneeL: 0.1, kneeR: 0.1 },
};
const _foundP = {};
// the pose t seconds into the dance (linear between keys, as LBA2; the rig's own easing rounds it)
export function foundPose(t) {
  const K = FOUND.key;
  let A, B, u;
  if (t < K) { A = B = FOUND.dip; u = 0; }
  else if (t < 2 * K) { A = FOUND.dip; B = FOUND.left; u = (t - K) / K; }
  else { const c = (t - 2 * K) % (2 * K); if (c < K) { A = FOUND.left; B = FOUND.right; u = c / K; } else { A = FOUND.right; B = FOUND.left; u = (c - K) / K; } }
  for (const k in A) _foundP[k] = A[k] + (B[k] - A[k]) * u;
  return _foundP;
}
const BALDINO_TALK = {
  t: [0, 0.3, 1.6, 1.85, 2.0, 2.15, 2.45, 2.75, 3.05, 3.2],
  arm: [0.45, 0.5, 0.5, 0.05, -0.92, -0.92, -0.82, -0.82, 0.3, 0.45],
  el: [-1.55, -1.58, -1.58, -0.2, -0.15, -0.15, -0.35, -0.35, -1.2, -1.55],
  out: [0.55, 0.6, 0.6, 0.0, 0.9, 0.9, 0.2, 0.2, 0.45, 0.55],
  torso: [0.03, 0.05, 0.03, 0.0, -0.08, -0.06, 0.06, 0.08, 0.04, 0.03],
  head: [0, 0, 0, 0, -0.05, -0.05, 0.21, -0.25, 0, 0],
};
// An enemy knocked out (src/game/death.js): key times in seconds from the blow. 0 → 0.14 the hit's recoil (the
// chest thrown back, the arms flung, a stagger step), 0.14 → 0.62 the fall (the body pivots on its heels and
// accelerates like a falling pole: koFall), 0.62 the impact, a small bounce to 0.84, then still by 1.1. LBA2's own
// knock-down (Twinsen's "beaten", ANIM.HQR) takes ~1.1 s to the ground; this one is shorter so play is not held up.
// back: onto the back (the blow in front); front: onto the front (the blow from behind); slump: no room to lie
// down (a wall or a drop behind), the knees give and it sits down slumped. Arm keys for ko.side = +1 (right arm
// thrown overhead, head rolled right); side -1 swaps left and right. Lying, an arm's rotation brings the hand
// down onto the ground (back: overhead -3.25 / along the side +0.2; front: -3.02 / -0.12), never up in the air.
export const KO_HUMAN = {
  t: [0, 0.14, 0.3, 0.46, 0.62, 0.71, 0.84, 1.1],
  recoil: 0.14, impact: 0.62, settle: 1.1, maxRate: 13,
  back: {
    hipsY: [0.95, 0.91, 0.84, 0.82, 0.9, 0.88, 0.9, 0.9],
    legL: [0, 0.28, 0.05, -0.3, 0.05, 0.0, 0.15, 0.2], legR: [0, -0.1, -0.35, -0.5, -0.2, -0.2, -0.12, -0.08],
    kneeL: [0.05, 0.32, 0.7, 0.6, 0.3, 0.42, 0.25, 0.2], kneeR: [0.05, 0.15, 0.5, 0.55, 0.3, 0.35, 0.25, 0.2], // (KO-BACK: the right leg settles nearly straight, so the body lies on the floor, not on the heel)
    footL: [0, 0.1, 0.2, 0.3, 0.35, 0.3, 0.35, 0.35], footR: [0, 0.05, 0.15, 0.25, 0.3, 0.32, 0.3, 0.3],
    torso: [0, -0.32, 0.12, 0.32, 0.04, -0.06, 0.02, 0], head: [0, 0.28, 0.34, 0.4, -0.12, 0.1, 0.06, 0.08],
    headY: [0, 0, 0.05, 0.1, 0.15, 0.3, 0.45, 0.5], headZ: [0, 0, 0, 0, 0.05, 0.1, 0.14, 0.15],
    armL: [0, -0.6, -1.1, -1.2, -0.6, -0.05, 0.15, 0.2], armR: [0, -0.7, -1.3, -1.8, -2.6, -3.0, -3.2, -3.25],
    elL: [-0.1, -0.9, -0.7, -0.6, -0.45, -0.3, -0.25, -0.25], elR: [-0.1, -0.7, -0.6, -0.4, -0.3, -0.22, -0.2, -0.2],
    outL: [0.1, 0.45, 0.6, 0.7, 0.75, 0.68, 0.62, 0.6], outR: [0.1, 0.5, 0.7, 0.8, 0.55, 0.4, 0.32, 0.3],
  },
  front: {
    hipsY: [0.95, 0.91, 0.86, 0.84, 0.9, 0.89, 0.9, 0.9],
    legL: [0, -0.25, -0.15, 0.05, -0.05, -0.1, -0.12, -0.15], legR: [0, 0.15, 0.2, 0.18, 0.0, -0.02, -0.04, -0.05],
    kneeL: [0.05, 0.3, 0.4, 0.3, 0.2, 0.35, 0.3, 0.3], kneeR: [0.05, 0.2, 0.35, 0.3, 0.45, 0.6, 0.55, 0.5],
    footL: [0, 0.05, 0.1, 0.15, 0.2, 0.2, 0.2, 0.2], footR: [0, 0.05, 0.1, 0.15, 0.2, 0.2, 0.2, 0.2],
    torso: [0, -0.2, -0.15, -0.25, -0.1, 0.05, -0.05, -0.05], head: [0, -0.3, -0.25, -0.35, -0.3, -0.15, -0.25, -0.3],
    headY: [0, 0, 0, 0.2, 0.5, 0.7, 0.85, 0.9], headZ: [0, 0, 0, 0, 0, 0, 0, 0],
    armL: [0, -0.4, -0.9, -1.1, -0.5, -0.2, -0.12, -0.12], armR: [0, -0.5, -1.2, -1.7, -2.5, -2.85, -3.0, -3.02],
    elL: [-0.1, -0.7, -1.0, -1.1, -0.6, -0.4, -0.35, -0.35], elR: [-0.1, -0.6, -0.9, -1.0, -0.5, -0.3, -0.25, -0.25],
    outL: [0.1, 0.4, 0.6, 0.7, 0.8, 0.7, 0.65, 0.65], outR: [0.1, 0.4, 0.6, 0.7, 0.5, 0.4, 0.35, 0.35],
  },
  // a round body (a Grobo, a fat trooper): the shoulders lie high, so the arms drop out to the sides onto the ground
  // instead of overhead (overhead they would stick up in the air)
  roundBack: {
    armL: [0, -0.6, -1.1, -1.2, -0.6, 0.15, 0.4, 0.45], armR: [0, -0.7, -1.3, -1.6, -0.9, 0.2, 0.45, 0.5],
    outL: [0.1, 0.45, 0.6, 0.7, 0.85, 0.95, 1.0, 1.0], outR: [0.1, 0.5, 0.7, 0.8, 0.9, 1.0, 1.05, 1.05],
  },
  roundFront: {
    armL: [0, -0.4, -0.9, -1.1, -0.7, -0.45, -0.4, -0.4], armR: [0, -0.5, -1.2, -1.4, -0.8, -0.5, -0.45, -0.45],
    outL: [0.1, 0.4, 0.6, 0.7, 0.85, 0.95, 1.0, 1.0], outR: [0.1, 0.4, 0.6, 0.7, 0.85, 0.95, 1.0, 1.0],
  },
  slump: {
    hipsY: [0.95, 0.9, 0.62, 0.3, 0.17, 0.2, 0.18, 0.18],
    legL: [0, -0.2, -0.75, -1.25, -1.45, -1.4, -1.38, -1.38], legR: [0, -0.1, -0.6, -1.15, -1.35, -1.3, -1.28, -1.25],
    kneeL: [0.05, 0.4, 1.3, 1.5, 1.05, 1.0, 0.95, 0.95], kneeR: [0.05, 0.3, 1.1, 1.4, 0.8, 0.75, 0.7, 0.7],
    footL: [0, 0, 0, 0, 0, 0, 0, 0], footR: [0, 0, 0, 0, 0, 0, 0, 0],
    torso: [0, -0.3, 0.1, 0.3, 0.55, 0.7, 0.78, 0.8], head: [0, 0.2, 0.3, 0.3, 0.45, 0.55, 0.6, 0.6],
    headY: [0, 0, 0, 0.1, 0.2, 0.3, 0.35, 0.35], headZ: [0, 0, 0, 0, 0.05, 0.1, 0.12, 0.12],
    armL: [0, -0.5, -0.4, -0.3, -0.25, -0.2, -0.2, -0.2], armR: [0, -0.5, -0.4, -0.3, -0.25, -0.2, -0.2, -0.2],
    elL: [-0.1, -0.6, -0.5, -0.4, -0.3, -0.3, -0.3, -0.3], elR: [-0.1, -0.6, -0.5, -0.4, -0.3, -0.3, -0.3, -0.3],
    outL: [0.1, 0.4, 0.35, 0.3, 0.25, 0.25, 0.25, 0.25], outR: [0.1, 0.4, 0.35, 0.3, 0.25, 0.25, 0.25, 0.25],
  },
};
// the fall's progress (0 standing, 1 flat): a little give in the recoil, then a pole's fall (accelerating, θ ∝ u²)
// onto the ground at the impact, a small bounce, still
export function koFall(t) {
  const K = KO_HUMAN, r = K.recoil, i = K.impact;
  if (t < r) { const u = t / r; return 0.06 * u * u * (3 - 2 * u); }
  if (t < i) { const u = (t - r) / (i - r); return 0.06 + 0.94 * u * u; }
  if (t < i + 0.22) return 1 - 0.07 * Math.sin(Math.PI * (t - i) / 0.22);
  return 1;
}
// smooth through the knock-out's keys (Catmull-Rom on the key index, held at the ends)
function koKey(v, t) {
  const ts = KO_HUMAN.t, n = ts.length;
  if (t <= ts[0]) return v[0];
  if (t >= ts[n - 1]) return v[n - 1];
  let i = 0; while (t >= ts[i + 1]) i++;
  const u = (t - ts[i]) / (ts[i + 1] - ts[i]), p0 = v[Math.max(0, i - 1)], p1 = v[i], p2 = v[i + 1], p3 = v[Math.min(n - 1, i + 2)];
  return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
}
// smooth through unevenly timed keys (Catmull-Rom tangents, Hermite segments; flat at the first and last key): the
// pose flows through each key instead of stopping on it, and nothing jumps between keys
function keyH(ts, vs, t) {
  const n = ts.length;
  if (t <= ts[0]) return vs[0];
  if (t >= ts[n - 1]) return vs[n - 1];
  let i = 0; while (t >= ts[i + 1]) i++;
  const h = ts[i + 1] - ts[i], u = (t - ts[i]) / h, u2 = u * u, u3 = u2 * u;
  const m = (k) => (k <= 0 || k >= n - 1 ? 0 : (vs[k + 1] - vs[k - 1]) / (ts[k + 1] - ts[k - 1]) * h);
  return (2 * u3 - 3 * u2 + 1) * vs[i] + (u3 - 2 * u2 + u) * m(i) + (-2 * u3 + 3 * u2) * vs[i + 1] + (u3 - u2) * m(i + 1);
}
// The ball throw (ANIM-COMBAT), on the combat controller's clock (COMBAT.throw: the ball leaves the hand at 0.16, the
// controls are free at 0.36, the follow-through ends at 0.62 on the upper-body layer). After LBA2's LANCE (anim 6,
// measured: the arm cocked high behind the head with the chest turned away and the front knee up, the whip over the
// top, the release with a lunge onto the front leg, a long bow over it), compressed to our quick timing:
//  0 → 0.08 the arm rises out to the side (never across the face) and cocks behind the head, the chest turns the
//  throwing shoulder back, the free arm points at the target, the front knee lifts; 0.08 → 0.115 loaded (this is
//  also the pose held while a press may still become a charge, COMBAT.throw.windHold 0.12); 0.115 → 0.16 the whip:
//  the chest unwinds, the elbow opens and the hand comes over the top to the release point, high in front of the
//  head, as the front foot comes down; 0.16 → 0.30 the arm follows through down across the body into the bow, the
//  pelvis carried forward over the front foot, the head kept up on the target; then back to rest.
// Right arm throws (armR < 0 raises it forward, out* spreads an arm away from the body, el < 0 bends); torsoY < 0
// turns the right shoulder back; the head counter-turns so the eyes stay on the target. hipsZ moves the pelvis forward
// (× pelvis height / 0.95, as hipsY). The legs are what the planted (standing) throw does; on the move only the upper
// body plays, over the walk. (The back leg's keys only say where its foot stands: under the pelvis as it shifts, so it
// stays put; foot planting bends its knee as the body drops. The feet start and end in the ball's stance, GUARD.ball.)
// (JOINTS-BLENDER, the user 20.11: "the throw should feel like one body in motion"; the sleeves stay LBA2's wing, the
//  user's choice): the wind-up loads the back leg (its knee bends, the pelvis sets back over it); a key at 0.135 between
//  the loaded pose and the release lets the chest, the pelvis and the free arm lead while the throwing arm and its
//  cocked elbow lag behind — the whip comes from the body into the hand. The release (0.16) and every later key unchanged.
const THROW = {
  t: [0, 0.04, 0.08, 0.115, 0.135, 0.16, 0.21, 0.3, 0.42, 0.62],
  armR: [0.06, -1.3, -2.75, -2.95, -2.9, -2.1, -1.2, -0.6, -0.35, 0.06],
  elR: [-0.18, -1, -1.9, -2.05, -1.95, -0.45, -0.2, -0.35, -0.35, -0.18],
  outR: [0, 0.6, 0.3, 0.25, 0.161, 0.05, -0.25, -0.3, -0.12, 0],
  armL: [0.06, -0.6, -1.25, -1.35, -0.3, 0.2, 0.4, 0.35, 0.2, 0.06],
  elL: [-0.18, -0.3, -0.35, -0.35, -0.8, -1.1, -1.2, -1, -0.6, -0.18],
  outL: [0, 0.1, 0.15, 0.15, 0.194, 0.25, 0.2, 0.1, 0.05, 0],
  torsoX: [0, -0.04, -0.1, -0.14, 0.05, 0.2, 0.5, 0.72, 0.42, 0],
  torsoY: [0, -0.25, -0.55, -0.65, 0, 0.2, 0.5, 0.45, 0.25, 0],
  headX: [0, 0.02, 0.05, 0.05, -0.017, -0.1, -0.4, -0.6, -0.35, 0],
  headY: [0, 0.22, 0.5, 0.58, 0.12, -0.15, -0.42, -0.38, -0.22, 0],
  legL: [-0.16, -0.25, -0.5, -0.6, -0.533, -0.45, -0.65, -0.75, -0.5, -0.16],
  kneeL: [0.03, 0.35, 0.8, 0.95, 0.661, 0.3, 0.65, 0.85, 0.5, 0.03],
  footL: [0, 0.15, 0.35, 0.35, 0.283, 0.2, 0.2, 0.15, 0.1, 0],
  legR: [0.12, 0.12, 0.08, 0.07, 0.146, 0.24, 0.31, 0.32, 0.24, 0.12],
  kneeR: [0.03, 0.08, 0.16, 0.18, 0.054, 0.06, 0.08, 0.1, 0.06, 0.03],
  footR: [0, 0, 0, 0, -0.044, -0.1, -0.15, -0.15, -0.1, 0],
  hipsY: [0.95, 0.94, 0.93, 0.925, 0.923, 0.92, 0.88, 0.86, 0.9, 0.95],
  hipsZ: [0, -0.025, -0.06, -0.07, 0.05, 0.1, 0.16, 0.17, 0.1, 0],
};
const THROW_REACH = { t: [0.08, 0.13, 0.16, 0.24], v: [0, 0.8, 1, 0] };
const THROW_UPPER = ['armR', 'elR', 'outR', 'armL', 'elL', 'outL', 'torsoX', 'torsoY', 'headX', 'headY'];
// the throw's loaded pose (its 0.115 key): what a held charge keeps
const COIL = Object.fromEntries(Object.keys(THROW).filter((k) => k !== 't').map((k) => [k, THROW[k][3]]));
// The player's combat stance per weapon (ANIM-COMBAT; idle while engaged, Rig.guard, and where every strike starts and
// ends): the left foot a little forward, knees soft, the chest turned so the left shoulder leads, the eyes on the front.
// Fists: both fists up in front of the chest (LBA2's Aggressive idle, anim 82, a boxer's guard); sword: the blade held
// forward and up, the free hand out for balance; the ball: the throwing hand ready at the chest. tw* turns an upper arm
// about its length (the right arm's + and the left arm's + both fold the forearm across the body).
const POSE_CH = ['armR', 'elR', 'outR', 'twR', 'armL', 'elL', 'outL', 'twL', 'torsoX', 'torsoY', 'headX', 'headY', 'legL', 'kneeL', 'footL', 'legR', 'kneeR', 'footR', 'hipsY', 'hipsZ'];
const GUARD = {
  fists: { armR: -0.55, elR: -1.75, outR: -0.08, twR: 0.3, armL: -0.65, elL: -1.85, outL: -0.08, twL: 0.3, torsoX: 0.1, torsoY: -0.15, headX: 0.02, headY: 0.13, legL: -0.2, kneeL: 0.12, footL: 0, legR: 0.16, kneeR: 0.08, footR: 0, hipsY: 0.925, hipsZ: 0 },
  sword: { armR: -0.75, elR: -0.85, outR: 0, twR: 0.2, armL: -0.35, elL: -1.2, outL: 0.3, twL: 0, torsoX: 0.08, torsoY: -0.15, headX: 0, headY: 0.13, legL: -0.2, kneeL: 0.12, footL: 0, legR: 0.16, kneeR: 0.08, footR: 0, hipsY: 0.925, hipsZ: 0 },
  ball: { armR: -0.3, elR: -0.95, outR: 0, twR: 0.2, armL: -0.15, elL: -0.55, outL: 0.05, twL: 0, torsoX: 0.06, torsoY: -0.08, headX: 0, headY: 0.07, legL: -0.16, kneeL: 0.08, footL: 0, legR: 0.12, kneeR: 0.06, footR: 0, hipsY: 0.935, hipsZ: 0 },
};
GUARD.glove = GUARD.fists;
// The player's strikes, keyed on phase units u (0-1 startup, 1-2 active, 2-3 recovery: Rig._strikePose), from and back
// to the weapon's GUARD (a channel left out holds the guard's value). Every strike anticipates, then the chest, the
// shoulder and the elbow drive the hand or blade through the target at u 1.5 (the middle of the active frames, where
// combat.js sweeps the hit), follows through past it, and settles back. The back foot keeps its place while the strike's
// forward step carries the body (foot planting steps the front foot into the strike). Arm yaw: with the arm raised
// forward, out* swings it across (−) or out (+); the blade lies along the forearm. Times (time) only where no move
// gives them.
const STRIKES = {
  // sword 1: backhand, the blade from his left across to his right (MOVES.slash1 arc 1.25 → -1.15): it cocks over the
  // left shoulder with the chest turned left, then the chest unwinds and the elbow opens through the sweep
  slash1: { guard: 'sword', u: [0, 0.55, 0.76, 1.26, 1.76, 2.2, 3], uLeg: [0, 0.7, 1, 1.5, 2, 2.4, 3],
    armR: [-0.75, -1.45, -1.5, -1.5, -1.45, -1.25, -0.8], elR: [-0.85, -1.7, -1.55, -0.45, -0.15, -0.2, -0.8],
    outR: [0, -0.9, -0.85, -0.1, 0.6, 0.95, 0.1], twR: [0.2, 1.3, 1.3, 0.9, 0.5, 0.3, 0.2],
    armL: [-0.35, -0.5, -0.5, -0.45, -0.4, -0.4, -0.35], elL: [-1.2, -1.2, -1.2, -1.0, -0.9, -1.0, -1.2], outL: [0.3, 0.15, 0.2, 0.45, 0.6, 0.55, 0.3],
    torsoX: [0.08, 0.04, 0.05, 0.14, 0.12, 0.1, 0.08], torsoY: [-0.15, 0.65, 0.6, 0.05, -0.5, -0.75, -0.2], headY: [0.13, -0.5, -0.45, -0.04, 0.38, 0.55, 0.15],
    legL: [-0.2, -0.4, -0.42, -0.45, -0.45, -0.42, -0.3], kneeL: [0.12, 0.35, 0.3, 0.25, 0.28, 0.25, 0.15],
    legR: [0.16, 0.25, 0.28, 0.3, 0.32, 0.3, 0.22], hipsY: [0.925, 0.91, 0.9, 0.87, 0.87, 0.88, 0.91], hipsZ: [0, 0.04, 0.06, 0.12, 0.13, 0.11, 0.05] },
  // sword 2: forehand back the other way (arc -1.2 → 1.2): cocked out to the right behind the shoulder
  // (ANIM-POLISH-2: its sweep keyed 0.2 u earlier: the blade crossed ahead of him 20 ms after the sweep had struck a body there)
  slash2: { guard: 'sword', u: [0, 0.47, 0.64, 1.06, 1.56, 2.05, 3], uLeg: [0, 0.7, 1, 1.5, 2, 2.4, 3],
    armR: [-0.8, -1.35, -1.4, -1.5, -1.45, -1.3, -0.8], elR: [-0.8, -1.4, -1.3, -0.35, -0.15, -0.3, -0.8],
    outR: [0.1, 0.95, 0.9, -0.05, -0.85, -1.0, 0], twR: [0.2, -0.9, -0.8, -0.2, 0.1, 0.3, 0.2],
    armL: [-0.4, -0.45, -0.45, -0.4, -0.45, -0.45, -0.35], elL: [-1.0, -1.1, -1.1, -1.1, -1.2, -1.2, -1.2], outL: [0.45, 0.55, 0.5, 0.3, 0.15, 0.15, 0.3],
    torsoX: [0.08, 0.06, 0.06, 0.14, 0.12, 0.1, 0.08], torsoY: [-0.2, -0.7, -0.65, 0, 0.55, 0.75, -0.1], headY: [0.15, 0.55, 0.5, 0, -0.42, -0.55, 0.1],
    legL: [-0.3, -0.42, -0.42, -0.45, -0.45, -0.42, -0.3], kneeL: [0.15, 0.3, 0.28, 0.25, 0.28, 0.25, 0.15],
    legR: [0.22, 0.28, 0.3, 0.32, 0.32, 0.3, 0.22], hipsY: [0.91, 0.9, 0.89, 0.87, 0.87, 0.88, 0.91], hipsZ: [0.05, 0.06, 0.07, 0.12, 0.13, 0.11, 0.05] },
  // sword 3: overhead (arc ±0.3): both hands take the blade up behind the head, the front foot steps in, the chest bows
  // the blade down through the target and holds the weight of the blow a moment before it rises back (its arc is narrow,
  // so a target in front is hit early in the active frames: the blade comes through at u 1.25)
  slash3: { guard: 'sword', u: [0, 0.42, 0.62, 0.8, 2, 2.35, 3], uLeg: [0, 0.75, 1, 1.25, 2, 2.35, 3],
    armR: [-0.8, -2.85, -3.0, -1.75, -0.95, -0.7, -0.75], elR: [-0.8, -1.5, -1.6, -0.35, -0.15, -0.25, -0.85],
    outR: [0, 0.1, 0.1, 0, -0.1, -0.1, 0], twR: [0.2, 0, 0, 0.1, 0.2, 0.2, 0.2],
    armL: [-0.4, -2.4, -2.5, -1.5, -0.9, -0.7, -0.35], elL: [-1.2, -1.4, -1.45, -0.5, -0.3, -0.5, -1.2], outL: [0.3, -0.3, -0.3, -0.25, -0.15, 0, 0.3], twL: [0, 0, 0, 0, 0, 0, 0],
    torsoX: [0.08, -0.2, -0.22, 0.35, 0.55, 0.5, 0.1], torsoY: [-0.1, -0.25, -0.25, -0.05, 0.05, 0.05, -0.15],
    headX: [0, 0.12, 0.14, -0.25, -0.4, -0.35, 0], headY: [0.1, 0.22, 0.22, 0.04, -0.04, -0.04, 0.13],
    legL: [-0.3, -0.45, -0.5, -0.55, -0.55, -0.52, -0.3], kneeL: [0.15, 0.55, 0.45, 0.4, 0.5, 0.5, 0.15],
    legR: [0.22, 0.12, 0.12, 0.3, 0.35, 0.35, 0.22], hipsY: [0.91, 0.94, 0.94, 0.86, 0.82, 0.83, 0.91], hipsZ: [0.05, -0.03, -0.03, 0.13, 0.17, 0.16, 0.05] },
  // the heavy blow, released from heavyCharge's raised blade: a last hitch back, then down with the whole body
  heavy: { guard: 'sword', u: [0, 0.55, 0.82, 2, 2.5, 3], uLeg: [0, 1, 1.25, 2, 2.5, 3],
    armR: [-2.95, -3.1, -1.6, -0.7, -0.6, -0.75], elR: [-1.55, -1.6, -0.3, -0.1, -0.2, -0.85], outR: [0.1, 0.1, 0, -0.1, -0.1, 0], twR: [0, 0, 0.1, 0.2, 0.2, 0.2],
    armL: [-2.4, -2.5, -1.4, -0.75, -0.6, -0.35], elL: [-1.4, -1.45, -0.45, -0.3, -0.45, -1.2], outL: [-0.25, -0.3, -0.25, -0.1, 0, 0.3], twL: [0, 0, 0, 0, 0, 0],
    torsoX: [-0.2, -0.25, 0.45, 0.7, 0.62, 0.1], torsoY: [-0.25, -0.28, -0.05, 0.05, 0.05, -0.15],
    headX: [0.12, 0.15, -0.3, -0.5, -0.45, 0], headY: [0.22, 0.24, 0.04, -0.04, -0.04, 0.13],
    legL: [-0.35, -0.4, -0.55, -0.6, -0.58, -0.3], kneeL: [0.1, 0.15, 0.45, 0.6, 0.55, 0.15],
    legR: [0.25, 0.22, 0.32, 0.38, 0.36, 0.22], hipsY: [0.9, 0.91, 0.84, 0.8, 0.81, 0.91], hipsZ: [-0.06, -0.07, 0.12, 0.18, 0.17, 0.05] },
  // holding a heavy strike: the blade up behind the head in both hands, the weight back on a planted stance
  heavyCharge: { guard: 'sword', u: [0], armR: [-2.95], elR: [-1.55], outR: [0.1], twR: [0], armL: [-2.4], elL: [-1.4], outL: [-0.25], twL: [0],
    torsoX: [-0.2], torsoY: [-0.25], headX: [0.12], headY: [0.22], legL: [-0.35], kneeL: [0.1], legR: [0.25], hipsY: [0.9], hipsZ: [-0.06] },
  // fists 1: the right jab (the shoulder drives forward into it: the chest turns the right shoulder toward the target)
  punch: { guard: 'fists', u: [0, 0.65, 0.85, 1.12, 2, 3], uLeg: [0, 0.8, 1, 1.35, 2, 3], time: { s: 0.07, a: 0.08, r: 0.17 },
    armR: [-0.55, -0.4, -0.45, -1.55, -1.5, -0.55], elR: [-1.75, -1.95, -1.9, -0.1, -0.15, -1.75], outR: [-0.08, -0.05, -0.05, -0.2, -0.2, -0.08], twR: [0.3, 0.4, 0.4, 0.1, 0.1, 0.3],
    armL: [-0.65, -0.7, -0.7, -0.7, -0.7, -0.65], elL: [-1.85, -1.9, -1.9, -1.95, -1.95, -1.85],
    torsoX: [0.1, 0.1, 0.1, 0.16, 0.15, 0.1], torsoY: [-0.15, -0.3, -0.3, 0.4, 0.35, -0.15], headY: [0.13, 0.25, 0.25, -0.33, -0.3, 0.13],
    legL: [-0.2, -0.35, -0.38, -0.4, -0.4, -0.25], kneeL: [0.12, 0.3, 0.25, 0.2, 0.2, 0.12], legR: [0.16, 0.2, 0.22, 0.28, 0.28, 0.2],
    hipsY: [0.925, 0.92, 0.915, 0.9, 0.9, 0.92], hipsZ: [0, 0.02, 0.03, 0.09, 0.09, 0.02] },
  // fists 2: the left (the leading) hand, the chest turning the other way
  punch2: { guard: 'fists', u: [0, 0.65, 0.85, 1.12, 2, 3], uLeg: [0, 0.8, 1, 1.35, 2, 3], time: { s: 0.07, a: 0.08, r: 0.18 },
    armL: [-0.65, -0.5, -0.55, -1.55, -1.5, -0.65], elL: [-1.85, -1.95, -1.9, -0.1, -0.15, -1.85], outL: [-0.08, -0.05, -0.05, -0.2, -0.2, -0.08], twL: [0.3, 0.4, 0.4, 0.1, 0.1, 0.3],
    armR: [-0.55, -0.6, -0.6, -0.6, -0.6, -0.55], elR: [-1.75, -1.9, -1.9, -1.95, -1.95, -1.75],
    torsoX: [0.1, 0.1, 0.1, 0.16, 0.15, 0.1], torsoY: [-0.15, 0.05, 0.05, -0.55, -0.5, -0.15], headY: [0.13, -0.05, -0.05, 0.45, 0.42, 0.13],
    legL: [-0.25, -0.35, -0.38, -0.4, -0.4, -0.25], kneeL: [0.12, 0.3, 0.25, 0.2, 0.2, 0.12], legR: [0.2, 0.2, 0.22, 0.28, 0.28, 0.2],
    hipsY: [0.92, 0.92, 0.915, 0.9, 0.9, 0.92], hipsZ: [0.02, 0.02, 0.03, 0.09, 0.09, 0.02] },
  // fists 3: a front kick with the right leg: the knee comes up (chamber), the foot snaps out, the knee comes back and
  // the foot is put down; the body leans back over the standing leg and the arms balance. Kept low: the robe goes with
  // the leg (a higher kick would stretch it through).
  kick: { guard: 'fists', u: [0, 0.45, 0.62, 1.0, 1.7, 2.4, 3], time: { s: 0.13, a: 0.1, r: 0.3 },
    legR: [0.16, -0.7, -0.75, -1.1, -1.05, -0.55, 0.15], kneeR: [0.08, 1.15, 1.1, 0.12, 0.15, 0.85, 0.08], footR: [0, 0.35, 0.35, -0.15, -0.1, 0.3, 0],
    legL: [-0.2, -0.2, -0.2, -0.18, -0.18, -0.2, -0.2], kneeL: [0.12, 0.2, 0.2, 0.15, 0.15, 0.2, 0.12],
    torsoX: [0.1, -0.05, -0.1, -0.32, -0.3, -0.12, 0.1], torsoY: [-0.15, -0.1, -0.1, 0.1, 0.1, 0, -0.15],
    armR: [-0.55, -0.4, -0.35, 0.3, 0.25, -0.2, -0.55], elR: [-1.75, -1.7, -1.7, -1.2, -1.2, -1.5, -1.75],
    armL: [-0.65, -0.8, -0.85, -1.0, -0.95, -0.8, -0.65], elL: [-1.85, -1.6, -1.6, -1.2, -1.2, -1.5, -1.85], outL: [-0.08, 0.1, 0.15, 0.45, 0.4, 0.15, -0.08],
    headX: [0.02, 0.05, 0.08, 0.25, 0.25, 0.1, 0.02], headY: [0.13, 0.1, 0.1, -0.08, -0.08, 0, 0.13],
    hipsY: [0.925, 0.93, 0.93, 0.92, 0.92, 0.92, 0.925], hipsZ: [0, -0.02, -0.03, -0.04, -0.04, -0.02, 0] },
};
// the hit reaction's envelopes (seconds from the blow): the snap away from the blow, then the sag and rebound forward
const HURT = { t: [0, 0.05, 0.12, 0.22, 0.32, 0.42], snap: [0, 1, 0.8, 0.2, -0.05, 0], sag: [0, 0, 0.2, 0.6, 0.25, 0] };
HURT.back = (t) => 1 - 0.5 * keyH(HURT.t, HURT.snap, t);
// linear between keys (as LBA2 interpolates), held at the ends
function keyLin(ts, vs, t) {
  if (t <= ts[0]) return vs[0];
  for (let i = 1; i < ts.length; i++) if (t < ts[i]) return vs[i - 1] + (vs[i] - vs[i - 1]) * (t - ts[i - 1]) / (ts[i] - ts[i - 1]);
  return vs[vs.length - 1];
}
const WALK_KEYS = {
  thigh: [-46 * D, -8 * D, 25 * D, -20 * D],
  thighMid: -10.5 * D,          // (GAIT-CADENCE: halfway between contact and push-off; a shorter stride swings about it)
  knee: [18 * D, 10 * D, 7 * D, 52 * D],
  foot: [12 * D, 8 * D, -8 * D, -7 * D],
  arm: [10 * D, 0, -25 * D, 0],
  elbow: [-0.12, -0.15, -22 * D - 0.12, -0.15],
  twist: [-14 * D, 0, 14 * D, 0],
  bob: [-0.02, 0.027],          // contact low, passing high (× pelvis height / 0.95)
  bobPlant: [-0.022, -0.03],    // (the player, feet held in stance: added to bob, contact -0.042, passing -0.003)
  lean: [0.1, 0.0],             // the torso dips forward a little at each contact
};
// The athletic run, six keys per cycle starting at this leg's knee drive (thighs absolute: LBA2 tilts the pelvis
// 11-36° forward and the legs with it); arms relative to the torso; the lean is the pelvis plus the torso.
const ROBE_RUN_CYC = 0.82;   // (JOINTS-BLENDER: measured on the hero at 4.96 m/s, the standing foot's slide 0.72 → 0.27 m/s; 0.75-0.9 tried)
const RUN_KEYS = {
  thigh: [-62 * D, -33 * D, 23 * D, 33 * D, -12 * D, -58 * D],
  knee: [8 * D, 2 * D, 4 * D, 47 * D, 102 * D, 90 * D],
  foot: [40 * D, -13 * D, 1 * D, -4 * D, 40 * D, 35 * D],
  arm: [69 * D, 20 * D, -32 * D, -54 * D, -20 * D, 27 * D],
  elbow: [-110 * D, -34 * D, -28 * D, -68 * D, -122 * D, -91 * D],
  twist: [17 * D, 0, 0, -20 * D, -8 * D, 0],
  bob: [0.03, -0.035, 0.0],     // up off the push, down on landing (× pelvis height / 0.95; LBA2 drops further, its feet sink)
  lean: 0.4,                    // ≈ 23° into the run
};
// (RUN-186, the pilot tester's P186: "make the run feel like LBA's") Twinsen's own run, behind ?run186=new (the hero's body only:
// Rig.run186, set in actors.js; every other runner keeps RUN_KEYS). Our own keys, authored here, in the spirit of the classic
// run as remembered: a cartoon sprint — a clear lean, fists pumping high on bent elbows, a bouncing pelvis that springs off
// each foot into a flight, the knee driven up in front and the heel flicked up behind; big shapes from the isometric camera.
// Nothing measured or taken from the original games. One cycle is two steps, its phase 0 at the left foot's contact (as the
// walk's, so a walk → run switch keeps the same foot down). Each foot stands `duty` of the cycle: that stance leg is not keyed
// but solved (two bones) from where its ankle stands on the ground, which moves back under him at exactly his speed (the
// cycle is `cyc` body heights travelled), so the planted foot cannot slide at any speed or frame rate; for the last part of the
// stance the foot rolls up onto its toes (the toe stays put, the ankle rises). The swing leg, the pelvis's height, the chest, the
// head and the arms are keyed (degrees; thigh − = forward, knee + = folded, arm + = back, elbow − = bent), times a fraction of
// the cycle from that leg's own contact; the swing passes through the stance's own poses at both ends (Rig._run186).
export const RUN186 = {
  // (the user approved it 28.11, then 29.11 evening, after playing: back to the previous run ("too bouncy, the arms look
  //  odd"); ?run186=new plays this one to compare)
  on: typeof location !== 'undefined' && /[?&]run186=new\b/.test(location.search),
  cyc: 1.36,                    // body heights a cycle (2.8 m for him: 1.77 cycles, 3.5 steps a second at 4.96 m/s; the old run 3.3 m)
  duty: 0.2,                    // each foot stands a fifth of the cycle: 60 % of every step is in the air (the bounce)
  front: 0.52,                  // the foot comes down this share of its stance ahead of the hip
  reach: 0.975,                 // the stance leg is never asked past 97.5 % of its length
  toeLen: 0.12,                 // (m at a pelvis of 0.95) ankle to the ball of the foot, the roll's pivot
  roll: [0.55, 0.5],            // the roll onto the toes starts at 55 % of the stance and reaches 0.5 rad at the push-off
  // the pelvis over one step (a fraction of the half cycle from a contact; m at a pelvis of 0.95, the hip joint's height against
  // standing): lands, sinks into the knee (the squash), springs up through the push-off and rises into the flight
  hT: [0, 0.2, 0.4, 0.7], hips: [-0.08, -0.125, -0.055, 0.035],
  // the swing, after the push-off (at `duty`): the heel flicks up behind, the foot tucks under the seat as it passes, the knee
  // drives up high in front, the shin reaches out and paws back into the next contact
  swT: [0.3, 0.42, 0.55, 0.68, 0.8, 0.9],
  swThigh: [12 * D, -18 * D, -48 * D, -66 * D, -60 * D, -48 * D],
  swKnee: [85 * D, 100 * D, 100 * D, 88 * D, 55 * D, 32 * D],
  swToe: [0.75, 0.55, 0.35, 0.2, 0.05, -0.05],   // the foot against a level sole (rad, + = toes down)
  // an arm over a whole cycle from its own side's contact (relative to the chest): forward and up as its leg pushes off, back as its
  // knee drives (the other arm opposite), the elbow folded tight in front and opening a little behind
  aT: [0, 0.12, 0.25, 0.4, 0.55, 0.7, 0.85],
  arm: [-25 * D, -55 * D, -62 * D, -30 * D, 25 * D, 58 * D, 35 * D],
  elbow: [-95 * D, -108 * D, -112 * D, -100 * D, -82 * D, -75 * D, -85 * D],
  out: 0.07,                    // the elbows a little out from the sides
  lean: 0.52,                   // ≈ 30° into the run (at full speed)
  leanStep: [-0.03, 0.0, 0.04, 0.01],   // over a step (hT's times): a little upright as he lands, more lean off the push
  nod: [0.05, 0.07, 0.0, -0.03],        // the head over a step: dips with the landing, lifts in the flight
  twist: 14 * D,                // the chest turns with the forward arm (peak at the arm's forward peak), the head and pelvis against it
  twistAt: 0.22,
  heelRoom: 0.3,                // the tunic's back panel makes room for this share of the folded knee (the walk's and the old run's: 0.6)
};
// (DISCREET-WALK) LBA2's discreet walk (ANIM 94, measured on the hero's robe body 1; docs/LBA2_MEASUREMENTS.md): a slow high
// tiptoe, 2.6 s for two steps. Each step: the knee comes up high (thigh ~83° forward, knee ~100°) with the chest hunched over the
// standing foot and both arms swung back, the foot reaches far out in front at nearly hip height (thigh 111-114°; 104° here, under
// the robe's front panel), the body sinks on the standing knee and the foot is set down well ahead while the chest rocks back; then
// the weight creeps over it and he rises onto it for the next lift. The cycle's phase is 0 at the left foot's contact (as the walk's); a key time is a fraction of the cycle (LBA2's
// keys: 300, 400, 300, 300 ms per step). Here the stance leg is not keyed but solved from where its foot stands (the ground moves
// under him at his speed, so the planted foot cannot skate), and the pelvis rides as high as the planted feet allow, below the
// measured rise and dip; the swing leg, the chest, the head and the arms are keyed.
const SNEAK = {
  cyc: 0.84,                    // body heights a cycle (LBA2: 1039 units a loop = 0.84 H; 0.32 H/s at Discreet's 0.67 m/s → 2.6 s)
  stance: 0.58,                 // each foot stands 58 % of the cycle (both down for 0.21 s after each contact)
  surge: 0.09,                  // (× pelvis height / 0.95) the pelvis eases 9 cm ahead of the body's place at a contact and 9 cm behind
                                // at the other foot's lift: it creeps while both feet are down and surges over the standing one (LBA2's
                                // root moves 0.6 units/ms over the lift keys, 0.33 over the others)
  reach: 0.975,                 // the planted leg is never asked past 97.5 % of its length
  turnStep: 0.35,               // (m at a pelvis of 0.95) turning as he goes, each rad/s of turn adds this much to the pace the feet step at
  // the swing, from the lift-off (its pose solved) to the contact (solved): the heel peels up behind (the knee folds before the thigh
  // comes through, so the toe clears the ground), the knee rises, peaks, the foot reaches out, sets down
  swT: [0.62, 0.69, 0.77, 0.885],
  swThigh: [null, -48 * D, -83 * D, -104 * D],   // (null: the lift-off's own thigh, 6° on)
  swKnee: [70 * D, 88 * D, 100 * D, 50 * D],
  swToe: [0.3, 0.4, 0.45, 0.5, 0.55, 0.12],   // the foot pointed: at the lift-off, the keys, the contact (rad, + = toes down)
  // the pelvis over half a cycle from a contact (× pelvis height / 0.95, m at 0.95): LBA2's 0.406, 0.425, 0.454, 0.402 of H against
  // 0.457 standing — low at the contact, rising through the transfer to the lift, sinking as the other foot reaches
  hT: [0, 0.115, 0.269, 0.385], hips: [-0.105, -0.066, -0.007, -0.115],
  // the chest's absolute lean (+ forward) and the head's nod against it over half a cycle from a contact: LBA2's chest rocks from
  // 59° back at the contact to 44° forward at the other's lift (× 0.6-0.7 here: our chest is longer above a pelvis that does not tilt)
  torso: [-35 * D, -9 * D, 32 * D, -7 * D], head: [30 * D, 0, -17 * D, 0],
  // an arm over a whole cycle from its own side's contact (relative to the chest, + back): back as its leg reaches, forward with the
  // other leg, the elbows bent (LBA2's groups 4-7, both sides averaged)
  aT: [0, 0.115, 0.269, 0.385, 0.5, 0.615, 0.769, 0.885],
  arm: [63 * D, 26 * D, 17 * D, -10 * D, -38 * D, -27 * D, 3 * D, 42 * D],
  elbow: [-46 * D, -60 * D, -58 * D, -54 * D, -30 * D, -25 * D, -82 * D, -68 * D],
};
// periodic, through unevenly timed keys (Catmull-Rom tangents): `ts` from 0, rising, within one `period`
function keyP(ts, vs, t, period = 1) {
  const n = ts.length; t = ((t % period) + period) % period;
  let i = n - 1; while (i > 0 && t < ts[i]) i--;
  const T = (k) => ts[((k % n) + n) % n] + Math.floor(k / n) * period, V = (k) => vs[((k % n) + n) % n];
  const t0 = T(i), t1 = T(i + 1), h = t1 - t0, u = (t - t0) / h, u2 = u * u, u3 = u2 * u;
  const m = (k) => (V(k + 1) - V(k - 1)) / (T(k + 1) - T(k - 1)) * h;
  return (2 * u3 - 3 * u2 + 1) * V(i) + (u3 - 2 * u2 + u) * m(i) + (-2 * u3 + 3 * u2) * V(i + 1) + (u3 - u2) * m(i + 1);
}
// (DISCREET-WALK) the pelvis's surge over half a cycle from a contact (-1 .. 1): +1 at the contact, -1 at the other foot's lift-off
// (SNEAK.stance - 0.5 later), back to +1 at the next contact
function sneakSurge(c) {
  const h = ((c % 0.5) + 0.5) % 0.5, d = SNEAK.stance - 0.5;
  return h < d ? 1 - 2 * smooth(h / d) : -1 + 2 * smooth((h - d) / (0.5 - d));
}
// periodic Catmull-Rom through evenly spaced keys (smooth, passes through every measured pose)
function key(k, t) {
  const n = k.length, x = t * n, i = Math.floor(x) % n, u = x - Math.floor(x);
  const p0 = k[(i + n - 1) % n], p1 = k[i], p2 = k[(i + 1) % n], p3 = k[(i + 2) % n];
  return 0.5 * ((2 * p1) + (-p0 + p2) * u + (2 * p0 - 5 * p1 + 4 * p2 - p3) * u * u + (-p0 + 3 * p1 - 3 * p2 + p3) * u * u * u);
}

// ------------------------------------------------------------------ ARM-CLEAR (P111)
// (the user, 23.11, a Grobo by the tulips in Citadel: "his hand is inside the body, swallowed"; the standing rule of the same
//  day: every fix holds across the whole game.) The arms are posed by angles alone, the same angles for every body, and the
// body's own width was never asked: a Grobo's round body is ±0.5 m wide with its shoulders at ±0.33, so his forearms and
// hands hung inside it in every pose (17-19 cm deep: from the outside, no arms at all); smaller bodies put a hand 1-12 cm
// into a flared tunic's hem, a round abdomen or a belly in some poses (tests/arm-clear.mjs measures every look × pose).
// Now, after the arms are posed: each body's surface (from its own mesh, cached on its geometry) as a radius round its
// middle per height and bearing, twice — the part that moves with the chest and the part with the pelvis — and ~80 points
// over each forearm and hand. Where a point is inside that surface or closer than AC_GAP, the shoulder turns the arm out
// (its spread) and/or forward, in whichever mix clears it with the least turn, and by the least that clears it, eased in
// and out. An arm already clear is not touched; strikes, throws, the knock-out and lying poses keep their own arms.
const AC_GAP = 0.014, AC_DY = 0.02, AC_NS = 32, AC_PTS = 72, AC_MAX = 1.1;
const AC_SKIP = new Set([...FAST, 'ko', 'dead', 'sleep', 'jet']);
const AC_T = new Set(['torso']), AC_H = new Set(['hips', 'body', 'skirtF', 'skirtB', 'skirtL', 'skirtR']);
const _acE = new THREE.Euler(0, 0, 0, 'XZY'), _acQ = new THREE.Quaternion(), _acS = new THREE.Matrix4(), _acA = new THREE.Matrix4(), _acB = new THREE.Matrix4(), _acC = new THREE.Matrix4(), _acD = new THREE.Matrix4();
function acDominant(geo, v) {
  const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  let b = -1, w = -1;
  for (let k = 0; k < 4; k++) { const x = sw.getComponent(v, k); if (x > w) { w = x; b = si.getComponent(v, k); } }
  return b;
}
const AC_ARM = /^(sh|el|hand)[LR]$/;
function acArmShare(geo, v, names) {
  const si = geo.attributes.skinIndex, sw = geo.attributes.skinWeight;
  let w = 0;
  for (let k = 0; k < 4; k++) if (AC_ARM.test(names[si.getComponent(v, k)] || '')) w += sw.getComponent(v, k);
  return w;
}
// a body's surface round its middle (bind space, the y axis): the greatest radius per 2 cm of height and 1/32 of a turn
// (ARM-COST, LBA3-RUN performance: made by a job that can stop at a time and go on later — armClearWarm makes them ahead
//  of the characters' first poses, behind an arrival's black and in a frame's spare time in play: made at a character's
//  first pose it took 4-54 ms of that one frame (SwiftShader's machine), ten times in Zeelich's first minute. The same
//  profile either way; a first pose that comes before its job is done finishes it there)
const AC_JOBS = new WeakMap();
const acKey = (mesh) => 'armClear:' + mesh.skeleton.bones.map((b) => b.name).join(',');
function acJob(mesh, key = acKey(mesh)) {
  const geo = mesh.geometry;
  if (geo.userData[key] !== undefined) return null;
  let J = AC_JOBS.get(geo);
  if (!J || J.key !== key) AC_JOBS.set(geo, (J = { key, mesh, ph: 0, i: 0 }));
  return J;
}
// on until done (true: the profile is in geo.userData[key]) or until performance.now() passes `until`
function acRun(J, until = Infinity) {
  const mesh = J.mesh, geo = mesh.geometry, key = J.key;
  const fin = (v) => { geo.userData[key] = v; AC_JOBS.delete(geo); return true; };
  if (J.ph === 0) {
    if (!geo.attributes.skinIndex) return fin(null);
    const n = geo.attributes.position.count;
    Object.assign(J, { ph: 1, i: 0, n, grp: new Int8Array(n), X: new Float32Array(n * 3), y0: Infinity, y1: -Infinity, names: mesh.skeleton.bones.map((b) => b.name) });
  }
  if (J.ph === 1) {
    const P = geo.attributes.position, bm = mesh.bindMatrix, v = _acV, { grp, X, names, n } = J;
    let i = J.i, y0 = J.y0, y1 = J.y1;
    for (; i < n; i++) {
      if ((i & 255) === 0 && i > J.i && performance.now() > until) break;
      const nm = names[acDominant(geo, i)];
      grp[i] = acArmShare(geo, i, names) > 0.08 ? 0 : AC_T.has(nm) ? 1 : AC_H.has(nm) ? 2 : 0;   // (cloth tied to an arm, Twinsen's cape: not the body)
      v.fromBufferAttribute(P, i).applyMatrix4(bm); X[i * 3] = v.x; X[i * 3 + 1] = v.y; X[i * 3 + 2] = v.z;
      if (grp[i]) { y0 = Math.min(y0, v.y); y1 = Math.max(y1, v.y); }
    }
    J.i = i; J.y0 = y0; J.y1 = y1;
    if (i < n) return false;
    if (!(y1 > y0)) return fin(null);
    const ny = Math.ceil((y1 - y0) / AC_DY) + 2, idx = geo.index ? geo.index.array : null;
    Object.assign(J, { ph: 2, i: 0, ny, T: new Float32Array(ny * AC_NS), H: new Float32Array(ny * AC_NS), idx, nt: idx ? idx.length / 3 : n / 3 });
  }
  const { grp, X, y0, T, H, idx, nt } = J;
  const put = (R, x, y, z) => {
    const yb = Math.round((y - y0) / AC_DY), s = Math.floor((Math.atan2(x, z) / (2 * Math.PI) + 0.5) * AC_NS) % AC_NS, r = Math.hypot(x, z), k = yb * AC_NS + s;
    if (r > R[k]) R[k] = r;
  };
  let t = J.i;
  for (; t < nt; t++) {
    if ((t & 31) === 0 && t > J.i && performance.now() > until) break;
    const a = idx ? idx[t * 3] : t * 3, b = idx ? idx[t * 3 + 1] : t * 3 + 1, c = idx ? idx[t * 3 + 2] : t * 3 + 2;
    if (!grp[a] || !grp[b] || !grp[c]) continue;
    const R = (grp[a] === 1) + (grp[b] === 1) + (grp[c] === 1) >= 2 ? T : H;
    const ax = X[a * 3], ay = X[a * 3 + 1], az = X[a * 3 + 2], bx = X[b * 3] - ax, by = X[b * 3 + 1] - ay, bz = X[b * 3 + 2] - az, cx = X[c * 3] - ax, cy = X[c * 3 + 1] - ay, cz = X[c * 3 + 2] - az;
    const m = Math.max(1, Math.ceil(Math.max(Math.hypot(bx, by, bz), Math.hypot(cx, cy, cz), Math.hypot(bx - cx, by - cy, bz - cz)) / 0.012));
    for (let i = 0; i <= m; i++) for (let j = 0; i + j <= m; j++) { const u = i / m, w = j / m; put(R, ax + bx * u + cx * w, ay + by * u + cy * w, az + bz * u + cz * w); }
  }
  J.i = t;
  if (t < nt) return false;
  return fin({ y0, ny: J.ny, T, H });
}
const _acV = new THREE.Vector3();
function acProfiles(mesh) {
  const key = acKey(mesh), J = acJob(mesh, key);
  if (J) acRun(J);
  return mesh.geometry.userData[key];
}
// (a rig a profile is made for: armClearInit's own conditions)
function acRigOk(rig) {
  const j = rig.j, mesh = rig.mesh;
  if (!mesh?.isSkinnedMesh || !j?.armL?.el || !j.armL.hand || !j.armR?.hand || !j.torso || !j.hips) return false;
  const sk = mesh.skeleton;
  return sk.bones.indexOf(j.torso) >= 0 && sk.bones.indexOf(j.hips) >= 0 && j.armL.sh.parent === j.torso && j.armR.sh.parent === j.torso && j.torso.parent === j.hips;
}
// ARM-COST: the body profiles of these rigs (in the caller's order: nearest first) made ahead of their first poses, for at
// most about `ms`; true while one is left (call again). A rig whose profile is made, or cannot be, is noted and passed
// (in a set of its own: no new field on the rigs, whose shape the per-frame code is compiled for).
const AC_WARMED = new WeakSet();
export const armClearWarmed = (r) => !r || AC_WARMED.has(r) || r._ac !== undefined;
export function armClearWarm(rigs, ms) {
  const until = performance.now() + ms;
  for (const r of rigs) {
    if (armClearWarmed(r)) continue;
    if (!acRigOk(r)) { AC_WARMED.add(r); continue; }
    const J = acJob(r.mesh);
    if (J && !acRun(J, until)) return true;
    AC_WARMED.add(r);
    if (performance.now() > until) return true;
  }
  return false;
}
// the forearms' and hands' points (each in its bone's own space at rest): the skinned ones whose main bone is the elbow or
// the hand (every skinned surface on the skeleton: a sculpted body's arms are a mesh of their own) and the rigid hands
function acArmPoints(rig) {
  const mesh = rig.mesh, sk = mesh.skeleton, j = rig.j, out = { L: { el: [], hand: [] }, R: { el: [], hand: [] } };
  const side = new Map([[j.armL.el, ['L', 'el']], [j.armL.hand, ['L', 'hand']], [j.armR.el, ['R', 'el']], [j.armR.hand, ['R', 'hand']]]);
  const meshes = [mesh]; mesh.traverse((o) => { if (o !== mesh && o.isSkinnedMesh && o.skeleton === sk && o.geometry.attributes.skinIndex) meshes.push(o); });
  const v = new THREE.Vector3(), raw = { L: { el: [], hand: [] }, R: { el: [], hand: [] } };
  for (const m of meshes) {
    const P = m.geometry.attributes.position, seen = new Set();
    for (let i = 0; i < P.count; i++) {
      const bi = acDominant(m.geometry, i), q = side.get(sk.bones[bi]);
      if (!q) continue;
      const k = Math.round(P.getX(i) * 500) + ',' + Math.round(P.getY(i) * 500) + ',' + Math.round(P.getZ(i) * 500);
      if (seen.has(k)) continue; seen.add(k);
      v.fromBufferAttribute(P, i).applyMatrix4(m.bindMatrix).applyMatrix4(sk.boneInverses[bi]);
      raw[q[0]][q[1]].push(v.x, v.y, v.z);
    }
  }
  for (const [s, hb] of [['L', j.armL.hand], ['R', j.armR.hand]]) for (const c of hb.children) {
    if (c.isBone) continue;
    c.updateMatrix();
    c.traverse((o) => {
      if (!o.isMesh || o.isSkinnedMesh || !o.geometry?.attributes?.position) return;
      o.updateMatrix();
      const P = o.geometry.attributes.position, M = o === c ? c.matrix : new THREE.Matrix4().multiplyMatrices(c.matrix, o.matrix);
      for (let i = 0; i < P.count; i += 3) { v.fromBufferAttribute(P, i).applyMatrix4(M); raw[s].hand.push(v.x, v.y, v.z); }
    });
  }
  // (an even share of each, at most AC_PTS a side)
  for (const s of ['L', 'R']) {
    const tot = (raw[s].el.length + raw[s].hand.length) / 3;
    if (!tot) continue;
    for (const k of ['el', 'hand']) {
      const a = raw[s][k], cnt = a.length / 3, want = Math.max(1, Math.round(AC_PTS * cnt / tot)), step = Math.max(1, cnt / want), o = [];
      for (let f = 0; f < cnt; f += step) { const i = Math.floor(f) * 3; o.push(a[i], a[i + 1], a[i + 2]); }
      out[s][k] = new Float32Array(o);
    }
  }
  return out;
}
function armClearInit(rig) {
  if (!acRigOk(rig)) return null;
  const j = rig.j, mesh = rig.mesh, sk = mesh.skeleton, ti = sk.bones.indexOf(j.torso), hi = sk.bones.indexOf(j.hips);
  const prof0 = acProfiles(mesh);
  if (!prof0) return null;
  // (only below the shoulders: round them the body is no longer one surface round its middle — the shoulder's cap stood out
  //  over a forearm passing in front of it, Twinsen's run, as if the arm were inside it)
  const si = sk.bones.indexOf(j.armL.sh), shY = -sk.boneInverses[si].elements[13], top = Math.max(0, Math.min(prof0.ny, Math.floor((shY - 0.08 - prof0.y0) / AC_DY)));
  // (ARM-COST, LBA3-RUN performance: each height's greatest radius over every bearing, once per body — acDepth's bound)
  if (!prof0.TM) { const rm = (R) => { const M = new Float32Array(prof0.ny); for (let y = 0; y < prof0.ny; y++) for (let b = 0; b < AC_NS; b++) if (R[y * AC_NS + b] > M[y]) M[y] = R[y * AC_NS + b]; return M; }; prof0.TM = rm(prof0.T); prof0.HM = rm(prof0.H); }
  const prof = { ...prof0, ny: top };
  const pts = acArmPoints(rig);
  if (!pts.L.el.length && !pts.L.hand.length) return null;
  return { prof, pts, TB: sk.boneInverses[ti].clone().invert(), HB: sk.boneInverses[hi].clone().invert(), L: [0, 0], R: [0, 0], wx: [null, null], dir: [1, 0], k: { L: [0, 1, 0], R: [0, 1, 0] }, t: { L: [0, 0, 0], R: [0, 0, 0] }, n: rig.root.id % 3 };
}
// how far (bind units) the deepest of a side's points is inside the body, the gap included (≤ 0: clear)
function acDepth(D, s, sh, sgn, dz, dx, Mel, Mhand, Mtorso) {
  _acE.set(sh.rotation.x - dx, sh.rotation.y, sh.rotation.z + sgn * dz, 'XZY');
  _acS.compose(sh.position, _acQ.setFromEuler(_acE), sh.scale);
  const pr = D.prof, y0 = pr.y0, ny = pr.ny;
  let worst = -Infinity;
  for (let pass = 0; pass < 2; pass++) {
    const R = pass ? pr.H : pr.T, RM = pass ? pr.HM : pr.TM;
    // (to the body's rest space: the chest's part through the torso's rest frame, the pelvis's part through the hips', the
    //  torso's own turn on the hips between)
    if (pass) _acA.multiplyMatrices(D.HB, Mtorso).multiply(_acS); else _acA.multiplyMatrices(D.TB, _acS);
    for (let k = 0; k < 2; k++) {
      const pts = k ? D.pts[s].hand : D.pts[s].el;
      if (!pts.length) continue;
      _acB.multiplyMatrices(_acA, k ? Mhand : Mel);
      const e = _acB.elements;
      for (let i = 0; i < pts.length; i += 3) {
        const px = pts[i], py = pts[i + 1], pz = pts[i + 2];
        const x = e[0] * px + e[4] * py + e[8] * pz + e[12], y = e[1] * px + e[5] * py + e[9] * pz + e[13], z = e[2] * px + e[6] * py + e[10] * pz + e[14];
        // (CPU-RELIEF: floor(x + 0.5), not Math.round, which gives -0 for x in [-0.5, 0): a point a centimetre under the
        //  lowest row made the optimised code stop at its "not int32" check and fall back, over and over — the function
        //  never left its first optimising tier and boxed every number, ~480 KB of garbage a frame on the street. The
        //  same rows: -0 and +0 are one row, and the range test below still drops the point)
        const yb = Math.floor((y - y0) / AC_DY + 0.5);
        if (yb < 0 || yb >= ny) continue;
        // (ARM-COST: a point that could not be deeper than the deepest so far even at the height's greatest radius is
        //  passed without its bearing — the same answer: the bearing's radius is never more than that, and the deepest is
        //  all this returns: an arm well clear of the body costs a square root a point, not an atan2 and two look-ups)
        const rm = RM[yb];
        if (!rm) continue;
        const r = Math.hypot(x, z);
        if (rm - r + AC_GAP <= worst) continue;
        const u = (Math.atan2(x, z) / (2 * Math.PI) + 0.5) * AC_NS - 0.5, s0 = Math.floor(u), a0 = (s0 + AC_NS) % AC_NS, a1 = (s0 + 1) % AC_NS;
        const r0 = R[yb * AC_NS + a0], r1 = R[yb * AC_NS + a1];
        if (!r0 && !r1) continue;
        const d = Math.max(r0, r1) - r + AC_GAP;   // (the larger of the two bearings: a round belly between them is not cut short)
        if (d > worst) worst = d;
      }
    }
  }
  return worst;
}
// the least turn out (spread) and forward that clears a side: the mix from how each turn changes the depth, then halved in
// on the least amount that clears (at most AC_MAX)
function acSolve(D, s, sh, sgn, Mel, Mhand, Mtorso) {
  // (ARM-NAN, LBA3-RUN progression: acDepth is -Infinity when no arm point lies in the body's rows — a turn of the shoulder
  //  can lift the last one above them. The gradient below then came out infinite and its direction Infinity/Infinity = NaN:
  //  the shoulder's rotation NaN, kept by the easing for the rest of the session — Twinsen's arm and hand gone, every ball
  //  thrown from that hand flying as NaN and never striking anything (the harbour bell in chapter 1: no way on). Clear by
  //  a metre counts the same as clear by more)
  const pen = (dz, dx) => Math.max(-1, acDepth(D, s, sh, sgn, dz, dx, Mel, Mhand, Mtorso)), K = D.k[s];
  // (last frame's answer, while it still just clears — within 1 cm past the gap —: one look a frame; the poses change slowly)
  if (K[0] > 0) { const p = pen(K[0] * K[1], K[0] * K[2]); if (p <= 0 && p > -0.015) { D.dir[0] = K[1]; D.dir[1] = K[2]; return K[0]; } }
  const p0 = pen(0, 0);
  if (!(p0 > 0)) { K[0] = 0; return 0; }
  const e = 0.06, gz = (pen(e, 0) - p0) / e, gx = (pen(0, e) - p0) / e;
  let wz = Math.max(0, -gz), wx = Math.max(0, -gx);
  if (wz + wx < 1e-6) { wz = 1; wx = 0; }
  const n = Math.hypot(wz, wx); wz /= n; wx /= n;
  let lo = 0, hi = Math.min(AC_MAX, Math.max(0.02, 1.15 * p0 / Math.max(0.05, -(wz * gz + wx * gx))));
  for (let i = 0; i < 6 && hi < AC_MAX && pen(hi * wz, hi * wx) > 0; i++) { lo = hi; hi = Math.min(AC_MAX, hi * 1.6 + 0.02); }
  for (let i = 0; i < 4; i++) { const m = (lo + hi) / 2; if (pen(m * wz, m * wx) > 0) lo = m; else hi = m; }
  D.dir[0] = wz; D.dir[1] = wx; K[0] = hi; K[1] = wz; K[2] = wx;
  return hi;
}
Rig.prototype._armClear = function (dt, a) {
  let D = this._ac;
  if (D === undefined) D = this._ac = armClearInit(this);
  if (!D) return;
  // (knocked out, the shoulders' spread is eased from where it is, not set: the turn out is dropped, not added again)
  if (a === 'ko') { D.L[0] = D.L[1] = D.R[0] = D.R[1] = 0; D.wx[0] = D.wx[1] = null; return; }
  const j = this.j, off = AC_SKIP.has(a) || !!this.over;
  let Mtorso = null;
  D.n++;
  for (let w = 0; w < 2; w++) {
    const s = w ? 'R' : 'L', arm = w ? j.armR : j.armL, sgn = w ? -1 : 1, st = D[s];
    let tz = 0, tx = 0;
    if (!off) {
      // (looked at every third frame, a rig's own turn of them, the answer held between and eased the same)
      const T = D.t[s];
      if (D.n % 3 === 0 || T[2] !== 1) {
        if (!Mtorso) { j.torso.updateMatrix(); Mtorso = j.torso.matrix; }
        arm.el.updateMatrix(); arm.hand.updateMatrix();
        _acC.copy(arm.el.matrix); _acD.multiplyMatrices(arm.el.matrix, arm.hand.matrix);
        const k = acSolve(D, s, arm.sh, sgn, _acC, _acD, Mtorso);
        T[0] = k * D.dir[0]; T[1] = k * D.dir[1]; T[2] = 1;
        // (ARM-NAN: an answer that is not a number is no answer — the arm as posed, the solve from scratch next time)
        if (!Number.isFinite(T[0]) || !Number.isFinite(T[1])) { T[0] = T[1] = 0; D.k[s][0] = 0; }
      }
      tz = T[0]; tx = T[1];
    } else D.t[s][2] = 0;
    const rd = off ? 30 : 6;   // (into a strike or a throw: its own arm within a few frames)
    st[0] = damp(st[0], tz, tz > st[0] ? 20 : rd, dt); st[1] = damp(st[1], tx, tx > st[1] ? 20 : rd, dt);
    if (!(st[0] < 1e-4 && st[1] < 1e-4) && !(Number.isFinite(st[0]) && Number.isFinite(st[1]))) st[0] = st[1] = 0;   // (ARM-NAN: never into the joint)
    if (st[0] < 1e-4 && st[1] < 1e-4) { st[0] = st[1] = 0; D.wx[w] = null; continue; }
    arm.sh.rotation.z += sgn * st[0];
    arm.sh.rotation.x -= st[1];
    D.wx[w] = arm.sh.rotation.x;   // (taken off again before the next frame eases the joint: Rig.update)
  }
};
