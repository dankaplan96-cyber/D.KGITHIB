// DENSE-512: the sign pieces of every area from the placement recorder's collection (tests/lib/placejudge.mjs, as
// tests/world-sense.mjs reads it), and the pairs of signs standing close together. A sign: a piece its maker names as one
// (world-sense's SIGN rule). Pieces whose middles are within MERGE m of each other are one sign (a
// post and its arms, a board and its frame). A shop's name on its wall (a blade sign, a hanging sign, a globe sign, a
// sign plate or plaque on a door) is the shop's, not a sign standing in his way: those are left out (WALL).
import { pieces } from './placejudge.mjs';
export const SIGN = /sign|notice|placard|plaque|poster|timetable|departure|^board|Board$|board-|warn|stopPost|CartStops|milestone|waymark/i;
export const NOT_SIGN = /cupboard|sideboard|keyboard|boardwalk|floorboard|clipboard|signal|^design|assign|^boards$|surfboard|skateboard|dashboard|ironingBoard|boarding|toolBoard|chalkboard|blackboard/i;
export const isSign = (n) => SIGN.test(n) && !NOT_SIGN.test(n);
const MERGE = 1.2;
export const WALL = /bladeSign|hangingSign|globeSign|signPlate|plaque|shopSign|fascia/i;
export function signsOf(data) {
  const out = [];
  for (const [area, A] of Object.entries(data)) {
    const c = [];
    const { list } = pieces(A);
    for (const P of list) if (isSign(P.name) || (P.name === 'custom' && /noticeBoard|plaqueTex|signPlate|signMat|hangingSign/.test(P.f.src))) c.push({ name: P.name === 'custom' ? 'custom:' + ((P.f.src || '').match(/noticeBoard|plaqueTex|signPlate|signMat|hangingSign/) || [''])[0] : P.name, mid: P.mid });
    for (const P of A.out?.pieces || []) {
      const name = P.name || P.maker || '';
      if (!isSign(name)) continue;
      c.push({ name, mid: P.mid });
    }
    for (const s of c) {
      if (WALL.test(s.name) || !s.mid) continue;
      const m = out.find((q) => q.area === area && Math.hypot(q.x - s.mid[0], q.z - s.mid[1]) < MERGE);
      if (m) { if (!m.names.includes(s.name)) m.names.push(s.name); continue; }
      out.push({ area, x: s.mid[0], z: s.mid[1], names: [s.name] });
    }
  }
  return out;
}
export function pairsOf(signs, under) {
  const out = [];
  for (let i = 0; i < signs.length; i++) for (let j = i + 1; j < signs.length; j++) {
    const a = signs[i], b = signs[j]; if (a.area !== b.area) continue;
    const d = Math.hypot(a.x - b.x, a.z - b.z);
    if (d < under) out.push({ area: a.area, d: +d.toFixed(2), a: `${a.names.join('+')} (${a.x.toFixed(1)}, ${a.z.toFixed(1)})`, b: `${b.names.join('+')} (${b.x.toFixed(1)}, ${b.z.toFixed(1)})`, ax: a.x, az: a.z, bx: b.x, bz: b.z });
  }
  return out.sort((p, q) => p.d - q.d);
}
