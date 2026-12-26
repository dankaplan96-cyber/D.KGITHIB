// SHOPPICS-2412 (row pending; docs/lba-maturity/STUTTER-2212.md): the pictures of the shops' goods are drawn while the game
// loads and at the title (src/engine/stagewarm.js SHOP_LOOKS), so a shop opens without drawing any.
//   1  the list holds every good a counter sells (read from the counters' own code)
//   2  before he plays every picture is there; opening each shop, with all its goods for sale, draws none, and every row shows its own
//   3  a shop opened before they were drawn draws them itself, none empty
//   4  the shop's own call, made at the title with nothing kept, gives the same pictures (the outline to the last pixel); ?shoppics=old: none before the first shop opens
// (a picture's highlight differs by some shades of 255 with the sun and the lamps of the moment it is drawn in, which every
//  material reads, engine/lightspec.js: a thing's picture was always kept as it was first drawn. Printed with 3, not judged)
// SERVE=1 answers this checkout. Automated runtime only: no timing here is judged.
import fs from 'node:fs';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const R = (p) => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8').replace(/\r\n/g, '\n');
const part = (src, a, b) => { const i = src.indexOf(a), j = src.indexOf(b, i); if (i < 0 || j < 0) throw new Error('not found: ' + a); return src.slice(i, j); };
const ids = (src, re) => [...src.matchAll(re)].map((m) => m[1]);
const isle = R('src/game/story/islandpeople.js'), below = R('src/game/story/liftbelow.js');
const goods = [...new Set([
  ...ids(part(R('src/main.js'), '\nconst SHOP = [', '\n];'), /\bid: '(\w+)'/g),
  ...ids(part(R('src/game/story/shops.js'), '\n  stock(w) {', '\n  }\n'), /\b(?:own|arm)\('(\w+)'/g),
  ...ids(part(R('src/game/story/arsenal.js'), '\n  shopItems(where) {', '\n  }\n'), /\bit\('(\w+)'/g),
  ...ids(isle, /\.sell\([^\n]*?\[\{ id: '(\w+)'/g), ...ids(below, /\.sell\([^\n]*?\[\{ id: '(\w+)'/g)])];
const save = JSON.parse(R('tests/fixtures/campaign/base-07-dig.save.json')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
async function session(q) {
  const { browser, page, context } = await launch({ width: 960, height: 540 });
  await context.addInitScript((v) => { try { localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
  await open(page, '?nocine' + q, { freeze: false });
  await page.waitForFunction((old) => (old ? game.loadTimes.itemStage : game.loadTimes.itemStage?.shop), !!q, { timeout: 60000 }).catch(() => {});
  const r = await page.evaluate(async (goods) => {
    const { stage, lookOf } = await import('./src/game/itemlook.js'), { SHOP_LOOKS } = await import('./src/engine/stagewarm.js');
    const have = new Set(SHOP_LOOKS.map((k) => (Array.isArray(k) ? k.join('@') : k + '@128')));
    const kept = [...stage.thumbs]; stage.thumbs.clear(); const px = async (u) => { const i = new Image(); i.src = u; await i.decode(); const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0); return x.getImageData(0, 0, c.width, c.height).data; };
    const other = []; let shades = 0; for (const [k, u] of kept) { const [look, size] = k.split('@'), v = stage.thumb(look, +size); if (v === u) continue; const a = await px(u), b = await px(v); let edge = a.length === b.length ? 0 : 1; for (let i = 0; i < a.length; i++) { const d = Math.abs(a[i] - b[i]); if (i % 4 === 3) edge += d ? 1 : 0; else if (d > shades) shades = d; } if (edge) other.push(k); }
    return { other, shades, state: game.state, shop: game.loadTimes.itemStage?.shop || null, title: kept.map(([k]) => k), missing: goods.filter((id) => !have.has(lookOf(id, id) + '@128')), list: have.size, empty: kept.filter(([, u]) => !u).map(([k]) => k) };
  }, goods);
  await menu(page, 'continue');
  r.shops = await page.evaluate(async () => {
    const { stage } = await import('./src/game/itemlook.js'), G = game, h = G.hero, out = [], real = stage.thumb.bind(stage);
    let drawn = 0; stage.thumb = (k, px = 128) => { if (!stage.thumbs.has(k + '@' + px)) drawn++; return real(k, px); };
    // (every good for sale: the purse full, the weapons that take ammunition carried, then none of them)
    const A = h.arms, keep = { ...A }, f = G.story.flags || G.flags; h.coins = 200; f.prologueDone = true;
    const row = (where, arms) => { Object.assign(A, keep, arms); drawn = 0; G.openShop(where);
      const L = [...document.querySelectorAll('#shop .item')], pics = L.map((b) => b.querySelector('img.pic')?.src || ''), its = L.map((b) => b.querySelector('span')?.textContent);
      out.push({ where, rows: L.length, drawn, noPicture: its.filter((_, i) => !pics[i].startsWith('data:image')), coins: document.querySelectorAll('#shop img.kc').length, state: G.state }); G.hud.shopClose(); };
    const none = { blowgun: false, lantern: false, laser: false, line: false, blowtron: false, darts: 0, penguins: 0, charge: 0 }, all = { ...none, blowgun: true, laser: true, pocketset: true };
    for (const w of ['citadel', 'bazoo', 'pharmacy', 'ticket', 'esmer', 'gadget', 'zeelich']) for (const a of [none, all]) row(w, a);
    // (3: as a player who was quicker than the pictures)
    const kept = [...stage.thumbs]; stage.thumbs.clear(); row('citadel', none); const quick = out.pop(); quick.shades = [...stage.thumbs].filter(([k, u]) => kept.some(([q, v]) => q === k && v !== u)).length;
    for (const [k, u] of kept) stage.thumbs.set(k, u);
    Object.assign(A, keep);
    return { out, quick };
  });
  await browser.close();
  return r;
}
const now = await session(''), old = await session('&shoppics=old');
check('1 the list holds every good a counter sells', goods.length >= 14 && now.missing.length === 0, { goods: goods.join(' '), missing: now.missing });
check('2a before he plays every picture is there', ['loading', 'title'].includes(now.state) && now.title.length >= now.list && !now.empty.length && !!now.shop, { state: now.state, pictures: now.title.length, list: now.list, empty: now.empty, ms: now.shop?.ms });
check('2b opening each shop draws none, and every row shows its picture', now.shops.out.length === 14 && now.shops.out.every((s) => s.drawn === 0 && s.noPicture.length === 0 && s.state === 'shop'), now.shops.out.map((s) => `${s.where} ${s.rows} rows ${s.drawn} drawn ${s.noPicture.join('/')}`));
check('3 a shop opened before they were drawn shows them all', now.shops.quick.drawn > 3 && now.shops.quick.noPicture.length === 0, now.shops.quick);
check('4a with the switch none is drawn before a shop opens', old.title.length === 0 && old.shops.out.some((s) => s.drawn > 3), { title: old.title, drawn: old.shops.out.map((s) => s.drawn).join(' ') });
check('4b the pictures the shop draws itself: the same to the outline, the shades within what the light does', now.title.length >= 12 && now.other.length === 0 && now.shades <= 64, { compared: now.title.length, otherShape: now.other, shades: now.shades });
done();
