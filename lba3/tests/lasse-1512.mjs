// LASSE-1512 (a tester's first impression: "I am a little annoyed with the aim-lines for ball throwing and the continues
// jumping ability"; the owner's choices):
//   AIM LINE (`?aimline=old`): Twinsen's ball guide (the dots along the arc and the landing ring, MagicBall.preview) only
//     while he aims — the throw button held (charging) or locked on a target (R3 on the pad, L / the right button on
//     the keyboard and mouse) with the ball in hand — never while he walks about with it; thinner and fainter.
//   JUMP (`?jumprep=old`): a held Space / A is one jump; a new jump wants a release and a new press, and the ground
//     holds him a short beat (JUMP_REST) after landing from a jump before the next can start. A press made in the air
//     or in that beat is kept and jumps when it ends. Height, length and speed unchanged; the hop-pack's "jump and
//     keep holding" unchanged.
// Gaps are from the landing to the next jump's start (Hero.jump, the press taken; a standing jump's 0.09 s crouch
// follows). Each mode in one run: OLD=1 → `?aimline=old&jumprep=old` (the game before, exactly). Prints every measured number.
// Keyboard (Space, F, L, the arrows), a virtual standard gamepad (A 0, Y 3, R3 11, the left stick) and the mouse
// (Modern: the cursor aims, the left button throws). In the dev arena (flat, the dummy) and Citadel (the hop-pack).
// Frames: G.step(s, dt) (G.step(1/30) alone is two 1/60 frames). Pictures: captures/lasse-1512/<mode>-charge.jpg and
// <mode>-locked.jpg (the play camera, drawn). Automated runtime only (SwiftShader). SERVE=1 as the other suites.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = !!process.env.OLD;
const Q = '?nocine' + (OLD ? '&aimline=old&jumprep=old' : '');
const tag = OLD ? 'old' : 'new';
const { browser, page } = await launch();
await open(page, Q);
await menu(page, 'new');
const ev = (f, a) => page.evaluate(f, a);
const info = (s, o) => console.log('  INFO ' + s + ' ' + JSON.stringify(o));

await ev(() => {
  const G = game, I = G.input;
  window.PAD = { connected: true, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
  navigator.getGamepads = () => [PAD];
  window.toPlay = () => { for (let i = 0; i < 80 && G.state !== 'play'; i++) { I.taps.add('Enter'); G.step(0.05); } G.step(0.3); };
  toPlay();
  // what the ball guide shows now
  window.vis = () => ({ dots: G.ball.dots.some((d) => d.visible), ring: G.ball.landMark.visible, marker: G.targeting.marker.visible });
  // step n frames of dt; or() each vis() over them
  window.run = (s, dt = 1 / 60, each = null) => { const any = { dots: false, ring: false }; for (let t = 0; t < s - 1e-9; t += dt) { G.step(dt); const v = vis(); any.dots ||= v.dots; any.ring ||= v.ring; each?.(); } return any; };
  // take-offs counted (Hero.takeOff: every jump's start, standing or running)
  window.JT = { n: 0, at: [] };
  const h = G.hero, t0 = h.takeOff.bind(h);
  h.takeOff = function () { JT.n++; JT.at.push(+G.time.toFixed(3)); return t0(); };
  // jump starts (Hero.jump: the press taken; standing, a 0.09 s crouch comes before the take-off)
  window.JS = { at: [] }; const j0 = h.jump.bind(h); h.jump = function () { JS.at.push(+G.time.toFixed(3)); return j0(); };
  window.kbd = { down: (c) => { I.lastDevice = 'kbd'; I.keys.add(c); I.taps.add(c); }, up: (c) => I.keys.delete(c) };
  window.padB = (i, on) => { PAD.buttons[i] = { pressed: on }; };
});

// ================================================================ 1. the hop-pack: jump and keep holding (Citadel)
const jet = await ev(() => {
  const G = game, h = G.hero, out = {};
  if (G.room) G.exitRoom({ x: -42, z: -4 }, true);
  G.step(0.6); toPlay();
  h.arms.jetpack = true; h.arms.jetpackOn = true; G.story.applyFlags?.();
  h.setBehaviour('athletic'); h.behaviour = 'athletic'; G.lastDevice = 'kbd'; G.step(0.3);
  const j = G.gadgets.jet; j.fuel = 1;
  const y0 = h.pos.y; JT.n = 0; let lit = 0, top = 0;
  kbd.down('Space');
  for (let t = 0; t < 1.6; t += 1 / 60) { G.step(1 / 60); if (j.firing) lit++; top = Math.max(top, h.pos.y - y0); }
  kbd.up('Space');
  out.heldLit = lit; out.heldTop = +top.toFixed(2); out.heldJumps = JT.n;
  for (let i = 0; i < 200 && !h.onGround; i++) G.step(1 / 60);
  G.step(0.6); j.fuel = 1;
  // jump, let go, press again in the air: the pack lights on the new press
  JT.n = 0; kbd.down('Space'); G.step(1 / 60); kbd.up('Space'); G.step(0.25);
  lit = 0; kbd.down('Space'); for (let t = 0; t < 0.6; t += 1 / 60) { G.step(1 / 60); if (j.firing) lit++; } kbd.up('Space');
  out.repressLit = lit; out.repressJumps = JT.n;
  for (let i = 0; i < 300 && !h.onGround; i++) G.step(1 / 60);
  G.step(0.5);
  h.arms.jetpackOn = false; G.step(0.1);
  out.state = G.state;
  return out;
});
info(`[${tag}] hop-pack`, jet);
check(`[${tag}] hop-pack: Space held from the ground is one jump and the pack lights on the hold (rises past the jump's 1.14 m)`, jet.heldJumps === 1 && jet.heldLit > 20 && jet.heldTop > 1.3, jet);
check(`[${tag}] hop-pack: let go in the air and pressed again, the pack lights`, jet.repressLit > 10 && jet.repressJumps === 1, jet);

// ================================================================ 2. the jump (the arena: flat)
await ev(() => { const G = game; G.devArena(); G.step(0.5); toPlay(); for (const e of G.enemies) if (e.id?.startsWith('a_')) e.setPresent(false); });
const jump = await ev(() => {
  const G = game, h = G.hero, out = {};
  const place = () => { h.pos.set(6194, G.physics.groundAt(6194, 0), 0); h.angle = 0; h.vel.set(0, 0); h.vy = 0; h.onGround = true; h.actT = 0; h.setBehaviour('athletic'); h.behaviour = 'athletic'; G.step(0.4); };
  const land = (dt = 1 / 60) => { let t = 0; while (t < 3 && (h.onGround || t < 0.05)) { G.step(dt, dt); t += dt; } while (t < 3 && !h.onGround) { G.step(dt, dt); t += dt; } return +G.time.toFixed(3); };
  // a. Space held 3 s (1/60 and 1/30), A held 3 s
  for (const [k, dt] of [['held60', 1 / 60], ['held30', 1 / 30]]) { place(); JT.n = 0; kbd.down('Space'); for (let t = 0; t < 3; t += dt) G.step(dt, dt); kbd.up('Space'); G.step(0.5); out[k] = JT.n; }
  place(); JT.n = 0; padB(0, true); for (let t = 0; t < 3; t += 1 / 60) G.step(1 / 60); padB(0, false); G.step(0.5); out.heldPadA = JT.n; G.input.lastDevice = 'kbd';
  // b. pressed again on the landing frame, 0.1 s and 0.3 s after it: the time from the landing to the next take-off
  for (const [k, wait, dt] of [['gap0', 0, 1 / 60], ['gap010', 0.1, 1 / 60], ['gap030', 0.3, 1 / 60], ['gap0_30fps', 0, 1 / 30]]) {
    place(); JT.n = 0; JT.at = []; JS.at = [];
    kbd.down('Space'); G.step(dt, dt); kbd.up('Space');
    const L = land(dt);
    for (let t = 0; t < wait - 1e-9; t += dt) G.step(dt, dt);
    kbd.down('Space'); G.step(dt, dt); kbd.up('Space');
    for (let t = 0; t < 0.6 && JT.n < 2; t += dt) G.step(dt, dt);
    out[k] = JT.n >= 2 ? +(JS.at[1] - L).toFixed(3) : null;
    land(dt); G.step(0.4);
  }
  // c. pressed 0.08 s before the landing (a tap in the air): kept, the time from the landing to the next take-off
  place(); JT.n = 0; JT.at = []; JS.at = [];
  kbd.down('Space'); G.step(1 / 60); kbd.up('Space');
  for (let i = 0; i < 120 && h.onGround; i++) G.step(1 / 60);
  for (let i = 0; i < 120 && !(h.vy < 0 && h.pos.y - (h.groundY ?? h.pos.y) < 0.32); i++) G.step(1 / 60);
  out.airTapAbove = +(h.pos.y - (h.groundY ?? h.pos.y)).toFixed(2);
  kbd.down('Space'); G.step(1 / 60); kbd.up('Space');
  for (let i = 0; i < 120 && !h.onGround; i++) G.step(1 / 60);
  { const L = +G.time.toFixed(3); for (let t = 0; t < 0.6 && JT.n < 2; t += 1 / 60) G.step(1 / 60); out.airTap = JT.n >= 2 ? +(JS.at[JS.at.length - 1] - L).toFixed(3) : null; }
  land(); G.step(0.4);
  // d. a quick second press just after a standing take-off (0.13 s: the crouch is 0.09 s): one jump, the same height
  place(); JT.n = 0; { const y0 = h.pos.y; let top = 0;
    kbd.down('Space'); G.step(1 / 60); kbd.up('Space'); for (let t = 0; t < 0.13; t += 1 / 60) { G.step(1 / 60); top = Math.max(top, h.pos.y - y0); }
    kbd.down('Space'); G.step(1 / 60); kbd.up('Space'); for (let t = 0; t < 1.2; t += 1 / 60) { G.step(1 / 60); top = Math.max(top, h.pos.y - y0); }
    out.doubleTapJumps = JT.n; out.doubleTapTop = +top.toFixed(3); }
  land(); G.step(0.4);
  // e. the jump itself: standing height, a running jump's height and length (Up held 1 s, Space)
  place(); { const y0 = h.pos.y; let top = 0; kbd.down('Space'); G.step(1 / 60); kbd.up('Space'); for (let t = 0; t < 1.2; t += 1 / 60) { G.step(1 / 60); top = Math.max(top, h.pos.y - y0); } out.standTop = +top.toFixed(3); }
  land(); G.step(0.4);
  place(); h.pos.set(6194, G.physics.groundAt(6194, -8), -8); G.step(0.2);
  { kbd.down('ArrowUp'); G.step(1); const x0 = h.pos.x, z0 = h.pos.z, y0 = h.pos.y; let top = 0; JT.n = 0;
    kbd.down('Space'); G.step(1 / 60); kbd.up('Space');
    while (!h.onGround || JT.n === 0) { G.step(1 / 60); top = Math.max(top, h.pos.y - y0); if (G.time > 1e9) break; }
    kbd.up('ArrowUp'); out.runTop = +top.toFixed(3); out.runLen = +Math.hypot(h.pos.x - x0, h.pos.z - z0).toFixed(2); }
  G.step(0.6);
  // f. mashing Space every 0.1 s for 4 s: jumps made (a route of quick repeated jumps stays passable by presses)
  place(); JT.n = 0; for (let t = 0; t < 4; t += 0.1) { kbd.down('Space'); G.step(1 / 60); kbd.up('Space'); for (let k = 0; k < 5; k++) G.step(1 / 60); } out.mash4s = JT.n;
  G.step(1);
  return out;
});
info(`[${tag}] jump`, jump);
check(`[${tag}] Space held 3 s is one jump (60 fps and 30 fps); A held 3 s is one jump`, jump.held60 === 1 && jump.held30 === 1 && jump.heldPadA === 1, jump);
if (!OLD) {
  check('[new] a quick second press just after a standing take-off is no second jump in the air (the same 1.14 m)', jump.doubleTapJumps === 1 && jump.doubleTapTop < 1.2, jump);
  check('[new] the jump unchanged: standing and running apex 1.136 m, running length 3.27 m', Math.abs(jump.standTop - 1.136) < 0.01 && Math.abs(jump.runTop - 1.136) < 0.01 && Math.abs(jump.runLen - 3.27) < 0.05, jump);
  check('[new] pressed again on the landing frame: the jump waits the landing rest (0.15–0.25 s), at 60 and 30 fps, and is not lost', jump.gap0 >= 0.15 && jump.gap0 <= 0.27 && jump.gap0_30fps >= 0.15 && jump.gap0_30fps <= 0.27, jump);
  check('[new] pressed 0.3 s after the landing: jumps at once', jump.gap030 != null && jump.gap030 <= 0.32, jump);
  check('[new] a tap in the air 0.08 s before the landing is kept and jumps when the rest ends', jump.airTap != null && jump.airTap >= 0.15 && jump.airTap <= 0.3, jump);
  check('[new] mashing Space every 0.1 s still jumps again and again (no one stuck)', jump.mash4s >= 3, jump);
} else {
  check('[old] a second press 0.13 s after a standing take-off jumps again in the air (as before: the coyote grace, 1.53 m)', jump.doubleTapJumps === 2 && jump.doubleTapTop > 1.4, jump);
  check('[old] pressed again on the landing frame: jumps at once (as before)', jump.gap0 != null && jump.gap0 < 0.05 && jump.gap0_30fps < 0.07, jump);
  check('[old] a tap in the air before the landing jumps on the landing (as before)', jump.airTap != null && jump.airTap >= 0 && jump.airTap < 0.05, jump);
}

// ================================================================ 3. the aim line (the arena: the dummy)
await ev(() => {
  const G = game, h = G.hero;
  window.only = (ids, at = [6194, 4]) => {
    for (const e of G.enemies) { if (!e.id?.startsWith('a_')) continue; e.setPresent(ids.includes(e.id)); }
    h.pos.set(at[0], G.physics.groundAt(at[0], at[1]), at[1]); h.angle = 0; h.vel.set(0, 0); h.hp = h.maxHp; h.invuln = 99; h.dead = false; h.hurtT = 0; h.actT = 0;
    G.resetCombat(); G.targeting.release(); G.state = 'play'; G.step(0.1);
  };
  window.put = (id, x, z) => { const e = G.enemies.find((q) => q.id === id); e.pos.set(x, G.physics.groundAt(x, z), z); e.kb?.set(0, 0); e.sync?.(); return e; };
  window.home = () => { for (let i = 0; i < 200 && G.ball.state !== 'idle'; i++) G.step(0.05); };
  h.setBehaviour('normal'); h.behaviour = 'normal'; h.hasBall = true; h.combat.equip('ball', true);
});
const aim = await ev(() => {
  const G = game, h = G.hero, T = G.targeting, out = {};
  const d0 = G.ball.dots[0];
  out.dotR = d0.geometry.parameters.radius; out.dotOp = d0.material.opacity; out.ringR = [G.ball.landMark.geometry.parameters.innerRadius, G.ball.landMark.geometry.parameters.outerRadius]; out.ringOp = G.ball.landMark.material.opacity;
  // a. keyboard: walking about with the ball in hand (Normal, then Athletic), 1.5 s
  only([]); kbd.down('ArrowUp'); out.kWalk = run(1.5); kbd.up('ArrowUp'); G.step(0.2);
  h.setBehaviour('athletic'); h.behaviour = 'athletic'; only([]); kbd.down('ArrowUp'); out.kWalkAth = run(1.0); kbd.up('ArrowUp'); h.setBehaviour('normal'); h.behaviour = 'normal'; G.step(0.2);
  // b. keyboard: F held 0.5 s (charging), then let go: the guide while held, gone once thrown
  only(['a_dummy']); const dm = put('a_dummy', 6194, 10); dm.hits = 0; G.step(0.1);
  kbd.down('KeyF'); out.kCharge = run(0.5); out.kChargeEnd = vis(); kbd.up('KeyF'); G.step(0.25); out.kThrown = G.ball.state; out.kAfter = vis(); home(); out.kHits = dm.hits;
  // c. keyboard lock (L), no button held: the guide shows (new) along the lock; F throws at the dummy; L again lets go
  only(['a_dummy']); put('a_dummy', 6197, 9); dm.hits = 0; G.step(0.1);
  kbd.down('KeyL'); G.step(1 / 60); kbd.up('KeyL'); out.kLock = T.lock?.id ?? null; out.kLocked = run(0.4); out.kLockedEnd = vis();
  kbd.down('KeyF'); G.step(1 / 60); kbd.up('KeyF'); G.step(0.3); out.kLockThrown = G.ball.state; home(); out.kLockHits = dm.hits;
  out.kLockedAfterCatch = run(0.2); kbd.down('KeyL'); G.step(1 / 60); kbd.up('KeyL'); G.step(0.1); out.kUnlock = T.lock?.id ?? null; out.kUnlocked = vis();
  // d. the pad: the stick walks him with the ball in hand; Y held charges; R3 locks; Y throws at the lock; R3 lets go
  only([]); PAD.axes = [0, -1, 0, 0]; G.input.lastDevice = 'pad'; out.pWalk = run(1.5); PAD.axes = [0, 0, 0, 0]; G.step(0.2);
  only(['a_dummy']); put('a_dummy', 6194, 10); dm.hits = 0; G.step(0.1);
  padB(3, true); out.pCharge = run(0.5); padB(3, false); G.step(0.3); out.pThrown = G.ball.state; out.pAfter = vis(); home(); out.pHits = dm.hits;
  only(['a_dummy']); put('a_dummy', 6191, 9); dm.hits = 0; G.step(0.1);
  padB(11, true); G.step(1 / 60); padB(11, false); G.step(1 / 60); out.pLock = T.lock?.id ?? null; out.pLocked = run(0.4);
  padB(3, true); G.step(1 / 60); padB(3, false); G.step(0.3); out.pLockThrown = G.ball.state; home(); out.pLockHits = dm.hits;
  // X with the ball in hand while locked: the fists (PAD-1412), the ball stays
  padB(2, true); G.step(1 / 60); padB(2, false); G.step(1 / 60); out.pX = h.combat.move?.key ?? null; out.pXBall = G.ball.state; G.step(0.8);
  padB(11, true); G.step(1 / 60); padB(11, false); G.step(0.1); out.pUnlock = T.lock?.id ?? null; out.pUnlocked = vis();
  // e. the sword in hand, locked: no ball guide
  only(['a_dummy']); put('a_dummy', 6194, 9); h.combat.equip('sword', true); G.step(0.1);
  padB(11, true); G.step(1 / 60); padB(11, false); out.swordLocked = run(0.3); padB(11, false); T.release(); h.combat.equip('ball', true); G.step(0.1);
  // f. a dialogue while locked: the guide goes with the marker
  only(['a_dummy']); put('a_dummy', 6194, 9); kbd.down('KeyL'); G.step(1 / 60); kbd.up('KeyL'); G.step(0.2); out.preDialog = vis();
  G.setState('dialog'); out.inDialog = vis(); G.setState('play'); T.release(); G.step(0.1); out.afterDialog = vis();
  // g. the cost of one guide frame (MagicBall.preview), ms over 120 calls
  { const a = { x: 0, z: 1, src: 'facing' }, t0 = performance.now(); for (let i = 0; i < 120; i++) G.ball.preview(h, a, false); out.previewMs = +((performance.now() - t0) / 120).toFixed(3); G.ball.preview(null); }
  G.input.lastDevice = 'kbd';
  return out;
});
info(`[${tag}] aim`, aim);
check(`[${tag}] walking with the ball in hand (keyboard, Normal and Athletic; the pad's stick): no guide`, !aim.kWalk.dots && !aim.kWalk.ring && !aim.kWalkAth.dots && !aim.pWalk.dots && !aim.pWalk.ring, aim);
check(`[${tag}] F held (charging): the guide; let go: thrown, the guide gone; the dummy hit`, aim.kCharge.dots && aim.kThrown !== 'idle' && !aim.kAfter.dots && aim.kHits >= 1, aim);
check(`[${tag}] the pad's Y held: the guide; let go: thrown, gone; the dummy hit`, aim.pCharge.dots && aim.pThrown !== 'idle' && !aim.pAfter.dots && aim.pHits >= 1, aim);
check(`[${tag}] locked (L, R3): F / Y throw at the lock and hit it; X with the ball is the fists`, aim.kLock === 'a_dummy' && aim.kLockHits >= 1 && aim.pLock === 'a_dummy' && aim.pLockHits >= 1 && aim.pX === 'jab' && aim.pXBall === 'idle', aim);
check(`[${tag}] let go of the lock: no guide`, aim.kUnlock === null && !aim.kUnlocked.dots && aim.pUnlock === null && !aim.pUnlocked.dots, aim);
if (!OLD) {
  check('[new] locked on with the ball in hand (keyboard L, pad R3), nothing held: the guide shows', aim.kLocked.dots && aim.kLockedEnd.dots && aim.pLocked.dots && aim.kLockedAfterCatch.dots, aim);
  check('[new] the sword in hand, locked: no ball guide', !aim.swordLocked.dots, aim);
  check('[new] a dialogue while locked: the guide hidden', aim.preDialog.dots && !aim.inDialog.dots && !aim.afterDialog.dots, aim);
  check('[new] thinner and fainter: dots r < 0.05 and opacity < 0.55, ring narrower and fainter', aim.dotR < 0.05 && aim.dotOp < 0.55 && aim.ringR[1] - aim.ringR[0] < 0.08 && aim.ringOp < 0.7, aim);
} else {
  check('[old] locked on, nothing held: no guide (as before)', !aim.kLocked.dots && !aim.pLocked.dots, aim);
  check('[old] the guide as before: dots r 0.05, opacity 0.55, ring 0.16–0.24 at 0.7', aim.dotR === 0.05 && aim.dotOp === 0.55 && aim.ringR[0] === 0.16 && aim.ringR[1] === 0.24 && aim.ringOp === 0.7, aim);
}

// ================================================================ pictures: charging (F held) and locked (L), the play camera
import { mkdirSync } from 'node:fs';
mkdirSync(new URL('../captures/lasse-1512/', import.meta.url), { recursive: true });
const shot = async (name) => { await ev(() => game.renderer.render()); await page.screenshot({ path: new URL(`../captures/lasse-1512/${tag}-${name}.jpg`, import.meta.url).pathname, quality: 88, timeout: 600000 }); };
await ev(() => { const G = game; only(['a_dummy']); put('a_dummy', 6195, 11); G.step(0.3); kbd.down('KeyF'); for (let i = 0; i < 36; i++) G.step(1 / 60); });
await shot('charge');
await ev(() => { const G = game; kbd.up('KeyF'); G.step(0.3); home(); only(['a_dummy']); put('a_dummy', 6195, 11); G.step(0.2); kbd.down('KeyL'); G.step(1 / 60); kbd.up('KeyL'); G.step(0.4); });
await shot('locked');
await ev(() => { const G = game; G.targeting.release(); G.step(0.2); });

// ================================================================ 4. the mouse (Modern): the cursor aims, the left button throws
const mouse = await ev(() => { const G = game; G.settings.controls = 'modern'; G.applySettings?.(); only(['a_dummy']); put('a_dummy', 6194, 10); G.enemies.find((e) => e.id === 'a_dummy').hits = 0; G.step(0.1); const c = document.querySelector('canvas').getBoundingClientRect(); return { w: c.width, h: c.height, x: c.left, y: c.top }; });
await page.mouse.move(mouse.x + mouse.w / 2 + 40, mouse.y + mouse.h * 0.35);
await page.mouse.move(mouse.x + mouse.w / 2, mouse.y + mouse.h * 0.3, { steps: 4 });
const ms = await ev(() => { const G = game, out = {}; out.walk = run(0.3); out.aiming = !!G.mouseAim?.(); return out; });
await page.mouse.down();
const ms2 = await ev(() => { const G = game, out = {}; out.charge = run(0.5); out.src = G.hero.combat.lastAim?.src ?? null; return out; });
await page.mouse.up();
const ms3 = await ev(() => { const G = game, out = {}; G.step(0.3); out.thrown = G.ball.state; out.after = vis(); home(); out.hits = G.enemies.find((e) => e.id === 'a_dummy').hits; G.settings.controls = 'classic'; G.applySettings?.(); return out; });
const mouseR = { ...ms, ...ms2, ...ms3 };
info(`[${tag}] mouse`, mouseR);
check(`[${tag}] the mouse (Modern): the cursor aims, no guide before the press; the left button held shows it; let go: thrown`, !mouseR.walk.dots && mouseR.charge.dots && mouseR.thrown !== 'idle' && !mouseR.after.dots, mouseR);

await browser.close();
done();
