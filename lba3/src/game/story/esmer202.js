// ESMERBASE-202 (P202; docs/lba-maturity/ESMERBASE-202.md): the ways into and through the Esmers' old base under the
// mesa south-west of the Hacienda (the places: src/game/esmer202.js). The default; ?esmer202=old turns it off.
//   In:   the round door on the climb's landing → the entrance hall; the broken quarter of the X lid on the top → the
//         hangar, at the shaft's ladder.
//   Out:  the same ways back (every way in has a way out). Between the rooms: doorways (the hall ↔ the dormitory, the hall
//         ↔ the lobby) and the service stair (the lobby ↔ the hangar's gallery), which always works; and the lift (the
//         lobby ↔ the hangar's floor: a call button at both ends brings the car, slowly, then a ride).
//   Reads: the watch desk's console, the child's drawing, the shuttle, the shaft (the rooms'); the lid (the island's
//         reads, story/desertlife.js).
// ESMER-613 (DEADENDS-613 C1/C3, the user's pick 8.12; the default, ?esmer613=old: as before; esmer202.js E613):
//   The console: four picture keys (a square, a circle, a wave, a lamp). Pressed in the order of the child's chalk drawing
//     in the dormitory (the pad, an arrow up to the ship, an arrow on to the lamp: square, circle, lamp), the word stops
//     blinking, a drawer gives 15 kashes (no clover leaf: CLOVER-BALANCE) and he copies the word (an inventory note;
//     Neska at the Esmer trading house reads it: story/shops.js). A wrong three: the keys click back up (a sound, a line),
//     nothing lost; from the second, his hint toward the drawing. Leaving the keys half pressed: they reset.
//   The bulkhead in the hall: bolted from this side. E draws the bolts; the plate slides aside on the passage to the
//     Hacienda's yard (exit 'e613-yard': out at the iron door). From then the yard's iron door is a way in (to the hall,
//     before the bulkhead). Before, the yard side has one line: bolted from the other side.
//   Flags (new, optional; an older save has none: the keys unsolved, the bolts shut): e613_solved (set before the pay:
//     paid once), e613_miss (wrong threes, for the hint), e613_bolt, e613_read (Neska read it: shops.js).
//   Nobody shut in: the yard has its old gate gap (desertold.js); a save made in the yard and loaded where the yard is shut
//     in again (?esmer613=old, ?esmer202=old) is put outside its gate's place; the exit answers without the switch (dock).
// State: one optional flag, e202_liftDown (the car is at the hangar); absent, it is upstairs: an older save has it there.
// Standing in an empty cage brings the car at once (a save made there): he is never shut in. The ways out answer with or
// without the switch, so a save made inside always loads: without it the climb and the lid are not there, so they land at
// the pier.
import { boxOf } from '../said2612.js';
import { t } from '../i18n.js';
import { E202, E613, EB, EBR, LIFT, SEAL, liftSet } from '../esmer202.js';
import { DESERT_DOCK } from '../desert.js';
import { D73 } from '../desert73.js';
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

// ESMER-613: the console's keys and the bulkhead's bolts from the save's flags (every frame: cheap); on a load or a new
// game (a new flags object) the bulkhead and the yard's door take their place at once, and keys half pressed are let go
const KEYS = ['square', 'circle', 'wave', 'lamp'];
export const E613_ORDER = ['square', 'circle', 'lamp'];   // (the drawing: the pad, up to the ship, on to the lamp)
export const E613_PAY = 15;
const PRESS = { seq: [], flags: null };
function syncSeal(game) {
  const f = game.flags;
  SEAL.open = E613 && !!f.e613_bolt; SEAL.solved = E613 && !!f.e613_solved;
  if (PRESS.flags !== f) { PRESS.flags = f; PRESS.seq = []; game.regions?.built?.('esmerbase')?.e202?.seal?.snap(); }
  game.regions?.built?.('desert')?.e202?.yardDoor?.set(SEAL.open);
}

// the island's ways in (the director's doors(): region 'desert'); the lid's lands at the shaft's ladder; ESMER-613: the
// yard's iron door once its bolts are drawn, into the hall before the bulkhead
export function esmerDoors(game) {
  if (!E202) return [];
  const e = game.regions?.built?.('desert')?.e202;
  if (!e?.door) return [];
  if (E613) syncSeal(game);
  const H = EBR.hangar.fromHatch, Y = EBR.hall.fromYard;
  const out = [{ region: 'desert', x: e.door.x, z: e.door.z, r: e.door.r, room: 'esmerbase' },
    { region: 'desert', x: e.hatch.x, z: e.hatch.z, r: e.hatch.r, room: 'esmerhangar', spawn: { ...at('esmerhangar', H), a: H.a } }];
  if (E613 && SEAL.open && e.yard) out.push({ region: 'desert', x: e.yard.x, z: e.yard.z, r: e.yard.r, room: 'esmerbase', spawn: { ...at('esmerbase', { x: -EBR.hall.W / 2 + Y.dx, z: EBR.hall.sealZ }), a: Y.a } });
  return out;
}
// the ways out (as bu70's: read through game.rooms, so a load in a chapter that does not build the island has it built
// behind the exit's black first)
// (ESMER-613: 'e613-yard', the bulkhead's passage, out at the yard's iron door; without its place, the round door's)
export function esmerExit(to, game) {
  if (to !== 'e202-out' && to !== 'e202-hatch-out' && to !== 'e613-yard') return null;
  const D = game.rooms.desert;
  if (!E202 || !D?.e202) return { room: 'desert', x: DESERT_DOCK.x, z: DESERT_DOCK.z, a: DESERT_DOCK.a };
  const o = D.group.position, s = to === 'e202-out' ? D.e202.out : to === 'e613-yard' ? D.e202.yardOut || D.e202.out : D.e202.hatchOut;
  return { room: 'desert', x: o.x + s.x, z: o.z + s.z, a: s.a };
}

// ESMER-613 on the island: the yard's iron door before its bolts are drawn (one line); and a save made in the yard,
// loaded where the yard is shut in again (?esmer613=old, ?esmer202=old: no gate gap), put outside the gap's place.
// (Without the switch nothing else happens here: the yard can't be reached then, so the old game never meets it.)
function yardThings(game, consider, dist) {
  const D = game.room, h = game.hero;
  if (D73 && !E613) {
    if (game.state !== 'play' || !D.group) return;
    const o = D.group.position, B = EB.yard.box, lx = h.pos.x - o.x, lz = h.pos.z - o.z;
    if (lx > B.x0 && lx < B.x1 && lz > B.z0 && lz < B.z1) {
      const q = EB.yard.rescue, x = o.x + q.x, z = o.z + q.z;
      h.pos.set(x, game.physics.groundAt(x, z, h.pos.y + 4), z); h.vy = 0; h.onGround = true; game.lastSafe = { x, z }; game.camRig?.snap?.();
    }
    return;
  }
  if (!E613 || SEAL.open) return;
  const Y = D.e202?.yard; if (!Y) return;
  const b = h.body; if (b && b !== 'twinsen') return;
  consider(dist(Y.x, Y.z), Y.r + 0.6, { kind: 'e613_yard', x: Y.x, z: Y.z, label: 'p_open' });
}

// the rooms' reads and the lift (whenever he is in one of the rooms: a save inside loads without the switch too)
export function esmerInteractables(game, consider, dist) {
  const R = game.room;
  if (R?.id === 'desert') { if (E613) syncSeal(game); yardThings(game, consider, dist); return; }
  if (!R || !ROOMS.includes(R.id) || !R.e202) return;
  syncLift(game);
  if (E613) syncSeal(game);
  const b = game.hero.body; if (b && b !== 'twinsen') return;
  for (const r of R.e202.reads) if (r.y == null || Math.abs(game.hero.pos.y - r.y) < 1.2) consider(dist(r.x, r.z), r.r, { kind: 'e202_read', id: r.id, x: r.x, z: r.z, label: r.label });
  // ESMER-613: the console's keys (a read once solved), the bulkhead's bolts (until drawn: from the hall's floor)
  const C = R.e202.console, S = R.e202.seal;
  if (C && Math.abs(game.hero.pos.y - C.y) < 1.2) consider(dist(C.x, C.z), C.r, { kind: 'e613_console', x: C.x, z: C.z, label: SEAL.solved ? 'p_read' : 'p_e613_keys' });
  if (S && !SEAL.open && game.hero.pos.y < 1.2) consider(dist(S.x, S.z), S.r, { kind: 'e613_bolt', x: S.x, z: S.z, label: 'p_e613_bolt' });
  const L = R.e202.lift; if (!L) return;
  const p = game.hero.pos, inCage = p.x > L.cage.x0 && p.x < L.cage.x1 && p.z > L.cage.z0 && p.z < L.cage.z1;
  // (never shut in: standing in the cage — a save made there, the car gone — the car is here)
  if (inCage && LIFT.at !== L.floor && !LIFT.target) liftSet(L.floor);
  if (LIFT.target) return;
  if (LIFT.at !== L.floor) consider(dist(L.button.x, L.button.z), 1.0, { kind: 'e202_call', x: L.button.x, z: L.button.z, label: 'p_l69_call' });
  else if (inCage) consider(dist(L.car.x, L.car.z), 1.3, { kind: 'e202_ride', x: L.car.x, z: L.car.z, label: L.floor === 'upper' ? 'p_l69_down' : 'p_l69_up' });
}
// ESMER-613: the console's keys. E: its line, then the keys (the shops' list); a key pressed stays down (not offered
// again) until three are down, then they are read against the drawing's order
function keysMenu(g) {
  const seq = PRESS.seq;
  g.openMenu('e613_keys', KEYS.map((id) => ({ key: 'e613_k_' + id, id, note: seq.includes(id) ? 'e613_down' : '', disabled: seq.includes(id) })), (o) => press(g, o.id));
}
function press(g, id) {
  const f = g.flags, h = g.hero;
  if (f.e613_solved) return;
  const seq = PRESS.seq; seq.push(id);
  g.audio.play('tClick');
  if (seq.length < E613_ORDER.length) { keysMenu(g); return; }
  const ok = seq.every((k, i) => k === E613_ORDER[i]);
  PRESS.seq = [];
  if (!ok) {
    // (nothing lost: the keys come back up; from the second wrong three, his thought toward the drawing)
    f.e613_miss = (f.e613_miss || 0) + 1;
    g.audio.play('deny');
    g.say('', [t('e613_wrong')], f.e613_miss >= 2 ? () => g.say('n_hero', [t('e613_hint')], null, h) : null);
    return;
  }
  // solved: the flag before the pay (once, whatever the order of saves and loads), then the lines
  f.e613_solved = true; SEAL.solved = true;
  h.coins += E613_PAY;
  g.audio.play('bonus'); g.audio.play('coin');
  g.hud.toast('a_toast_kashes', { n: E613_PAY }); g.hud.stats?.(h);
  g.save(false);
  g.say('', [t('e613_solved')], () => g.say('n_hero', [t('e613_tw_copy')], () => g.hud.toast('e613_toast_word'), h));
}
export function esmerInteract(game, it) {
  const g = game;
  if (it?.kind === 'e202_read') { g.audio.play('paper'); g.say(boxOf(it.id), [t(it.id)]); return true; }
  if (it?.kind === 'e613_console') {
    if (g.flags.e613_solved) { g.audio.play('paper'); g.say('', [t('e613_console_done')]); return true; }
    PRESS.seq = [];
    g.audio.play('tClick');
    g.say('', [t('e613_console')], () => keysMenu(g));
    return true;
  }
  if (it?.kind === 'e613_bolt') {
    const f = g.flags, h = g.hero;
    if (f.e613_bolt) return true;
    f.e613_bolt = true; SEAL.open = true;
    g.audio.play('clunk', h.pos); g.audio.play('door', h.pos);
    g.save(false);
    g.say('', [t('e613_bolt')]);
    return true;
  }
  if (it?.kind === 'e613_yard') { g.audio.play('doorLocked'); g.say('', [t('e613_yard')]); return true; }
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
