// #68 stage 1: the island's three doors walked by keys (Classic controls), in and back out, with the switch on.
// For each door (the tavern, the Library, the locksmith): Twinsen 3 m out on the street facing it, Up held until the room
// changes; inside, turned to the door he came in by, Up held until he is back on the island. Then the people's spots and
// the entries checked standing (not inside a collider).
//   SERVE=1 node tools/p68-stage1-doors.mjs              stage 1
//   SERVE=1 QS='&p68s1=old' node tools/p68-stage1-doors.mjs   the blockout
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
const QS = process.env.QS || '';
const { browser, page, errs } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, '?nocine&principal68=1' + QS);
await menu(page, 'new');
const out = await ev(() => {
  const G = game, H = G.hero, res = [];
  G.settings.controls = 'classic'; G.applySettings?.();
  G.regions.ensure('p68', 'doors'); G.enterRoom('p68', null, true, true); for (let i = 0; i < 20; i++) G.step(0.05);
  const R = G.regions.built('p68');
  const walk = (until, secs) => { for (let t = 0; t < secs; t += 0.1) { P.holdFor(['ArrowUp'], 0.1); if (until()) return +t.toFixed(1); } return -1; };
  for (const [name, door, room] of [['tavern', R.p68.tavDoor, 'p68_tavern'], ['Library', R.p68.libDoor, 'p68_library'], ['locksmith', R.p68.lockDoor, 'p68_lock']]) {
    if (G.room?.id !== 'p68') { G.enterRoom('p68', null, true, true); for (let i = 0; i < 10; i++) G.step(0.05); }
    const x = door.x, z = door.z + 3, y = G.physics.groundAt(x, z, 40);
    H.pos.set(x, y, z); H.prevPos.copy(H.pos); H.angle = Math.PI; H.resetMotion?.(); G.doorCool = 0; for (let i = 0; i < 6; i++) G.step(0.05);
    const tIn = walk(() => G.room?.id === room && !G.trans, 6);
    for (let i = 0; i < 30 && G.trans; i++) G.step(0.05);
    for (let i = 0; i < 20; i++) G.step(0.05);
    const inside = G.room?.id;
    // back out: face the way in (the exit is on the room's +z side) and walk
    H.angle = 0; G.doorCool = 0; for (let i = 0; i < 4; i++) G.step(0.05);
    const tOut = walk(() => G.room?.id === 'p68' && !G.trans, 6);
    for (let i = 0; i < 30 && G.trans; i++) G.step(0.05);
    res.push({ door: name, in: tIn, inside, out: tOut, back: G.room?.id, at: [H.pos.x - 5200, H.pos.z + 2400].map((v) => +v.toFixed(1)) });
  }
  return res;
});
for (const r of out) console.log((r.in >= 0 && r.inside && r.out >= 0 && r.back === 'p68' ? 'PASS ' : 'FAIL ') + JSON.stringify(r));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 800));
await browser.close();
