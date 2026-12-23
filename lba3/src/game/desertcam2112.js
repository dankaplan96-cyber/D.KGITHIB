// DESERTCAM-2112 (registry row 414; docs/lba-maturity/DESERTCAM-2112.md): the follow camera's local hints on Desert
// Island, chapter 4. Camera-only: nothing here moves, adds or removes anything the player walks on or bumps into; the
// mechanisms are the ones the island already uses (roomocc.js volumes, as DP1-BREAK gave the café, the bazaar and the
// arch; awningfade.js, as the stall and the café canvases fade).
//   1. The sand-horn's cave (S184, rooms161m.js MOUTHS.monsterroom): its crag is drawn up to ~1 m over the colliders the
//      camera reads (the mass behind the mouth: top 3.6 m over the sill, the drawn crown ~4.5 m), so coming out of the
//      cave the follow camera stood behind the rock and he showed only as the silhouette. The camera gets the crag's
//      shape as drawn: three bands behind the mouth, each as high as the rock's own vertices in it. The crag is built the
//      first time the island's doors are asked for (cave161mDoors), so this is added on the first frame it exists.
//   2. The research post's gate sign (desert.js, "SUNBRIDGE PROJECT · RESEARCH POST", 3.4 × 0.9 m at 2.85–3.75 m over
//      the gate): walking on from the gate into the yard, the follow camera behind and above him looked at the board and
//      he showed only as the silhouette on it. It fades to a quarter while it crosses the camera's line to him
//      (awningFade), as the canvases do; kept out of the draw merges (userData.keep) so it can.
// ?desertcam2112=old: none of it (the island's camera exactly as before).
import { roomOcc } from './roomocc.js';
import { awningFade } from './awningfade.js';
import { MOUTHS } from './rooms161m.js';

export const DESERTCAM2112 = typeof location === 'undefined' || !/[?&]desertcam2112=old\b/.test(location.search);

// the crag's bands behind the mouth (v: metres out of the mouth, negative into the rock): from the opening's plane back
const CRAG_BANDS = [[-0.55, -1.3], [-1.3, -2.6], [-2.6, -6]];

// the S184 crag's volumes from its drawn vertices (world); null while the crag is not built
function cragVolumes(R, occ) {
  const D = globalThis.game?.regions?.built?.('desert');
  const crag = D?._c161m?.grp?.getObjectByName('cave161m-crag');
  if (!crag?.geometry?.attributes?.position) return null;
  const m = MOUTHS.monsterroom, o = R.group.position, ry = m.ry, cr = Math.cos(ry), sr = Math.sin(ry);
  const mx = o.x + m.x, mz = o.z + m.z;   // (the mouth's middle: mouthAt(m, 0, 0, o))
  crag.updateWorldMatrix(true, false);
  const pos = crag.geometry.attributes.position, v3 = crag.position.clone(), out = [];
  const bands = CRAG_BANDS.map(() => ({ u0: Infinity, u1: -Infinity, y1: -Infinity, n: 0 }));
  for (let i = 0; i < pos.count; i++) {
    v3.fromBufferAttribute(pos, i).applyMatrix4(crag.matrixWorld);
    // (world → the mouth's frame: u across, v out of it; mouthAt's inverse)
    const dx = v3.x - mx, dz = v3.z - mz, u = dx * cr - dz * sr, v = dx * sr + dz * cr;
    for (let k = 0; k < CRAG_BANDS.length; k++) {
      const [va, vb] = CRAG_BANDS[k];
      if (v > va || v < vb) continue;
      const b = bands[k]; b.u0 = Math.min(b.u0, u); b.u1 = Math.max(b.u1, u); b.y1 = Math.max(b.y1, v3.y); b.n++;
    }
  }
  const y0 = (D._c161m.y0 ?? 0) - 1;
  for (let k = 0; k < CRAG_BANDS.length; k++) {
    const b = bands[k]; if (!b.n) continue;
    const [va, vb] = CRAG_BANDS[k], uc = (b.u0 + b.u1) / 2, vc = (va + vb) / 2;
    out.push(occ.add({ kind: 'box', x: mx + uc * cr + vc * sr, z: mz - uc * sr + vc * cr, rot: ry, hw: (b.u1 - b.u0) / 2, hd: (va - vb) / 2, y0, y1: b.y1, name: 'desertcam2112 S184 crag ' + k }));
  }
  return out;
}

export function buildDesertCam2112({ R, group, updaters, physics }) {
  if (!DESERTCAM2112) return;
  const occ = roomOcc(R, physics.terrain);
  R.desertCam2112 = { crag: null, sign: null };
  // 2. the research post's gate sign: the 3.4 × 0.9 m board by the post's read spot (desert.js: x0 − 0.1 of the gate,
  //    the read 2.2 m before it)
  const rd = R.reads?.find((r) => r.id === 'post');
  const sign = rd && group.children.find((c) => c.isMesh && Math.abs(c.scale.x - 3.4) < 1e-3 && Math.abs(c.scale.y - 0.9) < 1e-3 && Math.hypot(c.position.x + group.position.x - rd.x, c.position.z + group.position.z - rd.z) < 3.5);
  if (sign) { sign.userData.keep = true; awningFade(sign, updaters, { room: 'desert', shoulders: true }); R.desertCam2112.sign = sign; }
  // 1. the S184 crag, once it stands
  updaters.push(() => { if (!R.desertCam2112.crag && globalThis.game?.room === R) R.desertCam2112.crag = cragVolumes(R, occ); });
}
