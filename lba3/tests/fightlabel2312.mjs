// FIGHTLABEL-2312 (docs/lba-maturity/FIGHTLABEL-2312.md): the weapon's label is painted once under the loading screen, so its
// strip opening in a fight has nothing left to build in Chrome's graphics process (src/game/hudwarm.js).
//   1  while the game loads a copy lies on the screen, painted for real: in view, not hidden, not fully clear, not covered;
//      no click reaches it, nothing reads it aloud
//   2  the copy holds every sign of the strip, and its box, its size and its rings are the real label's
//   2b the selector ring lies there with it, its dashed circle the real one's
//   3  it goes once the browser says it was painted, before play, and the page holds one label
//   4  the real label looks the same with and without it: at rest, and with the flash and the strip open
//   5  ?fightlabel=old: no copy
// SERVE=1 answers this checkout. No timing is judged here (the numbers: the document).
import fs from 'node:fs';
import { launch, open, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-07-dig.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
async function session(q) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
  await context.addInitScript(() => {
    window.__warm = []; window.__css = (e) => { const c = getComputedStyle(e); return [c.boxShadow, c.backgroundColor, c.opacity, c.borderRadius, c.borderColor, c.fontSize, c.width, c.height].join(' | '); };
    const look = () => { const b = document.getElementById('hudwarm'); if (!b || b.__seen) return; b.__seen = true;
      const w = b.querySelector('#weapon'), s = getComputedStyle(b), r = w.getBoundingClientRect(), top = Math.max(0, ...[...document.querySelectorAll('.screen:not(.hidden)')].map((e) => +getComputedStyle(e).zIndex || 0)), hit = document.elementFromPoint((r.left + r.right) / 2, (r.top + r.bottom) / 2);
      const q = b.querySelector('#wsel'), qr = q?.getBoundingClientRect();
      __warm.push({ ring: q && { slots: q.querySelectorAll('.slot').length, shown: getComputedStyle(q).display !== 'none', inView: qr.width > 100 && qr.left >= 0 && qr.right <= innerWidth && qr.top >= 0 && qr.bottom <= innerHeight, mid: __css(q.querySelector('.mid')) + getComputedStyle(q.querySelector('.mid')).borderStyle }, under: window.game?.state, opacity: +s.opacity, display: s.display, visibility: s.visibility, label: +getComputedStyle(w).opacity, over: (+s.zIndex || 0) > top, inView: r.width > 100 && r.left >= 0 && r.right <= innerWidth && r.bottom <= innerHeight && r.top >= 0,
        aloud: b.getAttribute('aria-hidden') !== 'true', click: !!hit && b.contains(hit), signs: w.querySelectorAll('.strip i').length, empty: [...w.querySelectorAll('.strip i')].filter((i) => !i.innerHTML.trim()).length, on: __css(w.querySelector('.strip i.on')), nx: __css(w.querySelector('.strip i.nx')), name: __css(w.querySelector('.name')).split(' | ')[5], radius: getComputedStyle(w).borderRadius, back: getComputedStyle(w).backgroundColor });
    };
    new MutationObserver(look).observe(document, { subtree: true, childList: true });
  });
  await open(page, '?nocine' + q, { freeze: false }); await page.click('[data-act="continue"]', { timeout: 60000 }); await page.waitForTimeout(1000);
  await page.waitForFunction(() => game.state === 'play' && !game.trans && !game.preparing, null, { timeout: 180000 }); await page.waitForTimeout(1500);
  const r = await page.evaluate(async () => {
    const { WEAPONS } = await import('./src/game/combat.js'), H = game.hud, el = document.querySelector('#hud #weapon'), wait = (n) => new Promise((r) => setTimeout(r, n));
    const snap = () => ({ html: el.outerHTML, box: __css(el) }), rest = snap();
    H.weaponFlash(); for (let i = 0; i < 300 && !el.querySelector('.strip i'); i++) await new Promise((r) => requestAnimationFrame(r));
    const cls = el.className, strip = el.querySelector('.strip')?.outerHTML; await wait(700);
    const on = __css(el.querySelector('.strip i.on')), nx = __css(el.querySelector('.strip i.nx'));
    return { warmed: game.loadTimes.hudWarm, left: document.querySelectorAll('#hudwarm').length, labels: document.querySelectorAll('#weapon').length, rings: document.querySelectorAll('#wsel').length, mid: ((m) => __css(m) + getComputedStyle(m).borderStyle)(document.querySelector('#wsel .mid')), all: WEAPONS.length, look: JSON.stringify([rest, cls, strip, __css(el), on, nx]), cls, on, nx, name: __css(el.querySelector('.name')).split(' | ')[5], radius: getComputedStyle(el).borderRadius, back: getComputedStyle(el).backgroundColor };
  });
  r.warm = await page.evaluate(() => __warm); await browser.close(); return r;
}
const n = await session(''), o = await session('&fightlabel=old'), w = n.warm[0] || {};
check('1 a copy of the label lies over the loading picture, to be painted: in view, not hidden; no click, not read aloud', n.warm.length === 1 && w.under === 'loading' && w.opacity > 0 && w.opacity <= 0.01 && w.display !== 'none' && w.visibility === 'visible' && w.label > 0 && w.over && w.inView && !w.click && !w.aloud, w);
check('2 every sign of the strip is in it; its box, size and rings are the real ones', w.signs === n.all && w.empty === 0 && ['on', 'nx', 'name', 'radius', 'back'].every((k) => w[k] === n[k]), { signs: w.signs, all: n.all, copy: [w.on, w.nx, w.name, w.radius, w.back], real: [n.on, n.nx, n.name, n.radius, n.back] });
check('2b the selector ring is in it too: shown, in view, its dashed circle the real one', !!w.ring && w.ring.slots === 4 && w.ring.shown && w.ring.inView && w.ring.mid === n.mid, { copy: w.ring, real: n.mid });
check('3 it went once it was painted (the browser says so), and one label is on the page', n.left === 0 && n.labels === 1 && n.rings === 1 && n.warmed?.painted === true, { rings: n.rings, left: n.left, labels: n.labels, warmed: n.warmed });
check('4 the real label is the same with and without it: at rest, flashing, open', /flash/.test(n.cls) && n.look === o.look, { cls: n.cls, same: n.look === o.look });
check('5 ?fightlabel=old: no copy', o.warm.length === 0 && o.warmed == null, { copies: o.warm.length });
process.exit(done() ? 1 : 0);
