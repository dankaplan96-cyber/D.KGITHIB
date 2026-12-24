// TEXROUND-2312 (row 454): the texture round's switch, in one place. Everything on unless the address says otherwise:
//   ?texround2312=old            every part as before
//   ?texround2312=old-rooms      one part as before (more: old-rooms,old-ground)
//   roofs    architecture.js hipRoof: Bug Street's two pale roofs, one size of slab on every slope
//   quay     quay2312.js: the desert quay's edges one row of long stones, its paving larger
//   plaster  textures.js: the outdoor walls' plaster without its small arcs
//   rooms2   the same table: the well, the pump room, the water office, the spaceport hall, the sewers, the Hacienda's four
//            rooms, the Temple of Bu
//   bathstep rooms161.js bathShell: the raised step in the Hacienda's two baths in sand tiles
// Read once, at load. The parts: rooms (src/game/roomkinds2312.js: each kind of place its own wall and floor; props.js:
// no pink and green stains on tiles and blocks).
const Q = (() => { try { return (new URLSearchParams(globalThis.location?.search || '').get('texround2312') || '').split(','); } catch { return []; } })();
// (?texround2312=next: the rooms and parts the owner has not seen yet, too)
export const NEXT2312 = Q.includes('next');
// The parts that wait for his look: only with ?texround2312=next. A part leaves the list when he approves it.
const WAITS = new Set([]);
export const texround = (part) => !Q.includes('old') && !Q.includes('old-' + part) && (NEXT2312 || !WAITS.has(part));
