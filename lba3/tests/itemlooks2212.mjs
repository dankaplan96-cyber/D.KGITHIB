// ITEMLOOKS-2212 (the owner, 22.12, with the inventory open: "still many things with the same picture"): every thing he can
// carry or find has a look of its own. The things are read from the source (story items, found boxes), their looks from the
// game; each is drawn, no two the same picture. ?itemlooks=old: the shared looks. SHEET=file.png writes them all, named.
import fs from 'node:fs'; import path from 'node:path';
import { launch, open, menu, done, checker } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const files = []; (function walk(d) { for (const e of fs.readdirSync(d, { withFileTypes: true })) { const p = path.join(d, e.name); if (e.isDirectory()) { if (e.name !== 'text') walk(p); } else if (/\.js$/.test(e.name) && e.name !== 'he-text.js') files.push(p); } })('src/game');
const items = new Map();   // key: the id (a found thing named by its own key: that) -> { id, icon, name }
for (const f of files) { const s = fs.readFileSync(f, 'utf8');
  for (const m of s.matchAll(/id: '(\w+)', icon: '(\w+)'/g)) if (!items.has(m[1])) items.set(m[1], { id: m[1], icon: m[2], name: 'it_' + m[1] });
  for (const m of s.matchAll(/found\('(\w+)', '(\w+)'/g)) { const k = m[2].startsWith('it_') ? m[2].slice(3) : m[1]; if (!items.has(k)) items.set(k, { id: m[1], name: m[2] }); } }
for (const [id, icon] of [['kite', 'cloth'], ['kite_torn', 'cloth'], ['e613word', 'leaflet'], ['e613wordr', 'leaflet'], ['w5c_bucket', 'jar'], ['w5c_bucket_full', 'jar'], ['ft_desert', 'fticket'], ['ft_p68', 'fticket']]) items.set(id, { id, icon, name: 'it_' + id });
// (the equipment: the inventory names it straight, inventory.js items())
const EQUIP = ['medallion', 'holomap', 'ball', 'glove', 'blowgun', 'blowtron', 'laser', 'sword', 'lightning', 'wind', 'protect', 'penguin', 'conch', 'lantern', 'jetpack', 'pocketset', 'lance', 'fork', 'line', 'heatflask', 'rlens', 'coldflask'];
for (const k of EQUIP) if (!items.has(k)) items.set(k, { id: k, icon: k, name: 'it_' + k });
for (const k of ['face', 'lissa', 'clock']) items.delete(k);   // (close-up screens and the like, not things)
// one thing under two names, or a counter: the same picture is right
const SAME = [['cog', 'c2_toast_cog']];
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
const read = (sheet) => ev(async ([list, sheet]) => {
  const { stage, lookOf, hasLook } = await import('/src/game/itemlook.js'), { ownLook } = await import('/src/game/itemlooks2212.js'), { t } = await import('/src/game/i18n.js');
  const out = []; for (const [k, i] of list) { const look = ownLook(i.name) || lookOf(i.id, i.icon); out.push({ k, look, url: stage.thumb(look, 128), name: t(i.name) }); }
  let png = null;
  if (sheet) { const n = 12, W = 150, H = 170, c = document.createElement('canvas'), seen = new Set(), L = out.filter((o) => !seen.has(o.look) && seen.add(o.look)); c.width = n * W; c.height = Math.ceil(L.length / n) * H; const x = c.getContext('2d'); x.fillStyle = '#0c1224'; x.fillRect(0, 0, c.width, c.height); x.font = '12px sans-serif'; x.textAlign = 'center';
    for (let i = 0; i < L.length; i++) { const im = new Image(); im.src = L[i].url; await im.decode(); const a = (i % n) * W, b = ((i / n) | 0) * H; x.strokeStyle = '#8a94b0'; x.strokeRect(a + 5, b + 5, W - 10, H - 10); x.drawImage(im, a + 11, b + 8); x.fillStyle = '#fff'; x.fillText(L[i].name.slice(0, 22), a + W / 2, b + 152); } png = c.toDataURL(); }
  return { out, png };
}, [[...items], sheet]);
const groups = (o, by) => { const g = new Map(); for (const e of o) g.set(e[by], [...(g.get(e[by]) || []), e.k]); return [...g.values()].filter((v) => v.length > 1 && !SAME.some((s) => v.every((k) => s.includes(k)))); };
await open(page, '?nocine'); await menu(page, 'new'); await ev(() => P.settle?.());
let r = await read(!!process.env.SHEET); if (r.png) fs.writeFileSync(process.env.SHEET, Buffer.from(r.png.split(',')[1], 'base64'));
check('1 every carried thing is drawn', r.out.length > 95 && r.out.every((o) => o.url), { n: r.out.length, none: r.out.filter((o) => !o.url).map((o) => o.k) });
check('2 no two things have the same look', !groups(r.out, 'look').length, groups(r.out, 'look'));
check('3 and no two pictures are the same', !groups(r.out, 'url').length, groups(r.out, 'url'));
check('4 nothing but the cog looks like the cog', r.out.filter((o) => o.look === 'cog').every((o) => o.k === 'cog'), r.out.filter((o) => o.look === 'cog').map((o) => o.k));
// (the hop-pack stood small and high in its frame: its unlit flames were measured with it)
const fit = await ev(async (ks) => { const { stage } = await import('/src/game/itemlook.js'), bad = [];
  for (const k of ks) { const im = new Image(); im.src = stage.thumb(k, 128); await im.decode(); const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'); x.drawImage(im, 0, 0); const d = x.getImageData(0, 0, 128, 128).data; let a = 128, b = 0, l = 128, r = 0;
    for (let i = 3; i < d.length; i += 4) if (d[i] > 40) { const q = (i - 3) / 4, u = q % 128, v = (q / 128) | 0; a = Math.min(a, v); b = Math.max(b, v); l = Math.min(l, u); r = Math.max(r, u); }
    const e = { k, h: b - a, w: r - l, cy: Math.round((a + b) / 2 - 64), cx: Math.round((l + r) / 2 - 64) }; if (Math.max(e.h, e.w) < 64 || Math.abs(e.cy) > 14 || Math.abs(e.cx) > 14) bad.push(e); }
  return bad; }, EQUIP);
// (a ball measures 69: the frame is cut to the corners of its box)
check('6 the equipment fills its frame and stands in its middle', !fit.length, fit);
await open(page, '?nocine&itemlooks=old'); await menu(page, 'new'); await ev(() => P.settle?.());
r = await read(false); const g = groups(r.out, 'look'); check('5 ?itemlooks=old: the shared looks (fourteen keys one key)', g.some((v) => v.length > 10), g.map((v) => v.length));
await browser.close(); done();
