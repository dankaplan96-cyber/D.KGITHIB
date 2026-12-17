// probe (not a suite): Rhun the technician on the Citadel Spaceport deck in the evacuation, followed for 60 s after several
// different warm-ups: every half second where he is, and any collider he stands inside (interior-life's rule). Shows whether his
// walk between the tool trolley and the hull crosses a collider by itself, whatever ROOMWARM-1712 does. Automated runtime only (SwiftShader).
import { launch, open, menu } from './lib/boot.mjs';
const { browser, page } = await launch();
await open(page, '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '')); await menu(page, 'new');
const r = await page.evaluate(async () => {
  const G = game, f = G.flags, PH = G.physics, out = [];
  for (let i = 0; i < 80 && G.state !== 'play'; i++) { G.input.taps.add('KeyE'); G.step(0.05); }
  P.settle();
  Object.assign(f, { prologueDone: true, intro: true, chapterKey: 'evacuation' }); f.chapter = G.story.chapters.findIndex((c) => c.key === 'evacuation'); G.hero.hasBall = true; G.story.applyFlags(); G.step(0.2);
  G.exitRoom({ x: -4.8, z: 40, a: Math.PI / 2 }, true, true); G.step(0.3);
  const rh = () => (G.roomWalkers?.res || []).find((q) => q.def.id === 'rhun');
  for (let run = 0; run < 6; run++) {
    const hits = [];
    for (let i = 0; i < 120; i++) {
      G.step(0.5); const q = rh(); if (!q || !q.present) continue; const p = q.pos;
      for (const c of PH.near(p.x, p.z)) {
        if (!c.enabled || c.stair || c.top <= p.y + 0.02) continue;
        if (PH._inside(c, p.x, p.z, 0.1) && c.bottom < p.y + 1.6 && c.top > p.y + 0.05) hits.push({ t: i / 2, st: q.st, stop: q.stop?.id, x: +p.x.toFixed(2), z: +p.z.toFixed(2), y: +p.y.toFixed(2), c: { x: +c.x.toFixed(2), z: +c.z.toFixed(2), type: c.type, hw: c.hw ?? c.w, hd: c.hd ?? c.d, r: c.r, top: +c.top.toFixed(2), bottom: +c.bottom.toFixed(2), name: c.name || c.tag || '' } });
      }
    }
    out.push({ run, hits: hits.length, first: hits.slice(0, 4) });
  }
  return out;
});
for (const x of r) console.log('INFO', JSON.stringify(x));
await browser.close();
console.log('VERDICT: PASS (probe)');
