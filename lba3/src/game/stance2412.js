// STANCE-2412 (row 508; `?stance2412=old`: as before; `=old-skirt`, `=old-stand`: one of the two): the people of the game, not
// Twinsen, Zoé or Arthur, who get nothing from this file. dress() gives a person's rig its own `quiet`: rig.js asks it in two
// places, the skirt's panels and the idle's pose. Nothing is drawn or loaded for it.
//
// The skirt. Its front panel took the forward thigh's whole turn and the back panel the rear one's: the hem opened like a
// lampshade with every step. Here each panel hangs: it falls back to rest on a spring (a cloth's swing, a little late), and a
// leg moves it only once it touches it, by as much as keeps the cloth over the thigh and the knee.
import { ARMS } from './stance2412arms.js';
const SW = typeof location === 'undefined' ? '' : (/[?&]stance2412=([\w,-]*)/.exec(location.search) || [])[1] || '';
export const STANCE = { skirt: SW !== 'old' && !/old-skirt/.test(SW), stand: SW !== 'old' && !/old-stand/.test(SW) };
const NOT = new Set(['twinsen', 'zoe', 'arthur']);
// The Grobos and the Wannies stay as they were, cloth and stance: a Grobo's arms are too short for his belly, and a Wannie's
// arm joints are being mended (row 532); take /mole/ out here, and give them lines in stance2412arms.js, once that has joined.
export const AS_BEFORE = /^(zmole|grobo|doran|guard|baldino|bram$|yorna|pim$|farmerC|desertTrader|blTrader|hesk_g|vguardG|councilC$|p68Pember)/;
const ODD = /^(arch(?!ivist)|ztri|sphero|keraooc|joe$|vguard|p68Mayor|docker1_c)/;   // (bodies of another build, their feet at the hem: their skirt as before)
const MOVES = new Set(['walk', 'run', 'idle', 'talk', 'listen', 'turnL', 'turnR']);   // (in every other action, sitting, kneeling, falling, the skirt goes with the legs as before)
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// a body's own measures, once a model: the pelvis's space at rest, metres
const CUTS = new WeakMap();
function cutOf(rig) {
  const m = rig.mesh, g = m?.geometry, A = g?.attributes;
  if (!m?.skeleton || !A?.skinIndex) return null;
  let C = CUTS.get(g); if (C !== undefined) return C;
  const j = rig.j, B = m.skeleton.bones, F = j.skirt?.F;
  if (!F) { CUTS.set(g, null); return null; }
  const inv = m.skeleton.boneInverses, at = (b) => { const i = B.indexOf(b); return [-inv[i].elements[12], -inv[i].elements[13], -inv[i].elements[14]]; };   // (the bones' rest has no turn)
  const pF = at(F), pB = at(j.skirt.B), hip = at(j.legL.hip), knee = at(j.legL.knee);   // (sh: the shin with the foot, to the sole)
  const sk = new Set([F, j.skirt.B, j.skirt.L, j.skirt.R].map((b) => B.indexOf(b))), P = A.position, SI = A.skinIndex, SW2 = A.skinWeight;
  // the hem and the cloth's slope in front and behind, over the leg (not in the middle between them)
  let hem = Infinity, leg = 0.06; const pts = [];
  for (let i = 0; i < P.count; i++) {
    let w = 0; for (let k = 0; k < 4; k++) if (sk.has(SI.getComponent(i, k))) w += SW2.getComponent(i, k);
    if (w < 0.6) { if (w < 0.05 && Math.abs(P.getY(i) - knee[1]) < 0.06 && Math.abs(P.getX(i) - knee[0]) < 0.1) leg = Math.max(leg, Math.abs(P.getZ(i) - knee[2])); continue; }   // (a trouser leg, at the knee)
    const y = P.getY(i); if (y < hem) hem = y; pts.push(P.getX(i), y, P.getZ(i));
  }
  if (!pts.length) { CUTS.set(g, null); return null; }
  let zf = 0, zb = 0, nf = 0, nb = 0;
  for (let i = 0; i < pts.length; i += 3) {
    if (pts[i + 1] > hem + 0.04 || Math.abs(pts[i]) > Math.abs(hip[0]) + 0.06) continue;
    if (pts[i + 2] > 0) { zf += pts[i + 2]; nf++; } else { zb += pts[i + 2]; nb++; }
  }
  if (!nf || !nb) { CUTS.set(g, null); return null; }
  zf /= nf; zb /= nb;
  C = { leg: Math.min(0.16, leg) + 0.01, aF: Math.atan2(zf - pF[2], pF[1] - hem), aB: Math.atan2(pB[2] - zb, pB[1] - hem), yF: pF[1] - hip[1], zF: pF[2] - hip[2], yB: pB[1] - hip[1], zB: pB[2] - hip[2], th: hip[1] - knee[1], sh: knee[1], end: hip[1] - hem };
  CUTS.set(g, C);
  return C;
}
const MARGIN = 0.05, SIDE = 0.8;   // rad: the cloth's own thickness and folds; how much of a knee's push a side panel takes
// how far the front has to be out for this leg (the thigh's turn, forward < 0; the knee's fold): rad, forward > 0, less than 0 while the leg is clear of it
function out(C, th, kn, back) {
  const s = back ? 1 : -1, a = th * s, y0 = back ? C.yB : C.yF, z0 = back ? -C.zB : C.zF;   // (z: forward for the front, backward for the back)
  let worst = -2;   // (the tangent: one arctangent at the end)
  const ask = (y, z) => { if (y > 0.05) worst = Math.max(worst, (z - z0) / (y + y0)); };
  const ca = Math.cos(a), sa = Math.sin(a), ky = C.th * ca, kz = C.th * sa;
  if (ky <= C.end) ask(ky, kz + C.leg); else ask(C.end, C.end * Math.tan(a) + C.leg / Math.max(0.3, ca));
  ask(ky * 0.6, kz * 0.6 + C.leg);
  // a long skirt: the shin's own outer side down to the hem as well; a heel swung up behind: all of it
  const b = a + (back ? kn : -kn), cb = Math.cos(b), sb = Math.sin(b), y1 = ky - C.leg * Math.max(0, sb), z1 = kz + C.leg * cb, t = cb * C.sh > C.end - y1 ? (C.end - y1) / cb : C.sh;
  if (t > 0 && y1 + t * cb < C.end + 0.001) { ask(y1 + t * cb, z1 + t * sb); ask(y1 + t * 0.5 * cb, z1 + t * 0.5 * sb); }
  return Math.atan(worst) - (back ? C.aB : C.aF) + MARGIN;
}
const W2 = 85, DAMP = 5.5;   // the cloth's swing: 1.5 a second, gone in about half a second
class Quiet {
  constructor(rig, C) { this.C = C; this.f = 0; this.b = 0; this.l = 0; this.r = 0; this.t = 0; this.vf = 0; this.vb = 0; this.vl = 0; this.vr = 0; this.vt = 0; this.sp = 0; this.yaw = null; this.on = false; this.back = false; this.way = null; this.tz = 0; this.k = 0; const j = rig.j; this.own = { L: j.armL?.hand?.children.length || 0, R: j.armR?.hand?.children.length || 0 }; }
  // the panels of the skirt; false: as before (rig.js does it)
  swing(rig, a, speed, dt) {
    const C = this.C, S = rig.j.skirt;
    if (!C) return false;
    if (!MOVES.has(a)) {   // (rig.js sets no panel's turn round y, only this swing does: it goes back here, or who sits down out of a turn sits on a skirt askew)
      this.on = false;
      if (this.back) { const k = Math.exp(-14 * dt); let m = 0; for (const p of [S.F, S.B, S.L, S.R]) { p.rotation.y *= k; m = Math.max(m, Math.abs(p.rotation.y)); } if (m < 1e-3) { S.F.rotation.y = S.B.rotation.y = S.L.rotation.y = S.R.rotation.y = 0; this.back = false; } }
      return false;
    }
    this.back = true;
    if (!this.on) { this.on = true; this.f = S.F.rotation.x; this.b = S.B.rotation.x; this.l = S.L.rotation.x; this.r = S.R.rotation.x; this.t = 0; this.vf = this.vb = this.vl = this.vr = this.vt = 0; this.sp = speed; this.yaw = null; }
    const j = rig.j, tL = j.legL.hip.rotation.x, tR = j.legR.hip.rotation.x, kL = Math.max(0, j.legL.knee.rotation.x), kR = Math.max(0, j.legR.knee.rotation.x);
    const fL = out(C, tL, kL, false), fR = out(C, tR, kR, false), bL = out(C, tL, kL, true), bR = out(C, tR, kR, true);
    const nf = -Math.max(fL, fR), nb = Math.max(bL, bR);   // (the front at most here, the back at least there)
    const lf = Math.min(0, -fL) * SIDE, lb = Math.max(0, bL) * SIDE, rf = Math.min(0, -fR) * SIDE, rb = Math.max(0, bR) * SIDE;   // (a side goes some of the way with its own leg's knee and heel)
    const y = rig.root.rotation.y; let dy = this.yaw === null ? 0 : y - this.yaw; this.yaw = y; if (dy > Math.PI) dy -= 2 * Math.PI; else if (dy < -Math.PI) dy += 2 * Math.PI;
    const drag = Math.min(speed, 5) * 0.05, twist = clamp(-dy / Math.max(dt, 1e-3) * 0.05, -0.3, 0.3), kick = clamp(speed - this.sp, -1.5, 1.5) * 0.9; this.sp = speed;
    this.vf += kick; this.vb += kick; this.vl += kick; this.vr += kick;
    const n = Math.min(4, Math.ceil(dt / 0.02)), h = Math.min(dt / n, 0.03);
    for (let i = 0; i < n; i++) {
      this.vf += ((drag - this.f) * W2 - this.vf * 2 * DAMP) * h; this.f += this.vf * h; if (this.f > nf) { this.f = nf; if (this.vf > 0) this.vf = 0; }
      this.vb += ((drag - this.b) * W2 - this.vb * 2 * DAMP) * h; this.b += this.vb * h; if (this.b < nb) { this.b = nb; if (this.vb < 0) this.vb = 0; }
      this.vl += ((tL * 0.35 + drag - this.l) * W2 - this.vl * 2 * DAMP) * h; this.l += this.vl * h; if (lf < 0 && this.l > lf) { this.l = lf; if (this.vl > 0) this.vl = 0; } else if (lb > 0 && this.l < lb) { this.l = lb; if (this.vl < 0) this.vl = 0; }
      this.vr += ((tR * 0.35 + drag - this.r) * W2 - this.vr * 2 * DAMP) * h; this.r += this.vr * h; if (rf < 0 && this.r > rf) { this.r = rf; if (this.vr > 0) this.vr = 0; } else if (rb > 0 && this.r < rb) { this.r = rb; if (this.vr < 0) this.vr = 0; }
      this.vt += ((twist - this.t) * W2 - this.vt * 2 * DAMP) * h; this.t += this.vt * h;
    }
    const skew = clamp((fR - fL) * 0.3, -0.25, 0.25), skewB = clamp((bL - bR) * 0.3, -0.25, 0.25);
    S.F.rotation.set(this.f, this.t + skew, 0); S.B.rotation.set(this.b, this.t + skewB, 0);
    S.L.rotation.set(this.l, this.t, 0.02 - rig.roll * 0.5); S.R.rotation.set(this.r, this.t, -0.02 - rig.roll * 0.5);
    return true;
  }
  // the idle's pose, over the plain one's targets (T, rig.js); returns how much the pelvis sinks. The chest's tilt: this.tz
  stand(rig, T) {
    this.tz = 0;
    const D = rig._ac; if (D && rig.actionT > 1 && !rig.fidget) D.n = ++this.k % 30 ? 0 : 2;   // (standing still, the arms' way out of the body is looked at twice a second, not twenty times: rig.js _armClear)
    const W = this.way; if (!W || rig.handsFree || rig.noFidget) return 0;   // (a story scene poses its people itself)
    const m = W.side, R = m > 0 ? 'R' : 'L', L = m > 0 ? 'L' : 'R', arms = rig.fidget === 3 || rig.fidget === 4 ? null : W.arms;   // (a scratch, a stretch: the arms' own)
    if (arms) { if (!this.held(rig, R)) put(T, R, arms[0], rig.armSpread); if (arms[1] && !this.held(rig, L)) put(T, L, arms[1], rig.armSpread); }
    if (!WAYS[W.way]) return 0;
    // the weight on the leg of the hand that hangs; the other leg a little forward and out, its knee loose
    T['leg' + R] = -0.16; T['knee' + R] = 0.33; T['foot' + R] = -0.17; T['side' + R] = -0.07 * m; T['side' + L] = 0.02 * m;
    rig.hipShift -= 0.8 * m; this.tz = -0.065 * m;
    return -0.006;
  }
  // something in this hand (a can, a parcel, a pencil): that arm as before
  held(rig, s) {
    const c = rig.j['arm' + s].hand.children, own = this.own[s];
    for (let i = own; i < c.length; i++) if (c[i].visible && !c[i].isBone) return true;
    return false;
  }
}

// The standing. Nineteen of the thirty-five people out on Citadel stood the same way, the arms hanging. Seven quiet ways, each
// person always the same one, by who they are and their id: the hands behind the back, one hand behind it, a hand on the hip with the weight on one
// leg, both hands on the hips, one hand laid on the other in front, a hand on the hip with the weight on the other leg, and the arms down as before, the weight on one leg. (No arms folded
// across the chest: these arms are too short for it. A body whose sleeve would stand up over the shoulder, or whose hands do not
// meet in front, has not got that way.) The angles are each body's own (stance2412arms.js); the idle's rocking, its
// fidgets, talking, listening and working stay as they are.
const WAYS = { back: 0, one: 1, hip: 1, belt: 0, fold: 0, lean: 1, rest: 1 };   // (1: the weight on one leg)
const OLD = /^(lharElder|gilbert|magus|bersimon|archivist|fcloneOld)/, KID = /^(tim|lulu|desertkid|bunnyKid|spheroKid|p68Lio)/, GUARD = /^(vguard|vesk|keeper_b)/;
const OWN = { gilbert: 'back', mira: 'one', pippa: 'hip', xil: 'belt', tim: 'rest', lulu: 'back', joe: 'lean', vesk: 'back', worker: 'hip', odile: 'one', nell: 'rest',
  felix: 'one', oda: 'belt', maro: 'lean', tilde: 'rest', pico: 'rest', tobb: 'rest', sefa: 'fold', tibbo: 'back', ume: 'lean', cs_corla: 'fold', amos: 'one' };
const STOUT = /^(hesk|sphero|keraooc)/;   // (wide bodies: the arms stand off the belly when they hang)
const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return (h ^ (h >>> 11)) >>> 0; };
export function wayOf(id, look) {
  const A = ARMS[look]; if (!A) return null;
  const h = hash(id), like = OLD.test(look) ? ['back', 'fold', 'one', 'belt'] : KID.test(look) ? ['rest', 'hip', 'back', 'lean', 'one'] : GUARD.test(look) ? ['back', 'belt'] : ['rest', 'hip', 'one', 'fold', 'back', 'lean', 'belt', 'rest'];
  const stout = STOUT.test(look), can = like.filter((w) => (w === 'lean' || w === 'rest' ? !stout : A[w === 'one' ? 'back' : w])); if (!can.length && !stout) can.push('lean', 'rest'); if (!can.length) return null;
  const own = OWN[id], way = own && (own === 'lean' || own === 'rest' || A[own === 'one' ? 'back' : own]) ? own : can[h % can.length];
  return { way, arms: way === 'lean' ? A.belt && [A.belt[0]] : way === 'one' ? [A.back[0]] : A[way] || null, side: (h >> 4) & 1 && look !== 'vesk' ? -1 : 1 };
}
const put = (T, s, q, spread) => { T['arm' + s] += q[0] / 100 - 0.06; T['el' + s] = q[3] / 100; T['tw' + s] = q[1] / 100; T['out' + s] = q[2] / 100 - spread; };
export function dress(rig, id, look) {
  if (!rig?.j || NOT.has(look) || AS_BEFORE.test(look) || (!STANCE.skirt && !STANCE.stand)) return;
  rig.quiet = new Quiet(rig, STANCE.skirt && rig.j.skirt && !ODD.test(look) ? cutOf(rig) : null);
  if (STANCE.stand && id) rig.quiet.way = wayOf(id, look);
}
