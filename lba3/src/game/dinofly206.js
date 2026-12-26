// DINOFLY-206 (VEHICLES-191 stage 2, item 4; the design agreed with the user on 29.11, VEHICLES-191.md §7;
// docs/lba-maturity/DINOFLY-206.md): the Dino-Fly's played flight between Twinsun's perches. Built OFF: ?dinofly206=1
// turns it on; without it (or ?dinofly206=old) nothing here is built or asked. Making it the default is DF206's line.
//
// The flight, from a perch to another perch in another region (never anywhere else: no gate is skipped):
//   take-off   in the real place: the Dino-Fly (a copy of his model, Twinsen on his back) beats up off the perch (2.4 s)
//   the sky    under a short black the areas are hidden and the sky between the islands is shown: open sea, the hour's and
//              the weather's own light, clouds, the cloud flowers, the warm air rising over the sea, the islands far off
//              (the destination with its landing circle and a beam over it; on the long way Desert Island passes by, Bald
//              Mountain's X lid on its mesa). Chase camera behind him. Steer left/right (the move keys / left stick),
//              up beats the wings and climbs (spends the wing strength), no input glides (saves it), down dives (faster,
//              saves it). Warm air lifts for free and refills it. Out of strength he cannot climb: he glides down to a
//              floor over the sea (never a fall, never the water) and is steered onto the next warm air. Near the end he is
//              steered into the destination's circle whatever the player does: he always lands there.
//   arrival    under the scene change (Game.startTransition, as every journey) he is moved to the destination perch's
//              landing and the save is made there; the Dino-Fly comes down onto the perch, Twinsen steps off, the score
//              card shows (cloud flowers caught, the best on this way, the prize), the Dino-Fly flies home (or, in the
//              garden, lies down where he naps).
//   hold E     (the pad's A: the films' own skip) skips the played part into the arrival film, which can be skipped too.
// Exits (the player never stuck, never saved in the air): Twinsen's own position stays on the take-off perch until the
// scene change moves him, so an autosave, Save & quit or a reload during the flight puts him on the take-off perch. The
// flight is a cinematic (game.cine): the pause menu holds it, a manual save is refused, Quit does not save. Everything
// it changed (the areas hidden, the sky, the garden Dino-Fly, its strip) is put back in one place (restore) before the
// scene change starts; an area that fails to load leaves him on the take-off perch.
//
// Cost: the sky is built when a flight starts and freed when it ends; the islands are one merged mesh, the clouds, the
// cloud flowers and the warm air one instanced mesh each, on the shared vertex-colour material (kit.js VC) where they
// can be. Nothing allocates per frame.
//
// The model hook (ORDER-94: the harness and the flight animations come later from Blender): FLYER below is the one place
// that builds the Dino-Fly for the flight and poses him; swap its body to use the new model and clips.
//
// CONTRACT
//   DF206                      the switch (read once)
//   PERCHES                    [{ id, region, name, spot {x, z, a}, landing {x, z, a}, post {x, z} | null, off }]
//   pairOf(a, b)               the way's key ('citadel-desert', …): its best score and prize flags
//   startFlight(game, from, to, { onLand, first })   the whole flight (take-off, sky, scene change, arrival)
//   FLIGHT                     { last, n } for tests: the last flight's record
import * as THREE from 'three';
import { Cinematic } from '../engine/cinematic.js';
import { dinoflyModel, dinoflyPose, dinoflyHarnessed } from './dinofly.js';
import { VC, pm } from './kit.js';
import { t } from './i18n.js';
import './text/dinofly206.js';
import { POLY_RETRY, jsonRetry } from './fetchretry.js';

const Q = (() => { try { return new URLSearchParams(globalThis.location?.search || '').get('dinofly206') || ''; } catch { return ''; } })();
export const DF206 = Q !== 'old' && Q !== '0';   // (the user approved 30.11: the default; ?dinofly206=old the game before)
// ORDER-106: the flight's Dino-Fly in Baldino's harness (dinofly.js dinoflyHarnessed); ?ride106=old: in LBA2's tack as before.
// (the harness's model, 96 KB, fetched with this module when the flights are on)
const RIDE106 = (() => { try { const v = new URLSearchParams(globalThis.location?.search || '').get('ride106') || ''; return v !== 'old' && v !== '0'; } catch { return true; } })();
let HARNESS = null;
// (POLY-RETRY, row 356: asked for again if its request fails (fetchretry.js); each flight builds its Dino-Fly afresh
//  (FLYER.build), so a file that comes late is worn from the next flight on. ?polyretry=old: one request)
if (DF206 && RIDE106 && typeof fetch === 'function') {
  if (POLY_RETRY) { const got = (j) => { if (j && !HARNESS) HARNESS = j; }; jsonRetry('assets/poly/dinofly_harness.json', { late: got }).then(got); }
  else fetch('assets/poly/dinofly_harness.json').then((r) => (r.ok ? r.json() : null)).then((j) => { HARNESS = j; }).catch(() => {});
}

const PI = Math.PI;
const $ = (s) => document.querySelector(s);
const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const smooth = (x) => { x = clamp(x, 0, 1); return x * x * (3 - 2 * x); };
const wrapA = (a) => a - 2 * PI * Math.floor((a + PI) / (2 * PI));

// ---------------------------------------------------------------- the perches (world metres)
// spot: where the Dino-Fly stands (a: his heading for the take-off, over open ground or sea); landing: where Twinsen
// steps off (and stands to call him: the prompt's place); post: a perch post beside the spot (the far perches).
//   citadel   the garden, where he naps (dinofly.js DINO_AT, the yard's west lawn): he takes off west, over the beach
//   desert    beside the glider field, south-east of its ring, clear of the glider: he takes off south, over the shore
//   hamalayi  beside the foothills' glider landing, east of the glider: he takes off south
//   principal Principal Island, later (the user): a data slot only, off
export const PERCHES = [
  { id: 'citadel', region: 'citadel', name: 'df_citadel', spot: { x: -53.7, z: 70.6, a: -PI / 2 - 0.25 }, landing: { x: -51.2, z: 69.0, a: -1.0 }, post: null, garden: true, view: { side: 1, dist: 7.5, up: 3.9 } },
  { id: 'desert', region: 'desert', name: 'df_desert', spot: { x: 3351, z: -42.4, a: PI }, landing: { x: 3348.2, z: -40.6, a: 2.2 }, post: { x: 3353.6, z: -42.2 }, view: { back: true, side: 1, dist: 11, up: 4.6 } },
  { id: 'hamalayi', region: 'hamalayi', name: 'df_hamalayi', spot: { x: 4321, z: 77, a: PI }, landing: { x: 4317.6, z: 80.2, a: 2.5 }, post: { x: 4323.8, z: 79.6 }, view: { back: true, side: 1, dist: 11, up: 4.6 } },
  { id: 'principal', region: 'principal', name: 'df_principal', spot: null, landing: null, post: null, off: true },
];
for (const p of PERCHES) if (p.landing) { p.at = { x: p.landing.x, z: p.landing.z }; p.r = 2.4; }
export const perch = (id) => PERCHES.find((p) => p.id === id) || null;
export const pairOf = (a, b) => [a, b].sort().join('-');

// ---------------------------------------------------------------- the ways (the sky's own metres)
// The sky is laid out along +x from the take-off (x 0) to the destination's circle (x L), far from every area (COURSE).
// Lengths at the cruise speed (18 m/s): about 95 s, 60 s and 110 s; the long way passes Desert Island halfway.
const COURSE = { x: 0, z: -7000 };
const WAYS = { 'citadel-desert': { L: 1700, mid: null }, 'desert-hamalayi': { L: 1100, mid: null }, 'citadel-hamalayi': { L: 2000, mid: 'desert' } };
const CRUISE = 18, V_MAX = 30, V_MIN = 13;
const FLOOR = 7, CEIL = 75;             // (metres over the sea: never lower, never higher)
const THERMAL_R = 12;                    // (the warm air's radius)
const FLOWER_R = 3.6;                    // (a flower is caught through its middle, within this of its heart)
const CIRCLE_R = 28;                     // (the landing circle: reached within this, he lands)
const CORRIDOR = 150;                    // (off the way by more, the wind turns him back)
const T_MAX = 170;                       // (a flight longer than this is flown home by the Dino-Fly)
// strength: spent climbing, kept gliding, refilled in the warm air (per second)
const S_CLIMB = 0.105, S_GLIDE = 0.03, S_DIVE = 0.045, S_WARM = 0.42;

// a small seeded random (the same sky for a way every time)
function rng(seed) { let s = 0; for (const c of seed) s = (s * 31 + c.charCodeAt(0)) >>> 0; return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }

// ---------------------------------------------------------------- geometry helpers (built once per flight, merged)
const _m4 = new THREE.Matrix4(), _q = new THREE.Quaternion(), _e = new THREE.Euler(), _v = new THREE.Vector3(), _s = new THREE.Vector3(), _c = new THREE.Color();
// parts: [geometry, x, y, z, ry, sx, sy, sz, colour(y) → THREE.Color | string]; vertex-coloured, one geometry; flat-shaded,
// or (smooth) with each part's own normals (the clouds' and the flowers' round puffs)
const _n3 = new THREE.Matrix3(), _nv = new THREE.Vector3();
function merge(parts, { smooth: soft = false } = {}) {
  let n = 0; const flat = parts.map((p) => { const g = p[0].index ? p[0].toNonIndexed() : p[0].clone(); n += g.attributes.position.count; return g; });
  const pos = new Float32Array(n * 3), col = new Float32Array(n * 3), nrm = soft ? new Float32Array(n * 3) : null;
  let o = 0;
  parts.forEach((p, i) => {
    const g = flat[i], P = g.attributes.position, N = g.attributes.normal, [, x, y, z, ry = 0, sx = 1, sy = 1, sz = 1, colour] = p;
    _m4.compose(_v.set(x, y, z), _q.setFromEuler(_e.set(0, ry, 0)), _s.set(sx, sy, sz));
    if (soft) _n3.getNormalMatrix(_m4);
    for (let k = 0; k < P.count; k++) {
      _v.fromBufferAttribute(P, k).applyMatrix4(_m4);
      pos[o * 3] = _v.x; pos[o * 3 + 1] = _v.y; pos[o * 3 + 2] = _v.z;
      if (soft) { _nv.fromBufferAttribute(N, k).applyMatrix3(_n3).normalize(); nrm[o * 3] = _nv.x; nrm[o * 3 + 1] = _nv.y; nrm[o * 3 + 2] = _nv.z; }
      const cc = typeof colour === 'function' ? colour(_v.y, _v) : _c.set(colour || '#ffffff');
      col[o * 3] = cc.r; col[o * 3 + 1] = cc.g; col[o * 3 + 2] = cc.b; o++;
    }
    g.dispose();
  });
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  if (soft) geo.setAttribute('normal', new THREE.BufferAttribute(nrm, 3)); else geo.computeVertexNormals();
  geo.computeBoundingSphere();
  return geo;
}
const C = (hex) => new THREE.Color(hex);
const ramp = (stops) => { const cs = stops.map(([h, c]) => [h, C(c)]); const out = new THREE.Color(); return (y) => { let i = 0; while (i < cs.length - 2 && y > cs[i + 1][0]) i++; const [h0, c0] = cs[i], [h1, c1] = cs[i + 1]; return out.copy(c0).lerp(c1, clamp((y - h0) / (h1 - h0 || 1), 0, 1)); }; };
// a lumpy hill: a cone of rings, its radius wobbling
function hill(r, h, seg = 14, rings = 5, wob = 0.18, rnd = Math.random) {
  const pts = []; for (let i = 0; i <= rings; i++) { const k = i / rings; pts.push(new THREE.Vector2(r * (1 - k * k * 0.85) * (k < 1 ? 1 : 0.0001), h * Math.sin(k * PI / 2))); }
  const g = new THREE.LatheGeometry(pts, seg); const P = g.attributes.position;
  for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), y = P.getY(k); const a = Math.atan2(z, x), w = 1 + wob * Math.sin(a * 3 + rnd() * 0.3) * (1 - y / (h + 0.01) * 0.5); P.setX(k, x * w); P.setZ(k, z * w); }
  return g;
}
// a jagged peak: a cone of rings, its ridges pushed in and out
function peak(r, h, rnd) {
  const g = new THREE.ConeGeometry(r, h, 9, 4); g.translate(0, h / 2, 0); const P = g.attributes.position;
  for (let k = 0; k < P.count; k++) { const x = P.getX(k), z = P.getZ(k), y = P.getY(k); if (y > h - 0.01) continue; const a = Math.atan2(z, x), w = 1 + 0.22 * Math.sin(a * 4 + y * 0.05) + (rnd() - 0.5) * 0.12; P.setX(k, x * w); P.setZ(k, z * w); }
  return g;
}
// the islands far off: simple shapes in their own colours, read from a distance (not the regions themselves)
function islandParts(kind, cx, cz, rnd, out) {
  const sea = 0;
  if (kind === 'citadel') {
    out.push([new THREE.CylinderGeometry(150, 160, 4, 18), cx, sea + 1, cz, 0, 1, 1, 1, '#e3cf9a']);
    out.push([hill(135, 42, 16, 5, 0.16, rnd), cx, sea + 2, cz, 0.3, 1, 1, 1, ramp([[0, '#c9b07a'], [8, '#6f9a45'], [40, '#4f7f35']])]);
    out.push([hill(60, 26, 10, 4, 0.2, rnd), cx + 40, sea + 30, cz - 30, 0, 1, 1, 1, ramp([[30, '#5d8b3c'], [56, '#43702e']])]);
    // the lighthouse on the west point, the town's houses on the slope
    out.push([new THREE.CylinderGeometry(2.6, 3.4, 22, 10), cx - 128, sea + 13, cz + 30, 0, 1, 1, 1, '#f2efe6']);
    out.push([new THREE.ConeGeometry(3.4, 5, 10), cx - 128, sea + 26.5, cz + 30, 0, 1, 1, 1, '#c8463a']);
    for (let i = 0; i < 12; i++) { const a = rnd() * PI * 2, d = 30 + rnd() * 70, x = cx + Math.cos(a) * d, z = cz + Math.sin(a) * d, y = sea + 2 + 40 * Math.cos(Math.min(1, d / 135) * PI / 2) * 0.95; out.push([new THREE.BoxGeometry(7, 6, 6), x, y + 3, z, a, 1, 1, 1, '#f1e8d8']); out.push([new THREE.ConeGeometry(5.6, 4, 4), x, y + 8, z, a + PI / 4, 1, 1, 1, '#d9703a']); }
  } else if (kind === 'desert') {
    out.push([new THREE.CylinderGeometry(170, 180, 4, 20), cx, sea + 1, cz, 0, 1, 1, 1, '#e8d2a6']);
    out.push([hill(160, 10, 18, 4, 0.22, rnd), cx, sea + 2, cz, 0.2, 1, 1, 1, ramp([[0, '#e3c99a'], [10, '#d8b585']])]);
    // Bald Mountain: the flat-topped mesa, its X lid on top (one quarter broken: ESMERBASE-202)
    const mx = cx - 110, mz = cz + 90, top = 46;   // (on the near shore, beside the landing circle's way in)
    out.push([new THREE.CylinderGeometry(34, 46, top, 14), mx, sea + top / 2, mz, 0.4, 1, 1, 1, ramp([[0, '#c99a72'], [top * 0.6, '#b98962'], [top, '#d6b28c']])]);
    out.push([new THREE.CylinderGeometry(27, 27, 0.6, 14), mx, sea + top + 0.2, mz, 0, 1, 1, 1, '#a9adb8']);
    for (let i = 0; i < 4; i++) { if (i === 2) continue; const a = PI / 4 + i * PI / 2; out.push([new THREE.BoxGeometry(24, 1.0, 6.5), mx + Math.cos(a) * 12, sea + top + 0.75, mz - Math.sin(a) * 12, a, 1, 1, 1, '#1d2230']); }
    out.push([new THREE.CylinderGeometry(7, 7, 0.4, 8), mx + Math.cos(PI / 4 + PI) * 13, sea + top + 0.65, mz - Math.sin(PI / 4 + PI) * 13, 0, 1, 1, 1, '#14161c']);
    for (let i = 0; i < 6; i++) { const a = rnd() * PI * 2, d = 60 + rnd() * 80; out.push([hill(18, 7, 8, 3, 0.3, rnd), cx + Math.cos(a) * d, sea + 3, cz + Math.sin(a) * d, 0, 1, 1, 1, '#e0c393']); }
    return { mesa: { x: mx, y: sea + top, z: mz } };
  } else if (kind === 'hamalayi') {
    out.push([new THREE.CylinderGeometry(150, 165, 6, 18), cx, sea + 2, cz, 0, 1, 1, 1, '#8f9a7a']);
    const snow = ramp([[0, '#7b8a6a'], [30, '#8a8f93'], [70, '#a7adb3'], [95, '#f2f6fa']]);
    for (const [dx, dz, r, h] of [[10, 0, 80, 160], [-55, 40, 58, 120], [60, 50, 52, 105], [-30, -60, 48, 90], [70, -40, 44, 76]]) out.push([peak(r, h, rnd), cx + dx, sea + 4, cz + dz, rnd() * PI, 1, 1, 1, snow]);
  }
  return null;
}
// a cloud puff: four balls, white over a grey-blue base
function puffGeo() {
  const parts = [], g = new THREE.IcosahedronGeometry(1, 2), col = ramp([[-0.6, '#d3dce8'], [0.2, '#f4f7fb'], [1, '#ffffff']]);
  for (const [x, y, z, s] of [[0, 0, 0, 1], [1.1, -0.15, 0.2, 0.75], [-1.05, -0.2, -0.1, 0.8], [0.2, 0.45, 0.1, 0.7]]) parts.push([g, x, y, z, 0, s, s * 0.75, s, (yy) => col(yy)]);
  return merge(parts, { smooth: true });
}
// a cloud flower: eight puffy petals round a hole (flown through), a gold heart ring; the ring faces +x
function flowerGeo() {
  const parts = [], g = new THREE.IcosahedronGeometry(1, 1), petal = ramp([[-1, '#ffd6e6'], [0, '#fff3f8'], [1, '#ffffff']]);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; parts.push([g, 0, Math.sin(a) * 3.35, Math.cos(a) * 3.35, 0, 0.55, 1.05, 1.05, (y, v) => petal(Math.hypot(v.y, v.z) - 3.3)]); }
  parts.push([new THREE.TorusGeometry(2.45, 0.16, 6, 24).rotateY(PI / 2), 0, 0, 0, 0, 1, 1, 1, '#ffd84a']);
  return merge(parts, { smooth: true });
}
// the warm air: an open column (it shimmers upward) with a pale ring on the sea; the landing beam is one of them
function warmGeo() {
  const col = new THREE.CylinderGeometry(1, 1, 1, 16, 6, true); col.translate(0, 0.5, 0);
  // (its alpha: none at the sea, strong low down, fading to nothing at the top)
  const P = col.attributes.position, c = new Float32Array(P.count * 4);
  for (let k = 0; k < P.count; k++) { const y = P.getY(k), a = y < 0.12 ? y / 0.12 : 1 - (y - 0.12) / 0.88; c[k * 4] = c[k * 4 + 1] = c[k * 4 + 2] = 1; c[k * 4 + 3] = Math.max(0, a) * 0.9; }
  col.setAttribute('color', new THREE.BufferAttribute(c, 4));
  return col;
}
let STREAK = null;   // (the warm air's streaks: one small canvas, kept for the session)
function streakTex() {
  if (STREAK) return STREAK;
  const cv = document.createElement('canvas'); cv.width = 64; cv.height = 128; const x = cv.getContext('2d');
  // (streaks only, wrapping up and down: they scroll; the column's own fade at its foot and top is in its vertex alpha)
  x.fillStyle = 'rgba(255,255,255,0.12)'; x.fillRect(0, 0, 64, 128);
  for (let i = 0; i < 9; i++) { const y0 = (i * 37) % 128, a = 0.45 + (i % 3) * 0.2; x.fillStyle = `rgba(255,255,255,${a})`; x.fillRect(i * 7 + 1, y0, 3, 64); x.fillRect(i * 7 + 1, y0 - 128, 3, 64); }
  STREAK = new THREE.CanvasTexture(cv); STREAK.wrapS = STREAK.wrapT = THREE.RepeatWrapping; STREAK.colorSpace = THREE.SRGBColorSpace;
  return STREAK;
}

// ---------------------------------------------------------------- the sky of a way
// way: { L, mid }; from/to: perch ids. Returns the group (in world space at COURSE) and its parts' data.
function buildSky(from, to) {
  const key = pairOf(from, to), W = WAYS[key] || WAYS['citadel-desert'], L = W.L, rnd = rng(key);
  const group = new THREE.Group(); group.name = 'dfSky'; group.position.set(COURSE.x, 0, COURSE.z);
  const own = [];
  // the way's line: a gentle weave, straight at both ends
  const lineZ = (x) => { const k = smooth(x / 250) * smooth((L - x) / 300); return k * (55 * Math.sin(x / 190 + 0.7) + 25 * Math.sin(x / 83)); };
  const lineY = (x) => 24 + 12 * Math.sin(x / 140 + 1.3);
  // islands: where he comes from (behind the take-off), where he goes (its circle at x L + 40), Desert Island halfway on
  // the long way, off to the side
  const parts = [];
  islandParts(from, -170, 0, rnd, parts);
  const dest = { x: L + 40, z: 0 };
  const di = islandParts(to, L + 170, 0, rnd, parts);
  let mesa = di?.mesa || null;
  if (W.mid) { const mi = islandParts(W.mid, L * 0.52, 210, rnd, parts); mesa = mi?.mesa || mesa; }
  if (from === 'desert' && !mesa) mesa = null;
  // the landing circle on the destination's shore: a gold ring of stones on the island's ground there (read off the
  // island's own shape, once)
  const ground = (() => { const m = new THREE.Mesh(merge(parts), VC()), rc = new THREE.Raycaster(), out = []; for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; rc.set(_v.set(dest.x + Math.cos(a) * 16, 400, dest.z + Math.sin(a) * 16), _s.set(0, -1, 0)); out.push(rc.intersectObject(m, false)[0]?.point.y ?? 3); } m.geometry.dispose(); return out; })();
  for (let i = 0; i < 18; i++) { const a = (i / 18) * PI * 2; parts.push([new THREE.BoxGeometry(2.6, 1.2, 1.8), dest.x + Math.cos(a) * 16, ground[i] + 0.3, dest.z + Math.sin(a) * 16, -a, 1, 1, 1, '#ffd24a']); }
  const islandGeo = merge(parts); own.push(islandGeo);
  const islands = new THREE.Mesh(islandGeo, VC()); islands.name = 'dfIslands'; islands.matrixAutoUpdate = false; islands.updateMatrix(); group.add(islands);
  // the warm air: every 170–220 m beside the way, one in the first 120 m (the take-off's), and the landing beam
  const warm = [];
  for (let x = 110; x < L - 160; x += 170 + rnd() * 50) warm.push({ x, z: lineZ(x) + (rnd() < 0.5 ? -1 : 1) * (14 + rnd() * 14), r: THERMAL_R, h: 90 });
  const wgeo = warmGeo(); own.push(wgeo);
  const wmat = new THREE.MeshBasicMaterial({ map: streakTex(), vertexColors: true, color: '#ffc25c', transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide });
  wmat.map = streakTex().clone(); wmat.map.needsUpdate = true; wmat.map.repeat.set(3, 1); own.push(wmat, wmat.map);
  const warmMesh = new THREE.InstancedMesh(wgeo, wmat, warm.length + 1); warmMesh.name = 'dfWarm'; warmMesh.frustumCulled = false; warmMesh.renderOrder = 4;
  warm.forEach((w, i) => { _m4.compose(_v.set(w.x, 0, w.z), _q.identity(), _s.set(w.r, w.h, w.r)); warmMesh.setMatrixAt(i, _m4); });
  _m4.compose(_v.set(dest.x, 0, dest.z), _q.identity(), _s.set(4, 220, 4)); warmMesh.setMatrixAt(warm.length, _m4);   // (the landing beam)
  warmMesh.instanceMatrix.needsUpdate = true; group.add(warmMesh);
  // the cloud flowers: strings of three along the way, high after the warm air, low in between; some in a cloud
  const flowers = [], clouds = [];
  for (let x = 150, k = 0; x < L - 120; x += 135 + rnd() * 30, k++) {
    const nearWarm = warm.some((w) => Math.abs(w.x - x) < 70), hi = nearWarm || k % 3 === 1;
    for (let j = 0; j < 3; j++) {
      const fx = x + j * 16, y = clamp(hi ? lineY(fx) + 14 + j * 3 : lineY(fx) - 8 - j * 2, FLOOR + 5, CEIL - 10), z = lineZ(fx), z2 = lineZ(fx + 1);
      flowers.push({ x: fx, y, z, yaw: Math.atan2(z2 - z, 1), caught: false, t: 0, s: 1 });
    }
    if (hi) clouds.push({ x: x + 22, y: flowers[flowers.length - 2].y - 9, z: lineZ(x + 16) + (rnd() < 0.5 ? -1 : 1) * 13, s: 8 + rnd() * 3 });   // (the cloud they grow from: under and beside them, never over them)
  }
  for (let i = 0; i < 46; i++) { const x = -150 + rnd() * (L + 300), side = rnd() < 0.5 ? -1 : 1; clouds.push({ x, y: 34 + rnd() * 42, z: lineZ(x) + side * (30 + rnd() * 200), s: 8 + rnd() * 10 }); }
  const fgeo = flowerGeo(); own.push(fgeo);
  const fmat = pm('#ffffff', 0.7, { vertexColors: true, emissive: '#ffe4ef', emissiveIntensity: 0.4 });   // (the shared vertex-colour program; only its uniforms differ)
  const flowerMesh = new THREE.InstancedMesh(fgeo, fmat, flowers.length); flowerMesh.name = 'dfFlowers'; flowerMesh.frustumCulled = false;
  const pgeo = puffGeo(); own.push(pgeo);
  const cloudMesh = new THREE.InstancedMesh(pgeo, pm('#ffffff', 0.95, { vertexColors: true, emissive: '#e6edf5', emissiveIntensity: 0.5 }), clouds.length); cloudMesh.name = 'dfClouds'; cloudMesh.frustumCulled = false;
  clouds.forEach((c, i) => { _m4.compose(_v.set(c.x, c.y, c.z), _q.setFromEuler(_e.set(0, c.x * 0.37, 0)), _s.set(c.s, c.s, c.s)); cloudMesh.setMatrixAt(i, _m4); });
  cloudMesh.instanceMatrix.needsUpdate = true;
  group.add(flowerMesh, cloudMesh);
  const setFlower = (i) => { const f = flowers[i]; _m4.compose(_v.set(f.x, f.y, f.z), _q.setFromEuler(_e.set(f.t * 3, -f.yaw, 0)), _s.setScalar(Math.max(0.001, f.s * 1.2))); flowerMesh.setMatrixAt(i, _m4); };
  flowers.forEach((f, i) => setFlower(i)); flowerMesh.instanceMatrix.needsUpdate = true;
  return {
    group, L, key, dest, warm, flowers, clouds, mesa, ox: COURSE.x, oz: COURSE.z, lineZ, lineY, setFlower, flowerMesh, wmat,
    dispose() { group.parent?.remove(group); warmMesh.dispose(); flowerMesh.dispose(); cloudMesh.dispose(); for (const o of own) o.dispose?.(); own.length = 0; },
  };
}

// ---------------------------------------------------------------- FLYER: the Dino-Fly for the flight (the model hook)
// ORDER-94 delivers the harness and the flight clips; until then the existing model (dinofly.js) with poses set here.
// fly(M, flapPhase, beat 0…1, bank, pitch): wings out in the glide, beating by `beat`; legs tucked back; neck forward.
const DEG = PI / 180;
const _qa = new THREE.Quaternion(), _eq = new THREE.Euler(0, 0, 0, 'XZY');
function setQ(b, x, y, z, mirror) { if (b) b.quaternion.setFromEuler(_eq.set(x * DEG, (mirror ? -y : y) * DEG, (mirror ? -z : z) * DEG, 'XZY')); }
// (the bones a pose sets, looked up once per model: nothing is built a frame)
function rigOf(M) {
  if (M.fl) return M.fl;
  const B = M.bones, side = (s) => ({ m: s === 'R', w0: B['wing0' + s], w1: B['wing1' + s], w2: B['wing2' + s], th: B['thigh' + s], sh: B['shin' + s], ft: B['foot' + s] });
  return (M.fl = { list: Object.values(B).filter((b) => b.name !== 'root'), sides: [side('L'), side('R')] });
}
export const FLYER = {
  build() {
    const H = RIDE106 ? dinoflyHarnessed(HARNESS) : null, M = H || dinoflyModel(); if (!M) return null;
    M.harness = !!H;   // (for tests: the flight's copy wears the harness)
    const root = new THREE.Group(); root.name = 'dfFlyer'; root.add(M.mesh);
    M.mesh.frustumCulled = false;
    root.userData.M = M;
    return root;
  },
  // the flight pose (bones absolute; the rest pose is the model's wings-out stance)
  fly(M, ph, beat, bank, pitch, legs = 1) {
    const B = M.bones, R = rigOf(M);
    for (let i = 0; i < R.list.length; i++) R.list[i].quaternion.identity();
    B.body.position.copy(B.body.userData.rest);
    B.body.scale.set(1, 1, 1);
    setQ(B.body, -pitch * 0.6, 0, -bank * 0.2);
    const w = Math.sin(ph), w1 = Math.sin(ph - 0.7), w2 = Math.sin(ph - 1.3);
    for (let i = 0; i < 2; i++) {
      const S = R.sides[i], m = S.m;
      setQ(S.w0, 4 * beat * w, -6 + 8 * beat * Math.cos(ph), 6 + 34 * beat * w, m);
      setQ(S.w1, 0, 4, -4 + 16 * beat * w1, m);
      setQ(S.w2, 0, 6, -3 + 12 * beat * w2, m);
      setQ(S.th, 72 * legs, 0, 4, m); setQ(S.sh, -28 * legs, 0, 0, m); setQ(S.ft, 30 * legs, 0, 0, m);
    }
    setQ(B.neck0, 34, 0, 0); setQ(B.neck1, 14, bank * 6, 0); setQ(B.neck2, -6, bank * 6, 0); setQ(B.head, -30 + pitch * 10, 0, 0);
    setQ(B.tail0, -10, 0, 0); setQ(B.tail1, 4 + 3 * w, bank * -8, 0); setQ(B.tail2, 6, bank * -8, 0);
    for (const e of M.eyes) e.scale.y = 1;
  },
  // Twinsen's seat on his back, in the model's frame (between the wing roots, astride)
  seat: new THREE.Vector3(0, 0.42, 0.05),
  anim: 'sit',
};
const _bq = [];   // (a bone pose kept for a blend: no allocation a frame)
function blendToGarden(M, k) {
  const list = M.list || (M.list = Object.values(M.bones));
  for (let i = 0; i < list.length; i++) (_bq[i] ??= new THREE.Quaternion()).copy(list[i].quaternion);
  const by = M.bones.body.position.y;
  dinoflyPose(M, 1, 0, 0, 0.12, 0);   // (the garden's own pose: lying, awake, looking ahead)
  for (let i = 0; i < list.length; i++) { _qa.copy(list[i].quaternion); list[i].quaternion.copy(_bq[i]).slerp(_qa, k); }
  M.bones.body.position.y = by + (M.bones.body.position.y - by) * k;
  const sc = M.bones.body.scale; sc.set(1 + (sc.x - 1) * k, 1 + (sc.y - 1) * k, 1);
}

// ---------------------------------------------------------------- the flight's strip (DOM): wings, flowers, hint, captions
function strip() {
  const el = document.createElement('div'); el.id = 'df-hud';
  el.style.cssText = 'position:absolute;left:50%;bottom:max(5vh,28px);transform:translateX(-50%);display:flex;flex-direction:column;align-items:center;gap:8px;'
    + 'color:#fff8ea;font:700 15px/1.2 system-ui,sans-serif;text-shadow:0 1px 3px rgba(0,0,0,.85);pointer-events:none;z-index:30;transition:opacity .4s;opacity:0';
  if (!document.getElementById('df-style')) { const st = document.createElement('style'); st.id = 'df-style'; st.textContent = '@keyframes dfpulse{50%{opacity:.35}}.df-empty{animation:dfpulse .7s infinite}'; document.head.appendChild(st); }
  el.innerHTML = '<div class="df-cap" style="font-size:18px;opacity:0;transition:opacity .6s;min-height:22px"></div>'
    + '<div style="display:flex;align-items:center;gap:14px">'
    + '<span class="df-wl" style="font-size:13px;letter-spacing:.06em;text-transform:uppercase;opacity:.9"></span>'
    + '<div style="width:170px;height:11px;border-radius:6px;background:rgba(20,30,40,.55);box-shadow:0 0 0 2px rgba(255,248,234,.65);overflow:hidden"><i class="df-bar" style="display:block;height:100%;width:100%;background:linear-gradient(90deg,#f6b73c,#ffe48a);border-radius:6px"></i></div>'
    + '<span style="display:flex;align-items:center;gap:6px"><svg width="20" height="20" viewBox="-10 -10 20 20" aria-hidden="true">'
    + [0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${(Math.sin(i * 1.0472) * 5.2).toFixed(2)}" cy="${(Math.cos(i * 1.0472) * 5.2).toFixed(2)}" r="3.6" fill="#fff0f6"/>`).join('')
    + '<circle r="2.8" fill="#ffd84a"/></svg><b class="df-n"></b></span></div>'
    + '<div class="df-hint" style="font-size:13px;font-weight:600;opacity:.92;transition:opacity .8s"></div>';
  ($('#cine') || document.body).appendChild(el);
  return { el, bar: el.querySelector('.df-bar'), n: el.querySelector('.df-n'), hint: el.querySelector('.df-hint'), cap: el.querySelector('.df-cap'), wl: el.querySelector('.df-wl') };
}
function card(lines) {
  const el = document.createElement('div'); el.id = 'df-card';
  el.style.cssText = 'position:absolute;left:50%;top:22%;transform:translateX(-50%);padding:14px 26px;border-radius:10px;background:rgba(18,30,44,.78);'
    + 'box-shadow:0 0 0 2px rgba(255,216,74,.7);color:#fff8ea;font:600 17px/1.5 system-ui,sans-serif;text-align:center;pointer-events:none;z-index:30;opacity:0;transition:opacity .5s';
  el.innerHTML = `<div style="font-size:22px;font-weight:800;color:#ffd84a;margin-bottom:4px">${t('df_card')}</div>` + lines.map((l) => `<div>${l}</div>`).join('');
  ($('#cine') || document.body).appendChild(el);
  requestAnimationFrame(() => { el.style.opacity = '1'; });
  return el;
}

// ---------------------------------------------------------------- the runner: a cinematic with a synchronous start
// (as travelfilm.js Film: the scene is built at once, the tests step the game in one go). The skip prompt shows only while
// the skip key is held or for the first seconds, not whenever a key is down (the flight is played with the keys).
class Played extends Cinematic {
  start() {
    const g = this.game;
    this.state = 'prep';
    g.cine = this; g.camRig.cine = true; g.camRig.override = null;
    if (g.hero.rig.silhouette) g.hero.rig.silhouette.visible = false;
    g.setState('cinematicEnd');
    g.hud.show(false);
    document.body.classList.add('cine-on');
    $('#touch')?.classList.add('hidden');
    $('#fade').classList.remove('quick');
    $('#fade').classList.add('on', 'instant');
    this.ui(true);
    try { this.def.prepare?.(this); } catch (e) { console.error('dino-fly flight prepare failed', e); }
    this.state = 'run';
    g.setState('cinematic');
    this.apply(0);
    const reveal = () => $('#fade').classList.remove('instant', 'on');
    requestAnimationFrame(reveal); setTimeout(reveal, 250);
  }
  skipInput(dt) {
    const inp = this.game.input, pad = inp.lastDevice === 'pad';
    const holding = inp.down('interact') || (pad && inp.down('action')) || this.pointerHold;
    this.hold = holding ? this.hold + dt : Math.max(0, this.hold - dt * 3);
    this.shown = (this.shown || 0) + dt;
    const el = $('#cine-skip');
    el.classList.toggle('show', this.hold > 0 || this.shown < 3);
    el.style.setProperty('--k', (this.hold / 0.9).toFixed(3));
    if (this.hold >= 0.9) this.skip();
  }
}

// ---------------------------------------------------------------- the record (tests)
export const FLIGHT = { n: 0, last: null, log: [] };

// the scene's children the sky hides (everything but the sky, the sea, the lights, the rain, the hero and the flight)
function hideAreas(g, keep) {
  const hidden = [];
  for (const o of g.scene.children) {
    if (!o.visible || keep.has(o) || o.isLight || o.isCamera) continue;
    let lit = false; o.traverse((c) => { if (c.isLight) lit = true; });
    if (lit) continue;   // (a group holding lights: kept, so no material needs another program for fewer lights)
    o.visible = false; hidden.push(o);
  }
  return hidden;
}

// ---------------------------------------------------------------- the flight
// from, to: perch ids (different regions). opts: { first (the chapter 10 beat's flight), onLand(rec) after the arrival,
// back in play (the prize, the flags, the save) }
export function startFlight(game, fromId, toId, opts = {}) {
  const g = game, from = perch(fromId), to = perch(toId);
  if (!DF206 || !from || !to || from.off || to.off || from.region === to.region || g.cine) return false;
  const flyer = FLYER.build();
  if (!flyer) return false;
  const M = flyer.userData.M, h = g.hero, env = g.env, input = g.input;
  FLIGHT.n++;
  const rec = { n: FLIGHT.n, from: fromId, to: toId, key: pairOf(fromId, toId), phase: 'takeoff', t: 0, caught: 0, total: 0, skipped: false, landed: false, minAlt: Infinity, maxAlt: 0, emptyT: 0, warmT: 0, seenX: false, inSkyT: 0, autoT: 0, done: false, arrived: false };
  FLIGHT.last = rec; FLIGHT.log.push(rec); if (FLIGHT.log.length > 20) FLIGHT.log.shift();
  let cineRef = {}, sky = null, hud = null, hidden = [], restored = false, gardenWas = null, castWas = null, fogWas = null, regionWas, interiorWas, indoorWas, waterWas, cloudsWas;
  const S = { pos: new THREE.Vector3(), yaw: 0, v: CRUISE, vy: 0, bank: 0, pitch: 0, s: 1, ph: 0, beat: 0, cam: new THREE.Vector3(), look: new THREE.Vector3(), camInit: false, fade: 0, outT: -1, capT: 0, hintT: 7 };
  const spot = from.spot, gy0 = g.physics.groundAt(spot.x, spot.z, h.pos.y + 3);
  const fw = new THREE.Vector3(Math.sin(spot.a), 0, Math.cos(spot.a)), rt = new THREE.Vector3(-fw.z, 0, fw.x);
  const shot = { pos: new THREE.Vector3(), look: new THREE.Vector3(), fov: 55 };
  const seatW = new THREE.Vector3(), seatQ = new THREE.Quaternion(), qYaw = new THREE.Quaternion(), qBank = new THREE.Quaternion(), qPitch = new THREE.Quaternion();
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0), AZ = new THREE.Vector3(0, 0, 1);
  // the flyer's pose in the world: at p, heading yaw, banked and pitched; Twinsen on his seat
  const place = (p, yaw, bank, pitch) => {
    flyer.position.copy(p);
    qYaw.setFromAxisAngle(AY, yaw); qPitch.setFromAxisAngle(AX, -pitch); qBank.setFromAxisAngle(AZ, bank);
    flyer.quaternion.copy(qYaw).multiply(qPitch).multiply(qBank);
    flyer.updateMatrixWorld(true);
    const body = M.bones.body; body.updateMatrixWorld(true);
    seatW.copy(FLYER.seat).applyMatrix4(body.matrixWorld);
    h.rig.root.position.copy(seatW); h.rig.root.quaternion.copy(flyer.quaternion);
  };
  const heroCast = (on) => {
    if (on) { if (castWas) for (const [o, c] of castWas) o.castShadow = c; castWas = null; return; }
    castWas = []; h.rig.root.traverse((o) => { if (o.isMesh) { castWas.push([o, o.castShadow]); o.castShadow = false; } });
  };
  // ---- the sky shown / everything put back (once, whatever way the flight ends)
  const showSky = () => {
    sky = buildSky(fromId, toId);
    rec.total = sky.flowers.length;
    g.scene.add(sky.group);
    const keep = new Set([sky.group, flyer, h.rig.root, env.clouds, env.water, env.rain, env.motes, env.hemi, env.sun, env.sun.target, g.particles?.mesh]);
    hidden = hideAreas(g, keep);
    if (h.shadow) h.shadow.visible = false;
    regionWas = env.region; interiorWas = env.interior; indoorWas = env.indoor; waterWas = env.water.visible; cloudsWas = env.clouds.visible;
    env.setInterior(false); env.setRegion(null);
    fogWas = env.fogRange.slice(); env.setFogRange(140, 760);
    M.mesh.castShadow = false; heroCast(false);
    S.pos.set(COURSE.x, 16, COURSE.z + 0); S.yaw = PI / 2; S.v = CRUISE; S.vy = 2; S.s = 1; S.camInit = false;
    rec.phase = 'sky'; rec.skyAt = rec.t; cineRef.sky = sky;
  };
  const restore = () => {
    if (restored) return; restored = true;
    try {
      for (const o of hidden) if (!o.visible) o.visible = true;
      hidden = [];
      if (sky) { if (regionWas !== undefined) { env.setRegion(regionWas); env.setInterior(!!interiorWas, indoorWas || null); env.water.visible = waterWas; env.clouds.visible = cloudsWas; } if (fogWas) env.setFogRange(fogWas[0], fogWas[1]); sky.dispose(); sky = null; cineRef.sky = null; }
      heroCast(true);
      if (gardenWas != null && g.world.dinofly) { g.world.dinofly.visible = gardenWas; gardenWas = null; }
      hud?.el.remove(); hud = null;
      flyer.parent?.remove(flyer);
      h.rig.root.quaternion.identity(); h.rig.root.position.copy(h.pos); h.rig.root.rotation.y = h.angle;
      h.rig.root.visible = true; if (h.shadow) h.shadow.visible = true;
      g.audio.endCue?.();
    } catch (e) { console.error('dino-fly flight restore failed', e); }
  };

  // ---- one step of the played flight (the sky's metres: local = S.pos − COURSE)
  const fly = (dt) => {
    const mv = input.move(), lx = S.pos.x - COURSE.x, lz = S.pos.z - COURSE.z;
    rec.inSkyT += dt;
    let steer = clamp(mv.x, -1, 1), up = clamp(mv.y, -1, 1);
    // the way's end: steered into the circle, whatever the input (he always lands there); a flight too long, too
    const toC = Math.atan2(sky.dest.x - lx, sky.dest.z - lz), dC = Math.hypot(sky.dest.x - lx, sky.dest.z - lz);
    let auto = clamp((lx - (sky.L - 260)) / 200, 0, 1);
    if (rec.inSkyT > T_MAX) auto = 1;
    // out of strength, low: toward the next warm air ahead (the player's own steering still counts, a little)
    let warmAt = null; for (const w of sky.warm) if (w.x > lx + 8) { warmAt = w; break; }
    // (tired: the bar ran empty; it stays so until the warm air has refilled a third of it, gliding refills it slowly)
    if (S.s <= 0.001) S.tired = true; else if (S.s > 0.33) S.tired = false;
    const tired = S.tired && warmAt;
    // off the way: the wind turns him back; never flown backwards
    const off = lz - sky.lineZ(clamp(lx, 0, sky.L));
    let assistYaw = null, assistK = 0;
    if (auto > 0) { assistYaw = toC; assistK = auto; }
    else if (tired) { assistYaw = Math.atan2(warmAt.x - lx, warmAt.z - lz); assistK = S.pos.y < FLOOR + 6 ? 0.75 : 0.4; }
    if (Math.abs(off) > CORRIDOR) { assistYaw = Math.atan2(80, -Math.sign(off) * 60); assistK = Math.max(assistK, clamp((Math.abs(off) - CORRIDOR) / 40, 0, 1)); }
    const back = wrapA(S.yaw - PI / 2);
    if (Math.abs(back) > 1.25) { assistYaw = PI / 2 + Math.sign(back) * 1.1; assistK = Math.max(assistK, clamp((Math.abs(back) - 1.25) / 0.4, 0, 1)); }
    if (assistK > 0) { steer *= 1 - assistK; S.yaw += clamp(wrapA(assistYaw - S.yaw), -1.6 * dt, 1.6 * dt) * assistK; rec.autoT += dt * assistK; }
    S.yaw -= steer * 1.05 * dt;
    S.bank = damp(S.bank, -steer * 0.55 + (assistK > 0 ? clamp(wrapA(assistYaw - S.yaw), -0.5, 0.5) * -0.6 * assistK : 0), 4, dt);
    // up and down: beat (climb, spending), glide, dive (faster); the warm air lifts and refills; the end brings him down
    let inWarm = false; for (const w of sky.warm) if (Math.hypot(w.x - lx, w.z - lz) < w.r) { inWarm = true; break; }
    if (auto > 0.6) up = clamp((22 - S.pos.y) / 10, -1, 0.6);
    let vyT, beatT;
    if (up > 0.15 && S.s > 0 && !S.tired) { vyT = 5.2 * up; beatT = 0.4 + 0.6 * up; S.s -= S_CLIMB * up * dt; S.v = damp(S.v, CRUISE - 3 * up, 0.6, dt); }
    else if (up > 0.15) { vyT = -0.5; beatT = 0.25; S.v = damp(S.v, CRUISE - 2, 0.6, dt); }
    else if (up < -0.15) { vyT = -7.5 * -up; beatT = 0; S.s += S_DIVE * dt; S.v = Math.min(V_MAX, S.v + 4.5 * -up * dt); }
    else { vyT = S.tired ? -2.0 : -1.1; beatT = 0.06; S.s += S_GLIDE * (S.tired ? 0.25 : 1) * dt; S.v = damp(S.v, CRUISE, 0.35, dt); }   // (tired wings sink faster, toward the warm air below)
    if (inWarm) { vyT += 4.6; S.s += S_WARM * dt; rec.warmT += dt; }
    S.s = clamp(S.s, 0, 1); if (S.s <= 0.001) rec.emptyT += dt;
    if (rec.emptyT > 0) { rec.lowAfter = Math.min(rec.lowAfter ?? 99, S.pos.y); if (inWarm) rec.warmAfter = (rec.warmAfter || 0) + dt; rec.refill = Math.max(rec.refill || 0, S.s); }
    S.vy = damp(S.vy, vyT, 2.6, dt);
    // never the water, never too high: a soft floor and ceiling
    if (S.pos.y < FLOOR + 3 && S.vy < 0) S.vy *= clamp((S.pos.y - FLOOR) / 3, 0, 1);
    if (S.pos.y > CEIL - 6 && S.vy > 0) S.vy *= clamp((CEIL - S.pos.y) / 6, 0, 1);
    S.v = clamp(S.v, V_MIN, V_MAX);
    const px = S.pos.x, pz = S.pos.z, py = S.pos.y;
    S.pos.x += Math.sin(S.yaw) * S.v * dt; S.pos.z += Math.cos(S.yaw) * S.v * dt; S.pos.y = clamp(S.pos.y + S.vy * dt, FLOOR, CEIL);
    rec.minAlt = Math.min(rec.minAlt, S.pos.y); rec.maxAlt = Math.max(rec.maxAlt, S.pos.y);
    S.pitch = damp(S.pitch, clamp(S.vy / 14, -0.5, 0.4), 4, dt);
    S.beat = damp(S.beat, beatT, 5, dt); S.ph += dt * (2.2 + 3.4 * S.beat);
    // the cloud flowers: caught through the heart (the segment of this step crossing the ring's plane near its middle)
    const F = sky.flowers;
    for (let i = 0; i < F.length; i++) {
      const f = F[i];
      if (f.caught) { if (f.s > 0) { f.t += dt; f.s = Math.max(0, 1 - f.t / 0.45) * (1 + f.t); sky.setFlower(i); sky.flowerMesh.instanceMatrix.needsUpdate = true; } continue; }
      const ax = px - COURSE.x - f.x, az = pz - COURSE.z - f.z, bx = S.pos.x - COURSE.x - f.x, bz = S.pos.z - COURSE.z - f.z;
      const tx = Math.cos(f.yaw), tz = Math.sin(f.yaw);   // (the ring's normal: along the way)
      const da = ax * tx + az * tz, db = bx * tx + bz * tz;
      if (Math.abs(bx) > 30 || da * db > 0 || (da === 0 && db === 0)) continue;
      const k = da / (da - db), cx = ax + (bx - ax) * k, cz = az + (bz - az) * k, cy = py + (S.pos.y - py) * k - f.y;
      const lat = Math.hypot(cx - tx * (cx * tx + cz * tz), cz - tz * (cx * tx + cz * tz));
      if (Math.hypot(lat, cy) < FLOWER_R) { f.caught = true; f.t = 0; rec.caught++; g.audio.play('pickMagic'); g.particles?.burst?.(S.pos.x, S.pos.y, S.pos.z, '#fff0f6', 14); }
    }
    // the X on Bald Mountain: seen from the air (near it, it ahead and below the camera)
    if (sky.mesa && !rec.seenX) {
      const mx = COURSE.x + sky.mesa.x, mz = COURSE.z + sky.mesa.z, d = Math.hypot(mx - S.pos.x, mz - S.pos.z);
      if (d < 260 && g.camera.position.y > sky.mesa.y + 4) { const cf = g.camera.getWorldDirection(_v), dx = mx - g.camera.position.x, dy = sky.mesa.y - g.camera.position.y, dz = mz - g.camera.position.z, dl = Math.hypot(dx, dy, dz); if ((cf.x * dx + cf.y * dy + cf.z * dz) / dl > 0.7) { rec.seenX = true; S.capT = 4; if (hud) hud.cap.textContent = t('df_seen_x'); } }
    }
    sky.wmat.map.offset.y -= dt * 0.35;
    // landed: in the circle (or past it)
    if (S.outT < 0 && (dC < CIRCLE_R || lx > sky.dest.x + 10)) { S.outT = 0; rec.landed = true; }
    // the strip
    if (hud) {
      // (the page is written only when a value changes: half-percent steps of the bar, the count, the empty pulse)
      const bw = Math.round(S.s * 200); if (bw !== hud.bw) { hud.bw = bw; hud.bar.style.width = bw / 2 + '%'; }
      const em = !!S.tired; if (em !== hud.em) { hud.em = em; hud.bar.classList.toggle('df-empty', em); }
      if (rec.caught !== hud.nc) { hud.nc = rec.caught; hud.n.textContent = rec.caught + ' / ' + rec.total; }
      S.hintT -= dt; if (S.hintT <= 0 && hud.hint.style.opacity !== '0') hud.hint.style.opacity = '0';
      if (S.capT > 0) { S.capT -= dt; hud.cap.style.opacity = '1'; } else if (S.tired) { if (hud.cap.dataset.k !== 'low') { hud.cap.dataset.k = 'low'; hud.cap.textContent = t('df_low'); } hud.cap.style.opacity = '1'; } else { hud.cap.style.opacity = '0'; hud.cap.dataset.k = ''; }
    }
  };
  // the chase camera: behind and a little above, the look ahead of him; it leans into the turns
  const chase = (dt) => {
    const fx = Math.sin(S.yaw), fz = Math.cos(S.yaw);
    _v.set(S.pos.x - fx * 10.5, S.pos.y + 3.4 - S.pitch * 2, S.pos.z - fz * 10.5);
    if (!S.camInit) { S.cam.copy(_v); S.camInit = true; } else S.cam.lerp(_v, 1 - Math.exp(-5 * dt));
    S.look.set(S.pos.x + fx * 7, S.pos.y + 1.2 + S.pitch * 3, S.pos.z + fz * 7);
    shot.pos.copy(S.cam); shot.look.copy(S.look); shot.fov = 56 + (S.v - CRUISE) * 0.5;
  };

  // ---- the take-off (in the real place): he beats up off the perch, forward and up, the camera behind and beside
  const TK = 2.6;
  const takeoff = (t, dt) => {
    const k = clamp(t / TK, 0, 1), up = smooth((k - 0.05) / 0.6) * 11, fwd = smooth(k) * 14 + k * k * 8;
    _s.set(spot.x + fw.x * fwd, gy0 + up, spot.z + fw.z * fwd);
    S.ph += dt * (k < 0.12 ? 2 : 6); S.beat = k < 0.12 ? 0.3 : 1;
    FLYER.fly(M, S.ph, S.beat, 0, 0, smooth(k / 0.4));
    place(_s, spot.a, 0, smooth(k / 0.3) * 0.3 * (1 - k));
    h.rig.update(dt, 0);
    shot.pos.set(spot.x - fw.x * 8.5 + rt.x * 3.5, gy0 + 3.6 + up * 0.35, spot.z - fw.z * 8.5 + rt.z * 3.5);
    shot.look.copy(flyer.position).y += 1.4; shot.fov = 52;
  };

  const step = (tt, dt) => {
    rec.t = tt;
    if (rec.phase === 'takeoff') {
      takeoff(tt, dt);
      if (tt >= TK - 0.4 && !S.fade) { S.fade = 1; const f = $('#fade'); f.classList.remove('instant'); f.classList.add('quick', 'on'); }
      if (tt >= TK) {
          showSky();
          const f = $('#fade'); f.classList.remove('quick', 'on'); f.classList.add('on', 'instant'); requestAnimationFrame(() => f.classList.remove('instant', 'on')); setTimeout(() => f.classList.remove('instant', 'on'), 200);
          hud = strip(); hud.wl.textContent = t('df_wings');
          const lab = (a) => input.label(a) || a;
          hud.hint.textContent = t('df_hint', { lr: input.lastDevice === 'pad' ? lab('move') || 'L' : lab('left') + ' ' + lab('right'), up: lab('up'), down: lab('down'), skip: lab(input.lastDevice === 'pad' ? 'action' : 'interact') });
          requestAnimationFrame(() => { if (hud) hud.el.style.opacity = '1'; }); setTimeout(() => { if (hud) hud.el.style.opacity = '1'; }, 300);
          try { g.audio.cue?.('island_b'); } catch { /* */ }   // (Sea Wind: the soundtrack's own piece for the sea; a cue of its own is a later task, DINOFLY-206.md)
        }
        return;
      }
      if (rec.phase === 'sky') {
        if (S.outT < 0) fly(dt);
        else {
          // landed: a moment gliding on, the screen to black, then the scene change
          S.outT += dt; S.pos.x += Math.sin(S.yaw) * S.v * dt; S.pos.z += Math.cos(S.yaw) * S.v * dt; S.pos.y = Math.max(FLOOR, S.pos.y - 4 * dt);
          if (S.outT > 0.05 && !S.fade2) { S.fade2 = 1; const f = $('#fade'); f.classList.remove('instant'); f.classList.add('quick', 'on'); }
          if (S.outT >= 0.5) { rec.phase = 'out'; cine.complete(false); return; }
        }
        FLYER.fly(M, S.ph, S.beat, S.bank, S.pitch);
        place(S.pos, S.yaw, S.bank, S.pitch);
        h.rig.update(dt, 0);
        chase(dt);
        cine.focus = S.pos;
      }
  };
  const length = 1e6;   // (the played part ends itself: landed, or skipped)
  const cine = new Played(g, {
    length,
    events: [],
    tracks: [{ t0: 0, t1: length, fn: (k, tt, dt) => {
      // (an error in a step must never leave him in the air: the flight is skipped to its landing)
      try { step(tt, dt || 0); } catch (e) { console.error('dino-fly flight step failed: skipped to the landing', e); rec.error = String(e); if (cine.state === 'run') cine.complete(true); }
    } }],
    shots: [{ t0: 0, t1: length, from: () => shot }],
    prepare(c) {
      // he is saved where he stands (the perch) before he leaves the ground: a reload during the flight lands him there
      g.save(false);
      h.rig.root.visible = true; if (h.shadow) h.shadow.visible = false;
      h.rig.play(FLYER.anim); h.rig.noFidget = true;
      if (from.garden && g.world.dinofly) { gardenWas = g.world.dinofly.visible; g.world.dinofly.visible = false; }
      g.scene.add(flyer); M.mesh.castShadow = true;
      takeoff(0, 0); c.focus = flyer.position;
      g.audio.play('whoosh');
    },
    finish(skipped) {
      rec.skipped = skipped; rec.flownT = rec.inSkyT;
      restore();
      h.rig.noFidget = false;
      g.hud.show(true); $('#touch')?.classList.toggle('hidden', !g.touch);
      g.setState('play');
      // the scene change to the destination perch, its arrival film on the new area's first frame
      const l = to.landing;
      const swap = () => {
        if (to.region === 'citadel') { if (g.room) g.exitRoom(l, true); else { h.pos.set(l.x, g.physics.groundAt(l.x, l.z), l.z); h.angle = l.a; g.lastSafe = { x: l.x, z: l.z }; } }
        else g.enterRoom(to.region, l, true);
        h.angle = l.a; g.lastSafe = { x: l.x, z: l.z };
        g.story.refreshCast(); g.updateObjective(); g.story.df?.buildPost?.(to);   // (the far perch's post, there for the landing)
        g.save(false);
        rec.arrived = true;
      };
      const then = () => { let f = null; try { f = arrival(g, to, flyer, rec, opts); } catch (e) { console.error('dino-fly arrival failed', e); f = null; } if (f) f.start(); else { flyer.parent?.remove(flyer); afterLanding(g, rec, opts); } };
      g.startTransition(swap, to.region === 'citadel' ? null : [to.region], then);
      const T = g.trans, f = $('#fade');
      if (T) { T.t = 0.35; f.style.transition = 'none'; f.style.opacity = 1; g._fadeOp = 1; }
      f.classList.remove('quick', 'instant');
    },
  });
  cine.rec = rec; cine.S = S; cine.flight = true; cineRef = cine;
  cine.start();
  return cine;
}

// ---------------------------------------------------------------- the arrival (a film on the destination's first frame)
// The Dino-Fly comes down onto the perch from behind and above, Twinsen steps off to the landing, the score card; then
// he flies off home (a far perch) or lies down where he naps (the garden: the real one is shown in his place).
function arrival(g, to, flyer, rec, opts) {
  const M = flyer.userData.M, h = g.hero, sp = to.spot, l = to.landing;
  const gy = g.physics.groundAt(sp.x, sp.z, h.pos.y + 6);
  const fw = new THREE.Vector3(Math.sin(sp.a), 0, Math.cos(sp.a)), rt = new THREE.Vector3(-fw.z, 0, fw.x);
  // he lands facing the take-off heading's opposite (coming in from the open side), so he can leave by it again
  const yawIn = sp.a + PI, fin = new THREE.Vector3(Math.sin(yawIn), 0, Math.cos(yawIn));
  const p = new THREE.Vector3(), seatW = new THREE.Vector3(), q1 = new THREE.Quaternion(), q2 = new THREE.Quaternion();
  const AX = new THREE.Vector3(1, 0, 0), AY = new THREE.Vector3(0, 1, 0);
  const T_IN = 2.8, T_STEP = T_IN + 0.3, T_OFF = T_STEP + 0.9, T_CARD = T_OFF + 0.2, LEN = T_CARD + 3.6;
  const garden = !!to.garden && !!g.world.dinofly;
  let ph = 0, cardEl = null;
  // (the camera to his side, a little back from the perch, on the perch's open side: PERCHES view.side)
  const vs = to.view?.side ?? 1, vd = to.view?.dist ?? 9.5;
  const shot = { pos: to.view?.back ? new THREE.Vector3(sp.x + fw.x * vd + rt.x * vs * 3, gy + (to.view?.up ?? 3.0), sp.z + fw.z * vd + rt.z * vs * 3) : new THREE.Vector3(sp.x + rt.x * vs * vd - fw.x * 2, gy + (to.view?.up ?? 3.0), sp.z + rt.z * vs * vd - fw.z * 2), look: new THREE.Vector3(sp.x, gy + 1.5, sp.z), fov: 52 };
  const placeAt = (pos, yaw, pitch) => {
    flyer.position.copy(pos);
    flyer.quaternion.copy(q1.setFromAxisAngle(AY, yaw)).multiply(q2.setFromAxisAngle(AX, -pitch));
    flyer.updateMatrixWorld(true);
  };
  const seat = () => { M.bones.body.updateMatrixWorld(true); seatW.copy(FLYER.seat).applyMatrix4(M.bones.body.matrixWorld); h.rig.root.position.copy(seatW); h.rig.root.quaternion.copy(flyer.quaternion); };
  const from = new THREE.Vector3(), walk0 = new THREE.Vector3();
  const lines = () => {
    const out = [t('df_score', { n: rec.caught, m: rec.total }), t('df_best', { b: Math.max(rec.best ?? 0, rec.caught), m: rec.total })];
    if (rec.perfect) out.push(rec.paid ? t('df_perfect', { k: PRIZE }) : t('df_perfect_again'));
    if (rec.seenX) out.push(t('df_x_card'));
    return out;
  };
  const cine = new Played(g, {
    length: LEN,
    events: [
      { t: 0, fn: (c) => { c.focus = flyer.position; g.audio.play('whoosh'); } },
      { t: T_IN, fn: () => { g.audio.play('landSoft'); g.camRig.shake?.(0.08); } },
      { t: T_STEP, fn: () => { seat(); walk0.copy(h.rig.root.position); h.rig.root.quaternion.identity(); h.rig.play('walk'); } },
      { t: T_OFF, fn: () => { h.rig.play('idle'); h.rig.root.position.copy(h.pos); h.rig.root.rotation.set(0, l.a, 0); h.sync?.(); if (h.shadow) h.shadow.visible = true; } },
      { t: T_CARD, fn: () => { if (!rec.skipped) { rec.scoreShown = true; preScore(g, rec); cardEl = card(lines()); } } },
    ],
    tracks: [
      { t0: 0, t1: T_IN, fn: (k, t, dt) => {
        // down from 34 m behind and 15 m up, a long glide flattening onto the perch
        const e = 1 - (1 - k) * (1 - k);
        from.set(sp.x - fin.x * 34, gy + 15, sp.z - fin.z * 34);
        p.lerpVectors(from, _s.set(sp.x, gy, sp.z), e); p.y = gy + 15 * (1 - smooth(k)) * (1 - k * 0.2);
        ph += (dt || 0) * (k > 0.7 ? 7 : 3);
        FLYER.fly(M, ph, k > 0.7 ? 1 : 0.15, 0, k > 0.75 ? -0.25 : 0.1, 1 - smooth((k - 0.6) / 0.4));
        placeAt(p, yawIn, k > 0.75 ? -0.15 : 0.05); seat(); h.rig.update(dt || 0, 0);
      } },
      { t0: T_IN, t1: T_STEP, fn: (k, t, dt) => { FLYER.fly(M, ph += (dt || 0) * 2, 0.2 * (1 - k), 0, 0, 0); placeAt(_s.set(sp.x, gy, sp.z), yawIn, 0); seat(); h.rig.update(dt || 0, 0); } },
      { t0: T_STEP, t1: T_OFF, fn: (k, t, dt) => {
        const x = walk0.x + (l.x - walk0.x) * k, z = walk0.z + (l.z - walk0.z) * k, y = walk0.y + (g.physics.groundAt(l.x, l.z, h.pos.y + 1) - walk0.y) * smooth(k * 1.6);
        h.rig.root.position.set(x, y, z); h.rig.root.rotation.set(0, Math.atan2(l.x - walk0.x, l.z - walk0.z), 0); h.rig.update(dt || 0, 1.65);
      } },
      { t0: T_OFF, t1: LEN, fn: (k, t, dt) => {
        h.rig.update(dt || 0, 0);
        if (garden) { FLYER.fly(M, 0, 0, 0, 0, 0); blendToGarden(M, smooth((t - T_OFF) / 1.4)); const gd = g.world.dinofly; flyer.position.lerp(gd.position, smooth((t - T_OFF) / 1.4) * 0.2); flyer.quaternion.slerp(gd.quaternion, smooth((t - T_OFF) / 1.4) * 0.15); flyer.updateMatrixWorld(true); }
        else {
          // home: he beats up and away the way he came, out of the shot
          const u = Math.max(0, t - T_OFF - 0.6); ph += (dt || 0) * 6.5;
          FLYER.fly(M, ph, u > 0 ? 1 : 0.3, 0, u > 0 ? 0.25 : 0, smooth(u / 0.5));
          // (turned round on the perch first, then off along the take-off heading)
          const turn = smooth((t - T_OFF) / 0.6), yaw = yawIn + (((sp.a - yawIn + 3 * PI) % (2 * PI)) - PI) * turn;
          placeAt(_s.set(sp.x + fw.x * (u * u * 5 + u * 6), gy + u * u * 4 + u * 2, sp.z + fw.z * (u * u * 5 + u * 6)), yaw, u > 0 ? 0.2 : 0);
        }
      } },
    ],
    shots: [{ t0: 0, t1: LEN, from: () => shot }],
    prepare(c) {
      g.scene.add(flyer); M.mesh.castShadow = true;
      h.rig.root.visible = true; if (h.shadow) h.shadow.visible = false; h.rig.play(FLYER.anim);
      if (garden) g.world.dinofly.visible = false;
      c.focus = flyer.position;
      rec.phase = 'arrive';
    },
    finish(skipped) {
      rec.arriveSkipped = skipped;
      cardEl?.remove(); cardEl = null;
      flyer.parent?.remove(flyer);
      M.mesh.geometry.dispose(); M.mesh.material.dispose(); M.mesh.skeleton.dispose(); for (const e of M.eyes) e.children[0]?.geometry?.dispose();
      if (garden) g.world.dinofly.visible = true;
      h.rig.root.quaternion.identity(); h.rig.root.position.copy(h.pos); h.rig.root.rotation.set(0, h.angle, 0); h.rig.root.visible = true; if (h.shadow) h.shadow.visible = true;
      h.rig.play('idle');
      g.camRig.cine = false; g.camRig.snap?.();
      g.hud.show(true); $('#touch')?.classList.toggle('hidden', !g.touch);
      g.setState('play');
      afterLanding(g, rec, opts);
    },
  });
  return cine;
}
// DOME-209 (story/dome209.js): a short hop inside one region, to a perch that is not on the list (the slate islet off
// Citadel, and back to the garden): no sky and no score. Under the scene change he is moved to the perch's landing and
// saved there; then the same arrival film (the Dino-Fly comes down, he steps off). to: { id, spot, landing, garden?, view? }.
export function hopFlight(game, fromId, to, opts = {}) {
  const g = game, h = g.hero;
  if (!DF206 || !to?.spot || !to.landing || g.cine || g.trans) return false;
  const flyer = FLYER.build();
  if (!flyer) return false;
  FLIGHT.n++;
  const rec = { n: FLIGHT.n, from: fromId, to: to.id, key: 'hop', hop: true, phase: 'hop', t: 0, caught: 0, total: 0, skipped: true, done: false, arrived: false };
  FLIGHT.last = rec; FLIGHT.log.push(rec); if (FLIGHT.log.length > 20) FLIGHT.log.shift();
  const l = to.landing;
  const swap = () => {
    if (g.room) g.exitRoom(l, true);
    h.pos.set(l.x, g.physics.groundAt(l.x, l.z, to.top ?? Infinity), l.z); h.prevPos?.copy(h.pos); h.angle = l.a; h.resetMotion?.(); g.lastSafe = { x: l.x, z: l.z };
    g.camRig?.snap?.(); g.story.refreshCast(); g.updateObjective();
    g.save(false);
    rec.arrived = true;
  };
  const then = () => { let f = null; try { f = arrival(g, to, flyer, rec, opts); } catch (e) { console.error('dino-fly hop failed', e); f = null; } if (f) f.start(); else { flyer.parent?.remove(flyer); afterLanding(g, rec, opts); } };
  g.audio.play('whoosh');
  g.startTransition(swap, null, then);
  return true;
}
export const PRIZE = 25;
// the score's numbers for the card, before it shows (the flags are written once, after it: afterLanding)
function preScore(g, rec) {
  const f = g.flags, k = rec.key;
  if (rec.best == null) rec.best = +f['df_best_' + k] || 0;
  rec.perfect = !rec.skipped && rec.total > 0 && rec.caught >= rec.total;
  rec.paid = rec.perfect && !f['df_perfect_' + k];
}
// back in play at the destination: the best score, the prize (once a way), the secret seen, the story's own after
function afterLanding(g, rec, opts) {
  if (rec.done) return; rec.done = true;
  try {
    preScore(g, rec);
    const f = g.flags, k = rec.key;
    if (!rec.skipped && rec.caught > (+f['df_best_' + k] || 0)) f['df_best_' + k] = rec.caught;
    if (rec.seenX) f.df_x = true;
    if (rec.paid) { f['df_perfect_' + k] = true; g.hero.coins += PRIZE; g.audio.play('coin'); g.hud.toast('df_prize', { k: PRIZE }); g.hud.stats?.(g.hero); }
    opts.onLand?.(rec);
    g.save(false);
  } catch (e) { console.error('dino-fly landing failed', e); }
}
