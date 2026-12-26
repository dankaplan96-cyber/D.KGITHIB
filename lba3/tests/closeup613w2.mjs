// CLOSEUP-613 wave 2 (src/game/closeup613.js CLOSEUP_W2, src/game/closeup613w2.js; docs/lba-maturity/CLOSEUP-INVENTORY.he.md):
// chapters 10, 15, 16 and 17's multi-part devices open the close-up. Each new one opened from its own prompt's interact
// case and solved through it by key taps through the game's input, nothing said while it is open (every line is the
// screen's caption; window.__said stays empty until it closes):
//   ch10 the shelter's branch (throttle.js): feed shut, "Fit the B-7" from the screen, band before the feed is open
//        (refused), feed open (Gilbert's caption), band down to green: closes, Gilbert says it in play
//   ch15 the deep installation's valves (chapter3.js): A opened from the floor; C refused from the floor (on the catwalk);
//        then from the catwalk C opened: the circuit right, the screen closes, the shutter's lock lets go
//   ch16 the LIGHTHOUSE box (relays.js): a wrong order (Zoé's caption, the screen kept), then sun, wave, star: fed
//   ch16 the MAINS box: the wheel to between the marks, "Let it settle" (offered, not picked): fed in play
//   ch17 the junction (ch17heat.js): the vent shut (dammed: the caption), the harbour line opened: closes, on its way
// Then ?closeup613w2=old: the branch's feed and the deep valve turn at once, no close-up.
// One sheet of 1280x720 frames: captures/closeup613w2/sheet.jpg (frames in CU_TMP).
// Run: SERVE=1 node tests/closeup613w2.mjs
// Automated runtime only (SwiftShader): staged state (flags set, chapters jumped to by their keys, rooms entered by
// G.enterRoom, the hero placed, each device's interact called as its prompt would), not a playthrough; no person's hands.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const CAP = fileURLToPath(new URL('../captures/closeup613w2/', import.meta.url));
const TMP = process.env.CU_TMP || '/tmp/closeup613w2/';
mkdirSync(CAP, { recursive: true }); mkdirSync(TMP, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
page.setDefaultTimeout(1800000);
const errs = []; page.on('pageerror', (e) => errs.push(String(e.message || e)));
let pg = page;
const ev = (f, a) => pg.evaluate(f, a);
const frames = [];
const pic = async (n, label) => { await ev(() => { game.renderer.render(); }); await pg.screenshot({ path: TMP + n + '.jpg', type: 'jpeg', quality: 84, timeout: 180000 }); frames.push([TMP + n + '.jpg', label]); };
const boot = async (p, qs) => {
  pg = p;
  await open(p, '?nocine' + qs);
  await p.click('[data-act="new"]');
  if (await p.evaluate(() => game.screen === 'confirmnew')) await p.click('#confirmnew [data-act="newyes"]');
  await p.waitForFunction(() => game.state === 'play' && game.room?.id === 'house', null, { timeout: 600000 });
  return ev(() => {
    const G = game; G.testFreeze = true;
    window.__said = []; const say0 = G.say.bind(G);
    G.say = (name, text, cb, sp, col) => { window.__said.push((Array.isArray(text) ? text.join(' ') : text)); return say0(name, text, cb, sp, col); };
    // helpers: a key tapped (the game's input), the close-up's state, a chapter jumped to by its key
    window.U = {
      keys(ks) { for (const k of ks) P.tap(k, 0.12); },
      cu() { const C = G.closeup613; return { state: G.state, dom: !!document.querySelector('#closeup613'), sel: C?.sel ?? null, cap: C?.caption?.[1] ?? null, said: window.__said.length }; },
      to(key, extra) { Object.assign(G.flags, { prologueDone: true, intro: true, chapterKey: key, chapter: G.story.chapters.findIndex((c) => c.key === key) }, extra || {}); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.3); P.settle(); return G.story.cur.key; },
      run(s) { for (let i = 0; i < s * 10; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); } },
    };
    G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 10; i++) G.step(0.05);
    return { state: G.state };
  });
};
const TH = { og_started: true, og_home: true, og_arrived: true, og_room: true, og_bleed: 3, og_steady: true, og_thanks: true,
  th_zoeGo: true, th_met: true, th_reg: true, th_cA: true, th_cC: true, th_cB: 2, th_b7: true, th_zoeDone: true };

await boot(page, '');

// ---- ch10: the shelter's branch
const a = await ev((F) => {
  const G = game, key = U.to('throttle', F), ch = G.story.cur;
  ch.ensureBranch(); ch.showBranch();
  const p = ch.front(), h = G.hero; h.pos.set(p.x, G.physics.groundAt(p.x, p.z), p.z); h.reanchor = true; G.step(0.2); P.settle();
  window.__said.length = 0;
  ch.interact({ kind: 'thfeed' }); G.step(0.05);
  const r = { key, branch: !!ch.branch, open: U.cu() };
  U.keys(['KeyE']); r.shut = { ...U.cu(), feedShut: !!G.flags.th_feedShut };
  return r;
}, TH);
await pic('branch', 'Ch10 branch: feed shut, Fit the B-7 offered');
const a2 = await ev(() => {
  const G = game, f = G.flags, ch = G.story.cur, r = {};
  U.keys(['KeyE']); r.fitClose = U.cu(); for (let i = 0; i < 40 && !f.th_fitted; i++) G.step(0.1); P.settle(); r.fitted = !!f.th_fitted;
  ch.interact({ kind: 'thfeed' }); G.step(0.05);
  U.keys(['ArrowRight', 'KeyE']); r.wait = U.cu();
  U.keys(['ArrowLeft', 'KeyE']); r.open = { ...U.cu(), feedShut: !!f.th_feedShut };
  U.keys(['ArrowRight', 'KeyE']); r.less = { ...U.cu(), band: f.th_band };
  U.keys(['KeyE']); r.right = { ...U.cu(), band: f.th_band, set: !!f.th_set };
  U.run(1); r.said = window.__said.slice(); P.settle();
  return r;
});
check('ch10 branch: the feed prompt opens the close-up (feed picked)', a.key === 'throttle' && a.branch && a.open.state === 'closeup' && a.open.dom && a.open.sel === 0, a);
check('ch10 branch: E shuts the feed; "Fit the B-7" comes forward; nothing said', a.shut.feedShut && a.shut.state === 'closeup' && a.shut.sel === 2 && a.shut.said === 0, a.shut);
check('ch10 branch: E on Fit closes the screen and he fits the B-7', a2.fitClose.state !== 'closeup' && a2.fitted, a2);
check('ch10 branch: the band before the feed is open is refused (caption), the feed opened shows Gilbert\'s word as the caption; nothing said', a2.wait.cap === 'cuw2_th_wait' && a2.open.cap === 'th_gil_joint' && !a2.open.feedShut && a2.open.state === 'closeup' && a2.less.cap === 'th_gil_less' && a2.less.said === 0, a2);
check('ch10 branch: the band on green closes the screen (th_set) and Gilbert says it in play', a2.right.state !== 'closeup' && a2.right.band === 3 && a2.right.set && a2.said.some((s) => /Water, and no bang/.test(s)), a2.right);

// ---- ch15: the deep installation's three cooling valves
const b = await ev(() => {
  const G = game, key = U.to('shell', { c3_deepSeen: true, c3_diagram: true, c3_valves: {} }), ch = G.story.cur;
  G.enterRoom('c3deep', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); ch.applyRooms?.(); U.run(0.5);
  for (const e of G.enemies) if (e.alive) e.state = 'idle';
  const D = G.room, vs = D.valves, A = vs.find((v) => v.id === 'A'), h = G.hero;
  h.pos.set(A.x + 1.0, 0, A.z + 0.6); h.reanchor = true; G.step(0.2); P.settle();
  window.__said.length = 0;
  ch.interact({ kind: 'c3valve', valve: A }); G.step(0.05);
  const r = { key, room: D.id, open: U.cu() };
  U.keys(['KeyE']); r.a = { ...U.cu(), A: !!A.open };
  U.keys(['ArrowRight', 'ArrowRight', 'KeyE']); r.c = { ...U.cu(), C: !!vs.find((v) => v.id === 'C').open };
  return r;
});
await pic('valves', 'Ch15 cooling valves: C refused from the floor');
const b2 = await ev(() => {
  const G = game, ch = G.story.cur, vs = G.room.valves, C = vs.find((v) => v.id === 'C'), h = G.hero, r = {};
  U.keys(['Escape']); r.esc = U.cu();
  h.pos.set(C.x, C.y, C.z + 0.8); h.reanchor = true; G.step(0.1);
  ch.interact({ kind: 'c3valve', valve: C }); G.step(0.05); r.open = U.cu();
  U.keys(['KeyE']); r.done = { ...U.cu(), cooled: !!G.flags.c3_cooled };
  U.run(1); r.said = window.__said.slice(); P.settle();
  return r;
});
check('ch15 valves: a valve prompt opens all three (A picked); E opens A (the toast as caption), nothing said', b.room === 'c3deep' && b.open.state === 'closeup' && b.open.sel === 0 && b.a.A && b.a.cap === 'c3_toast_valve_open' && b.a.said === 0, b);
check('ch15 valves: C from the floor is refused ("up on the catwalk"), still shut', b.c.cap === 'cuw2_c3_up' && !b.c.C && b.c.state === 'closeup', b.c);
check('ch15 valves: from the catwalk C opens: the circuit right, the screen closes, the shutter lets go (c3_cooled, said in play)', b2.esc.state !== 'closeup' && b2.open.sel === 2 && b2.done.state !== 'closeup' && b2.done.cooled && b2.said.some((s) => /lock lets go/.test(s)), b2);

// ---- ch16: the LIGHTHOUSE box, then the MAINS box
const c = await ev(() => {
  const G = game, key = U.to('core', { c3_cooled: true, px612_dial: true }), ch = G.story.cur, fd = G.story._fd;
  G.enterRoom('c3core', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); ch.applyRooms?.(); U.run(0.5);
  G.flags.c3_fight = true; fd.ensure(); fd.prime(0); U.run(1); P.settle();
  const B = fd.boxes[0], q = B.dialFront[0], h = G.hero; h.pos.set(q.x, h.pos.y, q.z); h.reanchor = true; G.step(0.1);
  window.__said.length = 0;
  fd.interact({ kind: 'fd_dial', j: 0 }); G.step(0.05);
  const r = { key, live: fd.live(), open: U.cu() };
  U.keys(['KeyE', 'ArrowRight', 'KeyE', 'ArrowRight', 'KeyE']); r.wrong = { ...U.cu(), dials: fd.box[0].dials.join() };
  return r;
});
await pic('lighthouse', 'Ch16 LIGHTHOUSE box: a wrong order');
const c2 = await ev(() => {
  const G = game, fd = G.story._fd, r = {};
  U.keys(['ArrowLeft', 'ArrowLeft', 'KeyE', 'ArrowRight', 'KeyE', 'ArrowRight', 'KeyE']); r.right = { ...U.cu(), dials: fd.box[0].dials.join() };
  U.run(3); r.fed = G.flags.dx_feed_light ?? null; P.settle(); U.run(1); P.settle();
  fd.prime(1); U.run(1); P.settle();
  const B = fd.boxes[1], h = G.hero; h.pos.set(B.wheelAt.x, h.pos.y, B.wheelAt.z); h.reanchor = true; G.step(0.1);
  window.__said.length = 0;
  fd.interact({ kind: 'fd_wheel' }); G.step(0.05); r.mopen = U.cu();
  U.keys(['KeyE', 'KeyE', 'KeyE', 'KeyE']); r.mid = { ...U.cu(), p: +fd.box[1].p.toFixed(2) };
  return r;
});
await pic('mains', 'Ch16 MAINS box: between the marks, Let it settle offered');
const c3 = await ev(() => {
  const G = game, fd = G.story._fd, r = {};
  U.keys(['ArrowRight', 'KeyE']); r.close = U.cu();
  U.run(3); r.fed = G.flags.dx_feed_mains ?? null; P.settle();
  return r;
});
check('ch16 LIGHTHOUSE: the dial prompt opens the three dials; a wrong order is Zoé\'s caption, the screen kept, nothing said', c.key === 'core' && c.live && c.open.state === 'closeup' && c.open.sel === 0 && c.wrong.state === 'closeup' && c.wrong.cap === 'fd_zoe_wrong_612' && c.wrong.said === 0, c);
check('ch16 LIGHTHOUSE: sun, wave, star closes the screen; the pylon is fed in play', c2.right.state !== 'closeup' && c2.right.dials === '0,1,2' && c2.fed === true, c2.right);
check('ch16 MAINS: the wheel prompt opens gauge + wheel (wheel picked); four turns bring the needle between the marks, the screen kept, nothing said', c2.mopen.state === 'closeup' && c2.mopen.sel === 1 && c2.mid.state === 'closeup' && c2.mid.p >= 0.5 && c2.mid.p <= 0.7 && c2.mid.sel === 1 && c2.mid.said === 0, c2);
check('ch16 MAINS: "Let it settle" (right, E) closes the screen; the needle settles in play and the pylon is fed', c3.close.state !== 'closeup' && c3.fed === true, c3);

// ---- ch17: the junction's two wheels
const BASE17 = { chapter: 16, c3_turned: true, c3_done: true, ep_dinner: true, ep_free: true,
  c17_flare: true, c17_morning: true, c17_letter: true, c17_arrived: true, c17_council_open: true, c17_heat: 2, c17_h1: true, c17_cat: 1 };
const d = await ev(async (F) => {
  const G = game, key = U.to('home', F);
  G.regions.ensure('p68', 'closeup613w2');
  for (let i = 0; i < 900 && !G.regions.built('p68'); i++) await new Promise((r) => setTimeout(r, 200));
  const H = G.story.chapters.find((x) => x.key === 'home').c17.heat, S = H.L?.sites;
  if (!S) return { key, built: !!G.regions.built('p68'), on: H.on() };
  G.enterRoom('p68', { x: S.vent.x, z: S.vent.z + 0.8, a: Math.PI }, true, true); for (let i = 0; i < 20; i++) G.step(0.05); P.settle(); H.apply(true);
  window.__said.length = 0;
  H.interact({ kind: 'c17h_vent' }); G.step(0.05);
  const r = { key, on: H.on(), open: U.cu() };
  U.keys(['KeyE']); r.dam = { ...U.cu(), hv: G.flags.c17_hv };
  return r;
}, BASE17);
await pic('junction', 'Ch17 junction: vent shut, dammed');
const d2 = await ev(() => {
  const G = game, H = G.story.chapters.find((x) => x.key === 'home').c17.heat, r = {};
  U.keys(['ArrowRight', 'KeyE']); r.ok = { ...U.cu(), hv: G.flags.c17_hv, step: G.flags.c17_heat };
  U.run(1); r.said = window.__said.slice(); P.settle();
  return r;
});
check('ch17 junction: the vent wheel prompt opens both wheels (vent picked); shut, dammed: the caption, nothing said', d.on && d.open?.state === 'closeup' && d.open.sel === 0 && d.dam.hv === 0 && d.dam.cap === 'c17_ht_dam' && d.dam.said === 0 && d.dam.state === 'closeup', d);
check('ch17 junction: the harbour line opened: the screen closes, the step moves on to 3, the line said in play', d2.ok.state !== 'closeup' && d2.ok.hv === 2 && d2.ok.step === 3 && d2.said.some((s) => /goes where it's wanted/.test(s)), d2);
check('no page error', errs.length === 0, errs.slice(0, 3));

// ---- ?closeup613w2=old: the same prompts, no close-up
await page.close().catch(() => {});
const p2 = await page.context().newPage();
p2.on('pageerror', (e) => errs.push('old page: ' + String(e.message || e)));
await boot(p2, '&closeup613w2=old');
const o = await ev((F) => {
  const G = game, r = {};
  U.to('throttle', F); const ch = G.story.cur; ch.ensureBranch(); ch.showBranch();
  const p = ch.front(), h = G.hero; h.pos.set(p.x, G.physics.groundAt(p.x, p.z), p.z); h.reanchor = true; G.step(0.2); P.settle();
  ch.interact({ kind: 'thfeed' }); for (let i = 0; i < 20 && !G.flags.th_feedShut; i++) G.step(0.1); r.feed = { ...U.cu(), shut: !!G.flags.th_feedShut }; P.settle();
  U.to('shell', { c3_deepSeen: true, c3_diagram: true, c3_valves: {} }); const c3 = G.story.cur;
  G.enterRoom('c3deep', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
  const A = G.room.valves.find((v) => v.id === 'A'); h.pos.set(A.x + 1.0, 0, A.z + 0.6); h.reanchor = true; G.step(0.2);
  c3.interact({ kind: 'c3valve', valve: A }); for (let i = 0; i < 20 && !A.open; i++) G.step(0.1); r.valve = { ...U.cu(), A: !!A.open };
  return r;
}, TH);
check('old (closeup613w2=old): the branch feed turns at once, no close-up', !o.feed.dom && o.feed.state !== 'closeup' && o.feed.shut, o.feed);
check('old: the deep valve A turns at once, no close-up', !o.valve.dom && o.valve.state !== 'closeup' && o.valve.A, o.valve);
check('no page error on the old page', !errs.some((e) => /^old page/.test(e)), errs.slice(0, 3));
await browser.close();

// the sheet: the frames tiled 3 across, labelled (python3 + PIL)
try {
  execFileSync('python3', ['-I', '-c', `
import sys, json
from PIL import Image, ImageDraw, ImageFont
fr = json.loads(sys.argv[1]); cols = 3; w, h = 640, 360; rows = (len(fr) + cols - 1) // cols
sh = Image.new('RGB', (cols * w, rows * (h + 34)), (20, 20, 24)); d = ImageDraw.Draw(sh)
try: font = ImageFont.truetype('DejaVuSans-Bold.ttf', 20)
except Exception: font = ImageFont.load_default()
for i, (p, label) in enumerate(fr):
    im = Image.open(p).convert('RGB').resize((w, h)); x, y = (i % cols) * w, (i // cols) * (h + 34)
    sh.paste(im, (x, y + 34)); d.text((x + 8, y + 6), label, fill=(255, 207, 74), font=font)
sh.save(sys.argv[2], quality=82)
`, JSON.stringify(frames), CAP + 'sheet.jpg'], { stdio: 'inherit' });
  console.log('sheet: ' + CAP + 'sheet.jpg (' + frames.length + ' frames of 1280x720, shown at half size)');
} catch (e) { console.log('sheet not written: ' + e.message); }
done();
