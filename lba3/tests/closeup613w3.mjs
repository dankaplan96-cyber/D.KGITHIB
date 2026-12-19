// CLOSEUP-613 wave 3 (src/game/closeup613.js CLOSEUP_W3, src/game/closeup613w3.js; docs/lba-maturity/CLOSEUP-INVENTORY.he.md):
// chapters 8 and 14's multi-part devices open the close-up. Each opened from its own prompt's interact case and solved
// through it by key taps through the game's input, nothing said while it is open (every line is the screen's caption;
// window.__said stays empty until it closes):
//   ch8  the cistern (evacuation.js): the pump's prompt opens pump + lever (pump picked); the lever pulled dry (his line
//        as the caption, two rows at most, also in Hebrew), three strokes (the water a third each, "Full to the brim"),
//        the lever: the screen closes, the door opens and his line is said in play
//   ch14 the valve room (network.js): a wheel's prompt opens the four wheels I-IV and the three gauges; IV opened and
//        shut again, I, II, III open: every gauge on two, the screen closes, the station goes on in play
//   ch14 the lamp room: a dial's prompt opens the three dials; a wrong setting is Arthur's caption; sun, wave, star
//        closes the screen and the station goes on in play
// Then ?closeup613w3=old: the cistern's pump strokes at once, no close-up. The journal's Hint for each task is read
// before and after (hint613.js rows: c8:fort:*, c10:valves:set, c10:light:set).
// One sheet of 1280x720 frames: captures/closeup613w3/sheet.jpg (frames in CU_TMP).
// Run: SERVE=1 node tests/closeup613w3.mjs
// Automated runtime only (SwiftShader): staged state (flags set, chapters jumped to by their keys, rooms entered by
// G.enterRoom, the hero placed, each device's interact called as its prompt would), not a playthrough; no person's hands.
import { launch, open, checker } from './lib/boot.mjs';
import { mkdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
const { check, done } = checker({ info: 'always' });
const CAP = fileURLToPath(new URL('../captures/closeup613w3/', import.meta.url));
const TMP = process.env.CU_TMP || '/tmp/closeup613w3/';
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

const C8 = { c8_started: true, c8_home: true, c8_gilbert: true };
await boot(page, '');
await ev(async () => { window.__i18n = await import(new URL('src/game/i18n.js', document.baseURI).href); });

// ---- ch8: the fortress yard's cistern
const a = await ev((F) => {
  const G = game, key = U.to('evacuation', F), ch = G.story.cur, f = G.flags;
  if (G.room) { G.exitRoom?.(G.world.houses[0].door, true); G.step(0.3); }
  for (const e of G.enemies) if (e.alive) e.state = 'idle';
  const A = ch.pumpAt, h = G.hero; h.pos.set(A.x - 0.9, G.physics.groundAt(A.x - 0.9, A.z), A.z); h.reanchor = true; G.step(0.2); P.settle();
  const r = { key, hint0: G.story.h613?.current?.()?.id ?? null };
  window.__said.length = 0;
  ch.interact({ kind: 'c8pump' }); G.step(0.05);
  r.open = U.cu();
  U.keys(['ArrowRight', 'KeyE']); r.dry = { ...U.cu(), dry: !!f.c8_dry, fort: !!f.c8_fort, rows: G.closeup613?.capRows };
  window.__i18n.setLang('he'); G.step(0.05); r.heRows = G.closeup613?.capRows; window.__i18n.setLang('en'); G.step(0.05);
  return r;
}, C8);
await pic('c8-dry', 'Ch8 cistern: the lever pulled dry (caption)');
const a2 = await ev(() => {
  const G = game, f = G.flags, r = {};
  U.keys(['ArrowLeft', 'KeyE']); r.one = { ...U.cu(), pump: f.c8_pump };
  U.keys(['KeyE', 'KeyE']); r.full = { ...U.cu(), pump: f.c8_pump };
  r.hint = G.story.h613?.current?.()?.id ?? null;
  return r;
});
await pic('c8-full', 'Ch8 cistern: full, Now the lever');
const a3 = await ev(() => {
  const G = game, f = G.flags, r = {};
  U.keys(['KeyE']); r.brim = { ...U.cu(), pump: f.c8_pump };
  U.keys(['ArrowRight', 'KeyE']); r.pull = { ...U.cu(), fort: !!f.c8_fort };
  U.run(1); r.said = window.__said.slice(); P.settle(); U.run(0.5);
  r.hint = G.story.h613?.current?.()?.id ?? null;
  return r;
});
check('ch8 cistern: the pump prompt opens pump + lever (pump picked), nothing said', a.key === 'evacuation' && a.open.state === 'closeup' && a.open.dom && a.open.sel === 0 && a.open.said === 0, a);
check('ch8 cistern: the lever pulled dry: his line as the caption (c8_dry), the door shut, nothing said; the caption fits (two rows at most, en and he)', a.dry.cap === 'c8_lever_dry' && a.dry.dry && !a.dry.fort && a.dry.said === 0 && a.dry.state === 'closeup' && Array.isArray(a.dry.rows) && a.dry.rows.length <= 2 && a.dry.rows.every((w) => w < 0.95) && Array.isArray(a.heRows) && a.heRows.length <= 2 && a.heRows.every((w) => w < 0.95), { dry: a.dry, he: a.heRows });
check('ch8 cistern: a stroke fills a third (its count the caption); two more: full, "Full to the brim" as the caption; the Hint now "full"', a2.one.pump === 1 && a2.one.cap === 'c8_toast_pump' && a2.full.pump === 3 && a2.full.cap === 'c8_pump_full' && a2.full.said === 0 && a2.hint === 'c8:fort:full', a2);
check('ch8 cistern: a fourth stroke only spills (no change); the lever full: the screen closes, the door opens, his line said in play; the fortress Hint gone', a3.brim.cap === 'cuw3_c8_brim' && a3.brim.pump === 3 && a3.pull.state !== 'closeup' && a3.pull.fort && a3.said.some((s) => /drains with a roar/.test(s)) && !/^c8:fort/.test(a3.hint || ''), a3);

// ---- ch14: the valve room
const b = await ev(() => {
  const G = game, key = U.to('network', { c10_started: true, c10_miraAsk: true, nw_gauge: true }), ch = G.story.cur, f = G.flags;
  G.enterRoom('valves', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); ch.setupRoom?.(); U.run(0.5); P.settle();
  const V = ch.R.valves.valves, h = G.hero; h.pos.set(V[3].x, h.pos.y, V[3].z + 0.9); h.reanchor = true; G.step(0.2); P.settle();
  const r = { key, room: G.room?.id, hint0: G.story.h613?.current?.()?.id ?? null };
  window.__said.length = 0;
  ch.interact({ kind: 'c10valve', valve: V[3] }); G.step(0.05);
  r.open = U.cu();
  U.keys(['KeyE']); r.iv = { ...U.cu(), lv: ch.gaugeLevels().join(), set: { ...(f.c10_valveSet || {}) } };
  U.keys(['KeyE', 'ArrowRight', 'KeyE', 'ArrowRight', 'KeyE']); r.mid = { ...U.cu(), lv: ch.gaugeLevels().join() };
  return r;
});
await pic('c14-valves', 'Ch14 valve room: I and II open, gauges');
const b2 = await ev(() => {
  const G = game, f = G.flags, ch = G.story.cur, r = {};
  U.keys(['ArrowRight', 'KeyE']); r.done = { ...U.cu(), lv: ch.gaugeLevels().join() };
  for (let i = 0; i < 300 && !f.c10_valves; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  P.settle(); r.said = window.__said.slice(); r.valves = !!f.c10_valves; r.hint = G.story.h613?.current?.()?.id ?? null;
  return r;
});
check('ch14 valve room: a wheel prompt opens the four wheels (IV picked) with the three gauges; nothing said', b.room === 'valves' && b.open.state === 'closeup' && b.open.sel === 3 && b.open.said === 0 && b.hint0 === 'c10:valves:set', b);
check('ch14 valve room: IV opened (the needles move: 1,0,0) and shut again; I and II open: 1,2,1, the screen kept, nothing said', b.iv.lv === '1,0,0' && b.iv.state === 'closeup' && b.mid.lv === '1,2,1' && b.mid.state === 'closeup' && b.mid.said === 0, { iv: b.iv, mid: b.mid });
check('ch14 valve room: III opened: every gauge on two, the screen closes; the station goes on in play (c10_valves), its Hint gone', b2.done.state !== 'closeup' && b2.done.lv === '2,2,2' && b2.valves && b2.said.length > 0 && b2.hint !== 'c10:valves:set', b2);

// ---- ch14: the lamp room
const c = await ev(() => {
  const G = game, f = G.flags, ch = G.story.cur;
  G.exitRoom?.(G.world.houses[0].door, true); U.run(0.5); P.settle();
  Object.assign(f, { c10_zoeAsk: true, px612_ask: true });
  G.enterRoom('lighttop', null, true, true); for (let i = 0; i < 10; i++) G.step(0.1); P.settle(); ch.setupRoom?.(); U.run(0.5); P.settle();
  const s = ch.R.lighttop.searches.find((x) => x.id === 'dial1'), h = G.hero; h.pos.set(s.x, h.pos.y, s.z); h.reanchor = true; G.step(0.2); P.settle();
  const r = { room: G.room?.id, hint0: G.story.h613?.current?.()?.id ?? null, start: [...(f.c10_dials || ch.light.start)], code: ch.light.code };
  window.__said.length = 0;
  ch.interact({ kind: 'c10dial', i: 0 }); G.step(0.05);
  r.open = U.cu();
  U.keys(['KeyE']); r.one = { ...U.cu(), dials: [...f.c10_dials] };
  return r;
});
await pic('c14-dials', 'Ch14 lamp room: a wrong setting (Arthur)');
const c2 = await ev(() => {
  const G = game, f = G.flags, ch = G.story.cur, code = ch.light.code, r = {};
  for (let i = 0; i < 3; i++) { while (G.closeup613 && G.closeup613.sel !== i) U.keys(['ArrowRight']); for (let n = 0; n < 3 && G.closeup613 && f.c10_dials[i] !== code[i]; n++) U.keys(['KeyE']); }
  r.done = { ...U.cu(), dials: [...f.c10_dials] };
  for (let i = 0; i < 300 && !f.c10_light; i++) { G.step(0.1); if (G.state === 'dialog') P.settle(); }
  P.settle(); r.said = window.__said.slice(); r.light = !!f.c10_light; r.hint = G.story.h613?.current?.()?.id ?? null;
  return r;
});
check('ch14 lamp room: a dial prompt opens the three dials (1 picked); a wrong setting is Arthur\'s caption, the screen kept, nothing said', c.room === 'lighttop' && c.open.state === 'closeup' && c.open.sel === 0 && /^c10_ar_(close|wrong)$/.test(c.one.cap || '') && c.one.state === 'closeup' && c.one.said === 0 && c.hint0 === 'c10:light:set', c);
check('ch14 lamp room: sun, wave, star closes the screen; the station goes on in play (c10_light), its Hint gone', c2.done.state !== 'closeup' && c2.done.dials.join() === c.code.join() && c2.light && c2.said.length > 0 && c2.hint !== 'c10:light:set', c2);

// ---- ?closeup613w3=old: the same prompts, no close-up
await page.close().catch(() => {});
const p2 = await page.context().newPage();
p2.on('pageerror', (e) => errs.push('old page: ' + String(e.message || e)));
await boot(p2, '&closeup613w3=old');
const o = await ev((F) => {
  const G = game, r = {};
  U.to('evacuation', F); const ch = G.story.cur, f = G.flags;
  if (G.room) { G.exitRoom?.(G.world.houses[0].door, true); G.step(0.3); }
  const A = ch.pumpAt, h = G.hero; h.pos.set(A.x - 0.9, G.physics.groundAt(A.x - 0.9, A.z), A.z); h.reanchor = true; G.step(0.2); P.settle();
  ch.interact({ kind: 'c8pump' }); for (let i = 0; i < 20 && !f.c8_pump; i++) G.step(0.1); r.pump = { ...U.cu(), n: f.c8_pump || 0 }; P.settle();
  ch.interact({ kind: 'c8lever' }); for (let i = 0; i < 20 && !f.c8_dry; i++) G.step(0.1); r.lever = { ...U.cu(), dry: !!f.c8_dry, fort: !!f.c8_fort }; P.settle();
  return r;
}, C8);
check('old (closeup613w3=old): the pump strokes at once, no close-up', !o.pump.dom && o.pump.state !== 'closeup' && o.pump.n === 1, o.pump);
check('old: the lever pulls at once (dry: c8_dry), no close-up', !o.lever.dom && o.lever.state !== 'closeup' && o.lever.dry && !o.lever.fort, o.lever);
check('no page error', !errs.length, errs.slice(0, 3));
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
