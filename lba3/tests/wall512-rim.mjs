// WALL512-RIM (testers 5.12, itch "Getting stuck near the new wall", 44502558-image.jpg): in the asylum's upper hall by
// the green double doors (LBA1 cells x 36, z 15–18, level 14), where P239 put a rim two cells over the walk in place of
// the hole in the floor. A chair's slope beside the door portal's south post (x 35, z 16–17) rose to 0.19 m under the
// rim's top, so he walked up onto the 0.87 m rim and along it to the jamb, the wall top beyond, or down behind it into
// the porch's corner past the doors (cells 37.5, 15.3), boxed in by the jamb, the rim and the parapet. The twin rim by
// the coat stand (z 4–6) is the same. lba1room.js opts.rimWalls (lba1places.js): a guard 1.9 m over each rim, never
// stood on; he slides along it.
//   A  by keys from each start by the rims (the hall's floor beside them, the chair's slope), 8 ways, in Classic and in
//      Modern controls, a walk (Normal) and a run with a jump (Athletic): never on a rim, never past it (x > 36), never
//      held, and he walks back to the hall's middle freely
//   B  put in the porch's corner behind the rim (an old save could hold him there): out of the slot at once (opts.plugs:
//      a guard over it with one way out, onto the porch), and he walks on by keys
// With WALL512=old (?wall512=old) the same, for the before. SERVE=1 answers this checkout.
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = process.env.WALL512 === 'old';
const t0 = Date.now();
const log = (s, o) => console.log(`[${((Date.now() - t0) / 1000) | 0}s] ${s}`, o === undefined ? '' : JSON.stringify(o));

const { browser, page } = await launch({ width: 640, height: 360 });
page.setDefaultTimeout(600000);
await open(page, '?nocine' + (OLD ? '&wall512=old' : ''));
await menu(page, 'new');
await page.evaluate(() => {
  const G = window.game;
  G.regions.ensure('asylum', 'x');
  G.enterRoom('asylum', G.rooms.asylum.ways.front, true, true);
  for (let i = 0; i < 60 && (G.trans || G.state !== 'play'); i++) G.step(0.1);
  // (the doors' exit zones held off while he is probed: a way through the doors is not what is tested here)
  window.__exits = G.room.exits; G.room.exits = [];
});

// ---------------------------------------------------------------- A: by keys at the rims
const STARTS = [[35.5, 15.4, 14], [35.5, 16.5, 15.5], [35.5, 17.5, 15.5], [34.4, 15.4, 14], [35.5, 14.6, 14], [35.5, 4.5, 14], [35.5, 5.5, 14], [35.5, 6.6, 14]];
const A = await page.evaluate((STARTS) => {
  const G = window.game, PH = G.physics, H = G.hero, R = G.room, CH = 0.434;
  const place = (x, y, z, a) => { if (H.dead) { H.dead = false; H.deathT = 0; } H.hp = Math.max(H.hp, 8); G.heroHold = null; G.state = 'play'; H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion(); H.vy = 0; H.onGround = true; H.gravity = null; H.stuckAt = null; H.rescue = null; H.actT = 0; };
  const COMBOS = [['ArrowUp'], ['ArrowUp', 'ArrowRight'], ['ArrowRight'], ['ArrowDown', 'ArrowRight'], ['ArrowDown'], ['ArrowDown', 'ArrowLeft'], ['ArrowLeft'], ['ArrowUp', 'ArrowLeft']];
  const out = []; let n = 0;
  for (const ctl of ['classic', 'modern']) for (const [beh, jump] of [['normal', false], ['athletic', true]]) for (const [cx, cz, cy] of STARTS) for (let k = 0; k < 8; k++) {
    G.settings.controls = ctl; H.behaviour = beh;
    const s = R.cell(cx, cy, cz); place(s.x, PH.groundAt(s.x, s.z, cy * CH + 0.3), s.z, 0);
    P.release();
    if (ctl === 'classic') { H.angle = k * Math.PI / 4; G.input.keys.add('ArrowUp'); } else for (const key of COMBOS[k]) G.input.keys.add(key);
    let onRim = false, past = false;
    for (let t = 0; t < 3; t += 1 / 30) {
      if (jump && t > 0.4 && t < 0.45) { G.input.keys.add('Space'); G.input.taps.add('Space'); }
      G.step(1 / 30, 1 / 30); G.input.keys.delete('Space');
      const c = R.toCell(H.pos.x, H.pos.y, H.pos.z);
      if (H.onGround && c.x > 35.95 && c.y > 15.7 && ((c.z > 14.95 && c.z < 19) || (c.z > 3.95 && c.z < 7.05))) onRim = true;
      if (c.x > 36.05 && (c.z > 14 || c.z < 8)) past = true;
    }
    P.release(); G.step(0.2);
    const c = R.toCell(H.pos.x, H.pos.y, H.pos.z), ov = PH.overlapAt(H.pos.x, H.pos.z, H.pos.y, H.radius - 0.03);   // (in a solid, not touching it)
    // back to the hall's middle by keys (Classic: face it, Up)
    const e = { x: H.pos.x, z: H.pos.z }, back = R.cell(32, 14, cz < 10 ? 6 : 13);
    G.settings.controls = 'classic'; H.angle = Math.atan2(back.x - H.pos.x, back.z - H.pos.z); G.input.keys.add('ArrowUp'); G.step(2.5, 1 / 30); P.release();
    const moved = Math.hypot(H.pos.x - e.x, H.pos.z - e.z);
    n++;
    if (onRim || past || ov > 0.05 || moved < 0.8 || G.room?.id !== 'asylum') out.push({ ctl, beh, start: [cx, cz, cy], k, onRim, past, end: [+c.x.toFixed(2), +c.z.toFixed(2), +c.y.toFixed(2)], overlap: +ov.toFixed(2), back: +moved.toFixed(2) });
  }
  G.settings.controls = 'classic'; H.behaviour = 'normal';
  return { n, bad: out };
}, STARTS);
log('A', { n: A.n, bad: A.bad.length, first: A.bad.slice(0, 12) });
const tally = (f) => A.bad.filter(f).length;
check(`A1 ${A.n} key moves by the x 36 rims (8 ways, Classic and Modern, walk and run-jump): never standing on a rim`, tally((b) => b.onRim) === 0, { onRim: tally((b) => b.onRim), e: A.bad.filter((b) => b.onRim).slice(0, 4) });
check('A2 walking and running (no jump), never past the rim into the porch\'s corner behind it (x > 36)', tally((b) => b.past && b.beh === 'normal') === 0, { past: tally((b) => b.past && b.beh === 'normal'), e: A.bad.filter((b) => b.past && b.beh === 'normal').slice(0, 4) });
check('A3 walking and running, never held: he walks back to the hall\'s middle freely each time (over 0.8 m)', tally((b) => b.back < 0.8 && b.beh === 'normal') === 0, { e: A.bad.filter((b) => b.back < 0.8 && b.beh === 'normal').slice(0, 4) });
// (a run-jump from the chair's slope lands on the door's post or the hall's wall top beside the rim, and from there in the
//  porch or over the corridor's roof: walls a jump must not top, the jump rule of WALL512's second part, wall512-jump.mjs)
check('A4 running and jumping (Athletic), never past the rim either (over the door\'s post or the wall beside it), and back freely', tally((b) => (b.past || b.back < 0.8) && b.beh === 'athletic') === 0, { n: tally((b) => (b.past || b.back < 0.8) && b.beh === 'athletic'), e: A.bad.filter((b) => (b.past || b.back < 0.8) && b.beh === 'athletic').slice(0, 4) });

// ---------------------------------------------------------------- B: out of the porch's corner by keys
const B = await page.evaluate(() => {
  const G = window.game, PH = G.physics, H = G.hero, R = G.room;
  const s = R.cell(37.5, 14, 15.3);
  H.pos.set(s.x, PH.groundAt(s.x, s.z, s.y + 0.3), s.z); H.prevPos.copy(H.pos); H.resetMotion(); H.vy = 0; H.onGround = true;
  G.step(0.3);
  const c0 = R.toCell(H.pos.x, H.pos.y, H.pos.z), inSlot = c0.x < 38.6 && c0.z > 15.0;
  const res = [];
  for (const a of [Math.PI / 2, 0, Math.PI, -Math.PI / 2, Math.PI * 0.75]) {
    const e = { x: H.pos.x, z: H.pos.z };
    G.settings.controls = 'classic'; H.angle = a; G.input.keys.add('ArrowUp'); G.step(1.5, 1 / 30); P.release(); G.step(0.2);
    res.push(+Math.hypot(H.pos.x - e.x, H.pos.z - e.z).toFixed(2));
    if (G.room?.id !== 'asylum' || G.trans) break;
  }
  const c = R.toCell(H.pos.x, H.pos.y, H.pos.z);
  return { inSlot, moves: res, room: G.room?.id, trans: !!G.trans, end: [+c.x.toFixed(2), +c.z.toFixed(2), +c.y.toFixed(2)] };
});
log('B', B);
check('B1 put in the porch\'s corner behind the rim (a slot narrower than him), he is out of it at once', !B.inSlot, B);
check('B2 and walks on by keys (moves over 1 m)', B.moves.some((m) => m > 1) || B.trans || B.room !== 'asylum', B);

done();
await browser.close();
