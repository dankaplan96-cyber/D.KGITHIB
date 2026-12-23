// USEACT-2312 (the owner, 23.12: "every action of Twinsen's needs a good animation of its own"): the player's one-off work with
// the hands. There was one pose for all of it, both hands cranking in the air, whatever he did: a lever, a key, a crate, a
// knot. Now the word on the screen tells which it is (Turn, Pull, Press, Fit, Open, Take, Dig, Untie, Push …), the hands go
// out to the thing, do that one thing at the moment the game does it (the action's own `at`), and come back. The hands'
// place on what is drawn there: game/workhands.js heroHands. The actions' lengths and moments are the game's, unchanged.
// `?useact=old`: the one pose as before.
export const USEACT = typeof location === 'undefined' || !/[?&]useact=old\b/.test(location.search);

const clamp = (x) => Math.min(1, Math.max(0, x)), S = (x) => { x = clamp(x); return x * x * (3 - 2 * x); };
const VERBS = {
  turn: 'turn wind crank winch snap tune close try steer', pull: 'pull throw release ease run start switch ring work service lower raise draw',
  press: 'press use enter broadcast call touch signal inspect look read listen play test', fit: 'fit place clip set hook fix assemble lay right light join mend put insert connect',
  open: 'open unlock lift unbolt shut lock force search', take: 'take get fill buy tear unclip pour drink pick grab collect remove', dig: 'dig clear', untie: 'untie tie cut free loosen',
  push: 'push move shove kick hold',
};
const FAM = {}; for (const f in VERBS) for (const v of VERBS[f].split(' ')) FAM[v] = f;
// the family of an action, from its prompt in English ("Pull the lever"); none: a small job for both hands
export const familyOf = (text) => FAM[(/[A-Za-z]+/.exec(text || '')?.[0] || '').toLowerCase()] || 'work';
// what the hands meet there: a face (a wheel, a lever, a wall box), or a top as well (a crate, a bench); which hands
export const REACH = {
  turn: { kind: 'face', hands: ['R', 'L'] }, pull: { kind: 'face', hands: ['R', 'L'] }, press: { kind: 'face', hands: ['R'] }, push: { kind: 'face', hands: ['R', 'L'] },
  fit: { kind: 'face', hands: ['R', 'L'] }, open: { kind: 'top', hands: ['R', 'L'], lo: 0.3, hi: 1.4, face: true }, take: { kind: 'top', hands: ['R'], lo: 0.25, hi: 1.4, face: true },
  untie: { kind: 'top', hands: ['R', 'L'], lo: 0.4, hi: 1.4, face: true }, work: { kind: 'top', hands: ['R', 'L'], lo: 0.4, hi: 1.4, face: true }, dig: null,
};
// an action set off: dur, and `at` s before its end the game does the thing (0: at its very end)
export function useOf(fam, dur, at = 0) {
  const tf = Math.max(0.12, dur - at), t1 = Math.min(0.28, tf * 0.6), t2 = Math.max(tf + 0.06, dur - 0.2);
  return { fam, dur, tf, t1, t2, P: undefined, w: 0 };
}
// how far the hands are out (0..1), and how firmly they are on the thing (a lever, a lid, a thing taken moves off with them)
export const outAt = (U, t) => S(t / U.t1) * (1 - S((t - U.t2) / 0.24));
export function gripAt(U, t) {
  const e = outAt(U, t);
  if (U.fam === 'pull' || U.fam === 'open' || U.fam === 'take') return e * (1 - S((t - U.tf + 0.12) / 0.16));
  if (U.fam === 'press') return e * S((t - U.tf + 0.16) / 0.12) * (1 - S((t - U.tf - 0.06) / 0.12));
  return e;
}
const O = { hipsY: 0, torsoX: 0, torsoY: 0, torsoZ: 0, headX: 0, armOut: 0 };
// the body's keys at time t (rig.js, in T and the returned object); null: the action is over and the pose is held on, as before
export function usePose(T, U, t) {
  if (t > U.dur + 0.4) return null;
  const e = outAt(U, t), go = S((t - U.tf + 0.16) / 0.26), span = Math.max(0.2, U.t2 - U.t1), on = clamp((t - U.t1 * 0.7) / span);
  const m = (a, b, k) => a + (b - a) * k;
  let aL = 0.05, aR = 0.05, eL = -0.2, eR = -0.2, tx = 0, ty = 0, tz = 0, hx = 0.06, hy = 0.93, lL = -0.28, lR = 0.24, kL = 0.3, kR = 0.16, out = 0.05;
  switch (U.fam) {
    case 'turn': {   // hand over hand on a rim: whole heaves in the time there is, the weight going with each
      const n = Math.max(1, Math.round(span / 0.5)), w = Math.sin(on * n * Math.PI * 2);
      aL = -1.18 + w * 0.34; aR = -1.18 - w * 0.34; eL = -0.62 + w * 0.16; eR = -0.62 - w * 0.16; tx = 0.16 + Math.abs(w) * 0.05; ty = w * 0.16; tz = w * 0.07; hy = 0.91 - Math.abs(w) * 0.015; break;
    }
    case 'pull':     // up on the lever, then the body's weight back and down with it
      aR = m(-1.62, -0.72, go); eR = m(-0.42, -1.3, go); aL = m(-1.42, -0.62, go); eL = m(-0.6, -1.35, go); tx = m(0.16, -0.1, go); ty = m(-0.08, 0.1, go); hy = m(0.94, 0.88, go); kL = m(0.2, 0.42, go); kR = m(0.14, 0.34, go); break;
    case 'press': {  // the right hand alone, one short firm push
      const b = S((t - U.tf + 0.18) / 0.16) * (1 - S((t - U.tf - 0.06) / 0.18));
      aR = m(-1.12, -1.36, b); eR = m(-1.02, -0.42, b); aL = 0.12; eL = -0.35; tx = m(0.05, 0.15, b); ty = -0.1 - 0.1 * b; lL = -0.2; lR = 0.16; kL = 0.2; kR = 0.12; break;
    }
    case 'fit': {    // the part held before the chest, pushed home, given a last turn
      const w = Math.sin(clamp((t - U.tf) / Math.max(0.12, U.t2 - U.tf)) * Math.PI);
      aL = aR = m(-0.88, -1.22, go); eL = eR = m(-1.3, -0.6, go); tx = m(0.1, 0.25, go); ty = 0.1 * w; tz = -0.05 * w; hx = 0.14; hy = 0.92; break;
    }
    case 'open':     // down to the edge, and up with it
      aL = aR = m(-0.86, -1.5, go); eL = eR = m(-0.45, -0.7, go); tx = m(0.46, 0.06, go); hx = m(0.05, 0.1, go); hy = m(0.86, 0.95, go); kL = m(0.55, 0.2, go); kR = m(0.42, 0.12, go); out = 0.12; break;
    case 'take':     // the right hand out to it, and in to the chest with it; the eyes on it
      aR = m(-1.2, -0.62, go); eR = m(-0.4, -1.75, go); aL = 0.1; eL = -0.4; tx = m(0.26, 0.03, go); ty = m(-0.16, 0.02, go); hx = m(0.08, 0.22, go); hy = m(0.9, 0.94, go); break;
    case 'dig': {    // on bent knees, armful after armful
      const n = Math.max(1, Math.round(span / 0.4)), w = Math.sin(on * n * Math.PI * 2);
      aL = -1.0 - w * 0.3; aR = -1.0 + w * 0.3; eL = -0.35 - Math.max(0, w) * 0.5; eR = -0.35 - Math.max(0, -w) * 0.5; tx = 0.72; ty = w * 0.14; hx = 0.1; hy = 0.66; lL = -0.92; lR = -0.55; kL = 1.5; kR = 1.1; break;
    }
    case 'untie': {  // the fingers at it: small quick turns of the two hands about each other
      const w = Math.sin(t * 15);
      aL = -0.98 + w * 0.07; aR = -0.98 - w * 0.07; eL = -1.12 - w * 0.1; eR = -1.12 + w * 0.1; tx = 0.16; tz = w * 0.012; hx = 0.24; out = -0.02; lL = -0.18; lR = 0.14; kL = 0.2; kR = 0.12; break;
    }
    case 'push':     // the palms on it, the back leg straight, the whole body into it
      aL = aR = m(-1.28, -1.46, go); eL = eR = m(-1.15, -0.28, go); tx = m(0.16, 0.44, go); hx = m(0, -0.16, go); hy = m(0.92, 0.87, go); lL = m(-0.3, -0.5, go); lR = m(0.24, 0.46, go); kL = m(0.34, 0.62, go); kR = m(0.2, 0.06, go); break;
    default: {       // a small job for both hands
      const w = Math.sin(t * 9);
      aL = -1.02 + w * 0.08; aR = -1.02 - w * 0.08; eL = -0.82 + w * 0.08; eR = -0.82 - w * 0.08; tx = 0.17; ty = w * 0.03; hx = 0.16;
    }
  }
  T.armL = m(0.05, aL, e); T.armR = m(0.05, aR, e); T.elL = m(-0.2, eL, e); T.elR = m(-0.2, eR, e);
  T.legL = lL * e; T.legR = lR * e; T.kneeL = kL * e; T.kneeR = kR * e; T.footL = -(lL + kL) * e; T.footR = -(lR + kR) * e;
  O.hipsY = m(0.95, hy, e); O.torsoX = tx * e; O.torsoY = ty * e; O.torsoZ = tz * e; O.headX = hx * e; O.armOut = out * e;
  return O;
}
