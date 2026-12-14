// PADSEARCH-613 (the user, 6.12, a photo on a PS5 pad: "it says press ✕ to search, and Twinsen jumps; when there is an
// action, the jump must become the action"): by an unsearched container with nothing else in reach the prompt reads
// "Search" with the pad's A; A must search it (one bonus, no jump) in Athletic, Aggressive and Discreet as in Normal.
// Away from anything, A in Athletic still jumps. `?padsearch613=old` shows the old jump (the check that it was the bug).
// GAME_URL as the other tests. Automated runtime only (SwiftShader).
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker();
const OLD = !!process.env.OLD;
let { browser, page, errs } = await launch();
await open(page, '?nocine' + (OLD ? '&padsearch613=old' : ''));
await menu(page, 'new');
const ev = (f, a) => page.evaluate(f, a);
// (PAD-1412: the pad's search is B in the new layout — A is the behaviour's only — and A in the old one, ?pad1412=old)
const P1412 = await ev(async () => (await import('./src/engine/input.js')).PAD1412 !== false);
const SB = P1412 && !OLD ? 1 : 0, SBN = SB ? 'B' : 'A';
await ev(() => {
  const G = game;
  window.PAD = { connected: true, axes: [0, 0, 0, 0], buttons: Array.from({ length: 16 }, () => ({ pressed: false })) };
  navigator.getGamepads = () => [PAD];
  PAD.axes = [0.5, 0, 0, 0]; G.step(0.05); PAD.axes = [0, 0, 0, 0]; G.step(0.05);
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { PAD.buttons[0] = { pressed: i % 2 === 0 }; G.step(0.05); }
  PAD.buttons[0] = { pressed: false }; G.step(0.1);
  if (G.room) G.exitRoom({ x: -42, z: -4 }, true);
  G.step(0.5);
  // stand beside a giver of this area, facing it, where nothing else answers A (containers.mjs standBy)
  window.standBy = (gv) => {
    const h = G.hero;
    for (let k = 0; k < 16; k++) {
      const a = (k * Math.PI) / 8, d = gv.r - 0.35, x = gv.x + Math.sin(a) * d, z = gv.z + Math.cos(a) * d;
      const y = G.physics.groundAt(x, z, (gv.y ?? h.pos.y) + 0.6), g0 = gv.y ?? G.physics.groundAt(gv.x, gv.z, y + 0.6);
      if (G.physics.blockedAt(x, z, y, 0.35) || Math.abs(y - g0) > 0.3) continue;
      h.pos.set(x, y, z); h.angle = a + Math.PI; h.vel.set(0, 0); h.vy = 0; h.onGround = true; G.lastSafe = { x, z };
      PAD.axes = [0, 0, 0, 0]; G.step(0.1);
      if (G.findInteractable()) continue;
      if (G.giverInReach()) return true;
    }
    return false;
  };
});
const tryBeh = (beh) => ev(([beh, SB]) => {
  const G = game, h = G.hero;
  const gvs = G.givers().filter((g) => !G.searched.includes(g.id));
  for (const gv of gvs) {
    if (!standBy(gv)) continue;
    h.setBehaviour ? h.setBehaviour(beh) : (h.behaviour = beh); h.behaviour = beh; G.step(0.1);
    if (!standBy(gv)) continue;
    G.step(0.1); const shown = String(G.hud._prompt || '');
    const n = G.searched.length, y0 = h.pos.y; let top = 0;
    PAD.buttons[SB] = { pressed: true }; G.step(1 / 60); PAD.buttons[SB] = { pressed: false };
    for (let i = 0; i < 12; i++) { G.step(1 / 30); top = Math.max(top, h.pos.y - y0); }
    const r = { beh, giver: gv.id, shown, searched: G.searched.length > n, rise: +top.toFixed(2), state: G.state };
    for (let i = 0; i < 40 && G.state !== 'play'; i++) { PAD.buttons[0] = { pressed: i % 2 === 0 }; G.step(0.05); }
    PAD.buttons[0] = { pressed: false }; G.step(0.6);
    return r;
  }
  return { beh, none: true };
}, [beh, SB]);
for (const beh of ['athletic', 'aggressive', 'discreet', 'normal']) {
  const r = await tryBeh(beh);
  if (OLD) { if (beh === 'athletic') check('old (?padsearch613=old): A by a container in Athletic jumps (the reported bug)', !r.none && !r.searched && r.rise > 0.2, r); continue; }
  check(`pad ${SBN} by a container shows Search and searches it in ${beh} (no jump)`, !r.none && /search/i.test(r.shown) && r.searched && r.rise < 0.2, r);
}
if (!OLD) {
  const jump = await ev(() => {
    const G = game, h = G.hero; h.behaviour = 'athletic';
    for (let k = 0; k < 40; k++) {
      const x = h.pos.x + (k % 7) * 3 - 9, z = h.pos.z + Math.floor(k / 7) * 3 - 9, y = G.physics.groundAt(x, z, h.pos.y + 2);
      if (G.physics.blockedAt(x, z, y, 0.4)) continue;
      h.pos.set(x, y, z); h.vel.set(0, 0); h.vy = 0; h.onGround = true; G.step(0.2);
      if (!G.findInteractable() && !G.giverInReach()) break;
    }
    const y0 = h.pos.y; let top = 0;
    PAD.buttons[0] = { pressed: true }; G.step(1 / 60); PAD.buttons[0] = { pressed: false };
    for (let i = 0; i < 12; i++) { G.step(1 / 30); top = Math.max(top, h.pos.y - y0); }
    return { near: !!G.findInteractable() || !!G.giverInReach(), rise: +top.toFixed(2) };
  });
  check('pad A with nothing in reach still jumps in Athletic', !jump.near && jump.rise > 0.2, jump);
}
check('no page errors', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
