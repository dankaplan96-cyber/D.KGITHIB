// The opening film as frames, for a capture (OPENING-FRAME; the way OPENING-188 made its film): a new game in headless
// Chromium (SwiftShader), the scene stepped on its own clock at 1/30 s, every frame in a range drawn by the game's own render
// and taken off the canvas, with the page's overlays (subtitle, caption, title, the dips to black) painted over it from the
// page's own state each frame — a page screenshot is far too slow under SwiftShader, so their type is close to the game's, not
// exactly it. Resumable by frame range: each run steps from the start to FROM unseen, then draws FROM..TO.
//
//   node tools/opening-film.mjs <out dir> [--from 0] [--to 99999] [--cut frame] [--w 1280] [--h 720]
//
// Writes <out>/f<frame>.jpg and <out>/log-<from>.json (per drawn frame: the scene time, the shot, the dark; and the film's
// subtitles with their voices, for tools/opening-film.py to lay the dubbed lines on the cue). Served from this checkout
// (tests/lib/serve.mjs). Evidence from it is automated runtime only (SwiftShader).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { serveLocal } from '../tests/lib/serve.mjs';

const args = process.argv.slice(2), opt = (k, d) => { const i = args.indexOf('--' + k); return i >= 0 ? args[i + 1] : d; };
const OUT = path.resolve(args[0] || 'film-frames'), FROM = +opt('from', 0), TO = +opt('to', 99999), CUT = opt('cut', 'frame');
const W = +opt('w', 1280), H = +opt('h', 720), BATCH = 6;
fs.mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await browser.newPage({ viewport: { width: W, height: H } });
await serveLocal(page);
const errs = [];
page.on('pageerror', (e) => errs.push(e.message));
page.on('console', (m) => { if (m.type() === 'error') errs.push(m.text().slice(0, 300)); });
const ev = (f, a) => page.evaluate(f, a);
await page.goto('http://localhost:8123/' + (CUT === '188' ? '' : '?opening=' + CUT), { waitUntil: 'load', timeout: 900000 });
await page.waitForFunction(() => window.game && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 900000 });
await ev(() => { localStorage.clear(); game.testFreeze = true; });
await page.click('[data-act="new"]', { timeout: 300000 });
await page.waitForFunction(() => game.cine && game.cine.state === 'run', null, { timeout: 900000 });
await ev(() => document.fonts?.ready);
const info = await ev(() => {
  const c = game.cine, gl = game.renderer.renderer.getContext();
  return { cut: c.clock.cut, length: c.def.length, music: c.def.music, buffer: [gl.drawingBufferWidth, gl.drawingBufferHeight],
    subs: c.def.subs.map((s) => ({ t: s.t, d: s.d, voice: s.voice, text: s.text })) };
});
console.log('film', JSON.stringify({ cut: info.cut, length: info.length, buffer: info.buffer, music: info.music }));

// the painter and the dip's model, in the page (kept across the batches)
await ev(([W, H]) => {
  const cv = document.createElement('canvas'); cv.width = W; cv.height = H;
  const x = cv.getContext('2d');
  // the dip: the stylesheet's transition on #fade (0.6 s; .quick 0.3 s; .instant none), on the scene's clock
  const F = { op: 1, from: 1, to: 1, t0: 0, d: 0, on: null, kind: null };
  const ease = (u) => { u = Math.min(1, Math.max(0, u)); return u * u * (3 - 2 * u); };
  const fadeAt = (t) => {
    const el = document.querySelector('#fade'), on = el.classList.contains('on'), kind = el.classList.contains('instant') ? 'instant' : el.classList.contains('quick') ? 'quick' : 'slow';
    if (on !== F.on || (kind === 'instant' && F.kind !== 'instant')) {
      F.from = F.d > 0 ? F.from + (F.to - F.from) * ease((t - F.t0) / F.d) : F.to;
      F.to = on ? 1 : 0; F.t0 = t; F.d = kind === 'instant' ? 0 : kind === 'quick' ? 0.3 : 0.6; F.on = on; F.kind = kind;
    }
    F.kind = kind;
    return F.d > 0 ? F.from + (F.to - F.from) * ease((t - F.t0) / F.d) : F.to;
  };
  // a fade of its own for an element shown by a class or an inline opacity (the subtitle 0.25 s, the caption 0.8 s)
  const lag = {};
  const lagged = (key, want, t, d) => {
    const L = (lag[key] ??= { v: 0, t: t });
    const step = d > 0 ? (t - L.t) / d : 1; L.t = t;
    L.v = want > L.v ? Math.min(want, L.v + step) : Math.max(want, L.v - step);
    return L.v;
  };
  const rem = 16, vw = W / 100, vh = H / 100;
  const shadowText = (s, px, py, blur = 3, col = 'rgba(0,0,0,0.85)', dy = 1) => { x.save(); x.shadowColor = col; x.shadowBlur = blur; x.shadowOffsetY = dy; x.fillText(s, px, py); x.restore(); };
  const wrap = (words, maxW) => {
    const lines = []; let cur = [];
    for (const w of words) { const test = [...cur, w]; if (cur.length && x.measureText(test.map((q) => q.s).join(' ')).width > maxW) { lines.push(cur); cur = [w]; } else cur = test; }
    if (cur.length) lines.push(cur);
    return lines;
  };
  window.__film = {
    paint(t) {
      const gl = game.renderer.renderer.domElement;
      x.globalAlpha = 1; x.drawImage(gl, 0, 0, W, H);
      const font = getComputedStyle(document.body).fontFamily || 'sans-serif';
      // the caption (lower left)
      const capEl = document.querySelector('#cine-cap');
      const capA = lagged('cap', capEl && capEl.style.opacity === '1' ? 1 : 0, t, 0.8);
      if (capEl && capA > 0.01) {
        const [d1, d2] = capEl.querySelectorAll('div');
        const left = Math.max(16, 4 * vw), bottom = Math.max(16 * vh, 96);
        const f1 = Math.min(2 * rem, Math.max(1.25 * rem, 3 * vw)), f2 = Math.min(1.2 * rem, Math.max(0.95 * rem, 1.9 * vw));
        x.globalAlpha = capA; x.fillStyle = '#fff6e4'; x.textBaseline = 'alphabetic';
        let y = H - bottom - (d2 ? f2 * 1.25 + 0.2 * f2 : 0);
        x.font = `800 ${f1}px ${font}`; x.letterSpacing = `${0.04 * f1}px`; if (d1) shadowText(d1.textContent, left, y, 14);
        if (d2) { x.font = `500 ${f2}px ${font}`; x.letterSpacing = '0px'; x.globalAlpha = capA * 0.92; shadowText(d2.textContent, left, y + f2 * 1.45, 6); }
        x.letterSpacing = '0px';
      }
      // the subtitle (lower middle, on its dark box): the speaker's name in their colour, then the line
      const sub = document.querySelector('#cine-sub'), subA = lagged('sub', sub.classList.contains('show') ? 1 : 0, t, 0.25);
      if (subA > 0.01 && sub.textContent.trim()) {
        const fs = Math.min(1.3 * rem, Math.max(rem, 2.1 * vw)), b = sub.querySelector('b'), sp = sub.querySelector('span');
        x.font = `400 ${fs}px ${font}`;
        const words = [];
        if (b) { x.font = `700 ${fs}px ${font}`; words.push({ s: b.textContent, bold: true, col: b.style.color || '#fff' }); }
        for (const w of (sp?.textContent || '').split(/\s+/).filter(Boolean)) words.push({ s: w, bold: false, col: '#fff' });
        const maxW = Math.min(46 * fs, W - 32) - 1.8 * fs;
        x.font = `400 ${fs}px ${font}`;
        const lines = wrap(words, maxW), lh = fs * 1.45;
        const widths = lines.map((L) => L.reduce((a, w, i) => { x.font = `${w.bold ? 700 : 400} ${fs}px ${font}`; return a + x.measureText(w.s).width + (i ? x.measureText(' ').width : 0) + (w.bold ? 0.35 * fs - x.measureText(' ').width : 0); }, 0));
        const bw = Math.max(...widths) + 1.8 * fs, bh = lines.length * lh + 0.7 * fs, bx = (W - bw) / 2, by = H - Math.max(7 * vh, 48) - bh;
        x.globalAlpha = subA; x.fillStyle = 'rgba(8,14,22,0.55)'; x.beginPath(); x.roundRect(bx, by, bw, bh, 6); x.fill();
        lines.forEach((L, li) => {
          let px = (W - widths[li]) / 2; const py = by + 0.35 * fs + lh * li + lh * 0.72;
          L.forEach((w, i) => {
            x.font = `${w.bold ? 700 : 400} ${fs}px ${font}`; x.fillStyle = w.col;
            if (i && !L[i - 1].bold) px += x.measureText(' ').width;
            shadowText(w.s, px, py, 2, 'rgba(0,0,0,0.9)');
            px += x.measureText(w.s).width + (w.bold ? 0.35 * fs : 0);
          });
        });
      }
      // the title (its opacity is set on the scene's clock by the film)
      const ti = document.querySelector('#cine-title'), tA = +getComputedStyle(ti).opacity;
      if (tA > 0.01) {
        const up = ti.classList.contains('op188'), h1 = ti.querySelector('h1')?.textContent || '', p = ti.querySelector('p')?.textContent || '';
        const f1 = Math.min(5.2 * rem, Math.max(2.6 * rem, 8 * vw)), f2 = Math.min(1.8 * rem, Math.max(1.1 * rem, 2.8 * vw));
        x.globalAlpha = tA; x.fillStyle = '#fff6e4'; x.textAlign = 'center';
        x.font = `900 ${f1}px ${font}`; x.letterSpacing = `${(up ? 0.12 : 0.08) * f1}px`;
        const y1 = 0.14 * H + f1 * 0.95; shadowText(up ? h1.toUpperCase() : h1, W / 2, y1, 18, 'rgba(0,0,0,0.45)', 2);
        x.font = `500 ${f2}px ${font}`; x.letterSpacing = `${0.32 * f2}px`; shadowText(p.toUpperCase(), W / 2, y1 + f2 * 1.45, 18, 'rgba(0,0,0,0.45)', 2);
        x.textAlign = 'left'; x.letterSpacing = '0px';
      }
      // the dip to black, over everything (#fade is above the film's own layer)
      const fa = fadeAt(t);
      if (fa > 0.001) { x.globalAlpha = Math.min(1, fa); x.fillStyle = '#000'; x.fillRect(0, 0, W, H); }
      x.globalAlpha = 1;
      return { url: cv.toDataURL('image/jpeg', 0.92), fade: +fa.toFixed(3) };
    },
    fadeAt,
  };
}, [W, H]);

const log = { from: FROM, frames: [] };
let i = 0, alive = true;
const t0 = Date.now();
while (alive && i <= TO) {
  const n = i < FROM ? Math.min(FROM - i, 300) : Math.min(BATCH, TO - i + 1);
  const res = await ev(([i, n, FROM]) => {
    const G = game, out = [];
    for (let k = 0; k < n && G.cine; k++, i++) {
      const draw = i >= FROM;
      G.frame(1 / 30, draw);
      if (!G.cine) break;
      const t = G.cine.t;
      if (!draw) { window.__film.fadeAt(t); continue; }
      const shot = G.cine.def.shots.findIndex((s) => t >= s.t0 && t < s.t1);
      const p = window.__film.paint(t);
      out.push({ i, t: +t.toFixed(4), shot, fade: p.fade, url: p.url });
    }
    return { out, alive: !!G.cine, i };
  }, [i, n, FROM]);
  for (const f of res.out) {
    fs.writeFileSync(path.join(OUT, `f${String(f.i).padStart(5, '0')}.jpg`), Buffer.from(f.url.split(',')[1], 'base64'));
    log.frames.push({ i: f.i, t: f.t, shot: f.shot, fade: f.fade });
  }
  i = res.i; alive = res.alive;
  if (res.out.length && res.out[0].i % 60 < BATCH) console.log(`frame ${res.out[0].i} t ${res.out[0].t.toFixed(2)} (${((Date.now() - t0) / 1000).toFixed(0)} s)`);
}
log.subs = info.subs; log.music = info.music; log.length = info.length; log.cut = info.cut; log.buffer = info.buffer; log.errors = errs.slice(0, 20);
fs.writeFileSync(path.join(OUT, `log-${FROM}.json`), JSON.stringify(log));
console.log('done', JSON.stringify({ drawn: log.frames.length, last: log.frames[log.frames.length - 1]?.i, ended: !alive, errors: errs.length }));
await browser.close();
