// UI-613: the pictures. One run = one viewport and one language, through the new game's states and a late save's.
//   SERVE=1 VIEW=desk|phone LANGUAGE=en|he OUT=captures/ui613/after [QS='&ui613=old'] node tests/ui613-shots.mjs
// Writes <OUT>/<view>-<lang>-<state>.jpg and <OUT>/<view>-<lang>.json (the interface boxes of each state).
// Automated runtime only (SwiftShader).
import { start, boxes, overlaps, overHero, heroBox, asTouch, smallTaps, STATES_NEW, STATES_LATE } from './lib/ui613.mjs';
import fs from 'node:fs';
const VIEW = process.env.VIEW || 'desk', LANGUAGE = process.env.LANGUAGE || 'en', OUT = process.env.OUT || 'captures/ui613/after', QS = process.env.QS || '';
const SAVE = process.env.SAVE || 'base-13-cit', ONLY = process.env.ONLY ? new RegExp(process.env.ONLY) : null;
fs.mkdirSync(OUT, { recursive: true });
const JSONF = `${OUT}/${VIEW}-${LANGUAGE}.json`;
const all = fs.existsSync(JSONF) ? JSON.parse(fs.readFileSync(JSONF, 'utf8')) : {};   // (a part run — NEWONLY, LATEONLY — keeps the other part's boxes)
async function run(states, save) {
  const { browser, page } = await start({ view: VIEW, lang: LANGUAGE, save, qs: QS, scale: +(process.env.SCALE || 2), onTitle: (page) => page.screenshot({ path: `${OUT}/${VIEW}-${LANGUAGE}-title${save ? '-saved' : ''}.jpg`, quality: 82, timeout: 180000 }) });
  for (const [name, f] of Object.entries(states)) {
    try {
      await f(page); await asTouch(page);
      await page.evaluate(() => game.renderer.render?.());
      const B = await boxes(page);
      B.hero = await heroBox(page); B.small = VIEW === 'phone' ? await smallTaps(page) : [];
      all[name] = B;
      if (!ONLY || ONLY.test(name)) await page.screenshot({ path: `${OUT}/${VIEW}-${LANGUAGE}-${name}.jpg`, quality: 82, timeout: 180000 });
      console.log(name, B.state, B.room, '| overlap:', overlaps(B).join(', ') || 'none', '| over the hero:', (B.state === 'play' ? overHero(B, B.hero) : []).join(', ') || 'none', B.small.length ? '| small taps: ' + B.small.join('; ') : '');
      for (const b of B.boxes) console.log('   ', b.id, b.x, b.y, b.w, b.h, JSON.stringify(b.text.slice(0, 90)));
    } catch (e) { console.log('FAIL', name, String(e.message).slice(0, 300)); }
  }
  await browser.close();
}
if (!process.env.LATEONLY) await run(STATES_NEW, null);
if (!process.env.NEWONLY) await run(STATES_LATE, SAVE);
fs.writeFileSync(JSONF, JSON.stringify(all, null, 1));
