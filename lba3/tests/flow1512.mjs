// FLOW-1512 (FLOW-613 wave 7, docs/lba-maturity/FLOW-613.md section 7): the late chapters' mechanical steps that had only
// the generic Hint (the open step, a star, no solution: the owner's rule G) get their own three tiers, and the last act's
// lock and cock show the knocks they wait out (rule A). Each case jumps to a chapter by its key with the flags of the
// step (as tests/closeup613w2.mjs does), enters the room, opens the journal as a player does (I, Tab), presses Space for
// the direction and the place, then clicks "Show solution", and reads the lines off the page.
//   W  chapter 6, the rope lift (story/passline.js): the trips (the gauge by the winch), the upper brake
//   L  chapter 8, the lane's culvert cock (story/laneline.js): the pipe not yet looked at, then the cock; the place marked
//   D  chapter 15 (the Shell), the deep installation (story/chapter3.js, answer.js): the diagram, the hoisted stair, her first answer,
//      the knocker, the valves, then the hall's relay (story/relays.js)
//   G  chapter 15, the galleries: the pillars, then the third heart by the mirror, then the hall's relay
//   C  chapter 16's last act (the Core) (story/answer.js): the branch's cock, the lock, the signal; the knocks seen: the cock jolts on
//      her two as on the shell's three, the lock's bar on every knock while it is the step
//   Z  chapter 3, Irsa's bench (story/zeelift.js): E at the crank opens the close-up with Crank picked, not the dial
// Run: SERVE=1 node tests/flow1512.mjs   (QS='&flow1512=old': the same states; the generic hint as before, no solution
// tier; the cock jolts on the shell's three only, the bar never)
// Automated runtime only (SwiftShader): staged states (flags set, chapters jumped to, rooms entered by G.enterRoom), the
// journal read off the page; nobody has played these states. SHOTS=1 writes the before/after frames to captures/flow-1512/.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const QS = process.env.QS || '';
const OLD = /flow1512=old/.test(QS);
const CAP = fileURLToPath(new URL('../captures/flow-1512/' + (OLD ? 'old/' : 'new/'), import.meta.url));
if (process.env.SHOTS) mkdirSync(CAP, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(1800000);
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
const ev = (f, a) => page.evaluate(f, a);
const pic = async (n) => { if (!process.env.SHOTS) return; await ev(() => game.renderer.render()); await page.screenshot({ path: CAP + n + '.jpg', type: 'jpeg', quality: 84, timeout: 180000 }); };
await open(page, '?nocine' + QS);
await page.click('[data-act="new"]');
if (await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
await page.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
await ev(() => {
  const G = game; G.testFreeze = true;
  window.U = {
    to(key, extra) {
      Object.assign(G.flags, { prologueDone: true, intro: true, hasBall: true, chapterKey: key, chapter: G.story.chapters.findIndex((c) => c.key === key) }, extra || {});
      G.hero.hasBall = true; G.story.applyFlags(); G.step(0.3); P.settle(); return G.story.cur?.key; },
    room(id) { G.enterRoom(id, null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); G.story.cur?.applyRooms?.(); G.step(0.2); P.settle(); G.updateObjective(); },
    run(s) { for (let i = 0; i < s * 20; i++) { G.step(0.05); if (G.state === 'dialog') P.settle(); } },
    // the hint as the journal holds it now (its keys), and its in-world mark
    hint() { const H = G.story.h613; H.sync(); const h = H.h; return h ? { id: h.id, dir: [].concat(h.dir)[0], place: [].concat(h.place ?? h.places ?? [null])[0], sol: h.sol == null ? null : [].concat(h.sol)[0], mark: h.mark ? [+h.mark.x.toFixed(2), +h.mark.z.toFixed(2)] : null } : null; },
    // the journal by I and Tab; Space for the direction and the place; "Show solution" clicked; its lines
    journal(keep) {
      const lines = () => [...document.querySelectorAll('#inventory .h613 li')].map((e) => e.textContent);
      P.settle(); P.tap('KeyI', 0.2); if (G.inventory.tab !== 'journal') P.tap('Tab', 0.2);
      const out = { open: G.state === 'inventory', btn0: document.querySelector('#inventory .h613-btn')?.textContent || '' };
      P.tap('Space', 0.2); out.l1 = lines(); P.tap('Space', 0.2); out.l2 = lines();
      const sb = document.querySelector('#inventory .h613-sol'); out.solBtn = !!sb; sb?.click(); out.l3 = lines();
      if (!keep) U.shut();
      return out;
    },
    shut() { if (G.state === 'inventory') P.tap('KeyI', 0.2); P.settle(); G.step(0.1); },
  };
  G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 10; i++) G.step(0.05);
});
const gen = (h) => !!h && /^gen:/.test(h.id) && h.sol == null;   // (the generic hint, no solution: the old side)

// ============================================================ W: chapter 6, the rope lift's winch and the upper brake
const W6 = { c6_started: true, c6_bridge: true, c6_lhar: true, c6_yorna: true, c6_heat: true, c6_thawed: true, c6_liftReady: true, ps_v: 1, ps_lamps: true, ps_read: true };
const w = await ev((F) => {
  const G = game, f = G.flags, r = { key: U.to('pass', F) };
  G.regions.ensure('hamalayi', 'test'); U.room('hamalayi'); r.room = G.room?.id;
  const L = G.rooms.hamalayi?.line; r.gauge = L?.gauge ? [+L.gauge.x.toFixed(2), +L.gauge.z.toFixed(2)] : null;
  r.trip = U.hint(); r.j = U.journal(true);
  return r;
}, W6);
await pic('0-ch06-winch-journal');
const w2 = await ev(() => {
  const G = game, f = G.flags; U.shut();
  Object.assign(f, { c6_sword: true, c6_rope: true, c6_trip1: true, ps_trip1: true, c6_trip2: true, ps_trip2: true, c6_up: true }); G.story.applyFlags(); G.step(0.2); P.settle(); G.updateObjective();
  return { brake: U.hint() };
});
if (!OLD) {
  check('W1 chapter 6, the first trip: its own Hint (the kick runs the drum back; the gauge by the winch, marked; board, wait for green, crank)',
    w.key === 'pass' && w.room === 'hamalayi' && w.trip?.id === 'ps:trip1' && JSON.stringify(w.trip.mark) === JSON.stringify(w.gauge) && /three kicks, then a rest/.test(w.j.l1.join(' ')) && w.j.l3.some((x) => /green, then crank/.test(x)), w);
  check('W2 up top: the upper brake (lock it)', w2.brake?.id === 'ps:brake' && w2.brake.sol === 'f1512_ps_brake_sol', w2);
} else check('W0 old: the trip and the brake have no solution tier (the generic hint)', gen(w.trip) && (!w2.brake || gen(w2.brake)) && !w.j.solBtn, { w, w2 });

// ============================================================ L: chapter 8, the lane's culvert cock
const LANE = { c8_started: true, c8_home: true, c8_gilbert: true, c8_fort: true, c8_depot: true, c8_mira: true, c8_pippa: true, c8_zoeStart: true, c8_relay: true, c8_zoeDone: true,
  ev_v: 1, ev_cart: true, ev_s: true, ev_r: true, ev_sched: true, ev_bram: true, ev_hedda: true, ev_landing: true };
const l = await ev((F) => {
  const G = game, r = { key: U.to('evacuation', F) };
  G.updateObjective(); r.head = document.querySelector('#objective b')?.textContent || '';
  r.out = U.hint(); r.j = U.journal();
  U.room('pumproom'); r.room = G.room?.id; r.inPipe = U.hint();
  G.flags.ev_seen = true; G.updateObjective(); r.inCock = U.hint(); r.j2 = U.journal(true);
  const c = G.regions.built('pumproom')?.pump?.culvert; r.culvert = c ? [+c.x.toFixed(2), +c.z.toFixed(2)] : null;
  return r;
}, LANE);
await pic('1-ch08-lane-cock-journal');
await ev(() => U.shut());
if (!OLD) {
  check('L1 the lane gate, outdoors: its own Hint (the float gate; the pump room by the square, marked; then look at the pipe and open its cock)',
    l.key === 'evacuation' && /water gate/.test(l.head) && l.out?.id === 'ev:pipe' && l.out.sol === 'f1512_ev_pipe_sol' && !!l.out.mark && /float gate/.test(l.j.l1.join(' ')) && /pump room by the square/.test(l.j.l2.join(' ')) && /Marked on your map/.test(l.j.l2.join(' ')) && l.j.solBtn && /Look at the pipe/.test(l.j.l3.join(' ')), l);
  check('L2 in the pump room, the pipe looked at: the cock, marked on the culvert, the solution "in the rest, right after the third kick"',
    l.room === 'pumproom' && l.inCock?.id === 'ev:cock' && JSON.stringify(l.inCock.mark) === JSON.stringify(l.culvert) && l.j2.l3.some((x) => /in the rest, right after the copper pipe's third kick/.test(x)), l);
} else check('L0 old: the generic hint, no solution tier', gen(l.out) && gen(l.inCock) && !l.j.solBtn, l);

// ============================================================ D: chapter 15 (the Shell), the deep installation
const d = await ev(() => {
  const G = game, f = G.flags, r = { key: U.to('shell', { c3_started: true, c3_deepSeen: true }) };
  U.room('c3deep'); r.room = G.room?.id; const D = G.rooms.c3deep;
  r.diag = U.hint();
  f.c3_diagram = true; G.updateObjective(); r.ladder = U.hint(); r.jl = U.journal();
  r.sw = D.ballSwitch ? [+D.ballSwitch.x.toFixed(2), +D.ballSwitch.z.toFixed(2)] : null;
  f.c3_ladder = true; G.story.cur.applyRooms(); G.updateObjective(); r.listen = U.hint();
  f.sh_knock = true; G.updateObjective(); r.knock = U.hint(); r.jk = U.journal();
  f.sh_reply = true; f.c3_valves = { B: true }; G.updateObjective(); r.valves = U.hint(); r.jv = U.journal(true);
  r.B = D.valves.find((v) => v.id === 'B'); r.B = r.B ? [+r.B.x.toFixed(2), +r.B.z.toFixed(2)] : null;
  return r;
});
await pic('3-ch15-valves-journal');
await ev(() => U.shut());
// the shutter cooled: the hall's relay (its far door waits for one) is the step left
const dr = await ev(() => { const G = game, f = G.flags; f.c3_cooled = true; G.updateObjective(); return { open: !!G.story._rl?.open?.('c3deep'), relay: U.hint(), j: U.journal() }; });
if (!OLD) {
  check('D1 the diagram unread: read it (marked)', d.room === 'c3deep' && d.diag?.id === 'c3:diagram' && d.diag.sol === 'f1512_c3_diag_sol' && !!d.diag.mark, d.diag);
  check('D2 the stair hoisted: the orange ring on the gantry, marked; the solution the ball at it', d.ladder?.id === 'c3:ladder' && JSON.stringify(d.ladder.mark) === JSON.stringify(d.sw) && d.jl.l3.some((x) => /orange ring/.test(x) && /magic ball/.test(x)), { h: d.ladder, j: d.jl, sw: d.sw });
  check('D3 the steam: watch the damper (her first answer); then the knocker: knock twice, then wait', d.listen?.id === 'sh:listen' && d.knock?.id === 'sh:knock' && d.jk.l3.some((x) => /knock twice/.test(x)), { l: d.listen, k: d.knock, j: d.jk });
  check('D5 cooled, no relay seeing both doors yet: the relay\'s own Hint, the bracket named only in the solution (no star)', dr.open && dr.relay?.id === 'c3:relay:c3deep' && !dr.relay.mark && dr.j.l3.some((x) => /catwalk's east post/.test(x)) && !dr.j.l2.some((x) => /east post/.test(x)), dr);
  check('D4 the valves (the drain found open): shut B first, then open A and C; the mark on B', d.valves?.id === 'c3:valves' && JSON.stringify(d.valves.mark) === JSON.stringify(d.B) && d.jv.l3.some((x) => /Shut valve B/.test(x) && /open A and C/.test(x)), { h: d.valves, j: d.jv, B: d.B });
} else {
  // (the old side's generic hint carries a solution only while a timed nudge's stuck condition holds: reported, not required)
  const hs = [d.diag, d.ladder, d.listen, d.knock, d.valves];
  hs.push(dr.relay);
  check('D0 old: the generic hint on every deep step (no step of its own)', hs.every((h) => !h || /^gen:/.test(h.id)),
    { ids: hs.map((h) => h && h.id.slice(0, 60)), sols: hs.map((h) => h && h.sol), solBtn: [d.jl.solBtn, d.jk.solBtn, d.jv.solBtn] });
}

// ============================================================ G: chapter 15, the galleries
const gl = await ev(() => {
  const G = game, f = G.flags, r = { key: U.to('shell', { c3_started: true, c3_deepSeen: true, c3_diagram: true, c3_ladder: true, c3_cooled: true, sh_knock: true, sh_reply: true, sh_held: true, c3_gallerySeen: true }) };
  U.room('c3gallery'); r.room = G.room?.id;
  r.p = U.hint();
  f.c3_pillar0 = true; f.c3_pillar1 = true; G.story.cur.applyRooms(); G.updateObjective(); r.m = U.hint(); r.j = U.journal(true);
  return r;
});
await pic('4-ch15-gallery-mirror-journal');
await ev(() => U.shut());
Object.assign(gl, await ev(() => { const G = game, f = G.flags; f.c3_pillar2 = true; G.story.cur.applyRooms(); G.updateObjective(); return { rlOpen: !!G.story._rl?.open?.('c3gallery'), relay: U.hint(), jr: U.journal() }; }));
if (!OLD) check('G1 the galleries: the pillars (a ball at a heart); with the two lit, the third by the mirror from the middle stone\'s plate',
  gl.room === 'c3gallery' && gl.p?.id === 'c3:pillars' && gl.m?.id === 'c3:mirror' && !!gl.m.mark && gl.j.l3.some((x) => /middle stone's plate/.test(x)), gl);
if (!OLD) check('G2 the stones up, no relay seeing both doors: the relay\'s Hint, the bracket by the old arch in the solution', gl.rlOpen && gl.relay?.id === 'c3:relay:c3gallery' && gl.jr.l3.some((x) => /by the old arch/.test(x)), { relay: gl.relay, jr: gl.jr });
else check('G0 old: the pillars\' step has the generic hint, no solution', gen(gl.p), gl);

// ============================================================ C: chapter 16's last act (the Core)
const c = await ev(() => {
  const G = game, f = G.flags;
  const r = { key: U.to('core', { c3_cooled: true, c3_sendell: true, c3_pylon0: true, c3_pylon1: true, c3_pylon2: true, c3_fight: true, c3_overload: true, c3_bleed: true, c3_coil: 3, c3_turned: true, co_go: true }) };
  U.room('c3core'); r.room = G.room?.id; const C = G.rooms.c3core, sh = G.story._sh;
  r.act = sh.act(); r.branch = U.hint(); r.jb = U.journal();
  // the knocks seen: one cycle (3.6 s) counted on the cock while it is the step, on the bar while the lock is
  let kicks = 0, slams = 0; const k0 = C.branch.kick.bind(C.branch), s0 = C.lock.slam.bind(C.lock);
  C.branch.kick = () => { kicks++; k0(); }; C.lock.slam = () => { slams++; s0(); };
  U.run(3.6 * 2); r.kicks = kicks / 2;
  f.co_branch = true; f.co_irsa = true; f.co_vesk = true; C.branch.set(true, true); C.lock.turn(true, true); G.updateObjective();
  slams = 0; U.run(3.6 * 2); r.slams = slams / 2; r.lock = U.hint(); r.jl = U.journal();
  C.branch.kick = k0; C.lock.slam = s0;
  return r;
});
await ev(() => U.journal(true));
await pic('5-ch16-lock-journal');
// the bar at a knock: he stands at the lock's grip; the bar's tilt read in the stillness (2.5 s into the round) and at a
// jolt's peak (0.125 s after her first knock, 1.25 s), stepping 0.05 s at a time; the frame taken at that peak (old: still)
const bar = await ev(() => {
  const G = game, C = G.rooms.c3core, sh = G.story._sh, g = C.lock.grip, h = G.hero; U.shut();
  h.pos.set(g.x + Math.sin(g.a) * 1.1, G.physics.groundAt(g.x, g.z), g.z + Math.cos(g.a) * 1.1); h.angle = g.a + Math.PI; h.reanchor = true;
  for (let i = 0; i < 30; i++) G.step(0.05);
  // the bar: the group about 0.42 m from the grip, near its height (underground.js, the central lock)
  let B = null, bd = 1e9; const wp = new G.hero.pos.constructor();
  const near = [];
  G.scene.traverse((o) => { if (!o.isGroup) return; o.getWorldPosition(wp); const d = Math.hypot(wp.x - g.x, wp.z - g.z); if (d < 0.9) near.push([+d.toFixed(2), +(wp.y - g.y).toFixed(2), o.children.length]); if (Math.abs(d - 0.42) < 0.1 && Math.abs(wp.y - g.y) < 0.5 && Math.abs(d - 0.42) < Math.abs(bd - 0.42)) { bd = d; B = o; } });   // (its height over the grip's: the room's floor, about 0.3 m)
  const to = (lo, hi) => { for (let i = 0; i < 200 && !(sh.phase() >= lo && sh.phase() < hi); i++) G.step(0.05); };
  to(2.45, 2.55); const rest = B ? B.rotation.x : null;
  to(1.355, 1.405); const peak = B ? B.rotation.x : null;
  return { found: !!B, near: B ? undefined : near.slice(0, 12), d: +bd.toFixed(2), rest: rest == null ? null : +rest.toFixed(3), peak: peak == null ? null : +peak.toFixed(3), at: +sh.phase().toFixed(3) };
});
await pic('6-ch16-lock-bar-at-knock');
const c2 = await ev(() => {
  const G = game, f = G.flags, C = G.rooms.c3core, r = {};
  let slams = 0; const s0 = C.lock.slam.bind(C.lock); C.lock.slam = () => { slams++; s0(); };
  f.co_lock = true; C.lock.lift(true, true); G.updateObjective(); slams = 0; U.run(3.6); r.slamsAfter = slams; r.signal = U.hint();
  C.lock.slam = s0;
  return r;
});
Object.assign(c, c2);
if (!OLD) {
  check('C1 the last act, the branch: its own Hint (the lane through the lock; the red cock under MILL LANE, marked; turn it in the quiet after three and two)',
    c.key === 'core' && c.room === 'c3core' && c.act && c.branch?.id === 'co:branch' && !!c.branch.mark && c.jb.l3.some((x) => /in the quiet, after the shell's three knocks and her two/.test(x)), c);
  check('C2 the cock jolts on all five knocks of a round (the shell\'s three and her two: a turn in either is kicked back)', c.kicks === 5, c.kicks);
  check('C3 the lock the step: its bar jolts with every knock (five a round), and never once it is lifted; its Hint: lift in the stillness after her two', c.slams === 5 && c.slamsAfter === 0 && c.lock?.id === 'co:lock' && c.jl.l3.some((x) => /stillness right after her two knocks/.test(x)), c);
  check('C5 the bar\'s jolt, measured: tilted at least 0.15 rad (of its 0.25 peak) 0.125 s after her knock, level in the stillness', bar.found && Math.abs(bar.peak - bar.rest) >= 0.15 && Math.abs(bar.rest) < 0.01, bar);
  check('C4 the signal: knock twice at the knocker (marked)', c.signal?.id === 'co:signal' && c.signal.sol === 'f1512_co_signal_sol' && !!c.signal.mark, c.signal);
} else {
  check('C0 old: the cock jolts on the shell\'s three only, the bar never; the generic hint, no solution', c.kicks === 3 && c.slams === 0 && gen(c.branch) && gen(c.lock), c);
  check('C5 old: the bar level at the same moment', bar.found && Math.abs(bar.peak - bar.rest) < 0.01, bar);
}
// ============================================================ Z: chapter 3, Irsa's bench: E at the crank opens the close-up with Crank picked
// (staged: the close-up opened by the thread's own call for the crank's prompt; one E pressed in it as a player would)
const z = await ev(() => {
  const G = game, r = { key: U.to('zeelich', { zt_irsa2: true }) };
  try { G.regions.ensure?.('zeelich', 'test'); } catch (e) { r.ensure = String(e); }
  const LT = G.story.cur.lift; r.dial0 = LT.dial;
  LT.benchCloseup(true); r.open = !!G.closeup613; r.opened = G.closeup613?.opened;
  P.cu(); P.cuClose(); U.run(4); r.dial1 = LT.dial; r.closed = !G.closeup613;
  return r;
});
if (!OLD) check('Z1 chapter 3, the bench: E at the crank opens the close-up with Crank picked; E there cranks (the dial stays)', z.key === 'zeelich' && z.open && z.opened === 1 && z.dial1 === z.dial0 && z.closed, z);
else check('Z0 old: opened at the crank, the dial is picked; E there turns the dial', z.open && z.opened === 0 && z.dial1 === (z.dial0 + 1) % 3, z);
check('no page errors', errs.length === 0, errs);
await browser.close();
done();
