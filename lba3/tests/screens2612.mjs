// SCREENS-2612 (rows 561 to 563): Ctrl and LT open no behaviour menu, 1 to 4 still change the behaviour; the credits'
// Back is as the menus' buttons; a room's map draws no trees.   SERVE=1 node tests/screens2612.mjs   [SHOTS=dir] [Q=&behmenu=old...]
import fs from 'node:fs';
import { launch, open, menu, checker, URL0 } from './lib/boot.mjs';


const { check, done } = checker({ info: 'always' }), SHOTS = process.env.SHOTS; if (SHOTS) fs.mkdirSync(SHOTS, { recursive: true });
const { browser, page } = await launch({ width: 1280, height: 720 }), ev = (f, a) => page.evaluate(f, a);
const snap = (n) => SHOTS && page.screenshot({ path: `${SHOTS}/${n}.jpg`, type: 'jpeg', quality: 88, timeout: 90000 });
await open(page, '?nocine' + (process.env.Q || ''));
await ev(() => document.querySelector('#title [data-act="credits"]').click()); await page.waitForTimeout(300);
const b = await ev(() => { const e = document.querySelector('#credits .menu button'), s = getComputedStyle(e); return { bg: s.backgroundImage, border: s.borderTopWidth, color: s.color, seen: e.getBoundingClientRect().height > 20 }; });
check('the credits\' Back: no box, no orange', b.seen && b.bg === 'none' && b.border === '0px', b); await snap('credits');
await ev(() => document.querySelector('#credits [data-act="back"]').click());
await menu(page, 'new'); await page.waitForTimeout(500);
await ev(() => { game.setState?.('play'); game.hero.noBehaviours = false; });
const beh = () => ev(() => ({ st: game.state, beh: game.hero.behaviour, menu: !!document.querySelector('#behmenu') && !document.querySelector('#behmenu').classList.contains('hidden') && getComputedStyle(document.querySelector('#behmenu')).display !== 'none' }));
const step = (n = 6) => ev((k) => { for (let i = 0; i < k; i++) game.update?.(1 / 60) ?? game.step?.(1 / 60); }, n);
await page.keyboard.down('ControlLeft'); await step(); const held = await beh(); await snap('ctrl'); await page.keyboard.up('ControlLeft'); await step();
check('Ctrl held: no behaviour menu', !held.menu, held);
const got = []; for (const k of ['F2', 'F3', 'F4', 'F1']) { await page.keyboard.press(k); await step(); got.push((await beh()).beh); }
check('the four behaviours by their keys', got.join() === 'athletic,aggressive,discreet,normal', got);
const M = await ev(async () => {
  const m = await import(new URL('src/game/mapdraw.js', location.href).href), out = [];
  for (const [id, R] of Object.entries(game.rooms)) { if (!R.group || /^isle_|^(desert|hamalayi|zeelich|sewer)$/.test(id)) continue; let B; try { B = m.mapBuilder(game, null, { id, ...R, group: R.group }); for (let i = 0; i < 4000 && !B.done; i++) { B.step(20); if (B.finish && i > 3000) B.finish(); } } catch (e) { out.push([id, 'ERR ' + e.message.slice(0, 80)]); continue; }
    if (!B.canvas) continue; const N = B.canvas.width, d = B.canvas.getContext('2d').getImageData(0, 0, N, N).data; let g = 0; for (let i = 0; i < d.length; i += 4) if (Math.abs(d[i] - 70) < 6 && Math.abs(d[i + 1] - 110) < 6 && Math.abs(d[i + 2] - 60) < 6) g++; out.push([id, g, g > 40 || id === 'office' ? B.canvas.toDataURL() : '']); if (out.length > 60) break; }
  return out; });
if (SHOTS) for (const [id, , u] of M) if (u) fs.writeFileSync(`${SHOTS}/map-${id}.png`, Buffer.from(u.split(',')[1], 'base64'));
const green = M.filter((x) => typeof x[1] !== 'number' || x[1] > 40).map((x) => x.slice(0, 2));
check(`no trees on the maps of ${M.length} rooms`, M.length > 0 && !green.length, green);
await browser.close(); done();
