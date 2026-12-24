// CHOICE-2412 (row 530; the owner 24.12: "yes, excellent" to every choice in the story with a picture for each answer): what
// each answer's picture shows. Every function returns { answer's id: () => shot } (choice2412.js take): the scene set for the
// moment of one drawing and put back. What the answer does is shown where it can be (the awning up, the sail let out, the
// crate on the pier), else the one it is about. Not here: travel, prices and keypads, which are lists.
import * as THREE from 'three';
import { solidAt } from './story/revealcam.js';
import { LOOKS2212 } from './itemlooks2212.js';
import { friezeTex } from './celtemple.js';
import { W4 } from './wave4world.js';
import { W7 } from './wave7world.js';
import { t } from './i18n.js';

const V = (x, y, z) => new THREE.Vector3(x, y, z), W = 640, H = 360;
const all = (...f) => () => { for (const u of f.reverse()) u?.(); };

// somebody (Twinsen or a person of the story) put in a place, turned and in a pose; returns how they stood
export function pose(g, who, { x, z, a, y, anim } = {}) {
  if (!who?.rig) return () => {};
  const R = who.rig.root, was = { p: R.position.clone(), a: R.rotation.y, clip: who.rig.anim, vis: R.visible, sh: who.shadow?.visible };
  R.position.set(x ?? who.pos.x, y ?? g.physics.groundAt(x ?? who.pos.x, z ?? who.pos.z, who.pos.y + 0.6), z ?? who.pos.z); if (a != null) R.rotation.y = a;
  if (who.shadow) who.shadow.visible = false;
  who.rig.blinkT = 3;   // (nobody's eyes shut in a picture)
  if (anim) { who.rig.play(anim); who.rig.update?.(0.45, 0); }
  for (const e of who.rig.j?.eyes || []) if (e.scale.y < 0.3) e.scale.y = 1;
  R.visible = true; R.updateMatrixWorld(true);
  return () => { R.position.copy(was.p); R.rotation.y = was.a; R.visible = was.vis; if (who.shadow) who.shadow.visible = was.sh; if (anim) { who.rig.play(was.clip || 'idle'); who.rig.update?.(0.45, 0); } R.updateMatrixWorld(true); };
}
const hide = (...L) => { const was = L.filter(Boolean).map((o) => [o, o.visible]); for (const [o] of was) o.visible = false; return () => { for (const [o, v] of was) o.visible = v; }; };
// whoever stands near a place that is about a thing: out of the picture (cut at its edge, or before the thing)
const folk = (g, at, r, but = []) => hide(...[g.hero, ...g.npcs].filter((n) => n?.rig && !but.includes(n.id) && Math.hypot(n.pos.x - at.x, n.pos.z - at.z) < r).flatMap((n) => [n.rig.root, n.shadow]));
// the lens round a place: `az` the side it looks from (radians), turned a little when a wall or a thing stands in between
function from(g, at, { az, dist, up, fov = 36, drop = 0, r = 0.2 }) {
  let best = null;
  for (const o of [0, 0.25, -0.25, 0.5, -0.5, 0.8, -0.8, 1.15, -1.15, 1.6, -1.6, 2.2, -2.2, 3.1]) {
    const s = Math.sin(az + o), c = Math.cos(az + o); let free = 1;
    for (let k = 0.35; k <= 1.001; k += 0.13) if (solidAt(g, at.x + s * dist * k, at.y + up * k, at.z + c * dist * k, r)) { free = k; break; }
    if (free === 1) { best = { s, c }; break; }
  }
  best ??= { s: Math.sin(az), c: Math.cos(az) };
  return { pos: V(at.x + best.s * dist, at.y + up, at.z + best.c * dist), look: V(at.x, at.y - drop, at.z), fov };
}
const chest = (who) => { const p = who.rig.root.position; return V(p.x, p.y + (who.headY ?? who.rig.headY ?? 1.7) - 0.25, p.z); };

// ---------------------------------------------------------------- chapter 17: the stall with each of the two awnings
export function awningShots(g, S) {
  if (!S?.site) return null;
  // both from one place, so that only the cloth differs; the two who disagree already behind their counter, the rest away
  const f = g.flags, W = S.spots?.after || {}, shot = (pick) => () => {
    S.set({ on: true, built: true, pick });
    const back = all(() => S.set({ on: true, built: !!f.c17_st_done, pick: f.c17_st_pick === 'b' ? 'b' : 'a' }), folk(g, S.site, 6, Object.keys(W)),
      ...Object.entries(W).map(([id, p]) => { const n = g.npcs.find((q) => q.id === id && q.present); return n?.present && n.rig ? pose(g, n, { x: p.x, z: p.z, a: p.a }) : null; }));
    return { ...from(g, V(S.site.x, S.site.y + 1.5, S.site.z), { az: Math.PI - 0.5, dist: 4.3, up: 0.75, fov: 38, r: 0.05 }), fresh: true, undo: back };
  };
  return { a: shot('a'), b: shot('b') };
}

// ---------------------------------------------------------------- chapter 18: the last word
export function pleaShots(g, T) {
  const v = T.epi.npc('vesk'), G1 = T.epi.npc('vc_guard'), h = g.hero, D = T.spot('veskD'), C = T.spot('veskR'); if (!v?.present || !D || !C) return null;
  const y = g.physics.groundAt(D.x, D.z, 0.3), side = Math.cos(D.a), fw = Math.sin(D.a);
  return {
    // beside him, before the table, half turned to him (seen from straight ahead his hair is all behind his head)
    defend: () => {
      const u = all(pose(g, v, { ...D, y }), pose(g, h, { x: D.x - side * 0.95, z: D.z + fw * 0.95, a: D.a + 0.8, y, anim: 'talk' }));
      return { ...from(g, V(D.x - side * 0.45, y + 1.45, D.z + fw * 0.45), { az: D.a + 0.3, dist: 3.1, up: 0.15, fov: 36 }), undo: u };
    },
    // against him: Vesk alone, close, a guard at his shoulder
    accuse: () => {
      const u = all(pose(g, v, { ...D, y }), hide(h.rig.root, h.shadow), G1?.rig ? pose(g, G1, { x: D.x - fw * 1.5 - side * 0.95, z: D.z - side * 1.5 + fw * 0.95, a: D.a, y }) : null);
      return { ...from(g, V(D.x, y + 1.66, D.z), { az: D.a - 0.35, dist: 2.5, up: -0.05, fov: 36 }), undo: u };
    },
    // at work: behind the water counter, his hands on it
    repair: () => {
      const u = all(pose(g, v, { ...C, y, anim: 'tinker' }), hide(h.rig.root, h.shadow));
      return { ...from(g, V(C.x, y + 1.3, C.z), { az: C.a + 0.45, dist: 3.0, up: 0.35, fov: 38 }), undo: u };
    },
  };
}

// ---------------------------------------------------------------- Gant: Sorrel's bill, the temple's carving
const paper = (img, { x, y, h, rot }) => (c) => { const w = h * img.width / img.height; c.save(); c.translate(x, y); c.rotate(rot); c.shadowColor = 'rgba(0,0,0,0.65)'; c.shadowBlur = 24; c.shadowOffsetY = 8; c.drawImage(img, -w / 2, -h / 2, w, h); c.restore(); };
const imageOf = (grp) => { let i = null; grp.traverse((o) => { i ??= o.material?.map?.image || null; }); return i; };
const own = (draw) => { const c = document.createElement('canvas'); c.width = W; c.height = H; draw(c.getContext('2d')); return c; };
export function gantShots(g, n) {
  if (!n?.present) return null;
  let bill = null; try { bill = imageOf(LOOKS2212.zo_bill()); } catch { /* (then no pictures) */ } if (!bill) return null;
  return {
    bill: () => { const p = chest(n), u = hide(g.hero.rig.root, g.hero.shadow), S = from(g, p, { az: n.angle + 0.2, dist: 2.3, up: 0.15, fov: 36 }); const side = V(0, 0, 0).subVectors(S.look, S.pos).cross(V(0, 1, 0)).normalize(); S.look.addScaledVector(side, 0.35); return { ...S, undo: u, over: paper(bill, { x: 455, y: 185, h: 318, rot: 0.09 }) }; },
    murals: () => own((c) => { const f = friezeTex().image; c.fillStyle = '#4a3420'; c.fillRect(0, 0, W, H); c.drawImage(f, 0, 0, 284, 160, 0, 0, W, H); const r = c.createRadialGradient(W / 2, H * 0.4, 60, W / 2, H / 2, W * 0.62); r.addColorStop(0, 'rgba(255,214,140,0.12)'); r.addColorStop(1, 'rgba(12,4,0,0.62)'); c.fillStyle = r; c.fillRect(0, 0, W, H); }),
  };
}

// ---------------------------------------------------------------- the boats on the pond
export function boatShots(g, angle, sail, keel) {
  const A = W4.boats?.arthur; if (!A) return null;
  const p = A.pos, near = (up, az = 0.95, dist = 1.35) => { const a = A.yaw + az; return { pos: V(p.x + Math.sin(a) * dist, p.y + up, p.z + Math.cos(a) * dist), look: V(p.x, p.y + 0.2, p.z), fov: 34 }; };
  const s = (id) => () => { A.setSail(angle(id)); return { ...near(0.75), undo: all(() => A.setSail(angle(sail)), hide(g.hero.rig.root, g.hero.shadow)) }; };
  return {
    tight: s('tight'), half: s('half'), free: s('free'),
    // (the weight under it: the boat held up out of the water)
    keel: () => { const q = { ...p }, yaw = A.yaw; A.setKeel(true); A.setAt(q.x, q.y + 0.42, q.z, yaw); const S = near(0.02, 0.6, 1.25); S.look.y = p.y + 0.12; return { ...S, fresh: true, undo: all(() => { A.setAt(q.x, q.y, q.z, yaw); A.setKeel(keel); }, hide(g.hero.rig.root, g.hero.shadow)) }; },
  };
}
export function raceShots(g) {
  const B = W4.boats, P = W4.pond; if (!B || !P) return null;
  return { yes: () => {
    const L = B.lulu, A = B.arthur, l = { ...L.pos }, a = { ...A.pos }, ls = L.sail, ly = L.yaw, ay = A.yaw, vis = L.group.visible;
    L.visible(true); L.setSail(0.6); L.setAt(P.x - 0.05, P.y, P.z - 0.3, 0.15, 0.12); A.setAt(P.x + 0.1, P.y, P.z + 0.3, 0.15, 0.12);
    return { pos: V(P.x + 1.75, P.y + 0.62, P.z + 1.35), look: V(P.x, P.y + 0.16, P.z), fov: 36, fresh: true, undo: all(() => { L.setSail(ls); L.setAt(l.x, l.y, l.z, ly); L.visible(vis); A.setAt(a.x, a.y, a.z, ay); }, hide(g.hero.rig.root, g.hero.shadow)) };
  } };
}
// the masthead lamp's three answers, drawn as they are seen: long and short lights over dark water
export function lampShots() {
  const pat = (p) => () => own((c) => {
    const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#141a3a'); s.addColorStop(0.62, '#2a3560'); s.addColorStop(0.63, '#101a34'); s.addColorStop(1, '#0a1022'); c.fillStyle = s; c.fillRect(0, 0, W, H);
    const w = { L: 210, S: 62 }, gap = 44, tot = [...p].reduce((n, k) => n + w[k], 0) + gap * 2; let x = (W - tot) / 2;
    for (const k of p) {
      const y = 128, h = 62; c.save(); c.shadowColor = '#ffc860'; c.shadowBlur = 46; c.fillStyle = '#ffe9b0'; c.beginPath(); c.roundRect(x, y, w[k], h, 31); c.fill(); c.fill(); c.restore();
      for (let i = 0; i < 4; i++) { c.fillStyle = `rgba(255,214,130,${0.34 - i * 0.075})`; c.fillRect(x + 8 + i * 6, 250 + i * 22, w[k] - 16 - i * 12, 7); }
      x += w[k] + gap;
    }
  });
  return { LSS: pat('LSS'), SLS: pat('SLS'), SSL: pat('SSL') };
}

// ---------------------------------------------------------------- Odile's counter: the crate or the letters; where the sack goes
function envelope(c, x, y, w, rot, lines, stamp) {
  const h = w * 0.6; c.save(); c.translate(x, y); c.rotate(rot);
  c.shadowColor = 'rgba(0,0,0,0.5)'; c.shadowBlur = 18; c.shadowOffsetY = 7; c.fillStyle = '#efe4cc'; c.fillRect(-w / 2, -h / 2, w, h); c.shadowColor = 'transparent';
  c.strokeStyle = 'rgba(90,70,40,0.35)'; c.lineWidth = 2; c.strokeRect(-w / 2 + 5, -h / 2 + 5, w - 10, h - 10);
  const sw = w * 0.19; c.fillStyle = '#fbf6ea'; c.fillRect(w / 2 - sw - 18, -h / 2 + 18, sw, sw * 1.15); c.fillStyle = stamp; c.fillRect(w / 2 - sw - 12, -h / 2 + 24, sw - 12, sw * 1.15 - 12);
  c.strokeStyle = 'rgba(40,40,70,0.55)'; c.lineWidth = 3; for (const r of [sw * 0.42, sw * 0.6]) { c.beginPath(); c.arc(w / 2 - sw - 22, -h / 2 + sw * 0.85, r, 0, 7); c.stroke(); }
  c.fillStyle = '#2a2a48'; c.textAlign = 'center'; c.textBaseline = 'middle';
  lines.forEach((s, i) => { let n = i ? w * 0.072 : w * 0.115; do c.font = `${i ? '' : 'bold '}${n}px Inter, sans-serif`; while (c.measureText(s).width > w * 0.84 && (n -= 1) > 9); c.fillText(s, 0, h * 0.12 + i * h * 0.2); });
  c.restore();
}
const desk = (c) => { const s = c.createLinearGradient(0, 0, 0, H); s.addColorStop(0, '#7a5434'); s.addColorStop(1, '#4e3420'); c.fillStyle = s; c.fillRect(0, 0, W, H); c.strokeStyle = 'rgba(30,16,6,0.35)'; c.lineWidth = 3; for (let y = 62; y < H; y += 74) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y - 8); c.stroke(); } };
export function letterShots() {
  const to = (key, stamp, rot) => () => own((c) => { desk(c); const s = t(key).split(/,\s*/); envelope(c, W / 2, H / 2, 470, rot, s, stamp); });
  return { kn: to('w4l_m_kn', '#3a8a6a', -0.04), zee: to('w4l_m_zee', '#c8602a', 0.03), otr: to('w4l_m_otr', '#7a4ab0', -0.02) };
}
export function odileShots(g, n) {
  if (!n?.present) return null;
  return { crate: crateWith(g, n, 'shut'), letters: () => own((c) => { desk(c); envelope(c, 215, 150, 300, -0.22, ['~~~~~~', '~~~~'], '#c8602a'); envelope(c, 420, 170, 300, 0.16, ['~~~~~', '~~~~~~'], '#7a4ab0'); envelope(c, 320, 225, 320, -0.03, ['~~~~~~~', '~~~~'], '#3a8a6a'); }) };
}

// ---------------------------------------------------------------- a crate held up before the lens, open, with what he says is in it
const mat = (c, o = {}) => new THREE.MeshStandardMaterial({ color: c, roughness: 0.75, emissive: c, emissiveIntensity: 0.16, ...o });
function crate(kind) {
  const G = new THREE.Group(), put = (geo, m, x, y, z, rx = 0, ry = 0, rz = 0) => { const q = new THREE.Mesh(geo, m); q.position.set(x, y, z); q.rotation.set(rx, ry, rz); G.add(q); return q; }, box = (w, h, d) => new THREE.BoxGeometry(w, h, d), cyl = (a, b, h, n = 14) => new THREE.CylinderGeometry(a, b, h, n);
  const wood = mat('#a87c4c'), dark = mat('#6e4a2a'), inside = mat('#3a2616');
  for (const s of [-1, 1]) { for (let i = 0; i < 3; i++) { put(box(1, 0.15, 0.04), wood, 0, 0.09 + i * 0.165, s * 0.34); put(box(0.04, 0.15, 0.68), wood, s * 0.5, 0.09 + i * 0.165, 0); } for (const x of [-0.46, 0.46]) put(box(0.08, 0.52, 0.03), dark, x, 0.26, s * 0.37); }
  put(box(0.98, 0.03, 0.66), inside, 0, 0.03, 0);
  if (kind === 'shut') { for (let i = 0; i < 4; i++) put(box(1.06, 0.04, 0.17), i % 2 ? wood : mat('#9a7044'), 0, 0.54, -0.27 + i * 0.18); put(box(0.08, 0.03, 0.72), dark, -0.36, 0.575, 0); put(box(0.08, 0.03, 0.72), dark, 0.36, 0.575, 0); }
  else put(box(1.02, 0.6, 0.04), wood, 0, 0.72, -0.44, -0.35);   // (the lid, up behind)
  if (kind === 'drill') { const st = mat('#9aa4ae', { metalness: 0.55, roughness: 0.35 }), br = mat('#c8963a', { metalness: 0.5 }); for (const [x, z, r] of [[-0.3, -0.05, 0.15], [0.02, 0.06, -0.2], [0.32, -0.08, 0.1]]) { put(new THREE.ConeGeometry(0.12, 0.42, 8), st, x, 0.68, z, 0, 0, r); put(cyl(0.13, 0.13, 0.1, 8), br, x, 0.43, z, 0, 0, r); for (let k = 0; k < 3; k++) put(new THREE.TorusGeometry(0.115 - k * 0.028, 0.016, 5, 14), br, x - Math.sin(r) * (0.02 + k * 0.1), 0.55 + k * 0.1, z, Math.PI / 2, r, 0); } }
  if (kind === 'blank') { for (const [x, y, c] of [[-0.24, 0.46, '#c8584a'], [-0.24, 0.6, '#4a78b8'], [-0.24, 0.74, '#e0c078']]) { put(box(0.44, 0.13, 0.5), mat(c, { roughness: 1 }), x, y, 0); put(box(0.445, 0.02, 0.505), mat('#f2ead6', { roughness: 1 }), x, y + 0.02, 0); } const w = mat('#8a5c34'), i = mat('#4a5058', { metalness: 0.5 }); put(cyl(0.17, 0.17, 0.5), w, 0.25, 0.58, 0); put(cyl(0.185, 0.185, 0.24), w, 0.25, 0.58, 0); for (const d of [-0.17, 0.17]) put(cyl(0.186, 0.186, 0.035), i, 0.25, 0.58 + d, 0); }
  if (kind === 'oil') { const b = mat('#d8a23a', { metalness: 0.55, roughness: 0.35 }), gl = mat('#ffe9a8', { emissive: '#ffc860', emissiveIntensity: 0.9 }), rp = mat('#d8c090', { roughness: 1 }); for (const x of [-0.32, -0.05]) { put(cyl(0.1, 0.13, 0.16), b, x, 0.5, 0); put(cyl(0.075, 0.085, 0.22), gl, x, 0.68, 0); put(new THREE.ConeGeometry(0.11, 0.09, 14), b, x, 0.83, 0); put(new THREE.TorusGeometry(0.09, 0.012, 5, 16, Math.PI), b, x, 0.86, 0); } for (let k = 0; k < 4; k++) put(new THREE.TorusGeometry(0.15, 0.035, 7, 20), rp, 0.29, 0.46 + k * 0.062, 0, Math.PI / 2 + (k % 2 ? 0.06 : -0.05)); }
  return G;
}
const crateWith = (g, n, kind) => () => {
  const p = chest(n), u = hide(g.hero.rig.root, g.hero.shadow), S = from(g, p, { az: n.angle, dist: 2.6, up: 0.1, fov: 36 }), C = crate(kind);
  const f = V(0, 0, 0).subVectors(S.look, S.pos).normalize();
  C.scale.setScalar(0.34); C.position.copy(S.pos).addScaledVector(f, 0.95); C.position.y -= 0.24; C.rotation.set(0.32, Math.atan2(-f.x, -f.z) - 0.42, 0, 'YXZ');
  g.scene.add(C); C.updateMatrixWorld(true);
  return { ...S, undo: all(() => { g.scene.remove(C); C.traverse((o) => { o.geometry?.dispose(); o.material?.dispose?.(); }); }, u) };
};
export const crateShots = (g, n) => (n?.present ? { drill: crateWith(g, n, 'drill'), blank: crateWith(g, n, 'blank'), oil: crateWith(g, n, 'oil') } : null);

// ---------------------------------------------------------------- the harbour's lift: the crate where the lever would put it
export function liftShots(g, U, up) {
  const B = W7.lift; if (!B) return null;
  const now = up ? U.up : U.rest, s = (u) => () => {
    B.L.pose(u, true); const p = B.crateA(), c = B.ctrl, a = Math.atan2(c.x - p.x, c.z - p.z), m = V((p.x + c.x) / 2, p.y + 0.35, (p.z + c.z) / 2);
    return { ...from(g, m, { az: a + 1.1, dist: 5.2, up: 1.2, fov: 40, r: 0.1 }), undo: all(folk(g, m, 9), () => B.L.pose(now, true)) };
  };
  return { hoist: s(U.up), swing: s(U.pier), back: s(U.rest) };
}
export function leverShots(g) {
  const S = W7.store; if (!S) return null;
  const at = S.leverAt, D = S.shutterAt, m = V((at.x + D.x) / 2, 1.15, (at.z + D.z) / 2), view = () => from(g, m, { az: Math.PI / 2 - 0.25, dist: 3.4, up: 0.75, fov: 42, r: 0.1 }), h = () => hide(g.hero.rig.root, g.hero.shadow);
  return {
    out: () => { S.setShutter(1); S.setLever(1); S.setBales('out'); return { ...view(), undo: all(() => { S.setShutter(0); S.setLever(0); S.setBales('back'); }, h()) }; },
    in: () => { S.setLever(-1); return { ...view(), undo: all(() => S.setLever(0), h()) }; },
  };
}

// ---------------------------------------------------------------- Lumi: whose fault, or what she needs
export function lumiShots(g, n, dallan) {
  const Sh = W7.shade; if (!n?.present || !Sh) return null;
  const who = dallan?.present && dallan.rig ? dallan : n;
  return {
    pay: () => ({ ...from(g, chest(who), { az: who.angle + 0.3, dist: 2.5, up: 0.1, fov: 34 }), undo: hide(g.hero.rig.root, g.hero.shadow) }),
    // (she herself at her loom, the torn shade's cloth out of the picture: from every side it lay over her face; Dallan is the other answer)
    need: () => { const p = chest(n), k = Sh.hook; return { ...from(g, V(p.x + (k.x - p.x) * 0.15, p.y + 0.3, p.z + (k.z - p.z) * 0.15), { az: n.angle + 0.3, dist: 2.7, up: 0.4, fov: 38, r: 0.05 }), undo: hide(Sh.group, g.hero.rig.root, g.hero.shadow, ...(who !== n ? [who.rig.root, who.shadow] : [])) }; },
  };
}
