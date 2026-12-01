// TITLE-MUSIC (P156, the user on the itch.io pilot, 28.11: "the title screen's music starts late"). The game runs as itch.io
// runs it: inside a page's frame, the browser asking for a key or click before sound (--autoplay-policy=user-gesture-required),
// the "Run game" click made on the page round the frame (it does not count for the game). src/engine/music.js
// prefetchTitleMusic / Music.preload, src/main.js (the prefetch at the page's start, the decode before the title, the frame's
// focus at the title).
//   A  the title's track and the manifest are the first music asked for, and asked for before the baked geometry and the
//      cast's models
//   B  when the title shows, its track is decoded (ready); the AudioContext is held (suspended) until a key or click in the
//      game — the click on the page round the frame does not start it (else this test proves nothing)
//   C  the first key (the frame has the focus at the title: no click into it first): the context runs at once and the title
//      track is heard within half a second (its first start fades in over 0.25 s, not an area's 2.6 s)
//   D  the track's file held back until after the title and the first key (a slow CDN): the title shows without it, and the
//      music starts as soon as the bytes arrive, the key already pressed. MUSIC-274: that first input is a finger's tap on a
//      touch screen (by the HTML rule a touch's down does not count for sound, its lift does). Headless Chromium started the
//      sound on the tap with ?music274=old too (2.12: PASS both ways): a coverage check, not a proof of the change;
//      MUSIC274=old runs the page with ?music274=old
// Env: SERVE=1 as the other suites. Automated runtime only (SwiftShader, headless Chromium): nothing here is listened to.
//   MUSIC208=1 (or =old): the page opened with ?music208=1 (=old); with =1 the title's track is its "mysterious" variant
//   (main_theme_m.mp3, docs/lba-maturity/MUSIC-208.md) and checks A-D hold for that file; E (every run): with the switch
//   off or =old no variant file is asked for, and with it on the original title file is not asked for and the manifest's
//   title entry is the variant's.
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { serveLocal } from './lib/serve.mjs';
import { watch, checker, URL0 } from './lib/boot.mjs';
const { check, done } = checker({ info: 'always' });
const ORIGIN = new URL(URL0).origin;
// (the page round the game is of another origin, as itch.io's (itch.io round html-classic.itch.zone): the click on it is not
//  the game's — a frame of the same origin shares it, and the sound started unasked)
const WRAP = 'http://wrapper.test';
const M208 = process.env.MUSIC208 || '';                              // (MUSIC-208: '', '1' or 'old')
const ON208 = M208 !== 'old';   // (the variants the default since 30.11: no switch = on)
const TITLE_FILE = ON208 ? 'main_theme_m.mp3' : 'main_theme.mp3';
const TITLE_RE = ON208 ? /main_theme_m\.mp3/ : /main_theme\.mp3/;
const M274 = process.env.MUSIC274 || '';                              // (MUSIC-274: '' or 'old')
const GAME_Q = '?nocine' + (M208 ? '&music208=' + M208 : '') + (M274 ? '&music274=' + M274 : '');

async function run({ holdMp3 = 0, tap = false } = {}) {
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=user-gesture-required'] });
  const context = await browser.newContext({ viewport: { width: 1000, height: 600 }, hasTouch: tap });
  if (process.env.SERVE) await serveLocal(context);
  const reqs = [], t0 = Date.now();
  let mp3At = null, release = null;
  const held = new Promise((r) => { release = r; });
  // the page round the frame, as itch.io's: a "Run game" button that puts the game's frame in (no autoplay delegated)
  await context.route(WRAP + '/__itch.html', (r) => r.fulfill({ status: 200, headers: { 'content-type': 'text/html' }, body:
    '<!doctype html><html><body style="margin:0;background:#222"><button id="run" style="font-size:24px">Run game</button><div id="slot"></div>' +
    '<script>document.getElementById("run").onclick=()=>{const f=document.createElement("iframe");f.id="game";f.src="'+ORIGIN+'/index.html'+GAME_Q+'";f.style.cssText="width:960px;height:540px;border:0";document.getElementById("slot").appendChild(f);document.getElementById("run").remove();};</script></body></html>' }));
  if (holdMp3) await context.route(ORIGIN + '/assets/music/' + TITLE_FILE, async (r) => { await held; mp3At = Date.now() - t0; await r.fallback(); });
  const page = await context.newPage();
  watch(page);
  page.on('request', (q) => { const u = q.url(); if (u.startsWith(ORIGIN)) reqs.push({ t: Date.now() - t0, u: u.slice(ORIGIN.length) }); });
  await page.goto(WRAP + '/__itch.html');
  await page.click('#run');   // (outside the game's frame)
  const fh = await page.waitForSelector('#game'); const frame = await fh.contentFrame();
  await frame.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden') && !window.game.preparing && game.screen === 'title', null, { timeout: 400000 });
  const titleAt = Date.now() - t0;
  const atTitle = await frame.evaluate(() => { const M = game.audio.music; return { ready: !!M.buffers.get('main_theme')?.buf, loadFlag: game.loadTimes.titleMusic, ctx: game.audio.ctx?.state || 'none', preMs: M.preloadMs ?? null, focus: document.hasFocus(), titleFile: M.manifest?.tracks?.main_theme?.file || null, on208: !!window.LBA_MUSIC208,
    files: Object.fromEntries(['main_theme', 'village', 'island', 'desert_isle', 'zeelich'].map((k) => [k, M.manifest?.tracks?.[k]?.file || null])) }; });
  await page.waitForTimeout(600);
  const before = await frame.evaluate(() => game.audio.ctx?.state || 'none');
  // the first key, at the keyboard (no click into the frame first); or (tap) MUSIC-274: a finger's tap on the screen, in
  // the frame's empty top corner (a touch's down does not count for sound in a browser: its lift does)
  const k0 = Date.now() - t0;
  if (tap) { const b = await fh.boundingBox(); await page.touchscreen.tap(b.x + 12, b.y + 12); }
  else await page.keyboard.press('ArrowDown');
  if (holdMp3) setTimeout(() => release(), holdMp3);   // (the track's bytes let through a while after the key)
  const after = await frame.evaluate(async (hold) => {
    const A = game.audio, M = A.music, t = performance.now(), out = { ctx: [], gain: [] };
    for (let i = 0; i < (hold ? 160 : 12); i++) {
      await new Promise((r) => setTimeout(r, 100));
      const v = M.voices.find((x) => x.name === 'main_theme');
      out.ctx.push(A.ctx?.state || 'none'); out.gain.push(v ? +v.gain.gain.value.toFixed(2) : null);
      if (hold && v && v.gain.gain.value > 0.9) { out.heardAt = Math.round(performance.now() - t); out.heardWall = Date.now(); break; }
    }
    const v = M.voices.find((x) => x.name === 'main_theme');
    out.voice = v ? { start: +v.start.toFixed(2), now: +A.ctx.currentTime.toFixed(2), gain: +v.gain.gain.value.toFixed(2) } : null;
    out.log = M.log.slice(-6);
    return out;
  }, holdMp3);
  await browser.close();
  return { t0, reqs, titleAt, atTitle, before, k0, after, mp3At, heldAtTitle: holdMp3 ? mp3At == null || mp3At > titleAt : null };
}

// ---------------------------------------------------------------- A, B, C: a normal start
const N = await run();
const mus = N.reqs.filter((r) => r.u.startsWith('/assets/music/'));
const firstOther = (re) => N.reqs.find((r) => re.test(r.u));
const bake = firstOther(/\/assets\/bake\./), poly = firstOther(/\/assets\/poly\//);
const iMus = N.reqs.findIndex((r) => r.u.startsWith('/assets/music/')), iBake = N.reqs.indexOf(bake), iPoly = N.reqs.indexOf(poly);
check('A the title track and the manifest are the first music asked for, before the baked geometry and the cast\'s models',
  mus.length >= 2 && mus.slice(0, 2).every((r) => TITLE_RE.test(r.u) || /manifest\.json/.test(r.u)) && iMus >= 0 && (iBake < 0 || iMus < iBake) && (iPoly < 0 || iMus < iPoly),
  { music: mus.slice(0, 4), bake: bake || null, poly: poly || null });
check('A each asked for once (the page\'s early request is the one the music takes over: no second download)',
  mus.filter((r) => TITLE_RE.test(r.u)).length === 1 && mus.filter((r) => /manifest\.json/.test(r.u)).length === 1, { music: mus.map((r) => r.u) });
check('B the title\'s track is decoded when the title shows', N.atTitle.ready && N.atTitle.loadFlag === true, { titleAt: N.titleAt, ...N.atTitle });
check('B the sound is held until a key or click in the game (the "Run game" click outside the frame does not start it)', N.atTitle.ctx === 'suspended' && N.before === 'suspended', { atTitle: N.atTitle.ctx, before: N.before });
const g = N.after.gain, firstOn = N.after.ctx.indexOf('running'), firstLoud = g.findIndex((x) => x != null && x >= 0.9);
check('C the first key (the frame focused at the title) starts the title music at once: the context runs within 0.2 s, the track at full level within 0.5 s',
  N.atTitle.focus && firstOn >= 0 && firstOn <= 1 && firstLoud >= 0 && firstLoud <= 4, { focus: N.atTitle.focus, ctx: N.after.ctx.slice(0, 6), gain: g.slice(0, 8), voice: N.after.voice });

// ---------------------------------------------------------------- D: the track's file slow to come
// (MUSIC-274: the first input here a finger's tap, not a key)
const S = await run({ holdMp3: 2000, tap: true });
check('D the title does not wait for a slow track: it shows while the track\'s file is still held back',
  S.heldAtTitle === true && S.atTitle.ready === false, { normal: N.titleAt, slow: S.titleAt, mp3Released: S.mp3At, atTitle: S.atTitle });
// (MUSIC-208: on the wall clock, the page's and the test's, as mp3At: k0 + heardAt counted from before the key's press, and
//  under load the press itself took seconds, so the music looked heard before the bytes were let through)
const heardAbs = S.after.heardWall != null ? S.after.heardWall - S.t0 : null;
// (the decode and the first frames after it share the main thread with SwiftShader's frames, ~0.5–1 s each here under load:
//  5 s; the base took 3.8 s with nothing else to wait for but its own fetch, decode and a 2.6 s fade)
check('D a tap on the screen (MUSIC-274) before the track came: the music starts as the bytes arrive (within 5 s of them, at full level)',
  heardAbs != null && heardAbs >= S.mp3At - 200 && heardAbs - S.mp3At < 5000 && S.after.log.some((l) => /fade 0\.25s/.test(l)), { key: S.k0, mp3: S.mp3At, heard: heardAbs, log: S.after.log });

// ---------------------------------------------------------------- E: the MUSIC-208 switch (the variants only with ?music208=1)
const allMus = [...N.reqs, ...S.reqs].filter((r) => r.u.startsWith('/assets/music/')).map((r) => r.u);
if (ON208) check('E ?music208=1: the five pieces play their variants (the manifest\'s entries are the _m files) and the original title file is never asked for',
  N.atTitle.on208 && N.atTitle.titleFile === 'main_theme_m.mp3' && Object.entries(N.atTitle.files).every(([k, f]) => f === k + '_m.mp3') && !allMus.some((u) => /\/main_theme\.mp3/.test(u)),
  { switch: M208, on208: N.atTitle.on208, files: N.atTitle.files, music: allMus });
else check(`E ${M208 ? '?music208=' + M208 : 'no switch'}: the music as before (the five pieces' own files) and no variant file (_m.mp3) asked for`,
  !N.atTitle.on208 && Object.entries(N.atTitle.files).every(([k, f]) => f === k + '.mp3') && !allMus.some((u) => /_m\.mp3/.test(u)),
  { switch: M208 || null, on208: N.atTitle.on208, files: N.atTitle.files, music: allMus });
done();
