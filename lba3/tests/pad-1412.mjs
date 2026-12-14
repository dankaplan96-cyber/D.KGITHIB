// PAD-1412 (the owner, 14.12, an Xbox pad, mostly in Athletic: "A is jump but also interaction, and there are places I
// want to jump but there is only interaction. Y throws the ball but X also throws the ball. B should be interaction and
// A jump, separately"): the new layout by a virtual standard gamepad (navigator.getGamepads), every press a tap shorter
// than a frame (Input.poll's padTaps, as at a 30 fps limit), in a new game, Citadel and the dev arena:
//   A beside a person in Athletic jumps (no talk); B beside him talks (also at 1/30 s frames); A by a locked door jumps,
//   B by it gets its line; B by the town chest opens it; the prompt and Normal's caption name B; RB dodges; R3 locks on,
//   R3 again switches, again with one target lets go, held after a switch lets go, with nothing to lock recentres; Hold
//   mode: held locked, let go free, a quick second press the next target; X with the ball in hand strikes with the fists
//   (no ball thrown, the combo goes on), with the sword slashes; Y throws the ball; Menu → B back, Menu → A OK; View → B
//   closes the inventory; the Gamepad tab's rows; an old save's pad record loads (no button doubled, the record kept).
// OLD=1: the same steps with `?pad1412=old`: the layout before, exactly (A talks / opens, B dodges, RB locks on, R3
// switches, X throws the ball). Automated runtime only (SwiftShader). SERVE=1 as the other suites.
import { launch, open, menu, checker } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const OLD = !!process.env.OLD;
const Q = '?nocine' + (OLD ? '&pad1412=old' : '');
const tag = OLD ? 'old' : 'new';
let { browser, page, errs } = await launch();
await open(page, Q);
await menu(page, 'new');
const ev = (f, a) => page.evaluate(f, a);

await ev(() => {
  const G = game;
  window.PAD = { connected: true, id: 'Xbox 360 Controller (XInput STANDARD GAMEPAD)', axes: [0, 0, 0, 0], buttons: Array.from({ length: 17 }, () => ({ pressed: false })) };
  navigator.getGamepads = () => [PAD];
  // a press that begins and ends between two frames (Input.poll keeps it: FPS30), then one frame of dt
  window.tap = (i, dt = 1 / 60) => { PAD.buttons[i] = { pressed: true }; G.input.poll(); PAD.buttons[i] = { pressed: false }; G.step(dt); };
  window.hold = (i, s) => { PAD.buttons[i] = { pressed: true }; for (let t = 0; t < s - 1e-9; t += 1 / 60) G.step(1 / 60); };
  window.up = (i) => { PAD.buttons[i] = { pressed: false }; G.step(1 / 60); };
  window.toPlay = () => { for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('Enter'); G.step(0.05); } G.step(0.3); };
  PAD.axes = [0.5, 0, 0, 0]; G.step(0.05); PAD.axes = [0, 0, 0, 0]; G.step(0.05);
  toPlay();
  // the ball first (the cupboard, by the keyboard's E: not what is tested here)
  const s = G.room?.searches?.find((x) => x.id === 'cupboard');
  if (s) { const h = G.hero; h.pos.set(s.x + 0.3, 0, s.z); h.angle = -Math.PI / 2; h.vel.set(0, 0); h.onGround = true; G.step(0.2); G.input.taps.add('KeyE'); G.step(0.1); for (let i = 0; i < 60 && !G.hero.hasBall; i++) { G.input.taps.add('Enter'); G.step(0.1); } toPlay(); }
  G.hero.hasBall = true;
  // stand beside q, facing it, where findInteractable answers ok(it)
  window.standBy = (x, z, y, r, ok) => {
    const h = G.hero;
    for (let k = 0; k < 16; k++) {
      for (const d of [r * 0.7, r * 0.5, r * 0.9]) {
        const a = (k * Math.PI) / 8, px = x + Math.sin(a) * d, pz = z + Math.cos(a) * d;
        const py = G.physics.groundAt(px, pz, (y ?? h.pos.y) + 0.6);
        if (G.physics.blockedAt(px, pz, py, 0.35)) continue;
        h.pos.set(px, py, pz); h.angle = a + Math.PI; h.vel.set(0, 0); h.vy = 0; h.onGround = true; h.actT = 0; G.lastSafe = { x: px, z: pz };
        PAD.axes = [0, 0, 0, 0]; G.step(0.15);
        const it = G.findInteractable();
        if (it && ok(it)) return it;
      }
    }
    return null;
  };
  window.rise = (fn) => { const h = G.hero, y0 = h.pos.y; let top = 0; fn(); for (let i = 0; i < 14; i++) { G.step(1 / 30); top = Math.max(top, h.pos.y - y0); } return +top.toFixed(2); };
});

// ---------------------------------------------------------------- 1. a person: A jumps, B talks
const person = await ev((OLD) => {
  const G = game, h = G.hero, out = {};
  let n = null;
  for (const c of G.npcs) { if (c.present === false || !c.pos) continue; if (standBy(c.pos.x, c.pos.z, c.pos.y, 1.4, (it) => it.kind === 'npc' && it.npc === c)) { n = c; break; } }
  if (!n) return { none: true, room: G.room?.id };
  out.who = n.def.id;
  h.setBehaviour('athletic'); G.step(0.1); h.behaviour = 'athletic';
  standBy(n.pos.x, n.pos.z, n.pos.y, 1.4, (it) => it.kind === 'npc' && it.npc === n);
  G.step(0.1); out.prompt = document.querySelector('#prompt kbd')?.textContent ?? null;
  out.aRise = rise(() => tap(0)); out.aState = G.state; out.aDodge = h.combat.dodgeT > 0;
  toPlay(); G.step(0.6);
  standBy(n.pos.x, n.pos.z, n.pos.y, 1.4, (it) => it.kind === 'npc' && it.npc === n);
  let dodge = false; out.bRise = rise(() => { tap(1, 1 / 30); dodge = h.combat.dodgeT > 0 || h.rig.anim === 'dodge'; }); out.bState = G.state; out.bDodge = dodge;
  toPlay(); G.step(0.6);
  return out;
}, OLD);
if (person.none) check(`[${tag}] a person to stand by (none found)`, false, person);
else if (!OLD) {
  check('[new] A beside a person in Athletic jumps, no talk', person.aRise > 0.2 && person.aState === 'play', person);
  check('[new] B beside him talks (a tap shorter than a 1/30 s frame)', person.bState === 'dialog' && !person.bDodge, person);
  check('[new] the prompt names B', person.prompt === 'B', person);
} else {
  check('[old] A beside a person in Athletic talks (as before)', person.aState === 'dialog' && person.aRise < 0.05, person);
  check('[old] B beside him dodges, no talk (as before)', person.bState === 'play' && person.bDodge, person);
  check('[old] the prompt names A', person.prompt === 'A', person);
}

// ---------------------------------------------------------------- 2. Normal's caption, the cupboard is done: Citadel's doors
const cap = await ev(() => { const G = game; G.hero.setBehaviour('normal'); G.hud.modeWant = 'normal'; G.hud._modeTick(); return document.querySelector('#modecap .mk')?.textContent ?? null; });
check(`[${tag}] Normal's caption names ${OLD ? 'A' : 'B'} for talk and search`, cap != null && cap.startsWith(OLD ? 'A' : 'B') && /talk/i.test(cap), { cap });

const door = await ev((OLD) => {
  const G = game, h = G.hero, out = {};
  if (G.room) G.exitRoom({ x: -42, z: -4 }, true);
  G.step(0.6); toPlay();
  h.setBehaviour('athletic'); h.behaviour = 'athletic'; G.step(0.1);
  let d = null;
  // (a house open to him is a walk-in door: standing on it enters the room; the prologue's locked ones say a line)
  for (const H of G.world.houses) { if (!H.door || !['nbr', 'pink', 'water'].includes(H.id)) continue; if (standBy(H.door.x, H.door.z, null, 1.6, (it) => it.kind === 'locked' && it.id === H.id)) { d = H; break; } }
  if (!d) return { none: true };
  out.id = d.id;
  const at = () => standBy(d.door.x, d.door.z, null, 1.6, (it) => it.kind === 'locked' && it.id === d.id);
  out.aRise = rise(() => tap(0)); out.aState = G.state; toPlay(); G.step(0.6);
  at(); out.bRise = rise(() => tap(1)); out.bState = G.state; toPlay(); G.step(0.6);
  // the town chest ("Open")
  const W = G.world;
  if (W.chest && !W.chest.open) {
    const it = standBy(W.chest.x, W.chest.z, null, 2.2, (q) => q.kind === 'chest');
    out.chestFound = !!it;
    if (it) { tap(OLD ? 0 : 1); G.step(0.2); out.chestOpen = !!W.chest.open; out.chestState = G.state; toPlay(); G.step(0.4); }
  }
  return out;
}, OLD);
if (door.none) check(`[${tag}] a locked door to stand by (none found)`, false, door);
else if (!OLD) {
  check('[new] A by a locked door in Athletic jumps, no line', door.aRise > 0.2 && door.aState === 'play', door);
  check('[new] B by the door gets its line', door.bState === 'dialog', door);
  check('[new] B by the town chest opens it', door.chestFound && door.chestOpen, door);
} else {
  check('[old] A by a locked door gets its line (as before)', door.aState === 'dialog' && door.aRise < 0.05, door);
  check('[old] B by the door: no line (the dodge, as before)', door.bState === 'play', door);
  check('[old] A by the town chest opens it (as before)', door.chestFound && door.chestOpen, door);
}

// ---------------------------------------------------------------- 3. menus: Menu → B back, Menu → A OK, View → B closes
const menus = await ev(() => {
  const G = game, out = {};
  G.step(0.3);
  tap(9); G.step(0.2); out.p1 = G.state; tap(1); G.step(0.3); out.b = G.state;
  tap(9); G.step(0.2); out.p2 = G.state; tap(0); G.step(0.3); out.a = G.state; toPlay();
  tap(8); G.step(0.3); out.inv = G.state; tap(1); G.step(0.3); out.invB = G.state; toPlay();
  return out;
});
check(`[${tag}] menus: Menu opens the pause menu, B goes back; Menu, then A (Resume) is OK`, menus.p1 === 'pause' && menus.b === 'play' && menus.p2 === 'pause' && menus.a === 'play', menus);
check(`[${tag}] View opens the inventory, B closes it`, menus.inv === 'inventory' && menus.invB === 'play', menus);

// ---------------------------------------------------------------- 4. the Gamepad tab's rows
const rows = await ev(() => { game.buildPadMap(); return [...document.querySelectorAll('#padmap [data-pact]')].map((b) => b.dataset.pact + ':' + b.textContent.trim()); });
if (!OLD) check('[new] Gamepad tab: A action, B interact, X attack, Y ball, LB swap, RB dodge, R3 lock-on / switch; no Focus row', ['action:A', 'interact:B', 'attack:X', 'ball:Y', 'swap:LB', 'dodge:RB', 'r3:R3'].every((r) => rows.includes(r)) && !rows.some((r) => r.startsWith('focus')), rows);
else check('[old] Gamepad tab: B dodge, RB focus, R3 switch (as before)', ['action:A', 'dodge:B', 'focus:RB', 'r3:R3'].every((r) => rows.includes(r)) && !rows.some((r) => r.startsWith('interact')), rows);

// ---------------------------------------------------------------- 5. the arena: dodge, lock-on, X and Y
await ev(() => {
  const G = game; G.devArena(); G.step(0.5); toPlay();
  const h = G.hero; h.hasBall = true; h.hasSword = true; h.invuln = 99;
  window.only = (ids, heroAt = [6194, 4]) => {
    for (const e of G.enemies) { if (!e.id?.startsWith('a_')) continue; e.setPresent(ids.includes(e.id)); }
    h.pos.set(heroAt[0], G.physics.groundAt(heroAt[0], heroAt[1]), heroAt[1]); h.angle = 0; h.vel.set(0, 0); h.hp = h.maxHp; h.invuln = 99; h.dead = false; h.hurtT = 0; h.actT = 0;
    G.resetCombat(); G.targeting.release(); G.state = 'play'; G.step(0.1);
  };
  window.put = (id, x, z) => { const e = G.enemies.find((q) => q.id === id); e.pos.set(x, G.physics.groundAt(x, z), z); e.kb?.set(0, 0); e.sync?.(); return e; };
});
const combat = await ev((OLD) => {
  const G = game, h = G.hero, T = G.targeting, C = h.combat, out = {};
  const id = (e) => e?.id ?? null;
  // dodge
  only([]); tap(5); G.step(1 / 60); out.rbDodge = C.dodgeT > 0; G.step(0.8);
  only([]); tap(1); G.step(1 / 60); out.bDodge = C.dodgeT > 0; G.step(0.8);
  // lock-on: two targets ahead
  G.settings.lockMode = 'toggle';
  only(['a_dummy', 'a_target']); put('a_dummy', 6192.5, 8); put('a_target', 6195.5, 8); G.step(0.1);
  tap(11); G.step(0.05); out.r3First = id(T.lock);
  tap(11); G.step(0.05); out.r3Second = id(T.lock);
  hold(11, 0.7); up(11); G.step(0.05); out.r3Held = id(T.lock);
  T.release(); tap(5); G.step(0.05); out.rbLock = id(T.lock); G.step(0.8); T.release();
  // one target: R3 locks, R3 again lets go
  only(['a_dummy']); put('a_dummy', 6194, 8); G.step(0.1);
  tap(11); G.step(0.05); out.oneLock = id(T.lock); tap(11); G.step(0.05); out.oneAgain = id(T.lock); T.release();
  // nothing to lock: R3 recentres
  only([]); let rc = 0; const R0 = G.camRig.recenter.bind(G.camRig); G.camRig.recenter = (...a) => { rc++; return R0(...a); };
  tap(11); G.step(0.05); out.recentre = rc; out.noneLock = id(T.lock); G.camRig.recenter = R0;
  // Hold mode
  G.settings.lockMode = 'hold';
  only(['a_dummy', 'a_target']); put('a_dummy', 6192.5, 8); put('a_target', 6195.5, 8); G.step(0.1);
  hold(11, 0.3); out.holdOn = id(T.lock); up(11); G.step(0.05); out.holdOff = id(T.lock);
  hold(11, 0.1); out.holdAgain = id(T.lock); up(11); G.step(0.4); out.holdAfter = id(T.lock); T.release();
  G.settings.lockMode = 'toggle';
  // X with the ball in hand
  only(['a_dummy']); put('a_dummy', 6194, 5.4); const d = G.enemies.find((e) => e.id === 'a_dummy'); d.hits = 0;
  C.equip('ball', true); G.step(0.2); h.angle = 0;
  tap(2); out.xMove = C.move?.key ?? null; G.step(1 / 60); out.xBall = G.ball.state; G.step(0.3);
  tap(2); G.step(0.25); tap(2); G.step(0.25); out.xCombo = C.move?.key ?? null; G.step(0.8); out.xHits = d.hits; out.xBallAfter = G.ball.state;
  for (let i = 0; i < 120 && G.ball.state !== 'idle'; i++) G.step(0.05);
  // X with the sword
  only(['a_dummy']); put('a_dummy', 6194, 5.4); C.equip('sword', true); G.step(0.3); h.angle = 0;
  tap(2); out.swordMove = C.move?.key ?? null; G.step(0.8);
  // Y: the ball, whatever is in hand
  only([]); C.equip('sword', true); G.step(0.2); tap(3); G.step(0.25); out.yBall = G.ball.state;
  for (let i = 0; i < 120 && G.ball.state !== 'idle'; i++) G.step(0.05);
  return out;
}, OLD);
if (!OLD) {
  check('[new] RB dodges; B does not', combat.rbDodge && !combat.bDodge, combat);
  check('[new] R3 locks on; R3 again switches to the other target', !!combat.r3First && !!combat.r3Second && combat.r3Second !== combat.r3First, combat);
  check('[new] R3 held after a switch lets go; RB never locks', combat.r3Held === null && combat.rbLock === null, combat);
  check('[new] one target: R3 locks, R3 again lets go', combat.oneLock === 'a_dummy' && combat.oneAgain === null, combat);
  check('[new] nothing to lock: R3 recentres the camera', combat.recentre >= 1 && combat.noneLock === null, combat);
  check('[new] Lock-on Hold: held locked, let go free, pressed again at once the next target', !!combat.holdOn && combat.holdOff === null && !!combat.holdAgain && combat.holdAgain !== combat.holdOn && combat.holdAfter === null, combat);
  check('[new] X with the ball in hand: the fists (jab, then the combo), no ball thrown, the dummy hit', combat.xMove === 'jab' && combat.xBall === 'idle' && combat.xBallAfter === 'idle' && /jab2|kick/.test(combat.xCombo || '') && combat.xHits >= 2, combat);
} else {
  check('[old] B dodges; RB does not (as before)', combat.bDodge && !combat.rbDodge, combat);
  check('[old] RB locks on (as before)', !!combat.rbLock, combat);
  check('[old] R3 alone does not lock on (it switches / recentres, as before)', combat.r3First === null && combat.recentre >= 1, combat);
  check('[old] X with the ball in hand throws it (as before)', combat.xMove == null && combat.xBall !== 'idle', combat);
}
check(`[${tag}] X with the sword slashes`, /^slash/.test(combat.swordMove || ''), combat);
check(`[${tag}] Y throws the ball (the sword in hand)`, combat.yBall !== 'idle', combat);
// ---------------------------------------------------------------- 5b. an Xbox pad over Bluetooth names itself "Xbox Wireless Controller":
// its buttons by their letters (new; old: the PlayStation shapes, its "wireless controller" read as a DualShock 4's)
const bt = await ev(async () => { const I = await import('./src/engine/input.js'); const id = 'Xbox Wireless Controller (STANDARD GAMEPAD Vendor: 045e Product: 0b13)'; return { style: I.padStyleOf({ id }), family: I.padInfo({ id }).family, ds4: I.padStyleOf({ id: 'Wireless Controller (STANDARD GAMEPAD Vendor: 054c Product: 09cc)' }) }; });
if (!OLD) check('[new] an Xbox Wireless Controller (Bluetooth) shows A / B / X / Y; a DualShock 4 still the shapes', bt.style === 'xbox' && bt.family === 'xbox' && bt.ds4 === 'ps', bt);
else check('[old] an Xbox Wireless Controller showed the PlayStation shapes (as before)', bt.style === 'ps', bt);

check('no page errors (game)', errs.length === 0, errs.slice(0, 3));
await browser.close();

// ---------------------------------------------------------------- 6. an old save's pad record
// (made in the old layout: Focus on Y, the ball on X, the switch on LB — each layout reads it its own way)
const REC = { focus: 3, ball: 2, r3: 4 };
({ browser, page, errs } = await (async () => {
  const L = await launch();
  await L.context.addInitScript((rec) => { try { if (!sessionStorage.getItem('p1412')) { sessionStorage.setItem('p1412', '1'); localStorage.setItem('sunshard_settings_v1', JSON.stringify({ padKeys: rec })); } } catch { /* */ } }, REC);
  return L;
})());
await open(page, Q);
const saved = await page.evaluate(async () => {
  const I = await import('./src/engine/input.js');
  const map = Object.fromEntries(I.PAD_REBINDABLE.map((a) => [a, I.padButtonOf(a)]));
  const btns = Object.values(map);
  return { map, all12: btns.length === 12 && new Set(btns).size === 12 && btns.every((b) => b >= 0 && b < 12), kept: game.settings.padKeys, stored: JSON.parse(localStorage.getItem('sunshard_settings_v1') || '{}').padKeys ?? null };
});
const keptAll = (o) => o && Object.keys(REC).every((k) => o[k] === REC[k]);
check(`[${tag}] an old save's pad record loads: every button one action, none left out`, saved.all12, saved);
check(`[${tag}] the record itself is kept as saved (settings and storage)`, keptAll(saved.kept) && (saved.stored == null || keptAll(saved.stored)), saved);
if (!OLD) check('[new] the old Focus choice (Y) is R3\'s row now (lock-on); the ball on X; the old switch\'s LB gives way', saved.map.r3 === 3 && saved.map.ball === 2 && saved.map.swap === 4, saved.map);
else check('[old] the record as before: Focus on Y, the ball on X, the switch on LB', saved.map.focus === 3 && saved.map.ball === 2 && saved.map.r3 === 4, saved.map);
// a button rebound now (Settings → Controls → Gamepad: Dodge onto X): the other layout's record is left as it was
const rebind = await page.evaluate(async () => {
  const G = game, I = await import('./src/engine/input.js');
  G._padWait = { a: 'dodge', t0: performance.now(), held: new Set() }; G.endPadWait(2);
  const map = Object.fromEntries(I.PAD_REBINDABLE.map((a) => [a, I.padButtonOf(a)]));
  return { map, all12: new Set(Object.values(map)).size === 12, padKeys: G.settings.padKeys, padKeys1412: G.settings.padKeys1412 ?? null, stored: JSON.parse(localStorage.getItem('sunshard_settings_v1') || '{}') };
});
if (!OLD) check('[new] a rebind in the new layout (Dodge → X) is its own record; the saved one (the old layout\'s) unchanged', rebind.map.dodge === 2 && rebind.map.r3 === 3 && rebind.all12 && keptAll(rebind.padKeys) && rebind.padKeys1412?.dodge === 2 && rebind.padKeys1412?.r3 === 3 && !('focus' in (rebind.padKeys1412 || {})), rebind);
else check('[old] a rebind in the old layout (Dodge → X) writes the saved record, as before', rebind.map.dodge === 2 && rebind.all12 && rebind.padKeys.dodge === 2 && rebind.padKeys1412 === null, rebind);
check('no page errors (saved record)', errs.length === 0, errs.slice(0, 3));
await browser.close();
done();
