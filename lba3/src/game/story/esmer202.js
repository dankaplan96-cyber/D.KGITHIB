// ESMERBASE-202 (P202; docs/lba-maturity/ESMERBASE-202.md): the door of the Esmers' abandoned base on Desert Island's
// volcano mound (the places: src/game/esmer202.js). A blockout behind ?esmer202=1 (off by default): no people, no
// flags, no reads yet. The door needs no flag in any chapter that visits the island. The way out answers with or without
// the switch, so a save made inside always loads: without the switch the climb is not there, so it lands at the pier.
import { E202 } from '../esmer202.js';
import { DESERT_DOCK } from '../desert.js';
import '../text/esmer202.js';

// the island's door into the base (the director's doors(): region 'desert')
export function esmerDoors(game) {
  if (!E202) return [];
  const d = game.regions?.built?.('desert')?.e202?.door;
  return d ? [{ region: 'desert', x: d.x, z: d.z, r: d.r, room: 'esmerbase' }] : [];
}
// the base's way out (as bu70's: read through game.rooms, so a load in a chapter that does not build the island has it
// built behind the exit's black first)
export function esmerExit(to, game) {
  if (to !== 'e202-out') return null;
  const D = game.rooms.desert;
  if (!E202 || !D?.e202) return { room: 'desert', x: DESERT_DOCK.x, z: DESERT_DOCK.z, a: DESERT_DOCK.a };
  const o = D.group.position, s = D.e202.out;
  return { room: 'desert', x: o.x + s.x, z: o.z + s.z, a: s.a };
}
