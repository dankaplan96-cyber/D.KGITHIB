// ESMERBASE-202 (P202; docs/lba-maturity/ESMERBASE-202.md): the ways into and through the Esmers' old base under the
// mesa south-west of the Hacienda (the places: src/game/esmer202.js). The default; ?esmer202=old turns it off.
//   In:   the round door on the climb's landing → the entrance hall; the broken quarter of the X lid on the top → the
//         hangar, at the shaft's ladder.
//   Out:  the same ways back (every way in has a way out). Between the rooms: doorways (the hall ↔ the dormitory, the hall
//         ↔ the lobby) and the service stair (the lobby ↔ the hangar's gallery), which always works; and the lift (the
//         lobby ↔ the hangar's floor: a call button at both ends brings the car, slowly, then a ride).
//   Reads: the watch desk's console, the child's drawing, the shuttle, the shaft (the rooms'); the lid (the island's
//         reads, story/desertlife.js).
// State: one optional flag, e202_liftDown (the car is at the hangar); absent, it is upstairs: an older save has it there.
// Standing in an empty cage brings the car at once (a save made there): he is never shut in. The ways out answer with or
// without the switch, so a save made inside always loads: without it the climb and the lid are not there, so they land at
// the pier.
import { t } from '../i18n.js';
import { E202, EB, EBR, LIFT, liftSet } from '../esmer202.js';
import { DESERT_DOCK } from '../desert.js';
import '../text/esmer202.js';

const ROOMS = ['esmerbase', 'esmerdorm', 'esmerlobby', 'esmerhangar'];
const CENTRE = { esmerbase: EB.baseAt, esmerdorm: EB.dormAt, esmerlobby: EB.lobbyAt, esmerhangar: EB.hangarAt };
const at = (room, p) => ({ x: CENTRE[room].x + p.x, z: CENTRE[room].z + p.z });
const LIFT_ROOM = { upper: 'esmerlobby', lower: 'esmerhangar' };
const LIFT_T = 4.5;   // (twelve years on: the car takes its time, its lamp sputtering)

// the lift's place from the save: read again whenever the game's flags are a new object (a load, a new game)
function syncLift(game) {
  if (LIFT.flags === game.flags) return;
  LIFT.flags = game.flags; LIFT.target = null; LIFT.t = 0;
  LIFT.at = game.flags.e202_liftDown ? 'lower' : 'upper';
}

// the island's ways in (the director's doors(): region 'desert'); the lid's lands at the shaft's ladder
export function esmerDoors(game) {
  if (!E202) return [];
  const e = game.regions?.built?.('desert')?.e202;
  if (!e?.door) return [];
  const H = EBR.hangar.fromHatch;
  return [{ region: 'desert', x: e.door.x, z: e.door.z, r: e.door.r, room: 'esmerbase' },
    { region: 'desert', x: e.hatch.x, z: e.hatch.z, r: e.hatch.r, room: 'esmerhangar', spawn: { ...at('esmerhangar', H), a: H.a } }];
}
// the ways out (as bu70's: read through game.rooms, so a load in a chapter that does not build the island has it built
// behind the exit's black first)
export function esmerExit(to, game) {
  if (to !== 'e202-out' && to !== 'e202-hatch-out') return null;
  const D = game.rooms.desert;
  if (!E202 || !D?.e202) return { room: 'desert', x: DESERT_DOCK.x, z: DESERT_DOCK.z, a: DESERT_DOCK.a };
  const o = D.group.position, s = to === 'e202-out' ? D.e202.out : D.e202.hatchOut;
  return { room: 'desert', x: o.x + s.x, z: o.z + s.z, a: s.a };
}

// the rooms' reads and the lift (whenever he is in one of the rooms: a save inside loads without the switch too)
export function esmerInteractables(game, consider, dist) {
  const R = game.room;
  if (!R || !ROOMS.includes(R.id) || !R.e202) return;
  syncLift(game);
  const b = game.hero.body; if (b && b !== 'twinsen') return;
  for (const r of R.e202.reads) if (r.y == null || Math.abs(game.hero.pos.y - r.y) < 1.2) consider(dist(r.x, r.z), r.r, { kind: 'e202_read', id: r.id, x: r.x, z: r.z, label: r.label });
  const L = R.e202.lift; if (!L) return;
  const p = game.hero.pos, inCage = p.x > L.cage.x0 && p.x < L.cage.x1 && p.z > L.cage.z0 && p.z < L.cage.z1;
  // (never shut in: standing in the cage — a save made there, the car gone — the car is here)
  if (inCage && LIFT.at !== L.floor && !LIFT.target) liftSet(L.floor);
  if (LIFT.target) return;
  if (LIFT.at !== L.floor) consider(dist(L.button.x, L.button.z), 1.0, { kind: 'e202_call', x: L.button.x, z: L.button.z, label: 'p_l69_call' });
  else if (inCage) consider(dist(L.car.x, L.car.z), 1.3, { kind: 'e202_ride', x: L.car.x, z: L.car.z, label: L.floor === 'upper' ? 'p_l69_down' : 'p_l69_up' });
}
export function esmerInteract(game, it) {
  const g = game;
  if (it?.kind === 'e202_read') { g.audio.play('paper'); g.say('', [t(it.id)]); return true; }
  if (it?.kind === 'e202_call') {
    syncLift(g);
    const L = g.room?.e202?.lift; if (!L || LIFT.target) return true;
    LIFT.target = L.floor; LIFT.t = LIFT_T;
    g.audio.play('lever'); g.audio.play('liftWinch');
    return true;
  }
  if (it?.kind === 'e202_ride') {
    syncLift(g);
    const L = g.room?.e202?.lift; if (!L) return true;
    const floor = L.floor === 'upper' ? 'lower' : 'upper', to = LIFT_ROOM[floor], S = floor === 'upper' ? EBR.lobby : EBR.hangar;
    g.audio.play('lever'); g.audio.play('liftWinch');
    LIFT.target = null; LIFT.t = 0; liftSet(floor);
    g.enterRoom(to, { ...at(to, { x: S.lift.x, z: S.lift.z + 0.2 }), a: 0 });
    return true;
  }
  return false;
}
