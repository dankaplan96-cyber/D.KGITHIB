// SEWERS-231 (P231; docs/lba-maturity/SEWERS-231.md): Fosse's job, the sluice, on by default (?sewers231=old: the game
// before it). Played by INPUT (the player harness, tests/lib/player.js: walks, E, the ball's F, the attack's K; no
// teleport in the quest's walks) from a new game in chapter 1:
//   0. down the street hatch's lift (as tests/sewers.mjs), Fosse before the valve: his old lines
//   1. the valve eased; Fosse: the quiet day, then the job (the sluice, its wheel on the platform, the crank with "two
//      little pirates" behind the gate, the wheel chained: the key in the box on his office wall up the street lift);
//      his box key (found); his padlock off the street lift as before
//   2. the platform's wheel: chained and padlocked (its tag: KEY AT THE OFFICE), no crank: a bare spindle
//   2b. up the street lift; the key box on the pink house's south wall: the sluice key and Ruddle's drawing (found,
//      items; the box key gone); down the hatch again
//   2c. the treasure room: the crank taken (an item)
//   3. the wheel: unlocked, the crank fitted, turned, in one go: jammed, the latch named as Ruddle drew it; one ball
//      thrown wide (nothing), one at the latch: off
//   4. Save -> Continue mid-quest: the chain off, the crank on the wheel, the latch off, the water still high; the wheel
//      turns: the water goes down to the old mark, the footing's collider on
//   5. down the water stair onto the footing, past the hot spurt, to the locker (Ruddle's R on it): a blow opens it
//   6. Fosse: paid (25 kashes), his tea offered (his life full again), the locker's note told; again: nothing more (each
//      pay exactly once); hurt, a talk: the tea (life full)
//   4b. the ball thrown at the locker from the island: it stays shut (only from the footing)
//   6b. STAGED (the s231_ flags taken away, as an old save past the padlock has none; put back after): the latch first,
//      the crank before the job, Fosse's job without the quiet-day lines (the box key with it); a save from before the
//      key box past the job: Fosse gives the box key; the key box again by input (locked line without its key checked
//      first); unlock, fit and turn at once; the locker by Aggressive's kick; a save from before the chain with the
//      crank fitted: no chain, Turn offered
//   7. Save -> Continue: all of it kept (water low, locker open, no quest item); a save ON the footing, loaded with
//      the quest on: there, and a death there -> Retry keeps it all; with ?sewers231=old: the water and footing aren't
//      there; he comes back at the hall's entry, at most one life down (no fall loop)
//   8. ?sewers231=old from a new game: nothing of it in the hall or on the street (no R.s231, no ball target, no locker
//      hit, no key box), Fosse's lines as before, no s231_ flag written
// Automated runtime only (SwiftShader). SERVE=1 node tests/sewers231.mjs   (SHOTS=<dir>: the sheet's pictures)
import { launch, checker } from './lib/boot.mjs';
import { fileURLToPath } from 'node:url';
const HARNESS = fileURLToPath(new URL('./lib/player.js', import.meta.url));
const { check, done } = checker({ info: 'always' });
const { browser, page } = await launch({ width: 960, height: 540 });
const ev = (f, a) => page.evaluate(f, a);
const BASE = (process.env.GAME_URL || 'http://localhost:8123/') + '?nocine';
const SHOTS = process.env.SHOTS;
const view = async (n) => { if (SHOTS) { await ev(() => game.renderer.render()); await page.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 85, timeout: 300000 }); } };
const boot = async (mode, on = true) => {
  await page.goto(BASE + (on ? '' : '&sewers231=old'), { waitUntil: 'load', timeout: 300000 });
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: +process.env.BOOT_TIMEOUT || 600000 });
  await ev(() => { game.testFreeze = true; });
  if (mode) await page.click(`[data-act="${mode}"]`, { timeout: 300000 });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.testFreeze = true; game.step(0.2); P.settle(); window._said = null; });
  await said();   // (the line recorder, from here on)
};
const said = () => ev(() => { if (!window._said) { window._said = []; const sv = game.say; game.say = function (n, lines, ...a) { window._said.push(...lines); return sv.call(this, n, lines, ...a); }; } const s = window._said.slice(); window._said.length = 0; return s; });
const has = (lines, re) => lines.some((l) => re.test(l));
const flags = () => ev(() => Object.fromEntries(Object.entries(game.flags).filter(([k]) => k.startsWith('s231_') || k === 'sw_valve' || k === 'sw_works')));
const items = () => ev(() => game.story.items().map((i) => i.id));
const st = () => ev(() => { const S = game.story.sewers, H = game.rooms.sewer?.s231; return { room: game.room?.id ?? 'citadel', state: game.state, y: +game.hero.pos.y.toFixed(2), coins: game.hero.coins, hp: game.hero.hp, water: H ? +game.rooms.sewer.group.children.find((m) => m.geometry?.type === 'PlaneGeometry' && m.position.y < 0)?.position.y.toFixed(2) : null, low: H?.low ?? null, latched: H?.latched ?? null }; });
const T0 = { t: 0 };
// the sheet's fixed views (SHOTS only; staged: he is put at each spot for the picture and back where he was after)
const VIEWS = [['platform', 1.4, -1.7], ['west', -12.1, 3.4]];
const views = async (prefix) => {
  if (!SHOTS) return;
  const back = await ev(() => { const h = game.hero; return { x: h.pos.x, y: h.pos.y, z: h.pos.z, a: h.angle }; });
  for (const [n, x, z] of VIEWS) {
    await ev(([x, z]) => { const G = game, h = G.hero, c = G.room.center; h.pos.set(c.x + x, G.physics.groundAt(c.x + x, c.z + z, 3), c.z + z); h.vy = 0; h.vel?.set(0, 0); h.angle = 2.4; for (let k = 0; k < 40; k++) G.step(1 / 30); }, [x, z]);
    await view(`v-${prefix}-${n}`);
  }
  await ev((b) => { const G = game, h = G.hero; h.pos.set(b.x, b.y, b.z); h.angle = b.a; h.vy = 0; h.vel?.set(0, 0); G.step(0.1); }, back);
};

// ---------------------------------------------------------------- 0. a new game, down the street hatch
await boot('new');
await said();
await ev(() => { const s = game.room.searches[0]; P.use(s.x, s.z); const e = game.room.exits.find((x) => !x.room); P.through(e.x, e.z); });
T0.t = await ev(() => game.played ?? 0);
const HATCH = await ev(() => ({ x: game.story.sewers.H.x, z: game.story.sewers.H.z }));
let r = await ev((H) => { let q = P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); for (let i = 0; i < 2 && !game.flags.sw_hatch; i++) { P.settle(); q = P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); } P.go(H.x + 0.12, H.z + 0.1, { tol: 0.15 }); P.wait(0.2); P.tap('KeyE', 0.02); let k = 0; while (game.state !== 'cutscene' && k++ < 240) game.step(1 / 60); P.settle(); return { room: game.room?.id, ball: game.hero.hasBall }; }, HATCH);
check('down the street lift into the old hall, the quest on (the default): the sluice is built (R.s231; the latch and the locker ball targets)', r.room === 'sewer' && (await ev(() => !!game.rooms.sewer.s231 && game.rooms.sewer.ballTargets.length === 2 && !!game.rooms.sewervault.s231)), r);
await said();
r = await ev(() => P.talk('fosse')); let s = await said();
check('Fosse before the valve: his old lines, no job yet (INPUT)', has(s, /Forty years I kept these drains/) && !(await flags()).s231_job, { s });
await view('a1-hall-high');
await views('high');

// ---------------------------------------------------------------- 1. the valve, Fosse's job
const HALL = await ev(() => { const H = game.rooms.sewer.hall, Q = game.rooms.sewer.s231; return { valve: H.valve, wheel: Q.wheel, latch: Q.latch, locker: Q.locker, stairTop: Q.stairTop, foot: Q.foot, jet: Q.jet }; });
r = await ev((G) => P.use(G.valve.x, G.valve.z, { near: 0.9, kind: 'swvalve' }), HALL);
r = await ev(() => P.talk('fosse')); s = await said();
let f = await flags();
check("the valve eased; Fosse: the quiet day, then the job: the sluice wheel on the platform, the crank with two little pirates behind the gate, the chain and the key box on his office wall; his box key (INPUT)", f.sw_valve && f.sw_works && f.s231_job && f.s231_bkey && has(s, /Quiet again/) && has(s, /railed platform/) && has(s, /two little pirates/) && has(s, /A \+ L/) && has(s, /it's chained/) && has(s, /box key/) && (await items()).includes('s231_bkey'), { f, s, items: await items() });
r = await ev(() => game.story.journal?.() ?? null).catch(() => null);
const jr = await ev(() => game.story.sewers.journal().map((l) => l.key));
check('the journal: the job, the key box and the crank', jr.includes('s231_j_job') && jr.includes('s231_j_key') && jr.includes('s231_j_crank'), jr);

// ---------------------------------------------------------------- 2. the bare wheel; the crank in the treasure room
r = await ev((G) => P.use(G.wheel.x, G.wheel.z, { near: 0.8, kind: 's231wheel' }), HALL); s = await said();
check('the platform\'s wheel: chained and padlocked, the tag "KEY AT THE OFFICE"; no crank yet: a bare spindle (INPUT)', has(s, /Chained and padlocked/) && has(s, /KEY AT THE OFFICE/) && has(s, /square spindle/) && r.target?.kind === 's231wheel' && r.target?.label === 'p_look' && (await ev(() => game.rooms.sewer.s231.chained)), { r: r.r, t: r.target, s });
await view('a2-wheel-chained');

// ---------------------------------------------------------------- 2b. up the street lift: the key box on Fosse's office
r = await ev(() => { P.exitTo('sewer-out'); P.settle(); const T = game.story.sewers.q.T; const u = P.use(T.box.x, T.box.z, { near: 0.6, kind: 's231box' }); const shown = game.foundObj.shown.slice(); P.settle(); return { room: game.room?.id ?? 'citadel', u: u.r, label: u.target?.label, found: shown.slice(-2) }; });
s = await said();
f = await flags();
check('up the street lift; the key box on the pink house\'s wall, opened with Fosse\'s box key: the sluice key and Ruddle\'s drawing (found, items; the box key gone) (INPUT)', r.room === 'citadel' && r.label === 'p_open' && f.s231_key && has(s, /sluice key on its tag/) && has(s, /Ruddle's drawing/) && has(s, /little R by the west walkway/) && (await items()).includes('s231_skey') && (await items()).includes('s231_draw') && !(await items()).includes('s231_bkey'), { r, f, s, items: await items() });
await view('a2b-keybox');
if (SHOTS) {   // (the sheet's close-up of the box, STAGED: shown open and full, the camera beside it; put back after)
  await ev(() => { const T = game.story.sewers.q.T, b = T.box.at, c = game.camera; T.setBox(true, true, true); game.step(1 / 30); c.position.set(b.x - 0.95, b.y + 0.15, b.z + 0.6); c.lookAt(b.x + 0.05, b.y - 0.05, b.z); c.updateMatrixWorld(); });
  await view('a2b-keybox-open');   // (the camera set by hand for this one picture, no step between: view() only draws)
  await ev(() => { const T = game.story.sewers.q.T; T.setBox(false, false, true); for (let i = 0; i < 30; i++) game.step(1 / 30); });
}
r = await ev(() => { const T = game.story.sewers.q.T; const u = P.use(T.box.x, T.box.z, { near: 0.6, kind: 's231box' }); P.settle(); return u.r; }); s = await said();
check('the key box again: an empty hook, nothing more (INPUT)', has(s, /empty hook/) && (await items()).filter((i) => i === 's231_skey').length === 1, { r, s });
r = await ev((H) => { let q = P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); if (!game.story.sewers.H.open) { P.settle(); q = P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); } P.go(H.x + 0.12, H.z + 0.1, { tol: 0.15 }); P.wait(0.2); P.tap('KeyE', 0.02); let k = 0; while (game.state !== 'cutscene' && k++ < 240) game.step(1 / 60); P.settle(); return { room: game.room?.id }; }, HATCH);
check('down the street hatch again, into the hall (INPUT)', r.room === 'sewer', r);
await said();
r = await ev(() => { const e = P.enter('sewervault'); return { e: e.r, room: game.room?.id }; });
const CR = await ev(() => game.rooms.sewervault.s231.crank);
r = await ev((C) => { const shown = game.foundObj.shown.length; const u = P.use(C.x, C.z, { near: 0.8, kind: 's231crank' }); return { u: u.r, found: game.foundObj.shown.slice(shown) }; }, CR); s = await said();
check('the treasure room: the crank under Arthur\'s chalk, taken (the found ceremony; an item) (INPUT)', r.found.includes('s231_crank') && has(s, /PIRATE SWORD/) && (await items()).includes('s231_crank') && (await flags()).s231_crank, { r, s, items: await items() });
await view('a3-crank');

// ---------------------------------------------------------------- 3. fitted, jammed; the ball: a miss, then the latch
r = await ev(() => { const e = P.enter('sewer'); return e.r; });
r = await ev((G) => P.use(G.wheel.x, G.wheel.z, { near: 0.8, kind: 's231wheel' }), HALL); s = await said();
f = await flags();
check('the wheel: unlocked, the crank fitted, turned, in one go: jammed; the latch on the culvert across the water named as Ruddle drew it (INPUT)', f.s231_unlock && f.s231_fit && f.s231_tried && !f.s231_latch && has(s, /chain's off/) && has(s, /It fits/) && has(s, /won't budge/) && has(s, /as Ruddle drew it/) && has(s, /not too far to throw at/) && !(await items()).includes('s231_crank') && !(await items()).includes('s231_skey') && !(await ev(() => game.rooms.sewer.s231.chained)), { f, s, items: await items() });
const THROW = await ev(() => { const c = game.rooms.sewer.center; return { x: c.x + 4.2, z: c.z - 2.7 }; });
r = await ev(({ T, G }) => { P.go(T.x, T.z, { tol: 0.3 }); P.settle(); P.throwAt(T.x + 6, T.z + 1); P.settle(); P.wait(1.5); return { latched: game.rooms.sewer.s231.latched, y: +game.hero.pos.y.toFixed(2) }; }, { T: THROW, G: HALL });
check('a ball thrown wide (east, at the pier): the latch still holds (INPUT)', r.latched === true, r);
r = await ev(({ T, G }) => { let n = 0; for (; n < 4 && game.rooms.sewer.s231.latched; n++) { P.go(T.x, T.z, { tol: 0.3 }); P.settle(); P.throwAt(G.latch.x, G.latch.z); P.wait(1.0); } return { n, latched: game.rooms.sewer.s231.latched, f: !!game.flags.s231_latch }; }, { T: THROW, G: HALL });
s = await said(); await ev(() => P.settle()); s = s.concat(await said());
check('the ball at the latch from the island: knocked off the gate (INPUT)', r.latched === false && r.f && has(s, /latch is off/), { r, s });
await view('a4-latch-off');

// ---------------------------------------------------------------- 4. Save → Continue mid-quest; the sluice
const mid = await flags();
await ev(() => { P.settle(); game.save(false); });
await boot('continue');
r = await ev(() => ({ room: game.room?.id, fit: game.rooms.sewer?.s231 && game.flags.s231_fit, latched: game.rooms.sewer?.s231?.latched, low: game.rooms.sewer?.s231?.low, chained: game.rooms.sewer?.s231?.chained, items: game.story.items().map((i) => i.id) }));
f = await flags();
check('Save → Continue mid-quest: the chain off, the crank on the wheel, the latch off, the water still high, no crank or key in the pockets, the drawing kept', r.room === 'sewer' && JSON.stringify(f) === JSON.stringify(mid) && r.latched === false && r.low === false && !r.chained && !r.items.includes('s231_crank') && !r.items.includes('s231_skey') && r.items.includes('s231_draw'), { r, f, mid });
r = await ev((G) => { const u = P.use(G.wheel.x, G.wheel.z, { near: 0.8, kind: 's231wheel' }); P.wait(7); P.settle(); return { u: u.r }; }, HALL); s = await said();
let S = await st();
check('the wheel turns: the sluice opens, the water goes down to the old mark (INPUT)', (await flags()).s231_low && S.low === true && S.water !== null && S.water < -1.2 && has(s, /gate's going up/), { S, s });
r = await ev((G) => ({ g: +game.physics.groundAt(G.foot.x, G.foot.z, 0).toFixed(2) }), HALL);
check('the old footing under the west walkway stands clear of the water (its floor at −0.9)', Math.abs(r.g + 0.9) < 0.05, r);
await view('a5-low');
await views('low');
r = await ev((G) => { const c = game.rooms.sewer.center; P.go(c.x - 4.5, c.z - 1.0, { tol: 0.4, maxT: 60 }); P.settle(); const lx = G.foot.x0 - 0.2; for (let i = 0; i < 2; i++) { P.throwAt(lx, G.locker.z); P.settle(); P.wait(1.0); } return { cup: !!game.flags.s231_cup, y: +game.hero.pos.y.toFixed(2), d: +Math.hypot(game.hero.pos.x - G.locker.x, game.hero.pos.z - G.locker.z).toFixed(1) }; }, HALL);
check('the ball thrown at the locker from the island, across the water: it stays shut (only from the footing) (INPUT)', !r.cup && r.d > 4, r);

// ---------------------------------------------------------------- 5. the footing, the spurt, the locker
const hp0 = (await st()).hp, c0 = (await st()).coins;
r = await ev((G) => { const a = P.go(G.stairTop.x, G.stairTop.z, { tol: 0.4, maxT: 120 }); return { a: a.r, y: +game.hero.pos.y.toFixed(2) }; }, HALL);
check('across the hall to the top of the water stair on the west walkway (INPUT)', r.a === 'arrived' && Math.abs(r.y) < 0.1, r);
// down the stair, then along the footing past the spurt: a player waits for its quiet beat, then goes
r = await ev((G) => {
  const out = [];
  let a = P.go(G.stairTop.x + 0.9, G.stairTop.z - 0.8, { tol: 0.3, maxT: 20 }); out.push(['tread', a.r, +game.hero.pos.y.toFixed(2)]);
  a = P.go(G.foot.x0 + 0.65, G.jet.z + 1.3, { tol: 0.3, maxT: 20 }); out.push(['before spurt', a.r, +game.hero.pos.y.toFixed(2)]);
  P.settle();
  const H = game.rooms.sewer.s231; let k = 0; while (!(H.jetPhase(game.time) === 'rest' && (game.time % 4.4) < 0.3) && k++ < 600) game.step(1 / 30);
  a = P.go(G.locker.x, G.locker.z, { tol: 0.3, maxT: 20 }); out.push(['locker', a.r, +game.hero.pos.y.toFixed(2)]);
  return out;
}, HALL);
S = await st();
check('down the water stair onto the footing and along it to the locker (INPUT)', S.y < -0.8 && S.y > -1.0 && r.every((x) => x[1] === 'arrived' || x[1] === 'state:dialog'), { r, S });
await view('a6-footing');
r = await ev((G) => { const u = P.use(G.locker.x, G.locker.z, { near: 0.5, kind: 's231locker' }); return { u: u.r, t: u.target?.kind }; }, HALL); s = await said();
check('the locker: rusted shut, Ruddle\'s R scratched on it (the drawing read), it wants a blow (INPUT)', has(s, /rusted shut/) && has(s, /an R scratched/) && !(await flags()).s231_cup, { r, s });
r = await ev((G) => { const h = game.hero, lx = G.foot.x0 - 0.2; for (let q = 0; q < 14 && h.combat?.weapon !== 'fists'; q++) P.tap('KeyR', 0.1); let n = 0; for (; n < 4 && !game.flags.s231_cup; n++) { P.face(lx, G.locker.z); P.tap('KeyK', 0.05); P.wait(0.8); } const w = h.combat?.weapon; P.settle(); for (let q = 0; q < 14 && h.combat?.weapon !== 'ball'; q++) P.tap('KeyR', 0.1); return { n, w, cup: !!game.flags.s231_cup }; }, HALL); s = await said();
S = await st();
check('a blow (R to the fists, the attack key K) bursts it open: Ruddle\'s flood money, 20 kashes, the note "Don\'t tell Fosse" (INPUT)', r.cup && S.coins === c0 + 20 && has(s, /FLOOD MONEY/) && has(s, /Don't tell Fosse/), { r, S, c0, s });
await view('a7-locker');
r = await ev((G) => { const out = []; let a = P.go(G.foot.x0 + 0.65, G.jet.z - 1.0, { tol: 0.3, maxT: 20 }); out.push(a.r); P.settle(); const H = game.rooms.sewer.s231; let k = 0; while (!(H.jetPhase(game.time) === 'rest' && (game.time % 4.4) < 0.3) && k++ < 600) game.step(1 / 30); a = P.go(G.stairTop.x, G.stairTop.z, { tol: 0.4, maxT: 40 }); out.push(a.r); return { out, y: +game.hero.pos.y.toFixed(2) }; }, HALL);
S = await st();
check('back past the spurt and up the water stair to the walkway (INPUT)', Math.abs(S.y) < 0.1 && r.out[1] === 'arrived', { r, S, hp0 });
// the spurt hurts if he stands in it (a step into it during the spurt)
r = await ev((G) => { const h = game.hero, H = game.rooms.sewer.s231, hp = h.hp; P.go(G.foot.x0 + 0.65, G.jet.z + 0.9, { tol: 0.3, maxT: 20 }); P.settle(); let k = 0; while (H.jetPhase(game.time) !== 'warn' && k++ < 600) game.step(1 / 30); P.go(G.foot.x0 + 0.65, G.jet.z, { tol: 0.2, maxT: 3, stopWhen: () => h.hp < hp }); P.release(); for (let i = 0; i < 60 && h.hp === hp; i++) game.step(1 / 30); for (let i = 0; i < 12; i++) game.step(1 / 30); const out = { hurt: hp - h.hp, y: +h.pos.y.toFixed(2), dz: +(h.pos.z - G.jet.z).toFixed(2) }; P.settle(); P.wait(1.2); P.go(G.stairTop.x, G.stairTop.z, { tol: 0.4, maxT: 40 }); return out; }, HALL);
check('the hot spurt: standing in it costs a life and pushes him back along the footing, not into the water', r.hurt >= 1 && r.y < -0.8 && Math.abs(r.dz) > 0.5, r);
await said();

// ---------------------------------------------------------------- 6. Fosse pays, hears of the locker; exactly once
const c1 = (await st()).coins;
r = await ev(() => P.talk('fosse')); s = await said();
f = await flags(); S = await st();
const hpPay = (await ev(() => [game.hero.hp, game.hero.maxHp]));
check('Fosse: the water down, his share of the back pay (25 kashes), his tea offered (his life full again), the locker\'s note told (INPUT)', f.s231_paid && f.s231_told && f.s231_tea && S.coins === c1 + 25 && S.hp === hpPay[1] && has(s, /bottom steps/) && has(s, /always tea on/) && has(s, /Old Ruddle/) && !(await items()).some((i) => i.startsWith('s231_')), { f, s, coins: S.coins, c1, hp: S.hp, hpPay });
r = await ev(() => P.talk('fosse')); s = await said();
S = await st();
check('and again: his after line, no more kashes', has(s, /old mark/) && S.coins === c1 + 25, { s, coins: S.coins });
// hurt (staged: two lives off), a talk with Fosse: his tea, his life full; no kashes
r = await ev(() => { const h = game.hero; h.hp = Math.max(1, h.maxHp - 2); const before = h.hp; P.talk('fosse'); P.settle(); return { before, hp: h.hp, max: h.maxHp, coins: h.coins }; }); s = await said();
check('hurt, a talk with Fosse: his tea, life full, no kashes (the reward that stays) (INPUT; the hurt staged)', r.before < r.max && r.hp === r.max && r.coins === c1 + 25 && has(s, /Sit\. Drink/), { r, s });
r = await ev((G) => P.use(G.wheel.x, G.wheel.z, { near: 0.8, kind: 's231wheel' }), HALL); s = await said();
check('the wheel afterwards: a look, nothing to undo', has(s, /Wound open/) && (await st()).low === true, s);
const T1 = await ev(() => game.played ?? 0);
console.log(`INFO bot time for the quest (from out of the house to Fosse's last line): ${(T1 - T0.t).toFixed(0)} s of played time (bot, not a player)`);

// ---------------------------------------------------------------- 6b. STAGED: an old save past the padlock (no s231_ flags), out of order
// (the s231_ flags taken away as a save from before this work has none; then: the latch first, the crank before the
//  job, Fosse's job, the fit and the turn at once, the locker by Aggressive's kick; the flags put back after)
const keep = await ev(() => { const f = game.flags, k = {}; for (const n of Object.keys(f)) if (n.startsWith('s231_')) { k[n] = f[n]; delete f[n]; } game.story.sewers.applyFlags(); P.settle(); return { k, coins: game.hero.coins }; });
r = await ev(() => { const H = game.rooms.sewer.s231; return { low: H.low, latched: H.latched, crankBack: game.rooms.sewervault.s231 ? true : null }; });
check('STAGED old save past the padlock: the water high again, the latch on, nothing owed', r.low === false && r.latched === true, r);
r = await ev(({ T, G }) => { let n = 0; for (; n < 4 && game.rooms.sewer.s231.latched; n++) { P.go(T.x, T.z, { tol: 0.3 }); P.settle(); P.throwAt(G.latch.x, G.latch.z); P.wait(1.0); P.settle(); } return { n, latched: game.rooms.sewer.s231.latched, f: !!game.flags.s231_latch }; }, { T: THROW, G: HALL }); s = await said();
check('STAGED the latch knocked off first, before any crank or job (INPUT)', !r.latched && r.f, { r, s });
r = await ev((C) => { P.enter('sewervault'); const u = P.use(C.x, C.z, { near: 0.8, kind: 's231crank' }); P.settle(); return { u: u.r }; }, CR); s = await said();
check('STAGED the crank taken before Fosse gave the job: its own line, an item (INPUT)', has(s, /About right for a sluice wheel/) && (await items()).includes('s231_crank') && !(await flags()).s231_job, { r, s });
r = await ev(() => { P.enter('sewer'); P.talk('fosse'); return P.settle(); }); s = await said();
check('STAGED Fosse (padlock long off): the job now, no quiet-day lines again, the box key with it (INPUT)', has(s, /two little pirates/) && !has(s, /Quiet again/) && has(s, /box key/) && (await flags()).s231_job && (await flags()).s231_bkey, s);
// a save from before the key box, past the job (no box key): Fosse's next talk gives it
await ev(() => { delete game.flags.s231_bkey; });
r = await ev(() => { P.talk('fosse'); return P.settle(); }); s = await said();
check('STAGED a save from before the key box, past the job: Fosse\'s next talk is the chain and the box key (INPUT)', has(s, /it's chained/) && !has(s, /two little pirates/) && (await flags()).s231_bkey && (await items()).includes('s231_bkey'), { s, items: await items() });
r = await ev((G) => { const u = P.use(G.wheel.x, G.wheel.z, { near: 0.8, kind: 's231wheel' }); P.settle(); return { u: u.r, label: u.target?.label }; }, HALL); s = await said();
check('STAGED the crank in hand, the wheel still chained: its tag, no fit (INPUT)', has(s, /KEY AT THE OFFICE/) && !has(s, /square spindle/) && !(await flags()).s231_fit && r.label === 'p_look', { r, s });
r = await ev(() => { P.exitTo('sewer-out'); P.settle(); const T = game.story.sewers.q.T; const u = P.use(T.box.x, T.box.z, { near: 0.6, kind: 's231box' }); P.settle(); return { u: u.r, label: u.target?.label, full: true }; }); s = await said();
check('STAGED the key box again (refilled from the flags): opened, the key and the drawing (INPUT)', r.label === 'p_open' && (await flags()).s231_key && has(s, /sluice key on its tag/), { r, s });
r = await ev((H) => { P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); P.settle(); P.go(H.x + 0.12, H.z + 0.1, { tol: 0.15 }); P.wait(0.2); P.tap('KeyE', 0.02); let k = 0; while (game.state !== 'cutscene' && k++ < 240) game.step(1 / 60); P.settle(); return game.room?.id; }, HATCH); await said();
r = await ev((G) => { const u = P.use(G.wheel.x, G.wheel.z, { near: 0.8, kind: 's231wheel' }); P.wait(7); P.settle(); return { u: u.r, label: u.target?.label }; }, HALL); s = await said();
check('STAGED unlocked, fitted and turned in one go, the latch already off: the water goes down (INPUT)', r.label === 'p_sw_unlock' && has(s, /chain's off/) && has(s, /It fits/) && has(s, /gate's going up/) && (await st()).low === true, { r, s });
r = await ev((G) => { const h = game.hero; P.go(G.stairTop.x, G.stairTop.z, { tol: 0.4, maxT: 120 }); P.go(G.stairTop.x + 0.9, G.stairTop.z - 0.8, { tol: 0.3, maxT: 20 }); P.go(G.foot.x0 + 0.65, G.jet.z + 1.3, { tol: 0.3, maxT: 20 }); P.settle(); const H = game.rooms.sewer.s231; let k = 0; while (!(H.jetPhase(game.time) === 'rest' && (game.time % 4.4) < 0.3) && k++ < 600) { if (game.state === 'dialog') P.settle(); game.step(1 / 30); } const go = P.go(G.locker.x, G.locker.z, { tol: 0.3, maxT: 20 }).r; const atF3 = game.state; P.tap('F3', 0.1); const beh = h.behaviour; const c = h.coins; const u = P.use(G.locker.x, G.locker.z, { near: 0.5, kind: 's231locker' }); P.wait(0.8); P.settle(); P.tap('F1', 0.1); return { go, atF3, beh, label: u.target?.label, kick: !!u.target?.kick, cup: !!game.flags.s231_cup, paid: h.coins - c }; }, HALL); s = await said();
// (CITADEL-POLISH-4: the staged save has no s231_hot, so the spurt's line opens again while he waits by it; the wait
//  then stood still in the talk and F3 went into it (no behaviour change in a talk), and E only looked. A player reads
//  the line first, then waits for the spurt's rest, as here; go/atF3/beh: how he got there and the state at F3)
check('STAGED the locker by Aggressive\'s kick (F3, then E "Kick"): open, 20 kashes (INPUT)', r.label === 'p_kick' && r.cup && r.paid === 20, { r, s });
// a save from before the chain, its crank already fitted (s231_fit, no s231_unlock): no chain, Turn offered
r = await ev(() => { const f = game.flags; for (const n of Object.keys(f)) if (n.startsWith('s231_')) delete f[n]; Object.assign(f, { s231_job: true, s231_crank: true, s231_fit: true }); game.story.sewers.applyFlags(); return { chained: game.rooms.sewer.s231.chained, items: game.story.items().map((i) => i.id), j: game.story.sewers.journal().map((l) => l.key) }; });
check('STAGED a save from before the chain, its crank fitted: no chain on the wheel, no key line in the journal, nothing in the pockets', !r.chained && !r.j.includes('s231_j_key') && !r.items.some((i) => i.startsWith('s231_')), r);
await ev(({ k, coins }) => { const f = game.flags; for (const n of Object.keys(f)) if (n.startsWith('s231_')) delete f[n]; Object.assign(f, k); game.story.sewers.applyFlags(); game.hero.coins = coins; }, keep);   // (the replay's 20 kashes taken back too)
await ev((G) => { P.go(G.foot.x0 + 0.65, G.jet.z - 1.0, { tol: 0.3, maxT: 20 }); P.settle(); const H = game.rooms.sewer.s231; let k = 0; while (!(H.jetPhase(game.time) === 'rest' && (game.time % 4.4) < 0.3) && k++ < 600) game.step(1 / 30); P.go(G.stairTop.x, G.stairTop.z, { tol: 0.4, maxT: 40 }); P.settle(); }, HALL);

// ---------------------------------------------------------------- 7. Save → Continue; a save on the footing loaded with the switch off
const all = await flags(); const cAll = (await st()).coins;
await ev(() => { P.settle(); game.save(false); });
await boot('continue');
r = await ev(() => ({ low: game.rooms.sewer?.s231?.low, items: game.story.items().map((i) => i.id), room: game.room?.id }));
f = await flags();
check('Save → Continue at the end: all of it kept (the water low, no quest item, flags equal)', JSON.stringify(f) === JSON.stringify(all) && r.low === true && !r.items.some((i) => i.startsWith('s231_')) && (await st()).coins === cAll, { r, f });
await view('a8-after-load');
// onto the footing and a save there (the pause menu's Save does the same: game.save)
r = await ev((G) => { const h = game.hero, at = () => [+(h.pos.x - game.room.center.x).toFixed(2), +(h.pos.z - game.room.center.z).toFixed(2), +h.pos.y.toFixed(2)]; const from = at(); const g1 = P.go(G.stairTop.x, G.stairTop.z, { tol: 0.4, maxT: 60 }).r; const p1 = at(); const g2 = P.go(G.stairTop.x + 0.9, G.stairTop.z - 0.8, { tol: 0.3, maxT: 20 }).r; const p2 = at(); let best = null; const lo = Math.min(G.foot.z0, G.foot.z1), hi = Math.max(G.foot.z0, G.foot.z1);   // (ROOMS-161: the footing's own floor, clear of the spurt, nearest the stair; was a fixed offset)
  for (let x = Math.min(G.foot.x0, G.foot.x1) + 0.3; x <= Math.max(G.foot.x0, G.foot.x1) - 0.3; x += 0.2) for (let z = lo + 0.3; z <= hi - 0.3; z += 0.2) {
    const gA = (px, pz) => game.physics.groundAt(px, pz, 0.5); if (Math.abs(z - G.jet.z) < 1.0 || [[0, 0], [0.5, 0], [-0.5, 0], [0, 0.5], [0, -0.5]].some(([ox, oz]) => gA(x + ox, z + oz) > -0.8)) continue; const d = Math.hypot(x - h.pos.x, z - h.pos.z); if (!best || d < best.d) best = { x, z, d }; }   // (clear of the stair's treads by his girth)
  const g3 = best ? P.go(best.x, best.z, { tol: 0.25, maxT: 20 }).r : 'no footing floor'; P.settle(); const sc = game.scene323, pre = { live: !!sc?.live, why: sc?.why, log: sc?.log?.slice(-3), rideSafe: game.rideSafe, snapX: +(game.snapshot().hero.x - game.room.center.x).toFixed(2), state: game.state, trans: !!game.trans }; game.save(false); return { y: +h.pos.y.toFixed(2), pre, how: { from, g1, p1, g2, p2, g3, end: at() } }; }, HALL);
check('a save made standing on the footing', r.y < -0.8, r);
const rawSave = await ev(() => localStorage.getItem('lba3_save_v1'));
await boot('continue');
S = await st();
if (!(S.y < -0.8)) S.saved = r.pre;
if (!(S.y < -0.8)) S.why = await ev((raw) => {   // (why not: the save's spot and each of the load's checks on it)
  const G = game; let sv = null; try { sv = JSON.parse(raw); } catch (e) { sv = { bad: String(raw).slice(0, 80) }; }
  const hh = sv?.hero || sv?.data?.hero || null, R = G.rooms.sewer, at = hh ? { x: hh.x, z: hh.z, a: 0, loadFloor: hh.floor?.y } : null;
  const near = at ? G.physics.near(at.x, at.z).filter((c) => c.enabled && c.top > (hh.floor?.y ?? 0) + 0.45 && G.physics._inside(c, at.x, at.z, 0.3)).map((c) => ({ x: +c.x.toFixed(2), z: +c.z.toFixed(2), top: +c.top.toFixed(2), bottom: c.bottom, stair: !!c.stair, type: c.type, in0: G.physics._inside(c, at.x, at.z, 0) })) : null;
  return { keys: sv ? Object.keys(sv).slice(0, 20) : null, hero: hh && { x: hh.x, z: hh.z, floor: hh.floor }, room: sv?.room, sane: at && (R.saneSpot?.(at) ?? null), onFloor: at && G.onRoomFloor(R, at), spotFloor: at && G.spotFloor(at), spawn: R.spawn, near, pos: [G.hero.pos.x, G.hero.pos.z], respawn: sv?.respawn, center: R.center && [R.center.x, R.center.z], bounds: R.bounds?.length };
}, rawSave);
check('loaded with the quest on: on the footing, standing', S.room === 'sewer' && S.y < -0.8 && S.y > -1.0 && S.state === 'play', S);
const hpOn0 = S.hp;
// death on the footing (no leaf left) → Retry: the last save again, the quest's state whole
const fl0 = await flags();
const died = await ev(() => { const h = game.hero; h.clovers = 0; h.damage(999, null); for (let i = 0; i < 80 && game.state !== 'gameover'; i++) game.step(0.1); return game.state; });
{
  const reloaded = page.waitForEvent('load', { timeout: 600000 });
  await page.click('#gameover [data-act="retry"]', { timeout: 120000 });
  await reloaded;
  await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing, null, { timeout: 600000 });
  await page.waitForFunction(() => window.game?.state === 'play', null, { timeout: 600000 }).catch(() => {});
  await ev(() => { game.testFreeze = true; });
  await page.addScriptTag({ path: HARNESS });
  await ev(() => { game.step(0.2); P.settle(); window._said = null; });
  await said();
}
S = await st();
check('death on the footing → Retry: back on the footing, playing, the quest\'s state as saved (no softlock)', died === 'gameover' && S.state === 'play' && S.room === 'sewer' && S.low === true && JSON.stringify(await flags()) === JSON.stringify(fl0), { died, S });
const hpOn = S.hp;
await boot('continue', false);
r = await ev(() => { const h = game.hero, hp0 = h.hp, ys = []; for (let i = 0; i < 150; i++) { game.step(1 / 30); if (i % 30 === 0) ys.push(+h.pos.y.toFixed(2)); } const R = game.room, sp = R?.spawn; return { room: R?.id, s231: !!R?.s231, ys, y: +h.pos.y.toFixed(2), lost: hp0 - h.hp, dead: h.dead, state: game.state, atSpawn: sp ? +Math.hypot(h.pos.x - sp.x, h.pos.z - sp.z).toFixed(2) : null }; });
check('the same save loaded with ?sewers231=old: nothing of the sluice; he falls once and comes back at the hall\'s entry, on his feet (no fall loop)', r.room === 'sewer' && !r.s231 && r.y >= 0 && r.y < 0.2 && hpOn - (await st()).hp <= 1 && !r.dead && r.state === 'play' && r.atSpawn < 1, { ...r, hpOn, hpNow: (await st()).hp });

// ---------------------------------------------------------------- 8. ?sewers231=old: the hall as before
await ev(() => { try { localStorage.clear(); } catch { /* none */ } });   // (a fresh profile for the new game, as section 0 had)
await boot('new', false);
await said();
await ev(() => { const s = game.room.searches[0]; P.use(s.x, s.z); const e = game.room.exits.find((x) => !x.room); P.through(e.x, e.z); });
r = await ev((H) => { let q = P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); for (let i = 0; i < 2 && !game.flags.sw_hatch; i++) { P.settle(); q = P.use(H.x, H.z, { near: 1.0, kind: 'swhatch' }); } P.go(H.x + 0.12, H.z + 0.1, { tol: 0.15 }); P.wait(0.2); P.tap('KeyE', 0.02); let k = 0; while (game.state !== 'cutscene' && k++ < 240) game.step(1 / 60); P.settle(); const R = game.rooms.sewer, V = game.rooms.sewervault; return { room: game.room?.id, s231: !!R.s231 || !!V.s231, targets: R.ballTargets.length, melee: typeof R.meleeHit, q: !!game.story.sewers.q, box: !!game.scene.getObjectByName('sewers231-keybox') }; }, HATCH);
check('?sewers231=old: the hall and the street have nothing of it (no R.s231, no ball target, no locker hit, no quest object, no key box)', r.room === 'sewer' && !r.s231 && r.targets === 0 && r.melee === 'undefined' && !r.q && !r.box, r);
await said();
r = await ev((G) => { P.use(G.valve.x, G.valve.z, { near: 0.9, kind: 'swvalve' }); P.talk('fosse'); return Object.keys(game.flags).filter((k) => k.startsWith('s231_')); }, HALL); s = await said();
check('?sewers231=old: the valve, then Fosse\'s quiet day and padlock as before, no job, no s231_ flag', r.length === 0 && has(s, /Quiet again/) && !has(s, /two little pirates/) && (await flags()).sw_works, { r, s });
await view('b1-hall-off');
await views('off');

const fails = done();
await browser.close();
process.exit(fails ? 1 : 0);
