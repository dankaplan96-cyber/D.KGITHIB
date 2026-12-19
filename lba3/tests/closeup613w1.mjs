// CLOSEUP-613 wave 1 (src/game/closeup613.js, src/game/closeup613w1.js; docs/lba-maturity/CLOSEUP-INVENTORY.he.md):
// chapters 1-6's small devices open the close-up. Each new one opened once and solved through it, by key taps through
// the game's input: chapter 3 Irsa's test bench (zeelift.js: dial, then Crank), chapter 3 the lamp room's dial 3 from
// the microphone (chapter2.js: before = the walk to dial 3 stuck by the lens, after = the close-up), chapter 2 the pump
// room's two cocks (pumpline.js), chapter 4 the dig's keypad (dig.js: a wrong try, then 4-1-7), chapter 5 the condenser
// hall's four valves (steam.js). Then ?closeup613w1=old: the same prompts open no close-up and work as before.
// One sheet of 1280x720 frames from the play camera: captures/closeup613w1/sheet.jpg (frames in the scratch folder).
// Run: SERVE=1 node tests/closeup613w1.mjs
// Automated runtime only (SwiftShader): staged state (chapter 3's flags, other chapters' devices called on their own
// story objects with their rooms entered by G.enterRoom), not a playthrough; no person's hands.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const CAP = fileURLToPath(new URL('../captures/closeup613w1/', import.meta.url));
const TMP = process.env.CU_TMP || '/tmp/closeup613w1/';
mkdirSync(CAP, { recursive: true }); mkdirSync(TMP, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 });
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
    const G = game, f = G.flags; G.testFreeze = true;
    // chapter 3, Zeelich: the cistern lift done, Irsa's bench waiting (zeelift.js); the parts, the key and the mills done
    Object.assign(f, { hasBall: true, prologueDone: true, intro: true, chapterKey: 'zeelich', chapter: 2, c2_started: true, zt_v: 1, zt_bell: true, zt_hook: true, zt_feed: true, zt_ride: true, zt_shove: true, zt_water: true, zt_irsa: true, zt_irsa2: true,
      c2_plan: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_mill_north: true, c2_mill_east: true, c2_mill_south: true });
    G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 10; i++) G.step(0.05);
    G.enterRoom('zeelich', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
    window.__said = []; const say0 = G.say.bind(G);
    G.say = (name, text, cb, sp, col) => { window.__said.push((Array.isArray(text) ? text.join(' ') : text)); return say0(name, text, cb, sp, col); };
    return { cur: G.story.cur.key, room: G.room?.id ?? 'zeelich', state: G.state };
  });
};
const st = () => ev(() => ({ state: game.state, dom: !!document.querySelector('#closeup613'), sel: game.closeup613?.sel ?? null }));

let s = await boot(page, '');
check('staged: chapter 3 in Zeelich, the bench waiting', s.cur === 'zeelich', s);

// ---- chapter 3: Irsa's test bench. E at the dial: the close-up; E twice: THREE AND REST; right: Crank; E: he cranks, Irsa
const b0 = await ev(() => {
  const G = game, C = G.story.cur, L = C.lift.L, h = G.hero;
  h.pos.set(L.crank.x + 0.7, G.physics.groundAt(L.crank.x + 0.7, L.crank.z), L.crank.z); h.reanchor = true; G.step(0.2);
  C.lift.interact({ kind: 'zt_dial' }); G.step(0.05);
  return { state: G.state, dial: C.lift.dial };
});
for (const k of ['KeyE', 'KeyE']) await ev((k) => P.tap(k, 0.15), k);
const b1 = await ev(() => ({ dial: game.story.cur.lift.dial, real: game.story.cur.lift.L.state.dial, state: game.state }));
await pic('bench', 'Ch3 Irsa bench: dial + Crank');
const b2 = await ev(() => { const G = game, C = G.story.cur; P.tap('ArrowRight', 0.15); const sel = G.closeup613?.sel; P.tap('KeyE', 0.2); const shut = G.state !== 'closeup';
  for (let i = 0; i < 80 && !G.flags.zt_bench; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); } P.settle(); return { sel, shut, bench: !!G.flags.zt_bench }; });
check('ch3 bench: the dial prompt opens the close-up', b0.state === 'closeup', b0);
check('ch3 bench: E twice sets THREE AND REST (the real dial too)', b1.dial === 2 && b1.real === 2 && b1.state === 'closeup', b1);
check('ch3 bench: Crank from the close-up: it closes, he cranks, the bench test is done (zt_bench)', b2.sel === 1 && b2.shut && b2.bench, b2);

// ---- chapter 3: the lamp room; dial 3. Before: the walk to it from the stair top (stuck by the lens). After: the
// microphone's close-up, dial 3 picked
const z = await ev(() => {
  const G = game, C = G.story.cur; C.startZoe(); for (let i = 0; i < 40; i++) G.step(0.1); P.settle(); for (let i = 0; i < 20; i++) G.step(0.1); P.settle();
  const R = G.room, h = G.hero, sp = R.spawn, d3 = R.searches.find((q) => q.id === 'dial3');
  h.pos.set(sp.x, G.physics.groundAt(sp.x, sp.z), sp.z); h.reanchor = true; G.step(0.1);
  const r = P.go(d3.x, d3.z, { tol: 0.5, maxT: 12 }); P.settle();
  return { room: R.id, r: r.r, off: +Math.hypot(h.pos.x - d3.x, h.pos.z - d3.z).toFixed(2) };
});
await pic('dial3-before', `Ch3 BEFORE: walk to dial 3 ${z.r}, ${z.off} m short`);
const m = await ev(() => { const G = game; G.story.interact({ kind: 'c2mic' }); G.step(0.05); P.tap('ArrowRight', 0.15); P.tap('ArrowRight', 0.15); return { state: G.state, sel: G.closeup613?.sel }; });
await pic('dial3-after', 'Ch3 AFTER: microphone close-up, dial 3 picked');
await ev(() => { P.tap('Escape', 0.2); P.settle(); });
check('ch3 lamp room: the microphone opens the three dials with dial 3 in reach (right, right)', z.room === 'lighttop' && m.state === 'closeup' && m.sel === 2, { z, m });

// ---- chapter 2: the pump room's two cocks. Either prompt opens both; right picks the lower (the houses); E: he turns it
const c = await ev(() => {
  const G = game, f = G.flags, line = G.story.chapters[1].line;
  Object.assign(f, { ct_v: 1, c1_water: true, ct_dry: true, ct_worker: true, ct_felt: true, ct_diagram: true });
  G.enterRoom('pumproom', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
  const U = line.R.pump, h = G.hero; h.pos.set(U.cocks.upper.x, h.pos.y, U.cocks.upper.z + 0.9); h.reanchor = true; G.step(0.2);
  line.interact({ kind: 'ct_cock', which: 'upper' }); G.step(0.05);
  return { room: G.room?.id, state: G.state, sel: G.closeup613?.sel };
});
await ev(() => P.tap('ArrowRight', 0.15));
await pic('cocks', 'Ch2 pump room: two cocks');
const c2 = await ev(() => { const G = game; const sel = G.closeup613?.sel; P.tap('KeyE', 0.2); const shut = G.state !== 'closeup';
  for (let i = 0; i < 60 && !G.flags.ct_bypass; i++) G.step(0.1); P.settle(); return { sel, shut, bypass: !!G.flags.ct_bypass, wrong: G.flags.ct_wrong || 0 }; });
check('ch2 pump room: a cock\'s prompt opens both cocks (upper picked first)', c.room === 'pumproom' && c.state === 'closeup' && c.sel === 0, c);
check('ch2 pump room: right picks the lower (the houses), E closes and he turns it: the bypass runs', c2.sel === 1 && c2.shut && c2.bypass && !c2.wrong, c2);

// ---- chapter 4: the dig's keypad. A wrong try (1-1-1): the red light and the word, the screen kept; then 4-1-7: open
const k = await ev(() => {
  const G = game, f = G.flags, dig = G.story.chapters.find((x) => x.key === 'dig');
  Object.assign(f, { c4_started: true, c4_ilka: true, c4_notebook: true });
  G.enterRoom('desert', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
  const gt = dig.D.dig.gate, h = G.hero; h.pos.set(gt.x + 1.2, G.physics.groundAt(gt.x + 1.2, gt.z), gt.z); h.reanchor = true; G.step(0.2);
  dig.interact({ kind: 'c4gate' }); G.step(0.05);
  const r = { state: G.state };
  P.tap('KeyE', 0.12); P.tap('KeyE', 0.12); P.tap('KeyE', 0.12);
  r.after = { state: G.state, tries: f.c4_codeTries || 0, open: !!f.c4_digOpen, cap: G.closeup613?.caption?.[1] ?? null };
  return r;
});
await pic('keypad', 'Ch4 dig keypad: a wrong try');
const k2 = await ev(() => { const G = game, f = G.flags; for (const key of ['ArrowRight', 'KeyE', 'ArrowLeft', 'KeyE', 'ArrowRight', 'ArrowRight', 'KeyE']) P.tap(key, 0.12);
  const shut = G.state !== 'closeup'; P.settle(); return { shut, open: !!f.c4_digOpen }; });
check('ch4 keypad: the gate prompt opens the keypad close-up', k.state === 'closeup', k);
check('ch4 keypad: 1-1-1 is wrong: the try counted, the word shown, the screen kept, the gate shut', k.after.state === 'closeup' && k.after.tries === 1 && !k.after.open && k.after.cap === 'c4_code_wrong', k.after);
check('ch4 keypad: 4-1-7 opens the dig (c4_digOpen), the close-up closes', k2.shut && k2.open, k2);

// ---- chapter 5: the condenser hall's four valves. 1 open, 3 open, 4 open (2 left shut): routed
const v = await ev(() => {
  const G = game, f = G.flags, sc = G.story.chapters.find((x) => x.key === 'steam');
  Object.assign(f, { c5_diagram: true });
  G.enterRoom('condB', null, true, true); for (let i = 0; i < 5; i++) G.step(0.1);
  G.enterRoom('condA', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
  for (const e of G.enemies) if (e.alive && e.group === 'condA') e.state = 'idle';
  const A = sc.A, v1 = A.valves.find((x) => x.id === 1), h = G.hero; h.pos.set(v1.x, h.pos.y, v1.z + 1.0); h.reanchor = true; G.step(0.2);
  sc.interact({ kind: 'c5valve', valve: v1 }); G.step(0.05);
  const r = { room: G.room?.id, state: G.state, sel: G.closeup613?.sel };
  P.tap('KeyE', 0.12); P.tap('ArrowRight', 0.12); P.tap('ArrowRight', 0.12); P.tap('KeyE', 0.12);
  r.mid = { open: A.valves.map((x) => !!x.open), state: G.state, routed: !!f.c5_routed };
  return r;
});
await pic('valves', 'Ch5 condenser hall: four valves');
const v2 = await ev(() => { const G = game, f = G.flags, A = G.story.chapters.find((x) => x.key === 'steam').A; P.tap('ArrowRight', 0.12); P.tap('KeyE', 0.15); const shut = G.state !== 'closeup'; P.settle();
  return { shut, routed: !!f.c5_routed, door: !!A.hangarDoor.isOpen, open: A.valves.map((x) => !!x.open) }; });
check('ch5 valves: a valve prompt opens all four (valve 1 picked)', v.room === 'condA' && v.state === 'closeup' && v.sel === 0, v);
check('ch5 valves: 1 and 3 opened from the close-up turn the real valves, the screen kept', v.mid.state === 'closeup' && !v.mid.routed && v.mid.open.filter(Boolean).length === 2, v.mid);
check('ch5 valves: 4 opened: routed, the close-up closes, the hangar door opens', v2.shut && v2.routed && v2.door, v2);
check('no page error', errs.length === 0, errs.slice(0, 3));

// ---- ?closeup613w1=old: the same prompts, no close-up
await page.close().catch(() => {});
const p2 = await page.context().newPage();
p2.on('pageerror', (e) => errs.push('old page: ' + String(e.message || e)));
s = await boot(p2, '&closeup613w1=old');
const o = await ev(() => {
  const G = game, C = G.story.cur, r = {};
  const L = C.lift.L, h = G.hero; h.pos.set(L.dial.x + 0.7, G.physics.groundAt(L.dial.x + 0.7, L.dial.z), L.dial.z); h.reanchor = true; G.step(0.2);
  C.lift.interact({ kind: 'zt_dial' }); for (let i = 0; i < 60 && !C.lift.dial; i++) G.step(0.1); r.bench = { state: G.state, dom: !!document.querySelector('#closeup613'), dial: C.lift.dial }; P.settle();
  const f = G.flags, dig = G.story.chapters.find((x) => x.key === 'dig');
  Object.assign(f, { c4_started: true, c4_ilka: true, c4_notebook: true });
  G.enterRoom('desert', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle();
  dig.interact({ kind: 'c4gate' }); G.step(0.05); r.keypad = { state: G.state, dom: !!document.querySelector('#closeup613') };
  return r;
});
check('old (closeup613w1=old): the bench dial turns at once, no close-up', !o.bench.dom && o.bench.state !== 'closeup' && o.bench.dial === 1, o.bench);
check('old: the dig keypad is the menu of three orders, no close-up', !o.keypad.dom && o.keypad.state !== 'closeup' && o.keypad.state === 'shop', o.keypad);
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
