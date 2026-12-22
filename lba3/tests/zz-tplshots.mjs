// pictures of the lower hall by the play camera. OUT=dir Q=query SPOTS='name:i,j;...'
import fs from 'node:fs';
import { launch, open, menu } from './lib/boot.mjs';
const OUT = process.env.OUT, Q = process.env.Q || ''; fs.mkdirSync(OUT, { recursive: true });
const SP = (process.env.SPOTS || 'relief:18.5,5.5;camp:9,8.5;eastend:29.5,7.5;station:12,17.6;split:26,17.8;landing:33,17.8;kiosk:34.5,7;stairs:12,24;steel:20,31;westroom:9.5,32;west2:9.5,45;eastboard:51.5,19;strip:51.5,25;ucourt:44,25;arches:43,33;passage:40.5,39;court:35,54;court2:40,47').split(';').map((s) => { const [n, c] = s.split(':'); return [n, ...c.split(',').map(Number)]; });
const { browser, page } = await launch(); const ev = (f, a) => page.evaluate(f, a);
const V = JSON.parse(fs.readFileSync('tests/fixtures/campaign/base-07.save.json', 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
await open(page, '?nocine' + Q); await ev((v) => localStorage.setItem('lba3_save_v1', v), V); await open(page, '?nocine' + Q); await menu(page, 'continue');
await ev(() => { P.settle(); game.save(false); window.__base = localStorage.getItem('lba3_save_v1'); });
for (const [n, i, j] of SP) {
  const r = await ev(async ([i, j]) => { const { cellWorld } = await import('/src/game/temple161plan.js'); const G = game, c = cellWorld('butemple', i, j);
    const s = JSON.parse(window.__base), f = s.flags; f.chapterKey = 'dig'; f.chapter = G.story.chapters.findIndex((k) => k.key === 'dig');
    delete f.c4_carving; delete f.c4_done; f.c4_seals3 = true; f.c4_templeSeen = true; for (const k of Object.keys(f)) if (k.startsWith('t163_')) delete f[k];
    G.regions?.ensure?.('butemple', 'test'); s.room = 'butemple'; s.hero.x = c.x; s.hero.z = c.z; delete s.hero.floor; delete s.hero.y; localStorage.setItem('lba3_save_v1', JSON.stringify(s)); G.startContinue();
    for (let q = 0; q < 900 && (G.trans || G.state !== 'play'); q++) { if (G.state === 'dialog') G.input.taps.add('KeyE'); G.step(1 / 30); } P.settle(); G.step(1.5); P.settle(); const h = G.hero.pos; return { room: G.room?.id, off: +Math.hypot(h.x - c.x, h.z - c.z).toFixed(2), y: +h.y.toFixed(2), tris: G.renderer?.info?.render?.triangles, calls: G.renderer?.info?.render?.calls }; }, [i, j]);
  Object.assign(r, await ev(() => { const G = game; for (let q = 0; q < 3; q++) { G.step(1 / 30); G.renderer.render(); } const I = G.renderer.renderer.info.render; return { tris: I.triangles, calls: I.calls }; }));
  await page.screenshot({ path: `${OUT}/${n}.png` }); console.log(n, JSON.stringify(r));
}
await browser.close(); process.exit(0);
