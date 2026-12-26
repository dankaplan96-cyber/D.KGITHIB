// FINISH-2112, Desert Island: the flight from the quay street's level end up to the Port Ludo arch (finish2112.js
// QUAY2112). One built stair in the harbour's stone, as the plaza's and the forecourt's (desertold.js: stair1812, no
// cheeks: the ground beside it is at its treads), eight even risers; a plain box collider under each tread, overlapping
// the next by 16 cm (physics reads a box 5 cm in from its edge: at 4 cm a 5.5 cm seam stood him on the sand under it,
// and he stands on a tread where its 3 cm nosing is drawn, no further). ?finish2112=old: none.
import { FINISH2112, QUAY2112 } from './finish2112.js';
import { KB2412 } from './keshbeach2412.js';   // (KESHBEACH-2412: no flight: sand up to the lane's end)
import { stair1812 } from './stair1812.js';
import { bbox } from './kit.js';
import { KESHWALK } from './walknav.js';

export function buildFinishDesert({ B, col, H, W }) {
  if (!FINISH2112 || KB2412) return;
  const Q = QUAY2112, run = (Q.x1 - Q.x0) / Q.n, rise = (Q.y1 - Q.y0) / Q.n, pieces = [];
  for (let k = 0; k < Q.n; k++) {   // (k 0 the top step: v from the top tread's back edge, down and out along -x)
    const top = Q.y1 - k * rise, xa = Q.x1 - (k + 1) * run, xb = Q.x1 - k * run, bot = Math.min(H(xa, Q.z), H(xa, Q.z - Q.hw), H(xa, Q.z + Q.hw)) - 0.3;
    pieces.push({ k, va: k * run, vb: (k + 1) * run, top, bot, ul: -Q.hw, ur: Q.hw });
    col({ type: 'box', x: (xa + xb) / 2, z: Q.z, hw: run / 2 + 0.08, hd: Q.hw, top, ...(KESHWALK ? { deck: true } : {}) });   // (KESHWALK-2412: the residents walk it, walknav.js deckAt; physics stands him 5 cm in from a box's edge: 3 cm past each riser, at the nosing's edge; no seam between two)
  }
  const at = (v, u) => [Q.x1 - v, Q.z - u];
  stair1812(B, { at, ground: (v, u) => H(...at(v, u)), dir: [-1, 0], pieces, cheek: false, landing: false, seed: 79, world: (a, b) => { const w = W(a, b); return [w.x, w.z]; }, island: 'desert-quay', stone: '#d6c9b2', shade: 0.7 });
}

// FINISH-2112, the breakwater's walk (desertd5.js put, BREAKWATER-2012's paving): its slabs, one on each collider, stood
// 4, 10 and 16 mm over the collider's top by turns, each paved in its own frame. At the bend the corner's three squares
// (turned 18°, 45° and 72°) lie over one another and over the runs' ends, so their edges and the stones' breaks showed
// as overlapping flags and seams. Now each breakwater slab stands 1 cm over its collider, every one at the same height
// on a piece, and its top is paved in one frame for the whole breakwater (the island's metres, the paving's 6 m
// repeat): where two lie over one another the same stones show, and no edge is seen. ?finish2112=old: as before.
export const bwFlat = (name) => FINISH2112 && (name === 'bwCorner' || name === 'bwRun' || name === 'bwEnd');
// the slab (w × d, turned a, its top's middle at (sx, sz)) with the top's UVs in the island's frame; added at (sx, y, sz)
// unturned (its turn is in it)
export function bwSlabGeo(w, d, a, sx, sz) {
  const g = bbox(w, 0.16, d, 0, 6.0).clone(); g.rotateY(a);
  const p = g.attributes.position, n = g.attributes.normal, uv = g.attributes.uv;
  for (let i = 0; i < p.count; i++) if (n.getY(i) > 0.5) uv.setXY(i, (sx + p.getX(i)) / 6.0, (sz + p.getZ(i)) / 6.0);
  uv.needsUpdate = true;
  return g;
}
