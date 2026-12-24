// CHARROUND-2312 and STRAWHATS-2412 with CONTQUICK-2412 (rows 453, 495 and 489; src/game/latepeople2412.js): somebody built a few a frame, in
// play, is the same as when everybody was built at the start: their own shape, hat, cloth, colours and kit.
//   in play on Desert Island a dozen people are taken away and asked for again: they wait in 489's line, one is looked for by the story (built
//   at once), the rest come frame by frame; each is compared with who stood there before, every corner, colour and kind of stuff
//   SERVE=1 node tests/latehats2412.mjs
import fs from 'node:fs';
import { launch, open, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = (n) => JSON.parse(fs.readFileSync(new URL(`./fixtures/campaign/${n}.save.json`, import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const { browser, page, context, errs } = await launch({ width: 960, height: 540 });
await context.addInitScript((v) => { try { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save('base-06'));
await open(page, '?nocine', { freeze: false }); await page.click('[data-act="continue"]');
await page.waitForFunction(() => game.state === 'play' && !game._loadingAreas && !game.trans && document.querySelector('#loading').classList.contains('hidden'), null, { timeout: 240000, polling: 200 });
const r = await page.evaluate(async () => {
  const g = game, WHO = ['bu_odo', 'dg_clerk', 'ft_hand', 'kira', 'sc_pupc', 'bashir', 'cs_mina', 'bu_dunya', 'gurt', 'gleb', 'leone', 'tamu', 'dg_cook'], frame = () => new Promise((r) => requestAnimationFrame(r)), at = (id) => Array.prototype.find.call(g.npcs, (n) => n.def.id === id);
  const sum = (a) => { let h = 2166136261; const b = new Uint8Array(a.buffer, a.byteOffset, a.byteLength); for (let i = 0; i < b.length; i++) h = Math.imul(h ^ b[i], 16777619); return (h >>> 0).toString(36); };
  const read = (n) => { const o = { char: n.def.char, standIn: n.rig.standIn || null, tris: 0, sums: [] }; n.rig.root.traverse((m) => { if (!m.isMesh || !m.geometry.attributes.position) return; const G = m.geometry; o.tris += (G.index ? G.index.count : G.attributes.position.count) / 3; o.sums.push([m.name, m.material.color?.getHexString?.() || '', ...['position', 'normal', 'color', 'lbaMat', 'skinIndex'].filter((k) => G.attributes[k]).map((k) => k + sum(G.attributes[k].array))].join()); }); o.sums = o.sums.sort().join(' '); return o; };
  const before = {}; for (const id of WHO) if (at(id)) before[id] = read(at(id));
  for (const id of WHO) { const n = at(id); if (!n) continue; n.rig.root.parent?.remove(n.rig.root); g.npcs.splice(g.npcs.indexOf(n), 1); }
  g.addActors(); const waiting = g.late.wait.size, asked = !!g.npcs.find((n) => n.def.id === 'bu_odo'), left = g.late.wait.size; let frames = 0; while (g.late.wait.size && frames < 600) { await frame(); frames++; }
  const out = {}; for (const id of Object.keys(before)) { const n = at(id), b = before[id]; if (!n) { out[id] = 'gone'; continue; } const a = read(n); out[id] = a.char === b.char && a.standIn === b.standIn && a.tris === b.tris && a.sums === b.sums ? 'same' : JSON.stringify({ a: [a.char, a.standIn, a.tris], b: [b.char, b.standIn, b.tris] }); }
  return { asked, waiting, left, frames, tris: Object.fromEntries(Object.entries(before).map(([k, v]) => [k, `${v.char} ${v.tris}`])), out };
});
check('N1  they wait in the line, one looked for is built at once, the rest over some frames', r.waiting >= 10 && r.asked && r.left === r.waiting - 1 && r.frames > 1 && r.frames < 600, { waiting: r.waiting, left: r.left, frames: r.frames });
check('N2  everybody is who they were: shape, hat, cloth, colours, kit', Object.keys(r.out).length >= 10 && Object.values(r.out).every((x) => x === 'same'), { not: Object.entries(r.out).filter((e) => e[1] !== 'same'), who: r.tris });
check('N3  no errors', !errs.length, errs.slice(0, 3));
await browser.close(); await done();
