// VEHICLES-141 in the game: ORDER-141's boats, carts and the zeppelin's gondola (docs/lba-maturity/VEHICLES-141.md:
// built in Blender, assets/poly/vehicles141.json) in place of the code-built ones. The kit is fetched with the areas that
// use it through props613.js's bridge (kitsFor613: Citadel, the desert, Ballastra, the isles, Wannie's mine), never
// before; each old maker asks geo613(KEY141, name) and gets the piece's one geometry (all slots merged, colours in the
// vertices, the game's shared vertex-colour material), or null: then it builds its old piece, as before.
// Each piece keeps its old maker's frame (the table in the doc), so it goes where the old group was built; the old
// colliders, ride and boarding spots and the groups that move (the ferry, the cloud skiffs' bobbing, the crane's barge,
// the list cart) are kept as they were: only what is drawn changes.
// `?vehicles141=old` (and `?props613=old`): none of it is fetched or placed (the game as it was).
// This file imports nothing from props613.js (that one imports this: no cycle at load).
import * as THREE from 'three';
import { makeKit } from './kitpack.js';

export const VEHICLES141 = typeof location === 'undefined' || !/[?&](vehicles141|props613)=old\b/.test(location.search);
export const VEHICLES141_URL = 'assets/poly/vehicles141.json';
export const VEHICLES141_KIT = makeKit(VEHICLES141_URL, 'vehicles141');
export const KEY141 = '141';   // (the kit's name in props613.js)

// A piece's paint in another colour (an old maker's colour option kept: the Ballastra skiffs' four hulls, a cloud
// skiff's purple): the vertices whose colour is the paint's (`isPaint(r, g, b)`, linear) are scaled by to / from per
// channel, the wood and iron stay. Cached per geometry and colour; the copy keeps the source's attribute layout.
const PAINT = new Map();
const isRed = (r, g, b) => r > 0.05 && r > g * 2.2 && r > b * 2.2;   // (linear: the paint is 3–8× its green; the brown planks under 2×)
export function paint141(g, toHex, fromHex, isPaint = isRed) {
  if (!g || !toHex || toHex === fromHex) return g;
  const key = (g.userData.kit613 || g.uuid) + (g.index ? '' : '/n') + '/paint' + toHex + fromHex;
  if (PAINT.has(key)) return PAINT.get(key);
  const a = new THREE.Color(toHex), b = new THREE.Color(fromHex), t = g.clone(), C = t.attributes.color, out = new Float32Array(C.array);
  const k = [a.r / Math.max(1e-3, b.r), a.g / Math.max(1e-3, b.g), a.b / Math.max(1e-3, b.b)];
  for (let i = 0; i < C.count; i++) {
    if (!isPaint(out[3 * i], out[3 * i + 1], out[3 * i + 2])) continue;
    for (let j = 0; j < 3; j++) out[3 * i + j] = Math.min(1, out[3 * i + j] * k[j]);
  }
  t.setAttribute('color', new THREE.BufferAttribute(out, 3));
  t.userData = { ...g.userData };
  PAINT.set(key, t);
  return t;
}
// a cloud skiff's hull colour → the kit's piece of that paint (red, teal-blue, ochre), and the colour still to paint
// (null: the piece's own); the old makers' colours were '#c84a3a', '#2f7f86', '#d89a30', '#7a3a8a'
export function cloudSkiff141(hex) {
  const c = new THREE.Color(hex), hsl = {}; c.getHSL(hsl);
  const h = hsl.h * 360;
  if (h >= 150 && h < 250) return { name: 'cloudSkiffBlue', paint: null };
  if (h >= 25 && h < 70) return { name: 'cloudSkiffOchre', paint: null };
  if (h < 25 || h >= 330) return { name: 'cloudSkiff', paint: null };
  return { name: 'cloudSkiff', paint: hex };   // (the purple: the red one, its paint turned)
}
