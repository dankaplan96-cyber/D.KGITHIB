// DRESS-139 beyond Citadel (the cloud's task 3, 8.12): ORDER-139's set dressing for the desert, the Hamalayi, Zeelich,
// its islands and Ballastra (docs/lba-maturity/DRESS-139.md), placed after an area is built, as the containers are
// (main.js regionBuilt, beside buildRegionContainers). Every piece of these kits is something that stands by a house:
// each is put against a drawn wall near one of the area's house doors (R.shutDoors; Ballastra, which lists none: near
// its people's places), by PLACE-325's rule for goods (containers.js goodsSpots: shut against a wall, room to stand
// beside it, off the area's kept places: people, exits, zones, searches, the region's own lanes) and never in a door's
// way. What finds no such wall is left out and listed (R.dress139.skipped). One merged mesh an area on the game's shared
// vertex-colour material; a collider a piece. `?dress139=old` (and `?props613=old`): none of it.
import * as THREE from 'three';
import { mergeGeos } from './kit.js';
import { D139, key139, fp139 } from './dress139.js';
import { geo613, piece613, mat613, ready613, load613 } from './props613.js';
import { goodsSpots, regionKeep } from './containers.js';
import { HAC, DRESS_PINS } from './deserthac2112.js';   // (DESERTHAC-2112: Desert Island's pieces keep the places they had)

// the pieces an area's houses get, in order (left out: what needs a place of its own — a pen's gate, a canal landing's
// pole, a wall top's trays, a counter's weights, a lawn's sundial)
const PLAN = {
  desert: ['potteryStack', 'waterSkins', 'cartWheel', 'dateBasket', 'rugRack', 'quern', 'saddleBags', 'clayOven', 'windChime', 'driedMat', 'groundLoom'],
  hamalayi: ['snowshoes', 'butterChurn', 'snowTools', 'cheeseShelf', 'woolBundles', 'skiRack', 'choppingBlock', 'spinningWheel', 'yokePails', 'packSaddle', 'iceBlocks', 'incenseBurner'],
  zeelich: ['alienPot', 'jarStand', 'tradeCrates', 'drumPlanter', 'sackPile', 'alienFruitCrate', 'mailPost', 'teaSet', 'hoverScooter', 'sackTruck', 'handPump', 'globeLamp'],
  isles: ['waterButt', 'fruitBasket', 'ropeCoil', 'floatsNet', 'smokerBarrel', 'eelTraps', 'buoyPile', 'fishRack', 'tarPot', 'lifebuoyPost', 'sailTrestle', 'hiveFrames'],
  ballastra: ['scales', 'fishBasket', 'amphoraRack', 'reedBundles', 'washBasin', 'gardenTools', 'potteryWheel', 'chimePipes'],
};
// how many an area takes at most (an isle is small; a town's street is long)
const MAX = { desert: 11, hamalayi: 12, zeelich: 12, isles: 4, ballastra: 4 };
// Ballastra's pieces by its three outdoor areas
const BL = { ballastra: ['scales', 'fishBasket', 'amphoraRack'], bl_arches: ['reedBundles', 'washBasin']   /* (the potter's wheel found a place its picture could not show: left out) */, bl_gardens: ['gardenTools', 'chimePipes', 'washBasin'] };
export const region139 = (id) => (id === 'desert' || id === 'hamalayi' || id === 'zeelich' ? id : id.startsWith('isle_') ? 'isles' : id === 'ballastra' || id.startsWith('bl_') ? 'ballastra' : null);

function dressArea(R, physics) {
  const reg = region139(R.id), K = reg && key139(reg);
  if (!K || !ready613(K) || R.dress139) return null;
  const out = (R.dress139 = { placed: [], skipped: [] }), o = R.group.position;
  const doors = (R.shutDoors || []).filter((d) => Number.isFinite(d.x) && Number.isFinite(d.z));
  const keep = (R._keep ||= regionKeep(R));
  const had = R.clearOf; R.clearOf = (x, z) => !keep(x, z);
  // a door's way: before it (3.2 m out, 1.3 m either side) and round it
  const doorWay = (x, z, r) => doors.some((d) => { const ry = d.ry ?? 0, nx = Math.sin(ry), nz = Math.cos(ry), dx = x - d.x, dz = z - d.z, al = dx * nx + dz * nz, ac = Math.abs(dx * nz - dz * nx);
    return (al > -1.6 && al < 3.2 && ac < 1.3 + r) || Math.hypot(dx, dz) < 2.0 + r; });
  // the seeds: beside each door along its wall (either side), then behind the house; Ballastra: round its people's places
  const seeds = [];
  for (const d of doors) { const ry = d.ry ?? 0, nx = Math.sin(ry), nz = Math.cos(ry), tx = nz, tz = -nx;
    for (const s of [1, -1]) seeds.push([d.x + tx * s * 3.6 - nx * 0.8, d.z + tz * s * 3.6 - nz * 0.8]); }
  if (!doors.length) for (const p of Object.values(R.npcSpots || {})) if (Number.isFinite(p?.x)) for (const [ax, az] of [[5, 0], [-5, 0], [0, 5], [0, -5]]) seeds.push([p.x + ax, p.z + az]);
  // (only on the area's own ground: a place listed for a room elsewhere is not a seed)
  for (let i = seeds.length - 1; i >= 0; i--) if (Math.hypot(seeds[i][0] - o.x, seeds[i][1] - o.z) > 140) seeds.splice(i, 1);
  if (!seeds.length) return out;
  // (the hive frames stand on the Mosquibees' isle only, and first there)
  const names = reg === 'ballastra' ? (BL[R.id] || []) : R.id === 'isle_mosquibee' ? ['hiveFrames', ...PLAN.isles.filter((n) => n !== 'hiveFrames')] : reg === 'isles' ? PLAN.isles.filter((n) => n !== 'hiveFrames') : PLAN[reg], max = Math.min(MAX[reg], names.length);
  // (an isle takes a different four of the twelve, by its name)
  let h = 0; for (const c of R.id) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  const first = reg === 'isles' && R.id !== 'isle_mosquibee' ? h % names.length : 0, geos = [], used = new Set(), mine = [];
  const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), UP = new THREE.Vector3(0, 1, 0), S1 = new THREE.Vector3(1, 1, 1);
  for (let k = 0, si = 0; k < max; k++) {
    const name = names[(first + k) % names.length], pc = piece613(K, name), g = pc && geo613(K, name);
    if (!g) { out.skipped.push(name + ': not in the kit'); continue; }
    const fp = fp139(pc), box = { hw: fp.hw, hd: fp.hd }, r = Math.hypot(fp.hw, fp.hd);
    let at = null;
    const pins = HAC && reg === 'desert' ? DRESS_PINS : null, pin = pins?.[name];
    if (pin) at = { x: pin[0] + o.x, z: pin[1] + o.z, ry: pin[2], gy: physics.groundAt(pin[0] + o.x, pin[1] + o.z), i: -1 };
    else if (!pins) for (let t = 0; t < seeds.length && !at; t++) { const i = (si + t) % seeds.length; if (used.has(i)) continue;
      const sp = goodsSpots(physics, R, seeds[i][0], seeds[i][1], r, box)[0];
      if (!sp || sp.ry == null || doorWay(sp.x, sp.z, r) || mine.some((m) => Math.hypot(m.x - sp.x, m.z - sp.z) < m.r + r + 1.2)) continue;
      const gy = physics.groundAt(sp.x, sp.z);
      if (!Number.isFinite(gy)) continue;
      // (level under it: its four corners within 12 cm of its middle)
      const co = Math.cos(sp.ry), sn = Math.sin(sp.ry);
      if ([[1, 1], [1, -1], [-1, 1], [-1, -1]].some(([u, v]) => Math.abs(physics.groundAt(sp.x + u * fp.hw * co + v * fp.hd * sn, sp.z - u * fp.hw * sn + v * fp.hd * co, gy + 1) - gy) > 0.12)) continue;
      at = { ...sp, gy, i };
    }
    if (!at) { out.skipped.push(name + ': no wall free by a door'); continue; }
    used.add(at.i); si = at.i + 3;   // (the next piece by another house)
    Q.setFromAxisAngle(UP, at.ry); M.compose(new THREE.Vector3(at.x - o.x, at.gy - 0.01 - o.y, at.z - o.z), Q, S1);
    geos.push([g, M.clone()]);
    physics.add({ type: 'box', x: at.x, z: at.z, hw: fp.hw, hd: fp.hd, rot: at.ry, top: at.gy + fp.top, noStand: true, block: true, seeThrough: fp.top < 1.3 });
    (R.smallThings ||= []).push({ x: at.x, z: at.z, r, top: at.gy + fp.top });
    mine.push({ x: at.x, z: at.z, r });
    out.placed.push({ name, x: +at.x.toFixed(2), z: +at.z.toFixed(2), ry: +at.ry.toFixed(2) });
  }
  if (had === undefined) delete R.clearOf; else R.clearOf = had;
  if (geos.length) {
    const m = new THREE.Mesh(mergeGeos(geos, true), mat613());
    m.name = 'dress139'; m.castShadow = true; m.receiveShadow = true; m.userData.static = true;
    R.group.add(m);
  }
  return out;
}

// every outdoor area of `rooms` not dressed yet → { areaId: { placed, skipped } }
export function buildRegionDress139(rooms, physics) {
  const out = {};
  if (!D139) return out;
  for (const R of Object.values(rooms)) { if (!R?.outdoor || !R.group || !R.id) continue;
    const K = region139(R.id) && key139(region139(R.id));
    // (an area built on the spot, before its kit came: dressed when the kit is here)
    if (K && !ready613(K) && !R.dress139 && !R._d139wait) { R._d139wait = true; load613(K).then(() => { try { if (R.group?.parent) dressArea(R, physics); } catch (e) { console.warn('dress139world:', R.id, e); } }); continue; }
    try { const r = dressArea(R, physics); if (r) out[R.id] = r; } catch (e) { console.warn('dress139world:', R.id, e); } }
  return out;
}
