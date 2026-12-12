// #68 stage 1: the island's three doors walked by keys (Classic controls), in and back out, with the switch on.
// For each door (the tavern, the Library, the locksmith): Twinsen 3 m out on the street facing it, Up held until the room
// changes; inside, turned to the door he came in by, Up held until he is back on the island, and the play camera's first
// two seconds out of the door pictured (OUT/door-*.jpg: the camera against the house behind him). Then from the ferry's
// landing down the pier by keys to its stop (the way back to Citadel offered), two more camera pictures with houses
// behind him, and the quay with Doran's boat in (chapter 8's state).
//   SERVE=1 node tools/p68-stage1-doors.mjs              stage 1
//   SERVE=1 QS='&p68s1=old' node tools/p68-stage1-doors.mjs   the blockout
// Evidence: automated runtime only (SwiftShader).
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const QS = process.env.QS || '';
const OUT = process.env.OUT || 'captures/p68-stage1/doors';
fs.mkdirSync(OUT, { recursive: true });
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
  for (const [name, door, room] of [['tavern', R.p68.tavDoor, 'p68_tavern'], ['Library', R.p68.libDoor, 'p68_library'], ['locksmith', R.p68.lockDoor, 'p68_lock'], ...(R.p68.embDoor ? [['embassy', R.p68.embDoor, 'p68_embassy']] : [])]) {   // (stage 2: the embassy's door)
    if (G.room?.id !== 'p68') { G.enterRoom('p68', null, true, true); for (let i = 0; i < 10; i++) G.step(0.05); }
    const x = door.x, z = door.z + (name === 'embassy' ? 2 : 3), y = G.physics.groundAt(x, z, 40);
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
const snap = async (name) => { await page.waitForTimeout(200); await ev(() => game.renderer.render()); await page.screenshot({ path: `${OUT}/${name}.jpg`, quality: 85, timeout: 600000 }); };
await ev(() => { document.querySelectorAll('#hud, .hud, #minimap').forEach((e) => { e.style.visibility = 'hidden'; }); });
// the camera's first two seconds out of each door (he walks out and stops)
for (const [name, room] of [['tavern', 'p68_tavern'], ['library', 'p68_library'], ['locksmith', 'p68_lock'], ...(process.env.EMB ? [['embassy', 'p68_embassy']] : [])]) {
  await ev((room) => { const G = game, H = G.hero; G.regions.ensure(room, 'doors'); G.enterRoom(room, null, true, true); for (let i = 0; i < 20; i++) G.step(0.05); H.angle = 0; G.doorCool = 0; for (let t = 0; t < 6 && G.room?.id !== 'p68'; t += 0.1) P.holdFor(['ArrowUp'], 0.1); for (let i = 0; i < 30 && G.trans; i++) G.step(0.05); for (let i = 0; i < 40; i++) G.step(0.05); }, room);
  await snap('door-' + name);
}
// standing with houses close behind him: the review's locksmith spot, and on the quay facing the sea before the east row
for (const [name, x, z, a] of [['spot-locksmith-review', -24, 38, Math.PI], ['spot-quay-sea', 20, 66, 0]]) {
  await ev(([x, z, a]) => { const G = game, H = G.hero, y = G.physics.groundAt(5200 + x, -2400 + z, 40); H.pos.set(5200 + x, y, -2400 + z); H.prevPos.copy(H.pos); H.angle = a; H.resetMotion?.(); G.camRig?.snap?.(); for (let i = 0; i < 50; i++) { H.angle = a; G.step(0.05); } }, [x, z, a]);
  await snap(name);
}
// from the landing down the pier to the ferry's stop, by keys: the way back offered there
const pier = await ev(() => {
  const G = game, H = G.hero, R = G.regions.built('p68'), L = R.spawn, stop = R.p68.pier;
  H.pos.set(L.x, G.physics.groundAt(L.x, L.z, 40), L.z); H.prevPos.copy(H.pos); H.angle = 0; H.resetMotion?.(); G.doorCool = 0;
  let near = -1, tg = null;
  for (let t = 0; t < 10; t += 0.1) { P.holdFor(['ArrowUp'], 0.1); if (Math.hypot(H.pos.x - stop.x, H.pos.z - stop.z) < 2.5) { near = +t.toFixed(1); break; } }
  for (let i = 0; i < 10; i++) G.step(0.05);
  tg = P.target();
  return { near, at: [H.pos.x - 5200, H.pos.y, H.pos.z + 2400].map((v) => +v.toFixed(1)), target: tg && { kind: tg.kind, id: tg.id, label: tg.label } };
});
console.log((pier.near >= 0 && pier.target ? 'PASS ' : 'FAIL ') + 'pier walk ' + JSON.stringify(pier));
// chapter 8's quay: Doran's boat in, beside the new boats and fenders
await ev(() => { const G = game, H = G.hero, R = G.regions.built('p68'); R.p68.setBoat(true); const x = 5200 + 8, z = -2400 + 72; H.pos.set(x, G.physics.groundAt(x, z, 40), z); H.prevPos.copy(H.pos); H.angle = -Math.PI / 2; H.resetMotion?.(); G.camRig?.snap?.(); for (let i = 0; i < 50; i++) { H.angle = -Math.PI / 2; G.step(0.05); } });
await snap('quay-doran-boat');
await ev(() => game.regions.built('p68').p68.setBoat(false));
for (const r of out) console.log((r.in >= 0 && r.inside && r.out >= 0 && r.back === 'p68' ? 'PASS ' : 'FAIL ') + JSON.stringify(r));
console.log('errors', errs.length, JSON.stringify(errs.slice(0, 4)).slice(0, 800));
await browser.close();
