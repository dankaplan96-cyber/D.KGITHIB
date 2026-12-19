// UI-613: one walk through the interface's states, shared by the pictures (tests/ui613-shots.mjs) and the checks
// (tests/ui613.mjs). A state is set up, the visible interface boxes are read off the page (boxes()), and the caller
// takes a picture or judges the boxes. Automated runtime only (SwiftShader).
import { chromium } from '/opt/node-tools/node_modules/playwright/index.mjs';
import { watch, skipSetup248, open, menu, URL0 } from './boot.mjs';
import { serveLocal } from './serve.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const FIX = fileURLToPath(new URL('../fixtures/campaign/', import.meta.url));
const ORIGIN = new URL(URL0).origin;
export const VIEWS = { desk: { width: 1280, height: 720 }, phone: { width: 844, height: 390, touch: true } };

// a browser profile: the language chosen, and a campaign save when asked
export function profile(lang, saveName) {
  const j = saveName ? JSON.parse(fs.readFileSync(path.join(FIX, saveName + '.save.json'), 'utf8')) : { cookies: [], origins: [{ origin: ORIGIN, localStorage: [] }] };
  for (const o of j.origins) {
    o.origin = ORIGIN;
    let s = o.localStorage.find((x) => x.name === 'sunshard_settings_v1');
    if (!s) o.localStorage.push((s = { name: 'sunshard_settings_v1', value: '{}' }));
    s.value = JSON.stringify({ ...JSON.parse(s.value), lang, langV: 1 });
  }
  return j;
}
export async function start({ view = 'desk', lang = 'en', save = null, qs = '', scale = 1, onTitle = null } = {}) {
  const V = VIEWS[view];
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const context = await browser.newContext({ viewport: { width: V.width, height: V.height }, deviceScaleFactor: scale, storageState: profile(lang, save), ...(V.touch ? { hasTouch: true, isMobile: true } : {}) });
  await skipSetup248(context);
  await serveLocal(context);
  const page = await context.newPage();
  watch(page);
  await open(page, '?nocine' + qs);
  if (onTitle) await onTitle(page);   // (the title screen, before a button is pressed)
  await menu(page, save ? 'continue' : 'new');
  if (!save && await page.evaluate(() => game.screen === 'confirmnew')) await page.click('#confirmnew [data-act="newyes"]');
  await page.waitForFunction(() => game.state === 'play' || game.state === 'dialog' || game.state === 'cutscene', null, { timeout: 600000 });
  await page.evaluate(() => { game.testFreeze = true; P.settle(); for (let i = 0; i < 10; i++) game.step(0.05); });
  return { browser, context, page };
}

// the interface boxes on the screen now: every piece of the HUD and the overlays that a player can see
export const boxes = (page) => page.evaluate(() => {
  const SEL = ['#stats', '#objective', '#obj-compass', '#behaviour', '#minimap', '#prompt', '#toast .toast', '#bossbar', '#weapon', '#pausebtn', '#tip', '#modecap', '#dialog', '#stick', '.tbtns',
    '#chapter', '#found .found-box', '#jet', '#tarrow', '#hud > *', '#pop613', '#shop > *', '#inventory > *', '#holomap .frame', '.screen:not(.hidden):not(#loading) > *'];
  const seen = new Set(), out = [];
  const vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.08) return false; } return true; };
  for (const sel of SEL) for (const e of document.querySelectorAll(sel)) {
    if (seen.has(e)) continue; seen.add(e);
    if (e.id === 'toast') continue;
    const r = e.getBoundingClientRect();
    if (r.width < 2 || r.height < 2 || !vis(e)) continue;
    if (r.right <= 0 || r.bottom <= 0 || r.left >= innerWidth || r.top >= innerHeight) continue;
    out.push({ id: e.id ? '#' + e.id : '.' + String(e.className).split(' ')[0], x: Math.round(r.left), y: Math.round(r.top), w: Math.round(r.width), h: Math.round(r.height), text: (e.innerText || '').replace(/\s+/g, ' ').trim().slice(0, 160), lines: (e.innerText || '').split('\n').map((x) => x.trim()).filter(Boolean).slice(0, 12) });
  }
  return { W: innerWidth, H: innerHeight, state: game.state, room: game.room?.id || game.region || 'outdoors', boxes: out };
});
export const overlaps = (B, pad = 0) => {
  const out = [], b = B.boxes;
  for (let i = 0; i < b.length; i++) for (let k = i + 1; k < b.length; k++) {
    const p = b[i], q = b[k];
    const ox = Math.min(p.x + p.w, q.x + q.w) - Math.max(p.x, q.x), oy = Math.min(p.y + p.h, q.y + q.h) - Math.max(p.y, q.y);
    if (ox > pad && oy > pad) out.push(`${p.id} x ${q.id} (${ox}x${oy})`);
  }
  return out;
};
// boxes over the middle of the picture (the hero and what he faces): the middle third across, the middle 40% down
export const overCentre = (B, skip = /^#(dialog|chapter|found|holomap|inventory|shop)|^\.(found|frame|inv|shop)/) => {
  const x0 = B.W / 3, x1 = B.W * 2 / 3, y0 = B.H * 0.3, y1 = B.H * 0.7;
  return B.boxes.filter((p) => !skip.test(p.id) && Math.min(p.x + p.w, x1) - Math.max(p.x, x0) > 4 && Math.min(p.y + p.h, y1) - Math.max(p.y, y0) > 4).map((p) => p.id);
};

const back = async (page) => { await page.click('.screen:not(.hidden) [data-act="back"]'); await page.evaluate(() => game.step(0.05)); };
// on a phone the game's device is touch whatever the harness pressed (the hints follow the device in use)
// (then 0.7 s of real time: the page's own fades — the goal panel's, the prompt's — run on the clock, not on game.step)
export const asTouch = async (page) => { await page.evaluate(() => { if (game.touch) { game.input.lastDevice = 'touch'; game.step(0.02); } }); await page.waitForTimeout(700); };
// the hero on the screen: a box round his body (feet to head, 0.5 m each side), for "nothing lies over him"
export const heroBox = (page) => page.evaluate(() => { const G = game, h = G.hero, V = G.camera.position.constructor, pts = [];
  for (const dy of [0, 1.7]) for (const dx of [-0.45, 0.45]) { const v = new V(h.pos.x + dx, h.pos.y + dy, h.pos.z).project(G.camera); pts.push([(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]); }
  const xs = pts.map((p) => p[0]), ys = pts.map((p) => p[1]); return { x: Math.min(...xs), y: Math.min(...ys), w: Math.max(...xs) - Math.min(...xs), h: Math.max(...ys) - Math.min(...ys) }; });
export const overHero = (B, hb, skip = /^#(dialog|chapter|found|holomap|inventory|shop|pause|settings|controls)|^\.(found|frame|inv|shop)/) =>
  B.boxes.filter((p) => !skip.test(p.id) && Math.min(p.x + p.w, hb.x + hb.w) - Math.max(p.x, hb.x) > 2 && Math.min(p.y + p.h, hb.y + hb.h) - Math.max(p.y, hb.y) > 2).map((p) => p.id);
// what can be tapped and is smaller than `min` px either way (the visible buttons of the HUD and the open overlay)
export const smallTaps = (page, min = 40) => page.evaluate((min) => { const out = [];
  const vis = (e) => { for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity < 0.08) return false; } return true; };
  for (const e of document.querySelectorAll('button, [role="tab"], input[type="range"]')) { const r = e.getBoundingClientRect(); if (r.width < 1 || r.bottom <= 0 || r.top >= innerHeight || !vis(e) || e.disabled) continue;
    if (Math.min(r.width, r.height) < min - 0.5) out.push(`${e.id ? '#' + e.id : (e.closest('[id]')?.id || '') + ' .' + String(e.className).split(' ')[0]} "${(e.textContent || '').trim().slice(0, 14)}" ${Math.round(r.width)}x${Math.round(r.height)}`); }
  return out; }, min);
// ---- the states. Each returns nothing; the page is left frozen in the state.
const ev = (page, f, a) => page.evaluate(f, a);
export const STATES_NEW = {
  // the first seconds at home: the goal, the first tip
  house: (page) => ev(page, () => { for (let i = 0; i < 40; i++) game.step(0.05); }),
  // a little later: the goal panel has stepped aside
  house_later: (page) => ev(page, () => { for (let i = 0; i < 160; i++) game.step(0.05); }),
  // out on Citadel with the ball, the well seen: the goal with an open step
  citadel: (page) => ev(page, () => { const G = game; Object.assign(G.flags, { hasBall: true, wellSeen: true }); G.hero.hasBall = true; G.exitRoom?.(G.world.houses[0].door, true); for (let i = 0; i < 20; i++) G.step(0.05); G.updateObjective(); for (let i = 0; i < 10; i++) G.step(0.05); }),
  // the same place, a message while the goal is up (a pickup's words)
  citadel_toast: (page) => ev(page, () => { const G = game; G.hud.toast('toast_saved'); G.hud.toast('shop_poor'); G.step(0.05); }),
  // the goal has stepped aside: the arrow
  citadel_arrow: (page) => ev(page, () => { for (let i = 0; i < 130; i++) game.step(0.05); }),
  // beside somebody: the prompt
  citadel_prompt: (page) => ev(page, () => { const G = game, h = G.hero; const here = (n) => n.present && n.rig?.root?.visible !== false && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 400;
    const n = G.npcs.filter(here).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) - Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z))[0]; window.N613 = n;
    if (n) { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = n.pos.x + Math.sin(a) * 1.3, z = n.pos.z + Math.cos(a) * 1.3, gy = G.physics.groundAt(x, z, n.pos.y + 2); if (Number.isFinite(gy) && Math.abs(gy - n.pos.y) < 1 && !G.physics.blockedAt(x, z, gy + 0.3, 0.3)) { h.pos.set(x, gy, z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); break; } } }
    for (let i = 0; i < 30; i++) G.step(0.05); }),
  // a conversation with them
  talk: (page) => ev(page, () => { const G = game, n = window.N613; if (n) G.story.talk(n); for (let i = 0; i < 30; i++) G.step(0.05); }),
  // a shop
  shop: (page) => ev(page, () => { const G = game; if (window.P && G.state !== 'play') P.settle(); G.openShop('citadel'); for (let i = 0; i < 10; i++) G.step(0.05); }),
};
export const STATES_LATE = {
  late_play: (page) => ev(page, () => { game.updateObjective(); for (let i = 0; i < 20; i++) game.step(0.05); }),
  late_arrow: (page) => ev(page, () => { for (let i = 0; i < 130; i++) game.step(0.05); }),
  // (a message is up as he pauses — the autosave's — and stays through the menu's screens: 20 s, taken down at the journal)
  pause: (page) => ev(page, () => { document.querySelectorAll('#toast .toast').forEach((e) => e.remove()); game.hud.toast('toast_saved', null, 20000); game.step(0.05); game.pause(); game.step(0.05); }),
  settings: async (page) => { await page.click('#pause [data-act="settings"]'); await ev(page, () => game.step(0.05)); },
  controls: async (page) => { await back(page); await page.click('#pause [data-act="controls"]'); await ev(page, () => game.step(0.05)); },
  savegame: async (page) => { await back(page); await page.click('#pause [data-act="savegame"]'); await ev(page, () => game.step(0.05)); },
  loadgame: async (page) => { await back(page); await page.click('#pause [data-act="loadgame"]'); await ev(page, () => game.step(0.05)); },
  journal: async (page) => { await page.evaluate(() => document.querySelectorAll('#toast .toast').forEach((e) => e.remove())); await back(page); await page.click('#pause [data-act="journal"]'); await ev(page, () => game.step(0.1)); },
  inventory: (page) => ev(page, () => { const G = game; G.closeInventory?.(); G.hideScreens?.(); G.setState('play'); G.step(0.05); G.setState('inventory'); G.inventory.show(true); G.step(0.1); }),
  map: (page) => ev(page, () => { const G = game; G.closeInventory?.(); G.setState('play'); G.step(0.05); G.setState('map'); G.hud.openHolomap(); for (let i = 0; i < 6; i++) G.step(0.05); }),
  // the Modern HUD (Settings, Display): the bars, the behaviour row and the minimap stay up
  modern: (page) => ev(page, () => { const G = game; G.hud.closeHolomap(); G.setState('play'); G.settings.hud = 'modern'; G.applySettings(); for (let i = 0; i < 8; i++) G.step(0.05); }),
  // the Modern HUD with the prompt up beside somebody and the behaviour's caption (UI-613 part 2: the row, the caption and
  // the prompt at the foot of a phone's screen)
  modern_prompt: (page) => ev(page, () => { const G = game, h = G.hero; const here = (n) => n.present && n.rig?.root?.visible !== false && Math.hypot(n.pos.x - h.pos.x, n.pos.z - h.pos.z) < 400;
    const n = G.npcs.filter(here).sort((a, b) => Math.hypot(a.pos.x - h.pos.x, a.pos.z - h.pos.z) - Math.hypot(b.pos.x - h.pos.x, b.pos.z - h.pos.z))[0];
    if (n) { for (let k = 0; k < 16; k++) { const a = k / 16 * Math.PI * 2, x = n.pos.x + Math.sin(a) * 1.3, z = n.pos.z + Math.cos(a) * 1.3, gy = G.physics.groundAt(x, z, n.pos.y + 2); if (Number.isFinite(gy) && Math.abs(gy - n.pos.y) < 1 && !G.physics.blockedAt(x, z, gy + 0.3, 0.3)) { h.pos.set(x, gy, z); h.angle = Math.atan2(n.pos.x - x, n.pos.z - z); break; } } }
    for (let i = 0; i < 30; i++) G.step(0.05);
    h.setBehaviour(h.behaviour === 'discreet' ? 'normal' : 'discreet'); G.step(0.05); }),
  late_back: (page) => ev(page, () => { const G = game; G.settings.hud = 'lba'; G.applySettings(); for (let i = 0; i < 6; i++) G.step(0.05); }),
};

// the same thing said in two boxes: a line of one box whose words (three letters or more) are, three quarters of
// them and two at least, in a line of another box
const W = (s) => String(s).toLowerCase().replace(/\(\s*\d+\s*\/\s*\d+\s*\)/g, ' ').split(/[^\p{L}\p{N}]+/u).filter((w) => w.length > 2);
export const saidTwice = (B, skip = /^#(holomap|inventory|shop|pause|settings|controls)|^\.(frame|inv|shop|menu)/) => {
  const out = [], b = B.boxes.filter((p) => !skip.test(p.id));
  for (let i = 0; i < b.length; i++) for (let k = i + 1; k < b.length; k++) for (const l1 of b[i].lines || []) for (const l2 of b[k].lines || []) {
    const a = W(l1), c = W(l2), [s, l] = a.length <= c.length ? [a, c] : [c, a];
    if (s.length >= 2 && s.filter((w) => l.some((x) => x === w || (x.length === w.length + 1 && x.endsWith(w)) || (w.length === x.length + 1 && w.endsWith(x)))).length / s.length >= 0.75) out.push(`${b[i].id} "${l1}" = ${b[k].id} "${l2}"`);
  }
  return out;
};
