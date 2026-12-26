// PROPS-613 (the user approved ORDER-130..135's Blender kits, 6.12): the bridge that puts the kits in the game in place of
// the code-built pieces they replace (docs/lba-maturity/PROPS-130.md … SIGNS-135.md, HANDS-134.md).
//
// One switch per kit, on by default; `?props130=old` … `?props135=old` gives that kit's code-built pieces exactly as
// before, `?props613=old` all six.
//
// LOADING: each kit is a JSON export (kitpack.js makeKit) fetched with the area that uses it, never at the game's start:
// regions.js buildAsync awaits kits613For(group) before it builds a group, and Citadel's build (main.js boot) awaits the
// signs' kit (135: Citadel's signposts and shop signs) inside its own step. The builders stay synchronous: they ask
// geo613(n, name) and get the piece's geometry, or null — with the switch off (then the old piece, as before) or, on,
// before the kit has come (a build on the spot that could not wait: the old piece, counted in STATS613.old so the
// guard can tell; tests/props613.mjs asserts it is zero on the player's paths). The hands' kit (134) is fetched the first
// time a resident starts a work pose (workhands.js).
//
// DRAW CALLS: a piece is ONE indexed geometry with its colours in the vertices (all its material slots merged, the
// kit's soft AO baked in), drawn with the game's shared white vertex-colour material (kit.js VC(): the same object as
// kitpack.js kitMaterial('wood')), so it merges into the batch the old piece was in (kit.js Batch, a Place, props.js's
// Kit) and adds no material: where the old piece had its own colour material (a jar's glaze, a sack's cloth, the cactus
// green), that batch's draw goes away. Metal slots lose the kit's 0.35 metalness (no environment map draws it here).
// geo613(n, name, { uv: true }) adds the box-projected UVs and de-indexes, for a batch whose neighbours are
// non-indexed with UVs (props117.js's rule: same attribute layout, the same merge bucket).
import * as THREE from 'three';
import { tiles2612For } from '../engine/tex2612.js';
import { loadProps130, props130Geometry } from './props130.js';
import { loadProps131, props131Geometry } from './props131.js';
import { loadProps132, props132Geometry } from './props132.js';
import { loadProps133, props133Geometry } from './props133.js';
import { loadProps134, props134Geometry } from './props134.js';
import { loadProps135, props135Geometry } from './props135.js';
import { VC } from './kit.js';
import { kitSlot613 } from './zfight613.js';   // (ZFIGHT-613: a kit piece's faces apart where two were in one plane; ?zfight613=old)
import { dropTwinFaces } from './zfight1812.js';   // (ZFIGHT-1812: a kit piece's twin faces once; ?zfight1812=old)
import { D139, DRESS139_REGIONS, DRESS139_KITS, key139 } from './dress139.js';   // (DRESS-139: ORDER-139's set dressing, a kit a region; `?dress139=old`)
import { N142, N142B, NATURE142_KIT, NATURE142_URL, KEY142 } from './nature142.js';   // (NATURE-142: ORDER-142's nature props, one kit; `?nature142=old`)
import { VEHICLES141, VEHICLES141_KIT, VEHICLES141_URL, KEY141 } from './vehicles141.js';   // (VEHICLES-141: ORDER-141's boats, carts and gondola, one kit; `?vehicles141=old`)
import { loadProps138, props138Geometry, PROPS138_REGIONS } from './props138.js';   // (PROPS-138B: ORDER-138's plain props, a kit a region; `?props138b=old`)
import { makeKit } from './kitpack.js';
import { ST1412, KEY153, KEY154, KIT153_URL, KIT154_URL } from './stone1412.js';   // (STONE-1412: ORDER-153's stone family and ORDER-154's ground relief in Citadel; ?stone1412=old: not fetched)
import { R157, KEY157, KIT157_URL } from './rocks157.js';   // (ROCKS-157: ORDER-157's rocks in Citadel, ?rocks157=1; off by default: not fetched)
import { DH2212, KEY2212, DH2212_KIT, DH2212_URL } from './deserthouses2212.js';   // (DESERTHOUSES-2212)
import { D1812, KEY1812, DESERT1812_KIT, DESERT1812_URL, KEY1812K, DESERT1812K_KIT, DESERT1812K_URL } from './desert1812plan.js';   // (DESERT-1812 b: the temple's way in from Temple-Park, fetched with the desert)

import { POLY_RETRY, jsonNow } from './fetchretry.js';   // (KITWAIT-2312)
import { BLEND_ON, KEYBLEND2212, BLEND_KIT, BLEND_URL } from './desertblend2212.js';   // (DESERTBLEND-2212: Desert Island's rocks and palms; ?desertblend2212=old: not fetched)
import { OLDSHIP, KEYSHIP, OLDSHIP_KIT, OLDSHIP_URL } from './oldship2312.js';   // (OLDSHIP-2312: the temple's old transport; ?oldship=old: not fetched)

// MAGIC-2 (MAGIC-613 proposal 2, toys613.js): ORDER-147's toys for the magic ball, fetched with the four busy hubs.
// `?magic613b=old`: never fetched, nothing placed (the game as it was)
export const MAGIC2 = typeof location === 'undefined' || !/[?&]magic613b=old\b/.test(location.search);
export const KEY147 = '147';
const KIT147_URL = 'assets/poly/kit147.json', KIT147 = makeKit(KIT147_URL, 'kit147');

const off = (n) => typeof location !== 'undefined' && new RegExp(`[?&]props(${n}|613)=old\\b`).test(location.search);
export const P130 = !off(130);
export const P131 = !off(131);
export const P132 = !off(132);
export const P133 = !off(133);
export const P134 = !off(134);
export const P135 = !off(135);

// PROPS-138B (docs/lba-maturity/PROPS-138.md): ORDER-138's 44 pieces in place of the code-built props they rebuild (the
// town's radio, well, pots, heat posts and awning poles; the cart stops; the depot's fence; the camp's and the post's
// tents, crates, drums, stools; the tin, the pack; the palisade; the isles' street furniture; Ballastra's bollards, rails,
// pots, baskets). One kit a region, fetched with the areas that use it (kitsFor613). `?props138b=old` (or
// `?props613=old`): every maker builds exactly as before.
export const PROPS138B = typeof location === 'undefined' || !/[?&](props138b|props613)=old\b/.test(location.search);
export const key138 = (region) => '138' + region;   // (the kit's name here: geo613(key138('citadel'), 'well'))
export const K138 = Object.fromEntries(PROPS138_REGIONS.map((r) => [r, key138(r)]));

const KITS = {
  130: { on: P130, load: loadProps130, geo: props130Geometry, url: 'assets/poly/props130.json' },
  131: { on: P131, load: loadProps131, geo: props131Geometry, url: 'assets/poly/props131.json' },
  132: { on: P132, load: loadProps132, geo: props132Geometry, url: 'assets/poly/props132.json' },
  133: { on: P133, load: loadProps133, geo: props133Geometry, url: 'assets/poly/props133.json' },
  134: { on: P134, load: loadProps134, geo: props134Geometry, url: 'assets/poly/props134.json' },
  135: { on: P135, load: loadProps135, geo: props135Geometry, url: 'assets/poly/props135.json' },
};
for (const r of DRESS139_REGIONS) KITS[key139(r)] = { on: D139, load: (u) => DRESS139_KITS[r].load(u), geo: (name, kind) => DRESS139_KITS[r].geometry(name, kind), url: `assets/poly/dress139_${r}.json` };
KITS[KEY141] = { on: VEHICLES141, load: (u) => VEHICLES141_KIT.load(u), geo: (name, kind) => VEHICLES141_KIT.geometry(name, kind), url: VEHICLES141_URL };
for (const r of PROPS138_REGIONS) KITS[key138(r)] = { on: PROPS138B, load: (u) => loadProps138(r, u), geo: (name, kind) => props138Geometry(r, name, kind), url: `assets/poly/props138_${r}.json` };
KITS[KEY142] = { on: N142, load: (u) => NATURE142_KIT.load(u), geo: (name, kind) => NATURE142_KIT.geometry(name, kind), url: NATURE142_URL };
KITS[KEY147] = { on: MAGIC2, load: (u) => KIT147.load(u), geo: (name, kind) => KIT147.geometry(name, kind), url: KIT147_URL };
{ const K153 = makeKit(KIT153_URL, 'kit153'), K154 = makeKit(KIT154_URL, 'kit154');
  KITS[KEY153] = { on: ST1412, load: (u) => K153.load(u), geo: (name, kind) => K153.geometry(name, kind), url: KIT153_URL };
  KITS[KEY154] = { on: ST1412, load: (u) => K154.load(u), geo: (name, kind) => K154.geometry(name, kind), url: KIT154_URL }; }
KITS[KEY2212] = { on: DH2212, load: (u) => DH2212_KIT.load(u), geo: (name, kind) => DH2212_KIT.geometry(name, kind), url: DH2212_URL };   // (DESERTHOUSES-2212: Kesh's houses)
KITS[KEY1812] = { on: D1812, load: (u) => DESERT1812_KIT.load(u), geo: (name, kind) => DESERT1812_KIT.geometry(name, kind), url: DESERT1812_URL };
KITS[KEY1812K] = { on: D1812, load: (u) => DESERT1812K_KIT.load(u), geo: (name, kind) => DESERT1812K_KIT.geometry(name, kind), url: DESERT1812K_URL };   // (DESERT-1812 D3: the D-1812 kit, the Hacienda's street lamps)   // (DESERT-1812 b: the temple's way in from the park)
{ const K157 = makeKit(KIT157_URL, 'kit157'); KITS[KEY157] = { on: R157, load: (u) => K157.load(u), geo: (name, kind) => K157.geometry(name, kind), url: KIT157_URL }; }
KITS[KEYSHIP] = { on: OLDSHIP, load: (u) => OLDSHIP_KIT.load(u), geo: (name, kind) => OLDSHIP_KIT.geometry(name, kind), url: OLDSHIP_URL };
KITS[KEYBLEND2212] = { on: BLEND_ON, load: (u) => BLEND_KIT.load(u), geo: (name, kind) => BLEND_KIT.geometry(name, kind), url: BLEND_URL };   // (DESERTBLEND-2212)
const DATA = {};   // n → the export, once loaded
// what was placed: { new: { 'n:name': count }, old: { 'n:name': count } } (old: ON but the kit was not there yet)
export const STATS613 = { new: {}, old: {}, loads: [] };
const bump = (o, k) => { o[k] = (o[k] || 0) + 1; };

export const on613 = (n) => !!KITS[n]?.on;
export const ready613 = (n) => !!(KITS[n]?.on && DATA[n]);
// (KITWAIT-2312: a kit given up is asked for again by the next area that draws from it (`area`), and by anyone else a minute
//  later at the soonest: a person's hand asks every frame of a work pose)
export function load613(n, area = false) {
  const K = KITS[n];
  if (!K?.on) return Promise.resolve(null);
  if (!K.p && !area && performance.now() < K.rest) return Promise.resolve(null);
  if (!K.p) {
    STATS613.loads.push({ n, at: Math.round(performance.now()) });
    K.p = K.load(K.url).then((d) => { DATA[n] = d || DATA[n] || null; if (!d && POLY_RETRY) { K.p = null; K.rest = performance.now() + 60000; console.warn('props613: kit', n, 'did not load'); } if (d) for (const f of WAIT[n]?.splice(0) || []) f(); return d; }).catch((e) => { console.warn('props613: kit', n, 'did not load', e); K.p = null; return null; });
  }
  return K.p;
}
// (PROPS-138B) f once kit n has come, without fetching it (a piece set up outside its kit's area takes it when that area loads)
const WAIT = {};
export const when613 = (n, f) => { if (!KITS[n]?.on) return; if (DATA[n]) f(); else (WAIT[n] ||= []).push(f); };
// the kits an area's builders draw from (regions.js groups; 'citadel' for the startup build)
export function kitsFor613(gid) {
  if (!gid) return [];
  // (PROPS-138B: Citadel's build also draws the isles' kit, its Zeelich harbour's jars, harbourzeelich.js)
  // (VEHICLES-141, KEY141: Citadel's crane barge and list cart, the desert's ferry and hand cart, Ballastra's boats, raft
  //  and barrow, the isles' cloud skiffs, ore cart and gondola, Wannie's mine's ore carts)
  if (gid === 'citadel') return [135, key139('citadel'), KEY141, K138.citadel, K138.isles, KEY147, ...(ST1412 ? [KEY153, KEY154] : []), ...(R157 ? [KEY157] : [])];   // (STONE-1412: the steps' stone and the ground's relief)   // (ROCKS-157: the rocks by the paths, ?rocks157=1)
  if (gid === 'desert') return [130, 135, key139('desert'), KEY142, KEY141, K138.desert, KEY147, ...(D1812 ? [KEY1812, KEY1812K] : []), ...(DH2212 ? [KEY2212] : []), ...(BLEND_ON ? [KEYBLEND2212] : [])];
  if (gid === 'hamalayi') return [131, 135, key139('hamalayi'), KEY142, K138.hamalayi, KEY147];
  if (gid === 'zeelich') return [132, 133, 135, key139('zeelich'), KEY142, K138.zeelich, K138.isles, KEY147];
  if (gid.startsWith('isle_')) return [132, 133, 135, key139('isles'), KEY142, KEY141, K138.isles];
  if (gid === 'ballastra' || gid.startsWith('bl_')) return [133, key139('ballastra'), ...(N142B ? [KEY142] : []), KEY141, K138.ballastra];   // (NATURE-142 part 2: the reed and flower beds; ?nature142b=old: not fetched)
  if (gid === 'wanniemine') return [135, KEY141];
  if (gid === 'butemple' || gid === 'bu161') return [135, ...(OLDSHIP ? [KEYSHIP] : [])];   // (OLDSHIP-2312)
  if (gid === 'p68') return [135, KEY141];   // (VEHICLES-2212: Doran's old boat at the quay)
  return [135];   // (an interior's shop sign, a room's fingerpost: the kit is Citadel's, already here)
}
export const kits613For = (gid) => Promise.all([...kitsFor613(gid).map((n) => load613(n, true)), tiles2612For(gid)]);   // (TEX-2612: and its material tiles)
// KITWAIT-2312: the area's kits that are not here yet, read at once, the page standing still: only under the tests' fixed
// stepping, which builds an area on the spot (regions.js buildGroup) and cannot wait for a promise. In play every way in
// waits for them behind its card (buildAsync)
export function kitsNow613(gid) {
  for (const n of kitsFor613(gid)) {
    const K = KITS[n];
    if (!K?.on || DATA[n]) continue;
    const d = jsonNow(K.url);
    if (!d) { console.warn('props613: kit', n, 'did not load (asked for at once)'); continue; }
    STATS613.loads.push({ n, at: Math.round(performance.now()), now: true });
    K.p = K.load(d); DATA[n] = d;
    for (const f of WAIT[n]?.splice(0) || []) f();
  }
}

// ---------------------------------------------------------------- the geometry
const ONE = new Map(), _c = new THREE.Color();
// the piece's slots merged into one indexed geometry (position, normal, colour), cached; null when off or not loaded
function merged(n, name, only = null) {
  const key = n + ':' + name + (only ? '/' + only.join('+') : '');
  if (ONE.has(key)) return ONE.get(key);
  const E = DATA[n]?.pieces?.[name];
  if (!E) return null;
  const slots = Object.keys(E.slots).filter((k) => !only || only.includes(k)).map((kind) => [kind, KITS[n].geo(name, kind)]).filter((s) => s[1]), parts = slots.map((s) => s[1]);
  let nv = 0, ni = 0;
  for (const g of parts) { nv += g.attributes.position.count; ni += g.index.count; }
  const pos = new Float32Array(nv * 3), nrm = new Float32Array(nv * 3), col = new Float32Array(nv * 3), idx = new (nv > 65535 ? Uint32Array : Uint16Array)(ni);
  let vo = 0, io = 0;
  for (const [kind, g] of slots) {
    pos.set(kitSlot613(name, kind, g.attributes.position.array), vo * 3); nrm.set(g.attributes.normal.array, vo * 3); col.set(g.attributes.color.array, vo * 3);   // (ZFIGHT-613: the hive frames' comb clear of its frame)
    const I = g.index.array; for (let i = 0; i < I.length; i++) idx[io + i] = I[i] + vo;
    vo += g.attributes.position.count; io += I.length;
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(nrm, 3));
  g.setAttribute('color', new THREE.BufferAttribute(col, 3));
  g.setIndex(new THREE.BufferAttribute(dropTwinFaces(pos, idx), 1));   // (ZFIGHT-1812: a face twice, wound both ways, once)
  g.computeBoundingSphere(); g.computeBoundingBox();
  g.userData.keepUV = true; g.userData.kit613 = key;
  ONE.set(key, g);
  return g;
}
// with box-projected UVs (metres), non-indexed: beside parts that are (props117.js geo117's rule)
function withUV(g, key) {
  const k = key + '/uv';
  if (ONE.has(k)) return ONE.get(k);
  const u = g.toNonIndexed(), P = u.attributes.position, N = u.attributes.normal, U = new Float32Array(P.count * 2);
  for (let i = 0; i < P.count; i++) {
    const ax = Math.abs(N.getX(i)), ay = Math.abs(N.getY(i)), az = Math.abs(N.getZ(i));
    if (ay >= ax && ay >= az) { U[2 * i] = P.getX(i); U[2 * i + 1] = -P.getZ(i); } else if (ax >= az) { U[2 * i] = P.getZ(i); U[2 * i + 1] = P.getY(i); } else { U[2 * i] = P.getX(i); U[2 * i + 1] = P.getY(i); }
  }
  u.setAttribute('uv', new THREE.BufferAttribute(U, 2));
  u.computeBoundingSphere(); u.userData.keepUV = true; u.userData.kit613 = key;
  ONE.set(k, u);
  return u;
}
// a placed piece's geometry (counted), or null: draw the old one. `count`: false for a look-up that places nothing.
// `slots`: only those of the piece's material slots (PROPS-138B: the sample tray's wood and cloth, the game's crystals on it)
export function geo613(n, name, { uv = false, count = true, slots = null } = {}) {
  const K = KITS[n];
  if (!K?.on) return null;
  const key = n + ':' + name;
  const g = DATA[n] ? merged(n, name, slots) : null;
  if (!g) { if (count) bump(STATS613.old, key); return null; }
  if (count) bump(STATS613.new, key);
  return uv ? withUV(g, g.userData.kit613) : g;
}
// NATURE-142 part 2: a swapped piece's geometry (geo613 on the nature kit), or null with `?nature142b=old` or before the kit came
export const geo142b = (name, o) => (N142B ? geo613(KEY142, name, o) : null);
// one material slot of a swapped piece (its own indexed geometry, the kit's colours), for a piece drawn in two parts
export const piece142Slot = (name, kind) => (N142B && DATA[KEY142] ? KITS[KEY142].geo(name, kind) : null);
// a lamp's piece in two: { body, glass } — the glass (the triangles of every slot within `hb` m over and under the
// piece's flame spot and `hr` m of it across) to be drawn with the area's own glowing lamp material, as the old lamp's
// was (emissive: the kits' glass is a plain warm colour), the rest as geo613. Counted as one placement. null: the old one
export function lamp613(n, name, { spot = 'lampFlame', hb = 0.1, hr = 0.2, count = true } = {}) {
  const g = geo613(n, name, { count });
  if (!g) return null;
  const key = n + ':' + name + '/lamp';
  if (ONE.has(key)) return ONE.get(key);
  const f = DATA[n].pieces[name].spots?.[spot]?.p;
  if (!f) { const r = { body: g, glass: null }; ONE.set(key, r); return r; }
  const P = g.attributes.position, I = g.index.array, inG = (v) => Math.abs(P.getY(v) - f[1]) <= hb && Math.hypot(P.getX(v) - f[0], P.getZ(v) - f[2]) <= hr;
  const a = [], b = [];
  for (let t = 0; t < I.length; t += 3) (inG(I[t]) && inG(I[t + 1]) && inG(I[t + 2]) ? b : a).push(I[t], I[t + 1], I[t + 2]);
  // (each part its own vertices: a merge copies every vertex of a geometry)
  const sub = (list) => {
    if (!list.length) return null;
    const map = new Map(), s = new THREE.BufferGeometry(), out = { position: [], normal: [], color: [] };
    const idx = list.map((v) => { if (!map.has(v)) { map.set(v, map.size); for (const k in out) { const A = g.attributes[k]; out[k].push(A.getX(v), A.getY(v), A.getZ(v)); } } return map.get(v); });
    for (const k in out) s.setAttribute(k, new THREE.Float32BufferAttribute(out[k], 3));
    s.setIndex(idx); s.computeBoundingSphere(); s.userData.keepUV = true; s.userData.kit613 = n + ':' + name;
    return s;
  };
  const r = { body: sub(a), glass: sub(b) };
  ONE.set(key, r);
  return r;
}
// a copy of a piece's geometry with its colours times (hex / base) per channel: an old maker's colour option kept
// (a darker barrel), cached
export function tint613(g, hex, base) {
  if (!g || !hex || hex === base) return g;
  const key = (g.userData.kit613 || g.uuid) + '/tint' + hex + base + (g.index ? '' : 'n');
  if (ONE.has(key)) return ONE.get(key);
  const a = new THREE.Color(hex), b = new THREE.Color(base), t = g.clone(), C = t.attributes.color, out = new Float32Array(C.array);
  const k = [a.r / Math.max(1e-3, b.r), a.g / Math.max(1e-3, b.g), a.b / Math.max(1e-3, b.b)];
  for (let i = 0; i < C.count; i++) for (let j = 0; j < 3; j++) out[3 * i + j] = Math.min(1, out[3 * i + j] * k[j]);
  t.setAttribute('color', new THREE.BufferAttribute(out, 3));
  t.userData = { ...g.userData };
  ONE.set(key, t);
  return t;
}
// PROPS-138B: the part of a piece whose triangles all lie where `inside(x, y, z)` holds (or, `out`, the rest): a railing
// bay's post apart from its rails, so a run of n bays draws n + 1 posts and each bay's rails stretch to its length.
// Cached by `tag`; null when off, not loaded or empty. Not counted (the caller counts its placements with geo613).
export function part613(n, name, tag, inside, out = false) {
  const g = geo613(n, name, { count: false });
  if (!g) return null;
  const key = n + ':' + name + '/part' + tag + (out ? '-' : '+');
  if (ONE.has(key)) return ONE.get(key);
  const P = g.attributes.position, I = g.index.array, keep = [];
  const ok = (v) => inside(P.getX(v), P.getY(v), P.getZ(v));
  for (let t = 0; t < I.length; t += 3) if ((ok(I[t]) && ok(I[t + 1]) && ok(I[t + 2])) !== out) keep.push(I[t], I[t + 1], I[t + 2]);
  let s = null;
  if (keep.length) {
    const map = new Map(), A = { position: [], normal: [], color: [] };
    const idx = keep.map((v) => { if (!map.has(v)) { map.set(v, map.size); for (const k in A) { const B = g.attributes[k]; A[k].push(B.getX(v), B.getY(v), B.getZ(v)); } } return map.get(v); });
    s = new THREE.BufferGeometry();
    for (const k in A) s.setAttribute(k, new THREE.Float32BufferAttribute(A[k], 3));
    s.setIndex(idx); s.computeBoundingSphere(); s.computeBoundingBox(); s.userData.keepUV = true; s.userData.kit613 = key;
  }
  ONE.set(key, s);
  return s;
}
// the piece's data (spots, colliders, bounds), or null
export const piece613 = (n, name) => (KITS[n]?.on && DATA[n]?.pieces?.[name]) || null;
// the one material every piece is drawn with (the game's shared white vertex-colour material)
export const mat613 = () => VC();
// the triangles of a piece (the guard's sums)
export const tris613 = (n, name) => DATA[n]?.pieces?.[name]?.tris ?? null;

// ---------------------------------------------------------------- the hands (ORDER-134, HANDS-134.md)
// What a resident holds while a work pose plays: the pose (and, for a walker, its stop's act) names the prop; it is put
// in the right hand (rig.j.armR.hand: fingers along -y, palm +x) at the kit's grip spot, scaled to metres (1 / the
// hand's world scale), one small mesh on the shared vertex-colour material, no shadow. Shown only while the pose holds:
// gone when the pose ends, when the hands' layer stands the action down (rig.standFor: the rig then plays idle), while
// the person is drawn at its lower detail, or while it carries something of its own (walkers.js CARRY). The kit is
// fetched the first time a pose that holds something is seen in play (not behind the title: nothing is fetched at the
// game's start). Nothing of it is saved. Twinsen holds none.
const HOLD = {
  tinker: (act) => (act === 'browse' ? 'ledger' : 'hammer'),
  kneelWork: () => 'trowel',
  potting: () => 'wateringCan',
  wipe: () => 'rag',
  setDown: () => 'basket',
  touchWater: () => 'bucket',
  reach: (act) => (act === 'draw' ? 'bucket' : null),   // (warm: a hand held out to a heat post; nothing in it)
  use: () => 'wrench',
};
export const HOLD_POSES = Object.keys(HOLD);
// GAR-613 (the user, 7.12: Garrick at the lane's drinking fountain, "this is weird": a bucket held up at his chest).
// (1) A stop may name what is held there (`hold: 'wateringCan'`, or `hold: null` for nothing): a 'draw' is a can filled
//     at a tap, a bucket at a well, nothing at a jar, a gauge, a stack (walkrounds.js, islandlife.js; the story rounds'
//     stops, roomlife.js, are not read here: their 'draw' holds nothing, as before).
// (2) A thing that hangs from its handle (a piece with a `base` spot: the bucket, the can, the basket) hangs: upright,
//     whatever way the hand is turned, a can's spout to the holder's right. A hand at a face (`reach`) had its fingers
//     up, and the bucket stood upside down over the fist. Laid on a top (the hands' layer's plan is a top: `potting`,
//     `setDown`, `touchWater`) it stays as the hand has it. The hands' layer (workhands.js aim) takes the hand back from
//     the face by the hanging thing's half-depth (S.hang), so the thing's body is before the face, not in it.
// ?gar613=old: as before
const GAR613 = typeof location === 'undefined' || !/[?&]gar613=old\b/.test(location.search);
const _q = new THREE.Quaternion(), _qy = new THREE.Quaternion(), _Y = new THREE.Vector3(0, 1, 0);
function hangIt(actor, rig, S, hand) {
  const pc = DATA[134]?.pieces?.[S.name], m = S.mesh;
  const top = actor._wh?.P?.kind === 'top';
  if (!pc?.spots?.base || top) { if (S.lv) { m.quaternion.identity(); S.lv = false; } S.hang = null; return; }
  hand.updateWorldMatrix(true, false); hand.getWorldQuaternion(_q);
  _qy.setFromAxisAngle(_Y, rig.root.rotation.y - Math.PI / 2);
  m.quaternion.copy(_q.invert()).multiply(_qy);
  S.lv = true;
  const b = pc.bounds;   // (its depth along the holder's facing is its own x, once turned)
  S.hang = { hd: Math.max(-b[0], b[3]), h: -b[1] };
}
export const HELD613 = new Set();   // (the people that have had a prop in hand: the guard's check that it is gone when the pose ends)
export const HANDS613 = { shown: 0, by: {} };   // (the guard: how many props are in hands now, and which)
const _s = new THREE.Vector3();
export function hand613(actor, rig) {
  const H = actor._h613, hand = rig.j?.armR?.hand;
  const anim = rig.standFor && rig.standFor === rig.anim ? null : rig.anim;
  const st0 = actor.stops?.[actor.ri];
  let name = anim && HOLD[anim] ? (GAR613 && st0 && st0.hold !== undefined ? st0.hold : HOLD[anim](st0?.act)) : null;
  if (name && H?.name && H.anim === anim) name = H.name;   // (chosen when the pose starts: a walker's next stop read mid-pose does not swap it)
  const st = actor.game?.state;
  if (name && (HANDS613.off || st === 'title' || st === 'loading' || !hand || actor.carryMesh || !rig.root.visible || (rig.lodN | 0) > 1 || /twinsen/i.test(actor.def?.char || '') || actor === actor.game?.hero)) name = null;
  if (name && !DATA[134]) { if (P134) load613(134); name = null; }
  if ((H?.name || null) === name) { if (GAR613 && name) hangIt(actor, rig, H, hand); return; }
  if (H?.name) { HANDS613.shown--; HANDS613.by[H.name]--; }
  if (H) { H.name = null; H.hang = null; }
  const g = name ? geo613(134, name, { count: false }) : null;
  if (!g) { if (H?.mesh) H.mesh.visible = false; return; }
  const S = actor._h613 || (actor._h613 = { mesh: null, name: null });
  if (!S.mesh) { S.mesh = new THREE.Mesh(g, VC()); S.mesh.castShadow = false; S.mesh.receiveShadow = false; S.mesh.name = 'hand613'; HELD613.add(actor); }
  const m = S.mesh, gh = DATA[134].pieces[name].spots.grip.hand;
  if (m.parent !== hand) hand.add(m);
  m.geometry = g;
  m.position.set(gh[0], gh[1], gh[2]);
  hand.getWorldScale(_s);
  m.scale.setScalar(1 / Math.max(1e-3, _s.y));
  m.visible = true; S.name = name; S.anim = anim;
  if (GAR613) hangIt(actor, rig, S, hand); else m.quaternion.identity();
  HANDS613.shown++; HANDS613.by[name] = (HANDS613.by[name] || 0) + 1;
}
