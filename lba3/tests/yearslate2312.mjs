// YEARSLATE-2312 (registry row 471): Ysel's old picture of Citadel's harbour builds no other area. Reading Zeelich's dogs, to
// leave them out of the picture, built the whole island in the frame the album opens, on a save whose chapter had not built it.
//   1  the album opened at the harbour (E there does this: story/yearslate.js openAlbum), chapter 8 loaded on Citadel: the
//      picture is there and no area was built
//   2  the same picture once Zeelich is built (as it was before, when the picture built it): no more differs than between two
//      pictures taken one after the other (a handful of its 1.4 million values)
// SERVE=1 answers this checkout. Automated runtime only: no timing is judged.
import fs from 'node:fs';
import { launch, open, menu, checker, done } from './lib/boot.mjs';
const { check } = checker({ info: 'always' });
const save = JSON.parse(fs.readFileSync(new URL('./fixtures/campaign/base-11.save.json', import.meta.url), 'utf8')).origins.flatMap((o) => o.localStorage).find((k) => k.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 960, height: 540 });
await page.addInitScript((v) => { try { if (!localStorage.getItem('lba3_save_v1')) localStorage.setItem('lba3_save_v1', v); } catch { /* */ } }, save);
await open(page, '?nocine'); await menu(page, 'continue');
const r = await page.evaluate(async () => {
  const g = game, G = g.regions, T = g.story.tyl, out = { room: g.room?.id || 'citadel', before: G.stateOf('zeelich') };
  for (let i = 0; i < 40; i++) g.step(0.05);
  g.flags.dx_tyl_found = true;
  const { capture } = await import('/src/game/yearslate.js'), px = (c) => c.getContext('2d').getImageData(0, 0, c.width, c.height).data, n0 = G.log.length;
  T.openAlbum('harbour');
  const c = T.view?.pic; out.state = g.state; out.size = c && [c.width, c.height]; out.built = G.log.slice(n0).map((x) => x.group + ' ' + x.why); out.after = G.stateOf('zeelich');
  const A = px(capture(g, 'harbour')), B = px(capture(g, 'harbour'));
  G.ensure('zeelich', 'test'); const C = px(capture(g, 'harbour'));
  const diff = (a, b) => { let n = 0, most = 0; for (let i = 0; i < a.length; i++) if (a[i] !== b[i]) { n++; most = Math.max(most, Math.abs(a[i] - b[i])); } return [n, most, a.length]; };
  let s = 0, q = 0; for (let i = 0; i < A.length; i += 4) { s += A[i]; q += A[i] * A[i]; } const N = A.length / 4;
  return { ...out, spread: +Math.sqrt(q / N - (s / N) ** 2).toFixed(1), twice: diff(A, B), zeelich: diff(B, C) };
});
await browser.close();
check('1 the harbour\'s old picture is there and no area was built for it', r.room === 'citadel' && r.before === 'unloaded' && r.state === 'cutscene' && r.size && r.spread > 12 && !r.built.length && r.after === 'unloaded', r);
check('2 the same picture once Zeelich is built', r.zeelich[0] <= Math.max(60, 2 * r.twice[0]) && r.twice[0] < 200, { twice: r.twice, zeelich: r.zeelich });
process.exit(done() ? 1 : 0);
