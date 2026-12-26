// CURSOR-613 (the user, 7.12): the pointer hides when the mouse is still (2 s), at once on a key, shows again when the
// mouse moves, and is the game's gold arrow while it shows; `?cursor613=old` the system pointer as before.
// Automated runtime only (SwiftShader).
import { launch, open, checker, done } from './lib/boot.mjs';

const { check } = checker({ info: 'always' });
const st = (page) => page.evaluate(() => ({ cls: document.documentElement.className, cur: getComputedStyle(document.body).cursor, btn: getComputedStyle(document.querySelector('[data-act="settings"]')).cursor }));
{
  const { browser, page } = await launch();
  await open(page, '?nocine', { freeze: false });
  let s = await st(page);
  check('hidden until the mouse is touched', /cur613/.test(s.cls) && /cur-idle/.test(s.cls) && s.cur === 'none', JSON.stringify({ cls: s.cls, cur: s.cur.slice(0, 30), btnDiffers: s.btn !== s.cur }));
  await page.mouse.move(200, 200); await page.mouse.move(260, 230);
  s = await st(page);
  check('the mouse moves: shown, the gold arrow', !/cur-idle/.test(s.cls) && /^url\(/.test(s.cur), JSON.stringify({ cls: s.cls, cur: s.cur.slice(0, 30), btnDiffers: s.btn !== s.cur }));
  check('over a button: the bright arrow', /^url\(/.test(s.btn) && s.btn !== s.cur, JSON.stringify({ cls: s.cls, cur: s.cur.slice(0, 30), btnDiffers: s.btn !== s.cur }));
  await page.waitForTimeout(2600);
  s = await st(page);
  check('still for 2 s: hidden again', /cur-idle/.test(s.cls), JSON.stringify({ cls: s.cls, cur: s.cur.slice(0, 30), btnDiffers: s.btn !== s.cur }));
  await page.mouse.move(300, 300); await page.mouse.move(320, 310);
  await page.keyboard.press('ArrowUp');
  s = await st(page);
  check('a key hides it at once', /cur-idle/.test(s.cls), JSON.stringify({ cls: s.cls, cur: s.cur.slice(0, 30), btnDiffers: s.btn !== s.cur }));
  await browser.close();
}
{
  const { browser, page } = await launch();
  await open(page, '?nocine&cursor613=old', { freeze: false });
  const s = await st(page);
  check('?cursor613=old: the system pointer, never hidden', !/cur613|cur-idle/.test(s.cls) && !/^url\(/.test(s.cur), JSON.stringify({ cls: s.cls, cur: s.cur.slice(0, 30), btnDiffers: s.btn !== s.cur }));
  await browser.close();
}
process.exit(done() ? 1 : 0);
