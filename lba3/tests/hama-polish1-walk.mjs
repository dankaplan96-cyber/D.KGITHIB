// HAMA-POLISH-1: the Hamalayi's residents over a long stretch of play (chapter 6 or 7 from its fixture), each frame's
// heading watched as feedback-guard's WALK watches it (walk298: a quick back-and-forth of 8 degrees or more near another
// resident), with what each was doing when it swung: its state, stop, its tag game's turn, its mate's state.
// FX=base-10 (default) SECS=180 (game seconds) QUERY=hamapolish1=old. Lists only. Automated runtime only (SwiftShader).
import { launch, open, done } from './lib/boot.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const HERE = path.dirname(fileURLToPath(import.meta.url));
const FX = process.env.FX || 'base-10', SECS = +(process.env.SECS || 180);
const Q = '?nocine' + (process.env.QUERY ? '&' + process.env.QUERY : '');
const fixtureSave = (name) => JSON.parse(fs.readFileSync(path.join(HERE, 'fixtures/campaign', name + '.save.json'), 'utf8')).origins.flatMap((o) => o.localStorage).find((kv) => kv.name === 'lba3_save_v1').value;
const { browser, page } = await launch({ width: 640, height: 360 });
const ev = (f, a) => page.evaluate(f, a);
await open(page, Q);
await ev((v) => localStorage.setItem('lba3_save_v1', v), fixtureSave(FX));
await open(page, Q);
await page.click('[data-act="continue"]', { timeout: 60000 });
await page.waitForFunction(() => game.state === 'play' && !game.trans && !game._loadingAreas, null, { timeout: 600000 });
const r = await ev(([secs, xtra]) => {
  const G = game, W = G.walkers, H = G.hero; P.settle();
  const q = new Map(W.res.filter((r) => r.present && !r.away && !r.inside && Math.hypot(r.pos.x - H.pos.x, r.pos.z - H.pos.z) < 90).map((r) => [r, { a: r.angle, w: 0, wt: -9, u: 0, e: 0, eP: 0, big: [], hist: [] }]));
  const dt = 1 / 60, out = [];
  for (let i = 0, t = 0; i < secs * 60; i++, t += dt) {
    G.step(dt);
    for (const [r, s] of q) {
      const da = Math.atan2(Math.sin(r.angle - s.a), Math.cos(r.angle - s.a)), w = da / dt;
      const near = [...q.keys()].some((o) => o !== r && o.present && !o.inside && Math.hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z) < 3.5);
      s.u += da; const rv = Math.abs(w) > 0.15 && Math.abs(s.w) > 0.15 && Math.sign(w) !== Math.sign(s.w), sw = Math.abs(s.e - s.eP) * 180 / Math.PI;
      if (rv) { s.eP = s.e; s.e = s.u; } else if (s.w > 0 ? s.u > s.e : s.u < s.e) s.e = s.u;
      const pl = G.townPlay || W.play, gm = r.stop?.pair && pl?.games?.get(r.stop.pair), mate = r.stop?.mate && W.res.find((o) => o.def.id === r.stop.mate);
      s.hist.push([+t.toFixed(2), +(r.angle * 180 / Math.PI).toFixed(1), r.st, r.stop?.id ?? null, gm ? gm.it : null, gm ? +gm.pause.toFixed(2) : null, mate ? mate.st : null, mate ? +Math.hypot(mate.pos.x - r.pos.x, mate.pos.z - r.pos.z).toFixed(2) : null, +r.pos.x.toFixed(2), +r.pos.z.toFixed(2), r.yieldT > 0 ? 'y' : '', r.hold > 0 ? 'h' : '', mate?.yieldT > 0 ? 'my' : '', mate?.engaged ? 'me' : '', ...(xtra ? (() => { let nb = null, nd = 99; for (const o of W.res) if (o !== r && o.present && !o.inside) { const dd = Math.hypot(o.pos.x - r.pos.x, o.pos.z - r.pos.z); if (dd < nd) { nd = dd; nb = o; } } const hd = Math.hypot(H.pos.x - r.pos.x, H.pos.z - r.pos.z); return [nb?.def.id, +nd.toFixed(2), nb?.st, +hd.toFixed(2), r.stop ? +Math.hypot(r.stop.x - r.pos.x, r.stop.z - r.pos.z).toFixed(2) : null, +(r.heldT || 0).toFixed(2), +(r.vel || 0).toFixed(2), r.sV ? +Math.hypot(r.sV.x, r.sV.z).toFixed(2) : null, r.sV ? +(Math.atan2(r.sV.x, r.sV.z) * 180 / Math.PI).toFixed(1) : null, r.path ? r.path.length : null, r.pi ?? null]; })() : [])]);
      if (s.hist.length > 40) s.hist.shift();
      if (near && r.present && !r.inside && rv) { if (t - s.wt < 0.3 && sw >= 8 && s.big.length < 4) s.big.push({ id: r.def.id, t: +t.toFixed(2), sw: +sw.toFixed(0), hist: s.hist.slice(-24) }); s.wt = t; }
      if (Math.abs(w) > 0.15) s.w = w; s.a = r.angle;
    }
  }
  return { n: q.size, ids: [...q.keys()].map((r) => r.def.id), big: [...q.values()].flatMap((s) => s.big), hero: [H.pos.x, H.pos.z] };
}, [SECS, !!process.env.XTRA]);
console.log(`residents ${r.n}: ${r.ids.join(' ')}`);
console.log(`big swings: ${r.big.length}`);
for (const b of r.big) { console.log(`SWING ${b.id} t ${b.t} ${b.sw} deg`); for (const h of b.hist) console.log('   ' + JSON.stringify(h)); }
await browser.close();
done();
