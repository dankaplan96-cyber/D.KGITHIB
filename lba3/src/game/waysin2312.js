// DOORS-2312: the way in behind an outside doorway whose wall is solid.
//
// The caves' mouths, the temple's front, the School's face and the Esmer base's round door each had one flat dark sheet for
// a doorway: from the play camera a black square stuck on the stone. The sheet stays where it stood and is the same size;
// what it shows is worked out for each pixel: the eye's line is followed into a short passage of the doorway's own width
// and height, to its floor, its side walls, its roof or its far end, where it turns. So it has depth from every side the
// camera goes round to, with no hole to cut in the rock and no collider touched. The day reaches a stride or two in and
// fades with the evening; past that is the lamp of the place within, round the turn (a cave has none).
//
// One plane and one draw each, no light, no texture. ?doors=old: the flat sheets as before.
import * as THREE from 'three';
import { LSKY } from '../engine/lightsky.js';

export const WAYSIN2312 = typeof location === 'undefined' ? !globalThis.__doorsOld : !/[?&]doors=old\b/.test(location.search);

const VERT = 'varying vec3 vWayP; varying vec3 vWayC;\n';
const FRAG = VERT + /* glsl */`
uniform vec3 uWayBox; uniform vec3 uWayWall; uniform vec3 uWayFloor; uniform vec3 uWayLamp; uniform vec3 uWayKind; uniform float uWayDay;
float wayH(vec2 p) { return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453); }
float wayN(vec2 p) { vec2 i = floor(p), f = fract(p); f = f * f * (3.0 - 2.0 * f); return mix(mix(wayH(i), wayH(i + vec2(1.0, 0.0)), f.x), mix(wayH(i + vec2(0.0, 1.0)), wayH(i + vec2(1.0, 1.0)), f.x), f.y); }
// one course of stones: x along, y across; the joints soft with the pixel's size
float wayStone(vec2 p, vec2 s) { float r = floor(p.y / s.y); vec2 q = vec2(p.x / s.x + 0.5 * mod(r, 2.0) + 0.17 * wayH(vec2(r, 3.0)), p.y / s.y); vec2 f = fract(q), e = min(f, 1.0 - f) * s, w = vec2(0.016) + fwidth(p) * 0.7; float j = min(smoothstep(0.0, w.x, e.x), smoothstep(0.0, w.y, e.y)); return mix(0.55, 0.88 + 0.24 * wayH(floor(q)), j); }
#ifdef WAY_LAID
// (TEX-2612: the building's own tile, a whole one to each stone; the tile's size on the screen from the wall's point, so no seam shows at a joint)
uniform sampler2D uWayBlock; uniform sampler2D uWaySlab; uniform vec4 uWayLay;
float wayLaid(sampler2D m, vec2 p, vec2 s, float bond) { vec2 gx = dFdx(p) / s, gy = dFdy(p) / s, q = p / s; q.x += bond * 0.5 * mod(floor(q.y), 2.0); vec2 c = floor(q), f = q - c; if (wayH(c) > 0.5) f.x = 1.0 - f.x; return textureGrad(m, f, gx, gy).g * (0.94 + 0.12 * wayH(c + 7.0)) / 0.56; }
float wayWalls(vec2 p) { return wayLaid(uWayBlock, p, uWayLay.xy, 1.0); }
float wayPaved(vec2 p) { return wayLaid(uWaySlab, p, uWayLay.zw, 0.0); }
#else
float wayWalls(vec2 p) { return wayStone(p, vec2(0.62, 0.34)); }
float wayPaved(vec2 p) { return wayStone(p, vec2(0.6, 0.5)); }
#endif
float wayRock(vec2 p) { return 0.62 + 0.42 * wayN(p * vec2(1.6, 3.4)) + 0.22 * wayN(p * vec2(5.0, 9.0)) - 0.12; }
vec3 waySee() {
  vec3 d = normalize(vWayP - vWayC); d.z = min(d.z, -0.02); vec3 o = vec3(vWayP.xy, 0.0); float W = uWayBox.x * 0.5, H = uWayBox.y, D = uWayBox.z;
  float cave = uWayKind.x; if (cave > 0.5) W += 0.22 * (wayN(vec2(o.y * 1.3, 4.0)) - 0.3);
  float tx = ((d.x > 0.0 ? W : -W) - o.x) / (abs(d.x) < 1e-4 ? 1e-4 : d.x), ty = ((d.y > 0.0 ? H : 0.0) - o.y) / (abs(d.y) < 1e-4 ? 1e-4 : d.y), tz = -D / d.z;
  tx = max(tx, 0.0); ty = max(ty, 0.0); float t = min(tx, min(ty, tz)); vec3 p = o + d * t; float q = -p.z, far = q / D;
  vec3 c; float shade, foot = smoothstep(0.0, 0.4, p.y) * 0.35 + 0.65, side = smoothstep(0.0, 0.35, W - abs(p.x)) * 0.4 + 0.6;
  if (uWayKind.z > 0.5) {   // (DOORS-2412: a tent's: hangings in folds, boards underfoot)
    if (t == ty && d.y < 0.0) { float b = fract(p.x / 0.2); c = uWayFloor * (0.82 + 0.18 * wayH(vec2(floor(p.x / 0.2), 2.0))) * mix(0.6, 1.0, smoothstep(0.0, 0.12, min(b, 1.0 - b))); shade = side; }
    else { float s = t == tx ? q : p.x; c = uWayWall * (0.72 + 0.28 * sin(s * 15.0 + 0.8 * sin(s * 4.0))); shade = (t == ty ? 0.5 : 0.85) * foot; }
  } else if (t == ty && d.y < 0.0) {
    if (uWayKind.y > 0.5) { float r = wayN(vec2(p.x * 3.0 + wayN(p.xz * 2.0) * 2.0, q * 4.0)); c = uWayFloor * (0.75 + 0.5 * smoothstep(0.55, 0.75, r)); }
    else c = uWayFloor * (cave > 0.5 ? wayRock(p.xz * 0.8) : wayPaved(vec2(p.x, q)));
    shade = side;
  } else if (t == ty) { c = uWayWall * (cave > 0.5 ? wayRock(p.xz) : 0.8); shade = 0.42 * side; }
  else if (t == tx) { c = uWayWall * (cave > 0.5 ? wayRock(vec2(q, p.y)) : wayWalls(vec2(q, p.y))); shade = 0.74 * foot; }
  else { c = uWayWall * (cave > 0.5 ? wayRock(p.xy) : wayWalls(p.xy)); shade = 0.7 * foot; }
  float day = uWayDay * (0.10 + 0.95 * exp(-q * 1.25)) * mix(1.0, 0.78, smoothstep(0.0, 0.5, q));
  // the lamp round the turn: from the right-hand side of the far end
  float lamp = far * far * (0.35 + 0.65 * smoothstep(-1.0, 1.0, p.x / W));
  if (uWayKind.z > 0.5) lamp = 0.2 + 0.95 * far;   // (a tent's room begins at once)
  return c * shade * (vec3(day) + uWayLamp * lamp);
}
`;
const V = (hex, k = 1) => { const c = new THREE.Color(hex); return new THREE.Vector3(c.r * k, c.g * k, c.b * k); };

// the doorway's shape, its foot's middle at the origin: a plain head, a round one, or a rough mouth in the rock
function shapeOf(w, h, head) {
  if (Array.isArray(head)) { const s = new THREE.Shape(); head.forEach(([x, y], i) => (i ? s.lineTo(x, y) : s.moveTo(x, y))); s.closePath(); return new THREE.ShapeGeometry(s); }   // (DOORS-2412: its outline as given)
  if (head === 'flat') { const g = new THREE.PlaneGeometry(w, h); g.translate(0, h / 2, 0); return g; }
  const s = new THREE.Shape(), a = w / 2;
  if (head === 'round') { const y = h - a; s.moveTo(-a, 0); s.lineTo(a, 0); s.lineTo(a, y); s.absarc(0, y, a, 0, Math.PI, false); s.lineTo(-a, 0); return new THREE.ShapeGeometry(s, 10); }
  // (the mouth: no two sides alike, the roof higher left of the middle)
  const P = [[-1, 0], [1, 0], [1.02, 0.34], [0.93, 0.62], [0.72, 0.83], [0.38, 0.93], [0.02, 0.96], [-0.3, 1], [-0.62, 0.9], [-0.86, 0.7], [-1, 0.4]];
  P.forEach(([x, y], i) => (i ? s.lineTo(x * a, y * h) : s.moveTo(x * a, y * h))); s.closePath(); return new THREE.ShapeGeometry(s);
}

// w, h: the doorway (m). head: 'flat' | 'round' | 'cave'. wall, floor: the passage's stone. cave: rough rock. cloth: a tent's hangings. water: its floor is
// water. laid: { block, slab, lay }, two grey tiles and the metres each covers (block w, h, slab w, d), in place of the drawn stones. lamp: the tone of the light within (null: none). depth: to where it turns. → a mesh facing +z, its foot at y 0
export function wayIn({ w, h, head = 'flat', wall = '#9a8c78', floor = '#a89a84', cave = false, water = false, cloth = false, lamp = '#ffb060', depth = 3.4, laid = null }) {
  const U = { uWayBox: { value: new THREE.Vector3(w, h, depth) }, uWayWall: { value: V(wall) }, uWayFloor: { value: V(floor) }, uWayLamp: { value: lamp ? V(lamp, 0.75) : new THREE.Vector3() }, uWayKind: { value: new THREE.Vector3(cave ? 1 : 0, water ? 1 : 0, cloth ? 1 : 0) }, uWayDay: { value: 1 } };
  const m = new THREE.MeshBasicMaterial({ color: '#ffffff' });
  if (laid) { m.defines = { WAY_LAID: 1 }; U.uWayBlock = { value: laid.block }; U.uWaySlab = { value: laid.slab }; U.uWayLay = { value: new THREE.Vector4(...laid.lay) }; }
  m.onBeforeCompile = (s) => {
    Object.assign(s.uniforms, U);
    s.vertexShader = VERT + s.vertexShader.replace('#include <begin_vertex>', '#include <begin_vertex>\n vWayP = position; vWayC = (inverse(modelMatrix) * vec4(cameraPosition, 1.0)).xyz;');
    s.fragmentShader = FRAG + s.fragmentShader.replace('#include <color_fragment>', '#include <color_fragment>\n diffuseColor.rgb = waySee();');
  };
  m.customProgramCacheKey = () => (laid ? 'wayin2312 laid' : 'wayin2312'); m.userData.noShadow = true; m.name = 'wayin2312';
  const mesh = new THREE.Mesh(shapeOf(w, h, head), m); mesh.name = 'wayin2312'; mesh.castShadow = mesh.receiveShadow = false; mesh.userData.keep = true;
  mesh.onBeforeRender = () => { U.uWayDay.value = 1 - 0.86 * (LSKY.night || 0); };
  return mesh;
}
// the same, stood in place: x, y, z its foot's middle, ry the way it faces (0: +z)
export function putWayIn(parent, o, x, y, z, ry = 0) { const m = wayIn(o); m.position.set(x, y, z); m.rotation.y = ry; parent.add(m); return m; }
