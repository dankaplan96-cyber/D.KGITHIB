// The Dino-Fly: Twinsen's old friend from LBA2, twelve years on. Too old now to carry the family over the sea (the
// ferry does that), he naps in the garden by the house: he breathes, turns his head to Twinsen when he comes
// close, and now and then stretches his wings. Twinsen can talk to him.
// The model is LBA2's Dino-Fly rebuilt as polygons (tools/blender/dinofly_poly.py → assets/poly/dinofly.json, after
// the original's measured proportions: docs/character-review.md, "The Dino-Fly"), skinned to its own small
// skeleton; this file poses it: lying down for the nap (legs folded, tail curled, wings folded on the flanks),
// the neck and head lift and turn toward Twinsen, the wings open in a stretch, the eyelids droop while he dozes.
import * as THREE from 'three';
import { LbaMaterial } from './characters.js';
import { damp, angleDiff, clamp } from '../engine/math.js';
import { t } from './i18n.js';
import { STR } from './i18n.js';
import './text/opening.js';   // (BEHAVIOUR-MODES: df_pet, p_pet)

Object.assign(STR.en, {
  n_dinofly: 'Dino-Fly',
  df_hi: 'Hey, old friend. Napping in the sun again?',
  // DUBALL-271 (the user: the Dino-Fly speaks, in its own English voice): an old family pet, too old to carry them now
  df_rumble: 'Hrrrm. Only resting my eyes, little one. Both of them. It takes longer than it used to.',
  df_rest: 'I know. The sea is too wide for your wings now. Rest. The ferry can carry us.',
  df_again: ['Mmm. Wake me when the sea gets narrower.', "Is that a biscuit I smell? It is. Don't tell Zoé.", 'Come here, under the wing. There. Shade, like when you were small.'],
});
// HE-TEXT: the Hebrew of these lines (the rest of the game's Hebrew is in text/he/; these few live with their English)
Object.assign(STR.he, {
  n_dinofly: 'הדינו־זבוב',
  df_hi: 'היי, ידיד ותיק. שוב מנמנם בשמש?',
  df_rumble: 'הררם. רק נותן מנוחה לעיניים, קטן שלי. לשתיהן. זה לוקח יותר זמן משפעם.',
  df_rest: 'אני יודע. הים רחב מדי בשביל הכנפיים שלך עכשיו. תנוח. המעבורת יכולה לשאת אותנו.',
  df_again: ['ממם. תעיר אותי כשהים יהיה צר יותר.', 'אני מריח עוגייה? כן. אל תספר לזואי.', 'בוא, מתחת לכנף. הנה. צל, כמו כשהיית קטן.'],
});

// the model loads once, when this module is first imported (long before the island is built)
let DATA = null;
const LOAD = fetch('assets/poly/dinofly.json')
  .then((r) => (r.ok ? r.json() : null)).then((j) => (DATA = j)).catch(() => null);
// DINOFLY-206 (?dinofly206=1, src/game/dinofly206.js): a copy of the model for the played flight, built from the same
// data (null until it has loaded); nothing calls it without that switch
export const dinoflyLoaded = LOAD;
export function dinoflyModel() { return DATA ? buildModel(DATA) : null; }
export function dinoflyPose(M, alert, open, yaw, pitch, br) { pose(M, alert, open, yaw, pitch, br); }
// ORDER-106 (ride106.js; the model: ORDER-94, assets/poly/dinofly_harness.json): the played flight's copy in Baldino's
// harness ("spare wings from the glider, strapped on") instead of LBA2's tack: the harness's triangles, skinned to these
// bones, merged into the one mesh — the same draw, the same program as the copy before. null until the model has loaded
export function dinoflyHarnessed(H) { return DATA && H ? buildModel(withPoly(untacked(DATA), H)) : null; }
function withPoly(P, X) {
  const out = { ...P, bones: [...P.bones], pos: P.pos.concat(X.pos), nrm: P.nrm.concat(X.nrm), col: P.col.concat(X.col), sw: P.sw.concat(X.sw), si: P.si.slice() };
  const map = X.bones.map((n) => { let i = out.bones.indexOf(n); if (i < 0) { i = out.bones.length; out.bones.push(n); } return i; });
  for (const i of X.si) out.si.push(map[i] ?? 0);
  return out;
}

const D = Math.PI / 180;
// poses: degrees per bone [x, y, z] (Euler order XZY, the original's rotation order). +x tips a forward-pointing
// bone down (and swings a downward-pointing one back); +y turns a forward-pointing bone toward the creature's
// left; +z raises a left wing. Right-side bones mirror (y and z negated).
const DOZE = {   // lying on the belly, the tail and the neck curled round to his left, the head low, wings folded
  body: [3, 0, 4],
  tail0: [-14, -16, 0], tail1: [-4, -24, 0], tail2: [2, -30, 0],
  neck0: [24, 22, 0], neck1: [22, 22, 0], neck2: [8, 22, 0], head: [-40, 10, 8],
  thighL: [40, 0, 8], shinL: [-92, 0, 0], footL: [52, 0, -6],
  // the wings folded along the flanks as a resting flier folds them (SRC-2, REV-V-1 D1; before: the CH-DF-FIX pleats,
  // which still stood off the flank as boards): the arm back along the flank, the forearm forward over it (turned
  // over, so its membrane hangs down too), the hand back again; each membrane panel lies in the flank's slope, its
  // trailing band bent in on the fold line under the belly, so the folded wing hugs the body like a cloak: a teal
  // ridge of bones along the flank with the tan membrane and its scallops below. (Solved from target directions in
  // the body's frame: docs/lba3-visual/evidence/SRC-2/dinofly-fold.py --back 0.1,-0.12,-1 --fwd 0.06,0.06,1
  // --hand 0.1,-0.1,-1 --slope 0.97,0.25,0 --droop 65 --tuck --spread 3.) LBA2's own lying clips (ANIM 831/836)
  // fold the wing low on the back; ours lies a little lower, along the flank, where the play camera sees it.
  wing0L: [-165.8, -33.9, 74.6], wing1L: [172.9, -149.1, -4.4], wing2L: [-177.9, 109.0, 7.4],
  mem0L: [64.8, 4.3, 6.8], mem1L: [-64.4, 7.3, -11.6], mem2L: [50.9, -23.9, -47.9],
};
// ORDER-105 (the cloud: "the garden Dino-Fly's folded wing panels stand off its flanks: fold them close to the body"): the
// three bones laid closer along the flank (the hand no longer swept out: in the model's units its tip's x 524 → 411, the
// wrist's 448 → 426, the elbow's 412 → 402; dinofly-fold.py --back=0.08,-0.15,-1 --fwd=0.04,0.03,1 --hand=-0.02,-0.12,-1 --slope=0.99,0.12,0 --droop 65
// --tuck --spread 2), and the membrane's back bands folded up tight under them (MEM_FOLD: the mem bones scaled toward
// their fold lines while he dozes, back to full as the wings open), so the folded wing reads as a teal ridge with a
// narrow tan band along the flank instead of a board hanging off it. `?df105=old`: the fold as before.
const DF105 = !(typeof location !== 'undefined' && /[?&]df105=old\b/.test(location.search));
const MEM_FOLD = DF105 ? 0.3 : 1;
if (DF105) Object.assign(DOZE, {
  wing0L: [-155.2, -22.1, 81.8], wing1L: [174.9, -147.3, -3.4], wing2L: [-178.2, 109.0, -0.3],
  mem0L: [64.8, 4.3, 6.8], mem1L: [-64.4, 7.3, -11.6], mem2L: [50.9, -23.9, -47.9],
});
// the neck raised in an S (the gaze adds its turn on top): the base steep, the middle upright with a slight lean to
// his left, the top arched forward and back to his right, the head bowed a little like a horse looking down at
// someone close, so from the play camera (above and behind Twinsen, whom he looks at) the neck reads upright and
// curved beside the head and the head shows its length, instead of both foreshortening into a tube
const ALERT = {
  neck0: [-30, 0, 0], neck1: [-15, 8, 0], neck2: [26, -10, 0], head: [5, 0, 0],
};
// the stretch: a real spread, the arm raised about 40° and swept a little forward, the forearm and hand out
// straight with the tip swept back (the rest layout), the chest lifted
const OPEN = {
  body: [-3, 0, 4], wing0L: [5.7, 29, 39.2], wing1L: [2.7, -33.2, -15.5], wing2L: [5.8, 3.3, -21.3],
  mem0L: [0, 0, 0], mem1L: [0, 0, 0], mem2L: [0, 0, 0],   // the membrane's fold lines straight: one taut sheet
};
// the gaze's turn shared along the neck: mostly high in the neck and at the head, so the column stays side-on to
// Twinsen and its curve reads; the shares add up to 0.7 (with side eyes he looks at him in three-quarter, one eye
// on him), and the head tilts (tilt × the turn) toward him
const GAZE = { neck0: 0.1, neck1: 0.1, neck2: 0.2, head: 0.3, tilt: 0.3 };
const DROP = 0.86;   // the body lowered to lie on its belly (metres)
export const DINOFLY_POSES = { DOZE, ALERT, OPEN, GAZE };   // (docs/lba3-visual/evidence/CH-DF-FIX/dinofly-lookdev.html tries variants)

const _c = new THREE.Color();
function colors(list) {
  const out = new Float32Array(list.length);
  for (let i = 0; i < list.length; i += 3) { _c.setRGB(list[i] / 255, list[i + 1] / 255, list[i + 2] / 255, THREE.SRGBColorSpace); out[i] = _c.r; out[i + 1] = _c.g; out[i + 2] = _c.b; }
  return out;
}

// VISUAL-266 (the user's photo, v193, the garden in chapter 10: "loose flat pieces floating off its body near the head
// and back"): the model carries LBA2's riding tack — a saddle on the back (240 points on `body`) and a bridle round the
// snout and the head (228 on `head`), the only dark-brown parts of it (TACK). Both are rigid on their bones, as drawn
// (the same gap posed as in the bind pose: not the rig), but the saddle is a single sheet whose pommel and cantle stand
// up to 0.28 m off the back and whose flaps hang as boards past the flank's curve; seen from the side or from behind
// they read as loose plates. The Dino-Fly in the garden is retired ("too old now to carry the family", above) and the
// chapter-10 harness is Baldino's to make, so the garden's model is built without the tack; the played flight's copy
// (dinoflyModel, DINOFLY-206: Twinsen on his back) keeps it. 156 triangles fewer in the garden; the same draw, the same
// program. `?tack266=old`: the tack on him in the garden as before.
const TACK = [106, 69, 41];
const TACK266 = !(typeof location !== 'undefined' && /[?&]tack266=old\b/.test(location.search));
function untacked(P) {
  if (P._untacked) return P._untacked;
  const keep = [], n = P.pos.length / 3;
  const tack = (v) => P.col[v * 3] === TACK[0] && P.col[v * 3 + 1] === TACK[1] && P.col[v * 3 + 2] === TACK[2];
  for (let v = 0; v + 2 < n; v += 3) if (!(tack(v) && tack(v + 1) && tack(v + 2))) keep.push(v, v + 1, v + 2);
  const pick = (a, k) => { const o = new Array(keep.length * k); keep.forEach((v, i) => { for (let j = 0; j < k; j++) o[i * k + j] = a[v * k + j]; }); return o; };
  return (P._untacked = { ...P, pos: pick(P.pos, 3), nrm: pick(P.nrm, 3), col: pick(P.col, 3), si: pick(P.si, 4), sw: pick(P.sw, 4) });
}

// the skinned mesh, its bones by name and the two eyes (lids scale along the eye's own vertical)
function buildModel(P) {
  const bones = {}, list = [];
  for (const b of P.skel) {
    const bone = new THREE.Bone(); bone.name = b.name;
    const par = b.parent ? P.skel.find((q) => q.name === b.parent).p : [0, 0, 0];
    bone.position.set(b.p[0] - par[0], b.p[1] - par[1], b.p[2] - par[2]);
    bone.rotation.order = 'XZY';
    bone.userData.rest = bone.position.clone();
    bones[b.name] = bone; list.push(bone);
    if (b.parent) bones[b.parent].add(bone);
  }
  const map = P.bones.map((n) => list.findIndex((b) => b.name === n));
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(P.pos, 3));
  geo.setAttribute('normal', new THREE.Float32BufferAttribute(P.nrm, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors(P.col), 3));
  geo.setAttribute('skinIndex', new THREE.Uint16BufferAttribute(P.si.map((i) => Math.max(0, map[i])), 4));
  geo.setAttribute('skinWeight', new THREE.Float32BufferAttribute(P.sw, 4));
  geo.computeBoundingSphere();
  const mat = new LbaMaterial({ side: THREE.DoubleSide });   // (the wing membranes are single sheets)
  const mesh = new THREE.SkinnedMesh(geo, mat);
  mesh.name = 'dinofly-mesh';
  mesh.frustumCulled = false; mesh.castShadow = true;
  mesh.add(bones.root);
  mesh.bind(new THREE.Skeleton(list));
  const hp = P.skel.find((q) => q.name === 'head').p;
  const eyes = P.eyes.map((e) => {
    const g = new THREE.Group();
    g.position.set(e.pivot[0] - hp[0], e.pivot[1] - hp[1], e.pivot[2] - hp[2]);
    const [u, v, w] = e.basis.map((a) => new THREE.Vector3(...a));
    g.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(u, v, w));
    const eg = new THREE.BufferGeometry();
    eg.setAttribute('position', new THREE.Float32BufferAttribute(e.pos, 3));
    eg.setAttribute('color', new THREE.BufferAttribute(colors(e.col), 3));
    eg.computeVertexNormals();
    g.add(new THREE.Mesh(eg, mat));
    bones[e.bone].add(g);
    return g;
  });
  return { mesh, bones, eyes };
}

const _qa = new THREE.Quaternion(), _qb = new THREE.Quaternion(), _qg = new THREE.Quaternion(), _e = new THREE.Euler(0, 0, 0, 'XZY');
const _ax = new THREE.Vector3(1, 0, 0), _ay = new THREE.Vector3(0, 1, 0), _az = new THREE.Vector3(0, 0, 1);
function quat(q, a, mirror) { return q.setFromEuler(_e.set(a[0] * D, (mirror ? -a[1] : a[1]) * D, (mirror ? -a[2] : a[2]) * D, 'XZY')); }

// set every bone from the poses: doze, blended toward alert by `alert` and toward open by `open` (one number, or
// per wing bone { wing0, wing1, wing2, body } so the shoulder leads and the hand follows), plus the gaze. The
// blends are quaternion slerps: the folded wing turns through large angles on three axes, which an Euler mix
// would swing through the body.
function pose(M, alert, open, yaw, pitch, br, eye = 0) {
  const B = M.bones;
  const ok = (n) => (typeof open === 'number' ? open : (open[n.replace(/[LR]$/, '')] ?? open.body ?? 0));
  const names = new Set([...Object.keys(DOZE), ...Object.keys(ALERT), ...Object.keys(OPEN)]);
  for (const b of Object.values(B)) if (b.name !== 'root') b.quaternion.identity();
  for (const n of names) {
    for (const mirror of n.endsWith('L') ? [false, true] : [false]) {
      const b = B[mirror ? n.slice(0, -1) + 'R' : n]; if (!b) continue;
      quat(_qa, DOZE[n] || [0, 0, 0], mirror);
      if (ALERT[n] && alert > 0) _qa.slerp(quat(_qb, ALERT[n], mirror), alert);
      const k = OPEN[n] ? ok(n) : 0;
      if (k > 0) _qa.slerp(quat(_qb, OPEN[n], mirror), k);
      b.quaternion.copy(_qa);
      if (MEM_FOLD !== 1 && n.startsWith('mem')) b.scale.setScalar(MEM_FOLD + (1 - MEM_FOLD) * k);
    }
  }
  // the gaze: the turn shared along the neck (GAZE), the pitch at the head and the top of the neck
  for (const [n, k] of Object.entries(GAZE)) if (B[n]) B[n].quaternion.multiply(_qg.setFromAxisAngle(_ay, yaw * k));
  // his eyes are on the sides of the head: he regards Twinsen with one eye, the head tilted toward him
  B.head.quaternion.multiply(_qg.setFromAxisAngle(_az, -yaw * GAZE.tilt));
  // (SRC-2, REV-V-1 D2) and he turns the head a little past or short of him so one eye — and the head's length — is
  // toward him: looked at straight on (from the play camera behind Twinsen) the neck and head foreshortened into a
  // teal tube ending in the muzzle's round cap
  if (eye) B.head.quaternion.premultiply(_qg.setFromAxisAngle(_ay, eye));
  B.head.quaternion.premultiply(_qg.setFromAxisAngle(_ax, pitch));
  B.neck2.quaternion.premultiply(_qg.setFromAxisAngle(_ax, pitch * 0.4));
  // lying on the belly; the breath lifts the back a little
  B.body.position.copy(B.body.userData.rest);
  B.body.position.y -= DROP - br * 0.012;
  B.body.scale.set(1 + br * 0.012, 1 + br * 0.018, 1);
}

// the stretch over its 2.6 s (k 0…1): the shoulder leads, the forearm and the hand follow a beat later; up in the
// first 38%, held open (the hand trembling a little at full reach), folded in the last 38%; all closed at k = 1
const STAGGER = { body: 0, wing0: 0, wing1: 0.05, wing2: 0.1 };
const ss = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };
function stretchCurve(k) {
  const out = {};
  for (const [n, d] of Object.entries(STAGGER)) {
    const u = clamp((k - d) / (1 - 0.1), 0, 1);
    out[n] = ss(0, 0.38, u) * (1 - ss(0.62, 1, u));
  }
  out.mem0 = out.wing0; out.mem1 = out.wing1; out.mem2 = out.wing2;   // (the membrane unfolds with its bone)
  out.wing2 = Math.max(0, out.wing2 - 0.04 * (1 + Math.sin(k * 60)) * out.wing0 * (out.wing0 > 0.97 ? 1 : 0));
  return out;
}

// he lies turned this much from the spot's heading, so the play camera (looking west over the garden) sees his
// left flank, the curled neck and the folded wings instead of a head-on lump
const TURN = -1.3;
// BEHAVIOUR-MODES (P125, the user's pick 24.11, proposal 3): he hears Twinsen coming, unless Twinsen sneaks. Within HEAR m
// (from his body's middle) in Normal, Athletic or Aggressive he wakes and looks at him (as before: 9 m); in Discreet only
// right against him (HEAR_SNEAK, about his flank's reach). Awake, he dozes off again SETTLE s after he last heard him.
// Asleep, the hand key strokes his snout ("Pet") and he sleeps on: the opening's yard step (story/openingsteps.js 'dino').
const HEAR = 9, HEAR_SNEAK = 1.2, SETTLE = 3;

export function buildDinoFly(scene, W, x, z, ry0, opts = {}) {
  const y = W.H(x, z), ry = ry0 + (opts.turn ?? TURN);
  const root = new THREE.Group(); root.name = 'dinofly'; root.position.set(x, y - 0.03, z); root.rotation.y = ry; scene.add(root);
  let M = null;
  const attach = (P) => {
    if (!P || M) return;
    M = buildModel(TACK266 ? untacked(P) : P);   // (VISUAL-266: the garden's Dino-Fly without the saddle and bridle)
    root.add(M.mesh);
    root.userData.model = M;
    if (!opts.rest) pose(M, 0, 0, 0, 0, 0);
  };
  if (DATA) attach(DATA);
  else root.userData.ready = LOAD.then(attach);
  // the body lying and the tail curled round to its left, as drawn (DINOFLY-STUCK: SHAPE below)
  // (the tail's low pieces are `block`: within a step's height, 0.55 m, a plain collider is walked over; the old tail
  //  cylinder stood 0.6 m, 5 cm over it, on level ground)
  // (dinofly: his own, for tests/dinofly-stuck.mjs)
  for (const c of shapeAt(x, z, ry)) W.physics.add({ ...c, top: y + c.top, noStand: true, dinofly: true, ...(c.top < 1 ? { block: true } : null) });

  // state: breathing, looking at Twinsen when he's near, a wing stretch now and then, a nuzzle when talked to
  // (awakeT: s until he dozes off again; woke: how many times he has woken, for the yard's step; petT: stroked asleep)
  const S = { t: 0, stretchT: 0, nextStretch: 9, nuzzleT: 0, yaw: 0, pitch: 0, alert: 0, lid: 0.3, blinkT: 3, talks: 0, eye: 0, side: 1, awakeT: 0, woke: 0, petT: 0, x, z };
  S.asleep = () => S.awakeT <= 0;
  root.userData.state = S;
  W.updaters.push((dt, tt, hero) => {
    // (PACE-SIM: Citadel not on screen — Twinsen indoors or in another area — he naps on as he is: his breath, his look
    //  and his stretches are all he does)
    if (W.root && !W.root.visible) return;
    S.t += dt;
    const h = hero || W._hero;
    // heard: Twinsen near and not sneaking (BEHAVIOUR-MODES): awake for SETTLE s after the last sound of him
    const dc = h ? Math.hypot(h.pos.x - x, h.pos.z - z) : 99;
    if (h && !h.dead && h.present !== false && dc < (h.behaviour === 'discreet' ? HEAR_SNEAK : HEAR)) { if (S.awakeT <= 0) S.woke++; S.awakeT = SETTLE; }
    else S.awakeT = Math.max(0, S.awakeT - dt);
    S.petT = Math.max(0, S.petT - dt);
    if (!M || opts.rest) return;
    const br = Math.sin(S.t * (S.petT > 0 ? 1.1 : 1.6)) * (S.petT > 0 ? 1.6 : 1);   // (stroked: a slow, deep breath)
    // awake, he looks at Twinsen (the neck lifts, the head turns, the eyes open); asleep, he dozes, head low
    let wantYaw = Math.sin(S.t * 0.13) * 0.15, wantPitch = Math.sin(S.t * 0.5) * 0.03, wantAlert = 0;
    if (h && S.awakeT > 0) {
      const wx = M.bones.neck1.getWorldPosition(_v);
      const d = Math.hypot(h.pos.x - wx.x, h.pos.z - wx.z);
      wantAlert = 1;
      wantYaw = clamp(angleDiff(ry, Math.atan2(h.pos.x - wx.x, h.pos.z - wx.z)), -1.4, 1.4);
      wantPitch = clamp(-Math.atan2(h.pos.y + 1.3 - (wx.y + 0.6), d) * 0.6, -0.35, 0.35) + 0.12;   // (a little bowed: the head's top shows)
      // the eye he regards Twinsen with: the side Twinsen is on (kept until he is well over to the other side)
      if (wantYaw > 0.25) S.side = 1; else if (wantYaw < -0.25) S.side = -1;
    }
    if (S.nuzzleT > 0) { S.nuzzleT -= dt; wantPitch = 0.3 + Math.sin(S.nuzzleT * 9) * 0.12; }
    S.alert = damp(S.alert, wantAlert, 2, dt);
    S.yaw = damp(S.yaw, wantYaw, 3, dt); S.pitch = damp(S.pitch, wantPitch, 3, dt);
    S.eye = damp(S.eye, wantAlert ? -S.side * 0.55 : 0, 3, dt);
    // a slow wing stretch: up and open, a beat, folded again
    S.nextStretch -= dt;
    if (S.nextStretch <= 0 && S.stretchT <= 0) { S.stretchT = 2.6; S.nextStretch = 14 + Math.random() * 10; }
    let open = 0;
    if (S.stretchT > 0) { S.stretchT -= dt; open = stretchCurve(1 - S.stretchT / 2.6); }
    // the doze's curl to the left (along the neck) unwinds as he looks up; the gaze turn comes on top
    // (evidence scripts may hold a state: root.userData.hold = { alert, open }; the game never sets it)
    const H = root.userData.hold;
    if (H) { if (H.alert != null) { S.alert = H.alert; if (!H.alert) { S.yaw = 0; S.pitch = 0; S.eye = 0; } } if (H.open != null) open = H.open; }
    pose(M, S.alert, open, S.yaw, S.pitch, br, S.eye * S.alert);
    // eyelids: heavy while dozing, open when he looks at Twinsen, a blink now and then; shut for the nuzzle
    S.blinkT -= dt; if (S.blinkT < -0.14) S.blinkT = 2.5 + Math.random() * 3;
    let lid = 0.22 + 0.78 * S.alert;
    if (S.blinkT < 0 && S.alert > 0.5) lid = 0.1;
    if (S.nuzzleT > 0) lid = 0.08;
    S.lid = damp(S.lid, lid, 14, dt);
    for (const e of M.eyes) e.scale.y = S.lid;
  });
  W.pets = W.pets || [];
  // (DINOFLY-206: W.dinoflyHook, set only with ?dinofly206=1 (story/dinofly206.js), may answer his prompt and E first:
  //  the flights once Baldino's harness is on him. Without it, as before)
  W.dinofly = root;
  W.pets.push({
    id: 'dinofly', x, z, r: 3.6, state: S,
    // (VISUAL-266: where he stands in a talk's way, as the crowd round a talk does — camera.js TALK266: his body, the
    //  neck's middle and the head, each a column 2.1 m tall about the bone, main.js camRig.crowd)
    crowd() {
      if (!M || !root.visible) return [];
      const out = [];
      for (const [n, r] of [['body', 1.0], ['neck1', 0.55], ['head', 0.55]]) { const b = M.bones[n]; if (!b) continue; b.getWorldPosition(_v); out.push({ x: _v.x, y: _v.y - 1.05, z: _v.z, r }); }
      return out;
    },
    // (BEHAVIOUR-MODES: asleep he is stroked, not spoken to)
    label() { return W.dinoflyHook?.label?.(S) || (S.asleep() ? 'p_pet' : 'p_talk'); },
    talk(g) {
      if (W.dinoflyHook?.talk?.(g, S)) return;
      if (S.asleep()) {
        S.petT = 3.5;
        g.flags.pr_dino = true;   // (the opening's yard step: story/openingsteps.js; harmless in any later chapter)
        g.audio?.play?.('rumble');
        g.say('n_dinofly', [t('df_pet')]);
        return;
      }
      S.nuzzleT = 1.2;
      const lines = S.talks++ === 0 ? [['hero', 'df_hi'], ['dinofly', 'df_rumble'], ['hero', 'df_rest']] : [['dinofly', 'df_again']];
      if (lines[0][1] === 'df_again') { const all = t('df_again'); g.say('n_dinofly', [all[Math.floor(Math.random() * all.length)]]); return; }
      g.story.cur.chain(lines);
    },
  });
  return root;
}
const _v = new THREE.Vector3();
// DINOFLY-STUCK (P234, docs/lba-maturity/DINOFLY-STUCK.md; a new tester on v182: "walking past the Dino-Fly Twinsen got
// stuck for a minute or two, as if in a wall"): his solid shape, in his own frame (x to his left, z forward, metres from
// the hips' pivot; top over the ground), fitted to the body as drawn lying down: 99% of the body and tail's footprint
// inside it, 1.7 m² of it beyond the drawing (the old shape: 90%, 1.4 m²). Before: one box and a cylinder at the tail's
// tip, 0.45 m apart where the drawn tail joins the body, a 52° V that Twinsen (0.8 m wide) walked into and stood wedged
// in; and with a scattered boulder 0.69 m from that cylinder, a dead-end pocket on the yard's path west past him. Now
// one outline with no gap and no sharp inner corner (none under 146°: walked into, he slides on round): the body a
// capsule (a box, the chest and the rump half-circles), the tail four overlapping circles along its curl. The nearest
// he can stand to the pivot is 1.30 m, as before (HEAR_SNEAK 1.2: crept up to in Discreet he sleeps on). The scatter
// keeps its rocks and bushes a lane clear of it (dinoLane, world.js).
const SHAPE = [
  { type: 'box', x: 0, z: -0.425, hw: 0.9, hd: 0.675, top: 1.3 },   // the body, chest to rump
  { type: 'cyl', x: 0, z: 0.25, r: 0.9, top: 1.2 },                  // the chest (the neck rises from it)
  { type: 'cyl', x: 0, z: -1.1, r: 0.9, top: 1.1 },                  // the rump
  { type: 'cyl', x: 0.3, z: -1.72, r: 0.7, top: 0.8 },               // the tail's root
  { type: 'cyl', x: 0.6, z: -2.2, r: 0.52, top: 0.6 },               // the tail, curling to his left
  { type: 'cyl', x: 0.98, z: -2.55, r: 0.32, top: 0.5 },             // its tip
];
// the pieces in the world for a Dino-Fly lying at (x, z) turned ry (his root's own turn)
function shapeAt(x, z, ry) {
  const c = Math.cos(ry), s = Math.sin(ry);
  return SHAPE.map((p) => ({ ...p, x: x + c * p.x + s * p.z, z: z - s * p.x + c * p.z, ...(p.type === 'box' ? { rot: ry } : null) }));
}
// how far (x, z) is from his outline where he naps (DINO_AT; < 0 inside it)
export function dinoGap(x, z, at = DINO_AT) {
  let d = Infinity;
  for (const p of shapeAt(at.x, at.z, at.ry + TURN)) {
    if (p.type === 'cyl') { d = Math.min(d, Math.hypot(x - p.x, z - p.z) - p.r); continue; }
    const dx = x - p.x, dz = z - p.z, c = Math.cos(p.rot), s = Math.sin(p.rot);
    const ex = Math.abs(dx * c - dz * s) - p.hw, ez = Math.abs(dx * s + dz * c) - p.hd;
    d = Math.min(d, ex > 0 || ez > 0 ? Math.hypot(Math.max(ex, 0), Math.max(ez, 0)) : Math.max(ex, ez));
  }
  return d;
}
// a scattered obstacle of radius r at (x, z) that would leave less than a lane (Twinsen's 0.8 m and room to turn) between
// itself and him: left out (world.js, its rocks and bushes)
export const DINO_LANE = 1.4;
export const dinoLane = (x, z, r) => dinoGap(x, z) < r + DINO_LANE;
// BEHAVIOUR-MODES (P125): where he naps. LBA2's own spot (DINOFLY-POS below, world.js) is on the rock shelf south of
// the house, 21.6 m from the front door and reached only round by the beach (26 m): outside the yard's 15 m edge. For
// the yard's sneak step he naps on the yard's west lawn instead, the nearest open, level grass inside the edge, seen
// from the yard (?dino=lba2: on LBA2's shelf, the step then left out)
export const DINO_LBA2 = { x: -58.0, z: 95.3, ry: 1.84 };
export const DINO_YARD = { x: -53.7, z: 70.6, ry: 1.84 };
export const DINO_AT = typeof location !== 'undefined' && /[?&]dino=lba2\b/.test(location.search) ? DINO_LBA2 : DINO_YARD;
