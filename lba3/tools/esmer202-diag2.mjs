// ESMERBASE-202: a short diagnosis (not a suite): the rooms' pictures in the screenshot tool came out black after the
// desert. Automated runtime only.   SERVE=1 node tools/esmer202-diag2.mjs <out dir>
import { launch, open, menu } from '../tests/lib/boot.mjs';
import fs from 'node:fs';
const [dir] = process.argv.slice(2); fs.mkdirSync(dir, { recursive: true });
const { browser, page } = await launch({ width: 640, height: 360, scale: 2 });
page.setDefaultTimeout(0);
await open(page, '?nocine'); await menu(page, 'new');
const r = await page.evaluate(() => {
  const G = game, out = [], RD = G.renderer, cam = G.camera, h = G.hero;
  G.settings.quality = 'high'; G.applySettings();
  Object.assign(G.flags, { prologueDone: true, intro: true, chapter: 1, chapterKey: 'project', c1_started: true, c1_done: true, c1_radio: true, c1_veskGone: true, c1_plan: true });
  G.hero.hasBall = true; G.story.nextChapter(); P.settle();
  Object.assign(G.flags, { c2_plan: true, c2_planBack: true, c2_okuOK: true, c2_cog: true, c2_cyl: true, c2_key: true, c2_broadcast: true, c2_shield: true, c2_veskDown: true });
  G.story.cur.toShell(); P.settle(); G.step(1.5); P.settle();
  const lum = () => { const gl = RD.renderer.getContext(); const w = gl.drawingBufferWidth, hh = gl.drawingBufferHeight, px = new Uint8Array(4 * 64); let s = 0; for (let i = 0; i < 8; i++) { gl.readPixels(Math.floor(w * (i + 0.5) / 8), Math.floor(hh / 2), 8, 8, gl.RGBA, gl.UNSIGNED_BYTE, px); for (let k = 0; k < 64; k++) s += px[k * 4] + px[k * 4 + 1] + px[k * 4 + 2]; } return +(s / (8 * 64 * 3)).toFixed(1); };
  const probe = (room, rs) => {
    G.regions.ensure(room, 'diag'); const c = G.rooms[room].center;
    if (rs) RD.autoRes = false;
    G.enterRoom(room, null, true, true); G.step(1.0); G.hud.show(false); for (let i = 0; i < 6; i++) G.frame(1 / 30, false);
    RD.render(); const L = lum(); const u = RD.renderer.domElement.toDataURL('image/png');
    const env = G.env; out.push([room + (rs ? '-noauto' : ''), u, { L, exp: RD.renderer.toneMappingExposure, dyn: RD.dyn, autoRes: RD.autoRes, pr: RD.renderer.getPixelRatio(), size: [RD.renderer.domElement.width, RD.renderer.domElement.height], sun: env?.sun?.intensity, hemi: env?.hemi?.intensity, amb: env?.ambient?.intensity, interior: env?.interior, room: G.room?.id, lights: G.room.lights.map((l) => +l.intensity.toFixed(2)) }]);
  };
  probe('buhall'); probe('esmerbase'); RD.dyn = 1; RD.resize(); probe('esmerhangar', true);
  return out;
});
for (const [n, u, info] of r) { fs.writeFileSync(`${dir}/${n}.png`, Buffer.from(u.split(',')[1], 'base64')); console.log(n, JSON.stringify(info)); }
await browser.close();
